import { mountMultiplayerLobby } from '@gamekit/transport';
import { actions } from './community/actions.js';
import { VERSION } from './version.js';

// The hall already declares which action takes a party and how many can play.
// The same declaration supplies both public play and one-click friend links.
export class OnlinePlay {
    #panel;
    #lobby;
    #room;
    #channels = [];
    #subscriptions = [];

    async mount(app, url, showHit) {
        const party = actions.find((action) => action.party);
        if (!party) return;
        const response = await fetch('./community/hd.json');
        if (!response.ok) throw new Error('온라인 참가 정보를 불러오지 못했습니다.');
        const { id, rooms } = await response.json();
        const room = rooms.find((entry) => entry.startAction === party.id);
        if (!room) throw new Error('함께 플레이할 방의 정원이 필요합니다.');

        this.#panel = document.createElement('div');
        this.#panel.id = 'multiplayer-lobby';
        app.append(this.#panel);
        this.#lobby = mountMultiplayerLobby({
            element: this.#panel,
            gameCode: id,
            version: VERSION,
            playerCount: room.maxPlayers,
            url,
            onMatch: (match) => this.#play(match, showHit),
        });
        window.addEventListener('pagehide', this.#hide);
    }

    // Example presentation event only. Replace the tap exchange with the game's
    // session handoff. Public matches and invitations enter the same method.
    #play({ room }, showHit) {
        this.#room = room;
        this.#channels = room.app ? [room.app] : [...room.transports.values()];
        for (const channel of this.#channels) {
            this.#subscriptions.push(
                channel.subscribe((bytes) => {
                    if (bytes.length === 1 && bytes[0] === 1) showHit();
                }),
            );
        }
        this.#panel.hidden = true;
        if (room.app) {
            this.#subscriptions.push(
                room.subscribe((event) => {
                    if (event.type === 'state' && ['closed', 'failed'].includes(event.state)) this.#leave();
                }),
            );
        }
    }

    tap() {
        for (const channel of this.#channels) channel.send(Uint8Array.of(1));
    }

    #leave() {
        const room = this.#room;
        this.#room = null;
        this.#channels = [];
        for (const off of this.#subscriptions.splice(0)) off();
        room?.close();
        this.#lobby?.cancel();
        if (this.#panel) this.#panel.hidden = false;
    }
    #hide = (event) => {
        if (event.persisted) this.#leave();
        else this.dispose();
    };

    dispose() {
        window.removeEventListener('pagehide', this.#hide);
        this.#leave();
        this.#lobby?.dispose();
        this.#panel?.remove();
    }
}
