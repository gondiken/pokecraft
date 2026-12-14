// Chapter 3, overnight 2026-12-13/14 (Alper: "In some parts of wobbleland I still see lots of empty land, with the words: doodle downs is
// still being drawn"): DOODLE DOWNS is drawn now. Its north-west corner is the INK DAM, the fourth mixed journey: the Scribble's ink works,
// a hill of grey stone (frozen on top, like Toytown's houses) with five yards dug into it and the four abilities no journey used yet
// between them. Data and terrain, pure, Node-runnable (no wobbleland.js import: wobbleland.js imports this file). GUESSES are marked.
//   0  The gate (in the dam's south wall, from the open downs) opens into the GATE YARD (patch 38).
//   1  FREEZE  The Ink Pond: a long, low corridor of ink west out of the Gate Yard, two little stone isles in it. Ink is no water: touching
//              it puffs you back (swimmers too), and its spray blows fliers back. Freeze! turns the ink you look at into ice for a few
//              seconds. Every few seconds an INK WAVE rolls down the pond from the far end: it melts all the ice and washes away anyone
//              not on an isle. Freeze and run from isle to isle right after a wave.
//   2  SWIM    The Blot Stream: a channel of water north out of the MILL YARD (patch 39) against a strong current (only a swimmer makes
//              headway), a glass roof just over it. Ink blots drift down it now and then, filling it from floor to roof: swim from bay to
//              bay (two side bays where the current and the blots never come) and on when a blot has gone by.
//   3  BURN    Thorn Canyon: from the DAM TOP, a lane west, then south, choked by four bramble plugs. The wind turns round the compass
//              (west, south, east, north, a calm between each); the plugs' ribbons and the leaves show it. A plug takes a second to burn:
//              if the wind blows any way but the way you burn in that second, the fire blows back at you (puffed back, the plugs grow
//              back). Burn only while the wind blows away from you.
//   4  SQUEEZE The Roller Crack: a crack one block high north out of the THORN YARD (patch 40): only a squishy creature fits. Big ink
//              rollers come rolling down it at you, one after another; two little nooks beside the crack are the only places they miss.
//              Crawl from nook to nook right after a roller went by.
//   5  The INKWELL YARD: the dam's knot (patch 41, a Graphitan Grumble) round the Scribble's giant inkwell. Freed, the ink runs clear.
// Every step got through once is done for good (`pw:wobble:downs:<step>`, saved at once by downslive.js): the pond stays frozen, the stream
// calm, the plugs burnt, the rollers stopped. The rules are downsrun.js'.
// The rest of Doodle Downs (the open hills east and south of the dam, the walk to Toytown's gate) got three open patches (42-44) and doodles:
// giant pencils, crumpled paper balls, ink puddles.
import { B, WOOL } from './blocks.js';

export const DOWNS_BASE = 10;               // the yards' floor (you stand at 11), like Toytown's
export const DOWNS_ICE = 21;                // the hill is ice from here up where it meets the air (nobody grips it; over the wings' clouds 26)
export const DOWNS_TOP = 30;                // the hill's top
export const STEPS = ['freeze', 'swim', 'burn', 'squeeze'];
export const downsKey = step => `pw:wobble:downs:${step}`;
export const DOWNS_KNOT_KEY = 'pw:wobble:patch41';
export const PROP = B.HOUSE_PROP;
export const DAM = { x0: 0, x1: 139, z0: 0, z1: 61 };
const G0 = DOWNS_BASE + 1;
export const inBox = (b, x, z) => x >= b.x0 && x < b.x1 + 1 && z >= b.z0 && z < b.z1 + 1;
export const inDam = (x, z) => inBox(DAM, x, z);

