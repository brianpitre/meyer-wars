const Mystery = (() => {
  const TALK = 2.7, DAD = 3.7, LOOK = 2.3;
  const wait = () => new Promise(r => setTimeout(r, 0)), pick = a => a[Math.floor(Math.random() * a.length)], fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? ''), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  let scene, built = false, on = false, started = false, you, level, c = null, site = -1, start = null, clues = [], notes = null, talking = null, near = null, seen = null, place = '', pings = [], lastHint = '', hudAt = 0, scenes = null;
  const everyone = {}; let crowd = [];
  async function build(S, step = () => {}) {
    scene = S; for (let i = 0; i < NEIGHBORS.length; i++) { const g = NEIGHBORS[i], w = everyone[g.name] = new Folks.Walker(g); w.tint = g.tint; w.person.group.visible = false; scene.add(w.person.group); step((i + 1) / (NEIGHBORS.length + 1)); await wait(); }
    Clues.build(scene); await Strays.build(scene, wait); built = true; step(1);
  }
  const spots = () => Object.fromEntries(Object.entries(WORDS.places).filter(([k]) => Here.PLACES[k]));
  function begin(same) {
    you = Game.you; level = Game.level; on = Paths.calm = true; started = false; talking = near = null; place = ''; scenes = null; document.body.classList.add('mystery'); you.person.carry(null); Sound.mood = 'sneak';
    if (!same || !c) { invent(); notes = null; }
    notes = { heard: Object.fromEntries(c.suspects.map(n => [n, {}])), met: new Set(), out: new Set(), hot: new Set(), clues: [], guesses: c.guesses, blamed: [], hints: 0 }; lastHint = '';
    if (same) Camp.go(site, Game.R); Camp.rob(true); cast(); for (const q of clues) { q.found = false; Object.assign(q, q.spot); } Clues.set(clues); Strays.begin({ camp: { x: Here.SITES[site][0], z: Here.SITES[site][1] }, level, carry: clues.find(q => q.how === 'dog'), guard: clues.find(q => q.how === 'chickens') });
    you.body.put(start.x, start.y, start.z); you.yaw = start.yaw; you.pitch = -.06; Notebook.start(c.suspects.map(n => everyone[n]), Game.R); settle();
    if (same) { started = true; Screen.say([['Back to the start! ', '#FFD23F'], 'Your notes got zapped, too.'], 4); } else opening(0);
  }
  function invent() {
    const key = Game.mine('camp'), brothers = GUYS.filter(g => g !== you.guy).map(g => g.name), everybody = Object.fromEntries([...GUYS, ...NEIGHBORS].map(g => [g.name, { ...g.facts, player: !!g.paint }]));
    for (let k = 0; k < 6; k++) { site = Camp.move(Game.R, [], Game.saved[key] ?? -1); start = before(); if (start) break; } Game.keep(key, site); start ||= Paths.spot(Paths.near(...at(Camp.out(Camp.MAN.x, Camp.MAN.z + 4.5))));
    for (c = null; !c;) c = Case.make({ everybody, brothers, places: Here.SIGHTS, level, not: Game.saved.thief }); Game.keep('thief', c.thief);
    clues = hide(); for (const q of clues) q.spot = { x: q.x, y: q.y, z: q.z, held: false }; Case.script(c, spots(), { where: clues.filter(q => q.how !== 'trail').map(q => q.how === 'dog' ? { kind: 'dog' } : { kind: q.how, name: WORDS.places[q.place].name }) });
  }
  const at = ([x, z]) => [x, Here.ground(x, z), z];
  function before() {
    const [mx, mz] = Camp.out(Camp.MAN.x, Camp.MAN.z), my = Here.ground(mx, mz), b = new Body();
    for (const d of [2.9, 3.2, 2.6, 3.5]) for (const a of [0, .25, -.25, .5, -.5, .75, -.75]) { const [x, z] = Camp.out(Camp.MAN.x + Math.sin(a) * d, Camp.MAN.z + Math.cos(a) * d), y = Walk.floor(x, z, Here.ground(x, z) + .4, .2); b.put(x, y, z); if (Walk.push(b, .5, 1.72, .22) || Math.abs(y - my) > .8) continue; const e = V3(x, y + 1.6, z), t = V3(mx, my + 1.5, mz); if (!Touch.clear(e, t) || Hide.between(e, t) > .2) continue; const p = Paths.near(x, y, z); if (p < 0) continue; return { x, y, z, yaw: Math.atan2(mx - x, mz - z) }; }
    return null;
  }
  function good(p, room = .55) {
    const h = Touch.ray(p.x, p.y + .9, p.z, 0, -1, 0, 1.6); if (!h || h.ny < .965 || Math.abs(p.y + .9 - h.t - p.y) > .12) return 0; let tight = false; Touch.near(p.x, p.y + .75, p.z, room, () => { tight = true; }); if (tight || Hide.inside(V3(p.x, p.y + .5, p.z))) return 0;
    const kind = Here.FEET[h.kind] || 'dirt'; return kind === 'stone' ? 3 : kind === 'wood' ? 2 : 1;
  }
  function hide() {
    const left = c.clues.slice(), out = [], [cx, cz] = Here.SITES[site], grill = Camp.grill, take = want => { let i = left.findIndex(q => want.includes(q.kind)); if (i < 0) i = 0; return left.splice(i, 1)[0]; }, light = ['cloth', 'hand', 'hair'];
    out.push({ ...take(['shoes', 'wheels']), how: 'trail' }); const how = level === 'easy' ? shuffle(['look', pick(['dog', 'chickens'])]) : shuffle(['look', 'dog', 'chickens']);
    how.sort((a, b) => (b === 'dog') - (a === 'dog')); for (const h of how) { if (!left.length) break; if (h === 'dog' && !left.some(q => light.includes(q.kind))) out.push({ ...take([]), how: 'look' }); else out.push({ ...take(h === 'dog' ? light : h === 'chickens' ? ['snack'] : []), how: h }); } while (left.length) out.push({ ...take([]), how: 'look' });
    const used = [], far = (p, m) => used.every(q => dist(p, q) > m), first = out[0]; { let best = null, score = -1; for (let k = 0; k < 90; k++) { const p = Paths.around({ x: grill.x, y: start.y, z: grill.z }, 7.5, 15); if (!p) continue; const g = good(p); if (!g || dist(p, start) < 4) continue; const s = g + Math.random() * 1.5; if (s > score) { score = s; best = p; } } best ||= Paths.around(start, 5, 9) || start; const way = Paths.find(start, best, null, true) || [start, best], n = way.length, a = way[Math.max(0, n - 2)]; Object.assign(first, best, { way, yaw: Math.atan2(best.x - a.x, best.z - a.z) }); used.push(best); }
    const near = Object.entries(Here.PLACES).map(([key, p]) => ({ key, ...p, d: Math.hypot(p.x - cx, p.z - cz) })).sort((a, b) => a.d - b.d).slice(0, 5), order = shuffle(near);
    for (const q of out.slice(1)) {
      let best = null, score = -1; for (const p of order.filter(o => !out.some(e => e.place === o.key))) for (let k = 0; k < 40; k++) { const s = Paths.around(p, 1.2, p.far); if (!s || Math.hypot(s.x - cx, s.z - cz) < 6) continue; const g = good(s); if (!g || !far(s, 7)) continue; const v = g + Math.random() * 1.6 - p.d * .02; if (v > score) { score = v; best = { ...s, place: p.key }; } }
      if (!best) { const p = order[0]; best = { ...(Paths.around(p, 1, p.far) || p), place: p.key }; } Object.assign(q, { x: best.x, y: best.y, z: best.z, place: best.place, yaw: Math.random() * TAU }); used.push(best);
    }
    return out;
  }
  function cast() {
    for (const w of crowd) w.person.group.visible = false;
    crowd = c.suspects.map(n => { let w = everyone[n]; const f = Game.fighters.find(f => f.name === n); if (!w) { w = everyone[n] = new Folks.Walker(f.guy, f.person); w.tint = f.guy.paint; } else if (f) { w.person.hold(null); w.person.carry(w.guy.thing); } w.fresh(); w.painted = (b, hit, d) => painted(w, b, hit, d); return w; });
  }
  function settle() {
    const [cx, cz] = Here.SITES[site], camp = { x: cx, y: Here.ground(cx, cz), z: cz }, all = Object.values(Here.PLACES).map(p => ({ ...p, d: Math.hypot(p.x - cx, p.z - cz) })).filter(p => p.d < 58).sort((a, b) => a.d - b.d), open = shuffle(all.slice(0, 7));
    crowd.forEach((w, i) => { const mine = [open[i % open.length]]; while (mine.length < 3) { const more = Math.random() < .6 && all.length > 2 ? pick(all) : { ...(Paths.around(camp, 10, 32) || camp), far: 4 }; if (!mine.includes(more)) mine.push(more); } if (i >= open.length || !mine[0]) mine[0] = { ...(Paths.around(camp, 8, 30) || camp), far: 4 }; w.haunts = mine; w.leg = 0; w.next = stroll; const p = about(mine[0], w); w.put(p.x, p.y, p.z, p.yaw); w.face = p.yaw; });
  }
  function about(p, me) { let best = null; for (let k = 0; k < 14; k++) { const s = Paths.around(p, Math.min(1.3, p.far * .3), Math.max(2, p.far * .7)); if (!s) continue; best ||= s; if (crowd.some(w => w !== me && w.body && dist(w.body, s) < 1.7) || clues.some(q => dist(q, s) < 1.6) || dist(s, start) < 2.4) continue; best = s; break; } best ||= p; return { x: best.x, y: best.y, z: best.z, yaw: Math.random() < .5 ? Math.atan2(p.x - best.x, p.z - best.z) : Math.random() * TAU }; }
  function stroll(w) { w.leg = (w.leg + 1 + (Math.random() < .3)) % w.haunts.length; return about(w.haunts[w.leg], w); }
  function apart() {
    const b = you.body, all = crowd.filter(w => w.person.group.visible || dist(w.body, b) < 30);
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const p = all[i].body, q = all[j].body, dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || .01; if (d > .66 || Math.abs(p.y - q.y) > 1.5) continue; const k = (.66 - d) / 2 / d; nudge(p, -dx * k, -dz * k); nudge(q, dx * k, dz * k); }
    for (const w of all) { const p = w.body, dx = b.x - p.x, dz = b.z - p.z, d = Math.hypot(dx, dz) || .01; if (d > .74 || Math.abs(p.y - b.y) > 1.5) { w.pass = false; continue; } if ((b.vx * dx + b.vz * dz) / d < -.6 && w !== talking) w.makeWay(b); if (w.pressed > 1.2) w.pass = true; if (w.pass) continue; const k = (.74 - d) / d; nudge(b, dx * k, dz * k); }
  }
  const sight = new THREE.Frustum(), M4 = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(), 1.25), mid = V3();
  function people(dt, cam) {
    sight.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const me = Game.state === 'end' ? null : you;
    for (const w of crowd) { w.tick(dt, me, crowd); const b = w.body, d = Math.hypot(b.x - cam.position.x, b.z - cam.position.z); w.far = d; ball.center.set(b.x, b.y + .95, b.z); const see = d < 85 && sight.intersectsSphere(ball); w.person.group.visible = see; w.idle = (w.idle || 0) + dt; if (see || w.idle > .15 && d < 30) { w.pose(Math.min(w.idle, .1)); w.idle = 0; } }
    shades();
  }
  function shades() {
    const free = Game.fighters.filter(f => f !== you || Game.state === 'end').map(f => f.slot), l = crowd.filter(w => w.person.group.visible).sort((a, b) => a.far - b.far), third = l[2]?.far ?? 99; free.forEach((slot, i) => { const w = l[i]; if (!w) { Look.U.who.value[slot].w = 0; Look.U.push.value[slot].w = 0; return; } w.person.shadow(slot, clamp((third - w.far) / 1.2 + (l.length < 3 ? 1 : 0)) * smooth(46, 34, w.far)); });
    Shades.set([...l.slice(2).map(w => ({ x: w.body.x, y: w.body.y, z: w.body.z, tall: 1.65, wide: .24, dark: 1 })), ...l.slice(0, 2).map((w, i) => ({ x: w.body.x, y: w.body.y, z: w.body.z, tall: 1.65, wide: .24, dark: 1 - Look.U.who.value[free[i]].w })), ...Clues.shades(), ...Strays.shades()]);
  }
  function step(dt) {
    if (!started) Game.clock = 0; people(dt, Game.cam); apart(); Strays.tick(dt, you, talking ? null : crowd); Clues.tick(dt, Game.cam);
    if (talking) {
      const e = you.see(), t = talking === Camp.man ? Camp.person.eye : talking.person.eye, dx = t.x - e.x, dz = t.z - e.z, d = Math.hypot(dx, dz), k = 1 - Math.exp(-6 * dt); you.yaw = turn(0, you.yaw + turn(you.yaw, Math.atan2(dx, dz)) * k); you.pitch += (Math.atan2(t.y - e.y, d) - lower() - you.pitch) * k; near = null; Screen.offer('', '');
    } else { near = Notebook.showing ? null : reach(); Screen.offer(near ? near === Camp.man ? `talk to ${CAMPER.name}` : near.body ? `talk to ${near.name}` : 'look at the clue' : '', Controls.kind); }
    const b = you.body; let here = ''; for (const k in Here.PLACES) { const p = Here.PLACES[k]; if (Math.hypot(p.x - b.x, p.z - b.z) < p.far + (place === k ? 1 : 0) && Math.abs(p.y - b.y) < 3) { here = k; break; } } if (here !== place) { place = here; Notebook.where(here ? WORDS.places[here].name : ''); }
    if ((hudAt -= dt) < 0) { hudAt = .2; Notebook.hud({ found: notes.clues.length, clues: clues.length, heard: c.suspects.filter(heardAll).length, people: c.suspects.length, time: Game.clock }); }
    pings = [...crowd.map(w => ({ x: w.body.x, z: w.body.z, t: 1, hex: w.tint, hollow: heardAll(w.name) })), ...[...notes.hot].filter(q => !q.found).map(q => ({ ...(q.how === 'dog' ? Strays.thief() : q), t: 1, hex: '#C9EE5B', mark: '?' })), { x: Camp.grill.x, z: Camp.grill.z, t: 1, hex: '#F3DFA6', mark: '!' }];
  }
  const lower = () => { const a = innerWidth / innerHeight; return a < 1 ? .16 : .10; };
  function idle(dt) { people(dt, Game.cam); Strays.tick(dt, null); }
  function reach() {
    let best = null, score = 1e9; const b = you.body, e = you.see(), test = (what, x, y, z, far, tall) => {
      const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz); if (d > far || Math.abs(y - b.y) > 1.8) return; const a = Math.abs(turn(you.yaw, Math.atan2(dx, dz))); if (d > .9 && a > 1.05) return;
      const low = Math.atan2(y - e.y, d), high = Math.atan2(y + tall - e.y, d), off = you.pitch < low ? low - you.pitch : you.pitch > high ? you.pitch - high : 0, s = d * .35 + Math.hypot(a, off * .6) * 3 - (tall < 1 ? .7 * clamp(1.6 - Math.hypot(a, off) * 5) : 0); if (s < score) { score = s; best = what; } };
    for (const w of crowd) if (!w.sore) test(w, w.body.x, w.body.y, w.body.z, TALK, 1.75); { const [x, z] = Camp.out(Camp.MAN.x, Camp.MAN.z); test(Camp.man, x, Here.ground(x, z), z, DAD, 1.75); } for (const q of clues) if (!q.found && !(q.how === 'dog' && !Strays.dropped(q))) test(q, q.x, q.y, q.z, LOOK, .1); return best;
  }
  function use() { if (!on || Game.state !== 'play' || talking || Notebook.showing || !near) return; if (near === Camp.man) askDad(); else if (near.body) chat(near); else find(near); }
  const heardAll = n => { const h = notes.heard[n]; return h.where && h.saw && h.day; };
  function says(who, line, asks, { face = 'calm', more, picture } = {}) {
    if (talking && talking !== who && talking.body) talking.chat = false; talking = who; const sec = clamp(line.length * .045, .9, 5.5); if (who === Camp.man) Camp.speak(face, sec); else { who.chat = true; who.mood = face; who.speak(sec); }
    if (Controls.live) { Controls.live = false; Controls.letGo(); } Sound.play.word?.(); Notebook.talk({ name: who.name, tint: who.tint || '#F3DFA6', line, more, picture, asks, leave: asks.at(-1).stay ? null : hush });
  }
  function hush() { if (talking?.body) { talking.chat = false; talking.mood = ''; talking.still = .6; } if (talking === Camp.man) Camp.speak(null); talking = null; Notebook.close(); if (on && Game.state === 'play') { Controls.live = true; Controls.grab(); } }
  function chat(w) { const P = WORDS.people[w.name], met = notes.met.has(w.name); notes.met.add(w.name); Sound.play.pick(); menu(w, pick(met ? P.again : P.hello)); }
  function menu(w, line) {
    const h = notes.heard[w.name], asks = ['where', 'saw', 'day'].map(k => ({ text: WORDS.ask[k], done: h[k], go: () => { h[k] = true; const q = c.says[w.name]; if (k === 'saw' && ['look', 'dog', 'chickens'].includes(q?.kind)) { const x = clues.find(x => x.how === q.kind && (q.kind === 'dog' || WORDS.places[x.place].name === q.name)); if (x && !x.found) notes.hot.add(x); } menu(w, c.lines[w.name][k]); } })), next = asks.find(a => !a.done); asks.push({ text: WORDS.ask.bye, go: hush }); (next || asks[3]).first = true; says(w, line, asks);
  }
  function opening(i) { const last = i === WORDS.start.length - 1; says(Camp.man, fill(WORDS.start[i], { you: you.name }), [{ text: last ? WORDS.ask.begin : WORDS.ask.next, first: true, stay: true, go: () => { if (!last) return opening(i + 1); hush(); book(true); } }], { face: 'worry' }); }
  function askDad(line) {
    says(Camp.man, line || pick(WORDS.dad), [{ text: WORDS.ask.know, first: !line, go: accuse }, { text: fill(WORDS.ask.hint, { cost: clockWords(SETTINGS.hintCosts) }), go: hint }, { text: WORDS.ask.notYet, first: !!line, go: hush }], { face: 'worry' });
  }
  const clockWords = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function hint() {
    Game.clock += SETTINGS.hintCosts; notes.hints++; const H = WORDS.hint, all = [];
    for (const q of clues) if (!q.found && !notes.hot.has(q)) all.push([q.how === 'trail' ? H.trail : H[q.how === 'look' ? 'place' : q.how], { place: q.place && WORDS.places[q.place].name }, q]); for (const n of c.suspects) if (!notes.heard[n].where) all.push([H.person, { who: n }]);
    if (!all.length) for (const n of c.suspects) if (n !== c.thief && !notes.out.has(n)) all.push([H.ruled, { who: n, why: Case.why(c, n) }, null, n]);
    let line = '', tries = 0, h; do { h = all.length ? pick(all) : [H.none, {}]; line = fill(pick(h[0]), h[1]); } while (line === lastHint && ++tries < 12); lastHint = line; if (h[2] && h[2].how !== 'trail') notes.hot.add(h[2]); if (h[3]) notes.out.add(h[3]); askDad(line);
  }
  function find(q) {
    if (q.how === 'chickens' && Strays.guarding(q)) { Sound.play.cluck?.(q.x, q.z); Screen.say([[WORDS.animals.hens[0] + ' ', '#FFD23F'], WORDS.animals.hens[1]], 3); return; }
    q.found = true; notes.clues.push(q); notes.hot.delete(q); Clues.taken(q); Sound.play.take(); const [text, more] = WORDS.clue[q.kind][q.value], left = clues.length - notes.clues.length;
    Controls.live = false; Controls.letGo(); near = null; Screen.offer('', ''); Notebook.talk({ name: `Clue ${notes.clues.length} of ${clues.length}`, tint: '#C9EE5B', line: text, more: level === 'easy' ? more : '', picture: Clues.picture(q.kind, q.value), asks: [{ text: left ? 'Got it' : 'Got it. That’s all of them!', first: true, go: hush }], leave: hush }); if (q.how === 'chickens' || q.how === 'dog') Strays.done(q);
  }
  function book(first = false, page = 'notes') {
    if (Notebook.showing === 'book') return Notebook.back(); if (!on || Game.state !== 'play' || talking || Notebook.showing) return; Game.state = 'book'; Controls.live = false; Controls.letGo(); Sound.play.page?.(); Screen.offer('', '');
    const S = spots(), P = c.suspects.map(n => { const h = notes.heard[n], f = c.facts[n], said = ['where', 'saw', 'day'].filter(k => h[k]).map(k => Case.note(c, S, n, k)); return { name: n, tint: everyone[n].tint, said, wears: level === 'easy' ? looks(f) : '', out: notes.out.has(n), blamed: notes.blamed.includes(n) }; });
    Notebook.open({ first, rule: WORDS.rule, time: Game.clock, clues: clues.map((q, i) => { const f = notes.clues[i]; return f ? { kind: f.kind, value: f.value, text: WORDS.clue[f.kind][f.value][0], more: level === 'easy' ? WORDS.clue[f.kind][f.value][1] : '' } : null; }), people: P, cross: n => { notes.out.has(n) ? notes.out.delete(n) : notes.out.add(n); return notes.out.has(n); }, start: page, map: { you, dad: Camp.grill, crowd, hot: [...notes.hot].filter(q => q.how !== 'dog'), heard: heardAll, near: nearby }, leave: () => { Game.state = 'play'; started = true; Controls.live = true; Controls.grab(); } });
  }
  function nearby(b) { let best = null, d = 1e9; for (const k in Here.PLACES) { const p = Here.PLACES[k], e = Math.hypot(p.x - b.x, p.z - b.z) - p.far; if (e < d && Math.abs(p.y - b.y) < 4) { d = e; best = k; } } if (!best || d > 14) return 'Out for a walk.'; const t = d < 0 ? WORDS.places[best].at : `near ${WORDS.places[best].name}`; return t[0].toUpperCase() + t.slice(1) + '.'; }
  const looks = f => { const W = WORDS.looks; return [W.hair[f.hair], W.cloth[f.cloth], W.shoes[f.shoes], W.hand[f.hand]].join(' '); };
  function accuse() { says(Camp.man, WORDS.who, [...c.suspects.map(n => ({ text: n, face: n, tint: everyone[n].tint, out: notes.out.has(n), go: () => sure(n) })), { text: WORDS.ask.notYet, first: true, go: hush }], { face: 'worry' }); }
  function sure(n) { says(Camp.man, fill(WORDS.sure, { who: n, left: notes.guesses === 1 ? 'only one guess' : `${notes.guesses} guesses` }), [{ text: `Yes. It was ${n}.`, go: () => name(n) }, { text: WORDS.ask.think, first: true, go: accuse }], { face: 'worry' }); }
  function name(n) {
    const w = everyone[n], right = n === c.thief; notes.guesses--; notes.blamed.push(n); Notebook.close(); Game.flash(); bring(w); Game.log?.('named', n, right);
    if (right) { const P = WORDS.people[n]; Sound.play.win(); Clues.set([]); return play([[Camp.man, pick(WORDS.right), 'joy'], [w, P.caught[0], 'caught'], [w, P.caught[1], 'caught'], [Camp.man, WORDS.forgive, 'grin', () => { Camp.rob(false); }]], () => finish(true)); }
    Game.clock += SETTINGS.wrongCosts; notes.out.add(n); Sound.play.uhoh(); const over = !notes.guesses;
    play([[w, WORDS.people[n].notMe, 'worry'], over ? [Camp.man, WORDS.pizza, 'worry'] : [Camp.man, `${pick(WORDS.wrong)} ${notes.guesses === 1 ? 'You’ve got one guess left.' : `You’ve got ${notes.guesses} guesses left.`}`, 'worry']], () => over ? finish(false) : hush());
  }
  function play(lines, then, i = 0) { const [who, line, face, just] = lines[i], last = i === lines.length - 1; just?.(); says(who, line, [{ text: last && then ? (Game.won || c.thief === notes.blamed.at(-1) ? 'Let’s eat!' : notes.guesses ? 'Back to work.' : 'Pizza it is.') : WORDS.ask.next, first: true, stay: true, go: () => last ? then() : play(lines, then, i + 1) }], { face }); }
  function bring(w) {
    const b = new Body(), e = you.see().clone(); for (const [x, z] of [[-.25, .70], [1.75, .75], [-.55, 1.15], [2.1, 1.25], [-.2, 1.7], [1.7, 1.8], [-1.1, 1.7], [2.7, 1.4]]) { const [X, Z] = Camp.out(x, z), y = Walk.floor(X, Z, Here.ground(X, Z) + .4, .2); b.put(X, y, Z); if (Walk.push(b, .36, 1.72, .22) || Math.hypot(X - you.body.x, Z - you.body.z) < 1.3 || !Touch.clear(e, V3(X, y + 1.5, Z)) || crowd.some(o => o !== w && Math.hypot(X - o.body.x, Z - o.body.z) < .95)) continue; w.put(X, y, Z, Math.atan2(you.body.x - X, you.body.z - Z)); w.wait = 6; w.face = undefined; return; }
    const p = Paths.around(you.body, 1.6, 3); if (p) w.put(p.x, p.y, p.z, Math.atan2(you.body.x - p.x, you.body.z - p.z));
  }
  function finish(win) {
    const t = Game.clock, key = `${Game.mine('best')}-${level}`, was = Game.saved[key], fast = win && (!was || t < was), T = everyone[c.thief]; if (fast) Game.keep(key, t); Game.won = win; if (talking?.body) { talking.chat = false; talking.mood = ''; } talking = null; Notebook.close(); Camp.speak(null); Camp.rob(!win); Game.state = 'end'; Controls.live = false; Controls.letGo(); Game.flash(); Paint.clear(); Clues.set([]); Strays.end(); Screen.offer('', ''); { const me = new Folks.Walker(you.guy, you.person); me.tint = you.guy.paint; crowd = Supper.start([me, T, ...crowd.filter(w => w !== T)]); for (const w of crowd) w.mood = win ? 'joy' : 'grin'; Strays.supper(Supper.shot, crowd.map(w => w.body)); }
    Screen.mode('end'); Screen.$('game').style.setProperty('--you', you.guy.paint); Screen.ending(win, win ? WORDS.solved.replace('{who}', c.thief) : WORDS.unsolved.replace('{who}', c.thief), [['Time', clockWords(t)], ['Clues', `${notes.clues.length} of ${clues.length}`], ['Hints', String(notes.hints)], ['Wrong guesses', String(notes.blamed.filter(n => n !== c.thief).length)]], fast && was ? `Your fastest case on ${{ easy: 'Easy', medium: 'Medium', hard: 'Hard' }[level]}!` : '', { word: win ? 'Case closed!' : 'Pizza night!', tell: Case.solution(c, spots()) });
    Sound.mood = win ? 'title' : 'off'; if (!win) Sound.play.lose(); Game.log?.('end', win, t); setTimeout(() => { if (Game.state === 'end') Screen.$('again').focus({ preventScroll: true }); }, 60);
  }
  function after(dt) { Supper.tick(dt, Game.cam); Supper.chatter(dt, crowd); people(dt, Game.cam); Strays.tick(dt, null); }
  function over() { if (!on) return; on = Paths.calm = false; talking = near = null; document.body.classList.remove('mystery'); Notebook.close(); Notebook.where(''); Supper.stop(); Clues.set([]); Strays.end(true); Shades.set([]); Camp.rob(false); Camp.speak(null); for (const w of crowd) { w.painted = null; if (w.guy.paint) w.person.carry(null); w.person.group.visible = false; } crowd = []; pings = []; for (const s of [0, 1, 2]) { Look.U.who.value[s].w = 0; Look.U.push.value[s].w = 0; } }
  let spotted = 0; function painted(w, b, hit, d) {
    Paint.burst(hit.x, hit.y, hit.z, -d.x, -d.y, -d.z, b.color, 20, 3.4, .024); Sound.play.splat(hit.x, hit.z, 1.1); w.person.mark(w.marks++ % 3, hit, you.guy.paint, .085); w.flinch = 1; if (Game.state !== 'play') return; if (!w.sore) { Screen.say([[w.name + ': ', mixHex(w.tint, '#ffffff', .3)], WORDS.people[w.name].ouch], 2.8); Sound.play.hey?.(w.body.x, w.body.z); } w.sore = 9; w.still = 0; w.speak(1.6); if (w.state === 'stand') w.wait = .8;
  }
  function landed(x, y, z) { Strays.landed(x, y, z); }
  return { build, begin, over, step, idle, after, use, book, landed, hush, reach, get built() { return built; }, get on() { return on; }, get busy() { return !!talking || !!Notebook.showing; }, get strays() { return Strays.near; }, get known() { return [...crowd, ...Strays.list]; }, get pings() { return pings; }, get crowd() { return crowd; }, get clues() { return clues; }, get notes() { return notes; }, get case() { return c; }, get near() { return near; }, get talking() { return talking; }, everyone, chat, find, accuse, name, askDad, good, get start() { return start; } };
})();
