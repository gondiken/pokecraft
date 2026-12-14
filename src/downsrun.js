// Chapter 3, the Ink Dam in Doodle Downs (doodledowns.js has where everything is): the RULES of its four steps. Pure, Node-runnable. Each
// step uses ONE ability with skill, its hazard on its own clock through wayshelp.js (Easy / Hard and the kind help after misses), and a miss
// is a soft puff back to that step's start (nothing is lost). A step got through once is done for good (`pw:wobble:downs:<step>`, saved by
// downslive.js).
//   FREEZE   look at the ink + "Freeze!" turns a band of it (the pond's width, `POND.band` cells either side) to ice for `POND.hold` s; an
//            ink wave rolls down the pond every `POND.period` s: it melts every bit of ice it passes and washes anyone it meets off (not on
//            an isle) back to the Gate Yard. Ink is no water: falling in is a puff too. Done = the Mill Yard: the pond freezes for good.
//   SWIM     the current pushes everyone in the channel south (downsFlow); a blot that meets you in the channel (not in a bay) puffs you
//            back to the Mill Yard. Done = the Dam Top: the current and the blots stop.
//   BURN     look at a plug + "Burn!" burns it for `CANYON.cast` s; a wind that blows any way but the way you burn (or a calm) during
//            that second blows the fire back: puffed back to the Dam Top, every plug grows back. Done = the Thorn Yard.
//   SQUEEZE  a roller that meets you in the crack (not in a nook) puffs you back to the Thorn Yard. Done = the Inkwell Yard: the rollers stop
//            and the crack opens to two blocks high (everyone can walk back).
import { B } from './blocks.js';
import { aimAt } from './things.js';
import { WaysHelp } from './wayshelp.js';
import { POND, STREAM, CANYON, PRESS, YARDS, STEPS, DOWNS_BASE, WIND_VEC, downsKey, inBox, inNiche, inBay, plugCells } from './doodledowns.js';

const HELP_ID = { freeze: 'downspond', swim: 'downsstream', burn: 'downswind', squeeze: 'downspress' };
const G0 = DOWNS_BASE + 1;
const WIND_PERIOD = CANYON.dirs.length * (CANYON.blow + CANYON.calm);
// the wind at the canyon's clock tw: { dir: 'w' | 'n' | 'e' | 's' | null (a calm), next: the dir that comes next, left: s left of this blow / calm }
export function windAt(tw) {
  const P = WIND_PERIOD, u = ((tw % P) + P) % P, slot = CANYON.blow + CANYON.calm, k = Math.floor(u / slot), r = u - k * slot;
  return r < CANYON.blow ? { dir: CANYON.dirs[k], next: null, left: CANYON.blow - r } : { dir: null, next: CANYON.dirs[(k + 1) % CANYON.dirs.length], left: slot - r };
}
// the ink wave at the pond's clock tp: its front's x (null between waves)
export function waveAt(tp) {
  const P = POND.period, u = ((tp % P) + P) % P, x = POND.x0 + POND.speed * u;
  return x <= POND.x1 + 1 ? x : null;
}
// the blots at the stream's clock ts: their middles (z), north to south
export function blotsAt(ts) {
  const S = STREAM, out = [], len = (S.z1 + 2 - (S.z0 - 1)) / S.blot;
  for (let k = Math.floor(ts / S.every); k >= 0 && ts - k * S.every <= len; k--) out.push(S.z0 - 1 + (ts - k * S.every) * S.blot);
  return out;
}
// the rollers at the crack's clock tk: the z of each roller's middle in the crack (they roll south, toward you, from its north end)
export function rollersAt(tk) {
  const P = PRESS, u = ((tk % P.every) + P.every) % P.every, out = [];
  for (let k = 0; ; k++) { const z = P.z0 - 1 + P.roll * (u + k * P.every); if (z > P.z1 + 1) break; out.push(z); }
  return out;
}
const boxHits = (p, x0, x1, y0, y1, z0, z1) => p.pos.x + p.halfW > x0 && p.pos.x - p.halfW < x1 && p.pos.y + p.height > y0 && p.pos.y < y1 && p.pos.z + p.halfW > z0 && p.pos.z - p.halfW < z1;
const inPond = (x, z) => x >= POND.x0 && x <= POND.x1 && z >= POND.z0 && z <= POND.z1;

