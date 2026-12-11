import * as T from './vendor/three.module.js';
import { createLoop } from './vendor/simloop.js';
import { PartList } from './vendor/three-kit.js';
import { createDOMInput } from './vendor/input.js';
import { petalArt } from './art/petal-art.js';
import { battleArt } from './art/battle-art.js';

const $ = (id) => document.getElementById(id);
const canvas = $('world');
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const worldmsg = $('worldmsg');
let renderer;
try {
    renderer = new T.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'low-power',
    });
} catch {
    worldmsg.textContent =
        '이 브라우저에서 WebGL을 사용할 수 없어. Chrome이나 Safari에서 다시 열어 봐.';
    worldmsg.hidden = false;
    for (const button of document.querySelectorAll('button, input, select')) button.disabled = true;
    throw new Error('WebGL unavailable');
}
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.outputColorSpace = T.SRGBColorSpace;
const stage = $('stage');
const depthAware = renderer.capabilities.isWebGL2 || renderer.extensions.has('WEBGL_depth_texture');
function lowResolutionTarget() {
    const target = new T.WebGLRenderTarget(2, 2, {
        minFilter: T.NearestFilter,
        magFilter: T.NearestFilter,
        generateMipmaps: false,
    });
    if (depthAware) {
        target.depthTexture = new T.DepthTexture(2, 2, T.UnsignedIntType);
        target.depthTexture.minFilter = target.depthTexture.magFilter = T.NearestFilter;
    }
    return target;
}
const pixelTarget = lowResolutionTarget(),
    actorTarget = lowResolutionTarget();
const composite = new T.Scene();
const pixelGrid = {
    size: { value: new T.Vector2(2, 2) },
    inset: { value: new T.Vector2() },
    zoom: { value: 1 },
};
const actorLayer = {
    actorImage: { value: actorTarget.texture },
    actorDepth: { value: actorTarget.depthTexture ?? actorTarget.texture },
    worldDepth: { value: pixelTarget.depthTexture ?? pixelTarget.texture },
    depthAware: { value: depthAware },
    floorDepthEpsilon: { value: 0.002 },
    actorOffset: { value: new T.Vector3() },
    actorBounds: { value: new T.Vector4() },
};
const present = new T.RawShaderMaterial({
    uniforms: { image: { value: pixelTarget.texture }, ...pixelGrid, ...actorLayer },
    depthTest: false,
    depthWrite: false,
    vertexShader:
        'precision highp float; attribute vec3 position; void main(){gl_Position=vec4(position,1.);}',
    fragmentShader: `
    precision highp float;
    uniform sampler2D image, actorImage, actorDepth, worldDepth;
    uniform vec2 size, inset;
    uniform float zoom;
    uniform bool depthAware;
    uniform float floorDepthEpsilon;
    uniform vec3 actorOffset;
    uniform vec4 actorBounds;
    vec4 actor(vec2 cell,float worldZ){
      vec2 uv=(cell+0.5)/size;
      vec4 c=texture2D(actorImage,uv);
      // A shifted flat shadow can be compared against the adjacent ground texel.
      // Allow that ground slope only for the translucent shadow, not the opaque sheep.
      float epsilon=c.a<.95?floorDepthEpsilon:.00004;
      if(depthAware && c.a>0. && texture2D(actorDepth,uv).r+actorOffset.z>worldZ+epsilon) return vec4(0.);
      return c;
    }
    void main(){
      vec2 p=(gl_FragCoord.xy+inset)/zoom;
      vec2 worldUV=(floor(p)+.5)/size;
      vec3 c=texture2D(image,worldUV).rgb;
      vec2 q=p-actorOffset.xy;
      if(all(greaterThanEqual(q,actorBounds.xy))&&all(lessThan(q,actorBounds.zw))){
        // Integrate only the footprint of one output pixel. The inside of each texel stays crisp.
        float halfPixel=.5/zoom;
        vec2 cell=floor(q-halfPixel);
        vec2 f=clamp((q+halfPixel-cell-1.)*zoom,0.,1.);
        float z=depthAware?texture2D(worldDepth,worldUV).r:1.;
        vec4 sum=actor(cell,z)*(1.-f.x)*(1.-f.y);
        if(f.x>0.) sum+=actor(cell+vec2(1.,0.),z)*f.x*(1.-f.y);
        if(f.y>0.) sum+=actor(cell+vec2(0.,1.),z)*(1.-f.x)*f.y;
        if(f.x>0.&&f.y>0.) sum+=actor(cell+vec2(1.),z)*f.x*f.y;
        c=c*(1.-sum.a)+sum.rgb;
      }
      gl_FragColor=vec4(mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(vec3(.0031308),c)),1.);
    }`,
});
composite.add(new T.Mesh(new T.PlaneGeometry(2, 2), present));
const orthoQuad = new T.Camera();

