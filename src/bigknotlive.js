// Chapter 3, the Big Knot (bigknot.js, 2026-12-12): its live side, one piece of Wobbleland's live part (wobblelive.js PIECES), with its own
// tiny base like windylive.js so this file never imports wobblelive.js. The rules live in the shared runs (the hidden stones in
// sneaksense.js, the Thorn Gates in liftrewind.js, the fan in zapsprint.js, which their own pieces draw) and in bigknotrun.js (the gate,
// the ink, the steps). This draws the Thorn Gate's scribble while it is shut and the ink in the pit, says the words (the welcome, each step
// done, saved at once as `pw:wobble:knot:<step>`, a fall in the ink), and plays the ENDING once the Nest's knot (patch 37) is free.
import * as THREE from 'three';
import { STEPS, knotKey, GATE, PIT, KNOT_KNOT_KEY, SCRIBBLE_KEY, gateOpen } from './bigknot.js';
import { rescue } from './campfriends.js';
import { sound } from './sound.js';

const play = n => { try { sound.play(n); } catch { /* sound is optional */ } };
const FAR = 110, MID = { x: 262, z: 268 };
export const KNOT_WORDS = {
  enter: '🧶 The Big Knot! The Scribble\'s own tangle.',
  gate: '🧶 The Thorn Gate unravels! The Big Knot is open.',
  shut: '🧶 The Thorn Gate. Free the big knots of the castle, Toytown and Windy Heights first!',
  ink: 'Splosh! The ink spits you back out.',
  done: {
    sense: '🔊 Over the Ink Pit!',
    rewind: '⏪ Through the Thorn Gates!',
    up: '🧶 The Scribble\'s Nest!',
  },
};
// THE ENDING (Alper chose it 2026-12-12 on his card: "Fight, then the Wizard draws it"). To swap it:
// change `lines` / `friend` here (or give `kind` another value and play it in Ending.update). Played once, after the Nest's knot is won
// and its own words are said, while nothing else is going on; saved as the camp friend's key (bigknot.js SCRIBBLE_KEY).
export const ENDING = {
  kind: 'draw',
  delay: 4.5, gap: 3.2,
  lines: [
    '🧙 The Big Knot is undone! Look what was hiding inside it...',
    '🧙 The Scribble! It is a drawing I never finished. No wonder it was cross.',
    '🧙 Hold still, little one. A line here, a dot there... There!',
  ],
  friend: 'scribble',
  after: '🧙 Wobbleland is all drawn in. Thank you! The Scribble waits at Inkpot Camp.',
};

class KnotPiece {
  constructor(scene) { this.s = scene; this.group = new THREE.Group(); scene.group.add(this.group); }
  get game() { return this.s.game; }
  get world() { return this.s.world; }
  dispose() { this.group.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); }
}

