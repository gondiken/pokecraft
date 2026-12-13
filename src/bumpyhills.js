// Chapter 3, overnight 2026-12-05 (task A2, plans/chapter3-main.md section 3): **Bumpy Hills**, Wobbleland's first MIXED JOURNEY, as data
// and terrain. Pure, Node-runnable (no THREE, no wobbleland.js import: wobbleland.js imports this file).
//
// A rocky massif on the new land east of Glowcap Caves (x 224..303, z 87..220, top y 29). Owner 2026-12-07 ("so many gigantic empty white
// spaces", "why wouldn't the end of the ink marsh be the connection to that dig space?"): it stands right against the cave hill, the
// page's other lands close round it (pagelands.js: Toytown, the Big Knot, the Cliff Ridge), and its only way in is the Ink Marsh's far end: once Rubbit is free, the marsh's end wall washes away,
// steps go down to the castle's FOOT (one patch) and the Landslide's door is a few blocks on. The way to its
// summit is a route of four abilities in a row, never one creature for all (no type has two of Dig / Push / Climb / Zap):
//   1 DIG   the Landslide       a one-wide earth tunnel into the first valley; the hill slides back in every few seconds: dig, hide in a pocket
//   2 PUSH  the Boulder Crossing a two-wide tunnel through the ridge, a big stone in it; boulders roll across it in two lanes: push between them
//   3 CLIMB the Stone Fall       the second valley's north cliff; loose stones wobble and fall down its columns: climb, step aside
//   4 ZAP   the Swinging Fan     a fan at the summit's foot; zap its coil and its wind swings left and right: ride it, keep in it
// Scribble patches on the way (append-only ids 21-27): one at the foot, two in each valley, one on the plateau by the fan, the knot on the summit.
// Every wall of the massif is GLOSSY ICE from y 21 (`ICE_FROM`) up, so a climber can never get over one (only the Stone Fall's cliff is
// bare rock); its top (29) and the summit (40) are over the wings' cloud ceiling (26), so wings never get up either (owner 2026-11-14:
// fliers stop at FLY_CEILING). The whole page is a keep (nobody builds). The rules of the four steps are in hillsrun.js.
import { B } from './blocks.js';
import { INK, EXIT, marshWay, inWalls } from './inkmarsh.js'; // (owner 2026-12-07: the castle's only way in is the Ink Marsh's far end)

