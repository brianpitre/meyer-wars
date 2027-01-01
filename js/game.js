const Game = (() => {
  const V = V3(), wait = () => new Promise(r => setTimeout(r, 0)), G = { state: 'load', fighters: [], hidden: [], foesOf, mayShoot, time: 0, clock: 0, robot: false };
  let pill = 'jungle';
  let R, S, cam, you, pickd = 0, level = LEVELS[SETTINGS.difficulty] ? SETTINGS.difficulty : 'hard', last = 0, slow = 1, slowFor = 0, shake = 0, felt = 0, hushed = false, zoom = 0, bobAt = 0, pings = [], attacker = null, attackAt = -9, overAt = 0, mapIn = 0, humIn = 0, turning = [0, 0], stageAt = 0, kickUp = 0, sinceShot = 9, shotsNow = 0, won = false, saved = {}, zapT = 0, zapAt = null, zapHit = 0, zapped = [];
  const Q = { px: 1, at: 0, best: 0, sum: 0, n: 0, good: 0, skip: 90 }, cheap = matchMedia('(pointer: coarse)').matches && !/[#&]best/.test(location.hash) || /[#&]light/.test(location.hash);
  const keep = (k, v) => { saved[k] = v; try { localStorage.setItem('meyer-wars', JSON.stringify(saved)); } catch {} };
  try { saved = JSON.parse(localStorage.getItem('meyer-wars') || localStorage.getItem('jungle-splat') || '{}') || {}; } catch { saved = {}; }
  async function start() {
    const first = pill = World.PLAY[saved.map] ? saved.map : Object.keys(World.PLAY)[0]; Screen.mode('load'); Screen.growing(World.PLAY[first]); await wait();
    try { await Promise.race([Promise.all([document.fonts.load('40px Bungee'), document.fonts.load('600 20px "Barlow Semi Condensed"'), document.fonts.load('30px "Patrick Hand"')]), new Promise(r => setTimeout(r, 2500))]); } catch {}
    R = new THREE.WebGLRenderer({ canvas: Screen.$('stage'), antialias: true, powerPreference: 'high-performance', stencil: false }); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.autoClear = false; R.info.autoReset = false; if (!R.capabilities.isWebGL2) throw new Error('This browser is too old for this game.');
    R.debug.onShaderError = (gl, p, v, f) => console.error('SHADER', gl.getShaderInfoLog(v), gl.getShaderInfoLog(f), gl.getProgramInfoLog(p)); Screen.$('stage').addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
    Look.make.cheap = cheap; Look.U.splats.value = Paintbox.splats(); Look.blankMirror(); S = new THREE.Scene(); S.matrixAutoUpdate = false; cam = G.cam = new THREE.PerspectiveCamera(62, 1, .06, 190); cam.rotation.order = 'YXZ'; cam.layers.enable(1); cam.layers.enable(2);
    await World.go(World.PLAY[first].map, { R, S, cheap, step: f => Screen.load(.03 + f * .73) }); await wait(); for (let i = 0; i < GUYS.length; i++) { const f = new Fighter(GUYS[i], i); G.fighters.push(f); S.add(f.person.group); Screen.load(.78 + i * .05); await wait(); }
    Paint.start(S); for (const id of Object.keys(GUNS)) if (id !== 'rookie') G.hidden.push(prize(id)); Camp.build(S); Storm.build(S); Gifts.build(S); MedKits.build(S); Storm.newDay(); Screen.load(.94); await wait(); if (World.PLAY[first].mystery) await Mystery.build(S, f => Screen.load(.94 + f * .05)); else if (World.PLAY[first].horde) await Horde.build(S, f => Screen.load(.94 + f * .05), World.PLAY[first].cast);
    pickd = clamp(saved.guy | 0, 0, 2); rank(RANKS.includes(saved.level) ? saved.level : SETTINGS.difficulty); if (inRange(saved.hits)) goal = saved.hits; Controls.sense = saved.sense || 1; Controls.shakes = saved.rumble !== false; for (const k in Controls.flips) Controls.flips[k] = saved.flip?.[k] === true; if (saved.sound === false) Sound.set(false); Screen.muteLook(Sound.on);
    Controls.start(Screen.$('area'), { type: e => Together.key(e), menu: e => Notebook.key(e), notes: page => G.state === 'title' ? (Screen.open ? Screen.leave() : help()) : Mystery.book(false, page), pause: () => Notebook.showing ? Notebook.back() : G.state === 'pause' ? resume() : ['play', 'count'].includes(G.state) ? pause() : Together.open ? Screen.leave() : padPress(), swap: k => G.state === 'title' ? Together.front() : swap(k), use: trade, spray: () => { if (Horde.on && !you.flies) Horde.spray(); }, gift: () => Gifts.press(), press: padPress, back: padBack, steer: padSteer, turn: padTurn, lost: padLost, kind: () => { if (G.state === 'title') show(); }, choose: () => { if (Notebook.showing) Notebook.press(); else if (G.state === 'title' && !Screen.open) nextHits(); } });
    Screen.front(GUYS, LEVELS, World.PLAY, { pick: i => choose(i, true), level: k => { if (G.state !== 'title' || k === ranked()) return; if (Net.guest) return Together.who(); const dark = World.night; rank(k); keep('level', k); Sound.start(); Sound.play.click(); if (dark !== World.night) flash(); show(); }, map: k => { Sound.start(); goTo(k); }, hits: pickHits, play: () => begin(), again: () => begin(), home: () => { Sound.play.click(); toTitle(); }, how: help, mute, full, pause, use: trade, pair: () => Together.front() }); Screen.$('note').onclick = () => Mystery.book();
    for (const t of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, e => { if (t !== 'pointerdown' || e.pointerType === 'mouse') Sound.start(); }, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => Sound.hush(document.hidden)); addEventListener('pagehide', () => Sound.hush(true));
    Screen.$('stage').addEventListener('click', () => {}); addEventListener('resize', size); Screen.$('area').addEventListener('click', e => { if (G.state === 'title') { const i = guyAt(e.clientX, e.clientY); if (i >= 0) choose(i, true); } }); Screen.$('area').addEventListener('mousemove', e => { if (G.state === 'title') Screen.$('area').style.cursor = guyAt(e.clientX, e.clientY) >= 0 ? 'pointer' : ''; else if (Screen.$('area').style.cursor) Screen.$('area').style.cursor = ''; });
    ease(saved.ease | 0); warm(); Screen.load(1); await wait(); toTitle(true); last = performance.now(); requestAnimationFrame(frame);
  }
  async function goTo(key) {
    const to = World.PLAY[key], same = to.map === Here.key; if (G.state !== 'title' || key === pill) return; if (Net.guest && !Net.lead) return Together.who(); if (Net.host && !Net.shared(key)) return Together.notYet(); Sound.play.click(); pill = key; if (!Net.guest) keep('map', key); const need = to.mystery ? !Mystery.built : to.horde ? !Horde.has(to.cast) : false; if (same && !need) return show(); G.state = 'load'; Storm.over(); Paint.clear(); Camp.show(false); Camp.lately.length = 0; for (const h of G.hidden) put(h, null); for (const f of G.fighters) f.person.group.visible = false;
    const folks = need; if (!World.kept[to.map] || folks) { Screen.mode('load'); Screen.growing(World.kept[to.map] ? { ...to, growing: to.horde ? to.calling : 'Inviting the neighbors' } : to); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); } else Screen.$('stage').setAttribute('aria-label', to.label);
    try { if (!same) await World.go(to.map, { R, S, cheap, step: f => Screen.load(folks ? f * .9 : f) }); if (folks) await (to.horde ? Horde : Mystery).build(S, f => Screen.load(same ? f : .9 + f * .1), to.cast); } catch (e) { console.error(e); trouble('That map would not open. Reload the page to try again.'); return; }
    Storm.newDay(); R.compile(S, cam); Q.sum = Q.n = 0; Q.skip = 90; toTitle(); last = performance.now(); Screen.$('maps').querySelector('[aria-checked=true]')?.focus({ preventScroll: true });
  }
  const RANKS = ['easy', 'medium', 'hard', 'expert'], ranked = () => World.night ? 'expert' : level, lvOf = k => World.night ? { ...LEVELS[k], see: Math.min(LEVELS[k].see, Here.NIGHT.see), hear: LEVELS[k].see } : LEVELS[k];
  function rank(k) { const dark = k === 'expert'; level = dark ? 'hard' : LEVELS[k] ? k : 'medium'; if (dark !== World.night) { World.dusk(dark); Storm.newDay(); } document.body.classList.toggle('night', dark); }
  let goal = SETTINGS.hitsToLose; const inRange = n => SETTINGS.hitChoices.includes(n);
  function pickHits(n) { if (G.state !== 'title') return false; if (Net.guest) { Together.who(); return false; } if (!inRange(n) || n === goal) return true; goal = n; keep('hits', n); Sound.start(); Sound.play.click(); show(); return true; }
  function nextHits() { const all = SETTINGS.hitChoices, to = World.PLAY[pill]; if (!to.horde && !to.mystery) pickHits(all[(all.indexOf(goal) + 1) % all.length]); }
  function nightLights() {
    const out = [], t = G.time; if (Camp.on) { const c = Camp.grill; out.push({ x: c.x, y: c.y + .22, z: c.z, r: 5.5, col: [3.4, 1.30, .36], k: .90 + .06 * Math.sin(t * 6.1) + .04 * Math.sin(t * 13.7 + 1.3) }); }
    if (G.state === 'title' || G.state === 'end' && !brig) { const [x, z] = stage(0, 3.3), y = Here.STAGE.y ?? Here.ground(Here.STAGE.x, Here.STAGE.z); out.push({ x, y: y + 2.5, z, r: 11, col: [7.5, 6.2, 4.6] }); }
    const beam = Pack.marley?.beam; if (beam) out.push(beam); out.push(...Gifts.lights()); return out;
  }
  const show = () => { Screen.picked(pickd, GUYS, ranked(), pill); if (Net.host) Net.lobby(); Together.look(); }, mine = (word, key = pill) => key === 'jungle' ? word : `${word}-${key}`;
  function warm() { Hands.dress(GUYS[0]); for (const id of Object.keys(GUNS)) { Hands.hold(id); Hands.update(.016, cam, { zoom: 0, run: 0, walked: 0, speed: 0, lookX: 0, lookY: 0, kick: 0, air: 0, fall: 0, swapping: 0, time: 0, sinceShot: 1, shots: 0 }); R.render(Hands.scene, Hands.cam); } R.compile(S, cam); Slobber.warm(R); Gifts.warm(R); for (const f of G.fighters) f.person.ready(R, ['calm', 'calm shut', 'focus', 'focus shut', 'joy', 'ouch', 'worry']); Camp.person.ready(R, ['hum', 'hum shut', 'calm', 'calm shut', 'grin', 'worry', 'ouch', 'focus']); }
  function size() { const w = innerWidth, h = innerHeight; if (!w || !h) return; R.setPixelRatio(Math.min(devicePixelRatio || 1, cheap ? 1.5 : 2) * Q.px); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); Screen.measure(); }
  const EASE = [[1, 1], [.86, 1], [.74, .8], [.62, .66], [.5, .52]];
  function ease(i) { Q.at = clamp(i, 0, EASE.length - 1); [Q.px, Look.U.thin.value] = EASE[Q.at]; Q.good = 0; keep('ease', Q.at); size(); }
  function pace(ms) {
    if (ms > 200 || Q.skip-- > 0) return; Q.sum += ms; if (++Q.n < 45) return; const a = Q.sum / Q.n; Q.sum = Q.n = 0;
    if (a > 21) { if (Q.rose && Q.at < Q.best + 1) Q.best = Q.at + 1; if (Q.at < EASE.length - 1) ease(Q.at + (a > 32 ? 2 : 1)); Q.good = 0; } else if (a < 17.6 && Q.at > Q.best && ++Q.good > 12) { Q.rose = true; ease(Q.at - 1); }
  }
  const stage = (side, near) => { const { x, z, yaw } = Here.STAGE, s = Math.sin(yaw), c = Math.cos(yaw); return [x + side * c + near * s, z - side * s + near * c]; };
  const beside = i => (i - 1) * lens().apart, ahead = i => i === 1 ? .25 : 0;
  const boards = (x, z) => Here.STAGE.y ?? Here.ground(x, z);
  function stand(f, side, near) { const [x, z] = stage(side, near); f.near = near; f.body.put(x, boards(x, z), z); f.yaw = Here.STAGE.yaw; }
  function lineUp() { Gifts.over(); G.fighters.forEach((f, i) => { stand(f, beside(i), ahead(i)); f.pitch = 0; f.person.group.visible = true; f.gone = false; f.aim = 0; f.wear = 0; f.brain = null; }); }
  function toTitle(first) { Mystery.over(); Horde.over(); MedKits.over(); spy = null; Screen.watching(null); G.state = 'title'; G.soft = false; won = brig = false; Passengers.begin(); Storm.over(); Camp.settle(); zapped = []; for (const f of G.fighters) f.fresh(); lineUp(); Paint.clear(); for (const h of G.hidden) put(h, null); Controls.live = false; Controls.letGo(); Screen.mode('title'); show(); choose(pickd, false); Sound.mood = 'title'; stageCam(0); if (!first) flash(); if (!Screen.open) Screen.$('play').focus({ preventScroll: true }); }
  function choose(i, loud) {
    if (Net.guest && !Net.lead && i !== pickd) { if (loud) Net.pick(i); return; }
    pickd = i; if (!Net.guest) keep('guy', i); show(); G.fighters.forEach((f, k) => { f.mood = 'calm'; f.cheerFor = k === i && loud ? 1.5 : 0; });
    if (loud) {
      const f = G.fighters[i], b = f.body, y = b.y; Sound.play.pick(); { const [x, z] = stage(beside(i) + (Math.random() - .5) * .4, f.near + .30); Paint.splat(x, boards(x, z), z, 0, 1, 0, f.color, .7 + Math.random() * .3); } const c = cam.position;
      for (let k = 0; k < 16; k++) { const a = k * 2.4 + Math.random(), r = .08 + .17 * Math.sqrt(k) * (.8 + Math.random() * .5); { const [x, z] = stage(beside(i) + Math.cos(a) * r, f.near); V.set(x, y + 1.42 + Math.sin(a) * r * .75, z).sub(c).normalize(); } const h = Touch.ray(c.x, c.y, c.z, V.x, V.y, V.z, 40); if (!h) continue; const x = c.x + V.x * h.t, Y = c.y + V.y * h.t, z = c.z + V.z * h.t; Paint.splat(x, Y, z, h.nx, h.ny, h.nz, f.color, (k < 5 ? .42 : .16) + Math.random() * .22); if (k < 3) Paint.burst(x, Y, z, h.nx, h.ny, h.nz, f.color, 16, 4.2, .035); }
    }
  }
  function lens() {
    const H = innerHeight, a = innerWidth / H, w = smooth(.78, 1.2, a), low = H < 480, tag = ((Screen.room || H - 210) - (low ? 46 : 54)) / H, foot = tag - .012, logo = (74 + clamp(Math.min(.125 * H, .13 * innerWidth), 46, 124) * 1.45) / H, tall = Math.max(lerp(1.9 / Math.max(.2, foot - logo), 2.15, w), 2.44 / a), name = Math.min(low ? .70 : .775, tag);
    return { fov: lerp(46, 33, w), tall, foot: lerp(foot, (low ? 1.175 : 1.115) - ((low ? .70 : .775) - name) * .5, w), name: lerp(tag, name, w), apart: clamp(tall * a / 2 - .50, .72, 1.30) };
  }
  function stageCam(dt) {
    stageAt += dt; const l = lens(), far = l.tall / 2 / Math.tan(l.fov * Math.PI / 360), d = Math.min(far, Here.STAGE.room || far), a = Math.sin(stageAt * .16) * .085, h = (l.foot - .5) * l.tall, y0 = boards(Here.STAGE.x, Here.STAGE.z), [cx, cz] = stage(Math.sin(a) * d, .1 + Math.cos(a) * d), [tx, tz] = stage(0, .1); cam.up.set(0, 1, 0); cam.fov = d < far ? Math.atan(l.tall / 2 / (d - .7)) * 360 / Math.PI : l.fov; cam.position.set(cx, Math.max(y0 + h + .06, boards(cx, cz) + .45) + Math.sin(stageAt * .11) * .05, cz); V.set(tx, y0 + h, tz); cam.lookAt(V); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    if (G.state === 'title') Screen.nameAt(G.fighters.map(f => [project(f.body.x, f.body.y + .6, f.body.z)[0], l.name * innerHeight]));
  }
  const project = (x, y, z) => { V.set(x, y, z).project(cam); return [(V.x * .5 + .5) * innerWidth, (.5 - V.y * .5) * innerHeight]; };
  function guyAt(x, y) { let best = -1, bd = 1e9; G.fighters.forEach((f, i) => { const a = project(f.body.x, f.body.y + 1.8, f.body.z), b = project(f.body.x, f.body.y, f.body.z), w = (b[1] - a[1]) * .24; if (y > a[1] - 10 && y < b[1] + 6 && Math.abs(x - a[0]) < w && Math.abs(x - a[0]) < bd) { bd = Math.abs(x - a[0]); best = i; } }); return best; }
  function prize(id) {
    const gun = Guns.make(id, '#FFD23F'), o = new THREE.Group(), turn = new THREE.Group(), m = Look.halo(), glow = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); turn.add(gun.object); gun.object.position.z = -gun.muzzle.z * .28; turn.scale.setScalar(1.6); o.add(turn, glow); glow.frustumCulled = false; glow.renderOrder = 5; m.uniforms.color.value.set(1, .86, .42); o.visible = false; S.add(o); return { id, gun, o, turn, m, gone: true, back: 0, x: 0, y: 0, z: 0, spot: -1, claimed: null };
  }
  function put(h, spot) { h.claimed = null; if (spot === null) { h.gone = true; h.o.visible = false; h.spot = -1; h.back = 1e9; return; } const [, x, y, z] = Here.SPOTS[spot]; h.spot = spot; h.x = x; h.z = z; h.y = Walk.floor(x, z, (y ?? Here.ground(x, z)) + .4, .2); h.gone = false; h.o.visible = true; h.m.uniforms.at.value.set(x, h.y + .86, z); }
  const freeSpots = far => shuffle(Here.SPOTS.map((_, i) => i)).filter(i => { const [, x, , z] = Here.SPOTS[i]; return !G.hidden.some(h => h.spot === i) && !(Horde.on && Goods.holds(i)) && G.fighters.every(f => f.gone || Math.hypot(f.body.x - x, f.body.z - z) > far); });
  function hideGuns() { for (const h of G.hidden) put(h, null); for (const h of shuffle(G.hidden).slice(0, SETTINGS.hiddenGuns)) { const s = freeSpots(9)[0]; if (s !== undefined) put(h, s); } }
  function prizes(dt) {
    let near = null, nd = 1e9; const t = G.time;
    for (const h of G.hidden) {
      if (h.gone) { if (!Net.guest && (h.back -= dt) < 0 && G.state === 'play') { const s = freeSpots(14)[0]; if (s !== undefined) { put(h, s); if (Net.host) Net.put(h); } else h.back = 2; } continue; }
      const d = Math.hypot(h.x - cam.position.x, h.z - cam.position.z); h.o.visible = d < 55; if (h.o.visible) { h.turn.position.set(h.x, h.y + .82 + Math.sin(t * 1.8 + h.spot) * .06, h.z); h.turn.rotation.y = t * 1.1 + h.spot; h.gun.tick(dt); h.m.uniforms.power.value = .95 + .22 * Math.sin(t * 2.6 + h.spot); h.m.uniforms.size.value = 1.25; if (d < 26 && Math.random() < dt * 14) { const a = Math.random() * TAU, r = .2 + Math.random() * .4; Paint.speck(h.x + Math.cos(a) * r, h.y + .35 + Math.random() * .6, h.z + Math.sin(a) * r, 0, .35 + Math.random() * .3, 0, [2, 1.75, .8], .035 + Math.random() * .04, 1.4, 0, { g: 0, d: .3, a: 1 }); } if (d < nd) { nd = d; near = h; } }
      if (!Net.guest) for (const f of G.fighters) if (!f.out && !f.gone && !f.down && !h.gone && Math.hypot(h.x - f.body.x, h.z - f.body.z) < 1.15 && Math.abs(h.y - f.body.y) < 1.5) { if (f !== you && !f.net || G.robot || !f.special || f.paint <= 0 || f.special === h.id) take(f, h); }
    }
    let give = null; if (you && !G.robot && you.special && you.paint > 0) for (const h of G.hidden) if (!h.gone && h.id !== you.special && Math.hypot(h.x - you.body.x, h.z - you.body.z) < 1.5 && Math.abs(h.y - you.body.y) < 1.5) give = h; G.offered = give; Screen.offer(watchOffer() || (give ? 'trade for the ' + GUNS[give.id].name : ''), Controls.kind);
    if (near && nd < 13 && (humIn -= dt) < 0) { humIn = 2.2; Sound.play.hum(near.x, near.z); }
  }
  function take(f, h, told) { if (Net.guest && !told) return Net.want(h); put(h, null); h.back = SETTINGS.gunsComeBack; f.take(h.id); f.gave = G.time; if (Net.host) Net.took(f, h); if (f === you) { Hands.hold(f.held); Sound.play.take(); Screen.say([[GUNS[h.id].name + '! ', '#FFD23F'], GUNS[h.id].says], 2.6); } else Sound.play.take(f.body.x, f.body.z); G.log?.('gun', f.name, h.id); }
  function trade() { if (Mystery.on) return Mystery.use(); if (watchOffer()) return watchNext(); if (G.state === 'play' && G.offered) take(you, G.offered); else if (Horde.on && !you.flies) Horde.use(); }
  function swap(which) { if (G.state !== 'play' || you.out || Mystery.on) return; if (which === 'rookie' ? you.held === 'rookie' : which === 'special' ? you.held !== 'rookie' : false) return; if (you.swap()) { Hands.hold(you.held); Sound.play.swap(); } }
  function begin(again = false) {
    if (Net.on && !(Net.host && Net.ready)) { if (Net.guest) Together.who(); return; }
    if (again !== true) { Sound.start(); Sound.play.click(); } flash(); Screen.scene(false); Screen.closeCard(); Paint.clear(); const others = G.fighters.filter((_, i) => i !== pickd); you = G.you = G.fighters[pickd]; for (const f of G.fighters) f.fresh(); won = false; Storm.over(); zapped = [];
    if (!World.PLAY[pill].horde) Horde.over(); brig = false; Passengers.begin();
    if (World.PLAY[pill].mystery) { for (const f of others) f.gone = true; for (const h of G.hidden) put(h, null); Gifts.over(); MedKits.over(); ready('play'); return Mystery.begin(again === true); } Mystery.over();
    if (World.PLAY[pill].horde) {
      const team = Net.host ? Net.who.map(i => G.fighters[i]) : null; for (const f of others) if (team && team.includes(f)) f.net = true; else away(f); MedKits.over();
      Horde.begin(p => { if (SETTINGS.camper) keep(mine('camp'), Camp.move(R, [p], saved[mine('camp')] ?? -1)); else if (Camp.on) Camp.show(false); }, World.PLAY[pill].cast, team); hideGuns(); Gifts.begin(team ? team.length : 1); ready('count'); G.count = 3.6; G.said = 4; Screen.gun(you); if (team) Net.go(layout({ items: Goods.all(), piles: Poop.all() })); return;
    }
    let best = null, score = -1; for (let k = 0; k < 40; k++) { const [a, b, c] = shuffle(Here.STARTS), d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], ((p[2] || 0) - (q[2] || 0)) * 3), s = Math.min(d(a, b), d(a, c), d(b, c) * 1.2) + Math.random() * 12; if (s > score) { score = s; best = [a, b, c]; } }
    if (SETTINGS.camper) keep(mine('camp'), Camp.move(R, best.map(([x, z]) => ({ x, z })), saved[mine('camp')] ?? -1)); else if (Camp.on) Camp.show(false);
    [you, ...others].forEach((f, i) => { const [x, z, y, yaw] = best[i], p = Paths.spot(Paths.near(x, y ?? Here.ground(x, z), z)); f.home = p; f.body.put(p.x, p.y, p.z); f.yaw = yaw ?? Math.atan2(Here.MIDDLE[0] - p.x, Here.MIDDLE[1] - p.z); f.pitch = 0; f.brain = f === you ? (G.robot ? new Brain(f, G, lvOf(LEVELS[G.robot] ? G.robot : 'medium')) : null) : new Brain(f, G, lvOf(level)); });
    if (Net.host) for (const i of Net.mates) { const f = G.fighters[i]; f.net = true; f.brain = null; }
    hideGuns(); Gifts.begin(); MedKits.begin(); ready('count'); G.count = 3.6; G.said = 4; Screen.score(G.fighters, you); Screen.gun(you); welcome();
    if (Net.host) Net.go(layout());
  }
  const layout = more => ({ at: G.fighters.map(f => f.gone ? null : [f.home.x, f.home.y, f.home.z, f.yaw]), camp: Camp.on ? Camp.here : -1, guns: G.hidden.filter(h => !h.gone).map(h => [h.id, h.spot]), hits: goal, kits: MedKits.all(), ...(Passengers.on ? { aboard: Passengers.clocks() } : {}), ...more });
  function away(f) { f.gone = true; f.person.group.visible = false; Look.U.who.value[f.slot].w = 0; Look.U.push.value[f.slot].w = 0; }
  function netBegin(d) {
    Sound.start(); flash(); Screen.scene(false); Screen.closeCard(); Paint.clear(); you = G.you = G.fighters[pickd]; for (const f of G.fighters) f.fresh(); won = false; G.winner = null; Storm.over(); zapped = []; brig = false; if (inRange(d.hits)) goal = d.hits; Passengers.begin(d.aboard || {}); Mystery.over(); const to = World.PLAY[pill], camp = () => { if (d.camp >= 0) Camp.go(d.camp, R); else if (Camp.on) Camp.show(false); };
    if (to.horde) { const team = Net.who.map(i => G.fighters[i]); for (const f of G.fighters) if (!team.includes(f)) away(f); else f.net = f !== you; Horde.begin(camp, to.cast, team, d); }
    else { Horde.over(); camp(); G.fighters.forEach((f, i) => { const [x, y, z, yaw] = d.at[i]; f.home = { x, y, z }; f.body.put(x, y, z); f.yaw = yaw; f.pitch = 0; f.brain = null; f.net = f !== you; }); }
    for (const h of G.hidden) put(h, null); for (const [id, spot] of d.guns) { const h = G.hidden.find(h => h.id === id); if (h) put(h, spot); } if (to.horde) MedKits.over(); else MedKits.begin(d.kits || []);
    Gifts.begin(Net.who.length, true); ready('count'); G.count = 3.6; G.said = 4; Screen.score(G.fighters, you); Screen.gun(you); welcome();
  }
  function netLost(why, met) { if (['count', 'play', 'over', 'pause', 'end'].includes(G.state)) { if (G.state === 'pause' || G.soft) resume(); toTitle(); } for (const f of G.fighters) f.net = false; if (G.state === 'title') show(); if (why) Together.lost(why, met); }
  function netLeft(i) {
    const f = G.fighters[i]; if (!['count', 'play', 'over'].includes(G.state)) return; if (Horde.on) return Horde.without(f); if (Net.host) { f.net = false; if (!f.out) f.brain = new Brain(f, G, lvOf(level)); }
    if (G.state !== 'over') Screen.say([colored(f), f.out ? ' left the match.' : ' left. The computer plays for him now.'], 3.4);
  }
  function ready(state) {
    spy = null; Screen.watching(null); you.person.group.visible = false; Hands.dress(you.guy); Hands.hold('rookie'); G.state = state; G.clock = 0; pings = []; attacker = null; slow = 1; slowFor = 0; shake = 0; zoom = 0; kickUp = 0; bobAt = 0; Q.sum = Q.n = 0; Q.skip = 45; Screen.mode('play'); Screen.offer('', ''); Sound.mood = 'match'; Controls.live = true; Controls.grab(); document.activeElement?.blur?.();
  }
  function foesOf(f) { if (Mystery.on) return f === you ? Mystery.strays : []; if (Horde.on) return f === you ? Horde.targets : []; return G.fighters.filter(o => o !== f && !o.out && !o.gone && (SETTINGS.freeForAll || Net.on || f === you || o === you)); }
  function mayShoot(b) { if (b.lv.team || b.me === you) return true; if (attacker && attacker !== b && G.clock - attackAt < 3.5) return false; attacker = b; attackAt = G.clock; return true; }
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * .82;
  function shoot(f) {
    const g = f.stats, mine = f === you && !G.robot, e = f.see(), n = f.look, b = f.body, at = V3(), dir = V3(); if (f.wait > 0) return; if (f === you && Horde.on && f.held === 'rookie' && !Horde.fired()) { f.wait = .28; Sound.play.dry(); return; } f.wait = g.gap * (f.endless ? .62 : 1); f.kick = 1; f.lastShot = 0; f.shots++; f.gun.sinceShot = 0; f.gun.shots = (f.gun.shots || 0) + 1; if (f.held !== 'rookie' && !f.endless) f.paint--;
    const side = V3(-Math.cos(f.yaw), 0, Math.sin(f.yaw)), up = V3().crossVectors(side, n), wild = g.spread * (f === you ? (1 + clamp(b.speed / 7) * .7 + (b.on ? 0 : 1.2)) * lerp(1, .5, zoom) : 1) * Math.PI / 180; if (f === you) at.copy(Hands.muzzle); else { f.person.gunM.elements; at.copy(f.person.muzzle); }
    if (f === you) { const t = aimHelp(); if (t) n.lerp(t, .75).normalize(); } for (let i = 0; i < g.balls; i++) { dir.copy(n).addScaledVector(side, gauss() * wild).addScaledVector(up, gauss() * wild).normalize(); const ball = Paint.shoot({ x: e.x, y: e.y, z: e.z, dx: dir.x, dy: dir.y, dz: dir.z, speed: g.speed * (g.balls > 1 ? .9 + Math.random() * .2 : 1), by: f, gun: f.held, color: f.color, size: g.size, from: at }); ball.shot = f.shots; if (Net.on) Net.shot(f, ball, !i); }
    for (let i = 0; i < 4; i++) Paint.speck(at.x, at.y, at.z, n.x * 2 + (Math.random() - .5), n.y * 2 + Math.random() * .6, n.z * 2 + (Math.random() - .5), i ? [1.5, 1.55, 1.5] : f.color, .05 + Math.random() * .05, .18 + Math.random() * .14, 0, { g: 0, d: 5, a: .20, bigger: 1.6 });
    if (f === you) { Sound.play.gun(f.held); kickUp += g.kick * .011; sinceShot = 0; shotsNow++; } else { Sound.play.gun(f.held, b.x, b.z); if (!f.unseen) pings.push({ x: b.x, y: b.y, z: b.z, t: 3, hex: f.guy.paint, who: f }); pings = pings.filter(p => p.who !== f || p.t === 3); }
    const loud = { harpy: 60, coconut: 48, piranha: 52 }[f.held] || 42; for (const o of G.fighters) if (o.brain && o !== f && !o.out && foesOf(o).includes(f) && Math.hypot(o.body.x - b.x, o.body.z - b.z) < loud * ((o.brain.lv.hear ?? o.brain.lv.see) / 42)) o.brain.hear(b.x, b.y, b.z, f);
    if (f.held !== 'rookie' && f.paint <= 0) { f.special = null; f.draw('rookie'); f.wait = .5; if (f === you) { Hands.hold('rookie'); Screen.say(['Out of paint! Back to the Rookie.'], 1.8); } } if (f === you) Screen.gun(f);
  }
  function netShot(f, d) {
    const g = GUNS[d.gun]; if (!g) return; if (f.held !== d.gun) f.draw(d.gun); const v = Math.hypot(d.vx, d.vy, d.vz) || 1, b = f.body, at = f.person.muzzle;
    Paint.shoot({ x: d.x, y: d.y, z: d.z, dx: d.vx / v, dy: d.vy / v, dz: d.vz / v, speed: v, by: f, gun: d.gun, color: f.color, size: g.size, from: at }).ghost = true; if (!d.first) return;
    f.kick = 1; f.lastShot = 0; f.shots++; f.gun.sinceShot = 0; for (let i = 0; i < 4; i++) Paint.speck(at.x, at.y, at.z, d.vx / v * 2 + (Math.random() - .5), d.vy / v * 2 + Math.random() * .6, d.vz / v * 2 + (Math.random() - .5), i ? [1.5, 1.55, 1.5] : f.color, .05 + Math.random() * .05, .18 + Math.random() * .14, 0, { g: 0, d: 5, a: .20, bigger: 1.6 });
    Sound.play.gun(f.held, b.x, b.z); if (!f.unseen) pings.push({ x: b.x, y: b.y, z: b.z, t: 3, hex: f.guy.paint, who: f }); pings = pings.filter(p => p.who !== f || p.t === 3);
    const loud = { harpy: 60, coconut: 48, piranha: 52 }[f.held] || 42; for (const o of G.fighters) if (o.brain && o !== f && !o.out && foesOf(o).includes(f) && Math.hypot(o.body.x - b.x, o.body.z - b.z) < loud * ((o.brain.lv.hear ?? o.brain.lv.see) / 42)) o.brain.hear(b.x, b.y, b.z, f);
  }
  const help1 = V3(), help2 = V3(); function aimHelp(wide = 2.3) {
    if (Controls.kind === 'keys' || G.robot) return null; const e = you.see(), n = help2.copy(you.look); let best = null, bd = wide * Math.PI / 180; for (const f of foesOf(you)) { if (f.unseen || f.warp > 0) continue; const m = f.middle(help1), d = m.distanceTo(e), t = d / you.stats.speed; m.x += f.body.vx * t; m.z += f.body.vz * t; m.y += .5 * Paint.GRAVITY * (you.held === 'harpy' ? .35 : 1) * t * t; m.sub(e).normalize(); const a = m.angleTo(n); if (a < bd + .25 / d && Touch.clear(e, f.middle(V))) { bd = a; best = m.clone(); } } return best;
  }
  const SIZE = { rookie: .25, howler: .20, piranha: .17, harpy: .28, coconut: 1.35 };
  const on = {
    land(b, x, y, z, nx, ny, nz, kind, d) {
      const big = b.gun === 'coconut', r = SIZE[b.gun] * (.82 + Math.random() * .4); Paint.splat(x, y, z, nx, ny, nz, b.color, r); const far = Math.hypot(x - cam.position.x, z - cam.position.z); if (far < 45) Paint.burst(x, y, z, nx, ny, nz, b.color, big ? 60 : 9, big ? 6.5 : 2.6, big ? .05 : .02); Sound.play.splat(x, z, big ? 2.4 : 1);
      if (big) { for (let i = 0; i < 22; i++) { V.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1).normalize(); if (V.x * nx + V.y * ny + V.z * nz < .05) V.multiplyScalar(-1); const h = Touch.ray(x + nx * .12, y + ny * .12, z + nz * .12, V.x, V.y, V.z, 3.6); if (h) { const q = h.t; Paint.splat(x + nx * .12 + V.x * q, y + ny * .12 + V.y * q, z + nz * .12 + V.z * q, h.nx, h.ny, h.nz, b.color, .14 + Math.random() * .36); } } splash(b, x + nx * .2, y + ny * .2 + .1, z + nz * .2, null); if (far < 14) shake = Math.max(shake, .5 * (1 - far / 14)); }
      for (const f of G.fighters) if (f.brain && f !== b.by && !f.out && foesOf(f).includes(b.by) && Math.hypot(f.body.x - x, f.body.z - z) < 3.2 && Math.abs(f.body.y + 1 - y) < 2.6) f.brain.nearMiss(b.by);
      if (G.state === 'play' && Camp.startle(x, z)) Sound.play.hey(x, z); if (Mystery.on) Mystery.landed(x, y, z); Passengers.startle(x, y, z);
    },
    person(b, who, hit, d) { if (b.ghost) return Paint.burst(hit.x, hit.y, hit.z, -d.x, -d.y, -d.z, b.color, who === you ? 0 : 14, 3.6, .026); if (who.painted) { if (b.gun === 'coconut' && (Horde.on || Passengers.on)) { b.not = who; on.land(b, hit.x, hit.y, hit.z, -d.x, -d.y, -d.z, 0, d); } return who.painted(b, hit, d); } if (b.gun === 'coconut') { on.land(b, hit.x, hit.y, hit.z, -d.x, -d.y, -d.z, 0, d); } who === Camp.man ? oops(b.by, hit, b, d) : tag(who, b.by, hit, b, d); },
    water(b, x, y, z) { Paint.burst(x, y, z, 0, 1, 0, [.9, 1.1, 1.05], 10, 3.4, .025); for (let i = 0; i < 4; i++) Paint.speck(x, y + .02, z, (Math.random() - .5) * .3, 0, (Math.random() - .5) * .3, b.color, .3, 1.6, 0, { g: 0, d: 1, a: .5, bigger: 1.5 }); Sound.play.plop(x, z); if (b.gun === 'coconut') splash(b, x, y + .2, z, null); },
    pass(b, miss) { Sound.play.whizz(b.x, b.z, 1.5 - miss * .6); },
  };
  function splash(b, x, y, z) { if (b.ghost) return; if (Horde.on) Horde.splash(b, x, y, z, b.not); for (const f of G.fighters) { if (f === b.by || !f.canBeHit()) continue; const m = f.middle(V3()), d = m.distanceTo(V.set(x, y, z)); if (d < GUNS.coconut.splash && (d < 1 || Touch.clear(V3(x, y, z), m))) { const n = V3(x, y, z).sub(m).normalize(), h = f.struck(m.clone().addScaledVector(n, 1.2), n.clone().negate(), 1.6) || { bone: People.B.chest, x: m.x, y: m.y, z: m.z, part: 'chest' }; tag(f, b.by, h, b, n.negate()); } }
    if (Camp.on) { const m = Camp.man.middle(), d = m.distanceTo(V.set(x, y, z)); if (d < GUNS.coconut.splash && (d < 1 || Touch.clear(V3(x, y, z), m))) { const n = V3(x, y, z).sub(m).normalize(), h = Camp.person.struck(m.clone().addScaledVector(n, 1.2), n.clone().negate(), 1.6); if (h) oops(b.by, h, b, n.negate()); } }
    for (const p of Passengers.known) { if (p === b.not) continue; const m = p.middle(V3()), d = m.distanceTo(V.set(x, y, z)); if (d < CRUISE.near && (d < .8 || Touch.clear(V3(x, y, z), m))) { const n = V3(x, y, z).sub(m).normalize(), h = p.struck(m.clone().addScaledVector(n, 1.2), n.clone().negate(), 1.6); if (h) p.painted(b, h, n.negate()); } } }
  function tag(who, by, hit, b, d, told) {
    if (who.out || who.gone) return; if (Horde.on) { Paint.burst(hit.x, hit.y, hit.z, -d.x, -d.y, -d.z, b.color, who === you ? 0 : 22, 3.6, .026); return Sound.play.splat(hit.x, hit.z, 1); }
    if (told !== true || by !== you) Paint.burst(hit.x, hit.y, hit.z, -d.x, -d.y, -d.z, b.color, who === you ? 0 : 22, 3.6, .026); if (told !== true && b.shot !== by.lastLanded) { by.lastLanded = b.shot; by.landed++; }
    if (Net.guest && !told) return Net.claim(who, hit, b, d);
    if (told !== true && (who.safe > 0 || !(SETTINGS.freeForAll || Net.on || who === you || by === you) || G.state !== 'play')) { Sound.play.shield(who === you ? null : hit.x, hit.z); return; }
    who.hits.push(by.slot); who.safe = SETTINGS.safeSeconds; who.flinch = 1; const n = who.hits.length, left = goal - n, big = { coconut: .20, harpy: .10, piranha: .075, howler: .075 }[b.gun] || .085; const spot = hit.p ? who.person.markAt((n - 1) % 7, hit.p, by.guy.paint, big) : who.person.mark((n - 1) % 7, hit, by.guy.paint, big); if (Net.host) Net.tagged(who, by, hit, b, d, spot); G.log?.('hit', by.name, who.name, b.gun, n);
    const out = left <= 0; if (out) { who.out = 1; who.outAt = G.clock; } const name = f => [f.name, mixHex(f.guy.paint, '#ffffff', .30)];
    if (who === you) { Screen.goggleSplat(by.guy.paint, b.gun === 'coconut' ? 1.7 : 1); Screen.goggleSplat(by.guy.paint, .6); Screen.hurtFrom(by.body.x, by.body.z, by.guy.paint); Sound.play.hurt(); shake = 1; if (by.brain) by.brain.scored(); if (!out) Screen.say([name(by), left === 1 ? ' hit you! One more and you’re out.' : ` hit you! ${left} more and you’re out.`], 2.4); }
    else { Sound.play.splat(hit.x, hit.z, 1.2); if (by === you) { Screen.mark(out); out ? Sound.play.outThem() : Sound.play.hitThem(); const more = foesOf(you); if (!you.out) Screen.say(out ? [name(who), more.length ? ' is out! Now get ' : ' is out!', ...(more.length ? [name(more[0]), '.'] : [])] : ['You hit ', name(who), `! ${left} to go.`], out ? 2.8 : 1.9); } if (who.brain && !out) who.brain.ouch(by); }
    Screen.score(G.fighters, you); if (!out) return; if (who.special) who.special = null; if (Net.on) return netOut(who, by); if (who === you) finish(false, by); else if (!G.fighters.some(f => f !== you && !f.out)) finish(true, by);
  }
  function netOut(who, by) {
    const up = G.fighters.filter(f => !f.out && !f.gone); if (Net.host && up.length <= 1) { Net.over(up[0] || by, by); return netEnd(up[0] || by, by); }
    if (who === you && !who.jailed) Screen.say([[by.name, mixHex(by.guy.paint, '#ffffff', .30)], ' got you. You are out! The other two play on.'], 4);
  }
  function netEnd(winner, by) { G.winner = winner; if (['play', 'count'].includes(G.state)) finish(winner === you, by); }
  const colored = f => [f.name, mixHex(f.guy.paint, '#ffffff', .30)];
  function oops(by, hit, b, d, told) {
    Paint.burst(hit.x, hit.y, hit.z, -d.x, -d.y, -d.z, b.color, 22, 3.6, .026); if (Net.guest && !told) { if (G.state === 'play') Net.claimZap(hit, b, d); return; }
    if (told !== true && (G.state !== 'play' || by.out || by.gone || zapped.some(q => q.f === by) || Horde.on && Horde.calm)) return; if (Net.host) Net.zap(by, hit, b, d); Sound.play.splat(hit.x, hit.z, 1.2); Camp.shot(hit, by.guy.paint, { coconut: .20, harpy: .10 }[b.gun] || .085); G.log?.('zap', by.name);
    if (by !== you || Net.on) { if (by === you && Horde.on) Horde.struck(); Gifts.drop(by); zapped.push({ f: by, t: 0 }); by.safe = 2.4; by.person.ready(R, ['shock']); for (const h of G.hidden) if (h.claimed === by.brain) h.claimed = null; Screen.say([colored(by), ` shot ${CAMPER.name}!`], 1.6); Sound.play.uhoh(); return; }
    if (Mystery.on) Mystery.hush(); Gifts.drop(you); G.state = 'zap'; zapT = 0; zapAt = null; you.person.ready(R, ['shock']); { const m = Camp.man.middle(); zapHit = Math.atan2(hit.x - m.x, hit.z - m.z); } Controls.live = false; zoom = 0; Screen.scope(false); Screen.scene(true); Screen.say([['Uh-oh. ', '#FFD23F'], `You shot ${CAMPER.name}!`], 2.3); Sound.mood = 'off'; Sound.play.uhoh(); you.person.group.visible = true; you.aim = 0; you.wear = 0; you.safe = 0; for (const f of G.fighters) { f.body.vx = f.body.vz = 0; if (f !== you) { f.aim = 0; f.mood = 'joy'; } }
  }
  const skip = () => ['Captain Skip: ', mixHex(PASSENGERS[0].tint, '#ffffff', .3)], welcome = () => { if (Passengers.on) Screen.say([skip(), WORDS.cruise.welcome], 3.4); };
  function strike(by, id, hit, b, d, told, many) {
    const p = Passengers.who(id), guy = PASSENGERS[id], mine = by === you; if (told !== true || !mine) { Paint.burst(hit.x, hit.y, hit.z, -d.x, -d.y, -d.z, b.color, 20, 3.4, .024); Sound.play.splat(hit.x, hit.z, 1.1); p?.wet(by, hit.p, { coconut: .20, harpy: .10, piranha: .075, howler: .075 }[b.gun] || .085); }
    if (Net.guest && !told) { if (G.state === 'play') Net.claimStrike(id, hit, b, d); return; }
    if (told !== true && (G.state !== 'play' || by.out || by.gone || by.grace > 0)) return;
    by.strikes = told === true ? many : by.strikes + 1; by.grace = CRUISE.grace; by.victims.push(id); if (Net.host) Net.struck(by, id, hit, b, d); G.log?.('strike', by.name, guy.name, by.strikes); p?.speak(2.2); Sound.play.oh(hit.x, hit.z, guy.high);
    const left = CRUISE.chances - by.strikes, lines = WORDS.cruise.ouch[guy.name]; if (left <= 0) confine(by); else if (mine) { Sound.play.whistle(); shake = Math.max(shake, .35); Screen.say([[guy.name + ': ', mixHex(guy.tint, '#ffffff', .3)], lines[Math.floor(Math.random() * lines.length)] + ' ', [WORDS.cruise.chances[left] || `${left} more chances!`, '#FFD23F']], 4.4); } else Screen.say([colored(by), ` painted ${guy.name}.`], 1.8);
    Screen.score(G.fighters, you);
  }
  let brig = false;
  function confine(f) {
    const mine = f === you; f.out = 1; f.outAt = G.clock; f.jailed = .0001; f.safe = 0; zapped = zapped.filter(q => q.f !== f); for (const h of G.hidden) if (h.claimed === f.brain) h.claimed = null; Gifts.drop(f); f.special = null; if (f.brain) f.brain.target = null;
    Sound.play.whistle(mine ? null : f.body.x, f.body.z, true); Sound.play.horn(); G.log?.('cabin', f.name); if (mine) { shake = .8; Screen.say([skip(), WORDS.cruise.cabin], 3.4); } else Screen.say([colored(f), ` painted ${CRUISE.chances} passengers. Off to his cabin!`], 3.4);
    if (Net.on) return netOut(f, f); if (mine) { brig = true; finish(false, f); } else if (!G.fighters.some(o => o !== you && !o.out)) finish(true, f);
  }
  const puff = b => { for (let i = 0; i < 18; i++) Paint.speck(b.x + (Math.random() - .5) * .6, b.y + Math.random() * 1.8, b.z + (Math.random() - .5) * .6, (Math.random() - .5) * 1.2, .3 + Math.random() * .8, (Math.random() - .5) * 1.2, [1.1, 1.15, 1.15], .14 + Math.random() * .12, .7 + Math.random() * .6, 0, { g: -.1, d: 2, a: .5, bigger: 2.6 }); };
  function sitDown(f) { const [x, z, yaw, high] = Here.CELLS[f.slot].seat; f.person.hold(null); f.aim = f.wear = 0; f.sits = true; f.body.put(x, 0, z); f.yaw = yaw; f.pitch = 0; f.stance = Moves.sulk(high, f.guy.tall); }
  const GO = 1.7;
  function jail(f, dt) {
    const was = f.jailed, mine = f === you && !G.robot, person = mine || f.net && Net.who.includes(f.slot), b = f.body, c = Here.CELLS[f.slot]; f.jailed += dt; if (mine && !brig && was < GO - .3 && f.jailed >= GO - .3) Screen.fade(true, 280);
    if (was < GO && f.jailed >= GO && !(brig && mine)) {
      if (!mine) puff(b); f.person.hold(null); f.aim = f.wear = 0; if (person) { if (!f.net) { b.put(c.at[0], 0, c.at[1]); f.yaw = c.yaw; f.pitch = 0; } f.stance = Moves.idle; } else sitDown(f);
      Sound.play.lock(mine ? null : c.door[0], c.door[1]); if (mine) { Screen.fade(false, 520); Screen.say([skip(), WORDS.cruise.inside], 5); }
    }
    if (f.sits) return; if (f.net) puppet(f, dt); else if (mine && !brig && f.jailed >= GO && !spy) yourTurn(dt, false); else { if (mine) Controls.read(dt); moveBody(f, dt, 0, 0, 0, false, false); }
  }
  function brigCam(dt) {
    stageAt += dt; const [ex, ez] = Here.CELLS[you.slot].eye, x = you.body.x + Math.sin(you.yaw) * .22, z = you.body.z + Math.cos(you.yaw) * .22, far = Math.hypot(ex - x, ez - z), a = Math.atan2(ex - x, ez - z) + Math.sin(stageAt * .16) * .05, [top, low] = Screen.gap();
    const high = 1.40 * you.guy.tall, tall = Math.max(2.1, high / Math.max(.2, low - top) * 1.06, 1.35 * innerHeight / innerWidth), h = high / 2 + ((top + low) / 2 - .5) * tall;
    cam.up.set(0, 1, 0); cam.fov = Math.min(68, 2 * Math.atan(tall / 2 / far) * 180 / Math.PI); cam.position.set(x + Math.sin(a) * far, clamp(h + .62, 1.05, 2.1) + Math.sin(stageAt * .11) * .04, z + Math.cos(a) * far); V.set(x, h, z); cam.lookAt(V); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  const victims = f => { const n = {}; for (const id of f.victims) { const k = PASSENGERS[id].name; n[k] = (n[k] || 0) + 1; } const l = Object.entries(n).map(([k, v]) => v > 2 ? `${k} ${v === 3 ? 'three' : v} times` : v > 1 ? `${k} twice` : k); return l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0]; };
  function viewOf(x, y, z, yaw, angles, fars, up, points) {
    let best = null; const c = V3(), t = V3(), n = V3();
    fars.forEach((far, j) => angles.forEach((a, k) => {
      const s = Math.sin(yaw + a), o = Math.cos(yaw + a); c.set(x + s * far, y + up, z + o * far); c.y = Math.max(c.y, Here.ground(c.x, c.z) + .35, Here.WATER + .3); let bad = k * .06 + j * .35 + (Hide.inside(c) ? 3 : 0), tight = false; Touch.near(c.x, c.y, c.z, .35, () => { tight = true; }); if (tight) bad += 5;
      for (const [side, high, worth] of points) { t.set(x + o * side, y + high, z - s * side); n.subVectors(t, c); const l = n.length(), h = Touch.ray(c.x, c.y, c.z, n.x / l, n.y / l, n.z / l, l - .25); bad += worth * (h ? 1 : Math.min(1, Hide.between(c, t) * .6)); }
      if (!best || bad < best.bad) best = { bad, yaw: yaw + a, far };
    })); return best;
  }
  const STRIKE = 3.0, BACK = 5.2;
  function zapStep(dt) {
    const was = zapT; zapT += dt; const t = zapT, just = s => was < s && t >= s, b = you.body, [mx, mz] = Camp.out(Camp.MAN.x, Camp.MAN.z), my = Camp.underfoot(mx, mz);
    if (!was) Paint.balls.length = 0; if (just(.80)) { Storm.gloom(1, 2.6); Sound.play.rumble(); }
    if (t < 2.05) {
      if (!zapAt) { const side = clamp(turn(Camp.turned, zapHit), -1.15, 1.15); zapAt = viewOf(mx, my, mz, Camp.turned, [side, side * .75, side * .5, side * .25, 0, .4, -.4, .8, -.8], [2.9, 2.4], 1.55, [[0, 1.65, 4], [0, 1.25, 2], [-.3, 2.3, 1], [.3, 1.3, .5], [-.3, 1.3, .5]]); }
      const far = zapAt.far * lerp(1, .87, smooth(0, 2, t)), up = smooth(.85, 1.35, t); cam.fov = 44; cam.position.set(mx + Math.sin(zapAt.yaw) * far, my + 1.58 - up * .25, mz + Math.cos(zapAt.yaw) * far); V.set(mx, my + 1.32 + up * .30, mz);
    } else {
      if (was < 2.05 || !zapAt.you) { zapAt = viewOf(b.x, b.y, b.z, you.yaw, [.4, -.4, .1, .75, -.75, 1.1, -1.1, 1.5, -1.5, 1.9, -1.9, 2.4, -2.4, 3.1], [4.1, 3.3, 2.6, 2.0], .85, [[0, 1.6, 4], [0, 1.1, 2], [.45, 1.3, .6], [-.45, 1.3, .6], [0, 2.8, 1.2], [0, 4.4, .8], [.8, 3.5, .4], [-.8, 3.5, .4], [1.3, 1.5, .35], [-1.3, 1.5, .35], [0, .4, .6]]); zapAt.you = true; you.yaw = zapAt.yaw + clamp(turn(zapAt.yaw, you.yaw), -.55, .55);
        let least = 9; for (const h of [1.45, 2.05, 2.6]) { const leaves = Hide.between(V3(b.x + Math.sin(zapAt.yaw) * 1.75, b.y + h, b.z + Math.cos(zapAt.yaw) * 1.75), V3(b.x, b.y + 1.6 * you.guy.tall, b.z)) + (h - 1.45) * .1; if (leaves < least) { least = leaves; zapAt.high = h; } } }
      const close = smooth(STRIKE + .55, STRIKE + 1.65, t), far = zapAt.far * lerp(1.02, clamp(1.75 / zapAt.far, .4, 1), close), room = lerp(1.35, 1.95, clamp((zapAt.far - 2) / 2.1)); cam.fov = lerp(50, 42, close); cam.position.set(b.x + Math.sin(zapAt.yaw) * far, 0, b.z + Math.cos(zapAt.yaw) * far); cam.position.y = Math.max(b.y + lerp(.85, zapAt.high, close), Here.ground(cam.position.x, cam.position.z) + .35, Here.WATER + .3); V.set(b.x, b.y + lerp(room, 1.58, close) * you.guy.tall, b.z);
    }
    if (just(STRIKE)) { const h = you.person.hits[0].b; Storm.strike(h.x, h.y + .22, h.z, cam, 1); Storm.crawl(crawler(you), 1.15); Sound.play.zap(); shake = 1; you.fright = 1; you.flinch = 1; Camp.settle(); }
    if (just(STRIKE + .5)) Storm.gloom(.25, 1.6); const hit = t - STRIKE; if (hit > 0) { you.jitter = Math.max(0, 1 - hit / .9); if (Math.random() < dt * 26) smokeOff(you); }
    you.mood = hit > 0 ? 'shock' : 'worry'; you.pitch = damp(you.pitch, hit > 0 ? .05 : t > 2.2 ? .62 : 0, 7, dt); for (const f of G.fighters) if (!f.gone) { f.tick(dt); if (!f.flies && !f.perch) moveBody(f, dt, 0, 0, 0, false, false); f.pose(dt, G.time); f.person.shadow(f.slot, Gifts.dark(f)); } if (Mystery.on) Mystery.idle(dt); else { prizes(0); if (Horde.on) Horde.idle(dt); }
    shake = damp(shake, 0, 5, dt); const q = shake * shake * .06, w = G.time * 40; cam.up.set(0, 1, 0); cam.lookAt(V); cam.rotateX(Math.sin(w * 1.3) * q); cam.rotateY(Math.sin(w) * q); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); Screen.tick(dt, you);
    if (just(BACK - .30)) Screen.fade(true, 280); if (t >= BACK) { begin(true); if (Controls.kind === 'keys' && !G.manual && !document.hasFocus()) pause(); if (!Mystery.on) Screen.say(['Back to the start! ', ['Let him cook.', '#FFD23F']], 3.4); }
  }
  const crawler = f => () => { const h = f.person.hits[Math.floor(Math.random() * f.person.hits.length)], p = h.a.clone().lerp(h.b, Math.random()), a = Math.random() * TAU; return p.add(V3(Math.cos(a) * h.r, (Math.random() - .5) * h.r, Math.sin(a) * h.r)); };
  function smokeOff(f) { const h = f.person.hits[Math.random() < .6 ? 0 : 1].b; Paint.speck(h.x + (Math.random() - .5) * .16, h.y + .10, h.z + (Math.random() - .5) * .16, (Math.random() - .5) * .15, .35 + Math.random() * .35, (Math.random() - .5) * .15, [.62, .64, .66], .05 + Math.random() * .04, 1.1 + Math.random() * .7, 0, { g: -.05, d: .5, a: .28, bigger: 3.4 }); }
  function zapOthers(dt) {
    for (const q of zapped.slice()) {
      const f = q.f, b = f.body, was = q.t, just = s => was < s && q.t >= s; q.t += dt; f.mood = q.t > .75 ? 'shock' : 'worry'; f.pitch = damp(f.pitch, q.t < .75 ? .6 : 0, 7, dt); f.aim = 0;
      if (just(.15)) Storm.gloom(.55, 5); if (just(.75)) { const h = f.person.hits[0].b, far = h.distanceTo(cam.position); Storm.strike(h.x, h.y + .22, h.z, cam, clamp(1.1 - far / 60, .25, .8)); Storm.crawl(crawler(f), .9); Sound.play.zap(b.x, b.z); f.fright = 1; f.flinch = 1; Storm.gloom(0, 1.4); } if (q.t > .75) { f.jitter = Math.max(0, 1 - (q.t - .75) / .8); if (Math.random() < dt * 20) smokeOff(f); }
      if (q.t > 1.9) { for (let i = 0; i < 16; i++) Paint.speck(b.x + (Math.random() - .5) * .6, b.y + Math.random() * 1.8, b.z + (Math.random() - .5) * .6, (Math.random() - .5) * 1.2, .3 + Math.random() * .8, (Math.random() - .5) * 1.2, [1.1, 1.15, 1.15], .14 + Math.random() * .12, .7 + Math.random() * .6, 0, { g: -.1, d: 2, a: .5, bigger: 2.6 }); zapped.splice(zapped.indexOf(q), 1); f.fright = f.jitter = 0; f.special = null; f.draw('rookie'); if (f === you) { Hands.hold('rookie'); Screen.gun(you); } if (!f.brain) f.aim = 1; f.safe = SETTINGS.safeSeconds; f.perch = false; if (!f.net) { b.put(f.home.x, f.home.y, f.home.z); f.yaw = Math.atan2(Here.MIDDLE[0] - b.x, Here.MIDDLE[1] - b.z); f.pitch = 0; } f.mood = 'calm'; if (f.brain) f.brain = new Brain(f, G, lvOf(level)); Camp.settle(); Screen.say([colored(f), ' got zapped back to the start!'], 2.2); }
    }
  }
  function finish(win, by) { if (G.soft) { G.soft = false; Screen.closeCard(); } won = win; G.state = 'over'; overAt = 0; slow = .28; slowFor = 1.0; G.by = by; for (const h of G.hidden) h.claimed = null; }
  function theEnd() {
    const c = Math.floor(G.clock), time = `${Math.floor(c / 60)}:${String(c % 60).padStart(2, '0')}`, foes = G.fighters.filter(f => f !== you), key = `${mine('best')}-${ranked()}${goal === SETTINGS.hitsToLose ? '' : `-${goal}-hits`}`, was = saved[key], fast = won && !G.robot && !Net.on && (!was || G.clock < was); if (fast) keep(key, G.clock); spy = null; Screen.watching(null); G.state = 'end'; Storm.over(); Camp.settle(); zapped = []; for (const f of G.fighters) f.fright = f.jitter = 0; flash(); Controls.live = false; Controls.letGo(); Paint.clear(); for (const h of G.hidden) put(h, null); MedKits.over();
    lineUp(); G.seats = [foes[0], you, foes[1]]; G.seats.forEach((f, i) => { stand(f, beside(i), ahead(i) + (f === you ? .4 : 0)); const cheers = Net.on && G.winner ? f === G.winner : won ? f === you : f !== you; f.safe = 0; f.flinch = 0; f.out = 0; f.stance = cheers ? Moves.won(f.name) : Moves.lost(f.name); f.mood = cheers ? 'joy' : 'worry'; if (!cheers) f.person.ready(R, ['worry shut']); f.draw('rookie'); }); if (brig) { for (const f of foes) away(f); sitDown(you); Sound.play.lock(); }
    const need = foes.map(f => goal - f.hits.length), stuck = foes.filter(f => f.jailed), free = foes.filter(f => !f.jailed), line = brig ? `You painted ${victims(you)}. Captain Skip says that’s enough.` : Net.on ? (won ? 'You are the last one standing.' : `${(G.winner || G.by).name} is the last one standing.`) : won && stuck.length ? (free.length ? `You hit ${free[0].name} ${Screen.times(goal)}, and ${stuck[0].name} is stuck in his cabin.` : `${foes[0].name} and ${foes[1].name} are both stuck in their cabins.`) : won ? `You hit ${foes[0].name} and ${foes[1].name} ${Screen.times(goal)} each.` : `${G.by.name} got you. You still needed ${foes.map((f, i) => need[i] > 0 && !f.jailed ? `${need[i]} on ${f.name}` : '').filter(Boolean).join(' and ')}.`, acc = you.shots ? Math.round(Math.min(1, you.landed / you.shots) * 100) : 0, name = RANK[ranked()];
    Screen.mode('end'); Screen.$('game').style.setProperty('--you', you.guy.paint); Screen.ending(won, line, [['Time', time], Passengers.on ? ['Passengers', `${you.strikes} of ${CRUISE.chances}`] : ['Shots', String(you.shots)], ['On target', acc + '%'], ['Hits on you', `${you.hits.length} of ${goal}`]], fast ? (was ? `Your fastest win ${onRank(name)}!` : '') : '', brig ? { word: 'Cabin time!' } : {}); for (const f of G.fighters) { f.jailed = 0; if (f !== you || !brig) f.sits = false; } Sound.mood = won ? 'title' : 'off'; won ? Sound.play.win() : Sound.play.lose(); Together.look(); G.log?.('end', won, time); setTimeout(() => { if (G.state === 'end') Screen.$('again').focus({ preventScroll: true }); }, 60);
  }
  function alone(win, team = null) {
    const all = team && team.length > 1 ? [you, ...team.filter(f => f !== you)] : [you], side = lens().apart * (all.length > 2 ? 1 : .62);
    for (const h of G.hidden) put(h, null); lineUp(); for (const f of G.fighters) if (!all.includes(f)) away(f);
    all.forEach((f, i) => { stand(f, all.length < 2 ? 0 : all.length < 3 ? (i ? side : -side) : [0, -side, side][i], i ? .05 : .4); f.safe = f.flinch = f.out = 0; f.down = false; f.stance = win ? Moves.won(f.name) : Moves.lost(f.name); f.mood = win ? 'joy' : 'worry'; if (!win) f.person.ready(R, ['worry shut']); f.draw('rookie'); }); return side;
  }
  function flash() { Screen.fade(true, 0); requestAnimationFrame(() => requestAnimationFrame(() => Screen.fade(false, 420))); }
  const senseOut = v => .35 * (2.6 / .35) ** v, senseIn = v => Math.log(v / .35) / Math.log(2.6 / .35);
  function looks(k) {
    const d = Screen.el('div', 'looks'); d.append(Screen.slider(k === 'touch' ? 'Look speed' : k === 'pad' ? 'Stick speed' : 'Mouse speed', senseIn(Controls.sense), v => { Controls.sense = senseOut(v); keep('sense', Controls.sense); }), Screen.toggle('Flip up and down', Controls.flips[k], v => { Controls.flips[k] = v; keep('flip', Controls.flips); Sound.play.click(); })); return d;
  }
  function pause(why) { if (!['play', 'count'].includes(G.state)) return; if (G.soft) return resume(); if (Net.on) G.soft = true; else { G.was = G.state; G.state = 'pause'; Sound.mood = 'off'; } Controls.live = false; Controls.letGo(); Controls.rumble(0); const k = Controls.kind, rumbles = () => Controls.shakes ? 'Turn rumble off' : 'Turn rumble on'; Screen.card(typeof why === 'string' ? why : Net.on ? 'The others play on' : 'Paused', [looks(k), Screen.helpList(k, Horde.on ? hordeKind() : Mystery.on)], [['Keep playing', 'big', resume], [Sound.on ? 'Turn sound off' : 'Turn sound on', 'plain', e => { mute(); e.target.textContent = Sound.on ? 'Turn sound off' : 'Turn sound on'; }], ...(k === 'pad' && Controls.canShake ? [[rumbles(), 'plain', e => { Controls.shakes = !Controls.shakes; keep('rumble', Controls.shakes); Sound.play.click(); e.target.textContent = rumbles(); Controls.rumble(.6); }]] : []), [Net.on ? 'Leave the match' : 'Main menu', 'plain', () => { Screen.closeCard(); Sound.play.click(); if (Net.guest) Net.close(); else toTitle(); }]]); }
  function resume() { if (G.state !== 'pause' && !G.soft) return; Screen.closeCard(); if (G.soft) G.soft = false; else G.state = G.was; Sound.mood = 'match'; Controls.live = true; Controls.grab(); last = performance.now(); document.activeElement?.blur?.(); }
  const hordeKind = () => World.PLAY[pill].cast === 'dinos' ? 'dinos' : 'horde';
  function help() { Sound.play.click(); Screen.card('How to play', [Screen.helpList(Controls.kind, World.PLAY[pill].horde ? hordeKind() : World.PLAY[pill].mystery), Screen.tips(World.PLAY[pill].horde ? hordeKind() : World.PLAY[pill].mystery, Controls.kind)], [['Got it', 'big', () => { Sound.play.click(); Screen.closeCard(); }]]); }
  function mute() { Sound.set(!Sound.on); if (Sound.on) Sound.start(true); keep('sound', Sound.on); Screen.muteLook(Sound.on); if (Sound.on) Sound.play.click(); }
  function full() { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()?.catch?.(() => {}); } catch {} }
  function padPress() { if (Notebook.showing) Notebook.press(); else if (Screen.open) Screen.press(); else if (G.state === 'title' || G.state === 'end') begin(); }
  function padBack() { if (Notebook.showing) Notebook.back(); else if (G.state === 'pause') resume(); else if (Screen.open) Screen.leave(); else if (G.state === 'end') { Sound.play.click(); toTitle(); } }
  function padTurn(d) { if (G.state !== 'title' || Screen.open || Notebook.showing) return; const all = Object.keys(World.PLAY).filter(k => !Net.host || Net.shared(k)); goTo(all[(all.indexOf(pill) + d + all.length) % all.length]); }
  function padLost() { pause('Controller unplugged'); }
  function padSteer(x, y) { if (Notebook.showing) return Notebook.steer(x, y); if (Screen.open) return Screen.steer(x, y); if (G.state !== 'title') return; if (x) { let i = (pickd + x + 3) % 3; if (Net.guest && i === Net.who[0]) i = (i + x + 3) % 3; choose(i, true); } else if (Net.guest) Together.who(); else { const all = RANKS, was = ranked(), i = clamp(all.indexOf(was) + (y > 0 ? 1 : -1), 0, all.length - 1); if (all[i] !== was) { const dark = World.night; rank(all[i]); keep('level', all[i]); Sound.play.click(); if (dark !== World.night) flash(); show(); } } }
  function footstep(f, news) {
    const b = f.body, mine = f === you, x = mine ? null : b.x; let kind = 'dirt'; if (b.wade > .1) kind = 'water'; else { const h = Touch.ray(b.x, b.y + .5, b.z, 0, -1, 0, .8); if (h) kind = Here.FEET[h.kind] || 'dirt'; }
    if (kind === 'water') { const n = news === 'land' ? 16 : 5; Paint.burst(b.x, seaAt(b.x, b.z, b.y) + .02, b.z, 0, 1, 0, [.9, 1.1, 1.05], n, news === 'land' ? 3.4 : 2.1, .022); } const quiet = b.crouch > .5 ? .25 : b.speed > 5 ? 1.15 : .8;
    if (news === 'step') Sound.play.step(kind, x, b.z, quiet); else if (news === 'jump') Sound.play.jump(x, b.z); else if (news === 'land') { Sound.play.land(x, b.z, clamp((b.fell || 0) / 6, .3, 1)); Sound.play.step(kind, x, b.z); if (mine && b.fell > 7) shake = Math.max(shake, .25); }
    if (news !== 'jump' && quiet > 1) for (const o of G.fighters) if (o.brain && o !== f && !o.out && foesOf(o).includes(f) && Math.hypot(o.body.x - b.x, o.body.z - b.z) < 9 * ((o.brain.lv.hear ?? o.brain.lv.see) / 40) && Math.random() < .3) o.brain.hear(b.x, b.y, b.z, f, .2);
  }
  function moveBody(f, dt, x, z, speed, jump, duck) { const n = Math.max(1, Math.ceil(dt / .0125)); for (let i = 0; i < n; i++) { const news = f.body.move(dt / n, x, z, speed, jump && i === 0, duck); if (news && (f !== you || G.state !== 'title')) footstep(f, news); } }
  function puppet(f, dt) {
    const p = Net.where(f.slot), b = f.body; if (!p) return; const age = Math.min(.25, G.time - p.at), tx = p.x + p.vx * age, tz = p.z + p.vz * age;
    if (Math.hypot(tx - b.x, tz - b.z) > 5) { b.x = tx; b.y = p.y; b.z = tz; b.pace = 0; }
    else { const k = 1 - Math.exp(-16 * dt), mx = (tx - b.x) * k, mz = (tz - b.z) * k; b.x += mx; b.z += mz; b.y += (p.y - b.y) * (1 - Math.exp(-22 * dt)); if (p.on && !f.out) { b.pace = (b.pace || 0) + Math.hypot(mx, mz); if (b.pace > lerp(1.35, 2.0, clamp(Math.hypot(p.vx, p.vz) / 7))) { b.pace = 0; footstep(f, 'step'); } } }
    const deep = seaAt(b.x, b.z, b.y) - b.y; b.wade = deep > .08 && (Here.tide || Here.ground(b.x, b.z) < Here.WATER) ? smooth(.08, .55, deep) : 0; b.vx = p.vx; b.vz = p.vz; b.on = p.on && !f.flies; b.crouch = damp(b.crouch, p.crouch, 14, dt);
    f.yaw = turn(0, f.yaw + turn(f.yaw, p.yaw) * (1 - Math.exp(-20 * dt))); f.pitch = damp(f.pitch, p.pitch, 20, dt); f.see(); if (p.at !== f.heard) { f.heard = p.at; Gifts.heed(f, p.gift); }
    if (G.time - f.gave > .6) { if (p.held !== f.held && GUNS[p.held]) f.draw(p.held); f.paint = p.paint; if (f.special && p.paint <= 0 && p.held === 'rookie') f.special = null; }
  }
  function yourTurn(dt, frozen) {
    const c = Controls.read(dt), k = lerp(1, you.held === 'harpy' ? .26 : .62, zoom), b = you.body; let lx = c.lookX * k, ly = c.lookY * k;
    if (c.easy && !frozen && !you.flies && !you.warp) { const t = aimHelp(7); if (t) { const a = t.angleTo(you.look); lx *= .62; ly *= .62; const ty = Math.atan2(t.x, t.z), tp = Math.asin(clamp(t.y, -1, 1)), pull = Math.min(1, 2.4 * dt) * (c.lookX || c.lookY || c.x || c.z || c.fire ? 1 : 0) * (1 - a / .16); if (pull > 0) { you.yaw += turn(you.yaw, ty) * pull; you.pitch += (tp - you.pitch) * pull * .8; } } }
    you.yaw = turn(0, you.yaw - lx); you.pitch = clamp(you.pitch - ly, -1.45, 1.45); turning = [lx, ly]; if (frozen) { c.x = c.z = 0; c.fire = c.jump = false; } if (you.jailed) c.fire = c.zoom = false; if (you.down) c.duck = true; if (you.rooted) { c.x = c.z = 0; c.jump = false; }
    zoom = damp(zoom, c.zoom && you.swapping < .5 && !you.flies && !you.warp ? 1 : 0, 13, dt); const s = Math.sin(you.yaw), o = Math.cos(you.yaw), wx = s * c.z - o * c.x, wz = o * c.z + s * c.x, fast = (c.run && !c.fire && !c.zoom ? 7 : c.z < -.3 ? 4.1 : 4.7) * lerp(1, .6, zoom) * you.stats.move * (you.boost || 1); you.running = c.run && !c.fire && !c.zoom && b.speed > 4.4;
    const gift = Gifts.moves(you, dt, c, frozen); if (gift) { you.running = false; you.see(); if (gift > 1 && c.fire && you.wait <= 0 && !frozen) shoot(you); return; }
    moveBody(you, dt, wx, wz, fast, c.jump, c.duck); you.see(); if (c.fire && you.wait <= 0 && !frozen) shoot(you);
  }
  let spy = null, spyNew = true, spyEyes = false; const spyAt = V3(), spyTo = V3(), spyDir = V3();
  const SPY = { back: 2.6, side: .55, wide: .95, up: .30, near: .45, look: 9, tight: 1.3, lift: .5 };
  const watchable = () => G.fighters.filter(f => f !== you && !f.out && !f.gone);
  const canWatch = () => !!you && !!you.out && !G.robot && !Horde.on && !Mystery.on && G.state === 'play' && !(you.jailed > 0 && you.jailed < GO + .6) && watchable().length > 0;
  function watchOffer() { if (!canWatch()) return ''; const l = watchable(), next = l[l.indexOf(spy) + 1]; return next ? 'watch ' + next.name : 'stop watching'; }
  function watchNext() { const l = watchable(); watch(l[l.indexOf(spy) + 1] || null); Sound.play.click(); }
  function watch(f) { spy = f || null; spyNew = true; spyEyes = false; if (you) you.person.group.visible = !!spy; Screen.watching(spy); G.log?.('watch', spy ? spy.name : ''); }
  function spyCam(dt, fov) {
    const f = spy, e = f.see(), pitch = clamp(f.pitch, -.8, .55), c = Math.cos(pitch), dx = Math.sin(f.yaw) * c, dy = Math.sin(pitch), dz = Math.cos(f.yaw) * c, rx = -Math.cos(f.yaw), rz = Math.sin(f.yaw), hy = e.y + .12;
    const side = lerp(SPY.side, SPY.wide, clamp(cam.aspect - 1)); spyDir.set(rx * side - dx * SPY.back, SPY.up - dy * SPY.back, rz * side - dz * SPY.back); const far = spyDir.length(); spyDir.divideScalar(far);
    const hit = Touch.ray(e.x, hy, e.z, spyDir.x, spyDir.y, spyDir.z, far + .35); let room = hit ? hit.t - .35 : far; const d = clamp(room, SPY.near, far);
    spyTo.set(e.x + spyDir.x * d, hy + spyDir.y * d, e.z + spyDir.z * d); if (d < SPY.tight) { const want = SPY.lift * clamp((SPY.tight - d) / (SPY.tight - SPY.near)), roof = Touch.ray(spyTo.x, spyTo.y, spyTo.z, 0, 1, 0, want + .25); spyTo.y += roof ? Math.max(0, roof.t - .25) : want; }
    spyTo.y = Math.max(spyTo.y, Here.ground(spyTo.x, spyTo.z) + .3, Here.WATER + .3);
    for (let i = 0; i < 2 && room >= SPY.near; i++) { const bx = e.x - spyTo.x, by = e.y - spyTo.y, bz = e.z - spyTo.z, L = Math.hypot(bx, by, bz), back = L > .06 ? Touch.ray(spyTo.x, spyTo.y, spyTo.z, bx / L, by / L, bz / L, L - .05) : null; if (!back) break; const keep = i ? 0 : L - back.t - .3; room = Math.min(room, keep); if (keep >= SPY.near) spyTo.set(e.x - bx / L * keep, e.y - by / L * keep, e.z - bz / L * keep); }
    if (spyEyes ? room > SPY.near + .25 : room < SPY.near) { spyEyes = !spyEyes; spyNew = true; }
    if (spyEyes) { const k = Touch.ray(e.x, e.y, e.z, dx, dy, dz, .45) || Touch.ray(e.x + dx * .2, e.y + dy * .2, e.z + dz * .2, -dx, -dy, -dz, .2) ? 0 : .2; spyTo.set(e.x + dx * k, e.y + dy * k + .03, e.z + dz * k); }
    if (spyNew || spyAt.distanceTo(spyTo) > 4) spyAt.copy(spyTo); else { spyAt.lerp(spyTo, 1 - Math.exp(-16 * dt)); if (!Touch.clear(spyAt, e)) spyAt.copy(spyTo); } spyNew = false;
    cam.position.copy(spyAt); cam.up.set(0, 1, 0); V.set(e.x + dx * SPY.look, e.y + dy * SPY.look, e.z + dz * SPY.look); cam.lookAt(V); cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  function view(dt) {
    if (spy && (spy.gone || !you.out || spy.out && G.state === 'play')) watch(you.out && G.state === 'play' ? watchable()[0] : null);
    const b = you.body; you.see(); bobAt = damp(bobAt, b.on ? clamp(b.speed / 5) : 0, 8, dt); kickUp = damp(kickUp, 0, 9, dt); shake = damp(shake, 0, 5, dt); const w = b.walked / 1.7 * Math.PI, sh = shake * shake * .035, t = G.time * 40, far = you.held === 'harpy' ? 62 / GUNS.harpy.zoom : 43;
    cam.position.copy(you.eyeAt); cam.position.y += Math.abs(Math.cos(w)) * -.024 * bobAt + .012 * bobAt; const roll = Math.sin(w) * .0022 * bobAt + Gifts.tilt; cam.rotation.set(you.pitch + kickUp + Math.sin(t * 1.3) * sh, you.yaw + Math.PI + Math.sin(t) * sh, roll + Math.sin(t * .9) * sh * .8);
    const portrait = cam.aspect < 1.1 ? lerp(80, 62, clamp((cam.aspect - .5) / .6)) : 62; cam.fov = lerp(portrait + (you.running ? 3.5 : 0) * bobAt + 9 * Gifts.fast * (Gifts.calmer ? .3 : 1), far, smooth(0, 1, zoom)); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); if (spy) spyCam(dt, portrait);
    const speed = Math.hypot(b.vx, b.vz); sinceShot += dt; Hands.update(dt, cam, { zoom: smooth(0, 1, zoom), run: you.running ? 1 : 0, walked: b.walked, speed, lookX: turning[0], lookY: turning[1], kick: you.kick, air: b.on || you.flies ? 0 : 1, fall: you.flies ? b.vy * .4 : b.vy, swapping: you.swapping, time: G.time, sinceShot, shots: shotsNow, away: you.out || Mystery.busy || Horde.down || you.flies || you.warp > 0, fly: you.flies ? Gifts.fast : undefined });
    const scoped = you.held === 'harpy' && zoom > .8 && !you.out; Screen.scope(scoped); Screen.cross(7 + clamp(speed / 7) * 9 + (b.on ? 0 : 9) + you.stats.spread * 3.4 + you.kick * 6 * you.stats.kick - zoom * 5, scoped || you.running || you.out || Mystery.busy || Horde.down || you.flies || you.warp > 0);
    let who = null, bd = .028; const reach = World.night ? Math.min(48, Here.NIGHT.see) : 48; for (const f of Mystery.on ? Mystery.crowd : Horde.on ? [...Horde.targets, ...Horde.mates] : foesOf(you)) { if (f.unseen && !Horde.on || f.warp > 0) continue; const m = f.middle(V3()), d = m.distanceTo(cam.position), a = m.clone().sub(cam.position).normalize().angleTo(you.look); if (a < bd + .32 / d && d < reach && Touch.clear(cam.position, m) && Hide.between(cam.position, m) < 2) { bd = a; who = f; } } let man = null; if (!who && Camp.on) { const m = Camp.man.middle(), d = m.distanceTo(cam.position), a = m.clone().sub(cam.position).normalize().angleTo(you.look); if (a < .028 + .32 / d && d < 48 && Touch.clear(cam.position, m) && Hide.between(cam.position, m) < 2) man = Camp.man; }
    if (!who && !man) for (const p of Passengers.known) { const m = p.middle(V3()), d = m.distanceTo(cam.position), a = m.clone().sub(cam.position).normalize().angleTo(you.look); if (a < .028 + .32 / d && d < Math.min(40, reach) && Touch.clear(cam.position, m)) man = { name: p.title, tint: '#FFF3D6' }; } Screen.seen(you.out || you.warp > 0 || Mystery.busy || Mystery.near && Mystery.near === (who || man) ? null : who || man); if (who && !Mystery.on && !Horde.on && G.state === 'play' && !pings.some(p => p.who === who && p.t > .8)) { pings = pings.filter(p => p.who !== who); pings.push({ x: who.body.x, y: who.body.y, z: who.body.z, t: 1.2, hex: who.guy.paint, who }); }
  }
  function leave(f, dt) {
    const since = G.clock - f.outAt, b = f.body; if (since < 2.4) return moveBody(f, dt, 0, 0, 0, false, false); if (!f.walkOff) { const s = Here.STARTS.slice().sort((p, q) => Math.hypot(p[0] - b.x, p[1] - b.z) - Math.hypot(q[0] - b.x, q[1] - b.z))[2]; f.walkOff = { path: Paths.find(b, { x: s[0], y: s[2] ?? Here.ground(s[0], s[1]), z: s[1] }) || [], i: 1 }; }
    const w = f.walkOff, p = w.path[w.i]; let x = 0, z = 0; if (p) { x = p.x - b.x; z = p.z - b.z; const d = Math.hypot(x, z) || 1; if (d < .6) w.i++; x /= d; z /= d; f.yaw += clamp(turn(f.yaw, Math.atan2(x, z)), -3 * dt, 3 * dt); } moveBody(f, dt, x, z, 2.9, false, false);
    const m = f.middle(V3()), away = m.sub(cam.position), d = away.length(), seen = away.normalize().dot(you.look) > .3 && d < 40; if (since > 14 || (since > 4 && !seen)) { f.gone = true; f.walkOff = null; f.person.group.visible = false; Look.U.who.value[f.slot].w = 0; Look.U.push.value[f.slot].w = 0; }
  }
  function step(dt) {
    G.time += dt; const s = G.state; if (Net.on) Net.tick(dt); if (s === 'pause' || s === 'load' || s === 'book') return;
    if (s === 'end' && Mystery.on) Mystery.after(dt);
    else if (s === 'title' || s === 'end') {
      for (const f of G.fighters) { if (f.gone) continue; if (s === 'title') { f.cheerFor = Math.max(0, (f.cheerFor || 0) - dt); f.stance = f.cheerFor > .1 ? Moves.won(f.name) : null; f.mood = f.stance ? 'joy' : 'calm'; const v = (ahead(f.slot) + (f.slot === pickd ? .42 : 0) - f.near) * 5; f.near += v * dt; [f.body.x, f.body.z] = stage(beside(f.slot), f.near); f.body.vx = v * Math.sin(f.yaw); f.body.vz = v * Math.cos(f.yaw); f.body.y = boards(f.body.x, f.body.z); } f.tick(dt); f.person.gun?.tick(0); f.pose(dt, G.time); f.person.shadow(f.slot); }
      if (s === 'end' && brig) brigCam(dt); else stageCam(dt); if (s === 'end' && Horde.on) Horde.after(dt); if (s === 'end' && won && Math.random() < dt * 5) { const c = you.color, [x, z] = stage((Math.random() - .5) * 5, -.8 + Math.random() * 1.4); Paint.burst(x, boards(x, z) + 2.6 + Math.random() * .9, z, 0, 1, 0, Math.random() < .6 ? c : [1.6, 1.5, 1.1], 26, 3.4, .03); }
    } else if (s === 'zap') { zapStep(dt); if (G.state !== 'zap') return; }
    else {
      if (s === 'count') { G.count -= dt; const n = Math.ceil(G.count - .6); if (n !== G.said) { G.said = n; if (n > 0) { Screen.count(String(n)); Sound.play.count(null, 0, false); } else { Screen.count('Go!'); Sound.play.count(null, 0, true); G.state = 'play'; setTimeout(() => Screen.count(''), 950); } } }
      if (G.state === 'play') G.clock += dt; if (s === 'over') { G.clock += 0; const was = overAt; overAt += dt / slow; if (brig && was <= 2.1 && overAt > 2.1) Screen.fade(true, 340); if (overAt > 2.5) return theEnd(); }
      const playing = G.state === 'play';
      for (const f of G.fighters) {
        if (f.gone) continue; f.tick(dt); if (f.jailed) { jail(f, dt); continue; } if (f.net) { puppet(f, dt); continue; } if (zapped.some(q => q.f === f)) { if (!f.perch) moveBody(f, dt, 0, 0, 0, false, false); continue; } if (Gifts.carries(f, dt, playing)) { if (f === you) Controls.read(dt); continue; } if (f.out && f !== you) { f.outAt ??= G.clock; if (s === 'over') moveBody(f, dt, 0, 0, 0, false, false); else leave(f, dt); continue; }
        if (f === you && !G.robot) { if (f.out) { Controls.read(dt); moveBody(f, dt, 0, 0, 0, false, false); } else yourTurn(dt, !playing && s !== 'over' || Mystery.busy || Horde.down); }
        else if (f.brain && playing) { const w = f.brain.think(dt); moveBody(f, dt, w.x, w.z, w.speed, w.jump, w.duck); f.see(); if (w.fire && f.wait <= 0) shoot(f); } else moveBody(f, dt, 0, 0, 0, false, false);
      }
      if (G.state === 'end' || G.state === 'title') return;
      if (!Mystery.on) Gifts.step(dt); for (const f of G.fighters) if (!f.gone) { f.pose(dt, G.time); f.person.shadow(f.slot, Gifts.dark(f)); } if (Mystery.on) Mystery.step(dt); if (Horde.on) { Horde.step(dt); if (G.state === 'end') return; } view(dt); if (!Mystery.on) prizes(dt); MedKits.step(dt); zapOthers(dt);
      Paint.fly(dt, [...G.fighters, ...(Mystery.on ? Mystery.known : []), ...(Horde.on ? Horde.known : []), ...Passengers.known, ...(Camp.on ? [Camp.man] : [])], on, { who: you, x: cam.position.x, y: cam.position.y, z: cam.position.z }); for (let i = pings.length - 1; i >= 0; i--) if ((pings[i].t -= dt) <= 0) pings.splice(i, 1);
      Screen.safe(you.safe > .1 && !you.out); Screen.gun(you); Screen.tick(dt, you); if ((mapIn -= dt) < 0) { mapIn = 1 / 30; Screen.map(spy || you, Gifts.pings(Mystery.on ? Mystery.pings : Horde.on ? Horde.pings : MedKits.live ? [...pings, ...MedKits.pings()] : pings)); }
    }
    Camp.tick(dt, cam, you && ['play', 'count'].includes(G.state) ? you.eyeAt : null, G.state === 'end' && !Mystery.on ? null : campNoise); Storm.tick(dt); Butterflies.tick(dt, cam, G.fighters, G.state === 'title'); if (Net.host && Passengers.on && MATCH.includes(G.state) && (crowdIn -= dt) < 0) { crowdIn = .8; Net.crowd(Passengers.clocks()); } Passengers.tick(dt, cam, G.fighters, MATCH.includes(G.state)); Paint.drift(dt, cam.position, cheap); Paint.move(dt);
  }
  const MATCH = ['count', 'play', 'over']; let crowdIn = 0;
  const campNoise = what => { const g = Camp.grill; Sound.play[what]?.(g.x, g.z); };
  function draw() {
    const U = Look.U; U.time.value = G.time % 3600; if (World.night) Look.shine(cam.position, nightLights()); else if (Here.INSIDE) Look.shine(cam.position); const d = Paint.dots.material.uniforms.tall; d.value = R.domElement.height / 2 / Math.tan(cam.fov * Math.PI / 360) * .5; Paint.drawBalls(); Here.cull(cam.position); R.info.reset(); R.clear(); R.render(S, cam); if (['play', 'count', 'over', 'pause', 'book'].includes(G.state) && you) { R.clearDepth(); Hands.draw(R); if (Slobber.on) Slobber.draw(R, World.night); Gifts.draw(R); }
  }
  function frame(t) {
    requestAnimationFrame(frame); const ms = t - last; if (ms <= 0) return; last = t; if (G.manual || G.state === 'load') return; pace(ms); let dt = Math.min(ms / 1000, .05); if (slowFor > 0) { slowFor -= dt; if (slowFor <= 0) slow = 1; dt *= slow; }
    Controls.kind === 'pad' || G.state !== 'play' ? pollPad(dt) : 0; step(dt); draw(); if (shake > felt + .04) Controls.rumble(shake); felt = shake;
    if (G.state === 'play' && G.clock > 1.2 && !hushed && Controls.kind === 'pad' && Sound.on && Sound.state === 'suspended') { hushed = true; Screen.say('No sound? Click the game once, and it comes on.', 5); }
    const danger = G.state !== 'play' ? 0 : Horde.on ? Horde.danger : Math.max(0, ...G.fighters.map(f => f.brain && f !== you && !f.out && f.brain.target === you ? { fight: 1, chase: .6, cover: .7, search: .35 }[f.brain.state] || 0 : 0)); Sound.tick(dt, cam.position.x, cam.position.z, G.state === 'play' || G.state === 'count' ? (spy || you).yaw : G.state === 'zap' ? cam.rotation.y + Math.PI : Math.PI, danger, Camp.on ? Camp.grill : null, Gifts.wind);
  }
  function pollPad(dt) { if (G.state !== 'play') Controls.read(dt); }
  Object.defineProperties(G, Object.getOwnPropertyDescriptors({ start, begin, step, draw, toTitle, goTo, stage, choose, pause, resume, tag, shoot, take, put, hideGuns, theEnd, oops, strike, netBegin, netShot, netEnd, netLeft, netLost, get picked() { return pickd; }, get zapT() { return zapT; }, get zapped() { return zapped; }, get you() { return you; }, set you(v) { you = v; }, get level() { return level; }, set level(v) { rank(v); }, get rank() { return ranked(); }, get goal() { return goal; }, set goal(n) { if (inRange(n)) goal = n; }, show, get rankName() { return RANK[ranked()]; }, get night() { return World.night; }, get R() { return R; }, get S() { return S; }, get zoom() { return zoom; }, get quality() { return Q; }, get pill() { return pill; }, get saved() { return saved; }, get brig() { return brig; }, get watching() { return spy; }, get watchEyes() { return spyEyes; }, get watchOffer() { return watchOffer(); }, watchNext, watch, get won() { return won; }, set won(v) { won = v; }, keep, mine, flash, viewOf, project, cheap, alone, jolt: v => { shake = Math.max(shake, v); } }));
  return G;
})();
Game.start().catch(e => { console.error(e); trouble('The game would not start in this browser. Try the newest Chrome, Safari or Edge.'); });
