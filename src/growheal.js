// Chapter 3 step D, pair 2 of the night 2026-11-29/30 (plans/chapter3-abilities-build.md section 9; ?preview only, Wobbleland): GROW and
// HEAL. Pure, Node-runnable (wayland.js builds it into the land, its Trials steps GrowHealRun; tests/waysbots.mjs plays it with the real
// Player). Nothing is saved but the opened chests (the game's own, +3 Capture Cubes).
//
//   Grow (Grass): ONE rule. Stone with a green mossy SEAM (things.js kind `seam`; a geode, a slab) splits when a growing creature looks at
//     it and presses the big button ("Grow!"): roots run into the seam and after GROW.root s the stone splits open (the whole piece the seam
//     runs round). The world heals: it closes again once you are GROW.away away. Squeeze's cracks (slipthrough.js) are open gaps with ink
//     round them and stay Squeeze's; a seam is closed stone with a green line on it. Natural spots: two big GEODES (a round stone egg with a
//     chest inside) and a GROTTO (a rock lump whose door is a seamed slab).
//   Heal (Pixie, Cozy, Food): ONE rule. A grey, wilted flower (kind `wilted`, or a giant sunflower) comes back to colour when a healer looks
//     at it and presses the big button ("Heal!"), and does its job again: a bud door blooms open, a sunflower stands up and lifts its head.
//     A healed plant stays well for a while (its petals fall one by one: you see the time run out) and then wilts again; a door never
//     closes on you. Only a grey thing can be healed (a flower in colour needs nothing). Natural spots: two BUD huts (cottages whose door is
//     a grey bud) and the hollow TREE (its door a wilted flower curtain).
//   The deeper places:
//     Root Shield (Grow; owner 2026-12-02, it replaced the Geode Drop): a gully of three stone lanes runs down a slope at a flower bed;
//       grey scribbled boulders roll down the lanes (big ones slow, small ones fast). Beside each lane's foot a big stone with a green
//       seam sits in the wall: Grow! on it and the roots split it and burst out across the lane as a net of roots that holds a while,
//       then withers and the stone heals shut for a moment. A boulder that rolls into a net is crushed by the roots and a flower blooms in
//       the bed; five in a row open the glass case. One that gets through rolls over the bed (the flowers are gone) and bonks you back.
//       Skill: the right lane's stone (aim), late enough that the roots are not withered and early enough that they are across (timing).
//     The Sunflower Steps (Heal): three giant wilted sunflowers, each one's drooping head higher than the last, and a chest on an ice pillar
//       beside the last. Heal the first and ride its head up; heal the next one on the way (its head is out of reach from the top), and hop
//       across. Heal it too early and it stays above you; too late and yours wilts before it gets to you. Heal it when you are level with it
//       and you rise side by side. Skill: timing while you ride. Owner 2026-12-02 ("make it readable"): the next wilted head glows gold
//       exactly while a heal now gets you across (`glowsAt`, the bots' window).
import { B } from './blocks.js';
import { aimAt, thingAt } from './things.js';
import { caseCells } from './earthworks.js';
import { aimBall, aimRod, bestAim } from './aimrule.js'; // owner 2026-12-05: aim at the thing you see

export const PROP = B.HOUSE_PROP; // (solid, never drawn: a model shows a geode, a slab, a bud)
export const GROW = { root: 0.4, away: 16, reach: 6 };     // roots take `root` s to split; a split stone closes again when you are `away` away
export const HEAL = { bloom: 12, reach: 6 };               // a healed door stays open `bloom` s (never shut on you)
// The Sunflower Steps' flowers: rise `rise` blocks a second (after `perk` s), stay up `hold` s at the top, droop in `droop` s
export const SUN = { rise: 3, perk: 0.3, hold: 2.0, droop: 0.6, r: 1.3, walk: 4, petals: 8, reach: 10, stem: 1.0 }; // (owner 2026-12-05: a wilted sunflower is aimed at by any part of it: its stem and leaves (a rod of radius `stem`) or its head; from the ground its head may be up to `reach` away; riding a sunflower, GROW.reach as before: a longer reach up there would let a heal at the top of your flower win, which the game's timing (the glow) is about)
// When a heal of the next sunflower gets you across (feet on yours minus its wilted head): a walker [lo, hi], a flier over the clouds
// (it sinks when it lets go, so it heals a bit later) [flyLo, hi]. Measured with the bots (tests/waysbots.mjs: the first moment over
// -1.3 .. 3.3 wins for a walker, over 1.0 .. 3.2 for Twinklet); the glow keeps a margin inside (a 20 fps frame moves 0.45).
export const GLOW = { lo: -0.9, hi: 2.6, flyLo: 1.3 };
export const glowsAt = (lvl, flier = false) => lvl >= (flier ? GLOW.flyLo : GLOW.lo) && lvl <= GLOW.hi;

