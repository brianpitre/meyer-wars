const Touch = (() => {
  const CELL = 2; let HALF, N, P, K, start, list, stamp, set, now = 0, hole = null;
  const loose = [];
  const fresh = half => ({ half, P: new Grow(Float32Array, 1 << 18), K: new Grow(Uint8Array, 1 << 15) });
  function use(s) { set = s; HALF = s.half; N = HALF * 2 / CELL; ({ P, K, start, list, stamp } = s); }
  const add = (ax, ay, az, bx, by, bz, cx, cy, cz, kind) => { P.push(ax, ay, az, bx, by, bz, cx, cy, cz); K.push(kind); };
  const cell = v => clamp(Math.floor((v + HALF) / CELL), 0, N - 1);
  function finish() {
    const p = P.a, n = K.n, count = new Uint32Array(N * N + 1);
    const span = i => { const o = i * 9; return [cell(Math.min(p[o], p[o + 3], p[o + 6])), cell(Math.max(p[o], p[o + 3], p[o + 6])), cell(Math.min(p[o + 2], p[o + 5], p[o + 8])), cell(Math.max(p[o + 2], p[o + 5], p[o + 8]))]; };
    const each = fn => { for (let i = 0; i < n; i++) { const [x0, x1, z0, z1] = span(i); for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) fn(z * N + x, i); } };
    each(c => count[c + 1]++);
    for (let i = 0; i < N * N; i++) count[i + 1] += count[i];
    start = count.slice(); list = new Uint32Array(count[N * N]); const at = count.slice();
    each((c, i) => { list[at[c]++] = i; });
    stamp = new Uint32Array(n); P.a = P.done(); K.a = K.done(); Object.assign(set, { start, list, stamp });
  }
  function cross(p, o, ox, oy, oz, dx, dy, dz) {
    const ax = p[o], ay = p[o + 1], az = p[o + 2], e1x = p[o + 3] - ax, e1y = p[o + 4] - ay, e1z = p[o + 5] - az, e2x = p[o + 6] - ax, e2y = p[o + 7] - ay, e2z = p[o + 8] - az;
    const hx = dy * e2z - dz * e2y, hy = dz * e2x - dx * e2z, hz = dx * e2y - dy * e2x, det = e1x * hx + e1y * hy + e1z * hz; if (det > -1e-12 && det < 1e-12) return 0;
    const f = 1 / det, qx = ox - ax, qy = oy - ay, qz = oz - az, u = f * (qx * hx + qy * hy + qz * hz); if (u < 0 || u > 1) return 0;
    const rx = qy * e1z - qz * e1y, ry = qz * e1x - qx * e1z, rz = qx * e1y - qy * e1x, v = f * (dx * rx + dy * ry + dz * rz); return v < 0 || u + v > 1 ? 0 : f * (e2x * rx + e2y * ry + e2z * rz);
  }
  const hit = { t: 0, nx: 0, ny: 0, nz: 0, kind: 0, tri: 0 };
  function ray(ox, oy, oz, dx, dy, dz, far) {
    const p = P.a; now++;
    let cx = Math.floor((ox + HALF) / CELL), cz = Math.floor((oz + HALF) / CELL), best = far, tri = -1;
    const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, ix = Math.abs(dx) < 1e-9 ? 1e9 : 1 / Math.abs(dx), iz = Math.abs(dz) < 1e-9 ? 1e9 : 1 / Math.abs(dz);
    let tx = ((dx > 0 ? (cx + 1) * CELL - HALF - ox : ox - (cx * CELL - HALF))) * ix, tz = ((dz > 0 ? (cz + 1) * CELL - HALF - oz : oz - (cz * CELL - HALF))) * iz;
    for (let guard = 0; guard < 160; guard++) {
      if (cx >= 0 && cz >= 0 && cx < N && cz < N) {
        const c = cz * N + cx;
        for (let k = start[c], e = start[c + 1]; k < e; k++) {
          const i = list[k]; if (stamp[i] === now) continue; stamp[i] = now;
          const o = i * 9, ax = p[o], ay = p[o + 1], az = p[o + 2], e1x = p[o + 3] - ax, e1y = p[o + 4] - ay, e1z = p[o + 5] - az, e2x = p[o + 6] - ax, e2y = p[o + 7] - ay, e2z = p[o + 8] - az;
          const hx = dy * e2z - dz * e2y, hy = dz * e2x - dx * e2z, hz = dx * e2y - dy * e2x, det = e1x * hx + e1y * hy + e1z * hz;
          if (det > -1e-9 && det < 1e-9) continue;
          const f = 1 / det, qx = ox - ax, qy = oy - ay, qz = oz - az, u = f * (qx * hx + qy * hy + qz * hz); if (u < 0 || u > 1) continue;
          const rx = qy * e1z - qz * e1y, ry = qz * e1x - qx * e1z, rz = qx * e1y - qy * e1x, v = f * (dx * rx + dy * ry + dz * rz); if (v < 0 || u + v > 1) continue;
          const t = f * (e2x * rx + e2y * ry + e2z * rz); if (t > 1e-4 && t < best && !(hole && hole(ox + dx * t, oy + dy * t, oz + dz * t))) { best = t; tri = i; }
        }
      }
      const out = Math.min(tx, tz); if (best <= out || out > far) break;
      if (tx < tz) { cx += sx; tx += CELL * ix; } else { cz += sz; tz += CELL * iz; }
    }
    let q = p, kind = tri < 0 ? 0 : K.a[tri];
    for (const m of loose) {
      const x = m.x - ox, y = m.y - oy, z = m.z - oz, s = x * dx + y * dy + z * dz; if (s < -m.r || s - m.r > best || x * x + y * y + z * z - s * s > m.r * m.r) continue;
      for (let i = 0; i < m.n; i++) { const t = cross(m.p, i * 9, ox, oy, oz, dx, dy, dz); if (t > 1e-4 && t < best) { best = t; tri = i; q = m.p; kind = m.kind; } }
    }
    if (tri < 0) return null;
    const o = tri * 9, ux = q[o + 3] - q[o], uy = q[o + 4] - q[o + 1], uz = q[o + 5] - q[o + 2], vx = q[o + 6] - q[o], vy = q[o + 7] - q[o + 1], vz = q[o + 8] - q[o + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1, s = nx * dx + ny * dy + nz * dz > 0 ? -1 / l : 1 / l;
    hit.t = best; hit.nx = nx * s; hit.ny = ny * s; hit.nz = nz * s; hit.kind = kind; hit.tri = tri;
    return hit;
  }
  const clear = (a, b, short = .05) => { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dy, dz); return l < .01 || !ray(a.x, a.y, a.z, dx / l, dy / l, dz / l, l - short); };
  function near(x, y, z, r, fn) {
    const p = P.a, x0 = cell(x - r), x1 = cell(x + r), z0 = cell(z - r), z1 = cell(z + r); now++;
    for (let cz = z0; cz <= z1; cz++) for (let cx = x0; cx <= x1; cx++) { const c = cz * N + cx; for (let k = start[c], e = start[c + 1]; k < e; k++) { const i = list[k]; if (stamp[i] === now) continue; stamp[i] = now; const o = i * 9; if (reaches(p, o, x, y, z, r)) fn(p, o); } }
    for (const m of loose) if ((m.x - x) ** 2 + (m.y - y) ** 2 + (m.z - z) ** 2 < (m.r + r) ** 2) for (let i = 0; i < m.n; i++) if (reaches(m.p, i * 9, x, y, z, r)) fn(m.p, i * 9);
  }
  const reaches = (p, o, x, y, z, r) => !(Math.max(p[o + 1], p[o + 4], p[o + 7]) < y - r || Math.min(p[o + 1], p[o + 4], p[o + 7]) > y + r || Math.max(p[o], p[o + 3], p[o + 6]) < x - r || Math.min(p[o], p[o + 3], p[o + 6]) > x + r || Math.max(p[o + 2], p[o + 5], p[o + 8]) < z - r || Math.min(p[o + 2], p[o + 5], p[o + 8]) > z + r);
  return { fresh, use, add, finish, ray, clear, near, loose, get count() { return K.n; }, set hole(f) { hole = f; } };
})();
const Walk = (() => {
  const CELL = 4; let HALF, N, cells, all, ground = () => 0, pit = null, wall = null;
  const fresh = half => ({ half, cells: Array.from({ length: (half * 2 / CELL) ** 2 }, () => []), all: [] });
  function use(s, land) { HALF = s.half; N = HALF * 2 / CELL; ({ cells, all } = s); ground = land; }
  const cell = v => clamp(Math.floor((v + HALF) / CELL), 0, N - 1);
  function file(o, r) { all.push(o); for (let z = cell(o.z - r); z <= cell(o.z + r); z++) for (let x = cell(o.x - r); x <= cell(o.x + r); x++) cells[z * N + x].push(o); return o; }
  const box = (x, z, w, d, y0, y1, ry = 0) => file({ x, z, hw: w / 2, hd: d / 2, y0, y1, y2: y1, c: Math.cos(ry), s: Math.sin(ry) }, Math.hypot(w, d) / 2 + .6);
  const ramp = (x, z, w, d, y0, y1, y2, ry = 0) => file({ x, z, hw: w / 2, hd: d / 2, y0, y1, y2, c: Math.cos(ry), s: Math.sin(ry), under: y0 === null }, Math.hypot(w, d) / 2 + .6);
  const post = (x, z, r, y0, y1) => file({ x, z, r, y0, y1 }, r + .6);
  function drop(o) { for (const list of [all, ...cells]) { const i = list.indexOf(o); if (i >= 0) list.splice(i, 1); } }
  const topAt = (o, lz) => o.y1 === o.y2 ? o.y1 : lerp(o.y1, o.y2, clamp((lz + o.hd) / (o.hd * 2)));
  const lowAt = (o, lz) => o.under ? topAt(o, lz) - .22 : o.y0;
  function floor(x, z, reach, r = .22, whole = false) {
    let best = ground(x, z), on = null; if (pit && !whole) { const h = pit(x, z); if (h !== null) best = h; }
    for (const o of cells[cell(z) * N + cell(x)]) {
      const dx = x - o.x, dz = z - o.z; let top;
      if (o.r !== undefined) { if (dx * dx + dz * dz > (o.r + r * .4) ** 2) continue; top = o.y1; }
      else { const lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c; if (Math.abs(lx) > o.hw + r * .4 || Math.abs(lz) > o.hd + r * .4) continue; top = topAt(o, lz); }
      if (top <= reach && top > best) { best = top; on = o; }
    }
    floor.on = on;
    return best;
  }
  function floors(x, z) {
    const out = [pit ? pit(x, z) ?? ground(x, z) : ground(x, z)];
    for (const o of cells[cell(z) * N + cell(x)]) { const dx = x - o.x, dz = z - o.z; if (o.r !== undefined) { if (dx * dx + dz * dz < o.r * o.r) out.push(o.y1); } else { const lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c; if (Math.abs(lx) < o.hw && Math.abs(lz) < o.hd) out.push(topAt(o, lz)); } }
    return out.filter(h => h >= out[0] - .01).sort((a, b) => a - b).filter((h, i, a) => !i || h - a[i - 1] > .12);
  }
  function push(b, r, tall, step) {
    let hit = false;
    for (let pass = 0; pass < 3; pass++) {
      let moved = false;
      for (const o of cells[cell(b.z) * N + cell(b.x)]) {
        const dx = b.x - o.x, dz = b.z - o.z;
        if (o.r !== undefined) {
          if (o.y1 <= b.y + step || o.y0 >= b.y + tall) continue;
          const R = o.r + r, d2 = dx * dx + dz * dz; if (d2 >= R * R) continue;
          const d = Math.sqrt(d2) || .001; b.x = o.x + dx / d * R; b.z = o.z + dz / d * R; moved = hit = true;
        } else {
          let lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c; const qx = clamp(lx, -o.hw, o.hw), qz = clamp(lz, -o.hd, o.hd), top = topAt(o, qz);
          if (top <= b.y + step || lowAt(o, qz) >= b.y + tall) continue;
          let ex = lx - qx, ez = lz - qz; const d2 = ex * ex + ez * ez; if (d2 >= r * r) continue;
          if (d2 > 1e-8) { const d = Math.sqrt(d2); lx = qx + ex / d * r; lz = qz + ez / d * r; }
          else { const px = o.hw - Math.abs(lx), pz = o.hd - Math.abs(lz); if (px < pz) lx = Math.sign(lx || 1) * (o.hw + r); else lz = Math.sign(lz || 1) * (o.hd + r); }
          b.x = o.x + lx * o.c + lz * o.s; b.z = o.z - lx * o.s + lz * o.c; moved = hit = true;
        }
      }
      if (!moved) break;
    }
    if (wall && wall(b, r, step)) hit = true;
    return hit;
  }
  function ceiling(x, z, from, r = .25) {
    let best = 99;
    for (const o of cells[cell(z) * N + cell(x)]) { const dx = x - o.x, dz = z - o.z; let low; if (o.r !== undefined) { if (dx * dx + dz * dz > (o.r + r) ** 2) continue; low = o.y0; } else { const lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c; if (Math.abs(lx) > o.hw + r || Math.abs(lz) > o.hd + r) continue; low = lowAt(o, lz); } if (low > from && low < best) best = low; }
    return best;
  }
  return { fresh, use, box, ramp, post, drop, floor, floors, push, ceiling, get all() { return all; }, ground: (x, z) => ground(x, z), set pit(f) { pit = f; }, set wall(f) { wall = f; } };
})();
class Solids {
  constructor(tile = 21, skin = Paintbox) { this.tile = tile; this.bins = new Map(); this.skin = skin; }
  bin(x, z) {
    const k = Math.floor((x + 84) / this.tile) * 100 + Math.floor((z + 84) / this.tile);
    if (!this.bins.has(k)) this.bins.set(k, { P: new Grow(Float32Array), N: new Grow(Int8Array), U: new Grow(Float32Array), T: new Grow(Uint8Array), X: new Grow(Uint8Array), I: new Grow(Uint32Array), small: new Grow(Uint32Array), tiny: new Grow(Uint32Array) });
    return this.bins.get(k);
  }
  add(geo, m, { layer = 'stone', color = '#ffffff', moss = 0, gloss = 0, uvs = .5, own = false, grain = false, dark = null, hit = true, ao = 1, fine = false, lit = 0 } = {}) {
    const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv, idx = geo.index, L = this.skin.LAYER[layer], mirrored = m.determinant() < 0;
    const b = this.bin(m.elements[12], m.elements[14]), base = b.P.n / 3, nm = new THREE.Matrix3().getNormalMatrix(m), v = V3(), q = V3(), s = V3().setFromMatrixScale(m), off = [hash2(base, 3) * 7, hash2(base, 9) * 7];
    const fn = typeof color === 'function', one = fn ? null : Solids.tint(color, layer, this.skin);
    const from = [], side = [], tri = [], got = new Map(), count = idx ? idx.count : p.count; geo.boundingSphere || geo.computeBoundingSphere(); const size = geo.boundingSphere.radius * m.getMaxScaleOnAxis(), into = fine || size < .12 ? b.tiny : size < .26 ? b.small : b.I;
    for (let i = 0; i < count; i += 3) {
      const abc = [0, 1, 2].map(k => idx ? idx.getX(i + k) : i + k); let ax = 0;
      if (!own) { const X = Math.abs(n.getX(abc[0]) + n.getX(abc[1]) + n.getX(abc[2])), Y = Math.abs(n.getY(abc[0]) + n.getY(abc[1]) + n.getY(abc[2])), Z = Math.abs(n.getZ(abc[0]) + n.getZ(abc[1]) + n.getZ(abc[2])); ax = X > Y && X > Z ? 0 : Y > Z ? 1 : 2; }
      for (const k of abc) { const key = k * 3 + ax; let j = got.get(key); if (j === undefined) { got.set(key, j = from.length); from.push(k); side.push(ax); } tri.push(j); }
    }
    const W = new Float32Array(from.length * 3);
    for (let j = 0; j < from.length; j++) {
      const i = from[j], ax = side[j];
      v.fromBufferAttribute(p, i); q.fromBufferAttribute(n, i);
      const lx = v.x * s.x, ly = v.y * s.y, lz = v.z * s.z;
      if (own) b.U.push(uv.getX(i) * uvs, uv.getY(i) * uvs); else if (ax === 0) b.U.push(lz * uvs + off[0], ly * uvs + off[1]); else if (ax === 1) b.U.push(lx * uvs + off[0], lz * uvs + off[1]); else b.U.push(lx * uvs + off[0], ly * uvs + off[1]); if (grain) { const a = b.U.a, k = b.U.n; [a[k - 2], a[k - 1]] = [a[k - 1], a[k - 2]]; }
      v.applyMatrix4(m); q.applyMatrix3(nm).normalize(); v.toArray(W, j * 3);
      b.P.push(v.x, v.y, v.z); b.N.push(q.x * 127, q.y * 127, q.z * 127, 0);
      let a = ao; if (dark) a *= lerp(dark[2] ?? .45, 1, smooth(0, dark[1] ?? .8, v.y - dark[0]));
      const c = fn ? color(v.x, v.y, v.z) : one; b.T.push(Math.sqrt(clamp(c[0] / 2)) * 255, Math.sqrt(clamp(c[1] / 2)) * 255, Math.sqrt(clamp(c[2] / 2)) * 255, clamp(a) * 255);
      b.X.push(L, moss * 255, gloss * 255, Math.round(lit * 255));
    }
    for (let i = 0; i < count; i += 3) {
      const A = tri[i], B = tri[i + (mirrored ? 2 : 1)], C = tri[i + (mirrored ? 1 : 2)]; into.push(base + A, base + B, base + C);
      if (hit) Touch.add(W[A * 3], W[A * 3 + 1], W[A * 3 + 2], W[B * 3], W[B * 3 + 1], W[B * 3 + 2], W[C * 3], W[C * 3 + 1], W[C * 3 + 2], L);
    }
    return this;
  }
  static tint(hex, layer, skin = Paintbox) {
    const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, c = hexRGB(hex).map(lin);
    if (skin === Paintbox && { litter: 1, moss: 1, mud: 1, path: 1 }[layer]) return c;
    const mean = skin.MEAN[skin.LAYER[layer]] || [.3, .3, .3];
    return c.map((v, i) => v / mean[i]);
  }
  meshes(material) {
    return [...this.bins.values()].map(b => {
      const g = new THREE.BufferGeometry(), wide = b.P.n / 3 > 65535;
      g.setAttribute('position', new THREE.BufferAttribute(b.P.done(), 3)); g.setAttribute('normal', new THREE.BufferAttribute(b.N.done(), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(b.U.done(), 2));
      g.setAttribute('tint', new THREE.BufferAttribute(b.T.done(), 4, true)); g.setAttribute('info', new THREE.BufferAttribute(b.X.done(), 4)); const big = b.I.n, some = big + b.small.n, all = new (wide ? Uint32Array : Uint16Array)(some + b.tiny.n); all.set(b.I.done()); all.set(b.small.done(), big); all.set(b.tiny.done(), some); g.setIndex(new THREE.BufferAttribute(all, 1)); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, material); m.matrixAutoUpdate = false; m.layers.enable(1); m.steps = [Infinity, some, big]; return m;
    });
  }
  clear() { this.bins.clear(); }
  static far(meshes, eye, k = 1) { for (const m of meshes) { const s = m.geometry.boundingSphere, d = Math.hypot(s.center.x - eye.x, s.center.z - eye.z) - Math.min(s.radius, 15); m.geometry.setDrawRange(0, m.steps[d < 45 * k ? 0 : d < 80 * k ? 1 : 2]); } }
}
class Leaves {
  constructor(tile = 21, sheet = Paintbox.LEAF) { this.tile = tile; this.bins = new Map(); this.sheet = sheet; }
  bin(x, z) {
    const k = Math.floor((x + 84) / this.tile) * 100 + Math.floor((z + 84) / this.tile);
    if (!this.bins.has(k)) this.bins.set(k, { P: new Grow(Float32Array), N: new Grow(Int8Array), U: new Grow(Uint16Array), T: new Grow(Uint8Array), S: new Grow(Uint8Array), I: new Grow(Uint32Array) });
    return this.bins.get(k);
  }
  vert(b, x, y, z, nx, ny, nz, u, v, tint, ao, sway, phase) {
    const l = 127 / (Math.hypot(nx, ny, nz) || 1);
    b.P.push(x, y, z); b.N.push(nx * l, ny * l, nz * l, 0); b.U.push(u * 65535, v * 65535);
    b.T.push(Math.sqrt(clamp(tint[0] / 2)) * 255, Math.sqrt(clamp(tint[1] / 2)) * 255, Math.sqrt(clamp(tint[2] / 2)) * 255, clamp(ao) * 255); b.S.push(clamp(sway / 4) * 255, (phase % 1) * 255);
  }
  strip(kind, points, wide, { tint = [1, 1, 1], ao = [.4, 1], sway = [0, 1], phase = 0, fold = .12, side = null, up = .55, at = points[0], from = 0, to = 1 } = {}) {
    const b = this.bin(at.x, at.z), [u0, v0, uw, vh] = this.sheet[kind], n = points.length, base = b.P.n / 3, T = V3(), S = V3(), N = V3();
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), p = points[i], q = points[Math.min(n - 1, i + 1)], o = points[Math.max(0, i - 1)];
      T.subVectors(q, o).normalize(); if (side) S.copy(side); else { S.set(-T.z, 0, T.x); if (S.lengthSq() < .0001) S.set(1, 0, 0); } S.addScaledVector(T, -S.dot(T)).normalize(); N.crossVectors(S, T); if (!side && N.y < 0) N.negate();
      const w = (typeof wide === 'function' ? wide(t) : wide) / 2, f = fold * w, a = lerp(ao[0], ao[1], Math.sqrt(t)), sw = lerp(sway[0], sway[1], t * t), v = v0 + vh * lerp(from, to, t);
      for (const s of [-1, 0, 1]) this.vert(b, p.x + S.x * w * s + N.x * f * Math.abs(s), p.y + S.y * w * s + N.y * f * Math.abs(s), p.z + S.z * w * s + N.z * f * Math.abs(s), N.x - S.x * s * fold * 2.6, N.y - S.y * s * fold * 2.6 + up, N.z - S.z * s * fold * 2.6, u0 + uw * (s + 1) / 2, v, tint, a, sw, phase);
      if (i < n - 1) for (const s of [0, 1]) { const k = base + i * 3 + s; b.I.push(k, k + 1, k + 3, k + 1, k + 4, k + 3); }
    }
  }
  quad(kind, a, b, c, d, { tint = [1, 1, 1], from = 0, to = 1 } = {}) { const o = this.bin(a.x, a.z), [u0, v0, uw, vh] = this.sheet[kind], base = o.P.n / 3, N = V3().crossVectors(b.clone().sub(a), d.clone().sub(a)).normalize(); for (const [p, u, v] of [[a, from, 0], [b, to, 0], [c, to, 1], [d, from, 1]]) this.vert(o, p.x, p.y, p.z, N.x, N.y, N.z, u0 + uw * u, v0 + vh * v, tint, 1, 0, 0); o.I.push(base, base + 1, base + 2, base, base + 2, base + 3); }
  card(kind, c, right, up, { tint = [1, 1, 1], ao = [1, 1], sway = [1, 1], phase = 0, normal = null, puff = null, at = c, flip = false } = {}) {
    const b = this.bin(at.x, at.z), [u0, v0, uw, vh] = this.sheet[kind], base = b.P.n / 3, N = normal || V3().crossVectors(right, up).normalize(), Q = V3();
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const x = c.x + right.x * sx + up.x * sy, y = c.y + right.y * sx + up.y * sy, z = c.z + right.z * sx + up.z * sy;
      Q.copy(N); if (puff) Q.add(V3(x - puff.x, y - puff.y, z - puff.z).normalize().multiplyScalar(1.3)).normalize();
      const k = sy < 0 ? 0 : 1; this.vert(b, x, y, z, Q.x, Q.y, Q.z, u0 + uw * (flip ? 1 - (sx + 1) / 2 : (sx + 1) / 2), v0 + vh * (sy + 1) / 2, tint, ao[k], sway[k], phase);
    }
    b.I.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  meshes(material) {
    return [...this.bins.values()].map(b => {
      const g = new THREE.BufferGeometry(), wide = b.P.n / 3 > 65535;
      g.setAttribute('position', new THREE.BufferAttribute(b.P.done(), 3)); g.setAttribute('normal', new THREE.BufferAttribute(b.N.done(), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(b.U.done(), 2, true));
      const s = b.S.done(), sw = new Float32Array(s.length); for (let i = 0; i < s.length; i += 2) { sw[i] = s[i] / 255 * 4; sw[i + 1] = s[i + 1] / 255; }
      g.setAttribute('tint', new THREE.BufferAttribute(b.T.done(), 4, true)); g.setAttribute('sway', new THREE.BufferAttribute(sw, 2)); g.setIndex(new THREE.BufferAttribute(wide ? b.I.done() : Uint16Array.from(b.I.done()), 1));
      const m = new THREE.Mesh(g, material); m.matrixAutoUpdate = false; m.layers.enable(2); g.computeBoundingSphere(); g.boundingSphere.radius += 1; m.home = g.boundingSphere.center; return m;
    });
  }
  clear() { this.bins.clear(); }
}
const Hide = (() => {
  const CELL = 6; let HALF, N, cells, all, now = 0; const cell = v => clamp(Math.floor((v + HALF) / CELL), 0, N - 1);
  const fresh = half => ({ half, cells: Array.from({ length: (half * 2 / CELL) ** 2 }, () => []), all: [] });
  function use(s) { HALF = s.half; N = HALF * 2 / CELL; ({ cells, all } = s); }
  function add(x, y, z, r, thick = 1) { const o = { x, y, z, r, thick, seen: 0 }; all.push(o); for (let cz = cell(z - r); cz <= cell(z + r); cz++) for (let cx = cell(x - r); cx <= cell(x + r); cx++) cells[cz * N + cx].push(o); }
  function between(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, len = Math.hypot(dx, dy, dz) || .001, ux = dx / len, uy = dy / len, uz = dz / len, steps = Math.ceil(len / (CELL * .5)); let sum = 0; now++;
    for (let i = 0; i <= steps; i++) for (const o of cells[cell(a.z + dz * i / steps) * N + cell(a.x + dx * i / steps)]) {
      if (o.seen === now) continue; o.seen = now;
      const px = o.x - a.x, py = o.y - a.y, pz = o.z - a.z, t = px * ux + py * uy + pz * uz, d2 = px * px + py * py + pz * pz - t * t; if (d2 > o.r * o.r) continue;
      const h = Math.sqrt(o.r * o.r - d2); sum += Math.max(0, Math.min(len, t + h) - Math.max(0, t - h)) * o.thick;
    }
    return sum;
  }
  const inside = p => { for (const o of cells[cell(p.z) * N + cell(p.x)]) if ((p.x - o.x) ** 2 + (p.y - o.y) ** 2 + (p.z - o.z) ** 2 < o.r * o.r * .8) return true; return false; };
  return { fresh, use, add, between, inside, get all() { return all; } };
})();
class Mold {
  constructor(bones = false) { this.P = new Grow(Float32Array); this.N = new Grow(Float32Array); this.T = new Grow(Uint8Array); this.I = new Grow(Uint32Array); if (bones) { this.S = new Grow(Uint8Array); this.W = new Grow(Float32Array); } }
  add(geo, m, color, { gloss = .12, skin = 0, dim = null } = {}) {
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const p = geo.attributes.position, n = geo.attributes.normal, idx = geo.index, base = this.P.n / 3, v = V3(), q = V3(), nm = m && new THREE.Matrix3().getNormalMatrix(m), lin = Mold.lin;
    const flip = m && m.determinant() < 0;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); q.fromBufferAttribute(n, i); if (m) { v.applyMatrix4(m); q.applyMatrix3(nm).normalize(); }
      this.P.push(v.x, v.y, v.z); this.N.push(q.x, q.y, q.z);
      let c = typeof color === 'function' ? color(v.x, v.y, v.z, i) : color; if (typeof c === 'string') c = lin(c); const k = dim ? dim(v.x, v.y, v.z) : 1;
      this.T.push(Math.sqrt(clamp(c[0] * k / 2)) * 255, Math.sqrt(clamp(c[1] * k / 2)) * 255, Math.sqrt(clamp(c[2] * k / 2)) * 255, clamp(typeof gloss === 'function' ? gloss(v.x, v.y, v.z) : gloss) * 255);
      if (this.S) { const w = typeof skin === 'function' ? skin(v.x, v.y, v.z, i) : [[skin, 1]]; for (let k2 = 0; k2 < 4; k2++) { this.S.push(w[k2]?.[0] ?? 0); this.W.push(w[k2]?.[1] ?? 0); } }
    }
    const cnt = idx ? idx.count : p.count, g = i => base + (idx ? idx.getX(i) : i);
    for (let i = 0; i < cnt; i += 3) flip ? this.I.push(g(i), g(i + 2), g(i + 1)) : this.I.push(g(i), g(i + 1), g(i + 2));
    return this;
  }
  static lin(hex) { let c = Mold.known.get(hex); if (!c) { c = hexRGB(hex).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); Mold.known.set(hex, c); } return c; }
  geometry() {
    const g = new THREE.BufferGeometry(), A = (n, a, k, norm) => g.setAttribute(n, new THREE.BufferAttribute(a.done(), k, norm));
    A('position', this.P, 3); A('normal', this.N, 3); A('tint', this.T, 4, true); if (this.S) { A('skinIndex', this.S, 4); A('skinWeight', this.W, 4); }
    g.setIndex(new THREE.BufferAttribute(this.P.n / 3 > 65535 ? this.I.done() : Uint16Array.from(this.I.done()), 1)); g.computeBoundingSphere(); return g;
  }
}
Mold.known = new Map();
