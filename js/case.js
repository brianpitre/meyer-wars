const Case = (() => {
  const LEVEL = {
    easy:   { suspects: 5, clues: 3, tips: 1, clash: ['crowd', 'same'],                  alike: [1, 2], clears: 1, guesses: 3 },
    medium: { suspects: 6, clues: 4, tips: 1, clash: ['same', 'friend', 'view'],         alike: [2, 3], clears: 1, guesses: 2 },
    hard:   { suspects: 8, clues: 4, tips: 1, clash: ['view', 'view', 'friend', 'same'], alike: [2, 4], clears: 0, guesses: 2 },
  };
  const THINGS = ['shoes', 'hair', 'cloth', 'hand', 'snack', 'wheels'], SEEN = ['hat', 'legs', 'glasses'];
  const SNACKS = ['seeds', 'gum', 'nuts'], WHEELS = ['bike', 'scooter', 'wagon', 'feet'];
  function make({ everybody, brothers, places, level = 'medium', not = '', random = Math.random }) {
    const L = LEVEL[level], pick = a => a[Math.floor(random() * a.length)], mix = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    const all = Object.keys(everybody).filter(n => brothers.includes(n) || !everybody[n].player), others = all.filter(n => !brothers.includes(n)); let thief = pick(all);
    for (let tries = 1; tries < 8000; tries++) {
      if (tries === 1 && thief === not && random() < .8 || tries % 1500 === 0) thief = pick(all.filter(n => n !== thief));
      const suspects = mix([...brothers, ...(brothers.includes(thief) ? [] : [thief]), ...mix(others.filter(n => n !== thief)).slice(0, L.suspects - 2 - (brothers.includes(thief) ? 0 : 1))]), innocent = suspects.filter(n => n !== thief), clash = pick(L.clash);
      const stories = tell(suspects, thief, clash, places, pick, mix, random); if (!stories) continue;
      const few = L.alike[0] + (random() < .3 ? 1 : 0) - 1, twins = mix(innocent.filter(n => n !== stories.partner)).slice(0, Math.min(few, L.alike[1] - 1)), facts = Object.fromEntries(suspects.map(n => [n, { ...everybody[n], snack: pick(SNACKS), wheels: pick(WHEELS) }])), T = facts[thief]; if (T.wheels === 'feet' && random() < .7) T.wheels = pick(WHEELS.slice(0, 3));
      for (const n of twins) { facts[n].snack = T.snack; facts[n].wheels = T.wheels; }
      const share = (k, v) => suspects.filter(n => facts[n][k] === v).length, fair = k => T[k] !== 'feet' && share(k, T[k]) > 1 && share(k, T[k]) < suspects.length && twins.every(n => facts[n][k] === T[k]), some = mix(THINGS.filter(fair)); if (some.length < L.clues) continue;
      const clues = some.slice(0, L.clues).map(k => ({ kind: k, value: T[k] })), tips = mix(SEEN.filter(fair)).slice(0, L.tips).map(k => ({ kind: k, value: T[k] })); if (tips.length < L.tips) continue;
      const c = { level, suspects, thief, facts, stories: stories.said, clash: stories.clash, partner: stories.partner, clues, tips, says: {}, guesses: L.guesses }, m = matches(c);
      if (m.length < L.alike[0] || m.length > L.alike[1]) continue; if (stories.partner && m.includes(stories.partner)) continue;
      clearing(c, L.clears, places, mix); const who = answers(c); if (who.length !== 1 || who[0] !== thief) continue; c.tries = tries; return c;
    }
    return null;
  }
  function tell(suspects, thief, clash, places, pick, mix, random) {
    const said = {}, spare = mix(Object.keys(places)), rest = mix(suspects.filter(n => n !== thief)), put = (who, place, only) => { who.forEach(n => { said[n] = { place, with: who.filter(o => o !== n), only }; }); }; let partner = null, where = null;
    const take = k => { spare.splice(spare.indexOf(k), 1); return k; };
    if (clash === 'crowd') { where = take(pick(spare)); put([rest.pop(), rest.pop()], where, true); }
    else if (clash === 'same') { where = take(pick(spare)); partner = rest.pop(); put([partner], where, true); }
    else if (clash === 'friend') { partner = rest.pop(); put([partner], take(pick(spare)), true); where = take(pick(spare)); }
    else { const from = spare.filter(k => places[k].some(o => spare.includes(o))); if (!from.length) return null; const k = pick(from); where = pick(places[k].filter(o => spare.includes(o))); take(k); take(where); partner = rest.pop(); put([partner], k, true); said[partner].sees = where; }
    said[thief] = clash === 'friend' ? { place: where, with: [partner], only: false } : { place: where, with: [], only: true };
    while (rest.length) { if (!spare.length) return null; const two = rest.length > 1 && (rest.length > spare.length || random() < .6); put(two ? [rest.pop(), rest.pop()] : [rest.pop()], take(pick(spare)), !two); }
    return { said, clash, partner, where };
  }
  function clearing(c, n, places, mix) {
    const loose = mix(c.suspects.filter(o => o !== c.thief && o !== c.partner)); let left = n;
    for (const who of loose) for (const by of loose) if (left > 0 && by !== who && !c.says[by] && !c.stories[who].with.length && places[c.stories[by].place].includes(c.stories[who].place)) { c.says[by] = { kind: 'clear', who, place: c.stories[who].place }; left--; }
  }
  function fits(c, who) {
    const at = {}, others = c.suspects.filter(n => n !== who); for (const n of others) at[n] = c.stories[n].place;
    for (const n of others) { const s = c.stories[n]; if (s.with.some(o => at[o] !== s.place)) return false; const here = others.filter(o => o !== n && at[o] === s.place && !s.with.includes(o)); if (s.only && here.length) return false; if (s.sees && others.some(o => at[o] === s.sees)) return false; }
    for (const n in c.says) if (c.says[n].kind === 'clear' && at[c.says[n].who] !== c.says[n].place) return false;
    return matches(c).includes(who);
  }
  const matches = c => c.suspects.filter(n => [...c.clues, ...c.tips].every(q => c.facts[n][q.kind] === q.value)), answers = c => c.suspects.filter(n => fits(c, n));
  const doubtful = c => c.suspects.filter(n => fits({ ...c, clues: [], tips: [] }, n));
  function script(c, spots, { where = [], random = Math.random } = {}) {
    const pick = a => a[Math.floor(random() * a.length)], fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? ''), W = WORDS, doing = {}, lines = {};
    for (const n of c.suspects) { const s = c.stories[n], k = s.place + (n === c.thief ? '*' : ''); doing[k] ||= pick(spots[s.place].doing.filter(d => d !== doing[s.place] && d !== doing[s.place + '*'])); const kind = s.sees ? 'empty' : s.with.length ? (s.only ? 'justTwo' : 'together') : 'alone'; lines[n] = { where: fill(pick(W[kind]), { at: spots[s.place].at, doing: doing[k], who: s.with[0], see: s.sees && spots[s.sees].name }) }; }
    const tell = [...c.tips.map(t => ({ kind: 'tip', tip: t })), ...where], quiet = c.suspects.filter(n => n !== c.thief && !c.says[n]); for (let i = quiet.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [quiet[i], quiet[j]] = [quiet[j], quiet[i]]; }
    for (const t of tell) { const n = quiet.pop(); if (n) c.says[n] = t; else break; }
    const none = W.nothing.slice(); for (const n of c.suspects) { const s = c.says[n]; lines[n].saw = !s ? none.splice(Math.floor(random() * none.length), 1)[0] || W.nothing[0] : s.kind === 'tip' ? pick(W[s.tip.kind][s.tip.value]) : s.kind === 'clear' ? fill(pick(W.clear), { who: s.who, at: spots[s.place].at }) : s.kind === 'dog' ? pick(W.dog) : fill(pick(W[s.kind]), { place: s.name });
      lines[n].day = random() < .5 ? `${pick(W.snack[c.facts[n].snack])} ${pick(W.wheels[c.facts[n].wheels])}` : `${pick(W.wheels[c.facts[n].wheels])} ${pick(W.snack[c.facts[n].snack])}`; }
    c.lines = lines; return c;
  }
  function note(c, spots, n, what) {
    const N = WORDS.note, s = c.stories[n], q = c.says[n], fill = (t, o) => { const l = t.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? ''); return l[0].toUpperCase() + l.slice(1); };
    if (what === 'where') return fill(N[s.sees ? 'empty' : s.with.length ? (s.only ? 'justTwo' : 'together') : 'alone'], { at: spots[s.place].at, who: s.with[0], see: s.sees && spots[s.sees].name });
    if (what === 'day') return `${N.snack[c.facts[n].snack]} ${N.wheels[c.facts[n].wheels]}`;
    return !q ? N.nothing : q.kind === 'tip' ? N[q.tip.kind][q.tip.value] : q.kind === 'clear' ? fill(N.clear, { who: q.who, at: spots[q.place].at }) : fill(N[q.kind], { place: q.name });
  }
  function why(c, who) {
    const say = (k, v, n) => WORDS.fact[k][v].replace('{who}', n), bad = [...c.clues, ...c.tips].find(q => c.facts[who][q.kind] !== q.value); if (bad) return `${WORDS.proof[bad.kind][bad.value]} ${say(bad.kind, c.facts[who][bad.kind], who)}`;
    const s = c.stories[who]; if (s.with.length) return `${s.with[0]} was with ${who} the whole time.`; const by = c.suspects.find(n => c.says[n]?.kind === 'clear' && c.says[n].who === who); if (by) return `${by} saw ${who} right at three o’clock.`; return `Nobody’s story goes against ${who}’s.`;
  }
  function solution(c, spots) {
    const T = c.thief, P = c.partner, where = c.stories[T].place, out = [], place = spots[where];
    if (c.clash === 'crowd') { const [a, b] = c.suspects.filter(n => n !== T && c.stories[n].place === where); out.push(`${T} claimed to be alone ${place.at}. But ${a} and ${b} were there together, and they never saw ${T}.`); }
    else {
      out.push(c.clash === 'same' ? `${T} and ${P} both said they were alone ${place.at}. They can’t both be right, so one of them was lying.` : c.clash === 'friend' ? `${T} claimed to be with ${P} ${place.at}. But ${P} was alone ${spots[c.stories[P].place].at}. One of them was lying.` : `${T} claimed to be ${place.at}. But ${P} could see ${place.name}, and nobody was there. One of them was lying.`);
      const q = [...c.clues, ...c.tips].find(k => c.facts[P][k.kind] !== k.value); out.push(`${WORDS.proof[q.kind][q.value]} ${WORDS.fact[q.kind][c.facts[P][q.kind]].replace('{who}', P)} So it wasn’t ${P}. It was ${T}.`);
    }
    return out;
  }
  return { LEVEL, make, script, fits, matches, answers, doubtful, why, solution, note, THINGS };
})();
