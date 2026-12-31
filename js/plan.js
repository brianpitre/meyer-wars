const Plan = (() => {
  const HALF = 90, STEP = .75, N = HALF * 2 / STEP, FINE = .25, M = HALF * 2 / FINE;
  const WIDE = 2.9, CURB = .6;
  const STREETS = {
    bend: { pts: [[-12, -33], [-19.5, -29.4], [-28, -26.6], [-38, -25], [-47, -20.5], [-53, -12], [-55.5, 0], [-54.6, 12], [-50, 23], [-41.5, 30.4], [-31, 32.4], [-20, 28.8], [-9, 21.4], [2, 13.8], [12, 9.4], [22, 8.4]], bulb: [-12, -33, 6.6] },
    lake: { pts: [[22, 8.4], [25, -1], [30.6, -11.4], [38.6, -21.6], [48, -31.8], [58.5, -42.6]], bulb: [58.5, -42.6, 6.6] },
    gate: { pts: [[22, 8.4], [27.4, 15], [33.6, 23.6], [40.4, 33.4], [48, 44.6], [56.5, 57], [64, 68], [73, 79], [86, 95]] },
    inner: { pts: [[-26, -27], [-21.6, -20.6], [-20.2, -13], [-22, -5.4]], bulb: [-22.2, -4.4, 5.8] },
  };
  for (const s of Object.values(STREETS)) {
    const p = s.pts, out = [], at = (i, k) => p[clamp(i, 0, p.length - 1)][k];
    for (let i = 0; i < p.length - 1; i++) { const n = Math.ceil(Math.hypot(at(i + 1, 0) - at(i, 0), at(i + 1, 1) - at(i, 1)) / .5); for (let j = 0; j < n; j++) { const t = j / n, f = k => .5 * (2 * at(i, k) + (at(i + 1, k) - at(i - 1, k)) * t + (2 * at(i - 1, k) - 5 * at(i, k) + 4 * at(i + 1, k) - at(i + 2, k)) * t * t + (3 * at(i, k) - at(i - 1, k) - 3 * at(i + 1, k) + at(i + 2, k)) * t * t * t); out.push([f(0), f(1)]); } }
    out.push(p[p.length - 1].slice()); s.line = out; s.far = [0]; for (let i = 1; i < out.length; i++) s.far.push(s.far[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1])); s.long = s.far[s.far.length - 1];
  }
  function nearest(name, x, z) {
    const s = STREETS[name], l = s.line; let best = null, bd = 1e9;
    for (let i = 0; i < l.length - 1; i++) { const [ax, az] = l[i], dx = l[i + 1][0] - ax, dz = l[i + 1][1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)), px = ax + dx * t, pz = az + dz * t, d = (px - x) ** 2 + (pz - z) ** 2; if (d < bd) { bd = d; const L = Math.hypot(dx, dz); best = { x: px, z: pz, tx: dx / L, tz: dz / L, far: lerp(s.far[i], s.far[i + 1], t) }; } }
    best.d = Math.sqrt(bd); best.side = Math.sign((x - best.x) * -best.tz + (z - best.z) * best.tx) || 1; return best;
  }
  function along(name, far, side = 0) { const s = STREETS[name]; let i = 1; while (i < s.far.length - 1 && s.far[i] < far) i++; const [ax, az] = s.line[i - 1], [bx, bz] = s.line[i], L = s.far[i] - s.far[i - 1], t = (far - s.far[i - 1]) / L, tx = (bx - ax) / L, tz = (bz - az) / L; return { x: lerp(ax, bx, t) - tz * side, z: lerp(az, bz, t) + tx * side, yaw: Math.atan2(tx, tz) }; }
  const cellOf = (v, step) => (v + HALF) / step;
  function look(grid, n, step, x, z) { const u = clamp(cellOf(x, step), 0, n - .001), v = clamp(cellOf(z, step), 0, n - .001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = j * (n + 1) + i; return (grid[o] * (1 - a) + grid[o + 1] * a) * (1 - b) + (grid[o + n + 1] * (1 - a) + grid[o + n + 2] * a) * b; }
  function spread(lines, reach, grid) {
    for (const [ax, az, bx, bz] of lines) {
      const i0 = Math.max(0, Math.ceil(cellOf(Math.min(ax, bx) - reach, FINE))), i1 = Math.min(M, Math.floor(cellOf(Math.max(ax, bx) + reach, FINE))), j0 = Math.max(0, Math.ceil(cellOf(Math.min(az, bz) - reach, FINE))), j1 = Math.min(M, Math.floor(cellOf(Math.max(az, bz) + reach, FINE))), dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1e-9;
      for (let j = j0; j <= j1; j++) { const z = j * FINE - HALF; for (let i = i0; i <= i1; i++) { const x = i * FINE - HALF, t = clamp(((x - ax) * dx + (z - az) * dz) / l2), d = Math.hypot(ax + dx * t - x, az + dz * t - z), o = j * (M + 1) + i; if (d < grid[o]) grid[o] = d; } }
    }
    return grid;
  }
  function outline(grid) {
    const next = new Map(), pt = new Map(), key = (i, j, side) => (j * (M + 2) + i) * 2 + side, W = M + 1;
    const cut = (i, j, side) => { const k = key(i, j, side); if (!pt.has(k)) { const a = grid[j * W + i], b = side ? grid[(j + 1) * W + i] : grid[j * W + i + 1], t = a / (a - b); pt.set(k, side ? [i * FINE - HALF, (j + t) * FINE - HALF] : [(i + t) * FINE - HALF, j * FINE - HALF]); } return k; };
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
      const a = grid[j * W + i] < 0, b = grid[j * W + i + 1] < 0, c = grid[(j + 1) * W + i + 1] < 0, d = grid[(j + 1) * W + i] < 0; if (a === b && b === c && c === d) continue;
      const top = () => cut(i, j, 0), bottom = () => cut(i, j + 1, 0), left = () => cut(i, j, 1), right = () => cut(i + 1, j, 1), go = (p, q) => next.set(p, q);
      const s = (a ? 1 : 0) | (b ? 2 : 0) | (c ? 4 : 0) | (d ? 8 : 0);
      if (s === 1) go(top(), left()); else if (s === 2) go(right(), top()); else if (s === 3) go(right(), left()); else if (s === 4) go(bottom(), right()); else if (s === 6) go(bottom(), top()); else if (s === 7) go(bottom(), left()); else if (s === 8) go(left(), bottom()); else if (s === 9) go(top(), bottom()); else if (s === 11) go(right(), bottom()); else if (s === 12) go(left(), right()); else if (s === 13) go(top(), right()); else if (s === 14) go(left(), top()); else if (s === 5) { go(top(), left()); go(bottom(), right()); } else { go(right(), top()); go(left(), bottom()); }
    }
    const loops = []; while (next.size) { const ends = new Set(next.values()), first = [...next.keys()].find(k => !ends.has(k)) ?? next.keys().next().value, l = []; let k = first; while (next.has(k)) { l.push(pt.get(k)); const n = next.get(k); next.delete(k); k = n; } const closed = k === first; if (!closed) l.push(pt.get(k)); loops.push({ pts: l, closed }); }
    return loops;
  }
  function even({ pts, closed }, gap) {
    let p = pts; for (let k = 0; k < 6; k++) p = p.map((q, i) => { const a = p[closed ? (i + p.length - 1) % p.length : Math.max(0, i - 1)], b = p[closed ? (i + 1) % p.length : Math.min(p.length - 1, i + 1)]; return !closed && (i === 0 || i === p.length - 1) ? q : [(a[0] + q[0] * 2 + b[0]) / 4, (a[1] + q[1] * 2 + b[1]) / 4]; });
    if (closed) p = [...p, p[0]]; const far = [0]; for (let i = 1; i < p.length; i++) far.push(far[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const L = far[far.length - 1], n = Math.max(4, Math.round(L / gap)), out = []; let i = 1;
    for (let k = 0; k <= n; k++) { const f = L * k / n; while (i < p.length - 1 && far[i] < f) i++; const t = (f - far[i - 1]) / (far[i] - far[i - 1] || 1); out.push([lerp(p[i - 1][0], p[i][0], t), lerp(p[i - 1][1], p[i][1], t)]); }
    if (closed) out.pop(); return { pts: out, closed, long: L };
  }
  const lines = s => s.line.slice(1).map((p, i) => [...s.line[i], ...p]);
  const { road, edges } = (() => {
    const K = 1.55, sum = new Float32Array((M + 1) ** 2), inside = new Float32Array((M + 1) ** 2).fill(9);
    for (const s of Object.values(STREETS)) { const g = spread(lines(s), 10, new Float32Array((M + 1) ** 2).fill(99)); for (let i = 0; i < g.length; i++) if (g[i] < 99) { const d = g[i] - WIDE; sum[i] += Math.exp(-d / K); if (d < inside[i]) inside[i] = d; }
      if (s.bulb) { const [cx, cz, r] = s.bulb; for (let j = 0; j <= M; j++) for (let i = 0; i <= M; i++) { const d = Math.hypot(i * FINE - HALF - cx, j * FINE - HALF - cz) - r; if (d < 9) { const o = j * (M + 1) + i; sum[o] += Math.exp(-d / K); if (d < inside[o]) inside[o] = d; } } } }
    const soft = sum.map(v => v > 0 ? -K * Math.log(v) : 9), edges = outline(soft).filter(l => l.pts.length > 20).map(l => even(l, .4));
    const segs = edges.flatMap(({ pts, closed }) => pts.map((p, i) => i || closed ? [...pts[(i + pts.length - 1) % pts.length], ...p] : null).filter(Boolean)), d = spread(segs, 9, new Float32Array((M + 1) ** 2).fill(9)); for (let i = 0; i < d.length; i++) if (soft[i] < 0) d[i] *= -1;
    return { road: d, edges };
  })();
  const toRoad = (x, z) => look(road, M, FINE, x, z);
  function holds(x, z, r) { if (toRoad(x, z) > -(r * 1.2 + .3)) return false; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, e = r * 1.3; if (toRoad(x + Math.sin(a) * e, z + Math.cos(a) * e) > -.3) return false; } return true; }
  const SHORE = [[44.4, 19.8], [45.2, 25.2], [49.4, 31.6], [54.4, 38.8], [60.7, 47.6], [68, 58], [78, 70], [94, 92], [104, 92], [104, 40], [104, -6], [96, -24], [87, -15], [80.5, -5.5], [77, 3], [75, 10.5], [71.4, 16.8], [66, 20.6], [60, 20.2], [55.4, 16.6], [51, 14.4], [47, 15.6]];
  const lakeEdge = (() => { const p = SHORE, n = p.length, out = [], at = (i, k) => p[(i + n) % n][k]; for (let i = 0; i < n; i++) { const m = Math.ceil(Math.hypot(at(i + 1, 0) - at(i, 0), at(i + 1, 1) - at(i, 1)) / .6); for (let j = 0; j < m; j++) { const t = j / m, f = k => .5 * (2 * at(i, k) + (at(i + 1, k) - at(i - 1, k)) * t + (2 * at(i - 1, k) - 5 * at(i, k) + 4 * at(i + 1, k) - at(i + 2, k)) * t * t + (3 * at(i, k) - at(i - 1, k) - 3 * at(i + 1, k) + at(i + 2, k)) * t * t * t); out.push([f(0), f(1)]); } } return out; })();
  const within = (poly, x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [ax, az] = poly[i], [bx, bz] = poly[j]; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) c = !c; } return c; };
  const shore = (() => { const g = spread(lakeEdge.map((p, i) => [...lakeEdge[(i + lakeEdge.length - 1) % lakeEdge.length], ...p]), 9, new Float32Array((M + 1) ** 2).fill(9)); for (let j = 0; j <= M; j++) { const z = j * FINE - HALF; for (let i = 0; i <= M; i++) { const x = i * FINE - HALF; if (x > 34 && within(lakeEdge, x, z)) g[j * (M + 1) + i] *= -1; } } return g; })();
  const toLake = (x, z) => look(shore, M, FINE, x, z);
  const BACK = 9.5;
  const LOTS = [
    ['bend', -52.9, -33.7, 'gables', { flip: true }], ['bend', -37.8, -39.9, 'porch', {}], ['bend', -21.6, -43.6, 'gables', {}], ['bend', -6.6, -47.6, 'turned', { bulb: true }], ['bend', 3.5, -35.6, 'gables', { bulb: true, flip: true }],
    ['bend', -38.6, -10.6, 'porch', { flip: true, back: 8.12 }], ['bend', -40.7, 6.7, 'gables', { back: 9.15 }], ['bend', -28, 17.2, 'turned', { flip: true, back: 8.13 }],
    ['inner', -5.1, -16.9, 'gables', { flip: true }],
    ['bend', -13.7, 10.2, 'gables', { back: 8.43 }], ['bend', -2.1, 0, 'turned', { back: 9.28 }],
    ['bend', -42, 45.2, 'turned', {}], ['bend', -25.5, 45.6, 'gables', { flip: true }], ['bend', -11.8, 37.9, 'porch', {}], ['bend', .2, 29.2, 'gables', { flip: true }], ['bend', 17.2, 23.4, 'turned', {}],
    ['lake', 12.1, -9.9, 'gables', { flip: true }], ['lake', 20.6, -23, 'porch', {}], ['lake', 31.6, -36.6, 'turned', {}], ['lake', 46.4, -52.4, 'gables', { bulb: true, flip: true }],
    ['lake', 49.8, -9.3, 'home', { back: 10.5, up: 1, w: 14.4, d: 17.7, fall: .135, flat: 6.4, sink: [[-18.5, -25.5, .52]] }], ['lake', 58.87, -27.91, 'home', { back: 10.533, turn: -.0337, floor: 1.60, w: 14.6, d: 19, fall: .135, flat: 4.5, steep: 2.6, bank: .10, sink: [[-12, -19, .30], [-19, -25, .50]] }], ['lake', 33.59, 1.71, 'gables', { back: 8.949, turn: -.1975, floor: .205, flat: 3.4 }],
  ].map(([street, x, z, model, o], id) => {
    const s = STREETS[street], p = o.bulb ? { x: s.bulb[0], z: s.bulb[1] } : nearest(street, x, z), dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), back = o.bulb ? s.bulb[2] + BACK - WIDE : o.back || BACK, nx = dx / d, nz = dz / d;
    const yaw = Math.atan2(-nx, -nz) + (o.turn || 0), c = Math.cos(yaw), q = Math.sin(yaw), X = p.x + nx * back, Z = p.z + nz * back;
    return { id, model, w: 12.4, d: 11.2, ...o, x: X, z: Z, yaw, out: (a, b) => [X + a * c + b * q, Z - a * q + b * c], into: (x2, z2) => { const u = x2 - X, v = z2 - Z; return [u * c - v * q, u * q + v * c]; } };
  });
  const WATER = -1.5;
  const roll = (x, z) => 1.15 * Math.sin(x * .036 + 1.9) * Math.cos(z * .041 + .3) + .5 * Math.sin(x * .071 - z * .053 + 2) + 1.7 * smooth(20, -70, x) + 1.2 * smooth(20, -60, z) - .5;
  const box = (l, x, z, more) => { const [a, b] = l.into(x, z); return Math.max(Math.abs(a) - l.w / 2 - more, Math.abs(b + l.d / 2) - l.d / 2 - more); };
  for (const l of LOTS) { const front = l.out(0, l.back || BACK); l.y = l.floor ?? (l.up ? roll(...front) + l.up : (roll(...l.out(0, -4)) + roll(...front) + .35) / 2); }
  { const rim = l => Array.from({ length: 17 }, (_, i) => i / 16).flatMap(t => [l.out((t - .5) * l.w, 0), l.out((t - .5) * l.w, -l.d), l.out(-l.w / 2, -t * l.d), l.out(l.w / 2, -t * l.d)]), rims = LOTS.map(rim), near = [];
    LOTS.forEach((a, i) => LOTS.forEach((b, j) => { if (j > i && Math.hypot(a.x - b.x, a.z - b.z) < 32) { const g = Math.min(...rims[i].map(q => box(b, ...q, 0)), ...rims[j].map(q => box(a, ...q, 0))); if (g < 5) near.push([a, b, .25 * g]); } }));
    const set = l => l.floor !== undefined || l.up; for (let k = 0; k < 60; k++) for (const [a, b, most] of near) { const over = Math.abs(a.y - b.y) - most; if (over <= 0 || set(a) && set(b)) continue; const s = Math.sign(a.y - b.y) * over * (set(a) || set(b) ? 1 : .5); if (!set(a)) a.y -= s; if (!set(b)) b.y += s; } }
  const drop = (l, a, b) => (b > 0 ? .04 * smooth(0, .5, b) + l.fall * Math.min(b, 7.4) : l.sink.reduce((s, [from, to, deep]) => s + deep * smooth(from, to, b), 0)) - (l.bank || 0) * smooth(6.0, 6.9, a) * smooth(.9, -1.5, b);
  const gap = (x, z, h) => { const l = LOTS[20], [u, b] = l.into(x, z), a = u + 6.55; if (a < -7.4 || a > .7 || b < -26 || b > 4) return h; const k = smooth(-7.4, -6.4, a) * smooth(.7, .1, a) * smooth(4, -.5, b) * smooth(-26, -21, b), up = 1.03 - .40 * smooth(-12, -19, b) - .30 * smooth(-19, -25, b); return lerp(h, l.y - .03 + up * smooth(-2.9, -5.05, a) + .09 * smooth(-1.5, 0, a) - .52 * smooth(-18.5, -25.5, b) - l.fall * Math.max(0, b + 1.3 * smooth(-3, -6, a)), k); };
  const land = new Float32Array((N + 1) ** 2);
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = i * STEP - HALF, z = j * STEP - HALF; let h = roll(x, z), w = 0, t = 0, q = 0;
    for (const l of LOTS) { if (Math.abs(x - l.x) > 28 || Math.abs(z - l.z) > 28) continue; const [a, b] = l.into(x, z), f = l.fall ? clamp(b, 0, 7.4) : 0, [u, v] = l.fall ? l.out(a, b - f) : [x, z], d = Math.max(0, box(l.flat ? { ...l, d: l.d + l.flat } : l, u, v, 0)), k = l.fall ? clamp(1 - d / lerp(6.9, l.steep || 6.9, smooth(-6, -11, b))) * (b > 0 ? smooth(.2, 2.8, toRoad(x, z)) : 1) : smooth(6, .9, d); if (k > 0) { const near = l.fall || l.flat ? 1 : 1 + (1.3 / (Math.max(0, d - .5) + .1)) ** 2; w += k * k; q += k * k * near; t += (l.y - (l.fall ? drop(l, a, b) : 0)) * k * k * near; } } if (w > 0) h = lerp(h, t / q, Math.min(1, Math.sqrt(w))); h = gap(x, z, h);
    h += .32 * fbm2(x * .11, z * .11, 3) * smooth(3, 10, toRoad(x, z)) * (1 - Math.min(1, Math.sqrt(w)));
    const s = toLake(x, z); h = lerp(h, Math.max(h, WATER + .35), smooth(8, 2, s)); h = s > 0 ? lerp(WATER + .02 + Math.min(s, 3) * .16, h, smooth(.4, 7.5, s)) : WATER - Math.min(.85, -s * .30) + .02;
    land[j * (N + 1) + i] = h;
  }
  const base = (x, z) => {
    const u = clamp(cellOf(x, STEP), 0, N - .001), v = clamp(cellOf(z, STEP), 0, N - .001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = j * (N + 1) + i, p = land[o], q = land[o + 1], r = land[o + N + 1], s = land[o + N + 2];
    return a + b < 1 ? p + (q - p) * a + (r - p) * b : s + (r - s) * (1 - a) + (q - s) * (1 - b);
  };
  const DEEP = -.135, profile = d => d >= CURB ? 0 : d >= .26 ? lerp(DEEP, 0, smooth(.24, .56, d)) : d >= 0 ? lerp(DEEP + .012, DEEP, d / .26) : DEEP + .012 + .055 * (1 - (1 + Math.max(d, -WIDE) / WIDE) ** 2);
  const lift = new Float32Array((M + 1) ** 2);
  function lay(x0, z0, x1, z1, fn) { const i0 = Math.max(0, Math.floor(cellOf(x0, FINE))), i1 = Math.min(M, Math.ceil(cellOf(x1, FINE))), j0 = Math.max(0, Math.floor(cellOf(z0, FINE))), j1 = Math.min(M, Math.ceil(cellOf(z1, FINE))); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const h = fn(i * FINE - HALF, j * FINE - HALF); if (h > lift[j * (M + 1) + i]) lift[j * (M + 1) + i] = h; } }
  const ground = (x, z) => base(x, z) + profile(toRoad(x, z)) + look(lift, M, FINE, x, z);
  const LIMIT = [[-64, -26], [-61, -44], [-46, -53], [-30, -56], [-14, -59.5], [-3, -61], [9, -55.5], [15, -46], [24, -47], [35, -59], [45, -66], [58, -64], [69, -54], [73, -40], [74.5, -32], [79.2, -24.5], [82.8, -16.5], [78.2, -6.4], [76.4, 3], [74.6, 11], [71, 17.2], [67.8, 20.4], [68.2, 28.8], [64.2, 29.0], [63.8, 21.2], [60, 20.6], [55, 17], [51, 14.9], [47.2, 16.2], [45.4, 20], [47, 25.2], [53, 33], [58.4, 41], [51.5, 45.4], [40, 52.6], [34, 47], [27, 38], [22, 37], [12, 42], [2, 48.6], [-13, 57], [-30, 57], [-48, 57], [-60, 44], [-64, 24], [-64, 0]];
  const limit = (() => { const L = LIMIT.length, segs = LIMIT.map((p, i) => [...LIMIT[(i + L - 1) % L], ...p]), n = Math.round(HALF * 2), g = new Float32Array((n + 1) ** 2); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = i - HALF, z = j - HALF; let d = 1e9; for (const [ax, az, bx, bz] of segs) { const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); d = Math.min(d, Math.hypot(ax + dx * t - x, az + dz * t - z)); } g[j * (n + 1) + i] = within(LIMIT, x, z) ? d : -d; } return g; })();
  const LN = Math.round(HALF * 2), toLimit = (x, z) => look(limit, LN, 1, x, z);
  function fence(p) { for (let k = 0; k < 3; k++) { const d = toLimit(p.x, p.z); if (d >= 0) return; const e = .5, gx = toLimit(p.x + e, p.z) - toLimit(p.x - e, p.z), gz = toLimit(p.x, p.z + e) - toLimit(p.x, p.z - e), l = Math.hypot(gx, gz) || 1; p.x -= gx / l * d; p.z -= gz / l * d; } }
  return { HALF, STEP, N, FINE, M, WIDE, CURB, STREETS, nearest, along, look, outline, even, toRoad, holds, keep: 1.25, road, edges, toLake, lakeEdge, within, LOTS, BACK, WATER, land, base, profile, lift, lay, ground, box, LIMIT, toLimit, fence };
})();
