// 부정 테스트: 템플릿을 하나씩 망가뜨렸을 때 검사가 실제로 실패하는지 확인한다.
// 정상 템플릿 통과만으로는 "규칙만 문서화"와 다를 바 없으므로, 위반마다 실패를 단언한다.
// 템플릿 원본은 placeholder identity라 검사가 실패하는 것이 정상이며,
// 통과 케이스는 실제 정체성을 채운 복사본으로 만든다.
import assert from 'node:assert/strict';
import { requireWorldGame } from './check-world.mjs';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Do not run registration against a changing live catalog in PR validation.
const worldSha = 'a'.repeat(40);
const repository = 'byh-playground/bloom-sample-game';
const game = { id: 'bloom-sample-game', type: 'game', lifecycle: 'unclassified' };
const mockWorld =
    (projects, organization = 'byh-playground') =>
    async (url, options) => {
        if (url === 'https://api.github.com/repos/byh-playground/bloom-world/git/ref/heads/main')
            return Response.json({ object: { sha: worldSha } });
        assert.equal(
            url,
            'https://raw.githubusercontent.com/byh-playground/bloom-world/' + worldSha + '/management/projects.json',
        );
        assert.equal(options.headers, undefined);
        return Response.json({ organization, projects });
    };
assert.equal(await requireWorldGame(repository, mockWorld([game])), worldSha);
for (const projects of [[], [game, game], [{ ...game, type: 'infrastructure' }], [{ ...game, id: 'other' }]])
    await assert.rejects(requireWorldGame(repository, mockWorld(projects)), /게임 등록/);
await assert.rejects(requireWorldGame(repository, mockWorld([game], 'other')));
await assert.rejects(requireWorldGame('other/bloom-sample-game', mockWorld([game])));
await assert.rejects(
    requireWorldGame(repository, async () => new Response(null, { status: 503 })),
    /main 조회 실패/,
);

const templateRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const checker = join(templateRoot, 'tools/check-template.mjs');
let failures = 0;

function run(root, staged = false) {
    const args = staged ? [checker, '--staged', root] : [checker, root];
    return spawnSync(process.execPath, args, { encoding: 'utf8' });
}

const IDENTITY = [
    ['bloom-new-game', 'bloom-sample-game'],
    ['new-game', 'sample-game'],
    ['새 게임', '샘플 게임'],
    ['NEW GAME', 'SAMPLE GAME'],
    ['New Game', 'Sample Game'],
    ['신규 게임 설명을 적는다.', '샘플 게임 설명이다.'],
    ['핵심 재미를 적는다.', '핵심 재미 설명이다.'],
    ['핵심 재미를 적는다', '핵심 재미 설명이다'],
    ['두 번째 특징을 적는다', '두 번째 특징이다'],
    ['세 번째 특징을 적는다', '세 번째 특징이다'],
    ['핵심 조작을 적는다.', '핵심 조작 설명이다.'],
];
function fillIdentity(dir) {
    const walk = (path) => {
        for (const name of readdirSync(path)) {
            const file = join(path, name);
            if (statSync(file).isDirectory()) walk(file);
            else if (/\.(?:html|js|mjs|json|md|yml)$/.test(name)) {
                let text = readFileSync(file, 'utf8');
                for (const [from, to] of IDENTITY) text = text.replaceAll(from, to);
                writeFileSync(file, text);
            }
        }
    };
    walk(dir);
}

