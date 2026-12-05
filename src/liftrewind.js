// Chapter 3 step D, pair 4 of the night 2026-11-29/30 (plans/chapter3-abilities-build.md section 9; ?preview only, Wobbleland): LIFT and
// REWIND. Pure, Node-runnable (wayland.js builds it into the land, its Trials steps LiftRewindRun; tests/waysbots.mjs plays it with the
// real Player). Nothing is saved but the opened chests (the game's own, +3 Capture Cubes).
//
//   Lift (Mind, Alien): ONE rule for every FLOAT STONE (a round lilac stone with a purple swirl, the one thing Lift moves). Look at one and
//     press the big button ("Lift!"): it floats up, glowing purple, and moves to where you point on the wall in front of you (like a
//     cursor: it keeps its distance, FLOAT.speed blocks a second at most, so it lags behind a quick look). Press again ("Drop!") and it
//     drops straight down. Look away (more than FLOAT.lose from it) or go too far and it drops too. It can't go through anything: if it
//     touches anything at all (a wall, glass, a bar) it is knocked out of the air and floats back home ("Bonk!"). It is never solid (you
//     can't stand on it, so nobody builds a staircase or rides it), and once you are FLOAT.home away a stone that is not at home floats
//     back (the world heals). A stone set down in a stone BOWL (a cradle) weighs it down: its glass case opens (it shuts again when the
//     stone is lifted out).
//     Natural spots: two glass PENS (the stone inside, open on top; the bowl on a post beside, the case beside it) and the ICE SHELF (the
//     stone on top of a tall ice pillar; the bowl at its foot).
//   Rewind (Time): ONE rule for every CLOCKWORK thing (a brass clock dial on it: a clock door, a clock plank). A clockwork thing HAPPENS
//     (a door slams, a plank falls) the moment you get there: it is already too late. Every clockwork thing's hand runs round once in
//     REWIND.back (3) seconds and it happens when the hand reaches the top. Look at one that has just happened and press the big button
//     ("Rewind!"): its last 3 seconds are turned back (the hand spins back a full turn, the thing flies back up) and it is as it was,
//     until its hand comes round to the top again: then it happens again (and can be turned back again). A thing that happened more
//     than 3 seconds ago is too late (its dial fades away) until you go away and come back (the world heals). A door never slams on you.
//     Sprinting never beats it: it happens before anyone can get there.
//     Natural spots: two CLOCK HUTS (the door slams as you come near) and the CLOCK PLANK off the Cloud Stairs' top (it falls as you step
//     up to it).
//   The deeper places:
//     The Glass Maze (Lift): a tall maze standing on its edge between two panes of glass. Lift the float stone in its start cup and steer it
//       through the maze to the gold cup at the top; touch a wall and it bonks back to the start. Two wooden shutters slide across the way
//       and back. Skill: steady pointing along the corridors (the stone lags, so a quick look cuts a corner), waiting for each shutter.
//     The Clock Bridge (Rewind): stairs up over the clouds to a landing and a bridge of four clock planks to an islet with a chest. As you
//       step onto the landing the bridge falls, far end first, one plank after another. Each plank's hand comes round every 3 seconds, so
//       you must keep turning back each one as it falls (far ones first, they fell first), and never stand on one when its hand reaches
//       the top: wait on the plank before until it has fallen and come back. Skill: a rhythm of rewinds, and watching the dials.
import { B, WOOL, isSolid } from './blocks.js';
import { caseCells } from './earthworks.js';
import { TOP } from './zapsprint.js';
import { aimBall, angleOf } from './aimrule.js'; // owner 2026-12-05: small stones are aimed at with a little slack

export const PROP = B.HOUSE_PROP;
// Lift: aim reach (to start lifting), the stone's radius, its top speed, how far off your look it may get before it drops (radians), the
// most it may be from you, its fall, how far you must be for a stray stone to float home, how close to a bowl it must land, the float-up
// when lifted (blocks, seconds)
export const FLOAT = { reach: 12, r: 0.35, speed: 3.2, lose: 1.1, far: 20, g: 16, home: 16, catch: 0.7, up: 0.6, upT: 0.3, step: 1 / 120 };
// Rewind: how far back (seconds: one turn of every clockwork hand), how long the replay takes, aim reach, how far a door sees you coming,
// how far away a thing must be to heal, how far the span sees you
export const REWIND = { back: 3, replay: 0.35, reach: 18, near: 6, away: 16 };

