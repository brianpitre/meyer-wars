class Body {
  constructor() { this.r = .33; this.put(0, 0, 0); }
  put(x, y, z) { this.x = x; this.y = y; this.z = z; this.vx = this.vy = this.vz = 0; this.on = true; this.crouch = 0; this.lag = 0; this.wade = 0; this.walked = 0; this.bump = false; return this; }
  get tall() { return lerp(1.72, 1.14, this.crouch); }
  floor(up) { return Walk.floor(this.x, this.z, this.y + up, .2); }
  move(dt, wx, wz, speed, jump, duck) {
    let news = ''; const low = duck || (this.crouch > .3 && Walk.ceiling(this.x, this.z, this.y + 1.0, .2) < this.y + 1.74); this.crouch = damp(this.crouch, low ? 1 : 0, 12, dt); if (this.crouch < .01) this.crouch = 0;
    const sea = this.sea = seaAt(this.x, this.z, this.y), deep = sea - this.y; this.wade = deep > .08 && (Here.tide || Here.ground(this.x, this.z) < sea) ? smooth(.08, .55, deep) : 0; speed *= lerp(1, .52, this.crouch) * lerp(1, .62, this.wade);
    const k = 1 - Math.exp(-(this.on ? 13 : 2.6) * dt); this.vx += (wx * speed - this.vx) * k; this.vz += (wz * speed - this.vz) * k;
    if (jump && this.on && this.crouch < .5) { this.vy = 5.2 * lerp(1, .8, this.wade) * (this.spring || 1); this.on = false; news = 'jump'; }
    const ox = this.x, oz = this.z; this.x += this.vx * dt; this.z += this.vz * dt; this.bump = Walk.push(this, this.r, this.tall, this.on ? .45 : .22); Here.fence(this);
    const mx = this.x - ox, mz = this.z - oz; if (this.bump && dt > 0) { this.vx = lerp(this.vx, mx / dt, .5); this.vz = lerp(this.vz, mz / dt, .5); }
    const f = this.floor(this.on ? .45 : .12);
    if (this.on) { if (f > this.y - .5) { this.lag += f - this.y; this.y = f; this.vy = 0; const d = Math.hypot(mx, mz); this.walked += d; this.pace = (this.pace || 0) + d; if (this.pace > lerp(1.35, 2.0, clamp(speed / 7))) { this.pace = 0; news = 'step'; } } else { this.on = false; this.vy = 0; } }
    else {
      const top = this.vy > 0 ? Walk.ceiling(this.x, this.z, this.y + 1.0, .2) : 99; this.vy -= 12 * dt; this.y += this.vy * dt; if (this.y + this.tall > top) { this.y = top - this.tall; this.vy = Math.min(0, this.vy); }
      if (this.y <= f && this.vy <= 0) { this.fell = -this.vy; this.lag += clamp((this.y - f) + this.vy * .018, -.25, 0); this.y = f; this.on = true; this.vy = 0; this.pace = 0; news = 'land'; }
    }
    this.lag = damp(this.lag, 0, 14, dt); return news;
  }
  get speed() { return Math.hypot(this.vx, this.vz); }
  get eye() { return lerp(1.60, 1.02, this.crouch); }
}
function nudge(b, dx, dz) { const x = b.x, z = b.z; b.x += dx; b.z += dz; Walk.push(b, b.r, b.tall, .45); if (b.on && b.floor(.45) < b.y - .5) { b.x = x; b.z = z; } }
class Fighter {
  constructor(guy, slot) {
    this.guy = guy; this.slot = slot; this.name = guy.name; this.color = Mold.lin(guy.paint).slice(); this.person = new People.Person(guy); this.body = new Body(); this.guns = { rookie: Guns.make('rookie', guy.paint) }; this.eyeAt = V3(); this.look = V3(); this.fresh();
  }
  fresh() {
    this.yaw = this.pitch = 0; this.hits = []; this.safe = 0; this.out = 0; this.gone = false; this.wait = 0; this.kick = 0; this.flinch = 0; this.aim = 1; this.mood = 'focus'; this.special = null; this.paint = 0; this.held = 'rookie'; this.shots = this.landed = this.lastLanded = 0; this.brain = null; this.stance = null; this.wear = 1; this.lastShot = 99; this.swapping = 0; this.fright = 0; this.jitter = 0;
    this.hp = 0; this.down = this.ghost = false; this.rise = 0; this.home = null; this.press = 0;
    Object.assign(this, Gifts.blank()); this.person.share.veil.value.set(0, 0);
    this.strikes = 0; this.grace = 0; this.victims = []; this.jailed = 0; this.sits = false;
    this.net = false; this.gave = -9;
    this.hopper = null; this.endless = false; this.boost = 1; this.body.spring = 1; this.rooted = false;
    this.person.clean(); this.person.hold(this.guns.rookie); this.person.share.safe.value = 0; this.person.group.visible = true;
  }
  get id() { return this.held; }
  get stats() { return GUNS[this.held]; }
  get gun() { return this.guns[this.held] ||= Guns.make(this.held, this.guy.paint); }
  get left() { return this.endless ? Infinity : this.held === 'rookie' ? this.hopper ?? Infinity : this.paint; }
  take(id) { this.special = id; this.paint = GUNS[id].paint; this.draw(id); }
  draw(id) { if (id === this.held && this.person.gun === this.gun) return; this.held = id; this.person.hold(this.gun); this.wait = Math.max(this.wait, .32); this.swapping = 1; }
  swap() { if (this.held !== 'rookie') this.draw('rookie'); else if (this.special && this.paint > 0) this.draw(this.special); else return false; return true; }
  see() { const b = this.body; this.eyeAt.set(b.x, b.y + b.eye * this.guy.tall - b.lag, b.z); this.look.set(Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), Math.cos(this.yaw) * Math.cos(this.pitch)); return this.eyeAt; }
  middle(o = V3()) { const b = this.body; return o.set(b.x, b.y + lerp(1.12, .70, b.crouch) * this.guy.tall, b.z); }
  canBeHit() { return !this.gone && !this.out && !(this.warp > 0); }
  struck(o, d, far, fat) { return this.person.struck(o, d, far, fat); }
  tick(dt) { this.safe = Math.max(0, this.safe - dt); this.grace = Math.max(0, this.grace - dt); this.wait = Math.max(0, this.wait - dt); this.kick = damp(this.kick, 0, 16, dt); this.flinch = damp(this.flinch, 0, 5, dt); this.swapping = Math.max(0, this.swapping - dt * 3.2); this.lastShot += dt; this.gun.tick(dt); }
  pose(dt, time = 0) {
    const b = this.body, S = this.person.share.safe; S.value = this.safe > 0 && !this.out ? .10 + .10 * Math.sin(time * 14) + .06 : 0;
    const j = this.jitter * .016, up = this.flies; this.person.pose({ x: b.x + Math.sin(time * 91) * j, y: b.y, z: b.z + Math.sin(time * 77 + 1) * j, fright: this.fright, yaw: this.yaw, pitch: up ? 0 : this.pitch, vx: up ? 0 : b.vx, vz: up ? 0 : b.vz, aim: up ? 0 : this.aim, crouch: b.crouch, air: up || b.on ? 0 : 1, ground: !up && !this.perch && !this.sits, lean: this.lean, bank: this.bank, kick: this.kick, flinch: this.flinch, out: this.out && !up && !this.jailed ? 1 : 0, stance: up ? Moves.fly(time + this.slot * 1.7, this.rush) : this.stance && this.stance(time + this.slot * 1.7), wear: this.wear, mood: this.fright ? 'shock' : this.flinch > .35 ? 'ouch' : this.out ? 'worry' : this.mood }, dt);
  }
}
