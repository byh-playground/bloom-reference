// 퀄리티 SSOT 자산 정합 검사. 의존성 없이 Node로 실행한다.
//
//   node tools/quality-check.mjs [--root <레포 루트>]
//
// 검사 대상: quality/bands.json, quality/golden/manifest.json(+캡처 실물),
// quality/rubric 4종, quality/feedback-inbox.md, quality/templates/quality-stamp.json 예시와
// examples/game-template/quality-stamp.json 실물 스키마, quality 자산 안의 QLT ID 참조.
// 규칙 원본은 rules/quality.md(QLT-001~013)다.
//
// 이 검사는 자산 자체의 스키마·상한·참조 정합만 본다. 봇 밴드(G2)·시각
// 루브릭(G3) 판정은 PM-014에 따라 PR 머지 게이트가 아니며, 이 명령도
// 별도 명령으로 실행한다. 종료 코드: 0 통과, 1 검증 실패, 2 사용법·입출력 오류.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateStamp } from './quality-stamp.mjs';

const SUPPORTED_SCHEMA = 1;
// QLT-009 캡처 상한. manifest의 cap이 이 값을 넘으면 규칙 위반이다.
const GOLDEN_CAP = { max_items: 50, max_captures_per_item: 2, max_long_edge_px: 1280, max_file_kb: 300, max_total_mb: 30 };
const RUBRICS = ['visual.md', 'fun.md', 'expansion.md', 'motion.md'];
const CAPTURE_STATUSES = ['missing', 'present'];
const VERDICTS = ['pass', 'reject'];
const CAPTURE_ROLES = ['pass', 'reject', 'improved-below-bar'];

const failures = [];
const fail = (file, item, reason) => failures.push({ file, item, reason });
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);

function parseArgs(argv) {
    let root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
    for (let i = 0; i < argv.length; i += 1) {
        if (argv[i] === '--root' && argv[i + 1]) root = resolve(argv[(i += 1)]);
        else throw new Error(`알 수 없는 인자: ${argv[i]} (사용법: node tools/quality-check.mjs [--root <경로>])`);
    }
    return root;
}

function readJson(root, relPath) {
    const abs = join(root, relPath);
    if (!existsSync(abs)) throw new Error(`${relPath} 파일이 없습니다.`);
    try {
        return JSON.parse(readFileSync(abs, 'utf8'));
    } catch (error) {
        throw new Error(`${relPath} JSON 파싱 실패: ${error.message}`);
    }
}

function readText(root, relPath) {
    const abs = join(root, relPath);
    if (!existsSync(abs)) throw new Error(`${relPath} 파일이 없습니다.`);
    return readFileSync(abs, 'utf8');
}

function checkSchemaVersion(file, data) {
    if (data.schema_version !== SUPPORTED_SCHEMA)
        fail(file, 'schema_version', `지원 버전 ${SUPPORTED_SCHEMA}이어야 합니다(현재 ${JSON.stringify(data.schema_version)}). 스키마를 올리면 이 검사도 함께 갱신하세요.`);
}