export class DownsRun {
  // set(x, y, z, id): a live block (LiveCells in the game)
  constructor(world, set, help = new WaysHelp()) {
    this.w = world; this.set = set; this.help = help; this.t = 0; this.events = [];
    this.done = Object.fromEntries(STEPS.map(s => [s, false]));
    if (world.downs) world.downs.run = this;
    this.reset();
  }
  // the done steps from the save's keys (game.beaten)
  keys(beaten) {
    const k = new Set(beaten || []), before = { ...this.done };
    for (const s of STEPS) this.done[s] = k.has(downsKey(s));
    if (STEPS.some(s => before[s] !== this.done[s])) this.reset();
  }
  // everything back as built (or as done)
  reset() {
    this.ice = new Map(); this.coolT = -9; this.wave = null; this.burning = null; 
    for (let x = POND.x0; x <= POND.x1; x++) for (let z = POND.z0; z <= POND.z1; z++) this.set(x, POND.y, z, this.done.freeze ? B.ICE : B.WATER);
    this.plugs = new Set(this.done.burn ? [] : CANYON.plugs.map(q => q.id));
    for (const q of CANYON.plugs) for (const [x, y, z] of plugCells(q)) this.set(x, y, z, this.plugs.has(q.id) ? B.HOUSE_PROP : B.AIR);
    for (let z = PRESS.z0; z <= PRESS.z1; z++) { this.set(PRESS.x, G0, z, B.AIR); this.set(PRESS.x, G0 + 1, z, this.done.squeeze ? B.AIR : B.STONE); }
  }
  rate(step) { return this.help.rate(HELP_ID[step]); }
  clock(step) { return this.help.clock(HELP_ID[step], this.t); }
  windNow() { return windAt(this.clock('burn')); }
  waveNow() { return this.done.freeze ? null : waveAt(this.clock('freeze')); }
  blotsNow() { return this.done.swim ? [] : blotsAt(this.clock('swim')); }
  rollersNow() { return this.done.squeeze ? [] : rollersAt(this.clock('squeeze')); }

