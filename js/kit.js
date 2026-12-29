const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const damp = (a, b, rate, dt) => lerp(a, b, 1 - Math.exp(-rate * dt));
const turn = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
function seeded(seed) {
  let a = seed >>> 0;
  const r = () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.in = (lo, hi) => lo + (hi - lo) * r();
  r.pick = a => a[Math.floor(r() * a.length)];
  return r;
}
function shuffle(list, r = Math.random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const hash2 = (i, j) => {
  let n = Math.imul(i, 374761393) ^ Math.imul(j, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
const hash3 = (i, j, k) => {
  let n = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1440662683);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
function noise2(x, y, wrap = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const m = wrap ? n => ((n % wrap) + wrap) % wrap : n => n;
  const a = hash2(m(xi), m(yi)), b = hash2(m(xi + 1), m(yi)), c = hash2(m(xi), m(yi + 1)), d = hash2(m(xi + 1), m(yi + 1));
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
}
function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), s = t => t * t * (3 - 2 * t);
  const u = s(x - xi), v = s(y - yi), w = s(z - zi), l = lerp, h = hash3;
  return l(l(l(h(xi, yi, zi), h(xi + 1, yi, zi), u), l(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u), v),
    l(l(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), l(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u), v), w) * 2 - 1;
}
const fbm2 = (x, y, oct = 4) => { let s = 0, a = .5; for (let i = 0; i < oct; i++) { s += a * noise2(x, y); x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; a *= .5; } return s; };
const fbm3 = (x, y, z, oct = 3) => { let s = 0, a = .5; for (let i = 0; i < oct; i++) { s += a * noise3(x, y, z); x = x * 2.03 + 7.1; y = y * 2.03 - 3.7; z = z * 2.03 + 1.9; a *= .5; } return s; };
const hexRGB = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mixHex = (a, b, t) => { const p = hexRGB(a), q = hexRGB(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], t)).toString(16).padStart(2, '0')).join(''); };
const shadeHex = (hex, amount) => mixHex(hex, amount < 0 ? '#000000' : '#ffffff', Math.abs(amount));
const SHAPE = {
  box(w, h, d, c = .03) {
    c = Math.min(c, w * .45, h * .45, d * .45);
    const P = [], N = [], I = [], id = new Map(), H = [w / 2, h / 2, d / 2];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) for (let ax = 0; ax < 3; ax++) {
      const s = [sx, sy, sz];
      id.set(`${sx},${sy},${sz},${ax}`, P.length / 3);
      for (let k = 0; k < 3; k++) { P.push(s[k] * (H[k] - (k === ax ? 0 : c))); N.push(k === ax ? s[k] : 0); }
    }
    const at = (s, ax) => id.get(`${s[0]},${s[1]},${s[2]},${ax}`);
    const tri = (a, b, c2) => {
      const p = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], A = p(a), B = p(b), C = p(c2);
      const u = B.map((v, i) => v - A[i]), v = C.map((q, i) => q - A[i]);
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const mid = A.map((q, i) => q + B[i] + C[i]);
      (n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] >= 0) ? I.push(a, b, c2) : I.push(a, c2, b);
    };
    for (let ax = 0; ax < 3; ax++) {
      const b = (ax + 1) % 3, c2 = (ax + 2) % 3;
      for (const s of [-1, 1]) {
        const v = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => { const e = []; e[ax] = s; e[b] = p; e[c2] = q; return at(e, ax); });
        tri(v[0], v[1], v[2]); tri(v[0], v[2], v[3]);
      }
      for (const p of [-1, 1]) for (const q of [-1, 1]) {
        const e = s => { const r = []; r[ax] = s; r[b] = p; r[c2] = q; return r; };
        const v = [at(e(-1), b), at(e(1), b), at(e(1), c2), at(e(-1), c2)];
        tri(v[0], v[1], v[2]); tri(v[0], v[2], v[3]);
      }
    }
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const s = [sx, sy, sz]; tri(at(s, 0), at(s, 1), at(s, 2)); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setIndex(I);
    return g;
  },
  ball: (r = 1, a = 18, b = 12) => new THREE.SphereGeometry(r, a, b),
  cyl: (top, bottom, h, seg = 20, open = false) => new THREE.CylinderGeometry(top, bottom, h, seg, 1, open),
  pill: (r, len, seg = 12) => new THREE.CapsuleGeometry(r, len, 5, seg),
  ring: (R, r, seg = 32, tube = 8) => new THREE.TorusGeometry(R, r, tube, seg).rotateX(Math.PI / 2),
  spin: (pts, seg = 24) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(Math.max(p[0], .0001), p[1])), seg),
  pipe(pts, r, seg = 20, sides = 7) {
    const c = new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), g = new THREE.TubeGeometry(c, seg, r, sides), { position, normal, uv } = g.attributes, P = [...position.array], N = [...normal.array], U = [...uv.array], I = [...g.index.array];
    for (const e of [0, 1]) { const b = P.length / 3, k = e * seg * (sides + 1), t = c.getTangentAt(e).multiplyScalar(e ? 1 : -1), m = c.getPointAt(e); P.push(m.x, m.y, m.z); N.push(t.x, t.y, t.z); U.push(uv.getX(k), .5); for (let j = 0; j <= sides; j++) { P.push(position.getX(k + j), position.getY(k + j), position.getZ(k + j)); N.push(t.x, t.y, t.z); U.push(uv.getX(k + j), uv.getY(k + j)); if (j < sides) I.push(b, b + 1 + j + e, b + 2 + j - e); } }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); o.setIndex(I); return o;
  },
  hose(points, radius, { rings = 16, sides = 12, cap = true, turnUV = 2, flatEnd = false, round = 0 } = {}) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => V3(...p))), F = curve.computeFrenetFrames(rings, false);
    const P = [], U = [], I = [], len = curve.getLength(), n = sides + 1;
    for (let i = 0; i <= rings; i++) {
      const t = i / rings, o = curve.getPointAt(t), A = F.normals[i], B = F.binormals[i];
      for (let j = 0; j <= sides; j++) {
        const a = j / sides * TAU, r = typeof radius === 'function' ? radius(t, a) : radius, c = Math.cos(a) * r, s = Math.sin(a) * r;
        P.push(o.x + A.x * c + B.x * s, o.y + A.y * c + B.y * s, o.z + A.z * c + B.z * s);
        U.push(j / sides * turnUV, t * len);
        if (i < rings && j < sides) { const k = i * n + j; I.push(k, k + 1, k + n, k + 1, k + n + 1, k + n); }
      }
    }
    for (let q = 1; q <= round; q++) {
      const o = curve.getPointAt(1), T = F.tangents[rings], A = F.normals[rings], B = F.binormals[rings], R = typeof radius === 'function' ? radius(1, 0) : radius, h = q / round * Math.PI / 2, out = Math.sin(h) * R, r = q === round ? 0 : Math.cos(h) * R, k = (rings + q - 1) * n;
      for (let j = 0; j <= sides; j++) { const a = j / sides * TAU, c = Math.cos(a) * r, s = Math.sin(a) * r; P.push(o.x + T.x * out + A.x * c + B.x * s, o.y + T.y * out + A.y * c + B.y * s, o.z + T.z * out + A.z * c + B.z * s); U.push(j / sides * turnUV, len + out); if (j < sides) { const e = k + j; I.push(e, e + 1, e + n); if (q < round) I.push(e + 1, e + n + 1, e + n); } }
    }
    if (cap) for (const [i, flip] of round ? [[0, false]] : [[0, false], [rings, true]]) {
      const o = curve.getPointAt(i / rings), c = P.length / 3;
      P.push(o.x, o.y, o.z); U.push(.5, .5);
      for (let j = 0; j < sides; j++) { const k = i * n + j; flip ? I.push(c, k, k + 1) : I.push(c, k + 1, k); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(I); g.computeVertexNormals();
    const N = g.attributes.normal;
    if (round) for (let j = 0; j <= sides; j++) N.setXYZ((rings + round) * n + j, F.tangents[rings].x, F.tangents[rings].y, F.tangents[rings].z);
    for (let i = 0; i < rings + round + (round ? 0 : 1); i++) {
      const a = i * n, b = a + sides, v = V3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize();
      N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z);
    }
    return g;
  },
  loft(rings, capA = true, capB = true) {
    const n = rings[0].length, P = [], I = [];
    rings.forEach(r => r.forEach(p => P.push(p[0], p[1], p[2])));
    for (let a = 0; a < rings.length - 1; a++) for (let b = 0; b < n; b++) {
      const c = (b + 1) % n, i = a * n + b, j = a * n + c;
      I.push(i, i + n, j, j, i + n, j + n);
    }
    const cap = (ring, flip) => {
      const r = rings[ring], base = P.length / 3, m = [0, 0, 0];
      r.forEach(p => { for (let k = 0; k < 3; k++) m[k] += p[k] / n; });
      r.forEach(p => P.push(...p)); P.push(...m);
      for (let b = 0; b < n; b++) flip ? I.push(base + n, base + (b + 1) % n, base + b) : I.push(base + n, base + b, base + (b + 1) % n);
    };
    if (capA) cap(0, false);
    if (capB) cap(rings.length - 1, true);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setIndex(I); g.computeVertexNormals();
    return g;
  },
  oval: (rx, rz, y, n = 20, ox = 0, oz = 0, sq = 1) => Array.from({ length: n }, (_, i) => {
    const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a);
    return [ox + rx * Math.sign(c) * Math.abs(c) ** sq, y, oz + rz * Math.sign(s) * Math.abs(s) ** sq];
  }),
  drape(at, us, vs, close = false) {
    const P = [], U = [], I = [], n = vs.length;
    us.forEach((u, i) => vs.forEach((v, j) => { const p = at(u, v); P.push(p[0], p[1], p[2]); U.push(i / (us.length - 1), j / (n - 1)); if (i < us.length - 1 && j < n - 1) { const k = i * n + j; I.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); } }));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    if (close) { const N = g.attributes.normal, e = (us.length - 1) * n; for (let j = 0; j < n; j++) { const v = V3(N.getX(j) + N.getX(e + j), N.getY(j) + N.getY(e + j), N.getZ(j) + N.getZ(e + j)).normalize(); N.setXYZ(j, v.x, v.y, v.z); N.setXYZ(e + j, v.x, v.y, v.z); } }
    return g;
  },
  flip(g) { const a = g.index.array, N = g.attributes.normal; for (let i = 0; i < a.length; i += 3) [a[i + 1], a[i + 2]] = [a[i + 2], a[i + 1]]; for (let i = 0; i < N.array.length; i++) N.array[i] *= -1; return g; },
    outward(g, cx, cy, cz) {
    const p = g.attributes.position, n = g.attributes.normal; if (cx === undefined) { g.computeBoundingBox(); const c = g.boundingBox.getCenter(V3()); cx = c.x; cy = c.y; cz = c.z; }
    let s = 0; for (let i = 0; i < p.count; i++) s += n.getX(i) * (p.getX(i) - cx) + n.getY(i) * (p.getY(i) - cy) + n.getZ(i) * (p.getZ(i) - cz);
    if (s < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; }
    return g;
  },
  slab(draw, depth, bevel = .01, curve = 8) {
    const s = new THREE.Shape(); draw(s);
    return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: curve }).translate(0, 0, -depth / 2);
  },
  rock(seed, detail = 2, rough = .34, flat = .5) {
    const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, r = seeded(seed), o = [r() * 50, r() * 50, r() * 50], v = V3();
    const cuts = Array.from({ length: 9 }, () => [V3(r() - .5, (r() - .5) * .8, r() - .5).normalize(), r.in(.62, .92)]);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      let s = 1 + rough * fbm3(v.x * 1.5 + o[0], v.y * 1.5 + o[1], v.z * 1.5 + o[2], 4);
      for (const [n, far] of cuts) { const d = v.dot(n) * s; if (d > far) s *= lerp(1, far / d, flat * 1.6 > 1 ? 1 : flat * 1.6); }
      p.setXYZ(i, v.x * s, v.y * s, v.z * s);
    }
    const key = new Map(), N = new Float32Array(p.count * 3), a = V3(), b = V3(), c = V3(), n = V3();
    const k = i => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
    const face = [];
    for (let i = 0; i < p.count; i += 3) {
      a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
      n.copy(b).sub(a).cross(c.sub(a)); face.push(n.clone().normalize());
      for (let q = 0; q < 3; q++) { const s = k(i + q); if (!key.has(s)) key.set(s, V3()); key.get(s).add(n); }
    }
    for (let i = 0; i < p.count; i++) { n.copy(key.get(k(i))).normalize().lerp(face[Math.floor(i / 3)], .35).normalize().toArray(N, i * 3); }
    g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.deleteAttribute('uv');
    return g;
  },
};
const place = (x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, s = 1, sx = 1, sy = 1, sz = 1 } = {}) => new THREE.Matrix4().compose(
  V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V3(s * sx, s * sy, s * sz));
class Grow {
  constructor(Type, size = 4096) { this.a = new Type(size); this.n = 0; }
  need(k) { if (this.n + k > this.a.length) { const b = new this.a.constructor(Math.max(this.a.length * 2, this.n + k)); b.set(this.a); this.a = b; } }
  push(...v) { this.need(v.length); for (const x of v) this.a[this.n++] = x; }
  done() { return this.a.slice(0, this.n); }
}
function sheet(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); draw(x, w, h);
  return c;
}