// The places (x, z: their corner; y from the ground there)
export const GEODES = [{ id: 'geode1', x: 106, z: 36 }, { id: 'geode2', x: 206, z: 62 }]; // 3 x 3 x 3 stone eggs, the chest inside
export const GROTTO = { id: 'grotto', x: 20, z: 3 };                                     // a rock lump 6 x 6, the slab door in its east wall
export const BUDS = [{ id: 'bud1', x: 151, z: 117 }, { id: 'bud2', x: 198, z: 12 }];      // plank cottages 5 x 5, a bud door south
export const TREE = { id: 'hollowtree', x: 138, z: 125 };                                 // a hollow tree trunk 5 x 5, a flower curtain door east
// Root Shield: the gully's lanes run from its back wall (z `back`, the holes; the glass case with the chest on top of it, in view all the
// time) down a ramp (to z `flat`) and on to the net row (the stones, z `net` - 1 .. `net`, the roots across at z `net`), the flower bed
// (z `bed`: the lookout's front row), your stand (a lookout 2 high, z `look`.., so you see up the lanes over the stones); walls at x0 + 4k, lane k = the 3 cells
// east of its wall, its stone in that wall. Roots: up `last` s after they split the stone (GROW.root), then the stone rests `rest` s. Boulders:
// sizes (radius, speed in blocks a second), released `gaps` apart (by flowers held; `first` after you come, `again` after one got through),
// never two in a lane less than `sameLane` s apart at the net, never two anywhere less than `apart` s apart.
export const SHIELD = {
  id: 'rootshield', x0: 80, lanes: 3, back: 52, flat: 60, net: 63, bed: 65, look: 65, up: 2, stand: [86.5, 66.2], case: { x: 86, z: 51 },
  reach: 9, last: 1.1, rest: 1.8, need: 5, first: 1.6, gaps: [3.0, 2.7, 2.4, 2.2, 2.0], again: 2.2, won: 4,
  sizes: [{ r: 0.62, v: 2.8 }, { r: 0.5, v: 3.5 }, { r: 0.4, v: 4.3 }], sameLane: 3.9, apart: 0.9, z0: 53,
};
// the Sunflower Steps: the flowers' middles (x, z), their wilted heads' heights (`low`: where you stand on it), how high they rise (`high`);
// the ice pillar with the chest beside the last
export const STEPS = { id: 'sunsteps', z: 52, flowers: [{ x: 44, low: 11, high: 25 }, { x: 48, low: 20, high: 34 }, { x: 52, low: 29, high: 43 }], pillar: { x0: 55, x1: 57, z0: 51, z1: 53, top: 41 }, area: { x0: 38, x1: 60, z0: 46, z1: 58 } };
// The flat ground under the places (wayland.js areaFlat)
export const FLATS5 = [
  ...GEODES.map(q => ({ x0: q.x - 3, x1: q.x + 5, z0: q.z - 3, z1: q.z + 5 })),
  { x0: GROTTO.x - 3, x1: GROTTO.x + 9, z0: GROTTO.z - 2, z1: GROTTO.z + 7 },
  ...BUDS.map(q => ({ x0: q.x - 2, x1: q.x + 6, z0: q.z - 2, z1: q.z + 8 })),
  { x0: TREE.x - 2, x1: TREE.x + 9, z0: TREE.z - 2, z1: TREE.z + 6 },
  { x0: 75, x1: 99, z0: 54, z1: 70 }, // (Root Shield: the Geode Drop's old flat ground, kept so nothing round it moves)
  STEPS.area,
];

const at = (w, x, y, z) => w.index(x, y, z);
const hash = (a, b = 0) => { let h = (Math.imul(a + 0x9e37, 2654435761) ^ Math.imul(b + 0x51ed, 2246822519)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return h >>> 0; };

// A ray (eye, dir: unit) against a ball (c, r): the distance along the ray to it, or Infinity
export function rayBall(eye, dir, c, r) {
  const ox = eye.x - c.x, oy = eye.y - c.y, oz = eye.z - c.z;
  const b = ox * dir.x + oy * dir.y + oz * dir.z, q = ox * ox + oy * oy + oz * oz - r * r, disc = b * b - q;
  if (disc < 0) return Infinity;
  const s = Math.sqrt(disc), t0 = -b - s, t1 = -b + s;
  return t0 >= 0 ? t0 : t1 >= 0 ? 0 : Infinity;
}

/* ---- Root Shield: a boulder's way down, as a closed form of its own clock ---- */
export const laneX = k => SHIELD.x0 + 2.5 + 4 * k;                       // lane k's middle
export const rampY = z => Math.max(0, Math.min(7, SHIELD.flat + 0.5 - z)); // the lane's floor over the ground there (the ramp's steps)
export const stopZ = b => SHIELD.net - 0.25 - b.r;                        // where a boulder's middle is when it meets the roots
export const endZ = b => SHIELD.look - b.r;                              // one that got through bumps into the lookout's foot there
// where boulder b ({ lane, r, v, t0 }) is at time t: { x, y, z } (its middle; g = the ground's height); it rolls on to endZ
export function boulderAt(b, t, g) {
  const z = Math.min(endZ(b), SHIELD.z0 + b.v * Math.max(0, t - b.t0));
  return { x: laneX(b.lane), y: g + 1 + rampY(z) + b.r, z };
}
export const arrival = (b) => b.t0 + (stopZ(b) - SHIELD.z0) / b.v;       // when it meets the net row
const PERM3 = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];

