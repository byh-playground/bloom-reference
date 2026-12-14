import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { serveGitSnapshot } from './git-snapshot-server.mjs';

test('serves only tracked allowlisted assets at the fixed commit over localhost', async () => {
    const cwd = await mkdtemp(join(tmpdir(), 'bloom-qa-fixture-'));
    const git = (...args) => execFileSync('git', args, { cwd, stdio: 'pipe' });
    let server;
    try {
        git('init', '-q');
        await mkdir(join(cwd, 'src'));
        await writeFile(join(cwd, 'index.html'), '<p>baseline</p>');
        await writeFile(join(cwd, 'src', 'app.js'), 'export const actual = 1;');
        await writeFile(join(cwd, 'private.txt'), 'not a browser asset');
        git('add', '.');
        git(
            '-c',
            'user.name=Fixture',
            '-c',
            'user.email=fixture@example.invalid',
            'commit',
            '-qm',
            'fixture',
        );
        await writeFile(join(cwd, 'index.html'), '<p>edited</p>');
        const allow = (path) => path === 'index.html' || path.startsWith('src/');
        await assert.rejects(serveGitSnapshot({ cwd, ref: '--help', allow }));
        server = await serveGitSnapshot({ cwd, ref: 'HEAD', allow });
        const url = new URL(server.url);
        assert.equal(url.hostname, '127.0.0.1');
        const html = await fetch(server.url);
        assert.equal(await html.text(), '<p>baseline</p>');
        assert.equal(html.headers.get('cross-origin-embedder-policy'), 'require-corp');
        const script = await fetch(server.url + '/src/app.js');
        assert.match(script.headers.get('content-type'), /javascript/);
        assert.equal(await script.text(), 'export const actual = 1;');
        for (const path of ['/private.txt', '/.git/config', '/src/%2E%2E%2Fprivate.txt']) {
            assert.equal((await fetch(server.url + path)).status, 404);
        }
    } finally {
        await server?.close();
        await rm(cwd, { recursive: true, force: true });
    }
});
