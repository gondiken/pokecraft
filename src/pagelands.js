// Owner 2026-12-07 (plans/chapter3-main.md section 8, picture plans/wobble-layout-plan.png): Wobbleland is ONE square page (304 x 304)
// and every part of it has a job. This file holds the parts that are not a journey yet, as data and terrain. Pure, Node-runnable (no
// wobbleland.js import: wobbleland.js imports this file).
//   * Clockwork Toytown, north-east: its toy-block wall (ice from 21 to 33, over the wings' cloud ceiling 26 and Scribble Castle's plateau,
//     and nobody grips ice) along its west side (Doodle Downs, the cave hill) and its south side (the castle's plateau); north and east are
//     the page's edge. Since 2026-12-11 its gate is open and the town inside is toytown.js (its journey).
//   * The Big Knot (the last region), south-east round the castle's foot: thorny hills behind sheer ice cliffs to 30, its tangle hanging
//     over them (wobblelive.js KnotSkyline).
//   * Wobbly Woods (pine hills south of Slippy Lake, west of the Practice Book: walkable, part of the lake region) and the Cliff Ridge
//     between the Practice Book and the castle's foot (sheer, ice from 21 to 30: the castle's foot is reached only through the Ink Marsh).
// No void, no invisible edge: the world's own edge is a wall (world.js isSolid), and the cliffs are real blocks a child can see.
import { B } from './blocks.js';

const BASE = 10, ICE_FROM = 21; // (wobbleland.js BASE; bumpyhills.js ICE_FROM: every frozen wall is ice from here up)
export const PAGE_W = 304;
export const TOYTOWN = { x0: 224, x1: 303, z0: 0, z1: 86, wall: 3, top: 33, gate: { z0: 39, z1: 46, h: 8 },
  clock: { x: 262, z: 42, w: 7, top: 44 },
  towers: [[238, 14, 5, 34, 21], [254, 10, 5, 36, 23], [284, 18, 6, 33, 27], [242, 66, 5, 35, 29], [282, 64, 6, 37, 25], [298, 42, 4, 32, 31]] }; // [x, z, w, top, wool]
export const BIG_KNOT = [{ x0: 251, x1: 303, z0: 221, z1: 303 }, { x0: 210, x1: 250, z0: 255, z1: 303 }];
// 2026-12-12: the Big Knot's journey (bigknot.js) is dug into its hills: its yards' floors (the rest stays hills; their walls freeze over
// from ICE_FROM like every closed wall). `nest` = the flattened hilltop where the Scribble waits (33: over the wings' ceiling 26)
export const KNOT_YARDS = {
  thorn: { x0: 254, x1: 300, z0: 224, z1: 250, floor: BASE },   // the Thorn Yard (through the Thorn Gate from the castle's foot)
  ledge: { x0: 268, x1: 300, z0: 279, z1: 302, floor: BASE },   // the Ink Ledge (over the Ink Pit)
  nestyard: { x0: 214, x1: 249, z0: 286, z1: 302, floor: BASE }, // the Nest Yard (out of the Thorn Gates' tunnel)
  nest: { x0: 212, x1: 248, z0: 258, z1: 285, floor: 33 },       // the Scribble's Nest
};
const knotFloor = (x, z) => { for (const b of Object.values(KNOT_YARDS)) if (x >= b.x0 && x < b.x1 + 1 && z >= b.z0 && z < b.z1 + 1) return b.floor; return null; };
export const KNOT_PEAK = { x: 276, z: 274, top: 39, r: 46 }; // its hills rise from the cliffs' 30 to the peak; the tangle hangs over it
export const KNOT_TANGLE = { x: 276.5, y: 52, z: 274.5, r: 13 }; // (wobblelive.js KnotSkyline: seen from the castle, the foot and the meadow)
export const WOODS = { x0: 0, x1: 35, z0: 224, z1: 303 };
export const inToyWall = (x, z) => x >= TOYTOWN.x0 && x < TOYTOWN.x0 + TOYTOWN.wall && z >= TOYTOWN.z0 && z <= TOYTOWN.z1 || z > TOYTOWN.z1 - TOYTOWN.wall && z <= TOYTOWN.z1 && x >= TOYTOWN.x0 && x <= TOYTOWN.x1;
export const RIDGE = { x0: 188, x1: 209, z0: 224, z1: 303, top: 30 };
export const CLIFF_TOP = 33; // (the Big Knot's cliffs: higher than Scribble Castle's plateau (30, 31), so nobody steps or jumps over from it)
const inB = (b, x, z) => x >= b.x0 && x < b.x1 + 1 && z >= b.z0 && z < b.z1 + 1;
// which of these parts (x, z) is in: 'toytown' | 'knot' | 'woods' | 'ridge' | null
export function landAt(x, z) {
  if (inB(TOYTOWN, x, z)) return 'toytown';
  if (BIG_KNOT.some(b => inB(b, x, z))) return 'knot';
  if (inB(WOODS, x, z)) return 'woods';
  if (inB(RIDGE, x, z)) return 'ridge';
  return null;
}
// the closed lands (nobody gets in until their journey is built): a spot saved there arrives at the Camp (realms.js keepPos)
export const closedAt = (x, z) => landAt(x, z) === 'ridge'; // (2026-12-11: Toytown is open: toytown.js; 2026-12-12: the Big Knot too, bigknot.js)
const smooth = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const bump = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.21 + z * 0.09) * Math.cos(z * 0.19 - x * 0.07) + 0.25 * Math.sin((x + z) * 0.13 + 1.7); // 0..1
// the ground's height (wobbleland.js heightAt asks this first)
export function pageHeight(x, z) {
  const l = landAt(x, z);
  if (l === 'toytown') return BASE;
  if (l === 'ridge') return RIDGE.top + Math.round(2 * bump(x, z));
  if (l === 'knot' && knotFloor(x, z) != null) return knotFloor(x, z);
  if (l === 'knot') return CLIFF_TOP + Math.round((KNOT_PEAK.top - CLIFF_TOP) * Math.max(0, 1 - Math.hypot(x - KNOT_PEAK.x, z - KNOT_PEAK.z) / KNOT_PEAK.r) + 1.5 * bump(x, z));
  if (l === 'woods') { const rise = smooth(1, 16, Math.min(z - WOODS.z0, WOODS.x1 - x)); return BASE + Math.round(7 * rise * (0.35 + 0.65 * bump(x, z))); }
  return null;
}
// Wobbly Woods' pines (wobbleland.js draws them with the lake's)
export const WOOD_PINES = [[6, 236, 7], [18, 248, 6], [8, 262, 7], [26, 270, 6], [5, 286, 6], [20, 292, 7], [30, 240, 5], [14, 278, 6]];
// The keeps' words when you try to break it (world.keeps).
export const SOON = { toytown: '🔒 Clockwork Toytown: the Wizard is still drawing it. Coming soon!', knot: '🧶 The Big Knot: the Scribble\'s own tangle. Nothing can be built here!' };

