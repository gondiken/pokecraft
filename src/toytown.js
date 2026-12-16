// Chapter 3, plans/chapter3-main.md section 3: CLOCKWORK TOYTOWN, the second mixed journey (after Scribble Castle). Data and terrain,
// pure, Node-runnable (no wobbleland.js import: wobbleland.js imports this file). First version 2026-12-11 (marked GUESS where the plan
// did not say).
//
// The town fills the page's north-east corner (pagelands.js TOYTOWN: x 224..303, z 0..86; its toy-block wall on the west and south
// sides, the page's edge north and east). Inside, every block that is not a yard, a square or a way is a TOY HOUSE: stacked wool blocks
// up to 29..33, ice from 21 up where it meets the air (the Scribble froze the town's top, like its wall: nobody grips ice, and the wings'
// cloud ceiling 26 is under every roof). So the only ways from one yard to the next are the five steps, in this order:
//   0  The gate (in the west wall, from Doodle Downs) opens into the GATE YARD (patches 28, 29).
//   1  SNEAK  Tin Street: a covered street (3 wide, a glass roof) through the houses to the Toy Square. A wind-up LAMP SOLDIER stands in
//             an alcove half way and lights the whole street (one Watcher with a long, wide light: sneaksense.js' one rule), and two
//             wind-up MARCHERS walk up and down it. Anyone who is not a sneaker is seen at once; a sneaker who walks is seen only within
//             SNEAK.near of a soldier, so it must step into the street's pockets as a marcher passes. Running = seen.
//   2  ZAP    The Tin Tram: a tram waits at its stop in the TOY SQUARE (patch 30) in front of a tunnel packed with toy blocks. Zap its
//             coil and stand on it: it shoves the blocks aside as it goes (they tumble back in behind it) while its charge lasts
//             (zapsprint.js' rule: a coil fills a machine's charge, it runs while its lamps are lit). Three copper poles in the tunnel's
//             walls: zap each as you pass or it runs down in the dark and you are puffed back to the stop.
//   3  REWIND The Toppling Tunnel: from the DEPOT, a tunnel west through the houses. As you step in, its four gates of toy blocks
//             topple shut, one after another (liftrewind.js' one rule: a clockwork thing happens as you get there; rewind it within
//             its 3 s and it is as it was until its hand comes round again). A gate that topples onto you, or a gate you were too late
//             for, puffs you back to the Depot.
//   4  LIFT   The Gear Yard (patch 31): the clock's last cog lies on a pedestal; the gatehouse's portcullis opens only when the cog is in
//             its socket, up behind a window in the square's wall. A brass pendulum swings across the window: lift the cog (the float
//             stone rule) and steer it through between two swings.
//   5  CHARM  The gatehouse: a grumpy Toy Goat (GUESS: the plan says "the grumpy gatekeeper"; a goat is charm.js' biggest grumpy kind)
//             stands in the narrow passage; charm it (a 'big' mood: four hearts, fakes, double takes) and it steps aside.
//   6  The CLOCK SQUARE: the town's knot (patch 32, a Grandtock Grumble). Freed, the big clock ticks again.
// Every step's live things are the shared ability runs' own (they are added to their lists here, before wayland.js' Trials is made), so
// the rules, the button words, the why lines and most drawing are the same as everywhere. Toytown's own run (toytownrun.js) keeps the tram
// and which steps are done (keys `pw:wobble:toytown:<step>`, saved at once); toytownlive.js draws the tram, the pendulum and the clock.
import { B, WOOL } from './blocks.js';
import { TOYTOWN } from './pagelands.js';

