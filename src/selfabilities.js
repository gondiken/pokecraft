// Chapter 3, owner 2026-12-05 ("these abilities should apply even outside multiplayer, when a single player is walking around"): three
// abilities that act on YOU, anywhere in Wobbleland (being.js: the creature you are), alone and in games with a friend. Pure, no DOM, no
// THREE (Node-runnable; drawn by selfpieces.js, sent in play together by multiplayer.js `be`).
//
//   Hide (Sneak): the big button says "Hide!" anywhere on the ground. You turn into a block of what is round you (the most common block
//     near your feet: grass in the meadow, snow by the lake, stone in the cave) and stand on the grid like one. Hidden, you only creep
//     (HIDE.creep of your pace); Jump, Sprint (Shift; never the stick), leaving the ground or the button again ("Pop out!")
//     pops you out. The block blinks now and then (disguise.js), so a sharp seeker can still spot you: easy to understand, hard to master.
//   Rewind (Time): when no clockwork thing is in front of you, "Rewind!" puts you back where you were SELF_REWIND.back s ago: you glide
//     back along your own trail in a golden swirl (SELF_REWIND.replay s), then it needs SELF_REWIND.cool s to work again. Only you go
//     back. Owner 2026-12-05 ("rewind shouldn't just affect me, I think it should affect everyone/everything (as much as possible
//     without hurting the performance)"): everything within SELF_REWIND.reach goes back with you: the wild creatures and the scribble bugs
//     (a cheap trail each, `Rewinds`), the holes you dug in those 3 s fill in again, and a friend close by goes back along their own trail
//     (play together: a counter in their `be`); clockwork things already turn back by their own Rewind!. Popped bugs stay popped.
//   Sense (Mind, Sound): the echo / sixth sense (sneaksense.js ECHO, unchanged) also tells you what its ring REACHES: every wild creature
//     and every friend inside ECHO.r gets a mark over it (seen through walls) and an arrow at the screen's edge for SENSE_ALERT.show s,
//     and a ping as the ring reaches it. A hiding friend shows too (that is the seeker's answer to Hide).
import { ECHO } from './sneaksense.js';
import { B, BLOCKS, isSolid } from './blocks.js';

export const HIDE = { creep: 0.3, r: 2, below: 1, cool: 0.5, settle: 0.2, word: 'Hide!', out: 'Pop out!' };
export const SELF_REWIND = { back: 3, cool: 10, replay: 0.45, every: 0.05, keep: 3.5, jump: 6, word: 'Rewind!', reach: 32, others: 0.1, most: 48 };
export const SENSE_ALERT = { show: 4, r: ECHO.r, ring: ECHO.ring, show0: ECHO.show };

// what a creature can hide as: a plain, solid, ordinary block (no glow, no fixed thing, no live part, no water / ice / clouds)
const NEVER = new Set([B.AIR, B.WATER, B.CLOUD, B.CHEST, B.CHEST_OPEN, B.HOUSE_PROP, B.GLASS].filter(x => x != null));
export function hideable(id) {
  const b = BLOCKS[id];
  return !!b && !NEVER.has(id) && isSolid(id) && !b.glow && !b.transparent && !b.fixed && !b.bounce && !b.trampoline && !b.hidden && !b.noGrip;
}
// the block to hide as at (x, y, z) (y = your feet): the most common hideable block within HIDE.r round you from one under your feet to
// head height; the block under your feet counts double (you are standing on it). get(x, y, z) -> block id. null = nothing to hide as.
export function pickLook(get, x, y, z) {
  const cx = Math.floor(x), cy = Math.floor(y), cz = Math.floor(z), n = new Map();
  for (let dx = -HIDE.r; dx <= HIDE.r; dx++) for (let dz = -HIDE.r; dz <= HIDE.r; dz++) for (let dy = -HIDE.below; dy <= 1; dy++) {
    const id = get(cx + dx, cy + dy, cz + dz);
    if (!hideable(id)) continue;
    n.set(id, (n.get(id) ?? 0) + (dx === 0 && dz === 0 && dy === -1 ? 2 : 1));
  }
  let best = null, most = 0;
  for (const [id, c] of n) if (c > most || (c === most && id < best)) { best = id; most = c; }
  return best;
}

