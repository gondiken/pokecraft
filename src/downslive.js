// Chapter 3, the Ink Dam in Doodle Downs (doodledowns.js, 2026-12-13): its live side, one piece of Wobbleland's live part (wobblelive.js
// PIECES), with its own tiny base like hillslive.js so this file never imports wobblelive.js. The rules are downsrun.js DownsRun (made and
// stepped here, its blocks through LiveCells, its clocks standing still while the game is paused or in a fight); this draws what a child
// must SEE:
//   the Ink Pond     the ink as a dark sheet over the pond, the ink wave as a dark crest rolling toward you, a lantern in each dry nook
//   the Blot Stream  the blots: fat ink drops sliding down the channel, a lantern in each bay
//   Thorn Canyon     the bramble plugs (over their hidden cells), a red ribbon on each that streams the way the wind blows, leaves blowing
//                    down the lanes, a weathercock on the Dam Top, the fire while a plug burns
//   the Roller Crack the ink rollers rolling down at you, a lantern in each nook
// A step got through saves `pw:wobble:downs:<step>` at once (game.beaten + save), the Wizard says a line.
import * as THREE from 'three';
import { LiveCells } from './livecells.js';
import { DownsRun } from './downsrun.js';
import { DOWNS_BASE, DAM, POND, STREAM, CANYON, PRESS, WIND_VEC, STEPS, downsKey, inDam, plugCells } from './doodledowns.js';
import { sound } from './sound.js';

const play = n => { try { sound.play(n); } catch { /* sound is optional */ } };
const FAR = 40; // (blocks outside the dam's box: drawn only within this)
export const DOWNS_WORDS = {
  enter: '🖋️ The Ink Dam! The Scribble is pouring ink over Doodle Downs. Each of your creatures helps on the way.',
  wave: 'Splash! The ink wave washed you back. Wait in a dry nook while it rolls by.',
  sank: 'Blub! Ink is not water. Freeze it first!',
  blot: 'Splat! A blot hit you. Wait in a bay until one has gone by.',
  backfire: 'Whoosh! The fire blew back at you. Burn when the ribbons blow at the brambles.',
  rolled: 'Squish! Duck into a nook when a roller comes.',
  heavy: { ink: 'Ink! Only an icy creature can freeze it.', plug: 'Brambles! Only a fiery creature can burn them.' },
  done: {
    freeze: '❄️ The Ink Pond is frozen for good!',
    swim: '🌊 Up the Blot Stream! The ink stops running.',
    burn: '🔥 Thorn Canyon is clear!',
    squeeze: '🫠 Through the Roller Crack! The rollers stop.',
  },
};
const COL = { ink: 0x1c1e3a, crest: 0x2c2f5a, lantern: 0xffd27a, bramble: 0x3c5a2a, thorn: 0x6a4a2a, ribbon: 0xe8402a, leaf: 0x7cbf4a, flame: 0xff8a2a, gold: 0xe0b030 };

class DownsPiece {
  constructor(scene) { this.s = scene; this.group = new THREE.Group(); scene.group.add(this.group); }
  get game() { return this.s.game; }
  get world() { return this.s.world; }
  dispose() { this.group.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); }
}

