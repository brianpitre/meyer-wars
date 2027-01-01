const Guns = (() => {
  const shelf = {}, Z = Math.PI / 2;
  let metal, clear;
  class Bench {
    constructor() { this.parts = {}; this.glass = new Mold(); }
    part(n) { return this.parts[n] ||= new Mold(); }
    add(geo, m, color, gloss = .3, part = 'main') { this.part(part).add(geo, m, color, { gloss }); return this; }
    box(w, h, d, x, y, z, color, gloss = .3, { c = .006, part, ...t } = {}) { return this.add(SHAPE.box(w, h, d, c), place(x, y, z, t), color, gloss, part); }
    turned(points, x, y, color, gloss = .45, { seg = 24, part, ...t } = {}) { return this.add(SHAPE.spin(points, seg), place(x, y, 0, { rx: Z, ...t }), color, gloss, part); }
    ball(r, x, y, z, color, gloss = .5, { part, ...t } = {}) { return this.add(SHAPE.ball(r, 16, 12), place(x, y, z, t), color, gloss, part); }
    hose(pts, r, color, gloss = .2, { part, rings = 14, sides = 14 } = {}) { return this.add(SHAPE.hose(pts, r, { rings, sides }), null, color, gloss, part); }
    pistolGrip(color = '#24272C', trigger = '#C9C4B4') {
      this.hose([[0, .004, .000], [0, -.050, -.012], [0, -.108, -.034]], (t, a) => (.0185 + .0075 * Math.abs(Math.sin(a)) ** 2) * (1 + .05 * Math.sin(t * 24)), color, .15, { rings: 20 });
      this.hose([[0, -.002, .078], [0, -.040, .074], [0, -.050, .046], [0, -.044, .016]], .0042, color, .3, { sides: 8 }); return this.hose([[0, .004, .046], [0, -.012, .050], [0, -.028, .042]], .0048, trigger, .5, { sides: 8 });
    }
    foreGrip(z, color = '#24272C', y0 = .010, len = .115) { return this.hose([[0, y0, z], [0, y0 - len * .5, z + .003], [0, y0 - len, z]], t => .0168 * (1 + .06 * Math.sin(t * 40)) * (t > .93 ? .8 : 1), color, .12, { rings: 26 }); }
    hopper(x, y, z, sx, sy, sz, shell, paint, tilt = 0, n = 30) {
      const O = place(x, y, z, { rx: tilt }), r = seeded(n * 7 + 5), low = new THREE.SphereGeometry(1, 26, 12, 0, TAU, Math.PI * .46, Math.PI * .54), top = new THREE.SphereGeometry(1, 26, 12, 0, TAU, 0, Math.PI * .47);
      this.add(low, O.clone().multiply(place(0, 0, 0, { sx, sy, sz })), shell, .35).add(SHAPE.ring(1, .05, 34, 7), O.clone().multiply(place(0, sy * .10, 0, { sx, sy: sx, sz })), shadeHex(shell, .18), .4); this.glass.add(top, O.clone().multiply(place(0, 0, 0, { sx, sy, sz })), '#ffffff');
      for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .80; this.add(SHAPE.ball(.0088, 9, 7), O.clone().multiply(place(Math.cos(a) * d * sx, sy * (.02 + r() * .46 * (1 - d * d)), Math.sin(a) * d * sz)), i % 5 ? paint : shadeHex(paint, .22), .75); } return this;
    }
  }
  const DESIGN = {
    rookie(b, paint) {
      const steel = '#4C525B', dark = '#2B2F35', pale = '#A9ACAE';
      b.box(.036, .050, .205, 0, .030, .045, dark, .25).box(.030, .012, .19, 0, .058, .045, steel, .4).turned([[0, -.105], [.017, -.105], [.0215, -.098], [.0215, .118], [.0225, .120], [.0225, .150], [.019, .156], [0, .156]], 0, .072, steel, .5).turned([[.0235, .060], [.0235, .076]], 0, .072, paint, .4).turned([[.0235, -.070], [.0235, -.062]], 0, .072, pale, .6);
      b.turned([[.0145, .150], [.0145, .180], [.0128, .184], [.0128, .398], [.0165, .402], [.0165, .438], [.0150, .442], [.0085, .442], [.0085, .40]], 0, .072, dark, .5).turned([[.0142, .300], [.0142, .330]], 0, .072, paint, .4); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) b.ball(.0034, s * .0122, .076, .345 + i * .011 - .008, '#0E1012', 0);
      b.turned([[.0135, 0], [.0135, .040], [.0165, .040], [.0165, .052]], 0, 0, steel, .4, { rx: 0 }).parts.main; b.add(SHAPE.cyl(.0165, .0150, .044, 18), place(0, .108, .052), steel, .4).hopper(0, .160, .046, .050, .047, .078, dark, paint, -.10, 34);
      b.pistolGrip(dark).foreGrip(.196, dark).box(.022, .016, .10, 0, .002, .150, dark, .2);
      b.hose([[0, .036, -.055], [0, .034, -.085], [0, .026, -.105]], .015, steel, .5).turned([[0, -.312], [.020, -.310], [.031, -.298], [.034, -.280], [.034, -.150], [.030, -.128], [.018, -.112], [.014, -.098], [0, -.098]], 0, .024, '#5F6E4A', .45).turned([[.0348, -.255], [.0348, -.190]], 0, .024, '#E8E2CF', .3).turned([[.0352, -.232], [.0352, -.213]], 0, .024, paint, .3).turned([[0, -.318], [.027, -.318], [.035, -.306], [.0355, -.290]], 0, .024, dark, .1);
      b.box(.010, .010, .012, 0, .098, .142, dark, .3).box(.004, .014, .005, 0, .106, .142, paint, .4);
      return { muzzle: [0, .072, .446], fore: [0, -.048, .197], sight: .112 };
    },
    howler(b, paint) {
      const rust = '#B8512B', black = '#1F2125', gold = '#E2B04A';
      b.add(SHAPE.slab(p => { p.moveTo(-.115, .012); p.lineTo(-.100, .078); p.quadraticCurveTo(-.090, .094, -.060, .092); p.lineTo(.090, .096); p.quadraticCurveTo(.150, .092, .168, .066); p.lineTo(.160, .036); p.lineTo(.100, .016); p.lineTo(.060, .006); p.lineTo(-.040, .002); p.quadraticCurveTo(-.08, 0, -.115, .012); }, .036, .006), place(0, 0, 0, { ry: -Z }), rust, .45);
      for (const s of [-1, 1]) { b.add(SHAPE.slab(p => { p.moveTo(-.080, .034); p.lineTo(.060, .030); p.lineTo(.128, .050); p.lineTo(.108, .062); p.lineTo(-.070, .060); p.closePath(); }, .006, .002), place(s * .024, 0, 0, { ry: -Z }), black, .4); for (let i = 0; i < 4; i++) b.box(.004, .020, .007, s * .0275, .047, -.040 + i * .022, i % 2 ? gold : paint, .5, { c: .001, rx: .5 }); }
      b.turned([[.0180, .150], [.0180, .176], [.0140, .182], [.0140, .300], [.0205, .306], [.0205, .372], [.0175, .380], [.0090, .380], [.0090, .33]], 0, .066, black, .5); for (let i = 0; i < 8; i++) b.add(SHAPE.ring(.0148, .0028, 18, 6), place(0, .066, .192 + i * .0135, { rx: Z + .5 }), i % 2 ? gold : rust, .5); for (let k = 0; k < 3; k++) for (const s of [-1, 1]) b.box(.006, .012, .010, s * .0195, .066, .322 + k * .018, '#08090A', 0, { c: .002 });
      b.add(SHAPE.cyl(.017, .017, .030, 18), place(0, .108, .034), black, .4).box(.044, .026, .070, 0, .118, .020, black, .3, { c: .010 }).hopper(0, .154, .020, .046, .048, .074, rust, paint, 0, 46); b.box(.026, .009, .004, 0, .118, -.016, '#5CFF8A', 1, { c: .001 });
      for (let i = 0; i < 5; i++) b.box(.005, .012, .030, Math.cos(i / 5 * TAU) * .016, .182, .020 + Math.sin(i / 5 * TAU) * .016, gold, .6, { part: 'spin', c: .001, ry: -i / 5 * TAU });
      b.pistolGrip(black, gold).foreGrip(.176, black, .030, .110); b.hose([[0, .040, -.095], [0, .036, -.120]], .017, black, .4).turned([[0, -.340], [.024, -.337], [.040, -.318], [.043, -.290], [.043, -.180], [.036, -.146], [.020, -.126], [0, -.124]], 0, .030, '#33363B', .3); for (let i = 0; i < 5; i++) b.turned([[.0445, -.300 + i * .026], [.0445, -.290 + i * .026]], 0, .030, i % 2 ? rust : gold, .35);
      b.box(.012, .010, .10, 0, .102, .110, black, .3, { c: .003 }).box(.004, .012, .005, 0, .112, .150, paint, .5, { c: .001 });
      return { muzzle: [0, .066, .386], fore: [0, -.026, .177], sight: .118, spin: [0, .182, .020] };
    },
    piranha(b, paint) {
      const teal = '#1F8A86', belly = '#D9512F', silver = '#9DB3B4', dark = '#20262A';
      b.add(SHAPE.slab(p => { p.moveTo(-.120, .016); p.quadraticCurveTo(-.108, .090, -.030, .098); p.quadraticCurveTo(.070, .108, .150, .092); p.lineTo(.150, .040); p.lineTo(.070, .014); p.lineTo(-.040, .002); p.closePath(); }, .046, .008), place(0, 0, 0, { ry: -Z }), (x, y, z) => { const k = Math.sin(z * 190 + (Math.floor(y * 85) % 2) * 3.14) > .1; return y < .034 ? belly : k ? teal : shadeHex(teal, -.20); }, .55);
      for (const s of [-1, 1]) { b.turned([[.0205, .120], [.0205, .285], [.0230, .290], [.0230, .315], [.0150, .315], [.0150, .22]], s * .0215, .066, dark, .5); b.ball(.0155, s * .031, .080, .086, '#F2C53D', .9, { sx: .55 }).ball(.0078, s * .0385, .080, .090, '#0B0B0C', .9, { sx: .5 }); b.add(SHAPE.slab(p => { p.moveTo(0, 0); p.quadraticCurveTo(-.05, .022, -.085, .010); p.quadraticCurveTo(-.06, -.006, -.080, -.028); p.quadraticCurveTo(-.03, -.022, 0, 0); }, .004, .0012), place(s * .034, .050, .010, { ry: -Z + s * .38 }), belly, .5); }
      for (const [y, up] of [[.099, 1], [.033, -1]]) { b.add(SHAPE.slab(p => { p.moveTo(-.052, 0); p.lineTo(.052, 0); p.quadraticCurveTo(.050, .020 * up, .030, .023 * up); p.lineTo(-.030, .023 * up); p.quadraticCurveTo(-.050, .020 * up, -.052, 0); }, .215, .003), place(0, y, .232), up > 0 ? teal : belly, .5); for (let i = 0; i < 7; i++) b.add(new THREE.ConeGeometry(.0068, .021, 5), place(-.042 + i * .014, y - up * .008, .333, { rz: up > 0 ? Math.PI : 0 }), '#F7F3E6', .5); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.add(new THREE.ConeGeometry(.0060, .018, 5), place(s * .0485, y - up * .007, .250 + i * .023, { rz: up > 0 ? Math.PI : 0 }), '#F7F3E6', .5); }
      b.add(SHAPE.slab(p => { p.moveTo(-.075, 0); p.quadraticCurveTo(-.060, .052, .010, .050); p.quadraticCurveTo(.030, .020, .062, 0); }, .005, .0016), place(0, .098, -.010, { ry: -Z }), belly, .5);
      b.hose([[0, -.004, .170], [0, -.004, .262]], (t, a) => .026 * (1 + .05 * Math.sin(t * 34)), dark, .15, { part: 'pump', rings: 30, sides: 18 }).box(.050, .030, .100, 0, .010, .216, dark, .2, { part: 'pump', c: .010 });
      b.box(.060, .030, .078, 0, .125, .062, dark, .3, { c: .008 }).hopper(0, .136, .062, .028, .026, .038, dark, paint, 0, 14); b.pistolGrip(dark, silver).hose([[0, .044, -.105], [0, .024, -.170], [0, -.006, -.262]], (t, a) => (.019 + .010 * Math.abs(Math.cos(a)) + t * .012), teal, .4, { rings: 12, sides: 16 }).box(.040, .100, .016, 0, -.012, -.272, dark, .1, { c: .007, rx: -.22 });
      return { muzzle: [0, .066, .345], fore: [0, -.020, .216], sight: .115, flat: true, slide: .062 };
    },
    harpy(b, paint) {
      const bone = '#E4DECE', slate = '#3B4452', gold = '#D9A441', dark = '#1D2127';
      b.add(SHAPE.slab(p => { p.moveTo(-.110, .016); p.lineTo(-.104, .066); p.lineTo(-.050, .086); p.lineTo(.120, .084); p.lineTo(.205, .070); p.lineTo(.200, .044); p.lineTo(.090, .022); p.lineTo(-.030, .004); p.closePath(); }, .034, .006), place(0, 0, 0, { ry: -Z }), bone, .4);
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.add(SHAPE.slab(p => { p.moveTo(0, 0); p.quadraticCurveTo(.030, .012, .070, .004); p.quadraticCurveTo(.040, -.014, 0, 0); }, .003, .001), place(s * .0245, .050 + i * .008, .020 + i * .026, { ry: -Z, rz: -.0 }), i % 2 ? slate : gold, .5);
      b.turned([[.0165, .190], [.0165, .220], [.0115, .226], [.0105, .560], [.0190, .566], [.0190, .690], [.0165, .698], [.0080, .698], [.0080, .62]], 0, .060, slate, .55).turned([[.0205, .590], [.0205, .604]], 0, .060, gold, .6).turned([[.0205, .660], [.0205, .674]], 0, .060, paint, .5); for (let i = 0; i < 6; i++) b.turned([[.0125, .270 + i * .046], [.0125, .278 + i * .046]], 0, .060, bone, .5);
      b.box(.014, .030, .018, 0, .094, -.012, dark, .4, { c: .003 }).box(.014, .030, .018, 0, .094, .078, dark, .4, { c: .003 }).turned([[.0200, -.118], [.0225, -.114], [.0225, -.076], [.0155, -.060], [.0155, .100], [.0235, .124], [.0250, .180], [.0225, .184]], 0, .122, dark, .5, { seg: 28 }).turned([[.0232, -.098], [.0232, -.090]], 0, .122, gold, .6).turned([[0, .170], [.0225, .170]], 0, .122, '#2E5E86', 1); b.add(SHAPE.cyl(.0198, .0198, .006, 28), place(0, .122, -.112, { rx: Z }), '#1B4668', 1).add(SHAPE.cyl(.0085, .0085, .016, 14), place(0, .144, .020), dark, .4).add(SHAPE.cyl(.0085, .0085, .016, 14), place(-.022, .122, .020, { rz: Z }), gold, .5);
      b.pistolGrip(dark, gold).box(.030, .022, .130, 0, .012, .165, slate, .2, { c: .008 }).foreGrip(.196, dark, .010, .100); b.hose([[0, .050, -.100], [0, .056, -.200], [0, .054, -.288]], .0125, bone, .4).hose([[0, .018, -.085], [0, -.010, -.170], [0, -.038, -.286]], .0100, slate, .4).box(.030, .118, .018, 0, .008, -.294, dark, .1, { c: .007 }).box(.026, .020, .090, 0, .074, -.205, slate, .2, { c: .008 });
      b.box(.024, .070, .046, 0, -.022, .088, slate, .35, { c: .006 }).box(.026, .010, .048, 0, -.054, .088, paint, .4, { c: .003 }); b.turned([[.0140, .486], [.0140, .512]], 0, .060, dark, .5); for (const s of [-1, 1]) b.hose([[s * .011, .050, .500], [s * .014, .044, .350]], .0040, dark, .5, { sides: 7, rings: 2 }).ball(.0062, s * .014, .044, .348, paint, .5);
      return { muzzle: [0, .060, .702], fore: [0, -.038, .197], sight: .122, scope: true };
    },
    coconut(b, paint) {
      const cane = '#C6A85A', knot = '#8D7434', husk = '#6B4526', rope = '#D8C08C', leaf = '#4E8A3A', dark = '#2A211A';
      b.turned([[.046, .030], [.047, .034], [.047, .120], [.051, .126], [.047, .132], [.047, .230], [.051, .236], [.047, .242], [.047, .330], [.054, .346], [.060, .372], [.055, .378], [.043, .372], [.040, .25]], 0, .070, (x, y, z) => { const f = Math.abs(((z - .021) % .110 + .110) % .110 - .105); return f < .008 ? knot : mixHex(cane, '#A9B45C', .5 + .5 * Math.sin(Math.atan2(y - .07, x) * 5)); }, .35, { seg: 30 });
      for (const z of [.052, .060, .068, .300, .308, .316]) b.add(SHAPE.ring(.0495, .0048, 28, 7), place(0, .070, z, { rx: Z }), rope, .1); for (let i = 0; i < 5; i++) b.add(SHAPE.slab(p => { p.moveTo(0, 0); p.quadraticCurveTo(.020, .036, .012, .078); p.quadraticCurveTo(-.012, .040, 0, 0); }, .0016, 0), place(Math.cos(i * 1.2 + .4) * .046, .070 + Math.sin(i * 1.2 + .4) * .046, .306, { rx: -.9, rz: i * 1.2 - 1.2 }), i % 2 ? leaf : shadeHex(leaf, .2), .3);
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.cos(a) * .050, y = .052 + Math.sin(a) * .050; b.ball(.0265, x, y, -.012, (px, py, pz) => mixHex(husk, '#8A6238', hash3(Math.floor(px * 420), Math.floor(py * 420), Math.floor(pz * 120))), .12, { part: 'drum' }); for (let k = 0; k < 3; k++) b.ball(.0042, x + Math.cos(k * 2.1) * .009, y + Math.sin(k * 2.1) * .009, -.0365, dark, .1, { part: 'drum' }); } b.add(SHAPE.cyl(.034, .034, .060, 20), place(0, .052, -.012, { rx: Z }), knot, .3, 'drum').add(SHAPE.cyl(.070, .070, .010, 26), place(0, .052, .022, { rx: Z }), husk, .3, 'drum');
      b.box(.040, .046, .150, 0, .018, .030, husk, .25, { c: .012 }).pistolGrip(husk, '#E2B04A').hose([[0, .030, -.050], [0, .020, -.130], [0, -.004, -.275]], (t, a) => .022 + .010 * Math.abs(Math.cos(a)) + t * .012, husk, .3, { rings: 14, sides: 16 }).box(.044, .110, .016, 0, -.012, -.284, dark, .1, { c: .007, rx: -.1 }); for (const z of [-.150, -.160, -.170]) b.add(SHAPE.ring(.034, .0045, 22, 6), place(0, .012, z, { rx: Z + .12 }), rope, .1);
      b.foreGrip(.200, knot, .024, .100).box(.006, .030, .006, 0, .134, .330, paint, .4, { c: .001 }).box(.030, .012, .006, 0, .124, .060, dark, .3, { c: .001 });
      return { muzzle: [0, .070, .385], fore: [0, -.024, .201], sight: .150, turnAt: [0, .052, 0] };
    },
  };
  function make(id, paint) {
    const key = id + paint; metal ||= Look.toy({ person: true, rim: .10, rimCol: [.8, .95, .9] }); clear ||= Look.glass([.75, .9, .95], .07);
    if (!shelf[key]) { const b = new Bench(), info = DESIGN[id](b, paint); shelf[key] = { info, parts: Object.fromEntries(Object.entries(b.parts).map(([n, m]) => [n, m.geometry()])), glass: b.glass.P.n ? b.glass.geometry() : null }; }
    const s = shelf[key], object = new THREE.Group(), parts = {}, veil = { x: 0, y: 1 }, own = () => { const u = metal.uniforms.veil.value; if (u.x !== veil.x || u.y !== veil.y) { u.set(veil.x, veil.y); metal.uniformsNeedUpdate = true; } }; for (const [n, g] of Object.entries(s.parts)) { const m = new THREE.Mesh(g, metal); m.frustumCulled = false; m.onBeforeRender = own; parts[n] = m; object.add(m); } if (s.glass) { const m = new THREE.Mesh(s.glass, clear); m.renderOrder = 7; m.frustumCulled = false; parts.glass = m; object.add(m); }
    const v = a => V3(...a), g = { id, paint, stats: GUNS[id], object, parts, veil, info: s.info, muzzle: v(s.info.muzzle), grip: V3(0, -.050, -.008), fore: v(s.info.fore), foreTilt: 0, spin: 0, slide: 0, sinceShot: 9 };
    g.tick = dt => {
      g.sinceShot += dt; const p = g.parts, t = g.sinceShot;
      if (p.spin) { g.spin += dt * (t < .25 ? 26 : 1.2); const [x, y, z] = s.info.spin; p.spin.position.set(x, y, z).sub(V3(x, y, z).applyAxisAngle(V3(0, 1, 0), g.spin)); p.spin.rotation.y = g.spin; }
      if (p.pump) { const k = t < .12 ? 0 : t < .30 ? (t - .12) / .18 : t < .52 ? 1 - (t - .30) / .22 : 0; g.slide = k * s.info.slide; p.pump.position.z = -g.slide; g.fore.z = s.info.fore[2] - g.slide; }
      if (p.drum) { const want = (g.shots || 0) * TAU / 6; g.spin = damp(g.spin, want, 9, dt); const [, y] = s.info.turnAt; p.drum.rotation.z = g.spin; p.drum.position.set(Math.sin(g.spin) * y, y - Math.cos(g.spin) * y, 0); }
    };
    return g;
  }
  return { make, DESIGN };
})();
