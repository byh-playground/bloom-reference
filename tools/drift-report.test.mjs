// drift-report 자체 테스트. 정상·낡은 핀·만료 예외·깨진 참조·오래된 인박스를 확인한다.
// 실행: node --test tools/drift-report.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = join(dirname(fileURLToPath(import.meta.url)), 'drift-report.mjs');

function run(mutate) {
    const root = mkdtempSync(join(tmpdir(), 'drift-report-'));
    const files = {
        'rules/quality.md': '- [QLT-001][P1] **등급** — 본문\n- [QLT-002][P1] **게이트** — 본문\n',
        'quality/bands.json': JSON.stringify({ schema_version: 1 }),
        'quality/feedback-inbox.md':
            '# 인박스\n\n## 미변환\n\n| 날짜 | 피드백 원문 요지 | 대상 | 분류 후보 |\n| --- | --- | --- | --- |\n|  |  |  |  |\n\n## 변환 기록\n',
        'game-a/quality-stamp.json': JSON.stringify({
            schema_version: 1,
            game: 'game-a',
            reference_commit: 'aba16a7',
            template_reference_commit: 'aba16a7',
            bands_schema_version: 1,
            default_grade: 'standard',
            rule_refs: ['QLT-001'],
            exceptions: [],
            updated_at: '2026-12-23',
        }),
        'game-a/gamekit.json': JSON.stringify({ version: '0.72.0' }),
    };
    mutate?.(files);
    try {
        for (const [rel, content] of Object.entries(files)) {
            mkdirSync(join(root, dirname(rel)), { recursive: true });
            writeFileSync(join(root, rel), content);
        }
        const result = spawnSync(process.execPath, [
            script,
            '--latest-gamekit', '0.72.0',
            '--today', '2026-12-23',
            '--inbox', join(root, 'quality/feedback-inbox.md'),
            '--bands', join(root, 'quality/bands.json'),
            '--rules-dir', join(root, 'rules'),
            join(root, 'game-a/quality-stamp.json'),
        ], { encoding: 'utf8' });
        return { status: result.status, output: result.stdout + result.stderr };
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
}

const editStamp = (files, edit) => {
    const data = JSON.parse(files['game-a/quality-stamp.json']);
    edit(data);
    files['game-a/quality-stamp.json'] = JSON.stringify(data);
};

test('up-to-date stamp passes', () => {
    const { status, output } = run();
    assert.equal(status, 0, output);
});

test('stale gamekit pin is drift', () => {
    const { status, output } = run((files) => (files['game-a/gamekit.json'] = JSON.stringify({ version: '0.69.2' })));
    assert.equal(status, 1);
    assert.match(output, /gamekit-pin-stale/u);
});

test('vendor lock pin is read when gamekit.json is absent', () => {
    const stale = run((files) => {
        delete files['game-a/gamekit.json'];
        files['game-a/gamekit.lock.json'] = JSON.stringify({ version: 'v0.69.3' });
    });
    assert.equal(stale.status, 1);
    assert.match(stale.output, /gamekit-pin-stale/u);
    assert.match(stale.output, /v0\.69\.3\(gamekit\.lock\.json\)/u);
    const missing = run((files) => delete files['game-a/gamekit.json']);
    assert.equal(missing.status, 1);
    assert.match(missing.output, /gamekit-pin-missing/u);
});

test('expired exception and broken rule ref are drift', () => {
    const expired = run((files) =>
        editStamp(files, (d) =>
            d.exceptions.push({ rule_id: 'QLT-002', reason: '사유', approved_at: '2026-11-01', expires_at: '2026-12-01' }),
        ),
    );
    assert.equal(expired.status, 1);
    assert.match(expired.output, /exception-expired/u);
    const broken = run((files) => editStamp(files, (d) => (d.rule_refs = ['QLT-099'])));
    assert.equal(broken.status, 1);
    assert.match(broken.output, /broken-rule-ref/u);
});

test('active exception is visible drift, not a silent pass', () => {
    const { status, output } = run((files) =>
        editStamp(files, (d) =>
            d.exceptions.push({
                rule_id: 'QLT-002',
                reason: '확장 사다리 없음',
                approved_at: '2026-12-23',
                expires_at: '2027-01-23',
            }),
        ),
    );
    assert.equal(status, 1);
    assert.match(output, /exception-active/u);
    assert.match(output, /확장 사다리 없음/u);
});

test('bands schema mismatch and stale inbox are drift', () => {
    const mismatch = run((files) => editStamp(files, (d) => (d.bands_schema_version = 2)));
    assert.equal(mismatch.status, 1);
    assert.match(mismatch.output, /bands-schema-mismatch/u);
    const inbox = run((files) => {
        files['quality/feedback-inbox.md'] = files['quality/feedback-inbox.md'].replace(
            '|  |  |  |  |',
            '| 2026-11-01 | 오래된 피드백 | 게임 | 규칙 |',
        );
    });
    assert.equal(inbox.status, 1);
    assert.match(inbox.output, /inbox-stale/u);
});
