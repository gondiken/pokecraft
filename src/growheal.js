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
//     The Geode Drop (Grow): geodes tumble out of three holes high in an ice cliff and bounce down its pegs (left or right at each, like a
//       ball on pegs) into the gutter at its foot. Split five in a row before they land: each one's gem flies into the glass case's
//       sockets; one that lands empties them. They come faster with every gem. Skill: aim at a moving target, in time (roots take a moment).
//     The Sunflower Steps (Heal): three giant wilted sunflowers, each one's drooping head higher than the last, and a chest on an ice pillar
//       beside the last. Heal the first and ride its head up; heal the next one on the way (its head is out of reach from the top), and hop
//       across. Heal it too early and it stays above you; too late and yours wilts before it gets to you. Heal it when you are level with it
//       and you rise side by side. Skill: timing while you ride.
import { B } from './blocks.js';
import { aimAt, thingAt } from './things.js';
import { caseCells } from './earthworks.js';

export const PROP = B.HOUSE_PROP; // (solid, never drawn: a model shows a geode, a slab, a bud)
export const GROW = { root: 0.4, away: 16, reach: 6 };     // roots take `root` s to split; a split stone closes again when you are `away` away
export const HEAL = { bloom: 12, reach: 6 };               // a healed door stays open `bloom` s (never shut on you)
// The Sunflower Steps' flowers: rise `rise` blocks a second (after `perk` s), stay up `hold` s at the top, droop in `droop` s
export const SUN = { rise: 3, perk: 0.3, hold: 2.0, droop: 0.6, r: 1.3, walk: 4, petals: 8 };
// The Geode Drop's geodes: gravity, the hop off each peg, the hit size, the gems needed, the time between geodes by gems held
export const DROP_RULES = { g: 20, hop: 2.5, r: 0.45, hit: 0.65, need: 5, every: [2.6, 2.3, 2.0, 1.7, 1.5], first: 1.2 };

