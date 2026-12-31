const Slobber = (() => {
  const LICK = .26, THICK = 2.4, DRAIN = 4.2;
  const LOOK = { blur: .11, bend: .0016, milk: .30, glint: .7 };
  const STEEP = 48;
  let mat, mesh, scene, eye, hills, copy = null, t = -1, rush = 1, tried = false, bad = false, origin, goo = false;
  function sheetOfHills() {
    const N = 256, C = 16, h = new Float32Array(N * N), px = new Uint8Array(N * N * 4), at = (i, j) => h[((j + N) % N) * N + (i + N) % N], byte = v => Math.round(clamp(v * .5 + .5) * 255);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = i / N * C, v = j / N * C; h[j * N + i] = (noise2(u, v, C) + .5 * noise2(u * 2 + .37, v * 2 + .61, C * 2)) / 1.5; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = (j * N + i) * 4; px[k] = byte(h[j * N + i]); px[k + 1] = byte((at(i + 1, j) - at(i - 1, j)) * N / 2 / STEEP); px[k + 2] = byte((at(i, j + 1) - at(i, j - 1)) * N / 2 / STEEP); px[k + 3] = 255; }
    const tex = new THREE.DataTexture(px, N, N, THREE.RGBAFormat); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.needsUpdate = true; return tex;
  }
  function build() {
    if (mat) return; hills = sheetOfHills(); origin = new THREE.Vector2(0, 0);
    mat = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false,
      uniforms: { view: { value: null }, hills: { value: hills }, lean: { value: new THREE.Vector2(1, 0) }, where: { value: new THREE.Vector4() }, aspect: { value: 1 }, tall: { value: 720 }, flip: { value: 1 }, drain: { value: 0 }, front: { value: 9 }, slide: { value: 0 }, thin: { value: 1 }, light: { value: 1 }, blur: { value: LOOK.blur }, bend: { value: LOOK.bend }, milk: { value: LOOK.milk }, glint: { value: LOOK.glint }, stain: { value: new THREE.Vector3(1, 1, 1) }, body: { value: new THREE.Vector3(.8, .8, .8) } },
      vertexShader: `varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
      fragmentShader: `
        precision highp float;
        uniform sampler2D view, hills; uniform vec2 lean; uniform vec4 where; uniform float aspect, tall, flip, drain, front, slide, thin, light, blur, bend, milk, glint; uniform vec3 stain, body;
        varying vec2 at;
        // one layer of slobber: how high (x) and which way it slopes (yz). f: how many hills fit in the picture's height, across the lick and along it
        vec3 layer(vec2 p, vec2 f, vec2 off) { vec2 s = f / 16.; vec4 q = texture2D(hills, p * s + off); return vec3(q.r * 2. - 1., (q.gb * 2. - 1.) * ${STEEP.toFixed(1)} * s); }
        void main() {
          // where this spot is on the lick: x across it, y along it, in picture heights. A lick is never quite straight
          vec2 p = (at - .5) * vec2(aspect, 1.); p = vec2(p.x * lean.x + p.y * lean.y, p.y * lean.x - p.x * lean.y); p.x *= flip; float along = p.y, sway = .13 * cos(p.y * 2.2 + where.x * 6.3); p.x += .06 * sin(p.y * 2.2 + where.x * 6.3); p.y += slide;
          // a thin film all over, long lanes, the fine ridges of her tongue, and gobs, which run down faster than the rest
          vec3 a = layer(p, vec2(1.1, .8), where.xy), b = layer(p, vec2(8., .34), where.zw), c = layer(p, vec2(46., .9), where.yx), d = layer(p + vec2(0., slide * 2.5), vec2(3.4, 2.2), where.wz);
          float l = clamp((b.x + .45) / .9, 0., 1.), lane = l * l * (3. - 2. * l), g = clamp((d.x - .16) / .5, 0., 1.), gob = g * g * (3. - 2. * g), high = .10 + .09 * a.x + .50 * lane + .06 * c.x + .42 * gob;
          vec2 slope = .09 * a.yz + .50 * 6. * l * (1. - l) / .9 * b.yz + .06 * c.yz + .42 * 6. * g * (1. - g) / .5 * d.yz; slope.y += slope.x * sway;
          float licked = smoothstep(front, front - .22, along), wet = smoothstep(drain, drain + .16, high) * licked; if (wet < .004 && licked > .996) discard;
          float thick = clamp(high * 1.25, 0., 1.), deep = wet * thin;
          // the slope as it lies on the screen, how far it bends the view, and which way the lick runs here
          vec2 n = vec2(slope.x * flip, slope.y); n = vec2(n.x * lean.x - n.y * lean.y, n.x * lean.y + n.y * lean.x);
          vec2 wide = vec2(1. / aspect, 1.), spot = at - n * deep * bend * wide, run = normalize(vec2(-sway * flip, 1.)); run = vec2(run.x * lean.x - run.y * lean.y, run.x * lean.y + run.y * lean.x) * wide;
          // the smear: the view is dragged out along the lick, further where the slobber is thick. The copied picture comes in smaller, already softened sizes, so twelve looks are enough
          float len = deep * blur * (.3 + .7 * thick), lod = log2(max(1., len * tall / 7.)); vec3 col = vec3(0.); float sum = 0.;
          for (int i = 0; i < 12; i++) { float s = (float(i) + .5) / 6. - 1., k = 1. - .65 * s * s; col += textureLod(view, spot + run * (s * len), lod).rgb * k; sum += k; } col /= sum;
          // a gob is thick enough to blur what is behind it altogether
          vec3 far = (textureLod(view, spot + vec2(.011, .006) * wide, 4.5).rgb + textureLod(view, spot - vec2(.004, .012) * wide, 4.5).rgb + textureLod(view, spot + vec2(-.008, .009) * wide, 4.5).rgb) / 3.; col = mix(col, far, gob * deep * .85);
          // milky: slobber takes on the light of everything around it, so in the dark it is dark
          vec3 all = textureLod(view, at, 7.5).rgb; float lum = dot(all, vec3(.3, .6, .1)), lit = .05 * light + lum;
          col *= mix(vec3(1.), stain, deep * (.4 + .6 * thick)); col = mix(col, mix(all * stain, body, .6 * smoothstep(.0, .42, lum)), deep * milk * (.3 + .7 * thick));
          // light from the left: the ridges her tongue left catch it, and a gob has a bright side and a dark one
          vec3 up = normalize(vec3(-n * .075, 1.)); float side = dot(n, vec2(-.83, .55)), shine = pow(max(0., dot(up, vec3(-.50, .15, .853))), 40.);
          col *= 1. + (clamp(side * .014, -.14, .14) + .05 * c.x) * deep;
          // froth: little round bubbles, in clusters around the gobs. Each is a bright ring with a glint in it
          vec2 q = p * vec2(52., 44.) + where.zy * 31., cell = floor(q), f = fract(q) - .5; float h1 = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453), h2 = fract(h1 * 57.31 + .123), h3 = fract(h1 * 113.7 + .71), rad = .13 + .22 * h2; f -= (vec2(h2, h3) - .5) * .22;
          float bubble = step(.56, h1) * smoothstep(.05, .5, d.x) * ((1. - smoothstep(.0, .10, abs(length(f) - rad))) * .7 + (1. - smoothstep(.0, .09, length(f - vec2(-.38, .38) * rad))));
          col += (shine * glint + bubble * .34 + wet * (1. - wet) * .55) * deep * lit;
          // above her tongue the goggles are still full of dog: nothing can be made out there until the tongue has passed
          if (licked < .996) { vec3 face = (textureLod(view, at + vec2(.020, .013) * wide, 6.).rgb + textureLod(view, at - vec2(.008, .022) * wide, 6.).rgb + textureLod(view, at + vec2(-.016, .018) * wide, 6.).rgb) / 3.; col = mix(face * .82, col, licked); }
          gl_FragColor = vec4(col, 1.);
        }` });
    mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); mesh.frustumCulled = false; scene = new THREE.Scene(); scene.add(mesh); eye = new THREE.Camera();
  }
  function warm(R) { build(); R.compile(scene, eye); }
  function hit(kind) { build(); const u = mat.uniforms, slime = goo = kind === 'slime', tilt = (Math.random() - .5) * (slime ? .2 : .62); t = slime ? LICK : 0; rush = 1; u.stain.value.set(...slime ? [.58, 1, .38] : [1, 1, 1]); u.body.value.set(...slime ? [.46, .80, .16] : [.8, .8, .8]); u.milk.value = slime ? .38 : LOOK.milk; u.lean.value.set(Math.cos(tilt), Math.sin(tilt)); u.flip.value = Math.random() < .5 ? -1 : 1; u.where.value.set(Math.random(), Math.random(), Math.random(), Math.random()); }
  function tick(dt) { if (t < 0) return; t += dt * rush; if (t >= LICK + THICK + DRAIN) clear(); }
  function clear() { t = -1; rush = 1; if (bad) fallback(0); }
  function hurry() { if (t < 0) return; t = Math.max(t, LICK + THICK); rush = Math.max(1, (LICK + THICK + DRAIN - t) / .9); }
  const amount = () => t < 0 ? 0 : t < LICK ? t / LICK : t < LICK + THICK ? 1 : 1 - (t - LICK - THICK) / DRAIN;
  function fallback(k) { const s = Screen.$('stage').style, v = k > .01 ? `blur(${(k * 9).toFixed(1)}px)` + (goo ? ` sepia(${(k * .8).toFixed(2)}) hue-rotate(${Math.round(k * 55)}deg) saturate(${(1 + k).toFixed(2)})` : '') : ''; if (s.filter !== v) s.filter = v; }
  function draw(R, night) {
    if (t < 0) return; if (bad) return fallback(amount()); build(); const cv = R.domElement, W = cv.width, H = cv.height, gl = R.getContext(), u = mat.uniforms;
    if (!copy || copy.image.width !== W || copy.image.height !== H) { copy?.dispose(); copy = new THREE.FramebufferTexture(W, H); copy.magFilter = THREE.LinearFilter; copy.minFilter = THREE.LinearMipmapLinearFilter; copy.generateMipmaps = true; u.view.value = copy; }
    if (!tried) gl.getError();
    R.copyFramebufferToTexture(origin, copy); R.state.activeTexture(gl.TEXTURE0); R.state.bindTexture(gl.TEXTURE_2D, R.properties.get(copy).__webglTexture, gl.TEXTURE0); gl.generateMipmap(gl.TEXTURE_2D); R.state.unbindTexture();
    if (!tried) { tried = true; if (gl.getError()) { bad = true; return fallback(amount()); } }
    const k = clamp((t - LICK - THICK) / DRAIN);
    u.aspect.value = W / H; u.tall.value = H; u.front.value = t < LICK ? lerp(-1.1, 1.35, t / LICK) : 9; u.drain.value = lerp(-.17, 1.16, k ** 1.15); u.thin.value = 1 - .45 * k; u.slide.value = .012 * t + .035 * k * k; u.light.value = night ? .3 : 1;
    R.render(scene, eye);
  }
  return { LICK, THICK, DRAIN, LOOK, warm, hit, tick, clear, hurry, draw, get on() { return t >= 0; }, get amount() { return amount(); }, get t() { return t; }, set t(v) { t = v; }, get bad() { return bad; }, set bad(v) { bad = v; tried = true; if (!v) fallback(0); }, get mat() { return mat; }, get goo() { return goo; } };
})();
