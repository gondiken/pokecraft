// Chapter 3, plans/chapter3-main.md section 3: THE BIG KNOT, the last journey (after Scribble Castle, Clockwork Toytown and Windy Heights).
// Data and terrain, pure, Node-runnable (no wobbleland.js import: wobbleland.js imports this file). First version 2026-12-12 (GUESS marks
// what the plan did not say).
//
// The Scribble's own tangle, south-east of the castle's foot, dug down into its thorny hills (pagelands.js KNOT_YARDS: the yards' floors
// at 10, their walls ice from 21 like every closed wall, the hills 33 and more: over the wings' cloud ceiling 26). One step from each
// journey before it, every one through the SHARED rules (no new rule):
//   0  THE THORN GATE  a hedge of thorns in the castle's foot's east wall (x 251..253): it unravels once the three big knots are free
//                      (Scribble Castle 27, Toytown 32, Windy Heights 35). GUESS: the plan only said "the finale".
//   1  SENSE           from the Thorn Yard (patch 36) hidden stones run south over the Ink Pit (sneaksense.js' hush bridge, turned
//                      south: Echo! / Sense! shows them a moment, each holds you only a moment, a fall puffs you back). The ink pulls
//                      fliers down (bigknotrun.js `wind`), the pit's walls are ice from the bottom (no crawling round it).
//   2  REWIND          from the Ink Ledge a tunnel west through the hill: its thorn gates topple shut as you come (liftrewind.js'
//                      group kind 'run', as Toytown's Toppling Tunnel: Rewind! turns one back; too late or under it = puffed back).
//   3  UP              in the Nest Yard a stone crag (any climber grips stone) and a fan (zapsprint.js: Zap! its coil, its wind carries
//                      anyone up) up to the flattened hilltop at 33 (Scribble Castle's two ways up, again).
//   4  THE NEST        the last knot (patch 37: a Notquite Grumble, GUESS) on the hilltop; then the ending (bigknotlive.js ENDING: GUESS,
//                      Alper's card: "Fight, then the Wizard draws it").
// bigknotrun.js keeps the gate, the ink, the pit's catch and which steps are done (keys `pw:wobble:knot:<step>`, saved at once by
// bigknotlive.js); bigknotlive.js draws the gate's thorns, the ink and says the words.
import { B } from './blocks.js';
import { KNOT_YARDS } from './pagelands.js';
import { addCampFriend } from './campfriends.js';

export const KNOT_BASE = 10;                     // the yards' floor (you stand at 11)
export const STEPS = ['sense', 'rewind', 'up'];
export const knotKey = step => `pw:wobble:knot:${step}`;
export const KNOT_KNOT_KEY = 'pw:wobble:patch37';
export const GATE_NEEDS = ['pw:wobble:patch27', 'pw:wobble:patch32', 'pw:wobble:patch35']; // the three big knots (GUESS)
export const PROP = B.HOUSE_PROP;
// The ending (Alper chose it 2026-12-12: "Fight, then the Wizard draws it"; bigknotlive.js ENDING says the words): the Scribble, its knot undone,
// is a Notquite the Wizard never finished; he finishes drawing it and it waits at Inkpot Camp (not your team).
export const SCRIBBLE_KEY = 'pw:wobble:scribble';
addCampFriend({ id: 'scribble', key: SCRIBBLE_KEY, species: 'notquite', name: 'The Scribble', spot: [4, -13],
  line: 'I only wanted to be finished. Now I am! Sorry about the mess.', thanks: 'The Scribble waits for you at Inkpot Camp, all drawn in at last.' });
const inB = (b, x, z) => x >= b.x0 && x < b.x1 + 1 && z >= b.z0 && z < b.z1 + 1;
export const YARDS = KNOT_YARDS;

