const Paths = (() => {
  const CELL = .75, R = .33, TALL = 1.79, STEP = .38;
  const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];
  let HALF = 48, N = 128, X, Y, Z, wet, first, links, linkTo, linkCost, linkHow, barred, count = 0, home = null, G, from, how, stamp, done, now = 0, heap, F;
  const all = () => ({ HALF, N, X, Y, Z, wet, first, links, linkTo, linkCost, linkHow, barred, count, home, G, from, how, stamp, done, heap, F });
  function use(s) { ({ HALF, N, X, Y, Z, wet, first, links, linkTo, linkCost, linkHow, barred, count, home, G, from, how, stamp, done, heap, F } = s); }
  const col = v => clamp(Math.floor((v + HALF) / CELL), 0, N - 1), WALK = 0, DROP = 1, HOP = 2;
  const q = { x: 0, y: 0, z: 0 }, edge = { x: 0, z: 0 };
  function march(ax, ay, az, bx, bz, r = R, tall = TALL) {
    const d = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(d / .25)); let y = ay; march.bumped = false; march.low = ay;
    for (let k = 1; k <= n; k++) {
      const x = lerp(ax, bx, k / n), z = lerp(az, bz, k / n), h = Walk.floor(x, z, y + STEP, .2); if (h < y - .62) return null; y = h; if (y < march.low) march.low = y; edge.x = x; edge.z = z; Here.fence(edge); if (Math.abs(edge.x - x) > .02 || Math.abs(edge.z - z) > .02) return null;
      q.x = x; q.y = y; q.z = z; if (Walk.push(q, r, tall, STEP)) { march.bumped = true; if (Math.hypot(q.x - x, q.z - z) > .11) return null; }
    }
    return y;
  }
  function ledge(ax, ay, az, bx, bz) {
    const dx = bx - ax, dz = bz - az, d = Math.hypot(dx, dz) || 1, n = Math.max(1, Math.ceil(d / .3)), sx = -dz / d * .2, sz = dx / d * .2; let y = ay;
    for (let k = 0; k <= n; k++) { const x = lerp(ax, bx, k / n), z = lerp(az, bz, k / n); y = Walk.floor(x, z, y + STEP, .2); if (k) for (const s of [1, -1]) if (Walk.floor(x + sx * s, z + sz * s, y + STEP, 0) < y - .45) return true; } return false;
  }
  const s = { x: 0, y: 0, z: 0 }, tight = (x, y, z) => { s.x = x; s.y = y; s.z = z; return Walk.push(s, R - .02, TALL, STEP); };
  function fits(ax, ay, az, bx, bz) {
    const y = march(ax, ay, az, bx, bz); if (y === null || !march.bumped) return y; let X = ax, Y = ay, Z = az;
    for (let k = Math.ceil(Math.hypot(bx - ax, bz - az) / .06 * 1.7); k > 0; k--) {
      const dx = bx - X, dz = bz - Z, d = Math.hypot(dx, dz); if (d < .1) return y; const s = Math.min(.06, d) / d; q.x = X + dx * s; q.z = Z + dz * s; q.y = Y; if (Walk.push(q, R, TALL, STEP) && tight(q.x, Y, q.z)) return null;
      const h = Walk.floor(q.x, q.z, Y + STEP, .2); if (h < Y - .62) return null; X = q.x; Z = q.z; Y = h;
    }
    return null;
  }
  const leap = (y, x, z) => { const v = 5.2 * lerp(1, .8, smooth(.08, .55, seaAt(x, z, y) - y)); return Math.min(.95, v * v / 24 - .17); };
  function slips(ax, y, az, bx, bz) {
    let X = ax, Z = az; for (let k = Math.ceil(Math.hypot(bx - ax, bz - az) / .06 * 1.6); k > 0; k--) { const dx = bx - X, dz = bz - Z, d = Math.hypot(dx, dz); if (d < .1) return true; const s = Math.min(.06, d) / d; q.x = X + dx * s; q.z = Z + dz * s; q.y = y; Walk.push(q, R, TALL, .22); X = q.x; Z = q.z; }
    return false;
  }
  function build() {
    HALF = Math.ceil((Here.REACH + 1) / CELL) * CELL; N = Math.round(HALF * 2 / CELL); const px = [], py = [], pz = []; first = new Int32Array(N * N + 1);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      first[j * N + i] = px.length; const x = -HALF + (i + .5) * CELL, z = -HALF + (j + .5) * CELL, f = { x, z }; Here.fence(f); if (Math.abs(f.x - x) > .01 || Math.abs(f.z - z) > .01) continue;
      for (const h of Walk.floors(x, z)) {
        q.x = x; q.y = h; q.z = z; Walk.push(q, R, TALL, STEP); if (Math.hypot(q.x - x, q.z - z) > .30) continue; const X1 = q.x, Z1 = q.z, y = Walk.floor(X1, Z1, h + .2, .2); if (Math.abs(y - h) > .3 || Walk.floor.on?.rail) continue;
        q.y = y; if (Walk.push(q, R, TALL, STEP) && Math.hypot(q.x - X1, q.z - Z1) > .02 || tight(X1, y, Z1)) continue; if (Walk.ceiling(X1, Z1, y + .3) < y + TALL) continue; px.push(X1); py.push(y); pz.push(Z1);
      }
    }
    first[N * N] = count = px.length; X = Float32Array.from(px); Y = Float32Array.from(py); Z = Float32Array.from(pz); wet = new Uint8Array(count); for (let i = 0; i < count; i++) wet[i] = Y[i] < seaAt(X[i], Z[i], Y[i]) - .15 ? 1 : 0;
    const A = [], B = [], C = [], H = [], link = (a, b, c, h) => { A.push(a); B.push(b); C.push(c); H.push(h); };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) for (const [di, dj] of DIRS) {
      const i2 = i + di, j2 = j + dj; if (i2 < 0 || j2 < 0 || i2 >= N || j2 >= N) continue;
      for (let a = first[j * N + i]; a < first[j * N + i + 1]; a++) for (let b = first[j2 * N + i2]; b < first[j2 * N + i2 + 1]; b++) for (const [s, e] of [[a, b], [b, a]]) {
        const up = Y[e] - Y[s], d = Math.hypot(X[e] - X[s], Z[e] - Z[s]), w = wet[s] || wet[e] ? 1.9 : 1; if (up > 1.35 || up < -5) continue;
        if (Math.abs(up) < 1.3) { const y = fits(X[s], Y[s], Z[s], X[e], Z[e]); if (y !== null && Math.abs(y - Y[e]) < .25) { link(s, e, Math.hypot(d, up) * w + Math.max(0, up) * .6, WALK); continue; } }
        if (up < -.5) {
          let ok = true; for (const t of [.35, .7, 1]) { q.x = lerp(X[s], X[e], t); q.z = lerp(Z[s], Z[e], t); q.y = Y[s] + .02; const x = q.x, z = q.z; if (Walk.push(q, R, TALL, STEP) && Math.hypot(q.x - x, q.z - z) > .16) { ok = false; break; } } if (!ok || !slips(X[s], Y[s] + .02, Z[s], X[e], Z[e])) continue;
          if (Math.abs(Walk.floor(X[e], Z[e], Y[s] + STEP, .3) - Y[e]) > .3) continue; link(s, e, d + 1.2 - up * .5, DROP);
        } else if (up > .33 && up < leap(Y[s], X[s], Z[s])) {
          if (Walk.ceiling(X[s], Z[s], Y[s] + .3) < Y[e] + TALL) continue; q.x = X[e]; q.z = Z[e]; q.y = Y[e]; if (Walk.push(q, R, TALL, STEP) && Math.hypot(q.x - X[e], q.z - Z[e]) > .1 || !slips(X[s], Y[e] + .02, Z[s], X[e], Z[e])) continue; link(s, e, d + 2.6, HOP);
        }
      }
    }
    links = new Int32Array(count + 1); for (const a of A) links[a + 1]++; for (let i = 0; i < count; i++) links[i + 1] += links[i]; const at = links.slice(); linkTo = new Int32Array(A.length); linkCost = new Float32Array(A.length); linkHow = new Uint8Array(A.length); barred = new Uint8Array(A.length);
    for (let k = 0; k < A.length; k++) { const o = at[A[k]]++; linkTo[o] = B[k]; linkCost[o] = C[k]; linkHow[o] = H[k]; }
    G = new Float32Array(count); F = new Float32Array(count); from = new Int32Array(count); how = new Uint8Array(count); stamp = new Uint32Array(count); done = new Uint32Array(count); heap = new Int32Array(A.length + 16);
    const s0 = near(Here.HEART[0], Here.ground(...Here.HEART), Here.HEART[1], true), back = Array.from({ length: count }, () => []); for (let k = 0; k < A.length; k++) back[B[k]].push(A[k]);
    const flood = next => { const seen = new Uint8Array(count), todo = [s0]; seen[s0] = 1; while (todo.length) for (const b of next(todo.pop())) if (!seen[b]) { seen[b] = 1; todo.push(b); } return seen; };
    const out = flood(a => linkTo.subarray(links[a], links[a + 1])), inn = flood(a => back[a]); home = new Uint8Array(count); for (let i = 0; i < count; i++) home[i] = out[i] && inn[i] ? 1 : 0;
    return all();
  }
  const shutAt = [], shutWay = [];
  function close(x, z, r) {
    for (const i of shutAt) home[i] = 1; for (const k of shutWay) barred[k] = 0; shutAt.length = shutWay.length = 0; if (x === undefined) return 0; const near2 = [];
    for (let b = col(z - r); b <= col(z + r); b++) for (let a = col(x - r); a <= col(x + r); a++) for (let i = first[b * N + a]; i < first[b * N + a + 1]; i++) if (home[i]) near2.push(i);
    for (const i of near2) { q.x = X[i]; q.y = Y[i]; q.z = Z[i]; if (Walk.push(q, R, TALL, STEP) && Math.hypot(q.x - X[i], q.z - Z[i]) > .03) { home[i] = 0; shutAt.push(i); } }
    for (const i of near2) if (home[i]) for (let k = links[i]; k < links[i + 1]; k++) { const t = linkTo[k]; if (home[t] && !(linkHow[k] === WALK ? fits(X[i], Y[i], Z[i], X[t], Z[t]) !== null : slips(X[i], Math.max(Y[i], Y[t]) + .02, Z[i], X[t], Z[t]))) { barred[k] = 1; shutWay.push(k); } }
    return shutAt.length;
  }
  function forget(a, b) { for (let k = links[a.id]; k < links[a.id + 1]; k++) if (linkTo[k] === b.id && !barred[k]) { barred[k] = 1; shutWay.push(k); } }
  function cutOff() {
    const back = Array.from({ length: count }, () => []), s0 = near(Here.HEART[0], Here.ground(...Here.HEART), Here.HEART[1]), flood = next => { const seen = new Uint8Array(count), todo = [s0]; seen[s0] = 1; while (todo.length) for (const b of next(todo.pop())) if (!seen[b] && home[b]) { seen[b] = 1; todo.push(b); } return seen; }, ahead = i => { const o = []; for (let k = links[i]; k < links[i + 1]; k++) if (!barred[k]) o.push(linkTo[k]); return o; };
    for (let i = 0; i < count; i++) if (home[i]) for (const t of ahead(i)) back[t].push(i); const a = flood(ahead), b = flood(i => back[i]), lost = []; for (let i = 0; i < count; i++) if (home[i] && !(a[i] && b[i])) lost.push(i); return lost;
  }
  function near(x, y, z, any = false) {
    const i = col(x), j = col(z); let best = -1, bd = 1e9;
    for (let r = 0; r < 7; r++) {
      for (let b = Math.max(0, j - r); b <= Math.min(N - 1, j + r); b++) for (let a = Math.max(0, i - r); a <= Math.min(N - 1, i + r); a++) { if (Math.max(Math.abs(a - i), Math.abs(b - j)) !== r) continue; for (let k = first[b * N + a]; k < first[b * N + a + 1]; k++) { if (!any && !home[k]) continue; const d = (X[k] - x) ** 2 + (Z[k] - z) ** 2 + (Y[k] - y) ** 2 * 3; if (d < bd) { bd = d; best = k; } } }
      if (best >= 0 && bd < ((r + .5) * CELL) ** 2) break;
    }
    return best;
  }
  function find(a, b, avoid = null, plain = false) {
    const s = near(a.x, a.y, a.z), e = near(b.x, b.y, b.z); if (s < 0 || e < 0) return null; now++;
    let n = 0; const ex = X[e], ey = Y[e], ez = Z[e], guess = i => Math.hypot(X[i] - ex, Y[i] - ey, Z[i] - ez);
    const push = i => { let k = n++; while (k > 0) { const p = (k - 1) >> 1; if (F[heap[p]] <= F[i]) break; heap[k] = heap[p]; k = p; } heap[k] = i; };
    const pop = () => { const top = heap[0], last = heap[--n]; let k = 0; for (;;) { let c = k * 2 + 1; if (c >= n) break; if (c + 1 < n && F[heap[c + 1]] < F[heap[c]]) c++; if (F[heap[c]] >= F[last]) break; heap[k] = heap[c]; k = c; } heap[k] = last; return top; };
    G[s] = 0; F[s] = guess(s); from[s] = -1; stamp[s] = now; push(s); let found = false;
    while (n) {
      const i = pop(); if (done[i] === now) continue; done[i] = now; if (i === e) { found = true; break; }
      for (let k = links[i], z = links[i + 1]; k < z; k++) { const t = linkTo[k]; if (done[t] === now || !home[t] || barred[k] || plain && linkHow[k] !== WALK) continue; const g = G[i] + linkCost[k] + (avoid ? avoid(X[t], Y[t], Z[t]) : 0) + (plain && (Here.tide ? wet[t] : Y[t] < Here.WATER) ? 6 : 0); if (stamp[t] !== now || g < G[t] - 1e-5) { if (n >= heap.length - 2) { const h = new Int32Array(heap.length * 2); h.set(heap); heap = h; } stamp[t] = now; G[t] = g; F[t] = g + guess(t); from[t] = i; how[t] = linkHow[k]; push(t); } }
    }
    if (!found) return null; const out = []; for (let i = e; i >= 0; i = from[i]) out.push({ x: X[i], y: Y[i], z: Z[i], how: from[i] < 0 ? WALK : how[i], id: i }); return out.reverse();
  }
  const strolls = new Map(); let calm = false;
  function easy() {
    if (strolls.has(home)) return strolls.get(home); const s0 = near(Here.HEART[0], Here.ground(...Here.HEART), Here.HEART[1]), n = new Int32Array(count + 1), at = [], flood = (first, to) => { const seen = new Uint8Array(count), todo = [s0]; seen[s0] = 1; while (todo.length) { const i = todo.pop(); for (let k = first[i]; k < first[i + 1]; k++) { const t = to[k]; if (t >= 0 && home[t] && !seen[t]) { seen[t] = 1; todo.push(t); } } } return seen; };
    const ways = linkTo.map((t, k) => linkHow[k] === WALK ? t : -1); for (const t of ways) if (t >= 0) n[t + 1]++; for (let i = 0; i < count; i++) n[i + 1] += n[i]; const o = n.slice(), back = new Int32Array(n[count]); for (let i = 0; i < count; i++) for (let k = links[i]; k < links[i + 1]; k++) if (ways[k] >= 0) back[o[ways[k]]++] = i;
    const a = flood(links, ways), b = flood(n, back), e = a.map((v, i) => v && b[i]); strolls.set(home, e); return e;
  }
  function around(p, min, max, r = Math.random, tries = 30) { for (let k = 0; k < tries; k++) { const a = r() * TAU, d = lerp(min, max, Math.sqrt(r())), x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (Math.abs(x) > HALF - 3 || Math.abs(z) > HALF - 3) continue; const i = near(x, p.y, z); if (i >= 0 && Y[i] > Here.WATER && !(Here.tide && wet[i]) && (!calm || easy()[i]) && Math.hypot(X[i] - x, Z[i] - z) < 1.6) return { x: X[i], y: Y[i], z: Z[i] }; } return null; }
  const spot = i => ({ x: X[i], y: Y[i], z: Z[i] });
  return { build, use, find, near, close, forget, cutOff, march, ledge, easy, get calm() { return calm; }, set calm(v) { calm = v; }, around, spot, WALK, DROP, HOP, CELL, get count() { return count; }, get links() { return linkTo.length; }, home: i => home[i], all: () => ({ X, Y, Z, home, wet, linkHow }) };
})();
class Route {
  constructor(me) { this.me = me; this.path = null; this.step = 0; this.goal = null; this.want = { x: 0, z: 0, speed: 0, jump: false, duck: false, fire: false }; }
  way(p) { return Paths.find(this.me.body, p); }
  goTo(p, state) { const w = this.way(p); if (!w) return false; this.path = w; this.step = Math.min(1, w.length - 1); this.goal = p; if (state) this.state = state; return true; }
  arrived(r = .9) { const b = this.me.body, g = this.goal; return !this.path || this.step >= this.path.length || (g && Math.hypot(g.x - b.x, g.z - b.z) < r && Math.abs(g.y - b.y) < 1.2); }
  follow(speed) {
    const b = this.me.body, w = this.want, p = this.path; if (!p) return;
    const wide = b.r > .45 ? b.r + .12 : 0;
    const wet = Here.WATER - .02, clear = (n, r, low = b.y) => { const y = wide ? Paths.march(b.x, b.y, b.z, n.x, n.z, wide, Math.max(b.tall, 1.79)) : Paths.march(b.x, b.y, b.z, n.x, n.z, r); return y !== null && Math.abs(y - n.y) < .3 && !(this.dry && (Paths.march.low < Math.min(wet, low - .04, n.y - .04) || Paths.ledge(b.x, b.y, b.z, n.x, n.z))); };
    let exact = false;
    while (this.step < p.length) {
      const n = p[this.step], m = p[this.step + 1], d = Math.hypot(n.x - b.x, n.z - b.z); if (d > (n.how ? .35 : .5) || Math.abs(n.y - b.y) > .8) break;
      if (m && d > .2 && (m.how ? d > .3 : !n.how && !clear(m, undefined, n.y))) { exact = true; break; } this.step++;
    }
    if (this.step >= p.length) return;
    if ((this.pull = (this.pull || 0) - 1) < 0) {
      this.pull = 9; for (let k = Math.min(this.step + 8, p.length - 1); k > this.step; k--) { let plain = true, low = 1e9; for (let i = this.step; i <= k; i++) { if (p[i].how) plain = false; low = Math.min(low, p[i].y); } if (plain && clear(p[k], .42, low)) { this.step = k; break; } }
      const n = p[this.step], ok = !b.on || (n.how ? n.y - b.y < 1 : clear(n)); if (ok) this.astray = 0; else if ((this.astray = (this.astray || 0) + 1) > 3) { this.astray = 0; if (!this.goTo(this.goal)) this.path = null; return; }
    }
    const n = p[this.step], dx = n.x - b.x, dz = n.z - b.z, d = Math.hypot(dx, dz) || 1; w.x = dx / d; w.z = dz / d; w.speed = exact ? Math.min(speed, 1.4 + d * 5) : speed;
    if (n.how === Paths.HOP && b.on && (d < 1.25 || b.bump)) {
      if (this.hopAt !== n) { this.hopAt = n; this.tries = 0; } else if (this.air) this.tries++;
      if (this.tries > 2) { this.hopAt = null; if (p[this.step - 1]) Paths.forget(p[this.step - 1], n); if (!this.goTo(this.goal)) this.path = null; } else w.jump = true;
    }
    this.air = !b.on;
  }
}
