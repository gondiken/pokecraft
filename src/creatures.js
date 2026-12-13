// Wild creatures roaming the world: spawning, wandering AI and targeting.
import * as THREE from 'three';
import { B, BLOCKS, isSolid } from './blocks.js';
import { WORLD_H, WATER_LEVEL } from './world.js';
import { SPECIES, SPAWNS, makeCreature, buildModel, animateModel, disposeModel } from './species.js';
import { buildGiftWrap, giftPaperOf } from './shapes.js'; // T44
import { condOf, condOk, afterOk, goldenHour, isEvening, TOGETHER_RANGE, HOME_RANGE } from './spawnrules.js';
import { Disguise } from './disguise.js';
import { sound } from './sound.js';
import { hash32 } from './traits.js'; // T40a
import { sketchModel } from './sketch.js'; // T45
import { DIFFICULTY } from './difficulty.js'; // owner 2026-11-08: Easy / Hard move new wild creatures' levels

const MAX_WILD = 16;
const SING_RANGE = 18;
const NOTE_HEAD = new THREE.BoxGeometry(0.18, 0.14, 0.04);
const NOTE_STEM = new THREE.BoxGeometry(0.04, 0.34, 0.04).translate(0.07, 0.17, 0);
const GROUND = new Set([B.GRASS, B.DIRT, B.SAND, B.STONE, B.SNOW, B.COBBLE, B.ICE, B.GRAVEL, B.MUD, B.SANDSTONE]);

/* ==== T36 parkour ==== */
// A gait owns a creature's movement instead of the wander walk (species field `gait`). 'hopaway' (Parkour): it sits
// still until you come near, then hops a few blocks away from you; after `tiredAfter` hops (or when it is cornered) it is
// out of breath for `tired` seconds, and then you can walk into it to battle. Hops are closed form (time based).
// notice/noticeUp: how close (blocks, sideways / up and down) you must be; hops: distances tried (3 then 2); time/arc: one
// hop's seconds and height; up/down: the most it climbs / drops (never off a cliff); leap: how far a creature on a perch
// may jump down, to the natural ground; leash: how far from where it spawned; angles: degrees off straight away tried in order.
export const GAITS = {
  hopaway: { notice: 6, noticeUp: 8, hops: [3, 2], time: 0.45, arc: 0.9, pause: 0.35, tiredAfter: 3, tired: 8,
    up: 1, down: 2, leap: 8, leash: 14, angles: [0, 35, -35, 70, -70, 110, -110], bump: true },
};
// A perch is a spot that stands this much above the natural ground (treetops, roofs, pillars; never hills).
const PERCH_UP = 3;
const TIRED_RANGE = 12;
/* ==== end of T36 parkour ==== */
/* ==== T37 ninja ==== */
// 'blink' (Ninja): it stands still and watches you. Come at it FAST (sprinting, riding: the distance to you shrinks by
// more than `fast` blocks a second) within `notice` and it vanishes in a puff of smoke and pops up `dists` blocks away
// (on a free spot at most `up` higher / `down` lower: never in water, a gym, a wall or off a cliff). Walk up slowly and
// it lets you come: walk into it to battle. After `tiredAfter` blinks (or when it has nowhere to go) it is out of breath
// for `tired` seconds. `gone`: seconds it stays invisible; `teleport`: a faster "approach" is a teleport, not you running.
// Everything is closed form and uses no Math.random (the spot comes from fixed angles), so tests can replay it.
Object.assign(GAITS, {
  blink: { notice: 8, noticeUp: 6, fast: 5.2, teleport: 15, dists: [6, 5, 7, 4], gone: 0.45, pause: 0.6, tiredAfter: 3, tired: 10,
    up: 2, down: 3, leash: 16, angles: [0, 40, -40, 80, -80, 120, -120], bump: true },
});
const PUFF_TIME = 0.6, PUFF_N = 7;
const PUFF_GEO = new THREE.BoxGeometry(0.28, 0.28, 0.28);
/* ==== end of T37 ninja ==== */
/* ==== T40c racer ==== */
// 'dash' (Racer): it sits still watching you. Come within `notice` and it revs (shakes for `rev` s), then zooms away from you in a
// straight line (`dists` blocks tried in order, at `speed` blocks/s: faster than you can sprint), stops and looks back. After
// `tiredAfter` dashes (or when it has no straight way out) it is out of breath for `tired` s: walk into it to battle. The line
// is checked cell by cell (never into water, a gym, a wall or off a ledge; no squeezing through a diagonal gap) and the dash is
// closed form, so any frame rate lands on the same cell. No Math.random: the way out is chosen from fixed angles.
Object.assign(GAITS, {
  dash: { notice: 7, noticeUp: 4, rev: 0.3, dists: [9, 7, 5], speed: 13, pause: 0.5, tiredAfter: 3, tired: 9,
    up: 1, down: 1, drop: 2, leash: 20, angles: [0, 25, -25, 50, -50, 80, -80, 120, -120], bump: true },
});
/* ==== end of T40c racer ==== */
/* ==== T40a tiny ==== */
// 'peek' (Tiny): it never moves; it sits in its nook (a cup, a flower, under a leaf). Far away (more than `notice` sideways or
// `noticeUp` up / down) it is only seen while it peeks: `show` seconds out of every `every`, each creature at its own phase.
// Within `notice` it stays out and faces you; when you step away it stays out for `keep` more seconds. Walk into it to battle.
Object.assign(GAITS, {
  peek: { notice: 4.5, noticeUp: 3, every: 4.5, show: 1.4, keep: 3, bump: true },
});
/* ==== end of T40a tiny ==== */

/* ==== T42 portal ==== */
// 'pop' (Portal): every `every` s (each creature at its own phase, from its uid) a small teal swirl opens under it, it sinks in (`sink` s)
// and pops out of a second swirl `dists` blocks away on the same floor (`gap` s later, `rise` s to come up). The spot is chosen from fixed
// angles by a hash of the uid and the cycle number (no Math.random), on a world.walk floor with air for body and head, at most 1 up / 1
// down, within `leash` of where it spawned. While it is inside it is hidden and cannot be picked. It never reacts to you, and a bump never
// battles (E / a tap does).
Object.assign(GAITS, { pop: { every: 5, sink: 0.4, gap: 0.3, rise: 0.4, dists: [4, 3, 5, 6], leash: 12 } });
/* ==== end of T42 portal ==== */
/* ==== T44 surprise ==== */
// 'gift' (Surprise): a wild one starts wrapped in a gift box (shapes.js buildGiftWrap) and never moves. The box wobbles now and then and,
// within `near`, hops and giggles; it never runs away. Opening it (E, a click or a tap = the battle start; walking into it only
// notices) pops the lid and shows the creature. Closed form in w.t, no Math.random.
Object.assign(GAITS, {
  gift: { near: 3, wobbleEvery: 3.2, wobble: 0.5, bump: true },
});
/* ==== end of T44 surprise ==== */
/* ==== T49 knight ==== */
// 'sentry' (Knight): it marches a short straight line (the longest free run of walkable cells, at most `run`, along x or z through
// its spawn cell; the uid hash breaks ties) back and forth at `speed`, with a smart `turn` s about-turn at each end, like a guard on
// the castle walls. Within `notice` of you it stops, turns to face you and stands to attention. Closed form in w.t, no Math.random;
// a bump never battles (E / a tap does).
Object.assign(GAITS, { sentry: { notice: 4, speed: 1.2, turn: 0.6, run: 5, bump: true } });
/* ==== end of T49 knight ==== */
/* ==== Bubble ==== */
// 'float' (Bubble): a wild one floats `lift` above its nook inside its own big soap bubble, bobbing (`bob`, `speed`) and turning to
// look at you within `notice`. It never walks. Walking into the bubble only makes it wobble (`bump`: E, a click or a tap battles);
// the battle pops the bubble (Wild.reveal) and the creature drops to the ground. Closed form in w.t, no Math.random.
Object.assign(GAITS, { float: { lift: 0.7, bob: 0.15, speed: 1.6, notice: 6, bump: true } });
/* ==== end of Bubble ==== */
/* ==== Gravity ==== */
// 'orbit' (Gravity, Cube Planets): a wild one circles slowly round the spot it came out at (radius `r`, `speed` rad/s, each one at its own
// phase from its uid) on top of its little planet, like a moon round a planet. Within `notice` of you it stops and turns to look at you
// (its clock waits). It never walks off the face. Closed form in its own clock, no Math.random; a bump never battles (E / a tap does).
Object.assign(GAITS, { orbit: { r: 1.1, speed: 0.55, notice: 4.5, bump: true } });
/* ==== end of Gravity ==== */
/* ==== Mirror ==== */
// 'mimic' (Mirror): within `notice` of you a wild one copies you the other way round: it stands where your reflection would be in a mirror
// halfway between you and its home (the plane is fixed when you come within range: step left and it steps its right, step toward it and it
// steps toward you, so walking straight at it you meet in the middle), at most `leash` from home, only over floor with air above it, and
// never closer to you than `stop`. It walks at `speed`; `forget` s after you leave it goes back home (at `back`) and drops the plane. It
// always faces you. Closed form in the player's place and dt, no Math.random; a bump never battles (E / a tap does).
Object.assign(GAITS, { mimic: { notice: 7, leash: 4, speed: 4.2, back: 2, stop: 0.8, forget: 1.5, turn: 6, bump: true } });
/* ==== end of Mirror ==== */