// 0 the Thorn Gate: cells x0..x1 (the knot's 3 thick west wall), z0..z1, y 11..11+h-1; HEDGE while shut (fixed: nobody breaks it)
export const GATE = { x0: 251, x1: 253, z0: 236, z1: 240, h: 6, block: B.HEDGE };
export const gateOpen = beaten => { const has = new Set(beaten || []); return GATE_NEEDS.every(k => has.has(k)); };
// 1 the Ink Pit (cells; air from `y0` up, its floor of ink at y0 - 1) and the hidden stones over it: a hush bridge turned south round its
// lift cell (sneaksense.js turnRect: turn 1 = east becomes south). Its landing (x 276..278, z 248..250) is the Thorn Yard's floor, its
// islet (x 272..281, z 279..282) the Ink Ledge's
export const PIT = { x0: 272, x1: 281, z0: 251, z1: 278, y0: 3 };
export const SENSE = { id: 'knotsense', lift: [277, 247], turn: 1, top: KNOT_BASE, cols: 14, lane: [243, 252], turns: 6, seedX: 277, noLift: true, knot: true, help: 'knotsense', yaw: Math.PI, g: KNOT_BASE };
export const INK = { pull: -9, catchY: KNOT_BASE - 1, back: [277.5, KNOT_BASE + 1, 246.5, Math.PI] }; // (fliers over it sink; anyone below catchY is puffed back)
export const inPit = (x, z) => x >= PIT.x0 && x < PIT.x1 + 1 && z >= PIT.z0 && z < PIT.z1 + 1;
// 2 the Thorn Gates: a tunnel x0..x1 (z0..z1, h high) through the hill from the Ink Ledge west into the Nest Yard; gates at `gates` (x),
// each topples shut when you come within `near`; `back` = where a puff puts you (at its east mouth, looking west)
export const ARCH = { x0: 250, x1: 267, z0: 296, z1: 297, h: 3, gates: [264, 260, 256, 252], near: 3, leads: [0, 0, 0, 0], block: B.HEDGE,
  back: [269.5, KNOT_BASE + 1, 297.0, Math.PI / 2], late: 0.8 };
// 3 up to the Nest: the crag (stone 11..33, a stone-brick top) and the fan beside it (its grate in the floor, its coil east of it)
export const CRAG = { x0: 226, x1: 228, z0: 286, z1: 288, top: YARDS.nest.floor };
export const FAN = { x: [231, 232], z: [287, 288], coil: [233, KNOT_BASE + 1, 288], top: YARDS.nest.floor + 2 };
// The patches (append-only ids; wobbleland.js PATCHES): one in the Thorn Yard, the last knot in the Nest. `after`: open only once the
// Thorn Gate is (wobbleland.js openPatches). GUESS: the monsters (the Scribble's own: Doodle creatures and paper ones) and the Grumble.
export const KNOT_PATCHES = [
  { id: 36, x: 290, z: 236, y: KNOT_BASE + 1, size: 'tangle', region: 'knot', step: 4, after: GATE_NEEDS, species: ['nibling', 'sketchkit', 'darto'], pot: 0x6a5a8a },
  { id: 37, x: 230, z: 270, y: YARDS.nest.floor + 1, size: 'knot', region: 'knot', after: GATE_NEEDS, species: ['graphitan', 'outlynx', 'rubbadub'], grumble: 'notquite', last: true, pot: 0x2a2140 },
];

// how far along the journey a point is (the guide): 0 outside, 1 the Thorn Yard, 2 the Ink Ledge (and the tunnel), 3 the Nest Yard, 4 the Nest
export function legOf(p) {
  const x = Math.floor(p.x), z = Math.floor(p.z), Y = YARDS;
  if (inB(Y.nest, x, z) && p.y > Y.nest.floor - 0.5) return 4;
  if (inB(CRAG, x, z) && p.y > CRAG.top - 0.5) return 4;
  if (inB(Y.nestyard, x, z)) return 3;
  if (inB(Y.ledge, x, z) || (x >= ARCH.x0 && x <= ARCH.x1 && z >= ARCH.z0 && z <= ARCH.z1)) return 2;
  if (inB(Y.thorn, x, z) || inPit(x, z) || (x >= GATE.x0 && x <= GATE.x1 && z >= GATE.z0 && z <= GATE.z1)) return 1;
  return 0;
}
export const inKnot = p => legOf(p) > 0;
const LEG_OF_PATCH = { 36: 1, 37: 4 };
// The guide (wobbleland.js wobbleAim, destinations.js): the next point on the way from p to the patch q (pure). `outside(p)` = the way
// to the castle's foot (bumpyhills.js hillsRoute, handed in: this file never imports it). -> { x, z, label, here }
export function knotRoute(p, q, outside, gate = true) {
  const from = legOf(p), to = LEG_OF_PATCH[q.id] ?? 1, G = { x: GATE.x0 - 1.5, z: (GATE.z0 + GATE.z1 + 1) / 2 };
  if (from === to) return { here: true, x: q.x + 0.5, z: q.z + 0.5, label: q.size === 'knot' ? '✏️ Knot' : '✏️ Tangle' };
  if (from === 0) {
    const foot = p.x >= 210 && p.x < 251 && p.z >= 221 && p.z < 255 && p.y < 20;
    if (!foot) return { ...outside(p), label: outside(p).label ?? '🧶 The Big Knot' };
    return gate ? { x: G.x + 3, z: G.z, label: '🧶 The Thorn Gate' } : { x: G.x, z: G.z, label: '🧶 Free the three big knots first' };
  }
  const fwd = to > from;
  const WAY = {
    1: [{ x: SENSE.lift[0] + 0.5, z: SENSE.lift[1] + 0.5, label: '🔊 The hidden stones' }, { x: GATE.x0 - 1, z: G.z, label: '🧶 Out of the gate' }],
    2: [{ x: ARCH.x1 + 2, z: ARCH.z0 + 1, label: '⏪ The Thorn Gates' }, { x: 277, z: 281, label: '🔊 Back over the pit' }],
    3: [{ x: FAN.coil[0] + 1.5, z: FAN.coil[2] + 0.5, label: '🧗 Up to the Nest' }, { x: ARCH.x0 - 1, z: ARCH.z0 + 1, label: '⏪ Back through' }],
    4: [null, { x: CRAG.x0 + 1.5, z: CRAG.z0 + 1.5, label: '⬇️ Down' }],
  };
  return WAY[from]?.[fwd ? 0 : 1] ?? { x: q.x + 0.5, z: q.z + 0.5, label: '✏️ Tangle' };
}