// The places (x, z: as noted; y from the ground there)
export const PENS = [{ id: 'pen1', x: 66, z: 88 }, { id: 'pen2', x: 114, z: 43 }];   // the pen's middle cell (3 x 3 inside glass 3 high); the bowl 5 east, the case 8 east
export const SHELF = { id: 'iceshelf', x: 106, z: 53, h: 7, bowl: [111, 53], case: { x: 115, z: 53 } }; // a 1 x 1 ice pillar h tall, the bowl east of it, the case east of the bowl
export const HUTS = [{ id: 'clockhut1', x: 120, z: 51, door: 's' }, { id: 'clockhut2', x: 4, z: 18, door: 's' }]; // 5 x 5 plank huts, the clock door in one wall
// the clock plank: off the Cloud Stairs' top (zapsprint.js SKY.plat, x 175..179), east over a 14 gap to a little cloud islet
export const SPAN = { id: 'clockspan', x0: 180, x1: 193, z0: 31, z1: 33, islet: { x0: 194, x1: 197, z0: 30, z1: 34 }, back: [177.5, 32.5, -Math.PI / 2], plat: { x0: 175, x1: 179, z0: 30, z1: 34 } };
// the Clock Bridge: 21 stairs east from (stairs.x, z0) up to the landing (TOP), four planks `len` long, far end first `sp` apart, the islet
// (east of the Sluice Gate: the stairs rise north, the bridge runs east over the cave hill's slope; far from Zap's ice cliff, so no long jump
// reaches it)
// `leads`: how long after you step onto the landing each plank falls (plank 0 the nearest: it falls at once, then the far end and the rest
// in a jumble; found by a search with the bots, tests/waysbots.mjs runRewind: a mixed order makes you read each plank's hand)
export const BRIDGE = { id: 'clockbridge', stairs: { x0: 152, z: 114 }, z0: 91, z1: 93, landing: { x0: 152, x1: 154 }, x0: 155, planks: 5, len: 4, leads: [0, 1.5, 2.5, 1, 0.5], islet: { x0: 175, x1: 179, z0: 90, z1: 94 }, back: [153.5, 94.5, 0] };
// the Glass Maze: x0 its west edge, z its slot (glass at z + 1, the back at z - 1), 5 x 4 cells of 2 x 2 with walls of 1 between
export const MAZE = {
  id: 'glassmaze', x0: 64, z: 100, cols: 5, rows: 4,
  path: [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [2, 2], [3, 2], [3, 3], [4, 3]], // (the gold cup's cell is entered from the side: it has a floor)
  dead: [[[2, 0], [3, 0]], [[3, 0], [4, 0]], [[4, 0], [4, 1]], [[4, 1], [3, 1]], [[0, 2], [1, 2]], [[3, 2], [4, 2]]], // (dead ends off the way)
  // shutters: in the passage between two cells, sliding into the wall beside it; open `open` s, then shut over `move` s, shut `shut` s
  shutters: [{ a: [2, 0], b: [2, 1], phase: 3.0 }, { a: [3, 3], b: [4, 3], phase: 0.2 }], // (phases on the maze's clock: a stone rushed through meets both shut)
  open: 1.2, move: 0.3, shut: 1.6,
  case: { x: 82, z: 104 }, stand: [72, 108],
};
export const SHUTTER_PERIOD = MAZE.open + MAZE.shut + 2 * MAZE.move;
// The flat ground under the places (wayland.js areaFlat)
export const FLATS7 = [
  { x0: 63, x1: 84, z0: 85, z1: 107, edge: 4 },              // the pen and the Glass Maze (the hills' strip west of the test area)
  { x0: 110, x1: 126, z0: 40, z1: 48, edge: 4 },              // the second pen
  { x0: 102, x1: 127, z0: 49, z1: 63, edge: 4 },              // the ice shelf and a clock hut (north, between the geode and the fan)
  { x0: 1, x1: 12, z0: 15, z1: 28, edge: 4 },                 // the other clock hut (far north-west)
  { x0: 151, x1: 163, z0: 88, z1: 116, edge: 4 },             // the Clock Bridge's stairs (east of the Sluice Gate)
];

const hash = (a, b = 0) => { let h = (Math.imul(a + 0x9e37, 2654435761) ^ Math.imul(b + 0x51ed, 2246822519)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return h >>> 0; };
void hash;

/* ---- the Glass Maze's geometry ---- */
// cell (i, j)'s middle (x, y) for ground g; a passage's opening box; a shutter's box at time t
export const cellMid = (i, j, g, M = MAZE) => ({ x: M.x0 + 2 + 3 * i, y: g + 3 + 3 * j, z: M.z + 0.5 });
const key2 = (a, b) => (a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]) ? `${a}|${b}` : `${b}|${a}`);
export function mazeOpen(M = MAZE) { // the open passages (the way and the dead ends)
  const s = new Set(M.dead.map(([a, b]) => key2(a, b)));
  for (let k = 1; k < M.path.length; k++) s.add(key2(M.path[k - 1], M.path[k]));
  return s;
}
// the passage between neighbour cells a and b: its box (x0..x1, y0..y1; the slot's z) and the way a shutter slides out of it
function passageBox(a, b, g, M = MAZE) {
  if (a[1] === b[1]) { const i = Math.max(a[0], b[0]), x = M.x0 + 3 * i; return { x0: x, x1: x + 1, y0: g + 2 + 3 * a[1], y1: g + 4 + 3 * a[1], slide: [0, 1] }; } // (a gap in a standing wall: slides up)
  const j = Math.max(a[1], b[1]), y = g + 1 + 3 * j; return { x0: M.x0 + 1 + 3 * a[0], x1: M.x0 + 3 + 3 * a[0], y0: y, y1: y + 1, slide: [1, 0] }; // (a gap in a floor: slides east)
}
// how open shutter k is at time t (1 open, 0 shut): open, shutting, shut, opening
export function shutterOpen(k, t, M = MAZE) {
  const P = SHUTTER_PERIOD, u = (((t + M.shutters[k].phase) % P) + P) % P;
  if (u < M.open) return 1;
  if (u < M.open + M.move) return 1 - (u - M.open) / M.move;
  if (u < M.open + M.move + M.shut) return 0;
  return (u - M.open - M.move - M.shut) / M.move;
}
export function shutterBox(k, t, g, M = MAZE) {
  const S = M.shutters[k], b = passageBox(S.a, S.b, g, M), o = shutterOpen(k, t, M) * 2;
  return { x0: b.x0 + b.slide[0] * o, x1: b.x1 + b.slide[0] * o, y0: b.y0 + b.slide[1] * o, y1: b.y1 + b.slide[1] * o, z0: M.z, z1: M.z + 1 };
}

/* ---- the Clock Bridge's planks ---- */
export const plankX = k => BRIDGE.x0 + k * BRIDGE.len;                  // plank k's west edge (k 0 = the nearest)
export const plankLead = k => BRIDGE.leads[k]; // how long after you step onto the landing it falls