// The open places (cells, inclusive). Everything else inside the dam is its hill.
export const YARDS = {
  gate: { x0: 106, x1: 136, z0: 36, z1: 58 },   // the Gate Yard (from the gate)
  mill: { x0: 48, x1: 81, z0: 36, z1: 58 },     // the Mill Yard (past the Ink Pond)
  top: { x0: 40, x1: 72, z0: 2, z1: 16 },       // the Dam Top (past the Blot Stream)
  thorn: { x0: 2, x1: 34, z0: 38, z1: 58 },     // the Thorn Yard (past Thorn Canyon)
  well: { x0: 1, x1: 24, z0: 1, z1: 22 },       // the Inkwell Yard (past the Roller Crack)
};
export const GATE = { x0: 119, x1: 122, z0: 59, z1: DAM.z1, h: 4, out: [121, 64.5] };

// 1 the Ink Pond (Freeze): ink from x0 to x1 (z0..z1), its top `y` (the ink block's y: frozen, you stand on it at y + 1 = the floor);
// niches (x0..x1, z1 + 1..z1 + 2: dry stone nooks in its north side: the wave never reaches into them; they are off the way, so a child who
// only goes straight on never stands in one when a wave comes); a roof of glass at `roof` (two blocks of air: no flier gets over it, no
// running jump crosses a gap); the wave rolls
// east from x0 at `speed` every `period` s; ice holds `hold` s (cracking for the last `crack`); a Freeze! turns `band` cells either side of
// the aimed cell to ice (the pond's whole width), at most every `cool` s, aimed within `reach`. GUESS: the numbers (tests/downsbots.mjs).
export const POND = { x0: 82, x1: 105, z0: 45, z1: 47, y: DOWNS_BASE, floor: 5, roof: 13, niches: [{ x0: 97, x1: 98 }, { x0: 89, x1: 90 }], deep: 2,
  speed: 10, period: 5.5, hold: 3.2, crack: 0.9, band: 1, cool: 0.5, reach: 5.5, spray: 10,
  start: [107.6, 11, 46.5, Math.PI / 2] }; // (where a washed-away one is puffed back to: the Gate Yard's edge, facing the pond)
// in a niche: a cell (x, z) of one
export const inNiche = (x, z) => z > POND.z1 && z <= POND.z1 + POND.deep && POND.niches.some(n => x >= n.x0 && x < n.x1 + 1);
// 2 the Blot Stream (Swim): the channel x0..x1 from z1 (the Mill Yard's north edge) north to z0 (the Dam Top), water y0..y; the bays
// (x0b..x1b at z) beside it; the current `flow` (blocks a second, south); a blot every `every` s from the north end drifting south at
// `blot`, `len` long, floor to roof; the roof's glass at `roof`. GUESS: the numbers.
export const STREAM = { x0: 61, x1: 62, z0: 17, z1: 35, y0: 7, y: DOWNS_BASE, roof: 13, bays: [{ x0: 63, x1: 64, z0: 29, z1: 30 }, { x0: 63, x1: 64, z0: 22, z1: 23 }],
  flow: 4.2, every: 4.5, blot: 6, len: 1.6, spray: 9,
  start: [62.0, 11, 37.6, 0] }; // (the Mill Yard, in front of the channel's mouth, facing north)
export const inBay = (x, z) => STREAM.bays.some(b => x >= b.x0 && x < b.x1 + 1 && z >= b.z0 && z < b.z1 + 1);
// 3 Thorn Canyon (Burn): lane 1 west from the Dam Top (x 29..39, z 6..8), the corner (x 26..28, z 6..8), lane 2 south (x 26..28, z 9..37)
// into the Thorn Yard; 3 high, glass over it; the plugs (cells across the lane, `dir` = the way you burn it); the wind turns round
// `dirs` (each blows `blow` s, then a calm of `calm` s); a burn takes `cast` s. GUESS: the numbers.
export const CANYON = { lane1: { x0: 29, x1: 39, z0: 6, z1: 8 }, corner: { x0: 26, x1: 28, z0: 6, z1: 8 }, lane2: { x0: 26, x1: 28, z0: 9, z1: 37 }, h: 3, roof: 14,
  plugs: [{ id: 0, x: 36, dir: 'w' }, { id: 1, x: 32, dir: 'w' }, { id: 2, z: 17, dir: 's' }, { id: 3, z: 28, dir: 's' }],
  dirs: ['w', 's', 'e', 'n'], blow: 2.6, calm: 0.7, cast: 1.0, reach: 4.5,
  start: [41.4, 11, 7.5, Math.PI / 2] }; // (the Dam Top's west edge, facing the canyon)
