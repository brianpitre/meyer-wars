const Spray = (() => {
  const any = (a, b) => a + Math.random() * (b - a), HUE = [.60, .44, .86], WISP = [.60, .48, .80], THIN = 1.6, FLAT = 1.7;
  let clouds = [], on = {}, due = 0;
  function begin(hooks = {}) { end(); on = hooks; }
  function end() { clouds = []; on = {}; due = 0; Look.U.hazeHow.value.w = 0; }
  function go(you) {
    const b = you.body, e = you.see(), n = you.look, cloud = hang(you, b.x, b.y, b.z);
    for (let i = 0; i < 44; i++) { const a = any(0, TAU), k = any(0, .6), v = any(3, 10); Paint.speck(e.x + n.x * .45, e.y - .16 + n.y * .45, e.z + n.z * .45, (n.x + Math.cos(a) * k) * v, (n.y + any(-.2, .3)) * v * .5 + .5, (n.z + Math.sin(a) * k) * v, WISP, any(.25, .6), any(.7, 1.3), 0, { g: -.2, d: 2.8, a: .46, bigger: 2.6 }); }
    Sound.play.spray?.(); return cloud;
  }
  function hang(by, x, y, z) { const S = HORDE.spray, c = { by, x, y, z, r: S.reach, now: 1.2, left: S.lasts, full: S.lasts, age: 0 }; clouds = clouds.filter(o => o.by !== by); clouds.push(c); return c; }
  function fade() { for (const c of clouds) c.left = Math.min(c.left, THIN); }
  function tick(dt, cam) {
    const H = Look.U.hazeHow.value; if (!clouds.length) { if (H.w) H.w = 0; return; }
    for (const c of [...clouds]) { c.age += dt; c.left -= dt; c.now = lerp(1.2, c.r, 1 - (1 - clamp(c.age / .8)) ** 3); if (c.left <= 0) { clouds.splice(clouds.indexOf(c), 1); H.w = 0; on.gone?.(c); } } if (!clouds.length) return;
    const c = nearest(cam.position.x, cam.position.z), r = c.now, k = clamp(c.left / THIN) * clamp(c.age / .25); Look.U.haze.value.set(c.x, c.y, c.z, r); H.set(HUE[0], HUE[1], HUE[2], k);
    if (Math.hypot(cam.position.x - c.x, cam.position.z - c.z) > 70) return; due += dt * (Game.cheap ? 9 : 17) * k;
    while (due > 1) { due--; const a = any(0, TAU), up = any(0, 1) ** 1.7 * 1.3, u = any(.8, 1.02), flat = Math.cos(up) * r * u, turn = any(.35, .9) * (Math.random() < .8 ? 1 : -1);
      Paint.speck(c.x + Math.sin(a) * flat, c.y + .2 + Math.sin(up) * r / FLAT * u, c.z + Math.cos(a) * flat, Math.cos(a) * turn, any(.02, .22), -Math.sin(a) * turn, WISP, any(.9, 1.7), any(1.6, 2.7), 0, { g: 0, d: .5, a: any(.15, .25) * k, bigger: .6 }); }
  }
  const far = (c, x, z) => Math.hypot(x - c.x, z - c.z), over = (x, z, pad = 0) => clouds.find(c => far(c, x, z) < c.now + pad) || null, covers = (x, z, pad = 0) => !!over(x, z, pad);
  const near = (x, z, more) => clouds.some(c => far(c, x, z) < c.r + more), nearest = (x, z) => clouds.reduce((p, c) => !p || far(c, x, z) < far(p, x, z) ? c : p, null);
  return { begin, end, go, hang, fade, tick, covers, over, near, nearest, get clouds() { return clouds; }, get cloud() { return clouds[0] || null; }, get left() { return clouds.length ? clouds[0].left : 0; } };
})();
