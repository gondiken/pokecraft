// Chapter 3, plans/chapter3-main.md section 3: WINDY HEIGHTS, the third mixed journey (after Clockwork Toytown). Data and terrain, pure,
// Node-runnable (no wobbleland.js import: wobbleland.js imports this file). First version 2026-12-11 (marked GUESS where the plan did not say).
//
// Cotton isles float over Clockwork Toytown's frozen roofs (their floor block at WTOP 38: you stand at 39, far over the wings' cloud
// ceiling 26, so wings never get you up here). The way up starts in Toytown's Clock Square, so the town comes first:
//   0  UP      the Windy Crag, a stone pillar in the Clock Square: CLIMB it (any climber grips stone), or ZAP the fan at its foot (a
//              zapsprint.js fan: its wind carries anyone up while it runs) and step onto its top.
//   1  SENSE   from the crag's top, hidden cloud steps lead west to the Kite Isle (sneaksense.js' hush stones: one rule, Echo! / Sense!
//              shows them for a moment, each holds you only a moment, a fall puffs you back to the crag's top and they move).
//   2  SPRINT  from the Kite Isle a tumbling cloud bridge runs east to the Vane Isle (zapsprint.js' tumble bridges: it tumbles down behind
//              you faster than anyone runs but a sprinter; two plank hurdles to jump).
//   3  LIFT    on the Vane Isle the weathervane's arrow lies on a plinth: the Scribble knocked it off, and the wind blows the wrong way.
//              Lift it (liftrewind.js' float stone rule) into the cup on the vane's post, inside a little glass house whose only way in
//              is a round window with a windmill turning in it: thread the arrow between the sails (any touch = Bonk!, it floats home).
//   4  FLY     the arrow back on its post turns the wind: a ribbon of wind now blows south from the Vane Isle to the Knot Isle. Fly into it
//              and ride it: inside it lifts and carries you; out of it, wings over the clouds only glide down (player.js: over the cloud
//              ceiling a flier sinks). The ribbon snakes from side to side: stay in it. Before the arrow is back it blows the other way.
//   5  The Knot Isle: the region's knot (patch 35, a Whaloft Grumble).
// A fall anywhere up here (off an isle, out of the ribbon) puffs you back onto the isle you were last on; a DOWN PAD on every isle (a
// swirl of wind) takes you down to the Clock Square. Every step's live things but the ribbon are the shared ability runs' own (added to
// their lists here, before wayland.js' Trials is made). windyrun.js keeps the ribbon, the falls, the down pads and which steps are done
// (keys `pw:wobble:windy:<step>`, saved at once); windylive.js draws the ribbon, the windmill, the vane and the pads.
import { B } from './blocks.js';
import { YARDS, TOY_PATCHES, toytownRoute, CLOCK } from './toytown.js';

export const WTOP = 38;                          // the isles' floor block (you stand at 39)
export const STEPS = ['sense', 'sprint', 'lift', 'fly'];
export const windyKey = step => `pw:wobble:windy:${step}`;
export const WINDY_KNOT_KEY = 'pw:wobble:patch35';
export const PROP = B.HOUSE_PROP;
const inB = (b, x, z) => x >= b.x0 && x < b.x1 + 1 && z >= b.z0 && z < b.z1 + 1;

