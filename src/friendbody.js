// Chapter 3, owner 2026-12-05 ("start building the multiplayer for chapter 3 ... this time with their creatures"): a friend who is their
// creature (being.js) in Wobbleland is drawn AS that creature, not as a person: its model in their paint (the same size being.js draws
// yours), their name over it, hidden as a block when they used Hide! (a Disguise of that block that blinks now and then: a sharp eye still
// finds them), a golden swirl while they rewind. Fed by the `be` field of play together's `state` (multiplayer.js):
//   be = [species, paint | 0, hideBlock | 0, rewinding 0 | 1, rewinds (how many Rewind!s so far: a new one pulls you back too)]    (no `be` = they are themselves: the person as before; old games send none)
// Nothing here changes the world or is saved.
import * as THREE from 'three';
import { SPECIES, buildModel, animateModel, disposeModel } from './species.js';
import { cleanPaint } from './custom.js';
import { fitRide } from './riding.js';
import { Disguise } from './disguise.js';
import { sketchModel } from './sketch.js';

export function cleanBe(be) {
  if (!Array.isArray(be) || typeof be[0] !== 'string' || !SPECIES[be[0]]) return null;
  return { species: be[0], paint: be[1] || null, hide: Number.isInteger(be[2]) && be[2] > 0 && be[2] < 1024 ? be[2] : 0, rewind: !!be[3], rewinds: Number.isInteger(be[4]) && be[4] >= 0 ? be[4] : 0 };
}
// what to send for the player (null = they are themselves)
export function beOf(game) {
  const c = game.being?.on ? game.being.creature : null;
  if (!c) return null;
  const self = game.selfParts ?? {};
  return [c.species, c.paint || 0, self.hide?.hidden ? self.hide.blockId || 0 : 0, self.rewind?.rewinding ? 1 : 0, self.rewind?.count ?? 0];
}

export class FriendBody {
  constructor(scene) { this.scene = scene; this.key = null; this.model = null; this.fit = null; this.d = null; this.dBlock = 0; this.t = 0; this.swirl = null; this.tagY = null; }
  get on() { return !!this.model || !!this.d; }
  // the latest `be` (cleaned) and the world (a disguise takes its light from it)
  set(be, world) {
    this.be = be;
    const key = be ? be.species + '|' + JSON.stringify(be.paint) : null;
    if (key !== this.key) {
      this.key = key; this.drop();
      if (be) try { this.model = buildModel(be.species, cleanPaint(be.paint, be.species, SPECIES) ?? undefined); sketchModel(this.model); this.fit = fitRide(this.model); this.scene.add(this.model); } catch { this.model = null; }
    }
    const block = be?.hide || 0;
    if (block !== this.dBlock) {
      if (this.d) { this.d.dispose(); this.d = null; }
      this.dBlock = block;
      if (block && world) try { this.d = new Disguise(world, block, { w: 1, h: 1 }); this.scene.add(this.d.group); this.lit = false; } catch { this.d = null; }
    }
  }
  // each frame, after the avatar moved: -> true when the friend is drawn as their creature (the avatar hides its person)
  tick(dt, a, world, viewer) {
    this.t += dt;
    const be = this.be, show = !!be && a.here && !a.unseen;
    if (this.model) this.model.visible = show && !this.d;
    if (this.d) {
      this.d.group.visible = show;
      const x = Math.floor(a.pos.x), y = Math.floor(a.pos.y + 0.01), z = Math.floor(a.pos.z);
      this.d.group.position.set(x + 0.5, y, z + 0.5); // (on the grid, as the friend snapped there)
      if (!this.lit && world) { try { this.d.setLight(x, y, z); } catch { /* light is optional */ } this.lit = true; }
      this.d.update(dt, viewer);
    }
    if (this.model && show) {
      const f = this.fit, moving = a.moving;
      this.model.position.set(a.pos.x, a.pos.y + (f?.lift ?? 0), a.pos.z);
      this.model.rotation.set(0, a.yaw + Math.PI, 0);
      animateModel(this.model, this.t, moving);
    }
    this.swirlTick(show && be.rewind, a);
    return !!be;
  }
  swirlTick(on, a) {
    if (!on && !this.swirl) return;
    if (!this.swirl) {
      this.swirl = new THREE.Group();
      const geo = new THREE.OctahedronGeometry(0.16), mat = new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0.9, depthWrite: false });
      for (let i = 0; i < 10; i++) this.swirl.add(new THREE.Mesh(geo, mat));
      this.scene.add(this.swirl);
    }
    this.swirl.visible = on;
    if (!on) return;
    this.swirl.position.copy(a.pos);
    this.swirl.children.forEach((m, i) => { const ang = this.t * 9 + i * 0.63; m.position.set(Math.cos(ang) * 0.6, 0.3 + i * 0.12, Math.sin(ang) * 0.6); });
  }
  // how high the name tag sits over the creature
  top() { return this.d ? 1.5 : Math.max(1.2, (this.fit?.seat ?? 1) + 0.6); }
  drop() {
    if (this.model) { this.scene.remove(this.model); disposeModel(this.model); this.model = null; this.fit = null; }
  }
  dispose() {
    this.drop();
    if (this.d) { this.d.dispose(); this.d = null; }
    if (this.swirl) { this.scene.remove(this.swirl); this.swirl.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); this.swirl = null; }
  }
}