function checkBands(root) {
    const file = 'quality/bands.json';
    const bands = readJson(root, file);
    if (!isObject(bands)) return fail(file, '(루트)', '객체여야 합니다.');
    checkSchemaVersion(file, bands);
    // PM-014: 밴드는 머지 게이트가 아니다. true로 바뀌면 게이트 분리가 깨진다.
    if (bands.merge_gate !== false)
        fail(file, 'merge_gate', 'false여야 합니다. 봇 밴드(G2)는 PR 머지 게이트가 아니라 별도 명령·마일스톤 게이트입니다(QLT-002, PM-014).');
    if (typeof bands.status !== 'string' || !bands.status.trim())
        fail(file, 'status', '밴드 상태(예: starting_hypothesis)를 적어야 합니다.');
    if (!isObject(bands.metrics) || !Object.keys(bands.metrics).length)
        return fail(file, 'metrics', '지표가 하나 이상 있는 객체여야 합니다.');
    for (const [name, metric] of Object.entries(bands.metrics)) {
        if (!isObject(metric)) {
            fail(file, `metrics.${name}`, '객체여야 합니다.');
            continue;
        }
        const bounds = ['min', 'max', 'ideal_max', 'jam_max', 'early_max', 'late_max'].filter((key) => key in metric);
        for (const key of bounds)
            if (!isNumber(metric[key]) || metric[key] < 0)
                fail(file, `metrics.${name}.${key}`, `0 이상의 숫자여야 합니다(현재 ${JSON.stringify(metric[key])}).`);
        const ordered = [
            ['min', 'max'],
            ['ideal_max', 'max'],
            ['jam_max', 'early_max'],
            ['early_max', 'late_max'],
        ];
        for (const [lower, upper] of ordered)
            if (isNumber(metric[lower]) && isNumber(metric[upper]) && metric[lower] > metric[upper])
                fail(file, `metrics.${name}`, `${lower}(${metric[lower]})가 ${upper}(${metric[upper]})보다 큽니다. 밴드 범위가 뒤집혔습니다.`);
        if ('order' in metric) {
            const order = metric.order;
            if (!Array.isArray(order) || order.length < 2 || order.some((step) => typeof step !== 'string' || !step.trim()))
                fail(file, `metrics.${name}.order`, '단계 이름이 2개 이상인 배열이어야 합니다.');
            else if (new Set(order).size !== order.length)
                fail(file, `metrics.${name}.order`, '단계 이름이 중복됐습니다.');
        }
        if (!bounds.length && !('order' in metric))
            fail(file, `metrics.${name}`, '수치 경계(min/max 등)나 order 중 하나는 있어야 판정할 수 있습니다.');
    }
    const seeds = bands.simulation?.seeds;
    if (!Number.isInteger(seeds) || seeds <= 0)
        fail(file, 'simulation.seeds', `양의 정수여야 합니다(현재 ${JSON.stringify(seeds)}).`);
}

// PNG IHDR와 JPEG SOF에서 장변을 읽는다. 그 외 형식은 상한을 검증할 수 없어 실패로 본다.
function imageLongEdge(buffer) {
    if (buffer.length >= 24 && buffer.readUInt32BE(0) === 0x89504e47)
        return Math.max(buffer.readUInt32BE(16), buffer.readUInt32BE(20));
    if (buffer.length >= 4 && buffer[0] === 0xff && buffer[1] === 0xd8) {
        let offset = 2;
        while (offset + 9 < buffer.length) {
            if (buffer[offset] !== 0xff) return null;
            const marker = buffer[offset + 1];
            const length = buffer.readUInt16BE(offset + 2);
            if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc)
                return Math.max(buffer.readUInt16BE(offset + 5), buffer.readUInt16BE(offset + 7));
            offset += 2 + length;
        }
    }
    return null;
}

