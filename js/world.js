let Here = null;
const World = (() => {
  const MAPS = Object.fromEntries([Jungle, Neighborhood].map(m => [m.key, m])), kept = {}, U = Look.U, wait = () => new Promise(r => setTimeout(r, 0));
  const PLAY = Object.fromEntries(Object.values(MAPS).map(m => [m.key, { key: m.key, map: m.key, name: m.name, growing: m.growing, label: m.label }]));
  PLAY.mystery = { key: 'mystery', map: 'neighborhood', name: 'Side Quest', growing: Neighborhood.growing, label: Neighborhood.label, mystery: true };
  PLAY.horde = { key: 'horde', map: 'neighborhood', name: 'Dog Horde', growing: Neighborhood.growing, label: Neighborhood.label, horde: true };
  async function go(key, { R, S, cheap = false, step = () => {} }) {
    const map = MAPS[key]; if (Here === map) return map;
    if (Here) { const old = kept[Here.key]; S.remove(old.group); if (cheap) { toss(old); delete kept[Here.key]; } }
    let k = kept[key]; const isNew = !k; if (isNew) k = { touch: Touch.fresh(map.HALF), walk: Walk.fresh(map.HALF), hide: Hide.fresh(map.HALF) };
    Here = map; Touch.use(k.touch); Walk.use(k.walk, map.ground); Hide.use(k.hide); Look.day(map.DAY); U.lamps.value.forEach((l, i) => l.set(...(map.LAMPS[i] || [0, -99, 0, .1])));
    if (isNew) {
      step(.02); await wait(); U.mats.value = k.mats = map.surfaces(); step(.16); await wait(); U.leaves.value = k.leaves = map.leaves(cheap ? 1024 : 2048); step(.28); await wait();
      k.group = await map.build(f => step(.28 + f * .56)); k.pics = map.parts.pics; Look.blankMirror();
    }
    U.mats.value = k.mats; U.leaves.value = k.leaves; U.ground.value = k.pics.ground; U.open.value = k.pics.open; S.add(k.group); for (const m of map.parts.low) m.visible = true;
    Look.bakeSun(R, S, cheap ? 2048 : 4096); step(.88); await wait();
    if (isNew) { const [x, y, z] = map.MIRROR; k.env = Look.bakeMirror(R, S, x, y, z, 128); step(.90); await wait(); k.paths = Paths.build(); k.chart = Screen.drawChart(); kept[key] = k; } else { U.env.value = k.env; Paths.use(k.paths); Screen.useChart(k.chart); }
    step(1); return map;
  }
  function toss(k) {
    const mats = new Set(); k.group.traverse(o => { o.geometry?.dispose(); if (o.material) mats.add(o.material); }); for (const m of mats) m.dispose();
    for (const t of [k.mats, k.leaves, k.pics.ground, k.pics.open]) t.dispose(); k.env.giveBack();
  }
  return { MAPS, PLAY, go, kept };
})();
