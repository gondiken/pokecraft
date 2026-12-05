// Chapter 3 step D, owner 2026-12-02 (plans/chapter3-abilities-build.md section 9, "Beanstalk"; ?preview only, Wobbleland): GROW's third
// new deeper place (the owner chose to test all three new Grow ideas: Root Shield, Root Run and this). Pure, Node-runnable (wayland.js
// builds it into the land, its Trials steps BeanRun; tests/waysbots.mjs plays it with the real Player). Nothing is saved but the chests
// (the game's own, +3 Capture Cubes).
//
//   Grow's ONE rule, widened (owner 2026-12-02): GROW MAKES PLANTS GROW FAST. Roots split a mossy seam (growheal.js, rootrun.js) and a
//   MAGIC BEAN (a big green bean in a little mound of soil, a sprout on top; things.js kind `seed`) shoots up into a beanstalk when a growing
//   creature looks at it and presses the big button ("Grow!"): roots first (GROW.root s), then the stalk twists up, leaves unfurling, and
//   its big top leaf carries whoever stands on the bean up with it. It stays up a moment, then wilts back down into a bean (the world
//   heals): its leaf droops and you slide off (a fall never hurts). A bean's SIZE says its stalk: a giant bean grows slowly, very tall and stays a while; the
//   smaller the bean the faster its stalk shoots up and the sooner it wilts.
//   Natural spots: a giant bean beside a cloud island too high for wings (Bumpy Hills' east, under the cave hill's slope) and one beside a
//   tall ice pillar on Slippy Lake's shore; each has a chest on top.
//   The deeper place, the BEANSTALK (Bumpy Hills, just north of Puddle Meadow): over a magic bean, clouds drift slowly round and round, one
//   above the other, each with a bean in its middle; at the top a cloud bank with the chest (in view from the meadow, sparkling). Grow your bean
//   and ride up to the cloud above, but the cloud keeps drifting: grow it when it is NOT there yet, so it is right over you when your
//   stalk gets to the top (step onto it). On a cloud: grow its bean (its roots hold the cloud still) when the next cloud is coming; from
//   the last one, grow when your cloud has drifted close to the bank and hop across. Missed: the stalk wilts, its leaf droops and you
//   slide off (a soft fall to the meadow by the bean): try again. Readable without words: you see the clouds drift; your bean glows gold while growing it now
//   gets you there (`glowOf`, a drawing of the bots' window, like the Sunflower Steps).
//   Skill: lead a moving target (the stalk takes time to grow up, a bigger bean longer), a little aim (the bean on a drifting cloud) and a
//   quick step off at the top. Growing when the cloud is right over you, mashing, jumping at a cloud: never.
import { B } from './blocks.js';
import { GROW } from './growheal.js';
import { aimBall, bestAim } from './aimrule.js'; // owner 2026-12-05: the one aim rule
import { aimAt } from './things.js';