function random(seed) {
    return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function addParts(parent, fn, cast = true) {
    const p = new PartList(T);
    fn(p);
    const mesh = new T.Mesh(p.build(), new T.MeshLambertMaterial({ vertexColors: true }));
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
}
function plane(parent, w, h, color, x, y, z, { opacity = 1, add = false, texture = null } = {}) {
    const mesh = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({
            color,
            map: texture,
            transparent: opacity < 1 || !!texture || add,
            opacity,
            depthWrite: !add && opacity === 1 && !texture,
            blending: add ? T.AdditiveBlending : T.NormalBlending,
            polygonOffset: true,
            polygonOffsetFactor: -1,
        }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
}
function lighting(scene, sky, ground, ambient, intensity, xyz, range) {
    const hemi = new T.HemisphereLight(sky, ground, ambient);
    scene.add(hemi);
    const sun = new T.DirectionalLight(0xffffff, intensity);
    sun.position.set(...xyz);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, {
        left: -range,
        right: range,
        top: range,
        bottom: -range,
        near: 0.1,
        far: 80,
    });
    sun.shadow.normalBias = 0.035;
    sun.shadow.bias = -0.00025;
    scene.add(sun);
    return { hemi, sun };
}
function tiles(scene, w, h, palette, seed, scale = 1, y = 0) {
    const rng = random(seed);
    return addParts(
        scene,
        (p) => {
            for (let z = -h / 2; z < h / 2; z++)
                for (let x = -w / 2; x < w / 2; x++)
                    p.box(
                        scale,
                        0.15,
                        scale,
                        palette[Math.floor(rng() * palette.length)],
                        (x + 0.5) * scale,
                        y - 0.075,
                        (z + 0.5) * scale,
                    );
        },
        false,
    );
}
function glowTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, '#ffffffdc');
    grad.addColorStop(0.27, '#ffffff78');
    grad.addColorStop(1, '#ffffff00');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(c);
}
const glow = glowTexture();
// Aseprite pixels are the source of color and alpha. Lighting and depth remain in Three.
function decodeBattleArt(name) {
    const { width, height, palette, runs } = battleArt[name];
    const colors = Uint8Array.from(palette.match(/../g), (byte) => Number.parseInt(byte, 16));
    const pixels = new Uint8Array(width * height * 4);
    let offset = 0;
    for (let i = 0; i < runs.length; i += 6) {
        const count = Number.parseInt(runs.slice(i, i + 4), 16);
        const id = Number.parseInt(runs.slice(i + 4, i + 6), 16);
        const rgba = colors.subarray(id * 4, id * 4 + 4);
        for (let n = 0; n < count; n++, offset += 4) pixels.set(rgba, offset);
    }
    if (offset !== pixels.length) throw new Error('Invalid pixel art: ' + name);
    const map = new T.DataTexture(pixels, width, height, T.RGBAFormat);
    map.colorSpace = T.SRGBColorSpace;
    map.magFilter = map.minFilter = T.NearestFilter;
    map.generateMipmaps = false;
    map.needsUpdate = true;
    renderer.initTexture(map);
    return map;
}
const battleMaps = Object.fromEntries(Object.keys(battleArt).map((k) => [k, decodeBattleArt(k)]));
function pixelSprite(name, width, height, anchorX, anchorY) {
    const sprite = new T.Sprite(
        new T.SpriteMaterial({ map: battleMaps[name], alphaTest: 0.5, depthWrite: true }),
    );
    sprite.scale.set(width, height, 1);
    sprite.center.set(anchorX, anchorY);
    return sprite;
}
const battle = new T.Scene();
battle.background = battleMaps.duskSky;
battle.fog = new T.FogExp2('#a18a98', 0.034);
const bcam = new T.PerspectiveCamera(38, 1, 0.1, 100);
const bLight = lighting(battle, 0xffe3d4, 0x5b6283, 1.47, 1.65, [-7, 7, 3], 13);
bLight.sun.color.set('#ffd0a2');
const trail = new T.Mesh(
    new T.PlaneGeometry(24, 20),
    new T.MeshLambertMaterial({ map: battleMaps.trail }),
);
trail.rotation.x = -Math.PI / 2;
trail.receiveShadow = true;
battle.add(trail);

function populateCourtyard() {
    const rng = random(74);
    const groups = new Map();
    const place = (kind, x, z, w, h, tint = 0xffffff) => {
        if (!groups.has(kind)) groups.set(kind, []);
        groups.get(kind).push({ x, z, w, h, tint });
    };
    for (let i = 0; i < 170; i++) {
        const x = (rng() - 0.5) * 21,
            z = (rng() - 0.5) * 14;
        if (Math.abs(z) < 1.55 || (Math.abs(x) < 4.8 && Math.abs(z) < 2.5)) continue;
        const h = 0.14 + rng() * 0.27;
        place(
            i % 11 === 0 ? 'herb' : 'grass',
            x,
            z,
            h * 0.95,
            h,
            i % 3 === 0 ? 0xc6ceb5 : 0xffffff,
        );
    }
    for (let i = 0; i < 38; i++) {
        const x = (rng() - 0.5) * 30,
            z = -6.7 - rng() * 3.5,
            h = 0.7 + rng() * 1.6;
        place(i % 2 === 0 ? 'pineB' : 'pineA', x, z, h * (0.73 + rng() * 0.2), h, 0xd4ced7);
    }
    for (const [i, [x, z, h]] of [
        [-5.5, -3.9, 3.2],
        [5.2, -4.4, 3.0],
        [-7.2, -2.2, 4.2],
        [7.1, -2.6, 3.7],
    ].entries())
        place(i % 2 === 0 ? 'pineA' : 'pineB', x, z, h * 0.83, h);
    for (let x = -8.3; x <= 9.1; x += 1.67) place('fence', x, -3.25, 1.69, 0.96);
    for (const [x, z] of [
        [-3.95, -2.18],
        [3.72, -2.37],
    ]) {
        place('lantern', x, z, 0.58, 1.03);
        const torch = new T.PointLight(0xff9e58, 10, 4, 2);
        torch.position.set(x, 0.98, z);
        battle.add(torch);
        plane(battle, 2.7, 2.7, 0xf78046, x, 0.013, z, { opacity: 0.27, texture: glow, add: true });
    }
    for (let i = 0; i < 69; i++) {
        const x = (rng() - 0.5) * 16,
            z = (rng() - 0.5) * 4.2;
        const width = (i % 9 === 0 ? 0.2 : 0.08) + rng() * 0.17;
        place('rock', x, z, width, width * 0.43, i % 3 === 0 ? 0xaba7b3 : 0xe2d1bf);
    }
    for (const [x, z] of [
        [-4.7, 2.45],
        [4.1, 2.63],
        [-5, -1.9],
        [5.3, -2],
    ]) {
        for (let i = 0; i < 4; i++) {
            const w = 0.38 + i * 0.13;
            place(
                'rock',
                x + (rng() - 0.5) * 1.13,
                z + (rng() - 0.5) * 0.53,
                w,
                w * 0.56,
                0xd3c8b8,
            );
        }
    }
    // One batch per atlas cell/material, rather than a render submission per rock or leaf.
    const unit = new T.PlaneGeometry(1, 1).translate(0, 0.5, 0);
    const transform = new T.Object3D(),
        tint = new T.Color();
    for (const [kind, items] of groups) {
        const mat = new T.MeshLambertMaterial({
            map: battleMaps[kind],
            alphaTest: 0.5,
            side: T.DoubleSide,
        });
        const mesh = new T.InstancedMesh(unit, mat, items.length);
        mesh.castShadow = kind !== 'grass' && kind !== 'herb' && kind !== 'rock';
        mesh.receiveShadow = true;
        items.forEach((item, i) => {
            transform.position.set(item.x, 0.014, item.z);
            transform.scale.set(item.w, item.h, 1);
            transform.updateMatrix();
            mesh.setMatrixAt(i, transform.matrix);
            mesh.setColorAt(i, tint.setHex(item.tint));
        });
        mesh.computeBoundingSphere();
        battle.add(mesh);
    }
}
populateCourtyard();
// Square world texels; transparent side margins keep the actor silhouettes compact.
const actorSize = 2.2;
const hero = pixelSprite('hero', actorSize, actorSize, 0.5, 0.025);
const dummy = pixelSprite('target', actorSize, actorSize, 0.5, 0.025);
const blade = pixelSprite('sword', 0.45, 1.09, 0.54, 0.2);
battle.add(blade);
hero.position.set(-1.85, 0.035, 0.53);
dummy.position.set(1.18, 0.035, -0.05);
battle.add(hero, dummy);
const heroX = hero.position.x,
    dummyX = dummy.position.x;