function checkGolden(root, definedRuleIds) {
    const file = 'quality/golden/manifest.json';
    const manifest = readJson(root, file);
    if (!isObject(manifest)) return fail(file, '(루트)', '객체여야 합니다.');
    checkSchemaVersion(file, manifest);
    const cap = isObject(manifest.cap) ? manifest.cap : {};
    for (const [key, limit] of Object.entries(GOLDEN_CAP)) {
        if (!isNumber(cap[key]) || cap[key] <= 0)
            fail(file, `cap.${key}`, `양의 숫자여야 합니다(현재 ${JSON.stringify(cap[key])}).`);
        else if (cap[key] > limit)
            fail(file, `cap.${key}`, `QLT-009 상한 ${limit}을 넘습니다(현재 ${cap[key]}). 상한을 올리려면 규칙 변경이 먼저입니다.`);
    }
    if (!Array.isArray(manifest.items)) return fail(file, 'items', '배열이어야 합니다.');
    if (isNumber(cap.max_items) && manifest.items.length > cap.max_items)
        fail(file, 'items', `항목 ${manifest.items.length}개가 상한 ${cap.max_items}개를 넘습니다. 새 항목 전에 판별력이 낮은 항목을 빼세요(QLT-009).`);

    const ids = new Set();
    let totalBytes = 0;
    for (const item of manifest.items) {
        const label = isObject(item) && typeof item.id === 'string' ? item.id : '(id 없음)';
        if (!isObject(item)) {
            fail(file, label, '항목은 객체여야 합니다.');
            continue;
        }
        if (!/^golden-\d{3}$/u.test(item.id ?? '')) fail(file, label, 'id는 golden-001 형식이어야 합니다.');
        else if (ids.has(item.id)) fail(file, label, 'id가 중복됐습니다.');
        ids.add(item.id);
        for (const key of ['subject', 'reason'])
            if (typeof item[key] !== 'string' || !item[key].trim())
                fail(file, label, `${key}를 적어야 합니다. 판정 근거 없는 골든 항목은 쓸 수 없습니다.`);
        if (!VERDICTS.includes(item.verdict))
            fail(file, label, `verdict는 ${VERDICTS.join('|')} 중 하나여야 합니다(현재 ${JSON.stringify(item.verdict)}).`);
        if (item.verdict === 'pass' && (typeof item.pass_basis !== 'string' || !item.pass_basis.trim()))
            fail(file, label, 'verdict가 pass이면 pass_basis에 사용자 판정 근거(날짜·맥락)를 적어야 합니다. 개선 전후 쌍의 후(後)가 자동으로 통과가 되지 않습니다(QLT-009).');
        if (!Array.isArray(item.rule_ids) || !item.rule_ids.length)
            fail(file, label, 'rule_ids가 하나 이상 있어야 합니다.');
        else
            for (const ruleId of item.rule_ids)
                if (!definedRuleIds.has(ruleId))
                    fail(file, label, `rule_ids의 ${JSON.stringify(ruleId)}가 rules/quality.md에 없습니다.`);
        if (!CAPTURE_STATUSES.includes(item.capture_status))
            fail(file, label, `capture_status는 ${CAPTURE_STATUSES.join('|')} 중 하나여야 합니다(현재 ${JSON.stringify(item.capture_status)}).`);
        const captures = Array.isArray(item.captures) ? item.captures : null;
        if (!captures) {
            fail(file, label, 'captures 배열이 있어야 합니다(캡처가 없으면 빈 배열).');
            continue;
        }
        if (isNumber(cap.max_captures_per_item) && captures.length > cap.max_captures_per_item)
            fail(file, label, `캡처 ${captures.length}장이 항목당 상한 ${cap.max_captures_per_item}장(통과 1·탈락 1)을 넘습니다.`);
        if (item.capture_status === 'missing' && captures.length)
            fail(file, label, 'capture_status가 missing인데 captures가 비어 있지 않습니다. 없는 캡처를 있는 것처럼 기록하지 마세요(QLT-009).');
        if (item.capture_status === 'present' && !captures.length)
            fail(file, label, 'capture_status가 present인데 captures가 비었습니다.');
        for (const capture of captures) {
            const role = typeof capture === 'string' ? undefined : capture?.role;
            if (role !== undefined && !CAPTURE_ROLES.includes(role))
                fail(file, label, `캡처 role은 ${CAPTURE_ROLES.join('|')} 중 하나여야 합니다(현재 ${JSON.stringify(role)}).`);
            if (role === 'pass' && item.verdict !== 'pass')
                fail(file, label, 'role이 pass인 캡처는 verdict가 pass인 항목에만 둘 수 있습니다. 개선됐으나 기준 미달이면 improved-below-bar로 표시하세요(QLT-009).');
            const captureFile = typeof capture === 'string' ? capture : capture?.file;
            if (typeof captureFile !== 'string' || !captureFile.trim()) {
                fail(file, label, '캡처 항목은 파일 경로 문자열이거나 file 칸이 있는 객체여야 합니다.');
                continue;
            }
            const abs = resolve(root, 'quality/golden', captureFile);
            if (!abs.startsWith(join(root, 'quality', 'golden') + sep)) {
                fail(file, label, `캡처 경로 ${captureFile}가 quality/golden 밖에 있습니다.`);
                continue;
            }
            if (!existsSync(abs)) {
                fail(file, label, `캡처 파일 ${captureFile}가 없습니다. 실물이 없으면 capture_status를 missing으로 두세요.`);
                continue;
            }
            const size = statSync(abs).size;
            totalBytes += size;
            if (isNumber(cap.max_file_kb) && size > cap.max_file_kb * 1024)
                fail(file, label, `캡처 ${captureFile}가 ${(size / 1024).toFixed(0)}KB로 파일당 상한 ${cap.max_file_kb}KB를 넘습니다.`);
            const longEdge = imageLongEdge(readFileSync(abs));
            if (longEdge === null)
                fail(file, label, `캡처 ${captureFile}의 크기를 읽을 수 없습니다(PNG·JPEG만 허용). 장변 상한을 검증할 수 없는 파일은 넣지 마세요.`);
            else if (isNumber(cap.max_long_edge_px) && longEdge > cap.max_long_edge_px)
                fail(file, label, `캡처 ${captureFile} 장변 ${longEdge}px가 상한 ${cap.max_long_edge_px}px를 넘습니다.`);
        }
    }
    if (isNumber(cap.max_total_mb) && totalBytes > cap.max_total_mb * 1024 * 1024)
        fail(file, 'items', `캡처 전체 ${(totalBytes / 1024 / 1024).toFixed(1)}MB가 상한 ${cap.max_total_mb}MB를 넘습니다.`);
    return ids;
}