export const WIND_VEC = { w: [-1, 0], n: [0, -1], e: [1, 0], s: [0, 1] };
export const plugCells = q => {
  const out = [];
  for (let y = G0; y < G0 + CANYON.h; y++) for (let k = 0; k < 3; k++) out.push(q.x != null ? [q.x, y, CANYON.lane1.z0 + k] : [CANYON.lane2.x0 + k, y, q.z]);
  return out;
};
// 4 the Roller Crack (Squeeze): the crack x, from z1 (the Thorn Yard's north edge) north to z0 (the Inkwell Yard), one block high; ink
// rollers roll down it from its north end toward you at `roll` b/s, one every `every` s, each `len` long; the `nooks` (x + 1..x + 2, one
// high) beside it are where they miss you. GUESS: the numbers.
export const PRESS = { x: 11, z0: 23, z1: 37, nooks: [{ z0: 32, z1: 33 }, { z0: 27, z1: 28 }], roll: 5.5, every: 3.6, len: 1.2,
  start: [11.5, 11, 39.2, 0] }; // (the Thorn Yard, in front of the crack, facing north)
export const inNook = (x, z) => PRESS.nooks.some(n => x >= PRESS.x + 1 && x <= PRESS.x + 2 && z >= n.z0 && z <= n.z1);
// the Scribble's giant inkwell in the Inkwell Yard (decor; the knot's ring is beside it)
export const INKWELL = { x: 22.5, z: 3.5, r: 2, h: 6 };

// The patches (append-only ids; wobbleland.js PATCHES). GUESS: the monsters (ink, paper and the four abilities' types) and `step` 3 (as the
// other journeys'); the open downs' three are tangles at `step` 2.
export const DOWNS_PATCHES = [
  { id: 38, x: 121, z: 47, size: 'tangle', region: 'downs', step: 3, species: ['nibling', 'ripplet', 'emberpup'], pot: 0x3a4ad0 },
  { id: 39, x: 66, z: 47, size: 'tangle', region: 'downs', step: 3, species: ['frostling', 'darto', 'goopup'], pot: 0x48c0e0 },
  { id: 40, x: 15, z: 48, size: 'tangle', region: 'downs', step: 3, species: ['sketchkit', 'shellby', 'sparkitten', 'dripple'], pot: 0xe86030 },
  { id: 42, x: 90, z: 100, size: 'tangle', region: 'downs', step: 2, species: ['hopfold', 'bubbuck', 'antsy'], pot: 0xf0d040 },
  { id: 43, x: 140, z: 100, size: 'tangle', region: 'downs', step: 2, species: ['pagelet', 'waddlice', 'thimbit'], pot: 0x60c060 },
  { id: 44, x: 182, z: 36, size: 'tangle', region: 'downs', step: 2, species: ['nibling', 'pagelet', 'goopup'], pot: 0xd070c0 },
  { id: 41, x: 11, z: 11, size: 'knot', region: 'downs', species: ['outlynx', 'tidalord', 'pyrolynx'], grumble: 'graphitan', last: true, pot: 0x2a2a3a },
];

