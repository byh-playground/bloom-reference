import { VERSION } from './version.js';

// The community entry module. It is evaluated only when the hall activates
// a game action, when the showcase demo document loads, or standalone.
// The demo (?showcaseDemo=1, also #/showcase for the catalog address) is an
// isolated scene: it never opens saves, matchmaking or the main session.
export async function startGame(connection) {
    const demo = new URLSearchParams(location.search).get('showcaseDemo') === '1' || location.hash === '#/showcase';
    const app = document.getElementById('app');
    app.textContent = demo ? `쇼케이스 시연 중 · v${VERSION}` : `새 게임 v${VERSION}`;
    if (demo) {
        // The unified showcase ready flag, set once the first real frame
        // of the demonstration is playing.
        document.documentElement.dataset.showcaseReady = '1';
        return;
    }
    // TODO(신규 게임): 본편 시작은 이 지점부터 한다. 준비 단계에서 저장·매칭을 시작하지 않는다.
    connection?.ready();
}
