const Spiders = (() => {
  const { Beast, Q, ONE, both, tilt, blend, tufts, press } = Beasts.kit, UP = V3(0, 1, 0), ACROSS = .03, DRAG = V3();
  const LEGS = [[.52, .62], [1.12, .575], [1.86, .56], [2.56, .63]], L1 = .272, L2 = .292, L3 = .222;
  const J = { chest: [0, .300, .100], belly: [0, .292, -.030] };
  both((s, K) => Object.assign(J, { ['fang' + K]: [s * .034, .268, .196], ['palp' + K]: [s * .066, .262, .172], ['eye' + K]: [s * .036, .326, .220], ['brow' + K]: [s * .038, .366, .205] }));
  function leg(s, i) {
    const [a, out] = LEGS[i], dx = Math.sin(a) * s, dz = Math.cos(a), hip = V3(dx * .088, .272, .100 + dz * .092), foot = V3(dx * out, .006, ACROSS + dz * out), away = V3(foot.x - hip.x, 0, foot.z - hip.z).normalize(), ankle = V3().copy(foot).addScaledVector(away, -.38 * L3).addScaledVector(UP, .925 * L3), knee = V3(); Bones.reach(hip, ankle, L1, L2, V3(away.x * .2, 1, away.z * .2), knee); return { hip, knee, ankle, foot };
  }
  both((s, K) => LEGS.forEach((_, i) => { const l = leg(s, i); J['leg' + K + i] = l.hip.toArray(); J['knee' + K + i] = l.knee.toArray(); J['tip' + K + i] = l.ankle.toArray(); }));
  const KINDS = [
    { name: 'itsy', size: .42, eyes: 1, base: '#17151C', sheen: '#3A3544', under: '#5A505C', warm: '#E8661C', spot: '#F6F0E2', band: '#D9D2C4', jaw: ['#07564F', '#57B33A'], fuzz: 1, shine: 'vec3(1.50, .86, .20)' },
    { name: 'spiderling', size: .88, eyes: 1.28, runs: true, base: '#4A3E3A', sheen: '#7A6A60', under: '#8C7A6C', warm: '#D98A3A', spot: '#F3E8D2', band: '#CDBFA9', jaw: ['#12697E', '#5CC7B4'], fuzz: .45, shine: 'vec3(1.00, .62, .18)' },
  ];
  const held = (g, bone) => { g.hold = Array.from({ length: g.attributes.position.count }, () => [[bone, 1]]); return g; };
  function back(k, x, y, z, n) {
    const e = noise3(x * 22, y * 22, z * 22) * .010, a = Math.abs(x), up = smooth(-.05, .30, n.y + e * 6), field = up * smooth(.094, .080, a + e) * smooth(-.345, -.325, z + e) * smooth(-.062, -.078, z + e); let c = blend(blend(k.base, k.sheen, smooth(.3, 1, n.y) * .35), k.under, smooth(-.1, -.8, n.y) * .6);
    c = blend(c, k.warm, field); const dark = Math.max(...[[-.145, .030], [-.215, .025], [-.280, .018]].map(([w, r]) => smooth(.006, -.004, Math.abs(z - w + a * .9) - .010) * smooth(r + .012, r, a)), smooth(.008, .003, a) * smooth(-.11, -.13, z)); c = blend(c, k.base, dark * field);
    for (const [w, q, r] of [[-.118, .052, .020], [-.190, .057, .019], [-.258, .045, .015], [-.310, .026, .010]]) { const d = Math.hypot(a - q, z - w); c = blend(c, k.base, smooth(r + .011, r + .006, d + e) * up); c = blend(c, k.spot, smooth(r + .001, r - .004, d + e) * up); }
    return blend(c, k.spot, smooth(-.046, -.052, z + e) * smooth(-.072, -.064, z + e) * smooth(-.5, .1, n.y) * .9);
  }
  function build(kind) {
    const k = KINDS[kind]; if (k.made) return k.made; const names = Object.keys(J), B = Object.fromEntries(names.map((n, i) => [n, i])), at = names.map(n => V3(...J[n])), M = new Mold(true), E = k.eyes, n = V3(), lumps = L => L.map(l => ({ ...l, bone: B[l.bone] }));
    const fine = k.runs ? 1.55 : 1.15, front = lumps([{ bone: 'chest', a: [0, .296, .070], b: [0, .300, .125], ra: .100, rb: .096, w: [1.06, .80, 1], k: .05 }, { bone: 'chest', a: [0, .318, .158], ra: .086, w: [1.10, .88, .70], k: .05 }, { bone: 'chest', a: [0, .286, .010], b: [0, .292, -.040], ra: .034, rb: .028, k: .03 }]); both(s => front.push({ bone: B.chest, a: [s * .058, .322, .170], ra: .042, k: .04 }));
    const bare = Clay.prepare(front), eyes = []; both((s, K) => {
      const { p, n: f } = press(bare, V3(s * (.0375 + (E - 1) * .010), .326, .5), V3(0, 0, -1)), r = .0335 * E, c = p.clone().addScaledVector(f, -r * .38); at[B['eye' + K]].copy(c); eyes.push({ c, r, out: V3(s * .10, .05, 1).normalize(), bone: B['eye' + K] });
      const side = press(bare, V3(s * .5, .345, .44), V3(-s * .78, 0, -.62).normalize()); eyes.push({ c: side.p.clone().addScaledVector(side.n, -.007 * E), r: .0185 * E, out: V3(s * .66, .12, .74).normalize(), bone: B.chest });
      const rear = press(bare, V3(s * .5, .46, .115), V3(-.95 * s, -.31, 0).normalize()); eyes.push({ c: rear.p.clone().addScaledVector(rear.n, -.005), r: .0150, out: V3(s * .9, .42, .1).normalize(), bone: B.chest }); });
    for (const e of eyes) front.push({ bone: B.chest, a: e.c.toArray(), ra: e.r * .96, k: .010, cut: true });
    const face = (x, y, z, n) => { const e = noise3(x * 26, y * 26, z * 26) * .012, a = Math.abs(x); let c = blend(blend(k.base, k.sheen, smooth(.2, 1, n.y) * .5), k.under, smooth(-.1, -.8, n.y) * .6); c = blend(c, k.warm, smooth(.350, .362, y + e) * smooth(.140, .155, z + e) * smooth(.105, .085, a) * .9); return blend(c, k.spot, Math.max(smooth(.292, .284, y + e) * smooth(.246, .262, y + e) * smooth(.150, .175, z), smooth(.010, .004, Math.abs(a - .098 - e) + Math.abs(z - .075) * .05) * smooth(.300, .318, y) * .8)); };
    const shell = Clay.skin(front, .0098 * fine, { soft: .014 }), SN = shell.attributes.normal; M.add(shell, null, (x, y, z, i) => { n.fromBufferAttribute(SN, i); return tilt(face(x, y, z, n), .9 + .2 * noise3(x * 40, y * 40, z * 40)); }, { gloss: .12, skin: (x, y, z, i) => shell.hold[i] });
    const plum = lumps([{ bone: 'belly', a: [0, .318, -.118], b: [0, .318, -.225], ra: .112, rb: .101, w: [1.06, .97, 1], k: .05 }, { bone: 'belly', a: [0, .300, -.305], ra: .050, k: .05 }, { bone: 'belly', a: [0, .300, -.045], ra: .050, k: .05 }]); both(s => plum.push({ bone: B.belly, a: [s * .014, .282, -.342], b: [s * .012, .277, -.372], ra: .0135, rb: .0085, k: .012 }));
    const bag = Clay.skin(plum, .0108 * fine, { soft: .014 }), BN = bag.attributes.normal; M.add(bag, null, (x, y, z, i) => { n.fromBufferAttribute(BN, i); return tilt(z < -.345 ? k.sheen : back(k, x, y, z, n), .9 + .2 * noise3(x * 40, y * 40, z * 40)); }, { gloss: .12, skin: (x, y, z, i) => bag.hold[i] });
    for (const { c, r, out, bone } of eyes) {
      const q = new THREE.Quaternion().setFromUnitVectors(UP, out), big = r > .025, m = new THREE.Matrix4().compose(c, q, V3(r, r, r)); M.add(SHAPE.ball(1, big ? 28 : 16, big ? 20 : 12), m, (x, y, z) => { const a = V3(x, y, z).sub(c).normalize().angleTo(out); return !big ? '#08070A' : a < .66 ? '#040305' : a < .98 ? blend('#4A2A12', '#0D5A58', smooth(-.5, .6, (y - c.y) / r)) : '#0C090C'; }, { gloss: big ? .9 : .95, skin: bone });
      for (const [u, v, w] of big ? [[-.34, .42, .20], [.30, -.30, .09]] : [[-.25, .40, .20]]) { const d = V3(out.x * .84 + u, out.y * .84 + v, out.z * .84).normalize(); M.add(SHAPE.ball(r * w, 8, 6), place(c.x + d.x * r * .93, c.y + d.y * r * .93, c.z + d.z * r * .93), '#FFFFFF', { gloss: 1, skin: bone }); }
    }
    both((s, K) => { const P = [[s * .006, .360, .214], [s * .036, .371, .222], [s * .076, .362, .196]].map(([x, y, z]) => [x * (1 + (E - 1) * .5), y + (E - 1) * .030, z]), g = held(SHAPE.hose(P, t => .0135 * (1 - .45 * Math.abs(t * 2 - 1) ** 2), { rings: 8, sides: 7 }), B['brow' + K]); M.add(g, null, tilt(k.warm, .9), { gloss: .08, skin: B['brow' + K] }); tufts(M, g, 31 + s, 34, () => Mold.lin(k.warm), { where: () => 1, flow: () => [s * .7, .5, .5], long: .034, wide: .010, lift: .7, drop: .1, sink: .003 }); });
    both((s, K) => { const skin = B['fang' + K], g = Clay.skin([{ bone: skin, a: [s * .032, .266, .186], b: [s * .035, .204, .213], ra: .0325, rb: .0195, w: [.98, 1, 1], k: .02 }, { bone: skin, a: [s * .036, .244, .204], ra: .0270, k: .02 }], .0085 * fine), N = g.attributes.normal; M.add(g, null, (x, y, z, i) => blend(k.jaw[0], k.jaw[1], clamp(.5 + .5 * Math.sin(N.getX(i) * 2.4 + N.getY(i) * 2.2 + y * 30))), { gloss: .58, skin });
      M.add(SHAPE.hose([[s * .038, .194, .221], [s * .033, .172, .228], [s * .019, .159, .223]], t => .0088 * (1 - t) + .0012, { rings: 7, sides: 8 }), null, '#141013', { gloss: .7, skin }); });
    both((s, K) => { const skin = B['palp' + K], P = [[s * .064, .262, .168], [s * .104, .250, .226], [s * .098, .206, .268], [s * .074, .182, .278]], g = held(SHAPE.hose(P, t => lerp(.0155, .0205, smooth(.2, .8, t)), { rings: 12, sides: 9, round: 3 }), skin); M.add(g, null, (x, y) => blend(k.base, k.spot, smooth(.222, .206, y)), { gloss: .08, skin }); g.hold = Array.from({ length: g.attributes.position.count }, () => [[skin, 1]]); tufts(M, g, 41 + s, 60, (x, y) => blend(k.base, k.spot, smooth(.226, .208, y)), { where: () => 1, flow: () => [-s * .2, -1, .25], long: .030, wide: .009, lift: .8, drop: .2, sink: .003 }); });
    const way = {}; both((s, K) => LEGS.forEach((_, i) => {
      const { hip, knee, ankle, foot } = leg(s, i), thick = [1.14, 1, .96, 1.04][i]; way[K + i] = [V3().subVectors(knee, hip).normalize(), V3().subVectors(ankle, knee).normalize(), V3().subVectors(foot, ankle).normalize()];
      [[hip, knee, t => (.0215 + .0085 * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** .8) * thick, 'leg', t => t < .16 ? k.base : t < .46 ? blend(k.base, k.warm, smooth(.16, .24, t) * smooth(.46, .38, t)) : blend(k.base, k.band, smooth(.84, .90, t)), 46],
        [knee, ankle, t => lerp(.0215, .0145, t) * (1 + .12 * Math.sin(t * Math.PI)) * thick, 'knee', t => blend(blend(k.base, k.band, smooth(.10, .04, t)), k.band, smooth(.40, .47, t) * smooth(.64, .57, t)), 44],
        [ankle, foot, t => lerp(.0138, .0078, t) * thick, 'tip', t => blend(blend(k.band, k.warm, .25), k.base, smooth(.34, .42, t)), 26]].forEach(([a, b, r, bone, tone, many], j) => {
        const skin = B[bone + K + i], ab = V3().subVectors(b, a), l2 = ab.lengthSq(), on = (x, y, z) => clamp(((x - a.x) * ab.x + (y - a.y) * ab.y + (z - a.z) * ab.z) / l2), dir = ab.clone().normalize(), mid = V3().lerpVectors(a, b, .5), g = SHAPE.hose([a.toArray(), mid.toArray(), b.toArray()], r, { rings: k.runs ? 9 : 14, sides: k.runs ? 7 : 10, round: 2 });
        M.add(g, null, (x, y, z) => tone(on(x, y, z)), { gloss: .11, skin }); held(g, skin); tufts(M, g, 71 + i * 9 + j * 3 + s, Math.round(many * lerp(.35, 1, k.fuzz)), (x, y, z) => { const c = tone(on(x, y, z)); return blend(c, k.sheen, .25); }, { where: (x, y, z) => { const t = on(x, y, z); return t > .03 && t < .97 ? 1 : 0; }, flow: () => [dir.x, dir.y, dir.z], long: j === 2 ? .026 : .040, wide: .0085, lift: .75, drop: .12, sink: .003 }); });
      M.add(SHAPE.ball(.0235 * thick, 12, 9), place(knee.x, knee.y, knee.z), k.band, { gloss: .11, skin: B['knee' + K + i] }); M.add(SHAPE.ball(.0158 * thick, 10, 8), place(ankle.x, ankle.y, ankle.z), k.base, { gloss: .11, skin: B['tip' + K + i] });
      const claw = V3().subVectors(foot, hip).setY(0).normalize(); for (const q of [-.45, .45]) M.add(SHAPE.hose([foot.toArray(), [foot.x + claw.x * .010 + claw.z * q * .012, foot.y + .003, foot.z + claw.z * .010 - claw.x * q * .012], [foot.x + claw.x * .019 + claw.z * q * .020, foot.y - .005, foot.z + claw.z * .019 - claw.x * q * .020]], t => .0042 * (1 - t) + .0008, { rings: 5, sides: 6 }), null, '#0F0D10', { gloss: .5, skin: B['tip' + K + i] }); }));
    tufts(M, bag, 5, Math.round(620 * lerp(.4, 1, k.fuzz)), (x, y, z, n) => blend(back(k, x, y, z, n), k.sheen, .12), { where: (x, y, z) => z > -.335 && z < -.03 ? 1 : 0, flow: (x, y, z, n) => [x * 2, -.25, -1], long: .046, wide: .0105, lift: .55, drop: .25 });
    tufts(M, shell, 6, Math.round(430 * lerp(.4, 1, k.fuzz)), (x, y, z, n) => blend(face(x, y, z, n), k.sheen, .12), { where: (x, y, z) => eyes.some(e => Math.hypot(x - e.c.x, y - e.c.y, z - e.c.z) < e.r + .014) || z < .0 ? 0 : 1, flow: (x, y, z, n) => [x * 2, .15, -1], long: .032, wide: .0095, lift: .55, drop: .15 });
    tufts(M, shell, 8, Math.round(70 * lerp(.6, 1, k.fuzz)), () => Mold.lin(k.spot), { where: (x, y, z, n) => y > .262 && y < .292 && z > .185 && n.z > .3 ? 1 : 0, flow: (x, y, z) => [x * 5, -1, .3], long: .034, wide: .010, lift: .55, drop: .35 });
    const limbs = k.runs ? [] : ['L', 'R'].flatMap(K => LEGS.flatMap((_, i) => { const l = leg(K === 'L' ? 1 : -1, i); return [['leg' + K + i, .026, l.hip.toArray(), l.knee.toArray()], ['knee' + K + i, .020, l.knee.toArray(), l.ankle.toArray()], ['tip' + K + i, .014, l.ankle.toArray(), l.foot.toArray()]]; }));
    return k.made = { at, B, rest: J, way, size: k.size, fur: true, scales: 0, bump: 0, shade: 1, shine: k.shine, shape: M.geometry(), kind: k, nose: [.21, .24], hits: k.runs ? [['belly', .165, [0, .300, -.17], [0, .300, -.10]], ['chest', .135, [0, .300, .08], [0, .300, .14]]] : [['belly', .122, [0, .318, -.115], [0, .316, -.240]], ['chest', .104, [0, .304, .060], [0, .310, .160]], ...limbs] };
  }
  const FOUR = [0, 1, 2, 3], probe = { x: 0, y: 0, z: 0 }, _m = new THREE.Matrix4(), _v = V3(), _w = V3(), aimed = new THREE.Quaternion(), _pole = V3();
  class Spider extends Beast {
    constructor(kind = 0) {
      super(build(kind)); this.snout = V3(); this.spinner = V3(); this.runs = !!this.made.kind.runs; this.last = null; this.vel = V3(); this.still = 9; this.hipZ = 0; this.high = .3;
      this.legs = []; both((s, K) => FOUR.forEach(i => { const l = leg(s, i); this.legs.push({ K, i, s, set: (i + (s > 0 ? 0 : 1)) % 2, hip: l.hip, home: l.foot, way: this.made.way[K + i], names: ['leg' + K + i, 'knee' + K + i, 'tip' + K + i], p: V3(), a: V3(), b: V3(), t: 1, long: .2, lift: 0, near: 1, f: V3() }); }));
    }
    home(l, s, out, ahead) {
      const S = this.size, sy = Math.sin(s.yaw), cy = Math.cos(s.yaw), reach = Math.max(-.24 * S, Math.min(.24 * S, .30 * S));
      for (const near of this.runs ? [1] : [1, .84, .68, .54]) {
        const hx = l.home.x * near * S, hz = (ACROSS + (l.home.z - ACROSS) * near) * S; let x = s.x + hx * cy + hz * sy + this.vel.x * ahead, z = s.z + hz * cy - hx * sy + this.vel.z * ahead;
        if (!this.runs && S > 1) { probe.x = x; probe.z = z; probe.y = Walk.floor(x, z, s.y + reach, .05); if (Walk.push(probe, .035 * S, .8, .3)) { if (Math.hypot(probe.x - x, probe.z - z) > .12 * S && near > .6) continue; x = probe.x; z = probe.z; } }
        out.x = x; out.z = z; l.near = near; break;
      }
      const f = Math.max(Walk.floor(out.x, out.z, s.y + reach, .05), Here.WATER - .06 * S); out.y = clamp(f, s.y - reach, s.y + reach); return out;
    }
    settle(s) { for (const l of this.legs) { this.home(l, s, l.p, 0); l.b.copy(l.p); l.a.copy(l.p); l.t = 1; l.lift = 0; } }
    walk(s, dt, loose) {
      const S = this.size, was = this.last, gone = was ? Math.hypot(s.x - was.x, s.z - was.z) : 99; if (!was || gone > 1.2 * S + 2 || Math.abs(s.y - was.y) > S + 2) { this.vel.set(0, 0, 0); this.last = { x: s.x, y: s.y, z: s.z, yaw: s.yaw, S }; this.settle(s); }
      else {
        if (was.S !== S) { const k = S / was.S; for (const l of this.legs) for (const q of [l.p, l.a, l.b]) { q.x = s.x + (q.x - was.x) * k; q.y = s.y + (q.y - was.y) * k; q.z = s.z + (q.z - was.z) * k; } }
        else if (dt > 1e-4) { const k = 1 - Math.exp(-14 * dt); this.vel.x += ((s.x - was.x) / dt - this.vel.x) * k; this.vel.z += ((s.z - was.z) / dt - this.vel.z) * k; }
        was.x = s.x; was.y = s.y; was.z = s.z; was.S = S;
      }
      const sp = Math.hypot(this.vel.x, this.vel.z) / S, busy = sp > .05 || Math.abs(s.turning || 0) > .12; this.still = busy ? 0 : this.still + dt; this.came = 0;
      const T = clamp(.20 / Math.max(sp, .55), .055, .30), far = busy ? .075 + Math.min(.05, sp * .03) : this.still > .25 ? .022 : .05, up = [0, 0];
      for (const l of this.legs) if (l.t < 1) up[l.set]++;
      let worst = null, most = far; for (const l of this.legs) { if (l.t < 1) continue; this.home(l, s, _v, T * .55); l.want = Math.hypot(_v.x - l.p.x, _v.z - l.p.z) / S + Math.abs(_v.y - l.p.y) / S * .6; l.goal = l.goal || V3(); l.goal.copy(_v); if (l.want > most && !up[1 - l.set]) { most = l.want; worst = l; } }
      if (worst && loose < .5) for (const l of this.legs) if (l.set === worst.set && l.t >= 1 && l.want > far * .45) { l.t = 0; l.long = T * (busy ? 1 : 1.15); l.a.copy(l.p); l.b.copy(l.goal); l.rise = clamp(.045 + l.want * .30, .05, .13); }
      for (const l of this.legs) {
        if (l.t >= 1) { l.lift = 0; continue; } l.t = Math.min(1, l.t + dt / l.long); if (l.t < .6) this.home(l, s, l.b, (1 - l.t) * l.long + T * .5);
        const u = l.t, e = u * u * (3 - 2 * u); l.p.lerpVectors(l.a, l.b, e); l.lift = Math.sin(Math.PI * u ** .8) * l.rise; if (l.t >= 1) { l.p.copy(l.b); l.lift = 0; this.came++; }
      }
      const sy = Math.sin(s.yaw), cy = Math.cos(s.yaw); for (const l of this.legs) { const x = l.p.x - s.x, z = l.p.z - s.z; l.f.set((x * cy - z * sy) / S, (l.p.y - s.y) / S + l.lift, (x * sy + z * cy) / S); l.g = (l.p.y - s.y) / S; }
    }
    scurry(s, dt) {
      const S = this.size, v = Math.abs(s.speed || 0) / S, go = this.ease('go', smooth(.05, .5, v), 12, dt), stride = clamp(.34 + v * .045, .34, .62); this.ph = (this.ph + Math.min(v / stride, 7.5) * dt + 1) % 1; const sign = (s.speed || 0) < 0 ? -1 : 1, mid = this.ease('ground', this.under(0, s, 0, 0, .3, dt), 20, dt);
      for (const l of this.legs) { const u = (this.ph + l.set * .5 + l.i * .06) % 1, sw = u > .55 ? (u - .55) / .45 : 0, along = u > .55 ? lerp(-1, 1, sw * sw * (3 - 2 * sw)) : lerp(1, -1, u / .55); l.g = mid; l.f.set(l.home.x, l.home.y + mid + Math.sin(Math.PI * sw) * .10 * go, l.home.z + along * .135 * go * sign); }
      this.came = 0;
    }
    pose(s, dt) {
      const e = (k, v, r) => this.ease(k, v, r, dt), S = this.size, m = this.made, R = m.rest, B = m.B; this.t += dt; const t = this.t;
      const hang = e('hang', s.hang || 0, 8), air = e('air', Math.max(s.air || 0, s.ground === false && !s.hang ? 1 : 0), 13) * (1 - hang), sit = e('sit', s.sit || 0, 5), low = e('low', s.low || 0, 9), rear = e('rear', s.rear || 0, 11), puff = e('puff', s.puff || 0, 8), spit = e('spit', s.spit || 0, 22), open = e('open', s.open || 0, 14), perk = e('perk', s.perk || 0, 8), wag = e('wag', s.wag || 0, 6), drum = e('drum', s.drum || 0, 9), dance = e('dance', s.dance || 0, 6), lick = e('lick', s.lick || 0, 12), mean = e('mean', s.proud || 0, 4), pant = e('pant', s.pant || 0, 5);
      const yawTo = e('turn', clamp(s.look?.turn || 0, -.48, .48), 6), nod = e('nod', clamp(s.look?.nod || 0, -.5, .5), 7), tip = e('tip', s.look?.tip || 0, 5), shake = e('shake', s.shake || 0, 9), loose = Math.max(hang, air);
      if (s.ground === false && loose > .5) { this.last = null; if (this.runs) for (const l of this.legs) { l.f.copy(l.home); l.g = 0; } else for (const l of this.legs) { l.f.copy(l.home); l.g = 0; l.t = 1; } this.landing = true; }
      else { if (this.landing) { this.landing = false; this.last = null; } this.runs ? this.scurry(s, dt) : this.walk(s, dt, loose); }
      const G = this.legs, avg = f => G.reduce((a, l) => a + (f(l) ? l.g : 0), 0) / 4, gy = G.reduce((a, l) => a + l.g, 0) / 8, slope = Math.atan2(avg(l => l.i < 2) - avg(l => l.i > 1), .80) * (1 - loose), roll = Math.atan2(avg(l => l.s > 0) - avg(l => l.s < 0), 1.02) * (1 - loose);
      const ground = e('gy', gy, 9), tiltX = e('slope', slope, 7), tiltZ = e('roll', roll, 7), v = Math.min(1.4, Math.hypot(this.vel.x, this.vel.z) / S), breath = Math.sin(t * lerp(1.8, 8, pant)) * lerp(.006, .016, pant), bob = Math.sin(t * 9.5) * .006 * Math.min(1, v * 2), down = clamp(Math.max(sit, low * .62)), beat = dance * Math.sin(t * 7.2), step = dance * Math.sin(t * 3.6);
      const chestP = V3(step * .075 + shake * Math.sin(t * 41) * .012, lerp(R.chest[1], .145, down) + ground + bob + breath * .5 + rear * .055 + perk * .010 - puff * .030 + Math.abs(beat) * .035, R.chest[2] - rear * .035 - puff * .025 + spit * .03);
      const chestQ = Q(-tiltX - rear * .62 + puff * .16 - spit * .10 + sit * .05 + nod * .55 + hang * .62 + air * .06 - dance * .30 + drum * .10, yawTo + step * .22 + shake * Math.sin(t * 38) * .10, tiltZ + tip * .6 + step * -.12 + shake * Math.sin(t * 35 + 1) * .09); this.set('chest', chestP, chestQ);
      const bellyP = this.hang('chest', chestP, chestQ, ...R.belly), lift = puff * 2.25 + hang * .62 + drum * (.45 + .10 * Math.sin(t * 46)) + dance * (.95 + .22 * Math.sin(t * 14.4)) + wag * .16 * (1 + Math.sin(t * 15)) + Math.sin(t * 2.1) * .03 + rear * .30 - sit * .12 + air * .25 - spit * .35, squeeze = 1 + breath + spit * .10 - puff * .03;
      const bellyQ = chestQ.clone().multiply(Q(lift, -yawTo * .6 - clamp((s.turning || 0) * .10, -.25, .25) + Math.sin(t * 9.5) * .03 * Math.min(1, v * 2), step * .25)); this.set('belly', bellyP, bellyQ, V3(squeeze, squeeze, 1 / squeeze));
      const wink = this.winks(dt); both((s2, K) => {
        this.set('eye' + K, this.hang('chest', chestP, chestQ, ...m.at[B['eye' + K]].toArray()), chestQ, V3(1, wink, 1));
        this.set('fang' + K, this.hang('chest', chestP, chestQ, ...R['fang' + K]), chestQ.clone().multiply(Q(-open * .55 - spit * .2, s2 * open * .38, s2 * open * .20)));
        this.set('palp' + K, this.hang('chest', chestP, chestQ, ...R['palp' + K]), chestQ.clone().multiply(Q(-.10 + Math.sin(t * 6.2 + s2) * (.09 + wag * .30) - lick * (.55 + .3 * Math.sin(t * 24 + s2 * 1.6)) - rear * .5 - dance * .6, s2 * (wag * .25 * Math.sin(t * 7.7) + rear * .35), 0)));
        this.set('brow' + K, this.hang('chest', chestP, chestQ, R['brow' + K][0], R['brow' + K][1] + lerp(.012 * Math.max(perk, wag), -.012, mean), R['brow' + K][2] + mean * .004), chestQ.clone().multiply(Q(0, 0, s2 * lerp(-.20, .46, mean)))); });
      for (const l of G) {
        const hip = this.hang('chest', chestP, chestQ, l.hip.x, l.hip.y, l.hip.z), f = _w.copy(l.f), side = l.s, i = l.i; let free = loose, raised = 0;
        if (air > .01) f.lerp(_v.set(hip.x + (l.home.x - l.hip.x) * .86, hip.y - .20 + Math.sin(t * 11 + i * 1.7 + side) * .02, hip.z + (l.home.z - l.hip.z) * .86), air);
        if (hang > .01) { if (i === 3) { const h = this.hang('belly', bellyP, bellyQ, side * .030, .290, -.44 - .05 * Math.sin(t * 2.6 + side)); f.lerp(_v.copy(h), hang); } else f.lerp(_v.set(hip.x + side * (.20 + .07 * i) + Math.sin(t * 1.9 + i * 2 + side) * .03, hip.y - .17 - .03 * i + Math.sin(t * 2.3 + i * 1.3 + side * 2) * .035, hip.z + [.26, .13, -.06][i]), hang); }
        const up = Math.max(rear * [1, .62, 0, 0][i], dance * [1, .18, 0, 0][i], lick * [1, 0, 0, 0][i], drum * [.9, 0, 0, 0][i]);
        if (up > .01) { const wave = Math.sin(t * 14.4 + (side > 0 ? 0 : Math.PI)); if (rear > .02) f.lerp(_v.set(side * (i ? .56 : .30), (i ? .60 : .90) + .025 * Math.sin(t * 17 + side), i ? .42 : .50), rear * (i ? .62 : 1)); if (dance > .02) f.lerp(_v.set(side * (i ? .56 : .46) + step * .10, (i ? .10 : .68) + wave * (i ? .05 : .10), i ? .40 : .30), dance * (i ? .6 : 1)); if (!i && lick > .02) f.lerp(_v.set(side * .10, .30 + .09 * Math.sin(t * 24 + side * 1.57), .62), lick); if (!i && drum > .02) f.y += Math.max(0, Math.sin(t * 26 + (side > 0 ? 0 : Math.PI))) * .13 * drum; free = Math.max(free, up * (drum > .5 && !rear ? .2 : 1)); raised = Math.max(dance, rear * .75, lick * .5) * (i ? .6 : 1); }
        const ax = f.x - hip.x, ay = f.y - hip.y, az = f.z - hip.z, flat = Math.hypot(ax, az) || .001, far = Math.hypot(ax, ay, az) || .001, tx = lerp(-.38 * ax / flat, -.80 * ax / far, free), ty = lerp(.925, -.80 * ay / far + .42, free), tz = lerp(-.38 * az / flat, -.80 * az / far, free), tl = Math.hypot(tx, ty, tz) || 1, ankle = V3(f.x + tx / tl * L3, f.y + ty / tl * L3, f.z + tz / tl * L3), knee = V3(); Bones.reach(hip, ankle, L1, L2, _pole.set(lerp(ax / flat * .2, side * 1.1, raised), lerp(1, .25, raised), lerp(az / flat * .2, .10, raised)), knee);
        const [d1, d2, d3] = l.way, [n1, n2, n3] = l.names; this.set(n1, hip, aimed.setFromUnitVectors(d1, _v.subVectors(knee, hip).normalize())); this.set(n2, knee, aimed.setFromUnitVectors(d2, _v.subVectors(ankle, knee).normalize())); this.set(n3, ankle, aimed.setFromUnitVectors(d3, _v.subVectors(f, ankle).normalize())); l.k = knee; l.h = hip; l.e = V3(f.x, f.y, f.z);
      }
      this.place(s); this.snout.set(0, m.nose[0] - R.chest[1], m.nose[1] - R.chest[2]).applyMatrix4(this.bones[B.chest].matrixWorld); this.spinner.set(0, .279 - R.belly[1], -.378 - R.belly[2]).applyMatrix4(this.bones[B.belly].matrixWorld); this.hipZ = chestP.z; this.high = chestP.y;
    }
    get middle() { return this.hits[0].a; }
    shade(list, a, dark) {
      const S = this.size, low = a.body.y - a.body.lag, sun = Look.U.sunDir.value, kx = -sun.x / sun.y, kz = -sun.z / sun.y, E = n => this.bones[this.made.B[n]].matrixWorld.elements, c = E('chest'), b = E('belly'), M = this.M; if (a.hop > 9) return;
      const mid = _v.set(0, .318 - J.belly[1], -.17 - J.belly[2]).applyMatrix4(this.bones[this.made.B.belly].matrixWorld), h = Math.max(.02, (c[13] + mid.y) / 2 - low - .05 * S); list.push({ x: mid.x, y: low, z: mid.z, to: [c[12], c[14]], wide: .100 * S, high: h, soft: Math.min(.5, .03 * S + .02 * h), dark }, { x: mid.x, y: low, z: mid.z, to: [c[12], c[14]], wide: .07 * S, soft: .16 * S, dark: .42 * dark * clamp(1.25 - h / (.45 * S)), flat: true });
      if (a.away > (this.runs ? 11 : 60) || a.hop > .6 * S) return; for (const l of this.legs) { if (!l.k) continue; const q = (p, o) => o.copy(p).applyMatrix4(M), k = q(l.k, _v), ky = Math.max(0, k.y - low), x = k.x + kx * ky, z = k.z + kz * ky, f = q(l.e, _w), fy = Math.max(0, f.y - low), ex = f.x + kx * fy, ez = f.z + kz * fy; list.push({ x: ex, y: low, z: ez, to: [x, z], wide: .012 * S, high: 0, soft: .02 + .006 * S, dark: dark * .9 }); if (this.runs) continue; const hp = q(l.h, _w), hy = Math.max(0, hp.y - low); list.push({ x, y: low, z, to: [hp.x + kx * hy, hp.z + kz * hy], wide: .020 * S, high: 0, soft: .03 + .010 * S, dark: dark * .8 }); }
    }
  }
  return { make: kind => new Spider(kind), KINDS, Spider, LEGS };
})();
