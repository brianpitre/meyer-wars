const Pack = (() => {
  const any = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), probe = { x: 0, y: 0, z: 0 };
  let scene, kennel = {}, out = [], marley = null, on = {}, lv = HORDE.levels.medium, built = false;
  const W = { you: null, toy: null, unseen: false, last: { x: 0, y: 0, z: 0 }, pit: null, cloud: null, safe: false };
  const through = (a, t, c, R) => { const dx = t.x - a.x, dz = t.z - a.z, l = dx * dx + dz * dz, u = l > 1e-9 ? clamp(((c.x - a.x) * dx + (c.z - a.z) * dz) / l) : 0; return Math.hypot(a.x + dx * u - c.x, a.z + dz * u - c.z) < R; };
  function crowd(p) { const there = out.filter(d => d.state === 'pit' && d.hole === p); if (there.length > 2) there.sort((a, b) => a.left - b.left)[0].left = 0; }
  class Mutt extends Strays.Animal {
    constructor(key) {
      const B = BREEDS[key], d = new Beasts.Dog(B.kind), S = d.size; super(d, B.name, B.tint, clamp(.22 * S, .16, .30), .72 * S, .46 * S);
      this.key = key; this.breed = B; this.S = S; this.deep = clamp(S ** -1.15, .6, 1.7); this.seed = Math.random() * 9; this.reach = .22 * S; this.state = 'off'; this.gone = true; this.took = 0;
    }
    get name() { const n = this.need; return n > 0 && !this.beat ? `${this.called} · ${n} more` : this.called; } set name(v) { this.called = v; }
    get need() { return Math.max(0, Math.ceil(this.breed.hits - this.took)); }
    way(p) { return Paths.find(this.body, p, null, true) || Paths.find(this.body, p); }
    fresh(p, yaw) { this.put(p, yaw); this.took = 0; this.bit = 0; this.cool = any(0, .5); this.think = 0; this.straight = false; this.gone = false; this.flew = any(2, 6); this.woof = any(.4, 3); this.side = any(-1, 1); this.runs = 0; this.shy = 0; this.more = 0; this.yap = 0; this.quit = this.beat = false; this.then = 'come'; this.be('come'); }
    leave() { if (this.gone || this.beat) return; this.beat = true; if (this.state === 'fly') this.quit = true; else if (this.state === 'pit' || this.state === 'climb') this.then = 'off'; else if (this.state !== 'off') this.shoo(); }
    chase(dt, x, y, z, speed, every = .35) {
      const b = this.body, d = Math.hypot(x - b.x, z - b.z);
      if ((this.think -= dt) < 0) { this.think = every + Math.random() * .2; this.straight = d < 2.2 || d < 12 && Paths.march(b.x, b.y, b.z, x, z) !== null; if (!this.straight && (!this.path || this.arrived(1) || Math.hypot(this.goal.x - x, this.goal.z - z) > 2.5) && !this.goTo({ x, y, z })) this.straight = true; }
      if (this.straight) this.head(x, z, speed); else this.follow(speed); return d;
    }
    flee(from, min, max) {
      let best = null, most = -99; const b = this.body; for (let k = 0; k < 8; k++) { const p = Paths.around(b, min, max); if (!p) continue; const a = Math.abs(turn(Math.atan2(p.x - b.x, p.z - b.z), Math.atan2(from.x - b.x, from.z - b.z))), s = Math.min(28, far(p, from)) + a * 5 + Math.random() * 4; if (s > most) { most = s; best = p; } }
      this.path = null; if (best) this.goTo(best);
    }
    shoo() { this.flee(W.you.body, 16, 32); this.be('off', 8); }
    spook(c, sec) { if (this.gone || this.beat || ['off', 'pit', 'climb'].includes(this.state)) return false; this.shy = sec * any(.85, 1.2); if (this.state !== 'fly') this.bolt(c); return true; }
    bolt(c) { this.flee(c, 11, 20); this.be('scared', this.shy); this.shy = 0; this.woof = any(0, .45); }
    takeOff(y) {
      const b = this.body, a = Math.atan2(b.x - y.x, b.z - y.z) + any(-.6, .6), i = Paths.near(y.x + Math.sin(a) * 1.7, y.y, y.z + Math.cos(a) * 1.7); if (i < 0) return false;
      const t = Paths.spot(i), L = far(b, t); if (L < 4.5 || L > 17 || Math.abs(t.y - b.y) > 2.6 || t.y < Here.WATER + .02 || far(t, y) > 3.2 || Pits.at(t.x, t.z, .5)) return false;
      const high = clamp(1.3 + L * .09, 1.7, 2.6); for (let k = 1; k < 12; k++) { const u = k / 12, x = lerp(b.x, t.x, u), z = lerp(b.z, t.z, u), h = lerp(b.y, t.y, u) + high * Math.sin(u * Math.PI) ** .85; if (Walk.floor(x, z, h + 4, .25) > h - .12) return false; probe.x = x; probe.y = h; probe.z = z; if (Walk.push(probe, .3, .7 * this.S, 0)) return false; }
      this.from = { x: b.x, y: b.y, z: b.z }; this.to = t; this.high = high; this.long = L / 7.2; this.quit = false; this.path = null; this.be('fly'); this.woof = 0; return true;
    }
    tick(dt) {
      const you = W.you, b = this.body, w = this.want, y = you.body, S = this.S, A = this.act = { wag: 0, perk: .5 }, dx = y.x - b.x, dz = y.z - b.z, d = Math.hypot(dx, dz) || .01, to = Math.atan2(dx, dz), sp = this.breed.speed * (this.sore > 0 ? .55 : 1);
      w.x = w.z = w.speed = 0; w.jump = false; this.since += dt; this.left -= dt; this.sore = Math.max(0, this.sore - dt); this.cool -= dt; this.flew -= dt; this.hop = 0; let face = null, swift = 8, free = false;
      const s = this.state, hunting = s === 'come' || s === 'lunge' || s === 'back' || s === 'lost';
      const p = s === 'climb' || s === 'fly' ? null : Pits.under(b), mine = !!p && p === W.pit;
      if (p && s !== 'pit' && (!mine || s === 'off')) { this.then = s === 'off' ? 'off' : 'come'; this.hole = p; this.path = null; this.be('pit', s === 'off' ? .7 : this.breed.flies ? 1.3 : any(3.2, 4.6)); this.woof = .2; if (s !== 'off') on.fell?.(this); crowd(p); }
      else if (s === 'pit' && mine && this.then !== 'off') { this.be('come'); this.cool = .4; }
      if (hunting && W.toy && far(b, W.toy) < W.toy.reach && !(W.cloud && far(W.toy, W.cloud) < W.cloud.r)) this.be('toy'); else if (hunting && s !== 'lost' && W.unseen) { this.be('lost', any(.5, 1.4)); this.spot = null; this.path = null; }
      switch (this.state) {
        case 'come': {
          A.open = .3; if ((this.woof -= dt) < 0) { const V = Sound.VOICE[this.key]; if (!(this.more > 0)) { this.more = Math.round(any(V.n[0] - .49, V.n[1] + .49)); this.sung = 0; } this.more--; this.woof = this.more > 0 ? V.gap * any(.9, 1.15) : any(4.5, 10.5) * (W.safe ? .55 : 1); if (d < 28) Sound.play.bark(b.x, b.z, this.key, this.sung++); this.yap = clamp(V.long * .85, .1, .42); }
          if ((this.yap -= dt) > 0) A.open = 1;
          if (W.safe) { const c = W.cloud, r = c.r + 1.1 + b.r, e = Math.atan2(b.x - c.x, b.z - c.z) + (this.side < 0 ? -.55 : .55); this.chase(dt, c.x + Math.sin(e) * r, c.y, c.z + Math.cos(e) * r, sp * (far(b, c) > r + 2 ? 1 : .5)); break; }
          if (W.cloud && through(b, y, W.cloud, W.cloud.r + b.r + .3)) { const c = W.cloud, r = c.r + 1.1 + b.r, at = Math.atan2(b.x - c.x, b.z - c.z), e = at + clamp(turn(at, Math.atan2(y.x - c.x, y.z - c.z)), -.6, .6); this.chase(dt, c.x + Math.sin(e) * r, c.y, c.z + Math.cos(e) * r, sp); break; }
          const high = y.y - b.y; if (d < 1.3 + this.reach && high > -1.2 && high < 1.9 && this.cool < 0 && b.on) { this.be('lunge', .56); this.bit = 0; this.jumpTo = clamp(high, 0, 1.7); break; }
          if (mine) { if (d > .45 + this.reach) this.head(y.x, y.z, sp * .8); break; }
          if (this.breed.flies && this.flew < 0 && b.on) { this.flew = 1.2; if (d > 6 && d < 17 && this.takeOff(y)) break; }
          const k = smooth(2.2, 7, d), a = Math.atan2(-dx, -dz) + this.side * .7 * k, r = .9 * k; this.chase(dt, y.x + Math.sin(a) * r, y.y, y.z + Math.cos(a) * r, sp); break; }
        case 'lunge': {
          face = to; swift = 16; const u = this.since / .44; A.open = 1; A.perk = 1; A.air = u < 1 ? 1 : 0; this.hop = (.26 * S + this.jumpTo) * Math.sin(clamp(u) * Math.PI) ** .8; if (u < .75 && d > .5 + this.reach) this.head(y.x, y.z, sp * 1.35);
          if (!this.bit && u > .4 && u < 1 && d < 1.05 + this.reach && Math.abs(y.y + .7 - (b.y + this.hop)) < 1.5) { this.bit = 1; on.bite(this); }
          if (this.left < 0) { this.cool = any(1.1, 2.0); this.be('back', any(.9, 1.5)); this.backTo = to + Math.PI + (Math.random() < .5 ? 1 : -1) * any(.5, 1.3); } break; }
        case 'back': { const e = this.backTo; w.x = Math.sin(e); w.z = Math.cos(e); w.speed = sp * .75; A.wag = .6; if (this.left < 0 || d > 6.5 || this.stuck > .4) this.be('come'); break; }
        case 'scared': {
          A.low = 1; A.perk = 0; if (this.woof > -9 && (this.woof -= dt) < 0) { this.woof = -99; if (d < 30) Sound.play.yip(b.x, b.z, this.deep * 1.1); }
          if (this.path && !this.arrived(1.2) && this.stuck < .8) this.follow(sp * 1.35); else if (!this.path && this.since < 1.6) { w.x = -dx / d; w.z = -dz / d; w.speed = sp * 1.35; } else face = to;
          if (this.left < 0) { this.be('come'); this.cool = any(.2, .9); } break; }
        case 'off': {
          A.low = 1; A.perk = 0; if (this.path) this.follow(sp * 1.2); else { w.x = -dx / d; w.z = -dz / d; w.speed = sp * 1.2; }
          if (this.left < 0 || this.arrived(1.2) || this.stuck > 1) { if (this.away > 34 || !this.beast.group.visible || this.runs > 1) this.gone = true; else { this.runs++; this.shoo(); } } break; }
        case 'toy': {
          const t = W.toy; if (!t) { this.be('come'); this.cool = any(.2, 1); break; } const e = far(b, t), a = this.seed * 2.4, r = .7 + (this.seed % 1) * .5; A.wag = 1; A.perk = 1;
          if (e > r + .6 || !t.down) this.chase(dt, t.x + Math.sin(a) * r, t.y, t.z + Math.cos(a) * r, sp * 1.1, .25);
          else { face = Math.atan2(t.x - b.x, t.z - b.z); const q = (this.since * 1.3 + this.seed) % 2.2; if (q < 1.2) A.bow = 1; else this.hop = .16 * S * Math.abs(Math.sin((q - 1.2) * Math.PI * 2)); if ((this.woof -= dt) < 0) { this.woof = any(.7, 2); Sound.play.yip(b.x, b.z, this.deep * .9); } } break; }
        case 'lost': {
          A.sniff = b.speed < .4 ? 1 : 0; A.perk = 0; if (!W.unseen) { this.be('come'); this.cool = any(.2, .9); break; }
          if (this.left < 0 || !this.spot) { this.be('lost', any(1.6, 3.2)); const a = any(0, TAU), r = any(1, 5); this.spot = { x: W.last.x + Math.sin(a) * r, y: W.last.y, z: W.last.z + Math.cos(a) * r }; this.think = 0; }
          if (far(b, this.spot) > .8) this.chase(dt, this.spot.x, this.spot.y, this.spot.z, 2.0, .6); break; }
        case 'pit': {
          const p = this.hole, c = Math.hypot(b.x - p.x, b.z - p.z); face = to; A.perk = 1; if (c > p.r * .36) this.head(p.x, p.z, 1.7);
          else { const q = (this.since * 1.5 + this.seed) % 1.9; if (q < .5) { this.hop = .40 * S * Math.sin(q / .5 * Math.PI); A.air = 1; if (this.breed.flies) A.fly = 1; } else if (q > 1.05 && q < 1.25) { A.open = 1; if (!this.yapped) { this.yapped = true; Sound.play.yip(b.x, b.z, this.deep); } } else this.yapped = false; A.look = { turn: clamp(turn(this.yaw, to), -.9, .9), nod: -.5 }; }
          if (this.left < 0) { const o = Pits.out(p, b, this.then === 'off' ? null : y); if (o) { this.from = { x: b.x, y: b.y, z: b.z }; this.to = o; this.be('climb', .6); } else this.left = .5; } break; }
        case 'climb': {
          free = true; const u = clamp(this.since / .6), f = this.from, t = this.to, e = smooth(0, 1, u); b.x = lerp(f.x, t.x, e); b.z = lerp(f.z, t.z, e); b.y = lerp(f.y, t.y, e); this.hop = .45 * Math.sin(u * Math.PI); A.air = 1; if (this.breed.flies) A.fly = 1; face = Math.atan2(t.x - f.x, t.z - f.z);
          if (u >= 1) { b.put(t.x, t.y, t.z); if (this.then === 'off') this.shoo(); else { this.be('come'); this.cool = .6; } } break; }
        case 'fly': {
          free = true; const u = clamp(this.since / this.long), f = this.from, t = this.to; b.x = lerp(f.x, t.x, u); b.z = lerp(f.z, t.z, u); b.y = lerp(f.y, t.y, u); this.hop = this.high * Math.sin(u * Math.PI) ** .85; A.fly = u < .93 ? 1 : 0; A.air = 1; A.perk = 1; A.open = .5; face = Math.atan2(t.x - f.x, t.z - f.z);
          if ((this.woof -= dt) < 0) { this.woof = .5; Sound.play.flap(b.x, b.z); }
          if (u >= 1) { b.put(t.x, t.y, t.z); this.flew = any(5, 9); if (this.quit) this.shoo(); else if (this.shy > 0 && W.cloud) this.bolt(W.cloud); else { this.be('come'); this.cool = .15; } } break; }
      }
      if (free) { this.yaw = turn(0, this.yaw + clamp(turn(this.yaw, face) * (1 - Math.exp(-10 * dt)), -8 * dt, 8 * dt)); this.ahead = 0; this.spin = 0; this.stuck = 0; }
      else { const news = this.move(dt, face, swift, w.jump); if (!b.on && !this.hop) A.air = 1; if (news === 'step' && b.speed > 2 && d < 14) Sound.play.step(Here.FEET[Touch.ray(b.x, b.y + .3, b.z, 0, -1, 0, .7)?.kind] || 'dirt', b.x, b.z, .3); }
      if (!A.look && d < 12 && !A.sniff && !W.unseen && ['come', 'lunge', 'back', 'pit'].includes(this.state)) { const o = turn(this.yaw, to); if (Math.abs(o) < 1.6) A.look = { turn: clamp(o, -.95, .95), nod: -clamp(Math.atan2(1.5 - .66 * S, Math.max(.6, d)), -.2, .55) }; }
    }
    pose(dt) { const b = this.body, up = this.state === 'fly' || this.state === 'climb' || this.aloft; this.beast.pose({ x: b.x, y: b.y - b.lag + this.hop, z: b.z, yaw: this.yaw, speed: Math.abs(this.ahead) < .06 ? 0 : this.ahead, turning: this.spin, ...(up ? { ground: false } : {}), ...this.act }, dt); this.lift = b.y - b.lag + this.hop; }
    painted(b, hit, d) {
      this.mark(b, hit, d, .062 * clamp(this.S, .8, 1.3)); if (Game.state !== 'play' || this.state === 'off' || this.gone || this.beat) return; this.took += on.power(b); this.sore = .45;
      if (this.took >= this.breed.hits) { Sound.play.yip(this.body.x, this.body.z, this.deep); on.shooed(this); this.leave(); }
      else if (Math.random() < .5) Sound.play.yip(this.body.x, this.body.z, this.deep * 1.15);
    }
  }
  const STREETS = Object.keys(Plan.STREETS);
  function onRoad(x, z, keep = 1.25) { let best = null; for (const n of STREETS) { const p = Plan.nearest(n, x, z); if (!best || p.d < best.d) best = p; } const k = Math.min(best.d, keep) * best.side, X = best.x - best.tz * k, Z = best.z + best.tx * k; return { x: X, y: Here.ground(X, Z), z: Z, off: best.d }; }
  const snug = new Map(), TIGHT = [0, 3, 400]; let wide = false;
  function tight(x, y, z) {
    if (Pits.at(x, z, 2.6)) return 0; const key = Math.round(x * 16) * 65536 + Math.round(z * 16); let v = snug.get(key); if (v !== undefined) return v;
    const pushed = r => { probe.x = x; probe.y = y; probe.z = z; return Walk.push(probe, r, 2.3, .3) ? Math.hypot(probe.x - x, probe.z - z) : 0; }; v = pushed(.78) > .1 ? 2 : pushed(1.05) > .04 ? 1 : 0; snug.set(key, v); return v;
  }
  const roadCost = (x, y, z) => Math.max(0, Plan.toRoad(x, z) + .9) * 2.5 + (Pits.at(x, z, 1.2) ? 30 : wide ? TIGHT[tight(x, y, z)] : 0);
  function roomy(t, up, r) {
    let tight = false; Touch.near(t.x, t.y + up, t.z, r, (p, o) => {
      if (tight) return; const ux = p[o + 3] - p[o], uy = p[o + 4] - p[o + 1], uz = p[o + 5] - p[o + 2], vx = p[o + 6] - p[o], vy = p[o + 7] - p[o + 1], vz = p[o + 8] - p[o + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, L = Math.hypot(nx, ny, nz);
      if (L > 1e-9 && Math.abs(ny) / L > .8 && p[o + 1] - (nx * (t.x - p[o]) + nz * (t.z - p[o + 2])) / ny < t.y + .3) return; tight = true; });
    return !tight;
  }
  class Boss extends Strays.Animal {
    constructor() { const d = new Beasts.Dog(MARLEY.kind); super(d, MARLEY.name, MARLEY.tint, .2, .45, .29); this.small = this.S = d.size; this.boss = true; this.deep = 1.35; this.state = 'off'; this.gone = true; this.seed = 1.7; this.hp = this.full = 1; }
    get name() { return this.called; } set name(v) { this.called = v; }
    get k() { return this.S / this.small; }
    get up() { return this.k > MARLEY.big * .95 && !['shrink', 'friend', 'kiss', 'done'].includes(this.state); }
    grow(S) { this.S = S; this.beast.resize(S); const k = S / this.small; this.body.r = clamp(.2 * k, .2, .7); this.body.high = Math.min(.45 * k, 2.2); this.mid = .29 * k; this.deep = lerp(1.35, .42, clamp((k - 1) / (MARLEY.big - 1))); }
    way(p) { wide = this.k > 2; return Paths.find(this.body, p, roadCost); }
    fresh(p, yaw, hp) { this.put(p, yaw); this.grow(this.small); this.hp = this.full = hp; this.gone = false; this.cool = 0; this.did = ''; this.howled = -99; this.think = 0; this.straight = false; this.aside = null; this.woof = 0; this.shy = 0; this.keep = null; this.be('enter', 16); }
    spook(c, sec) { if (this.gone || !this.up || ['pit', 'climb', 'pounce', 'sneeze'].includes(this.state)) return false; this.path = null; this.aside = null; this.shy = sec; this.be('sneeze', 2.2); this.woof = 0; return true; }
    hunt(dt, y, speed) {
      const b = this.body; if (W.cloud && this.k > 2 && y === W.you.body && far(b, W.cloud) < W.cloud.r + b.r + 2.4 && (W.safe || through(b, y, W.cloud, W.cloud.r + b.r))) return far(b, y);
      if (this.aside) { const a = this.aside; if (Game.clock > a.until || far(b, a) < .7) { this.aside = null; this.path = null; this.think = 0; this.stuck = 0; } else { this.head(a.x, a.z, speed); return far(b, this.aim || a); } }
      else if (this.stuck > .6 && b.bump) { const c = onRoad(b.x, b.z, 0), back = far(b, c) < 1 ? { x: b.x - Math.sin(this.yaw) * 2.2, z: b.z - Math.cos(this.yaw) * 2.2 } : c; this.aside = { x: back.x, z: back.z, until: Game.clock + 1.4 }; this.stuck = 0; this.head(back.x, back.z, speed); return far(b, this.aim || back); }
      if ((this.think -= dt) < 0) { this.think = .5; const g = this.aim = onRoad(y.x, y.z); this.straight = far(b, g) < 2 || Paths.march(b.x, b.y, b.z, g.x, g.z, b.r + .12, Math.max(b.tall, 1.79)) !== null && !Pits.between(b, g, b.r + .3); if (!this.straight && (!this.path || this.arrived(1.5) || far(this.goal, g) > 3) && !this.goTo(g)) this.straight = true; }
      const e = far(b, this.aim); if (e < 1.2) return e; if (this.straight) this.head(this.aim.x, this.aim.z, speed); else this.follow(speed); return e;
    }
    landing(y) {
      const i = Paths.near(y.x, y.y, y.z); if (i < 0) return null; const t = Paths.spot(i); if (far(t, y) > 2 || Math.abs(t.y - y.y) > 1 || t.y < Here.WATER + .05 || Pits.at(t.x, t.z, 1)) return null;
      if (!roomy(t, 1.25, 1.1)) return null; probe.x = t.x; probe.y = t.y; probe.z = t.z; return Walk.push(probe, .78, 2.3, .3) ? null : t;
    }
    choose(y, d) {
      const b = this.body, opts = [], seen = Touch.clear(this.middle(V3()), W.you.middle(V3()));
      if (seen && !W.safe && d > 5 && d < 22 && Paths.march(b.x, b.y, b.z, y.x, y.z, .45) !== null) opts.push('wind', 'wind', 'wind'); if (d < 26) opts.push('barks', 'barks');
      if (d > 4 && d < 17 && !W.safe) { const t = this.landing(y); if (t) { this.to = t; opts.push('crouch', 'crouch'); } } if (Game.clock - this.howled > 26 && out.length < 2) opts.push('howl');
      const fresh = opts.filter(o => o !== this.did), o = this.did = pick(fresh.length ? fresh : opts.length ? opts : ['stalk']);
      if (o === 'wind') { this.be('wind', .95); Sound.play.growl(b.x, b.z); } else if (o === 'barks') { this.be('barks', 2.5); this.woof = 0; } else if (o === 'crouch') this.be('crouch', .75); else if (o === 'howl') { this.be('howl', 2.3); this.howled = Game.clock; this.woof = 0; } else this.be('stalk', any(1, 2));
    }
    tick(dt) {
      const you = W.you, b = this.body, w = this.want, y = you.body, A = this.act = { wag: 0, perk: .6 }, dx = y.x - b.x, dz = y.z - b.z, d = Math.hypot(dx, dz) || .01, to = Math.atan2(dx, dz), K = this.k;
      w.x = w.z = w.speed = 0; w.jump = false; this.since += dt; this.left -= dt; this.sore = Math.max(0, this.sore - dt); this.hop = 0; let face = null, swift = 6, free = false; const s = this.state;
      if (!['pit', 'climb', 'pounce', 'shrink', 'grow'].includes(s)) { const p = Pits.under(b); if (p && K > 2) { this.hole = p; this.path = null; this.be('pit', 3.6); this.woof = .1; on.fell?.(this); } else if (p) { const o = Pits.out(p, b, y); if (o) { this.from = { x: b.x, y: b.y, z: b.z }; this.to = o; this.path = null; this.be('climb', .6); } } }
      switch (this.state) {
        case 'enter': {
          A.wag = .9; A.pant = .4; this.hunt(dt, y, 5.2); if (d < 13 && this.since > 1.2 && Touch.clear(this.middle(V3()), you.middle(V3())) || d < 7 || this.left < 0) { this.be('grow', 3.3); this.woof = 0; this.path = null; on.spotted?.(this); } break; }
        case 'grow': {
          face = to; A.perk = 1; const u = this.since; for (const [i, at] of [.25, .62].entries()) { const k = u - at; if (k > 0 && k < .12) A.open = 1; if (this.woof === i && k > 0) { this.woof++; Sound.play.yip(b.x, b.z, 1.3); } }
          if (u > 1.0) { const g = smooth(1.0, 2.9, u); this.grow(lerp(this.small, this.small * MARLEY.big, g * g * (3 - 2 * g))); A.open = .7; A.look = { turn: 0, nod: -.5 * Math.sin(g * Math.PI) }; if (this.woof === 2) { this.woof++; Sound.play.rumble(b.x, b.z); on.growing?.(this); } }
          if (this.left < 0) { this.grow(this.small * MARLEY.big); on.grown?.(this); this.howled = Game.clock; this.be('stalk', 1.2); } break; }
        case 'stalk': { A.open = .25; A.pant = .3; this.hunt(dt, y, d > 15 ? 7 : 4.4); if (this.left < 0) this.choose(y, d); break; }
        case 'wind': {
          if (this.since < .7) face = to; A.bow = 1; A.wag = 1; A.perk = 1; if (this.left < 0) { this.dir = to; this.hitYou = false; this.be('charge', 2.3); } break; }
        case 'charge': {
          this.dir += clamp(turn(this.dir, to), -1.1 * dt, 1.1 * dt); w.x = Math.sin(this.dir); w.z = Math.cos(this.dir); w.speed = 10.5; face = this.dir; swift = 12; A.open = 1; A.perk = 0;
          if (!this.hitYou && d < 1.0 + b.r && Math.abs(y.y - b.y) < 1.9) { this.hitYou = true; on.bite(this, MARLEY.charge, { x: w.x, z: w.z }, false, 'kiss'); }
          if (this.left < 0 || dx * w.x + dz * w.z < -2.5 || this.stuck > .25 || b.bump && this.since > .35) this.be('tired', this.hitYou ? 1.7 : 2.7); break; }
        case 'sneeze': {
          face = to; A.perk = 0; const u = this.since, back = smooth(0, .95, u), out_ = smooth(.95, 1.10, u);
          A.open = u < .95 ? .2 + .7 * back : 1 - .8 * smooth(1.25, 1.6, u); A.look = { turn: u > 1.45 ? .5 * Math.sin((u - 1.45) * 17) * (1 - smooth(1.5, 2.15, u)) : 0, nod: lerp(-.7 * back, .55, out_) * (1 - smooth(1.3, 1.9, u)) };
          if (u > .95 && u < 1.5) { w.x = -dx / d; w.z = -dz / d; w.speed = 6 * (1 - smooth(1.0, 1.5, u)); }
          if (this.woof === 0 && u > .95) { this.woof = 1; Sound.play.sneeze?.(b.x, b.z); on.sneezed?.(this); }
          if (this.left < 0) { const c = W.cloud || y, ex = b.x - c.x, ez = b.z - c.z, el = Math.hypot(ex, ez) || 1; this.keep = { x: c.x + ex / el * 22, y: b.y, z: c.z + ez / el * 22 }; this.think = 0; this.be('wary', this.shy); } break; }
        case 'wary': { A.low = 1; A.perk = 0; A.pant = .3; this.hunt(dt, this.keep, 5.5); if (this.left < 0) this.be('stalk', any(.6, 1.2)); break; }
        case 'tired': { if (this.since > .25) { A.sit = 1; A.pant = 1; A.wag = .4; } if (this.left < 0) this.be('stalk', any(.8, 1.8)); break; }
        case 'barks': {
          face = to; A.perk = 1; for (const [i, at] of [.35, 1.05, 1.75].entries()) { const k = this.since - at; if (k > 0 && k < .34) A.open = 1; if (this.woof === i && k > 0) { this.woof++; Sound.play.bark(b.x, b.z, this.k > 2 ? 'marley' : this.deep, i); ring(b.x, b.y, b.z); on.barked?.(this); } }
          if (this.left < 0) this.be('stalk', any(1.2, 2.2)); break; }
        case 'crouch': { face = to; A.bow = .7; A.perk = 1; if (this.left < 0) { this.from = { x: b.x, y: b.y, z: b.z }; this.high = 3.4; this.long = .95; this.path = null; this.be('pounce'); Sound.play.jump(b.x, b.z); } break; }
        case 'pounce': {
          free = true; const u = clamp(this.since / this.long), f = this.from, t = this.to; b.x = lerp(f.x, t.x, u); b.z = lerp(f.z, t.z, u); b.y = lerp(f.y, t.y, u); this.hop = this.high * Math.sin(u * Math.PI); A.air = 1; A.open = .8; face = Math.atan2(t.x - f.x, t.z - f.z);
          if (u >= 1) { b.put(t.x, t.y, t.z); on.stomp(this, t); this.be('tired', 1.9); } break; }
        case 'howl': {
          face = to; A.sit = 1; const u = this.since; if (u > .4 && u < 1.9) { A.open = .8; A.look = { turn: 0, nod: -.75 }; } if (this.woof === 0 && u > .45) { this.woof = 1; Sound.play.howl(b.x, b.z); } if (this.woof === 1 && u > 1.5) { this.woof = 2; on.called?.(this); }
          if (this.left < 0) this.be('stalk', any(1, 2)); break; }
        case 'toy': { const t = W.toy; A.perk = 1; A.wag = .6; if (t) { face = Math.atan2(t.x - b.x, t.z - b.z); A.look = { turn: 0, nod: .3, tip: .35 * Math.sin(this.since * 3) }; } if (this.left < 0) this.be('stalk', .6); break; }
        case 'pit': {
          const p = this.hole; face = Math.atan2(b.x - p.x, b.z - p.z); A.perk = 1; A.open = .5; A.look = { turn: .7 * Math.sin(this.since * 2.4), nod: -.2 }; if ((this.woof -= dt) < 0) { this.woof = any(.7, 1.3); Sound.play.yip(b.x, b.z, this.deep * 1.5); }
          if (this.left < 0) { const o = Pits.out(p, b, y, b.r + .5); if (o) { this.from = { x: b.x, y: b.y, z: b.z }; this.to = o; this.be('climb', .7); } else this.left = .5; } break; }
        case 'climb': {
          free = true; const u = clamp(this.since / .7), f = this.from, t = this.to, e = smooth(0, 1, u); b.x = lerp(f.x, t.x, e); b.z = lerp(f.z, t.z, e); b.y = lerp(f.y, t.y, e); this.hop = .9 * Math.sin(u * Math.PI); A.air = 1; face = Math.atan2(t.x - f.x, t.z - f.z);
          if (u >= 1) { b.put(t.x, t.y, t.z); if (this.hp <= 0) { if (K > 2) { this.be('shrink', 2.2); this.woof = 0; } else this.be('friend', 9); } else if (K > 2) this.be('stalk', .8); else this.be('enter', 10); this.think = 0; } break; }
        case 'shrink': {
          face = to; A.low = 1; A.perk = 0; const g = smooth(.3, 1.9, this.since); this.grow(lerp(this.small * MARLEY.big, this.small, g * g * (3 - 2 * g))); if (this.woof === 0 && this.since > .3) { this.woof = 1; Sound.play.yip(b.x, b.z, .8); }
          if (this.left < 0) { this.grow(this.small); this.beast.clean(); this.marks = 0; this.be('friend', 9); this.think = 0; on.small?.(this); } break; }
        case 'friend': {
          A.wag = 1; A.perk = 1; A.pant = .5; if (d < 1.35 && Math.abs(y.y - b.y) < 1.2 || this.left < 0) { this.be('kiss', 1.45); this.licks = 0; break; }
          if ((this.think -= dt) < 0) { this.think = .3; this.straight = d < 2.5 || Paths.march(b.x, b.y, b.z, y.x, y.z) !== null; if (!this.straight && !this.goTo({ x: y.x, y: y.y, z: y.z })) this.straight = true; } if (this.straight) this.head(y.x, y.z, 5.2); else this.follow(5.2); break; }
        case 'kiss': {
          face = to; swift = 14; const u = this.since; A.rear = u < 1.15 ? 1 : 0; A.lick = u > .26 && u < 1.12 ? 1 : 0; A.wag = 1; { const high = this.beast.snout.y - (this.lift ?? b.y), reach = clamp(y.y + you.body.eye - .10 - b.y - high, .06, .9); this.hop = u < 1.12 ? reach * Math.abs(Math.sin((u + .02) / .28 * Math.PI / 2)) ** .8 * smooth(0, .2, u) : 0; }
          if (d > .86) this.head(y.x, y.z, clamp((d - .80) * 9, .6, 6)); for (const [i, at] of [.27, .83, 1.05].entries()) if (this.licks === i && u > at) { this.licks++; if (d < 1.8) { Screen.slobber(i); Sound.play.lick(); } }
          if (this.left < 0) { this.be('done'); on.kissed?.(this); } break; }
        case 'done': { face = to; A.sit = 1; A.wag = 1; A.pant = .6; break; }
      }
      if (this.state === 'stalk' && W.toy && W.toy.down && !W.toy.bored && far(b, W.toy) < 12) { W.toy.bored = true; this.be('toy', 1.7); }
      if (free) { this.yaw = turn(0, this.yaw + clamp(turn(this.yaw, face) * (1 - Math.exp(-10 * dt)), -8 * dt, 8 * dt)); this.ahead = 0; this.spin = 0; this.stuck = 0; }
      else { const news = this.move(dt, face, swift, w.jump); if (news === 'step' && K > 2 && b.speed > 1) { Sound.play.land(b.x, b.z, .5); on.thud?.(this, b.speed > 6 ? .22 : .07); } }
      if (!A.look && d < 30 && ['stalk', 'tired', 'wind', 'barks', 'crouch', 'friend', 'done', 'enter'].includes(this.state)) { const o = turn(this.yaw, to); if (Math.abs(o) < 1.6) A.look = { turn: clamp(o, -.95, .95), nod: -clamp(Math.atan2(1.5 - .66 * this.S, Math.max(.6, d)), -.5, .55) }; }
    }
    pose(dt) { const b = this.body, up = this.state === 'pounce' || this.state === 'climb' || this.aloft; this.beast.pose({ x: b.x, y: b.y - b.lag + this.hop, z: b.z, yaw: this.yaw, speed: Math.abs(this.ahead) < .06 ? 0 : this.ahead, turning: this.spin, ...(up ? { ground: false } : {}), ...this.act }, dt); this.lift = b.y - b.lag + this.hop; }
    painted(b, hit, d) {
      this.mark(b, hit, d, .062 * clamp(this.S, .6, 2.6)); if (Game.state !== 'play' || this.hp <= 0) return; if (!this.up) { Sound.play.shield(hit.x, hit.z); return; }
      this.hp = Math.max(0, this.hp - on.power(b)); this.sore = .3; on.bossHit?.(this); if (this.hp > 0) return;
      Sound.play.yip(this.body.x, this.body.z, .7); on.beaten?.(this); this.woof = 0; rings.forEach(r => { r.on = false; r.m.visible = false; }); if (this.state === 'pit') return; if (this.state === 'pounce' || this.state === 'climb') { this.hop = 0; this.body.put(this.to.x, this.to.y, this.to.z); } this.path = null; this.be('shrink', 2.2);
    }
  }
  const rings = []; let ringGeo, ringLook;
  function ring(x, y, z) {
    let r = rings.find(q => !q.on); if (!r) { if (rings.length > 5) return;
      ringGeo ||= new THREE.CylinderGeometry(1, 1, 1, 120, 1, true).translate(0, .5, 0);
      const m = new THREE.Mesh(ringGeo, Look.make( `varying vec3 vP; varying float vH; varying float vU; void main() { vH = position.y; vU = uv.x; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
         `varying float vH; varying float vU; uniform float fade;
        void main() { float top = .58 + .38 * abs(fract(vU * 60. + time * .7) * 2. - 1.); if (vH > top) discard; float k = vH / top; vec3 c = mix(vec3(1., .34, .05), vec3(1., .76, .14), k); c = mix(c, vec3(1., .98, .84), smoothstep(.80, .92, k)); gl_FragColor = vec4(c, fade * mix(.45, .97, k * k)); }`,
        { transparent: true, depthWrite: false, side: THREE.DoubleSide, extra: { fade: { value: 1 } } }));
      m.frustumCulled = false; m.renderOrder = 4; scene.add(m); rings.push(r = { m, on: false }); }
    Object.assign(r, { on: true, x, y, z, r: 1.4, hit: false }); r.m.visible = true;
  }
  function roll(dt, you, play) {
    for (const r of rings) { if (!r.on) continue; r.r += 11 * dt; const far0 = 21, y = you.body, d = Math.hypot(y.x - r.x, y.z - r.z); if (r.r > far0) { r.on = false; r.m.visible = false; continue; }
      r.m.position.set(r.x, r.y - .1, r.z); r.m.scale.set(r.r, .8, r.r); r.m.material.uniforms.fade.value = clamp((far0 - r.r) / 6);
      if (play && !r.hit && Math.abs(r.r - d) < .5) { r.hit = true; if (W.safe) on.fizzled?.(); else if (y.on && Math.abs(y.y - r.y) < 1.7) on.bite(marley, MARLEY.bark, { x: (y.x - r.x) / (d || 1), z: (y.z - r.z) / (d || 1) }, true); else on.dodged?.(); } }
  }
  async function build(S, pause = async () => {}, step = () => {}) {
    scene = S; Strays.into(S); const most = Math.max(...Object.values(HORDE.levels).map(l => l.dogs)), keys = Object.keys(BREEDS), want = Object.fromEntries(keys.map(k => [k, Math.min(BREEDS[k].only || 9, Math.max(2, Math.ceil(most * BREEDS[k].share / 10) + 1))])); let n = 0; const all = Object.values(want).reduce((a, b) => a + b, 0) + 1;
    for (const k of keys) { kennel[k] = []; for (let i = 0; i < want[k]; i++) { kennel[k].push(new Mutt(k)); step(++n / all); if (!i) await pause(); } } marley = new Boss(); step(1); await pause(); built = true;
  }
  function begin(level, hooks) { end(); lv = HORDE.levels[level] || HORDE.levels.medium; on = hooks; W.toy = null; W.unseen = false; snug.clear(); }
  function end() { for (const k in kennel) for (const d of kennel[k]) { d.gone = true; d.state = 'off'; d.beast.group.visible = false; d.encore = null; d.aloft = false; } out = []; if (marley) { marley.gone = true; marley.state = 'off'; marley.beast.group.visible = false; marley.encore = null; marley.aloft = false; marley.grow(marley.small); } for (const r of rings) { r.on = false; r.m.visible = false; } W.toy = null; W.unseen = false; }
  function send(key, you, min = 19, max = 36) {
    if (!key) { const free = Object.keys(BREEDS).filter(k => BREEDS[k].share > 0 && kennel[k].some(d => d.gone) && out.filter(d => d.key === k).length < (BREEDS[k].only || 9)); let t = free.reduce((a, k) => a + BREEDS[k].share, 0) * Math.random(); key = free.find(k => (t -= BREEDS[k].share) < 0) || free[0]; }
    const d = key && kennel[key].find(m => m.gone), p = d && place(you, min, max); if (!p) return null; d.fresh(p, Math.atan2(you.body.x - p.x, you.body.z - p.z)); out.push(d); return d;
  }
  function place(you, min, max) {
    const y = you.body, eye = V3(y.x, y.y + 1.5, y.z); let best = null, most = -1;
    for (let k = 0; k < 14; k++) { const p = Paths.around(y, min, max); if (!p || Pits.at(p.x, p.z, 1) || Goods.inCamp(p)) continue; const a = Math.abs(turn(you.yaw, Math.atan2(p.x - y.x, p.z - y.z))), hid = !Touch.clear(eye, V3(p.x, p.y + .5, p.z)), s = (hid ? 3 : 0) + a + Math.random(); if (s > most) { most = s; best = p; } }
    return best;
  }
  function boss(you, hp) {
    const y = you.body; let best = null, most = -1; for (let k = 0; k < 30; k++) { const n = pick(STREETS), s = Plan.STREETS[n], p = Plan.along(n, any(4, s.long - 4), any(-1, 1)), d = Math.hypot(p.x - y.x, p.z - y.z); if (d < 22 || d > 46 || Pits.at(p.x, p.z, 2)) continue; const i = Paths.near(p.x, Here.ground(p.x, p.z), p.z); if (i < 0) continue; const q = Paths.spot(i), sc = -Math.abs(d - 30) + Math.random() * 6; if (sc > most || !best) { most = sc; best = q; } }
    best ||= place(you, 22, 40) || { x: y.x + 20, y: y.y, z: y.z }; marley.fresh(best, Math.atan2(y.x - best.x, y.z - best.z), hp); return marley;
  }
  function apart(all, you) {
    for (const a of all) { const p = a.body; if (a.gone || ['fly', 'climb', 'pounce'].includes(a.state)) continue;
      if (you) { const q = you.body, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || .01, r = p.r + (a.state === 'lunge' || a.state === 'kiss' ? .30 : .42); if (d < r && Math.abs(p.y - q.y) < 1.4) { if (a.boss && a.k > 2) nudge(q, -dx / d * (r - d), -dz / d * (r - d)); else nudge(p, dx / d * (r - d), dz / d * (r - d)); } }
      if (a.boss && a.k > 2) continue; for (const o of all) { if (o === a || o.gone) continue; const q = o.body, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || .01, r = (p.r + q.r) * 1.2; if (d > r || Math.abs(p.y - q.y) > 1) continue; const k = (r - d) / d * (o.boss && o.k > 2 ? 1 : .5); nudge(p, dx * k, dz * k); } }
  }
  const MAY = ['fly', 'climb', 'pounce', 'pit', 'scared', 'sneeze', 'enter', 'grow', 'shrink', 'friend', 'kiss', 'done'];
  function keepOut(all, dt) { const c = W.cloud; if (!c) return; for (const a of all) { if (a.gone || MAY.includes(a.state)) continue; const p = a.body, dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz) || .01, need = c.r + p.r + .2 - d; if (need > 0 && Math.abs(p.y - c.y) < 3) { const k = (need < .6 ? need : Math.min(need, 3.5 * dt)) / d; nudge(p, dx * k, dz * k); } } }
  function spook(c, sec) { let n = 0; for (const d of out) if (d.spook(c, sec)) n++; if (marley && !marley.gone && marley.spook(c, sec)) n++; return n; }
  const sight = new THREE.Frustum(), ball = new THREE.Sphere(V3(), 1), M4 = new THREE.Matrix4();
  function tick(dt, you, play, toy = null, unseen = false) {
    W.you = you; W.toy = toy; W.pit = Pits.open.length ? Pits.under(you.body) : null; if (!unseen || !W.unseen) { const b = you.body; W.last.x = b.x; W.last.y = b.y; W.last.z = b.z; } W.unseen = unseen; W.cloud = Spray.cloud; W.safe = play && !!W.cloud && Spray.covers(you.body.x, you.body.z); const cam = Game.cam, all = list();
    for (const a of all) { if (play || ['fly', 'climb', 'pounce'].includes(a.state) && !a.encore) a.tick(dt); else { a.want.x = a.want.z = a.want.speed = 0; a.hop = 0; a.move(dt, null); a.act = a.state === 'done' ? { sit: 1, wag: 1, pant: .6 } : { sit: 1, perk: 1 }; a.since += dt; a.aloft = false; a.encore?.(a); } }
    apart(all, play ? you : null); if (play) keepOut(all, dt); for (let i = out.length - 1; i >= 0; i--) if (out[i].gone) { out[i].beast.group.visible = false; out.splice(i, 1); } roll(dt, you, play);
    sight.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); for (const a of list()) { const b = a.body, d = a.away = Math.hypot(b.x - cam.position.x, b.z - cam.position.z); ball.center.set(b.x, b.y + a.mid + a.hop, b.z); ball.radius = 1.1 * Math.max(1, a.S * 1.2); const see = d < 95 && sight.intersectsSphere(ball); a.beast.group.visible = see; a.idle += dt; if (see || a.idle > .15 && d < 20) { a.pose(Math.min(a.idle, .1)); a.idle = 0; } }
  }
  const list = () => marley && !marley.gone ? [...out, marley] : out;
  const bounce = (high, every, late = 0) => a => { const u = ((a.since + late) % every) / every, k = u < .6 ? Math.sin(u / .6 * Math.PI) : 0; a.hop = high * k; a.aloft = k > .03; a.act = a.aloft ? { air: 1, wag: 1, perk: 1, open: .6 } : { wag: 1, perk: 1, pant: .7, bow: .3 }; };
  const hover = high => a => { a.hop = high + .09 * Math.sin(a.since * 2.1); a.aloft = true; a.act = { fly: 1, air: 1, perk: 1, pant: .6, wag: 1 }; };
  function stage(win, at, yaw, boss = false) {
    const wide = innerWidth / innerHeight, half = Math.max(2.15, 2.44 / wide) * wide / 2, k = clamp((half - .35) / 1.25, .66, 1);
    end(); const set = (a, side, near, encore = null) => { const [x, z] = at(side * k, near); a.put({ x, y: Here.ground(x, z), z }, yaw); a.gone = false; a.be('done'); a.beast.group.visible = true; a.idle = 1; a.encore = encore; if (a !== marley) out.push(a); };
    if (win) set(marley, -.85, .5, bounce(1.0, .95));
    else if (boss) { set(marley, -1.3, -.9); marley.grow(marley.small * 3.2); }
    else { set(kennel.dane[0], -1.25, 0); set(kennel.flyer[0], 1.1, .2, hover(1.0)); set(kennel.chihuahua[0], -.45, .95, bounce(1.1, 1.05, .3)); }
  }
  return { build, begin, end, send, boss, tick, apart, spook, onRoad, stage, get built() { return built; }, get out() { return out; }, get marley() { return marley && !marley.gone ? marley : null; }, get list() { return list(); }, get rings() { return rings; },
    get known() { return list().filter(a => a.beast.group.visible); }, get targets() { return list().filter(a => a.beast.group.visible && a.state !== 'off' && (a.boss ? a.up : !a.beat)); }, shades: () => Strays.shades(list()), W, Mutt, Boss };
})();
