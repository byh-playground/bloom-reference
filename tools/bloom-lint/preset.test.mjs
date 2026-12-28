import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { ESLint } from 'eslint';
import { bloomLint, explainLint } from './preset.mjs';

const sim = 'src/sim/demo.js';
const ui = 'src/ui/demo.js';
const lint = new ESLint({
    overrideConfigFile: true,
    overrideConfig: bloomLint({
        files: ['src/**/*.js'],
        browser: ['src/**/*.js'],
        simulation: [sim],
        ownedApi: [sim],
        data: ['src/data/**'],
        legacy: ['existing'],
    }),
});
async function inspect(code, filePath = sim) {
    const results = await lint.lintText(code, { filePath });
    const lines = explainLint(results, process.cwd());
    return { messages: results[0].messages, lines };
}
const count = (messages, id) => messages.filter((message) => message.ruleId === id).length;

test('only the deterministic profile rejects direct random and clock reads', async () => {
    const code =
        'Math.random(); Date.now(); performance.now(); globalThis.Math["random"](); new Date();';
    const { messages, lines } = await inspect(code);
    assert.equal(count(messages, 'bloom/no-ambient-time'), 5);
    assert.ok(lines.every((line) => line.includes('의도:') && line.includes('해결:')));
    assert.deepEqual((await inspect(code, ui)).messages, []);
    assert.deepEqual((await inspect('function f(Math) { return Math.random(); }')).messages, []);
});
test('static import, re-export and dynamic import obey the same boundary', async () => {
    const { messages } = await inspect(
        "import '../ui/a.js'; export * from '../../server/relay.js'; import('../ui/b.js'); import(name);",
    );
    assert.equal(count(messages, 'bloom/core-boundary'), 4);
    assert.deepEqual((await inspect("import '../common/protocol.js';")).messages, []);
    assert.equal(
        count(
            (await inspect("import('../../server/relay.js')", ui)).messages,
            'bloom/browser-boundary',
        ),
        1,
    );
});
test('lint-disable cannot suppress a real finding; catch may explain the fallback', async () => {
    const { messages, lines } = await inspect('/* eslint-disable */\ntry { foo(); } catch {}');
    assert.equal(count(messages, 'bloom/no-inline-config'), 1);
    assert.equal(count(messages, 'bloom/no-silent-catch'), 1);
    assert.equal(lines.length, 2);
    assert.deepEqual(
        (await inspect('try { foo(); } catch { /* Optional telemetry is best-effort. */ }'))
            .messages,
        [],
    );
});
test('GameKit hash pins are errors; version tag pins pass', async () => {
    const hash =
        "const url = 'https://cdn.jsdelivr.net/gh/byh-playground/bloom-gamekit@b206fe9/simloop.js';";
    const { messages, lines } = await inspect(hash, ui);
    assert.equal(count(messages, 'bloom/no-hash-pin'), 1);
    assert.ok(lines[0].includes('의도:') && lines[0].includes('해결:'));
    const tag =
        "const url = 'https://cdn.jsdelivr.net/gh/byh-playground/bloom-gamekit@0.69.2/simloop.js';";
    assert.deepEqual((await inspect(tag, ui)).messages, []);
});
test('vector text without a glyph atlas is an error; canvas text passes', async () => {
    const id = 'bloom/require-glyph-atlas';
    const missing =
        "import { VectorContext } from '@gamekit/rendering'; const ctx = new VectorContext(device); ctx.fillText('점수', 0, 0); ctx.measureText('점수');";
    const { messages, lines } = await inspect(missing, ui);
    assert.equal(count(messages, id), 2);
    assert.ok(lines.every((line) => line.includes('의도:') && line.includes('해결:')));
    const aliased =
        "import { VectorRenderer as Renderer } from '@gamekit/rendering'; class Hud { constructor(device) { this.vector = new Renderer(device, { initialVertices: 16 }); } draw() { this.vector.strokeText('체력', 0, 0); } }";
    assert.equal(count((await inspect(aliased, ui)).messages, id), 1);
    const viaVector =
        "import { VectorContext } from '@gamekit/rendering'; const ctx = new VectorContext(device, { glyphAtlas: null }); const alias = ctx; alias.vector.fillText('점수', 0, 0);";
    assert.equal(count((await inspect(viaVector, ui)).messages, id), 1);
    const withAtlas =
        "import { VectorContext } from '@gamekit/rendering'; const ctx = new VectorContext(device, { glyphAtlas: atlas }); ctx.fillText('점수', 0, 0);";
    assert.deepEqual((await inspect(withAtlas, ui)).messages, []);
    const unknownOptions =
        "import { VectorContext } from '@gamekit/rendering'; const ctx = new VectorContext(device, options); ctx.fillText('점수', 0, 0);";
    assert.deepEqual((await inspect(unknownOptions, ui)).messages, []);
    const canvasOnly =
        "const ctx = canvas.getContext('2d'); ctx.fillText('점수', 0, 0); ctx.measureText('점수');";
    assert.deepEqual((await inspect(canvasOnly, ui)).messages, []);
    const mixed =
        "import { VectorContext } from '@gamekit/rendering'; const vector = new VectorContext(device); const ctx = canvas.getContext('2d'); ctx.fillText('점수', 0, 0); vector.fillRect(0, 0, 1, 1);";
    assert.deepEqual((await inspect(mixed, ui)).messages, []);
    const passedIn = 'function draw(ctx) { ctx.fillText("점수", 0, 0); }';
    assert.deepEqual((await inspect(passedIn, ui)).messages, []);
});
test('owned public API checks declarations, local export aliases and default functions', async () => {
    const snippets = [
        'export function stray() {}',
        'const local = () => {}; export { local as stray };',
        'export default () => {};',
        'export const stray = function () {};',
    ];
    for (const snippet of snippets) {
        const { messages } = await inspect(snippet);
        assert.equal(count(messages, 'bloom/owned-public-api'), 1);
        assert.ok(messages.every((message) => message.severity === 2));
    }
    const good =
        'export class D { static action() {} static instance() { return value; } } export const value = new D(); export function existing() {} function helper() {}';
    assert.deepEqual((await inspect(good)).messages, []);
    assert.deepEqual((await inspect(snippets[0], ui)).messages, []);
});
test('stateless domain API uses static class methods without banning other functions', async () => {
    const id = 'bloom/owned-public-api';
    const bad = 'export function calculateDamage(base, armor) { return Math.max(0, base - armor); }';
    const good = 'export class Damage { static calculate(base, armor) { return Math.max(0, base - armor); } static canHit(distance, range) { return distance <= range; } }';
    assert.equal(count((await inspect(bad)).messages, id), 1);
    assert.deepEqual((await inspect(good)).messages, []);
    assert.deepEqual((await inspect(bad, ui)).messages, []);
    const callback = 'export class Damage { static calculateAll(inputs) { return inputs.map(value => Math.max(0, value)); } }';
    assert.deepEqual((await inspect(callback)).messages, []);
    const dto = 'export const snapshot = { hp: 100 }; export const vertices = new Float32Array(12);';
    assert.deepEqual((await inspect(dto)).messages, []);
});
test('Class-first lint detects only direct self state mutation in owned public literals', async () => {
    const id = 'bloom/owned-public-api';
    for (const code of [
        'export const unit = { hp: 10, damage() { this.hp--; } };',
        'const unit = { hp: 10, damage(n) { this["hp"] -= n; } }; export { unit as fighter };',
        'export default { hp: 10, damage(n) { if (n) this.hp -= n; } };',
    ]) {
        assert.equal(count((await inspect(code)).messages, id), 1);
        assert.deepEqual((await inspect(code, ui)).messages, []);
    }
    for (const code of [
        'export class Unit { hp = 10; damage() { this.hp--; } }',
        'export const dto = { hp: 10 };',
        'export const math = { scale: 2, apply(x) { return x * this.scale; } };',
        'export const stateless = { apply(x) { x.hp--; } };',
        'export const builder = { hp: 10, make() { return function() { this.hp--; }; } };',
        'export const vertices = new Float32Array(12); function calc(x) { return x*x; }',
        'export const existing = { hp: 10, damage() { this.hp--; } };',
        'let unit = {hp:10, damage(){this.hp--}}; unit = new class {hp=10; damage(){this.hp--}}; export {unit};',
        'export let unit = {hp:10, damage(){this.hp--}}; unit = new class {hp=10; damage(){this.hp--}};',
    ]) assert.deepEqual((await inspect(code)).messages, []);
});
test('LOC 500/80 are errors and skip comments, blank lines and designated data', async () => {
    const body = 'x++;\n'.repeat(502);
    const code = 'function sample() {\n' + body + '}';
    const { messages, lines } = await inspect(code);
    for (const id of ['max-lines', 'max-lines-per-function']) {
        assert.equal(messages.find((message) => message.ruleId === id)?.severity, 2);
        assert.ok(lines.find((line) => line.includes(id))?.includes('해결:'));
    }
    assert.deepEqual((await inspect(code, 'src/data/catalog.js')).messages, []);
    assert.deepEqual(
        (await inspect('function sample() {\n' + '// note\n\n'.repeat(502) + '}')).messages,
        [],
    );
});
test('cognitive complexity uses Sonar’s threshold but blocks', async () => {
    const code = 'function nested() {' + 'if (ready) {'.repeat(6) + 'run();' + '}'.repeat(6) + '}';
    const { messages, lines } = await inspect(code);
    const finding = messages.find((message) => message.ruleId === 'sonarjs/cognitive-complexity');
    assert.equal(finding?.severity, 2);
    assert.ok(lines.some((line) => line.includes('중첩 분기') && line.includes('해결:')));
});

