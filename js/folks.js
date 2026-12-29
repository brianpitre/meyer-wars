const Folks = (() => {
  const { B, handRest } = Bones;
  const ROUND = s => [s * (.0125 - .036), 0, .030];
  const THINGS = {
    cup: { shape: 'cup', build(add, s) {
      const [x, , z] = ROUND(s), at = (y, o) => place(x, y, z, o); add(SHAPE.cyl(.0365, .0295, .118, 26), at(.008), (X, Y, Z, i) => '#F7F3E6'); add(SHAPE.cyl(.0366, .0345, .030, 26), at(.010), '#F2C53D'); add(SHAPE.cyl(.0372, .0384, .008, 26), at(.070), '#FFFFFF', .5); add(SHAPE.cyl(.031, .0365, .006, 26), at(.0765), '#F4F4F0', .5);
      add(SHAPE.hose([[x, .070, z], [x + .004, .108, z + .003], [x + .013, .121, z + .008], [x + .030, .127, z + .014]], .0033, { rings: 14, sides: 8 }), null, '#F08A3C', .4);
    } },
    mug: { shape: 'cup', build(add, s) {
      const [x, , z] = ROUND(s), at = (y, o) => place(x, y, z, o), a = 2.18, c = Math.cos(a) * s, e = Math.sin(a), rim = (r, y) => [x + c * r, y, z + e * r]; add(SHAPE.spin([[0, -.046], [.031, -.046], [.0350, -.0425], [.0352, .040], [.0368, .0455], [.0345, .0465], [.0325, .040], [.0320, -.034], [0, -.036]], 30), at(.004), (X, Y) => Y > .0465 ? '#F4F1E6' : '#2C4E74', .55); add(SHAPE.cyl(.0322, .0322, .002, 24), at(.032), '#4A2C18', .6);
      add(SHAPE.hose([rim(.034, .032), rim(.050, .035), rim(.061, .022), rim(.062, .000), rim(.054, -.019), rim(.034, -.026)], .0042, { rings: 20, sides: 8 }), null, '#F4F1E6', .55);
    } },
    bottle: { shape: 'cup', build(add, s) {
      const [x, , z] = ROUND(s), at = (y, o) => place(x, y, z, o); add(SHAPE.spin([[0, -.092], [.030, -.092], [.0350, -.086], [.0352, -.030], [.0338, -.020], [.0338, .022], [.0352, .032], [.0352, .066], [.030, .080], [.024, .086], [0, .086]], 26), at(0), (X, Y) => Y > .034 && Y < .042 || Y < -.034 && Y > -.042 ? '#FFFFFF' : '#2FA7A0', .5); add(SHAPE.cyl(.0255, .0265, .018, 24), at(.094), '#F08A3C', .4); add(SHAPE.cyl(.0072, .0105, .017, 14), at(.110), '#F4F4F0', .4);
    } },
    phone: { shape: 'tray', build(add, s) {
      const X = -s * .0292, y0 = .007, z0 = .020, on = -s * .0046; add(SHAPE.box(.0085, .0745, .150, .004), place(X, y0, z0), '#7A62C4', .4); add(SHAPE.box(.0012, .0675, .142, .0005), place(X + on, y0, z0), '#10131B', .9);
      for (const [y, z, h, l, c] of [[0, .050, .060, .026, '#F2C53D'], [-.016, .016, .027, .030, '#4FB7E8'], [.016, .016, .027, .030, '#F08A3C'], [0, -.022, .060, .030, '#F4F1E6'], [0, -.049, .060, .010, '#58C07A']]) add(SHAPE.box(.0008, h, l, .0003), place(X + on * 1.16, y0 + y, z0 + z), c, .7); add(SHAPE.cyl(.0062, .0062, .0014, 14), place(X - on * 1.05, y0 + .022, z0 + .060, { rz: Math.PI / 2 }), '#1C1F27', .8);
    } },
    book: { shape: 'tray', build(add, s) {
      const up = -s, tilt = .13; for (const k of [-1, 1]) { const m = place(up * .0305, 0, .030, { rz: up * k * tilt }); add(SHAPE.box(.0032, .152, .216, .001), m.clone().multiply(place(0, k * .077, 0)), '#3E6E5B', .25);
        add(SHAPE.drape((u, v) => { const y = u * .146, h = .0022 + .0125 * Math.sin(Math.min(1, u * 1.35) * Math.PI) ** .7 * (1 - u * .35) + .004 * (1 - u); return [up * h, k * y, (v - .5) * .204]; }, Array.from({ length: 13 }, (_, i) => i / 12), [0, .5, 1]), m, '#FBF6E8', .1, true);
        for (const v of [-1, 1]) add(SHAPE.drape((u, t) => { const y = u * .146, h = .0022 + .0125 * Math.sin(Math.min(1, u * 1.35) * Math.PI) ** .7 * (1 - u * .35) + .004 * (1 - u); return [up * h * t, k * y, v * .102]; }, Array.from({ length: 13 }, (_, i) => i / 12), [0, 1]), m, '#E9E0C8', .1, true);
        const r = seeded(k > 0 ? 5 : 9); for (let i = 0; i < 13; i++) { const long = i === 12 ? .05 : r.in(.094, .108), z = .084 - i * .0138; for (let j = 0; j < 3; j++) { const u = (.016 + (j + .5) * long / 3) / .146, h = .0027 + .0125 * Math.sin(Math.min(1, u * 1.35) * Math.PI) ** .7 * (1 - u * .35) + .004 * (1 - u); add(SHAPE.box(.0004, long / 3 * .97, .0028, .0001), m.clone().multiply(place(up * h, k * u * .146, z)), '#8C8676', .05); } } }
      add(SHAPE.box(.0034, .012, .216, .001), place(up * .0292, 0, .030), '#2F5647', .25);
    } },
    rod: { shape: 'grip', build(add, s) {
      add(SHAPE.spin([[0, -.170], [.0125, -.170], [.0140, -.150], [.0122, -.060], [.0130, .060], [.0118, .135], [.0085, .150], [0, .150]], 16), place(0, 0, .006), (X, Y) => Y < -.158 ? '#2A2622' : '#C99C63', .15); add(SHAPE.cyl(.0014, .0062, 1.36, 10), place(0, .82, .006), '#2E4A3A', .6); add(SHAPE.cyl(.0074, .0080, .060, 12), place(0, .175, .006), '#1E2022', .5);
      const R = place(0, .180, .062); add(SHAPE.hose([[0, .150, .010], [0, .172, .030], [0, .180, .044]], .0045, { rings: 8, sides: 8 }), null, '#2A2D31', .6); add(SHAPE.cyl(.0235, .0235, .030, 20), R, '#B9BDC1', .7); add(SHAPE.cyl(.0275, .0275, .005, 20), R.clone().multiply(place(0, .016, 0)), '#2A2D31', .6); add(SHAPE.cyl(.0275, .0275, .005, 20), R.clone().multiply(place(0, -.016, 0)), '#2A2D31', .6); add(SHAPE.hose([[0, .180, .062], [s * .034, .180, .062], [s * .036, .166, .076]], .0034, { rings: 8, sides: 7 }), null, '#B9BDC1', .7); add(SHAPE.ball(.0085, 10, 8), place(s * .040, .164, .078), '#1E2022', .4);
      const tip = [0, 1.495, .006], loops = [.42, .72, 1.0, 1.24, 1.42]; for (const y of loops) add(SHAPE.ring(.0060 - y * .0022, .0010, 14, 5), place(0, y, .0160), '#C9CDD2', .8); add(SHAPE.hose([[0, .20, .040], ...loops.map(y => [0, y, .0160]), tip, [0, 1.485, .012], [0, 1.18, .058], [0, 1.02, .070]], .0006, { rings: 40, sides: 4 }), null, '#EDEFEF', .5);
      add(SHAPE.ball(1, 14, 10), place(0, 1.005, .071, { sx: .0125, sy: .0170, sz: .0125 }), (X, Y) => Y > 1.005 ? '#F08A3C' : '#FFFFFF', .6);
    } },
    can: { shape: 'grip', build(add, s) {
      const c = '#4FA08A', d = '#3B7E6C', body = (y, z, o) => place(0, y, z, o), down = { rx: Math.PI / 2 }; add(SHAPE.spin([[0, -.072], [.076, -.072], [.081, -.066], [.082, -.050], [.079, .060], [.081, .068], [.076, .072], [.070, .060], [0, .058]], 30), body(-.012, .172, { rx: -Math.PI / 2 }), (X, Y, Z) => c, .45); add(SHAPE.cyl(.070, .070, .002, 26), body(-.012, .120, down), '#6FB3C8', .9);
      add(SHAPE.hose([[0, -.074, .108], [0, -.070, .060], [0, -.052, .016], [0, 0, .004], [0, .040, .018], [0, .056, .062], [0, .052, .108]], .0078, { rings: 30, sides: 10 }), null, d, .4);
      add(SHAPE.hose([[0, .055, .205], [0, .115, .190], [0, .175, .135], [0, .232, .070]], t => lerp(.017, .0105, t), { rings: 18, sides: 12 }), null, c, .45); add(SHAPE.spin([[0, -.012], [.011, -.012], [.030, .010], [.031, .015], [0, .020]], 20), place(0, .240, .060, { rx: .85 }), (X, Y, Z) => c, .45);
    } },
  };
  function thing(name, s) {
    const M = new Mold(true), rest = handRest(s), skin = s < 0 ? B.handR : B.handL;
    THINGS[name].build((geo, m, color, gloss = .3, both = false) => {
      const at = m ? rest.clone().multiply(m) : rest, p = geo.attributes.position, tint = typeof color === 'function' ? Array.from({ length: p.count }, (_, i) => color(p.getX(i), p.getY(i), p.getZ(i))) : 0, paint = tint ? (x, y, z, i) => tint[i] : color;
      M.add(geo, at, paint, { gloss, skin }); if (!both) return; M.add(SHAPE.flip(geo.clone()), at, paint, { gloss, skin });
    }, s);
    return M.geometry();
  }
  const facing = (s, along, palm) => V3().crossVectors(along.clone().normalize(), palm.clone().normalize().multiplyScalar(-s));
  const HOLD = {
    cup: (s, w) => ({ at: V3(s * .205, 1.095 + w * .012, .265 + w * .02), up: V3(s * .06, 1, -.12), along: V3(-s * .42, .20, 1), pole: V3(s * .55, -1, -.35) }),
    mug: (s, w) => ({ at: V3(s * .215, 1.110 + w * .012, .285 + w * .02), up: V3(s * .06, 1, -.12), along: V3(-s * .46, .22, 1), pole: V3(s * .60, -1, -.35) }),
    bottle: (s, w, fast) => ({ at: V3(s * lerp(.225, .235, fast), 1.060 + w * .05 * fast + .05 * fast, .235 + w * lerp(.05, .16, fast) - .04 * fast), up: V3(s * .05, 1, lerp(-.15, -.45, fast)), along: V3(-s * .30, .28 + w * .25 * fast, 1), pole: V3(s * .45, -.9, -.60) }),
    phone: (s, w) => { const along = V3(-s * .62, .42, .80); return { at: V3(s * .085, 1.165 + w * .008, .275), along, up: facing(s, along, V3(-s * .10, .74, -.64)), pole: V3(s * .60, -1, -.10) }; },
    book: (s, w) => { const along = V3(-s * .42, .12, .90); return { at: V3(s * .075, 1.105 + w * .008, .270), along, up: facing(s, along, V3(0, .90, -.42)), pole: V3(s * .70, -1, -.10) }; },
    rod: (s, w) => ({ at: V3(s * .205, 1.200 + w * .010, .190), up: V3(s * .10, .75, -.62), along: V3(-s * .23, .65, .72), pole: V3(s * .55, -1, -.25) }),
    can: (s, w) => ({ ...Moves.hang(s, w * .22), at: V3(s * .318, .790, .055 + w * .05) }),
  };
  for (const [k, f] of Object.entries(HOLD)) HOLD[k] = (...a) => ({ ...f(...a), shape: THINGS[k].shape });
  function free(s, w, fast, tell, t) {
    const a = Moves.hang(s, w * .52, 'rest'), mix = (b, k) => { for (const n of ['at', 'up', 'along', 'pole']) a[n].normalize && (n === 'at' ? a.at.lerp(b.at, k) : a[n].normalize().lerp(b[n].normalize(), k)); };
    if (fast > .2) mix({ at: V3(s * .235, 1.055 + w * .05, .150 + w * .17), up: V3(s * .05, 1, -.45), along: V3(-s * .30, .28 + w * .25, 1), pole: V3(s * .45, -.9, -.60) }, smooth(.20, .33, fast));
    if (tell > .001) { const along = V3(s * (.18 + .20 * Math.sin(t * 2.3)), .22 + .16 * Math.sin(t * 5.1), 1); mix({ at: V3(s * (.275 + .03 * Math.sin(t * 2.3)), 1.075 + .035 * Math.sin(t * 5.1), .275 + .03 * Math.sin(t * 3.4)), along, up: facing(s, along, V3(0, 1, .1)), pole: V3(s * .45, -1, -.25) }, tell); if (tell > .5) a.shape = 'open'; }
    return a;
  }
  const PACE = 1.2;
  class Walker extends Route {
    constructor(guy, person) {
      super(null); this.me = this; this.dry = true; this.guy = guy; this.name = guy.name; this.body = new Body(); this.side = guy.facts.hand === 'left' ? 1 : -1; this.pace = guy.pace || PACE; this.person = person || new People.Person(guy);
      this.person.hold(null); this.person.carry(guy.thing ||= thing(guy.holds, this.side)); this.fresh();
    }
    fresh() { this.yaw = 0; this.state = 'stand'; this.wait = 1 + Math.random() * 5; this.mood = ''; this.t = Math.random() * 30; this.sore = 0; this.still = 0; this.saying = 0; this.tell = 0; this.telling = 0; this.flinch = 0; this.marks = 0; this.path = null; this.slow = 0; this.next = null; this.chat = false; this.spin = 0; this.shove = this.pressed = 0; this.pass = false; this.person.clean(); this.person.share.safe.value = 0; this.person.group.visible = true; }
    way(p) { return Paths.find(this.body, p, null, true); }
    put(x, y, z, yaw = 0) { this.body.put(x, y, z); this.yaw = yaw; this.path = null; this.state = 'stand'; }
    middle(o = V3()) { const b = this.body; return o.set(b.x, b.y + 1.12 * this.guy.tall, b.z); }
    canBeHit() { return this.person.group.visible; }
    struck(o, d, far, fat) { return this.person.struck(o, d, far, fat); }
    makeWay(b) {
      if (this.shove > 0) { this.shove = .22; return; } const p = this.body, dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz) || 1, v = Math.hypot(b.vx, b.vz) || 1, x = b.vx / v, z = b.vz / v, s = dx * -z + dz * x >= 0 ? 1 : -1; this.shove = .22; this.aside = { x: dx / d, z: dz / d };
      for (const k of [s, -s]) { const ax = -z * k * .9 + x * .45, az = x * k * .9 + z * .45; if (Paths.march(p.x, p.y, p.z, p.x + ax * .85, p.z + az * .85, .3) !== null) { this.aside = { x: ax, z: az }; break; } }
    }
    speak(sec) { this.saying = sec; this.telling = sec * .85; }
    tick(dt, you, crowd = []) {
      const b = this.body, w = this.want, dx = you ? you.body.x - b.x : 99, dz = you ? you.body.z - b.z : 99, d = Math.hypot(dx, dz), reads = this.guy.holds === 'phone' || this.guy.holds === 'book'; this.t += dt; w.x = w.z = w.speed = 0;
      for (const k of ['sore', 'saying', 'telling']) this[k] = Math.max(0, this[k] - dt); this.flinch = damp(this.flinch, 0, 5, dt); this.still = d < 3.1 && Math.abs(you.body.y - b.y) < 1.6 && !this.sore ? 1.1 : Math.max(0, this.still - dt); let face = null; const heed = this.chat || this.still > 0;
      if (heed) { if (this.chat || d < 2.4) face = Math.atan2(dx, dz); }
      else if (this.state === 'stand') { if ((this.wait -= dt) < 0 && this.next) { const p = this.next(this); if (p && this.goTo(p, 'walk')) this.face = p.yaw; else this.wait = 1.5; } else if (this.face !== undefined) face = this.face; }
      else {
        this.follow(this.pace); if (this.arrived(.7) || !this.path) { this.state = 'stand'; this.path = null; this.wait = 6 + Math.random() * 9; }
        else {
          for (const o of crowd) { if (o === this) continue; const ox = o.body.x - b.x, oz = o.body.z - b.z, far = Math.hypot(ox, oz); if (far > 1.9 || far < .01 || (ox * w.x + oz * w.z) / far < .35) continue; const k = .9 * (1 - far / 1.9); const x = w.x - w.z * k, z = w.z + w.x * k; if (Walk.floor(b.x + x * .55, b.z + z * .55, b.y + .38, .2) > b.y - .45) { w.x = x; w.z = z; } }
          const l = Math.hypot(w.x, w.z); if (l > 1) { w.x /= l; w.z /= l; } if (l > .1) face = Math.atan2(w.x, w.z); this.slow = b.speed < this.pace * .3 ? this.slow + dt : 0; if (this.slow > 1.6) { this.slow = 0; this.state = 'stand'; this.path = null; this.wait = .2; }
        }
      }
      if (this.shove > 0) { this.shove -= dt; this.pressed += dt; const a = this.aside; if (!this.chat && Walk.floor(b.x + a.x * .5, b.z + a.z * .5, b.y + .38, .2) > b.y - .45) { w.x = a.x; w.z = a.z; w.speed = 2.3; } } else this.pressed = Math.max(0, this.pressed - dt);
      { const x = b.x, z = b.z, on = b.on; b.move(dt, w.x, w.z, w.speed, false, false); if (on && !b.on) { b.x = x; b.z = z; b.vx = b.vz = 0; b.on = true; this.path = null; this.state = 'stand'; this.wait = .3; } } const was = this.yaw; if (face !== null) { const off = turn(this.yaw, face); this.yaw = turn(0, this.yaw + clamp(off * (1 - Math.exp(-5 * dt)), -3.2 * dt, 3.2 * dt)); } this.spin = damp(this.spin, dt > 0 ? Math.abs(turn(was, this.yaw)) / dt : 0, 10, dt);
      const see = Math.atan2(dx, dz), off = turn(this.yaw, see), look = !this.sore && d < 6 && Math.abs(off) < 1.5 && (heed || !reads || d < 3.6); this.look = look ? { turn: clamp(off, -1.05, 1.05), nod: clamp(Math.atan2(1.60 * this.guy.tall - 1.58 - (you.body.y - b.y), Math.max(.8, d)), -.4, .4) + (this.saying ? .05 * Math.sin(this.t * 5.1) : .015 * Math.sin(this.t * 1.1)) } : reads ? { turn: this.side * (this.guy.holds === 'phone' ? .20 : .16), nod: .50 + .02 * Math.sin(this.t * .7) } : { turn: .42 * Math.sin(this.t * .43) * Math.sin(this.t * .19 + 1), nod: .04 * Math.sin(this.t * .31) };
      this.tell = damp(this.tell, this.telling > 0 ? 1 : 0, 7, dt); return this;
    }
    pose(dt) {
      const p = this.person, b = this.body, n = p.now, run2 = n.run || 0, fast = n.fast || 0, w = Math.cos(p.ph * TAU - .3) * run2, s = this.side, hold = HOLD[this.guy.holds](s, s * w, fast), other = free(-s, -s * w, fast, this.tell, this.t), shuffle = b.speed < .3 ? Math.min(.62, this.spin * .4) : 0;
      const talk = this.saying > 0 && Math.sin(this.t * 21) + Math.sin(this.t * 13.7) > -.25;
      p.pose({ x: b.x, y: b.y - b.lag, z: b.z, yaw: this.yaw, pitch: 0, vx: b.vx + Math.sin(this.yaw) * shuffle, vz: b.vz + Math.cos(this.yaw) * shuffle, aim: 0, wear: 0, flinch: this.flinch, stance: { left: s > 0 ? hold : other, right: s > 0 ? other : hold, feet: [[-.105, -.03], [.110, .05]], ...this.manner }, nod: this.look?.nod || 0, turn: this.look?.turn || 0, mood: this.flinch > .35 ? 'ouch' : talk ? 'say' : this.mood || 'calm' }, dt);
    }
  }
  function photo(R, w, { close = false, W = 240, H = 240, side = .16 } = {}) {
    const { x, z, yaw } = Here.STAGE, y = Here.STAGE.y ?? Here.ground(x, z), p = w.person, S = w.guy.tall; w.fresh(); w.put(x, y, z, yaw - side); w.look = { turn: side * .8, nod: 0 }; w.spin = 0; p.feet = [0, 0]; for (let i = 0; i < 40; i++) w.pose(1 / 20); p.blink = 9; p.lid = 0; w.pose(1 / 60);
    const high = close ? .60 : 2.02 * S, far = close ? 2.6 : 8, mid = close ? y + 1.545 * S : y + .965 * S; return Look.snap(R, p.group, V3(x + Math.sin(yaw) * far, mid + (close ? .02 : .15), z + Math.cos(yaw) * far), V3(x, mid, z), high, W, H);
  }
  return { THINGS, HOLD, thing, free, Walker, photo };
})();
