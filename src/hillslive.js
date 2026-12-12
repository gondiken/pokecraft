// Chapter 3, overnight 2026-12-05 (task A2): Bumpy Hills' live side, one piece of Wobbleland's live part (wobblelive.js PIECES), with its
// own tiny base like selfpieces.js so this file never imports wobblelive.js. The rules are hillsrun.js HillsRun (made and stepped here, its
// blocks through LiveCells, its clocks standing still while the game is paused or in a fight); this draws what a child must SEE:
//   the Landslide   a lantern in every safe pocket; while the hill rumbles, dust shakes off the slope and crumbs trickle into the tunnel;
//                   a slide = a puff of earth out of the mouth
//   the Crossing    the big stone (a rounded boulder over its hidden cells) with a gold arrow on its back (push this way), the gold
//                   ring where it must go, the boulders rolling across, dust out of a lane's hole before one comes
//   the Stone Fall  the loose stones on the cliff's top, wobbling before they drop, and falling down their column
//   the Fans        each copper coil with five lamps (its charge), its fan, its wind as a swinging see-through column with streaks
// A step got through saves `pw:wobble:hills:<step>` at once (game.beaten + save), the Wizard says a line.
import * as THREE from 'three';
import { LiveCells } from './livecells.js';
import { HillsRun, lane, stoneOf } from './hillsrun.js';
import { HILL_PATCHES, SUMMIT, FANS, LEDGE, legOf } from './bumpyhills.js';
import { SLIDE, slideZ, CROSS, CLIMB, FAN, MASSIF, HILLS, STEPS, hillsKey, inHills } from './bumpyhills.js';
import { FULL } from './zapsprint.js';
const KNOT_KEY = 'pw:wobble:patch27'; // (wobbleland.js patchKey(27): not imported, wobbleland.js imports bumpyhills.js)
import { sound } from './sound.js';

const play = n => { try { sound.play(n); } catch { /* sound is optional */ } };
const RAINBOW = { x: 248.5, y: 11, z: 160, r: 62 }; // (the ending's rainbow: from inside the summit's foot to the Landslide's mouth)
const FAR = 70; // (blocks: drawn only within this of a step)
const WORDS = {
  enter: '🏰 Scribble Castle! Each of your creatures helps on the way up.',
  slide: 'The hill slid back in! Hide in a lit pocket when it rumbles.',
  safe: 'Safe! Now dig on, to the next lantern ⛏️', // (owner 2026-12-06: "I reach a yellow glowing area safely, but nothing ever happens")
  boulder: 'Bonk! Push when a boulder has just rolled by. Look both ways!',
  stonefall: 'A stone knocked you down! Step aside when one wobbles above you.',
  fell: 'You fell out of the wind! Keep under it as it swings.',
  rundown: 'The fan ran down. Zap it again!',
  ledge: 'Another coil! Zap the second fan ⚡',
  heavy: { slide: 'Packed earth! Only a digger can dig it.', stone: 'Too heavy! Only a strong creature can push it.', coil: 'A copper coil! Only an electric creature can zap it.' },
  done: { dig: '⛏️ You dug through the landslide!', push: '🪨 The stone is in its ring. No more boulders!', climb: '🧗 You climbed the Stone Fall!', zap: '⚡ Up on the summit! The fans blow straight up now.' },
  // owner 2026-12-12 (Alper: "I don't know what to do after I used that wind upwards to climb that summit"): the summit's big knot only
  // wakes once the castle's other patches are free; up there, say so (and how many are left)
  sleeps: n => `🏰 The castle's big knot sleeps up here. Free the castle's other scribble patches first (${n} left)!`,
};
const patchesLeft = beaten => HILL_PATCHES.filter(q => !q.last && !(beaten || []).includes('pw:wobble:patch' + q.id)).length;
const COL = { earth: 0x8a5a32, crumb: 0x6e4626, stone: 0x8d8a86, rock: 0x6f6a64, copper: 0xd07a3a, lampOn: 0xffe14a, lampOff: 0x4a3a2a, wind: 0xdff6ff, lantern: 0xffd27a, dust: 0xb89a74 };

class HillsPiece {
  constructor(scene) { this.s = scene; this.group = new THREE.Group(); scene.group.add(this.group); }
  get game() { return this.s.game; }
  get world() { return this.s.world; }
  dispose() { this.rainbow?.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); this.group.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); }
}