export const TOY_BASE = 10;                 // the ground (pagelands.js pageHeight: flat in Toytown); you stand at 11
export const TOY_ICE = 21;                  // (bumpyhills.js ICE_FROM)
export const STEPS = ['sneak', 'zap', 'rewind', 'lift', 'charm'];
export const toyKey = step => `pw:wobble:toytown:${step}`;
export const TOY_KNOT_KEY = 'pw:wobble:patch32';
export const PROP = B.HOUSE_PROP;
const inB = (b, x, z) => x >= b.x0 && x < b.x1 + 1 && z >= b.z0 && z < b.z1 + 1;

// The open places (cells, inclusive). Everything else inside the wall is houses.
export const YARDS = {
  gate: { x0: 227, x1: 252, z0: 36, z1: 83 },   // the Gate Yard (from the gate)
  toy: { x0: 279, x1: 302, z0: 58, z1: 83 },    // the Toy Square (the tram's stop)
  depot: { x0: 279, x1: 302, z0: 1, z1: 22 },   // the Depot (the tram's end, the Toppling Tunnel's mouth)
  gear: { x0: 227, x1: 252, z0: 1, z1: 32 },    // the Gear Yard (the cog, the gatehouse)
  square: { x0: 256, x1: 278, z0: 23, z1: 57 }, // the Clock Square (the knot)
};
// 1 Tin Street (Sneak): x0..x1 along z0..z1 (3 wide), 3 high, a glass roof over it; pockets in its north wall; the lamp soldier's alcove
// in its south wall; the marchers' beats (x) along its middle (z 70.5)
export const STREET = { x0: 253, x1: 278, z0: 69, z1: 71, h: 3, pockets: [[256, 258], [264, 266], [271, 273]], pocketZ: [66, 68],
  lamp: { x0: 264, x1: 266, z0: 72, z1: 74, at: [265.5, 73.5], range: 14, angle: 1.45 },
  marchers: [{ id: 'toymarch1', from: 253.5, to: 262.5, phase: 0 }, { id: 'toymarch2', from: 267.5, to: 277.5, phase: 3.1 }],
  speed: 1.6, pause: 1.0, range: 6,
  start: [250.5, 70.5, -Math.PI / 2] }; // (where a seen one is puffed back to: in the Gate Yard, facing the street)
// 2 the Tin Tram (Zap): its tunnel (x, 2 wide) from the stop (z1) north to the Depot; the tram is `len` long; its coil at the stop; the
// poles' coils in the tunnel's walls (x, y, z); how fast it goes; where it starts (its middle) and ends
export const TRAM = { x0: 295, x1: 296, z0: 23, z1: 57, len: 3, speed: 3.5, from: 59.5, to: 20.5, ahead: 4, behind: 2,
  stopCoil: [298, 11, 59], poles: [[294, 12, 49], [297, 12, 39], [294, 12, 29]], block: WOOL.electric, out: [298.5, 11, 18.5, Math.PI] };
// 3 the Toppling Tunnel (Rewind): x0..x1 along z0..z1 (2 wide, 3 high), gates (x) that topple shut `leads` s after you come within `near`
// of them (GUESS: found with the bots), so walking on always meets a shut gate; `back` = where a puff puts you (in the Depot, facing it)
export const ARCH = { x0: 253, x1: 278, z0: 11, z1: 12, h: 3, gates: [274, 269, 264, 259], near: 3, leads: [0, 0, 0, 0], block: WOOL.time,
  back: [280.5, 11, 12.0, Math.PI / 2], late: 0.8 };
// 4 the cog (Lift): its pedestal (2 x 2, top y), the window in the square's west wall (x, cells z, y), the socket's chamber behind it,
// the pendulum swinging across the window (its middle swings z = z + amp * sin(2 pi t / period); half its width, its height)
export const COG = { pedestal: { x0: 237, x1: 238, z0: 28, z1: 29, top: 12 }, window: { x: 253, z0: 28, z1: 29, y0: 15, y1: 16 },
  chamber: { x0: 254, x1: 254, z0: 28, z1: 29, y0: 15, y1: 16 }, socket: [254.5, 29.0], // (one wide: its east wall keeps the Clock Square shut)
 
  pendulum: { x0: 252.0, x1: 252.6, z: 29.0, amp: 2.4, period: 3.2, phase: 4.8, half: 0.85, y0: 14.6, y1: 17.8, pivot: 22 },
  stand: [241.5, 24.5] };