/* ---- the Sunflower Steps: a flower's head ---- */
// how high flower f's head is (where you stand on it) `s` seconds after it was healed (null s = wilted)
export function headAt(f, s) {
  if (s == null) return f.low;
  const S = SUN, up = (f.high - f.low) / S.rise;
  if (s < S.perk) return f.low;
  if (s < S.perk + up) return f.low + (s - S.perk) * S.rise;
  if (s < S.perk + up + S.hold) return f.high;
  const k = Math.min(1, (s - S.perk - up - S.hold) / S.droop);
  return f.high + (f.low - f.high) * k;
}
export const wellFor = f => SUN.perk + (f.high - f.low) / SUN.rise + SUN.hold; // a healed flower is well this long, then it droops
const headBall = f => ({ x: f.x + 0.5, y: f.low - 0.4, z: STEPS.z + 0.5 }); // (its wilted head; the drawn head hangs a little toward z +)
// owner 2026-12-05 ("aim at the thing you SEE"): a wilted sunflower is its whole drawing: the stem with its leaves from the ground up to
// the neck, and the drooping head (aimrule.js, with its slack). g = the ground's top. -> { t, off } or null
export function aimFlower(eye, dir, f, g, reach) {
  const x = f.x + 0.5, z = STEPS.z + 0.5;
  return bestAim(aimRod(eye, dir, { x, y: g + 1, z }, { x, y: f.low + 1.2, z }, SUN.stem, reach), aimBall(eye, dir, { x, y: f.low + 0.1, z: z + 0.55 }, SUN.r, reach), aimBall(eye, dir, headBall(f), 0.95, reach));
}

