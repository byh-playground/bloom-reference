// PM-016. The verifier is supplied by the trusted workflow, never by a candidate game.
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const organization = 'byh-playground';
const site = 'https://byh-playground.github.io/';
const excluded = new Set([
    'bloom-reference',
    'bloom-gamekit',
    'bloom-compiler', // Build tooling, not a game or a Pages distribution.
    'bloom-publisher',
    'bloom-world',
    'decision-qa',
    'html-share',
    '.github',
]);
const loaders = new Set([
    'sha256-VAr/xEUbrz9XIoUpAtwxOQ3RcgBfV+yrYr9sfdMZV5Q=', // v0.69.13
    'sha256-Mg+t4E2v/yvLkjBHVjvcA05//BFb/DkNAq0QIo7pnZ4=', // v0.70.2
    'sha256-KprQY546DrGhPZpG8xRnKBu7M/+zvgJRUSefNoUgRe0=', // v0.71.0 – v0.73.1
    'sha256-+hIaJ2qIBNVMaZXfD9FWBRQDt3WX2UuJlj0ZaMqvHkQ=', // v0.87.1
]);
function repo(name) {
    assert.match(name, /^[a-z0-9][a-z0-9_-]*$/i);
    return name;
}
export function projects(rows) {
    return rows.filter((row) => !row.archived && !row.private && !excluded.has(row.name)).map((row) => repo(row.name));
}
export function registrations(data, mode) {
    assert.equal(mode, 'plaza');
    const games = data.layers.find((layer) => layer.name === 'Games').objects.filter((game) => game.type === 'Game');
    return games.map((game) => {
        const root = game.properties.filter((p) => p.name === 'root');
        assert.equal(root.length, 1);
        assert.match(root[0].value, /^\/[a-zA-Z0-9_-]+\/$/);
        return repo(root[0].value.slice(1, -1));
    });
}
async function request(url, api = false) {
    for (let attempt = 0; ; attempt++) {
        let response;
        try {
            const headers = api && process.env.GH_TOKEN ? { Authorization: 'Bearer ' + process.env.GH_TOKEN } : {};
            response = await fetch(url, { headers, redirect: 'error', signal: AbortSignal.timeout(30000) });
            if (response.ok) return Buffer.from(await response.arrayBuffer());
            throw Error(response.status + ' ' + url);
        } catch (error) {
            if (attempt >= 2 || (response && response.status < 500 && response.status !== 429)) throw error;
            await delay(500 * (attempt + 1));
        }
    }
}
async function discover() {
    const rows = [];
    for (let page = 1; ; page++) {
        const batch = JSON.parse(
            await request(
                'https://api.github.com/orgs/' + organization + '/repos?type=public&per_page=100&page=' + page,
                true,
            ),
        );
        rows.push(...batch);
        if (batch.length < 100) return projects(rows);
    }
}
async function concurrent(items, run) {
    const queue = items.slice();
    await Promise.all(
        Array.from({ length: Math.min(4, items.length) }, async () => {
            while (queue.length) await run(queue.shift());
        }),
    );
}
export async function inspect(name, verify, community = false, get = request) {
    const base = site + repo(name) + '/';
    const manifest = await get(base + 'gamekit-release.json');
    const data = JSON.parse(manifest);
    assert.equal(data.version, 1);
    assert.ok(loaders.has(data.loader), 'Unrecognized GameKit loader');
    if (community) assert.equal(data.community, true, 'Community entry not packaged');
    const paths = Object.keys(data.files);
    assert.ok(paths.length > 0 && paths.length <= 512, 'Invalid artifact count');
    for (const path of paths) assert.match(path, /^(?:gamekit-app\/[\w.-]+\.js|gamekit-classic-[a-f0-9]{24}\.js)$/);
    const roots = [...Object.values(data.entries), ...data.preloads, ...data.boots];
    if (data.classicFile) roots.push(data.classicFile);
    assert.ok(roots.length && roots.every((file) => paths.includes(file)), 'Unpackaged module');
    assert.ok(data.preloads.length || data.boots.length || data.classicFile, 'Missing boot declaration');
    const dir = await mkdtemp(join(tmpdir(), 'bloom-release-'));
    try {
        await mkdir(join(dir, 'gamekit-app'));
        await writeFile(join(dir, 'gamekit-release.json'), manifest);
        await writeFile(join(dir, 'index.html'), await get(base));
        const errors = [];
        await concurrent(paths, async (path) => {
            try {
                await writeFile(join(dir, path), await get(base + path));
            } catch (error) {
                errors.push(error);
            }
        });
        if (errors.length) throw errors[0];
        await verify({ outDir: dir, community });
        return { name, files: paths.length, loader: data.loader, community: data.community };
    } finally {
        await rm(dir, { recursive: true, force: true });
    }
}
// PM-017. Pull configuration as data from one live main commit. Only the
// reviewed World checkout supplies executable code, even on a scheduled run.
export async function readWorld(get = request) {
    const base = 'https://api.github.com/repos/' + organization + '/bloom-world/';
    const sha = JSON.parse(await get(base + 'git/ref/heads/main', true)).object.sha;
    assert.match(sha, /^[a-f0-9]{40}$/);
    const [catalog, policy] = await Promise.all(
        ['projects.json', 'policies.json'].map(async (file) => {
            const data = JSON.parse(await get(base + 'contents/management/' + file + '?ref=' + sha, true));
            assert.ok(data.type === 'file' && data.encoding === 'base64', 'World configuration unavailable: ' + file);
            return JSON.parse(Buffer.from(data.content, 'base64').toString('utf8'));
        }),
    );
    return { sha, catalog, policy };
}
export function schedule(names, { catalog, policy }, select, now = new Date()) {
    // UTC Sunday starts slot 0. Queue delay within a six-hour slot must not skip daily checks.
    const hour = now.getUTCDay() * 24 + Math.floor(now.getUTCHours() / 6) * 6;
    const due = new Set(select(catalog, policy, { operation: 'availability', hour }));
    const byId = new Map(catalog.projects.map((p) => [p.id, p]));
    const missing = names.filter((id) => !byId.has(id));
    const checks = names.filter((id) => due.has(id) || !byId.has(id));
    const availability = new Set(checks.filter((id) => byId.get(id)?.lifecycle === 'legacy'));
    return { hour, missing, checks, availability };
}
export async function checkAvailability(name, get = request) {
    const html = await get(site + repo(name) + '/');
    assert.match(html.toString('utf8'), /<html[\s>]/i, 'Missing public HTML: ' + name);
    return { name, available: true };
}
async function main() {
    const [mode, tool, file] = process.argv.slice(2);
    const { verifyBrowserRelease } = await import(pathToFileURL(resolve(tool)).href);
    const names = mode === 'plaza' ? registrations(JSON.parse(await readFile(file, 'utf8')), mode) : await discover();
    assert.ok(names.length && new Set(names).size === names.length, 'Empty or duplicate registry');
    let targets = names;
    let availability = new Set();
    if (mode === 'scheduled') {
        const { select } = await import(pathToFileURL(resolve('.delivery-policy/management/policy.mjs')).href);
        const world = await readWorld();
        const plan = schedule(names, world, select);
        targets = plan.checks;
        availability = plan.availability;
        console.log(JSON.stringify({ world: world.sha, hour: plan.hour, targets, availability: [...availability] }));
        for (const id of plan.missing) {
            console.error('World 미등록 저장소: ' + id + ' · 미분류 등록 필요 (PM-017)');
            process.exitCode = 1;
        }
    } else {
        assert.ok(mode === 'organization' || mode === 'plaza', 'Unknown audit mode');
    }
    await concurrent(targets, async (name) => {
        try {
            const result = availability.has(name)
                ? await checkAvailability(name)
                : await inspect(name, verifyBrowserRelease, mode === 'plaza');
            console.log(JSON.stringify(result));
        } catch (error) {
            console.error(name, error.message);
            process.exitCode = 1;
        }
    });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
