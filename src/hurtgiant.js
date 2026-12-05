// Owner 2026-12-05 (plans/chapter3-abilities-build.md section 9, "Heal's two places"; ?preview only, Wobbleland): THE HURT GIANT, Heal's
// first deeper place. Pure, Node-runnable (wayland.js builds it into the land, its Trials steps GiantRun; tests/waysbots.mjs plays it with
// the real Player). Nothing is saved but the chest (the game's own, +3 Capture Cubes).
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
import { B } from './blocks.js';
import { aimBall } from './aimrule.js';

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
  chest: [219, 100], undo: 1, pad: 6.1, dock: 209.5, speed: 2.6, back: 2.5,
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
// where a healer stands to heal thorn k (d out from it), and the rest between two slams after n healed thorns
export function healSpot(k, d = 2.4) { const c = soreAt(k); return { x: c.x + c.nx * d, z: c.z + c.nz * d }; }
export const gapAfter = n => GIANT.gap + GIANT.calm * n;
// inside the body (an ellipse round its middle, with your own half width)?
export function inBody(x, z, gx = GIANT.x, r = 0.3) { const u = (x - gx) / (GIANT.a + r), v = (z - GIANT.z) / (GIANT.b + r); return u * u + v * v < 1; }
// the next thorn to glow after thorn `last` (-1: none yet): the next unhealed one in ORDER
export function nextSore(healed, last) { const i0 = ORDER.indexOf(last); for (let i = 1; i <= ORDER.length; i++) { const k = ORDER[(i0 + i + ORDER.length) % ORDER.length]; if (!healed[k]) return k; } return -1; }
const inFort = pos => { const F = GIANT.fort; return pos.x >= F.x0 + 1 && pos.x < F.x1 && pos.z >= F.z0 + 1 && pos.z < F.z1 && pos.y < GIANT.y + 4; };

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
  world.giant = { ...G, gateCells: gate };
  (world.colourSpots ??= []).push([G.x, G.z, 10]);
  return [{ id: G.id, needs: 'heal', box: { x0: X.x0, x1: L.x0 + 1, y0: y0 - 1, y1: y0 + 8, z0: X.z0, z1: X.z1 + 1 } }];
}