// 이 검사는 인덱스의 정합만 확인한다. 실제 재생·동기화·관측 증명은 G1/G3 책임이다.
function checkMotionGoldens(root) {
    const file = 'quality/golden/motion.json';
    const data = readJson(root, file);
    checkSchemaVersion(file, data);
    if (!Array.isArray(data?.items)) return fail(file, 'items', '배열이어야 합니다.');
    const ids = new Set();
    const present = (value) => typeof value === 'string' && value.trim().length > 0;
    if (data.items.length > GOLDEN_CAP.max_items) fail(file, 'items', '동작 골든은 50개 이하입니다.');
    const pairRoles = new Set();
    const link = (value) => URL.canParse(value) && new URL(value).protocol === 'https:';
    for (const item of data.items) {
        const id = item?.id;
        if (!/^motion-[0-9]{3}$/u.test(id) || ids.has(id)) fail(file, id, '동작 골든 ID가 없거나 중복입니다.');
        ids.add(id);
        if (!isObject(item)) { fail(file, id, '객체여야 합니다.'); continue; }
        const role = JSON.stringify([item.pair_id, item.verdict]);
        if (!present(item.pair_id) || pairRoles.has(role)) fail(file, id, '한 비교 쌍에는 통과·거절 각 1개만 둡니다.');
        pairRoles.add(role);
        if (!['pass', 'reject'].includes(item.verdict) || ![item.subject, item.build, item.basis].every(present))
            fail(file, id, '사용자 판정·근거·게임·빌드가 필요합니다.');
        if (item.evidence_status === 'missing') {
            if (item.verdict === 'pass' || !present(item.missing_reason) || item.evidence !== undefined)
                fail(file, id, '없는 증거는 통과 표본이 될 수 없습니다. 누락 사유만 적으세요.');
            continue;
        }
        const ev = item.evidence;
        if (item.evidence_status !== 'present' || !isObject(ev)) { fail(file, id, '동작 증거가 없습니다.'); continue; }
        if (![ev.video_url, ev.trace_url].every(link) || ev.video_url === ev.trace_url)
            fail(file, id, '고정된 실제 영상과 별개의 입력 추적 HTTPS 링크가 모두 필요합니다.');
        if (![ev.run_id, ev.scenario, ev.seed_or_reason, ev.runtime, ev.device, ev.viewport_dpr, ev.input_type].every(present))
            fail(file, id, '재생 환경과 같은 실행을 식별하는 필드가 필요합니다.');
        if (!isNumber(ev.duration_s) || ev.duration_s < 5 || ev.duration_s > 10 || !Number.isInteger(ev.captured_frames) ||
            ev.captured_frames < 2 || ![ev.sim_tps, ev.encoded_fps].every((v) => isNumber(v) && v > 0))
            fail(file, id, '5–10초 원속도 기록, 실제 프레임 수, TPS와 인코딩 FPS를 확인하세요.');
        // 인코더가 복제하기 전 녹화 원본의 샘플 시각이다. 게임 렌더 시각은 동기 trace에서 별도로 읽는다.
        const offsets = ev.capture_offsets_ms;
        const end = ev.duration_s * 1000;
        if (!Array.isArray(offsets) || offsets.length !== ev.captured_frames || offsets.length < 2 ||
            offsets.length > 10000 || offsets[0] !== 0 || !offsets.every((ms, i) =>
                isNumber(ms) && ms >= 0 && ms < end && (i === 0 || ms > offsets[i - 1]))) {
            fail(file, id, '원본 캡처 시각은 0부터 시작하는 단조 증가 ms 배열이며 실제 프레임 수와 일치해야 합니다.');
            continue;
        }
        if (ev.encoded_fps > 1000 || ev.sim_tps > 1000 || offsets.length / ev.duration_s > 1000)
            fail(file, id, '시간 단위나 비현실적인 증거 프레임률을 확인하세요(검수 형식 최대 1000Hz).');
        const gaps = offsets.map((ms, i) => (offsets[i + 1] ?? end) - ms);
        const usable = offsets.length / ev.duration_s >= 30 && ev.encoded_fps >= 30 && Math.max(...gaps) <= 100;
        if (!usable && (item.verdict === 'pass' || !['game', 'capture', 'unknown'].includes(ev.limitation)))
            fail(file, id, '캡처 30샘플/s·인코딩 30fps 및 긴 샘플 공백 없는 원본이 아니면 통과할 수 없습니다. 거절은 원인 구분을 기록하세요.');
    }
}

