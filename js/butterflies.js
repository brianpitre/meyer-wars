const Butterflies = (() => {
  const dice = seeded(4711), any = (a, b) => dice.in(a, b), MANY = 22, FEW = 12, NEAR = 28, LOST = 36, SPOTS = 80;
  let mesh = null, list = [], spots = [], at = null, pose = null, kind = null, late = 0; const known = new Map();
  const FORE = [[.01, .02], [.10, .34, .52, .82, .93, .86], [1.0, .74, .90, .40, .80, .06], [.62, -.04, .30, -.06, .01, -.02]], ROUND = [[.01, .02], [.10, .34, .46, .74, .84, .74], [.96, .66, .92, .30, .80, .02], [.62, -.06, .30, -.06, .01, -.02]];
  const HIND = [[.01, .05], [.30, .12, .62, .10, .73, -.10], [.82, -.34, .62, -.68, .40, -.74], [.20, -.76, .08, -.40, .01, -.10]], TAILED = [[.01, .05], [.30, .12, .62, .10, .70, -.12], [.74, -.34, .62, -.52, .54, -.60], [.56, -.72, .60, -.86, .54, -.96], [.46, -.94, .46, -.76, .42, -.68], [.24, -.70, .08, -.40, .01, -.10]];
  const KINDS = [
    { name: 'monarch', wing: [FORE, HIND], inner: '#F7A028', outer: '#E4620F', edge: '#17100C', wide: .15, veins: .022, dots: '#FFF6E6', body: '#1B1512' },
    { name: 'morpho', wing: [ROUND, HIND], inner: '#54C8FF', outer: '#1C62F2', edge: '#0A1020', wide: .17, veins: .008, dots: '#DDF1FF', body: '#15161C', shimmer: true },
    { name: 'swallowtail', wing: [FORE, TAILED], inner: '#FFE767', outer: '#FFC91E', edge: '#16130E', wide: .13, veins: .012, bars: 3, eye: '#2E7BFF', dots: '#FFE98A', body: '#26211A' },
    { name: 'white', wing: [ROUND, HIND], inner: '#FFFFFF', outer: '#F4F2E2', edge: '#4A4A52', wide: .05, veins: .007, tip: '#33343C', spot: '#33343C', body: '#4A4650' },
    { name: 'purple', wing: [ROUND, HIND], inner: '#9A6BFF', outer: '#5A2FC4', edge: '#150E24', wide: .14, veins: .012, band: '#F6EEFF', body: '#1C1626', shimmer: true },
    { name: 'emerald', wing: [FORE, TAILED], inner: '#1E7A62', outer: '#115445', edge: '#07120F', wide: .11, veins: .010, band: '#46F5AC', eye: '#FF9A3C', body: '#10201B' },
  ];
  const COLS = 3, ROWS = 2, CELL = 256;
  function paint(x) {
    KINDS.forEach((k, i) => {
      const X = (i % COLS) * CELL, Y = Math.floor(i / COLS) * CELL, px = u => X + u * CELL, py = v => Y + (1 - v) * CELL / 2, r = seeded(50 + i);
      const path = P => { x.beginPath(); x.moveTo(px(P[0][0]), py(P[0][1])); for (const c of P.slice(1)) x.bezierCurveTo(px(c[0]), py(c[1]), px(c[2]), py(c[3]), px(c[4]), py(c[5])); x.closePath(); };
      for (const [n, P] of [[1, k.wing[1]], [0, k.wing[0]]]) {
        x.save(); path(P); x.clip(); const g = x.createRadialGradient(px(.05), py(n ? -.05 : .1), 0, px(.05), py(n ? -.05 : .1), CELL * (n ? .75 : .98)); g.addColorStop(0, k.inner); g.addColorStop(.75, k.outer); g.addColorStop(1, k.outer); x.fillStyle = g; x.fillRect(X, Y, CELL, CELL); x.lineCap = 'round';
        x.strokeStyle = k.edge; x.globalAlpha = .85; for (let j = 0; j < 8; j++) { const a = n ? lerp(.15, -1.45, j / 7) : lerp(1.15, -.05, j / 7); x.lineWidth = k.veins * CELL * .5 * (1 + .4 * r()); x.beginPath(); x.moveTo(px(.02), py(n ? -.02 : .03)); x.quadraticCurveTo(px(.5 * Math.cos(a) + .03), py(1.0 * Math.sin(a) + (n ? -.05 : .07)), px(1.1 * Math.cos(a)), py(2.0 * Math.sin(a))); x.stroke(); } x.globalAlpha = 1;
        if (k.band) { x.strokeStyle = k.band; x.lineWidth = CELL * .085; x.beginPath(); if (n) { x.moveTo(px(.44), py(.16)); x.quadraticCurveTo(px(.44), py(-.25), px(.20), py(-.62)); } else { x.moveTo(px(.66), py(.66)); x.quadraticCurveTo(px(.56), py(.25), px(.50), py(-.08)); } x.stroke(); }
        if (k.bars && !n) { x.strokeStyle = k.edge; for (let j = 0; j < k.bars; j++) { const u = .22 + j * .17; x.lineWidth = CELL * (.050 - j * .008); x.beginPath(); x.moveTo(px(u + .10), py(.95)); x.lineTo(px(u), py(-.1 + j * .1)); x.stroke(); } }
        x.restore(); x.save(); path(P); x.clip(); x.strokeStyle = k.edge; x.lineWidth = k.wide * CELL * (n ? .9 : 1); x.lineJoin = 'round'; path(P); x.stroke();
        if (k.tip && !n) { x.fillStyle = k.tip; x.beginPath(); x.arc(px(1.02), py(.86), CELL * .20, 0, TAU); x.fill(); } if (k.spot) { x.fillStyle = k.spot; x.beginPath(); x.arc(px(n ? .48 : .56), py(n ? -.18 : .30), CELL * .030, 0, TAU); x.fill(); }
        if (k.dots) { x.fillStyle = k.dots; const Q = n ? [[.70, -.12], [.72, -.28], [.66, -.45], [.55, -.60], [.42, -.68], [.28, -.68]] : [[.90, .74], [.90, .58], [.87, .42], [.84, .26], [.80, .12], [.74, .84], [.60, .78]]; for (const [a, b] of Q) { x.beginPath(); x.arc(px(a * .965), py(b * .965), CELL * r.in(.010, .018), 0, TAU); x.fill(); } }
        if (k.eye && n) { x.fillStyle = k.edge; x.beginPath(); x.arc(px(.44), py(-.56), CELL * .05, 0, TAU); x.fill(); x.fillStyle = k.eye; x.beginPath(); x.arc(px(.44), py(-.56), CELL * .033, 0, TAU); x.fill(); } x.restore();
      }
    });
  }
  function shape() {
    const P = [], N = [], UV = [], S = [], I = [], OUT = 4, LONG = 4; for (const s of [-1, 1]) { const k0 = P.length / 3; for (let i = 0; i <= OUT; i++) for (let j = 0; j <= LONG; j++) { const u = i / OUT, v = j / LONG * 2 - 1; P.push(u, 0, v); N.push(0, 1, 0); UV.push(u, v); S.push(s); } for (let i = 0; i < OUT; i++) for (let j = 0; j < LONG; j++) { const a = k0 + i * (LONG + 1) + j, b = a + LONG + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } }
    const add = g => { const k0 = P.length / 3, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); UV.push(0, 0); S.push(0); } for (const i of g.index.array) I.push(k0 + i); };
    add(SHAPE.hose([[0, .005, .34], [0, .012, .20], [0, .010, .02], [0, -.02, -.28], [0, -.05, -.50]], t => .026 + .050 * Math.sin(Math.PI * Math.min(1, t * 1.9 + .12)) * (t < .48 ? 1 : 0) + (t >= .48 ? .030 * Math.sin(Math.PI * (t - .30) / .72) : 0), { rings: 14, sides: 7 }));
    for (const s of [-1, 1]) add(SHAPE.hose([[s * .02, .03, .32], [s * .10, .10, .52], [s * .17, .12, .66]], t => t > .88 ? .018 : .0075, { rings: 7, sides: 4 }));
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setAttribute('side', new THREE.Float32BufferAttribute(S, 1)); g.setIndex(I); return g;
  }
  function look(picture) {
    return Look.make( `
      attribute float side; attribute vec4 at, pose; attribute vec2 kind; varying vec3 vP, vN; varying vec2 vUv; varying float vSide; flat varying float vKind;
      void main() {
        vec3 p = position, n = normal; float r = p.x;
        if (side != 0.) { float a = pose.w + kind.y * r * r; p = vec3(side * r * cos(pose.w * .7 + a * .3), r * sin(a), p.z * (1. - .06 * r)); n = vec3(-side * sin(a), cos(a), 0.); }
        float c = cos(pose.z), s = sin(pose.z); p.xy = vec2(c * p.x - s * p.y, s * p.x + c * p.y); n.xy = vec2(c * n.x - s * n.y, s * n.x + c * n.y);
        c = cos(pose.y); s = sin(pose.y); p.zy = vec2(c * p.z - s * p.y, s * p.z + c * p.y); n.zy = vec2(c * n.z - s * n.y, s * n.z + c * n.y);
        c = cos(pose.x); s = sin(pose.x); p.xz = vec2(c * p.x + s * p.z, c * p.z - s * p.x); n.xz = vec2(c * n.x + s * n.z, c * n.z - s * n.x);
        vP = at.xyz + p * at.w; vN = n; vUv = uv; vSide = side; vKind = kind.x; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
      }`,  `
      uniform sampler2D wings; uniform vec3 bodies[${KINDS.length}]; uniform float shimmers[${KINDS.length}]; varying vec3 vN; varying vec2 vUv; varying float vSide; flat varying float vKind;
      void main() {
        vec3 v = normalize(cameraPosition - vP), n = normalize(vN), alb; int k = int(vKind + .5); float through = 0.;
        if (vSide == 0.) alb = bodies[k];
        else {
          vec2 cell = vec2(mod(vKind + .5, ${COLS}.) - .5, floor((vKind + .5) / ${COLS}.)), q = vec2(clamp(vUv.x, .004, .996), clamp(.5 - vUv.y * .5, .004, .996));
          vec4 t = texture2D(wings, vec2((cell.x + q.x) / ${COLS}., 1. - (cell.y + q.y) / ${ROWS}.)); if (t.a < .42) discard; alb = lin(t.rgb / t.a);
          bool under = dot(n, v) < 0.; if (under) n = -n; through = max(0., -dot(n, sunDir)); float turned = 1. - max(dot(n, v), 0.);
          if (shimmers[k] > 0.) alb *= mix(vec3(1.), vec3(.75, 1.5, 1.35), turned * turned); if (under) alb = mix(alb, vec3(dot(alb, vec3(.33))) * vec3(1.15, 1., .82), .35) * .85;
        }
        vec3 c = lit(alb, n, v, 1., .35, .02); if (through > 0.) c += alb * sunCol * sunlit(vP, -n) * through * .55;      // the sun shines through a wing
        c += alb * skyCol * .10 + alb * night * vec3(.62, .70, .85); gl_FragColor = vec4(show(mist(c)), 1.);
      }`, { side: THREE.DoubleSide, extra: { wings: { value: picture }, bodies: { value: KINDS.map(k => new THREE.Color(...Mold.lin(k.body))) }, shimmers: { value: KINDS.map(k => k.shimmer ? 1 : 0) } } });
  }
  function build(S) {
    const g = shape(), A = w => new THREE.InstancedBufferAttribute(new Float32Array(MANY * w), w).setUsage(THREE.DynamicDrawUsage), picture = new THREE.CanvasTexture(sheet(COLS * CELL, ROWS * CELL, paint)); picture.generateMipmaps = true; picture.minFilter = THREE.LinearMipmapLinearFilter; picture.anisotropy = 4;
    g.setAttribute('at', at = A(4)); g.setAttribute('pose', pose = A(4)); g.setAttribute('kind', kind = A(2)); g.instanceCount = 0; mesh = new THREE.Mesh(g, look(picture)); mesh.frustumCulled = false; mesh.visible = false; S.add(mesh);
    for (let i = 0; i < MANY; i++) list.push({ kind: i % KINDS.length, size: any(.085, .125) * (i % KINDS.length === 3 ? .8 : 1), p: V3(), v: V3(), goal: V3(), spot: null, yaw: any(0, TAU), nose: 0, lean: 0, wing: 0, lag: 0, beat: any(0, TAU), quick: any(.85, 1.15), mode: 'fly', left: 0, zig: 0, side: V3(), glide: 0, down: false });
  }
  const body = { x: 0, y: 0, z: 0 };
  function likes(x, z) {
    const g = Here.ground(x, z); if (!Number.isFinite(g) || g < Here.WATER + .08) return null; if (Touch.ray(x, g + .4, z, 0, 1, 0, 7)) return null; body.x = x; body.y = g; body.z = z; if (Walk.push(body, .35, 1.6, .4)) return null; return V3(x, g, z);
  }
  function settle(S) {
    if (!mesh) build(S); const key = Here.key; spots = known.get(key) || []; if (!spots.length) {
      const St = Here.STAGE, s = Math.sin(St.yaw), c = Math.cos(St.yaw); for (const [side, near] of [[-.95, -.7], [1.0, -.8], [2.3, -.3]]) { const x = St.x + c * side + s * near, z = St.z - s * side + c * near; spots.push(Object.assign(V3(x, St.y ?? Here.ground(x, z), z), { stage: true })); }
      for (const [x, y, z] of Here.GARDENS || []) { const p = V3(x, y, z); p.garden = true; spots.push(p); }
      const [mx, mz] = Here.MIDDLE, R = Math.min(Here.ROAM, Here.HALF - 4); for (let i = 0; i < 900 && spots.length < SPOTS; i++) { const a = any(0, TAU), r = Math.sqrt(dice()) * R, x = mx + Math.sin(a) * r, z = mz + Math.cos(a) * r; if (spots.some(q => Math.hypot(q.x - x, q.z - z) < 5.5)) continue; const p = likes(x, z); if (p) spots.push(p); } known.set(key, spots);
    }
    for (const b of list) b.spot = null; mesh.visible = true;
  }
  const hide = () => { if (mesh) mesh.visible = false; };
  const eye = V3(), ahead = V3(), to = V3(), old = V3(), seen = V3(1e6);
  function move(b, cam, first, stage) {
    cam.getWorldDirection(ahead); const c = cam.position; let best = null, most = -1e9;
    const weigh = q => {
      if (q.stage && !stage) return; const dx = q.x - c.x, dz = q.z - c.z, d = Math.hypot(dx, dz), sees = !first && (dx * ahead.x + dz * ahead.z) / (d || 1) > .35; if (d > LOST - 3) return;
      const s = (q.garden ? 5 : 0) + any(0, 9) - Math.abs(d - NEAR * .5) - (d > NEAR ? 20 : 0) - (sees ? d < 16 ? 40 : d < 26 ? 10 : 0 : 0) - list.filter(o => o !== b && o.spot === q).length * (q.garden ? 3 : 9); if (s > most) { most = s; best = q; }
    };
    spots.forEach(weigh); if (most < -24) for (let i = 0; i < 14; i++) { const a = any(0, TAU), r = any(5, 26), p = likes(c.x + Math.sin(a) * r, c.z + Math.cos(a) * r); if (p) weigh(p); }
    if (!best) return; b.spot = best; b.p.set(best.x + any(-1.5, 1.5), best.y + any(.7, 2), best.z + any(-1.5, 1.5)); b.v.set(0, 0, 0); b.mode = 'fly'; b.left = any(3, 9); aim(b);
  }
  function aim(b, from = null) {
    const q = b.spot; for (let i = 0; i < 6; i++) {
      const a = from ? Math.atan2(b.p.x - from.x, b.p.z - from.z) + any(-.7, .7) : any(0, TAU), r = q.stage ? any(.2, .9) : from ? any(2.5, 4.5) : any(.6, 3.4), x = (from ? b.p.x : q.x) + Math.sin(a) * r, z = (from ? b.p.z : q.z) + Math.cos(a) * r, h = Touch.ray(x, Math.max(b.p.y, q.y) + 2.2, z, 0, -1, 0, 6), y = h ? Math.max(b.p.y, q.y) + 2.2 - h.t : Here.ground(x, z); to.set(x, Math.max(y, Here.WATER) + (q.stage ? any(1.3, 2.5) : any(.5, 2.2)), z);
      if (Math.abs(x) > Here.HALF - 1 || Math.abs(z) > Here.HALF - 1 || !Touch.clear(b.p, to)) continue; b.goal.copy(to); return true;
    }
    b.goal.copy(b.p); b.goal.y += .8; return false;
  }
  function perch(b) {
    for (let i = 0; i < 7; i++) { const q = b.spot, a = any(0, TAU), r = any(.3, 3.6), x = q.x + Math.sin(a) * r, z = q.z + Math.cos(a) * r, top = b.p.y + 1.2, h = Touch.ray(x, top, z, 0, -1, 0, 5); if (!h || h.ny < .55) continue; const y = top - h.t; if (y < Here.WATER + .03 || i < 5 && y < Here.ground(x, z) + .15) continue; to.set(x, y + .02, z); eye.set(x, y + .25, z); if (!Touch.clear(b.p, eye)) continue; b.goal.copy(to); b.down = true; return true; } return false;
  }
  function tick(dt, cam, people = [], stage = false) {
    if (!mesh?.visible || !spots.length || dt <= 0) return; const n = Math.round((Look.make.cheap ? FEW : MANY) * (World.night ? .7 : 1)), c = cam.position; mesh.geometry.instanceCount = n;
    if (Math.hypot(c.x - seen.x, c.z - seen.z) > 9) for (const b of list) b.spot = null; seen.copy(c);
    if ((late -= dt) < 0) { late = .4; let near = 0, far = null, most = 20; cam.getWorldDirection(ahead); for (let i = 0; i < n; i++) { const b = list[i], x = b.p.x - c.x, z = b.p.z - c.z, d = Math.hypot(x, z); if (!b.spot) continue; if (d < 20) near++; else if (d > most && (x * ahead.x + z * ahead.z) / d < .2) { most = d; far = b; } } if (near < 5 && far) move(far, cam, false, stage); }
    for (let i = 0; i < n; i++) {
      const b = list[i], first = !b.spot; if (first || Math.hypot(b.p.x - cam.position.x, b.p.z - cam.position.z) > LOST) move(b, cam, first, stage); if (stage && i < 3 && !b.spot?.stage) { b.spot = spots[i]; b.p.set(b.spot.x, b.spot.y + any(1, 2), b.spot.z); b.mode = 'fly'; aim(b); } if (!b.spot) continue; b.left -= dt;
      let near = null; for (const f of people) { const o = f.body; if (f.gone) continue; const d = Math.hypot(o.x - b.p.x, o.z - b.p.z); if (d < (b.mode === 'sit' ? 1.7 : .8) && Math.abs(o.y + 1 - b.p.y) < 1.8) near = o; } if (near && !(b.fled > 0)) { b.mode = 'fly'; b.down = false; b.left = any(3, 6); b.fled = 1.2; aim(b, near); } b.fled = Math.max(0, (b.fled || 0) - dt);
      if (b.mode === 'sit') {
        b.beat += dt * b.quick; const u = .5 + .5 * Math.sin(b.beat * 1.9) * (.6 + .4 * Math.sin(b.beat * .37)); b.wing = damp(b.wing, lerp(.12, 1.45, u), 7, dt); b.lag = damp(b.lag, 0, 8, dt); b.nose = damp(b.nose, 0, 6, dt); b.lean = damp(b.lean, 0, 6, dt); if (b.left < 0) { b.mode = 'fly'; b.left = any(5, 13); aim(b); } continue;
      }
      to.subVectors(b.goal, b.p); const d = to.length(), pace = (b.fled > 0 ? 2.7 : 1.25) * b.quick; if (b.down && d < .09) { b.p.copy(b.goal); b.v.set(0, 0, 0); b.mode = 'sit'; b.down = false; b.left = any(4, 11); continue; }
      if (!b.down && d < .45) { if (b.left < 0 && perch(b)) { } else { if (b.left < 0) b.left = any(3, 7); aim(b); } continue; }
      if ((b.zig -= dt) < 0) { b.zig = any(.18, .5); const k = b.down ? clamp(d * .6) * .6 : 1; b.side.set(any(-1, 1) * k, any(-.55, .75) * k, any(-1, 1) * k); b.glide = b.down ? 0 : dice() < .16 ? any(.25, .6) : 0; } b.glide -= dt;
      to.multiplyScalar(Math.min(pace, b.down ? .25 + d * 1.6 : pace) / (d || 1)).add(b.side); if (b.glide > 0) to.y -= .35; if (!b.down) { const low = Math.max(Here.ground(b.p.x, b.p.z), Here.WATER) + .32 - b.p.y; if (low > 0) to.y = Math.max(to.y, .5 + low * 3); } b.v.lerp(to, 1 - Math.exp(-6 * dt));
      const s = b.v.length(), h = s > .01 && !(b.down && d < .5) ? Touch.ray(b.p.x, b.p.y, b.p.z, b.v.x / s, b.v.y / s, b.v.z / s, s * dt + b.size) : null; if (h) { const k = b.v.x * h.nx + b.v.y * h.ny + b.v.z * h.nz; b.v.x -= 1.6 * k * h.nx; b.v.y -= 1.6 * k * h.ny; b.v.z -= 1.6 * k * h.nz; b.side.set(h.nx, h.ny + .2, h.nz).multiplyScalar(.9); b.zig = .35; b.down = false; aim(b); }
      old.copy(b.p); b.p.addScaledVector(b.v, dt);
      const fast = (b.glide > 0 ? 0 : TAU * (b.fled > 0 ? 8 : 6)) * b.quick / (b.size / .1), was = b.beat; b.beat += fast * dt; const want = b.glide > 0 ? .42 : .38 + .92 * Math.sin(b.beat); b.wing = b.glide > 0 ? damp(b.wing, want, 14, dt) : want; b.lag = b.glide > 0 ? damp(b.lag, 0, 10, dt) : -.34 * Math.cos(b.beat); b.p.y += b.glide > 0 ? 0 : .014 * (Math.cos(was) - Math.cos(b.beat)); if (!(b.down && d < .5) && !Touch.clear(old, b.p, 0)) { b.p.copy(old); b.v.multiplyScalar(-.5); }
      const level = Math.hypot(b.v.x, b.v.z), yaw = level > .12 ? Math.atan2(b.v.x, b.v.z) : b.yaw, t = turn(b.yaw, yaw); b.yaw += t * (1 - Math.exp(-7 * dt)); b.lean = damp(b.lean, clamp(-t * .7, -.6, .6), 6, dt); b.nose = damp(b.nose, clamp(.22 + b.v.y * .35, -.3, .8), 6, dt);
    }
    for (let i = 0; i < n; i++) { const b = list[i]; at.setXYZW(i, b.p.x, b.p.y + b.size * .05, b.p.z, b.size); pose.setXYZW(i, b.yaw, b.nose, b.lean, b.wing); kind.setXY(i, b.kind, b.lag); } at.needsUpdate = pose.needsUpdate = kind.needsUpdate = true;
  }
  return { settle, hide, tick, KINDS, get list() { return list; }, get spots() { return spots; }, get many() { return mesh ? mesh.geometry.instanceCount : 0; }, get mesh() { return mesh; } };
})();