const BASE = 10; // (wobbleland.js BASE: the plain ground's top block)
export const HILLS = { x0: 208, x1: 303, z0: 87, z1: 254 };                 // the region's box (wobbleland.js regionAt -> 'hills'): the massif + its foot (inHills)
export const MASSIF = { x0: 224, x1: 303, z0: 87, z1: 220, top: 29 };       // the rock; you stand on it at 30 (owner 2026-12-07: to the page's east edge)
export const FOOT = { x0: 210, x1: 250, z0: 221, z1: 254 };                 // the lowland at its south-west corner (not the old page: x < 224 only from z 224)
// the steps down from the Ink Marsh's end (its south wall opens once Rubbit is free: inkmarsh.js EXIT): top at z0 (one under the hilltop's 20), one down a block
export const STEPS_DOWN = { x0: 213, x1: 216, z0: 224, z1: 232, top: 19 };
export const ICE_FROM = 21;                                                 // every face of the massif is ice from here up
export const VALLEY_A = { x0: 234, x1: 278, z0: 173, z1: 203 };             // the first valley (a pit down to BASE; owner 2026-12-06 "big empty space": 45 wide, was 61)
export const VALLEY_B = { x0: 234, x1: 278, z0: 125, z1: 155 };             // the second (the same)
export const SUMMIT = { x0: 245, x1: 273, z0: 87, z1: 107, top: 40 };       // the summit block (all ice round it); the knot on top
// 1 the Landslide: tunnel cells x, y..y+1, z1 (the mouth, k 0) .. z0 (into valley A, k 16); a pocket (x + 1) beside k in `pockets`
export const SLIDE = { x: 238, y: BASE + 1, z0: 204, z1: 220, pockets: [4, 9, 13], period: 5.4, warn: 1.2, reach: 4, start: [238.5, BASE + 1, 223.5] };
export const slideZ = k => SLIDE.z1 - k;
export const SLIDE_N = SLIDE.z1 - SLIDE.z0 + 1;
// 2 the Boulder Crossing: the tunnel x0..x1 (two wide), z0..z1; the stone 2 x 2 x 2 starts at z `stone` (its north cells) and is through at
// `end`; boulders roll west along each lane (z..z+1) from x `from` to `to` at `speed`, one every `period`, a rumble `warn` before each
// (`phase` = where in the period each lane's first one comes: set so a player who pushes without stopping always meets a boulder, measured
// with tests/hillsbots.mjs; `dir` -1 = rolls west out of the east hole (from -> to), +1 = east out of the west hole). Owner 2026-12-12 (Alper's
// playtest: "quite easy ... super short"): three lanes (it was two, 165 and 158), the last one rolling the other way (look both ways); a
// gold arrow on the stone and a gold ring where it must go (hillslive.js) say what to do.
export const CROSS = { x0: 250, x1: 251, y: BASE + 1, z0: 156, z1: 172, stone: 171, end: 154, speed: 8, period: 4.4, warn: 1.0, from: 259, to: 242,
  lanes: [{ z: 168, phase: 0, dir: -1 }, { z: 163, phase: 1.42, dir: -1 }, { z: 158, phase: 1.7, dir: 1 }], start: [251, BASE + 1, 174.6] };
