const Gifts = (() => {
  let rnd = seeded(Date.now() % 1e9), live = false, want = 0, guest = false, scene = null, said = {}, humIn = 1, tips = 0; const any = (a, b) => a + (b - a) * rnd(), stars = [], holes = [];
  const LONG = 1.05, HALF = .52, IN = .30, OUT = .64;
  const WHOLE = [[.40, .34], [.95, .36], [1.48, .32]], UPPER = [[.86, .32], [1.46, .32]];
  const PATIENCE = 6;
  const SPACE = [.5, .85, 1.5], GOLD = [2, 1.7, .7], SKY = [1.5, 1.6, 1.8];
  const WORDS = {
    hole:  { name: 'Space hole', got: ['Space hole! ', 'You can jump through space.'], keys: 'Press T to go.', pad: 'Press RB to go.', touch: 'Tap the spiral to go.', other: ' can jump through space!', gone: 'No more space holes' },
    fly:   { name: 'Fly', got: ['You can fly! ', ''], keys: 'Press T, or jump twice.', pad: 'Press RB, or jump twice.', touch: 'Tap the wing, or jump twice.', other: ' can fly!', gone: 'No more flying' },
    ghost: { name: 'Glass', got: ['You’re like glass! ', 'Hard to see, and you can still shoot.'], keys: '', pad: '', touch: '', other: ' turned to glass!', gone: 'Everybody can see you again.', whole: true },
  };
  const goneWord = kind => { const W = WORDS[kind]; return W.whole ? W.gone : W.gone + (GIFT.each ? ' this round.' : '. Find another star!'); };
  const may = f => !GIFT.each || (f.had || 0) < GIFT.each, takers = () => GIFT.each ? Game.fighters.filter(f => !f.gone && !f.out && may(f)).length : 99;
  const kindOf = f => f.guy.gift, can = (f, kind) => f.gift > 0 && kindOf(f) === kind && !f.out && !f.gone && !f.down, paintOf = f => [f.name, mixHex(f.guy.paint, '#ffffff', .30)];
  const foes = f => Horde.on ? Pack.list.filter(a => !a.beat) : Game.fighters.filter(o => o !== f && !o.out && !o.gone);
  function starShape() {
    const m = new Mold(), star = (R, r) => s => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, d = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * d, Math.cos(a) * d); } s.closePath(); };
    m.add(SHAPE.slab(star(.205, .104), .050, .020), null, '#FFB81C', { gloss: .7 }); m.add(SHAPE.slab(star(.118, .060), .092, .008), null, '#FFE58A', { gloss: .7 }); return m.geometry();
  }
  class Star {
    constructor(i, shape, gold, bead) {
      this.i = i; this.mesh = new THREE.Mesh(shape, gold); scene.add(this.mesh); this.beads = bead.map(b => { const m = new THREE.Mesh(b.shape, b.look); scene.add(m); return m; });
      const m = this.m = Look.halo(); this.halo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); this.halo.frustumCulled = false; this.halo.matrixAutoUpdate = false; this.halo.renderOrder = 5; scene.add(this.halo); this.x = this.y = this.z = this.born = 0; this.seed = i * 2.4; this.hide(0);
    }
    see(v, near = v) { this.mesh.visible = v; this.halo.visible = near; for (const b of this.beads) b.visible = near; }
    put(x, y, z) { this.x = x; this.y = y; this.z = z; this.born = 0; this.gone = false; this.claimed = null; }
    hide(back) { this.gone = true; this.back = back; this.claimed = null; this.see(false); }
    get hue() { return GUYS[Math.floor((this.born * .7 + this.i) % 3)].paint; }
    tick(dt, eye, t) {
      this.born += dt; const d = Math.hypot(this.x - eye.x, this.z - eye.z), k = smooth(0, .45, this.born) * (1 + .25 * Math.sin(Math.min(1, this.born / .6) * Math.PI)), y = this.y + 1.02 + Math.sin(t * 1.9 + this.seed) * .07; this.see(d < 75, d < 60); if (d > 75) return;
      this.mesh.position.set(this.x, y, this.z); this.mesh.scale.setScalar(1.75 * k); this.mesh.rotation.set(0, t * 1.7 + this.seed, 0);
      this.beads.forEach((b, j) => { const a = t * 2.6 + j / 3 * TAU + this.seed, r = .50 * k; b.position.set(this.x + Math.cos(a) * r, y + Math.sin(a * 1.0 + j) * .13, this.z + Math.sin(a) * r); b.scale.setScalar(k); });
      const u = (t * .45 + this.i) % 3, a = Math.floor(u), c = Mold.lin(mixHex(GUYS[a].paint, GUYS[(a + 1) % 3].paint, smooth(.55, 1, u - a))); this.m.uniforms.color.value.set(.55 + c[0] * .9, .42 + c[1] * .9, .18 + c[2] * .9); this.m.uniforms.at.value.set(this.x, y, this.z); this.m.uniforms.size.value = 1.75 * k; this.m.uniforms.power.value = .85 + .2 * Math.sin(t * 3.1 + this.seed);
      if (d < 34 && rnd() < dt * 16) { const w = any(0, TAU), r = any(.15, .55); Paint.speck(this.x + Math.cos(w) * r, y + any(-.45, .35), this.z + Math.sin(w) * r, 0, any(.3, .7), 0, GOLD, any(.03, .07), 1.3, 0, { g: 0, d: .3, a: 1 }); }
    }
  }
  const skies = new Map(); function sky(i) { const A = Paths.all(); let s = skies.get(A.X); if (!s) skies.set(A.X, s = new Uint8Array(Paths.count)); return (s[i] ||= Touch.ray(A.X[i], A.Y[i] + .9, A.Z[i], 0, 1, 0, 16) ? 2 : 1) === 1; }
  const dry = p => p.y > seaAt(p.x, p.z, p.y) + .12 && !Pits.at(p.x, p.z, 1.5) && !Goods.inCamp(p, 5.5), off = (p, list, far) => list.every(o => Math.hypot(o.x - p.x, o.z - p.z) > far);
  function place(more = [], far = GIFT.far, strict = 0) {
    const ok = Paths.easy(), [hx, hz] = Here.HEART, out = l => l.filter(o => !o.gone), team = Game.fighters.filter(f => !f.gone && !f.out).map(f => f.body);
    for (let k = 0; k < (strict || 160); k++) {
      const near = !strict && k >= 110, a = any(0, TAU), d = Math.sqrt(rnd()) * Here.ROAM * 1.05, x = hx * .5 + Math.cos(a) * d, z = hz * .5 + Math.sin(a) * d, i = Paths.near(x, someFloor(x, z, rnd), z); if (i < 0 || !ok[i]) continue; const p = Paths.spot(i); if (Math.hypot(p.x - x, p.z - z) > 2 || !dry(p) || !sky(i)) continue;
      if (off(p, team, near ? 5 : far) && off(p, out(stars), 18) && off(p, out(Game.hidden), 3) && (!Horde.on || off(p, out(Goods.items), 2.5)) && more.every(([l, d]) => off(p, out(l), near ? 3 : d)) && (k > 90 || Here.ROADS.toRoad(p.x, p.z) < 9)) return p;
    } return null;
  }
  const burst = (x, y, z, n, col, v = 2.4) => { for (let i = 0; i < n; i++) { const a = any(0, TAU), b = any(-.6, 1), q = any(.3, 1) * v; Paint.speck(x, y, z, Math.cos(a) * q, b * q, Math.sin(a) * q, Array.isArray(col[0]) ? col[i % col.length] : col, any(.04, .10), any(.5, 1.1), 0, { g: -.2, d: 2, a: 1 }); } };
  function put(s) { const p = place([[MedKits.kits, 3]]); if (!p) { s.back = 2; return; } lay(s, p.x, p.y, p.z); if (Net.host) Net.star(s); }
  function lay(s, x, y, z) { s.put(x, y, z); burst(x, y + 1, z, 16, GOLD); Sound.play.star?.(x, z); if (!said.out) { said.out = true; Screen.say([['A gold star! ', '#FFD23F'], GIFT.each === 1 ? 'Find it for your own special power. You get it once a round.' : 'Find it, and you get your own special power.'], 3.6); } }
  function fizzle(s) { burst(s.x, s.y + 1, s.z, 10, GOLD); s.hide(GIFT.back + any(0, 5)); }
  function take(f, s) { if (Net.host) Net.star(s, f); grab(f, s); }
  function grab(f, s) { const { x, y, z } = s; s.hide(GIFT.back + any(0, 5)); burst(x, y + 1, z, 30, GUYS.map(g => Mold.lin(g.paint).slice()), 3.4); give(f); }
  function give(f, secs = GIFT.secs) {
    const you = Game.you, kind = kindOf(f), W = WORDS[kind]; if (!kind) return; f.gift = secs; f.had = (f.had || 0) + 1; f.gaveStar = Game.time; f.giftWait = 0; f.plan = any(.8, 2.2); f.sinks = 0; f.unseen = kind === 'ghost';
    if (f === you) { const k = Controls.kind, how = W[k] || ''; Sound.play.gift?.(); if (kind === 'ghost') Sound.play.vanish?.(); Screen.say([[W.got[0], '#FFD23F'], [W.got[1], how].filter(Boolean).join(' ')], 4.2); tips = 0; Controls.rumble(.4); }
    else { Sound.play.gift?.(f.body.x, f.body.z); if (kind === 'ghost') Sound.play.vanish?.(f.body.x, f.body.z); Screen.say([paintOf(f), W.other], 2.4); }
    Game.log?.('gift', f.name, kind);
  }
  function lose(f) {
    const mine = f === Game.you, seen = !f.unseen, up = f.flies || f.perch; f.gift = 0; f.unseen = false; if (!seen) Sound.play.appear?.(mine ? null : f.body.x, f.body.z); else if (mine) Sound.play.powerEnd();
    if (up && !f.net && !f.sinks) { f.sinks = .001; f.lands = false; f.goal = null; } if (mine && live && !f.out && !f.down) Screen.say([up ? 'Time’s up! Down you go.' : goneWord(kindOf(f))], 2);
  }
  function drop(f) { Object.assign(f, { gift: 0, unseen: false, veil: 0, flies: false, lands: false, sinks: 0, warp: 0, goal: null, lean: 0, bank: 0, rush: 0 }); f.person.share.veil.value.set(0, 0); f.person.cloak(false); for (const k in f.guns) f.guns[k].veil.x = 0; if (f === Game.you) Hands.veil = 0; else { f.shown = true; f.person.group.visible = true; } if (!f.perch && !f.net) f.body.on = false; hud(); }
  function clean(f) { Object.assign(f, blank()); f.person.share.veil.value.set(0, 0); f.person.cloak(false); if (f === Game.you) Hands.veil = 0; for (const k in f.guns) f.guns[k].veil.x = 0; }
  const blank = () => ({ gift: 0, had: 0, giftWait: 0, gaveStar: -9, unseen: false, veil: 0, spark: 0, stir: 0, shown: true, flies: false, perch: false, lands: false, sinks: 0, aloft: 0, warp: 0, to: null, goal: null, lookFor: 0, lean: 0, bank: 0, rush: 0, plan: 0, high: 0, stall: 0, hop: 0, hops: 1, sore: false, wasY: null, wasYaw: 0, climb: 0, check: 0 });
  const C = { x: 0, y: 0, z: 0 }, Q = { x: 0, y: 0, z: 0 };
  function closest(p, o, x, y, z) {
    const ax = p[o], ay = p[o + 1], az = p[o + 2], bx = p[o + 3] - ax, by = p[o + 4] - ay, bz = p[o + 5] - az, cx = p[o + 6] - ax, cy = p[o + 7] - ay, cz = p[o + 8] - az, px = x - ax, py = y - ay, pz = z - az, d1 = bx * px + by * py + bz * pz, d2 = cx * px + cy * py + cz * pz; let u = 0, v = 0;
    if (d1 > 0 || d2 > 0) {
      const bb = bx * bx + by * by + bz * bz, bc = bx * cx + by * cy + bz * cz, cc = cx * cx + cy * cy + cz * cz, d3 = d1 - bb, d4 = d2 - bc, d5 = d1 - bc, d6 = d2 - cc, vc = d1 * d4 - d3 * d2, vb = d5 * d2 - d1 * d6, va = d3 * d6 - d5 * d4;
      if (d3 >= 0 && d4 <= d3) u = 1; else if (vc <= 0 && d1 >= 0 && d3 <= 0) u = d1 / (d1 - d3); else if (d6 >= 0 && d5 <= d6) v = 1; else if (vb <= 0 && d2 >= 0 && d6 <= 0) v = d2 / (d2 - d6);
      else if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { v = (d4 - d3) / (d4 - d3 + d5 - d6); u = 1 - v; } else { const k = 1 / (va + vb + vc); u = vb * k; v = vc * k; }
    } C.x = ax + bx * u + cx * v; C.y = ay + by * u + cy * v; C.z = az + bz * u + cz * v;
  }
  function bump(b, balls) {
    let hit = false; for (const [h, r] of balls) {
      let x = b.x, y = b.y + h, z = b.z; Touch.near(x, y, z, r, (p, o) => { closest(p, o, x, y, z); const dx = x - C.x, dy = y - C.y, dz = z - C.z, d = Math.hypot(dx, dy, dz); if (!(d < r) || d < 1e-6) return; const k = (r - d) / d, nx = dx / d, ny = dy / d, nz = dz / d, v = b.vx * nx + b.vy * ny + b.vz * nz; x += dx * k; y += dy * k; z += dz * k; hit = true; if (v < 0) { b.vx -= v * nx; b.vy -= v * ny; b.vz -= v * nz; } });
      b.x = x; b.y = y - h; b.z = z;
    } return hit;
  }
  function camp(b, dt) { if (!Camp.on) return; const [x, z] = Camp.out(0, 0), R = 3.7, g = Camp.underfoot(x, z), dx = b.x - x, dy = Math.max(0, b.y - g), dz = b.z - z, d = Math.hypot(dx, dy, dz); if (d >= R || d < .01) return; const nx = dx / d, ny = dy / d, nz = dz / d, v = b.vx * nx + b.vy * ny + b.vz * nz, k = Math.min(R - d, 11 * dt); b.x += nx * k; b.y += ny * k; b.z += nz * k; if (v < 0) { b.vx -= v * nx; b.vy -= v * ny; b.vz -= v * nz; } }
  function edge(b) { Here.fence(b); if (Here.EDGE && b.y > 4) b.z = clamp(b.z, -Here.EDGE, Here.EDGE); }
  function glide(f, dt, tx, ty, tz, rate = 3.4) {
    const b = f.body, over = b.y - Math.max(Here.ground(b.x, b.z), Here.WATER, Here.LOFT ?? -99) - GIFT.fly.high; if (over > -1.5) ty = Math.min(ty, -clamp(over * 1.6, -2.4, 4)); b.vx = damp(b.vx, tx, rate, dt); b.vz = damp(b.vz, tz, rate, dt); b.vy = damp(b.vy, ty, rate * 1.3, dt); let hit = false;
    const n = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy, b.vz) * dt / .12)), h = dt / n; for (let i = 0; i < n; i++) { b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; if (bump(b, WHOLE)) hit = true; camp(b, h); edge(b); const g = Here.ground(b.x, b.z), low = g < Here.WATER - .5 ? Here.WATER + .10 : g; if (b.y < low) { b.y = low; if (b.vy < 0) b.vy = 0; } }
    b.on = false; b.crouch = damp(b.crouch, 0, 8, dt); b.lag = damp(b.lag, 0, 14, dt); b.wade = 0; return hit;
  }
  function below(b, far = .5) {
    const up = .8, h = Touch.ray(b.x, b.y + up, b.z, 0, -1, 0, up + far), y = h ? b.y + up - h.t : -99, f = Walk.floor(b.x, b.z, b.y + up, .2); if (f > b.y - far && (!h || Math.abs(f - y) < .4)) { const i = Paths.near(b.x, f, b.z); if (i >= 0) { const p = Paths.spot(i); if (Math.hypot(p.x - b.x, p.z - b.z) < .85 && Math.abs(p.y - f) < .6) { Q.x = b.x; Q.y = f; Q.z = b.z; const q = Walk.push(Q, .33, 1.72, .45) && Math.hypot(Q.x - b.x, Q.z - b.z) > .10; return { y: f, roof: false, x: q ? Q.x - b.x : 0, z: q ? Q.z - b.z : 0 }; } } }
    return h && h.ny > .42 && y > Here.WATER + .05 ? { y, roof: true, x: 0, z: 0 } : null;
  }
  function touch(f, u, dt) { const b = f.body; if (!u || b.y - u.y > .28) return false; const d = Math.hypot(u.x, u.z); if (!d) { land(f, u); return true; } const k = Math.min(1, 3 * dt / d); b.x += u.x * k; b.z += u.z * k; return false; }
  function nearest(b) {
    const { X, Y, Z, home } = Paths.all(), ok = Paths.easy(); let best = -1, bd = 1e9; for (let i = 0, n = Paths.count; i < n; i++) { if (!home[i] || Y[i] < Here.WATER - .3) continue; const up = Y[i] - b.y, d = (X[i] - b.x) ** 2 + (Z[i] - b.z) ** 2 + (up > .6 ? up * up * 9 : 0) + (ok[i] ? 0 : 9); if (d < bd && sky(i) && !Pits.at(X[i], Z[i], .5) && !Goods.inCamp(Paths.spot(i), 4)) { bd = d; best = i; } } return best < 0 ? null : Paths.spot(best);
  }
  function up(f) { const b = f.body, mine = f === Game.you; f.flies = true; f.perch = f.lands = false; f.aloft = 0; f.goal = null; b.on = false; b.vy = Math.max(b.vy, 5.6); Sound.play.whoosh?.(mine ? null : b.x, b.z); for (let i = 0; i < 18; i++) { const a = any(0, TAU), v = any(.8, 2.6); Paint.speck(b.x, b.y + .1, b.z, Math.cos(a) * v, any(0, .7), Math.sin(a) * v, i % 3 ? SKY : f.color, any(.10, .20), any(.5, .9), 0, { g: 0, d: 2.4, a: .5, bigger: 2 }); }
    if (mine) { f.pitch = Math.max(f.pitch, -.2); Controls.duck = false; if (Horde.on) Horde.struck(); if (tips++ < 2) Screen.say([{ keys: 'Space: up. C: down. T: land.', pad: 'A: up. B: down. RB: land.', touch: 'The arrows go up and down. Tap the wing to land.' }[Controls.kind]], 4); } }
  function land(f, u) {
    const b = f.body, mine = f === Game.you; b.fell = clamp(-b.vy, 1, 6); b.lag += clamp(b.y - u.y, -.3, .3) * -1; b.y = u.y; b.vy = 0; b.on = true; b.pace = 0; f.flies = f.lands = false; f.sinks = 0; f.perch = u.roof; f.check = .3; f.goal = null; Sound.play.land(mine ? null : b.x, b.z, .6); for (let i = 0; i < 8; i++) { const a = any(0, TAU); Paint.speck(b.x, b.y + .08, b.z, Math.cos(a) * 1.5, .25, Math.sin(a) * 1.5, [.9, .9, .85], any(.10, .18), .6, 0, { g: 0, d: 2.5, a: .35, bigger: 2 }); } if (f.brain) { f.brain.path = null; f.brain.state = 'roam'; }
  }
  function sink(f, dt, tx = 0, tz = 0) {
    const b = f.body; if (f.perch) { f.perch = false; f.flies = true; f.aloft = 1; } if (f.sinks < .01) f.hops = 1; f.sinks += dt; if (!f.goal || !f.brain && (f.lookFor -= dt) < 0) { f.lookFor = .4; f.goal = nearest(b); } const g = f.goal || f.home || { x: b.x, y: Here.ground(b.x, b.z), z: b.z }, dx = g.x - b.x, dz = g.z - b.z, d = Math.hypot(dx, dz) || 1, u = below(b), far = d > .9 && u?.roof, steer = .5 * (1 - clamp(f.sinks / 3));
    if (u && !u.roof && b.vy < .6 && f.aloft > .5 && touch(f, u, dt)) return; const pull = clamp(d / 1.5) * lerp(2.5, 7.5, clamp(f.sinks / 2)); f.hop = Math.max(0, f.hop - dt); const hit = glide(f, dt, tx * steer + dx / d * pull, f.hop > 0 ? 3.4 : far ? .8 : d > 3 && f.sinks > 1.2 ? -2 : -5, tz * steer + dz / d * pull);
    f.stall = hit && d > .35 && f.sinks > .8 && d - Math.hypot(g.x - b.x, g.z - b.z) < pull * dt * .25 ? f.stall + dt : Math.max(0, f.stall - dt * 2); if (f.stall > .30) { f.stall = 0; f.hop = .45 * ++f.hops; }
    if (f.sinks > PATIENCE) { burst(b.x, b.y + 1, b.z, 12, SKY); b.put(g.x, g.y, g.z); land(f, { y: g.y, roof: false }); }
  }
  function roof(f, dt, wx, wz, duck) {
    const b = f.body, was = [b.x, b.z]; b.crouch = damp(b.crouch, duck ? 1 : 0, 12, dt); const v = 4.3 * lerp(1, .52, b.crouch), k = 1 - Math.exp(-13 * dt); b.vx += (wx * v - b.vx) * k; b.vz += (wz * v - b.vz) * k; b.vy = 0;
    const n = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vz) * dt / .08)), h = dt / n, y0 = b.y; for (let i = 0; i < n; i++) { b.x += b.vx * h; b.z += b.vz * h; bump(b, UPPER); b.y = y0; edge(b); }
    const t = Touch.ray(b.x, b.y + .9, b.z, 0, -1, 0, 1.55), d = Math.hypot(b.x - was[0], b.z - was[1]); if (!t || t.ny < .35) { f.perch = false; f.flies = f.lands = true; f.aloft = 1; b.on = false; return; }
    const y = b.y + .9 - t.t; b.lag = damp(b.lag + clamp(y - b.y, -.4, .4), 0, 14, dt); b.y = y; b.vy = 0; b.on = true; b.walked += d; if ((b.pace = (b.pace || 0) + d) > 1.5) { b.pace = 0; Sound.play.step('wood', f === Game.you ? null : b.x, b.z, .7); }
    if ((f.check -= dt) < 0) { f.check = .25; const u = below(b); if (u && !u.roof && !u.x && !u.z && Math.abs(u.y - b.y) < .3) { f.perch = false; b.y = u.y; } }
  }
  function moves(f, dt, c, frozen) {
    if (f.warp > 0) return 1; const b = f.body, s = Math.sin(f.yaw), o = Math.cos(f.yaw), x = frozen ? 0 : c.x, z = frozen ? 0 : c.z, V = GIFT.fly.speed, wx = s * z - o * x, wz = o * z + s * x; if (c.jump && !frozen && can(f, 'fly') && !f.flies && (!b.on || f.perch)) up(f); if (!f.flies && !f.perch) return 0;
    if (f.down && !f.sinks) { f.sinks = .001; f.goal = null; } if (c.fire && !frozen && f.flies && !(said.fire > Game.time - 4)) { said.fire = Game.time; Screen.say(['No shooting while you fly. Land first!'], 1.8); } if (f.sinks) { sink(f, dt, wx * V, wz * V); return 1; } if (f.perch) { roof(f, dt, wx, wz, c.duck && !frozen); return f.perch ? 2 : 1; }
    Controls.duck = false; f.aloft += dt; const cp = Math.cos(f.pitch), sp = Math.sin(f.pitch), rise = frozen ? 0 : (c.up ? 1 : 0) - (c.down ? 1 : 0); let ty = z * sp * V + rise * GIFT.fly.climb + Math.sin(Game.time * 1.7) * .10, k = 1;
    if (f.lands) { if (rise > 0 && f.aloft > .8) f.lands = false; else { ty = -GIFT.fly.fall; k = .5; } } if (f.aloft < .35) ty = Math.max(ty, 4.6); glide(f, dt, (s * z * cp - o * x) * V * k, ty, (o * z * cp + s * x) * V * k);
    if (f.aloft > .6 && (f.lands || rise < 0 || z > .3 && f.pitch < -.30)) touch(f, below(b), dt); return 1;
  }
  function elsewhere(f) {
    const ok = Paths.easy(), b = f.body, them = foes(f).map(o => o.body); for (let k = 0; k < 300; k++) { const i = Math.floor(rnd() * Paths.count); if (!ok[i] || Here.DECKS && can(f, 'fly') && !sky(i)) continue; const p = Paths.spot(i); if (Math.hypot(p.x - b.x, p.z - b.z) < GIFT.hole.far || !dry(p) || !off(p, them, k < 200 ? 9 : 5) || Math.hypot(p.x - Here.HEART[0], p.z - Here.HEART[1]) > Here.ROAM * 1.5) continue; p.yaw = open(p); return p; } return null;
  }
  function open(p) { const to = Math.atan2(Here.MIDDLE[0] - p.x, Here.MIDDLE[1] - p.z); let best = to, most = -1; for (let i = 0; i < 24; i++) { const a = to + i / 24 * TAU, see = y => { const h = Touch.ray(p.x, p.y + y, p.z, Math.sin(a), 0, Math.cos(a), 18); return h ? h.t : 18; }, far = Math.min(see(1.5), see(1.65)), s = far + (far > 3 ? 5 * Math.cos(a - to) : 0); if (s > most) { most = s; best = a; } } return best; }
  function warp(f, from, to) {
    f.warp = .001; f.to = to; f.safe = Math.max(f.safe, LONG + .5); f.goal = null; tear(from[0], from[1], from[2], 0, .78); tear(to.x - Math.sin(to.yaw) * .5, to.y + 1.15, to.z - Math.cos(to.yaw) * .5, HALF - .26, 1.25); const mine = f === Game.you; Sound.play.hole?.(mine ? null : from[0], from[2]); if (!mine) Sound.play.hole?.(to.x, to.z); else { Controls.rumble(.5); Controls.duck = false; }
    for (let i = 0; i < 26; i++) { const a = any(0, TAU), r = any(.8, 1.7), x = Math.cos(a) * r, y = Math.sin(a) * r, s = Math.sin(f.yaw), o = Math.cos(f.yaw); Paint.speck(from[0] - o * x, from[1] + y, from[2] + s * x, o * x * 2.2, -y * 2.2, -s * x * 2.2, i % 3 ? SPACE.map(v => v * 1.4) : [2, 2, 2], any(.03, .07), any(.3, .5), 0, { g: 0, d: .4, a: 1 }); }
  }
  function go(f) {
    const to = elsewhere(f), b = f.body; if (!to) return false; const at = [b.x + Math.sin(f.yaw) * 1.15, b.y + 1.15, b.z + Math.cos(f.yaw) * 1.15]; f.giftWait = LONG + GIFT.hole.again; warp(f, at, to); if (Net.on) Net.hole(f, at, to); if (f === Game.you && Horde.on) Horde.struck?.(); return true;
  }
  function through(f, dt) {
    const was = f.warp, b = f.body; f.warp += dt; if (!f.net) {
      if (f.warp < HALF) { const k = 2.2 * dt, s = Math.sin(f.yaw), o = Math.cos(f.yaw); if (!Touch.ray(b.x, b.y + 1, b.z, s, 0, o, .55)) { b.x += s * k; b.z += o * k; } b.vx = b.vz = 0; }
      if (was < HALF && f.warp >= HALF) { b.put(f.to.x, f.to.y, f.to.z); b.crouch = 0; f.yaw = f.to.yaw; f.pitch = 0; f.perch = f.flies = false; if (f.brain) { f.brain.path = null; f.brain.state = 'roam'; f.brain.sees = false; f.brain.notice = 0; f.brain.lost = 9; } }
    } if (was < OUT && f.warp >= OUT) { const q = f.to; burst(q.x, q.y + 1.1, q.z, 20, [SPACE.map(v => v * 1.5), [2, 2, 2]], 2.8); } if (f.warp >= LONG) f.warp = 0;
  }
  const DEEP =  `
    vec3 space(vec2 p, float t, float rush) {
      float r = length(p), w = 1.5 * exp(-r * 1.3) + t * .25; vec2 s = vec2(p.x * cos(w) - p.y * sin(w), p.x * sin(w) + p.y * cos(w));
      float n = soft(s * 2.3 + 5.) * .55 + soft(s * 5.1 + 9. - t * .12) * .30 + soft(s * 11.3) * .15, arm = .5 + .5 * sin(2. * atan(s.y, s.x) + 4. * log(r + .08));
      vec3 c = vec3(.004, .007, .030) + vec3(.02, .13, .80) * smoothstep(.40, .88, n) * (.25 + .75 * arm) + vec3(.55, .10, .95) * pow(n, 3.) * arm * 1.25 + vec3(.75, .95, 1.5) * exp(-r * 6.5) * .9;
      for (int i = 0; i < 3; i++) {
        float k = float(i), N = 34. + 22. * k, tail = mix(1., .22, clamp(rush * 1.6, 0., 1.)); vec2 g = vec2((atan(p.y, p.x) + w * .7) / 6.28318 * N, log(r + .012) * N / 6.28318 * tail - t * (.35 + rush * (9. + 3. * k)) * tail), id = floor(g), f = fract(g) - .5;
        float h = h2(vec2(mod(id.x, N), id.y) + k * 31.7), d = length(f - (vec2(fract(h * 91.7), fract(h * 57.3)) - .5) * .44);
        c += step(.66, h) * smoothstep(.03, .32, r) * mix(vec3(1.5, 1.75, 2.3), vec3(2.3, 1.7, 1.1), fract(h * 33.1)) * (smoothstep(.13, .03, d) * 1.5 + .16 * smoothstep(.28, 0., d));
      }
      return c;
    }
    float torn(vec2 p, float seed, float t) {
      vec2 u = p / max(length(p), 1e-4); float e = .80 + .26 * soft(u * 2.1 + seed) + .14 * soft(u * 5.3 + seed * 2.7 + t * .35), a = atan(p.x, p.y);
      for (int i = 0; i < 7; i++) { float f = float(i), at = f * .8976 + .5 * sin(f * 2.3 + seed * 5.), w = .12 + .05 * sin(f * 4.1 + seed), d = abs(mod(a - at + 3.14159, 6.28318) - 3.14159); e += (.30 + .20 * sin(f * 3.3 + seed * 3.)) * pow(max(0., 1. - d / w), 1.7); }
      return e;
    }`;
  class Hole {
    constructor() {
      this.m = Look.make( `
        uniform vec3 at; uniform float size; varying vec2 q; varying vec2 slant; varying vec3 vP;
        void main() { vec3 f = cameraPosition - at; f.y = 0.; f /= max(length(f), .001); vec3 r = vec3(f.z, 0., -f.x); q = position.xy; vP = at + (r * position.x + vec3(0., position.y, 0.)) * size; vec3 v = normalize(vP - cameraPosition); slant = vec2(dot(v, r), v.y); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`, DEEP +  `
        varying vec2 q, slant; uniform float grow, seed;
        void main() {
          // first a slit, then it is pulled open
          vec2 p = q / vec2(.40 * mix(.05, 1., smoothstep(.15, .7, grow)), .58 * smoothstep(0., .4, grow) + .001); float e = length(p) / torn(p, seed, time), inside = smoothstep(1., .96, e), rim = exp(-abs(e - 1.) * 20.), glow = exp(-max(0., e - 1.) * 3.6) * smoothstep(1., .6, max(abs(q.x), abs(q.y)));
          vec3 c = space(p * .85 + slant * .5, time, .2) * inside + vec3(.50, .85, 1.5) * rim * 2.6 + vec3(.10, .35, 1.3) * glow * (1. - inside); float a = clamp(max(inside, rim * 1.5 + glow * .5), 0., 1.) * smoothstep(0., .08, grow); if (a < .005) discard; gl_FragColor = vec4(show(c), a);
        }`, { transparent: true, depthWrite: false, side: THREE.DoubleSide, extra: { at: { value: V3() }, size: { value: 2 }, grow: { value: 0 }, seed: { value: 0 } } });
      this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.m); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; this.mesh.renderOrder = 4; this.mesh.visible = false; scene.add(this.mesh); this.t = -1; this.grow = 0;
    }
    set(x, y, z, late, long) { this.x = x; this.y = y; this.z = z; this.t = 0; this.late = late; this.long = long; this.m.uniforms.at.value.set(x, y, z); this.m.uniforms.seed.value = any(0, 9); }
    shut() { this.t = -1; this.grow = 0; this.mesh.visible = false; }
    tick(dt) { if (this.t < 0) return; this.t += dt; const t = this.t - this.late, k = this.grow = t < 0 ? 0 : smooth(0, .30, t) * smooth(this.long, this.long - .28, t); this.m.uniforms.grow.value = k; this.mesh.visible = k > .002; if (t > this.long) this.shut(); }
  }
  function tear(x, y, z, late, long) { const h = holes.find(h => h.t < 0) || holes.reduce((a, b) => b.t > a.t ? b : a); h.set(x, y, z, late, long); }
  let quad, eye, mat; const flat = new THREE.Scene(), calmer = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function screen() {
    if (mat) return; mat = Look.make( `varying vec2 q; varying vec3 vP; void main() { q = position.xy; vP = vec3(0.); gl_Position = vec4(position.xy, 0., 1.); }`, DEEP +  `
      varying vec2 q; uniform float outer, inner, aspect, seed, rush;
      void main() {
        vec2 p = q * vec2(aspect, 1.); float r = length(p), e0 = r / (outer * torn(p, seed, time) + .0001), e1 = r / (inner * torn(p, seed + 3., time) + .0001), some = step(.001, inner), here = smoothstep(1., .985, e0) * mix(1., smoothstep(1., 1.015, e1), some), rim = exp(-abs(e0 - 1.) * 14.) + some * exp(-abs(e1 - 1.) * 14.);
        gl_FragColor = vec4(show(space(p * .8, time, rush) * here + vec3(.50, .85, 1.5) * rim * 2.4), clamp(max(here, rim * 1.3), 0., 1.));
      }`, { transparent: true, depthTest: false, depthWrite: false, extra: { outer: { value: 0 }, inner: { value: 0 }, aspect: { value: 1 }, seed: { value: 1 }, rush: { value: calmer ? .1 : .5 } } }); quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false; flat.add(quad); eye = new THREE.Camera();
  }
  function draw(R) { const f = Game.you, t = f ? f.warp : 0; if (!(t > 0)) return; screen(); const u = mat.uniforms, far = Math.hypot(Game.cam.aspect, 1) * 1.45; u.aspect.value = Game.cam.aspect; u.outer.value = t < .08 ? 0 : .10 + far * clamp((t - .08) / (HALF - .14)) ** 2.4; u.inner.value = t < HALF + .03 ? 0 : far * clamp((t - HALF - .03) / (LONG - HALF - .05)) ** 1.9; R.render(flat, eye); }
  function warm(R) {
    screen(); R.compile(flat, eye);
    for (const f of Game.fighters) if (kindOf(f) === 'ghost') { const P = f.person, g = P.group, home = g.parent, tmp = new THREE.Scene(); P.cloak(true); tmp.add(g); R.compile(tmp, Game.cam); home?.add(g); P.cloak(false); }
  }
  function press() {
    const f = Game.you; if (!live || !f || Game.state !== 'play' || Game.soft || f.out || f.down || f.net || Game.zapped.some(q => q.f === f)) return false; if (f.warp > 0 || f.sinks) return true; if (f.flies) { if (f.aloft > .4) f.lands = !f.lands; return true; }
    if (f.perch || can(f, 'fly')) { if (!can(f, 'fly')) return true; up(f); return true; } if (!can(f, 'hole')) return false; if (f.giftWait > 0) return true; if (!go(f)) Sound.play.dry(); return true;
  }
  function forBrain(br) { const f = br.me, b = f.body; if (!live || f.gift > 4 || !may(f)) return null; let best = null, bd = (20 + br.lv.see * .5) * Here.ROAM / 40; for (const s of stars) { const c = s.claimed; if (s.gone || s.born < 4 || c && c !== br && c.me.brain === c && c.state === 'fetch') continue; const d = Math.hypot(s.x - b.x, s.z - b.z); if (d < bd) { bd = d; best = s; } } return best && rnd() < br.lv.star ? best : null; }
  function mind(f, dt) {
    if (!(f.gift > 0) || f.out || f.down) return; f.plan -= dt; const sore = f.flinch > .7, hurt = sore && !f.sore && rnd() < f.brain.lv.star; f.sore = sore; if (can(f, 'hole')) { if (f.giftWait <= 0 && !f.warp && (f.plan < 0 || hurt)) { f.plan = any(6, 11); go(f); } }
    else if (can(f, 'fly') && !f.flies && f.gift > 3 && (f.plan < 0 || hurt) && (!Here.DECKS || sky(Paths.near(f.body.x, f.body.y, f.body.z)))) { const to = elsewhere(f); f.plan = any(6, 12); if (!to) return; up(f); f.goal = to; f.high = any(5, 8.5); f.stall = 0; }
  }
  function auto(f, dt) {
    const b = f.body; f.aloft += dt; if (f.sinks) return sink(f, dt); const g = f.goal; if (!g) { f.sinks = .001; return; } const dx = g.x - b.x, dz = g.z - b.z, d = Math.hypot(dx, dz) || 1, V = GIFT.fly.speed * .84, go = clamp(f.aloft - .3), high = Math.max(Here.ground(b.x, b.z), Here.WATER, Here.LOFT ?? -99, g.y) + f.high, x0 = b.x, z0 = b.z;
    f.yaw = turn(0, f.yaw + clamp(turn(f.yaw, Math.atan2(dx, dz)), -3.2 * dt, 3.2 * dt)); f.pitch = damp(f.pitch, d < 6 ? -.4 : 0, 4, dt); const hit = glide(f, dt, dx / d * V * go, clamp((high - b.y) * 1.6, -3, 5.5), dz / d * V * go); f.stall = hit && Math.hypot(b.x - x0, b.z - z0) < V * .35 * dt ? f.stall + dt : Math.max(0, f.stall - dt); if (f.stall > .3) { f.stall = 0; f.high = Math.min(f.high + 2.5, GIFT.fly.high - .5); }
    if (d < 2.2 || f.aloft > 14) f.sinks = .001;
  }
  function carries(f, dt, playing) { if (f === Game.you && !Game.robot && !f.out) return f.warp > 0 && f.warp < HALF; if (f.warp > 0) return true; if (!f.flies && !f.perch) { if (f.brain && playing) mind(f, dt); return f.warp > 0; } if (f.brain || f.out) { if (f.out && !f.sinks) { f.sinks = .001; f.goal = null; } auto(f, dt); f.see(); return true; } return false; }
  function begin(many = 1, theirs = false) { over(); if (!GIFT.on) return; Here.ROADS.toRoad(0, 0); Paths.easy(); live = true; guest = theirs; want = Math.min(stars.length, Horde.on ? GIFT.out.horde[many] : GIFT.out.match); said = {}; humIn = 1; for (let i = 0; i < want; i++) stars[i].back = GIFT.first + i * 4; }
  function calm() { live = false; for (const s of stars) if (!s.gone) { burst(s.x, s.y + 1, s.z, 10, GOLD); s.hide(0); } for (const f of Game.fighters) if (!f.net) lose(f); }
  function again() { if (!GIFT.on) return; live = true; humIn = 1; for (let i = 0; i < want; i++) if (stars[i].gone) stars[i].back = 14 + i * 4; }
  function over() { live = false; for (const s of stars) s.hide(0); for (const h of holes) h.shut(); for (const f of Game.fighters) clean(f); hud(); }
  function step(dt) {
    const G = Game, you = G.you, t = G.time, eye = G.cam.position, play = G.state === 'play'; if (live && (G.state === 'over' || Horde.on && Horde.calm)) calm(); let near = 1e9, hum = null;
    const mine = live && play && !guest, free = mine ? takers() : 99; let lying = stars.filter(s => !s.gone).length;
    for (const s of stars) {
      if (s.gone) { if (mine && s.i < want && (s.back -= dt) < 0 && lying < free) { put(s); if (!s.gone) lying++; } continue; }
      if (mine && lying > free && s.born > .6) { fizzle(s); lying--; if (Net.host) Net.star(s, null, true); continue; }
      s.tick(dt, eye, t); const d = Math.hypot(s.x - eye.x, s.z - eye.z); if (d < near) { near = d; hum = s; }
      const at = f => !s.gone && !f.out && !f.gone && !f.down && !(f.warp > 0) && Math.hypot(s.x - f.body.x, s.z - f.body.z) < 1.25 && Math.abs(s.y - f.body.y) < 1.7;
      if (mine && s.born > .3) for (const f of G.fighters) if (at(f) && may(f)) take(f, s);
      if (live && play && you && !s.gone && !may(you) && !(you.gift > 0) && at(you) && !(said.had > t - 8)) { said.had = t; Screen.say([['You have had your power this round. ', '#FFD23F'], 'This star is for somebody else.'], 2.6); }
    }
    if (hum && near < 15 && (humIn -= dt) < 0) { humIn = 1.9; Sound.play.hum(hum.x, hum.z); } for (const h of holes) h.tick(dt);
    for (const f of G.fighters) { if (f.gone) continue; if (f.warp > 0) through(f, dt); if (play && f.gift > 0) { const was = f.gift; f.gift = Math.max(f.net ? .01 : 0, f.gift - dt); f.giftWait = Math.max(0, f.giftWait - dt); if (f === you) for (const n of [3, 2, 1]) if (was > n && f.gift <= n) Sound.play.tick?.(); if (f.gift <= 0 || f.out) lose(f); } body(f, dt, you); } hud();
  }
  function body(f, dt, you) {
    const b = f.body, P = f.person; if (dt > 0) { f.climb = damp(f.climb, clamp((b.y - (f.wasY ?? b.y)) / dt, -9, 9), 10, dt); f.wasY = b.y; } const s = Math.sin(f.yaw), o = Math.cos(f.yaw), vf = b.vx * s + b.vz * o, vl = b.vx * o - b.vz * s, all = Math.hypot(b.vx, b.vz, f.climb), spin = dt > 0 ? turn(f.wasYaw, f.yaw) / dt : 0; f.wasYaw = f.yaw;
    f.rush = damp(f.rush, f.flies ? smooth(2, 7, all) : 0, 6, dt); f.lean = damp(f.lean, f.flies ? clamp(Math.atan2(Math.max(0, vf), Math.max(.01, f.climb * .8)) * f.rush, 0, 1.28) : 0, 6, dt); f.bank = damp(f.bank, f.flies ? clamp(-spin * .16 - vl * .045, -.5, .5) : 0, 5, dt); if (f.lean < .001) f.lean = 0;
    if (f.flies && all > 3.5 && rnd() < dt * 34) Paint.speck(b.x + any(-.2, .2), b.y + .7 + any(-.3, .3), b.z + any(-.2, .2), b.vx * .15, any(-.4, .1), b.vz * .15, rnd() < .5 ? f.color : SKY, any(.05, .11), any(.5, .9), 0, { g: 0, d: 1.4, a: .8 });
    const friend = f === you || Horde.on || f === Game.watching, to = f.unseen ? 1 - .5 * clamp(f.flinch * 1.5) : 0; f.veil = Math.abs(f.veil - to) < .004 ? to : damp(f.veil, to, f.veil < to ? 6 : 11, dt); P.share.veil.value.set(f.veil, friend ? 1 : 0); if (f === you) { Hands.veil = f.veil; P.cloak(false); return; }
    const glass = !friend && f.veil > Look.GLASS_AT; P.cloak(glass); if (glass) { f.spark = Math.max(f.flinch > .02 ? clamp(f.flinch * 1.5) : 0, f.spark - dt / GIFT.glass.spark, 0); f.stir = damp(f.stir, clamp(Math.max(Math.hypot(b.vx, b.vz, f.climb) / 5, f.lastShot < .45 ? 1 : 0)), 5, dt); P.glassy.uniforms.how.value.set(f.spark, f.stir, 0, 0); } else f.spark = f.stir = 0;
    const show = !(f.warp > IN && f.warp < OUT) && !(glass && !inSight(f)); if (show !== f.shown) { f.shown = show; P.group.visible = show; } if (P.gun) { P.gun.veil.x = f.veil; P.gun.veil.y = friend ? 1 : 0; }
  }
  const sight = new THREE.Frustum(), ball = new THREE.Sphere(V3(), 2), M4 = new THREE.Matrix4();
  function inSight(f) { const c = Game.cam; f.middle(ball.center); if (ball.center.distanceTo(c.position) > GIFT.glass.far) return false; sight.setFromProjectionMatrix(M4.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); return sight.intersectsSphere(ball); }
  const dark = f => f.warp > IN && f.warp < OUT ? 0 : f.veil > .01 ? lerp(1, f === Game.you || Horde.on ? .35 : GIFT.glass.shadow, f.veil) : 1;
  const ICON = { hole: 'M11.500 12a1 1 0 0 1 2 0a3 3 0 0 1-6 0a5 5 0 0 1 10 0a7 7 0 0 1-14 0a9 9 0 0 1 9-9', fly: 'M2.500 9.500C7 10.500 9.500 8 12 4.500c.700 3.500 3.500 5 9.500 4.500-1.500 1.600-2.700 2.300-4.200 2.700 1 .300 1.900.300 3 .100-1.400 1.700-3 2.500-4.800 2.700.700.400 1.400.600 2.300.600-2.300 2.400-6 2.900-9 1.400C6 15 4 12.500 2.500 9.500zM8 16.500 5.500 20.500', ghost: 'M3 12c2.500-4.300 5.500-6.500 9-6.500s6.500 2.200 9 6.500c-2.500 4.300-5.500 6.500-9 6.500S5.500 16.300 3 12zM9.300 12a2.700 2.700 0 1 0 5.400 0a2.700 2.700 0 0 0-5.400 0M4.500 19.500l15-15' }; let was = '', wide = -1;
  function hud() {
    const f = Game.you, el = Screen.$('gift'); if (!el) return; const has = !!f && f.gift > 0 && !f.out && ['play', 'pause', 'over'].includes(Game.state), kind = has ? kindOf(f) : '', k = Controls.kind, key = kind && kind !== 'ghost' ? { keys: 'T', pad: 'RB' }[k] || '' : '', now = has ? kind + key + (f.flies ? 'up' : '') : '';
    if (now !== was) { was = now; el.hidden = !has; document.body.classList.toggle('gifted', has); const b = Screen.$('tgift'); b.hidden = !has || kind === 'ghost'; if (has) { el.style.setProperty('--c', mixHex(f.guy.paint, '#ffffff', .22)); el.querySelector('path').setAttribute('d', ICON[kind]); el.querySelector('span').textContent = f.flies ? 'Land' : WORDS[kind].name; const q = el.querySelector('kbd'); q.textContent = key; q.hidden = !key; b.querySelector('path').setAttribute('d', ICON[kind]); b.setAttribute('aria-label', kind === 'hole' ? 'Open a hole in space' : f.flies ? 'Land' : 'Fly'); b.classList.toggle('down', kind === 'fly' && f.flies); } }
    document.body.classList.toggle('unseen', has && kind === 'ghost'); document.body.classList.toggle('flying', !!f && f.flies); if (!has) return; const w = Math.round(clamp(f.gift / GIFT.secs) * 1000) / 10; if (w !== wide) { wide = w; el.querySelector('b').style.width = w + '%'; } el.classList.toggle('late', f.gift < 5);
  }
  const pings = list => { const out = stars.filter(s => !s.gone); return out.length ? [...list, ...out.map(s => ({ x: s.x, y: s.y, z: s.z, t: 3, hex: '#FFD23F', star: true }))] : list; };
  const hides = f => !!f && (f.unseen || f.flies || f.perch || f.warp > 0);
  const lights = () => [...stars.filter(s => !s.gone).map(s => ({ x: s.x, y: s.y + 1, z: s.z, r: 5, col: [2.6, 2.0, .8], k: smooth(0, .5, s.born) })), ...holes.filter(h => h.grow > .01).map(h => ({ x: h.x, y: h.y, z: h.z, r: 7.5, col: [1.1, 2.6, 6.5], k: h.grow }))];
  const about = f => Math.ceil(Math.max(0, f.gift) * 10) * 8 + (f.flies ? 1 : 0) + (f.perch ? 2 : 0) + (f.sinks ? 4 : 0);
  function heed(f, n = 0) {
    const left = (n >> 3) / 10, up = !!(n & 1), b = f.body; if (up && !f.flies) Sound.play.whoosh?.(b.x, b.z); if (!up && f.flies) Sound.play.land(b.x, b.z, .6); f.flies = up; f.perch = !!(n & 2); if (left <= 0 && Game.time - f.gaveStar < 1.2) return;
    if (left > 0) { f.gift = left; f.had ||= 1; f.unseen = kindOf(f) === 'ghost'; } else if (f.gift > 0) lose(f);
  }
  const told = (i, x, y, z) => { if (live && stars[i]) lay(stars[i], x, y, z); }, got = (i, slot) => { if (!live || !stars[i]) return; if (Game.fighters[slot]) grab(Game.fighters[slot], stars[i]); else if (!stars[i].gone) fizzle(stars[i]); };
  function build(S) { if (stars.length) return; scene = S; const shape = starShape(), gold = Look.toy({ rim: .55, rimCol: [1.3, 1.1, .6], glow: .42 }), bead = GUYS.map(g => { const m = new Mold(); m.add(SHAPE.ball(.045, 16, 12), null, mixHex(g.paint, '#ffffff', .15), { gloss: .6 }); return { shape: m.geometry(), look: Look.toy({ rim: .5, rimCol: [1, 1, 1], glow: 1.5 }) }; }); for (let i = 0; i < Math.max(GIFT.out.match, ...GIFT.out.horde); i++) stars.push(new Star(i, shape, gold, bead)); for (let i = 0; i < 6; i++) holes.push(new Hole()); }
  return { build, warm, begin, again, over, step, draw, press, moves, carries, forBrain, give, lose, drop, clean, blank, may, pings, hides, dark, lights, about, heed, told, got, warp, up, land, below, nearest, elsewhere, place, glide, lay, nearTri: (p, o, x, y, z) => { closest(p, o, x, y, z); return Math.hypot(x - C.x, y - C.y, z - C.z); }, WORDS, LONG, HALF, get live() { return live; }, get stars() { return stars; }, get holes() { return holes; }, get wind() { const f = Game.you; return f && f.flies ? .25 + .75 * f.rush : 0; }, get tilt() { const f = Game.you; return f && !calmer ? f.bank * -.34 : 0; }, get fast() { const f = Game.you; return f ? f.rush : 0; }, calmer, set seed(n) { rnd = seeded(n); } };
})();
