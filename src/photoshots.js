// Photo mode (owner 2026-11-29: "take a photo of the guardian", "with the Guardian", "with the six-creature team", "the creature
// team only", "the entire team with the storage box creatures as well"; "save these files into our computer or tablet").
// Pure, no imports (Node-runnable): WHO is in a photo, WHERE each one stands, and the places a photo can be taken in.
// The panel, the little 3D stage and the saving are photo.js.
//
// Who = one of SHOTS (Guardian / Team / Everyone) + the "With me" switch, so every photo the owner asked for is one tap away
// (Guardian alone, me + Guardian, me + team, team only, everyone with or without me). A new kind of photo = one addShot.

export const PHOTO = {
  w: 1600, h: 1200,        // the saved picture (4:3)
  max: 150,                // the most creatures in one photo (the team first, then the box in its order)
  gap: 0.28,               // between neighbours in a row (blocks)
  rowGap: 0.3,             // between two rows
  minW: 0.6, minD: 0.7,    // the least room a tiny creature gets
  me: { w: 0.9, d: 0.6, h: 1.97, wave: 2.5 }, // the room you take (wave = up to your waving hand)
  back: 1.06,              // each row further back may be this much wider than the one in front (it looks smaller from the camera)
  aspect: 1.9, rows: 14,   // the group's shape the row count aims for (wide : tall, as the camera sees it), and the most rows
  step: { k: 0.5, min: 0.35, max: 1.4 }, // a row stands this much higher than the one in front: k x that row's tallest
  turn: 0.45,              // the ones at the ends turn in toward the camera, at most this much (rad)
  fov: 35, margin: 1.14,   // the camera: how wide it sees, the air round the group
  yaw: 1.05, pitch: [0.02, 0.6], pitch0: 0.16, pitchLow: 0.09, soloYaw: 0.38, zoom: [0.55, 1.6], // how far a drag turns it and a pinch zooms it; where it starts
  slowOver: 40,            // more creatures than this: the preview moves at a third of the frame rate (the saved photo is the same)
};

export const SHOTS = [];
// def: { id, icon, name, creatures(game) -> [creature], whyNot(game) -> '' | the one line why it is dim }
export function addShot(def) { const i = SHOTS.findIndex(s => s.id === def.id); if (i >= 0) SHOTS[i] = def; else SHOTS.push(def); return def; }
export const shotOf = id => SHOTS.find(s => s.id === id) ?? null;

const guardianOf = game => game.studio?.guardian ?? null;
addShot({
  id: 'guardian', icon: '🎨', name: 'Guardian',
  creatures: game => { const g = guardianOf(game); return g ? [g] : []; },
  whyNot: game => (guardianOf(game) ? '' : 'You have no guardian yet.'),
  title: (game, list, nameOf) => (list[0] ? nameOf(list[0]) : ''),
});
addShot({
  id: 'team', icon: '🐾', name: 'Team',
  creatures: game => [...(game.party || [])],
  whyNot: game => (game.party?.length ? '' : 'You have no creatures yet.'),
  title: () => 'My team',
});
addShot({
  id: 'everyone', icon: '🎉', name: 'Everyone',
  creatures: game => [...(game.party || []), ...(game.box || [])],
  whyNot: game => (game.box?.length ? '' : 'Your box is empty. Catch more creatures!'),
  title: () => 'Everyone!',
});

// The creatures of a shot, cut to what fits. -> { list, cut } (cut = how many stayed out)
export function shotCreatures(game, id) {
  const all = shotOf(id)?.creatures(game) ?? [];
  return { list: all.slice(0, PHOTO.max), cut: Math.max(0, all.length - PHOTO.max) };
}
// The first shot that can be taken (the one asked for when it can).
export function firstShot(game, want) {
  const ok = s => s && !s.whyNot(game);
  return (ok(shotOf(want)) ? shotOf(want) : SHOTS.find(ok))?.id ?? null;
}

// ---- where everyone stands: a class photo ----
// sizes: [{ w, d, h }] (each creature's box at rest), opts.me = you are in it. Tall ones stand at the back, each row a step higher than the
// one in front and the tallest of a row in its middle; you stand in the middle of the front row, and the row right behind you leaves you a gap.
// -> { spots: [{ x, y, z, yaw, row }] (same order as sizes), me: { x, y, z, yaw } | null, rows: [{ y, z, d, x0, x1 }], box: { x0, x1, y0, y1, z0, z1 } }
export function rowsFor(sizes, me = false) {
  const n = sizes.length + (me ? 1 : 0);
  if (n <= 2 || !sizes.length) return 1;
  let total = me ? PHOTO.me.w + PHOTO.gap : 0, tall = 0;
  for (const s of sizes) { total += Math.max(PHOTO.minW, s.w) + PHOTO.gap; tall += s.h; }
  const avg = tall / sizes.length, step = Math.min(PHOTO.step.max, Math.max(PHOTO.step.min, PHOTO.step.k * avg));
  // the group's shape as the camera sees it with R rows: one row's width over (the steps up + the back row's own height)
  let best = 1, miss = Infinity;
  for (let R = 1; R <= Math.min(PHOTO.rows, sizes.length); R++) {
    const m = Math.abs(total / R / ((R - 1) * step + avg * 1.3) - PHOTO.aspect);
    if (m < miss) { miss = m; best = R; }
  }
  return best;
}