const boundaryLint = new ESLint({
    overrideConfigFile: true,
    overrideConfig: bloomLint({
        files: ['src/**/*.js', 'src/**/*.mjs'],
        browser: ['src/**/*.js', 'src/**/*.mjs'],
        simulation: {
            roots: ['src/raid/simulation', 'src/dungeon/simulation'],
            forbidden: ['src/raid/render-*.js', 'src/dungeon/*-art.js'],
        },
        moduleAliases: {
            '@game/': 'src/',
            '@game/draw/': 'src/raid/',
            '@renderer': '/src/raid/render-presentation.js',
            '#scene': 'src/raid/render-presentation.js',
            '@gateway': 'server/relay.js',
        },
    }),
});
async function underBoundary(code, filePath) {
    const [result] = await boundaryLint.lintText(code, { filePath });
    return result.messages;
}

test('new and deeply nested files inside simulation roots inherit the error rules', async () => {
    const code = 'Math.random(); Date.now(); performance.now();';
    for (const file of [
        'src/raid/simulation/future-skill.js',
        'src/raid/simulation/enemy/pattern.mjs',
        'src/dungeon/simulation/boss.js',
    ]) {
        const messages = await underBoundary(code, file);
        assert.equal(count(messages, 'bloom/no-ambient-time'), 3, file);
        assert.ok(messages.every((m) => m.severity === 2));
    }
    for (const outside of ['src/raid/raid-hit-effects.js', 'src/raid/simulation-view/hud.js']) {
        assert.deepEqual(await underBoundary(code, outside), [], outside);
    }
});

