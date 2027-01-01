const People = (() => {
  const { BONES, B, J, ARM, LEG, INVERSE, ROOM, HEM, handRest, basis, reach } = Bones, SKULL = J.skull.clone().sub(J.head);
  const HANDS = { grip: {}, trigger: { point: true }, tongs: { pinch: true }, open: { open: 1 }, easy: { open: .55 }, fist: { open: -1 }, thumb: { open: -1, thumb: true }, cup: { wrap: .036 }, tray: { open: 1, flat: true }, rest: { rest: true } };
  function make(guy) {
    if (guy.made) return guy.made;
    const look = guy.look, paint = guy.paint, W = 1 + ((guy.build ?? .35) - .35) * .22, M = new Mold(true), head = Heads.build(M, look, { goggles: paint && { paint, trim: look.trim } }), { wear, pants, shoes } = look, bare = pants.kind === 'shorts';
    const top = wear.kind === 'tee' ? Clothes.tee(M, look, W) : wear.kind === 'sweater' ? Clothes.sweater(M, look, W) : Clothes.hoodie(M, look, wear, paint, W); bare ? Clothes.shorts(M, look, W) : Clothes.jeans(M, look, W);
    if (shoes.kind === 'flipFlops') Clothes.flipFlops(M, look); else if (shoes.kind === 'boots') Clothes.boots(M, shoes); else { Clothes.sneakers(M, shoes); if (bare) Clothes.socks(M, look); }
    const what = paint ? Clothes.glove(paint, look.trim) : { palm: Clothes.flush(look.skin, .12), fingers: Clothes.flush(look.skin, .18), gloss: .2 }, hands = (guy.hands || (paint ? [['trigger', 'grip', 'easy', 'cup'], ['grip', 'fist', 'easy', 'thumb', 'open']] : [-1, 1].map(s => s === (guy.facts?.hand === 'left' ? 1 : -1) && guy.holds ? [Folks.THINGS[guy.holds].shape, 'rest'] : ['rest', 'open']))).map((list, i) => Object.fromEntries(list.map(k => { const m = new Mold(true), s = i ? 1 : -1; Clothes.hand(m, handRest(s), s, what, i ? B.handL : B.handR, HANDS[k]); return [k, m.geometry()]; })));
    return guy.made = { look, hands, tail: head.tail, body: M.geometry(), face: head.face, goggles: head.goggles, lens: head.lens, front: top.front, back: top.back, frontPicture: texture(top.frontPicture()), backPicture: top.back && (top.backPicture ? texture(top.backPicture()) : namePlate(guy)), moods: {} };
  }
  function namePlate(guy) {
    const word = guy.name.toUpperCase();
    return texture(sheet(768, 512, x => {
      const s = Paintbox.splatPicture(440, guy.name.length * 7 + 3, guy.paint); x.drawImage(s, 10, -40, 748, 610); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
      let px = 210; const font = () => { x.font = `${px}px "Bungee", "Arial Black", Impact, sans-serif`; }; font(); while (x.measureText(word).width > 600) { px -= 6; font(); } x.lineWidth = 36; x.strokeStyle = shadeHex(guy.paint, -.80); x.strokeText(word, 384, 268); x.fillStyle = '#FBF7EA'; x.fillText(word, 384, 268);
    }));
  }
  function texture(c) { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; return t; }
  const _p = V3(), Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
  class Person {
    constructor(guy) {
      const made = make(guy); this.guy = guy; this.made = made; this.scale = guy.tall; this.broad = guy.broad ?? 1; this.fright = 0; this.gun = null; this.mood = ''; this.blink = 2 + Math.random() * 3; this.ph = Math.random(); this.now = {}; this.feet = [0, 0]; this.sink = 0; this.wearing = 0;
      this.bones = BONES.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; return b; }); this.skeleton = new THREE.Skeleton(this.bones, INVERSE.map(m => m.clone()));
      this.share = { marks: { value: Array.from({ length: 7 }, () => new THREE.Vector4(0, 0, 0, 0)) }, markCol: { value: Array.from({ length: 7 }, () => V3()) }, safe: { value: 0 }, veil: { value: new THREE.Vector2(0, 0) }, team: { value: guy.paint ? new THREE.Vector4(...Mold.lin(guy.paint), .72) : new THREE.Vector4(0, 0, 0, 0) }, rimCol: { value: guy.paint ? V3(...Mold.lin(shadeHex(guy.paint, .35))).multiplyScalar(1.6) : V3(.75, .95, .9) } };
      const o = { person: true, marked: true, rim: .20, share: this.share }; this.faceMat = Look.toy({ ...o, picture: this.picture('calm'), filled: true });
      this.group = new THREE.Group(); this.group.matrixAutoUpdate = false; const add = (g, m, order = 0) => { const k = new THREE.SkinnedMesh(g, m); k.bind(this.skeleton, new THREE.Matrix4()); k.frustumCulled = false; k.matrixAutoUpdate = false; k.renderOrder = order; this.group.add(k); return k; };
      const cloth = this.cloth = Look.toy(o); this.add = add; add(made.body, cloth); this.hands = made.hands.map(set => Object.entries(set).map(([k, g], i) => { const m = add(g, cloth); m.shape = k; m.visible = !i; return m; })); add(made.face, this.faceMat); add(made.front, Look.toy({ ...o, picture: made.frontPicture }), 1).print = true; if (made.back) add(made.back, Look.toy({ ...o, picture: made.backPicture }), 1).print = true; if (made.goggles) { this.goggles = add(made.goggles, Look.toy(o)); this.lens = add(made.lens, Look.glass([.6, .9, 1], .05), 7); }
      this.M = new THREE.Matrix4(); this.local = BONES.map(() => new THREE.Matrix4()); this.gunM = new THREE.Matrix4(); this.gunAt = new THREE.Matrix4();
      this.hits = [['head', .132, B.head], ['chest', .178, B.chest], ['belly', .160, B.hips], ['armR', .066, B.armR], ['foreR', .058, B.foreR], ['armL', .066, B.armL], ['foreL', .058, B.foreL], ['thighR', .086, B.thighR], ['shinR', .070, B.shinR], ['thighL', .086, B.thighL], ['shinL', .070, B.shinL]].map(([name, r, bone]) => ({ name, r: r * this.scale, bone, a: V3(), b: V3() }));
      this.eye = V3(); this.muzzle = V3();
    }
    picture(mood) { return this.made.moods[mood] ||= texture(Heads.paintFace(this.made.look, mood)); }
    ready(renderer, moods) { for (const m of moods) renderer.initTexture(this.picture(m)); }
    face(mood) { if (mood === this.mood) return; this.mood = mood; this.faceMat.uniforms.picture.value = this.picture(mood); }
    shape(i, k) { const set = this.hands[i]; if (set.length < 2) return; const m = set.find(h => h.shape === k) || set[0]; if (!m.visible) for (const h of set) h.visible = h === m; }
    carry(shape) { if (this.thing) this.group.remove(this.thing); this.thing = shape && this.add(shape, this.cloth); }
    hold(gun) { if (this.gun) this.group.remove(this.gun.object); this.gun = gun; if (gun) { gun.object.matrixAutoUpdate = false; this.group.add(gun.object); } }
    cloak(on) {
      const gun = on ? this.gun : null; if (on === !!this.glass && gun === this.glassGun) return; const mat = on ? this.glassy ||= Look.cloak(this.share) : null;
      const turn = (m, on) => { if (on && !m.own) { m.own = [m.material, m.renderOrder, m.onBeforeRender]; m.material = mat; m.renderOrder = 9; m.onBeforeRender = Look.behind; } else if (!on && m.own) { [m.material, m.renderOrder, m.onBeforeRender] = m.own; m.own = null; } };
      for (const m of this.group.children) if (m.isSkinnedMesh) { if (m.print) m.visible = !on; else turn(m, on); }
      if (this.glassGun && this.glassGun !== gun) for (const m of this.glassGun.object.children) turn(m, false); if (gun) for (const m of gun.object.children) turn(m, true); this.glass = on; this.glassGun = gun;
    }
    pose(s, dt) {
      const n = this.now, ease = (k, v, rate) => n[k] = n[k] === undefined ? v : damp(n[k], v, rate, dt), S = this.scale, sy = Math.sin(s.yaw), cy = Math.cos(s.yaw), vf = (s.vx || 0) * sy + (s.vz || 0) * cy, vl = (s.vx || 0) * cy - (s.vz || 0) * sy, speed = Math.hypot(vf, vl) / S;
      const run2 = ease('run', smooth(.25, 1.6, speed), 10), fast = ease('fast', clamp(speed / 7), 8), aim = ease('aim', s.aim ?? 1, 9), crouch = ease('crouch', s.crouch || 0, 11), air = ease('air', s.air || 0, 12), out = ease('out', s.out || 0, 6), into = ease('into', s.stance ? 1 : 0, 7), st = this.st = s.stance || (into > .002 ? this.st : null) || {}, pitch = ease('pitch', (s.pitch || 0) * (1 - out), 16), time = (this.t = (this.t || Math.random() * 9) + dt);
      let way = speed > .2 ? Math.atan2(vl, vf) : 0, back = Math.abs(way) > 1.85; if (back) way -= Math.sign(way) * Math.PI; const turnTo = ease('way', clamp(way, -1.15, 1.15) * run2, 9), dirX = speed > .05 ? vl / (speed * S) : 0, dirZ = speed > .05 ? vf / (speed * S) : 1;
      const stride = lerp(1.15, 2.9, clamp(speed / 7.2)) * (1 - crouch * .25); this.ph = (this.ph + speed * dt / stride) % 1; const ph = this.ph, duty = lerp(.62, .36, fast), reachOut = stride * duty * .5, bob = Math.cos(ph * TAU * 2);
      const stand = (1 - run2) * (1 - air), stance = lerp(-.42, -.1, crouch * 0) * aim, hipYaw = turnTo + stance * (1 - run2), foot = [], lift = [], tilt = [], fy = [];
      for (const i of [0, 1]) {
        const sd = i ? 1 : -1, u0 = (ph + i * .5) % 1; let along, up = 0, toe = 0;
        if (u0 < duty) { const u = u0 / duty; along = lerp(reachOut, -reachOut, u); toe = smooth(.62, 1, u) * .75 * fast + smooth(.7, 1, u) * .25; up = toe * .07; } else { const u = (u0 - duty) / (1 - duty); along = -reachOut * Math.cos(Math.PI * (u ** .9)); up = Math.sin(Math.PI * u) * lerp(.07, .20, fast) + (1 - u) * .06 * fast; toe = lerp(.9 * fast + .2, -.30, smooth(0, .75, u)); }
        const side = sd * lerp(.10, .062, fast), c = Math.cos(hipYaw), e = Math.sin(hipYaw), idle = i ? V3(.115 + .05 * crouch, 0, .13 + .10 * crouch) : V3(-.125 - .04 * crouch, 0, -.11 - .10 * crouch); if (st.feet) idle.lerp(V3(st.feet[i][0], 0, st.feet[i][1]), into); const p = V3(lerp(idle.x, side * c + dirX * along, run2), 0, lerp(idle.z, -side * e + dirZ * along, run2));
        if (air > .01) p.lerp(V3(sd * .11, 0, i ? .16 : -.16), air); up = lerp(up * run2, i ? .20 : .10, air); toe = lerp(toe * run2 * (back ? -.4 : 1), .55, air) + (st.toe ? st.toe[i] * into * (1 - run2) : 0); up += (st.lift || 0) * into; foot.push(p); lift.push(up); tilt.push(toe);
        let g = 0; if (s.ground !== false && air < .5) { const wx = s.x + (p.x * cy + p.z * sy) * S, wz = s.z + (p.z * cy - p.x * sy) * S; g = clamp((Walk.floor(wx, wz, s.y + .42) - s.y) / S, -.38, .42); } this.feet[i] = damp(this.feet[i], g, 14, dt); fy.push(this.feet[i]);
      }
      this.sink = damp(this.sink, Math.min(0, fy[0], fy[1]), 12, dt);
      const L = this.local, breath = Math.sin(time * 1.7) * .004, lean = (.05 + .20 * fast * (back ? -.5 : 1) * Math.max(0, Math.cos(way))) * run2 * (1 - out) + crouch * .30, own1 = k => (st[k] || 0) * into, hip = st.hip || [0, 0, 0];
      const hipQ = Q((lean - crouch * .30) * .55 - crouch * .10, hipYaw, run2 * Math.sin(ph * TAU) * .05 + own1('tilt')), hipP = V3(hip[0] * into, .925 - crouch * .33 - .012 + this.sink - run2 * (.022 + .028 * fast) * (.6 + bob * .7) + breath + hip[1] * into, -crouch * .07 + lean * .05 + hip[2] * into);
      const flinch = s.flinch || 0, chestYaw = lerp(lerp(-.10, .10, 0) + run2 * Math.sin(ph * TAU) * -.10, -.56 + run2 * Math.sin(ph * TAU) * -.03, aim) * (1 - out), chestX = lean + ease('bend', s.bend || 0, 5) + own1('bend') + (.10 * aim - pitch * .42) * (1 - out) - flinch * .30, chestQ = Q(chestX, chestYaw, flinch * .12 + own1('side')), spineQ = hipQ.clone().slerp(chestQ, .5);
      const rot = (q, a, b, o) => o.subVectors(b, a).applyQuaternion(q), spineP = rot(hipQ, J.hips, J.spine, V3()).add(hipP), chestP = rot(spineQ, J.spine, J.chest, V3()).add(spineP), neckP = rot(chestQ, J.chest, J.neck, V3()).add(chestP), headQ = Q(-pitch * .82 + .05 * aim + flinch * .25 - out * .12 + ease('nod', s.nod || 0, 6) + own1('nod'), lerp(Math.sin(time * .6) * .12 * (1 - aim) * (1 - into), -.03, aim) + out * Math.sin(time * 2.4) * .16 + ease('turn', s.turn || 0, 6) + own1('turn'), .07 * aim * (1 - out) + own1('tip')), neckQ = chestQ.clone().slerp(headQ, .5), headP = rot(neckQ, J.neck, J.head, V3()).add(neckP);
      const one = V3(1, 1, 1), setQ = (i, p, q) => L[i].compose(p, q, one); setQ(B.hips, hipP, hipQ); setQ(B.spine, spineP, spineQ); setQ(B.chest, chestP, chestQ); setQ(B.neck, neckP, neckQ); setQ(B.head, headP, headQ);
      const wear = ease('wear', s.wear ?? 1, 8); if (this.goggles) { const off = 1 - wear, k = smooth(.02, .5, wear), up = Q(-off * .9, 0, 0), piv = V3(0, .110, -.012); L[B.goggles].copy(L[B.head]).multiply(new THREE.Matrix4().compose(piv.clone().sub(piv.clone().multiplyScalar(k).applyQuaternion(up)).add(V3(0, off * .15, off * .03)), up, V3(k, k, k))); this.goggles.visible = k > .001; this.lens.visible = k > .001 && this.share.veil.value.x < .3; }
      for (const [b, k] of [[B.lifted, 1 + ROOM * wear], [B.pressed, 1 - ROOM * wear]]) L[b].makeScale(k, k, k).setPosition(SKULL.x * (1 - k), SKULL.y * (1 - k), SKULL.z * (1 - k)).premultiply(L[B.head]);
      const fr = this.fright = damp(this.fright, s.fright || 0, 16, dt); { const p = V3(0, .040, -.012), k = V3(1 + fr * .62, 1 + fr * .80, 1 + fr * .62), sh = fr * .05 * Math.sin(time * 71); L[B.hair].copy(L[B.head]); if (fr > .004) L[B.hair].multiply(new THREE.Matrix4().compose(V3(p.x * (1 - k.x) + sh * .06, p.y * (1 - k.y), p.z * (1 - k.z)), Q(0, 0, sh), k)); }
      if (this.made.tail) { const p = this.made.tail, up = ease('tailUp', run2 * (.10 + fast * 1.1 + bob * .10), 9), over = ease('tailOver', Math.sin(ph * TAU) * run2 * (.10 + fast * .75), 9), q = Q(up, 0, over); L[B.hair].multiply(new THREE.Matrix4().compose(p.clone().sub(p.clone().applyQuaternion(q)), q, one)); }
      const kick = s.kick || 0, neck = rot(chestQ, J.chest, V3(0, 1.402, -.012), V3()).add(chestP), F = V3(0, Math.sin(pitch), Math.cos(pitch)), Up = V3(0, Math.cos(pitch), -Math.sin(pitch)), quat = (f, u) => { const z = f.clone().normalize(), x = V3().crossVectors(u, z).normalize(), y = V3().crossVectors(z, x); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }, sway = run2 * (.010 + .012 * fast);
      const g = this.gun, back2 = g?.back || 0, aimP = neck.clone().add(V3(-.082 + Math.sin(ph * TAU) * sway, bob * sway - kick * .008, 0)).addScaledVector(F, .292 + back2 - kick * .055).addScaledVector(Up, -.012), aimQ = quat(F.clone().add(V3(0, kick * .05, 0)), Up), lowP = neck.clone().add(V3(-.070, -.258 + bob * sway * 1.6, .300).applyQuaternion(chestQ)), lowQ = quat(V3(.54, -.46 + Math.sin(ph * TAU) * .10 * run2, .70), V3(.12, .87, .47)), highP = neck.clone().add(V3(-.23, .46, .05)), highQ = quat(V3(.04, .90, .42), V3(0, .42, -.90));
      const gp = lowP.lerp(aimP, aim).lerp(highP, out), gq = lowQ.slerp(aimQ, aim).slerp(highQ, out); if (st.gun) { gp.lerp(st.gun.hung ? rot(chestQ, J.chest, ARM.at(-1), V3()).add(chestP).add(V3(0, own1('shrug'), 0).applyQuaternion(chestQ)).add(st.gun.at) : st.gun.at, into); if (st.gun.hung) Moves.round(gp, -1, into); gq.slerp(quat(st.gun.along, st.gun.up), into); } this.gunAt.compose(gp, gq, one);
      const grip = g?.grip || V3(0, -.05, 0), fore = g?.fore || V3(0, -.04, .24), gx = V3(1, 0, 0).applyQuaternion(gq), gy = V3(0, 1, 0).applyQuaternion(gq), gz = V3(0, 0, 1).applyQuaternion(gq);
      for (const sd of [-1, 1]) {
        const k = sd < 0 ? 'R' : 'L', sh = rot(chestQ, J.chest, ARM.at(sd), V3()).add(chestP).add(V3(0, .010 * aim + own1('shrug'), sd > 0 ? .030 * aim : -.004).applyQuaternion(chestQ)), H = V3(), y = V3(), z = V3();
        const own = s.hands?.[sd < 0 ? 0 : 1], pose = own ? null : st[sd < 0 ? 'right' : 'left'], free = pose ? into : sd > 0 && !own ? out * (1 - into) : 0, w1 = pose || (free > .001 ? Moves.hang(1, run2 * Math.sin(ph * TAU) * .5) : null);
        if (own) { H.copy(own.at); y.copy(own.up).normalize(); z.copy(own.along).normalize(); }
        else if (sd < 0) { H.copy(grip).applyMatrix4(this.gunAt); y.copy(gy).addScaledVector(gz, .22).normalize(); z.copy(gz).addScaledVector(gx, .16).addScaledVector(gy, .10); } else { H.copy(fore).applyMatrix4(this.gunAt); y.copy(gy).addScaledVector(gz, g?.foreTilt || 0).normalize(); z.copy(gz).multiplyScalar(.62).addScaledVector(gx, -.74).addScaledVector(gy, .25); }
        if (w1) { H.lerp(w1.hung ? sh.clone().add(w1.at) : w1.at, free); Moves.round(H, sd, free); y.lerp(w1.up.clone().normalize(), free).normalize(); z.lerp(w1.along.clone().normalize(), free); } this.shape(sd < 0 ? 0 : 1, own ? own.shape : w1 && free > .5 ? w1.shape : '');
        z.addScaledVector(y, -z.dot(y)).normalize(); const x = V3().crossVectors(y, z), hm = L[B['hand' + k]].makeBasis(x, y, z).setPosition(H), w = V3(0, -.010, -ARM.palm).applyMatrix4(hm), w0 = w.clone(), mid = V3(), pole = own?.pole ? own.pole.clone() : V3(sd < 0 ? -.80 : .62, -.72, sd < 0 ? -.35 : -.12).applyQuaternion(chestQ); if (w1) pole.normalize().lerp(w1.pole.clone().normalize(), free); else if (sd < 0 && !own && st.gun?.pole) pole.normalize().lerp(st.gun.pole.clone().normalize(), into);
        reach(sh, w, ARM.a, ARM.b, pole, mid); if (w.distanceToSquared(w0) > 1e-7) hm.setPosition(H.add(w).sub(w0)); const hint = sh.clone().add(w).multiplyScalar(.5).sub(mid); if (hint.lengthSq() < 1e-6) hint.copy(pole).negate();
        basis(sh, V3().subVectors(mid, sh), hint, L[B['arm' + k]]); basis(mid, V3().subVectors(w, mid), hint, L[B['fore' + k]]);
      }
      for (const i of [0, 1]) {
        const sd = i ? 1 : -1, k = i ? 'L' : 'R', hp = rot(hipQ, J.hips, LEG.hip(sd), V3()).add(hipP), yaw = hipYaw * .85 + sd * .16 + (i ? .10 : -.32) * stand * aim, fq = Q(tilt[i], yaw, 0), a = foot[i].clone(); a.y = fy[i] + lift[i] + LEG.ankle * Math.cos(tilt[i]) + Math.max(0, tilt[i]) * .10; a.z -= .012;
        const pole = V3(Math.sin(yaw) + sd * .10, .04, Math.cos(yaw)), mid = V3(); reach(hp, a, LEG.a, LEG.b, pole, mid); basis(hp, V3().subVectors(mid, hp), pole, L[B['thigh' + k]]); basis(mid, V3().subVectors(a, mid), pole, L[B['shin' + k]]); setQ(B['foot' + k], a, fq);
        const t = mid.sub(hp).applyQuaternion(hipQ.clone().invert()), r = clamp(Math.atan2(t.z, -t.y), 0, 1.9), h = HEM(sd).sub(J.hips), off = Math.max(0, .108 - h.z * Math.cos(r) - .050 * Math.sin(r)) * smooth(.3, .9, r), swing = clamp(Math.atan2(t.x, Math.max(.15, t.z)), -.5, .5) * smooth(.4, 1.2, r);
        h.y += off * Math.sin(r); h.z += off * Math.cos(r); setQ(B['hem' + k], h.applyQuaternion(hipQ).add(hipP), hipQ.clone().multiply(Q(-r, swing, 0)));
      }
      const M = this.M.makeRotationY(s.yaw); let px = s.x, py = s.y, pz = s.z; if (s.lean || s.bank) { const u = V3().setFromMatrixColumn(M.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(s.lean || 0, 0, s.bank || 0, 'ZXY'))), 1); px -= u.x * S; py += (1 - u.y) * S; pz -= u.z * S; }
      M.scale(V3(S * this.broad, S, S)).setPosition(px, py, pz); for (let i = 0; i < L.length; i++) this.bones[i].matrixWorld.multiplyMatrices(M, L[i]);
      this.gunM.multiplyMatrices(M, this.gunAt); if (g) { g.object.matrix.copy(this.gunM); g.object.matrixWorldNeedsUpdate = true; this.muzzle.copy(g.muzzle).applyMatrix4(this.gunM); }
      const joint = (i, o) => o.setFromMatrixPosition(this.bones[i].matrixWorld), set = (k, a, b) => { joint(a, this.hits[k].a); joint(b, this.hits[k].b); }; this.hits[0].a.set(0, .105, .012).applyMatrix4(this.bones[B.head].matrixWorld); this.hits[0].b.set(0, .125, .008).applyMatrix4(this.bones[B.head].matrixWorld); this.eye.set(0, .112, .07).applyMatrix4(this.bones[B.head].matrixWorld);
      set(1, B.spine, B.chest); this.hits[1].b.lerp(joint(B.neck, _p), .62); this.hits[1].a.lerp(this.hits[1].b, .35); set(2, B.hips, B.spine); set(3, B.armR, B.foreR); set(4, B.foreR, B.handR); set(5, B.armL, B.foreL); set(6, B.foreL, B.handL); set(7, B.thighR, B.shinR); set(8, B.shinR, B.footR); set(9, B.thighL, B.shinL); set(10, B.shinL, B.footL);
      if ((this.blink -= dt) < 0) { this.blink = 2 + Math.random() * 3.5; this.lid = .11; } this.lid = Math.max(0, (this.lid || 0) - dt); const want = s.mood || 'calm', shut = want + ' shut'; this.face(this.lid > 0 && this.made.moods[shut] ? shut : want);
    }
    shadow(slot, dark = 1) {
      const U = Look.U, h = this.hits, mid = V3().lerpVectors(h[2].a, h[1].b, .3); U.who.value[slot].set(this.M.elements[12], this.M.elements[13] + .9, this.M.elements[14], dark); mid.set(0, 0, 0); const A = U.capA.value, C = U.capB.value, k = slot * 3, put = (i, a, b, r) => { A[k + i].set(a.x, a.y, a.z, r); C[k + i].set(b.x, b.y, b.z, 0); }; put(0, h[2].a, h[0].b, .150 * this.scale); put(1, h[7].a, h[8].b, .082 * this.scale); put(2, h[9].a, h[10].b, .082 * this.scale); U.push.value[slot]?.set(this.M.elements[12], this.M.elements[13] + .3, this.M.elements[14], .5);
    }
    struck(o, d, far, fat = 0) {
      let best = null; const u = V3(), w = V3(), q = V3();
      for (const c of this.hits) {
        u.subVectors(c.b, c.a); w.subVectors(o, c.a); const r = c.r + fat, uu = u.dot(u) || 1e-6, ud = u.dot(d), wu = w.dot(u), wd = w.dot(d), den = uu - ud * ud; let k = den > 1e-6 ? clamp((wu - ud * wd) / den) : .5, t = clamp(k * ud - wd, 0, far); k = clamp((wu + t * ud) / uu); t = clamp(k * ud - wd, 0, far);
        q.copy(o).addScaledVector(d, t); const px = c.a.x + u.x * k, py = c.a.y + u.y * k, pz = c.a.z + u.z * k, dist = Math.hypot(q.x - px, q.y - py, q.z - pz); if (dist > r) continue;
        const inT = Math.max(0, t - Math.sqrt(Math.max(0, r * r - dist * dist))); if (!best || inT < best.t) { const e = V3().copy(o).addScaledVector(d, inT), l = Math.hypot(e.x - px, e.y - py, e.z - pz) || 1, R = Math.min(c.r, l); best = { t: inT, part: c.name, bone: c.bone, x: px + (e.x - px) / l * R, y: py + (e.y - py) / l * R, z: pz + (e.z - pz) / l * R }; }
      }
      return best;
    }
    mark(i, hit, color, size = .085) { return this.markAt(i, this.spot(hit), color, size); }
    spot(hit) { const m = new THREE.Matrix4().multiplyMatrices(this.bones[hit.bone].matrixWorld, INVERSE[hit.bone]).invert(), p = V3(hit.x, hit.y, hit.z).applyMatrix4(m); return [p.x, p.y, p.z]; }
    markAt(i, p, color, size = .085) { this.share.marks.value[i].set(p[0], p[1], p[2], size); this.share.markCol.value[i].set(...Mold.lin(color)); return p; }
    clean() { for (const m of this.share.marks.value) m.set(0, 0, 0, 0); }
    unmark(i) { this.share.marks.value[i]?.set(0, 0, 0, 0); }
  }
  const arm = (guy, s) => Clothes.forearm(guy.look, guy.paint, s);
  return { Person, arm, make, B, BONES };
})();