// root: roots before the stalk shoots up (Grow's own time); sink: how fast a wilting stalk sinks back (blocks a second); pad: the top
// leaf's radius; walk: walking about on a leaf or a cloud; reach: grow a bean from this far; cloud: a drifting cloud's radius (you stand
// on it); band: how close to its height you step onto a leaf or a cloud
export const BEAN = { root: GROW.root, sink: 5, pad: 1.3, walk: 4, reach: GROW.reach, cloud: 1.2, band: [0.35, 0.3] };
// a bean's size: rise (blocks a second), hold (seconds at the top), r (its round shape: what you aim at)
export const SIZES = {
  giant: { rise: 4, hold: 2.5, r: 0.62 },  // the natural spots' beans: slow, tall, stays a while
  big: { rise: 3.5, hold: 0.55, r: 0.55 },  // the Beanstalk's first bean, on the ground
  mid: { rise: 4.5, hold: 0.45, r: 0.46 },  // on the first cloud
  small: { rise: 5.5, hold: 1.0, r: 0.38 }, // on the second cloud: fast up (its leaf stops a bit under the bank: hop up onto it)
};
// The natural spots: a giant bean on the ground (x, z: its cell) and its goal: a cloud island (`island`: cloud blocks, two thick, under
// `stand`) or an ice pillar (`pillar`, ice from the ground up to stand - 1); a chest on top. The stalk's top leaf stops a bit over it.
export const SPOTS = [
  { id: 'bean1', x: 149, z: 30, size: 'giant', goal: 'island', box: { x0: 151, x1: 154, z0: 28, z1: 32 }, stand: 29, chest: [153, 30] },
  { id: 'bean2', x: 47, z: 88, size: 'giant', goal: 'pillar', box: { x0: 49, x1: 51, z0: 87, z1: 89 }, stand: 29, chest: [50, 88] },
];
// The Beanstalk: the bean on the ground (x, z: its cell; on the ring), the clouds (they drift round one ring, centre `ring` [x, z], radius
// `R`, one above the other: `y` = where you stand on it, once round every P seconds, `dir` 1 = anticlockwise seen from above; each carries a
// bean of `size`), the cloud bank with the chest (blocks east of the ring; stand on it at `stand`). A stalk's top leaf: level with the
// cloud above (it pushes you up into it), the last one a little over the bank. Wherever a cloud stops, the next one comes round over it
// once a turn (one ring: never twice a turn, so a lucky moment is rare).
export const CLIMB = {
  id: 'beanstalk', x: 80, z: 132, size: 'big', ring: [80.5, 128.5], R: 4,
  clouds: [
    { y: 20, P: 11, dir: 1, phase: 0, size: 'mid' },
    { y: 29, P: 8, dir: -1, phase: 2.2, size: 'small' },
  ],
  bank: { x0: 90, x1: 92, z0: 127, z1: 129, stand: 36 }, chest: [91, 128], over: 0.6, overBank: -1.2,
  area: { x0: 71, x1: 96, z0: 123, z1: 137 },
  start: [80.5, 135.5],
};
// The glow (your bean glows gold while growing it now gets you there): the target must cover your stalk by `margin` more than it has to,
// and the bank is hopped to from at most `hop` blocks (from the leaf's edge). Measured with the bots (tests/waysbots.mjs runBean).
export const GLOW = { margin: 0.35, hop: 4.6 };

const cellBall = (x, y, z, r) => ({ x: x + 0.5, y: y + r * 0.85, z: z + 0.5 });
// A drifting cloud's middle at its own clock c (its clock stands still while its stalk is up): round the ring
export function cloudAt(C, c) { const a = C.phase + C.dir * (2 * Math.PI * c) / C.P; return { x: CLIMB.ring[0] + CLIMB.R * Math.cos(a), z: CLIMB.ring[1] + CLIMB.R * Math.sin(a) }; }

