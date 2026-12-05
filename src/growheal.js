// Chapter 3 step D, pair 2 of the night 2026-11-29/30 (plans/chapter3-abilities-build.md section 9; ?preview only, Wobbleland): HEAL
// (it was GROW and HEAL; owner 2026-12-05: Grow is taken out of the game: its seams, the geodes, the grotto and Root Shield are gone; the
// Burrow Run, burrowrun.js, took Root Run's place as a Dig game). Pure, Node-runnable (wayland.js builds it into the land, its Trials steps
// GrowHealRun; tests/waysbots.mjs plays it with the real Player). Nothing is saved but the opened chests (the game's own, +3 Capture Cubes).
//
//   Heal (Grass, Pixie, Cozy, Food): ONE rule. A grey, wilted flower (kind `wilted`, or a giant sunflower) comes back to colour when a healer
//     looks at it and presses the big button ("Heal!"), and does its job again: a bud door blooms open, a sunflower stands up and lifts its
//     head. A healed plant stays well for a while (its petals fall one by one: you see the time run out) and then wilts again; a door never
//     closes on you. Only a grey thing can be healed (a flower in colour needs nothing). Natural spots: two BUD huts (cottages whose door is
//     a grey bud) and the hollow TREE (its door a wilted flower curtain).
//   The deeper place:
//     The Sunflower Steps (Heal): three giant wilted sunflowers, each one's drooping head higher than the last, and a chest on an ice pillar
//       beside the last. Heal the first and ride its head up; heal the next one on the way (its head is out of reach from the top), and hop
//       across. Heal it too early and it stays above you; too late and yours wilts before it gets to you. Heal it when you are level with it
//       and you rise side by side. Skill: timing while you ride. Owner 2026-12-02 ("make it readable"): the next wilted head glows gold
//       exactly while a heal now gets you across (`glowsAt`, the bots' window).
import { B } from './blocks.js';
import { aimAt, thingAt } from './things.js';
import { aimBall, aimRod, bestAim } from './aimrule.js'; // owner 2026-12-05: aim at the thing you see

export const PROP = B.HOUSE_PROP; // (solid, never drawn: a model shows a bud, a curtain)
export const HEAL = { bloom: 12, reach: 6 };               // a healed door stays open `bloom` s (never shut on you); `reach`: the big button's
// The Sunflower Steps' flowers: rise `rise` blocks a second (after `perk` s), stay up `hold` s at the top, droop in `droop` s
export const SUN = { rise: 3, perk: 0.3, hold: 2.0, droop: 0.6, r: 1.3, walk: 4, petals: 8, reach: 10, stem: 1.0 }; // (owner 2026-12-05: a wilted sunflower is aimed at by any part of it: its stem and leaves (a rod of radius `stem`) or its head; from the ground its head may be up to `reach` away; riding a sunflower, HEAL.reach as before: a longer reach up there would let a heal at the top of your flower win, which the game's timing (the glow) is about)
// When a heal of the next sunflower gets you across (feet on yours minus its wilted head): a walker [lo, hi], a flier over the clouds
// (it sinks when it lets go, so it heals a bit later) [flyLo, hi]. Measured with the bots (tests/waysbots.mjs: the first moment over
// -1.3 .. 3.3 wins for a walker, over 1.0 .. 3.2 for Twinklet); the glow keeps a margin inside (a 20 fps frame moves 0.45).
export const GLOW = { lo: -0.9, hi: 2.6, flyLo: 1.3 };
export const glowsAt = (lvl, flier = false) => lvl >= (flier ? GLOW.flyLo : GLOW.lo) && lvl <= GLOW.hi;

