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
import { placed } from './practicebook.js';
import { WaysHelp } from './wayshelp.js';
import { addCampFriend } from './campfriends.js'; // (B4: Budling waits at Inkpot Camp once free) // (B4, overnight 2026-12-05/06: step E, the flowers' own clock 'sunsteps') // (overnight 2026-12-05: the places are in the Practice Book; each keeps its layout round its own anchor)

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
export const BUDS = [placed('bud1', [151, 117], { id: 'bud1', x: 151, z: 117 })];      // plank cottages 5 x 5, a bud door south (overnight 2026-12-05: bud2 went with the old Practice Pages)
export const TREE = null; // (was { id: 'hollowtree', x: 138, z: 125 }: a hollow tree trunk 5 x 5, a flower curtain door east; overnight 2026-12-05: one natural spot per ability, the bud hut)
// the Sunflower Steps: the flowers' middles (x, z), their wilted heads' heights (`low`: where you stand on it), how high they rise (`high`);
// the ice pillar with the chest beside the last
export const STEPS = placed('sunsteps', [44, 52], { id: 'sunsteps', z: 52, flowers: [{ x: 44, low: 11, high: 25 }, { x: 48, low: 20, high: 34 }, { x: 52, low: 29, high: 43 }], pillar: { x0: 55, x1: 57, z0: 51, z1: 53, top: 41 }, area: { x0: 38, x1: 60, z0: 46, z1: 58 } });
// THE ENDING (B4, overnight 2026-12-05/06; plans/chapter3-main.md section 6 "Ends with a meaning"): Budling, the sunflowers' little
// gardener (the flower on its head opens on sunny days), hangs in a ball of the Scribble's thorny scribble high over the last sunflower:
// that is why the flowers wilted. While Budling is caught the last head stays up longer at the top (`swings` sways) and sways in the high
// wind along z, toward Budling's ball and back (`sway` blocks, one sway `period` s). Heal! (only riding the last head, looking at it) takes
// `cast` s of keeping still, and it lands only if Budling stays within `close` (along the sway, your feet to the ball) the WHOLE time:
// stand on Budling's side of the head (from its middle it never reaches) and start it as the sway carries you toward it. The ball glows gold exactly while a heal now would land (`budGlow`). Started at any other moment the
// thorns flick you off the flower (you fall: back to the foot); moving or hopping stops it quietly. Freed = Budling goes to Inkpot Camp
// (campfriends.js 'sunflower', saved at once) and THE SUNFLOWERS BLOOM FOR GOOD (`setBloomed`): no flower wilts again, each head goes up and
// down by itself (`BLOOM`), one after the other, so anyone (a non-healer, a friend) rides them up to the pillar.
export const BUD = { id: 'sunflower', key: 'pw:wobble:budling', species: 'budling', sway: 1.2, period: 3.6, swings: 2, d: 2.5, close: 1.0, cast: 0.7, up: 1.25, flick: [0, 3.5, -4.5] };
// the bloomed field: each head goes up (at SUN.rise), stays up `hold`, comes down, rests `rest` at the bottom; the next one `lag` s later
// (it comes up level with the last one's top about a second into its hold: hop across)
export const BLOOM = { hold: 3.5, rest: 2.5, lag: 4 };
// Budling at Inkpot Camp once free (it tends the Camp's flowers for the Wizard; it does not join your team: the Ink Marsh's Rubbit does)
addCampFriend({ id: BUD.id, key: BUD.key, species: BUD.species, name: 'Budling', spot: [-11, -1], line: 'The sun is out again! My flowers say thank you.', thanks: 'The sunflowers bloom for good. Budling waits at Inkpot Camp.' });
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
  const S = SUN, up = (f.high - f.low) / S.rise, hold = f.hold ?? S.hold; // (B4: the last flower holds longer while Budling is caught)
  if (s < S.perk) return f.low;
  if (s < S.perk + up) return f.low + (s - S.perk) * S.rise;
  if (s < S.perk + up + hold) return f.high;
  const k = Math.min(1, (s - S.perk - up - hold) / S.droop);
  return f.high + (f.low - f.high) * k;
}
export const wellFor = f => SUN.perk + (f.high - f.low) / SUN.rise + (f.hold ?? SUN.hold); // a healed flower is well this long, then it droops
// B4: the bloomed field (closed form of the flowers' clock c): flower k's head and what it is doing
export const bloomPeriod = f => 2 * (f.high - f.low) / SUN.rise + BLOOM.hold + BLOOM.rest;
export function bloomAt(f, c) { // -> { y, st: 'rising' | 'top' | 'sinking' | 'bottom' }
  const up = (f.high - f.low) / SUN.rise, P = bloomPeriod(f), u = ((c - f.k * BLOOM.lag) % P + P) % P;
  if (u < up) return { y: f.low + u * SUN.rise, st: 'rising' };
  if (u < up + BLOOM.hold) return { y: f.high, st: 'top' };
  if (u < 2 * up + BLOOM.hold) return { y: f.high - (u - up - BLOOM.hold) * SUN.rise, st: 'sinking' };
  return { y: f.low, st: 'bottom' };
}
// B4: the last head's sway along z (s: seconds since it was healed, flowers' clock): 0 but in its hold at the top while Budling is caught
export function swayAt(f, s) {
  if (s == null || !f.swaying) return 0;
  const top = SUN.perk + (f.high - f.low) / SUN.rise, u = s - top;
  return u > 0 && u < BUD.swings * BUD.period ? BUD.sway * Math.sin(2 * Math.PI * u / BUD.period) : 0;
}
// Budling's ball: over the last flower's top, `d` toward +z, `up` over its head
export const budBall = (f, z) => ({ x: f.x + 0.5, y: f.high + BUD.up, z: z + 0.5 + BUD.d });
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
  if (TREE) { const q = TREE, g = heightAt(q.x + 2.5, q.z + 2.5), cells = [];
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
  // the Sunflower Steps: flat grass, the ice pillar with the chest on top (the flowers are drawn: nothing solid)
  { const S = STEPS, g = heightAt(S.flowers[0].x + 0.5, S.z + 0.5);
    const A = S.area;
    for (let x = A.x0; x <= A.x1; x++) for (let z = A.z0; z <= A.z1; z++) { put(x, g, z, B.GRASS); for (let y = g + 1; y <= 46; y++) put(x, y, z, 0); }
    const P = S.pillar;
    for (let x = P.x0; x <= P.x1; x++) for (let z = P.z0; z <= P.z1; z++) for (let y = g + 1; y <= P.top; y++) put(x, y, z, B.ICE);
    put((P.x0 + P.x1) >> 1, P.top + 1, (P.z0 + P.z1) >> 1, B.CHEST);
    G.steps = { ...S, g };
    spots.push([(A.x0 + A.x1 + 1) / 2, S.z + 0.5, 10]);
    G.place = { id: S.id, needs: 'heal', box: { x0: A.x0 + 1, x1: A.x1 - 1, y0: g - 1, y1: 46, z0: A.z0 + 1, z1: A.z1 - 1 } }; // (B4: taken out of world.needPlaces once the field blooms)
    places.push(G.place);
  }
  return places;
}