// The blocks (wayland.js waysLand). Registers world.beans; returns the places (where trying counts: abilityplaces.js).
export function beanLand(world, put, heightAt) {
  const places = [], spots = world.colourSpots ??= [];
  const beans = [], clouds = [];
  // the natural spots
  for (const q of SPOTS) {
    const g = heightAt(q.x + 0.5, q.z + 0.5), S = SIZES[q.size];
    const b = q.box;
    for (let x = b.x0; x <= b.x1; x++) for (let z = b.z0; z <= b.z1; z++) {
      if (q.goal === 'island') { put(x, q.stand - 2, z, B.CLOUD); put(x, q.stand - 1, z, B.CLOUD); }
      else { const gx = heightAt(x + 0.5, z + 0.5); for (let y = gx + 1; y <= q.stand - 1; y++) put(x, y, z, B.ICE); }
    }
    for (let y = q.stand; y <= q.stand + 3; y++) for (let x = b.x0; x <= b.x1; x++) for (let z = b.z0; z <= b.z1; z++) put(x, y, z, 0);
    put(q.chest[0], q.stand, q.chest[1], B.CHEST);
    for (let y = g + 1; y <= q.stand + 3; y++) put(q.x, y, q.z, 0); // (nothing in the stalk's way)
    beans.push({ id: q.id, place: q.id, kind: 'ground', size: q.size, ...S, base: { x: q.x + 0.5, y: g + 1, z: q.z + 0.5 }, top: q.stand + CLIMB.over, goal: q.goal, target: { bank: { x0: b.x0, x1: b.x1 + 1, z0: b.z0, z1: b.z1 + 1, y: q.stand } } });
    spots.push([q.x + 0.5, q.z + 0.5, 6]);
    places.push({ id: q.id, needs: 'grow', box: { x0: q.x - 4, x1: b.x1 + 4, y0: g - 1, y1: q.stand + 2, z0: Math.min(q.z, b.z0) - 4, z1: Math.max(q.z, b.z1) + 4 } });
  }
  // the Beanstalk
  const C = CLIMB, g = heightAt(C.x + 0.5, C.z + 0.5), K = C.bank;
  for (let x = K.x0; x <= K.x1; x++) for (let z = K.z0; z <= K.z1; z++) { put(x, K.stand - 2, z, B.CLOUD); put(x, K.stand - 1, z, B.CLOUD); for (let y = K.stand; y <= K.stand + 3; y++) put(x, y, z, 0); }
  put(C.chest[0], K.stand, C.chest[1], B.CHEST);
  const first = { id: 'climb0', place: C.id, kind: 'ground', size: C.size, ...SIZES[C.size], base: { x: C.x + 0.5, y: g + 1, z: C.z + 0.5 }, top: C.clouds[0].y };
  beans.push(first);
  C.clouds.forEach((q, k) => {
    const cl = { id: 'cloud' + k, k, ...q };
    const last = k === C.clouds.length - 1;
    const b = { id: 'climb' + (k + 1), place: C.id, kind: 'cloud', size: q.size, ...SIZES[q.size], cloud: cl, top: last ? K.stand + C.overBank : C.clouds[k + 1].y };
    cl.bean = b; clouds.push(cl); beans.push(b);
  });
  // what each bean of the Beanstalk takes you to: the next cloud, the bank
  for (let i = 0; i < beans.length; i++) if (beans[i].place === C.id) {
    const k = beans[i].kind === 'ground' ? 0 : beans[i].cloud.k + 1;
    beans[i].target = k < clouds.length ? { cloud: clouds[k] } : { bank: { x0: K.x0, x1: K.x1 + 1, z0: K.z0, z1: K.z1 + 1, y: K.stand } };
  }
  world.beans = { beans, clouds, climb: { ...C, g }, spots: SPOTS };
  spots.push([C.x + 0.5, C.z + 0.5, 8]);
  places.push({ id: C.id, needs: 'grow', box: { x0: C.area.x0, x1: C.area.x1, y0: g - 1, y1: K.stand + 2, z0: C.area.z0, z1: C.area.z1 } });
  return places;
}

// The seat on a leaf or a cloud (a duck-typed `carry`, player.js): it carries you; the stick walks you about on it (walk off its edge and
// you step off), Jump hops off.
export class BeanSeat {
  constructor(run, on, p, off) { this.run = run; this.on = on; this.rider = p; this.off = off; this.wish = [0, 0]; this.spaceHeld = !!p.keys?.Space; }
  centre() { return this.run.centreOf(this.on); }
  radius() { return this.on.cloud ? BEAN.cloud : BEAN.pad; }
  where() { const c = this.centre(); return { x: c.x + this.off[0], y: c.y, z: c.z + this.off[1] }; }
  steer(wx, wz, a) { this.wish = [wx * a, wz * a]; }
  wantsLeave(space) { const fresh = !!space && !this.spaceHeld; this.spaceHeld = !!space; return fresh; }
  leave(jump) {
    const p = this.rider;
    if (!p || p.carry !== this) return;
    p.carry = null; this.rider = null; this.run.seat = null;
    if (jump) p.vel.y = p.ride?.jump ?? 8.6;
    this.run.left = { on: this.on, t: this.run.t };
    this.run.events.push({ kind: jump ? 'hop' : 'off', on: this.on.cloud ? this.on.cloud.id : this.on.bean.id });
  }
  safe() { const C = this.run.w.beans.climb; return { x: C.start[0], y: C.g + 1, z: C.start[1] }; } // (a save while riding: the foot of the Beanstalk)
}

