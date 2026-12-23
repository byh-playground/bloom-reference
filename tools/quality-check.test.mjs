// quality-check 자체 테스트. 일부러 깨뜨린 입력에서 실패하는지 확인한다.
// 실행: node --test tools/quality-check.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = join(dirname(fileURLToPath(import.meta.url)), 'quality-check.mjs');

function validFixture() {
    return {
        'rules/quality.md': '- [QLT-001][P1] **등급** — 본문\n- [QLT-002][P1] **게이트** — 본문\n',
        'quality/bands.json': JSON.stringify({
            schema_version: 1,
            merge_gate: false,
            status: 'starting_hypothesis',
            metrics: { interval_sec: { min: 3, max: 7 }, skill_gap: { order: ['random', 'lookahead'] } },
            simulation: { seeds: 200 },
        }),
        'quality/golden/manifest.json': JSON.stringify({
            schema_version: 1,
            cap: { max_items: 50, max_captures_per_item: 2, max_long_edge_px: 1280, max_file_kb: 300, max_total_mb: 30 },
            items: [
                {
                    id: 'golden-001',
                    subject: '탈락 사례',
                    verdict: 'reject',
                    reason: '톤 불일치',
                    rule_ids: ['QLT-001'],
                    capture_status: 'missing',
                    captures: [],
                },
            ],
        }),
        'quality/golden/motion.json': JSON.stringify({ schema_version: 1, items: [] }),
        'quality/rubric/motion.md': '# 동작\n\n버전: 1 (2026-12-23)\n',
        'quality/rubric/visual.md': '# 시각\n\n버전: 1 (2026-12-23)\n',
        'quality/rubric/fun.md': '# 재미\n\n버전: 1 (2026-12-23)\n',
        'quality/rubric/expansion.md': '# 확장\n\n버전: 1 (2026-12-23)\n',
        'quality/templates/quality-stamp.json': JSON.stringify({
            schema_version: 1,
            game: 'bloom-new-game',
            reference_commit: 'aba16a7',
            template_reference_commit: null,
            bands_schema_version: 1,
            default_grade: 'standard',
            rule_refs: ['QLT-001'],
            exceptions: [],
            updated_at: '2026-12-23',
        }),
        'examples/game-template/quality-stamp.json': JSON.stringify({
            schema_version: 1,
            game: 'bloom-new-game',
            reference_commit: 'd6fadbc',
            template_reference_commit: 'd6fadbc',
            bands_schema_version: 1,
            default_grade: 'standard',
            rule_refs: ['QLT-001'],
            exceptions: [],
            updated_at: '2026-12-23',
        }),
        'quality/feedback-inbox.md':
            '# 인박스\n\n## 미변환\n\n| 날짜 | 피드백 원문 요지 | 대상 | 분류 후보 |\n| --- | --- | --- | --- |\n|  |  |  |  |\n\n## 변환 기록\n\n| 날짜 | 피드백 요지 | 변환처 ID |\n| --- | --- | --- |\n| 2026-12-23 | 요지 | QLT-001, golden-001 |\n',
    };
}

