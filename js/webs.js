const Webs = (() => {
  const any = (a, b) => a + Math.random() * (b - a), FALL = 9, BALL = .30, BALLS = 4, PATCHES = 9, LASTS = 10, WIDE = 1.75, SLOW = .42, SILK = [.86, .88, .93];
  const balls = [], patches = [], RINGS = 6, AROUND = 22, probe = { x: 0, y: 0, z: 0 }, ahead = V3(); let scene = null, picture = null;
  function weave(x, W, r, { spokes = 15, rings = 11, thick = 1, wet = 1, haze = 1 } = {}) {
    const c = W / 2, A = Array.from({ length: spokes }, (_, i) => (i + r.in(-.26, .26)) / spokes * TAU), R = A.map(() => c * r.in(.78, .96)), at = (a, q) => [c + Math.cos(a) * q, c + Math.sin(a) * q], bow = A.map(() => r.in(-.05, .05)); x.lineCap = 'round';
    const mist = x.createRadialGradient(c, c, 0, c, c, c * .62); mist.addColorStop(0, `rgba(255,255,255,${.50 * haze})`); mist.addColorStop(.45, `rgba(255,255,255,${.20 * haze})`); mist.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = mist; x.fillRect(0, 0, W, W);
    A.forEach((a, i) => { x.strokeStyle = 'rgba(255,255,255,.96)'; x.lineWidth = r.in(2.2, 3.6) * thick; x.beginPath(); x.moveTo(c, c); x.quadraticCurveTo(...at(a + bow[i], R[i] * .5), ...at(a, R[i])); x.stroke(); });
    for (let k = 1; k <= rings; k++) for (let i = 0; i < spokes; i++) {
      const j = (i + 1) % spokes, f = (k + i / spokes) / (rings + 1), q = f ** 1.12; if (q > .97 || r() < .05) continue; const [ax, ay] = at(A[i], R[i] * q), [bx, by] = at(A[j], R[j] * q), sag = lerp(.90, .80, r()), mx = c + ((ax + bx) / 2 - c) * sag, my = c + ((ay + by) / 2 - c) * sag;
      x.strokeStyle = `rgba(255,255,255,${r.in(.72, .95).toFixed(2)})`; x.lineWidth = r.in(1.3, 2.4) * thick; x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(mx, my, bx, by); x.stroke(); if (wet && r() < .5) { const t = r(), u = 1 - t, px = u * u * ax + 2 * u * t * mx + t * t * bx, py = u * u * ay + 2 * u * t * my + t * t * by; x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.arc(px, py, r.in(1.6, 3.4) * thick * wet, 0, TAU); x.fill(); }
    }
  }
  function patchLook() {
    return Look.make( `attribute float out_; varying vec3 vP, vN; varying vec2 vUv; varying float vO; void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = vec3(0., 1., 0.); vUv = uv; vO = out_; gl_Position = projectionMatrix * viewMatrix * w; }`,  `
      uniform sampler2D web; uniform float spread, power; varying vec3 vN; varying vec2 vUv; varying float vO;
      void main() {
        float a = texture2D(web, vUv).a * power * smoothstep(spread, spread - .12, vO); if (a < .02) discard; vec3 v = normalize(cameraPosition - vP);
        vec3 c = lit(vec3(.80, .82, .86), vec3(0., 1., 0.), v, 1., .35, .10); gl_FragColor = vec4(show(mist(c)), a);
      }`, { transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, extra: { web: { value: picture }, spread: { value: 0 }, power: { value: 0 } } });
  }
  function patchShape() {
    const n = 1 + RINGS * AROUND, uv = new Float32Array(n * 2), o = new Float32Array(n), I = []; uv[0] = uv[1] = .5; for (let r = 1; r <= RINGS; r++) for (let j = 0; j < AROUND; j++) { const k = 1 + (r - 1) * AROUND + j, a = j / AROUND * TAU; uv[k * 2] = .5 + Math.cos(a) * r / RINGS * .5; uv[k * 2 + 1] = .5 + Math.sin(a) * r / RINGS * .5; o[k] = r / RINGS; const m = 1 + (r - 1) * AROUND + (j + 1) % AROUND; if (r === 1) I.push(0, m, k); else I.push(k - AROUND, m - AROUND, k, k, m - AROUND, m); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('out_', new THREE.BufferAttribute(o, 1)); g.setIndex(I); return g;
  }
  function lay(x, y, z, size = 1) {
    const p = patches.find(q => !q.on) || patches.reduce((a, b) => a.age > b.age ? a : b), R = WIDE * size, P = p.m.geometry.attributes.position, turn_ = any(0, TAU); Object.assign(p, { on: true, x, y, z, r: R, age: 0, left: LASTS }); p.m.visible = true; P.setXYZ(0, x, Walk.floor(x, z, y + .7, .05) + .03, z);
    for (let r = 1; r <= RINGS; r++) for (let j = 0; j < AROUND; j++) { const a = j / AROUND * TAU + turn_, q = r / RINGS * R, u = x + Math.cos(a) * q, w = z + Math.sin(a) * q, h = Walk.floor(u, w, y + .8, .05); P.setXYZ(1 + (r - 1) * AROUND + j, u, (Math.abs(h - y) > 1.1 ? y : h) + .03, w); } P.needsUpdate = true;
  }
  function drag(b) { if (b.on) for (const p of patches) if (p.on && p.left > .6 && p.age > .15 && Math.hypot(b.x - p.x, b.z - p.z) < p.r * .82 && Math.abs(b.y - p.y) < .8) return SLOW; return 1; }
  function ballShape() { const M = new Mold(), r = seeded(77); M.add(SHAPE.ball(.80, 16, 12), null, '#D9DCE4', { gloss: .2 }); for (let i = 0; i < 15; i++) { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * TAU, r() * TAU, 0)), R = r.in(.70, .92); M.add(SHAPE.ring(R, .055, 26, 5), new THREE.Matrix4().compose(V3(r.in(-.16, .16), r.in(-.16, .16), r.in(-.16, .16)), q, V3(1, 1, 1)), r() < .5 ? '#FFFFFF' : '#C6CBD6', { gloss: .3 }); } return M.geometry(); }
  function shoot(x, y, z, vx, vy, vz, size = 1) {
    const b = balls.find(q => !q.on); if (!b) return; b.on = true; b.p.set(x, y, z); b.v.set(vx, vy, vz); b.size = BALL * size; b.from = { x, y, z }; b.age = 0; b.drip = 0; b.m.visible = true; b.m.position.copy(b.p); b.m.scale.setScalar(b.size);
    for (let i = 0; i < 8; i++) Paint.speck(x, y, z, vx * any(.2, .5) + any(-1.2, 1.2), vy * any(.2, .5) + any(-.5, 1), vz * any(.2, .5) + any(-1.2, 1.2), SILK, any(.03, .06), any(.25, .5), 1, { g: 5, d: 2 });
  }
  function brew(at, u, big) { const b = balls[BALLS - 1]; if (b.on) return; b.brewing = true; b.m.position.copy(at); b.m.rotation.y += .2; b.m.scale.setScalar(BALL * big * (.15 + .85 * smooth(0, 1, u))); }
  function land(b, x, y, z, nx, ny, nz, you, play, direct, whom, caught) {
    b.on = false; b.m.visible = false; const g = Walk.floor(x, z, y + .5, .05), low = direct ? whom.body : null, gx = low ? low.x : x + nx * .3, gz = low ? low.z : z + nz * .3, gy = low ? low.y : Walk.floor(gx, gz, y + .5, .05), near = Math.hypot(you.body.x - gx, you.body.z - gz), size = b.size / BALL;
    Paint.burst(x, y, z, nx, ny, nz, SILK, 18, 3.4, .035); if (y - g < 2.4 && gy > Here.WATER - .05) lay(gx, gy, gz, size); Sound.play.webbed(direct && whom === you ? null : x, z); if (play && (direct ? whom === you : near < 1.15 * size + .15 && Math.abs(you.body.y - gy) < 1.3)) caught(b, gx, gz);
  }
  function tick(dt, you, play, caught) {
    for (const p of patches) { if (!p.on) continue; p.age += dt; if ((p.left -= dt) <= 0) { p.on = false; p.m.visible = false; continue; } const U = p.m.material.uniforms; U.spread.value = .1 + 1.05 * smooth(0, .28, p.age); U.power.value = .96 * smooth(0, 1.6, p.left); }
    for (const b of balls) {
      if (!b.on) { b.m.visible = !!b.brewing; b.brewing = false; continue; } b.age += dt; const p = b.p, v = b.v, n = Math.max(1, Math.ceil(dt / .012)), h = dt / n, R = b.size;
      for (let i = 0; i < n && b.on; i++) {
        const sp = v.length() || 1, t = Touch.ray(p.x, p.y, p.z, v.x / sp, v.y / sp, v.z / sp, sp * h + R * .5); if (t) { land(b, p.x + v.x / sp * t.t, p.y + v.y / sp * t.t, p.z + v.z / sp * t.t, t.nx, t.ny, t.nz, you, play, false, null, caught); break; }
        v.y -= FALL * h; p.addScaledVector(v, h); if (play) for (const f of Crew.on ? Crew.team : [you]) { const y = f.body, cy = clamp(p.y, y.y + .2, y.y + (y.eye || 1.6) + .12); if (Math.hypot(p.x - y.x, p.y - cy, p.z - y.z) < .5 + R * .5) { land(b, p.x, p.y, p.z, 0, 1, 0, you, play, true, f, caught); break; } }
        if (b.on) { const g = Here.ground(p.x, p.z); if (p.y < g + R * .4) land(b, p.x, g, p.z, 0, 1, 0, you, play, false, null, caught); else if (b.age > 6) { b.on = false; b.m.visible = false; } }
      }
      if (!b.on) continue; b.m.position.copy(p); b.m.rotation.x += dt * 9; b.m.rotation.y += dt * 6; b.m.scale.setScalar(R * (1 + .06 * Math.sin(b.age * 31)));
      b.drip -= dt; while (b.drip < 0) { b.drip += .035; Paint.speck(p.x + any(-.4, .4) * R, p.y + any(-.4, .4) * R, p.z + any(-.4, .4) * R, v.x * .1, v.y * .1, v.z * .1, SILK, any(.02, .045), any(.3, .6), 1, { g: 3, d: 2 }); }
      if (b.age < .9) thread(b.from.x, b.from.y, b.from.z, p.x, p.y, p.z, .035 * (1 - b.age / .9) + .006, .35 * b.age);
    }
  }
  const LINES = 12, BITS = 7; let lines = null, used = 0;
  function threads() {
    const n = LINES * (BITS + 1) * 2, g = new THREE.BufferGeometry(), I = [], A = (k, w) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * w), w).setUsage(THREE.DynamicDrawUsage)); A('position', 3); A('along', 3); A('side', 2); for (let l = 0; l < LINES; l++) for (let i = 0; i < BITS; i++) { const k = (l * (BITS + 1) + i) * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } g.setIndex(I); g.setDrawRange(0, 0);
    lines = new THREE.Mesh(g, Look.make( `attribute vec3 along; attribute vec2 side; uniform float px; varying vec3 vP; varying float vA, vS;
      void main() { vP = position; vec4 e = viewMatrix * vec4(position, 1.); vec3 d = mat3(viewMatrix) * along, s = normalize(cross(d, e.xyz) + vec3(1e-6, 0., 0.)); float w = max(side.y, -e.z * px); vA = min(1., side.y / w * 1.6); vS = side.x; e.xyz += s * side.x * w * .5; gl_Position = projectionMatrix * e; }`,  `
      varying float vA, vS; void main() { vec3 c = lit(vec3(.80, .83, .88), vec3(0., 1., 0.), normalize(cameraPosition - vP), 1., .3, .2); gl_FragColor = vec4(show(mist(c * (1. - .35 * abs(vS)))), vA * .92); }`, { transparent: true, depthWrite: false, side: THREE.DoubleSide, extra: { px: { value: .002 } } }));
    lines.frustumCulled = false; lines.visible = false; lines.renderOrder = 2; lines.onBeforeRender = (R, S, cam) => { lines.material.uniforms.px.value = 2.4 / (R.getDrawingBufferSize(ahead2).y * cam.projectionMatrix.elements[5]); }; scene.add(lines);
  }
  const ahead2 = new THREE.Vector2();
  function thread(ax, ay, az, bx, by, bz, wide = .02, sag = 0) {
    if (!lines || used >= LINES) return; const { position: P, along: D, side: S } = lines.geometry.attributes, k0 = used++ * (BITS + 1) * 2, l = Math.hypot(bx - ax, by - ay, bz - az) || 1, dx = (bx - ax) / l, dy = (by - ay) / l, dz = (bz - az) / l;
    for (let i = 0; i <= BITS; i++) { const u = i / BITS, x = lerp(ax, bx, u), y = lerp(ay, by, u) - sag * 4 * u * (1 - u), z = lerp(az, bz, u); for (const s of [0, 1]) { const k = k0 + i * 2 + s; P.setXYZ(k, x, y, z); D.setXYZ(k, dx, dy, dz); S.setXY(k, s ? 1 : -1, wide); } }
  }
  function draw() { if (!lines) return; lines.visible = used > 0; lines.geometry.setDrawRange(0, used * BITS * 6); if (used) for (const k of ['position', 'along', 'side']) lines.geometry.attributes[k].needsUpdate = true; used = 0; }
  function build(S) {
    if (scene) return; scene = S; picture = new THREE.CanvasTexture(sheet(512, 512, x => weave(x, 512, seeded(12)))); picture.generateMipmaps = true; picture.minFilter = THREE.LinearMipmapLinearFilter; picture.anisotropy = 4;
    for (let i = 0; i < PATCHES; i++) { const m = new THREE.Mesh(patchShape(), patchLook()); m.frustumCulled = false; m.visible = false; m.renderOrder = .8; scene.add(m); patches.push({ m, on: false, x: 0, y: 0, z: 0, r: WIDE, age: 0, left: 0 }); }
    const shape = ballShape(); for (let i = 0; i < BALLS; i++) { const m = new THREE.Mesh(shape, Look.toy({ rim: .5, rimCol: [1, 1, 1], glow: .10 })); m.frustumCulled = false; m.visible = false; scene.add(m); balls.push({ m, on: false, p: V3(), v: V3(), size: BALL }); } threads();
  }
  function clear(slowly) { for (const b of balls) { b.on = b.brewing = false; b.m.visible = false; } for (const p of patches) if (slowly) p.left = Math.min(p.left, 1.5); else { p.on = false; p.m.visible = false; } used = 0; if (lines) lines.visible = false; }
  return { build, shoot, brew, tick, draw, thread, drag, clear, weave, lay, FALL, get balls() { return balls.filter(b => b.on); }, get patches() { return patches.filter(p => p.on); } };
})();
