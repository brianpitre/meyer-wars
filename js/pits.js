const Pits = (() => {
  const MANY = 4, SEG = 48, DEEP = 1.15, U = Look.U, any = (a, b) => a + Math.random() * (b - a), probe = { x: 0, y: 0, z: 0 };
  const edge = (a, s) => 1 + .08 * Math.sin(3 * a + s) + .05 * Math.sin(5 * a + s * 2.3) + .03 * Math.sin(8 * a + s * 4.1);
  const RINGS = [[1.012, .008, '#3B3937', 0, 1], [1.0, .070, '#302E2D', 0, 1], [.998, .078, '#8E8676', .004, 1], [.986, .20, '#807665', .008, .8], [.981, .215, '#6E5642', .008, .8], [.955, .78, '#5F4937', .028, .3], [.93, DEEP - .30, '#584332', .016, 0], [.80, DEEP - .06, '#66503B', .02, 0], [.62, DEEP, '#6A533C', .03, 0], [.42, DEEP, '#6A533C', .04, 0], [.22, DEEP, '#6A533C', .05, 0]];
  const FLOOR = [[.62, DEEP], [.80, DEEP - .06], [.93, DEEP - .30]], INSIDE = .93, BED = 7;
  const SLABS = 5, SIDES = 7, SV = 1 + SIDES + SIDES * 4;
  const depth = q => { if (q <= FLOOR[0][0]) return DEEP; for (let i = 1; i < FLOOR.length; i++) if (q <= FLOOR[i][0]) return lerp(FLOOR[i - 1][1], FLOOR[i][1], (q - FLOOR[i - 1][0]) / (FLOOR[i][0] - FLOOR[i - 1][0])); return FLOOR[FLOOR.length - 1][1]; };
  let scene, list = [], open = [], on = {}, built = false;
  function build(S) {
    if (built) return; built = true; scene = S; const look = Look.toy({ rim: 0 }), n = RINGS.length * SEG + 1, I = [];
    for (let j = 0; j < RINGS.length - 1; j++) for (let k = 0; k < SEG; k++) { const a = j * SEG + k, b = j * SEG + (k + 1) % SEG, c = a + SEG, d = b + SEG; I.push(a, b, c, b, d, c); }
    { const j = (RINGS.length - 1) * SEG; for (let k = 0; k < SEG; k++) I.push(j + k, j + (k + 1) % SEG, n - 1); }
    const J = []; for (let s = 0; s < SLABS; s++) { const o = s * SV; for (let k = 0; k < SIDES; k++) { J.push(o, o + 1 + k, o + 1 + (k + 1) % SIDES); const q = o + 1 + SIDES + k * 4; J.push(q, q + 1, q + 2, q, q + 2, q + 3); } }
    for (let i = 0; i < MANY; i++) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('tint', new THREE.BufferAttribute(new Uint8Array(n * 4), 4, true)); g.setIndex(I);
      const m = new THREE.Mesh(g, look); m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; scene.add(m);
      const rub = new THREE.BufferGeometry(), nr = SLABS * SV; rub.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nr * 3), 3)); rub.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nr * 3), 3)); rub.setAttribute('tint', new THREE.BufferAttribute(new Uint8Array(nr * 4), 4, true)); rub.setIndex(J);
      const rm = new THREE.Mesh(rub, look); rm.frustumCulled = false; rm.matrixAutoUpdate = false; rm.visible = false; scene.add(rm);
      const tris = I.length / 3 + SLABS * SIDES;
      list.push({ i, stage: 'off', x: 0, y: 0, z: 0, r: 1, seed: i * 1.7 + .4, t: 0, warn: 2.4, geo: g, mesh: m, rub, rubble: rm, slabs: [], I, set: { x: 0, y: 0, z: 0, r: 1, p: new Float32Array(tris * 9), n: tris, kind: Yards.LAYER.clay } });
    }
  }
  function end() { for (const p of list) shut(p, 'off'); Walk.pit = Walk.wall = Touch.hole = null; on = {}; }
  function begin(hooks = {}) { end(); on = hooks; Walk.pit = floorAt; Walk.wall = hold; Touch.hole = mouth; }
  function shut(p, stage) {
    const i = Touch.loose.indexOf(p.set); if (i >= 0) Touch.loose.splice(i, 1); p.mesh.visible = p.rubble.visible = false; p.stage = stage; p.t = 0; open = list.filter(o => o.stage === 'open');
    const how = U.pitHow.value[p.i]; how.set(p.seed, 0, 0, stage === 'patch' ? 1 : 0); if (stage === 'off') U.pits.value[p.i].set(0, 0, 0, 0);
  }
  function shape(p) {
    const P = p.geo.attributes.position.array, T = p.geo.attributes.tint.array, g = Here.ground; let o = 0, t = 0;
    const tone = Here.PIT || {}; RINGS.forEach(([q, d, hex, rough, follow], j) => { const c = Mold.lin(tone.rings ? tone.rings[j] : hex), bed = j >= BED, round = smooth(.5, .8, q); for (let k = 0; k < SEG; k++) {
      const a = (k + (bed ? (j - BED + 1) * .5 : 0)) / SEG * TAU, R = p.r * lerp(1, edge(a, p.seed), round) * q * (1 + rough * (hash2(k + p.i * 71, j * 13 + 2) * 2 - 1)), x = p.x + Math.sin(a) * R, z = p.z + Math.cos(a) * R, lump = bed ? (fbm2(x * 2.1 + p.seed * 9, z * 2.1 - p.seed * 5, 3) - .5) * (q > .7 ? .03 : .07) : 0; P[o++] = x; P[o++] = lerp(p.y, g(x, z), follow) - d + lump; P[o++] = z;
      const m = bed ? .72 + .62 * fbm2(x * 3.3 - p.seed * 7, z * 3.3 + p.seed * 3, 3) : (.84 + .32 * hash2(k * 3 + j, p.i + 5)) * (j > 1 && hash2(k, j * 7 + p.i) > .86 ? 1.5 : 1); for (let e = 0; e < 3; e++) T[t++] = Math.sqrt(clamp(c[e] * m / 2)) * 255; T[t++] = 8; } });
    { const c = Mold.lin(tone.rings ? tone.rings[RINGS.length - 1] : '#6A533C'), m = .72 + .62 * fbm2(p.x * 3.3 - p.seed * 7, p.z * 3.3 + p.seed * 3, 3); P[o++] = p.x; P[o++] = p.y - DEEP + (fbm2(p.x * 2.1 + p.seed * 9, p.z * 2.1 - p.seed * 5, 3) - .5) * .07; P[o++] = p.z; for (let e = 0; e < 3; e++) T[t++] = Math.sqrt(clamp(c[e] * m / 2)) * 255; T[t++] = 8; }
    p.geo.attributes.position.needsUpdate = p.geo.attributes.tint.needsUpdate = true; p.geo.computeVertexNormals(); p.geo.attributes.normal.needsUpdate = true;
    const S = p.set.p; p.I.forEach((v, i) => { S[i * 3] = P[v * 3]; S[i * 3 + 1] = P[v * 3 + 1]; S[i * 3 + 2] = P[v * 3 + 2]; }); Object.assign(p.set, { x: p.x, y: p.y - DEEP / 2, z: p.z, r: Math.hypot(p.r * 1.25, DEEP / 2 + .1) });
    rubble(p, p.I.length * 3);
  }
  function rubble(p, at) {
    const P = p.rub.attributes.position.array, N = p.rub.attributes.normal.array, T = p.rub.attributes.tint.array, S = p.set.p, top = Mold.lin(Here.PIT?.top || '#7D7A74'), side = Mold.lin(Here.PIT?.side || '#33302E'), salt = Math.floor(p.seed * 97) + p.i * 31; let o = 0, t = 0; p.slabs.length = 0;
    const put = (x, y, z, nx, ny, nz, c, m) => { P[o] = x; P[o + 1] = y; P[o + 2] = z; N[o] = nx; N[o + 1] = ny; N[o + 2] = nz; o += 3; for (let e = 0; e < 3; e++) T[t++] = Math.sqrt(clamp(c[e] * m / 2)) * 255; T[t++] = 8; };
    for (let s = 0; s < SLABS; s++) {
      const h = k => hash2(s * 17 + k, salt), a = s ? (s - 1) / 4 * TAU + p.seed + (h(1) - .5) * .5 : h(1) * TAU, d = s ? p.r * lerp(.40, .46, h(2)) : p.r * .04, size = s ? lerp(.17, .24, h(3)) : lerp(.14, .18, h(3)), thick = lerp(.045, .07, h(4)), cx = p.x + Math.sin(a) * d, cz = p.z + Math.cos(a) * d, y0 = p.y - DEEP - .012, y1 = y0 + thick, spin = h(5) * TAU, shade = lerp(.82, 1.12, h(6)), ring = [];
      for (let k = 0; k < SIDES; k++) { const b = spin + k / SIDES * TAU, r = size * lerp(.74, 1, hash2(s * 7 + k, salt + 3)); ring.push([cx + Math.sin(b) * r, cz + Math.cos(b) * r]); }
      put(cx, y1, cz, 0, 1, 0, top, shade); for (const [x, z] of ring) put(x, y1, z, 0, 1, 0, top, shade * lerp(.9, 1.08, hash2(Math.floor(x * 50), Math.floor(z * 50))));
      ring.forEach(([x, z], k) => { const [x2, z2] = ring[(k + 1) % SIDES], dx = x2 - x, dz = z2 - z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l; put(x, y1, z, nx, 0, nz, side, 1.25); put(x, y0, z, nx, 0, nz, side, .8); put(x2, y0, z2, nx, 0, nz, side, .8); put(x2, y1, z2, nx, 0, nz, side, 1.25); });
      ring.forEach(([x, z], k) => { const [x2, z2] = ring[(k + 1) % SIDES]; S[at++] = cx; S[at++] = y1; S[at++] = cz; S[at++] = x; S[at++] = y1; S[at++] = z; S[at++] = x2; S[at++] = y1; S[at++] = z2; });
      p.slabs.push({ x: cx, z: cz, r: size * .72, y: y1 });
    }
    p.rub.attributes.position.needsUpdate = p.rub.attributes.normal.needsUpdate = p.rub.attributes.tint.needsUpdate = true;
  }
  const R = (p, x, z) => p.r * edge(Math.atan2(x - p.x, z - p.z), p.seed);
  function floorAt(x, z) { for (const p of open) { const dx = x - p.x, dz = z - p.z, d2 = dx * dx + dz * dz; if (d2 > p.r * p.r * 1.5) continue; const d = Math.sqrt(d2), e = R(p, x, z); if (d < e - .04) { for (const s of p.slabs) if (Math.hypot(x - s.x, z - s.z) < s.r) return s.y; return p.y - depth(d / e); } } return null; }
  function hold(b, r, step) {
    let hit = false; for (const p of open) { const dx = b.x - p.x, dz = b.z - p.z, d2 = dx * dx + dz * dz; if (d2 > p.r * p.r * 1.5 || b.y + step >= p.y - .02) continue; const d = Math.sqrt(d2) || .001, e = R(p, b.x, b.z); if (d > e * 1.02) continue; const most = Math.max(.04, INSIDE * e - r); if (d > most) { b.x = p.x + dx / d * most; b.z = p.z + dz / d * most; hit = true; } } return hit;
  }
  function mouth(x, y, z) { for (const p of open) { if (Math.abs(y - p.y) > .3) continue; const dx = x - p.x, dz = z - p.z, d2 = dx * dx + dz * dz; if (d2 < p.r * p.r * 1.5 && Math.sqrt(d2) < R(p, x, z) * U.pitHow.value[p.i].z) return true; } return false; }
  function at(x, z, more = 0, not = null) { for (const p of list) { if (p === not || p.stage !== 'open' && p.stage !== 'crack') continue; if (Math.hypot(x - p.x, z - p.z) < p.r * 1.16 + more) return p; } return null; }
  function under(b) { for (const p of open) { if (b.y > p.y - .3) continue; const d = Math.hypot(b.x - p.x, b.z - p.z); if (d < p.r * 1.2 && d < R(p, b.x, b.z)) return p; } return null; }
  function between(a, b, r = .3) { for (const p of list) { if (p.stage !== 'open' && p.stage !== 'crack') continue; const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1, t = clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / l2); if (Math.hypot(a.x + dx * t - p.x, a.z + dz * t - p.z) < p.r * 1.16 + r) return p; } return null; }
  function out(p, b, to = null, room = .5) {
    const a0 = to ? Math.atan2(to.x - p.x, to.z - p.z) : Math.atan2(b.x - p.x, b.z - p.z);
    for (let k = 0; k < 13; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .48, e = p.r * edge(a, p.seed) + room, x = p.x + Math.sin(a) * e, z = p.z + Math.cos(a) * e, y = Here.ground(x, z); if (Math.abs(y - p.y) > .4 || at(x, z, .1, p) || Walk.floors(x, z).length > 1) continue; probe.x = x; probe.y = y; probe.z = z; if (Walk.push(probe, Math.max(.2, room - .25), .8, .3)) continue; return { x, y, z }; }
    return null;
  }
  function fits(x, z, r, ok) {
    if (!Here.ROADS.holds(x, z, r) || at(x, z, r * 1.3 + 1.2) || on.clear && !on.clear(x, z, r)) return false; for (const [cx, cz] of Here.COVERS || []) if (Math.hypot(x - cx, z - cz) < r * 1.3 + .7) return false; for (const p of list) if (p.stage === 'patch' && Math.hypot(x - p.x, z - p.z) < (p.r + r) * 1.2) return false;
    for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, e = r * 1.3, px = x + Math.sin(a) * e, pz = z + Math.cos(a) * e; if (Walk.floors(px, pz).length > 1 || Walk.floors(x + Math.sin(a) * e * .5, z + Math.cos(a) * e * .5).length > 1) return false; }
    probe.x = x; probe.y = Here.ground(x, z); probe.z = z; if (Walk.push(probe, r * 1.25, 2, .05)) return false; return !ok || ok(x, z, r);
  }
  function spot(b, yaw, min = 6, max = 15, ok = null) {
    let best = null, most = -1e9;
    for (let k = 0; k < 28; k++) {
      const a = yaw + any(-1.5, 1.5) * (k < 18 ? 1 : 2.1), d = any(min, max), tx = b.x + Math.sin(a) * d, tz = b.z + Math.cos(a) * d, RD = Here.ROADS; let near = null, name = ''; for (const n in RD.STREETS) { const q = RD.nearest(n, tx, tz); if (!near || q.d < near.d) { near = q; name = n; } } if (near.d > 5) continue;
      const r = any(1.3, 1.8), side = any(-1, 1) * Math.max(0, RD.WIDE - r * 1.22 - .35), p = RD.along(name, clamp(near.far + any(-2, 2), 1, RD.STREETS[name].long - 1), side), e = Math.hypot(p.x - b.x, p.z - b.z); if (e < min || e > max + 4 || !fits(p.x, p.z, r, ok)) continue;
      const s = -Math.abs(turn(yaw, Math.atan2(p.x - b.x, p.z - b.z))) * 1.5 - Math.abs(e - (min + max) / 2) * .2 + Math.random() * 2; if (s > most) { most = s; best = { x: p.x, z: p.z, r }; }
    }
    return best;
  }
  function crack(x, z, r = 1.5, warn = 2.4) {
    if (!fits(x, z, r)) return null; const p = list.find(q => q.stage === 'off') || list.filter(q => q.stage === 'patch' && hidden(q) && !on.seen?.(q)).sort((a, b) => b.t - a.t)[0]; if (!p) return null;
    shut(p, 'crack'); Object.assign(p, { x, z, r, y: Here.ground(x, z), warn, said: 0, seed: any(0, 6.28) }); start(p); return p;
  }
  function start(p) { U.pits.value[p.i].set(p.x, p.z, p.r, p.y); U.pitHow.value[p.i].set(p.seed, 0, 0, 0); shape(p); Sound.play.crack?.(p.x, p.z); on.cracking?.(p); }
  function here(i, x, z, r, warn, seed) { const p = list[i]; if (!p) return; shut(p, 'crack'); Object.assign(p, { x, z, r, y: Here.ground(x, z), warn, said: 0, seed }); start(p); }
  function patch(i) { if (list[i] && list[i].stage === 'open') shut(list[i], 'patch'); }
  const DUST = [.30, .26, .21], GRIT = [.05, .05, .05];
  function fall(p) {
    p.stage = 'open'; p.t = 0; p.mesh.visible = p.rubble.visible = true; Touch.loose.push(p.set); open = list.filter(o => o.stage === 'open'); Sound.play.cave?.(p.x, p.z);
    for (let i = 0; i < 34; i++) { const a = any(0, TAU), d = p.r * Math.sqrt(Math.random()) * 1.05; Paint.speck(p.x + Math.sin(a) * d, p.y + any(-.5, .15), p.z + Math.cos(a) * d, Math.sin(a) * any(.2, 1.3), any(.5, 2.4), Math.cos(a) * any(.2, 1.3), DUST, any(.32, .62), any(1.2, 2.4), 0, { g: .5, d: 1.5, a: .34, bigger: 1.7 }); }
    for (let i = 0; i < 26; i++) { const a = any(0, TAU), d = p.r * any(.6, 1.0); Paint.speck(p.x + Math.sin(a) * d, p.y + .05, p.z + Math.cos(a) * d, Math.sin(a) * any(.5, 2.6), any(1.5, 4.5), Math.cos(a) * any(.5, 2.6), GRIT, any(.03, .07), any(.6, 1.1), 1, { g: 11, d: .4 }); }
    on.caved?.(p);
  }
  const sight = new THREE.Frustum(), ball = new THREE.Sphere(V3(), 1), M4 = new THREE.Matrix4(); let cam = null;
  function hidden(p) { if (!cam) return true; const d = Math.hypot(p.x - cam.position.x, p.z - cam.position.z); if (d < 9) return false; if (d > 70) return true; ball.center.set(p.x, p.y, p.z); ball.radius = p.r * 1.6; return !sight.intersectsSphere(ball); }
  function tick(dt, camera, bodies = [], stay = 30) {
    cam = camera; sight.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    for (const p of list) {
      if (p.stage === 'off') continue; p.t += dt; const how = U.pitHow.value[p.i];
      if (p.stage === 'crack') {
        how.y = clamp(p.t / p.warn) ** .7; if (p.t > p.said) { p.said = p.t + any(.25, .6); Sound.play.tick?.(p.x, p.z); const a = any(0, TAU), d = p.r * any(.2, 1.2); Paint.speck(p.x + Math.sin(a) * d, p.y + .03, p.z + Math.cos(a) * d, 0, any(.3, .8), 0, DUST, any(.12, .22), any(.6, 1.1), 0, { g: 0, d: 1.2, a: .30, bigger: 1.5 }); }
        if (p.t >= p.warn) fall(p);
      } else if (p.stage === 'open') {
        how.z = Math.min(1, p.t / .26); how.y = 1;
        if (p.t > stay && hidden(p) && !on.seen?.(p) && !bodies.some(b => Math.hypot(b.x - p.x, b.z - p.z) < p.r * 1.3 + (b.r || .3))) { shut(p, 'patch'); on.patched?.(p); }
      }
    }
  }
  return { build, begin, end, tick, crack, here, patch, spot, fits, at, under, between, out, edge, DEEP, get list() { return list; }, get open() { return open; }, get built() { return built; } };
})();
