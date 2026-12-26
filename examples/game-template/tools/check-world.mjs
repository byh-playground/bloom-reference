import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const organization = 'byh-playground';
const world = organization + '/bloom-world';

export async function requireWorldGame(repository, get = fetch) {
    assert.match(repository, /^byh-playground\/[a-z0-9][a-z0-9_-]*$/);
    const id = repository.split('/')[1];
    const headers = process.env.GH_TOKEN ? { Authorization: 'Bearer ' + process.env.GH_TOKEN } : {};
    const options = { redirect: 'error', signal: AbortSignal.timeout(30000) };
    const head = await get('https://api.github.com/repos/' + world + '/git/ref/heads/main', { ...options, headers });
    assert.ok(head.ok, 'World main 조회 실패: ' + head.status);
    const sha = (await head.json()).object.sha;
    assert.match(sha, /^[a-f0-9]{40}$/);
    const catalog = await get(
        'https://raw.githubusercontent.com/' + world + '/' + sha + '/management/projects.json',
        options,
    );
    assert.ok(catalog.ok, 'World 등록 목록 조회 실패: ' + catalog.status);
    const data = await catalog.json();
    assert.equal(data.organization, organization);
    const matches = data.projects.filter((project) => project.id === id);
    assert.ok(
        matches.length === 1 && matches[0].type === 'game',
        repository + '의 World 게임 등록을 확인한 뒤 Pages 배포를 다시 실행하세요. ' + sha,
    );
    return sha;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    const repository = process.env.GITHUB_REPOSITORY;
    console.log('World 등록 확인', repository, await requireWorldGame(repository));
}