test('relative, absolute, dynamic, re-export and alias paths agree at simulation boundaries', async () => {
    const path = 'src/raid/simulation/future-skill.js';
    const edges = [
        "import '../render-presentation.js';",
        "import '/src/raid/render-presentation.js';",
        "export * from '../render-presentation';",
        "export { draw } from '@renderer';",
        "export { draw } from '#scene';",
        "import('../render-presentation.js?build=3');",
        "import('@game/draw/render-presentation.js');",
        "import '@game/dungeon/mob-art.js';",
    ];
    for (const edge of edges) {
        const messages = await underBoundary(edge, path);
        assert.equal(count(messages, 'bloom/core-boundary'), 1, edge);
        assert.equal(messages[0].severity, 2);
    }
    assert.deepEqual(
        await underBoundary("import '../render-presentation-data.js';", 'src/ui/demo.js'),
        [],
    );
    assert.deepEqual(await underBoundary("import '../pure-math.js'; import 'three';", path), []);
    assert.equal(
        count(
            await underBoundary("import '@gateway';", 'src/ui/demo.js'),
            'bloom/browser-boundary',
        ),
        1,
    );
    assert.deepEqual(await underBoundary("import '@renderer';", 'src/ui/demo.js'), []);
});

test('simulation roots are real directories, not accidental blanket globs', () => {
    assert.throws(
        () => bloomLint({ files: ['src/**/*.js'], simulation: { roots: ['src/**'] } }),
        /simulation.roots/u,
    );
    assert.throws(
        () => bloomLint({ files: ['src/**/*.js'], simulation: { roots: ['../src'] } }),
        /simulation.roots/u,
    );
    assert.throws(
        () =>
            bloomLint({
                files: ['src/**/*.js'],
                simulation: { roots: ['src/simulation'], forbidden: 'src/foo.js' },
            }),
        /simulation.forbidden/u,
    );
});

