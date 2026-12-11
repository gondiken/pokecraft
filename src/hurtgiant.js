// Owner 2026-12-05 (plans/chapter3-abilities-build.md section 9, "Heal's two places"; ?preview only, Wobbleland): THE HURT GIANT, Heal's
// first deeper place. Pure, Node-runnable (wayland.js builds it into the land, its Trials steps GiantRun; tests/waysbots.mjs plays it with
// the real Player). Saved: the chest (the game's own, +3 Capture Cubes) and, since the ending (overnight 2026-12-05, task A3), only
// `pw:wobble:mossback` (the little one is free: Mossback is well for good; wobblelive.js GiantLook saves it at once).
//
//   On Glowcap Caves' hilltop (the big hill over the cave, east of the meadow) an old tortoise as big as a house lies by a lake: Mossback,
//   a stone shell with moss on it. The Scribble stuck five glowing scribble thorns in it (the sore spots) and it thrashes in pain.
//   Heal's ONE rule, unchanged: look at what is hurt and press the big button ("Heal!"; only a healer). Here:
//   * the sore spots glow ONE AT A TIME, each across its body from the last (tail, neck, back left leg, right side, front left leg); owner
//     2026-12-05 ("I don't know what's supposed to happen ... nothing changed"): the glowing one stays lit until it is healed (it used to
//     hop on after 2.6 s), and a row of five hearts over its shell fills one by one (charm.js' hearts); only the glowing one can be healed, only from its own side (where the thorn sticks out, within GIANT.reach), and a heal takes a moment
//     (GIANT.cast: its sparkles going in) while you keep still: running past mashing never heals;
//   * it thrashes at you: a red ring on the ground follows where you are GOING (GIANT.track s), then stops still (GIANT.lock s) and its
//     tail or its foot slams down there. In the ring = a soft puff back to where you came up the hill, and the last healed thorn is back (one heart goes
//     dark, GIANT.undo; a heal now takes 1.3 s (it was 0.8): with a steady glow, walking to each thorn and healing whatever the ring does
//     won unless the heal is long enough for a ring to come; owner 2026-12-05: it used to bring every thorn back, which read as "nothing changed").
//     Standing still: it lands on you. Walking on: it lands where you walk. Step out of the ring once it stops: safe;
//   * each healed thorn calms it a little (a longer rest between slams); with all five healed it smiles, lowers its head, and a step onto
//     the pad in front of it (a gold glow) puts you on its back: it swims you across the lake to the Ice Fort (walls of ice nobody grips,
//     higher than wings go, a log gate that only opens for the giant) with the chest inside. Walk out of the gate: it swims you back.
//   * Not Charm: nothing about its eyes or when it looks at you; the skill is moving round a moving danger to the one spot that glows now.
//   The world heals: go far away (GIANT.away) and it is hurt again (the thorns back, it swims home).
//
//   THE ENDING (overnight 2026-12-05, task A3; owner: "after passing that ink marsh is again just a treasure chest? what's the point?"):
//   why was Mossback so upset? Its little one is FROZEN in the Ice Fort: the Scribble shut it in a block of ice (four shells, THAW) and
//   left a ring of frost scribbles circling it (the frost guard: shards with gaps). Burn's ONE meaning, fire melts ice (things.js kind
//   `frozen`, "Burn!" only for a burner):
//   * a flame melts one shell when it burns THAW.burn s through a GAP in the frost guard (you keep still, as for a heal);
//   * a frost shard crossing your flame's line meanwhile blows it out: "Brr!" the last melted shell freezes again and your fire needs
//     THAW.cool s to catch. So a press at any moment (mashing, press-and-wait) mostly blows out and the ice grows back: the skill is to
//     press as a gap ARRIVES at your side, so it is still there when the flame gets through. Each shell's guard turns another way / faster
//     / with more gaps (THAW.shells); the guard's turning runs on the place's own clock (wayshelp.js 'thaw': Easy / Hard, kind help);
//   * walking out of the fort lets the cold back in: every shell freezes again (until it is free);
//   * a creature that cannot Burn is told why (and the fort is a need place: after real tries the card "Needs Burn", Swap).
//   Freed: its colours come back, it hops out of the gate onto Mossback's shell, and Mossback is well FOR GOOD (no thorns, never hurt again
//   when you go away; the need places' cards go) and becomes a FERRY round the lake with its little one riding along: Home -> the Ice
//   Fort -> the Marsh Landing (the lake's south shore, by the Ink Marsh's mouth: Heal's two places joined) -> Home. The little one stays
//   with its parent (a family together again; it does not join your team).
import { B } from './blocks.js';
import { aimBall } from './aimrule.js';
import { WaysHelp } from './wayshelp.js';

