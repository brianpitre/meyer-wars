const Storm = (() => {
  const U = Look.U, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, day = Object.fromEntries(Look.COLORS.map(k => [k, V3()]));
  const newDay = () => { for (const k of Look.COLORS) day[k].copy(U[k].value); };
  let big, small, glow, dark = 0, want = 0, quick = 2, flash = 0, power = 0, grown = 1, glowing = 0, crackle = null, next = 0;
  const ribbon = () => Look.make( `
    attribute vec3 to; attribute vec3 way; varying vec3 vP; varying vec2 vUv;
    void main() { vec3 e = cross(to, cameraPosition - position); e /= max(length(e), .0001); vP = position + e * way.x * way.y; vUv = way.xz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`,
   `
    varying vec2 vUv; uniform float power, grown; uniform vec3 color;
    void main() { if (vUv.y > grown) discard; float r = abs(vUv.x), core = smoothstep(.24, .07, r), halo = pow(max(0., 1. - r), 2.6); gl_FragColor = vec4((color * halo * .62 + vec3(1.0, .98, 1.0) * core * 1.2) * power, 1.); }`,
  { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, extra: { power: { value: 0 }, grown: { value: 1 }, color: { value: V3(.42, .50, 1.0) } } });
  function crooked(a, b, rough) {
    let pts = [a.clone(), b.clone()]; const len = a.distanceTo(b), steps = clamp(Math.round(Math.log2(len / .16)), 2, 6);
    for (let k = 0, amp = len * rough; k < steps; k++, amp *= .56) { const o = [pts[0]]; for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], d = q.clone().sub(p).normalize(), m = p.clone().lerp(q, .5 + (Math.random() - .5) * .24), s = V3(Math.random() - .5, (Math.random() - .5) * .5, Math.random() - .5).multiplyScalar(2 * amp); m.add(s.addScaledVector(d, -s.dot(d))); o.push(m, q); } pts = o; }
    return pts;
  }
  class Zigzag {
    constructor(most, scene) {
      const g = this.g = new THREE.BufferGeometry(), A = (n, k) => { const a = new THREE.BufferAttribute(new Float32Array(most * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
      this.most = most; this.P = A('position', 3); this.T = A('to', 3); this.W = A('way', 3); this.I = new THREE.BufferAttribute(new Uint16Array(most * 3), 1); this.I.setUsage(THREE.DynamicDrawUsage); g.setIndex(this.I); this.clear(); this.m = ribbon(); this.mesh = new THREE.Mesh(g, this.m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 8; this.mesh.visible = false; scene.add(this.mesh);
    }
    clear() { this.n = this.i = 0; }
    line(a, b, wide, rough, from = 0, to = 1, thin = 1, pts = crooked(a, b, rough)) {
      const n = pts.length; if (this.n + n * 2 > this.most) return pts;
      for (let i = 0; i < n; i++) { const t = pts[Math.min(n - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(), k = i / (n - 1), w = wide * lerp(1, thin, k), v = this.n + i * 2; for (const s of [0, 1]) { this.P.setXYZ(v + s, pts[i].x, pts[i].y, pts[i].z); this.T.setXYZ(v + s, t.x, t.y, t.z); this.W.setXYZ(v + s, s ? 1 : -1, w, lerp(from, to, k)); } if (i < n - 1) { this.I.array.set([v, v + 2, v + 1, v + 1, v + 2, v + 3], this.i); this.i += 6; } }
      this.n += n * 2; return pts;
    }
    done() { this.P.needsUpdate = this.T.needsUpdate = this.W.needsUpdate = this.I.needsUpdate = true; this.g.setDrawRange(0, this.i); }
  }
  function build(scene) {
    big = new Zigzag(1400, scene); small = new Zigzag(900, scene); const m = Look.halo(); glow = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); m.uniforms.color.value.set(.62, .70, 1.05); m.uniforms.power.value = 0; glow.frustumCulled = false; glow.renderOrder = 7; glow.visible = false; scene.add(glow);
  }
  function gloom(v, rate = 2) { want = v; quick = rate; }
  const flat = V3(); function clearest(ways, cam) {
    let best = ways[0], most = -1; for (const way of ways) {
      let seen = 0, was = null; for (let i = way.length - 1; i >= 0; i -= 2) { const p = way[i]; flat.copy(p).project(cam); const inside = Math.abs(flat.x) < 1 && Math.abs(flat.y) < 1 && flat.z < 1, x = flat.x * cam.aspect, y = flat.y, open = inside && Touch.clear(cam.position, p) ? Math.max(.1, 1 - Hide.between(cam.position, p) * .5) : 0; if (was && open) seen += Math.hypot(x - was[0], y - was[1]) * open; was = inside ? [x, y] : null; if (!inside && p.y > way[way.length - 1].y + 16) break; }
      if (seen > most) { most = seen; best = way; }
    } return best;
  }
  function strike(x, y, z, cam, bright = 1) {
    const eye = cam.position, far = Math.hypot(eye.x - x, eye.z - z), w = .20 + far * .011, end = V3(x, y, z), behind = Math.atan2(x - eye.x, z - eye.z); big.clear();
    const ways = Array.from({ length: 16 }, () => { const a = far < 9 ? behind + (Math.random() - .5) * 2.6 : Math.random() * TAU, r = far < 9 ? 3 + Math.random() * 15 : Math.random() * 6; return crooked(V3(x + Math.sin(a) * r, y + 30, z + Math.cos(a) * r), end, .085); });
    const main = big.line(0, 0, w, 0, 0, 1, .82, clearest(ways, cam)), n = main.length;
    for (let i = 0; i < 7; i++) { const k = Math.floor(n * (.18 + .72 * (i + Math.random()) / 7)), p = main[k], a = Math.random() * TAU, l = lerp(6.5, 1.6, k / n) * (.7 + Math.random() * .6), q = V3(p.x + Math.cos(a) * l * .8, p.y - l * (.55 + Math.random() * .5), p.z + Math.sin(a) * l * .8), t = k / n, b = big.line(p, q, w * .52, .13, t, Math.min(1, t + .16), .25); if (Math.random() < .7) { const m = b[Math.floor(b.length * .5)], c = Math.random() * TAU; big.line(m, V3(m.x + Math.cos(c) * l * .4, m.y - l * .34, m.z + Math.sin(c) * l * .4), w * .32, .15, t + .06, Math.min(1, t + .2), .2); } }
    big.done(); power = 1; grown = 0; glowing = 1; flash = Math.max(flash, bright * (calm ? .3 : 1)); glow.material.uniforms.at.value.set(x, y - .15, z); glow.material.uniforms.size.value = 1.5 + far * .03;
    for (let i = 0; i < 46; i++) { const a = Math.random() * TAU, v = 1.5 + Math.random() * 4.5; Paint.speck(x, y, z, Math.cos(a) * v, Math.random() * 4.6, Math.sin(a) * v, i % 3 ? [2, 1.8, 1.1] : [1.2, 1.5, 2], .010 + Math.random() * .012, .35 + Math.random() * .5, 1, { g: 9, d: 1.2 }); }
  }
  function crawl(at, sec) { crackle = { at, left: sec, all: sec }; next = 0; }
  function tick(dt) {
    dark += (want - dark) * (1 - Math.exp(-quick * dt)); if (want === 0 && dark < .004) dark = 0; flash = flash > .004 ? flash * Math.exp(-dt * 4.2) : 0; const f = flash, N = U.night.value, sun = lerp(1, lerp(.05, .50, N), dark);
    if (!big) return;
    if (dark || f || tick.was) { tick.was = dark || f; const D = day; U.sunCol.value.copy(D.sunCol).multiplyScalar(sun); const sky = lerp(1, lerp(.36, .82, N), dark); U.skyCol.value.set(D.skyCol.x * sky * lerp(1, .78, dark) + f * 3.1, D.skyCol.y * sky * lerp(1, .90, dark) + f * 3.5, D.skyCol.z * sky * lerp(1, 1.35, dark) + f * 4.5); U.gndCol.value.copy(D.gndCol).multiplyScalar(lerp(1, lerp(.42, .85, N), dark)).add(V3(1.1, 1.25, 1.6).multiplyScalar(f)); U.fogCol.value.set(D.fogCol.x * lerp(1, .22, dark) + f * .30, D.fogCol.y * lerp(1, .24, dark) + f * .36, D.fogCol.z * lerp(1, .40, dark) + f * .52); U.heaven.value.set(D.heaven.x * lerp(1, .12, dark) + f * .9, D.heaven.y * lerp(1, .13, dark) + f * 1.05, D.heaven.z * lerp(1, .22, dark) + f * 1.35); U.fogSun.value.copy(D.fogSun).multiplyScalar(lerp(1, .06, dark)).add(V3(.30, .36, .52).multiplyScalar(f)); }
    grown = Math.min(1.01, grown + dt / .045); power = power > .006 ? power * Math.exp(-dt * (grown < 1 ? 0 : 4.6)) : 0; big.mesh.visible = power > 0; big.m.uniforms.power.value = Math.min(1, power * 1.15); big.m.uniforms.grown.value = grown;
    glowing = glowing > .006 ? glowing * Math.exp(-dt * 3.6) : 0; glow.visible = glowing > 0; glow.material.uniforms.power.value = glowing * 1.1;
    if (crackle) {
      crackle.left -= dt; const k = crackle.left / crackle.all; if (k <= 0) { crackle = null; small.mesh.visible = false; } else {
        if ((next -= dt) < 0) { next = .085; small.clear(); for (let i = 0; i < 1 + Math.round(5 * k); i++) { const a = crackle.at(), b = a.clone().add(V3(Math.random() - .5, Math.random() - .35, Math.random() - .5).multiplyScalar(.75)); const p = small.line(a, b, .030, .20, 0, 1, .3); if (Math.random() < .5) small.line(p[p.length >> 1], b.clone().add(V3(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(.4)), .020, .2, 0, 1, .3); } small.done(); if (Math.random() < .8) { const a = crackle.at(); Paint.speck(a.x, a.y, a.z, (Math.random() - .5) * 2, Math.random() * 1.6, (Math.random() - .5) * 2, [1.3, 1.6, 2], .008, .3, 1, { g: 5, d: 1 }); } }
        small.mesh.visible = true; small.m.uniforms.power.value = .35 + .65 * k; small.m.uniforms.grown.value = 2;
      }
    }
  }
  function over() { want = dark = flash = power = glowing = 0; crackle = null; tick.was = 1; tick(0); tick.was = 0; if (small) small.mesh.visible = false; for (const k of Look.COLORS) U[k].value.copy(day[k]); }
  return { build, newDay, gloom, strike, crawl, tick, over, get dark() { return dark; }, get flash() { return flash; }, get power() { return power; } };
})();
