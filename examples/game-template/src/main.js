import { bindShowcasePause } from '@gamekit/community';
import { JuiceActor } from '@gamekit/juice';
import { VectorContext, WebGLDevice } from '@gamekit/rendering';
import { OnlinePlay } from './online-play.js';
import { VERSION } from './version.js';
import { createVisualFloor } from './visual-floor.js';

// The community entry module. It is evaluated only when the hall activates
// a game action, when the showcase demo document loads, or standalone.
// The demo (?showcaseDemo=1, also #/showcase for the catalog address) is an
// isolated scene: it never opens saves, matchmaking or the main session.
//
// Visual floor: the scene below is the replaceable part. The wiring in
// visual-floor.js (med preset post-processing, particles, blob shadow,
// display-only camera feel) and the per-actor JuiceActor here are the
// defaults a new game starts with: landing squash and dust, tap hitstop,
// flash, sparks, shake and zoom punch are on before any game code exists.
// Scene colors are linear values, not sRGB picks — the resolve encodes to
// sRGB, so a saturated look needs darker linear numbers than intuition says.
export async function startGame(connection, launchURL) {
    const demo = new URLSearchParams(location.search).get('showcaseDemo') === '1' || location.hash === '#/showcase';
    const app = document.getElementById('app');
    app.textContent = '';
    const canvas = document.createElement('canvas');
    canvas.id = 'game-canvas';
    app.append(canvas);
    const label = document.createElement('div');
    label.id = 'game-label';
    label.textContent = demo ? `쇼케이스 시연 중 · v${VERSION}` : `새 게임 v${VERSION}`;
    app.append(label);

    const device = new WebGLDevice(canvas, { alpha: false, antialias: false, depth: false, stencil: false });
    const context = new VectorContext(device);
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const floor = createVisualFloor(device, { tier: 'med', reducedMotion });
    function resize() {
        const cssWidth = Math.max(1, Math.floor(app.clientWidth));
        const cssHeight = Math.max(1, Math.floor(app.clientHeight));
        const { width, height } = floor.resize(cssWidth, cssHeight, window.devicePixelRatio || 1);
        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
        }
    }
    resize();
    addEventListener('resize', resize);

    // The bouncing box is the template actor: it owns its JuiceActor, so
    // landing squash and tap hitstop freeze only this object.
    const boxJuice = new JuiceActor({ breathing: 0.02 });
    const boxPose = { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, phase: 0 };
    const boxOut = {};
    let hit = 0;
    let boxCenterX = 0;
    let boxCenterY = 0;
    // Tapping or clicking is the template hit: object-local hitstop and
    // flash, sparks inside the linear target (so they bloom), display-only
    // shake and zoom punch, and a brief chromatic aberration raise.
    function showHit() {
        hit = 1;
        boxJuice.triggerHit({ hitstopMs: 90, flashMs: 120, squash: 0.3 });
        floor.particles.spawn('hitSpark', boxCenterX, boxCenterY, {
            size: [2.5 * floor.preset.dpr, 4 * floor.preset.dpr],
        });
        floor.feel.addTrauma(0.45);
        floor.feel.punch(0.05);
    }
    const online = new OnlinePlay();
    canvas.addEventListener('pointerdown', () => {
        showHit();
        online.tap();
    });

    let elapsedMs = 0;
    let last = performance.now();
    let bounceCycle = 0;
    let firstFrame = true;
    let paused = false;
    let raf = 0;
    function frame(now) {
        if (paused) return;
        raf = requestAnimationFrame(frame);
        const dtMs = Math.max(0, Math.min(50, now - last));
        last = now;
        elapsedMs += dtMs;
        if (device.state !== 'ready') return;
        const { width, height } = floor;
        const t = elapsedMs / 1000;
        if (!context.beginFrame({ width, height, clearColor: [0, 0, 0, 1] })) return;
        const transform = floor.beginScene(dtMs, [0.08, 0.18, 0.35, 1]);
        context.setTransform(...transform);
        const groundY = height * 0.68;
        context.fillStyle = [0.05, 0.25, 0.08, 1];
        context.fillRect(0, groundY, width, height - groundY);
        context.fillStyle = [1, 0.8, 0.4, 1];
        context.beginPath();
        context.arc(
            width * 0.72,
            height * 0.3 + Math.sin(t * 1.4) * height * 0.02,
            Math.min(width, height) * 0.11,
            0,
            Math.PI * 2,
        );
        context.fill();
        context.flush('scene');

        const box = Math.min(width, height) * 0.16;
        const bounce = Math.abs(Math.sin(t * 2.2)) * height * 0.06;
        boxCenterX = width * 0.18 + box / 2;
        boxCenterY = groundY - bounce - box / 2;
        // Landing: the bounce cycle rolls over at ground contact. Squash
        // and dust fire once per landing, not per frame.
        const cycle = Math.floor((t * 2.2) / Math.PI);
        if (cycle !== bounceCycle) {
            bounceCycle = cycle;
            boxJuice.triggerSquash(0.35);
            floor.particles.spawn('landingDust', boxCenterX, groundY, {
                size: [7 * floor.preset.dpr, 14 * floor.preset.dpr],
                sizeEnd: [16 * floor.preset.dpr, 26 * floor.preset.dpr],
            });
        }
        // Contact shadow in the floor pass: ground first, shadow, then actor.
        floor.shadows.begin();
        floor.shadows.addActor({ x: boxCenterX, y: groundY, height: bounce, radius: box * 0.55 });
        floor.drawShadows();

        boxPose.x = boxCenterX;
        boxPose.y = groundY - bounce;
        boxPose.phase = t;
        boxJuice.update(dtMs, boxPose, boxOut);
        context.save();
        context.translate(boxOut.x, boxOut.y);
        context.rotate(boxOut.rotation);
        context.scale(boxOut.scaleX, boxOut.scaleY);
        context.whiteFlash = boxJuice.whiteFlash;
        context.fillStyle = [0.5, 0.08, 0.08, 1];
        context.fillRect(-box / 2, -box, box, box);
        context.restore();
        context.flush('scene');
        context.resetTransform();

        floor.drawParticles();
        hit = Math.max(0, hit - dtMs / 280);
        floor.endScene({ chromaticAberration: hit * 8 });
        context.endFrame();
        if (firstFrame) {
            firstFrame = false;
            if (demo) {
                // The unified showcase ready flag, set once the first real frame
                // of the demonstration is playing.
                document.documentElement.dataset.showcaseReady = '1';
            }
        }
    }
    raf = requestAnimationFrame(frame);
    // A preloaded showcase demo behind a closed panel must not keep
    // rendering. The host signals pause/resume; outside a showcase the
    // flag is never set, so binding is harmless on a direct visit.
    bindShowcasePause({
        pause() {
            paused = true;
            cancelAnimationFrame(raf);
        },
        resume() {
            if (!paused) return;
            paused = false;
            last = performance.now();
            raf = requestAnimationFrame(frame);
        },
    });
    if (!demo) {
        // TODO(신규 게임): 본편 시작은 이 지점부터 한다. 준비 단계에서 저장·매칭을 시작하지 않는다.
        if (!connection?.party) {
            await online.mount(app, launchURL, showHit);
            connection?.signal.addEventListener('abort', () => online.dispose(), { once: true });
        }
        connection?.ready();
    }
}
