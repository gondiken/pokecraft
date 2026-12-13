// Chapter 3, overnight 2026-12-05 (task A2): the RULES of Bumpy Hills' four steps (bumpyhills.js has where everything is). Pure, Node-runnable.
// Each step uses ONE ability with skill, its hazard on its own clock through wayshelp.js (Easy / Hard and the kind help after misses), and
// a miss is a soft puff back to that step's start (nothing is lost). A step got through once is done for good (`pw:wobble:hills:<step>`,
// saved by hillslive.js): the slide stays open, the boulders stop, the stones stop falling, the fan blows straight up.
//   DIG    look at the earth + "Dig!" crumbles one block (`CRUMBLE`); every `SLIDE.period` the hill slides back into every dug block
//          (a rumble `SLIDE.warn` before): anyone still in the tunnel then is pushed out to its mouth. The pockets beside it are safe.
//   PUSH   walk into the big stone (a pusher) and it moves a block (earthworks.js PUSH, the same push as everywhere); a boulder that meets
//          the stone or you sends both back to the tunnel's start
//   CLIMB  a stone that falls on you knocks you off: back to the cliff's foot (the stones wobble at the top first)
//   ZAP    look at a coil + "Zap!" charges its fan (zapsprint.js FULL.fan, the same charge as every fan); its wind lifts you while you are in
//          it; falling out of it lands you back where you rode up from. Owner 2026-12-12: two fans, the first up to the Fan Ledge, the second
//          from there over the summit's top (bumpyhills.js FANS)
import { B } from './blocks.js';
import { aimAt, thingAt } from './things.js';
import { aimBall } from './aimrule.js';
import { WaysHelp } from './wayshelp.js';
import { PUSH } from './earthworks.js';
import { FULL } from './zapsprint.js';
import { BURROW } from './burrowrun.js';
import { SLIDE, SLIDE_N, slideZ, CROSS, CLIMB, CLIMB_CYCLE, FAN, FANS, MASSIF, SUMMIT, VALLEY_A, STEPS, hillsKey, inBox, stoneCells } from './bumpyhills.js';

export const CRUMBLE = BURROW.crumble * 1.5; // a block of the landslide's packed earth crumbles away this long after "Dig!" (half again the Burrow Run's loose earth:
// at its speed a child digging straight on got through the whole tunnel between two slides, tests/hillsbots.mjs)
export const HILLS_RULES = { heavy: 0.5, liftMin: 2.5 }; // pushing this long without Push = "Too heavy!"; a fan ride counts as a fall once you rose this much
export const EDGE_RATE = 0.94; // the Boulder Crossing's slowest clock (Easy's own, without the misses' extra)
const HELP_ID = { dig: 'hillslide', push: 'hillcross', climb: 'hillclimb', zap: 'hillfan' };

// the boulders on a lane at the crossing's clock tc: [centre x] of each one rolling now, and whether one rumbles in its hole (`hole`: the x
// it comes out of: the east hole for a lane rolling west, the west one for a lane rolling east)
export function lane(L, tc) {
  const P = CROSS.period, tau = ((tc - L.phase) % P + P) % P, life = (CROSS.from - CROSS.to) / CROSS.speed, east = (L.dir ?? -1) > 0;
  return { x: tau < life ? (east ? CROSS.to + CROSS.speed * tau : CROSS.from - CROSS.speed * tau) : null, rumble: tau > P - CROSS.warn, hole: east ? CROSS.to : CROSS.from, tau };
}
// when (tau, in the lane's period) its boulder is in the tunnel: [in, out]
export function laneSpan(L) {
  const east = (L.dir ?? -1) > 0, s = CROSS.speed;
  return east ? [(CROSS.x0 - 1 - CROSS.to) / s, (CROSS.x1 + 2 - CROSS.to) / s] : [(CROSS.from - CROSS.x1 - 2) / s, (CROSS.from - CROSS.x0 + 1) / s];
}
// the falling stone of column c (0..6) at the cliff's clock tk: { y (its bottom), wobble (0..1 before it drops) }
export function stoneOf(c, tk) {
  const i = CLIMB.order.indexOf(c), C = CLIMB_CYCLE;
  const since = ((tk - i * CLIMB.gap) % C + C) % C; // time since its last drop
  const y = CLIMB.drop - CLIMB.speed * since;
  return { y: y > MASSIF.top - 20 ? y : null, wobble: since > C - CLIMB.warn ? (since - (C - CLIMB.warn)) / CLIMB.warn : 0, next: C - since };
}
// a fan's wind middle at the fan's clock tf (a triangle sweep from its own `phase`; done = straight up the middle)
export function windX(tf, done = false, F = FAN) {
  if (done) return F.x;
  const A = F.amp, u = (((tf + (F.phase ?? 0)) * F.speed) % (4 * A) + 4 * A) % (4 * A);
  return F.x + (u < 2 * A ? u - A : 3 * A - u);
}
const onFanCol = (F, p) => p.pos.z > F.z0 - 1 && p.pos.z < F.z1 + 2 && Math.abs(p.pos.x - F.x) < F.amp + F.half + 1;
const boxHits = (p, x0, x1, y0, y1, z0, z1) => p.pos.x + p.halfW > x0 && p.pos.x - p.halfW < x1 && p.pos.y + p.height > y0 && p.pos.y < y1 && p.pos.z + p.halfW > z0 && p.pos.z - p.halfW < z1;

