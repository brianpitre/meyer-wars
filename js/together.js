const Together = (() => {
  const $ = Screen.$, el = Screen.el, LETTERS = 'CHKLMPQRSWXY';
  let card = '', code = '', want = 1, seeking = null, boxes = null, words = null, trying = false, spoiled = false, awake = null;
  const name = i => GUYS[i]?.name || '', names = l => l.map(name).join(' and '), rest = () => [0, 1, 2].filter(i => !Net.who.includes(i)), team = () => !!World.PLAY[Game.pill].horde, p = (text, cls = 'lead') => el('p', cls, text);
  function four() { boxes = el('p', 'code'); boxes.setAttribute('role', 'img'); fill(''); return boxes; }
  function fill(c) { code = c; boxes.replaceChildren(...[0, 1, 2, 3].map(i => el('b', c[i] ? 'in' : i === c.length && card === 'join' ? 'next' : '', c[i] || ''))); boxes.setAttribute('aria-label', c ? 'Code: ' + [...c].join(' ') : 'No letters yet'); }
  function line() { words = p('', 'how'); words.setAttribute('role', 'status'); return words; }
  function say(text, how = '') { words.textContent = text; words.className = 'how ' + how; }
  const NETWORK = 'If a device asks to find others on your network, say yes.';
  async function stayAwake() { try { const l = await navigator.wakeLock?.request('screen'); if (card === 'host') awake = l; else l?.release(); } catch {} }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && card === 'host') stayAwake(); });
  function stop() { const s = seeking; seeking = null; card = ''; trying = false; awake?.release?.()?.catch?.(() => {}); awake = null; s?.stop(); }
  function leave() { Sound.play.click(); stop(); Screen.closeCard(); }
  const ok = (more = []) => [['OK', 'big', leave], ...more], put = (title, parts, buttons) => Screen.card(title, parts, buttons, leave);
  addEventListener('pagehide', e => { if (!e.persisted) stop(); });
  function front() { if (Game.state !== 'title' || Screen.open || !SETTINGS.rooms && !Net.on) return; Sound.start(); if (Net.met) return who(); Sound.play.click(); ask(); }
  function ask() { stop(); card = 'ask'; put('Play together', [p('Two or three players, each on their own screen. One of you hosts the game and gets a code. The others join with it.')], [['Host for two', 'big', () => host(1)], ['Host for three', 'big', () => host(2)], ['Join a game', 'big', join], ['Back', 'plain', leave]]); }
  function host(n) {
    Sound.play.click(); stop(); card = 'host'; want = n; code = ''; door(); say('Getting a code', 'busy'); stayAwake();
    const over = why => { stop(); card = 'over'; put('Your code', [p(why)], [['Get a new code', 'big', () => host(n)], ['Back', 'plain', leave]]); };
    seeking = Net.invite((how, more) => {
      if (how === 'code') { fill(more); waiting(); } else if (how === 'meeting') say('Somebody is coming in', 'busy'); else if (how === 'line') say('Trying to reach the matchmaker. Is this device online?', 'busy');
      else if (how === 'missed') say('Somebody came in, but the two devices can’t reach each other. Are both on the same Wi-Fi? The code still works, so try once more.', 'busy bad');
      else over(how === 'out' ? 'That code has run out. Each one is good for ten minutes.' : how === 'busy' ? 'That was a lot of codes in a row. Wait a minute, then get a new one.' : 'The matchmaker doesn’t answer. Is this device online?');
    });
  }
  function door(news) {
    const c = code, some = Net.mates.length; put('Your code', [four(), p(`On the other ${want - some > 1 ? 'two screens' : 'screen'}: Play together, Join a game, then these four letters.`), line(), p(NETWORK, 'small')], [some ? ['Go on with two', 'big', leave] : ['Cancel', 'plain', leave]]); fill(c); waiting(news);
  }
  function waiting(news) { const some = Net.mates; say(some.length ? `${name(some[0])} is in. Waiting for one more` : `${news ? news + ' ' : ''}Waiting for the other ${want > 1 ? 'two players' : 'player'}`, 'busy'); }
  function join() {
    Sound.play.click(); stop(); card = 'join'; trying = spoiled = false; const pad = el('div', 'letters'), top = el('div', 'typed');
    const wipe = el('button', 'wipe'); wipe.type = 'button'; wipe.setAttribute('aria-label', 'Take the last letter back'); wipe.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5H21v14H8.500L2.500 12zM12 9.500l5 5M17 9.500l-5 5"/></svg>'; wipe.onclick = () => type(''); top.append(four(), wipe);
    pad.append(...[...LETTERS].map(c => { const b = el('button', '', c); b.type = 'button'; b.onclick = () => type(c); return b; }));
    put('Type the code', [top, pad, line()], [['Back', 'plain', leave]]); say('The host’s screen shows four letters.'); if (Controls.kind === 'pad') pad.firstChild.focus({ preventScroll: true });
  }
  function type(c) {
    if (trying) { if (c) return; seeking?.stop(); seeking = null; trying = false; say('The host’s screen shows four letters.'); }
    if (spoiled && c) fill(''); spoiled = false; Sound.play.click(); fill(c ? (code + c).slice(0, 4) : code.slice(0, -1)); if (code.length < 4) return; trying = true;
    seeking = Net.join(code, how => {
      const going = { looking: 'Looking for that game', queue: 'Somebody else is just coming in. You’re next', away: 'Found it, but the host’s screen is asleep. Ask them to go back to the game.', meeting: 'Found it. Linking you up' }[how]; if (going) return say(going, 'busy');
      seeking = null; trying = false; spoiled = true; say({ code: 'No game has that code. Check the letters, or ask for a new code.', closed: 'The host has closed that game, or it is full. Ask for a new code.', full: 'Somebody else is just joining that game.', busy: 'That was a lot of tries in a row. Wait a minute, then type it again.', line: 'The matchmaker doesn’t answer. Is this device online?', old: 'This browser can’t link up with another device. Try the newest Chrome or Safari.' }[how] || 'Found it, but the two devices can’t reach each other. Are both on the same Wi-Fi? If one asks about your network, say yes, and type the code again.', 'bad');
    });
  }
  function key(e) { if (!card || !Screen.open) return false; if (card !== 'join') return e.code === 'KeyP'; const k = e.key; if (k === 'Backspace') { if (!e.repeat || code) type(''); return true; } if (!/^[a-z0-9]$/i.test(k)) return false; if (!e.repeat && LETTERS.includes(k.toUpperCase())) type(k.toUpperCase()); return true; }
  Net.tell = (how, i) => {
    if (how === 'in') { Sound.play.take(); if (card === 'host' && Net.mates.length < want) door(); else { stop(); Screen.closeCard(); $(Game.state === 'end' ? 'again' : 'play').focus({ preventScroll: true }); } }
    else if (how === 'left') { if (card === 'host') door(); else if (Net.host && i >= 0 && ['title', 'end'].includes(Game.state)) { stop(); card = 'left'; put(`${name(i)} left the game`, [p(`You and ${name(Net.mates[0])} can go on together.${team() ? '' : ` The computer plays ${name(i)}.`}`)], ok([['Add a third player', 'plain', () => host(2)]])); } }
    else if (how === 'odd') sorry('That didn’t work', i);
    look();
  };
  function who() {
    Sound.play.click(); card = 'who'; const all = Net.mates, free = rest(), three = all.length > 1, boss = name(Net.who[0]);
    const us = Net.host ? `You are the host: you pick the game and the level, and you press Play. ${names(all)} ${three ? 'are the other players' : 'is the other player'}.` : `${boss} is the host, and picks the game and the level, and starts it. You are ${name(Game.picked)}. ${three ? `If you want to be ${name(all[1])}, press his name, and the two of you trade.` : 'If you want to be somebody else, press his name.'}`;
    put('Playing together', [p(us + (free.length ? team() ? ` ${name(free[0])} sits this one out.` : ` ${name(free[0])} is played by the computer.` : ''))], ok([...(Net.host && !three ? [['Add a third player', 'plain', () => host(2)]] : []), ['Stop playing together', 'plain', () => { leave(); Net.close(); }]]));
  }
  function notYet() { Sound.play.click(); card = 'not yet'; put('One at a time', [p('Side Quest is for one player. Every other game works with two or three.')], ok()); }
  function lost(why, met) { if (card === 'host' && seeking) door(met ? why : ''); else sorry(met ? 'On your own again' : 'That didn’t work', why); }
  function sorry(title, why) { stop(); card = 'lost'; put(title, [p(why)], ok(SETTINGS.rooms && !Net.on ? [['Play together', 'plain', () => { Sound.play.click(); ask(); }]] : [])); }
  function look() {
    const on = Net.on && Net.met, all = Net.who, others = Net.mates, late = Net.late, boss = name(all[0]), wait = !on ? '' : Net.guest ? `Waiting for ${boss}` : Net.ready ? '' : `Getting ${late.length > 1 ? 'the others' : name(late[0])} ready`, b = document.body.classList;
    $('pair').hidden = !on && !SETTINGS.rooms; $('pair').classList.toggle('three', others.length > 1); $('pairword').replaceChildren(...(on ? [el('span', 'with', 'With '), names(others)] : ['Play together'])); b.toggle('linked', on); b.toggle('guest', on && Net.guest);
    [...$('names').children].forEach((g, i) => { const k = all.indexOf(i), w = !on || i === Game.picked ? '' : k < 0 ? team() ? 'Sits out' : 'Computer' : k ? `Player ${k + 1}` : 'Host'; g.dataset.who = w; if (w) g.setAttribute('aria-label', `${name(i)}, ${w}`); else g.removeAttribute('aria-label'); });
    for (const g of $('maps').children) g.classList.toggle('off', on && !Net.shared(g.dataset.map));
    for (const [id, says] of [['play', `Play as ${name(Game.picked)}`], ['again', 'Play again']]) { $(id).textContent = wait || says; $(id).classList.toggle('waits', !!wait); }
    const tip = $('padtips').children[1]; if (tip) tip.lastChild.textContent = on && Net.guest ? 'Player' : 'Player and level';
    if (on) $('rule').textContent = `${Net.guest ? `${boss} picks the game and starts it. ` : ''}${team() ? `${all.length > 2 ? 'The three' : 'The two'} of you against the ${World.PLAY[Game.pill].cast === 'dinos' ? 'dinosaurs' : 'stray dogs'}: hold out for two minutes, then meet the boss.` : `Every man for himself: ${SETTINGS.hitsToLose} hits and you’re out, and the last one standing wins.`}${Game.rank === 'expert' ? ' At night.' : ''}`; if (on) $('rule').append(...Screen.power(GUYS[Game.picked]));
    Screen.measure();
  }
  return { front, key, look, who, notYet, lost, get open() { return !!card && Screen.open; }, get card() { return card; } };
})();
