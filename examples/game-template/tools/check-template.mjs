// PM-016 신규 게임 구조 검사. 문서 규칙을 사람이 지키는 데 맡기지 않고, 첫 배포 경로에서 기계로 강제한다.
// 사용법: node tools/check-template.mjs [게임-루트] | node tools/check-template.mjs --staged [게시-폴더]
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const staged = args[0] === '--staged';
const root = resolve((staged ? args[1] : args[0]) ?? '.');
const errors = [];
const fail = (message) => errors.push(message);
const read = (path) => (existsSync(join(root, path)) ? readFileSync(join(root, path), 'utf8') : null);
const readJson = (path) => {
    const text = read(path);
    if (text === null) {
        fail(`${path} 누락`);
        return null;
    }
    try {
        return JSON.parse(text);
    } catch {
        fail(`${path} JSON 파싱 실패`);
        return null;
    }
};

// Placeholder identity must never pass: a copied template is not a game
// until every marker below is replaced with the real identity. The check
// therefore fails on the template as shipped, by design.
const PLACEHOLDERS = [
    'new-game',
    '새 게임',
    'NEW GAME',
    'New Game',
    '신규 게임 설명을 적는다',
    '핵심 재미를 적는다',
    '두 번째 특징을 적는다',
    '세 번째 특징을 적는다',
    '핵심 조작을 적는다',
];
const checkPlaceholders = (path, text) => {
    if (text === null) return;
    for (const marker of PLACEHOLDERS) {
        if (text.includes(marker)) fail(`${path}에 placeholder identity 잔존: ${marker} (실제 게임 정체성으로 교체)`);
    }
};

const html = read('index.html');
if (html === null) fail('index.html 누락 (필수 진입점)');
checkPlaceholders('index.html', html);

// 제품 버전 상시 표시: 배지가 있고 package.json·src/version.js와 같은 값이어야 한다.
const badge = html?.match(/data-bloom-version="(\d+\.\d+\.\d+)"/)?.[1];
if (!badge) fail('index.html에 data-bloom-version 버전 배지 누락 (버전 상시 표시)');
else if (!html.includes(`>v${badge}<`)) fail('버전 배지의 보이는 텍스트가 data-bloom-version과 다름');

const manifest = readJson('bloom-game.json');
checkPlaceholders('bloom-game.json', read('bloom-game.json'));
if (manifest) {
    if (!manifest.title || !manifest.en || !manifest.genre || !manifest.desc) fail('bloom-game.json 필수 필드 누락');
    if (!Array.isArray(manifest.points) || manifest.points.length === 0) fail('bloom-game.json points 누락');
    if (!/^[a-z][a-z0-9-]{1,47}$/.test(manifest.id ?? '')) fail('bloom-game.json id 누락 또는 slug 형식이 아님');
    // 쇼케이스는 필수다. 게임 소개 링크는 이 주소를 쓴다.
    if (!/^https:\/\/[^/]+\/.+\/#\/showcase$/.test(manifest.showcase ?? '')) {
        fail('bloom-game.json showcase 누락 또는 #/showcase 형식이 아님 (쇼케이스 필수)');
    } else if (manifest.id && !manifest.showcase.endsWith(`/bloom-${manifest.id}/#/showcase`)) {
        fail('bloom-game.json showcase 주소가 id와 다름 (bloom-<id> 저장소 형식)');
    }
}

// GameKit 버전의 단일 참조는 gamekit.json이다. 워크플로·SDK lock은 이
// 값을 참조하거나 일치해야 하며, 버전을 다른 곳에 복제하면 실패한다.
const gamekit = readJson('gamekit.json');
const gamekitVersion = gamekit?.version;
if (!/^\d+\.\d+\.\d+$/.test(gamekitVersion ?? '')) {
    fail('gamekit.json version 누락 또는 X.Y.Z 형식이 아님 (해시·브랜치 금지)');
} else if (gamekitVersion === '0.69.12') {
    fail('GameKit 0.69.12는 배포 금지 버전이다');
}

