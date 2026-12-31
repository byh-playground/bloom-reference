import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { inspect, projects, registrations } from './browser-delivery.mjs';

const path = resolve(process.argv[2]);
const { verifyBrowserRelease } = await import(pathToFileURL(path));
const loader = await readFile(resolve(dirname(path), 'browser-loader.js'), 'utf8');
const sri = (code) => 'sha256-' + createHash('sha256').update(code).digest('base64');
const entry = 'gamekit-app/main-ABCDEFGH.js';
const code = 'throw Error("audit must never execute candidate code")';
const hash = sri(code);
const data = {
    version: 1,
    community: true,
    loader: sri(loader),
    entries: { 'src/main.js': entry },
    boots: [],
    preloads: [entry],
    files: { [entry]: hash },
};
const marker = '<meta name="bloom-gamekit-release" content="1">';
const html =
    '<head>' +
    marker +
    '<script data-gamekit-loader>' +
    loader +
    '</script><link data-gamekit-preload data-community-entry rel="modulepreload" href="./' +
    entry +
    '" integrity="' +
    hash +
    '"></head>';
const release = { 'gamekit-release.json': JSON.stringify(data), '': html, [entry]: code };
const check = (changes = {}) =>
    inspect('new-game', verifyBrowserRelease, true, async (url) => {
        const key = url.slice('https://byh-playground.github.io/new-game/'.length);
        const bytes = { ...release, ...changes }[key];
        if (!bytes) throw Error('missing ' + key);
        return Buffer.from(bytes);
    });
assert.deepEqual(
    projects([{ name: 'bloom-world' }, { name: 'bloom-compiler' }, { name: 'new-game', has_pages: false }]),
    ['new-game'],
);
const map = (value) => ({
    layers: [{ name: 'Games', objects: [{ type: 'Game', properties: [{ name: 'root', value }] }] }],
});
assert.deepEqual(registrations(map('/new-game/'), 'plaza'), ['new-game']);
assert.throws(() => registrations(map('https://elsewhere.example/'), 'plaza'));
assert.throws(() => registrations(map('/new-game/'), 'catalog'));
assert.throws(() =>
    registrations({ layers: [{ name: 'Games', objects: [{ type: 'Game', properties: [] }] }] }, 'plaza'),
);
assert.equal((await check()).files, 1);
for (const changes of [
    { 'gamekit-release.json': null, '': '<html>raw</html>' },
    { 'gamekit-release.json': '{}' },
    { 'gamekit-release.json': JSON.stringify({ ...data, loader: sri('fake') }) },
    { 'gamekit-release.json': JSON.stringify({ ...data, community: false }) },
    { 'gamekit-release.json': JSON.stringify({ ...data, files: { '../escape.js': hash } }) },
    { '': html.replace(marker, '') },
    { '': html.replace(marker, marker + marker) },
    { '': html.replace(loader, '') },
    { '': html.replace('data-community-entry', '') },
    { '': html.replace('data-gamekit-preload', '') },
    { [entry]: null },
    { [entry]: 'tampered' },
])
    await assert.rejects(check(changes));
console.log('Automatic discovery, registry validation, valid package and 12 rejection cases passed');
