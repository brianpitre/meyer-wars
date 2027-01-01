const Poop = (() => {
  const any = (a, b) => a + Math.random() * (b - a), MOST = 16, FLIES = 3, UP = V3(0, 1, 0), probe = { x: 0, y: 0, z: 0 };
  let scene, piles = [], on = {}, built = false, want = 0, was = null;
  function pileShape() {
    const m = new Mold(), TURNS = 2.6, R0 = .125, IN = .048, r0 = .062, THIN = .78, N = 104, Rn = n => Math.max(0, R0 - n * IN), yn = n => r0 * .92 + .102 * n - .013 * n * n, thick = n => r0 * THIN ** n * lerp(1, .5, smooth(TURNS - .5, TURNS, n));
    const pts = [], far = [0]; for (let i = 0; i <= N; i++) { const n = i / N * TURNS, a = n * TAU; pts.push([Math.cos(a) * Rn(n), yn(n), Math.sin(a) * Rn(n)]); } const top = yn(TURNS); pts.push([.006, top + .022, .010], [.022, top + .040, .020]);
    for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
    const where = t => { const L = t * far[far.length - 1]; let i = 1; while (i < far.length - 1 && far[i] < L) i++; const k = i - 1 + clamp((L - far[i - 1]) / (far[i] - far[i - 1] || 1)); return k <= N ? [k / N * TURNS, 0] : [TURNS, clamp((k - N) / 2)]; };
    const rope = t => { const [n, tip] = where(t), L = t * far[far.length - 1], nose = L < r0 ? Math.sqrt(Math.max(0, 1 - (1 - L / r0) ** 2)) : 1; return thick(n) * lerp(1, .34, tip) * Math.max(nose, .02); };
    const shade = (x, y, z) => { let best = 1e9, k = 0; for (let i = 0; i <= N; i += 2) { const p = pts[i], d = (x - p[0]) ** 2 + (y - p[1]) ** 2 + (z - p[2]) ** 2; if (d < best) { best = d; k = i; } } const n = k / N * TURNS; return lerp(.50, 1.12, smooth(-.85, .55, (y - pts[k][1]) / thick(n))) * (.86 + .34 * fbm3(x * 30, y * 30, z * 30)); };
    m.add(SHAPE.hose(pts, t => rope(t), { rings: 190, sides: 16, round: 4 }), null, '#7B4F2A', { gloss: .34, dim: shade });
    { const g = SHAPE.ball(.2, 56, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .10 * Math.sin(a * 3 + 1) + .07 * Math.sin(a * 5 + 2.2) + .04 * Math.sin(a * 9); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); m.add(g, place(0, .002, 0, { sy: .024 }), '#3A2614', { gloss: .3 }); }
    return m.geometry();
  }
  function flyShape() {
    const m = new Mold(); m.add(SHAPE.ball(.0085, 12, 8), place(0, 0, -.0065, { sx: .82, sy: .78, sz: 1.35 }), '#15191C', { gloss: .75 }); m.add(SHAPE.ball(.0070, 12, 8), place(0, .0006, .0050, { sx: .95, sy: .9 }), '#1B2024', { gloss: .7 }); m.add(SHAPE.ball(.0050, 10, 8), place(0, .0010, .0128), '#15181A', { gloss: .7 });
    for (const s of [1, -1]) { m.add(SHAPE.ball(.0036, 8, 6), place(s * .0030, .0020, .0146), '#9A2A1A', { gloss: .9 }); m.add(SHAPE.ball(.0080, 12, 6), place(s * .0068, .0064, -.0060, { sx: .36, sy: .05, sz: 1.45, ry: s * .42, rz: s * .20 }), '#8E99A1', { gloss: .8 }); }
    return m.geometry();
  }
  function stinkShape() {
    const P = [], I = [], SEG = 18; for (let lane = 0; lane < 3; lane++) for (let i = 0; i <= SEG; i++) { const b = P.length / 3; P.push(-1, i / SEG, lane, 1, i / SEG, lane); if (i < SEG) I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g;
  }
  const stinkLook = () => Look.make( `
    uniform float time; varying vec3 vP; varying float vV;
    void main() {
      vec3 c = (modelMatrix * vec4(0., 0., 0., 1.)).xyz, r = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); float s = length(modelMatrix[1].xyz), lane = position.z, v = position.y, ph = lane * 2.3 + c.x * .7 + c.z * 1.3;
      float rise = fract(time * .21 + lane * .37), wave = sin(v * 7. - time * 2.6 + ph) * (.026 + .060 * v), wide = .030 * sin(clamp(v, 0., 1.) * 3.1416);
      vP = c + r * (((lane - 1.) * .17 + wave + position.x * wide) * s) + vec3(0., (.32 + v * .66 + rise * .26) * s, 0.); vV = v + rise * .4; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
    }`,  `
    varying float vV;
    void main() { float a = smoothstep(0., .25, vV) * (1. - smoothstep(.75, 1.38, vV)); gl_FragColor = vec4(show(mist(vec3(.46, .86, .06) * (skyCol * .9 + sunCol * .24))), a * .95); }`,
    { transparent: true, depthWrite: false, side: THREE.DoubleSide });
  class Pile {
    constructor(shape, look, fly, stink, smell) {
      this.mesh = new THREE.Mesh(shape, look); this.mesh.visible = false; scene.add(this.mesh);
      this.stink = new THREE.Mesh(stink, smell); this.stink.frustumCulled = false; this.stink.renderOrder = 4; this.stink.visible = false; scene.add(this.stink);
      this.flies = []; for (let i = 0; i < FLIES; i++) { const f = new THREE.Mesh(fly, look); f.visible = false; f.scale.setScalar(2.7); scene.add(f); this.flies.push(f); }
      this.stage = 'off'; this.back = 0; this.x = this.y = this.z = 0; this.s = 1; this.seed = Math.random() * 9; this.age = 0; this.squash = 0; this.buzz = 1;
    }
    put(p, n, born = 0) { this.x = p.x; this.y = p.y; this.z = p.z; this.s = any(.86, 1.14); this.age = born; this.squash = 0; this.stage = 'out'; this.buzz = any(.5, 3); this.mesh.position.set(p.x, p.y, p.z); this.mesh.quaternion.setFromUnitVectors(UP, n).multiply(new THREE.Quaternion().setFromAxisAngle(UP, any(0, TAU))); this.stink.position.set(p.x, p.y, p.z); }
    hide(back) { this.stage = 'off'; this.back = back; this.mesh.visible = this.stink.visible = false; for (const f of this.flies) f.visible = false; }
  }
  function build(S) {
    if (built) return; built = true; scene = S; const shape = pileShape(), look = Look.toy({ rim: .12, glow: .05 }), fly = flyShape(), stink = stinkShape(), smell = stinkLook();
    for (let i = 0; i < MOST; i++) piles.push(new Pile(shape, look, fly, stink, smell));
  }
  function ground(p) {
    if (p.y < Here.WATER + .12 || Walk.floors(p.x, p.z).length > 1) return null; const e = .2, h = (x, z) => Walk.floor(x, z, p.y + .3, 0), c = h(p.x, p.z), a = h(p.x + e, p.z), b = h(p.x - e, p.z), f = h(p.x, p.z + e), g = h(p.x, p.z - e);
    if (Math.abs(c - p.y) > .08 || Math.abs((a + b) / 2 - c) > .02 || Math.abs((f + g) / 2 - c) > .02 || Math.abs(a - b) > .12 || Math.abs(f - g) > .12) return null;
    probe.x = p.x; probe.y = c; probe.z = p.z; if (Walk.push(probe, .5, 1, .05)) return null; return { at: { x: p.x, y: c, z: p.z }, n: V3(b - a, 2 * e, g - f).normalize() };
  }
  const apart = (p, far) => piles.every(q => q.stage === 'off' || Math.hypot(q.x - p.x, q.z - p.z) > far);
  const free = p => !Pits.at(p.x, p.z, 1.3) && !Goods.inCamp(p, 6) && (Here.COVERS || []).every(([cx, cz]) => Math.hypot(p.x - cx, p.z - cz) > 1) && Goods.items.every(i => i.gone || Math.hypot(i.x - p.x, i.z - p.z) > 2.6) && Game.hidden.every(h => h.gone || Math.hypot(h.x - p.x, h.z - p.z) > 2.6);
  function lay(pile, you, first) {
    if (on.near) you = on.near(); const b = you.body, eye = V3(b.x, b.y + 1.5, b.z);
    for (let k = 0; k < 24; k++) {
      const p = Paths.around(b, first ? 6 : 10, first ? 48 : 52); if (!p || !apart(p, 7) || !free(p) || Math.random() < .7 && Here.ROADS.toRoad(p.x, p.z) > 9) continue; const g = ground(p); if (!g) continue;
      if (!first) { const d = Math.hypot(p.x - b.x, p.z - b.z), ahead = Math.abs(turn(you.yaw, Math.atan2(p.x - b.x, p.z - b.z))) < 1.25; if (d < 34 && ahead && Touch.clear(eye, V3(p.x, g.at.y + .25, p.z)) || on.seen?.(p.x, g.at.y + .25, p.z)) continue; }
      pile.put(g.at, g.n, first ? 1 : 0); pile.n = g.n; on.laid?.(piles.indexOf(pile), pile); return true;
    }
    pile.back = 2.5; return false;
  }
  function begin(you, hooks, count, told = null) { end(); on = hooks; want = Math.min(MOST, count); was = null; if (told) for (const t of told) here(...t); else for (let i = 0; i < want; i++) lay(piles[i], you, true); }
  function here(i, x, y, z, nx, ny, nz, s, born = 0) { const p = piles[i]; if (!p) return; p.put({ x, y, z }, V3(nx, ny, nz).normalize(), born); p.s = s; }
  const trod = i => { const p = piles[i]; if (p && p.stage === 'out') squish(p); }, left = i => done(piles[i]);
  const all = () => piles.slice(0, want).map((p, i) => p.stage === 'out' ? [i, p.x, p.y, p.z, p.n.x, p.n.y, p.n.z, p.s, 1] : null).filter(Boolean);
  function end() { for (const p of piles) p.hide(0); on = {}; want = 0; was = null; }
  const BROWN = [.36, .22, .10];
  function splat(p) { for (let i = 0; i < 16; i++) { const a = any(0, TAU), v = any(.8, 2.6); Paint.speck(p.x + Math.cos(a) * .12, p.y + .06, p.z + Math.sin(a) * .12, Math.cos(a) * v, any(.6, 2.2), Math.sin(a) * v, BROWN, any(.03, .06), any(.5, .9), 1, { g: 9, d: .8, a: 1 }); } }
  function squish(p) { p.stage = 'flat'; splat(p); }
  function done(p) { if (p && p.stage === 'flat') { p.stage = 'gone'; p.left = 1.4; } }
  const pass = (a, b, x, z) => { const dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz, t = l > 1e-9 ? clamp(((x - a.x) * dx + (z - a.z) * dz) / l) : 0; return Math.hypot(a.x + dx * t - x, a.z + dz * t - z); };
  function tick(dt, you, cam, time, play) {
    const b = you.body, from = was && Math.hypot(was.x - b.x, was.z - b.z) < 1.5 ? was : b;
    for (let i = 0; i < want; i++) {
      const p = piles[i]; if (p.stage === 'off') { if (play && !on.told && (p.back -= dt) < 0) lay(p, you, false); continue; }
      if (Pits.open.length && Pits.at(p.x, p.z, .1)) { p.hide(any(8, 14)); continue; }
      p.age += dt; const flat = p.stage !== 'out', d = Math.hypot(p.x - cam.position.x, p.z - cam.position.z), see = d < 80; let k = smooth(0, .3, p.age); p.squash = damp(p.squash, flat ? 1 : 0, 26, dt);
      if (p.stage === 'gone') { p.left -= dt; k *= clamp(p.left / .4); if (p.left <= 0) { p.hide(any(9, 16)); continue; } }
      p.mesh.visible = see; if (see) { const w = p.s * k * (1 + .42 * p.squash); p.mesh.scale.set(w, p.s * k * (1 - .80 * p.squash), w); }
      const smell = see && d < 50 && !flat; p.stink.visible = smell; if (smell) p.stink.scale.setScalar(p.s * k);
      const near = d < 26 && !flat; for (let j = 0; j < FLIES; j++) {
        const f = p.flies[j]; f.visible = near; if (!near) continue; const q = p.seed + j * 2.1, w = time * (3.6 + j * .9) * (j % 2 ? -1 : 1) + q, r = (.27 + .11 * Math.sin(time * 1.7 + q * 3)) * p.s, h = (.40 + .10 * j + .09 * Math.sin(time * 2.9 + q * 5)) * p.s;
        const x = p.x + Math.cos(w) * r + .02 * Math.sin(time * 23 + q), z = p.z + Math.sin(w) * r + .02 * Math.cos(time * 19 + q), dir = j % 2 ? -1 : 1; f.position.set(x, p.y + h, z); f.rotation.set(.25 * Math.sin(time * 9 + q), Math.atan2(-Math.sin(w) * dir, Math.cos(w) * dir), .5 * Math.sin(time * 31 + q), 'YXZ');
      }
      if (near && d < 9 && (p.buzz -= dt) < 0) { p.buzz = any(1.4, 3.2); Sound.play.buzz?.(p.x, p.z); }
      if (play && !flat && k > .95 && b.on && Math.abs(b.y - p.y) < .45 && pass(from, b, p.x, p.z) < .19 * p.s + .15 && on.stepped?.(p)) squish(p);
    }
    was = { x: b.x, z: b.z };
  }
  function putAt(i, x, z) { const y = Walk.floor(x, z, Here.ground(x, z) + .5, 0), g = ground({ x, y, z }); if (!g) return false; want = Math.max(want, i + 1); piles[i].put(g.at, g.n, 1); return true; }
  return { build, begin, end, tick, done, squish, putAt, here, trod, left, all, get piles() { return piles.slice(0, want); }, get built() { return built; } };
})();