// Which part of the dam (x, z) is in: a yard's id, 'pond', 'stream', 'canyon', 'press', or null (the hill, outside)
export function partAt(x, z) {
  for (const [id, b] of Object.entries(YARDS)) if (inBox(b, x, z)) return id;
  if (inBox({ x0: POND.x0, x1: POND.x1, z0: POND.z0, z1: POND.z1 }, x, z)) return 'pond';
  if (inBox({ x0: STREAM.x0, x1: STREAM.x1, z0: STREAM.z0, z1: STREAM.z1 }, x, z) || inBay(x, z)) return 'stream';
  if (inBox(CANYON.lane1, x, z) || inBox(CANYON.corner, x, z) || inBox(CANYON.lane2, x, z)) return 'canyon';
  if ((x === PRESS.x && z >= PRESS.z0 && z <= PRESS.z1) || inNook(x, z)) return 'press';
  if (inBox(GATE, x, z)) return 'gate';
  return null;
}
// how far along the journey a point is (the guide): 0 outside the dam, 1 the Gate Yard and the pond, 2 the Mill Yard and the stream, 3 the
// Dam Top and the canyon, 4 the Thorn Yard and the press, 5 the Inkwell Yard
export function legOf(p) {
  const x = Math.floor(p.x), z = Math.floor(p.z), part = inDam(x, z) ? partAt(x, z) : null;
  return { gate: 1, pond: 1, mill: 2, stream: 2, top: 3, canyon: 3, thorn: 4, press: 4, well: 5 }[part] ?? (inDam(x, z) ? 1 : 0);
}
const LEG_OF_PATCH = { 38: 1, 39: 2, 40: 4, 41: 5 };
export const legOfPatch = q => LEG_OF_PATCH[q.id] ?? 0;
export const inJourney = q => LEG_OF_PATCH[q.id] != null;
// The guide (wobbleland.js wobbleAim): the next point on the way from p to the dam's patch q (pure). -> { x, z, label }
export function downsRoute(p, q) {
  const from = legOf(p), to = legOfPatch(q);
  if (from === to) return { x: q.x + 0.5, z: q.z + 0.5, label: q.size === 'knot' ? '✏️ Knot' : '✏️ Tangle' };
  const fwd = to > from;
  const WAY = { // [the way forward out of leg n, the way back out of leg n]
    0: [{ x: GATE.out[0], z: GATE.out[1] - 4, label: '🖋️ The Ink Dam' }, null],
    1: [{ x: POND.x1 + 1.5, z: 46.5, label: '❄️ Freeze across the Ink Pond' }, { x: GATE.out[0], z: GATE.out[1], label: '🚪 The dam gate' }],
    2: [{ x: 62, z: STREAM.z1 + 1.5, label: '🌊 Swim up the Blot Stream' }, { x: POND.x0 - 1, z: 46.5, label: '❄️ The Ink Pond' }],
    3: [{ x: CANYON.lane1.x1 + 1.5, z: 7.5, label: '🔥 Burn through Thorn Canyon' }, { x: 62, z: STREAM.z0 - 1.5, label: '🌊 The Blot Stream' }],
    4: [{ x: PRESS.x + 0.5, z: PRESS.z1 + 1.5, label: '🫠 Squeeze through the Roller Crack' }, { x: 27.5, z: CANYON.lane2.z1 + 1.5, label: '🔥 Thorn Canyon' }],
    5: [null, { x: PRESS.x + 0.5, z: PRESS.z0 - 1.5, label: '🫠 The Roller Crack' }],
  };
  return WAY[from]?.[fwd ? 0 : 1] ?? { x: q.x + 0.5, z: q.z + 0.5, label: '✏️ Tangle' };
}