// x, z: the giant's middle (it faces +x, east, toward the lake); y: where you stand on the hilltop (the cave's roof is 19, its grass 20);
// a, b: its body's half length and half width (nobody walks through it); start: where you come up the hill (and are puffed back to);
// reach: how far Heal reaches a thorn; glow / dark: how long each thorn glows, and the pause between two; cast: a heal takes this long
// (its sparkles going in; you keep still, within `still`, or it fizzles; the thorn keeps glowing meanwhile); track / lock: the slam's ring
// follows where you are going, then stays still; ring: its radius; lead: at most this far ahead of you; gap / calm: the rest between two
// slams, and how much longer it gets per healed thorn; range: it only thrashes at you this close; away / awayFor: further than this for
// this long and it is hurt again; lake: the water; fort: the Ice Fort (walls x0..x1, z0..z1, from the hilltop up to `top`), its gate in
// the west wall (z 99..101, 3 high), the chest (the lake lies in ONE chunk, x 208..223, z 96..111: one water mesh, two draw calls); pad: where you climb on (its head, at home and at the dock); dock: where it stops by the
// fort; speed: how fast it swims (blocks a second); back: how high you sit on its shell
export const GIANT = {
  id: 'hurtgiant', x: 196.5, z: 100.5, y: 21, a: 4.4, b: 2.9, start: [185.5, 100.5], box: { x0: 181, x1: 223, z0: 89, z1: 112 },
  reach: 4.5, glow: 2.6, dark: 1.6, cast: 1.3, still: 0.6, track: 0.3, lock: 0.9, ring: 2.0, lead: 7, gap: 1.6, calm: 0.2, range: 10.5, away: 30, awayFor: 3,
  lake: { x0: 208, x1: 222, z0: 96, z1: 111 }, fort: { x0: 215, x1: 221, z0: 97, z1: 103, top: 28 }, gate: { x: 215, z0: 99, z1: 101, h: 3 },
  chest: [219, 100], undo: 1, pad: 6.1, dock: 209.5, speed: 2.6, back: 2.5, turn: 1.6,
};
// The sore spots in the giant's own frame (lx forward, lz to its right side = +z), h: how high over the ground, n: the way it sticks out
// (you heal it from that side). They glow in ORDER: always across the body from the last one (you must go round it).
export const SORES = [
  { id: 'tail', lx: -4.9, lz: 0, h: 0.9, n: [-1, 0] },
  { id: 'backleg', lx: -2.4, lz: -2.8, h: 1.2, n: [-0.5, -0.87] },
  { id: 'frontleg', lx: 1.8, lz: -2.8, h: 1.4, n: [0.45, -0.89] },
  { id: 'neck', lx: 4.3, lz: 1.1, h: 1.7, n: [0.71, 0.71] },
  { id: 'side', lx: -0.8, lz: 2.95, h: 1.5, n: [0, 1] },
];
export const ORDER = [0, 3, 1, 4, 2]; // (tail, neck, back leg, side, front leg)
export const SURFACE = 20; // (the hilltop's grass over Glowcap Caves: wobbleland.js CAVE.roof + 1; heightAt gives the cave's floor there)

// where a thorn is now (the giant at gx) and how far `pos` is out on its side (> 0: its side)
export function soreAt(k, gx = GIANT.x) { const S = SORES[k]; return { x: gx + S.lx, y: GIANT.y + S.h, z: GIANT.z + S.lz, nx: S.n[0], nz: S.n[1] }; }
export const outward = (c, pos) => (pos.x - c.x) * c.nx + (pos.z - c.z) * c.nz;
// where a heal of sore c may come from: beside it on its own side (outward), or (owner 2026-12-06: a flier lands on the shell, and
// "Heal!" never came) from above it: on the shell's edge over it or hovering over it, not from the shell's middle (still go round)
export const ABOVE = { y: 0.8, back: 2.2 };
export const onItsSide = (c, pos) => outward(c, pos) >= 0.2 || (pos.y > c.y + ABOVE.y && outward(c, pos) > -ABOVE.back);
// where a healer stands to heal thorn k (d out from it), and the rest between two slams after n healed thorns
export function healSpot(k, d = 2.4) { const c = soreAt(k); return { x: c.x + c.nx * d, z: c.z + c.nz * d }; }
export const gapAfter = n => GIANT.gap + GIANT.calm * n;
// inside the body (an ellipse round its middle, with your own half width)?
export function inBody(x, z, gx = GIANT.x, r = 0.3, gz = GIANT.z, h = 0) {
  const dx = x - gx, dz = z - gz, c = Math.cos(h), s = Math.sin(h), u = (dx * c + dz * s) / (GIANT.a + r), v = (-dx * s + dz * c) / (GIANT.b + r);
  return u * u + v * v < 1;
}
// the next thorn to glow after thorn `last` (-1: none yet): the next unhealed one in ORDER
export function nextSore(healed, last) { const i0 = ORDER.indexOf(last); for (let i = 1; i <= ORDER.length; i++) { const k = ORDER[(i0 + i + ORDER.length) % ORDER.length]; if (!healed[k]) return k; } return -1; }
const inFort = pos => { const F = GIANT.fort; return pos.x >= F.x0 + 1 && pos.x < F.x1 && pos.z >= F.z0 + 1 && pos.z < F.z1 && pos.y < GIANT.y + 4; };

