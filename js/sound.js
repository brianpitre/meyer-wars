const Sound = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ac, sfx, air, drums, echo, hiss, under, big, low = 0, until = 0, on = true, asked = 0, clip; const ear = { x: 0, z: 0, yaw: 0 };
  const apple = /iP(ad|hone|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  function silence() {
    const n = 8000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), word = (at, w) => { for (let i = 0; i < w.length; i++) b[at + i] = w.charCodeAt(i); };
    word(0, 'RIFF'); v.setUint32(4, 36 + n, true); word(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, n, true); v.setUint32(28, n, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); word(36, 'data'); v.setUint32(40, n, true);
    let s = ''; for (const x of b) s += String.fromCharCode(x); return 'data:audio/wav;base64,' + btoa(s);
  }
  function asMedia() {
    if (!apple) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    if (!clip) { clip = document.createElement('audio'); clip.loop = true; clip.preload = 'auto'; clip.setAttribute('playsinline', ''); clip.setAttribute('x-webkit-airplay', 'deny'); clip.src = silence(); }
    if (on) { if (clip.paused) clip.play().catch(() => {}); } else clip.pause();
  }
  function build(ctx) {
    ac = ctx || new AC(); const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
    const squeeze = ac.createDynamicsCompressor(), loud = ac.createGain(), top = ac.createDynamicsCompressor(); squeeze.threshold.value = -18; squeeze.ratio.value = 3.5; squeeze.attack.value = .004; squeeze.release.value = .16; loud.gain.value = 1.55; top.threshold.value = -3; top.knee.value = 0; top.ratio.value = 20; top.attack.value = .002; top.release.value = .12; squeeze.connect(loud); loud.connect(top); build.all = gain(on ? 1 : 0, ac.destination); top.connect(build.all);
    under = gain(1, squeeze); sfx = gain(.9, under); air = gain(0, under); drums = gain(0, under); big = gain(1, top);
    hiss = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    echo = ac.createConvolver(); const n = Math.floor(ac.sampleRate * 1.3), ir = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const o = ir.getChannelData(c); let low = 0; for (let i = 0; i < n; i++) { const t = i / n; low += ((Math.random() * 2 - 1) - low) * lerp(.6, .07, Math.sqrt(t)); o[i] = low * Math.exp(-t * 5.2) * (i < 500 ? i / 500 : 1); } } echo.buffer = ir; echo.connect(gain(.55, squeeze)); sfx.connect(gain(.26, echo)); drums.connect(gain(.12, echo)); big.connect(gain(.22, echo));
    nature(); asked = 0; until = 0;
  }
  function start(again) {
    if (!AC) return; asMedia(); const stuck = ac && ac.state !== 'running' && asked && performance.now() - asked > 900;
    if (ac && (again === true || stuck || ac.state === 'closed')) { const old = ac; ac = null; if (old.state !== 'closed') old.close().catch(() => {}); }
    if (!ac) build(); if (ac.state === 'running') asked = 0; else { asked ||= performance.now(); ac.resume().catch(() => {}); }
  }
  function hush(quiet) { if (!ac) return; asked = 0; if (quiet) { ac.suspend().catch(() => {}); clip?.pause(); } else { if (on && clip) clip.play().catch(() => {}); ac.resume().catch(() => {}); } }
  function tone(out, f, at, long, { type = 'sine', vol = .2, to, attack = .003, bend = long } = {}) {
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + bend);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(vol * .012, t + long); g.gain.linearRampToValueAtTime(0, t + long + .025); o.connect(g); g.connect(out); o.start(t); o.stop(t + long + .03);
  }
  function puff(out, at, long, { vol = .2, freq = 2000, q = 1, type = 'bandpass', to, attack = .001 } = {}) {
    const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = hiss; s.loop = long > .7; f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q; if (to) f.frequency.exponentialRampToValueAtTime(to, t + long);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(vol * .012, t + long); g.gain.linearRampToValueAtTime(0, t + long + .025); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 1.2, long + .05);
  }
  const clips = {}, takes = {}, last = {};
  const ready = (async () => {
    const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, tapes = [...(typeof BARKS === 'undefined' ? [] : BARKS), ...(typeof ROARS === 'undefined' ? [] : ROARS)]; if (!tapes.length || !OC) return false;
    for (const tape of tapes) {
      const s = atob(tape.mp3.join('')), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
      const buffer = await new Promise((ok, no) => { new OC(1, 1, 44100).decodeAudioData(b.buffer, ok, no)?.then(ok, no); });
      const d = buffer.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .25) i++; const late = i / buffer.sampleRate - tape.click; if (Math.abs(late) > .15) throw new Error('no click where it should be');
      for (const [name, [at, long]] of Object.entries(tape.at)) { clips[name] = { buffer, at: at + late, long }; (takes[name.replace(/\d+$/, '')] ||= []).push(name); }
    }
    return true;
  })().catch(() => false);
  function reel(out, name, at = 0, { rate = 1, vol = 1 } = {}) {
    const r = clips[name]; if (!r) return false; const s = ac.createBufferSource(); s.buffer = r.buffer; s.playbackRate.value = rate; let to = out; if (vol !== 1) { to = ac.createGain(); to.gain.value = vol; to.connect(out); }
    s.connect(to); s.start(ac.currentTime + at, r.at, r.long); return true;
  }
  function take(kind, i = 0) { const l = takes[kind]; if (!l) return ''; const n = l.length; return l[last[kind] = ((last[kind] ?? 0) + (i ? 1 : 1 + Math.floor(Math.random() * Math.max(1, n - 1)))) % n]; }
  const WOOF = { pitch: [[0, .76], [.2, 1], [1, .6]], loud: [[0, 0], [.07, 1], [.28, .9], [1, .07]] }; let grit = null;
  function voice(out, at, { f = 440, long = .17, vol = .5, size = 1, rough = .6, air = .5, pitch = WOOF.pitch, loud = WOOF.loud, open = 1, rattle = 0, wobble = 0, thump = 0, slap = .22 } = {}) {
    if (!grit) { grit = new Float32Array(513); for (let i = 0; i < 513; i++) grit[i] = Math.tanh((i / 256 - 1) * 2.4) / Math.tanh(2.4); }
    const t = ac.currentTime + at, end = t + long, stop = end + .12, mix = ac.createGain(), sum = ac.createGain(), bite = ac.createWaveShaper(), env = ac.createGain(); bite.curve = grit;
    const shake = ac.createBufferSource(), slow = ac.createBiquadFilter(), bend = ac.createGain(), swell = ac.createGain(), fc = 90 + 260 * rough, rms = .577 * Math.sqrt(fc / (ac.sampleRate / 2));
    shake.buffer = hiss; shake.loop = true; slow.type = 'lowpass'; slow.frequency.value = fc; slow.Q.value = .5; bend.gain.value = rough * 115 / rms; swell.gain.value = rough * .3 / rms; shake.connect(slow); slow.connect(bend); slow.connect(swell); swell.connect(mix.gain); shake.start(t, Math.random() * 1.5); shake.stop(stop);
    for (const [k, v] of [[1, 1], [.5, .55 * rough]]) {
      if (v <= 0) continue; const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; g.gain.value = v * .5; o.frequency.setValueAtTime(f * pitch[0][1] * k, t); for (const [u, p] of pitch.slice(1)) o.frequency.exponentialRampToValueAtTime(f * p * k, t + u * long); bend.connect(o.detune);
      if (wobble) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(wobble, t + long * .45); l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(stop); }
      o.connect(g); g.connect(mix); o.start(t); o.stop(stop);
    }
    { const s = ac.createBufferSource(), g = ac.createGain(), a = air * .5; s.buffer = hiss; s.loop = true; g.gain.setValueAtTime(a * 2.2, t); g.gain.exponentialRampToValueAtTime(a + .0001, t + .022); g.gain.setValueAtTime(a, end - long * .3); g.gain.linearRampToValueAtTime(a * 1.5, end); s.connect(g); g.connect(mix); s.start(t, Math.random() * 1.5); s.stop(stop); }
    if (rattle) { const l = ac.createOscillator(), lg = ac.createGain(); l.type = 'sawtooth'; l.frequency.value = rattle; lg.gain.value = .46; mix.gain.value = .54; l.connect(lg); lg.connect(mix.gain); l.start(t); l.stop(stop); }
    [[540, 4, 1], [1480, 6, .62], [2700, 7, .34]].forEach(([hz, q, g], i) => {
      const b = ac.createBiquadFilter(), bg = ac.createGain(), z = hz / size; b.type = 'bandpass'; b.Q.value = q; bg.gain.value = g;
      if (i) b.frequency.value = z * (1 + .08 * open); else { b.frequency.setValueAtTime(z * .7, t); b.frequency.linearRampToValueAtTime(z * (1 + .6 * open), t + Math.min(long * .3, .07)); b.frequency.linearRampToValueAtTime(z * .72, end); }
      mix.connect(b); b.connect(bg); bg.connect(sum);
    });
    { const b = ac.createBiquadFilter(), bg = ac.createGain(); b.type = 'lowpass'; b.frequency.value = Math.max(170, f * 1.4); b.Q.value = .8; bg.gain.value = .22; mix.connect(b); b.connect(bg); bg.connect(sum); }
    sum.gain.value = 2.6 * (1 + rough); sum.connect(bite); bite.connect(env); env.connect(out);
    env.gain.setValueAtTime(0, t); for (const [u, v] of loud.slice(1)) env.gain.linearRampToValueAtTime(vol * v, t + u * long); env.gain.linearRampToValueAtTime(0, end + .05);
    if (slap) { const d = ac.createDelay(.3), df = ac.createBiquadFilter(), dg = ac.createGain(); d.delayTime.value = any(.085, .125); df.type = 'lowpass'; df.frequency.value = 1700; dg.gain.value = slap; env.connect(d); d.connect(df); df.connect(dg); dg.connect(out); }
    if (thump) tone(out, 72 / Math.sqrt(size / 2), at, .24, { to: 36, vol: thump, attack: .012 });
  }
  const BAY = { pitch: [[0, .66], [.10, 1.06], [.55, 1.2], [.8, 1.12], [1, .8]], loud: [[0, 0], [.05, 1], [.2, .8], [.7, .92], [1, .07]] };
  const VOICE = {
    mutt:      { real: 'collie',  rate: 1,    mouth: .20, n: [2, 3], gap: .52, f: 440,  long: .17,  size: 1,    rough: .65, air: .55 },
    mop:       { real: 'scottie', rate: 1.05, mouth: .16, n: [2, 4], gap: .42, f: 660,  long: .12,  size: .72,  rough: .45, air: .5 },
    flyer:     { real: 'quick',   rate: 1.27, mouth: .16, n: [2, 4], gap: .36, f: 520,  long: .15,  size: .88,  rough: .5,  air: .5 },
    hound:     { real: 'bay',     rate: 1,    mouth: .72, n: [1, 1], gap: 1.6, f: 330,  long: .5,   size: 1.2,  rough: .38, air: .32, open: .8, ...BAY },
    shepherd:  { real: 'ruffs',   rate: .94,  mouth: .19, n: [2, 4], gap: .46, f: 330,  long: .19,  size: 1.3,  rough: .85, air: .65 },
    dane:      { real: 'large',   rate: .76,  mouth: .27, n: [1, 3], gap: .74, f: 190,  long: .27,  size: 1.75, rough: .8,  air: .6, thump: .22 },
    chihuahua: { real: 'tiny',    rate: 1,    mouth: .12, n: [3, 5], gap: .27, f: 1080, long: .085, size: .5,   rough: .35, air: .4 },
    marley:    { real: 'woof',    rate: 1,    f: 120,  long: .38,  size: 2.6,  rough: .9,  air: .7,  n: [1, 1], gap: .7, thump: .6, vol: .6 },
    raptor:      { real: 'raptor', rate: .7,  mouth: .30, gain: .9,  n: [2, 3], gap: .56, f: 700,  long: .15,  size: .78,  rough: .95, air: .85, pitch: [[0, 1.3], [.3, 1], [1, .66]] },
    mopasaurus:  { real: 'mopa',   rate: 1.2, mouth: .32, gain: .9,  n: [1, 2], gap: .68, f: 940,  long: .11,  size: .62,  rough: .5,  air: .6,  pitch: [[0, .78], [.5, 1.16], [1, 1]] },
    pterodactyl: { real: 'ptero',  rate: 1,   mouth: .75, gain: .65, n: [1, 1], gap: 1.2, f: 1500, long: .40,  size: .6,   rough: .8,  air: .55, vol: .36, pitch: [[0, .7], [.14, 1.06], [.7, 1], [1, .6]], loud: [[0, 0], [.06, 1], [.6, .9], [1, .05]] },
    duckbill:    { real: 'quack',  rate: .7,  mouth: .26, gain: 1,   n: [2, 3], gap: .52, f: 232,  long: .40,  size: 1.45, rough: .2,  air: .14, open: .9, pitch: [[0, .9], [.08, 1], [.8, 1.02], [1, .84]], loud: [[0, 0], [.05, 1], [.8, .9], [1, .05]] },
    stegosaurus: { real: 'moo',    rate: .7,  mouth: .95, gain: 1,   n: [1, 1], gap: 1.8, f: 150,  long: .36,  size: 2.0,  rough: .7,  air: .5,  thump: .15, pitch: [[0, .8], [.3, 1], [1, .7]] },
    triceratops: { real: 'trike',  rate: .8,  mouth: .95, gain: 1.1, n: [1, 1], gap: 1.6, f: 104,  long: .56,  size: 2.5,  rough: .85, air: .6,  thump: .34, pitch: [[0, .74], [.25, 1.02], [.7, .97], [1, .7]], loud: [[0, 0], [.1, 1], [.7, .9], [1, .06]] },
    rex:         { real: 'rex',    rate: 1,   mouth: .55, gain: 1,   n: [1, 1], gap: 1.0, f: 860,  long: .30,  size: .56,  rough: 1,   air: .7,  vol: .44, rattle: 36, pitch: [[0, .8], [.15, 1.1], [1, .84]], loud: [[0, 0], [.08, 1], [.7, .85], [1, .06]] },
    gus:         { f: 84,   long: .85,  size: 3.0,  rough: 1,   air: 1.3, n: [1, 1], gap: .9, rattle: 19, thump: .5, vol: .78, pitch: [[0, .8], [.2, 1.04], [1, .7]], loud: [[0, 0], [.12, .8], [.6, 1], [1, .08]] },
  };
  VOICE.spiderling = { real: 'mite', rate: 1.2, mouth: .30, gain: .55, n: [1, 2], gap: .62, f: 1480, long: .075, size: .46, rough: .8, air: .9, vol: .40, rattle: 48, pitch: [[0, .8], [.4, 1.1], [1, .9]] };
  const DOGS = { tiny: 1.7, scottie: 1.3, collie: 1, ruffs: .82, large: .6 }, nearest = v => Object.keys(DOGS).reduce((a, b) => Math.abs(Math.log(v / DOGS[b])) < Math.abs(Math.log(v / DOGS[a])) ? b : a);
  function from(x, z, vol = 1, near = 7, to = sfx) {
    if (!ac || ac.state === 'closed') return null; if (x === null) { if (vol === 1) return to; const g = ac.createGain(); g.gain.value = vol; g.connect(to); return g; }
    const dx = x - ear.x, dz = z - ear.z, d = Math.hypot(dx, dz), v = vol / (1 + (d / near) ** 1.7); if (v < .008) return null; const g = ac.createGain(), f = ac.createBiquadFilter(), side = -Math.sin(Math.atan2(dx, dz) - ear.yaw) * smooth(.3, 3, d); g.gain.value = v; f.type = 'lowpass'; f.frequency.value = 16000 / (1 + d / 9); f.Q.value = .3; g.connect(f);
    if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = clamp(side * .85, -1, 1); f.connect(p); p.connect(to); } else f.connect(to); return g;
  }
  const LOUD = { rookie: 4.55, howler: 8.23, piranha: 1.96, harpy: 6.5, coconut: 1.09, splat: 7.9, hitThem: 1.61, outThem: 1.51, hurt: 1.46, whizz: 7.12, take: 1.53, swap: 5.07, dirt: 7.3, stone: 3.81, wood: 1.36, metal: 2.06, water: 2.24, jump: 2.79, land: .36, hum: 2.82, click: 12.76, pick: 1.76, count: 4.07, plop: 6.29, shield: 40, win: 0.57, lose: 0.41, leaf: 17.58, dry: 19.77, clack: 8.18, lift: 1.3, sizzle: .65, hello: 1.07, tune: .80, hey: 4.16, uhoh: .77, rumble: 1.48, zap: .84, bark: .84, yip: .39, lick: 1.17, cluck: .55, squawk: .75, flap: 2.14, word: 1.13, page: .80, growl: 1.06, howl: .84, roar: 1.36, woof: 1.35, paw: .9, leap: 1.05, crash: 1.25, ripple: .75, bite: 2.13, heal: 1, power: 1, powerEnd: 1.08, squeak: 1.16, crack: 3.07, tick: 7.32, cave: 1, stomp: 1, tread: .69, bellow: 1.17, squish: .62, unstick: .76, buzz: .66, spray: .78, sneeze: 1, slurp: 1.3, quake: 1.2, gurgle: 1.63, spit: 1.27, glop: .71, magic: .95, star: 1.61, gift: .78, vanish: 1.22, appear: 1.12, whoosh: .59, hole: .55, chirp: 2.43, hiss: 1.54, shriek: 1.1, patter: 1.38, drum: 1.43, zip: 3.99, thwip: 5, webbed: 1, creak: 1.82, rustle: 1.66, oh: 3.08, whistle: 3.68, horn: 1.1, lock: .64 };
  const make = (fn, vol = 1, near = 7) => { const f = (x = null, z = 0, ...rest) => { if (!ac) return; const o = from(x, z, vol * (LOUD[f.id] ?? 1), near); if (o) fn(o, ...rest); }; return f; }, any = (a, b) => a + Math.random() * (b - a);
  function duck(dip, hold) { const g = under.gain, t = ac.currentTime; if (t < until) { dip = Math.max(dip, low); hold = Math.max(hold, until - t); } low = dip; until = t + hold; g.cancelScheduledValues(t); g.setTargetAtTime(1 - dip, t, .012); g.setTargetAtTime(1, t + hold, .22); }
  const huge = (fn, near = 24, dip = 0, hold = .4) => { const f = (x = null, z = 0, ...rest) => { if (!ac) return; const o = from(x, z, LOUD[f.id] ?? 1, near, big); if (!o) return; if (dip) duck(dip / (x === null ? 1 : 1 + (Math.hypot(x - ear.x, z - ear.z) / near) ** 1.7), hold); fn(o, ...rest); }; return f; };
  const GUN = {
    rookie(o) { const k = any(.94, 1.06); puff(o, 0, .06, { vol: .60, freq: 1500 * k, q: .7, to: 420 }); tone(o, 340 * k, 0, .09, { to: 92, vol: .62 }); puff(o, .010, .12, { vol: .15, freq: 5200, q: .5, to: 2200 }); },
    howler(o) { const k = any(.94, 1.08); puff(o, 0, .040, { vol: .46, freq: 2300 * k, q: .8, to: 800 }); tone(o, 470 * k, 0, .055, { to: 150, vol: .44 }); },
    piranha(o) { for (let i = 0; i < 3; i++) puff(o, i * .011, .11, { vol: .62, freq: 1250 - i * 220, q: .5, to: 220 }); tone(o, 215, 0, .19, { to: 48, vol: .95 }); for (const [t, f] of [[.17, 1900], [.33, 1350]]) { puff(o, t, .045, { vol: .26, freq: f, q: 2.4 }); tone(o, f * .22, t, .04, { type: 'triangle', vol: .13 }); } },
    harpy(o) { puff(o, 0, .035, { vol: .85, freq: 3600, q: .4, to: 1500 }); tone(o, 860, 0, .11, { to: 105, vol: .60 }); puff(o, .02, .55, { vol: .20, freq: 1400, q: .4, to: 260 }); puff(o, .42, .04, { vol: .20, freq: 2500, q: 2.5 }); puff(o, .56, .04, { vol: .18, freq: 1800, q: 2.5 }); },
    coconut(o) { tone(o, 178, 0, .34, { to: 44, vol: 1.0 }); puff(o, 0, .20, { vol: .55, freq: 520, q: .7, to: 130 }); tone(o, 460, 0, .08, { to: 170, vol: .30, type: 'triangle' }); tone(o, 640, .30, .05, { vol: .12, type: 'triangle' }); },
  };
  const STEP = {
    dirt(o) { puff(o, 0, .08, { vol: .30, freq: any(400, 580), q: .8, to: 170, attack: .007 }); puff(o, .01, .05, { vol: .045, freq: any(2200, 3400), q: .7, attack: .006 }); }, stone(o) { puff(o, 0, .055, { vol: .28, freq: any(760, 1060), q: 1.0, to: 340, attack: .005 }); tone(o, any(130, 160), 0, .05, { vol: .16, attack: .006 }); },
    wood(o) { tone(o, any(150, 195), 0, .085, { to: 92, vol: .34, type: 'triangle' }); puff(o, 0, .040, { vol: .13, freq: any(760, 1100), q: 1.2, attack: .005 }); }, metal(o) { tone(o, any(210, 260), 0, .13, { vol: .14, type: 'triangle' }); tone(o, any(560, 640), 0, .09, { vol: .06 }); puff(o, 0, .03, { vol: .16, freq: 2100, q: 2 }); },
    water(o) { puff(o, 0, .19, { vol: .30, freq: any(620, 950), q: .8, to: 1700, attack: .02 }); tone(o, any(320, 460), .04, .09, { to: any(560, 820), vol: .08 }); },
  };
  const play = {
    gun: (id, x = null, z = 0) => { if (!ac) return; const o = from(x, z, (x === null ? .80 : 1.15) * LOUD[id], 11); if (o) GUN[id](o); },
    splat: make((o, big = 1) => { const k = any(.85, 1.15) / Math.sqrt(big); puff(o, 0, .07 * big, { vol: .48, freq: 980 * k, q: .7, to: 260 * k }); puff(o, .015, .10, { vol: .20, freq: 2900 * k, q: .8, to: 900 }); tone(o, 210 * k, 0, .08 * big, { to: 66, vol: .30 }); if (big > 1.5) { puff(o, .05, .42, { vol: .18, freq: 760, q: .5, to: 200 }); tone(o, 92, 0, .3, { to: 38, vol: .34 }); } }, 1, 6),
    leaf: make(o => puff(o, 0, .09, { vol: .10, freq: any(2600, 4600), q: .7 }), 1, 5),
    plop: make(o => { tone(o, any(240, 330), 0, .12, { to: any(620, 900), vol: .20 }); puff(o, 0, .16, { vol: .18, freq: 900, q: .7, to: 2200, attack: .01 }); }, 1, 6),
    hitThem: make(o => { tone(o, 988, 0, .09, { vol: .24, type: 'triangle' }); tone(o, 1480, .055, .17, { vol: .26, type: 'triangle' }); puff(o, 0, .08, { vol: .30, freq: 900, q: .7, to: 300 }); }),
    outThem: make(o => { [784, 988, 1175, 1568].forEach((f, i) => tone(o, f, i * .07, .26, { vol: .22, type: 'triangle' })); puff(o, 0, .14, { vol: .34, freq: 800, q: .6, to: 220 }); }),
    shield: make(o => { tone(o, 1250, 0, .08, { to: 1750, vol: .08 }); puff(o, 0, .06, { vol: .16, freq: 1600, q: 1 }); }, 1, 7),
    hurt: make(o => { puff(o, 0, .16, { vol: .85, freq: 760, q: .5, to: 180 }); puff(o, .03, .22, { vol: .26, freq: 2500, q: .6, to: 700 }); tone(o, 150, 0, .20, { to: 46, vol: .9 }); tone(o, 392, .10, .16, { to: 294, vol: .16, type: 'triangle' }); }),
    whizz: make((o, k = 1) => { puff(o, 0, .15, { vol: .34 * k, freq: 2600, q: 3.2, to: 900, attack: .04 }); }),
    take: make(o => { [523, 659, 784, 1047].forEach((f, i) => tone(o, f, i * .055, .2, { vol: .17, type: 'triangle' })); puff(o, .24, .04, { vol: .28, freq: 2100, q: 2.4 }); puff(o, .33, .05, { vol: .30, freq: 1400, q: 2.2 }); }),
    swap: make(o => { puff(o, 0, .035, { vol: .20, freq: 1900, q: 2.2 }); puff(o, .075, .045, { vol: .24, freq: 1250, q: 2 }); }),
    dry: make(o => { puff(o, 0, .03, { vol: .22, freq: 2800, q: 3 }); tone(o, 190, 0, .04, { vol: .14, type: 'triangle' }); }),
    jump: make(o => { puff(o, 0, .10, { vol: .13, freq: 500, q: .7, to: 1100, attack: .02 }); }, 1, 5), land: make((o, k = 1) => { puff(o, 0, .11, { vol: .34 * k, freq: 420, q: .7, to: 130 }); tone(o, 105, 0, .10, { to: 52, vol: .40 * k }); }, 1, 5),
    step: (kind, x = null, z = 0, vol = 1) => { if (!ac) return; const o = from(x, z, (x === null ? .100 : .45) * vol * (LOUD[kind] ?? 1), 5.5); if (o) (STEP[kind] || STEP.dirt)(o); },
    hum: make(o => { [660, 990, 1320].forEach((f, i) => tone(o, f, i * .16, .7, { vol: .045, attack: .12 })); }, 1, 4.5),
    click: make(o => { tone(o, 620, 0, .05, { vol: .14, type: 'triangle' }); puff(o, 0, .025, { vol: .10, freq: 2400, q: 1.5 }); }),
    pick: make(o => { puff(o, 0, .10, { vol: .5, freq: 900, q: .7, to: 260 }); tone(o, 330, 0, .10, { to: 660, vol: .20, type: 'triangle' }); tone(o, 880, .07, .16, { vol: .14, type: 'triangle' }); }),
    count: make((o, go) => { if (go) { tone(o, 1047, 0, .5, { vol: .13, type: 'triangle' }); tone(o, 1568, 0, .5, { vol: .10, type: 'triangle' }); puff(o, 0, .3, { vol: .2, freq: 1400, q: .5, to: 400 }); } else { tone(o, 523, 0, .13, { vol: .28, type: 'triangle' }); tone(o, 262, 0, .10, { vol: .22 }); } }),
    win: make(o => { [[523, 0], [659, .12], [784, .24], [1047, .36], [784, .54], [1047, .66], [1319, .80]].forEach(([f, t], i) => { tone(o, f, t, i > 5 ? .9 : .3, { vol: .22, type: 'triangle' }); tone(o, f / 2, t, .25, { vol: .14 }); }); for (const t of [0, .24, .36, .54, .66, .80]) { tone(o, 120, t, .2, { to: 58, vol: .5 }); puff(o, t, .06, { vol: .14, freq: 6000, q: .6 }); } }),
    lose: make(o => { [[523, 0], [466, .18], [392, .36], [311, .58]].forEach(([f, t], i) => { tone(o, f, t, i > 2 ? .9 : .32, { vol: .20, type: 'triangle' }); tone(o, f / 2, t, .3, { vol: .12 }); }); tone(o, 98, .58, .7, { to: 49, vol: .5 }); }),
  };
  Object.assign(play, {
    clack: make(o => { for (const [f, v] of [[2350, .20], [3720, .12], [5480, .06]]) tone(o, f * any(.98, 1.02), 0, .055, { vol: v, type: 'triangle' }); puff(o, 0, .016, { vol: .24, freq: 4200, q: 1.2 }); }, 1, 5),
    lift: make(o => { puff(o, 0, .30, { vol: .14, freq: 5200, q: .5, to: 3600, attack: .05 }); puff(o, .02, .05, { vol: .08, freq: 2600, q: 2 }); }, 1, 4),
    sizzle: make(o => { puff(o, 0, 1.3, { vol: .30, freq: 6200, q: .45, to: 4200, attack: .02 }); for (let i = 0; i < 9; i++) puff(o, .05 + i * .10 + Math.random() * .08, .02, { vol: .16 * (1 - i / 11), freq: any(3200, 7600), q: 2.5 }); }, 1, 5),
    hello: make(o => { tone(o, 1180, 0, .16, { to: 1760, vol: .16, attack: .03, bend: .13 }); tone(o, 1720, .22, .30, { to: 1240, vol: .16, attack: .03, bend: .24 }); puff(o, 0, .16, { vol: .02, freq: 2400, q: 2 }); }, 1, 8),
    tune: make(o => { let t = 0; for (const [n, long] of pick([[[0, 1], [4, 1], [7, 1], [9, 2], [7, 1], [4, 2], [2, 1], [0, 3]], [[7, 2], [9, 1], [7, 1], [4, 2], [2, 1], [4, 1], [0, 3]], [[0, 1], [2, 1], [4, 2], [0, 1], [2, 1], [4, 1], [7, 1], [9, 3]]])) { const f = 1175 * 2 ** (n / 12); tone(o, f * .97, t, long * .15 + .04, { to: f, vol: .10, attack: .03, bend: .05 }); puff(o, t, long * .14, { vol: .010, freq: f * 1.6, q: 3, attack: .02 }); t += long * .16; } }, 1, 7),
    hey: make(o => { tone(o, 360, 0, .20, { to: 760, vol: .22, type: 'triangle', attack: .015, bend: .15 }); tone(o, 720, 0, .16, { to: 1500, vol: .06, attack: .015, bend: .15 }); for (const t of [.17, .24, .29]) { tone(o, any(2100, 2600), t, .05, { vol: .12, type: 'triangle' }); puff(o, t, .014, { vol: .14, freq: 4200, q: 1.2 }); } }, 1, 8),
    oh: make((o, k = 1) => { tone(o, 470 * k, 0, .13, { to: 940 * k, vol: .22, type: 'triangle', attack: .012, bend: .11 }); tone(o, 940 * k, 0, .11, { to: 1880 * k, vol: .05, attack: .012, bend: .10 }); tone(o, 880 * k, .15, .24, { to: 590 * k, vol: .18, type: 'triangle', attack: .02, bend: .20 }); }, 1, 9),
    whistle: make((o, sharp) => { for (const [t, long] of sharp ? [[0, .16], [.24, .16], [.48, .62]] : [[0, .34]]) { const n = Math.round(long / .026); for (let k = 0; k < n; k++) tone(o, 2280 + (k % 2) * 170 + 60 * Math.sin(k * .7), t + k * .026, .034, { vol: .13, type: 'triangle', attack: .004 }); puff(o, t, long, { vol: .05, freq: 4600, q: .8, attack: .01 }); } }, 1, 16),
    horn: make(o => { for (const [f, v] of [[73.4, .30], [110, .22], [146.8, .15], [220, .07]]) for (const d of [.994, 1.006]) tone(o, f * d, 0, 1.9, { to: f * d * .985, vol: v * .5, type: 'sawtooth', attack: .16 }); puff(o, 0, 1.7, { vol: .07, freq: 420, q: .6, attack: .2 }); }, 1, 40),
    lock: make(o => { puff(o, 0, .22, { vol: .9, freq: 130, q: .7, to: 60 }); tone(o, 92, 0, .20, { to: 48, vol: .5, type: 'triangle' }); puff(o, .01, .05, { vol: .30, freq: 900, q: .9 }); for (const [t, v] of [[.42, .5], [.60, .8]]) { puff(o, t, .018, { vol: .5 * v, freq: 3400, q: 2 }); tone(o, 1420, t, .05, { vol: .10 * v, type: 'triangle' }); tone(o, 410, t + .012, .06, { vol: .16 * v, type: 'triangle' }); } }, 1, 7),
    uhoh: make(o => { for (const [f, t, l] of [[415, 0, .17], [311, .25, .46]]) { tone(o, f, t, l, { to: f * .97, vol: .22, type: 'triangle', attack: .02 }); tone(o, f * 2, t, l * .7, { vol: .06, attack: .02 }); tone(o, f / 2, t, l, { vol: .12, attack: .02 }); } }),
    rumble: make(o => { puff(o, 0, 2.0, { vol: .75, type: 'lowpass', freq: 150, q: .7, to: 80, attack: .55 }); for (const [t, f] of [[.20, 260], [.62, 210], [1.0, 300], [1.3, 230]]) puff(o, t, .75, { vol: .24, freq: f, q: .7, to: f * .5, attack: .18 }); }),
    zap: make(o => {
      puff(o, 0, .05, { vol: 1.0, freq: 5400, q: .3, to: 2000 }); puff(o, .010, .18, { vol: .85, freq: 2300, q: .3, to: 320 }); for (let i = 0; i < 5; i++) puff(o, .04 + i * .034 + Math.random() * .02, .045, { vol: .50 - i * .07, freq: any(1800, 5200), q: .8 });
      tone(o, 165, 0, .65, { to: 38, vol: .85 }); puff(o, .05, 2.1, { vol: .60, type: 'lowpass', freq: 460, q: .4, to: 80, attack: .03 }); for (const [t, f] of [[.45, 300], [.85, 220], [1.25, 260]]) puff(o, t, .9, { vol: .26, freq: f, q: .6, to: f * .45, attack: .14 });
      for (let i = 0; i < 14; i++) puff(o, .10 + i * .072 + Math.random() * .04, .020, { vol: .20 * (1 - i / 16), freq: any(3200, 7600), q: 3 }); tone(o, 121, .04, .85, { to: 113, vol: .06, type: 'sawtooth' });
    }, 1, 40),
  });
  const REAL = 1.3, YELP = [1.4, 1.1, 1], MORE = { stomp: .95, gurgle: .27, spit: .74, glop: .73, magic: .94, chirp: .22, hiss: .57, shriek: 1, zip: .23 }, GROWL = { size: 2.3, rough: 1, air: .75, open: .35, pitch: [[0, .88], [.55, 1.06], [1, .84]], loud: [[0, 0], [.14, .55], [.72, 1], [1, .12]] };
  const thud = o => { tone(o, 95, 0, .5, { to: 30, vol: .8, attack: .004 }); puff(o, 0, .6, { vol: .6, type: 'lowpass', freq: 320, q: .7, to: 80, attack: .004 }); puff(o, 0, .12, { vol: .3, freq: 1200, q: .8, to: 400 }); };
  Object.assign(play, {
    bark: make((o, v = 'mutt', i = 0) => {
      const n = typeof v === 'number', who = n ? nearest(v) : VOICE[v]?.real, k = any(.965, 1.04); if (reel(o, take(who, i), 0, { rate: k * (n ? (v / DOGS[who]) ** .7 : VOICE[v].rate), vol: REAL * (n ? 1 : VOICE[v].gain ?? 1) * (i ? any(.8, 1) : 1) })) return;
      const V = n ? { ...VOICE.mutt, f: VOICE.mutt.f * v, size: 1 / v } : VOICE[v] || VOICE.mutt; voice(o, 0, { ...V, f: V.f * any(.95, 1.05) * (i ? any(.9, .98) : 1), long: V.long * any(.9, 1.12), rough: V.rough * any(.85, 1.15), vol: (V.vol || .5) * (i ? any(.72, .92) : 1) });
    }, 1, 9),
    yip: make((o, deep = 1, rasp = 0) => {
      const k = rasp > 1 && deep >= .8 ? 2 : rasp ? 1 : 0; if (reel(o, take(['yip', 'yelp', 'chirp'][k]), 0, { rate: any(.96, 1.05) * (k > 1 ? 1.55 * clamp(deep, .8, 1.7) ** .4 : clamp(deep, .5, 1.7) ** .5), vol: REAL * YELP[k] })) return;
      rasp = Math.min(rasp, 1); voice(o, 0, { f: 1000 * deep * any(.95, 1.07) * (1 - rasp * .12), long: any(.15, .21), size: .82 / deep, rough: .14 + rasp * .7, air: .22 + rasp * .5, open: 1.2, pitch: [[0, .72], [.2, 1.22], [1, .5]], loud: [[0, 0], [.06, 1], [.4, .75], [1, .05]] });
    }, 1, 9),
    lick: make(o => { puff(o, 0, .20, { vol: .36, freq: 620, q: 1.5, to: 2500, attack: .05 }); puff(o, .10, .09, { vol: .22, freq: 1500, q: 2.2, to: 3400, attack: .02 }); tone(o, any(300, 380), .15, .06, { to: any(820, 1000), vol: .16 }); }),
    cluck: make(o => { const f = any(430, 520), n = 2 + Math.floor(Math.random() * 3); let t = 0; for (let i = 0; i < n; i++) { const last = i === n - 1 && n > 2; tone(o, f * 1.25, t, last ? .16 : .055, { to: f * (last ? 1.75 : .82), vol: .20, type: 'sawtooth', attack: .006, bend: last ? .05 : .05 }); puff(o, t, last ? .12 : .045, { vol: .16, freq: f * 2.6, q: 2.5, attack: .005 }); t += any(.15, .25); } }, 1, 6),
    squawk: make(o => { const f = any(560, 680); tone(o, f * .8, 0, .07, { to: f, vol: .18, type: 'sawtooth', attack: .008 }); tone(o, f * 1.2, .09, .30, { to: f * 2.0, vol: .26, type: 'sawtooth', attack: .015, bend: .10 }); tone(o, f * 2.45, .10, .24, { to: f * 3.4, vol: .07, type: 'sawtooth', attack: .02, bend: .10 }); puff(o, .09, .26, { vol: .22, freq: f * 3.2, q: 2, to: f * 2.4, attack: .015 }); }, 1, 8),
    flap: make(o => { for (let i = 0; i < 7; i++) puff(o, i * .078 + Math.random() * .012, .065, { vol: .30 * (1 - i / 9), freq: any(520, 760), q: .8, to: 260, attack: .012 }); }, 1, 6),
    growl: huge(o => { if (!reel(o, take('growl'), 0, { rate: any(.97, 1.04) })) voice(o, 0, { ...GROWL, f: any(74, 86), long: 1.05, rattle: any(23, 29) }); }),
    roar: huge(o => { if (!reel(o, take('roar'), 0, { rate: any(.96, 1.04) })) voice(o, 0, { ...GROWL, f: any(92, 104), long: 1.4, rattle: any(26, 32), open: .9, vol: .7 }); }, 24, .55, .8),
    paw: huge((o, k = 1) => { if (!reel(o, take('paw'), 0, { rate: any(.9, 1.1), vol: k })) tone(o, 105, 0, .10, { to: 52, vol: .4 * k }); }),
    slurp: huge(o => {
      const real = reel(o, 'kiss', 0, { rate: any(.96, 1.04) }), g = ac.createGain(); g.gain.value = real ? .5 : 1; g.connect(o); const t = real ? .16 : 0;
      puff(g, t, .48, { vol: .5, freq: 360, q: 1.6, to: 2300, attack: .13 }); puff(g, t + .04, .42, { vol: .32, type: 'lowpass', freq: 480, q: 2.6, to: 1500, attack: .11 }); tone(g, 150, t + .02, .42, { to: 430, vol: .2, attack: .09 }); puff(g, t + .36, .13, { vol: .3, freq: 1700, q: 2.4, to: 3600, attack: .03 }); tone(g, any(330, 400), t + .43, .08, { to: any(900, 1100), vol: .2 }); puff(g, t + .52, .07, { vol: .22, freq: 2600, q: 1.2, to: 1100 });
    }, 24, .7, .9),
    woof: huge(o => { if (!reel(o, take('woof'), 0, { rate: any(.95, 1.05) })) voice(o, 0, VOICE.marley); }, 24, .5, .4),
    quake: huge(o => { if (!reel(o, take('slam'), 0, { rate: any(.96, 1.04) })) { thud(o); puff(o, .05, 1.5, { vol: .4, type: 'lowpass', freq: 170, q: .7, to: 60, attack: .12 }); } }, 30, .75, .9),
    ripple: huge(o => { reel(o, 'roll', 0, { rate: any(.95, 1.05) }); }, 24, .4, .6),
    leap: huge(o => { if (!reel(o, 'leap', 0, { rate: any(.95, 1.05) })) puff(o, 0, .3, { vol: .3, freq: 500, q: .7, to: 1300, attack: .08 }); }, 24, .3, .4),
    crash: huge(o => { if (!reel(o, take('crash'), 0, { rate: any(.95, 1.05) })) thud(o); }, 30, .75, .7),
    howl: huge(o => { if (!reel(o, 'howl', 0, { rate: any(.96, 1.04) })) voice(o, 0, { f: any(285, 315), long: 1.7, size: 1.7, rough: .1, air: .12, wobble: 16, open: .45, vol: .45, pitch: [[0, .6], [.2, .97], [.7, 1.03], [1, .78]], loud: [[0, 0], [.08, .6], [.28, 1], [.8, .88], [1, .06]] }); }),
    bite: make(o => { puff(o, 0, .05, { vol: .5, freq: 2400, q: 1.2, to: 900 }); tone(o, 520, 0, .06, { to: 180, vol: .3, type: 'square', attack: .002 }); puff(o, .03, .11, { vol: .34, freq: 700, q: .9, to: 300, attack: .005 }); tone(o, 140, .02, .12, { to: 70, vol: .4, attack: .004 }); }),
    heal: make(o => { [392, 523, 659, 784, 1047].forEach((f, i) => tone(o, f, i * .07, .32, { vol: .16, attack: .01 })); tone(o, 1568, .36, .5, { vol: .07, attack: .02 }); puff(o, 0, .5, { vol: .06, freq: 5200, q: .8, to: 8000, attack: .2 }); }),
    power: make(o => { [330, 440, 554, 659, 880, 1109].forEach((f, i) => tone(o, f, i * .045, .22, { vol: .16, type: 'square', attack: .005 })); tone(o, 220, 0, .5, { to: 880, vol: .14, type: 'sawtooth', attack: .02, bend: .4 }); puff(o, .25, .3, { vol: .12, freq: 3000, q: 1, to: 7000, attack: .05 }); }),
    star: make(o => { [1319, 1760, 2217, 2637].forEach((f, i) => tone(o, f, i * .075, .55, { vol: .07, attack: .008 })); }, 1, 10),
    gift: make(o => { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => { tone(o, f, i * .062, .34, { vol: .16, type: 'triangle', attack: .005 }); tone(o, f * 1.005, i * .062, .34, { vol: .05, type: 'square', attack: .005 }); }); tone(o, 131, 0, .5, { to: 262, vol: .24, attack: .01 }); for (let i = 0; i < 6; i++) tone(o, any(2100, 4200), .34 + i * .07, .25, { vol: .045, attack: .004 }); }, 1, 9),
    vanish: make(o => { puff(o, 0, .6, { vol: .30, freq: 700, q: 1.2, to: 7600, attack: .05 }); [1175, 988, 784, 587].forEach((f, i) => tone(o, f, .05 + i * .07, .32, { to: f * .94, vol: .09, attack: .02 })); }),
    appear: make(o => { puff(o, 0, .42, { vol: .26, freq: 6400, q: 1.2, to: 600, attack: .03 }); [587, 784, 988].forEach((f, i) => tone(o, f, .04 + i * .07, .26, { to: f * 1.05, vol: .10, attack: .015 })); }),
    whoosh: make(o => { puff(o, 0, .75, { vol: .55, freq: 260, q: .8, to: 1900, attack: .09 }); puff(o, .12, .7, { vol: .22, freq: 2600, q: .7, to: 700, attack: .12 }); tone(o, 82, 0, .42, { to: 210, vol: .34, attack: .03 }); }, 1, 9),
    hole: make(o => { tone(o, 46, 0, 1.05, { to: 118, vol: .62, attack: .05, bend: .7 }); puff(o, 0, .56, { vol: .50, type: 'lowpass', freq: 160, q: .9, to: 2600, attack: .40 }); [196, 294, 440, 659].forEach((f, i) => { tone(o, f, i * .03, .62, { to: f * 2.7, vol: .085, attack: .22, bend: .55 }); tone(o, f * 1.011, i * .03, .62, { to: f * 2.74, vol: .07, attack: .22, bend: .55 }); }); tone(o, 150, .52, .5, { to: 42, vol: .75, attack: .004 }); puff(o, .52, .5, { vol: .38, freq: 3400, q: .8, to: 420, attack: .006 }); for (let i = 0; i < 6; i++) tone(o, any(1500, 3300), .56 + i * .075, .3, { vol: .05, attack: .004 }); }, 1, 12),
    powerEnd: make(o => { [659, 494, 392].forEach((f, i) => tone(o, f, i * .09, .16, { vol: .14, type: 'triangle', attack: .008 })); }),
    squeak: make(o => { const f = any(1300, 1700); tone(o, f, 0, .09, { to: f * 1.5, vol: .26, type: 'triangle', attack: .006, bend: .07 }); tone(o, f * 1.5, .1, .13, { to: f * .8, vol: .24, type: 'triangle', attack: .01 }); puff(o, 0, .2, { vol: .06, freq: 3800, q: 2 }); }, 1, 9),
    crack: make(o => { for (let i = 0; i < 6; i++) puff(o, i * any(.05, .11), .05, { vol: .5 * (1 - i / 9), freq: any(1700, 3600), q: 1.6, to: 700, attack: .001 }); tone(o, 120, 0, .22, { to: 52, vol: .5, attack: .004 }); puff(o, 0, .5, { vol: .3, type: 'lowpass', freq: 500, q: .7, to: 120, attack: .01 }); }, 1, 13),
    tick: make(o => { puff(o, 0, .035, { vol: .4, freq: any(2200, 3800), q: 2.2, to: 900, attack: .001 }); puff(o, any(.04, .09), .03, { vol: .22, freq: any(1500, 2600), q: 2, attack: .001 }); }, 1, 9),
    cave: make(o => { puff(o, 0, 1.3, { vol: .8, type: 'lowpass', freq: 260, q: .8, to: 70, attack: .02 }); tone(o, 82, 0, .7, { to: 36, vol: .6, attack: .006 }); for (let i = 0; i < 12; i++) puff(o, .05 + i * any(.05, .09), .08, { vol: .34 * (1 - i / 16), freq: any(500, 1900), q: 1.3, to: 260, attack: .002 }); }, 1, 16),
    stomp: make(o => { if (!reel(o, take('thump'), 0, { rate: any(.95, 1.05), vol: MORE.stomp })) thud(o); }, 1, 16),
    tread: huge((o, k = 1) => { if (!reel(o, take('tread'), 0, { rate: any(.9, 1.1), vol: k })) { tone(o, 88, 0, .14, { to: 40, vol: k, attack: .004 }); puff(o, 0, .12, { vol: .6 * k, type: 'lowpass', freq: 420, q: .7, to: 120, attack: .003 }); } }),
    bellow: huge(o => { if (!reel(o, take('gus'), 0, { rate: any(.96, 1.04) })) voice(o, 0, VOICE.gus); }, 24, .5, .6),
    gurgle: make(o => { if (reel(o, take('gurgle'), 0, { rate: any(.97, 1.03), vol: MORE.gurgle })) return; for (let i = 0; i < 9; i++) { const t = i * .1 + any(0, .03), f = any(180, 250) * (1 + i * .08); tone(o, f, t, .09, { to: f * 1.8, vol: .30, attack: .012 }); puff(o, t, .08, { vol: .22, type: 'lowpass', freq: 520 + i * 45, q: 3, attack: .012 }); } puff(o, 0, 1.0, { vol: .20, type: 'lowpass', freq: 240, q: 1.2, to: 560, attack: .3 }); }, 1, 14),
    spit: make(o => { if (reel(o, take('spit'), 0, { rate: any(.95, 1.08), vol: MORE.spit })) return; puff(o, 0, .16, { vol: .7, freq: 2600, q: .8, to: 700, attack: .004 }); puff(o, 0, .07, { vol: .5, type: 'lowpass', freq: 900, q: 1, to: 300, attack: .003 }); tone(o, 420, 0, .12, { to: 120, vol: .40, attack: .004 }); puff(o, .05, .30, { vol: .16, freq: 1500, q: 1.2, to: 500, attack: .02 }); }, 1, 14),
    glop: make(o => { if (reel(o, take('glop'), 0, { rate: any(.93, 1.07), vol: MORE.glop })) return; puff(o, 0, .20, { vol: .65, type: 'lowpass', freq: 1100, q: 2.4, to: 220, attack: .006 }); tone(o, 170, 0, .20, { to: 52, vol: .55, attack: .005 }); puff(o, .02, .12, { vol: .30, freq: 2400, q: .9, to: 900, attack: .004 }); for (const [t, f] of [[.13, 420], [.22, 310], [.34, 520], [.47, 380]]) { tone(o, f, t, .07, { to: f * 1.9, vol: .16, attack: .01 }); puff(o, t, .06, { vol: .12, type: 'lowpass', freq: f * 2.2, q: 3, attack: .01 }); } }, 1, 12),
    magic: make(o => { if (reel(o, take('magic'), 0, { rate: any(.98, 1.02), vol: MORE.magic })) return; tone(o, 74, 0, .55, { to: 30, vol: .7, attack: .004 }); puff(o, 0, .4, { vol: .45, type: 'lowpass', freq: 300, q: .7, to: 80, attack: .004 }); [392, 587, 784, 1175].forEach((f, i) => { tone(o, f, .03 + i * .035, 1.5, { to: f * 1.5, vol: .12, attack: .03, bend: 1.3 }); tone(o, f * 1.007, .03 + i * .035, 1.5, { to: f * 1.512, vol: .09, attack: .03, bend: 1.3 }); }); puff(o, .02, 1.6, { vol: .30, freq: 1800, q: 1.4, to: 6500, attack: .12 }); for (let i = 0; i < 7; i++) tone(o, any(1800, 3600), .25 + i * .16 + any(0, .08), .22, { vol: .05, type: 'triangle', attack: .004 }); }, 1, 16),
    chirp: make(o => { if (reel(o, take('mite'), 0, { rate: 1.6 * any(.95, 1.06), vol: MORE.chirp })) return; const f = any(1750, 2050); [1, 1.24, 1.1, 1.42].forEach((k, i) => { tone(o, f * k, i * .075, .07, { to: f * k * 1.22, vol: .17, type: 'triangle', attack: .006, bend: .05 }); tone(o, f * k * 2.01, i * .075, .05, { to: f * k * 2.4, vol: .035, attack: .006, bend: .05 }); }); puff(o, 0, .3, { vol: .035, freq: 6200, q: 1.5, attack: .05 }); }, 1, 9),
    hiss: huge(o => { if (reel(o, take('hiss'), 0, { rate: any(.97, 1.03), vol: MORE.hiss })) return; puff(o, 0, 1.0, { vol: .55, freq: 3000, q: .7, to: 6400, attack: .32 }); puff(o, 0, .95, { vol: .30, type: 'lowpass', freq: 420, q: 1.2, to: 900, attack: .3 }); for (let i = 0; i < 24; i++) { const u = i / 24; puff(o, .05 + u * .88 + any(0, .012), .022, { vol: .16 + .42 * u, freq: any(1300, 2400) * (1 + .5 * u), q: 3.2, attack: .001 }); } tone(o, 74, 0, .95, { to: 132, vol: .22, type: 'sawtooth', attack: .3 }); }),
    shriek: huge(o => { const k = any(.95, 1.05); if (reel(o, take('shriek'), 0, { rate: any(.97, 1.03), vol: MORE.shriek })) return; if (reel(o, take('roar'), 0, { rate: 1.85 * k, vol: .85 })) { reel(o, take('roar'), .04, { rate: 2.75 * k, vol: .55 }); puff(o, .02, .8, { vol: .22, freq: 3400, q: .8, to: 6200, attack: .1 }); return; }
      voice(o, 0, { f: any(300, 330), long: 1.05, size: 1.25, rough: 1, air: 1.3, rattle: 31, open: 1, vol: .62, thump: .35, pitch: [[0, .6], [.12, 1.1], [.6, 1.2], [1, .7]], loud: [[0, 0], [.07, 1], [.7, .9], [1, .05]] }); voice(o, .03, { f: any(1180, 1300), long: .85, size: .6, rough: .9, air: 1, rattle: 43, vol: .30, pitch: [[0, .8], [.2, 1.15], [1, .72]], loud: [[0, 0], [.1, 1], [.7, .7], [1, .03]] }); }, 24, .45, .7),
    patter: huge((o, k = 1) => { for (let i = 0; i < 4; i++) { const t = i * any(.022, .038), v = any(.7, 1) * k; tone(o, any(115, 150), t, .08, { to: 52, vol: .42 * v, attack: .003 }); puff(o, t, .045, { vol: .30 * v, freq: any(900, 1700), q: 1.1, to: 350, attack: .001 }); puff(o, t + .004, .02, { vol: .12 * v, freq: any(3200, 5200), q: 2, attack: .001 }); } }),
    drum: huge(o => { for (let i = 0; i < 13; i++) { const t = i * .108, v = .45 + .55 * i / 12, f = i % 2 ? 132 : 108; if (reel(o, take('paw'), t, { rate: (i % 2 ? 1.75 : 1.45) * any(.97, 1.03), vol: .8 * v })) continue; tone(o, f, t, .12, { to: f * .42, vol: .62 * v, attack: .003 }); puff(o, t, .05, { vol: .34 * v, type: 'lowpass', freq: 900, q: 1, to: 260, attack: .001 }); } puff(o, 0, 1.4, { vol: .12, type: 'lowpass', freq: 160, q: 1, to: 120, attack: .3 }); }),
    zip: huge(o => { if (reel(o, take('zip'), 0, { rate: any(.96, 1.04), vol: MORE.zip })) return; puff(o, 0, 1.05, { vol: .50, freq: 480, q: 2.2, to: 5200, attack: .10 }); tone(o, 190, 0, 1.0, { to: 1500, vol: .17, type: 'sawtooth', attack: .08, bend: .95 }); puff(o, 0, .22, { vol: .42, type: 'lowpass', freq: 700, q: .8, to: 200, attack: .004 }); for (let i = 0; i < 12; i++) puff(o, .06 + i * .075, .02, { vol: .16, freq: 1700 + i * 260, q: 3, attack: .001 }); }, 24, .3, .5),
    thwip: huge(o => { puff(o, 0, .12, { vol: .75, freq: 5200, q: .9, to: 1100, attack: .002 }); tone(o, 1150, 0, .11, { to: 210, vol: .36, type: 'triangle', attack: .002 }); tone(o, 210, 0, .10, { to: 74, vol: .55, attack: .002 }); puff(o, .05, .42, { vol: .16, freq: 3600, q: 1.4, to: 1500, attack: .02 }); }, 24, .25, .25),
    webbed: make(o => { puff(o, 0, .17, { vol: .62, type: 'lowpass', freq: 1900, q: 1.8, to: 260, attack: .004 }); tone(o, 205, 0, .16, { to: 66, vol: .48, attack: .004 }); for (const [t, f] of [[.10, 620], [.19, 840], [.31, 560], [.42, 980]]) tone(o, f, t, .085, { to: f * 1.55, vol: .085, type: 'triangle', attack: .012, bend: .07 }); for (let i = 0; i < 9; i++) puff(o, .05 + i * .05 + any(0, .03), .022, { vol: .20 * (1 - i / 12), freq: any(3200, 7200), q: 3, attack: .001 }); }, 1, 10),
    creak: huge(o => { for (const [t, f] of [[0, 310], [.15, 350], [.27, 395], [.37, 450]]) { tone(o, f, t, .11, { to: f * 1.32, vol: .15, type: 'sawtooth', attack: .02, bend: .09 }); puff(o, t, .09, { vol: .18, freq: f * 5, q: 5, to: f * 6.5, attack: .02 }); } tone(o, 2100, .36, .92, { to: 430, vol: .24, attack: .07, bend: .9 }); puff(o, .40, .88, { vol: .20, freq: 2600, q: 1.6, to: 620, attack: .25 }); }),
    rustle: make(o => { for (let i = 0; i < 9; i++) puff(o, i * .13 + any(0, .07), any(.14, .26), { vol: .42 * (1 - i / 13), freq: any(2200, 5200), q: .8, to: any(1400, 3000), attack: .03 }); for (let i = 0; i < 5; i++) puff(o, any(.1, 1.1), .03, { vol: .3, freq: any(1500, 3000), q: 2, attack: .001 }); }, 1, 14),
    squish: make(o => { puff(o, 0, .17, { vol: .55, type: 'lowpass', freq: 950, q: 3, to: 210, attack: .012 }); tone(o, 185, .01, .15, { to: 60, vol: .45, attack: .008 }); puff(o, .10, .15, { vol: .38, freq: 480, q: 4, to: 1500, attack: .035 }); tone(o, 118, .13, .10, { to: 290, vol: .18, attack: .02, bend: .08 }); }),
    unstick: make(o => { puff(o, 0, .13, { vol: .38, freq: 380, q: 5, to: 1900, attack: .05 }); tone(o, 230, .09, .07, { to: 640, vol: .34, attack: .004, bend: .05 }); puff(o, .11, .03, { vol: .28, freq: 2600, q: 1.5 }); }),
    buzz: make(o => { const f = any(165, 215); for (const [k, v] of [[1, .16], [2.02, .10], [3.07, .05]]) tone(o, f * k, 0, any(.4, .7), { to: f * k * any(.88, 1.14), vol: v, type: 'sawtooth', attack: .09 }); }, 1, 4),
    spray: make(o => { tone(o, 1500, 0, .018, { vol: .10, type: 'square' }); puff(o, .01, .95, { vol: .42, freq: 6800, q: .7, to: 5200, attack: .03 }); puff(o, .01, .85, { vol: .22, freq: 3100, q: .9, to: 2300, attack: .04 }); puff(o, .02, .5, { vol: .10, type: 'lowpass', freq: 900, q: .7, attack: .05 }); }),
    sneeze: make(o => { puff(o, 0, .42, { vol: .16, freq: 520, q: 2.2, to: 1250, attack: .3 }); puff(o, .46, .36, { vol: .20, freq: 640, q: 2.2, to: 1500, attack: .28 }); puff(o, .93, .5, { vol: .95, freq: 1900, q: .7, to: 380, attack: .008 }); puff(o, .93, .7, { vol: .5, type: 'lowpass', freq: 520, q: .8, to: 140, attack: .01 }); tone(o, 150, .93, .42, { to: 58, vol: .55, type: 'sawtooth', attack: .01 }); tone(o, 300, .93, .2, { to: 120, vol: .22, type: 'sawtooth', attack: .008 }); }, 1, 16),
    word: make(o => { const f = any(300, 380); [1, 1.26, 1.12].forEach((k, i) => tone(o, f * k, i * .055, .06, { vol: .10, type: 'triangle', attack: .008 })); }),
    page: make(o => { puff(o, 0, .20, { vol: .22, freq: 3200, q: .7, to: 1500, attack: .05 }); puff(o, .12, .10, { vol: .20, freq: 5200, q: .8, to: 2600, attack: .02 }); }),
  });
  for (const k in play) play[k].id = k;
  const N = {};
  function nature() {
    const loop = (type, freq, q, vol = 0, to = air) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = hiss; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(to); s.start(0, Math.random()); return g; }, wave = (rate, amount, to) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = rate; g.gain.value = amount; o.connect(g); g.connect(to); o.start(); };
    N.falls = loop('lowpass', 850, .4); N.spray = loop('bandpass', 2600, .4); N.river = loop('bandpass', 620, .7); const leaves = loop('bandpass', 1900, .35, .030); wave(.11, .016, leaves.gain);
    N.bugs = ac.createGain(); N.bugs.gain.value = 0; N.bugs.connect(air); for (const [f, r, v, s] of [[4900, 27, .020, .07], [6300, 34, .012, .043]]) { const g = loop('bandpass', f, 9, v, N.bugs); wave(r, v, g.gain); wave(s, v * .8, g.gain); }
    N.grill = ac.createGain(); N.grill.gain.value = 0; N.grill.connect(air); const fat = loop('bandpass', 5600, .5, .60, N.grill), hot = loop('bandpass', 3100, 1.4, .22, N.grill); wave(7.3, .16, fat.gain); wave(2.9, .13, fat.gain); wave(4.7, .10, hot.gain); N.pop = 1;
    N.bird = 1.5; N.beat = 0; N.due = 0;
    N.wind = loop('bandpass', 420, .55); N.rush = loop('bandpass', 1500, .7);
  }
  const CALLS = { jungle: [
    o => { const f = any(2100, 2900); for (let i = 0; i < 3; i++) tone(o, f, i * .16, .12, { to: f * 1.28, vol: .10, attack: .02 }); },
    o => { const f = any(1500, 1900); tone(o, f, 0, .34, { to: f * .72, vol: .11, attack: .04 }); tone(o, f * .9, .42, .5, { to: f * .55, vol: .11, attack: .05 }); },
    o => { const f = any(3000, 4000), n = 7 + Math.floor(Math.random() * 7); for (let i = 0; i < n; i++) tone(o, f * (1 + .04 * (i % 2)), i * .055, .045, { vol: .07, attack: .006 }); },
    o => { for (let i = 0; i < 4; i++) { tone(o, any(560, 640), i * .27, .16, { to: 430, vol: .09, type: 'sawtooth', attack: .02 }); puff(o, i * .27, .12, { vol: .05, freq: 1300, q: 2 }); } },
    o => { const f = any(1150, 1400); tone(o, f, 0, .22, { to: f * 1.5, vol: .10, attack: .03 }); tone(o, f * 1.5, .26, .5, { to: f * 1.46, vol: .10, attack: .03 }); },
  ], yard: [
    o => { const f = any(3900, 4300), n = 3 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) tone(o, f, i * .24, .17, { to: f * .52, vol: .10, attack: .02, bend: .15 }); },
    o => { const f = any(2300, 2900), s = [1, 1.18, .92, 1.10, .86, 1.22]; for (let i = 0; i < 6; i++) tone(o, f * s[i], i * .20, .13, { to: f * s[(i + 2) % 6], vol: .08, attack: .025 }); },
    o => { const f = any(3500, 3800); tone(o, f, 0, .30, { to: f * .98, vol: .09, attack: .03 }); tone(o, f * .80, .36, .26, { to: f * .78, vol: .08, attack: .03 }); tone(o, f * .80, .66, .26, { to: f * .78, vol: .07, attack: .03 }); },
    o => { const f = any(480, 540); for (const [t, l, k] of [[0, .22, 1], [.24, .42, 1.28], [.92, .34, 1], [1.40, .34, 1], [1.88, .34, 1]]) tone(o, f * k, t, l, { to: f * k * .96, vol: .13, attack: .05 }); },
    o => { for (let i = 0; i < 3; i++) { puff(o, i * .30, .17, { vol: .10, freq: 1500, q: 4, to: 1150, attack: .012 }); tone(o, 760, i * .30, .17, { to: 610, vol: .035, type: 'sawtooth', attack: .012 }); } },
  ] };
  CALLS.night = [
    o => { const f = any(300, 345); for (const [t, l] of [[0, .26], [.42, .15], [.62, .30], [1.24, .34], [1.84, .42]]) tone(o, f, t, l, { to: f * .93, vol: .13, attack: .06 }); },
    o => { const f = any(4300, 4900), n = 2 + Math.floor(Math.random() * 3); for (let k = 0; k < n; k++) for (let i = 0; i < 3; i++) tone(o, f, k * .62 + i * .052, .034, { vol: .06, attack: .006 }); },
    o => { const f = any(1900, 2300), n = 5 + Math.floor(Math.random() * 6); for (let i = 0; i < n; i++) tone(o, f, i * .21, .09, { to: f * 1.22, vol: .07, attack: .015 }); },
    o => { const f = any(4300, 4900), n = 2 + Math.floor(Math.random() * 3); for (let k = 0; k < n; k++) for (let i = 0; i < 3; i++) tone(o, f * 1.07, k * .55 + i * .048, .030, { vol: .05, attack: .006 }); },
  ];
  const gull = (o, f, at, long, v) => { tone(o, f * .72, at, .09, { to: f, vol: v, type: 'triangle', attack: .02 }); tone(o, f, at + .07, long, { to: f * .62, vol: v, type: 'triangle', attack: .015 }); tone(o, f * 2.01, at + .07, long * .8, { to: f * 1.22, vol: v * .34, attack: .015 }); puff(o, at + .05, long * .7, { vol: v * .30, freq: f * 2.2, q: 5, to: f * 1.4, attack: .02 }); };
  const bell = o => { const f = 1180; for (const at of pick([[0, .34], [0, .34, 1.15, 1.49]])) for (const [k, v, l] of [[1, .10, 1.5], [2.41, .05, .8], [3.9, .03, .4], [.5, .03, 1.7]]) tone(o, f * k, at, l, { vol: v, attack: .002 }); };
  CALLS.sea = [
    o => { const f = any(1150, 1450); gull(o, f, 0, any(.5, .75), .12); },
    o => { const f = any(1200, 1500), n = 4 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) gull(o, f * (1 - i * .035), i * .25, .16, .11); },
    o => { const f = any(1250, 1600); gull(o, f, 0, .30, .09); gull(o, f * 1.06, .55, .30, .10); gull(o, f * .94, 1.12, .48, .10); },
    o => { const f = any(900, 1100); for (let i = 0; i < 3; i++) gull(o, f, i * .36, .14, .08); },
    bell,
  ];
  CALLS.seaNight = [
    bell,
    o => { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { tone(o, any(1750, 1950), i * any(.5, .8), .22, { vol: .05, attack: .002 }); tone(o, 3900, i * .6, .07, { vol: .02, attack: .002 }); } },
    o => { tone(o, any(150, 190), 0, .9, { to: any(200, 260), vol: .05, type: 'sawtooth', attack: .3 }); puff(o, .1, .8, { vol: .05, freq: 420, q: 6, to: 560, attack: .25 }); },
  ];
  const dog = o => { const n = 2 + Math.floor(Math.random() * 3), who = pick(['collie', 'ruffs', 'large', 'scottie']), k = any(.88, 1.08); let t = 0; for (let i = 0; i < n; i++) { if (reel(o, take(who, i), t, { rate: k * any(.98, 1.02), vol: .5 * any(.8, 1) })) { t += any(.42, .85); continue; } tone(o, any(330, 370), t, .13, { to: 210, vol: .20, type: 'sawtooth', attack: .012 }); puff(o, t, .11, { vol: .16, freq: 900, q: 1.1, to: 480, attack: .01 }); t += any(.28, .46); } };
  const T = {
    low: (t, v) => { tone(drums, 118, t, .34, { to: 58, vol: .85 * v, bend: .12 }); puff(drums, t, .03, { vol: .10 * v, freq: 700, q: .8 }); }, mid: (t, v) => tone(drums, 205, t, .20, { to: 138, vol: .48 * v, bend: .08 }), high: (t, v) => tone(drums, 330, t, .12, { to: 262, vol: .32 * v, bend: .05 }),
    slap: (t, v) => { puff(drums, t, .05, { vol: .26 * v, freq: 1700, q: .9 }); tone(drums, 410, t, .06, { to: 300, vol: .18 * v }); }, shake: (t, v) => puff(drums, t, .05, { vol: .085 * v, freq: 7200, q: .8, attack: .012 }), bar: (t, v, f) => { tone(drums, f, t, .5, { vol: .15 * v, type: 'triangle' }); tone(drums, f * 4, t, .08, { vol: .035 * v }); },
  };
  const LINE = { low: 'x..x..x.x..x....', mid: '....x..x....x.x.', high: '..x..x....x..x.x', slap: '....x.......x...', shake: 'x.xxx.xxx.xxx.xx' }, TUNE = [0, null, 7, null, 10, 12, null, 7, null, 5, null, 3, 5, null, 7, null, 0, null, 7, 10, null, 12, null, 15, 12, null, 10, null, 7, null, 5, null];
  let mood = 'off', heat = 0;
  function drum() {
    const want = { off: 0, title: .30, match: heat * .24 }[mood] ?? 0; drums.gain.setTargetAtTime(want, ac.currentTime, want ? .5 : .9); if (want < .02) { N.due = 0; return; }
    const beat = 60 / (mood === 'title' ? 98 : 112) / 4; if (!N.due || N.due < ac.currentTime - .3) { N.due = ac.currentTime + .06; N.beat = 0; }
    while (N.due < ac.currentTime + .16) { const s = N.beat % 16, t = N.due - ac.currentTime + (s % 2 ? beat * .12 : 0), bar = Math.floor(N.beat / 16) % 4; for (const [k, l] of Object.entries(LINE)) if (l[s] === 'x') { if (mood === 'title' && k === 'slap' && bar < 1) continue; T[k](t, (s % 4 ? .78 : 1) * any(.86, 1.06)); } if (bar === 3 && s > 11) T.mid(t, .7); if (mood === 'title') { const n = TUNE[N.beat % 32]; if (n !== null && Math.floor(N.beat / 32) % 4 !== 3) T.bar(t, .9, 220 * 2 ** (n / 12)); } N.beat++; N.due += beat; }
  }
  function tick(dt, x, z, yaw, danger = 0, grill = null, wind = 0) {
    ear.x = x; ear.z = z; ear.yaw = yaw; if (!ac || ac.state !== 'running') return; heat = damp(heat, danger, danger > heat ? 2.2 : .5, dt); N.t = (N.t || 0) - dt; drum();
    if (N.t < 0) { N.t = .15; const t = ac.currentTime, h = Here.HEAR, w = mood === 'off' ? 0 : wind; N.wind.gain.setTargetAtTime(w * .34, t, .18); N.rush.gain.setTargetAtTime(w * w * .13, t, .18); const f = h.falls ? Math.hypot(x - h.falls[0], z - h.falls[1]) : 999, r = Math.max(0, Here.toWater(x, z)); N.falls.gain.setTargetAtTime(.40 / (1 + (f / 7) ** 1.7), t, .2); N.spray.gain.setTargetAtTime(.16 / (1 + (f / 5) ** 2), t, .2); N.river.gain.setTargetAtTime(h.water / (1 + (r / 4) ** 1.6), t, .2); N.bugs.gain.setTargetAtTime(World.night && !h.night ? Math.max(h.bugs * 1.2, .75) : h.bugs, t, .3); air.gain.setTargetAtTime(mood === 'off' ? 0 : mood === 'title' ? .55 : .85, t, .6); const s = grill ? Math.hypot(x - grill.x, z - grill.z) : 99; N.grill.gain.setTargetAtTime(s < 26 ? .10 / (1 + (s / 2.6) ** 1.9) : 0, t, .2); N.close = s; }
    if (N.close < 9 && mood !== 'off' && (N.pop -= dt) < 0) { N.pop = any(.15, 1.1); const o = from(grill?.x ?? x, grill?.z ?? z, 1, 4); if (o) puff(o, 0, .018, { vol: any(.2, .7), freq: any(3000, 7000), q: 2.5 }); }
    if ((N.bird -= dt) < 0) { N.bird = any(1.6, 6.5); const a = Math.random() * TAU, d = any(9, 30), o = from(x + Math.cos(a) * d, z + Math.sin(a) * d, mood === 'title' ? 1.1 : 1.7, 9); if (o) (Here.HEAR.dog && Math.random() < .07 ? dog : pick(CALLS[World.night ? Here.HEAR.night || 'night' : Here.HEAR.birds]))(o); }
  }
  function set(v) { on = v; if (ac) { build.all.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, .03); } asMedia(); if (on) start(); }
  return { start, hush, play, tick, set, build, ready, clips, LOUD, VOICE, get on() { return on; }, get state() { return ac ? ac.state : 'none'; }, set mood(m) { mood = m; }, get mood() { return mood; }, get ac() { return ac; } };
})();