// A ray (eye, dir: unit) against a ball (c, r) / a box: the distance along it, or Infinity
export function rayBall(eye, dir, c, r) {
  const ox = eye.x - c.x, oy = eye.y - c.y, oz = eye.z - c.z;
  const b = ox * dir.x + oy * dir.y + oz * dir.z, q = ox * ox + oy * oy + oz * oz - r * r, disc = b * b - q;
  if (disc < 0) return Infinity;
  const s = Math.sqrt(disc), t0 = -b - s, t1 = -b + s;
  return t0 >= 0 ? t0 : t1 >= 0 ? 0 : Infinity;
}
export function rayBox(eye, dir, b) {
  let t0 = 0, t1 = Infinity;
  for (const [o, d, lo, hi] of [[eye.x, dir.x, b.x0, b.x1], [eye.y, dir.y, b.y0, b.y1], [eye.z, dir.z, b.z0, b.z1]]) {
    if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) return Infinity; continue; }
    let a = (lo - o) / d, c = (hi - o) / d;
    if (a > c) [a, c] = [c, a];
    t0 = Math.max(t0, a); t1 = Math.min(t1, c);
    if (t0 > t1) return Infinity;
  }
  return t0;
}
// does anything you can't see through stand on the ray before distance t? (glass and the hidden props are see-through)
function blocked(world, eye, dir, t) {
  for (let s = 0.3; s < t - 0.3; s += 0.2) {
    const id = world.get(Math.floor(eye.x + dir.x * s), Math.floor(eye.y + dir.y * s), Math.floor(eye.z + dir.z * s));
    if (id && id !== B.WATER && id !== B.GLASS && id !== PROP && id !== B.PLANKS && id !== B.CLOCK_DOOR) return true;
  }
  return false;
}