// THE LITTLE ONE (the ending). x, z: the frozen block's middle (in the fort, west of the chest; cells: two hidden solid blocks, things.js
// kind `frozen`), y: its middle's height, r: a look within this of it aims at it (with aimrule.js' slack), reach: Burn reaches it this far;
// burn: s a flame takes to melt a shell (keep still within `still`), cool: s before a blown-out fire catches again; guard: the frost
// guard's radius (drawn), edge: rad of a flame's half width (a shard this close blocks it); away: s out of the fort and the shells freeze
// again; shells: one per ice shell, melted in this order (gaps: how many gaps in the guard, w: each gap's width (rad), speed (rad/s on the
// place's clock), dir: +1 turns from +x toward +z, a0: where the first gap starts). Tuned with tests/waysbots.mjs runThaw: a gap passes in
// about 1.5 s, so a press within about 0.5 s of a gap's edge reaching you melts the shell (a child 0.35 s late still does).
export const THAW = {
  x: 217.5, z: 100.5, y: 21.95, cells: [[217, 21, 100], [217, 22, 100]], r: 0.95, reach: 4.5,
  burn: 1.0, still: 0.6, cool: 1.6, guard: 1.2, edge: 0.05, away: 1.5,
  shells: [
    { gaps: 2, w: 1.3, speed: 0.8, dir: 1, a0: 0.4 },
    { gaps: 2, w: 1.4, speed: 0.9, dir: -1, a0: 1.9 },
    { gaps: 3, w: 1.3, speed: 0.8, dir: 1, a0: 0.9 },
    { gaps: 2, w: 1.55, speed: 1.0, dir: -1, a0: 2.6 },
  ],
};
export const FAMILY_KEY = 'pw:wobble:mossback'; // (saved at once when the little one is free: Mossback is well for good)
const TAU = Math.PI * 2, wrap = a => ((a % TAU) + TAU + Math.PI) % TAU - Math.PI;
// the frost guard of shell k at the place's clock c: where gap j's middle is (rad round the block, atan2(z, x))
export const gapMid = (k, j, c) => { const S = THAW.shells[k]; return S.a0 + S.dir * S.speed * c + j * TAU / S.gaps; };
// how long (on the clock) the line from angle `ang` stays clear of shell k's shards from clock c: 0 = a shard is on it now
export function clearFor(k, ang, c) {
  const S = THAW.shells[k], hw = S.w / 2 - THAW.edge;
  for (let j = 0; j < S.gaps; j++) {
    const u = wrap(ang - gapMid(k, j, c));
    if (Math.abs(u) <= hw) return S.dir > 0 ? (u + hw) / S.speed : (hw - u) / S.speed;
  }
  return 0;
}
// how long (on the clock) until the next gap of shell k reaches angle `ang` (0 = in a gap now)
export function gapIn(k, ang, c) {
  const S = THAW.shells[k], hw = S.w / 2 - THAW.edge;
  let best = Infinity;
  for (let j = 0; j < S.gaps; j++) {
    const u = wrap(ang - gapMid(k, j, c));
    if (Math.abs(u) <= hw) return 0;
    const d = S.dir > 0 ? ((u - hw) % TAU + TAU) % TAU : ((-u - hw) % TAU + TAU) % TAU; // (the gap's leading edge travelling toward ang)
    best = Math.min(best, d / S.speed);
  }
  return best;
}
export const angleAt = pos => Math.atan2(pos.z - THAW.z, pos.x - THAW.x);
export const inFortAt = inFort;

// The ferry's stops once Mossback is well for good (x, z: its middle; h: the way it faces, rad from +x toward +z; set: where a rider is
// set down; the dock has no pad: you walk out of the fort's gate onto it; via: points it swims through first, and back out through when it
// leaves). The Marsh Landing: inside the Ink Marsh's mouth, up the ink rapids (inkmarsh.js RAPIDS) that only Mossback swims up. Once well for good it also comes to you (stepCall): to the mouth when you are in the marsh's
// lane without it, home when you are on the lake's side and it waits at the mouth.
export const STOPS = {
  home: { x: GIANT.x, z: GIANT.z, h: 0, set: [GIANT.x + GIANT.pad, GIANT.z + 2.3], face: Math.PI },
  dock: { x: GIANT.dock, z: GIANT.z, h: 0, set: [GIANT.fort.x0 + 1.7, GIANT.z], face: -Math.PI / 2 },
  land: { x: 214.5, z: 117, h: Math.PI / 2, set: [211.2, 123], face: Math.PI, name: 'Marsh Landing', via: [[214.5, 106.5]] }, // (owner 2026-12-07: up the ink rapids (inkmarsh.js RAPIDS), its head at the Marsh Landing; `via`: the lake in front of the tunnel)
};
export const NEXT_STOP = { home: 'dock', dock: 'land', land: 'home' };
export const padOf = (gx, gz, h) => ({ x: gx + Math.cos(h) * GIANT.pad, z: gz + Math.sin(h) * GIANT.pad });