// The blocks (wayland.js waysLand). Registers world.things (seams, wilted doors), world.growheal, world.colourSpots; returns the places.
export function growHealLand(world, put, heightAt) {
  const things = world.things ??= new Map(), spots = world.colourSpots ??= [], places = [];
  const G = world.growheal = { seams: [], doors: [], shield: null, steps: null };
  const cell = (x, y, z, kind, group) => { put(x, y, z, PROP); things.set(at(world, x, y, z), { kind, group }); };
  // the geodes: 3 x 3 x 3 of stone (a round egg is drawn over it), hollow in the middle with the chest on the floor
  for (const q of GEODES) {
    const g = heightAt(q.x + 1.5, q.z + 1.5), cells = [];
    for (let x = q.x - 2; x <= q.x + 4; x++) for (let z = q.z - 2; z <= q.z + 4; z++) { put(x, g, z, B.GRASS); for (let y = g + 1; y <= g + 5; y++) put(x, y, z, 0); }
    for (let x = q.x; x < q.x + 3; x++) for (let z = q.z; z < q.z + 3; z++) for (let y = g + 1; y <= g + 3; y++) {
      if (x === q.x + 1 && z === q.z + 1 && y < g + 3) continue;
      cell(x, y, z, 'seam', q.id); cells.push([x, y, z]);
    }
    put(q.x + 1, g + 1, q.z + 1, B.CHEST);
    G.seams.push({ id: q.id, kind: 'geode', cells, x: q.x + 1.5, y: g + 2.5, z: q.z + 1.5, g });
    spots.push([q.x + 1.5, q.z + 1.5, 5]);
    places.push({ id: q.id, needs: 'grow', box: { x0: q.x - 3, x1: q.x + 5, y0: g - 1, y1: g + 5, z0: q.z - 3, z1: q.z + 5 } });
  }
  // the grotto: a rock lump 6 x 6 x 5, a room 4 x 4 inside, the door (1 wide, 2 tall) a seamed slab in the east wall, a clear way to it
  { const q = GROTTO, g = heightAt(q.x + 3, q.z + 3), cells = [];
    for (let x = q.x - 2; x <= q.x + 9; x++) for (let z = q.z - 1; z <= q.z + 6; z++) { put(x, g, z, B.GRASS); for (let y = g + 1; y <= g + 6; y++) put(x, y, z, 0); }
    for (let x = q.x; x < q.x + 6; x++) for (let z = q.z; z < q.z + 6; z++) for (let y = g + 1; y <= g + 5; y++) {
      const inside = x > q.x && x < q.x + 5 && z > q.z && z < q.z + 5 && y <= g + 3;
      put(x, y, z, inside ? 0 : B.STONE);
    }
    for (let y = g + 1; y <= g + 2; y++) { cell(q.x + 5, y, q.z + 2, 'seam', q.id); cells.push([q.x + 5, y, q.z + 2]); }
    put(q.x + 1, g + 1, q.z + 1, B.CHEST);
    G.seams.push({ id: q.id, kind: 'slab', cells, x: q.x + 5.5, y: g + 2, z: q.z + 2.5, g, face: [1, 0] });
    spots.push([q.x + 3, q.z + 3, 6]);
    places.push({ id: q.id, needs: 'grow', box: { x0: q.x - 1, x1: q.x + 9, y0: g - 1, y1: g + 6, z0: q.z - 1, z1: q.z + 6 } });
  }
  // the bud huts: plank walls, a roof of leaves, the bud door (1 wide, 2 tall) south, a chest inside
  for (const q of BUDS) {
    const g = heightAt(q.x + 2.5, q.z + 2.5), cells = [];
    for (let x = q.x - 1; x <= q.x + 5; x++) for (let z = q.z - 1; z <= q.z + 7; z++) { put(x, g, z, B.GRASS); for (let y = g + 1; y <= g + 5; y++) put(x, y, z, 0); }
    for (let x = q.x; x < q.x + 5; x++) for (let z = q.z; z < q.z + 5; z++) for (let y = g + 1; y <= g + 4; y++) {
      const wall = x === q.x || x === q.x + 4 || z === q.z || z === q.z + 4;
      put(x, y, z, y === g + 4 ? B.LEAVES : wall ? B.PLANKS : 0);
    }
    for (let y = g + 1; y <= g + 2; y++) { cell(q.x + 2, y, q.z + 4, 'wilted', q.id); cells.push([q.x + 2, y, q.z + 4]); }
    put(q.x + 2, g + 1, q.z + 1, B.CHEST);
    G.doors.push({ id: q.id, kind: 'bud', cells, x: q.x + 2.5, y: g + 1, z: q.z + 4.5, face: [0, 1], room: { x0: q.x + 1, x1: q.x + 3, z0: q.z + 1, z1: q.z + 3 }, g });
    spots.push([q.x + 2.5, q.z + 2.5, 5]);
    places.push({ id: q.id, needs: 'heal', box: { x0: q.x - 1, x1: q.x + 5, y0: g - 1, y1: g + 5, z0: q.z - 1, z1: q.z + 7 } });
  }
  // the hollow tree: a trunk of logs 5 x 5, 7 tall, a crown of leaves, hollow inside; the flower curtain door (1 wide, 2 tall) east
  { const q = TREE, g = heightAt(q.x + 2.5, q.z + 2.5), cells = [];
    for (let x = q.x - 1; x <= q.x + 8; x++) for (let z = q.z - 1; z <= q.z + 5; z++) { put(x, g, z, B.GRASS); for (let y = g + 1; y <= g + 9; y++) put(x, y, z, 0); }
    for (let x = q.x; x < q.x + 5; x++) for (let z = q.z; z < q.z + 5; z++) for (let y = g + 1; y <= g + 7; y++) {
      const wall = x === q.x || x === q.x + 4 || z === q.z || z === q.z + 4, corner = (x === q.x || x === q.x + 4) && (z === q.z || z === q.z + 4);
      put(x, y, z, y >= g + 6 ? B.LEAVES : corner && y > g + 4 ? 0 : wall || y === g + 5 ? B.LOG : 0);
    }
    for (let x = q.x - 1; x <= q.x + 5; x++) for (let z = q.z - 1; z <= q.z + 5; z++) if (Math.hypot(x - q.x - 2, z - q.z - 2) < 3.3) put(x, g + 7, z, B.LEAVES);
    for (let y = g + 1; y <= g + 2; y++) { cell(q.x + 4, y, q.z + 2, 'wilted', q.id); cells.push([q.x + 4, y, q.z + 2]); }
    put(q.x + 1, g + 1, q.z + 2, B.CHEST);
    G.doors.push({ id: q.id, kind: 'curtain', cells, x: q.x + 4.5, y: g + 1, z: q.z + 2.5, face: [1, 0], room: { x0: q.x + 1, x1: q.x + 3, z0: q.z + 1, z1: q.z + 3 }, g });
    spots.push([q.x + 2.5, q.z + 2.5, 6]);
    places.push({ id: q.id, needs: 'heal', box: { x0: q.x - 1, x1: q.x + 8, y0: g - 1, y1: g + 8, z0: q.z - 1, z1: q.z + 5 } });
  }
  // Root Shield: (the Geode Drop's ground cleared as it was) the back wall with the glass case on top, the walls, the ramp of each lane,
  // the seamed stones, the flower bed, the lookout (two steps up from the south)
  { const H = SHIELD, g = heightAt(86.5, 61), seam = [];
    for (let x = 76; x <= 98; x++) for (let z = 54; z <= 68; z++) { put(x, g, z, B.GRASS); for (let y = g + 1; y <= 40; y++) put(x, y, z, 0); }
    const xw = k => H.x0 + 4 * k, X1 = xw(H.lanes);
    for (let x = H.x0; x <= X1; x++) for (let y = g + 1; y <= g + 11; y++) put(x, y, H.back, B.STONE);        // the back wall (the holes are drawn)
    for (let z = H.back + 1; z < H.net + 1; z++) {
      const fh = Math.round(rampY(z + 0.5));
      for (let x = H.x0; x <= X1; x++) {
        const wall = (x - H.x0) % 4 === 0;
        for (let y = g + 1; y <= g + fh + (wall ? 2 : 0); y++) put(x, y, z, wall ? B.STONE_BRICKS : B.DIRT);
      }
    }
    for (let x = H.x0 + 1; x < X1; x++) for (let z = H.look; z < H.look + 3; z++) for (let y = g + 1; y <= g + H.up; y++) put(x, y, z, z === H.bed && y === g + H.up ? B.DIRT : B.STONE_BRICKS); // the lookout, its front row a flower bed
    for (let x = H.x0 + 4; x <= H.x0 + 8; x++) put(x, g + 1, H.look + 3, B.STONE_BRICKS);                   // (a step up to it from the south)
    const stones = [];
    for (let k = 0; k < H.lanes; k++) {
      const cells = [];
      for (let z = H.net - 1; z <= H.net; z++) for (let y = g + 1; y <= g + 2; y++) { cell(xw(k), y, z, 'seam', 'shield' + k); cells.push([xw(k), y, z]); }
      stones.push({ k, id: 'shield' + k, cells, x: xw(k) + 0.5, y: g + 2, z: H.net, g });
      seam.push(...cells);
    }
    const cg = g + 11, { cells, front } = caseCells(H.case, cg); // (on top of the back wall, its glass front over the gully: a climber gets up)
    for (const [x, y, z, id] of cells) put(x, y, z, id);
    G.shield = { ...H, g, caseG: cg, caseCells: cells, front, stones, room: { x0: H.x0 - 1, x1: X1 + 1, z0: H.back + 1, z1: H.look + 2 } };
    spots.push([86.5, 60, 14]);
    places.push({ id: H.id, needs: 'grow', box: { x0: H.x0 - 1, x1: X1 + 1, y0: g - 1, y1: g + 11, z0: H.back + 1, z1: H.look + 3 } });
  }
  // the Sunflower Steps: flat grass, the ice pillar with the chest on top (the flowers are drawn: nothing solid)
  { const S = STEPS, g = heightAt(S.flowers[0].x + 0.5, S.z + 0.5);
    const A = S.area;
    for (let x = A.x0; x <= A.x1; x++) for (let z = A.z0; z <= A.z1; z++) { put(x, g, z, B.GRASS); for (let y = g + 1; y <= 46; y++) put(x, y, z, 0); }
    const P = S.pillar;
    for (let x = P.x0; x <= P.x1; x++) for (let z = P.z0; z <= P.z1; z++) for (let y = g + 1; y <= P.top; y++) put(x, y, z, B.ICE);
    put((P.x0 + P.x1) >> 1, P.top + 1, (P.z0 + P.z1) >> 1, B.CHEST);
    G.steps = { ...S, g };
    spots.push([(A.x0 + A.x1 + 1) / 2, S.z + 0.5, 10]);
    places.push({ id: S.id, needs: 'heal', box: { x0: A.x0 + 1, x1: A.x1 - 1, y0: g - 1, y1: 46, z0: A.z0 + 1, z1: A.z1 - 1 } });
  }
  return places;
}