// The blocks (wayland.js waysLand). Registers world.liftrewind and world.colourSpots; returns the places.
export function liftRewindLand(world, put, heightAt) {
  const spots = world.colourSpots ??= [], places = [];
  const L = world.liftrewind = { stones: [], bowls: [], clocks: [], groups: [], maze: null };
  const clear = (x0, x1, z0, z1, g, h = 8, top = B.GRASS) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { put(x, g, z, top); for (let y = g + 1; y <= g + h; y++) put(x, y, z, 0); } };
  const glassCase = (c, g, id) => { const { cells, front } = caseCells(c, g); for (const [x, y, z, b] of cells) put(x, y, z, b); return { id, front, cells }; };
  const r = FLOAT.r;
  // the pens: a glass pen 3 x 3 inside (walls 3 high, open on top), the stone in its middle; a stone post with the bowl 5 east; the case 8 east
  for (const q of PENS) {
    const g = heightAt(q.x + 0.5, q.z + 0.5);
    clear(q.x - 3, q.x + 11, q.z - 3, q.z + 6, g);
    for (let x = q.x - 2; x <= q.x + 2; x++) for (let z = q.z - 2; z <= q.z + 2; z++) if (Math.abs(x - q.x) === 2 || Math.abs(z - q.z) === 2) for (let y = g + 1; y <= g + 3; y++) put(x, y, z, B.GLASS);
    put(q.x + 5, g + 1, q.z, B.STONE_BRICKS);
    const cs = glassCase({ x: q.x + 8, z: q.z }, g, q.id);
    L.stones.push({ id: q.id, home: { x: q.x + 0.5, y: g + 1 + r, z: q.z + 0.5 } });
    L.bowls.push({ id: q.id, x: q.x + 5.5, y: g + 2 + r, z: q.z + 0.5, case: cs });
    spots.push([q.x + 4, q.z + 0.5, 8]);
    places.push({ id: q.id, needs: 'lift', box: { x0: q.x - 3, x1: q.x + 10, y0: g - 1, y1: g + 7, z0: q.z - 3, z1: q.z + 6 } });
  }
  // the ice shelf: a 1 x 1 ice pillar (nobody grips ice), the stone on top; the bowl on a post south of it; the case south of the bowl
  { const S = SHELF, g = heightAt(S.x + 0.5, S.z + 0.5);
    clear(S.x - 3, S.case.x + 2, S.z - 3, S.z + 6, g, S.h + 4);
    for (let y = g + 1; y <= g + S.h; y++) put(S.x, y, S.z, B.ICE);
    put(S.bowl[0], g + 1, S.bowl[1], B.STONE_BRICKS);
    const cs = glassCase(S.case, g, S.id);
    L.stones.push({ id: S.id, home: { x: S.x + 0.5, y: g + S.h + 1 + r, z: S.z + 0.5 } });
    L.bowls.push({ id: S.id, x: S.bowl[0] + 0.5, y: g + 2 + r, z: S.bowl[1] + 0.5, case: cs });
    spots.push([S.x + 5, S.z + 1, 8]);
    places.push({ id: S.id, needs: 'lift', box: { x0: S.x - 3, x1: S.case.x + 2, y0: g - 1, y1: g + S.h + 3, z0: S.z - 3, z1: S.z + 6 } });
  }
  // the Glass Maze: the back (stone bricks) at z - 1, the maze in the slot at z (walls of mind wool), glass at z + 1; the case east of it
  { const M = MAZE, g = heightAt(M.x0 + 8, M.z + 4), W = 3 * M.cols + 1, H = 3 * M.rows + 1, open = mazeOpen(M);
    clear(M.x0 - 1, M.case.x + 2, M.z - 2, M.z + 8, g, H + 3);
    for (let c = 0; c < W; c++) for (let b = 0; b < H; b++) {
      const x = M.x0 + c, y = g + 1 + b;
      put(x, y, M.z - 1, B.SNOW); put(x, y, M.z + 1, B.GLASS);
      const ci = Math.floor((c - 1) / 3), cj = Math.floor((b - 1) / 3), inC = (c - 1) % 3 < 2 && c > 0, inR = (b - 1) % 3 < 2 && b > 0;
      let wall = true;
      if (inC && inR) wall = false; // a cell
      else if (inC && b > 0 && b < H - 1 && !inR) wall = !open.has(key2([ci, cj], [ci, cj + 1])); // a floor between two cells (a gap = a passage up)
      else if (inR && c > 0 && c < W - 1 && !inC) wall = !open.has(key2([ci, cj], [ci + 1, cj])); // a standing wall between two cells
      put(x, y, M.z, wall ? WOOL.mind : 0);
    }
    for (let c = -1; c <= W; c++) put(M.x0 + c, g + H + 1, M.z, B.STONE_BRICKS); // (a cap over the top)
    for (const s of [-1, W]) for (let b = 0; b <= H; b++) for (let dz = -1; dz <= 1; dz++) put(M.x0 + s, g + 1 + b, M.z + dz, B.STONE_BRICKS); // (its posts)
    const cs = glassCase(M.case, g, M.id), start = cellMid(...M.path[0], g), goal = cellMid(...M.path[M.path.length - 1], g);
    L.stones.push({ id: M.id, home: { x: start.x, y: g + 2 + r, z: start.z }, maze: true });
    L.bowls.push({ id: M.id, x: goal.x, y: goal.y - 1 + r, z: goal.z, case: cs, goal: true });
    L.maze = { ...M, g, W, H, start, goal, room: { x0: M.x0 - 1, x1: M.case.x + 2, z0: M.z + 2, z1: M.z + 8 } };
    spots.push([M.x0 + W / 2, M.z + 3, 13]);
    places.push({ id: M.id, needs: 'lift', box: { x0: M.x0 - 1, x1: M.case.x + 2, y0: g - 1, y1: g + H + 2, z0: M.z + 2, z1: M.z + 8 } });
  }
  // the clock huts: plank walls, a roof of time wool, the clock door (1 wide, 2 tall; open as built), a chest in a back corner
  for (const h of HUTS) {
    const g = heightAt(h.x + 2.5, h.z + 2.5);
    if (h.door === 'w') clear(h.x - 6, h.x + 5, h.z - 1, h.z + 5, g, 6); else clear(h.x - 1, h.x + 5, h.z - 1, h.z + 11, g, 6);
    for (let x = h.x; x < h.x + 5; x++) for (let z = h.z; z < h.z + 5; z++) for (let y = g + 1; y <= g + 4; y++) {
      const wall = x === h.x || x === h.x + 4 || z === h.z || z === h.z + 4;
      put(x, y, z, y === g + 4 ? WOOL.time : wall ? B.PLANKS : 0);
    }
    const door = h.door === 'w' ? [h.x, h.z + 2] : [h.x + 2, h.z + 4], face = h.door === 'w' ? [-1, 0] : [0, 1];
    const cells = [[door[0], g + 1, door[1]], [door[0], g + 2, door[1]]];
    for (const [x, y, z] of cells) put(x, y, z, 0);
    const chest = h.door === 'w' ? [h.x + 3, h.z + 1] : [h.x + 1, h.z + 1];
    put(chest[0], g + 1, chest[1], B.CHEST);
    const box = { x0: door[0], x1: door[0] + 1, y0: g + 1, y1: g + 3, z0: door[1], z1: door[1] + 1 };
    const thing = { id: h.id, group: h.id, kind: 'door', cells, upId: B.AIR, downId: B.CLOCK_DOOR, box, lead: 0, dial: { x: door[0] + 0.5 + face[0] * 0.56, y: g + 3.5, z: door[1] + 0.5 + face[1] * 0.56, face } };
    L.clocks.push(thing);
    L.groups.push({ id: h.id, kind: 'hut', things: [thing], door: { x: door[0] + 0.5, z: door[1] + 0.5 }, face, g, room: { x0: h.x + 1, x1: h.x + 3, z0: h.z + 1, z1: h.z + 3 }, chest: [chest[0], g + 1, chest[1]] });
    spots.push([h.x + 2.5, h.z + 2.5, 6]);
    places.push({ id: h.id, needs: 'rewind', box: h.door === 'w' ? { x0: h.x - 6, x1: h.x + 4, y0: g - 1, y1: g + 5, z0: h.z - 1, z1: h.z + 5 } : { x0: h.x - 1, x1: h.x + 5, y0: g - 1, y1: g + 5, z0: h.z - 1, z1: h.z + 11 } });
  }
  // the clock plank off the Cloud Stairs' top: one long plank (as built), its cloud islet with the chest
  { const S = SPAN, cells = [];
    for (let x = S.x0; x <= S.x1; x++) for (let z = S.z0; z <= S.z1; z++) { put(x, TOP, z, B.PLANKS); cells.push([x, TOP, z]); }
    for (let x = S.islet.x0; x <= S.islet.x1; x++) for (let z = S.islet.z0; z <= S.islet.z1; z++) put(x, TOP, z, B.CLOUD);
    put(S.islet.x0 + 2, TOP + 1, (S.islet.z0 + S.islet.z1) >> 1, B.CHEST);
    const thing = { id: S.id, group: S.id, kind: 'plank', cells, upId: B.PLANKS, downId: B.AIR, box: { x0: S.x0, x1: S.x1 + 1, y0: TOP, y1: TOP + 1, z0: S.z0, z1: S.z1 + 1 }, lead: 0, dial: { x: S.x0 + 0.5, y: TOP + 1.6, z: S.z0 - 0.06, face: [0, -1] } };
    L.clocks.push(thing);
    L.groups.push({ id: S.id, kind: 'span', things: [thing], g: TOP });
    spots.push([(S.x0 + S.islet.x1) / 2, (S.z0 + S.z1 + 1) / 2, 10]);
    places.push({ id: S.id, needs: 'rewind', box: { x0: S.plat.x1 - 1, x1: S.islet.x1, y0: TOP - 2, y1: TOP + 4, z0: S.z0 - 1, z1: S.z1 + 1 } });
  }
  // the Clock Bridge: stairs, the landing, four clock planks (as built), the islet with the chest
  { const R = BRIDGE;
    for (let k = 0; k <= TOP - 11; k++) for (let x = R.landing.x0; x <= R.landing.x1; x++) { const z = R.stairs.z - k, g = heightAt(x + 0.5, z + 0.5); for (let y = g + 1; y <= 11 + k; y++) put(x, y, z, B.STONE_BRICKS); } // (rising north)
    for (let x = R.landing.x0; x <= R.landing.x1; x++) for (let z = R.z0; z <= R.z1; z++) put(x, TOP, z, B.STONE_BRICKS);
    const planks = [];
    for (let k = 0; k < R.planks; k++) {
      const cells = [], x0 = plankX(k);
      for (let x = x0; x < x0 + R.len; x++) for (let z = R.z0; z <= R.z1; z++) { put(x, TOP, z, B.PLANKS); cells.push([x, TOP, z]); }
      const thing = { id: `${R.id}${k}`, group: R.id, kind: 'plank', k, cells, upId: B.PLANKS, downId: B.AIR, box: { x0, x1: x0 + R.len, y0: TOP, y1: TOP + 1, z0: R.z0, z1: R.z1 + 1 }, lead: plankLead(k), dial: { x: x0 + 0.5, y: TOP + 1.3, z: R.z0 - 0.06, face: [0, -1] } };
      L.clocks.push(thing); planks.push(thing);
    }
    for (let x = R.islet.x0; x <= R.islet.x1; x++) for (let z = R.islet.z0; z <= R.islet.z1; z++) put(x, TOP, z, B.CLOUD);
    put(R.islet.x0 + 2, TOP + 1, (R.islet.z0 + R.islet.z1) >> 1, B.CHEST);
    L.groups.push({ id: R.id, kind: 'bridge', things: planks, g: TOP });
    spots.push([(R.landing.x0 + R.islet.x1) / 2, (R.z0 + R.z1 + 1) / 2, 14], [R.landing.x0 + 1.5, (R.z0 + R.stairs.z) / 2, 13]);
    places.push({ id: R.id, needs: 'rewind', box: { x0: R.landing.x0 - 1, x1: R.islet.x1, y0: TOP - 2, y1: TOP + 4, z0: R.islet.z0, z1: R.islet.z1 } });
  }
  return places;
}

