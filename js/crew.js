const Crew = (() => {
  const RATE = 1 / 20, KEEP = 30, LAST = 14, AHEAD = .12;
  const C = { on: false, guest: false, team: [], cheap: false };
  let since = 0, out = [], quiet = false, seen = [], line = [], late = [], lag = null, at = -1e9, due = -1e9, still = 0;
  function begin(team) { Object.assign(C, { on: true, guest: Net.guest, team: [...team], cheap: Net.cheap || Game.cheap }); since = RATE; out = []; seen = []; line = []; late = []; lag = null; at = due = -1e9; still = 0; for (const f of team) { f.hp = HORDE.health; f.down = f.ghost = false; f.rise = 0; } }
  function end() { C.on = C.guest = false; C.team = []; seen = []; line = []; out = []; }
  function drop(f) { C.team = C.team.filter(o => o !== f); }
  const tidy = v => typeof v === 'number' ? Math.round(v * 1000) / 1000 : Array.isArray(v) ? v.map(tidy) : v && v.beast ? '#' + v.id : v && typeof v === 'object' ? Object.fromEntries(['x', 'y', 'z'].map(k => [k, tidy(v[k])])) : v;
  const whole = v => typeof v === 'string' && v[0] === '#' ? Pack.id(+v.slice(1)) : v;
  function tell(...news) { if (C.on && !C.guest && !quiet) out.push([Math.round(Game.time * 1000), ...news.map(tidy)]); }
  function hush(fn) { const was = quiet; quiet = true; try { return fn(); } finally { quiet = was; } }
  function flush() { if (out.length) { Net.news(out); out = []; } }
  const ask = (...what) => Net.wish(what.map(tidy));
  function picture(d) {
    if (!C.guest) return; const t = d[0] / 1000; still = 0; late.push(Game.time - t); if (late.length > LAST) late.shift(); let i = seen.length; while (i && seen[i - 1].t > t) i--; if (i && seen[i - 1].t === t) return;
    seen.splice(i, 0, { t, left: d[1] / 100, hp: d[2], full: d[3], of: new Map(d[4].map(r => [r[0], r])) }); if (seen.length > KEEP) seen.shift();
  }
  const news = list => { if (C.guest) line.push(...list); };
  function wind(dt) {
    if (!late.length) return; const s = [...late].sort((a, b) => a - b), low = s[0], high = s[Math.max(0, s.length - 3)], n = Math.min(8, seen.length - 1), gap = n > 0 ? (seen[seen.length - 1].t - seen[seen.length - 1 - n].t) / n : RATE, want = low + clamp(high - low + gap * 1.1, .06, .30);
    const off = lag === null ? 9 : want - lag, pace = (.15 + 3 * Math.max(0, Math.abs(off) - .08)) * dt; lag = Math.abs(off) > .6 ? want : lag + clamp(off, -pace, pace); due = Game.time - lag;
    at = Math.max(at, Math.min(due, seen[seen.length - 1].t + AHEAD));
  }
  function span() {
    if (!seen.length) return null; let i = seen.length - 1; while (i > 0 && seen[i].t > at) i--; const p = seen[i], q = seen[i + 1], back = seen[i - 1];
    if (q) return { p, q, u: clamp((at - p.t) / (q.t - p.t)), at: Math.max(at, p.t), left: lerp(p.left, q.left, clamp((at - p.t) / (q.t - p.t))), hp: p.hp, full: p.full };
    const on = Math.min(at - p.t, AHEAD); return back && on > 0 ? { p: back, q: p, u: 1 + on / (p.t - back.t), at: p.t + on, left: p.left - on, hp: p.hp, full: p.full } : { p, q: p, u: 0, at: p.t, left: p.left, hp: p.hp, full: p.full };
  }
  const about = f => [Math.round(f.down ? f.rise * 100 : f.hp), (f.down ? 1 : 0) | (f.ghost ? 2 : 0)];
  function tick(dt) {
    for (const f of C.team) { const s = f.net && Net.where(f.slot); if (!s || s.hp === undefined) continue; const was = f.down; f.down = !!(s.how & 1); f.ghost = !!(s.how & 2); f.hp = f.down ? 0 : s.hp; f.rise = f.down ? s.hp / 100 : 0; if (f.down !== was) Horde.fate(f); }
    if (!C.guest) { flush(); if ((since += dt) < RATE) return; since = Math.min(since - RATE, RATE); const m = Pack.marley; return Net.picture([Math.round(Game.time * 1000), Math.round(Horde.left * 100), m ? Math.ceil(m.hp) : 0, m ? m.full : 0, Pack.rows()]); }
    still += dt; wind(dt); while (C.on && line.length && line[0][0] / 1000 <= due) { const [t, kind, ...a] = line.shift(); if (kind === 'cry' && at - t / 1000 > .5) continue; Horde.news(kind, a.map(whole)); }
  }
  const sees = (f, x, y, z) => { const b = f.body, d = Math.hypot(x - b.x, z - b.z); return d < 3 || d < 70 && Math.abs(turn(f.yaw, Math.atan2(x - b.x, z - b.z))) < 1.1 && Touch.clear(f.see(), V3(x, y, z)); };
  const watched = p => C.team.some(f => { if (!f.net) return false; const b = f.body, d = Math.hypot(p.x - b.x, p.z - b.z); return d < 9 || d < 70 && Math.abs(turn(f.yaw, Math.atan2(p.x - b.x, p.z - b.z))) < 1.2; });
  const anybody = () => { const up = C.team.filter(f => !f.down), l = up.length ? up : C.team; return l[Math.floor(Math.random() * l.length)]; };
  return Object.defineProperties(Object.assign(C, { begin, end, drop, tell, hush, flush, ask, picture, news, span, tick, about, sees, watched, anybody }), { lag: { get: () => lag }, at: { get: () => at }, still: { get: () => still }, line: { get: () => line }, seen: { get: () => seen } });
})();