// The places (x, z: their corner; y from the ground there)
export const BUDS = [{ id: 'bud1', x: 151, z: 117 }, { id: 'bud2', x: 198, z: 12 }];      // plank cottages 5 x 5, a bud door south
export const TREE = { id: 'hollowtree', x: 138, z: 125 };                                 // a hollow tree trunk 5 x 5, a flower curtain door east
// the Sunflower Steps: the flowers' middles (x, z), their wilted heads' heights (`low`: where you stand on it), how high they rise (`high`);
// the ice pillar with the chest beside the last
export const STEPS = { id: 'sunsteps', z: 52, flowers: [{ x: 44, low: 11, high: 25 }, { x: 48, low: 20, high: 34 }, { x: 52, low: 29, high: 43 }], pillar: { x0: 55, x1: 57, z0: 51, z1: 53, top: 41 }, area: { x0: 38, x1: 60, z0: 46, z1: 58 } };
// The flat ground under the places (wayland.js areaFlat)
// owner 2026-12-05: the geodes', the grotto's and Root Shield's flat ground is kept (they are gone), so the land round them stays as it was
const OLD_FLATS = [{ x0: 103, x1: 111, z0: 33, z1: 41 }, { x0: 203, x1: 211, z0: 59, z1: 67 }, { x0: 17, x1: 29, z0: 1, z1: 10 }, { x0: 75, x1: 99, z0: 54, z1: 70 }];
export const FLATS5 = [
  ...OLD_FLATS,
  ...BUDS.map(q => ({ x0: q.x - 2, x1: q.x + 6, z0: q.z - 2, z1: q.z + 8 })),
  { x0: TREE.x - 2, x1: TREE.x + 9, z0: TREE.z - 2, z1: TREE.z + 6 },
  STEPS.area,
];

const at = (w, x, y, z) => w.index(x, y, z);

