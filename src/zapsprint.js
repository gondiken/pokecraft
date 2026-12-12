// Chapter 3 step D, pair 1 of the night 2026-11-29/30 (plans/chapter3-abilities-build.md section 9; ?preview only, Wobbleland): ZAP and
// SPRINT. Pure, Node-runnable (wayland.js builds it into the land, its Trials steps ZapSprintRun; tests/waysbots.mjs plays it with the
// real Player). Nothing is saved but the opened chests (the game's own, +3 Capture Cubes).
//
//   Zap (Electric, Metal, Cyber): ONE rule for every machine in Wobbleland. A machine has a copper COIL (things.js kind `coil`: look at it
//     and press the big button, "Zap!") and a row of lamps. A zap fills it with charge: it runs (a door slides up, a fan blows, a bridge
//     slides out) while the lamps are lit, and the lamps go out one by one as the charge runs down; when the last goes out it stops and
//     goes back by itself (the world heals). Zapping it again tops it up. Doors also open from inside (a push bar), so nobody is shut in.
//     Natural spots: the tin SHED (a door), the FAN under an ice cliff (its wind carries anyone up while it runs), the SKY bridge (a plank
//     bridge slides out over a gap between the Cloud Stairs' top and a floating islet).
//   Sprint (Parkour, Racer): ONE rule. A creature with Sprint that runs (Shift, or the stick pushed all the way, as running everywhere)
//     builds up speed for SPRINT.build s, up to SPRINT.k x the run; bumping into something or turning sharply loses the run-up; in the air
//     it keeps its speed (player.js walkStep). Nothing else is different: it is just faster.
//     Things only a sprinter makes: TUMBLE bridges (rickety cloud bridges high over the cloud layer: step on one and it tumbles down
//     behind you, from where you stepped on, at TUMBLE.speed: faster than anyone runs, slower than a sprinter; fall and a cloud puffs you
//     back up to its start) and SLAM doors (a gold plate opens a hut's heavy door, which slides down again: from the plate only a sprinter
//     gets there before it shuts; no coil, it is not a machine).
//   The deeper places:
//     The Tumble Run (Sprint): a long tumble bridge with wooden hurdles. Bumping a hurdle stops you (and your run-up), so the collapse
//       catches you; jumping too early lands you on the next hurdle. Skill: jump each hurdle at the right moment and never slow down.
//     The Spark Gate (Zap + Sprint, the owner's own example): a coil at the mouth of a long glass-roofed lane powers the gate at its far end
//       for only GATE_FULL s; its lamps go dark from the mouth toward the gate (the dark chases you). Zap it, Swap to a sprinter at once,
//       sprint down the lane before the dark reaches the gate. The zapper alone, walking, or swapping late never makes it.
import { B } from './blocks.js';
import { WaysHelp } from './wayshelp.js';
import { placed, shiftOf, moveBy } from './practicebook.js'; // (overnight 2026-12-05: the places are in the Practice Book; each keeps its layout round its own anchor)