// 5 the gatehouse (Charm): its passage (x0..x1 at z, 3 high), the portcullis (x0's cells: shut until the cog is in), the goat (x), its nook
export const GATEHOUSE = { x0: 253, x1: 255, z: 28, h: 3, goat: 254, nook: [254, 27] };
// the clock tower in the Clock Square (its face looks west at the square), the gate in the town's wall
export const CLOCK = { x0: 264, x1: 270, z0: 25, z1: 31, top: 44, face: { x: 263, y: 40, z: 28 } };
export const GATE = { x: 224, z0: TOYTOWN.gate.z0, z1: TOYTOWN.gate.z1, h: TOYTOWN.gate.h, out: [222.5, 42.5] };

// The patches (append-only ids; wobbleland.js PATCHES): two in the Gate Yard, one in the Toy Square, one in the Gear Yard, the knot in
// the Clock Square. GUESS: the monsters (toys and clockwork: Metal, Electric, Time, Funfair, Surprise, Cyber, Camo) and `step` 3 (as the
// castle's).
export const TOY_PATCHES = [
  { id: 28, x: 240, z: 50, size: 'tangle', region: 'toytown', step: 3, species: ['tickatin', 'wattwink', 'castlet'], pot: 0xd04848 },
  { id: 29, x: 238, z: 73, size: 'tangle', region: 'toytown', step: 3, species: ['popjack', 'twistpup', 'clickit'], pot: 0x48a0e0 },
  { id: 30, x: 290, z: 72, size: 'tangle', region: 'toytown', step: 3, species: ['nutlet', 'ampup', 'pixbit'], pot: 0xf0c020 },
  { id: 31, x: 238, z: 11, size: 'tangle', region: 'toytown', step: 3, species: ['pendulo', 'flickit', 'cubble'], pot: 0x60c060 },
  { id: 32, x: 267, z: 46, size: 'knot', region: 'toytown', species: ['rivetron', 'jestergrin', 'thundapple'], grumble: 'grandtock', last: true, pot: 0xb07ae0 },
];

