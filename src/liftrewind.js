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
import { placed, shiftOf, moveBy } from './practicebook.js'; // (overnight 2026-12-05: the places are in the Practice Book; each keeps its layout round its own anchor)
import { aimBall, angleOf } from './aimrule.js'; // owner 2026-12-05: small stones are aimed at with a little slack
import { WaysHelp } from './wayshelp.js'; // B2 (overnight 2026-12-05/06): step E, the maze's shutters and the bridge's planks on their own clocks
import { addCampFriend } from './campfriends.js'; // B2: the two endings' friends wait at Inkpot Camp

export const PROP = B.HOUSE_PROP;
// Lift: aim reach (to start lifting), the stone's radius, its top speed, how far off your look it may get before it drops (radians), the
// most it may be from you, its fall, how far you must be for a stray stone to float home, how close to a bowl it must land, the float-up
// when lifted (blocks, seconds)
export const FLOAT = { reach: 12, r: 0.35, speed: 3.2, lose: 1.1, far: 20, g: 16, home: 16, catch: 0.7, up: 0.6, upT: 0.3, step: 1 / 120 };
// Rewind: how far back (seconds: one turn of every clockwork hand), how long the replay takes, aim reach, how far a door sees you coming,
// how far away a thing must be to heal, how far the span sees you
export const REWIND = { back: 3, replay: 0.35, reach: 18, near: 6, away: 16 };

// B2 (overnight 2026-12-05/06, plans/chapter3-main.md section 6 "Ends with a meaning"): the two deeper places end in a RESCUE.
//   The Glass Maze: a little Puzzlet floated up the maze in a glass bubble and is stuck under the cap in the gold cup's cell (bubbles
//     rise). The bubble is a float thing like the stone (the same Lift rule: Lift!, it follows your look, lags, any touch = Bonk! and it
//     floats back up to where it was stuck; Drop! or looking away = it floats back up too: a bubble never falls). Steer it all the way DOWN
//     the maze, past both shutters, to the start cup at the bottom (`out`): there it pops and Puzzlet is free. The stone's run up (and the
//     chest in the case) stays as it was, a small extra.
//   The Clock Bridge: Ringaling fell off the last plank and time stopped round it: it hangs grey in the air beside the bridge's far end,
//     its clock stopped. A stopped moment is turned back only from close by (`near`: standing on the last plank, beside it), and it takes
//     `cast` seconds of a golden swirl while you stay there; the last plank must hold that long (its hand keeps running!). Then Ringaling
//     flies back up onto the islet: free. From the islet or the landing it is too far ("Too far!").
// Both go to Inkpot Camp (campfriends.js) and wait there by the Wizard; neither joins your team (the Camp fills up; Rubbit already joins).
export const BUBBLE = { id: 'puzzlet', r: 0.35, out: 0.45, reach: 16 }; // its id among the stones, radius (= a stone's: the same steering), how close to the start cup's middle it pops
export const RING = { again: 0.8, near: 1.6, cast: 1.2, r: 0.55, dx: 1.5, dz: 0.9, dy: -1.2 }; // reach (2D, at the bridge's height), how long the turning back takes, its aim ball; where: from the last plank's west edge (x), the bridge's south edge (z), the bridge (y)
export const LR_FRIENDS = Object.freeze({ glassmaze: 'pw:wobble:puzzlet', clockbridge: 'pw:wobble:ringaling' });
addCampFriend({ id: 'glassmaze', key: LR_FRIENDS.glassmaze, species: 'puzzlet', name: 'Puzzlet', spot: [10, 4], line: 'I fit right in here! Thank you for bringing me down.', thanks: 'Out of the maze at last! It waits for you at Inkpot Camp.' });
addCampFriend({ id: 'clockbridge', key: LR_FRIENDS.clockbridge, species: 'ringaling', name: 'Ringaling', spot: [11, -1], line: 'Ring ring! Time is ticking again. Thank you!', thanks: 'Time ticks again! It waits for you at Inkpot Camp.' });