  // what the big button would act on now: the ink (Freeze!), a plug (Burn!). -> { kind, word, ok, ... } or null
  aimed(p, abilities) { return this.aimedRay(p.eyePos, p.forward, abilities); }
  aimedRay(eye, dir, abilities = []) {
    if (!this.done.freeze) {
      const hit = aimAt(this.w, eye, dir, POND.reach);
      if (hit && hit.id === B.WATER && hit.y === POND.y && inPond(hit.x, hit.z)) return { kind: 'ink', word: 'Freeze!', x: hit.x, ok: abilities.includes('freeze') && this.t - this.coolT >= POND.cool, t: hit.t, off: 0 };
    }
    if (!this.done.burn && !this.burning) {
      const hit = aimAt(this.w, eye, dir, CANYON.reach);
      const q = hit && hit.id === B.HOUSE_PROP && CANYON.plugs.find(q => this.plugs.has(q.id) && plugCells(q).some(([x, y, z]) => x === hit.x && y === hit.y && z === hit.z));
      if (q) return { kind: 'plug', word: 'Burn!', plug: q.id, ok: abilities.includes('burn'), t: hit.t, off: 0 };
    }
    return null;
  }
  // the big button: -> the event it made, or null (nothing here)
  use(p, abilities = p.be?.abilities ?? []) {
    const a = this.aimed(p, abilities);
    if (!a) return null;
    if (a.kind === 'ink') {
      if (!abilities.includes('freeze')) return this.emit({ kind: 'heavy', what: 'ink' });
      if (!a.ok) return null;
      this.coolT = this.t;
      for (let x = a.x - POND.band; x <= a.x + POND.band; x++) if (x >= POND.x0 && x <= POND.x1) {
        this.ice.set(x, this.t + POND.hold);
        for (let z = POND.z0; z <= POND.z1; z++) this.set(x, POND.y, z, B.ICE);
      }
      return this.emit({ kind: 'frozen', x: a.x });
    }
    if (!abilities.includes('burn')) return this.emit({ kind: 'heavy', what: 'plug' });
    this.burning = { plug: a.plug, at: this.t + CANYON.cast, bad: false, dir: CANYON.plugs[a.plug].dir };
    return this.emit({ kind: 'burning', plug: a.plug });
  }
  emit(e) { this.events.push(e); return e; }
  puff(p, step, at) {
    p.pos.set(at[0], at[1], at[2]); p.vel.set(0, 0, 0); p.glide = null; p.yaw = at[3] ?? p.yaw;
    if (p.carry) p.carry = null;
    this.help.miss(HELP_ID[step]);
    this.emit({ kind: 'puffed', step });
  }
  melt(x) { this.ice.delete(x); for (let z = POND.z0; z <= POND.z1; z++) this.set(x, POND.y, z, B.WATER); }
  finish(step) {
    if (this.done[step]) return;
    this.done[step] = true; this.help.won(HELP_ID[step]);
    if (step === 'freeze') { for (let x = POND.x0; x <= POND.x1; x++) for (let z = POND.z0; z <= POND.z1; z++) this.set(x, POND.y, z, B.ICE); this.ice.clear(); }
    if (step === 'burn') { for (const q of CANYON.plugs) for (const [x, y, z] of plugCells(q)) this.set(x, y, z, B.AIR); this.plugs.clear(); this.burning = null; }
    if (step === 'squeeze') for (let z = PRESS.z0; z <= PRESS.z1; z++) { this.set(PRESS.x, G0, z, B.AIR); this.set(PRESS.x, G0 + 1, z, B.AIR); }
    this.emit({ kind: 'done', step, key: downsKey(step) });
  }
  // the spray (world.pushAt): over open ink or the stream's channel a flier is pushed back the way it came
  spray(p) {
    const x = Math.floor(p.x), z = Math.floor(p.z);
    if (!this.done.freeze && inPond(x, z) && p.y < POND.roof && !this.ice.has(x)) return { x: POND.spray, y: 0, z: 0 };
    if (!this.done.swim && x >= STREAM.x0 && x <= STREAM.x1 && z >= STREAM.z0 && z <= STREAM.z1 && p.y > STREAM.y + 0.6) return { x: 0, y: 0, z: STREAM.spray };
    return null;
  }
  // one step after the player moved -> events
  step(p, dt) {
    const t0 = this.t; this.t += dt;
    const ev = this.events; this.events = [];
    const pos = p.pos, ix = Math.floor(pos.x), iz = Math.floor(pos.z);
    // FREEZE: the ice melts, the wave melts and washes, the ink swallows
    if (!this.done.freeze) {
      for (const [x, until] of [...this.ice]) if (this.t >= until) this.melt(x);
      const tp = this.clock('freeze'), x1 = waveAt(tp), x0 = this.wave;
      if (x1 != null) {
        const lo = x0 != null && x0 <= x1 ? x0 : POND.x0 - 1; // (the stretch the front swept this frame)
        for (const x of [...this.ice.keys()]) if (x + 1 > lo && x < x1) this.melt(x);
        const there = pos.z + p.halfW > POND.z0 && pos.z - p.halfW < POND.z1 + 1 && pos.x + p.halfW > POND.x0 && pos.x - p.halfW < POND.x1 + 1 && pos.y < POND.roof; // (any bit of you in the lane: a niche keeps you only once you are all the way in)
        if (there && pos.x + p.halfW > lo && pos.x - p.halfW < x1) { ev.push({ kind: 'wave' }); this.puff(p, 'freeze', POND.start); }
      }
      this.wave = x1;
      if (inPond(ix, iz) && pos.y < POND.y + 1.2 && this.w.get(ix, POND.y, iz) === B.WATER) { ev.push({ kind: 'sank' }); this.puff(p, 'freeze', POND.start); }
      if (inBox(YARDS.mill, ix, iz) && pos.y < 15 && pos.x < POND.x0 - 0.5) this.finish('freeze');
    }
    // SWIM: a blot that meets you in the channel
    if (!this.done.swim) {
      const inCh = pos.x - p.halfW < STREAM.x1 + 1 && pos.x + p.halfW > STREAM.x0 && pos.z > STREAM.z0 - 0.2 && pos.z < STREAM.z1 + 1 && !inBay(Math.floor(pos.x - p.halfW + 0.02), iz);
      if (inCh) for (const bz of this.blotsNow()) if (boxHits(p, STREAM.x0, STREAM.x1 + 1, STREAM.y0 - 1, STREAM.roof, bz - STREAM.len / 2, bz + STREAM.len / 2)) { ev.push({ kind: 'blot' }); this.puff(p, 'swim', STREAM.start); break; }
      if (inBox(YARDS.top, ix, iz) && pos.y > DOWNS_BASE + 0.5 && pos.z < STREAM.z0 - 0.4) this.finish('swim');
    }
    // BURN: a burn in progress watches the wind; done, the plug is gone (or the fire blows back)
    if (!this.done.burn && this.burning) {
      const w = this.windNow(), B0 = this.burning;
      if (w.dir !== B0.dir) B0.bad = true; // (a calm too: a fire needs the wind behind it)
      if (this.t >= B0.at) {
        this.burning = null;
        if (B0.bad) {
          ev.push({ kind: 'backfire', plug: B0.plug });
          for (const q of CANYON.plugs) { this.plugs.add(q.id); for (const [x, y, z] of plugCells(q)) this.set(x, y, z, B.HOUSE_PROP); }
          this.puff(p, 'burn', CANYON.start);
        } else {
          this.plugs.delete(B0.plug);
          for (const [x, y, z] of plugCells(CANYON.plugs[B0.plug])) this.set(x, y, z, B.AIR);
          ev.push({ kind: 'burnt', plug: B0.plug });
        }
      }
    }
    if (!this.done.burn && inBox(YARDS.thorn, ix, iz) && pos.y < 15 && pos.z > CANYON.lane2.z1 + 0.4) this.finish('burn');
    // SQUEEZE: a roller that meets you in the crack
    if (!this.done.squeeze) {
      const inLane = pos.x - p.halfW < PRESS.x + 1 && pos.x + p.halfW > PRESS.x && pos.y < G0 + 1 && pos.z > PRESS.z0 - 0.5 && pos.z < PRESS.z1 + 0.9;
      if (inLane) for (const rz of this.rollersNow()) if (Math.abs(pos.z - rz) < PRESS.len / 2 + p.halfW) { ev.push({ kind: 'rolled' }); this.puff(p, 'squeeze', PRESS.start); break; }
      if (inBox(YARDS.well, ix, iz) && pos.z < PRESS.z0 - 0.4) this.finish('squeeze');
    }
    void t0;
    ev.push(...this.events); this.events = [];
    return ev;
  }
  info() {
    const w = this.windNow();
    return { done: { ...this.done }, ice: [...this.ice.keys()].sort((a, b) => a - b), wave: this.waveNow() == null ? null : +this.waveNow().toFixed(2), blots: this.blotsNow().map(z => +z.toFixed(2)),
      wind: w.dir, plugs: [...this.plugs].sort(), burning: this.burning?.plug ?? null, rollers: this.rollersNow().map(z => +z.toFixed(2)), help: this.help.info() };
  }
}
export { STEPS, WIND_VEC };
