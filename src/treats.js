// Treats (owner 2026-12-13, crafting recipe 7, plans/crafting.md section 9): `createTreats(game, { save })` -> game.treats.
// Make a treat in a colour in the Workshop, put it down in your own world, and a REGULAR creature may come for it in that colour.
// The rule (owner): it is still subject to its creature's own rules. Nothing here picks a creature: creatures.js `treatStep` makes an
// ordinary spawn try round the bowl (the place's biome table, its time and conditions), only its colour is the treat's. Same species,
// stats, level rules and Book entry; `c.tint` is a look only (creaturelook.js) and it stays when you catch it.
import * as THREE from 'three';
import { THINGS, TREAT, treatId, cleanTint, pouchTake, CUBE_COLOURS } from './craftcore.js';
import { isSolid } from './blocks.js';
import { nameOf } from './species.js';
import { sound } from './sound.js';

export const TREAT_WORDS = {
  where: 'Put treats down outside in your own world!',
  put: name => `🍬 You put down a ${name}. Wait close by and see who comes!`,
  came: (col, who) => `🍬 A ${col} ${who} came for your treat!`,
  none: 'Nobody came for the treat this time. You keep it. Try another place, or another time of day!',
  busy: 'One treat at a time!',
};

export function createTreats(game, { save = () => {} } = {}) {
  let bowl = null, active = null;
  const toast = t => game.ui?.toast?.(t);
  const own = () => game.place === 'main' && !game.homeWorld && game.started !== false;

  function buildBowl(tint) {
    const g = new THREE.Group();
    const m = c => new THREE.MeshLambertMaterial({ color: c });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.16, 10), m(0xe9e2d0)); base.position.y = 0.08; g.add(base);
    const hex = CUBE_COLOURS[tint].hex;
    for (const [x, z, s] of [[0, 0, 0.16], [0.1, 0.06, 0.12], [-0.1, 0.05, 0.12], [0.02, -0.1, 0.12]]) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), m(hex)); c.position.set(x, 0.2 + s / 2, z); c.rotation.y = x * 7; g.add(c);
    }
    g.userData.keepColour = true;
    return g;
  }
  function dropBowl() {
    if (!bowl) return;
    game.scene?.remove(bowl);
    bowl.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); });
    bowl = null;
  }
  // (the treat stays in your pouch until it is eaten, so a reload or a closed tab never loses one)
  function end() {
    if (!active) return;
    if (game.creatures.treat === active.spot) game.creatures.treat = null;
    active = null; dropBowl();
  }

  game.creatures.onTreat = wild => {
    if (!active) return;
    const col = CUBE_COLOURS[active.tint].name.toLowerCase();
    toast(TREAT_WORDS.came(col, nameOf(wild.data)));
    sound.play('cube');
    active.eatenAt = performance.now();
    pouchTake(game.craft, { [treatId(active.tint)]: 1 });
    save();
  };

  const api = {
    // put a treat of colour `tint` down in front of you -> true when it is down
    put(tint) {
      const t = cleanTint(tint);
      if (t == null || !(game.craft?.pouch?.[treatId(t)] > 0)) return false;
      if (active) { toast(TREAT_WORDS.busy); return false; }
      const w = game.world, p = game.player;
      if (!own() || w.realm || w.underground?.(p.pos)) { toast(TREAT_WORDS.where); return false; }
      const x = Math.floor(p.pos.x - Math.sin(p.yaw) * 1.6), z = Math.floor(p.pos.z - Math.cos(p.yaw) * 1.6);
      let y = Math.floor(p.pos.y) + 2;
      while (y > 1 && !isSolid(w.get(x, y - 1, z))) y--;
      if (isSolid(w.get(x, y, z)) || w.protectedAt?.(x, y, z)) { toast(TREAT_WORDS.where); return false; }
      const now = performance.now();
      active = { tint: t, at: now, spot: { x: x + 0.5, y, z: z + 0.5, tint: t, next: now + 1500, every: TREAT.every } };
      game.creatures.treat = active.spot;
      bowl = buildBowl(t); bowl.position.set(x + 0.5, y, z + 0.5); game.scene?.add(bowl);
      sound.play('place');
      toast(TREAT_WORDS.put(THINGS[treatId(t)].name));
      return true;
    },
    update() {
      if (!active) return;
      const now = performance.now();
      if (active.eatenAt) { if (now - active.eatenAt > 1500) { active.spot.done = true; end(); } return; } // eaten: the bowl goes
      if (!own() || game.world.realm) { end(); return; } // you left: you take it with you
      if (game.playing?.() === false) { active.at += 16; active.spot.next += 16; } // (a battle or a panel stops its clock, roughly)
      if (now - active.at > TREAT.wait * 1000) { toast(TREAT_WORDS.none); end(); }
    },
    // a reload or a new game: a treat still down is picked up again
    reset() { end(); },
    get active() { return !!active; },
    info() { return active ? { tint: active.tint, x: active.spot.x, y: active.spot.y, z: active.spot.z, eaten: !!active.eatenAt, waited: (performance.now() - active.at) / 1000 } : null; },
  };
  return api;
}
