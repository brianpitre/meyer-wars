const Passengers = (() => {
  const { B, handRest } = Bones;
  const ROUND = s => [s * (.0125 - .036), 0, .030], facing = (s, along, palm) => V3().crossVectors(along.clone().normalize(), palm.clone().normalize().multiplyScalar(-s));
  Object.assign(Folks.THINGS, {
    shaker: { shape: 'cup', build(add, s) {
      const [x, , z] = ROUND(s), at = place(x, .012, z); add(SHAPE.spin([[0, -.092], [.028, -.092], [.0305, -.088], [.0375, .034], [.0385, .036], [.0385, .046], [.0370, .048], [.0290, .072], [.0175, .082], [.0170, .100], [.0120, .108], [0, .110]], 28), at, '#D9DEE1', .92); for (const y of [-.060, .041, .083]) add(SHAPE.ring(y < 0 ? .0325 : y < .05 ? .0387 : .0177, .0012, 28, 5), place(x, .012 + y, z), '#A7AEB3', .9);
    } },
    glass: { shape: 'cup', build(add, s) {
      const [x, , z] = ROUND(s), at = (y, o) => place(x, y, z, o); add(SHAPE.spin([[0, -.058], [.0270, -.058], [.0290, -.054], [.0365, .062], [.0372, .066], [.0350, .066], [.0345, .050], [0, .050]], 26), at(.010), (X, Y) => Y > .060 ? '#E9F4F2' : Y > .022 ? '#FFC53D' : Y > -.016 ? '#F99B2E' : '#F0703A', .85);
      add(SHAPE.cyl(.0024, .0024, .150, 7), place(x + s * .012, .086, z + .006, { rz: -s * .22 }), '#FFFFFF', .5); { const m = place(x - s * .018, .116, z - .004, { rz: s * .42 }); add(SHAPE.cyl(.0010, .0010, .096, 5), m.clone().multiply(place(0, -.040, 0)), '#C9A274', .2); add(SHAPE.cyl(.0010, .034, .017, 10, true), m, (X, Y, Z) => Math.floor((Math.atan2(Z, X) / TAU + 1) * 10) % 2 ? '#F0507A' : '#FFE07A', .2, true); }
      add(SHAPE.cyl(.0150, .0150, .0045, 18), place(x + s * .030, .074, z - .012, { rz: Math.PI / 2, rx: .3 }), (X, Y, Z) => Math.hypot(X, Z) > .0125 ? '#F08A2C' : '#FFD27A', .5);
    } },
    camera: { shape: 'cup', build(add, s) {
      const o = -s, X = o * .062, Z = .030, at = (x, y, z, q) => place(X + o * x, y, Z + z, q), K = '#23262B'; add(SHAPE.box(.126, .078, .040, .010), at(0, 0, 0), K, .3); add(SHAPE.box(.128, .016, .0405, .003), at(0, .0265, 0), '#C9CDD0', .7); add(SHAPE.box(.040, .022, .034, .006), at(.004, .046, 0), '#C9CDD0', .7); add(SHAPE.box(.030, .070, .030, .010), at(-.050, -.002, .018), '#15171A', .15);
      add(SHAPE.spin([[0, 0], [.0300, 0], [.0300, .014], [.0275, .016], [.0275, .042], [.0295, .044], [.0295, .056], [.0265, .056], [.0240, .046], [0, .046]], 30), at(.012, -.003, .018, { rx: Math.PI / 2 }), (x, y) => y > .052 ? '#E4B33A' : '#1A1C20', .5); add(SHAPE.ball(1, 18, 12), at(.012, -.003, .060, { sx: .0235, sy: .0235, sz: .008 }), '#31506E', .95); add(SHAPE.cyl(.0070, .0070, .006, 14), at(-.044, .042, .004), '#E4B33A', .6); add(SHAPE.box(.014, .009, .002, .001), at(-.030, .026, .021), '#F4F4F0', .9);
      add(SHAPE.hose([[X - .064, .030, Z], [X - .072, .060, Z - .030], [X - .040, .030, Z - .090], [X + .010, -.060, Z - .100], [X + .060, -.030, Z - .070], [X + .074, .040, Z - .020], [X + .064, .030, Z]], .0030, { rings: 40, sides: 6 }), null, '#C9673A', .1);
    } },
    tray: { shape: 'tray', build(add, s) {
      const up = -s, X = up * .030, flat = { rz: Math.PI / 2 }, at = (h, y, z, o) => place(X + up * h, y, z, o); add(SHAPE.spin([[0, 0], [.172, 0], [.184, .010], [.186, .016], [.182, .016], [.170, .006], [0, .006]], 44), place(X, 0, .020, { rz: up > 0 ? -Math.PI / 2 : Math.PI / 2 }), (x, y, z) => Math.hypot(x, z) > .176 ? '#F2E7C8' : '#C9CED2', .8);
      for (const [y, z, c, d] of [[-.070, .080, '#F7A13C', '#F0507A'], [.082, .060, '#8ED1C4', '#FFE07A'], [.010, -.082, '#F0616E', '#8CE0FF']]) { const m = place(X, y, z, { rz: up > 0 ? -Math.PI / 2 : Math.PI / 2 }); add(SHAPE.spin([[0, .008], [.026, .008], [.028, .012], [.036, .112], [.034, .112], [.033, .098], [0, .098]], 22), m, (x, h) => h > .104 ? '#E9F4F2' : c, .85); add(SHAPE.cyl(.0024, .0024, .13, 6), m.clone().multiply(place(.012, .135, 0, { rz: -.25 })), d, .4); }
    } },
  });
  const old = { ...Folks.HOLD }, HOLD = {
    shaker: (s, w) => ({ ...old.cup(s, w), shape: 'cup' }), glass: (s, w) => ({ ...old.cup(s, w), shape: 'cup' }),
    camera: (s, w) => ({ at: V3(s * .150, 1.140 + w * .010, .285 + w * .012), up: V3(-s * .05, 1, .10), along: V3(-s * .12, -.06, 1), pole: V3(s * .70, -1, -.30), shape: 'cup' }),
    tray: (s, w) => { const along = V3(s * .55, .02, .84); return { at: V3(s * .330, 1.265 + w * .006, .215), along, up: facing(s, along, V3(0, 1, 0)), pole: V3(s * .40, -1, -.25), shape: 'tray' }; },
  };
  Object.assign(Folks.HOLD, HOLD);
  const sin = (t, v, a = 0) => Math.sin(t * v + a), pulse = (t, every, long) => { const k = t % every; return smooth(0, .35, k) * smooth(long, long - .35, k); };
  const hand = (at, along, up, pole, shape) => ({ at: V3(...at), along: V3(...along), up: V3(...up), pole: V3(...pole), shape });
  const flat = (s, x, y, z, { in: turn = .25, tip = -.08, shape = 'open', pole = [s * .8, -.35, -.6] } = {}) => { const along = V3(-s * turn, tip, 1); return { at: V3(s * x, y, z), along, up: facing(s, along, V3(0, -1, 0)), pole: V3(...pole), shape }; };
  const tipped = (h, r) => { const c = Math.cos(r), e = Math.sin(r); for (const n of ['at', 'along', 'up', 'pole']) { const v = h[n] = h[n].clone(), low = n === 'at' ? .935 : 0, y = v.y - low, z = v.z; v.y = low + y * c - z * e; v.z = y * e + z * c; } return h; };
  const swap = (s, a, b) => s > 0 ? { left: a, right: b } : { left: b, right: a };
  const sit = (seat, { back = -.05, knees = .42, wide = .10, lift = 0 } = {}) => ({ hip: [0, seat - .773, back], feet: [[-wide, knees], [wide, knees]], lift });
  const DOES = {
    stand: (p, t) => ({ stance: { ...p.arms(t), feet: [[-.105, -.03], [.110, .05]] } }),
    chat: (p, t) => ({ stance: { ...p.arms(t, pulse(t, 7, 4.2)), feet: [[-.110, .02], [.115, -.02]], hip: [.012 * sin(t, .9), 0, 0] }, nod: .05 * sin(t, 2.1), turn: .12 * sin(t, .7), mood: p.talks(t) }),
    rail: (p, t) => ({ stance: { left: p.side > 0 && p.guy.holds ? p.hold(t) : flat(1, .24, 1.085 / p.tall, .335), right: p.side < 0 && p.guy.holds ? p.hold(t) : flat(-1, .24, 1.085 / p.tall, .335), feet: [[-.115, -.02], [.125, .03]], bend: .10, hip: [0, -.006, -.03] }, turn: .55 * sin(t, .23) * sin(t, .41, 1), nod: .05 + .05 * sin(t, .3), mood: 'hum' }),
    snap: (p, t) => { const s = p.side, k = pulse(t, 6.2, 3.4), a = p.hold(t), up = hand([s * .098, 1.565, .205], [-s * .05, -.02, 1], [0, 1, 0], [s * .85, -.60, .10], 'cup'), o = hand([-s * .060, 1.505, .250], [s * .70, .35, .45], [s * .15, .55, -.80], [-s * .75, -.80, .15], 'easy'), rest = Moves.hang(-s, .02, 'rest'); for (const n of ['at', 'along', 'up', 'pole']) { a[n].lerp(up[n], k); o[n].lerpVectors(rest[n], o[n].clone(), k); } o.shape = k > .5 ? 'easy' : 'rest'; return { stance: { ...swap(s, a, o), feet: [[-.14, -.05], [.14, .08]], bend: .04 * k }, nod: lerp(.34 * smooth(3.4, 3.9, t % 6.2), .0, k), mood: k > .5 ? 'focus' : 'grin' }; },
    helm: (p, t) => { const k = .05 * sin(t, .35) + .03 * sin(t, .9), w = a => [.395 * Math.sin(a), 1.035 + .395 * Math.cos(a)], g = s => { const a = s * .93 + k, [x, y] = w(a); return hand([x, y, .445], [-s * .25, -.15, 1], [Math.cos(a) * -s, Math.abs(Math.sin(a)), -.1], [s * .8, -.7, -.3], 'grip'); }; return { stance: { left: g(1), right: g(-1), feet: [[-.15, -.04], [.15, .04]] }, turn: .32 * sin(t, .21) * sin(t, .37, 2), nod: -.02 + .03 * sin(t, .5), mood: pulse(t, 23, 6) > .5 ? 'hum' : 'calm' }; },
    desk: (p, t) => { const k = pulse(t, 11, 5); return { stance: { left: flat(1, .20, 1.083 / p.tall, .345, { in: .5 }), right: k > .02 ? (a => { const b = Folks.free(-1, 0, 0, 1, t); for (const n of ['at', 'along', 'up', 'pole']) a[n].lerp(b[n], k); a.shape = 'open'; return a; })(flat(-1, .20, 1.083 / p.tall, .345, { in: .5 })) : flat(-1, .20, 1.083 / p.tall, .345, { in: .5 }), feet: [[-.10, 0], [.10, .02]], bend: .05 }, turn: .30 * sin(t, .31) * (1 - k), nod: k ? .03 * sin(t, 4) : .10, mood: k > .5 ? p.talks(t) : 'hum' }; },
    shake: (p, t) => { const s = p.side, k = pulse(t, 13, 6), b = sin(t, 19) * k, a = hand([s * .135, 1.300 + .045 * b, .285 + .015 * b], [-s * .45, .10, 1], [s * .10, 1, -.35], [s * .90, -.55, -.10], 'cup'), o = hand([-s * .040, 1.215 + .045 * b, .305 + .015 * b], [s * .95, .18, .45], [0, .75, -.65], [-s * .85, -.60, 0], 'open'), r = flat(-s, .25, 1.095 / p.tall, .36), h = p.hold(t); for (const n of ['at', 'along', 'up', 'pole']) { a[n].lerp(h[n], 1 - k); o[n].lerp(r[n], 1 - k); } return { stance: { ...swap(s, a, o), feet: [[-.14, 0], [.14, .02]], hip: [.008 * b, 0, 0] }, turn: .35 * sin(t, .33) * (1 - k), nod: .04 + .02 * b, mood: k > .4 ? 'grin' : 'hum' }; },
    piano: (p, t) => { const g = s => { const x = .19 + .10 * sin(t, .9, s) + .05 * sin(t, 2.3, s * 2), b = Math.max(0, sin(t, 9.2, s * 1.4)) * .022 + Math.max(0, sin(t, 5.9, s)) * .014; return flat(s, x, .868 / p.tall + b, .455, { in: .10, tip: -.14, shape: 'easy', pole: [s * .9, -.45, -.5] }); }; return { stance: { left: g(1), right: g(-1), ...sit(.525 / p.tall, { knees: .44 }), bend: .10 + .03 * sin(t, 1.1), side: .03 * sin(t, .8) }, ground: false, nod: .22 + .05 * sin(t, 2.2), turn: .18 * sin(t, .6), mood: pulse(t, 9, 4) > .5 ? 'hum shut' : 'hum' }; },
    soak: (p, t) => ({ stance: { left: hand([.575, .888, -.285], [.90, -.10, .05], [.05, .20, 1], [.1, -.25, -1], 'open'), right: hand([-.575, .888, -.285], [-.90, -.10, .05], [-.05, .20, 1], [-.1, -.25, -1], 'open'), ...sit(.43, { back: 0, knees: .46 }), bend: -.10 }, ground: false, nod: -.10 + .03 * sin(t, .5), turn: .25 * sin(t, .17), mood: pulse(t, 19, 11) > .5 ? 'hum shut' : 'hum' }),
    coffee: (p, t) => { const s = p.side, k = pulse(t, 9.5, 2.6), a = hand([s * .190, .845 / p.tall, .440], [-s * .45, .05, 1], [s * .05, 1, -.10], [s * .8, -.7, -.3], 'cup'), m = hand([s * .075, 1.085, .235], [-s * .60, .25, .75], [s * .10, .95, .55], [s * .95, -.60, .05], 'cup'); for (const n of ['at', 'along', 'up', 'pole']) a[n].lerp(m[n], k); const say = pulse(t + 4, 9.5, 3.6), o = flat(-s, .15, .790 / p.tall, .400, { in: .6 }); if (say > .01) { const b = Folks.free(-s, 0, 0, 1, t); b.at.y -= .22; b.at.z += .08; for (const n of ['at', 'along', 'up', 'pole']) o[n].lerp(b[n], say * .8); } return { stance: { ...swap(s, a, o), ...sit(.480 / p.tall, { back: -.06 }), bend: .07 }, ground: false, nod: .05 + .10 * k, turn: (p.spec.turn || 0) + .06 * sin(t, .8), mood: k > .3 ? 'hum shut' : say > .5 ? p.talks(t) : 'hum' }; },
    read: (p, t) => {
      const s = p.side, up = p.spec.up, k = pulse(t, 17, 1.2), w = .01 * sin(t, .8), along = V3(-s * .42, .12, .90), book = { at: V3(s * .085, 1.215 + w, .345), along, up: facing(s, along, V3(0, .90, -.42)), pole: V3(s * .75, -1, -.05), shape: 'tray' };
      const rest = hand([-s * .070, 1.060, .175], [s * .95, .05, .22], [0, .95, .35], [-s * .9, -.45, -.25], 'rest'), page = hand([-s * .100, 1.255, .345], [s * .60, .30, .60], [s * .15, .80, -.45], [-s * .85, -.75, 0], 'rest'); for (const n of ['at', 'along', 'up', 'pole']) rest[n].lerp(page[n], k);
      return { ...p.lie(), stance: { ...swap(s, tipped(book, up), tipped(rest, up)), ...p.flat(t) }, nod: up + .62, turn: s * .05 + .03 * sin(t, .9), mood: 'calm' };
    },
    dance: (p, t) => { const b = sin(t, 7.4), c = sin(t, 3.7), up = Math.max(0, b), g = s => hand([s * (.310 + .05 * c * s), 1.240 + .10 * sin(t, 3.7, s * 1.57), .190 + .05 * b], [-s * .15, .85, .45], [-s * .45, .25, -.80], [s * .85, -.80, -.15], 'fist'); return { stance: { left: g(1), right: g(-1), hip: [.045 * c, -.032 + .030 * b, 0], tilt: .070 * c, side: -.055 * c, feet: [[-.130 + .03 * c, .04 * c], [.130 + .03 * c, -.04 * c]], toe: [c > 0 ? up * .5 : 0, c < 0 ? up * .5 : 0], nod: .06 * b, tip: .07 * c }, turn: .16 * sin(t, 1.85), mood: pulse(t, 8, 4) > .5 ? 'joy' : 'grin' }; },
    puff: (p, t) => { const s = p.side, k = pulse(t, 5.4, 2.2), a = p.hold(t), m = hand([s * .070, 1.440, .215], [-s * .55, .55, .60], [s * .05, .55, .85], [s * .95, -.55, .10], 'cup'), b = sin(t, 9.5) * (1 - k); for (const n of ['at', 'along', 'up', 'pole']) a[n].lerp(m[n], k); return { stance: { ...swap(s, a, Moves.hang(-s, .18 * b, 'rest')), hip: [.014 * sin(t, 4.75), -.016 + .014 * b, 0], feet: [[-.10, .02], [.10, -.02]], toe: [Math.max(0, sin(t, 4.75)) * .55 * (1 - k), Math.max(0, -sin(t, 4.75)) * .55 * (1 - k)] }, nod: -.20 * k, mood: k > .3 ? 'hum shut' : 'grin' }; },
    play: (p, t) => { const b = sin(t, 6.1), c = sin(t, 17); return { stance: { left: hand([.165 + .018 * b, 1.055 / p.tall, .365 + .012 * c], [-.25, -.35, 1], [-.95, .25, .1], [.9, -.6, -.3], 'fist'), right: hand([-.130 + .025 * sin(t, 2.7), (1.010 + .010 * c) / p.tall, .345], [.15, -.45, 1], [.95, .30, .15], [-.9, -.6, -.3], 'open'), feet: [[-.15, -.04], [.15, .03]], bend: .16, hip: [.014 * b, -.02, -.03], side: .035 * b }, nod: .20, turn: .03 * b, mood: pulse(t, 12, 2.4) > .5 ? 'joy' : 'focus' }; },
    serve: (p, t) => { const s = p.side, k = .5 + .5 * pulse(t, 8, 5), o = hand([-s * .060, 1.060, .175], [s * .95, .02, .25], [0, .9, .4], [-s * .9, -.4, -.3], 'rest'); return { stance: { ...swap(s, p.hold(t), o), feet: [[-.09, 0], [.09, .02]], bend: .12 * k }, nod: .18 * k, mood: p.talks(t) }; },
    look: (p, t) => ({ stance: { ...p.arms(t), feet: [[-.10, .03], [.12, -.03]], bend: .10 + .05 * sin(t, .5) }, nod: .18 + .08 * sin(t, .4), turn: .30 * sin(t, .33), mood: 'hum' }),
  };
  function lighter(list, cell) {
    const known = new Map(), sum = [], to = [], tris = new Set(), I = []; const sixth = (x, y, z) => { const a = Math.abs(x), b = Math.abs(y), c = Math.abs(z); return a > b && a > c ? (x > 0 ? 0 : 1) : b > c ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5; };
    for (const g of list) {
      const p = g.attributes.position.array, n = g.attributes.normal.array, t = g.attributes.tint.array, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, ix = g.index.array, many = p.length / 3, to2 = new Int32Array(many);
      for (let i = 0; i < many; i++) {
        const a = i * 3, b = i * 4, x = p[a], y = p[a + 1], z = p[a + 2]; let big = 0; for (let k = 1; k < 4; k++) if (sw[b + k] > sw[b + big]) big = k;
        const key = (((Math.floor(x / cell) + 2048) * 4096 + Math.floor(y / cell) + 2048) * 4096 + Math.floor(z / cell) + 2048) * 9216 + (sixth(n[a], n[a + 1], n[a + 2]) * 24 + si[b + big]) * 64 + (t[b] >> 6) * 16 + (t[b + 1] >> 6) * 4 + (t[b + 2] >> 6); let k = known.get(key);
        if (k === undefined) { k = sum.length; known.set(key, k); sum.push([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, [si[b], si[b + 1], si[b + 2], si[b + 3]], [sw[b], sw[b + 1], sw[b + 2], sw[b + 3]]]); }
        const q = sum[k]; q[0] += x; q[1] += y; q[2] += z; q[3] += n[a]; q[4] += n[a + 1]; q[5] += n[a + 2]; q[6] += t[b]; q[7] += t[b + 1]; q[8] += t[b + 2]; q[9] += t[b + 3]; q[10]++; to2[i] = k;
      }
      for (let i = 0; i < ix.length; i += 3) { const a = to2[ix[i]], b = to2[ix[i + 1]], c = to2[ix[i + 2]]; if (a === b || b === c || a === c) continue; const lo = Math.min(a, b, c), key = lo === a ? a * 1e10 + b * 1e5 + c : lo === b ? b * 1e10 + c * 1e5 + a : c * 1e10 + a * 1e5 + b; if (tris.has(key)) continue; tris.add(key); I.push(a, b, c); }
    }
    const m = sum.length, P = new Float32Array(m * 3), N = new Float32Array(m * 3), T = new Uint8Array(m * 4), S = new Uint8Array(m * 4), W = new Float32Array(m * 4); sum.forEach((q, i) => { const l = Math.hypot(q[3], q[4], q[5]) || 1; for (let k = 0; k < 3; k++) { P[i * 3 + k] = q[k] / q[10]; N[i * 3 + k] = q[3 + k] / l; } for (let k = 0; k < 4; k++) { T[i * 4 + k] = q[6 + k] / q[10]; S[i * 4 + k] = q[11][k]; W[i * 4 + k] = q[12][k]; } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('tint', new THREE.BufferAttribute(T, 4, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(S, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); g.setIndex(new THREE.BufferAttribute(m > 65535 ? Uint32Array.from(I) : Uint16Array.from(I), 1)); return g;
  }
  const NEAR = 6, FAR = 15, SIGHT = 75, V = V3(), LOOK = V3();
  class Passenger {
    constructor(guy, spec, n) {
      this.guy = guy; this.id = PASSENGERS.indexOf(guy); this.name = guy.name; this.title = guy.name + (guy.job || ', a passenger'); this.tint = guy.tint; this.spec = spec; this.n = n; this.tall = guy.tall; this.side = guy.hand === 'left' ? 1 : -1; this.pace = guy.pace || 1.15; this.person = new People.Person(guy); this.body = { x: 0, y: 0, z: 0, vx: 0, vz: 0, r: .33 }; this.me = { slot: -1 };
      const p = this.person, m = p.made, thing = guy.holds && (guy.thing ||= Folks.thing(guy.holds, this.side)), first = i => Object.values(m.hands[i])[0], list = [m.body, first(0), first(1), ...(thing ? [thing] : [])]; p.hold(null); if (thing) p.carry(thing);
      this.whole = p.group.children.filter(c => c.material === p.cloth && c.geometry !== m.face); const light = guy.light ||= [.018, .036].map(c => lighter(list, c)); this.light = light.map(g => { const k = p.add(g, p.cloth); k.visible = false; return k; }); this.hands = p.hands.flat(); this.level = 0;
      if (Look.make.cheap) { for (const c of this.whole) p.group.remove(c); this.whole = []; this.hands = []; p.hands = [[], []]; m.body = m.hands = null; }
      const now = [p.hands[0][0], p.hands[1][0]]; this.grips = now; p.shape = (i, k) => { now[i] = p.hands[i].find(h => h.shape === k) || now[i]; }; this.fresh();
    }
    fresh() { this.t = this.n * 7.31; this.clock = 0; this.off = this.aside = 0; this.go = 1; this.yaw = this.spec.yaw ?? 0; this.marks = 0; this.flinch = 0; this.sore = 0; this.shock = 0; this.saying = 0; this.telling = 0; this.tell = 0; this.head = 0; this.chin = 0; this.held = 0; this.back = 0; this.thin = 0; this.by = null; this.person.clean(); this.person.now = {}; this.at = null; }
    hold(t, w = 0, fast = 0) { const s = this.side, k = this.guy.holds; return k ? Folks.HOLD[k](s, s * w, fast) : Folks.free(s, s * w, fast, 0, t); }
    arms(t, tell = 0, w = 0, fast = 0) { const s = this.side; return swap(s, this.hold(t, w, fast), Folks.free(-s, -s * w, fast, Math.max(tell, this.tell), t)); }
    talks(t) { return Math.sin(t * 21) + Math.sin(t * 13.7) > -.25 && pulse(t, 7, 4.2) > .2 ? 'say' : 'hum'; }
    lie() { return { ground: false, lean: -Math.PI / 2 }; }
    flat(t) { const up = this.spec.up; return { bend: up, feet: [[-.085, .010], [.085 + .01 * sin(t, .3), .022]], toe: [.10 + .06 * sin(t, .7), -.05 + .06 * sin(t, .5, 1)], hip: [0, 0, 0] }; }
    middle(o = V3()) { const h = this.person.hits; return o.copy(h[1].a).lerp(h[1].b, .5); }
    canBeHit() { return on; }
    struck(o, d, far, fat) { const b = this.body, x = b.x - o.x, y = b.y + .9 - o.y, z = b.z - o.z, t = clamp(x * d.x + y * d.y + z * d.z, 0, far); return Math.hypot(x - d.x * t, y - d.y * t, z - d.z * t) > 1.5 + fat ? null : this.person.struck(o, d, far, fat); }
    painted(b, hit, d) { hit.p = this.person.spot(hit); Game.strike(b.by, this.id, hit, b, d); }
    wet(by, spot, size = .085) { if (spot) this.person.markAt(this.marks++ % 7, spot, by.guy.paint, size); this.flinch = 1; this.shock = .9; this.sore = 5.5; this.heed = by; }
    speak(sec) { this.saying = sec; this.telling = sec * .9; }
    place(c) {
      const o = this.at || (this.at = {}), r = this.round; if (!r) { const q = this.spec; o.x = q.x; o.y = q.y; o.z = q.z; o.yaw = q.yaw; o.does = q.does; o.walk = false; o.t = this.t; return o; }
      let k = this.leg || 0; if (!(c >= r[k].from && c < r[k].to)) k = r.findIndex(q => c < q.to); if (k < 0) k = 0; const q = r[this.leg = k]; o.walk = !!q.way; o.q = q;
      if (!q.way) { o.x = q.x; o.y = q.y; o.z = q.z; o.yaw = q.yaw; o.does = q.does; o.t = c - q.from; o.left = q.to - c; return o; }
      const t = c - q.from, T = q.to - q.from, E = q.ease, s = clamp(t < E ? .5 * q.pace * t * t / E : t > T - E ? q.long - .5 * q.pace * (T - t) * (T - t) / E : q.pace * (t - E / 2), 0, q.long) / STEP, i = Math.min(Math.floor(s), q.many - 2), f = s - i, w = q.way; o.x = lerp(w[i * 3], w[i * 3 + 3], f); o.y = lerp(w[i * 3 + 1], w[i * 3 + 4], f); o.z = lerp(w[i * 3 + 2], w[i * 3 + 5], f);
      const a = Math.max(0, i - 1), b = Math.min(q.many - 1, i + 3); o.yaw = Math.atan2(w[b * 3] - w[a * 3], w[b * 3 + 2] - w[a * 3 + 2]); o.does = 'walk'; o.t = t; o.left = T - t; return o;
    }
    move(dt, crowd) {
      const b = this.body, ox = b.x, oz = b.z; this.t += dt; for (const k of ['sore', 'shock', 'saying', 'telling']) this[k] = Math.max(0, this[k] - dt); this.flinch = damp(this.flinch, 0, 5, dt); this.tell = damp(this.tell, this.telling > 0 ? 1 : 0, 7, dt);
      let go = this.sore > 3 ? 0 : 1, want = 0; const o = this.at || this.place(this.clock); this.by = null; this.back = Math.max(0, this.back - dt); this.thin = Math.max(0, this.thin - dt); const turned = this.back > 0;
      if (this.round && o.walk) {
        const s = turned ? -1 : 1, hx = Math.sin(o.yaw) * s, hz = Math.cos(o.yaw) * s, rx = -Math.cos(o.yaw), rz = Math.sin(o.yaw); for (const c of crowd) {
          const q = c.body; if (q === b || Math.abs(q.y - b.y) > 1.5 || this.thin && c.round) continue; const dx = q.x - o.x, dz = q.z - o.z, ahead = dx * hx + dz * hz, side = dx * rx + dz * rz; if (ahead < -.35 || ahead > 2.3 || Math.abs(side) > 1.25) continue;
          const meets = !turned && c.round && c.at?.walk && !c.back && Math.sin(c.at.yaw) * hx + Math.cos(c.at.yaw) * hz < -.3, aside = meets ? Math.max(0, side + .80) : side > 0 ? side - .80 : side + .80; if (meets) want = Math.max(want, aside); else if (Math.abs(side - want) < .78 && Math.abs(aside) > Math.abs(want)) want = aside;
          const near = Math.hypot(q.x - b.x, q.z - b.z), straight = ((q.x - b.x) * hx + (q.z - b.z) * hz) / (near || 1); if (straight > .55 && near < 1.05) { const k = smooth(.66, .98, near); if (k < go) { go = k; this.by = c; } }
        }
        want = clamp(want, -.85, .85);
      }
      this.off = damp(this.off, want, 3.2, dt); this.go = damp(this.go, go, go < this.go ? 14 : 4, dt); if (this.go < .02) this.go = 0; this.held = this.round && o.walk && this.go < .25 && !this.sore ? this.held + dt : 0; if (this.held > 1.1 && this.by?.held > 1 && this.n > this.by.n) { this.back = 2.8; this.held = 0; lost.backs = (lost.backs || 0) + 1; } if (this.held > 12 && this.by?.round) { this.thin = 2.5; this.held = 0; lost.thins = (lost.thins || 0) + 1; }
      if (this.round) { this.clock += dt * this.go * (turned ? -1 : 1) + this.drift(dt); const T = this.lap; this.clock = (this.clock % T + T) % T; } const q = this.place(this.clock);
      if (q.walk) {
        const hx = Math.sin(q.yaw), hz = Math.cos(q.yaw), room = (k, on) => { const x = T3.x = q.x + hx * on - hz * k, z = T3.z = q.z + hz * on + hx * k; T3.y = q.y; Walk.push(T3, .30, 1.79, .38); return Math.hypot(T3.x - x, T3.z - z) < .07 && Math.abs(Walk.floor(x, z, q.y + .38, .2) - q.y) < .30; };
        let k = this.off; for (let i = 0; Math.abs(k) > .02 && !(room(k, 0) && room(k, .6)); i++) k = i > 3 ? 0 : k * .65; this.aside += clamp(k - this.aside, -1.3 * dt, 1.3 * dt);
        T3.x = q.x - hz * this.aside; T3.y = q.y; T3.z = q.z + hx * this.aside; if (!this.thin) for (const c of crowd) { const e = c.body, dx = T3.x - e.x, dz = T3.z - e.z, near = Math.hypot(dx, dz); if (e !== b && c.round && near < .62 && near > .01 && Math.abs(e.y - b.y) < 1.5) { T3.x += dx / near * (.62 - near); T3.z += dz / near * (.62 - near); } } Walk.push(T3, .28, 1.79, .38); if (Math.abs(this.aside) > .02) T3.y = Walk.floor(T3.x, T3.z, q.y + .38, .2);
        const d = Math.hypot(T3.x - b.x, T3.z - b.z), most = (this.pace * 1.6 + .5) * dt, f = d > 1.5 || d < most ? 1 : most / d; b.x += (T3.x - b.x) * f; b.z += (T3.z - b.z) * f; b.y = damp(b.y, T3.y, 18, dt); if (Math.abs(b.y - T3.y) > .6) b.y = T3.y;
      } else { this.aside = 0; const d = Math.hypot(q.x - b.x, q.z - b.z), f = d > 1.5 ? 1 : Math.min(1 - Math.exp(-9 * dt), d > 1e-4 ? this.pace * 1.3 * dt / d : 1); b.x += (q.x - b.x) * f; b.z += (q.z - b.z) * f; b.y = q.y; }
      const k = dt > 0 ? 1 / dt : 0, vx = (b.x - ox) * k, vz = (b.z - oz) * k, v = Math.hypot(vx, vz); if (v > 6) b.vx = b.vz = 0; else { b.vx = damp(b.vx, vx, 16, dt); b.vz = damp(b.vz, vz, 16, dt); }
      let face = q.yaw + (turned && q.walk ? Math.PI : 0); if (this.sore > .8 && this.heed && !this.seated) face = Math.atan2(this.heed.body.x - b.x, this.heed.body.z - b.z); const off = turn(this.yaw, face); this.yaw = turn(0, this.yaw + clamp(off * (1 - Math.exp(-7 * dt)), -4.2 * dt, 4.2 * dt)); this.spin = dt > 0 ? Math.min(3, Math.abs(off) * 2) : 0;
    }
    drift(dt) { if (this.aim === undefined) return 0; this.aim += dt * this.go * (this.back > 0 ? -1 : 1); const T = this.lap, d = ((this.aim - this.clock + T * 1.5) % T + T) % T - T / 2; if (Math.abs(d) > 6) { this.clock = this.aim; return 0; } return clamp(d, -.45 * dt * (1 + Math.abs(d)), .45 * dt * (1 + Math.abs(d))); }
    glance(dt, fighters) {
      const b = this.body, q = this.at; let to = null, best = this.sore ? 30 : this.seated ? 3.6 : 3.2; if (this.sore && this.heed) to = this.heed.body; else for (const f of fighters) { if (f.out || f.gone || f.unseen) continue; const d = Math.hypot(f.body.x - b.x, f.body.z - b.z); if (d < best && Math.abs(f.body.y - b.y) < 1.8) { best = d; to = f.body; } }
      let k = 0, side = 0, up = 0; if (to) { const a = turn(this.yaw, Math.atan2(to.x - b.x, to.z - b.z)); if (Math.abs(a) < 1.9 && !this.lying) { k = 1; side = clamp(a, -1.05, 1.05); up = clamp(Math.atan2(this.eyes() - 1.58 - (to.y - b.y), Math.max(.9, Math.hypot(to.x - b.x, to.z - b.z))), -.5, .5); } } this.heeds = damp(this.heeds || 0, k, 4, dt); if (k) { this.head = damp(this.head, side, 6, dt); this.chin = damp(this.chin, up, 6, dt); } return q;
    }
    eyes() { return this.seated ? 1.18 : 1.60 * this.tall; }
    pose(dt) {
      const b = this.body, p = this.person, q = this.at, n = p.now, run2 = n.run || 0, fast = n.fast || 0, w = Math.cos(p.ph * TAU - .3) * run2, t = this.t, still = !q.walk, cross = this.sore > 0 && !this.seated && !this.lying, act = still && !cross ? DOES[q.does] : null, shuffle = still ? Math.min(.55, this.spin * .25) : 0;
      const a = act ? act(this, t) : { stance: { ...this.arms(t, 0, w, fast), feet: [[-.105, -.03], [.110, .05]] } }, h = this.heeds || 0, s = a.stance; if (act && this.tell > .02 && this.seated) { const k = this.side > 0 ? 'right' : 'left', f = Folks.free(-this.side, 0, 0, 1, this.t); if (this.seated === 'chair') { f.at.y -= .22; f.at.z += .06; } if (s[k]) for (const m of ['at', 'along', 'up', 'pole']) s[k][m] = s[k][m].clone().lerp(f[m], this.tell * .8); }
      const talk = this.saying > 0 && Math.sin(this.t * 21) + Math.sin(this.t * 13.7) > -.25, mood = this.shock > 0 ? 'shock' : talk ? 'say' : this.sore > 0 ? 'worry' : a.mood || (q.walk ? 'hum' : 'calm'), at = this.lying ? this.chairM : null;
      p.pose({ x: at ? at.x : b.x, y: at ? at.y : b.y, z: at ? at.z : b.z, yaw: this.yaw, pitch: 0, vx: b.vx + Math.sin(this.yaw) * shuffle, vz: b.vz + Math.cos(this.yaw) * shuffle, aim: 0, wear: 0, flinch: this.flinch, ...a, nod: lerp(a.nod || 0, this.chin, h), turn: lerp(a.turn || 0, this.head, h), mood }, dt);
    }
    show(cam, wide) {
      const b = this.body, c = cam.position; V.set(b.x - c.x, b.y + .9 - c.y, b.z - c.z); const d = V.length(), see = d < SIGHT && (d < 2.2 || V.dot(LOOK) / d > wide - .9 / d), seen = this.person.group.visible = on && see; this.far = d; if (!seen) return; if (!this.level) for (const m of this.hands) m.visible = this.grips.includes(m); const e = d * zoomed, k = Look.make.cheap ? (e < 7 ? 1 : 2) : e < NEAR + (this.level === 0 ? .6 : 0) ? 0 : e < FAR + (this.level === 1 ? .8 : 0) ? 1 : 2; if (k === this.level && this.sorted) return; this.level = k; this.sorted = true;
      for (const m of this.whole) m.visible = k === 0 && (!this.hands.includes(m) || this.grips.includes(m)); this.light.forEach((m, i) => m.visible = k === i + 1);
    }
  }
  const T3 = { x: 0, y: 0, z: 0 }; let zoomed = 1;
  const STEP = .2;
  const camps = (x, y, z) => { let n = 0; for (const [a, c, , h] of Here.SITES) if (Math.abs((h ?? 0) - y) < 1.5) { const d = Math.hypot(a - x, c - z); if (d < 3.6) n += (3.6 - d) * 9; } return n; };
  const straight = (a, b) => { const y = Paths.march(a.x, a.y, a.z, b.x, b.z, .44); if (y === null || Math.abs(y - b.y) > .3 || Paths.ledge(a.x, a.y, a.z, b.x, b.z)) return false; const d = Math.hypot(b.x - a.x, b.z - a.z); for (let k = 0; k <= d; k += .5) { const f = d ? k / d : 0; if (camps(lerp(a.x, b.x, f), lerp(a.y, b.y, f), lerp(a.z, b.z, f)) > Math.max(.01, camps(a.x, a.y, a.z), camps(b.x, b.y, b.z))) return false; } return true; };
  function way(a, b) {
    const p = Paths.find(a, b, camps, true); if (!p) return null; const all = [a, ...p.slice(1, -1), b], line = [a]; let i = 0;
    while (i < all.length - 1) { let k = Math.min(all.length - 1, i + 16); while (k > i + 1 && !straight(all[i], all[k])) k--; line.push(all[k]); i = k; }
    const P = []; for (let k = 0; k + 1 < line.length; k++) { const u = line[k], v = line[k + 1], n = Math.max(1, Math.round(Math.hypot(v.x - u.x, v.z - u.z) / .1)); for (let j = k ? 1 : 0; j <= n; j++) P.push([lerp(u.x, v.x, j / n), lerp(u.z, v.z, j / n)]); }
    for (let r = 0; r < 3; r++) { const Q = P.map(q => q.slice()); for (let k = 1; k < P.length - 1; k++) { const m = Math.min(4, k, P.length - 1 - k); let x = 0, z = 0; for (let j = -m; j <= m; j++) { x += Q[k + j][0]; z += Q[k + j][1]; } P[k][0] = x / (m * 2 + 1); P[k][1] = z / (m * 2 + 1); } }
    let y = a.y; const F = P.map(([x, z]) => { const q = { x, y, z }; y = q.y = Walk.floor(x, z, y + .38, .2); Walk.push(q, .31, 1.79, .38); y = q.y = Walk.floor(q.x, q.z, y + .38, .2); return q; }), W = [F[0].x, F[0].y, F[0].z]; let left = STEP, long = 0;
    for (let k = 1; k < F.length; k++) { let u = F[k - 1]; const v = F[k]; let d = Math.hypot(v.x - u.x, v.z - u.z); while (d >= left) { const f = left / d; u = { x: lerp(u.x, v.x, f), y: lerp(u.y, v.y, f), z: lerp(u.z, v.z, f) }; W.push(u.x, u.y, u.z); long += STEP; d -= left; left = STEP; } left -= d; }
    W.push(b.x, F[F.length - 1].y, b.z); return { way: Float32Array.from(W), many: W.length / 3, long: long + Math.hypot(W[W.length - 3] - W[W.length - 6], W[W.length - 1] - W[W.length - 4]) };
  }
  function plan(p) {
    const stops = p.spec.round.map(([x, z, deck, yaw, does, sec]) => { const y = Walk.floor(x, z, Here.DECKS[deck] + .4, .2); return { x, y, z, yaw, does, sec }; }), R = []; let t = 0;
    stops.forEach((s, i) => { const n = stops[(i + 1) % stops.length], w = way(s, n); if (s.sec) { R.push({ ...s, from: t, to: t + s.sec }); t += s.sec; } if (!w) { lost.push(`${p.name}: no way from ${s.x}, ${s.z} to ${n.x}, ${n.z}`); return; } const ease = s.sec || n.sec ? .45 : .0001, T = w.long / p.pace + ease; R.push({ ...w, pace: p.pace, ease, from: t, to: t + T }); t += T; });
    p.round = R; p.lap = t;
  }
  const lost = [];
  let all = [], kept = null, scene = null, on = false, hush = 0;
  const pause = () => new Promise(r => setTimeout(r, 0));
  async function settle(S, R, step = () => {}) {
    if (!Here.ABOARD) return; scene = S; Shades.build(S); const cheap = Look.make.cheap;
    if (!kept) {
      const list = PASSENGERS.filter(g => Here.ABOARD[g.name] && (!cheap || g.few)); all = []; lost.length = 0;
      for (const [i, g] of list.entries()) { const q = Here.ABOARD[g.name], p = new Passenger(g, q, i); if (q.round) plan(p); all.push(p); if (q.seat) { p.seated = q.seat; p.lying = q.seat === 'lounger'; } if (p.lying) { const s = g.tall, c = Math.sin(q.yaw), e = Math.cos(q.yaw), back = -.155 - .075 * s; p.chairM = { x: q.x + c * back, y: q.y + .535 - s, z: q.z + e * back }; } p.person.ready(R, cheap ? ['hum'] : ['hum', 'shock', 'worry']); step((i + 1) / list.length); await pause(); }
      kept = all;
    }
    all = kept; for (const p of all) S.add(p.person.group); on = true; document.body.classList.add('aboard'); begin();
  }
  function hide() { if (!on) return; on = false; document.body.classList.remove('aboard'); for (const p of all) scene.remove(p.person.group); Shades.set([]); all = []; if (Look.make.cheap && kept) { for (const p of kept) { p.person.group.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); p.person.skeleton.dispose(); { const m = p.person.made; for (const k of [m.frontPicture, m.backPicture, ...Object.values(m.moods)]) k?.dispose(); } p.guy.made = p.guy.light = p.guy.thing = null; } kept = null; } }
  function begin(clocks) { if (!on) return; all.forEach((p, i) => { p.fresh(); p.aim = undefined; if (p.round) p.clock = clocks?.[p.id] ?? Math.random() * p.lap; const q = p.place(p.clock), b = p.body; b.x = q.x; b.y = q.y; b.z = q.z; b.vx = b.vz = 0; p.yaw = q.yaw; }); }
  const clocks = () => { const o = {}; for (const p of all) if (p.round) o[p.id] = Math.round(p.clock * 100) / 100; return o; }, agree = o => { for (const p of all) if (p.round && o[p.id] !== undefined) p.aim = o[p.id]; }, who = id => all.find(p => p.id === id);
  function tick(dt, cam, fighters, play) {
    if (!on) return; const here = fighters.filter(f => !f.gone && !f.flies && f.person.group.visible | f === Game.you), crowd = [...all, ...here]; for (const p of all) { p.move(dt, crowd); p.glance(dt, here); p.pose(dt); }
    cam.getWorldDirection(LOOK); zoomed = Math.tan(cam.fov * Math.PI / 360) / .6; const t = Math.tan(cam.fov * Math.PI / 360), wide = 1 / Math.sqrt(1 + t * t * (1 + cam.aspect * cam.aspect)); for (const p of all) p.show(cam, wide);
    if (play) for (const f of here) { if (f.net || f.out || f.warp > 0) continue; const b = f.body; for (const p of all) { if (p.seated || Math.abs(p.body.y - b.y) > 1.5) continue; const x = b.x - p.body.x, z = b.z - p.body.z, d = Math.hypot(x, z); if (d < .60) { const k = (.60 - d) / (d || 1); nudge(b, (d ? x : 1) * k, z * k); } } }
    Shades.set(all.filter(p => p.person.group.visible && p.far < 30 && !p.lying && p.spec.seat !== 'tub').map(p => ({ x: p.body.x, y: p.body.y, z: p.body.z, tall: p.seated ? 1.05 : 1.62, wide: .23, dark: smooth(30, 22, p.far) * .95 })));
  }
  function startle(x, y, z) { if (!on || hush > performance.now()) return; for (const p of all) { const b = p.body; if (!p.sore && p.shock <= 0 && Math.hypot(b.x - x, b.z - z) < 1.9 && y > b.y - .3 && y < b.y + 2.4) { p.shock = .8; p.flinch = .55; if (p.far < 16) { hush = performance.now() + 1500; Sound.play.oh(b.x, b.z, p.guy.high); } } } }
  return { settle, hide, begin, tick, startle, clocks, agree, who, DOES, Passenger, lighter, way, lost, get on() { return on; }, get known() { return on ? all : []; }, get all() { return all; } };
})();
