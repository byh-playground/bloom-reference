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
]);
function repo(name) {
    assert.match(name, /^[a-z0-9][a-z0-9_-]*$/i);
    return name;
}
export function projects(rows) {
    return rows.filter((row) => !row.archived && !row.private && !excluded.has(row.name)).map((row) => repo(row.name));
}
export function registrations(data, mode) {
    if (mode === 'plaza') {
        const games = data.layers
            .find((layer) => layer.name === 'Games')
            .objects.filter((game) => game.type === 'Game');
        return games.map((game) => {
            const root = game.properties.filter((p) => p.name === 'root');
            assert.equal(root.length, 1);
            assert.match(root[0].value, /^\/[a-zA-Z0-9_-]+\/$/);
            return repo(root[0].value.slice(1, -1));
        });
    }
    assert.equal(mode, 'catalog');
    return data.map((game) => {
        const name = repo(game.repo);
        assert.equal(game.url, site + name + '/');
        return name;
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
async function main() {
    const [mode, tool, file] = process.argv.slice(2);
    const { verifyBrowserRelease } = await import(pathToFileURL(resolve(tool)).href);
    const names =
        mode === 'organization' ? await discover() : registrations(JSON.parse(await readFile(file, 'utf8')), mode);
    assert.ok(names.length && new Set(names).size === names.length, 'Empty or duplicate registry');
    await concurrent(names, async (name) => {
        try {
            console.log(JSON.stringify(await inspect(name, verifyBrowserRelease, mode === 'plaza')));
        } catch (error) {
            console.error(name, error.message);
            process.exitCode = 1;
        }
    });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