// Use the existing party declaration, never a second 'enable invites' switch.
// Check both the authored entry and the emitted modules that actually ship.
const hd = readJson('community/hd.json');
const party = hd?.actions?.find((action) => action.party === true);
const multiplayer = !!party || hd?.rooms?.some((room) => room.maxPlayers > 1);
if (multiplayer) {
    const room = party && hd.rooms?.find((entry) => entry.startAction === party.id);
    if (!room || !Number.isInteger(room.maxPlayers) || room.maxPlayers < 2 || room.maxPlayers > 8)
        fail('친구 초대에 사용할 파티 동작과 2~8인 방 정원이 필요합니다.');
    if (
        gamekitVersion &&
        !html?.includes(
            `"@gamekit/transport": "https://cdn.jsdelivr.net/gh/byh-playground/bloom-gamekit@${gamekitVersion}/transport.js"`,
        )
    )
        fail('멀티 게임의 친구 초대용 GameKit transport 배포 주소 누락 또는 버전 불일치');
}
if (!staged) {
    // 모듈 진입점이 선언돼 있고 실제 파일이 있어야 공통 로더가 준비할 대상이 생긴다.
    const entry = html?.match(/<script type="module" src="\.\/(src\/[^"]+\.js)"><\/script>/)?.[1];
    if (!entry) fail('index.html에 모듈 진입점 script 누락 (공통 로더가 준비할 진입점 없음)');
    else if (!existsSync(join(root, entry))) fail(`모듈 진입점 파일 누락: ${entry}`);
    const entryText = entry ? read(entry) : null;
    checkPlaceholders(entry ?? 'src/entry.js', entryText);
    if (entryText !== null) {
        if (
            !entryText.includes('bloom-gamekit-release') ||
            !entryText.includes('data-gamekit-loader') ||
            !entryText.includes('data-gamekit-preload') ||
            !entryText.includes('.github.io')
        ) {
            fail('공통 빌드 없는 Pages 실행 차단 누락');
        }
        if (!entryText.includes('bootCommunityGame')) fail('진입점에 커뮤니티 SDK 선언(bootCommunityGame) 누락');
        if (!entryText.includes('showcase')) fail('진입점에 쇼케이스 선언 누락');
        // src/ready는 SDK 기본값이다. 게임이 다시 선언하면 규약이 갈라진다.
        if (/\bready\s*:/.test(entryText)) fail('쇼케이스 ready 재선언 금지 (data-showcase-ready 플래그 규약)');
        if (/\bsrc\s*:/.test(entryText)) fail('쇼케이스 src 재선언 금지 (SDK 기본값 ./?showcaseDemo=1)');
    }
    const main = read('src/main.js');
    checkPlaceholders('src/main.js', main);
    if (main === null) fail('src/main.js 누락 (커뮤니티 진입 모듈)');
    else if (!main.includes('dataset.showcaseReady')) {
        fail('시연 문서의 data-showcase-ready 플래그 설정 누락');
    }
    if (multiplayer) {
        const online = read('src/online-play.js');
        if (!/await\s+startGame\(connection,\s*launchURL\)/.test(entryText ?? ''))
            fail('친구 초대 링크의 원래 주소를 게임 시작 시 전달해야 합니다.');
        if (!/await\s+online\.mount\(app,\s*launchURL,/.test(main ?? '')) fail('멀티 게임의 기본 대기실 진입 누락');
        if (
            !online?.includes("from '@gamekit/transport'") ||
            !/\bmountMultiplayerLobby\s*\(/.test(online) ||
            !/\bonMatch\s*:/.test(online)
        )
            fail('멀티 게임의 친구 초대·공개 매칭 또는 경기 연결 누락');
    }
    // 시각 저점: 새 게임은 후처리 med 프리셋·juice·particles·camera-feel·
    // blob shadow가 켜진 상태로 시작한다. 연동 원본은 src/visual-floor.js이며
    // 장면(main.js)을 교체해도 연동은 남아야 한다. 연동 코드를 지우거나
    // importmap 모듈 버전이 gamekit.json과 갈라지면 실패한다.
    const visualFloor = read('src/visual-floor.js');
    checkPlaceholders('src/visual-floor.js', visualFloor);
    if (visualFloor === null) fail('src/visual-floor.js 누락 (시각 저점 연동 원본)');
    else {
        for (const token of [
            'resolveVisualFloorPreset',
            'PostProcess2D',
            'ParticleSystem',
            'BlobShadowBatch',
            'CameraFeel',
            'displayTransformInto',
            'displayScreenViewInto',
        ]) {
            if (!visualFloor.includes(token)) fail(`시각 저점 연동 누락: visual-floor.js에 ${token} 없음`);
        }
    }
    if (main !== null) {
        for (const token of [
            'createVisualFloor',
            'JuiceActor',
            'triggerHit',
            'triggerSquash',
            'landingDust',
            'hitSpark',
            'addTrauma',
            'bindShowcasePause',
        ]) {
            if (!main.includes(token)) fail(`시각 저점 연동 누락: main.js에 ${token} 없음`);
        }
        if (!/tier:\s*'med'/.test(main)) fail("시각 저점 기본 티어가 med가 아님 (tier: 'med')");
    }
    if (html !== null && gamekitVersion) {
        for (const moduleName of ['blob-shadow', 'camera-feel', 'community', 'juice', 'particles', 'rendering']) {
            const expected = `https://cdn.jsdelivr.net/gh/byh-playground/bloom-gamekit@${gamekitVersion}/${moduleName}.js`;
            if (!html.includes(`"@gamekit/${moduleName}": "${expected}"`)) {
                fail(`index.html importmap @gamekit/${moduleName}이 gamekit.json 버전과 다름 (기대: ${expected})`);
            }
        }
    }
    if (html !== null) {
        if (!html.includes('data-gamekit-source')) fail('index.html에 커뮤니티 SDK 로더 선언 누락');
        if (!/rel="modulepreload" data-community-entry href="\.\/src\/main\.js"/.test(html)) {
            fail('index.html에 data-community-entry modulepreload 누락');
        }
    }

    const pkg = readJson('package.json');
    checkPlaceholders('package.json', read('package.json'));
    if (pkg && badge && pkg.version !== badge) fail(`버전 불일치: package.json ${pkg.version} != 배지 ${badge}`);
    if (pkg && manifest?.id && pkg.name !== `bloom-${manifest.id}`) {
        fail(`package.json name이 id와 다름: ${pkg.name} != bloom-${manifest.id}`);
    }
    const versionJs = read('src/version.js');
    const codeVersion = versionJs?.match(/VERSION = '(\d+\.\d+\.\d+)'/)?.[1];
    if (!codeVersion) fail('src/version.js VERSION 누락');
    else if (badge && codeVersion !== badge) fail(`버전 불일치: src/version.js ${codeVersion} != 배지 ${badge}`);

    // 퀄리티 스탬프: 새 게임은 태어날 때부터 어느 규칙·템플릿 기준으로
    // 시작했는지 기록한다. 스탬프가 없으면 드리프트를 잴 수 없다(QLT-001).
    // 검사 코드는 게임 레포로 복사되므로 레퍼런스 도구를 import하지 않고
    // 스키마 핵심만 여기서 다시 확인한다. 원본 규약은 bloom-reference
    // quality/templates/quality-stamp.md다.
    const stamp = readJson('quality-stamp.json');
    checkPlaceholders('quality-stamp.json', read('quality-stamp.json'));
    if (stamp) {
        if (stamp.schema_version !== 1) fail('quality-stamp.json schema_version은 1이어야 함');
        if (!stamp.game) fail('quality-stamp.json game 누락');
        else if (manifest?.id && stamp.game !== `bloom-${manifest.id}`)
            fail(`quality-stamp.json game이 id와 다름: ${stamp.game} != bloom-${manifest.id}`);
        if (!/^[0-9a-f]{7,40}$/.test(stamp.reference_commit ?? ''))
            fail('quality-stamp.json reference_commit은 bloom-reference 커밋 해시여야 함');
        if (!Number.isInteger(stamp.bands_schema_version) || stamp.bands_schema_version <= 0)
            fail('quality-stamp.json bands_schema_version은 양의 정수여야 함');
        if (!['not-applicable', 'light', 'standard', 'release'].includes(stamp.default_grade))
            fail('quality-stamp.json default_grade가 적용 등급이 아님');
        if (!Array.isArray(stamp.exceptions)) fail('quality-stamp.json exceptions 배열 누락');
        else
            stamp.exceptions.forEach((exception, index) => {
                if (!exception?.expires_at && !exception?.review_condition)
                    fail(`quality-stamp.json exceptions[${index}]에 만료일이나 재검토 조건이 없음 (영구 opt-out 금지)`);
            });
        // GameKit 버전 단일 참조는 gamekit.json이다. 스탬프 복제 금지(PM-015).
        if ('gamekit_tag' in stamp || 'gamekit_version' in stamp)
            fail('quality-stamp.json에 GameKit 버전을 복제하지 말 것 (단일 참조는 gamekit.json)');
    }

    const browser = readJson('browser.json');
    if (browser) {
        for (const key of Object.keys(browser)) {
            if (!['entries', 'external', 'classic', 'community'].includes(key))
                fail(`browser.json 알 수 없는 키: ${key}`);
        }
        if (browser.community !== true) fail('browser.json에 {"community": true} 누락 (커뮤니티 SDK 포함)');
    }

    // 커뮤니티 SDK 복사본과 lock 해시, GameKit 태그 일치를 강제한다.
    const sdkLock = readJson('src/community/sdk.lock.json');
    if (sdkLock) {
        if (gamekitVersion && sdkLock.gamekit?.tag !== `v${gamekitVersion}`) {
            fail(
                `SDK lock GameKit 태그 불일치: ${sdkLock.gamekit?.tag} != v${gamekitVersion} (gamekit.json 단일 참조)`,
            );
        }
        for (const file of ['bridge.js', 'community.generated.js', 'browser-loader.js']) {
            const bytes = existsSync(join(root, 'src/community', file))
                ? readFileSync(join(root, 'src/community', file))
                : null;
            if (bytes === null) fail(`커뮤니티 SDK 파일 누락: src/community/${file}`);
            else if (createHash('sha256').update(bytes).digest('hex') !== sdkLock.files?.[file]) {
                fail(`커뮤니티 SDK 해시 불일치: src/community/${file} (install-sdk로 갱신)`);
            }
        }
    }

    // actions 단일 소스(코드 선언)와 hd.json 정합 검사.
    checkPlaceholders('community/hd.json', read('community/hd.json'));
    if (hd && manifest?.id && hd.id !== manifest.id) fail(`community/hd.json id가 bloom-game.json id와 다름: ${hd.id}`);
    if (hd) {
        try {
            const { actions } = await import(pathToFileURL(join(root, 'src/community/actions.js')).href);
            const shape = ({ id, surface, party }) => ({
                id,
                surface,
                party: party === true,
            });
            const expected = [{ id: 'showcase', surface: 'panel' }, ...actions].map(shape);
            const declared = (hd.actions ?? []).map(shape);
            if (JSON.stringify(declared) !== JSON.stringify(expected)) {
                fail('community/hd.json actions가 진입 선언과 다름 (actions 단일 소스 정합)');
            }
            const ids = new Set(expected.map((action) => action.id));
            for (const room of hd.rooms ?? []) {
                for (const id of room.actions ?? []) {
                    if (id !== 'ready' && !ids.has(id)) fail(`hd.json 방 동작이 선언에 없음: ${id}`);
                }
                if (room.startAction !== undefined) {
                    const start = expected.find((action) => action.id === room.startAction);
                    if (!start?.party) fail(`hd.json startAction이 party 동작이 아님: ${room.startAction}`);
                }
            }
        } catch (error) {
            fail(`src/community/actions.js를 읽을 수 없음: ${error.message}`);
        }
    }

    if (!existsSync(join(root, '.github/workflows/release-tags.yml'))) {
        fail('.github/workflows/release-tags.yml 누락 (Nightly/Stable 태그 발행 진입점)');
    }
    if (!existsSync(join(root, '.github/workflows/bloom-game-manifest.yml'))) {
        fail('.github/workflows/bloom-game-manifest.yml 누락 (bloom-game.json 스키마 검사)');
    }

    if (!existsSync(join(root, 'tools/check-world.mjs'))) fail('World 등록 검사 도구 누락');
    const pages = read('.github/workflows/pages.yml');
    if (pages === null) fail('.github/workflows/pages.yml 누락 (배포 진입점)');
    else {
        const commands = pages
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter((line) => line && !line.startsWith('#'));
        const required = [
            'pull_request:',
            'node tools/check-template.mjs .',
            'node .browser-kit/browser-build.mjs stage _site browser.json',
            'node .browser-kit/browser-build.mjs verify _site browser.json',
            'node tools/check-template.mjs --staged _site',
            'run: node tools/check-world.mjs',
            'path: _site',
            'needs: verify',
        ];
        const guard = commands.indexOf('run: node tools/check-world.mjs');
        if (
            commands[guard - 3] !== "if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'" ||
            !commands[guard + 1]?.startsWith('- uses: actions/upload-pages-artifact@')
        ) {
            fail('게시 파일 업로드 직전에 main의 World 등록 검사가 필요합니다.');
        }
        let previous = -1;
        for (const line of required) {
            const i = commands.indexOf(line);
            if (i <= previous || i !== commands.lastIndexOf(line)) fail('pages.yml 필수 단계와 순서 확인: ' + line);
            previous = i;
        }
        if (commands.some((line) => line.startsWith('continue-on-error:') && line !== 'continue-on-error: false'))
            fail('배포 오류 무시 금지');
        if (commands.filter((line) => line.includes('actions/upload-pages-artifact@')).length !== 1)
            fail('검증한 _site만 한 번 게시해야 함');
        // GameKit ref는 gamekit.json에서 읽은 값만 쓴다. 하드코딩하면 단일 참조가 깨진다.
        const ref = pages.match(/repository: byh-playground\/bloom-gamekit\s*\n\s*ref: (.+)/)?.[1]?.trim();
        if (!ref) fail('pages.yml에 GameKit checkout ref 누락');
        else if (ref !== '${{ steps.gamekit.outputs.tag }}') {
            fail(`pages.yml GameKit ref가 gamekit.json 단일 참조가 아님: ${ref} (해시·브랜치·하드코딩 금지)`);
        }
        if (!pages.includes("require('./gamekit.json').version")) {
            fail('pages.yml이 gamekit.json에서 GameKit 버전을 읽지 않음');
        }
        if (!/cp -R src community/.test(pages))
            fail('pages.yml 게시 복사에 community 폴더 누락 (조용한 게시 누락 금지)');
        // 검증한 _site만 게시한다. 원본 폴더를 게시하는 폴백을 금지한다.
        if (/path:\s*\.\s*$/m.test(pages)) fail('pages.yml이 원본 폴더(path: .)를 게시한다 (원본 게시 폴백 금지)');
        if (!/upload-pages-artifact[\s\S]*?path: _site/.test(pages)) fail('pages.yml 게시 대상이 검증된 _site가 아님');
        if (!/deploy:[\s\S]*?needs: verify/.test(pages)) fail('deploy 잡이 verify 잡에 의존하지 않음');
    }
} else {
    // 게시 폴더: 공통 빌드 산출물(로더·청크·릴리스 메타)이 실제로 들어 있어야 한다.
    if (!existsSync(join(root, 'gamekit-release.json')))
        fail('게시 폴더에 gamekit-release.json 누락 (공통 빌드 산출물 아님)');
    const appDir = join(root, 'gamekit-app');
    if (!existsSync(appDir) || readdirSync(appDir).length === 0) fail('게시 폴더에 gamekit-app 청크 누락');
    if (multiplayer && existsSync(appDir)) {
        const linked = readdirSync(appDir).some(
            (file) =>
                file.endsWith('.js') && readFileSync(join(appDir, file), 'utf8').includes('mountMultiplayerLobby'),
        );
        if (!linked) fail('게시 파일에 멀티 게임의 친구 초대 대기실 누락');
    }
    if (html !== null && !html.includes('bloom-gamekit-release')) fail('게시 index.html에 공통 로더 릴리스 표시 누락');
    if (html !== null && !html.includes('gamekit-app')) fail('게시 index.html이 공통 로더/청크를 참조하지 않음');
}

if (errors.length > 0) {
    console.error(`check-template 실패 (${staged ? 'staged' : 'source'} ${root}):`);
    for (const error of errors) console.error(`- ${error}`);
    process.exit(1);
}
console.log(`check-template 통과 (${staged ? 'staged' : 'source'} ${root})`);
