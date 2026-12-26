import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { schedule, readWorld, checkAvailability } from './browser-delivery.mjs';

const dir = resolve(process.argv[2]);
const { select } = await import(pathToFileURL(resolve(dir, 'policy.mjs')).href);
const policy = JSON.parse(await readFile(resolve(dir, 'policies.json'), 'utf8'));
const sha = 'a'.repeat(40);
const games = ['active', 'maintained', 'legacy', 'paused', 'unclassified'].map((lifecycle) => ({
    id: lifecycle,
    title: lifecycle,
    lifecycle,
    type: 'game',
    published: true,
    ...(lifecycle === 'legacy' ? { release: { sha } } : {}),
}));
const catalog = {
    organization: 'byh-playground',
    projects: [
        ...games,
        { id: 'infra', title: '공통 기반', type: 'infrastructure' },
        { id: 'offline', title: '비공개', type: 'game', published: false, lifecycle: 'legacy' },
    ],
};
const names = catalog.projects.map(({ id }) => id);
const mockWorld = async (url, api) => {
    assert.equal(api, true);
    if (url.endsWith('/git/ref/heads/main')) return JSON.stringify({ object: { sha } });
    assert.ok(url.endsWith('?ref=' + sha), 'both files must come from the same World commit');
    const payload = url.includes('projects.json') ? catalog : policy;
    return JSON.stringify({
        type: 'file',
        encoding: 'base64',
        content: Buffer.from(JSON.stringify(payload)).toString('base64'),
    });
};
const world = await readWorld(mockWorld);
assert.deepEqual(world, { sha, catalog, policy });
const run = (day, hour, list = names) => schedule(list, world, select, new Date(Date.UTC(2026, 11, day, hour, 21)));
assert.deepEqual(run(27, 0).checks, ['active', 'maintained', 'legacy']);
assert.deepEqual([...run(27, 1).availability], ['legacy']);
assert.deepEqual(run(28, 0).checks, ['active', 'maintained']);
for (const h of [6, 12, 18, 23]) assert.deepEqual(run(27, h).checks, ['active']);
assert.deepEqual(run(28, 0, ['paused', 'unclassified', 'infra', 'offline']).checks, []);
const fresh = run(28, 6, ['unclassified', 'new-game']);
assert.deepEqual(fresh.missing, ['new-game']);
assert.deepEqual(fresh.checks, ['new-game']);
assert.equal(fresh.availability.size, 0);
assert.throws(() => schedule(names, { ...world, policy: {} }, select));
assert.throws(() => schedule(names, { ...world, catalog: { ...catalog, projects: [] } }, select));
await assert.rejects(
    readWorld(async () => {
        throw Error('World unavailable');
    }),
    /World unavailable/,
);
await assert.rejects(readWorld(async () => '{"object":{"sha":"main"}}'));
let touched = 0;
await checkAvailability('legacy', async (url) => {
    touched++;
    assert.equal(url, 'https://byh-playground.github.io/legacy/');
    return Buffer.from('<!doctype html><html lang="ko">');
});
assert.equal(touched, 1);
await assert.rejects(checkAvailability('legacy', async () => Buffer.from('error')));
console.log('Scheduled audit: UTC cadence, exclusions, unregistered discovery and unavailable World checks passed');
