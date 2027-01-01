const Moves = (() => {
  const wave = (t, speed, at = 0) => Math.sin(t * speed + at);
  const hang = (s, swing = 0, shape = 'easy') => ({ at: V3(s * (.272 - Math.abs(swing) * .02), .800 + swing * swing * .22, .050 + swing * .34), up: V3(-s * .22, .10 + swing * .5, 1), along: V3(-s * .07, -1, .12 + swing * .75), pole: V3(s * .30, 0, -1), shape }),
    loose = (s, out, swing = 0, long = .540) => { const z = .040 + swing * .45; return { hung: true, at: V3(s * out, -.078 - Math.sqrt(long * long - out * out - z * z), z), up: V3(-s * .22, .10 + swing * .5, 1), along: V3(-s * .07, -1, .12 + swing * .75), pole: V3(s, 0, -.7), shape: 'easy' }; };
  const round = (p, s, k) => { const b = 4 * k * (1 - k); p.x += s * .16 * b; p.y += .02 * b; p.z += .10 * b; };
  const low = () => ({ hung: true, at: V3(-.088, -.624, .033), along: V3(.07, -1, -.25), up: V3(-.36, -.28, 1), pole: V3(-1, 0, -2.3) }),
    high = (y = 0) => ({ at: V3(-.341, 1.443 + y, .010), along: V3(.13, .62, .77), up: V3(.04, .77, -.64) });
  const win = {
    pump(t) { const b = wave(t, 10.4), up = Math.max(0, b), y = -.030 + .034 * b; return { gun: low(), left: { at: V3(.312, 1.500 + .080 * b, .190 + .02 * b), up: V3(.30, .10, -.95), along: V3(-.06, 1, .06 - .10 * b), pole: V3(.62, -1, .02), shape: 'fist' }, hip: [0, y, 0], toe: [up * .35, up * .35], feet: [[-.135, -.03], [.135, .03]], nod: -.10 - .05 * b, turn: .10 * wave(t, 1.3), tip: .05 * wave(t, 5.2), bend: -.05 }; },
    cool(t) { const b = wave(t, 4.1); return { gun: high(), left: loose(1, .094, .02 * wave(t, 1.4)), hip: [-.026, .006, 0], tilt: -.040, side: .030, feet: [[-.108, -.03], [.140, .05]], toe: [0, .08], nod: -.09 + .07 * b, turn: -.16 + .12 * wave(t, .7), tip: .05, bend: -.07 }; },
    thumb(t) { const a = t * 8.2, b = Math.sin(a), up = Math.max(0, b), y = -.034 + .040 * b, lift = up * .055; return { gun: high(y + lift), left: { at: V3(.262, 1.235 + y + lift, .300), up: V3(-.10, 1, -.10), along: V3(-.42, .10, 1), pole: V3(.34, -1, -.30), shape: 'thumb' }, hip: [.010 * wave(t, 4.1), y, 0], lift, toe: [up * .50, up * .50], feet: [[-.120, -.02], [.120, .02]], nod: -.10, turn: .12 * wave(t, 4.1), tip: .08 * wave(t, 4.1), bend: -.05 }; },
  };
  const lose = {
    scuff(t) { const a = t * 1.9 % TAU, k = smooth(.2, 1.4, a) * smooth(5.6, 3.6, a), sigh = wave(t, 1.25); return { gun: low(), left: loose(1, .104, .02 * sigh, .534), hip: [-.034, .010 - .024 * k, 0], tilt: -.050, side: .035, feet: [[-.105, -.03], [.125 - .02 * k, .02 + .19 * k]], toe: [0, .06 + .34 * Math.sin(k * Math.PI)], nod: .36, turn: .10 + .10 * wave(t, .8), tip: -.05, bend: .09, shrug: -.012 + .012 * sigh }; },
    shake(t) { const sigh = wave(t, 1.4); return { gun: low(), left: loose(1, .076, .015 * sigh), hip: [.018, .006, 0], tilt: .026, side: -.018, feet: [[-.145, .05], [.118, -.03]], toe: [.06, 0], nod: .14, turn: .30 * wave(t, 2.3), tip: .06, bend: .02, shrug: .008 * sigh }; },
    slump(t) { const sigh = wave(t, 1.3); return { gun: { at: V3(-.105, 1.000 + .008 * sigh, .218), along: V3(.60, -.68, .42), up: V3(-.02, .52, .85) }, hip: [0, .006, 0], feet: [[-.120, -.02], [.120, .05]], nod: .40, turn: .14 * wave(t, 1.1), tip: .04, bend: .15 + .015 * sigh, shrug: -.016 + .010 * sigh }; },
  };
  const fly = (t, k = 0) => { const b = wave(t, 2.3), to = (a, c) => a.lerp(c, k); return { gun: low(), left: { at: to(V3(.440, 1.130 + .03 * b, .120), V3(.150, 2.005, .070)), up: to(V3(-.2, .4, 1), V3(-1, 0, .25)), along: to(V3(.5, -.7, .35), V3(-.04, 1, .08)), pole: to(V3(.6, 0, -1), V3(1, .1, -.6)), shape: k > .45 ? 'fist' : 'easy' }, hip: [0, .020 + .012 * b, 0], feet: [[-.088 + .02 * k, -.13 + .05 * k + .03 * b], [.088 - .02 * k, .07 - .13 * k - .03 * b]], lift: .09 - .15 * k, toe: [.80 + .25 * k, .80 + .25 * k], nod: -1.05 * k, turn: .06 * wave(t, .9) * (1 - k), bend: -.06 * k }; };
  const WIN = { Ethan: win.pump, Eli: win.cool, Evan: win.thumb }, LOSE = { Ethan: lose.scuff, Eli: lose.shake, Evan: lose.slump };
  const won = name => WIN[name] || win.pump, lost = name => LOSE[name] || lose.slump;
  const sulk = (seat, tall) => t => { const b = Math.sin(t * .9), k = seat / tall - .486, fist = s => ({ at: V3(s * .046, .936 + k * .75 + .002 * b, .428 + k * .5), up: V3(-s * .30, .12, -1), along: V3(-s * .30, 1, -.06), pole: V3(s * .42, -1, .02), shape: 'fist' }); return { left: fist(1), right: fist(-1), hip: [0, seat / tall - .773, 0], feet: [[-.150, .40], [.165, .37]], lift: .050 + k * .8, toe: [.42 + k * 4, .42 + k * 4], bend: 1.17 + k * 2.4 + .008 * b, nod: .11 + .01 * b }; };
  const idle = t => ({ left: hang(1, .012 * Math.sin(t * .8)), right: hang(-1, .012 * Math.sin(t * .8 + 2)), feet: [[-.105, -.03], [.110, .05]] });
  return { hang, loose, round, win, lose, fly, won, lost, sulk, idle };
})();