// The places (x, z: their corner; y from the ground there)
export const GEODES = [{ id: 'geode1', x: 106, z: 36 }, { id: 'geode2', x: 206, z: 62 }]; // 3 x 3 x 3 stone eggs, the chest inside
export const GROTTO = { id: 'grotto', x: 20, z: 3 };                                     // a rock lump 6 x 6, the slab door in its east wall
export const BUDS = [{ id: 'bud1', x: 151, z: 117 }, { id: 'bud2', x: 198, z: 12 }];      // plank cottages 5 x 5, a bud door south
export const TREE = { id: 'hollowtree', x: 138, z: 125 };                                 // a hollow tree trunk 5 x 5, a flower curtain door east
// the Geode Drop: an ice cliff x0..x1 (its front face at z, the cliff behind it), up to `top`; holes at `spouts` (x) in its top; pegs in
// rows 2 apart, the lowest `low` over the ground, `rows` rows; the gutter along its foot (z); the case east of it
export const DROP = { id: 'geodedrop', x0: 78, x1: 92, z: 58, top: 37, spouts: [81, 85, 89], spoutY: 36.5, low: 3, rows: 6, case: { x: 96, z: 63 } };
// the Sunflower Steps: the flowers' middles (x, z), their wilted heads' heights (`low`: where you stand on it), how high they rise (`high`);
// the ice pillar with the chest beside the last
export const STEPS = { id: 'sunsteps', z: 52, flowers: [{ x: 44, low: 11, high: 25 }, { x: 48, low: 20, high: 34 }, { x: 52, low: 29, high: 43 }], pillar: { x0: 55, x1: 57, z0: 51, z1: 53, top: 41 }, area: { x0: 38, x1: 60, z0: 46, z1: 58 } };
// The flat ground under the places (wayland.js areaFlat)
export const FLATS5 = [
  ...GEODES.map(q => ({ x0: q.x - 3, x1: q.x + 5, z0: q.z - 3, z1: q.z + 5 })),
  { x0: GROTTO.x - 3, x1: GROTTO.x + 9, z0: GROTTO.z - 2, z1: GROTTO.z + 7 },
  ...BUDS.map(q => ({ x0: q.x - 2, x1: q.x + 6, z0: q.z - 2, z1: q.z + 8 })),
  { x0: TREE.x - 2, x1: TREE.x + 9, z0: TREE.z - 2, z1: TREE.z + 6 },
  { x0: DROP.x0 - 3, x1: DROP.case.x + 3, z0: DROP.z - 4, z1: DROP.z + 12 },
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

/* ---- the Geode Drop: a geode's way down, as a closed form of its own clock ---- */
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
// geode n (the same on every device): its hole, its left / right at each peg row. g = the ground's height there (the top block's y)
export function geodePlan(n, g, D = DROP) {
  const c = D.spouts[1], sx = D.spouts[PERMS[hash(Math.floor(n / 3), 99) % 6][n % 3]], xs = [sx]; // (the three holes take turns, in a shuffled order)
  for (let r = 0; r < D.rows; r++) {
    const x = xs[r], lo = c - 6 + ((r + 1) % 2), hi = c + 6 - ((r + 1) % 2); // (the next row's pegs: even rows c +- 6 by 2, odd c +- 5 by 2)
    let d = hash(n, r) % 2 ? 1 : -1;
    if (r === D.rows - 1) { if (x + d < D.x0 + 1 || x + d > D.x1 - 1) d = -d; } else if (x + d < lo || x + d > hi) d = -d;
    xs.push(x + d);
  }
  const R = DROP_RULES, top = y => y + R.r, peg = r => g + D.low + 2 * (D.rows - 1 - r); // row r's peg top (row 0 highest)
  const fall = Math.sqrt(2 * (D.spoutY - top(peg(0))) / R.g);
  const hop = dy => (R.hop + Math.sqrt(R.hop * R.hop + 2 * R.g * dy)) / R.g; // the time of a hop that ends dy lower
  const legs = [{ t0: 0, t: fall, x0: sx, x1: sx, y0: D.spoutY, vy: 0 }];
  let t = fall;
  for (let r = 0; r < D.rows; r++) {
    const y0 = top(peg(r)), y1 = r < D.rows - 1 ? top(peg(r + 1)) : g + R.r, dt = hop(y0 - y1);
    legs.push({ t0: t, t: dt, x0: xs[r], x1: xs[r + 1], y0, vy: R.hop }); t += dt;
  }
  return { n, xs, legs, time: t, land: xs[D.rows] };
}
// where geode `plan` is s seconds after it left its hole: { x, y, z } (its middle), or null once it has landed
export function geodeAt(plan, s, D = DROP) {
  if (s < 0 || s > plan.time) return null;
  const L = plan.legs.find(l => s <= l.t0 + l.t) ?? plan.legs[plan.legs.length - 1], u = s - L.t0;
  return { x: L.x0 + 0.5 + (L.x1 - L.x0) * (u / L.t), y: L.y0 + L.vy * u - DROP_RULES.g * u * u / 2, z: D.z + 0.6 };
}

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
const headBall = f => ({ x: f.x + 0.5, y: f.low - 0.4, z: STEPS.z + 0.5 }); // (what you aim at: its wilted head)

// The blocks (wayland.js waysLand). Registers world.things (seams, wilted doors), world.growheal, world.colourSpots; returns the places.
export function growHealLand(world, put, heightAt) {
  const things = world.things ??= new Map(), spots = world.colourSpots ??= [], places = [];
  const G = world.growheal = { seams: [], doors: [], drop: null, steps: null };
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
  // the Geode Drop: an ice cliff 3 thick (nobody grips it; its holes are far over the wings' cloud ceiling), the gutter along its foot,
  // the case east of the gutter's end
  { const D = DROP, g = heightAt((D.x0 + D.x1) / 2, D.z + 4);
    for (let x = D.x0 - 2; x <= D.case.x + 2; x++) for (let z = D.z - 4; z <= D.z + 10; z++) { put(x, g, z, B.GRASS); for (let y = g + 1; y <= 40; y++) put(x, y, z, 0); }
    for (let x = D.x0; x <= D.x1; x++) for (let z = D.z - 3; z < D.z; z++) for (let y = g + 1; y <= D.top; y++) put(x, y, z, B.ICE);
    for (const sx of D.spouts) for (let y = D.top - 1; y <= D.top; y++) put(sx, y, D.z - 1, 0); // (the holes the geodes come out of)
    for (let x = D.x0; x <= D.x1; x++) { put(x, g, D.z, 0); put(x, g - 1, D.z, B.STONE); } // the gutter: one deep
    const cg = heightAt(D.case.x + 0.5, D.case.z + 0.5), { cells, front } = caseCells(D.case, cg);
    for (const [x, y, z, id] of cells) put(x, y, z, id);
    G.drop = { ...D, g, caseG: cg, caseCells: cells, front, room: { x0: D.x0 - 2, x1: D.case.x + 2, z0: D.z, z1: D.z + 10 } };
    spots.push([(D.x0 + D.case.x) / 2, D.z + 3, 14]);
    places.push({ id: D.id, needs: 'grow', box: { x0: D.x0 - 2, x1: D.case.x + 2, y0: g - 1, y1: g + 8, z0: D.z, z1: D.z + 10 } });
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
// -> events [{ kind: 'rooting' | 'split' | 'closed' | 'healed' | 'wilted' | 'heavy' | 'gem' | 'landed' | 'case' | 'rise' | 'droop' | 'board' | 'hop' | 'off', ... }]
export class GrowHealRun {
  constructor(world, set) {
    this.w = world; this.set = set; this.t = 0; this.events = []; this.log = []; this.counts = {};
    const G = world.growheal;
    this.seams = (G?.seams ?? []).map(s => ({ s, split: false, root: null }));
    this.doors = (G?.doors ?? []).map(d => ({ d, open: false, until: -1 }));
    this.flowers = (G?.steps?.flowers ?? []).map((f, k) => ({ ...f, k, healed: null }));
    this.seat = null;
    this.drop = G?.drop ?? null;
    this.reset();
  }
  // everything back as built (a new run on the same world: a reload of the live part, each bot try)
  reset() {
    for (const S of this.seams) { for (const [x, y, z] of S.s.cells) this.set(x, y, z, PROP); S.split = false; S.root = null; }
    for (const D of this.doors) { for (const [x, y, z] of D.d.cells) this.set(x, y, z, PROP); D.open = false; D.until = -1; }
    for (const f of this.flowers) f.healed = null;
    if (this.seat?.rider) this.seat.rider.carry = null;
    this.seat = null; this.left = null;
    this.geodes = []; this.nextN = 0; this.nextAt = null; this.gems = 0; this.won = false; this.caseOpen = false; this.inDrop = false;
    if (this.drop) for (const [x, y, z] of this.drop.front) this.set(x, y, z, B.GLASS);
  }
  headOf(f) { return headAt(f, f.healed == null ? null : this.t - f.healed); }
  flowerState(f) {
    if (f.healed == null) return 'wilted';
    const s = this.t - f.healed, up = (f.high - f.low) / SUN.rise;
    return s < SUN.perk ? 'perk' : s < SUN.perk + up ? 'rising' : s < wellFor(f) ? 'top' : 'droop';
  }
  // what the big button would act on now: the nearest thing an ability of yours works on (geodes and sunflowers are balls, the rest
  // cells: things.js). -> { kind, word, target } or null
  aimed(p, abilities) { return this.aimedRay(p.eyePos, p.forward, abilities); }
  // the same along any ray (a tap on the screen: from the camera, `reach` a bit longer as the camera may be behind you)
  aimedRay(eye, dir, abilities, reach = GROW.reach) {
    const can = a => (abilities || []).includes(a);
    const hit = aimAt(this.w, eye, dir, reach), wall = hit ? hit.t : Infinity;
    let best = null, bt = Math.min(wall, reach);
    if (can('grow')) for (const q of this.geodes) {
      if (q.root != null || q.split) continue;
      const c = geodeAt(q.plan, this.t - q.t0); if (!c) continue;
      const t = rayBall(eye, dir, c, DROP_RULES.hit);
      if (t <= bt) { bt = t; best = { kind: 'geode', word: 'Grow!', target: q }; }
    }
    if (can('heal')) for (const f of this.flowers) {
      if (f.healed != null) continue;
      const t = rayBall(eye, dir, headBall(f), 0.95);
      if (t <= bt) { bt = t; best = { kind: 'sunflower', word: 'Heal!', target: f }; }
    }
    if (best) return best;
    const th = hit && thingAt(this.w, hit.x, hit.y, hit.z);
    if (th?.kind === 'seam' && can('grow')) return { kind: 'seam', word: 'Grow!', target: th, cell: hit };
    if (th?.kind === 'wilted' && can('heal')) return { kind: 'wilted', word: 'Heal!', target: th, cell: hit };
    return null;
  }
  // the big button (abilities = the creature you are's). -> true when it did something
  use(p, abilities) { return this.act(this.aimed(p, abilities)); }
  useRay(eye, dir, abilities, reach) { return this.act(this.aimedRay(eye, dir, abilities, reach)); }
  act(a) {
    if (!a) return false;
    if (a.kind === 'geode') { a.target.root = this.t; this.events.push({ kind: 'rooting', what: 'geode', ...geodeAt(a.target.plan, this.t - a.target.t0) }); return true; }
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
    if (th?.kind !== 'seam' && th?.kind !== 'wilted') return false;
    if (!(abilities || []).includes(th.kind === 'seam' ? 'grow' : 'heal')) { this.events.push({ kind: 'heavy', what: th.kind }); return true; }
    this.act({ kind: th.kind, target: th, cell });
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
    this.stepDrop(p, dt, ev);
    this.stepSteps(p, dt, ev);
    for (const e of ev) this.counts[e.kind] = (this.counts[e.kind] ?? 0) + 1;
    this.log.push(...ev); if (this.log.length > 96) this.log.splice(0, this.log.length - 96);
    return ev;
  }
  // the Geode Drop: geodes come while you are in front of it, faster with every gem; split five in a row
  stepDrop(p, dt, ev) {
    const D = this.drop;
    if (!D) return;
    const pos = p.pos, t = this.t, r = D.room, here = pos.x >= r.x0 && pos.x < r.x1 + 1 && pos.z >= r.z0 && pos.z < r.z1 + 1 && pos.y < D.top;
    if (!here) {
      if (this.inDrop) { this.inDrop = false; this.geodes = []; this.nextAt = null; this.gems = 0; if (this.caseOpen) { this.caseOpen = false; for (const [x, y, z] of D.front) this.set(x, y, z, B.GLASS); } ev.push({ kind: 'dropOff' }); }
      return;
    }
    if (!this.inDrop) { this.inDrop = true; this.nextAt = t + DROP_RULES.first; }
    if (t >= this.nextAt) {
      const plan = geodePlan(this.nextN++, D.g);
      this.geodes.push({ plan, t0: t, root: null, split: false });
      this.nextAt = t + DROP_RULES.every[Math.min(this.gems, DROP_RULES.every.length - 1)];
      ev.push({ kind: 'geodeOut', n: plan.n, x: plan.xs[0] });
    }
    for (const q of this.geodes) {
      if (q.split) continue;
      const s = t - q.t0;
      if (q.root != null && t - q.root >= GROW.root && s <= q.plan.time) {
        q.split = true; q.splitT = t;
        const c = geodeAt(q.plan, s);
        this.gems++;
        ev.push({ kind: 'split', what: 'geode', gem: this.gems, ...c });
        if (this.gems >= DROP_RULES.need) {
          if (!this.caseOpen) { this.caseOpen = true; for (const [x, y, z] of D.front) this.set(x, y, z, B.AIR); }
          ev.push({ kind: 'case', where: 'drop', fun: this.won }); this.won = true; this.gems = 0;
        }
      } else if (s > q.plan.time) {
        q.split = true; q.landed = true;
        const lost = this.gems;
        this.gems = 0;
        ev.push({ kind: 'landed', x: q.plan.land + 0.5, y: D.g + DROP_RULES.r, z: D.z + 0.6, lost });
      }
    }
    this.geodes = this.geodes.filter(q => !q.split || t - q.t0 < q.plan.time + 1.5); // (split halves and landed ones are drawn a moment longer)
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
      drop: this.drop ? { here: this.inDrop, geodes: this.geodes.filter(q => !q.split).length, gems: this.gems, open: this.caseOpen, won: this.won } : null,
      flowers: this.flowers.map(f => ({ st: this.flowerState(f), y: +this.headOf(f).toFixed(2) })), riding: this.seat ? this.seat.f.k : null,
    };
  }
}