function definedQltIds(root) {
    const text = readText(root, 'rules/quality.md');
    const ids = new Set([...text.matchAll(/^- \[(QLT-\d{3})\]/gmu)].map((match) => match[1]));
    if (!ids.size) throw new Error('rules/quality.md에서 QLT 규칙 줄을 찾지 못했습니다.');
    return ids;
}

function* qualityFiles(root, dir = join(root, 'quality')) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const abs = join(dir, entry.name);
        if (entry.isDirectory()) yield* qualityFiles(root, abs);
        else if (/\.(?:md|json)$/u.test(entry.name)) yield abs;
    }
}

function checkQltReferences(root, definedRuleIds) {
    for (const abs of qualityFiles(root)) {
        const rel = relative(root, abs).split(sep).join('/');
        const text = readFileSync(abs, 'utf8');
        for (const match of text.matchAll(/\bQLT-\d{3}\b/gu))
            if (!definedRuleIds.has(match[0]))
                fail(rel, match[0], 'rules/quality.md에 없는 QLT ID를 참조합니다. 규칙을 지웠거나 ID를 잘못 적었습니다.');
    }
}

function checkRubrics(root) {
    for (const name of RUBRICS) {
        const file = `quality/rubric/${name}`;
        const text = readText(root, file);
        if (!/^버전: \d+ \(\d{4}-\d{2}-\d{2}\)$/mu.test(text))
            fail(file, '버전 표기', '"버전: N (YYYY-MM-DD)" 줄이 있어야 합니다. 루브릭을 바꾸면 버전을 올리고 판정 결과에 기록합니다.');
    }
}