// A ray (eye, dir: unit) against a ball (c, r): the distance along the ray to it, or Infinity
export function rayBall(eye, dir, c, r) {
  const ox = eye.x - c.x, oy = eye.y - c.y, oz = eye.z - c.z;
  const b = ox * dir.x + oy * dir.y + oz * dir.z, q = ox * ox + oy * oy + oz * oz - r * r, disc = b * b - q;
  if (disc < 0) return Infinity;
  const s = Math.sqrt(disc), t0 = -b - s, t1 = -b + s;
  return t0 >= 0 ? t0 : t1 >= 0 ? 0 : Infinity;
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
const headBall = f => ({ x: f.x + 0.5, y: f.low - 0.4, z: STEPS.z + 0.5 }); // (its wilted head; the drawn head hangs a little toward z +)
// owner 2026-12-05 ("aim at the thing you SEE"): a wilted sunflower is its whole drawing: the stem with its leaves from the ground up to
// the neck, and the drooping head (aimrule.js, with its slack). g = the ground's top. -> { t, off } or null
export function aimFlower(eye, dir, f, g, reach) {
  const x = f.x + 0.5, z = STEPS.z + 0.5;
  return bestAim(aimRod(eye, dir, { x, y: g + 1, z }, { x, y: f.low + 1.2, z }, SUN.stem, reach), aimBall(eye, dir, { x, y: f.low + 0.1, z: z + 0.55 }, SUN.r, reach), aimBall(eye, dir, headBall(f), 0.95, reach));
}

// The blocks (wayland.js waysLand). Registers world.things (wilted doors), world.growheal, world.colourSpots; returns the places.
export function growHealLand(world, put, heightAt) {
  const things = world.things ??= new Map(), spots = world.colourSpots ??= [], places = [];
  const G = world.growheal = { doors: [], steps: null };
  const cell = (x, y, z, kind, group) => { put(x, y, z, PROP); things.set(at(world, x, y, z), { kind, group }); };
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
  // Root Shield's old ground (owner 2026-12-05: Root Shield is gone; its ground stays clear grass, as it was)
  { const g = heightAt(86.5, 61);
    for (let x = 76; x <= 98; x++) for (let z = 54; z <= 68; z++) { put(x, g, z, B.GRASS); for (let y = g + 1; y <= 40; y++) put(x, y, z, 0); }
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
// -> events [{ kind: 'healed' | 'wilted' | 'heavy' | 'rise' | 'droop' | 'board' | 'hop' | 'off', ... }]
export class GrowHealRun {
  constructor(world, set) {
    this.w = world; this.set = set; this.t = 0; this.events = []; this.log = []; this.counts = {};
    const G = world.growheal;
    this.doors = (G?.doors ?? []).map(d => ({ d, open: false, until: -1 }));
    this.flowers = (G?.steps?.flowers ?? []).map((f, k) => ({ ...f, k, healed: null }));
    this.seat = null;
    this.reset();
  }
  // everything back as built (a new run on the same world: a reload of the live part, each bot try)
  reset() {
    for (const D of this.doors) { for (const [x, y, z] of D.d.cells) this.set(x, y, z, PROP); D.open = false; D.until = -1; }
    for (const f of this.flowers) f.healed = null;
    if (this.seat?.rider) this.seat.rider.carry = null;
    this.seat = null; this.left = null;
  }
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
  // what the big button would act on now: the nearest thing Heal works on (sunflowers: any part of one, the doors: cells, things.js). -> { kind, word, target } or null
  aimed(p, abilities) { return this.aimedRay(p.eyePos, p.forward, abilities); }
  // the same along any ray (a tap on the screen: from the camera, `reach` a bit longer as the camera may be behind you)
  aimedRay(eye, dir, abilities, reach = HEAL.reach) {
    const can = a => (abilities || []).includes(a);
    const hit = aimAt(this.w, eye, dir, reach);
    if (can('heal') && this.flowers.length) { // (the sunflowers: any part of one, from SUN.reach, with the aim rule's slack; nothing solid in the way)
      const far = reach - HEAL.reach + (this.seat ? HEAL.reach : SUN.reach), wh = aimAt(this.w, eye, dir, far + 4), wall = wh ? wh.t : Infinity, g = this.w.growheal?.steps?.g ?? 0;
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
    const th = hit && thingAt(this.w, hit.x, hit.y, hit.z);
    if (th?.kind === 'wilted' && can('heal')) return { kind: 'wilted', word: 'Heal!', target: th, cell: hit, t: hit.t, off: 0 };
    return null;
  }
  // the big button (abilities = the creature you are's). -> true when it did something
  use(p, abilities) { return this.act(this.aimed(p, abilities)); }
  useRay(eye, dir, abilities, reach) { return this.act(this.aimedRay(eye, dir, abilities, reach)); }
  act(a) {
    if (!a) return false;
    if (a.kind === 'sunflower') { a.target.healed = this.t; this.events.push({ kind: 'healed', what: 'sunflower', id: a.target.k }); return true; }
    if (a.kind === 'wilted') { const D = this.doors.find(q => q.d.id === a.target.group); if (!D || D.open) return false; this.openDoor(D); return true; }
    return false;
  }
  // a tap on a cell (touch) by someone who cannot: the why line (wobblelive.js says it once)
  // (a creature that can: it acts on the tapped cell)
  tapped(cell, abilities) {
    const th = thingAt(this.w, cell.x, cell.y, cell.z);
    if (th?.kind !== 'wilted') return false;
    if (!(abilities || []).includes('heal')) { this.events.push({ kind: 'heavy', what: th.kind }); return true; }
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
    // bud doors: well for a while, never shut on you (while you are in the room or in the doorway)
    for (const D of this.doors) {
      if (!D.open || t < D.until) continue;
      const r = D.d.room, inside = pos.x >= r.x0 - 0.3 && pos.x < r.x1 + 1.3 && pos.z >= r.z0 - 0.3 && pos.z < r.z1 + 1.3 && pos.y < D.d.g + 3;
      const inDoor = D.d.cells.some(([x, y, z]) => p.overlapsBlock?.(x, y, z));
      if (inside || inDoor) continue;
      D.open = false; for (const [x, y, z] of D.d.cells) this.set(x, y, z, PROP); ev.push({ kind: 'wilted', what: D.d.kind, id: D.d.id });
    }
    this.stepSteps(p, dt, ev);
    for (const e of ev) this.counts[e.kind] = (this.counts[e.kind] ?? 0) + 1;
    this.log.push(...ev); if (this.log.length > 96) this.log.splice(0, this.log.length - 96);
    return ev;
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
      doors: Object.fromEntries(this.doors.map(D => [D.d.id, D.open])),
      flowers: this.flowers.map(f => ({ st: this.flowerState(f), y: +this.headOf(f).toFixed(2) })), riding: this.seat ? this.seat.f.k : null,
    };
  }
}
