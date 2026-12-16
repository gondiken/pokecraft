// Chapter 3, Clockwork Toytown (toytown.js, 2026-12-11): its live side, one piece of Wobbleland's live part (wobblelive.js PIECES), with its
// own tiny base like hillslive.js so this file never imports wobblelive.js. The rules live in the shared runs (wayland.js Trials: the
// marchers in sneaksense.js, the tram's charge in zapsprint.js, the gates and the cog in liftrewind.js, the goat in charm.js, which their
// own pieces draw) and in toytownrun.js (the tram, the steps). This draws what those don't: the Tin Tram, the brass pendulum swinging
// across the cog's window, the big clock's hands (still until the Big Knot in the square is free, then they turn), and says the words:
// the welcome, each step done (saved at once as `pw:wobble:toytown:<step>`), a stalled tram, a crush or a too-late in the tunnel.
import * as THREE from 'three';
import { TRAM, COG, CLOCK, STEPS, toyKey, inToytown, pendulumBox, TOY_KNOT_KEY } from './toytown.js';
import { sound } from './sound.js';

const play = n => { try { sound.play(n); } catch { /* sound is optional */ } };
const FAR = 80; // (blocks from the town's middle: drawn only within this)
const MID = { x: 264, z: 43 };
export const TOY_WORDS = {
  enter: '🧸 Clockwork Toytown! Every step needs another of your creatures.',
  stall: 'The tram ran out of zap! Zap the poles as you go by.',
  roof: 'Whoa, the frozen roofs are too slippy! Toytown\'s way in is its gate.', // (owner 2026-12-16: the town is shut from above)
  crush: 'Bonk! A gate fell on you. Wait until its hand is low.',
  late: 'Too late to turn that gate back! Rewind it as soon as it falls.',
  done: {
    sneak: '🤫 You crept past the tin soldiers!',
    zap: '⚡ The Tin Tram made it to the Depot!',
    rewind: '⏪ Through the Toppling Tunnel!',
    lift: '⚙️ The cog clicks in! The gatehouse door opens.',
    charm: '🐐 The goat steps aside. The Clock Square is open!',
  },
};

class ToyPiece {
  constructor(scene) { this.s = scene; this.group = new THREE.Group(); scene.group.add(this.group); }
  get game() { return this.s.game; }
  get world() { return this.s.world; }
  dispose() { this.group.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); }
}

