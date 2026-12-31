const Spray = (() => {
  const any = (a, b) => a + Math.random() * (b - a), HUE = [.60, .44, .86], WISP = [.60, .48, .80], THIN = 1.6, FLAT = 1.7;
  let cloud = null, on = {}, due = 0;
  function begin(hooks = {}) { end(); on = hooks; }
  function end() { cloud = null; on = {}; due = 0; Look.U.hazeHow.value.w = 0; }
  function go(you) {
    const b = you.body, S = HORDE.spray, e = you.see(), n = you.look; cloud = { x: b.x, y: b.y, z: b.z, r: S.reach, now: 1.2, left: S.lasts, full: S.lasts, age: 0 };
    for (let i = 0; i < 44; i++) { const a = any(0, TAU), k = any(0, .6), v = any(3, 10); Paint.speck(e.x + n.x * .45, e.y - .16 + n.y * .45, e.z + n.z * .45, (n.x + Math.cos(a) * k) * v, (n.y + any(-.2, .3)) * v * .5 + .5, (n.z + Math.sin(a) * k) * v, WISP, any(.25, .6), any(.7, 1.3), 0, { g: -.2, d: 2.8, a: .46, bigger: 2.6 }); }
    Sound.play.spray?.(); return cloud;
  }
  function fade() { if (cloud) cloud.left = Math.min(cloud.left, THIN); }
  function tick(dt, cam) {
    const H = Look.U.hazeHow.value; if (!cloud) { if (H.w) H.w = 0; return; }
    const c = cloud; c.age += dt; c.left -= dt; if (c.left <= 0) { cloud = null; H.w = 0; on.gone?.(); return; }
    const r = c.now = lerp(1.2, c.r, 1 - (1 - clamp(c.age / .8)) ** 3), k = clamp(c.left / THIN) * clamp(c.age / .25); Look.U.haze.value.set(c.x, c.y, c.z, r); H.set(HUE[0], HUE[1], HUE[2], k);
    if (Math.hypot(cam.position.x - c.x, cam.position.z - c.z) > 70) return; due += dt * (Game.cheap ? 9 : 17) * k;
    while (due > 1) { due--; const a = any(0, TAU), up = any(0, 1) ** 1.7 * 1.3, u = any(.8, 1.02), flat = Math.cos(up) * r * u, turn = any(.35, .9) * (Math.random() < .8 ? 1 : -1);
      Paint.speck(c.x + Math.sin(a) * flat, c.y + .2 + Math.sin(up) * r / FLAT * u, c.z + Math.cos(a) * flat, Math.cos(a) * turn, any(.02, .22), -Math.sin(a) * turn, WISP, any(.9, 1.7), any(1.6, 2.7), 0, { g: 0, d: .5, a: any(.15, .25) * k, bigger: .6 }); }
  }
  const covers = (x, z, pad = 0) => !!cloud && Math.hypot(x - cloud.x, z - cloud.z) < cloud.now + pad;
  return { begin, end, go, fade, tick, covers, get cloud() { return cloud; }, get left() { return cloud ? cloud.left : 0; } };
})();
