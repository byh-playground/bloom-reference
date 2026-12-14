import assert from 'node:assert/strict';
import test from 'node:test';
import { runMixedCompatibility } from './mixed-compat.mjs';

function peer(
    label,
    { state = () => ({ z: 2, a: [1, 2] }), stale, lostId, noMove, skip = 0, error } = {},
) {
    let id = label;
    let skips = skip;
    let tick = 20;
    const samples = [];
    return {
        samples,
        open: async () => {},
        seat: async () => id,
        waitForRoster: async (seats) => assert.ok(seats.includes(label)),
        move: async () => (noMove ? 0 : 2),
        currentTick: async () => tick,
        capture: async (target) => {
            tick = target;
            samples.push(target);
            if (skips-- > 0) return null;
            return { tick: stale ? target - 1 : target, state: state() };
        },
        reconnect: async () => {
            if (lostId) id = 'wrong';
        },
        checkErrors: async () => {
            if (error) throw Error('browser error');
        },
    };
}

test('matches canonical state after input and each reconnect across key order', async () => {
    const result = await runMixedCompatibility({
        baseline: peer('a'),
        candidate: peer('b', { state: () => ({ a: [1, 2], z: 2 }), skip: 1 }),
        leadTicks: 10,
    });
    assert.deepEqual(
        result.samples.map((s) => s.phase),
        ['after-input', 'baseline-rejoined', 'candidate-rejoined'],
    );
    assert.deepEqual(
        result.samples.map((s) => s.tick),
        [50, 60, 70],
    );
    assert.equal(result.samples[0].sha256, result.samples[2].sha256);
});

test('fails on changed state, stale tick, no captured tick, and leaked browser errors', async () => {
    for (const [options, pattern] of [
        [{ state: () => ({ a: [1, 3], z: 2 }) }, /state mismatch/],
        [{ stale: true }, /different confirmed tick/],
        [{ skip: 9 }, /no exact common confirmed tick/],
        [{ error: true }, /browser error/],
    ])
        await assert.rejects(
            runMixedCompatibility({ baseline: peer('a'), candidate: peer('b', options) }),
            pattern,
        );
});

test('fails if input fails, peers share an identity, or reconnect chooses a new seat', async () => {
    for (const [candidate, pattern] of [
        [peer('b', { noMove: true }), /did not move/],
        [peer('a'), /same seat/],
        [peer('b', { lostId: true }), /did not reclaim/],
    ])
        await assert.rejects(runMixedCompatibility({ baseline: peer('a'), candidate }), pattern);
});