// The rules, one step after the player moved. -> events [{ kind: 'rooting' | 'rise' | 'top' | 'wilt' | 'bean' | 'board' | 'step' | 'hop'
//    | 'off' | 'slid' | 'heavy', ... }]
export class BeanRun {
  constructor(world) {
    this.w = world; this.t = 0; this.events = []; this.log = []; this.counts = {};
    const Bn = world.beans;
    this.beans = (Bn?.beans ?? []).map(b => ({ ...b, grown: null, at: null, st: 'bean' }));
    this.clouds = (Bn?.clouds ?? []).map(c => ({ ...c, clock: 0, anchored: false }));
    for (const b of this.beans) if (b.cloud) { b.cloud = this.clouds[b.cloud.k]; b.cloud.bean = b; }
    for (const b of this.beans) if (b.target?.cloud) b.target = { cloud: this.clouds[b.target.cloud.k] };
    this.seat = null; this.left = null;
  }
  // everything back as built (each bot try, a reload of the live part)
  reset() {
    if (this.seat?.rider) this.seat.rider.carry = null;
    this.seat = null; this.left = null;
    for (const b of this.beans) { b.grown = null; b.at = null; b.st = 'bean'; }
    for (const c of this.clouds) { c.clock = 0; c.anchored = false; }
  }
  cloudPos(c, clock = c.clock) { const q = cloudAt(c, clock); return { x: q.x, y: c.y, z: q.z }; }
  // where a bean is now (its middle, what you aim at) and where its stalk stands
  beanPos(b) { const c = b.cloud ? this.cloudPos(b.cloud) : b.base; return { x: c.x, y: c.y, z: c.z }; }
  axisOf(b) { return b.at ?? this.beanPos(b); }
  baseY(b) { return b.cloud ? b.cloud.y : b.base.y; }
  // a stalk's leaf height `s` seconds after it was grown (null: still a bean)
  padAt(b, s = b.grown == null ? null : this.t - b.grown) {
    const y0 = this.baseY(b);
    if (s == null || s < BEAN.root) return y0;
    const up = (b.top - y0) / b.rise, s1 = s - BEAN.root;
    if (s1 < up) return y0 + s1 * b.rise;
    if (s1 < up + b.hold) return b.top;
    return Math.max(y0, b.top - (s1 - up - b.hold) * BEAN.sink);
  }
  // 'bean' | 'rooting' | 'rising' | 'top' | 'wilting'
  stateOf(b, s = b.grown == null ? null : this.t - b.grown) {
    if (s == null) return 'bean';
    if (s < BEAN.root) return 'rooting';
    const up = (b.top - this.baseY(b)) / b.rise, s1 = s - BEAN.root;
    return s1 < up ? 'rising' : s1 < up + b.hold ? 'top' : 'wilting';
  }
  lifeOf(b) { return BEAN.root + (b.top - this.baseY(b)) / b.rise + b.hold + (b.top - this.baseY(b)) / BEAN.sink; }
  centreOf(on) {
    if (on.cloud) return this.cloudPos(on.cloud);
    const b = on.bean, a = this.axisOf(b);
    return { x: a.x, y: this.padAt(b), z: a.z };
  }
  // the bean you are with: the one under you on the ground, your cloud's, or the stalk you ride
  mine(p) {
    if (this.seat?.on.cloud) return this.seat.on.cloud.bean;
    if (this.seat?.on.bean) return this.seat.on.bean;
    for (const b of this.beans) if (b.kind === 'ground' && b.grown == null && Math.hypot(p.pos.x - b.base.x, p.pos.z - b.base.z) < BEAN.pad && Math.abs(p.pos.y - b.base.y) < 0.6) return b;
    return null;
  }
  // Would growing bean b now get whoever rides it to its target? (the bots' window; the glow keeps `margin` inside it). Its stalk stands
  // where the bean is now; it reaches the top band at ta and leaves it at tb; the target cloud drifts on by its own clock meanwhile.
  reaches(b, margin = 0, off = [0, 0]) {
    if (b.grown != null) return false;
    const a = this.beanPos(b), y0 = this.baseY(b), up = (b.top - y0) / b.rise;
    const ta = BEAN.root + Math.max(0, up - BEAN.band[0] / b.rise), tb = BEAN.root + up + b.hold; // (once it wilts you slide off)
    const me = { x: a.x + off[0], z: a.z + off[1] };
    const T = b.target;
    if (T?.cloud) {
      const c = T.cloud;
      if (c.bean.grown != null) return false; // (held still by its own stalk: it does not come)
      for (let s = ta; s <= tb + 1e-9; s += 0.02) {
        const q = cloudAt(c, c.clock + s);
        if (Math.hypot(q.x - me.x, q.z - me.z) <= BEAN.cloud - margin) return true;
      }
      return false;
    }
    if (T?.bank) { const k = T.bank, dx = Math.max(k.x0 - a.x, 0, a.x - k.x1), dz = Math.max(k.z0 - a.z, 0, a.z - k.z1); return Math.hypot(dx, dz) - BEAN.pad <= GLOW.hop - margin / 2; }
    return false;
  }
  // does your bean glow (growing it now gets you there)? Only the Beanstalk's beans, only the one you are with
  glowOf(b, p) { return !!p && b.place === CLIMB.id && this.mine(p) === b && (this.seat?.on.cloud || !this.seat) && this.reaches(b, GLOW.margin); } // (from the leaf's middle: it cups you there as it grows)
  // what the big button would act on now: a bean you can grow -> { kind, word, bean } or null
  aimed(p, abilities) { return this.aimedRay(p.eyePos, p.forward, abilities); }
  pick(eye, dir, reach) {
    const hit = aimAt(this.w, eye, dir, reach), wall = hit ? hit.t : Infinity;
    let best = null, bh = null; // (owner 2026-12-05: a bean is aimed at with the aim rule's slack, aimrule.js; the one closest to your look)
    for (const b of this.beans) {
      if (b.grown != null) continue;
      const c = this.beanPos(b), h = aimBall(eye, dir, { x: c.x, y: c.y + b.r * 0.85, z: c.z }, b.r + 0.15, reach);
      if (h && h.t <= wall + (h.off ? 0.5 : 0) && (!bh || bestAim(h, bh) === h)) { bh = h; best = b; }
    }
    if (best) this.lastAim = bh;
    return best;
  }
  aimedRay(eye, dir, abilities, reach = BEAN.reach) {
    if (!(abilities || []).includes('grow')) return null;
    const b = this.pick(eye, dir, reach);
    return b ? { kind: 'bean', word: 'Grow!', bean: b, t: this.lastAim?.t ?? 0, off: this.lastAim?.off ?? 0 } : null;
  }
  use(p, abilities) { return this.act(this.aimed(p, abilities)); }
  useRay(eye, dir, abilities, reach) { return this.act(this.aimedRay(eye, dir, abilities, reach)); }
  // a press at a bean by someone who can't grow: the why line once (wobblelive.js); true when it was a bean
  why(eye, dir, abilities, reach = BEAN.reach) {
    if ((abilities || []).includes('grow')) return false;
    if (!this.pick(eye, dir, reach)) return false;
    this.events.push({ kind: 'heavy', what: 'seed' });
    return true;
  }
  act(a) {
    if (!a || a.bean.grown != null) return false;
    const b = a.bean;
    b.grown = this.t; b.at = this.beanPos(b); b.st = 'rooting';
    if (b.cloud) b.cloud.anchored = true;
    this.events.push({ kind: 'rooting', id: b.id, x: b.at.x, y: b.at.y, z: b.at.z });
    return true;
  }
  board(p, on, ev, kind) {
    const c = this.centreOf(on);
    const off = [p.pos.x - c.x, p.pos.z - c.z];
    if (this.seat) { this.seat.rider = null; }
    this.seat = new BeanSeat(this, on, p, off);
    p.carry = this.seat; p.vel.set(0, 0, 0); p.climbing = false; p.pos.y = c.y;
    ev.push({ kind, on: on.cloud ? on.cloud.id : on.bean.id });
  }
  step(p, dt) {
    this.t += dt;
    const ev = this.events; this.events = [];
    if (!this.beans.length) return ev;
    for (const c of this.clouds) if (!c.anchored) c.clock += dt;
    // the stalks: up, at the top, wilting, back into a bean (the cloud drifts on)
    for (const b of this.beans) {
      if (b.grown == null) continue;
      const s = this.t - b.grown, st = this.stateOf(b, s);
      if (st === 'wilting' && this.seat?.on.bean === b) { // the leaf droops: you slide off (and fall)
        const S = this.seat, w = S.where(), out = Math.hypot(S.off[0], S.off[1]) || 1;
        S.leave(false); p.pos.set(w.x + (S.off[0] / out) * 0.2, w.y + 0.01, w.z + (S.off[1] / out) * 0.2); p.vel.set(0, 0, 0);
        ev.push({ kind: 'slid', on: b.id });
      }
      if (s >= this.lifeOf(b)) {
        b.grown = null; b.at = null; b.st = 'bean';
        if (b.cloud) b.cloud.anchored = false;
        ev.push({ kind: 'bean', id: b.id });
        continue;
      }
      if (st !== b.st) { b.st = st; if (st === 'rising' || st === 'top' || st === 'wilting') ev.push({ kind: st === 'rising' ? 'rise' : st === 'top' ? 'top' : 'wilt', id: b.id }); }
    }
    const pos = p.pos, S = this.seat;
    if (S && p.carry !== S) { this.seat = null; } // (something else took you: a puff, a reset)
    if (this.seat) {
      const S2 = this.seat, [wx, wz] = S2.wish;
      if (S2.on.bean && Math.hypot(wx, wz) < 0.05 && ['rooting', 'rising'].includes(this.stateOf(S2.on.bean))) { const k = Math.exp(-3 * dt); S2.off = [S2.off[0] * k, S2.off[1] * k]; } // (a growing leaf cups you into its middle while you stand still)
      const nx = S2.off[0] + wx * BEAN.walk * dt, nz = S2.off[1] + wz * BEAN.walk * dt;
      if (Math.hypot(nx, nz) > S2.radius()) { const w = S2.where(); S2.leave(false); pos.set(w.x + wx * 0.15, w.y + 0.01, w.z + wz * 0.15); p.vel.set(0, 0, 0); return this.done(ev); }
      S2.off = [nx, nz];
      if (S2.on.cloud) { // your cloud's bean grown under you: onto its leaf
        const b = S2.on.cloud.bean;
        if (b.grown != null && this.stateOf(b) !== 'wilting' && Math.hypot(S2.off[0], S2.off[1]) <= BEAN.pad) this.board(p, { bean: b }, ev, 'board');
      } else { // on a leaf: the cloud it reaches (it covers you, you are level with it): step onto it
        const b = S2.on.bean, h = this.padAt(b), me = S2.where();
        for (const c of this.clouds) {
          if (c === b.cloud) continue;
          const cp = this.cloudPos(c);
          if (h >= c.y - BEAN.band[0] && h <= c.y + BEAN.band[1] && Math.hypot(me.x - cp.x, me.z - cp.z) <= BEAN.cloud) { this.board(p, { cloud: c }, ev, 'step'); break; }
        }
      }
      return this.done(ev);
    }
    const recentLeaf = b => this.left && this.t - this.left.t < 0.4 && this.left.on.bean === b;
    if (p.carry || p.vel.y > 1.5) return this.done(ev);
    // not riding: a bean on the ground carries whoever stands on it as its stalk starts (or jumps onto its leaf as it goes up). A leaf high
    // up is only ever ridden from its own cloud, and a cloud only ever reached by a stalk pushing you up into it: a cloud is soft, a jump
    // at one goes right through it (so hopping at a cloud, or onto another stalk's leaf, is never a way up)
    for (const b of this.beans) {
      if (b.cloud || b.grown == null || this.stateOf(b) === 'wilting' || recentLeaf(b)) continue;
      const a = this.axisOf(b), h = this.padAt(b);
      if (Math.hypot(pos.x - a.x, pos.z - a.z) > BEAN.pad || pos.y < h - BEAN.band[0] || pos.y > h + BEAN.band[1]) continue;
      this.board(p, { bean: b }, ev, 'board'); return this.done(ev);
    }
    return this.done(ev);
  }
  done(ev) {
    for (const e of ev) this.counts[e.kind] = (this.counts[e.kind] ?? 0) + 1;
    this.log.push(...ev); if (this.log.length > 96) this.log.splice(0, this.log.length - 96);
    return ev;
  }
  info() {
    return {
      beans: Object.fromEntries(this.beans.map(b => [b.id, this.stateOf(b)])),
      clouds: this.clouds.map(c => { const q = cloudAt(c, c.clock); return [+q.x.toFixed(2), +q.z.toFixed(2)]; }),
      riding: this.seat ? (this.seat.on.cloud ? this.seat.on.cloud.id : this.seat.on.bean.id) : null,
    };
  }
}