export class Wild {
  constructor(data, model, pos) {
    this.data = data;
    this.model = model;
    this.pos = pos;
    this.heading = Math.random() * Math.PI * 2;
    this.mode = 'idle';
    this.life = 60 + Math.random() * 60; // seconds before it wanders off (see CreatureManager.update)
    this.timer = Math.random() * 2;
    this.t = Math.random() * 10;
    this.frozen = false;
    this.disguise = null; // Camo creatures wear one until they are hit (see CreatureManager.spawnAt)
    this.popT = -1;
    this.home = { x: pos.x, z: pos.z }; // T36: where it spawned (the gait leash)
    this.hidden = false; this.keepT = 0; // T40a: a peeking Tiny creature that is out of sight
    this.hop = null; this.hops = 0; this.tired = 0; this.pause = 0; this.touching = false; // T36 gait state
    model.userData.wild = this;
  }
  get species() { return SPECIES[this.data.species]; }
  // Camo creatures never walk, not even after they pop out.
  get still() { return !!this.species.disguise; }
  // Drops the disguise and pops out of it. Returns the block's name, or null if there was no disguise.
  reveal() {
    if (this.wrapped) return this.unwrap(); // T44: a wrapped Surprise creature (the gift box)
    if (this.bubbled) return this.popBubble(); // the Bubble Well: its bubble pops (the battle says "A wild ... appeared!")
    const d = this.disguise;
    if (!d) return null;
    const name = BLOCKS[d.block].name;
    d.dispose();
    this.disguise = null;
    const root = this.model.userData.parts.root;
    root.visible = true;
    root.scale.setScalar(0.3);
    this.popT = 0;
    sound.play('popout');
    return name;
  }
  /* ==== T44 surprise ==== */
  // The lid pops off the gift box: the box goes (the manager puffs confetti), the creature pops in. Returns { gift: true }.
  unwrap() {
    const box = this.wrapBox;
    this.wrapped = false;
    if (box) { box.parent?.remove(box); this.wrapBox = null; this.unwrapped?.(this, box); }
    const root = this.model.userData.parts.root;
    root.visible = true;
    root.scale.setScalar(0.3);
    this.popT = 0;
    sound.play('giftopen');
    return { gift: true };
  }
  /* ==== end of T44 surprise ==== */
  /* ==== Bubble ==== */
  // The soap bubble round a floating Bubble creature pops and the creature drops to the ground. Returns null (no disguise words).
  popBubble() {
    this.bubbled = false;
    if (this.bubble) { this.bubble.parent?.remove(this.bubble); this.bubble.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); this.bubble = null; }
    this.model.position.copy(this.pos);
    sound.play('soappop');
    return null;
  }
  /* ==== end of Bubble ==== */
  face(target) { this.heading = Math.atan2(target.x - this.pos.x, target.z - this.pos.z); }
}

