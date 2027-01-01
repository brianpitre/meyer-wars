let Here = null;
const seaAt = (x, z, y) => Here.tide ? Here.tide(x, z, y) : Here.WATER;
const someFloor = (x, z, r) => Here.DECKS ? Here.DECKS[Math.floor(r() * Here.DECKS.length)] : Here.ground(x, z);
const World = (() => {
  const MAPS = Object.fromEntries([Jungle, Neighborhood, Ship].map(m => [m.key, m])), kept = {}, U = Look.U, wait = () => new Promise(r => setTimeout(r, 0));
  let night = false;
  function dusk(on) {
    night = !!on; const k = kept[Here.key]; Look.day(night ? Here.NIGHT : Here.DAY);
    if (night) { Look.lights = Here.LIGHTS; Look.shine({ x: Here.MIRROR[0], y: Here.MIRROR[1], z: Here.MIRROR[2] }); } else if (Here.INSIDE) { Look.lights = Here.INSIDE; Look.shine({ x: Here.MIRROR[0], y: Here.MIRROR[1], z: Here.MIRROR[2] }); } else Look.lamps(Look.glows(Here.LAMPS));
    if (k?.env) U.env.value = night ? k.dark : k.env;
  }
  const PLAY = Object.fromEntries(Object.values(MAPS).map(m => [m.key, { key: m.key, map: m.key, name: m.name, growing: m.growing, label: m.label }]));
  PLAY.mystery = { key: 'mystery', map: 'neighborhood', name: 'Side Quest', growing: Neighborhood.growing, label: Neighborhood.label, mystery: true };
  PLAY.horde = { key: 'horde', map: 'neighborhood', name: 'Dog Horde', growing: Neighborhood.growing, label: Neighborhood.label, horde: true, cast: 'dogs', calling: 'Calling all dogs' };
  PLAY.dinos = { key: 'dinos', map: 'jungle', name: 'Dino Horde', growing: Jungle.growing, label: Jungle.label, horde: true, cast: 'dinos', calling: 'Waking the dinosaurs' };
  async function go(key, { R, S, cheap = false, step = () => {} }) {
    const map = MAPS[key]; if (Here === map) return map; Butterflies.hide(); Passengers.hide();
    if (Here) { const old = kept[Here.key]; S.remove(old.group); if (cheap) { toss(old); delete kept[Here.key]; } }
    let k = kept[key]; const isNew = !k; if (isNew) k = { touch: Touch.fresh(map.HALF), walk: Walk.fresh(map.HALF), hide: Hide.fresh(map.HALF) };
    Here = map; Touch.use(k.touch); Walk.use(k.walk, map.ground); Hide.use(k.hide); Look.day(map.DAY); Look.lamps(Look.glows(map.LAMPS));
    if (isNew) {
      step(.02); await wait(); U.mats.value = k.mats = map.surfaces(); step(.16); await wait(); U.leaves.value = k.leaves = map.leaves(cheap ? 1024 : 2048); step(.28); await wait();
      k.group = await map.build(f => step(.28 + f * .56)); k.pics = map.parts.pics; Look.blankMirror();
    }
    U.mats.value = k.mats; U.leaves.value = k.leaves; U.ground.value = k.pics.ground; U.open.value = k.pics.open; U.rooms.value = k.pics.rooms || null; S.add(k.group); for (const m of map.parts.low) m.visible = true;
    Look.bakeSun(R, S, cheap ? 2048 : 4096); step(.88); await wait();
    if (isNew) { const [x, y, z] = map.MIRROR; k.env = Look.bakeMirror(R, S, x, y, z, 128); step(.90); await wait(); kept[key] = k; const was = night; dusk(true); k.dark = Look.bakeMirror(R, S, x, y, z, 128); night = was; await wait(); k.paths = Paths.build(); k.chart = Screen.drawChart(); } else { Paths.use(k.paths); Screen.useChart(k.chart); }
    dusk(night); Butterflies.settle(S); await Passengers.settle(S, R, f => step(.90 + f * .10)); step(1); return map;
  }
  function toss(k) {
    const mats = new Set(); k.group.traverse(o => { o.geometry?.dispose(); if (o.material) mats.add(o.material); }); for (const m of mats) m.dispose();
    for (const t of [k.mats, k.leaves, ...Object.values(k.pics)]) t.dispose(); k.env.giveBack(); k.dark?.giveBack();
  }
  Look.daylight = () => { if (!night || !Here) return null; dusk(false); return () => dusk(true); };
  return { MAPS, PLAY, go, kept, dusk, get night() { return night; } };
})();
