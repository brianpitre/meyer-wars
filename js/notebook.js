const Notebook = (() => {
  const { $, el, show } = Screen, INK = '#2A3A30', PAPER = '#FBF3DC';
  let showing = '', list = [], at = 0, leave = null, faces = {}, bodies = {}, page = 'notes', turnTo = null;
  const button = (cls, go, ...parts) => { const b = el('button', cls); b.type = 'button'; b.onclick = go; b.append(...parts); return b; };
  const copy = (c, cls = '') => { const o = el('canvas', cls); o.width = c.width; o.height = c.height; o.getContext('2d').drawImage(c, 0, 0); return o; };
  function light(i, scroll = true) { if (!list.length) return; at = clamp(i, 0, list.length - 1); list.forEach((b, k) => b.classList.toggle('at', k === at)); if (scroll) list[at].scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  function steer(x, y) {
    if (!list.length) return; const r = list[at].getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let best = -1, score = 1e9;
    list.forEach((b, i) => { if (i === at) return; const q = b.getBoundingClientRect(), dx = q.left + q.width / 2 - cx, dy = q.top + q.height / 2 - cy, along = dx * x + dy * y, side = Math.abs(dx * y) + Math.abs(dy * x); if (along < 4) return; const s = along + side * 2.2; if (s < score) { score = s; best = i; } }); if (best >= 0) light(best);
  }
  const press = () => list[at]?.click(), back = () => leave?.();
  function key(e) {
    if (!showing) return false; const n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code), way = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }[e.code];
    if (n && showing === 'talk') { if (!e.repeat) list[n[1] - 1]?.click(); return true; } if (way) { steer(...way); return true; } if (['Enter', 'NumpadEnter', 'Space', 'KeyE'].includes(e.code)) { if (!e.repeat) press(); return true; }
    if (e.code === 'Tab' && showing === 'talk') { light((at + (e.shiftKey ? list.length - 1 : 1)) % list.length); return true; } if (e.code === 'KeyM') { if (!e.repeat && showing === 'book' && turnTo) turnTo(page === 'map' ? 'notes' : 'map'); return true; } if (e.code === 'Tab' || e.code === 'KeyN') { if (!e.repeat && showing === 'book') back(); return true; } return false;
  }
  function talk({ name, tint, line, more, picture, asks, leave: out }) {
    showing = 'talk'; leave = out; $('talk').style.setProperty('--tint', tint); $('talkname').textContent = name; $('talkline').textContent = line; $('talkmore').textContent = more || ''; show('talkmore', !!more); $('talkpic').replaceChildren(...(picture ? [copy(picture)] : [])); show('talkpic', !!picture);
    const people = asks.some(a => a.face); $('talkasks').className = people ? 'faces' : asks.length === 1 ? 'one' : ''; if (people) { const f = asks.filter(a => a.face).length; $('talkasks').style.setProperty('--all', f); $('talkasks').style.setProperty('--half', Math.ceil(f / 2)); } list = asks.map((a, i) => { const b = button([a.done ? 'done' : '', a.face ? 'face' : '', a.out ? 'out' : ''].join(' ').trim(), a.go, el('kbd', '', a.done && !a.face ? '✓' : String(i + 1))); if (a.face) { b.append(copy(faces[a.face])); b.style.setProperty('--paint', a.tint); } b.append(el('span', '', a.text)); return b; });
    $('talkasks').replaceChildren(...list); list.forEach((b, i) => { b.onmousemove = () => { if (at !== i) light(i, false); }; }); show('talk'); light(Math.max(0, asks.findIndex(a => a.first)), false); $('talk').scrollTop = 0; $('talk').focus({ preventScroll: true }); document.body.classList.add('talking');
  }
  function close() { document.body.classList.remove('talking'); if (!showing) return; showing = ''; list = []; leave = null; show('talk', false); show('book', false); document.activeElement?.blur?.(); }
  let hudWas = ''; function hud({ found, clues, heard, people, time }) { const t = `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`, k = [found, clues, heard, people, t].join(); if (k === hudWas) return; hudWas = k; $('cclues').textContent = `${found} of ${clues}`; $('ctalks').textContent = `${heard} of ${people}`; $('ctime').textContent = t; }
  function where(name) { $('where').textContent = name ? name[0].toUpperCase() + name.slice(1) : ''; $('where').classList.toggle('on', !!name); }
  const X0 = -66, X1 = 77, Z0 = -61, Z1 = 58, K = 6.4; let paper = null;
  function drawPaper() {
    const N = 2.6, w = Math.round((X1 - X0) * N), h = Math.round((Z1 - Z0) * N), low = sheet(w, h, x => {
      const im = x.createImageData(w, h), d = im.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const X = X0 + (i + .5) / N, Z = Z0 + (j + .5) / N, o = (j * w + i) * 4, out = smooth(1.2, -.8, Plan.toLimit(X, Z)), wood = smooth(.35, .65, Here.wooded(X, Z)), road = smooth(.3, -.1, Plan.toRoad(X, Z)), wet = smooth(.5, -.4, Plan.toLake(X, Z)), n = noise2(X * .35, Z * .35) * 5;
        [[214, 186, 190, 160, 251], [227, 204, 186, 205, 243], [172, 146, 176, 222, 220]].forEach(([lawn, trees, gray, blue, page], c) => { d[o + c] = lerp(lerp(lerp(lerp(lawn + n, trees + n, wood), gray, road), page, out * (1 - wet)), blue, wet); }); d[o + 3] = 255;
      } x.putImageData(im, 0, 0);
    });
    paper = sheet(Math.round((X1 - X0) * K), Math.round((Z1 - Z0) * K), (x, W, H) => {
      x.imageSmoothingQuality = 'high'; x.drawImage(low, 0, 0, W, H); x.scale(K, K); x.translate(-X0, -Z0); x.lineJoin = 'round'; const boxes = Walk.all.filter(o => o.ink === 'roof' && o.r === undefined && Math.max(o.y1, o.y2) > Walk.ground(o.x, o.z) + 1.5);
      const draw = (o, grow, fill) => { x.save(); x.translate(o.x, o.z); x.rotate(-Math.atan2(o.s, o.c)); x.fillStyle = fill; x.fillRect(-o.hw - grow, -o.hd - grow, (o.hw + grow) * 2, (o.hd + grow) * 2); x.restore(); }; for (const o of boxes) draw(o, .28, '#8A5F45'); for (const o of boxes) draw(o, 0, '#D9AE8C');
    });
  }
  const at2 = p => [(p.x - X0) * K, (p.z - Z0) * K];
  function chart({ you, dad, crowd, hot, heard }, wide = 750) {
    if (!paper) drawPaper(); const c = copy(paper, 'chart'), x = c.getContext('2d'), W = c.width, H = c.height, S = clamp((wide < 420 ? 13.5 : 17) * W / wide / 20, .8, 2.3), D = clamp(S, 1, 1.5); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const taken = [];
    const box = (p, r) => { const [a, b] = at2(p); taken.push([a, b, r * 2, r * 2]); }, dot = (p, r, fill, ring) => { const [a, b] = at2(p); x.lineWidth = 4 * D; x.strokeStyle = INK; x.fillStyle = fill; x.beginPath(); x.arc(a, b, r, 0, TAU); x.stroke(); x.fill(); if (ring) { x.fillStyle = PAPER; x.beginPath(); x.arc(a, b, r * .56, 0, TAU); x.fill(); } };
    for (const k in Here.PLACES) box(Here.PLACES[k], 10 * D); for (const w of crowd) box(w.body, 14 * D); box(dad, 18 * D); box(you.body, 20 * D); const labels = [];
    for (const k in Here.PLACES) {
      const [a, b] = at2(Here.PLACES[k]), t = WORDS.places[k].map; x.font = `${20 * S}px "Patrick Hand", "Bradley Hand", cursive`; const w = x.measureText(t).width + 8, h = 21 * S; let best = null, cost = 1e9;
      for (const far of [0, 1, 2.2]) for (const [sx, sy] of [[1, 0], [-1, 0], [0, -1], [0, 1], [.8, -1], [-.8, -1], [.8, 1], [-.8, 1]]) { const q = [a + sx * (w / 2 + 9 * D + (sy ? 0 : far * 13 * D)), b + sy * (h / 2 + 9 * D + far * 13 * D), w, h]; let s = far * 90 + (sy ? 14 : 0); for (const o of taken) s += Math.max(0, (o[2] + w) / 2 - Math.abs(o[0] - q[0])) * Math.max(0, (o[3] + h) / 2 - Math.abs(o[1] - q[1])); if (q[0] - w / 2 < 4 || q[0] + w / 2 > W - 4 || q[1] - h / 2 < 4 || q[1] + h / 2 > H - 4) s += 4000; if (s < cost) { cost = s; best = q; } }
      taken.push(best); labels.push([t, best]); x.fillStyle = INK; x.beginPath(); x.arc(a, b, 6 * D, 0, TAU); x.fill();
    }
    for (const q of hot) { const [a, b] = at2(q); x.strokeStyle = '#C2641B'; x.lineWidth = 5 * D; x.beginPath(); x.arc(a, b, 22 * D, 0, TAU); x.stroke(); }
    for (const w of crowd) dot(w.body, 10 * D, w.tint, heard?.(w.name)); dot(dad, 14 * D, '#F3DFA6'); { const [a, b] = at2(dad); x.font = `400 ${16 * D}px Bungee, sans-serif`; x.fillStyle = INK; x.fillText('D', a, b + 1); }
    { const [a, b] = at2(you.body); x.save(); x.translate(a, b); x.rotate(Math.PI - you.yaw); x.scale(D, D); x.fillStyle = you.guy.paint; x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.moveTo(0, -20); x.lineTo(14, 14); x.lineTo(0, 6); x.lineTo(-14, 14); x.closePath(); x.stroke(); x.fill(); x.restore(); }
    x.font = `${20 * S}px "Patrick Hand", "Bradley Hand", cursive`; x.fillStyle = INK; x.strokeStyle = 'rgba(251,243,220,.92)'; x.lineWidth = 6 * S; for (const [t, q] of labels) { x.strokeText(t, q[0], q[1]); x.fillText(t, q[0], q[1]); }
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Map of the neighborhood'); return c;
  }
  function start(walkers, R) { for (const w of walkers) { if (!faces[w.name]) { faces[w.name] = Folks.photo(R, w, { close: true, W: 240, H: 240 }); bodies[w.name] = Folks.photo(R, w, { W: 460, H: 860 }); } } }
  function open({ first, rule, time, clues, people, cross, map, start: at0 = 'notes', leave: out }) {
    showing = 'book'; leave = () => { Sound.play.page?.(); turnTo = null; close(); out(); }; const go = button('big', () => leave(), first ? 'Start looking' : 'Back to the case');
    const clueList = el('ul', 'clues'); clueList.append(...clues.map((q, i) => { const li = el('li', q ? '' : 'none'); if (q) li.append(copy(Clues.picture(q.kind, q.value))); else li.append(el('i', '', '?')); const p = el('p', '', q ? q.text : first && !i ? 'Follow the drips from the grill.' : 'Still out there somewhere.'); if (q?.more) p.append(el('small', '', q.more)); li.append(p); return li; }));
    const folk = el('div', 'folk'); folk.append(...people.map(p => {
      const card = el('article', p.out ? 'out' : ''), face = button('mug', () => closer(p), copy(faces[p.name])), head = el('h3', '', p.name), x = button('cross', () => { const v = cross(p.name); card.classList.toggle('out', v); x.textContent = v ? 'Put back' : 'Cross off'; x.setAttribute('aria-pressed', v); Sound.play.click(); }, p.out ? 'Put back' : 'Cross off'), notes = el('ul');
      card.style.setProperty('--paint', p.tint); face.setAttribute('aria-label', `Look closer at ${p.name}`); x.setAttribute('aria-pressed', !!p.out); if (p.wears) notes.append(el('li', 'wears', p.wears)); if (p.blamed) notes.append(el('li', '', 'It wasn’t them.')); if (p.said.length) notes.append(...p.said.map(t => el('li', '', t))); else notes.append(el('li', 'dim', 'Haven’t asked yet.')); card.append(face, head, x, notes); return card;
    }));
    const left = el('div', 'page'), right = el('div', 'page wide'), h = el('h2', '', 'Case notes'); h.id = 'bookname'; left.append(h, el('p', 'rule', rule), el('h4', '', 'Clues'), clueList); const hint = el('p', 'tip', `${{ touch: 'Tap', pad: 'Pick' }[Controls.kind] || 'Click'} somebody’s picture to look closer.`); right.append(el('h4', '', 'Suspects'), hint, folk);
    const atlas = el('div', 'atlas'), who = el('ul', 'who'), row = (hex, name, text, mark = '', full = true) => { const li = el('li'), dot = el('i', full ? '' : 'hollow', mark), p = el('p', '', name); dot.style.setProperty('--paint', hex); p.append(el('small', '', text)); li.append(dot, p); return li; }; who.append(row(map.you.guy.paint, 'You', map.near(map.you.body), '▲'), row('#F3DFA6', CAMPER.name, 'At the grill.', 'D'), ...map.crowd.map(w => row(w.tint, w.name, map.near(w.body), '', !map.heard(w.name))));
    const key = el('div', 'legend'); key.append(el('h4', '', 'Who’s where'), who, el('p', 'dim', 'A full dot still has something to tell you.')); const low = innerHeight <= 480, thin = innerWidth <= 900 && !low, fit = thin ? innerWidth - 80 : Math.min(low ? innerWidth * .43 : innerWidth - 390, (innerHeight - (low ? 116 : 175)) * 1.2); atlas.append(chart(map, fit), key);
    const tabs = [['notes', 'Notes'], ['map', 'Map']].map(([k, t]) => { const b = button('', () => turnTo(k), t); b.dataset.page = k; b.setAttribute('role', 'tab'); return b; }); $('booktabs').replaceChildren(...tabs); $('bookgo').replaceChildren(go);
    turnTo = (k, quiet) => { page = k; tabs.forEach(b => { b.classList.toggle('on', b.dataset.page === k); b.setAttribute('aria-selected', b.dataset.page === k); }); $('spread').className = k; $('spread').replaceChildren(...(k === 'map' ? [atlas] : [left, right])); $('spread').scrollTop = left.scrollTop = right.scrollTop = 0; list = [go, ...tabs, ...(k === 'map' ? [] : folk.querySelectorAll('button'))]; light(quiet ? 0 : list.findIndex(b => b.dataset.page === k), false); if (!quiet) Sound.play.page?.(); };
    show('book'); show('closer', false); turnTo(at0, true); go.focus({ preventScroll: true });
  }
  function closer(p) { const was = leave, l = list, i = at, done = button('big', () => leave(), 'Back to your notes'), t = el('div'); { const u = el('ul'); u.append(...(p.said.length ? p.said : ['Haven’t asked yet.']).map(s => el('li', '', s))); t.append(el('h3', '', p.name), ...(p.wears ? [el('p', '', p.wears)] : []), u, done); } $('closer').replaceChildren(copy(bodies[p.name]), t); $('closer').style.setProperty('--paint', p.tint); show('closer'); Sound.play.click(); list = [done]; light(0); done.focus({ preventScroll: true }); leave = () => { show('closer', false); list = l; leave = was; light(i); Sound.play.click(); }; }
  return { talk, close, hud, where, open, start, key, press, back, steer, drawPaper, chart, get showing() { return showing; }, get list() { return list; }, get at() { return at; }, get faces() { return faces; }, get bodies() { return bodies; } };
})();