// The doodles on the open downs: giant pencils standing on their ends (x, z, height), crumpled paper balls (x, z, r), ink puddles (x, z, r)
export const PENCILS = [{ x: 152, z: 12, h: 9 }, { x: 205, z: 62, h: 7 }, { x: 118, z: 80, h: 8 }, { x: 150, z: 126, h: 6 }, { x: 74, z: 122, h: 7 }, { x: 214, z: 8, h: 6 }];
export const PAPER_BALLS = [{ x: 160, z: 52, r: 2.2 }, { x: 196, z: 24, r: 1.8 }, { x: 108, z: 120, r: 2.4 }, { x: 150, z: 76, r: 1.6 }, { x: 70, z: 84, r: 1.9 }];
export const INK_PUDDLES = [{ x: 132, z: 70, r: 2.6 }, { x: 120, z: 128, r: 2.2 }, { x: 98, z: 76, r: 2 }, { x: 212, z: 44, r: 1.8 }];
const HUES = [WOOL.fire, WOOL.water, WOOL.grass, WOOL.pixie, WOOL.electric, WOOL.mind];

// The dam's ground height (wobbleland.js heightAt asks it inside the dam): flat, its hill is blocks (downsLand)
export const downsHeight = () => DOWNS_BASE;

// The blocks (wobbleland.js wobbleLand, after the page's own lands). `put` is wobbleland.js's raw setter.
export function downsLand(world, put, heightAt) {
  const W = world.W, air = (x, y, z) => world.data[world.index(x, y, z)] === B.AIR;
  const cells = (x0, x1, y0, y1, z0, z1, id) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) put(x, y, z, id); };
  // the hill: grey stone with a band of the doodle wool every fifth block (pencil lines round it), to its top
  for (let x = DAM.x0; x <= DAM.x1; x++) for (let z = DAM.z0; z <= DAM.z1; z++) {
    put(x, DOWNS_BASE, z, B.STONE);
    for (let y = G0; y <= DOWNS_TOP; y++) put(x, y, z, (y - G0) % 5 === 4 ? WOOL.doodle : B.STONE);
    for (let y = DOWNS_TOP + 1; y < 48; y++) put(x, y, z, B.AIR);
  }
  // the yards: open to the sky, a floor of planks (the Inkwell Yard's of stone bricks)
  for (const [id, b] of Object.entries(YARDS)) {
    cells(b.x0, b.x1, G0, 47, b.z0, b.z1, B.AIR);
    for (let x = b.x0; x <= b.x1; x++) for (let z = b.z0; z <= b.z1; z++) put(x, DOWNS_BASE, z, id === 'well' ? B.STONE_BRICKS : (x + z) % 2 ? B.PLANKS : B.SANDSTONE);
  }
  // the gate: a way through the south wall, a stone arch over it
  cells(GATE.x0, GATE.x1, G0, DOWNS_BASE + GATE.h, GATE.z0, GATE.z1, B.AIR);
  for (let x = GATE.x0; x <= GATE.x1; x++) for (let z = GATE.z0; z <= GATE.z1; z++) put(x, DOWNS_BASE, z, B.STONE_BRICKS);
  // a lid over a way: glass at `roof`, an ice wall either side below it (nobody grips ice: no climbing along a way), the open slot over
  // the glass up to the sky (daylight in; nobody gets up there)
  // (the slot stops a block short of each end: from the yard a climber only finds the hill's face over a way's mouth, never the glass)
  const lid = (x0, x1, z0, z1, roof, slot = true) => {
    cells(x0, x1, roof, roof, z0, z1, B.GLASS);
    if (!slot) return;
    if (x1 - x0 >= z1 - z0) cells(x0 + 1, x1 - 1, roof + 1, 47, z0, z1, B.AIR);
    else cells(x0, x1, roof + 1, 47, z0 + 1, z1 - 1, B.AIR);
  };
  const iceSides = (x0, x1, z0, z1, y1) => {
    for (let x = x0 - 1; x <= x1 + 1; x++) for (let z = z0 - 1; z <= z1 + 1; z++) {
      if (x >= x0 && x <= x1 && z >= z0 && z <= z1) continue;
      for (let y = G0; y <= y1; y++) if (!air(x, y, z)) put(x, y, z, B.ICE);
    }
  };
  // 1 the Ink Pond: the ink (water) from its floor up to the floor's height, two stone isles, the glass lid two blocks over it
  const P = POND;
  cells(P.x0, P.x1, P.floor + 1, P.y, P.z0, P.z1, B.WATER);
  // the ink is no water for the shared rules (things.js): the pond is `inkpond` (only downsrun.js freezes it), the stream `inkstream`
  world.things ??= new Map();
  const tag = (x0, x1, y0, y1, z0, z1, kind) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) if (world.inBounds?.(x, y, z)) world.things.set(world.index(x, y, z), { kind }); };
  tag(P.x0, P.x1, P.floor + 1, P.y, P.z0, P.z1, 'inkpond');
  cells(P.x0, P.x1, P.floor, P.floor, P.z0, P.z1, B.STONE);
  cells(P.x0, P.x1, G0, P.roof - 1, P.z0, P.z1, B.AIR);
  lid(P.x0, P.x1, P.z0, P.z1, P.roof);
  iceSides(P.x0, P.x1, P.z0, P.z1, P.roof - 1);
  for (const n of P.niches) { // a dry nook: stone bricks underfoot, two blocks of air, ice round it, glass over it
    cells(n.x0, n.x1, P.y, P.y, P.z1 + 1, P.z1 + P.deep, B.STONE_BRICKS);
    cells(n.x0, n.x1, G0, P.roof - 1, P.z1 + 1, P.z1 + P.deep, B.AIR);
    cells(n.x0, n.x1, P.roof, P.roof, P.z1 + 1, P.z1 + P.deep, B.GLASS);
    for (let y = G0; y < P.roof; y++) { for (let z = P.z1 + 1; z <= P.z1 + P.deep; z++) { put(n.x0 - 1, y, z, B.ICE); put(n.x1 + 1, y, z, B.ICE); } for (let x = n.x0; x <= n.x1; x++) put(x, y, P.z1 + P.deep + 1, B.ICE); }
  }
  // 2 the Blot Stream: water in the channel and the bays, a stone bed, the glass lid; the mouth opens into the Mill Yard, its head into the
  // Dam Top (a bank one block over the water: jump out)
  const S = STREAM, wet = (x0, x1, z0, z1) => { cells(x0, x1, S.y0 - 1, S.y0 - 1, z0, z1, B.STONE); cells(x0, x1, S.y0, S.y, z0, z1, B.WATER); cells(x0, x1, G0, S.roof - 1, z0, z1, B.AIR); lid(x0, x1, z0, z1, S.roof, x1 - x0 < 2); };
  wet(S.x0, S.x1, S.z0, S.z1);
  tag(S.x0, S.x1, S.y0, S.y, S.z0, S.z1, 'inkstream');
  for (const b of S.bays) tag(b.x0, b.x1, S.y0, S.y, b.z0, b.z1, 'inkstream');
  for (const b of S.bays) wet(b.x0, b.x1, b.z0, b.z1);
  iceSides(S.x0, S.x1, S.z0, S.z1, S.roof - 1);
  for (const b of S.bays) cells(b.x0, b.x1, G0, S.roof - 1, b.z0, b.z1, B.AIR); // (the ice sides closed the bays: open them again)
  for (const b of S.bays) { for (let x = b.x0 - 0; x <= b.x1 + 1; x++) for (const z of [b.z0 - 1, b.z1 + 1]) for (let y = G0; y < S.roof; y++) if (!air(x, y, z)) put(x, y, z, B.ICE); for (let z = b.z0; z <= b.z1; z++) for (let y = G0; y < S.roof; y++) put(b.x1 + 1, y, z, B.ICE); }
  // 3 Thorn Canyon: the lanes 3 high, stone bricks underfoot, the glass lid (its plugs are live blocks: downsrun.js)
  const C = CANYON;
  for (const L of [C.lane1, C.corner, C.lane2]) {
    cells(L.x0, L.x1, G0, DOWNS_BASE + C.h, L.z0, L.z1, B.AIR);
    for (let x = L.x0; x <= L.x1; x++) for (let z = L.z0; z <= L.z1; z++) put(x, DOWNS_BASE, z, B.STONE_BRICKS);
  }
  for (const L of [C.lane1, C.corner, C.lane2]) lid(L.x0, L.x1, L.z0, L.z1, C.roof, L !== C.corner);
  for (const L of [C.lane1, C.corner, C.lane2]) iceSides(L.x0, L.x1, L.z0, L.z1, C.roof - 1);
  for (const L of [C.lane1, C.corner, C.lane2]) cells(L.x0, L.x1, G0, DOWNS_BASE + C.h, L.z0, L.z1, B.AIR); // (open where the lanes meet)
  for (const q of C.plugs) for (const [x, y, z] of plugCells(q)) put(x, y, z, PROP);
  // 4 the Roller Crack: a crack one block high (its roof is the hill; the rollers are models: downsrun.js) and its two nooks
  cells(PRESS.x, PRESS.x, G0, G0, PRESS.z0, PRESS.z1, B.AIR);
  for (let z = PRESS.z0; z <= PRESS.z1; z++) put(PRESS.x, DOWNS_BASE, z, B.STONE_BRICKS);
  for (const n of PRESS.nooks) { cells(PRESS.x + 1, PRESS.x + 2, G0, G0, n.z0, n.z1, B.AIR); cells(PRESS.x + 1, PRESS.x + 2, DOWNS_BASE, DOWNS_BASE, n.z0, n.z1, B.STONE_BRICKS); }
  // the Inkwell: a round pot of black wool with a dark ink top (decor; not walkable onto: it is tall)
  const K = INKWELL;
  for (let x = Math.floor(K.x - K.r - 1); x <= Math.ceil(K.x + K.r + 1); x++) for (let z = Math.floor(K.z - K.r - 1); z <= Math.ceil(K.z + K.r + 1); z++) {
    const d = Math.hypot(x + 0.5 - K.x, z + 0.5 - K.z);
    if (d > K.r + 0.6) continue;
    for (let y = G0; y < G0 + K.h; y++) put(x, y, z, d > K.r - 0.6 || y < G0 + K.h - 1 ? WOOL.ghost : B.DO_INK);
    if (d <= K.r - 1.2) put(x, G0 + K.h, z, WOOL.ghost); // (its neck)
  }
  // the frozen tops: every hill block from DOWNS_ICE up that meets the air is ice
  const ice = [];
  for (let x = DAM.x0; x <= DAM.x1; x++) for (let z = DAM.z0; z <= DAM.z1; z++) for (let y = DOWNS_ICE; y <= DOWNS_TOP; y++) {
    if (air(x, y, z)) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]].some(([dx, dz], i) => i === 4 ? air(x, y + 1, z) : x + dx >= 0 && x + dx < W && z + dz >= 0 && air(x + dx, y, z + dz))) ice.push([x, y, z]);
  }
  for (const [x, y, z] of ice) put(x, y, z, B.ICE);

  /* -- the doodles on the open downs -- */
  const g = (x, z) => heightAt(x, z);
  for (const q of PENCILS) { // a hexagon-ish shaft of one colour, a pink eraser on top, a sandstone tip at its foot (stuck in the ground)
    const base = g(q.x, q.z), hue = HUES[(q.x + q.z) % HUES.length];
    for (let dx = 0; dx < 2; dx++) for (let dz = 0; dz < 2; dz++) {
      for (let y = base + 1; y <= base + q.h; y++) put(q.x + dx, y, q.z + dz, y > base + q.h - 2 ? WOOL.pixie : y === base + q.h - 2 ? WOOL.metal : hue);
    }
  }
  for (const q of PAPER_BALLS) { // a lumpy white ball half sunk in the ground
    const base = g(q.x, q.z), R = Math.ceil(q.r);
    for (let x = q.x - R; x <= q.x + R; x++) for (let z = q.z - R; z <= q.z + R; z++) for (let y = base; y <= base + 2 * R; y++) {
      const lump = ((x * 7 + z * 13 + y * 5) % 5) * 0.12;
      if (Math.hypot(x - q.x, (y - base - q.r * 0.8) * 1.1, z - q.z) <= q.r + lump) put(x, y, z, y === base + 2 * R || (x + y + z) % 4 ? WOOL.normal : WOOL.paper);
    }
  }
  for (const q of INK_PUDDLES) { // a flat puddle of ink (the pencil line block) set into the ground
    const R = Math.ceil(q.r);
    for (let x = q.x - R; x <= q.x + R; x++) for (let z = q.z - R; z <= q.z + R; z++) if (Math.hypot(x - q.x, z - q.z) <= q.r + ((x + z) % 3) * 0.2) put(x, g(x, z), z, B.DO_INK);
  }

  /* -- the "Needs" card's places (abilityplaces.js) and the data the run, the look and the guide read -- */
  const places = [
    { id: 'downspond', needs: 'freeze', box: { x0: P.x0, x1: P.x1 + 3, y0: P.floor, y1: P.roof, z0: P.z0 - 1, z1: P.z1 + P.deep } },
    { id: 'downsstream', needs: 'swim', box: { x0: S.x0 - 1, x1: S.x1 + 3, y0: S.y0 - 1, y1: S.roof, z0: S.z0, z1: S.z1 + 3 } },
    { id: 'downscanyon', needs: 'burn', box: { x0: C.corner.x0, x1: C.lane1.x1 + 3, y0: DOWNS_BASE, y1: C.roof, z0: C.lane1.z0 - 1, z1: C.lane2.z1 } },
    { id: 'downspress', needs: 'squeeze', box: { x0: PRESS.x - 2, x1: PRESS.x + 2, y0: DOWNS_BASE, y1: DOWNS_BASE + 4, z0: PRESS.z0, z1: PRESS.z1 + 3 } },
  ];
  (world.needPlaces ??= []).push(...places);
  if (world.placeBoxes) for (const q of places) world.placeBoxes.set(q.id, q.box);
  (world.colourSpots ??= []).push([(P.x0 + P.x1 + 1) / 2, (P.z0 + P.z1 + 1) / 2, 6], [62, 26, 6], [30, 7.5, 5], [27.5, 24, 6], [PRESS.x + 0.5, 30, 5], [K.x, K.z, 4]);
  world.downs = { patches: DOWNS_PATCHES, run: null, places };
  return places;
}

