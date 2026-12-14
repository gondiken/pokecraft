// Statues (owner 2026-12-13, crafting recipe 5, plans/crafting.md section 9): `createStatues(game, { save })` -> game.statues.
// A stone or gold statue of a creature you caught, made in the Workshop and set up in front of you in your own world (never in a
// gym, a realm or a friend's world). Saved in `craft.statues` (craftcore.js cleanStatue, at most STATUE.max). A statue is a model on
// a plinth, not a block: nothing in the world changes, it is never sent in play together, you walk through it.
import * as THREE from 'three';
import { STATUE, cleanStatue, pouchTake } from './craftcore.js';
import { buildModel, SPECIES, nameOf } from './species.js';
import { isSolid } from './blocks.js';
import { sound } from './sound.js';

export const STATUE_WORDS = {
  where: 'Set up statues outside in your own world, away from gyms!',
  full: `That's a lot of statues! Take one down first (${STATUE.max} at most).`,
  made: (kind, name) => `🗿 A ${kind} statue of ${name}!`,
};
const LOOK = {
  stone: () => new THREE.MeshLambertMaterial({ color: 0xa8a69c }),
  gold: () => new THREE.MeshLambertMaterial({ color: 0xe8b830, emissive: 0x201400 }),
};

export function createStatues(game, { save = () => {} } = {}) {
  const group = new THREE.Group();
  group.name = 'statues';
  game.scene?.add(group);
  let builtFor = null, dirty = true, mats = null;
  const list = () => game.craft?.statues ?? [];
  const own = () => game.place === 'main' && !game.homeWorld;
  const toast = t => game.ui?.toast?.(t);

  function clear() {
    for (const o of [...group.children]) { group.remove(o); o.traverse(m => m.geometry?.dispose?.()); } // (the materials are shared)
  }
  function buildOne(s) {
    if (!SPECIES[s.species]) return null;
    mats ??= { stone: LOOK.stone(), gold: LOOK.gold(), eye: new THREE.MeshLambertMaterial({ color: 0x4a4438 }), plinth: new THREE.MeshLambertMaterial({ color: 0x7d7b74 }), rim: new THREE.MeshLambertMaterial({ color: 0xc9a43a }) };
    const holder = new THREE.Group();
    const model = buildModel(s.species, s.paint ?? undefined, { wear: s.wear }); // (a statue has no colour: the tint is not drawn)
    model.traverse(o => { if (o.isMesh) { o.material.dispose?.(); o.material = o.userData.eye ? mats.eye : mats[s.kind]; } }); // (its eyes carved darker, so it reads as a face)
    const box = new THREE.Box3().setFromObject(model), size = box.getSize(new THREE.Vector3());
    const k = Math.min(1.5, 1.2 / Math.max(0.4, size.y)) * (s.kind === 'gold' ? 1.1 : 1); // about 1.2 blocks tall on its plinth
    model.scale.multiplyScalar(k);
    model.position.y = 0.5 - box.min.y * k;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(Math.max(1, size.x * k + 0.3), 0.5, Math.max(1, size.z * k + 0.3)), s.kind === 'gold' ? mats.rim : mats.plinth);
    plinth.position.y = 0.25;
    holder.add(plinth, model);
    holder.position.set(s.x, s.y, s.z); holder.rotation.y = s.yaw;
    holder.userData = { model, plinth, statue: s };
    return holder;
  }
  function sync() {
    if (dirty || builtFor !== list()) { dirty = false; builtFor = list(); clear(); for (const s of list()) { const h = buildOne(s); if (h) group.add(h); } }
    group.visible = own();
  }

  const api = {
    group,
    // a statue of creature `c` (team or box) -> true when it stands in front of you
    make(c, kind = 'stone') {
      const craft = game.craft;
      if (!c || !SPECIES[c.species] || !craft?.lesson) return false;
      if (list().length >= STATUE.max) { toast(STATUE_WORDS.full); return false; }
      const w = game.world, p = game.player;
      if (!own() || w.realm || w.underground?.(p.pos)) { toast(STATUE_WORDS.where); return false; }
      const x = Math.floor(p.pos.x - Math.sin(p.yaw) * 3.2), z = Math.floor(p.pos.z - Math.cos(p.yaw) * 3.2);
      let y = Math.floor(p.pos.y) + 2;
      while (y > 1 && !isSolid(w.get(x, y - 1, z))) y--;
      if (isSolid(w.get(x, y, z)) || w.protectedAt?.(x, y, z) || w.gymAt?.(x, z, y)) { toast(STATUE_WORDS.where); return false; }
      if (!pouchTake(craft, STATUE[kind === 'gold' ? 'gold' : 'stone'])) { toast(`You need ${kind === 'gold' ? 3 : 1} 🪙 for that.`); return false; }
      const s = cleanStatue({ species: c.species, paint: c.paint ?? null, wear: c.wear ?? null, name: nameOf(c), kind, x: x + 0.5, y, z: z + 0.5, yaw: Math.atan2(p.pos.x - (x + 0.5), p.pos.z - (z + 0.5)) });
      craft.statues.push(s);
      sound.play('place');
      toast(STATUE_WORDS.made(s.kind, s.name));
      dirty = true; save(); sync();
      return true;
    },
    // take statue i down (its gold is not given back: it was a gift to your world)
    remove(i) { const l = list(); if (i < 0 || i >= l.length) return false; l.splice(i, 1); dirty = true; save(); sync(); return true; },
    update: sync,
    info() { return { shown: group.visible, count: group.children.length, statues: list().map(s => ({ ...s })) }; },
  };
  return api;
}
