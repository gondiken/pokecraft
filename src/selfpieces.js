// Chapter 3, owner 2026-12-05: the abilities that act on YOU (selfabilities.js: Hide, Rewind, Sense alerts) as pieces of Wobbleland's live
// part (wobblelive.js PIECES). Same shape as its pieces (constructor(scene) with scene = the WobbleLive; update(dt, p), offer(p) / near(p) /
// use(p), info(), dispose()), with their own tiny base so this file never imports wobblelive.js. Nothing is saved; play together reads
// `game.selfState()` (multiplayer.js `be`).
import * as THREE from 'three';
import { HIDE, SELF_REWIND, SENSE_ALERT, pickLook, Hiding, Trail, Rewinds, SenseAlerts, arrowAngle3 } from './selfabilities.js';
import { HoleSync } from './friendholes.js';
import { Disguise } from './disguise.js';
import { senseLookOf } from './abilities.js';
import { nameOf } from './species.js';
import { sound } from './sound.js';
import { aimAt, groundThing } from './things.js';
import { B } from './blocks.js';

class SelfPiece {
  constructor(scene) { this.s = scene; this.group = new THREE.Group(); scene.group.add(this.group); }
  get game() { return this.s.game; }
  get world() { return this.s.world; }
  abilities(p) { return p?.be?.abilities ?? []; }
  atChest(p) { const hit = aimAt(this.world, p.eyePos, p.forward, 6); return hit?.id === B.CHEST; } // (like Echo!: never in place of opening a chest)
  dispose() { this.group.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); }
}
const play = n => { try { sound.play(n); } catch { /* sound is optional */ } };
const jumping = p => !!(p.keys?.Space || p.keys?.jumpTap);
const sprinting = p => !!(p.keys?.ShiftLeft || p.keys?.ShiftRight); // (the stick pushed all the way never pops you out: a child on a tablet pushes it all the way)

// Hide (Sneak): "Hide!" turns you into a block of what is round you; you creep; Jump / Sprint / a fall / the button again pops you out
export class HidePiece extends SelfPiece {
  constructor(scene) { super(scene); this.h = new Hiding(); this.t = 0; this.d = null; this.blockId = null; this.game.selfParts = { ...this.game.selfParts, hide: this }; }
  look(p) { return pickLook((x, y, z) => this.world.get(x, y, z), p.pos.x, p.pos.y, p.pos.z); }
  can(p) { return p === this.game.player && this.abilities(p).includes('sneak') && !p.carry && !p.climbing && !p.inWater && !this.game.scribble?.fighting; }
  near(p) { if (!this.h.hidden && (!this.can(p) || this.atChest(p))) return null; return this.h.word(this.t, !!p.onGround, this.h.hidden ? null : this.look(p)); }
  offer(p) { const w = this.near(p); return w ? { word: w, t: 0, off: 0, anywhere: true } : null; }
  use(p) {
    if (!this.h.hidden && !this.can(p)) return false;
    const r = this.h.press(this.t, !!p.onGround, this.h.hidden ? null : this.look(p));
    if (r === 'hid') {
      p.pos.x = Math.floor(p.pos.x) + 0.5; p.pos.z = Math.floor(p.pos.z) + 0.5; // (on the grid, like a real block)
      this.dress(this.h.block, p);
      play('hideshh');
      if (!this.game.toldOnce?.has('self:hide')) { this.game.toldOnce?.add('self:hide'); this.game.ui?.toast('You look like the ground! Creep slowly. Jump to pop out.'); }
    }
    if (r === 'out') this.undress(true);
    return !!r;
  }
  dress(block, p) {
    this.undress(false);
    try {
      this.d = new Disguise(this.world, block, { w: 1, h: 1 });
      this.d.setLight(Math.floor(p.pos.x), Math.floor(p.pos.y), Math.floor(p.pos.z));
      this.group.add(this.d.group);
      this.blockId = block;
    } catch { this.d = null; }
  }
  undress(say) {
    if (this.d) { this.d.dispose(); this.d = null; }
    this.blockId = null;
    if (say) play('popout');
  }
  update(dt, p) {
    this.t += dt;
    if (!p) return;
    const why = this.h.step(this.t, { jump: jumping(p), sprint: sprinting(p), onGround: !!p.onGround, fight: !!this.game.scribble?.fighting, gone: !this.abilities(p).includes('sneak') || !!p.carry || p.inWater });
    if (why) this.undress(why !== 'gone' && why !== 'fight');
    p.hideK = this.h.speedK(); // (player.js: a hidden creature only creeps)
    if (this.d) { this.d.group.position.set(p.pos.x, Math.floor(p.pos.y + 0.01), p.pos.z); this.d.update(dt, this.game.camera?.position); }
  }
  get hidden() { return this.h.hidden; }
  info() { return { hidden: this.h.hidden, hideBlock: this.h.hidden ? this.h.block : null, hideWhy: this.h.why }; }
  dispose() { this.undress(false); if (this.game.player) this.game.player.hideK = 1; if (this.game.selfParts?.hide === this) this.game.selfParts = null; super.dispose(); }
}