// Which part of the town (x, z) is in: a yard's id, 'street', 'tram', 'arch', 'gatehouse', or null (a house, the wall, outside)
export function partAt(x, z) {
  for (const [id, b] of Object.entries(YARDS)) if (inB(b, x, z)) return id;
  if (inB({ x0: STREET.x0, x1: STREET.x1, z0: STREET.pocketZ[0], z1: STREET.lamp.z1 }, x, z)) return 'street';
  if (inB({ x0: TRAM.x0 - 1, x1: TRAM.x1 + 1, z0: TRAM.z0, z1: TRAM.z1 }, x, z)) return 'tram';
  if (inB(ARCH, x, z)) return 'arch';
  if (x >= GATEHOUSE.x0 && x < GATEHOUSE.x1 + 1 && z >= GATEHOUSE.nook[1] && z < GATEHOUSE.z + 1) return 'gatehouse';
  return null;
}
export const inToytown = (x, z) => x >= TOYTOWN.x0 && x < TOYTOWN.x1 + 1 && z >= TOYTOWN.z0 && z < TOYTOWN.z1 + 1;
// how far along the journey a point is (the guide): 0 outside the town, 1 the Gate Yard and the street, 2 the Toy Square and the tram's
// tunnel, 3 the Depot and the Toppling Tunnel, 4 the Gear Yard and the gatehouse, 5 the Clock Square
export function legOf(p) {
  const x = Math.floor(p.x), z = Math.floor(p.z), part = inToytown(x, z) ? partAt(x, z) : null;
  return { gate: 1, street: 1, toy: 2, tram: 2, depot: 3, arch: 3, gear: 4, gatehouse: 4, square: 5 }[part] ?? (inToytown(x, z) ? 1 : 0);
}
const LEG_OF_PATCH = { 28: 1, 29: 1, 30: 2, 31: 4, 32: 5 };
export const legOfPatch = q => LEG_OF_PATCH[q.id] ?? 1;
// The guide (wobbleland.js wobbleAim, destinations.js): the next point on the way from p to the Toytown patch q (pure). Forward through
// each step's way, back the same way. -> { x, z, label }
export function toytownRoute(p, q) {
  const from = legOf(p), to = legOfPatch(q);
  if (from === to) return { x: q.x + 0.5, z: q.z + 0.5, label: q.size === 'knot' ? '✏️ Knot' : '✏️ Tangle' };
  const fwd = to > from;
  const WAY = { // [the way forward out of leg n, the way back out of leg n]
    0: [{ x: GATE.out[0], z: GATE.out[1], label: '🧸 Clockwork Toytown' }, null],
    1: [Math.abs(p.z - 70.5) < 2 && p.x > 246 ? { x: STREET.x1 + 2, z: 70.5, label: '🤫 Sneak down Tin Street' } : { x: STREET.x0 - 1.5, z: 70.5, label: '🤫 Tin Street' }, { x: GATE.out[0], z: GATE.out[1], label: '🚪 The town gate' }],
    2: [{ x: 296, z: 59.5, label: '🚋 The Tin Tram' }, { x: STREET.x1 + 1, z: 70.5, label: '🤫 Tin Street' }],
    3: [{ x: ARCH.x0 - 2, z: 12, label: '⏪ The Toppling Tunnel' }, { x: 296, z: 21, label: '🚋 The Tin Tram' }],
    4: [{ x: GATEHOUSE.x1 + 1.5, z: 28.5, label: '🐐 The gatehouse' }, { x: ARCH.x0 - 1, z: 12, label: '⏪ The Toppling Tunnel' }],
    5: [null, { x: GATEHOUSE.x0 - 1, z: 28.5, label: '🐐 The gatehouse' }],
  };
  return WAY[from]?.[fwd ? 0 : 1] ?? { x: q.x + 0.5, z: q.z + 0.5, label: '✏️ Tangle' };
}

