// 부정 테스트: 템플릿을 하나씩 망가뜨렸을 때 검사가 실제로 실패하는지 확인한다.
// 정상 템플릿 통과만으로는 "규칙만 문서화"와 다를 바 없으므로, 위반마다 실패를 단언한다.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const templateRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const checker = join(templateRoot, 'tools/check-template.mjs');
let failures = 0;

function run(root, staged = false) {
    const args = staged ? [checker, '--staged', root] : [checker, root];
    return spawnSync(process.execPath, args, { encoding: 'utf8' });
}

function case_(name, mutate, expectPass, staged = false) {
    const dir = mkdtempSync(join(tmpdir(), 'bloom-game-template-'));
    try {
        if (staged) {
            mkdirSync(join(dir, 'gamekit-app'));
            writeFileSync(join(dir, 'gamekit-app/chunk.js'), 'export {};\n');
            writeFileSync(join(dir, 'gamekit-release.json'), '{}\n');
            writeFileSync(
                join(dir, 'index.html'),
                '<meta name="bloom-gamekit-release" content="1">' +
                    '<output data-bloom-version="0.1.0">v0.1.0</output>' +
                    '<script src="./gamekit-app/loader.js"></script>\n',
            );
            cpSync(join(templateRoot, 'bloom-game.json'), join(dir, 'bloom-game.json'));
        } else {
            cpSync(templateRoot, dir, { recursive: true });
        }
        mutate(dir);
        const result = run(dir, staged);
        const passed = result.status === 0;
        const ok = passed === expectPass;
        if (!ok) failures += 1;
        console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: 검사 ${passed ? '통과' : '실패'} (기대 ${expectPass ? '통과' : '실패'})`);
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

case_('정상 템플릿', () => {}, true);
case_('모듈 진입점(로더 준비 대상) 누락', (d) => edit(d, 'index.html', '<script type="module" src="./src/main.js"></script>', ''), false);
case_('GameKit 해시 고정', (d) => edit(d, '.github/workflows/pages.yml', 'ref: v0.69.13', 'ref: ddfebb733f25deef315403b9f8cc1e58c1b25ead'), false);
case_('GameKit 브랜치 고정', (d) => edit(d, '.github/workflows/pages.yml', 'ref: v0.69.13', 'ref: main'), false);
case_('GameKit 배포 금지 버전 v0.69.12', (d) => edit(d, '.github/workflows/pages.yml', 'ref: v0.69.13', 'ref: v0.69.12'), false);
case_(
    '쇼케이스 누락',
    (d) => {
        const file = join(d, 'bloom-game.json');
        const manifest = JSON.parse(readFileSync(file, 'utf8'));
        delete manifest.showcase;
        writeFileSync(file, JSON.stringify(manifest));
    },
    false,
);
case_('버전 배지 누락', (d) => edit(d, 'index.html', 'data-bloom-version="0.1.0"', ''), false);
case_('버전 불일치(package.json)', (d) => edit(d, 'package.json', '"version": "0.1.0"', '"version": "0.2.0"'), false);
case_('원본 게시 폴백(path: .)', (d) => edit(d, '.github/workflows/pages.yml', 'path: _site', 'path: .'), false);
case_('산출물 verify 단계 누락', (d) => edit(d, '.github/workflows/pages.yml', 'browser-build.mjs verify', 'browser-build.mjs check'), false);
case_('태그 발행 워크플로 누락', (d) => rmSync(join(d, '.github/workflows/release-tags.yml')), false);
case_('정상 게시 폴더', () => {}, true, true);
case_('게시 폴더 로더 릴리스 표시 누락', (d) => edit(d, 'index.html', 'bloom-gamekit-release', 'removed'), false, true);
case_('게시 폴더 gamekit-release.json 누락', (d) => rmSync(join(d, 'gamekit-release.json')), false, true);

if (failures > 0) {
    console.error(`부정 테스트 ${failures}건 실패`);
    process.exit(1);
}
console.log('부정 테스트 전부 통과');
