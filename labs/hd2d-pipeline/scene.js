(async () => {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const W = 400,
        H = 224;
    const CELL_W = 128,
        CELL_H = 88,
        COLS = 4;
    const atlas = new Image();
    atlas.src = '/* ART_ATLAS */';
    await atlas.decode();
    const sprites = {
        mill: 0,
        blue: 1,
        rust: 2,
        tree: 3,
        wheel: 6,
        fence: 14,
        stone: 15,
        grass: 16,
        actor: 19,
        tile: 23,
    };
    const point = (id) => [(id % COLS) * CELL_W, Math.floor(id / COLS) * CELL_H];
    function sprite(c, id, x, y, w, h, scale = 1, sx = 0, sy = 0) {
        const [u, v] = point(id);
        c.imageSmoothingEnabled = false;
        c.drawImage(
            atlas,
            u + sx,
            v + sy,
            w,
            h,
            Math.round(x),
            Math.round(y),
            Math.round(w * scale),
            Math.round(h * scale),
        );
    }
    function surface() {
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        return canvas.getContext('2d');
    }
    const base = surface(),
        dressed = surface(),
        reflectionSource = surface();
    const shot = surface(),
        previous = surface(),
        optics = surface(),
        opaque = surface();
    const view = $('view').getContext('2d');
    const stageNames = [
        '도트 원화',
        '바닥 블렌딩 · 풀',
        '태양광 · 그림자 · AO',
        '노멀 기반 재질',
        '수면 반사 · 안개 · DOF',
        '창문 불빛 · 연기',
    ];
    const stageText = [
        'Aseprite 원화. 광원과 후처리 없이 도트 배치만 본다.',
        '흙길 모서리를 픽셀 단위로 풀고, 접경에 풀과 돌을 심는다.',
        '태양을 돌리면 건물의 밝은 면과 투사 그림자가 함께 바뀐다. 접촉 음영은 발밑에 남는다.',
        '지붕 기와·목재 이음새에 미세 노멀을 추가한다. 원화 색과 실루엣은 그대로다.',
        '수면에 반사된 장면을 굴절시키고, 원경에만 초점 흐림과 안개를 넣는다.',
        '가까운 바닥의 등불빛과 바람에 흐르는 굴뚝 연기를 더한다.',
    ];
    let state = { step: 6, sun: 35, playback: false, comparison: false, reduced: false };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    state.reduced = reduced.matches;
    const pond = [
        [310, 86],
        [328, 96],
        [325, 114],
        [347, 130],
        [366, 145],
        [372, 168],
        [387, 185],
        [399, 190],
        [400, 224],
        [306, 224],
        [299, 211],
        [307, 187],
        [292, 169],
        [289, 148],
        [304, 127],
        [300, 110],
    ];
    const h = (x, y, salt = 0) => {
        let n =
            Math.imul(x + 155, 374761393) ^
            Math.imul(y + 373, 668265263) ^
            Math.imul(salt, 1597334677);
        n = Math.imul(n ^ (n >>> 13), 1274126177);
        return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    };
    const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
    const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(r * a.length))];
    function path(c, points) {
        c.beginPath();
        points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        c.closePath();
    }
    function poly(c, color, points) {
        c.fillStyle = color;
        path(c, points);
        c.fill();
    }
    function px(c, color, x, y, w = 1, h = 1) {
        c.fillStyle = color;
        c.fillRect(Math.round(x), Math.round(y), w, h);
    }
    function ellipse(c, color, x, y, rx, ry) {
        c.fillStyle = color;
        c.beginPath();
        c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        c.fill();
    }
    const bend = (y) => 180 + 31 * Math.sin(y * 0.033 + 0.8);
    function tile(c, material) {
        for (let y = 0; y < H; y += 16)
            for (let x = 0; x < W; x += 16) sprite(c, sprites.tile, x, y, 16, 16, 1, material * 16);
    }
    function ground(c, dress) {
        tile(c, 0);
        const pathMask = surface(),
            brush = surface();
        for (let y = 0; y < H; y++) {
            const center = bend(y),
                width = y < 114 ? 16 : 21,
                cross = y > 144 && y < 163;
            for (let x = 0; x < W; x++) {
                let edge = Math.min(
                    Math.abs(x - center) - width,
                    cross ? Math.max(24 - x, x - 322, Math.abs(y - 154) - 10) : 99,
                );
                if (dress) edge += (h(x >> 2, y >> 2, 7) - 0.5) * 8 + (h(x, y, 3) - 0.5) * 5;
                if (edge < 0 && (!dress || edge < -3 || h(x, y, 13) > 0.3))
                    px(pathMask, '#fff', x, y);
                if (dress && edge > 1 && h(x, y, 19) > (edge < 7 ? 0.945 : 0.989))
                    sprite(
                        c,
                        sprites.grass + Math.floor(h(x, y, 6) * 3),
                        x - 4,
                        y - 7,
                        10,
                        8,
                        h(x, y, 27) > 0.8 ? 1 : 0.7,
                    );
            }
        }
        tile(brush, 1);
        brush.globalCompositeOperation = 'destination-in';
        brush.drawImage(pathMask.canvas, 0, 0);
        c.drawImage(brush.canvas, 0, 0);
        for (const [x0, x1, y0, high] of [
            [0, 109, 77, 8],
            [128, 171, 78, 5],
            [218, 283, 76, 7],
            [331, 400, 75, 7],
        ]) {
            c.save();
            path(c, [
                [x0, y0 - 2],
                [x1, y0 - 2],
                [x1 - 3, y0 + high],
                [x0, y0 + high],
            ]);
            c.clip();
            for (let x = x0; x < x1; x += 16) sprite(c, sprites.tile, x, y0 - 2, 16, 16, 1, 48);
            for (let x = x0; x < x1; x += 7)
                sprite(c, sprites.stone, x, y0 - 3 + (x % 3), 10, 10, 0.74);
            c.restore();
        }
        for (let row = 0; row < 7; row++)
            for (let q = -1; q <= 1; q++)
                sprite(c, sprites.stone, 116 + q * (5 + row * 0.28), 70 + row * 2, 10, 10, 0.72);
        c.save();
        path(c, pond);
        c.clip();
        tile(c, 2);
        c.restore();
    }
    const structures = [
        { x: 29, y: 61, s: 0.65, roof: 'rust' },
        { x: 144, y: 65, s: 0.64, roof: 'blue' },
        { x: 262, y: 59, s: 0.62, roof: 'rust' },
        { x: 268, y: 137, s: 1.32, roof: 'blue', mill: true },
        { x: 58, y: 154, s: 0.91, roof: 'rust' },
        { x: 123, y: 209, s: 0.6, roof: 'blue' },
        { x: 379, y: 111, s: 0.74, roof: 'rust' },
    ];
    const trees = [
        [0, 55, 0.78],
        [76, 60, 0.89],
        [107, 52, 0.57],
        [196, 47, 0.65],
        [217, 53, 0.71],
        [303, 61, 0.64],
        [353, 60, 0.78],
        [397, 57, 0.81],
        [111, 135, 1.24],
        [145, 121, 0.77],
        [25, 116, 0.86],
        [204, 99, 0.74],
        [225, 160, 0.56],
        [15, 214, 1.12],
        [209, 205, 0.92],
        [384, 151, 0.63],
    ];
    const tiles = [
        [
            [12, 71],
            [65, 71],
        ],
        [
            [73, 111],
            [95, 111],
        ],
        [
            [36, 177],
            [73, 177],
        ],
        [
            [178, 112],
            [202, 112],
        ],
        [
            [230, 180],
            [273, 180],
        ],
        [
            [325, 78],
            [370, 78],
        ],
        [
            [150, 181],
            [166, 181],
        ],
    ];
    function detail(c) {
        for (const [[x, y], [end]] of tiles)
            for (let i = x; i < end; i += 16) sprite(c, sprites.fence, i, y - 7, 20, 13, 0.9);
        for (let n = 0; n < 62; n++) {
            const x = Math.floor(h(n, 9, 2) * W),
                y = 60 + h(n, 31, 3) * 158;
            if ((x > 287 && y > 100) || Math.abs(x - bend(y)) < 15) continue;
            const isStone = n % 3 === 0;
            sprite(
                c,
                isStone ? sprites.stone : sprites.grass + (n % 3),
                x,
                y,
                10,
                10,
                isStone ? 0.7 : 1,
            );
        }
        for (let y = 178; y < 194; y += 4)
            for (let x = 278; x < 304; x += 6)
                sprite(c, sprites.stone, x + (y % 3), y, 10, 10, 0.7);
    }

    // Cache atlas cells, not painted screen pixels. Stage 3 lights the large planes;
    // Stage 4 perturbs those normals at material-sized features, leaving alpha intact.
    const litCache = new Map();
    let lightKey = '';
    function litCell(id, step, lx, ly) {
        const angle = lx + ':' + ly;
        if (lightKey !== angle) {
            litCache.clear();
            lightKey = angle;
        }
        const key = id + ':' + (step >= 4);
        if (litCache.has(key)) return litCache.get(key);
        const c = document.createElement('canvas');
        c.width = CELL_W;
        c.height = CELL_H;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        sprite(ctx, id, 0, 0, CELL_W, CELL_H);
        const im = ctx.getImageData(0, 0, CELL_W, CELL_H),
            rgba = im.data;
        for (let y = 0; y < CELL_H; y++)
            for (let x = 0; x < CELL_W; x++) {
                const i = (y * CELL_W + x) * 4;
                if (!rgba[i + 3]) continue;
                const house = id <= sprites.rust,
                    wheel = id >= sprites.wheel;
                let nx = house
                    ? x >= 77
                        ? 0.78
                        : -0.58
                    : clamp((x - (wheel ? 89 : 59)) / (wheel ? 17 : 42), -0.85, 0.85);
                const nz = house ? (y < 46 ? 0.67 : 0.36) : 0.38;
                let ny = house ? (y < 46 ? 0.4 : 0.48) : 0.58;
                if (step >= 4) {
                    nx += (h(x >> 1, y >> 1, id + 6) - 0.5) * 0.13;
                    if (house && y >= 18 && y < 45) ny += (y - 19) % 4 === 2 ? -0.2 : 0.11;
                    if (house && y >= 48 && y < 75) nx += x % 7 === 0 ? -0.12 : 0;
                }
                const diffuse = Math.max(
                    0,
                    (nx * lx + ny * ly + nz * 0.67) / Math.hypot(nx, ny, nz),
                );
                const scale = 0.59 + diffuse * 0.61;
                rgba[i] *= scale + 0.045 * diffuse;
                rgba[i + 1] *= scale + 0.012 * diffuse;
                rgba[i + 2] *= scale - 0.035 * diffuse;
            }
        ctx.putImageData(im, 0, 0);
        litCache.set(key, c);
        return c;
    }
    function object(c, id, x, y, scale, step, lx, ly) {
        if (step < 3) {
            sprite(c, id, x, y, CELL_W, CELL_H, scale);
            return;
        }
        c.imageSmoothingEnabled = false;
        c.drawImage(
            litCell(id, step, lx, ly),
            Math.round(x),
            Math.round(y),
            Math.round(CELL_W * scale),
            Math.round(CELL_H * scale),
        );
    }
    function building(c, o, step, t, lx, ly) {
        const x = o.mill ? 220 : o.x - 46 * o.s,
            y = o.mill ? 58 : o.y - 81 * o.s;
        const scale = o.mill ? 1 : o.s;
        const id = o.mill ? sprites.mill : sprites[o.roof];
        object(c, id, x, y, scale, step, lx, ly);
        if (o.mill) {
            const f = step >= 5 ? Math.floor((t * 4) % 8) : 0;
            object(c, sprites.wheel + f, x, y, scale, step, lx, ly);
        }
        if (step >= 6) {
            for (const wx of [23, 60]) {
                const glow = 0.66 + 0.05 * Math.sin(t * 2.4 + o.x);
                px(
                    c,
                    'rgba(247,195,108,.81)',
                    x + wx * scale,
                    y + 60 * scale,
                    Math.max(1, 5 * scale),
                    Math.max(1, 6 * scale),
                );
                local(
                    c,
                    x + (wx + 2) * scale,
                    y + 64 * scale,
                    13 * scale,
                    12 * scale,
                    0.4 * glow,
                    'rgba(255,175,75,ALPHA)',
                );
            }
        }
    }
    const mill = structures.find((o) => o.mill);
    function oak(c, x, y, salt, scale, step, lx, ly) {
        object(c, sprites.tree + (salt % 3), x - 58 * scale, y - 80 * scale, scale, step, lx, ly);
    }
    function local(c, x, y, rx, ry, strength, color) {
        c.save();
        c.translate(x, y);
        c.scale(rx, ry);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
        g.addColorStop(0, color.replace('ALPHA', strength));
        g.addColorStop(1, color.replace('ALPHA', 0));
        c.fillStyle = g;
        c.fillRect(-1, -1, 2, 2);
        c.restore();
    }
    function backdrop(c, step, lx, ly) {
        c.drawImage(step >= 2 ? dressed.canvas : base.canvas, 0, 0);
        if (step < 3) return;
        const dx = -lx * 25,
            dy = ly * 16;
        for (const o of [
            ...structures.map((o) => [o.x, o.y, o.s, 1]),
            ...trees.map((o) => [...o, 0]),
        ]) {
            const [x, y, s, shape] = o;
            local(c, x, y, s * (shape ? 37 : 24), s * 13, 0.51, 'rgba(31,29,28,ALPHA)');
            const a = shape ? 20 : 4,
                b = shape ? 27 : 17,
                k = (shape ? 2 : 1.82) * s;
            poly(c, 'rgba(44,36,39,.27)', [
                [x - a * s, y],
                [x + a * s, y],
                [x + dx * k + b * s, y + dy * k],
                [x + dx * k - b * s, y + dy * k],
            ]);
            if (!shape) ellipse(c, 'rgba(44,36,39,.26)', x + dx * k, y + dy * k, b * s, 6 * s);
        }
    }
    function walkers(time) {
        return Array.from({ length: 11 }, (_, i) => ({
            kind: 'walker',
            footY: Math.round(95 + h(i, 3, 9) * 114) + 2,
            x: Math.round(52 + h(i, 2, 9) * 224 + Math.sin(time * 0.6 + i * 3) * 7),
            spriteId: sprites.actor + (i % 4),
            frame: Math.sin(time * 7 + i) > 0.25 ? 1 : 0,
        }));
    }
    function drawWorld(c, residents, step, t, lx, ly) {
        // Contact shadows stay on the ground, not over trunks or nearby residents.
        if (step >= 3) {
            for (const { x, footY } of residents) ellipse(c, 'rgba(33,28,30,.34)', x, footY, 4, 2);
        }
        // Same projected ground anchor for all sprites. Stable sort puts a walker
        // at the same foot pixel after static scenery; never sort by sprite top.
        const queue = [...scenery, ...residents].sort((a, b) => a.footY - b.footY);
        for (const o of queue) {
            if (o.kind === 'house') building(c, o.data, step, t, lx, ly);
            else if (o.kind === 'tree') {
                const [x, y, scale] = o.data;
                oak(c, x, y, x, scale, step, lx, ly);
            } else {
                sprite(c, o.spriteId, o.x - 6, o.footY - 14, 11, 15, 1, o.frame * 12);
            }
        }
    }
    function water(c, t, step, lx, ly) {
        c.save();
        path(c, pond);
        c.clip();
        // Mirror only bank objects; don't sample ground, shadows or fog onto water.
        reflectionSource.clearRect(0, 0, W, H);
        building(reflectionSource, mill, step, t, lx, ly);
        for (let row = 0; row < 47; row++) {
            c.globalAlpha = (1 - row / 53) * 0.4;
            const ripple = Math.round(Math.sin(row * 0.57 + t * 2) * 2);
            c.drawImage(
                reflectionSource.canvas,
                246,
                135 - row,
                84,
                1,
                289 + ripple + row * 0.43,
                137 + row,
                84,
                1,
            );
        }
        c.globalAlpha = 1;
        for (let i = 0; i < 31; i++) {
            const y = 113 + h(i, 6, 44) * 111;
            const x = 285 + ((i * 27 + t * (2 + (i % 3))) % 116);
            px(c, i % 4 ? 'rgba(129,184,171,.35)' : 'rgba(203,207,174,.56)', x, y, 2 + (i % 9), 1);
        }
        c.restore();
    }
    function atmosphere(c) {
        optics.clearRect(0, 0, W, H);
        optics.filter = 'blur(1.55px)';
        optics.drawImage(opaque.canvas, 0, 0);
        optics.filter = 'none';
        optics.globalCompositeOperation = 'destination-in';
        const alpha = optics.createLinearGradient(0, 1, 0, 108);
        alpha.addColorStop(0, 'rgba(0,0,0,.88)');
        alpha.addColorStop(0.65, 'rgba(0,0,0,.33)');
        alpha.addColorStop(1, 'transparent');
        optics.fillStyle = alpha;
        optics.fillRect(0, 0, W, H);
        optics.globalCompositeOperation = 'source-over';
        c.drawImage(optics.canvas, 0, 0);
        const fog = c.createLinearGradient(0, 0, 0, 120);
        fog.addColorStop(0, 'rgba(218,188,151,.50)');
        fog.addColorStop(0.58, 'rgba(218,188,151,.17)');
        fog.addColorStop(1, 'rgba(230,189,144,0)');
        c.fillStyle = fog;
        c.fillRect(0, 0, W, 120);
    }
    function smoke(c, t) {
        for (const o of structures) {
            const x = o.mill ? 220 : o.x - 46 * o.s,
                y = o.mill ? 58 : o.y - 81 * o.s,
                scale = o.mill ? 1 : o.s;
            const ox = x + 65 * scale,
                oy = y + 9 * scale;
            for (let i = 0; i < 6; i++) {
                const age = (t * 0.46 + i / 6) % 1,
                    x = ox + age * 27,
                    y = oy - age * 33;
                const a = (1 - age) * 0.35;
                local(c, x, y, 3 + age * 9, 2 + age * 7, a, 'rgba(221,199,166,ALPHA)');
            }
        }
    }
    const scenery = [
        ...structures.map((o) => ({
            kind: 'house',
            footY: Math.round(o.mill ? 58 + 84 : o.y + 3 * o.s),
            data: o,
        })),
        ...trees.map((o) => ({
            kind: 'tree',
            footY: Math.round(o[1] + 2 * o[2]),
            data: o,
        })),
    ];
    ground(base, false);
    ground(dressed, true);
    detail(dressed);
    function stage(out, step, t, sun) {
        const r = (sun * Math.PI) / 180,
            lx = Math.cos(r),
            ly = Math.sin(r);
        out.clearRect(0, 0, W, H);
        backdrop(out, step, lx, ly);
        if (step >= 5) water(out, t, step, lx, ly);
        drawWorld(out, walkers(t), step, t, lx, ly);
        if (step >= 5) {
            opaque.clearRect(0, 0, W, H);
            opaque.drawImage(out.canvas, 0, 0);
            atmosphere(out);
        }
        if (step >= 6) smoke(out, t);
    }
    const beforeInput = $('before'),
        sunInput = $('sun'),
        readout = $('readout'),
        buttons = $('stageButtons');
    const label = $('phaseText'),
        title = $('phaseTitle'),
        overlay = $('caption');
    let dirty = true,
        lastFrame = -1000,
        clock = 0,
        last = 0,
        playOrigin = 0;
    function choose(step) {
        state.step = step;
        dirty = true;
        Array.from(buttons.children).forEach((el, i) =>
            el.setAttribute('aria-pressed', String(i === step - 1)),
        );
        title.textContent = stageNames[step - 1];
        label.textContent = stageText[step - 1];
        overlay.textContent = String(step).padStart(2, '0') + ' / 06';
    }
    stageNames.forEach((name, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = i + 1 + ' · ' + name;
        b.onclick = () => {
            state.playback = false;
            syncPlayback();
            choose(i + 1);
        };
        buttons.append(b);
    });
    function syncPlayback() {
        $('play').setAttribute('aria-pressed', String(state.playback));
        $('play').textContent = state.playback ? '정지' : '6단계 자동 재생';
    }
    $('play').onclick = () => {
        state.playback = !state.playback;
        if (state.playback) {
            playOrigin = clock;
            choose(1);
        }
        syncPlayback();
    };
    beforeInput.onchange = () => {
        state.comparison = beforeInput.checked;
        dirty = true;
    };
    sunInput.oninput = () => {
        state.sun = Number(sunInput.value);
        readout.textContent = state.sun + '°';
        dirty = true;
    };
    reduced.addEventListener('change', () => {
        state.reduced = reduced.matches;
        dirty = true;
    });
    document.addEventListener('keydown', (e) => {
        if (e.target instanceof HTMLInputElement || e.altKey || e.ctrlKey || e.metaKey) return;
        if (/^[1-6]$/.test(e.key)) {
            state.playback = false;
            syncPlayback();
            choose(Number(e.key));
        }
    });
    function present(t) {
        stage(shot, state.step, t, state.sun);
        view.drawImage(shot.canvas, 0, 0);
        if (state.comparison && state.step > 1) {
            stage(previous, state.step - 1, t, state.sun);
            view.drawImage(previous.canvas, 0, 0, W / 2, H, 0, 0, W / 2, H);
            px(view, '#e7c88b', W / 2, 0, 1, H);
        }
    }
    function loop(ms) {
        if (last) clock += Math.min(0.1, (ms - last) / 1000);
        last = ms;
        if (state.playback) {
            const next = Math.min(6, 1 + Math.floor((clock - playOrigin) / 2.5));
            if (next !== state.step) choose(next);
            if (clock - playOrigin >= 15) {
                state.playback = false;
                syncPlayback();
            }
        }
        if (dirty || (!state.reduced && state.step >= 5 && ms - lastFrame >= 100)) {
            present(state.reduced ? 0 : clock);
            lastFrame = ms;
            dirty = false;
        }
        requestAnimationFrame(loop);
    }
    choose(6);
    readout.textContent = state.sun + '°';
    present(0);
    requestAnimationFrame(loop);
})();
