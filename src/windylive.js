// Chapter 3, Windy Heights (windyheights.js, 2026-12-11): its live side, one piece of Wobbleland's live part (wobblelive.js PIECES), with
// its own tiny base like toytownlive.js so this file never imports wobblelive.js. The rules live in the shared runs (wayland.js Trials: the
// fan in zapsprint.js, the hidden steps in sneaksense.js, the tumbling bridge in zapsprint.js, the arrow in liftrewind.js, which their own
// pieces draw) and in windyrun.js (the ribbon, the falls, the pads, the steps). This draws what those don't: the ribbon of wind (streaks
// that snake with it; before the arrow is back, streaks blowing the wrong way), the windmill's sails in the glass house's round window (on
// the arrow's own clock, so what you see is what the arrow meets), the weathervane on the house's roof, the down pads; and says the words:
// the welcome, each step done (saved at once as `pw:wobble:windy:<step>`), a fall, the way down.
import * as THREE from 'three';
import { STEPS, windyKey, RIBBON, VANE, ISLES, WTOP, WINDY, sailBoxes, ribbonX, WINDY_KNOT_KEY } from './windyheights.js';
import { sound } from './sound.js';

const play = n => { try { sound.play(n); } catch { /* sound is optional */ } };
const FAR = 90; // (blocks from the isles' middle: drawn only within this)
const MID = { x: 264, z: 43 };
const STREAKS = 70;
export const WINDY_WORDS = {
  enter: '🌬️ Windy Heights! Way up over Toytown.',
  fall: 'Whoosh! The wind puts you back on the isle.',
  down: '🌀 Down to the Clock Square!',
  wrong: 'The wind blows the wrong way! Fix the weathervane.',
  ribbon: 'Ride the wind! Stay inside it.',
  done: {
    sense: '🔊 You found the hidden steps!',
    sprint: '💨 Across before the bridge tumbled!',
    lift: '🧭 The arrow is back! The wind turns round.',
    fly: '🌬️ You rode the wind to the Knot Isle!',
  },
};

class WindyPiece {
  constructor(scene) { this.s = scene; this.group = new THREE.Group(); scene.group.add(this.group); }
  get game() { return this.s.game; }
  get world() { return this.s.world; }
  dispose() { this.group.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); }
}