function case_(name, mutate, expectPass, staged = false, fill = true) {
    const dir = mkdtempSync(join(tmpdir(), 'bloom-game-template-'));
    try {
        if (staged) {
            mkdirSync(join(dir, 'gamekit-app'));
            mkdirSync(join(dir, 'community'));
            writeFileSync(
                join(dir, 'gamekit-app/chunk.js'),
                "import { mountMultiplayerLobby } from '@gamekit/transport'; mountMultiplayerLobby(options);\n",
            );
            writeFileSync(join(dir, 'gamekit-release.json'), '{}\n');
            writeFileSync(
                join(dir, 'index.html'),
                readFileSync(join(templateRoot, 'index.html'), 'utf8').match(
                    /<script type="importmap">[\s\S]*?<\/script>/,
                )[0] +
                    '<meta name="bloom-gamekit-release" content="1">' +
                    '<output data-bloom-version="0.1.0">v0.1.0</output>' +
                    '<script src="./gamekit-app/loader.js"></script>\n',
            );
            cpSync(join(templateRoot, 'bloom-game.json'), join(dir, 'bloom-game.json'));
            cpSync(join(templateRoot, 'gamekit.json'), join(dir, 'gamekit.json'));
            cpSync(join(templateRoot, 'community/hd.json'), join(dir, 'community/hd.json'));
        } else {
            cpSync(templateRoot, dir, { recursive: true });
        }
        if (fill) fillIdentity(dir);
        mutate(dir);
        const result = run(dir, staged);
        const passed = result.status === 0;
        const ok = passed === expectPass;
        if (!ok) failures += 1;
        console.log(
            `${ok ? 'PASS' : 'FAIL'} ${name}: 검사 ${passed ? '통과' : '실패'} (기대 ${expectPass ? '통과' : '실패'})`,
        );
        if (!ok) console.log(result.stdout + result.stderr);
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
}

const edit = (dir, path, from, to) => {
    const file = join(dir, path);
    const text = readFileSync(file, 'utf8');
    if (!text.includes(from)) throw new Error(`치환 대상 없음: ${path} ${from}`);
    writeFileSync(file, text.replace(from, to));
};
const editJson = (dir, path, mutate) => {
    const file = join(dir, path);
    const value = JSON.parse(readFileSync(file, 'utf8'));
    mutate(value);
    writeFileSync(file, JSON.stringify(value, null, 4) + '\n');
};

case_('정체성을 채운 템플릿', () => {}, true);
case_('멀티 게임에서 친구 초대 제거', (d) => rmSync(join(d, 'src/online-play.js')), false);
case_(
    '대기실 함수만 남기고 호출 제거',
    (d) => edit(d, 'src/main.js', 'await online.mount(', 'await other.mount('),
    false,
);
case_(
    '공개 매칭만 남긴 경우',
    (d) => edit(d, 'src/online-play.js', 'mountMultiplayerLobby({', 'connectOneToOneMatch({'),
    false,
);
case_(
    '초대 주소 전달 누락',
    (d) => edit(d, 'src/entry.js', 'startGame(connection, launchURL)', 'startGame(connection)'),
    false,
);
case_('친구 초대 전송 모듈 누락', (d) => edit(d, 'index.html', '/transport.js', '/missing.js'), false);
case_('파티 동작에 대응하는 방 누락', (d) => editJson(d, 'community/hd.json', (hd) => hd.rooms.pop()), false);
case_(
    '싱글 전용은 온라인 대기실 불필요',
    (d) => {
        editJson(d, 'community/hd.json', (hd) => {
            hd.rooms.pop();
            delete hd.actions[1].party;
        });
        edit(d, 'src/community/actions.js', ', party: true', '');
        edit(d, 'src/main.js', 'await online.mount(app, launchURL, showHit);', '');
    },
    true,
);
case_(
    '3인 방도 친구 초대가 기본',
    (d) =>
        editJson(d, 'community/hd.json', (hd) => {
            hd.rooms[1].minPlayers = hd.rooms[1].maxPlayers = 3;
        }),
    true,
);
case_('게시 청크에서 대기실 누락', (d) => writeFileSync(join(d, 'gamekit-app/chunk.js'), 'export {};'), false, true);
case_('placeholder identity 그대로', () => {}, false, false, false);
case_('placeholder 일부 잔존', (d) => edit(d, 'bloom-game.json', '샘플 게임', '새 게임'), false);
case_(
    '모듈 진입점(로더 준비 대상) 누락',
    (d) => edit(d, 'index.html', '<script type="module" src="./src/entry.js"></script>', ''),
    false,
);
case_(
    'GameKit 해시 고정',
    (d) => editJson(d, 'gamekit.json', (v) => (v.version = 'ddfebb733f25deef315403b9f8cc1e58c1b25ead')),
    false,
);
case_('GameKit 브랜치 고정', (d) => editJson(d, 'gamekit.json', (v) => (v.version = 'main')), false);
case_('GameKit 배포 금지 버전 0.69.12', (d) => editJson(d, 'gamekit.json', (v) => (v.version = '0.69.12')), false);
case_(
    'GameKit 버전 워크플로 하드코딩',
    (d) => edit(d, '.github/workflows/pages.yml', 'ref: ${{ steps.gamekit.outputs.tag }}', 'ref: v0.69.16'),
    false,
);
case_('SDK lock 태그와 gamekit.json 불일치', (d) => editJson(d, 'gamekit.json', (v) => (v.version = '0.69.15')), false);
case_('커뮤니티 SDK 파일 변조', (d) => edit(d, 'src/community/bridge.js', 'sdkVersion = 3', 'sdkVersion = 3 '), false);
case_('커뮤니티 SDK 파일 누락', (d) => rmSync(join(d, 'src/community/community.generated.js')), false);
case_('browser.json community 누락', (d) => writeFileSync(join(d, 'browser.json'), '{}\n'), false);
case_('hd.json actions 드리프트', (d) => editJson(d, 'community/hd.json', (v) => (v.actions[1].id = 'start')), false);
case_('쇼케이스 ready 재선언', (d) => edit(d, 'src/entry.js', 'tips: [', 'ready: () => true,\n        tips: ['), false);
case_('쇼케이스 누락', (d) => editJson(d, 'bloom-game.json', (v) => delete v.showcase), false);
case_('버전 배지 누락', (d) => edit(d, 'index.html', 'data-bloom-version="0.1.0"', ''), false);
case_('버전 불일치(package.json)', (d) => edit(d, 'package.json', '"version": "0.1.0"', '"version": "0.2.0"'), false);
case_('Pages 실행 보호 누락', (d) => edit(d, 'src/entry.js', 'data-gamekit-loader', 'incorrect-loader'), false);
const workflow = '.github/workflows/pages.yml';
case_('World 등록 도구 누락', (d) => rmSync(join(d, 'tools/check-world.mjs')), false);
case_('World 등록 검사 누락', (d) => edit(d, workflow, 'run: node tools/check-world.mjs', 'run: echo skipped'), false);
case_(
    'World 등록 검사가 main을 건너뜀',
    (d) => edit(d, workflow, "if: github.ref == 'refs/heads/main'", 'if: false'),
    false,
);
case_('배포 워크플로 전체 누락', (d) => rmSync(join(d, workflow)), false);
case_(
    '주석으로만 남은 공통 빌드',
    (d) =>
        edit(d, workflow, 'node .browser-kit/browser-build.mjs stage', '# node .browser-kit/browser-build.mjs stage'),
    false,
);
case_('다른 폴더 검증', (d) => edit(d, workflow, 'verify _site', 'verify _other'), false);
case_('게시 전 검사 무시', (d) => edit(d, workflow, '--staged _site', '--staged _site || true'), false);
case_('검사와 게시 분리', (d) => edit(d, workflow, 'needs: verify', 'needs: unrelated'), false);
case_(
    '검사 실패 후에도 진행',
    (d) =>
        edit(
            d,
            workflow,
            '- name: Stage and verify browser release',
            '- name: Stage and verify browser release\n        continue-on-error: true',
        ),
    false,
);
case_('원본 게시 폴백(path: .)', (d) => edit(d, '.github/workflows/pages.yml', 'path: _site', 'path: .'), false);
case_(
    'community 게시 복사 누락',
    (d) => edit(d, '.github/workflows/pages.yml', 'cp -R src community _site/', 'cp -R src _site/'),
    false,
);
case_(
    '산출물 verify 단계 누락',
    (d) => edit(d, '.github/workflows/pages.yml', 'browser-build.mjs verify', 'browser-build.mjs check'),
    false,
);
case_('태그 발행 워크플로 누락', (d) => rmSync(join(d, '.github/workflows/release-tags.yml')), false);
case_('importmap GameKit 버전 불일치', (d) => edit(d, 'index.html', 'bloom-gamekit@', 'bloom-gamekit@v'), false);
case_(
    '시각 저점 프리셋 연동 제거',
    (d) => {
        const file = join(d, 'src/visual-floor.js');
        writeFileSync(file, readFileSync(file, 'utf8').replaceAll('resolveVisualFloorPreset', 'resolvePresetRemoved'));
    },
    false,
);
case_('시각 저점 연동 파일 누락', (d) => rmSync(join(d, 'src/visual-floor.js')), false);
case_(
    '파티클 연동 제거',
    (d) => {
        const file = join(d, 'src/visual-floor.js');
        writeFileSync(file, readFileSync(file, 'utf8').replaceAll('ParticleSystem', 'RemovedSystem'));
    },
    false,
);
case_(
    '착지 스쿼시 연동 제거',
    (d) => {
        const file = join(d, 'src/main.js');
        writeFileSync(file, readFileSync(file, 'utf8').replaceAll('triggerSquash', 'removedSquash'));
    },
    false,
);
case_(
    '쇼케이스 일시정지 연동 제거',
    (d) => {
        const file = join(d, 'src/main.js');
        writeFileSync(file, readFileSync(file, 'utf8').replaceAll('bindShowcasePause', 'removedPause'));
    },
    false,
);
case_('importmap 모듈 누락(juice)', (d) => edit(d, 'index.html', '/juice.js"', '/juice-removed.js"'), false);
case_('시각 저점 기본 티어 변경', (d) => edit(d, 'src/main.js', "tier: 'med'", "tier: 'low'"), false);
case_('퀄리티 스탬프 누락', (d) => rmSync(join(d, 'quality-stamp.json')), false);
case_(
    '퀄리티 스탬프 game 불일치',
    (d) => editJson(d, 'quality-stamp.json', (v) => (v.game = 'bloom-other-game')),
    false,
);
case_(
    '퀄리티 스탬프 만료 없는 예외',
    (d) =>
        editJson(d, 'quality-stamp.json', (v) =>
            v.exceptions.push({ rule_id: 'QLT-011', reason: '사유', approved_at: '2026-12-23' }),
        ),
    false,
);
case_(
    '퀄리티 스탬프 GameKit 버전 복제',
    (d) => editJson(d, 'quality-stamp.json', (v) => (v.gamekit_version = '0.72.0')),
    false,
);
case_('정상 게시 폴더', () => {}, true, true);
case_('게시 폴더 로더 릴리스 표시 누락', (d) => edit(d, 'index.html', 'bloom-gamekit-release', 'removed'), false, true);
case_('게시 폴더 gamekit-release.json 누락', (d) => rmSync(join(d, 'gamekit-release.json')), false, true);
case_('게시 폴더 community/hd.json 누락', (d) => rmSync(join(d, 'community/hd.json')), false, true);
case_('게시 폴더 placeholder identity', () => {}, false, true, false);

if (failures > 0) {
    console.error(`부정 테스트 ${failures}건 실패`);
    process.exit(1);
}
console.log('부정 테스트 전부 통과');