// One creature's hiding. press(t, look) toggles; step(t, how) pops you out when you must; speedK() = your pace while hidden.
export class Hiding {
  constructor() { this.hidden = false; this.block = null; this.at = -9; this.out = -9; this.why = null; }
  can(t, onGround, look) { return !this.hidden && onGround && look != null && t - this.out >= HIDE.cool; }
  word(t, onGround, look) { return this.hidden ? HIDE.out : this.can(t, onGround, look) ? HIDE.word : null; }
  // -> 'hid' | 'out' | null
  press(t, onGround, look) {
    if (this.hidden) { this.pop(t, 'button'); return 'out'; }
    if (!this.can(t, onGround, look)) return null;
    this.hidden = true; this.block = look; this.at = t; this.why = null;
    return 'hid';
  }
  pop(t, why) { if (!this.hidden) return false; this.hidden = false; this.out = t; this.why = why; return true; }
  // how = { jump, sprint, onGround, fight, gone }: -> the reason you popped out now, or null
  step(t, how) {
    if (!this.hidden) return null;
    const why = how.gone ? 'gone' : how.fight ? 'fight' : how.jump ? 'jump' : how.sprint ? 'sprint' : !how.onGround && t - this.at > HIDE.settle ? 'air' : null;
    if (why) this.pop(t, why);
    return why;
  }
  speedK() { return this.hidden ? HIDE.creep : 1; }
}

// Your trail for Rewind: a point every SELF_REWIND.every s, kept SELF_REWIND.keep s. A jump bigger than SELF_REWIND.jump between two points
// (a puff back, a trip, a teleport) starts the trail again, so a rewind never takes you through a wall to where you were before a puff.
export class Trail {
  constructor(every = SELF_REWIND.every) { this.pts = []; this.used = -99; this.replay = null; this.every = every; }
  clear() { this.pts = []; }
  push(t, x, y, z, yaw) {
    const last = this.pts[this.pts.length - 1];
    if (last && t - last.t < this.every) return;
    if (last && Math.hypot(x - last.x, y - last.y, z - last.z) > SELF_REWIND.jump) this.pts = [];
    this.pts.push({ t, x, y, z, yaw });
    while (this.pts.length && t - this.pts[0].t > SELF_REWIND.keep) this.pts.shift();
  }
  ready(t) { return !this.replay && t - this.used >= SELF_REWIND.cool && this.pts.length > 1 && t - this.pts[0].t >= SELF_REWIND.back * 0.5; }
  left(t) { return Math.max(0, SELF_REWIND.cool - (t - this.used)); } // (seconds until it works again)
  // start a rewind: -> the path back (newest first, ending SELF_REWIND.back s ago), or null
  // force = pulled back by someone else's rewind (a friend's, or yours for a creature): no wait, and your own wait is not used up
  start(t, force = false) {
    if (force ? this.replay || this.pts.length < 2 : !this.ready(t)) return null;
    const from = t - SELF_REWIND.back, path = [];
    for (let i = this.pts.length - 1; i >= 0; i--) { path.push(this.pts[i]); if (this.pts[i].t <= from) break; }
    if (!force) this.used = t;
    this.replay = { t, path }; this.pts = [];
    return path;
  }
  // where the replay puts you now: { x, y, z, yaw, k, done } (k 0..1 along the path), or null
  at(t) {
    const R = this.replay;
    if (!R) return null;
    const k = Math.min(1, (t - R.t) / SELF_REWIND.replay), P = R.path;
    const f = k * (P.length - 1), i = Math.max(0, Math.min(P.length - 2, Math.floor(f))), u = Math.min(1, f - i), a = P[i], b = P[i + 1] ?? a; // (a path of one point: a long stall left only it)
    const out = { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u, yaw: u < 0.5 ? a.yaw : b.yaw, k, done: k >= 1 };
    if (out.done) this.replay = null;
    return out;
  }
}