// Rewind (Time): back along your own trail SELF_REWIND.back s, in a golden swirl; then a wait
export class RewindPiece extends SelfPiece {
  constructor(scene) {
    super(scene); this.tr = new Trail(); this.t = 0; this.swirl = []; this.after = 0; this.count = 0; this.all = new Rewinds(); this.shimmer = 0;
    this.game.selfParts = { ...this.game.selfParts, rewind: this };
    const geo = new THREE.OctahedronGeometry(0.16), mat = new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0.9, depthWrite: false });
    for (let i = 0; i < 28; i++) { const m = new THREE.Mesh(geo, mat); m.visible = false; this.group.add(m); this.swirl.push(m); }
    if (typeof document !== 'undefined') { // (a golden glow round the screen's edge while time runs back: one div, no draw call)
      this.glow = document.createElement('div'); this.glow.id = 'rewind-glow';
      this.glow.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;transition:opacity .15s;box-shadow:inset 0 0 90px 30px rgba(255,200,60,.55);';
      document.body.appendChild(this.glow);
    }
  }
  can(p) { return p === this.game.player && this.abilities(p).includes('rewind') && !p.carry && !this.game.scribble?.fighting; }
  near(p) { return this.can(p) && this.tr.ready(this.t) && !this.atChest(p) ? SELF_REWIND.word : null; }
  offer(p) { const w = this.near(p); return w ? { word: w, t: 0, off: 0, anywhere: true } : null; }
  use(p) {
    if (!this.near(p)) return false;
    const path = this.tr.start(this.t);
    if (!path) return false;
    this.path = path; this.after = 0; this.count++;
    // owner 2026-12-05: everything near you goes back too: creatures, bugs (their trails), the holes you just dug; a friend through `be`
    const n = this.all.start(this.t), holes = this.world.trials?.earth?.undig?.(SELF_REWIND.back) ?? 0;
    this.shimmer = SELF_REWIND.replay + 0.3; this.last = { things: n, holes };
    play('rewindswirl');
    if (!this.game.toldOnce?.has('self:rewind')) { this.game.toldOnce?.add('self:rewind'); this.game.ui?.toast('Whoosh! Everything went back in time. It needs a little while before the next one.'); }
    return true;
  }
  // a friend close by used Rewind! (multiplayer.js): you go back along your own trail too, without using up your own wait
  pulled(a) {
    const p = this.game.player;
    if (!p || !this.s.playing() || p.carry || this.game.scribble?.fighting || this.tr.replay) return false;
    if (Math.hypot(a.pos.x - p.pos.x, a.pos.y - p.pos.y, a.pos.z - p.pos.z) > SELF_REWIND.reach) return false;
    const path = this.tr.start(this.t, true);
    if (!path) return false;
    this.path = path; this.after = 0; this.shimmer = SELF_REWIND.replay + 0.3; this.pulledBy = a.name;
    this.all.start(this.t);
    play('rewindswirl');
    if (!this.game.toldOnce?.has('self:pulled')) { this.game.toldOnce?.add('self:pulled'); this.game.ui?.toast(`⏪ ${a.name} turned time back!`); }
    return true;
  }
  // the things near you that go back with you: the wild creatures and the scribble bugs
  things(p) {
    const out = [], R = SELF_REWIND.reach, near = (x, z) => Math.abs(x - p.pos.x) < R && Math.abs(z - p.pos.z) < R;
    for (const w of this.game.creatures?.list ?? []) if (w.pos && !w.disguise && near(w.pos.x, w.pos.z)) out.push({ key: w, x: w.pos.x, y: w.pos.y, z: w.pos.z, yaw: w.heading ?? 0, wild: w });
    for (const b of this.s.bugs?.field?.bugs ?? []) if (!b.popped && near(b.x, b.z)) out.push({ key: b, x: b.x, y: 0, z: b.z, bug: b });
    return out;
  }
  update(dt, p) {
    this.t += dt;
    if (!p) return;
    const r = this.tr.at(this.t);
    if (r) {
      p.pos.set(r.x, r.y, r.z); p.vel?.set?.(0, 0, 0); p.yaw = r.yaw ?? p.yaw;
      if (r.done) this.after = 0.6;
    } else if (this.game.playing?.() !== false && !this.game.scribble?.fighting) this.tr.push(this.t, p.pos.x, p.pos.y, p.pos.z, p.yaw);
    // everything else: recorded while time runs on, put back along its trail while it runs back
    if (this.game.playing?.() !== false && !this.game.scribble?.fighting) {
      if (this.all.busy) for (const [k, q] of this.all.at(this.t)) {
        if (k.pos?.set) { k.pos.set(q.x, q.y, q.z); k.heading = q.yaw; k.model?.position?.set?.(q.x, q.y, q.z); }
        else if (k.x != null) { k.x = q.x; k.z = q.z; k.run = 0; k.vx = k.vz = 0; }
      } else this.all.record(this.t, this.things(p));
    }
    if (this.shimmer > 0) this.shimmer -= dt;
    if (this.glow) { const o = this.shimmer > 0 ? Math.min(1, this.shimmer / 0.3) : 0; if (o !== this.glowO) { this.glowO = o; this.glow.style.opacity = o; } }
    // the golden swirl along the path back: during the replay and a moment after
    const on = !!this.tr.replay || this.after > 0;
    if (this.after > 0) this.after -= dt;
    const P = this.path ?? [];
    this.swirl.forEach((m, i) => {
      if (!on || P.length < 2) { m.visible = false; return; }
      const f = i / (this.swirl.length - 1) * (P.length - 1), a = P[Math.floor(f)], b = P[Math.min(P.length - 1, Math.floor(f) + 1)], u = f - Math.floor(f);
      const ang = this.t * 9 + i * 0.7, rad = 0.45;
      m.visible = true;
      m.position.set(a.x + (b.x - a.x) * u + Math.cos(ang) * rad, a.y + (b.y - a.y) * u + 0.9 + Math.sin(ang * 0.7) * 0.3, a.z + (b.z - a.z) * u + Math.sin(ang) * rad);
      m.rotation.y = ang; m.scale.setScalar(this.tr.replay ? 1 : Math.max(0.05, this.after / 0.6));
    });
  }
  get rewinding() { return !!this.tr.replay; }
  info() { return { rewindReady: this.tr.ready(this.t), rewindWait: +this.tr.left(this.t).toFixed(2), rewinding: !!this.tr.replay, rewinds: this.count, rewoundThings: this.last?.things ?? 0, rewoundHoles: this.last?.holes ?? 0, rewindTrails: this.all.trails.size, rewindPulledBy: this.pulledBy ?? null }; }
  dispose() { this.glow?.remove(); super.dispose(); }
}