plane(battle, 1.65, 0.86, 0x0d1115, heroX, 0.025, 0.54, { opacity: 0.68, texture: glow });
plane(battle, 1.5, 0.9, 0x0e1018, dummyX, 0.025, -0.04, { opacity: 0.76, texture: glow });
const flash = new T.PointLight(0xff52ae, 0, 5, 2);
flash.position.set(dummyX, 0.65, -0.05);
battle.add(flash);
const ring = plane(battle, 6.8, 5.0, 0xff4eaa, dummyX, 0.034, -0.05, {
    opacity: 0,
    texture: glow,
    add: true,
});
function paintedFx(name, width, height, centerX, centerY) {
    const geometry = new T.PlaneGeometry(width, height).translate(centerX, centerY, 0);
    return new T.Mesh(
        geometry,
        new T.MeshBasicMaterial({
            map: battleMaps[name],
            opacity: 0,
            transparent: true,
            alphaTest: 1 / 255,
            depthWrite: false,
            side: T.DoubleSide,
        }),
    );
}
const drawShadow = plane(battle, 2.8, 1.75, 0x261329, heroX, 0.036, 0.45, {
    opacity: 0,
    texture: glow,
});
const sweep = paintedFx('slash', 2.22, 1.14, 0.34, 0.05);
const wave = paintedFx('wave', 2.68, 1.99, 0.74, 0.69);
battle.add(sweep, wave);
// Place front VFX as world-space planes ahead of the target cutout.
// Keep depth testing on so closer geometry can still occlude them.
const battleDepthNormal = new T.Vector3();
let flowerActorDepth = 0;
function keepPetalInFront(mesh, lead) {
    // Advance along the camera ray and compensate scale. The authored screen
    // path stays the same while the petal clears both actor cutouts in depth.
    const cameraDepth = bcam.position.dot(battleDepthNormal);
    const original = cameraDepth - mesh.position.dot(battleDepthNormal);
    const limit = cameraDepth - flowerActorDepth - lead;
    if (original <= limit) return;
    const scale = limit / original;
    mesh.position.sub(bcam.position).multiplyScalar(scale).add(bcam.position);
    mesh.scale.multiplyScalar(scale);
}
function placeFrontEffect(mesh, x, y, z, lead, roll = 0) {
    battleDepthNormal.set(0, 0, 1).applyQuaternion(bcam.quaternion);
    mesh.position.set(x, y, z);
    const offset =
        lead - (mesh.position.dot(battleDepthNormal) - dummy.position.dot(battleDepthNormal));
    mesh.position.addScaledVector(battleDepthNormal, offset);
    mesh.quaternion.copy(bcam.quaternion);
    mesh.rotateZ(roll);
}

const blossomMark = plane(battle, 1.72, 1.72, 0xffffff, dummyX, 0.043, -0.05, {
    texture: battleMaps.sigil,
    opacity: 0,
});
const contact = [];
for (let i = 0; i < 5; i++) {
    const gem = paintedFx('spark', 1, 1, 0, 0);
    gem.rotation.z = (i * Math.PI) / 5;
    contact.push(gem);
    battle.add(gem);
}
function petalTexture({ width, height, rgba }) {
    const pixels = Uint8Array.from(rgba.match(/../g), (hex) => Number.parseInt(hex, 16));
    const tex = new T.DataTexture(pixels, width, height, T.RGBAFormat);
    tex.colorSpace = T.SRGBColorSpace;
    tex.magFilter = tex.minFilter = T.NearestFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    renderer.initTexture(tex);
    return tex;
}
const petalTextures = petalArt.map(petalTexture);
function petalMaterial(map) {
    return new T.MeshBasicMaterial({
        map,
        transparent: true,
        alphaTest: 1 / 255,
        depthWrite: false,
        side: T.DoubleSide,
    });
}
// The raster replaces the leaf surface only. Keep the authored world pivot
// (root at y = 0 for the five petals, center for airborne scatter).
const haloGeom = new T.PlaneGeometry(0.92, 1.2).translate(0, 0.6, 0);
const petalsHalo = Array.from({ length: 5 }, (_, i) => {
    const mesh = new T.Mesh(haloGeom, petalMaterial(petalTextures[i % 3]));
    mesh.visible = false;
    battle.add(mesh);
    return mesh;
});
const petalGeom = new T.PlaneGeometry(0.98, 1.22).translate(0, -0.04, 0);
const dropGeom = new T.PlaneGeometry(0.52, 1);
const petals = [];
const fxrng = random(97);
for (let i = 0; i < 64; i++) {
    const dropMaterial = new T.MeshBasicMaterial({
        color: 0xffffff,
        map: battleMaps.droplet,
        alphaTest: 1 / 255,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
    });
    const flowerMaterial = petalMaterial(petalTextures[3 + (i % 3)]);
    const mesh = new T.Mesh(petalGeom, flowerMaterial);
    mesh.visible = false;
    battle.add(mesh);
    petals.push({
        mesh,
        flowerMaterial,
        dropMaterial,
        u: fxrng(),
        v: fxrng(),
        w: fxrng(),
        k: fxrng(),
    });
}
const farm = new T.Scene();
farm.background = new T.Color('#556246');
farm.fog = new T.Fog('#556246', 20, 43);
const fcam = new T.OrthographicCamera(-9, 9, 6, -6, 0.1, 55);
fcam.position.set(5.3, 14.3, 13.6);
fcam.lookAt(0, 0, 0);
const fl = lighting(farm, 0xfff1c3, 0x727f52, 1.12, 2.03, [-9, 10, -5], 12);
tiles(
    farm,
    32,
    32,
    ['#677c47', '#72894d', '#74844a', '#7c8d50', '#6b7f4a', '#77874b', '#70834b'],
    51,
);
const blocks = [
    { x: -2.8, z: -2.8, r: 0.56 },
    { x: 3.1, z: -3.1, r: 0.52 },
    { x: -4.2, z: 2.7, r: 0.51 },
    { x: 4.3, z: 1.9, r: 0.58 },
];
addParts(farm, (p) => {
    const rng = random(8);
    for (const { x, z } of blocks) {
        p.cylinder(0.25, 1.72, '#5c4941', x, 0.86, z, { top: 0.16 });
        p.add(
            p.geometry('rock', () => new T.IcosahedronGeometry(1, 0)),
            '#466848',
            { position: [x - 0.22, 2.43, z], scale: [1.21, 1.51, 1.11] },
        );
        p.add(
            p.geometry('rock', () => new T.IcosahedronGeometry(1, 0)),
            '#678b54',
            { position: [x + 0.46, 2.02, z + 0.27], scale: [0.86, 0.84, 0.91] },
        );
    }
    for (let k = -6; k <= 6; k++) {
        for (const z of [-4.5, 4.5]) {
            if (z > 0 && Math.abs(k) < 2) continue;
            const x = k * 0.94;
            p.box(0.13, 0.72, 0.16, '#83714e', x, 0.36, z);
            if (k < 6 && !(z > 0 && k === -2))
                for (const y of [0.25, 0.5]) p.box(0.9, 0.083, 0.085, '#b29a63', x + 0.47, y, z);
        }
    }
    for (const x of [-5.66, 5.66])
        for (let k = -4; k <= 4; k++) {
            p.box(0.14, 0.74, 0.15, '#83714e', x, 0.37, k);
            if (k < 4)
                for (const y of [0.25, 0.49]) p.box(0.085, 0.09, 0.94, '#aa935e', x, y, k + 0.5);
        }
    for (let i = 0; i < 88; i++) {
        const x = (rng() - 0.5) * 12,
            z = (rng() - 0.5) * 9;
        if (i % 4 === 0) {
            const h = 0.07 + rng() * 0.12;
            p.box(0.1, h, 0.07, '#a5ab64', x, h * 0.5, z, { rotation: [0, 0, 0.29] });
            p.box(0.08, 0.07, 0.08, i % 8 ? '#d6c37d' : '#c8adbe', x, h, z);
        } else
            p.box(0.2, 0.024, 0.14, i % 2 ? '#607644' : '#809254', x, 0.008, z, {
                rotation: [0, rng() * 3, 0],
            });
    }
});
function sheep(x, z, controlled = false) {
    const group = new T.Group();
    group.position.set(x, 0, z);
    farm.add(group);
    addParts(group, (p) => {
        p.box(0.69, 0.53, 0.8, '#f4e5bc', 0, 0.49, 0);
        p.box(0.57, 0.47, 0.73, '#f9edcc', 0, 0.61, -0.025);
        p.box(0.42, 0.42, 0.44, '#685c57', 0, 0.53, 0.49);
        p.box(0.38, 0.19, 0.36, '#e4d8b4', 0, 0.77, 0.48);
        p.box(0.15, 0.105, 0.23, '#7d6960', -0.25, 0.65, 0.5, { rotation: [0, 0, 0.3] });
        p.box(0.15, 0.105, 0.23, '#7d6960', 0.25, 0.65, 0.5, { rotation: [0, 0, -0.3] });
        for (const x of [-0.145, 0.145]) p.box(0.056, 0.062, 0.027, '#241d27', x, 0.56, 0.718);
        if (!controlled)
            for (const x of [-0.23, 0.23])
                for (const z of [-0.26, 0.25]) p.box(0.105, 0.3, 0.11, '#57494b', x, 0.15, z);
        p.box(0.19, 0.22, 0.2, '#e9d8b1', 0, 0.46, -0.44);
    });
    return group;
}
const lamb = sheep(-2.8, 1.0, true),
    other1 = sheep(1.2, 2.45),
    other2 = sheep(-0.4, -2);