export class HillsRun {
  // set(x, y, z, id): a live block (LiveCells in the game)
  constructor(world, set, help = new WaysHelp()) {
    this.w = world; this.set = set; this.help = help; this.t = 0; this.events = [];
    this.done = { dig: false, push: false, climb: false, zap: false };
    if (world.hills) world.hills.run = this;
    this.reset();
  }
  // the done steps from the save's keys (game.beaten)
  keys(beaten) {
    const k = new Set(beaten || []), before = { ...this.done };
    for (const s of STEPS) this.done[s] = k.has(hillsKey(s));
    if (STEPS.some(s => before[s] !== this.done[s])) this.reset();
  }
  // everything back as built (or as done)
  reset() {
    this.dug = new Set(); this.digging = null; this.wave = null;
    for (let k = 0; k < SLIDE_N; k++) for (let dy = 0; dy < 2; dy++) this.set(SLIDE.x, SLIDE.y + dy, slideZ(k), this.done.dig ? B.AIR : B.DIRT);
    if (this.stone != null) for (const [x, y, z] of stoneCells(this.stone)) this.set(x, y, z, B.AIR);
    this.stone = this.done.push ? null : CROSS.stone; this.from = null; this.k = 1; this.pushT = 0;
    if (this.stone != null) for (const [x, y, z] of stoneCells(this.stone)) this.set(x, y, z, B.HOUSE_PROP);
    this.charges = FANS.map(() => 0); this.rose = 0;
  }
  // a step's clock: wayshelp.js' (Easy / Hard, the kind help after misses), but the crossing's never slower than EDGE_RATE (like wayshelp.js
  // WAYS_EDGE: its lanes are set so a child who pushes without stopping always meets a boulder in the second; 16 % slower let that win
  // 2 times in 12, tests/hillsbots.mjs PC_DIFFICULTY=easy HILLS_KIND=max), continuous when the rate changes
  rate(step) { const r = this.help.rate(HELP_ID[step]); return step === 'push' ? Math.max(EDGE_RATE, r) : r; }
  clock(step) {
    if (step !== 'push') return this.help.clock(HELP_ID[step], this.t);
    const q = this.edge ??= { rate: 1, off: 0 }, r = this.rate(step);
    if (r !== q.rate) { q.off = this.t * q.rate + q.off - this.t * r; q.rate = r; }
    return this.t * q.rate + q.off;
  }
  // --- the Landslide
  slideNow() { const ts = this.clock('dig'), P = SLIDE.period; return { n: Math.floor(ts / P), rumble: !this.done.dig && ts % P > P - SLIDE.warn, k: (ts % P) / P }; }
  diggable(k) {
    if (this.done.dig || this.dug.has(k) || this.digging) return false;
    return k === 0 || this.dug.has(k - 1) || this.dug.has(k + 1) || SLIDE.pockets.includes(k);
  }
  // what the big button would act on now (a digger looking at the slide's earth, a zapper looking at the coil). -> { kind, word, ... } or null
  aimed(p, abilities) { return this.aimedRay(p.eyePos, p.forward, abilities); }
  aimedRay(eye, dir, abilities = []) {
    const hit = aimAt(this.w, eye, dir, SLIDE.reach), th = hit && thingAt(this.w, hit.x, hit.y, hit.z);
    if (th?.run === 'hillslide') return { kind: 'slide', word: 'Dig!', k: th.k, ok: abilities.includes('dig') && this.diggable(th.k), cell: hit, t: 0, off: 0 };
    let best = null;
    for (const F of FANS) {
      const c = F.coil, a = aimBall(eye, dir, { x: c[0] + 0.5, y: c[1] + 0.6, z: c[2] + 0.5 }, 0.7);
      if (a && a.t < 6 && (!best || a.off < best.off)) best = { kind: 'coil', fan: F.id, word: 'Zap!', ok: abilities.includes('zap'), t: a.t, off: a.off };
    }
    return best;
  }
  // the big button: -> the event it made, or null (nothing here)
  use(p, abilities = p.be?.abilities ?? []) {
    const a = this.aimed(p, abilities);
    if (!a) return null;
    if (a.kind === 'slide') {
      if (!abilities.includes('dig')) return this.emit({ kind: 'heavy', what: 'slide' });
      if (!a.ok) return null;
      this.digging = { k: a.k, at: this.t + CRUMBLE };
      return this.emit({ kind: 'digging', k: a.k });
    }
    if (!abilities.includes('zap')) return this.emit({ kind: 'heavy', what: 'coil' });
    this.charges[a.fan] = FULL.fan;
    return this.emit({ kind: 'zapped', fan: a.fan });
  }
  emit(e) { this.events.push(e); return e; }
  puff(p, step, at) {
    p.pos.set(...at); p.vel.set(0, 0, 0); p.glide = null;
    if (step === 'push') { for (const [x, y, z] of stoneCells(this.stone)) this.set(x, y, z, B.AIR); this.stone = CROSS.stone; this.from = null; this.k = 1; for (const [x, y, z] of stoneCells(this.stone)) this.set(x, y, z, B.HOUSE_PROP); }
    this.help.miss(HELP_ID[step]);
    this.emit({ kind: 'puffed', step });
  }
  finish(step) { this.done[step] = true; this.help.won(HELP_ID[step]); this.emit({ kind: 'done', step, key: hillsKey(step) }); }
  // --- the Swinging Fans' wind (bumpyhills.js hillsLift); i = which fan (0 the plateau's, 1 the Fan Ledge's)
  get charge() { return this.charges[0]; } // (the first fan's: old callers)
  windNow(i = 0) { return windX(this.clock('zap'), this.done.zap, FANS[i]); }
  blowing(i = 0) { return this.done.zap || this.charges[i] > 0; }
  lift(pos) {
    for (const F of FANS) {
      if (!this.blowing(F.id) || pos.z < F.z0 || pos.z >= F.z1 + 1 || pos.y < F.y0 - 0.5 || pos.y >= F.y1 + 1) continue;
      if (Math.abs(pos.x - this.windNow(F.id)) < F.half) return F;
    }
    return null;
  }

