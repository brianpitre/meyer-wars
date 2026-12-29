const Clothes = (() => {
  const { B, J, ARM, LEG, FRONT, SKIN, run, crisp, basis, knee, ankle, handRest } = Bones, { flush } = Heads;
  const RUBBER = '#1E2125', PAD = '#24272C';
  const fold = (x, y, z, k = 1) => fbm3(x * 9 + 4, y * 13, z * 9, 2) * .009 * k;
  const square = (v, k) => Math.sign(v) * Math.abs(v) ** k;
  function hand(M, m, s, what, skin, { point = false, open = 0, pinch = false, thumb = false, wrap = 0, flat = false, rest = false } = {}) {
    const { palm, fingers = palm, guard, trim, gloss = .16 } = what, add = (g, c, q, gl = gloss) => M.add(g, q ? m.clone().multiply(q) : m, c, { gloss: gl, skin });
    if (guard) { add(SHAPE.box(.066, .086, .040, .017), palm, place(s * .010, .002, -.037, { ry: s * .30 })); add(SHAPE.box(.030, .082, .052, .013), palm, place(s * .035, .002, -.010)); }
    else { add(SHAPE.ball(1, 18, 14), palm, place(s * .014, .000, -.036, { ry: s * .28, sx: .031, sy: .0415, sz: .034 })); add(SHAPE.ball(1, 14, 12), palm, place(s * .029, .000, -.014, { sx: .0165, sy: .040, sz: .026 })); }
    if (guard) { add(SHAPE.box(.046, .060, .014, .006), guard, place(s * .024, .006, -.056, { ry: s * .42 }), .35); for (let i = 0; i < 3; i++) add(SHAPE.box(.036, .009, .012, .004), trim, place(s * .026, -.012 + i * .018, -.060, { ry: s * .42 }), .3); }
    const bare = guard ? 1 : .86;
    for (let i = 0; i < 4; i++) {
      const y = .031 - i * .0205, R = (.0108 - (i === 3 ? .0015 : 0)) * bare, k = 1 - (i === 3 ? .12 : i === 0 ? .04 : 0), far = point && i === 0;
      const shut = [[s * .036, y, -.022], [s * .038 * k, y, .010], [s * .023, y, .034 * k], [-s * .006, y, .036 * k], [-s * .025, y, .020], [-s * .023, y - .001, .004]], loose = [[s * .030, y, -.022], [s * .032, y * 1.02, .006], [s * .027, y * 1.03, .030 * k], [s * .014, y * 1.02, .050 * k], [-s * .003, y, .062 * k], [-s * .015, y, .066 * k]], tight = [[s * .036, y, -.022], [s * .0385 * k, y, .008], [s * .027, y, .026 * k], [s * .004, y, .030 * k], [-s * .014, y, .018], [-s * .010, y, .000]], to = open < 0 ? tight : loose, much = Math.abs(open);
      const path = far ? [[s * .035, y, -.014], [s * .036, y + .006, .018], [s * .022, y + .010, .046], [s * .008, y + .010, .058]] : wrap ? run(0, 1, 5).map(u => { const a = lerp(-.62, .098 * k / (wrap + R) - .62, u), q = wrap + R * 1.02; return [s * (.0125 - wrap + Math.cos(a) * q), y, -.006 + wrap + Math.sin(a) * q]; }) : rest ? [[.030, y, -.022], [.0325, y, .006], [.030, y * 1.01, .034 * k], [.022, y * 1.01, .058 * k], [.010, y, .078 * k], [-.002, y, .090 * k]].map(([a, b, d]) => [s * a, b, d]) : shut.map((p, j) => p.map((v, n) => lerp(v, to[j][n], much)));
      add(SHAPE.hose(path, t => R * (1.06 - t * .16) * (1 + .07 * Math.cos(t * Math.PI * 6)), { rings: 18, sides: 10, round: 4 }), fingers); if (guard) add(SHAPE.box(.013, .0135, .015, .005), guard, place(s * .046 * k, y, .004), .3);
    }
    if (open < 0) add(SHAPE.pill(.0145, .048, 10), fingers, place(s * .010, .000, .004));
    const th = [[s * .006, .030, -.040], [-s * .020, .038, -.028], [-s * .031, .037, -.004], [-s * .024, .034, .022]].map((p, j) => p.map((v, n) => lerp(v, (open < 0 ? [[s * .006, .030, -.040], [-s * .024, .031, -.026], [-s * .033, .020, .002], [-s * .016, .008, .036]] : [[s * .004, .030, -.040], [-s * .016, .045, -.024], [-s * .024, .054, .002], [-s * .022, .058, .026]])[j][n], Math.abs(open)))); if (pinch) [[s * .004, .030, -.042], [-s * .021, .043, -.032], [-s * .023, .062, -.010], [-s * .004, .0695, .010]].forEach((p, j) => { th[j] = p; }); if (rest) [[s * .004, .030, -.040], [-s * .012, .044, -.022], [-s * .015, .050, .006], [-s * .010, .049, .030]].forEach((p, j) => { th[j] = p; }); if (flat) [[s * .006, .030, -.040], [s * .002, .050, -.026], [s * .002, .068, -.006], [s * .002, .080, .014]].forEach((p, j) => { th[j] = p; }); if (wrap) [-2.45, -2.75, -3.12, -3.50].forEach((a, j) => { const q = wrap + .0125; th[j] = j ? [s * (.0125 - wrap + Math.cos(a) * q), .034 - j * .002, -.006 + wrap + Math.sin(a) * q] : [s * .002, .030, -.036]; }); if (thumb) [[s * .006, .026, -.040], [-s * .016, .044, -.026], [-s * .018, .068, -.012], [-s * .015, .094, -.014]].forEach((p, j) => { th[j] = p; });
    add(SHAPE.hose(th, t => (.0132 - t * .003) * bare, { rings: 14, sides: 10, round: 4 }), palm);
    if (guard) { add(SHAPE.hose([[s * .004, -.004, -.050], [0, -.010, -.082]], t => .030 + t * .003, { rings: 4, sides: 16 }), palm); add(SHAPE.hose([[0, -.008, -.072], [0, -.011, -.090]], .0355, { rings: 2, sides: 18 }), guard, null, .25); }
    else add(SHAPE.hose([[s * .010, -.002, -.042], [s * .003, -.004, -.066], [0, -.008, -.096]], t => .0264 - .0060 * smooth(.72, 1, t) + .003 * smooth(.35, 0, t), { rings: 8, sides: 16 }), palm);
  }
  const CUTS = {
    hoodie: [[.858, .181, .127, .004], [.864, .187, .131, .004], [.894, .189, .132, .004], [.907, .184, .129, .003], [.932, .170, .122, .003], [.958, .159, .117, .002], [.982, .165, .121, .002], [1.010, .174, .128, .002], [1.050, .178, .131, .002], [1.10, .177, .129, .002], [1.17, .177, .127, .002], [1.24, .181, .128, 0], [1.30, .185, .127, -.003], [1.350, .183, .121, -.008], [1.388, .172, .110, -.013], [1.416, .153, .095, -.016], [1.438, .121, .079, -.017], [1.455, .086, .070, -.015], [1.464, .072, .066, -.014]],
    tee: [[.838, .206, .148, .003], [.850, .206, .148, .003], [.90, .195, .141, .003], [.95, .175, .127, .002], [1.00, .165, .120, .002], [1.05, .161, .117, .002], [1.10, .161, .115, .002], [1.17, .165, .117, .002], [1.24, .173, .121, 0], [1.30, .179, .122, -.003], [1.350, .178, .118, -.008], [1.388, .168, .107, -.013], [1.416, .149, .092, -.016], [1.438, .117, .077, -.017], [1.452, .086, .068, -.015], [1.458, .076, .065, -.014]],
  };
  function shirt(cut, W, wrinkle = 1) {
    const prof = CUTS[cut], curve = new THREE.CatmullRomCurve3(prof.map(p => V3(p[1], p[0], p[2]))), off = new THREE.CatmullRomCurve3(prof.map(p => V3(p[3], p[0], 0)));
    const at = (t, a, grow = 0) => { const p = curve.getPoint(t), o = off.getPoint(t), c = Math.cos(a), s = Math.sin(a), y = p.y, slim = 1 + (W - 1) * (.35 + .75 * smooth(1.42, 1.1, y)), belly = Math.max(slim, lerp(1.0, slim, smooth(.88, 1.02, y))), k = 1 + fold(c * .2, y, s * .2, smooth(1.42, 1.2, y) * lerp(.35, 1, smooth(.86, .95, y)) * wrinkle) / .15, back = s < 0 ? 1 - .06 * smooth(1.3, 1.1, y) : 1 + .05 * Math.exp(-(((y - 1.31) / .07) ** 2) * 1.4) * (1 - Math.abs(c)), rx = p.x * belly * k, rz = p.z * belly * k * back; return [square(c, .86) * (rx + grow), y, o.x + square(s, .9) * (rz + grow)]; };
    const height = y => { let a = 0, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; curve.getPoint(m).y < y ? a = m : b = m; } return a; };
    return { at, height, low: prof[0][0], top: prof[prof.length - 1][0] };
  }
  function underside(M, S, color) {
    M.add(SHAPE.outward(SHAPE.drape((a, v) => { const q = S.at(0, a); return [q[0] * v, q[1] + (1 - v) * .10, q[2] * v]; }, run(0, TAU, 40), [.2, .9, 1])), null, color, { skin: SKIN.torso });
    M.add(SHAPE.flip(SHAPE.outward(SHAPE.drape((a, t) => S.at(t, a, -.0022), run(0, TAU, 40), run(0, S.height(S.low + .075), 4), true), 0, S.low + .04, 0)), null, color, { skin: SKIN.torso });
  }
  function patch(shape, a0, a1, y0, y1, behind, over = .0024) {
    const m = new Mold(true), us = run(a0, a1, 34), vs = run(shape.height(y0), shape.height(y1), 34), g = SHAPE.outward(SHAPE.drape((a, t) => shape.at(t, a, over), us, vs), 0, 1.2, 0); m.add(g, null, '#ffffff', { skin: SKIN.torso }); const out = m.geometry(), uv = g.attributes.uv, ys = vs.map(t => (shape.at(t, 0)[1] - y0) / (y1 - y0)); for (let i = 0; i < uv.count; i++) uv.setXY(i, 1 - uv.getX(i), ys[i % vs.length]); out.setAttribute('uv', uv); return out;
  }
  const PRINTS = {
    lucky(c, ink) {
      c.save(); c.translate(7.2, -4.4); c.font = '700 3.1px "Bungee", "Arial Black", Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = .20; c.lineJoin = 'round'; c.strokeStyle = ink; c.fillStyle = ink;
      [...'LUCKY'].forEach((l, i) => { const u = i - 2; c.save(); c.translate(u * 1.78, u * u * .20); c.rotate(u * .13); c.scale(.80, 1); c.strokeText(l, 0, 0); c.globalAlpha = .32; c.fillText(l, 0, 0); c.restore(); }); c.restore();
    },
    snakes(c, ink) {
      const pale = 'rgba(200,172,142,.75)', skin1 = '#7C6350';
      for (const s of [-1, 1]) {
        c.save(); c.scale(s, 1); c.lineCap = c.lineJoin = 'round';
        const path = new THREE.CatmullRomCurve3([[3.4, -9.3], [6.2, -9.7], [9.4, -8.6], [10.4, -5.6], [8.6, -2.6], [5.6, .4], [3.5, 3.4], [4.6, 6.6], [7.9, 6.9], [9.7, 4.2], [8.9, 1.2], [6.2, -1.5], [4.4, -3.6], [5.2, -6.2], [7.4, -6.0], [8.7, -3.6], [9.9, .6], [10.9, 5.2], [10.3, 9.4], [8.8, 12.6]].map(([x, y]) => V3(x, y, 0))), n = 420, at = path.getSpacedPoints(n), fat = t => t < .05 ? lerp(1.35, 1.15, t / .05) : t > .72 ? lerp(1.5, .28, (t - .72) / .28) : lerp(1.15, 1.5, smooth(.05, .35, t));
        for (let i = n - 1; i >= 0; i--) {
          const p = at[i], q = at[i + 1], t = i / n, dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = fat(t), a = [p.x + nx * w, p.y + ny * w], b = [p.x - nx * w, p.y - ny * w], a2 = [q.x + nx * w, q.y + ny * w], b2 = [q.x - nx * w, q.y - ny * w];
          c.fillStyle = skin1; c.beginPath(); c.moveTo(...a); c.lineTo(...a2); c.lineTo(...b2); c.lineTo(...b); c.fill(); c.strokeStyle = ink; c.lineWidth = .24; c.beginPath(); c.moveTo(...a); c.lineTo(...a2); c.moveTo(...b); c.lineTo(...b2); c.stroke();
          c.lineWidth = .14; if (i % 3 === 0) for (const d of [-1, 1]) { c.beginPath(); c.moveTo(p.x + nx * w * .92, p.y + ny * w * .92); c.lineTo(p.x + nx * w * -.92 + dx / l * d * w, p.y - ny * w * .92 + dy / l * d * w); c.stroke(); }
        }
        c.fillStyle = skin1; c.strokeStyle = ink; c.lineWidth = .26; c.beginPath(); c.moveTo(4.6, -10.8); c.bezierCurveTo(3.4, -11.4, 1.9, -11, 1.0, -9.9); c.lineTo(2.7, -9.3); c.lineTo(1.3, -7.9); c.bezierCurveTo(2.4, -7.4, 3.9, -7.6, 4.9, -8.4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = ink; c.beginPath(); c.arc(3.0, -10.2, .26, 0, TAU); c.fill(); c.lineWidth = .16; c.beginPath(); c.moveTo(2.6, -9.2); c.quadraticCurveTo(1.6, -8.9, .9, -9.1); c.moveTo(1.5, -9.0); c.quadraticCurveTo(1.0, -8.8, .6, -8.5); c.stroke(); c.lineWidth = .12; c.strokeStyle = pale; c.beginPath(); c.moveTo(1.7, -9.6); c.lineTo(1.9, -9.2); c.moveTo(2.0, -8.5); c.lineTo(2.1, -8.9); c.stroke(); c.restore();
      }
    },
    sunset(c) {
      c.save(); c.translate(0, -1.4); c.beginPath(); c.arc(0, 0, 6.2, 0, TAU); c.clip(); const g = c.createLinearGradient(0, -6, 0, 6); g.addColorStop(0, '#F3B63F'); g.addColorStop(1, '#E2574C'); c.fillStyle = g; c.fillRect(-7, -7, 14, 14); c.fillStyle = '#EFE9DC'; for (let i = 0; i < 4; i++) c.fillRect(-7, 1.6 + i * 1.35, 14, .30 + i * .13);
      c.fillStyle = '#1F5A46'; c.beginPath(); c.moveTo(-7, 6.4); for (const [x, y] of [[-5.4, 2.4], [-4.2, 4.6], [-2.6, .6], [-1.0, 4.4], [.6, 2.6], [1.9, 4.8], [3.6, 1.4], [5.2, 4.6], [7, 3.4], [7, 7], [-7, 7]]) c.lineTo(x, y); c.fill(); c.restore();
    },
    planet(c, ink) {
      c.save(); c.translate(0, 1); c.rotate(-.34); c.fillStyle = ink; c.beginPath(); c.arc(0, 0, 4.1, 0, TAU); c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(0,0,0,.16)'; for (const [y, h] of [[-2.6, .8], [-.5, 1.1], [2.0, .7]]) c.fillRect(-5, y, 10, h); c.restore();
      c.lineWidth = .85; c.strokeStyle = '#F6EBCB'; c.beginPath(); c.ellipse(0, .2, 7.6, 2.0, 0, -.16, Math.PI + .16); c.stroke(); c.beginPath(); c.ellipse(0, .2, 7.6, 2.0, 0, Math.PI + .62, TAU - .62); c.stroke(); c.restore();
      c.fillStyle = '#F6EBCB'; for (const [x, y, s] of [[-7.6, -4.4, .9], [6.4, -5.4, .7], [8.2, 5.4, .8], [-5.4, 7.4, .6], [1.4, -7.4, .5]]) { c.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, q = k % 2 ? s * .30 : s; c.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } c.fill(); }
    },
    buttons(c, ink, w = {}) {
      c.lineCap = c.lineJoin = 'round'; const seam = (a, b, d, e, k = .7) => { c.globalAlpha = k; c.lineWidth = .16; c.strokeStyle = ink; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); c.globalAlpha = 1; };
      for (const s of [-1.5, 1.5]) seam(s, -19, s, 26); for (let y = -13; y < 26; y += 5.6) { c.fillStyle = w.button || '#E9E0CC'; c.beginPath(); c.arc(0, y, .52, 0, TAU); c.fill(); c.fillStyle = ink; for (const [a, b] of [[-.16, -.16], [.16, .16], [-.16, .16], [.16, -.16]]) { c.beginPath(); c.arc(a, y + b, .085, 0, TAU); c.fill(); } }
      for (const s of [-1, 1]) { c.save(); c.translate(s * 7.4, -4.6); seam(-3.2, -.4, -3.2, 6.6); seam(3.2, -.4, 3.2, 6.6); seam(-3.2, 6.6, 0, 7.6); seam(3.2, 6.6, 0, 7.6); c.fillStyle = 'rgba(0,0,0,.10)'; c.beginPath(); c.moveTo(-3.5, -.6); c.lineTo(3.5, -.6); c.lineTo(3.5, 1.5); c.lineTo(0, 2.7); c.lineTo(-3.5, 1.5); c.closePath(); c.fill(); seam(-3.5, -.6, 3.5, -.6); seam(-3.5, 1.5, 0, 2.7); seam(3.5, 1.5, 0, 2.7); c.fillStyle = w.button || '#E9E0CC'; c.beginPath(); c.arc(0, 1.7, .40, 0, TAU); c.fill(); c.restore(); }
    },
    polo(c, ink) {
      c.fillStyle = 'rgba(0,0,0,.07)'; c.fillRect(-1.5, -20, 3, 12.4); c.lineWidth = .16; c.strokeStyle = ink; c.globalAlpha = .6; c.strokeRect(-1.5, -20, 3, 12.4); c.globalAlpha = 1; for (const y of [-15.4, -12.4, -9.4]) { c.fillStyle = '#FFFDF4'; c.beginPath(); c.arc(0, y, .42, 0, TAU); c.fill(); c.lineWidth = .1; c.stroke(); }
      c.save(); c.translate(7.6, -4.6); c.rotate(-.5); c.fillStyle = '#E8B72C'; c.beginPath(); c.ellipse(0, 0, 1.25, .92, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(1.2, 0, .34, 0, TAU); c.fill(); c.fillStyle = '#4E7F3A'; c.beginPath(); c.ellipse(-1.5, -.62, .8, .34, .6, 0, TAU); c.fill(); c.restore();
    },
    runner(c, ink) {
      c.save(); c.beginPath(); c.rect(-15, -17, 30, 40); c.clip(); c.rotate(-.42); c.fillStyle = 'rgba(255,255,255,.90)'; c.fillRect(-26, -10.6, 52, 1.5); c.fillStyle = ink; c.fillRect(-26, -8.4, 52, .7); c.restore();
      c.save(); c.translate(0, 4.6); c.fillStyle = '#FBF8EE'; c.beginPath(); c.roundRect(-6.4, -4.3, 12.8, 8.8, .5); c.fill(); c.lineWidth = .14; c.strokeStyle = 'rgba(0,0,0,.35)'; c.stroke(); c.fillStyle = ink; c.font = '700 5.6px "Bungee", "Arial Black", Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('26', 0, .5); for (const [x, y] of [[-5.7, -3.6], [5.7, -3.6], [-5.7, 3.8], [5.7, 3.8]]) { c.fillStyle = '#8B8F94'; c.beginPath(); c.arc(x, y, .28, 0, TAU); c.fill(); } c.restore();
    },
    cardigan(c, ink, w = {}) {
      const r = seeded(18); c.save(); c.beginPath(); c.moveTo(-7.6, -21); c.quadraticCurveTo(-5.4, -12, 0, -3.4); c.quadraticCurveTo(5.4, -12, 7.6, -21); c.closePath(); c.fillStyle = w.blouse || '#7F6BA8'; c.fill(); c.clip(); for (let i = 0; i < 60; i++) { const x = r.in(-8, 8), y = r.in(-21, -3); c.fillStyle = r.pick(['#F6E7B0', '#F2B8C6', '#FFFFFF']); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; c.beginPath(); c.arc(x + Math.cos(a) * .34, y + Math.sin(a) * .34, .24, 0, TAU); c.fill(); } } c.restore();
      c.lineCap = 'round'; c.strokeStyle = ink; for (const [d, w2, a] of [[0, .20, .8], [1.7, .14, .5]]) for (const s of [-1, 1]) { c.globalAlpha = a; c.lineWidth = w2; c.beginPath(); c.moveTo(s * (7.6 + d), -21); c.quadraticCurveTo(s * (5.4 + d), -12, s * (d ? d : 0), -3.4 + d * .8); c.lineTo(s * (d || 0), 32); c.stroke(); } c.globalAlpha = 1;
      for (let y = -1.6; y < 26; y += 5.2) { c.fillStyle = '#B98A4B'; c.beginPath(); c.arc(-.85, y, .62, 0, TAU); c.fill(); c.lineWidth = .12; c.strokeStyle = '#6E4C24'; c.stroke(); }
      for (const s of [-1, 1]) for (let x = 4; x < 14; x += 1.15) { c.globalAlpha = .10; c.lineWidth = .3; c.strokeStyle = '#000'; c.beginPath(); c.moveTo(s * x, -14); c.lineTo(s * x, 30); c.stroke(); } c.globalAlpha = 1;
    },
  };
  function frontPicture(wear, shape, y0, y1, half) {
    const k = 30, W = Math.round(half * 200 * k), H = Math.round((y1 - y0) * 100 * k), mid = 1.255;
    return sheet(W, H, c => {
      c.scale(k, k); c.translate(half * 100, (y1 - mid) * 100); c.lineCap = c.lineJoin = 'round'; const cm = y => (mid - y) * 100, seam = shadeHex(wear.color, wear.seam ?? -.34), hi = shadeHex(wear.color, .22), line = (w, col, a, ...p) => { c.lineWidth = w; c.strokeStyle = col; c.globalAlpha = a; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); c.stroke(); c.globalAlpha = 1; }, rows = (d, col, a, ...p) => { line(.16, col, a, ...p); c.save(); c.translate(d, 0); line(.16, col, a, ...p); c.restore(); };
      const zip = wear.zip, low = cm(.985), v = zip ? cm(zip) : 0;
      if (zip) {
        const g = c.createLinearGradient(0, v - 13, 0, v); g.addColorStop(0, '#0B0C10'); g.addColorStop(1, '#17191F'); c.fillStyle = g; c.beginPath(); c.moveTo(-6.9, cm(1.47)); c.quadraticCurveTo(-3.6, lerp(cm(1.47), v, .5), 0, v + .3); c.quadraticCurveTo(3.6, lerp(cm(1.47), v, .5), 6.9, cm(1.47)); c.closePath(); c.fill();
        c.fillStyle = shadeHex(wear.color, -.10); c.fillRect(-1.25, v + .2, 2.5, 60); for (const s of [-1, 1]) { line(.13, seam, .75, s * 1.25, v, s * 1.25, 60, s * 1.25, 60); line(.12, seam, .45, s * .74, v, s * .74, 60, s * .74, 60); line(.10, hi, .30, s * 1.44, v, s * 1.44, 60, s * 1.44, 60); }
        c.fillStyle = '#2C2724'; c.fillRect(-.36, v, .72, 60); c.strokeStyle = '#8C7F70'; c.lineWidth = .16; for (let y = v + .2; y < 45; y += .34) { c.beginPath(); c.moveTo(-.24, y); c.lineTo(.24, y); c.stroke(); } c.fillStyle = '#5E564C'; c.beginPath(); c.roundRect(-.44, v - .3, .88, 1.5, .3); c.fill(); c.beginPath(); c.roundRect(-.26, v + 1.0, .52, 1.9, .2); c.fill();
        for (const s of [-1, 1]) { rows(s * .42, seam, .60, s * 1.5, low - 11.6, s * 6, low - 11.8, s * 9.6, low - 11.4, s * 10.4, low - 6.4, s * 13.0, low - 1.5); rows(s * .40, seam, .35, s * 13, low - 1.5, s * 13, low, s * 13, low + 2); }
      } else { rows(0, seam, .75, -9.4, low - 11.4, 0, low - 11.7, 9.4, low - 11.4); for (const s of [-1, 1]) rows(s * .42, seam, .75, s * 9.4, low - 11.4, s * 10.4, low - 6.4, s * 13.0, low - 1.5); }
      for (const s of [-1, 1]) for (const [x, y, x2, y2, x3, y3, a] of [[12, -4, 9.5, -1.5, 7.6, 2, .11], [13, 6, 9, 8, 6, 11, .12], [5, -11, 7.5, -9.5, 10.5, -10, .10], [3, 14, 6, 15.5, 10, 15, .10]]) for (let i = 0; i < 4; i++) line(1.6 - i * .36, '#000000', a * .4, s * x, y, s * x2, y2, s * x3, y3);
      if (wear.print) PRINTS[wear.print](c, wear.ink, wear);
    });
  }
  function hoodie(M, look, wear, paint, W) {
    const color = wear.color, tee = !!wear.zip, dim = shadeHex(color, -.22), rib = shadeHex(color, wear.rib ?? -.12), S = shirt('hoodie', W), dark = paint && shadeHex(paint, -.55);
    M.add(SHAPE.outward(SHAPE.drape((a, t) => { const q = S.at(t, a); if (q[1] > .864 && q[1] < .904) { const k = 1 + .008 * Math.cos(a * 66); q[0] *= k; q[2] *= k; } return q; }, run(0, TAU, 88), crisp(run(0, 1, 46), [.903].map(S.height), .0007), true), 0, 1.2, 0), null, (x, y, z) => tee && y > 1.446 ? '#121318' : y < .903 ? rib : color, { gloss: .04, skin: SKIN.torso, dim: (x, y, z) => (.78 + .22 * smooth(.87, .97, y)) * (1 - .16 * smooth(.13, .17, Math.abs(x)) * smooth(1.34, 1.26, y)) });
    underside(M, S, dim);
    for (const s of [-1, 1]) sleeve(M, s, W, { long: true, color: (t, L) => t > L - .052 ? rib : color, ...(paint ? { cut: [.118, .124, .188, .194], bump: t => t > .121 && t < .191 ? .0042 : 0, paintOn: t => t > .124 && t < .188 ? paint : t > .118 && t < .194 ? dark : null } : {}) });
    const vy = wear.zip || 1.415, fz = y => S.at(S.height(y), Math.PI / 2)[2];
    const edge = [[.012, vy, fz(vy) + .004], [.034, lerp(vy, 1.45, .42), fz(lerp(vy, 1.45, .42)) + .006], [.062, lerp(vy, 1.46, .80), fz(Math.min(1.44, lerp(vy, 1.46, .80))) + .006], [.0835, 1.458, .034], [.090, 1.472, -.014], [.080, 1.482, -.060], [.046, 1.486, -.094], [0, 1.486, -.104]], half = edge.map(p => V3(...p)), loop = [...half.map(p => p.clone().setX(-p.x)), ...half.slice(0, -1).reverse()], line = new THREE.CatmullRomCurve3(loop, false, 'centripetal'), across = u => Math.abs(u * 2 - 1);
    const fat = u => { const f = across(u); return lerp(.034, tee ? .0105 : .015, smooth(.15, .92, f)); }, tall = u => { const f = across(u); return lerp(.046, tee ? .0150 : .020, smooth(.2, .95, f)); }, mid = V3(0, 1.45, -.02);
    M.add(SHAPE.outward(SHAPE.drape((u, v) => { const o = line.getPointAt(u), t = line.getTangentAt(u), out = V3(o.x, 0, o.z + .02).normalize(), up = V3().crossVectors(out, t).normalize(); if (up.y < 0) up.negate(); const f = across(u), lay = smooth(.55, 1, f); up.lerp(V3(0, .6, .8), 0).normalize(); out.lerp(V3(0, .25, 1), lay * .7).normalize(); const k = 1 + .10 * Math.sin(v * 3 + u * 9) + fold(o.x * 2, o.y + v * .02, o.z * 2) * 9, c = Math.cos(v) * fat(u) * k, e = Math.sin(v) * tall(u) * k; return [o.x + out.x * c + up.x * e, o.y + out.y * c + up.y * e - .012 * (1 - lay), o.z + out.z * c + up.z * e]; }, run(0, 1, 52), run(0, TAU, 14))), null, (x, y, z) => Math.hypot(x, z + .02) < .072 && y > 1.44 ? dim : color, { gloss: .04, skin: SKIN.torso });
    M.add(SHAPE.outward(SHAPE.drape((u, v) => { const c = Math.cos(u), e = Math.sin(u), y = Math.cos(v), w = Math.sin(v) ** .8, low = clamp(-y), q = 1 + .05 * Math.sin(u * 3 + y * 5) + fold(c * .2, y * .2, e * .1) * 9; return [c * w * (.116 - .040 * low) * q, 1.418 + y * (y < 0 ? .105 : .070), -.104 - W * .010 + e * w * (.050 + .012 * low) * q - .018 * y]; }, run(0, TAU, 36), run(0, Math.PI, 14), true), 0, 1.41, -.112), null, color, { gloss: .04, skin: SKIN.torso, dim: (x, y, z) => .72 + .28 * smooth(1.30, 1.43, y) });
    if (tee) M.add(SHAPE.outward(SHAPE.drape((a, v) => { const q = .0655 * (look.face.neck ?? 1) + .0055 * Math.cos(v) + .004; return [Math.cos(a) * q, 1.447 - .014 * Math.sin(a) + .010 * Math.sin(v), -.022 + Math.sin(a) * q]; }, run(0, TAU, 32), run(0, TAU, 8), true), 0, 1.447, -.014), null, '#101116', { gloss: .05, skin: SKIN.neck });
    if (paint) belt(M, paint, W);
    const half2 = .165, y0 = .985, y1 = 1.462, A = 1.18, front = patch(S, Math.PI / 2 - A, Math.PI / 2 + A, y0, y1); return { front, frontPicture: () => frontPicture(wear, S, y0, y1, half2), back: paint && patch(S, -Math.PI / 2 - .84, -Math.PI / 2 + .84, 1.045, 1.345, true, .0030) };
  }
  function sweater(M, look, W) {
    const wear = look.wear, color = wear.color, rib = shadeHex(color, wear.rib ?? -.10), S = shirt('hoodie', W, .8);
    M.add(SHAPE.outward(SHAPE.drape((a, t) => { const q = S.at(t, a); if (q[1] < .904) { const k = 1 + .008 * Math.cos(a * 66); q[0] *= k; q[2] *= k; } return q; }, run(0, TAU, 72), crisp(run(0, 1, 42), [.903, 1.4465].map(S.height), .0007), true), 0, 1.2, 0), null, (x, y, z) => y < .903 ? rib : wear.blouse && y > 1.4465 && z > .012 ? wear.blouse : color, { gloss: .04, skin: SKIN.torso, dim: (x, y, z) => (.80 + .20 * smooth(.87, .97, y)) * (1 - .14 * smooth(.13, .17, Math.abs(x)) * smooth(1.34, 1.26, y)) });
    underside(M, S, shadeHex(color, -.35));
    for (const s of [-1, 1]) sleeve(M, s, W, { long: true, color: (t, L) => t > L - .052 ? rib : color }); wear.blouse ? collar(M, look, mixHex(wear.blouse, '#FFFFFF', .12), S) : neckband(M, rib);
    return { front: patch(S, Math.PI / 2 - 1.18, Math.PI / 2 + 1.18, .905, 1.448), frontPicture: () => sheet(1080, 1760, c => { c.scale(32, 32); c.translate(16.9, 21.0); PRINTS[wear.print]?.(c, shadeHex(color, -.42), wear); }) };
  }
  const neckband = (M, color) => M.add(SHAPE.outward(SHAPE.drape((a, v) => [Math.cos(a) * (.0745 + .0070 * Math.cos(v)), 1.458 - .012 * Math.sin(a) + .0110 * Math.sin(v), -.017 + Math.sin(a) * (.0715 + .0070 * Math.cos(v))], run(0, TAU, 32), run(0, TAU, 8), true), 0, 1.458, -.016), null, color, { gloss: .05, skin: SKIN.torso });
  function collar(M, look, color, S) {
    const R = Math.max(.0715 * (look.face.neck ?? 1), .0665) + .0035, ring = (a, q, y) => [Math.cos(a) * q, y - .013 * Math.sin(a), -.018 + Math.sin(a) * q], on = (y, a, out) => S.at(S.height(y), a, out);
    M.add(SHAPE.outward(SHAPE.drape((u, i) => {
      const a = Math.PI / 2 + lerp(.13, TAU - .13, u), tip = smooth(.74, 1, Math.abs(u * 2 - 1)), drop = .017 + tip * .032, low = 1.449 - drop;
      if (i < 4) return ring(a, R + [-.0020, -.0012, .0004, .0042][i], [1.446, 1.462, 1.4745, 1.4755][i]); const edge = on(1.449, a, .0060); if (i === 4) { const t = ring(a, R + .0085, 1.4690); return t.map((v, n) => lerp(v, edge[n], .35)); }
      return i === 5 ? edge : i === 6 ? on(1.449 - drop * .33, a, .0056) : i === 7 ? on(1.449 - drop * .67, a, .0050) : on(low, a, i === 8 ? .0042 : .0004);
    }, run(0, 1, 52), run(0, 9, 9))), null, color, { gloss: .05, skin: SKIN.torso });
  }
  function belt(M, paint, W) {
    M.add(SHAPE.outward(SHAPE.drape((a, v) => { const c = Math.cos(a), s = Math.sin(a); return [square(c, .85) * (.163 + .004 * (1 - v * v)) * W * 1.02, .958 + v * .021, .002 + s * (.122 + .004 * (1 - v * v)) * W * 1.02]; }, run(0, TAU, 36), [-1, -.62, -.6, 0, .6, .62, 1], true), 0, .958, 0), null, (x, y) => Math.abs(y - .958) > .0127 ? paint : RUBBER, { gloss: .25, skin: SKIN.torso }); M.add(SHAPE.box(.052, .036, .014, .004), place(0, .958, .131 * W), '#B9B6AA', { gloss: .6, skin: B.hips });
    for (const i of [-1, 0, 1]) { const m = place(i * .066, .955, -.146 * W + Math.abs(i) * .014, { ry: i * -.38, rx: .10 }), at = (y, z = 0, o) => m.clone().multiply(place(0, y, z, o)), o = { gloss: .55, skin: B.hips }; M.add(SHAPE.cyl(.026, .026, .150, 16), m, '#2A2E34', o); M.add(SHAPE.ball(.0265, 16, 10), at(-.075, 0, { sy: .6 }), '#2A2E34', o); M.add(SHAPE.cyl(.0285, .0285, .030, 16), at(.076), paint, o); M.add(SHAPE.box(.062, .055, .046, .008), at(-.012, .010), RUBBER, { skin: B.hips }); }
  }
  function sleeve(M, s, W, { long, color, cut = [], bump = () => 0, paintOn = () => null, len = .20 }) {
    const a0 = ARM.at(s), d = ARM.dir(s), L = ARM.a + ARM.b, end = long ? L - .012 : len, pt = t => a0.clone().addScaledVector(d, t), thick = 1 + (W - 1) * 1.1;
    const line = new THREE.CatmullRomCurve3([a0.clone().add(V3(-s * .115, -.030, 0)), a0.clone().add(V3(-s * .060, -.006, 0)), a0.clone().add(V3(-s * .008, -.004, 0)), ...[.055, .13, .20, ARM.a, .36, .44, L].map(pt)], false, 'centripetal'), all = line.getLength(), pre = all - L;
    const r = long ? t => (t < 0 ? lerp(.050, .061, smooth(-.10, -.01, t)) : t < .10 ? lerp(.061, .059, t / .10) : t < ARM.a ? lerp(.059, .053, (t - .10) / (ARM.a - .10)) : t < L - .10 ? lerp(.053, .051, (t - ARM.a) / (L - .10 - ARM.a)) : t < L - .054 ? lerp(.051, .052, smooth(L - .10, L - .054, t)) : lerp(.045, .0425, smooth(L - .054, L, t))) * thick : t => (t < 0 ? lerp(.048, .058, smooth(-.10, -.01, t)) : lerp(.058, .066, smooth(0, len, t))) * thick;
    const slope = (t, a) => 1 - .27 * smooth(.11, -.03, t) * Math.max(0, -s * Math.cos(a)), crease = (t, a) => long ? .0030 * Math.exp(-(((t - ARM.a) / .055) ** 2)) * Math.sin(t * 165 + Math.sin(a) * 2.2) + .0036 * smooth(.37, .46, t) * smooth(L - .050, L - .066, t) * Math.sin(t * 150 + Math.cos(a) * 1.6 + s) : 0;
    const ts = [-pre, -.085, -.065, -.045, -.025, -.005, .015, .035, .06, .09, .105, .121, .14, .156, .172, .191, .21, .23, .25, .265, .28, .295, .31, .33, .355, .385, .415, .445, .47, .490, .512, .530, L - .012].filter(t => t <= end + .001); if (ts[ts.length - 1] < end) ts.push(end);
    const wrinkled = t => long ? 1 + 1.1 * Math.exp(-(((t - ARM.a) / .07) ** 2)) + .9 * smooth(.38, L - .06, t) * smooth(L - .048, L - .06, t) : .8;
    const skinOf = SKIN.arm(s), steps2 = crisp(ts, [...cut, ...(long ? [L - .052] : [])], .0005), at = (t, a, out = 0) => { const u = clamp((t + pre) / all), o = line.getPointAt(u), g = line.getTangentAt(u), X = V3().crossVectors(g, FRONT).normalize(), ribs = long && t > L - .052 ? 1 + .014 * Math.cos(a * 22) : 1, q = ((r(t) + crease(t, a)) * slope(t, a) + bump(t) + out) * ribs * (1 + fold(o.x + Math.cos(a) * .1, o.y * 1.3, Math.sin(a) * .1, wrinkled(t)) / .056), c = Math.cos(a) * q, e = Math.sin(a) * q * 1.05; return [o.x + X.x * c, o.y + X.y * c, o.z + e]; };
    M.add(SHAPE.outward(SHAPE.drape(at, steps2, run(0, TAU, long ? 26 : 22))), null, (x, y) => { const t = (x - a0.x) * d.x + (y - a0.y) * d.y; return paintOn(t) || color(t, L); }, { gloss: .05, skin: skinOf, dim: (x, y, z) => { const t = (x - a0.x) * d.x + (y - a0.y) * d.y; return long && t > L - .062 && t < L - .050 ? .72 : t < .03 ? .92 : 1; } });
    if (!long) M.add(SHAPE.outward(SHAPE.drape((v, a) => at(end - v * .05, a, -.003 - v * .010), [0, 1], run(0, TAU, 22))), null, '#6E6A62', { skin: skinOf });
    return { at: pt, d, a0 };
  }
  const cx = s => y => y > .48 ? lerp(knee(s).x, LEG.hip(s).x, (y - .48) / .415) : lerp(ankle(s).x, knee(s).x, (y - .08) / .4), cz = y => y > .48 ? lerp(.006, 0, (y - .48) / .415) : lerp(-.010, .006, (y - .08) / .4);
  function seat(M, color, W) {
    const k = [[.812, 0, 0], [.813, .030, .036], [.820, .058, .060], [.838, .088, .080], [.866, .118, .093], [.90, .140, .100], [.94, .148, .102], [1.0, .146, .102]];
    M.add(SHAPE.outward(SHAPE.drape((a, i) => { const [y, w, d] = k[i]; return [square(Math.cos(a), .85) * w * W, y, Math.sin(a) * d * W]; }, run(0, TAU, 32), k.map((_, i) => i), true), 0, .9, 0), null, color, { skin: B.hips, dim: (x, y) => .74 + .26 * smooth(.81, .88, y) });
  }
  function jeans(M, look, W) {
    const p = look.pants, base = Mold.lin(p.color), pale = Mold.lin(p.fade), seam = Mold.lin(shadeHex(p.color, -.42)), mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; seat(M, p.color, W);
    for (const s of [-1, 1]) {
      const x0 = cx(s), wide = 1 + (W - 1) * .8, r = y => (y > .80 ? lerp(.094, .064, smooth(.845, .95, y)) : y > .52 ? lerp(.083, .094, smooth(.52, .82, y)) : y > .16 ? lerp(.086, .083, smooth(.16, .52, y)) : lerp(.078, .086, smooth(.045, .16, y))) * wide;
      const crease = (y, e) => .0042 * smooth(.62, .50, y) * smooth(.36, .48, y) * Math.sin(y * 120 + s) * smooth(.2, -.7, e) + .0062 * smooth(.23, .10, y) * Math.sin(y * 118 + e * 2.2 + s * 2) + .0040 * smooth(.34, .2, y) * Math.sin(y * 66 - e * 2 + s);
      const at = (y, a) => { const c = Math.cos(a), e = Math.sin(a), q = r(y) * (1 + fold(s + c * .1, y, e * .1, (1.5 + 1.2 * smooth(.30, .10, y)) * lerp(1, .2, smooth(.66, .80, y))) / .075) + crease(y, e), low = smooth(.16, .05, y); return [x0(y) + square(c, .94) * q, y - low * .018 * smooth(-.2, -1, e), cz(y) + e * q * (1.05 + .10 * low) + .010 * low + (y < .42 && e < 0 ? .008 * smooth(.42, .30, y) * smooth(.12, .3, y) : 0)]; };
      M.add(SHAPE.outward(SHAPE.drape(at, [.95, .92, .89, .86, .82, .77, .72, .67, .62, .585, .56, .54, .52, .50, .48, .46, .44, .42, .39, .36, .33, .30, .275, .25, .23, .21, .19, .172, .155, .140, .126, .112, .098, .085, .072, .060, .048], run(0, TAU, 26))), null, (x, y, z) => { const ox = (x - x0(y)) * s, oz = z - cz(y), l = Math.hypot(ox, oz) || 1, front = oz / l, side = ox / l; if (side > .982 || side < -.985) return seam; const worn = clamp(smooth(-.1, .95, front) * (.55 * smooth(.40, .66, y) + .28 * smooth(.58, .50, y) + .10) + .20 * smooth(.5, -1, front) * smooth(.60, .74, y) + .10 * fbm3(x * 14, y * 5, z * 14, 2)); return mix(base, pale, worn); }, { gloss: .05, skin: SKIN.leg(s), dim: (x, y, z) => { const ox = (x - x0(y)) * s; return lerp(1, .78, smooth(-.02, -.06, ox) * smooth(.55, .70, y)) * (.80 + .20 * smooth(.05, .22, y)); } });
      M.add(SHAPE.outward(SHAPE.drape((v, a) => { const q = at(.048, a); return [lerp(q[0], x0(.05), v * .30), q[1] + v * .045, lerp(q[2], cz(.05), v * .30)]; }, [0, .5, 1], run(0, TAU, 26))), null, shadeHex(p.color, -.6), { skin: SKIN.leg(s) });
      M.add(SHAPE.outward(SHAPE.drape((u, v) => { const X = s * .078 * W + (u - .5) * .074 * (.90 + .10 * v), Y = .845 + (v - .5) * .082 + (v < .1 ? Math.abs(u - .5) * .020 - .010 : 0), Z = -Math.sqrt(Math.max(.0001, 1 - ((X - x0(Y)) / (r(Y) * 1.10)) ** 2)) * r(Y) * 1.105; return [X, Y, cz(Y) + Z]; }, run(0, 1, 6), [0, .08, .3, .6, .9, 1]), 0, .85, 0), null, shadeHex(p.color, -.12), { skin: SKIN.leg(s) });
    }
  }
  function sneakers(M, sh) {
    for (const s of [-1, 1]) {
      const A = ankle(s), fb = s < 0 ? B.footR : B.footL, o = { gloss: .16, skin: fb }, bow = z => A.x + s * .006 * smooth(0, .16, z);
      const len = [-.0850, -.084, -.076, -.057, -.02, .02, .05, .08, .105, .130, .150, .165, .174, .1752], wd = [0, .012, .031, .041, .043, .044, .046, .050, .052, .049, .042, .029, .008, 0], ht = [.040, .052, .086, .094, .090, .084, .078, .070, .061, .053, .046, .037, .022, .014];
      const upper = (z, a, out = 0) => { let i = len.findIndex(q => q >= z); i = Math.max(1, i < 0 ? len.length - 1 : i); const u = clamp((z - len[i - 1]) / (len[i] - len[i - 1])), w = lerp(wd[i - 1], wd[i], u) + out, h = lerp(ht[i - 1], ht[i], u) + out, c = Math.cos(a), e = Math.sin(a); return [bow(z) + square(c, .74) * w, .022 + Math.max(0, e) ** .78 * h, A.z + z + (z > .15 ? out : 0)]; };
      M.add(SHAPE.outward(SHAPE.drape((z, a) => upper(z, a), len, run(0, TAU, 24))), null, sh.color, o);
      const skinOver = (z0, z1, a0, a1, col, out, n = 6, k = 8) => M.add(SHAPE.outward(SHAPE.drape((z, a) => upper(z, a, out), run(z0, z1, n), run(a0, a1, k)), A.x, .03, A.z + (z0 + z1) / 2), null, col, o);
      skinOver(.112, .1751, .04, Math.PI - .04, sh.toe, .0016, 9, 14); skinOver(-.0838, -.052, .04, Math.PI - .04, sh.toe, .0018, 5, 14);
      for (const q of [0, 1]) for (let i = 0; i < (sh.bars || 1); i++) {
        const w = sh.bars ? .0085 : .034, z0 = sh.bars ? -.008 + i * .021 : .000, lean = sh.bars ? -.020 : -.022;
        M.add(SHAPE.outward(SHAPE.drape((u, v) => { const a = .16 + v * .86, z = z0 + u * w - lean * (1 - v) * 1; return upper(z, q ? Math.PI - a : a, .0024); }, [0, .5, 1], run(0, 1, 7)), A.x, .03, A.z), null, sh.stripe, o);
      }
      for (let i = 0; i < 5; i++) { const z = .036 + i * .0145, y = upper(z, Math.PI / 2)[1]; M.add(SHAPE.box(.036 - i * .002, .0052, .0062, .0022), place(bow(z), y + .0022, A.z + z, { rx: .42, ry: (i % 2 ? 1 : -1) * .16 }), sh.laces, o); } M.add(SHAPE.box(.030, .034, .012, .005), place(bow(0), .116, A.z + .020, { rx: -.35 }), sh.color, o);
      const l2 = [-.0865, ...len.slice(2, -2), .176, .1785], w2 = [0, ...wd.slice(2, -2).map(w => w + .0065), .017, 0], sole = (y0, h, grow, col) => M.add(SHAPE.outward(SHAPE.drape((z, a) => { const i = l2.indexOf(z), c = Math.cos(a), e = Math.sin(a); return [bow(z) + square(c, .5) * w2[i] * grow, y0 + square(e, .4) * h, A.z + z * 1.025]; }, l2, run(0, TAU, 20))), null, col, { gloss: .12, skin: fb }); sole(.0195, .0125, 1, sh.sole); sole(.0065, .0062, 1.02, sh.base);
    }
  }
  function tee(M, look, W) {
    const wear = look.wear, S = shirt('tee', W, .9); M.add(SHAPE.outward(SHAPE.drape((a, t) => S.at(t, a), run(0, TAU, 44), crisp(run(0, 1, 40), [S.height(.866)], .0007), true), 0, 1.2, 0), null, (x, y) => y < .866 ? shadeHex(wear.color, -.10) : wear.color, { gloss: .04, skin: SKIN.torso, dim: (x, y, z) => (.84 + .16 * smooth(.85, .95, y)) * (1 - .09 * smooth(.10, -.55, fbm3(x * 9 + 4, y * 13, z * 9, 2)) * smooth(1.44, 1.30, y)) });
    underside(M, S, shadeHex(wear.color, -.45));
    M.add(SHAPE.outward(SHAPE.drape((a, v) => [Math.cos(a) * (.0755 + .0055 * Math.cos(v)), 1.446 - .013 * Math.sin(a) + .0095 * Math.sin(v), -.018 + Math.sin(a) * (.0735 + .0055 * Math.cos(v))], run(0, TAU, 32), run(0, TAU, 8), true), 0, 1.447, -.014), null, shadeHex(wear.color, -.07), { gloss: .05, skin: SKIN.torso });
    if (wear.collar) collar(M, look, wear.collar, S); const skin = look.skin, pink = flush(skin, .14);
    for (const s of [-1, 1]) {
      const { at, a0, d } = sleeve(M, s, W, { long: false, len: .185, color: t => t > .172 ? shadeHex(wear.color, -.10) : wear.color, cut: [.172] }), L = ARM.a + ARM.b, X = V3().crossVectors(d, FRONT).normalize();
      const r = t => t < .16 ? .046 : t < ARM.a - .02 ? lerp(.0465, .0400, smooth(.16, ARM.a - .02, t)) + .0035 * Math.exp(-(((t - .17) / .06) ** 2)) : t < ARM.a + .09 ? lerp(.0400, .0415, smooth(ARM.a, ARM.a + .07, t)) : t > L ? .0205 : lerp(.0415, .0266, smooth(ARM.a + .08, L - .03, t));
      M.add(SHAPE.outward(SHAPE.drape((t, a) => { const o = at(t), c = Math.cos(a) * r(t), e = Math.sin(a) * r(t) * (t > L - .12 ? lerp(1.03, .99, smooth(L - .12, L, t)) : 1.03); return [o.x + X.x * c, o.y + X.y * c, o.z + e]; }, [.10, .14, .17, .20, .23, .255, .275, .295, .315, .34, .37, .40, .43, .46, .49, .52, L, L + .014], run(0, TAU, 18))), null, (x, y) => { const t = (x - a0.x) * d.x + (y - a0.y) * d.y; return mixHex(skin, pink, smooth(.22, .5, t)); }, { gloss: .2, skin: SKIN.arm(s), dim: (x, y) => { const t = (x - a0.x) * d.x + (y - a0.y) * d.y; return lerp(.72, 1, smooth(.18, .215, t)); } });
    }
    return { front: patch(S, Math.PI / 2 - 1.0, Math.PI / 2 + 1.0, 1.02, 1.42), frontPicture: () => sheet(900, 1200, c => { c.scale(30, 30); c.translate(15, 16.5); PRINTS[wear.print]?.(c, wear.ink || shadeHex(wear.color, -.45), wear); }) };
  }
  const thick = (y, a) => { const c = Math.cos(a), e = Math.sin(a), r = y > .50 ? lerp(.056, .068, smooth(.50, .64, y)) : y > .42 ? lerp(.0535, .056, smooth(.42, .50, y)) : y > .30 ? lerp(.0560, .0535, smooth(.33, .42, y)) : y > .13 ? lerp(.0345, .0560, smooth(.13, .31, y)) : lerp(.036, .0345, smooth(.08, .13, y)), calf = Math.exp(-(((y - .325) / .075) ** 2)), kn = Math.exp(-(((y - .475) / .035) ** 2)); return r + (e < 0 ? .013 * calf * -e : -.004 * calf * e) + (e > 0 ? .0060 * kn * e ** 2 : 0) + (y < .11 ? .0055 * Math.exp(-(((y - .092) / .012) ** 2)) * Math.abs(c) ** 6 : 0); };
  function shorts(M, look, W) {
    const p = look.pants, skin = look.skin, pink = flush(skin, .20); seat(M, p.color, W);
    for (const s of [-1, 1]) {
      const x0 = cx(s), r = y => (y > .80 ? lerp(.094, .054, smooth(.825, .905, y)) : lerp(.100, .094, smooth(.52, .80, y))) * (1 + (W - 1) * .8), hem = .515, at = (y, a) => { const c = Math.cos(a), e = Math.sin(a), q = r(y) * (1 - .085 * smooth(.71, .80, y) * Math.max(0, c * s)) * (1 + fold(s + c * .1, y, e * .1, 1.6 * lerp(1, .2, smooth(.66, .80, y))) / .075); return [x0(y) + square(c, .94) * q, y, cz(y) + e * q * 1.05]; };
      M.add(SHAPE.outward(SHAPE.drape(at, crisp([.95, .92, .89, .86, .82, .77, .72, .68, .64, .60, .57, .545, hem], [hem + .024], .0005).reverse(), run(0, TAU, 24))), null, (x, y, z) => { const o = (x - x0(y)) * s; return y < hem + .024 || (o > r(y) * .97) ? shadeHex(p.color, -.22) : p.color; }, { gloss: .05, skin: SKIN.leg(s), dim: (x, y, z) => lerp(1, .78, smooth(-.02, -.06, (x - x0(y)) * s) * smooth(.55, .70, y)) });
      M.add(SHAPE.outward(SHAPE.drape((v, a) => { const q = at(hem, a); return [lerp(q[0], x0(hem), v * .34), q[1] + v * .05, lerp(q[2], cz(hem), v * .34)]; }, [0, 1], run(0, TAU, 24))), null, shadeHex(p.color, -.6), { skin: SKIN.leg(s) });
      M.add(SHAPE.outward(SHAPE.drape((y, a) => { const q = thick(y, a); return [x0(y) + Math.cos(a) * q * .96, y, cz(y) + Math.sin(a) * q]; }, [.70, .64, .58, .54, .515, .50, .485, .47, .455, .44, .42, .40, .375, .35, .325, .30, .275, .25, .22, .19, .16, .135, .115, .10, .088, .076, .062], run(0, TAU, 22))), null, (x, y) => mixHex(skin, pink, smooth(.52, .47, y) * .8), { gloss: .2, skin: SKIN.leg(s), dim: (x, y) => lerp(1, .68, smooth(.505, .545, y)) });
    }
  }
  function flipFlops(M, look) {
    const f = look.shoes, skin = look.skin, pink = flush(skin, .26);
    for (const s of [-1, 1]) {
      const A = ankle(s), fb = s < 0 ? B.footR : B.footL, o = { gloss: .2, skin: fb }, bow = z => A.x + s * .007 * smooth(0, .16, z), top = .026;
      const z = [-.0710, -.070, -.062, -.045, -.015, .02, .055, .085, .110, .128, .138, .1390], w = [0, .010, .024, .030, .029, .031, .037, .043, .045, .040, .012, 0], h = [.012, .018, .040, .058, .062, .050, .038, .030, .024, .019, .010, .006];
      M.add(SHAPE.outward(SHAPE.drape((q, a) => { const i = z.indexOf(q), c = Math.cos(a), e = Math.sin(a); return [bow(q) + square(c, .82) * w[i], top + (e > 0 ? e ** .85 * h[i] : e * .004), A.z + q]; }, z, run(0, TAU, 18))), null, (x, y, z2) => z2 > A.z + .10 ? pink : skin, o);
      M.add(SHAPE.hose([[A.x, .135, A.z - .004], [A.x, .095, A.z - .006], [A.x + s * .001, .060, A.z + .002]], t => .034 + t * .002, { rings: 5, sides: 16 }), null, skin, { gloss: .2, skin: SKIN.leg(s) });
      for (let i = 0; i < 5; i++) { const big = i === 0, x = bow(.14) + s * (-.030 + i * .0158 + (big ? -.002 : 0)), l = [.150, .149, .143, .134, .122][i], R = big ? .0118 : .0086 - i * .0004; M.add(SHAPE.pill(R, .016, 9), place(x, top + R * .92, A.z + l - .010, { rx: Math.PI / 2 - .10, ry: s * (i - 1) * .04 }), pink, o); M.add(SHAPE.ball(1, 8, 6), place(x, top + R * 1.68, A.z + l + .004, { sx: R * .62, sy: .0022, sz: R * .60, rx: .22 }), mixHex(skin, '#FFE9DC', .55), { gloss: .45, skin: fb }); }
      const l2 = [-.0872, -.086, -.078, -.055, -.02, .02, .06, .10, .135, .156, .167, .1684], w2 = [0, .010, .032, .041, .039, .040, .047, .053, .051, .038, .010, 0]; for (const [y, hh, grow, col] of [[.0185, .0070, 1, f.color], [.0068, .0066, .99, f.base]]) M.add(SHAPE.outward(SHAPE.drape((q, a) => { const i = l2.indexOf(q), c = Math.cos(a), e = Math.sin(a); return [bow(q) + square(c, .5) * w2[i] * grow, y + square(e, .4) * hh, A.z + q]; }, l2, run(0, TAU, 20))), null, col, { gloss: .1, skin: fb });
      const post = [bow(.112) - s * .016, top + .012, A.z + .116]; for (const q of [-1, 1]) M.add(SHAPE.hose([post, [bow(.08) + q * .022 - s * .006, top + .036, A.z + .078], [bow(.045) + q * .038, top + .026, A.z + .040], [bow(.02) + q * .040, .020, A.z + .014]], t => lerp(.0046, .0074, t), { rings: 14, sides: 8 }), null, f.strap, { gloss: .3, skin: fb }); M.add(SHAPE.cyl(.0040, .0040, .022, 8), place(post[0], top + .004, post[2]), f.strap, { gloss: .3, skin: fb });
    }
  }
  function socks(M, look) {
    const c = look.shoes.socks || '#F1EEE4', k = shadeHex(c, -.12), rings = [[.085, .0040], [.10, .0036], [.115, .0032], [.13, .0030], [.15, .0030], [.17, .0030], [.185, .0030], [.196, .0031], [.198, .0044], [.205, .0050], [.212, .0046], [.215, .0030], [.2155, -.0020]]; for (const s of [-1, 1]) { const x0 = cx(s); M.add(SHAPE.outward(SHAPE.drape((i, a) => { const [y, out] = rings[i], q = thick(y, a) + out + (i > 7 && i < 12 ? .0005 * Math.cos(a * 16) : 0); return [x0(y) + Math.cos(a) * q * .96, y, cz(y) + Math.sin(a) * q]; }, rings.map((_, i) => i), run(0, TAU, 32))), null, (x, y) => y > .197 ? k : c, { gloss: .05, skin: SKIN.leg(s) }); }
  }
  function boots(M, sh) {
    for (const s of [-1, 1]) {
      const A = ankle(s), fb = s < 0 ? B.footR : B.footL, o = { gloss: sh.gloss ?? .22, skin: fb }, bow = z => A.x + s * .006 * smooth(0, .16, z), dark = shadeHex(sh.color, -.30);
      const len = [-.0890, -.088, -.080, -.060, -.02, .02, .05, .08, .105, .130, .152, .168, .178, .1794], wd = [0, .013, .034, .044, .046, .046, .049, .053, .056, .054, .047, .033, .009, 0], ht = [.050, .066, .100, .108, .104, .097, .089, .080, .074, .069, .062, .050, .028, .016];
      const upper = (z, a, out = 0) => { let i = len.findIndex(q => q >= z); i = Math.max(1, i < 0 ? len.length - 1 : i); const u = clamp((z - len[i - 1]) / (len[i] - len[i - 1])), w = lerp(wd[i - 1], wd[i], u) + out, h = lerp(ht[i - 1], ht[i], u) + out, c = Math.cos(a), e = Math.sin(a); return [bow(z) + square(c, .72) * w, .034 + Math.max(0, e) ** .74 * h * .94, A.z + z + (z > .15 ? out : 0)]; };
      M.add(SHAPE.outward(SHAPE.drape((z, a) => upper(z, a), len, run(0, TAU, 24))), null, (x, y, z) => z > A.z + .122 ? sh.toe || sh.color : sh.color, o);
      M.add(SHAPE.outward(SHAPE.drape((y, a) => { const r = .0475 + .004 * smooth(.10, .20, y) + .0010 * Math.cos(a * 3 + y * 60) + (y > .196 ? .004 * Math.sin((y - .196) / .020 * Math.PI) : 0); return [A.x + Math.cos(a) * r, y, A.z + .002 + Math.sin(a) * r * 1.08]; }, [.085, .10, .12, .14, .16, .18, .195, .201, .207, .213, .216], run(0, TAU, 22))), null, (x, y) => y > .196 ? dark : sh.color, { ...o, skin: SKIN.leg(s) });
      M.add(SHAPE.outward(SHAPE.drape((v, a) => [A.x + Math.cos(a) * lerp(.0485, .030, v), .216 - v * .030, A.z + .002 + Math.sin(a) * lerp(.052, .032, v)], [0, 1], run(0, TAU, 22))), null, '#1B1713', { skin: SKIN.leg(s) });
      if (sh.laces) for (let i = 0; i < 5; i++) { const z = .040 + i * .0150, y = upper(z, Math.PI / 2)[1]; M.add(SHAPE.box(.040 - i * .002, .0058, .0066, .0024), place(bow(z), y + .0022, A.z + z, { rx: .46, ry: (i % 2 ? 1 : -1) * .16 }), sh.laces, o); }
      M.add(SHAPE.outward(SHAPE.drape((z, a) => upper(z, a, .0030), [-.0878, -.070, -.052], run(.04, Math.PI - .04, 14)), A.x, .03, A.z - .07), null, dark, o);
      const l2 = [-.0905, ...len.slice(2, -2), .180, .1825], w2 = [0, ...wd.slice(2, -2).map(w => w + .0062), .018, 0], slab = (y0, h, grow, col) => M.add(SHAPE.outward(SHAPE.drape((z, a) => { const i = l2.indexOf(z), c = Math.cos(a), e = Math.sin(a); return [bow(z) + square(c, .5) * w2[i] * grow, y0 + square(e, .4) * h, A.z + z * 1.02]; }, l2, run(0, TAU, 20))), null, col, { gloss: .12, skin: fb });
      slab(.0290, .0075, 1, sh.sole); M.add(SHAPE.box(.078, .023, .060, .008), place(A.x, .0118, A.z - .056), sh.sole, { gloss: .1, skin: fb }); for (let i = 0; i < 6; i++) for (const q of [-1, 1]) { const z = .012 + i * .0285, w = clamp(lerp(.046, .058, smooth(0, .10, z)) * smooth(.185, .13, z), .016, .06); M.add(SHAPE.box(w * .84, .022, .0215, .004), place(bow(z) + q * w * .48, .0115, A.z + z), sh.sole, { gloss: .1, skin: fb }); }
    }
  }
  const glove = (paint, trim) => ({ palm: PAD, guard: paint, trim });
  function forearm(look, paint, s) {
    const M = new Mold(), w = look.wear, rib = shadeHex(w.color, w.rib ?? -.12), dark = shadeHex(paint, -.55); hand(M, new THREE.Matrix4(), s, glove(paint, look.trim), 0, { point: s < 0 });
    const shape = (ts, r) => SHAPE.outward(SHAPE.drape((t, a) => { const q = r(t) * (t < .052 ? 1 + .016 * Math.cos(a * 24) : 1 + fold(Math.cos(a) * .1 + s, t * 1.7, Math.sin(a) * .1, 1.7) / .05); return [Math.cos(a) * q, -.012 - t * .10 + Math.sin(a) * q, -.084 - t]; }, ts, run(0, TAU, 48)));
    M.add(shape([0, .006, .018, .030, .042, .0515, .0525, .058, .068, .08, .095, .11, .13, .15, .17, .19, .21, .24, .28, .33, .40, .50, .60], t => t < .052 ? lerp(.0400, .0425, t / .052) : lerp(.0485, .0600, smooth(.052, .22, t))), null, (x, y, z) => -.084 - z < .052 ? rib : w.color, { gloss: .05, dim: (x, y, z) => { const t = -.084 - z; return t > .046 && t < .058 ? .74 : 1; } });
    M.add(shape([.232, .236, .244, .30, .308, .312], t => lerp(.0485, .0600, smooth(.052, .22, t)) + (t > .235 && t < .309 ? .0046 : -.002)), null, (x, y, z) => { const t = -.084 - z; return t < .242 || t > .302 ? dark : paint; }, { gloss: .1 }); return M.geometry();
  }
  return { hand, glove, hoodie, sweater, jeans, sneakers, socks, boots, tee, shorts, flipFlops, forearm, shirt, flush, PRINTS };
})();