export class ToytownLook extends ToyPiece {
  constructor(scene) {
    super(scene);
    this.run = this.world?.trials?.toytown ?? null;
    if (!this.run) return;
    this.told = new Set(); this.clock = 0; this.inside = false;
    // the Tin Tram: a red toy carriage on yellow wheels with a blue roof and a copper pole on top
    const tram = this.tram = new THREE.Group();
    const lam = c => new THREE.MeshLambertMaterial({ color: c });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.5, TRAM.len - 0.2), lam(0xd8342c)); body.position.y = 0.45;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.12, TRAM.len - 0.1), lam(0xf2c418)); rail.position.y = 0.76;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, TRAM.len - 0.6), lam(0x3a7ad8)); roof.position.y = 2.55;
    tram.add(body, rail, roof);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.8, 0.1), lam(0xf2c418)); post.position.set(sx * 0.8, 1.6, sz * (TRAM.len / 2 - 0.4)); tram.add(post);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.12, 12), lam(0xf2c418)); wheel.rotation.z = Math.PI / 2; wheel.position.set(sx * 0.98, 0.26, sz * (TRAM.len / 2 - 0.55)); tram.add(wheel);
    }
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6), lam(0xd07a3a)); pole.position.set(0, 3.05, 0); pole.rotation.x = 0.4; tram.add(pole);
    this.group.add(tram);
    // the pendulum: a brass rod from its pivot and the weight (as wide as its box: what the cog must not touch)
    const P = COG.pendulum, brass = new THREE.MeshLambertMaterial({ color: 0xd4a830, emissive: 0x3a2a00 });
    this.rod = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1, 0.08), brass);
    this.bob = new THREE.Mesh(new THREE.BoxGeometry(P.x1 - P.x0, P.y1 - P.y0, P.half * 2), brass);
    const face = new THREE.Mesh(new THREE.CylinderGeometry(P.half * 0.8, P.half * 0.8, P.x1 - P.x0 + 0.04, 16), new THREE.MeshLambertMaterial({ color: 0xfff2c0 })); face.rotation.z = Math.PI / 2; this.bob.add(face);
    this.group.add(this.rod, this.bob);
    // the big clock's hands on its white face (it faces west over the square)
    const F = CLOCK.face, ink = new THREE.MeshBasicMaterial({ color: 0x2a2018 });
    this.hands = new THREE.Group(); this.hands.position.set(F.x - 0.06, F.y + 0.5, F.z + 0.5);
    this.hour = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 0.28), ink); this.min = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.3, 0.18), ink);
    this.hourPivot = new THREE.Group(); this.minPivot = new THREE.Group();
    this.hour.position.y = 0.6; this.min.position.y = 0.95; this.hourPivot.add(this.hour); this.minPivot.add(this.min);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 12), ink); hub.rotation.z = Math.PI / 2;
    this.hands.add(this.hourPivot, this.minPivot, hub);
    this.hourPivot.rotation.x = -Math.PI * 2 * 11.7 / 12; this.minPivot.rotation.x = -Math.PI * 2 * 0.85; // (stopped at ten to twelve)
    this.group.add(this.hands);
  }
  playing() { return this.s.playing(); }
  say(id, text) { if (this.told.has(id)) return; this.told.add(id); this.game.ui?.toast?.(text); }
  saveStep(step) {
    const g = this.game, key = toyKey(step);
    if (!(g.beaten ??= []).includes(key)) g.beaten.push(key);
    g.ui?.toast?.(TOY_WORDS.done[step]);
    g.save?.(true);
  }
  event(e) {
    const p = this.game.player;
    if (e.kind === 'board') play('fizzlift');
    else if (e.kind === 'stall') { play('miss'); this.say('stall', TOY_WORDS.stall); }
    else if (e.kind === 'puffed' && p) { play('boing'); this.s.puff?.({ x: p.pos.x, y: p.pos.y + 1, z: p.pos.z, colour: 0xffffff }); }
    else if (e.kind === 'roof') this.say('roof', TOY_WORDS.roof);
    else if (e.kind === 'arrive') play('doorchime');
    else if (e.kind === 'done') { play('win'); this.saveStep(e.step); }
  }
  update(dt, p) {
    if (!this.run) return;
    const beaten = this.game.beaten || [], sig = beaten.filter(k => k.startsWith('pw:wobble:toytown:')).sort().join();
    if (this.sig !== sig) { this.sig = sig; this.run.keys(beaten); }
    for (const e of this.run.log.splice(0)) this.event(e);
    if (p) {
      const here = inToytown(p.pos.x, p.pos.z);
      if (here && !this.inside && !this.game.toldOnce?.has('toytown:enter')) { this.game.toldOnce?.add('toytown:enter'); this.game.ui?.toast?.(TOY_WORDS.enter); }
      this.inside = here;
      // the tunnel's words: the shared runs' puffs here (liftrewind.js 'puffed' with why), read from its counts
      const G = this.world.trials?.liftrewind?.groups.find(q => q.g.id === 'toyarch');
      if (G && G.puffs !== this.puffs) { this.puffs = G.puffs; if (G.why) this.say('arch-' + G.why, TOY_WORDS[G.why]); }
    }
    if (this.playing()) this.clock += dt;
    const near = !p || Math.hypot(p.pos.x - MID.x, p.pos.z - MID.z) < FAR;
    this.group.visible = near;
    if (near) this.draw();
  }
  draw() {
    const R = this.run;
    this.tram.position.set(TRAM.x0 + 1, 11, R.u);
    this.tram.rotation.z = R.state === 'stall' ? Math.sin(this.clock * 30) * 0.03 : 0;
    // the pendulum on the cog's clock (liftrewind.js stoneClock), so what you see is what the cog meets
    const L = this.world.trials?.liftrewind, S = L?.stones.find(q => q.s.id === 'toycog'), P = COG.pendulum;
    const fixed = this.run.done.lift, b = pendulumBox(S && L && !fixed ? L.stoneClock(S) : P.phase + P.period / 4);
    const cx = (P.x0 + P.x1) / 2, cz = (b.z0 + b.z1) / 2, top = P.pivot, len = top - P.y1;
    this.bob.position.set(cx, (P.y0 + P.y1) / 2, cz);
    this.rod.position.set(cx, (top + P.y1) / 2, (cz + P.z) / 2);
    this.rod.scale.y = Math.hypot(len, cz - P.z); this.rod.rotation.x = Math.atan2(cz - P.z, len);
    // the clock: still until the Big Knot in the square is free
    if ((this.game.beaten || []).includes(TOY_KNOT_KEY) && this.playing()) { this.minPivot.rotation.x -= 0.02; this.hourPivot.rotation.x -= 0.02 / 12; }
  }
  info() { return this.run ? { toytown: this.run.info(), toytownShown: this.group.visible } : {}; }
}
export const TOY_PIECES = [ToytownLook];
export { STEPS };