// The blocks (wobbleland.js wobbleLand, after the page's ground): Toytown's wall, gate and towers, the frozen tops of every closed wall.
export function pageLand(world, put) {
  const air = (x, y, z) => !world.inBounds(x, y, z) || world.data[world.index(x, y, z)] === B.AIR;
  const T = TOYTOWN, G = T.gate;
  // the toy-block wall along its open (west) side: stripes of wool, a closed gate of planks with a stone arch
  for (let x = T.x0; x <= T.x1; x++) for (let z = T.z0; z <= T.z1; z++) if (inToyWall(x, z)) for (let y = BASE + 1; y <= T.top; y++) {
    const gate = x < T.x0 + T.wall && z >= G.z0 && z <= G.z1 && y <= BASE + G.h;
    put(x, y, z, gate ? B.AIR : 21 + ((Math.floor(y / 3) + Math.floor(z / 6)) % 6)); // (2026-12-11: the gate stands open: toytown.js builds the town inside)
  }
  for (let z = G.z0 - 1; z <= G.z1 + 1; z++) put(T.x0, BASE + G.h + 1, z, B.STONE_BRICKS);
  for (let y = BASE + 1; y <= BASE + G.h + 1; y++) { put(T.x0, y, G.z0 - 1, B.STONE_BRICKS); put(T.x0, y, G.z1 + 1, B.STONE_BRICKS); }
  // (2026-12-11: the town inside the wall, its houses and clock tower, are toytown.js' toytownLand: the old towers and clock are gone)
  // every closed wall freezes over from ICE_FROM up where it meets the open air (Toytown's wall, the ridge, the Big Knot's cliffs): nobody grips ice
  const ice = [];
  for (let x = 0; x < world.W; x++) for (let z = 0; z < world.D; z++) {
    const l = landAt(x, z);
    if (l !== 'ridge' && l !== 'knot' && !(l === 'toytown' && inToyWall(x, z))) continue;
    const g = world.ground[x + z * world.W];
    for (let y = ICE_FROM; y <= Math.max(g, l === 'toytown' ? T.top : 0); y++) if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => air(x + dx, y, z + dz))) ice.push([x, y, z]);
  }
  for (const [x, y, z] of ice) put(x, y, z, B.ICE);
  // the Big Knot's scribbles: ink strokes on its hills (wobblelook greys the rest)
  for (const b of BIG_KNOT) for (let x = b.x0; x <= b.x1; x++) for (let z = b.z0; z <= b.z1; z++) {
    const s = Math.sin(x * 0.37 + Math.sin(z * 0.21) * 3) + Math.cos(z * 0.33 + Math.sin(x * 0.17) * 2);
    if (Math.abs(s) < 0.12) { const g = world.ground[x + z * world.W]; if (world.get(x, g, z) === B.GRASS) put(x, g, z, B.DO_INK); }
  }
  (world.keeps ??= []).push(
    ...BIG_KNOT.map((b, i) => ({ name: `bigknot${i}`, rideIn: true /* 2026-12-12: its journey is open (bigknot.js) */, protect: [{ ...b, y0: 0, y1: 47 }], wallText: SOON.knot })));
  world.pageLands = { toytown: T, knot: BIG_KNOT, tangle: KNOT_TANGLE };
}