other1.rotation.y = -1.3;
other2.rotation.y = 0.9;
// World simulation stays continuous; the pixel pass only quantizes the visual anchor.
const lambSim = { x: lamb.position.x, z: lamb.position.z, yaw: 0, gait: 0, stride: 0 };
const lambPrevious = { ...lambSim };
const lambMesh = lamb.children[0];
const hoofShape = new T.BoxGeometry(0.105, 0.3, 0.11);
const hoofMaterial = new T.MeshLambertMaterial({ color: '#57494b', fog: false });
const lambLegs = [];
for (const x of [-0.23, 0.23])
    for (const z of [-0.26, 0.25]) {
        const pivot = new T.Group(),
            hoof = new T.Mesh(hoofShape, hoofMaterial);
        pivot.position.set(x, 0.3, z);
        hoof.position.y = -0.15;
        pivot.add(hoof);
        lamb.add(pivot);
        lambLegs.push({ pivot, hoof, sign: x * z > 0 ? 1 : -1 });
    }
function poseLambLegs(wave) {
    for (const { pivot, sign } of lambLegs) pivot.rotation.x = 0.51 * wave * sign;
}
let pixelGait = 0;
const ACTOR_LAYER = 1;
lamb.traverse((object) => object.layers.set(ACTOR_LAYER));
lambMesh.material.fog = false;
fl.hemi.layers.enable(ACTOR_LAYER);
fl.sun.layers.enable(ACTOR_LAYER);
const shadowMaterial = new T.MeshBasicMaterial({
    color: 0x161d21,
    transparent: true,
    opacity: 0.35,
    depthWrite: true,
    fog: false,
    side: T.DoubleSide,
});
const lambShadow = new T.Mesh(new T.BufferGeometry(), shadowMaterial);
lambShadow.visible = false;
lambShadow.layers.set(ACTOR_LAYER);
farm.add(lambShadow);
const facingStep = Math.PI / 4;
let pixelYaw = 0;
let farmShadowDirty = true,
    actorDirty = true;
let poseTick = -1,
    poseAlpha = 0;
function convexHull(points) {
    points.sort((a, b) => a.x - b.x || a.y - b.y);
    const half = (seq) => {
        const hull = [];
        for (const point of seq) {
            while (hull.length > 1) {
                const a = hull[hull.length - 2],
                    b = hull[hull.length - 1];
                if ((b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x) > 0) break;
                hull.pop();
            }
            hull.push(point);
        }
        return hull.slice(0, -1);
    };
    return half(points).concat(half(points.reverse()));
}
let shadowYaw = NaN,
    shadowAtNight = null;
