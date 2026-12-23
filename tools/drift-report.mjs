// 전파·드리프트 리포트. 원격 조회는 하지 않고 입력 파일만으로 판정한다.
// 최신 GameKit 태그와 기준 날짜는 호출자가 입력한다(조회는 호출자 책임).
//
//   node tools/drift-report.mjs --latest-gamekit 0.72.0 [--today YYYY-MM-DD]
//     [--latest-reference <커밋>] [--max-inbox-age-days 14] [--json]
//     <quality-stamp.json 경로...>
//
// 검사: GameKit 핀 낡음(스탬프 옆 gamekit.json, 없으면 gamekit.lock.json의 version),
// 미변환 피드백 인박스 항목 수와 나이, 예외 만료, bands 스키마 버전 불일치,
// 기준 레퍼런스 커밋 낡음(--latest-reference를 준 경우).
// 별도 명령·마일스톤 게이트이며 PR 머지 게이트가 아니다(QLT-002, PM-014).
// 종료 코드: 0 드리프트 없음, 1 드리프트 있음, 2 사용법·입출력 오류.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateStamp } from './quality-stamp.mjs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(argv) {
    const options = { stamps: [], today: new Date().toISOString().slice(0, 10), maxInboxAgeDays: 14, json: false };
    for (let i = 0; i < argv.length; i += 1) {
        const arg = argv[i];
        const next = () => {
            if (!argv[i + 1]) throw new Error(`${arg} 값이 필요합니다.`);
            return argv[(i += 1)];
        };
        if (arg === '--latest-gamekit') options.latestGamekit = next().replace(/^v/u, '');
        else if (arg === '--latest-reference') options.latestReference = next();
        else if (arg === '--today') options.today = next();
        else if (arg === '--max-inbox-age-days') options.maxInboxAgeDays = Number(next());
        else if (arg === '--inbox') options.inbox = resolve(next());
        else if (arg === '--bands') options.bands = resolve(next());
        else if (arg === '--rules-dir') options.rulesDir = resolve(next());
        else if (arg === '--json') options.json = true;
        else if (arg.startsWith('--')) throw new Error(`알 수 없는 인자: ${arg}`);
        else options.stamps.push(resolve(arg));
    }
    if (!options.latestGamekit) throw new Error('--latest-gamekit <태그>가 필요합니다. 최신 태그 조회는 호출자 책임입니다.');
    if (!options.stamps.length) throw new Error('quality-stamp.json 경로를 하나 이상 주세요.');
    if (!/^\d{4}-\d{2}-\d{2}$/u.test(options.today)) throw new Error('--today는 YYYY-MM-DD여야 합니다.');
    if (!Number.isFinite(options.maxInboxAgeDays) || options.maxInboxAgeDays < 0)
        throw new Error('--max-inbox-age-days는 0 이상의 숫자여야 합니다.');
    options.inbox ??= join(repoRoot, 'quality/feedback-inbox.md');
    options.bands ??= join(repoRoot, 'quality/bands.json');
    options.rulesDir ??= join(repoRoot, 'rules');
    return options;
}

function readJson(path, label) {
    if (!existsSync(path)) throw new Error(`${label} 파일이 없습니다: ${path}`);
    try {
        return JSON.parse(readFileSync(path, 'utf8'));
    } catch (error) {
        throw new Error(`${label} JSON 파싱 실패(${path}): ${error.message}`);
    }
}

function compareVersion(a, b) {
    const parts = (value) => String(value).replace(/^v/u, '').split('.').map((part) => Number(part) || 0);
    const [left, right] = [parts(a), parts(b)];
    for (let i = 0; i < Math.max(left.length, right.length); i += 1) {
        if ((left[i] ?? 0) !== (right[i] ?? 0)) return (left[i] ?? 0) - (right[i] ?? 0);
    }
    return 0;
}

function definedRuleIds(rulesDir) {
    const ids = new Set();
    for (const name of readdirSync(rulesDir)) {
        if (!name.endsWith('.md')) continue;
        const text = readFileSync(join(rulesDir, name), 'utf8');
        for (const match of text.matchAll(/^- \[([A-Z]+-\d{3})\]/gmu)) ids.add(match[1]);
    }
    if (!ids.size) throw new Error(`규칙 ID를 찾지 못했습니다: ${rulesDir}`);
    return ids;
}

