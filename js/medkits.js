const MedKits = (() => {
  const K = Goods.KIND.kit, FLOAT = .86, APART = 20, FROM = 13, r2 = v => Math.round(v * 100) / 100;
  let scene = null, look = null, kits = [], live = false, guest = false, saidAt = -99;
  class Kit {
    constructor(i) {
      this.i = i; this.mesh = new THREE.Mesh(Goods.kitShape(), look); this.mesh.visible = false; scene.add(this.mesh);
      const m = this.m = Look.halo(); this.halo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); this.halo.frustumCulled = false; this.halo.matrixAutoUpdate = false; this.halo.renderOrder = 5; this.halo.visible = false; m.uniforms.color.value.set(...K.glow); scene.add(this.halo);
      this.gone = true; this.claimed = null; this.x = this.y = this.z = this.born = 0; this.seed = i * 2.1;
    }
    put(x, y, z) { this.x = x; this.y = y; this.z = z; this.born = 0; this.gone = false; this.claimed = null; }
    hide() { this.gone = true; this.claimed = null; this.mesh.visible = this.halo.visible = false; }
  }
  function build(S) { if (scene) return; scene = S; look = Look.toy({ rim: .22, glow: .22 }); for (let i = 0; i < SETTINGS.medKits; i++) kits.push(new Kit(i)); }
  function begin(told = null) {
    over(); if (!scene) return; guest = !!told; saidAt = -99;
    if (told) told.forEach((p, i) => { if (p && kits[i]) kits[i].put(...p); });
    else if (Game.goal > 1) for (const k of kits) { const at = part => Gifts.place([[kits, APART * part]], FROM * part, 900), p = at(1) || at(.85) || at(.7) || Gifts.place([[kits, 5]], 6); if (p) k.put(p.x, p.y, p.z); }
    live = kits.some(k => !k.gone);
  }
  function over() { live = false; for (const k of kits) k.hide(); }
  function step(dt) {
    if (!live) return; const G = Game, you = G.you, eye = G.cam.position, t = G.time, play = G.state === 'play';
    for (const k of kits) {
      if (k.gone) continue; k.born += dt; const d = Math.hypot(k.x - eye.x, k.z - eye.z), see = d < 62; k.mesh.visible = see; k.halo.visible = see && d < 48;
      if (see) {
        const grow = smooth(0, .35, k.born), up = FLOAT + Math.sin(t * 1.8 + k.seed) * .06; k.mesh.scale.setScalar(K.s * grow); k.mesh.position.set(k.x, k.y + up, k.z); k.mesh.rotation.set(0, t * 1.25 + k.seed, 0);
        k.m.uniforms.at.value.set(k.x, k.y + up, k.z); k.m.uniforms.power.value = .6 + .14 * Math.sin(t * 2.6 + k.seed); k.m.uniforms.size.value = 1.05;
        if (d < 28 && Math.random() < dt * 12) { const a = Math.random() * TAU, r = .15 + Math.random() * .35; Paint.speck(k.x + Math.cos(a) * r, k.y + up - .3 + Math.random() * .6, k.z + Math.sin(a) * r, 0, .3 + Math.random() * .3, 0, K.glow.map(v => v * 1.9), .03 + Math.random() * .035, 1.3, 0, { g: 0, d: .3, a: 1 }); }
      }
      if (!play || k.born < .3) continue;
      const at = f => !f.out && !f.gone && !f.down && !(f.warp > 0) && Math.hypot(k.x - f.body.x, k.z - f.body.z) < 1.15 && Math.abs(k.y - f.body.y) < 1.7;
      if (!guest) for (const f of G.fighters) if (!k.gone && at(f) && f.hits.length) take(f, k);
      if (!k.gone && you && at(you) && !you.hits.length && t - saidAt > 8) { saidAt = t; Screen.say([['No paint on you. ', K.hex], 'This med kit stays here for later.'], 2.6); }
    }
  }
  function take(f, k, told) {
    if (guest && !told) return; const G = Game, mine = f === G.you, n = Math.min(SETTINGS.medKitHeals, f.hits.length); if (Net.host) Net.medKit(k, f);
    for (let i = 0; i < n; i++) { f.hits.pop(); f.person.unmark(f.hits.length % 7); }
    for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, v = .6 + Math.random() * 1.6; Paint.speck(k.x, k.y + FLOAT, k.z, Math.cos(a) * v, Math.random() * 2.2, Math.sin(a) * v, i % 3 ? [1.9, 1.85, 1.75] : [1.9, .5, .42], .05 + Math.random() * .05, .6 + Math.random() * .5, 0, { g: -.2, d: 2, a: 1 }); }
    k.hide(); live = kits.some(k => !k.gone); Screen.score(G.fighters, G.you); if (mine) Sound.play.heal?.(); else Sound.play.heal?.(f.body.x, f.body.z);
    if (mine) Screen.say([['Med kit! ', K.hex], n === 1 ? 'One hit is wiped off.' : `${n} hits are wiped off.`], 2.6); else Screen.say([[f.name, mixHex(f.guy.paint, '#ffffff', .30)], ' found a med kit.'], 1.8);
    G.log?.('kit', f.name, f.hits.length);
  }
  function got(i, slot) { const k = kits[i], f = Game.fighters[slot]; if (k && !k.gone && f) take(f, k, true); }
  const all = () => kits.map(k => k.gone ? null : [r2(k.x), r2(k.y), r2(k.z)]);
  const pings = () => kits.filter(k => !k.gone).map(k => ({ x: k.x, y: k.y, z: k.z, t: 3, hex: '#FFFFFF', mark: '+', ink: '#D5322C' }));
  function forBrain(brain) {
    const f = brain.me, n = f.hits.length; if (!live || !n || !brain.lv.kits || Math.random() > .75) return null; let best = null, bd = 12 + 12 * n;
    for (const k of kits) { if (k.gone || k.claimed && k.claimed !== brain && k.claimed.state === 'fetch' && k.claimed.fetching === k) continue; const d = Math.hypot(k.x - f.body.x, k.z - f.body.z); if (d < bd) { bd = d; best = k; } } return best;
  }
  return { build, begin, over, step, take, got, all, pings, forBrain, get kits() { return kits; }, get live() { return live; } };
})();