export function groupLayout(sizes, { me = false } = {}) {
  const P = PHOTO, n = sizes.length;
  const room = s => Math.max(P.minW, s.w) + P.gap;
  const order = sizes.map((s, i) => i).sort((a, b) => sizes[b].h - sizes[a].h || sizes[b].w - sizes[a].w || a - b); // tallest first
  const R = rowsFor(sizes, me);
  // share the creatures out from the back row (the tallest) to the front, by width
  const weight = Array.from({ length: R }, (_, r) => P.back ** r); // r = 0 is the front row
  const wSum = weight.reduce((a, b) => a + b, 0);
  let total = me ? P.me.w + P.gap : 0;
  for (const s of sizes) total += room(s);
  const rows = Array.from({ length: R }, () => []);
  let k = 0;
  for (let r = R - 1; r >= 0; r--) {
    const target = total * weight[r] / wSum - (r === 0 && me ? P.me.w + P.gap : 0);
    let used = 0;
    while (k < n && (r === 0 || (used + room(sizes[order[k]]) / 2 <= target && n - k > r))) { rows[r].push(order[k]); used += room(sizes[order[k]]); k++; }
    if (!rows[r].length && k < n && n - k > r) { rows[r].push(order[k]); k++; } // never an empty row behind a full one
  }
  const live = rows.map((list, r) => ({ list, r })).filter(o => o.list.length || (o.r === 0 && me));
  const spots = new Array(n), out = [];
  let z = 0, y = 0, prev = null, meSpot = null;
  const box = { x0: 0, x1: 0, y0: 0, y1: 0, z0: 0, z1: 0 };
  live.forEach(({ list }, r) => {
    // from the middle outward: tallest in the middle, then right, left, right...
    const withMe = me && r === 0, gapForMe = me && r === 1;
    const left = [], right = [];
    let centre = withMe ? 'me' : gapForMe ? 'gap' : null, rest = list;
    if (centre == null) { centre = list[0]; rest = list.slice(1); }
    rest.forEach((i, j) => (j % 2 ? left.unshift(i) : right.push(i)));
    const line = [...left, centre, ...right];
    const wOf = i => (i === 'me' ? P.me.w : i === 'gap' ? P.me.w * 0.9 : Math.max(P.minW, sizes[i].w));
    const dOf = i => (i === 'me' ? P.me.d : i === 'gap' ? 0 : Math.max(P.minD, sizes[i].d));
    const hOf = i => (i === 'me' ? P.me.h : i === 'gap' ? 0 : sizes[i].h);
    const width = line.reduce((a, i) => a + wOf(i), 0) + P.gap * (line.length - 1);
    const depth = Math.max(...line.map(dOf), P.minD), tallest = Math.max(...line.map(hOf));
    const tallCreature = Math.max(0, ...line.filter(i => i !== 'me').map(hOf)); // the row behind steps up over the creatures (it leaves you a gap)
    if (prev) { z -= prev.depth / 2 + depth / 2 + P.rowGap; y += Math.min(P.step.max, Math.max(P.step.min, P.step.k * prev.tallest)); }
    // you (and the gap behind you) stand exactly in the middle; any other row is centred as a whole
    const shift = withMe || gapForMe ? left.reduce((a, i) => a + wOf(i) + P.gap, 0) + wOf(centre) / 2 - width / 2 : 0;
    const x0 = -width / 2 - shift;
    let x = x0;
    for (const i of line) {
      const w = wOf(i), cx = x + w / 2;
      const spot = { x: cx, y, z, yaw: 0, row: r };
      if (i === 'me') meSpot = spot; else if (i !== 'gap') spots[i] = spot;
      x += w + P.gap;
    }
    out.push({ y, z, d: depth, x0, x1: x0 + width });
    box.x0 = Math.min(box.x0, x0); box.x1 = Math.max(box.x1, x0 + width);
    box.y1 = Math.max(box.y1, y + (withMe ? Math.max(tallest, P.me.wave) : tallest));
    box.z0 = Math.min(box.z0, z - depth / 2); box.z1 = Math.max(box.z1, z + depth / 2);
    prev = { depth, tallest: tallCreature || tallest };
  });
  // everyone turns a little toward the camera in front of the middle
  const far = Math.max(8, (box.x1 - box.x0) * 1.1);
  for (const s of [...spots, meSpot]) if (s) s.yaw = Math.max(-P.turn, Math.min(P.turn, Math.atan2(-s.x, far - s.z)));
  return { spots, me: meSpot, rows: out, box };
}