export class WindyLook extends WindyPiece {
  constructor(scene) {
    super(scene);
    this.run = this.world?.trials?.windy ?? null;
    if (!this.run) return;
    this.told = new Set(); this.clock = 0; this.inside = false;
    // the ribbon: white streaks (one instanced mesh)
    this.streaks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.06, 1.1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false }), STREAKS);
    this.seeds = Array.from({ length: STREAKS }, (_, i) => ({ u: (i * 0.618) % 1, a: (i * 2.399) % (Math.PI * 2), r: 0.25 + ((i * 0.37) % 1) * 0.95, v: 0.8 + ((i * 0.53) % 1) * 0.5 }));
    this.dummy = new THREE.Object3D();
    // the windmill: four white sails on a red hub in the round window
    const V = VANE, white = new THREE.MeshLambertMaterial({ color: 0xfaf6ee }), red = new THREE.MeshLambertMaterial({ color: 0xc83a2a });
    this.mill = new THREE.Group(); this.mill.position.set(V.hub.x, V.hub.y, V.hub.z);
    this.sails = new THREE.Group();
    for (let k = 0; k < V.sails; k++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(V.depth * 2, V.w, V.len), white);
      const arm = new THREE.Group(); arm.rotation.x = -k * 2 * Math.PI / V.sails; s.position.z = V.len / 2 + 0.15; arm.add(s); this.sails.add(arm);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 12), red); hub.rotation.z = Math.PI / 2;
    this.mill.add(this.sails, hub);
    // the weathervane on the house's roof: an arrow that points where the wind blows
    const H = V.house;
    this.vane = new THREE.Group(); this.vane.position.set((H.x0 + H.x1 + 1) / 2, H.y1 + 1, (H.z0 + H.z1 + 1) / 2);
    const gold = new THREE.MeshLambertMaterial({ color: 0xe0b030, emissive: 0x3a2a00 });
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.08), gold); pole.position.y = 0.7;
    this.arrow = new THREE.Group(); this.arrow.position.y = 1.4;
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.6), gold), tip = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.45, 4), gold);
    tip.rotation.x = Math.PI / 2; tip.position.z = 1.0;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.4, 0.4), gold); tail.position.z = -0.75;
    this.arrow.add(shaft, tip, tail); this.vane.add(pole, this.arrow);
    // the down pads: a blue swirl on each isle
    this.pads = [];
    const padMat = new THREE.MeshBasicMaterial({ color: 0x8fd8ff, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false });
    for (const I of Object.values(ISLES)) {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.48, 16, 1, 0, Math.PI * 1.6), padMat);
      m.rotation.x = -Math.PI / 2; m.position.set(I.pad[0] + 0.5, WTOP + 1.03, I.pad[1] + 0.5); this.pads.push(m);
    }
    this.group.add(this.streaks, this.mill, this.vane, ...this.pads);
  }
  playing() { return this.s.playing(); }
  say(id, text) { if (this.told.has(id)) return; this.told.add(id); this.game.ui?.toast?.(text); }
  saveStep(step) {
    const g = this.game, key = windyKey(step);
    if (!(g.beaten ??= []).includes(key)) g.beaten.push(key);
    g.ui?.toast?.(WINDY_WORDS.done[step]);
    g.save?.(true);
  }
  event(e) {
    const p = this.game.player;
    if (e.kind === 'puffed' && p) { play('boing'); this.s.puff?.({ x: p.pos.x, y: p.pos.y + 1, z: p.pos.z, colour: 0xffffff }); this.say('fall', WINDY_WORDS.fall); }
    else if (e.kind === 'down') { play('fizzlift'); this.game.ui?.toast?.(WINDY_WORDS.down); }
    else if (e.kind === 'ribbon') this.say('ribbon', WINDY_WORDS.ribbon);
    else if (e.kind === 'done') { play('win'); this.saveStep(e.step); }
  }
  update(dt, p) {
    if (!this.run) return;
    const beaten = this.game.beaten || [], sig = beaten.filter(k => k.startsWith('pw:wobble:windy:')).sort().join();
    if (this.sig !== sig) { this.sig = sig; this.run.keys(beaten); }
    for (const e of this.run.log.splice(0)) this.event(e);
    if (p) {
      const here = p.pos.y > WINDY.y0 + 3 && p.pos.x >= WINDY.x0 && p.pos.z <= WINDY.z1;
      if (here && !this.inside && !this.game.toldOnce?.has('windy:enter')) { this.game.toldOnce?.add('windy:enter'); this.game.ui?.toast?.(WINDY_WORDS.enter); }
      this.inside = here;
      if (here && !this.run.done.lift && p.pos.z > RIBBON.z0 - 3 && p.pos.x > 279) this.say('wrong', WINDY_WORDS.wrong);
    }
    if (this.playing()) this.clock += dt;
    const near = !p || Math.hypot(p.pos.x - MID.x, p.pos.z - MID.z) < FAR;
    this.group.visible = near;
    if (near) this.draw();
  }
  draw() {
    const R = this.run, d = this.dummy, t = R.clock, fixed = R.done.lift, len = RIBBON.z1 + 1 - RIBBON.z0;
    // the streaks: along the ribbon (south) once the arrow is back, else spread over the gap blowing north
    for (let i = 0; i < STREAKS; i++) {
      const s = this.seeds[i];
      if (fixed) {
        const u = (s.u + t * RIBBON.push * s.v / len) % 1, z = RIBBON.z0 + u * len;
        d.position.set(ribbonX(t, z) + Math.cos(s.a) * s.r * RIBBON.r, RIBBON.y + 0.6 + Math.sin(s.a) * s.r * RIBBON.ry * 0.8, z);
        d.rotation.set(0, Math.atan2(ribbonX(t, z + 0.5) - ribbonX(t, z - 0.5), 1), 0);
      } else {
        const u = 1 - ((s.u + t * -RIBBON.back * s.v / len) % 1), z = RIBBON.z0 + u * len;
        d.position.set(280 + ((s.a / (Math.PI * 2)) * 23), WTOP + 1 + s.r * 2.5, z);
        d.rotation.set(0, 0, 0);
      }
      d.updateMatrix(); this.streaks.setMatrixAt(i, d.matrix);
    }
    this.streaks.instanceMatrix.needsUpdate = true;
    // the sails on the arrow's clock (liftrewind.js stoneClock) while it is out; turning slowly once it is home
    const L = this.world.trials?.liftrewind, S = L?.stones.find(q => q.s.id === 'windvane');
    const ct = S && L && !fixed ? L.stoneClock(S) : this.clock;
    this.sails.rotation.x = -2 * Math.PI * (ct - VANE.phase) / VANE.period;
    this.sailCheck = sailBoxes(ct).length; // (the same clock as the bonk boxes)
    // the vane: north before, south after; it wobbles in the wind
    this.arrow.rotation.y = (fixed ? 0 : Math.PI) + Math.sin(this.clock * 3) * 0.08;
    for (const m of this.pads) m.rotation.z = -this.clock * 2.4;
  }
  info() { return this.run ? { windy: this.run.info(), windyShown: this.group.visible, knot: (this.game.beaten || []).includes(WINDY_KNOT_KEY) } : {}; }
}
export const WINDY_PIECES = [WindyLook];
export { STEPS };
