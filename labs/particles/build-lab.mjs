import { readFile, writeFile } from 'node:fs/promises';

// 정본은 이 디렉터리의 소스다. 실행본 HTML은 여기서 재생성한다.
// labs/particles.html, labs/particles-ui-hud.html을 직접 고치지 않는다.
// source-v3.zip은 v3 원본 아카이브(동결)이며 재생성 입력이 아니다.
const root = new URL('./', import.meta.url);
const sources = {};
for (const [key, file] of Object.entries({
    device: 'vendor/device.js',
    events: 'vendor/presentation-events.js',
    effects: 'bloom-effects.js',
    lab: 'lab.js',
    example: 'example.js',
})) {
    sources[key] = (await readFile(new URL(file, root))).toString('base64');
}
const shell = await readFile(new URL('lab-shell.html', root), 'utf8');
if (shell.split('__BLOOM_EMBEDDED_SOURCES__').length !== 2) {
    throw Error('HTML source marker missing');
}
await writeFile(
    new URL('../particles.html', root),
    shell.replace('__BLOOM_EMBEDDED_SOURCES__', JSON.stringify(sources)),
);
console.log('labs/particles.html generated from labs/particles sources');

const uiShell = await readFile(new URL('examples/ui-shell.html', root), 'utf8');
if (uiShell.split('__BLOOM_UI_SOURCES__').length !== 2) {
    throw Error('UI source marker missing');
}
const uiSources = {
    device: sources.device,
    effects: sources.effects,
    host: (await readFile(new URL('examples/ui-host.js', root))).toString('base64'),
};
await writeFile(
    new URL('../particles-ui-hud.html', root),
    uiShell.replace('__BLOOM_UI_SOURCES__', JSON.stringify(uiSources)),
);
console.log('labs/particles-ui-hud.html generated from labs/particles sources');