function updatePixelShadow() {
    if (shadowYaw === pixelYaw && shadowAtNight === nighttime) return;
    shadowYaw = pixelYaw;
    shadowAtNight = nighttime;
    // Project the silhouette once per facing/light change, not through a second moving shadow grid.
    const points = [],
        v = new T.Vector3(),
        pos = lambMesh.geometry.getAttribute('position');
    const axis = new T.Vector3(0, 1, 0),
        sun = fl.sun.position;
    for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyAxisAngle(axis, pixelYaw);
        points.push(new T.Vector2(v.x - (v.y * sun.x) / sun.y, -v.z + (v.y * sun.z) / sun.y));
    }
    // Keep the broad shadow planted as the little hoof shapes alternate.
    for (const { pivot } of lambLegs)
        for (const dx of [-0.0525, 0.0525])
            for (const dz of [-0.055, 0.055]) {
                v.set(pivot.position.x + dx, 0, pivot.position.z + dz).applyAxisAngle(
                    axis,
                    pixelYaw,
                );
                points.push(new T.Vector2(v.x, -v.z));
            }
    const hull = convexHull(points);
    lambShadow.geometry.dispose();
    lambShadow.geometry = new T.ShapeGeometry(new T.Shape(hull));
    lambShadow.rotation.x = -Math.PI / 2;
    shadowMaterial.color.set(nighttime ? '#101836' : '#283421');
    shadowMaterial.opacity = nighttime ? 0.32 : 0.4;
}
const actorAnchor = new T.Vector3(),
    actorProject = new T.Vector3(),
    snapDelta = new T.Vector3(),
    viewRay = new T.Vector3();
const actorClear = new T.Color();
function updateFacing() {
    const angle = lambSim.yaw - pixelYaw;
    if (Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle))) <= facingStep * 0.66) return;
    pixelYaw = Math.round(lambSim.yaw / facingStep) * facingStep;
    actorDirty = true;
}
function renderActorLayer() {
    // Bake the model once at a fixed phase. Translation never re-rasterizes its contour.
    const a = actorProject.set(0, 0, 0).project(fcam);
    const cellCenter = (n, size) => ((Math.floor(((n + 1) * size) / 2) + 0.5) * 2) / size - 1;
    snapDelta
        .set(cellCenter(a.x, pw), cellCenter(a.y, ph), a.z)
        .unproject(fcam)
        .sub(a.unproject(fcam));
    fcam.getWorldDirection(viewRay);
    snapDelta.addScaledVector(viewRay, -snapDelta.y / viewRay.y);
    lamb.position.copy(snapDelta);
    lamb.position.y = 0;
    lamb.rotation.y = pixelYaw;
    poseLambLegs(pixelGait / 2);
    actorAnchor.copy(lamb.position).project(fcam);
    const cx = (actorAnchor.x + 1) * pw * 0.5,
        cy = (actorAnchor.y + 1) * ph * 0.5;
    const radius = Math.ceil((2.7 * pw) / (fcam.right - fcam.left)) + 2;
    actorLayer.actorBounds.value.set(cx - radius, cy - radius, cx + radius, cy + radius);
    if (lambShadow.visible) {
        updatePixelShadow();
        lambShadow.position.set(lamb.position.x, 0.013, lamb.position.z);
    }
    const sky = farm.background;
    renderer.getClearColor(actorClear);
    const alpha = renderer.getClearAlpha();
    farm.background = null;
    renderer.setClearColor(0, 0);
    fcam.layers.set(ACTOR_LAYER);
    renderer.setRenderTarget(actorTarget);
    renderer.render(farm, fcam);
    renderer.setClearColor(actorClear, alpha);
    farm.background = sky;
    fcam.layers.set(0);
    actorDirty = false;
}
const goal = new T.Vector2(1.55, -1.05);
const matRing = new T.MeshBasicMaterial({
    color: 0xffe88c,
    transparent: true,
    opacity: 0.82,
    side: T.DoubleSide,
    depthWrite: false,
});
const goalRing = new T.Mesh(new T.RingGeometry(0.5, 0.58, 28), matRing);
goalRing.rotation.x = -Math.PI / 2;
goalRing.position.set(goal.x, 0.022, goal.y);
farm.add(goalRing);
plane(farm, 1.4, 1.4, 0xfbd879, goal.x, 0.017, goal.y, { opacity: 0.28, texture: glow, add: true });
const fireflies = [];
const fr = random(55);
for (let i = 0; i < 28; i++) {
    const mesh = new T.Sprite(
        new T.SpriteMaterial({
            color: i % 3 ? 0xffdb73 : 0xaadfff,
            map: glow,
            transparent: true,
            depthWrite: false,
            blending: T.AdditiveBlending,
        }),
    );
    const r = 0.14 + fr() * 0.21;
    mesh.scale.set(r, r, 1);
    farm.add(mesh);
    fireflies.push({ mesh, x: (fr() - 0.5) * 11, z: (fr() - 0.5) * 8, p: fr() * 6.28 });
}

let active = 'battle',
    nighttime = false,
    destination = null,
    won = false,
    localTime = 0,
    spell = null,
    lastPhase = -1;
let pending = null;
const phases = [...document.querySelectorAll('.phase span')];
function selectScene(name) {
    if (active !== name) {
        destination = null;
        input.releaseAll();
        Object.assign(lambPrevious, lambSim);
    }
    active = name;
    const b = name === 'battle';
    $('battle').setAttribute('aria-pressed', b);
    $('farm').setAttribute('aria-pressed', !b);
    $('battleUI').hidden = !b;
    $('farmUI').hidden = b;
    $('kind').textContent = b ? 'ELEMENTAL VFX' : 'PIXELATED 3D';
    $('sceneTitle').textContent = b ? '꽃검과 물결' : '달빛 목장';
    $('tip').textContent = b
        ? '같은 표적에 두 기술을 써 봐. 꽃은 사방으로 흩어지고, 물은 한쪽으로 솟아올라.'
        : '한 장면의 낮과 밤을 바꿔 봐. 해상도를 낮춰도 나무와 울타리 그림자는 그대로 살아 있어.';
    $('place').textContent = b ? '황혼 고개' : '달빛 목장';
    canvas.setAttribute('aria-label', b ? '꽃검과 물결 전투 무대' : '양 이동: 탭 또는 방향키');
    worldmsg.hidden = !(won && !b);
    resize();
}
function trigger(kind) {
    if (active !== 'battle') return;
    pending = kind;
}
$('battle').onclick = () => selectScene('battle');
$('farm').onclick = () => selectScene('farm');
$('petal').onclick = () => trigger('petal');
$('water').onclick = () => trigger('water');

