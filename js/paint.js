const Paint = (() => {
  const GRAVITY = 12;
  const MANY = 360, ROOM = 132;
  let skin, P, N, U, T, turn = 0, used = 0;
  function startSplats(scene) {
    const g = new THREE.BufferGeometry(), n = MANY * ROOM, A = (name, arr, k, norm) => { const a = new THREE.BufferAttribute(arr, k, norm); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return a; };
    P = A('position', new Float32Array(n * 3), 3); N = A('normal', new Int8Array(n * 4), 4, true); U = A('uv', new Float32Array(n * 2), 2); T = A('tint', new Uint8Array(n * 4), 4, true); g.setDrawRange(0, 0);
    skin = new THREE.Mesh(g, Look.paint()); skin.frustumCulled = false; skin.matrixAutoUpdate = false; skin.renderOrder = 1; scene.add(skin);
  }
  const t1 = V3(), t2 = V3(), nn = V3(), poly = Array.from({ length: 12 }, () => [0, 0, 0]), next = Array.from({ length: 12 }, () => [0, 0, 0]);
  function clip(list, out, n, axis, sign, lim) {
    let m = 0;
    for (let i = 0; i < n; i++) { const a = list[i], b = list[(i + 1) % n], da = lim - a[axis] * sign, db = lim - b[axis] * sign; if (da >= 0) { const o = out[m++]; o[0] = a[0]; o[1] = a[1]; o[2] = a[2]; } if (da >= 0 !== db >= 0) { const t = da / (da - db), o = out[m++]; for (let k = 0; k < 3; k++) o[k] = a[k] + (b[k] - a[k]) * t; } }
    return m;
  }
  function splat(x, y, z, nx, ny, nz, color, R, shape = Math.floor(Math.random() * 8), spin = Math.random() * TAU) {
    const base = turn * ROOM, u0 = (shape % 4) / 4, v0 = (shape >> 2) / 2, deep = Math.min(.5, R * .8), c = [0, 1, 2].map(i => Math.round(Math.sqrt(clamp(color[i] / 2)) * 255)); let n = 0;
    nn.set(nx, ny, nz); t1.set(Math.abs(ny) < .9 ? 0 : 1, Math.abs(ny) < .9 ? 1 : 0, 0).cross(nn).normalize(); t2.crossVectors(nn, t1); const cs = Math.cos(spin), sn = Math.sin(spin), ax = t1.x * cs + t2.x * sn, ay = t1.y * cs + t2.y * sn, az = t1.z * cs + t2.z * sn, bx = t2.x * cs - t1.x * sn, by = t2.y * cs - t1.y * sn, bz = t2.z * cs - t1.z * sn;
    Touch.near(x, y, z, R, (p, o) => {
      if (n > ROOM - 9) return; let fx = (p[o + 4] - p[o + 1]) * (p[o + 8] - p[o + 2]) - (p[o + 5] - p[o + 2]) * (p[o + 7] - p[o + 1]), fy = (p[o + 5] - p[o + 2]) * (p[o + 6] - p[o]) - (p[o + 3] - p[o]) * (p[o + 8] - p[o + 2]), fz = (p[o + 3] - p[o]) * (p[o + 7] - p[o + 1]) - (p[o + 4] - p[o + 1]) * (p[o + 6] - p[o]);
      const l = Math.hypot(fx, fy, fz); if (l < 1e-9) return; fx /= l; fy /= l; fz /= l; if (fx * nx + fy * ny + fz * nz < .22) return;
      for (let k = 0; k < 3; k++) { const dx = p[o + k * 3] - x, dy = p[o + k * 3 + 1] - y, dz = p[o + k * 3 + 2] - z; poly[k][0] = dx * ax + dy * ay + dz * az; poly[k][1] = dx * bx + dy * by + dz * bz; poly[k][2] = dx * nx + dy * ny + dz * nz; }
      let m = 3, A = poly, B = next; for (const [axis, lim] of [[0, R], [1, R], [2, deep]]) for (const s of [1, -1]) { m = clip(A, B, m, axis, s, lim); [A, B] = [B, A]; if (m < 3) return; }
      const qx = fx * .6 + nx * .4, qy = fy * .6 + ny * .4, qz = fz * .6 + nz * .4, ql = 127 / Math.hypot(qx, qy, qz);
      for (let k = 1; k < m - 1 && n < ROOM - 2; k++) for (const q of [A[0], A[k], A[k + 1]]) {
        const i = base + n++; P.array[i * 3] = x + ax * q[0] + bx * q[1] + nx * q[2] + fx * .004; P.array[i * 3 + 1] = y + ay * q[0] + by * q[1] + ny * q[2] + fy * .004; P.array[i * 3 + 2] = z + az * q[0] + bz * q[1] + nz * q[2] + fz * .004;
        N.array[i * 4] = qx * ql; N.array[i * 4 + 1] = qy * ql; N.array[i * 4 + 2] = qz * ql; U.array[i * 2] = u0 + (q[0] / R * .5 + .5) / 4; U.array[i * 2 + 1] = v0 + (q[1] / R * .5 + .5) / 2; T.array.set([c[0], c[1], c[2], 255], i * 4);
      }
    });
    P.array.fill(0, (base + n) * 3, (base + ROOM) * 3);
    for (const a of [P, N, U, T]) { a.addUpdateRange(base * a.itemSize, ROOM * a.itemSize); a.needsUpdate = true; }
    turn = (turn + 1) % MANY; used = Math.max(used, turn || MANY); skin.geometry.setDrawRange(0, used * ROOM); return n;
  }
  function wipe() { P.array.fill(0); for (const a of [P, N, U, T]) { a.clearUpdateRanges(); a.needsUpdate = true; } turn = used = 0; skin.geometry.setDrawRange(0, 0); }
  const sent = () => { for (const a of [P, N, U, T]) if (a.updateRanges.length) a.clearUpdateRanges(); };
  const LOTS = 1400; let dots, sP, sT, sK, born = 0; const V = new Float32Array(LOTS * 3), life = new Float32Array(LOTS), full = new Float32Array(LOTS), size = new Float32Array(LOTS), grav = new Float32Array(LOTS), drag = new Float32Array(LOTS), alpha = new Float32Array(LOTS), grow = new Float32Array(LOTS);
  function startSpecks(scene) {
    const g = new THREE.BufferGeometry(); sP = new THREE.BufferAttribute(new Float32Array(LOTS * 3), 3); sT = new THREE.BufferAttribute(new Uint8Array(LOTS * 4), 4, true); sK = new THREE.BufferAttribute(new Float32Array(LOTS * 2), 2); g.setAttribute('position', sP); g.setAttribute('tint', sT); g.setAttribute('kind', sK);
    dots = new THREE.Points(g, Look.specks()); dots.frustumCulled = false; dots.matrixAutoUpdate = false; dots.renderOrder = 6; scene.add(dots);
  }
  function speck(x, y, z, vx, vy, vz, color, s, sec, kind = 1, { g = 9, d = .6, a = 1, bigger = 0 } = {}) {
    const i = born; born = (born + 1) % LOTS; sP.array[i * 3] = x; sP.array[i * 3 + 1] = y; sP.array[i * 3 + 2] = z; V[i * 3] = vx; V[i * 3 + 1] = vy; V[i * 3 + 2] = vz; life[i] = full[i] = sec; size[i] = s; grav[i] = g; drag[i] = d; alpha[i] = a; grow[i] = bigger;
    for (let k = 0; k < 3; k++) sT.array[i * 4 + k] = Math.sqrt(clamp(color[k] / 2)) * 255; sT.array[i * 4 + 3] = a * 255; sK.array[i * 2] = s; sK.array[i * 2 + 1] = kind < 2 ? kind : 2 + Math.random() * .99;
  }
  function specksMove(dt) {
    const p = sP.array; let any = false;
    for (let i = 0; i < LOTS; i++) {
      if (life[i] <= 0) continue; any = true; life[i] -= dt; const t = clamp(life[i] / full[i]), k = Math.exp(-drag[i] * dt), a = i * 3; if (life[i] <= 0) { sK.array[i * 2] = 0; sT.array[i * 4 + 3] = 0; continue; }
      V[a] *= k; V[a + 1] = V[a + 1] * k - grav[i] * dt; V[a + 2] *= k; p[a] += V[a] * dt; p[a + 1] += V[a + 1] * dt; p[a + 2] += V[a + 2] * dt; if (sK.array[i * 2 + 1] >= 2) { const w = i * 1.7 + life[i] * 1.6; p[a] += Math.sin(w) * dt * .5; p[a + 2] += Math.cos(w * .8) * dt * .5; if (p[a + 1] < Here.ground(p[a], p[a + 2]) + .02) { V[a] = V[a + 1] = V[a + 2] = 0; grav[i] = 0; p[a + 1] = Here.ground(p[a], p[a + 2]) + .02; } }
      sK.array[i * 2] = size[i] * (1 + grow[i] * (1 - t)); sT.array[i * 4 + 3] = alpha[i] * 255 * smooth(0, .3, t) * smooth(1, .92, t);
    }
    if (any) sP.needsUpdate = sT.needsUpdate = sK.needsUpdate = true;
  }
  function burst(x, y, z, nx, ny, nz, color, n = 12, speed = 3, s = .022) {
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, b = Math.random() * 2 - 1, c = Math.sqrt(1 - b * b), q = speed * (.3 + Math.random() * .9); speck(x + nx * .03, y + ny * .03, z + nz * .03, (nx * .8 + Math.cos(a) * c * .75) * q, (ny * .8 + b * .75 + .25) * q, (nz * .8 + Math.sin(a) * c * .75) * q, color, s * (.5 + Math.random() * 1.1), .28 + Math.random() * .4, 1, { g: 10, d: 1.2 }); }
    speck(x + nx * .06, y + ny * .06, z + nz * .06, nx * .4, ny * .4 + .1, nz * .4, color, s * 7, .22, 0, { g: 0, d: 2, a: .42, bigger: 1.6 });
  }
  let owed = 0; const MIST = [1.3, 1.5, 1.45];
  function drift(dt, cam, quiet) {
    owed += dt * (quiet ? 24 : 40); const r = Math.random, { mist, dust, leaves } = Here.AIR;
    while (owed > 1) {
      owed--; const k = r();
      if (k < .55) { if (mist && Math.hypot(cam.x - mist[0], cam.z - mist[1]) < 46) speck(mist[0] + (r() - .5) * 4.4, Here.WATER + r() * .5, mist[1] + r() * 1.2, (r() - .5) * .9, .5 + r() * 1.0, .4 + r() * 1.1, MIST, .5 + r() * .7, 1.6 + r() * 1.6, 0, { g: .12, d: .5, a: .13, bigger: 1.6 }); }
      else if (k < .55 + dust) { const a = r() * TAU, d = 1.2 + r() * 8; speck(cam.x + Math.cos(a) * d, cam.y - 1 + r() * 2.8, cam.z + Math.sin(a) * d, (r() - .5) * .16, (r() - .5) * .08, (r() - .5) * .16, [1.7, 1.6, 1.1], .012 + r() * .014, 4 + r() * 3, 0, { g: 0, d: 0, a: .55 }); }
      else if (k > .93 && leaves.length) { const a = r() * TAU, d = 3 + r() * 13; speck(cam.x + Math.cos(a) * d, cam.y + 5 + r() * 4, cam.z + Math.sin(a) * d, (r() - .5) * .5, -.5, (r() - .5) * .5, leaves[Math.floor(r() * leaves.length)], .055 + r() * .05, 9 + r() * 4, 2, { g: .16, d: .2, a: 1 }); }
    }
  }
  const FLYING = 180, balls = []; let ballMesh, ballTint; const M = new THREE.Matrix4(), X = V3(), Y = V3(), Z = V3(), O = V3(), D = V3();
  function startBalls(scene) {
    const g = new THREE.SphereGeometry(1, 12, 9); g.deleteAttribute('uv'); ballTint = new THREE.InstancedBufferAttribute(new Uint8Array(FLYING * 4), 4, true); g.setAttribute('tint', ballTint);
    ballMesh = new THREE.InstancedMesh(g, Look.toy({ person: true, rim: .4, rimCol: [1, 1, 1], glow: .55 }), FLYING); ballMesh.frustumCulled = false; ballMesh.matrixAutoUpdate = false; ballMesh.count = 0; scene.add(ballMesh);
  }
  function shoot(o) {
    if (balls.length >= FLYING) balls.shift(); const b = { x: o.x, y: o.y, z: o.z, vx: o.dx * o.speed, vy: o.dy * o.speed, vz: o.dz * o.speed, by: o.by, gun: o.gun, color: o.color, r: .0125 * (o.size || 1), gone: 0, age: 0, ox: 0, oy: 0, oz: 0, near: false };
    if (o.from) { b.ox = o.from.x - o.x; b.oy = o.from.y - o.y; b.oz = o.from.z - o.z; } balls.push(b); return b;
  }
  function fly(dt, targets, on, ear) {
    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i], g = b.gun === 'harpy' ? GRAVITY * .35 : GRAVITY, mx = b.vx * dt, my = b.vy * dt - .5 * g * dt * dt, mz = b.vz * dt, far = Math.hypot(mx, my, mz) || 1e-6; b.vy -= g * dt; b.age += dt;
      D.set(mx / far, my / far, mz / far); O.set(b.x, b.y, b.z); const hit = Touch.ray(b.x, b.y, b.z, D.x, D.y, D.z, far + b.r); let end = hit ? hit.t : far, who = null, spot = null; const hx = hit && hit.nx, hy = hit && hit.ny, hz = hit && hit.nz, kind = hit && hit.kind;
      for (const t of targets) { if (t === b.by || !t.canBeHit(b)) continue; const s = t.struck(O, D, end, b.r + (b.r > .03 ? .04 : .012), b); if (s && s.t <= end) { end = s.t; who = t; spot = s; } }
      const sea = Here.POOL_TOP ?? Here.WATER; if (b.y > sea && b.y + my < sea) { const t = (b.y - sea) / -my * far; if (t < end) { const x = b.x + D.x * t, z = b.z + D.z * t; if (Here.tide ? Here.tide(x, z, sea) === sea : Here.ground(x, z) < sea - .03 && Here.toWater(x, z) < 1.5) { on.water(b, x, sea, z); balls.splice(i, 1); continue; } } }
      if (ear && b.by !== ear.who && !b.near) { const wx = ear.x - b.x, wy = ear.y - b.y, wz = ear.z - b.z, along = clamp(wx * D.x + wy * D.y + wz * D.z, 0, end), miss = Math.hypot(wx - D.x * along, wy - D.y * along, wz - D.z * along); if (miss < 1.5 && along > 0 && along < end) { b.near = true; on.pass(b, miss); } }
      if (who) { on.person(b, who, spot, D); balls.splice(i, 1); continue; }
      if (hit && end <= far + b.r) { on.land(b, b.x + D.x * end, b.y + D.y * end, b.z + D.z * end, hx, hy, hz, kind, D); balls.splice(i, 1); continue; }
      b.x += mx; b.y += my; b.z += mz; b.gone += far; if (b.age > 4 || b.y < -6 || Math.abs(b.x) > Here.HALF - 2 || Math.abs(b.z) > Here.HALF - 2) balls.splice(i, 1);
    }
  }
  function drawBalls() {
    const n = Math.min(balls.length, FLYING); for (let i = 0; i < n; i++) {
      const b = balls[i], v = Math.hypot(b.vx, b.vy, b.vz) || 1, k = Math.exp(-b.gone / 7), s = Math.min(b.r * 1.6 + b.gone * .0009, b.r * 2.6), long = Math.max(s, Math.min(v * .0042, .05 + b.gone * .5));
      Z.set(b.vx / v, b.vy / v, b.vz / v); X.set(Z.z, 0, -Z.x); if (X.lengthSq() < 1e-6) X.set(1, 0, 0); X.normalize(); Y.crossVectors(Z, X); M.makeBasis(X.multiplyScalar(s), Y.multiplyScalar(s), Z.multiplyScalar(long)).setPosition(b.x + b.ox * k, b.y + b.oy * k, b.z + b.oz * k); ballMesh.setMatrixAt(i, M);
      for (let c = 0; c < 3; c++) ballTint.array[i * 4 + c] = Math.sqrt(clamp(b.color[c] / 2)) * 255; ballTint.array[i * 4 + 3] = 190;
    }
    ballMesh.count = n; ballMesh.instanceMatrix.needsUpdate = ballTint.needsUpdate = true;
  }
  function start(scene) { startSplats(scene); startSpecks(scene); startBalls(scene); }
  function clear() { balls.length = 0; life.fill(0); sK.array.fill(0); sK.needsUpdate = true; wipe(); }
  return { start, clip, splat, wipe, sent, speck, burst, drift, shoot, fly, drawBalls, clear, balls, GRAVITY, move: specksMove, get dots() { return dots; }, get skin() { return skin; } };
})();
