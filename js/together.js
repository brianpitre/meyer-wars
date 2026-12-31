const Together = (() => {
  const $ = Screen.$, el = Screen.el, LETTERS = 'CHKLMPQRSWXY';
  let card = '', code = '', seeking = null, boxes = null, words = null, trying = false, spoiled = false, awake = null;
  const name = i => GUYS[i]?.name || '', rest = () => [0, 1, 2].find(i => i !== Game.picked && i !== Net.mate), p = (text, cls = 'lead') => el('p', cls, text);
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
  function front() { if (Game.state !== 'title' || Screen.open || !SETTINGS.rooms && !Net.on) return; Sound.start(); if (Net.on) return who(); Sound.play.click(); ask(); }
  function ask() { stop(); card = 'ask'; put('Play together', [p('Two players, each on your own screen. One of you hosts the game and gets a code. The other one joins with it.')], [['Host a game', 'big', host], ['Join a game', 'big', join], ['Back', 'plain', leave]]); }
  function host() {
    Sound.play.click(); stop(); card = 'host'; put('Your code', [four(), p('On the other screen: Play together, Join a game, then these four letters.'), line(), p(NETWORK, 'small')], [['Cancel', 'plain', leave]]); say('Getting a code', 'busy'); stayAwake();
    const over = why => { stop(); card = 'over'; put('Your code', [p(why)], [['Get a new code', 'big', host], ['Back', 'plain', leave]]); };
    seeking = Net.invite((how, more) => {
      if (how === 'code') { fill(more); say('Waiting for the other player', 'busy'); } else if (how === 'meeting') say('Somebody is coming in', 'busy'); else if (how === 'line') say('Trying to reach the matchmaker. Is this device online?', 'busy');
      else if (how === 'missed') say('Somebody came in, but the two devices can’t reach each other. Are both on the same Wi-Fi? The code still works, so try once more.', 'busy bad');
      else over(how === 'out' ? 'That code has run out. Each one is good for ten minutes.' : how === 'busy' ? 'That was a lot of codes in a row. Wait a minute, then get a new one.' : 'The matchmaker doesn’t answer. Is this device online?');
    });
  }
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
      const going = { looking: 'Looking for that game', away: 'Found it, but the host’s screen is asleep. Ask them to go back to the game.', meeting: 'Found it. Linking the two of you' }[how]; if (going) return say(going, 'busy');
      seeking = null; trying = false; spoiled = true; say({ code: 'No game has that code. Check the letters, or ask for a new code.', closed: 'The host has closed that game. Ask for a new code.', full: 'Somebody else is just joining that game.', busy: 'That was a lot of tries in a row. Wait a minute, then type it again.', line: 'The matchmaker doesn’t answer. Is this device online?', old: 'This browser can’t link up with another device. Try the newest Chrome or Safari.' }[how] || 'Found it, but the two devices can’t reach each other. Are both on the same Wi-Fi? If one asks about your network, say yes, and type the code again.', 'bad');
    });
  }
  function key(e) { if (!card || !Screen.open) return false; if (card !== 'join') return e.code === 'KeyP'; const k = e.key; if (k === 'Backspace') { if (!e.repeat || code) type(''); return true; } if (!/^[a-z0-9]$/i.test(k)) return false; if (!e.repeat && LETTERS.includes(k.toUpperCase())) type(k.toUpperCase()); return true; }
  Net.tell = how => {
    if (how === 'in') { stop(); Screen.closeCard(); $('play').focus({ preventScroll: true }); Sound.play.take(); }
    look();
  };
  function who() {
    Sound.play.click(); card = 'who'; const us = Net.host ? `You are the host: you pick the game and the level, and you press Play. ${name(Net.mate)} is the other player.` : `${name(Net.mate)} is the host, and picks the game and the level, and starts it. You are ${name(Game.picked)}. If you want to be somebody else, press his name.`;
    put('Playing together', [p(`${us} ${name(rest())} is played by the computer.`)], ok([['Stop playing together', 'plain', () => { leave(); Net.close(); }]]));
  }
  function notYet() { Sound.play.click(); card = 'not yet'; put('Not for two yet', [p('Two players works in Jungle and Neighborhood for now.')], ok()); }
  function lost(why, met) { stop(); card = 'lost'; put(met ? 'On your own again' : 'That didn’t work', [p(why)], ok(SETTINGS.rooms ? [['Play together', 'plain', () => { Sound.play.click(); ask(); }]] : [])); }
  function look() {
    const on = Net.on && Net.met, wait = !on ? '' : Net.guest ? `Waiting for ${name(Net.mate)}` : Net.ready ? '' : `Getting ${name(Net.mate)} ready`, b = document.body.classList;
    $('pair').hidden = !on && !SETTINGS.rooms; $('pairword').textContent = on ? `With ${name(Net.mate)}` : 'Play together'; b.toggle('linked', on); b.toggle('guest', on && Net.guest);
    [...$('names').children].forEach((g, i) => { const w = !on || i === Game.picked ? '' : i !== Net.mate ? 'Computer' : Net.host ? 'Player 2' : 'Host'; g.dataset.who = w; if (w) g.setAttribute('aria-label', `${name(i)}, ${w}`); else g.removeAttribute('aria-label'); });
    for (const g of $('maps').children) g.classList.toggle('off', on && !Net.versus(g.dataset.map));
    for (const [id, says] of [['play', `Play as ${name(Game.picked)}`], ['again', 'Play again']]) { $(id).textContent = wait || says; $(id).classList.toggle('waits', !!wait); }
    const tip = $('padtips').children[1]; if (tip) tip.lastChild.textContent = on && Net.guest ? 'Player' : 'Player and level';
    if (on) $('rule').textContent = `${Net.guest ? `${name(Net.mate)} picks the game and starts it. ` : ''}Every man for himself: ${SETTINGS.hitsToLose} hits and you’re out, and the last one standing wins.${Game.rank === 'expert' ? ' At night.' : ''}`;
    Screen.measure();
  }
  return { front, key, look, who, notYet, lost, get open() { return !!card && Screen.open; }, get card() { return card; } };
})();