export const PROP = B.HOUSE_PROP; // (solid, never drawn: a model shows a door, a gate, a coil, a fan's grate)
export const TOP = 31;            // the sky things' floor block: you stand at 32, over the wings' cloud ceiling (FLY_CEILING 26) and its puffs
export const SPRINT = { k: 1.6, build: 0.6, turn: 0.64 }; // run speed x k after `build` s of running; a turn sharper than acos(turn) (50 degrees) or a bump loses it
export const ZAP = { lamps: 5 };                           // the lamps on a coil's post
export const FULL = { door: 8, fan: 8, bridge: 9, gate: 3.0 }; // a machine's charge (seconds) by kind: a big gate drinks power fast
export const TUMBLE = { speed: 13.5, delay: 0.25, heal: 2.5, drop: 4 }; // the collapse (blocks a second; starts `delay` s after you step on); back `heal` s after it reached the end; `drop` under its floor = puffed back
export const SLAM = { shut: 1.35 };                        // a slam door slides shut this long after you leave its plate
// The places (x, z: their corner or start; y from the ground there, `g`)
// Overnight 2026-12-05 (the Practice Book: one natural spot per ability): the tin shed, the fan cliff and the slam huts went with the old
// Practice Pages (null / none: their code stays for a later place). Zap's and Sprint's natural spots are the sky bridge and the tumble
// bridge on the Cloud Stairs; the whole Cloud Stairs group moves as one (its anchor: the stairs' foot).
export const SHED = null;  // was { id: 'shed', x: 122, z: 17 }: a tin shed 5 x 5, the door in the south wall (x + 2), the coil in front
export const FAN = null;   // was { id: 'fan', x: 139, z: 60, w: 5, d: 4, top: 29 }: an ice cliff (w x d) to block y `top`, the fan in front of its south face
const SKY_AT = shiftOf('sky', [154, 31]), sky = (o, spec) => moveBy(o, SKY_AT[0], SKY_AT[1], spec);
export const SKY = sky({ id: 'skytower', stairs: { x: 154, z: 31 }, plat: { x0: 175, x1: 179, z0: 30, z1: 34 } }); // the Cloud Stairs (21 steps east) and their top
export const SKY_BRIDGE = sky({ id: 'skybridge', x0: 176, x1: 178, z0: 35, z1: 48, islet: { x0: 175, x1: 179, z0: 49, z1: 53 }, coils: [[175, 34], [175, 49]] }, { xz: ['coils'] }); // (Zap) the gap south of the Cloud Stairs' top
export const TUMBLES = [ // { from: the first row's middle cell, dir, len, w (3 wide), hurdles (along), islet, back (where a fall puffs you: x, z, yaw) }
  sky({ id: 'tumble1', from: [177, 29], dir: [0, -1], len: 20, hurdles: [], islet: { x0: 175, x1: 179, z0: 5, z1: 9 }, back: [177.5, 32.5, 0] }, { xz: ['from', 'back'] }),
  placed('tumblerun', [75, 26], { id: 'tumblerun', from: [75, 26], dir: [1, 0], len: 60, hurdles: [7, 10, 25, 40, 55], islet: { x0: 135, x1: 143, z0: 24, z1: 28 }, back: [67.5, 26.5, -Math.PI / 2], run: { x0: 67, x1: 74 }, stairs: { x: 46, z: 25 } }, { xz: ['from', 'back'] }),
];
export const SLAMS = []; // (was slam1 and slam2: plank huts 5 x 5, the door facing a gold plate 16 out)
export const GATE = placed('spark', [40, 39], { id: 'sparkgate', x0: 40, x1: 73, z: 39, room: 34, coil: [76, 42], lamps: 17 }, { xs: ['room'], xz: ['coil'] }); // the lane (x0..x1, 3 wide round z), the gate at x0 - 1, the room x room..x0 - 1, the coil outside the mouth
const at = (w, x, y, z) => w.index(x, y, z);
const inBox = (b, p, pad = 0) => p.x >= b.x0 - pad && p.x < b.x1 + 1 + pad && p.z >= b.z0 - pad && p.z < b.z1 + 1 + pad;

// a staircase of 21 steps rising east from (x, z) (3 wide) up to TOP, each step a column of stone bricks from the ground
function stairs(put, heightAt, x0, z0) {
  for (let k = 0; k <= TOP - 11; k++) for (let z = z0; z <= z0 + 2; z++) {
    const x = x0 + k, g = heightAt(x + 0.5, z + 0.5);
    for (let y = g + 1; y <= 11 + k; y++) put(x, y, z, B.STONE_BRICKS);
  }
}
const slab = (put, b, y, id) => { for (let x = b.x0; x <= b.x1; x++) for (let z = b.z0; z <= b.z1; z++) put(x, y, z, id); };