// the whole sky place (cells, inclusive; y from WINDY.y0 up): over Toytown
export const WINDY = { x0: 224, x1: 303, z0: 0, z1: 86, y0: 34 };
// 0 the Windy Crag (in the Clock Square's north-west corner, x 256..278, z 23..57: away from the knot's ring round (267, 46), and 5 from
// the clock's face, so nobody gets onto the face from its top): its top is the hidden steps' landing; the fan's grate at its south side,
// its coil beside it; where the down pads put you (on the square's floor, facing the crag)
export const CRAG = { x0: 256, x1: 258, z0: 34, z1: 36, floor: 10, stone: B.STONE };
export const FAN = { x: [256, 257], z: [37, 38], coil: [258, 11, 38], top: WTOP + 2 };
export const DOWN_TO = [259.5, 11, 40.5, Math.PI / 2];
// The clock tower (toytown.js CLOCK) is frosted from the town's ice line up like every house there (a climber on its top could glide
// down onto the Vane Isle); the face stays wool. GUESS: Toytown's own tower was left climbable.
export const FROST = { from: 21 };
// 1 the hidden steps (a hush bridge turned west round its "lift" cell: its landing = the crag's top; `lane` before the turn)
export const SENSE = { id: 'windsense', lift: [259, 35], turn: 2, top: WTOP, cols: 10, lane: [27, 43], turns: 5, seedX: 259, noLift: true, windy: true, help: 'windsense', yaw: Math.PI / 2, g: WTOP };
// the isles (cloud slabs at WTOP; each a list of boxes), where a fall puffs you back to (x, z, yaw), and their down pads (x, z)
export const ISLES = {
  kite: { boxes: [{ x0: 225, x1: 246, z0: 0, z1: 22 }, { x0: 230, x1: 235, z0: 21, z1: 26 }, { x0: 232, x1: 235, z0: 27, z1: 43 }], back: [233.5, 23.5, Math.PI], pad: [226, 1] },
  vane: { boxes: [{ x0: 281, x1: 303, z0: 0, z1: 36 }], back: [284.5, 15.5, -Math.PI / 2], pad: [302, 1] },
  knot: { boxes: [{ x0: 279, x1: 303, z0: 58, z1: 86 }], back: [291.5, 59.5, 0], pad: [302, 85] },
};
// 2 the tumble bridge (zapsprint.js TUMBLES' shape; `back` = the Kite Isle's east end)
export const TUMBLE = { id: 'windtumble', from: [247, 19], dir: [1, 0], len: 34, hurdles: [7, 10, 18, 22, 30], top: WTOP, help: 'windtumble', early: true, back: [239.5, 19.5, -Math.PI / 2] }; // (`early`: it starts tumbling as soon as you are over it, so a jump onto it gets no lead and bunny-hopping never makes it)
// 3 the vane: the arrow's plinth, the glass house round the cup (its west wall has the round window), the windmill's hub in that window
// (sails `len` long, `w` wide, turning once in `period` s on the arrow's own clock: liftrewind.js stoneClock), the cup on the post
export const VANE = {
  plinth: [286, 31], house: { x0: 293, x1: 298, z0: 28, z1: 35, y1: WTOP + 7 }, hole: 2.6,
  hub: { x: 293.5, y: WTOP + 4.8, z: 31.5 }, sails: 4, len: 3.3, w: 0.42, period: 6.4, phase: 0.85, depth: 0.22,
  cup: [296, 31], stand: [289.5, 25.5], // (you stand south of the arrow's way and look across it: Lift moves it in the wall you face)
};
// 4 the ribbon of wind from the Vane Isle's south edge to the Knot Isle's north edge (z0..z1): its middle snakes x = x + amp sin(...),
// it is `r` round (in x and y about its height y); inside: `push` blocks a second along it, `lift` up (more than a flier sinks: 4)
export const RIBBON = { x: 291.5, y: WTOP + 1.9, z0: 37, z1: 57, amp: 2.8, period: 4.4, wave: 7, r: 1.6, ry: 1.8, push: 2.6, lift: 5.2, back: -6, cap: WTOP + 3 };
// the wind's way once the fly step is done: a cloud walk over the gap (so the way home needs no wings)
export const WALK = { x0: 290, x1: 292, z0: 37, z1: 57 };

