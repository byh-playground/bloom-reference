import assert from 'node:assert/strict';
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