function setLight(night) {
    nighttime = night;
    $('day').setAttribute('aria-pressed', !night);
    $('night').setAttribute('aria-pressed', night);
    farm.background.set(night ? '#1b283c' : '#556246');
    farm.fog.color.copy(farm.background);
    fl.hemi.color.set(night ? '#8fb7f9' : '#fff1c3');
    fl.hemi.groundColor.set(night ? '#35335e' : '#727f52');
    fl.hemi.intensity = night ? 1.27 : 1.12;
    fl.sun.color.set(night ? '#9ac9ff' : '#ffe2a3');
    fl.sun.intensity = night ? 1.31 : 2.03;
    fl.sun.position.set(night ? 8 : -9, 10, night ? 3 : -5);
    farmShadowDirty = true;
    actorDirty = true;
}
$('day').onclick = () => setLight(false);
$('night').onclick = () => setLight(true);
$('resolution').onchange = resize;
$('shadows').onchange = () => {
    fl.sun.castShadow = $('shadows').checked;
    farmShadowDirty = true;
    actorDirty = true;
};
setLight(false);
const ray = new T.Raycaster(),
    groundPlane = new T.Plane(new T.Vector3(0, 1, 0), 0);
canvas.addEventListener('pointerup', (event) => {
    if (active === 'battle') {
        trigger(spell?.kind === 'petal' ? 'water' : 'petal');
        return;
    }
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width,
        y = 1 - (event.clientY - rect.top) / rect.height;
    const zoom = pixelGrid.zoom.value,
        inset = pixelGrid.inset.value;
    const sx = ph ? (x * outW + inset.x) / (pw * zoom) : x,
        sy = ph ? (y * outH + inset.y) / (ph * zoom) : y;
    ray.setFromCamera(new T.Vector2(sx * 2 - 1, sy * 2 - 1), fcam);
    const hit = ray.ray.intersectPlane(groundPlane, new T.Vector3());
    if (hit) destination = new T.Vector2(clamp(hit.x, -5.15, 5.15), clamp(hit.z, -4, 4));
});
const input = createDOMInput({
    target: canvas,
    keys: {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
        KeyW: 'up',
        KeyS: 'down',
        KeyA: 'left',
        KeyD: 'right',
        Digit1: 'petal',
        Digit2: 'water',
    },
    excludeTarget: (el) =>
        el !== canvas && !!el?.closest?.('button, select, input, a, textarea, [contenteditable]'),
});
const keyLabel = ['up', 'down', 'left', 'right', 'petal', 'water'];
let pw = 0,
    ph = 0,
    outW = 0,
    outH = 0;
function resize() {
    const w = Math.max(1, canvas.clientWidth),
        h = Math.max(1, canvas.clientHeight),
        aspect = w / h;
    const preferred = active === 'farm' ? +$('resolution').value : 0;
    const ratio = preferred ? devicePixelRatio || 1 : Math.min(devicePixelRatio || 1, 1.5);
    outW = Math.round(w * ratio);
    outH = Math.round(h * ratio);
    renderer.setSize(outW, outH, false);
    const narrow = aspect < 1.4;
    bcam.position.set(0.25, narrow ? 4.6 : 4.0, narrow ? 10.9 : 9.7);
    bcam.lookAt(0.05, 1.04, -0.75);
    bcam.aspect = aspect;
    bcam.updateProjectionMatrix();
    let zoom = 1;
    ph = 0;
    if (preferred) {
        const fine = Math.max(1, Math.round(outH / 216));
        zoom = preferred === 216 ? fine : Math.max(fine + 1, Math.round(outH / 144));
        ph = Math.ceil(outH / zoom);
        pw = Math.ceil(outW / zoom);
        pixelTarget.setSize(pw, ph);
        actorTarget.setSize(pw, ph);
        pixelGrid.size.value.set(pw, ph);
        pixelGrid.inset.value.set(
            Math.floor((pw * zoom - outW) / 2),
            Math.floor((ph * zoom - outH) / 2),
        );
        pixelGrid.zoom.value = zoom;
    }
    const farmAspect = ph ? pw / ph : aspect;
    const half = narrow ? 7.3 : 6.5,
        wide = Math.max(half * farmAspect, 7.7);
    const fHalf = wide / farmAspect;
    Object.assign(fcam, { left: -wide, right: wide, top: fHalf, bottom: -fHalf });
    fcam.updateProjectionMatrix();
    fcam.updateMatrixWorld();
    if (ph) {
        fcam.getWorldDirection(viewRay);
        const groundSlope = Math.hypot(viewRay.x, viewRay.z) / Math.abs(viewRay.y);
        actorLayer.floorDepthEpsilon.value =
            (((1.6 * (fcam.top - fcam.bottom)) / ph) * groundSlope) / (fcam.far - fcam.near);
    }
    farmShadowDirty = true;
    actorDirty = true;
    $('mode').textContent =
        active === 'battle'
            ? '낮은 사선 시점'
            : ph
              ? pw + ' × ' + ph + ' · ' + zoom + '배 확대'
              : '기본 해상도';
}
new ResizeObserver(resize).observe(stage);
resize();
function farmStep(dt, k) {
    Object.assign(lambPrevious, lambSim);
    let x = k[3] - k[2],
        z = k[1] - k[0];
    if (x || z) {
        destination = null;
        const right = new T.Vector3().setFromMatrixColumn(fcam.matrixWorld, 0);
        const up = new T.Vector3().setFromMatrixColumn(fcam.matrixWorld, 1);
        const nx = x * right.x - z * up.x,
            nz = x * right.z - z * up.z;
        x = nx;
        z = nz;
    } else if (destination) {
        x = destination.x - lambSim.x;
        z = destination.y - lambSim.z;
        if (Math.hypot(x, z) < 0.09) {
            destination = null;
            x = 0;
            z = 0;
        }
    }
    const d = Math.hypot(x, z);
    if (d > 0.001) {
        const speed = Math.min(dt * 2.75, d);
        const nx = clamp(lambSim.x + (x / d) * speed, -5.17, 5.17),
            nz = clamp(lambSim.z + (z / d) * speed, -4, 4);
        const valid = (a, b) => blocks.every((o) => Math.hypot(o.x - a, o.z - b) > o.r + 0.26);
        if (valid(nx, lambSim.z)) lambSim.x = nx;
        if (valid(lambSim.x, nz)) lambSim.z = nz;
        if (Math.hypot(lambSim.x - lambPrevious.x, lambSim.z - lambPrevious.z) > 1e-5)
            lambSim.yaw = Math.atan2(x, z);
    }
    const walked = Math.hypot(lambSim.x - lambPrevious.x, lambSim.z - lambPrevious.z);
    lambSim.gait += (walked * Math.PI * 2) / 1.42;
    lambSim.stride = clamp(lambSim.stride + (walked > 1e-5 ? 0.44 : -0.5), 0, 1);
    const onGoal = Math.hypot(goal.x - lambSim.x, goal.y - lambSim.z) < 0.57;
    if (onGoal && !won) {
        won = true;
        worldmsg.textContent = '양이 달맞이 풀밭에 도착했어!';
        worldmsg.hidden = false;
    }
}
const session = {
    inputSize: 6,
    profile: { tickRate: 30, maxCatchupSteps: 4 },
    closed: false,
    resimulating: false,
    pace: 1,
    tick: 0,
    poll() {},
    advance(k) {
        localTime += 1 / 30;
        if (active === 'battle') {
            const kind = pending || (k[4] ? 'petal' : k[5] ? 'water' : null);
            if (kind) spell = { kind, start: localTime };
        } else farmStep(1 / 30, k);
        pending = null;
        return { status: 'advanced', tick: ++this.tick };
    },
};
const keyPacket = new Uint8Array(6),
    keySample = {};