// 3 the Stone Fall: the bare cliff x0..x1 at z `face` (you climb it from z face + 1); waterfalls in the columns either side; a stone drops
// down column `order[i]` at i * gap (then every order.length * gap), falling `speed` from y `drop` after wobbling `warn` at the top
export const CLIMB = { x0: 265, x1: 271, face: 124, falls: [264, 272], drop: 30, speed: 8, gap: 0.6, order: [0, 2, 4, 6, 1, 3, 5], warn: 1.2, start: [268.5, BASE + 1, 127.5] };
export const CLIMB_CYCLE = CLIMB.order.length * CLIMB.gap;
// 4 the Swinging Fan: the coil on the plateau, the fan's grate z0..z1 at the summit's foot; its wind (2 * half wide) sweeps x +- amp at
// `speed` (a triangle: steady, a sharp turn at each end) from y0 to y1 while charged (zapsprint.js FULL.fan s); done = straight up, always on
// Owner 2026-12-12 (Alper's playtest: Zap "fun, difficulty just right, but too short"): TWO fans now. The first one's wind only reaches the
// Fan Ledge (`LEDGE`, an ice-sided rock beside the summit's foot, its top `top`): hop east onto it from the wind; there a second coil
// charges the second fan (`FAN2`: narrower, a little faster, starting the other way), whose wind reaches over the summit's top.
export const LEDGE = { x0: 265, x1: 272, z0: 108, z1: 115, top: 35 };
export const FAN = { id: 0, coil: [259, MASSIF.top + 1, 117], x: 259.5, amp: 3.5, half: 1.2, speed: 2.6, phase: 0, z0: 108, z1: 109, y0: MASSIF.top + 1, y1: LEDGE.top + 1, start: [259.5, MASSIF.top + 1, 119.5] };
export const FAN2 = { id: 1, coil: [271, LEDGE.top + 1, 114], x: 269, amp: 2.3, half: 1.2, speed: 2.8, phase: 2.3, z0: 108, z1: 109, y0: LEDGE.top + 1, y1: SUMMIT.top + 3, start: [269, LEDGE.top + 1, 112.5] };
export const FANS = [FAN, FAN2];
export const onLedge = p => inBox(LEDGE, p.x, p.z) && p.y > LEDGE.top + 0.5;
// the patches (wobbleland.js PATCHES, append-only ids; `step` 3: three levels over a meadow patch of the same size)
export const HILL_PATCHES = [
  { id: 21, x: 229, z: 243, size: 'tangle', region: 'hills', step: 3, species: ['pebblor', 'kiteling', 'hopsy'], pot: 0xc98a4a },
  { id: 22, x: 245, z: 188, size: 'tangle', region: 'hills', step: 3, species: ['rattlepup', 'cragling', 'wyvlet'], pot: 0x8fbf3a },
  { id: 23, x: 267, z: 188, size: 'tangle', region: 'hills', step: 3, species: ['quartzle', 'balloony', 'chirpit'], pot: 0xe86ad0 },
  { id: 24, x: 245, z: 140, size: 'tangle', region: 'hills', step: 3, species: ['skullop', 'zapple', 'scalekin', 'beetlet'], pot: 0xf4d23a },
  { id: 25, x: 267, z: 140, size: 'tangle', region: 'hills', step: 3, species: ['dinobit', 'pinwhirl', 'amethump'], pot: 0x5ab0ff },
  { id: 26, x: 286, z: 106, size: 'tangle', region: 'hills', step: 3, species: ['wyrmlet', 'cragtusk', 'joltail', 'skyfin'], pot: 0xff7a2a },
  { id: 27, x: 259, z: 97, size: 'knot', region: 'hills', species: ['geodrake', 'kitegale', 'thunderwolf'], grumble: 'stompasaur', last: true, pot: 0x6a4a2a },
];
const RING = 10; // (wobbleland.js RING: the fight's ring)
// The fights' high-ground twist (groundrules.js High; the gap list of plans/chapter3-main.md section 7): three cobble rocks two blocks
// high in every hills patch's ring (a plus of five cells each, ROCK.r from its middle, turned by its id), so a step of two is a wall for
// everyone but Sky and Drake creatures, who flap up; up there a stomp from below misses. [{ id, cells: [[x, z]], x, z }] per patch
export const ROCK = { r: 8.5, n: 3, h: 2 };
export const HIGH_ROCKS = HILL_PATCHES.map(p => ({ id: p.id, rocks: Array.from({ length: ROCK.n }, (_, i) => {
  const a = p.id * 0.9 + i * 2 * Math.PI / ROCK.n, x = Math.round(p.x + Math.cos(a) * ROCK.r), z = Math.round(p.z + Math.sin(a) * ROCK.r);
  return { x, z, cells: [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dz]) => [x + dx, z + dz]) };
}) }));
export const STEPS = ['dig', 'push', 'climb', 'zap'];
export const hillsKey = step => `pw:wobble:hills:${step}`;
export const inBox = (b, x, z) => x >= b.x0 && x < b.x1 + 1 && z >= b.z0 && z < b.z1 + 1;
export const inMassif = (x, z) => inBox(MASSIF, x, z);
export const inFoot = (x, z) => inBox(FOOT, x, z) && (x >= 224 || z >= 224);
export const inHills = (x, z) => inMassif(x, z) || inFoot(x, z); // (round it: Toytown north, the Big Knot south and east of the foot, the Cliff Ridge west: pagelands.js)
const inPit = (x, z) => inBox(VALLEY_A, x, z) || inBox(VALLEY_B, x, z);

