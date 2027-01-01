const Net = (() => {
  const VERSION = 6, MOST = 2, RATE = 1 / 30, r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
  const N = { on: false, host: false, guest: false, peers: [], seat: -1, met: false, lead: false, ready: false, seen: [], ice: [{ urls: 'stun:stun.cloudflare.com:3478' }], sent: 0, heard: 0, lag: -1, note: '', tell() {} };
  const OLD = 'The screens have different versions of the game. Reload all of them and try again.', FULL = 'That game already has all its players.', LATE = 'That game has already started. Ask for a new code when it is over.', nap = ms => new Promise(r => setTimeout(r, ms));
  let since = 0, told = []; const peers = N.peers, met = () => peers.filter(p => p.met), sum = () => { N.met = met().length > 0; N.ready = N.met && met().every(p => p.ready); };
  const who = () => N.host ? [Game.picked, ...met().map(p => p.seat)] : told, mates = () => who().filter(i => i !== (N.host ? Game.picked : N.seat)), late = () => met().filter(p => !p.ready).map(p => p.seat);
  const F = i => Game.fighters[i], spare = () => [0, 1, 2].find(i => i !== Game.picked && !peers.some(p => p.seat === i)) ?? -1;
  const shared = (key = Game.pill) => !World.PLAY[key].mystery, versus = (key = Game.pill) => shared(key) && !World.PLAY[key].horde;
  const send = (kind, d, sure = true, to) => { const text = JSON.stringify([kind, d]); for (const p of to ? [to] : peers) { N.sent++; p.link.send(text, sure); } }, pass = (kind, d, from, sure) => { for (const p of met()) if (p !== from) send(kind, d, sure, p); };
  const MATCH = ['count', 'play', 'over'];
  function got(text, p = peers[0]) { let m; try { m = JSON.parse(text); } catch { return; } const h = p && Array.isArray(m) && hear[m[0]]; if (h) { N.heard++; p.heardAt = performance.now(); h(m[1], p); } }
  function open(link, role) {
    if (role === 'guest' || !N.host) { shut(); N.on = true; N.host = role === 'host'; N.guest = !N.host; N.seen = []; N.note = ''; N.lag = -1; since = 0; wanted = null; }
    peers.push(link.peer = { link, seat: -1, met: false, ready: false, said: '', asked: 0, heardAt: performance.now() }); if (N.guest) pick(Game.picked);
  }
  function cut(p, later) { const l = p.link, end = () => { try { l.close?.(); } catch {} }; l.peer = null; peers.splice(peers.indexOf(p), 1); if (later) setTimeout(end, 400); else end(); }
  function shut(later) { const had = peers.length; for (const p of [...peers]) cut(p, later); N.on = N.host = N.guest = N.met = N.ready = N.lead = false; N.seat = -1; told = []; if (had) N.tell('out'); }
  function close(why = '') { const was = N.on, met = N.met; if (was) send('bye', 0); shut(true); N.note = why; if (was) Game.netLost(why, met); }
  function lose(p) {
    if (!peers.includes(p)) return; const was = N.met, i = p.seat;
    if (N.host && peers.length > 1) { cut(p); sum(); if (p.met) { send('left', i); Game.netLeft(i); lobby(); } return N.tell('left', p.met ? i : -1); }
    shut(); N.note = `${p.met ? GUYS[i].name : 'The other player'} left the game.`; Game.netLost(N.note, was);
  }
  function refuse(p, why) { send('no', why, true, p); cut(p, true); sum(); if (!peers.length) { shut(); N.tell('out'); } }
  function lobby(asked) {
    const here = Game.state === 'title'; if (!N.host || !N.met || !here && !(asked && Game.state === 'end')) return;
    for (const p of met()) if (p.seat === Game.picked) p.seat = spare();
    let news = false; const all = who(); for (const p of met()) { const now = [Game.pill, Game.rank, Game.goal, p.seat, ...all].join(); if (now === p.said || !here && p !== asked) continue; news = true; p.said = now; p.ready = false; send('set', { v: VERSION, map: Game.pill, level: Game.rank, hits: Game.goal, who: all, you: p.seat }, true, p); }
    sum(); if (news) N.tell('wait');
  }
  const pick = i => send('hi', { v: VERSION, guy: i });
  let wanted = null, busy = false;
  async function follow() {
    if (busy) return; busy = true;
    try { while (wanted && N.guest) { const d = wanted; wanted = null; N.lead = true; try { if (Game.state !== 'title') Game.toTitle(); if (Game.pill !== d.map) await Game.goTo(d.map); if (!N.guest) break; if (Game.rank !== d.level) Game.level = d.level; Game.goal = d.hits; N.seat = d.you; if (Game.picked !== d.you) Game.choose(d.you, false); } finally { N.lead = false; }
      if (!wanted) { N.ready = Game.pill === d.map && Game.rank === d.level && Game.goal === d.hits && Game.state === 'title'; send('ok', { map: Game.pill, level: Game.rank, hits: Game.goal, guy: Game.picked, cheap: !!Game.cheap }); Game.show(); N.tell('ready'); } } }
    finally { busy = false; }
  }
  const hear = {
    hi(d, p) {
      if (!N.host) return; if (d.v !== VERSION) { refuse(p, 'version'); N.note = OLD; return N.tell('odd', OLD); }
      const on = !['title', 'load', 'end'].includes(Game.state); if (!p.met && (on || met().length >= MOST)) return refuse(p, on ? 'late' : 'full'); if (on) return;
      if ([0, 1, 2].includes(d.guy) && d.guy !== Game.picked) { const other = peers.find(q => q !== p && q.seat === d.guy); if (!other) p.seat = d.guy; else if (p.seat >= 0 && Game.state === 'title') { other.seat = p.seat; p.seat = d.guy; } } if (p.seat < 0) p.seat = spare();
      const first = !p.met; p.met = true; p.said = ''; sum();
      if (!shared()) Game.goTo(World.PLAY[Game.pill].map);
      lobby(p); N.tell(first ? 'in' : 'wait', p.seat);
    },
    set(d, p) { if (!N.guest) return; if (d.v !== VERSION) return close(OLD); const first = !N.met; N.met = p.met = true; N.ready = false; told = d.who; p.seat = d.who[0]; N.seat = d.you; wanted = d; N.tell(first ? 'in' : 'wait', p.seat); follow(); },
    ok(d, p) { if (N.host) { p.ready = d.map === Game.pill && d.level === Game.rank && d.hits === Game.goal && d.guy === p.seat && shared(); p.cheap = !!d.cheap; sum(); N.tell('ready'); } },
    no(why) { if (N.guest) close({ version: OLD, late: LATE }[why] || FULL); },
    bye(d, p) { lose(p); },
    left(i) { if (N.guest) { told = told.filter(j => j !== i); Game.netLeft(i); N.tell('left', i); } },
    go(d) { if (N.guest) { told = d.who; N.seen = []; Game.netBegin(d); } },
    p(d, p) {
      const t = Game.time, mine = d[1].filter(a => N.guest || a[0] === p.seat); for (const a of mine) N.seen[a[0]] = { x: a[1], y: a[2], z: a[3], vx: a[4], vz: a[5], yaw: a[6], pitch: a[7], crouch: a[8], on: !!a[9], held: a[10], paint: a[11], gift: a[12], hp: a[13], how: a[14], at: t };
      if (N.guest) { if (Game.state === 'play') Game.clock = d[0]; } else if (mine.length && MATCH.includes(Game.state)) pass('p', [r2(Game.clock), mine], p, false);
    },
    s(d, p) { const f = F(d[0]); if (!f || !f.net || N.host && d[0] !== p.seat) return; Game.netShot(f, { x: d[1], y: d[2], z: d[3], vx: d[4], vy: d[5], vz: d[6], gun: d[7], first: !!d[8] }); if (N.host) pass('s', d, p); },
    c(d, p) { if (!N.host) return; const who = F(d[0]), by = F(p.seat); if (who && by && who !== by && GUNS[d[5]]) Game.tag(who, by, { x: d[1], y: d[2], z: d[3], p: d[4] }, { gun: d[5], color: by.color, shot: d[9] }, V3(d[6], d[7], d[8]), 'claim'); },
    t(d) { if (!N.guest) return; const who = F(d[0]), by = F(d[1]); if (who && by) Game.tag(who, by, { x: d[2], y: d[3], z: d[4], p: d[5] }, { gun: d[6], color: by.color }, V3(d[7], d[8], d[9]), true); },
    cz(d, p) { if (!N.host) return; const by = F(p.seat); if (by) Game.oops(by, { x: d[0], y: d[1], z: d[2], bone: d[3] }, { gun: d[4], color: by.color }, V3(d[5], d[6], d[7]), 'claim'); },
    z(d) { if (!N.guest) return; const by = F(d[0]); if (by) Game.oops(by, { x: d[1], y: d[2], z: d[3], bone: d[4] }, { gun: d[5], color: by.color }, V3(d[6], d[7], d[8]), true); },
    cy(d, p) { if (!N.host) return; const by = F(p.seat); if (by && PASSENGERS[d[0]] && GUNS[d[5]]) Game.strike(by, d[0], { x: d[1], y: d[2], z: d[3], p: d[4] }, { gun: d[5], color: by.color }, V3(d[6], d[7], d[8]), 'claim'); },
    y(d) { if (!N.guest) return; const by = F(d[0]); if (by && PASSENGERS[d[1]]) Game.strike(by, d[1], { x: d[3], y: d[4], z: d[5], p: d[6] }, { gun: d[7], color: by.color }, V3(d[8], d[9], d[10]), true, d[2]); },
    u(d) { if (N.guest) Passengers.agree(d); },
    g(d) { if (!N.guest) return; const h = Game.hidden.find(h => h.id === d[0]); if (!h) return; if (d[2] >= 0) Game.take(F(d[2]), h, true); else Game.put(h, d[1] < 0 ? null : d[1]); },
    k(d, p) { if (!N.host) return; const h = Game.hidden.find(h => h.id === d[0]), f = F(p.seat); if (h && !h.gone && f && !f.out && Game.state === 'play' && Math.hypot(h.x - f.body.x, h.z - f.body.z) < 2.6) Game.take(f, h); },
    b(d) { if (!N.guest) return; if (d.length > 2) Gifts.told(...d); else Gifts.got(...d); },
    m(d) { if (N.guest) MedKits.got(d[0], d[1]); },
    h(d, p) { const f = F(d[0]); if (!f || !f.net || N.host && d[0] !== p.seat || !MATCH.includes(Game.state)) return; Gifts.warp(f, d.slice(1, 4), { x: d[4], y: d[5], z: d[6], yaw: d[7] }); if (N.host) pass('h', d, p); },
    e(d) { if (N.guest) Game.netEnd(F(d[0]), F(d[1])); },
    d(d) { if (N.guest) Crew.picture(d); },
    v(d) { if (N.guest) Crew.news(d); },
    w(d, p) { if (N.host) Horde.asked(F(p.seat), d); },
    q(d, p) { send('a', d, false, p); },
    a(d) { N.lag = Math.max(0, Math.round((performance.now() - d) / 2)); },
  };
  const QUIET = 20000;
  function pulse() { const t = performance.now(); for (const p of [...peers]) { if (t - p.asked < 1000) continue; p.asked = t; send('q', Math.round(t), false, p); if (N.guest && !p.met) pick(Game.picked); if (!p.link.patient && t - p.heardAt > QUIET) lose(p); } return N.on; }
  function tick(dt) {
    if (!N.on || !pulse() || !MATCH.includes(Game.state) || (since += dt) < RATE) return; since = 0; const out = [];
    for (const f of Game.fighters) if (!f.net && !f.gone) { const b = f.body; out.push([f.slot, r2(b.x), r2(b.y), r2(b.z), r2(b.vx), r2(b.vz), r3(f.yaw), r3(f.pitch), r2(b.crouch), b.on ? 1 : 0, f.held, Math.max(0, f.paint | 0), Gifts.about(f), ...(Crew.on ? Crew.about(f) : [])]); }
    send('p', [r2(Game.clock), out], false);
  }
  const say = {
    go: d => { for (const p of peers) p.said = ''; N.seen = []; send('go', { ...d, who: who() }); },
    shot: (f, b, first) => send('s', [f.slot, r2(b.x), r2(b.y), r2(b.z), r2(b.vx), r2(b.vy), r2(b.vz), b.gun, first ? 1 : 0]),
    claim: (who, hit, b, d) => send('c', [who.slot, r2(hit.x), r2(hit.y), r2(hit.z), who.person.spot(hit).map(r3), b.gun, r3(d.x), r3(d.y), r3(d.z), b.shot | 0]),
    tagged: (who, by, hit, b, d, p) => send('t', [who.slot, by.slot, r2(hit.x), r2(hit.y), r2(hit.z), p ? p.map(r3) : null, b.gun, r3(d.x), r3(d.y), r3(d.z)]),
    claimZap: (hit, b, d) => send('cz', [r2(hit.x), r2(hit.y), r2(hit.z), hit.bone, b.gun, r3(d.x), r3(d.y), r3(d.z)]),
    zap: (by, hit, b, d) => send('z', [by.slot, r2(hit.x), r2(hit.y), r2(hit.z), hit.bone, b.gun, r3(d.x), r3(d.y), r3(d.z)]),
    claimStrike: (id, hit, b, d) => send('cy', [id, r2(hit.x), r2(hit.y), r2(hit.z), hit.p.map(r3), b.gun, r3(d.x), r3(d.y), r3(d.z)]),
    struck: (by, id, hit, b, d) => send('y', [by.slot, id, by.strikes, r2(hit.x), r2(hit.y), r2(hit.z), hit.p ? hit.p.map(r3) : null, b.gun, r3(d.x), r3(d.y), r3(d.z)]),
    crowd: d => send('u', d, false),
    took: (f, h) => send('g', [h.id, -1, f.slot]),
    put: h => send('g', [h.id, h.gone ? -1 : h.spot, -1]),
    want: h => send('k', [h.id]),
    medKit: (k, f) => send('m', [k.i, f.slot]),
    star: (s, f, out) => send('b', out ? [s.i, -1] : f ? [s.i, f.slot] : [s.i, r2(s.x), r2(s.y), r2(s.z)]),
    hole: (f, at, to) => send('h', [f.slot, ...at.map(r2), r2(to.x), r2(to.y), r2(to.z), r3(to.yaw)]),
    over: (winner, by) => send('e', [winner.slot, by.slot]),
    picture: d => send('d', d, false),
    news: d => send('v', d),
    wish: d => send('w', d),
  };
  function pipe(role) { const link = { out: [], patient: true, send(text) { link.out.push(text); }, got(text) { got(text, link.peer); } }; N.out = link.out; open(link, role); return link; }
  async function rtc(role) {
    const pc = new RTCPeerConnection({ iceServers: N.ice }), link = { pc, sure: null, fast: null, close() { try { pc.close(); } catch {} } }; let done; const opened = new Promise(r => { done = r; });
    pc.addEventListener('connectionstatechange', () => { if (pc.connectionState === 'failed') done(false); }); link.up = async ms => await Promise.race([opened, nap(ms).then(() => false)]) || !!link.peer;
    const gathered = () => new Promise(done => { if (pc.iceGatheringState === 'complete') return done(); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') done(); }); setTimeout(done, 3000); });
    const hook = ch => {
      ch.onmessage = e => { if (link.peer) got(e.data, link.peer); }; if (ch.label !== 'sure') { link.fast = ch; return; }
      let up = false; const ready = () => { if (!up) { up = true; open(link, role); done(true); } };
      link.sure = ch; ch.onopen = ready; ch.onclose = () => { if (link.peer) lose(link.peer); }; if (ch.readyState === 'open') ready();
    };
    link.send = (text, sure) => { const ch = !sure && link.fast && link.fast.readyState === 'open' ? link.fast : link.sure; if (ch && ch.readyState === 'open') ch.send(text); };
    if (role === 'guest') { hook(pc.createDataChannel('fast', { ordered: false, maxRetransmits: 0 })); hook(pc.createDataChannel('sure')); await pc.setLocalDescription(await pc.createOffer()); await gathered(); link.offer = pc.localDescription.sdp; link.accept = sdp => pc.setRemoteDescription({ type: 'answer', sdp }); }
    else { pc.ondatachannel = e => hook(e.channel); link.answer = async sdp => { await pc.setRemoteDescription({ type: 'offer', sdp }); await pc.setLocalDescription(await pc.createAnswer()); await gathered(); return pc.localDescription.sdp; }; }
    return link;
  }
  async function ask(what, d) {
    const cut = new AbortController(), t = setTimeout(() => cut.abort(), 8000);
    try { const r = await fetch(SETTINGS.rooms + '/' + what, { method: 'POST', body: JSON.stringify(d), signal: cut.signal, cache: 'no-store', credentials: 'omit', keepalive: what === 'close' }), j = await r.json(); return j && typeof j === 'object' ? j : { no: 'line' }; } catch { return { no: 'line' }; } finally { clearTimeout(t); }
  }
  async function insist(what, d) { let r; for (let i = 0; i < 4; i++) { r = await ask(what, d); if (r.no !== 'line' && r.no !== 'oops') break; await nap(600); } return r; }
  const LONG = 15000;
  function invite(tell) {
    let on = true, room = null, link = null; const say = (how, more) => { if (on) tell(how, more); }, end = how => { say(how); on = false; };
    const stop = () => { const l = link; link = null; if (l && !l.peer) l.close(); if (N.host) for (const p of [...peers]) if (!p.met) refuse(p, 'full'); if (!on) return; on = false; if (room) ask('close', room); };
    async function meet(w) {
      if (link && !link.peer) link.close(); say('meeting'); let l = null;
      try { l = link = await rtc('host'); const answer = await l.answer(w.offer); if (!on || link !== l) return l.close(); if (!(await insist('answer', { ...room, id: w.id, answer })).no && await l.up(LONG)) { if (link === l) link = null; return; } } catch (e) { console.warn(e); }
      if (!l?.peer) l?.close(); if (link === l) { link = null; say('missed'); }
    }
    (async () => {
      const r = await insist('host', {}); if (r.code) room = { code: r.code, key: r.key }; if (!on) { if (room) ask('close', room); return; } if (!room) return end(r.no === 'busy' ? 'busy' : 'none');
      say('code', room.code); let last = '', lost = 0;
      while (on) {
        await nap(1000); if (!on) return; const w = await ask('wait', room); if (!on) return; if (w.no === 'code') { if (link) continue; return end('out'); }
        if (w.no) { if (++lost === 3) say('line'); continue; } if (lost > 2) say('code', room.code); lost = 0; if (w.offer && w.id !== last) { last = w.id; meet(w); }
      }
    })();
    return { stop };
  }
  function join(code, tell) {
    let on = true, link = null, there = false, away = false, lost = 0, answer = ''; const seat = { code, key: [...crypto.getRandomValues(new Uint8Array(18))].map(b => b.toString(16).padStart(2, '0')).join('') };
    const stop = () => { if (!link?.peer) link?.close(); else if (!N.met) close(); if (!on) return; on = false; if (there) ask('close', seat); }, end = how => { if (!on) return; stop(); tell(how); };
    const enter = async () => { let waited = false; for (const t0 = Date.now(); ;) { const r = await insist('join', { ...seat, offer: link.offer }); if (r.no === 'code' && waited) return { no: 'closed' }; if (r.no !== 'full' || !on || Date.now() - t0 > LONG + 9000) { if (waited && on && !r.no) tell('looking'); return r; } waited = true; tell('queue'); await nap(2000); if (!on) return r; } };
    (async () => {
      tell('looking'); if (typeof RTCPeerConnection === 'undefined') return end('old'); link = await rtc('guest'); if (!on) return link.close();
      let r = await enter(); if (!r.no) there = true; if (!on) { if (there) ask('close', seat); return; } if (r.no) return end(r.no);
      while (!answer) {
        await nap(700); if (!on) return; r = await ask('pick', seat); if (!on) return;
        if (r.no === 'seat') { r = await enter(); if (!on) return; if (r.no) return end(r.no); } else if (r.no === 'code') return end('closed'); else if (r.no) { if (++lost > 8) return end('line'); } else { lost = 0; answer = r.answer || ''; if (!answer && !!r.away !== away) { away = !!r.away; tell(away ? 'away' : 'looking'); } }
      }
      tell('meeting'); await link.accept(answer); if (await link.up(LONG)) { on = false; ask('close', seat); } else end('missed');
    })().catch(e => { console.warn(e); end('missed'); });
    return { stop };
  }
  addEventListener('pagehide', e => { if (!e.persisted && N.on) send('bye', 0); });
  return Object.defineProperties(Object.assign(N, say, { VERSION, open, close, lobby, pick, got, tick, pipe, rtc, invite, join, shared, versus, where: slot => N.seen[slot] }), { who: { get: who }, mates: { get: mates }, late: { get: late }, cheap: { get: () => met().some(p => p.cheap) } });
})();
