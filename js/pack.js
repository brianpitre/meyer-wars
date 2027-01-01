const Pack = (() => {
  const any = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), probe = { x: 0, y: 0, z: 0 };
  let scene, kennel = {}, out = [], marley = null, second = null, on = {}, lv = HORDE.levels.medium, cast = 'dogs', BREED = BREEDS, roster = [], tough = 1; const kennels = {}, bosses = {}, seconds = {};
  const CASTS = { dogs: { breeds: BREEDS, body: (B, key) => new Beasts.Dog(B.kind), boss: () => new Boss(MARLEY, new Beasts.Dog(MARLEY.kind)) }, dinos: { breeds: DINOS, body: (B, key) => B.web ? Spiders.make(1) : typeof Dinos === 'undefined' ? new Beasts.Dog(BREEDS[key].kind) : Dinos.make(B.kind), boss: () => typeof Dinos === 'undefined' || !Dinos.KINDS[GUS.kind] ? new Boss(GUS, new Beasts.Dog(MARLEY.kind)) : new Lizard(GUS, Dinos.make(GUS.kind)), next: () => new Weaver(ITSY, Spiders.make(0)) } };
  const W = { you: null, toy: null, unseen: false, last: { x: 0, y: 0, z: 0 }, pit: null, cloud: null, safe: false };
  let minds = [];
  const LEAD = .15;
  function know(team, play) {
    minds = minds.filter(m => team.includes(m.f));
    for (const f of team) {
      let m = minds.find(m => m.f === f); if (!m) { minds.push(m = { f, you: f, last: { x: 0, y: 0, z: 0 } }); if (f.net) { m.you = Object.create(f); m.you.body = Object.create(f.body); } }
      const b = f.body, unseen = !!(f.down || f.ghost); if (f.net) { const t = f.down ? 0 : LEAD + Math.min(.15, Math.max(0, Net.lag) / 500); m.you.body.x = b.x + b.vx * t; m.you.body.z = b.z + b.vz * t; }
      m.pit = Pits.open.length ? Pits.under(b) : null; if (!unseen || !m.unseen) { m.last.x = b.x; m.last.y = b.y; m.last.z = b.z; } m.unseen = unseen; m.under = play ? Spray.over(b.x, b.z) : null; m.safe = !!m.under; m.open = !unseen && !m.safe;
    }
  }
  const fair = () => { const a = minds.filter(m => m.open), b = a.length ? a : minds.filter(m => !m.f.down); return b.length ? b : minds; }, chased = m => out.filter(o => !o.beat && o.prey === m.f).length;
  const nearest = (l, b) => l.reduce((p, q) => far(b, q.f.body) < far(b, p.f.body) ? q : p), fewest = l => l.map(m => [m, chased(m) + Math.random() * .9]).reduce((p, q) => q[1] < p[1] ? q : p)[0];
  const BUSY = ['lunge', 'fly', 'climb', 'off', 'scared'], TRICKS = ['stalk', 'enter', 'wary', 'tired'];
  function mind(a, dt = 0) {
    let m = minds.find(m => m.f === a.prey); const l = fair();
    if (a.boss) { if (a.state !== a.was && (a.state === 'stalk' || a.state === 'friend') || !m || !l.includes(m) && TRICKS.includes(a.state)) m = a.state === 'friend' || Math.random() < .5 ? nearest(l, a.body) : pick(l); a.was = a.state; }
    else if (!m) m = fewest(l); else if ((a.mull -= dt) < 0 && !BUSY.includes(a.state)) { a.mull = any(.6, 1.2); const n = nearest(l, a.body), d = far(a.body, m.f.body); if (!l.includes(m)) m = Math.random() < .5 ? n : fewest(l); else if (n !== m && d > 7 && far(a.body, n.f.body) < d * .45) m = n; }
    a.prey = m.f; W.you = m.you; W.unseen = m.unseen; W.last = m.last; W.pit = m.pit; W.safe = m.safe; W.cloud = m.under || Spray.nearest(a.body.x, a.body.z); W.toy = Goods.near(a.body.x, a.body.z);
  }
  const cry = (what, ...a) => { Sound.play[what]?.(...a); on.tell?.('cry', what, ...a); }, both = (what, ...a) => { HEARD[what](...a); on.tell?.(what, ...a); };
  const through = (a, t, c, R) => { const dx = t.x - a.x, dz = t.z - a.z, l = dx * dx + dz * dz, u = l > 1e-9 ? clamp(((c.x - a.x) * dx + (c.z - a.z) * dz) / l) : 0; return Math.hypot(a.x + dx * u - c.x, a.z + dz * u - c.z) < R; };
  function crowd(p) { const there = out.filter(d => d.state === 'pit' && d.hole === p); if (there.length > 2) there.sort((a, b) => a.left - b.left)[0].left = 0; }
  class Mutt extends Strays.Animal {
    constructor(key, c = 'dogs') {
      const B = CASTS[c].breeds[key], d = CASTS[c].body(B, key), S = d.size; super(d, B.name, B.tint, clamp(.22 * S, .16, .30), .72 * S, .46 * S);
      this.key = key; this.breed = B; this.voice = B.voice || key; this.rasp = c === 'dinos' ? (B.web ? 2 : 1) : 0; this.S = S; this.deep = clamp(S ** -1.15, .6, 1.7); this.seed = Math.random() * 9; this.reach = .22 * S; this.state = 'off'; this.gone = true; this.took = 0; this.births = 0;
    }
    get name() { const n = this.need; return n > 0 && !this.beat ? `${this.called} · ${n} more` : this.called; } set name(v) { this.called = v; }
    get takes() { return this.breed.hits * tough; }
    get need() { return Math.max(0, Math.ceil(this.takes - this.took)); }
    way(p) { return Paths.find(this.body, p, null, true) || Paths.find(this.body, p); }
    fresh(p, yaw) { this.put(p, yaw); this.births++; this.prey = null; this.mull = 1; this.took = 0; this.bit = 0; this.cool = any(0, .5); this.think = 0; this.straight = false; this.gone = false; this.flew = any(2, 6); this.woof = any(.4, 3); this.side = any(-1, 1); this.runs = 0; this.shy = 0; this.more = 0; this.yap = 0; this.quit = this.beat = false; this.then = 'come'; this.be('come'); }
    leave() { if (this.gone || this.beat) return; if (minds.length) mind(this); this.beat = true; if (this.state === 'fly' || this.state === 'drop') this.quit = true; else if (this.state === 'pit' || this.state === 'climb') this.then = 'off'; else if (this.state !== 'off') this.shoo(); }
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
    spook(c, sec) { if (this.gone || this.beat || ['off', 'pit', 'climb', 'drop'].includes(this.state)) return false; this.shy = sec * any(.85, 1.2); if (this.state !== 'fly') this.bolt(c); return true; }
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
      const p = s === 'climb' || s === 'fly' || s === 'drop' ? null : Pits.under(b), mine = !!p && p === W.pit;
      if (p && s !== 'pit' && (!mine || s === 'off')) { this.then = s === 'off' ? 'off' : 'come'; this.hole = p; this.path = null; this.be('pit', s === 'off' ? .7 : this.breed.flies ? 1.3 : any(3.2, 4.6)); this.woof = .2; if (s !== 'off') on.fell?.(this); crowd(p); }
      else if (s === 'pit' && mine && this.then !== 'off') { this.be('come'); this.cool = .4; }
      if (hunting && W.toy && far(b, W.toy) < W.toy.reach && !(W.cloud && far(W.toy, W.cloud) < W.cloud.r)) this.be('toy'); else if (hunting && s !== 'lost' && W.unseen) { this.be('lost', any(.5, 1.4)); this.spot = null; this.path = null; }
      switch (this.state) {
        case 'come': {
          A.open = .3; if ((this.woof -= dt) < 0) { const V = Sound.VOICE[this.voice] || Sound.VOICE[this.key]; if (!(this.more > 0)) { this.more = Math.round(any(V.n[0] - .49, V.n[1] + .49)); this.sung = 0; } this.more--; this.woof = this.more > 0 ? V.gap * any(.9, 1.15) : any(4.5, 10.5) * (W.safe ? .55 : 1); if (d < 28) cry('bark', b.x, b.z, this.voice, this.sung++); this.yap = V.mouth || clamp(V.long * .85, .1, .42); }
          if ((this.yap -= dt) > 0) A.open = 1;
          if (W.safe) { const c = W.cloud, r = c.r + 1.1 + b.r, e = Math.atan2(b.x - c.x, b.z - c.z) + (this.side < 0 ? -.55 : .55); this.chase(dt, c.x + Math.sin(e) * r, c.y, c.z + Math.cos(e) * r, sp * (far(b, c) > r + 2 ? 1 : .5)); break; }
          if (W.cloud && through(b, y, W.cloud, W.cloud.r + b.r + .3)) { const c = W.cloud, r = c.r + 1.1 + b.r, at = Math.atan2(b.x - c.x, b.z - c.z), e = at + clamp(turn(at, Math.atan2(y.x - c.x, y.z - c.z)), -.6, .6); this.chase(dt, c.x + Math.sin(e) * r, c.y, c.z + Math.cos(e) * r, sp); break; }
          const high = y.y - b.y; if (d < 1.3 + this.reach && high > -1.2 && high < 1.9 && this.cool < 0 && b.on) { this.be('lunge', .56); this.bit = 0; this.jumpTo = clamp(high, 0, 1.7); break; }
          if (mine) { if (d > .45 + this.reach) this.head(y.x, y.z, sp * .8); break; }
          if (this.breed.flies && this.flew < 0 && b.on) { this.flew = 1.2; if (d > 6 && d < 17 && this.takeOff(y)) break; }
          const k = smooth(2.2, 7, d), a = Math.atan2(-dx, -dz) + this.side * .7 * k, r = .9 * k; this.chase(dt, y.x + Math.sin(a) * r, y.y, y.z + Math.cos(a) * r, sp); break; }
        case 'lunge': {
          face = to; swift = 16; const u = this.since / .44; A.open = 1; A.perk = 1; A.air = u < 1 ? 1 : 0; this.hop = (.26 * S + this.jumpTo) * Math.sin(clamp(u) * Math.PI) ** .8; if (u < .75 && d > .5 + this.reach) this.head(y.x, y.z, sp * 1.35);
          if (!this.bit && u > .4 && u < 1 && d < 1.05 + this.reach && Math.abs(y.y + .7 - (b.y + this.hop)) < 1.5) { this.bit = 1; if (!you.net) on.bite(this); }
          if (this.left < 0) { this.cool = any(1.1, 2.0); this.be('back', any(.9, 1.5)); this.backTo = to + Math.PI + (Math.random() < .5 ? 1 : -1) * any(.5, 1.3); } break; }
        case 'back': { const e = this.backTo; w.x = Math.sin(e); w.z = Math.cos(e); w.speed = sp * .75; A.wag = .6; if (this.left < 0 || d > 6.5 || this.stuck > .4) this.be('come'); break; }
        case 'scared': {
          A.low = 1; A.perk = 0; if (this.woof > -9 && (this.woof -= dt) < 0) { this.woof = -99; if (d < 30) cry('yip', b.x, b.z, this.deep * 1.1, this.rasp); }
          if (this.path && !this.arrived(1.2) && this.stuck < .8) this.follow(sp * 1.35); else if (!this.path && this.since < 1.6) { w.x = -dx / d; w.z = -dz / d; w.speed = sp * 1.35; } else face = to;
          if (this.left < 0) { this.be('come'); this.cool = any(.2, .9); } break; }
        case 'off': {
          A.low = 1; A.perk = 0; if (this.path) this.follow(sp * 1.2); else { w.x = -dx / d; w.z = -dz / d; w.speed = sp * 1.2; }
          if (this.left < 0 || this.arrived(1.2) || this.stuck > 1) { if (this.away > 34 || !this.beast.group.visible || this.runs > 1) this.gone = true; else { this.runs++; this.shoo(); } } break; }
        case 'toy': {
          const t = W.toy; if (!t) { this.be('come'); this.cool = any(.2, 1); break; } const e = far(b, t), a = this.seed * 2.4, r = .7 + (this.seed % 1) * .5; A.wag = 1; A.perk = 1;
          if (e > r + .6 || !t.down) this.chase(dt, t.x + Math.sin(a) * r, t.y, t.z + Math.cos(a) * r, sp * 1.1, .25);
          else { face = Math.atan2(t.x - b.x, t.z - b.z); const q = (this.since * 1.3 + this.seed) % 2.2; if (q < 1.2) A.bow = 1; else this.hop = .16 * S * Math.abs(Math.sin((q - 1.2) * Math.PI * 2)); if ((this.woof -= dt) < 0) { this.woof = any(.7, 2); cry('yip', b.x, b.z, this.deep * .9, this.rasp); } } break; }
        case 'lost': {
          A.sniff = b.speed < .4 ? 1 : 0; A.perk = 0; if (!W.unseen) { this.be('come'); this.cool = any(.2, .9); break; }
          if (this.left < 0 || !this.spot) { this.be('lost', any(1.6, 3.2)); const a = any(0, TAU), r = any(1, 5); this.spot = { x: W.last.x + Math.sin(a) * r, y: W.last.y, z: W.last.z + Math.cos(a) * r }; this.think = 0; }
          if (far(b, this.spot) > .8) this.chase(dt, this.spot.x, this.spot.y, this.spot.z, 2.0, .6); break; }
        case 'pit': {
          const p = this.hole, c = Math.hypot(b.x - p.x, b.z - p.z); face = to; A.perk = 1; if (c > p.r * .36) this.head(p.x, p.z, 1.7);
          else { const q = (this.since * 1.5 + this.seed) % 1.9; if (q < .5) { this.hop = .40 * S * Math.sin(q / .5 * Math.PI); A.air = 1; if (this.breed.flies) A.fly = 1; } else if (q > 1.05 && q < 1.25) { A.open = 1; if (!this.yapped) { this.yapped = true; cry('yip', b.x, b.z, this.deep, this.rasp); } } else this.yapped = false; A.look = { turn: clamp(turn(this.yaw, to), -.9, .9), nod: -.5 }; }
          if (this.left < 0) { const k = W.cloud, away = k && far(p, k) < k.r + p.r ? { x: p.x + (p.x - k.x) * 4, z: p.z + (p.z - k.z) * 4 } : null, o = Pits.out(p, b, this.then === 'off' ? null : away || y); if (o) { this.from = { x: b.x, y: b.y, z: b.z }; this.to = o; this.be('climb', .6); } else this.left = .5; } break; }
        case 'climb': {
          free = true; const u = clamp(this.since / .6), f = this.from, t = this.to, e = smooth(0, 1, u); b.x = lerp(f.x, t.x, e); b.z = lerp(f.z, t.z, e); b.y = lerp(f.y, t.y, e); this.hop = .45 * Math.sin(u * Math.PI); A.air = 1; if (this.breed.flies) A.fly = 1; face = Math.atan2(t.x - f.x, t.z - f.z);
          if (u >= 1) { b.put(t.x, t.y, t.z); if (this.then === 'off') this.shoo(); else if (W.cloud && far(b, W.cloud) < W.cloud.r + b.r + .2) { this.shy = any(2, 3); this.bolt(W.cloud); } else { this.be('come'); this.cool = .6; } } break; }
        case 'drop': {
          free = true; const T = 1.15, u = clamp(this.since / T); this.hop = HIGH * .42 * (1 - u) ** 1.6; A.hang = u < .96 ? 1 : 0; A.perk = 1; face = to; if (u >= 1) { this.hop = 0; if (this.quit) this.shoo(); else { this.be('come'); this.cool = .5; } } break; }
        case 'fly': {
          free = true; const u = clamp(this.since / this.long), f = this.from, t = this.to; b.x = lerp(f.x, t.x, u); b.z = lerp(f.z, t.z, u); b.y = lerp(f.y, t.y, u); this.hop = this.high * Math.sin(u * Math.PI) ** .85; A.fly = u < .93 ? 1 : 0; A.air = 1; A.perk = 1; A.open = .5; face = Math.atan2(t.x - f.x, t.z - f.z);
          if ((this.woof -= dt) < 0) { this.woof = .5; cry('flap', b.x, b.z); }
          if (u >= 1) { b.put(t.x, t.y, t.z); this.flew = any(5, 9); if (this.quit) this.shoo(); else if (this.shy > 0 && W.cloud) this.bolt(W.cloud); else { this.be('come'); this.cool = .15; } } break; }
      }
      if (free) { this.yaw = turn(0, this.yaw + clamp(turn(this.yaw, face) * (1 - Math.exp(-10 * dt)), -8 * dt, 8 * dt)); this.ahead = 0; this.spin = 0; this.stuck = 0; }
      else { const news = this.move(dt, face, swift, w.jump); if (!b.on && !this.hop) A.air = 1; if (news === 'step' && b.speed > 2 && d < 14) Sound.play.step(Here.FEET[Touch.ray(b.x, b.y + .3, b.z, 0, -1, 0, .7)?.kind] || 'dirt', b.x, b.z, .3); }
      if (!A.look && d < 12 && !A.sniff && !W.unseen && ['come', 'lunge', 'back', 'pit'].includes(this.state)) { const o = turn(this.yaw, to); if (Math.abs(o) < 1.6) A.look = { turn: clamp(o, -.95, .95), nod: -clamp(Math.atan2(1.5 - .66 * S, Math.max(.6, d)), -.2, .55) }; }
    }
    pose(dt) { const b = this.body, up = ALOFT.includes(this.state) || this.aloft; this.beast.pose({ x: b.x, y: b.y - b.lag + this.hop, z: b.z, yaw: this.yaw, speed: Math.abs(this.ahead) < .06 ? 0 : this.ahead, turning: this.spin, ...(up ? { ground: false } : {}), ...this.act }, dt); this.lift = b.y - b.lag + this.hop; }
    painted(b, hit, d) { const size = .062 * clamp(this.S, .8, 1.3), s = this.mark(b, hit, d, size); if (!on.hit?.(this, b, s, size)) this.hurt(on.power(b), b.by); }
    hurt(n, by) {
      if (Game.state !== 'play' || this.state === 'off' || this.gone || this.beat) return; this.took += n; this.sore = .45;
      if (this.took >= this.takes) { cry('yip', this.body.x, this.body.z, this.deep, this.rasp); on.shooed(this, by); this.leave(); }
      else if (Math.random() < .5) cry('yip', this.body.x, this.body.z, this.deep * 1.15, this.rasp);
    }
  }
  function onRoad(x, z, keep = Here.ROADS.keep) { const RD = Here.ROADS; let best = null; for (const n in RD.STREETS) { const p = RD.nearest(n, x, z); if (!best || p.d < best.d) best = p; } const k = Math.min(best.d, keep) * best.side, X = best.x - best.tz * k, Z = best.z + best.tx * k; return { x: X, y: Here.ground(X, Z), z: Z, off: best.d }; }
  const snug = new Map(), TIGHT = [0, 3, 400]; let wide = false;
  function tight(x, y, z) {
    if (Pits.at(x, z, 2.6)) return 0; const key = Math.round(x * 16) * 65536 + Math.round(z * 16); let v = snug.get(key); if (v !== undefined) return v;
    const pushed = r => { probe.x = x; probe.y = y; probe.z = z; return Walk.push(probe, r, 2.3, .3) ? Math.hypot(probe.x - x, probe.z - z) : 0; }; v = pushed(.78) > .1 ? 2 : pushed(1.05) > .04 ? 1 : 0; snug.set(key, v); return v;
  }
  const roadCost = (x, y, z) => Math.max(0, Here.ROADS.toRoad(x, z) + .9) * 2.5 + (Pits.at(x, z, 1.2) ? 30 : wide ? TIGHT[tight(x, y, z)] : 0);
  function roomy(t, up, r) {
    let tight = false; Touch.near(t.x, t.y + up, t.z, r, (p, o) => {
      if (tight) return; const ux = p[o + 3] - p[o], uy = p[o + 4] - p[o + 1], uz = p[o + 5] - p[o + 2], vx = p[o + 6] - p[o], vy = p[o + 7] - p[o + 1], vz = p[o + 8] - p[o + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, L = Math.hypot(nx, ny, nz);
      if (L > 1e-9 && Math.abs(ny) / L > .8 && p[o + 1] - (nx * (t.x - p[o]) + nz * (t.z - p[o + 2])) / ny < t.y + .3) return; tight = true; });
    return !tight;
  }
  class Boss extends Strays.Animal {
    constructor(spec = MARLEY, d = new Beasts.Dog(spec.kind)) { super(d, spec.name, spec.tint, .2, .45, .29); this.spec = spec; this.small = this.S = d.size; this.boss = true; this.deep = 1.35; this.state = 'off'; this.gone = true; this.seed = 1.7; this.hp = this.full = 1; this.rasp = 0; this.pace = [5.2, 7, 4.4]; this.headAt = .66; this.meet = [13, 7]; this.starts = [22, 46, 30]; }
    get name() { return this.called; } set name(v) { this.called = v; }
    get k() { return this.S / this.small; }
    get up() { return this.k > this.spec.big * .95 && !['shrink', 'friend', 'kiss', 'done'].includes(this.state); }
    grow(S) { this.S = S; this.beast.resize(S); const k = S / this.small; this.body.r = clamp(.2 * k, .2, .7); this.body.high = Math.min(.45 * k, 2.2); this.mid = .29 * k; this.deep = lerp(1.35, .42, clamp((k - 1) / (this.spec.big - 1))); }
    way(p) { wide = this.k > 2; return Paths.find(this.body, p, roadCost); }
    fresh(p, yaw, hp) { this.put(p, yaw); this.grow(this.small); this.hp = this.full = hp; this.gone = false; this.cool = 0; this.did = ''; this.howled = -99; this.think = 0; this.straight = false; this.aside = null; this.jam = null; this.woof = 0; this.shy = 0; this.keep = null; this.births = (this.births || 0) + 1; this.prey = this.hint = this.guess = null; this.be('enter', 16); }
    tell() { cry('growl', this.body.x, this.body.z); }
    roar() { cry('roar', this.body.x, this.body.z); }
    tread(k) { cry('paw', this.body.x, this.body.z, k); }
    bellow() { cry('woof', this.body.x, this.body.z); }
    slam() { cry('quake', this.body.x, this.body.z); }
    leap() { cry('leap', this.body.x, this.body.z); }
    smash(t) { cry('crash', t.x, t.z); }
    call() { cry('howl', this.body.x, this.body.z); }
    smooch(i) { Screen.slobber(i); Sound.play.lick(); }
    get joy() { return { side: -.85, near: .5, k: 1, spin: 0, encore: bounce(1.0, .95) }; }
    get proud() { return { side: -1.3, near: -.9, k: 3.2, encore: null }; }
    spook(c, sec) { if (this.gone || !this.up || ['pit', 'climb', 'pounce', 'vault', 'over', 'sneeze'].includes(this.state)) return false; this.path = null; this.aside = null; this.shy = sec; this.be('sneeze', 2.2); this.woof = 0; return true; }
    where(you, dt) {
      const p = you.body; if (!Gifts.hides(you)) { this.hint = this.guess = null; return p; } if (!this.up) { this.hint = { x: p.x, z: p.z }; return p; } this.hint ||= { x: W.last.x, z: W.last.z };
      if (!this.guess || (this.nose -= dt) < 0) { this.nose = any(1.6, 3.2); const a = any(0, TAU), r = any(0, 6), x = this.hint.x + Math.sin(a) * r, z = this.hint.z + Math.cos(a) * r, i = Paths.near(x, Here.ground(x, z), z); this.guess = i >= 0 ? Paths.spot(i) : this.guess || { x: this.hint.x, y: Here.ground(this.hint.x, this.hint.z), z: this.hint.z }; } return this.guess;
    }
    ram(x, z, slack = 0) { const b = this.body, q = Game.you.body; if (this.got || Game.you.flies || Game.you.warp > 0 || Math.hypot(q.x - b.x, q.z - b.z) >= 1.0 + b.r + slack || Math.abs(q.y - b.y) >= 1.9) return; this.got = this.hitYou = true; on.got?.(); on.bite(this, this.spec.charge, { x, z }, false, 'kiss'); }
    hunt(dt, y, speed) {
      const b = this.body; if (W.cloud && this.k > 2 && y === W.you.body && far(b, W.cloud) < W.cloud.r + b.r + 2.4 && (W.safe || through(b, y, W.cloud, W.cloud.r + b.r))) return far(b, y);
      if (this.aside) { const a = this.aside; if (Game.clock > a.until || far(b, a) < .7) { this.aside = null; this.path = null; this.think = 0; this.stuck = 0; } else { this.head(a.x, a.z, speed); return far(b, this.aim || a); } }
      else if (this.stuck > .6 && b.bump) {
        const j = this.jam; if (j && far(b, j) < 3 && Game.clock - j.at < 16) j.n++; else this.jam = { x: b.x, z: b.z, at: Game.clock, n: 1 }; if (this.jam.n >= 3 && this.k > 2) { const t = this.past(); if (t) { this.jam = null; this.to = t; this.path = null; this.stuck = 0; this.be('vault', .45); return far(b, this.aim || t); } }
        const c = onRoad(b.x, b.z, 0), back = far(b, c) < 1 ? { x: b.x - Math.sin(this.yaw) * 2.2, z: b.z - Math.cos(this.yaw) * 2.2 } : c; this.aside = { x: back.x, z: back.z, until: Game.clock + 1.4 }; this.stuck = 0; this.head(back.x, back.z, speed); return far(b, this.aim || back); }
      if ((this.think -= dt) < 0 || !this.aim) { this.think = .5; const g = this.aim = onRoad(y.x, y.z); this.straight = far(b, g) < 2 || Paths.march(b.x, b.y, b.z, g.x, g.z, b.r + .12, Math.max(b.tall, 1.79)) !== null && !Pits.between(b, g, b.r + .3); if (!this.straight && (!this.path || this.arrived(1.5) || far(this.goal, g) > 3) && !this.goTo(g)) this.straight = true; }
      const e = far(b, this.aim); if (e < 1.2) return e; if (this.straight) this.head(this.aim.x, this.aim.z, speed); else this.follow(speed); return e;
    }
    past() {
      const b = this.body, p = this.path, a = this.aim, tries = []; if (p) for (let i = this.step; i < p.length; i++) tries.push(p[i]); if (a) { const d = far(b, a) || 1; for (const m of [6, 8, 10, 12, 14]) if (m < d) tries.push({ x: lerp(b.x, a.x, m / d), y: b.y, z: lerp(b.z, a.z, m / d) }); else { tries.push(a); break; } }
      for (const q of tries) { const d = far(b, q); if (d < 5 || d > 15) continue; const t = this.landing({ x: q.x, y: q.y ?? Here.ground(q.x, q.z), z: q.z }); if (t && Math.abs(t.y - b.y) < 2 && !(W.cloud && far(t, W.cloud) < W.cloud.r + 1.5)) return t; } return null;
    }
    landing(y) {
      const i = Paths.near(y.x, y.y, y.z); if (i < 0) return null; const t = Paths.spot(i); if (far(t, y) > 2 || Math.abs(t.y - y.y) > 1 || t.y < Here.WATER + .05 || Pits.at(t.x, t.z, 1)) return null;
      if (!roomy(t, 1.25, 1.1)) return null; probe.x = t.x; probe.y = t.y; probe.z = t.z; return Walk.push(probe, .78, 2.3, .3) ? null : t;
    }
    choose(y, d) {
      const b = this.body, opts = [], seen = Touch.clear(this.middle(V3()), y === W.you.body ? W.you.middle(V3()) : V3(y.x, y.y + 1, y.z));
      if (seen && !W.safe && d > 5 && d < 22 && (this.lobs || Paths.march(b.x, b.y, b.z, y.x, y.z, .45) !== null)) opts.push('wind', 'wind', 'wind'); if (d < 26) opts.push('rear', 'rear');
      if (d > 4 && d < 17 && !W.safe) { const t = this.landing(y); if (t) { this.to = t; opts.push('crouch', 'crouch'); } } if (Game.clock - this.howled > 26 && out.length < 2) opts.push('howl');
      const fresh = opts.filter(o => o !== this.did), o = this.did = pick(fresh.length ? fresh : opts.length ? opts : ['stalk']);
      if (o === 'wind') { this.be('wind', this.spec.wind || .95); this.tell(); } else if (o === 'rear') { this.be('rear', 2.2); this.woof = 0; } else if (o === 'crouch') this.be('crouch', .75); else if (o === 'howl') { this.be('howl', 2.3); this.howled = Game.clock; this.woof = 0; } else this.be('stalk', any(1, 2));
    }
    tick(dt) {
      const you = W.you, b = this.body, w = this.want, y = this.where(you, dt), A = this.act = { wag: 0, perk: .6 }, dx = y.x - b.x, dz = y.z - b.z, d = Math.hypot(dx, dz) || .01, to = Math.atan2(dx, dz), K = this.k;
      w.x = w.z = w.speed = 0; w.jump = false; this.since += dt; this.left -= dt; this.sore = Math.max(0, this.sore - dt); this.hop = 0; let face = null, swift = 6, free = false; const s = this.state;
      if (!this.strides && !['pit', 'climb', 'pounce', 'over', 'shrink', 'grow', 'bye'].includes(s)) { const p = Pits.under(b); if (p && K > 2) { this.hole = p; this.path = null; this.heading = this.yaw; this.be('pit', 3.6); this.woof = .1; on.fell?.(this); } else if (p) { const o = Pits.out(p, b, y); if (o) { this.from = { x: b.x, y: b.y, z: b.z }; this.to = o; this.path = null; this.rest = this.left; this.be('climb', .6); } } }
      const mine = this.own?.(dt, you, y, b, A, d, to);
      if (mine) { face = mine.face ?? null; swift = mine.swift ?? 6; free = !!mine.free; } else switch (this.state) {
        case 'enter': {
          A.wag = .9; A.pant = .4; this.hunt(dt, y, this.pace[0]); if (d < this.meet[0] && this.since > 1.2 && Touch.clear(this.middle(V3()), you.middle(V3())) || d < this.meet[1] || this.left < 0) { this.be('grow', 3.3); this.woof = 0; this.path = null; on.spotted?.(this); } break; }
        case 'grow': {
          face = to; A.perk = 1; const u = this.since; for (const [i, at] of [.25, .62].entries()) { const k = u - at; if (k > 0 && k < .12) A.open = 1; if (this.woof === i && k > 0) { this.woof++; cry('yip', b.x, b.z, 1.3, this.rasp); } }
          if (u > 1.0) { const g = smooth(1.0, 2.9, u); this.grow(lerp(this.small, this.small * this.spec.big, g * g * (3 - 2 * g))); A.open = .7; A.look = { turn: 0, nod: -.5 * Math.sin(g * Math.PI) }; if (this.woof === 2) { this.woof++; cry('rumble', b.x, b.z); on.growing?.(this); } }
          if (this.left < 0) { this.grow(this.small * this.spec.big); on.grown?.(this); this.howled = Game.clock; this.be('stalk', 1.2); } break; }
        case 'stalk': { A.open = .25; A.pant = .3; this.hunt(dt, y, d > 15 ? this.pace[1] : this.pace[2]); if (this.left < 0) this.choose(y, d); break; }
        case 'wind': {
          if (this.since < .7) face = to; A.bow = 1; A.wag = 1; A.perk = 1; if (this.left < 0) { this.dir = to; this.hitYou = this.got = false; this.be('charge', 2.3); this.roar(); } break; }
        case 'charge': {
          this.dir += clamp(turn(this.dir, to), -1.1 * dt, 1.1 * dt); w.x = Math.sin(this.dir); w.z = Math.cos(this.dir); w.speed = 10.5; face = this.dir; swift = 12; A.open = 1; A.perk = 0;
          this.ram(w.x, w.z);
          if (this.left < 0 || dx * w.x + dz * w.z < -2.5 || this.stuck > .25 || b.bump && this.since > .35) this.be('tired', this.hitYou ? 1.7 : 2.7); break; }
        case 'sneeze': {
          face = to; A.perk = 0; const u = this.since, back = smooth(0, .95, u), out_ = smooth(.95, 1.10, u);
          A.open = u < .95 ? .2 + .7 * back : 1 - .8 * smooth(1.25, 1.6, u); A.look = { turn: u > 1.45 ? .5 * Math.sin((u - 1.45) * 17) * (1 - smooth(1.5, 2.15, u)) : 0, nod: lerp(-.7 * back, .55, out_) * (1 - smooth(1.3, 1.9, u)) };
          if (u > .95 && u < 1.5) { w.x = -dx / d; w.z = -dz / d; w.speed = 6 * (1 - smooth(1.0, 1.5, u)); }
          if (this.woof === 0 && u > .95) { this.woof = 1; cry('sneeze', b.x, b.z); on.sneezed?.(this); }
          if (this.left < 0) { const c = W.cloud || y, ex = b.x - c.x, ez = b.z - c.z, el = Math.hypot(ex, ez) || 1; this.keep = { x: c.x + ex / el * 22, y: b.y, z: c.z + ez / el * 22 }; this.think = 0; this.be('wary', this.shy); } break; }
        case 'wary': { A.low = 1; A.perk = 0; A.pant = .3; this.hunt(dt, this.keep, 5.5); if (this.left < 0) this.be('stalk', any(.6, 1.2)); break; }
        case 'tired': { if (this.since > .25) { A.sit = 1; A.pant = 1; A.wag = .4; } if (this.left < 0) this.be('stalk', any(.8, 1.8)); break; }
        case 'rear': {
          const u = this.since, UP = .95; face = to; A.perk = 1; A.wag = 1; A.rear = u < UP ? smooth(0, .3, u) : 0; if (u > .22 && u < UP) A.open = .7; if (u > .3 && u < UP) this.hop = .7 * K / this.spec.big * Math.sin((u - .3) / (UP - .3) * Math.PI); if (u > UP + .08 && u < UP + .5) A.low = 1 - smooth(UP + .22, UP + .5, u); if (u > UP + .3) A.bow = .6 * (1 - smooth(1.5, 2.05, u));
          if (this.woof === 0 && u > .3) { this.woof = 1; if (K > 2) this.bellow(); else cry('bark', b.x, b.z, this.deep, 0); }
          if (this.woof === 1 && u > UP + .17) { this.woof = 2; both('wave', b.x, b.y, b.z, .62 * K / this.spec.big); this.slam(); on.landed?.(this); }
          if (this.left < 0) this.be('stalk', any(1.2, 2.2)); break; }
        case 'crouch': { face = to; A.bow = .7; A.perk = 1; if (this.left < 0) { this.from = { x: b.x, y: b.y, z: b.z }; this.high = 3.4; this.long = .95; this.path = null; this.be('pounce'); this.leap(); } break; }
        case 'pounce': {
          free = true; const u = clamp(this.since / this.long), f = this.from, t = this.to; b.x = lerp(f.x, t.x, u); b.z = lerp(f.z, t.z, u); b.y = lerp(f.y, t.y, u); this.hop = this.high * Math.sin(u * Math.PI); A.air = 1; A.open = .8; face = Math.atan2(t.x - f.x, t.z - f.z);
          if (u >= 1) { b.put(t.x, t.y, t.z); on.stomp(this, t); this.be('tired', 1.9); } break; }
        case 'vault': { const t = this.to; face = Math.atan2(t.x - b.x, t.z - b.z); A.bow = .7; A.perk = 1; if (this.left < 0) { this.from = { x: b.x, y: b.y, z: b.z }; this.high = 2.3; this.long = .8; this.path = null; this.be('over'); this.leap(); } break; }
        case 'over': {
          free = true; const u = clamp(this.since / this.long), f = this.from, t = this.to; b.x = lerp(f.x, t.x, u); b.z = lerp(f.z, t.z, u); b.y = lerp(f.y, t.y, u); this.hop = this.high * Math.sin(u * Math.PI); A.air = 1; A.perk = 1; face = Math.atan2(t.x - f.x, t.z - f.z);
          if (u >= 1) { b.put(t.x, t.y, t.z); this.tread(1.4); on.thud?.(this, .22); this.think = 0; this.be('stalk', any(.6, 1.2)); } break; }
        case 'howl': {
          face = to; A.sit = 1; const u = this.since; if (u > .4 && u < 1.9) { A.open = .8; A.look = { turn: 0, nod: -.75 }; } if (this.woof === 0 && u > .45) { this.woof = 1; this.call(); } if (this.woof === 1 && u > 1.5) { this.woof = 2; on.called?.(this); }
          if (this.left < 0) this.be('stalk', any(1, 2)); break; }
        case 'toy': { const t = W.toy; A.perk = 1; A.wag = .6; if (t) { face = Math.atan2(t.x - b.x, t.z - b.z); A.look = { turn: 0, nod: .3, tip: .35 * Math.sin(this.since * 3) }; } if (this.left < 0) this.be('stalk', .6); break; }
        case 'pit': {
          const p = this.hole; face = this.heading ?? this.yaw; A.perk = 1; A.open = .5; A.look = { turn: .7 * Math.sin(this.since * 2.4), nod: -.2 }; if ((this.woof -= dt) < 0) { this.woof = any(.7, 1.3); cry('yip', b.x, b.z, this.deep * 1.5, this.rasp); }
          if (this.left < 0) { const o = Pits.out(p, b, y, b.r + .5); if (o) { this.from = { x: b.x, y: b.y, z: b.z }; this.to = o; this.be('climb', .7); } else this.left = .5; } break; }
        case 'climb': {
          free = true; const u = clamp(this.since / .7), f = this.from, t = this.to, e = smooth(0, 1, u); b.x = lerp(f.x, t.x, e); b.z = lerp(f.z, t.z, e); b.y = lerp(f.y, t.y, e); this.hop = .9 * Math.sin(u * Math.PI); A.air = 1; face = Math.atan2(t.x - f.x, t.z - f.z);
          if (u >= 1) { b.put(t.x, t.y, t.z); if (this.hp <= 0) { if (K > 2) { this.be('shrink', 2.2); this.woof = 0; } else this.be('friend', this.rest); } else if (K > 2) this.be('stalk', .8); else this.be('enter', this.rest); this.think = 0; } break; }
        case 'shrink': {
          face = to; A.low = 1; A.perk = 0; const g = smooth(.3, 1.9, this.since); this.grow(lerp(this.small * this.spec.big, this.small, g * g * (3 - 2 * g))); if (this.woof === 0 && this.since > .3) { this.woof = 1; cry('yip', b.x, b.z, .8, this.rasp); }
          if (this.left < 0) { this.grow(this.small); this.beast.clean(); this.marks = 0; this.be('friend', 9); this.think = 0; on.small?.(this); } break; }
        case 'friend': {
          A.wag = 1; A.perk = 1; A.pant = .5; if (d < 1.35 && Math.abs(y.y - b.y) < 1.2 || this.left < 0) { this.be('kiss', 1.45); this.licks = 0; break; }
          if ((this.think -= dt) < 0) { this.think = .3; this.straight = d < 2.5 || Paths.march(b.x, b.y, b.z, y.x, y.z) !== null; if (!this.straight && !this.goTo({ x: y.x, y: y.y, z: y.z })) this.straight = true; } if (this.straight) this.head(y.x, y.z, this.pace[0]); else this.follow(this.pace[0]); break; }
        case 'kiss': {
          face = to; swift = 14; const u = this.since; A.rear = u < 1.15 ? 1 : 0; A.lick = u > .26 && u < 1.12 ? 1 : 0; A.wag = 1; { const high = this.beast.snout.y - (this.lift ?? b.y), reach = clamp(y.y + you.body.eye - .10 - b.y - high, .06, .9); this.hop = u < 1.12 ? reach * Math.abs(Math.sin((u + .02) / .28 * Math.PI / 2)) ** .8 * smooth(0, .2, u) : 0; }
          if (d > .86) this.head(y.x, y.z, clamp((d - .80) * 9, .6, 6)); for (const [i, at] of [.27, .83, 1.05].entries()) if (this.licks === i && u > at) { this.licks++; if (d < 1.8 && !you.net) this.smooch(i); }
          if (this.left < 0) { this.be('done'); on.kissed?.(this); } break; }
        case 'done': { face = to; A.sit = 1; A.wag = 1; A.pant = .6; break; }
      }
      if (this.state === 'stalk' && W.toy && W.toy.down && !W.toy.bored && far(b, W.toy) < 12) { W.toy.bored = true; this.be('toy', 1.7); }
      if (free) { this.yaw = turn(0, this.yaw + clamp(turn(this.yaw, face) * (1 - Math.exp(-10 * dt)), -8 * dt, 8 * dt)); this.ahead = 0; this.spin = 0; this.stuck = 0; }
      else { const news = this.move(dt, face, swift, w.jump); if (news === 'step' && K > 2 && b.speed > 1) { this.tread(b.speed > 6 ? 1 : .4); on.thud?.(this, b.speed > 6 ? .22 : .07); } }
      if (!A.look && d < 30 && ['stalk', 'tired', 'wind', 'rear', 'crouch', 'friend', 'done', 'enter'].includes(this.state)) { const o = turn(this.yaw, to); if (Math.abs(o) < 1.6) A.look = { turn: clamp(o, -.95, .95), nod: -clamp(Math.atan2(1.5 - this.headAt * this.S, Math.max(.6, d)), -.5, .55) }; }
    }
    pose(dt) { const b = this.body, up = ALOFT.includes(this.state) || this.aloft; this.beast.pose({ x: b.x, y: b.y - b.lag + this.hop, z: b.z, yaw: this.yaw, speed: Math.abs(this.ahead) < .06 ? 0 : this.ahead, turning: this.spin, ...(up ? { ground: false } : {}), ...this.act }, dt); this.lift = b.y - b.lag + this.hop; }
    painted(b, hit, d) {
      if (this.hint && b.by && Gifts.hides(b.by)) { const q = b.by.body; this.hint = { x: q.x + any(-3, 3), z: q.z + any(-3, 3) }; this.nose = Math.min(this.nose, any(.3, .9)); }
      const size = .062 * clamp(this.S, .6, 2.6), s = this.mark(b, hit, d, size); if (!this.up && this.hp > 0 && Game.state === 'play') Sound.play.shield(hit.x, hit.z); if (!on.hit?.(this, b, s, size)) this.hurt(on.power(b));
    }
    hurt(n) {
      if (Game.state !== 'play' || this.hp <= 0 || !this.up) return; this.hp = Math.max(0, this.hp - n); this.sore = .3; on.bossHit?.(this); if (this.hp > 0) return;
      cry('yip', this.body.x, this.body.z, .7, this.rasp); on.beaten?.(this); this.woof = 0; still(); if (this.state === 'pit') return; if (this.state === 'pounce' || this.state === 'over' || this.state === 'climb') { this.hop = 0; this.body.put(this.to.x, this.to.y, this.to.z); } this.path = null; this.be('shrink', 2.2);
    }
  }
  class Lizard extends Boss {
    constructor(spec, d) {
      super(spec, d); this.rasp = 1; this.pace = [2.4, 6, 3.8]; this.headAt = .24; this.lobs = true; this.meet = [7.5, 5.5]; this.starts = [13, 30, 17];
      this.parts = [[-.80, .07], [-.56, .10], [-.30, .15], [0, .17], [.33, .17], [.62, .13], [.83, .11]];
    }
    grow(S) { super.grow(S); const k = this.k; this.body.r = clamp(.17 * k, .17, .7); this.body.high = Math.max(.14, .11 * k); this.mid = .066 * k; }
    tell() { cry('gurgle', this.body.x, this.body.z); }
    call() { cry('bellow', this.body.x, this.body.z); }
    smooch() { Sound.play.lick(); }
    roar() { this.call(); }
    tread(k = 1) { cry('tread', this.body.x, this.body.z, k); }
    leap() { cry('jump', this.body.x, this.body.z); }
    smash(t) { cry('stomp', t.x, t.z); }
    move(dt, face = null, swift = 8, jump = false) {
      if (this.k > 2) { const w = this.want; if (face === null && Math.hypot(w.x, w.z) * w.speed > .05) face = Math.atan2(w.x, w.z); if (face !== null) face = this.yaw + clamp(turn(this.yaw, face), -1.5 / swift, 1.5 / swift); }
      return super.move(dt, face, swift, jump);
    }
    pose(dt) {
      const p = this.hole, s = this.state, rim = !!p && this.k > 2 && (s === 'pit' || s === 'climb'), b = this.body, y = (rim ? s === 'climb' ? lerp(p.y, this.to.y, smooth(0, 1, clamp(this.since / .7))) : p.y : b.y - b.lag) + this.hop;
      if (rim !== !!this.rimmed && this.lift !== undefined) { const f = this.beast.feet, k = (this.lift - y) / this.beast.size; for (let i = 0; i < f.length; i++) f[i] = (f[i] || 0) + k; }
      this.rimmed = rim; if (!rim) return super.pose(dt);
      this.beast.pose({ x: b.x, y, z: b.z, yaw: this.yaw, speed: Math.abs(this.ahead) < .06 ? 0 : this.ahead, turning: this.spin, hole: p, ...(s === 'climb' ? { ground: false } : {}), ...this.act }, dt); this.lift = y;
    }
    get joy() { return { side: -1.5, near: -1.3, front: bounce(.55, .9), k: 1.7, spin: .75, encore: bounce(1.0, 1.0) }; }
    get proud() { return { side: -1.5, near: -1.2, k: 5.6, encore: a => { a.act = { rear: 1, wag: 1, perk: 1, pant: .6 }; } }; }
    own(dt, you, y, b, A, d, to) {
      if (this.up) A.proud = 1; if (this.state === 'pit') { const s = Math.sin(this.yaw) * this.S * .8, c = Math.cos(this.yaw) * this.S * .8, rise = Math.max(Here.ground(b.x + s, b.z + c), Here.ground(b.x - s, b.z - c)) - this.hole.y; A.low = smooth(0, .35, this.since) * clamp(1 - (rise - .1) / .9); A.wag = 1; }
      switch (this.state) {
        case 'bye': {
          if (this.since < 1.5) { A.perk = 1; A.proud = 1; A.lick = this.since > .5 ? 1 : 0; A.look = { turn: .6 * Math.sin(this.since * 3), nod: -.5 }; return { face: this.yaw }; }
          if (!this.path && !this.ran) { this.ran = true; let best = null, most = -1; for (let k = 0; k < 10; k++) { const p = Paths.around(b, 14, 34); if (p && far(p, y) > most) { most = far(p, y); best = p; } } if (best) this.goTo(best); }
          if (this.path && !this.arrived(1.2)) this.follow(4.4); else { this.want.x = -Math.sin(to); this.want.z = -Math.cos(to); this.want.speed = this.path ? 0 : 4; } if (this.since > 4 && (this.away > 26 || !this.beast.group.visible) || this.left < 0) this.gone = true; return {}; }
        case 'stalk': {
          if (this.left < 0) { if (Math.abs(turn(this.yaw, to)) < .5 || this.left < -3) this.choose(y, d); return { face: to }; }
          if (d > .95 * this.S + 2.4) { this.hunt(dt, y, d > 15 ? this.pace[1] : this.pace[2]); return {}; } return { face: to }; }
        case 'wind': {
          const u = this.since / (this.spec.wind || .95); A.puff = smooth(0, .8, u); A.perk = 1; A.open = .15 + .45 * smooth(.1, .9, u); brew(this, u); if (this.left < 0) { this.hitYou = this.got = false; this.spat = false; this.be('charge', 3); } return { face: to, swift: 9 }; }
        case 'charge': {
          const u = this.since; A.puff = 1 - smooth(.02, .14, u); A.spit = smooth(0, .06, u) * (1 - smooth(.34, .7, u)); A.open = .35 * (1 - smooth(.5, 1, u)); A.perk = 1;
          if (!this.spat) brew(this, 1); if (!this.spat && u > .07) { this.spat = true; this.pose(0); spit(ahead.set(0, -.012, .075).applyMatrix4(this.beast.mouth), y); cry('spit', b.x, b.z); }
          if (this.spat && !gob.on && u > .8 || this.left < 0) this.be('tired', this.hitYou ? 1.7 : 2.7); return { face: this.spat ? null : to, swift: 9 }; }
        case 'rear': {
          const u = this.since, UP = .95; A.perk = 1; A.rear = u < UP ? smooth(0, .34, u) : 0; A.glow = smooth(.05, .7, u) * (1 - smooth(UP + .45, UP + 1.1, u)); if (u > .22 && u < UP) A.open = .8; if (u > UP + .08 && u < UP + .5) A.low = 1 - smooth(UP + .22, UP + .5, u);
          if (this.woof === 0 && u > .3) { this.woof = 1; this.call(); }
          if (this.woof === 1 && u > UP + .17) { this.woof = 2; both('flare', b.x, b.y, b.z); cry('magic', b.x, b.z); on.landed?.(this); }
          if (this.left < 0) this.be('stalk', any(1.2, 2.2)); return { face: to }; }
        case 'howl': {
          const u = this.since; A.rear = .4 * smooth(.2, .5, u) * (1 - smooth(1.6, 2.0, u)); if (u > .4 && u < 1.9) { A.open = .8; A.look = { turn: 0, nod: -.35 }; } if (this.woof === 0 && u > .45) { this.woof = 1; this.call(); } if (this.woof === 1 && u > 1.5) { this.woof = 2; on.called?.(this); }
          if (this.left < 0) this.be('stalk', any(1, 2)); return { face: to }; }
      }
      return null;
    }
  }
  const HIGH = 24, PERCH = { easy: 3.0, medium: 2.5, hard: 2.1 }, LOCK = .85, FALLS = .5, SHOTS = { easy: 1, medium: 2, hard: 3 }, LEADS = [.55, .1, .95], AFTER = 2.2, rankOf = () => lv === HORDE.levels.easy ? 'easy' : lv === HORDE.levels.medium ? 'medium' : 'hard';
  class Weaver extends Boss {
    constructor(spec, d) { super(spec, d); this.rasp = 2; this.silk = true; this.strides = true; this.lobs = true; this.pace = [2.2, 6.8, 4.6]; this.headAt = .30; this.zipped = -99; this.fall = 0; this.below = 0; this.body.floor = function (up) { return Math.max(Walk.floor(this.x, this.z, this.y + up, .2, true), Here.WATER - .05); }; }
    grow(S) { super.grow(S); const k = this.k; this.body.r = clamp(.14 * k, .14, .7); this.body.high = clamp(.40 * S, .14, 2.2); this.mid = .30 * S; }
    fresh(p, yaw, hp) { super.fresh(p, yaw, hp); this.zipped = -99; this.fall = this.below = 0; this.hop = 9; this.be('dangle', 9); this.woof = 0; }
    tell() { cry('hiss', this.body.x, this.body.z); }
    roar() { cry('shriek', this.body.x, this.body.z); }
    call() { cry('drum', this.body.x, this.body.z); }
    tread(k) { cry('patter', this.body.x, this.body.z, k); }
    leap() { cry('zip', this.body.x, this.body.z); }
    smash(t) { cry('stomp', t.x, t.z); }
    smooch() { }
    get joy() { return { side: 1.3, near: .25, k: 1.75, spin: -.25, encore: a => { a.hop = 1.30 + .10 * Math.sin(a.since * 1.7); a.aloft = true; a.act = { hang: 1, wag: 1, perk: 1, look: { turn: .25 * Math.sin(a.since * 1.1), nod: 0 } }; } }; }
    get proud() { return { side: 1.9, near: -2.6, k: 9, encore: a => { const u = a.since % 4.2; a.act = { proud: 1, perk: 1, rear: u < 1.5 ? 1 : 0, open: u < 1.5 ? 1 : 0, wag: .4 }; } }; }
    posts(q) {
      const S = this.S, n = this.beast.legs; if (ALOFT.includes(this.state)) return; for (const l of n) { if (l.t < 1 || Math.abs(l.p.y - q.y) > 1.3) continue; let dx = q.x - l.p.x, dz = q.z - l.p.z, d = Math.hypot(dx, dz), r = .015 * S + .34; if (d >= r) continue; if (d < .01) { dx = l.p.x - this.body.x; dz = l.p.z - this.body.z; d = Math.hypot(dx, dz) || 1; nudge(q, dx / d * r, dz / d * r); } else nudge(q, dx / d * (r - d), dz / d * (r - d)); }
      if (this.beast.now.sit > .6 && Math.abs(q.y - this.body.y) < 1.6) {
        const s = Math.sin(this.yaw), c = Math.cos(this.yaw), x = q.x - this.body.x, z = q.z - this.body.z, o = clamp((x * s + z * c) / S, -.20, .06), r = lerp(.125, .11, (o + .20) / .26) * S + .36, dx = x - s * o * S, dz = z - c * o * S, d = Math.hypot(dx, dz); if (d < r) { const side = x * c - z * s < 0 ? -1 : 1; if (d < .05) nudge(q, c * side * r, -s * side * r); else nudge(q, dx / d * (r - d), dz / d * (r - d)); } }
    }
    landing(y) {
      const open = t => t && !Touch.ray(t.x, t.y + 1.4, t.z, 0, 1, 0, HIGH) ? t : null, t = open(super.landing(y)); if (t) return t;
      for (const r of [1.8, 3.4, 5]) for (let i = 0; i < 8; i++) { const a = (i + r) / 8 * TAU, x = y.x + Math.sin(a) * r, z = y.z + Math.cos(a) * r, q = open(super.landing({ x, y: Walk.floor(x, z, y.y + .8, .1), z })); if (q) return q; } return null;
    }
    get omen() { const s = this.state; if (s !== 'perch' && s !== 'drop' || this.k < 2) return null; const u = s === 'drop' ? 1 : clamp(this.since / PERCH[rankOf()]); return { x: this.body.x, y: this.body.y, z: this.body.z, wide: lerp(1.0, 2.6, u), soft: lerp(1.6, .5, u), dark: lerp(.25, .85, u), flat: true }; }
    get beam() { const k = smooth(6, 2.5, this.k) * (this.state === 'dangle' ? smooth(0, .8, this.since) : 1); if (k <= 0 || this.state === 'off') return null; const p = this.middle(V3()); return { x: p.x, y: p.y + .9, z: p.z, r: 3.2, col: [4.4, 5.8, 8.0], k }; }
    get locked() { return this.state === 'perch' && this.since > PERCH[rankOf()] - LOCK || this.state === 'drop'; }
    shoot(y) {
      this.pose(0); const f = this.beast.spinner, d = Math.hypot(y.x - f.x, y.z - f.z), T = clamp(d / 15, .5, 1.1), lead = LEADS[this.shot % 3], tx = y.x + (y.vx || 0) * T * lead, tz = y.z + (y.vz || 0) * T * lead, ty = Here.ground(tx, tz) + .9;
      both('web', f.x, f.y, f.z, (tx - f.x) / T, (ty - f.y) / T + .5 * Webs.FALL * T, (tz - f.z) / T, this.k / this.spec.big); cry('thwip', f.x, f.z);
    }
    choose(y, d) {
      const opts = [], seen = Touch.clear(this.middle(V3()), y === W.you.body ? W.you.middle(V3()) : V3(y.x, y.y + 1, y.z)), now = Game.clock;
      if (seen && !W.safe && d > 4.5 && d < 27) opts.push('wind', 'wind', 'wind'); if (d < .92 * this.S && !W.safe) opts.push('rear', 'rear', 'rear', 'rear'); if (d < 24 && !W.safe && now - this.zipped > 9) opts.push('zip', 'zip'); if (now - this.howled > 24 && out.filter(o => !o.beat && !o.boss).length < 2) opts.push('howl', 'howl');
      const fresh = opts.filter(o => o !== this.did), o = this.did = pick(fresh.length ? fresh : opts.length ? opts : ['stalk']); this.woof = 0; this.path = null;
      if (o === 'wind') { this.be('wind', this.spec.wind); this.tell(); } else if (o === 'rear') this.be('rear', 2.0); else if (o === 'zip') { this.be('zip', 3); } else if (o === 'howl') { this.be('howl', 2.2); this.howled = now; } else this.be('stalk', any(.8, 1.6));
    }
    hurt(n) { const h = this.hop; super.hurt(n); if (this.state === 'shrink' && !this.since) this.fall = h; }
    own(dt, you, y, b, A, d, to) {
      const S = this.S, u = this.since; if (this.up) A.proud = 1;
      switch (this.state) {
        case 'dangle': {
          const T = 2.3, k = clamp(u / T), at = 1.28; this.hop = u < 4.0 ? lerp(9, at, 1 - (1 - k) ** 3) + .05 * Math.sin(u * 2.2) * k : at * (1 - ((u - 4.0) / .36) ** 2); A.hang = u < 4.0 ? 1 : 0; A.wag = .7; A.perk = 1;
          if (this.woof === 0 && u > 1.5) { this.woof = 1; cry('chirp', b.x, b.z); on.spotted?.(this); } if (this.woof === 1 && u > 2.9) { this.woof = 2; cry('chirp', b.x, b.z); }
          if (u >= 4.36) { this.hop = 0; this.from = null; this.be('grow', 3.75); this.woof = 0; } return { face: to, free: true }; }
        case 'grow': {
          const HOP = .55, LONG = .55, GO = 1.35, q = this.back; A.perk = 1; A.drum = smooth(.05, .2, u) * (1 - smooth(.4, .5, u)); if (this.woof === 0 && u > .1) { this.woof = 1; cry('patter', b.x, b.z, .5); }
          if (q && u > HOP) { const f = this.from ||= { x: b.x, y: b.y, z: b.z }, k = clamp((u - HOP) / LONG); b.x = lerp(f.x, q.x, k); b.y = lerp(f.y, q.y, k); b.z = lerp(f.z, q.z, k); this.hop = 1.1 * Math.sin(k * Math.PI); A.air = 1; this.aloft = k < 1; if (k >= 1) { b.put(q.x, q.y, q.z); this.from = this.back = null; cry('patter', b.x, b.z, .4); } return { face: to, free: true }; }
          if (u > GO) { const g = smooth(GO, GO + 1.9, u); this.grow(lerp(this.small, this.small * this.spec.big, g * g * (3 - 2 * g))); A.rear = smooth(GO + .7, GO + 1.3, u) * (1 - smooth(GO + 2, GO + 2.3, u)); A.open = smooth(GO + .5, GO + 1, u); if (this.woof < 2) { this.woof = 2; cry('rumble', b.x, b.z); on.growing?.(this); } }
          if (this.left < 0) { this.grow(this.small * this.spec.big); on.grown?.(this); this.howled = Game.clock - 10; this.be('stalk', 1.2); } return { face: to }; }
        case 'stalk': {
          this.below = d < .30 * S ? this.below + dt : 0; if (this.below > .8 && !W.safe) { this.below = 0; this.be('crouch', 1.0); this.tell(); on.sitting?.(this); return { face: this.yaw }; }
          if (this.left < 0) { if (Math.abs(turn(this.yaw, to)) < .6 || this.left < -2.5) this.choose(y, d); return { face: to, swift: 3 }; }
          if (W.toy && W.toy.down && !W.toy.bored && far(b, W.toy) < 12) return null; if (d > .72 * S) { this.hunt(dt, y, d > 15 ? this.pace[1] : this.pace[2]); return { swift: 3 }; } return { face: to, swift: 3 }; }
        case 'wind': { A.puff = smooth(0, .5, u); A.perk = 1; Webs.brew(this.beast.spinner, u / this.spec.wind, this.k / this.spec.big); if (this.left < 0) { this.shot = 0; this.hitYou = this.got = false; this.fired = -1; this.be('charge', 5); } return { face: to, swift: 5 }; }
        case 'charge': {
          const many = SHOTS[rankOf()], EVERY = .44, e = u - this.fired; A.puff = this.shot < many || e < .35 ? 1 : 0; A.perk = 1; if (this.fired >= 0) A.spit = smooth(0, .04, e) * (1 - smooth(.10, .28, e)); if (this.shot < many && u > .05 + this.shot * EVERY) { this.shoot(y); this.shot++; this.fired = u; } else if (this.shot < many) Webs.brew(this.beast.spinner, e / EVERY, this.k / this.spec.big);
          if (this.shot >= many && u - this.fired > 1.0 || this.left < 0) this.be('tired', this.hitYou ? 1.3 : 2.4); return { face: to, swift: 4 }; }
        case 'rear': {
          const UP = 1.0; A.perk = 1; A.rear = u < UP ? smooth(0, .34, u) : 0; A.open = u > .2 && u < UP + .2 ? 1 : 0; if (u >= UP) A.low = .9 * (1 - smooth(UP + .3, UP + .6, u));
          if (this.woof === 0 && u > .28) { this.woof = 1; this.roar(); } if (this.woof === 1 && u > UP + .10) { this.woof = 2; on.slammed?.(this); } if (this.left < 0) this.be('stalk', any(.9, 1.8)); return { face: u < .75 ? to : this.yaw, swift: 5 }; }
        case 'crouch': { A.perk = 1; A.wag = 1; A.open = .6; if (this.left < 0) { on.sat?.(this); this.be('tired', 2.1); } return { face: this.yaw }; }
        case 'tired': { A.sit = 1; A.pant = 1; A.wag = .25; if (this.left < 0) this.be('stalk', any(.7, 1.5)); return { face: null }; }
        case 'zip': {
          const k = clamp((u - .4) / 1.0); if (k <= 0) { A.low = 1; return { face: to }; } A.hang = 1; this.hop = HIGH * k * k; if (this.woof === 0) { this.woof = 1; this.leap(); on.zipped?.(this); } if (k >= 1) { this.zipped = Game.clock; this.spot = null; this.think = 0; this.be('perch', PERCH[rankOf()]); this.woof = 0; } return { face: this.yaw, free: true }; }
        case 'perch': {
          this.hop = HIGH; A.hang = 1; A.proud = 1; if (this.left > LOCK && (this.think -= dt) < 0) { this.think = .16; const t = W.safe ? null : this.landing(y); if (t) this.spot = t; }
          const t = this.spot; if (t && this.left > LOCK * .8) { const e = far(b, t), v = Math.min(e, Math.max(6.2, e * 1.3) * dt); if (e > .01) { b.x += (t.x - b.x) / e * v; b.z += (t.z - b.z) / e * v; } b.y = damp(b.y, Walk.floor(b.x, b.z, Math.max(t.y, Here.ground(b.x, b.z)) + .6, .1), 12, dt); b.vx = b.vz = 0; b.lag = 0; }
          if (this.woof === 0 && this.left < LOCK) { this.woof = 1; if (t) b.put(t.x, t.y, t.z); cry('creak', b.x, b.z); }
          if (this.left < 0) this.be('drop', 9); return { face: to, free: true }; }
        case 'drop': { const k = clamp(u / FALLS); this.hop = HIGH * (1 - k * k); A.air = 1; A.open = 1; if (k >= 1) { this.hop = 0; on.dropped?.(this, { x: b.x, y: b.y, z: b.z }); this.be('tired', 2.5); } return { face: to, free: true }; }
        case 'howl': { A.drum = smooth(.1, .3, u) * (1 - smooth(1.5, 1.8, u)); A.perk = 1; if (this.woof === 0 && u > .15) { this.woof = 1; this.call(); } if (this.woof === 1 && u > 1.4) { this.woof = 2; on.called?.(this); } if (this.left < 0) this.be('stalk', any(1, 2)); return { face: to }; }
        case 'shrink': {
          const g = smooth(.3, 1.9, u); if (this.fall > 0) this.hop = this.fall * (1 - smooth(0, .55, u) ** 2); A.low = 1; this.grow(lerp(this.small * this.spec.big, this.small * AFTER, g * g * (3 - 2 * g))); if (this.woof === 0 && u > .3) { this.woof = 1; cry('chirp', b.x, b.z); }
          if (this.left < 0) { this.grow(this.small * AFTER); this.beast.clean(); this.marks = 0; this.fall = 0; this.be('friend', 6); this.think = 0; on.small?.(this); } return { face: to }; }
        case 'friend': {
          A.wag = 1; A.perk = 1; if (d < 2.2 || this.left < 0) { this.path = null; this.be('kiss', 3.6); this.licks = 0; return { face: to }; } if ((this.think -= dt) < 0) { this.think = .3; this.straight = d < 2.5 || Paths.march(b.x, b.y, b.z, y.x, y.z) !== null; if (!this.straight && !this.goTo({ x: y.x, y: y.y, z: y.z })) this.straight = true; } if (this.straight) this.head(y.x, y.z, this.pace[0]); else this.follow(this.pace[0]); return {}; }
        case 'kiss': { A.dance = 1; A.wag = 1; A.perk = 1; for (const [i, at] of [.3, 1.2, 2.1].entries()) if (this.licks === i && u > at) { this.licks++; cry('chirp', b.x, b.z); } if (this.left < 0) { this.be('done'); on.kissed?.(this); } return { face: to }; }
        case 'done': { A.dance = 1; A.wag = 1; A.perk = 1; return { face: to }; }
      }
      return null;
    }
  }
  const rings = [], AROUND = 96, WIDE = 1.15, FRONT = .62, FAR = 21, COS = Array.from({ length: AROUND + 1 }, (_, j) => Math.cos(j / AROUND * TAU)), SIN = Array.from({ length: AROUND + 1 }, (_, j) => Math.sin(j / AROUND * TAU));
  const SWELLS = [[0, 1, 1], [-2.5, .46, .85], [-4.6, .22, .7]];
  const ROWS = [-1, -.8, -.6, -.44, -.3, -.15, 0, .1, .2, .31, .45, FRONT].map(u => u < 0 ? [u, smooth(-1, 0, u), 6 * (u + 1) * -u] : [u, 1 - smooth(0, FRONT, u), -6 * (u / FRONT) * (1 - u / FRONT) / FRONT]);
  const BITS = 1100, SPEED = 11;
  const view = { value: null }, away = { value: null }, real = { value: 1 }, REACH = 64, nothing = () => { const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.needsUpdate = true; return t; }; let seen = null, deep = null, flat = null, eye = null, stamp = -1, tried = false, origin = null;
  function strip(rows, sets) {
    const n = sets * (AROUND + 1) * rows.length, how = new Float32Array(n * 4), index = []; let i = 0;
    for (let s = 0; s < sets; s++) for (let j = 0; j <= AROUND; j++) for (const [, h, k] of rows) { how[i++] = j / AROUND; how[i++] = h; how[i++] = k; how[i++] = s; }
    for (let s = 0; s < sets; s++) for (let j = 0; j < AROUND; j++) for (let k = 0; k < rows.length - 1; k++) { const a = (s * (AROUND + 1) + j) * rows.length + k, b = a + rows.length; index.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('how', new THREE.BufferAttribute(how, 4)); g.setIndex(index); return g;
  }
  function looks() {
    const ground = Look.make( `attribute vec4 how; uniform vec3 highs, wides; varying vec3 vP, vN, vHow; varying vec4 vG;
      void main() { int i = int(how.w + .5); float H = highs[i], a = how.x * 6.2831853, s = H * how.z / wides[i]; vec4 g = modelMatrix * vec4(position, 1.), w = g; w.y += H * how.y;
        vP = w.xyz; vN = vec3(-cos(a) * s, 1., -sin(a) * s); vec4 e = viewMatrix * g; vHow = vec3(how.y, H, -e.z); vG = projectionMatrix * e; gl_Position = projectionMatrix * viewMatrix * w; }`,
     `uniform sampler2D view, away; uniform float real; varying vec3 vN, vHow; varying vec4 vG;
      // broken into plates: how far it is to the nearest break, and a number for the plate you are on
      vec2 plates(vec2 q) { vec2 i = floor(q), f = fract(q); float a = 9., b = 9., id = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), c = i + g; float d = length(g + vec2(h2(c), h2(c + 37.1)) - f); if (d < a) { b = a; a = d; id = h2(c + 11.3); } else if (d < b) b = d; } return vec2(b - a, id); }
      void main() {
        float p = vHow.x, H = vHow.y; if (p * H < .004) discard;
        for (int i = 0; i < 4; i++) { vec4 q = pits[i]; float k = pitHow[i].z; if (k <= 0.) continue; vec2 o = vP.xz - q.xy; float r = length(o); if (r < q.z * 1.2 && r < q.z * pitEdge(atan(o.x, o.y), pitHow[i].x) * k) discard; }      // an open pothole stays a hole
        vec3 n = normalize(vN), v = normalize(cameraPosition - vP), gray = vec3(.2), now = lit(gray, n, v, 1., 0., 0.), was = lit(gray, vec3(0., 1., 0.), v, 1., 0., 0.);
        vec2 plate = plates(vP.xz * 2.3); float open = smoothstep(.12, .6, p) * clamp(H / .3, 0., 1.), crack = open * (1. - smoothstep(.012 + .034 * open, .03 + .06 * open, plate.x));
        float tone = clamp(dot(now, vec3(.3, .6, .1)) / max(dot(was, vec3(.3, .6, .1)), .0004), .4, 1.7) * (1. + (plate.y - .5) * .22 * open) * mix(.8, 1., smoothstep(0., .22, p));
        vec3 c;
        if (real > .5) { vec2 at = vG.xy / vG.w * .5 + .5; at = clamp(1. - abs(1. - abs(at)), .002, .998); float near = dot(texture2D(away, at), vec4(1., 1. / 255., 1. / 65025., 1. / 16581375.)) * ${REACH}.; if (near < vHow.z - .12 - vHow.z * vHow.z * .003) at = gl_FragCoord.xy / vec2(textureSize(view, 0)); c = lin(texture2D(view, at).rgb) * tone; c = mix(c * 12.92, 1.055 * pow(c, vec3(.41666)) - .055, step(.0031308, c)); }
        else c = show(mist(now * 5. * lin(mix(vec3(.42, .35, .26), vec3(.60, .53, .41), plate.y)) * mix(.8, 1., smoothstep(0., .22, p))));      // where the picture cannot be copied: bare earth
        gl_FragColor = vec4(mix(c, show(mist(now * 5. * lin(vec3(.30, .22, .15)) * .7)), crack), 1.);
      }`, { transparent: true, forceSinglePass: true, extra: { view, away, real, highs: { value: V3() }, wides: { value: V3(...SWELLS.map(s => WIDE * s[2])) } } });
    const bits = Look.make( `attribute vec4 how; uniform float reach, tall, px; varying vec3 vP; varying float vTone;
      void main() { float t = (reach - how.y) / ${SPEED}., up = (1.5 + 2.4 * how.w) * tall / .62 * (1. - smoothstep(${FAR - 9}., ${FAR - 2}., how.y)), life = up / 4.9; vTone = how.z;
        if (t <= 0. || t >= life || up < .3) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; vP = position; return; }
        vec3 p = position; p.xz += vec2(cos(how.x), sin(how.x)) * t * (1. + 3. * how.z); p.y += tall * .8 + up * t - 4.9 * t * t; vP = p;
        vec4 e = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * e; gl_PointSize = max(1.5, (.05 + .09 * how.z * how.z) * (1. - .5 * t / life) * px / -e.z); }`,
     `varying float vTone;
      void main() { vec2 q = gl_PointCoord - .5; float a = atan(q.y, q.x); if (length(q) > .33 + .10 * sin(a * 3. + vTone * 40.) + .06 * sin(a * 5. + vTone * 90.)) discard; gl_FragColor = vec4(show(mist(lit(lin(mix(vec3(.26, .20, .15), vec3(.50, .47, .42), vTone)), normalize(vec3(q.x, .7, -q.y)), normalize(cameraPosition - vP), 1., 0., 0.))), 1.); }`,
      { extra: { reach: { value: 0 }, tall: { value: .62 }, px: { value: 400 } } });
    return [ground, bits];
  }
  function peek(R, S, cam) {
    if (!real.value || R.getRenderTarget() || R.info.render.frame === stamp) return; const cv = R.domElement, gl = R.getContext(), w = cv.width >> 1, h = cv.height >> 1;
    if (!seen || seen.image.width !== cv.width || seen.image.height !== cv.height) { seen?.dispose(); seen = new THREE.FramebufferTexture(cv.width, cv.height); seen.magFilter = seen.minFilter = THREE.LinearFilter; seen.generateMipmaps = false; view.value = seen; }
    if (!tried) gl.getError(); R.copyFramebufferToTexture(origin ||= new THREE.Vector2(), seen); if (!tried) { tried = true; if (gl.getError()) { real.value = 0; return; } }
    stamp = R.info.render.frame;
    if (!deep || deep.width !== w || deep.height !== h) { deep?.dispose(); deep = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); away.value = deep.texture; }
    flat ||= new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader:  `
      #include <common>
      #include <skinning_pars_vertex>
      varying float vFar;
      void main() {
        #include <skinbase_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        #include <project_vertex>
        vFar = -mvPosition.z;
      }`, fragmentShader:  `varying float vFar; void main() { vec4 e = fract(clamp(vFar / ${REACH}., 0., .99999) * vec4(1., 255., 65025., 16581375.)); gl_FragColor = e - e.yzww * vec4(1. / 255., 1. / 255., 1. / 255., 0.); }` });
    eye ||= new THREE.PerspectiveCamera(); eye.copy(cam, false); eye.far = 30; eye.updateProjectionMatrix(); eye.layers.mask = cam.layers.mask;
    const shown = rings.map(r => [r.m.visible, r.grit.visible]), keep = S.overrideMaterial, color = R.getClearColor(new THREE.Color()), alpha = R.getClearAlpha(); for (const r of rings) r.m.visible = r.grit.visible = false;
    S.overrideMaterial = flat; R.setRenderTarget(deep); R.setClearColor(0xffffff, 1); R.state.buffers.depth.setMask(true); R.state.buffers.color.setMask(true); R.clear(); R.render(S, eye); R.setRenderTarget(null); R.setClearColor(color, alpha); S.overrideMaterial = keep; rings.forEach((r, i) => { [r.m.visible, r.grit.visible] = shown[i]; }); stamp = R.info.render.frame;
  }
  function slot() {
    const [ground, bits] = looks(), m = new THREE.Mesh(strip(ROWS, SWELLS.length), ground), g = new THREE.BufferGeometry(), how = new Float32Array(BITS * 4), rnd = seeded(47 + rings.length);
    for (let i = 0; i < BITS; i++) { how[i * 4] = rnd() * TAU; how[i * 4 + 1] = lerp(1.9, FAR - 2, Math.sqrt(rnd())); how[i * 4 + 2] = rnd(); how[i * 4 + 3] = rnd(); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BITS * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('how', new THREE.BufferAttribute(how, 4));
    const grit = new THREE.Points(g, bits), r = { m, grit, on: false }; for (const o of [m, grit]) { o.frustumCulled = false; o.visible = false; scene.add(o); } m.renderOrder = 3; m.onBeforeRender = peek;
    grit.onBeforeRender = (R, S, cam) => { bits.uniforms.px.value = R.getDrawingBufferSize(size).y * .5 * cam.projectionMatrix.elements[5]; }; away.value ||= nothing(); rings.push(r); return r;
  }
  const size = new THREE.Vector2();
  function wave(x, y, z, high = .62) {
    const r = rings.find(q => !q.on); if (!r) return; Object.assign(r, { on: true, x, y, z, r: 1.4, high, hit: false, heard: false }); r.m.visible = r.grit.visible = true;
    const P = r.grit.geometry.attributes.position, how = r.grit.geometry.attributes.how.array; for (let i = 0; i < BITS; i++) { const a = how[i * 4], q = how[i * 4 + 1], u = x + Math.cos(a) * q, v = z + Math.sin(a) * q; P.setXYZ(i, u, Here.ground(u, v), v); } P.needsUpdate = true; r.grit.material.uniforms.tall.value = high; swell(r);
  }
  function swell(r) {
    const P = r.m.geometry.attributes.position, A = P.array, hs = r.m.material.uniforms.highs.value; let i = 0; r.grit.material.uniforms.reach.value = r.r;
    SWELLS.forEach(([off, tall, wide], s) => { const rc = r.r + off, W = WIDE * wide, H = rc > .7 ? r.high * tall * smooth(.7, 2.6, rc) * (1 - smooth(FAR - 5, FAR, rc)) : 0; hs.setComponent(s, H);
      for (let j = 0; j <= AROUND; j++) { const c = COS[j], n = SIN[j]; if (!H) { for (let q = 0; q < ROWS.length; q++) { A[i++] = r.x; A[i++] = r.y; A[i++] = r.z; } continue; }
        const back = Math.max(rc - W, 0), g0 = Here.ground(r.x + c * back, r.z + n * back), g1 = Here.ground(r.x + c * rc, r.z + n * rc), fore = rc + FRONT * W, g2 = Here.ground(r.x + c * fore, r.z + n * fore);
        for (const [u] of ROWS) { const q = Math.max(rc + u * W, 0); A[i++] = r.x + c * q; A[i++] = (u < 0 ? lerp(g1, g0, -u) : lerp(g1, g2, u / FRONT)) + .012; A[i++] = r.z + n * q; } } });
    P.needsUpdate = true;
  }
  function still() { for (const r of rings) { r.on = false; r.m.visible = r.grit.visible = false; } for (const r of halos) { r.on = false; r.m.visible = r.sparks.visible = false; } gob.on = false; if (gob.m) gob.m.visible = false; Webs.clear(true); }
  function roll(dt, you, play) {
    for (const r of rings) { if (!r.on) continue; r.r += SPEED * dt; const y = you.body, d = Math.hypot(y.x - r.x, y.z - r.z); if (r.r + SWELLS[SWELLS.length - 1][0] > FAR) { r.on = false; r.m.visible = r.grit.visible = false; continue; }
      if (!r.heard && d < FAR - 1 && d - r.r < SPEED * .5) { r.heard = true; if (d > 3) Sound.play.ripple(); }
      swell(r); passes(r, y, d, play); }
    for (const r of halos) { if (!r.on) continue; r.r += SPEED * dt; if (r.r + GLOW[0] > FAR) { r.on = false; r.m.visible = r.sparks.visible = false; continue; } shine(r); const y = you.body; passes(r, y, Math.hypot(y.x - r.x, y.z - r.z), play); }
    fly(dt, you, play); Webs.tick(dt, you, play, caught);
  }
  function caught() { const who = marley; if (!who) return; who.hitYou = true; on.got?.(); on.bite(who, who.spec.charge, null, false, 'web'); }
  function passes(r, y, d, play) { if (play && !r.hit && r.r < FAR - 1 && Math.abs(r.r - d) < .5) { r.hit = true; if (W.safe) on.fizzled?.(); else if (y.on && y.y - Here.ground(y.x, y.z) < .9) on.bite(marley, marley.spec.wave, { x: (y.x - r.x) / (d || 1), z: (y.z - r.z) / (d || 1) }, true); else on.dodged?.(); } }
  const halos = [], GLOW = [-5.4, -3.8, -2.4, -1.3, -.6, -.2, 0, .22, .6], VEIL = [0, .12, .3, .55, .85], SPARKS = 420;
  function halo() {
    const rows = GLOW.length + VEIL.length, n = (AROUND + 1) * rows, how = new Float32Array(n * 3), index = []; let i = 0;
    for (let j = 0; j <= AROUND; j++) { for (const m of GLOW) { how[i++] = j / AROUND; how[i++] = m; how[i++] = 0; } for (const h of VEIL) { how[i++] = j / AROUND; how[i++] = h; how[i++] = 1; } }
    for (let j = 0; j < AROUND; j++) for (let k = 0; k < rows - 1; k++) { if (k === GLOW.length - 1) continue; const a = j * rows + k, b = a + rows; index.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('how', new THREE.BufferAttribute(how, 3)); g.setIndex(index);
    const light = Look.make( `attribute vec3 how; varying vec3 vP, vHow; void main() { vHow = how; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
     `uniform float power; varying vec3 vHow;
      void main() {
        float a = vHow.x * 6.2831853, k; vec3 col;
        if (vHow.z < .5) {
          float m = vHow.y, edge = exp(-abs(m) * (m > 0. ? 7. : 2.6)), echo = .50 * exp(-pow((m + 1.9) / .26, 2.)) + .28 * exp(-pow((m + 3.6) / .30, 2.)), left = .16 * exp(m * .55) * step(m, 0.);
          k = (edge * 1.25 + echo + left) * (.78 + .22 * sin(a * 41. + time * 8.) * sin(a * 13. - time * 5.)); col = mix(vec3(1., .50, .08), vec3(1., .90, .55), clamp(edge * 1.1, 0., 1.));
        } else {
          float h = vHow.y / .85, tongue = .55 + .45 * sin(a * 67. + time * 13.) * sin(a * 29. - time * 7.);
          k = pow(1. - h, 2.) * mix(1., tongue, smoothstep(.1, .6, h)) * .9; col = mix(vec3(1., .86, .45), vec3(1., .55, .10), h);
        }
        gl_FragColor = vec4(col * k * power, 1.);
      }`, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, extra: { power: { value: 0 } } });
    const sg = new THREE.BufferGeometry(), sh = new Float32Array(SPARKS * 4), rnd = seeded(91 + halos.length); for (let k = 0; k < SPARKS; k++) { sh[k * 4] = rnd() * TAU; sh[k * 4 + 1] = lerp(2, FAR - 1.5, Math.sqrt(rnd())); sh[k * 4 + 2] = rnd(); sh[k * 4 + 3] = rnd(); }
    sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3).setUsage(THREE.DynamicDrawUsage)); sg.setAttribute('how', new THREE.BufferAttribute(sh, 4));
    const twinkle = Look.make( `attribute vec4 how; uniform float reach, px, time; varying vec3 vP; varying float vK;
      void main() { float t = (reach - how.y) / ${SPEED}., life = .7 + .8 * how.w; vP = position; vK = 0.;
        if (t <= 0. || t >= life) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; return; }
        vec3 p = position; p.y += .1 + t * (.7 + 1.5 * how.z); p.xz += vec2(cos(how.x), sin(how.x)) * t * .8 + vec2(sin(t * 7. + how.z * 40.), cos(t * 6. + how.w * 40.)) * .10; vP = p;
        vec4 e = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * e; vK = sin(t / life * 3.14159) * (.6 + .4 * sin(time * 30. + how.z * 90.)) * (1. - smoothstep(${FAR - 7}., ${FAR - 1}., how.y));
        gl_PointSize = max(1.5, (.06 + .08 * how.w) * px / -e.z); }`,
     `varying float vK;
      void main() { vec2 q = gl_PointCoord - .5; float r = length(q), dot_ = max(0., 1. - r * 2.), glint = max(0., 1. - 60. * abs(q.x * q.y)) * dot_; gl_FragColor = vec4(vec3(1., .80, .32) * (dot_ * dot_ + .7 * glint) * vK * 1.5, 1.); }`,
      { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, extra: { reach: { value: 0 }, px: { value: 400 } } });
    const m = new THREE.Mesh(g, light), sparks = new THREE.Points(sg, twinkle), r = { m, sparks, on: false }; for (const o of [m, sparks]) { o.frustumCulled = false; o.visible = false; o.renderOrder = 4; scene.add(o); }
    sparks.onBeforeRender = (R, S, cam) => { twinkle.uniforms.px.value = R.getDrawingBufferSize(size).y * .5 * cam.projectionMatrix.elements[5]; }; halos.push(r); return r;
  }
  function flare(x, y, z) {
    const r = halos.find(q => !q.on); if (!r) return; Object.assign(r, { on: true, x, y, z, r: 1.4, hit: false }); r.m.visible = r.sparks.visible = true;
    const P = r.sparks.geometry.attributes.position, how = r.sparks.geometry.attributes.how.array; for (let i = 0; i < SPARKS; i++) { const a = how[i * 4], q = how[i * 4 + 1], u = x + Math.cos(a) * q, v = z + Math.sin(a) * q; P.setXYZ(i, u, Here.ground(u, v), v); } P.needsUpdate = true; shine(r);
  }
  function shine(r) {
    const P = r.m.geometry.attributes.position, A = P.array, R0 = r.r, back = -GLOW[0], mid = 2.4, fore = GLOW[GLOW.length - 1]; let i = 0;
    for (let j = 0; j <= AROUND; j++) { const c = COS[j], n = SIN[j], at = q => Here.ground(r.x + c * q, r.z + n * q), g0 = at(Math.max(R0 - back, 0)), g1 = at(Math.max(R0 - mid, 0)), g2 = at(R0), g3 = at(R0 + fore);
      for (const m of GLOW) { const q = Math.max(R0 + m, 0); A[i++] = r.x + c * q; A[i++] = (m > 0 ? lerp(g2, g3, m / fore) : m > -mid ? lerp(g2, g1, -m / mid) : lerp(g1, g0, (-m - mid) / (back - mid))) + .07; A[i++] = r.z + n * q; }
      for (const h of VEIL) { A[i++] = r.x + c * R0; A[i++] = g2 + .07 + h; A[i++] = r.z + n * R0; } }
    P.needsUpdate = true; r.m.material.uniforms.power.value = 1.6 * smooth(1.4, 3, R0) * (1 - smooth(FAR - 6, FAR, R0)); r.sparks.material.uniforms.reach.value = R0;
  }
  const SLIME = [.10, .62, .012], GOB = .27, FALL = 9, gob = { on: false, m: null, p: V3(), v: V3(), drip: 0, who: null, size: GOB };
  function gobLook() {
    const m = new THREE.Mesh(SHAPE.ball(1, 20, 14), Look.make( `uniform float time; varying vec3 vP, vN;
      void main() { vec3 p = position * (1. + .16 * sin(time * 19. + position.y * 5.) * sin(time * 13. + position.x * 4. + 1.) + .08 * sin(time * 27. + position.z * 7.)); vec4 w = modelMatrix * vec4(p, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
     `varying vec3 vN;
      void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vP); float rim = pow(1. - max(dot(n, v), 0.), 2.2); float top = n.y * .5 + .5, wet = pow(max(dot(n, normalize(v + vec3(.25, .9, .15))), 0.), 34.); vec3 c = lit(lin(vec3(.30, .86, .10)), n, v, 1., .75, 1.) + lin(vec3(.36, 1., .12)) * (.14 + .26 * top * top + .9 * rim) + vec3(.55, .8, .42) * .5 * wet; gl_FragColor = vec4(show(mist(c)), 1.); }`));
    m.visible = false; m.frustumCulled = false; scene.add(m); return m;
  }
  function spit(from, y) {
    const d = Math.hypot(y.x - from.x, y.z - from.z), T = clamp(d / 15, .55, 1.15), lead = .45, tx = y.x + (y.vx || 0) * T * lead, tz = y.z + (y.vz || 0) * T * lead, ty = Here.ground(tx, tz) + .9; both('spit', from.x, from.y, from.z, (tx - from.x) / T, (ty - from.y) / T + .5 * FALL * T, (tz - from.z) / T);
  }
  function launch(x, y, z, vx, vy, vz) {
    if (!gob.m) return; const from = gob.p.set(x, y, z), who = marley; gob.v.set(vx, vy, vz); gob.on = true; gob.brewing = false; gob.who = who; gob.drip = 0; gob.size = GOB * clamp(who.k / who.spec.big, .3, 1); gob.m.visible = true; gob.m.position.copy(from); gob.m.scale.setScalar(gob.size);
    for (let i = 0; i < 10; i++) Paint.speck(from.x, from.y, from.z, gob.v.x * any(.2, .6) + any(-1.5, 1.5), gob.v.y * any(.2, .6) + any(-.5, 1.5), gob.v.z * any(.2, .6) + any(-1.5, 1.5), SLIME, any(.03, .07), any(.3, .6), 1, { g: 9, d: 1 });
  }
  function brew(who, u) { if (!gob.m || gob.on) return; gob.size = GOB * clamp(who.k / who.spec.big, .3, 1); gob.brewing = true; gob.m.position.set(0, -.012, .075).applyMatrix4(who.beast.mouth); gob.m.quaternion.identity(); gob.m.scale.setScalar(gob.size * (.12 + .78 * smooth(0, 1, u))); if (Math.random() < .5) Paint.speck(gob.m.position.x + any(-.1, .1), gob.m.position.y - .1, gob.m.position.z + any(-.1, .1), any(-.3, .3), any(-.6, 0), any(-.3, .3), SLIME, any(.025, .05), any(.3, .6), 1, { g: 8, d: 1 }); }
  const ahead = V3();
  function fly(dt, you, play) {
    if (!gob.on) { if (gob.m) { gob.m.visible = !!gob.brewing; gob.brewing = false; } return; } const p = gob.p, v = gob.v, n = Math.max(1, Math.ceil(dt / .012)), h = dt / n, R = gob.size;
    for (let i = 0; i < n; i++) {
      const sp = v.length() || 1, t = Touch.ray(p.x, p.y, p.z, v.x / sp, v.y / sp, v.z / sp, sp * h + R * .5); if (t) return splash(p.x + v.x / sp * t.t, p.y + v.y / sp * t.t, p.z + v.z / sp * t.t, t.nx, t.ny, t.nz, you, play, false);
      v.y -= FALL * h; p.addScaledVector(v, h);
      if (play) for (const f of Crew.on ? Crew.team : [you]) { const y = f.body, cy = clamp(p.y, y.y + .2, y.y + (y.eye || 1.6) + .12); if (Math.hypot(p.x - y.x, p.y - cy, p.z - y.z) < .5 + R * .5) return splash(p.x, Math.max(p.y, Here.ground(p.x, p.z)), p.z, 0, 1, 0, you, play, true, f); }
      const g = Here.ground(p.x, p.z); if (p.y < g + R * .4) return splash(p.x, g, p.z, 0, 1, 0, you, play, false);
    }
    gob.m.position.copy(p); gob.m.lookAt(ahead.copy(p).add(v)); gob.m.scale.set(R, R, R * 1.3);
    gob.drip -= dt; while (gob.drip < 0) { gob.drip += .03; Paint.speck(p.x + any(-.5, .5) * R, p.y + any(-.5, .5) * R, p.z + any(-.5, .5) * R, v.x * .12, v.y * .12, v.z * .12, SLIME, any(.03, .065), any(.35, .7), 1, { g: 7, d: 1.5 }); }
  }
  function splash(x, y, z, nx, ny, nz, you, play, direct, on_ = you) {
    gob.on = false; gob.m.visible = false; const s = gob.size / GOB, b = you.body, who = gob.who, flat = Math.hypot(gob.v.x, gob.v.z) || 1;
    if (!direct) { Paint.splat(x, y, z, nx, ny, nz, SLIME, .62 * s); if (ny > .7) for (let i = 0; i < 9; i++) { const a = any(0, TAU), q = any(.45, 1.25) * s, u = x + Math.cos(a) * q, w = z + Math.sin(a) * q; Paint.splat(u, Here.ground(u, w), w, 0, 1, 0, SLIME, any(.10, .26) * s); } }
    Paint.burst(x, y, z, nx, ny, nz, SLIME, direct ? 22 : 34, 5, .05 * s); Sound.play.glop(direct ? null : x, z);
    if (play && who && (direct && on_ === you || Math.hypot(b.x - x, b.z - z) < 1.05 * s + .1 && Math.abs(b.y - y) < 1.3)) { who.hitYou = true; on.got?.(); on.bite(who, who.spec.charge, { x: gob.v.x / flat, z: gob.v.z / flat }, false, 'kiss'); }
  }
  const HEARD = { wave, flare, spit: launch, web: (...a) => Webs.shoot(...a), cry: (what, ...a) => Sound.play[what]?.(...a), dab: (id, life, spot, size, slot) => { const a = roster[id], f = Game.fighters[slot]; if (a && f && f !== Game.you && a.births === life) a.beast.markAt(a.marks++ % 3, spot, f.guy.paint, size); } };
  const STATES = ['off', 'come', 'lunge', 'back', 'lost', 'toy', 'pit', 'climb', 'fly', 'scared', 'enter', 'grow', 'stalk', 'wind', 'charge', 'sneeze', 'wary', 'tired', 'rear', 'crouch', 'pounce', 'vault', 'over', 'howl', 'shrink', 'friend', 'kiss', 'done', 'bye', 'dangle', 'zip', 'perch', 'drop'], ACTS = ['wag', 'perk', 'open', 'air', 'low', 'bow', 'sniff', 'fly', 'pant', 'sit', 'rear', 'lick', 'proud', 'puff', 'spit', 'glow', 'hang', 'drum', 'dance'], ALOFT = ['fly', 'climb', 'pounce', 'over', 'dangle', 'zip', 'perch', 'drop'];
  function row(a) {
    const b = a.body, A = a.act, k = A.look, h = v => Math.round(v * 100); let s = ''; for (const n of ACTS) s += Math.round(clamp(A[n] || 0) * 35).toString(36);
    return [a.id, a.births, h(b.x), h(b.y - b.lag), h(b.z), Math.round(a.yaw * 1000), h(a.hop), h(a.ahead), h(a.spin), STATES.indexOf(a.state), h(a.since), a.boss ? h(a.S) : a.need, a.prey ? a.prey.slot : -1, a.beat ? 1 : 0, s.replace(/0+$/, ''), ...(k ? [h(k.turn || 0), h(k.nod || 0), h(k.tip || 0)] : [])];
  }
  const SLACK = .25;
  function mimic(a, P, Q, u, t, gap, at, dt, you, play) {
    const b = a.body, h = (i, k = u) => lerp(P[i], Q[i], k) / 100, v = clamp(u), leap = Math.hypot(Q[2] - P[2], Q[4] - P[4]) > 300, k = leap ? Math.floor(v) : u;
    b.x = h(2, k); b.y = h(3, leap ? k : v); b.z = h(4, k); b.lag = 0; b.on = true; b.vx = leap || !gap ? 0 : (Q[2] - P[2]) / 100 / gap; b.vz = leap || !gap ? 0 : (Q[4] - P[4]) / 100 / gap;
    a.yaw = turn(0, (P[5] + turn(P[5] / 1000, Q[5] / 1000) * 1000 * v) / 1000); a.hop = h(6, v); a.ahead = h(7, v); a.spin = h(8, v);
    const began = t + gap - Q[10] / 100, news = Q !== P && (Q[9] !== P[9] || Q[10] < P[10]), now = news && at >= began ? Q : P, was = a.state, from = a.since; a.state = STATES[now[9]]; a.since = news && now === Q ? at - began : P[10] / 100 + at - t; const fresh = a.state !== was || a.since < from - .1, R = news ? now : v > .5 ? Q : P;
    a.prey = Game.fighters[R[12]] || null; a.beat = !!R[13]; const A = a.act = {}, s = R[14]; for (let i = 0; i < s.length; i++) A[ACTS[i]] = parseInt(s[i], 36) / 35; if (R.length > 15) A.look = { turn: R[15] / 100, nod: R[16] / 100, tip: R[17] / 100 };
    const q = you.body, d = far(b, q), mine = a.prey === you;
    if (!a.boss) {
      a.took = a.takes - R[11]; if (fresh) a.bit = 0; const sp = b.speed; if (!a.hop && !ALOFT.includes(a.state) && sp > 2 && d < 14 && (b.pace = (b.pace || 0) + sp * dt) > lerp(1.35, 2, clamp(sp / 7))) { b.pace = 0; Sound.play.step(Here.FEET[Touch.ray(b.x, b.y + .3, b.z, 0, -1, 0, .7)?.kind] || 'dirt', b.x, b.z, .3); }
      if (play && mine && a.state === 'lunge' && !a.bit && a.since > .176 && a.since < .44 && d < 1.05 + a.reach + SLACK && Math.abs(q.y + .7 - (b.y + a.hop)) < 1.5) { a.bit = 1; on.bite(a); }
      return;
    }
    const S = h(11, v); if (Math.abs(S - a.S) > .004) a.grow(S); if (fresh) a.got = false;
    if (a.state === 'pit' || a.state === 'climb') { a.hole = Pits.open.reduce((p, o) => !p || far(o, b) < far(p, b) ? o : p, null); a.to = { y: Here.ground(b.x, b.z) }; }
    if (a.silk) { if (a.state === 'wind') Webs.brew(a.beast.spinner, a.since / a.spec.wind, a.k / a.spec.big); else if (a.state === 'zip' && a.since < .1) a.zipped = 0; }
    else if (a.lobs) { if (a.state === 'wind') brew(a, a.since / (a.spec.wind || .95)); else if (a.state === 'charge' && a.since < .07) brew(a, 1); } else if (play && a.state === 'charge') a.ram(Math.sin(a.yaw), Math.cos(a.yaw), .15);
    if (a.state !== 'kiss') a.licks = 0; else if (mine) for (const [i, at] of [.27, .83, 1.05].entries()) if (a.licks === i && a.since > at) { a.licks++; if (d < 1.8) a.smooch(i); }
  }
  function mirror(dt, you, play) {
    const M = Crew.span(), here = new Set(); W.you = you; W.cloud = Spray.over(you.body.x, you.body.z); W.safe = play && !!W.cloud; if (!M) return;
    for (const P of M.p.of.values()) {
      const a = roster[P[0]]; if (!a) continue; here.add(a); if (a.boss && a !== marley && a === second) { if (!marley.gone && !out.includes(marley)) out.push(marley); marley = a; } let Q = M.q.of.get(P[0]); if (!Q || Q[1] !== P[1]) Q = P;
      if (a.gone || a.births !== P[1]) { a.put({ x: P[2] / 100, y: P[3] / 100, z: P[4] / 100 }, P[5] / 1000); a.births = P[1]; a.gone = false; a.took = a.bit = a.licks = 0; a.got = false; a.state = ''; a.since = 0; if (a.boss) a.grow(P[11] / 100); if (a !== marley && !out.includes(a)) out.push(a); }
      mimic(a, P, Q, M.u, M.p.t, M.q.t - M.p.t, M.at, dt, you, play);
    }
    for (const a of [...out]) if (!here.has(a)) { a.gone = true; a.beast.group.visible = false; out.splice(out.indexOf(a), 1); }
    if (marley && !marley.gone) { if (!here.has(marley)) { marley.gone = true; marley.beast.group.visible = false; } else { marley.hp = M.hp; marley.full = M.full; if (play && marley.k > 2) shove(marley, you.body); } }
    roll(dt, you, play);
  }
  function claimed(id, life, n, spot, size, by) { const a = roster[id]; if (!a || a.gone || a.births !== life) return; a.beast.markAt(a.marks++ % 3, spot, by.guy.paint, size); on.tell?.('dab', id, life, spot, size, by.slot); a.hurt(n, by); }
  async function build(S, pause = async () => {}, step = () => {}, c = 'dogs') {
    scene = S; while (rings.length < 2) slot(); Strays.into(S); const BR = CASTS[c].breeds, most = Math.max(...Object.values(HORDE.levels).map(l => l.dogs)), keys = Object.keys(BR), want = Object.fromEntries(keys.map(k => [k, BR[k].many || Math.min(BR[k].only || 9, Math.max(2, Math.ceil(most * BR[k].share / 10) + 1))])); let n = 0; const all = Object.values(want).reduce((a, b) => a + b, 0) + 1, K = {};
    for (const k of keys) { K[k] = []; for (let i = 0; i < want[k]; i++) { K[k].push(new Mutt(k, c)); step(++n / all); if (!i) await pause(); } } kennels[c] = K; bosses[c] = CASTS[c].boss(); await pause(); Webs.build(S); seconds[c] = CASTS[c].next?.() || null; let id = 0; for (const a of [...keys.flatMap(k => K[k]), bosses[c], ...(seconds[c] ? [seconds[c]] : [])]) a.id = id++; if (bosses[c].parts) { while (halos.length < 2) halo(); gob.m ||= gobLook(); } step(1); await pause(); if (!marley) { kennel = K; marley = bosses[c]; }
  }
  function begin(level, hooks, c = 'dogs', more = 1) { end(); tough = more; cast = c; kennel = kennels[c]; marley = bosses[c]; second = seconds[c] || null; roster = [...Object.values(kennel).flat(), marley, ...(second ? [second] : [])]; BREED = CASTS[c].breeds; lv = HORDE.levels[level] || HORDE.levels.medium; on = hooks; W.toy = null; W.unseen = false; snug.clear(); }
  function toughen(more) { for (const a of list()) if (!a.boss) a.took *= more / tough; tough = more; }
  function end() { minds = []; for (const k in kennel) for (const d of kennel[k]) { d.gone = true; d.state = 'off'; d.beast.group.visible = false; d.encore = null; d.aloft = false; } out = []; for (const m of [bosses[cast], seconds[cast]]) if (m) { m.gone = true; m.state = 'off'; m.beast.group.visible = false; m.encore = null; m.aloft = false; m.ran = false; m.grow(m.small); } marley = bosses[cast] || marley; still(); Webs.clear(); W.toy = null; W.unseen = false; }
  function send(key, you, min = 19, max = 36) {
    if (!key) { const free = Object.keys(BREED).filter(k => BREED[k].share > 0 && kennel[k].some(d => d.gone) && out.filter(d => d.key === k).length < (BREED[k].only || 9)); let t = free.reduce((a, k) => a + BREED[k].share, 0) * Math.random(); key = free.find(k => (t -= BREED[k].share) < 0) || free[0]; }
    if (minds.length) you = fewest(fair()).f; const d = key && kennel[key].find(m => m.gone), p = d && place(you, min, max); if (!p) return null; d.fresh(p, Math.atan2(you.body.x - p.x, you.body.z - p.z)); if (minds.length) d.prey = you; out.push(d); return d;
  }
  function place(you, min, max) {
    const y = you.body, eye = V3(y.x, y.y + 1.5, y.z), rest = minds.filter(m => m.f !== you); let best = null, most = -1e9;
    for (let k = 0; k < 14; k++) { const p = Paths.around(y, min, max); if (!p || Pits.at(p.x, p.z, 1) || Goods.inCamp(p) || Spray.near(p.x, p.z, 1.5)) continue; const a = Math.abs(turn(you.yaw, Math.atan2(p.x - y.x, p.z - y.z))), hid = !Touch.clear(eye, V3(p.x, p.y + .5, p.z)), s = (hid ? 3 : 0) + a + Math.random() - rest.filter(m => far(p, m.f.body) < 12 || far(p, m.f.body) < 40 && Crew.sees(m.f, p.x, p.y + .5, p.z)).length * 4; if (s > most) { most = s; best = p; } }
    return best;
  }
  function boss(you, hp) {
    const y = you.body, F = marley.starts; let best = null, most = -1; for (let k = 0; k < 30; k++) { const RD = Here.ROADS, n = pick(Object.keys(RD.STREETS)), s = RD.STREETS[n], ends = Math.min(4, s.long * .3), p = RD.along(n, any(ends, s.long - ends), any(-1, 1) * Math.min(1, RD.WIDE - .4)), d = Math.hypot(p.x - y.x, p.z - y.z); if (d < F[0] || d > F[1] || Pits.at(p.x, p.z, 2) || minds.some(m => far(p, m.f.body) < F[0] * .7)) continue; const i = Paths.near(p.x, Here.ground(p.x, p.z), p.z); if (i < 0) continue; const q = Paths.spot(i), sc = -Math.abs(d - F[2]) + Math.random() * 6; if (sc > most || !best) { most = sc; best = q; } }
    best ||= place(you, F[0], F[1] - 6) || { x: y.x + F[0] - 2, y: y.y, z: y.z }; marley.fresh(best, Math.atan2(y.x - best.x, y.z - best.z), hp); return marley;
  }
  function farewell() { if (marley && !marley.gone && marley !== second) { marley.ran = false; marley.path = null; marley.be('bye', 9); } }
  function next(you, hp) {
    const y = you.body, eye = V3(y.x, y.y + 1.5, y.z), q = V3(); let best = null, most = -1e9; for (let k = 0; k < 40; k++) { const a = you.yaw + any(-.35, .35) * (k < 20 ? 1 : 5), r = any(2.1, 4.5), i = Paths.near(y.x + Math.sin(a) * r, y.y, y.z + Math.cos(a) * r); if (i < 0) continue; const p = Paths.spot(i), e = far(p, y); if (e < 1.9 || e > 6 || Math.abs(p.y - y.y) > 1.5 || p.y < Here.WATER + .05 || Pits.at(p.x, p.z, .6) || Goods.inCamp(p) || !Touch.clear(eye, q.set(p.x, p.y + 1.3, p.z))) continue; const s = -Math.abs(turn(you.yaw, Math.atan2(p.x - y.x, p.z - y.z))) * 3 - Math.abs(e - 2.7) + (Touch.clear(q, V3(p.x, p.y + 6, p.z)) ? 1 : 0); if (s > most) { most = s; best = p; } }
    best ||= place(you, 5, 14) || { x: y.x + 3, y: y.y, z: y.z }; if (marley && !marley.gone && !out.includes(marley)) out.push(marley); marley = second; marley.fresh(best, Math.atan2(y.x - best.x, y.z - best.z), hp);
    const a = Math.atan2(best.x - y.x, best.z - y.z); marley.back = null; for (const [o, r] of [[0, 8], [.35, 8], [-.35, 8], [.7, 7.5], [-.7, 7.5], [0, 6.5], [.4, 6.5], [-.4, 6.5]]) { const i = Paths.near(y.x + Math.sin(a + o) * r, best.y, y.z + Math.cos(a + o) * r), p = i < 0 ? null : Paths.spot(i); if (p && far(p, y) > 5.5 && Math.abs(p.y - best.y) < 1.6 && p.y > Here.WATER + .05 && !Pits.at(p.x, p.z, 1) && Touch.clear(q.set(best.x, best.y + 1.1, best.z), V3(p.x, p.y + 1, p.z))) { marley.back = p; break; } } return marley;
  }
  function hatch(n) { let m = 0; for (const d of kennel.spiderling || []) { if (m >= n) break; if (!d.gone) continue; const p = Paths.around(marley.body, 3, 9); if (!p || Spray.near(p.x, p.z, 1.5) || Pits.at(p.x, p.z, .5) || Goods.inCamp(p)) continue; const y = W.you.body; d.fresh(p, Math.atan2(y.x - p.x, y.z - p.z)); d.be('drop', 1.2); d.hop = HIGH * .42; if (minds.length) d.prey = fewest(fair()).f; out.push(d); m++; } return m; }
  const along = (a, q, gap, high) => { const s = Math.sin(a.yaw) * a.S, c = Math.cos(a.yaw) * a.S, p = a.body; if (Math.abs(p.y - q.y) > high) return; for (const [o, w] of a.parts) { const dx = q.x - p.x - s * o, dz = q.z - p.z - c * o, d = Math.hypot(dx, dz), r = w * a.S + gap; if (d < r) nudge(q, (d > .05 ? dx / d : Math.cos(a.yaw)) * (r - d), (d > .05 ? dz / d : -Math.sin(a.yaw)) * (r - d)); } };
  function shove(a, q) { if (ALOFT.includes(a.state)) return; if (a.posts) return a.posts(q); if (a.parts) return along(a, q, .36, 1.6); const p = a.body, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || .01, r = p.r + .42; if (d < r && Math.abs(p.y - q.y) < 1.4) nudge(q, -dx / d * (r - d), -dz / d * (r - d)); }
  function apart(all, you) {
    const team = !you ? [] : minds.length ? minds.map(m => m.f) : [you];
    for (const a of all) { const p = a.body; if (a.gone || ALOFT.includes(a.state)) continue; if (a.posts && a.k > 2) { if (you) a.posts(you.body); continue; }
      if (a.parts && a.k > 2) { if (you) along(a, you.body, .36, 1.6); for (const o of all) if (o !== a && !o.gone && !ALOFT.includes(o.state)) along(a, o.body, o.body.r, 1.2); continue; }
      for (const f of team) { const q = f.body, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || .01, r = p.r + (a.state === 'lunge' || a.state === 'kiss' ? .30 : .42); if (d < r && Math.abs(p.y - q.y) < 1.4) { if (!(a.boss && a.k > 2)) nudge(p, dx / d * (r - d), dz / d * (r - d)); else if (!f.net) nudge(q, -dx / d * (r - d), -dz / d * (r - d)); } }
      if (a.boss && a.k > 2) continue; for (const o of all) { if (o === a || o.gone) continue; const q = o.body, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || .01, r = (p.r + q.r) * 1.2; if (d > r || Math.abs(p.y - q.y) > 1) continue; const k = (r - d) / d * (o.boss && o.k > 2 ? 1 : .5); nudge(p, dx * k, dz * k); } }
  }
  const MAY = ['fly', 'climb', 'pounce', 'over', 'pit', 'scared', 'sneeze', 'enter', 'grow', 'shrink', 'friend', 'kiss', 'done', 'bye', 'dangle', 'zip', 'perch', 'drop'];
  function keepOut(all, dt) { for (const c of Spray.clouds) for (const a of all) { if (a.gone || MAY.includes(a.state)) continue; const p = a.body, dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz) || .01, need = c.r + p.r + .2 - d; if (need > 0 && Math.abs(p.y - c.y) < 3) { const k = (need < .6 ? need : Math.min(need, 3.5 * dt)) / d; nudge(p, dx * k, dz * k); } } }
  function spook(c, sec) { let n = 0; for (const d of out) if (d.spook(c, sec)) n++; if (marley && !marley.gone && marley.spook(c, sec)) n++; return n; }
  const sight = new THREE.Frustum(), ball = new THREE.Sphere(V3(), 1), M4 = new THREE.Matrix4();
  function tick(dt, you, play, toy = null, unseen = false) { if (Crew.guest) mirror(dt, you, play); else run(dt, you, play, toy, unseen); draw(dt); }
  function run(dt, you, play, toy, unseen) {
    W.you = you; W.toy = toy; W.pit = Pits.open.length ? Pits.under(you.body) : null; if (!unseen || !W.unseen) { const b = you.body; W.last.x = b.x; W.last.y = b.y; W.last.z = b.z; } W.unseen = unseen; W.cloud = Spray.cloud; W.safe = play && !!W.cloud && Spray.covers(you.body.x, you.body.z); const all = list(), safe = W.safe; if (Crew.on) know(Crew.team, play);
    for (const a of all) { if (play || ALOFT.includes(a.state) && !a.encore) { if (minds.length) mind(a, dt); a.tick(dt); } else { a.want.x = a.want.z = a.want.speed = 0; a.hop = 0; a.move(dt, null); a.act = a.state === 'done' ? { sit: 1, wag: 1, pant: .6 } : { sit: 1, perk: 1 }; a.since += dt; a.aloft = false; a.encore?.(a); } }
    W.you = you; W.safe = safe; apart(all, play ? you : null); if (play) keepOut(all, dt); for (let i = out.length - 1; i >= 0; i--) if (out[i].gone) { out[i].beast.group.visible = false; out.splice(i, 1); } roll(dt, you, play);
  }
  function draw(dt) {
    const cam = Game.cam; sight.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); for (const a of list()) { const b = a.body, d = a.away = Math.hypot(b.x - cam.position.x, b.z - cam.position.z); ball.center.set(b.x, b.y + a.mid + a.hop, b.z); ball.radius = 1.1 * Math.max(1, a.S * 1.2); const see = d < 95 && a.state !== 'perch' && sight.intersectsSphere(ball); a.beast.group.visible = see; a.idle += dt; if (see || a.idle > .15 && d < 20) { a.pose(Math.min(a.idle, .1)); a.idle = 0; }
      const q = a.beast.spinner; if (q && a.act.hang > .25 && a.state !== 'perch' && a.hop > .2 && see) Webs.thread(q.x, q.y, q.z, q.x, q.y + 30, q.z, .004 * a.S + .003); if (a.locked) Webs.thread(b.x, b.y, b.z, b.x, b.y + 34, b.z, .05); }
    Webs.draw();
  }
  const list = () => marley && !marley.gone ? [...out, marley] : out;
  const bounce = (high, every, late = 0) => a => { const u = ((a.since + late) % every) / every, k = u < .6 ? Math.sin(u / .6 * Math.PI) : 0; a.hop = high * k; a.aloft = k > .03; a.act = a.aloft ? { air: 1, wag: 1, perk: 1, open: .6 } : { wag: 1, perk: 1, pant: .7, bow: .3 }; };
  const hover = high => a => { a.hop = high + .09 * Math.sin(a.since * 2.1); a.aloft = true; a.act = { fly: 1, air: 1, perk: 1, pant: .6, wag: 1 }; };
  function stage(win, at, yaw, boss = false, many = 1, apart = 0) {
    const wide = innerWidth / innerHeight, half = Math.max(2.15, 2.44 / wide) * wide / 2, team = many > 1, k = team ? 1 : clamp((half - .35) / 1.25, .66, 1), tall = wide < .8, left = many > 2 ? -apart / 2 - (tall ? 0 : .2) : 0, right = many > 2 ? apart / 2 + (tall ? 0 : .1) : 0;
    const last = marley, two = win && last === second && !!second, first = bosses[cast]; end(); marley = last; const set = (a, side, near, encore = null, spin = 0) => { const [x, z] = at(side * k, near); a.put({ x, y: Here.ground(x, z), z }, yaw + spin); a.gone = false; a.be('done'); a.beast.group.visible = true; a.idle = 1; a.encore = encore; if (a !== marley) out.push(a); };
    if (two) {
      const p = first.joy, q = marley.joy; first.gone = false; out.push(first); set(marley, team ? right || apart / 2 : q.side, q.near, q.encore, q.spin); marley.grow(marley.small * q.k); const [x, z] = at((!team ? p.side : left) * k, p.near); first.put({ x, y: Here.ground(x, z), z }, yaw + p.spin); first.be('done'); first.beast.group.visible = true; first.idle = 1; first.encore = team && tall && p.front || p.encore; first.grow(first.small * p.k); }
    else if (win) { const p = marley.joy, f = team && tall && p.front; set(marley, !team ? p.side : many > 2 && p.near > 0 ? -apart / 2 : left, f ? 1.3 : p.near, f || p.encore, p.spin); if (p.k !== 1) marley.grow(marley.small * p.k); }
    else if (boss) { const p = marley.proud; set(marley, team ? left : p.side, p.near, p.encore); marley.grow(marley.small * p.k * (many > 2 && tall ? 1.2 : 1)); }
    else if (many > 2 || team && tall) { set(kennel.dane[0], left, .5); set(kennel.flyer[0], right, -.35, hover(1.1)); set(kennel.chihuahua[0], many > 2 ? right : apart + .42, .8, bounce(.7, .95, .3)); }
    else if (team) { set(kennel.dane[0], -apart - .55, .2); set(kennel.flyer[0], apart + .65, .2, hover(1.0)); set(kennel.chihuahua[0], 0, .8, bounce(1.1, 1.05, .3)); }
    else { set(kennel.dane[0], -1.25, 0); set(kennel.flyer[0], 1.1, .2, hover(1.0)); set(kennel.chihuahua[0], -.45, .95, bounce(1.1, 1.05, .3)); }
  }
  return { build, begin, end, toughen, send, boss, next, farewell, hatch, tick, apart, spook, onRoad, stage, still, claimed, heard: (what, a) => HEARD[what]?.(...a), id: i => roster[i], rows: () => list().map(row), has: c => !!bosses[c], get cast() { return cast; }, get built() { return !!bosses.dogs; }, get out() { return out; }, get marley() { return marley && !marley.gone ? marley : null; }, get second() { return second; }, get last() { return !second || marley === second; }, get list() { return list(); }, get rings() { return rings; }, get halos() { return halos; }, get gob() { return gob; }, get sight() { return { seen, deep, real: real.value, reach: REACH }; },
    get known() { return list().filter(a => a.beast.group.visible); }, get targets() { return list().filter(a => a.beast.group.visible && a.state !== 'off' && (a.boss ? a.up : !a.beat)); }, shades: () => Strays.shades(list()), W, Mutt, Boss };
})();
