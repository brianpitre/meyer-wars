const Jungle = (() => {
  const EDGE = 45.6, WATER = -.55, HALF = 66, STEP = .75, N = HALF * 2 / STEP, LAND = 104;
  const solid = new Solids(), leaf = new Leaves(), low = new Leaves(), shade = [], shafts = [], spray = [];
  const H = new Float32Array((N + 1) * (N + 1));
  const RIVER = [[14, -34.4, 5], [12.8, -29.5, 4.5], [8.6, -25.4, 3.3], [2, -22.8, 2.7], [-5.5, -20.4, 2.6], [-11.4, -15, 2.7], [-13.8, -6.5, 2.7], [-13.6, 2.5, 2.5], [-16.4, 10.5, 2.7], [-22.6, 17.6, 2.9], [-31, 22.6, 3], [-40, 26.4, 3.1], [-50, 29.4, 3.3], [-65, 32, 3.4]];
  const flow = [], RG = .5, RN = HALF * 2 / RG, rd = new Float32Array(RN * RN).fill(99), rw = new Float32Array(RN * RN).fill(3);
  (() => {
    const c = new THREE.CatmullRomCurve3(RIVER.map(([x, z, w]) => V3(x, w, z))), n = 430, len = c.getLength();
    for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n); flow.push({ x: p.x, z: p.z, w: p.y, tx: t.x / Math.hypot(t.x, t.z), tz: t.z / Math.hypot(t.x, t.z), s: i / n * len }); }
    for (const p of flow) for (let j = Math.max(0, Math.floor((p.z - 12 + HALF) / RG)); j < Math.min(RN, (p.z + 12 + HALF) / RG); j++) for (let i = Math.max(0, Math.floor((p.x - 12 + HALF) / RG)); i < Math.min(RN, (p.x + 12 + HALF) / RG); i++) {
      const d = Math.hypot(i * RG - HALF - p.x, j * RG - HALF - p.z), k = j * RN + i; if (d < rd[k]) { rd[k] = d; rw[k] = p.w; }
    }
  })();
  const peek = (g, x, z) => { const u = clamp((x + HALF) / RG, 0, RN - 1.001), v = clamp((z + HALF) / RG, 0, RN - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * RN + i; return lerp(lerp(g[k], g[k + 1], a), lerp(g[k + RN], g[k + RN + 1], a), b); };
  const toRiver = (x, z) => peek(rd, x, z) - peek(rw, x, z);
  const FLAT = [[2, 0, 13, 4, 0], [2, 18, 5, 5, .05], [29, 28, 8.5, 4, .8], [31, -6, 9, 4, .5], [-5, 31, 6, 3, .3], [-33, -28, 7, 4, 1.1], [-33, 38, 6, 4, .7], [-26, 5, 8, 4, .3], [14, -45, 5, 4, .05], [36, -29, 6, 4, 1.3]];
  function raw(x, z) {
    let h = fbm2(x * .045 + 3.3, z * .045 - 8.1, 3) * 1.5 + fbm2(x * .17, z * .17, 2) * .24 + .32;
    const q = (Math.abs(x) ** 5 + Math.abs(z) ** 5) ** .2, cliff = smooth(-2, 3, x) * (1 - smooth(25, 30, x)) * smooth(-38, -41, z);
    for (const [px, pz, r, soft, y] of FLAT) h = lerp(h, y, smooth(r + soft, r, Math.hypot(x - px, z - pz)));
    h += smooth(45, 62, q) * 15 + smooth(45.5, 50, q) * (1.4 + noise2(x * .3, z * .3));
    h = lerp(h, .05 + smooth(-50, -60, z) * 7, cliff);
    const d = peek(rd, x, z), w = peek(rw, x, z);
    if (d < w + 5) h = lerp(WATER - .62 + noise2(x * .5, z * .5) * .10, h, smooth(w * .55, w + 3.9, d));
    return h;
  }
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H[j * (N + 1) + i] = raw(i * STEP - HALF, j * STEP - HALF);
  function ground(x, z) {
    const u = clamp((x + HALF) / STEP, 0, N - .001), v = clamp((z + HALF) / STEP, 0, N - .001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * (N + 1) + i;
    return a + b < 1 ? H[k] + (H[k + 1] - H[k]) * a + (H[k + N + 1] - H[k]) * b : H[k + N + 2] + (H[k + N + 1] - H[k + N + 2]) * (1 - a) + (H[k + 1] - H[k + N + 2]) * (1 - b);
  }
  const TRAILS = [
    [[2, 13.6], [2.4, 20], [6, 25], [14, 27], [22, 27.4], [27, 25.5]], [[2.4, 20], [-1, 26], [0, 31], [-10, 31], [-13, 34], [-21, 36.5], [-29, 38]], [[2, -13.6], [3, -18.5], [2, -23], [1, -27], [-6, -30], [-16, -31], [-26, -30], [-32, -27]],
    [[1, -27], [5.4, -32], [8, -38.4]], [[11, 0], [18, -2], [24.5, -5]], [[18, -2], [22, 8], [27, 17], [28.5, 22.5]], [[31, -10], [32, -17], [33, -24], [30, -32], [23, -35.5], [19.6, -38.6]], [[-7, 0], [-10.5, 0], [-17, 1.5], [-20, 7], [-24, 14.6]],
    [[-32, -26], [-35.5, -16], [-36.5, -6], [-35, 6], [-30, 13], [-26.4, 13.2]], [[-18.8, 22.2], [-14.5, 27], [-13, 34]], [[33, -2], [37, 4], [38, 14], [33, 22]], [[27, 33], [20, 37.5], [10, 39], [1, 38], [0, 31]], [[-3, -15], [-7.6, -13], [-8.6, -4], [-8.6, 6], [-8, 14], [2.4, 17]], [[13, -14], [12.6, -4], [12.6, 8], [10, 14], [2.4, 17]], [[3, -18.5], [13, -14], [22, -12], [30, -14]],
  ];
  const PX = 1024, toPx = PX / LAND;
  const inMeters = draw => sheet(PX, PX, x => { x.fillStyle = '#000'; x.fillRect(0, 0, PX, PX); x.scale(toPx, toPx); x.translate(LAND / 2, LAND / 2); x.lineCap = x.lineJoin = 'round'; draw(x); });
  const trailPic = inMeters(x => { for (const [w, a] of [[4.4, .16], [3.4, .24], [2.5, .40], [1.6, .6]]) { x.strokeStyle = `rgba(255,255,255,${a})`; x.lineWidth = w; for (const t of TRAILS) { x.beginPath(); new THREE.CatmullRomCurve3(t.map(([a2, b]) => V3(a2, 0, b))).getPoints(t.length * 8).forEach((p, i) => i ? x.lineTo(p.x, p.z) : x.moveTo(p.x, p.z)); x.stroke(); } } });
  const trailData = trailPic.getContext('2d').getImageData(0, 0, PX, PX).data;
  const trail = (x, z) => { const i = Math.floor((x + LAND / 2) * toPx), j = Math.floor((z + LAND / 2) * toPx); return i < 0 || j < 0 || i >= PX || j >= PX ? 0 : trailData[(j * PX + i) * 4] / 255; };
  const ROADS = (() => {
    const WIDE = 1.15, STREETS = {}, M = LAND; let grid = null;
    TRAILS.forEach((t, i) => { const line = new THREE.CatmullRomCurve3(t.map(([a, b]) => V3(a, 0, b))).getPoints(t.length * 8).map(p => [p.x, p.z]), far = [0]; for (let k = 1; k < line.length; k++) far.push(far[k - 1] + Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1])); STREETS['trail' + i] = { line, far, long: far[far.length - 1] }; });
    function nearest(name, x, z) {
      const s = STREETS[name], l = s.line; let best = null, bd = 1e9;
      for (let i = 0; i < l.length - 1; i++) { const [ax, az] = l[i], dx = l[i + 1][0] - ax, dz = l[i + 1][1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)), px = ax + dx * t, pz = az + dz * t, d = (px - x) ** 2 + (pz - z) ** 2; if (d < bd) { bd = d; const L = Math.hypot(dx, dz); best = { x: px, z: pz, tx: dx / L, tz: dz / L, far: lerp(s.far[i], s.far[i + 1], t) }; } }
      best.d = Math.sqrt(bd); best.side = Math.sign((x - best.x) * -best.tz + (z - best.z) * best.tx) || 1; return best;
    }
    function along(name, far, side = 0) { const s = STREETS[name]; let i = 1; while (i < s.far.length - 1 && s.far[i] < far) i++; const [ax, az] = s.line[i - 1], [bx, bz] = s.line[i], L = s.far[i] - s.far[i - 1], t = (far - s.far[i - 1]) / L, tx = (bx - ax) / L, tz = (bz - az) / L; return { x: lerp(ax, bx, t) - tz * side, z: lerp(az, bz, t) + tx * side, yaw: Math.atan2(tx, tz) }; }
    const exact = (x, z) => { let d = 1e9; for (const n in STREETS) d = Math.min(d, nearest(n, x, z).d - WIDE); for (const [cx, cz, r] of FLAT) d = Math.min(d, Math.hypot(x - cx, z - cz) - r); return d; };
    function toRoad(x, z) {
      if (!grid) { grid = new Float32Array((M + 1) ** 2); for (let j = 0; j <= M; j++) for (let i = 0; i <= M; i++) grid[j * (M + 1) + i] = exact(i - M / 2, j - M / 2); }
      const u = clamp(x + M / 2, 0, M - .001), v = clamp(z + M / 2, 0, M - .001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * (M + 1) + i; return lerp(lerp(grid[k], grid[k + 1], a), lerp(grid[k + M + 1], grid[k + M + 2], a), b);
    }
    function holds(x, z, r) {
      if (toRoad(x, z) > -.4 || Math.max(Math.abs(x), Math.abs(z)) > EDGE - 4 || toRiver(x, z) < r * 1.3 + 1.6) return false; const y = ground(x, z); if (y < WATER + .25 || Math.abs(Walk.floor(x, z, y + .6, .2) - y) > .04) return false;
      for (const [e, n] of [[r * 1.3, 12], [r * .85, 8], [r * .45, 5]]) for (let k = 0; k < n; k++) { const a = k / n * TAU + e, px = x + Math.sin(a) * e, pz = z + Math.cos(a) * e, h = ground(px, pz); if (Math.abs(h - y) > .30 || Math.abs(Walk.floor(px, pz, h + .6, .2) - h) > .04) return false; } return true;
    }
    return { STREETS, WIDE, nearest, along, toRoad, holds, keep: .45 };
  })();
  class Site {
    constructor(x, y, z, ry = 0, k = 1) { Object.assign(this, { x, y, z, ry, k, c: Math.cos(ry), s: Math.sin(ry), m: place(x, y, z, { ry }).scale(V3(k, k, k)) }); }
    at(lx, lz) { const { k } = this; return [this.x + (lx * this.c + lz * this.s) * k, this.z + (lz * this.c - lx * this.s) * k]; }
    put(geo, x, y, z, turned, look) { solid.add(geo, this.m.clone().multiply(place(x, y, z, turned)), look); return this; }
    brick(w, h, d, x, y, z, look = {}, turned = {}) { return this.put(SHAPE.box(w, h, d, look.bevel ?? .035), x, y, z, turned, look); }
    wall(x, z, w, d, y0, y1, ry = 0) { const [X, Z] = this.at(x, z), { k } = this; Walk.box(X, Z, w * k, d * k, this.y + y0 * k, this.y + y1 * k, this.ry + ry); return this; }
    slope(x, z, w, d, y0, y1, y2, ry = 0) { const [X, Z] = this.at(x, z); Walk.ramp(X, Z, w, d, y0 === null ? null : this.y + y0, this.y + y1, this.y + y2, this.ry + ry); return this; }
    post(x, z, r, y0, y1) { const [X, Z] = this.at(x, z); Walk.post(X, Z, r, this.y + y0, this.y + y1); return this; }
  }
  const land = new Site(0, 0, 0);
  const LATE = [], later = (kind, ...a) => LATE.push([kind, a]), guard = (S, x, z, w, d, y0, y1, ry = 0) => later('box', ...S.at(x, z), w * S.k, d * S.k, S.y + y0 * S.k, S.y + y1 * S.k, S.ry + ry);
  function stops(pts, radius, S = land) {
    const c = new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), n = Math.ceil(c.getLength() / .4), r = typeof radius === 'function' ? radius : () => radius;
    for (let i = 0; i < n; i++) { const p = c.getPointAt(i / n), q = c.getPointAt((i + 1) / n), [x, z] = S.at((p.x + q.x) / 2, (p.z + q.z) / 2), w = r((i + .5) / n, 0) + .02, l = Math.hypot(q.x - p.x, q.z - p.z), y0 = S.y + Math.min(p.y, q.y) - .02, y1 = S.y + Math.max(p.y, q.y) + .02; if (y0 - w > ground(x, z) + 3.3) continue; l < .12 ? later('post', x, z, w, y0, y1) : later('box', x, z, l + w, w * 2, y0 - w, y1 + w, S.ry + Math.atan2(p.z - q.z, q.x - p.x)); }
  }
  function hem(outer, inner, cols, rows, has, turn = false) {
    const P = [], U = [], at = (Q, k) => Q.slice(k * 3, k * 3 + 3), n = rows + 1;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if (has(i, j)) { const k = i * n + j; for (const [a, b, di, dj] of [[k, k + n, 0, -1], [k + n, k + n + 1, 1, 0], [k + n + 1, k + 1, 0, 1], [k + 1, k, -1, 0]]) if (!has(i + di, j + dj)) { const [A, B, C, D] = [at(outer, a), at(inner, a), at(inner, b), at(outer, b)], [p, q, r, t] = [[0, 0], [0, .1], [.3, .1], [.3, 0]]; P.push(...(turn ? [A, C, B, A, D, C] : [A, B, C, A, C, D]).flat()); U.push(...(turn ? [p, r, q, p, t, r] : [p, q, r, p, r, t]).flat()); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
  }
  const minus = (rects, [hx0, hz0, hx1, hz1]) => rects.flatMap(([x0, z0, x1, z1]) => {
    if (hx0 >= x1 || hx1 <= x0 || hz0 >= z1 || hz1 <= z0) return [[x0, z0, x1, z1]];
    const out = [], a = Math.max(z0, hz0), b = Math.min(z1, hz1);
    if (hz0 > z0) out.push([x0, z0, x1, hz0]); if (hz1 < z1) out.push([x0, hz1, x1, z1]); if (hx0 > x0) out.push([x0, a, hx0, b]); if (hx1 < x1) out.push([hx1, a, x1, b]);
    return out;
  });
  const STONE = ['#837C66', '#A79E82'];
  function courses(S, x0, z0, x1, z1, y0, y1, { tall = .5, deep = .5, long = [.65, 1.35], moss = .6, tone = STONE, seed = 1, rough = .045, ruin = 0 } = {}) {
    const len = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / len, uz = (z1 - z0) / len, ry = Math.atan2(-uz, ux), rows = Math.max(1, Math.round((y1 - y0) / tall)), h = (y1 - y0) / rows, r = seeded(seed * 97 + Math.round(x0 * 7 + z0 * 13 + y0 * 31));
    for (let k = 0; k < rows; k++) {
      const top = ruin && k > 0 ? r.in(.55, 1) * ruin : 1;
      for (let t = -r() * long[0]; t < len;) {
        const l = r.in(...long), a = Math.max(0, t), b = Math.min(len, t + l); t += l; if (b - a < .16) continue;
        if (ruin && k / rows > (1 - ruin * .5) + r.in(-.35, .35) * top) continue;
        const m = (a + b) / 2, out = r.in(-rough, rough * .6) - deep / 2;
        S.brick(b - a - .015, h - .015, deep, x0 + ux * m - uz * out, y0 + h * (k + .5), z0 + uz * m + ux * out, { color: mixHex(tone[0], tone[1], r()), moss: Math.min(1, moss * r.in(.85, 1.15)), uvs: .42, bevel: .045, dark: [y0 - .1, 1.1, .62] }, { ry });
      }
    }
  }
  function paving(S, [x0, z0, x1, z1], y, { size = 1.05, moss = .7, tone = STONE, seed = 3, thick = .2, skip } = {}) {
    const nx = Math.max(1, Math.round((x1 - x0) / size)), nz = Math.max(1, Math.round((z1 - z0) / size)), r = seeded(seed + Math.round(x0 * 11 + z0 * 17));
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const w = (x1 - x0) / nx, d = (z1 - z0) / nz, x = x0 + (i + .5) * w, z = z0 + (j + .5) * d; if (skip?.(x, z)) continue;
      S.brick(w - .022, thick, d - .022, x, y - thick / 2 + r.in(-.012, .012), z, { color: mixHex(tone[0], tone[1], r()), moss: Math.min(1, moss * r.in(.9, 1.1)), uvs: .42, bevel: .03 }, { rx: r.in(-.008, .008), rz: r.in(-.008, .008) });
    }
  }
  function temple() {
    const X = 2, Z = 0, R = [9, 7, 5], T = 1.5, lane = 1.35, rx = 2.3, rz = 3.3, hole = .95, S = land, core = { color: '#6B6553', uvs: .4, bevel: .01, moss: .3 };
    const dig = (r, y) => { let a = [[X - r, Z - r, X + r, Z + r]]; if (y < 3) { a = minus(a, [X - r - 1, Z - lane, X + r + 1, Z + lane]); return minus(a, [X - rx, Z - rz, X + rx, Z + rz]); } return minus(a, [X - hole, Z - hole, X + hole, Z + hole]); };
    const fill = ([x0, z0, x1, z1], y0, y1) => { S.brick(x1 - x0 - .1, y1 - y0 - .06, z1 - z0 - .1, (x0 + x1) / 2, (y0 + y1) / 2 - .03, (z0 + z1) / 2, core); Walk.box((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1); };
    R.forEach((r, i) => {
      const y = i * T; for (const q of dig(r, y)) { fill(q, i ? y : -.6, y + T); paving(S, i < 2 ? q : q, y + T, { seed: 5 + i, skip: (x, z) => i < 2 && Math.abs(x - X) < R[i + 1] - .3 && Math.abs(z - Z) < R[i + 1] - .3 }); }
      const face = (a, b, c, d) => courses(S, a, b, c, d, i ? y : -.25, y + T - .19, { seed: 20 + i, tall: .44, moss: .6 });
      face(X - r, Z + r, X + r, Z + r); face(X + r, Z - r, X - r, Z - r);
      if (i < 2) { face(X + r, Z + r, X + r, Z + lane); face(X + r, Z - lane, X + r, Z - r); face(X - r, Z - r, X - r, Z - lane); face(X - r, Z + lane, X - r, Z + r); } else { face(X + r, Z + r, X + r, Z - r); face(X - r, Z - r, X - r, Z + r); }
      for (const s of [-1, 1]) { courses(S, X - s * (r + .09), Z + s * (r + .09), X + s * (r + .09), Z + s * (r + .09), y + T - .21, y + T + .01, { tall: .22, deep: .42, long: [1.1, 2], seed: 40 + i, moss: .9, rough: .02 }); if (i === 2) courses(S, X + s * (r + .09), Z + s * (r + .09), X + s * (r + .09), Z - s * (r + .09), y + T - .21, y + T + .01, { tall: .22, deep: .42, long: [1.1, 2], seed: 44, moss: .9, rough: .02 }); }
    });
    const roof = [...minus([[X - 7, Z - lane, X + 7, Z + lane]], [X - hole, Z - hole, X + hole, Z + hole]), [X - rx, Z - rz, X + rx, Z - lane], [X - rx, Z + lane, X + rx, Z + rz]];
    for (const q of roof) { fill(q, 2.62, 3); }
    for (let i = 0; i < 13; i++) { const x = X - 6.5 + i * 1.083; if (Math.abs(x - X) < 1.2) continue; S.brick(1.06, .3, lane * 2 + .5, x, 2.6, Z, { color: mixHex(...STONE, hash2(i, 3)), moss: .1, uvs: .42, ao: .55 }); }
    for (const s of [-1, 1]) later('box', X + s * 4.1, Z, 5.9, lane * 2, 2.42, 2.7);
    const inside = { tall: .52, moss: .22, tone: ['#6E6857', '#8D8570'] };
    for (const s of [-1, 1]) {
      courses(S, X + s * 9, Z + s * lane, X + s * 7, Z + s * lane, -.2, 1.5, { ...inside, seed: 51 }); courses(S, X + s * 7, Z + s * lane, X + s * rx, Z + s * lane, -.2, 2.62, { ...inside, seed: 52 });
      courses(S, X - s * rx, Z + s * lane, X - s * 7, Z + s * lane, -.2, 2.62, { ...inside, seed: 53 }); courses(S, X - s * 7, Z + s * lane, X - s * 9, Z + s * lane, -.2, 1.5, { ...inside, seed: 54 });
      courses(S, X + s * rx, Z + s * rz, X - s * rx, Z + s * rz, -.2, 2.62, { ...inside, seed: 55 });
      courses(S, X - s * rx, Z + s * rz, X - s * rx, Z + s * lane, -.2, 2.62, { ...inside, seed: 56 }); courses(S, X + s * rx, Z + s * lane, X + s * rx, Z + s * rz, -.2, 2.62, { ...inside, seed: 57 });
      courses(S, X - s * hole, Z - s * hole, X + s * hole, Z - s * hole, 2.62, 4.32, { ...inside, seed: 58 }); courses(S, X - s * hole, Z + s * hole, X - s * hole, Z - s * hole, 2.62, 4.32, { ...inside, seed: 59 });
    }
    paving(S, [X - 9.6, Z - lane, X + 9.6, Z + lane], .045, { moss: .35, seed: 61, tone: ['#716A57', '#8F866E'] }); paving(S, [X - rx, Z - rz, X + rx, Z - lane], .045, { moss: .3, seed: 62 }); paving(S, [X - rx, Z + lane, X + rx, Z + rz], .045, { moss: .3, seed: 63 });
    for (const s of [1, -1]) {
      const run = 8.4, n = 18, r = seeded(70 + s);
      for (let k = 0; k < n; k++) { const z = Z + s * (5 + (k + .5) * run / n), top = 4.5 - (k + .5) * .25 + .05, a = r.in(-.5, .5) - .55, b = r.in(-.5, .5) + .65; for (const [x0, x1] of [[-1.8, a], [a, b], [b, 1.8]]) S.brick(x1 - x0 - .015, .46, run / n + .10, X + (x0 + x1) / 2, top - .23 + r.in(-.014, .014), z, { color: mixHex(...STONE, r()), moss: r.in(.2, .85), uvs: .42, bevel: .035 }); }
      for (const q of [-1, 1]) for (let k = 0; k < 8; k++) { const z = Z + s * (5 + (k + .5) * 1.05), top = 4.5 - (k + .5) * .5625 + .5; S.brick(.6, top + .5, 1.04, X + q * 2.12, top / 2 - .25, z, { color: mixHex(...STONE, r()), moss: r.in(.4, 1), uvs: .42, bevel: .05, dark: [-.2, 1, .6] }); }
      Walk.ramp(X, Z + s * 9.2, 3.64, run, -1, s > 0 ? 4.5 : 0, s > 0 ? 0 : 4.5);
      for (const q of [-1, 1]) Walk.ramp(X + q * 2.12, Z + s * 9.2, .6, run, -1, s > 0 ? 5 : .5, s > 0 ? .5 : 5).rail = true;
      for (const q of [-1, 1]) guardian(X + q * 2.7, Z + s * 14.1, s > 0 ? 0 : Math.PI, .62);
    }
    const y = 4.5, r = seeded(88);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const broken = sx > 0 && sz > 0, h = broken ? 1.25 : 2.6, px = X + sx * 2.75, pz = Z + sz * 2.75;
      for (let k = 0; k < Math.round(h / .43); k++) S.brick(.66 - (k % 2) * .06, .425, .66 - (k % 2) * .06, px, y + .22 + k * .43, pz, { color: mixHex(...STONE, r()), moss: r.in(.2, .7), uvs: .5, bevel: .05 }, { ry: r.in(-.03, .03) });
      Walk.box(px, pz, .68, .68, y, y + h);
      if (!broken) { S.brick(3.3, .42, 3.3, X + sx * 1.66, y + 2.82, Z + sz * 1.66, { color: '#948C73', moss: .95, uvs: .4, bevel: .06 }); S.brick(2.1, .5, 2.1, X + sx * 1.1, y + 3.26, Z + sz * 1.1, { color: '#8A836B', moss: 1, uvs: .4, bevel: .06 }); Walk.box(X + sx * 1.66, Z + sz * 1.66, 3.3, 3.3, y + 2.6, y + 3.5); }
    }
    for (const [x, z, w, h, d, ry, rz] of [[4.2, 2.1, 1.1, .5, .8, .6, .12], [3.4, 4, .8, .42, .9, 1.4, -.1], [1.9, 3.7, .5, .3, .6, .3, .05]]) { S.brick(w, h, d, X + x, y + h / 2, Z + z, { color: '#8F876F', moss: .8, uvs: .45, bevel: .07 }, { ry, rz }); Walk.box(X + x, Z + z, w, d, y, y + h, ry); }
    for (const [x, z, w, d] of [[-4.6, -3.3, .5, 1.8], [-4.6, 3.3, .5, 1.8], [4.6, -2.9, .5, 1.7], [4.6, 2.3, .5, 1.5], [-3.4, -4.6, 1.5, .5], [3.15, -4.6, 1.3, .5], [-3.4, 4.6, 1.6, .5]]) { S.brick(w, .95, d, X + x, y + .47, Z + z, { color: mixHex(...STONE, r()), moss: .85, uvs: .42, bevel: .06 }); Walk.box(X + x, Z + z, w, d, y, y + .95); }
    jaguar(new Site(X + 6.75, 3, Z, Math.PI / 2)); for (const s of [-1, 1]) jaguar(new Site(X - 6.6, 3, Z + s * 2.35, -Math.PI / 2, .64));
    for (const [x, z, k] of [[-1.9, -2.9, 1.2], [-1.4, -3.05, .7], [2.0, 2.95, 1], [1.5, 3.05, .7], [-2.05, 2.7, .8], [5.6, 1.15, .7], [-5.2, -1.15, .8], [3.6, -1.18, .6]]) glowcap(X + x, .03, Z + z, k);
    for (const [x, z, r] of [[0, 0, 2], [0, 2.2, 2], [0, -2.2, 2], [1.4, 1.6, 1.6], [-1.4, 1.6, 1.6], [1.4, -1.6, 1.6], [-1.4, -1.6, 1.6], [-3.4, 0, 1.6], [3.4, 0, 1.6], [-5, 0, 1.6], [5, 0, 1.6], [6.4, 0, 1.3], [-6.4, 0, 1.3]]) shade.push([X + x, Z + z, r, 1.5]);
    shafts.push([X + .2, 4.4, Z + 1.2, .9, 11], [X + 1.7, .2, Z + 12, 1.1, 15], [X - 5, 1.6, Z + 9, .8, 14]);
  }
  const glows = [], COVERS = [];
  function glowcap(x, y, z, s) { glows.push([x, y, z, s]); }
  function jaguar(S) {
    const c = i => ({ color: mixHex('#8A826A', '#ADA387', hash2(i, 5)), moss: .45, uvs: .45, bevel: .06 });
    S.brick(2.5, 1.35, .8, 0, .68, 0, c(1)).brick(2.9, .3, 1, 0, 1.5, 0, c(2)).brick(.62, .5, .5, -.95, 1.72, .05, c(3), { rz: .2 }).brick(.62, .5, .5, .95, 1.72, .05, c(4), { rz: -.2 });
    S.brick(1.0, .62, .42, 0, .36, .52, c(5)).brick(.46, .24, .34, 0, .66, .64, { color: '#57503F', uvs: .6, bevel: .07 });
    for (const s of [-1, 1]) { S.brick(.62, .30, .18, s * .66, .94, .44, { color: '#4A4435', uvs: .6, bevel: .05 }, { rz: s * -.18 }).put(SHAPE.ball(.12, 14, 10), s * .62, .93, .52, {}, { color: '#E8C24A', layer: 'plain', gloss: .7 }).brick(.86, .16, .26, s * .64, 1.16, .48, c(7 + s), { rz: s * -.2 }); for (let k = 0; k < 2; k++) S.put(new THREE.ConeGeometry(.075, .3, 6), s * (.16 + k * .24), .10, .66, { rx: Math.PI }, { color: '#D8D0B8', layer: 'stone', uvs: 1 }); }
    S.wall(0, .1, 2.6, 1, 0, 1.6);
  }
  function guardian(x, z, ry, s) {
    const S = new Site(x, ground(x, z) - .1, z, ry), c = { color: '#928A71', moss: .75, uvs: .5, bevel: .07, dark: [0, 1, .6] };
    S.brick(1.5 * s, .5 * s, 1.5 * s, 0, .25 * s, 0, c).brick(1.15 * s, 1.0 * s, 1.0 * s, 0, 1 * s, 0, c).brick(1.3 * s, 1.0 * s, 1.15 * s, 0, 1.95 * s, .04, c).brick(1.45 * s, .22 * s, 1.3 * s, 0, 2.52 * s, .04, c);
    for (const q of [-1, 1]) S.put(SHAPE.ball(.17 * s, 12, 9), q * .3 * s, 2.08 * s, .6 * s, {}, { color: '#5B5544', layer: 'stone' }).brick(.3 * s, .8 * s, .4 * s, q * .62 * s, .95 * s, .42 * s, c);
    S.brick(.7 * s, .12 * s, .14 * s, 0, 1.68 * s, .62 * s, { color: '#4C4637', uvs: .6 }).brick(.24 * s, .32 * s, .24 * s, 0, 1.92 * s, .66 * s, c); S.wall(0, 0, 1.4 * s, 1.4 * s, 0, 2.6 * s);
  }
  function idol(x, z, ry, s, tilt = 0) {
    const S = new Site(x, ground(x, z) - .25, z, ry), rings = [[-.2, .8, .7], [.2, .84, .76], [.55, .9, .84], [.95, .9, .88], [1.4, .93, .9], [1.85, .96, .92], [2.2, .95, .9], [2.5, .84, .8], [2.7, .6, .58], [2.8, .2, .2]].map(([y, a, b]) => SHAPE.oval(a * s, b * s, y * s, 28, 0, 0, .62));
    const c = { color: '#948D77', moss: .5, uvs: .30, dark: [S.y, 1.4, .5] }, t = { rz: tilt };
    const tip = place(0, 0, 0, t), put = (g, px, py, pz, r, l) => solid.add(g, S.m.clone().multiply(tip).multiply(place(px * s, py * s, pz * s, r)), l);
    put(SHAPE.loft(rings), 0, 0, 0, {}, { ...c, moss: .8 });
    const b = (w, h, d, px, py, pz, r = {}, l = c) => put(SHAPE.box(w * s, h * s, d * s, .07 * s), px, py, pz, r, l), dark = { ...c, color: '#39352A', moss: 0 }, pale = { ...c, color: '#B5AD95', moss: 0 }, lobe = (px, py, pz, w, h, d, l = c, r = {}) => put(SHAPE.ball(1, 18, 12), px, py, pz, { ...r, sx: w * s, sy: h * s, sz: d * s }, l);
    b(1.74, .27, .56, 0, 1.96, .80, { rx: .12 });
    b(.34, .84, .60, 0, 1.52, .92, { rx: -.20 }); lobe(0, 1.17, 1.16, .30, .19, .24); for (const q of [-1, 1]) { lobe(q * .25, 1.13, 1.06, .17, .14, .18); lobe(q * .16, 1.05, 1.22, .07, .05, .07, dark); }
    for (const q of [-1, 1]) { lobe(q * .47, 1.62, .84, .30, .20, .12, dark); lobe(q * .47, 1.60, .90, .22, .13, .12, pale); lobe(q * .44, 1.60, 1.0, .075, .085, .05, dark); lobe(q * .56, 1.17, .80, .30, .26, .20); b(.22, .92, .5, q * 1.0, 1.45, -.02); lobe(q * 1.06, .98, .02, .17, .21, .17, pale); }
    for (const [py, w, z2] of [[.86, .62, .92], [.62, .52, .92]]) lobe(0, py, z2, w, .125, .20); b(1.02, .07, .22, 0, .745, 1.0, {}, dark); lobe(0, .36, .78, .42, .20, .22);
    for (let i = 0; i < 11; i++) { const a = -1.45 + i * .29; b(.27, .36, .2, Math.sin(a) * .98, 2.24, Math.cos(a) * .93, { ry: a }, { ...c, color: i % 2 ? '#7C7560' : '#A79F86' }); }
    S.wall(0, 0, 1.75 * s, 1.7 * s, -.3, 2.75 * s); guard(S, 0, -.02 * s, 2.34 * s, .5 * s, .75 * s, 1.95 * s); guard(S, 0, 1.10 * s, .95 * s, .75 * s, .2 * s, 2.05 * s);
  }
  function column(x, z, h, r = .42, fallen = null) {
    const y = ground(x, z), q = seeded(Math.round(x * 31 + z * 17)), ring = (S, py, rr, hh, m) => S.put(new THREE.CylinderGeometry(rr, rr * 1.02, hh, 18, 1).toNonIndexed(), 0, py, 0, { ry: q() * 3 }, { color: mixHex(...STONE, q()), moss: m, uvs: .45, dark: [y, .9, .55] });
    if (fallen === null) { const S = new Site(x, y - .1, z, q()); S.brick(r * 3, .34, r * 3, 0, .17, 0, { color: '#8D856D', moss: .8, uvs: .45, bevel: .06 }); let k = .34; while (k < h) { const t = Math.min(q.in(.5, .75), h - k + .1); ring(S, k + t / 2, r * q.in(.96, 1.03), t - .015, .55); k += t; } S.wall(0, 0, r * 3, r * 3, 0, .34).post(0, 0, r, 0, h); if (h > 3) { S.brick(r * 2.7, .3, r * 2.7, 0, h + .15, 0, { color: '#99917A', moss: .9, uvs: .45, bevel: .06 }); } }
    else { const S = new Site(x, y, z, fallen); for (let k = -h / 2, i = 0; k < h / 2 - .2; i++) { const t = q.in(.55, .85), gap = q() < .3 ? .16 : .02; S.put(new THREE.CylinderGeometry(r, r, t, 18, 1).toNonIndexed(), k + t / 2, r * .82, q.in(-.04, .04), { rz: Math.PI / 2, rx: q() * 3 }, { color: mixHex(...STONE, q()), moss: .85, uvs: .45, dark: [y, .7, .5] }); k += t + gap; } S.wall(0, 0, h, r * 1.7, -.3, r * 1.75); }
  }
  function ruinWall(x, z, len, ry, h = 1.35) {
    const y = ground(x, z), S = new Site(x, y, z, ry); courses(S, -len / 2, .3, len / 2, .3, -.3, h, { deep: .6, tall: .4, long: [.5, 1.05], moss: .85, seed: Math.round(x * 3 + z), ruin: .28, rough: .06 });
    S.brick(len - .15, h * .72, .5, 0, h * .3, 0, { color: '#746D5A', moss: .7, uvs: .42, dark: [y, .8, .5] }); S.wall(0, 0, len, .62, -.5, h * .88);
  }
  function boulder(x, z, r, { sy = .8, sink = .3, seed = Math.round(x * 13 + z * 7), detail = 2, moss = .85, walk = true, ry = seed } = {}) {
    const y = ground(x, z), q = seeded(seed), sx = r * q.in(.85, 1.15), sz = r * q.in(.85, 1.15), top = r * sy;
    const g = SHAPE.rock(seed, r > 1.1 ? 3 : detail, .34), m = place(x, y + top * (1 - sink * 2) * .5 + top * .18, z, { ry, sx, sy: top, sz });
    if (walk) { const p = g.attributes.position, v = V3(), far = new Map(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); const h = v.y - y, d = Math.hypot(v.x - x, v.z - z), k = Math.round(Math.atan2(v.z - z, v.x - x) * 2.2), o = far.get(k); if (h < .1 || d < r * .86 + .14) continue; far.set(k, o && o.d > d ? { ...o, h: Math.max(o.h, h) } : { d, a: v.x - x, b: v.z - z, h: Math.max(h, o ? o.h : 0) }); } for (const { d, a, b, h } of far.values()) later('post', x + a * (d - .22) / d, z + b * (d - .22) / d, .25, y - 1, y + h + .06); }
    solid.add(g, m, { layer: 'rock', color: mixHex('#77725F', '#99927C', q()), moss, uvs: .4, dark: [y - .1, r * .9, .5] });
    if (walk) Walk.post(x, z, r * .86, y - 1, y + top * (1 - sink) * 1.02 + top * .18); else COVERS.push([x, z]);
  }
  function cliff() {
    const c = new THREE.CatmullRomCurve3([[-5, -52], [-1, -46.4], [3.5, -43], [7.5, -41.5], [11.3, -41], [16.7, -41], [20.5, -41.5], [24.5, -43.2], [29, -46.6], [33, -52]].map(([x, z]) => V3(x, 0, z))), cols = 84, up = 20, back = 6, P = [], U = [], I = [], w = up + back + 1, len = c.getLength();
    for (let i = 0; i <= cols; i++) {
      const p = c.getPointAt(i / cols), t = c.getTangentAt(i / cols), nx = -t.z, nz = t.x, tall = 9.2 * smooth(-.02, .16, i / cols) * smooth(1.02, .84, i / cols) + 1.5 + noise2(i * .23, 5) * .8, bands = [[-.2, 1.5, -9], [1.3, 2.75, -9], [2.75, 4.2, -9]], mouth = Math.abs(p.x - 14) < 2.7;
      for (let j = 0; j < w; j++) {
        const v = Math.min(1, j / up), y = v * tall - .8, b = Math.max(0, j - up) * 1.7, big = fbm3(p.x * .30, y * .42, p.z * .30, 4) * 2.3, ledge = (Math.abs(((y * .55 + noise2(p.x * .25, 3) * 1.2) % 1 + 1) % 1 - .5) - .25) * .9, lip = smooth(.86, 1, v) * .7;
        const near = smooth(4, 2.4, Math.abs(p.x - 14)), out = (big + ledge) * (1 - near * .72) - v * 1.1 - lip - b; for (const q of bands) if (y > q[0] - .3 && y < q[1] + .3 && !(mouth && q[0] < 2.7)) q[2] = Math.max(q[2], out);
        P.push(p.x + nx * out, y + (j > up ? noise2(p.x * .4, b) * .6 + b * .05 : 0), p.z + nz * out); U.push(i / cols * len, y + b);
      }
      for (const [y0, y1, o] of bands) if (o > -9) later('post', p.x + nx * (o - .56), p.z + nz * (o - .56), .60, y0, y1);
    }
    const wide = (t, z) => 1 + noise3(Math.cos(t) * 2.2 + 9, Math.sin(t) * 2.2, z * .8) * .13;
    const inMouth = k => { const u = (14 - P[k * 3]) / 2.7, v = Math.max(0, P[k * 3 + 1]) / 3.0; let a = .02, b = 8; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; Math.abs(u / m) ** 2 + (v / m) ** 2.78 > 1 ? a = m : b = m; } return b < 1.42 * wide(Math.acos(clamp(u / b, -1, 1)), -41); };
    for (let i = 0; i < cols; i++) for (let j = 0; j < w - 1; j++) { const k = i * w + j; if (![k, k + 1, k + w, k + w + 1].every(inMouth)) I.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const face = { layer: 'rock', color: (x, y, z) => { const n = .8 + noise3(x * .3, y * .5, z * .3) * .28, wet = 1 - .45 * smooth(4.4, 2.6, Math.abs(x - 14)); return [1.55 * n * wet, 1.45 * n * wet, 1.22 * n * wet]; }, own: true, uvs: .24, moss: .95, dark: [-.8, 2.2, .5] }; solid.add(g, place(), face);
    { const A = [], B = [], C = [], arch = 16; [[-40.2, 1], [-40.06, 1.10], [-40.04, 1.28], [-40.22, 1.47], [-40.8, 1.62], [-41.6, 1.70], [-42.7, 1.76]].forEach(([z, s], i, all) => { for (let j = 0; j <= arch; j++) { const t = j / arch * Math.PI, q = i ? 1 + fbm3(Math.cos(t) * 2.4 + 3, Math.sin(t) * 2.4, z * 1.4, 3) * .16 : 1, n = wide(t, -40.2) * s * q; A.push(14 - Math.cos(t) * 2.75 * n, Math.max(-1, Math.sin(t) ** .72 * 3.05 * n - (j === 0 || j === arch ? .35 + i * .15 : 0)), z + (i ? fbm3(t * 3, i, 7, 2) * .16 : 0)); B.push(j / arch * 12, i * .5); if (i < all.length - 1 && j < arch) { const k = i * (arch + 1) + j; C.push(k, k + 1, k + arch + 1, k + 1, k + arch + 2, k + arch + 1); } } });
      const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(B, 2)); o.setIndex(C); o.computeVertexNormals(); solid.add(o, place(), face); for (const s of [-1, 1]) for (const z of [-40.65, -41.15]) later('post', 14 + s * 3.5, z, .55, -1, 4.6); }
    const R = [], K = [], V = [], arch = 16; [[-40.2, 2.75, 3.05], [-41.4, 2.6, 2.95], [-42.6, 3.0, 3.1], [-44, 3.45, 3.35], [-45.6, 3.4, 3.2], [-46.9, 2.7, 2.6], [-47.6, 1.2, 1.4], [-47.8, .05, .3]].forEach(([z, a, b], i, all) => { for (let j = 0; j <= arch; j++) { const t = j / arch * Math.PI, n = wide(t, z); R.push(14 - Math.cos(t) * a * n, Math.max(-.7, Math.sin(t) ** .72 * b * n - .35 * (j === 0 || j === arch)), z); V.push(j / arch * 7, z); if (i < all.length - 1 && j < arch) { const k = i * (arch + 1) + j; K.push(k, k + arch + 1, k + 1, k + 1, k + arch + 1, k + arch + 2); } } });
    const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(R, 3)); h.setAttribute('uv', new THREE.Float32BufferAttribute(V, 2)); h.setIndex(K); h.computeVertexNormals();
    for (let i = 0; i < 7; i++) for (const f of [0, .5]) for (let j = 1; j < arch; j++) { const k = (i * (arch + 1) + j) * 3, [x, y, z] = [0, 1, 2].map(q => lerp(R[k + q], R[k + (arch + 1) * 3 + q], f)); later('post', x - Math.cos(j / arch * Math.PI) * .34, z, .40, y - .08, 9); }
    solid.add(h, place(), { layer: 'rock', color: '#7A7564', uvs: .3, moss: .15, ao: .74 });
    for (const [x0, x1, z0, z1, y0 = -2, y1 = 9] of [[4, 11.55, -42.3, -41.3], [4, 10.95, -52, -42.3], [-3, 4, -52, -44], [16.45, 22.5, -42.3, -41.3], [17.05, 22.5, -52, -42.3], [22.5, 31, -52, -44.4], [10.9, 17.1, -52, -47.3], [10.9, 17.1, -47.3, -41.3, 2.8, 9]]) Walk.box((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1);
    for (const [x, z, r, sy] of [[10.6, -39.9, 1.5, 1.05], [17.5, -39.8, 1.35, 1.1], [8.2, -40, 1.0, .8], [20, -40, 1.1, .7], [11.4, -40.6, .9, 2.2], [16.7, -40.6, .9, 2.1], [6.2, -40.4, 1.3, 1], [22.6, -41, 1.5, 1]]) boulder(x, z, r, { sy });
    for (const [x, z, k] of [[11.6, -44.2, 1.2], [11.9, -45, .8], [16.4, -45.6, 1.1], [16.1, -43.4, .7], [13.2, -46.8, .9]]) glowcap(x, ground(x, z), z, k);
    for (const x of [11, 14, 17]) shade.push([x, -44.5, 2.6, 5]);
  }
  function plane() {
    const S = new Site(31, ground(31, -6), -6, .42), R = 1.45, cy = 1.24, cols = 34, around = 30, painted = (x, y) => { const q = y - S.y, base = q > .98 && q < 1.42 ? [.62, .10, .055] : q > 1.42 && q < 1.5 ? [.9, .62, .2] : [1.12, 1.06, .88], d = .62 + .38 * smooth(.0, 1.3, q) + noise2(x * .8, y * 1.1) * .14; return base.map(v => v * d * 1.25); };
    const gone = (i, j) => { const am = (j + .5) / around * TAU, xm = lerp(-5.4, 5, (i + .5) / cols), ym = cy + Math.sin(am) * R; return Math.cos(am) > .2 && xm > .35 && xm < 1.95 && ym > .1 && ym < 2.2; };
    const skin = (r0, flip, look) => {
      const P = [], U = [], I = [], n = around + 1;
      for (let i = 0; i <= cols; i++) for (let j = 0; j <= around; j++) {
        const a = j / around * TAU, t = i / cols, rip = -5.9 + Math.abs(noise2(Math.cos(a) * 2.6 + 4, Math.sin(a) * 2.6)) * 1.5, x = lerp(rip, 5.0, t), r = (r0) * (x > 2.4 ? 1 - .30 * smooth(2.4, 5.6, x) : 1);
        P.push(x, cy + Math.sin(a) * r, Math.cos(a) * r); U.push(x, a * R);
        if (i < cols && j < around) { if (gone(i, j)) continue; const k = i * n + j; flip ? I.push(k, k + n, k + 1, k + 1, k + n, k + n + 1) : I.push(k, k + 1, k + n, k + 1, k + n + 1, k + n); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); S.put(g, 0, 0, 0, {}, { layer: 'metal', own: true, uvs: .36, ...look }); return P;
    };
    S.put(hem(skin(R, true, { color: painted, moss: .55, gloss: .35 }), skin(R - .07, false, { color: '#7F867C', gloss: .15, ao: .7 }), cols, around, (i, j) => i >= 0 && i < cols && !gone(i, (j + around) % around)), 0, 0, 0, {}, { layer: 'metal', color: '#A7A79B', own: true, uvs: .36, gloss: .4 }); guard(S, 5.85, 0, .4, 1.8, -.4, 2.2); guard(S, 6.2, 0, .35, 1.05, .1, 1.95); guard(S, .15, -3.6, .8, .96, -.3, 1.32);
    S.put(SHAPE.spin([[1.02, 0], [.99, .4], [.84, .85], [.52, 1.2], [.2, 1.36], [0, 1.4]].map(([r, y]) => [r, y]), 26).toNonIndexed(), 4.95, cy, 0, { rz: -Math.PI / 2, ry: 0 }, { layer: 'metal', color: '#7A8076', moss: .5, gloss: .35, uvs: .4 });
    for (const a of [-.62, -.2, .2, .62]) S.brick(.06, .52, .52, 3.95, cy + .92 * Math.cos(a * .9), 1.05 * Math.sin(a), { layer: 'plain', color: '#1D2B2C', gloss: .9, bevel: .02 }, { rx: a * .9, rz: .95 });
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = -4 + i * 1.08; if (s > 0 && x > 0 && x < 2.2) continue; S.put(new THREE.CylinderGeometry(.19, .19, .05, 18), x, 1.86, s * 1.32, { rx: Math.PI / 2 + s * -.43 }, { layer: 'plain', color: '#1E2D2E', gloss: .95 }).put(SHAPE.ring(.2, .028, 20, 6), x, 1.86, s * 1.335, { rx: Math.PI / 2 + s * -.43 }, { layer: 'metal', color: '#9FA398', gloss: .5 }); }
    for (let i = 0; i < 8; i++) { const x = -4.4 + i * 1.02; if (x > .3 && x < 2) continue; const pts = Array.from({ length: 13 }, (_, k) => { const a = -.32 + k / 12 * (Math.PI + .64); return [x, cy + Math.sin(a) * 1.35, Math.cos(a) * 1.35]; }); S.put(SHAPE.pipe(pts, .045, 20, 5), 0, 0, 0, {}, { layer: 'metal', color: '#6F766C', gloss: .3, ao: .8, hit: false }); }
    S.brick(8.5, .12, 1.9, -.9, .06, 0, { layer: 'metal', color: '#6A6F66', uvs: .6, ao: .75 }); S.wall(-.9, 0, 8.5, 1.9, -.4, .12);
    S.put(new THREE.CylinderGeometry(1.3, 1.3, .1, 24), 3.2, cy, 0, { rz: Math.PI / 2 }, { layer: 'metal', color: '#7C8278', ao: .65 }); S.wall(4.4, 0, 2.5, 2.6, -.4, 2.6);
    for (const [x, w] of [[-2.55, 5.8], [2.55, 1.2]]) S.wall(x, 1.32, w, .26, -.4, 2.3); S.wall(-1.2, -1.32, 9.2, .26, -.4, 2.3); S.wall(-1.2, 0, 9.2, 1.7, 2.42, 2.66); for (const q of [-1, 1]) S.wall(-1.2, q * 1.05, 9.2, .5, 2.0, 2.5);
    crate(S, -3.6, -.62, .62, .2, .12); crate(S, -2.95, -.66, .5, -.1, .12); S.put(SHAPE.pill(.2, .5), 2.5, .32, -.6, { rz: 1.4, ry: .5 }, { layer: 'cloth', color: '#8C7A4A' });
    const wing = (T, x, y, z, turned) => T.put(SHAPE.slab(p => { p.moveTo(-1.15, 0); p.quadraticCurveTo(-1.1, .19, -.55, .2); p.quadraticCurveTo(.4, .17, 1.15, .02); p.quadraticCurveTo(.3, -.07, -.7, -.07); p.quadraticCurveTo(-1.1, -.07, -1.15, 0); }, 6.2, .01), x, y, z, turned, { layer: 'metal', color: '#C9C2AB', moss: .75, gloss: .3, uvs: .36 });
    wing(S, 1.6, .74, -4.3, { rx: -.105, ry: 0 }); S.wall(1.6, -4.3, 2.3, 6.2, -.4, .95);
    S.put(SHAPE.spin([[0, -.9], [.3, -.85], [.44, -.5], [.47, .3], [.38, .8], [.2, .95], [0, .97]], 18).toNonIndexed(), .75, .82, -3.6, { rz: Math.PI / 2 }, { layer: 'metal', color: '#9A3A28', gloss: .4, moss: .3, uvs: .5 });
    S.put(SHAPE.ball(.14, 14, 10), -.28, .82, -3.6, {}, { layer: 'metal', color: '#B9B7A9', gloss: .6 }); for (const [a, bend] of [[.4, .3], [2.5, -.2], [4.6, .55]]) S.brick(.05, 1.0, .19, -.25 + bend * .3, .82 + Math.cos(a) * .55, -3.6 + Math.sin(a) * .55, { layer: 'metal', color: '#4B4F49', gloss: .5, bevel: .02 }, { rx: a, rz: bend });
    const W2 = new Site(24.2, ground(24.2, -13.5), -13.5, 1.9); wing(W2, 0, .30, 0, { rz: .24, rx: .02 }); W2.wall(0, 0, 2.2, 6.2, -.4, .62);
    const Q = new Site(23.4, ground(23.4, -1.2), -1.2, .95);
    Q.put(SHAPE.spin([[1.18, 0], [1.02, 1], [.74, 2.1], [.42, 3], [.12, 3.5], [0, 3.55]], 22).toNonIndexed(), 1.2, .92, 0, { rz: Math.PI / 2 + .06 }, { layer: 'metal', color: painted, moss: .6, gloss: .3, uvs: .36 });
    for (const [pts, color] of [[[[.86, 1.5], [1.10, 0]], '#7F867C'], [[[0, 1.5], [.86, 1.5]], '#6F766C'], [[[1.10, 0], [1.18, 0]], '#A7A79B']]) Q.put(SHAPE.spin(pts, 22).toNonIndexed(), 1.2, .92, 0, { rz: Math.PI / 2 + .06 }, { layer: 'metal', color, gloss: .2, uvs: .36, ao: pts[0][0] === 1.10 ? 1 : .7 }); for (const [y, r] of [[.42, 1.0], [.95, .92]]) Q.put(SHAPE.ring(r, .04, 22, 5), 1.2 - y, .92 - y * .06, 0, { rz: Math.PI / 2 + .06 }, { layer: 'metal', color: '#6F766C', gloss: .3, ao: .8, hit: false });
    Q.put(SHAPE.slab(p => { p.moveTo(-.9, 0); p.lineTo(.75, 0); p.quadraticCurveTo(.2, .6, -.35, 1.9); p.quadraticCurveTo(-.55, 2.1, -1.05, 2.05); p.quadraticCurveTo(-1.15, 1, -.9, 0); }, .14, .03), -1.2, 1.3, 0, {}, { layer: 'metal', color: '#A8402B', gloss: .35, moss: .4, uvs: .4 });
    for (const s of [-1, 1]) Q.brick(.95, .1, 1.7, -1.35, 1.12, s * 1.15, { layer: 'metal', color: '#C9C2AB', moss: .8, uvs: .4, bevel: .04 }, { rx: s * .08 }); Q.wall(-.4, 0, 3.4, 1.7, -.4, 1.75).wall(-1.35, 0, .95, 3.9, .9, 1.2);
    shade.push([30, -6, 1.6, 1.4], [33, -7, 1.6, 1.4]);
  }
  function crate(S, x, z, s, ry = 0, y = 0) {
    const w = { layer: 'wood', uvs: .8, bevel: .012, dark: [S.y + y, .5, .6] }, r = hash2(Math.round((S.x + x) * 9), Math.round((S.z + z) * 9)), M = new Site(...(() => { const [X, Z] = S.at(x, z); return [X, S.y + y, Z]; })(), S.ry + ry), c = mixHex('#7E6240', '#A3845A', r);
    M.brick(s * .94, s * .94, s * .94, 0, s / 2, 0, { ...w, color: c });
    for (const a of [-1, 1]) for (const b of [-1, 1]) M.brick(s * .13, s, s * .13, a * s * .44, s / 2, b * s * .44, { ...w, color: shadeHex(c, -.18) }).brick(s * .76, s * .12, s * .05, 0, s / 2 + a * s * .42, b * s * .485, { ...w, color: shadeHex(c, -.1) }).brick(s * .05, s * .12, s * .76, b * s * .485, s / 2 + a * s * .42, 0, { ...w, color: shadeHex(c, -.1) });
    for (const b of [-1, 1]) M.brick(s * .98, s * .12, s * .035, 0, s / 2, b * s * .49, { ...w, color: shadeHex(c, -.1) }, { rz: b * .78 });
    M.wall(0, 0, s, s, 0, s);
  }
  function barrel(x, z, color = '#3F6F7A', lying = null) {
    const y = ground(x, z), S = new Site(x, y, z, lying ?? hash2(Math.round(x * 9), 4) * 6), geo = SHAPE.spin([[0, 0], [.29, 0], [.305, .02], [.305, .28], [.325, .3], [.305, .32], [.305, .58], [.325, .6], [.305, .62], [.305, .86], [.29, .88], [.26, .86], [0, .86]], 20).toNonIndexed(), look = { layer: 'metal', color, gloss: .35, moss: .25, uvs: .5, dark: [y, .5, .6] };
    lying === null ? S.put(geo, 0, 0, 0, {}, look).post(0, 0, .31, -.2, .88) : S.put(geo, -.44, .30, 0, { rz: -Math.PI / 2 }, look).wall(0, 0, .9, .58, -.2, .6);
  }
  function tent(x, z, ry, color) {
    const S = new Site(x, ground(x, z), z, ry), w = 1.75, l = 2, h = 2.15, cloth = { layer: 'cloth', color, uvs: .8, dark: [S.y, 1.2, .55] };
    for (const s of [-1, 1]) {
      const P = [], U = [], I = [], a = 8, b = 8;
      for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) { const u = i / a, v = j / b, sag = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * .10; P.push(s * (w * (1 - v) - sag * .7), h * v - sag, lerp(-l, l, u) * (1 + .06 * (1 - v))); U.push(u * 4, v * 2.6); if (i < a && j < b) { const k = i * (b + 1) + j; I.push(k, k + 1, k + b + 1, k + 1, k + b + 2, k + b + 1); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); if (s < 0) { g.index.array.reverse(); g.computeVertexNormals(); }
      S.put(g, 0, 0, 0, {}, { ...cloth, own: true, uvs: .8 }); S.put(hem(P, P.map((v, i) => i % 3 === 1 ? v - .03 : v), a, b, (i, j) => i >= 0 && i < a && j >= 0 && j < b, s > 0), 0, 0, 0, {}, { ...cloth, own: true }); const inner = g.clone(); inner.index.array.reverse(); inner.computeVertexNormals(); S.put(inner, 0, -.03, 0, {}, { ...cloth, own: true, ao: .5 });
      S.wall(s * 1.32, 0, .62, l * 2, -.3, 1.25).wall(s * .72, 0, .5, l * 2, 1.2, 2.1);
    }
    const end = SHAPE.slab(p => { p.moveTo(-w, 0); p.lineTo(w, 0); p.lineTo(0, h); }, .03, 0); S.put(end, 0, 0, -l, {}, cloth).wall(0, -l, w * 1.7, .16, -.3, 1.7);
    for (const s of [-1, 1]) S.put(SHAPE.slab(p => { p.moveTo(s * w, 0); p.lineTo(s * .95, 0); p.quadraticCurveTo(s * .5, .9, 0, h); }, .03, 0), 0, 0, l, {}, cloth).put(SHAPE.pipe([[0, h, s * l], [0, 1.3, s * (l + .9)], [0, .02, s * (l + 1.7)]], .012, 6, 4), 0, 0, 0, {}, { layer: 'thatch', color: '#CDBB8E', hit: false });
    S.put(SHAPE.cyl(.035, .035, h + .1, 8), 0, h / 2, l, {}, { layer: 'wood', color: '#6F5436' }); S.brick(.8, .1, 1.9, .5, .08, -.7, { layer: 'cloth', color: '#5B6E55' });
  }
  function camp() {
    tent(31.6, 30.4, -.55 + Math.PI, '#B9A46C'); tent(24.4, 31.6, .35 + Math.PI, '#7F8E5C');
    const S = new Site(29, ground(29, 27.5), 27.5);
    for (const [x, z, s, ry, y] of [[4.6, -2.6, .95, .3, 0], [5.4, -2, .8, .9, 0], [4.8, -2.4, .66, .7, .95], [-6.2, -1.2, .9, -.2, 0], [-5.3, -1.5, .7, .5, 0], [-1.2, -5.2, 1, .15, 0], [-.1, -5.4, .8, -.3, 0]]) crate(S, x, z, s, ry, y);
    barrel(33.2, 24.1); barrel(33.9, 24.7, '#A5522E'); barrel(22.4, 25.6, '#7C6A2E'); barrel(27, 21.6, '#3F6F7A', .7); barrel(20.9, 30.2, '#A5522E');
    const F = new Site(27.6, ground(27.6, 27.4), 27.4); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; F.put(SHAPE.rock(200 + i, 1, .3), Math.cos(a) * .62, .09, Math.sin(a) * .62, { s: .17, sy: .7, ry: i }, { layer: 'rock', color: '#6E6A5E', uvs: .8 }); }
    for (let i = 0; i < 5; i++) F.put(SHAPE.hose([[0, 0, 0], [0, .62, .02]], .055, { rings: 2, sides: 7 }), Math.cos(i * 1.26) * .28, .05, Math.sin(i * 1.26) * .28, { rz: Math.cos(i * 1.26) * .85, rx: -Math.sin(i * 1.26) * .85 }, { layer: 'bark', color: '#3A2D22', own: true, uvs: 1 });
    for (const [x, z, ry] of [[1.5, .9, .5], [-1.7, .5, 1.2], [.1, -1.8, 0]]) { F.put(SHAPE.hose([[-.75, .2, 0], [.75, .22, .04]], t => .21 + .015 * Math.sin(t * 9), { rings: 5, sides: 12 }), x, 0, z, { ry }, { layer: 'bark', color: '#7C6448', own: true, uvs: 1.2, moss: .3 }); F.wall(x, z, 1.6, .4, -.2, .42, ry); }
    const M = new Site(35, ground(35, 29), 29, -.4); for (const a of [-1, 1]) for (const b of [-1, 1]) { M.put(SHAPE.cyl(.04, .05, 2.5, 8), a * 1.5, 1.25, b * 1.2, {}, { layer: 'wood', color: '#6E5438' }); M.post(a * 1.5, b * 1.2, .07, 0, 2.4); }
    M.brick(3.4, .04, 2.8, 0, 2.5, 0, { layer: 'cloth', color: '#5E7C6A', uvs: .8 }, { rz: .05 }).brick(1.7, .07, .9, 0, .82, 0, { layer: 'wood', color: '#94764E', uvs: .8 }).brick(.8, .012, .55, .1, .865, 0, { layer: 'plain', color: '#DCCFA6' }, { ry: .2 }); for (const a of [-1, 1]) for (const b of [-1, 1]) M.brick(.08, .8, .08, a * .75, .4, b * .36, { layer: 'wood', color: '#6E5438' }); M.wall(0, 0, 1.7, .9, 0, .86); guard(M, 0, 0, 3.4, 2.8, 2.36, 2.62);
    shafts.push([28, .9, 25, 1.2, 15], [32, .9, 27, .8, 14]);
  }
  function treehouse() {
    const X = -26.5, Z = 2, y0 = ground(X, Z), Y = 4.4, S = new Site(X, 0, Z), wood = (c = '#8A6C48', o = {}) => ({ layer: 'wood', color: c, uvs: .7, bevel: .012, ...o }), r = seeded(301);
    for (let i = 0; i < 27; i++) { const x = -3.9 + i * .3; S.brick(.285, .09, 8, x, Y - .045, 0, wood(mixHex('#6F5538', '#9A7B53', r()), { moss: r() < .25 ? .35 : 0 }), { rx: r.in(-.002, .002), ry: r.in(-.006, .006) }); }
    for (const z of [-3.4, -1.2, 1.2, 3.4]) S.brick(8, .2, .16, 0, Y - .2, z, wood('#5F482E'));
    Walk.box(X, Z, 8.1, 8, Y - .3, Y);
    for (const [x, z] of [[-3.6, -3.6], [3.6, -3.6], [-3.6, 3.6], [3.6, 3.6], [3.6, 0], [0, 3.6]]) { const g = ground(X + x, Z + z) - .4; S.put(SHAPE.hose([[x, g, z], [x + .04, (g + Y) / 2, z - .03], [x, Y - .1, z]], .15, { rings: 6, sides: 10 }), 0, 0, 0, {}, { layer: 'bark', color: '#7B6146', own: true, uvs: .8, dark: [g + .3, 1.2, .55] }); Walk.post(X + x, Z + z, .17, g, Y); for (const q of [-1, 1]) if (Math.abs(x + q * 1.1) < 4) S.put(SHAPE.cyl(.055, .055, 1.6, 7), x + q * .55, Y - .75, z, { rz: q * -.78 }, wood('#6B5236')); }
    const rail = (x0, z0, x1, z1) => {
      const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 1.5)), ry = Math.atan2(-(z1 - z0), x1 - x0); for (let i = 0; i <= n; i++) S.put(SHAPE.cyl(.045, .055, 1.12, 8), lerp(x0, x1, i / n), Y + .5, lerp(z0, z1, i / n), {}, wood('#6B5236'));
      for (const h of [.5, .98]) for (let i = 0; i < n; i++) { const a = [lerp(x0, x1, i / n), Y + h, lerp(z0, z1, i / n)], b = [lerp(x0, x1, (i + 1) / n), Y + h, lerp(z0, z1, (i + 1) / n)]; S.put(SHAPE.pipe([a, [(a[0] + b[0]) / 2, Y + h - .07, (a[2] + b[2]) / 2], b], .022, 6, 5), 0, 0, 0, {}, { layer: 'thatch', color: '#C2A875' }); }
      Walk.box(X + (x0 + x1) / 2, Z + (z0 + z1) / 2, l, .12, Y, Y + 1, ry);
    };
    rail(-3.95, -3.95, 3.95, -3.95); rail(-3.95, -3.95, -3.95, 3.95); rail(3.95, -3.95, 3.95, -2.8); rail(3.95, -1.2, 3.95, 3.95); rail(-3.95, 3.95, 1.7, 3.95); rail(3.4, 3.95, 3.95, 3.95);
    const hx = -2.05, hz = 1.85, w = 3.5, d = 3.9, wall = (x, z, ww, dd) => { const n = Math.round((ww + dd) / .25), along = ww > dd; for (let i = 0; i < n; i++) { const t = (i + .5) / n - .5, h = r.in(2.05, 2.2); S.brick(along ? ww / n - .01 : .07, h, along ? .07 : dd / n - .01, x + (along ? t * ww : 0), Y + h / 2, z + (along ? 0 : t * dd), wood(mixHex('#7A5E3E', '#A08158', r()), { uvs: .6 })); } Walk.box(X + x, Z + z, Math.max(ww, .16), Math.max(dd, .16), Y, Y + 2.2); };
    wall(hx - w / 2, hz, .07, d); wall(hx, hz + d / 2 - .1, w, .07); wall(hx - .95, hz - d / 2, 1.6, .07); wall(hx + w / 2, hz + 1.3, .07, 1.3); wall(hx + w / 2, hz - 1.6, .07, .7);
    for (const s of [-1, 1]) { const P = SHAPE.box(w + .9, .16, 2.75, .05); S.put(P, hx, Y + 2.72, hz + s * 1.12, { rx: s * .52 }, { layer: 'thatch', color: '#A98C55', uvs: .75, moss: .35, bevel: .05 }); for (let i = 0; i < 16; i++) S.brick(.27, .08, r.in(.3, .55), hx - w / 2 - .3 + i * .28, Y + 2.02, hz + s * 2.42, { layer: 'thatch', color: '#8F7443', uvs: 1.1 }, { rx: s * r.in(.7, 1) }); }
    S.put(SHAPE.pipe([[hx - 2.3, Y + 3.42, hz], [hx + 2.3, Y + 3.44, hz]], .10, 4, 8), 0, 0, 0, {}, { layer: 'thatch', color: '#7E6538' }); Walk.box(X + hx, Z + hz, w + .6, d + .6, Y + 2.25, Y + 3.2); for (const s of [-1, 1]) { later('box', X + hx, Z + hz + s * 2.38, w + 1, .66, Y + 1.80, Y + 2.7); for (let i = 0; i < 4; i++) for (const e of [-1, 1]) later('box', X + hx + e * 2.12, Z + hz + s * (i + .5) * .6, .26, .62, Y + 2.72 + (1.12 - (i + 1) * .6) * .573 - .14, Y + 3.7); }
    crate(new Site(X, Y, Z), hx - 1.2, hz + 1.3, .6, .2); S.brick(1.3, .06, .6, hx + .3, Y + .03, hz + .9, { layer: 'cloth', color: '#A24B32', uvs: 1.2 }, { ry: .2 });
    const rx = 2.55, z1 = 4, z2 = 12.6, low0 = ground(X + rx, Z + z2), slope = Math.atan2(Y - low0, z2 - z1), L = Math.hypot(Y - low0, z2 - z1);
    for (const q of [-1, 1]) S.brick(.12, .18, L + .3, rx + q * .7, (Y + low0) / 2 - .13, (z1 + z2) / 2, wood('#5F482E'), { rx: slope }); for (let i = 0; i < 25; i++) { const t = (i + .5) / 25; S.brick(1.62, .07, .30, rx + r.in(-.02, .02), lerp(Y, low0, t) - .035, lerp(z1, z2, t), wood(mixHex('#74593A', '#9C7D55', r())), { rx: slope, ry: r.in(-.02, .02) }); if (i % 2) S.brick(1.5, .05, .06, rx, lerp(Y, low0, t) + .02, lerp(z1, z2, t), wood('#5F482E'), { rx: slope }); }
    Walk.ramp(X + rx, Z + (z1 + z2) / 2, 1.66, z2 - z1, null, Y, low0); Walk.box(X + rx, Z + z2 - .9, 1.5, 1.7, -1, low0 + .55);
    for (const q of [-1, 1]) { const pts = [0, .33, .66, 1].map(t => [rx + q * .82, lerp(Y, low0, t) + .95 - (t % 1 ? .04 : 0), lerp(z1, z2, t)]); S.put(SHAPE.pipe(pts, .022, 14, 5), 0, 0, 0, {}, { layer: 'thatch', color: '#C2A875' }); for (const t of [.02, .33, .66, .98]) S.put(SHAPE.cyl(.045, .055, 1.05, 8), rx + q * .82, lerp(Y, low0, t) + .45, lerp(z1, z2, t), {}, wood('#6B5236')); }
    const bx0 = X + 4, bx1 = -3, bz = 0, dip = t => lerp(Y, 4.5, t) - Math.sin(t * Math.PI) * .95, B = land, n = 60;
    for (let i = 0; i < n; i++) { if (i === 23 || i === 41) continue; const t = (i + .5) / n, x = lerp(bx0, bx1, t); B.brick(.26, .055, 1.45 + r.in(-.06, .06), x, dip(t) - .03, bz + r.in(-.03, .03), wood(mixHex('#74593A', '#A08158', r()), { moss: r() < .2 ? .3 : 0 }), { rz: Math.atan2(dip(t + .01) - dip(t - .01), (bx1 - bx0) * .02), ry: r.in(-.035, .035) }); }
    for (const q of [-1, 1]) {
      for (const [h, th] of [[.0, .03], [.95, .036]]) B.put(SHAPE.pipe(Array.from({ length: 13 }, (_, i) => [lerp(bx0, bx1, i / 12), dip(i / 12) + h - (h ? 0 : .06), bz + q * (h ? .82 : .66)]), th, 40, 6), 0, 0, 0, {}, { layer: 'thatch', color: '#B79B68' });
      for (let i = 1; i < 20; i++) { const t = i / 20, x = lerp(bx0, bx1, t); B.put(SHAPE.pipe([[x, dip(t) - .05, bz + q * .7], [x, dip(t) + .95, bz + q * .82]], .014, 2, 4), 0, 0, 0, {}, { layer: 'thatch', color: '#B79B68', hit: false }); }
      for (const [x, y] of [[bx0, Y], [bx1 + .15, 4.5]]) { B.put(SHAPE.cyl(.08, .095, 1.5, 10), x, y + .65, bz + q * .86, {}, wood('#5F482E')); Walk.post(x, bz + q * .86, .1, y - 1, y + 1.4); }
      for (let i = 0; i < 10; i++) { const a = i / 10, b = (i + 1) / 10, m = (a + b) / 2; Walk.box(lerp(bx0, bx1, m), bz + q * .86, (bx1 - bx0) / 10, .1, dip(m) - .25, dip(m) + .9); }
    }
    for (let i = 0; i < 12; i++) { const a = i / 12, b = (i + 1) / 12; Walk.ramp(lerp(bx0, bx1, (a + b) / 2), bz, 1.5, (bx1 - bx0) / 12 + .02, null, dip(a), dip(b), Math.PI / 2); }
  }
  function hollowLog() {
    const S = new Site(-5, ground(-5, 31), 31, .06), len = 9.4, ro = 1.78, ri = 1.46, cy = 1.02, cols = 26, n = 34, rough = (x, a, r) => r * (1 + noise3(x * .5, Math.cos(a) * 1.6, Math.sin(a) * 1.6) * .06);
    const knot = (i, j) => { const a = j / n * TAU, x = lerp(-len / 2 - noise2(Math.cos(a) * 2 + 8, Math.sin(a) * 2) * .55, len / 2 + noise2(Math.cos(a) * 2, Math.sin(a) * 2 + 8) * .55, i / cols); return Math.hypot((x + .2 - 1.5) / 1.1, (a + .1 - 1.15) / .42) < 1; };
    const tube = (r, flip, look) => { const P = [], U = [], I = []; for (let i = 0; i <= cols; i++) for (let j = 0; j <= n; j++) { const a = j / n * TAU, e = noise2(Math.cos(a) * 2 + 8, Math.sin(a) * 2) * .55, x = lerp(-len / 2 - e, len / 2 + noise2(Math.cos(a) * 2, Math.sin(a) * 2 + 8) * .55, i / cols), q = rough(x, a, r); P.push(x, cy + Math.sin(a) * q, Math.cos(a) * q); U.push(a / TAU * 9, x); if (i < cols && j < n) { if (knot(i, j)) continue; const k = i * (n + 1) + j; flip ? I.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2) : I.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); S.put(g, 0, 0, 0, {}, { own: true, uvs: .55, ...look }); return P; };
    S.put(hem(tube(ro, true, { layer: 'bark', color: '#7C664A', moss: 1, dark: [S.y, 1.2, .5] }), tube(ri, false, { layer: 'wood', color: '#A07C50', ao: .8 }), cols, n, (i, j) => i < 0 || i >= cols || !knot(i, (j + n) % n)), 0, 0, 0, {}, { layer: 'wood', color: '#B08E5E', own: true, uvs: .6 });
    for (const e of [-1, 1]) for (const [m, q, w, y0, y1] of [[0, 1.42, .5, -.5, 2.0], [Math.PI, -1.42, .5, -.5, 2.0], [.75, 1.12, .55, 1.95, 2.55], [Math.PI - .75, -1.12, .55, 1.95, 2.55], [Math.PI / 2, 0, 1.9, 2.33, 2.8]]) { let far = 0; for (let a = m - .6; a <= m + .6; a += .1) far = Math.max(far, (e < 0 ? noise2(Math.cos(a) * 2 + 8, Math.sin(a) * 2) : noise2(Math.cos(a) * 2, Math.sin(a) * 2 + 8)) * .55); if (far > .02) guard(S, e * (len / 2 + far / 2), q, far + .06, w, y0, y1); }
    for (const e of [-1, 1]) { const P = [], I = [], U = []; for (let j = 0; j <= n; j++) { const a = j / n * TAU, x = e < 0 ? -len / 2 - noise2(Math.cos(a) * 2 + 8, Math.sin(a) * 2) * .55 : len / 2 + noise2(Math.cos(a) * 2, Math.sin(a) * 2 + 8) * .55; for (const r of [ri, ro]) { const q = rough(x, a, r); P.push(x, cy + Math.sin(a) * q, Math.cos(a) * q); U.push(a * 2, r); } if (j < n) { const k = j * 2; e > 0 ? I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3) : I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); S.put(g, 0, 0, 0, {}, { layer: 'wood', color: '#B08E5E', own: true, uvs: .6 }); }
    for (const q of [-1, 1]) S.wall(0, q * 1.42, len, .5, -.5, 2.0); S.wall(0, 0, len, 1.9, 2.33, 2.8); for (const q of [-1, 1]) S.wall(0, q * 1.12, len, .55, 1.95, 2.55);
    S.put(SHAPE.hose([[4.4, 1.6, .9], [5.4, 1.9, 1.8], [6.3, 1.2, 2.7], [6.9, .1, 3.2]], t => .34 - t * .16, { rings: 10, sides: 12 }), 0, 0, 0, {}, { layer: 'bark', color: '#7C664A', own: true, uvs: .8, moss: .9 }); stops([[4.4, 1.6, .9], [5.4, 1.9, 1.8], [6.3, 1.2, 2.7], [6.9, .1, 3.2]], t => .34 - t * .16, S);
    for (const [x, z, k] of [[-2.6, 1, .8], [-2.2, 1.15, .5], [2.9, -1.05, .9]]) { const [X, Z] = S.at(x, z); glowcap(X, S.y, Z, k); } shade.push([-7, 31, 1.7, 3], [-3, 31, 1.7, 3]);
  }
  function logBridge() {
    const S = new Site(-22.6, 0, 17.6, Math.atan2(.64, .77)), l = 13; S.put(SHAPE.hose([[0, -.02, -l / 2], [.1, .08, -2], [-.08, .06, 2], [0, .04, l / 2]], (t, a) => .56 + .03 * Math.sin(a * 5 + t * 9) - t * .06, { rings: 22, sides: 20 }), 0, 0, 0, {}, { layer: 'bark', color: '#80694C', own: true, uvs: .7, moss: 1 });
    S.wall(0, 0, .95, l, -1.4, .58); for (const [z, a] of [[-3.4, .9], [2.8, -1.1]]) S.put(SHAPE.hose([[0, .3, 0], [a * .9, .9, .2], [a * 1.5, 1.5, .1]], t => .13 - t * .06, { rings: 5, sides: 8 }), 0, 0, z, {}, { layer: 'bark', color: '#80694C', own: true, uvs: 1, moss: .5 });
  }
  const greens = r => { const v = r.in(.78, 1.16), y = r.in(-.14, .2); return [v * (1 + y), v, v * (1 - y * .7)]; };
  function crown(cx, cy, cz, rad, n, r, { flat = .5, size = [1.2, 1.95], kinds = ['crownA', 'crownB', 'crownA'], tint = greens(r) } = {}) {
    const mid = V3(cx, cy - rad * .5, cz), c = V3(), a = V3(), b = V3(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < n; i++) {
      const u = r() * TAU, v = Math.acos(r.in(-.55, 1)), d = rad * (.55 + .45 * Math.cbrt(r())); c.set(cx + Math.sin(v) * Math.cos(u) * d, cy + Math.cos(v) * d * flat, cz + Math.sin(v) * Math.sin(u) * d);
      e.set(-Math.PI / 2 + r.in(-.75, .75), r() * TAU, r.in(-.75, .75), 'YXZ'); q.setFromEuler(e); const s = r.in(...size); a.set(s, 0, 0).applyQuaternion(q); b.set(0, s, 0).applyQuaternion(q);
      const k = r.in(.82, 1.15); leaf.card(r.pick(kinds), c, a, b, { puff: mid, tint: tint.map(t => t * k), ao: [.86, .86], sway: [1.5, 1.5], phase: r(), flip: r() < .5 });
    }
    shade.push([cx, cz, rad * .92, .75]);
  }
  function trunk(x, z, H2, R, r, { roots = 0, spread = 2, lean = .03, sides = 32, moss = .75, color = mixHex('#85735A', '#A08D70', r()), taper = .5 } = {}) {
    const y0 = ground(x, z) - .5, ys = [0, .3, .55, .8, 1.1, 1.5, 2, 2.6, 3.4, 4.5, 6, 8, 10.5, 13, H2].filter((h, i, a) => h < H2 || i === a.length - 1), ang = r() * TAU, lx = Math.cos(ang) * lean, lz = Math.sin(ang) * lean, off = r() * 40;
    const fins = Array.from({ length: roots }, (_, i) => ({ a: (i + r.in(-.22, .22)) / roots * TAU, l: spread * r.in(.65, 1.15), h: spread * r.in(1.15, 1.7), p: r.in(26, 44) })), n = sides + 1, P = [], U = [], I = [], reps = Math.max(1, Math.round(R * TAU * .45));
    const wide = (y, a) => { let q = R * lerp(1, taper, Math.min(1, y / H2)) * (1 + noise3(Math.cos(a) * 1.3 + off, y * .35, Math.sin(a) * 1.3) * .10) + R * .25 * Math.exp(-y * 1.1); for (const f of fins) { const e = y - .5; if (e < f.h) q += f.l * Math.max(0, Math.cos(a - f.a)) ** f.p * (1 - Math.max(0, e) / f.h) ** 2.1; } return q; };
    ys.forEach((y, i) => { for (let j = 0; j <= sides; j++) { const a = j / sides * TAU, q = wide(y, a); P.push(x + lx * y + Math.cos(a) * q, y0 + y, z + lz * y + Math.sin(a) * q); U.push(j / sides * reps, y * .45); if (i < ys.length - 1 && j < sides) { const k = i * n + j; I.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const N2 = g.attributes.normal; for (let i = 0; i < ys.length; i++) { const a = i * n, b = a + sides, v = V3(N2.getX(a) + N2.getX(b), N2.getY(a) + N2.getY(b), N2.getZ(a) + N2.getZ(b)).normalize(); N2.setXYZ(a, v.x, v.y, v.z); N2.setXYZ(b, v.x, v.y, v.z); }
    solid.add(g, place(), { layer: 'bark', color, own: true, uvs: 1, moss, dark: [y0 + .4, 1.6, .5] }); Walk.post(x, z, R * 1.04, y0, y0 + H2);
    const end = (ys.length - 1) * n, CP = [x + lx * H2, y0 + H2 + R * taper * .35, z + lz * H2], CU = [0, 0], CI = []; for (let j = 0; j <= sides; j++) { const a = j / sides * TAU; CP.push(P[(end + j) * 3], P[(end + j) * 3 + 1], P[(end + j) * 3 + 2]); CU.push(Math.cos(a) * R * taper, Math.sin(a) * R * taper); if (j < sides) CI.push(0, j + 2, j + 1); }
    const lid = new THREE.BufferGeometry(); lid.setAttribute('position', new THREE.Float32BufferAttribute(CP, 3)); lid.setAttribute('uv', new THREE.Float32BufferAttribute(CU, 2)); lid.setIndex(CI); lid.computeVertexNormals(); solid.add(lid, place(), { layer: 'bark', color, own: true, uvs: 1, moss, hit: false });
    for (const f of fins) for (const t of [.22, .5, .76]) { const h = f.h * (1 - t ** (1 / 2.1)); if (h > .3) Walk.post(x + Math.cos(f.a) * (R + f.l * t), z + Math.sin(f.a) * (R + f.l * t), .24 - t * .1, y0, y0 + .5 + h); }
    for (const f of fins) later('post', x + Math.cos(f.a) * (R + f.l * .10), z + Math.sin(f.a) * (R + f.l * .10), .18 + f.l * .10, y0, y0 + .5 + f.h * .66);
    return { top: V3(x + lx * H2, y0 + H2, z + lz * H2), color, y0, at: h => V3(x + lx * h, y0 + h, z + lz * h) };
  }
  function giant(x, z, { R = .85, H: tall = 17, roots = 6, spread = 1.9, wide = 7, seed = Math.round(x * 41 + z * 23), vines = 5, cards = 84 } = {}) {
    const r = seeded(seed), t = trunk(x, z, tall, R, r, { roots, spread, moss: .85 }), n = 5 + Math.floor(r() * 2), tint = greens(r);
    crown(t.top.x, t.top.y + .8, t.top.z, wide * .55, Math.round(cards * .28), r, { tint });
    for (let i = 0; i < n; i++) {
      const a = (i + r.in(-.25, .25)) / n * TAU, s = t.at(tall * r.in(.66, .95)), l = wide * r.in(.6, .95), e = V3(s.x + Math.cos(a) * l, s.y + r.in(1.3, 3), s.z + Math.sin(a) * l), m = V3((s.x + e.x) / 2, s.y + r.in(.2, .9), (s.z + e.z) / 2);
      solid.add(SHAPE.hose([s, m, e].map(p => [p.x, p.y, p.z]), q => R * .36 * (1 - q * .78), { rings: 7, sides: 9 }), place(), { layer: 'bark', color: t.color, own: true, uvs: .8, moss: .8, hit: false }); crown(e.x, e.y + .3, e.z, wide * r.in(.36, .48), Math.round(cards * .72 / n), r, { tint });
      if (r() < .8) for (let k = 0; k < 2; k++) { const f = r.in(.3, .85), p = V3().lerpVectors(s, e, f); p.y = lerp(m.y, e.y, f) - .1; hangMoss(p, a, r); }
    }
    for (let i = 0; i < vines; i++) {
      const a = r() * TAU, d = r.in(1.6, wide * .72), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, top = t.y0 + tall * r.in(.72, .9), end = r() < .4 ? ground(px, pz) + r.in(.1, .5) : top - r.in(4, 8);
      if (r() < .55) creeper(px, pz, top, Math.max(end, ground(px, pz) + 2.3), r); else { const pts = [[px, top, pz], [px + r.in(-.4, .4), lerp(top, end, .4), pz + r.in(-.4, .4)], [px + r.in(-.7, .7), lerp(top, end, .8), pz + r.in(-.7, .7)], [px + r.in(-.5, .5), end, pz + r.in(-.5, .5)]], w = .035 + r() * .03; solid.add(SHAPE.hose(pts, w, { rings: 14, sides: 6 }), place(), { layer: 'bark', color: '#6E5A40', own: true, uvs: 2, moss: .4, hit: false }); stops(pts, w); }
    }
    for (let i = 0; i < 7; i++) { const a = r() * TAU, h = r.in(1, tall * .55), p = t.at(h), q = R * (1.05 - .4 * h / tall) + .06, o = V3(Math.cos(a), .2, Math.sin(a)).normalize(), s = r.in(.4, .75), side = V3(-Math.sin(a), 0, Math.cos(a)); leaf.card(r() < .5 ? 'shrub' : 'monstera', V3(p.x + Math.cos(a) * (q + s * .28), p.y, p.z + Math.sin(a) * (q + s * .28)), side.clone().multiplyScalar(s), V3(Math.cos(a) * .5, .8, Math.sin(a) * .5).multiplyScalar(s), { normal: o, tint: greens(r), sway: [.1, .5], phase: r(), ao: [.55, 1] }); }
    return t;
  }
  function hangMoss(p, a, r) { const s = r.in(.7, 1.3); leaf.card('fringe', V3(p.x, p.y - s * .42, p.z), V3(Math.cos(a) * s, 0, Math.sin(a) * s), V3(0, s * .5, 0), { tint: [.95, 1, .75], ao: [.9, .7], sway: [1.6, .1], phase: r(), normal: V3(-Math.sin(a), .5, Math.cos(a)) }); }
  function creeper(x, z, top, end, r) { const n = Math.max(2, Math.round((top - end) / 2.6)), w = r.in(.45, .7), tint = greens(r); for (let i = 0; i < n; i++) { const a = r() * TAU, y1 = lerp(top, end, i / n), y2 = lerp(top, end, (i + 1) / n) - .12, m = V3(x + Math.sin(i) * .08, (y1 + y2) / 2, z), sw = [lerp(.3, 2.2, (i + 1) / n), lerp(.3, 2.2, i / n)]; for (const q of [0, 1.57]) leaf.card('vine', m, V3(Math.cos(a + q) * w * .62, 0, Math.sin(a + q) * w * .62), V3(0, (y1 - y2) / 2, 0), { tint, ao: [1, .85], sway: sw, phase: r(), normal: V3(-Math.sin(a + q), .6, Math.cos(a + q)) }); } }
  function edgeTree(x, z, r) {
    const tall = r.in(10, 15), y = ground(x, z) - .6, R = r.in(.26, .5), a = r() * TAU, l = r.in(0, .06) * tall, tx = x + Math.cos(a) * l, tz = z + Math.sin(a) * l, pts = [[x, y, z], [lerp(x, tx, .4), y + tall * .5, lerp(z, tz, .4)], [tx, y + tall, tz]]; stops(pts, t => R * (1.25 - t * .75)); solid.add(SHAPE.hose(pts, t => R * (1.25 - t * .75), { rings: 6, sides: 9 }), place(), { layer: 'bark', color: mixHex('#7D6B52', '#A08C6E', r()), own: true, uvs: .7, moss: .7, dark: [y + .5, 2, .5] });
    crown(tx, y + tall, tz, r.in(3, 4.4), 17, r, { size: [1.7, 2.5], kinds: ['far', 'crownA'], flat: .62 }); if (r() < .5) crown(tx + r.in(-2, 2), y + tall * .68, tz + r.in(-2, 2), 2.3, 8, r, { size: [1.3, 2], flat: .5 });
  }
  const arcing = (x, y, z, a, out, up, droop, n) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return V3(x + Math.cos(a) * out * t, y + up * t - droop * t * t, z + Math.sin(a) * out * t); });
  const plants = {
    fern(x, z, s, r, to = low) { const y = ground(x, z) - .03, n = 8 + Math.floor(r() * 4), tint = greens(r), o = r() * TAU, at = V3(x, y, z); for (let i = 0; i < n; i++) { const a = o + (i + r.in(-.2, .2)) / n * TAU, l = s * r.in(.8, 1.12), hi = r.in(.6, 1.15); to.strip('fern', arcing(x, y, z, a, l * .86, l * hi, l * (hi * .72 + .1), 5), l * .40, { tint, phase: r(), at, fold: .16, sway: [0, .9], ao: [.32, 1] }); } if (s > .95) Hide.add(x, y + s * .35, z, s * .55, .7); },
    grass(x, z, s, r) { const y = ground(x, z) - .04, tint = greens(r).map((v, i) => v * [1.08, 1, .8][i]), at = V3(x, y, z), o = r() * 3; for (let i = 0; i < 3; i++) { const a = o + i * 1.047 + r.in(-.2, .2), w = s * r.in(.42, .56), h = s * r.in(.40, .56), q = r.in(-.25, .25); low.card('grass', V3(x + r.in(-.08, .08) * s, y + h, z + r.in(-.08, .08) * s), V3(Math.cos(a) * w, 0, Math.sin(a) * w), V3(-Math.sin(a) * h * q, h, Math.cos(a) * h * q), { tint, ao: [.4, 1.05], sway: [0, 1.1], phase: r(), normal: V3(-Math.sin(a) * .5, 1, Math.cos(a) * .5), at, flip: r() < .5 }); } },
    clover(x, z, s, r) { const y = ground(x, z) - .03, tint = greens(r), at = V3(x, y, z), o = r() * 3; for (let i = 0; i < 3; i++) { const a = o + i * 1.05, w = s * .5, h = s * .27, q = r.in(.2, .7) * (i % 2 ? 1 : -1); low.card('clover', V3(x - Math.sin(a) * h * q, y + h * .92, z + Math.cos(a) * h * q), V3(Math.cos(a) * w, 0, Math.sin(a) * w), V3(-Math.sin(a) * h * q, h, Math.cos(a) * h * q), { tint, ao: [.4, 1], sway: [0, .5], phase: r(), normal: V3(0, 1, 0), at }); } },
    shrub(x, z, s, r, to = leaf) { const y = ground(x, z) - .05, tint = greens(r), at = V3(x, y, z), o = r() * 3; for (let i = 0; i < 6; i++) { const a = o + i * 1.047, w = s * r.in(.55, .72), h = s * r.in(.48, .64), q = r.in(.25, .6), d = s * .18; to.card('shrub', V3(x - Math.sin(a) * (d + h * q), y + h * .93, z + Math.cos(a) * (d + h * q)), V3(Math.cos(a) * w, 0, Math.sin(a) * w), V3(-Math.sin(a) * h * q * 1.6, h, Math.cos(a) * h * q * 1.6), { tint, ao: [.36, 1.05], sway: [0, .7], phase: r(), puff: V3(x, y, z), at, flip: r() < .5 }); } Hide.add(x, y + s * .5, z, s * .72); },
    big(kind, x, z, s, r, n = 7) {
      const y = ground(x, z) - .03, tint = greens(r), at = V3(x, y, z), o = r() * TAU;
      for (let i = 0; i < n; i++) { const a = o + (i + r.in(-.25, .25)) / n * TAU, h = s * r.in(.45, 1.05), out = s * r.in(.28, .62), ph = r(), l = s * r.in(.55, .8), tip = V3(x + Math.cos(a) * out, y + h, z + Math.sin(a) * out); leaf.strip('stem', [V3(x, y, z), V3(x + Math.cos(a) * out * .4, y + h * .62, z + Math.sin(a) * out * .4), tip], .035 * s, { tint, phase: ph, at, sway: [0, .7], ao: [.4, .9], fold: 0 }); const d = r.in(.35, .8); leaf.strip(kind, [0, .34, .67, 1].map(t => V3(tip.x + Math.cos(a) * l * t * .86, tip.y + l * (.10 * Math.sin(t * 3) - d * t * t * .75), tip.z + Math.sin(a) * l * t * .86)), l * .98, { tint: tint.map(v => v * r.in(.9, 1.1)), phase: ph, at, sway: [.7, 1.3], ao: [.8, 1.05], fold: .14, up: .4 }); }
      Hide.add(x, y + s * .55, z, s * .72);
    },
    banana(x, z, s, r) {
      const y = ground(x, z) - .1, h = s * r.in(1.5, 2.2), n = 8, tint = greens(r).map(v => v * 1.05), at = V3(x, y, z), la = r() * TAU, tx = x + Math.cos(la) * .2, tz = z + Math.sin(la) * .2; solid.add(SHAPE.hose([[x, y, z], [x, y + h * .5, z], [tx, y + h, tz]], t => .15 * s * (1 - t * .5), { rings: 5, sides: 10 }), place(), { layer: 'thatch', color: '#8A9A4C', own: true, uvs: 1.2, dark: [y, .8, .5] }); Walk.post(x, z, .15 * s, y, y + h);
      for (let i = 0; i < n; i++) { const a = i / n * TAU + r.in(-.3, .3), l = s * r.in(1.7, 2.5), up = r.in(.55, 1.15); leaf.strip('banana', arcing(tx, y + h - .12, tz, a, l * .80, l * up, l * (up * .75 + .28), 7), l * .30, { tint: tint.map(v => v * r.in(.88, 1.12)), phase: r(), at, sway: [0, 2.0], ao: [.55, 1.08], fold: .20, up: .35 }); } Hide.add(x, y + h * .9, z, s * .9, .7); shade.push([x, z, 1.5 * s, .35]);
    },
    palmette(x, z, s, r) { const y = ground(x, z) - .05, n = 9, tint = greens(r), at = V3(x, y, z), o = r() * TAU; for (let i = 0; i < n; i++) { const a = o + (i + r.in(-.2, .2)) / n * TAU, l = s * r.in(1.4, 2.0), up = r.in(.5, 1.2); leaf.strip('palm', arcing(x, y, z, a, l * .78, l * up, l * (up * .66 + .16), 6), l * .40, { tint, phase: r(), at, sway: [0, 1.4], ao: [.35, 1.05], fold: -.16, up: .5 }); } Hide.add(x, y + s * .7, z, s * .92); },
    palm(x, z, s, r) {
      const y = ground(x, z) - .3, h = s * r.in(6.5, 9.5), a0 = r() * TAU, l0 = r.in(.4, 1.8), tx = x + Math.cos(a0) * l0, tz = z + Math.sin(a0) * l0, tint = greens(r), pts = [[x, y, z], [lerp(x, tx, .18), y + h * .4, lerp(z, tz, .18)], [lerp(x, tx, .6), y + h * .75, lerp(z, tz, .6)], [tx, y + h, tz]]; stops(pts, .21 * s); solid.add(SHAPE.hose(pts, (t, a) => (.20 + .10 * Math.exp(-t * 14)) * s * (1 - t * .3) * (1 + .05 * Math.sin(t * h * 16)), { rings: 34, sides: 10 }), place(), { layer: 'bark', color: '#A39478', own: true, uvs: .9, moss: .35, dark: [y + .3, 1, .55] }); Walk.post(x, z, .24 * s, y, y + h);
      for (let i = 0; i < 15; i++) { const a = i / 15 * TAU + r.in(-.15, .15), l = s * r.in(2.6, 3.5), up = r.in(-.05, .75); leaf.strip('palm', arcing(tx, y + h - .1, tz, a, l * .82, l * up, l * (up * .55 + .52), 7), l * .34, { tint: tint.map(v => v * r.in(.88, 1.1)), phase: r(), sway: [0, 2.6], ao: [.6, 1.08], fold: -.22, up: .4 }); }
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; solid.add(SHAPE.ball(.13, 10, 8), place(tx + Math.cos(a) * .2, y + h - .28, tz + Math.sin(a) * .2, { sy: 1.15 }), { layer: 'thatch', color: '#6E5230', uvs: 2, hit: false }); } shade.push([tx, tz, 2.6 * s, .5]);
    },
    treefern(x, z, s, r) { const y = ground(x, z) - .1, h = s * r.in(1.5, 2.7), tint = greens(r), n = 12, at = V3(x, y, z); solid.add(SHAPE.hose([[x, y, z], [x + .05, y + h * .5, z], [x, y + h, z + .05]], .11 * s, { rings: 5, sides: 9 }), place(), { layer: 'thatch', color: '#5B452C', own: true, uvs: 1.4, moss: .3, dark: [y, .8, .55] }); Walk.post(x, z, .13, y, y + h); for (let i = 0; i < n; i++) { const a = i / n * TAU + r.in(-.15, .15), l = s * r.in(1.4, 1.9), up = r.in(.2, .6); leaf.strip('fern', arcing(x, y + h, z, a, l * .88, l * up, l * (up * .8 + .22), 6), l * .40, { tint, phase: r(), at, sway: [0, 1.5], ao: [.5, 1.08], fold: .14 }); } shade.push([x, z, 1.4 * s, .4]); },
    helico(x, z, s, r) { const y = ground(x, z) - .03, tint = greens(r), at = V3(x, y, z); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r.in(-.3, .3), l = s * r.in(1, 1.5); leaf.strip('banana', arcing(x, y, z, a, l * .5, l * 1.05, l * .32, 5), l * .30, { tint, phase: r(), at, sway: [0, 1.1], ao: [.35, 1.05], fold: .2 }); } for (let i = 0; i < 3; i++) { const a = r() * TAU, h = s * r.in(1, 1.35); leaf.card('helico', V3(x + Math.cos(a) * .22 * s, y + h * .72, z + Math.sin(a) * .22 * s), V3(-Math.sin(a) * .17 * s, 0, Math.cos(a) * .17 * s), V3(Math.cos(a) * .05, h * .42, Math.sin(a) * .05), { tint: [1.25, 1.1, 1], sway: [.4, 1.1], phase: r(), normal: V3(Math.cos(a), .6, Math.sin(a)), at, ao: [.8, 1.1] }); } Hide.add(x, y + s * .6, z, s * .6); },
    bloom(x, z, s, r) { plants.shrub(x, z, s * .85, r); const y = ground(x, z), at = V3(x, y, z); for (let i = 0; i < 4; i++) { const a = r() * TAU, d = s * r.in(.1, .42), h = s * .34; leaf.card('bloom', V3(x + Math.cos(a) * d, y + s * r.in(.72, .98), z + Math.sin(a) * d), V3(-Math.sin(a) * h * .62, 0, Math.cos(a) * h * .62), V3(Math.cos(a) * h * .3, h, Math.sin(a) * h * .3), { tint: [1.1, 1.08, 1.05], sway: [.5, .8], phase: r(), normal: V3(Math.cos(a) * .6, 1, Math.sin(a) * .6), at }); } },
    bamboo(x, z, s, r) {
      const n = 9 + Math.floor(r() * 5), y = ground(x, z) - .2, tint = greens(r).map((v, i) => v * [1.1, 1.05, .75][i]);
      for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .55 * s, h = r.in(5, 7.6) * s, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, l = r.in(.2, 1.3), qx = px + Math.cos(a) * l, qz = pz + Math.sin(a) * l, c = mixHex('#7F9A45', '#B4AE5C', r()); solid.add(SHAPE.hose([[px, y, pz], [lerp(px, qx, .15), y + h * .4, lerp(pz, qz, .15)], [lerp(px, qx, .5), y + h * .75, lerp(pz, qz, .5)], [qx, y + h, qz]], t => .042 * s * (1 - t * .6) * (1 + .22 * Math.max(0, Math.cos(t * h * 9)) ** 24), { rings: 26, sides: 7 }), place(), { layer: 'plain', color: c, gloss: .45, dark: [y + .2, 1.2, .5] }); for (let k = 0; k < 4; k++) { const t = r.in(.42, 1), b = r() * TAU, w = r.in(.5, .85) * s; leaf.card('bamboo', V3(lerp(px, qx, t * t) + Math.cos(b) * w * .7, y + h * t, lerp(pz, qz, t * t) + Math.sin(b) * w * .7), V3(-Math.sin(b) * w, 0, Math.cos(b) * w), V3(Math.cos(b) * w, w * .35, Math.sin(b) * w), { tint, sway: [1, 2.4], phase: r(), puff: V3(x, y + h * .5, z), ao: [.75, 1.05] }); } }
      Walk.post(x, z, .46 * s, y, y + 6); later('post', x, z, .46 * s + .16, y + 2.05, y + 6); shade.push([x, z, 1.6 * s, .55]); Hide.add(x, y + 1.2, z, .9 * s, 1.2);
    },
  };
  const bumps = (x, z, r) => Walk.push({ x, y: ground(x, z), z }, r, 2.2, .12);
  const CLEAR = [[2, 17.5, 5.2], [-24, 14.6, 1.6], [2, -15.5, 3], [27.6, 27.4, 3.6], [14, -38.5, 5.6], [29.5, 24, 2]];
  const INSIDE = [[2, 0, 9.8, 9.8], [2, 0, 2.6, 14.6], [-5, 31, 5.4, 1.9], [30.4, -6, 6.6, 3.2], [14, -44.5, 3.6, 4], [31.6, 30.4, 2.3, 2.8], [24.4, 31.6, 2.3, 2.6], [35, 29, 2, 1.8]];
  const open2 = (x, z, r, way = .30) => { if (trail(x, z) > way || toRiver(x, z) < .9 + r * .4) return false; for (const [cx, cz, w, d] of INSIDE) if (Math.abs(x - cx) < w && Math.abs(z - cz) < d) return false; for (const [cx, cz, cr] of CLEAR) if (Math.hypot(x - cx, z - cz) < cr) return false; return !bumps(x, z, r); };
  function scatter(count, r, apart, fn, { way = .3, room = .3, edge = 47.5, where } = {}) {
    const cell = Math.max(apart, .5), grid = new Map(); let left = count, tries = count * 14;
    while (left > 0 && tries-- > 0) {
      const x = r.in(-edge, edge), z = r.in(-edge, edge); if (where && r() > where(x, z)) continue; const i = Math.floor(x / cell), j = Math.floor(z / cell); let close = false;
      for (let a = -1; a <= 1 && !close; a++) for (let b = -1; b <= 1; b++) { const q = grid.get((i + a) * 1000 + j + b); if (q && q.some(p => (p[0] - x) ** 2 + (p[1] - z) ** 2 < apart * apart)) { close = true; break; } }
      if (close || !open2(x, z, room, way)) continue; const k = i * 1000 + j; if (!grid.has(k)) grid.set(k, []); grid.get(k).push([x, z]); fn(x, z, r); left--;
    }
  }
  const GIANTS = [[36, -29, 1.35, 20, 8, 2.7], [-28.9, .1, 1.3, 18, 4, 1.2], [15, 17, .9, 18, 6, 2], [-12, 22, .85, 17, 6, 1.9], [-19, -9, .9, 18, 6, 2.1], [21, -20, .85, 17, 6, 1.9], [-22, -22, .8, 16, 6, 1.8], [40, 8, .9, 18, 6, 2], [18, 34, .85, 17, 6, 1.9], [-38, 14, .9, 18, 6, 2.1], [-8, 41, .8, 16, 5, 1.7], [38, 38, .9, 17, 6, 2], [-41, -14, .85, 17, 6, 1.9], [-10, -36, .85, 17, 6, 1.9], [28, -40, .8, 16, 5, 1.7], [18, 6.5, .7, 16, 5, 1.6], [-41, 40, .8, 16, 5, 1.8], [42, -14, .8, 16, 5, 1.8], [-3.5, -28, .6, 15, 5, 1.3], [7, 31.5, .65, 15, 5, 1.4], [-34, -39, .8, 16, 5, 1.7], [-17, 41, .7, 15, 5, 1.5], [33, 14, .7, 15, 5, 1.5], [-9.5, 12, .6, 15, 5, 1.2]];
  function plant() {
    const r = seeded(4242), damp2 = (x, z) => .35 + .65 * smooth(9, 1.5, toRiver(x, z)), lush = (x, z) => .3 + .7 * smooth(-.2, .35, fbm2(x * .09 + 9, z * .09 + 2, 2));
    for (const [x, z, R, H2, roots, spread] of GIANTS) giant(x, z, { R, H: H2, roots, spread, wide: 5.5 + R * 2.4, cards: 74 + R * 16 });
    for (const [x, z] of [[-29.5, 34.6], [-32.8, 34.2], [-36.4, 35], [-37.6, 38], [-36.6, 41.4], [-33, 42.4], [-29.4, 41.4], [-27.4, 37.6], [-31.2, 31.6], [-35, 31.4], [-25.6, 33.4], [-25.2, 40.6], [-39.8, 33.8], [-22.5, 37.8], [-23, 32.2]]) plants.bamboo(x, z, r.in(.85, 1.1), r);
    scatter(26, r, 5, (x, z) => plants.palm(x, z, r.in(.85, 1.15), r), { room: .8, way: .12 });
    scatter(40, r, 3.4, (x, z) => plants.banana(x, z, r.in(.85, 1.2), r), { room: .7, way: .14, where: damp2 }); scatter(30, r, 3.6, (x, z) => plants.treefern(x, z, r.in(.85, 1.2), r), { room: .6, way: .14 });
    scatter(74, r, 2.4, (x, z) => plants.palmette(x, z, r.in(.75, 1.15), r), { room: .7, way: .10 }); scatter(62, r, 2, (x, z) => plants.big('taro', x, z, r.in(.9, 1.6), r, 6), { room: .5, way: .16, where: damp2 }); scatter(74, r, 2, (x, z) => plants.big('monstera', x, z, r.in(.8, 1.4), r, 8), { room: .5, way: .16, where: lush });
    scatter(40, r, 2.4, (x, z) => plants.helico(x, z, r.in(.9, 1.3), r), { room: .5, way: .2 }); scatter(26, r, 3, (x, z) => plants.bloom(x, z, r.in(.9, 1.4), r), { room: .5, way: .2 }); scatter(210, r, 1.5, (x, z) => plants.shrub(x, z, r.in(.6, 1.25), r), { room: .45, way: .14 });
    scatter(720, r, .75, (x, z) => plants.fern(x, z, r.in(.45, 1.15), r), { room: .25, way: .24, where: lush }); scatter(1150, r, .5, (x, z) => plants.grass(x, z, r.in(.5, 1.1), r), { room: .1, way: .42 }); scatter(760, r, .5, (x, z) => plants.clover(x, z, r.in(.5, 1), r), { room: .1, way: .55, where: lush });
    const q = seeded(99), ring = (n, a, b, fn) => { for (let i = 0; i < n; i++) { const t = (i + q.in(-.35, .35)) / n * TAU, d = q.in(a, b), c = Math.cos(t), s = Math.sin(t), k = d / (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** .2, x = c * k, z = s * k; if (toRiver(x, z) < 1 || (x > -4 && x < 32 && z < -41 && z > -53)) continue; fn(x, z); } };
    ring(46, 49, 52, (x, z) => edgeTree(x, z, q)); ring(44, 55, 60, (x, z) => edgeTree(x, z, q)); ring(150, 46.4, 50, (x, z) => plants.shrub(x, z, q.in(1.2, 2.4), q)); ring(70, 46.6, 51, (x, z) => plants.palmette(x, z, q.in(1.1, 1.8), q)); ring(120, 50, 58, (x, z) => plants.shrub(x, z, q.in(1.8, 3.2), q)); ring(60, 46.4, 49, (x, z) => plants.big(q() < .5 ? 'taro' : 'monstera', x, z, q.in(1.2, 2), q, 6)); ring(110, 46, 48.5, (x, z) => plants.fern(x, z, q.in(.9, 1.5), q, leaf));
    ring(80, 61, 64.5, (x, z) => { const y = ground(x, z), a = Math.atan2(z, x) + Math.PI / 2, s = q.in(4, 6); for (const h of [.6, 1.7]) leaf.card('far', V3(x + q.in(-2, 2), y + s * h, z + q.in(-2, 2)), V3(Math.cos(a) * s, 0, Math.sin(a) * s), V3(0, s, 0), { tint: [.62, .74, .62], sway: [.5, .5], normal: V3(-x, 30, -z), ao: [.6, .9] }); });
    for (let i = 0; i < 34; i++) { const x = q.in(1, 27), z = q.in(-50, -43.5), s = q.in(1, 2.2), y = 9.4, a = q() * 3; if (Math.abs(x - 14) < 2.6 && z > -46) continue; for (let k = 0; k < 4; k++) leaf.card('shrub', V3(x, y + s * .6, z), V3(Math.cos(a + k * .8) * s, 0, Math.sin(a + k * .8) * s), V3(0, s * .8, 0), { tint: greens(q), ao: [.5, 1], sway: [0, .8], phase: q(), normal: V3(0, 1, .4) }); }
    for (let i = 0; i < 26; i++) { const x = q.in(2, 26), z = -41.4 + (Math.abs(x - 14) > 8 ? -1.6 : 0) + q.in(0, .5); if (Math.abs(x - 14) < 2.9) continue; creeper(x, z, q.in(7, 9), q.in(2.6, 5.5), q); }
    const gap = [[2, 3, 7.5], [2, 17, 4.5], [14, -34, 7], [28, 26, 5], [30, -5, 5], [-14, 2, 4], [-16, 10, 3], [-33, -28, 4.5], [0, -20, 4]];
    for (const [gx, gz, R] of GIANTS) for (let i = 0; i < 5; i++) { const a = q() * TAU, d = q.in(5.2, 9.5) * (.75 + R * .3), x = gx + Math.cos(a) * d, z = gz + Math.sin(a) * d; if (gap.some(([c, e, w]) => Math.hypot(x - c, z - e) < w + 2)) continue; crown(x, ground(gx, gz) + q.in(12.5, 16.5), z, q.in(2.2, 3.1), 11, q, { size: [1.2, 1.9], flat: .45 }); }
    for (let i = 0; i < 16; i++) { const x = q.in(-65, -58), z = q.in(21, 43), s = q.in(3, 5); for (const h of [.2, 1.3, 2.3]) leaf.card(h > 2 ? 'crownB' : 'far', V3(x, WATER + s * h, z), V3(q.in(-.3, .3) * s, 0, s), V3(0, s, 0), { tint: [.6, .72, .58], sway: [.4, .6], phase: q(), normal: V3(1, .5, 0), ao: [.6, .95] }); }
    for (const [x, z] of [[-55, 25.4], [-56, 36.5], [-60, 27], [-60.5, 37], [-51.5, 24.6], [-52, 35]]) edgeTree(x, z, q);
    for (let i = 0; i < 70; i++) { const l = Math.floor(q() * 3), e = [9, 7, 5][l] + .12, t = q.in(-e, e), side = Math.floor(q() * 4), y = (l + 1) * 1.5 + .02, s = q.in(.35, .75); if ((side < 2 && Math.abs(t) < 2.6) || (side > 1 && Math.abs(t) < 1.6)) continue; const [x, z, a] = side === 0 ? [t, e, 0] : side === 1 ? [t, -e, 0] : side === 2 ? [e, t, Math.PI / 2] : [-e, t, Math.PI / 2], n = side === 0 ? V3(0, .5, 1) : side === 1 ? V3(0, .5, -1) : side === 2 ? V3(1, .5, 0) : V3(-1, .5, 0); leaf.card('fringe', V3(2 + x + n.x * .06, y - s * .36, z + n.z * .06), V3(Math.cos(a) * s, 0, Math.sin(a) * s), V3(0, s * .40, 0), { normal: n, tint: [.9, 1, .75], ao: [.95, .7], sway: [.5, 0], phase: q() }); }
  }
  function river() {
    const rows = [], first = flow[0], rad = 6.9; for (let s = -6.6; s < 0; s += .55) rows.push({ x: first.x + first.tx * s, z: first.z + first.tz * s, tx: first.tx, tz: first.tz, w: Math.sqrt(Math.max(.2, rad * rad - s * s)), s });
    for (let i = 0; i < flow.length; i += 2) rows.push({ ...flow[i], w: Math.max(flow[i].w + 1.9, i < 14 ? rad : 0) });
    const across = 14, P = [], U = [], F = [], I = [], n = across + 1;
    rows.forEach((p, i) => { for (let j = 0; j <= across; j++) { const o = (j / across * 2 - 1) * p.w, x = p.x - p.tz * o, z = p.z + p.tx * o, fall = Math.hypot(x - 14, (z + 38.7) * 1.4); P.push(x, WATER, z); U.push(o, p.s); F.push(WATER - ground(x, z), lerp(1.15, .5, smooth(0, 9, p.s + 3)) * (1 - .35 * Math.abs(o) / p.w), Math.exp(-(fall * fall) / 9) * 1.1 + .12 * smooth(3, 1, p.w - 1.4)); if (i < rows.length - 1 && j < across) { const k = i * n + j; I.push(k, k + 1, k + n, k + 1, k + n + 1, k + n); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('flow', new THREE.Float32BufferAttribute(F, 3)); g.setIndex(I);
    const m = new THREE.Mesh(g, Look.water()); m.material.side = THREE.DoubleSide; m.renderOrder = 2; m.frustumCulled = false; return m;
  }
  function waterfall() {
    const out = new THREE.Group();
    for (let k = 0; k < 3; k++) {
      const P = [], U = [], I = [], a = 14, b = 22, w = 2.55 - k * .22; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const u = i / a * 2 - 1, v = j / b, fall = clamp((v - .12) / .88), y = v < .12 ? 9.45 - v : 9.33 - fall ** 1.7 * 9.9, z = -42.2 + Math.min(1, v / .12) * 1.5 + fall * (1.05 + k * .33) + (1 - u * u) * .22 + noise2(u * 3 + k * 5, v * 4) * .14; P.push(14 + u * (w + fall * .25) + noise2(v * 5, k + 3) * .08, y, z); U.push(i / a, 1 - v); if (j < b && i < a) { const q = j * (a + 1) + i; I.push(q, q + a + 1, q + 1, q + 1, q + a + 1, q + a + 2); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new THREE.Mesh(g, Look.falls()); m.material.uniforms.shift.value = k * .37; m.renderOrder = 3 + k; out.add(m);
    }
    return out;
  }
  function sunShafts() {
    for (const [x, z, w] of [[6, 15.5, 1.2], [-2, 18.5, 1], [4, 21, .8], [13, -32, 1.5], [17.5, -34, 1.1], [9, -31, .9], [27.5, -3, 1.1], [33, -9, 1], [-14, 4, 1.2], [-15.5, 9, .9], [-31.5, -25, 1.2], [-35, -30, .9], [-1, 27.5, .9], [-31, 37.5, 1.1], [1, -19, 1], [33.5, -24, 1], [-24, 10, .9], [19, -4, .8], [-9, 0, .9], [21, 26, .9]]) shafts.push([x, ground(x, z) - .1, z, w, 16]);
    const P = [], U = [], S = [], I = []; shafts.forEach(([x, y, z, w, l], i) => { for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(a, b * l, 0); U.push((a + 1) / 2, b); S.push(x, y, z, w); } const k = i * 4; I.push(k, k + 1, k + 2, k, k + 2, k + 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('seat', new THREE.Float32BufferAttribute(S, 4)); g.setIndex(I); const m = new THREE.Mesh(g, Look.shaft()); m.frustumCulled = false; m.renderOrder = 6; return m;
  }
  function mushrooms() {
    const cap = SHAPE.spin([[0, .16], [.05, .158], [.10, .13], [.13, .085], [.125, .07], [.03, .075], [.022, .0], [0, 0]], 14), n = glows.length * 3, m = new THREE.InstancedMesh(cap, Look.toy({ glow: .95, rim: .35, rimCol: [.3, 1.5, 1.35] }), n), t = new Float32Array(cap.attributes.position.count * 4); for (let i = 0; i < t.length; i += 4) { const y = cap.attributes.position.getY(i / 4); t.set(y > .065 ? [.13, .50, .45, .3] : [.46, .52, .42, .2], i); } cap.setAttribute('tint', new THREE.BufferAttribute(t, 4));
    const r = seeded(17); glows.forEach(([x, y, z, s], i) => { for (let k = 0; k < 3; k++) m.setMatrixAt(i * 3 + k, place(x + (k ? r.in(-.22, .22) * s : 0), y, z + (k ? r.in(-.22, .22) * s : 0), { s: s * [1.5, .9, .65][k], ry: r() * 6, rx: r.in(-.15, .15), rz: r.in(-.15, .15) })); }); m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; return m;
  }
  function groundMap() {
    const dark = inMeters(x => { x.fillStyle = '#fff'; x.fillRect(-LAND, -LAND, LAND * 2, LAND * 2); for (const o of Walk.all) { const g = ground(o.x, o.z), y0 = o.under ? Math.min(o.y1, o.y2) - .2 : o.y0; if (y0 > g + 1.6 || Math.max(o.y1, o.y2) < g + .1) continue; const f = y0 > g + .5 ? .4 : 1; x.save(); x.translate(o.x, o.z); if (o.r === undefined) x.rotate(-Math.atan2(o.s, o.c)); for (let k = 6; k >= 0; k--) { x.fillStyle = `rgba(0,0,0,${.13 * f})`; const e = k * .13; x.beginPath(); o.r !== undefined ? x.arc(0, 0, o.r + e, 0, TAU) : x.roundRect(-o.hw - e, -o.hd - e, (o.hw + e) * 2, (o.hd + e) * 2, e + .02); x.fill(); } x.restore(); } });
    const lush = inMeters(x => { const r = seeded(55); for (let i = 0; i < 260; i++) { const a = r.in(-52, 52), b = r.in(-52, 52), s = r.in(1.5, 5), g = x.createRadialGradient(a, b, 0, a, b, s); g.addColorStop(0, `rgba(255,255,255,${r.in(.2, .6)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(a - s, b - s, s * 2, s * 2); } });
    const a = dark.getContext('2d').getImageData(0, 0, PX, PX).data, b = lush.getContext('2d').getImageData(0, 0, PX, PX).data, out = new Uint8Array(PX * PX * 4); for (let i = 0; i < out.length; i += 4) { out[i] = a[i]; out[i + 1] = trailData[i]; out[i + 2] = b[i]; out[i + 3] = 255; }
    const t = new THREE.DataTexture(out, PX, PX, THREE.RGBAFormat); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    const n = 160, f = new Float32Array(n * n); for (const [x, z, r, k] of shade) { const i0 = Math.max(0, Math.floor((x - r * 1.5 + LAND / 2) / LAND * n)), i1 = Math.min(n - 1, Math.ceil((x + r * 1.5 + LAND / 2) / LAND * n)), j0 = Math.max(0, Math.floor((z - r * 1.5 + LAND / 2) / LAND * n)), j1 = Math.min(n - 1, Math.ceil((z + r * 1.5 + LAND / 2) / LAND * n)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot((i + .5) / n * LAND - LAND / 2 - x, (j + .5) / n * LAND - LAND / 2 - z) / r; f[j * n + i] += k * smooth(1.5, .3, d); } }
    const o = new Uint8Array(n * n * 4); for (let i = 0; i < f.length; i++) { const v = 255 * (.32 + .68 * Math.exp(-f[i] * .62)); o[i * 4] = o[i * 4 + 1] = o[i * 4 + 2] = v; o[i * 4 + 3] = 255; } const u = new THREE.DataTexture(o, n, n, THREE.RGBAFormat); u.minFilter = u.magFilter = THREE.LinearFilter; u.needsUpdate = true; return { ground: t, open: u };
  }
  function landMesh() {
    const n = N + 1, P = new Float32Array(n * n * 3), Q = new Float32Array(n * n * 3), I = new Uint32Array(N * N * 6), at = (i, j) => H[clamp(j, 0, N) * n + clamp(i, 0, N)]; let k = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = (j * n + i) * 3, v = V3(at(i - 1, j) - at(i + 1, j), STEP * 2, at(i, j - 1) - at(i, j + 1)).normalize(); P[o] = i * STEP - HALF; P[o + 1] = at(i, j); P[o + 2] = j * STEP - HALF; Q[o] = v.x; Q[o + 1] = v.y; Q[o + 2] = v.z; }
    const tri = (a, b, c) => { I[k++] = a; I[k++] = b; I[k++] = c; a *= 3; b *= 3; c *= 3; Touch.add(P[a], P[a + 1], P[a + 2], P[b], P[b + 1], P[b + 2], P[c], P[c + 1], P[c + 2], Paintbox.LAYER.litter); };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * n + i; tri(a, a + n, a + 1); tri(a + 1, a + n, a + n + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); const m = new THREE.Mesh(g, Look.ground()); m.material.uniforms.water.value = WATER; m.layers.enable(1); m.matrixAutoUpdate = false; return m;
  }
  const SPOTS = [['behind the waterfall', 14, null, -45.4], ['inside the temple', 2, null, -2.5], ['on top of the temple', -1.7, 4.5, -3.7], ['in the treehouse', -28.6, 4.4, 4.9], ['in the crashed plane', 32.9, null, -6.9], ['inside the hollow log', -5.6, null, 31], ['behind the stone heads', -35.4, null, -31.2], ['in the tent', 31.9, null, 30.9], ['in the bamboo', -33, null, 38.2], ['in the roots of the great tree', 38.6, null, -30.9]];
  const STARTS = [[-39, -34], [40, -38], [42, 22], [38.5, 33], [3, 41.5], [-41, 30.5], [-42.5, 2], [22, -30], [-20, -40]];
  function fence(p) { p.x = clamp(p.x, -EDGE, EDGE); p.z = clamp(p.z, p.x > 10.9 && p.x < 17.1 ? -47.2 : -EDGE, EDGE); }
  const wait = () => new Promise(r => setTimeout(r, 0));
  async function build(step = () => {}) {
    const steps = [
      () => { shade.length = shafts.length = glows.length = LATE.length = 0; temple(); },
      () => { cliff(); plane(); camp(); },
      () => { treehouse(); hollowLog(); logBridge(); },
      () => {
        idol(-33.4, -30, .75, 1.15); idol(-37.6, -25.4, 1.35, .95, .07); idol(-29.2, -34.4, .2, .9, -.05); column(-28, -25.6, 2.2); column(-31.6, -23, 3.3); column(-25.4, -29.6, 1.1); column(-34, -20.4, 3.4, .42, .9);
        for (const [x, z, l, ry, h] of [[13.6, 22, 4.6, .3, 1.35], [17.4, 23.4, 3.2, 1.75, 1.2], [-3, -15.6, 4, .1, 1.3], [20.6, 12.6, 4.4, 1.2, 1.3], [-39, 9, 4, .5, 1.3], [12, -17.6, 3.6, -.5, 1.25], [-18.6, 29.6, 3.8, .9, 1.25], [9, 36, 4, -.2, 1.3], [39, 3, 3.6, 1.3, 1.25], [-19.4, -35, 4, .4, 1.3], [26, -26, 4, .8, 1.25], [-22.6, -14.4, 3.4, 1.9, 1.2]]) ruinWall(x, z, l, ry, h);
        column(11.4, 19.2, 3.2); column(15.6, 26.4, 1.2, .42, 2.2); column(-6.4, 19, 2.4); column(8.4, -16, 1.6); column(38, -4, 2.6);
      },
      () => {
        const r = seeded(808); for (const [x, z, s] of [[30.5, -36, 1.7], [33, -38.4, 1.3], [40.6, -24, 1.6], [39.4, -34, 1.2], [26.6, -30.4, 1.2], [24.6, -34, .9], [7.4, -20.6, 1.1], [-9.2, -24.6, 1.2], [-16.8, -19, .95], [-9.6, -8.8, .9], [-18, 4.4, .9], [-11, 6.8, 1.0], [-20.6, 11.4, .8], [-27, 26.8, 1.2], [-15.6, 16.6, .95], [-35, 19.4, 1.1], [19.6, -8.6, 1.3], [40, 27, 1.4], [35.6, 37.4, 1.1], [-42, -30, 1.4], [-43, 22, 1.4], [-24.5, -5.4, 1.1], [-33.4, 9.6, 1.2], [14.6, 11.4, 1.0], [24, 18.6, 1.1], [0, 24.4, .7], [-12.4, 38.4, 1.2], [30.4, 40.4, 1.2], [43, -6, 1.4], [6.4, -29, .8]]) boulder(x, z, s);
        for (let i = 0; i < 90; i++) { const p = r.pick(flow.slice(6, 330)), o = (r() < .5 ? -1 : 1) * (p.w + r.in(-1.4, 1.2)), x = p.x - p.tz * o, z = p.z + p.tx * o; if (Math.abs(x) < 46 && Math.abs(z) < 46) boulder(x, z, r.in(.16, .5), { walk: false, detail: 1, sy: r.in(.55, .85), moss: r.in(.2, .8), seed: 1000 + i }); }
        for (let i = 0; i < 150; i++) { const x = r.in(-46, 46), z = r.in(-46, 46); if (toRiver(x, z) > .5 && !bumps(x, z, .2)) boulder(x, z, r.in(.08, .28), { walk: false, detail: 1, sy: .7, seed: 2000 + i }); }
      },
      () => { plant(); },
      () => { build.land = landMesh(); build.pics = groundMap(); },
      () => { for (const [kind, a] of LATE) Walk[kind](...a); Touch.finish(); },
      () => {
        const g = new THREE.Group(); build.solids = solid.meshes(Look.solid()); build.leaves = leaf.meshes(Look.leaf(false)); build.low = low.meshes(Look.leaf(true)); g.add(build.land, ...build.solids, ...build.leaves, ...build.low);
        solid.clear(); leaf.clear(); low.clear();
        build.river = river(); build.falls = waterfall(); build.shafts = sunShafts(); build.caps = mushrooms(); build.sky = new THREE.Mesh(new THREE.SphereGeometry(100, 24, 16), Look.heavens()); build.sky.frustumCulled = false; build.sky.renderOrder = -1; g.add(build.river, build.falls, build.shafts, build.caps, build.sky); build.group = g;
      },
    ];
    for (let i = 0; i < steps.length; i++) { steps[i](); step((i + 1) / steps.length); await wait(); }
    return build.group;
  }
  const LAMPS = [[13.9, .9, -45.3, 6], [1.0, .8, -2.4, 4.6], [3.4, .8, 2.5, 4.4], [7.6, .5, .9, 3.2], [-3.2, .5, -.9, 3.2], [-6, .8, 31, 3.0]].map(([x, y, z, r], i) => [x, y + (i === 0 || i === 5 ? ground(x, z) : 0), z, r]);
  function cull(cam) { for (const m of build.low) m.visible = Math.hypot(m.home.x - cam.x, m.home.z - cam.z) < 38 * Look.U.thin.value + 15; }
  function chart(x, z) { const n = noise2(x * .3, z * .3) * 8, p = clamp(trail(x, z)) * .8, w = smooth(.5, -.4, toRiver(x, z)), f = smooth(44.6, 46, Math.max(Math.abs(x), Math.abs(z))); return [[38, 150, 70, 16], [78, 118, 160, 34], [48, 72, 176, 24]].map(([a, b, c, d]) => lerp(lerp(lerp(a + n, b, p), c, w), d, f)); }
  return {
    key: 'jungle', name: 'Jungle', growing: 'Growing the jungle', label: 'A jungle with a stone temple, seen through your paintball goggles',
    build, cull, ground, toWater: toRiver, toRiver, trail, fence, chart, parts: build, SPOTS, STARTS, WATER, EDGE, GIANTS, LAMPS, HALF, REACH: 47, ROADS, FLAT, COVERS, surfaces: () => Paintbox.surfaces(), leaves: size => Paintbox.leaves(size),
    DAY: { sun: [.50, .80, .34], span: 62, land: LAND, fogAmt: .0118, sunCol: [4.9, 3.95, 2.60], skyCol: [.90, 1.15, 1.04], gndCol: [.46, .52, .29], fogCol: [.225, .40, .325], fogSun: [1.30, 1.12, .66], heaven: [1.085, 1.61, 1.68] },
    NIGHT: { night: true, see: 14, sun: [.50, .80, .34], span: 62, land: LAND, fogAmt: .0118, sunCol: [.36, .50, .78], skyCol: [.050, .078, .135], gndCol: [.020, .030, .034], fogCol: [.012, .022, .040], fogSun: [.07, .10, .17], heaven: [.010, .020, .055], toe: [0, .002, .006] },
    get LIGHTS() { const big = Look.glows(LAMPS); return [...big, ...glows.filter(([x, , z]) => !big.some(b => Math.hypot(b.x - x, b.z - z) < b.r * .7)).map(([x, y, z, s]) => ({ x, y: y + .2, z, r: 2.0 + s * 1.3, col: [.20, 1.0, .88] }))]; },
    PIT: { rings: ['#4B4424', '#2C2416', '#3B2C1C', '#4A3521', '#7B4B2F', '#6E432A', '#603C27', '#67422B', '#6B452D', '#6B452D', '#6B452D', '#6B452D'], top: '#5E4A33', side: '#35271B' },
    STAGE: { x: 2, z: 15.2, yaw: 0 },
    MIDDLE: [2, 0],
    HEART: [2, 19.5], ROAM: 40,
    MIRROR: [2, 2.6, 17],
    FEET: { 0: 'stone', 1: 'stone', 2: 'wood', 3: 'wood', 7: 'metal' },
    AIR: { mist: [14, -39.4], dust: .38, leaves: [[.25, .42, .08], [.45, .46, .08], [.55, .33, .06], [.18, .34, .08]] },
    HEAR: { falls: [14, -41], water: .13, bugs: 1, birds: 'jungle' },
    SITES: [[26, -8.5, -3.14], [32, 0, 0.39], [30.5, 20, -2.36], [-34, -12.5, 2.75], [9, -12, 1.57], [33.5, -14, -2.36], [-29.5, -31, 1.18], [-4, 26, 1.96], [2, -30.5, 0.79], [20, 26, -1.18], [-12, 30.5, -1.18], [31.5, -31, -1.18], [-35, -3.5, 2.75], [-31.5, 13.5, 2.36], [11, 28.5, 2.75], [-34.5, -23.5, -0.39], [20, -15.5, -0.39], [-9, -28.5, 1.18], [26, 12, -1.18], [11.5, 41, 2.75], [14.5, 0, 1.96], [-19, 37.5, 2.75], [8.5, 18, -1.18], [39, 14, -2.75], [-19, -31.5, -1.18]],
  };
})();