// The patches (append-only ids; wobbleland.js PATCHES): one on the Kite Isle, one on the Vane Isle, the knot on the Knot Isle. `y` = the
// isle's floor + 1 (the fight stands there). GUESS: the monsters (sky and wind: Sky, Electric, Bubble, Drake) and `step` 4 (one up on the
// castle's and Toytown's).
export const WINDY_PATCHES = [
  { id: 33, x: 235, z: 10, y: WTOP + 1, size: 'tangle', region: 'windy', step: 4, species: ['kiteling', 'pinwhirl', 'chirpit'], pot: 0x8fd8ff },
  { id: 34, x: 292, z: 11, y: WTOP + 1, size: 'tangle', region: 'windy', step: 4, species: ['balloony', 'skyfin', 'zapple'], pot: 0xffd27a },
  { id: 35, x: 291, z: 73, y: WTOP + 1, size: 'knot', region: 'windy', species: ['zeppeluff', 'kitegale', 'wyvlet'], grumble: 'whaloft', last: true, pot: 0x5ec8ff },
];

export const inWindy = (x, y, z) => x >= WINDY.x0 && x < WINDY.x1 + 1 && z >= WINDY.z0 && z < WINDY.z1 + 1 && y >= WINDY.y0;
// which isle (x, z) is over, or null
export function isleAt(x, z) {
  for (const [id, I] of Object.entries(ISLES)) if (I.boxes.some(b => inB(b, x, z))) return id;
  return null;
}
// the ribbon's middle (x) at clock t and z
export const ribbonX = (t, z) => RIBBON.x + RIBBON.amp * Math.sin(2 * Math.PI * t / RIBBON.period + (z - RIBBON.z0) / RIBBON.wave);
export const inGap = (x, z) => z >= RIBBON.z0 && z < RIBBON.z1 + 1 && x >= ISLES.knot.boxes[0].x0 && x < ISLES.knot.boxes[0].x1 + 1;
// the windmill's sails at clock t: small boxes along each sail (the float stone's bonk test, liftrewind.js ballHits)
export function sailBoxes(t) {
  const V = VANE, a0 = 2 * Math.PI * (t - V.phase) / V.period, out = [], h = V.w / 2;
  for (let k = 0; k < V.sails; k++) {
    const a = a0 + k * 2 * Math.PI / V.sails, c = Math.cos(a), s = Math.sin(a);
    for (let r = 0.35; r <= V.len; r += 0.35) {
      const y = V.hub.y + r * s, z = V.hub.z + r * c;
      out.push({ x0: V.hub.x - V.depth, x1: V.hub.x + V.depth, y0: y - h, y1: y + h, z0: z - h, z1: z + h });
    }
  }
  return out;
}
// how far along the journey a point is (the guide): 0 not up here, 1 the crag's top and the hidden steps, 2 the Kite Isle, 3 the Vane Isle
// (and the ribbon), 4 the Knot Isle
export function legOf(p) {
  const x = Math.floor(p.x), z = Math.floor(p.z);
  if (p.y < WTOP - 1 || !inWindy(x, p.y, z)) return 0;
  const i = isleAt(x, z);
  return i === 'kite' ? 2 : i === 'vane' ? 3 : i === 'knot' ? 4 : inGap(x, z) ? 3 : z >= 18 && x < 259 && x > 231 ? 1 : x >= 247 && x <= 280 && z >= 17 && z <= 21 ? 2 : 1;
}
const LEG_OF_PATCH = { 33: 2, 34: 3, 35: 4 };
// The guide (wobbleland.js wobbleAim, destinations.js): the next point on the way from p to the patch q (pure). -> { x, z, label }
export function windyRoute(p, q) {
  const from = legOf(p), to = LEG_OF_PATCH[q.id] ?? 2;
  if (from === to) return { up: from > 0, x: q.x + 0.5, z: q.z + 0.5, label: q.size === 'knot' ? '✏️ Knot' : '✏️ Tangle' };
  if (from === 0) { // on the ground: through Toytown to its Clock Square (toytown.js' way), then the crag
    if (inB(YARDS.square, Math.floor(p.x), Math.floor(p.z)) || p.y > 15) return { x: CRAG.x0 + 1.5, z: CRAG.z1 + 1.5, label: '🌬️ The Windy Crag' };
    const r = toytownRoute(p, TOY_PATCHES.find(t => t.size === 'knot'));
    return { ...r, label: r.label.startsWith('✏️') ? '🌬️ The Windy Crag' : r.label };
  }
  const up = { up: true }; // (up here the way is straight: no going round the Practice Book)
  const fwd = to > from;
  const WAY = {
    1: [{ x: 234, z: 35, label: '🔊 The hidden steps' }, null],
    2: [{ x: TUMBLE.from[0] + 0.5, z: TUMBLE.from[1] + 0.5, label: '💨 The tumbling bridge' }, { x: 233.5, z: 35, label: '🔊 The hidden steps' }],
    3: [{ x: RIBBON.x, z: RIBBON.z0 - 1, label: '🌬️ Ride the wind' }, { x: 282, z: 15.5, label: '💨 The tumbling bridge' }],
    4: [null, { x: RIBBON.x, z: RIBBON.z1, label: '🌬️ The Vane Isle' }],
  };
  return { ...up, ...(WAY[from]?.[fwd ? 0 : 1] ?? { x: q.x + 0.5, z: q.z + 0.5, label: '✏️ Tangle' }) };
}