function checkStamp(path, options, context, findings) {
    const stamp = readJson(path, '스탬프');
    const game = typeof stamp?.game === 'string' && stamp.game.trim() ? stamp.game : path;
    const add = (kind, detail) => findings.push({ game, kind, detail });
    for (const problem of validateStamp(stamp)) add('stamp-schema', problem);
    if (typeof stamp !== 'object' || stamp === null) return;

    // GameKit 핀: 스탬프에 복제하지 않고 옆의 단일 참조를 읽는다(PM-015).
    // 템플릿 계열은 gamekit.json, vendor+lock 계열(곡갱이 등)은
    // gamekit.lock.json이 그 참조다. 둘 다 없으면 핀을 확인할 수 없다.
    const pinName = ['gamekit.json', 'gamekit.lock.json'].find((name) => existsSync(join(dirname(path), name)));
    if (!pinName)
        add('gamekit-pin-missing', `스탬프 옆에 gamekit.json이나 gamekit.lock.json이 없습니다: ${dirname(path)}`);
    else {
        const version = readJson(join(dirname(path), pinName), pinName)?.version;
        if (typeof version !== 'string' || !version.trim()) add('gamekit-pin-missing', `${pinName}에 version이 없습니다.`);
        else if (compareVersion(version, options.latestGamekit) < 0)
            add('gamekit-pin-stale', `GameKit 핀 ${version}(${pinName})이 최신 ${options.latestGamekit}보다 낡았습니다.`);
    }

    if (options.latestReference && typeof stamp.reference_commit === 'string'
        && !options.latestReference.startsWith(stamp.reference_commit)
        && !stamp.reference_commit.startsWith(options.latestReference))
        add('reference-stale', `기준 레퍼런스 ${stamp.reference_commit}가 최신 ${options.latestReference}와 다릅니다. 규칙 변경을 확인하고 스탬프를 갱신하세요.`);

    if (Number.isInteger(stamp.bands_schema_version) && stamp.bands_schema_version !== context.bandsSchemaVersion)
        add('bands-schema-mismatch', `bands 스키마 ${stamp.bands_schema_version}이 현재 ${context.bandsSchemaVersion}과 다릅니다.`);

    const refs = [...(Array.isArray(stamp.rule_refs) ? stamp.rule_refs : []),
        ...(Array.isArray(stamp.exceptions) ? stamp.exceptions.map((exception) => exception?.rule_id) : [])];
    for (const id of refs)
        if (typeof id === 'string' && !context.ruleIds.has(id))
            add('broken-rule-ref', `규칙 ID ${id}가 레퍼런스 규칙에 없습니다. 지워졌거나 잘못 적었습니다.`);

    // 활성 예외도 드리프트다. 부채를 예외로 기록해 두고 리포트에서
    // 안 보이면, 걸려야 할 게임이 통과한 것처럼 보인다.
    if (Array.isArray(stamp.exceptions))
        for (const exception of stamp.exceptions) {
            if (exception?.expires_at && exception.expires_at < options.today)
                add('exception-expired', `예외 ${exception.rule_id}가 ${exception.expires_at}에 만료됐습니다. 재허용받거나 예외를 제거하세요.`);
            else
                add(
                    'exception-active',
                    `예외 ${exception?.rule_id} 활성: ${exception?.reason ?? ''} (만료 ${exception?.expires_at ?? exception?.review_condition ?? '미정'})`,
                );
        }
}

function checkInbox(options, findings) {
    if (!existsSync(options.inbox)) throw new Error(`피드백 인박스 파일이 없습니다: ${options.inbox}`);
    const text = readFileSync(options.inbox, 'utf8');
    const section = text.split(/^## 미변환$/mu)[1]?.split(/^## /mu)[0];
    if (section === undefined) throw new Error('피드백 인박스에 "## 미변환" 절이 없습니다.');
    const rows = section.split('\n').filter((line) => line.startsWith('|'))
        .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()))
        .filter((cells) => cells.length && !cells.every((cell) => /^-*$/u.test(cell)))
        .slice(1)
        .filter((cells) => !cells.every((cell) => !cell));
    const todayMs = Date.parse(options.today);
    for (const cells of rows) {
        const ageDays = Math.floor((todayMs - Date.parse(cells[0])) / 86400000);
        if (!Number.isFinite(ageDays)) findings.push({ game: '(인박스)', kind: 'inbox-undated', detail: `날짜를 읽을 수 없는 미변환 항목: ${cells.join(' | ')}` });
        else if (ageDays > options.maxInboxAgeDays)
            findings.push({ game: '(인박스)', kind: 'inbox-stale', detail: `미변환 피드백이 ${ageDays}일째 남아 있습니다(${cells[0]} ${cells[1] ?? ''}). 변환 실패로 봅니다(QLT-005).` });
    }
    return rows.length;
}

function main() {
    let options;
    const findings = [];
    let pendingCount = 0;
    try {
        options = parseArgs(process.argv.slice(2));
        const context = {
            ruleIds: definedRuleIds(options.rulesDir),
            bandsSchemaVersion: readJson(options.bands, 'bands.json')?.schema_version,
        };
        for (const stampPath of options.stamps) checkStamp(stampPath, options, context, findings);
        pendingCount = checkInbox(options, findings);
    } catch (error) {
        console.error(`drift-report 실행 오류: ${error.message}`);
        process.exitCode = 2;
        return;
    }
    if (options.json) {
        console.log(JSON.stringify({ today: options.today, latest_gamekit: options.latestGamekit, stamps: options.stamps.length, inbox_pending: pendingCount, findings }, null, 2));
    } else if (findings.length) {
        for (const { game, kind, detail } of findings) console.error(`[${game}] ${kind}: ${detail}`);
        console.error(`drift-report: 드리프트 ${findings.length}건 (스탬프 ${options.stamps.length}개, 미변환 인박스 ${pendingCount}건). 별도 명령 리포트이며 머지 게이트가 아닙니다.`);
    } else {
        console.log(`drift-report 통과: 스탬프 ${options.stamps.length}개, 미변환 인박스 ${pendingCount}건, 드리프트 없음 (별도 명령, 머지 게이트 아님)`);
    }
    process.exitCode = findings.length ? 1 : 0;
}

main();