function tableRows(text, heading) {
    const section = text.split(new RegExp(`^## ${heading}$`, 'mu'))[1];
    if (section === undefined) return null;
    return section
        .split(/^## /mu)[0]
        .split('\n')
        .filter((line) => line.startsWith('|'))
        .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()))
        .filter((cells) => cells.length && !cells.every((cell) => /^-*$/u.test(cell)));
}

function checkFeedbackInbox(root, definedRuleIds, goldenIds) {
    const file = 'quality/feedback-inbox.md';
    const text = readText(root, file);
    const pending = tableRows(text, '미변환');
    const converted = tableRows(text, '변환 기록');
    if (!pending) fail(file, '미변환', '"## 미변환" 절이 있어야 합니다.');
    if (!converted) return fail(file, '변환 기록', '"## 변환 기록" 절이 있어야 합니다.');
    const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/u.test(value);
    for (const cells of (pending ?? []).slice(1)) {
        if (cells.every((cell) => !cell)) continue;
        if (!isDate(cells[0]) || !cells[1])
            fail(file, '미변환', `날짜(YYYY-MM-DD)와 피드백 요지가 필요합니다: | ${cells.join(' | ')} |`);
    }
    for (const cells of converted.slice(1)) {
        if (cells.every((cell) => !cell)) continue;
        const [date, summary, targets] = cells;
        if (!isDate(date ?? '') || !summary)
            fail(file, '변환 기록', `날짜(YYYY-MM-DD)와 피드백 요지가 필요합니다: | ${cells.join(' | ')} |`);
        if (!targets) {
            fail(file, '변환 기록', `변환처 ID 칸이 비었습니다(QLT-005): | ${cells.join(' | ')} |`);
            continue;
        }
        for (const target of targets.split(',').map((token) => token.trim()).filter(Boolean)) {
            if (/^QLT-\d{3}$/u.test(target)) {
                if (!definedRuleIds.has(target)) fail(file, '변환 기록', `변환처 ${target}가 rules/quality.md에 없습니다.`);
            } else if (/^golden-\d{3}$/u.test(target)) {
                if (!goldenIds.has(target)) fail(file, '변환 기록', `변환처 ${target}가 golden manifest에 없습니다.`);
            } else if (!/^[A-Z]+-\d+$/u.test(target)) {
                fail(file, '변환 기록', `변환처 "${target}" 형식이 ID가 아닙니다(QLT-001, golden-001 같은 ID를 적으세요).`);
            }
        }
    }
}

// 게임 레포 스탬프 예시가 스키마와 어긋나면 복사한 게임이 전부 깨진 스탬프로 시작한다.
function checkStampTemplate(root) {
    // 예시와 게임 템플릿 실물 둘 다 본다. 템플릿 스탬프가 깨지면
    // 새 게임이 전부 깨진 스탬프로 태어난다.
    for (const file of ['quality/templates/quality-stamp.json', 'examples/game-template/quality-stamp.json']) {
        const stamp = readJson(root, file);
        for (const problem of validateStamp(stamp)) fail(file, '스키마', problem);
    }
}

function main() {
    let root;
    try {
        root = parseArgs(process.argv.slice(2));
        const definedRuleIds = definedQltIds(root);
        checkBands(root);
        const goldenIds = checkGolden(root, definedRuleIds) ?? new Set();
        checkQltReferences(root, definedRuleIds);
        checkRubrics(root);
        checkMotionGoldens(root);
        checkFeedbackInbox(root, definedRuleIds, goldenIds);
        checkStampTemplate(root);
    } catch (error) {
        console.error(`quality-check 실행 오류: ${error.message}`);
        process.exitCode = 2;
        return;
    }
    if (failures.length) {
        for (const { file, item, reason } of failures) console.error(`${file} [${item}] ${reason}`);
        console.error(`quality-check 실패: ${failures.length}건. 자산 정합을 고친 뒤 다시 실행하세요.`);
        process.exitCode = 1;
        return;
    }
    console.log('quality-check 통과: bands·golden manifest·rubric·feedback-inbox·스탬프 예시·QLT 참조 정합 (별도 명령, 머지 게이트 아님)');
}

main();