// How far back the camera stands so the whole group is in the picture (looking straight at it). box as from groupLayout.
export function fitDistance(box, aspect = PHOTO.w / PHOTO.h) {
  const v = PHOTO.fov * Math.PI / 360, h = Math.atan(Math.tan(v) * aspect);
  const hw = (box.x1 - box.x0) / 2, hh = (box.y1 - box.y0) / 2, hd = (box.z1 - box.z0) / 2;
  return (Math.max(hw / Math.tan(h), hh / Math.tan(v), 1.2) + hd) * PHOTO.margin;
}

// ---- where the photo is taken: data only (photo.js builds them from the game's own blocks) ----
// sky: top -> horizon colours; ground / step = block names (blocks.js `B`); decor = what stands behind the group; light = [sky, ground, sun].
export const BACKDROPS = [
  { id: 'meadow', icon: '🌳', name: 'Meadow', sky: ['#3f8fe6', '#8cc8ff', '#dff3ff'], ground: 'GRASS', step: 'PLANKS', decor: 'trees', light: [1.6, 0x556655, 1.4] },
  { id: 'beach', icon: '🏖️', name: 'Beach', sky: ['#2f9fe0', '#9fe0f5', '#fff3d6'], ground: 'SAND', step: 'SANDSTONE', decor: 'sea', light: [1.7, 0x7a6a4a, 1.5] },
  { id: 'snow', icon: '❄️', name: 'Snow', sky: ['#7fb2e8', '#cfe6fa', '#f4faff'], ground: 'SNOW', step: 'ICE', decor: 'pines', light: [1.7, 0x8090a8, 1.2] },
  { id: 'night', icon: '🌙', name: 'Night', sky: ['#070b24', '#1a2456', '#3a3f7a'], ground: 'GRASS', step: 'COBBLE', decor: 'trees', stars: true, moon: true, light: [1.25, 0x303858, 0.9], tint: 0xb8c4ff },
  { id: 'swirl', icon: '🌀', name: 'Swirl', sky: ['#8f7fe8', '#f0a8dc', '#ffe6c8'], ground: 'CLOUD', step: 'CLOUD', decor: 'puffs', stars: true, light: [1.7, 0x9a80b8, 1.2] },
];
// Owner 2026-12-13 (recipe 6): Picture World backdrops, made in the Workshop (craftcore.js BACKDROP_RECIPES, save `craft.backdrops`).
// Block names are B names, or 'wool:<type>' (WOOL). decor 'props': `props` = stacks of [block, w, h, d] (bottom up) at the trees' spots; `float` = a block floating in the sky like the puffs.
const PW = (id, icon, name, sky, ground, step, more) => ({ id, icon, name, sky, ground, step, decor: 'props', craft: true, light: [1.6, 0x667080, 1.3], ...more });
BACKDROPS.push(
  PW('castle', '🏰', 'Castle', ['#4a8fe0', '#9cd0ff', '#e8f6ff'], 'GRASS', 'COBBLE', { props: [[['COBBLE', 3, 6, 3], ['wool:knight', 3, 1, 3]], [['HEDGE', 4, 2, 1]], [['COBBLE', 2, 8, 2], ['wool:knight', 2, 2, 2]], [['HEDGE', 3, 2, 2]]] }),
  PW('fair', '🎡', 'Funfair', ['#5a6fd8', '#f0a0c8', '#ffe2b0'], 'FAIR_FLOOR', 'CANDY_STRIPE', { props: [[['CANDY_STRIPE', 2, 4, 2], ['MARQUEE', 2, 1, 2]], [['TRAMPOLINE', 3, 1, 3]], [['CANDY_STRIPE', 1, 6, 1], ['MARQUEE', 3, 1, 3]], [['wool:funfair', 2, 2, 2]]], light: [1.7, 0x806070, 1.3] }),
  PW('planets', '🪐', 'Cube Planets', ['#05081e', '#142060', '#3a2f78'], 'STAR_GRASS', 'PLANET_ROCK', { stars: true, float: 'PLANET_ROCK', props: [[['PLANET_ROCK', 2, 2, 2]], [['wool:gravity', 1, 1, 1]]], light: [1.3, 0x303858, 1.0], tint: 0xd0d8ff }),
  PW('mirror', '🪞', 'Mirror Palace', ['#4a3a8a', '#b8a0e0', '#f2e8ff'], 'wool:mirror', 'MIRROR_PANE', { props: [[['MIRROR_PANE', 1, 6, 1]], [['wool:mirror', 2, 3, 2], ['MIRROR_PANE', 2, 1, 2]], [['MIRROR_PANE', 3, 4, 1]]] }),
  PW('bubble', '🫧', 'Bubble Well', ['#5ab0e8', '#b8ecff', '#f2fdff'], 'FOAM', 'FIZZ_WALL', { float: 'FOAM', props: [[['FIZZ_WALL', 2, 3, 2], ['FOAM', 2, 1, 2]], [['wool:bubble', 1, 2, 1]]] }),
  PW('pirate', '🏴‍☠️', 'Pirate Seas', ['#2f9fe0', '#9fe0f5', '#fff3d6'], 'SHELL_SAND', 'DECK', { decor: 'palms', light: [1.7, 0x7a6a4a, 1.5] }),
  PW('atlantis', '🔱', 'Sunken City', ['#082a5a', '#1a5c9a', '#3a9ac8'], 'AT_MOSAIC', 'AT_BRICK', { props: [[['AT_COLUMN', 1, 6, 1], ['AT_BRICK', 2, 1, 2]], [['AT_RIM_CORAL', 2, 2, 2]], [['AT_BRICK', 3, 3, 2], ['AT_RIM_CORAL', 1, 1, 1]], [['AT_COLUMN', 1, 4, 1]]], light: [1.4, 0x204060, 1.0], tint: 0xb8e0ff }),
  PW('party', '🎉', 'Surprise Party', ['#7a5ad8', '#f0a8e0', '#fff0c8'], 'PARTY_FLOOR', 'GIFT_WALL', { props: [[['PRESENT', 2, 2, 2], ['PRESENT', 1, 1, 1]], [['CAKE', 3, 2, 3], ['CAKE', 2, 1, 2]], [['GIFT_WALL', 2, 3, 2]], [['wool:surprise', 1, 1, 1]]] }),
  PW('sketch', '✏️', 'Sketchbook', ['#e8e4d8', '#f4f1e8', '#fffdf6'], 'DO_PAPER', 'DO_BINDING', { props: [[['DO_INK', 1, 5, 1], ['DO_INK', 3, 1, 1]], [['wool:doodle', 2, 2, 2]], [['DO_INK', 3, 3, 1]]], light: [1.8, 0x888070, 1.1] }),
  PW('house', '🏠', 'Giant House', ['#e8c890', '#f8e4c0', '#fff6e6'], 'HOUSE_FLOOR', 'CUPBOARD', { props: [[['CUPBOARD', 3, 5, 2]], [['COOKIE', 4, 1, 4]], [['WALLPAPER', 6, 8, 1]], [['wool:tiny', 1, 1, 1]]], light: [1.6, 0x806848, 1.2] }),
  PW('race', '🏎️', 'Race Track', ['#3f8fe6', '#8cc8ff', '#dff3ff'], 'ASPHALT', 'CHECKER', { props: [[['TYRE_WALL', 2, 2, 1]], [['CHECKER', 1, 4, 1], ['CHECKER', 4, 1, 1]], [['TYRE_WALL', 1, 3, 1]], [['wool:racer', 2, 1, 2]]] }),
  PW('stadium', '⚽', 'Ball Stadium', ['#3f8fe6', '#8cc8ff', '#dff3ff'], 'PITCH_LIGHT', 'STAND_SEAT', { props: [[['STAND_SEAT', 6, 2, 2], ['STAND_SEAT', 6, 2, 1]], [['wool:ball', 1, 4, 1]], [['STAND_SEAT', 5, 3, 2]]] }),
  PW('portal', '🌀', 'Portal House', ['#8f7fe8', '#f0a8dc', '#ffe6c8'], 'SWIRL_CLOUD', 'SWIRL_STONE', { stars: true, float: 'GLOW_PUFF', props: [[['SWIRL_STONE', 2, 4, 2], ['SWIRL_PAINT', 2, 1, 2]], [['wool:portal', 1, 2, 1]]], light: [1.7, 0x9a80b8, 1.2] }),
);
export const backdropOf = id => BACKDROPS.find(b => b.id === id) ?? BACKDROPS[0];
// a made-in-the-Workshop place needs `craft.backdrops` to hold it
export const backdropOpen = (b, craft) => !b?.craft || !!craft?.backdrops?.includes(b.id);

// The saved file's name: pokecraft-team-2026-11-29-1530.png
export function fileName(shot, me, date = new Date()) {
  const p = v => String(v).padStart(2, '0');
  return `pokecraft-${shot}${me ? '-and-me' : ''}-${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}-${p(date.getHours())}${p(date.getMinutes())}${p(date.getSeconds())}.png`;
}
