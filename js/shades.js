const Shades = (() => {
  const MANY = 72, ROWS = 6, P = new Float32Array(MANY * ROWS * 2 * 3), Q = new Float32Array(MANY * ROWS * 2 * 4), D = new Float32Array(MANY * ROWS * 2 * 3); let mesh, geo;
  function build(scene) {
    if (mesh) return; geo = new THREE.BufferGeometry(); const A = (n, a, k) => { const b = new THREE.BufferAttribute(a, k); b.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(n, b); }, I = []; A('position', P, 3); A('spot', Q, 4); A('look', D, 3);
    for (let i = 0; i < MANY; i++) for (let r = 0; r < ROWS - 1; r++) { const k = (i * ROWS + r) * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } geo.setIndex(I); geo.setDrawRange(0, 0);
    mesh = new THREE.Mesh(geo, Look.make( `
      attribute vec4 spot; attribute vec3 look; varying vec3 vP; varying vec4 vS; varying vec3 vL;
      void main() { vP = position; vS = spot; vL = look; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); if (look.z < 2.5) gl_Position.z -= .0006 * gl_Position.w; }`,  `
      varying vec4 vS; varying vec3 vL;
      void main() {
        float d = length(vec2(vS.x, vS.y - clamp(vS.y, 0., vS.z))) - vS.w, s = vL.y * mix(.55, 1.2, clamp(vS.y / max(vS.z, .01), 0., 1.)), a = 1. - smoothstep(-s, s, d);
        if (vL.z > 0. && vL.z < 2.5) a = max(a * sunlit(vP, vec3(0., 1., 0.)) * .56, step(vL.z, 1.5) * .40 * exp(-dot(vS.xy, vS.xy) * .52 / (vS.w * vS.w)));      // the sun's shadow, and a darker spot right where it touches the ground
        a *= vL.x * smoothstep(70., 45., distance(vP, cameraPosition)); if (a < .004) discard;
        gl_FragColor = vec4(.020, .034, .040, a);
      }`, { transparent: true, depthWrite: false, side: THREE.DoubleSide })); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = .5; mesh.visible = false; scene.add(mesh);
  }
  function set(list) {
    const s = Look.U.sunDir.value, kx = -s.x / s.y, kz = -s.z / s.y; let n = 0;
    for (const o of list) {
      if (n >= MANY || !(o.dark > .01)) continue; const up = o.flat ? 0 : o.high || 0, soft = o.soft ?? (o.tall ? .09 : .07), x = o.x + kx * up, z = o.z + kz * up; let dx, dz; if (o.tall) { dx = kx * o.tall; dz = kz * o.tall; } else if (o.to) { dx = o.to[0] - o.x; dz = o.to[1] - o.z; } else { dx = 0; dz = .001; }
      const l = Math.hypot(dx, dz) || .001, ux = dx / l, uz = dz / l, w = o.wide + soft * 1.3; for (let r = 0; r < ROWS; r++) { const a = lerp(-w, l + w, r / (ROWS - 1)), cx = x + ux * a, cz = z + uz * a; let y = Walk.floor(cx, cz, o.y + .45, .05); if (Math.abs(y - o.y) > .8) y = o.y; for (const k of [0, 1]) { const i = (n * ROWS + r) * 2 + k, e = k ? w : -w; P.set([cx - uz * e, y + (o.thin ? .0022 : .012), cz + ux * e], i * 3); Q.set([e, a, l, o.wide], i * 4); D.set([o.dark, soft, o.thin ? 3 : o.flat ? 0 : o.tall ? 1 : o.to ? 2 : 0], i * 3); } } n++;
    }
    mesh.visible = n > 0; geo.setDrawRange(0, n * (ROWS - 1) * 6); if (n) for (const k in geo.attributes) geo.attributes[k].needsUpdate = true;
  }
  return { build, set };
})();