test('combat rejects direct loading and aliases; only named startup factories may allocate', async () => {
    const engine = new ESLint({
        overrideConfigFile: true,
        overrideConfig: bloomLint({
            files: ['src/**/*.js'],
            preload: {
                files: ['src/raid/**/*.js'],
                allow: {
                    'src/raid/targets.js': { prepareTargets: ['WebGLRenderTarget'] },
                },
            },
        }),
    });
    const check = async (code, filePath = 'src/raid/test.js') =>
        (await engine.lintText(code, { filePath }))[0].messages.filter(
            (message) => message.ruleId === 'bloom/no-direct-preload',
        );
    const blocked = await check(
        "import { TextureLoader as Loader } from 'three'; const Alloc = THREE['WebGLRenderTarget']; new Alloc(1, 1); new window.AudioContext(); fetch('/fx'); renderer.initTexture(tex); import('./fx.js');",
    );
    assert.equal(blocked.length, 6);
    assert.equal((await check('const { WebGLRenderTarget: Target } = THREE;')).length, 1);
    assert.ok(
        blocked.every(({ severity, message }) => severity === 2 && message.includes('해결:')),
    );
    assert.deepEqual(await check('const fetch = () => null; fetch(); save.load();'), []);
    assert.deepEqual(await check('new AudioContext();', 'src/menu.js'), []);
    assert.deepEqual(
        await check(
            'function prepareTargets() { return new T.WebGLRenderTarget(); }',
            'src/raid/targets.js',
        ),
        [],
    );
    assert.equal(
        (
            await check(
                'function prepareTargets() { return () => new T.WebGLRenderTarget(); }',
                'src/raid/targets.js',
            )
        ).length,
        1,
    );
});

test('only an eager registered factory may construct combat meshes and badges', async () => {
    const filePath = 'src/raid/drop.js';
    const api = 'bloom/no-unregistered-presentation';
    const create = (legacy = {}) =>
        new ESLint({
            overrideConfigFile: true,
            overrideConfig: bloomLint({
                files: ['src/**/*.js'],
                presentation: { files: ['src/raid/**/*.js'], legacy },
            }),
        });
    async function findings(code, lint = create()) {
        return (await lint.lintText(code, { filePath }))[0].messages.filter(
            (m) => m.ruleId === api,
        );
    }

    const oldDrop = 'new THREE.Mesh(shape, paint);';
    const oldBadge = "const tag = document.createElement('span'); tag.innerHTML = markup;";
    const blocked = await findings(oldDrop + oldBadge);
    assert.equal(blocked.length, 3);
    assert.ok(blocked.every((m) => m.severity === 2 && m.message.includes('해결:')));
    assert.equal(
        (await findings("import { Mesh as Chest } from 'three'; new Chest(shape, paint);")).length,
        1,
    );
    assert.equal(
        (await findings('const { Mesh: Chest } = THREE; new Chest(shape, paint);')).length,
        1,
    );
    assert.deepEqual(
        await findings(
            "preload.registerFactory('drop', () => { const tag = document.createElement('span'); tag.innerHTML = markup; return new THREE.Mesh(shape, paint); }, { sample }); new THREE.Vector3();",
        ),
        [],
    );
    assert.equal(
        (
            await findings(
                "preload.registerFactory('drop', () => () => new THREE.Mesh(shape, paint), { sample });",
            )
        ).length,
        1,
    );
    assert.equal(
        (
            await findings(
                'preload.registerFactory(key, () => new THREE.Mesh(shape, paint), { sample });',
            )
        ).length,
        1,
    );

    const site = blocked[0].message.match(/preload-site:([0-9a-f]{20})/u)[1];
    const pinned = create({ [filePath]: { [site]: 1 } });
    assert.deepEqual(await findings(oldDrop, pinned), []);
    assert.equal((await findings(oldDrop + oldDrop, pinned)).length, 1);
    assert.equal((await findings('new THREE.Mesh(otherShape, paint);', pinned)).length, 1);
});

