const Goods = (() => {
  const any = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], FLOAT = .86;
  const KIND = {
    kit:      { s: 1.5, glow: [1, .40, .34], hex: '#FF6B5E', back: [10, 16] },
    speed:    { s: 1.5, glow: [1, .62, .16], hex: '#FFD23F', power: true, back: [16, 26] },
    strength: { s: 1.4, glow: [1, .52, .26], hex: '#FF8A3D', power: true, back: [16, 26] },
    ghost:    { s: 1.5, glow: [.62, .84, 1], hex: '#BFE4FF', power: true, back: [16, 26] },
    endless:  { s: 1.4, glow: [.55, 1, .62], hex: '#7CF08A', power: true, back: [16, 26] },
    ball:     { s: 1.3, glow: [.9, 1, .42], hex: '#D8F04A', toy: true, rest: .075, back: [9, 15] },
    bone:     { s: 1.3, glow: [.5, .8, 1], hex: '#6FC0FF', toy: true, rest: .038, back: [9, 15] },
    chicken:  { s: 1.2, glow: [1, .88, .4], hex: '#F6C945', toy: true, rest: .078, lay: Math.PI / 2, back: [9, 15] },
    spray:    { s: 1.5, glow: [.80, .56, 1], hex: '#C9A2FF', spray: true, back: [24, 36] },
  };
  const TOYS = ['ball', 'bone', 'chicken'], POWERS = ['speed', 'strength', 'ghost', 'endless'], MORE = ['kit', 'ball', 'kit', 'bone', 'spray'], EXTRA = [0, 0, 2, 5];
  let scene, shapes = null, looks, items = [], alone = [], more = [], thrown = {}, lures = [], on = {}, built = false;
  let box = null;
  function kitShape() {
    if (box) return box; const W = '#F2EFE8', RED = '#D5322C', STEEL = '#B9BDC2', DARK = '#2E3033', m = new Mold(); m.add(SHAPE.box(.30, .22, .12, .018), null, W, { gloss: .35 }); m.add(SHAPE.box(.304, .007, .124, .002), place(0, .075, 0), '#A4A7AA', { gloss: .3 });
    for (const s of [1, -1]) { m.add(SHAPE.box(.046, .15, .004, .001), place(0, -.02, s * .062), RED, { gloss: .4 }); for (const e of [1, -1]) m.add(SHAPE.box(.052, .046, .004, .001), place(e * .049, -.02, s * .062), RED, { gloss: .4 }); }
    for (const e of [1, -1]) { m.add(SHAPE.box(.03, .04, .008, .002), place(e * .10, .075, .064), STEEL, { gloss: .6 }); m.add(SHAPE.box(.022, .012, .03, .002), place(e * .07, .116, 0), DARK, { gloss: .3 }); }
    m.add(SHAPE.pipe([[-.07, .122, 0], [-.062, .15, 0], [-.03, .168, 0], [.03, .168, 0], [.062, .15, 0], [.07, .122, 0]], .008, 24, 8), null, DARK, { gloss: .3 }); return box = m.geometry();
  }
  function make() {
    const W = '#F2EFE8', RED = '#D5322C', STEEL = '#B9BDC2', DARK = '#2E3033', side = { rz: Math.PI / 2 }, out = { kit: kitShape() };
    { const m = new Mold(); m.add(SHAPE.slab(s => { s.moveTo(.03, .18); s.lineTo(-.09, -.02); s.lineTo(-.01, -.02); s.lineTo(-.05, -.18); s.lineTo(.09, .04); s.lineTo(.01, .04); s.lineTo(.08, .18); s.closePath(); }, .05, .008), null, '#FFD23F', { gloss: .5 }); out.speed = m.geometry(); }
    { const m = new Mold(); m.add(SHAPE.cyl(.014, .014, .36, 14), place(0, 0, 0, side), STEEL, { gloss: .6 });
      for (const s of [1, -1]) { m.add(SHAPE.cyl(.085, .085, .03, 30), place(s * .105, 0, 0, side), '#2B2D31', { gloss: .3 }); m.add(SHAPE.cyl(.066, .066, .028, 30), place(s * .135, 0, 0, side), RED, { gloss: .35 }); m.add(SHAPE.cyl(.024, .024, .014, 14), place(s * .157, 0, 0, side), STEEL, { gloss: .6 }); } out.strength = m.geometry(); }
    { const m = new Mold(), g = SHAPE.spin([[0, .175], [.04, .168], [.075, .145], [.10, .105], [.112, .05], [.116, -.03], [.122, -.11], [.127, -.145], [.10, -.125], [.05, -.112], [0, -.108]], 30), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) if (p.getY(i) < -.10) p.setY(i, p.getY(i) + .016 * Math.sin(6 * Math.atan2(p.getX(i), p.getZ(i))) * Math.min(1, Math.hypot(p.getX(i), p.getZ(i)) / .10)); g.computeVertexNormals(); m.add(g, null, '#EEF7FF', { gloss: .25 });
      for (const a of [.38, -.38]) m.add(SHAPE.ball(.024, 14, 10), place(Math.sin(a) * .1075, .085, Math.cos(a) * .1075, { ry: a, rx: -.21, sx: .75, sy: 1.15, sz: .16 }), '#1B2430', { gloss: .7 });
      m.add(SHAPE.ball(.018, 12, 8), place(0, .022, .1158, { rx: -.05, sx: .75, sy: .95, sz: .16 }), '#1B2430', { gloss: .7 }); out.ghost = m.geometry(); }
    { const m = new Mold(), pts = []; for (let i = 0; i <= 48; i++) { const t = i / 48 * TAU; pts.push([.16 * Math.cos(t), .15 * Math.sin(t) * Math.cos(t), .027 * Math.sin(t)]); }
      const hue = h => [0, 4, 2].map(k => { const v = 1 - Math.max(0, Math.min(1, Math.min((h * 6 + k) % 6, 4 - (h * 6 + k) % 6))) * .86; return v * v; });
      m.add(SHAPE.pipe(pts, .022, 110, 10), null, (x, y) => hue((Math.atan2(y * 1.6, x) / TAU + 1) % 1), { gloss: .55 }); out.endless = m.geometry(); }
    { const m = new Mold(), R = .075, pts = []; m.add(SHAPE.ball(R, 30, 20), null, '#C4DD36', { gloss: .04 });
      for (let i = 0; i <= 96; i++) { const t = i / 96 * TAU, k = R - .0006; pts.push([(.75 * Math.cos(t) + .25 * Math.cos(3 * t)) * k, (.75 * Math.sin(t) - .25 * Math.sin(3 * t)) * k, .866 * Math.sin(2 * t) * k]); }
      m.add(SHAPE.pipe(pts, .0034, 96, 6), null, '#F4F4EA', { gloss: .1 }); out.ball = m.geometry(); }
    { const m = new Mold(), c = '#3FA7F5'; m.add(SHAPE.cyl(.024, .024, .19, 16), place(0, 0, 0, side), c, { gloss: .5 }); for (const s of [1, -1]) for (const e of [1, -1]) m.add(SHAPE.ball(.038, 16, 12), place(s * .098, 0, e * .029), c, { gloss: .5 }); out.bone = m.geometry(); }
    { const m = new Mold(), Y = '#F6C945', O = '#F08A24';
      m.add(SHAPE.spin([[0, .214], [.030, .205], [.040, .185], [.036, .16], [.026, .135], [.030, .10], [.052, .06], [.074, 0], [.078, -.07], [.062, -.14], [.03, -.185], [0, -.20]], 22), null, Y, { gloss: .45 });
      for (const [y, z, r] of [[.218, .012, .013], [.224, -.006, .015], [.216, -.024, .012]]) m.add(SHAPE.ball(r, 10, 8), place(0, y, z, { sx: .6 }), RED, { gloss: .45 });
      m.add(SHAPE.cyl(.0005, .014, .04, 12), place(0, .186, .054, { rx: Math.PI / 2 }), O, { gloss: .45 }); m.add(SHAPE.ball(.012, 10, 8), place(0, .166, .040, { sy: 1.3 }), RED, { gloss: .45 });
      for (const s of [1, -1]) { m.add(SHAPE.ball(.0062, 8, 6), place(s * .030, .193, .024), '#15181C', { gloss: .8 }); m.add(SHAPE.cyl(.008, .008, .085, 8), place(s * .026, -.232, 0), O, { gloss: .4 }); m.add(SHAPE.ball(.017, 10, 8), place(s * .026, -.278, .012, { sy: .36, sz: 1.6 }), O, { gloss: .4 }); }
      out.chicken = m.geometry(); }
    { const m = new Mold(), P = '#8A55D8', TIN = '#C9CDD2', R = .032;
      m.add(SHAPE.cyl(R, R, .142, 30), place(0, -.013, 0), P, { gloss: .6 }); for (const y of [-.088, .062]) m.add(SHAPE.cyl(R + .0016, R + .0016, .008, 30), place(0, y, 0), TIN, { gloss: .75 });
      m.add(SHAPE.spin([[0, .093], [.0175, .093], [.0180, .088], [.0245, .081], [.0295, .072], [.0312, .066], [0, .066]], 30), null, TIN, { gloss: .75 });
      m.add(SHAPE.cyl(.006, .006, .012, 12), place(0, .098, 0), TIN, { gloss: .7 }); m.add(SHAPE.cyl(.0125, .0135, .020, 20), place(0, .113, 0), W, { gloss: .45 }); m.add(SHAPE.cyl(.0034, .0034, .009, 10), place(0, .115, .0145, { rx: Math.PI / 2 }), DARK, { gloss: .4 });
      m.add(SHAPE.cyl(R + .0006, R + .0006, .078, 30), place(0, -.014, 0), W, { gloss: .3 }); for (const y of [.031, -.059]) m.add(SHAPE.cyl(R + .0008, R + .0008, .006, 30), place(0, y, 0), '#FFD23F', { gloss: .4 });
      for (const s of [1, -1]) for (const [x, y, r, tall] of [[0, -.026, .0115, .86], [-.0135, -.008, .0052, 1.25], [-.0048, .001, .0055, 1.25], [.0048, .001, .0055, 1.25], [.0135, -.008, .0052, 1.25]]) { const a = Math.asin(x / R); m.add(SHAPE.ball(r, 12, 8), place(Math.sin(a) * (R + .0006), y, s * Math.cos(a) * (R + .0006), { ry: s > 0 ? a : Math.PI - a, sy: tall, sz: .12 }), P, { gloss: .4 }); }
      out.spray = m.geometry(); }
    return out;
  }
  class Item {
    constructor(kind) {
      this.kind = kind; this.K = KIND[kind]; this.mesh = new THREE.Mesh(shapes[kind], looks[kind === 'ghost' ? 'ghost' : 'toy']); this.mesh.visible = false; this.mesh.scale.setScalar(this.K.s); scene.add(this.mesh);
      const m = this.m = Look.halo(); this.halo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); this.halo.frustumCulled = false; this.halo.matrixAutoUpdate = false; this.halo.renderOrder = 5; this.halo.visible = false; m.uniforms.color.value.set(...this.K.glow); scene.add(this.halo);
      this.gone = true; this.back = 0; this.x = this.y = this.z = 0; this.spot = -1; this.seed = Math.random() * 9;
    }
    put(p, spot = -1) { this.x = p.x; this.y = p.y; this.z = p.z; this.spot = spot; this.gone = false; this.yaw = any(0, TAU); this.born = 0; }
    hide(back = any(...this.K.back)) { this.gone = true; this.back = back; this.spot = -1; this.mesh.visible = this.halo.visible = false; }
  }
  function build(S) {
    if (built) return; built = true; scene = S; shapes = make(); looks = { toy: Look.toy({ rim: .22, glow: .22 }), ghost: Look.toy({ rim: .5, rimCol: [.7, .9, 1.2], glow: .75 }) };
    for (let i = 0; i < 3; i++) items.push(new Item('kit')); for (const k of POWERS) items.push(new Item(k)); for (let i = 0; i < 4; i++) items.push(new Item(TOYS[i % 3])); items.push(new Item('spray')); alone = items;
    for (const k of TOYS) thrown[k] = toy(k);
  }
  function toy(k) { const m = new THREE.Mesh(shapes[k], looks.toy); m.visible = false; m.scale.setScalar(KIND[k].s); scene.add(m); return m; }
  const inCamp = (p, r = 5) => { if (!Camp.on) return false; const [cx, cz] = Camp.out(0, 0); return Math.hypot(p.x - cx, p.z - cz) < r; };
  const dry = p => p && p.y > Here.WATER + .12 && !Pits.at(p.x, p.z, 1.4) && !inCamp(p);
  const clear = (p, far) => items.every(i => i.gone || Math.hypot(i.x - p.x, i.z - p.z) > far) && Game.hidden.every(h => h.gone || Math.hypot(h.x - p.x, h.z - p.z) > 3);
  function open(you, min, max, far) { for (let k = 0; k < 40; k++) { const p = Paths.around(you.body, min, max); if (dry(p) && clear(p, far) && Here.ROADS.toRoad(p.x, p.z) < 7 && Walk.floors(p.x, p.z).length < 2) return p; } return null; }
  function hidden(you) {
    const b = you.body, free = shuffle(Here.SPOTS.map((_, i) => i)).filter(i => { const [, x, , z] = Here.SPOTS[i]; return !items.some(o => !o.gone && o.spot === i) && !Game.hidden.some(h => h.spot === i) && Math.hypot(x - b.x, z - b.z) > 16; });
    if (free.length && Math.random() < .6) { const [, x, y, z] = Here.SPOTS[free[0]], p = { x, y: Walk.floor(x, z, (y ?? Here.ground(x, z)) + .4, .2), z }; if (dry(p) && clear(p, 4)) return [p, free[0]]; }
    for (let k = 0; k < 40; k++) { const cx = any(-45, 45), cz = any(-40, 45), p = Paths.around({ x: cx, y: Here.ground(cx, cz), z: cz }, 0, 30); if (dry(p) && clear(p, 12) && Here.ROADS.toRoad(p.x, p.z) > 8 && Math.hypot(p.x - b.x, p.z - b.z) > 18) return [p, -1]; }
    return [null, -1];
  }
  function lay(it, you, first = false) {
    if (on.near) you = on.near(); if (it.K.power || it.K.spray) { const [p, s] = hidden(you); if (p) it.put(p, s); else it.back = 3; }
    else { const p = it.K.toy ? open(you, first ? 6 : 9, first ? 34 : 44, 7) : open(you, first ? 14 : 16, first ? 44 : 55, 16); if (p) { if (it.K.toy) become(it, pick(TOYS)); it.put(p); } else it.back = 3; }
    if (!it.gone) on.laid?.(items.indexOf(it), it);
  }
  function become(it, kind) { it.kind = kind; it.K = KIND[kind]; it.mesh.geometry = shapes[kind]; it.mesh.scale.setScalar(it.K.s); it.m.uniforms.color.value.set(...it.K.glow); }
  function begin(you, hooks, many = 1, told = null) {
    end(); on = hooks; while (more.length < (EXTRA[many] || 0)) more.push(new Item(MORE[more.length])); items = many > 1 ? [...alone, ...more.slice(0, EXTRA[many])] : alone;
    if (told) for (const t of told) here(...t); else for (const it of items) lay(it, you, true);
  }
  function end() { for (const it of [...alone, ...more]) it.hide(0); for (const k in thrown) thrown[k].visible = false; lures = []; on = {}; }
  function here(i, kind, x, y, z, spot = -1) { const it = items[i]; if (!it) return; if (it.kind !== kind) become(it, kind); it.put({ x, y, z }, spot); }
  const gone = i => items[i]?.hide();
  const all = () => items.map((it, i) => it.gone ? null : [i, it.kind, it.x, it.y, it.z, it.spot]).filter(Boolean);
  const holds = spot => items.some(i => !i.gone && i.spot === spot);
  const D = V3();
  function toss(you, kind) { drop(you); const e = you.see(), n = you.look, b = you.body, t = throwOut(you, kind, e.x + n.x * .45, e.y + n.y * .45 - .12, e.z + n.z * .45, n.x * 12.5 + b.vx * .6, n.y * 12.5 + 3.4, n.z * 12.5 + b.vz * .6, any(8, 13), you.yaw); Sound.play.squeak?.(); return t; }
  const drop = by => { const t = lures.find(t => t.by === by); if (t) poof(t); };
  function throwOut(by, kind, x, y, z, vx, vy, vz, spin, yaw) {
    drop(by); const key = by === Game.you ? kind : kind + by.slot, m = thrown[key] ||= toy(kind), t = { by, kind, K: KIND[kind], mesh: m, x, y, z, vx, vy, vz, down: false, left: HORDE.toyLasts, reach: 17, bored: false, age: 0, spin, turn: 0, yaw };
    m.visible = true; lures.push(t); return t;
  }
  function rest(by, x, y, z) { const t = lures.find(t => t.by === by); if (t) Object.assign(t, { x, y, z, vx: 0, vy: 0, vz: 0, down: true }); }
  function poof(t) { for (let i = 0; i < 9; i++) Paint.speck(t.x, t.y + .05, t.z, any(-1, 1), any(.4, 1.6), any(-1, 1), [1.4, 1.3, .9], any(.08, .16), any(.4, .7), 0, { g: 0, d: 2, a: .5, bigger: 1.6 }); t.mesh.visible = false; lures = lures.filter(o => o !== t); }
  function fly(t, dt) {
    t.age += dt; const r = t.K.rest * t.K.s;
    if (!t.down) {
      let left = dt; for (let pass = 0; pass < 3 && left > 1e-5; pass++) {
        t.vy -= 12 * left; const far = Math.hypot(t.vx, t.vy, t.vz) * left; if (far < 1e-6) break; D.set(t.vx, t.vy, t.vz).normalize(); const h = Touch.ray(t.x, t.y, t.z, D.x, D.y, D.z, far + r);
        if (!h) { t.x += t.vx * left; t.y += t.vy * left; t.z += t.vz * left; break; }
        const go = Math.max(0, h.t - r), used = go / far * left; t.x += D.x * go; t.y += D.y * go; t.z += D.z * go; left -= used; const vn = t.vx * h.nx + t.vy * h.ny + t.vz * h.nz; t.vx = (t.vx - 1.42 * vn * h.nx) * .74; t.vy = (t.vy - 1.42 * vn * h.ny) * .74; t.vz = (t.vz - 1.42 * vn * h.nz) * .74; t.spin *= .6;
        if (Math.abs(vn) > 1.2) { Sound.play.squeak?.(t.x, t.z); Sound.play.step('dirt', t.x, t.z, .6); }
        if (h.ny > .6 && Math.hypot(t.vx, t.vy, t.vz) < 1.5) { t.down = true; t.y = t.y - r * .02; break; }
      }
      if (t.y < Here.WATER + r * .3 && Here.ground(t.x, t.z) < Here.WATER) { t.y = Here.WATER + r * .3; t.down = true; Sound.play.plop(t.x, t.z); }
      if (t.age > 6 || t.y < -8) { t.y = Walk.floor(t.x, t.z, t.y + 1, .2) + r; t.down = true; }
      const H = Here.HALF - 2; if (Math.abs(t.x) > H || Math.abs(t.z) > H) { t.x = clamp(t.x, -H, H); t.z = clamp(t.z, -H, H); t.vx *= -.4; t.vz *= -.4; }
      t.turn += t.spin * dt; if (t.down) on.landed?.(t);
    } else { t.turn = damp(t.turn, Math.round(t.turn / Math.PI) * Math.PI, 12, dt); if ((t.left -= dt) < 0) { Sound.play.squeak?.(t.x, t.z); on.toyGone?.(t); return poof(t); } }
    t.mesh.position.set(t.x, t.y, t.z); t.mesh.rotation.set(t.turn, t.yaw, t.K.lay || 0, 'YXZ');
  }
  function tick(dt, you, cam, time, play) {
    const b = you.body;
    for (const it of items) {
      if (it.gone) { if (play && !on.told && (it.back -= dt) < 0) lay(it, you); continue; }
      const K = it.K, d = Math.hypot(it.x - cam.position.x, it.z - cam.position.z), see = d < 62; it.mesh.visible = see; it.halo.visible = see && d < 48; it.born += dt; if (Pits.open.length && Pits.at(it.x, it.z)) it.y = Math.min(it.y, Walk.floor(it.x, it.z, it.y + .3, .2));
      if (see) {
        const grow = smooth(0, .35, it.born), up = K.toy ? K.rest * K.s : FLOAT + Math.sin(time * 1.8 + it.seed) * .06; it.mesh.scale.setScalar(K.s * grow); it.mesh.position.set(it.x, it.y + up, it.z);
        if (K.toy) it.mesh.rotation.set(0, it.yaw, K.lay || 0, 'YXZ'); else it.mesh.rotation.set(0, time * 1.25 + it.seed, 0);
        it.m.uniforms.at.value.set(it.x, it.y + up + (K.toy ? .12 : 0), it.z); it.m.uniforms.power.value = (K.toy ? .42 : .6) + .14 * Math.sin(time * 2.6 + it.seed); it.m.uniforms.size.value = K.toy ? .7 : 1.05;
        if (d < 28 && Math.random() < dt * (K.toy ? 6 : 12)) { const a = Math.random() * TAU, r = .15 + Math.random() * .35; Paint.speck(it.x + Math.cos(a) * r, it.y + up - .3 + Math.random() * .6, it.z + Math.sin(a) * r, 0, .3 + Math.random() * .3, 0, K.glow.map(v => v * 1.9), .03 + Math.random() * .035, 1.3, 0, { g: 0, d: .3, a: 1 }); }
      }
      if (play && it.born > .3 && Math.hypot(it.x - b.x, it.z - b.z) < 1.15 && Math.abs(it.y - b.y) < 1.7 && on.take?.(it.kind, K, it)) it.hide();
    }
    for (const t of [...lures]) fly(t, dt);
  }
  const pings = () => items.filter(i => !i.gone && !i.K.power && !i.K.spray).map(i => i.K.toy ? { x: i.x, z: i.z, t: 3, hex: i.K.hex } : { x: i.x, z: i.z, t: 3, hex: '#FFFFFF', mark: '+', ink: '#D5322C' });
  const near = (x, z) => lures.reduce((p, t) => !p || Math.hypot(t.x - x, t.z - z) < Math.hypot(p.x - x, p.z - z) ? t : p, null);
  return { build, begin, end, tick, toss, throwOut, rest, here, gone, all, near, holds, pings, inCamp, kitShape, KIND, TOYS, POWERS, get lure() { return lures[0] || null; }, get lures() { return lures; }, get items() { return items; }, get built() { return built; }, get shapes() { return shapes; } };
})();
