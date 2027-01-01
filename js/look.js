const Look = (() => {
  const SUN = V3(.50, .80, .34).normalize(), MUSHROOM = [.26, 1.30, 1.15];
  const U = {
    time: { value: 0 }, exposure: { value: 1 }, sunDir: { value: SUN }, night: { value: 0 },
    sunCol: { value: V3() }, skyCol: { value: V3() }, gndCol: { value: V3() }, thin: { value: 1 },
    fogCol: { value: V3() }, fogSun: { value: V3() }, heaven: { value: V3() }, toe: { value: V3() }, fogAmt: { value: .01 }, sunTop: { value: 1 }, land: { value: 104 }, decks: { value: V3() },
    lamps: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, -99, 0, .1)) }, lampCol: { value: Array.from({ length: 8 }, () => V3(...MUSHROOM)) },
    sunMap: { value: null }, sunMat: { value: new THREE.Matrix4() }, sunStep: { value: .0009 },
    mats: { value: null }, leaves: { value: null }, splats: { value: null }, ground: { value: null }, open: { value: null }, env: { value: null }, rooms: { value: null },
    who: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -99, 0, 0)) },
    capA: { value: Array.from({ length: 12 }, () => new THREE.Vector4(0, -99, 0, .01)) }, capB: { value: Array.from({ length: 12 }, () => new THREE.Vector4(0, -98, 0, 0)) },
    push: { value: [0, 1, 2].map(() => new THREE.Vector4(0, -99, 0, 0)) },
    pits: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, 0)) }, pitHow: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, 0)) },
    haze: { value: new THREE.Vector4(0, -999, 0, 1) }, hazeHow: { value: new THREE.Vector4(1, 1, 1, 0) },
    camp: { value: new THREE.Vector4(0, -999, 1, 0) }, campHigh: { value: 0 }, campPic: { value: null },
  };
  const LIB =  `
    uniform float time, exposure, fogAmt, sunStep, land, night;
    uniform vec3 sunDir, sunCol, skyCol, gndCol, fogCol, fogSun, toe, decks;
    uniform highp sampler2DShadow sunMap; uniform mat4 sunMat;
    uniform sampler2D open, rooms; uniform samplerCube env;
    uniform vec4 who[4], capA[12], capB[12], lamps[8], haze, hazeHow; uniform vec3 lampCol[8];
    uniform vec4 pits[4], pitHow[4]; float pitEdge(float a, float s) { return 1. + .08 * sin(3. * a + s) + .05 * sin(5. * a + s * 2.3) + .03 * sin(8. * a + s * 4.1); }      // the ragged edge of a pothole: how far out it is in each direction
    // the cracks around a pothole: seven that run out from the middle, and a broken ring around it
    float pitCracks(float r, float an, float R, float s, float grow, float e) {
      if (grow <= 0.) return 0.; float c = 0., reach = R * (.25 + 1.35 * grow);
      for (int j = 0; j < 7; j++) { float f = float(j), aj = f * .8976 + s * 1.7 + .35 * sin(f * 2.4 + s), len = reach * (.72 + .28 * sin(f * 1.9 + s * 3.)), wob = .10 * sin(r * 2.9 + f * 1.7 + s) + .05 * sin(r * 7.3 + f + s * 2.), da = abs(mod(an - aj - wob + 3.14159, 6.28318) - 3.14159), dist = r * sin(min(da, 1.57)), w = .006 + .012 * max(0., 1. - r / len); c = max(c, (1. - smoothstep(w, w + e * 1.2, dist)) * step(r, len) * clamp(2.5 * w / e, 0., 1.)); }
      float ring = abs(r - R * (1.17 + .06 * sin(an * 4. + s * 2.))), gate = smoothstep(.2, .6, sin(an * 3. + s * 5.) * .5 + .5) * smoothstep(.45, .7, grow); return max(c, (1. - smoothstep(.008, .008 + e * 1.2, ring)) * gate * clamp(.02 / e, 0., 1.));
    }
    varying vec3 vP;
    float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
    vec3 lin(vec3 c) { return c * (c * (c * .305306011 + .682171111) + .012522878); }

    // how much sun gets here: soft-edged, so light through leaves lands in round pools
    float sunlit(vec3 p, vec3 n) {
      vec3 q = (sunMat * vec4(p + n * .05, 1.)).xyz;
      if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return 1.;
      q.z -= .00035;
      #ifdef CHEAP
        float s = texture(sunMap, q);
        s += texture(sunMap, q + vec3(-.6, -.35, 0.) * sunStep) + texture(sunMap, q + vec3(.35, -.6, 0.) * sunStep) + texture(sunMap, q + vec3(.0, .7, 0.) * sunStep);
        return s * .25;
      #else
        float s = texture(sunMap, q) * 1.5;
        s += texture(sunMap, q + vec3(-.94, -.40, 0.) * sunStep) + texture(sunMap, q + vec3(.54, -.80, 0.) * sunStep) + texture(sunMap, q + vec3(-.25, -.90, 0.) * sunStep);
        s += texture(sunMap, q + vec3(.40, .22, 0.) * sunStep) + texture(sunMap, q + vec3(-.81, .50, 0.) * sunStep) + texture(sunMap, q + vec3(-.14, .87, 0.) * sunStep);
        s += texture(sunMap, q + vec3(.92, .30, 0.) * sunStep) + texture(sunMap, q + vec3(-.38, .10, 0.) * sunStep) + texture(sunMap, q + vec3(.16, -.42, 0.) * sunStep);
        s += texture(sunMap, q + vec3(.55, .74, 0.) * sunStep);
        return s / 11.5;
      #endif
    }

    // people cast shadows too, worked out from simple rounded shapes
    float pill(vec3 ro, vec3 a, vec3 b, float r) {
      vec3 ba = b - a, oa = ro - a;
      float oad = dot(oa, sunDir), dba = dot(sunDir, ba), baba = dot(ba, ba), oaba = dot(oa, ba);
      vec2 th = vec2(-oad * baba + dba * oaba, oaba - oad * dba) / max(baba - dba * dba, .0001);
      th.x = max(th.x, .0001); th.y = clamp(th.y, 0., 1.);
      float s = clamp(5.5 * (length(a + ba * th.y - ro - sunDir * th.x) - r) / th.x + .5, 0., 1.);
      return s * s * (3. - 2. * s);
    }
    float people(vec3 p) {
      #ifdef PERSON
        return 1.;
      #else
      float s = 1.;
      for (int i = 0; i < 4; i++) {
        if (who[i].w <= 0.) continue;
        vec3 o = who[i].xyz - p; float t = dot(o, sunDir);
        if (t < -1. || t > 9. || dot(o, o) - t * t > 1.7) continue;
        for (int k = i * 3; k < i * 3 + 3; k++) s *= mix(1., pill(p, capA[k].xyz, capB[k].xyz, capA[k].w), min(who[i].w, 1.));
      }
      return s;
      #endif
    }
    float underfoot(vec3 p) {
      #ifdef PERSON
        return 1.;
      #else
      float s = 1.;
      for (int i = 0; i < 4; i++) { vec3 o = p - vec3(who[i].x, who[i].y - .9, who[i].z); o.y *= 1.6; s -= clamp(who[i].w, 0., 1.) * .62 * exp(-dot(o, o) * 5.5); }
      return max(s, .2);
      #endif
    }
    // how open the treetops are above this spot
    float sky(vec3 p) {
      vec4 o = texture2D(open, p.xz / land + .5); if (decks.x <= 0.) return mix(o.r, 1., smoothstep(5., 13., p.y));
      return mix(mix(mix(o.r, o.g, smoothstep(decks.x - .25, decks.x - .05, p.y)), o.b, smoothstep(decks.y - .25, decks.y - .05, p.y)), 1., smoothstep(decks.z - .30, decks.z, p.y));
    }

    // dog spray hanging in the air: a low dome of it. The more of it lies between you and a thing, the more of its color the thing takes: less so from inside, where you have to see out.
    // And whatever its edge touches (the street, a car, a dog) shows a band of it there, so you can see where it ends. d: which way you are looking. far: how far off the thing is
    vec3 hazed(vec3 c, vec3 d, float far) {
      if (hazeHow.w <= 0.) return c;
      vec3 o = (cameraPosition - haze.xyz) * vec3(1., 1.7, 1.), e = d * vec3(1., 1.7, 1.), p = o + e * far;
      float a = dot(e, e), b = dot(o, e), h = b * b - a * (dot(o, o) - haze.w * haze.w), k = 0.;
      if (h > 0.) { h = sqrt(h); float t0 = max((-b - h) / a, 0.), t1 = min((-b + h) / a, far); if (t1 > t0) k = (1. - exp(-(t1 - t0) * .14)) * mix(.5, 1., smoothstep(.7, 1.15, length(o) / haze.w)); }
      float q = length(p) / haze.w, rim = smoothstep(.80, .985, q) * (1. - smoothstep(.985, 1.05, q)) * (.72 + .28 * sin(atan(p.z, p.x) * 13. + time * 1.4));
      return mix(c, hazeHow.rgb * (skyCol * .9 + sunCol * .16 + night * .20), max(k, rim * .62) * hazeHow.w);      // at night it glows a little, or nobody could tell where it ends
    }
    vec3 mist(vec3 c) {
      vec3 d = vP - cameraPosition; float far = length(d); d /= far;
      float low = exp(-max(vP.y + .4, 0.) * .16);
      float f = 1. - exp(-pow(far * fogAmt * mix(.80, 1.25, low), 1.55));
      vec3 fc = mix(fogCol, fogSun, .62 * pow(max(dot(d, sunDir), 0.), 5.)) * (1. + .5 * smoothstep(.0, .55, d.y));
      return hazed(mix(c, fc, min(f, .97)), d, far);
    }
    vec3 film(vec3 c) {
      c *= exposure * 1.05;
      c = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777) * c;
      c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .4329510) + .238081);
      c = clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * c, 0., 1.);
      float l = dot(c, vec3(.2126, .7152, .0722));
      c = mix(vec3(l), c, 1.14);
      c += toe * (1. - smoothstep(0., .30, l));                              // a breath of color in the darkest places
      return max(c, 0.);
    }
    vec3 show(vec3 c) { c = film(c); return mix(c * 12.92, 1.055 * pow(c, vec3(.41666)) - .055, step(.0031308, c)); }
    vec3 mirror(vec3 v, vec3 n, float blur) { vec3 c = textureLod(env, reflect(-v, n), blur).rgb; return lin(c) * 1.5; }

    // light something solid
    float deck(float y) { return step(decks.x - .28, y) + step(decks.y - .28, y); }      // on the ship a lamp only lights the deck it is on, unless it reaches less than 0 far: that one shines through (it hangs above an opening)
    vec3 lit(vec3 alb, vec3 n, vec3 v, float ao, float gloss, float shine) {
      float nl = dot(n, sunDir), op = sky(vP), sh = nl > 0. ? sunlit(vP, n) * people(vP) : 0.;
      ao *= underfoot(vP);
      #ifdef PERSON
        vec3 low = gndCol * vec3(1.22, .94, 1.30);                         // kinder light on faces from below
      #else
        vec3 low = gndCol;
      #endif
      vec3 c = alb * (sunCol * sh * max(nl, 0.) + mix(low, skyCol, n.y * .5 + .5) * mix(op, .34 + .66 * op, night) * ao);      // at night a little light gets in even under the thickest leaves, or it would be pitch black
      c += alb * sunCol * .035 * op * ao * (1. - n.y * .5);                  // sunlight bounced around under the trees
      vec3 h = normalize(sunDir + v); float e = exp2(gloss * 8. + 2.);
      c += sunCol * sh * shine * pow(max(dot(n, h), 0.), e) * (e + 8.) * .035;
      float edge = pow(1. - max(dot(n, v), 0.), 4.);
      c += mirror(v, n, (1. - gloss) * 6.) * shine * ao * op * (.35 + 2.6 * edge);
      float gloom = max(smoothstep(.92, .48, op), night);
      if (gloom > 0.) for (int i = 0; i < 8; i++) {                        // mushrooms glow in the dark places. At night every lamp nearby lights what is around it
        vec3 d = lamps[i].xyz - vP; float k = max(0., 1. - dot(d, d) / (lamps[i].w * lamps[i].w)); if (decks.x > 0. && lamps[i].w > 0. && deck(lamps[i].y) != deck(vP.y)) k = 0.; if (k > 0.) c += alb * lampCol[i] * gloom * k * k / (1. + night * dot(d, d) * .35) * (.3 + .7 * max(dot(n, normalize(d)), 0.)) * ao;      // at night a lamp is brightest close by, and fades fast
      }
      if (decks.x > 0. && night > 0.) { vec3 o = texture2D(rooms, vP.xz / land + .5).rgb; float f = deck(vP.y); c += alb * vec3(.34, .245, .145) * (f < .5 ? o.r : f < 1.5 ? o.g : o.b) * step(vP.y, decks.z) * smoothstep(-2.5, 0., vP.y) * night * ao; }
      return c;
    }
  `;
  const uniforms = more => Object.assign({}, U, more);
  const make = (vertexShader, fragmentShader, o = {}) => {
    const { extra, defines, ...rest } = o;
    return new THREE.ShaderMaterial({ vertexShader, fragmentShader: LIB + fragmentShader, uniforms: uniforms(extra), defines: { ...(make.cheap ? { CHEAP: 1 } : {}), ...defines }, ...rest });
  };
  const CLEARED = ['2.05', '2.75'];
  const SWAY =  `
    uniform float time, thin; uniform vec4 push[3], camp;
    vec3 blown(vec3 w, float amount, float phase) {
      float p = phase * 6.283, g = .55 + .45 * sin(time * .37 + w.x * .06 + w.z * .045);
      vec3 o = vec3(sin(time * 1.15 + p + w.x * .25), 0., cos(time * .93 + p * 1.7 + w.z * .25)) * .10 * g;
      o += vec3(sin(time * 3.1 + p * 3. + w.y * 2.), sin(time * 2.6 + p * 2.) * .7, cos(time * 3.4 + p * 2.3 + w.y * 1.7)) * .022;
      for (int i = 0; i < 3; i++) {                       // leaves bend out of the way of anyone walking through
        vec3 d = w - push[i].xyz; float near = push[i].w * (1. - smoothstep(.25, 1.15, length(d.xz))) * (1. - smoothstep(1.2, 2.2, abs(d.y)));
        o += vec3(d.x, -.35, d.z) * near * 1.25;
      }
      return w + o * amount;
    }`;
  const solid = (pits = false, inside = false) => make( `
    attribute vec4 tint, info; varying vec3 vP, vN; varying vec2 vUv; varying vec4 vTint; varying vec2 vMG; flat varying float vLayer; flat varying vec2 vLit;
    void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = mat3(modelMatrix) * normal; vUv = uv; vTint = vec4(tint.rgb * tint.rgb * 2., tint.a); vLayer = info.x; vMG = info.yz / 255.; vLit = vec2(info.w / 255., fract(info.w * .137)); gl_Position = projectionMatrix * viewMatrix * w; }`,
   `
    uniform mediump sampler2DArray mats; varying vec3 vN; varying vec2 vUv; varying vec4 vTint; varying vec2 vMG; flat varying float vLayer; flat varying vec2 vLit;      // vLit: how brightly this shines at night (a window with the light on, the glass of a lamp), and how warm its light is
    void main() {
      #ifdef PITS
        if (vN.y > .7) for (int i = 0; i < 4; i++) { vec4 p = pits[i]; float k = pitHow[i].z; if (k <= 0. || abs(vP.y - p.w) > .07) continue; vec2 o = vP.xz - p.xy; float r = length(o); if (r < p.z * 1.2 && r < p.z * pitEdge(atan(o.x, o.y), pitHow[i].x) * k) discard; }
      #endif
      vec3 n = normalize(vN), v = normalize(cameraPosition - vP); vec4 t = texture(mats, vec3(vUv, vLayer));
      vec3 alb = lin(t.rgb) * vTint.rgb; float ao = vTint.a * mix(.62, 1.06, t.a);
      if (vLit.x > 0.) alb *= mix(1., .20, night);          // window glass is painted with the daytime sky it reflects: at night that is gone
      #ifndef CHEAP
        vec2 dx = dFdx(vUv), dy = dFdy(vUv); vec3 px = dFdx(vP), py = dFdy(vP), r1 = cross(py, n), r2 = cross(n, px); float det = dot(px, r1);
        float near = 1. - smoothstep(6., 20., distance(vP, cameraPosition));
        if (near > 0.) { float e = max(1. / 512., .5 * (length(dx) + length(dy))), hu = (texture(mats, vec3(vUv + vec2(e, 0.), vLayer)).a - t.a) / e, hv = (texture(mats, vec3(vUv + vec2(0., e), vLayer)).a - t.a) / e, hx = hu * dx.x + hv * dx.y, hy = hu * dy.x + hv * dy.y; n = normalize(abs(det) * n - sign(det) * (hx * r1 + hy * r2) * .055 * near); }
      #endif
      float m = vMG.x * smoothstep(.30, .75, vN.y * .8 + (1. - t.a) * .45 + vMG.x * .25);
      if (m > .01) { vec2 q = vP.xz + vP.y * vec2(.7, .4); m *= smoothstep(.62 - vMG.x * .5, .80 - vMG.x * .42, soft(q * .75) * .6 + soft(q * 2.3 + 9.) * .4); }   // it grows in patches
      if (m > .01) { vec4 g = texture(mats, vec3(vP.xz * .55 + vP.y * .3, ${Paintbox.LAYER.moss}.)); m = smoothstep(.25, .62, m + (g.a - .5) * .5); alb = mix(alb, lin(g.rgb) * vec3(.95, .95, .8), m); }
      vec3 c = lit(alb, n, v, ao, vMG.y * (1. - m), .02 + vMG.y * .22 * (1. - m));
      #ifdef INSIDE
        if (vLit.x > .02) { float on = max(night, smoothstep(.95, .60, sky(vP))); c += (vLayer > 12.5 ? lin(t.rgb) * 1.5 : lin(t.rgb) * vTint.rgb * 2.4) * vLit.x * on; }
      #else
      if (night > 0. && vLit.x > .02) c += mix(vec3(1., .56, .22), vec3(1., .74, .44), vLit.y) * vLit.x * vLit.x * 3.0 * (.50 + .85 * clamp(dot(alb, vec3(.3, .6, .1)) * 14., 0., 1.)) * night;      // curtains and blinds show against the light behind them
      #endif
      gl_FragColor = vec4(show(mist(c)), 1.);
    }`, pits ? { defines: { PITS: 1 } } : inside ? { defines: { INSIDE: 1 } } : {});
  const leaf = (low, calm = false) => make(SWAY +  `
    attribute vec4 tint; attribute vec2 sway; varying vec3 vP, vN; varying vec2 vUv; varying vec4 vTint; varying float vGlow;
    void main() {
      vGlow = smoothstep(.15, .9, sway.x); vec4 w = modelMatrix * vec4(position, 1.); w.xyz = blown(w.xyz, sway.x, sway.y);
      #ifdef LOW
        w.y -= smoothstep(24. * thin, 38. * thin, distance(w.xz, cameraPosition.xz)) * 1.3;
        w.y -= (1. - smoothstep(${CLEARED[0]}, ${CLEARED[1]}, distance(w.xz, camp.xy))) * 1.3;           // nothing small grows where the tent is
      #endif
      vP = w.xyz; vN = normal; vUv = uv; vTint = vec4(tint.rgb * tint.rgb * 2., tint.a); gl_Position = projectionMatrix * viewMatrix * w;
    }`,  `
    uniform sampler2D leaves; varying vec3 vN; varying vec2 vUv; varying vec4 vTint; varying float vGlow;
    void main() {
      vec4 t = texture2D(leaves, vUv); vec2 dx = dFdx(vUv) * 2048., dy = dFdy(vUv) * 2048.;
      float a = t.a * (1. + max(0., .5 * log2(max(dot(dx, dx), dot(dy, dy)))) * .22);
      a = clamp((a - .42) / max(fwidth(t.a), .08) + .5, 0., 1.); if (a < .06) discard;
      for (int i = 0; i < 4; i++) { float k = pitHow[i].z; if (k <= 0.) continue; vec4 p = pits[i]; vec2 o = vP.xz - p.xy; float r = length(o); if (r < p.z * 1.2 && vP.y < p.w + 1.3 && r < p.z * pitEdge(atan(o.x, o.y), pitHow[i].x) * k) discard; }      // what grew where the ground has fallen in went down with it
      vec3 n = normalize(vN), v = normalize(cameraPosition - vP); if (dot(n, v) < 0.) n = normalize(n - 1.35 * dot(n, v) * v);
      vec3 alb = lin(t.rgb) * vTint.rgb; float ao = vTint.a, op = sky(vP), sh = sunlit(vP, n * .4) * people(vP), nl = dot(n, sunDir);
      ao *= underfoot(vP);
      #ifdef CALM
        vec3 glow = alb * vec3(1.12, 1.26, .42) * vGlow;
      #else
        vec3 glow = alb * vec3(1.55, 1.30, .42);
      #endif
      vec3 c = alb * (sunCol * sh * clamp(nl * .8 + .2, 0., 1.) + mix(gndCol, skyCol, n.y * .5 + .5) * op * ao);
      c += glow * sunCol * sh * (.30 * clamp(.45 - nl, 0., 1.) + .85 * pow(max(dot(-v, sunDir), 0.), 3.)) * mix(.55, 1., ao);
      c += alb * sunCol * .035 * op * ao;
      vec3 h = normalize(sunDir + v); c += sunCol * sh * .055 * pow(max(dot(n, h), 0.), 26.);
      c += skyCol * op * ao * .05 * pow(1. - abs(dot(n, v)), 3.);
      gl_FragColor = vec4(show(mist(c)), a);
    }`, { side: THREE.DoubleSide, alphaToCoverage: true, defines: { ...(low ? { LOW: 1 } : {}), ...(calm ? { CALM: 1 } : {}) } });
  const net = () => make( `
    varying vec3 vP; varying vec2 vUv; void main() { vP = position; vUv = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,  `
    varying vec2 vUv;
    void main() {
      vec2 d = vec2(vUv.x + vUv.y, vUv.x - vUv.y) * 21., w = fwidth(d), g = .5 - abs(fract(d) - .5), c = 1. - smoothstep(vec2(.075) - w * .6, vec2(.075) + w * .6, g);
      float a = mix(1. - (1. - c.x) * (1. - c.y), .30, smoothstep(.30, .80, max(w.x, w.y))); if (a < .02) discard;
      gl_FragColor = vec4(show(mist(vec3(.030, .032, .034) * (skyCol * sky(vP) + sunCol * sunlit(vP, vec3(0., .4, 0.)) * .35))), a * .92);
    }`, { transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const ground = () => make( `
    varying vec3 vP, vN; void main() { vP = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,
   `
    uniform mediump sampler2DArray mats; uniform sampler2D ground, campPic; uniform vec4 camp; uniform float water; varying vec3 vN;
    void main() {
      vec3 n = normalize(vN), v = normalize(cameraPosition - vP); vec4 g = texture2D(ground, vP.xz / land + .5); vec2 q = vP.xz;
      // a sinkhole (the dinosaur horde): the ground cracks, and then a piece of it is gone
      float crack = 0., mend = 0., lip = 0., sag = 0., fine = max(.005, .5 * (length(dFdx(q)) + length(dFdy(q))));
      for (int i = 0; i < 4; i++) {
        vec4 p = pits[i], h = pitHow[i]; if (p.z <= 0.) continue; vec2 o = q - p.xy; float r = length(o); if (r > p.z * 2.1) continue; float an = atan(o.x, o.y), R = p.z * pitEdge(an, h.x);
        if (h.z > 0. && r < R * h.z) discard;
        if (h.w > 0.) { mend = max(mend, h.w * (1. - smoothstep(R * 1.02, R * 1.16, r + (soft(q * 3.) - .5) * .16))); continue; }
        crack = max(crack, pitCracks(r, an, R, h.x, h.y, fine)); sag = max(sag, h.y * (1. - smoothstep(R * .4, R * 1.1, r))); lip = max(lip, h.z * (1. - smoothstep(R, R * 1.06, r)));
      }
      vec2 cd = q - camp.xy, ck = vec2(dot(cd, vec2(camp.z, -camp.w)), dot(cd, camp.wz)); vec4 cp = max(abs(ck.x), abs(ck.y)) < 3.2 ? textureLod(campPic, ck / 6.4 + .5, 0.) : vec4(1., 0., 0., 1.); g.r *= cp.r; g.g = max(g.g, cp.g * (.75 + .5 * soft(q * 2.1)));      // the campsite: shade under things, and dirt worn bare
      g.g = max(g.g, mend);
      float big = soft(q * .13) * .6 + soft(q * .41) * .4, wet = smoothstep(water + .75, water + .12, vP.y + (big - .5) * .5), out1 = smoothstep(45., 50., max(abs(q.x), abs(q.y))), steep = smoothstep(.76, .56, n.y) * mix(1., .45, out1);
      vec4 a = texture(mats, vec3(q * .34, ${Paintbox.LAYER.litter}.)), b = texture(mats, vec3(q * .46 + 3.3, ${Paintbox.LAYER.moss}.)), c = texture(mats, vec3(q * .36 + 7.7, ${Paintbox.LAYER.path}.)), d = texture(mats, vec3(q * .30, ${Paintbox.LAYER.mud}.));
      vec4 e = texture(mats, vec3((abs(n.x) > abs(n.z) ? vP.zy : vP.xy) * .22, ${Paintbox.LAYER.rock}.));
      float moss = max(smoothstep(.36, .66, g.b * .9 + big * .5 - .12), out1 * .92), path = g.g;
      vec4 w = vec4(1. - moss, moss, path * 2.6, 0.) * vec4(1. - path * .92, 1. - path * .95, 1., 1.); w *= 1. - wet; w.w = wet * 2.;
      w += vec4(a.a, b.a, c.a, d.a) * .34 * smoothstep(0., .12, w); float top = max(max(w.x, w.y), max(w.z, w.w)) - .40; w = max(w - top, 0.); w *= w; w /= dot(w, vec4(1.));
      vec4 t = a * w.x + b * w.y + c * w.z + d * w.w; t = mix(t, e * vec4(.72, .74, .62, 1.), steep * .8);
      vec3 alb = lin(t.rgb) * mix(.72, 1.22, big) * mix(vec3(1.), vec3(.55, .52, .5), wet * .8) * mix(1., .72, out1);
      alb *= 1. - .25 * sag; alb = mix(alb, vec3(.010, .008, .006), crack * .9); alb = mix(alb, alb * .6, lip * .7); alb *= 1. - .22 * mend;
      #ifndef CHEAP
        vec3 px = dFdx(vP), py = dFdy(vP), r1 = cross(py, n), r2 = cross(n, px); float det = dot(px, r1), near = 1. - smoothstep(5., 16., distance(vP, cameraPosition));
        if (near > 0.) {
          vec2 qx = dFdx(q), qy = dFdy(q); float e = max(.0056, .5 * (length(qx) + length(qy))), h0 = dot(w, vec4(a.a, b.a, c.a, d.a)); vec2 E = vec2(e, 0.);
          #define HIGH(o) dot(w, vec4(texture(mats, vec3((q + o) * .34, LIT)).a, texture(mats, vec3((q + o) * .46 + 3.3, MOS)).a, texture(mats, vec3((q + o) * .36 + 7.7, PAT)).a, texture(mats, vec3((q + o) * .30, MUD)).a))
          float hu = (HIGH(E.xy) - h0) / e, hv = (HIGH(E.yx) - h0) / e; n = normalize(abs(det) * n - sign(det) * (dot(vec2(hu, hv), qx) * r1 + dot(vec2(hu, hv), qy) * r2) * .05 * near);
        }
      #endif
      float gloss = wet * .62;
      gl_FragColor = vec4(show(mist(lit(alb, n, v, g.r * mix(.68, 1.05, t.a), gloss, .015 + wet * .045))), 1.);
    }`, { extra: { water: { value: 0 } }, defines: { LIT: Paintbox.LAYER.litter + '.', MOS: Paintbox.LAYER.moss + '.', PAT: Paintbox.LAYER.path + '.', MUD: Paintbox.LAYER.mud + '.' } });
  const paint = (marks = null) => make( `
    attribute vec4 tint; varying vec3 vP, vN; varying vec2 vUv; varying vec4 vC;
    void main() { vP = position; vN = normal; vUv = uv; vC = vec4(tint.rgb * tint.rgb * 2., tint.a); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); gl_Position.z -= .0006 * gl_Position.w; }`,
   `
    uniform sampler2D splats; varying vec3 vN; varying vec2 vUv; varying vec4 vC;
    #ifdef MARKS
      uniform sampler2D marks;
    #endif
    void main() {
      #ifdef MARKS
      float f = texture2D(marks, vUv).r, w
      #else
      vec2 l = fract(vUv * vec2(4., 2.)) * 2. - 1.;             // where we are in this splat. Its corners stay empty, so it is never a square from far away
      float f = texture2D(splats, vUv).r - smoothstep(.72, 1.02, length(l)) * .7, w
      #endif
      = max(fwidth(f), .012), a = smoothstep(.5 - w, .5 + w, f);
      #ifdef MARKS                                          // too far away to make out the pattern: a print is just a faint shape
        vec2 dx = dFdx(vUv) * vec2(1024., 512.), dy = dFdy(vUv) * vec2(1024., 512.); a = mix(a, f, smoothstep(1.2, 4.5, .5 * log2(max(dot(dx, dx), dot(dy, dy))))) * vC.a;
      #endif
      if (a < .02) discard;
      for (int i = 0; i < 4; i++) { vec4 p = pits[i]; float k = pitHow[i].z; if (k <= 0. || abs(vP.y - p.w) > .3 || vN.y < .7) continue; vec2 o = vP.xz - p.xy; float r = length(o); if (r < p.z * 1.2 && r < p.z * pitEdge(atan(o.x, o.y), pitHow[i].x) * k) discard; }      // paint on a piece of street that has fallen in is gone with it
      vec3 n = normalize(vN), v = normalize(cameraPosition - vP), px = dFdx(vP), py = dFdy(vP), r1 = cross(py, n), r2 = cross(n, px); float det = dot(px, r1), rise = 1. - pow(1. - clamp((f - .47) / .5, 0., 1.), 3.);
      n = normalize(abs(det) * n - sign(det) * (dFdx(rise) * r1 + dFdy(rise) * r2) * .035);
      #ifdef MARKS                                          // sauce shines less than paint does, or it turns blue under a blue sky
        gl_FragColor = vec4(show(mist(lit(vC.rgb, n, v, 1., .62, .045) + vC.rgb * vec3(.16, .10, .02))), a);
      #else
        gl_FragColor = vec4(show(mist(lit(vC.rgb, n, v, 1., .78, .16) + vC.rgb * .10)), a);
      #endif
    }`, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...(marks ? { defines: { MARKS: 1 }, extra: { marks: { value: marks } } } : {}) });
  const dabs = o => o.person ? 7 : 3, GLASS_AT = '.18';
  const toy = (o = {}) => make( `
    #include <common>
    #include <skinning_pars_vertex>
    attribute vec4 tint; varying vec3 vP, vN, vRest; varying vec4 vTint; varying vec2 vUv; varying float vSmall;
    #if defined(FUR) || defined(SCALES)
      varying vec3 vRestN;
    #endif
    void main() {
      #if defined(FUR) || defined(SCALES)
        vRestN = normal;
      #endif
      vRest = position; vTint = vec4(tint.rgb * tint.rgb * 2., tint.a);
      #ifdef PICTURE
        vUv = uv;
      #endif
      vec3 objectNormal = normal, transformed = position;
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <skinning_vertex>
      #ifdef USE_INSTANCING
        transformed = (instanceMatrix * vec4(transformed, 1.)).xyz; objectNormal = mat3(instanceMatrix) * objectNormal;
      #endif
      vec4 w = modelMatrix * vec4(transformed, 1.); vP = w.xyz; vN = mat3(modelMatrix) * objectNormal; gl_Position = projectionMatrix * viewMatrix * w; vSmall = gl_Position.w / projectionMatrix[1][1];
    }`,  `
    varying vec3 vN, vRest; varying float vSmall;
    #if defined(FUR) || defined(SCALES)
      varying vec3 vRestN;
    #endif
    #ifdef SCALES
      float scaly(vec2 p) { vec2 a = vec2(1., 1.7320508), g1 = mod(p, a) - a * .5, g2 = mod(p - a * .5, a) - a * .5, g = dot(g1, g1) < dot(g2, g2) ? g1 : g2; return 1. - smoothstep(.10, .26, dot(g, g)); }
    #endif
    uniform vec4 team; varying vec4 vTint; varying vec2 vUv; uniform vec4 marks[DABS]; uniform vec3 markCol[DABS]; uniform float rim, glow, safe; uniform vec3 rimCol; uniform sampler2D picture; uniform vec2 veil;
    void main() {
      vec3 n = normalize(vN), v = normalize(cameraPosition - vP), alb = vTint.rgb; float gloss = vTint.a;
      #ifdef DOUBLE_SIDED
        if (!gl_FrontFacing) n = -n;
      #endif
      #ifdef PERSON                                       // veil: how far he is gone (x), and whether whoever looks is on his side (y): then only his outline stays. To anybody else he turns into glass (cloak, below)
        if (veil.x > 0. && veil.y > .5) { float stays = mix(1., .10 + .84 * pow(1. - max(dot(n, v), 0.), 1.5), veil.x); if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) >= stays) discard; }
      #endif
      #ifdef PICTURE
        vec4 pic = texture2D(picture, vUv); gloss = .22;
        #ifdef TINTED
          alb *= lin(pic.rgb); gloss = vTint.a;
        #else
          alb = lin(pic.rgb);
        #endif
        #ifndef FILLED
          if (pic.a < .02) discard;
        #endif
      #endif
      #ifdef FUR                                          // short fur: fine streaks, lying from nose to tail, and down the legs
        float dot1 = max(length(dFdx(vRest)), length(dFdy(vRest))), away = 1. - smoothstep(.0011, .0026, dot1), coarse = 1. - smoothstep(.0045, .0100, dot1);
        if (coarse > 0.) {
          vec3 q = vRest, k = pow(abs(normalize(vRestN)), vec3(12.)); k /= k.x + k.y + k.z; float leg = smoothstep(.40, .30, q.y), wave = soft(q.zy * 9.) * .05;
          #define LIE(a, b) ((soft(vec2((a) * 260., (b) * 30.)) * .58 + soft(vec2((a) * 470. + 5., (b) * 52.)) * .42 - .5) * away + (soft(vec2((a) * 74. + 3., (b) * 13.)) - .5) * coarse * mix(.9, .40, away))      // single hairs from close by, locks of hair from farther away
          float f = LIE(q.y + wave, q.z) * k.x * (1. - leg) + LIE(q.z, q.y) * k.x * leg + LIE(q.x + wave, q.z) * k.y + LIE(q.x + wave * .5, q.y) * k.z;
          vec3 px = dFdx(vP), py = dFdy(vP), r1 = cross(py, n), r2 = cross(n, px); float det = dot(px, r1); float hair = 1. - smoothstep(.2, .3, gloss); n = normalize(abs(det) * n - sign(det) * (dFdx(f) * r1 + dFdy(f) * r2) * .0026 * hair); alb *= 1. + .52 * f * hair;
        }
      #endif
      #ifdef SCALES                                       // a reptile's hide: small round scales, set like cobblestones. From far away they melt into one skin
        float grainS = max(length(dFdx(vRest)), length(dFdy(vRest))) * SCALES, closeS = (1. - smoothstep(.20, .50, grainS)) * smoothstep(.02, .06, gloss) * (1. - smoothstep(.45, .60, gloss));
        if (closeS > 0.) {
          vec3 qS = vRest * SCALES, kS = pow(abs(normalize(vRestN)), vec3(8.)); kS /= kS.x + kS.y + kS.z; float fS = scaly(qS.zy) * kS.x + scaly(qS.xz) * kS.y + scaly(qS.xy) * kS.z;
          vec3 scX = dFdx(vP), scY = dFdy(vP), scA = cross(scY, n), scB = cross(n, scX); float scD = dot(scX, scA); n = normalize(abs(scD) * n - sign(scD) * (dFdx(fS) * scA + dFdy(fS) * scB) * BUMP * closeS); alb *= 1. + (fS - .60) * .42 * closeS; gloss += fS * .12 * closeS;
        }
      #endif
      #ifdef PERSON                                       // when he looks small on the screen, his clothes take on his own color, so you can find him among the leaves
        alb = mix(alb, team.rgb, team.a * smoothstep(8., 12.5, vSmall) * smoothstep(1.47, 1.42, vRest.y) * mix(.30, 1., smoothstep(.78, .90, vRest.y)));
      #endif
      #ifdef MARKED
        for (int i = 0; i < DABS; i++) {
          if (marks[i].w <= 0.) continue;
          vec3 d = vRest - marks[i].xyz; float r = length(d) / marks[i].w; if (r > 1.7) continue; vec3 u = d / max(length(d), .001);
          float f = 1.02 - r + .20 * sin(u.x * 9. + u.y * 5. + float(i)) * sin(u.y * 8. - u.z * 6.) + .14 * sin(u.z * 13. + u.x * 11.), a = smoothstep(-.02, .05, f);
          alb = mix(alb, markCol[i], a); gloss = mix(gloss, .8, a);
        }
      #endif
      vec3 c = lit(alb, n, v, 1., gloss, .03 + gloss * .12);
      c += rimCol * rim * pow(1. - max(dot(n, v), 0.), 2.6) * smoothstep(-.22, -.02, dot(n, v)) * (.35 + .65 * max(n.y * .5 + .5, 0.)) * mix(1., .09 + .91 * clamp(glow * 3., 0., 1.), night);      // that soft edge is daylight: at night only what glows by itself keeps it
      c += alb * glow;
      #ifdef SHINE                                        // eyes that throw the light back at you in the dark, the way a spider's do. (Nothing else on her is that glossy)
        float eyeS = smoothstep(.85, .89, gloss), atS = pow(max(dot(n, v), 0.), 2.); c += SHINE * night * eyeS * (smoothstep(.008, .030, max(vTint.r, vTint.g)) * (.35 + .65 * atS) + (.05 + 1.1 * smoothstep(.92, .94, gloss) * step(gloss, .97)) * atS);      // the ring around the black of her two big eyes, and all of the small ones
      #endif
      c += rimCol * safe * (.25 + pow(1. - max(dot(n, v), 0.), 1.6) * 1.6);
      #ifdef PERSON
        c = mix(c, c * .35 + rimCol * .55 + .12, veil.x * veil.y * .75);
        c = mix(c, rimCol * (.30 + 1.5 * pow(1. - max(dot(n, v), 0.), 1.5)) * (1. - .45 * night), (1. - veil.y) * smoothstep(0., ${GLASS_AT}, veil.x));      // on his way to glass: first he lights up in his own color. From there on cloak draws him
      #endif
      #if defined(PICTURE) && !defined(FILLED)
        gl_FragColor = vec4(show(mist(c)), pic.a);
      #else
        gl_FragColor = vec4(show(mist(c)), 1.);
      #endif
    }`, {
    extra: { marks: { value: Array.from({ length: dabs(o) }, () => new THREE.Vector4(0, 0, 0, 0)) }, markCol: { value: Array.from({ length: dabs(o) }, () => V3()) }, rim: { value: o.rim ?? .25 }, rimCol: { value: V3(...(o.rimCol || [.75, .95, .9])) }, glow: { value: o.glow || 0 }, safe: { value: 0 }, team: { value: new THREE.Vector4(0, 0, 0, 0) }, picture: { value: o.picture || null }, veil: { value: new THREE.Vector2(0, 0) }, ...o.share },
    defines: { DABS: dabs(o), ...(o.person ? { PERSON: 1 } : {}), ...(o.marked ? { MARKED: 1 } : {}), ...(o.fur ? { FUR: 1 } : {}), ...(o.shine ? { SHINE: o.shine } : {}), ...(o.scales ? { SCALES: Number(o.scales).toFixed(1), BUMP: (o.bump || .0016).toFixed(5) } : {}), ...(o.picture ? { PICTURE: 1 } : {}), ...(o.filled ? { FILLED: 1 } : {}), ...(o.tinted ? { TINTED: 1 } : {}) },
    transparent: !!o.picture && !o.filled, side: o.both ? THREE.DoubleSide : THREE.FrontSide,
    ...(o.picture && !o.filled ? { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 } : {}),
  });
  const seen = { value: null }, real = { value: 1 }; let stamp = -1, tried = false, origin = null;
  function behind(R) {
    if (!real.value || R.getRenderTarget() || R.info.render.frame === stamp) return; const cv = R.domElement, gl = R.getContext(), t = seen.value;
    if (!t || t.image.width !== cv.width || t.image.height !== cv.height) { t?.dispose(); const n = new THREE.FramebufferTexture(cv.width, cv.height); n.magFilter = n.minFilter = THREE.LinearFilter; n.generateMipmaps = false; seen.value = n; }
    if (!tried) gl.getError(); R.copyFramebufferToTexture(origin ||= new THREE.Vector2(), seen.value); if (!tried) { tried = true; if (gl.getError()) { real.value = 0; return; } } stamp = R.info.render.frame;
  }
  const cloak = share => make( `
    #include <common>
    #include <skinning_pars_vertex>
    varying vec3 vP, vN, vNv; varying vec2 vBend;
    void main() { vec3 objectNormal = normal, transformed = position;
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <skinning_vertex>
      vec4 w = modelMatrix * vec4(transformed, 1.); vP = w.xyz; vN = mat3(modelMatrix) * objectNormal; vNv = mat3(viewMatrix) * vN; gl_Position = projectionMatrix * viewMatrix * w;
      vBend = vec2(projectionMatrix[0][0], projectionMatrix[1][1]) * .5 / max(gl_Position.w, .3); }`,  `
    varying vec3 vN, vNv; varying vec2 vBend; uniform sampler2D view; uniform float real, faint; uniform vec2 veil; uniform vec3 rimCol; uniform vec4 how, glassy;
    void main() {
      vec3 n = normalize(vN), v = normalize(cameraPosition - vP); float ndv = max(dot(n, v), 0.), edge = pow(1. - ndv, 1.5);
      float flick = .72 + .28 * sin(time * 53. + vP.y * 37.) * sin(time * 31.7 - vP.y * 11.), lit = max(1. - smoothstep(${GLASS_AT}, .9, veil.x), how.x * flick);
      vec3 glow = show(mist(rimCol * (.30 + 1.5 * edge) * (1. - .45 * night))), c = glow;
      if (real > .5) {
        vec2 at = gl_FragCoord.xy / vec2(textureSize(view, 0)), dir = normalize(vNv).xy; float wob = soft(vP.xy * 6. + vec2(time * .9, -time * 1.4)) + soft(vP.zy * 6.7 - vec2(time * 1.1, time * .8)) - 1.;
        vec2 off = (dir * (glassy.y + edge) + vec2(wob, -wob) * .30) * glassy.x * (1. + glassy.z * how.y) * vBend;
        c = vec3(texture2D(view, clamp(at + off * 1.10, .001, .999)).r, texture2D(view, clamp(at + off, .001, .999)).g, texture2D(view, clamp(at + off * .90, .001, .999)).b);
        c += glassy.w * (pow(1. - ndv, 3.) * show(mirror(v, n, 3.)) * (1. - .85 * night) + pow(1. - ndv, 2.5) * vec3(.16, .20, .27) * night);      // what a glass catches of the sky, along his outline. At night, of the moon: without that nobody could find him at all
        c += pow(1. - ndv, 2.) * faint * vec3(.20, .25, .22) * (1. - smoothstep(.06, .42, dot(c, vec3(.3, .6, .1)))) * (1. - night);      // and by day, in the thick of the jungle, there is no sky to catch either: a faint light of its own, only where it is dark behind him
      } else if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) >= max(lit, .04 + .30 * edge * edge)) discard;
      gl_FragColor = vec4(mix(c, glow, lit), 1.);
    }`, { transparent: true, blending: THREE.NoBlending, extra: { view: seen, real, faint: { value: GIFT.glass.faint }, veil: share.veil, rimCol: share.rimCol, how: { value: new THREE.Vector4(0, 0, 0, 0) }, glassy: { value: new THREE.Vector4(GIFT.glass.bend, GIFT.glass.middle, GIFT.glass.stir, GIFT.glass.shine) } } });
  const glass = (col = [.55, .85, .9], base = .10) => make( `
    #include <common>
    #include <skinning_pars_vertex>
    varying vec3 vP, vN;
    void main() { vec3 objectNormal = normal, transformed = position;
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <skinning_vertex>
      vec4 w = modelMatrix * vec4(transformed, 1.); vP = w.xyz; vN = mat3(modelMatrix) * objectNormal; gl_Position = projectionMatrix * viewMatrix * w; }`,  `
    varying vec3 vN; uniform vec3 color; uniform float base;
    void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vP); if (dot(n, v) < 0.) n = -n; float f = pow(1. - max(dot(n, v), 0.), 3.); vec3 h = normalize(sunDir + v);
      vec3 c = mirror(v, n, .6) * (.35 + f) * 1.6 + color * base * skyCol + sunCol * pow(max(dot(n, h), 0.), 220.) * .8; gl_FragColor = vec4(show(mist(c)), clamp(base + f * .55 + dot(c, vec3(.12)), 0., .9)); }`,
  { transparent: true, depthWrite: false, side: THREE.DoubleSide, extra: { color: { value: V3(...col) }, base: { value: base } } });
  const water = ({ clear = [.11, .19, .10], deep = [.018, .085, .070], foam = 1, glow = 0 } = {}) => make( `
    attribute vec3 flow; varying vec3 vP; varying vec2 vUv; varying vec3 vFlow;
    void main() { vP = position; vUv = uv; vFlow = flow; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,
   `
    uniform vec3 clearCol, deepCol; uniform float froth, glow; varying vec2 vUv; varying vec3 vFlow;                   // flow: depth of water here, how fast, how foamy
    float waves(vec2 q) {                                   // ripples of three sizes, all carried along by the current
      float t = time * vFlow.y; q += (vec2(soft(q * .6 - vec2(0., t * .5)), soft(q * .6 + 7. - vec2(0., t * .5))) - .5) * .9;
      return soft(q * vec2(2.1, 1.0) - vec2(0., t * 1.3)) * .42 + soft(q * vec2(4.7, 2.6) + vec2(t * .3, -t * 2.6)) * .30 + soft(q * vec2(10.5, 6.6) - vec2(t * .5, t * 5.)) * .17 + soft(q * vec2(21., 15.) + vec2(t * .8, -t * 9.)) * .08;
    }
    void main() {
      vec3 v = normalize(cameraPosition - vP); vec2 q = vUv; float e = .035, h = waves(q), far = distance(cameraPosition, vP);
      vec3 n = normalize(vec3((h - waves(q + vec2(e, 0.))) / e * .050, 1., (h - waves(q + vec2(0., e))) / e * .050)); n = normalize(mix(n, vec3(0., 1., 0.), smoothstep(8., 40., far) * .75));
      float depth = vFlow.x, op = sky(vP), sh = sunlit(vP, vec3(0., .5, 0.)) * people(vP), fr = .02 + .98 * pow(1. - max(dot(n, v), 0.), 5.);
      vec3 deep = mix(clearCol, deepCol, smoothstep(.05, .8, depth)) * (skyCol * op + sunCol * sh * .55);
      vec3 c = deep + clearCol * glow * night * (.7 + .6 * h); c = mix(c, mirror(v, n, 2.3) * .9, clamp(fr * 1.05 + .035, 0., 1.));
      vec3 hv = normalize(sunDir + v); c += sunCol * sh * pow(max(dot(n, hv), 0.), 260.) * 3.2;
      float shore = 1. - smoothstep(.0, .16, depth), lace = soft(q * vec2(5., 3.) - vec2(0., time * vFlow.y * 1.2)) * .6 + soft(q * vec2(11., 7.) - vec2(0., time * vFlow.y * 1.6)) * .4;
      float foam = smoothstep(.54, .76, lace + shore * .20 + vFlow.z * .55 - .06); foam *= clamp(shore * .75 + vFlow.z * 1.3, 0., 1.) * froth;
      c = mix(c, vec3(.80, .88, .84) * (skyCol * op * .80 + sunCol * sh * .38), foam * .72);
      float a = clamp(smoothstep(0., .65, depth) * .60 + .20 + fr * .7 + foam + smoothstep(3.2, 4.6, depth), 0., 1.) * smoothstep(-.02, .035, depth);
      gl_FragColor = vec4(show(mist(c)), a);
    }`, { transparent: true, depthWrite: false, extra: { clearCol: { value: V3(...clear) }, deepCol: { value: V3(...deep) }, froth: { value: foam }, glow: { value: glow } } });
  const falls = () => make( `
    varying vec3 vP; varying vec2 vUv; void main() { vP = position; vUv = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,
   `
    varying vec2 vUv; uniform float shift;
    void main() {
      float t = time * 1.0 + shift * 7., y = vUv.y, x = vUv.x + shift;
      float s = soft(vec2(x * 13., y * 1.5 + t * 2.1)) * .5 + soft(vec2(x * 34., y * 2.6 + t * 3.0)) * .32 + soft(vec2(x * 80., y * 5. + t * 4.2)) * .18;
      float edge = smoothstep(0., .13, vUv.x) * smoothstep(1., .87, vUv.x), base = smoothstep(.28, 0., y), a = smoothstep(.30, .62, s + base * .30) * edge;
      vec3 c = mix(vec3(.30, .46, .44), vec3(.92, 1., .98), smoothstep(.38, .72, s + base * .22)) * (skyCol * 1.05 + sunCol * .30);
      gl_FragColor = vec4(show(mist(c)), clamp(a * .90 + .14 * edge, 0., 1.));
    }`, { transparent: true, depthWrite: false, side: THREE.DoubleSide, extra: { shift: { value: 0 } } });
  const shaft = () => make( `
    attribute vec4 seat; varying vec3 vP; varying vec2 vUv; varying float vSeed; uniform vec3 sunDir;
    void main() {                                           // each shaft turns around its own length to face you
      vec3 foot = seat.xyz, side = normalize(cross(sunDir, cameraPosition - foot));
      vP = foot + sunDir * position.y + side * position.x * seat.w; vUv = uv; vSeed = seat.x * 1.7 + seat.z; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
    }`,  `
    varying vec2 vUv; varying float vSeed;
    void main() {
      float x = vUv.x * 2. - 1., s = vSeed + time * .05, streak = .62 + .22 * sin(x * 7. + s * 3.) + .16 * sin(x * 17. - s * 5.);
      float a = pow(max(1. - x * x, 0.), 1.6) * smoothstep(0., .16, vUv.y) * smoothstep(1., .55, vUv.y) * streak * smoothstep(1.4, 6., distance(vP, cameraPosition));
      vec3 d = normalize(vP - cameraPosition); a *= .30 + .95 * pow(max(dot(d, sunDir), 0.), 2.);
      gl_FragColor = vec4(mix(vec3(1., .88, .58) * .155, vec3(.42, .60, 1.) * .034, night) * a, 1.);      // by night: thin moonbeams
    }`.replace('SUN', ''), { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const heavens = (more = {}) => make( `
    varying vec3 vP; void main() { vP = position + cameraPosition; vec4 p = projectionMatrix * viewMatrix * vec4(vP, 1.); gl_Position = p.xyww; }`,
   `
    uniform vec3 heaven; uniform float sunTop;
    #define MOON .036
    ${more.head || ''}
    // stars: one in every few cells of the sky. None is ever smaller than a dot on the screen, so they do not flicker when you turn your head
    float star(vec3 d) {
      vec3 q = d * 64., i = floor(q); float h = h2(i.xy + i.z * 19.19); if (h < .84) return 0.;
      vec3 o = vec3(h2(i.yz + 3.1), h2(i.zx + 7.7), h2(i.xy + 1.3)) - .5; float r = max(.085, length(fwidth(q)) * .75), l = length(fract(q) - .5 - o * .5), big = (h - .84) / .16;
      return smoothstep(r, r * .25, l) * (.085 * .085) / (r * r) * (.35 + 4. * big * big) * (.8 + .2 * sin(time * (1.5 + h * 6.) + h * 50.));
    }
    void main() {
      vec3 d = normalize(vP - cameraPosition); ${more.first || ''} float s = max(dot(d, sunDir), 0.), out_ = sunCol.x / sunTop;                // out_: 1 on a clear day, 0 when the storm hides the sun
      vec3 c = mix(fogCol * 1.15, heaven, smoothstep(-.02, .60, d.y)); c = mix(c, fogSun * 1.6, .55 * pow(s, 4.));
      if (night > 0.) {                                     // a full moon where the sun would be, and the stars
        float a = sqrt(max(2. * (1. - dot(d, sunDir)), 0.)), w = fwidth(a), disc = 1. - smoothstep(MOON - w, MOON + w, a);
        vec3 mx = normalize(cross(sunDir, vec3(0., 1., 0.))), my = cross(mx, sunDir); vec2 mq = vec2(dot(d, mx), dot(d, my)) / MOON;
        float seas = smoothstep(.40, .62, soft(mq * 1.9 + 3.7) * .65 + soft(mq * 4.3 + 9.1) * .35), limb = sqrt(max(1. - dot(mq, mq), 0.));
        c += star(d) * vec3(.85, .92, 1.) * 2.4 * smoothstep(-.01, .22, d.y) * (1. - disc) * out_;
        c += vec3(.40, .52, .80) * (pow(s, 900.) * .8 + pow(s, 60.) * .09) * out_;                     // its glow in the air
        c = mix(c, vec3(1.9, 1.86, 1.70) * mix(1., .60, seas) * (.70 + .30 * limb), disc * out_);
      } else c += (vec3(6., 5., 3.2) * pow(s, 320.) + vec3(1.2, 1., .6) * pow(s, 24.)) * out_;
      ${more.last || ''}
      gl_FragColor = vec4(show(hazed(c, d, 1e4)), 1.);
    }`, { side: THREE.BackSide, depthWrite: false, extra: more.extra });
  const specks = () => make( `
    attribute vec4 tint; attribute vec2 kind; varying vec3 vP; varying vec4 vTint; varying float vKind; uniform float tall;
    void main() { vP = position; vTint = vec4(tint.rgb * tint.rgb * 2., tint.a); vKind = kind.y; vec4 m = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; gl_PointSize = clamp(kind.x * tall / max(-m.z, .05), 1., 240.); }`,
   `
    varying vec4 vTint; varying float vKind;
    void main() {
      vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1.) discard; float a = vTint.a, op = sky(vP); vec3 c;
      if (vKind > 1.5) {                                                      // a leaf, turning as it falls
        float s = fract(vKind), w = s * 6.283 + time * (.6 + s * 1.6), k = .44 * (.3 + .7 * abs(sin(time * 1.4 + s * 20.))); q = mat2(cos(w), sin(w), -sin(w), cos(w)) * q; float half1 = k * (1. - q.x * q.x); if (abs(q.y) > half1) discard;
        c = vTint.rgb * (skyCol * op + sunCol * .6 * sunlit(vP, vec3(0.))) * (.75 + .5 * smoothstep(0., half1, abs(q.y)));
      }
      else if (vKind < .5) { a *= (1. - r) * (1. - r); c = vTint.rgb * (skyCol * op * .8 + sunCol * .5 * sunlit(vP, vec3(0.))); }      // soft puff
      else { vec3 n = vec3(q.x, -q.y, sqrt(1. - r)); a *= smoothstep(1., .72, r); c = vTint.rgb * (skyCol * op + sunCol * .55 * sunlit(vP, vec3(0.)) * (.4 + .6 * n.y)) + vec3(1.2) * pow(max(dot(n, normalize(vec3(.4, .7, .6))), 0.), 24.) * op; }  // round droplet
      gl_FragColor = vec4(show(mist(c)), a);
    }`, { transparent: true, depthWrite: false, extra: { tall: { value: 600 } } });
  const halo = () => make( `
    varying vec3 vP; varying vec2 vUv; uniform float size; uniform vec3 at;
    void main() { vUv = position.xy; vec3 r = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), u = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); vP = at + (r * position.x + u * position.y) * size; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`,
   `
    varying vec2 vUv; uniform vec3 color; uniform float power;
    void main() { float r = length(vUv); if (r > 1.) discard; float q = atan(vUv.y, vUv.x), a = pow(1. - r, 1.9), ray = .62 + .38 * sin(q * 7. + time * .7) * sin(q * 4. - time * .5 + 1.) * smoothstep(.05, .45, r); gl_FragColor = vec4(color * a * ray * power, 1.); }`,
  { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, extra: { size: { value: 1 }, at: { value: V3() }, color: { value: V3(1, .9, .5) }, power: { value: .5 } } });
  const COLORS = ['sunCol', 'skyCol', 'gndCol', 'fogCol', 'fogSun', 'heaven'];
  function day(d) { for (const k of COLORS) U[k].value.set(...d[k]); U.toe.value.set(...(d.toe || [-.002, .006, .010])); U.fogAmt.value = d.fogAmt; U.sunTop.value = d.sunCol[0]; U.land.value = d.land; U.decks.value.set(...((typeof Here === 'undefined' ? null : Here)?.SHADE || [0, 0, 0])); U.night.value = d.night ? 1 : 0; SUN.set(...d.sun).normalize(); aim(d.span); }
  let lights = [];
  const glows = list => list.map(([x, y, z, r]) => ({ x, y, z, r, col: MUSHROOM })), unlit = (l, c) => { l.set(0, -99, 0, .1); c.set(0, 0, 0); };
  function lamps(list) { lights = []; U.lamps.value.forEach((l, i) => { const q = list[i], c = U.lampCol.value[i]; if (q) { l.set(q.x, q.y, q.z, q.r); c.set(...q.col); } else unlit(l, c); }); }
  function shine(eye, more = []) {
    const all = [...lights, ...more], { x: one, y: two } = U.decks.value, deck = y => one ? (y > one - .28) + (y > two - .28) : 0; for (const q of all) q.far = Math.max(0, Math.hypot(q.x - eye.x, q.y - eye.y, q.z - eye.z) - Math.abs(q.r)) + (q.r > 0 && deck(q.y) !== deck(eye.y) ? 9 : 0); all.sort((a, b) => a.far - b.far); const edge = all.length > 8 ? all[8].far : 0;
    U.lamps.value.forEach((l, i) => { const q = all[i], c = U.lampCol.value[i]; if (!q) return unlit(l, c); l.set(q.x, q.y, q.z, q.r); c.set(...q.col).multiplyScalar((q.k ?? 1) * (edge > 0 ? clamp((edge - q.far) / Math.max(edge * .3, 4)) : 1)); });
  }
  let sun = null; const sunCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 170);
  function aim(span) {
    const cam = sunCam; cam.left = cam.bottom = -span; cam.right = cam.top = span; cam.updateProjectionMatrix(); cam.position.copy(SUN).multiplyScalar(85); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
    U.sunStep.value = .115 / (span * 2); U.sunMat.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
  }
  function sunCamera(size) {
    const depth = new THREE.DepthTexture(size, size, THREE.UnsignedIntType);
    depth.compareFunction = THREE.LessEqualCompare; depth.minFilter = depth.magFilter = THREE.LinearFilter;
    const rt = new THREE.WebGLRenderTarget(size, size, { depthTexture: depth, format: THREE.RedFormat, type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const flat = new THREE.ShaderMaterial({ vertexShader: 'void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(1.);}', side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
    const cut = new THREE.ShaderMaterial({ vertexShader: `uniform vec4 camp;uniform float campHigh;varying vec2 vUv;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);if(w.y<campHigh+1.5)w.y-=(1.-smoothstep(${CLEARED[0]},${CLEARED[1]},distance(w.xz,camp.xy)))*1.3;gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: 'uniform sampler2D leaves;varying vec2 vUv;void main(){if(texture2D(leaves,vUv).a<.4)discard;gl_FragColor=vec4(1.);}', uniforms: { leaves: U.leaves, camp: U.camp, campHigh: U.campHigh }, side: THREE.DoubleSide });
    U.sunMap.value = depth;
    return { cam: sunCam, rt, flat, cut };
  }
  function bakeSun(renderer, scene, size = 0) {
    const { cam, rt, flat, cut } = sun ||= sunCamera(size), keep = renderer.getRenderTarget(), auto = renderer.autoClear;
    renderer.setRenderTarget(rt); renderer.autoClear = false; renderer.clear();
    scene.overrideMaterial = flat; cam.layers.set(1); renderer.render(scene, cam);
    scene.overrideMaterial = cut; cam.layers.set(2); renderer.render(scene, cam);
    scene.overrideMaterial = null; renderer.setRenderTarget(keep); renderer.autoClear = auto;
  }
  function bakeMirror(renderer, scene, x, y, z, size = 128) {
    const rt = new THREE.WebGLCubeRenderTarget(size, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cam = new THREE.CubeCamera(.1, 200, rt);
    cam.position.set(x, y, z); cam.update(renderer, scene); rt.texture.giveBack = () => rt.dispose(); return U.env.value = rt.texture;
  }
  let blank = null; function blankMirror() {
    if (blank) { U.env.value = blank; return; } const c = sheet(4, 4, x => { x.fillStyle = '#5b7a62'; x.fillRect(0, 0, 4, 4); }), t = blank = new THREE.CubeTexture([c, c, c, c, c, c]); t.needsUpdate = true; U.env.value = t;
  }
  let desk, lens, daylight = null; function snap(R, thing, eye, target, high, W, H, back = '#D8E4C4') {
    const dark = daylight?.();
    desk ||= new THREE.Scene(); desk.matrixAutoUpdate = false; lens ||= new THREE.PerspectiveCamera(20, 1, .05, 60); const film = new THREE.WebGLRenderTarget(W, H, { samples: 4 }), home = thing.parent, seen = thing.visible, old = new THREE.Color(), oldA = R.getClearAlpha(), px = new Uint8Array(W * H * 4); R.getClearColor(old);
    lens.fov = 2 * Math.atan(high / 2 / eye.distanceTo(target)) * 180 / Math.PI; lens.aspect = W / H; lens.position.copy(eye); lens.up.set(0, 1, 0); if (Math.abs(eye.x - target.x) + Math.abs(eye.z - target.z) < 1e-3) lens.up.set(0, 0, -1); lens.lookAt(target); lens.updateProjectionMatrix(); lens.updateMatrixWorld();
    desk.add(thing); thing.visible = true; R.setRenderTarget(film); R.setClearColor(back, 1); R.clear(); R.render(desk, lens); R.readRenderTargetPixels(film, 0, 0, W, H, px); R.setRenderTarget(null); R.setClearColor(old, oldA); desk.remove(thing); if (home) home.add(thing); thing.visible = seen; film.dispose(); dark?.();
    return sheet(W, H, c => { const im = c.createImageData(W, H); for (let j = 0; j < H; j++) im.data.set(px.subarray((H - 1 - j) * W * 4, (H - j) * W * 4), j * W * 4); for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; c.putImageData(im, 0, 0); });
  }
  return { U, COLORS, day, glows, lamps, shine, make, solid, leaf, net, ground, paint, toy, glass, cloak, behind, GLASS_AT: +GLASS_AT, get bends() { return !!real.value; }, water, falls, shaft, heavens, specks, halo, bakeSun, bakeMirror, blankMirror, snap, set lights(l) { lights = l; }, get lights() { return lights; }, set daylight(f) { daylight = f; } };
})();