export class DownsLook extends DownsPiece {
  constructor(scene) {
    super(scene);
    const w = this.world;
    if (!w?.downs || !w.setLive) return;
    this.cells = new LiveCells(w, () => this.game.player);
    this.run = new DownsRun(w, (x, y, z, id) => this.cells.want(x, y, z, id));
    this.run.keys(this.game.beaten);
    this.told = new Set(); this.clock = 0; this.inside = false;
    const box = new THREE.BoxGeometry(1, 1, 1), d = new THREE.Object3D();
    this.put = (m, i, x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => { d.position.set(x, y, z); d.rotation.set(rx, ry, rz); d.scale.set(sx, sy, sz); d.updateMatrix(); m.setMatrixAt(i, d.matrix); };
    const nPond = POND.x1 - POND.x0 + 1;
    // the ink: one dark slab a pond column (hidden where it is frozen), the wave's crest
    this.ink = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ color: COL.ink, emissive: 0x0a0a18 }), nPond);
    this.crest = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, POND.z1 - POND.z0 + 1, 10), new THREE.MeshLambertMaterial({ color: COL.crest, emissive: 0x101028 }));
    this.crest.rotation.x = Math.PI / 2;
    // the blots: fat ink drops
    this.blots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshLambertMaterial({ color: COL.ink, emissive: 0x0a0a18 }), 8);
    // the safe places' lanterns: the pond's nooks, the stream's bays, the crack's nooks
    const spots = [
      ...POND.niches.map(n => [(n.x0 + n.x1 + 1) / 2, POND.y + 2.6, POND.z1 + POND.deep + 0.6]),
      ...STREAM.bays.map(b => [b.x1 + 1.4, STREAM.y + 2.6, (b.z0 + b.z1 + 1) / 2]),
      ...PRESS.nooks.map(n => [PRESS.x + 2.6, DOWNS_BASE + 1.7, (n.z0 + n.z1 + 1) / 2]),
    ];
    this.lanterns = new THREE.InstancedMesh(box, new THREE.MeshBasicMaterial({ color: COL.lantern }), spots.length);
    spots.forEach(([x, y, z], i) => this.put(this.lanterns, i, x, y, z, 0.22, 0.3, 0.22));
    // the brambles: a tangle of dark green boxes over each plug cell, thorns sticking out
    const plugCellsAll = CANYON.plugs.flatMap(q => plugCells(q).map(c => [q.id, ...c]));
    this.bramble = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.62, 0), new THREE.MeshLambertMaterial({ color: COL.bramble, flatShading: true }), plugCellsAll.length);
    this.thorns = new THREE.InstancedMesh(new THREE.ConeGeometry(0.06, 0.35, 4), new THREE.MeshLambertMaterial({ color: COL.thorn }), plugCellsAll.length * 3);
    this.plugCells = plugCellsAll;
    // the ribbons (one on each plug's top middle) and the leaves blowing down the lanes
    this.ribbons = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.18, 1), new THREE.MeshBasicMaterial({ color: COL.ribbon }), CANYON.plugs.length);
    this.leaves = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.04, 0.14), new THREE.MeshLambertMaterial({ color: COL.leaf, side: THREE.DoubleSide }), 36);
    this.flame = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.8, 8), new THREE.MeshBasicMaterial({ color: COL.flame, transparent: true, opacity: 0.85 }));
    // the weathercock on the Dam Top, by the canyon's mouth
    const gold = new THREE.MeshLambertMaterial({ color: COL.gold, emissive: 0x3a2a00 });
    this.cock = new THREE.Group(); this.cock.position.set(CANYON.start[0] + 1.6, CANYON.start[1], CANYON.start[2] - 1.6);
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.4, 0.1), gold); pole.position.y = 1.2;
    this.vane = new THREE.Group(); this.vane.position.y = 2.4;
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.6), gold), tip = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.45, 4), gold), tail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.45, 0.45), gold);
    tip.rotation.x = Math.PI / 2; tip.position.z = 1.0; tail.position.z = -0.75;
    this.vane.add(shaft, tip, tail); this.cock.add(pole, this.vane);
    // the rollers: ink drums lying across the crack
    this.rollers = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.45, 0.45, 0.94, 14), new THREE.MeshLambertMaterial({ color: COL.ink, emissive: 0x0a0a18 }), 8);
    for (const m of [this.ink, this.blots, this.lanterns, this.bramble, this.thorns, this.ribbons, this.leaves, this.rollers]) { m.frustumCulled = false; this.group.add(m); }
    this.group.add(this.crest, this.flame, this.cock);
    this.group.visible = false;
  }
  playing() { return this.s.playing(); }
  abilities(p) { return p?.be?.abilities ?? []; }
  // the big button: Freeze! at the ink, Burn! at a plug (only for a creature that can: the others are told why when they press)
  offer(p) { const a = this.run && p === this.game.player && this.run.aimed(p, this.abilities(p)); return a?.ok ? { word: a.word, t: a.t ?? 0, off: a.off ?? 0 } : null; }
  near(p) { return this.offer(p)?.word ?? null; }
  use(p) { if (!this.run) return false; const a = this.run.aimed(p, this.abilities(p)); if (!a) return false; this.run.use(p, this.abilities(p)); return true; }
  hit() { const p = this.game.player; if (!this.run || !p) return false; const a = this.run.aimed(p, this.abilities(p)); if (!a || a.ok) return false; this.run.use(p, this.abilities(p)); return true; }
  pressWhy(p) { return this.hit(); }
  say(id, text) { if (this.told.has(id)) return; this.told.add(id); this.game.ui?.toast?.(text); }
  saveStep(step) {
    const g = this.game, key = downsKey(step);
    if (!(g.beaten ??= []).includes(key)) g.beaten.push(key);
    g.ui?.toast?.(DOWNS_WORDS.done[step]);
    g.save?.(true);
  }
  event(e) {
    const p = this.game.player;
    if (e.kind === 'frozen') play('fx:ice');
    else if (e.kind === 'wave') { play('pumpkinsplat'); this.say('wave', DOWNS_WORDS.wave); }
    else if (e.kind === 'sank') { play('pumpkinsplat'); this.say('sank', DOWNS_WORDS.sank); }
    else if (e.kind === 'blot') { play('pumpkinsplat'); this.say('blot', DOWNS_WORDS.blot); }
    else if (e.kind === 'burning') play('fx:fire');
    else if (e.kind === 'burnt') { const c = plugCells(CANYON.plugs[e.plug])[4]; this.s.puff({ x: c[0] + 0.5, y: c[1] + 0.5, z: c[2] + 0.5, colour: COL.flame }); }
    else if (e.kind === 'backfire') { play('pumpkinsplat'); this.say('backfire', DOWNS_WORDS.backfire); }
    else if (e.kind === 'rolled') { play('pumpkinsplat'); this.say('rolled', DOWNS_WORDS.rolled); }
    else if (e.kind === 'heavy') this.say('heavy-' + e.what, DOWNS_WORDS.heavy[e.what]);
    else if (e.kind === 'puffed' && p) { play('boing'); this.s.puff({ x: p.pos.x, y: p.pos.y + 1, z: p.pos.z, colour: 0xffffff }); }
    else if (e.kind === 'done') { play('win'); this.saveStep(e.step); }
  }
  update(dt, p) {
    if (!this.run) return;
    this.cells.flush();
    const sig = (this.game.beaten || []).filter(k => k.startsWith('pw:wobble:downs:')).sort().join();
    if (this.sig !== sig) { this.sig = sig; this.run.keys(this.game.beaten); }
    if (!p) return;
    const here = inDam(p.pos.x, p.pos.z);
    if (here && !this.inside && !this.game.toldOnce?.has('downs:enter')) { this.game.toldOnce?.add('downs:enter'); this.game.ui?.toast?.(DOWNS_WORDS.enter); }
    this.inside = here;
    if (this.playing()) { this.clock += dt; for (const e of this.run.step(p, dt)) this.event(e); }
    const near = Math.max(DAM.x0 - p.pos.x, p.pos.x - DAM.x1, DAM.z0 - p.pos.z, p.pos.z - DAM.z1) < FAR;
    this.group.visible = near;
    if (near) this.draw();
  }
  draw() {
    const R = this.run, T = this.clock, put = this.put;
    // the pond: ink over every column not frozen, the wave's crest
    let ii = 0;
    if (!R.done.freeze) for (let x = POND.x0; x <= POND.x1; x++) if (!R.ice.has(x)) put(this.ink, ii++, x + 0.5, POND.y + 0.9, (POND.z0 + POND.z1 + 1) / 2, 1, 0.12 + Math.sin(T * 3 + x) * 0.03, POND.z1 - POND.z0 + 1);
    this.ink.count = ii;
    const wx = R.waveNow();
    this.crest.visible = wx != null;
    if (wx != null) this.crest.position.set(wx, POND.y + 1.1, (POND.z0 + POND.z1 + 1) / 2);
    // the blots
    let bi = 0;
    for (const z of R.blotsNow()) if (z > STREAM.z0 - 1 && z < STREAM.z1 + 1 && bi < 8) put(this.blots, bi++, (STREAM.x0 + STREAM.x1 + 1) / 2, STREAM.y + 0.9, z, 2, 1, STREAM.len, 0, 0, Math.sin(T * 6 + z) * 0.1);
    this.blots.count = bi;
    // the brambles, their thorns and ribbons; the leaves blow down the lanes the way the wind blows; the weathercock
    const wind = R.windNow(), v = wind.dir ? WIND_VEC[wind.dir] : null;
    let pi = 0, ti = 0;
    for (const [id, x, y, z] of this.plugCells) {
      if (!R.plugs.has(id)) continue;
      put(this.bramble, pi++, x + 0.5, y + 0.5, z + 0.5, 1, 1, 1, x * 1.3 + z, y * 0.7);
      for (let k = 0; k < 3; k++) put(this.thorns, ti++, x + 0.5 + Math.sin(k * 2.1 + x) * 0.5, y + 0.5 + Math.cos(k * 1.7 + z) * 0.4, z + 0.5 + Math.cos(k * 2.9 + y) * 0.5, 1, 1, 1, k, k * 1.1 + x, k * 0.7);
    }
    this.bramble.count = pi; this.thorns.count = ti;
    let ri = 0;
    for (const q of CANYON.plugs) {
      if (!R.plugs.has(q.id)) continue;
      const c = plugCells(q)[7], yaw = v ? Math.atan2(v[0], v[1]) : 0, flap = v ? 1 : 0.35;
      put(this.ribbons, ri++, c[0] + 0.5 + (v ? v[0] * 0.5 : 0), c[1] + 1.05 - (v ? 0 : 0.3), c[2] + 0.5 + (v ? v[1] * 0.5 : 0), 1, 1, flap, yaw + (v ? Math.sin(T * 14) * 0.15 : 0), v ? 0 : 1.2);
    }
    this.ribbons.count = ri;
    let li = 0;
    if (v && !R.done.burn) for (let j = 0; j < 36; j++) {
      const u = (T * 0.9 + j / 36) % 1, lane = j % 2 ? CANYON.lane1 : CANYON.lane2;
      const along = v[0] ? lane.x0 + (v[0] > 0 ? u : 1 - u) * (lane.x1 - lane.x0 + 1) : lane.z0 + (v[1] > 0 ? u : 1 - u) * (lane.z1 - lane.z0 + 1);
      const across = (j * 0.37) % 1 * 2.6 + 0.2, y = POND.y + 1.4 + ((j * 0.61) % 1) * 1.6;
      if (v[0]) put(this.leaves, li++, along, y, lane.z0 + across, 1, 1, 1, T * 5 + j, j); else put(this.leaves, li++, lane.x0 + across, y, along, 1, 1, 1, T * 5 + j, j);
    }
    this.leaves.count = li;
    this.vane.rotation.y = v ? Math.atan2(v[0], v[1]) : this.vane.rotation.y + 0.02;
    // the fire while a plug burns
    this.flame.visible = !!R.burning;
    if (R.burning) { const c = plugCells(CANYON.plugs[R.burning.plug])[4]; this.flame.position.set(c[0] + 0.5, c[1] + 0.3 + Math.sin(T * 20) * 0.08, c[2] + 0.5); this.flame.scale.set(1, 0.8 + Math.sin(T * 13) * 0.2, 1); }
    // the rollers
    let oi = 0;
    for (const z of R.rollersNow()) if (z > PRESS.z0 - 1 && z < PRESS.z1 + 1 && oi < 8) put(this.rollers, oi++, PRESS.x + 0.5, DOWNS_BASE + 1.46, z, 1, 1, 1, 0, z * 2.2, Math.PI / 2);
    this.rollers.count = oi;
    this.lanterns.visible = !(R.done.freeze && R.done.swim && R.done.squeeze);
    for (const m of [this.ink, this.blots, this.bramble, this.thorns, this.ribbons, this.leaves, this.rollers]) m.instanceMatrix.needsUpdate = true;
  }
  info() { return this.run ? { downs: this.run.info(), downsWord: this.game.player ? this.near(this.game.player) : null, downsShown: this.group.visible } : {}; }
}
export const DOWNS_PIECES = [DownsLook];
export { STEPS };