// Everything else that goes back with you: one cheap Trail (a point every SELF_REWIND.others s) per thing, by key. record() each frame with
// the things near you now (at most SELF_REWIND.most); start(t) pulls them all back; at(t) -> Map key -> where each one is in its replay.
export class Rewinds {
  constructor() { this.trails = new Map(); this.seen = new Map(); }
  record(t, items) {
    for (const q of items.slice(0, SELF_REWIND.most)) {
      let tr = this.trails.get(q.key);
      if (!tr) this.trails.set(q.key, (tr = new Trail(SELF_REWIND.others)));
      if (!tr.replay) tr.push(t, q.x, q.y, q.z, q.yaw ?? 0);
      this.seen.set(q.key, t);
    }
    for (const [k, at] of this.seen) if (t - at > SELF_REWIND.keep) { this.seen.delete(k); this.trails.delete(k); } // (gone or far: forgotten)
  }
  start(t) { let n = 0; for (const tr of this.trails.values()) if (tr.start(t, true)) n++; return n; }
  get busy() { for (const tr of this.trails.values()) if (tr.replay) return true; return false; }
  at(t) { const out = new Map(); for (const [k, tr] of this.trails) { const r = tr.at(t); if (r) out.set(k, r); } return out; }
}

// Sense alerts: which targets an echo's ring has reached. step(echo, t, targets) -> the newly reached ones; marks(t) -> the ones still shown.
// echo = { x, y, z, t } (sneaksense.js run.echo, its own clock), targets = [{ id, x, y, z, kind, name }] (now).
export class SenseAlerts {
  constructor() { this.echoT = null; this.reached = new Set(); this.list = new Map(); }
  step(echo, t, targets) {
    const out = [];
    if (echo && echo.t !== this.echoT) { this.echoT = echo.t; this.reached = new Set(); }
    if (echo) {
      const s = t - echo.t;
      if (s >= 0 && s <= SENSE_ALERT.show0) for (const q of targets) {
        if (this.reached.has(q.id)) continue;
        const d = Math.hypot(q.x - echo.x, q.y - echo.y, q.z - echo.z);
        if (d > SENSE_ALERT.r || s < d / SENSE_ALERT.r * SENSE_ALERT.ring) continue;
        this.reached.add(q.id); out.push(q);
        this.list.set(q.id, { ...q, until: t + SENSE_ALERT.show });
      }
    }
    for (const q of targets) { const m = this.list.get(q.id); if (m) Object.assign(m, { x: q.x, y: q.y, z: q.z }); } // (a mark follows what it marks)
    for (const [id, m] of this.list) if (t > m.until) this.list.delete(id);
    return out;
  }
  marks(t) { return [...this.list.values()].filter(m => t <= m.until).map(m => ({ ...m, fade: Math.min(1, (m.until - t) / 0.6) })); }
}

// the screen-edge arrow for a mark: the angle round the screen's middle to point along (0 = up), from your yaw and where it is
export function arrowAngle(px, pz, yaw, x, z) {
  const a = Math.atan2(x - px, z - pz); // world angle of the mark (0 = +z)
  const facing = Math.atan2(-Math.sin(yaw), -Math.cos(yaw)); // you face -z at yaw 0
  let d = a - facing;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return -d; // (screen: right is positive)
}
// owner 2026-12-05 ("sense/echo should be 3 dimensional"): the same arrow, but a mark well above you (or below) points up (down),
// measured against where you look up or down (pitch); a level mark keeps arrowAngle's way
export function arrowAngle3(px, py, pz, yaw, pitch, x, y, z) {
  const h = arrowAngle(px, pz, yaw, x, z), flat = Math.hypot(x - px, z - pz);
  const e = Math.atan2(y - py, flat) - (pitch || 0), w = Math.min(1, Math.max(0, (Math.abs(e) - 0.4) / 0.5));
  const sx = Math.sin(h) * (1 - w), sy = Math.cos(h) * (1 - w) + Math.sign(e) * w; // (sy: up on the screen)
  return Math.hypot(sx, sy) < 1e-6 ? h : Math.atan2(sx, sy);
}
