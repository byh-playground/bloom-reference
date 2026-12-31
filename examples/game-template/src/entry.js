import { actions } from './community/actions.js';
import { bootCommunityGame } from './community/bridge.js';

// Even branch-based GitHub Pages must not start an unbuilt copy of the template.
if (location.hostname.endsWith('.github.io') || location.hostname === 'github.io') {
    const marker = document.head.querySelector('meta[name="bloom-gamekit-release"][content="1"]');
    const loader = document.head.querySelector('script[data-gamekit-loader]');
    const entry = document.head.querySelector('link[data-community-entry][data-gamekit-preload][integrity]');
    if (!marker || !loader || !entry || typeof globalThis.BloomGameLoader?.importGame !== 'function') {
        const message = document.createElement('p');
        message.setAttribute('role', 'alert');
        message.textContent = '게임 배포 파일이 누락되었습니다. / Missing GameKit release.';
        document.body.prepend(message);
        throw new Error('Missing GameKit release');
    }
}

// Loading the building must not create the game, a save or a matchmaking
// request. The showcase demo loads from the SDK default address
// (./?showcaseDemo=1) on room entry; readiness is the demo document's
// data-showcase-ready="1" flag, so neither src nor ready is declared here.
const launchURL = location.href;
await bootCommunityGame({
    actions,
    showcase: {
        title: { ko: '새 게임', en: 'New Game' },
        tips: [
            {
                ko: '핵심 조작을 적는다.',
                en: 'Describe the core control.',
            },
            {
                ko: '핵심 재미를 적는다.',
                en: 'Describe the core fun.',
            },
        ],
    },
    async load(connection, importGame) {
        const { startGame } = await importGame();
        await startGame(connection, launchURL);
    },
});
