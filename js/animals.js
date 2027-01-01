const Strays = (() => {
  const LEVEL = { easy: { dogs: 2, sees: 11, lick: 55, splat: 90 }, medium: { dogs: 2, sees: 14, lick: 38, splat: 60 }, hard: { dogs: 3, sees: 16, lick: 28, splat: 45 } };
  const any = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), ONE = V3(1, 1, 1);
  let scene, dogs = [], hens = [], out = [], flocks = [], falling = [], carry = null, guard = null, camp = null, lv = LEVEL.medium, told = {}, calm = 0, ready = false;
  function tell(key, times = 1) { if ((told[key] = (told[key] || 0) + 1) <= times) Screen.say(WORDS.animals[key].map((t, i) => i ? t : [t + ' ', '#FFD23F']), 3); }
  class Small extends Body {
    constructor(r, high) { super(); this.r = r; this.high = high; } get tall() { return this.high; }
    floor(up) { return Math.max(super.floor(up), Here.WATER - this.high * .52); }
  }
  class Animal extends Route {
    constructor(beast, name, tint, r, high, mid) { super(null); this.me = this; this.dry = true; this.beast = beast; this.name = name; this.tint = tint; this.body = new Small(r, high); this.mid = mid; this.act = {}; scene.add(beast.group); }
    way(p) { return Paths.find(this.body, p, null, true); }
    put(p, yaw = any(0, TAU)) { this.body.put(p.x, p.y, p.z); this.yaw = yaw; this.path = null; this.spin = this.ahead = this.stuck = this.hop = this.marks = this.idle = this.sore = 0; this.act = {}; this.beast.clean(); this.away = 99; }
    be(state, left = 99) { this.state = state; this.left = left; this.since = 0; }
    middle(o = V3()) { const b = this.body; return o.set(b.x, b.y + this.mid + this.hop, b.z); }
    canBeHit() { return this.beast.group.visible; }
    struck(o, d, far, fat) { return this.beast.struck(o, d, far, fat); }
    head(x, z, speed) { const b = this.body, dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz) || 1; this.want.x = dx / d; this.want.z = dz / d; this.want.speed = speed; return d; }
    move(dt, face = null, swift = 8, jump = false) {
      const b = this.body, w = this.want, go = Math.hypot(w.x, w.z) * w.speed; if (go > .05 && face === null) face = Math.atan2(w.x, w.z); const off = face === null ? 0 : turn(this.yaw, face), was = this.yaw; this.yaw = turn(0, this.yaw + clamp(off * (1 - Math.exp(-swift * dt)), -7 * dt, 7 * dt)); this.spin = damp(this.spin, dt > 0 ? turn(was, this.yaw) / dt : 0, 12, dt);
      const k = go > .05 ? w.speed * clamp(Math.cos(turn(this.yaw, Math.atan2(w.x, w.z))) * 1.3 + .1, .12, 1) : 0, n = Math.max(1, Math.ceil(dt / .02)); let news = ''; for (let i = 0; i < n; i++) news = b.move(dt / n, w.x, w.z, k, jump && !i, false) || news; this.ahead = b.vx * Math.sin(this.yaw) + b.vz * Math.cos(this.yaw); this.stuck = go > .3 && b.speed < go * .2 ? this.stuck + dt : 0; return news;
    }
    mark(b, hit, d, size) { Paint.burst(hit.x, hit.y, hit.z, -d.x, -d.y, -d.z, b.color, 14, 2.8, .020); Sound.play.splat(hit.x, hit.z, .9); const s = this.beast.spot(hit); this.beast.markAt(this.marks++ % 3, s, (b.by || Game.you).guy.paint, size); return s; }
  }
  function apart(crowd) {
    const others = [...(Game.you ? [Game.you] : []), ...crowd]; for (const a of out) { const p = a.body; if (a.away > 40) continue;
      for (const o of others) { const q = o.body, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || .01, r = a.state === 'leap' && o === Game.you ? .60 : p.r + .36; if (d > r || Math.abs(p.y - q.y) > 1.4) continue; nudge(p, dx / d * (r - d), dz / d * (r - d)); }
      for (const o of out) { if (o === a) continue; const q = o.body, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || .01, r = (p.r + q.r) * 1.25; if (d > r || Math.abs(p.y - q.y) > 1) continue; const k = (r - d) / 2 / d; nudge(p, dx * k, dz * k); } }
  }
  const BITE = { hand: { at: place(0, -.006, 0, { rx: .30 }).multiply(place(0, -.016, .104)), open: .20 }, cloth: { at: place(0, -.052, .010, { rx: Math.PI / 2 - .10, ry: 0 }), open: .16 }, hair: { at: place(.104, -.0445, -.004), open: .46 } };
  class Stray extends Animal {
    constructor(kind) { const d = new Beasts.Dog(kind), S = d.size; super(d, 'Stray dog', ['#E3B27C', '#8FC4EA', '#D5CFC2'][kind], .22, .72 * S, .46 * S); this.deep = [1, .88, 1.32][kind]; }
    fresh(home, holds = null) { this.home = home; this.holds = holds; this.put(Paths.around(home, 0, holds ? 4 : 9) || home); this.rested = any(9, 20); this.peek = 0; this.sees = false; this.wind = 4; this.woof = 0; this.painty = 0; this.rest(any(1, 6)); }
    rest(sec = any(4, 11), how) { this.path = null; this.be('rest', sec); this.how = how || pick(this.holds ? ['stand', 'sit', 'stand'] : ['sit', 'sniff', 'sniff', 'stand', 'pant']); }
    roam() { const p = Paths.around(this.home, 2, this.home.far || 13); if (p && this.goTo(p)) { this.be('roam', 24); this.speed = Math.random() < .55 ? 1.15 : 2.4; } else this.rest(2); }
    tease() { this.path = null; this.be('tease', 7); }
    flee(you) {
      let best = null, most = -99; const b = this.body, y = you.body; for (let k = 0; k < 14; k++) { const p = Paths.around(this.home, 2, 17); if (!p) continue; const a = Math.abs(turn(Math.atan2(p.x - b.x, p.z - b.z), Math.atan2(y.x - b.x, y.z - b.z))), s = Math.min(16, far(p, y)) + a * 3.5 + Math.random() * 3 - (far(p, b) < 7 ? 8 : 0); if (s > most) { most = s; best = p; } }
      if (best && this.goTo(best)) { this.be('flee', 9); this.wind--; } else this.tease();
    }
    bark() { this.path = null; this.be('bark', 1.15); this.woof = 0; calm = 12; tell('wild'); }
    leap() { this.path = null; this.be('leap', 1.45); this.licks = 0; }
    leave(happy, from) {
      let best = null, most = -99; const b = this.body; for (let k = 0; k < 16; k++) { const p = Paths.around(b, 15, 32); if (!p || far(p, camp) < 9) continue; const a = Math.abs(turn(Math.atan2(p.x - b.x, p.z - b.z), Math.atan2(from.x - b.x, from.z - b.z))), s = Math.min(26, far(p, from)) + a * 5 + Math.random() * 4; if (s > most) { most = s; best = p; } }
      this.rested = happy ? lv.lick : lv.splat; this.happy = happy; if (!this.holds) this.home = { ...(best || this.home), far: 12 }; if (best && this.goTo(best)) this.be('off', 14); else this.rest(3);
    }
    tick(dt, you, play) {
      const b = this.body, w = this.want, A = this.act = { wag: 0, perk: 0 }; w.x = w.z = w.speed = 0; this.since += dt; this.left -= dt; this.rested -= dt; this.sore = Math.max(0, this.sore - dt); this.painty = Math.max(0, this.painty - dt); this.hop = 0; let face = null, swift = 8;
      const y = you?.body, dx = y ? y.x - b.x : 99, dz = y ? y.z - b.z : 99, d = Math.hypot(dx, dz), to = Math.atan2(dx, dz); if ((this.peek -= dt) < 0) { this.peek = any(.18, .30); this.sees = !!y && d < 20 && Math.abs(y.y - b.y) < 2.6 && Touch.clear(this.middle(V3()), you.middle(V3())); } if (!play && ['bark', 'charge', 'leap'].includes(this.state)) { this.rest(5, 'sit'); this.rested = 6; }
      if (this.state === 'rest' || this.state === 'roam') {
        if (this.holds && play && this.sees && d < 13) { tell('thief', 2); this.tease(); }
        else if (!this.holds && play && this.rested < 0 && calm < 0 && this.sees && d < lv.sees && far(y, camp) > 8 && Game.clock > 12) this.bark();
      }
      switch (this.state) {
        case 'rest': A[this.how] = 1; A.wag = this.sees && d < 7 ? .7 : this.how === 'sit' ? .25 : 0; if (this.how === 'pant') A.open = .2; if (this.how === 'sit' && !this.holds) A.pant = .6; if (this.left < 0) this.roam(); break;
        case 'roam': this.follow(this.speed); if (this.arrived(.8) || this.left < 0 || this.stuck > 1.2) this.rest(); A.wag = .2; if (this.speed < 2 && !this.holds) A.sniff = Math.sin(this.since * .9) > .2 ? 1 : 0; break;
        case 'tease': {
          face = to; A.wag = 1; A.perk = 1; const u = this.since % 2.3; if (this.wind <= 0) { A.sit = 1; if (this.since > 3.4) this.wind = 4; } else if (u > .25 && u < 1.45) A.bow = 1; else if (u > 1.6 && u < 1.9) this.hop = .06 * Math.sin((u - 1.6) / .3 * Math.PI);
          if (!play) break; if (d < (this.wind <= 0 ? 2.2 : 6.5) && this.since > .35) this.flee(you); else if (d > 17 || !this.sees && this.since > 3) this.rest(any(2, 5)); break; }
        case 'flee': this.follow(5.6); A.perk = .4; if (this.arrived(.9) || this.left < 0 || this.stuck > .8) { if (this.sees && d < 16) this.tease(); else this.rest(any(1, 3), 'stand'); } break;
        case 'bark': face = to; A.perk = 1; A.wag = .8; for (const [i, at] of [.10, .52, .94].entries()) { const k = this.since - at; if (k > 0 && k < .17) A.open = 1; if (this.woof === i && k > 0) { this.woof++; Sound.play.bark?.(b.x, b.z, this.deep, i); } } if (this.left < 0) { this.be('charge', 8); this.think = 0; this.straight = false; } break;
        case 'charge': {
          const ahead = Math.abs(turn(you.yaw, Math.atan2(-dx, -dz))); A.perk = .5; A.wag = .6; A.open = .3; if (d < 1.4 && Math.abs(y.y - b.y) < 1.1 && (ahead < .75 || this.since > 4)) { this.leap(); break; } if (this.left < 0 || d > 24) { this.rest(3, 'pant'); this.rested = 14; break; }
          const x = d < 3.2 ? y.x + Math.sin(you.yaw) * 1.0 : y.x, z = d < 3.2 ? y.z + Math.cos(you.yaw) * 1.0 : y.z; if ((this.think -= dt) < 0) { this.think = .3; this.straight = d < 2.5 || d < 10 && Paths.march(b.x, b.y, b.z, x, z) !== null; if (!this.straight && !this.goTo({ x: y.x, y: y.y, z: y.z })) { this.rest(3, 'sit'); this.rested = 10; break; } }
          if (this.straight) { const e = this.head(x, z, d < 3 ? 4.4 : 5.9); if (d < 1.2 && ahead > 1.2) { const s = Math.sign(turn(you.yaw, Math.atan2(-dx, -dz))) || 1, c = Math.cos(.9 * s), n = Math.sin(.9 * s), X = w.x; w.x = X * c + w.z * n; w.z = w.z * c - X * n; } if (e < .25) w.speed = 0; } else this.follow(5.9); break; }
        case 'leap': {
          face = to; swift = 14; const u = this.since; A.rear = u < 1.15 ? 1 : 0; A.lick = u > .26 && u < 1.12 ? 1 : 0; A.wag = 1; { const high = this.beast.snout.y - this.lift, reach = clamp(y.y + you.body.eye - .10 - b.y - high, .06, .62); this.hop = u < 1.12 ? reach * Math.abs(Math.sin((u + .02) / .28 * Math.PI / 2)) ** .8 * smooth(0, .2, u) : 0; } if (d > .86) this.head(y.x, y.z, clamp((d - .80) * 9, .6, 6)); for (const [i, at] of [.27, .83, 1.05].entries()) if (this.licks === i && u > at) { this.licks++; if (d < 1.5) { Screen.slobber(i); Sound.play.lick?.(); if (!i) tell('lick', 2); } } if (this.left < 0) this.leave(true, y); break; }
        case 'off': this.follow(this.happy ? 2.7 : 5.4); if (this.happy) A.wag = .8; else A.low = clamp(1.4 - this.since) * .8; if (this.arrived(1) || this.left < 0 || this.stuck > 1) { if (this.painty > 0 || this.marks) this.be('shake', 1.5); else this.rest(); } break;
        case 'shake': A.shake = this.since > .15 && this.since < 1.25 ? 1 : 0; if (this.since > .3 && this.marks) { this.marks = 0; Sound.play.flap?.(b.x, b.z); } if (this.since > .3) for (const m of this.beast.share.marks.value) m.w = Math.max(0, m.w - dt * .10); if (this.left < 0) { this.beast.clean(); this.rest(any(5, 9)); } break;
        case 'beg': face = this.toward; A.sit = 1; A.wag = .8; A.perk = 1; A.pant = Math.sin(this.since * .5 + this.deep * 9) > .1 ? 1 : 0; A.look = { turn: clamp(turn(this.yaw, this.eyes[0]), -.9, .9), nod: this.eyes[1] }; break;
      }
      if (this.holds) { A.open = BITE[this.holds.kind].open; A.pant = 0; A.sniff = 0; }
      if (!A.look && y && this.sees && d < 11 && !A.sniff && !A.shake && ['rest', 'tease', 'bark', 'leap', 'roam'].includes(this.state)) { const off = turn(this.yaw, to); if (Math.abs(off) < 1.6) A.look = { turn: clamp(off, -.95, .95), nod: -clamp(Math.atan2(1.5 - .66 * this.beast.size * (this.state === 'leap' ? 1.9 : 1), Math.max(.6, d)), -.2, .55), tip: this.state === 'rest' ? .16 * Math.sin(this.since * .8) : 0 }; }
      const news = this.move(dt, face, swift); if (news === 'step' && b.speed > 2 && d < 16) Sound.play.step(Here.FEET[Touch.ray(b.x, b.y + .3, b.z, 0, -1, 0, .7)?.kind] || 'dirt', b.x, b.z, .35);
    }
    pose(dt) {
      const b = this.body, q = this.holds; this.beast.pose({ x: b.x, y: b.y - b.lag + this.hop, z: b.z, yaw: this.yaw, speed: Math.abs(this.ahead) < .06 ? 0 : this.ahead, turning: this.spin, ...this.act }, dt); this.lift = b.y - b.lag + this.hop; if (q) Clues.hold(q, bite(this.beast, q.kind));
    }
    drop(you) { const q = this.holds; if (!q) return; this.holds = null; const m = bite(this.beast, q.kind), p = V3().setFromMatrixPosition(m), b = this.body; if (Math.abs(Walk.floor(p.x, p.z, b.y + .4, .05) - b.y) > .25 || Walk.push({ x: p.x, y: b.y, z: p.z }, .10, .3, .1)) { p.x = b.x; p.z = b.z; } falling.push({ q, p, turn: new THREE.Quaternion().setFromRotationMatrix(m), yaw: this.yaw, v: .6 }); }
    painted(b, hit, d) {
      this.mark(b, hit, d, .062); if (Game.state !== 'play') return; if (this.sore <= 0) Sound.play.yip?.(this.body.x, this.body.z, this.deep); this.sore = .7; this.painty = 30; const had = !!this.holds, came = ['bark', 'charge', 'leap'].includes(this.state); if (had) { this.drop(); tell('drop', 2); } else if (came) tell('off', 2);
      if (this.state !== 'off' || this.happy) this.leave(false, Game.you.body); calm = Math.max(calm, 10);
    }
  }
  const bite = (dog, kind) => { const p = V3(), q = new THREE.Quaternion(), s = V3(); dog.mouth.decompose(p, q, s); return new THREE.Matrix4().compose(p, q, ONE).multiply(BITE[kind].at); };
  class Hen extends Animal {
    constructor(kind) { super(new Beasts.Hen(kind), 'Chicken', ['#FFF6E2', '#F0A060', '#D9DCE2', '#F6D48A'][kind], .13, .42, .24); }
    fresh(flock) { this.flock = flock; const a = any(0, TAU), r = any(.5, flock.r); this.put(Paths.around(flock, .4, flock.r) || { x: flock.x + Math.sin(a) * r, y: flock.y, z: flock.z + Math.cos(a) * r }); this.spot = flock; this.scared = this.fright = this.up = 0; this.told = false; this.sayIn = any(1, 9); this.graze(); }
    graze() { this.path = null; const near = far(this.body, this.spot) < this.flock.r; this.what = !near || Math.random() < .36 ? 'walk' : Math.random() < .72 ? 'peck' : 'look'; this.be('graze', this.what === 'walk' ? 5 : any(1.2, 3.6)); if (this.what === 'walk') for (let k = 0; k < 9; k++) { const a = any(0, TAU), r = Math.sqrt(Math.random()) * this.flock.r * .85, x = this.spot.x + Math.sin(a) * r, z = this.spot.z + Math.cos(a) * r, y = Walk.floor(x, z, this.spot.y + .45, .2); this.to = { x, z }; if (Math.abs(y - this.spot.y) < .45 && y > Here.WATER - .1) break; this.to = { x: this.spot.x, z: this.spot.z }; } }
    scatter(x, z, wait = 0) {
      if (this.state === 'run' || this.fright > 0) return; this.fright = wait || .001; this.from = { x, z };
    }
    bolt() { let best = null, most = -99; const b = this.body, f = this.from; for (let k = 0; k < 9; k++) { const p = Paths.around(b, 7, 14); if (!p) continue; const a = Math.abs(turn(Math.atan2(p.x - b.x, p.z - b.z), Math.atan2(f.x - b.x, f.z - b.z))), s = a * 3 + Math.random() * 2.5 + Math.min(12, far(p, this.flock)) * .3; if (s > most) { most = s; best = p; } } this.scared = any(26, 36); Sound.play.squawk?.(b.x, b.z); if (best && this.goTo(best)) { this.be('run', 9); this.spot = best; } else { this.be('run', 1.2); this.path = null; } }
    tick(dt, you, play) {
      const b = this.body, w = this.want, A = this.act = {}, F = this.flock; w.x = w.z = w.speed = 0; this.since += dt; this.left -= dt; this.scared -= dt; this.sore = Math.max(0, this.sore - dt); this.hop = 0; let face = null; const y = you?.body, dx = y ? y.x - b.x : 99, dz = y ? y.z - b.z : 99, d = Math.hypot(dx, dz), to = Math.atan2(dx, dz);
      if (this.fright > 0 && (this.fright -= dt) <= 0) this.bolt(); if ((this.sayIn -= dt) < 0) { this.sayIn = any(3, 12) * (d < 5 ? .5 : 1); if (d < 14) Sound.play.cluck?.(b.x, b.z); }
      const guards = F.q && !F.q.found && this.scared < 0;
      switch (this.state) {
        case 'graze':
          if (this.spot !== F && this.scared < 0) { if (this.goTo(F)) { this.spot = F; this.be('back', 30); break; } this.scared = 5; }
          if (play && guards && d < 2.4 && F.next < 0 && far(b, F.q) < 3.2) { F.next = any(1.1, 2.4); this.be('rush', 2); break; } if (play && !guards && d < 1.5 && y && Math.hypot(y.vx, y.vz) > 2.2) { this.from = { x: y.x, z: y.z }; this.scared = 8; this.bolt(); break; }
          if (this.what === 'peck') A.peck = Math.sin(this.since * 2.6) > -.55 ? 1 : 0; else if (this.what === 'look') { A.alert = 1; A.look = { turn: .8 * Math.sign(Math.sin(this.since * 2.1)), tip: .2 * Math.sin(this.since * 1.3) }; } else if (this.head(this.to.x, this.to.z, far(b, this.spot) > F.r * 1.5 ? .9 : .42) < .12 || b.bump || this.left < 0) this.graze();
          if (d < 3.2) { A.alert = 1; if (this.what === 'look') { face = to + 1.0; A.look = { turn: -.35 }; } } if (this.left < 0) this.graze(); break;
        case 'rush':
          face = to; if (d > .74 && !this.up) this.head(y.x, y.z, 2.3); else this.up ||= this.since; if (this.up) { const u = (this.since - this.up) / .55; A.flap = 1; A.air = u < 1 ? 1 : 0; this.hop = .34 * Math.sin(clamp(u) * Math.PI); if (!this.told) { this.told = true; Sound.play.squawk?.(b.x, b.z); Sound.play.flap?.(b.x, b.z); } if (u > 1.25) { this.up = 0; this.told = false; this.graze(); this.what = 'walk'; this.to = { x: F.x, z: F.z }; } } else A.flap = this.since > .15 ? .7 : 0; if (this.left < 0 || !play) { this.up = 0; this.told = false; this.graze(); } break;
        case 'run': if (this.path) this.follow(3.1); else this.head(b.x * 2 - this.from.x, b.z * 2 - this.from.z, 2.6); A.flap = this.since < 1.3 ? 1 : 0; this.hop = this.since < .5 ? .26 * Math.sin(this.since / .5 * Math.PI) : 0; A.air = this.since < .42 ? 1 : 0; if (this.path && this.arrived(.7) || this.left < 0 || this.stuck > .7) this.graze(); break;
        case 'back': this.follow(1.0); if (this.arrived(F.r * .7) || this.left < 0 || this.stuck > 1.5) this.graze(); break;
      }
      if (F.q && !F.q.found && this.state !== 'rush') { const e = far(b, F.q); if (e < .34 && e > .001) { b.x += (b.x - F.q.x) / e * dt * .6; b.z += (b.z - F.q.z) / e * dt * .6; } } this.move(dt, face, this.state === 'run' ? 11 : 6);
    }
    pose(dt) { const b = this.body; this.beast.pose({ x: b.x, y: b.y - b.lag + this.hop, z: b.z, yaw: this.yaw, speed: Math.abs(this.ahead) < .04 ? 0 : this.ahead, ...this.act }, dt); }
    painted(b, hit, d) { this.mark(b, hit, d, .045); if (Game.state === 'play') landed(hit.x, this.body.y, hit.z); }
  }
  async function build(S, pause = async () => {}) { scene = S; for (let i = 0; i < 3; i++) { dogs.push(new Stray(i)); await pause(); } for (let i = 0; i < 7; i++) hens.push(new Hen([1, 0, 2, 3, 1, 0, 3][i])); await pause(); ready = true; }
  function begin(o) {
    end(true); ({ carry, guard, camp } = o); carry ||= null; guard ||= null; lv = LEVEL[o.level] || LEVEL.medium; told = {}; calm = 10; falling = []; const y = Here.ground(camp.x, camp.z), at = { x: camp.x, y, z: camp.z }, places = shuffle(Object.values(Here.PLACES).filter(p => { const d = far(p, camp); return d > 14 && d < 60; })), used = [], free = () => places.find(p => !used.includes(p)) || { ...at, far: 20 }, near = shuffle([0, 1, 2]);
    out = []; for (let i = 0; i < lv.dogs; i++) { const has = !i && carry, p = has ? { x: carry.x, y: carry.y, z: carry.z, far: 10 } : { ...free(), far: 13 }; if (!has) used.push(places.find(q => q.x === p.x && q.z === p.z)); const s = dogs[near[i]]; s.fresh(p, has ? carry : null); if (has) carry.held = true; out.push(s); }
    flocks = []; const all = hens.slice(), flock = (n, p, q) => { const f = { x: p.x, y: p.y, z: p.z, r: q ? 1.5 : 2.4, q, next: 0 }; flocks.push(f); for (const h of all.splice(0, n)) { h.fresh(f); out.push(h); } }; if (guard) flock(5, guard, guard); const p = Paths.around(free(), 1, 6) || Paths.around(at, 14, 26); if (p) flock(guard ? 2 : 4, p, null);
    for (const a of out) { a.beast.group.visible = true; a.pose(.001); }
  }
  const sight = new THREE.Frustum(), ball = new THREE.Sphere(V3(), 1);
  function tick(dt, you, crowd) {
    if (!out.length) return; const cam = Game.cam, play = !!you && !!crowd && Game.state === 'play'; calm -= dt; for (const f of flocks) f.next -= dt;
    for (const a of out) { if (!you && a.state !== 'beg' && Game.state !== 'end') { a.want.speed = 0; a.move(dt, null); a.act = a instanceof Stray ? { sit: 1, low: 1 } : { alert: 1 }; } else a.tick(dt, you, play); } apart(crowd || Mystery.crowd || []);
    if (play) for (const s of out) if (s instanceof Stray && s.body.speed > 3.4) for (const h of out) if (h instanceof Hen && far(h.body, s.body) < 1.5) h.scatter(s.body.x, s.body.z, any(.02, .2));
    for (let i = falling.length - 1; i >= 0; i--) { const f = falling[i], g = Walk.floor(f.p.x, f.p.z, f.p.y + .1, .05); f.v -= 9.8 * dt; f.p.y += f.v * dt; if (f.p.y <= g + .01) { const p = g < Here.WATER && Paths.around({ x: f.p.x, y: Here.WATER, z: f.p.z }, 0, 9, Math.random, 200) || { x: f.p.x, y: g, z: f.p.z }; Clues.rest(f.q, p.x, p.y + .1, p.z, f.yaw + (f.q.kind === 'hair' ? 0 : any(-1, 1))); falling.splice(i, 1); Sound.play.step('wood', f.p.x, f.p.z, .7); } else { f.turn.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, f.yaw, 0)), 1 - Math.exp(-9 * dt)); Clues.hold(f.q, new THREE.Matrix4().compose(f.p, f.turn, ONE)); } }
    sight.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); for (const a of out) { const b = a.body, d = a.away = Math.hypot(b.x - cam.position.x, b.z - cam.position.z), dog = a instanceof Stray; ball.center.set(b.x, b.y + a.mid, b.z); ball.radius = dog ? .95 : .45; const see = d < (dog ? 80 : 55) && sight.intersectsSphere(ball); a.beast.group.visible = see; a.idle += dt; if (see || a.idle > .15 && d < 20) { a.pose(Math.min(a.idle, .1)); a.idle = 0; } if (a.holds) a.holds.thing.visible = see; }
  }
  function shades(all = out) {
    const list = []; for (const a of all) { if (a.omen) list.push(a.omen); if (!a.beast.group.visible || a.away > (a.beast.shade ? 60 : 48)) continue; if (a.beast.shade) { a.beast.shade(list, a, smooth(60, 48, a.away)); continue; } const b = a.body, S = a.beast.size * (a.beast.made.shade || 1), s = Math.sin(a.yaw), c = Math.cos(a.yaw), B = a.beast.made.B, on = n => a.beast.bones[B[n]].matrixWorld.elements, k = smooth(48, 38, a.away), low = b.y - b.lag; if (B.hips !== undefined) { const h = on('hips'), t = on('chest'); list.push({ x: h[12], y: low, z: h[14], to: [t[12], t[14]], wide: .088 * S, high: Math.max(.05, (h[13] + t[13]) / 2 - low), soft: .05, dark: k }, { x: h[12], y: low, z: h[14], to: [t[12], t[14]], wide: .035 * S, soft: .16, dark: .34 * k * clamp(1.2 - a.hop * 3), flat: true }); if (a.away < 15) for (const n of ['handL', 'handR', 'footL', 'footR']) { const e = on(n); list.push({ x: e[12], y: low, z: e[14], tall: clamp((a.act.sit && n[0] === 'f' ? .06 : .34) * S), wide: .014, soft: .018, dark: k * smooth(15, 11, a.away) * clamp(1.4 - (e[13] - low) * 5) }); } }
      else { list.push({ x: b.x - s * .05, y: low, z: b.z - c * .05, to: [b.x + s * .06, b.z + c * .06], wide: .062 * S, high: .20 + a.hop, soft: .04, dark: k }, { x: b.x, y: low, z: b.z, wide: .030 * S, soft: .085, dark: .36 * k * clamp(1.2 - a.hop * 4), flat: true }); if (a.away < 9) for (const n of ['toesL', 'toesR']) { const e = on(n); list.push({ x: e[12], y: low, z: e[14], tall: .13, wide: .005, soft: .010, dark: k * smooth(9, 7, a.away) * clamp(1.3 - (e[13] - low) * 9) }); } } } return list;
  }
  function landed(x, y, z) { const hit = out.filter(a => a instanceof Hen && Math.hypot(a.body.x - x, a.body.z - z) < 2.2 && Math.abs(a.body.y - y) < 1.8); if (hit.length) for (const a of out) if (a instanceof Hen && hit.some(h => far(h.body, a.body) < 2.6)) a.scatter(x, z, any(.02, .30)); for (const a of out) if (a.holds && a.state === 'tease' && Math.hypot(a.body.x - x, a.body.z - z) < 1.8 && Math.random() < .5) a.flee(Game.you); }
  const guarding = q => out.some(a => a instanceof Hen && a.flock.q === q && !['run'].includes(a.state) && far(a.body, q) < 2.6), dropped = q => !q.held;
  function done(q) { if (q === guard) for (const f of flocks) if (f.q === q) f.r = 2.4; }
  const thief = () => { const s = out.find(a => a.holds); return s ? { x: s.body.x, z: s.body.z } : carry || { x: 0, z: 0 }; };
  function supper(shot, seats) {
    const g = Camp.grill, b = new Small(.22, .7); let n = 0; out = []; for (const [side, along] of [[-1.35, 2.15], [1.45, 2.25], [-.9, 2.7], [.95, 2.8], [-2.2, 1.6], [2.3, 1.7]]) { if (n > 1) break; const s = Math.sin(shot.yaw), c = Math.cos(shot.yaw), x = shot.x + c * side + s * along, z = shot.z - s * side + c * along, y = Walk.floor(x, z, Here.ground(x, z) + .4, .2); b.put(x, y, z); if (along > shot.far - 1.7 || Walk.push(b, .3, .7, .22) || Math.abs(y - shot.y) > .7 || seats.some(p => Math.hypot(p.x - x, p.z - z) < .75) || out.some(o => far(o.body, b) < 1.4)) continue; const d = dogs[n++], grill = Math.atan2(g.x - x, g.z - z), cam = Math.atan2(shot.x + s * shot.far - x, shot.z + c * shot.far - z); d.fresh({ x, y, z }); d.put({ x, y, z }, turn(0, cam + clamp(turn(cam, grill), -1.35, 1.35))); d.be('beg'); d.toward = d.yaw; d.eyes = [grill, -.22]; out.push(d); d.beast.group.visible = true; for (let i = 0; i < 20; i++) { d.tick(.05, null, false); d.pose(.05); } } }
  function end(all) { for (const a of [...dogs, ...hens]) { a.holds = null; a.beast.group.visible = false; } out = []; falling = []; flocks = []; if (all) carry = guard = null; }
  return { build, begin, tick, shades, guarding, dropped, done, landed, thief, supper, end, get list() { return out.filter(a => a.beast.group.visible); }, get near() { return out.filter(a => a.beast.group.visible && a.away < 24 && a.state !== 'off' && a.state !== 'run'); }, get out() { return out; }, get ready() { return ready; }, BITE, LEVEL, Animal, Small, into: S => { scene ||= S; } };
})();
