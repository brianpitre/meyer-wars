const Bones = (() => {
  const BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'armR', 'foreR', 'handR', 'armL', 'foreL', 'handL', 'thighR', 'shinR', 'footR', 'thighL', 'shinL', 'footL', 'goggles', 'hemR', 'hemL', 'hair', 'lifted', 'pressed'];
  const B = Object.fromEntries(BONES.map((n, i) => [n, i]));
  const J = { hips: V3(0, .94, 0), spine: V3(0, 1.05, 0), chest: V3(0, 1.21, -.006), neck: V3(0, 1.448, -.014), head: V3(0, 1.518, -.004), skull: V3(0, 1.632, .016) };
  const ARM = { at: s => V3(s * .172, 1.386, -.012), dir: s => V3(s * .62, -.785, 0).normalize(), a: .285, b: .265, palm: .08 };
  const LEG = { hip: s => V3(s * .092, .895, 0), a: .415, b: .400, ankle: .08 };
  const elbow = s => ARM.at(s).addScaledVector(ARM.dir(s), ARM.a), wrist = s => ARM.at(s).addScaledVector(ARM.dir(s), ARM.a + ARM.b), fist = s => ARM.at(s).addScaledVector(ARM.dir(s), ARM.a + ARM.b + ARM.palm);
  const knee = s => V3(s * .096, .895 - LEG.a, .008), ankle = s => V3(s * .098, LEG.ankle, -.012);
  const basis = (at, y, hint, out = new THREE.Matrix4()) => { const Y = y.clone().normalize(), X = V3().crossVectors(Y, hint); if (X.lengthSq() < 1e-8) X.set(1, 0, 0); X.normalize(); const Z = V3().crossVectors(X, Y); return out.makeBasis(X, Y, Z).setPosition(at); };
  const FRONT = V3(0, 0, 1), handRest = s => { const d = ARM.dir(s), y = V3(s * .785, .62, 0).normalize(), x = V3().crossVectors(y, d); return new THREE.Matrix4().makeBasis(x, y, d).setPosition(fist(s)); };
  const at = v => new THREE.Matrix4().setPosition(v), REST = [];
  REST[B.hips] = at(J.hips); REST[B.spine] = at(J.spine); REST[B.chest] = at(J.chest); REST[B.neck] = at(J.neck); REST[B.head] = REST[B.goggles] = REST[B.hair] = REST[B.lifted] = REST[B.pressed] = at(J.head);
  for (const [s, k] of [[-1, 'R'], [1, 'L']]) {
    REST[B['arm' + k]] = basis(ARM.at(s), ARM.dir(s), FRONT); REST[B['fore' + k]] = basis(elbow(s), ARM.dir(s), FRONT); REST[B['hand' + k]] = handRest(s);
    REST[B['thigh' + k]] = basis(LEG.hip(s), knee(s).sub(LEG.hip(s)), FRONT); REST[B['shin' + k]] = basis(knee(s), ankle(s).sub(knee(s)), FRONT); REST[B['foot' + k]] = at(ankle(s));
  }
  const HEM = s => V3(s * .085, .945, .116); REST[B.hemR] = at(HEM(-1)); REST[B.hemL] = at(HEM(1));
  const INVERSE = REST.map(m => m.clone().invert());
  const ROOM = .35;
  const mix2 = (a, b, t) => t <= 0 ? [[a, 1]] : t >= 1 ? [[b, 1]] : [[a, 1 - t], [b, t]];
  const SKIN = {
    hem: (x, y, z) => { const f = smooth(.955, .915, y) * smooth(-.055, .045, z), b = .4 * smooth(.90, .83, y) * smooth(.03, -.06, z) * smooth(.01, .09, Math.abs(x)), l = smooth(-.06, .06, x); return [[B.hips, 1 - f - b], [B.hemL, f * l], [B.hemR, f * (1 - l)], [x < 0 ? B.thighR : B.thighL, b]]; },
    torso: (x, y, z) => y < .955 ? SKIN.hem(x, y, z) : y < 1.09 ? mix2(B.hips, B.spine, smooth(.97, 1.09, y)) : y < 1.30 ? mix2(B.spine, B.chest, smooth(1.10, 1.24, y)) : mix2(B.chest, B.neck, smooth(1.43, 1.50, y)),
    neck: (x, y) => y < 1.49 ? mix2(B.chest, B.neck, smooth(1.42, 1.47, y)) : mix2(B.neck, B.head, smooth(1.49, 1.545, y)),
    arm: s => { const o = ARM.at(s), d = ARM.dir(s), k = s < 0 ? 'R' : 'L'; return (x, y, z) => { const t = (x - o.x) * d.x + (y - o.y) * d.y + (z - o.z) * d.z; return t < .08 ? mix2(B.chest, B['arm' + k], smooth(-.075, .07, t)) : t < ARM.a + ARM.b * .5 ? mix2(B['arm' + k], B['fore' + k], smooth(ARM.a - .05, ARM.a + .05, t)) : mix2(B['fore' + k], B['hand' + k], smooth(ARM.a + ARM.b - .022, ARM.a + ARM.b + .022, t)); }; },
    leg: s => { const k = s < 0 ? 'R' : 'L', ky = knee(s).y; return (x, y) => y > .72 ? mix2(B['thigh' + k], B.hips, smooth(.80, .955, y)) : y > .30 ? mix2(B['shin' + k], B['thigh' + k], smooth(ky - .055, ky + .055, y)) : mix2(B['foot' + k], B['shin' + k], smooth(.06, .125, y)); },
  };
  const run = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
  const crisp = (list, cuts, e) => [...list, ...cuts.flatMap(c => [c - e, c + e])].sort((a, b) => a - b);
  const _d = V3(), _p = V3();
  function reach(a, b, l1, l2, pole, mid) {
    _d.subVectors(b, a); let d = _d.length() || .001; const most = (l1 + l2) * .9985; if (d > most) { b.copy(a).addScaledVector(_d, most / d); d = most; _d.subVectors(b, a); } d = Math.max(d, Math.abs(l1 - l2) * 1.02 + .01); _d.normalize();
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); _p.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize(); return mid.copy(a).addScaledVector(_d, x).addScaledVector(_p, h);
  }
  return { BONES, B, J, ARM, LEG, elbow, wrist, fist, knee, ankle, basis, FRONT, handRest, at, REST, INVERSE, ROOM, HEM, SKIN, mix2, run, crisp, reach };
})();
