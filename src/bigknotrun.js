// Chapter 3, the Big Knot (bigknot.js): its own rules, pure, Node-runnable. wayland.js' Trials makes and steps it after the shared ability
// runs (the hidden stones in sneaksense.js, the Thorn Gates in liftrewind.js, the fan in zapsprint.js). This keeps:
//   the gate    the Thorn Gate's hedge (live cells): air once the three big knots are free (bigknot.js GATE_NEEDS), hedge before.
//   the ink     `wind(pos)` = world.pushAt's part over the Ink Pit: it pulls a flier down (wings never carry you over it); anyone who
//               still falls in is puffed back to the hidden stones' start (the bridge's own catch comes first once you stepped on it).
//   the steps   which are done (sense: you reached the Ink Ledge; rewind: the Nest Yard; up: the Nest). A step done = a 'done' event
//               (bigknotlive.js saves `pw:wobble:knot:<step>`) and it stays done: `keys(beaten)` puts every saved one back (the hidden
//               stones solid and shown, the Thorn Gates never toppling).
import { B } from './blocks.js';
import { STEPS, knotKey, GATE, PIT, INK, legOf, inPit, gateOpen } from './bigknot.js';

export class KnotRun {
  constructor(world, trials, set) {
    this.w = world; this.trials = trials; this.set = set; this.t = 0; this.events = []; this.log = []; this.counts = {};
    this.done = Object.fromEntries(STEPS.map(s => [s, false]));
    this.open = null; this.leg = 0;
    this.gate(false);
  }
  reset() { this.leg = 0; }
  // the Thorn Gate's hedge (live cells: never solid inside you)
  gate(open) {
    if (this.open === open) return;
    this.open = open;
    for (let x = GATE.x0; x <= GATE.x1; x++) for (let z = GATE.z0; z <= GATE.z1; z++) for (let y = 11; y < 11 + GATE.h; y++) this.set(x, y, z, open ? B.AIR : GATE.block);
  }
  // the saved keys (beaten): the gate, and every step done stays done
  keys(beaten = []) {
    const has = new Set(beaten);
    if (gateOpen(beaten) !== this.open) { this.gate(gateOpen(beaten)); if (this.open) this.events.push({ kind: 'gate' }); }
    for (const s of STEPS) this.setStep(s, has.has(knotKey(s)));
  }
  setStep(s, v) {
    const T = this.trials;
    if (v === this.done[s] && this.applied?.[s] === v) return;
    this.done[s] = v; (this.applied ??= {})[s] = v;
    if (s === 'sense') T?.sneaksense?.setSolid('knotsense', v);
    if (s === 'rewind') T?.liftrewind?.setOff('knotarch', v);
  }
  finish(step) {
    if (this.done[step]) return;
    this.setStep(step, true);
    this.events.push({ kind: 'done', step });
  }
  // world.pushAt's part over the pit (blocks a second; `y` is added to a flier's climb: player.js fly). null = nothing here
  wind(pos) {
    if (!inPit(Math.floor(pos.x), Math.floor(pos.z)) || pos.y < PIT.y0 || pos.y > 34) return null;
    return { x: 0, z: 0, y: INK.pull };
  }
  step(p, dt) {
    this.t += dt;
    const ev = this.events; this.events = [];
    const pos = p.pos, leg = legOf(pos);
    if (leg !== this.leg) { if (leg > 0 && this.leg === 0) ev.push({ kind: 'enter' }); this.leg = leg; }
    if (leg === 2 && !inPit(Math.floor(pos.x), Math.floor(pos.z))) this.finish('sense');
    if (leg === 3) this.finish('rewind');
    if (leg === 4) this.finish('up');
    // the ink: a fall into the pit (not caught by the bridge) puffs you back to the hidden stones' start
    if (inPit(Math.floor(pos.x), Math.floor(pos.z)) && pos.y < INK.catchY && !p.carry) {
      const [bx, by, bz, yaw] = INK.back;
      pos.set(bx, by, bz); p.vel.set(0, 0, 0); p.yaw = yaw; p.climbing = false; p.dash = 0;
      this.trials?.sneaksense?.help?.miss?.('knotsense');
      ev.push({ kind: 'puffed', id: 'knotink' });
    }
    for (const e of ev) this.counts[e.kind] = (this.counts[e.kind] ?? 0) + 1;
    this.log.push(...ev); if (this.log.length > 96) this.log.splice(0, this.log.length - 96);
    return ev;
  }
  info() { return { done: { ...this.done }, gate: this.open, leg: this.leg }; }
}