export class KnotLook extends KnotPiece {
  constructor(scene) {
    super(scene);
    this.run = this.world?.trials?.knot ?? null;
    if (!this.run) return;
    this.told = new Set(); this.clock = 0; this.endT = null; this.endLine = 0;
    // the gate's scribble: a dark knot of pencil over the hedge while it is shut
    this.thorns = new THREE.Mesh(new THREE.TorusKnotGeometry(1.5, 0.12, 120, 6, 3, 5), new THREE.MeshLambertMaterial({ color: 0x2e2838 }));
    this.thorns.position.set(GATE.x0 - 0.15, 11 + GATE.h / 2, (GATE.z0 + GATE.z1 + 1) / 2); this.thorns.scale.set(0.5, 1.7, 1.6);
    // the ink: a dark wobbling sheet over the pit's floor
    const w = PIT.x1 + 1 - PIT.x0, d = PIT.z1 + 1 - PIT.z0;
    this.ink = new THREE.Mesh(new THREE.PlaneGeometry(w, d, 8, 16).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x1c1228 }));
    this.ink.position.set(PIT.x0 + w / 2, PIT.y0 + 0.05, PIT.z0 + d / 2);
    this.group.add(this.thorns, this.ink);
  }
  playing() { return this.s.playing(); }
  say(id, text) { if (this.told.has(id)) return; this.told.add(id); this.game.ui?.toast?.(text); }
  saveStep(step) {
    const g = this.game, key = knotKey(step);
    if (!(g.beaten ??= []).includes(key)) g.beaten.push(key);
    g.ui?.toast?.(KNOT_WORDS.done[step]);
    g.save?.(true);
  }
  event(e) {
    const p = this.game.player;
    if (e.kind === 'puffed' && p) { play('boing'); this.s.puff?.({ x: p.pos.x, y: p.pos.y + 1, z: p.pos.z, colour: 0x2a1a3c }); this.say('ink', KNOT_WORDS.ink); }
    else if (e.kind === 'gate') { play('win'); this.say('gate', KNOT_WORDS.gate); }
    else if (e.kind === 'enter') { if (!this.game.toldOnce?.has('knot:enter')) { this.game.toldOnce?.add('knot:enter'); this.game.ui?.toast?.(KNOT_WORDS.enter); } }
    else if (e.kind === 'done') { play('win'); this.saveStep(e.step); }
  }
  // the ending: once the Nest's knot is free and the Scribble not yet drawn in
  ending(dt) {
    const g = this.game, beaten = g.beaten || [];
    if (!beaten.includes(KNOT_KNOT_KEY) || beaten.includes(SCRIBBLE_KEY)) { this.endT = null; return; }
    if (g.scribble?.fighting || g.inBattle || g.ui?.asking) return; // (never in a fight or a question)
    if (this.endT == null) { this.endT = 0; this.endLine = 0; }
    if (this.playing()) this.endT += dt;
    const E = ENDING;
    while (this.endLine < E.lines.length && this.endT >= E.delay + this.endLine * E.gap) { g.ui?.toast?.(E.lines[this.endLine]); play('rainbow'); this.endLine++; }
    if (this.endT >= E.delay + E.lines.length * E.gap) {
      rescue(g, E.friend);
      g.ui?.toast?.(E.after);
      this.endT = null;
    }
  }
  update(dt, p) {
    if (!this.run) return;
    const beaten = this.game.beaten || [], sig = beaten.filter(k => k.startsWith('pw:wobble:knot:') || k === 'pw:wobble:patch27' || k === 'pw:wobble:patch32' || k === 'pw:wobble:patch35').sort().join();
    if (this.sig !== sig) { const first = this.sig == null; this.sig = sig; this.run.keys(beaten); if (first) this.run.events = this.run.events.filter(e => e.kind !== 'gate'); }
    for (const e of this.run.log.splice(0)) this.event(e);
    this.ending(dt);
    if (p && !this.run.open && Math.abs(p.pos.x - GATE.x0) < 6 && p.pos.z > GATE.z0 - 5 && p.pos.z < GATE.z1 + 6 && p.pos.y < 20) this.say('shut', KNOT_WORDS.shut);
    this.clock += dt;
    const near = !p || Math.hypot(p.pos.x - MID.x, p.pos.z - MID.z) < FAR;
    this.group.visible = near;
    if (!near) return;
    this.thorns.visible = !this.run.open;
    this.thorns.rotation.x = Math.sin(this.clock * 0.7) * 0.06;
    this.ink.position.y = PIT.y0 + 0.05 + Math.sin(this.clock * 1.3) * 0.04;
  }
  info() { return this.run ? { knot: this.run.info(), knotShown: this.group.visible, thorns: !!this.thorns?.visible, ending: this.endT, scribbleFree: (this.game.beaten || []).includes(SCRIBBLE_KEY), gateWants: gateOpen(this.game.beaten) } : {}; }
}
export const KNOT_PIECES = [KnotLook];
export { STEPS };
