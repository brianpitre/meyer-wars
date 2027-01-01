class Brain extends Route {
  constructor(me, game, level) {
    super(me); this.game = game; this.lv = level; this.state = 'roam'; this.target = null; this.notice = 0; this.sees = false; this.since = 0; this.lost = 99; this.last = null; this.t = Math.random() * 9; this.lookIn = Math.random() * .1;
    this.burst = 0; this.rest = .4; this.side = Math.random() < .5 ? 1 : -1; this.sideFor = 1; this.off = [.9, 0]; this.stuck = 0; this.wasAt = [me.body.x, me.body.z]; this.wasIn = .5; this.bored = 0; this.hideFor = 0; this.duck = 0; this.trim = .15 + Math.random() * .15; this.peeks = 0;
  }
  foes() { return this.game.foesOf(this.me); }
  spot(foe) {
    if (foe.warp > 0) return 0; const me = this.me, e = me.see(), m = foe.middle(Brain.a), dx = m.x - e.x, dz = m.z - e.z, d = Math.hypot(dx, m.y - e.y, dz), glass = foe.unseen ? GIFT.glass : null; if (d > this.lv.see) return 0;
    if (glass && d > glass.seen * (foe.body.speed > 3.5 || foe.lastShot < 1.2 ? glass.loud : 1)) return 0;
    const off = Math.abs(turn(me.yaw, Math.atan2(dx, dz))); if (off > (this.sees ? 1.7 : .98) && d > 2.2) return 0;
    const h = foe.see(), leaves = Hide.between(e, m), cover = foe.body.speed > 3.5 || foe.lastShot < 1.2 ? 2.6 : foe.body.crouch > .5 ? .7 : 1.5; if (leaves > cover) return 0;
    if (!Touch.clear(e, m) && !Touch.clear(e, h)) return 0;
    return lerp(1.5, .5, d / this.lv.see) * (off < .4 ? 1.25 : .75) * (1 - .55 * leaves / cover) * (foe.body.crouch > .5 && foe.body.speed < 1 ? .6 : 1) * (glass ? glass.notice : 1);
  }
  hear(x, y, z, by, sure = .12) {
    if (this.sees || by === this.me) return; const d = Math.hypot(x - this.me.body.x, z - this.me.body.z), off = d * sure; this.last = { x: x + (Math.random() - .5) * 2 * off, y, z: z + (Math.random() - .5) * 2 * off, vx: 0, vz: 0 }; this.target = by; this.bored = 0;
    if (this.state === 'roam' || this.state === 'search' || (this.state === 'fetch' && d < 16)) { this.state = 'chase'; this.path = null; this.lost = 0; }
  }
  ouch(by) {
    this.last = { x: by.body.x, y: by.body.y, z: by.body.z, vx: 0, vz: 0 }; this.target = by; this.notice = Math.max(this.notice, .7); this.burst = 0; this.rest = 1.2; if (Math.random() < .35 + this.lv.dodge * .6) this.takeCover(); else { this.side *= -1; this.sideFor = 1.2; }
  }
  scored() { const b = this.lv.breath; this.burst = 0; this.rest = Math.max(this.rest, b * .5); this.quiet = b; if (b > .5 && Math.random() < .85) { this.sees = false; this.notice = 0; if (this.takeCover(9)) this.hideFor = b * (.5 + Math.random() * .5); } }
  nearMiss(by) { if (this.sees) { if (Math.random() < this.lv.dodge * .5) { this.side *= -1; this.sideFor = .5 + Math.random() * .7; } } else this.hear(by.body.x, by.body.y, by.body.z, by, .10); }
  unstick(dt) {
    const b = this.me.body; if (!b.on) { this.wasIn = .55; this.wasAt = [b.x, b.z]; return; } if ((this.wasIn -= dt) > 0) return; this.wasIn = .55; const d = Math.hypot(b.x - this.wasAt[0], b.z - this.wasAt[1]); this.wasAt = [b.x, b.z]; if (this.want.speed < 1.2 || d > .35) { this.stuck = 0; return; }
    this.stuck++; if (this.stuck === 1) { this.want.jump = true; this.side *= -1; } else if (this.stuck === 2 && this.state !== 'fight' && this.goal && this.goTo(this.goal)) ; else { this.path = null; this.stuck = 0; if (this.state === 'fight') { this.sideFor = 0; this.flank(); } else { const p = Paths.around(b, 3, 9); if (p) this.goTo(p, 'roam'); } }
  }
  strafe(fx, fz) {
    const b = this.me.body, w = this.want; for (const s of [this.side, -this.side]) { const x = fz * s, z = -fx * s, y = Paths.march(b.x, b.y, b.z, b.x + x * 1.1, b.z + z * 1.1); if (y !== null && y > Here.WATER - .5) { if (s !== this.side) { this.side = s; this.sideFor = 1; } w.x += x; w.z += z; return true; } } return false;
  }
  flank() {
    const b = this.me.body, foe = this.target; if (!foe) return false; const m = foe.middle(V3()); let best = null, bd = 1e9;
    for (let i = 0; i < 16; i++) { const p = Paths.around(b, 2, 11, Math.random, 3); if (!p) continue; const d = Math.hypot(p.x - b.x, p.z - b.z) + Math.abs(p.y - b.y) * 1.5; if (d < bd && Touch.clear(Brain.b.set(p.x, p.y + 1.45, p.z), m)) { bd = d; best = p; } }
    if (!best || !this.goTo(best)) return false; this.flanking = .01; return true;
  }
  takeCover(most = 0) {
    const b = this.me.body, foe = this.target || this.foes()[0]; if (!foe) return false; const e = foe.see(); let best = null, bd = 1e9;
    for (let i = 0; i < 16; i++) { const p = Paths.around(b, Math.max(2.5, most), 12 + most, Math.random, 3); if (!p) continue; const d = Math.hypot(p.x - b.x, p.z - b.z), away = Math.hypot(p.x - e.x, p.z - e.z), s = d + (away < 6 ? 14 : 0) + Math.abs(p.y - b.y) * 1.5; if (s > bd) continue; if (Touch.clear(e, Brain.b.set(p.x, p.y + 1.1, p.z)) && Hide.between(e, Brain.b) < 2) continue; bd = s; best = p; }
    if (!best || !this.goTo(best, 'cover')) return false; this.hideFor = .5 + Math.random() * 1.4 * (1.3 - this.lv.dodge * .5); return true;
  }
  wander() {
    const here = () => ({ x: 0, y: Here.DECKS ? someFloor(0, 0, Math.random) : 0, z: 0 });
    const me = this.me, g = this.game, foe = this.foes()[0], b = me.body, star = Gifts.forBrain(this); if (star && this.goTo({ x: star.x, y: star.y, z: star.z }, 'fetch')) { star.claimed = this; this.fetching = star; return; }
    const kit = MedKits.forBrain(this); if (kit && this.goTo({ x: kit.x, y: kit.y, z: kit.z }, 'fetch')) { kit.claimed = this; this.fetching = kit; return; }
    if (me.held === 'rookie' && !(me.special && me.paint > 0)) {
      let best = null, bd = 15 + this.lv.see * .35; for (const h of g.hidden) { if (h.gone || h.claimed && h.claimed !== this) continue; const d = Math.hypot(h.x - b.x, h.z - b.z); if (d < bd && Math.random() < .7) { bd = d; best = h; } }
      if (best && this.goTo({ x: best.x, y: best.y, z: best.z }, 'fetch')) { best.claimed = this; this.fetching = best; return; }
    }
    const pull = clamp(this.lv.hunt * .5 + this.bored / 90 * (.6 + this.lv.hunt)), other = g.fighters.find(f => f.brain && f !== me && f !== foe && !f.out); let p = null;
    if (foe && Math.random() < pull) p = Paths.around(foe.body, 5 + 14 * (1 - clamp(this.bored / 45)), 24 - 12 * clamp(this.bored / 45)); if (!p) { const s = Math.random() < .5 ? pick(Here.SPOTS) : null; p = s ? { x: s[1], y: s[2] ?? Here.ground(s[1], s[3]), z: s[3] } : Paths.around(here(), 6, Here.ROAM); }
    if (p && other && Math.hypot(p.x - other.body.x, p.z - other.body.z) < 8) p = Paths.around(here(), 6, Here.ROAM) || p; if (p) this.goTo(p, 'roam');
  }
  think(dt) {
    const me = this.me, b = me.body, w = this.want, lv = this.lv, game = this.game; this.t += dt; w.x = w.z = 0; w.speed = 0; w.jump = w.fire = false; w.duck = false; this.bored += dt; this.rest -= dt; this.sideFor -= dt; this.duck -= dt; this.quiet = Math.max(0, (this.quiet || 0) - dt);
    if ((this.lookIn -= dt) < 0) {
      this.lookIn = .1; let best = null, top = 0; for (const f of this.foes()) { const s = this.quiet > 0 ? 0 : this.spot(f) * (f === this.target ? 1.3 : 1); if (s > top) { top = s; best = f; } }
      if (best) { if (best !== this.target) { this.target = best; this.notice *= .5; } this.notice = Math.min(1.2, this.notice + .1 / lv.react * top); const f = best.body; if (this.notice >= 1) { if (!this.sees) { this.since = 0; this.rest = Math.max(this.rest, lv.react * .35); } if (this.lost > 2.5) this.off = [Math.random() < .5 ? -1 : 1, .2]; this.sees = true; this.lost = 0; this.last = { x: f.x, y: f.y, z: f.z, vx: f.vx, vz: f.vz }; this.bored = 0; } }
      else { this.notice = Math.max(0, this.notice - .06); this.sees = false; }
    }
    if (!this.sees) this.lost += dt; else this.since += dt; const foe = this.target;
    if (this.sees && !['fight', 'cover'].includes(this.state)) { this.state = 'fight'; this.path = null; }
    if (foe && (foe.out || foe.gone)) { this.target = null; this.sees = false; this.last = null; if (this.state !== 'fetch') { this.state = 'roam'; this.path = null; } }
    let yaw = me.yaw, pitch = 0, quick = 3.4;
    if (this.state === 'fight' && this.target) {
      const f = this.last, e = me.see(), dx = f.x - b.x, dz = f.z - b.z, d = Math.hypot(dx, dz) || 1, g = me.stats, best = g.far;
      if (this.lost > .7) { this.state = 'chase'; this.path = null; }
      else {
        const fx = dx / d, fz = dz / d; if (this.sideFor < 0) { this.side = Math.random() < .5 ? 1 : -1; this.sideFor = .7 + Math.random() * 1.5; if (Math.random() < .22 && d > 9) this.duck = .8 + Math.random(); this.hold = Math.random() < .28; }
        if (this.flanking) { if (this.arrived(.6) || (this.flanking += dt) > 6) { this.flanking = 0; this.path = null; } else this.follow(5.2 * lv.speed); }
        else if (d > best * 1.05) { if (!this.path || (this.repath = (this.repath || 0) - dt) < 0) { this.repath = 1.1; this.goTo({ x: f.x, y: f.y, z: f.z }); } this.follow(5.2 * lv.speed); if (Math.random() < lv.dodge) this.strafe(fx, fz); }
        else { this.path = null; if (d < Math.min(6, best * .45)) { const y = Paths.march(b.x, b.y, b.z, b.x - fx, b.z - fz); if (y !== null) { w.x -= fx * .9; w.z -= fz * .9; } } if (!this.hold) this.strafe(fx, fz); w.speed = 3.9 * lv.speed; }
        const l = Math.hypot(w.x, w.z); if (l > 1) { w.x /= l; w.z /= l; } w.duck = this.duck > 0; if (this.sees && !this.hold && b.on && Math.random() < lv.dodge * .10 * dt * 10 && d < 22) w.jump = true;
        const m = this.target.middle(Brain.a), far = m.distanceTo(e), t = far / g.speed, grav = me.held === 'harpy' ? Paint.GRAVITY * .35 : Paint.GRAVITY, [ox, oy] = this.off;
        const ax = m.x + f.vx * t + fz * ox - e.x, az = m.z + f.vz * t - fx * ox - e.z, ay = m.y + oy + .5 * grav * t * t - e.y; yaw = Math.atan2(ax, az); pitch = Math.atan2(ay, Math.hypot(ax, az)); quick = 7.5; this.far = far; this.across = Math.abs(f.vx * fz - f.vz * fx);
        const on = Math.abs(turn(me.yaw, yaw)) < .07 && Math.abs(me.pitch - pitch) < .07; if (this.sees && on && this.rest <= 0 && game.mayShoot(this) && this.target.safe < .35) { if (this.burst <= 0) { this.burst = Math.max(1, Math.round(lerp(lv.burst[0], lv.burst[1], Math.random()) * (me.held === 'howler' ? 2.4 : g.gap > .6 ? .4 : 1))); } if (me.wait > 0) ; else if (!this.clearShot()) { if ((this.jam = (this.jam || 0) + dt) > .3) { this.jam = 0; this.nextShot(); if ((this.tries = (this.tries || 0) + 1) > 2) { this.tries = 0; this.flank(); } } } else { this.jam = this.tries = 0; w.fire = true; me.yaw = yaw; me.pitch = pitch; this.nextShot(); if (--this.burst <= 0) { this.rest = lerp(lv.rest[0], lv.rest[1], Math.random()); if (++this.peeks > 1 && Math.random() < lv.dodge * .55) { this.peeks = 0; this.takeCover(); } } } }
      }
    }
    else if (this.state === 'cover') {
      if (this.arrived(.7)) { this.path = null; w.duck = true; this.hideFor -= dt; if (this.hideFor < 0) { this.state = this.sees ? 'fight' : 'chase'; this.lost = Math.min(this.lost, 1); } } else this.follow(6.4 * lv.speed); if (this.last) { yaw = Math.atan2(this.last.x - b.x, this.last.z - b.z); quick = 4.5; if (!this.arrived(.7) && b.speed > 4.4) yaw = Math.atan2(w.x, w.z); }
    }
    else if (this.state === 'chase' && this.last) {
      if (!this.path) { const p = this.last; if (!this.goTo({ x: p.x + p.vx * .8, y: p.y, z: p.z + p.vz * .8 }) && !this.goTo(p)) this.state = 'search'; } this.follow((this.lost > 4 ? 4.2 : 5.4) * lv.speed); if (this.arrived(1.4) || this.lost > 14) { this.state = 'search'; this.path = null; this.looks = 2 + Math.floor(Math.random() * 2); }
      const near = Math.hypot(this.last.x - b.x, this.last.z - b.z) < 13; yaw = near ? Math.atan2(this.last.x - b.x, this.last.z - b.z) : Math.atan2(w.x, w.z); quick = 4.2;
    }
    else if (this.state === 'search') {
      if (!this.path || this.arrived(1)) { this.path = null; if ((this.gaze = (this.gaze ?? .8) - dt) < 0) { this.gaze = .5 + Math.random() * .9; if (this.looks-- <= 0) this.state = 'roam'; else { const p = Paths.around(this.last || b, 3, 11); if (p) this.goTo(p, 'search'); } } yaw = me.yaw + Math.sin(this.t * 1.7) * 1.4; quick = 2.4; } else { this.follow(3.9 * lv.speed); yaw = Math.atan2(w.x, w.z) + Math.sin(this.t * 1.3) * .6; }
    }
    else {
      if (this.state === 'fetch') { const h = this.fetching; if (!h || h.gone || this.arrived(.45)) { if (h && h.claimed === this) h.claimed = null; this.state = 'roam'; this.path = null; } }
      if (!this.path || this.arrived(1.3) && this.state !== 'fetch') { if ((this.think2 = (this.think2 || 0) - dt) < 0) { this.think2 = .35; this.wander(); } }
      this.follow((this.state === 'fetch' ? 5.6 : this.bored > 25 ? 5.6 : 4.3) * lv.speed); if (w.speed) yaw = Math.atan2(w.x, w.z) + Math.sin(this.t * .9) * .55 * (this.state === 'fetch' ? .3 : 1); quick = 3;
    }
    if (me.held === 'rookie' && me.special && me.paint > 0 && me.wait <= 0) me.swap();
    this.unstick(dt); for (const f of game.fighters) if (f !== me && !f.gone) { const dx = b.x - f.body.x, dz = b.z - f.body.z, d = Math.hypot(dx, dz); if (d < 1.1 && d > .01) { w.x += dx / d * (1.1 - d); w.z += dz / d * (1.1 - d); } }
    const most = quick * (.75 + lv.speed * .4) * dt, dy = turn(me.yaw, yaw), dp = pitch - me.pitch; me.yaw += clamp(dy * (1 - Math.exp(-11 * dt)), -most, most); me.pitch += clamp(dp * (1 - Math.exp(-11 * dt)), -most, most);
    me.mood = this.state === 'fight' ? 'focus' : 'calm'; me.aim = this.state === 'fight' || this.state === 'chase' && this.lost < 5 || this.state === 'search' ? 1 : b.speed > 4.6 ? 0 : .55; return w;
  }
  nextShot() {
    const me = this.me, g = me.held, foe = this.target, odds = this.lv.hit * lerp(1.15, .40, smooth(7, g === 'harpy' ? 60 : 34, this.far)) * (1 - .55 * clamp(this.across / 4.6)) * smooth(.2, 1.7, this.since) * (foe.body.crouch > .5 ? .75 : 1) * (me.flinch > .1 ? .3 : 1) * ({ howler: .42, piranha: 1.3, harpy: 1.7, coconut: 1.25 }[g] || 1), s = Math.random() < .5 ? -1 : 1;
    if (Math.random() < odds) this.off = [(Math.random() - .5) * .2, (Math.random() - .5) * .4]; else { const wide = g === 'coconut' ? 3.3 : .46 + (g === 'piranha' ? this.far * .075 : 0); this.off = [s * (wide + Math.random() * .85), (Math.random() - .45) * .9]; }
  }
  clearShot() {
    const e = this.me.see(), d = this.me.look, far = this.target ? this.target.middle(Brain.a).distanceTo(e) : 20, h = Touch.ray(e.x, e.y, e.z, d.x, d.y, d.z, far); if (h && h.t < Math.min(far * .55, 5)) return false;
    for (const f of this.game.fighters) if (f !== this.me && f !== this.target && !f.gone && !f.out && f.struck(e, d, far, .15)) return false;
    if (Camp.on) { if (Camp.man.struck(e, d, far + 14, .40)) return false; if (this.me.held === 'coconut' && this.target) { const m = Camp.man.middle(), t = this.target.middle(Brain.a); if (Math.hypot(m.x - t.x, m.z - t.z) < GUNS.coconut.splash + 1.6) return false; } }
    for (const p of Passengers.known) { if (p.struck(e, d, far + 14, .30)) return false; if (this.me.held === 'coconut' && this.target && Math.hypot(p.body.x - this.target.body.x, p.body.z - this.target.body.z) < CRUISE.near + 1.2 && Math.abs(p.body.y - this.target.body.y) < 2) return false; } return true;
  }
}
Brain.a = V3(); Brain.b = V3();
