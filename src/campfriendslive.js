// Overnight 2026-12-05/06: the drawing of campfriends.js (the Camp fills up as you go). `CampFriends` is a wobblelive.js piece: every
// rescued friend stands at its spot round Inkpot Camp as its real model, bobs, turns to you when you come close and says its line once a
// visit. `rescueHere(game, id)` = campfriends.js `rescue` with the join rule the Ink Marsh's Rubbit uses (team, or the box once three are
// with you). Nothing here is saved but through `rescue`.
import * as THREE from 'three';
import { CAMP_FRIEND, friendsHome, rescue } from './campfriends.js';
import { CAMP } from './wobbleland.js';
import { buildModel, animateModel, disposeModel, makeCreature } from './species.js';
import { teamMax } from './teamsize.js';
import { B } from './blocks.js';

const groundY = (world, x, z) => { // (the top solid block's top at that column, or the Camp's plain ground)
  for (let y = 30; y > 0; y--) { const b = world?.get?.(Math.floor(x), y, Math.floor(z)); if (b && b !== B.WATER) return y + 1; }
  return 11;
};

export function rescueHere(game, id) {
  return rescue(game, id, {
    join: f => {
      const lv = Math.max(5, ...(game.being?.squad?.() ?? game.party ?? []).map(c => c.level | 0)) - 2;
      const c = makeCreature(f.species, Math.max(3, lv)), toTeam = (game.party?.length ?? 0) < teamMax(game);
      (toTeam ? game.party : (game.box ??= [])).push(c);
      game.book?.markSeen?.(f.species); game.book?.markCaught?.(f.species);
      game.ui?.renderHud?.();
    },
  });
}

export class CampFriends {
  constructor(scene) {
    this.s = scene; this.group = new THREE.Group(); this.group.name = 'camp-friends'; scene.group.add(this.group);
    this.models = new Map(); this.sig = ''; this.t = 0; this.said = new Set(); this.wasNear = new Set();
  }
  get game() { return this.s.game; }
  sync() {
    const home = friendsHome(this.game.beaten), sig = home.map(f => f.id).join(',');
    if (sig === this.sig) return;
    this.sig = sig;
    for (const [id, m] of this.models) if (!home.some(f => f.id === id)) { this.group.remove(m); disposeModel(m); this.models.delete(id); }
    for (const f of home) {
      if (this.models.has(f.id)) continue;
      const m = buildModel(f.species), x = CAMP.x + f.spot[0], z = CAMP.z + f.spot[1];
      m.position.set(x, groundY(this.s.world, x, z), z);
      m.rotation.y = Math.atan2(CAMP.x - x, CAMP.z - z); // (facing the Camp's middle)
      m.userData.campFriend = f.id; m.userData.baseY = m.position.y; m.userData.face = m.rotation.y;
      this.models.set(f.id, m); this.group.add(m);
    }
  }
  update(dt) {
    this.t += dt; this.sync();
    const p = this.game.player?.pos, on = !!p && Math.hypot(p.x - CAMP.x, p.z - CAMP.z) < CAMP_FRIEND.far;
    this.group.visible = on && this.models.size > 0;
    if (!this.group.visible) { this.wasNear.clear(); return; }
    for (const [id, m] of this.models) {
      const f = friendsHome(this.game.beaten).find(q => q.id === id), dx = p.x - m.position.x, dz = p.z - m.position.z, near = Math.hypot(dx, dz) < CAMP_FRIEND.near;
      const want = near ? Math.atan2(dx, dz) : m.userData.face;
      let d = want - m.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); m.rotation.y += d * Math.min(1, dt * 5);
      m.position.y = m.userData.baseY + Math.max(0, Math.sin(this.t * 2 + id.length)) * 0.08;
      animateModel(m, this.t, near);
      if (near && !this.wasNear.has(id) && f) { this.wasNear.add(id); if (!this.said.has(id)) { this.said.add(id); this.game.ui?.toast?.(f.name + ': ' + f.line); } }
      if (!near) this.wasNear.delete(id);
    }
  }
  info() { return { campFriends: [...this.models.keys()], campShown: this.group.visible }; }
  dispose() { for (const m of this.models.values()) disposeModel(m); this.models.clear(); }
}
