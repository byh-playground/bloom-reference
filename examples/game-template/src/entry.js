import { actions } from './community/actions.js';
import { bootCommunityGame } from './community/bridge.js';

// Loading the building must not create the game, a save or a matchmaking
// request. The showcase demo loads from the SDK default address
// (./?showcaseDemo=1) on room entry; readiness is the demo document's
// data-showcase-ready="1" flag, so neither src nor ready is declared here.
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
        await startGame(connection);
    },
});