// The seat on a sunflower's head (a duck-typed `carry`, player.js): it carries you while the head rises or stands; the stick walks you
// about on it (walk off its edge and you step off), Jump hops off; when the flower droops you slide off.
export class FlowerSeat {
  constructor(run, f, p) { this.run = run; this.f = f; this.rider = p; this.off = [p.pos.x - (f.x + 0.5), p.pos.z - (STEPS.z + 0.5)]; this.wish = [0, 0]; this.spaceHeld = !!p.keys?.Space; }
  where() { return { x: this.f.x + 0.5 + this.off[0], y: this.run.headOf(this.f), z: STEPS.z + 0.5 + this.off[1] }; }
  steer(wx, wz, a) { this.wish = [wx * a, wz * a]; }
  wantsLeave(space) { const fresh = !!space && !this.spaceHeld; this.spaceHeld = !!space; return fresh; }
  leave(jump) {
    const p = this.rider;
    if (!p || p.carry !== this) return;
    p.carry = null; this.rider = null; this.run.seat = null;
    if (jump) p.vel.y = p.ride?.jump ?? 8.6;
    this.run.left = { f: this.f, t: this.run.t };
    this.run.events.push({ kind: jump ? 'hop' : 'off', id: this.f.k });
  }
  safe() { const S = this.run.w.growheal.steps; return { x: S.flowers[0].x - 2.5, y: S.g + 1, z: S.z + 0.5 }; } // (a save while riding: the foot of the first flower)
}