/* ---- the rules ---- */
// a ball (x, y, z, radius r) against the solid blocks and the given boxes: does it touch any? (just touching a face is not touching)
function ballHits(world, x, y, z, r, boxes = []) {
  const e = 1e-4;
  const near = (lo, hi, v) => (v < lo ? lo - v : v > hi ? v - hi : 0);
  for (let cx = Math.floor(x - r); cx <= Math.floor(x + r); cx++) for (let cy = Math.floor(y - r); cy <= Math.floor(y + r); cy++) for (let cz = Math.floor(z - r); cz <= Math.floor(z + r); cz++) {
    if (!isSolid(world.get(cx, cy, cz))) continue;
    const dx = near(cx, cx + 1, x), dy = near(cy, cy + 1, y), dz = near(cz, cz + 1, z);
    if (dx * dx + dy * dy + dz * dz < r * r - e) return true;
  }
  for (const b of boxes) { const dx = near(b.x0, b.x1, x), dy = near(b.y0, b.y1, y), dz = near(b.z0, b.z1, z); if (dx * dx + dy * dy + dz * dz < r * r - e) return true; }
  return false;
}

// The rules, one step after the player moved. set(x, y, z, id): a live block (LiveCells in the game: never solid inside you).
// -> events [{ kind: 'lift' | 'drop' | 'bonk' | 'home' | 'bowl' | 'empty' | 'happen' | 'rewind' | 'late' | 'puffed' | 'heavy' | 'case', ... }]
export class LiftRewindRun {
  constructor(world, set) {
    this.w = world; this.set = set; this.t = 0; this.events = []; this.log = []; this.counts = {};
    const L = world.liftrewind;
    this.stones = (L?.stones ?? []).map(s => ({ s, pos: { ...s.home }, state: 'rest', vy: 0, bowl: null }));
    this.bowls = (L?.bowls ?? []).map(b => ({ b, stone: null, open: false }));
    this.clocks = (L?.clocks ?? []).map(c => ({ c, state: 'armed', due: null, last: null, end: null }));
    this.groups = (L?.groups ?? []).map(g => ({ g, things: g.things.map(c => this.clocks.find(q => q.c === c)), triggered: false }));
    this.maze = L?.maze ?? null;
    this.held = null;
    this.reset();
  }
  // everything back as built (a new run on the same world: a reload of the live part, each bot try)
  reset() {
    for (const S of this.stones) { S.pos = { ...S.s.home }; S.state = 'rest'; S.vy = 0; S.bowl = null; }
    for (const B0 of this.bowls) { B0.stone = null; if (B0.open) this.shutCase(B0); B0.open = false; for (const [x, y, z] of B0.b.case.front) this.set(x, y, z, B.GLASS); }
    for (const G of this.groups) this.heal(G);
    this.held = null;
  }
  // the maze's own clock: from when its stone was last lifted out of its start cup (so the shutters always meet a stone rushed straight
  // through at the same moment: shut)
  mazeT() { return this.t - (this.mazeT0 ?? 0); }
  shutters(t = this.mazeT()) { const M = this.maze; return M ? M.shutters.map((_, k) => shutterBox(k, t, M.g, M)) : []; }
  boxesNear(S) { return S.s.maze ? this.shutters() : []; }
  // what the big button would do now. -> { kind: 'lift' | 'drop' | 'rewind', word, target } or null
  aimed(p, abilities) { return this.aimedRay(p.eyePos, p.forward, abilities); }
  aimedRay(eye, dir, abilities, reach) {
    const can = a => (abilities || []).includes(a);
    if (this.held && can('lift')) return { kind: 'drop', word: 'Drop!', target: this.held };
    const hit = this.pick(eye, dir, reach, h => (h.kind === 'stone' ? can('lift') && h.target.state === 'rest' : can('rewind') && this.canRewind(h.target)));
    if (!hit) return null;
    if (hit.kind === 'stone') return can('lift') && hit.target.state === 'rest' ? { kind: 'lift', word: 'Lift!', target: hit.target, t: hit.t, off: hit.off } : null;
    return can('rewind') && this.canRewind(hit.target) ? { kind: 'rewind', word: 'Rewind!', target: hit.target, t: hit.t, off: 0 } : null;
  }
  // the float stone or clockwork thing on the ray (glass is see-through): the nearest one `pref` likes (one you can act on: the ray to the
  // bridge's far plank passes over the near ones), else the nearest. -> { kind: 'stone' | 'clock', target, t } or null
  pick(eye, dir, reach, pref = () => false) {
    const hits = [];
    for (const S of this.stones) { // (owner 2026-12-05: a float stone is small: aimed at with the aim rule's slack, aimrule.js)
      const h = aimBall(eye, dir, S.pos, FLOAT.r + 0.15, reach ?? FLOAT.reach);
      if (h) hits.push({ kind: 'stone', target: S, t: h.t, off: h.off });
    }
    for (const C of this.clocks) {
      const b = C.c.box, t = rayBox(eye, dir, { x0: b.x0 - 0.1, x1: b.x1 + 0.1, y0: b.y0 - 0.1, y1: b.y1 + 0.1, z0: b.z0 - 0.1, z1: b.z1 + 0.1 });
      if (t <= (reach ?? REWIND.reach)) hits.push({ kind: 'clock', target: C, t, off: 0 });
    }
    hits.sort((a, b) => angleOf(a) - angleOf(b) || a.t - b.t); // (exact hits first, nearest first, as before; then the ones closest to your look)
    const toward = h => { if (!h.off) return dir; const c = h.target.pos, dx = c.x - eye.x, dy = c.y - eye.y, dz = c.z - eye.z, L = Math.hypot(dx, dy, dz) || 1; return { x: dx / L, y: dy / L, z: dz / L }; };
    const ok = hits.filter(h => !blocked(this.w, eye, toward(h), h.off ? Math.hypot(h.target.pos.x - eye.x, h.target.pos.y - eye.y, h.target.pos.z - eye.z) : h.t));
    return ok.find(pref) ?? ok[0] ?? null;
  }
  canRewind(C) { return C.state === 'down' && this.t - C.last < REWIND.back - REWIND.replay; }
  // the big button (abilities = the creature you are's). -> true when it did something
  use(p, abilities) { return this.act(this.aimed(p, abilities), p); }
  useRay(eye, dir, abilities, reach, p) { return this.act(this.aimedRay(eye, dir, abilities, reach), p); }
  // a press at a thing by someone who can't: the why line once (wobblelive.js); true when it was one of ours
  why(eye, dir, abilities, reach) {
    const hit = this.pick(eye, dir, reach);
    if (!hit) return false;
    const need = hit.kind === 'stone' ? 'lift' : 'rewind';
    if ((abilities || []).includes(need)) return false;
    this.events.push({ kind: 'heavy', what: hit.kind === 'stone' ? 'float' : 'clock' });
    return true;
  }
  act(a, p) {
    if (!a) return false;
    if (a.kind === 'drop') { this.drop('drop'); return true; }
    if (a.kind === 'lift') {
      const S = a.target;
      if (this.held) this.drop('drop');
      if (S.bowl) this.leaveBowl(S);
      if (S.s.maze && S.pos.x === S.s.home.x && S.pos.y === S.s.home.y && S.pos.z === S.s.home.z) this.mazeT0 = this.t; // (the maze's clock starts)
      const eye = p?.eyePos ?? { x: S.pos.x, z: S.pos.z + 5 }, dx = S.pos.x - eye.x, dz = S.pos.z - eye.z;
      S.state = 'held'; S.vy = 0; S.off = null; S.liftT = this.t; S.axis = Math.abs(dx) >= Math.abs(dz) ? 'x' : 'z'; S.plane = S.pos[S.axis]; S.from = S.pos.y;
      this.held = S;
      this.events.push({ kind: 'lift', id: S.s.id, x: S.pos.x, y: S.pos.y, z: S.pos.z });
      return true;
    }
    if (a.kind === 'rewind') {
      const C = a.target;
      if (!this.canRewind(C)) return false;
      C.state = 'replay'; C.end = this.t + REWIND.replay; C.due = C.last + REWIND.back; C.from = this.t;
      this.events.push({ kind: 'rewind', id: C.c.id, what: C.c.kind });
      return true;
    }
    return false;
  }
  drop(why) {
    const S = this.held;
    if (!S) return;
    this.held = null; S.state = 'fall'; S.vy = 0;
    this.events.push({ kind: 'drop', id: S.s.id, why });
  }
  home(S, ev, why) {
    if (this.held === S) this.held = null;
    if (S.bowl) this.leaveBowl(S);
    const from = { ...S.pos };
    S.pos = { ...S.s.home }; S.state = 'rest'; S.vy = 0;
    ev.push({ kind: why, id: S.s.id, x: from.x, y: from.y, z: from.z });
  }
  leaveBowl(S) { const B0 = S.bowl; S.bowl = null; if (!B0) return; B0.stone = null; B0.open = false; this.shutCase(B0); this.events.push({ kind: 'empty', id: B0.b.id }); }
  shutCase(B0) { for (const [x, y, z] of B0.b.case.front) this.set(x, y, z, B.GLASS); }
  settle(S, ev) { // a stone that came to rest: in a bowl?
    for (const B0 of this.bowls) {
      const b = B0.b;
      if (B0.stone || Math.abs(S.pos.x - b.x) > FLOAT.catch || Math.abs(S.pos.z - b.z) > FLOAT.catch || Math.abs(S.pos.y - b.y) > 0.3) continue;
      S.pos.x = b.x; S.pos.z = b.z; S.pos.y = b.y; // (it rolls into the bowl's middle)
      S.bowl = B0; B0.stone = S; B0.open = true;
      for (const [x, y, z] of b.case.front) this.set(x, y, z, B.AIR);
      ev.push({ kind: 'bowl', id: b.id, goal: !!b.goal, x: b.x, y: b.y, z: b.z });
      return;
    }
  }
  heal(G) {
    G.triggered = false;
    for (const C of G.things) { C.state = 'armed'; C.due = null; C.last = null; C.end = null; this.cells(C, true); }
  }
  cells(C, up) { for (const [x, y, z] of C.c.cells) this.set(x, y, z, up ? C.c.upId : C.c.downId); }
  step(p, dt) {
    const ev = this.events; this.events = [];
    const n = Math.max(1, Math.ceil(dt / FLOAT.step - 1e-9)), h = dt / n;
    for (let i = 0; i < n; i++) { this.t += h; this.stepStones(p, h, ev); }
    this.stepClocks(p, ev);
    for (const e of ev) this.counts[e.kind] = (this.counts[e.kind] ?? 0) + 1;
    this.log.push(...ev); if (this.log.length > 96) this.log.splice(0, this.log.length - 96);
    return ev;
  }
  // the float stones, one 1/120 s sub-step
  stepStones(p, h, ev) {
    const pos = p.pos, r = FLOAT.r;
    const S = this.held;
    if (S && !(p.be?.abilities ?? []).includes('lift')) this.drop('swap');
    if (this.held) {
      const S = this.held, eye = p.eyePos, f = p.forward;
      const dx = S.pos.x - eye.x, dy = S.pos.y - eye.y, dz = S.pos.z - eye.z, d = Math.hypot(dx, dy, dz) || 1;
      const ang = Math.acos(Math.max(-1, Math.min(1, (dx * f.x + dy * f.y + dz * f.z) / d)));
      let tx, ty, tz;
      if (this.t - S.liftT < FLOAT.upT) { tx = S.pos.x; tz = S.pos.z; ty = S.from + FLOAT.up; } // (it floats up first)
      else {
        const fa = f[S.axis], s = Math.abs(fa) < 1e-6 ? -1 : (S.plane - eye[S.axis]) / fa;
        if (s < 0.5 || s > FLOAT.far) { this.drop('far'); return this.stepStones(p, h, ev); }
        tx = eye.x + f.x * s; ty = eye.y + f.y * s; tz = eye.z + f.z * s; // (where your look meets its wall)
        if (S.axis === 'x') tx = S.plane; else tz = S.plane;
        // it moves WITH your look from where it floated up to (a child who keeps looking at it sees it hang there; nothing pulls it back
        // down onto what it lay on): the offset between it and your look is taken once, when the float-up ends
        if (!S.off) S.off = { x: S.pos.x - tx, y: S.pos.y - ty, z: S.pos.z - tz };
        tx += S.off.x; ty += S.off.y; tz += S.off.z;
      }
      if (ang > FLOAT.lose || d > FLOAT.far) { this.drop(ang > FLOAT.lose ? 'away' : 'far'); return this.stepStones(p, h, ev); }
      S.target = { x: tx, y: ty, z: tz };
      const vx = tx - S.pos.x, vy = ty - S.pos.y, vz = tz - S.pos.z, L = Math.hypot(vx, vy, vz), up = this.t - S.liftT < FLOAT.upT;
      if (L > 1e-5) {
        const k = Math.min(L, (up ? FLOAT.up / FLOAT.upT : FLOAT.speed) * h) / L;
        const nx = S.pos.x + vx * k, ny = S.pos.y + vy * k, nz = S.pos.z + vz * k;
        if (ballHits(this.w, nx, ny, nz, r, this.boxesNear(S))) { this.home(S, ev, 'bonk'); return; }
        S.pos.x = nx; S.pos.y = ny; S.pos.z = nz;
      }
    }
    for (const S of this.stones) {
      if (S.state === 'held') continue;
      if (S.state === 'rest') {
        if (S.bowl || (S.pos.x === S.s.home.x && S.pos.y === S.s.home.y && S.pos.z === S.s.home.z)) continue;
        if (Math.hypot(pos.x - S.pos.x, pos.z - S.pos.z) > FLOAT.home) { this.home(S, ev, 'home'); continue; } // (the world heals)
        if (!ballHits(this.w, S.pos.x, S.pos.y - 0.05, S.pos.z, r, this.boxesNear(S))) S.state = 'fall'; // (what it lay on moved away)
        continue;
      }
      // falling: straight down until it lands on something
      S.vy -= FLOAT.g * h;
      const ny = S.pos.y + S.vy * h;
      if (ny < 1) { this.home(S, ev, 'home'); continue; }
      if (ballHits(this.w, S.pos.x, ny, S.pos.z, r, this.boxesNear(S))) {
        let y = S.pos.y; // (settle onto it: as low as it goes without touching)
        for (let k = 0; k < 20 && !ballHits(this.w, S.pos.x, y - 0.01, S.pos.z, r, this.boxesNear(S)); k++) y -= 0.01;
        S.pos.y = y; S.state = 'rest'; S.vy = 0;
        ev.push({ kind: 'landed', id: S.s.id });
        this.settle(S, ev);
      } else S.pos.y = ny;
    }
  }
  // the clockwork things: what sets them off, when they happen, the replays, healing
  stepClocks(p, ev) {
    const pos = p.pos, t = this.t, back = REWIND.back;
    for (const G of this.groups) {
      const g = G.g;
      // what sets a group off (it is already too late when you get there)
      if (!G.triggered) {
        let go = false;
        if (g.kind === 'hut') {
          const r = g.room, inside = pos.x >= r.x0 - 0.3 && pos.x < r.x1 + 1.3 && pos.z >= r.z0 - 0.3 && pos.z < r.z1 + 1.3;
          go = !inside && Math.hypot(pos.x - g.door.x, pos.z - g.door.z) < REWIND.near && Math.abs(pos.y - (g.g + 1)) < 3 && (pos.x - g.door.x) * g.face[0] + (pos.z - g.door.z) * g.face[1] > 0;
        } else if (g.kind === 'span') { const P = SPAN.plat; go = pos.y > TOP + 0.5 && pos.y < TOP + 3 && pos.x >= P.x1 - 2.2 && pos.x < SPAN.x0 + 0.5 && pos.z >= P.z0 && pos.z < P.z1 + 1; }
        else if (g.kind === 'bridge') { const R = BRIDGE; go = pos.y > TOP + 0.5 && pos.y < TOP + 3 && pos.x >= R.landing.x0 && pos.x < R.landing.x1 + 1 && pos.z >= R.z0 && pos.z < R.z1 + 1; }
        if (go) { G.triggered = true; for (const C of G.things) { C.state = 'up'; C.due = t + C.c.lead; } ev.push({ kind: 'trigger', id: g.id }); }
      }
      for (const C of G.things) {
        if (C.state === 'replay' && t >= C.end) {
          if (t < C.due) { C.state = 'up'; this.cells(C, true); ev.push({ kind: 'back', id: C.c.id }); }
          else { C.state = 'down'; C.last = C.due; }
        }
        if (C.state === 'up' && t >= C.due) {
          if (C.c.kind === 'door' && C.c.cells.some(([x, y, z]) => p.overlapsBlock?.(x, y, z))) continue; // (a door never slams on you)
          C.state = 'down'; C.last = Math.max(C.due, t - 0.05); this.cells(C, false);
          ev.push({ kind: 'happen', id: C.c.id, what: C.c.kind, k: C.c.k ?? 0, x: (C.c.box.x0 + C.c.box.x1) / 2, y: C.c.box.y0, z: (C.c.box.z0 + C.c.box.z1) / 2 });
        }
        if (C.state === 'down' && !C.lateSaid && t - C.last >= back) { C.lateSaid = true; ev.push({ kind: 'late', id: C.c.id }); }
        if (C.state !== 'down') C.lateSaid = false;
      }
      // the world heals; falls from a bridge puff you back up
      if (g.kind === 'hut') {
        const C = G.things[0], r = g.room, inside = pos.x >= r.x0 && pos.x < r.x1 + 1 && pos.z >= r.z0 && pos.z < r.z1 + 1 && pos.y < g.g + 4;
        if (inside && C.state === 'down' && Math.hypot(pos.x - g.door.x, pos.z - g.door.z) < 1.4) { C.state = 'armed'; this.cells(C, true); ev.push({ kind: 'pushed', id: g.id }); } // (from inside it opens: nobody is shut in)
        if (G.triggered && Math.hypot(pos.x - g.door.x, pos.z - g.door.z) > REWIND.away) this.heal(G);
      } else {
        const span = g.kind === 'span' ? { x0: SPAN.x0, x1: SPAN.x1 + 1, z0: SPAN.z0 - 1, z1: SPAN.z1 + 2 } : { x0: BRIDGE.x0, x1: plankX(BRIDGE.planks), z0: BRIDGE.z0 - 1, z1: BRIDGE.z1 + 2 };
        const over = pos.x >= span.x0 && pos.x < span.x1 && pos.z >= span.z0 && pos.z < span.z1;
        if (over && pos.y < TOP - 4 && pos.y > 1) {
          const b = g.kind === 'span' ? SPAN.back : BRIDGE.back;
          pos.x = b[0]; pos.y = TOP + 1; pos.z = b[1]; p.vel?.set?.(0, 0, 0); if (p.yaw != null) p.yaw = b[2];
          this.heal(G); ev.push({ kind: 'puffed', id: g.id, x: b[0], y: TOP + 1, z: b[1] });
          continue;
        }
        const mid = g.kind === 'span' ? { x: (SPAN.plat.x0 + SPAN.plat.x1 + 1) / 2, z: (SPAN.plat.z0 + SPAN.plat.z1 + 1) / 2 } : { x: (BRIDGE.landing.x0 + BRIDGE.landing.x1 + 1) / 2, z: (BRIDGE.z0 + BRIDGE.z1 + 1) / 2 };
        const isle = g.kind === 'span' ? SPAN.islet : BRIDGE.islet, onIsle = pos.x >= isle.x0 && pos.x < isle.x1 + 1 && pos.z >= isle.z0 && pos.z < isle.z1 + 1 && pos.y > TOP - 1;
        if (G.triggered && !over && !onIsle && (Math.hypot(pos.x - mid.x, pos.z - mid.z) > (g.kind === 'span' ? 8 : 6) || pos.y < TOP - 1)) this.heal(G);
      }
    }
  }
  // a clockwork thing's hand: how far round (0..1; 1 = the top: it happens) and how it looks ('still' | 'run' | 'ghost' | 'late')
  dial(C) {
    const t = this.t, back = REWIND.back;
    if (C.state === 'armed') return { u: 0, look: 'still' };
    if (C.state === 'up') return { u: Math.max(0, 1 - (C.due - t) / back), look: 'run' };
    if (C.state === 'replay') return { u: Math.max(0, 1 - (C.due - t) / back), look: 'replay', k: Math.min(1, (t - C.from) / REWIND.replay) };
    const s = t - C.last;
    return s < back ? { u: s / back, look: 'ghost' } : { u: 0, look: 'late' };
  }
  info() {
    return {
      stones: Object.fromEntries(this.stones.map(S => [S.s.id, { state: S.state, x: +S.pos.x.toFixed(2), y: +S.pos.y.toFixed(2), z: +S.pos.z.toFixed(2), bowl: !!S.bowl }])),
      held: this.held?.s.id ?? null, bowls: Object.fromEntries(this.bowls.map(B0 => [B0.b.id, B0.open])),
      clocks: Object.fromEntries(this.clocks.map(C => [C.c.id, C.state])), groups: Object.fromEntries(this.groups.map(G => [G.g.id, G.triggered])),
    };
  }
}
