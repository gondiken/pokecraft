// Chapter 3, Windy Heights (windyheights.js): its own rules, pure, Node-runnable. wayland.js' Trials makes and steps it after the shared
// ability runs (the fan in zapsprint.js, the hidden steps in sneaksense.js, the tumbling bridge in zapsprint.js, the weathervane's arrow in
// liftrewind.js). This keeps:
//   the ribbon   (Fly) the wind between the Vane Isle and the Knot Isle: `wind(pos)` = world.pushAt's part up here. Before the arrow is
//                back on its post it blows north (a headwind over the whole gap); after, it is a snaking tube of wind blowing south that
//                holds a flier up (player.js fly(): over the cloud ceiling wings only sink; inside the ribbon `y` lifts it back to the
//                ribbon's height) on its own clock (wayshelp.js 'windfly': Easy / Hard, kind help).
//   the falls    a fall anywhere up here (off an isle, out of the ribbon) puffs you back onto the isle you were last on.
//   the pads     a down pad (a swirl of wind) on each isle: stand on it `pad` s and it puts you down in the Clock Square.
//   the steps    which are done (sense: you reached the Kite Isle; sprint: the Vane Isle; lift: the arrow on its post; fly: the Knot Isle).
//                A step done = a 'done' event (windylive.js saves `pw:wobble:windy:<step>`) and it stays done: `keys(beaten)` puts every
//                saved one back (the hidden steps solid and shown, the bridge never tumbling, the arrow on its post, a cloud walk over the
//                gap under the ribbon).
import { B } from './blocks.js';
import { WTOP, STEPS, windyKey, ISLES, RIBBON, WALK, DOWN_TO, WINDY, isleAt, ribbonX, inWindy } from './windyheights.js';
import { WaysHelp } from './wayshelp.js';

export const WIND_RULES = { pad: 0.6, fall: WINDY.y0, sink: 4, rise: 2.5, riseMax: 2.4, dropMax: 2.2, gap: { x0: 279, x1: 303, z0: RIBBON.z0, z1: RIBBON.z1 } };
// riding.js RIDE.sky.sink (a flier over the cloud ceiling sinks this fast: the ribbon's lift cancels it first)
const inGapBox = (x, y, z) => x >= WIND_RULES.gap.x0 && x < WIND_RULES.gap.x1 + 1 && z >= WIND_RULES.gap.z0 - 1 && z < WIND_RULES.gap.z1 + 1 && y > WTOP - 6 && y < WTOP + 8;

