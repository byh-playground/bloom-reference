import { BlobShadowBatch } from '@gamekit/blob-shadow';
import { CameraFeel } from '@gamekit/camera-feel';
import { ParticleSystem } from '@gamekit/particles';
import { PostProcess2D, resolveVisualFloorPreset } from '@gamekit/rendering';

// Visual floor wiring: the canonical form every new game starts from.
// This file is copied as-is; the scene in main.js is what a game replaces.
// It owns the tier preset, the linear post-process target, the particle and
// blob-shadow budgets, and the display-only camera feel, so the defaults
// (med preset, bloom, dust/sparks, contact shadow, shake) are on before any
// game code exists. Per-actor JuiceActor state stays game-owned: there is
// no central registry, each actor carries its own.
//
// Boundaries kept here:
// - Scene colors are linear; PostProcess2D resolve tone-maps and encodes
//   to sRGB. Particles and shadows draw inside the linear target, so bright
//   sparks cross the bloom threshold and shadows take the same grading.
// - Shake is display-only: the offset is composed onto the final transform
//   and the particle/shadow view, never into input coordinates, so tap
//   judgement does not move while the screen shakes.
// - paperTexture stays at the preset value 0. The paper overlay is an
//   opt-in finish a game enables deliberately, not a default look.
const IDENTITY = [1, 0, 0, 1, 0, 0];

export function createVisualFloor(device, { tier = 'med', reducedMotion = false } = {}) {
    // Platform signals are read by the game and passed in; modules stay
    // DOM-free. Reduced motion starts with shake disabled.
    const feel = new CameraFeel({ seed: 7, enabled: !reducedMotion });
    const feelOut = {};
    const transform = new Array(6);
    const view = new Float32Array(9);
    let preset = null;
    let post = null;
    let particles = null;
    let shadows = null;
    let width = 0;
    let height = 0;

    return {
        feel,
        get preset() {
            return preset;
        },
        get width() {
            return width;
        },
        get height() {
            return height;
        },
        get particles() {
            return particles;
        },
        get shadows() {
            return shadows;
        },
        // Re-resolve the tier for the new CSS size and rebuild the post
        // target. Particle/shadow budgets are fixed at construction, so
        // those systems are recreated only when the tier budget actually
        // changes (for example a resize crossing the high-tier cap);
        // otherwise live particles survive the resize.
        resize(cssWidth, cssHeight, devicePixelRatio) {
            preset = resolveVisualFloorPreset(device, {
                tier,
                width: cssWidth,
                height: cssHeight,
                devicePixelRatio,
            });
            const nextWidth = Math.round(cssWidth * preset.dpr);
            const nextHeight = Math.round(cssHeight * preset.dpr);
            if (nextWidth === width && nextHeight === height && post) {
                return { width, height, preset };
            }
            width = nextWidth;
            height = nextHeight;
            post?.dispose();
            post = new PostProcess2D(device, { width, height, hdr: preset.hdr, bloomScale: preset.bloomScale });
            if (!particles || particles.stats.capacity !== preset.particleLimit) {
                particles?.dispose();
                particles = new ParticleSystem(device, { preset });
            }
            if (!shadows || shadows.stats.capacity !== preset.shadowLimit) {
                shadows?.dispose();
                shadows = new BlobShadowBatch(device, { preset });
            }
            return { width, height, preset };
        },
        // Advance presentation time, bind the linear target, and return the
        // display transform for the scene draw. Call inside the frame,
        // after the context beginFrame.
        beginScene(dtMs, clearColor) {
            feel.update(dtMs, feelOut);
            particles.update(dtMs);
            device.bindRenderTarget(post.target);
            device.clear({ color: clearColor });
            const centerX = width / preset.dpr / 2;
            const centerY = height / preset.dpr / 2;
            feel.displayTransformInto(IDENTITY, transform, {
                centerX,
                centerY,
                pixelRatio: preset.dpr,
                feelOut,
            });
            feel.displayScreenViewInto(width, height, view, { pixelRatio: preset.dpr, feelOut });
            return transform;
        },
        // Floor pass: after the ground, before actors, in one batch.
        drawShadows() {
            shadows.draw(view);
        },
        // After actors, still inside the linear target so sparks bloom.
        drawParticles() {
            particles.draw(view);
        },
        // Resolve to the screen. Per-hit parameters (chromaticAberration)
        // are passed as overrides for that frame only.
        endScene(overrides = {}) {
            device.unbindRenderTarget(post.target);
            post.resolve({ ...preset, ...overrides });
        },
    };
}