// The blocks (wayland.js waysLand). The box is levelled to the hilltop (the hill's little bumps cleared), the lake, the fort; registers
// world.giant; returns the place.
export function giantLand(world, put) {
  const G = GIANT, X = G.box, L = G.lake, F = G.fort, y0 = SURFACE;
  for (let x = X.x0; x <= X.x1; x++) for (let z = X.z0; z <= X.z1; z++) {
    const lake = x >= L.x0 && x <= L.x1 && z >= L.z0 && z <= L.z1;
    put(x, y0, z, lake ? B.WATER : B.GRASS);
    for (let y = y0 + 1; y <= 32; y++) put(x, y, z, 0);
  }
  // the Ice Fort: a stone floor over the water, walls of ice higher than wings go (FLY_CEILING 26) and nobody grips, the log gate
  for (let x = F.x0; x <= F.x1; x++) for (let z = F.z0; z <= F.z1; z++) {
    put(x, y0, z, B.STONE_BRICKS);
    const wall = x === F.x0 || x === F.x1 || z === F.z0 || z === F.z1;
    if (wall) for (let y = y0 + 1; y <= F.top; y++) put(x, y, z, B.ICE);
  }
  const gate = [];
  for (let z = G.gate.z0; z <= G.gate.z1; z++) for (let y = y0 + 1; y <= y0 + G.gate.h; y++) { put(G.gate.x, y, z, B.LOG); gate.push([G.gate.x, y, z]); }
  put(G.chest[0], y0 + 1, G.chest[1], B.CHEST);
  // the ending: the little one frozen in its block of ice (hidden solid cells under the model, things.js kind `frozen`)
  world.things ??= new Map();
  for (const [x, y, z] of THAW.cells) { put(x, y, z, B.HOUSE_PROP); if (world.inBounds?.(x, y, z)) world.things.set(world.index(x, y, z), { kind: 'frozen', group: 'babyice' }); }
  const needs = [{ id: G.id, needs: 'heal', box: { x0: X.x0, x1: L.x0 + 1, y0: y0 - 1, y1: y0 + 8, z0: X.z0, z1: X.z1 + 1 } },
    { id: 'icefort', needs: 'burn', box: { x0: F.x0 + 1, x1: F.x1 - 1, y0: y0, y1: y0 + 4, z0: F.z0 + 1, z1: F.z1 - 1 } }]; // (the fort: Burn, for the frozen little one)
  world.giant = { ...G, gateCells: gate, reunited: false, needs };
  (world.colourSpots ??= []).push([G.x, G.z, 10]);
  return needs.slice();
}

// riding on its shell (a `carry`): it swims you across; Jump lets go (into the lake)
export class GiantSeat {
  constructor(run, p) { this.run = run; this.rider = p; this.spaceHeld = !!p.keys?.Space; }
  where() { return { x: this.run.gx, y: GIANT.y + GIANT.back, z: this.run.gz }; }
  steer() {}
  wantsLeave(space) { const fresh = !!space && !this.spaceHeld; this.spaceHeld = !!space; return fresh; }
  leave(jump) {
    const p = this.rider;
    if (!p || p.carry !== this) return;
    p.carry = null; this.rider = null; this.run.seat = null;
    if (jump) p.vel.y = p.ride?.jump ?? 8.6;
    this.run.events.push({ kind: 'off' });
  }
  safe() { return { x: GIANT.start[0], y: GIANT.y, z: GIANT.start[1] }; }
}