// a house's height and colour (lots of 6 x 6, from a hash: the same for every seed)
const hash = (a, b) => { let h = (Math.imul(a + 0x9e37, 2654435761) ^ Math.imul(b + 0x51ed, 2246822519)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return h >>> 0; };
const HOUSE_WOOL = [WOOL.fire, WOOL.water, WOOL.grass, WOOL.electric, WOOL.pixie, WOOL.mind, WOOL.drake, WOOL.alien];
export const houseTop = (x, z) => 29 + (hash(Math.floor(x / 6), Math.floor(z / 6)) % 5);
const houseWool = (x, z) => HOUSE_WOOL[hash(Math.floor(x / 6) + 7, Math.floor(z / 6) + 3) % HOUSE_WOOL.length];

// The blocks and the live things (wobbleland.js wobbleLand, after waysLand and BEFORE wayland.js' Trials is made: the shared runs read
// their lists when they are made). The shared lists must exist (wayland.js waysLand made them).
export function toytownLand(world, put) {
  const W = world.W, air = (x, y, z) => world.data[world.index(x, y, z)] === B.AIR;
  const T = TOYTOWN, G0 = TOY_BASE + 1, cells = (x0, x1, y0, y1, z0, z1, id) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) put(x, y, z, id); };
  const inside = (x, z) => x >= T.x0 + T.wall && x <= T.x1 && z >= T.z0 && z <= T.z1 - T.wall;
  // houses everywhere inside the wall (a white band every fourth block: stacked toy blocks), a roof of another colour
  for (let x = T.x0 + T.wall; x <= T.x1; x++) for (let z = T.z0; z <= T.z1 - T.wall; z++) {
    put(x, TOY_BASE, z, B.PLANKS);
    const top = houseTop(x, z), c = houseWool(x, z);
    for (let y = G0; y <= top; y++) put(x, y, z, y === top ? WOOL.normal : (y - G0) % 4 === 3 ? WOOL.normal : c);
  }
  // the yards and the square: open to the sky, a floor of planks (the square's of stone bricks)
  for (const [id, b] of Object.entries(YARDS)) {
    cells(b.x0, b.x1, G0, 47, b.z0, b.z1, B.AIR);
    for (let x = b.x0; x <= b.x1; x++) for (let z = b.z0; z <= b.z1; z++) put(x, TOY_BASE, z, id === 'square' ? B.STONE_BRICKS : (x + z) % 2 ? B.PLANKS : B.SANDSTONE);
  }
  // the gate: open (owner to decide: GUESS, it is open from the start); its arch is pagelands.js'
  cells(T.x0, T.x0 + T.wall - 1, G0, TOY_BASE + GATE.h, GATE.z0, GATE.z1, B.AIR);
  // 1 Tin Street: the way, its pockets, the lamp soldier's alcove, a glass roof (and an open slot over it up to the sky, walled by
  // houses: daylight in, nobody gets up there)
  const S = STREET;
  cells(S.x0, S.x1, G0, TOY_BASE + S.h, S.z0, S.z1, B.AIR);
  for (const [a, b] of S.pockets) cells(a, b, G0, TOY_BASE + S.h, S.pocketZ[0], S.pocketZ[1], B.AIR);
  cells(S.lamp.x0, S.lamp.x1, G0, TOY_BASE + S.h, S.lamp.z0, S.lamp.z1, B.AIR);
  cells(S.x0, S.x1, TOY_BASE + S.h + 1, TOY_BASE + S.h + 1, S.z0, S.z1, B.GLASS);
  for (const [a, b] of S.pockets) cells(a, b, TOY_BASE + S.h + 1, TOY_BASE + S.h + 1, S.pocketZ[0], S.pocketZ[1], B.GLASS);
  cells(S.lamp.x0, S.lamp.x1, TOY_BASE + S.h + 1, TOY_BASE + S.h + 1, S.lamp.z0, S.lamp.z1, B.GLASS);
  cells(S.x0 + 1, S.x1 - 1, TOY_BASE + S.h + 2, 47, S.z0, S.z1, B.AIR);
  for (let x = S.x0; x <= S.x1; x++) for (let z = S.pocketZ[0]; z <= S.lamp.z1; z++) put(x, TOY_BASE, z, B.STONE_BRICKS);
  // 2 the tram's tunnel: packed with toy blocks (the tram shoves them aside), a glass roof
  cells(TRAM.x0, TRAM.x1, G0, G0 + 2, TRAM.z0, TRAM.z1, TRAM.block);
  cells(TRAM.x0, TRAM.x1, G0 + 3, G0 + 3, TRAM.z0, TRAM.z1, B.GLASS);
  cells(TRAM.x0, TRAM.x1, G0 + 4, 47, TRAM.z0 + 1, TRAM.z1 - 1, B.AIR);
  for (let z = TRAM.z0 - 2; z <= TRAM.z1 + 3; z++) for (let x = TRAM.x0; x <= TRAM.x1; x++) put(x, TOY_BASE, z, B.STONE_BRICKS); // (its rails' bed)
  // 3 the Toppling Tunnel: open as built (its gates are live blocks), a glass roof, a slot over it
  const A = ARCH;
  cells(A.x0, A.x1, G0, TOY_BASE + A.h, A.z0, A.z1, B.AIR);
  cells(A.x0, A.x1, TOY_BASE + A.h + 1, TOY_BASE + A.h + 1, A.z0, A.z1, B.GLASS);
  cells(A.x0 + 1, A.x1 - 1, TOY_BASE + A.h + 2, 47, A.z0, A.z1, B.AIR);
  for (let x = A.x0; x <= A.x1; x++) for (let z = A.z0; z <= A.z1; z++) put(x, TOY_BASE, z, B.STONE_BRICKS);
  // 4 the cog's pedestal, the window, the socket's chamber
  const C = COG, P = C.pedestal;
  cells(P.x0, P.x1, G0, P.top, P.z0, P.z1, B.STONE_BRICKS);
  cells(C.window.x, C.window.x, C.window.y0, C.window.y1, C.window.z0, C.window.z1, B.AIR);
  cells(C.chamber.x0, C.chamber.x1, C.chamber.y0, C.chamber.y1, C.chamber.z0, C.chamber.z1, B.AIR);
  cells(C.chamber.x0, C.chamber.x1, C.chamber.y0 - 1, C.chamber.y0 - 1, C.chamber.z0, C.chamber.z1, B.STONE_BRICKS);
  // 5 the gatehouse: the passage (portcullis cells at x0 and the goat's cells at goat: live), its nook, a stone arch round its mouths
  const H = GATEHOUSE;
  cells(H.x0, H.x1, G0, TOY_BASE + H.h, H.z, H.z, B.AIR);
  cells(H.nook[0], H.nook[0], G0, TOY_BASE + H.h, H.nook[1], H.nook[1], B.AIR);
  for (const x of [H.x0 - 1, H.x1 + 1]) { put(x, TOY_BASE + H.h + 1, H.z - 1, B.STONE_BRICKS); put(x, TOY_BASE + H.h + 1, H.z, B.STONE_BRICKS); put(x, TOY_BASE + H.h + 1, H.z + 1, B.STONE_BRICKS); }
  // the clock tower (its face looks west over the square: white, the hands are a model in toytownlive.js)
  const K = CLOCK;
  cells(K.x0, K.x1, G0, K.top, K.z0, K.z1, B.STONE_BRICKS);
  for (let k = 1; k <= 4; k++) cells(K.x0 - 1 + k, K.x1 + 1 - k, K.top + k, K.top + k, K.z0 - 1 + k, K.z1 + 1 - k, WOOL.fire);
  for (let dz = -3; dz <= 3; dz++) for (let dy = -3; dy <= 3; dy++) if (Math.hypot(dz, dy) <= 3.2) put(K.face.x, K.face.y + dy, K.face.z + dz, WOOL.normal);
  // the frozen tops: every house block from TOY_ICE up that meets the air is ice (as the town's wall: pagelands.js)
  const ice = [];
  for (let x = T.x0 + T.wall; x <= T.x1; x++) for (let z = T.z0; z <= T.z1 - T.wall; z++) for (let y = TOY_ICE; y <= 33; y++) {
    if (air(x, y, z) || !inside(x, z) || (x >= K.x0 - 1 && x <= K.x1 && z >= K.z0 && z <= K.z1)) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]].some(([dx, dz], i) => i === 4 ? y + 1 < 48 && air(x, y + 1, z) : x + dx >= 0 && x + dx < W && air(x + dx, y, z + dz))) ice.push([x, y, z]);
  }
  for (const [x, y, z] of ice) put(x, y, z, B.ICE);

  /* -- the live things, added to the shared runs' lists -- */
  const things = world.things ??= new Map(), idx = (x, y, z) => world.index(x, y, z);
  // 1 Sneak: the lamp soldier (a watcher that never walks) and the two marchers (sneaksense.js `huts`: the same rule, `zone` = where it
  // watches, `path` = its beat)
  const SS = world.sneaksense, zone = { x0: S.x0 - 1, x1: S.x1 + 1, z0: S.pocketZ[0], z1: S.lamp.z1 };
  const start = [S.start[0], G0, S.start[1], S.start[2]];
  SS.huts.push({ id: 'toylamp', g: TOY_BASE, toy: true, zone, start, watcher: { x: S.lamp.at[0], z: S.lamp.at[1], y: G0, heading: Math.PI, range: S.lamp.range, angle: S.lamp.angle } });
  for (const m of S.marchers) SS.huts.push({ id: m.id, g: TOY_BASE, toy: true, zone, start, watcher: { x: m.from, z: 70.5, y: G0, heading: Math.PI / 2, range: S.range, path: [[m.from, 70.5], [m.to, 70.5]], speed: S.speed, pause: S.pause, phase: m.phase } });
  // 2 Zap: the tram (zapsprint.js machine kind 'tram': its cells are its tunnel's blocks, its run is toytownrun.js'), its coils
  const Z = world.zapsprint, tram = { id: 'toytram', kind: 'tram', coils: [], cells: [], lamps: [], room: null, lift: null, full: 4.0, g: TOY_BASE, toy: true };
  Z.machines.push(tram);
  for (const [x, y, z] of [TRAM.stopCoil, ...TRAM.poles]) { put(x, y, z, PROP); things.set(idx(x, y, z), { kind: 'coil', machine: tram.id }); tram.coils.push([x, y, z]); }
  put(TRAM.stopCoil[0], TRAM.stopCoil[1] + 1, TRAM.stopCoil[2], B.AIR);
  // 3 Rewind: the four gates (liftrewind.js clockwork things of a new group kind 'run': a set-off box, the area, a puff spot, a far end)
  const L = world.liftrewind, gates = [];
  A.gates.forEach((gx, k) => {
    const cs = []; for (let y = G0; y <= TOY_BASE + A.h; y++) for (let z = A.z0; z <= A.z1; z++) cs.push([gx, y, z]);
    const th = { id: `toygate${k}`, group: 'toyarch', kind: 'blocks', k, cells: cs, upId: B.AIR, downId: A.block, box: { x0: gx, x1: gx + 1, y0: G0, y1: G0 + A.h, z0: A.z0, z1: A.z1 + 1 }, lead: A.leads[k], near: A.near,
      dial: { x: gx + 1.06, y: G0 + 2.2, z: (A.z0 + A.z1 + 1) / 2, face: [1, 0] } };
    L.clocks.push(th); gates.push(th);
  });
  L.groups.push({ id: 'toyarch', kind: 'run', things: gates, g: TOY_BASE, help: 'toyarch', late: A.late,
    trigger: { x0: A.x0, x1: A.x1, z0: A.z0, z1: A.z1 }, area: { x0: A.x0 - 1, x1: A.x1 + 1, z0: A.z0, z1: A.z1 }, end: { x0: A.x0 - 3, x1: A.x0 - 1, z0: A.z0 - 1, z1: A.z1 + 1 }, back: A.back, crush: true });
  // 4 Lift: the cog (a float stone; `boxes` = the pendulum), the socket (a bowl; `case.front` = the portcullis, `case.block` its block)
  const port = []; for (let y = G0; y <= TOY_BASE + H.h; y++) port.push([H.x0, y, H.z]);
  for (const [x, y, z] of port) put(x, y, z, B.PLANKS);
  const r = 0.35, pend = C.pendulum;
  L.stones.push({ id: 'toycog', toy: true, home: { x: (P.x0 + P.x1 + 1) / 2, y: P.top + 1 + r, z: (P.z0 + P.z1 + 1) / 2 }, boxes: t => [pendulumBox(t)] });
  // owner 2026-12-16 ("the ball was behind the pendulum but nothing happened"): a cog that comes to rest anywhere past the pendulum (on the
  // window's sill or in the chamber) rolls into the socket; the old 0.7 catch left a cog lying on the sill, and one lying at the sill's
  // edge sat inside the pendulum's swing, so lifting it again bonked it home
  const W0 = C.window, catchBox = { x0: pend.x1 + 0.05, x1: C.chamber.x1 + 1, y0: W0.y0, y1: W0.y1 + 1, z0: W0.z0, z1: W0.z1 + 1 };
  L.bowls.push({ id: 'toycog', x: C.socket[0], y: C.chamber.y0 + r, z: C.socket[1], catchBox, case: { id: 'toycog', front: port, cells: [], block: B.PLANKS } });
  // 5 Charm: the gatekeeper goat in the passage (charm.js: a 'big' mood), its nook north of it
  const CH = world.charm, gc = []; for (let y = G0; y <= TOY_BASE + H.h; y++) gc.push([H.goat, y, H.z]);
  for (const [x, y, z] of gc) put(x, y, z, PROP);
  const goat = { id: 'toygoat', k: 40, group: 'toygate', kind: 'goat', mood: 'big', size: 1.15, toy: true, x: H.goat + 0.5, y: G0, z: H.z + 0.5, yaw: Math.atan2(1, 0), cells: gc,
    aside: { x: H.nook[0] + 0.5, z: H.nook[1] + 0.5, yaw: Math.atan2(-1, 0) } };
  CH.grumps.push(goat);
  CH.groups.push({ id: 'toygate', kind: 'gate', help: 'toygate', inside: { x0: H.x0, x1: H.x1, z0: H.nook[1], z1: H.z }, anchor: { x: H.x0 - 1, z: H.z + 0.5 }, heal: 16, g: TOY_BASE, chest: null, grumps: [goat] });
  // the "Needs" card's places (abilityplaces.js): the street, the tram's stop, the tunnel's mouth, the cog, the gatehouse
  const places = [
    { id: 'toystreet', needs: 'sneak', box: { x0: S.x0 - 2, x1: S.x1, y0: TOY_BASE, y1: TOY_BASE + 4, z0: S.pocketZ[0], z1: S.lamp.z1 } },
    { id: 'toytram', needs: 'zap', box: { x0: TRAM.x0 - 1, x1: TRAM.x1 + 3, y0: TOY_BASE, y1: TOY_BASE + 4, z0: TRAM.z1 + 1, z1: TRAM.z1 + 4 } },
    { id: 'toyarch', needs: 'rewind', box: { x0: A.x0, x1: A.x1 + 2, y0: TOY_BASE, y1: TOY_BASE + 4, z0: A.z0 - 1, z1: A.z1 + 1 } },
    { id: 'toycog', needs: 'lift', box: { x0: P.x0 - 4, x1: P.x1 + 6, y0: TOY_BASE, y1: TOY_BASE + 8, z0: P.z0 - 6, z1: P.z1 + 2 } },
    { id: 'toygate', needs: 'charm', box: { x0: H.x0 - 3, x1: H.x1, y0: TOY_BASE, y1: TOY_BASE + 4, z0: H.z - 2, z1: H.z + 2 } },
  ];
  (world.needPlaces ??= []).push(...places);
  if (world.placeBoxes) for (const q of places) world.placeBoxes.set(q.id, q.box);
  world.toytown = { yards: YARDS, street: S, tram: { ...TRAM, machine: tram }, arch: A, cog: C, gatehouse: H, clock: K, places, gate: GATE };
  return places;
}
// the pendulum's box at time t (its weight swings across the window: z = z + amp sin)
// t = the cog's own clock (liftrewind.js stoneClock: 0 when it is lifted off its pedestal), so a cog dragged straight over at full speed
// meets the weight in the window (`phase`: the weight is in the middle then)
export function pendulumBox(t) {
  const P = COG.pendulum, z = P.z + P.amp * Math.sin(2 * Math.PI * (t - P.phase) / P.period);
  return { x0: P.x0, x1: P.x1, y0: P.y0, y1: P.y1, z0: z - P.half, z1: z + P.half };
}
