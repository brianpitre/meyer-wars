const Clay = (() => {
  function prepare(lumps) { return lumps.map(l => { const [ax, ay, az] = l.a, [bx, by, bz] = l.b || l.a, w = l.w || [1, 1, 1]; return { bone: l.bone ?? 0, ax, ay, az, ux: (bx - ax) / w[0], uy: (by - ay) / w[1], uz: (bz - az) / w[2], ra: l.ra, rb: l.rb ?? l.ra, k: l.k ?? .03, ix: 1 / w[0], iy: 1 / w[1], iz: 1 / w[2], least: Math.min(1, ...w), cut: !!l.cut, uu: ((bx - ax) / w[0]) ** 2 + ((by - ay) / w[1]) ** 2 + ((bz - az) / w[2]) ** 2 || 1e-9 }; }); }
  function far(l, x, y, z) { const px = (x - l.ax) * l.ix, py = (y - l.ay) * l.iy, pz = (z - l.az) * l.iz; let h = (px * l.ux + py * l.uy + pz * l.uz) / l.uu; h = h < 0 ? 0 : h > 1 ? 1 : h; const qx = px - l.ux * h, qy = py - l.uy * h, qz = pz - l.uz * h; return (Math.sqrt(qx * qx + qy * qy + qz * qz) - (l.ra + (l.rb - l.ra) * h)) * l.least; }
  function field(L, x, y, z) {
    let d = 1e3; for (let i = 0; i < L.length; i++) { const l = L[i], e = far(l, x, y, z), k = l.k; if (l.cut) { const g = -e, h = Math.max(0, 1 - Math.abs(d - g) / k); d = Math.max(d, g) + h * h * k * .25; } else { const h = Math.max(0, 1 - Math.abs(d - e) / k); d = Math.min(d, e) - h * h * k * .25; } } return d;
  }
  function skin(lumps, cell, { soft = .014 } = {}) {
    const L = prepare(lumps), lo = [1e3, 1e3, 1e3], hi = [-1e3, -1e3, -1e3]; for (const l of lumps) if (!l.cut) for (const [p, r] of [[l.a, l.ra], [l.b || l.a, l.rb ?? l.ra]]) for (let k = 0; k < 3; k++) { const e = r * Math.max(1, (l.w || [1, 1, 1])[k]) + cell * 3; lo[k] = Math.min(lo[k], p[k] - e); hi[k] = Math.max(hi[k], p[k] + e); }
    const B = 4, [nx, ny, nz] = [0, 1, 2].map(k => Math.ceil((hi[k] - lo[k]) / cell / B) * B + 1), D = new Float32Array(nx * ny * nz).fill(1), id = (i, j, k) => (k * ny + j) * nx + i, reach = B * cell * .87 + cell, X = i => lo[0] + i * cell, Y = j => lo[1] + j * cell, Z = k => lo[2] + k * cell;
    for (let k = 0; k < nz - 1; k += B) for (let j = 0; j < ny - 1; j += B) for (let i = 0; i < nx - 1; i += B) { const m = field(L, X(i + B / 2), Y(j + B / 2), Z(k + B / 2)), near = Math.abs(m) < reach; for (let c = k; c <= k + B; c++) for (let b = j; b <= j + B; b++) for (let a = i; a <= i + B; a++) { const q = id(a, b, c); if (near) { if (D[q] === 1 || Math.abs(D[q]) >= reach) D[q] = field(L, X(a), Y(b), Z(c)); } else if (D[q] === 1) D[q] = m; } }
    const P = [], at = new Map(), I = []; for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let mask = 0; const v = []; for (let c = 0; c < 8; c++) { v[c] = D[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (v[c] < 0) mask |= 1 << c; } if (!mask || mask === 255) continue; let x = 0, y = 0, z = 0, n = 0;
      for (const [a, b] of EDGES) { if (v[a] < 0 === v[b] < 0) continue; const t = v[a] / (v[a] - v[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
      at.set(id(i, j, k), P.length / 3); P.push(X(i + x / n), Y(j + y / n), Z(k + z / n));
    }
    const quad = (a, b, c, d, flip) => { const q = [at.get(a), at.get(b), at.get(c), at.get(d)]; if (q.includes(undefined)) return; flip ? I.push(q[0], q[2], q[1], q[0], q[3], q[2]) : I.push(q[0], q[1], q[2], q[0], q[2], q[3]); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = D[id(i, j, k)] < 0; if (o !== D[id(i + 1, j, k)] < 0) quad(id(i, j - 1, k - 1), id(i, j, k - 1), id(i, j, k), id(i, j - 1, k), !o); if (o !== D[id(i, j + 1, k)] < 0) quad(id(i - 1, j, k - 1), id(i - 1, j, k), id(i, j, k), id(i, j, k - 1), !o); if (o !== D[id(i, j, k + 1)] < 0) quad(id(i - 1, j - 1, k), id(i, j - 1, k), id(i, j, k), id(i - 1, j, k), !o); }
    const n = P.length / 3, N = new Float32Array(n * 3), hold = new Array(n), e = cell * .35, bones = [...new Set(L.filter(l => !l.cut).map(l => l.bone))]; for (let i = 0; i < n; i++) {
      let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], gx, gy, gz, l; for (let r = 0; r < 3; r++) { gx = field(L, x + e, y, z) - field(L, x - e, y, z); gy = field(L, x, y + e, z) - field(L, x, y - e, z); gz = field(L, x, y, z + e) - field(L, x, y, z - e); l = Math.hypot(gx, gy, gz) || 1; if (r === 2) break; const d = clamp(field(L, x, y, z), -cell, cell) * .9 / l; x -= gx * d; y -= gy * d; z -= gz * d; } P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; N[i * 3] = gx / l; N[i * 3 + 1] = gy / l; N[i * 3 + 2] = gz / l;
      const w = bones.map(b => { let d = 1e3; for (const q of L) if (q.bone === b && !q.cut) d = Math.min(d, far(q, x, y, z)); return [b, d]; }).sort((a, b) => a[1] - b[1]).slice(0, 4), top = w[0][1]; let s = 0; for (const q of w) { q[1] = Math.exp(-(q[1] - top) / soft); s += q[1]; } for (const q of w) q[1] /= s; hold[i] = w;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(I); g.hold = hold; return g;
  }
  const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  return { skin, prepare, far, field };
})();