// The rules, one step after the player moved. set(x, y, z, id): a live block (LiveCells in the game: never solid inside you).
// -> events [{ kind: 'rooting' | 'split' | 'closed' | 'healed' | 'wilted' | 'heavy' | 'case' | 'rise' | 'droop' | 'board' | 'hop' | 'off'
//    | 'boulder' | 'roots' | 'withered' | 'healedShut' | 'stopped' | 'through' | 'bonk' | 'crumble' | 'shieldOff', ... }]
export class GrowHealRun {
  constructor(world, set) {
    this.w = world; this.set = set; this.t = 0; this.events = []; this.log = []; this.counts = {};
    const G = world.growheal;
    this.seams = (G?.seams ?? []).map(s => ({ s, split: false, root: null }));
    this.doors = (G?.doors ?? []).map(d => ({ d, open: false, until: -1 }));
    this.flowers = (G?.steps?.flowers ?? []).map((f, k) => ({ ...f, k, healed: null }));
    this.seat = null;
    this.shield = G?.shield ?? null;
    this.stones = (this.shield?.stones ?? []).map(q => ({ q, root: null }));
    this.reset();
  }
  // everything back as built (a new run on the same world: a reload of the live part, each bot try)
  reset() {
    for (const S of this.seams) { for (const [x, y, z] of S.s.cells) this.set(x, y, z, PROP); S.split = false; S.root = null; }
    for (const D of this.doors) { for (const [x, y, z] of D.d.cells) this.set(x, y, z, PROP); D.open = false; D.until = -1; }
    for (const f of this.flowers) f.healed = null;
    if (this.seat?.rider) this.seat.rider.carry = null;
    this.seat = null; this.left = null;
    this.boulders = []; this.shieldN = 0; this.nextAt = null; this.stopped = 0; this.won = false; this.caseOpen = false; this.inShield = false;
    this.laneA = []; this.restUntil = -1;
    for (const S of this.stones) S.root = null;
    if (this.shield) for (const [x, y, z] of this.shield.front) this.set(x, y, z, B.GLASS);
  }
  // Root Shield: a stone's state now: 'ready' (its seam green), 'rooting' (roots creeping in), 'net' (split, the roots across the lane:
  // `wither` 0..1 in their last part), 'rest' (healed shut, the seam dim) -> { st, k }
  stoneState(S, t = this.t) {
    if (S.root == null) return { st: 'ready', k: 0 };
    const s = t - S.root, H = SHIELD;
    if (s < GROW.root) return { st: 'rooting', k: s / GROW.root };
    if (s < GROW.root + H.last) return { st: 'net', k: (s - GROW.root) / H.last };
    if (s < GROW.root + H.last + H.rest) return { st: 'rest', k: (s - GROW.root - H.last) / H.rest };
    return { st: 'ready', k: 0 };
  }
  netUp(lane, t = this.t) { const S = this.stones[lane]; return !!S && this.stoneState(S, t).st === 'net'; }
  // the Sunflower Steps: does the next wilted head glow (a heal now gets you across)? f = the wilted one, you ride the one before it
  healGlow(f) {
    const S = this.seat;
    if (!S || f.healed != null || S.f.k !== f.k - 1) return false;
    const st = this.flowerState(S.f);
    if (st !== 'perk' && st !== 'rising') return false;
    return glowsAt(this.headOf(S.f) - f.low, S.rider?.ride?.kind === 'sky');
  }
  headOf(f) { return headAt(f, f.healed == null ? null : this.t - f.healed); }
  flowerState(f) {
    if (f.healed == null) return 'wilted';
    const s = this.t - f.healed, up = (f.high - f.low) / SUN.rise;
    return s < SUN.perk ? 'perk' : s < SUN.perk + up ? 'rising' : s < wellFor(f) ? 'top' : 'droop';
  }
  // what the big button would act on now: the nearest thing an ability of yours works on (sunflowers are balls, Root Shield's stones aimed at from further, the rest
  // cells: things.js). -> { kind, word, target } or null
  aimed(p, abilities) { return this.aimedRay(p.eyePos, p.forward, abilities); }
  // the same along any ray (a tap on the screen: from the camera, `reach` a bit longer as the camera may be behind you)
  aimedRay(eye, dir, abilities, reach = GROW.reach) {
    const can = a => (abilities || []).includes(a);
    const hit = aimAt(this.w, eye, dir, reach);
    if (can('heal') && this.flowers.length) { // (the sunflowers: any part of one, from SUN.reach, with the aim rule's slack; nothing solid in the way)
      const far = reach - GROW.reach + (this.seat ? GROW.reach : SUN.reach), wh = aimAt(this.w, eye, dir, far + 4), wall = wh ? wh.t : Infinity, g = this.w.growheal?.steps?.g ?? 0;
      let best = null;
      for (const f of this.flowers) {
        if (f.healed != null) continue;
        const c = headBall(f);
        if (Math.hypot(c.x - eye.x, c.y - eye.y, c.z - eye.z) - 0.95 > far) continue; // (its head within reach)
        const h = aimFlower(eye, dir, f, g, far + 4);
        if (h && h.t <= wall + (h.off ? 0.5 : 0) && (!best || bestAim(h, best) === h)) best = { kind: 'sunflower', word: 'Heal!', target: f, t: h.t, off: h.off };
      }
      if (best) return best;
    }
    if (this.stones.length && can('grow')) { // (Root Shield's stones are big: aimed at from further away, your stand)
      const far = aimAt(this.w, eye, dir, reach + SHIELD.reach - GROW.reach), ft = far && thingAt(this.w, far.x, far.y, far.z), S = ft && this.stoneOf(ft);
      if (S) return this.stoneState(S).st === 'ready' ? { kind: 'stone', word: 'Grow!', target: S, cell: far, t: far.t, off: 0 } : null;
    }
    const th = hit && thingAt(this.w, hit.x, hit.y, hit.z);
    if (th?.run) return null; // (a seam of another place's run: Root Run's, rootrun.js)
    if (th?.kind === 'seam' && this.stoneOf(th)) return null;
    if (th?.kind === 'seam' && can('grow')) return { kind: 'seam', word: 'Grow!', target: th, cell: hit, t: hit.t, off: 0 };
    if (th?.kind === 'wilted' && can('heal')) return { kind: 'wilted', word: 'Heal!', target: th, cell: hit, t: hit.t, off: 0 };
    return null;
  }
  stoneOf(th) { return th?.kind === 'seam' ? this.stones.find(S => S.q.id === th.group) ?? null : null; }
  // the big button (abilities = the creature you are's). -> true when it did something
  use(p, abilities) { return this.act(this.aimed(p, abilities)); }
  useRay(eye, dir, abilities, reach) { return this.act(this.aimedRay(eye, dir, abilities, reach)); }
  act(a) {
    if (!a) return false;
    if (a.kind === 'stone') {
      const S = a.target;
      if (this.stoneState(S).st !== 'ready') return false;
      S.root = this.t; this.events.push({ kind: 'rooting', what: 'stone', id: S.q.id, lane: S.q.k, x: S.q.x, y: S.q.y, z: S.q.z }); return true;
    }
    if (a.kind === 'sunflower') { a.target.healed = this.t; this.events.push({ kind: 'healed', what: 'sunflower', id: a.target.k }); return true; }
    if (a.kind === 'seam') {
      const S = this.seams.find(q => q.s.id === a.target.group);
      if (!S || S.split || S.root != null) return false;
      S.root = this.t; this.events.push({ kind: 'rooting', what: S.s.kind, id: S.s.id, x: a.cell.x, y: a.cell.y, z: a.cell.z }); return true;
    }
    if (a.kind === 'wilted') { const D = this.doors.find(q => q.d.id === a.target.group); if (!D || D.open) return false; this.openDoor(D); return true; }
    return false;
  }
  // a tap on a cell (touch) by someone who cannot: the why line (wobblelive.js says it once)
  // (a creature that can: it acts on the tapped cell)
  tapped(cell, abilities) {
    const th = thingAt(this.w, cell.x, cell.y, cell.z);
    if (th?.run || (th?.kind !== 'seam' && th?.kind !== 'wilted')) return false; // (Root Run's seams are its own: rootrun.js)
    if (!(abilities || []).includes(th.kind === 'seam' ? 'grow' : 'heal')) { this.events.push({ kind: 'heavy', what: th.kind }); return true; }
    const S = this.stoneOf(th);
    this.act(S ? { kind: 'stone', target: S, cell } : { kind: th.kind, target: th, cell });
    return true;
  }
  openDoor(D) {
    D.open = true; D.until = this.t + HEAL.bloom;
    for (const [x, y, z] of D.d.cells) this.set(x, y, z, B.AIR);
    this.events.push({ kind: 'healed', what: D.d.kind, id: D.d.id, x: D.d.x, y: D.d.y, z: D.d.z });
  }
  step(p, dt) {
    this.t += dt;
    const ev = this.events; this.events = [];
    const pos = p.pos, t = this.t;
    // seams: the roots split the stone; it closes again when you are far away (never round you)
    for (const S of this.seams) {
      if (S.root != null && t - S.root >= GROW.root) { S.root = null; S.split = true; for (const [x, y, z] of S.s.cells) this.set(x, y, z, B.AIR); ev.push({ kind: 'split', what: S.s.kind, id: S.s.id, x: S.s.x, y: S.s.y, z: S.s.z }); }
      if (S.split && Math.hypot(pos.x - S.s.x, pos.z - S.s.z) > GROW.away) { S.split = false; for (const [x, y, z] of S.s.cells) this.set(x, y, z, PROP); ev.push({ kind: 'closed', id: S.s.id }); }
    }
    // bud doors: well for a while, never shut on you (while you are in the room or in the doorway)
    for (const D of this.doors) {
      if (!D.open || t < D.until) continue;
      const r = D.d.room, inside = pos.x >= r.x0 - 0.3 && pos.x < r.x1 + 1.3 && pos.z >= r.z0 - 0.3 && pos.z < r.z1 + 1.3 && pos.y < D.d.g + 3;
      const inDoor = D.d.cells.some(([x, y, z]) => p.overlapsBlock?.(x, y, z));
      if (inside || inDoor) continue;
      D.open = false; for (const [x, y, z] of D.d.cells) this.set(x, y, z, PROP); ev.push({ kind: 'wilted', what: D.d.kind, id: D.d.id });
    }
    this.stepShield(p, dt, ev);
    this.stepSteps(p, dt, ev);
    for (const e of ev) this.counts[e.kind] = (this.counts[e.kind] ?? 0) + 1;
    this.log.push(...ev); if (this.log.length > 96) this.log.splice(0, this.log.length - 96);
    return ev;
  }
  // Root Shield: boulders come while you are in the gully; the roots of a stone hold the ones that roll into them
  stepShield(p, dt, ev) {
    const H = this.shield;
    if (!H) return;
    const pos = p.pos, t = this.t, r = H.room, here = pos.x >= r.x0 && pos.x < r.x1 + 1 && pos.z >= r.z0 && pos.z < r.z1 + 1 && pos.y < H.g + 12;
    if (!here) {
      if (this.inShield) {
        this.inShield = false; this.boulders = []; this.nextAt = null; this.stopped = 0; this.laneA = []; this.restUntil = -1;
        for (const S of this.stones) S.root = null;
        if (this.caseOpen) { this.caseOpen = false; for (const [x, y, z] of H.front) this.set(x, y, z, B.GLASS); }
        ev.push({ kind: 'shieldOff' });
      }
      return;
    }
    if (!this.inShield) { this.inShield = true; this.nextAt = t + H.first; }
    // the stones: roots across, withered, healed shut, ready again
    for (const S of this.stones) {
      const st = this.stoneState(S).st;
      if (st !== S.st) { if (st === 'net') ev.push({ kind: 'roots', lane: S.q.k }); if (st === 'rest') ev.push({ kind: 'withered', lane: S.q.k }); if (st === 'ready' && S.st === 'rest') ev.push({ kind: 'healedShut', lane: S.q.k }); S.st = st; }
    }
    // a new boulder (never one no player could stop: not too soon after another in its lane, nor too close to any other)
    if (t >= this.nextAt && t >= this.restUntil) {
      const b = this.pickBoulder(t);
      if (b) {
        if (this.restUntil > 0) { this.restUntil = -1; this.stopped = 0; } // (after a win: a new round, just for fun)
        this.boulders.push(b); this.laneA[b.lane] = b.A;
        this.nextAt = t + H.gaps[Math.min(this.stopped, H.gaps.length - 1)];
        ev.push({ kind: 'boulder', lane: b.lane, size: b.size });
      } else this.nextAt = t + 0.25;
    }
    // each boulder: rolls down; meets the net row (held by the roots, or through); bonks you if it rolls into you
    let through = false;
    for (const b of this.boulders) {
      if (b.gone) continue;
      const c = boulderAt(b, t, H.g);
      if (b.stopped == null && !b.through && c.z >= stopZ(b)) {
        if (this.netUp(b.lane, b.A)) {
          b.stopped = t; this.stopped++;
          ev.push({ kind: 'stopped', lane: b.lane, n: this.stopped, x: c.x, y: c.y, z: stopZ(b) });
          if (this.stopped >= H.need && !(this.restUntil > t)) {
            if (!this.caseOpen) { this.caseOpen = true; for (const [x, y, z] of H.front) this.set(x, y, z, B.AIR); }
            ev.push({ kind: 'case', where: 'shield', fun: this.won }); this.won = true;
            this.restUntil = t + H.won; this.nextAt = t + H.won;
          }
        } else { b.through = true; through = true; ev.push({ kind: 'through', lane: b.lane, x: c.x, y: c.y, z: c.z }); }
      }
      if (b.stopped == null) {
        const P = c;
        if (Math.hypot(pos.x - P.x, pos.z - P.z) < b.r + 0.45 && pos.y < P.y + b.r && pos.y + 1.6 > P.y - b.r) {
          b.gone = true; through = true;
          ev.push({ kind: 'bonk', x: P.x, y: P.y, z: P.z });
          pos.set(H.stand[0], H.g + H.up + 1, H.stand[1]); p.vel?.set?.(0, 0, 0); p.yaw = 0; // (a soft bonk: back on your stand, facing the gully)
          ev.push({ kind: 'puffed' });
        }
      }
      if (b.through && c.z >= endZ(b) - 1e-6) { // (it bumps into the lookout's foot: it crumbles, the lookout shakes you)
        b.gone = true; ev.push({ kind: 'crumble', x: c.x, y: c.y, z: c.z });
        if (p.onGround && pos.z >= H.look && pos.y >= H.g + H.up + 0.9) { p.vel.y = 4; ev.push({ kind: 'bump' }); }
      }
    }
    if (through) { // one got through: the flowers are gone, the other boulders crumble, a short breath, again
      this.stopped = 0;
      for (const b of this.boulders) if (!b.gone && !b.through && b.stopped == null) { b.gone = true; const c = boulderAt(b, t, H.g); ev.push({ kind: 'crumble', x: c.x, y: c.y, z: c.z }); }
      this.nextAt = Math.max(this.nextAt, t + H.again); this.laneA = [];
    }
    this.boulders = this.boulders.filter(b => !(b.gone || (b.stopped != null && t - b.stopped > 1.2)));
  }
  pickBoulder(t) {
    const H = this.shield, n = this.shieldN, order = PERM3[hash(n, 7) % 6], s0 = hash(n, 11) % 3;
    const live = this.boulders.filter(b => !b.gone && b.stopped == null && !b.through);
    for (let j = 0; j < 9; j++) {
      const lane = order[j % 3], size = (s0 + Math.floor(j / 3)) % 3, z = H.sizes[size];
      const b = { lane, size, r: z.r, v: z.v, t0: t, n };
      b.A = arrival(b);
      if (this.laneA[lane] != null && b.A - this.laneA[lane] < H.sameLane) continue;
      if (live.some(o => Math.abs(o.A - b.A) < H.apart)) continue;
      this.shieldN++;
      return b;
    }
    return null;
  }
  // the Sunflower Steps: heads rise and droop; standing on a rising or standing head boards it
  stepSteps(p, dt, ev) {
    if (!this.flowers.length) return;
    const pos = p.pos, cz = STEPS.z + 0.5;
    for (const f of this.flowers) {
      if (f.healed == null) continue;
      const st = this.flowerState(f);
      if (st !== f.st) { f.st = st; if (st === 'rising') ev.push({ kind: 'rise', id: f.k }); if (st === 'droop') ev.push({ kind: 'droop', id: f.k }); }
      if (st === 'droop' && this.seat?.f === f) this.seat.leave(false);
      if (this.t - f.healed > wellFor(f) + SUN.droop) { f.healed = null; f.st = 'wilted'; ev.push({ kind: 'wilted', what: 'sunflower', id: f.k }); }
    }
    if (this.seat) { // walking about on the head; off its edge = off
      const S = this.seat, [wx, wz] = S.wish, nx = S.off[0] + wx * SUN.walk * dt, nz = S.off[1] + wz * SUN.walk * dt;
      if (Math.hypot(nx, nz) > SUN.r) { const w = S.where(); S.leave(false); pos.set(w.x + wx * 0.15, w.y + 0.01, w.z + wz * 0.15); p.vel.set(0, 0, 0); }
      else S.off = [nx, nz];
      return;
    }
    if (p.carry || p.vel.y > 1.5) return;
    for (const f of this.flowers) {
      const st = this.flowerState(f);
      if (this.left?.f === f && this.t - this.left.t < 0.4) continue; // (not straight back onto the one you hopped off)
      if (st !== 'rising' && st !== 'top' && st !== 'perk') continue;
      const h = this.headOf(f);
      if (Math.hypot(pos.x - (f.x + 0.5), pos.z - cz) > SUN.r || pos.y < h - 0.35 || pos.y > h + 0.3) continue;
      this.seat = new FlowerSeat(this, f, p);
      p.carry = this.seat; p.vel.set(0, 0, 0); p.climbing = false; p.pos.y = h;
      ev.push({ kind: 'board', id: f.k });
      break;
    }
  }
  info() {
    return {
      seams: Object.fromEntries(this.seams.map(S => [S.s.id, S.split ? 'split' : S.root != null ? 'rooting' : 'shut'])),
      doors: Object.fromEntries(this.doors.map(D => [D.d.id, D.open])),
      shield: this.shield ? { here: this.inShield, boulders: this.boulders.filter(b => !b.gone && b.stopped == null && !b.through).length, stopped: this.stopped, open: this.caseOpen, won: this.won, stones: this.stones.map(S => this.stoneState(S).st) } : null,
      flowers: this.flowers.map(f => ({ st: this.flowerState(f), y: +this.headOf(f).toFixed(2) })), riding: this.seat ? this.seat.f.k : null,
    };
  }
}