// The blocks and the live things (wobbleland.js wobbleLand, after windyLand and BEFORE wayland.js' Trials is made).
export function bigKnotLand(world, put) {
  const things = world.things ??= new Map(), idx = (x, y, z) => world.index(x, y, z), G0 = KNOT_BASE + 1, Y = YARDS;
  const cells = (x0, x1, y0, y1, z0, z1, id) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) put(x, y, z, id); };
  const air = (x, y, z) => world.get(x, y, z) === B.AIR;
  // 0 the Thorn Gate: cut through the wall (hedge where it stands, air above it up to the hill)
  cells(GATE.x0, GATE.x1, G0, G0 + GATE.h - 1, GATE.z0, GATE.z1, GATE.block);
  for (let x = GATE.x0; x <= GATE.x1; x++) for (let z = GATE.z0 - 1; z <= GATE.z1 + 1; z++) put(x, KNOT_BASE, z, B.STONE_BRICKS);
  cells(GATE.x0, GATE.x1, G0 + GATE.h, G0 + GATE.h, GATE.z0 - 1, GATE.z1 + 1, B.STONE_BRICKS);
  // 1 the Ink Pit: dug out of the hill (air from y0 up), ink at its bottom, its walls ice from the bottom up (nobody crawls round it)
  for (let x = PIT.x0; x <= PIT.x1; x++) for (let z = PIT.z0; z <= PIT.z1; z++) {
    for (let y = PIT.y0; y < 48; y++) put(x, y, z, B.AIR);
    put(x, PIT.y0 - 1, z, B.DO_INK);
  }
  for (let x = PIT.x0 - 1; x <= PIT.x1 + 1; x++) for (let z = PIT.z0; z <= PIT.z1; z++) for (let y = PIT.y0 - 1; y < 48; y++) {
    if (inPit(x, z) || air(x, y, z)) continue;
    put(x, y, z, B.ICE);
  }
  for (let x = PIT.x0; x <= PIT.x1; x++) for (const z of [PIT.z0 - 1, PIT.z1 + 1]) for (let y = PIT.y0 - 1; y < KNOT_BASE; y++) put(x, y, z, B.ICE); // (its ends under the yards' floors)
  const SS = world.sneaksense;
  { const sp = { x0: PIT.x0, x1: PIT.x1, z0: Y.thorn.z1 - 2, z1: Y.ledge.z0 + 3 };
    const Lg = { x0: 276, x1: 278, z0: 248, z1: 250 }, I = { x0: PIT.x0, x1: PIT.x1, z0: 279, z1: 282 };
    SS.bridges.push({ ...SENSE, landing: Lg, islet: I, span: sp }); }
  // 2 the Thorn Gates' tunnel: carved through the hill (stone floor, glass roof, a light shaft over it), its gates (liftrewind.js 'run')
  const A = ARCH;
  cells(A.x0, A.x1, KNOT_BASE, KNOT_BASE, A.z0, A.z1, B.STONE_BRICKS);
  cells(A.x0, A.x1, G0, KNOT_BASE + A.h, A.z0, A.z1, B.AIR);
  cells(A.x0, A.x1, G0 + A.h, G0 + A.h, A.z0, A.z1, B.GLASS);
  cells(A.x0, A.x1, G0 + A.h + 1, 47, A.z0, A.z1, B.AIR);
  for (const z of [A.z0 - 1, A.z1 + 1]) cells(A.x0, A.x1, G0, G0 + A.h, z, z, B.STONE_BRICKS); // (its walls: brick, a climber gets nowhere: the roof is glass)
  for (const z of [A.z0 - 1, A.z1 + 1]) for (let x = A.x0; x <= A.x1; x++) for (let y = G0 + A.h + 1; y < 48; y++) if (!air(x, y, z)) put(x, y, z, B.ICE); // (the light shaft's walls: ice)
  const L = world.liftrewind, gates = [];
  A.gates.forEach((gx, k) => {
    const cs = []; for (let y = G0; y <= KNOT_BASE + A.h; y++) for (let z = A.z0; z <= A.z1; z++) cs.push([gx, y, z]);
    const th = { id: `knotgate${k}`, group: 'knotarch', kind: 'blocks', k, cells: cs, upId: B.AIR, downId: A.block, box: { x0: gx, x1: gx + 1, y0: G0, y1: G0 + A.h, z0: A.z0, z1: A.z1 + 1 }, lead: A.leads[k], near: A.near,
      dial: { x: gx + 1.06, y: G0 + 2.2, z: (A.z0 + A.z1 + 1) / 2, face: [1, 0] } };
    L.clocks.push(th); gates.push(th);
  });
  L.groups.push({ id: 'knotarch', kind: 'run', things: gates, g: KNOT_BASE, help: 'knotarch', late: A.late, knot: true,
    trigger: { x0: A.x0, x1: A.x1, z0: A.z0, z1: A.z1 }, area: { x0: A.x0 - 1, x1: A.x1 + 1, z0: A.z0, z1: A.z1 }, end: { x0: A.x0 - 3, x1: A.x0 - 1, z0: A.z0 - 1, z1: A.z1 + 1 }, back: A.back, crush: true });
  // 3 the crag (stone: climbers grip it) and the fan (a zapsprint.js machine: its wind lifts anyone up to the Nest's edge)
  cells(CRAG.x0, CRAG.x1, G0, CRAG.top - 1, CRAG.z0, CRAG.z1, B.STONE);
  cells(CRAG.x0, CRAG.x1, CRAG.top, CRAG.top, CRAG.z0, CRAG.z1, B.STONE_BRICKS);
  const Z = world.zapsprint, fan = { id: 'knotfan', kind: 'fan', coils: [], cells: [], lamps: [], room: null, full: 8, g: KNOT_BASE, knot: true,
    lift: { x: FAN.x, z: FAN.z, y: [G0, FAN.top] } };
  Z.machines.push(fan);
  for (const x of FAN.x) for (const z of FAN.z) { put(x, KNOT_BASE, z, PROP); fan.cells.push([x, KNOT_BASE, z]); }
  { const [x, y, z] = FAN.coil; put(x, y, z, PROP); things.set(idx(x, y, z), { kind: 'coil', machine: fan.id }); fan.coils.push([x, y, z]); }
  // the "Needs" card's places (abilityplaces.js)
  const places = [
    { id: 'knotsense', needs: 'sense', box: { x0: 275, x1: 279, y0: KNOT_BASE, y1: KNOT_BASE + 4, z0: 247, z1: 250 } },
    { id: 'knotarch', needs: 'rewind', box: { x0: A.x1 - 3, x1: A.x1 + 2, y0: KNOT_BASE, y1: KNOT_BASE + 4, z0: A.z0 - 1, z1: A.z1 + 1 } },
    { id: 'knotcrag', needs: 'climb', box: { x0: CRAG.x0 - 2, x1: CRAG.x1 + 2, y0: KNOT_BASE, y1: KNOT_BASE + 6, z0: CRAG.z0 - 1, z1: CRAG.z1 + 2 } },
  ];
  (world.needPlaces ??= []).push(...places);
  if (world.placeBoxes) for (const q of places) world.placeBoxes.set(q.id, q.box);
  world.bigknot = { gate: GATE, pit: PIT, arch: A, crag: CRAG, fan, yards: Y, places };
  return places;
}
