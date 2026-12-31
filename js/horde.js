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
  let cast = 'dogs', T = SAY.dogs;
  const PUNCH = { harpy: 3, coconut: 4 };
  let on = false, you = null, level = 'medium', lv = HORDE.levels.medium;
  let hp, toys, power, fill, quiet, phase, left, sendIn, pitIn, chiIn, endIn, said, stats, inPit, shown = {}, cans = 0, mired = 0, mire = null, stung = 9, sting = 0;
  async function build(S, step = () => {}, c = 'dogs') {
    const wait = () => new Promise(r => setTimeout(r, 0)); Shades.build(S); Pits.build(S); step(.04); await wait(); Goods.build(S); Poop.build(S); step(.16); await wait(); await Pack.build(S, wait, f => step(.16 + f * .84), c);
  }
  function begin(place, c = 'dogs') {
    cast = c; T = SAY[c]; $('tspray').setAttribute('aria-label', T.Spray); you = Game.you; level = Game.level; lv = HORDE.levels[level] || HORDE.levels.medium; on = true; document.body.classList.add('horde'); document.body.classList.remove('ghost');
    hp = HORDE.health; toys = []; power = {}; fill = HORDE.hopper; quiet = 9; phase = 'horde'; left = HORDE.holdOut; sendIn = .4; pitIn = lv.pits * .6; chiIn = 34; endIn = 0; said = {}; inPit = null; stats = { shooed: 0, bites: 0, kits: 0, toys: 0, powers: 0, poops: 0, sprays: 0 }; cans = 0; mired = 0; mire = null; you.rooted = false; stung = 9; sting = 0; Slobber.clear();
    const [x, z] = pick(Here.STARTS), p = Paths.spot(Paths.near(x, Here.ground(x, z), z)); you.home = p; you.body.put(p.x, p.y, p.z); you.yaw = Math.atan2(Here.MIDDLE[0] - p.x, Here.MIDDLE[1] - p.z); you.pitch = 0; you.hopper = fill; you.endless = false; you.boost = 1; you.body.spring = 1; place?.(p);
    Pits.begin({ caved, clear: awayFromDad }); Pack.begin(level, { bite, power: punch, shooed, fell, spotted, growing, grown, landed, stomp, called, bossHit, beaten, small, kissed, dodged, thud, sneezed, fizzled }, c); Goods.begin(you, { take, toyGone }); Poop.begin(you, { stepped }, lv.piles); Spray.begin({ gone: thinned }); shown = {}; hud();
  }
  function over() { if (!on) return; on = false; phase = ''; Slobber.clear(); Pack.end(); Goods.end(); Poop.end(); Spray.end(); Pits.end(); Shades.set([]); cans = 0; mired = 0; mire = null; stung = 9; $('bitten').style.opacity = 0; if (you) you.rooted = false; document.body.classList.remove('horde', 'ghost'); if (you) { you.hopper = null; you.endless = false; you.boost = 1; you.body.spring = 1; } for (const s of [0, 1, 2]) { Look.U.who.value[s].w = 0; Look.U.push.value[s].w = 0; } }
  const once = (key, parts, sec = 3, times = 1) => { if ((said[key] = (said[key] || 0) + 1) <= times) Screen.say(parts, sec); };
  function bite(dog, amount, push, ring, how) {
    if (Game.state !== 'play' || you.safe > 0 || hp <= 0 || phase === 'won' || Spray.covers(you.body.x, you.body.z)) return; const n = Math.round((amount ?? dog.breed.bite) * lv.bite), b = you.body; hp = Math.max(0, hp - n); you.safe = HORDE.safe; you.flinch = 1; stats.bites++; pulse('life'); stung = 0; sting = clamp(.55 + n / 28, .78, 1);
    Screen.hurtFrom(dog.body.x, dog.body.z, dog.tint); if (how === 'kiss') { Slobber.hit(T.goo); if (T.goo) Screen.goggleSplat('#74D62A', 1.25); else Sound.play.slurp(); } else ring ? Sound.play.hurt() : Sound.play.bite?.(); Game.jolt(dog.boss ? 1 : .7); if (push && mire) unstick(true); if (push) { const k = ring ? 3.5 : 8.5; b.vx += push.x * k; b.vz += push.z * k; if (!ring) { b.vy = 4.2; b.on = false; } }
    if (hp <= 0) { phase = 'lost'; endIn = 1.1; lostTo = dog; Screen.say([[T.pile + ' ', GOLD]], 2); return; }
    if (dog.boss) Screen.say([[`${dog.name} `, dog.tint], how === 'kiss' ? `${T.kiss} −${n}` : ring ? `knocked you off your feet! −${n}` : `got you! −${n}`], how === 'kiss' ? 2.4 : 1.8); else if (hp <= 30) once('low', [['Health is low! ', '#FF6B5E'], 'Find a med kit: they are the crosses on the map.'], 3.5, 2); else once('bit', [['Chomp! ', dog.tint], 'Bites cost health. Med kits give it back.'], 3.2);
  }
  let lostTo = null;
  const punch = b => (PUNCH[b.gun] || 1) * (power.strength ? HORDE.strength : 1);
  function shooed(dog) {
    stats.shooed++; Screen.mark(true); Sound.play.outThem(); if (dog.key === 'chihuahua') { chiIn = 38; Screen.say([[`${dog.called} `, dog.tint], 'has had enough! For now.'], 2.6); }
    else once('shoo', [[`${dog.called} `, dog.tint], `runs for home. Bigger ${T.many} take more paint.`], 3);
  }
  function fell(a) { if (a.boss) Screen.say([[`${a.name} `, a.tint], `is stuck in the ${T.hole}! Paint ${T.her}!`], 2.6); else once('fell', [`A ${T.one} fell into the ${T.hole}. It will take him a while to get out.`], 3); }
  const A = V3(), B = V3();
  function splash(b, x, y, z, not) { for (const d of Pack.known) { if (d === not) continue; const m = d.middle(A), far = m.distanceTo(B.set(x, y, z)); if (far > GUNS.coconut.splash || far > 1 && !Touch.clear(B, m)) continue; const n = B.clone().sub(m).normalize(), h = d.struck(m.clone().addScaledVector(n, 1.4), n.clone().negate(), 2.2, .05); if (h) d.painted(b, h, n.negate()); } }
  function bossTime() {
    phase = 'boss'; left = 0; for (const d of Pack.out) d.leave(); Pack.boss(you, lv.boss); pitIn = Math.max(pitIn, 9); Screen.say([['Two minutes! ', GOLD], `The ${T.many} are running off. But why?`], 3.6); Sound.play.outThem();
  }
  function spotted(m) { Screen.say([['Aww. ', m.tint], T.little(m)], 2.6); }
  function growing() { Game.jolt(.9); }
  function grown(m) { if (m.roar) m.roar(); else Sound.play.growl?.(m.body.x, m.body.z); Screen.say([[T.grown(m), m.tint], `Cover ${T.her} in paint. And stay out of ${T.hers} way.`], 3.6); }
  function landed(m) { const d = Math.hypot(m.body.x - you.body.x, m.body.z - you.body.z); Game.jolt(clamp(.8 - d / 34, .15, .8)); once('ring', [T.ring], 2.4, 2); }
  function dodged() { once('dodge', [['Nice jump!', GOLD]], 1.4, 2); }
  function thud(m, k) { const d = Math.hypot(m.body.x - you.body.x, m.body.z - you.body.z); if (d < 16) Game.jolt(k * (1 - d / 16) * 2); }
  function stomp(m, t) {
    const b = you.body, d = Math.hypot(t.x - b.x, t.z - b.z); Sound.play.stomp?.(t.x, t.z); Game.jolt(clamp(1.1 - d / 14, .2, 1)); for (let i = 0; i < 22; i++) { const a = any(0, TAU); Paint.speck(t.x + Math.sin(a) * .8, t.y + .1, t.z + Math.cos(a) * .8, Math.sin(a) * any(1, 3.5), any(.3, 1.2), Math.cos(a) * any(1, 3.5), [.32, .28, .23], any(.3, .55), any(.8, 1.5), 0, { g: .3, d: 2, a: .32, bigger: 1.8 }); }
    if (d < 3.1 && b.on && Math.abs(b.y - t.y) < 1.5) bite(m, m.spec.stomp, { x: (b.x - t.x) / (d || 1), z: (b.z - t.z) / (d || 1) }); if (Pits.crack(t.x, t.z, 1.55, 2.2)) once('crack', [`${T.She} cracked the ${T.ground}!`], 2);
  }
  function called() { const n = level === 'hard' ? 3 : 2; for (let i = 0; i < n; i++) Pack.send(null, you, 15, 30); Screen.say([[`${T.boss.name} `, T.boss.tint], `called ${T.hers} friends!`], 2.2); }
  function bossHit() { pulse('boss'); }
  function beaten(m) { phase = 'peace'; Slobber.hurry(); Spray.fade(); for (const d of Pack.out) d.leave(); Screen.mark(true); Sound.play.outThem(); Screen.say([[`${m.name} `, m.tint], 'has had enough!'], 3); }
  function small(m) { Screen.say([`Oh. ${T.She} only wanted to play.`], 3.4); }
  function kissed() { phase = 'won'; endIn = 1.5; }
  function stepped(pile) {
    if (mire || phase === 'lost' || phase === 'won' || Game.state !== 'play') return false; mired = lv.stuck; mire = pile; you.rooted = true; stats.poops++; Sound.play.squish?.(); Game.jolt(.3);
    Screen.say([['Ew! ', MUCK], `${T.poop} You are stuck!`], 2.2); return true;
  }
  function unstick(knocked) { if (!mire) return; Poop.done(mire); mire = null; mired = 0; you.rooted = false; Sound.play.unstick?.(); if (knocked) once('knock', [['Knocked right out of it! ', MUCK]], 1.6); }
  function spray() {
    if (!on || Game.state !== 'play' || phase === 'lost' || phase === 'won') return; if (!cans) { if (!(said.noCan > Game.time - 3)) { said.noCan = Game.time; Screen.say([`No ${T.spray}. Look for a purple glow.`], 2); } return; }
    cans--; stats.sprays++; const c = Spray.go(you), n = Pack.spook(c, HORDE.spray.scare); Game.jolt(.25); Screen.say([['Pssht! ', MIST], n ? 'They can’t stand it. Stay in the cloud!' : `No ${T.one} will come into that cloud.`], 2.8);
  }
  function thinned() { if (on && Game.state === 'play' && phase !== 'peace') Screen.say([['The spray ', MIST], 'has blown away.'], 1.8); Sound.play.powerEnd?.(); }
  function sneezed(m) { const s = m.beast.snout, b = you.body, dx = b.x - s.x, dz = b.z - s.z, d = Math.hypot(dx, dz) || 1; Game.jolt(clamp(1 - d / 30, .2, .8)); for (let i = 0; i < 30; i++) Paint.speck(s.x, s.y, s.z, dx / d * any(3, 9) + any(-2, 2), any(-.5, 2), dz / d * any(3, 9) + any(-2, 2), [1.2, 1.25, 1.3], any(.15, .4), any(.5, 1), 0, { g: 2, d: 2.4, a: .4, bigger: 2 }); Screen.say([[`${m.name} `, m.tint], `sneezed! ${T.She} can’t stand the stuff.`], 2.4); }
  function fizzled() { once('fizz', [T.fizz], 2.2); }
  function take(kind, K) {
    if (kind === 'kit') {
      if (hp >= HORDE.health) { if (!(said.full > Game.time - 5)) { said.full = Game.time; Screen.say(['Your health is full. Save this one for later.'], 1.8); } return false; }
      const was = hp; hp = Math.min(HORDE.health, hp + HORDE.medKit); stats.kits++; Sound.play.heal?.(); pulse('life'); Screen.say([['Med kit! ', K.hex], `+${Math.round(hp - was)} health`], 2); return true;
    }
    if (K.spray) {
      if (cans >= HORDE.spray.most) { if (!(said.oneCan > Game.time - 5)) { said.oneCan = Game.time; Screen.say([`You already have a can of ${T.spray}.`], 1.8); } return false; }
      cans++; Sound.play.take(); Screen.say([[`${T.Spray}! `, K.hex], `${SPRAYS[Controls.kind] || 'R'} sprays it, and every ${T.one} runs.`], 3.2); return true;
    }
    if (K.power) { power[kind] = HORDE.powerLasts[kind]; stats.powers++; Sound.play.power?.(); if (kind === 'endless') fill = HORDE.hopper; Screen.say([[POWER[kind].name + '! ', K.hex], POWER[kind].says], 2.8); return true; }
    if (toys.length >= HORDE.toysMost) { if (!(said.pockets > Game.time - 5)) { said.pockets = Game.time; Screen.say([`Your pockets are full of ${T.toys}.`], 1.8); } return false; }
    toys.push(kind); Sound.play.take(); Screen.say([[TOY[kind] + '! ', K.hex], `${KEY[Controls.kind] || 'E'} throws it, and the ${T.many} go after it.`], 3); return true;
  }
  function use() {
    if (!on || Game.state !== 'play') return; if (!toys.length) { if (!(said.none > Game.time - 3)) { said.none = Game.time; Screen.say([`No ${T.toys}. Look for a small glow on the ground.`], 2); } return; }
    const kind = toys.pop(); Goods.toss(you, kind); stats.toys++; once('fetch', [['Fetch! ', Goods.KIND[kind].hex], 'That keeps them busy for a few seconds.'], 2.6);
  }
  function toyGone() { }
  function caved(p) { const d = Math.hypot(p.x - you.body.x, p.z - you.body.z); if (d < 30) Game.jolt(clamp(1 - d / 24, .15, .9)); if (d < 22) once('hole', [[`${T.Hole}! `, GOLD], `${T.Many} fall in, too.`], 2.8, 2); }
  function step(dt) {
    const play = Game.state === 'play', cam = Game.cam, b = you.body; stung += dt; Slobber.tick(dt);
    if (play && (phase === 'lost' || phase === 'won')) { if ((endIn -= dt) < 0) return finish(phase === 'won'); }
    else if (play) {
      if (phase === 'horde') {
        if (left === HORDE.holdOut) Screen.say([['Here they come! ', GOLD], 'Hold out for two minutes.'], 3.4); left -= dt; if (left <= 0) bossTime();
        else {
          const gone = HORDE.holdOut - left, want = Math.min(lv.dogs + (left < 30 ? 1 : 0), 2 + Math.floor(gone / 8)), most = Game.cheap ? Math.min(want, 6) : want; chiIn -= dt;
          if (Pack.out.length < most && (sendIn -= dt) < 0) { const chi = chiIn < 0 && !Pack.out.some(d => d.key === 'chihuahua'), d = Pack.send(chi ? 'chihuahua' : null, you); if (d) { sendIn = lv.every * any(.7, 1.25) * (gone < 12 ? .5 : 1); if (chi) { chiIn = 1e9; Sound.play.yip(d.body.x, d.body.z, .6); Screen.say([[`The ${d.breed.name}! `, d.tint], `He takes ${d.breed.hits} paintballs.`], 3.4); } } else sendIn = .6; }
        }
      }
      if (phase !== 'peace' && (pitIn -= dt) < 0) { const s = Pits.spot(b, you.yaw, 6, 15, room); pitIn = s && Pits.crack(s.x, s.z, s.r) ? lv.pits * any(.75, 1.3) : 2.5; }
      for (const k in power) if ((power[k] -= dt) <= 0) { delete power[k]; Sound.play.powerEnd?.(); Screen.say([[POWER[k].name, Goods.KIND[k].hex], ' has worn off.'], 1.6); }
      quiet += dt; if (quiet > .65 && fill < HORDE.hopper) fill = Math.min(HORDE.hopper, fill + HORDE.refill * dt);
      const p = Pits.under(b); if (p && !inPit && !(said.fell > Game.time - 9)) { said.fell = Game.time; Screen.say([['You fell in! ', GOLD], `${JUMP[Controls.kind] || JUMP.keys} to climb out.`], 2.6); } inPit = p;
      if (mire && ((mired -= dt) <= 0 || p)) unstick(); if (mire) { b.vx = (mire.x - b.x) * 9; b.vz = (mire.z - b.z) * 9; }
      you.endless = !!power.endless; you.hopper = Math.floor(fill); you.boost = power.speed ? 1.45 : 1; b.spring = p ? 1.3 : power.speed ? 1.1 : 1; document.body.classList.toggle('ghost', !!power.ghost);
    }
    Pits.tick(dt, cam, [b, ...Pack.list.map(a => a.body)], 24); Goods.tick(dt, you, cam, Game.time, play && phase !== 'lost'); Poop.tick(dt, you, cam, Game.time, play && phase !== 'lost' && phase !== 'won'); Spray.tick(dt, cam); Pack.tick(dt, you, play && phase !== 'lost' && phase !== 'won', Goods.lure, !!power.ghost); Shades.set(Pack.shades()); hud();
  }
  const awayFromDad = (x, z, r) => { if (!Camp.on) return true; const [cx, cz] = Camp.out(0, 0); return Math.hypot(x - cx, z - cz) > r + 5; };
  function idle(dt) { const cam = Game.cam; Pits.tick(dt, cam, [you.body, ...Pack.list.map(a => a.body)], 24); Goods.tick(dt, you, cam, Game.time, false); Poop.tick(dt, you, cam, Game.time, false); Spray.tick(dt, cam); Pack.tick(dt, you, false); Shades.set(Pack.shades()); }
  const room = (x, z, r) => Goods.items.every(i => i.gone || Math.hypot(i.x - x, i.z - z) > r + 1.2) && Game.hidden.every(h => h.gone || Math.hypot(h.x - x, h.z - z) > r + 1.2);
  function fired() { if (power.endless) return true; if (fill < 1) { if (!(said.dry > Game.time - 2.5)) { said.dry = Game.time; Screen.say(['Out of paint! Stop shooting for a moment and it fills up.'], 2); } return false; } fill -= 1; quiet = 0; return true; }
  const pulse = id => { const e = $(id); e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); };
  const set = (key, v, fn) => { if (shown[key] !== v) { shown[key] = v; fn(v); } };
  const ICON = { speed: 'M13 3 6 13h5l-1 8 7-10h-5z', strength: 'M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10', ghost: 'M6 20V11a6 6 0 0 1 12 0v9l-3-2-3 2-3-2z', endless: 'M7.500 9a3 3 0 1 0 0 6c2.500 0 6.500-6 9-6a3 3 0 1 1 0 6c-2.500 0-6.500-6-9-6z' };
  function hud() {
    const boss = Pack.marley, c = Math.ceil(left);
    set('boss', !!(boss && boss.k > 1.5 && phase === 'boss'), v => { $('boss').hidden = !v; $('hclock').hidden = v; }); set('time', phase === 'horde' ? `${Math.floor(c / 60)}:${String(c % 60).padStart(2, '0')}` : '', v => { $('htime').textContent = v; }); set('what', phase === 'horde' ? 'Hold out' : phase === 'peace' || phase === 'won' ? T.good : 'Here comes the boss', v => { $('hwhat').textContent = v; }); set('late', phase === 'horde' && c <= 10, v => $('hclock').classList.toggle('late', v));
    if (boss) { set('bosshp', Math.ceil(boss.hp), v => { $('bossbar').style.width = `${v / boss.full * 100}%`; $('boss').setAttribute('aria-label', `${boss.name}: ${v} of ${boss.full}`); }); set('bossname', boss.name, v => { $('bossname').textContent = v; }); }
    { const k = stung < .06 ? stung / .06 : stung < 1.02 ? (1 - (stung - .06) / .96) ** 1.8 : 0; set('sting', Math.round(k * sting * 60), v => { const e = $('bitten'); e.style.opacity = v / 60; e.style.setProperty('--clear', `${Math.round(lerp(52, 22, v / 60))}%`); }); }
    set('stuck', !!mire, v => { $('stuck').hidden = !v; }); if (mire) $('stuckbar').style.width = `${clamp(mired / lv.stuck) * 100}%`;
    const safe = Spray.covers(you.body.x, you.body.z); set('safe', safe, v => { $('safe').hidden = !v; }); if (safe) $('safebar').style.width = `${clamp(Spray.left / HORDE.spray.lasts) * 100}%`;
    set('cans', `${cans}${Controls.kind}`, () => { $('spray').hidden = !cans; $('spraykey').textContent = Controls.kind === 'pad' ? 'LB' : 'R'; $('tspray').hidden = !cans; });
    set('hp', Math.ceil(hp), v => { $('lifebar').style.width = `${v / HORDE.health * 100}%`; $('lifenum').textContent = v; $('life').dataset.how = v <= 25 ? 'low' : v <= 50 ? 'mid' : 'good'; $('life').setAttribute('aria-label', `Health: ${v} of ${HORDE.health}`); });
    set('toys', toys.join(',') + Controls.kind, () => { const n = toys.length; $('toys').hidden = !n; $('toyn').textContent = `×${n}`; $('toykey').textContent = Controls.kind === 'pad' ? 'RB' : 'E'; $('ttoy').hidden = !n; $('ttoyn').textContent = n; });
    const keys = Object.keys(power); set('powers', keys.join(','), () => { $('powers').replaceChildren(...keys.map(k => { const d = document.createElement('div'); d.className = 'pw'; d.id = 'pw-' + k; d.style.setProperty('--c', Goods.KIND[k].hex); d.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg><span>${POWER[k].name}</span><i><b></b></i>`; return d; })); });
    for (const k of keys) { const e = $('pw-' + k); if (e) { e.querySelector('b').style.width = `${clamp(power[k] / HORDE.powerLasts[k]) * 100}%`; e.classList.toggle('late', power[k] < 3); } }
  }
  function finish(win) {
    Slobber.clear();
    const c = Math.floor(Game.clock), time = `${Math.floor(c / 60)}:${String(c % 60).padStart(2, '0')}`, key = `${Game.mine('best')}-${Game.rank}`, was = Game.saved[key], fast = win && !Game.robot && (!was || Game.clock < was), name = Game.rankName, boss = Pack.marley, to = Math.ceil(left); if (fast) Game.keep(key, Game.clock);
    const line = win ? `You sent ${stats.shooed} ${stats.shooed === 1 ? T.one : T.many} home and wore ${T.boss.name} out. ${T.She} only wanted to play.` : boss ? `${T.boss.name} got you. ${T.She} could take ${Math.ceil(boss.hp)} more ${Math.ceil(boss.hp) === 1 ? 'paintball' : 'paintballs'}.` : `The ${T.many} got you with ${Math.floor(to / 60)}:${String(to % 60).padStart(2, '0')} to go.`;
    Game.won = win; Game.state = 'end'; Controls.live = false; Controls.letGo(); Game.flash(); Paint.clear(); Pits.end(); Goods.end(); Poop.end(); Spray.end(); mired = 0; mire = null; you.rooted = false; $('stuck').hidden = $('safe').hidden = true; shown.stuck = shown.safe = false; document.body.classList.remove('ghost'); Game.alone(win); Pack.stage(win, Game.stage, Here.STAGE.yaw, !win && !!boss); phase = 'end';
    Screen.mode('end'); Screen.$('game').style.setProperty('--you', you.guy.paint); Screen.ending(win, line, [['Time', time], [T.sent, String(stats.shooed)], ['Bites', String(stats.bites)], ['Toys thrown', String(stats.toys)]], fast ? (was ? `Your fastest win ${onRank(name)}!` : '') : '', { word: win ? T.good : T.pile });
    Sound.mood = win ? 'title' : 'off'; win ? Sound.play.win() : Sound.play.lose(); Game.log?.('end', win, time); setTimeout(() => { if (Game.state === 'end') Screen.$('again').focus({ preventScroll: true }); }, 60);
  }
  function after(dt) { Pack.tick(dt, you, false); Shades.set(Pack.shades()); }
  return { build, begin, over, step, idle, after, use, spray, fired, splash, finish, POWER, get cans() { return cans; }, set cans(v) { cans = v; }, get calm() { return phase === 'peace' || phase === 'won'; }, get built() { return Pack.has('dogs'); }, has: c => Pack.has(c), get cast() { return cast; }, get words() { return T; }, get on() { return on; }, get phase() { return phase; }, get hp() { return hp; }, set hp(v) { hp = v; }, get left() { return left; }, set left(v) { left = v; }, get toys() { return toys; }, get power() { return power; }, get stats() { return stats; }, get stuck() { return mire ? mired : 0; },
    get known() { return Pack.known; }, get targets() { return Pack.targets; }, get pings() { return [...Goods.pings(), ...Pack.list.filter(a => a.boss && a.k > 1.5).map(a => ({ x: a.body.x, z: a.body.z, t: 3, hex: '#FF7A3D', mark: a.called[0] }))]; },
    get danger() { if (!on || Game.state !== 'play') return 0; if (phase === 'boss') return 1; const b = you.body; return clamp(Pack.out.filter(d => d.state !== 'off' && Math.hypot(d.body.x - b.x, d.body.z - b.z) < 9).length / 3); } };
})();
