// Chapter 3 (plans/chapter3-world.md section 6, "Slippy Lake"): what the ground you stand on does to moving, one object per kind of
// ground. Pure (Node-runnable). A world says which rule holds where with `world.groundAt(pos)` (like world.flowAt: undefined
// in every world but Wobbleland, so everywhere else nothing changes); the player's physics (player.js walkStep) and the scribble fight
// (scribblefight.js, through groundOf) both ask it and both move by the rule's `move`. Its only import is abilities.js (pure too).
//   A new ground (Glowcap Caves's dark, Bumpy Hills' high ground) = one more subclass + one line in GROUND; the rest asks the same questions.
//   grips(type):  does a creature of this type keep its grip here (no type = a person on foot)
//   move(v, tx, tz, dt, grip): the walking velocity v eases toward the wanted (tx, tz) for one step of dt
//   carry:        what is left of a rush / dodge's speed when it ends (a slider skids on)
//   overshoot:    how far a slipping monster's charge goes past its aim (its red line is drawn that much longer)
//   sight(type):  how far a creature of this type lights the dark round itself (Infinity = no dark: you see everything)
//   climb(type):  the highest step a creature of this type gets up in a fight here (null = the fight's own FIGHT.climb)
//   drift(dx, dz, t, type): what the ground itself pushes a fighter by (blocks a second) at (dx, dz) from the ring's middle at the fight's
//                 clock t (null = nothing); scribblefight.js moves every fighter by it, scribble.js draws it as arrows in the ring
import { TYPE_ABILITIES } from './abilities.js';

export class GroundRule {
  constructor(o = {}) { this.id = 'plain'; Object.assign(this, o); }
  grips() { return true; }
  move(v, tx, tz) { v.x = tx; v.z = tz; }
  carry() { return 0; }
  overshoot() { return 0; }
  sight() { return Infinity; }
  climb() { return null; }
  drift() { return null; }
  // how far something moving at speed `s` goes before it stops if it lets go now (the bots and the skid marks read it)
  stopDist() { return 0; }
}

// Ice (Slippy Lake): you, your creature and the monsters slide; the speed eases toward what the stick wants (1 - e^-k dt per step: the
// same at every step length). Letting go (slowing down) eases at `k`, so from a walk (4.3 a second) you glide 4.3 / k = 4 blocks;
// getting going and turning (the stick wants at least the speed you have) eases at `go`, slower: on ice it is hard to start and to turn,
// so a creature that slips gets out of a red warning late (measured: with `go` = `k` the grip made no difference to any bot). Ice
// creatures (and Ice monsters) keep their grip: they start, turn and stop at once (no skid marks).
export class Ice extends GroundRule {
  constructor(o = {}) { super({ id: 'ice', k: 1.1, go: 0.7, rush: 4, dodge: 3, past: 2, ...o }); } // (owner 2026-11-11 evening: "more slippery, more fun": was k 2.15, go 1.0)
  grips(type) { return type === 'ice'; }
  move(v, tx, tz, dt, grip = false) {
    if (grip) { v.x = tx; v.z = tz; return; }
    const a = 1 - Math.exp(-(Math.hypot(tx, tz) >= Math.hypot(v.x, v.z) - 1e-9 ? this.go : this.k) * dt);
    v.x += (tx - v.x) * a; v.z += (tz - v.z) * a;
  }
  carry(kind, type) { return this.grips(type) ? 0 : kind === 'dodge' ? this.dodge : this.rush; }
  overshoot(type) { return this.grips(type) ? 0 : this.past; }
  stopDist(s, type) { return this.grips(type) ? 0 : s / this.k; }
}


// The dark (Glowcap Caves): inside the cave you see only inside your creature's light. Walking and fighting are as on plain ground
// (everyone keeps their grip); only what you SEE changes: a monster outside your light shows only its eyes, and its red warning shows
// only for its last `late` seconds (you see the attack coming, but late). Glowing types (`bright`: Fire, Light, Electric, Cosmic) light
// a circle `far` round them (twice `near`): you see the warnings in time. A glowing MONSTER is always seen (it lights itself), and so is
// one you just hit (`hitLit` s) or one in a big blast's flash (`flash` s over the blast's ring). (plans/chapter3-world.md "Glowcap Caves")
// Step C (plans/chapter3-abilities-build.md): the glowing types are the types with the Glow ability (abilities.js), no list of their own:
// Fire, Electric, Rainbow, Cosmic, Light, Atlantis (Rainbow and Atlantis joined; before: Fire, Light, Electric, Cosmic).
export const BRIGHT = Object.keys(TYPE_ABILITIES).filter(t => TYPE_ABILITIES[t].includes('glow'));
// Owner 2026-11-12 ("more types with a cave advantage, like ghost and ninja"): creatures of the dark do not glow, they SENSE: every red
// warning shows in full even out in the dark (the monster itself is still only two eyes). A different gift from the glowing types'.
export const KEEN = ['ghost', 'ninja'];
export class Dark extends GroundRule {
  constructor(o = {}) { super({ id: 'dark', near: 5, far: 10, late: 0.6, hitLit: 0.8, flash: 1.4, ...o }); }
  glows(type) { return BRIGHT.includes(type); }
  sight(type) { return this.glows(type) ? this.far : this.near; }
  senses(type) { return KEEN.includes(type); }
}