export class HillsLook extends HillsPiece {
  constructor(scene) {
    super(scene);
    const w = this.world;
    if (!w?.hills || !w.setLive) return;
    this.cells = new LiveCells(w, () => this.game.player);
    this.run = new HillsRun(w, (x, y, z, id) => this.cells.want(x, y, z, id));
    this.run.keys(this.game.beaten);
    this.told = new Set(); this.clock = 0; this.inside = false;
    const box = new THREE.BoxGeometry(1, 1, 1), d = this.d = new THREE.Object3D();
    this.put = (m, i, x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => { d.position.set(x, y, z); d.rotation.set(rx, ry, rz); d.scale.set(sx, sy, sz); d.updateMatrix(); m.setMatrixAt(i, d.matrix); };
    // the pockets' lanterns (lit = a safe place), unlit so they show in the tunnel
    this.lanterns = new THREE.InstancedMesh(box, new THREE.MeshBasicMaterial({ color: COL.lantern }), SLIDE.pockets.length);
    SLIDE.pockets.forEach((k, i) => this.put(this.lanterns, i, SLIDE.x + 1.5, SLIDE.y + 1.55, slideZ(k) + 0.5, 0.22, 0.3, 0.22));
    // dust and crumbs (the slide's rumble, a lane's rumble), one instanced mesh
    this.dust = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ color: COL.dust, emissive: 0x2a2014 }), 120);
    // the big stone and the boulders (rounded: an icosahedron)
    const ball = new THREE.IcosahedronGeometry(1, 1);
    this.stone = new THREE.Mesh(ball, new THREE.MeshLambertMaterial({ color: COL.stone, flatShading: true }));
    this.boulders = new THREE.InstancedMesh(ball, new THREE.MeshLambertMaterial({ color: COL.rock, flatShading: true }), CROSS.lanes.length);
    // the cliff's loose stones (one a column)
    this.rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.48, 0), new THREE.MeshLambertMaterial({ color: COL.rock, flatShading: true }), CLIMB.x1 - CLIMB.x0 + 1);
    // each fan: the coil (a copper post), its lamps, the fan's hub and blades, the wind (owner 2026-12-12: two fans)
    const coilGeo = new THREE.CylinderGeometry(0.28, 0.34, 1.1, 10), coilMat = new THREE.MeshLambertMaterial({ color: COL.copper, emissive: 0x3a1a08 });
    const hubGeo = new THREE.CylinderGeometry(0.9, 1.1, 0.35, 12), hubMat = new THREE.MeshLambertMaterial({ color: 0x5a5a64 });
    const bladeGeo = new THREE.BoxGeometry(2.6, 0.08, 0.35), bladeMat = new THREE.MeshLambertMaterial({ color: 0xc8c8d0 });
    const windMat = new THREE.MeshBasicMaterial({ color: COL.wind, transparent: true, opacity: 0.22, depthWrite: false });
    this.lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), 5 * FANS.length);
    this.fans = FANS.map((F, f) => {
      const coil = new THREE.Mesh(coilGeo, coilMat); coil.position.set(F.coil[0] + 0.5, F.coil[1] + 0.55, F.coil[2] + 0.5);
      for (let i = 0; i < 5; i++) this.put(this.lamps, f * 5 + i, F.coil[0] + 0.5 + Math.cos(i * 1.256) * 0.36, F.coil[1] + 0.25 + i * 0.18, F.coil[2] + 0.5 + Math.sin(i * 1.256) * 0.36, 1, 1, 1);
      const hub = new THREE.Mesh(hubGeo, hubMat), blades = new THREE.Mesh(bladeGeo, bladeMat), b2 = new THREE.Mesh(bladeGeo, bladeMat); b2.rotation.y = Math.PI / 2; blades.add(b2);
      const wind = new THREE.Mesh(new THREE.BoxGeometry(F.half * 2, F.y1 - F.y0 + 1, F.z1 - F.z0 + 1), windMat);
      this.group.add(coil, hub, blades, wind);
      return { F, hub, blades, wind };
    });
    this.hub = this.fans[0].hub; this.blades = this.fans[0].blades; this.wind = this.fans[0].wind; // (the first fan's: old callers)
    this.streaks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.9, 0.06), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }), 16 * FANS.length);
    // the Crossing's signs (owner 2026-12-12, Alper: "just discovering what to do was a bit tricky"): a gold arrow on the stone's back
    // pointing up the tunnel, and a gold ring on the second valley's floor where the stone must go
    const gold = new THREE.MeshBasicMaterial({ color: 0xffd23a, side: THREE.DoubleSide });
    const arrow = new THREE.Shape(); arrow.moveTo(0, 0.55); arrow.lineTo(0.5, 0); arrow.lineTo(0.2, 0); arrow.lineTo(0.2, -0.5); arrow.lineTo(-0.2, -0.5); arrow.lineTo(-0.2, 0); arrow.lineTo(-0.5, 0); arrow.closePath();
    this.arrow = new THREE.Mesh(new THREE.ShapeGeometry(arrow), gold); this.arrow.name = 'hills-arrow';
    this.goal = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.25, 24), gold); this.goal.rotation.x = -Math.PI / 2; this.goal.name = 'hills-goal';
    this.goal.position.set(CROSS.x0 + 1, CROSS.y + 0.04, CROSS.end + 1);
    for (const m of [this.lanterns, this.dust, this.boulders, this.rocks, this.lamps, this.streaks]) { m.frustumCulled = false; this.group.add(m); }
    this.group.add(this.stone, this.arrow, this.goal);
    this.group.visible = false;
    // the ending: once the knot on the summit is free, a crayon rainbow arcs from the summit down to where the journey began (seen from afar)
    this.rainbow = new THREE.Group(); this.rainbow.visible = false; this.rainbow.name = 'hills-rainbow';
    [0xff5a5a, 0xffa040, 0xffe04a, 0x6fd86a, 0x5aa8ff, 0xb07cff].forEach((c, i) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(RAINBOW.r - i * 1.7, 0.85, 5, 40, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.78, depthWrite: false }));
      m.rotation.y = Math.PI / 2; this.rainbow.add(m);
    });
    this.rainbow.position.set(RAINBOW.x, RAINBOW.y, RAINBOW.z);
    scene.group.add(this.rainbow);
  }
  playing() { return this.s.playing(); }
  abilities(p) { return p?.be?.abilities ?? []; }
  // the big button: Dig! at the slide's earth, Zap! at the coil (only for a creature that can: the others are told why when they press)
  offer(p) { const a = this.run && p === this.game.player && this.run.aimed(p, this.abilities(p)); return a?.ok ? { word: a.word, t: a.t ?? 0, off: a.off ?? 0 } : null; }
  near(p) { return this.offer(p)?.word ?? null; }
  use(p) { if (!this.run) return false; const a = this.run.aimed(p, this.abilities(p)); if (!a) return false; return !!this.run.use(p, this.abilities(p)); }
  // E / a tap at its earth or the coil WITHOUT the ability: the why line (once); with it, use() above acts
  hit() { const p = this.game.player; if (!this.run || !p) return false; const a = this.run.aimed(p, this.abilities(p)); if (!a || a.ok) return false; this.run.use(p, this.abilities(p)); return true; }
  pressWhy(p) { return this.hit(); }
  // the guide (WobbleLive.aim asks every piece first): only while a fan blows, the arrow is its wind (the ledge's fan once you are up on it)
  aim(p) {
    if (!this.run || this.run.done.zap) return null;
    const F = p.y > LEDGE.top + 0.5 ? FANS[1] : FANS[0];
    if (!this.run.blowing(F.id) || Math.hypot(p.x - F.x, p.z - F.z0 - 1) > 12 || p.y < F.y0 - 1) return null;
    return { x: this.run.windNow(F.id), z: F.z0 + 1, text: (a, m) => `💨 Into the wind! ${a} ${m}m` };
  }
  say(id, text) { if (this.told.has(id)) return; this.told.add(id); this.game.ui?.toast?.(text); }
  saveStep(step) {
    const g = this.game, key = hillsKey(step);
    if (!(g.beaten ??= []).includes(key)) g.beaten.push(key);
    const left = step === 'zap' ? patchesLeft(g.beaten) : 0;
    g.ui?.toast?.(left ? WORDS.sleeps(left) : WORDS.done[step]);
    if (left) this.summitSaid = left;
    g.save?.(true);
  }
  event(e) {
    const p = this.game.player;
    if (e.kind === 'dug') { play('crumble'); this.s.puff({ x: SLIDE.x + 0.5, y: SLIDE.y + 1, z: slideZ(e.k) + 0.5, colour: COL.earth }); }
    else if (e.kind === 'slide') { play('crumble'); this.s.puff({ x: SLIDE.x + 0.5, y: SLIDE.y + 1, z: SLIDE.z1 + 1.5, colour: COL.earth }, 1); if (e.caught) this.say('slide', WORDS.slide); else if (e.safe) this.game.ui?.toast?.(WORDS.safe); }
    else if (e.kind === 'push') play('twinbonk');
    else if (e.kind === 'boulder') { play('pumpkinsplat'); this.say('boulder', WORDS.boulder); }
    else if (e.kind === 'stonefall') { play('pumpkinsplat'); this.say('stonefall', WORDS.stonefall); }
    else if (e.kind === 'fell') this.say('fell', WORDS.fell);
    else if (e.kind === 'zapped') { const F = FANS[e.fan ?? 0]; play('fx:electric'); this.s.puff({ x: F.coil[0] + 0.5, y: F.coil[1] + 1.2, z: F.coil[2] + 0.5, colour: COL.lampOn }); }
    else if (e.kind === 'rundown') { const F = FANS[e.fan ?? 0]; if (p && Math.hypot(p.pos.x - F.x, p.pos.z - F.z0) < 14 && Math.abs(p.pos.y - F.y0) < 5) this.say('rundown', WORDS.rundown); }
    else if (e.kind === 'heavy') this.say('heavy-' + e.what, WORDS.heavy[e.what]);
    else if (e.kind === 'puffed' && p) { play('boing'); this.s.puff({ x: p.pos.x, y: p.pos.y + 1, z: p.pos.z, colour: 0xffffff }); }
    else if (e.kind === 'done') { play('win'); this.saveStep(e.step); }
  }
  update(dt, p) {
    if (!this.run) return;
    this.cells.flush();
    if (this.sig !== (this.game.beaten || []).filter(k => k.startsWith('pw:wobble:hills:')).sort().join()) { this.sig = (this.game.beaten || []).filter(k => k.startsWith('pw:wobble:hills:')).sort().join(); this.run.keys(this.game.beaten); }
    this.rainbow.visible = (this.game.beaten || []).includes(KNOT_KEY);
    if (!p) return;
    const here = inHills(p.pos.x, p.pos.z);
    if (here && !this.inside && !this.game.toldOnce?.has('hills:enter')) { this.game.toldOnce?.add('hills:enter'); this.game.ui?.toast?.(WORDS.enter); }
    this.inside = here;
    // on the Fan Ledge for the first time: the second coil; on the summit while its knot still sleeps: why (once a visit, again when fewer are left)
    const leg = legOf(p.pos), up = leg === 4 && p.pos.y > SUMMIT.top + 0.5;
    if (p.onGround && p.pos.y > LEDGE.top + 0.5 && p.pos.y < LEDGE.top + 2 && p.pos.x >= LEDGE.x0 && p.pos.x < LEDGE.x1 + 1 && p.pos.z >= LEDGE.z0 && p.pos.z < LEDGE.z1 + 1 && !this.run.done.zap) this.say('ledge', WORDS.ledge);
    if (up && !this.onTop) { const n = patchesLeft(this.game.beaten); if (n && n !== this.summitSaid && this.run.done.zap) { this.summitSaid = n; this.game.ui?.toast?.(WORDS.sleeps(n)); } }
    this.onTop = up;
    if (this.playing()) { this.clock += dt; for (const e of this.run.step(p, dt)) this.event(e); }
    const near = Math.max(HILLS.x0 - p.pos.x, p.pos.x - HILLS.x1, HILLS.z0 - p.pos.z, p.pos.z - HILLS.z1) < FAR - 40;
    this.group.visible = near;
    if (near) this.draw();
  }
  draw() {
    const R = this.run, T = this.clock, put = this.put;
    let di = 0;
    // the Landslide: lanterns while it can still slide; dust while it rumbles
    this.lanterns.visible = !R.done.dig;
    const s = R.slideNow();
    if (s.rumble) for (let j = 0; j < 40 && di < 100; j++) {
      const k = j % 17, u = (T * 1.7 + j * 0.31) % 1, ox = Math.sin(j * 2.3) * 0.35, oz = Math.cos(j * 1.7) * 0.35;
      if (j < 17 ? R.dug.has(k) : true) put(this.dust, di++, j < 17 ? SLIDE.x + 0.5 + ox : SLIDE.x - 2 + (j % 6), j < 17 ? SLIDE.y + 2 - u * 2 : MASSIF.top + 0.5 + u * 0.6, j < 17 ? slideZ(k) + 0.5 + oz : SLIDE.z1 + 1 + Math.sin(j) * 0.3, 0.1, 0.1, 0.1, j);
    }
    // the Crossing: the stone (sliding over its move), the boulders, dust out of a hole before one comes
    this.stone.visible = R.stone != null;
    if (R.stone != null) {
      const z = R.from != null ? R.from + (R.stone - R.from) * R.k : R.stone;
      this.stone.position.set(CROSS.x0 + 1, CROSS.y + 1, z + 1); this.stone.rotation.x = -z * 0.9; this.stone.scale.setScalar(0.98);
      // the arrow stands up on its back (south face), pointing up = up the tunnel, and bobs a little
      this.arrow.position.set(CROSS.x0 + 1, CROSS.y + 1.1 + Math.sin(T * 3) * 0.08, z + 2.06);
    }
    this.arrow.visible = R.stone != null; this.goal.visible = R.stone != null;
    if (this.goal.visible) this.goal.scale.setScalar(1 + Math.sin(T * 4) * 0.06);
    const tc = R.clock('push');
    let bi = 0;
    if (!R.done.push) for (const L of CROSS.lanes) {
      const b = lane(L, tc);
      if (b.x != null) put(this.boulders, bi++, b.x, CROSS.y + 1, L.z + 1, 0.95, 0.95, 0.95, 0, 0, b.x * 0.9);
      const out = (L.dir ?? -1) > 0 ? 1 : -1;
      if (b.rumble) for (let j = 0; j < 10 && di < 118; j++) put(this.dust, di++, b.hole + (out > 0 ? 1.2 : -0.2) + out * ((T * 2 + j * 0.2) % 1) * 1.5, CROSS.y + 0.3 + (j % 3) * 0.6, L.z + 0.3 + (j % 4) * 0.45, 0.12, 0.12, 0.12, j);
    }
    this.boulders.count = bi;
    // the Stone Fall: each column's stone, resting and wobbling on the top, or falling
    let ri = 0;
    if (!R.done.climb) {
      const tk = R.clock('climb');
      for (let c = 0; c <= CLIMB.x1 - CLIMB.x0; c++) {
        const st = stoneOf(c, tk), x = CLIMB.x0 + c + 0.5, z = CLIMB.face + 1.5;
        if (st.y != null && st.y < CLIMB.drop - 0.01) put(this.rocks, ri++, x, st.y + 0.5, z, 1, 1, 1, T * 4 + c, T * 5);
        else { const wob = st.wobble ? Math.sin(T * 40) * 0.25 * (0.4 + st.wobble) : 0; put(this.rocks, ri++, x, MASSIF.top + 1.45, CLIMB.face + 0.5 + Math.max(0, st.wobble) * 0.5, 1, 1, 1, c, wob, wob * 0.6); }
      }
    }
    this.rocks.count = ri;
    // the fans: lamps = each one's charge, the blades spin while it blows, the wind where it blows now
    let si = 0;
    for (const { F, hub, blades, wind } of this.fans) {
      const on = R.blowing(F.id), lit = R.done.zap ? 5 : Math.ceil(R.charges[F.id] / FULL.fan * 5), wx = R.windNow(F.id), zm = (F.z0 + F.z1 + 1) / 2;
      for (let i = 0; i < 5; i++) this.lamps.setColorAt(F.id * 5 + i, new THREE.Color(i < lit ? COL.lampOn : COL.lampOff));
      hub.position.set(wx, F.y0 + 0.2, zm);
      blades.position.set(wx, F.y0 + 0.45, zm); blades.rotation.y += on ? 0.5 : 0.01;
      wind.visible = on;
      wind.position.set(wx, (F.y0 + F.y1 + 1) / 2, zm);
      if (on) for (let j = 0; j < 16; j++) { const u = (T * 0.9 + j / 16) % 1; put(this.streaks, si++, wx + Math.sin(j * 2.1) * F.half * 0.8, F.y0 + u * (F.y1 - F.y0 + 1), F.z0 + 0.3 + (j % 4) * 0.45, 1, 1, 1); }
    }
    this.lamps.instanceColor.needsUpdate = true;
    this.streaks.count = si;
    this.dust.count = di;
    for (const m of [this.dust, this.boulders, this.rocks, this.lamps, this.streaks, this.lanterns]) m.instanceMatrix.needsUpdate = true;
  }
  info() { return this.run ? { hills: this.run.info(), hillsWord: this.game.player ? this.near(this.game.player) : null, hillsShown: this.group.visible, hillsRainbow: this.rainbow.visible, hillsSigns: this.arrow.visible && this.goal.visible } : {}; }
}
export const HILLS_PIECES = [HillsLook];
export { STEPS };
