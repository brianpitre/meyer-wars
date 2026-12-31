const Controls = (() => {
  const held = new Set(), $ = id => document.getElementById(id), on = {};
  let area, live = false, kind = matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches ? 'touch' : 'keys', sense = 1;
  let lookX = 0, lookY = 0, fire = false, zoom = false, jump = false, duck = false, locked = false, wanted = false, edge = [0, 0], stick = null, drag = null, fireDrag = null, touchZoom = false, padWas = [], steerWas = [0, 0];
  function use(k) { if (kind === k) return; kind = k; document.body.dataset.input = k; on.kind?.(k); }
  function grab() {
    wanted = true; if (kind === 'touch' || !area.requestPointerLock) return;
    try { const p = area.requestPointerLock(); p?.catch?.(() => {}); } catch {}
  }
  function letGo() { wanted = false; try { if (document.pointerLockElement) document.exitPointerLock(); } catch {} }
  function startMouse() {
    document.addEventListener('pointerlockchange', () => { const was = locked; locked = document.pointerLockElement === area; document.body.classList.toggle('free', !locked); edge = [0, 0]; if (was && !locked && live && wanted) { wanted = false; on.pause?.(); } });
    document.addEventListener('pointerlockerror', () => {});
    document.body.classList.add('free');
    addEventListener('mousemove', e => { if (!live || e.sourceCapabilities?.firesTouchEvents) return; use('keys'); const mx = clamp(e.movementX || 0, -260, 260), my = clamp(e.movementY || 0, -260, 260); lookX += mx * .0021; lookY += my * .0021; if (!locked) { const x = e.clientX / innerWidth, y = e.clientY / innerHeight; edge = [x < .05 ? (x - .05) / .05 : x > .95 ? (x - .95) / .05 : 0, y < .05 ? (y - .05) / .05 : y > .95 ? (y - .95) / .05 : 0]; } });
    document.addEventListener('mouseleave', () => { edge = [0, 0]; });
    area.addEventListener('mousedown', e => { if (!live) return; e.preventDefault(); use('keys'); if (!locked) grab(); if (e.button === 0) fire = true; if (e.button === 2) zoom = true; if (e.button === 1) on.swap?.(); });
    addEventListener('mouseup', e => { if (e.button === 0) fire = false; if (e.button === 2) zoom = false; }); area.addEventListener('contextmenu', e => e.preventDefault());
    let spun = 0; addEventListener('wheel', e => { if (!live || Math.abs(e.deltaY) < 4 || performance.now() - spun < 260) return; spun = performance.now(); on.swap?.(); }, { passive: true });
  }
  function startKeys() {
    addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) on.pause?.(); return; } if (!live) { if (on.menu?.(e)) { use('keys'); e.preventDefault(); } return; } use('keys'); held.add(e.code); if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault(); if (e.repeat) return;
      if (e.code === 'Space') { if (duck) duck = false; else jump = true; } if (e.code === 'KeyC') duck = !duck; if (e.code === 'KeyQ') on.swap?.(); if (e.code === 'KeyE') on.use?.(); if (e.code === 'KeyN' || e.code === 'Tab') on.notes?.(); if (e.code === 'KeyM') on.notes?.('map'); if (e.code === 'Digit1') on.swap?.('rookie'); if (e.code === 'Digit2') on.swap?.('special'); if (e.code === 'KeyF') fire = true;
    });
    addEventListener('keyup', e => { held.delete(e.code); if (e.code === 'KeyF') fire = false; }); addEventListener('blur', () => { held.clear(); fire = zoom = false; if (live && !locked && kind === 'keys') on.pause?.(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && live) on.pause?.(); });
  }
  function startTouch() {
    const knob = $('knob'), base = $('stick'), REACH = 54;
    const down = e => { if (e.pointerType !== 'touch' || !live) return; e.preventDefault(); use('touch'); if (e.clientX < innerWidth * .42 && !stick) { stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 }; base.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; base.classList.add('on'); knob.style.transform = ''; } else if (!drag) drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; };
    const turnBy = (d, e) => { const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; const quick = 1 + Math.min(1.2, Math.hypot(dx, dy) / 26); lookX += dx * .0046 * quick; lookY += dy * .0040 * quick; };
    const move = e => { if (e.pointerType !== 'touch') return; if (stick?.id === e.pointerId) { let dx = e.clientX - stick.x0, dy = e.clientY - stick.y0; const l = Math.hypot(dx, dy); if (l > REACH) { dx *= REACH / l; dy *= REACH / l; } stick.x = dx / REACH; stick.y = dy / REACH; stick.far = l / REACH; knob.style.transform = `translate(${dx}px,${dy}px)`; } else if (drag?.id === e.pointerId) turnBy(drag, e); else if (fireDrag?.id === e.pointerId) turnBy(fireDrag, e); };
    const up = e => { if (stick?.id === e.pointerId) { stick = null; base.classList.remove('on'); } if (drag?.id === e.pointerId) drag = null; if (fireDrag?.id === e.pointerId) { fireDrag = null; fire = false; $('tfire').classList.remove('on'); } };
    area.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); area.addEventListener('touchstart', e => { if (live) e.preventDefault(); }, { passive: false }); area.addEventListener('touchmove', e => { if (live) e.preventDefault(); }, { passive: false });
    $('tfire').addEventListener('pointerdown', e => { if (!live) return; e.preventDefault(); if (e.pointerType === 'touch') use('touch'); try { $('tfire').releasePointerCapture(e.pointerId); } catch {} fireDrag = { id: e.pointerId, x: e.clientX, y: e.clientY }; fire = true; $('tfire').classList.add('on'); });
    const tap = (id, fn) => $(id).addEventListener('pointerdown', e => { if (!live) return; e.preventDefault(); fn(); }); tap('tjump', () => { if (duck) duck = false; else jump = true; }); tap('tzoom', () => { touchZoom = !touchZoom; $('tzoom').classList.toggle('on', touchZoom); }); tap('tduck', () => { duck = !duck; }); tap('tswap', () => on.swap?.()); tap('ttoy', () => on.use?.());
    document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => { if (live) e.preventDefault(); });
  }
  function pad(dt, out) {
    let p = null; try { p = [...(navigator.getGamepads?.() || [])].find(g => g && g.connected && g.mapping === 'standard'); } catch {} if (!p) return;
    const ax = i => { const v = p.axes[i] || 0, a = Math.abs(v); return a < .14 ? 0 : Math.sign(v) * (a - .14) / .86; }, b = i => (p.buttons[i]?.value || 0) > .35, hit = i => b(i) && !padWas[i], was = live, lx = ax(0), ly = ax(1), rx = ax(2), ry = ax(3);
    if (lx || ly || rx || ry || p.buttons.some(q => q.pressed)) use('pad');
    if (hit(9)) on.pause?.(); else if (hit(0)) on.press?.(); else if (hit(1)) on.back?.(); else if (hit(8)) on.notes?.(); else if (!live && hit(3)) on.swap?.(); else if (!live && hit(2)) on.choose?.();
    const flick = (k, v) => { const was = steerWas[k]; steerWas[k] = v > .6 ? 1 : v < -.6 ? -1 : 0; return steerWas[k] !== was ? steerWas[k] : 0; }, sx = flick(0, lx + b(15) - b(14)), sy = flick(1, ly + b(13) - b(12)); if (!live && (sx || sy)) on.steer?.(sx, sy);
    if (live && was && kind === 'pad') { out.x += lx; out.z -= ly; out.run = out.run || b(10) || Math.hypot(lx, ly) > .97; const c = v => Math.sign(v) * Math.abs(v) ** 1.7; out.lookX += c(rx) * 3.6 * dt; out.lookY += c(ry) * 2.5 * dt; out.fire = out.fire || b(7) || b(5); out.zoom = out.zoom || b(6) || b(4); if (hit(0)) { if (duck) duck = false; else out.jump = true; } if (hit(1)) duck = !duck; if (hit(3)) on.swap?.(); if (hit(2)) on.use?.(); }
    padWas = p.buttons.map((q, i) => b(i));
  }
  function read(dt) {
    const k = c => held.has(c) ? 1 : 0, out = { x: k('KeyD') + k('ArrowRight') - k('KeyA') - k('ArrowLeft'), z: k('KeyW') + k('ArrowUp') - k('KeyS') - k('ArrowDown'), run: !!(k('ShiftLeft') || k('ShiftRight')), lookX, lookY, fire, zoom: zoom || touchZoom, jump, duck, easy: kind !== 'keys' }; lookX = lookY = 0; jump = false;
    if (kind === 'keys' && !locked && live) { out.lookX += edge[0] * 2.6 * dt; out.lookY += edge[1] * 1.3 * dt; } if (stick) { out.x += stick.x; out.z -= stick.y; out.run = stick.far > .92 && -stick.y > .55; }
    pad(dt, out); out.duck = duck; const l = Math.hypot(out.x, out.z); if (l > 1) { out.x /= l; out.z /= l; } if (out.run && (duck || out.z < .1)) { if (duck && out.z > .1) duck = out.duck = false; else out.run = false; } out.lookX *= sense; out.lookY *= sense; return out;
  }
  function clear() { held.clear(); fire = zoom = jump = duck = touchZoom = false; lookX = lookY = 0; stick = drag = fireDrag = null; $('stick').classList.remove('on'); $('tzoom').classList.remove('on'); $('tfire').classList.remove('on'); }
  function start(el, events) { area = el; Object.assign(on, events); document.body.dataset.input = kind; startMouse(); startKeys(); startTouch(); }
  return { start, read, grab, letGo, clear, use, get live() { return live; }, set live(v) { live = v; if (!v) clear(); }, get kind() { return kind; }, get locked() { return locked; }, get sense() { return sense; }, set sense(v) { sense = v; }, get duck() { return duck; } };
})();