// High ground (Bumpy Hills / Scribble Castle; plans/chapter3-world.md section 6, the gap list of plans/chapter3-main.md section 7): the
// fight's rings there have rocks two blocks high. A step of two is a wall for everyone (FIGHT.climb), and a stomp reaches only its own
// height, so up on a rock a stomp from below misses. **Sky** and **Drake** creatures flap up a two-block step (`high`), so they (and Sky /
// Drake monsters) get up there; nobody else does. Moving is plain (everyone keeps their grip).
export const FLAP = ['sky', 'drake'];
export class High extends GroundRule {
  constructor(o = {}) { super({ id: 'high', high: 2.05, ...o }); }
  flaps(type) { return FLAP.includes(type); }
  climb(type) { return this.flaps(type) ? this.high : null; }
}

// 2026-12-13 (Alper: "add these to overnight builds"; plans/chapter3-main.md section 3: the journeys' fight twists): grounds that MOVE
// you. Who `grips` stands firm; everyone else (you and the monsters alike) is carried along, so a monster's aim and your dodge both drift.
// GUESS: every number and who grips.
// Clockwork Toytown: the Clock Square's floor turns slowly round the ring's middle, like a clock's hand. Metal creatures stand firm (magnet feet).
export class Turning extends GroundRule {
  constructor(o = {}) { super({ id: 'turning', w: 0.1, word: '🕰️ The clock floor turns you round! Metal creatures stand firm.', ...o }); }
  grips(type) { return type === 'metal'; }
  drift(dx, dz, t, type) { return this.grips(type) ? null : { x: -this.w * dz, z: this.w * dx }; }
  shows(dx, dz) { return { x: -this.w * dz, z: this.w * dx, on: 1 }; }
}
// Windy Heights: gusts blow across the ring for `blow` s, a calm between, each from another side. Heavy creatures (Rock, Metal, Ground)
// stand firm. The arrows show a gust coming `warn` s before it blows.
export const HEAVY = ['rock', 'metal', 'ground'];
export class Gusts extends GroundRule {
  constructor(o = {}) { super({ id: 'gusts', foes: false, blow: 2.6, calm: 1.8, s: 2.6, warn: 0.8, word: '🌬️ Gusts! Watch the arrows. Rock, Metal and Ground creatures stand firm.', ...o }); }
  grips(type) { return HEAVY.includes(type); }
  gustAt(t) {
    const slot = this.blow + this.calm, k = Math.floor(t / slot), r = t - k * slot, a = k * 2.3;
    if (r < this.blow) return { x: Math.cos(a), z: Math.sin(a), on: 1 };
    const b = (k + 1) * 2.3;
    return r > slot - this.warn ? { x: Math.cos(b), z: Math.sin(b), on: 0.35 } : null;
  }
  drift(dx, dz, t, type) { const g = this.gustAt(t); return g && g.on === 1 && !this.grips(type) ? { x: g.x * this.s, z: g.z * this.s } : null; }
  shows(dx, dz, t) { const g = this.gustAt(t); return g && { x: g.x * this.s, z: g.z * this.s, on: g.on }; }
}
// The Big Knot: sticky ink pulls everyone slowly into the ring's middle, where the knot is. Water and Slime creatures slip out of it.
export class InkPull extends GroundRule {
  constructor(o = {}) { super({ id: 'inkpull', s: 0.7, word: '🖋️ The ink pulls you in! Water and Slime creatures slip out of it.', ...o }); }
  grips(type) { return type === 'water' || type === 'slime'; }
  drift(dx, dz, t, type) { const d = Math.hypot(dx, dz); if (this.grips(type) || d < 0.5) return null; const k = this.s * Math.min(1, d / 3) / d; return { x: -dx * k, z: -dz * k }; }
  shows(dx, dz) { const d = Math.hypot(dx, dz) || 1, k = this.s * Math.min(1, d / 3) / d; return { x: -dx * k, z: -dz * k, on: 1 }; }
}

export const GROUND = { ice: new Ice(), dark: new Dark(), high: new High(), turning: new Turning(), gusts: new Gusts(), inkpull: new InkPull() };
