const Supper = (() => {
  let on = false, t = 0, shot = null, half = 2.4, talk = 0; const V = V3();
  const SEATS = [[.02, .70], [1.50, .74], [-.58, 1.02], [2.10, .66], [-1.18, 1.28], [2.70, .86], [-1.76, 1.62], [3.26, 1.16], [-2.30, 2.0], [3.78, 1.55], [-.30, 1.75], [2.0, 1.6]];
  function start(folks) {
    on = true; t = 0; talk = 1; const { x: gx, z: gz } = Camp.grill, gy = Here.ground(gx, gz), b = new Body(), taken = [], free = SEATS.map(([x, z]) => { const [X, Z] = Camp.out(x, z), y = Walk.floor(X, Z, Here.ground(X, Z) + .4, .2); b.put(X, y, Z); return Walk.push(b, .34, 1.72, .22) || Math.abs(y - gy) > .9 ? null : { x: X, y, z: Z, side: x - Camp.GRILL.x }; }).filter(Boolean);
    shot = Game.viewOf(gx, gy, gz, Camp.turned, [0, .22, -.22, .45, -.45, .7, -.7, 1.0, -1.0], [5.6, 4.7, 3.9, 3.2], 1.75, [[0, 1.6, 3], [0, 1.0, 1], ...free.slice(0, folks.length).map(p => [p.side, 1.5, 1.2])]); shot.x = gx; shot.y = gy; shot.z = gz;
    folks.forEach((w, i) => { let p = free[i]; if (!p) { p = Paths.around({ x: gx, y: gy, z: gz }, 1.6, 3.6) || { x: gx, y: gy, z: gz + 2 }; p.side = 0; } taken.push(p); const cx = gx + Math.sin(shot.yaw) * shot.far, cz = gz + Math.cos(shot.yaw) * shot.far, see = Math.atan2(cx - p.x, cz - p.z), grill = Math.atan2(gx - p.x, gz - p.z); w.next = null; w.put(p.x, p.y, p.z, see + clamp(turn(see, grill), -.45, .45)); w.face = w.yaw; w.wait = 1e9; w.sore = 0; w.chat = false; });
    half = Math.max(1.2, ...taken.map(p => Math.abs(p.side))) * .8; return folks;
  }
  function tick(dt, cam) {
    if (!on) return; t += dt; const a = shot.yaw + .15 * Math.sin(t * .23), wide = smooth(.7, 1.5, cam.aspect), far = shot.far * lerp(1.02, 1, wide), look = (1 - wide) * half * Math.sin(t * .28), s = Math.sin(shot.yaw), c = Math.cos(shot.yaw), x = shot.x + c * look, z = shot.z - s * look, px = x + Math.sin(a) * far, pz = z + Math.cos(a) * far;
    cam.up.set(0, 1, 0); cam.fov = lerp(50, 41, wide); cam.position.set(px, Math.max(shot.y + 1.72 + .06 * Math.sin(t * .17), Here.ground(px, pz) + .5), pz); V.set(x, shot.y + lerp(1.0, .98, wide), z); cam.lookAt(V); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  function chatter(dt, folks) { if (!on || (talk -= dt) > 0) return; talk = 1.6 + Math.random() * 1.8; const w = folks[Math.floor(Math.random() * folks.length)]; w.speak(1.1 + Math.random() * 1.3); }
  const stop = () => { on = false; };
  return { start, tick, chatter, stop, get on() { return on; }, get shot() { return shot; } };
})();