function battleFrame(t) {
    const water = spell?.kind === 'water';
    const action = water
        ? { windup: 0.27, recover: 1.4, freeze: 0.48 }
        : { windup: 0.32, recover: 1.78, freeze: 0.51 };
    const life = spell ? ($('freeze').checked ? action.freeze : t - spell.start) : 5;
    const phase =
        life < action.windup ? 0 : life < action.windup + 0.27 ? 1 : life < action.recover ? 2 : -1;
    if (phase !== lastPhase) {
        phases.forEach((el, i) => el.classList.toggle('active', phase === i));
        lastPhase = phase;
    }
    const color = water ? 0x67d7fa : 0xf67ea8;
    const strike = Math.max(0, life - action.windup);
    const cue = phase === 0 ? Math.sin((life / action.windup) * Math.PI * 0.5) : 0;
    const recoil = life >= action.windup ? Math.exp(-strike * 4.8) * clamp(strike * 41, 0, 1) : 0;
    const smooth = (x) => {
        const f = clamp(x, 0, 1);
        return f * f * (3 - 2 * f);
    };
    const swingStart = action.windup - 0.085;
    const swing = smooth((life - swingStart) / 0.13);
    const returnToIdle = 1 - smooth((strike - 0.1) / 0.47);
    const dash = swing * returnToIdle;
    const prep = cue * (1 - swing);
    hero.position.x = heroX + (reduced.matches ? 0 : dash * 1.46 - prep * 0.27);
    dummy.position.x = dummyX + (reduced.matches ? 0 : recoil * 0.45);
    hero.material.rotation = reduced.matches ? 0 : prep * 0.11 - dash * 0.22;
    dummy.material.rotation = reduced.matches ? 0 : -recoil * 0.21;
    blade.position.set(hero.position.x + 0.48 + (reduced.matches ? 0 : 0.19 * dash), 0.8, 0.66);
    const swingAngle = water ? -1.26 + 0.72 * smooth((strike - 0.025) / 0.21) : -1.19;
    blade.material.rotation = reduced.matches ? 0 : 0.74 * prep + swingAngle * dash;
    if (water && !reduced.matches) blade.position.y += dash * 0.13;
    const poolFollows = smooth((life - 0.075) / 0.23);
    drawShadow.visible = !water && life > 0.075 && life < action.windup + 0.4;
    drawShadow.position.x = T.MathUtils.lerp(heroX + 0.48, dummyX, poolFollows);
    drawShadow.position.z = T.MathUtils.lerp(0.47, -0.04, poolFollows);
    drawShadow.material.opacity = 0.71 * poolFollows * (1 - smooth((strike - 0.08) / 0.34));
    for (let i = 0; i < contact.length; i++) {
        const spark = contact[i],
            age = strike - i * 0.007,
            a = (i * Math.PI * 2) / 5 + 0.42;
        spark.visible = life >= action.windup && age >= 0 && age < 0.14;
        spark.position.set(
            dummyX - 0.4 + Math.cos(a) * (0.035 + age * 1.25),
            0.98 + Math.sin(a) * (0.03 + age * 0.99),
            0.72,
        );
        spark.scale.set(0.032, 0.07 + age * 0.26, 1);
        spark.rotation.z = a;
        spark.material.opacity = Math.max(0, 0.94 - age * 6.1);
        spark.material.color.setHex(water ? 0x9fd9fc : 0xffffff);
    }
    flash.color.setHex(color);
    flash.intensity = $('localLight').checked ? recoil * (water ? 12 : 16) + prep * 2.6 : 0;
    flash.position.x = phase === 0 ? heroX + 0.37 : dummyX;
    ring.material.color.setHex(color);
    ring.material.opacity = $('localLight').checked ? recoil * 0.49 : 0;
    ring.scale.setScalar(0.46 + Math.min(0.87, strike * 1.55));
    const waveFade = smooth(strike / 0.105) * (1 - smooth((strike - 0.17) / 0.46));
    const sweepFade = clamp(strike / 0.035, 0, 1) * clamp(1 - strike * 3.6, 0, 1);
    sweep.visible = !water && life >= action.windup && sweepFade > 0.005;
    if (sweep.visible)
        placeFrontEffect(sweep, dummyX - 1.07, 0.95, 0.52, 0.42, -0.11 + strike * 1.7);
    sweep.material.opacity = sweepFade * 0.96;
    wave.visible = water && life >= action.windup && waveFade > 0.005;
    if (wave.visible) {
        placeFrontEffect(wave, dummyX - 0.24, 0.51, 0.14, 0.42);
    }
    wave.scale.setScalar(0.54 + Math.min(0.63, strike * 3.58));
    wave.material.opacity = waveFade * 0.95;
    blossomMark.visible = !water && life >= action.windup && strike < 0.62;
    blossomMark.scale.setScalar(0.68 + Math.min(0.87, strike * 3.5));
    blossomMark.material.opacity = 0.63 * Math.max(0, 1 - strike * 1.72);
    if (!water) {
        battleDepthNormal.set(0, 0, 1).applyQuaternion(bcam.quaternion);
        flowerActorDepth = Math.max(
            hero.position.dot(battleDepthNormal),
            dummy.position.dot(battleDepthNormal),
        );
    }
    for (let i = 0; i < petalsHalo.length; i++) {
        const mesh = petalsHalo[i],
            a = (i * Math.PI * 2) / 5 + 0.06,
            scale = 0.38 + Math.min(0.61, strike * 2.9);
        mesh.visible = !water && life >= action.windup && strike < 0.59;
        mesh.position.set(dummyX + Math.sin(a) * 0.69, 1.5 + Math.cos(a) * 0.45, -0.53);
        if (!mesh.visible) continue;
        mesh.rotation.set(0, 0, -a);
        mesh.scale.set(scale * 1.13, scale, 1);
        keepPetalInFront(mesh, 0.51 + i * 0.013);
        mesh.material.opacity = clamp(strike / 0.09, 0, 1) * Math.max(0, 0.73 - strike * 0.88);
    }
    for (let i = 0; i < petals.length; i++) {
        const { mesh, flowerMaterial, dropMaterial, u, v, w, k } = petals[i];
        const charge = phase === 0 && i < (water ? 11 : 14);
        const delay = water ? 0.098 + v * 0.15 : 0.047 + v * 0.11;
        const age = strike - delay;
        const alive =
            life >= action.windup && age >= 0 && age < (water ? 0.69 : 1.28) * (0.65 + k * 0.35);
        mesh.visible = (charge || alive) && (!reduced.matches || i < 29);
        if (!mesh.visible) continue;
        mesh.geometry = water ? dropGeom : petalGeom;
        mesh.material = water ? dropMaterial : flowerMaterial;
        if (charge) {
            const a = u * 6.28 + life * 8,
                r = (1 - prep * 0.74) * (0.28 + v * 0.72);
            mesh.position.set(
                heroX + 0.46 + Math.cos(a) * r,
                1.0 + Math.sin(a) * r,
                0.65 + w * 0.12,
            );
            mesh.scale.setScalar(0.043 + 0.065 * k);
            mesh.material.opacity = 0.28 + prep * 0.5;
        } else {
            const a = u * 6.283,
                spread = 2.55 + v * 2.72;
            mesh.position.set(
                dummyX +
                    (water ? 0.46 + age * (2.65 + v * 3.2) : Math.cos(a) * (0.54 + age * spread)),
                Math.max(
                    0.055,
                    (water ? 1.2 : 0.93) +
                        v * 0.2 +
                        (water ? 3.1 + w * 3.7 : 1.23 + w * 1.88) * age -
                        (water ? 5.8 : 2.6) * age * age,
                ),
                -0.01 +
                    (water ? (v - 0.48) * age * 1.51 : Math.sin(a) * (0.31 + age * spread * 0.58)),
            );
            const size = (water ? 0.044 : 0.068) + (water ? 0.073 : 0.12) * k;
            mesh.scale.set(size * (water ? 0.8 : 1.22), size * (water ? 1.9 : 1.0), 1);
            mesh.material.opacity =
                (water ? 0.78 : 0.94) * Math.max(0, 1 - age * (water ? 1.51 : 0.79));
        }
        if (water) mesh.rotation.set(0, 0, -0.76 + v * 0.85 + Math.max(0, age) * 0.93);
        else {
            mesh.rotation.set(v * 2 + t * w * 2, k * 2 + t * u * 3, w * 5 + t * v * 2);
            keepPetalInFront(mesh, 0.24 + w * 0.065);
        }
        if (water) dropMaterial.color.setHex(i % 5 === 0 ? 0xc8f3f9 : i % 2 ? 0x87d6f1 : 0x5bb4dd);
    }
    if (!battle.userData.shadowReady) {
        renderer.shadowMap.needsUpdate = true;
        battle.userData.shadowReady = true;
    }
    renderer.render(battle, bcam);
}
function farmFrame(t, alpha) {
    for (const f of fireflies) {
        f.mesh.visible = nighttime;
        f.mesh.position.set(
            f.x + Math.sin(t * 0.9 + f.p) * 0.32,
            0.29 + 0.41 * (0.5 + 0.5 * Math.sin(t * 1.55 + f.p)),
            f.z + Math.cos(t * 0.68 + f.p) * 0.31,
        );
        f.mesh.material.opacity = 0.34 + 0.56 * (0.5 + 0.5 * Math.sin(t * 2 + f.p));
    }
    matRing.color.set(won ? '#dcff9a' : '#ffe88c');
    matRing.opacity = won ? 0.96 : reduced.matches ? 0.77 : 0.72 + 0.15 * Math.sin(t * 3);
    if (poseTick !== session.tick) {
        poseTick = session.tick;
        poseAlpha = 0;
    }
    poseAlpha = Math.max(poseAlpha, alpha);
    const x = T.MathUtils.lerp(lambPrevious.x, lambSim.x, poseAlpha);
    const z = T.MathUtils.lerp(lambPrevious.z, lambSim.z, poseAlpha);
    const gait = T.MathUtils.lerp(lambPrevious.gait, lambSim.gait, poseAlpha);
    const stride = T.MathUtils.lerp(lambPrevious.stride, lambSim.stride, poseAlpha);
    const wave = reduced.matches ? 0 : Math.sin(gait) * stride;
    lambMesh.castShadow = !ph;
    lambMesh.receiveShadow = !ph;
    for (const { hoof } of lambLegs) {
        hoof.castShadow = !ph;
        hoof.receiveShadow = !ph;
    }
    lambShadow.visible = !!ph && fl.sun.castShadow;
    if (ph) {
        updateFacing();
        const gaitFrame = Math.round(wave * 2);
        if (gaitFrame !== pixelGait) {
            pixelGait = gaitFrame;
            actorDirty = true;
        }
        fcam.layers.set(0);
        renderer.shadowMap.needsUpdate = farmShadowDirty;
        farmShadowDirty = false;
        renderer.setRenderTarget(pixelTarget);
        renderer.render(farm, fcam);
        if (actorDirty) renderActorLayer();
        actorProject.set(x, 0, z).project(fcam).sub(actorAnchor);
        actorLayer.actorOffset.value.set(
            actorProject.x * pw * 0.5,
            actorProject.y * ph * 0.5,
            actorProject.z * 0.5,
        );
        renderer.setRenderTarget(null);
        renderer.render(composite, orthoQuad);
    } else {
        lamb.position.set(x, 0, z);
        poseLambLegs(wave);
        lamb.rotation.y = lambSim.yaw;
        fcam.layers.enable(ACTOR_LAYER);
        renderer.shadowMap.needsUpdate = true;
        renderer.render(farm, fcam);
    }
}
createLoop({
    session,
    rates: { baseHz: 30, inputHz: 30 },
    maxBacklogTicks: 30,
    getInput() {
        for (let i = 0; i < keyLabel.length; i++) {
            input.state.sampleInto(keyLabel[i], keySample);
            keyPacket[i] = (i < 4 ? keySample.held : keySample.pressed) ? 1 : 0;
        }
        input.state.consume();
        return keyPacket;
    },
    render(frame) {
        const alpha = clamp(frame.alpha ?? 0, 0, 1),
            t = localTime + alpha / 30;
        if (active === 'battle') battleFrame(t);
        else farmFrame(t, alpha);
    },
    onError(error) {
        worldmsg.textContent = '목업 실행 중 문제가 발생했어. 새로고침으로 다시 열어 봐.';
        worldmsg.hidden = false;
        console.error(error);
    },
}).start();