export class WindyRun {
  constructor(world, trials, set) {
    this.w = world; this.trials = trials; this.set = set; this.t = 0; this.events = []; this.log = []; this.counts = {};
    this.help = new WaysHelp(); // ('windfly': the ribbon's clock)
    this.done = Object.fromEntries(STEPS.map(s => [s, false]));
    this.last = null; this.padT = 0; this.inRibbon = false;
    this.reset();
  }
  // the ribbon's own clock (its snaking): the place's rate (Easy slower, Hard faster, kind help after misses)
  get clock() { return this.help.clock('windfly', this.t); }
  reset() { this.last = null; this.padT = 0; this.inRibbon = false; this.walk(); }
  // the cloud walk over the gap once the fly step is done (live blocks; air before)
  walk() {
    const on = this.done.fly;
    if (this.walked === on) return;
    this.walked = on;
    for (let x = WALK.x0; x <= WALK.x1; x++) for (let z = WALK.z0; z <= WALK.z1; z++) this.set(x, WTOP, z, on ? B.CLOUD : B.AIR);
  }
  // the saved keys (beaten): every step done stays done; a step not saved is as built
  keys(beaten = []) {
    const has = new Set(beaten), T = this.trials;
    for (const s of STEPS) {
      const v = has.has(windyKey(s));
      if (v === this.done[s] && this.applied?.[s] === v) continue;
      this.done[s] = v; (this.applied ??= {})[s] = v;
      if (s === 'sense') T?.sneaksense?.setSolid('windsense', v);
      if (s === 'sprint') T?.zapsprint?.setOff('windtumble', v);
      if (s === 'lift') T?.liftrewind?.fix('windvane', v);
      if (s === 'fly') this.walk();
    }
  }
  finish(step) {
    if (this.done[step]) return;
    this.keys([...STEPS.filter(s => this.done[s]).map(windyKey), windyKey(step)]);
    this.events.push({ kind: 'done', step });
  }
  // inside the ribbon? (an oval tube round its snaking middle)
  inTube(x, y, z, t = this.clock) {
    if (z < RIBBON.z0 - 0.5 || z > RIBBON.z1 + 1.5) return false;
    const dx = (x - ribbonX(t, z)) / RIBBON.r, dy = (y - RIBBON.y) / RIBBON.ry;
    return dx * dx + dy * dy < 1;
  }
  // world.pushAt's part up here (blocks a second; `y` is added to a flier's climb: player.js fly). null = no wind here
  wind(pos) {
    const { x, y, z } = pos;
    if (!inGapBox(x, y, z)) return null;
    if (!this.done.lift) return { x: 0, z: RIBBON.back, y: 0 }; // (the wrong way: it blows you back north)
    if (!this.inTube(x, y, z)) return null;
    const R = WIND_RULES, dy = Math.max(-R.dropMax, Math.min(R.riseMax, R.rise * (RIBBON.y - y)));
    return { x: 0, z: RIBBON.push, y: R.sink + dy };
  }
  onIsle(pos) { return pos.y >= WTOP + 0.9 && pos.y < WTOP + 2.5 ? isleAt(Math.floor(pos.x), Math.floor(pos.z)) : null; }
  step(p, dt) {
    this.t += dt;
    const ev = this.events; this.events = [];
    const pos = p.pos, here = this.onIsle(pos);
    if (here) {
      if (here !== this.last && this.last === 'vane' && here === 'knot') this.help.won('windfly');
      this.last = here;
      if (here === 'kite') this.finish('sense');
      if (here === 'vane') this.finish('sprint');
      if (here === 'knot') this.finish('fly');
    }
    if (!this.done.lift && this.trials?.liftrewind?.bowls.find(b => b.b.id === 'windvane')?.open) this.finish('lift');
    // in the ribbon (for the words and the drawing)
    const tube = this.done.lift && this.inTube(pos.x, pos.y, pos.z);
    if (tube && !this.inRibbon) ev.push({ kind: 'ribbon' });
    this.inRibbon = tube;
    // a fall up here: back onto the isle you were last on (the shared runs puff first on their own bridges)
    if (this.last && pos.y < WIND_RULES.fall && pos.y > WTOP - 10 && inWindy(Math.floor(pos.x), WINDY.y0, Math.floor(pos.z)) && !p.carry) {
      const I = ISLES[this.last], [bx, bz, yaw] = I.back;
      if (this.last === 'vane' && pos.z > RIBBON.z0 - 1) this.help.miss('windfly');
      pos.set(bx, WTOP + 1, bz); p.vel.set(0, 0, 0); p.yaw = yaw; p.climbing = false; p.dash = 0;
      ev.push({ kind: 'puffed', id: 'windfall', isle: this.last });
    } else if (this.last && pos.y <= WTOP - 10) this.last = null; // (gone down some other way: a puff, a trip; a fall passes 34 first)
    // the down pads
    const pad = here && ISLES[here].pad, onPad = pad && Math.floor(pos.x) === pad[0] && Math.floor(pos.z) === pad[1] && p.onGround;
    this.padT = onPad ? this.padT + dt : 0;
    if (this.padT >= WIND_RULES.pad) {
      this.padT = 0; this.last = null;
      const [dx, dy, dz, yaw] = DOWN_TO; pos.set(dx, dy, dz); p.vel.set(0, 0, 0); p.yaw = yaw;
      ev.push({ kind: 'down' });
    }
    this.walk();
    for (const e of ev) this.counts[e.kind] = (this.counts[e.kind] ?? 0) + 1;
    this.log.push(...ev); if (this.log.length > 96) this.log.splice(0, this.log.length - 96);
    return ev;
  }
  info() { return { done: { ...this.done }, last: this.last, ribbon: this.inRibbon, clock: +this.clock.toFixed(2), help: this.help.info() }; }
}