// The blocks (wayland.js waysLand). Registers world.things (the coils), world.zapsprint, world.colourSpots; returns the places.
export function zapSprintLand(world, put, heightAt) {
  const things = world.things ??= new Map(), spots = world.colourSpots ??= [], places = [];
  const Z = world.zapsprint = { machines: [], tumbles: [], slams: [], run: null };
  const coil = (x, y, z, m) => { put(x, y, z, PROP); things.set(at(world, x, y, z), { kind: 'coil', machine: m.id }); m.coils.push([x, y, z]); };
  const machine = (o) => { const m = { coils: [], cells: [], lamps: [], room: null, lift: null, ...o, full: FULL[o.kind] }; Z.machines.push(m); return m; };
  // the shed: tin walls (stone bricks), a roof, a sliding door (PROP: shut) in the south wall, the coil 2 in front of its south-east corner
  if (SHED) { const s = SHED, g = heightAt(s.x + 2.5, s.z + 2.5);
    for (let x = s.x; x < s.x + 5; x++) for (let z = s.z; z < s.z + 5; z++) {
      put(x, g, z, B.STONE);
      for (let y = g + 1; y <= g + 4; y++) put(x, y, z, x === s.x || x === s.x + 4 || z === s.z || z === s.z + 4 || y === g + 4 ? B.STONE_BRICKS : 0);
    }
    for (let x = s.x - 1; x <= s.x + 5; x++) for (let z = s.z + 5; z <= s.z + 7; z++) for (let y = g + 1; y <= g + 3; y++) put(x, y, z, 0);
    const m = machine({ id: s.id, kind: 'door', room: { x0: s.x + 1, x1: s.x + 3, z0: s.z + 1, z1: s.z + 3 }, g });
    for (let y = g + 1; y <= g + 2; y++) { put(s.x + 2, y, s.z + 4, PROP); m.cells.push([s.x + 2, y, s.z + 4]); }
    coil(s.x + 4, g + 1, s.z + 6, m);
    put(s.x + 1, g + 1, s.z + 1, B.CHEST);
    spots.push([s.x + 2.5, s.z + 3, 5]);
    places.push({ id: s.id, needs: 'zap', box: { x0: s.x - 2, x1: s.x + 6, y0: g - 1, y1: g + 5, z0: s.z - 2, z1: s.z + 8 } });
  }
  // the fan: an ice cliff (nobody grips ice; its top is over the wings' cloud ceiling), a fan's grate in the ground before its south face
  // (2 x 2), the coil beside it; while it runs its wind carries anyone standing over it up to the cliff's top (world.liftAt)
  if (FAN) { const f = FAN, g = heightAt(f.x + 2.5, f.z + 3);
    for (let x = f.x; x < f.x + f.w; x++) for (let z = f.z; z < f.z + f.d; z++) for (let y = g + 1; y <= f.top; y++) put(x, y, z, B.ICE);
    const m = machine({ id: f.id, kind: 'fan', g });
    const fx0 = f.x + 1, fz0 = f.z + f.d;
    for (let x = fx0; x <= fx0 + 1; x++) for (let z = fz0; z <= fz0 + 1; z++) { put(x, g, z, PROP); m.cells.push([x, g, z]); for (let y = g + 1; y <= f.top + 2; y++) put(x, y, z, 0); }
    m.lift = { x: [fx0, fx0 + 1], z: [fz0, fz0 + 1], y: [g + 1, f.top + 2] };
    coil(fx0 + 2, g + 1, fz0 + 1, m);
    put(f.x + 2, f.top + 1, f.z + 1, B.CHEST);
    spots.push([f.x + 2.5, f.z + 3, 5]);
    places.push({ id: f.id, needs: 'zap', box: { x0: f.x - 2, x1: f.x + f.w + 2, y0: g - 1, y1: f.top + 3, z0: f.z - 2, z1: f.z + f.d + 4 } });
  }
  // the Cloud Stairs: 21 steps up to a stone top over the cloud layer; the tumble bridge north (tumble1), the sky bridge south (Zap)
  { const S = SKY;
    stairs(put, heightAt, S.stairs.x, S.stairs.z);
    slab(put, S.plat, TOP, B.STONE_BRICKS);
    const b = SKY_BRIDGE, m = machine({ id: b.id, kind: 'bridge', g: TOP });
    for (let x = b.x0; x <= b.x1; x++) for (let z = b.z0; z <= b.z1; z++) m.cells.push([x, TOP, z]); // (air while it does not run)
    slab(put, b.islet, TOP, B.CLOUD);
    for (const [x, z] of b.coils) coil(x, TOP + 1, z, m);
    put((b.islet.x0 + b.islet.x1) >> 1, TOP + 1, b.islet.z1 - 1, B.CHEST);
    spots.push([(S.plat.x0 + S.plat.x1) / 2, (S.plat.z0 + S.plat.z1) / 2, 6], [(b.x0 + b.x1 + 1) / 2, (b.z0 + b.islet.z1 + 1) / 2, 12]);
    places.push({ id: b.id, needs: 'zap', box: { x0: b.x0 - 2, x1: b.x1 + 2, y0: TOP - 2, y1: TOP + 4, z0: S.plat.z1 - 1, z1: b.islet.z1 } });
  }
  // the tumble bridges (clouds, 3 wide), their islets with the chest, the Tumble Run's stairs and run-up
  for (const d of TUMBLES) {
    const [fx, fz] = d.from, [dx, dz] = d.dir, px = -dz, pz = dx, cells = [];
    for (let i = 0; i < d.len; i++) for (let j = -1; j <= 1; j++) {
      const x = fx + dx * i + px * j, z = fz + dz * i + pz * j;
      put(x, TOP, z, B.CLOUD); cells.push([x, TOP, z, B.CLOUD, i]);
      if (d.hurdles.includes(i)) { put(x, TOP + 1, z, B.PLANKS); cells.push([x, TOP + 1, z, B.PLANKS, i]); }
    }
    slab(put, d.islet, TOP, B.CLOUD);
    put((d.islet.x0 + d.islet.x1) >> 1, TOP + 1, (d.islet.z0 + d.islet.z1) >> 1, B.CHEST);
    if (d.stairs) { stairs(put, heightAt, d.stairs.x, d.stairs.z); slab(put, { x0: d.run.x0, x1: d.run.x1, z0: fz - 1, z1: fz + 1 }, TOP, B.STONE_BRICKS); }
    const xs = cells.map(c => c[0]), zs = cells.map(c => c[2]);
    const span = { x0: Math.min(...xs, d.islet.x0), x1: Math.max(...xs, d.islet.x1), z0: Math.min(...zs, d.islet.z0), z1: Math.max(...zs, d.islet.z1) };
    const T = { ...d, cells, span, index: new Map(cells.filter(c => c[1] === TOP).map(c => [at(world, c[0], c[1], c[2]), c[4]])) };
    Z.tumbles.push(T);
    spots.push([(span.x0 + span.x1) / 2, (span.z0 + span.z1) / 2, Math.max(span.x1 - span.x0, span.z1 - span.z0) / 2 + 3]);
    const box = d.run ? { x0: d.run.x0 - 1, x1: span.x1, z0: span.z0 - 2, z1: span.z1 + 2 } : { x0: span.x0 - 1, x1: span.x1 + 1, z0: span.z0, z1: span.z1 + 1 };
    places.push({ id: d.id, needs: 'sprint', box: { ...box, y0: TOP - 2, y1: TOP + 4 } });
  }
  // the slam huts: plank walls, a roof, the heavy door (PROP: shut) facing the plate, the gold plate 16 out (a drawn disc on the ground)
  for (const h of SLAMS) {
    const g = heightAt(h.x + 2.5, h.z + 2.5);
    for (let x = h.x; x < h.x + 5; x++) for (let z = h.z; z < h.z + 5; z++) {
      put(x, g, z, B.PLANKS);
      for (let y = g + 1; y <= g + 4; y++) put(x, y, z, x === h.x || x === h.x + 4 || z === h.z || z === h.z + 4 || y === g + 4 ? B.PLANKS : 0);
    }
    const [dx, dz] = h.door, cells = [];
    for (let y = g + 1; y <= g + 2; y++) { put(dx, y, dz, PROP); cells.push([dx, y, dz]); }
    const [px, pz] = h.plate, gp = heightAt(px + 0.5, pz + 0.5);
    for (let x = Math.min(dx, px) - (h.side === 's' ? 1 : 0); x <= Math.max(dx, px) + (h.side === 's' ? 1 : 0); x++) for (let z = Math.min(dz, pz) - (h.side === 'e' ? 1 : 0); z <= Math.max(dz, pz) + (h.side === 'e' ? 1 : 0); z++) {
      if (x >= h.x && x < h.x + 5 && z >= h.z && z < h.z + 5) continue;
      for (let y = heightAt(x + 0.5, z + 0.5) + 1; y <= g + 3; y++) put(x, y, z, 0); // (a clear lane from the plate to the door)
    }
    put(h.x + 1, g + 1, h.z + 1, B.CHEST);
    Z.slams.push({ ...h, g, gp, cells, room: { x0: h.x + 1, x1: h.x + 3, z0: h.z + 1, z1: h.z + 3 } });
    spots.push([h.x + 2.5, h.z + 2.5, 5], [(dx + px) / 2 + 0.5, (dz + pz) / 2 + 0.5, 6]);
    places.push({ id: h.id, needs: 'sprint', box: { x0: Math.min(h.x, px) - 2, x1: Math.max(h.x + 4, px) + 5, y0: g - 2, y1: g + 5, z0: Math.min(h.z, pz) - 2, z1: Math.max(h.z + 4, pz) + 5 } }); // (the run-up behind the plate too)
  }
  // the Spark Gate: a lane 3 wide, 2 tall, glass roof, stone walls; the gate (PROP: shut) at its west end, the chest room behind; the
  // coil outside its mouth (east), its lamps along the lane's north wall (they go dark from the mouth toward the gate)
  { const G = GATE, g = heightAt((G.x0 + G.x1) / 2, G.z);
    for (let x = G.room; x <= G.x1; x++) for (let z = G.z - 2; z <= G.z + 2; z++) {
      put(x, g, z, B.STONE);
      const wall = Math.abs(z - G.z) === 2 || x === G.room, room = x < G.x0 - 1;
      for (let y = g + 1; y <= g + 3; y++) put(x, y, z, y === g + 3 ? (room ? B.STONE_BRICKS : B.GLASS) : wall ? B.STONE_BRICKS : 0);
    }
    for (let x = G.x1 + 1; x <= G.coil[0] + 3; x++) for (let z = G.z - 3; z <= G.coil[1] + 2; z++) for (let y = g + 1; y <= g + 3; y++) put(x, y, z, 0); // (the yard before the mouth)
    const m = machine({ id: G.id, kind: 'gate', room: { x0: G.room + 1, x1: G.x0 - 2, z0: G.z - 1, z1: G.z + 1 }, g });
    for (let z = G.z - 1; z <= G.z + 1; z++) for (let y = g + 1; y <= g + 2; y++) { put(G.x0 - 1, y, z, PROP); m.cells.push([G.x0 - 1, y, z]); }
    coil(G.coil[0], g + 1, G.coil[1], m);
    for (let k = 0; k < G.lamps; k++) m.lamps.push([G.x1 - k * (G.x1 - G.x0) / (G.lamps - 1) + 0.5, g + 2.55, G.z - 0.98]); // (from the mouth to the gate)
    put(G.room + 1, g + 1, G.z, B.CHEST);
    spots.push([(G.room + G.coil[0]) / 2, G.z, 22]);
    places.push({ id: 'sparkcoil', needs: 'zap', box: { x0: G.x1 + 1, x1: G.coil[0] + 3, y0: g - 1, y1: g + 4, z0: G.z - 3, z1: G.coil[1] + 2 } });
    places.push({ id: 'sparklane', needs: 'sprint', box: { x0: G.room, x1: G.x1, y0: g - 1, y1: g + 4, z0: G.z - 2, z1: G.z + 2 } });
  }
  return places;
}