// Owner 2026-12-05 ("share the dug holes with the friend too"): your friends' dug holes on your screen (friendholes.js)
export class FriendHoles extends SelfPiece {
  constructor(scene) { super(scene); this.sync = new HoleSync(); }
  io() {
    const w = this.world, earth = w.trials?.earth, cells = w.trials?.cells;
    return {
      get: (x, y, z) => w.get(x, y, z),
      set: (x, y, z, id) => (cells ? cells.want(x, y, z, id) : w.setLive?.(x, y, z, id)),
      ok: (x, y, z) => !!groundThing(w, x, y, z),
      mine: (x, y, z) => !!earth?.dug?.has(w.index(x, y, z)),
    };
  }
  update() {
    const mp = this.game.mp;
    if (!mp?.active && !this.sync.size) return;
    const want = [];
    for (const a of mp?.others?.values?.() ?? []) if (a.here) want.push(...(a.holes ?? []));
    this.sync.step(want.filter(([x, y, z]) => this.world.inBounds(x, y, z)), this.io());
  }
  info() { return { friendHoles: this.sync.size }; }
  dispose() { this.sync.clear(this.io()); super.dispose(); }
}

// Sense alerts: what the echo / sixth sense reaches gets a mark over it (through walls) and an arrow at the screen's edge
const MARKS = 12;
function markTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  x.strokeStyle = '#ffffff'; x.lineWidth = 6;
  for (const r of [26, 16]) { x.beginPath(); x.arc(32, 32, r, 0, Math.PI * 2); x.stroke(); }
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(32, 32, 6, 0, Math.PI * 2); x.fill();
  return new THREE.CanvasTexture(c);
}
export class SensePiece extends SelfPiece {
  constructor(scene) {
    super(scene);
    this.run = this.world.trials?.sneaksense ?? null;
    this.alerts = new SenseAlerts(); this.heard = [];
    this.sprites = [];
    if (typeof document === 'undefined') return;
    const tex = markTexture();
    for (let i = 0; i < MARKS; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, color: 0xff9ad8 }));
      s.renderOrder = 4; s.visible = false; s.scale.set(1.1, 1.1, 1); this.group.add(s); this.sprites.push(s);
    }
    this.arrows = document.createElement('div'); this.arrows.id = 'sense-arrows';
    this.arrows.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:6;';
    document.body.appendChild(this.arrows);
  }
  targets() {
    const g = this.game, out = [];
    for (const w of g.creatures?.list ?? []) { const q = w.pos; if (q) out.push({ id: w, kind: 'wild', x: q.x, y: q.y + 0.5, z: q.z, name: w.data ? nameOf(w.data) : 'a creature' }); }
    for (const a of g.mp?.others?.values?.() ?? []) if (a.here) out.push({ id: 'f:' + a.id, kind: 'friend', x: a.pos.x, y: a.pos.y + 0.8, z: a.pos.z, name: a.name });
    return out;
  }
  update(dt, p) {
    if (!this.run || !p) return;
    const echo = this.run.echo ?? null;
    const got = this.alerts.step(echo, this.run.t, this.targets());
    if (echo && echo !== this.echoSeen) { this.echoSeen = echo; this.look = senseLookOf(p.be?.type); }
    if (got.length) {
      play('senseping');
      for (const q of got) this.heard.push(q.kind);
      const f = got.find(q => q.kind === 'friend');
      if (f && !this.game.toldOnce?.has('self:sensefriend')) { this.game.toldOnce?.add('self:sensefriend'); this.game.ui?.toast(`You sensed ${f.name}!`); }
    }
    this.draw(p);
  }
  draw(p) {
    if (!this.sprites.length) return;
    const marks = this.alerts.marks(this.run.t).slice(0, MARKS), cam = this.game.camera, colour = this.look?.ring ?? 0xff9ad8;
    this.sprites.forEach((s, i) => {
      const m = marks[i];
      s.visible = !!m;
      if (!m) return;
      s.position.set(m.x, m.y + 1.1, m.z); s.material.color.setHex(colour); s.material.opacity = m.fade;
      const k = 1 + 0.12 * Math.sin(this.run.t * 6 + i); s.scale.set(1.1 * k, 1.1 * k, 1);
    });
    // the arrows: only for marks off the screen
    let html = '';
    const v = new THREE.Vector3(), hex = '#' + colour.toString(16).padStart(6, '0');
    for (const m of marks) {
      if (cam) { v.set(m.x, m.y + 1, m.z).project(cam); if (v.z < 1 && Math.abs(v.x) < 0.92 && Math.abs(v.y) < 0.9) continue; }
      const a = arrowAngle3(p.pos.x, p.pos.y + 1, p.pos.z, p.yaw, p.pitch, m.x, m.y, m.z), r = 42; // (% of the half screen)
      const x = 50 + Math.sin(a) * r, y = 50 - Math.cos(a) * r;
      html += `<div class="sense-arrow" style="position:absolute;left:${x}%;top:${y}%;transform:translate(-50%,-50%) rotate(${a}rad);opacity:${m.fade};font-size:38px;color:${hex};text-shadow:0 0 4px #2a2018,0 0 2px #2a2018;">▲</div>`;
    }
    if (html !== this.shown) { this.shown = html; this.arrows.innerHTML = html; }
  }
  info() { return { senseMarks: this.run ? this.alerts.marks(this.run.t).map(m => ({ kind: m.kind, name: m.name })) : [], sensed: [...this.heard] }; }
  dispose() { this.arrows?.remove(); super.dispose(); }
}

export const SELF_PIECES = [HidePiece, RewindPiece, SensePiece, FriendHoles];
