const Heads = (() => {
  const { B, J, run, crisp } = Bones, rad = Math.PI / 180;
  const bump = (a, p, a0, p0, wa, wp) => { const d = ((a - a0) / wa) ** 2 + ((p - p0) / wp) ** 2; return d > 9 ? 0 : Math.exp(-d * 1.4); };
  const PLAIN = { wide: 1, long: 1, high: 1, jaw: .5, chin: .5, jut: 1, cheeks: .2, bones: .4, brow: 1, nose: 1, noseWide: 1, tip: .3, ears: 1, neck: 1 };
  function skull(look) {
    const f = { ...PLAIN, ...look.face }, wide = .0775 * f.wide, tall = f.long, big = 1.09;
    return (a, p, off = 0) => {
      while (a > 180) a -= 360; while (a < -180) a += 360;
      const sa = Math.sin(a * rad), ca = Math.cos(a * rad), sp = Math.sin(p * rad), cp = Math.max(0, Math.cos(p * rad)) ** .80, low = clamp(-sp), m = Math.abs(a);
      let x = sa * cp * wide, y = sp * (sp < 0 ? .119 * tall : .121 * f.high), z = ca * cp * (ca > 0 ? .0875 : .1015);
      x *= 1 - (.31 - f.jaw * .20) * low ** 1.9; if (ca > 0) z *= 1 - .05 * low ** 2; else z *= 1 - .42 * low ** 1.2;
      if (p < -34) z += f.jut * .0155 * smooth(-34, -60, p) * smooth(-90, -69, p) * smooth(112, 12, m);
      x *= 1 + .035 * bump(m, p, 90, 34, 60, 26) + f.cheeks * .15 * bump(m, p, 72, -36, 62, 22) + f.bones * .045 * bump(m, p, 62, -6, 34, 12);
      let h = off;
      if (m < 78) {
        h += .0034 * f.brow * bump(m, p, 21, 13, 15, 5) - .0050 * bump(m, p, 21, 2, 11, 8) + .0016 * bump(m, p, 23, -1, 8, 4) + (.0030 + .0045 * f.cheeks) * bump(m, p, 38, -16, 16, 11);
        h += .0044 * bump(a, p, 0, -34, 34, 11) - .0044 * bump(a, p, 0, -47, 20, 5.5) + (.003 + .009 * f.chin) * bump(a, p, 0, -65, 23, 12) - .0014 * bump(m, p, 33, -27, 6, 12);
        const q = p - 2.4; if (q > -25 && q < 17) {
          const t = clamp((10 - q) / 24.5), hi = lerp(.0040, .0215, t ** 1.25) * smooth(-22, -14.5, q) * smooth(16, 6, q) * f.nose, w = lerp(5.8, 9.4, t) * lerp(1, f.noseWide, t);
          h += hi * Math.max(0, 1 - (a / w) ** 2) ** .85 + .0082 * f.nose * bump(m, q, 9.8 * f.noseWide, -15.5, 4.8 * f.noseWide, 4.4) + .0060 * f.tip * bump(a, q, 0, -13.5, 8, 5);
        }
      }
      const n = V3(x / (wide * wide), y / (.12 * .12), z / (.095 * .095)).normalize();
      return [(x + n.x * h) * big, (y + n.y * h) * big, (z + n.z * h) * big];
    };
  }
  const flush = (skin, k) => { const [r, g, b] = hexRGB(skin); return mixHex(skin, r + g + b > 420 ? '#B5523C' : '#6E3526', k); };
  const spread = (n, pow, lim = 180) => Array.from({ length: n * 2 + 1 }, (_, i) => { const u = i / n - 1; return Math.sign(u) * Math.abs(u) ** pow * lim; });
  const FACE = { side: 66, low: -84, high: 46, kx: 1.62, dot: 8.4 };
  const FULL = { side: 87, top: a => steps(Math.abs(a), [0, -46], [18, -46], [33, -38], [42, -27], [58, -15], [72, 0], [87, 14]), low: a => steps(Math.abs(a), [0, -84], [30, -76], [60, -52], [87, -16]) };
  const BEARD = { side: 56, top: a => 57 - 9 * (a / 56) ** 2 };
  const MOODS = {
    calm: { top: .95, low: 1, brow: [0, 0, 0], mouth: 'flat', fold: .20 }, focus: { top: .78, low: .85, brow: [-2.3, -1.3, 0], mouth: 'set', fold: .35 },
    grin: { top: .82, low: .58, brow: [.4, .7, .3], mouth: 'grin', fold: 1 }, joy: { lids: 'happy', brow: [1.4, 2.2, 1], mouth: 'laugh', fold: 1.15 },
    ouch: { lids: 'tight', brow: [-2.2, -.6, .9], mouth: 'ow', fold: .8 },
    worry: { top: 1.1, low: 1.1, brow: [2.6, .6, -1.4], mouth: 'worry', fold: .3 }, shock: { top: 1.5, low: 1.5, iris: .62, brow: [3.6, 4.4, 2.8], mouth: 'ow', fold: .2 },
    hum: { top: .84, low: .80, brow: [.4, .8, .2], mouth: 'smile', fold: .8 },
    say: { top: .95, low: 1, brow: [.5, .7, .2], mouth: 'say', fold: .30 }, caught: { top: .95, low: .74, brow: [2.9, 1.1, -1.0], mouth: 'grin', fold: .9 },
  };
  function paintFace(look, mood) {
    const shut = mood.endsWith(' shut'), M = { ...(MOODS[shut ? mood.slice(0, -5) : mood] || MOODS.calm), ...(shut ? { lids: 'closed' } : {}) }, dot = FACE.dot * (Look.make.cheap ? .6 : 1), X = FACE.side / FACE.kx, W = Math.round(X * 2 * dot), H = Math.round((FACE.high - FACE.low) * dot), r = seeded(77);
    const E = { x: 14.9, w: 8.0, up: 3.5, down: 2.6, tilt: .4, iris: 3.6, ...look.eye }, Br = { y: 9.2, thick: 2.4, arch: 1.3, tilt: 0, from: 5, to: 24.6, soft: .5, ...look.brow }, T = { y: 31.6, w: 19, up: 2.8, open: 5.6, teeth: 4.2, full: 1, ...look.mouth }, A = { cheeks: .22, blush: '#E2553F', fold: .35, crow: 0, forehead: 0, freckles: 0, stache: 0, chin: 0, jaw: 0, beard: 0, ...look.age };
    return sheet(W, H, c => {
      const skin = look.skin, deep = mixHex(skin, '#7E3420', .42), dark = mixHex(skin, '#4A1B12', .68), lash = mixHex(look.hair.dark, '#1E100B', .6), brow = Br.color || mixHex(look.hair.color, look.hair.dark, .5), lip = look.lips;
      c.fillStyle = skin; c.fillRect(0, 0, W, H); c.scale(dot, dot); c.translate(X, FACE.high); c.lineCap = c.lineJoin = 'round';
      const both = fn => { for (const s of [1, -1]) { c.save(); c.scale(s, 1); fn(s); c.restore(); } }, rgba = (hex, a) => `rgba(${hexRGB(hex)},${a})`;
      const glow = (x, y, rx, ry, col, a, turned = 0) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, rgba(col, a)); g.addColorStop(.5, rgba(col, a * .55)); g.addColorStop(1, rgba(col, 0)); c.save(); c.translate(x, y); c.rotate(turned); c.scale(rx, ry); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
      const line = (w, col, path) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); path(); c.stroke(); };
      const soft = (w, col, a, path) => { for (let i = 0; i < 6; i++) line(w * (1 - i / 6.5), rgba(col, a * .26), path); };
      const M2 = (x, y) => c.moveTo(x, y), Q2 = (...v) => c.quadraticCurveTo(...v), C2 = (...v) => c.bezierCurveTo(...v);
      both(() => { glow(23, 14, 13, 10, A.blush, A.cheeks); glow(7.4, -3.4, 5, 7, deep, .34); glow(E.x, -4.6, 10, 4.2, deep, .24); glow(E.x + 1, 5.4, 9, 2.8, deep, .15); glow(4.6, 9, 2.6, 9, deep, .16); });
      glow(0, 12.4, 5.4, 4, A.blush, A.cheeks * .7); glow(0, 18.6, 7.6, 2.2, deep, .60); glow(0, 24.6, 2.2, 3.4, deep, .14); glow(0, T.y + T.open + 6.6, 11, 2.6, deep, .36); glow(0, 80, 22, 13, deep, .42);
      both(() => { soft(1.5, dark, .30, () => { M2(5.9, 11.0); C2(9.0, 11.2, 9.2, 16.2, 6.0, 16.7); }); c.fillStyle = mixHex(dark, '#2A0B06', .45); c.beginPath(); c.ellipse(3.3, 16.7, 1.9, .82, -.20, 0, TAU); c.fill(); });
      const f = A.fold * M.fold; if (f > .02) both(() => { soft(3.0, dark, f * .44, () => { M2(8.6, 14.6); C2(13.5, 17, T.w + 1.6, 22, T.w + 3.4, T.y + 1.2); }); glow(T.w + 1.4, T.y - T.up * .8, 2.6, 2.8, dark, f * .50); glow(20, 18.5, 8, 6, shadeHex(skin, .35), f * .20); });
      if (A.forehead) for (const [y, w] of [[-20.5, 15], [-25.5, 17]]) soft(1.1, dark, A.forehead * .4, () => { M2(-w, y + 1); C2(-w * .5, y - 1.3, w * .4, y - 1.2, w, y + 1.1); });
      if (A.freckles) { c.fillStyle = 'rgba(168,90,50,.40)'; both(() => { for (let i = 0; i < 26 * A.freckles; i++) { c.beginPath(); c.arc(r.in(5, 27), r.in(6, 18), r.in(.22, .46), 0, TAU); c.fill(); } }); }
      const beard = look.hair.dark, whisk = (n, a, spot) => { for (let i = 0; i < n; i++) { const [x, y, dx, dy] = spot(); line(r.in(.13, .24), rgba(beard, a * r.in(.5, 1)), () => { M2(x, y); c.lineTo(x + dx, y + dy); }); } };
      if (A.stache) { both(() => { glow(8, 25.4, 9.5, 2.7, beard, A.stache * .85, .06); glow(16.5, 26.4, 5, 2.6, beard, A.stache * .5, .3); }); whisk(420, A.stache, () => { const s = r() < .5 ? -1 : 1, u = r() ** .85 * 17.5, y = 22.6 + u * .10 + r() * 5.0 * (1 - u / 30); return [s * (u + .5), y, s * r.in(.2, .8), r.in(.5, 1.2)]; }); }
      if (A.chin) { glow(0, 45.4, 5, 2.4, beard, A.chin * .9); glow(0, 58, 18, 9, beard, A.chin * .55); whisk(340, A.chin, () => { const u = r() * TAU, k = Math.sqrt(r()); return [Math.cos(u) * k * 16, 57 + Math.sin(u) * k * 7.6, r.in(-.3, .3), r.in(.5, 1.1)]; }); whisk(50, A.chin, () => [r.in(-3.4, 3.4), r.in(44, 47.6), 0, r.in(.5, 1)]); }
      if (A.beard) {
        for (let i = 0; i < 4; i++) glow(0, 75, 37 - i * 3, 22 - i * 2.6, beard, A.beard * .30); glow(0, 45.4, 4.6, 3.0, beard, A.beard * .40);
        whisk(1300, A.beard * .85, () => { const x = r.in(-1, 1), y = lerp(BEARD.top(x * BEARD.side), 86, r() ** 1.2); return [x * BEARD.side / FACE.kx * lerp(1, 1.12, r()), y, x * r.in(0, .5), r.in(.9, 2.2)]; }); whisk(70, A.beard * .8, () => { const k = r(); return [r.in(-2.9, 2.9) * (1 - k * .5), 43.2 + k * 4.2, r.in(-.2, .2), r.in(.7, 1.5)]; });
      }
      if (A.jaw) { both(() => { glow(24, 50, 10, 17, beard, A.jaw * .6, .5); }); whisk(420, A.jaw, () => { const s = r() < .5 ? -1 : 1, t = r(), k = r.in(-1, 1); return [s * (lerp(12, 33, t) + k * 2), lerp(66, 26, t) + k * 5, s * r.in(-.2, .4), r.in(.5, 1.1)]; }); }
      both(s => {
        const xi = E.x - E.w, xo = E.x + E.w, yi = 1.2, yo = -E.tilt, up = E.up * (M.top || 1), dn = E.down * (M.low || 1), top = (d = 0) => { M2(xi - d * .2, yi); C2(xi + E.w * .45, -up * 1.34 - .2 - d, xo - E.w * .60, -up * 1.42 - d, xo + d * .3, yo - d * .2); }, bottom = () => C2(xo - E.w * .5, dn * 1.36, xi + E.w * .66, dn * 1.46, xi, yi);
        if (!M.lids) {
          c.save(); c.beginPath(); top(); bottom(); c.closePath(); c.fillStyle = '#F3EEE6'; c.fill(); c.clip();
          glow(xi + .6, yi, 2.2, 2, '#D98C78', .75); glow(xo, yo, 3, 3, '#B98E7C', .35);
          const R = E.iris * (M.iris || 1), ix = E.x + .1, iy = -.35, g = c.createRadialGradient(ix, iy + R * .3, R * .2, ix, iy, R); g.addColorStop(0, shadeHex(look.eyes, .34)); g.addColorStop(.62, look.eyes); g.addColorStop(1, shadeHex(look.eyes, -.62));
          c.fillStyle = g; c.beginPath(); c.arc(ix, iy, R, 0, TAU); c.fill(); c.fillStyle = '#0E0807'; c.beginPath(); c.arc(ix, iy, R * .45, 0, TAU); c.fill();
          const k = c.createLinearGradient(0, -up - .6, 0, -up + 2.7); k.addColorStop(0, 'rgba(38,18,12,.72)'); k.addColorStop(1, 'rgba(38,18,12,0)'); c.fillStyle = k; c.fillRect(xi, -up - 2, E.w * 2, 5.5);
          c.restore(); c.fillStyle = 'rgba(255,255,255,.96)'; c.beginPath(); c.arc(ix + s * 1.05, iy - 1.05, .72, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.38)'; c.beginPath(); c.arc(ix - s * 1.1, iy + 1.2, .42, 0, TAU); c.fill();
          c.fillStyle = lash; c.beginPath(); top(); C2(xo - E.w * .55, -up * 1.42 - 1.25, xi + E.w * .5, -up * 1.34 - .95, xi, yi); c.fill(); line(.34, lash, () => top());
          line(.34, rgba(dark, .80), () => { M2(xi + 1, yi + .55); C2(xi + E.w * .66, dn * 1.46 + .1, xo - E.w * .5, dn * 1.36 + .1, xo, yo + .1); }); soft(.9, dark, .62, () => { M2(xi + 1.4, -up * .62 - 1.0); C2(xi + E.w * .55, -up * 1.34 - 1.9, xo - E.w * .55, -up * 1.42 - 1.9, xo + 1, yo - 1.1); });
          if (E.lash) for (const [t, l] of [[.70, .7], [.82, .9], [.93, 1]]) { const q = 1 - t, x = q ** 3 * xi + 3 * q * q * t * (xi + E.w * .45) + 3 * q * t * t * (xo - E.w * .60) + t ** 3 * xo, y = q ** 3 * yi + 3 * q * q * t * (-up * 1.34 - .2) + 3 * q * t * t * (-up * 1.42) + t ** 3 * yo; line(.62, lash, () => { M2(x, y - .3); Q2(x + E.lash * l * .6, y - E.lash * l * .35, x + E.lash * l, y - E.lash * l * 1.0); }); }
          if (M.low < .7) soft(1.0, dark, .42, () => { M2(xi + 1.6, dn + 2.2); C2(E.x - 2, dn + 3.1, E.x + 3, dn + 2.7, xo, yo + 2); });
        } else if (M.lids === 'tight') { soft(1.4, dark, .6, () => { M2(xo - 1, -4); c.lineTo(xi + 2, .4); c.lineTo(xo - 1, 4.4); }); line(.95, lash, () => { M2(xo - 2, -3.2); c.lineTo(xi + 1.6, .4); c.lineTo(xo - 2, 3.6); }); }
        else if (M.lids === 'happy') { line(1.05, lash, () => { M2(xi + .4, 2.0); C2(xi + 3.6, -3.4, xo - 4.4, -3.8, xo, 1.0); }); soft(1, dark, .5, () => { M2(xi + 2, 4.4); Q2(E.x, 3.2, xo - 1, 3.6); }); }
        else { line(.85, lash, () => { M2(xi + .3, 1.1); C2(xi + 4, 3.5, xo - 4, 3.4, xo, .4); }); soft(.9, dark, .5, () => { M2(xi + 1.4, -1.4); C2(E.x - 2, -3, E.x + 2, -3.2, xo, -1.4); }); }
        if (A.crow) for (const [dy, l] of [[-2.2, 4.2], [.2, 4.8], [2.8, 4]]) soft(.75, dark, A.crow * (M.fold > .7 ? .8 : .4), () => { M2(xo + 1.6, yo + dy * .7); Q2(xo + 3, yo + dy, xo + 1.6 + l, yo + dy * 1.7); });
        const [bi, bm, bo] = M.brow, at = t => [lerp(Br.from, Br.to, t), -Br.y - (t < .62 ? lerp(bi, bm, smooth(0, .62, t)) : lerp(bm, bo, smooth(.62, 1, t))) - Br.arch * Math.sin(Math.min(1, t / .66) * Math.PI / 2) * (1 - .9 * smooth(.62, 1, t)) - Br.tilt * t], fat = t => Br.thick * (t < .2 ? lerp(.62, 1, t / .2) : lerp(1, .22, smooth(.45, 1, t)));
        c.fillStyle = rgba(brow, 1 - Br.soft * .62); c.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = at(i / 20); c.lineTo(x, y - fat(i / 20) * .5); } for (let i = 20; i >= 0; i--) { const [x, y] = at(i / 20); c.lineTo(x, y + fat(i / 20) * .5); } c.closePath(); c.fill();
        for (let i = 0; i < 90; i++) { const t = r(), [x, y] = at(t), h = fat(t), k = r.in(-.62, .62), up2 = lerp(1.1, -.1, smooth(0, .5, t)); line(r.in(.16, .30), rgba(r() < .5 ? brow : shadeHex(brow, r() < .5 ? -.28 : .16), .8), () => { M2(x, y + k * h); c.lineTo(x + r.in(.7, 1.7), y + k * h * .8 - up2 * r.in(.3, 1)); }); }
      });
      const inside = '#4A1518', wet = shadeHex(lip, .34), edge = mixHex(lip, '#4A1614', .45), w = T.w, y = T.y;
      const open = (w, up, deepen, teeth, tongue) => {
        const upper = d => { M2(-w, y - up); C2(-w * .55, y + .4 - d, -w * .22, y + .9 - d, 0, y + .9 - d); C2(w * .22, y + .9 - d, w * .55, y + .4 - d, w, y - up); }, lower = d => { C2(w * .74, y + deepen * .92 + d, w * .36, y + deepen * 1.18 + d, 0, y + deepen * 1.18 + d); C2(-w * .36, y + deepen * 1.18 + d, -w * .74, y + deepen * .92 + d, -w, y - up); };
        c.fillStyle = lip; c.beginPath(); M2(-w, y - up); C2(-w * .5, y - 1.5, -w * .24, y - 1.9 * T.full, -1.7, y - 1.6 * T.full); Q2(0, y - .9 * T.full, 1.7, y - 1.6 * T.full); C2(w * .24, y - 1.9 * T.full, w * .5, y - 1.5, w, y - up); lower(2.5 * T.full); c.closePath(); c.fill();
        c.save(); c.beginPath(); upper(0); lower(0); c.closePath(); c.fillStyle = inside; c.fill(); c.clip();
        if (tongue) { c.fillStyle = '#C1575A'; c.beginPath(); c.ellipse(0, y + deepen * 1.3, w * .52, deepen * .52, 0, 0, TAU); c.fill(); }
        c.fillStyle = '#F4EFE4'; c.beginPath(); M2(-w * .90, y - up - 2); c.lineTo(w * .90, y - up - 2); c.lineTo(w * .84, y - up * .45 + teeth * .5); C2(w * .5, y + teeth * .92, w * .2, y + teeth + 1, 0, y + teeth + 1); C2(-w * .2, y + teeth + 1, -w * .5, y + teeth * .92, -w * .84, y - up * .45 + teeth * .5); c.closePath(); c.fill();
        for (const x of [0, 3.1, 5.9, 8.4, 10.6, 12.6, 14.4]) for (const s of x ? [-1, 1] : [1]) line(.13, `rgba(120,84,70,${lerp(.30, .55, x / 14)})`, () => { M2(s * x, y - 3); c.lineTo(s * x * 1.01, y + teeth + .9 - x * .09); });
        both(() => glow(w * .93, y - up * .7, w * .22, deepen, '#2E0B0C', .85)); const sh = c.createLinearGradient(0, y - 1, 0, y + 2.4); sh.addColorStop(0, 'rgba(70,24,20,.55)'); sh.addColorStop(1, 'rgba(70,24,20,0)'); c.fillStyle = sh; c.fillRect(-w, y - up - 3, w * 2, 8); c.restore();
        line(.30, rgba(edge, .8), () => upper(0)); glow(0, y + deepen * 1.18 + 1.2, w * .42, .95, wet, .55); both(() => soft(1.1, dark, .7, () => { M2(w - .2, y - up); Q2(w + .9, y - up - .5, w + 1.3, y - up - 1.4); }));
      };
      if (M.mouth === 'grin') open(w, T.up, T.open, T.teeth, T.open > T.teeth + 1.2); else if (M.mouth === 'laugh') open(w * 1.02, T.up + .5, T.open + 4.2, T.teeth, true);
      else if (M.mouth === 'say') open(w * .66, T.up * .22, 3.7, 1.5, true);
      else if (M.mouth === 'ow') { c.fillStyle = lip; c.beginPath(); c.ellipse(0, y + 2, 5.2, 5.4, 0, 0, TAU); c.fill(); c.fillStyle = inside; c.beginPath(); c.ellipse(0, y + 2, 3.8, 4.0, 0, 0, TAU); c.fill(); }
      else {
        const [mw, mid, corner] = { smile: [w * .80, y + 1.3, y - 1.0], flat: [w * .72, y + .5, y + .35], set: [w * .66, y + .5, y + .7], worry: [w * .60, y - .5, y + 1.7] }[M.mouth];
        c.fillStyle = mixHex(skin, lip, .74); c.beginPath(); M2(-mw * .94, corner); C2(-mw * .4, mid - 1.9 * T.full, -2, mid - 2.5 * T.full, -1.4, mid - 2.2 * T.full); Q2(0, mid - 1.5 * T.full, 1.4, mid - 2.2 * T.full); C2(2, mid - 2.5 * T.full, mw * .4, mid - 1.9 * T.full, mw * .94, corner); C2(mw * .5, mid + 3.1 * T.full, -mw * .5, mid + 3.1 * T.full, -mw * .94, corner); c.fill(); glow(0, mid + 1.7, mw * .4, .8, wet, .4);
        line(.50, edge, () => { M2(-mw, corner); C2(-mw * .5, mid + .5, mw * .5, mid + .5, mw, corner); }); both(() => soft(1, dark, .6, () => { M2(mw - .1, corner); Q2(mw + .7, corner - .4, mw + 1, corner - ({ smile: 1.1, flat: .2 }[M.mouth] ?? -.6)); }));
      }
    });
  }
  const way = (a, p) => V3(Math.sin(a * rad) * Math.cos(p * rad), Math.sin(p * rad), Math.cos(a * rad) * Math.cos(p * rad)), angles = u => [Math.atan2(u.x, u.z) / rad, Math.asin(clamp(u.y, -1, 1)) / rad];
  const steps = (x, ...pts) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], smooth(pts[i - 1][0], pts[i][0], x)); return pts[pts.length - 1][1]; };
  const from = (c, u) => u.clone().multiplyScalar(u.dot(c)).sub(c);
  const HAIR = {
    tousled: {
      line: a => steps(Math.abs(a), [0, 40], [30, 39], [52, 32], [66, 22], [74, -6], [83, -8], [90, 13], [104, 12], [122, -24], [180, -34]),
      end: a => steps(a, [-180, -46], [-122, -46], [-106, -30], [-99, 4], [-84, 2], [-78, -9], [-70, -7], [-61, 3], [-50, 9], [-34, 13], [-16, 18], [0, 19], [16, 16], [32, 11], [50, 8], [62, 2], [72, -8], [80, -9], [86, 2], [99, 4], [106, -30], [122, -46], [180, -46]),
      full: (a, p) => { const m = Math.abs(a); return lerp(.018, .023, smooth(-40, 0, p)) + .004 * bump(a, p, 0, 52, 80, 22) + .014 * bump(m, p, 84, 36, 46, 24) - .008 * bump(a, p, 0, 16, 62, 15); },
      flow: (u, p0) => { const front = smooth(-.35, .55, u.z), top = smooth(.25, .75, u.y), c = way(160, 58), d = from(c, u).normalize(), sweep = V3(.62, -.42, .50); return d.lerp(sweep, front * lerp(.25, .62, top)).add(V3(0, -.20, 0)); },
      rows: [[-14, 112, 248, 22, .0110, .62, -.25], [2, 108, 252, 25, .0116, .74, -.2], [18, 98, 262, 27, .0120, .82, -.12], [12, 64, 84, 7, .0074, .50, -.15], [12, -84, -64, 7, .0074, .50, -.15], [30, 62, 298, 36, .0125, .80, -.08], [44, -180, 180, 42, .0130, .84, 0], [48, -58, 58, 26, .0125, .90, .02], [60, -180, 180, 36, .0140, .98, .05], [70, -110, 110, 26, .0140, 1.06, .12], [80, -180, 180, 16, .0140, 1.06, .1]],
      crown: [160, 58, 26, .0130, 1.0, .02], edge: [[-60, 30, 28, .0112, .92, -.04]], messy: 17, even: .6, clump: 5, wave: .0080, turns: .9, flick: .012, short: .30, lumps: .15, base: .18, tip: .12, root: .62, wisps: .42, strap: .026,
    },
    fluffy: {
      line: a => steps(Math.abs(a), [0, 43], [40, 41], [60, 28], [74, 6], [90, 6], [106, 4], [124, -26], [180, -36]),
      end: a => steps(Math.abs(a), [0, 14], [16, 12], [34, 11], [48, 8], [60, -2], [74, -12], [92, -8], [104, -22], [122, -44], [180, -50]),
      full: (a, p) => { const m = Math.abs(a); return lerp(.018, .033, smooth(-42, 2, p)) + .025 * bump(m, p, 100, 4, 42, 30) + .007 * bump(m, p, 180, 20, 60, 40) - .013 * bump(m, p, 60, 6, 14, 24); },
      flow: u => from(way(172, 64), u).normalize().add(V3(0, -.22, 0)).add(V3().crossVectors(u, way(172, 64)).multiplyScalar(.22)),
      rows: [[-16, 112, 248, 22, .0120, .55, -.45], [0, 106, 254, 24, .0132, .70, -.35], [10, 62, 104, 9, .0100, .52, -.3], [10, -104, -62, 9, .0100, .52, -.3], [16, 78, 282, 31, .0140, .80, -.2], [32, 56, 304, 35, .0146, .84, -.1], [46, -180, 180, 41, .0150, .88, 0], [58, -180, 180, 36, .0156, .95, .08], [70, -180, 180, 29, .0158, 1.02, .16], [81, -180, 180, 18, .0160, 1.05, .2]],
      crown: [172, 64, 26, .0150, 1.02, .08], messy: 12, wave: .0135, turns: 1.0, flick: .015, short: .30, lumps: .20, base: .26, tip: .26, root: .60, wisps: .50, together: 1, strap: .038,
    },
    shaggy: {
      line: a => steps(Math.abs(a), [0, 45], [40, 43], [58, 30], [70, 6], [90, 6], [106, 2], [124, -26], [180, -36]),
      end: a => steps(a, [-180, -52], [-122, -50], [-104, -26], [-92, -5], [-76, -8], [-62, 0], [-46, 7], [-28, 11], [-6, 14], [16, 14], [36, 10], [52, 5], [66, -3], [78, -8], [92, -5], [104, -26], [122, -50], [180, -52]),
      full: (a, p) => { const m = Math.abs(a); return lerp(.022, .030, smooth(-42, 4, p)) - .010 * smooth(44, 82, p) + .017 * bump(m, p, 100, 8, 40, 32) - .015 * bump(m, p, 60, 8, 15, 26) - .008 * bump(a, p, 0, 14, 46, 15); },
      flow: (u, p0) => { const front = smooth(-.1, .7, u.z); return from(way(170, 66), u).normalize().add(V3(-.55 * front, -.22, 0)); },
      rows: [[-16, 110, 250, 22, .0125, .62, -.35], [0, 104, 256, 25, .0130, .76, -.25], [10, 58, 104, 11, .0100, .46, -.3], [10, -104, -58, 11, .0100, .46, -.3], [24, 56, 92, 10, .0110, .62, -.2], [24, -92, -56, 10, .0110, .62, -.2], [16, 78, 282, 33, .0134, .84, -.15], [32, 56, 304, 37, .0138, .88, -.05], [44, -36, 38, 20, .0122, .84, .04], [46, -180, 180, 43, .0138, .90, 0], [58, -180, 180, 37, .0142, .96, .08], [70, -180, 180, 30, .0146, 1.02, .14], [81, -180, 180, 18, .0146, 1.04, .16]],
      crown: [170, 66, 26, .0138, 1.0, .06], messy: 13, even: .75, wave: .0085, turns: .85, flick: .016, short: .28, lumps: .16, base: .24, tip: .24, root: .60, wisps: .42, together: .5, strap: .034,
    },
    parted: {
      line: a => steps(a, [-180, -26], [-122, -20], [-106, 8], [-88, 15], [-82, 2], [-73, 3], [-66, 26], [-56, 40], [-44, 53], [-30, 57], [-8, 54], [14, 47], [32, 40], [48, 34], [60, 24], [71, 4], [82, 2], [88, 15], [106, 8], [122, -20], [180, -26]),
      end: a => steps(a, [-180, -34], [-122, -30], [-106, -4], [-98, 10], [-84, 10], [-80, -2], [-72, -1], [-64, 20], [-52, 40], [-38, 53], [-22, 54], [-4, 50], [12, 42], [26, 34], [40, 28], [52, 22], [62, 9], [72, -3], [80, -4], [86, 9], [98, 10], [106, -4], [122, -30], [180, -34]),
      full: (a, p) => { const m = Math.abs(a); return lerp(.010, .017, smooth(-30, 10, p)) + .013 * bump(a, p, 14, 62, 90, 26) + .013 * bump(a, p, -74, 28, 26, 24) + .009 * bump(a, p, 64, 30, 34, 24); },
      flow: u => { const part = V3(-.40, .86, .30).normalize(), right = u.dot(V3(.92, .42, -.12)) < -.02; return right ? V3(-.35, -1, -.55) : V3(1, -.30, -.10 + .25 * smooth(.3, .9, u.z)).lerp(V3(.25, -1, -.45), smooth(.55, .95, Math.abs(u.x)) * .8 + smooth(.1, -.7, u.z) * .5); },
      rows: [[-12, 112, 248, 24, .0085, .62, -.2], [4, 104, 256, 27, .0088, .72, -.15], [12, 62, 100, 10, .0075, .55, -.2], [12, -100, -62, 10, .0075, .55, -.2], [20, 74, 286, 35, .0092, .80, -.1], [34, 56, 304, 40, .0096, .85, 0], [48, -180, 180, 50, .0100, .90, .05], [58, -70, 60, 28, .0100, .95, .08], [60, -180, 180, 44, .0104, .95, .12], [72, -180, 180, 34, .0106, 1.0, .18], [83, -180, 180, 16, .0106, 1.0, .18]],
      crown: [150, 62, 26, .0100, 1.0, .08], edge: [[-74, -40, 14, .0088, .92, .02], [-37, 40, 34, .0100, 1.0, .10], [40, 66, 10, .0088, .9, 0]], messy: 4, wave: .0012, turns: .6, flick: 0, short: .10, base: .50, tip: .14, root: .78, wisps: .4, together: 1, strap: .02,
    },
    neat: {
      line: a => steps(Math.abs(a), [0, 44], [36, 42], [56, 30], [66, 14], [73, -4], [81, -4], [88, 15], [106, 8], [122, -24], [180, -36]),
      end: a => steps(Math.abs(a), [0, 30], [50, 22], [64, 6], [74, -10], [83, -8], [91, 11], [104, 4], [120, -31], [180, -45]),
      full: (a, p) => lerp(.008, .0135, smooth(-30, 8, p)), flow: u => V3(0, -1, -.50),
      rows: [[-12, 112, 248, 24, .0088, .62, -.2], [2, 104, 256, 27, .0090, .74, -.12], [14, 62, 100, 12, .0078, .60, -.15], [14, -100, -62, 12, .0078, .60, -.15], [18, 78, 282, 34, .0094, .82, -.05], [32, 56, 304, 38, .0098, .88, 0], [46, -180, 180, 46, .0102, .92, .05], [60, -180, 180, 40, .0106, .96, .1], [73, -180, 180, 28, .0106, 1.0, .14]],
      crown: [170, 66, 24, .0104, 1.0, .1], messy: 6, wave: .0012, turns: .6, flick: 0, short: .12, base: .44, tip: .16, root: .74, wisps: .35, together: 1, strap: .02,
    },
    swept: {
      line: a => steps(Math.abs(a), [0, 42], [28, 42], [48, 36], [60, 26], [70, 9], [79, 6], [92, 13], [106, 6], [120, -24], [180, -42]), end: () => -90, knot: true,
      full: (a, p) => .0085 + .0045 * smooth(20, 70, p) + .003 * bump(Math.abs(a), p, 96, 26, 30, 16), flow: (u, p0, K) => K.clone().addScaledVector(u, -u.dot(K)),
      rows: [[-34, 132, 228, 13, .0088, .62, -.14], [-26, 128, 232, 13, .0088, .66, -.12], [-14, 112, 248, 18, .0092, .74, -.08], [16, 76, 118, 9, .0088, .80, -.05], [16, -118, -76, 9, .0088, .80, -.05], [28, 66, 130, 11, .0098, .90, 0], [28, -130, -66, 11, .0098, .90, 0], [44, 40, 130, 13, .0104, .95, .04], [44, -130, -40, 13, .0104, .95, .04], [62, -120, 120, 20, .0108, 1.0, .08]],
      crown: [0, 74, 10, .0108, 1.02, .1], edge: [[-74, 74, 62, .0082, .90, .03], [74, 118, 9, .0086, .78, -.04], [-118, -74, 9, .0086, .78, -.04], [122, 238, 24, .0086, .66, -.1]], messy: 1.5, even: 0, wave: .0010, turns: .5, flick: 0, short: 0, base: .42, tip: -.06, root: .80, wisps: .55, together: 1, strap: .02, spring: 0,
    },
    bob: {
      line: a => steps(Math.abs(a), [0, 45], [40, 42], [54, 30], [62, 4], [69, -34], [90, -46], [180, -52]),
      end: a => steps(Math.abs(a), [0, 20], [36, 16], [50, 2], [58, -34], [68, -54], [90, -60], [130, -60], [180, -58]),
      full: (a, p) => .0145 + .0165 * bump(Math.abs(a), p, 92, -6, 34, 30) + .020 * smooth(-6, -56, p) - .004 * bump(Math.abs(a), p, 58, 0, 14, 40), flow: u => V3(u.x * .10, -1, u.z * .10 + (u.z > .2 ? -.12 : .02)),
      rows: [[-22, 72, 288, 34, .0112, .66, -.3], [-4, 66, 294, 38, .0116, .78, -.2], [12, 58, 302, 40, .0120, .88, -.08], [28, 50, 310, 42, .0122, .94, 0], [44, -180, 180, 46, .0126, .96, .05], [58, -180, 180, 38, .0132, 1.0, .1], [72, -180, 180, 26, .0134, 1.02, .14]],
      crown: [176, 68, 22, .0130, 1.0, .1], edge: [[-50, 50, 26, .0110, .90, 0]], messy: 3, even: .35, wave: .0014, turns: .5, flick: -.004, short: .04, base: .16, tip: .10, root: .66, wisps: .4, together: 1, strap: .03,
    },
    curls: {
      line: a => steps(Math.abs(a), [0, 43], [42, 42], [58, 32], [66, 15], [73, 0], [81, 0], [88, 15], [106, 8], [122, -24], [180, -40]), end: () => -90,
      full: (a, p) => lerp(.003, .0165, smooth(-34, 34, p)), curls: 1500,
    },
    halo: {
      line: a => steps(Math.abs(a), [0, 43], [42, 42], [58, 32], [66, 15], [73, 2], [81, 2], [88, 15], [106, 8], [122, -24], [180, -40]), end: () => -90,
      full: (a, p) => lerp(.020, .050, smooth(-40, 46, p)) + .016 * bump(Math.abs(a), p, 100, 16, 46, 30) - .012 * bump(a, p, 0, 40, 40, 14), curls: 620, bump: .0125,
    },
  };
  const HATS = {
    beanie: { edge: a => steps(Math.abs(a), [0, 31], [50, 25], [100, 10], [180, 1]), room: .0070 },
    cap: { edge: a => steps(Math.abs(a), [0, 34], [50, 31], [90, 19], [180, 5]), room: .0070 },
    bucket: { edge: a => steps(Math.abs(a), [0, 33], [60, 29], [100, 19], [180, 9]), room: .0070 },
    peaked: { edge: a => steps(Math.abs(a), [0, 35], [60, 31], [100, 21], [180, 9]), room: .0070 },
    straw: { edge: a => steps(Math.abs(a), [0, 33], [60, 29], [100, 19], [180, 9]), room: .0070 },
  };
  function hat(M, look, S, O) {
    const h = look.hat, H = HATS[h.kind], o = { gloss: .05, skin: B.head }, dark = shadeHex(h.color, -.26), light = shadeHex(h.color, .12), band = h.band || dark, shell = (at, us, vs, color, more, c = [0, .06, 0]) => M.add(SHAPE.outward(SHAPE.drape(at, us, vs, true), ...c), O, color, { ...o, ...more }), base = (a, off = .0125, up = 0) => V3(...S(a, H.edge(a) + up, off));
    const flap = (at, us, close, fat, color, under, more = o) => { const vs = [0, .24, .28, .5, .54, .76, .80, .94, 1], n = vs.length; M.add(SHAPE.outward(SHAPE.drape((u, i) => { const low = i >= n, p = at(u, vs[low ? n * 2 - 1 - i : i]); if (low) p.y -= fat; return [p.x, p.y, p.z]; }, us, run(0, n * 2 - 1, n * 2 - 1), close)), O, (x, y, z, i) => { const j = i % (n * 2); return j >= n ? under : j === 2 || j === 4 || j === 6 ? dark : typeof color === 'function' ? color(x, y, z, j) : color; }, more); };
    if (h.kind === 'beanie') {
      const ribs = a => Math.cos(a * rad * 42);
      shell((a, t) => S(a, lerp(H.edge(a) + 8, 90, t), .0125 + .0130 * smooth(.20, .72, t) - .006 * smooth(.80, 1, t) + .0010 * ribs(a) * smooth(1, .72, t)), run(-180, 180, 126), [0, .1, .2, .32, .44, .56, .68, .78, .87, .94, 1], h.color, { dim: (x, y) => .82 + .18 * smooth(.055, .10, y) });
      const roll = [[0, .0085], [-1.0, .0135], [-.4, .0195], [3, .0222], [12, .0226], [21, .0218], [25, .0190], [25.6, .0135]]; shell((a, i) => S(a, H.edge(a) + roll[i][0], roll[i][1] + (i > 1 && i < 7 ? .0011 * ribs(a) : 0)), run(-180, 180, 126), roll.map((_, i) => i), h.cuff || light);
    }
    if (h.kind === 'cap') {
      const seams = [-150, -90, -30, 30, 90, 150], high = (a, p) => { const t = clamp((p - H.edge(a)) / (90 - H.edge(a))); return .0125 + .0085 * Math.sin(Math.min(1, t * 1.25) * Math.PI) ** .8 + .007 * bump(a, p, 0, 62, 56, 22); }; shell((a, t) => { const p = lerp(H.edge(a), 90, t); return S(a, p, high(a, p)); }, crisp(run(-180, 180, 48), seams, .9), [0, .05, .12, .22, .34, .48, .62, .76, .88, .96, 1], (x, y, z) => { const a = Math.atan2(x, z) / rad; return seams.some(s => Math.abs(a - s) < 1) ? dark : Math.abs(a) < 29.5 && h.front ? h.front : h.color; });
      M.add(SHAPE.ball(1, 12, 8), O.clone().multiply(place(...S(0, 90, .0135), { sx: .0075, sy: .0042, sz: .0075 })), dark, o);
      const F = V3(0, -.20, 1).normalize(); flap((u, v) => { const b = base(u * 66, .0110, 2.5), l = .078 * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.6)); return b.addScaledVector(F, l * v).add(V3(-b.x * .05 * v, -.011 * u * u * v - .006 * v * v, 0)); }, crisp(run(-1, 1, 24), [-.98, .98], .008), false, .0034, h.bill || h.color, shadeHex(h.bill || h.color, -.35));
      if (h.badge) { const at = (x, y, off) => S(x, 57 + y, high(x, 57 + y) + .0006 + off); for (const [k, c, e] of [[1, dark, 0], [.86, h.badge, .0008]]) M.add(SHAPE.outward(SHAPE.drape((r, t) => at(Math.cos(t) * r * 19 * k, Math.sin(t) * r * 12.5 * k, .0010 * (1 - r) + e), [0.02, .5, 1], run(0, TAU, 28), false)), O, c, o); for (const [x, y, w] of [[0, 4.4, 5], [0, .6, 7], [0, -3.4, 9]]) M.add(SHAPE.outward(SHAPE.drape((u, v) => at(x + u * w * (1 - v), y + v * 5.6 - 2.6, .0024), [-1, 0, 1], [0, .5, .97])), O, shadeHex(h.color, -.1), o); }
    }
    if (h.kind === 'peaked') {
      const gold = '#E4B33A', mid = V3(0, 0, -.006), rows = [[1, 0, 0], [1.014, .003, 0], [1.014, .034, 0], [1.004, .0365, 0], [1.05, .046, 1], [1.13, .060, 1], [1.185, .0715, 1], [1.20, .0785, 1], [1.18, .0835, 1], [1.08, .0885, 1], [.80, .0935, 1], [.42, .0965, 1], [0, .0975, 1]];
      const at = (a, i, out = 0) => { const b = base(a, .0125), [k, up] = rows[i], f = Math.max(0, Math.cos(a * rad)), flat = smooth(.0365, .0785, up), x = b.x - mid.x, z = b.z - mid.z, l = Math.hypot(x, z) || 1, q = k + out / l; return [x * q, b.y + up + .012 * f * flat - (b.y - .035) * .30 * flat, mid.z + z * q]; };
      shell((a, i) => at(a, i), run(-180, 180, 60), rows.map((_, i) => i), (x, y, z, i) => rows[i % rows.length][2] ? h.color : '#16181E', { dim: (x, y) => 1 });
      for (const [i, c, r] of [[7, h.trim || '#16181E', .0016], [1, gold, .0024]]) M.add(SHAPE.hose(run(i === 1 ? -66 : -180, i === 1 ? 66 : 176, 44).map(a => { const p = at(a, i, .0015); return [p[0], p[1] + (i === 1 ? .003 : 0), p[2]]; }), r, { rings: 90, sides: 6 }), O, c, { gloss: .55, skin: B.head });
      const F = V3(0, -.52, 1).normalize(); flap((u, v) => { const b = V3(...at(u * 64, 0)), l = .056 * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.4)); return b.addScaledVector(F, l * v).add(V3(-b.x * .04 * v, -.010 * u * u * v, 0)); }, run(-1, 1, 30), false, .0032, '#121418', '#0B0C0F', { gloss: .85, skin: B.head });
      const c = V3(...at(0, 2)), m = O.clone().multiply(place(c.x, c.y - .004, c.z + .0035, { rx: -.10 })), put = (g, x, y, z, more) => M.add(g, m.clone().multiply(place(x, y, z, more)), gold, { gloss: .7, skin: B.head }); put(SHAPE.ring(.0105, .0022, 22, 7), 0, 0, 0); put(SHAPE.cyl(.0016, .0016, .0165, 6), 0, 0, .0016); put(SHAPE.box(.0095, .0020, .0022, .0006), 0, .0045, .0016); for (const s of [-1, 1]) for (let k = 0; k < 5; k++) put(SHAPE.ball(1, 7, 5), s * (.0145 + k * .0034), -.0085 + k * .0046, -.0008 - k * .0006, { rz: -s * .7, sx: .0024, sy: .0058, sz: .0016 });
      for (const s of [-1, 1]) { const b = at(s * 66, 1); M.add(SHAPE.ball(.0046, 9, 7), O.clone().multiply(place(b[0] * 1.02, b[1] + .003, b[2])), gold, { gloss: .7, skin: B.head }); }
    }
    if (h.kind === 'straw') {
      const top = S(0, 90, .0150)[1] + .004, mid = V3(0, 0, -.006), ring = a => base(a, .0125), wide = h.wide || .112, tone = k => k % 2 ? h.color : shadeHex(h.color, -.085), P = [0, .12, .24, .36, .48, .58, .68, .78, .87, .94, 1];
      const wall = (a, t, out = 0) => { const b = ring(a), up = Math.sin(Math.min(1, t) * Math.PI / 2), k = t < .36 ? lerp(1, .955, t / .36) : .955 * Math.cos(smooth(.36, 1, t) * Math.PI / 2) ** .62; return [(b.x - mid.x) * (k + out), lerp(b.y, top, up ** .92), mid.z + (b.z - mid.z) * (k + out)]; };
      shell((a, i) => wall(a, P[i]), run(-180, 180, 54), P.map((_, i) => i), (x, y, z, i) => tone(i % P.length)); shell((a, i) => wall(a, [0, .01, .30, .31][i], [0, .022, .026, 0][i]), run(-180, 180, 54), [0, 1, 2, 3], band);
      flap((a, v) => { const b = ring(a), r = V3(b.x, 0, b.z - mid.z).normalize(), s = Math.sin(a * rad); return b.addScaledVector(r, wide * v - .001).add(V3(0, .003 - wide * (.20 + .16 * s * s) * v * v + .0075 * v * v * Math.sin(a * rad * 3 + .8), 0)); }, run(-180, 180, 66), true, .0026, (x, y, z, j) => tone(j), shadeHex(h.color, -.24));
      { const q = V3(...wall(-118, .16, .032)), m = O.clone().multiply(place(q.x, q.y, q.z, { ry: -118 * rad })); for (const s of [-1, 1]) { M.add(SHAPE.ball(1, 10, 7), m.clone().multiply(place(s * .0125, .002, .002, { rz: s * .35, sx: .0125, sy: .0078, sz: .0042 })), band, o); M.add(SHAPE.box(.0105, .046, .0016, .0006), m.clone().multiply(place(s * .0085, -.020, .006, { rz: s * .22, rx: -.7 })), shadeHex(band, -.08), o); } M.add(SHAPE.ball(1, 8, 6), m.clone().multiply(place(0, .002, .004, { sx: .0050, sy: .0060, sz: .0046 })), shadeHex(band, -.14), o); }
    }
    if (h.kind === 'bucket') {
      const top = S(0, 90, .0105)[1], ring = a => base(a, .0125), mid = V3(0, 0, -.006), wall = (a, t, out = 0) => { const b = ring(a), c = clamp((t - .62) / .26), k = t < .62 ? lerp(1, .90, t / .62) : t < .88 ? lerp(.70, .90, Math.cos(c * Math.PI / 2)) : lerp(.70, 0, (t - .88) / .12), y = t < .62 ? lerp(b.y, top - .022, t / .62) : t < .88 ? top - .022 + .020 * Math.sin(c * Math.PI / 2) : top - .002 + .002 * (t - .88) / .12, w = 1 + .010 * Math.sin(a * rad * 5 + y * 60) * smooth(0, .3, t) * smooth(.9, .7, t); return [(b.x - mid.x) * (k * w + out), y, mid.z + (b.z - mid.z) * (k * w + out)]; };
      shell(wall, run(-180, 180, 54), [0, .08, .2, .36, .5, .62, .67, .72, .77, .82, .88, .95, 1], h.color, { dim: (x, y) => .88 + .12 * smooth(.09, .12, y) }); shell((a, i) => wall(a, [0, .01, .25, .26][i], [0, .020, .020, 0][i]), run(-180, 180, 54), [0, 1, 2, 3], band);
      flap((a, v) => { const b = ring(a), r = V3(b.x, 0, b.z - mid.z).normalize(); return b.addScaledVector(r, .054 * v - .001).add(V3(0, .002 - .028 * v + .0035 * v * Math.sin(a * rad * 3 + 1), 0)); }, run(-180, 180, 60), true, .0026, h.color, shadeHex(h.color, -.32));
      for (const [a, c1, c2] of [[52, '#E8902C', '#F4E9C8'], [74, '#3FA7A0', '#F2C53D']]) { const q = V3(...wall(a, .14, .030)), m = O.clone().multiply(place(q.x, q.y, q.z, { ry: a * rad })); M.add(SHAPE.hose([[-.004, .010, 0], [-.004, -.006, 0], [.001, -.0105, 0], [.005, -.006, 0], [.004, -.002, 0]], .0007, { rings: 12, sides: 5 }), m, '#C9CDD2', { gloss: .8, skin: B.head }); for (let i = 0; i < 7; i++) M.add(SHAPE.ball(1, 6, 5), m.clone().multiply(place(-.004 + (i - 3) * .0016, .010 + .004 * Math.cos((i - 3) * .5), .0012, { rz: -(i - 3) * .30, sx: .0011, sy: .0078, sz: .0008 })), i % 2 ? c1 : c2, o); M.add(SHAPE.ball(.0022, 8, 6), m.clone().multiply(place(-.004, .003, .0006)), c1, o); }
    }
  }
  const makeRoom = (a, p, h, w, over, up) => {
    const m = Math.abs(a), q = (180 - m) / 128, strap = .012 + up * smooth(1, .78, q), band = Math.max(0, Math.abs(p - 4 - 3 * (1 - q)) - 7.5);
    if (!over) { const most = (strap - w * .5 - .001 + band * .0016) * .5; return h < most ? 0 : most * (2 - Math.exp(1 - h / most)) - h; }
    const away = Math.max(0, Math.hypot(Math.max(0, m - 41), Math.max(0, Math.abs(p - 4) - 4.6)) - 14), need = Math.max(.029 - away * .0011, strap + .002 - Math.hypot(band, Math.max(0, 52 - m)) * .0011) + w * .21 + .001 + h * .3;
    return Math.max(0, need - h);
  };
  function hair(M, look, S, O, goggles) {
    const h = look.hair, st = HAIR[h.style] || HAIR.shaggy, r = seeded(h.seed || 31), H = look.hat && HATS[look.hat.kind], press = (a, p, off) => H ? Math.min(off, lerp(H.room, off, smooth(H.edge(a) + 2, H.edge(a) - 13, p))) : off, K = st.knot && way(...h.knot), thin = h.sparse || 1, dark = Mold.lin(h.dark), mid = Mold.lin(h.color), light = Mold.lin(h.light), gloss = h.gloss ?? .30;
    const tone = v => { const [a, b, t] = v < .5 ? [dark, mid, clamp(v) * 2] : [mid, light, clamp(v) * 2 - 1]; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }, heart = V3(0, -.01, -.012), round = a => a > 180 ? a - 360 : a < -180 ? a + 360 : a;
    if (st.curls) {
      const N = st.curls, G = Math.PI * (3 - Math.sqrt(5)), seeds = Array.from({ length: N }, (_, i) => { const y = 1 - (i + .5) / N * 2, q = Math.sqrt(1 - y * y), b = i * G + r.in(-.03, .03); return [Math.sin(b) * q, y + r.in(-.012, .012), Math.cos(b) * q, r.in(-.20, .22), r.in(.75, 1.2)]; }), size = Math.sqrt(4 * Math.PI / N) * .62, reach = Math.ceil(Math.sqrt(N) * 1.5), us = run(-180, 180, 220), vs = run(0, 1, 54), shades = [];
      const curl = (a, p) => { const u = way(a, p), mid = Math.round((1 - u.y) / 2 * N); let near = 9, best = seeds[0]; for (let i = Math.max(0, mid - reach); i < Math.min(N, mid + reach); i++) { const s = seeds[i], d = (s[0] - u.x) ** 2 + (s[1] - u.y) ** 2 + (s[2] - u.z) ** 2; if (d < near) { near = d; best = s; } } const k = Math.max(0, 1 - near / (size * size)); return [k * best[4], best[3], near]; };
      M.add(SHAPE.outward(SHAPE.drape((a, t) => { const p = lerp(st.line(a), 90, t), [k, own] = curl(a, p); shades.push(.14 + .46 * k + own); return S(a, p, .0010 + st.full(a, p) * (1 + .22 * noise3(Math.sin(a * rad) * 4, p * .06, Math.cos(a * rad) * 4)) * smooth(-.03, .34, t) * smooth(0, .02, t) + (st.bump || .0058) * k * smooth(0, .03, t)); }, us, vs, true), 0, 0, 0), O, (x, y, z, i) => tone(shades[i]), { gloss, skin: B.head }); return null;
    }
    M.add(SHAPE.outward(SHAPE.drape((a, t) => { const p = lerp(st.line(a), 90, t); return S(a, p, .0010 + press(a, p, st.full(a, p) * .52) * smooth(0, .22, t)); }, run(-180, 180, 72), [0, .03, .07, .12, .18, .26, .36, .48, .62, .78, .9, 1], true), 0, 0, 0), O, (x, y, z) => tone((st.base ?? .2) + .10 * Math.sin(Math.atan2(x, z - J.skull.z) * 34 + y * 40)), { gloss: gloss * .5, skin: B.head });
    const RIDGES = Array.from({ length: 7 }, (_, j) => j === 6 ? [0, -.45] : [Math.cos(j / 5 * Math.PI), Math.sin(j / 5 * Math.PI) * (j % 2 ? 1.06 : .86)]), PLAIN = [[1, 0], [0, 1], [-1, 0]];
    const loose = seeded(97), lock = (pts, w, flat, shade, thin, own = {}) => {
      const spring = own.spring ?? st.spring ?? .30 + .70 * loose() ** 1.3;
      const n = pts.length, ring = thin ? PLAIN : RIDGES, K = ring.length, P = new Float32Array(n * K * 3), I = [], t = V3(), out = V3(), side = V3(), up = V3(), hue = ring.map((_, j) => (j % 2 ? -.09 : .05) + r.in(-.10, .10));
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), q = w * lerp(.5, 1, smooth(0, .3, u)) * (1 - u ** (thin ? 2.0 : 2.6) * .95); t.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize(); out.subVectors(pts[i], heart).normalize(); side.crossVectors(t, out).normalize(); up.crossVectors(side, t).normalize();
        for (let j = 0; j < K; j++) { const c = ring[j][0] * q, e = ring[j][1] * q * flat, k = (i * K + j) * 3, o = pts[i]; P[k] = o.x + side.x * c + up.x * e; P[k + 1] = o.y + side.y * c + up.y * e; P[k + 2] = o.z + side.z * c + up.z * e; if (i < n - 1) { const a = i * K + j, b = i * K + (j + 1) % K; I.push(a, a + K, b, b, a + K, b + K); } }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
      const N = g.attributes.normal, lean = thin ? .82 : .52; for (let i = 0; i < N.count; i++) { if (own.out) out.copy(own.out); else out.subVectors(pts[Math.floor(i / K)], heart).normalize(); t.fromBufferAttribute(N, i).lerp(out, lean).normalize(); N.setXYZ(i, t.x, t.y, t.z); }
      M.add(g, O, (x, y, z, i) => { const u = Math.floor(i / K) / (n - 1), c = tone(shade + hue[i % K] + st.tip * smooth(.3, 1, u)), k = lerp(own.root ?? st.root, 1, smooth(0, .40, u)); return [c[0] * k, c[1] * k, c[2] * k]; }, { gloss, skin: (x, y, z, i) => { const e = Math.floor(i / K), k = own.hang ? smooth(0, .22, e / (n - 1)) : (e / (n - 1)) ** 1.15 * spring, room = pts[e].room || 0, q = Math.min(1, Math.abs(room) / (Bones.ROOM * Math.hypot(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]))); return [[B.hair, k * (1 - q)], [B.head, (1 - k) * (1 - q)], [room > 0 ? B.lifted : B.pressed, q]]; } });
    };
    const grow = (a, p, w, deep, shade, lift) => {
      let u = way(a, p), d = null; const path = [u.clone()], spin = r.in(-1, 1) * st.messy * rad, stop = (r.in(-5, 6) + (r() < st.short ? r.in(8, 26) : 0)) * (st.even ?? 1) + (st.clump || 0) * noise2(a * .085 + 11, p * .03), co = st.together || 0, ph = noise2(a * .035 + 7, p * .04) * 6 + r.in(-.8, .8) * (1 - co * .7), turns = st.turns * lerp(r.in(.8, 1.2), 1, co), amp = st.wave * lerp(r.in(.6, 1.35), r.in(.85, 1.15), co), flick = st.flick * r.in(-.2, 1.3), k = deep * r.in(.88, 1.10);
      for (let i = 0; i < 44; i++) { const g = st.flow(u, p, K); g.addScaledVector(u, -g.dot(u)).normalize(); g.applyAxisAngle(u, spin * (1 - i / 60)); d = d ? d.addScaledVector(u, -d.dot(u)).lerp(g, .45).normalize() : g; u = u.clone().addScaledVector(d, 3.4 * rad).normalize(); path.push(u); const [a2, p2] = angles(u); if (K ? u.dot(K) > .982 : i > 3 && p2 < st.end(a2) + stop) break; }
      const L = path.length - 1, over = Math.abs(angles(path[L])[0]) < 62 && !path.some(v => { const [a2, p2] = angles(v); return p2 < 18 && Math.abs(a2) > 62; }), long = clamp(L / 14, .35, 1), trace = (N, push, extra, lean, wide) => Array.from({ length: N }, (_, i) => {
        const t = i / (N - 1), q = t * L, e = Math.min(L - 1, Math.floor(q)), v = path[e].clone().lerp(path[e + 1], q - e).normalize(), [a2, p2] = angles(v), f = st.full(a2, p2), off = press(a2, p2, f * k * (1 + (st.lumps || 0) * noise2(a2 * .055 + 3.3, p2 * .07 + 1.7)) * lerp(lift, 1, smooth(0, .26, t)) * (1 - .20 * smooth(.6, 1, t)) + flick * t ** 3 * long + extra * smooth(0, .3, t) + amp * .6 * Math.cos(t * turns * TAU + ph) * t), o = V3(...S(a2, p2, off)), side = V3().crossVectors(v, path[Math.min(L, e + 1)].clone().sub(path[e])).normalize();
        const [a3, p3] = angles(o.clone().normalize()); o.addScaledVector(side, amp * (.45 + .75 * t) * Math.sin(t * turns * TAU + ph) * smooth(0, .3, t) + push * (1 + lean * t * t));
        if (goggles) { const [a4, p4] = angles(o.clone().normalize()); o.room = makeRoom(round(a2 + round(a4 - a3)), p2 + p4 - p3, off, wide, over, st.strap); } return o;
      });
      const width = w * r.in(.78, 1.16); lock(trace(7, 0, 0, 0, width), width, .46, shade);
      for (let i = r() < st.wisps ? 2 : r() < st.wisps ? 1 : 0; i > 0; i--) lock(trace(6, width * r.in(-1, 1), r.in(.0010, .0036), r.in(-.8, .7), width * .5), width * r.in(.26, .42), .7, shade + r.in(-.12, .20), true);
    };
    const hid = (a, p) => H && p > H.edge(round(a)) + 13;
    for (const [p, a0, a1, n0, w, deep, shade] of st.rows || []) for (let i = 0, n = Math.round(n0 * thin); i < n; i++) { const a = lerp(a0, a1, (i + r.in(.1, .9)) / n), q = p + r.in(-6, 6); if (q > st.line(round(a)) - 1 && !hid(a, q)) grow(a, Math.min(q, 88), w, deep, .5 + shade + r.in(-.20, .20), p > 54 ? .8 : .3); }
    for (const [a0, a1, n, w, deep, shade] of st.edge || []) for (let i = 0; i < n; i++) { const a = lerp(a0, a1, (i + r.in(.1, .9)) / n); if (!hid(a, st.line(round(a)))) grow(a, st.line(round(a)) + r.in(-1.5, 5), w, deep, .5 + shade + r.in(-.18, .18), .05); }
    if (look.age?.beard) for (let i = 0; i < 330; i++) {
      const x = r.in(-1, 1), a = Math.sign(x) * Math.abs(x) ** .85 * BEARD.side, t = r() ** .8, p = -lerp(BEARD.top(a) + 5, 80, t), edge = lerp(1, .40, (Math.abs(a) / BEARD.side) ** 1.6) * lerp(.45, 1, smooth(0, .35, t));
      const root = V3(...S(a, p, -.0008)), n = V3(...S(a, p, .01)).sub(V3(...S(a, p, 0))).normalize(), d = V3(-root.x * 5, -1, .10 + r.in(-.15, .15)).addScaledVector(n, r.in(.15, .42)).normalize(), long = .0070 * edge * r.in(.75, 1.25); d.x += r.in(-.16, .16);
      lock(Array.from({ length: 4 }, (_, k) => { const t = k / 3; return root.clone().addScaledVector(d, long * t).addScaledVector(n, .0008 * Math.sin(t * Math.PI)).add(V3(0, 0, -long * .22 * t * t)); }), r.in(.0008, .0014) * lerp(.7, 1, edge), .8, .84 + r.in(-.22, .16), true, { spring: 0, out: n.clone().add(V3(0, .55, .35)).normalize(), root: .95 });
    }
    if (look.age?.full) {
      const { side, top, low } = FULL; M.add(SHAPE.outward(SHAPE.drape((a, t) => S(a, lerp(low(a), top(a), t), .0009 + .0050 * Math.sin(Math.PI * t) ** .6 * smooth(side, side - 14, Math.abs(a))), run(-side, side, 48), run(0, 1, 9))), O, () => tone(.16), { gloss: gloss * .4, skin: B.head });
      for (let i = 0, n = 760; i < n; i++) {
        const a = lerp(-side, side, (i + r()) / n), t = r() ** .9, p = lerp(top(a) + 1, low(a), t ** 1.35), root = V3(...S(a, p, .0004)), n1 = V3(...S(a, p, .01)).sub(V3(...S(a, p, 0))).normalize(), chin = smooth(48, 20, Math.abs(a)) * smooth(-46, -66, p), long = lerp(.0085, .0160, smooth(0, .35, t)) * (1 + chin * .75) * r.in(.8, 1.2) * smooth(side + 6, side - 20, Math.abs(a)), d = V3(-root.x * 1.6, -1, .20 + chin * .25).addScaledVector(n1, .55 + r.in(-.1, .2)).add(V3(r.in(-.35, .35), 0, r.in(-.2, .2))).normalize();
        lock(Array.from({ length: 4 }, (_, k) => { const u = k / 3; return root.clone().addScaledVector(d, long * u).addScaledVector(n1, .0045 * Math.sin(u * 2.6)); }), r.in(.0022, .0036), .8, .44 + r.in(-.26, .26), true, { spring: 0, root: .72 });
      }
    }
    if (look.age?.mustache) for (let i = 0; i < 190; i++) {
      const s = i % 2 ? 1 : -1, u = r() ** .9, x = .6 + u * 15.5, y = 20.6 + u * 1.6 + r() * 3.6, dx = 3.4 + u * 4.4 + r.in(-1, 1), dy = 5.6 - u * 1.4 + r.in(-1, 1), fat = .0034 + .0030 * (1 - u); lock(Array.from({ length: 5 }, (_, k) => { const t = k / 4; return V3(...S(s * (x + dx * t) * FACE.kx, -(y + dy * t), .0004 + fat * Math.sin(Math.min(1, t * 1.15) * Math.PI) + .0014 * t)); }), r.in(.0016, .0026), .8, look.age.mustache * .5 + r.in(-.24, .24), true, { spring: 0, root: .80 });
    }
    if (K) return gather();
    if (!st.crown || H) return null; const [ca, cp, n, w, deep, shade] = st.crown, c = way(ca, cp), e1 = V3(1, 0, 0).addScaledVector(c, -c.x).normalize(), e2 = V3().crossVectors(c, e1); for (let i = 0; i < n; i++) { const t = i * 2.4, d = (3 + 20 * Math.sqrt(i / n)) * rad, [a, p] = angles(c.clone().multiplyScalar(Math.cos(d)).addScaledVector(e1, Math.sin(d) * Math.cos(t)).addScaledVector(e2, Math.sin(d) * Math.sin(t))); grow(a, p, w * r.in(.8, 1.1), deep, .5 + shade + r.in(-.2, .2), .9); } return null;
    function gather() {
      const C = V3(...S(...h.knot, .0085)), e1 = V3(1, 0, 0), e2 = V3().crossVectors(K, e1).normalize(), spot = (f, x, y) => C.clone().addScaledVector(K, f).addScaledVector(e1, x).addScaledVector(e2, y);
      if (h.tail) {
        M.add(SHAPE.outward(SHAPE.drape((a, v) => { const q = .0128 + .0046 * Math.cos(v); return spot(.0105 + .0062 * Math.sin(v), Math.cos(a) * q, Math.sin(a) * q).toArray(); }, run(0, TAU, 22), run(0, TAU, 9), true), ...spot(.0105, 0, 0).toArray()), O, h.tie || '#2FA7A0', { gloss: .1, skin: B.head });
        const line = new THREE.CatmullRomCurve3([[.002, 0], [.020, 0], [.042, -.012], [.056, -.052], [.055, -.110], [.044, -.165], [.030, -.212]].map(([out, y]) => C.clone().addScaledVector(V3(0, .35, -.94), out).add(V3(0, y, 0)))), fat = t => t < .12 ? .0080 : lerp(.0080, .0265, smooth(.12, .45, t)) * lerp(1, .30, smooth(.55, 1, t));
        for (let i = 0; i < 84; i++) { const a = i * 2.39996, d = Math.sqrt((i + .5) / 84), long = r.in(.80, 1.02), ph = r.in(-.6, .6); lock(Array.from({ length: 9 }, (_, k) => { const t = k / 8 * long, o = line.getPoint(t), T = line.getTangent(t), s1 = V3(1, 0, 0), s2 = V3().crossVectors(T, s1).normalize(), f = fat(t) * d; return o.addScaledVector(s1, Math.cos(a) * f + .0040 * Math.sin(t * 7 + ph) * t).addScaledVector(s2, Math.sin(a) * f); }), r.in(.0044, .0072), .7, .5 + r.in(-.20, .24), i % 3 > 0, { hang: true, root: .74, out: V3(Math.cos(a) * d * 1.5, .30, -.35 - .9 * Math.sin(a) * d).normalize() }); }
        return C.clone().add(J.skull).sub(J.head);
      }
      const R = .0375, B0 = spot(.0125, 0, 0); M.add(SHAPE.ball(1, 18, 14), O.clone().multiply(new THREE.Matrix4().makeBasis(e1, e2, K).setPosition(B0)).multiply(new THREE.Matrix4().makeScale(R * .92, R * .92, R * .66)), () => tone(.30), { gloss: gloss * .5, skin: B.head });
      for (const [n2, w2, turns, from2, to2, sh] of [[17, .0118, 1.5, 104, 26, 0], [9, .0104, 1.2, 62, 6, .1]]) for (let i = 0; i < n2; i++) { const b = i / n2 * TAU + r.in(-.08, .08); lock(Array.from({ length: 11 }, (_, k) => { const t = k / 10, th = lerp(from2, to2, t) * rad, q = b + t * turns * 2.1, g = R * (1 + (sh ? .06 : 0)); return B0.clone().addScaledVector(K, Math.cos(th) * g * .74).addScaledVector(e1, Math.sin(th) * Math.cos(q) * g).addScaledVector(e2, Math.sin(th) * Math.sin(q) * g); }), w2 * r.in(.85, 1.1), .42, .5 + sh + r.in(-.20, .20), false, { spring: 0, root: .85, out: null }); }
      return null;
    }
  }
  function ear(M, look, S, O, s) {
    const e = S(s * 92, -4), k = look.face.ears ?? 1, m = O.clone().multiply(place(e[0] + s * .001, e[1], e[2] - .002, { ry: s * -(.30 + (look.face.earsOut ?? 0) * .35), rz: s * -.10, s: k })), pink = flush(look.skin, .20), deep = mixHex(look.skin, '#7A3222', .34), at = (g, x, y, z, o, c) => M.add(g, m.clone().multiply(place(s * x, y, z, o)), c, { gloss: .22, skin: B.head });
    at(SHAPE.ball(1, 16, 12), .0025, .000, -.004, { sx: .0052, sy: .0285, sz: .0165, rx: -.16 }, pink); at(SHAPE.ball(1, 12, 10), .0062, -.003, .000, { sx: .0038, sy: .0150, sz: .0092, rx: -.16 }, deep); at(SHAPE.ball(1, 12, 9), .0030, -.0245, .0015, { sx: .0052, sy: .0095, sz: .0078 }, pink);
    const rim = [[.0045, .006, .0105], [.0060, .019, .0108], [.0072, .0285, .0035], [.0080, .0290, -.0085], [.0082, .0190, -.0185], [.0076, .0040, -.0205], [.0062, -.0110, -.0160], [.0046, -.0220, -.0060]].map(([x, y, z]) => [s * x, y, z]);
    M.add(SHAPE.hose(rim, t => .0033 * (1 + .25 * Math.sin(t * Math.PI)), { rings: 18, sides: 7 }), m, look.skin, { gloss: .22, skin: B.head }); at(SHAPE.ball(1, 8, 6), .0052, -.004, .0105, { sx: .0038, sy: .0060, sz: .0036 }, look.skin); if (look.earring) M.add(SHAPE.ball(.0048, 12, 9), m.clone().multiply(place(s * .0082, -.0275, .0020)), look.earring, { gloss: .75, skin: B.head });
  }
  function glasses(M, S, O, color) {
    const G = { x: 15.2, y: -1.0, w: 10.6, h: 8.2 }, wire = (path, r, close) => { const c = new THREE.CatmullRomCurve3(path.map(p => V3(...p)), close, 'centripetal'); M.add(new THREE.TubeGeometry(c, path.length * 2, r, 5, close), O, color, { gloss: .75, skin: B.head }); }, at = (x, y, off) => S(x * FACE.kx, -y, off);
    for (const s of [-1, 1]) { wire(Array.from({ length: 20 }, (_, i) => { const t = i / 20 * TAU, c = Math.cos(t), e = Math.sin(t); return at(s * (G.x + Math.sign(c) * Math.abs(c) ** .72 * G.w), -G.y * -1 + Math.sign(e) * Math.abs(e) ** .74 * G.h, .0150 - .0012 * c); }), .00125, true); wire([at(s * 24, -2.4, .0155), at(s * 28.5, -3, .0165), S(s * 58, 4, .0150), S(s * 74, 4.4, .0085), S(s * 88, 5, .006)], .00115); }
    wire([at(-5, -2.2, .0165), at(-2.4, -3.8, .0175), at(2.4, -3.8, .0175), at(5, -2.2, .0165)], .00120);
  }
  function build(M, look, { goggles } = {}) {
    const S = skull(look), O = Bones.at(J.skull), tan = mixHex(look.skin, '#8A3B22', .10), neck = look.face.neck ?? 1, Msk = new Mold(true);
    const A = spread(38, 1.45).filter(a => Math.abs(a) < FACE.side - 1), cols = [-180, ...run(-172, -FACE.side, 16), ...A, ...run(FACE.side, 172, 16), 180], ps = [-90, -88, FACE.low, -78, -72, ...run(-66, 20, 43), 24, 29, 34, 40, FACE.high, ...run(50, 90, 10)], n = ps.length;
    const all = SHAPE.outward(SHAPE.drape((a, p) => S(a, p), cols, ps, true), 0, 0, 0), front = i => { const c = Math.floor(i / n), q = i % n; return Math.abs(cols[c]) <= FACE.side + .01 && ps[q] >= FACE.low && ps[q] <= FACE.high; };
    const cut = want => {
      const g = new THREE.BufferGeometry(), I = [], P = [], N = [], U = [], known = new Map(), src = all.index.array, ap = all.attributes.position, an = all.attributes.normal;
      for (let i = 0; i < src.length; i += 3) { if ((front(src[i]) && front(src[i + 1]) && front(src[i + 2])) !== want) continue; for (let k = 0; k < 3; k++) { const v = src[i + k]; if (!known.has(v)) { known.set(v, known.size); P.push(ap.getX(v), ap.getY(v), ap.getZ(v)); N.push(an.getX(v), an.getY(v), an.getZ(v)); U.push((cols[Math.floor(v / n)] + FACE.side) / (FACE.side * 2), (ps[v % n] - FACE.low) / (FACE.high - FACE.low)); } I.push(known.get(v)); } }
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
    };
    M.add(cut(false), O, look.skin, { gloss: .22, skin: B.head }); const faceG = cut(true); Msk.add(faceG, O, '#ffffff', { skin: B.head }); const face = Msk.geometry(); face.setAttribute('uv', faceG.attributes.uv);
    for (const s of [-1, 1]) ear(M, look, S, O, s);
    M.add(SHAPE.hose([[0, 1.40, -.030], [0, 1.47, -.022], [0, 1.575, -.006]], t => .0635 * lerp(Math.min(neck, 1), neck, smooth(.12, .55, t)) * (1 + .08 * smooth(.4, 0, t)) - .003 * Math.sin(t * Math.PI), { rings: 9, sides: 24 }), null, () => mixHex(look.skin, tan, .8), { gloss: .2, skin: Bones.SKIN.neck, dim: (x, y) => lerp(.70, 1, smooth(1.535, 1.46, y)) });
    const tail = hair(M, look, S, O, goggles); if (look.hat) hat(M, look, S, O); if (look.glasses) glasses(M, S, O, look.glasses);
    return { face, S, O, tail, ...(goggles ? wear(look, S, O, goggles) : {}) };
  }
  function wear(look, S, O, { paint, trim }) {
    const G = new Mold(true), Lens = new Mold(true), up = (HAIR[look.hair.style] || HAIR.shaggy).strap, gb = { skin: B.goggles, gloss: .3 }, hi = .027, edge = u => { const t = u * TAU, x = Math.cos(t), y = Math.sin(t); return [Math.sign(x) * Math.abs(x) ** .55 * 52, 4 + Math.sign(y) * Math.abs(y) ** .7 * 16 - 5 * bump(Math.cos(t) * 52, y * 10, 0, -10, 13, 8) * -1.4]; };
    G.add(SHAPE.outward(SHAPE.drape((u, v) => { const [a, p] = edge(u); return S(a * (1 + .055 * Math.sin(v)), 4 + (p - 4) * (1 + .16 * Math.sin(v)), hi - .006 + .0075 * Math.cos(v)); }, run(0, 1, 64), run(0, TAU, 9))), O, '#1F2226', gb);
    G.add(SHAPE.outward(SHAPE.drape((u, v) => { const [a, p] = edge(u); return S(a * (1 - v * .03), 4 + (p - 4) * (1 - v * .08), lerp(.003, hi - .008, 1 - v)); }, run(0, 1, 64), [0, .5, 1])), O, '#2B2F35', gb);
    G.add(SHAPE.outward(SHAPE.drape((a, v) => { const q = Math.abs(a - 180) / 128, lift = up * smooth(1, .78, q); return S(a, 4 + v * 7.5 + 3 * (1 - q), .012 + lift + .003 * (1 - v * v)); }, run(50, 310, 56), [-1, -.8, 0, .8, 1])), O, (x, y) => Math.abs(y - J.skull.y - .010) < .0065 ? trim : paint, { skin: B.goggles });
    Lens.add(SHAPE.outward(SHAPE.drape((u, v) => { const [a, p] = edge(u); return S(a * v, 4 + (p - 4) * v, hi - .002 + .004 * (1 - v)); }, run(0, 1, 48), [.02, .4, .75, .98])), O, '#ffffff', { skin: B.goggles });
    return { goggles: G.geometry(), lens: Lens.geometry(), up };
  }
  return { skull, paintFace, build, flush, FACE, HAIR, HATS, MOODS };
})();