// The fan's wind: world.liftAt (player.js lifts you up at most 6 a second while your feet are in it). -> the lift or null
export function fanLift(world, p) {
  const run = world.zapsprint?.run;
  if (!run) return null;
  for (const s of run.machines) {
    const l = s.m.lift;
    if (!l || s.c <= 0) continue;
    if (p.x >= l.x[0] && p.x < l.x[1] + 1 && p.z >= l.z[0] && p.z < l.z[1] + 1 && p.y >= l.y[0] - 0.5 && p.y < l.y[1] + 1) return l;
  }
  return null;
}

// The rules, one step after the player moved. set(x, y, z, id): a live block (LiveCells in the game: never solid inside you).
// -> events [{ kind: 'zapped' | 'rundown' | 'heavy' | 'tumble' | 'crumble' | 'puffed' | 'healed' | 'plate' | 'slammed' | 'through', ... }]
export class ZapSprintRun {
  constructor(world, set) {
    this.w = world; this.set = set; this.t = 0; this.events = []; this.log = []; this.counts = {}; // (counts: every event kind so far, for tests)
    this.help = new WaysHelp(); // (step E: the Spark Gate's charge and the Tumble Run's collapse run at the place's rate: Easy / Hard and the kind help)
    const Z = world.zapsprint;
    this.machines = (Z?.machines ?? []).map(m => ({ m, c: 0, on: null }));
    this.tumbles = (Z?.tumbles ?? []).map(d => ({ d, t0: null, front: -1, done: null, fallen: 0, armed: false }));
    this.slams = (Z?.slams ?? []).map(h => ({ h, since: -99, on: null }));
    if (Z) Z.run = this; // (world.liftAt reads the newest run: the game's one, or a bot's try)
    this.reset();
  }
  // everything back as built (a new run on the same world: a reload of the live part, each bot try)
  reset() {
    for (const s of this.machines) { s.c = 0; s.on = null; }
    for (const T of this.tumbles) { for (const [x, y, z, id] of T.d.cells) this.set(x, y, z, id); T.t0 = null; T.front = -1; T.done = null; T.fallen = 0; T.armed = false; }
    for (const s of this.slams) { s.since = -99; s.on = null; }
    this.apply(null);
  }
  machine(id) { return this.machines.find(s => s.m.id === id); }
  // 2026-12-11 (Windy Heights, a step done for good): a tumble bridge stays up for good (never tumbles), or tumbles again
  setOff(id, off) {
    for (const T of this.tumbles) if (T.d.id === id && !!T.off !== !!off) {
      T.off = !!off; T.t0 = null; T.done = null; T.front = -1;
      for (const [x, y, z, b] of T.d.cells) this.set(x, y, z, b);
    }
  }
  // the big button on a coil (things.js aimedThing; abilities = the creature you are's). -> true when it did something
  zap(cell, abilities) {
    const th = this.w.things?.get(at(this.w, cell.x, cell.y, cell.z));
    if (th?.kind !== 'coil') return false;
    if (!(abilities || []).includes('zap')) { this.events.push({ kind: 'heavy', what: 'coil' }); return true; }
    const s = this.machine(th.machine);
    s.c = s.m.full; if (s.m.kind === 'gate') s.tried = true;
    this.events.push({ kind: 'zapped', id: s.m.id, x: cell.x, y: cell.y, z: cell.z });
    return true;
  }
  // a machine's cells as they should be now (doors and the gate: open while it runs or while you are in its room; the bridge: out while it runs)
  apply(p) {
    for (const s of this.machines) {
      const { m } = s, inside = !!(p && m.room && inBox(m.room, p.pos) && p.pos.y < m.g + 3);
      const on = s.c > 0 || inside;
      if (on === s.on) continue;
      s.on = on;
      if (m.kind === 'door' || m.kind === 'gate') for (const [x, y, z] of m.cells) this.set(x, y, z, on ? B.AIR : PROP);
      else if (m.kind === 'bridge') for (const [x, y, z] of m.cells) this.set(x, y, z, on ? B.PLANKS : B.AIR);
    }
    for (const s of this.slams) {
      const { h } = s, inside = !!(p && inBox(h.room, p.pos) && p.pos.y < h.g + 3);
      const on = this.t - s.since < SLAM.shut || inside;
      if (on === s.on) continue;
      if (s.on && !on) this.events.push({ kind: 'slammed', id: h.id });
      s.on = on;
      for (const [x, y, z] of h.cells) this.set(x, y, z, on ? B.AIR : PROP);
    }
  }
  // how far a slam door has slid down (0 open .. 1 shut)
  slamShut(s) { return s.on && this.t - s.since < SLAM.shut ? Math.max(0, (this.t - s.since) / SLAM.shut) : s.on ? 0 : 1; }
  step(p, dt) {
    this.t += dt;
    const ev = this.events; this.events = [];
    const w = this.w, pos = p.pos;
    // machines run down
    for (const s of this.machines) if (s.c > 0) {
      s.c = Math.max(0, s.c - (s.m.kind === 'gate' ? dt * this.help.rate(s.m.id) : dt)); // (step E: the Spark Gate drinks its charge at the place's rate)
      if (s.c === 0) { ev.push({ kind: 'rundown', id: s.m.id }); if (s.tried && !s.inside) { s.tried = false; this.help.miss(s.m.id); } }
    }
    // slam plates: standing on one opens its door (again)
    for (const s of this.slams) {
      const [px, pz] = s.h.plate;
      if (p.onGround && pos.x >= px && pos.x < px + 1 && pos.z >= pz && pos.z < pz + 1 && Math.abs(pos.y - s.h.gp - 1) < 0.3) { if (this.t - s.since > 0.2) ev.push({ kind: 'plate', id: s.h.id }); s.since = this.t; }
    }
    // tumble bridges: stepping on one starts its collapse from where you stepped on; a fall puffs you back to its start
    const below = p.onGround ? at(w, Math.floor(pos.x), Math.floor(pos.y - 0.05), Math.floor(pos.z)) : -1;
    for (const T of this.tumbles) {
      const d = T.d, Y = d.top ?? TOP; // (2026-12-11, Windy Heights: a tumble bridge at another height)
      if (inBox(T.d.span, pos, 3) && pos.y >= Y + 0.9) T.armed = true;
      const now = d.id === 'tumblerun' || d.help ? this.help.clock(d.help ?? d.id, this.t) : this.t; // (step E: the Tumble Run's own clock; = t on Normal with no misses)
      const over = d.early && inBox({ ...d.span, x0: d.from[0], x1: d.from[0] + d.len - 1 }, pos) && pos.y >= Y + 0.9 && pos.y < Y + 4; // (2026-12-11, Windy Heights: its collapse starts as soon as you are over it, not when you first land: a jump onto it gets no lead)
      if (T.t0 == null && T.done == null && !T.off && (T.d.index.has(below) || over)) { T.t0 = now; T.fallen = 0; ev.push({ kind: 'tumble', id: d.id }); }
      if (T.t0 != null) {
        T.front = TUMBLE.speed * (now - T.t0 - TUMBLE.delay);
        for (const c of d.cells) if (c[4] < T.front - 0.5 && w.get(c[0], c[1], c[2]) !== B.AIR) { this.set(c[0], c[1], c[2], B.AIR); T.fallen++; ev.push({ kind: 'crumble', x: c[0], y: c[1], z: c[2], id: d.id, plank: c[3] === B.PLANKS }); }
        if (T.front > d.len + 1) { T.t0 = null; T.done = this.t; T.front = -1; }
      }
      if (T.done != null && this.t - T.done > TUMBLE.heal) { // the clouds drift back (never inside you: LiveCells waits)
        for (const [x, y, z, id] of d.cells) this.set(x, y, z, id);
        T.done = null; ev.push({ kind: 'healed', id: d.id });
      }
      if (T.armed && pos.y < Y - TUMBLE.drop && inBox(T.d.span, pos, 3)) {
        T.armed = false;
        const [bx, bz, yaw] = d.back;
        pos.set(bx, Y + 1, bz); p.vel.set(0, 0, 0); p.yaw = yaw; p.climbing = false; p.dash = 0; p.carry = null;
        ev.push({ kind: 'puffed', id: d.id }); if (d.id === 'tumblerun' || d.help) this.help.miss(d.help ?? d.id);
      }
      if ((d.id === 'tumblerun' || d.help) && d.islet && inBox(d.islet, pos) && pos.y >= Y + 0.9) this.help.won(d.help ?? d.id); // (across: the misses start again)
    }
    this.apply(p);
    for (const s of this.slams) if (inBox(s.h.room, pos) && pos.y < s.h.g + 3 && !s.inside) { s.inside = true; ev.push({ kind: 'through', id: s.h.id }); } else if (!inBox(s.h.room, pos)) s.inside = false;
    for (const s of this.machines) if (s.m.kind === 'gate' && inBox(s.m.room, pos) && pos.y < s.m.g + 3 && !s.inside) { s.inside = true; s.tried = false; this.help.won(s.m.id); ev.push({ kind: 'through', id: s.m.id }); } else if (s.m.room && !inBox(s.m.room, pos)) s.inside = false;
    for (const e of ev) this.counts[e.kind] = (this.counts[e.kind] ?? 0) + 1;
    this.log.push(...ev); if (this.log.length > 96) this.log.splice(0, this.log.length - 96);
    return ev;
  }
  // a machine's lamps lit now (0..n of n): lit = how much charge is left, rounded up
  lit(s, n = ZAP.lamps) { return s.c <= 0 ? 0 : Math.ceil(s.c / s.m.full * n - 1e-9); }
  info() {
    return {
      machines: Object.fromEntries(this.machines.map(s => [s.m.id, +s.c.toFixed(2)])),
      tumbles: Object.fromEntries(this.tumbles.map(T => [T.d.id, T.t0 != null ? +T.front.toFixed(1) : T.done != null ? 'down' : null])),
      slams: Object.fromEntries(this.slams.map(s => [s.h.id, !!s.on])),
    };
  }
}
