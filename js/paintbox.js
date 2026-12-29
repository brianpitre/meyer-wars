const Paintbox = (() => {
  const S = 512;
  const LAYER = { stone: 0, rock: 1, bark: 2, wood: 3, litter: 4, moss: 5, mud: 6, metal: 7, cloth: 8, thatch: 9, path: 10, plain: 11 };
  const LAYERS = 12, MEAN = [];
  function cloud(cells, oct, seed) {
    const out = new Float32Array(S * S), r = seeded(seed);
    let amp = .5, sum = 0;
    for (let o = 0, p = cells; o < oct && p <= S; o++, p *= 2, amp *= .5) {
      const g = Float32Array.from({ length: p * p }, r), i0 = new Int16Array(S), i1 = new Int16Array(S), f = new Float32Array(S);
      for (let x = 0; x < S; x++) { const q = x / S * p, i = Math.floor(q), t = q - i; i0[x] = i; i1[x] = (i + 1) % p; f[x] = t * t * (3 - 2 * t); }
      for (let y = 0, k = 0; y < S; y++) {
        const a = i0[y] * p, b = i1[y] * p, v = f[y];
        for (let x = 0; x < S; x++, k++) { const c = i0[x], d = i1[x], u = f[x], m = g[a + c] + (g[a + d] - g[a + c]) * u, n = g[b + c] + (g[b + d] - g[b + c]) * u; out[k] += amp * (m + (n - m) * v); }
      }
      sum += amp;
    }
    for (let i = 0; i < out.length; i++) out[i] /= sum;
    return out;
  }
  function stack(LAYERS, MEAN, draw) {
    const data = new Uint8Array(S * S * 4 * LAYERS), M = S - 1;
    const A = cloud(4, 6, 11), B = cloud(8, 6, 23), C = cloud(32, 4, 37), D = cloud(3, 5, 51);
    const at = (T, x, y) => T[((y & M) << 9) | (x & M)];
    const ridge = v => 1 - Math.abs(v * 2 - 1);
    const put = (layer, fn) => {
      let k = layer * S * S * 4;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const [r, g, b, h] = fn(x, y); data[k++] = clamp(r, 0, 255); data[k++] = clamp(g, 0, 255); data[k++] = clamp(b, 0, 255); data[k++] = clamp(h, 0, 1) * 255; }
    };
    const marks = (layer, base, draw, lift = 1) => {
      const c = sheet(S, S, x => {
        x.fillStyle = base; x.fillRect(0, 0, S, S);
        const wrap = (px, py, reach, fn) => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { const X = px + ox, Y = py + oy; if (X > -reach && X < S + reach && Y > -reach && Y < S + reach) { x.save(); x.translate(X, Y); fn(x); x.restore(); } } };
        draw(x, wrap);
      });
      const d = c.getContext('2d').getImageData(0, 0, S, S).data; let k = layer * S * S * 4;
      for (let i = 0; i < d.length; i += 4) { data[k++] = d[i]; data[k++] = d[i + 1]; data[k++] = d[i + 2]; data[k++] = clamp((d[i] * .4 + d[i + 1] * .5 + d[i + 2] * .1) * 1.25 * lift, 0, 255); }
    };
    draw({ put, marks, at, ridge, A, B, C, D, S });
    for (let l = 0; l < LAYERS; l++) { const m = [0, 0, 0]; let n = 0; for (let i = l * S * S * 4, e = i + S * S * 4; i < e; i += 52, n++) for (let k = 0; k < 3; k++) { const c = data[i + k] / 255; m[k] += c * (c * (c * .305306011 + .682171111) + .012522878); } MEAN[l] = m.map(v => v / n); }
    const t = new THREE.DataArrayTexture(data, S, S, LAYERS);
    t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
    return t;
  }
  const fallen = (x, len, wide, color, curl) => {
    x.fillStyle = 'rgba(12,8,3,.42)'; x.beginPath(); x.ellipse(3, 4, len * .52, wide * .55, 0, 0, TAU); x.fill();
    const g = x.createLinearGradient(0, -wide / 2, 0, wide / 2); g.addColorStop(0, shadeHex(color, .24)); g.addColorStop(.5, color); g.addColorStop(.52, shadeHex(color, -.22)); g.addColorStop(1, shadeHex(color, -.05));
    x.fillStyle = g; x.beginPath(); x.moveTo(-len / 2, 0); x.quadraticCurveTo(-len * .1, -wide * (.9 + curl), len / 2, 0); x.quadraticCurveTo(-len * .1, wide * (.9 - curl), -len / 2, 0); x.fill();
    x.strokeStyle = shadeHex(color, .3); x.lineWidth = 1; x.beginPath(); x.moveTo(-len / 2, 0); x.lineTo(len / 2, 0); x.stroke();
  };
  const surfaces = () => stack(LAYERS, MEAN, ({ put, marks, at, ridge, A, B, C, D }) => {
    put(LAYER.stone, (x, y) => {
      const n = at(A, x, y), f = at(C, x * 2, y * 2), pit = smooth(.63, .72, at(C, x + 90, y + 31)), crack = smooth(.965, .995, ridge(at(B, x + 40, y))) * smooth(.45, .6, at(D, x, y + 200)), stain = at(D, x * 3, (y >> 2) + 77);
      const v = 150 + (n - .5) * 95 + (f - .5) * 38 - pit * 15 - crack * 74 - smooth(.5, .75, stain) * 22;
      return [v * 1.02, v, v * .93, .62 + (n - .5) * .35 + (f - .5) * .22 - pit * .16 - crack * .6];
    });
    put(LAYER.rock, (x, y) => {
      const warp = (at(A, x, y) - .5) * 130, seam = ridge(at(B, x, y * 2 + warp)), n = at(A, x + 100, y * 2 + warp), f = at(C, x, y), crack = smooth(.95, .995, ridge(at(A, x * 1 + 240, y + 33)));
      const v = 132 + (n - .5) * 150 + (f - .5) * 48 - smooth(.86, .99, seam) * 46 - crack * 70;
      return [v * 1.03, v, v * .94, .55 + (n - .5) * .7 + (f - .5) * .2 - crack * .55 - smooth(.86, .99, seam) * .25];
    });
    put(LAYER.bark, (x, y) => {
      const w = (at(A, x, y) - .5) * 46, a = ridge(at(B, x * 3 + w, (y >> 1))), b = ridge(at(B, x * 5 + 60 + w, (y >> 1) + 90)), f = at(C, x * 2, y), n = at(D, x, y);
      const groove = smooth(.72, .98, a) * .8 + smooth(.8, .99, b) * .45, v = 158 + (n - .5) * 60 + (f - .5) * 50 - groove * 105;
      return [v * 1.05, v * .98, v * .87, .8 - groove * .75 + (f - .5) * .25];
    });
    put(LAYER.metal, (x, y) => {
      const n = at(D, x, y), scratch = smooth(.975, 1, ridge(at(B, x, y * 7))) * smooth(.5, .7, at(D, x + 70, y + 9)), wear = smooth(.62, .74, at(A, x + 33, y + 71)) * smooth(.4, .7, at(C, x, y));
      const px = x % 256, py = y % 170, line = (px < 3 || py < 3) ? 1 : 0;
      const rv = Math.min(Math.hypot(px % 32 - 16, py - 11), Math.hypot(px - 11, py % 28 - 14)), rivet = rv < 3.4 ? 1 : 0;
      const v = 188 + (n - .5) * 44 - line * 78 + rivet * 22 - wear * 60 + scratch * 30;
      return [v, v * (1 - wear * .06), v * (1 - wear * .16), .6 - line * .5 + rivet * .35 - wear * .15];
    });
    put(LAYER.cloth, (x, y) => { const w = ((x >> 1) + (y >> 1)) & 1 ? 9 : -9, n = at(D, x, y), f = at(C, x, y), v = 182 + w + (n - .5) * 60 + (f - .5) * 26; return [v, v, v * .97, .5 + w / 50 + (n - .5) * .5]; });
    put(LAYER.mud, (x, y) => { const n = at(A, x, y), f = at(C, x, y), peb = smooth(.70, .76, at(C, x + 111, y + 57)), v = 96 + (n - .5) * 70 + (f - .5) * 26 + peb * 52; return [v * 1.12, v * .93, v * .66 + peb * 16, .4 + (n - .5) * .5 + peb * .5]; });
    put(LAYER.plain, (x, y) => { const f = at(C, x, y), n = at(D, x, y), v = 186 + (f - .5) * 10 + (n - .5) * 14; return [v, v, v, .5]; });
    marks(LAYER.litter, '#3A2B18', (x, wrap) => {
      const r = seeded(5), dry = ['#7A5631', '#8D6A3B', '#6A4526', '#9A7A45', '#5B3E22', '#7D6B36', '#A5803F', '#66592C', '#4C3A20'];
      for (let i = 0; i < 260; i++) wrap(r() * S, r() * S, 60, c => { c.rotate(r.in(0, 0)); c.fillStyle = `rgba(${r() < .5 ? '20,14,7' : '92,66,36'},.25)`; c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fill(); });
      for (let i = 0; i < 620; i++) { const a = r() * TAU, l = r.in(18, 48), w = l * r.in(.28, .5), c = r() < .1 ? '#62742F' : r.pick(dry), k = r.in(-.35, .35); wrap(r() * S, r() * S, 40, x2 => { x2.rotate(a); fallen(x2, l, w, c, k); }); }
      for (let i = 0; i < 46; i++) { const a = r() * TAU, l = r.in(24, 80), b = r.in(-14, 14); wrap(r() * S, r() * S, 60, x2 => { x2.rotate(a); x2.lineCap = 'round'; x2.strokeStyle = 'rgba(15,10,5,.5)'; x2.lineWidth = 4.4; x2.beginPath(); x2.moveTo(-l / 2, 3); x2.quadraticCurveTo(0, b + 3, l / 2, 3); x2.stroke(); x2.strokeStyle = '#8A6B47'; x2.lineWidth = 2.6; x2.beginPath(); x2.moveTo(-l / 2, 0); x2.quadraticCurveTo(0, b, l / 2, 0); x2.stroke(); }); }
    });
    marks(LAYER.moss, '#33491A', (x, wrap) => {
      const r = seeded(8), g = ['#4E6B22', '#5E7F2A', '#74983A', '#3F5A1C', '#86A846', '#557327', '#6A8C31'];
      for (let i = 0; i < 5200; i++) { const a = r.in(-.7, .7), l = r.in(7, 20), c = r.pick(g), w = r.in(1.4, 3); wrap(r() * S, r() * S, 24, x2 => { x2.rotate(a); x2.strokeStyle = 'rgba(14,24,6,.35)'; x2.lineWidth = w + 1; x2.beginPath(); x2.moveTo(1.5, 1.5); x2.lineTo(1.5, -l + 1.5); x2.stroke(); x2.strokeStyle = c; x2.lineWidth = w; x2.beginPath(); x2.moveTo(0, 0); x2.quadraticCurveTo(a * 6, -l * .6, a * 9, -l); x2.stroke(); }); }
      for (let i = 0; i < 90; i++) { const s = r.in(4, 8), c = r.pick(['#8FB44C', '#A2C25A']); wrap(r() * S, r() * S, 20, x2 => { x2.fillStyle = c; for (let k = 0; k < 3; k++) { x2.rotate(TAU / 3); x2.beginPath(); x2.ellipse(0, -s * .8, s * .55, s * .8, 0, 0, TAU); x2.fill(); } }); }
    }, .9);
    marks(LAYER.path, '#7B5F3D', (x, wrap) => {
      const r = seeded(13);
      for (let i = 0; i < 900; i++) { const s = r.in(6, 34), c = r.pick(['112,86,54', '140,110,72', '94,71,43', '150,122,84', '104,82,56']); wrap(r() * S, r() * S, 40, x2 => { x2.fillStyle = `rgba(${c},.22)`; x2.beginPath(); x2.ellipse(0, 0, s, s * .6, r() * 3, 0, TAU); x2.fill(); }); }
      for (let i = 0; i < 300; i++) { const s = r.in(1.6, 5.8), c = r.pick(['#8A7252', '#7E6845', '#94805E', '#6A573B', '#857355']), a = r() * 3; wrap(r() * S, r() * S, 14, x2 => { x2.rotate(a); x2.fillStyle = 'rgba(38,26,13,.5)'; x2.beginPath(); x2.ellipse(1, 1.8, s * 1.1, s * .85, 0, 0, TAU); x2.fill(); x2.fillStyle = c; x2.beginPath(); x2.ellipse(0, 0, s, s * .72, 0, 0, TAU); x2.fill(); }); }
      for (let i = 0; i < 46; i++) { const a = r() * TAU, l = r.in(14, 30), k = r.in(-.3, .3), c = r.pick(['#7A5631', '#8D6A3B', '#62742F', '#9A7A45']); wrap(r() * S, r() * S, 30, x2 => { x2.rotate(a); fallen(x2, l, l * .4, c, k); }); }
    });
    marks(LAYER.wood, '#B49873', (x, wrap) => {
      const r = seeded(21);
      for (let i = 0; i < 760; i++) { const y = r() * S, l = r.in(60, 330), w = r.in(.6, 2.6), b = r.in(-5, 5), c = r() < .62 ? `rgba(84,58,32,${r.in(.12, .42)})` : `rgba(226,200,160,${r.in(.10, .3)})`; wrap(r() * S, y, 340, x2 => { x2.strokeStyle = c; x2.lineWidth = w; x2.beginPath(); x2.moveTo(-l / 2, 0); x2.quadraticCurveTo(0, b, l / 2, r.in(0, 0)); x2.stroke(); }); }
      for (let i = 0; i < 7; i++) wrap(r() * S, r() * S, 60, x2 => { for (let k = 6; k > 0; k--) { x2.strokeStyle = `rgba(74,48,24,${.55 - k * .06})`; x2.lineWidth = 2; x2.beginPath(); x2.ellipse(0, 0, k * 5.6, k * 2.6, 0, 0, TAU); x2.stroke(); } x2.fillStyle = 'rgba(58,36,17,.8)'; x2.beginPath(); x2.ellipse(0, 0, 7, 4, 0, 0, TAU); x2.fill(); });
    });
    marks(LAYER.thatch, '#6B5128', (x, wrap) => {
      const r = seeded(34), g = ['#A98A4C', '#C2A35F', '#8E7139', '#D3B774', '#79602F', '#B6954F'];
      for (let i = 0; i < 2600; i++) { const l = r.in(50, 140), a = r.in(-.10, .10), c = r.pick(g), w = r.in(1.6, 3.8); wrap(r() * S, r() * S, 150, x2 => { x2.rotate(a); x2.strokeStyle = 'rgba(38,26,9,.42)'; x2.lineWidth = w + 1; x2.beginPath(); x2.moveTo(1.6, 0); x2.lineTo(1.6, l); x2.stroke(); x2.strokeStyle = c; x2.lineWidth = w; x2.beginPath(); x2.moveTo(0, 0); x2.lineTo(0, l); x2.stroke(); }); }
    });
  });
  const LEAF = {
    palm: [0, 0, 448, 1024], fern: [448, 0, 384, 1024], banana: [832, 0, 384, 1024], vine: [1216, 0, 224, 1024], stem: [1440, 0, 32, 1024], taro: [1472, 0, 576, 576],
    helico: [1472, 576, 288, 448], bloom: [1760, 576, 288, 448],
    crownA: [0, 1024, 512, 512], crownB: [512, 1024, 512, 512], shrub: [1024, 1024, 512, 512], monstera: [1536, 1024, 512, 512],
    grass: [0, 1536, 512, 512], bamboo: [512, 1536, 512, 512], fringe: [1024, 1536, 512, 256], clover: [1024, 1792, 512, 256], far: [1536, 1536, 512, 512],
  };
  const LEAFSIZE = 2048;
  function brushes(r) {
    const tone = (lo, hi, v = r()) => mixHex(lo, hi, clamp(v));
    const blade = (x, len, wide, a, b, { fat = .42, rib = true, veins = 0, fold = .16, gloss = 0 } = {}) => {
      const half = s => { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(s * wide * .62, -len * (fat - .28), s * wide * .62, -len * (fat + .22), 0, -len); x.closePath(); };
      for (const s of [-1, 1]) {
        half(s);
        const g = x.createLinearGradient(0, 0, s * wide * .5, -len * .2); const c = s > 0 ? shadeHex(a, fold) : shadeHex(a, -fold);
        g.addColorStop(0, c); g.addColorStop(1, s > 0 ? shadeHex(b, fold * .6) : shadeHex(b, -fold)); x.fillStyle = g; x.fill();
      }
      if (veins) { x.strokeStyle = shadeHex(b, .20); x.globalAlpha = .5; x.lineWidth = Math.max(.7, wide * .012); for (let i = 1; i < veins; i++) { const t = i / veins, y = -len * t, w = wide * .47 * Math.sin(Math.PI * Math.pow(t, .75)) * .95; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, y); x.quadraticCurveTo(s * w * .5, y - len * .03, s * w, y - len * .09); x.stroke(); } } x.globalAlpha = 1; }
      if (rib) { x.strokeStyle = shadeHex(b, .34); x.lineWidth = Math.max(.8, wide * .035); x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -len * .94); x.stroke(); }
      if (gloss) { x.fillStyle = `rgba(236,255,214,${gloss})`; x.beginPath(); x.ellipse(wide * .2, -len * .52, wide * .08, len * .24, .1, 0, TAU); x.fill(); }
    };
    const crown = (x, w, h, lo, hi, n, big, shape) => {
      x.translate(0, -h / 2); x.strokeStyle = '#3B3018'; x.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const a = r() * TAU, l = w * r.in(.25, .42); x.lineWidth = r.in(2, 5); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(Math.cos(a + .4) * l * .5, Math.sin(a + .4) * l * .5, Math.cos(a) * l, Math.sin(a) * l); x.stroke(); }
      for (let i = 0; i < n; i++) { const f = i / n, a = r() * TAU, d = w * .47 * Math.sqrt(r()) * (1 - f * .12), l = big * r.in(.75, 1.25), px = Math.cos(a) * d * .90, py = Math.sin(a) * d * .90; const q = a + Math.PI / 2 + r.in(-1, 1); if (Math.max(Math.abs(px + Math.sin(q) * l), Math.abs(py - Math.cos(q) * l), Math.abs(px), Math.abs(py)) > w * .485) continue; x.save(); x.translate(px, py); x.rotate(q); const v = f * .75 + r() * .3; blade(x, l, l * shape, tone(lo, hi, v), tone(shadeHex(lo, .1), shadeHex(hi, .16), v), { veins: l > 60 ? 5 : 0, fold: .13, gloss: f > .6 && r() < .4 ? .18 : 0 }); x.restore(); }
    };
    return { tone, blade, crown };
  }
  function cutOuts(size, LEAF, draw, base = '#4A6F26') {
    const f = size / LEAFSIZE;
    const art = sheet(size, size, x => { x.scale(f, f); for (const [name, [px, py, w, h]] of Object.entries(LEAF)) { x.save(); x.beginPath(); x.rect(px + 3, py + 3, w - 6, h - 6); x.clip(); x.translate(px + w / 2, py + h - 5); draw[name](x, w, h - 10); x.restore(); } });
    const spread = sheet(size, size, x => {
      x.fillStyle = base; x.fillRect(0, 0, size, size);
      for (const k of [64, 32, 16, 8, 4, 2]) { const m = size / k, c = sheet(m, m, y => { y.imageSmoothingQuality = 'high'; y.drawImage(art, 0, 0, m, m); }); for (let i = 0; i < 3; i++) x.drawImage(c, 0, 0, size, size); }
      x.drawImage(art, 0, 0);
    });
    const a = art.getContext('2d').getImageData(0, 0, size, size).data, c = spread.getContext('2d').getImageData(0, 0, size, size).data, out = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++) { let i = y * size * 4, o = (size - 1 - y) * size * 4; for (let x = 0; x < size; x++, i += 4, o += 4) { out[o] = c[i]; out[o + 1] = c[i + 1]; out[o + 2] = c[i + 2]; out[o + 3] = a[i + 3]; } }
    const t = new THREE.DataTexture(out, size, size, THREE.RGBAFormat);
    t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    return t;
  }
  function leaves(size) {
    const r = seeded(77), { tone, blade, crown } = brushes(r);
    const draw = {
      palm(x, w, h) {
        const N = 40;
        for (let pass = 0; pass < 2; pass++) for (let i = 0; i < N; i++) {
          const t = i / (N - 1), y = -h * (.05 + t * .87), len = w * .62 * Math.pow(Math.sin(Math.PI * (t * .86 + .12)), .7) * r.in(.92, 1.06), ang = lerp(1.28, .32, Math.pow(t, .9)) + r.in(-.05, .05);
          for (const s of [-1, 1]) { x.save(); x.translate(0, y + (pass ? 6 : 0)); x.rotate(s * ang); const v = r() * .6 + (pass ? .4 : 0); blade(x, len, 17 + 7 * Math.sin(Math.PI * t), tone('#2E5418', '#56822B', v), tone('#4A7524', '#8DB345', v), { fat: .36, fold: .12 }); x.restore(); }
        }
        x.strokeStyle = '#A3A650'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -h * .5); x.stroke(); x.lineWidth = 5; x.beginPath(); x.moveTo(0, -h * .5); x.lineTo(0, -h * .93); x.stroke();
      },
      fern(x, w, h) {
        const N = 27;
        for (let i = 0; i < N; i++) {
          const t = i / (N - 1), y = -h * (.05 + t * .90), len = w * .5 * Math.pow(Math.sin(Math.PI * (t * .80 + .17)), .85), ang = lerp(1.42, .95, t);
          for (const s of [-1, 1]) {
            x.save(); x.translate(0, y); x.rotate(s * ang); const v = r();
            const M = Math.max(4, Math.round(len / 9)); x.strokeStyle = '#7E9A3E'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -len); x.stroke();
            for (let k = 0; k < M; k++) { const q = k / M, l = (h / N) * .62 * (1 - q * .82); for (const z of [-1, 1]) { x.save(); x.translate(0, -len * (q + .03)); x.rotate(z * 1.12); x.fillStyle = tone('#386018', '#86B243', v * .5 + q * .5 + (z * s > 0 ? .12 : -.10)); x.beginPath(); x.ellipse(0, -l * .5, len / M * .56, l * .6, 0, 0, TAU); x.fill(); x.restore(); } }
            x.restore();
          }
        }
        x.strokeStyle = '#7A7A35'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -h * .55); x.stroke(); x.lineWidth = 3.4; x.beginPath(); x.moveTo(0, -h * .5); x.lineTo(0, -h * .95); x.stroke();
      },
      banana(x, w, h) {
        const W = w * .46, L = h * .95, out = t => W * Math.pow(Math.sin(Math.PI * Math.pow(clamp(t * .985 + .012), .72)), .62);
        const edge = new Path2D(); edge.moveTo(0, 0); for (let i = 0; i <= 60; i++) edge.lineTo(out(i / 60), -L * i / 60); for (let i = 60; i >= 0; i--) edge.lineTo(-out(i / 60), -L * i / 60); edge.closePath(); x.lineJoin = 'round';
        const g = x.createLinearGradient(-W, 0, W, 0); g.addColorStop(0, '#4E7F24'); g.addColorStop(.44, '#5F9430'); g.addColorStop(.5, '#3F6C1C'); g.addColorStop(.56, '#74A93C'); g.addColorStop(1, '#8CBC4B'); x.fillStyle = g; x.fill(edge);
        x.save(); x.clip(edge);
        for (let i = 0; i < 150; i++) { const y = -L * i / 150; for (const s of [-1, 1]) { x.strokeStyle = r() < .5 ? `rgba(38,70,14,${r.in(.10, .30)})` : `rgba(190,222,120,${r.in(.08, .26)})`; x.lineWidth = r.in(1, 3); x.beginPath(); x.moveTo(0, y); x.quadraticCurveTo(s * W * .6, y - 10, s * W * 1.1, y - 34); x.stroke(); } }
        x.restore();
        x.strokeStyle = 'rgba(134,110,44,.8)'; x.lineWidth = 3; x.stroke(edge);
        x.globalCompositeOperation = 'destination-out';
        for (let i = 0; i < 17; i++) { const t = r.in(.14, .92), s = i % 2 ? 1 : -1, y = -L * t, d = r.in(.35, .92), W2 = out(t); x.beginPath(); x.moveTo(s * W2 * (1 - d), y + 6); x.lineTo(s * W * 1.2, y - 52 - r() * 10); x.lineTo(s * W * 1.2, y - 26 + r() * 12); x.closePath(); x.fill(); }
        x.globalCompositeOperation = 'source-over';
        x.strokeStyle = '#C3D27C'; x.lineWidth = 11; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -L * .6); x.stroke(); x.lineWidth = 6; x.beginPath(); x.moveTo(0, -L * .6); x.lineTo(0, -L * .97); x.stroke();
      },
      vine(x, w, h) {
        x.strokeStyle = '#5B5A2B'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); for (let i = 1; i <= 40; i++) x.lineTo(Math.sin(i * .55) * 12, -h * .97 * i / 40); x.stroke();
        for (let i = 0; i < 36; i++) { const t = (i + .5) / 36, s = i % 2 ? 1 : -1; x.save(); x.translate(Math.sin(t * 22) * 12, -h * .96 * t); x.rotate(s * r.in(1.6, 2.5)); const v = r(), l = r.in(54, 84) * (1 - t * .25); blade(x, l, l * .82, tone('#305A1A', '#5C8C2E', v), tone('#497A24', '#91BA49', v), { fat: .30, veins: 5 }); x.restore(); }
      },
      stem(x, w, h) { const g = x.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, '#4C6A24'); g.addColorStop(.45, '#8DAE4C'); g.addColorStop(1, '#56782A'); x.fillStyle = g; x.fillRect(-w / 2, -h - 9, w, h + 18); },
      taro(x, w, h) {
        const L = h * .72, W = w * .47;
        const shape = () => { x.beginPath(); x.moveTo(0, -h * .20); x.bezierCurveTo(W * .25, -h * .02, W * .92, -h * .01, W * .96, -h * .30); x.bezierCurveTo(W, -h * .58, W * .42, -h * .82, 0, -h * .985); x.bezierCurveTo(-W * .42, -h * .82, -W, -h * .58, -W * .96, -h * .30); x.bezierCurveTo(-W * .92, -h * .01, -W * .25, -h * .02, 0, -h * .20); x.closePath(); };
        shape(); const g = x.createLinearGradient(-W, 0, W, 0); g.addColorStop(0, '#3A6B1F'); g.addColorStop(.48, '#4F8429'); g.addColorStop(.5, '#345F1A'); g.addColorStop(.53, '#669F36'); g.addColorStop(1, '#7FB445'); x.fillStyle = g; x.fill();
        x.save(); x.clip(); x.lineCap = 'round';
        for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = lerp(2.55, .32, i / 7), l = lerp(W * .86, L * .72, i / 7), y = -h * .20 - (i > 3 ? (i - 3) * h * .115 : 0); x.save(); x.translate(0, y); x.rotate(s * (i > 3 ? 1.05 - i * .06 : a)); x.strokeStyle = 'rgba(28,60,12,.35)'; x.lineWidth = 9; x.beginPath(); x.moveTo(3, 0); x.quadraticCurveTo(-s * 14, -l * .5, 3, -l); x.stroke(); x.strokeStyle = 'rgba(196,224,132,.75)'; x.lineWidth = 3.4; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(-s * 14, -l * .5, 0, -l); x.stroke(); x.restore(); }
        x.fillStyle = 'rgba(232,255,206,.13)'; x.beginPath(); x.ellipse(W * .48, -h * .46, W * .2, h * .22, .25, 0, TAU); x.fill(); x.restore();
        x.strokeStyle = '#C9DD8C'; x.lineWidth = 8; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -h * .6); x.stroke(); x.lineWidth = 4; x.beginPath(); x.moveTo(0, -h * .58); x.lineTo(0, -h * .96); x.stroke();
      },
      monstera(x, w, h) {
        const W = w * .47;
        x.beginPath(); x.moveTo(0, -h * .16); x.bezierCurveTo(W * .3, 0, W, 0, W, -h * .36); x.bezierCurveTo(W, -h * .68, W * .45, -h * .86, 0, -h * .985); x.bezierCurveTo(-W * .45, -h * .86, -W, -h * .68, -W, -h * .36); x.bezierCurveTo(-W, 0, -W * .3, 0, 0, -h * .16); x.closePath();
        const g = x.createLinearGradient(-W, 0, W, 0); g.addColorStop(0, '#2C5A1B'); g.addColorStop(.49, '#3D7324'); g.addColorStop(.51, '#29531A'); g.addColorStop(.54, '#4F8A2D'); g.addColorStop(1, '#68A63B'); x.fillStyle = g; x.fill();
        x.save(); x.clip(); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const y = -h * (.16 + i * .105); x.strokeStyle = 'rgba(188,220,130,.65)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, y); x.quadraticCurveTo(s * W * .5, y - 8, s * W, y - 34 - i * 8 + (i < 2 ? 60 : 0)); x.stroke(); } x.restore();
        x.globalCompositeOperation = 'destination-out';
        for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const y = -h * (.215 + i * .105), up = 22 + i * 8 - (i < 1 ? 50 : 0); x.lineWidth = 21 - i * 1.6; x.lineCap = 'round'; x.strokeStyle = '#000'; x.beginPath(); x.moveTo(s * W * .44, y - up * .3); x.quadraticCurveTo(s * W * .8, y - up * .8, s * W * 1.15, y - up * 1.25); x.stroke(); x.beginPath(); x.ellipse(s * W * .22, y - 2, 12, 5.5, -s * .3, 0, TAU); x.fill(); }
        x.globalCompositeOperation = 'source-over'; x.strokeStyle = '#BFD884'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -h * .62); x.stroke(); x.lineWidth = 3.5; x.beginPath(); x.moveTo(0, -h * .6); x.lineTo(0, -h * .95); x.stroke();
      },
      crownA(x, w, h) { crown(x, w, h, '#1F3F12', '#5E8B2E', 230, 62, .50); },
      crownB(x, w, h) { crown(x, w, h, '#274A14', '#7BA339', 150, 84, .42); },
      far(x, w, h) { crown(x, w, h, '#24441A', '#517A30', 420, 40, .56); },
      shrub(x, w, h) {
        for (let i = 0; i < 64; i++) { const f = i / 64, a = r.in(-1.45, 1.45) * (1 - f * .25), l = h * r.in(.28, .46) * (1 - f * .25), d = h * r.in(.05, .5) * (1 - f * .3); if (Math.abs(Math.sin(a)) * (d + l) > w * .46) continue; x.save(); x.rotate(a); x.translate(0, -d); x.rotate(r.in(-.4, .4)); const v = f * .7 + r() * .35; blade(x, l, l * .50, tone('#214816', '#4C8029', v), tone('#33641D', '#86B647', v), { veins: 8, gloss: r() < .4 ? .16 : 0 }); x.restore(); }
      },
      grass(x, w, h) {
        for (let i = 0; i < 64; i++) { const f = i / 64, px = r.in(-.16, .16) * w, lean = r.in(-.5, .5) + px / w * 1.2, l = h * r.in(.5, .97) * (1 - Math.abs(lean) * .25), wd = r.in(7, 14), v = f * .6 + r() * .4, ex = px + lean * w * .62, c = tone('#3D5F1B', '#9DB94C', v); if (Math.abs(ex) > w * .48) continue; const g = x.createLinearGradient(0, 0, 0, -l); g.addColorStop(0, shadeHex(c, -.45)); g.addColorStop(.5, c); g.addColorStop(1, shadeHex(c, .22)); x.fillStyle = g; x.beginPath(); x.moveTo(px - wd / 2, 0); x.quadraticCurveTo(px + lean * w * .12 - wd * .4, -l * .6, ex, -l); x.quadraticCurveTo(px + lean * w * .12 + wd * .5, -l * .58, px + wd / 2, 0); x.fill(); }
      },
      bamboo(x, w, h) {
        for (let k = 0; k < 7; k++) { const a = r.in(-.75, .75), l = h * r.in(.6, .9); x.save(); x.rotate(a); x.strokeStyle = '#7E9341'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -l); x.stroke(); for (let i = 2; i < 13; i++) { const q = r.in(76, 138) * (1 - i / 26); x.save(); x.translate(0, -l * i / 12); x.rotate((i % 2 ? 1 : -1) * r.in(.5, 1.15)); const v = r(); blade(x, q, q * .15, tone('#4A7424', '#7FA53A', v), tone('#678F30', '#B3CF66', v), { fat: .34 }); x.restore(); } x.restore(); }
      },
      fringe(x, w, h) {
        x.scale(1, -1); x.translate(0, h); x.scale(1, -1);
        for (let i = 0; i < 330; i++) { const px = r.in(-.49, .49) * w, l = h * r.in(.2, .97) * (.55 + .45 * Math.abs(Math.sin(px * .031 + 1))), v = r(); x.strokeStyle = tone('#3D5519', '#93A94A', v); x.lineWidth = r.in(1.6, 4); x.lineCap = 'round'; x.beginPath(); x.moveTo(px, 0); x.quadraticCurveTo(px + r.in(-9, 9), l * .5, px + r.in(-7, 7), l); x.stroke(); }
      },
      clover(x, w, h) {
        for (let i = 0; i < 62; i++) { const f = i / 62, px = r.in(-.42, .42) * w, y = -h * r.in(.12, .78) * (1 - Math.abs(px / w) * .7), s = r.in(17, 29), v = f * .7 + r() * .3; x.strokeStyle = '#55702B'; x.lineWidth = 2; x.beginPath(); x.moveTo(px * .6, 0); x.lineTo(px, y); x.stroke(); x.save(); x.translate(px, y); x.rotate(r() * TAU); for (let k = 0; k < 4; k++) { x.rotate(TAU / 4); blade(x, s, s * .85, tone('#37621D', '#6D9C36', v), tone('#4E7E27', '#9DC452', v), { fat: .5, rib: false }); } x.restore(); }
      },
      helico(x, w, h) {
        x.strokeStyle = '#6F8E35'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -h * .38); x.stroke();
        for (let i = 0; i < 7; i++) { const s = i % 2 ? 1 : -1, y = -h * (.30 + i * .088), l = w * .47 * (1 - i * .085); x.save(); x.translate(0, y); x.scale(s, 1); const g = x.createLinearGradient(0, 0, l, -l * .4); g.addColorStop(0, '#C4321C'); g.addColorStop(.55, '#EE5A24'); g.addColorStop(1, '#FFC93A'); x.fillStyle = g; x.beginPath(); x.moveTo(-6, 13); x.quadraticCurveTo(l * .5, 15, l, -l * .34); x.quadraticCurveTo(l * .38, -l * .22, -5, -27); x.closePath(); x.fill(); x.strokeStyle = '#FFDB62'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -26); x.quadraticCurveTo(l * .38, -l * .22, l, -l * .34); x.stroke(); x.restore(); }
      },
      bloom(x, w, h) {
        x.strokeStyle = '#5E7E30'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -h * .55); x.stroke();
        for (let i = 0; i < 9; i++) { x.save(); x.translate(r.in(-.2, .2) * w, -h * r.in(.1, .45)); x.rotate(r.in(-1.9, 1.9)); const l = r.in(90, 125); blade(x, l, l * .4, '#33641D', '#6B9C38', { veins: 6 }); x.restore(); }
        for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, d = i ? w * .26 : 0; x.save(); x.translate(Math.cos(a) * d, -h * .72 + Math.sin(a) * d * .85); x.rotate(r() * TAU); const s = r.in(33, 42); for (let k = 0; k < 5; k++) { x.rotate(TAU / 5); const g = x.createLinearGradient(0, 0, 0, -s); g.addColorStop(.05, '#FFC43D'); g.addColorStop(.42, '#FFF3CF'); g.addColorStop(1, '#FFFFFF'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(s * .7, -s * .35, s * .5, -s * 1.05, 0, -s); x.bezierCurveTo(-s * .35, -s * .95, -s * .35, -s * .35, 0, 0); x.fill(); } x.restore(); }
      },
    };
    return cutOuts(size, LEAF, draw);
  }
  const spots = LEAF => Object.fromEntries(Object.entries(LEAF).map(([k, [x, y, w, h]]) => [k, [(x + 5) / LEAFSIZE, 1 - (y + h - 5) / LEAFSIZE, (w - 10) / LEAFSIZE, (h - 10) / LEAFSIZE]]));
  function splatField(size, seed) {
    const r = seeded(seed), balls = [[.5, .5, .115]], n = 11 + Math.floor(r() * 5), turn0 = r() * TAU;
    for (let i = 0; i < n; i++) {
      const a = turn0 + i / n * TAU + r.in(-.2, .2), far = r.in(.17, .41), steps = 5;
      for (let k = 1; k <= steps; k++) { const d = far * k / steps; balls.push([.5 + Math.cos(a) * d, .5 + Math.sin(a) * d, lerp(.05, .011, k / steps) * r.in(.85, 1.15)]); }
      if (r() < .8) balls.push([.5 + Math.cos(a) * far, .5 + Math.sin(a) * far, r.in(.016, .031)]);
      if (r() < .5) { const d = Math.min(.45, far + r.in(.04, .08)); balls.push([.5 + Math.cos(a) * d, .5 + Math.sin(a) * d, r.in(.007, .014)]); }
    }
    const f = new Float32Array(size * size);
    for (const [bx, by, br] of balls) {
      const reach = br * 3.1, x0 = Math.max(0, Math.floor((bx - reach) * size)), x1 = Math.min(size - 1, Math.ceil((bx + reach) * size)), y0 = Math.max(0, Math.floor((by - reach) * size)), y1 = Math.min(size - 1, Math.ceil((by + reach) * size));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dx = (x + .5) / size - bx, dy = (y + .5) / size - by, q = 1 - (dx * dx + dy * dy) / (reach * reach); if (q > 0) f[y * size + x] += q * q * q; }
    }
    for (let i = 0; i < f.length; i++) f[i] = 1 - Math.exp(-f[i] * .98);
    return f;
  }
  function splats() {
    const c = 256, w = c * 4, h = c * 2, d = new Uint8Array(w * h * 4);
    for (let k = 0; k < 8; k++) { const f = splatField(c, 900 + k * 7), ox = k % 4 * c, oy = (k >> 2) * c; for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) { const o = ((oy + y) * w + ox + x) * 4; d[o] = d[o + 1] = d[o + 2] = d[o + 3] = f[y * c + x] * 255; } }
    const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat);
    t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    return t;
  }
  function splatPicture(size, seed, hex) {
    const f = splatField(size, seed), [R, G, B] = hexRGB(hex);
    return sheet(size, size, x => {
      const im = x.createImageData(size, size), d = im.data;
      for (let y = 1; y < size - 1; y++) for (let q = 1; q < size - 1; q++) {
        const i = y * size + q, v = f[i], a = smooth(.47, .53, v); if (!a) continue;
        const dx = (f[i + 1] - f[i - 1]) * size / 14, dy = (f[i + size] - f[i - size]) * size / 14, rim = smooth(.46, .74, v);
        const light = 1 + clamp((dx + dy) * .34, -.44, .34) * (1 - rim * .4), shine = smooth(.95, 1.5, dx * .8 + dy) * smooth(.52, .60, v) * (1 - smooth(.66, .84, v)) * 200;
        d[i * 4] = R * light + shine; d[i * 4 + 1] = G * light + shine; d[i * 4 + 2] = B * light + shine; d[i * 4 + 3] = a * 255;
      }
      x.putImageData(im, 0, 0);
    });
  }
  return { LAYER, MEAN, LEAF: spots(LEAF), surfaces, leaves, splats, splatPicture, splatField, stack, fallen, brushes, cutOuts, spots };
})();
