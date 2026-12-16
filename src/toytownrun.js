// Chapter 3, Clockwork Toytown (toytown.js): its own rules, pure, Node-runnable. wayland.js' Trials makes and steps it after the shared
// ability runs (Sneak, Zap, Rewind, Lift and Charm live in theirs: sneaksense.js, zapsprint.js, liftrewind.js, charm.js). This keeps:
//   the Tin Tram   (Zap) a ride (a `carry`) that moves only while its machine (zapsprint.js, 'toytram') has charge: it shoves the toy
//                  blocks in its tunnel aside as it goes and they tumble back in behind it. Charge out in the tunnel = it stalls, and a
//                  moment later you are puffed back to its stop (a miss: wayshelp.js 'toytram', its speed on the place's clock).
//   the steps      which are done (sneak: you reached the Toy Square; zap: the Depot; rewind: the Gear Yard; lift: the cog in its
//                  socket; charm: the gatekeeper aside). A step done = a 'done' event (toytownlive.js saves `pw:wobble:toytown:<step>`)
//                  and it stays done: `keys(beaten)` puts every saved one back (the marchers stand still, the tram's tunnel is clear,
//                  the gates stay up, the cog sits in its socket, the goat stays in its nook).
import { B } from './blocks.js';
import { TRAM, YARDS, STEPS, toyKey, STREET, ARCH, TOY_ICE, GATE } from './toytown.js';
import { TOYTOWN } from './pagelands.js';
import { WaysHelp } from './wayshelp.js';

export const TRAM_RULES = { stall: 1.0, board: 0.6 }; // a stalled tram puffs you back after `stall` s; you board when you stand on it
// owner 2026-12-16 ("I came to that space from the top ... it said I completed a stage"): the town is shut from above. From Scribble Castle's
// summit (40) you could step down onto the toy-block wall (33) and walk the frozen roofs into any yard. Now anyone up among the roofs
// (feet from `y0` to `y1` inside the town's box, not in the Clock Square, where the Windy Crag and its fan go up, and not on Windy Heights,
// whose own falls come first) slides off and is puffed back outside the gate. GUESS: puffed to the gate, not back to the summit.
export const ROOFS = { y0: TOY_ICE + 1, y1: 36, open: YARDS.square };
const inB = (b, x, z) => x >= b.x0 && x < b.x1 + 1 && z >= b.z0 && z < b.z1 + 1;
export const MARCHERS = ['toylamp', ...STREET.marchers.map(m => m.id)];

// the tram as a ride: you stand where you got on; it never lets you off in its tunnel (Jump does nothing there)
export class TramSeat {
  constructor(run, p) { this.run = run; this.rider = p; this.off = [Math.max(-0.45, Math.min(0.45, p.pos.x - (TRAM.x0 + 1))), Math.max(-1, Math.min(1, p.pos.z - run.u))]; }
  where() { return { x: TRAM.x0 + 1 + this.off[0], y: TRAM.y ?? 11, z: this.run.u + this.off[1] }; }
  steer() {}
  wantsLeave() { return false; }
  leave() { const p = this.rider; if (p && p.carry === this) p.carry = null; this.rider = null; if (this.run.seat === this) this.run.seat = null; }
  safe() { return { x: TRAM.x0 + 1, y: 11, z: TRAM.from + 2 }; } // (a save while riding: in front of the stop)
}

