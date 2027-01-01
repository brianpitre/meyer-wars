const Hands = (() => {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(52, 1, .012, 12), rig = new THREE.Group(), about = new THREE.Matrix4().makeRotationY(Math.PI);
  let who, right, left, gun, id = '', cloth, now = {}, sway = [0, 0], bob = 0, bobAmt = 0, dip = 0, away = 0, veil = 0; const muzzle = V3(), G = new THREE.Matrix4(), M = new THREE.Matrix4(), one = V3(1, 1, 1), shown = {};
  rig.matrixAutoUpdate = false; scene.matrixAutoUpdate = false; scene.add(rig);
  function dress(guy) {
    if (who === guy) return; who = guy; for (const m of [right, left]) if (m) { rig.remove(m); m.geometry.dispose(); } cloth ||= Look.toy({ person: true, rim: .12, rimCol: [.7, .95, .85] });
    guy.arms ||= [People.arm(guy, -1), People.arm(guy, 1)]; right = new THREE.Mesh(guy.arms[0].clone(), cloth); left = new THREE.Mesh(guy.arms[1].clone(), cloth); for (const m of [right, left]) { m.matrixAutoUpdate = false; m.frustumCulled = false; rig.add(m); } id = '';
  }
  function hold(g) { if (g === id) return; id = g; if (gun) rig.remove(gun.object); const key = g + who.name; gun = shown[key] ||= Guns.make(g, who.paint); gun.object.matrixAutoUpdate = false; rig.add(gun.object); }
  const ease = (k, v, rate, dt) => now[k] = now[k] === undefined ? v : damp(now[k], v, rate, dt), at = V3(), turnBy = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ');
  const SEAT = { rookie: [[-.152, -.226, .455], [-.078, -.228, .400]], howler: [[-.152, -.222, .455], [-.080, -.224, .395]], piranha: [[-.156, -.212, .455], [-.086, -.206, .400]], harpy: [[-.140, -.200, .430], [0, -.122, .300]], coconut: [[-.176, -.222, .470], [-.116, -.222, .420]] };
  function update(dt, world, s) {
    const zoom = ease('zoom', s.zoom, 14, dt), run = ease('run', s.run, 9, dt), air = ease('air', s.air, 10, dt), kick = s.kick, wide = clamp(world.aspect / 1.35, .45, 1), tall = smooth(1, .5, world.aspect), [c, a] = SEAT[id]; sway[0] = damp(sway[0], clamp(s.lookX * 3.2, -.11, .11), 9, dt); sway[1] = damp(sway[1], clamp(s.lookY * 2.6, -.08, .08), 9, dt); dip = damp(dip, clamp(s.fall * .011, -.05, .05), 9, dt);
    bob = s.walked / lerp(1.45, 2.1, run) * Math.PI; bobAmt = damp(bobAmt, s.air ? 0 : clamp(s.speed / 4.6) * (1 - zoom * .86), 9, dt); away = damp(away, s.away ? 1 : 0, 8, dt); const b1 = Math.sin(bob) * bobAmt, b2 = Math.abs(Math.cos(bob)) * bobAmt, t = s.time, breathe = Math.sin(t * 1.6) * .0018 * (1 - zoom * .7), down = Math.sin(clamp(s.swapping) * Math.PI * .5) ** 2 * .26 + away * .34;
    at.set(lerp(c[0], a[0], zoom) * wide + b1 * .009 + sway[0] * .16 - run * .012, lerp(c[1], a[1], zoom) - tall * lerp(.058, .014, zoom) - b2 * .010 + breathe + sway[1] * .10 - run * .045 - down - dip - air * .012, lerp(c[2], a[2], zoom) + tall * .05 - kick * .040 - run * .015);
    e.set(-kick * .050 * (1 - zoom * .4) + sway[1] * .55 + run * .26 + down * 1.5 + b2 * .012, .020 * (1 - zoom) - sway[0] * .85 + run * .62 + b1 * .014, sway[0] * .9 - run * .22 + b1 * .02); turnBy.setFromEuler(e); G.compose(at, turnBy, one);
    gun.sinceShot = s.sinceShot; gun.shots = s.shots; gun.tick(dt); gun.object.matrix.copy(G);
    const gx = V3().setFromMatrixColumn(G, 0), gy = V3().setFromMatrixColumn(G, 1), gz = V3().setFromMatrixColumn(G, 2), seat = (mesh, p, y, z) => { y.normalize(); z.addScaledVector(y, -z.dot(y)).normalize(); const x = V3().crossVectors(y, z); mesh.matrix.makeBasis(x, y, z).setPosition(p.clone().applyMatrix4(G)); };
    seat(right, gun.grip, gy.clone().addScaledVector(gz, .22), gz.clone().addScaledVector(gx, .20).addScaledVector(gy, .14)); seat(left, gun.fore, gy.clone(), gz.clone().multiplyScalar(.70).addScaledVector(gx, -.62).addScaledVector(gy, .30));
    const up = ease('up', s.fly === undefined ? 0 : 1, 7, dt), go = ease('go', s.fly || 0, 6, dt); if (up > .01) { const b = Math.sin(t * 2.3) * .008, y = V3(-.94, .34, .10), z = V3(-.16, lerp(.62, .20, go), 1).normalize(), x = V3().crossVectors(y.addScaledVector(z, -z.dot(y)).normalize(), z); left.matrix.makeBasis(x, y, z).setPosition(lerp(.215, .150, go) * lerp(.72, 1, wide) + sway[0] * .2, lerp(-.52, lerp(-.235, -.170, go), up) - tall * .03 + b + sway[1] * .16, lerp(.34, .50, go) + tall * .05); }
    cam.aspect = world.aspect; cam.fov = lerp(52, 46, zoom) + 22 * tall; cam.updateProjectionMatrix(); cam.position.copy(world.position); cam.quaternion.copy(world.quaternion); cam.updateMatrixWorld(); rig.matrix.multiplyMatrices(cam.matrixWorld, about); rig.matrixWorldNeedsUpdate = true; right.visible = left.visible = true; rig.visible = !(id === 'harpy' && zoom > .8);
    muzzle.copy(gun.muzzle).applyMatrix4(G).applyMatrix4(about); const k = Math.tan(world.fov * Math.PI / 360) / Math.tan(cam.fov * Math.PI / 360); muzzle.x *= k; muzzle.y *= k; muzzle.applyMatrix4(world.matrixWorld); return muzzle;
  }
  function draw(R) { if (cloth) cloth.uniforms.veil.value.set(veil, 1); if (gun) gun.veil.x = veil; R.render(scene, cam); }
  return { scene, cam, dress, hold, update, draw, muzzle, SEAT, get gun() { return gun; }, get veil() { return veil; }, set veil(v) { veil = v; } };
})();
