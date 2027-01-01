const SETTINGS = {
  title: 'Meyer Wars',
  hitsToLose: 3,
  safeSeconds: 2,
  freeForAll: false,
  hiddenGuns: 4,
  gunsComeBack: 25,
  camper: true,
  difficulty: 'medium',
  hintCosts: 30,
  wrongCosts: 60,
  rooms: 'https://meyer-wars-rooms.meyer-wars.workers.dev',
};
const HORDE = {
  holdOut: 120, health: 100, medKit: 40, safe: 1.0, hopper: 40, refill: 9, toyLasts: 7, toysMost: 3, strength: 3,
  powerLasts: { speed: 12, strength: 12, ghost: 10, endless: 10 },
  spray: { reach: 4.5, lasts: 11, scare: 4, most: 1 },
  levels: {
    easy:   { dogs: 5, bite: .7,  every: 3.4, boss: 55,  pits: 22, piles: 7,  stuck: 2.0 },
    medium: { dogs: 7, bite: 1,   every: 2.6, boss: 80,  pits: 16, piles: 10, stuck: 2.6 },
    hard:   { dogs: 9, bite: 1.3, every: 1.9, boss: 110, pits: 11, piles: 13, stuck: 3.2 },
  },
  together: { more: [2, 4], sooner: [1.45, 1.9], tough: [2, 3], down: { easy: 10, medium: 16, hard: 24 }, help: 6, up: 50 },
};
const BREEDS = {
  mop:       { kind: 2, name: 'Mop Dog',         tint: '#D5CFC2', hits: 1,  bite: 5,  speed: 5.3, share: 2 },
  flyer:     { kind: 6, name: 'Flying Hound',    tint: '#F0A860', hits: 2,  bite: 6,  speed: 5.0, share: 1.5, flies: true },
  mutt:      { kind: 0, name: 'Mutt',            tint: '#E3B27C', hits: 2,  bite: 6,  speed: 5.7, share: 2.5 },
  hound:     { kind: 1, name: 'Bandana Hound',   tint: '#8FC4EA', hits: 3,  bite: 8,  speed: 5.5, share: 1.5 },
  shepherd:  { kind: 3, name: 'Shepherd',        tint: '#E8C27A', hits: 4,  bite: 10, speed: 6.3, share: 1.5 },
  dane:      { kind: 4, name: 'Great Dane',      tint: '#F4F1EA', hits: 6,  bite: 14, speed: 6.0, share: 1, only: 2 },
  chihuahua: { kind: 5, name: 'Super Chihuahua', tint: '#FF7A6B', hits: 10, bite: 12, speed: 6.8, share: 0, only: 1 },
};
const DINOS = {
  mop:       { kind: 0, name: 'Mopasaurus',       voice: 'mopasaurus',  tint: '#E9DDB8', hits: 1,  bite: 5,  speed: 5.3, share: 2 },
  flyer:     { kind: 1, name: 'Pterodactyl',      voice: 'pterodactyl', tint: '#F0A860', hits: 2,  bite: 6,  speed: 5.0, share: 1.5, flies: true },
  mutt:      { kind: 2, name: 'Raptor',           voice: 'raptor',      tint: '#E3B27C', hits: 2,  bite: 6,  speed: 5.7, share: 2.5 },
  hound:     { kind: 3, name: 'Bandana Duckbill', voice: 'duckbill',    tint: '#8FC4EA', hits: 3,  bite: 8,  speed: 5.5, share: 1.5 },
  shepherd:  { kind: 4, name: 'Stegosaurus',      voice: 'stegosaurus', tint: '#E8C27A', hits: 4,  bite: 10, speed: 6.3, share: 1.5 },
  dane:      { kind: 5, name: 'Triceratops',      voice: 'triceratops', tint: '#F4F1EA', hits: 6,  bite: 14, speed: 6.0, share: 1,   only: 2 },
  chihuahua: { kind: 6, name: 'Super Mini Rex',   voice: 'rex',         tint: '#FF7A6B', hits: 10, bite: 12, speed: 6.8, share: 0,   only: 1 },
};
const GUS = { kind: 7, name: 'Gus', voice: 'gus', tint: '#FF9A5C', big: 11, wind: 1.05, charge: 22, wave: 14, stomp: 18 };
const MARLEY = { kind: 7, name: 'Marley', tint: '#C9B79C', big: 6, charge: 22, wave: 14, stomp: 18 };
const RANK = { easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Night' };
const onRank = name => (name === RANK.expert ? 'at ' : 'on ') + name;
const LEVELS = {
  easy:   { react: 1.25, hit: .08, see: 28, burst: [1, 3], rest: [1.4, 2.5], speed: .74, dodge: .10, hunt: .15, breath: 6, team: false, star: .35 },
  medium: { react: .70,  hit: .12, see: 38, burst: [2, 4], rest: [.8, 1.7],  speed: .88, dodge: .45, hunt: .35, breath: 4, team: true, star: .65 },
  hard:   { react: .40,  hit: .20, see: 52, burst: [3, 6], rest: [.4, 1.0],  speed: 1.0, dodge: .85, hunt: .8,  breath: 1.5, team: true, star: .9 },
};
const GIFT = {
  on: true,
  secs: 30,
  first: 7,
  back: 24,
  out: { match: 2, horde: [1, 1, 2, 3] },
  far: 9,
  hole: { far: 18, again: 1.2 },
  fly: { speed: 9.5, climb: 5.5, fall: 5.5, high: 13 },
};
const GUYS = [
  { name: 'Ethan', paint: '#1E9BFF', gift: 'hole', tall: 1.029, build: .85, broad: 1.055, facts: { shoes: 'sneakers', hair: 'brown', cloth: 'tan', hand: 'right', hat: false, legs: 'long', glasses: false }, holds: 'cup',
    look: {
      skin: '#E2A888', eyes: '#5B4630', lips: '#BD6F5F', trim: '#F4F1E6',
      hair: { style: 'shaggy', color: '#613F29', dark: '#321F16', light: '#99694A' },
      face: { wide: 1.03, long: 1.0, high: .95, jaw: .86, chin: .30, cheeks: .95, bones: .2, brow: .8, nose: 1.0, noseWide: 1.12, tip: .75, ears: 1.0, neck: 1.16 },
      eye: { w: 7.7, up: 3.1, down: 2.4, tilt: .1 }, brow: { y: 9.4, thick: 2.2, arch: 1.4, tilt: -.6, soft: .95, color: '#8E5F40' }, mouth: { w: 19.6, y: 30.8, up: 3.2, open: 7.6, teeth: 4.0, full: .95 }, age: { cheeks: .28, fold: .34 },
      wear: { color: '#836C5A', zip: 1.352, print: 'snakes', ink: '#33241B' }, pants: { color: '#2B211B', fade: '#4F3F33' },
      shoes: { color: '#23262E', toe: '#343841', stripe: '#C9CBD0', sole: '#E4E1D8', base: '#2A2C31', laces: '#C9C4B8' },
    } },
  { name: 'Eli', paint: '#FF7A1A', gift: 'ghost', tall: 1.029, build: .4, facts: { shoes: 'sneakers', hair: 'dark', cloth: 'black', hand: 'right', hat: false, legs: 'long', glasses: false }, holds: 'cup',
    look: {
      skin: '#D39B76', eyes: '#3A2418', lips: '#A9614F', trim: '#F4F1E6',
      hair: { style: 'tousled', color: '#251915', dark: '#100B0A', light: '#46332A' },
      face: { wide: 1.03, long: 1.04, high: .94, jaw: .62, chin: .55, cheeks: .10, bones: .75, brow: 1.25, nose: 1.02, noseWide: 1.14, tip: .35, ears: 1.10, earsOut: .5, neck: 1.03 },
      eye: { w: 8.0, up: 2.9, down: 2.3, tilt: .3 }, brow: { y: 7.4, thick: 3.5, arch: 1.0, tilt: -.9, soft: .15, color: '#2A1B15', to: 25.4 }, mouth: { w: 21, y: 32, up: 3.6, open: 5.0, teeth: 4.7, full: .85 }, age: { cheeks: .20, fold: .50, stache: .36, beard: .9, jaw: .16 },
      wear: { color: '#22242B', seam: .30, rib: .08 }, pants: { color: '#5B6F84', fade: '#94A5B4' },
      shoes: { color: '#D9CFB8', toe: '#C2B498', stripe: '#3A3A40', sole: '#EDE8DA', base: '#A98C62', laces: '#EFEADC' },
    } },
  { name: 'Evan', paint: '#B23CFF', gift: 'fly', tall: .963, build: .15, broad: .985, facts: { shoes: 'sneakers', hair: 'blond', cloth: 'cream', hand: 'right', hat: false, legs: 'long', glasses: true }, holds: 'cup',
    look: {
      skin: '#E0AC88', eyes: '#55606A', lips: '#C07666', trim: '#F4F1E6', glasses: '#4B3628',
      hair: { style: 'fluffy', color: '#8B6538', dark: '#4A3220', light: '#CCA262' },
      face: { wide: 1.015, long: .985, jaw: .42, chin: .42, cheeks: .22, bones: .35, brow: .7, nose: .92, noseWide: .95, tip: .45, ears: 1.0, neck: .92 },
      eye: { w: 8.1, up: 3.4, down: 2.6, tilt: .2 }, brow: { y: 9.6, thick: 1.9, arch: 1.5, soft: .7, color: '#7E5730' }, mouth: { w: 16.6, y: 31, up: 2.6, open: 5.4, teeth: 4.0, full: 1.0 }, age: { cheeks: .24, fold: .24 },
      wear: { color: '#D6C29B', zip: 1.318, print: 'lucky', ink: '#6E4A2C', seam: -.30 }, pants: { color: '#77725F', fade: '#A59F88' },
      shoes: { color: '#EFEBE0', toe: '#DAD2C2', stripe: '#24262B', bars: 2, sole: '#EDE6D6', base: '#9A6C40', laces: '#F4F1E8' },
    } },
];
const CAMPER = {
  name: 'Dad', tall: 1.029, build: .28, hands: [['tongs'], ['open', 'easy']],
  look: {
    skin: '#DEA081', eyes: '#4E3B2C', lips: '#B97162', trim: '#F4F1E6',
    hair: { style: 'parted', color: '#8A6844', dark: '#5C422B', light: '#BE9A6A', gloss: .42 },
    face: { wide: .985, long: 1.07, jaw: .46, chin: .50, cheeks: .12, bones: .55, brow: .9, nose: 1.08, noseWide: .98, tip: .40, ears: 1.12, earsOut: .8, neck: .98 },
    eye: { w: 7.8, up: 2.9, down: 2.2, tilt: .3 }, brow: { y: 8.8, thick: 2.3, arch: 1.1, tilt: -.7, soft: .8, color: '#8E6236' }, mouth: { w: 20.5, y: 31.4, up: 3.6, open: 5.2, teeth: 3.8, full: .75 }, age: { cheeks: .26, fold: .56, crow: .34, forehead: .10 },
    wear: { kind: 'tee', color: '#DDD3BF', print: 'sunset' }, pants: { kind: 'shorts', color: '#C04A3C' }, shoes: { kind: 'flipFlops', color: '#2C3E46', base: '#D9C9A6', strap: '#1FA79B' },
  },
};
const NEIGHBORS = [
  { name: 'Herb', tint: '#7BC85C', tall: 1.0, build: .55, facts: { shoes: 'boots', hair: 'gray', cloth: 'tan', hand: 'left', hat: true, legs: 'long', glasses: false }, holds: 'rod',
    look: {
      skin: '#DFA68A', eyes: '#5F7F92', lips: '#B06A5B',
      hair: { style: 'neat', color: '#9DA0A3', dark: '#6A6D72', light: '#DCDEE0', gloss: .22 }, hat: { kind: 'bucket', color: '#7F8B5C', band: '#4A5436' },
      face: { wide: 1.0, long: 1.05, jaw: .52, chin: .42, cheeks: .42, bones: .5, brow: 1.15, nose: 1.20, noseWide: 1.18, tip: .75, ears: 1.22, earsOut: .7, neck: .98 },
      eye: { w: 7.2, up: 2.6, down: 2.2, tilt: .5 }, brow: { y: 8.7, thick: 3.0, arch: .9, tilt: -.5, soft: .35, color: '#B4B6B8' }, mouth: { w: 18, y: 32.8, up: 2.6, open: 4.8, teeth: 3.8, full: .8 }, age: { cheeks: .34, fold: .80, crow: .75, forehead: .5, mustache: 1.25 },
      wear: { kind: 'tee', color: '#C6A878', collar: '#CDB184', print: 'buttons', ink: '#6E5632' }, pants: { color: '#75694A', fade: '#94875F' }, shoes: { kind: 'boots', color: '#54361F', sole: '#2B231C', laces: '#D9C49A' },
    } },
  { name: 'Rosemary', tint: '#F59AC0', pace: .95, tall: .925, build: .45, broad: .97, facts: { shoes: 'sandals', hair: 'gray', cloth: 'cream', hand: 'left', hat: false, legs: 'long', glasses: true }, holds: 'can',
    look: {
      skin: '#E2B095', eyes: '#4F6F58', lips: '#C0625E', glasses: '#8A4A66', earring: '#F4EEDC',
      hair: { style: 'swept', knot: [180, 44], color: '#B4B6BB', dark: '#7F828A', light: '#EEEFF2', gloss: .34 },
      face: { wide: .985, long: .98, jaw: .32, chin: .30, cheeks: .58, bones: .4, brow: .5, nose: .95, noseWide: 1.0, tip: .5, ears: .95, neck: .86 },
      eye: { w: 7.8, up: 3.2, down: 2.4, tilt: .2, lash: 1.5 }, brow: { y: 9.8, thick: 1.6, arch: 1.9, tilt: 0, soft: .7, color: '#9A9CA2' }, mouth: { w: 17, y: 31.4, up: 3.0, open: 5.0, teeth: 4.0, full: 1.05 }, age: { cheeks: .40, fold: .62, crow: .55, forehead: .25 },
      wear: { kind: 'sweater', color: '#E4D7B9', print: 'cardigan', blouse: '#7F6BA8', under: '#7F6BA8' }, pants: { color: '#625E7C', fade: '#7E7A98' }, shoes: { kind: 'flipFlops', color: '#8A5A36', base: '#D9C9A6', strap: '#C98A3C' },
    } },
  { name: 'Brie', tint: '#FFD84D', pace: 2.5, tall: .975, build: .10, broad: .94, facts: { shoes: 'sneakers', hair: 'blond', cloth: 'green', hand: 'left', hat: false, legs: 'short', glasses: false }, holds: 'bottle',
    look: {
      skin: '#E4AE8C', eyes: '#4C7D9E', lips: '#CF7468',
      hair: { style: 'swept', knot: [180, 38], tail: true, tie: '#F08A3C', color: '#C49C55', dark: '#7F5F32', light: '#EED59B', gloss: .40 },
      face: { wide: .955, long: .985, jaw: .30, chin: .42, cheeks: .20, bones: .55, brow: .4, nose: .82, noseWide: .86, tip: .3, ears: .88, neck: .80 },
      eye: { w: 8.4, up: 3.7, down: 2.7, tilt: .7, lash: 1.9 }, brow: { y: 10.2, thick: 1.7, arch: 2.0, soft: .6, color: '#9A7440' }, mouth: { w: 17.5, y: 31, up: 3.2, open: 5.6, teeth: 4.4, full: 1.25 }, age: { cheeks: .30, fold: .20, freckles: .8 },
      wear: { kind: 'tee', color: '#3E9E58', print: 'runner', ink: '#14532D' }, pants: { kind: 'shorts', color: '#2C313C' }, shoes: { color: '#EDF1EE', toe: '#D8DFDB', stripe: '#F08A3C', sole: '#F7F7F2', base: '#F08A3C', laces: '#F08A3C', socks: '#F4F4F0' },
    } },
  { name: 'Basil', tint: '#3CC9BE', tall: 1.06, build: .20, facts: { shoes: 'sandals', hair: 'dark', cloth: 'cream', hand: 'right', hat: false, legs: 'short', glasses: true }, holds: 'book',
    look: {
      skin: '#6B4638', eyes: '#2E1C13', lips: '#8A4848', glasses: '#C9A24A',
      hair: { style: 'curls', color: '#1B1411', dark: '#0B0706', light: '#33261F', gloss: .20 },
      face: { wide: .97, long: 1.06, jaw: .48, chin: .48, cheeks: .06, bones: .7, brow: .9, nose: 1.0, noseWide: 1.24, tip: .5, ears: 1.0, neck: .95 },
      eye: { w: 8.0, up: 3.1, down: 2.4, tilt: .4 }, brow: { y: 8.8, thick: 2.5, arch: 1.5, soft: .3, color: '#17100D' }, mouth: { w: 19, y: 31.6, up: 3.0, open: 5.6, teeth: 4.3, full: 1.35 }, age: { cheeks: .10, blush: '#A34A34', fold: .30 },
      wear: { kind: 'tee', color: '#E9DDBF', collar: '#EFE5CB', print: 'polo', ink: '#8A7A58' }, pants: { kind: 'shorts', color: '#3C5A74' }, shoes: { kind: 'flipFlops', color: '#3A2A20', base: '#8C6B4A', strap: '#4A3527' },
    } },
  { name: 'Pepper', tint: '#D9DEE3', tall: .945, build: .15, broad: .95, facts: { shoes: 'sneakers', hair: 'dark', cloth: 'black', hand: 'left', hat: true, legs: 'short', glasses: false }, holds: 'phone',
    look: {
      skin: '#EABF9F', eyes: '#2B1C14', lips: '#C4655E',
      hair: { style: 'bob', color: '#1C181B', dark: '#0B090B', light: '#4A4048', gloss: .5 }, hat: { kind: 'beanie', color: '#C07F22', cuff: '#D3922F' },
      face: { wide: .985, long: .95, jaw: .34, chin: .36, cheeks: .42, bones: .3, brow: .35, nose: .80, noseWide: .98, tip: .4, ears: .9, neck: .80 },
      eye: { w: 8.3, up: 3.3, down: 2.5, tilt: .9, lash: 1.7, iris: 3.7 }, brow: { y: 10.0, thick: 1.9, arch: 1.5, soft: .4 }, mouth: { w: 15.5, y: 31.2, up: 2.4, open: 5.0, teeth: 3.8, full: 1.2 }, age: { cheeks: .32, fold: .14 },
      wear: { color: '#25262B', print: 'planet', ink: '#E0A33A', seam: .30, rib: .08 }, pants: { kind: 'shorts', color: '#66707E' }, shoes: { color: '#6F5BB0', toe: '#EFEBE0', stripe: '#F4F1E8', sole: '#F1EDE2', base: '#D8D2C4', laces: '#F4F1E8', socks: '#26272C' },
    } },
  { name: 'Chuck', tint: '#C08A56', tall: 1.045, build: 1.0, broad: 1.08, facts: { shoes: 'boots', hair: 'brown', cloth: 'green', hand: 'right', hat: true, legs: 'long', glasses: false }, holds: 'mug',
    look: {
      skin: '#D89C7C', eyes: '#4E3C2B', lips: '#B0655A',
      hair: { style: 'neat', color: '#5C3B24', dark: '#2E1C0E', light: '#8F6440', gloss: .26 }, hat: { kind: 'cap', color: '#2F4A5E', front: '#E8DFC8', badge: '#F4C64A' },
      face: { wide: 1.06, long: 1.0, jaw: .95, chin: .45, cheeks: .75, bones: .3, brow: 1.2, nose: 1.14, noseWide: 1.32, tip: .85, ears: 1.10, neck: 1.24 },
      eye: { w: 7.4, up: 2.8, down: 2.3, tilt: .1 }, brow: { y: 8.5, thick: 3.3, arch: .9, tilt: -.5, soft: .25, color: '#3E2716' }, mouth: { w: 18, y: 31.2, up: 3.2, open: 5.6, teeth: 4.0, full: .95 }, age: { cheeks: .34, fold: .40, crow: .2, full: true, mustache: 1.0 },
      wear: { kind: 'tee', color: '#5F7D48', collar: '#66854E', print: 'buttons', ink: '#2F4224' }, pants: { color: '#3B5474', fade: '#7C95B2' }, shoes: { kind: 'boots', color: '#7A4A20', toe: '#663C19', sole: '#2A2019', laces: '#E3D3AC' },
    } },
];
const GUNS = {
  rookie:  { name: 'Rookie',         says: 'Never runs out',            paint: Infinity, gap: .27, speed: 60,  spread: .55, balls: 1, splash: 0, size: 1,   kick: .55, far: 24, move: 1 },
  howler:  { name: 'Howler',         says: 'Super fast',                paint: 60,       gap: .085, speed: 66, spread: 1.35, balls: 1, splash: 0, size: 1,  kick: .34, far: 20, move: 1 },
  piranha: { name: 'Piranha',        says: 'Eight balls at once',       paint: 10,       gap: .72, speed: 54,  spread: 3.6, balls: 8, splash: 0, size: .9,  kick: 1.5, far: 10, move: 1 },
  harpy:   { name: 'Harpy Eye',      says: 'Zoom in from far away',     paint: 8,        gap: .95, speed: 150, spread: .04, balls: 1, splash: 0, size: 1,   kick: 1.4, far: 42, move: .94, zoom: 3.4 },
  coconut: { name: 'Coconut Cannon', says: 'Giant splat, close counts', paint: 6,        gap: 1.0, speed: 31,  spread: .4,  balls: 1, splash: 3.1, size: 3.2, kick: 2, far: 17, move: .94 },
};
