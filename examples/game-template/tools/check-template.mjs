// PM-016 신규 게임 구조 검사. 문서 규칙을 사람이 지키는 데 맡기지 않고, 첫 배포 경로에서 기계로 강제한다.
// 사용법: node tools/check-template.mjs [게임-루트] | node tools/check-template.mjs --staged [게시-폴더]
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const staged = args[0] === '--staged';
const root = (staged ? args[1] : args[0]) ?? '.';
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

const html = read('index.html');
if (html === null) fail('index.html 누락 (필수 진입점)');

// 제품 버전 상시 표시: 배지가 있고 package.json·src/version.js와 같은 값이어야 한다.
const badge = html?.match(/data-bloom-version="(\d+\.\d+\.\d+)"/)?.[1];
if (!badge) fail('index.html에 data-bloom-version 버전 배지 누락 (버전 상시 표시)');
else if (!html.includes(`>v${badge}<`)) fail('버전 배지의 보이는 텍스트가 data-bloom-version과 다름');

const manifest = readJson('bloom-game.json');
if (manifest) {
    if (!manifest.title || !manifest.en || !manifest.genre || !manifest.desc) fail('bloom-game.json 필수 필드 누락');
    if (!Array.isArray(manifest.points) || manifest.points.length === 0) fail('bloom-game.json points 누락');
    // 쇼케이스는 필수다. 커뮤니티 등록·전시가 이 주소를 쓴다.
    if (!/^https:\/\/[^/]+\/.+\/#\/showcase$/.test(manifest.showcase ?? '')) {
        fail('bloom-game.json showcase 누락 또는 #/showcase 형식이 아님 (쇼케이스 필수)');
    }
}

if (!staged) {
    // 모듈 진입점이 선언돼 있고 실제 파일이 있어야 공통 로더가 준비할 대상이 생긴다.
    const entry = html?.match(/<script type="module" src="\.\/(src\/[^"]+\.js)"><\/script>/)?.[1];
    if (!entry) fail('index.html에 모듈 진입점 script 누락 (공통 로더가 준비할 진입점 없음)');
    else if (!existsSync(join(root, entry))) fail(`모듈 진입점 파일 누락: ${entry}`);
    const main = entry ? read(entry) : null;
    if (main !== null && !main.includes('showcase')) fail('진입점에 쇼케이스 분기 누락');

    const pkg = readJson('package.json');
    if (pkg && badge && pkg.version !== badge) fail(`버전 불일치: package.json ${pkg.version} != 배지 ${badge}`);
    const versionJs = read('src/version.js');
    const codeVersion = versionJs?.match(/VERSION = '(\d+\.\d+\.\d+)'/)?.[1];
    if (!codeVersion) fail('src/version.js VERSION 누락');
    else if (badge && codeVersion !== badge) fail(`버전 불일치: src/version.js ${codeVersion} != 배지 ${badge}`);

    const browser = readJson('browser.json');
    if (browser) {
        for (const key of Object.keys(browser)) {
            if (!['entries', 'external', 'classic', 'community'].includes(key)) fail(`browser.json 알 수 없는 키: ${key}`);
        }
    }

    if (!existsSync(join(root, '.github/workflows/release-tags.yml'))) {
        fail('.github/workflows/release-tags.yml 누락 (Nightly/Stable 태그 발행 진입점)');
    }
    if (!existsSync(join(root, '.github/workflows/bloom-game-manifest.yml'))) {
        fail('.github/workflows/bloom-game-manifest.yml 누락 (bloom-game.json 스키마 검사)');
    }

    const pages = read('.github/workflows/pages.yml');
    if (pages === null) fail('.github/workflows/pages.yml 누락 (배포 진입점)');
    else {
        if (!pages.includes('pull_request:')) fail('pages.yml에 PR 검증 트리거 누락');
        if (!pages.includes('browser-build.mjs stage')) fail('pages.yml에 공통 빌드 stage 단계 누락');
        if (!pages.includes('browser-build.mjs verify')) fail('pages.yml에 산출물 verify 단계 누락');
        // GameKit 고정은 v 없는 버전 태그가 아니라 워크플로 checkout ref의 vX.Y.Z 태그다(PM-015).
        const ref = pages.match(/repository: byh-playground\/bloom-gamekit\s*\n\s*ref: (\S+)/)?.[1];
        if (!ref) fail('pages.yml에 GameKit checkout ref 누락');
        else if (!/^v\d+\.\d+\.\d+$/.test(ref)) fail(`GameKit 고정이 버전 태그가 아님: ${ref} (해시·브랜치 금지)`);
        else if (ref === 'v0.69.12') fail('GameKit v0.69.12는 배포 금지 버전이다');
        // 검증한 _site만 게시한다. 원본 폴더를 게시하는 폴백을 금지한다.
        if (/path:\s*\.\s*$/m.test(pages)) fail('pages.yml이 원본 폴더(path: .)를 게시한다 (원본 게시 폴백 금지)');
        if (!/upload-pages-artifact[\s\S]*?path: _site/.test(pages)) fail('pages.yml 게시 대상이 검증된 _site가 아님');
        if (!/deploy:[\s\S]*?needs: verify/.test(pages)) fail('deploy 잡이 verify 잡에 의존하지 않음');
    }
} else {
    // 게시 폴더: 공통 빌드 산출물(로더·청크·릴리스 메타)이 실제로 들어 있어야 한다.
    if (!existsSync(join(root, 'gamekit-release.json'))) fail('게시 폴더에 gamekit-release.json 누락 (공통 빌드 산출물 아님)');
    const appDir = join(root, 'gamekit-app');
    if (!existsSync(appDir) || readdirSync(appDir).length === 0) fail('게시 폴더에 gamekit-app 청크 누락');
    if (html !== null && !html.includes('bloom-gamekit-release')) fail('게시 index.html에 공통 로더 릴리스 표시 누락');
    if (html !== null && !html.includes('gamekit-app')) fail('게시 index.html이 공통 로더/청크를 참조하지 않음');
}

if (errors.length > 0) {
    console.error(`check-template 실패 (${staged ? 'staged' : 'source'} ${root}):`);
    for (const error of errors) console.error(`- ${error}`);
    process.exit(1);
}
console.log(`check-template 통과 (${staged ? 'staged' : 'source'} ${root})`);