export class CreatureManager {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.list = [];
    this.spawnTimer = 0;
    this.levelBonus = 0; // wild creatures get stronger after 16 badges (or the Champion title)
    this.notes = [];
    this.weather = null; // set by main.js: boosts spawn weights (see weights)
    this.env = null; // set by main.js: { time: () => game.time, friends: () => [positions of other players] }
    this.viewer = null; // the player's position, for blinks
    this.onBump = null; // main.js: the player walked into a disguised creature
    this.onTired = null; // main.js (T36): a Parkour creature is out of breath: walk into it
    this.onBlink = null; this.puffs = []; // T37: a Ninja creature blinked away (main.js: a tip); its smoke puffs
    this.raycaster = new THREE.Raycaster();
    this.gifts = []; // T44: opened gift boxes lying about for a few seconds
  }

  setWorld(world) {
    this.clear();
    this.world = world;
  }

  clear() {
    for (const w of [...this.list]) this.remove(w);
    this.clearPuffs(); // T37
    this.clearGifts(); // T44
  }

  // T31: a realm has its own spawn tables (world.realm.spawns); the main world uses SPAWNS.
  table(biome) { return this.world?.realm?.spawns[biome] ?? SPAWNS[biome] ?? []; }

  biomeAt(x, z) {
    if (this.world.realm) return this.world.biome(x, z); // T31 (T40: a realm terrain may give zones, see world.realmBiome)
    if (this.world.surface(x, z).id === B.WATER) return 'water';
    return this.world.biome(x, z);
  }

  // Turns the old boolean `night` argument into a context.
  static asCtx(x) { return typeof x === 'object' && x ? x : { night: !!x }; }

  // What spawn conditions look at: time of day, the golden hour, other players close by.
  context(playerPos, night = false, under = false) {
    const env = this.env;
    return {
      night, under,
      golden: under || !env ? null : goldenHour(env.time()),
      evening: !!env && isEvening(env.time()),
      homes: !env?.homes ? [] : env.homes().filter(h => Math.hypot(h.x - playerPos.x, h.z - playerPos.z) <= HOME_RANGE),
      friendsNear: !!env && env.friends().some(p => Math.hypot(p.x - playerPos.x, p.z - playerPos.z) <= TOGETHER_RANGE),
      // T36: a function (the search only runs when the 'high' condition is rolled); none underground, in a realm or without env
      perch: under || !env || this.world?.realm ? null : () => this.perchNear(playerPos),
      nook: this.world?.nooks?.length ? () => this.nookNear(playerPos) : null, // T40a
      spot: this.world?.spawnSpot ? arg => this.world.spawnSpot(arg, playerPos) : null, // chapter 3: a world's own named spots ('near:<arg>')
      allCrumbs: !!this.world?.allCrumbs, // T40a.5 (set by the Giant House's live part)
      after: this.env?.after ?? null, // owner 2026-10-27: a Picture World's rare creatures wait for your progress there (wildafter.js)
    };
  }

  count(cond) { return this.list.filter(w => w.when === cond).length; }

  // Spawn table entries with their weights, after the weather's boosts: [[entry, weight], ...].
  // Conditions with a `share` (dawn, dusk, together) are not here: pickEntry draws them separately.
  weights(biome, ctx) {
    ctx = CreatureManager.asCtx(ctx);
    const wx = this.weather;
    return this.table(biome).filter(([, , when, after]) => condOk(when, ctx) && afterOk(after, ctx) && !condOf(when)?.share)
      .map(e => [e, e[1] * (wx ? wx.boost(biome, SPECIES[e[0]].type) : 1)]);
  }

  pickFrom(table) {
    if (!table.length) return [null, null]; // everything waits for a condition (a Picture World's rare ones: wildafter.js)
    const total = table.reduce((a, [, w]) => a + w, 0);
    let r = Math.random() * total;
    for (const [e, w] of table) if ((r -= w) < 0) return [e[0], e[2]];
    return [table[0][0][0], table[0][0][2]];
  }

  // Returns [species, when] where when is a condition name ('day', 'night', 'dawn', ...) or undefined (any time).
  pickEntry(biome, ctx) {
    ctx = CreatureManager.asCtx(ctx);
    const wx = this.weather;
    const done = new Set();
    for (const e of this.table(biome)) {
      const cond = e[2];
      const def = condOf(cond);
      if (!def?.share || done.has(cond)) continue;
      done.add(cond);
      if (!condOk(cond, ctx) || this.count(cond) >= (def.max ?? Infinity)) continue;
      const share = typeof def.share === 'function' ? def.share(ctx, cond.split(':')[1]) : def.share;
      if (Math.random() >= share) continue;
      const table = this.table(biome).filter(x => x[2] === cond && afterOk(x[3], ctx)).map(x => [x, x[1] * (wx ? wx.boost(biome, SPECIES[x[0]].type) : 1)]);
      if (!table.length) continue;
      return this.pickFrom(table);
    }
    return this.pickFrom(this.weights(biome, ctx));
  }

  pickSpecies(biome, ctx) { return this.pickEntry(biome, ctx)[0]; }

  // Ground height a creature should stand at for column (x, z), or null if not walkable.
  groundY(x, z, sp) {
    const xi = Math.floor(x), zi = Math.floor(z);
    if (xi < 1 || zi < 1 || xi >= this.world.W - 1 || zi >= this.world.D - 1) return null;
    const s = this.world.surface(xi, zi);
    const airborne = sp.flies || sp.floats;
    if (s.id === B.WATER) { const sunk = this.world.sunkenY?.(x, z, sp); if (sunk !== undefined) return sunk; return sp.swims || airborne ? WATER_LEVEL + 0.55 : null; } // T41: the Sunken City's guardians stand on the city floor under the water
    if (sp.waterOnly) return null; // fish stay in the water
    // Only walk on natural ground (not trees, cacti, gyms or other buildings).
    if (!(this.world.walk ?? GROUND).has(s.id)) return airborne ? s.y + 1 : null;
    return s.y + 1;
  }

  trySpawn(center, spawnPoint, night, near = null) {
    const ctx = CreatureManager.asCtx(night);
    const angle = Math.random() * Math.PI * 2;
    // Some close by (so a small place like a peak gets its own creatures), most a bit further out. near: [min, max] (a treat's visitor)
    const dist = near ? near[0] + Math.random() * (near[1] - near[0]) : Math.random() < 0.4 ? 9 + Math.random() * 8 : 14 + Math.random() * 22;
    const x = Math.floor(center.x + Math.cos(angle) * dist);
    const z = Math.floor(center.z + Math.sin(angle) * dist);
    if (x < 2 || z < 2 || x >= this.world.W - 2 || z >= this.world.D - 2) return;
    const biome = this.biomeAt(x, z);
    if (!biome) return;
    if (!this.table(biome).length) return; // T38a: a realm with no wild creatures (the Swirl)
    const [species, when] = this.pickEntry(biome, ctx);
    if (!species) return;
    // A condition with a `place` (near a home) says where the creature appears.
    if (this.spawnPlaced(species, when, ctx, spawnPoint)) return;
    const sp = SPECIES[species];
    const y = this.groundY(x + 0.5, z + 0.5, sp);
    if (y === null) return;
    this.spawnAt(species, x, y, z, { when, level: this.wildLevel(x, z, spawnPoint, sp) });
  }

  // A condition with a `place` (a home visitor) says where the creature appears. Returns true when `when` has a place
  // (spawned or not), so the caller does not look for a spot of its own. Used by trySpawn and trySpawnCave (T22).
  spawnPlaced(species, when, ctx, spawnPoint) {
    const place = condOf(when)?.place;
    if (!place) return false;
    const at = place(ctx, when.split(':')[1]);
    if (at) this.spawnAt(species, at.x, at.y, at.z, { when, indoor: !condOf(when).outdoor, level: this.wildLevel(at.x, at.z, spawnPoint, SPECIES[species]) });
    return true;
  }

  // Further from the spawn point = tougher creatures (extra: cave creatures get +3).
  wildLevel(x, z, spawnPoint, sp, extra = 0) {
    const far = Math.hypot(x - spawnPoint.x, z - spawnPoint.z);
    const rare = sp.baseXp > 100 ? 3 : 0;
    const lv = Math.min((this.world?.realm?.levelCap ?? 40) + this.levelBonus, Math.max(2, Math.floor(1 + far / 10 + rare + Math.random() * 3) + this.levelBonus + (this.world?.realm?.levelBonus ?? 0)) + extra); // T35: a realm may toughen its wild creatures
    return DIFFICULTY.current.wildLevel(lv);
  }

  // Puts a creature at the world cell (x, y, z) (y = the standing height, an integer for Camo creatures).
  // Camo creatures (species.disguise) are dressed as the local block: no spawn (null) if there is no room
  // for it or the block is not around. Never changes the world. Returns the Wild, or null.
  spawnAt(species, x, y, z, { when, cave = false, indoor = false, level = 5 } = {}) {
    const d = SPECIES[species].disguise;
    const size = d ? d.size || 1 : 0;
    let block = null;
    if (d) {
      x = Math.floor(x); y = Math.round(y); z = Math.floor(z);
      if (!Disguise.fits(this.world, x, y, z, size, size)) return null;
      block = Disguise.pick(this.world, x, y, z, d.blocks);
      if (block === null) return null;
    }
    const tint = this.nextTint ?? null; this.nextTint = null; // owner 2026-12-13: a treat's visitor comes in the treat's colour (a look only)
    const model = buildModel(species, undefined, tint != null ? { tint } : null);
    sketchModel(model); // T45: pencil in the Sketchbook
    const pos = d ? new THREE.Vector3(x + size / 2, y, z + size / 2) : new THREE.Vector3(x + 0.5, y, z + 0.5);
    const wild = new Wild(makeCreature(species, level), model, pos);
    if (tint != null) { wild.data.tint = tint; wild.treat = true; }
    wild.when = when;
    if (cave) wild.cave = true;
    if (indoor) wild.indoor = true; // T22: a home visitor walks on the floor like a cave creature, under any roof
    if (d) {
      wild.heading = 0;
      wild.size = size;
      wild.disguise = new Disguise(this.world, block, { w: size });
      wild.disguise.setLight(x, y, z);
      model.add(wild.disguise.group);
      model.userData.parts.root.visible = false;
    }
    model.position.copy(pos);
    if (SPECIES[species].gait === 'gift') this.wrapGift(wild); // T44: starts wrapped in a gift box
    if (SPECIES[species].gait === 'float') this.bubbleUp(wild); // the Bubble Well: starts inside a soap bubble
    this.scene.add(model);
    this.list.push(wild);
    this.onSpawn?.(wild);
    return wild;
  }

  /* ==== T36 parkour ==== */
  // A perch at column (x, z): { x, y, z } = the air cell to stand in, or null. Something stands on the land (3+ above the
  // natural ground: treetops, tall cacti, roofs, pillars; hills never count); ground blocks only count when the player
  // built them (a gym builder's slopes and frozen lakes do not); never water, a gym or tower, or a realm.
  isPerch(x, z) {
    const world = this.world;
    if (!world || world.realm || x < 1 || z < 1 || x >= world.W - 1 || z >= world.D - 1) return null;
    const s = world.surface(x, z);
    if (s.y < 0 || s.id === B.WATER || !isSolid(s.id)) return null;
    if (s.y - world.ground[x + z * world.W] < PERCH_UP) return null;
    if (GROUND.has(s.id) && !world.edits.has(world.index(x, s.y, z))) return null;
    if (s.y + 2 >= WORLD_H || world.fenced(x, s.y + 1, z)) return null;
    return { x, y: s.y + 1, z };
  }

  // Up to 16 random columns 8-24 blocks from the player (close enough to see, not in your face): the first perch, or null.
  perchNear(pos) {
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2, d = 8 + Math.random() * 16;
      const at = this.isPerch(Math.floor(pos.x + Math.cos(a) * d), Math.floor(pos.z + Math.sin(a) * d));
      if (at) return at;
    }
    return null;
  }
  /* ==== end of T36 parkour ==== */

  // Cave creatures: a standing place underground near the player (air with floor below and room above).
  trySpawnCave(center, spawnPoint, night = false) {
    const world = this.world;
    const angle = Math.random() * Math.PI * 2, dist = 5 + Math.random() * 13;
    const ctx = CreatureManager.asCtx(night);
    if (!this.table('cave').length) return; // T38a
    const [species, when] = this.pickEntry('cave', ctx);
    if (!species) return;
    if (this.spawnPlaced(species, when, ctx, spawnPoint)) return; // a home visitor (T22): appears in its home
    const x = Math.floor(center.x + Math.cos(angle) * dist), z = Math.floor(center.z + Math.sin(angle) * dist);
    if (x < 2 || z < 2 || x >= this.world.W - 2 || z >= this.world.D - 2) return;
    const y0 = Math.floor(center.y) + Math.floor(Math.random() * 11) - 5;
    const ground = world.ground[x + z * world.W];
    for (let y = Math.min(y0 + 4, WORLD_H - 3); y >= Math.max(1, y0 - 6); y--) {
      if (world.get(x, y, z) !== B.AIR || world.get(x, y + 1, z) !== B.AIR) continue;
      const below = world.get(x, y - 1, z);
      if (below === B.AIR || below === B.WATER || !isSolid(below)) continue;
      if (world.skyAt(x, y, z) >= 0.5 || y >= ground - 2) continue;
      const sp = SPECIES[species];
      if (sp.waterOnly) return;
      this.spawnAt(species, x, y, z, { when, cave: true, level: this.wildLevel(x, z, spawnPoint, sp, 3) });
      return;
    }
  }

  // Where a cave creature may stand at (x, z), near height fromY: { y, ceiling } or null.
  // underOnly = false (home visitors): a floor under the open sky or a roof is fine too.
  caveGroundY(x, z, fromY, underOnly = true) {
    const world = this.world;
    const xi = Math.floor(x), zi = Math.floor(z);
    if (xi < 1 || zi < 1 || xi >= this.world.W - 1 || zi >= this.world.D - 1) return null;
    const ground = world.ground[xi + zi * world.W];
    for (let y = Math.floor(fromY) + 1; y >= Math.floor(fromY) - 3; y--) {
      if (!isSolid(world.get(xi, y - 1, zi)) || world.get(xi, y, zi) !== B.AIR || isSolid(world.get(xi, y + 1, zi))) continue;
      if (underOnly && y >= ground - 1) return null;
      let ceiling = y + 6;
      for (let k = 1; k <= 6; k++) if (isSolid(world.get(xi, y + k, zi))) { ceiling = y + k; break; }
      return { y, ceiling };
    }
    return null;
  }

  // Owner 2026-12-13 (crafting recipe 7): a treat put down (`this.treat = { x, y, z, tint, next }`, treats.js) asks for a visitor every
  // TREAT.every s: an ordinary spawn try round it, by the usual tables and conditions of that place and time (so only a creature that
  // could appear there then comes), which comes in the treat's colour. -> calls onTreat(wild) once one came.
  treatStep(spawnPoint, ctx) {
    const t = this.treat;
    if (!t || t.done || performance.now() < (t.next ?? 0)) return;
    t.next = performance.now() + (t.every ?? 2) * 1000;
    if (this.list.length >= (this.world?.realm?.wild?.max ?? MAX_WILD)) { // room for it: the furthest one wanders off
      const free = this.list.filter(w => !w.frozen && !w.treat);
      if (free.length) this.remove(free.reduce((far, w) => (w.pos.distanceTo(t) > far.pos.distanceTo(t) ? w : far)));
    }
    const before = this.list.length, n = this.list.length;
    this.nextTint = t.tint;
    this.trySpawn(t, spawnPoint, ctx, [3, 7]);
    this.nextTint = null;
    if (this.list.length > before) { t.done = true; this.onTreat?.(this.list[n]); }
  }

  remove(wild) {
    this.list = this.list.filter(w => w !== wild);
    if (wild.wrapBox) { wild.model.remove(wild.wrapBox); wild.wrapBox = null; } // T44: the box's geometry is shared: never disposed
    wild.disguise?.dispose(); // first: disposeModel would free the world's shared block material
    this.scene.remove(wild.model);
    disposeModel(wild.model);
  }

  update(dt, playerPos, spawnPoint, night = false, under = this.world.underground(playerPos) || this.world.inLitRoom(playerPos)) {
    this.viewer = playerPos;
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      const wild = this.world?.realm?.wild; // owner 2026-10-27: Picture Worlds have fewer wild creatures, coming out more slowly
      this.spawnTimer = wild?.every ?? 0.6;
      const ctx = this.context(playerPos, night, under);
      if (this.list.length < (wild?.max ?? MAX_WILD)) {
        if (under) for (let i = 0; i < 4; i++) this.trySpawnCave(playerPos, spawnPoint, ctx);
        else this.trySpawn(playerPos, spawnPoint, ctx);
      }
      this.treatStep(spawnPoint, ctx);
      // Creatures wander off: when far away, after a while, or (for day- or night-only ones) when
      // the time of day changes. Never right next to the player, so nobody vanishes in front of you.
      for (const w of this.list) {
        if (w.frozen) continue;
        const d = w.pos.distanceTo(playerPos);
        const wrongTime = !condOk(w.when, ctx) || (!w.indoor && !!w.cave !== under);
        if (d > 60 || (d > 10 && (w.life <= 0 || wrongTime))) { this.remove(w); break; }
      }
    }
    for (const w of [...this.list]) {
      this.updateOne(w, dt);
      // Walking into a disguised creature finds it (otherwise you could walk through a "block").
      if (w.disguise && !w.frozen && this.onBump) {
        const half = w.size / 2 + 0.4, dy = playerPos.y - w.pos.y;
        if (Math.abs(playerPos.x - w.pos.x) < half && Math.abs(playerPos.z - w.pos.z) < half && dy >= 0 && dy < w.size + 1) this.onBump(w);
      }
      // T36: a gait creature (Parkour) starts a battle when you START touching it, so a fled battle does not restart at once.
      else if (GAITS[w.species.gait]?.bump && !w.frozen && this.onBump) {
        const dy = playerPos.y - w.pos.y;
        const touching = Math.abs(playerPos.x - w.pos.x) < 0.9 && Math.abs(playerPos.z - w.pos.z) < 0.9 && dy >= -1 && dy < 1.5;
        const start = touching && !w.touching && !w.hidden; // T40a: not while it hides
        w.touching = touching;
        if (start) this.onBump(w);
      }
      // Sound-type creatures sing now and then, so you can hear them before you see them.
      if (w.species.type === 'sound' && !w.frozen && (w.songTimer = (w.songTimer ?? Math.random() * 3) - dt) <= 0) {
        w.songTimer = 5 + Math.random() * 4;
        const d = w.pos.distanceTo(playerPos);
        if (d < SING_RANGE) {
          this.showNotes(w);
          this.onSing?.(w, Math.min(1, 1 - 0.4 * (d - 6) / (SING_RANGE - 6))); // full volume up close
        }
      }
    }
    this.updateNotes(dt);
    this.updatePuffs(dt); // T37
    this.updateGifts(dt); // T44
  }

  // Little glowing music notes that float up from a singing creature.
  showNotes(w) {
    for (let i = 0; i < 3; i++) {
      const note = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ color: [0x4fd8c4, 0xffd84a, 0xff8ac8][i], transparent: true });
      note.add(new THREE.Mesh(NOTE_HEAD, mat), new THREE.Mesh(NOTE_STEM, mat));
      note.position.set(w.pos.x + (i - 1) * 0.35, w.pos.y + 1.2, w.pos.z);
      this.scene.add(note);
      this.notes.push({ note, mat, t: -i * 0.25, x: (i - 1) * 0.35 });
    }
  }

  updateNotes(dt) {
    for (const n of this.notes) {
      n.t += dt;
      const k = Math.max(0, n.t) / 2;
      n.note.position.y += dt * 0.7;
      n.note.position.x += Math.sin(n.t * 5) * dt * 0.4;
      n.note.lookAt(n.note.position.x, n.note.position.y, n.note.position.z + 1);
      n.note.visible = n.t >= 0;
      n.mat.opacity = 1 - k;
    }
    for (const n of this.notes.filter(n => n.t >= 2)) {
      this.scene.remove(n.note);
      n.mat.dispose();
    }
    this.notes = this.notes.filter(n => n.t < 2);
  }

  updateOne(w, dt) {
    w.t += dt;
    w.life -= dt;
    const sp = w.species;
    if (w.popT >= 0) { // the little pop when a Camo creature jumps out of its disguise
      w.popT += dt;
      const k = Math.min(1, w.popT / 0.3);
      w.model.userData.parts.root.scale.setScalar(k < 0.7 ? 0.3 + (1.1 - 0.3) * (k / 0.7) : 1.1 - 0.1 * ((k - 0.7) / 0.3));
      if (k >= 1) w.popT = -1;
    }
    if (w.disguise) { // a block: only blinks
      w.disguise.update(dt, this.viewer);
      w.model.rotation.y = 0;
      return;
    }
    if (w.frozen || w.still) { // battling, or a Camo creature idling in place
      animateModel(w.model, w.t, false);
      w.model.rotation.y = w.heading;
      if (sp.gait) w.model.scale.set(1, 1, 1); // T36: no panting in a battle
      if (w.blink) this.endBlink(w); // T37: never stuck invisible
      if (w.dash) { w.dash = null; w.model.rotation.x = 0; } // T40c: a dash ends when the battle starts
      if (w.hidden) this.endPeek(w); // T40a
      if (w.pop) this.endPop(w); // T42
      return;
    }
    if (sp.gait) return this.updateGait(w, dt); // T36
    w.timer -= dt;
    if (w.timer <= 0) {
      if (w.mode === 'walk') { w.mode = 'idle'; w.timer = 1 + Math.random() * 3; }
      else { w.mode = 'walk'; w.heading = Math.random() * Math.PI * 2; w.timer = 1 + Math.random() * 3; }
    }
    if (w.mode === 'walk') {
      const speed = sp.flies ? 2.2 : 1.3;
      const nx = w.pos.x + Math.sin(w.heading) * speed * dt;
      const nz = w.pos.z + Math.cos(w.heading) * speed * dt;
      const floor = w.cave || w.indoor;
      const cave = floor ? this.caveGroundY(nx, nz, w.pos.y, !w.indoor) : null;
      const gy = floor ? cave && cave.y : this.groundY(nx, nz, sp);
      if (gy !== null && (sp.flies || sp.floats || gy - w.pos.y <= 1.1)) { w.pos.x = nx; w.pos.z = nz; }
      else w.heading += Math.PI * (0.5 + Math.random());
    }
    let target;
    if (w.cave || w.indoor) {
      const here = this.caveGroundY(w.pos.x, w.pos.z, w.pos.y, !w.indoor);
      target = here ? here.y : w.pos.y;
      if (here && (sp.flies || sp.floats)) target = Math.min(here.y + 1.2, here.ceiling - 1);
      if (here && sp.flies) target += Math.sin(w.t * 1.5) * 0.15;
    } else {
      target = this.groundY(w.pos.x, w.pos.z, sp) ?? w.pos.y;
      if (sp.flies) target += 1.2 + Math.sin(w.t * 1.5) * 0.25;
    }
    w.pos.y += (target - w.pos.y) * Math.min(1, dt * 10);
    w.model.position.copy(w.pos);
    w.model.rotation.y = w.heading;
    animateModel(w.model, w.t, w.mode === 'walk');
  }

  /* ==== T36 parkour ==== */
  // Where a hop from the cell (x0, y0, z0) to the column (cx, cz) lands: the standing y, or null. Never into water, at most
  // g.up up and g.down down; a creature on a perch may also drop up to g.leap, but only onto the natural ground.
  hopLanding(g, x0, y0, z0, cx, cz, perched) {
    const world = this.world;
    if (cx < 1 || cz < 1 || cx >= world.W - 1 || cz >= world.D - 1) return null;
    const lowest = y0 - (perched ? g.leap : g.down);
    for (let y = y0 + g.up; y >= Math.max(1, lowest); y--) {
      const here = world.get(cx, y, cz), below = world.get(cx, y - 1, cz);
      if (here === B.WATER || below === B.WATER) return null; // never into water
      if (here !== B.AIR || world.get(cx, y + 1, cz) !== B.AIR || !isSolid(below)) continue;
      if (y0 - y > g.down && y - 1 > world.ground[cx + cz * world.W]) return null; // a long drop: only down to the natural ground
      if (world.fenced(cx, y, cz)) return null;
      // the arc is free: the 1-2 columns between start and landing have room
      for (const f of [1 / 3, 2 / 3]) {
        const mx = Math.floor(x0 + (cx + 0.5 - x0) * f), mz = Math.floor(z0 + (cz + 0.5 - z0) * f);
        if ((mx === Math.floor(x0) && mz === Math.floor(z0)) || (mx === cx && mz === cz)) continue;
        const top = Math.max(y0, y);
        if (world.get(mx, top + 1, mz) !== B.AIR || world.get(mx, top + 2, mz) !== B.AIR) return null;
      }
      return y;
    }
    return null;
  }

  // The hop away from the player: { x, y, z } (cell centre) or null when cornered.
  chooseHop(w, g, p) {
    const x0 = Math.floor(w.pos.x), z0 = Math.floor(w.pos.z), y0 = Math.round(w.pos.y);
    let ax = w.pos.x - p.x, az = w.pos.z - p.z;
    const len = Math.hypot(ax, az);
    if (len < 0.01) { ax = Math.sin(w.heading); az = Math.cos(w.heading); } else { ax /= len; az /= len; }
    const here = Math.hypot(p.x - w.pos.x, p.z - w.pos.z);
    const perched = !!this.isPerch(x0, z0);
    for (const deg of g.angles) {
      const r = deg * Math.PI / 180, dx = ax * Math.cos(r) - az * Math.sin(r), dz = ax * Math.sin(r) + az * Math.cos(r);
      for (const dist of g.hops) {
        const cx = Math.floor(w.pos.x + dx * dist), cz = Math.floor(w.pos.z + dz * dist);
        if (cx === x0 && cz === z0) continue;
        if (Math.hypot(cx + 0.5 - w.home.x, cz + 0.5 - w.home.z) > g.leash) continue;
        if (Math.hypot(p.x - (cx + 0.5), p.z - (cz + 0.5)) < here) continue; // never towards you
        const y = this.hopLanding(g, w.pos.x, y0, w.pos.z, cx, cz, perched);
        if (y !== null) return { x: cx + 0.5, y, z: cz + 0.5 };
      }
    }
    return null;
  }

  // A creature with a gait (species.gait): it stands on leaves, roofs and pillars, so it uses no ground lookups.
  updateGait(w, dt) {
    if (w.species.gait === 'blink') return this.updateBlink(w, dt); // T37
    if (w.species.gait === 'dash') return this.updateDash(w, dt); // T40c
    if (w.species.gait === 'peek') return this.updatePeek(w, dt); // T40a
    if (w.species.gait === 'pop') return this.updatePop(w, dt); // T42
    if (w.species.gait === 'gift') return this.updateGift(w, dt); // T44
    if (w.species.gait === 'sentry') return this.updateSentry(w, dt); // T49
    if (w.species.gait === 'float') return this.updateFloat(w, dt); // the Bubble Well
    if (w.species.gait === 'orbit') return this.updateOrbit(w, dt); // Cube Planets
    if (w.species.gait === 'mimic') return this.updateMimic(w, dt); // the Mirror Palace
    const g = GAITS[w.species.gait], p = this.viewer, model = w.model;
    let moving = false, panting = false;
    const dx = p ? p.x - w.pos.x : 0, dz = p ? p.z - w.pos.z : 0, dist = Math.hypot(dx, dz);
    if (w.hop) { // the hop is closed form: any dt lands exactly on the cell
      const h = w.hop;
      h.t += dt;
      const k = Math.min(1, h.t / g.time), arc = g.arc + Math.max(0, h.to.y - h.from.y);
      w.pos.set(h.from.x + (h.to.x - h.from.x) * k, h.from.y + (h.to.y - h.from.y) * k + 4 * arc * k * (1 - k), h.from.z + (h.to.z - h.from.z) * k);
      moving = true;
      if (k >= 1) {
        w.pos.set(h.to.x, h.to.y, h.to.z);
        w.hop = null;
        w.pause = g.pause;
        if (++w.hops >= g.tiredAfter) this.getTired(w, g, dist);
      }
    } else if (w.tired > 0) {
      w.tired -= dt;
      panting = true;
      if (w.tired <= 0) { w.tired = 0; w.hops = 0; panting = false; }
    } else if (p) {
      w.pause = Math.max(0, w.pause - dt);
      const near = dist <= g.notice && Math.abs(p.y - w.pos.y) <= g.noticeUp;
      if (near) {
        const want = Math.atan2(dx, dz);
        if (w.pause > 0) w.heading = want; // it looks back at you between hops
        else {
          const to = this.chooseHop(w, g, p);
          if (!to) this.getTired(w, g, dist); // cornered: it gives up
          else {
            w.hop = { from: w.pos.clone(), to, t: 0 };
            w.heading = Math.atan2(to.x - w.pos.x, to.z - w.pos.z);
          }
        }
      } else if (dist < g.notice * 3) { // idle: slowly turns to look at you
        let d = Math.atan2(dx, dz) - w.heading;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        w.heading += Math.sign(d) * Math.min(Math.abs(d), dt * 2);
      }
    }
    if (panting) {
      const s = Math.abs(Math.sin(w.t * 10));
      model.scale.set(1 + 0.03 * s, 1 - 0.06 * s, 1 + 0.03 * s);
    } else if (model.scale.x !== 1 || model.scale.y !== 1) model.scale.set(1, 1, 1);
    model.position.copy(w.pos);
    model.rotation.y = w.heading;
    animateModel(model, w.t, moving);
  }

  getTired(w, g, dist) {
    w.tired = g.tired;
    w.hop = null;
    if (dist <= TIRED_RANGE) this.onTired?.(w);
  }
  /* ==== end of T36 parkour ==== */

  /* ==== T37 ninja ==== */
  // Where a blink to the column (cx, cz) lands, from standing height y0: the standing y, or null. Air for the body and the
  // head, something solid to stand on, no water, no gym, at most g.up higher and g.down lower (so never off a cliff).
  blinkLanding(g, y0, cx, cz) {
    const world = this.world;
    if (cx < 1 || cz < 1 || cx >= world.W - 1 || cz >= world.D - 1) return null;
    for (let y = Math.min(y0 + g.up, WORLD_H - 3); y >= Math.max(1, y0 - g.down); y--) {
      const here = world.get(cx, y, cz), below = world.get(cx, y - 1, cz);
      if (here === B.WATER || below === B.WATER) return null;
      if (here !== B.AIR || world.get(cx, y + 1, cz) !== B.AIR || !isSolid(below)) continue;
      return world.fenced(cx, y, cz) ? null : y;
    }
    return null;
  }

  // The spot it blinks to: { x, y, z } (a cell centre) away from the player, or null when there is none. Fixed angles
  // and distances; every other blink tries the angles mirrored, so it zigzags instead of running in a line.
  chooseBlink(w, g, p) {
    const x0 = Math.floor(w.pos.x), z0 = Math.floor(w.pos.z), y0 = Math.round(w.pos.y);
    let ax = w.pos.x - p.x, az = w.pos.z - p.z;
    const len = Math.hypot(ax, az);
    if (len < 0.01) { ax = Math.sin(w.heading); az = Math.cos(w.heading); } else { ax /= len; az /= len; }
    const here = Math.hypot(p.x - w.pos.x, p.z - w.pos.z), flip = w.hops % 2 ? -1 : 1;
    for (const deg of g.angles) {
      const r = flip * deg * Math.PI / 180, dx = ax * Math.cos(r) - az * Math.sin(r), dz = ax * Math.sin(r) + az * Math.cos(r);
      for (const dist of g.dists) {
        const cx = Math.floor(w.pos.x + dx * dist), cz = Math.floor(w.pos.z + dz * dist);
        if (cx === x0 && cz === z0) continue;
        if (Math.hypot(cx + 0.5 - w.home.x, cz + 0.5 - w.home.z) > g.leash) continue;
        if (Math.hypot(p.x - (cx + 0.5), p.z - (cz + 0.5)) < here + 1) continue; // always further from you
        const y = this.blinkLanding(g, y0, cx, cz);
        if (y !== null) return { x: cx + 0.5, y, z: cz + 0.5 };
      }
    }
    return null;
  }

  // The Ninja walk. w.closing = how fast you are coming closer (blocks / s; a jump of more than g.teleport is ignored).
  updateBlink(w, dt) {
    const g = GAITS.blink, p = this.viewer, model = w.model;
    const dx = p ? p.x - w.pos.x : 0, dz = p ? p.z - w.pos.z : 0, dist = Math.hypot(dx, dz);
    let closing = 0;
    if (p && w.lastDist != null && dt > 0) closing = (w.lastDist - dist) / dt;
    if (closing > g.teleport) closing = 0;
    w.lastDist = p ? dist : null;
    w.closing = closing;
    let panting = false;
    if (w.blink) { // gone in the smoke: it shows up again after g.gone seconds
      w.blink.t += dt;
      if (w.blink.t >= g.gone) {
        this.endBlink(w);
        w.pause = g.pause;
        if (++w.hops >= g.tiredAfter) this.getTired(w, g, dist);
      }
    } else if (w.tired > 0) {
      w.tired -= dt;
      panting = true;
      if (w.tired <= 0) { w.tired = 0; w.hops = 0; panting = false; }
    } else if (p) {
      w.pause = Math.max(0, w.pause - dt);
      const near = dist <= g.notice && Math.abs(p.y - w.pos.y) <= g.noticeUp;
      if (near && closing >= g.fast && w.pause <= 0) {
        const to = this.chooseBlink(w, g, p);
        if (!to) this.getTired(w, g, dist); // nowhere to go: it gives up
        else {
          this.puff(w.pos);
          w.blink = { t: 0, from: w.pos.clone() };
          w.pos.set(to.x, to.y, to.z);
          w.lastDist = Math.hypot(p.x - w.pos.x, p.z - w.pos.z);
          model.visible = false;
          this.onBlink?.(w);
        }
      }
      if (dist < g.notice * 3) { // it turns to watch you
        let d = Math.atan2(dx, dz) - w.heading;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        w.heading += Math.sign(d) * Math.min(Math.abs(d), dt * 3);
      }
    }
    if (panting) {
      const s = Math.abs(Math.sin(w.t * 10));
      model.scale.set(1 + 0.03 * s, 1 - 0.06 * s, 1 + 0.03 * s);
    } else if (model.scale.x !== 1 || model.scale.y !== 1) model.scale.set(1, 1, 1);
    model.position.copy(w.pos);
    model.rotation.y = w.heading;
    animateModel(model, w.t, false);
  }

  // Back from the smoke: visible again at its new spot, with a puff, facing the player.
  endBlink(w) {
    w.blink = null;
    w.model.visible = true;
    if (this.viewer) w.heading = Math.atan2(this.viewer.x - w.pos.x, this.viewer.z - w.pos.z);
    this.puff(w.pos);
  }

  // A small puff of smoke: PUFF_N grey cubes that swell, drift up and fade in PUFF_TIME s (closed form, no random).
  puff(at, { color = 0xd8d4e4, sound: snd = 'smokepuff' } = {}) { // T40c: optional colour and sound (null = silent)
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false });
    const g = new THREE.Group();
    for (let i = 0; i < PUFF_N; i++) g.add(new THREE.Mesh(PUFF_GEO, mat));
    g.position.set(at.x, at.y, at.z);
    this.scene.add(g);
    this.puffs.push({ g, mat, t: 0 });
    if (this.viewer && Math.hypot(this.viewer.x - at.x, this.viewer.z - at.z) < 20 && snd) sound.play(snd);
  }

  updatePuffs(dt) {
    for (const f of this.puffs) {
      f.t += dt;
      const k = Math.min(1, f.t / PUFF_TIME);
      f.g.children.forEach((c, i) => {
        const a = (i / PUFF_N) * Math.PI * 2, r = 0.15 + 0.55 * k;
        c.position.set(Math.cos(a) * r, 0.2 + (i % 3) * 0.25 + 0.5 * k, Math.sin(a) * r);
        c.scale.setScalar(0.6 + 1.2 * k);
      });
      f.mat.opacity = 0.9 * (1 - k);
    }
    for (const f of this.puffs.filter(f => f.t >= PUFF_TIME)) { this.scene.remove(f.g); f.mat.dispose(); }
    this.puffs = this.puffs.filter(f => f.t < PUFF_TIME);
  }

  clearPuffs() {
    for (const f of this.puffs) { this.scene.remove(f.g); f.mat.dispose(); }
    this.puffs = [];
  }
  /* ==== end of T37 ninja ==== */

  /* ==== T40c racer ==== */
  // The straight line a dash takes: an array of cell centres { x, y, z } (one per cell crossed) or null when any step is not
  // valid. From the creature's cell, direction (ax, az) (unit), `dist` steps. Each column: a standing y within g.down / g.up of the
  // last one (and g.drop below / g.up above where it started: never off a ledge), air for body and head, solid below, no water, inside the map, not fenced.
  dashLine(g, w, ax, az, dist) {
    const world = this.world, y0 = Math.round(w.pos.y);
    const sx = Math.floor(w.pos.x) + 0.5, sz = Math.floor(w.pos.z) + 0.5;
    let px = Math.floor(w.pos.x), pz = Math.floor(w.pos.z), py = y0;
    const cells = [];
    for (let i = 1; i <= dist; i++) {
      const cx = Math.floor(sx + ax * i), cz = Math.floor(sz + az * i);
      if (cx === px && cz === pz) continue;
      if (cx < 1 || cz < 1 || cx >= world.W - 1 || cz >= world.D - 1) return null;
      let y = null;
      for (let yy = Math.min(py + g.up, WORLD_H - 3); yy >= Math.max(1, py - g.down); yy--) {
        if (yy > y0 + g.up || yy < y0 - g.drop) continue;
        const here = world.get(cx, yy, cz), below = world.get(cx, yy - 1, cz);
        if (here === B.WATER || below === B.WATER) return null;
        if (here !== B.AIR || world.get(cx, yy + 1, cz) !== B.AIR || !isSolid(below)) continue;
        y = yy; break;
      }
      if (y === null || world.fenced(cx, y, cz)) return null;
      if (cx !== px && cz !== pz) { // a diagonal step: one of the two cells beside it must be free, or it would squeeze through a gap
        const top = Math.max(py, y), free = (x, z) => world.get(x, top, z) === B.AIR && world.get(x, top + 1, z) === B.AIR;
        if (!free(px, cz) && !free(cx, pz)) return null;
      }
      cells.push({ x: cx + 0.5, y, z: cz + 0.5 });
      px = cx; pz = cz; py = y;
    }
    return cells.length ? cells : null;
  }

  // The way out: { cells, to } straight away from the player (angles mirrored every other dash), the first whole line that ends
  // inside the leash and at least 2 blocks further from the player than the creature is now. Null = cornered.
  chooseDash(w, g, p) {
    let ax = w.pos.x - p.x, az = w.pos.z - p.z;
    const len = Math.hypot(ax, az);
    if (len < 0.01) { ax = Math.sin(w.heading); az = Math.cos(w.heading); } else { ax /= len; az /= len; }
    const here = Math.hypot(p.x - w.pos.x, p.z - w.pos.z), flip = w.hops % 2 ? -1 : 1;
    for (const deg of g.angles) {
      const r = flip * deg * Math.PI / 180, dx = ax * Math.cos(r) - az * Math.sin(r), dz = ax * Math.sin(r) + az * Math.cos(r);
      for (const dist of g.dists) {
        const cells = this.dashLine(g, w, dx, dz, dist);
        if (!cells) continue;
        const to = cells[cells.length - 1];
        if (Math.hypot(to.x - w.home.x, to.z - w.home.z) > g.leash) continue;
        if (Math.hypot(p.x - to.x, p.z - to.z) < here + 2) continue;
        return { cells, to };
      }
    }
    return null;
  }

  // The Racer walk. w.dash = { phase: 'rev' | 'go', t, from, cells, to, yaw }.
  updateDash(w, dt) {
    const g = GAITS.dash, p = this.viewer, model = w.model;
    const dx = p ? p.x - w.pos.x : 0, dz = p ? p.z - w.pos.z : 0, dist = Math.hypot(dx, dz);
    let moving = false, panting = false, jitter = 0;
    const turn = (to, rate) => { let d = to - w.heading; d = Math.atan2(Math.sin(d), Math.cos(d)); w.heading += Math.sign(d) * Math.min(Math.abs(d), dt * rate); };
    const d = w.dash;
    if (d) {
      d.t += dt;
      if (d.phase === 'rev') { // shaking on the spot, turning to the way out
        turn(d.yaw, 12);
        jitter = Math.sin(w.t * 60) * 0.03;
        if (d.t >= g.rev) {
          d.phase = 'go'; d.t -= g.rev; w.heading = d.yaw;
          model.rotation.order = 'YXZ';
          this.puff(w.pos, { color: 0xe6d6ac, sound: null });
          const now = performance.now();
          if (p && dist < 20 && now - (this.zoomAt || 0) > 300) { this.zoomAt = now; sound.play('dashzoom'); }
        }
      }
      if (d.phase === 'go') {
        const pts = [d.from, ...d.cells], n = d.cells.length;
        const k = Math.min(1, d.t / (n / g.speed)), e = 1 - (1 - k) * (1 - k), sc = e * n;
        const i = Math.min(n - 1, Math.floor(sc)), f = sc - i, a = pts[i], b = pts[i + 1];
        w.pos.set(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, a.z + (b.z - a.z) * f);
        moving = true;
        model.rotation.x = -0.2 * (1 - e); // leaning forward into the zoom
        if (k >= 1) {
          w.pos.set(d.to.x, d.to.y, d.to.z);
          w.dash = null; model.rotation.x = 0; moving = false;
          w.pause = g.pause;
          if (++w.hops >= g.tiredAfter) this.getTired(w, g, dist);
        }
      }
    } else if (w.tired > 0) {
      w.tired -= dt;
      panting = true;
      if (w.tired <= 0) { w.tired = 0; w.hops = 0; panting = false; }
    } else if (p) {
      w.pause = Math.max(0, w.pause - dt);
      const near = dist <= g.notice && Math.abs(p.y - w.pos.y) <= g.noticeUp;
      if (near) {
        if (w.pause > 0) turn(Math.atan2(dx, dz), 6); // it looks back at you between dashes
        else {
          const way = this.chooseDash(w, g, p);
          if (!way) this.getTired(w, g, dist); // cornered: it gives up
          else w.dash = { phase: 'rev', t: 0, from: w.pos.clone(), cells: way.cells, to: way.to, yaw: Math.atan2(way.cells[0].x - w.pos.x, way.cells[0].z - w.pos.z) };
        }
      } else if (dist < g.notice * 3) turn(Math.atan2(dx, dz), 2); // idle: slowly turns to look at you
    }
    if (panting) {
      const s = Math.abs(Math.sin(w.t * 10));
      model.scale.set(1 + 0.03 * s, 1 - 0.06 * s, 1 + 0.03 * s);
    } else if (model.scale.x !== 1 || model.scale.y !== 1) model.scale.set(1, 1, 1);
    model.position.copy(w.pos);
    model.position.x += jitter;
    model.rotation.y = w.heading;
    animateModel(model, w.t, moving);
  }
  /* ==== end of T40c racer ==== */
  /* ==== T40a tiny ==== */
  // A nook near the player: { x, y, z } (the air cell a Tiny creature sits in) from world.nooks, 6-36 blocks away sideways and
  // within 20 up / down, with no other wild creature within 1.5; null when there is none. Any realm that sets world.nooks has them.
  nookNear(pos) {
    const list = (this.world?.nooks || []).filter(n => {
      const d = Math.hypot(n.x + 0.5 - pos.x, n.z + 0.5 - pos.z);
      return d >= 6 && d <= 36 && Math.abs(n.y - pos.y) <= 20
        && !this.list.some(w => Math.hypot(w.pos.x - (n.x + 0.5), w.pos.z - (n.z + 0.5)) < 1.5 && Math.abs(w.pos.y - n.y) < 2);
    });
    if (!list.length) return null;
    const n = list[Math.floor(Math.random() * list.length)];
    return { x: n.x, y: n.y, z: n.z };
  }

  // The Tiny walk: closed form in w.t (no Math.random). Returns nothing; sets w.hidden.
  updatePeek(w, dt) {
    const g = GAITS.peek, p = this.viewer, model = w.model;
    const dx = p ? p.x - w.pos.x : 0, dz = p ? p.z - w.pos.z : 0, dist = p ? Math.hypot(dx, dz) : Infinity;
    const out = !!p && dist <= g.notice && Math.abs(p.y - w.pos.y) <= g.noticeUp;
    if (out) w.keepT = g.keep; else if (w.keepT > 0) w.keepT = Math.max(0, w.keepT - dt);
    w.phase ??= ((hash32(w.data.uid || 'x') % 1000) / 1000) * g.every;
    const u = (w.t + w.phase) % g.every;
    const peeking = u < g.show;
    let rise = 0; // 0 = fully out, 1 = down in the nook
    if (!out && w.keepT <= 0) {
      rise = peeking ? 1 - Math.min(1, Math.min(u, g.show - u) / 0.25) : 1; // 0.25 s up, 0.25 s down
    }
    w.hidden = rise >= 1;
    model.visible = !w.hidden;
    if (p && dist < 40) { // it turns to look at you
      let d = Math.atan2(dx, dz) - w.heading;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      w.heading += Math.sign(d) * Math.min(Math.abs(d), dt * 4);
    }
    model.position.set(w.pos.x, w.pos.y - 0.25 * rise, w.pos.z);
    model.rotation.y = w.heading;
    if (model.scale.x !== 1 || model.scale.y !== 1) model.scale.set(1, 1, 1);
    animateModel(model, w.t, false);
  }

  // Back in view (a battle starts, or the creature is removed): visible, at its spot.
  endPeek(w) {
    w.hidden = false;
    w.model.visible = true;
    w.model.position.copy(w.pos);
  }
  /* ==== end of T40a tiny ==== */
  /* ==== T44 surprise ==== */
  // A wild Surprise creature is dressed as a gift box (the same box for every species: only the paper differs, and gold paper means a
  // rarer one). The creature's own model is hidden until the lid pops (Wild.reveal / unwrap).
  wrapGift(w) {
    const sp = w.species, paper = giftPaperOf(w.data.uid, sp.baseXp >= 100);
    const box = buildGiftWrap(paper);
    w.model.add(box);
    w.model.userData.parts.root.visible = false;
    w.wrapBox = box; w.wrapped = true; w.paper = paper.name;
    w.unwrapped = (wild, b) => this.openedGift(wild, b, paper);
  }

  // The closed form of a wrapped (or opened) Surprise creature: a wobble now and then, a hop and a giggle when you are close, never any walking.
  updateGift(w, dt) {
    const g = GAITS.gift, p = this.viewer, model = w.model;
    const dx = p ? p.x - w.pos.x : 0, dz = p ? p.z - w.pos.z : 0, dist = Math.hypot(dx, dz);
    const near = !!p && dist <= g.near && Math.abs(p.y - w.pos.y) < 3;
    if (p && dist < 10) { // it turns to look at you
      let d = Math.atan2(dx, dz) - w.heading;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      w.heading += Math.sign(d) * Math.min(Math.abs(d), dt * 3);
    }
    if (w.wrapped && w.wrapBox) {
      w.phase ??= ((hash32(w.data.uid || 'x') % 1000) / 1000) * g.wobbleEvery;
      const u = (w.t + w.phase) % g.wobbleEvery;
      let hop = 0, tilt = 0;
      if (near) {
        hop = Math.abs(Math.sin(w.t * 6)) * 0.14; tilt = Math.sin(w.t * 12) * 0.06;
        if (!w.giggled) { w.giggled = true; sound.play('giftgiggle'); }
      } else {
        w.giggled = false;
        if (u < g.wobble) tilt = Math.sin((u / g.wobble) * Math.PI * 4) * 0.12 * Math.sin((u / g.wobble) * Math.PI);
      }
      w.wrapBox.position.y = hop;
      w.wrapBox.rotation.z = tilt;
      const ud = w.wrapBox.userData; ud.lid.position.y = ud.lidY + (near ? 0.06 + 0.05 * Math.abs(Math.sin(w.t * 9)) : 0.02 * Math.sin(w.t * 2)); // the lid flaps when it giggles
    }
    model.position.copy(w.pos);
    model.rotation.y = w.heading;
    if (model.scale.x !== 1 || model.scale.y !== 1) model.scale.set(1, 1, 1);
    if (!w.wrapped) animateModel(model, w.t, false);
  }

  // The lid flew off: a puff of confetti, the open box stays 4 s, the lid spins up and comes down beside it.
  openedGift(w, box, paper) {
    this.puff(w.pos, { color: paper.bow, sound: null });
    this.puff({ x: w.pos.x, y: w.pos.y + 0.4, z: w.pos.z }, { color: 0xffffff, sound: null });
    const g = new THREE.Group();
    g.position.copy(w.pos);
    g.rotation.y = w.heading;
    const lid = box.userData.lid, body = box.userData.body;
    body.position.set(0, 0, 0); body.rotation.set(0, 0, 0);
    lid.position.set(0, box.userData.lidY, 0); lid.rotation.set(0, 0, 0);
    g.add(body, lid);
    this.scene.add(g);
    this.gifts.push({ g, lid, lidY: box.userData.lidY, t: 0 });
  }

  updateGifts(dt) {
    for (const f of this.gifts) {
      f.t += dt;
      const k = Math.min(1, f.t / 0.7);
      f.lid.position.set(0.5 * k, f.lidY + 1.4 * 4 * k * (1 - k), 0.3 * k);
      f.lid.rotation.set(k * 5, 0, k * 3);
      if (f.t > 3.4) f.g.scale.setScalar(Math.max(0.01, 1 - (f.t - 3.4) / 0.6));
    }
    for (const f of this.gifts.filter(f => f.t >= 4)) this.scene.remove(f.g);
    this.gifts = this.gifts.filter(f => f.t < 4);
  }

  clearGifts() { for (const f of this.gifts) this.scene.remove(f.g); this.gifts = []; }
  /* ==== end of T44 surprise ==== */

  /* ==== T42 portal ==== */
  // Where a pop in cycle n lands: { x, y, z } (a cell centre; y = the standing height) or null. Fixed angles from a hash, never Math.random.
  popLanding(y0, cx, cz) {
    const world = this.world;
    if (cx < 1 || cz < 1 || cx >= world.W - 1 || cz >= world.D - 1) return null;
    for (let y = Math.min(y0 + 1, WORLD_H - 3); y >= Math.max(1, y0 - 1); y--) {
      const here = world.get(cx, y, cz), below = world.get(cx, y - 1, cz);
      if (here !== B.AIR || world.get(cx, y + 1, cz) !== B.AIR || !(world.walk ?? GROUND).has(below)) continue;
      return y;
    }
    return null;
  }
  choosePop(w, g, n) {
    const x0 = Math.floor(w.pos.x), z0 = Math.floor(w.pos.z), y0 = Math.round(w.pos.y), h = hash32(`${w.data.uid || 'x'}|${n}`);
    const a0 = (h % 360) * Math.PI / 180, p = this.viewer;
    for (let i = 0; i < 8; i++) {
      const a = a0 + (i * Math.PI) / 4;
      for (const d of g.dists) {
        const cx = Math.floor(w.pos.x + Math.sin(a) * d), cz = Math.floor(w.pos.z + Math.cos(a) * d);
        if (cx === x0 && cz === z0) continue;
        if (Math.hypot(cx + 0.5 - w.home.x, cz + 0.5 - w.home.z) > g.leash) continue;
        if (p && Math.hypot(p.x - (cx + 0.5), p.z - (cz + 0.5)) < 1.2) continue; // never on top of you
        const y = this.popLanding(y0, cx, cz);
        if (y !== null) return { x: cx + 0.5, y, z: cz + 0.5 };
      }
    }
    return null;
  }
  updatePop(w, dt) {
    const g = GAITS.pop, model = w.model;
    w.phase ??= ((hash32(w.data.uid || 'x') % 1000) / 1000) * g.every;
    const tt = w.t + w.phase, n = Math.floor(tt / g.every), u = tt - n * g.every;
    if (!w.pop || w.pop.n !== n) w.pop = { n, from: { x: w.pos.x, y: w.pos.y, z: w.pos.z }, to: this.choosePop(w, g, n), a: false, moved: false, b: false };
    const P = w.pop;
    let k = 1, dy = 0, shown = true;
    if (P.to) {
      if (u < g.sink) { // sinking into the first swirl
        const f = u / g.sink;
        k = Math.max(0.02, 1 - f); dy = -0.25 * f;
        if (!P.a) { P.a = true; w.heading = Math.atan2(P.to.x - w.pos.x, P.to.z - w.pos.z); this.puff({ x: P.from.x, y: P.from.y + 0.05, z: P.from.z }, { color: 0x5ae8e0, sound: null }); }
      } else {
        if (!P.moved) { P.moved = true; w.pos.set(P.to.x, P.to.y, P.to.z); }
        if (u < g.sink + g.gap) shown = false; // inside the swirl
        else if (u < g.sink + g.gap + g.rise) { // coming up out of the second swirl
          const f = (u - g.sink - g.gap) / g.rise;
          k = Math.max(0.02, f); dy = -0.25 * (1 - f);
          if (!P.b) { P.b = true; this.puff({ x: P.to.x, y: P.to.y + 0.05, z: P.to.z }, { color: 0xff9a3a, sound: null }); }
        }
      }
    }
    w.hidden = !shown;
    model.visible = shown;
    model.scale.setScalar(k);
    model.position.set(w.pos.x, w.pos.y + dy, w.pos.z);
    model.rotation.y = w.heading;
    animateModel(model, w.t, false);
  }
  // A battle starts (or the creature goes): visible again, whole, at its spot.
  endPop(w) {
    const P = w.pop;
    if (P?.to && !P.moved) { P.moved = true; w.pos.set(P.to.x, P.to.y, P.to.z); }
    w.pop = null; w.hidden = false;
    w.model.visible = true;
    w.model.scale.setScalar(1);
    w.model.position.copy(w.pos);
  }
  /* ==== end of T42 portal ==== */
  /* ==== T49 knight ==== */
  // The sentry's beat: { ax: 'x' | 'z', a, b } (world coordinates of the two ends, cell centres) from the free cells round its spawn.
  sentryBeat(w) {
    const world = this.world, g = GAITS.sentry, x0 = Math.floor(w.pos.x), z0 = Math.floor(w.pos.z), y = Math.round(w.pos.y);
    const ok = (x, z) => x >= 1 && z >= 1 && x < world.W - 1 && z < world.D - 1 && world.get(x, y, z) === B.AIR && world.get(x, y + 1, z) === B.AIR
      && (world.walk ?? GROUND).has(world.get(x, y - 1, z)); // (only on its world's walkable floor: never onto sand, water or a ledge)
    const runs = ['x', 'z'].map(ax => {
      let lo = 0, hi = 0;
      while (lo < g.run && ok(ax === 'x' ? x0 - lo - 1 : x0, ax === 'z' ? z0 - lo - 1 : z0)) lo++;
      while (hi + lo < g.run && ok(ax === 'x' ? x0 + hi + 1 : x0, ax === 'z' ? z0 + hi + 1 : z0)) hi++;
      return { ax, a: -lo, b: hi, len: lo + hi };
    });
    const h = hash32(w.data.uid || 'x');
    const r = runs[0].len === runs[1].len ? runs[h % 2] : runs[0].len > runs[1].len ? runs[0] : runs[1];
    const c = r.ax === 'x' ? x0 + 0.5 : z0 + 0.5;
    return { ax: r.ax, a: c + r.a, b: c + r.b, len: r.len, y, phase: ((h >> 3) % 1000) / 1000 };
  }
  // The closed form of a sentry: where on its beat it is at clock t (to and fro, a turn at each end), or standing to attention near you.
  updateSentry(w, dt) {
    const g = GAITS.sentry, p = this.viewer, model = w.model;
    w.beat ??= this.sentryBeat(w);
    const B_ = w.beat, dx = p ? p.x - w.pos.x : 0, dz = p ? p.z - w.pos.z : 0, near = !!p && Math.hypot(dx, dz) <= g.notice && Math.abs(p.y - w.pos.y) < 3;
    let moving = false;
    if (near) { // attention: face you
      let d = Math.atan2(dx, dz) - w.heading;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      w.heading += Math.sign(d) * Math.min(Math.abs(d), dt * 5);
      w.sentryT = (w.sentryT ?? 0); // the beat clock waits
    } else if (B_.len > 0) {
      w.sentryT = (w.sentryT ?? 0) + dt;
      const walk = B_.len / g.speed, period = 2 * (walk + g.turn), u = ((w.sentryT + B_.phase * period) % period + period) % period;
      let s, dir;
      if (u < walk) { s = u / walk; dir = 1; moving = true; } else if (u < walk + g.turn) { s = 1; dir = 1 - 2 * (u - walk) / g.turn; } else if (u < 2 * walk + g.turn) { s = 1 - (u - walk - g.turn) / walk; dir = -1; moving = true; } else { s = 0; dir = -1 + 2 * (u - 2 * walk - g.turn) / g.turn; }
      const at = B_.a + (B_.b - B_.a) * s;
      if (B_.ax === 'x') { w.pos.x = at; w.heading = dir >= 0 ? Math.PI / 2 : -Math.PI / 2; if (Math.abs(dir) < 1) w.heading = Math.PI / 2 * dir + (dir < 0 ? 0 : 0); }
      else { w.pos.z = at; w.heading = dir >= 0 ? 0 : Math.PI; if (Math.abs(dir) < 1) w.heading = Math.PI / 2 * (1 - dir); }
    }
    model.position.copy(w.pos);
    model.rotation.y = w.heading;
    if (model.scale.x !== 1 || model.scale.y !== 1) model.scale.set(1, 1, 1);
    animateModel(model, w.t, moving);
  }
  /* ==== end of T49 knight ==== */
  /* ==== Gravity ==== */
  // The closed form of an orbiting Gravity creature: round its spot at its own phase, facing along its circle; within `notice` of you it
  // stops (the clock waits) and turns to you.
  updateOrbit(w, dt) {
    const g = GAITS.orbit, p = this.viewer, model = w.model;
    w.orbitC ??= { x: w.pos.x, z: w.pos.z, phase: (hash32(w.data.uid || 'x') % 628) / 100 };
    const C = w.orbitC, dx = p ? p.x - w.pos.x : 0, dz = p ? p.z - w.pos.z : 0, near = !!p && Math.hypot(dx, dz) <= g.notice && Math.abs(p.y - w.pos.y) < 3;
    let moving = false;
    if (near) {
      let d = Math.atan2(dx, dz) - w.heading;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      w.heading += Math.sign(d) * Math.min(Math.abs(d), dt * 5);
    } else {
      w.orbitT = (w.orbitT ?? 0) + dt;
      const a = C.phase + w.orbitT * g.speed;
      w.pos.x = C.x + Math.cos(a) * g.r; w.pos.z = C.z + Math.sin(a) * g.r;
      w.heading = Math.atan2(-Math.sin(a), Math.cos(a)); // along the circle
      moving = true;
    }
    model.position.copy(w.pos);
    model.rotation.y = w.heading;
    if (model.scale.x !== 1 || model.scale.y !== 1) model.scale.set(1, 1, 1);
    animateModel(model, w.t, moving);
  }
  /* ==== end of Gravity ==== */
  /* ==== Mirror ==== */
  // The closed form of a mimic: its target is your reflection across the plane halfway between you and its home (fixed when you came in
  // range), kept within `leash` of home; it walks there over legal floor and faces you. Out of range it goes home.
  updateMimic(w, dt) {
    const g = GAITS.mimic, p = this.viewer, model = w.model, world = this.world;
    const H = (w.mimHome ??= { x: w.pos.x, z: w.pos.z }), y = Math.round(w.pos.y);
    const legal = (x, z) => {
      const cx = Math.floor(x), cz = Math.floor(z);
      return cx >= 1 && cz >= 1 && cx < world.W - 1 && cz < world.D - 1 && world.get(cx, y, cz) === B.AIR && world.get(cx, y + 1, cz) === B.AIR && isSolid(world.get(cx, y - 1, cz));
    };
    const step = (tx, tz, speed) => { // one slide-along-walls step toward (tx, tz); returns how far it moved
      const dx = tx - w.pos.x, dz = tz - w.pos.z, d = Math.hypot(dx, dz);
      if (d < 1e-4) return 0;
      const m = Math.min(d, speed * dt);
      let nx = w.pos.x + (dx / d) * m, nz = w.pos.z + (dz / d) * m;
      if (!legal(nx, nz)) { if (legal(nx, w.pos.z)) nz = w.pos.z; else if (legal(w.pos.x, nz)) nx = w.pos.x; else return 0; }
      if (p) { const now = Math.hypot(p.x - nx, p.z - nz); if (now < g.stop && now < Math.hypot(p.x - w.pos.x, p.z - w.pos.z)) return 0; } // never into you
      const moved = Math.hypot(nx - w.pos.x, nz - w.pos.z);
      w.pos.x = nx; w.pos.z = nz;
      return moved;
    };
    const near = !!p && Math.hypot(p.x - H.x, p.z - H.z) <= g.notice && Math.abs(p.y - w.pos.y) < 3;
    let moved = 0, face = null;
    if (near) {
      w.mimGone = 0;
      if (!w.mim) { // the plane: through the point halfway between its home and you, facing you
        const dx = p.x - H.x, dz = p.z - H.z, d = Math.hypot(dx, dz), nx = d > 0.05 ? dx / d : 0, nz = d > 0.05 ? dz / d : 1;
        w.mim = { nx, nz, cx: H.x + nx * d / 2, cz: H.z + nz * d / 2 };
      }
      const M = w.mim, s = (p.x - M.cx) * M.nx + (p.z - M.cz) * M.nz;
      let tx = p.x - 2 * s * M.nx, tz = p.z - 2 * s * M.nz;
      const ox = tx - H.x, oz = tz - H.z, od = Math.hypot(ox, oz);
      if (od > g.leash) { tx = H.x + (ox / od) * g.leash; tz = H.z + (oz / od) * g.leash; }
      moved = step(tx, tz, g.speed);
      face = Math.atan2(p.x - w.pos.x, p.z - w.pos.z);
    } else {
      w.mimGone = (w.mimGone ?? 0) + dt;
      if (w.mimGone > g.forget) {
        w.mim = null;
        moved = step(H.x, H.z, g.back);
        if (moved > 0) face = Math.atan2(H.x - w.pos.x, H.z - w.pos.z);
      }
    }
    if (face != null) {
      let d = face - w.heading;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      w.heading += Math.sign(d) * Math.min(Math.abs(d), dt * g.turn);
    }
    model.position.copy(w.pos);
    model.rotation.y = w.heading;
    if (model.scale.x !== 1 || model.scale.y !== 1) model.scale.set(1, 1, 1);
    animateModel(model, w.t, moved > 1e-4);
  }
  /* ==== end of Mirror ==== */
  /* ==== Bubble ==== */
  // A wild Bubble creature floats inside a soap bubble: a see-through sphere round its model (sized to the model), a pale shine on top.
  bubbleUp(w) {
    const box = new THREE.Box3().setFromObject(w.model), size = box.getSize(new THREE.Vector3());
    const r = Math.max(0.45, Math.max(size.x, size.y, size.z) * 0.62);
    const g = new THREE.Group();
    const skin = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshPhongMaterial({ color: 0xd8f4ff, transparent: true, opacity: 0.28, shininess: 90, specular: 0xffffff, emissive: 0x223344, depthWrite: false }));
    const shine = new THREE.Mesh(new THREE.SphereGeometry(r * 0.22, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false }));
    shine.position.set(-r * 0.45, r * 0.5, r * 0.45);
    g.add(skin, shine);
    g.position.y = size.y * 0.5;
    g.userData.r = r;
    w.model.add(g);
    w.bubble = g; w.bubbled = true;
  }
  // The closed form of a floating Bubble creature: it bobs over its spot inside the bubble, turns to look at you, wobbles when bumped.
  updateFloat(w, dt) {
    const g = GAITS.float, p = this.viewer, model = w.model;
    const dx = p ? p.x - w.pos.x : 0, dz = p ? p.z - w.pos.z : 0, dist = Math.hypot(dx, dz);
    w.phase ??= ((hash32(w.data.uid || 'x') % 1000) / 1000) * Math.PI * 2;
    if (p && dist < g.notice) {
      let d = Math.atan2(dx, dz) - w.heading;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      w.heading += Math.sign(d) * Math.min(Math.abs(d), dt * 2.5);
    }
    const up = w.bubbled ? g.lift + g.bob * Math.sin(w.t * g.speed + w.phase) : 0;
    model.position.set(w.pos.x, w.pos.y + up, w.pos.z);
    model.rotation.y = w.heading;
    if (model.scale.x !== 1 || model.scale.y !== 1) model.scale.set(1, 1, 1);
    if (w.bubble) { const k = w.touching ? 0.08 * Math.sin(w.t * 18) : 0.03 * Math.sin(w.t * 2.3 + w.phase); w.bubble.scale.set(1 + k, 1 - k, 1 + k); }
    animateModel(model, w.t, false);
  }
  /* ==== end of Bubble ==== */

  // Creature under the crosshair, if any, within maxDist.
  pick(origin, dir, maxDist) {
    this.raycaster.set(origin, dir);
    this.raycaster.far = maxDist;
    // Raycasts ignore `visible`, so skip hidden parts (a disguised creature's real model, closed-eye sets).
    const shown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
    const hits = this.raycaster.intersectObjects(this.list.map(w => w.model), true).filter(h => shown(h.object));
    if (!hits.length) return null;
    let o = hits[0].object;
    while (o && !o.userData.wild) o = o.parent;
    return o ? { wild: o.userData.wild, dist: hits[0].distance } : null;
  }
}