// The stream's current (world.flowAt): south in the channel's water (never in a bay), unless the step is done
export function downsFlow(world, p) {
  const x = Math.floor(p.x), z = Math.floor(p.z), S = STREAM;
  if (x < S.x0 || x > S.x1 || z < S.z0 || z > S.z1 || p.y > S.y + 1.2) return null;
  const run = world.downs?.run;
  if (run ? run.done.swim : false) return null;
  return { x: 0, y: 0, z: S.flow * (run ? run.rate('swim') : 1) };
}
// The spray over the open ink and the stream (world.pushAt: it pushes a flier back; nobody grips a wall in it)
export function downsPush(world, p) {
  const run = world.downs?.run;
  return run ? run.spray(p) : null;
}
// Where a freed creature of the dam appears ('near:downs'): in the Mill Yard or the Thorn Yard
export function downsSpot(world, near, rnd = Math.random) {
  const b = rnd() < 0.5 ? YARDS.mill : YARDS.thorn, x = Math.floor(b.x0 + 1 + rnd() * (b.x1 - b.x0 - 1)), z = Math.floor(b.z0 + 1 + rnd() * (b.z1 - b.z0 - 1));
  if (near && Math.hypot(x - near.x, z - near.z) > 45) return null;
  return world.get(x, G0, z) === B.AIR && world.get(x, G0 + 1, z) === B.AIR ? { x, y: G0, z } : null;
}
