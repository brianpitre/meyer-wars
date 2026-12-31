const Net = (() => {
  const VERSION = 1, RATE = 1 / 30, r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
  const N = { on: false, host: false, guest: false, link: null, seat: -1, mate: -1, met: false, lead: false, ready: false, seen: [], ice: [{ urls: 'stun:stun.cloudflare.com:3478' }], sent: 0, heard: 0, note: '', tell() {} };
  const OLD = 'The two screens have different versions of the game. Reload both and try again.', nap = ms => new Promise(r => setTimeout(r, ms));
  let since = 0, said = '', asked = 0, heardAt = 0;
  const F = i => Game.fighters[i], other = () => [0, 1, 2].find(i => i !== Game.picked);
  const versus = (key = Game.pill) => { const p = World.PLAY[key]; return !p.horde && !p.mystery; };
  const send = (kind, d, sure = true) => { if (N.link) { N.sent++; N.link.send(JSON.stringify([kind, d]), sure); } };
  function got(text) { let m; try { m = JSON.parse(text); } catch { return; } const h = Array.isArray(m) && hear[m[0]]; if (h) { N.heard++; heardAt = performance.now(); h(m[1]); } }
  function open(link, role) { shut(); N.link = link; N.on = true; N.host = role === 'host'; N.guest = !N.host; N.seat = N.mate = -1; N.met = N.ready = false; N.seen = []; N.note = ''; N.lag = -1; since = 0; said = ''; wanted = null; asked = 0; heardAt = performance.now(); if (N.guest) pick(Game.picked); }
  function shut(later) { const l = N.link, end = () => { try { l.close?.(); } catch {} }; N.link = null; N.on = N.host = N.guest = N.met = N.ready = N.lead = false; N.seat = N.mate = -1; if (l) { if (later) setTimeout(end, 400); else end(); N.tell('out'); } }
  function close(why = '') { const was = N.on, met = N.met; if (was) send('bye', 0); shut(true); N.note = why; if (was) Game.netLost(why, met); }
  function lobby(asked) { if (!N.host || N.seat < 0 || Game.state !== 'title' && !(asked && Game.state === 'end')) return; if (N.seat === Game.picked) N.seat = other(); N.mate = N.seat; const now = [Game.pill, Game.rank, Game.picked, N.seat].join(); if (now === said) return; said = now; N.ready = false; send('set', { v: VERSION, map: Game.pill, level: Game.rank, host: Game.picked, you: N.seat }); N.tell('wait'); }
  const pick = i => send('hi', { v: VERSION, guy: i });
  let wanted = null, busy = false;
  async function follow() {
    if (busy) return; busy = true;
    try { while (wanted && N.guest) { const d = wanted; wanted = null; N.lead = true; try { if (Game.state !== 'title') Game.toTitle(); if (Game.pill !== d.map) await Game.goTo(d.map); if (!N.guest) break; if (Game.rank !== d.level) Game.level = d.level; N.seat = d.you; if (Game.picked !== d.you) Game.choose(d.you, false); } finally { N.lead = false; }
      if (!wanted) { N.ready = Game.pill === d.map && Game.rank === d.level && Game.state === 'title'; send('ok', { map: Game.pill, level: Game.rank, guy: Game.picked }); N.tell('ready'); } } }
    finally { busy = false; }
  }
  const hear = {
    hi(d) {
      if (!N.host) return; if (d.v !== VERSION) { send('no', 'version'); return close(OLD); }
      if (N.met && !['title', 'load', 'end'].includes(Game.state)) return;
      if ([0, 1, 2].includes(d.guy) && d.guy !== Game.picked) N.seat = d.guy; else if (N.seat < 0) N.seat = other();
      const first = !N.met; N.met = true; said = '';
      if (!versus()) Game.goTo(World.PLAY[Game.pill].map);
      lobby(true); N.tell(first ? 'in' : 'wait');
    },
    set(d) { if (!N.guest) return; if (d.v !== VERSION) return close(OLD); const first = !N.met; N.met = true; N.ready = false; N.mate = d.host; N.seat = d.you; wanted = d; N.tell(first ? 'in' : 'wait'); follow(); },
    ok(d) { if (N.host) { N.ready = d.map === Game.pill && d.level === Game.rank && d.guy === N.seat && versus(); N.tell('ready'); } },
    no(why) { close(why === 'version' ? OLD : 'That game could not be joined.'); },
    bye() { const was = N.on, met = N.met; shut(); N.note = 'The other player left the game.'; if (was) Game.netLost(N.note, met); },
    go(d) { if (N.guest) Game.netBegin(d); },
    p(d) { const t = Game.time; for (const a of d[1]) { if (N.host && a[0] !== N.seat) continue; N.seen[a[0]] = { x: a[1], y: a[2], z: a[3], vx: a[4], vz: a[5], yaw: a[6], pitch: a[7], crouch: a[8], on: !!a[9], held: a[10], paint: a[11], at: t }; } if (N.guest && Game.state === 'play') Game.clock = d[0]; },
    s(d) { const f = F(d[0]); if (f && f.net && (N.guest || d[0] === N.seat)) Game.netShot(f, { x: d[1], y: d[2], z: d[3], vx: d[4], vy: d[5], vz: d[6], gun: d[7], first: !!d[8] }); },
    c(d) { if (!N.host) return; const who = F(d[0]), by = F(N.seat); if (who && by && who !== by && GUNS[d[5]]) Game.tag(who, by, { x: d[1], y: d[2], z: d[3], p: d[4] }, { gun: d[5], color: by.color, shot: d[9] }, V3(d[6], d[7], d[8]), 'claim'); },
    t(d) { if (!N.guest) return; const who = F(d[0]), by = F(d[1]); if (who && by) Game.tag(who, by, { x: d[2], y: d[3], z: d[4], p: d[5] }, { gun: d[6], color: by.color }, V3(d[7], d[8], d[9]), true); },
    cz(d) { if (!N.host) return; const by = F(N.seat); if (by) Game.oops(by, { x: d[0], y: d[1], z: d[2], bone: d[3] }, { gun: d[4], color: by.color }, V3(d[5], d[6], d[7]), 'claim'); },
    z(d) { if (!N.guest) return; const by = F(d[0]); if (by) Game.oops(by, { x: d[1], y: d[2], z: d[3], bone: d[4] }, { gun: d[5], color: by.color }, V3(d[6], d[7], d[8]), true); },
    g(d) { if (!N.guest) return; const h = Game.hidden.find(h => h.id === d[0]); if (!h) return; if (d[2] >= 0) Game.take(F(d[2]), h, true); else Game.put(h, d[1] < 0 ? null : d[1]); },
    k(d) { if (!N.host) return; const h = Game.hidden.find(h => h.id === d[0]), f = F(N.seat); if (h && !h.gone && f && !f.out && Game.state === 'play' && Math.hypot(h.x - f.body.x, h.z - f.body.z) < 2.6) Game.take(f, h); },
    e(d) { if (N.guest) Game.netEnd(F(d[0]), F(d[1])); },
    q(d) { send('a', d, false); },
    a(d) { N.lag = Math.max(0, Math.round((performance.now() - d) / 2)); },
  };
  const QUIET = 20000;
  function pulse() { const t = performance.now(); if (t - asked < 1000) return true; asked = t; send('q', Math.round(t), false); if (N.guest && !N.met) pick(Game.picked); if (!N.link.patient && heardAt && t - heardAt > QUIET) { hear.bye(); return false; } return true; }
  function tick(dt) {
    if (!N.link || !pulse() || !['count', 'play', 'over'].includes(Game.state) || (since += dt) < RATE) return; since = 0; const out = [];
    for (const f of Game.fighters) if (!f.net && !f.gone) { const b = f.body; out.push([f.slot, r2(b.x), r2(b.y), r2(b.z), r2(b.vx), r2(b.vz), r3(f.yaw), r3(f.pitch), r2(b.crouch), b.on ? 1 : 0, f.held, Math.max(0, f.paint | 0)]); }
    send('p', [r2(Game.clock), out], false);
  }
  const say = {
    go: d => { said = ''; send('go', d); },
    shot: (f, b, first) => send('s', [f.slot, r2(b.x), r2(b.y), r2(b.z), r2(b.vx), r2(b.vy), r2(b.vz), b.gun, first ? 1 : 0]),
    claim: (who, hit, b, d) => send('c', [who.slot, r2(hit.x), r2(hit.y), r2(hit.z), who.person.spot(hit).map(r3), b.gun, r3(d.x), r3(d.y), r3(d.z), b.shot | 0]),
    tagged: (who, by, hit, b, d, p) => send('t', [who.slot, by.slot, r2(hit.x), r2(hit.y), r2(hit.z), p ? p.map(r3) : null, b.gun, r3(d.x), r3(d.y), r3(d.z)]),
    claimZap: (hit, b, d) => send('cz', [r2(hit.x), r2(hit.y), r2(hit.z), hit.bone, b.gun, r3(d.x), r3(d.y), r3(d.z)]),
    zap: (by, hit, b, d) => send('z', [by.slot, r2(hit.x), r2(hit.y), r2(hit.z), hit.bone, b.gun, r3(d.x), r3(d.y), r3(d.z)]),
    took: (f, h) => send('g', [h.id, -1, f.slot]),
    put: h => send('g', [h.id, h.gone ? -1 : h.spot, -1]),
    want: h => send('k', [h.id]),
    over: (winner, by) => send('e', [winner.slot, by.slot]),
  };
  function pipe(role) { const link = { out: N.out = [], patient: true, send(text) { link.out.push(text); } }; open(link, role); return link; }
  async function rtc(role) {
    const pc = new RTCPeerConnection({ iceServers: N.ice }), link = { pc, sure: null, fast: null, close() { try { pc.close(); } catch {} } }; let done; const opened = new Promise(r => { done = r; });
    pc.addEventListener('connectionstatechange', () => { if (pc.connectionState === 'failed') done(false); }); link.up = async ms => await Promise.race([opened, nap(ms).then(() => false)]) || N.link === link;
    const gathered = () => new Promise(done => { if (pc.iceGatheringState === 'complete') return done(); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') done(); }); setTimeout(done, 3000); });
    const hook = ch => {
      ch.onmessage = e => { if (N.link === link) got(e.data); }; if (ch.label !== 'sure') { link.fast = ch; return; }
      let up = false; const ready = () => { if (!up) { up = true; open(link, role); done(true); } };
      link.sure = ch; ch.onopen = ready; ch.onclose = () => { if (N.link === link) hear.bye(); }; if (ch.readyState === 'open') ready();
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
    const stop = () => { if (!link || N.link !== link) link?.close(); else if (!N.met) close(); if (!on) return; on = false; if (room) ask('close', room); };
    async function meet(w) {
      link?.close(); say('meeting'); let l = null;
      try { l = link = await rtc('host'); const answer = await l.answer(w.offer); if (!on || link !== l) return l.close(); if (!(await insist('answer', { ...room, id: w.id, answer })).no && await l.up(LONG)) { if (on) { on = false; ask('close', room); } return; } } catch (e) { console.warn(e); }
      l?.close(); if (link === l) { link = null; say('missed'); }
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
    const stop = () => { if (!link || N.link !== link) link?.close(); else if (!N.met) close(); if (!on) return; on = false; if (there) ask('close', seat); }, end = how => { if (!on) return; stop(); tell(how); };
    (async () => {
      tell('looking'); if (typeof RTCPeerConnection === 'undefined') return end('old'); link = await rtc('guest'); if (!on) return link.close();
      let r = await insist('join', { ...seat, offer: link.offer }); if (!r.no) there = true; if (!on) { if (there) ask('close', seat); return; } if (r.no) return end(r.no);
      while (!answer) {
        await nap(700); if (!on) return; r = await ask('pick', seat); if (!on) return;
        if (r.no === 'seat') { r = await insist('join', { ...seat, offer: link.offer }); if (r.no) return end(r.no); } else if (r.no === 'code') return end('closed'); else if (r.no) { if (++lost > 8) return end('line'); } else { lost = 0; answer = r.answer || ''; if (!answer && !!r.away !== away) { away = !!r.away; tell(away ? 'away' : 'looking'); } }
      }
      tell('meeting'); await link.accept(answer); if (await link.up(LONG)) on = false; else end('missed');
    })().catch(e => { console.warn(e); end('missed'); });
    return { stop };
  }
  addEventListener('pagehide', e => { if (!e.persisted && N.on) send('bye', 0); });
  return Object.assign(N, say, { VERSION, open, close, lobby, pick, got, tick, pipe, rtc, invite, join, versus, where: slot => N.seen[slot] });
})();