  // one step after the player moved -> events
  step(p, dt) {
    this.t += dt;
    const ev = this.events; this.events = [];
    const abilities = p.be?.abilities ?? [];
    // DIG: a crumbling block opens; each slide fills the tunnel again (anyone in it is pushed out to the mouth)
    if (this.digging && this.t >= this.digging.at) {
      const k = this.digging.k; this.digging = null; this.dug.add(k);
      for (let dy = 0; dy < 2; dy++) this.set(SLIDE.x, SLIDE.y + dy, slideZ(k), B.AIR);
      ev.push({ kind: 'dug', k });
    }
    if (!this.done.dig) {
      const s = this.slideNow();
      if (this.wave != null && s.n !== this.wave) {
        const caught = boxHits(p, SLIDE.x, SLIDE.x + 1, SLIDE.y, SLIDE.y + 2, SLIDE.z0, SLIDE.z1 + 1);
        if (caught) this.puff(p, 'dig', SLIDE.start);
        for (const k of this.dug) for (let dy = 0; dy < 2; dy++) this.set(SLIDE.x, SLIDE.y + dy, slideZ(k), B.DIRT);
        this.dug.clear(); this.digging = null;
        ev.push({ kind: 'slide', caught, safe: !caught && boxHits(p, SLIDE.x - 1, SLIDE.x + 2, SLIDE.y, SLIDE.y + 2, SLIDE.z0, SLIDE.z1 + 1) }); // (owner 2026-12-06: safe in a pocket = told to dig on)
      }
      this.wave = s.n;
      if (p.pos.z < SLIDE.z0 - 0.4 && inBox(VALLEY_A, p.pos.x, p.pos.z) && p.pos.y < MASSIF.top) {
        this.finish('dig');
        for (let k = 0; k < SLIDE_N; k++) for (let dy = 0; dy < 2; dy++) this.set(SLIDE.x, SLIDE.y + dy, slideZ(k), B.AIR);
      }
    }
    // PUSH: walking into the stone's south face pushes it a block north; the boulders roll across both lanes
    if (!this.done.push && this.stone != null) {
      if (this.from != null) { this.k = Math.min(1, this.k + dt / PUSH.move); if (this.k >= 1) this.from = null; }
      const w = p.wish, ahead = Math.floor(p.pos.z - p.halfW - 0.12);
      const into = w && p.hitWall && Math.abs(w[1]) > Math.abs(w[0]) && w[1] < 0 && p.pos.x > CROSS.x0 && p.pos.x < CROSS.x1 + 1 && (ahead === this.stone + 1 || ahead === this.stone) && Math.abs(p.pos.y - CROSS.y) < 0.6;
      if (into && this.from == null) {
        this.pushT += dt;
        if (!abilities.includes('push')) { if (this.pushT > HILLS_RULES.heavy) { ev.push({ kind: 'heavy', what: 'stone' }); this.pushT = -9; } }
        else if (this.pushT >= PUSH.hold) {
          this.pushT = 0;
          for (const [x, y, z] of stoneCells(this.stone)) if (z === this.stone + 1) this.set(x, y, z, B.AIR);
          this.from = this.stone; this.stone--; this.k = 0;
          for (const [x, y, z] of stoneCells(this.stone)) this.set(x, y, z, B.HOUSE_PROP);
          ev.push({ kind: 'push', z: this.stone });
        }
      } else if (!into) this.pushT = Math.max(0, Math.min(this.pushT, 0));
      const tc = this.clock('push');
      for (const L of CROSS.lanes) {
        const { x } = lane(L, tc);
        if (x == null || x - 1 >= CROSS.x1 + 1 || x + 1 <= CROSS.x0 - 0) continue; // (a boulder still in its side channel)
        const meetsStone = this.stone + 2 > L.z && this.stone < L.z + 2 && x - 1 < CROSS.x1 + 1 && x + 1 > CROSS.x0;
        const meetsYou = boxHits(p, x - 1, x + 1, CROSS.y, CROSS.y + 2, L.z, L.z + 2);
        if (meetsStone || meetsYou) { ev.push({ kind: 'boulder', lane: L.z, stone: meetsStone }); this.puff(p, 'push', CROSS.start); break; }
      }
      if (this.stone <= CROSS.end && this.from == null) {
        for (const [x, y, z] of stoneCells(this.stone)) this.set(x, y, z, B.AIR);
        this.stone = null; this.finish('push');
      }
    }
    // CLIMB: a falling stone knocks you down to the foot
    if (!this.done.climb) {
      const tk = this.clock('climb');
      for (let c = 0; c <= CLIMB.x1 - CLIMB.x0; c++) {
        const s = stoneOf(c, tk), x = CLIMB.x0 + c;
        if (s.y != null && boxHits(p, x + 0.1, x + 0.9, s.y, s.y + 0.9, CLIMB.face + 1, CLIMB.face + 1.9)) { ev.push({ kind: 'stonefall', c }); this.puff(p, 'climb', CLIMB.start); break; }
      }
      if (p.onGround && p.pos.y > MASSIF.top + 0.5 && p.pos.z < CLIMB.face + 1 && p.pos.z > SUMMIT.z1 + 1 && p.pos.x > CLIMB.x0 - 8 && p.pos.x < CLIMB.x1 + 8) this.finish('climb');
    }
    // ZAP: each charge runs down on the fans' clock; landing back where a ride started (the plateau, the ledge) after it rose = a fall
    FANS.forEach((F, i) => { const c = this.charges[i]; if (c > 0) { this.charges[i] = Math.max(0, c - dt * this.rate('zap')); if (!this.charges[i]) ev.push({ kind: 'rundown', fan: i }); } });
    if (!this.done.zap) {
      if (!p.onGround) for (const F of FANS) if (onFanCol(F, p) && p.pos.y > F.y0 - 0.5) { const r = p.pos.y - F.y0; if (r > this.rose) { this.rose = r; this.roseOn = F.id; } }
      if (p.onGround && p.pos.y > SUMMIT.top + 0.5 && inBox(SUMMIT, p.pos.x, p.pos.z)) this.finish('zap');
      else if (p.onGround) {
        const F = FANS[this.roseOn ?? 0];
        if (this.rose > HILLS_RULES.liftMin && p.pos.y < F.y0 + 2) { this.help.miss(HELP_ID.zap); ev.push({ kind: 'fell', fan: F.id }); }
        if (this.rose > 0 && (p.pos.y < F.y0 + 2 || p.pos.y > F.y0 + 3)) this.rose = 0; // (landed: below its start = fell, above = on the next step up)
      }
    }
    ev.push(...this.events); this.events = []; // (what this step emitted itself: a puff, a step done, saved in the same frame)
    return ev;
  }
  info() {
    return { done: { ...this.done }, dug: [...this.dug].sort((a, b) => a - b), stone: this.stone, charge: +this.charges[0].toFixed(2), charge2: +this.charges[1].toFixed(2), wind: +this.windNow().toFixed(2), wind2: +this.windNow(1).toFixed(2), slide: this.slideNow(), help: this.help.info() };
  }
}