// The blocks and the live things (wobbleland.js wobbleLand, right after toytownLand and BEFORE wayland.js' Trials is made).
export function windyLand(world, put) {
  const things = world.things ??= new Map(), idx = (x, y, z) => world.index(x, y, z), Y = WTOP;
  const slab = (b, y, id) => { for (let x = b.x0; x <= b.x1; x++) for (let z = b.z0; z <= b.z1; z++) put(x, y, z, id); };
  // 0 the crag (stone: climbers grip it) and its fan: a grate (live: the fan) in the square's floor, the coil beside it
  for (let x = CRAG.x0; x <= CRAG.x1; x++) for (let z = CRAG.z0; z <= CRAG.z1; z++) for (let y = CRAG.floor + 1; y <= Y; y++) put(x, y, z, y === Y ? B.STONE_BRICKS : CRAG.stone);
  const Z = world.zapsprint, fan = { id: 'windfan', kind: 'fan', coils: [], cells: [], lamps: [], room: null, full: 8, g: CRAG.floor, windy: true,
    lift: { x: FAN.x, z: FAN.z, y: [CRAG.floor + 1, FAN.top] } };
  Z.machines.push(fan);
  for (const x of FAN.x) for (const z of FAN.z) { put(x, CRAG.floor, z, PROP); fan.cells.push([x, CRAG.floor, z]); }
  { const [x, y, z] = FAN.coil; put(x, y, z, PROP); things.set(idx(x, y, z), { kind: 'coil', machine: fan.id }); fan.coils.push([x, y, z]); }
  // the clock tower's frost (its sides from FROST.from up; its top and roof stay as they are)
  { const K = CLOCK;
    for (let x = K.x0; x <= K.x1; x++) for (let z = K.z0; z <= K.z1; z++) for (let y = FROST.from; y <= K.top; y++) {
      if (x !== K.x0 && x !== K.x1 && z !== K.z0 && z !== K.z1) continue;
      if (world.get(x, y, z) === B.STONE_BRICKS) put(x, y, z, B.ICE);
    } }
  // the isles: cloud slabs
  for (const I of Object.values(ISLES)) for (const b of I.boxes) slab(b, Y, B.CLOUD);
  // 1 the hidden steps (sneaksense.js: a bridge laid by its run; its landing is the crag's top, its islet a box of the Kite Isle)
  const SS = world.sneaksense;
  const landing = { x0: CRAG.x0, x1: CRAG.x1, z0: CRAG.z0, z1: CRAG.z1 }, islet = ISLES.kite.boxes[2];
  SS.bridges.push({ ...SENSE, landing, islet, span: { x0: islet.x0, x1: CRAG.x1, z0: SENSE.lane[0], z1: SENSE.lane[1] } });
  // 2 the tumble bridge (zapsprint.js: clouds 3 wide with two plank hurdles; its islet = the Vane Isle)
  { const d = TUMBLE, [fx, fz] = d.from, [dx, dz] = d.dir, px = -dz, pz = dx, cells = [];
    for (let i = 0; i < d.len; i++) for (let j = -1; j <= 1; j++) {
      const x = fx + dx * i + px * j, z = fz + dz * i + pz * j;
      put(x, Y, z, B.CLOUD); cells.push([x, Y, z, B.CLOUD, i]);
      if (d.hurdles.includes(i)) { put(x, Y + 1, z, B.PLANKS); cells.push([x, Y + 1, z, B.PLANKS, i]); }
    }
    const isl = ISLES.vane.boxes[0], span = { x0: fx, x1: fx + d.len - 1, z0: fz - 1, z1: fz + 1 };
    Z.tumbles.push({ ...d, islet: { x0: isl.x0, x1: isl.x0 + 3, z0: fz - 2, z1: fz + 2 }, cells, span, index: new Map(cells.filter(c => c[1] === Y).map(c => [idx(c[0], c[1], c[2]), c[4]])) });
  }
  // 3 the vane: the plinth, the glass house (its west wall with a round window round the hub), the post with the cup
  const V = VANE, H = V.house;
  put(V.plinth[0], Y + 1, V.plinth[1], B.STONE_BRICKS);
  for (let x = H.x0; x <= H.x1; x++) for (let z = H.z0; z <= H.z1; z++) for (let y = Y + 1; y <= H.y1; y++) {
    const wall = x === H.x0 || x === H.x1 || z === H.z0 || z === H.z1 || y === H.y1;
    if (!wall) continue;
    if (x === H.x0 && Math.hypot(y + 0.5 - V.hub.y, z + 0.5 - V.hub.z) < V.hole) continue; // (the round window)
    put(x, y, z, B.GLASS);
  }
  put(V.cup[0], Y + 1, V.cup[1], B.PLANKS); // (the post: the cup on its top, under the arrow's way through the window)
  const L = world.liftrewind, r = 0.35;
  L.stones.push({ id: 'windvane', windy: true, home: { x: V.plinth[0] + 0.5, y: Y + 2 + r, z: V.plinth[1] + 0.5 }, boxes: t => sailBoxes(t), help: 'windvane' });
  L.bowls.push({ id: 'windvane', x: V.cup[0] + 0.5, y: Y + 2 + r, z: V.cup[1] + 0.5, case: { id: 'windvane', front: [], cells: [] } });
  // the "Needs" card's places (abilityplaces.js)
  const places = [
    { id: 'windcrag', needs: 'climb', box: { x0: CRAG.x0 - 2, x1: CRAG.x1 + 2, y0: CRAG.floor, y1: CRAG.floor + 6, z0: CRAG.z0 - 2, z1: CRAG.z1 + 1 } },
    { id: 'windsense', needs: 'sense', box: { x0: CRAG.x0, x1: CRAG.x1, y0: Y, y1: Y + 4, z0: CRAG.z0, z1: CRAG.z1 } },
    { id: 'windtumble', needs: 'sprint', box: { x0: TUMBLE.from[0] - 4, x1: TUMBLE.from[0] + 2, y0: Y, y1: Y + 4, z0: TUMBLE.from[1] - 2, z1: TUMBLE.from[1] + 2 } },
    { id: 'windvane', needs: 'lift', box: { x0: V.plinth[0] - 3, x1: H.x0 - 1, y0: Y, y1: Y + 6, z0: H.z0 - 6, z1: H.z1 + 1 } },
    { id: 'windfly', needs: 'fly', box: { x0: RIBBON.x - 6, x1: RIBBON.x + 6, y0: Y, y1: Y + 4, z0: RIBBON.z0 - 4, z1: RIBBON.z0 - 1 } },
  ];
  (world.needPlaces ??= []).push(...places);
  if (world.placeBoxes) for (const q of places) world.placeBoxes.set(q.id, q.box);
  world.windy = { crag: CRAG, fan, isles: ISLES, vane: V, ribbon: RIBBON, places };
  return places;
}