const smooth = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const bump = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.19 + z * 0.07) * Math.cos(z * 0.23 - x * 0.05) + 0.25 * Math.sin((x - z) * 0.11 + 0.9); // 0..1, rolling
const ringFlat = (x, z) => Math.max(0, ...HILL_PATCHES.map(p => 1 - smooth(RING + 1, RING + 6, Math.hypot(x - p.x, z - p.z))));
const edgeDist = (b, x, z) => Math.min(x - b.x0, b.x1 - x, z - b.z0, b.z1 - z);
// the natural top block's height (pure: the checks, the guide and wobbleland.js heightAt use it)
export function hillsHeight(x, z) {
  if (inBox(SUMMIT, x, z)) return SUMMIT.top;
  if (inBox(LEDGE, x, z)) return LEDGE.top;
  if (inPit(x, z)) return BASE;
  if (inMassif(x, z)) { // the plateau: bumps of up to 2 away from every edge, ring, the north strip (coil, fan, the cliff's top) and the slide
    let flat = Math.max(ringFlat(x, z), 1 - smooth(1, 5, edgeDist(MASSIF, x, z)), z <= CLIMB.face + 5 ? 1 : 0);
    for (const v of [VALLEY_A, VALLEY_B]) { const d = Math.max(v.x0 - x, x - v.x1, v.z0 - z, z - v.z1); flat = Math.max(flat, 1 - smooth(1, 5, d)); }
    return MASSIF.top + Math.round(2 * bump(x, z) * (1 - flat));
  }
  // the lowland round it: rolling bumps of up to 3, flat by the massif's foot, the slide's mouth, the ring and the region's edges
  const dm = Math.max(MASSIF.x0 - x, x - MASSIF.x1, MASSIF.z0 - z, z - MASSIF.z1);
  const flat = Math.max(ringFlat(x, z), 1 - smooth(2, 7, dm), 1 - smooth(4, 10, Math.hypot(x - SLIDE.x, z - SLIDE.z1 - 3)), 1 - smooth(3, 8, Math.hypot(x - (STEPS_DOWN.x0 + STEPS_DOWN.x1 + 1) / 2, z - STEPS_DOWN.z1 - 1)), 1 - smooth(2, 6, edgeDist(FOOT, x, z)));
  return BASE + Math.round(3 * bump(x, z) * (1 - flat));
}