test('the policy coverage table lists each enabled preset rule exactly once', () => {
    const configs = bloomLint({
        files: ['src/**/*.js'],
        browser: ['src/**/*.js'],
        simulation: { roots: ['src/simulation'] },
        ownedApi: ['src/**/*.js'],
        preload: { files: ['src/**/*.js'] },
        presentation: { files: ['src/**/*.js'] },
    });
    const enabled = new Set(
        configs.flatMap((config) =>
            Object.entries(config.rules ?? {})
                .filter(([, setting]) =>
                    ['error', 'warn'].includes(Array.isArray(setting) ? setting[0] : setting),
                )
                .map(([id]) => id),
        ),
    );
    const readme = readFileSync(new URL('./README.md', import.meta.url), 'utf8');
    const documented = [...readme.matchAll(/^\| `([^`]+)` \| /gmu)].map((match) => match[1]);
    assert.equal(documented.length, new Set(documented).size, 'duplicate documented lint rule');
    assert.deepEqual(documented.sort(), [...enabled].sort());
});

test('content files warn without an expansion ladder; ladder or non-content passes', async () => {
    const id = 'bloom/require-expansion-ladder';
    const without = mkdtempSync(join(tmpdir(), 'bloom-lint-no-ladder-'));
    const withLadder = mkdtempSync(join(tmpdir(), 'bloom-lint-ladder-'));
    try {
        mkdirSync(join(withLadder, 'spec'));
        writeFileSync(join(withLadder, 'spec', 'expansion-ladder.md'), '# 확장 사다리\n');
        const make = (cwd) =>
            new ESLint({
                cwd,
                overrideConfigFile: true,
                overrideConfig: bloomLint({ files: ['src/**/*.js'] }),
            });
        const check = async (engine, filePath) =>
            (await engine.lintText('export const value = 1;', { filePath }))[0].messages.filter(
                (message) => message.ruleId === id,
            );
        const warned = await check(make(without), 'src/content/levels.js');
        assert.equal(warned.length, 1);
        assert.equal(warned[0].severity, 1, '경고로 시작해 기존 게임을 막지 않는다');
        assert.ok(warned[0].message.includes('의도:') && warned[0].message.includes('해결:'));
        assert.equal((await check(make(without), 'src/stage-data.js')).length, 1);
        assert.deepEqual(await check(make(without), 'src/ui/hud.js'), []);
        assert.deepEqual(await check(make(withLadder), 'src/content/levels.js'), []);
    } finally {
        rmSync(without, { recursive: true, force: true });
        rmSync(withLadder, { recursive: true, force: true });
    }
});

test('owned APIs cannot conceal mutable state in a returned closure or frozen literal', async () => {
    const id = 'bloom/owned-public-api';
    for (const code of [
        'export const counter = (() => { let n = 0; return Object.freeze({ next(){return ++n;} }); })();',
        'export const counter = (() => { let n = 0; if (true) return () => ++n; })();',
        'export const counter = (() => { const state = {n:0}; return () => ++state.n; })();',
        'export const counter = (() => ({ n:0, next(){return ++this.n;} }))();',
        'export const attack = (() => { let cooldown = 10; return () => --cooldown; })();',
        'const counter = (function () { let n = 0; return { next() { return n++; } }; })(); export {counter};',
        'export default Object.freeze({hp: 10, hit() { this.hp--; }});',
    ]) {
        assert.equal(count((await inspect(code)).messages, id), 1);
        assert.deepEqual((await inspect(code, ui)).messages, []);
    }
    for (const code of [
        'export const data = Object.freeze({ hp: 10 });',
        'export const read = (() => { const n = 1; return () => n; })();',
        'export const read = (() => { let n = 1; return () => { let n = 2; return ++n; }; })();',
    ]) assert.equal(count((await inspect(code)).messages, id), 0);
});
