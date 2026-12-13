// The Wizard's workbench at Inkpot Camp (owner 2026-12-11, plans/crafting.md): a wobblelive.js piece. A wooden bench with three paint
// pots, a little gold and a Capture Cube on it, under a cloth until the Wizard's lesson. The big button by it says "Look!" (before the
// lesson) or "Workshop!"; it calls game.workshop.bench(). Until the lesson, once you hold paint, the guide arrow leads to it.
// Models only (no block), nothing saved here.
import * as THREE from 'three';
import { CAMP } from './wobbleland.js';
import { B } from './blocks.js';

export const BENCH = { x: CAMP.x + 4.5, z: CAMP.z - 7, reach: 3.2, yaw: Math.PI }; // beside the Wizard (WIZARD_SPOT 119.5, 199.5), facing the Camp

const groundY = (world, x, z) => {
  for (let y = 30; y > 0; y--) { const b = world?.get?.(Math.floor(x), y, Math.floor(z)); if (b && b !== B.WATER) return y + 1; }
  return 11;
};

export class Workshop {
  constructor(scene) {
    this.s = scene; this.group = new THREE.Group(); this.group.name = 'workshop-bench'; scene.group.add(this.group);
    const mats = [];
    const box = (w, h, d, color, x, y, z, basic = false) => {
      const m = basic ? new THREE.MeshBasicMaterial({ color }) : new THREE.MeshLambertMaterial({ color }); mats.push(m);
      const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); this.group.add(o); return o;
    };
    box(2.4, 0.16, 1.1, 0xb07a44, 0, 0.92, 0);                                          // the table top
    for (const [x, z] of [[-1.05, -0.4], [1.05, -0.4], [-1.05, 0.4], [1.05, 0.4]]) box(0.14, 0.9, 0.14, 0x7a5030, x, 0.45, z);
    this.things = new THREE.Group(); this.group.add(this.things);
    const pot = (x, color) => { const p = box(0.32, 0.3, 0.32, 0xeeeeee, x, 1.15, -0.2); p.removeFromParent(); this.things.add(p); const t = box(0.26, 0.04, 0.26, color, x, 1.31, -0.2, true); t.removeFromParent(); this.things.add(t); };
    pot(-0.8, 0xe13c3c); pot(-0.35, 0xf0c828); pot(0.1, 0x3c6edc);
    const gold = box(0.3, 0.16, 0.24, 0xf0c040, 0.65, 1.08, -0.25, true); gold.removeFromParent(); this.things.add(gold);
    const top = box(0.28, 0.14, 0.28, 0xe33b3b, 0.7, 1.15, 0.25); top.removeFromParent(); this.things.add(top);
    const bot = box(0.28, 0.14, 0.28, 0xf2f2f2, 0.7, 1.08 - 0.07 + 0.0, 0.25); bot.position.y = 1.01; bot.removeFromParent(); this.things.add(bot);
    this.cloth = box(2.6, 0.7, 1.3, 0xe8e2d4, 0, 1.25, 0);                             // the cloth over it until the lesson
    this.mats = mats;
    this.placed = false; this.t = 0;
  }
  get game() { return this.s.game; }
  place() {
    if (this.placed) return;
    this.placed = true;
    this.group.position.set(BENCH.x, groundY(this.s.world, BENCH.x, BENCH.z), BENCH.z);
    this.group.rotation.y = BENCH.yaw;
  }
  update(dt, p) {
    this.place(); this.t += dt;
    const open = !!this.game.craft?.lesson;
    this.cloth.visible = !open; this.things.visible = open;
    if (!open) this.cloth.rotation.z = Math.sin(this.t * 1.3) * 0.02;
    this.group.visible = !p || Math.hypot(p.pos.x - BENCH.x, p.pos.z - BENCH.z) < 60;
  }
  near(p) {
    if (!p || Math.hypot(p.pos.x - BENCH.x, p.pos.z - BENCH.z) > BENCH.reach || !this.game.workshop) return null;
    return this.game.craft?.lesson ? 'Workshop!' : 'Look!';
  }
  use(p) { return !!this.near(p) && this.game.workshop.bench(); }
  // the guide: holding paint and no lesson yet = to the Wizard's bench (only in the Camp's side of the page, never inside a place)
  aim(p) {
    const c = this.game.craft;
    if (!c || c.lesson || !this.game.workshop?.hasPaint() || Math.hypot(p.x - BENCH.x, p.z - BENCH.z) > 90) return null;
    return { x: BENCH.x, z: BENCH.z, text: (a, m) => `🧪 The Wizard's workshop ${a} ${m}m` };
  }
  info() { return { bench: [BENCH.x, BENCH.z], cloth: this.cloth.visible }; }
  dispose() { this.group.traverse(o => o.geometry?.dispose?.()); for (const m of this.mats) m.dispose(); }
}