// The seat on a sunflower's head (a duck-typed `carry`, player.js): it carries you while the head rises or stands; the stick walks you
// about on it (walk off its edge and you step off), Jump hops off; when the flower droops you slide off.
export class FlowerSeat {
  constructor(run, f, p) { this.run = run; this.f = f; this.rider = p; this.off = [p.pos.x - (f.x + 0.5), p.pos.z - (STEPS.z + 0.5)]; this.wish = [0, 0]; this.spaceHeld = !!p.keys?.Space; }
  where() { return { x: this.f.x + 0.5 + this.off[0], y: this.run.headOf(this.f), z: STEPS.z + 0.5 + this.run.swayOf(this.f) + this.off[1] }; } // (B4: + the last head's sway)
  steer(wx, wz, a) { this.wish = [wx * a, wz * a]; }
  wantsLeave(space) { const fresh = !!space && !this.spaceHeld; this.spaceHeld = !!space; return fresh; }
  leave(jump) {
    const p = this.rider;
    if (!p || p.carry !== this) return;
    p.carry = null; this.rider = null; this.run.seat = null;
    if (jump) p.vel.y = p.ride?.jump ?? 8.6;
    this.run.left = { f: this.f, t: this.run.t };
    if (this.run.cast) { this.run.cast = null; this.run.events.push({ kind: 'budstop' }); } // (B4: hopping off stops a heal of Budling)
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
    this.help = new WaysHelp(); // (B4, step E: the flowers' clock 'sunsteps': Easy / Hard and the kind help; = t on Normal with no misses)
    this.cast = null; this.rode = false; this.freedAt = null; this.bloomOff = 0;
    this.bloomed = null; this.setBloomed(false); // (B4: Budling caught: the last head sways; the game sets it from the saved key)
    this.reset();
  }
  // B4: the flowers' own clock (wayshelp.js: the heads' rise, hold, sway and glow run on it)
  get ct() { return this.help.clock('sunsteps', this.t); }
  get last() { return this.flowers[this.flowers.length - 1] ?? null; }
  // B4: the sunflowers bloom for good (Budling free; the game sets it from the saved key BUD.key, the run when the heal lands) or not
  setBloomed(v) {
    if (this.bloomed === !!v) return;
    this.bloomed = !!v;
    const L = this.last, G = this.w.growheal, P = this.w.needPlaces;
    if (L) { L.swaying = !v; L.hold = v ? undefined : BUD.swings * BUD.period; }
    if (P && G?.place) { const i = P.indexOf(G.place); if (v && i >= 0) P.splice(i, 1); else if (!v && i < 0) P.push(G.place); }
    this.cast = null;
    if (v) { // (riding the last head at its top: the bloomed field starts with it still up there, so it carries you on without a jump)
      const c = this.ct, ride = this.seat && this.seat.f === L && this.flowerState(L) === 'top';
      for (const f of this.flowers) { f.healed = null; f.st = undefined; }
      this.bloomOff = ride ? c - (L.k * BLOOM.lag + (L.high - L.low) / SUN.rise + 0.3) : c;
    } else { for (const f of this.flowers) { f.healed = null; f.st = undefined; } this.bloomOff = 0; if (this.seat?.rider) { this.seat.rider.carry = null; this.seat = null; } }
  }
  swayOf(f) { return this.bloomed ? 0 : swayAt(f, f.healed == null ? null : this.ct - f.healed); }
  // B4: Budling. Where your feet would be riding the last head `s` real seconds from now if you keep still -> does a heal now land?
  // -> null (it lands: Budling stays within BUD.close the whole cast), or the first real moment it would not
  budFail() {
    const S = this.seat, L = this.last;
    if (!S || S.f !== L || this.bloomed || L.healed == null) return 0;
    const ball = budBall(L, STEPS.z), c0 = this.ct - L.healed, r = this.help.rate('sunsteps');
    for (let s = 0; s <= BUD.cast + 1e-9; s += 0.02) {
      const q = c0 + s * r, y = headAt(L, q), z = STEPS.z + 0.5 + swayAt(L, q) + S.off[1];
      if (y < L.high - 0.3 || Math.abs(z - ball.z) > BUD.close) return s; // (along the sway only: from the head's middle it never reaches, go to Budling's side)
    }
    return null;
  }
  budGlow() { return !this.bloomed && !this.cast && this.seat?.f === this.last && this.last?.healed != null && this.budFail() === null; }
  // everything back as built (a new run on the same world: a reload of the live part, each bot try)
  reset() {
    for (const D of this.doors) { for (const [x, y, z] of D.d.cells) this.set(x, y, z, PROP); D.open = false; D.until = -1; }
    for (const f of this.flowers) f.healed = null;
    if (this.seat?.rider) this.seat.rider.carry = null;
    this.seat = null; this.left = null; this.cast = null; this.rode = false;
  }
  // the Sunflower Steps: does the next wilted head glow (a heal now gets you across)? f = the wilted one, you ride the one before it
  healGlow(f) {
    const S = this.seat;
    if (this.bloomed || !S || f.healed != null || S.f.k !== f.k - 1) return false;
    const st = this.flowerState(S.f);
    if (st !== 'perk' && st !== 'rising') return false;
    return glowsAt(this.headOf(S.f) - f.low, S.rider?.ride?.kind === 'sky');
  }
  headOf(f) { return this.bloomed ? bloomAt(f, this.ct - this.bloomOff).y : headAt(f, f.healed == null ? null : this.ct - f.healed); }
  flowerState(f) {
    if (this.bloomed) return bloomAt(f, this.ct - this.bloomOff).st;
    if (f.healed == null) return 'wilted';
    const s = this.ct - f.healed, up = (f.high - f.low) / SUN.rise;
    return s < SUN.perk ? 'perk' : s < SUN.perk + up ? 'rising' : s < wellFor(f) ? 'top' : 'droop';
  }
  // what the big button would act on now: the nearest thing Heal works on (sunflowers: any part of one, the doors: cells, things.js). -> { kind, word, target } or null
  aimed(p, abilities) { return this.aimedRay(p.eyePos, p.forward, abilities); }
  // the same along any ray (a tap on the screen: from the camera, `reach` a bit longer as the camera may be behind you)
  aimedRay(eye, dir, abilities, reach = HEAL.reach) {
    const can = a => (abilities || []).includes(a);
    const hit = aimAt(this.w, eye, dir, reach);
    if (can('heal') && !this.bloomed && !this.cast && this.seat && this.seat.f === this.last && this.last.healed != null) { // (B4: Budling's ball, riding the last head)
      const h = aimBall(eye, dir, budBall(this.last, STEPS.z), 0.9, HEAL.reach);
      if (h) return { kind: 'budling', word: 'Heal!', target: this.last, t: h.t, off: h.off };
    }
    if (can('heal') && this.flowers.length && !this.bloomed) { // (the sunflowers: any part of one, from SUN.reach, with the aim rule's slack; nothing solid in the way)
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
    if (a.kind === 'budling') { this.cast = { t0: this.t, fail: this.budFail() }; this.events.push({ kind: 'budcast' }); return true; } // (B4)
    if (a.kind === 'sunflower') { a.target.healed = this.ct; this.events.push({ kind: 'healed', what: 'sunflower', id: a.target.k }); return true; }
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
    for (const f of this.bloomed ? [] : this.flowers) {
      if (f.healed == null) continue;
      const st = this.flowerState(f);
      if (st !== f.st) { f.st = st; if (st === 'rising') ev.push({ kind: 'rise', id: f.k }); if (st === 'droop') ev.push({ kind: 'droop', id: f.k }); }
      if (st === 'droop' && this.seat?.f === f) { if (this.cast) { this.cast = null; ev.push({ kind: 'budstop' }); } this.seat.leave(false); }
      if (this.ct - f.healed > wellFor(f) + SUN.droop) { f.healed = null; f.st = 'wilted'; ev.push({ kind: 'wilted', what: 'sunflower', id: f.k }); }
    }
    if (this.seat) { // walking about on the head; off its edge = off
      const S = this.seat, [wx, wz] = S.wish, nx = S.off[0] + wx * SUN.walk * dt, nz = S.off[1] + wz * SUN.walk * dt;
      if (Math.hypot(nx, nz) > SUN.r) { const w = S.where(); S.leave(false); pos.set(w.x + wx * 0.15, w.y + 0.01, w.z + wz * 0.15); p.vel.set(0, 0, 0); }
      else S.off = [nx, nz];
      this.stepBud(p, ev);
      return;
    }
    if (this.rode && !p.carry && p.onGround && pos.y < this.w.growheal.steps.g + 1.6) { this.rode = false; this.help.miss('sunsteps'); ev.push({ kind: 'fell' }); } // (B4: a fall to the foot = a miss)
    if (p.carry || p.vel.y > 1.5) return;
    for (const f of this.flowers) {
      const st = this.flowerState(f);
      if (this.left?.f === f && this.t - this.left.t < 0.4) continue; // (not straight back onto the one you hopped off)
      if (!this.bloomed && st !== 'rising' && st !== 'top' && st !== 'perk') continue;
      const h = this.headOf(f);
      if (Math.hypot(pos.x - (f.x + 0.5), pos.z - cz) > SUN.r || pos.y < h - 0.35 || pos.y > h + 0.3) continue;
      this.seat = new FlowerSeat(this, f, p);
      p.carry = this.seat; p.vel.set(0, 0, 0); p.climbing = false; p.pos.y = h;
      this.rode = true;
      ev.push({ kind: 'board', id: f.k });
      if (f === this.last && !this.bloomed) ev.push({ kind: 'budsee' }); // (B4: the first time, a line about Budling)
      break;
    }
  }
  // B4: a heal of Budling under way: moving or leaving the head stops it; the thorns flick you off at the moment Budling is out of reach;
  // kept still to the end = free, and the field blooms for good
  stepBud(p, ev) {
    const C = this.cast, S = this.seat;
    if (!C) return;
    if (!S || S.f !== this.last || S.wish[0] || S.wish[1]) { this.cast = null; ev.push({ kind: 'budstop' }); return; }
    if (C.fail != null && this.t >= C.t0 + C.fail - 1e-9) {
      const w = S.where(), cz = w.z - S.off[1];
      this.cast = null; S.leave(false);
      p.pos.set(w.x, w.y + 0.05, cz - SUN.r - 0.5); p.vel.set(...BUD.flick); // (out past the head's edge, away from Budling: you fall)
      this.left = { f: this.last, t: this.t + 2 };
      ev.push({ kind: 'flick' });
      return;
    }
    if (this.t >= C.t0 + BUD.cast - 1e-9) {
      this.cast = null; this.freedAt = this.t; this.help.won('sunsteps');
      this.setBloomed(true);
      ev.push({ kind: 'freed', x: budBall(this.last, STEPS.z).x, y: budBall(this.last, STEPS.z).y, z: budBall(this.last, STEPS.z).z });
    }
  }
  info() {
    return {
      doors: Object.fromEntries(this.doors.map(D => [D.d.id, D.open])),
      flowers: this.flowers.map(f => ({ st: this.flowerState(f), y: +this.headOf(f).toFixed(2) })), riding: this.seat ? this.seat.f.k : null,
      bloomed: this.bloomed, casting: !!this.cast, budGlow: this.budGlow(), sway: this.last ? +this.swayOf(this.last).toFixed(2) : 0, help: this.help.info(), // (B4)
    };
  }
}
