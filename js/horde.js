const Horde = (() => {
  const any = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], $ = id => document.getElementById(id), GOLD = '#FFD23F';
  const POWER = {
    speed:    { name: 'Speed',         says: 'Run like the wind!' },
    strength: { name: 'Strength',      says: `Every paintball counts for ${HORDE.strength}!` },
    ghost:    { name: 'Invisible',     get says() { return `The ${T.many} can’t see you!`; } },
    endless:  { name: 'Endless paint', says: 'Shoot as much as you like!' },
  };
  const MUCK = '#D9AE72', MIST = '#C9A2FF', SPRAYS = { keys: 'R', pad: 'LB', touch: 'The can button' };
  const TOY = { ball: 'Tennis ball', bone: 'Squeaky bone', chicken: 'Rubber chicken' }, KEY = { keys: 'E', pad: 'RB', touch: 'The ball button' }, JUMP = { keys: 'Press Space', pad: 'Press A', touch: 'Tap the up arrow' };
  const SAY = {
    dogs:  { one: 'dog', many: 'dogs', Many: 'Dogs', pile: 'Dog pile!', good: 'Good dog!', hole: 'pothole', Hole: 'Pothole', ground: 'street', spray: 'dog spray', Spray: 'Dog spray', toys: 'dog toys', poop: 'Dog poop.', she: 'she', She: 'She', her: 'her', hers: 'her',
             kiss: 'gave you a big wet kiss!', ring: 'Jump! The ground is rippling!', fizz: 'The ripple can’t get you in the cloud.', little: m => `It’s just little ${m.name}.`, grown: m => `${m.name}! `, sent: 'Dogs sent home', boss: MARLEY, goo: null },
    dinos: { one: 'dinosaur', many: 'dinosaurs', Many: 'Dinosaurs', pile: 'Dino pile!', good: 'Good lizard!', hole: 'sinkhole', Hole: 'Sinkhole', ground: 'ground', spray: 'dino spray', Spray: 'Dino spray', toys: 'toys', poop: 'Dino poop.', she: 'he', She: 'He', her: 'him', hers: 'his',
             kiss: 'slimed you!', ring: 'Jump! A magic shockwave!', fizz: 'The shockwave can’t get you in the cloud.', little: () => 'It’s just a little Gila monster.', grown: m => `${m.name} the Gila monster! `, sent: 'Dinosaurs sent home', boss: GUS, goo: 'slime' },
  };
  SAY.itsy = { ...SAY.dinos, pile: 'All wrapped up!', good: 'Good spider!', she: 'she', She: 'She', her: 'her', hers: 'her', kiss: 'caught you in her web!', little: m => `It’s just ${m.name}, the itsy-bitsy spider.`, grown: m => `${m.name} the giant spider! `, boss: ITSY, goo: null, wish: 'dance' };
  let cast = 'dogs', T = SAY.dogs;
  const PUNCH = { harpy: 3, coconut: 4 };
  let on = false, you = null, level = 'medium', lv = HORDE.levels.medium;
  let hp, toys, power, fill, quiet, phase, left, sendIn, pitIn, chiIn, endIn, said, stats, inPit, shown = {}, cans = 0, mired = 0, mire = null, stung = 9, sting = 0, restIn = 0, slow = 1;
  let sent = [], flat = 0, wished = {}, bossWas = 0;
  const many = () => Crew.on ? Crew.team.length : 1, by = (list, one, n = many()) => n > 1 ? list[n - 2] : one, colored = f => [f.name, mixHex(f.guy.paint, '#ffffff', .30)], F = i => Game.fighters[i];
  async function build(S, step = () => {}, c = 'dogs') {
    const wait = () => new Promise(r => setTimeout(r, 0)); Shades.build(S); Pits.build(S); step(.04); await wait(); Goods.build(S); Poop.build(S); step(.16); await wait(); await Pack.build(S, wait, f => step(.16 + f * .84), c);
  }
  function begin(place, c = 'dogs', team = null, told = null) {
    cast = c; T = SAY[c]; $('tspray').setAttribute('aria-label', T.Spray); you = Game.you; level = Game.level; lv = HORDE.levels[level] || HORDE.levels.medium; on = true; document.body.classList.add('horde'); document.body.classList.remove('ghost');
    hp = HORDE.health; toys = []; power = {}; fill = HORDE.hopper; quiet = 9; phase = 'horde'; left = HORDE.holdOut; sendIn = .4; pitIn = lv.pits * .6; chiIn = 34; endIn = 0; said = {}; inPit = null; stats = { shooed: 0, bites: 0, kits: 0, toys: 0, powers: 0, poops: 0, sprays: 0 }; cans = 0; mired = 0; mire = null; you.rooted = false; stung = 9; sting = 0; sent = [0, 0, 0]; flat = 0; wished = {}; bossWas = 0; restIn = 0; slow = 1; Slobber.clear();
    Crew.end(); if (team) Crew.begin(team); let p; const at = [];
    if (told) { for (const f of team) { const [x, y, z, yaw] = told.at[f.slot]; f.home = { x, y, z }; f.body.put(x, y, z); f.yaw = yaw; f.pitch = 0; } p = you.home; }
    else { const [x, z] = pick(Here.STARTS); p = Paths.spot(Paths.near(x, Here.ground(x, z), z)); for (const f of team || [you]) { const q = f.home = at.length ? beside(at) : p; at.push(q); f.body.put(q.x, q.y, q.z); f.yaw = Math.atan2(Here.MIDDLE[0] - q.x, Here.MIDDLE[1] - q.z); f.pitch = 0; } }
    you.hopper = fill; you.endless = false; you.boost = 1; you.body.spring = 1; place?.(p); const more = h => team ? { ...h, near: Crew.anybody, told: !!told } : h;
    Pits.begin({ caved, clear: awayFromDad, ...(team && { cracking: p => Crew.tell('crack', p.i, p.x, p.z, p.r, p.warn, p.seed), patched: p => Crew.tell('patch', p.i), seen: told ? () => true : Crew.watched }) });
    Pack.begin(level, { bite, power: punch, shooed, stomp, called, bossHit, beaten, dodged, fizzled, ...Object.fromEntries(['fell', 'spotted', 'growing', 'grown', 'landed', 'small', 'kissed', 'thud', 'sneezed', 'slammed', 'sat', 'dropped', 'sitting', 'zipped'].map(k => [k, (...a) => happens(k, ...a)])), ...(team && { tell: Crew.tell, hit, got }) }, c, team ? by(HORDE.together.tough, 1, team.length) : 1);
    Goods.begin(you, more({ take, toyGone, landed: t => Crew.tell('rest', t.by.slot, t.x, t.y, t.z), laid: (i, it) => Crew.tell('lies', i, it.kind, it.x, it.y, it.z, it.spot) }), many(), told && told.items);
    Poop.begin(you, more({ stepped, laid: (i, p) => Crew.tell('pile', i, p.x, p.y, p.z, p.n.x, p.n.y, p.n.z, p.s), ...(team && { seen: (x, y, z) => Crew.team.some(f => f.net && Crew.sees(f, x, y, z)) }) }), lv.piles, told && told.piles); Spray.begin({ gone: thinned }); shown = {}; roster(); hud();
  }
  function beside(at) {
    const p = at[0], yaw = Math.atan2(Here.MIDDLE[0] - p.x, Here.MIDDLE[1] - p.z); for (const far of [1.5, 1.9, 2.4, 3.2]) for (const a of [1.57, -1.57, 2.2, -2.2, 3.1]) { const x = p.x + Math.sin(yaw + a) * far, z = p.z + Math.cos(yaw + a) * far, i = Paths.near(x, p.y, z), q = i < 0 ? null : Paths.spot(i); if (q && Math.hypot(q.x - x, q.z - z) < .6 && Math.abs(q.y - p.y) < .6 && at.every(o => Math.hypot(o.x - q.x, o.z - q.z) > 1.1)) return q; }
    return p;
  }
  function over() { if (!on) return; on = false; phase = ''; Slobber.clear(); Pack.end(); Goods.end(); Poop.end(); Spray.end(); Pits.end(); Crew.end(); Shades.set([]); cans = 0; mired = 0; mire = null; stung = 9; $('bitten').style.opacity = 0; if (you) you.rooted = false; document.body.classList.remove('horde', 'ghost'); if (you) { you.hopper = null; you.endless = false; you.boost = 1; you.body.spring = 1; you.down = false; } for (const s of [0, 1, 2]) { Look.U.who.value[s].w = 0; Look.U.push.value[s].w = 0; } }
  const once = (key, parts, sec = 3, times = 1) => { if ((said[key] = (said[key] || 0) + 1) <= times) Screen.say(parts, sec); };
  function bite(dog, amount, push, ring, how) {
    if (Game.state !== 'play' || you.safe > 0 || hp <= 0 || you.down || you.flies || you.warp > 0 || phase === 'won' || Spray.covers(you.body.x, you.body.z)) return; const n = Math.round((amount ?? dog.breed.bite) * lv.bite), b = you.body; hp = Math.max(0, hp - n); you.safe = HORDE.safe; you.flinch = 1; stats.bites++; pulse('life'); stung = 0; sting = clamp(.55 + n / 28, .78, 1);
    Screen.hurtFrom(dog.body.x, dog.body.z, dog.tint); if (how === 'kiss') { Slobber.hit(T.goo); if (T.goo) Screen.goggleSplat('#74D62A', 1.25); else Sound.play.slurp(); } else if (how === 'web') Screen.webbed(lv.webbed + 1.4); else ring ? Sound.play.hurt() : Sound.play.bite?.(); Game.jolt(dog.boss ? 1 : .7); if (push && mire) unstick(true); if (push) { const k = ring ? 3.5 : 8.5; b.vx += push.x * k; b.vz += push.z * k; if (!ring) { b.vy = 4.2; b.on = false; } }
    if (hp <= 0) return Crew.on ? goDown() : SHOW.lost(); if (how === 'web') wrapped();
    if (dog.boss) Screen.say([[`${dog.name} `, dog.tint], how === 'sat' ? `sat on you! −${n}` : how === 'kiss' || how === 'web' ? `${T.kiss} −${n}` : ring ? `knocked you off your feet! −${n}` : `got you! −${n}`], how === 'kiss' || how === 'web' ? 2.4 : 1.8); else if (hp <= 30) once('low', [['Health is low! ', '#FF6B5E'], 'Find a med kit: they are the crosses on the map.'], 3.5, 2); else once('bit', [['Chomp! ', dog.tint], 'Bites cost health. Med kits give it back.'], 3.2);
  }
  function wrapped() { if (mire) unstick(); const b = you.body; mire = { x: b.x, z: b.z, web: true }; mired = lv.webbed; you.rooted = true; }
  const punch = b => (PUNCH[b.gun] || 1) * (power.strength ? HORDE.strength : 1);
  function shooed(dog, who) { if (dog.key === 'chihuahua') chiIn = 38; happens('shooed', dog, (who || you).slot); }
  const A = V3(), B = V3();
  function splash(b, x, y, z, not) { for (const d of Pack.known) { if (d === not) continue; const m = d.middle(A), far = m.distanceTo(B.set(x, y, z)); if (far > GUNS.coconut.splash || far > 1 && !Touch.clear(B, m)) continue; const n = B.clone().sub(m).normalize(), h = d.struck(m.clone().addScaledVector(n, 1.4), n.clone().negate(), 2.2, .05); if (h) d.painted(b, h, n.negate()); } }
  function happens(what, ...a) { Crew.tell(what, ...a); Crew.hush(() => SHOW[what](...a)); }
  const SHOW = {
    shooed(dog, slot) {
      stats.shooed++; sent[slot]++; const mine = slot === you.slot, chi = dog.key === 'chihuahua'; if (mine) { Screen.mark(true); Sound.play.outThem(); } if (chi) Screen.say([[`${dog.called} `, dog.tint], 'has had enough! For now.'], 2.6);
      else if (mine) once('shoo', [[`${dog.called} `, dog.tint], `runs for home. Bigger ${T.many} take more paint.`], 3);
    },
    cape(d, x, z) { Sound.play.yip(x, z, .6); Screen.say([[`The ${d.breed.name}! `, d.tint], `He takes ${d.takes} paintballs.`], 3.4); },
    fell(a) { if (a.boss) Screen.say([[`${a.name} `, a.tint], `is stuck in the ${T.hole}! Paint ${T.her}!`], 2.6); else once('fell', [`A ${T.one} fell into the ${T.hole}. It will take him a while to get out.`], 3); },
    bossTime() { phase = 'boss'; left = 0; Screen.say([['Two minutes! ', GOLD], `The ${T.many} are running off. But why?`], 3.6); Sound.play.outThem(); },
    spotted(m) { Screen.say([['Aww. ', m.tint], T.little(m)], 2.6); },
    growing() { Game.jolt(.9); },
    grown(m) { m.roar(); Screen.say([[T.grown(m), m.tint], `Cover ${T.her} in paint. And stay out of ${T.hers} way.`], 3.6); },
    landed(m) { const d = Math.hypot(m.body.x - you.body.x, m.body.z - you.body.z); Game.jolt(clamp(.8 - d / 34, .15, .8)); once('ring', [T.ring], 2.4, 2); },
    thud(m, k) { const d = Math.hypot(m.body.x - you.body.x, m.body.z - you.body.z); if (d < 16) Game.jolt(k * (1 - d / 16) * 2); },
    stomp(m, t) {
      const b = you.body, d = Math.hypot(t.x - b.x, t.z - b.z); m.smash(t); Game.jolt(clamp(1.1 - d / 14, .2, 1)); for (let i = 0; i < 22; i++) { const a = any(0, TAU); Paint.speck(t.x + Math.sin(a) * .8, t.y + .1, t.z + Math.cos(a) * .8, Math.sin(a) * any(1, 3.5), any(.3, 1.2), Math.cos(a) * any(1, 3.5), [.32, .28, .23], any(.3, .55), any(.8, 1.5), 0, { g: .3, d: 2, a: .32, bigger: 1.8 }); }
      if (d < 3.1 && b.on && Math.abs(b.y - t.y) < 1.5) bite(m, m.spec.stomp, { x: (b.x - t.x) / (d || 1), z: (b.z - t.z) / (d || 1) });
    },
    cracked() { once('crack', [`${T.She} cracked the ${T.ground}!`], 2); },
    called(m) { Screen.say([[`${T.boss.name} `, T.boss.tint], m?.silk ? 'drummed for her little ones!' : `called ${T.hers} friends!`], 2.2); },
    beaten(m) { phase = 'peace'; Slobber.hurry(); Spray.fade(); if (Crew.guest) Pack.still(); if (you.down) getUp(); Screen.mark(true); Sound.play.outThem(); Screen.say([[`${m.name} `, m.tint], 'has had enough!'], 3); },
    small(m) { if (Crew.guest) { m.beast.clean(); m.marks = 0; } Screen.say([`Oh. ${T.She} only wanted to ${T.wish || 'play'}.`], 3.4); },
    kissed(m) { if (!Pack.second || m === Pack.second) { phase = 'won'; endIn = 1.5; } else { phase = 'rest'; restIn = HORDE.breather.long; } },
    uneasy(m) { const was = hp; hp = Math.min(HORDE.health, hp + HORDE.breather.heal); if (hp > was) { Sound.play.heal?.(); pulse('life'); } Screen.say([[`${m.name} `, m.tint], 'heard something, and off he runs! ', hp > was ? [`+${Math.round(hp - was)} health`, '#8BE08B'] : ''], 3.2); },
    rustle(x, z) { Sound.play.rustle?.(x, z); Screen.say(['Something is moving up in the trees...'], 2.6); },
    nextBoss() { phase = 'boss'; T = SAY.itsy; Gifts.again(); },
    slammed(m) {
      const b = you.body, p = m.body, s = Math.sin(m.yaw), c = Math.cos(m.yaw), dx = b.x - p.x, dz = b.z - p.z, ahead = dx * s + dz * c, side = dx * c - dz * s, S = m.S; Sound.play.stomp(p.x + s * .5 * S, p.z + c * .5 * S); dust(p.x + s * .55 * S, p.y, p.z + c * .55 * S, 20, 2.2); Game.jolt(clamp(1 - Math.hypot(dx, dz) / 18, .12, .8));
      if (ahead > .24 * S && ahead < .86 * S && Math.abs(side) < .40 * S && b.on && Math.abs(b.y - p.y) < 1.6) bite(m, m.spec.slam, { x: (s * .8 + c * Math.sign(side) * .6), z: (c * .8 - s * Math.sign(side) * .6) }); else once('slam', ['Missed! Under her belly, her legs can’t get you.'], 2.6);
    },
    dropped(m, t) { const b = you.body, d = Math.hypot(t.x - b.x, t.z - b.z); Sound.play.stomp(t.x, t.z); dust(t.x, t.y, t.z, 30, 3.2); Game.jolt(clamp(1.1 - d / 16, .2, 1)); if (d < .37 * m.S && Math.abs(b.y - t.y) < 1.8) bite(m, m.spec.drop, { x: (b.x - t.x) / (d || 1), z: (b.z - t.z) / (d || 1) }); },
    sitting(m) { if (Math.hypot(m.body.x - you.body.x, m.body.z - you.body.z) < .34 * m.S) once('under', [['She’s sitting down! ', GOLD], 'Get out from under her!'], 2, 3); },
    sat(m) { const b = you.body, dx = b.x - m.body.x, dz = b.z - m.body.z, d = Math.hypot(dx, dz) || 1; Sound.play.stomp(m.body.x, m.body.z); dust(m.body.x, m.body.y, m.body.z, 14, 2); if (d < .31 * m.S && Math.abs(b.y - m.body.y) < 2) bite(m, m.spec.sit, { x: dx / d, z: dz / d }, false, 'sat'); },
    zipped(m) { once('zip', [[`Up ${T.she} goes! `, m.tint], 'Watch for the shadow, and keep moving.'], 3.2, 2); },
    sneezed(m) { const s = m.beast.snout, b = you.body, dx = b.x - s.x, dz = b.z - s.z, d = Math.hypot(dx, dz) || 1; Game.jolt(clamp(1 - d / 30, .2, .8)); for (let i = 0; i < 30; i++) Paint.speck(s.x, s.y, s.z, dx / d * any(3, 9) + any(-2, 2), any(-.5, 2), dz / d * any(3, 9) + any(-2, 2), [1.2, 1.25, 1.3], any(.15, .4), any(.5, 1), 0, { g: 2, d: 2.4, a: .4, bigger: 2 }); Screen.say([[`${m.name} `, m.tint], `sneezed! ${T.She} can’t stand the stuff.`], 2.4); },
    lost() { phase = 'lost'; endIn = 1.1; Screen.say([[T.pile + ' ', GOLD]], 2); },
  };
  function dust(x, y, z, n, far) { for (let i = 0; i < n; i++) { const a = any(0, TAU); Paint.speck(x + Math.sin(a) * far * .4, y + .1, z + Math.cos(a) * far * .4, Math.sin(a) * any(1, far * 1.6), any(.3, 1.3), Math.cos(a) * any(1, far * 1.6), [.32, .28, .23], any(.3, .6), any(.8, 1.5), 0, { g: .3, d: 2, a: .32, bigger: 1.8 }); } }
  function bossTime() { for (const d of Pack.out) d.leave(); Pack.boss(Crew.on ? Crew.anybody() : you, Math.round(lv.boss * by(HORDE.together.tough, 1))); pitIn = Math.max(pitIn, 9); happens('bossTime'); }
  function stomp(m, t) { happens('stomp', m, t); if (Pits.crack(t.x, t.z, 1.55, 2.2)) happens('cracked'); }
  function called(m) { const n = (level === 'hard' ? 3 : 2) + many() - 1; if (m.silk) Pack.hatch(Math.min(4, n + 1)); else for (let i = 0; i < n; i++) Pack.send(null, you, 15, 30); happens('called', m); }
  function rest(dt) {
    const was = restIn, L = HORDE.breather.long, at = t => was > L - t && restIn <= L - t, m = Pack.marley; restIn -= dt; if (at(1.4) && m) { happens('uneasy', m); Pack.farewell(); } if (at(5.6)) { const b = (Crew.on ? Crew.anybody() : you).body, a = any(0, TAU); happens('rustle', b.x + Math.sin(a) * 6, b.z + Math.cos(a) * 6); }
    if (restIn <= 0) { Pack.next(Crew.on ? Crew.anybody() : you, Math.round(lv.last * by(HORDE.together.tough, 1))); pitIn = Math.max(pitIn, 12); happens('nextBoss'); }
  }
  function bossHit() { pulse('boss'); }
  function beaten(m) { for (const d of Pack.out) d.leave(); happens('beaten', m); }
  function dodged() { if (!you.flies && !you.perch && !you.warp) once('dodge', [['Nice jump!', GOLD]], 1.4, 2); }
  function fizzled() { once('fizz', [T.fizz], 2.2); }
  const quietNow = () => ['peace', 'rest', 'won'].includes(phase);
  const names = l => l.map(f => f.name).join(' or '), near = (f, r = 2.4) => Math.hypot(f.body.x - you.body.x, f.body.z - you.body.z) < r && Math.abs(f.body.y - you.body.y) < 2;
  function goDown() { if (mire) unstick(); you.down = you.rooted = true; you.rise = 0; const up = Crew.team.filter(f => f !== you && !f.down); Screen.say(up.length ? [['You’re down! ', GOLD], `${names(up)} can get you up.`] : [[T.pile + ' ', GOLD]], 3); }
  function getUp(f) { you.down = you.rooted = false; you.rise = 0; hp = Math.max(hp, HORDE.together.up); you.safe = 2; Sound.play.heal?.(); pulse('life'); Screen.say([['Back on your feet! ', GOLD], f ? `${f.name} got you up.` : ''], 2.2); }
  function fate(f) {
    f.stance = f.down ? Moves.lost(f.name) : null; f.mood = f.down ? 'worry' : 'focus'; f.aim = f.down ? 0 : 1; if (Game.state !== 'play' || !['horde', 'boss'].includes(phase)) return; if (f.down) { Sound.play.powerEnd?.(); Screen.say([colored(f), ' is down! Stand beside him, and he gets up sooner.'], 3); } else Screen.say([colored(f), ' is back on his feet.'], 1.6);
  }
  const was = { x: 0, z: 0 };
  function elbows(dt) {
    const p = you.body, mx = p.x - was.x, mz = p.z - was.z;
    for (const f of Crew.team) {
      const q = f.body, dx = p.x - q.x || .01, dz = p.z - q.z, d = Math.hypot(dx, dz); if (f === you || d > .74 || Math.abs(p.y - q.y) > 1.5) { if (d > .9) f.press = 0; continue; }
      const into = clamp(-(mx * dx + mz * dz) / d, 0, 9 * dt), pushing = into > .5 * dt; f.press = pushing ? f.press + dt : 0;
      const k = pushing ? (f.press < (f.down ? 1.5 : .6) ? into : 0) : f.down || f.slot < you.slot ? Math.min(.74 - d, 2.2 * dt) : 0; if (k > 0) nudge(p, dx / d * k, dz / d * k);
    }
  }
  function together(dt) {
    if (!you.rooted) elbows(dt); was.x = you.body.x; was.z = you.body.z;
    if (you.down) { const f = Crew.team.find(f => f !== you && !f.down && near(f)) || null; you.rise += dt / HORDE.together.down[level] * (f ? HORDE.together.help : 1); set('help', f ? f.name : '', v => { $('downwho').textContent = v ? `${v} is getting you up` : 'You’re down!'; }); if (you.rise >= 1) getUp(f); }
    you.hp = hp; you.ghost = !!power.ghost || Gifts.hides(you); if (Crew.guest) return;
    flat = Crew.team.every(f => f.down) ? flat + dt : 0; if (flat > .6 && !quietNow()) happens('lost');
  }
  function without(f) {
    const n = many(); f.gone = true; f.net = false; f.person.group.visible = false; Look.U.who.value[f.slot].w = 0; Look.U.push.value[f.slot].w = 0; Crew.drop(f); roster(); const m = Pack.marley, now = by(HORDE.together.tough, 1, n - 1); Pack.toughen(now); if (m && !Crew.guest && m.hp > 0) { const k = now / by(HORDE.together.tough, 1, n); m.full = Math.max(1, Math.round(m.full * k)); m.hp = clamp(Math.round(m.hp * k), 1, m.full); }
    if (phase !== 'lost' && phase !== 'won') Screen.say([colored(f), many() > 1 ? ' left. You two play on.' : ' left. You play on.'], 3.2);
  }
  function hit(a, b, spot, size) { if (Crew.guest) { Crew.ask('hit', a.id, a.births, punch(b), spot, size); return true; } Crew.tell('dab', a.id, a.births, spot, size, you.slot); return false; }
  function got() { if (Crew.guest) Crew.ask('got'); }
  const ASKED = {
    hit(f, id, life, n, spot, size) { Pack.claimed(id, life, clamp(n | 0, 1, 12), spot, clamp(+size || .06, .02, .3), f); },
    got() { if (Pack.marley) Pack.marley.hitYou = true; },
    take(f, i) { const it = Goods.items[i]; if (!it || it.gone || Math.hypot(it.x - f.body.x, it.z - f.body.z) > 5) return; const kind = it.kind; it.hide(); Crew.tell('took', i, f.slot, kind); },
    toss(f, kind, ...a) { if (!Goods.KIND[kind]?.toy) return; Goods.throwOut(f, kind, ...a); Sound.play.squeak?.(a[0], a[2]); Crew.tell('toss', f.slot, kind, ...a); },
    mist(f, x, y, z) { Pack.spook(Spray.hang(f, x, y, z), HORDE.spray.scare); Sound.play.spray?.(x, z); Crew.tell('mist', f.slot, x, y, z); },
    trod(f, i) { Poop.trod(i); Crew.tell('trod', i, f.slot); },
    free(f, i) { Poop.left(i); Crew.tell('free', i); },
  };
  function asked(f, [what, ...a]) { if (on && f && f.net && Crew.on && Game.state === 'play' && phase !== 'lost' && phase !== 'won') ASKED[what]?.(f, ...a); }
  const HEAR = {
    crack: (...a) => Pits.here(...a), patch: i => Pits.patch(i), lies: (...a) => Goods.here(...a), pile: (...a) => Poop.here(...a),
    took(i, slot, kind) { Goods.gone(i); if (slot === you.slot) have(kind, Goods.KIND[kind]); },
    toss(slot, kind, ...a) { if (slot === you.slot) return; Goods.throwOut(F(slot), kind, ...a); Sound.play.squeak?.(a[0], a[2]); },
    rest: (slot, x, y, z) => Goods.rest(F(slot), x, y, z),
    mist(slot, x, y, z) { if (slot === you.slot) return; Spray.hang(F(slot), x, y, z); Sound.play.spray?.(x, z); },
    trod(i, slot) { if (slot !== you.slot) Poop.trod(i); }, free: i => Poop.left(i),
    over: (win, clock, m, to) => finish(!!win, clock, m, to),
  };
  function news(what, a) { if (!on) return; if (SHOW[what]) SHOW[what](...a); else if (HEAR[what]) HEAR[what](...a); else Pack.heard(what, a); }
  function stepped(pile) {
    if (mire || you.down || you.flies || you.warp > 0 || phase === 'lost' || phase === 'won' || Game.state !== 'play') return false; mired = lv.stuck; mire = pile; you.rooted = true; stats.poops++; Sound.play.squish?.(); Game.jolt(.3); pileNews('trod', pile);
    Screen.say([['Ew! ', MUCK], `${T.poop} You are stuck!`], 2.2); return true;
  }
  const pileNews = (what, p) => { const i = Poop.piles.indexOf(p); Crew.guest ? Crew.ask(what, i) : Crew.tell(what, i, you.slot); };
  function unstick(knocked) { if (!mire) return; if (!mire.web) { Poop.done(mire); pileNews('free', mire); } else if (knocked) knocked = false; mire = null; mired = 0; you.rooted = false; Sound.play.unstick?.(); if (knocked) once('knock', [['Knocked right out of it! ', MUCK]], 1.6); }
  function spray() {
    if (!on || Game.state !== 'play' || you.down || phase === 'lost' || phase === 'won') return; if (!cans) { if (!(said.noCan > Game.time - 3)) { said.noCan = Game.time; Screen.say([`No ${T.spray}. Look for a purple glow.`], 2); } return; }
    cans--; stats.sprays++; const c = Spray.go(you), n = Crew.guest ? Pack.out.some(a => !a.beat) : Pack.spook(c, HORDE.spray.scare); if (Crew.guest) Crew.ask('mist', c.x, c.y, c.z); else Crew.tell('mist', you.slot, c.x, c.y, c.z); Game.jolt(.25); Screen.say([['Pssht! ', MIST], n ? 'They can’t stand it. Stay in the cloud!' : `No ${T.one} will come into that cloud.`], 2.8);
  }
  function thinned(c) { if (c.by !== you && Math.hypot(c.x - you.body.x, c.z - you.body.z) > c.r) return; if (on && Game.state === 'play' && !quietNow()) Screen.say([['The spray ', MIST], 'has blown away.'], 1.8); Sound.play.powerEnd?.(); }
  function wanted(kind, K) {
    const no = (key, words) => { if (!(said[key] > Game.time - 5)) { said[key] = Game.time; Screen.say([words], 1.8); } return false; };
    if (kind === 'kit') return hp < HORDE.health || no('full', 'Your health is full. Save this one for later.');
    if (K.spray) return cans < HORDE.spray.most || no('oneCan', `You already have a can of ${T.spray}.`);
    return K.power || toys.length < HORDE.toysMost || no('pockets', `Your pockets are full of ${T.toys}.`);
  }
  function take(kind, K, it) {
    if (you.down || !wanted(kind, K)) return false; const i = Goods.items.indexOf(it);
    if (Crew.guest) { if (!(wished[i] > Game.time - 1)) { wished[i] = Game.time; Crew.ask('take', i); } return false; }
    Crew.tell('took', i, you.slot, kind); have(kind, K); return true;
  }
  function have(kind, K) {
    if (kind === 'kit') { const was = hp; hp = Math.min(HORDE.health, hp + HORDE.medKit); stats.kits++; Sound.play.heal?.(); pulse('life'); Screen.say([['Med kit! ', K.hex], `+${Math.round(hp - was)} health`], 2); if (you.down) getUp(); return; }
    if (K.spray) { cans++; Sound.play.take(); Screen.say([[`${T.Spray}! `, K.hex], `${SPRAYS[Controls.kind] || 'R'} sprays it, and every ${T.one} runs.`], 3.2); return; }
    if (K.power) { power[kind] = HORDE.powerLasts[kind]; stats.powers++; Sound.play.power?.(); if (kind === 'endless') fill = HORDE.hopper; Screen.say([[POWER[kind].name + '! ', K.hex], POWER[kind].says], 2.8); return; }
    toys.push(kind); Sound.play.take(); Screen.say([[TOY[kind] + '! ', K.hex], `${KEY[Controls.kind] || 'E'} throws it, and the ${T.many} go after it.`], 3);
  }
  function use() {
    if (!on || Game.state !== 'play' || you.down) return; if (!toys.length) { if (!(said.none > Game.time - 3)) { said.none = Game.time; Screen.say([`No ${T.toys}. Look for a small glow on the ground.`], 2); } return; }
    const kind = toys.pop(), t = Goods.toss(you, kind), how = [kind, t.x, t.y, t.z, t.vx, t.vy, t.vz, t.spin, t.yaw]; if (Crew.guest) Crew.ask('toss', ...how); else Crew.tell('toss', you.slot, ...how); stats.toys++; once('fetch', [['Fetch! ', Goods.KIND[kind].hex], 'That keeps them busy for a few seconds.'], 2.6);
  }
  function toyGone() { }
  function caved(p) { const d = Math.hypot(p.x - you.body.x, p.z - you.body.z); if (d < 30) Game.jolt(clamp(1 - d / 24, .15, .9)); if (d < 22) once('hole', [[`${T.Hole}! `, GOLD], `${T.Many} fall in, too.`], 2.8, 2); }
  function step(dt) {
    const play = Game.state === 'play', cam = Game.cam, b = you.body; stung += dt; Slobber.tick(dt); if (Crew.guest) { Crew.tick(dt); if (Game.state === 'end') return; }
    if (play && (phase === 'lost' || phase === 'won')) { if (!Crew.guest && (endIn -= dt) < 0) return finish(phase === 'won'); }
    else if (play) {
      if (Crew.guest) follow(); else lead(dt); if (Crew.on) together(dt);
      for (const k in power) if ((power[k] -= dt) <= 0) { delete power[k]; Sound.play.powerEnd?.(); Screen.say([[POWER[k].name, Goods.KIND[k].hex], ' has worn off.'], 1.6); }
      quiet += dt; if (quiet > .65 && fill < HORDE.hopper) fill = Math.min(HORDE.hopper, fill + HORDE.refill * dt);
      const p = Pits.under(b); if (p && !inPit && !(said.fell > Game.time - 9)) { said.fell = Game.time; Screen.say([['You fell in! ', GOLD], `${JUMP[Controls.kind] || JUMP.keys} to climb out.`], 2.6); } inPit = p;
      if (mire && ((mired -= dt) <= 0 || p)) unstick(); if (mire) { b.vx = (mire.x - b.x) * 9; b.vz = (mire.z - b.z) * 9; }
      you.endless = !!power.endless; you.hopper = Math.floor(fill); slow = Webs.drag(b); if (slow < 1 && !mire && !(said.sticky > Game.time - 20)) { said.sticky = Game.time; Screen.say([['Sticky! ', '#E8ECF4'], 'It is slow going through her webs.'], 2.4); } you.boost = (power.speed ? 1.45 : 1) * slow; b.spring = p ? 1.3 : power.speed ? 1.1 : 1; document.body.classList.toggle('ghost', !!power.ghost);
    }
    Pits.tick(dt, cam, [...(Crew.on ? Crew.team.map(f => f.body) : [b]), ...Pack.list.map(a => a.body)], 24); Goods.tick(dt, you, cam, Game.time, play && phase !== 'lost'); Poop.tick(dt, you, cam, Game.time, play && phase !== 'lost' && phase !== 'won'); Spray.tick(dt, cam); Pack.tick(dt, you, play && phase !== 'lost' && phase !== 'won', Goods.lure, !!power.ghost || Gifts.hides(you)); Shades.set(Pack.shades()); hud(); if (Crew.on && !Crew.guest) Crew.tick(dt);
  }
  function lead(dt) {
    if (phase === 'horde') {
      if (left === HORDE.holdOut) hello(); left -= dt; if (left <= 0) bossTime();
      else {
        const n = many(), TG = HORDE.together, sooner = by(TG.sooner, 1), gone = HORDE.holdOut - left, want = Math.min(lv.dogs + by(TG.more, 0) + (left < 30 ? 1 : 0), 1 + n + Math.floor(gone * sooner / 8)), most = (Crew.on ? Crew.cheap : Game.cheap) ? Math.min(want, 5 + n) : want; chiIn -= dt;
        if (Pack.out.length < most && (sendIn -= dt) < 0) { const chi = chiIn < 0 && !Pack.out.some(d => d.key === 'chihuahua'), d = Pack.send(chi ? 'chihuahua' : null, you); if (d) { sendIn = lv.every / sooner * any(.7, 1.25) * (gone < 12 ? .5 : 1); if (chi) { chiIn = 1e9; happens('cape', d, d.body.x, d.body.z); } } else sendIn = .6; }
      }
    }
    if (phase === 'rest') rest(dt);
    if (!quietNow() && (pitIn -= dt) < 0) { const f = Crew.on ? Crew.anybody() : you, s = Pits.spot(f.body, f.yaw, 6, 15, room); pitIn = s && Pits.crack(s.x, s.z, s.r) ? lv.pits * any(.75, 1.3) : 2.5; }
  }
  const hello = () => Screen.say([['Here they come! ', GOLD], 'Hold out for two minutes.'], 3.4);
  function follow() { const M = Crew.span(), m = Pack.marley; if (Crew.still > 2 && !(said.still > Game.time - 1)) { said.still = Game.time; Screen.say([colored(Crew.team[0]), '’s screen is asleep. Everything waits until it is back.'], 1.5); } if (!M) return; if (phase === 'horde') { if (!said.hello) { said.hello = 1; hello(); } left = clamp(M.left, 0, HORDE.holdOut); } if (m && phase === 'boss') { if (m.hp < bossWas) pulse('boss'); bossWas = m.hp; } }
  const awayFromDad = (x, z, r) => { if (!Camp.on) return true; const [cx, cz] = Camp.out(0, 0); return Math.hypot(x - cx, z - cz) > r + 5; };
  function idle(dt) { const cam = Game.cam; Pits.tick(dt, cam, [you.body, ...Pack.list.map(a => a.body)], 24); Goods.tick(dt, you, cam, Game.time, false); Poop.tick(dt, you, cam, Game.time, false); Spray.tick(dt, cam); Pack.tick(dt, you, false); Shades.set(Pack.shades()); }
  const room = (x, z, r) => Goods.items.every(i => i.gone || Math.hypot(i.x - x, i.z - z) > r + 1.2) && Game.hidden.every(h => h.gone || Math.hypot(h.x - x, h.z - z) > r + 1.2);
  function fired() { if (power.endless) return true; if (fill < 1) { if (!(said.dry > Game.time - 2.5)) { said.dry = Game.time; Screen.say(['Out of paint! Stop shooting for a moment and it fills up.'], 2); } return false; } fill -= 1; quiet = 0; return true; }
  const mates = () => Crew.on ? Crew.team.filter(f => f !== you) : [];
  function roster() { const l = mates(); $('team').hidden = !l.length; $('team').replaceChildren(...l.map(f => { const d = document.createElement('div'); d.className = 'mate'; d.id = 'mate' + f.slot; d.setAttribute('role', 'img'); d.style.setProperty('--paint', mixHex(f.guy.paint, '#ffffff', .18)); d.innerHTML = '<b></b><i><u></u></i>'; d.firstChild.textContent = f.name; return d; })); for (const f of l) delete shown['mate' + f.slot]; }
  const pulse = id => { const e = $(id); e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); };
  const set = (key, v, fn) => { if (shown[key] !== v) { shown[key] = v; fn(v); } };
  const ICON = { speed: 'M13 3 6 13h5l-1 8 7-10h-5z', strength: 'M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10', ghost: 'M6 20V11a6 6 0 0 1 12 0v9l-3-2-3 2-3-2z', endless: 'M7.500 9a3 3 0 1 0 0 6c2.500 0 6.500-6 9-6a3 3 0 1 1 0 6c-2.500 0-6.500-6-9-6z' };
  function hud() {
    const boss = Pack.marley, c = Math.ceil(left);
    set('boss', !!(boss && boss.k > 1.5 && phase === 'boss'), v => { $('boss').hidden = !v; $('hclock').hidden = v; }); set('time', phase === 'horde' ? `${Math.floor(c / 60)}:${String(c % 60).padStart(2, '0')}` : '', v => { $('htime').textContent = v; }); set('what', phase === 'horde' ? 'Hold out' : phase === 'rest' ? 'Something is coming' : phase === 'peace' || phase === 'won' ? T.good : 'Here comes the boss', v => { $('hwhat').textContent = v; }); set('late', phase === 'horde' && c <= 10, v => $('hclock').classList.toggle('late', v));
    if (boss) { set('bosshp', Math.ceil(boss.hp), v => { $('bossbar').style.width = `${v / boss.full * 100}%`; $('boss').setAttribute('aria-label', `${boss.name}: ${v} of ${boss.full}`); }); set('bossname', boss.name, v => { $('bossname').textContent = v; }); }
    { const k = stung < .06 ? stung / .06 : stung < 1.02 ? (1 - (stung - .06) / .96) ** 1.8 : 0; set('sting', Math.round(k * sting * 60), v => { const e = $('bitten'); e.style.opacity = v / 60; e.style.setProperty('--clear', `${Math.round(lerp(52, 22, v / 60))}%`); }); }
    set('stuck', !!mire, v => { $('stuck').hidden = !v; }); if (mire) $('stuckbar').style.width = `${clamp(mired / (mire.web ? lv.webbed : lv.stuck)) * 100}%`;
    const safe = Spray.covers(you.body.x, you.body.z); set('safe', safe, v => { $('safe').hidden = !v; }); if (safe) $('safebar').style.width = `${clamp(Spray.left / HORDE.spray.lasts) * 100}%`;
    for (const f of mates()) set('mate' + f.slot, (f.down ? 'down ' : '') + Math.round(f.down ? f.rise * 25 : f.hp), v => { const e = $('mate' + f.slot); if (!e) return; e.className = 'mate' + (f.down ? ' down' : f.hp <= 30 ? ' low' : ''); e.querySelector('u').style.width = `${f.down ? f.rise * 100 : f.hp / HORDE.health * 100}%`; e.setAttribute('aria-label', `${f.name}: ${f.down ? 'down' : `health ${Math.round(f.hp)} of ${HORDE.health}`}`); });
    set('down', !!you.down, v => { $('down').hidden = !v; shown.help = null; }); if (you.down) $('downbar').style.width = `${clamp(you.rise) * 100}%`;
    set('cans', `${cans}${Controls.kind}`, () => { $('spray').hidden = !cans; $('spraykey').textContent = Controls.kind === 'pad' ? 'LB' : 'R'; $('tspray').hidden = !cans; });
    set('hp', Math.ceil(hp), v => { $('lifebar').style.width = `${v / HORDE.health * 100}%`; $('lifenum').textContent = v; $('life').dataset.how = v <= 25 ? 'low' : v <= 50 ? 'mid' : 'good'; $('life').setAttribute('aria-label', `Health: ${v} of ${HORDE.health}`); });
    set('toys', toys.join(',') + Controls.kind, () => { const n = toys.length; $('toys').hidden = !n; $('toyn').textContent = `×${n}`; $('toykey').textContent = Controls.kind === 'pad' ? 'RB' : 'E'; $('ttoy').hidden = !n; $('ttoyn').textContent = n; });
    const keys = Object.keys(power); set('powers', keys.join(','), () => { $('powers').replaceChildren(...keys.map(k => { const d = document.createElement('div'); d.className = 'pw'; d.id = 'pw-' + k; d.style.setProperty('--c', Goods.KIND[k].hex); d.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg><span>${POWER[k].name}</span><i><b></b></i>`; return d; }), $('gift')); });
    for (const k of keys) { const e = $('pw-' + k); if (e) { e.querySelector('b').style.width = `${clamp(power[k] / HORDE.powerLasts[k]) * 100}%`; e.classList.toggle('late', power[k] < 3); } }
  }
  function finish(win, clock = Game.clock, tough = Pack.marley ? Pack.marley.hp : -1, to = left) {
    const team = Crew.on ? [...Crew.team] : null; if (team && !Crew.guest) { [clock, tough, to] = [clock, tough, to].map(v => Math.round(v * 1000) / 1000); Crew.tell('over', win ? 1 : 0, clock, tough, to); Crew.flush(); } Crew.end(); Slobber.clear(); Game.clock = clock; to = Math.ceil(to); const c = Math.floor(clock), time = v => `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`, two = !!Pack.second && Pack.last, key = `${Game.mine(Pack.second ? 'both' : 'best')}-${Game.rank}`, was = Game.saved[key], fast = win && !team && !Game.robot && (!was || clock < was), name = Game.rankName, boss = tough >= 0, more = Math.ceil(tough); if (fast) Game.keep(key, clock);
    const all = !team || team.length < 2 ? 'you' : team.length > 2 ? 'all three of you' : 'both of you', home = `${team && team.length > 1 ? 'Together you' : 'You'} sent ${stats.shooed} ${stats.shooed === 1 ? T.one : T.many} home`, line = win ? two ? `${home} and wore Gus and ${T.boss.name} out. They only wanted to play.` : `${home} and wore ${T.boss.name} out. ${T.She} only wanted to play.` : boss ? `${T.boss.name} got ${all}. ${T.She} could take ${more} more ${more === 1 ? 'paintball' : 'paintballs'}.` : `The ${T.many} got ${all} with ${time(to)} to go.`;
    Game.won = win; Game.state = 'end'; Controls.live = false; Controls.letGo(); if (Game.soft) { Game.soft = false; Screen.closeCard(); } Game.flash(); Paint.clear(); Pits.end(); Goods.end(); Poop.end(); Spray.end(); mired = 0; mire = null; you.rooted = you.down = false; $('stuck').hidden = $('safe').hidden = $('down').hidden = $('team').hidden = true; shown.stuck = shown.safe = shown.down = false; document.body.classList.remove('ghost'); const side = Game.alone(win, team); Pack.stage(win, Game.stage, Here.STAGE.yaw, !win && boss, team ? team.length : 1, side); phase = 'end';
    Screen.mode('end'); Screen.$('game').style.setProperty('--you', you.guy.paint); Screen.ending(win, line, team ? [['Time', time(c)], ...team.map(f => ['By ' + f.name, String(sent[f.slot])]), ...(team.length < 3 ? [['Bites', String(stats.bites)]] : [])] : [['Time', time(c)], [T.sent, String(stats.shooed)], ['Bites', String(stats.bites)], ['Toys thrown', String(stats.toys)]], fast ? (was ? `Your fastest win ${onRank(name)}!` : '') : '', { word: win ? T.good : T.pile });
    Sound.mood = win ? 'title' : 'off'; win ? Sound.play.win() : Sound.play.lose(); if (Net.on) Together.look(); Game.log?.('end', win, time(c)); setTimeout(() => { if (Game.state === 'end') Screen.$('again').focus({ preventScroll: true }); }, 60);
  }
  function after(dt) { Pack.tick(dt, you, false); Shades.set(Pack.shades()); }
  return { build, begin, over, step, idle, after, use, spray, fired, splash, finish, POWER, news, asked, fate, without, struck: () => unstick(), get mates() { return mates(); }, get down() { return !!(on && you && you.down); }, get sent() { return sent; }, get cans() { return cans; }, set cans(v) { cans = v; }, get calm() { return quietNow(); }, get built() { return Pack.has('dogs'); }, has: c => Pack.has(c), get cast() { return cast; }, get words() { return T; }, get on() { return on; }, get phase() { return phase; }, get hp() { return hp; }, set hp(v) { hp = v; }, get left() { return left; }, set left(v) { left = v; }, get toys() { return toys; }, get power() { return power; }, get stats() { return stats; }, get stuck() { return mire ? mired : 0; },
    get known() { return Pack.known; }, get targets() { return Pack.targets; }, get pings() { return [...Goods.pings(), ...mates().map(f => ({ x: f.body.x, z: f.body.z, t: 3, hex: f.guy.paint, yaw: f.yaw, pulse: f.down ? .5 + .5 * Math.sin(Game.time * 7) : 0 })), ...Pack.list.filter(a => a.boss && a.k > 1.5).map(a => ({ x: a.body.x, z: a.body.z, t: 3, hex: '#FF7A3D', mark: a.called[0] }))]; },
    get danger() { if (!on || Game.state !== 'play') return 0; if (phase === 'boss') return 1; const b = you.body; return clamp(Pack.out.filter(d => d.state !== 'off' && Math.hypot(d.body.x - b.x, d.body.z - b.z) < 9).length / 3); } };
})();
