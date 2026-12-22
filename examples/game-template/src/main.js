import { PostProcess2D, VectorContext, WebGLDevice, resolvePostProcessPreset } from '@gamekit/rendering';
import { VERSION } from './version.js';

// The community entry module. It is evaluated only when the hall activates
// a game action, when the showcase demo document loads, or standalone.
// The demo (?showcaseDemo=1, also #/showcase for the catalog address) is an
// isolated scene: it never opens saves, matchmaking or the main session.
//
// Visual floor: the scene renders into a linear target and PostProcess2D
// resolves it with the med quality preset (HDR + bloom + filmic + vignette,
// DPR capped at 2; low fallback on devices without HDR targets). Scene
// colors below are linear values, not sRGB picks — the resolve encodes to
// sRGB, so a saturated look needs darker linear numbers than intuition says.
export async function startGame(connection) {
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
    let preset = null;
    let post = null;
    let width = 0;
    let height = 0;
    function resize() {
        const cssWidth = Math.max(1, Math.floor(app.clientWidth));
        const cssHeight = Math.max(1, Math.floor(app.clientHeight));
        preset = resolvePostProcessPreset(device, {
            tier: 'med',
            width: cssWidth,
            height: cssHeight,
            devicePixelRatio: window.devicePixelRatio || 1,
        });
        width = Math.round(cssWidth * preset.dpr);
        height = Math.round(cssHeight * preset.dpr);
        if (canvas.width === width && canvas.height === height && post) return;
        canvas.width = width;
        canvas.height = height;
        post?.dispose();
        post = new PostProcess2D(device, { width, height, hdr: preset.hdr, bloomScale: preset.bloomScale });
    }
    resize();
    addEventListener('resize', resize);

    // Tapping or clicking briefly raises chromatic aberration, the same
    // per-hit parameter a real game drives from its hit feedback.
    let hit = 0;
    canvas.addEventListener('pointerdown', () => {
        hit = 1;
    });

    const started = performance.now();
    let firstFrame = true;
    function frame(now) {
        requestAnimationFrame(frame);
        if (!post || device.state !== 'ready') return;
        const t = (now - started) / 1000;
        if (!context.beginFrame({ width, height, clearColor: [0, 0, 0, 1] })) return;
        device.bindRenderTarget(post.target);
        device.clear({ color: [0.08, 0.18, 0.35, 1] });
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
        context.fillStyle = [0.5, 0.08, 0.08, 1];
        const box = Math.min(width, height) * 0.16;
        context.fillRect(width * 0.18, groundY - box - Math.abs(Math.sin(t * 2.2)) * height * 0.06, box, box);
        context.flush('scene');
        device.unbindRenderTarget(post.target);
        hit = Math.max(0, hit - 0.06);
        post.resolve({ ...preset, chromaticAberration: hit * 8 });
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
    requestAnimationFrame(frame);
    if (!demo) {
        // TODO(신규 게임): 본편 시작은 이 지점부터 한다. 준비 단계에서 저장·매칭을 시작하지 않는다.
        connection?.ready();
    }
}