// The rules, one step after the player moved. set(x, y, z, id): a live block (LiveCells in the game: never solid inside you).
// state: 'hurt' (thorns; it thrashes) -> 'well' (home, waiting) -> 'out' (swimming you to the fort) -> 'docked' -> 'back' -> 'well'.
// -> events [{ kind: 'glow' | 'dim' | 'windup' | 'lock' | 'slam' | 'thumped' | 'healed' | 'well' | 'board' | 'docked' | 'home' | 'off' |
//    'gate' | 'heavy' | 'hurtagain', ... }]
export class GiantRun {
  constructor(world, set) {
    this.w = world; this.set = set; this.t = 0; this.events = []; this.log = []; this.counts = {};
    this.R = world.giant ?? null;
    this.seat = null;
    this.help = new WaysHelp(); // (step E: the slams' clock 'giant' and the frost guard's 'thaw': Easy / Hard and the kind help, wayshelp.js)
    this.places = world.giant?.needs ?? []; // (the need places Mossback's ending takes away while it is well for good)
    this.reset();
    this.resetThaw();
  }
  get reunited() { return !!this.R?.reunited; }
  get clockT() { return this.help.clock('giant', this.t); } // the slams' clock (= t on Normal with no misses)
  get thawT() { return this.help.clock('thaw', this.t); } // the frost guard's clock
  // everything back as built (a new run, a puff back, the world healing). Well for good: Mossback waits at home, nothing hurts.
  reset() {
    if (this.seat?.rider) this.seat.rider.carry = null;
    this.seat = null;
    this.healed = SORES.map(() => !!this.reunited); this.order = []; // (the healed thorns in the order you healed them)
    this.state = this.reunited ? 'well' : 'hurt'; this.gx = GIANT.x; this.gz = GIANT.z; this.h = 0; this.at = 'home'; this.legs = []; this.to = null;
    this.cur = -1; this.until = 0; this.nextGlow = this.t + 0.4; this.last = -1; this.casting = null;
    this.atk = null; this.nextAtk = this.clockT + 1.2;
    this.farT = 0; this.gateOpen = false;
    if (this.R) for (const [x, y, z] of this.R.gateCells) this.set(x, y, z, B.LOG);
  }
  // the little one's ice as built: every shell frozen (the cold came back), no flame
  resetThaw() { this.shells = 0; this.flame = null; this.coolUntil = -1; this.awayT = 0; this.freedAt = null; }
  // Mossback is well for good (the little one free; the game sets it from the saved key `FAMILY_KEY`, the run when the last shell melts)
  setReunited(v) {
    if (!this.R || !!v === this.reunited) return;
    this.R.reunited = !!v;
    for (const [x, y, z] of THAW.cells) this.set(x, y, z, v ? B.AIR : B.HOUSE_PROP);
    this.quietFort(v);
    const P = this.w.needPlaces;
    if (P) { for (const q of this.places) { const i = P.indexOf(q); if (v && i >= 0) P.splice(i, 1); else if (!v && i < 0) P.push(q); } }
    if (v) {
      this.resetThaw(); this.shells = THAW.shells.length;
      if (this.state === 'hurt') { this.healed = SORES.map(() => true); this.order = []; this.state = 'well'; this.atk = null; this.casting = null; this.cur = -1; }
    } else { this.reset(); this.resetThaw(); }
  }
  // well for good: the fort's own ice walls have nothing left to melt, so they stop offering "Burn!" (any other ice keeps things.js'
  // one rule). A things.js entry with no THINGS kind = nothing to act on and no why line; taken away again if it ever goes back.
  quietFort(v) {
    const w = this.w, F = GIANT.fort;
    if (!w?.index) return;
    w.things ??= new Map();
    for (let x = F.x0; x <= F.x1; x++) for (let z = F.z0; z <= F.z1; z++) {
      if (x !== F.x0 && x !== F.x1 && z !== F.z0 && z !== F.z1) continue;
      for (let y = SURFACE + 1; y <= F.top; y++) {
        if (!w.inBounds(x, y, z)) continue;
        const i = w.index(x, y, z), th = w.things.get(i);
        if (v && !th) w.things.set(i, { kind: 'quiet', fort: true });
        else if (!v && th?.fort) w.things.delete(i);
      }
    }
  }
  get nHealed() { return this.healed.filter(Boolean).length; }
  // what the big button would act on now: the glowing thorn, from its side, within reach; or the frozen little one (a burner in the
  // fort, no flame on and its fire caught). -> { kind, word, k, t, off } or null
  aimed(p, abilities) { return this.aimedRay(p.eyePos, p.forward, abilities, GIANT.reach, p.pos); }
  aimedRay(eye, dir, abilities, reach = GIANT.reach, from = eye) {
    if (!this.R) return null;
    if (!this.reunited && inFort(from)) return this.thawAimed(eye, dir, abilities, reach === GIANT.reach ? THAW.reach : reach);
    if (this.state !== 'hurt' || this.cur < 0 || this.casting || !(abilities || []).includes('heal')) return null;
    const c = soreAt(this.cur, this.gx);
    if (!onItsSide(c, from) || Math.hypot(from.x - c.x, from.z - c.z) > GIANT.reach) return null; // (its side, within reach of where you stand)
    const h = aimBall(eye, dir, c, 0.5, reach + 0.5);
    return h ? { kind: 'sore', word: 'Heal!', k: this.cur, t: h.t, off: h.off } : null;
  }
  thawAimed(eye, dir, abilities, reach = THAW.reach) {
    if (this.reunited || this.flame || this.freedAt != null || !(abilities || []).includes('burn')) return null;
    const h = aimBall(eye, dir, { x: THAW.x, y: THAW.y, z: THAW.z }, THAW.r, reach + 0.5);
    return h ? { kind: 'thaw', word: 'Burn!', t: h.t, off: h.off } : null;
  }
  use(p, abilities) { return this.act(this.aimed(p, abilities), p.pos); }
  useRay(eye, dir, abilities, reach, from) { return this.act(this.aimedRay(eye, dir, abilities, reach, from), from); }
  act(a, from = null) {
    if (a?.kind === 'thaw') return this.light(from);
    if (!a || a.k !== this.cur || this.healed[a.k] || this.casting) return false;
    const c = soreAt(a.k, this.gx);
    this.casting = { k: a.k, at: this.t + GIANT.cast, x: from?.x ?? null, z: from?.z ?? null };
    this.until = Math.max(this.until, this.casting.at); // (it keeps glowing while its thorn is being healed)
    this.events.push({ kind: 'healing', k: a.k, x: c.x, y: c.y, z: c.z });
    return true;
  }
  // "Burn!" at the frozen little one: a flame from where you stand. Through a gap that stays open THAW.burn s it melts a shell; a shard
  // crossing the line first blows it out. Decided at once from the guard's closed form (the clock's rate cannot change during a flame:
  // only a miss changes it), so 60 and 20 fps agree exactly.
  light(from) {
    if (!from || this.flame || this.reunited || this.shells >= THAW.shells.length) return false;
    if (this.t < this.coolUntil) { this.events.push({ kind: 'cold', left: this.coolUntil - this.t }); return true; }
    const k = this.shells, ang = angleAt(from), clear = clearFor(k, ang, this.thawT) / this.help.rate('thaw');
    this.flame = { k, x: from.x, z: from.z, ang, t0: this.t, at: this.t + THAW.burn, out: clear >= THAW.burn ? null : this.t + clear };
    this.events.push({ kind: 'flame', k, x: from.x, z: from.z });
    return true;
  }
  healDone() {
    const k = this.casting.k, c = soreAt(k, this.gx);
    this.casting = null; this.healed[k] = true; this.order.push(k); this.cur = -1; this.nextGlow = this.t + GIANT.dark;
    this.events.push({ kind: 'healed', k, n: this.nHealed, x: c.x, y: c.y, z: c.z });
    if (this.nHealed === SORES.length) { this.state = 'well'; this.atk = null; this.help.won('giant'); this.events.push({ kind: 'well' }); }
  }
  // E / a tap at the giant by a creature without Heal (or with nothing glowing), or at the frozen little one without Burn: why, once
  why(eye, dir, abilities, reach = 7) {
    if (!this.R) return false;
    const ab = abilities || [];
    if (!this.reunited && this.freedAt == null && !ab.includes('burn') && inFort(eye) && aimBall(eye, dir, { x: THAW.x, y: THAW.y, z: THAW.z }, THAW.r + 0.3, THAW.reach + 1)) { this.events.push({ kind: 'heavy', what: 'frozen' }); return true; }
    if (this.state !== 'hurt') return false;
    if (ab.includes('heal')) { // owner 2026-12-06 ("it never ever shows Heal"): a healer pressing at Mossback where no heal is offered is told where to go
      if (this.casting || !aimBall(eye, dir, { x: this.gx, y: GIANT.y + 1.5, z: this.gz }, GIANT.a, reach)) return false;
      this.events.push({ kind: 'heavy', what: this.cur < 0 ? 'wait' : 'side' });
      return true;
    }
    const h = aimBall(eye, dir, { x: this.gx, y: GIANT.y + 1.5, z: this.gz }, GIANT.b, reach);
    if (!h) return false;
    this.events.push({ kind: 'heavy', what: 'giant' });
    return true;
  }
  inFort(pos) { return inFort(pos); }
  // a slam's ring now: { x, z, r, phase: 'track' | 'lock', k: 0..1 of its phase, kind: 'tail' | 'foot' } or null (the drawing reads it)
  ring() {
    const A = this.atk;
    if (!A) return null;
    const c = this.clockT, lock = c >= A.lockAt, k = lock ? (c - A.lockAt) / GIANT.lock : (c - A.t0) / GIANT.track;
    return { x: A.x, z: A.z, r: GIANT.ring, phase: lock ? 'lock' : 'track', k: Math.min(1, k), kind: A.kind };
  }
  // the frost guard now (the drawing reads it): the shell being melted, its gaps' middles and width, the flame
  guard() {
    if (this.reunited || this.shells >= THAW.shells.length) return null;
    const k = this.shells, S = THAW.shells[k], c = this.thawT;
    return { k, gaps: Array.from({ length: S.gaps }, (_, j) => gapMid(k, j, c)), w: S.w, flame: this.flame ? { ...this.flame, k: Math.min(1, (this.t - this.flame.t0) / THAW.burn) } : null, cold: Math.max(0, this.coolUntil - this.t) };
  }
  aim(p) { // where it slams if it starts now: ahead of you by your speed, at most GIANT.lead
    const vx = p.vel?.x ?? 0, vz = p.vel?.z ?? 0, s = Math.hypot(vx, vz) * GIANT.lock, k = s > GIANT.lead ? GIANT.lead / s : 1;
    return { x: p.pos.x + vx * GIANT.lock * k, z: p.pos.z + vz * GIANT.lock * k };
  }
  puff(p, ev) {
    p.pos.set(GIANT.start[0], GIANT.y, GIANT.start[1]); p.vel?.set?.(0, 0, 0); p.yaw = -Math.PI / 2; p.climbing = false;
    if (p.ride?.kind === 'sky') p.vel.y = 0;
    // the last healed thorn comes back (glowing: heal it again); the others stay healed
    let back = null;
    for (let i = 0; i < GIANT.undo && this.order.length; i++) { back = this.order.pop(); this.healed[back] = false; ev.push({ kind: 'thornback', k: back }); }
    if (this.cur >= 0) ev.push({ kind: 'dim', k: this.cur });
    this.help.miss('giant');
    this.casting = null; this.atk = null; this.nextAtk = this.clockT + 1.2;
    this.cur = back ?? -1; this.last = this.cur; this.nextGlow = this.t + 0.4;
    if (this.cur >= 0) ev.push({ kind: 'glow', k: this.cur });
    ev.push({ kind: 'thumped', back: back ?? null });
  }
  step(p, dt) {
    this.t += dt;
    const ev = this.events; this.events = [];
    if (!this.R) return ev;
    const pos = p.pos, G = GIANT;
    // the world heals: far away for a while and it is hurt again (it swims home). Well for good: never again.
    const far = Math.hypot(pos.x - G.x, pos.z - G.z) > G.away && !this.seat && !inFort(pos);
    this.farT = far ? this.farT + dt : 0;
    if (!this.reunited && this.farT > G.awayFor && (this.state !== 'hurt' || this.nHealed > 0 || this.gx !== G.x)) { this.reset(); ev.push({ kind: 'hurtagain' }); }
    if (this.state === 'hurt') this.stepHurt(p, dt, ev);
    else this.stepWell(p, dt, ev);
    if (!this.reunited) this.stepThaw(p, dt, ev);
    // nobody walks through it (a flier high over its shell may)
    if (!this.seat && pos.y < G.y + 3 && inBody(pos.x, pos.z, this.gx, 0.3, this.gz, this.h)) {
      const c = Math.cos(this.h), s = Math.sin(this.h);
      let dx = pos.x - this.gx, dz = pos.z - this.gz;
      if (Math.hypot(dx, dz) < 1e-6) { dx = -c; dz = -s; }
      const lx = dx * c + dz * s, lz = -dx * s + dz * c, u = lx / (G.a + 0.3), v = lz / (G.b + 0.3), k = 1.001 / Math.hypot(u, v);
      pos.x = this.gx + (lx * c - lz * s) * k; pos.z = this.gz + (lx * s + lz * c) * k;
    }
    // the gate: open while the giant waits at the fort or you are inside (never shut on you)
    const want = this.state === 'docked' || inFort(pos);
    if (want !== this.gateOpen) {
      const blocked = !want && this.R.gateCells.some(([x, y, z]) => p.overlapsBlock?.(x, y, z));
      if (!blocked) { this.gateOpen = want; for (const [x, y, z] of this.R.gateCells) this.set(x, y, z, want ? B.AIR : B.LOG); ev.push({ kind: 'gate', open: want }); }
    }
    return this.done(ev);
  }
  stepThaw(p, dt, ev) {
    const t = this.t, F = this.flame, pos = p.pos;
    if (this.freedAt != null) return;
    if (F) {
      if (Math.hypot(pos.x - F.x, pos.z - F.z) > THAW.still) { this.flame = null; ev.push({ kind: 'flameout', k: F.k }); } // (you moved: the flame just stops)
      else if (F.out != null && t >= F.out) { // a frost shard crossed it: Brr! the last melted shell freezes again
        this.flame = null; this.coolUntil = t + THAW.cool; this.help.miss('thaw');
        const back = this.shells > 0; if (back) this.shells--;
        ev.push({ kind: 'frosted', k: F.k, back, shells: this.shells });
      } else if (t >= F.at) {
        this.flame = null; this.shells++;
        ev.push({ kind: 'shell', n: this.shells, of: THAW.shells.length });
        if (this.shells >= THAW.shells.length) { this.freedAt = t; this.help.won('thaw'); this.setReunited(true); ev.push({ kind: 'freed' }); }
      }
    }
    // out of the fort: the cold comes back in (every shell freezes again)
    if (!inFort(pos) && this.freedAt == null && (this.shells > 0 || this.flame)) {
      this.awayT += dt;
      if (this.awayT > THAW.away) { const n = this.shells; this.flame = null; this.shells = 0; this.awayT = 0; if (n) ev.push({ kind: 'refroze', n }); }
    } else this.awayT = 0;
  }
  stepHurt(p, dt, ev) {
    const t = this.t, G = GIANT, pos = p.pos, c = this.clockT;
    // a heal under way: done after GIANT.cast; moving away (or a slam on you) and it fizzles
    if (this.casting) {
      const C = this.casting;
      if (C.x == null) { C.x = pos.x; C.z = pos.z; }
      if (Math.hypot(pos.x - C.x, pos.z - C.z) > G.still) { ev.push({ kind: 'fizzle', k: C.k }); this.casting = null; this.until = Math.max(this.until, t + 0.3); }
      else if (t >= C.at) this.healDone();
    }
    if (this.state !== 'hurt') return;
    // the thorns glow one at a time, each across the body from the last
    if (this.cur < 0 && t >= this.nextGlow) {
      this.cur = nextSore(this.healed, this.last);
      this.last = this.cur;
      ev.push({ kind: 'glow', k: this.cur });
    }
    // it thrashes at you (only when you are close): the ring follows where you are going, stops, the slam (on the place's clock)
    const close = Math.hypot(pos.x - this.gx, pos.z - G.z) < G.range && pos.y < G.y + 6;
    if (!this.atk) {
      if (!close) { this.nextAtk = Math.max(this.nextAtk, c + 0.8); return; }
      if (c < this.nextAtk) return;
      const a = this.aim(p), lx = a.x - this.gx;
      this.atk = { t0: c, lockAt: c + G.track, slamAt: c + G.track + G.lock, x: a.x, z: a.z, locked: false, kind: lx < -0.5 ? 'tail' : 'foot' };
      ev.push({ kind: 'windup', x: a.x, z: a.z, what: this.atk.kind });
      return;
    }
    const A = this.atk;
    if (!A.locked) {
      if (c < A.lockAt) { const a = this.aim(p); A.x = a.x; A.z = a.z; A.kind = a.x - this.gx < -0.5 ? 'tail' : 'foot'; return; }
      A.locked = true; ev.push({ kind: 'lock', x: A.x, z: A.z });
    }
    if (c < A.slamAt) return;
    const hit = Math.hypot(pos.x - A.x, pos.z - A.z) < G.ring + 0.3 && pos.y < G.y + 6;
    ev.push({ kind: 'slam', x: A.x, z: A.z, hit, what: A.kind });
    this.atk = null; this.nextAtk = c + gapAfter(this.nHealed);
    if (hit) this.puff(p, ev);
  }
  // where it goes next from the stop it is at: home <-> the fort until it is well for good, then round the lake (NEXT_STOP)
  nextStop(at) { return this.reunited ? NEXT_STOP[at] : at === 'home' ? 'dock' : 'home'; }
  pad() { return this.state === 'well' ? padOf(this.gx, this.gz, this.h) : null; }
  stepWell(p, dt, ev) {
    const G = GIANT, pos = p.pos;
    if (this.state === 'well' || this.state === 'docked') { // a step onto the pad in front of its head: on its back
      const pad = this.pad(), onPad = !!pad && Math.hypot(pos.x - pad.x, pos.z - pad.z) < 1.4 && pos.y < G.y + 1.5 && p.onGround !== false;
      const outGate = this.state === 'docked' && pos.x < G.gate.x + 0.95 && pos.x > G.gate.x - 0.6 && Math.abs(pos.z - G.z) < 1.6 && pos.y < G.y + 3; // (walking out of the gate)
      if (onPad || outGate) {
        const at = this.state === 'docked' ? 'dock' : this.at, to = this.nextStop(at);
        this.seat = new GiantSeat(this, p); p.carry = this.seat; p.vel?.set?.(0, 0, 0);
        this.to = to; this.legs = this.route(STOPS[to]);
        this.state = to === 'dock' ? 'out' : to === 'home' ? 'back' : 'ferry';
        if (at === 'dock' && !this.reunited && this.shells > 0) { this.shells = 0; this.flame = null; ev.push({ kind: 'refroze', n: 1 }); } // (leaving: the cold comes back)
        ev.push({ kind: 'board', to: this.state, stop: to });
        return;
      }
      // owner 2026-12-07: well for good, it comes to you across the ink river (no rider): to the marsh's mouth when you are in the marsh's
      // lane, home when you are on the lake's side and it is not there
      if (this.reunited && pos.y < G.y + 4) {
        const lane = pos.z >= 121.9 && pos.z < 160 && pos.x >= 208 && pos.x < 222, F = G.fort, byFort = pos.x > F.x0 - 4 && pos.x < F.x1 + 2 && pos.z > F.z0 - 2 && pos.z < F.z1 + 2, lake = pos.z <= 111.5 && pos.z > G.box.z0 - 6 && pos.x > G.box.x0 - 6 && pos.x < 224 && !byFort; // (not by the fort: its gate boards you)
        const want = lane && this.at !== 'land' ? 'land' : lake && this.at !== 'home' ? 'home' : null;
        if (want && this.state !== 'docked') { // (docked at the fort it waits for you: its gate boards you)
          this.to = want; this.legs = this.route(STOPS[want]); this.state = want === 'home' ? 'back' : 'ferry';
          ev.push({ kind: 'call', stop: want });
        }
      }
      return;
    }
    // swimming (or walking up the shore): along its legs, turning before it goes (the rider sits on its shell)
    let left = dt;
    while (left > 1e-9 && this.legs.length) {
      const L = this.legs[0];
      if (L.turn != null) {
        const d = wrapA(L.turn - this.h), s = G.turn * left;
        if (Math.abs(d) <= s) { this.h = L.turn; left -= Math.abs(d) / G.turn; this.legs.shift(); } else { this.h += Math.sign(d) * s; left = 0; }
      } else {
        const dx = L.x - this.gx, dz = L.z - this.gz, d = Math.hypot(dx, dz), s = G.speed * left;
        if (d <= s) { this.gx = L.x; this.gz = L.z; left -= d / G.speed; this.legs.shift(); } else { this.gx += dx / d * s; this.gz += dz / d * s; left = 0; }
      }
    }
    if (this.legs.length) return;
    const S = STOPS[this.to], rider = this.seat?.rider;
    if (rider) { rider.carry = null; this.seat = null; }
    this.at = this.to;
    if (this.to === 'dock') this.state = 'docked'; else this.state = 'well';
    if (rider) { rider.pos.set(S.set[0], G.y, S.set[1]); rider.vel?.set?.(0, 0, 0); rider.yaw = S.face; } // (set down: in the fort, or on the shore beside the pad)
    ev.push({ kind: this.to === 'dock' ? 'docked' : this.to === 'home' ? 'home' : 'landed', stop: this.to });
  }
  // the legs to a stop: turn to face it, go there, turn the way the stop faces
  route(S) {
    const legs = [], pts = [...(this.at && STOPS[this.at]?.via && this.at !== this.to ? [...STOPS[this.at].via].reverse() : []), ...(S.via ?? []), [S.x, S.z]];
    let fx = this.gx, fz = this.gz;
    for (const [x, z] of pts) { const dx = x - fx, dz = z - fz; if (Math.hypot(dx, dz) > 0.05) { legs.push({ turn: Math.atan2(dz, dx) }, { x, z }); fx = x; fz = z; } }
    legs.push({ turn: S.h });
    return legs;
  }
  done(ev) {
    for (const e of ev) this.counts[e.kind] = (this.counts[e.kind] ?? 0) + 1;
    this.log.push(...ev); if (this.log.length > 96) this.log.splice(0, this.log.length - 96);
    return ev;
  }
  info() { return { state: this.state, healed: this.nHealed, order: [...this.order], glowing: this.cur, ring: this.ring(), gx: this.gx, gz: this.gz, h: +this.h.toFixed(3), at: this.at, gate: this.gateOpen, riding: !!this.seat, reunited: this.reunited, shells: this.shells, flame: !!this.flame, help: this.help.info() }; }
}
const wrapA = a => ((a % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