export class ToytownRun {
  constructor(world, trials, set) {
    this.w = world; this.trials = trials; this.set = set; this.t = 0; this.events = []; this.log = []; this.counts = {};
    this.help = new WaysHelp(); // ('toytram': the tram's speed on the place's clock (Easy / Hard, kind help))
    this.done = Object.fromEntries(STEPS.map(s => [s, false]));
    this.u = TRAM.from; this.state = 'stop'; this.seat = null; this.stallT = 0; this.window = null;
    this.reset();
  }
  get zap() { return this.trials?.zapsprint?.machine('toytram') ?? null; }
  // everything back as built but the steps done (a reload of the live part, each bot try)
  reset() {
    if (this.seat) this.seat.leave();
    this.was = null;
    this.u = this.done.zap ? TRAM.to : TRAM.from; this.state = this.done.zap ? 'parked' : 'stop'; this.window = null;
    this.tube();
  }
  // the tunnel's blocks: open round the moving tram (the window), everything open for good once the step is done
  tube() {
    const lo = this.state === 'run' || this.state === 'stall' ? this.u - TRAM.len / 2 - TRAM.ahead : Infinity, hi = this.u + TRAM.len / 2 + TRAM.behind;
    for (let z = TRAM.z0; z <= TRAM.z1; z++) {
      const open = this.done.zap || (z + 1 > lo && z < hi);
      if (this.window && this.window[z] === open) continue;
      for (let x = TRAM.x0; x <= TRAM.x1; x++) for (let y = 11; y <= 13; y++) this.set(x, y, z, open ? B.AIR : TRAM.block);
      (this.window ??= {})[z] = open;
    }
  }
  // the saved keys (beaten): every step done stays done; a step not saved is as built
  keys(beaten = []) {
    const has = new Set(beaten), T = this.trials;
    for (const s of STEPS) {
      const v = has.has(toyKey(s));
      if (v === this.done[s] && this.applied?.[s] === v) continue;
      this.done[s] = v; (this.applied ??= {})[s] = v;
      if (s === 'sneak') T?.sneaksense?.setOff(MARCHERS, v);
      if (s === 'zap') { if (this.seat) this.seat.leave(); this.u = v ? TRAM.to : TRAM.from; this.state = v ? 'parked' : 'stop'; this.window = null; this.tube(); }
      if (s === 'rewind') T?.liftrewind?.setOff('toyarch', v);
      if (s === 'lift') T?.liftrewind?.fix('toycog', v);
      if (s === 'charm') T?.charm?.keepAside('toygate', v);
    }
  }
  finish(step) {
    if (this.done[step]) return;
    this.keys([...STEPS.filter(s => this.done[s]).map(toyKey), toyKey(step)]);
    this.events.push({ kind: 'done', step });
  }
  onTram(p) { const pos = p.pos; return pos.x >= TRAM.x0 - 0.1 && pos.x < TRAM.x1 + 1.1 && Math.abs(pos.z - this.u) < TRAM.len / 2 + 0.1 && pos.y < 12.5 && pos.y > 10.5; }
  step(p, dt) {
    this.t += dt;
    const ev = this.events; this.events = [];
    const pos = p.pos, x = Math.floor(pos.x), z = Math.floor(pos.z), T = this.trials;
    // the steps: where you got to (each yard is reached only through its step), the cog in its socket, the goat aside
    // (owner 2026-12-16: a yard counts only when you came in through its step: from the street, by the tram (its arrival, below), out of the
    // tunnel's west end. Walking the Toppling Tunnel backwards from the Gear Yard used to count the Depot as the tram's step)
    const was = this.was; this.was = { x, z, y: pos.y };
    const from = b => was && inB(b, was.x, was.z) && was.y < 15;
    const street = { x0: STREET.x0, x1: STREET.x1, z0: STREET.z0, z1: STREET.z1 }, tunnel = { x0: ARCH.x0, x1: ARCH.x1, z0: ARCH.z0, z1: ARCH.z1 };
    if (!this.done.sneak && inB(YARDS.toy, x, z) && pos.y < 15 && from(street)) this.finish('sneak');
    if (!this.done.rewind && inB(YARDS.gear, x, z) && pos.y < 15 && from(tunnel)) this.finish('rewind');
    // the roofs: slide off, back outside the gate
    const R = ROOFS;
    if (pos.y >= R.y0 && pos.y < R.y1 && x >= TOYTOWN.x0 && x <= TOYTOWN.x1 && z >= TOYTOWN.z0 && z <= TOYTOWN.z1 && !inB(R.open, x, z) && !p.carry && !T?.windy?.last) {
      p.pos.set(GATE.out[0], 11, GATE.out[1]); p.vel.set(0, 0, 0); p.yaw = -Math.PI / 2; // (outside the gate, facing it; the ground there is 10)
      ev.push({ kind: 'puffed', id: 'toyroof' }, { kind: 'roof' });
    }
    if (!this.done.lift && T?.liftrewind?.bowls.find(b => b.b.id === 'toycog')?.open) this.finish('lift');
    if (!this.done.charm && T?.charm?.grumps.find(Q => Q.g.id === 'toygoat')?.state === 'aside') this.finish('charm');
    // the tram
    const m = this.zap;
    if (this.state === 'stop' && m && m.c > 0 && this.onTram(p) && !p.carry) {
      this.seat = new TramSeat(this, p); p.carry = this.seat; p.vel.set(0, 0, 0); this.state = 'run';
      ev.push({ kind: 'board' });
    }
    if (this.state === 'run') {
      if (!this.seat || p.carry !== this.seat) { this.state = 'stall'; this.stallT = this.t; } // (you left it somehow: it stops)
      else if (m.c <= 0) { this.state = 'stall'; this.stallT = this.t; ev.push({ kind: 'stall' }); }
      else {
        this.u -= TRAM.speed * dt * this.help.rate('toytram');
        if (this.u <= TRAM.to) { // the Depot: you step off
          this.u = TRAM.to; this.seat.leave(); this.state = 'parked';
          const [ox, oy, oz, yaw] = TRAM.out; p.pos.set(ox, oy, oz); p.vel.set(0, 0, 0); p.yaw = yaw;
          this.help.won('toytram'); ev.push({ kind: 'arrive' });
          this.finish('zap');
        }
      }
    }
    if (this.state === 'stall' && this.t - this.stallT >= TRAM_RULES.stall) { // puffed back to the stop, the tram rolls back
      if (this.seat) this.seat.leave();
      this.u = TRAM.from; this.state = 'stop'; this.help.miss('toytram');
      if (pos.z < TRAM.z1 + 1 && pos.x >= TRAM.x0 - 1 && pos.x < TRAM.x1 + 2) { p.pos.set(TRAM.x0 + 1, 11, TRAM.from + 2.5); p.vel.set(0, 0, 0); p.yaw = 0; }
      ev.push({ kind: 'puffed', id: 'toytram' });
    }
    if (this.state === 'parked' && !this.done.zap) { this.u = TRAM.from; this.state = 'stop'; }
    this.tube();
    for (const e of ev) this.counts[e.kind] = (this.counts[e.kind] ?? 0) + 1;
    this.log.push(...ev); if (this.log.length > 96) this.log.splice(0, this.log.length - 96);
    return ev;
  }
  info() { return { done: { ...this.done }, tram: { u: +this.u.toFixed(2), state: this.state, charge: +(this.zap?.c ?? 0).toFixed(2), riding: !!this.seat }, help: this.help.info() }; }
}