function run(mutate) {
    const files = validFixture();
    mutate?.(files);
    const root = mkdtempSync(join(tmpdir(), 'quality-check-'));
    try {
        for (const [rel, content] of Object.entries(files)) {
            mkdirSync(join(root, dirname(rel)), { recursive: true });
            writeFileSync(join(root, rel), content);
        }
        const result = spawnSync(process.execPath, [script, '--root', root], { encoding: 'utf8' });
        return { status: result.status, output: result.stdout + result.stderr };
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
}

const editJson = (files, rel, edit) => {
    const data = JSON.parse(files[rel]);
    edit(data);
    files[rel] = JSON.stringify(data);
};

test('valid assets pass', () => {
    const { status, output } = run();
    assert.equal(status, 0, output);
});

test('bands: merge_gate true and inverted range fail', () => {
    const gate = run((files) => editJson(files, 'quality/bands.json', (d) => (d.merge_gate = true)));
    assert.equal(gate.status, 1);
    assert.match(gate.output, /merge_gate/u);
    const range = run((files) => editJson(files, 'quality/bands.json', (d) => (d.metrics.interval_sec.min = 9)));
    assert.equal(range.status, 1);
    assert.match(range.output, /뒤집혔습니다/u);
    const version = run((files) => editJson(files, 'quality/bands.json', (d) => (d.schema_version = 2)));
    assert.equal(version.status, 1);
    assert.match(version.output, /schema_version/u);
});

test('golden: cap over rule limit, bad status and phantom capture fail', () => {
    const cap = run((files) => editJson(files, 'quality/golden/manifest.json', (d) => (d.cap.max_items = 51)));
    assert.equal(cap.status, 1);
    assert.match(cap.output, /QLT-009 상한/u);
    const status = run((files) =>
        editJson(files, 'quality/golden/manifest.json', (d) => (d.items[0].capture_status = 'done')),
    );
    assert.equal(status.status, 1);
    assert.match(status.output, /capture_status/u);
    const phantom = run((files) =>
        editJson(files, 'quality/golden/manifest.json', (d) => {
            d.items[0].capture_status = 'present';
            d.items[0].captures = ['golden-001-reject.png'];
        }),
    );
    assert.equal(phantom.status, 1);
    assert.match(phantom.output, /파일 .*가 없습니다/u);
    const unknownRule = run((files) =>
        editJson(files, 'quality/golden/manifest.json', (d) => (d.items[0].rule_ids = ['QLT-099'])),
    );
    assert.equal(unknownRule.status, 1);
    assert.match(unknownRule.output, /QLT-099/u);
});

test('golden: oversized capture file fails size and long-edge caps', () => {
    const { status, output } = run((files) => {
        // 2000x100 PNG 헤더 + 301KB 본문으로 장변·파일 크기 상한을 동시에 넘긴다.
        const png = Buffer.alloc(301 * 1024);
        png.writeUInt32BE(0x89504e47, 0);
        png.writeUInt32BE(2000, 16);
        png.writeUInt32BE(100, 20);
        files['quality/golden/big.png'] = png;
        editJson(files, 'quality/golden/manifest.json', (d) => {
            d.items[0].capture_status = 'present';
            d.items[0].captures = ['big.png'];
        });
    });
    assert.equal(status, 1);
    assert.match(output, /파일당 상한/u);
    assert.match(output, /장변 2000px/u);
});

test('rubric without version line and inbox without conversion target fail', () => {
    const rubric = run((files) => (files['quality/rubric/fun.md'] = '# 재미\n'));
    assert.equal(rubric.status, 1);
    assert.match(rubric.output, /버전 표기/u);
    const inbox = run((files) => {
        files['quality/feedback-inbox.md'] = files['quality/feedback-inbox.md'].replace('QLT-001, golden-001', '');
    });
    assert.equal(inbox.status, 1);
    assert.match(inbox.output, /변환처 ID 칸이 비었습니다/u);
    const dangling = run((files) => {
        files['quality/feedback-inbox.md'] = files['quality/feedback-inbox.md'].replace('golden-001', 'golden-099');
    });
    assert.equal(dangling.status, 1);
    assert.match(dangling.output, /golden-099/u);
});

test('missing asset file is an execution error, not a validation failure', () => {
    const { status, output } = run((files) => delete files['quality/bands.json']);
    assert.equal(status, 2);
    assert.match(output, /실행 오류/u);
});

test('game template stamp: broken schema fails', () => {
    const broken = run((files) =>
        editJson(files, 'examples/game-template/quality-stamp.json', (d) => (d.default_grade = 'whenever')),
    );
    assert.equal(broken.status, 1);
    assert.match(broken.output, /examples\/game-template\/quality-stamp\.json/u);
});

test('stamp template: duplicated gamekit version and expiry-less exception fail', () => {
    const dup = run((files) => editJson(files, 'quality/templates/quality-stamp.json', (d) => (d.gamekit_version = '0.72.0')));
    assert.equal(dup.status, 1);
    assert.match(dup.output, /복제하지 마세요/u);
    const eternal = run((files) =>
        editJson(files, 'quality/templates/quality-stamp.json', (d) =>
            d.exceptions.push({ rule_id: 'QLT-002', reason: '사유', approved_at: '2026-12-23' }),
        ),
    );
    assert.equal(eternal.status, 1);
    assert.match(eternal.output, /expires_at/u);
});

test('golden: pass without user judgment basis fails', () => {
    const noBasis = run((files) =>
        editJson(files, 'quality/golden/manifest.json', (d) => (d.items[0].verdict = 'pass')),
    );
    assert.notEqual(noBasis.status, 0);
    assert.match(noBasis.output, /pass_basis/u);
    const rolePass = run((files) =>
        editJson(files, 'quality/golden/manifest.json', (d) => {
            d.items[0].capture_status = 'present';
            d.items[0].captures = [{ file: 'captures/x.jpg', role: 'pass' }];
        }),
    );
    assert.notEqual(rolePass.status, 0);
    assert.match(rolePass.output, /improved-below-bar/u);
});

test('a missing clip is an honest rejection, never a motion pass; frames and trace are independently required', () => {
    const item = { id: 'motion-001', pair_id: 'board-move', subject: 'board', build: 'abcd123', basis: 'user review', verdict: 'reject',
        evidence_status: 'missing', missing_reason: 'no recording' };
    const check = (extra) => run((files) => editJson(files, 'quality/golden/motion.json',
        (d) => d.items.push({ ...item, ...extra })));
    assert.equal(check({}).status, 0);
    assert.equal(check({ verdict: 'pass' }).status, 1);
    const ev = { video_url: 'https://example.com/v', trace_url: 'https://example.com/t', run_id: 'r1',
        scenario: 'move', seed_or_reason: '42', runtime: 'browser 142', device: 'device b', viewport_dpr: '480x800@2',
        input_type: 'touch', duration_s: 6, capture_offsets_ms: Array.from({ length: 180 }, (_, i) => i * 1000 / 30), captured_frames: 180, sim_tps: 30, encoded_fps: 30 };
    const withEv = (overrides) => check({ verdict: 'pass', evidence_status: 'present', evidence: { ...ev, ...overrides } });
    assert.equal(withEv({}).status, 0);
    for (const bad of [{ captured_frames: 1 }, { trace_url: '' }, { trace_url: ev.video_url }, { run_id: '' }, { duration_s: 1 }])
        assert.equal(withEv(bad).status, 1);
});

test('a high-FPS encode cannot promote sparse, duplicated or bunched source samples', () => {
    const ev = { video_url: 'https://example.com/v', trace_url: 'https://example.com/t', run_id: 'r', scenario: 'tap',
        seed_or_reason: 'no rng', runtime: 'c142', device: 'pc', viewport_dpr: '800x600@1', input_type: 'click',
        duration_s: 5, captured_frames: 2, capture_offsets_ms: [0, 2500], sim_tps: 30, encoded_fps: 60 };
    const check = (verdict, extra) => run((files) => editJson(files, 'quality/golden/motion.json',
        (d) => d.items.push({ id: 'motion-002', pair_id: 'm', subject: 'move', build: 'c42', basis: 'observer', verdict,
            evidence_status: 'present', evidence: { ...ev, ...extra } })));
    assert.equal(check('pass', {}).status, 1);
    assert.equal(check('reject', { limitation: 'unknown' }).status, 0);
    assert.equal(check('reject', {}).status, 1);
    for (const ts of [Array(150).fill(0), Array.from({length:150}, (_, i) => i)])
        assert.equal(check('pass', {captured_frames: 150, capture_offsets_ms: ts}).status, 1);
    const regular = {captured_frames: 150, capture_offsets_ms: Array.from({length:150}, (_, i) => i * 1000 / 30)};
    for (const hz of [1, 15, 100000])
        assert.equal(check('pass', {...regular, encoded_fps: hz}).status, 1);
});
test('motion gallery caps reject duplicate votes within a pair and items above 50', () => {
    const check = (n, key) => run((files) => editJson(files, 'quality/golden/motion.json',
        (d) => { d.items = Array.from({length:n}, (_, i) => ({id: 'motion-' + String(i).padStart(3, '0'),
            pair_id:key(i), subject:'scene', build:'v1', basis:'player', verdict:'reject', evidence_status:'missing',
            missing_reason:'old run'})); }));
    assert.equal(check(50, (i) => String(i)).status, 0);
    assert.equal(check(51, (i) => String(i)).status, 1);
    assert.equal(check(2, () => 'same').status, 1);
});