// riding on its shell (a `carry`): it swims you across; Jump lets go (into the lake)
export class GiantSeat {
  constructor(run, p) { this.run = run; this.rider = p; this.spaceHeld = !!p.keys?.Space; }
  where() { return { x: this.run.gx, y: GIANT.y + GIANT.back, z: GIANT.z }; }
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
    this.reset();
  }
  // everything back as built (a new run, a puff back, the world healing)
  reset() {
    if (this.seat?.rider) this.seat.rider.carry = null;
    this.seat = null;
    this.healed = SORES.map(() => false); this.order = []; // (the healed thorns in the order you healed them)
    this.state = 'hurt'; this.gx = GIANT.x;
    this.cur = -1; this.until = 0; this.nextGlow = this.t + 0.4; this.last = -1; this.casting = null;
    this.atk = null; this.nextAtk = this.t + 1.2;
    this.farT = 0; this.gateOpen = false;
    if (this.R) for (const [x, y, z] of this.R.gateCells) this.set(x, y, z, B.LOG);
  }
  get nHealed() { return this.healed.filter(Boolean).length; }
  // what the big button would act on now: the glowing thorn, from its side, within reach. -> { kind, word, k, t, off } or null
  aimed(p, abilities) { return this.aimedRay(p.eyePos, p.forward, abilities, GIANT.reach, p.pos); }
  aimedRay(eye, dir, abilities, reach = GIANT.reach, from = eye) {
    if (!this.R || this.state !== 'hurt' || this.cur < 0 || this.casting || !(abilities || []).includes('heal')) return null;
    const c = soreAt(this.cur, this.gx);
    if (outward(c, from) < 0.2 || Math.hypot(from.x - c.x, from.z - c.z) > GIANT.reach) return null; // (its side, within reach of where you stand)
    const h = aimBall(eye, dir, c, 0.5, reach + 0.5);
    return h ? { kind: 'sore', word: 'Heal!', k: this.cur, t: h.t, off: h.off } : null;
  }
  use(p, abilities) { return this.act(this.aimed(p, abilities), p.pos); }
  useRay(eye, dir, abilities, reach, from) { return this.act(this.aimedRay(eye, dir, abilities, reach, from), from); }
  act(a, from = null) {
    if (!a || a.k !== this.cur || this.healed[a.k] || this.casting) return false;
    const c = soreAt(a.k, this.gx);
    this.casting = { k: a.k, at: this.t + GIANT.cast, x: from?.x ?? null, z: from?.z ?? null };
    this.until = Math.max(this.until, this.casting.at); // (it keeps glowing while its thorn is being healed)
    this.events.push({ kind: 'healing', k: a.k, x: c.x, y: c.y, z: c.z });
    return true;
  }
  healDone() {
    const k = this.casting.k, c = soreAt(k, this.gx);
    this.casting = null; this.healed[k] = true; this.order.push(k); this.cur = -1; this.nextGlow = this.t + GIANT.dark;
    this.events.push({ kind: 'healed', k, n: this.nHealed, x: c.x, y: c.y, z: c.z });
    if (this.nHealed === SORES.length) { this.state = 'well'; this.atk = null; this.events.push({ kind: 'well' }); }
  }
  // E / a tap at the giant by a creature without Heal (or with nothing glowing): why, once (the drawing says it)
  why(eye, dir, abilities, reach = 7) {
    if (!this.R || this.state !== 'hurt' || (abilities || []).includes('heal')) return false;
    const h = aimBall(eye, dir, { x: this.gx, y: GIANT.y + 1.5, z: GIANT.z }, GIANT.b, reach);
    if (!h) return false;
    this.events.push({ kind: 'heavy', what: 'giant' });
    return true;
  }
  inFort(pos) { return inFort(pos); }
  // a slam's ring now: { x, z, r, phase: 'track' | 'lock', k: 0..1 of its phase, kind: 'tail' | 'foot' } or null (the drawing reads it)
  ring() {
    const A = this.atk;
    if (!A) return null;
    const lock = this.t >= A.lockAt, k = lock ? (this.t - A.lockAt) / GIANT.lock : (this.t - A.t0) / GIANT.track;
    return { x: A.x, z: A.z, r: GIANT.ring, phase: lock ? 'lock' : 'track', k: Math.min(1, k), kind: A.kind };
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
    this.casting = null; this.atk = null; this.nextAtk = this.t + 1.2;
    this.cur = back ?? -1; this.last = this.cur; this.nextGlow = this.t + 0.4;
    if (this.cur >= 0) ev.push({ kind: 'glow', k: this.cur });
    ev.push({ kind: 'thumped', back: back ?? null });
  }
  step(p, dt) {
    this.t += dt;
    const ev = this.events; this.events = [];
    if (!this.R) return ev;
    const t = this.t, pos = p.pos, G = GIANT;
    // the world heals: far away for a while and it is hurt again (it swims home)
    const far = Math.hypot(pos.x - G.x, pos.z - G.z) > G.away && !this.seat && !inFort(pos);
    this.farT = far ? this.farT + dt : 0;
    if (this.farT > G.awayFor && (this.state !== 'hurt' || this.nHealed > 0 || this.gx !== G.x)) { this.reset(); ev.push({ kind: 'hurtagain' }); }
    if (this.state === 'hurt') this.stepHurt(p, dt, ev);
    else this.stepWell(p, dt, ev);
    // nobody walks through it (a flier high over its shell may)
    if (!this.seat && pos.y < G.y + 3 && inBody(pos.x, pos.z, this.gx)) {
      let dx = pos.x - this.gx, dz = pos.z - G.z;
      if (Math.hypot(dx, dz) < 1e-6) dx = -1;
      const u = dx / (G.a + 0.3), v = dz / (G.b + 0.3), s = 1 / Math.hypot(u, v);
      pos.x = this.gx + dx * s * 1.001; pos.z = G.z + dz * s * 1.001;
    }
    // the gate: open while the giant waits at the fort or you are inside (never shut on you)
    const want = this.state === 'docked' || inFort(pos);
    if (want !== this.gateOpen) {
      const blocked = !want && this.R.gateCells.some(([x, y, z]) => p.overlapsBlock?.(x, y, z));
      if (!blocked) { this.gateOpen = want; for (const [x, y, z] of this.R.gateCells) this.set(x, y, z, want ? B.AIR : B.LOG); ev.push({ kind: 'gate', open: want }); }
    }
    return this.done(ev);
  }
  stepHurt(p, dt, ev) {
    const t = this.t, G = GIANT, pos = p.pos;
    // a heal under way: done after GIANT.cast; moving away (or a slam on you) and it fizzles
    if (this.casting) {
      const C = this.casting;
      if (C.x == null) { C.x = pos.x; C.z = pos.z; }
      if (Math.hypot(pos.x - C.x, pos.z - C.z) > G.still) { ev.push({ kind: 'fizzle', k: C.k }); this.casting = null; this.until = Math.max(this.until, t + 0.3); }
      else if (t >= C.at) this.healDone();
    }
    // the thorns glow one at a time, each across the body from the last
    if (this.cur < 0 && t >= this.nextGlow) {
      this.cur = nextSore(this.healed, this.last);
      this.last = this.cur;
      ev.push({ kind: 'glow', k: this.cur });
    }
    // it thrashes at you (only when you are close): the ring follows where you are going, stops, the slam
    const close = Math.hypot(pos.x - this.gx, pos.z - G.z) < G.range && pos.y < G.y + 6;
    if (!this.atk) {
      if (!close) { this.nextAtk = Math.max(this.nextAtk, t + 0.8); return; }
      if (t < this.nextAtk) return;
      const a = this.aim(p), lx = a.x - this.gx;
      this.atk = { t0: t, lockAt: t + G.track, slamAt: t + G.track + G.lock, x: a.x, z: a.z, locked: false, kind: lx < -0.5 ? 'tail' : 'foot' };
      ev.push({ kind: 'windup', x: a.x, z: a.z, what: this.atk.kind });
      return;
    }
    const A = this.atk;
    if (!A.locked) {
      if (t < A.lockAt) { const a = this.aim(p); A.x = a.x; A.z = a.z; A.kind = a.x - this.gx < -0.5 ? 'tail' : 'foot'; return; }
      A.locked = true; ev.push({ kind: 'lock', x: A.x, z: A.z });
    }
    if (t < A.slamAt) return;
    const hit = Math.hypot(pos.x - A.x, pos.z - A.z) < G.ring + 0.3 && pos.y < G.y + 6;
    ev.push({ kind: 'slam', x: A.x, z: A.z, hit, what: A.kind });
    this.atk = null; this.nextAtk = t + gapAfter(this.nHealed);
    if (hit) this.puff(p, ev);
  }
  stepWell(p, dt, ev) {
    const G = GIANT, pos = p.pos;
    if (this.state === 'well' || this.state === 'docked') { // a step onto the pad in front of its head: on its back
      const padX = this.gx + G.pad, onPad = Math.hypot(pos.x - padX, pos.z - G.z) < 1.4 && pos.y < G.y + 1.5 && p.onGround !== false;
      const outGate = this.state === 'docked' && pos.x < G.gate.x + 0.95 && pos.x > G.gate.x - 0.6 && Math.abs(pos.z - G.z) < 1.6 && pos.y < G.y + 3; // (walking out of the gate)
      if ((this.state === 'well' && onPad) || outGate) {
        this.seat = new GiantSeat(this, p); p.carry = this.seat; p.vel?.set?.(0, 0, 0);
        this.state = this.state === 'well' ? 'out' : 'back';
        ev.push({ kind: 'board', to: this.state });
      }
      return;
    }
    // swimming: out to the dock, or back home
    const to = this.state === 'out' ? G.dock : G.x, d = to - this.gx, s = G.speed * dt;
    this.gx = Math.abs(d) <= s ? to : this.gx + Math.sign(d) * s;
    if (this.gx !== to) return;
    const rider = this.seat?.rider;
    if (rider) { rider.carry = null; this.seat = null; }
    if (this.state === 'out') {
      this.state = 'docked';
      if (rider) { rider.pos.set(G.fort.x0 + 1.7, G.y, G.z); rider.vel?.set?.(0, 0, 0); rider.yaw = -Math.PI / 2; }
      ev.push({ kind: 'docked' });
    } else {
      this.state = 'well';
      if (rider) { rider.pos.set(this.gx + G.pad, G.y, G.z + 2.3); rider.vel?.set?.(0, 0, 0); rider.yaw = Math.PI; } // (set down on the shore, beside the pad)
      ev.push({ kind: 'home' });
    }
  }
  done(ev) {
    for (const e of ev) this.counts[e.kind] = (this.counts[e.kind] ?? 0) + 1;
    this.log.push(...ev); if (this.log.length > 96) this.log.splice(0, this.log.length - 96);
    return ev;
  }
  info() { return { state: this.state, healed: this.nHealed, order: [...this.order], glowing: this.cur, ring: this.ring(), gx: this.gx, gate: this.gateOpen, riding: !!this.seat }; }
}