// The blocks (from wobbleland.js wobbleLand, after the page's ground): rewrites every column in the region. Registers world.things (the
// slide's earth), world.hills (the data the run, the look and the guide read), world.needPlaces (the "Needs" card's boxes),
// world.colourSpots (the slide's earth and the coil in colour even while the region is grey).
export function hillsLand(world, put) {
  const { W } = world;
  for (let x = HILLS.x0; x <= HILLS.x1 && x < W; x++) for (let z = HILLS.z0; z <= HILLS.z1 && z < world.D; z++) {
    if (!inHills(x, z)) continue;
    const y = hillsHeight(x, z), snow = inBox(SUMMIT, x, z);
    for (let k = 0; k < 48; k++) put(x, k, z, k > y ? B.AIR : k === y ? (snow ? B.SNOW : B.GRASS) : k >= y - 3 ? B.DIRT : B.STONE);
    world.ground[x + z * W] = y;
  }
  // glossy ice: every massif cell from ICE_FROM up to the plateau's top (the summit: to its top) that has open air beside it
  const top = (x, z) => (inBox(SUMMIT, x, z) ? SUMMIT.top : inBox(LEDGE, x, z) ? LEDGE.top : MASSIF.top);
  const air = (x, y, z) => !world.inBounds(x, y, z) || world.data[world.index(x, y, z)] === B.AIR;
  const ice = [];
  for (let x = MASSIF.x0; x <= MASSIF.x1; x++) for (let z = MASSIF.z0; z <= MASSIF.z1; z++) {
    if (inPit(x, z)) continue;
    for (let y = ICE_FROM; y <= top(x, z); y++) {
      if (x >= CLIMB.x0 && x <= CLIMB.x1 && z === CLIMB.face && y <= MASSIF.top) continue; // (the Stone Fall's cliff is bare rock)
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => air(x + dx, y, z + dz))) ice.push([x, y, z]);
    }
  }
  for (const [x, y, z] of ice) put(x, y, z, B.ICE);
  // the Stone Fall: the bare cliff (stone, the top block grass), a waterfall in the column either side (world.flowAt pushes you down it)
  for (let x = CLIMB.x0; x <= CLIMB.x1; x++) for (let y = BASE + 1; y <= MASSIF.top; y++) put(x, y, CLIMB.face, y === MASSIF.top ? B.GRASS : y >= MASSIF.top - 2 ? B.DIRT : B.STONE);
  for (const x of CLIMB.falls) for (let y = BASE + 1; y <= MASSIF.top; y++) put(x, y, CLIMB.face + 1, B.WATER);
  for (const x of CLIMB.falls) put(x, BASE, CLIMB.face + 1, B.WATER); // (a pool at its foot)
  // the Landslide: the tunnel of soft earth (things kind `burrow` with its own run: burrowrun.js and earthworks.js leave it alone), the pockets dug out
  const things = world.things ??= new Map();
  for (let k = 0; k < SLIDE_N; k++) for (let dy = 0; dy < 2; dy++) {
    put(SLIDE.x, SLIDE.y + dy, slideZ(k), B.DIRT);
    things.set(world.index(SLIDE.x, SLIDE.y + dy, slideZ(k)), { kind: 'burrow', run: 'hillslide', k });
  }
  for (const k of SLIDE.pockets) for (let dy = 0; dy < 2; dy++) put(SLIDE.x + 1, SLIDE.y + dy, slideZ(k), B.AIR);
  // the Boulder Crossing: the tunnel, the two lanes across it (open from hole to hole), the stone in its south end
  for (let z = CROSS.z0; z <= CROSS.z1; z++) for (let x = CROSS.x0; x <= CROSS.x1; x++) for (let dy = 0; dy < 2; dy++) put(x, CROSS.y + dy, z, B.AIR);
  for (const L of CROSS.lanes) for (let x = CROSS.to + 1; x < CROSS.from; x++) for (let dz = 0; dz < 2; dz++) for (let dy = 0; dy < 2; dy++) put(x, CROSS.y + dy, L.z + dz, B.AIR);
  for (const [x, y, z] of stoneCells(CROSS.stone)) put(x, y, z, B.HOUSE_PROP);
  // the Swinging Fans: the Fan Ledge's top (stone bricks over its ice sides), each grate on the ground under its wind, each coil (solid, a model shows it)
  for (let x = LEDGE.x0; x <= LEDGE.x1; x++) for (let z = LEDGE.z0; z <= LEDGE.z1; z++) put(x, LEDGE.top, z, B.STONE_BRICKS);
  for (const F of FANS) {
    for (let x = Math.floor(F.x - F.amp - F.half); x <= Math.floor(F.x + F.amp + F.half); x++) for (let z = F.z0; z <= F.z1; z++) put(x, F.y0 - 1, z, B.STONE_BRICKS);
    put(F.coil[0], F.coil[1], F.coil[2], B.HOUSE_PROP);
  }
  // the high-ground rocks in the patches' rings (on the ring's flat ground: two cobble blocks over its top)
  for (const P of HIGH_ROCKS) for (const R of P.rocks) for (const [x, z] of R.cells) { const g = hillsHeight(x, z); for (let k = 1; k <= ROCK.h; k++) put(x, g + k, z, B.COBBLE); }
  // the steps down from the Ink Marsh's end to the foot (stone bricks on a stone column; inkmarsh.js opens the wall over them)
  for (let z = STEPS_DOWN.z0; z <= STEPS_DOWN.z1; z++) for (let x = STEPS_DOWN.x0; x <= STEPS_DOWN.x1; x++) {
    const y = STEPS_DOWN.top - (z - STEPS_DOWN.z0);
    for (let k = 0; k <= 47; k++) put(x, k, z, k > y ? B.AIR : k === y ? B.STONE_BRICKS : B.STONE);
    world.ground[x + z * W] = y;
  }
  // what the run, the look and the guide read
  world.hills = { patches: HILL_PATCHES, run: null };
  (world.colourSpots ??= []).push([SLIDE.x + 0.5, SLIDE.z1 + 1, 4], [FAN.coil[0] + 0.5, FAN.coil[2] + 0.5, 3], [FAN2.coil[0] + 0.5, FAN2.coil[2] + 0.5, 3]);
  (world.needPlaces ??= []).push(...HILL_PLACES);
}
export const stoneCells = z0 => { const out = []; for (let x = CROSS.x0; x <= CROSS.x1; x++) for (let dz = 0; dz < 2; dz++) for (let dy = 0; dy < 2; dy++) out.push([x, CROSS.y + dy, z0 + dz]); return out; };
// the "Needs" card's places (abilityplaces.js: shown only after real tries there)
export const HILL_PLACES = [
  { id: 'hills-dig', needs: 'dig', box: { x0: SLIDE.x - 3, x1: SLIDE.x + 3, y0: BASE, y1: BASE + 5, z0: SLIDE.z0, z1: SLIDE.z1 + 5 } },
  { id: 'hills-push', needs: 'push', box: { x0: CROSS.x0 - 2, x1: CROSS.x1 + 2, y0: BASE, y1: BASE + 5, z0: CROSS.z0, z1: CROSS.z1 + 4 } },
  { id: 'hills-climb', needs: 'climb', box: { x0: CLIMB.x0 - 1, x1: CLIMB.x1 + 1, y0: BASE, y1: MASSIF.top, z0: CLIMB.face + 1, z1: CLIMB.face + 5 } },
  { id: 'hills-zap', needs: 'zap', box: { x0: FAN.coil[0] - 3, x1: FAN.coil[0] + 3, y0: MASSIF.top, y1: MASSIF.top + 4, z0: FAN.coil[2] - 3, z1: FAN.coil[2] + 4 } },
  { id: 'hills-zap2', needs: 'zap', box: { x0: LEDGE.x0, x1: LEDGE.x1, y0: LEDGE.top, y1: LEDGE.top + 4, z0: LEDGE.z0 + 2, z1: LEDGE.z1 } },
];