// The places (x, z: as noted; y from the ground there)
export const PENS = [placed('pen1', [66, 88], { id: 'pen1', x: 66, z: 88 })];   // (overnight 2026-12-05: pen2 went with the old Practice Pages) the pen's middle cell (3 x 3 inside glass 3 high); the bowl 5 east, the case 8 east
export const SHELF = null; // (was { id: 'iceshelf', x: 106, z: 53, h: 7, bowl: [111, 53], case: { x: 115, z: 53 } }: a 1 x 1 ice pillar h tall, the bowl east of it, the case east of the bowl; overnight 2026-12-05: one natural spot per ability, the pen)
export const HUTS = []; // (was clockhut1 { x: 120, z: 51, door: 's' } and clockhut2: 5 x 5 plank huts, the clock door in one wall; overnight 2026-12-05: Rewind's natural spot is the clock plank on the Cloud Stairs)
// the clock plank: off the Cloud Stairs' top (zapsprint.js SKY.plat, x 175..179), east over a 14 gap to a little cloud islet
const SKY_AT = shiftOf('sky', [154, 31]); // (the Cloud Stairs' group moves as one: zapsprint.js SKY)
export const SPAN = moveBy({ id: 'clockspan', x0: 180, x1: 193, z0: 31, z1: 33, islet: { x0: 194, x1: 197, z0: 30, z1: 34 }, back: [177.5, 32.5, -Math.PI / 2], plat: { x0: 175, x1: 179, z0: 30, z1: 34 } }, SKY_AT[0], SKY_AT[1], { xz: ['back'] });
// the Clock Bridge: 21 stairs east from (stairs.x, z0) up to the landing (TOP), four planks `len` long, far end first `sp` apart, the islet
// (east of the Sluice Gate: the stairs rise north, the bridge runs east over the cave hill's slope; far from Zap's ice cliff, so no long jump
// reaches it)
// `leads`: how long after you step onto the landing each plank falls (plank 0 the nearest: it falls at once, then the far end and the rest
// in a jumble; found by a search with the bots, tests/waysbots.mjs runRewind: a mixed order makes you read each plank's hand)
export const BRIDGE = placed('clockbridge', [152, 91], { id: 'clockbridge', stairs: { x0: 152, z: 114 }, z0: 91, z1: 93, landing: { x0: 152, x1: 154 }, x0: 155, planks: 5, len: 4, leads: [0, 1.5, 2.5, 1, 0.5], islet: { x0: 175, x1: 179, z0: 90, z1: 94 }, back: [153.5, 94.5, 0] }, { xz: ['back'] });
// the Glass Maze: x0 its west edge, z its slot (glass at z + 1, the back at z - 1), 5 x 4 cells of 2 x 2 with walls of 1 between
export const MAZE = placed('glassmaze', [64, 100], {
  id: 'glassmaze', x0: 64, z: 100, cols: 5, rows: 4,
  path: [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [2, 2], [3, 2], [3, 3], [4, 3]], // (the gold cup's cell is entered from the side: it has a floor)
  dead: [[[2, 0], [3, 0]], [[3, 0], [4, 0]], [[4, 0], [4, 1]], [[4, 1], [3, 1]], [[0, 2], [1, 2]], [[3, 2], [4, 2]]], // (dead ends off the way)
  // shutters: in the passage between two cells, sliding into the wall beside it; open `open` s, then shut over `move` s, shut `shut` s
  shutters: [{ a: [2, 0], b: [2, 1], phase: 3.0 }, { a: [3, 3], b: [4, 3], phase: 0.2 }], // (phases on the maze's clock: a stone rushed through meets both shut)
  open: 1.2, move: 0.3, shut: 1.6,
  case: { x: 82, z: 104 }, stand: [72, 108],
}, { xz: ['stand'] });
export const SHUTTER_PERIOD = MAZE.open + MAZE.shut + 2 * MAZE.move;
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
  if (SHELF) { const S = SHELF, g = heightAt(S.x + 0.5, S.z + 0.5);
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
    L.stones.push({ id: BUBBLE.id, home: { x: goal.x + 0.5, y: goal.y + 1 - BUBBLE.r - 0.03, z: goal.z }, maze: true, bubble: true, out: { x: start.x, y: start.y, z: start.z }, friend: 'glassmaze' }); // B2: Puzzlet's bubble (after the stone: `find(q => q.maze)` is the stone)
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
    L.ring = { x: plankX(R.planks - 1) + RING.dx, y: TOP + RING.dy, z: R.z1 + 1 + RING.dz, friend: 'clockbridge' }; // B2: Ringaling, stopped in the air beside the last plank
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
    for (const G of this.groups) for (const C of G.things) C.G = G;
    this.maze = L?.maze ?? null;
    this.held = null;
    this.help = new WaysHelp(); // B2 (step E): 'glassmaze' = the shutters' clock, 'clockbridge' = the planks' clock (wayshelp.js)
    this.ring = L?.ring ? { ...L.ring, state: 'frozen', from: 0 } : null; // B2: Ringaling ('frozen' | 'winding' | 'free')
    this.freed = new Set(); // B2: the rescued friends' ids (the game sets them from the save: setFreed)
    this.reset();
  }
  // everything back as built (a new run on the same world: a reload of the live part, each bot try)
  reset() {
    for (const S of this.stones) { S.pos = { ...S.s.home }; S.state = S.s.bubble && this.freed.has(S.s.friend) ? 'free' : 'rest'; S.vy = 0; S.bowl = null; }
    if (this.ring) this.ring.state = this.freed.has(this.ring.friend) ? 'free' : 'frozen';
    for (const B0 of this.bowls) { B0.stone = null; if (B0.open) this.shutCase(B0); B0.open = false; for (const [x, y, z] of B0.b.case.front) this.set(x, y, z, B0.b.case.block ?? B.GLASS); }
    for (const G of this.groups) this.heal(G);
    for (const S of this.stones) if (S.fixed) this.fix(S.s.id, true); // (2026-12-11, Toytown: a step done stays done)
    this.held = null;
  }
  // the maze's own clock: from when its stone was last lifted out of its start cup (so the shutters always meet a stone rushed straight
  // through at the same moment: shut)
  mazeT() { return this.help.clock('glassmaze', this.t) - (this.mazeC0 ?? 0); } // (B2: through wayshelp: = t - t0 on Normal with no misses)
  get bridgeT() { return this.help.clock('clockbridge', this.t); } // B2: the Clock Bridge's own clock (its planks' hands; = t on Normal with no misses)
  tOf(C) { return C.c.group === BRIDGE.id ? this.bridgeT : C.G?.g.help ? this.help.clock(C.G.g.help, this.t) : this.t; } // a clockwork thing's clock (2026-12-11: a 'run' group's own, `help`)
  // 2026-12-11 (Toytown, a step done for good): a stone sits in its bowl for good (its case open, it can't be lifted out), or not
  fix(id, on) {
    const S = this.stones.find(q => q.s.id === id), B0 = this.bowls.find(q => q.b.id === id);
    if (!S || !B0) return;
    S.fixed = !!on;
    if (on) { if (this.held === S) this.held = null; S.pos = { x: B0.b.x, y: B0.b.y, z: B0.b.z }; S.state = 'rest'; S.vy = 0; S.bowl = B0; B0.stone = S; B0.open = true; for (const [x, y, z] of B0.b.case.front) this.set(x, y, z, B.AIR); }
    else if (S.bowl) { this.leaveBowl(S); S.pos = { ...S.s.home }; }
  }
  // 2026-12-11 (Toytown): a group's clockwork stands still and open for good (`off`: its step is done), or works again
  setOff(id, off) { const G = this.groups.find(q => q.g.id === id); if (!G) return; G.off = !!off; this.heal(G); }
  // B2: the endings. setFreed: from the save (a load, "Start this world over"); isFreed
  setFreed(id, on) {
    if (on) this.freed.add(id); else this.freed.delete(id);
    for (const S of this.stones) if (S.s.bubble && S.s.friend === id) { if (this.held === S) this.held = null; S.pos = { ...S.s.home }; S.state = on ? 'free' : 'rest'; }
    if (this.ring?.friend === id) this.ring.state = on ? 'free' : 'frozen';
  }
  isFreed(id) { return this.freed.has(id); }
  nearRing(pos) { const g = this.ring; return !!g && !!pos && Math.hypot(pos.x - g.x, pos.z - g.z) <= RING.near && pos.y > TOP + 0.5 && pos.y < TOP + 3.5; }
  ringAim(eye, dir, reach) { const g = this.ring; if (!g || g.state !== 'frozen') return null; const h = aimBall(eye, dir, g, RING.r, reach ?? REWIND.reach); return h ? { ...h, target: g } : null; }
  shutters(t = this.mazeT()) { const M = this.maze; return M ? M.shutters.map((_, k) => shutterBox(k, t, M.g, M)) : []; }
  boxesNear(S) { return S.s.maze ? this.shutters() : S.s.boxes ? S.s.boxes(this.stoneClock(S)) : []; } // (2026-12-11: a stone's own moving things, Toytown's pendulum)
  // 2026-12-11: the clock of a stone's own moving things (Toytown's pendulum): it starts when the stone is lifted off its home, so a stone
  // rushed straight over always meets them at the same moment (like the Glass Maze's shutters); its place's kind help clock (`help`)
  stoneClock(S) { const id = S.s.help ?? S.s.id; return this.help.clock(id, this.t) - (S.c0 ?? 0); }
  // what the big button would do now. -> { kind: 'lift' | 'drop' | 'rewind', word, target } or null
  aimed(p, abilities) { return this.aimedRay(p.eyePos, p.forward, abilities); }
  aimedRay(eye, dir, abilities, reach) {
    const can = a => (abilities || []).includes(a);
    if (this.held && can('lift')) return { kind: 'drop', word: 'Drop!', target: this.held };
    const pref = h => (h.kind === 'stone' ? can('lift') && h.target.state === 'rest' : can('rewind') && this.canRewind(h.target));
    const hit = this.pick(eye, dir, reach, pref), ring = can('rewind') ? this.ringAim(eye, dir, reach) : null; // (B2: Ringaling)
    if (ring && (!hit || !pref(hit) || ring.off === 0 || angleOf(ring) < angleOf(hit))) return { kind: this.nearRing(this.me) ? 'ring' : 'ringfar', word: 'Rewind!', target: ring.target, t: ring.t, off: ring.off };
    if (!hit) return null;
    if (hit.kind === 'stone') return can('lift') && hit.target.state === 'rest' ? { kind: 'lift', word: 'Lift!', target: hit.target, t: hit.t, off: hit.off } : null;
    return can('rewind') && this.canRewind(hit.target) ? { kind: 'rewind', word: 'Rewind!', target: hit.target, t: hit.t, off: 0 } : null;
  }
  // the float stone or clockwork thing on the ray (glass is see-through): the nearest one `pref` likes (one you can act on: the ray to the
  // bridge's far plank passes over the near ones), else the nearest. -> { kind: 'stone' | 'clock', target, t } or null
  pick(eye, dir, reach, pref = () => false) {
    const hits = [];
    for (const S of this.stones) { // (owner 2026-12-05: a float stone is small: aimed at with the aim rule's slack, aimrule.js)
      if (S.state === 'free' || S.fixed) continue; // (B2: a popped bubble; 2026-12-11: a cog fixed in its socket)
      const h = aimBall(eye, dir, S.pos, FLOAT.r + 0.15, reach ?? (S.s.bubble ? BUBBLE.reach : FLOAT.reach)); // (B2: the bubble is high up: a longer reach)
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
  canRewind(C) { return C.state === 'down' && this.tOf(C) - C.last < REWIND.back - REWIND.replay; }
  // the big button (abilities = the creature you are's). -> true when it did something
  use(p, abilities) { return this.act(this.aimed(p, abilities), p); }
  useRay(eye, dir, abilities, reach, p) { return this.act(this.aimedRay(eye, dir, abilities, reach), p); }
  // a press at a thing by someone who can't: the why line once (wobblelive.js); true when it was one of ours
  why(eye, dir, abilities, reach) {
    const hit = this.pick(eye, dir, reach);
    if (!(abilities || []).includes('rewind') && this.ringAim(eye, dir, reach) && (!hit || hit.off)) { this.events.push({ kind: 'heavy', what: 'ringaling' }); return true; } // (B2)
    if (!hit) return false;
    const need = hit.kind === 'stone' ? 'lift' : 'rewind';
    if ((abilities || []).includes(need)) return false;
    this.events.push({ kind: 'heavy', what: hit.kind === 'stone' ? (hit.target.s.bubble ? 'bubble' : 'float') : 'clock' });
    return true;
  }
  act(a, p) {
    if (!a) return false;
    if (a.kind === 'drop') { this.drop('drop'); return true; }
    if (a.kind === 'lift') {
      const S = a.target;
      if (this.held) this.drop('drop');
      if (S.bowl) this.leaveBowl(S);
      if (S.s.boxes && S.pos.x === S.s.home.x && S.pos.y === S.s.home.y && S.pos.z === S.s.home.z) S.c0 = this.help.clock(S.s.help ?? S.s.id, this.t); // (2026-12-11: its things' clock starts)
      if (S.s.maze && S.pos.x === S.s.home.x && S.pos.y === S.s.home.y && S.pos.z === S.s.home.z) { this.mazeT0 = this.t; this.mazeC0 = this.help.clock('glassmaze', this.t); } // (the maze's clock starts)
      const eye = p?.eyePos ?? { x: S.pos.x, z: S.pos.z + 5 }, dx = S.pos.x - eye.x, dz = S.pos.z - eye.z;
      S.state = 'held'; S.vy = 0; S.off = null; S.liftT = this.t; S.axis = Math.abs(dx) >= Math.abs(dz) ? 'x' : 'z'; S.plane = S.pos[S.axis]; S.from = S.pos.y;
      this.held = S;
      this.events.push({ kind: 'lift', id: S.s.id, x: S.pos.x, y: S.pos.y, z: S.pos.z });
      return true;
    }
    if (a.kind === 'rewind') {
      const C = a.target;
      if (!this.canRewind(C)) return false;
      const tc = this.tOf(C);
      C.state = 'replay'; C.end = tc + REWIND.replay; C.due = C.last + REWIND.back; C.from = tc;
      this.events.push({ kind: 'rewind', id: C.c.id, what: C.c.kind });
      return true;
    }
    if (a.kind === 'ringfar') { this.events.push({ kind: 'ringfar' }); return true; } // (B2: "Too far!")
    if (a.kind === 'ring') { // (B2: the stopped moment starts turning back)
      const g = this.ring;
      if (g.state !== 'frozen') return false;
      g.state = 'winding'; g.from = this.t;
      this.events.push({ kind: 'winding', id: g.friend, x: g.x, y: g.y, z: g.z });
      return true;
    }
    return false;
  }
  drop(why) {
    const S = this.held;
    if (!S) return;
    this.held = null; S.state = 'fall'; S.vy = 0;
    this.events.push({ kind: 'drop', id: S.s.id, why });
    if (S.s.bubble) this.home(S, this.events, 'home'); // (B2: a bubble never falls: it floats back up to where it was stuck)
  }
  home(S, ev, why) {
    if (this.held === S) this.held = null;
    if (S.bowl) this.leaveBowl(S);
    const from = { ...S.pos };
    S.pos = { ...S.s.home }; S.state = 'rest'; S.vy = 0;
    if (why === 'bonk' && S.s.maze) this.help.miss('glassmaze'); // (B2, step E: a bonk in the maze = a miss)
    ev.push({ kind: why, id: S.s.id, x: from.x, y: from.y, z: from.z, bubble: !!S.s.bubble });
  }
  leaveBowl(S) { const B0 = S.bowl; S.bowl = null; if (!B0) return; B0.stone = null; B0.open = false; this.shutCase(B0); this.events.push({ kind: 'empty', id: B0.b.id }); }
  shutCase(B0) { for (const [x, y, z] of B0.b.case.front) this.set(x, y, z, B0.b.case.block ?? B.GLASS); }
  settle(S, ev) { // a stone that came to rest: in a bowl?
    for (const B0 of this.bowls) {
      const b = B0.b;
      const k = b.catchBox; // (2026-12-16, Toytown's cog: a stone that comes to rest anywhere in that box rolls into the bowl)
      const caught = k ? S.pos.x >= k.x0 && S.pos.x <= k.x1 && S.pos.y >= k.y0 && S.pos.y <= k.y1 && S.pos.z >= k.z0 && S.pos.z <= k.z1
        : Math.abs(S.pos.x - b.x) <= FLOAT.catch && Math.abs(S.pos.z - b.z) <= FLOAT.catch && Math.abs(S.pos.y - b.y) <= 0.3;
      if (B0.stone || !caught) continue;
      S.pos.x = b.x; S.pos.z = b.z; S.pos.y = b.y; // (it rolls into the bowl's middle)
      S.bowl = B0; B0.stone = S; B0.open = true;
      for (const [x, y, z] of b.case.front) this.set(x, y, z, B.AIR);
      if (b.goal) this.help.won('glassmaze'); // (B2, step E)
      ev.push({ kind: 'bowl', id: b.id, goal: !!b.goal, x: b.x, y: b.y, z: b.z });
      return;
    }
  }
  heal(G) {
    G.triggered = false; G.won = false;
    for (const C of G.things) { C.state = 'armed'; C.due = null; C.last = null; C.end = null; this.cells(C, true); }
  }
  cells(C, up) { for (const [x, y, z] of C.c.cells) this.set(x, y, z, up ? C.c.upId : C.c.downId); }
  step(p, dt) {
    const ev = this.events; this.events = [];
    this.me = p.pos; // (B2: where you are, for Ringaling's reach)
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
      if (this.t - S.liftT < FLOAT.upT) { tx = S.pos.x; tz = S.pos.z; ty = S.from + (S.s.bubble ? -FLOAT.up : FLOAT.up); } // (it floats up first; B2: a bubble stuck under the cap comes down off it)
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
        if (S.s.bubble && Math.hypot(nx - S.s.out.x, ny - S.s.out.y, nz - S.s.out.z) < BUBBLE.out) { // (B2: down at the start cup: it pops, Puzzlet is free)
          this.held = null; S.state = 'free'; this.freed.add(S.s.friend); this.help.won('glassmaze');
          ev.push({ kind: 'freed', id: S.s.friend, x: nx, y: ny, z: nz });
          return;
        }
      }
    }
    for (const S of this.stones) {
      if (S.state === 'held' || S.state === 'free' || S.fixed) continue; // (B2: a freed bubble is gone for good)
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
    const pos = p.pos, back = REWIND.back;
    for (const G of this.groups) {
      if (G.g.kind === 'run') { this.stepRun(G, p, ev); continue; } // (2026-12-11: Toytown's Toppling Tunnel)
      const g = G.g, t = g.kind === 'bridge' ? this.bridgeT : this.t; // (B2: the bridge's planks on their own clock)
      // what sets a group off (it is already too late when you get there)
      if (!G.triggered) {
        let go = false;
        if (g.kind === 'hut') {
          const r = g.room, inside = pos.x >= r.x0 - 0.3 && pos.x < r.x1 + 1.3 && pos.z >= r.z0 - 0.3 && pos.z < r.z1 + 1.3;
          go = !inside && Math.hypot(pos.x - g.door.x, pos.z - g.door.z) < REWIND.near && Math.abs(pos.y - (g.g + 1)) < 3 && (pos.x - g.door.x) * g.face[0] + (pos.z - g.door.z) * g.face[1] > 0;
        } else if (g.kind === 'span') { const P = SPAN.plat; go = pos.y > TOP + 0.5 && pos.y < TOP + 3 && pos.x >= P.x1 - 2.2 && pos.x < SPAN.x0 + 0.5 && pos.z >= P.z0 && pos.z < P.z1 + 1; }
        else if (g.kind === 'bridge') { const R = BRIDGE; go = pos.y > TOP + 0.5 && pos.y < TOP + 3 && pos.x >= R.landing.x0 && pos.x < R.landing.x1 + 1 && pos.z >= R.z0 && pos.z < R.z1 + 1; }
        if (go) { G.triggered = true; for (const C of G.things) { C.state = 'up'; C.due = C.c.near != null ? Infinity : t + C.c.lead; } /* (2026-12-11: `near` = it waits until you come that close) */ ev.push({ kind: 'trigger', id: g.id }); }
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
          if (g.kind === 'bridge') this.help.miss('clockbridge'); // (B2, step E: a fall = a miss)
          continue;
        }
        const mid = g.kind === 'span' ? { x: (SPAN.plat.x0 + SPAN.plat.x1 + 1) / 2, z: (SPAN.plat.z0 + SPAN.plat.z1 + 1) / 2 } : { x: (BRIDGE.landing.x0 + BRIDGE.landing.x1 + 1) / 2, z: (BRIDGE.z0 + BRIDGE.z1 + 1) / 2 };
        const isle = g.kind === 'span' ? SPAN.islet : BRIDGE.islet, onIsle = pos.x >= isle.x0 && pos.x < isle.x1 + 1 && pos.z >= isle.z0 && pos.z < isle.z1 + 1 && pos.y > TOP - 1;
        if (g.kind === 'bridge' && G.triggered && onIsle && !G.won) { G.won = true; this.help.won('clockbridge'); } // (B2, step E: across)
        if (g.kind === 'bridge' && G.triggered && onIsle && this.ring?.state === 'frozen') { // (B2: waiting on the islet for Ringaling: a last plank gone too late comes back and falls again, so a slow player is never stuck)
          const L4 = G.things[G.things.length - 1];
          if (L4.state === 'down' && t - L4.last >= back) { L4.state = 'up'; L4.due = t + RING.again; this.cells(L4, true); ev.push({ kind: 'back', id: L4.c.id }); }
        }
        if (G.triggered && !over && !onIsle && (Math.hypot(pos.x - mid.x, pos.z - mid.z) > (g.kind === 'span' ? 8 : 6) || pos.y < TOP - 1)) this.heal(G);
      }
    }
    // B2: Ringaling's stopped moment turning back: stay by it (on the last plank) for RING.cast; a fall or stepping away stops it
    const Rg = this.ring;
    if (Rg?.state === 'winding') {
      if (!this.nearRing(pos)) { Rg.state = 'frozen'; ev.push({ kind: 'ringlost' }); }
      else if (this.t - Rg.from >= RING.cast) { Rg.state = 'free'; this.freed.add(Rg.friend); this.help.won('clockbridge'); ev.push({ kind: 'freed', id: Rg.friend, x: Rg.x, y: Rg.y, z: Rg.z }); }
    }
  }
  // 2026-12-11 (Toytown): a group of kind 'run': clockwork things along a way. Stepping into `trigger` sets them off (each `lead` s
  // later it happens); a thing that happens while you stand in it (`crush`) or that you were too late for (`late` s after its turn back
  // ran out, while you are in the `area`) puffs you back to `back` [x, y, z, yaw] and the group is as built again; reaching `end` = done
  // (a 'won' event); walking out of the area heals it. `off` (the step done for good): never set off.
  stepRun(G, p, ev) {
    const g = G.g, pos = p.pos, t = this.help.clock(g.help, this.t), back = REWIND.back, inB = (b, pad = 0) => pos.x >= b.x0 - pad && pos.x < b.x1 + 1 + pad && pos.z >= b.z0 - pad && pos.z < b.z1 + 1 + pad && pos.y < g.g + 5;
    if (G.off) return;
    const puff = why => {
      const b = g.back;
      p.pos.set(b[0], b[1], b[2]); p.vel?.set?.(0, 0, 0); if (p.yaw != null) p.yaw = b[3]; p.climbing = false;
      this.heal(G); this.help.miss(g.help); G.why = why; G.puffs = (G.puffs ?? 0) + 1; // (toytownlive.js says why)
      ev.push({ kind: 'puffed', id: g.id, why, x: b[0], y: b[1], z: b[2] });
    };
    if (!G.triggered && inB(g.trigger)) { G.triggered = true; G.won = false; for (const C of G.things) { C.state = 'up'; C.due = C.c.near != null ? Infinity : t + C.c.lead; } /* (2026-12-11: `near` = it waits until you come that close) */ ev.push({ kind: 'trigger', id: g.id }); }
    if (!G.triggered) return;
    for (const C of G.things) {
      if (C.state === 'up' && C.due === Infinity) { const b = C.c.box, dx = Math.max(b.x0 - pos.x, 0, pos.x - b.x1 - 1), dz = Math.max(b.z0 - pos.z, 0, pos.z - b.z1 - 1); if (Math.hypot(dx, dz) < C.c.near) C.due = t + (C.c.lead ?? 0); }
      if (C.state === 'replay' && t >= C.end) {
        if (t < C.due) { C.state = 'up'; this.cells(C, true); ev.push({ kind: 'back', id: C.c.id }); }
        else { C.state = 'down'; C.last = C.due; }
      }
      if (C.state === 'up' && t >= C.due) {
        if (g.crush && C.c.cells.some(([x, y, z]) => p.overlapsBlock?.(x, y, z) ?? (Math.floor(pos.x) === x && Math.floor(pos.z) === z))) { puff('crush'); return; }
        C.state = 'down'; C.last = Math.max(C.due, t - 0.05); this.cells(C, false);
        ev.push({ kind: 'happen', id: C.c.id, what: C.c.kind, k: C.c.k ?? 0, x: (C.c.box.x0 + C.c.box.x1) / 2, y: C.c.box.y0, z: (C.c.box.z0 + C.c.box.z1) / 2 });
      }
      if (C.state === 'down' && !C.lateSaid && t - C.last >= back) { C.lateSaid = true; ev.push({ kind: 'late', id: C.c.id }); }
      if (C.state !== 'down') C.lateSaid = false;
    }
    if (inB(g.end)) { this.heal(G); this.help.won(g.help); ev.push({ kind: 'won', id: g.id }); return; } // (healed: it waits, not set off, until you step in again)
    if (!inB(g.area)) { this.heal(G); return; }
    // too late: a thing ahead of you (along `dir`) down past its turn back (it can never be turned back now): puffed back
    const d = g.dir ?? [-1, 0], ahead = C => ((C.c.box.x0 + C.c.box.x1) / 2 - pos.x) * d[0] + ((C.c.box.z0 + C.c.box.z1) / 2 - pos.z) * d[1] > 0;
    const stuck = G.things.some(C => C.state === 'down' && ahead(C) && t - C.last >= back + (g.late ?? 0));
    if (stuck) puff('late');
  }
  // a clockwork thing's hand: how far round (0..1; 1 = the top: it happens) and how it looks ('still' | 'run' | 'ghost' | 'late')
  dial(C) {
    const t = this.tOf(C), back = REWIND.back;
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
      ring: this.ring?.state ?? null, freed: [...this.freed], help: this.help.info(), // (B2)
    };
  }
}