// The waterfalls push you down (world.flowAt: nobody swims or climbs up them)
export function hillsFlow(p) {
  const x = Math.floor(p.x), z = Math.floor(p.z);
  if (z === CLIMB.face + 1 && CLIMB.falls.includes(x) && p.y < MASSIF.top + 1) return { x: 0, y: -10, z: 2 };
  return null;
}
// The fan's wind (world.liftAt: player.js lifts you while it says so)
export function hillsLift(world, p) {
  const run = world.hills?.run;
  return run ? run.lift(p) : null;
}

// Where you are on the route: 0 outside (and in the slide), 1 the first valley (and the crossing's south half), 2 the second valley, 3 on the
// plateau, 4 on the summit
export function legOf(p) {
  const x = p.x, z = p.z, y = p.y;
  if (inBox(SUMMIT, x, z) && y > SUMMIT.top - 0.5) return 4;
  if (inMassif(x, z) && y > MASSIF.top - 0.5) return 3;
  if (inBox(VALLEY_B, x, z) && y < MASSIF.top) return 2;
  if (inCross(x, z) && y < MASSIF.top) return z < (CROSS.lanes[0].z + CROSS.lanes.at(-1).z) / 2 ? 2 : 1;
  if (inBox(VALLEY_A, x, z) && y < MASSIF.top) return 1;
  return 0;
}
export const inCross = (x, z) => x >= CROSS.x0 - 0.5 && x < CROSS.x1 + 1.5 && z >= CROSS.z0 && z < CROSS.z1 + 1;
export const inSlide = (x, z) => x >= SLIDE.x && x < SLIDE.x + 2 && z >= SLIDE.z0 && z < SLIDE.z1 + 1;
const LEG_OF_PATCH = { 21: 0, 22: 1, 23: 1, 24: 2, 25: 2, 26: 3, 27: 4 };
export const legOfPatch = q => LEG_OF_PATCH[q.id] ?? 0;
// The guide (wobbleland.js wobbleAim, destinations.js): the next point on the way from p to the hills patch q (pure). Forward: through each
// leg's step; back down: walk off an edge (you just drop: there is no fall damage) or back through a tunnel. -> { x, z, label }
export function hillsRoute(p, q, open = true) {
  const from = legOf(p), to = legOfPatch(q);
  if (from === 0 && !inFoot(Math.floor(p.x), Math.floor(p.z))) { // outside the castle: through the Ink Marsh (open = Rubbit is free: its end wall is gone)
    if (!inWalls(p)) return marshWay(p);
    if (!open) return { x: INK.pal[0], z: INK.pal[1] - 2, label: '🐰 Free Rubbit first' };
    return p.z < EXIT.z + 0.5 ? { x: (EXIT.x0 + EXIT.x1 + 1) / 2, z: EXIT.z + 1.5, label: '🏰 Out of the marsh' } : { x: (STEPS_DOWN.x0 + STEPS_DOWN.x1 + 1) / 2, z: STEPS_DOWN.z1 + 2, label: '⬇️ Down the steps' };
  }
  if (from === to) return { x: q.x + 0.5, z: q.z + 0.5, label: null };
  if (to > from) {
    if (from === 0) return inSlide(p.x, p.z) ? { x: SLIDE.x + 0.5, z: SLIDE.z0 - 2, label: '⛏️ Dig through' } : { x: SLIDE.x + 0.5, z: SLIDE.z1 + 2.5, label: '⛏️ The Landslide' };
    if (from === 1) return inCross(p.x, p.z) ? { x: CROSS.x0 + 1, z: CROSS.end - 1, label: '🪨 Push it to the gold ring' } : { x: CROSS.x0 + 1, z: CROSS.z1 + 2.6, label: '🪨 Push the big stone' };
    if (from === 2) return { x: CLIMB.start[0], z: CLIMB.start[2], label: '🧗 The Stone Fall' };
    if (onLedge(p)) return { x: FAN2.coil[0] + 0.5, z: FAN2.coil[2] - 1.5, label: '⚡ The second fan' };
    return { x: FAN.coil[0] + 0.5, z: FAN.coil[2] + 2.5, label: '⚡ The Swinging Fan' };
  }
  if (from === 4) return { x: FAN.x, z: FAN.z0 + 1, label: '⬇️ Down' };
  if (from === 3) return to === 2 ? { x: CLIMB.start[0], z: CLIMB.face + 0.6, label: '⬇️ Down' } : to === 1 ? { x: VALLEY_A.x0 + 8.5, z: VALLEY_A.z1 + 0.6, label: '⬇️ Down' } : { x: SLIDE.x + 3.5, z: MASSIF.z1 + 1.6, label: '⬇️ Down' };
  if (from === 2) return inCross(p.x, p.z) ? { x: CROSS.x0 + 1, z: CROSS.z1 + 2.6, label: '🪨 Back through' } : { x: CROSS.x0 + 1, z: CROSS.z0 - 1.5, label: '🪨 Back through' };
  return inSlide(p.x, p.z) ? { x: SLIDE.x + 0.5, z: SLIDE.z1 + 2.5, label: '⛏️ Back out' } : { x: SLIDE.x + 0.5, z: SLIDE.z0 - 1.5, label: '⛏️ Back out' };
}
// Where a freed Bumpy Hills creature also appears (wobbleland.js wobbleSpot 'hills'): on the plateau's east grass, within 45 of you
export function hillsSpot(world, near, rnd = Math.random) {
  const x = Math.floor(VALLEY_A.x1 + 3 + rnd() * (MASSIF.x1 - VALLEY_A.x1 - 6)), z = Math.floor(CLIMB.face + 3 + rnd() * (MASSIF.z1 - CLIMB.face - 6));
  if (near && Math.hypot(x - near.x, z - near.z) > 45) return null;
  const y = hillsHeight(x, z) + 1;
  return world.get(x, y, z) === B.AIR && world.get(x, y - 1, z) === B.GRASS ? { x, y, z } : null;
}
