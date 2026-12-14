// Chapter 3 (plans/chapter3-world.md, "Built from the owner's first play"): Wobbleland's live part (LIVE.wobble, world.parts from
// wobbleland.js), ?preview only like the realm. Nothing here is saved or sent; it draws from game.beaten (the patches' keys).
//   A3 paint-pot hops: every cleared patch leaves a paint pot of its own colour in its middle, the Camp has one from the start. Stand in a
//      pot and look the way you want to go: a beam of colour stands over the pot you would hop to, the big button says "Hop to blue!".
//      One look, no list: the pot nearest to where you look is the one (`hopOf`).
//   C5 drawn springs: a crayon coil over each Bounce Block beside a floating hill (wobbleland.js FLOATERS); it squashes while you stand on it.
//   A2 scribble bugs (scribblebugs.js, pure rules): four round every patch not cleared yet; walk into one and it pops into colour.
import * as THREE from 'three';
import { sound } from './sound.js';
import { Workshop } from './workshoplive.js'; // owner 2026-12-11: the Wizard's workbench at the Camp (crafting)
import { PATCHES, CAMP_POT, patchKey, heightAt, FLOATERS, RIVER_UP, riverY, inCave, FLY_CEILING, PAGE } from './wobbleland.js';
import { TOYTOWN, BIG_KNOT, KNOT_TANGLE, SOON } from './pagelands.js'; // owner 2026-12-07: the square page's closed lands
import { BugField, bugsFor } from './scribblebugs.js';
import { curlLift } from './wobblelook.js';
import { SkidMarks } from './skidmarks.js'; // Slippy Lake
import { DIFFICULTY } from './difficulty.js'; // the bugs on Easy / Hard
import { SHAFT, dripsAt } from './wayland.js'; // chapter 3: the Drip Tower (plans/chapter3-ways.md)
import { SLUICE, rowsShut } from './sluice.js'; // step D: the Sluice Gate (Swim)
import { THINGS, aimedThing, thingAt, aimAt } from './things.js'; // step D: things an ability acts on (Dig, Push...)
import { DIG_PATCH } from './earthworks.js';
import { windAt, RAPID, WIND, WIND_LOOK } from './fireice.js';
import { bouldersAt, smudgeAt } from './slipthrough.js';
import { ZAP, SLAM, TOP as SKY_TOP } from './zapsprint.js'; // step D (night 2026-11-29/30): Zap and Sprint
import { HEAL, SUN, wellFor, BUD, budBall, STEPS } from './growheal.js'; // step D (night 2026-11-29/30): Heal (Grow was taken out, owner 2026-12-05) (B4: Budling's ending)
import { B } from './blocks.js';
import { ECHO, HUSH, WALK, TOP, WALK_KEY, ECHO_KEY, topOf } from './sneaksense.js'; // step D (night 2026-11-29/30): Sneak and Sense (B3: and their endings)
import { FLOAT, REWIND, shutterBox, RING, BUBBLE, LR_FRIENDS } from './liftrewind.js'; // step D (night 2026-11-29/30): Lift and Rewind (B2: + their endings)
import { CHARM, KINDS, LAMB_KEY } from './charm.js'; // step D (night 2026-11-29/30): Charm (B3: and the Goat Lane's lamb)
import { BURROW, faceOf, FAMILY_KEY as MOLES_KEY } from './burrowrun.js'; // owner 2026-12-05: the Burrow Run (Dig) (B1: its mole family)
import { GIANT, SORES, soreAt, healSpot, THAW, STOPS, FAMILY_KEY, inFortAt } from './hurtgiant.js'; // owner 2026-12-05: Heal's two places: the Hurt Giant (and its ending, overnight 2026-12-05)
import { INK, geyserAt, inMarsh, RAPIDS } from './inkmarsh.js'; // and the Ink Marsh
import { teamMax } from './teamsize.js'; // (Rubbit joins your team, or your box: three in Wobbleland)
import { WINDY_PIECES } from './windylive.js';
import { KNOT_PIECES } from './bigknotlive.js'; // (2026-12-12: the Big Knot's gate, ink, words and ending) // (2026-12-11: Windy Heights' ribbon, windmill, vane, pads and words)
import { TOY_PIECES } from './toytownlive.js'; // (2026-12-11: Clockwork Toytown's tram, pendulum, clock and words)
import { KnotFriends } from './knotfriends.js'; // (2026-12-13: Toytown's, Windy Heights' and Doodle Downs' ending friends)
import { DOWNS_PIECES } from './downslive.js'; // (2026-12-13: the Ink Dam in Doodle Downs; before FireIce: its ink is its own)
import { HILLS_PIECES } from './hillslive.js'; // (A2 overnight 2026-12-05: Bumpy Hills' journey, before Earthworks: its packed earth is about its way)
import { ABILITIES, senseLookOf, SENSE_LOOKS } from './abilities.js'; // (owner 2026-12-05: Sense's look by type)
import { pickOffer, angleOf } from './aimrule.js'; // owner 2026-12-05: the big button's one aim rule
import { abilitySvg } from './abilityicons.js';
import { portrait } from './ui.js';
import { nameOf, statsFor, buildModel, animateModel, disposeModel, makeCreature } from './species.js';
import { CampFriends, rescueHere } from './campfriendslive.js'; // overnight 2026-12-05/06: rescued friends wait at the Camp
import { signSpots, PLACE_NAMES } from './practicebook.js';
import { ADVENTURE, ADVENTURE_DONE, adventureStep, adventureCount } from './adventure.js'; // owner 2026-12-06: the places as one adventure // overnight 2026-12-05: the Practice Book's station signs
import { SELF_PIECES } from './selfpieces.js'; // owner 2026-12-05: Hide!, Rewind! on yourself, Sense alerts (anywhere in Wobbleland)

export const POT = {
  r: 1.3,          // stand within this of a pot's middle to hop from it
  land: 1.7,       // you land this far south of the pot you hop to, facing north (so you are not standing in it)
  beam: 28,        // the beam over the pot you would hop to: its height
  puff: 0.7,       // seconds a puff of colour lasts
};
const NAMES = { 0xe8402a: 'red', 0xf2c418: 'yellow', 0x2f9be8: 'blue', 0x3fc04a: 'green', 0xf07ab8: 'pink', 0x8a4ee0: 'purple', 0x46d0e0: 'ice blue', 0x9be36a: 'lime', 0x1a9e8f: 'teal', 0x2a3fae: 'navy', 0xd6f4ff: 'snow white', 0x3a2a6e: 'night', 0xffe14a: 'firefly', 0x2e8b3a: 'forest', 0xff9d2e: 'amber', 0x7fe0a0: 'mint', 0xb04ad8: 'plum', 0x1b1340: 'midnight' };
// The pots there are now: the Camp's, then one per cleared patch (pure: tests read it). { id, x, z, y, colour, name }
export function potsOf(beaten) {
  const keys = new Set(beaten || []);
  const out = [{ id: 'camp', x: CAMP_POT.x + 0.5, z: CAMP_POT.z + 0.5, y: heightAt(CAMP_POT.x, CAMP_POT.z) + 1, colour: CAMP_POT.colour, name: 'Camp' }];
  for (const p of PATCHES) if (keys.has(patchKey(p.id))) out.push({ id: p.id, x: p.x + 0.5, z: p.z + 0.5, y: heightAt(p.x, p.z) + 1, colour: p.pot, name: NAMES[p.pot] ?? 'pot' });
  return out;
}
// The pot you stand in (or null) and the one you would hop to: of the others, the one closest to the way you look (yaw: forward is
// (-sin yaw, -cos yaw), the game's own rule).
export function hopOf(pots, pos, yaw) {
  const here = pots.find(q => Math.hypot(pos.x - q.x, pos.z - q.z) < POT.r && Math.abs(pos.y - q.y) < 1.6) ?? null;
  if (!here || pots.length < 2) return { here, to: null };
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
  let to = null, best = -Infinity;
  for (const q of pots) {
    if (q === here) continue;
    const dx = q.x - here.x, dz = q.z - here.z, d = Math.hypot(dx, dz) || 1, dot = (dx * fx + dz * fz) / d;
    if (dot > best) { best = dot; to = q; }
  }
  return { here, to };
}

function buildPot(colour) {
  const g = new THREE.Group();
  const tin = new THREE.MeshLambertMaterial({ color: 0xd8d4cc }), paint = new THREE.MeshLambertMaterial({ color: colour, emissive: colour, emissiveIntensity: 0.25 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.47, 0.75, 14), tin); body.position.y = 0.375; g.add(body);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 14), paint); top.position.y = 0.73; g.add(top);
  const drip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.4, 0.06), paint); drip.position.set(0.18, 0.55, 0.53); g.add(drip);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.04, 6, 18), tin); rim.rotation.x = Math.PI / 2; rim.position.y = 0.75; g.add(rim);
  const stick = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), new THREE.MeshLambertMaterial({ color: 0x9a6a3a })); stick.position.set(-0.15, 1.0, 0.05); stick.rotation.z = 0.35; g.add(stick);
  const brush = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.1), paint); brush.position.set(0.0, 0.62, 0.05); brush.rotation.z = 0.35; g.add(brush);
  return g;
}

// The live part is made of small pieces, each one thing (owner 2026-11-11: "object-oriented", no bloat). A piece gets the shared
// `Scene` (game, world, its own group, `puff`, `playing()`, `sig` = the cleared patches' keys) and may have update(dt, p),
// keysChanged(), near(p) / use(p), info() and dispose(). A new thing in Wobbleland = one more piece in PIECES.
// Owner 2026-12-05 (aimrule.js): a piece whose button word is about a thing may say how well you aim at it: offer(p) and, for taps,
// tapOffer(origin, dir) -> { word, t, off } (`anywhere: true` = an action that needs no thing, like Echo!); a piece with only near(p)
// offers its word as an exact hit.
const offerOf = a => (a?.word ? { word: a.word, t: a.t ?? 0, off: a.off ?? 0 } : null);
class Piece {
  constructor(scene) { this.s = scene; this.group = new THREE.Group(); scene.group.add(this.group); }
  get game() { return this.s.game; }
  dispose() { this.group.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); }
}

// A puff of colour (a pot, a popped bug): little cubes flying out and shrinking
class Puffs extends Piece {
  constructor(scene) { super(scene); this.list = []; this.geo = new THREE.BoxGeometry(0.22, 0.22, 0.22); }
  add(q, big = 0) {
    const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: q.colour });
    for (let i = 0; i < 10 + big * 6; i++) g.add(new THREE.Mesh(this.geo, mat));
    g.position.set(q.x, q.y, q.z); this.group.add(g); this.list.push({ g, t: 0 });
  }
  update(dt) {
    for (const f of this.list) {
      f.t += dt; const k = f.t / POT.puff;
      f.g.children.forEach((c, i) => { const a = i / f.g.children.length * Math.PI * 2; c.position.set(Math.cos(a) * k * 1.6, 0.4 + Math.sin(k * Math.PI) * 1.2, Math.sin(a) * k * 1.6); c.scale.setScalar(Math.max(0.01, 1 - k)); });
    }
    this.list = this.list.filter(f => { if (f.t < POT.puff) return true; this.group.remove(f.g); f.g.children[0]?.material.dispose(); return false; });
  }
}

// A3: paint-pot hops
class PaintPots extends Piece {
  constructor(scene) {
    super(scene); this.pots = []; this.meshes = new Map(); this.t = 0; this.hop = { here: null, to: null };
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, POT.beam, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }));
    this.beam.visible = false; this.group.add(this.beam);
  }
  keysChanged(fresh) {
    this.pots = potsOf(this.game.beaten);
    for (const q of this.pots) if (!this.meshes.has(q.id)) {
      const m = buildPot(q.colour); m.position.set(q.x, q.y, q.z); m.userData.born = fresh ? this.t : -9; this.group.add(m); this.meshes.set(q.id, m);
      if (fresh && q.id !== 'camp') this.s.puff(q, 1);
    }
  }
  update(dt, p) {
    this.t += dt;
    this.hop = p && this.s.playing() ? hopOf(this.pots, p.pos, p.yaw) : { here: null, to: null };
    const to = this.hop.to;
    this.beam.visible = !!to;
    if (to) { this.beam.position.set(to.x, to.y + POT.beam / 2 + 0.8, to.z); this.beam.material.color.setHex(to.colour); this.beam.material.opacity = 0.35 + 0.15 * Math.sin(this.t * 5); }
    for (const [, m] of this.meshes) { const a = this.t - m.userData.born; m.scale.setScalar(a < 0.5 ? Math.max(0.01, Math.sin(a / 0.5 * Math.PI / 2) * 1.15) : 1); m.rotation.y = Math.sin(this.t * 0.8 + m.position.x) * 0.15; }
  }
  near(p) { const h = hopOf(this.pots, p.pos, p.yaw); return h.to ? `Hop to ${h.to.name}!` : null; }
  use(p) {
    const { here, to } = hopOf(this.pots, p.pos, p.yaw);
    if (!to) return false;
    this.s.puff(here);
    p.pos.set(to.x, to.y, to.z + POT.land); p.vel?.set(0, 0, 0); p.yaw = 0;
    this.s.puff(to);
    try { sound.play('whoosh'); } catch { /* sound is optional */ }
    this.game.mp?.sendState?.();
    return true;
  }
  info() { return { pots: this.pots.map(q => q.id), here: this.hop.here?.id ?? null, to: this.hop.to?.id ?? null, beam: this.beam.visible }; }
}

// A2: scribble bugs (the rules are scribblebugs.js): one instanced scribble (a little torus knot) and two eyes each
class Bugs extends Piece {
  constructor(scene) {
    super(scene); this.field = new BugField([]); this.last = null; this.popped = 0; this.started = false;
    const NB = PATCHES.length * 4; // (room for every patch's bugs)
    this.bodies = new THREE.InstancedMesh(new THREE.TorusKnotGeometry(0.2, 0.05, 40, 5, 2, 3), new THREE.MeshLambertMaterial({ color: 0x3a3a44 }), NB);
    this.eyes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), NB * 2);
    for (const m of [this.bodies, this.eyes]) { m.count = 0; m.frustumCulled = false; this.group.add(m); }
  }
  keysChanged() { // a cleared patch's bugs go
    const keys = new Set(this.game.beaten || []), have = new Set(this.field.bugs.map(b => b.patch));
    const live = p => !keys.has(patchKey(p.id));
    // owner 2026-12-11 (crafting): once the workshop is open, two bugs come back round every cleared patch each visit (paint never runs out)
    const back = !!this.game.craft?.lesson, small = p => !live(p) && back;
    this.field.bugs = [...this.field.bugs.filter(b => { const q = PATCHES.find(p => p.id === b.patch); return live(q) || small(q); }), ...PATCHES.filter(p => (live(p) || small(p)) && !have.has(p.id)).flatMap(p => bugsFor(p, live(p) ? undefined : 2))];
  }
  update(dt, p) {
    if (p && this.s.playing() && dt > 0) {
      this.field.level = DIFFICULTY.current.bugs; // (the pause screen may change it any time)
      const speed = this.last ? Math.hypot(p.pos.x - this.last[0], p.pos.z - this.last[1]) / dt : 0;
      for (const e of this.field.step(dt, { x: p.pos.x, z: p.pos.z, speed: Math.min(speed, 12) })) if (e.kind === 'pop') this.pop(e.bug);
      this.last = [p.pos.x, p.pos.z];
    } else this.last = null;
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1), E = new THREE.Euler(), V = new THREE.Vector3();
    const cam = this.game.camera?.position ?? p?.pos;
    let n = 0, e = 0;
    for (const b of this.field.bugs) {
      if (b.popped) continue;
      const y = heightAt(Math.floor(b.x), Math.floor(b.z)) + 1.25 + Math.abs(Math.sin(b.t * (b.run ? 18 : 4))) * 0.12 + (cam ? curlLift(Math.hypot(b.x - cam.x, b.z - cam.z)) : 0);
      const face = b.run ? Math.atan2(b.vx, b.vz) : b.t * 0.3;
      E.set(b.t * 3, face, 0); Q.setFromEuler(E);
      M.compose(V.set(b.x, y, b.z), Q, S); this.bodies.setMatrixAt(n++, M);
      for (const side of [-1, 1]) { M.makeTranslation(b.x + Math.sin(face) * 0.2 + Math.cos(face) * side * 0.09, y + 0.1, b.z + Math.cos(face) * 0.2 - Math.sin(face) * side * 0.09); this.eyes.setMatrixAt(e++, M); }
    }
    this.bodies.count = n; this.eyes.count = e;
    this.bodies.instanceMatrix.needsUpdate = true; this.eyes.instanceMatrix.needsUpdate = true;
  }
  pop(b) {
    const colours = PATCHES.map(q => q.pot), colour = colours[(b.patch * 3 + this.popped++) % colours.length];
    this.s.puff({ x: b.x, y: heightAt(Math.floor(b.x), Math.floor(b.z)) + 1, z: b.z, colour }, 1);
    this.game.wobbleLook?.splat(b.x, b.z);
    try { sound.play('soappop'); } catch { /* sound is optional */ }
    this.game.workshop?.bugPopped(colour); // owner 2026-12-11: a paint drop for the workshop
  }
  info() { return { bugs: this.field.bugs.filter(b => !b.popped).length, popped: this.popped }; }
}

// C5: a crayon coil over each spring's Bounce Block; it squashes while you stand on it
class Springs extends Piece {
  constructor(scene) {
    super(scene);
    const pts = [];
    for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2 * 5; pts.push(new THREE.Vector3(Math.cos(a) * 0.42, i / 120, Math.sin(a) * 0.42)); }
    const coilGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.06, 5), capGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.1, 12);
    const red = new THREE.MeshLambertMaterial({ color: 0xe0402a }), yellow = new THREE.MeshLambertMaterial({ color: 0xffd23a });
    this.coils = FLOATERS.filter(f => f.spring).map(f => {
      const [sx, sz] = f.spring, g = new THREE.Group(), coil = new THREE.Mesh(coilGeo, red), cap = new THREE.Mesh(capGeo, yellow);
      g.add(coil, cap); g.position.set(sx + 0.5, heightAt(sx, sz) + 1, sz + 0.5); this.group.add(g);
      return { g, coil, cap, k: 1 };
    });
  }
  update(dt, p) {
    for (const c of this.coils) {
      const on = p && Math.abs(p.pos.x - c.g.position.x) < 0.8 && Math.abs(p.pos.z - c.g.position.z) < 0.8 && Math.abs(p.pos.y - c.g.position.y) < 0.3;
      c.k = on ? 0.45 : Math.min(1, c.k + dt * 4);
      c.coil.scale.y = 0.35 + 0.65 * c.k; c.cap.position.y = 0.35 + 0.65 * c.k;
    }
  }
}

// The floating river (wobbleland.js RIVER_UP): drawn current marks (little white chevrons) running uphill on its water
class RiverMarks extends Piece {
  constructor(scene) {
    super(scene);
    const shape = new THREE.Shape(); shape.moveTo(-0.35, 0.1); shape.lineTo(0, -0.25); shape.lineTo(0.35, 0.1); shape.lineTo(0.25, 0.18); shape.lineTo(0, -0.05); shape.lineTo(-0.25, 0.18);
    const geo = new THREE.ShapeGeometry(shape); geo.rotateX(-Math.PI / 2);
    this.n = Math.floor((RIVER_UP.z0 - RIVER_UP.z1) / 2.2);
    this.marks = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }), this.n);
    this.marks.frustumCulled = false; this.group.add(this.marks); this.t = 0;
  }
  update(dt) {
    this.t += dt;
    const M = new THREE.Matrix4(), len = RIVER_UP.z0 - RIVER_UP.z1, x = (RIVER_UP.x0 + RIVER_UP.x1 + 1) / 2;
    for (let i = 0; i < this.n; i++) {
      const z = RIVER_UP.z0 + 1 - ((i * 2.2 + this.t * RIVER_UP.speed) % len), y = riverY(Math.floor(z)) + 0.93;
      M.makeTranslation(x + Math.sin(i * 2.3) * 0.3, y, z); this.marks.setMatrixAt(i, M);
    }
    this.marks.instanceMatrix.needsUpdate = true;
  }
}

// The floating hills hang on strings: thin drawn lines up out of sight (like the clouds' in wobblesky.js)
class HillStrings extends Piece {
  constructor(scene) {
    super(scene);
    const pts = FLOATERS.flatMap(f => [new THREE.Vector3(f.x + 1.5, f.y + 1, f.z + 0.5), new THREE.Vector3(f.x + 1.5, f.y + 90, f.z + 0.5)]);
    this.group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x5a6070 })));
  }
}

// Slippy Lake: skid marks where you slide on the ice (player.js sets player.skid; riding an Ice creature never skids)
class Skids extends Piece {
  constructor(scene) { super(scene); this.marks = new SkidMarks(this.group); }
  update(dt, p) {
    if (p?.skid && p.onGround && this.s.playing()) this.marks.track(p, p.pos.x, p.pos.y, p.pos.z, p.vel.x, p.vel.z, dt);
    this.marks.update(dt);
  }
  info() { return { skids: this.marks.info().marks }; }
}

// Glowcap Caves: a wild creature out in the dark beyond your light shows only its two glowing eyes (as a scribble monster does in a fight)
class NightEyes extends Piece {
  constructor(scene) {
    super(scene);
    this.eyes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.15, 0.15, 0.05), new THREE.MeshBasicMaterial({ color: 0xfff27a }), 64);
    this.eyes.count = 0; this.eyes.frustumCulled = false; this.group.add(this.eyes); this.t = 0; this.hidden = new Set(); this.shown = 0;
  }
  update(dt, p) {
    this.t += dt;
    const list = this.game.creatures?.list ?? [], r = this.game.wobbleLook?.sight?.() ?? Infinity, M = new THREE.Matrix4(), hide = new Set();
    let n = 0;
    for (const w of list) {
      const m = w.model, q = w.pos ?? m?.position;
      if (!m || !q || !p || this.game.scribble?.fighting) continue;
      if (!inCave(Math.floor(q.x), Math.floor(q.z)) || Math.hypot(q.x - p.pos.x, q.z - p.pos.z) < r + 0.5 || (this.game.wobbleLook?.colourAt?.(q.x, q.z) ?? 0) > 0.5) continue; // (a cleared part of the cave has its own light)
      hide.add(m); m.visible = false;
      if (n < 62 && Math.sin(this.t * 2.1 + q.x) > -0.8) {
        const yaw = m.rotation.y, h = (m.userData.h ?? 1) * 0.7 + 0.4;
        for (const side of [-1, 1]) { M.makeRotationY(yaw); M.setPosition(q.x + Math.sin(yaw) * 0.45 + Math.cos(yaw) * side * 0.17, q.y + h, q.z + Math.cos(yaw) * 0.45 - Math.sin(yaw) * side * 0.17); this.eyes.setMatrixAt(n++, M); }
      }
    }
    for (const m of this.hidden) if (!hide.has(m)) m.visible = true; // (back in your light: seen again)
    this.hidden = hide; this.shown = n / 2;
    this.eyes.count = n; this.eyes.instanceMatrix.needsUpdate = true;
  }
  info() { return { eyes: this.shown, hiddenWild: this.hidden.size }; }
  dispose() { for (const m of this.hidden) m.visible = true; super.dispose(); }
}

// Glowcap Caves: glow-worms drifting in the dark round you (little glowing specks; they make the dark feel alive, not scary)
class Fireflies extends Piece {
  constructor(scene) {
    super(scene);
    this.n = 48; this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), new THREE.MeshBasicMaterial({ color: 0xd8ff6a }), this.n);
    this.mesh.frustumCulled = false; this.mesh.count = 0; this.group.add(this.mesh); this.t = 0;
    this.seed = Array.from({ length: this.n }, (_, i) => [Math.sin(i * 12.9) * 0.5 + 0.5, Math.sin(i * 78.2) * 0.5 + 0.5, Math.sin(i * 39.4) * 0.5 + 0.5]);
  }
  update(dt, p) {
    this.t += dt;
    if (!p) return;
    const M = new THREE.Matrix4(), R = 22;
    let n = 0;
    for (const [a, b, c] of this.seed) {
      // each one wanders round a home that is fixed on a grid of 2R, so they stay put as you walk among them
      const gx = Math.floor((p.pos.x + (a - 0.5) * 2 * R) / (2 * R)) * 2 * R + a * 2 * R, gz = Math.floor((p.pos.z + (b - 0.5) * 2 * R) / (2 * R)) * 2 * R + b * 2 * R;
      const x = gx + Math.sin(this.t * (0.3 + c * 0.3) + a * 9) * 2.5, z = gz + Math.cos(this.t * (0.25 + a * 0.3) + b * 7) * 2.5;
      if (!inCave(Math.floor(x), Math.floor(z)) || Math.hypot(x - p.pos.x, z - p.pos.z) > R) continue;
      const blink = Math.sin(this.t * (1.5 + c * 2) + b * 11);
      if (blink < -0.3) continue;
      M.makeTranslation(x, heightAt(Math.floor(x), Math.floor(z)) + 1.2 + c * 3 + Math.sin(this.t * 1.3 + c * 5) * 0.4, z);
      this.mesh.setMatrixAt(n++, M);
    }
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true;
  }
  info() { return { fireflies: this.mesh.count }; }
}


// Chapter 3: the ability places' live side. The rules are wayland.js Trials (the Drip Tower's drips, sluice.js SluiceRun; stepped here each frame after you moved, its clock standing still while the game is paused: the islands and the gate move
// their blocks through LiveCells). This draws the rest: the drips; the Sluice Gate's gold plate with its
// three gate lights (one per row of the gate: lit = still open; one light also over the gate itself), the kelp and the bubble jets.
class WayPlaces extends Piece {
  constructor(scene) {
    super(scene);
    this.trials = this.s.world.trials ?? null; this.told = new Set(); this.clock = 0;
    if (!this.trials) return;
    this.drips = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(SHAFT.r, 10, 8), new THREE.MeshBasicMaterial({ color: 0x3a2a6e })); m.scale.y = 1.4; m.visible = false; this.group.add(m); return m; });
    // the Drip Tower's ice, made obvious (owner 2026-11-14): a glossy blue skin over its outside, shine streaks and icicles under the roof
    const T = SHAFT, ih = T.roof - T.floor, ice = new THREE.Mesh(new THREE.BoxGeometry(5.12, ih, 5.12), new THREE.MeshLambertMaterial({ color: 0x9fe4ff, emissive: 0x3a8ab0, emissiveIntensity: 0.35, transparent: true, opacity: 0.55, depthWrite: false }));
    ice.position.set(T.x + 0.5, T.floor + ih / 2, T.z + 0.5); this.group.add(ice);
    const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 });
    for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let k = 0; k < 3; k++) {
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 3 + k * 1.5), shineMat);
      sh.position.set(T.x + 0.5 + nx * 2.58 + (nz ? (k - 1) * 1.4 : 0), T.floor + 3 + k * 4, T.z + 0.5 + nz * 2.58 + (nx ? (k - 1) * 1.4 : 0));
      sh.rotation.set(0, Math.atan2(nx, nz), 0.35); this.group.add(sh);
    }
    const icicle = new THREE.ConeGeometry(0.16, 0.9, 5), icicleMat = new THREE.MeshLambertMaterial({ color: 0xd6f4ff, emissive: 0x5aa8d0, emissiveIntensity: 0.3 });
    for (let k = 0; k < 20; k++) {
      const side = k % 4, u = (Math.floor(k / 4) / 4 - 0.5) * 4.6, nx = [1, -1, 0, 0][side], nz = [0, 0, 1, -1][side];
      const c = new THREE.Mesh(icicle, icicleMat); c.rotation.x = Math.PI; c.scale.y = 0.7 + ((k * 7) % 5) / 6;
      c.position.set(T.x + 0.5 + nx * 2.62 + (nz ? u : 0), T.roof - 0.45 * c.scale.y, T.z + 0.5 + nz * 2.62 + (nx ? u : 0)); this.group.add(c);
    }
    // the Sluice Gate: the plate, its post of three lights (top row first), a light over the gate
    const S = SLUICE, gold = new THREE.MeshLambertMaterial({ color: 0xf2c418, emissive: 0x6a4a00 });
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.12, 20), gold); plate.position.set(S.plate.x + 0.5, 11.06, S.plate.z + 0.5); this.plate = plate;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.6, 0.25), new THREE.MeshLambertMaterial({ color: 0x8a6a44 })); post.position.set(S.plate.x + 1.9, 12.3, S.plate.z + 0.5);
    this.group.add(plate, post);
    this.lamps = [];
    const lampAt = (x, y, z) => [0, 1, 2].map(r => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), new THREE.MeshBasicMaterial({ color: 0x46d0e0 })); m.position.set(x, y + (2 - r) * 0.62, z); this.group.add(m); this.lamps.push({ m, r }); return m; });
    lampAt(S.plate.x + 1.9, 12.4, S.plate.z + 0.5);
    lampAt((S.gate.x0 + S.gate.x1 + 1) / 2, 11.4, S.gate.z + 0.5); // (over the gate, seen through the glass)
    // kelp: swaying ribbons in the kelp beds (instanced); bubble jets: streams of little bubbles along each jet
    this.kelp = []; const kelpMat = new THREE.MeshLambertMaterial({ color: 0x2e8b3a }), kelpGeo = new THREE.BoxGeometry(0.12, 2.6, 0.32);
    for (const k of S.kelp) for (let x = k.x0; x <= k.x1; x++) for (let z = k.z0; z <= k.z1; z++) if ((x * 7 + z * 3) % 2 === 0) this.kelp.push([x + 0.5 + Math.sin(x * 3.1 + z) * 0.3, z + 0.5 + Math.cos(x + z * 2.3) * 0.3, x * 1.7 + z]);
    this.kelpMesh = new THREE.InstancedMesh(kelpGeo, kelpMat, this.kelp.length); this.group.add(this.kelpMesh);
    this.jets = S.jets.map(j => { const n = Math.round(((j.x1 - j.x0 + 1) * (j.z1 - j.z0 + 1)) * 1.6); const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 6, 5), new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.8 }), n); this.group.add(mesh); return { j, mesh, n }; });
    this.dummy = new THREE.Object3D();
  }
  update(dt, p) {
    if (!this.trials) return;
    if (this.s.playing() && p) { this.clock += dt; for (const e of this.trials.step(p, dt)) this.event(e, p); }
    const ys = dripsAt(this.trials.t);
    this.drips.forEach((m, k) => { m.visible = k < ys.length; if (m.visible) m.position.set(SHAFT.x + 0.5, ys[k] + SHAFT.r, SHAFT.z + 0.5); });
    const R = this.trials.sluice, shut = R.since == null ? (R.wasOn ? 0 : 3) : rowsShut(R.since);
    for (const L of this.lamps) L.m.material.color.setHex(L.r < shut ? 0x3a2a20 : R.wasOn || R.since != null ? 0x7fe0a0 : 0x46d0e0);
    this.plate.position.y = R.wasOn ? 11.0 : 11.06;
    const t = this.clock, d = this.dummy, S = SLUICE;
    this.kelp.forEach(([x, z, ph], i) => { d.position.set(x, S.y0 + 1.3, z); d.rotation.set(Math.sin(t * 1.3 + ph) * 0.25, ph, Math.cos(t * 1.1 + ph) * 0.2); d.updateMatrix(); this.kelpMesh.setMatrixAt(i, d.matrix); });
    this.kelpMesh.instanceMatrix.needsUpdate = true;
    for (const { j, mesh, n } of this.jets) {
      const lx = j.x1 - j.x0 + 1, lz = j.z1 - j.z0 + 1, along = j.v[0] ? lx : lz;
      for (let i = 0; i < n; i++) {
        const u = ((i * 0.618 + t * 0.9) % 1) * along, w = ((i * 0.377) % 1), h = S.y0 + ((i * 0.733) % 1) * 2.8;
        d.position.set(j.v[0] ? j.x0 + u : j.x0 + w * lx, h, j.v[0] ? j.z0 + w * lz : j.z0 + u); d.rotation.set(0, 0, 0); d.scale.setScalar(0.6 + ((i * 0.29) % 1)); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix);
      }
      d.scale.setScalar(1);
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
  event(e, p) {
    const say = (id, text, small = false) => this.once(id, text, small);
    if (e.kind === 'knocked') { try { sound.play('pumpkinsplat'); } catch { /* optional */ } say('knocked', 'Splat! A drip knocked you off.'); }
    else if (e.kind === 'open') { try { sound.play('doorchime'); } catch { /* optional */ } say('open', 'The gate is open! Swim before it shuts!'); }
    else if (e.kind === 'shut') { try { sound.play('drawbridge'); } catch { /* optional */ } }
    else if (e.kind === 'through') { try { sound.play('win'); } catch { /* optional */ } say('through', 'You made it through the gate!'); }
  }
  once(id, text) { if (this.told.has(id)) return; this.told.add(id); this.game.ui?.toast(text); }
  info() {
    if (!this.trials) return {};
    const R = this.trials.sluice;
    return { trialsT: +this.trials.t.toFixed(2), drips: dripsAt(this.trials.t).length, gateShut: R.shown, gateSince: R.since == null ? null : +R.since.toFixed(2), through: R.through };
  }
}

// Step D's second pair (earthworks.js, things.js): Dig and Push. The rules are wayland.js Trials' EarthRun; this draws the boulders and
// the stone balls (round rocks with a drawn ink outline: the land is a drawing), the gold key, the warm-or-cold glow in each hole, the
// little flags of the Warm-or-Cold Dig (one falls with each wrong hole), and is the big button's "Dig!" (things.js aimedThing: only when
// the creature you are can dig and looks at soft earth). Without the ability a tap on soft earth says why once (THINGS.why).
const FAR = 56; // (blocks: a place's models further away than this are not drawn)
// the one line a creature without the ability is told, once a session (things.js THINGS[kind].why)
// an ending's sounds (the gap list of plans/chapter3-main.md section 7): how this friend comes free now, then the "free!" tune every
// rescue shares (sound.js 'rescue')
function endingSound(how) { try { if (how) sound.play(how); setTimeout(() => { try { sound.play('rescue'); } catch { /* optional */ } }, how ? 380 : 0); } catch { /* optional */ } }
function whyOnce(game, kind, text = THINGS[kind]?.why) { const id = 'thing:' + kind; if (!text || game.toldOnce?.has(id)) return; game.toldOnce?.add(id); game.ui?.toast(text); }
const EARTH_KINDS = new Set(['soft', 'ground']), FIRE_KINDS = new Set(['thorns', 'icewall', 'water', 'falls', 'ice', 'inkflow', 'inkstream']);
const WARM_COLOURS = [0xffd84a, 0xff3a2a, 0xff9a2a, 0xffe14a, 0x4aa8ff]; // 0 the key (gold), 1 red, 2 orange, 3 yellow, 4 cold blue
function outlined(geo, colour) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: colour, flatShading: true })));
  const ink = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x2a2018, side: THREE.BackSide })); ink.scale.setScalar(1.07); g.add(ink);
  return g;
}
class Earthworks extends Piece {
  constructor(scene) {
    super(scene);
    this.run = this.s.world.trials?.earth ?? null;
    if (!this.run) return;
    this.rocks = new Map();
    for (const r of this.run.boulders) {
      const m = outlined(new THREE.IcosahedronGeometry(1.0, 1), 0x8f8a80); m.scale.set(1, 0.95, 1);
      const moss = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), new THREE.MeshLambertMaterial({ color: 0x6a8a4a })); moss.position.set(0.3, 0.75, 0.2); moss.scale.y = 0.35; m.add(moss);
      this.group.add(m); this.rocks.set(r, m);
    }
    for (const r of this.run.balls) {
      const m = outlined(new THREE.SphereGeometry(0.48, 16, 12), 0xa8a294);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.485, 0.04, 6, 24), new THREE.MeshBasicMaterial({ color: 0x4a4038 })); m.add(band);
      const band2 = band.clone(); band2.rotation.y = Math.PI / 2; m.add(band2);
      this.group.add(m); this.rocks.set(r, m);
    }
    // the Warm-or-Cold Dig: a glow in each hole, the flags on its south rim, the gold key
    const P = this.s.world.earth.patch;
    this.glows = Array.from({ length: DIG_PATCH.digs + 1 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })); m.visible = false; this.group.add(m); return m; });
    this.flags = Array.from({ length: DIG_PATCH.digs }, (_, i) => {
      const g = new THREE.Group(), stick = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.1, 0.08), new THREE.MeshLambertMaterial({ color: 0x9a6a3a }));
      stick.position.y = 0.55; g.add(stick);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.32), new THREE.MeshBasicMaterial({ color: 0xe8402a, side: THREE.DoubleSide })); flag.position.set(0.27, 0.92, 0); g.add(flag);
      g.position.set(P.x0 + 0.5 + i * (P.n - 1) / (DIG_PATCH.digs - 1), P.g + 1, P.z0 + P.n + 0.5); this.group.add(g); return g;
    });
    this.key = new THREE.Group();
    const gold = new THREE.MeshLambertMaterial({ color: 0xf2c418, emissive: 0x8a6a00 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 16), gold); ring.position.y = 0.5; this.key.add(ring);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.6, 0.09), gold); shaft.position.y = 0.05; this.key.add(shaft);
    const bit = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.09), gold); bit.position.set(0.1, -0.15, 0); this.key.add(bit);
    this.key.visible = false; this.group.add(this.key); this.keyT = 0;
    this.clock = 0;
  }
  // the big button's word: Dig! when the creature you are can dig the soft earth you look at
  near(p) { const a = this.run && aimedThing(this.s.world, p, p.be?.abilities ?? []); return a && EARTH_KINDS.has(a.kind) ? a.word : null; }
  use(p) { const a = this.run && aimedThing(this.s.world, p, p.be?.abilities ?? []); if (!a || !EARTH_KINDS.has(a.kind)) return false; this.run.dig(a.cell, p.be.abilities); return true; }
  // a tap on soft earth you cannot dig: why (once)
  hit(block) {
    if (!this.run) return false;
    const th = thingAt(this.s.world, block.x, block.y, block.z), k = th && THINGS[th.kind];
    if (!k || !EARTH_KINDS.has(th.kind)) return false;
    const p = this.game.player;
    if ((p?.be?.abilities ?? []).includes(k.needs)) { this.run.dig(block, p.be.abilities); return true; }
    whyOnce(this.game, th.kind);
    return true;
  }
  why(kind) { whyOnce(this.game, kind); }
  update(dt) {
    if (!this.run) return;
    this.clock += dt;
    for (const e of this.run.log.splice(0)) this.event(e); // (everything since the last frame; Trials steps first, in WayPlaces)
    const me = this.game.player?.pos, far = (x, z) => !me || Math.hypot(me.x - x, me.z - z) > FAR; // (draw calls: things far away are not drawn)
    for (const [r, m] of this.rocks) {
      m.visible = !far(r.at[0], r.at[2]);
      const s = r.size / 2, k = r.from ? r.k : 1, a = r.from ?? r.at, b = r.at;
      m.position.set(a[0] + (b[0] - a[0]) * k + s, a[1] + (b[1] - a[1]) * k + s, a[2] + (b[2] - a[2]) * k + s);
      if (r.kind === 'ball' && r.from) { m.rotation.x += (b[2] - a[2]) * dt * 14; m.rotation.z -= (b[0] - a[0]) * dt * 14; }
      else if (r.kind === 'boulder' && r.from) { m.rotation.x += (b[2] - a[2]) * dt * 2.6; m.rotation.z -= (b[0] - a[0]) * dt * 2.6; }
    }
    const R = this.run, P = this.s.world.earth.patch, near = !far(P.x0 + 3, P.z0 + 3);
    for (const f of this.flags) f.visible = near;
    R.holesDug.forEach(([u, v, l], i) => { const m = this.glows[i]; m.visible = true; m.material.color.setHex(WARM_COLOURS[l]); m.position.set(P.x0 + u + 0.5, P.g - 1 + 0.06, P.z0 + v + 0.5); m.material.opacity = 0.65 + 0.3 * Math.sin(this.clock * 4 + i); });
    for (let i = R.holesDug.length; i < this.glows.length; i++) this.glows[i].visible = false;
    this.flags.forEach((f, i) => { const down = i >= R.digsLeft; f.rotation.z += ((down ? -1.45 : 0) - f.rotation.z) * Math.min(1, dt * 8); });
    if (R.found) { this.keyT += dt; this.key.visible = true; this.key.position.y = P.g - 0.6 + Math.min(1, this.keyT * 1.5) * 2.2; this.key.rotation.y = this.clock * 2.5; }
    else { this.key.visible = false; this.keyT = 0; }
  }
  event(e) {
    const say = t => this.game.ui?.toast(t), snd = n => { try { sound.play(n); } catch { /* optional */ } };
    if (e.kind === 'dug') { snd('break'); this.s.puff({ x: e.x + 0.5, y: e.y + 0.5, z: e.z + 0.5, colour: 0x6a4a2a }); }
    else if (e.kind === 'warm') { snd('break'); this.s.puff({ x: e.x + 0.5, y: e.y + 1, z: e.z + 0.5, colour: WARM_COLOURS[e.level] }, e.level < 4 ? 3 - e.level : 0); }
    else if (e.kind === 'found') { this.key.position.set(e.x + 0.5, e.y, e.z + 0.5); snd('win'); this.s.puff({ x: e.x + 0.5, y: e.y + 1.5, z: e.z + 0.5, colour: 0xffd84a }, 3); }
    else if (e.kind === 'case') { snd('doorchime'); say('The glass case is open!'); }
    else if (e.kind === 'rumble') { snd('drawbridge'); say('Rumble! The earth shuts and the key moves.'); }
    else if (e.kind === 'heavy') this.why(e.what);
    else if (e.kind === 'push') snd('break');
    else if (e.kind === 'roll') snd('boing');
    else if (e.kind === 'drop') { snd('cube'); }
  }
  info() { return this.run ? { earth: this.run.info() } : {}; }
}

// Step D's third pair (fireice.js): Burn and Freeze. The rules are wayland.js Trials' FireIceRun; this draws the brambles (a tangle of
// dark twigs with thorns over each hidden solid cell, instanced), flames (leaning the way the wind blows), the windsock at the Windy
// Bramble Tunnel's mouth and leaves blowing through it, foam rushing down the rapids, and the Frozen Falls' rough ice column.
// one bramble's geometry (cell-centred, about 1 block): 7 dark twigs crossing each other, two red thorns on each; vertex colours, merged
function brambleGeometry() {
  const pos = [], nor = [], col = [], tw = new THREE.Color(0x3e4a22), th = new THREE.Color(0xa83a2a), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const add = (geo, matrix, c) => {
    const g = geo.toNonIndexed(); g.applyMatrix4(matrix);
    const P = g.attributes.position.array, N = g.attributes.normal.array;
    for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); }
    for (let i = 0; i < P.length / 3; i++) col.push(c.r, c.g, c.b);
  };
  const twig = new THREE.BoxGeometry(0.09, 1.25, 0.09), thorn = new THREE.ConeGeometry(0.06, 0.2, 4);
  for (let k = 0; k < 7; k++) {
    const h = n => ((Math.sin(k * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
    e.set((h(3) - 0.5) * 2.2, h(4) * 3, (h(5) - 0.5) * 2.2); q.setFromEuler(e);
    const at = new THREE.Vector3(h(1) * 0.6 - 0.3, 0, h(2) * 0.6 - 0.3);
    add(twig, m.compose(at, q, new THREE.Vector3(1, 1, 1)), tw);
    for (let j = 0; j < 2; j++) {
      const v = new THREE.Vector3(0, j ? 0.3 : -0.25, 0.07).applyEuler(e).add(at), q2 = new THREE.Quaternion().setFromEuler(new THREE.Euler(e.x + Math.PI / 2, e.y + j * 2, e.z));
      add(thorn, m.compose(v, q2, new THREE.Vector3(1, 1, 1)), th);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
class FireIce extends Piece {
  constructor(scene) {
    super(scene);
    this.run = this.s.world.trials?.fireice ?? null;
    if (!this.run) return;
    const w = this.s.world, d = this.dummy = new THREE.Object3D();
    // brambles: one tangle per thorns cell (instanced: twigs + thorns)
    this.cells = [];
    for (const [i, o] of w.things) if (o.kind === 'thorns') { const y = Math.floor(i / (w.W * w.D)), r = i - y * w.W * w.D; this.cells.push([r % w.W, y, Math.floor(r / w.W), i]); }
    // a bramble = one merged geometry (a tangle of 7 twigs with thorns on each), one instance per cell: one draw call for all of them
    this.twigs = new THREE.InstancedMesh(brambleGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true }), this.cells.length);
    this.shown = this.cells.map(() => false); this.redraw = true;
    this.group.add(this.twigs);
    // flames: a few cones per burning spot
    this.flameMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(0.22, 0.8, 6), new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.85 }), 40);
    this.flameMesh.count = 0; this.group.add(this.flameMesh);
    this.fires = []; // { x, y, z, t, lean }
    // the windsock at the tunnel's mouth and leaves in the tunnel
    const T = w.fireice.tunnel;
    if (T) {
      const pole = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.2, 0.12), new THREE.MeshLambertMaterial({ color: 0x8a6a44 })); pole.position.set(T.x0 - 1.5, T.g + 2.6, T.z - 1.2);
      this.sock = new THREE.Group(); this.sock.position.set(T.x0 - 1.5, T.g + 4.0, T.z - 1.2);
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.12, 1.6, 10, 1, true), new THREE.MeshLambertMaterial({ color: 0xff6a2a, side: THREE.DoubleSide }));
      cone.rotation.z = Math.PI / 2; cone.position.x = 0.8; this.sock.add(cone);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.4, 10, 1, true), new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide })); band.rotation.z = Math.PI / 2; band.position.x = 0.9; this.sock.add(band);
      this.group.add(pole, this.sock); this.pole = pole;
      // owner 2026-11-29 (the wind was easy to miss): many big leaves and white wind streaks race through the tunnel and burst out of
      // its mouth (or get sucked in), one instanced mesh, coloured per instance; `WIND_LOOK.leaves` leaves, the rest streaks
      this.leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.34, 0.22), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }), WIND_LOOK.n); this.group.add(this.leaves);
      const span = T.x1 - T.x0 + 2 + WIND_LOOK.out;
      this.leafX = Array.from({ length: WIND_LOOK.n }, (_, i) => T.x0 - WIND_LOOK.out + ((i * 0.618) % 1) * span);
      const c = new THREE.Color();
      for (let i = 0; i < WIND_LOOK.n; i++) this.leaves.setColorAt(i, c.set(i < WIND_LOOK.leaves ? (i % 3 ? 0x6f9a2e : 0xa8782e) : 0xf4fbff));
    }
    // foam on the rapids
    this.foam = w.fireice.rapids.map(r => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.06, 0.12), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }), 30); this.group.add(m); return { r, m }; });
    // the frozen falls: rough ice, one block per frozen row
    const Fa = w.fireice.falls;
    if (Fa) {
      this.ice = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.7, 0), new THREE.MeshLambertMaterial({ color: 0xf4fbff, emissive: 0x9ad0f0, emissiveIntensity: 0.45, flatShading: true }), Fa.cells.length * 2);
      this.ice.count = 0; this.group.add(this.ice);
      // the running falls: white streaks pouring down its column (so a child sees it is a waterfall, not more of the cliff's ice)
      this.pour = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.9, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }), 36);
      this.group.add(this.pour);
    }
    this.group.traverse(o => { if (o.isInstancedMesh) o.frustumCulled = false; }); // (instances move after the bounds were taken)
    this.clock = 0;
  }
  // the big button: "Burn!" at brambles / an ice door, "Freeze!" at water (things.js; only when the creature you are can)
  near(p) { const a = this.run && aimedThing(this.s.world, p, p.be?.abilities ?? []); return a && FIRE_KINDS.has(a.kind) && !(a.kind === 'falls' && this.run.fallsT != null) ? a.word : null; }
  use(p) { const a = this.run && aimedThing(this.s.world, p, p.be?.abilities ?? []); if (!a || !FIRE_KINDS.has(a.kind)) return false; this.run.act(a.cell, p.be.abilities); return true; }
  hit(block) {
    if (!this.run) return false;
    const th = thingAt(this.s.world, block.x, block.y, block.z), k = th && THINGS[th.kind];
    if (!k || !FIRE_KINDS.has(th.kind)) return false;
    const p = this.game.player;
    if ((p?.be?.abilities ?? []).includes(k.needs)) { this.run.act(block, p.be.abilities); return true; }
    whyOnce(this.game, th.kind);
    return true;
  }
  update(dt) {
    if (!this.run) return;
    this.clock += dt;
    const R = this.run, w = this.s.world, d = this.dummy, me = this.game.player?.pos, far = (x, z) => !me || Math.hypot(me.x - x, me.z - z) > FAR;
    for (const e of R.log.splice(0)) this.event(e);
    const T0 = w.fireice.tunnel, Fa0 = w.fireice.falls;
    if (this.sock) this.sock.visible = this.pole.visible = this.leaves.visible = !far((T0.x0 + T0.x1) / 2, T0.z);
    for (const f of this.foam) f.m.visible = !far(f.r.x, (f.r.z0 + f.r.z1) / 2);
    if (this.ice) this.ice.visible = !far(Fa0.fx, Fa0.z);
    // brambles that are burnt away are not drawn
    let changed = this.redraw; this.redraw = false;
    this.cells.forEach(([x, y, z], c) => {
      const on = w.get(x, y, z) !== 0;
      if (on === this.shown[c] && !changed) return;
      this.shown[c] = on; changed = true;
      if (on) { d.position.set(x + 0.5, y + 0.5, z + 0.5); d.rotation.set(0, c * 1.7, 0); d.scale.setScalar(1); d.updateMatrix(); this.twigs.setMatrixAt(c, d.matrix); } else this.twigs.setMatrixAt(c, ZERO);
    });
    if (changed) this.twigs.instanceMatrix.needsUpdate = true;
    // flames
    this.fires = this.fires.filter(f => this.clock - f.t < (f.life ?? 1.1));
    let n = 0;
    const lean = windAt(R.windT).way;
    for (const f of this.fires) for (let k = 0; k < (f.roll ? 9 : 5) && n < 40; k++, n++) {
      if (f.tunnel) f.lean = lean;
      const a = this.clock - f.t, life = f.life ?? 1.1, s = Math.max(0.05, f.life ? 1 : 1 - a / life) * (0.7 + ((k * 0.37) % 0.6));
      if (f.roll) { // the backfire: a big ball of flames rolling back to the mouth
        const u = Math.min(1, a / WIND_LOOK.roll), big = 1.6;
        d.position.set(f.roll.from + (f.roll.to - f.roll.from) * u + Math.sin(k * 2.1 + this.clock * 20) * 0.35, f.y + 0.2 + Math.cos(k * 1.3 + this.clock * 17) * 0.4, f.z + Math.cos(k * 1.7) * 0.3);
        d.rotation.set(0, 0, 0.9); d.scale.setScalar(big * (0.7 + ((k * 0.37) % 0.6))); d.updateMatrix(); this.flameMesh.setMatrixAt(n, d.matrix); continue;
      }
      d.position.set(f.x + Math.sin(k * 2.1) * 0.3 + f.lean * a * 1.6, f.y + a * 0.8 + ((k * 0.29) % 0.4), f.z + Math.cos(k * 1.7) * 0.3);
      d.rotation.set(0, 0, -f.lean * 0.7); d.scale.set(s, s * (1 + Math.sin(this.clock * 18 + k) * 0.2), s); d.updateMatrix(); this.flameMesh.setMatrixAt(n, d.matrix);
    }
    this.flameMesh.count = n; this.flameMesh.visible = n > 0; this.flameMesh.instanceMatrix.needsUpdate = true;
    // the wind: the windsock, the leaves and the streaks
    const T = w.fireice.tunnel;
    if (T && this.sock) {
      const wind = windAt(R.windT), way = wind.way, L = WIND_LOOK;
      const turning = way > 0 && wind.left < L.warn; // (about to stop and blow at you: the sock flaps hard)
      this.sockYaw = (this.sockYaw ?? 0) + (((way < 0 ? Math.PI : 0)) - (this.sockYaw ?? 0)) * Math.min(1, dt * 4);
      this.sock.rotation.set(0, this.sockYaw + (turning ? Math.sin(this.clock * 23) * 0.35 : 0), way === 0 ? -1.1 : -0.1 + Math.sin(this.clock * (turning ? 20 : 9)) * (turning ? 0.25 : 0.06));
      const lo = T.x0 - L.out, span = T.x1 - T.x0 + 2 + L.out;
      this.leafX.forEach((x0, i) => {
        const streak = i >= L.leaves;
        this.leafX[i] += way * dt * (streak ? L.streak : L.leaf) * (0.8 + ((i * 0.41) % 0.4));
        if (this.leafX[i] > lo + span) this.leafX[i] -= span; if (this.leafX[i] < lo) this.leafX[i] += span;
        const x = this.leafX[i], outside = Math.max(0, T.x0 - x); // (outside the mouth they fan out)
        const fz = ((i * 0.71) % 1) - 0.5, fy = (i * 0.53) % 1;
        d.position.set(x, T.g + 1.15 + fy * 1.5 + outside * 0.12 * fy + (streak ? 0 : Math.sin(this.clock * 6 + i) * 0.12), T.z + 0.5 + fz * (0.8 + outside * 0.9));
        if (streak) { d.rotation.set(Math.PI / 2, 0, 0); d.scale.set(4 + (i % 3), 0.12, 1); }
        else { d.rotation.set(this.clock * 4 + i, i, way * 0.5); d.scale.setScalar(1); }
        if (way === 0) d.scale.setScalar(0);
        d.updateMatrix(); this.leaves.setMatrixAt(i, d.matrix);
      });
      this.leaves.instanceMatrix.needsUpdate = true;
    }
    // foam rushing down the rapids (none where frozen)
    for (const { r, m } of this.foam) {
      for (let i = 0; i < 30; i++) {
        const z = r.z0 + 2 + (((i * 0.618) + this.clock * RAPID.speed / (r.z1 + 4 - r.z0)) % 1) * (r.z1 + 2 - r.z0), x = r.x - 0.8 + ((i * 0.377) % 1) * 2.6;
        const frozen = R.frozen.has(w.index(Math.floor(x), r.w, Math.floor(z)));
        d.position.set(x, r.w + 1.02, z); d.rotation.set(0, 0, 0); d.scale.setScalar(frozen ? 0 : 1); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
      }
      m.instanceMatrix.needsUpdate = true;
    }
    // the frozen falls
    const Fa = w.fireice.falls;
    if (Fa && this.ice) {
      const rows = R.fallsRows();
      for (let k = 0; k < rows; k++) for (let j = 0; j < 2; j++) { const [x, y, z] = Fa.cells[k]; d.position.set(x + 0.5 + (j ? 0.18 : -0.18), y + 0.5 + j * 0.25, z + 0.55); d.rotation.set(k * 1.3 + j, k * 0.7 + j * 2, 0); d.scale.set(0.85, 0.9, 0.75); d.updateMatrix(); this.ice.setMatrixAt(k * 2 + j, d.matrix); }
      this.ice.count = rows * 2; this.ice.instanceMatrix.needsUpdate = true;
      this.pour.visible = this.ice.visible && rows === 0;
      if (this.pour.visible) {
        const H = Fa.cells.length;
        for (let i = 0; i < 36; i++) { const u = ((i * 0.618) + this.clock * 1.4) % 1; d.position.set(Fa.fx + 0.15 + ((i * 0.377) % 1) * 0.7, Fa.g + 1 + (1 - u) * H, Fa.z + Fa.d + 1.02); d.rotation.set(0, 0, 0); d.scale.set(1, 1 + (i % 3) * 0.4, 1); d.updateMatrix(); this.pour.setMatrixAt(i, d.matrix); }
        this.pour.instanceMatrix.needsUpdate = true;
      }
    }
  }
  event(e) {
    const say = t => this.game.ui?.toast(t), snd = n => { try { sound.play(n); } catch { /* optional */ } };
    if (e.kind === 'burnt' || e.kind === 'melted') { snd('fx:fire'); this.fires.push({ x: e.x + 0.5, y: e.y + 0.3, z: e.z + 0.5, t: this.clock, lean: 0 }); if (e.hole) this.s.puff({ x: e.x + 0.5, y: e.y + 1, z: e.z + 0.5, colour: 0xeaf6ff }, 1); }
    else if (e.kind === 'steam') { snd('fx:fire'); this.s.puff({ x: e.x + 0.5, y: e.y + 1.2, z: e.z + 0.5, colour: 0xf4f8fb }, 1); whyOnce(this.game, 'thickice', 'Fsssh! This ice is too thick to melt.'); }
    else if (e.kind === 'refroze') this.s.puff({ x: e.x + 0.5, y: e.y + 1, z: e.z + 0.5, colour: 0xd6f4ff }, 0.5);
    else if (e.kind === 'backfire') { snd('fx:fire'); const T = this.s.world.fireice.tunnel; this.fires = this.fires.filter(f => !f.tunnel); this.fires.push({ x: e.x + 0.5, y: T.g + 1.3, z: e.z + 0.5, t: this.clock, lean: -1, life: WIND_LOOK.roll + 0.3, roll: { from: e.x + 0.5, to: T.x0 - 1.5 } }); } // (a ball of fire rolls back out of the tunnel at you)
    else if (e.kind === 'lit') { snd('fx:fire'); this.fires.push({ x: e.x + 0.5, y: e.y + 0.3, z: e.z + 0.5, t: this.clock, lean: 0, life: WIND.burn, tunnel: true }); }
    else if (e.kind === 'whoosh') { snd('pumpkinsplat'); whyOnce(this.game, 'wind', 'Whoosh! The wind blew the fire back at you.'); }
    else if (e.kind === 'frozen' || e.kind === 'falls') { snd('fx:ice'); this.s.puff({ x: e.x + 0.5, y: e.y + 1, z: e.z + 0.5, colour: 0xd6f4ff }, 1); }
    else if (e.kind === 'melting') { snd('drawbridge'); say('Drip, drip... the ice is melting!'); }
    else if (e.kind === 'heavy') whyOnce(this.game, e.what);
  }
  info() { return this.run ? { fireice: this.run.info() } : {}; }
}

// Step D's fourth pair (slipthrough.js): Squeeze and Pass through. The rules are wayland.js Trials' SlipRun (and player.js: squashing
// flat, ghostly creatures through faded cells); this draws the cracks (jagged ink lines round each one, one instanced mesh), the Boulder
// Run's rolling stone wheels, the pencil houses' half-erased walls (faint paper with broken pencil lines) and the Sliding Smudge's inked
// walls with their rubbed-out patch and the pink eraser on top.
function pencilTexture(faded) { // a canvas: hatching (dark, inked) or a few broken pencil lines on paper (faded)
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = faded ? 'rgba(248,244,232,0.35)' : '#3a3a44'; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = faded ? 'rgba(90,90,100,0.55)' : 'rgba(20,20,26,0.9)'; g.lineWidth = faded ? 1.5 : 2;
  for (let i = -64; i < 64; i += faded ? 14 : 7) { if (faded && (i / 14) % 2) g.setLineDash([6, 7]); else g.setLineDash(faded ? [10, 5] : []); g.beginPath(); g.moveTo(i, 64); g.lineTo(i + 64, 0); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
class SlipPieces extends Piece {
  constructor(scene) {
    super(scene);
    this.run = this.s.world.trials?.slip ?? null;
    const S = this.s.world.slip;
    if (!this.run || !S) return;
    const d = this.dummy = new THREE.Object3D();
    // cracks: a few jagged ink strokes round each crack's opening (the cracked rocks' and the Boulder Run's)
    const cracks = [];
    for (const c of S.cracked) cracks.push({ x: c.x + 2.5, y: c.g + 1, z: c.z + 6.01, nx: 0, nz: 1 });
    for (const n of S.run?.nooks ?? []) cracks.push({ x: S.run.x + 0.01, y: S.run.g + 1, z: n + 1, nx: 1, nz: 0 });
    const strokes = [[-0.55, 0.15, 0.6, 0.4], [0.5, 0.2, -0.5, 0.5], [-0.35, 1.05, 0.9, 0.2], [0.3, 1.2, -0.7, 0.35], [-0.05, 1.45, 0.2, 0.3], [0.62, 0.7, 1.2, 0.3]]; // [u, v, angle, length] round the opening
    this.cracks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.06, 0.03), new THREE.MeshBasicMaterial({ color: 0x1a1a22 }), cracks.length * strokes.length);
    cracks.forEach((c, i) => strokes.forEach(([u, v, a, l], k) => {
      d.position.set(c.x + (c.nz ? u : 0), c.y + v, c.z + (c.nx ? u : 0)); d.rotation.set(0, c.nx ? Math.PI / 2 : 0, a); d.scale.set(l, 1, 1); d.updateMatrix(); this.cracks.setMatrixAt(i * strokes.length + k, d.matrix);
    }));
    this.group.add(this.cracks);
    // the Boulder Run: stone wheels
    const wheelGeo = new THREE.CylinderGeometry(0.92, 0.92, 0.8, 16), wheelMat = new THREE.MeshLambertMaterial({ color: 0x8f8a80, flatShading: true });
    this.wheels = [0, 1, 2].map(() => { const m = new THREE.Mesh(wheelGeo, wheelMat); m.rotation.z = Math.PI / 2; const g = new THREE.Group(); g.add(m); const ink = new THREE.Mesh(wheelGeo, new THREE.MeshBasicMaterial({ color: 0x2a2018, side: THREE.BackSide })); ink.rotation.z = Math.PI / 2; ink.scale.setScalar(1.06); g.add(ink); g.visible = false; this.group.add(g); return g; });
    // the pencil houses' faded walls: faint paper with broken pencil lines
    const fadedMat = new THREE.MeshBasicMaterial({ map: pencilTexture(true), transparent: true, depthWrite: false, side: THREE.DoubleSide, color: 0xffffff });
    this.fadedWalls = S.pencil.map(c => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 3), fadedMat); m.position.set(c.x + 4.5, c.g + 2, c.z + 2.5); this.group.add(m); return { m, x: c.x, z: c.z }; });
    // the Sliding Smudge: each wall drawn as an inked part each side of its rubbed-out patch, and a pink eraser riding along its top
    const M = S.smudge, inkMat = new THREE.MeshLambertMaterial({ map: pencilTexture(false), color: 0xffffff }), box = new THREE.BoxGeometry(1, 3, M.thick);
    this.smudge = M.walls.map(z0 => {
      const a = new THREE.Mesh(box, inkMat), b = new THREE.Mesh(box, inkMat), f = new THREE.Mesh(box, fadedMat);
      const er = new THREE.Mesh(new THREE.BoxGeometry(M.w * 0.8, 0.6, 1.2), new THREE.MeshLambertMaterial({ color: 0xf08aa8 }));
      this.group.add(a, b, f, er); return { z0, a, b, f, er };
    });
    this.group.traverse(o => { if (o.isInstancedMesh) o.frustumCulled = false; });
  }
  update(dt) {
    if (!this.run) return;
    const S = this.s.world.slip, R = this.run, me = this.game.player?.pos, far = (x, z) => !me || Math.hypot(me.x - x, me.z - z) > FAR;
    for (const e of R.log.splice(0)) this.event(e);
    const run = S.run, bs = run ? (far(run.x, (run.z0 + run.z1) / 2) ? [] : bouldersAt(R.runT)) : [];
    this.wheels.forEach((g, i) => { g.visible = i < bs.length; if (g.visible) { g.position.set(run.x + 0.5, run.g + 1.95, bs[i]); g.children.forEach(m => { m.rotation.x = bs[i] * 1.1; }); } });
    for (const w of this.fadedWalls) w.m.visible = !far(w.x, w.z);
    const M = S.smudge, mv = !far((M.x0 + M.x1) / 2, (M.z0 + M.room) / 2);
    this.smudge.forEach(({ z0, a, b, f, er }, k) => {
      for (const o of [a, b, f, er]) o.visible = mv;
      if (!mv) return;
      const s0 = smudgeAt(k, R.smudgeT), x0 = M.x0, x1 = M.x1 + 1, y = M.g + 2.5, z = z0 + M.thick / 2;
      const la = Math.max(0.001, s0 - x0), lb = Math.max(0.001, x1 - (s0 + M.w));
      a.scale.x = la; a.position.set(x0 + la / 2, y, z);
      b.scale.x = lb; b.position.set(x1 - lb / 2, y, z);
      f.scale.x = M.w; f.position.set(s0 + M.w / 2, y, z);
      er.position.set(s0 + M.w / 2, M.g + 4.3, z); er.rotation.z = Math.sin(R.t * 9) * 0.08;
    });
  }
  event(e) {
    const snd = n => { try { sound.play(n); } catch { /* optional */ } };
    if (e.kind === 'squished') { snd('pumpkinsplat'); whyOnce(this.game, 'boulder-run', 'Bonk! A rolling boulder pushed you back. Hide in a crack!'); }
    else if (e.kind === 'inked') { snd('twinplop'); whyOnce(this.game, 'inked', 'Inked in! Stay inside the rubbed-out patch.'); }
    else if (e.kind === 'heavy') whyOnce(this.game, e.what);
  }
  info() { return this.run ? { slip: this.run.info() } : {}; }
}

// Step D, night 2026-11-29/30, pair 1 (zapsprint.js): Zap and Sprint. The rules are wayland.js Trials' ZapSprintRun (and player.js: a
// sprinter's run builds up); this draws every machine's copper coil with its lamps (lit = charge left, going out one by one; the Spark
// Gate's lamps run along its lane and go dark from the mouth toward the gate), the doors and the gate sliding up, the fan's blades and
// its wind, a bolt from you to the coil you zap, the slam doors sliding down and their gold plates, the tumble bridges' clouds tumbling
// down, and dust kicked up behind a sprinter at full speed. All instanced; models far away are hidden (FAR). It is the big button's "Zap!".
function coilGeometry() { // a copper coil on a stone post, a lamp board on top, a yellow lightning sign: vertex colours, merged
  const pos = [], nor = [], col = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  const add = (geo, at, c, rot = null, scale = one) => {
    const g = geo.toNonIndexed(); g.applyMatrix4(m.compose(at, rot ? q.setFromEuler(rot) : q.identity(), scale));
    const P = g.attributes.position.array, N = g.attributes.normal.array, cc = new THREE.Color(c);
    for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); }
    for (let i = 0; i < P.length / 3; i++) col.push(cc.r, cc.g, cc.b);
  };
  add(new THREE.BoxGeometry(0.5, 0.25, 0.5), new THREE.Vector3(0, -0.375, 0), 0x6a6a72);         // the foot
  add(new THREE.CylinderGeometry(0.17, 0.17, 0.8, 10), new THREE.Vector3(0, 0.05, 0), 0x5a3a22); // the core
  for (let k = 0; k < 5; k++) add(new THREE.TorusGeometry(0.22, 0.06, 6, 14), new THREE.Vector3(0, -0.2 + k * 0.13, 0), 0xd07a32, new THREE.Euler(Math.PI / 2, 0, 0));
  add(new THREE.BoxGeometry(0.95, 0.28, 0.12), new THREE.Vector3(0, 0.62, 0), 0x3a3a44);        // the lamp board
  const bolt = new THREE.Shape([[0.06, 0.2], [-0.08, 0.0], [0.0, 0.0], [-0.06, -0.2], [0.1, 0.04], [0.02, 0.04]].map(([x, y]) => new THREE.Vector2(x, y)));
  for (const s of [1, -1]) add(new THREE.ShapeGeometry(bolt), new THREE.Vector3(0, 0.05, s * 0.2), 0xffd21a, new THREE.Euler(0, s > 0 ? 0 : Math.PI, 0), new THREE.Vector3(1.6, 1.6, 1));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
function fanGeometry() { // four blades round a hub, lying flat (it spins round y)
  const pos = [], nor = [], m = new THREE.Matrix4(), q = new THREE.Quaternion();
  const add = (geo, at, rot) => { const g = geo.toNonIndexed(); g.applyMatrix4(m.compose(at, q.setFromEuler(rot), new THREE.Vector3(1, 1, 1))); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); };
  add(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 12), new THREE.Vector3(0, 0, 0), new THREE.Euler());
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; add(new THREE.BoxGeometry(0.85, 0.05, 0.3), new THREE.Vector3(Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5), new THREE.Euler(0.35, -a, 0)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g;
}
const LAMP_ON = new THREE.Color(0xffe14a), LAMP_OFF = new THREE.Color(0x3a3428), ZAP_KINDS = new Set(['coil']);
class ZapSprint extends Piece {
  constructor(scene) {
    super(scene);
    this.run = this.s.world.trials?.zapsprint ?? null;
    const Z = this.s.world.zapsprint;
    if (!this.run || !Z) return;
    this.d = new THREE.Object3D(); this.clock = 0; this.bolts = []; this.chunks = []; this.dust = []; this.dustT = 0;
    // coils, and their lamps (five on each board; the gate's along its lane too)
    this.coilList = []; this.lampList = [];
    for (const s of this.run.machines) for (const c of s.m.coils) {
      this.coilList.push({ s, at: [c[0] + 0.5, c[1] + 0.5, c[2] + 0.5] });
      for (let k = 0; k < ZAP.lamps; k++) this.lampList.push({ s, k, n: ZAP.lamps, at: [c[0] + 0.5 + (k - 2) * 0.17, c[1] + 1.12, c[2] + 0.5], r: 0.07 });
    }
    for (const s of this.run.machines) s.m.lamps.forEach((at, k) => this.lampList.push({ s, k: s.m.lamps.length - 1 - k, n: s.m.lamps.length, at, r: 0.17 })); // (k from the gate: the mouth's lamps go out first)
    this.coils = new THREE.InstancedMesh(coilGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true }), this.coilList.length);
    this.lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), this.lampList.length);
    // the doors and the gate (metal), the slam doors (wood) and their plates (gold)
    const metal = new THREE.MeshLambertMaterial({ color: 0x9aa4b2, emissive: 0x1a2030 }), wood = new THREE.MeshLambertMaterial({ color: 0x8a5a2e });
    const panel = (cells, room, g) => {
      const xs = cells.map(c => c[0]), zs = cells.map(c => c[2]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
      const thinZ = x1 > x0 || (room && (z0 < room.z0 || z0 > room.z1));
      return { cx: (x0 + x1 + 1) / 2, cz: (z0 + z1 + 1) / 2, sx: thinZ ? x1 - x0 + 1 : 0.22, sz: thinZ ? 0.22 : z1 - z0 + 1, y: g + 2, open: 0 };
    };
    this.doorList = this.run.machines.filter(s => s.m.kind === 'door' || s.m.kind === 'gate').map(s => ({ s, ...panel(s.m.cells, s.m.room, s.m.g) }));
    this.slamList = this.run.slams.map(s => ({ s, ...panel(s.h.cells, s.h.room, s.h.g) }));
    this.doors = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 2, 1), metal, this.doorList.length);
    this.slamDoors = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 2, 1), wood, this.slamList.length);
    this.plates = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.46, 0.5, 0.08, 18), new THREE.MeshLambertMaterial({ color: 0xf2c418, emissive: 0x6a4a00 }), this.slamList.length);
    // the fan: blades over its grate, its wind (streaks rising while it runs)
    this.fanList = this.run.machines.filter(s => s.m.lift).map(s => ({ s, spin: 0, w: 0 }));
    this.fans = new THREE.InstancedMesh(fanGeometry(), new THREE.MeshLambertMaterial({ color: 0x6a7480 }), this.fanList.length * 4);
    this.wind = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.9, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }), 36);
    // a zap's bolt (a jagged line), tumbling clouds, a sprinter's dust
    this.bolt = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xfff27a })); this.bolt.geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(16 * 3 * 2), 3)); this.bolt.visible = false; this.bolt.frustumCulled = false;
    this.chunkMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.42, 0.5), new THREE.MeshLambertMaterial({ color: 0xffffff }), 120); this.chunkMesh.count = 0;
    this.dustMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), new THREE.MeshBasicMaterial({ color: 0xf0eadc, transparent: true, opacity: 0.8 }), 24); this.dustMesh.count = 0;
    this.lampList.forEach((_, i) => this.lamps.setColorAt(i, LAMP_OFF)); for (let i = 0; i < 120; i++) this.chunkMesh.setColorAt(i, LAMP_ON); // (the colour buffers exist from the start)
    this.group.add(this.coils, this.lamps, this.doors, this.slamDoors, this.plates, this.fans, this.wind, this.bolt, this.chunkMesh, this.dustMesh);
    this.group.traverse(o => { if (o.isInstancedMesh) o.frustumCulled = false; });
  }
  // the big button's word: "Zap!" when the creature you are can zap and looks at a coil
  near(p) { const a = this.run && aimedThing(this.s.world, p, p.be?.abilities ?? []); return a && ZAP_KINDS.has(a.kind) ? a.word : null; }
  use(p) { const a = this.run && aimedThing(this.s.world, p, p.be?.abilities ?? []); if (!a || !ZAP_KINDS.has(a.kind)) return false; this.run.zap(a.cell, p.be.abilities); return true; }
  hit(block) { // a tap on a coil: zap it if you can, else why (once)
    if (!this.run) return false;
    const th = thingAt(this.s.world, block.x, block.y, block.z);
    if (!th || !ZAP_KINDS.has(th.kind)) return false;
    const p = this.game.player;
    if ((p?.be?.abilities ?? []).includes('zap')) { this.run.zap(block, p.be.abilities); return true; }
    whyOnce(this.game, th.kind);
    return true;
  }
  update(dt, p) {
    if (!this.run) return;
    this.clock += dt;
    const R = this.run, d = this.d, me = this.game.player?.pos, far = (x, z) => !me || Math.hypot(me.x - x, me.z - z) > FAR;
    for (const e of R.log.splice(0)) this.event(e, p);
    const put = (mesh, i, show, f) => { if (show) { f(); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); } else mesh.setMatrixAt(i, ZERO); return show; };
    const reset = () => { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); };
    let any = false;
    this.coilList.forEach((c, i) => { any = put(this.coils, i, !far(c.at[0], c.at[2]), () => { reset(); d.position.set(...c.at); }) || any; });
    this.coils.visible = any; this.coils.instanceMatrix.needsUpdate = true;
    any = false;
    this.lampList.forEach((L, i) => {
      const lit = R.lit(L.s, L.n), on = L.k < lit, blink = on && L.k === lit - 1 && L.s.c < L.s.m.full * 0.25 && Math.sin(this.clock * 18) > 0; // (the last lamp blinks before it goes out)
      this.lamps.setColorAt(i, on && !blink ? LAMP_ON : LAMP_OFF);
      any = put(this.lamps, i, !far(L.at[0], L.at[2]), () => { reset(); d.position.set(...L.at); d.scale.setScalar(L.r * (on ? 1.15 : 1)); }) || any;
    });
    this.lamps.visible = any; this.lamps.instanceMatrix.needsUpdate = true; if (this.lamps.instanceColor) this.lamps.instanceColor.needsUpdate = true;
    // doors and the gate slide up while they are open (they hide in the wall over them), the slam doors slide down as their time runs out
    any = false;
    this.doorList.forEach((D, i) => {
      D.open += ((D.s.on ? 1 : 0) - D.open) * Math.min(1, dt * 9);
      any = put(this.doors, i, !far(D.cx, D.cz), () => { reset(); d.position.set(D.cx, D.y + D.open * 1.9, D.cz); d.scale.set(D.sx, 1, D.sz); }) || any;
    });
    this.doors.visible = any; this.doors.instanceMatrix.needsUpdate = true;
    any = false;
    this.slamList.forEach((D, i) => {
      const want = 1 - R.slamShut(D.s); D.open = want > D.open ? D.open + (want - D.open) * Math.min(1, dt * 14) : want;
      const show = !far(D.cx, D.cz);
      any = put(this.slamDoors, i, show, () => { reset(); d.position.set(D.cx, D.y + D.open * 1.9, D.cz); d.scale.set(D.sx, 1, D.sz); }) || any;
      const [px, pz] = D.s.h.plate;
      put(this.plates, i, show, () => { reset(); d.position.set(px + 0.5, D.s.h.gp + 1.04 - (R.t - D.s.since < 0.3 ? 0.03 : 0), pz + 0.5); });
    });
    this.slamDoors.visible = this.plates.visible = any; this.slamDoors.instanceMatrix.needsUpdate = this.plates.instanceMatrix.needsUpdate = true;
    // the fan
    any = false; let w = 0;
    this.fanList.forEach((F, i) => {
      const l = F.s.m.lift, on = F.s.c > 0, show = !far(l.x[0] + 1, l.z[0] + 1);
      F.w += ((on ? 22 : 0) - F.w) * Math.min(1, dt * (on ? 3 : 0.8)); F.spin += F.w * dt;
      for (let k = 0; k < 4; k++) any = put(this.fans, i * 4 + k, show, () => { reset(); d.position.set(l.x[0] + 0.5 + (k % 2), l.y[0] + 0.05, l.z[0] + 0.5 + (k >> 1)); d.rotation.y = F.spin + k; }) || any;
      if (on && show) for (let k = 0; k < this.wind.count && w < this.wind.count; k++, w++) {
        const u = ((k * 0.618) + this.clock * 0.9) % 1, H = l.y[1] - l.y[0];
        reset(); d.position.set(l.x[0] + 0.2 + ((k * 0.37) % 1) * 1.6, l.y[0] + u * H, l.z[0] + 0.2 + ((k * 0.71) % 1) * 1.6); d.updateMatrix(); this.wind.setMatrixAt(w, d.matrix);
      }
    });
    this.fans.visible = any; this.fans.instanceMatrix.needsUpdate = true;
    for (let k = w; k < this.wind.count; k++) this.wind.setMatrixAt(k, ZERO);
    this.wind.visible = w > 0; this.wind.instanceMatrix.needsUpdate = true;
    // the bolt
    this.bolts = this.bolts.filter(b => this.clock - b.t < 0.4);
    const b = this.bolts[this.bolts.length - 1];
    this.bolt.visible = !!b;
    if (b) {
      const P = this.bolt.geometry.attributes.position.array, n = 16, from = b.from, to = b.to;
      let prev = from;
      for (let k = 1; k <= n; k++) {
        const u = k / n, j = k === n ? 0 : 0.35 * Math.sin(u * Math.PI), pt = [from[0] + (to[0] - from[0]) * u + (Math.random() - 0.5) * j, from[1] + (to[1] - from[1]) * u + (Math.random() - 0.5) * j, from[2] + (to[2] - from[2]) * u + (Math.random() - 0.5) * j];
        P.set(prev, (k - 1) * 6); P.set(pt, (k - 1) * 6 + 3); prev = pt;
      }
      this.bolt.geometry.attributes.position.needsUpdate = true;
    }
    // tumbling clouds (and hurdles) falling away
    this.chunks = this.chunks.filter(c => this.clock - c.t < 1.3);
    this.chunks.forEach((c, i) => {
      const a = this.clock - c.t; reset();
      d.position.set(c.x + c.vx * a, c.y + c.vy * a - 9 * a * a, c.z + c.vz * a); d.rotation.set(a * c.r, a * c.r * 0.7, 0); d.scale.setScalar(Math.max(0.05, 1 - a / 1.3));
      d.updateMatrix(); this.chunkMesh.setMatrixAt(i, d.matrix); this.chunkMesh.setColorAt(i, c.colour);
    });
    this.chunkMesh.count = this.chunks.length; this.chunkMesh.visible = this.chunks.length > 0; this.chunkMesh.instanceMatrix.needsUpdate = true; if (this.chunkMesh.instanceColor) this.chunkMesh.instanceColor.needsUpdate = true;
    // dust behind a sprinter at full speed
    const P0 = this.game.player;
    if (P0?.be?.sprint && (P0.dash ?? 0) > 0.5 && P0.onGround && (this.dustT += dt) > 0.04) { this.dustT = 0; this.dust.push({ x: P0.pos.x - P0.vel.x * 0.03, y: P0.pos.y + 0.1, z: P0.pos.z - P0.vel.z * 0.03, t: this.clock }); if (this.dust.length > 24) this.dust.shift(); }
    this.dust = this.dust.filter(q => this.clock - q.t < 0.45);
    this.dust.forEach((q, i) => { const a = this.clock - q.t; reset(); d.position.set(q.x, q.y + a * 1.2, q.z); d.scale.setScalar(0.6 + a * 3); d.updateMatrix(); this.dustMesh.setMatrixAt(i, d.matrix); });
    this.dustMesh.count = this.dust.length; this.dustMesh.visible = this.dust.length > 0; this.dustMesh.instanceMatrix.needsUpdate = true;
  }
  event(e, p) {
    const snd = n => { try { sound.play(n); } catch { /* optional */ } };
    if (e.kind === 'zapped') {
      snd('zap'); const me = this.game.player?.pos;
      if (me) this.bolts.push({ t: this.clock, from: [me.x, me.y + 0.9, me.z], to: [e.x + 0.5, e.y + 0.6, e.z + 0.5] });
    } else if (e.kind === 'rundown') snd('crumble');
    else if (e.kind === 'heavy') whyOnce(this.game, e.what);
    else if (e.kind === 'crumble') { const plank = e.plank ?? e.y > SKY_TOP; this.chunks.push({ x: e.x + 0.5, y: e.y + 0.5, z: e.z + 0.5, vx: (Math.random() - 0.5) * 1.5, vy: 1 + Math.random(), vz: (Math.random() - 0.5) * 1.5, r: 2 + Math.random() * 4, t: this.clock, colour: new THREE.Color(plank ? 0x8a5a2e : 0xf4f6fa) }); if (this.chunks.length > 120) this.chunks.shift(); if (Math.random() < 0.3) snd('crumble'); }
    else if (e.kind === 'tumble') { snd('whoosh'); whyOnce(this.game, 'tumble', 'Run! The bridge is tumbling down!'); }
    else if (e.kind === 'puffed') { snd('boing'); const q = this.game.player?.pos; if (q) this.s.puff({ x: q.x, y: q.y, z: q.z, colour: 0xf4f6fa }); }
    else if (e.kind === 'plate') snd('checkpoint');
    else if (e.kind === 'slammed') snd('drawbridge');
    else if (e.kind === 'through') snd('win');
  }
  info() { return this.run ? { zapsprint: this.run.info(), dash: +(this.game.player?.dash ?? 0).toFixed(2), sprint: !!this.game.player?.be?.sprint, bolt: !!this.bolt?.visible, chunks: this.chunks?.length ?? 0 } : {}; }
}

// Step D, night 2026-11-29/30, pair 2 (growheal.js): Heal (Grow was taken out, owner 2026-12-05). The rules are wayland.js Trials'
// GrowHealRun; this draws the grey buds and the flower curtain (healed: they open in colour, their petals fall one by one until they wilt
// shut) and the Sunflower Steps (owner 2026-12-02 "make it readable": wilted = a thick grey-green stem with leaves, a big head hanging with
// dull droopy petals; healed: the stem stands up, the head rises flat as a platform with yellow petals that fall one by one; the next
// wilted head ringed by pulsing gold diamonds exactly while a heal now gets you across, GrowHealRun.healGlow; gold sparkles round the
// chest on the pillar). Instanced where there are many; far ones hidden (FAR). It is the big button's "Heal!", and a tap on a sunflower
// acts on it.
const GH_SAGE = new THREE.Color(0x87957a), GH_STRAW = new THREE.Color(0xc9bb8c), GH_GLOW = new THREE.Color(0xffd84a);
const GH_GREY = new THREE.Color(0x9a968e), GH_PINK = new THREE.Color(0xf07ab8), GH_LILAC = new THREE.Color(0xb07af0), GH_YELLOW = new THREE.Color(0xffd21a), GH_STEM = new THREE.Color(0x3a9a3a), GH_BROWN = new THREE.Color(0x6a3a1a), GH_GREYDARK = new THREE.Color(0x857f76);
class GrowHeal extends Piece {
  constructor(scene) {
    super(scene);
    this.run = this.s.world.trials?.growheal ?? null;
    if (!this.run) return;
    const R = this.run;
    this.d = new THREE.Object3D(); this.clock = 0;
    // bud doors and the flower curtain: petals (grey and closed, or open in colour), instanced
    this.doorList = R.doors.map(D => ({ D, open: 0 }));
    this.petals = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 8, 6), new THREE.MeshLambertMaterial({ color: 0xffffff }), Math.max(1, R.doors.length * 6));
    // the Sunflower Steps: stems (two pieces each: up, and the drooping neck), heads (a flat brown disc), petals round each head
    this.flowers = R.flowers;
    this.stems = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.28, 1, 8), new THREE.MeshLambertMaterial({ color: 0xffffff }), Math.max(1, this.flowers.length * 4)); // (stem, neck, two leaves: a squashed stem)
    this.heads = new THREE.InstancedMesh(new THREE.CylinderGeometry(SUN.r, SUN.r * 0.9, 0.3, 18), new THREE.MeshLambertMaterial({ color: 0xffffff }), Math.max(1, this.flowers.length));
    this.sunPetals = new THREE.InstancedMesh(new THREE.BoxGeometry(0.75, 0.12, 0.42), new THREE.MeshLambertMaterial({ color: 0xffffff }), Math.max(1, this.flowers.length * SUN.petals));
    const n0 = (m, n) => { for (let i = 0; i < n; i++) m.setColorAt(i, GH_GREY); };
    n0(this.petals, this.petals.count); n0(this.stems, this.stems.count); n0(this.heads, this.heads.count); n0(this.sunPetals, this.sunPetals.count);
    // the glow: gold diamonds round the next wilted head while a heal now gets you across, and sparkles round the chest on the pillar
    this.sunGlow = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshBasicMaterial({ color: 0xffd84a }), 60); this.sunGlow.count = 0; // (B4: 60: Budling's glow too)
    // B4: Budling's ball of thorny scribble (ink strokes, a red one or two), its string up into the sky; Budling inside (greyed)
    this.thorns = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), 40); this.thorns.count = 0;
    this.budModel = null; this.freeT = null;
    this.group.add(this.petals, this.stems, this.heads, this.sunPetals, this.sunGlow, this.thorns);
    this.group.traverse(o => { if (o.isInstancedMesh) o.frustumCulled = false; });
  }
  near(p) { return this.run?.aimed(p, p.be?.abilities ?? [])?.word ?? null; }
  offer(p) { return offerOf(this.run?.aimed(p, p.be?.abilities ?? [])); }
  tapOffer(o, d) { const p = this.game.player; return this.run && p?.be ? offerOf(this.run.aimedRay(o, d, p.be.abilities, HEAL.reach + o.distanceTo(p.eyePos))) : null; }
  use(p) { return !!this.run && this.run.use(p, p.be?.abilities ?? []); }
  // the guide arrow while Budling is caught (the gap list of plans/chapter3-main.md section 7): on the ground to the first sunflower,
  // riding one to the next, riding the last one to Budling's ball (its gold glow says when)
  aim(pos) {
    const R = this.run, A = STEPS.area, L = R?.last;
    if (!R || !L || R.bloomed || !pos || pos.x < A.x0 - 6 || pos.x > A.x1 + 7 || pos.z < A.z0 - 6 || pos.z > A.z1 + 7) return null;
    const S = R.seat, z = STEPS.z + 0.5;
    if (S?.f === L && L.healed != null) { const b = budBall(L, STEPS.z); return { x: b.x, z: b.z, text: (a, m) => (R.budGlow() ? '🌱 Heal Budling now!' : '🌱 Heal Budling when it glows') }; }
    const next = S ? R.flowers[S.f.k + 1] : R.flowers[0];
    if (!next) return null;
    return { x: next.x + 0.5, z, text: (a, m) => (S ? `🌻 Next sunflower ${a} ${m}m` : `🌱 Budling is stuck up high! Ride the sunflowers ${a} ${m}m`) };
  }
  hit(block) { return !!this.run && this.run.tapped(block, this.game.player?.be?.abilities ?? []); } // (a tap on a wilted door: act on it, or why once)
  tap(origin, dir) { // a tap on a sunflower (the ray from the camera: a bit more reach, the camera may be behind you)
    const p = this.game.player;
    if (!this.run || !p?.be) return false;
    return this.run.useRay(origin, dir, p.be.abilities, HEAL.reach + origin.distanceTo(p.eyePos));
  }
  update(dt, p) {
    if (!this.run) return;
    this.clock += dt;
    const R = this.run, d = this.d, me = this.game.player?.pos, far = (x, z) => !me || Math.hypot(me.x - x, me.z - z) > FAR;
    for (const e of R.log.splice(0)) this.event(e);
    const budKey = (this.game.beaten || []).includes(BUD.key);
    if (budKey !== R.bloomed) { R.setBloomed(budKey); R.freedAt = null; } // (B4: the saved key is the truth: a load, "Start this world over")
    const reset = () => { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); };
    const set = (mesh, i) => { d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); };
    // the doors: closed grey buds, or open in colour; the petals fall one by one as the bloom runs out
    let any = false;
    const v1 = this.v1 ??= new THREE.Vector3(), v2 = this.v2 ??= new THREE.Vector3(), v3 = this.v3 ??= new THREE.Vector3(), q1 = this.q1 ??= new THREE.Quaternion(), q2 = this.q2 ??= new THREE.Quaternion(), e1 = this.e1 ??= new THREE.Euler(), m1 = this.m1 ??= new THREE.Matrix4();
    this.doorList.forEach((L, i) => {
      const D = L.D, dd = D.d, show = !far(dd.x, dd.z), left = D.open ? Math.max(0, D.until - R.t) : 0, k = Math.ceil(left / 12 * 6 - 1e-9);
      L.open += ((D.open ? 1 : 0) - L.open) * Math.min(1, dt * 5);
      const [fx, fz] = dd.face, sx = fz, sz = -fx, o = L.open, yaw = Math.atan2(sx, sz); // (sideways along the wall: the petal's local z)
      for (let j = 0; j < 6; j++) {
        const side = j % 2 ? 1 : -1, row = j >> 1, falling = D.open && j >= k;
        if (!show || falling) { this.petals.setMatrixAt(i * 6 + j, ZERO); continue; }
        // closed: a tall grey bud filling the doorway, its petals wrapped round it, drooping out at the top; open: they fold out to the sides
        // of the doorway in colour (petal j: column `side`, row `row`)
        const an = j / 6 * Math.PI * 2;
        const cPos = v1.set(dd.x + Math.cos(an) * 0.2 + fx * 0.1, dd.y + 1.0, dd.z + Math.sin(an) * 0.2 + fz * 0.1);
        q1.setFromEuler(e1.set(0.12 * Math.sin(an) + fz * 0.22, -an, -0.12 * Math.cos(an) - fx * 0.22, 'YXZ'));
        const oPos = v2.set(dd.x + sx * side * 0.84 + fx * 0.5, dd.y + 0.45 + row * 0.6 + 0.1, dd.z + sz * side * 0.84 + fz * 0.5);
        q2.setFromEuler(e1.set(side * 0.5 * (row === 1 ? 0.6 : 1), yaw, 0, 'YXZ'));
        v1.lerp(v2, o); q1.slerp(q2, o);
        m1.compose(v1, q1, v3.set(0.3 + o * 0.08, 1.9 - o * 1.18, 0.42 + o * 0.08));
        this.petals.setMatrixAt(i * 6 + j, m1); this.petals.setColorAt(i * 6 + j, o > 0.5 ? (dd.kind === 'curtain' ? GH_LILAC : GH_PINK) : GH_GREY); any = true;
      }
    });
    this.petals.visible = any; this.petals.instanceMatrix.needsUpdate = true; if (this.petals.instanceColor) this.petals.instanceColor.needsUpdate = true;
    // the Sunflower Steps: wilted (a grey-green stem with drooping leaves, the big head hanging, its dull petals droopy) or well (the stem
    // up, leaves up, the head flat as a platform, yellow petals that fall one by one as its time runs out); the next head's gold ring
    // while a heal now gets you across; sparkles round the chest on the pillar until it is opened
    const St = this.s.world.growheal.steps, sunOn = St && !far(St.flowers[1].x, St.z);
    this.stems.visible = this.heads.visible = this.sunPetals.visible = !!sunOn;
    let gi = 0, ring = 0;
    if (sunOn) {
      const cz = St.z + 0.5;
      const HM = this.hm ??= new THREE.Matrix4(), LM = this.lm ??= new THREE.Matrix4(), q = this.hq ??= new THREE.Quaternion(), e = this.he ??= new THREE.Euler(), one = this.h1 ??= new THREE.Vector3(1, 1, 1), v = this.hv ??= new THREE.Vector3(), sc = this.hs ??= new THREE.Vector3(1.9, 1, 1.5);
      const pulse = 0.5 + 0.5 * Math.sin(this.clock * 7);
      this.flowers.forEach((f, i) => {
        const st = R.flowerState(f), y = R.headOf(f), wilted = st === 'wilted', bend = wilted ? 1 : st === 'droop' ? Math.min(1, (R.ct - f.healed - wellFor(f)) / SUN.droop) : 0; // (B4: the flowers' clock R.ct; bloomed: never droops)
        const glow = R.healGlow(f), sw = R.swayOf(f); // (B4: the last head's sway)
        const x = f.x + 0.5, g = St.g + 1, neck = wilted ? f.low + 1.2 : Math.max(g + 0.3, y - 0.3), hz = cz + 0.55 * bend + sw, hy = wilted ? f.low + 0.1 : y - 0.15 - 0.6 * bend;
        const stemCol = bend > 0.5 ? GH_SAGE : GH_STEM;
        reset(); d.position.set(x, (g + neck) / 2, cz); d.scale.set(1.5, Math.max(0.1, neck - g), 1.5); set(this.stems, i * 4); this.stems.setColorAt(i * 4, stemCol); // (the stem, thick, up to its neck)
        const nl = Math.hypot(hz - cz, hy - neck); // (its neck, bent over when it wilts)
        reset(); d.position.set(x, (neck + hy) / 2, (cz + hz) / 2); d.rotation.x = Math.atan2(hz - cz, hy - neck); d.scale.set(1.1, Math.max(0.05, nl), 1.1); set(this.stems, i * 4 + 1); this.stems.setColorAt(i * 4 + 1, stemCol);
        for (const [j, a, at] of [[2, Math.PI / 4, 0.3], [3, Math.PI * 1.25, 0.55]]) { // two leaves (a squashed stem), up when well, hanging when wilted
          reset(); d.position.set(x + Math.cos(a) * 0.75, g + (neck - g) * at, cz - Math.sin(a) * 0.75); d.rotation.set(0, a, bend > 0.5 ? -0.85 : 0.35, 'YXZ'); d.scale.set(3.6, 0.14, 1.7);
          set(this.stems, i * 4 + j); this.stems.setColorAt(i * 4 + j, stemCol);
        }
        HM.compose(v.set(x, hy, hz), q.setFromEuler(e.set(bend * 1.75, 0, 0)), one); // (the head: flat on top when well, hanging face down toward you when wilted)
        this.heads.setMatrixAt(i, HM); this.heads.setColorAt(i, wilted ? GH_GREYDARK : GH_BROWN);
        const left = wilted || R.bloomed ? SUN.petals : Math.ceil((1 - (R.ct - f.healed) / wellFor(f)) * SUN.petals - 1e-9); // (B4: bloomed = all its petals)
        for (let j = 0; j < SUN.petals; j++) {
          const k = i * SUN.petals + j, an = j / SUN.petals * Math.PI * 2;
          if (!wilted && j >= left) { this.sunPetals.setMatrixAt(k, ZERO); continue; } // (its petals fall one by one: the time it has left)
          LM.compose(v.set(Math.cos(an) * (SUN.r + 0.35), 0.02, Math.sin(an) * (SUN.r + 0.35)), q.setFromEuler(e.set(0, -an, wilted ? -1.1 + (glow ? 0.5 * pulse : 0) : 0.15)), sc);
          LM.premultiply(HM); this.sunPetals.setMatrixAt(k, LM); this.sunPetals.setColorAt(k, glow ? GH_GLOW : wilted || bend > 0.5 ? GH_STRAW : GH_YELLOW);
        }
        if (glow) for (let j = 0; j < 12; j++, ring++) { // gold diamonds round the head, pulsing: heal it now!
          const an = j / 12 * Math.PI * 2 + this.clock * 1.5, rr = SUN.r + 1.0 + 0.15 * pulse;
          LM.compose(v.set(Math.cos(an) * rr, 0.25, Math.sin(an) * rr), q.identity(), v2.setScalar(2.2 + 0.9 * pulse)); LM.premultiply(HM); this.sunGlow.setMatrixAt(gi++, LM);
        }
      });
      for (const m of [this.stems, this.heads, this.sunPetals]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
      gi = this.drawBud(St, gi);
      const P = St.pillar, chx = ((P.x0 + P.x1) >> 1), chz = ((P.z0 + P.z1) >> 1);
      if (this.s.world.get(chx, P.top + 1, chz) === B.CHEST) for (let j = 0; j < 8; j++) { // the chest on the pillar sparkles until it is opened
        const an = j / 8 * Math.PI * 2 + this.clock * 0.9, u = (this.clock * 0.6 + j / 8) % 1;
        reset(); d.position.set(chx + 0.5 + Math.cos(an) * 1.0, P.top + 1.3 + u * 1.6, chz + 0.5 + Math.sin(an) * 1.0); d.rotation.y = this.clock * 3 + j; d.scale.setScalar(2.2 * Math.sin(u * Math.PI)); set(this.sunGlow, gi++);
      }
    }
    this.sunGlow.count = gi; this.sunGlow.visible = gi > 0; this.sunGlow.instanceMatrix.needsUpdate = true; this.ringN = ring;
    if (!sunOn) { this.thorns.visible = false; if (this.budModel) this.budModel.visible = false; }
  }
  // B4: Budling in its ball of thorny scribble over the last sunflower (greyed; gold diamonds round it while a heal now lands; light
  // pouring in while you heal it); once free it hops out, spins, and is off to the Camp. -> the next free sunGlow slot
  drawBud(St, gi) {
    const R = this.run, L = R.last, d = this.d, T = this.clock, ball = budBall(L, St.z);
    const since = this.freeT == null ? Infinity : this.clock - this.freeT, show = !R.bloomed || since < 2.4;
    if (show && !this.budModel) { const m = buildModel(BUD.species); m.scale.setScalar(0.9); this.budModel = m; this.group.add(m); }
    if (!show && this.budModel) { this.group.remove(this.budModel); disposeModel(this.budModel); this.budModel = null; }
    let ti = 0;
    if (this.budModel) {
      const m = this.budModel, casting = R.cast ? Math.min(1, (R.t - R.cast.t0) / BUD.cast) : 0;
      m.visible = true;
      if (!R.bloomed) {
        this.budGrey(1 - casting * 0.7);
        m.position.set(ball.x, ball.y - 0.45 + Math.sin(T * 2) * 0.05, ball.z); m.rotation.set(0, Math.PI + Math.sin(T * 0.7) * 0.4, 0);
        animateModel(m, T * 0.3, false);
        // the scribble: ink strokes wound round it, a red one, a string up to the sky (they shrink as the heal pours in)
        const k = 1 - casting * 0.5;
        for (let j = 0; j < 14; j++) {
          const a = T * (j % 2 ? 1.3 : -0.9) + j * 1.7, r = (0.75 + 0.1 * Math.sin(j * 2.3)) * k;
          d.position.set(ball.x + Math.cos(a) * r, ball.y + Math.sin(a * 1.3 + j) * 0.55 * k, ball.z + Math.sin(a) * r); d.rotation.set(j * 0.7, a, a * 0.6 + j); d.scale.set(0.9 * k, 0.06, 0.06);
          d.updateMatrix(); this.thorns.setMatrixAt(ti, d.matrix); this.thorns.setColorAt(ti++, j % 5 === 2 ? BW_RED : BW_INK);
        }
        d.position.set(ball.x, ball.y + 4.5, ball.z); d.rotation.set(0, 0, Math.sin(T * 0.8) * 0.05); d.scale.set(0.05, 8, 0.05); d.updateMatrix(); this.thorns.setMatrixAt(ti, d.matrix); this.thorns.setColorAt(ti++, BW_INK);
        const glow = R.budGlow(), pulse = 0.5 + 0.5 * Math.sin(T * 7);
        if (glow || casting) for (let j = 0; j < 14 && gi < 60; j++) { // gold diamonds round it: heal it now! (while healing: drawn in)
          const an = j / 14 * Math.PI * 2 + T * 1.8, rr = (1.25 + 0.15 * pulse) * (1 - casting * 0.6);
          d.position.set(ball.x + Math.cos(an) * rr, ball.y + Math.sin(an * 2 + T) * 0.3, ball.z + Math.sin(an) * rr); d.rotation.set(0, T * 3 + j, 0); d.scale.setScalar(2.2 + 0.9 * pulse); d.updateMatrix(); this.sunGlow.setMatrixAt(gi++, d.matrix);
        }
      } else { // free: colours back, a hop, a spin, smaller and gone (off to the Camp)
        this.budGrey(0);
        const h = Math.max(0, Math.sin(since * 6)) * 0.8 * Math.max(0, 1 - since / 2.4);
        m.position.set(ball.x, ball.y - 0.45 + h, ball.z); m.rotation.set(0, Math.PI + since * 3, 0); m.scale.setScalar(0.9 * Math.max(0.05, Math.min(1, (2.4 - since) * 1.5)));
        animateModel(m, T, true);
      }
    }
    this.thorns.count = ti; this.thorns.visible = ti > 0; this.thorns.instanceMatrix.needsUpdate = true; if (this.thorns.instanceColor) this.thorns.instanceColor.needsUpdate = true;
    return gi;
  }
  budGrey(k) { // (as the Ink Marsh's Rubbit: each colour pulled toward its grey)
    this.budModel?.traverse(o => {
      if (!o.isMesh) return;
      for (const mat of Array.isArray(o.material) ? o.material : [o.material]) {
        if (!mat?.color) continue;
        const c = mat.userData.budOrig ??= mat.color.clone(), l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
        mat.color.setRGB(c.r + (l * 0.8 - c.r) * 0.8 * k, c.g + (l * 0.8 - c.g) * 0.8 * k, c.b + (l * 0.82 - c.b) * 0.8 * k);
      }
    });
  }
  event(e) {
    const snd = n => { try { sound.play(n); } catch { /* optional */ } };
    if (e.kind === 'healed') { snd('flowerpop'); if (e.x != null) this.s.puff({ x: e.x, y: e.y + 1, z: e.z, colour: 0xf07ab8 }); }
    else if (e.kind === 'rise') snd('heal');
    else if (e.kind === 'droop' || e.kind === 'wilted') { if (e.what !== 'sunflower' || e.kind === 'droop') snd('wobble'); }
    else if (e.kind === 'heavy') whyOnce(this.game, e.what);
    // B4: Budling
    else if (e.kind === 'budsee') whyOnce(this.game, 'budsee', 'Budling is stuck in the thorns! Stand by it and Heal! when it glows.');
    else if (e.kind === 'budcast') snd('heal');
    else if (e.kind === 'budstop') whyOnce(this.game, 'budstop', 'Keep still while you heal!');
    else if (e.kind === 'flick') { snd('boing'); whyOnce(this.game, 'budflick', 'Ouch! The thorns flicked you off. Heal only when it glows!'); }
    else if (e.kind === 'freed') { this.freeT = this.clock; endingSound('thornsnap'); this.s.puff({ x: e.x, y: e.y, z: e.z, colour: 0xffd21a }, 1); rescueHere(this.game, BUD.id); }
  }
  info() { return this.run ? { growheal: this.run.info(), glowing: this.run.flowers.map(f => this.run.healGlow(f)), glowDrawn: this.sunGlow?.visible ? this.ringN ?? 0 : 0, budDrawn: !!this.budModel?.visible, thornsDrawn: this.thorns?.visible ? this.thorns.count : 0 } : {}; }
}

// Owner 2026-12-05 (burrowrun.js): the Burrow Run, Dig's deeper place in Root Run's place. The rules are wayland.js Trials' BurrowRun; this
// draws the clue on every face of earth you can dig now: a pink worm wriggling in and out of the earth that leads on, a grey scribble curl
// spinning out of a dead end (the same "something pokes out", so you must look); a dig crumbling (crumbs burst off its face); the earth
// falling back in behind you (in a dug block's last BURROW.warn s: a crack in its roof, crumbs trickling down, then a curtain of earth
// coming down from the roof); a scribble's cave-in (every open block fills, the scribble grows in the dead end); gold sparkles under the
// skylight while the chest is shut. Two instanced meshes (the clues unlit, so they show in the dark tunnel; the earth lit), hidden when far.
const BW_PINK = new THREE.Color(0xf27aa0), BW_HEAD = new THREE.Color(0xff9cc0), BW_EYE = new THREE.Color(0x1a1016), BW_INK = new THREE.Color(0x3a3a46), BW_RED = new THREE.Color(0xe8302a), BW_GOLD = new THREE.Color(0xffd84a);
const BW_EARTH = new THREE.Color(0x8a5a32), BW_CRUMB = new THREE.Color(0x6e4626), BW_CRACK = new THREE.Color(0x2a1a10);
class BurrowLook extends Piece {
  constructor(scene) {
    super(scene);
    this.run = this.s.world.trials?.burrow ?? null;
    if (!this.run) return;
    this.d = new THREE.Object3D(); this.clock = 0;
    const geo = new THREE.BoxGeometry(1, 1, 1);
    this.clue = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 200);
    this.dirt = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x24180c }), 260);
    for (const m of [this.clue, this.dirt]) { m.frustumCulled = false; m.count = 0; m.setColorAt(0, BW_PINK); this.group.add(m); }
    const R = this.s.world.burrow; this.mid = [(R.x0 + R.x1 + 1) / 2, (R.z0 + R.z1 + 1) / 2];
    this.moles = null; this.freedT = -99; // (B1: the mole family's models, built when near; when they were freed)
  }
  // B1, the ending: the mole family in its den: grey, trembling, wound in the Scribble's ink while trapped; freed: colours back, a hop,
  // then they dig down out of sight (off to Inkpot Camp). Their models only while near (and for 3.4 s after the freeing).
  molesShow(on) {
    const W = this.s.world.burrow;
    if (on && !this.moles) {
      const [gx, gz] = [W.cells.find(c => c.leaf === 'room').x + 0.5, W.room.z1 + 1];
      this.moles = W.moles.map(([x, z, s]) => { const m = buildModel('magmole'); m.position.set(x, W.f, z); m.rotation.y = Math.atan2(gx - x, gz - z); m.userData.size = s * 0.9; m.scale.setScalar(s * 0.9); this.group.add(m); return m; });
      this.molesGrey(1);
    } else if (!on && this.moles) { for (const m of this.moles) { this.group.remove(m); disposeModel(m); } this.moles = null; }
  }
  molesGrey(k) { // (as MarshLook's palGrey: each colour pulled toward its grey)
    for (const m of this.moles ?? []) m.traverse(o => {
      if (!o.isMesh) return;
      for (const mat of Array.isArray(o.material) ? o.material : [o.material]) {
        if (!mat?.color) continue;
        const c = mat.userData.moleOrig ??= mat.color.clone(), l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
        mat.color.setRGB(c.r + (l * 0.8 - c.r) * 0.85 * k, c.g + (l * 0.8 - c.g) * 0.85 * k, c.b + (l * 0.82 - c.b) * 0.85 * k);
        if (mat.emissive) { const e = mat.userData.moleEm ??= mat.emissive.clone(); mat.emissive.setRGB(e.r * (1 - k), e.g * (1 - k), e.b * (1 - k)); }
      }
    });
  }
  near(p) { return this.run?.aimed(p, p.be?.abilities ?? [])?.word ?? null; }
  offer(p) { return offerOf(this.run?.aimed(p, p.be?.abilities ?? [])); }
  tapOffer(o, d) { const p = this.game.player; return this.run && p?.be ? offerOf(this.run.aimedRay(o, d, p.be?.abilities ?? [], BURROW.reach + o.distanceTo(p.eyePos))) : null; }
  // the guide arrow while the mole family is trapped (the gap list of plans/chapter3-main.md section 7): near the hill, to the face you dig
  // in at; inside, to the face the worm pokes out of (the same clue you see: never straight at the den, which is the naive way); after a
  // dig, while no face is ready, to the last face it showed
  aim(pos) {
    const R = this.run, W = this.s.world.burrow;
    if (!R || !W || R.freed || !pos) return null;
    if (pos.x < W.x0 - 8 || pos.x > W.x1 + 9 || pos.z < W.z0 - 8 || pos.z > W.z1 + 10) { this.wormAt = null; return null; }
    const inside = pos.x >= W.x0 && pos.x < W.x1 + 1 && pos.z >= W.z0 && pos.z < W.z1 + 1 && pos.y < W.f + 2;
    if (!inside) { this.wormAt = null; const c = W.cells.find(q => q.parent == null) ?? W.cells[0]; return { x: c.x + 0.5, z: c.z + 0.5, text: (a, m) => `🐭 Moles trapped in the hill! Dig in ${a} ${m}m` }; }
    const f = R.faces().find(q => q.worm), c = f && W.cells[f.k];
    if (c) this.wormAt = { x: c.x + 0.5, z: c.z + 0.5 };
    return this.wormAt ? { ...this.wormAt, text: (a, m) => (m < 2 ? '🪱 Dig where the worm is!' : `🪱 The worm ${a} ${m}m`) } : null;
  }
  use(p) { return !!this.run && this.run.use(p, p.be?.abilities ?? []); }
  hit(block) { return !!this.run && this.run.tapped(block, this.game.player?.be?.abilities ?? []); } // (E / a tap on its earth: dig it, or why once)
  tap(origin, dir) { // a tap on the earth you can dig (the ray from the camera: a bit more reach, the camera may be behind you)
    const p = this.game.player;
    if (!this.run || !p?.be) return false;
    return this.run.useRay(origin, dir, p.be.abilities, BURROW.reach + origin.distanceTo(p.eyePos));
  }
  update(dt) {
    if (!this.run) return;
    this.clock += dt;
    const R = this.run, W = R.R, me = this.game.player?.pos, d = this.d, F = W.f, T = this.clock, cells = W.cells;
    for (const e of R.log.splice(0)) this.event(e);
    const fam = (this.game.beaten || []).includes(MOLES_KEY); // (B1: the saved key is the truth: a load, "Start this world over")
    if (fam !== R.freed) R.setFreed(fam);
    const on = !!me && Math.hypot(me.x - this.mid[0], me.z - this.mid[1]) < FAR;
    this.clue.visible = this.dirt.visible = on;
    this.molesShow(on && (!R.freed || T - this.freedT < 3.4));
    if (!on) return;
    if (!R.freed && Math.hypot(me.x - this.mid[0], me.z - this.mid[1]) < 16) whyOnce(this.game, 'burrowmoles', 'A mole family is stuck in this hill! Dig your way to them.');
    const put = (m, i, x, y, z, sx, sy, sz, c, ry = 0, rx = 0, rz = 0) => { d.position.set(x, y, z); d.rotation.set(rx, ry, rz); d.scale.set(sx, sy, sz); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, c); };
    let ci = 0, di = 0;
    const CN = 196, DN = 256;
    if (this.moles) { // B1: the mole family: grey and trembling in the Scribble's ink; freed: colours back, a hop, then down out of sight
      const since = T - this.freedT, k = R.freed ? Math.max(0, 1 - since / 0.8) : 1;
      this.molesGrey(k);
      this.moles.forEach((m, i) => {
        const [x, z, s] = W.moles[i], sz = m.userData.size;
        if (!R.freed) {
          m.position.set(x + Math.sin(T * 31 + i) * 0.02, F, z); animateModel(m, T * 0.3, false);
          for (let j = 0; j < 8 && ci < CN; j++) { const a = T * (2.4 + i * 0.3) + j * 0.8, r = 0.45 * s; put(this.clue, ci++, x + Math.cos(a) * r, F + 0.15 + (j % 4) * 0.2 * s, z + Math.sin(a) * r, 0.42 * s, 0.035, 0.035, j === 5 ? BW_RED : BW_INK, -a, 0, (j % 3 - 1) * 0.5); }
        } else {
          const hop = Math.max(0, Math.sin(since * 8 + i)) * 0.35 * Math.max(0, 1 - since / 2.2), down = Math.max(0, since - 2.4);
          m.position.set(x, F + hop - down * 1.3, z); m.scale.setScalar(sz * Math.max(0.05, 1 - down)); animateModel(m, T, true);
          if (down > 0) for (let j = 0; j < 4 && di < DN; j++) { const a = T * 6 + j * 1.6 + i; put(this.dirt, di++, x + Math.cos(a) * 0.35, F + 0.15 + Math.abs(Math.sin(a)) * 0.3, z + Math.sin(a) * 0.35, 0.12, 0.12, 0.12, BW_CRUMB, a); }
        }
      });
    }
    // the clues on every face you can dig now
    for (const fc of R.faces()) {
      const f = faceOf(cells, F, fc.k), bx = -f.dx, bz = -f.dz, sx = f.dz, sz = -f.dx; // (b: out of the face toward you; s: along it)
      if (fc.worm) { // a pink worm wriggling out of the earth (in and out), its head bobbing, two eyes
        const ext = 0.55 + 0.45 * Math.sin(T * 2.2 + fc.k * 1.7);
        for (let j = 0; j < 6 && ci < CN - 2; j++) {
          const o = 0.04 + j * 0.075 * ext, w = Math.sin(T * 7 + j * 0.9) * 0.07 * (j / 5), y = f.y - 0.12 + Math.sin(T * 5 + j) * 0.03 * (j / 5) + j * 0.025 * ext;
          const s = j === 5 ? 0.15 : 0.12 - j * 0.004;
          put(this.clue, ci++, f.x + bx * o + sx * w, y, f.z + bz * o + sz * w, s, s, s, j === 5 ? BW_HEAD : BW_PINK, Math.atan2(bx, bz));
          if (j === 5) for (const e of [-1, 1]) put(this.clue, ci++, f.x + bx * (o + 0.075) + sx * (w + e * 0.045), y + 0.04, f.z + bz * (o + 0.075) + sz * (w + e * 0.045), 0.03, 0.04, 0.03, BW_EYE);
        }
      } else { // a grey scribble curl spinning out of a dead end (one red stroke in it)
        for (let j = 0; j < 7 && ci < CN; j++) {
          const a = T * 3.2 + j * 0.9, r = 0.16 - j * 0.012, o = 0.05 + j * 0.05;
          put(this.clue, ci++, f.x + bx * o + sx * Math.cos(a) * r, f.y + Math.sin(a) * r, f.z + bz * o + sz * Math.cos(a) * r, 0.2, 0.035, 0.035, j === 3 ? BW_RED : BW_INK, Math.atan2(sx, sz), 0, a + 1.4);
        }
      }
    }
    // a dig crumbling, earth falling back in, a cave-in
    for (const C of R.cells) {
      const k = C.c.k, st = R.stateOf(k), cx = C.c.x + 0.5, cz = C.c.z + 0.5;
      if (st.st === 'digging') { // crumbs burst off its face
        const f = faceOf(cells, F, k);
        for (let j = 0; j < 8 && di < DN; j++) { const a = j * 0.785, u = st.k; put(this.dirt, di++, f.x - f.dx * u * 0.4 + f.dz * Math.cos(a) * 0.35 * u, f.y - 0.2 + Math.sin(a) * 0.5 * u - u * u * 0.5, f.z - f.dz * u * 0.4 - f.dx * Math.cos(a) * 0.35 * u, 0.12, 0.12, 0.12, BW_CRUMB, a); }
        continue;
      }
      if (st.st !== 'open' && st.st !== 'caving') continue;
      const fill = st.st === 'caving' ? st.k : st.falling ? (st.k * W.fill - (W.fill - W.warn)) / W.warn : 0; // (0..1: how far the falling in has got)
      if (fill <= 0) continue;
      if (di < DN) put(this.dirt, di++, cx, F + 1.985, cz, 0.9, 0.03, 0.08 + 0.5 * fill, BW_CRACK, k * 0.7); // a crack in its roof
      for (let j = 0; j < 5 && di < DN; j++) { // crumbs trickling down from the roof
        const u = (T * 1.6 + j * 0.37 + k * 0.13) % 1, ox = Math.sin(j * 2.1 + k) * 0.3, oz = Math.cos(j * 1.3 + k) * 0.3;
        put(this.dirt, di++, cx + ox, F + 2 - u * 2, cz + oz, 0.09, 0.09, 0.09, BW_CRUMB, j);
      }
      const h = 2 * Math.max(0, (fill - 0.4) / 0.6); // a curtain of earth coming down from the roof in the last part
      if (h > 0 && di < DN) put(this.dirt, di++, cx, F + 2 - h / 2, cz, 0.98, h, 0.98, BW_EARTH);
      if (st.st === 'caving' && C.c.leaf === 'dead') for (let j = 0; j < 10 && ci < CN; j++) { const a = T * 4 + j * 0.63; put(this.clue, ci++, cx + Math.cos(a) * 0.3, F + 1 + Math.sin(a * 1.3) * 0.5, cz + Math.sin(a) * 0.3, 0.5, 0.05, 0.05, j % 4 ? BW_INK : BW_RED, a, j, a * 0.7); } // (the Scribble: a big tangle)
    }
    // gold sparkles under the skylight while the chest is shut (the goal, seen from the hill's top)
    const [chx, chz] = W.chest;
    if (this.s.world.get(chx, F, chz) === B.CHEST) for (let j = 0; j < 8 && ci < CN; j++) {
      const an = j / 8 * Math.PI * 2 + T * 0.9, u = (T * 0.6 + j / 8) % 1, s = 0.14 * Math.sin(u * Math.PI) + 0.02;
      put(this.clue, ci++, chx + 0.5 + Math.cos(an) * 0.9, F + 0.4 + u * 1.4, chz + 0.5 + Math.sin(an) * 0.9, s, s, 0.05, BW_GOLD, T * 3 + j, 0.6);
    }
    this.clue.count = ci; this.dirt.count = di;
    for (const m of [this.clue, this.dirt]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
  event(e) {
    const snd = n => { try { sound.play(n); } catch { /* optional */ } };
    if (e.kind === 'dug') { snd('crumble'); this.s.puff({ x: e.x, y: e.y, z: e.z, colour: 0x8a5a32 }); }
    else if (e.kind === 'scribbled') { snd('wobble'); this.s.puff({ x: e.x, y: e.y, z: e.z, colour: 0x3a3a46 }); }
    else if (e.kind === 'caught') { snd('boing'); whyOnce(this.game, 'burrow' + e.why, e.why === 'scribble' ? 'Scribble! That way was a dead end. Dig where the worm is!' : 'The earth fell back in! Keep digging.'); }
    else if (e.kind === 'reach') { snd('win'); const [x, z] = this.s.world.burrow.chest; this.s.puff({ x: x + 0.5, y: this.s.world.burrow.f + 1, z: z + 0.5, colour: 0xffd84a }, 1); }
    else if (e.kind === 'freed') { // B1: the mole family is free: saved at once (they wait at the Camp), the way through the hill opens for good
      const W = this.s.world.burrow; this.freedT = this.clock; endingSound('molesfree');
      for (const [x, z] of W.moles) this.s.puff({ x, y: W.f + 0.6, z, colour: 0xff8a3a });
      for (const c of W.cells.filter(q => !q.dead).filter((q, i) => i % 5 === 0)) this.s.puff({ x: c.x + 0.5, y: W.f + 1, z: c.z + 0.5, colour: 0x8a5a32 });
      rescueHere(this.game, 'moles');
    }
    else if (e.kind === 'heavy') whyOnce(this.game, e.what);
  }
  info() { return this.run ? { burrow: this.run.info(), burrowClues: this.clue.visible ? this.clue.count : 0, burrowDirt: this.dirt.visible ? this.dirt.count : 0, burrowWord: this.game.player ? this.near(this.game.player) : null, moles: this.moles ? (this.run.freed ? 'free' : 'grey') : null } : {}; }
}

// Step D, night 2026-11-29/30, pair 3 (sneaksense.js): Sneak and Sense. The rules are wayland.js Trials' SneakSenseRun; this draws the
// watchers (grey scribble guards with one big eye and a lantern; Snoozle a bit bigger, with a nightcap), their light lying on the ground
// as a yellow cone (exactly where you are seen), a "!" when one sees you, a "?" when one squints at a sneaker that walks, "z" while
// Snoozle naps; the cloud lifts (a cloud on the ground with a blue arrow; you ride it up); the echo's ring and the hush stones glowing
// where its ring reached them, fading; the stone you stand on, faint and shaking before it drops; a dropped stone falling. All instanced
// or one mesh each; models far away are hidden (FAR). It is the big button's "Echo!" (a Sense creature, its echo ready).
function watcherGeometry() { // a grey scribble egg, one big eye (white, a black pupil), a lantern held out on a stick: vertex colours, merged
  const pos = [], nor = [], col = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  const add = (geo, at, c, scale = one, rot = null) => {
    const g = geo.toNonIndexed(); g.applyMatrix4(m.compose(at, rot ? q.setFromEuler(rot) : q.identity(), scale));
    const P = g.attributes.position.array, N = g.attributes.normal.array, cc = new THREE.Color(c);
    for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); }
    for (let i = 0; i < P.length / 3; i++) col.push(cc.r, cc.g, cc.b);
  };
  add(new THREE.SphereGeometry(0.55, 14, 10), new THREE.Vector3(0, 0.75, 0), 0x6e6e78, new THREE.Vector3(1, 1.35, 1));     // the body (heading 0 = +z)
  for (let k = 0; k < 6; k++) add(new THREE.TorusGeometry(0.5 + (k % 3) * 0.05, 0.025, 4, 20), new THREE.Vector3(0, 0.3 + k * 0.09, 0), 0x2a2a30, one, new THREE.Euler(Math.PI / 2 + (k % 2 ? 0.25 : -0.2), k * 0.7, 0)); // scribble (under the eye)
  add(new THREE.SphereGeometry(0.26, 12, 8), new THREE.Vector3(0, 1.08, 0.42), 0xffffff, new THREE.Vector3(1, 1, 0.6));      // the eye
  add(new THREE.SphereGeometry(0.12, 10, 6), new THREE.Vector3(0, 1.08, 0.56), 0x101014, new THREE.Vector3(1, 1, 0.5));      // its pupil
  add(new THREE.BoxGeometry(0.05, 0.5, 0.05), new THREE.Vector3(0.45, 0.85, 0.35), 0x6a4a2a, one, new THREE.Euler(0.6, 0, 0)); // the stick
  add(new THREE.BoxGeometry(0.24, 0.3, 0.24), new THREE.Vector3(0.45, 0.62, 0.62), 0xffd84a);                                   // the lantern
  add(new THREE.ConeGeometry(0.2, 0.12, 4), new THREE.Vector3(0.45, 0.83, 0.62), 0x3a3a44, one, new THREE.Euler(0, Math.PI / 4, 0));
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.16, 0.14, 0.3), new THREE.Vector3(s * 0.22, 0.07, 0.08), 0x3a3a44); // feet
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
function liftGeometry() { // a flat white cloud with a blue arrow standing up out of it
  const pos = [], nor = [], col = [], m = new THREE.Matrix4(), q = new THREE.Quaternion();
  const add = (geo, at, c, scale) => {
    const g = geo.toNonIndexed(); g.applyMatrix4(m.compose(at, q.identity(), scale));
    const P = g.attributes.position.array, N = g.attributes.normal.array, cc = new THREE.Color(c);
    for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); }
    for (let i = 0; i < P.length / 3; i++) col.push(cc.r, cc.g, cc.b);
  };
  for (const [x, z, r] of [[0, 0, 0.62], [0.42, 0.2, 0.42], [-0.4, 0.18, 0.44], [0.1, -0.38, 0.4], [-0.2, 0.42, 0.36]]) add(new THREE.SphereGeometry(r, 12, 8), new THREE.Vector3(x, 0.12, z), 0xffffff, new THREE.Vector3(1, 0.45, 1));
  add(new THREE.CylinderGeometry(0.09, 0.09, 0.55, 8), new THREE.Vector3(0, 0.55, 0), 0x2f9be8, new THREE.Vector3(1, 1, 1));
  add(new THREE.ConeGeometry(0.24, 0.32, 10), new THREE.Vector3(0, 0.98, 0), 0x2f9be8, new THREE.Vector3(1, 1, 1));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
// B3: pull a model's colours toward grey (k 1 = scribbled grey, 0 = its own colours; as MarshLook.palGrey / scribble.js' greyOut)
function greyModel(m, k) {
  m?.traverse(o => {
    if (!o.isMesh) return;
    for (const mat of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!mat?.color) continue;
      const c = mat.userData.b3Orig ??= mat.color.clone(), l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
      mat.color.setRGB(c.r + (l * 0.8 - c.r) * 0.8 * k, c.g + (l * 0.8 - c.g) * 0.8 * k, c.b + (l * 0.82 - c.b) * 0.8 * k);
    }
  });
}
// B3: a scribble tangle (the Scribble's gate, a cage): a dark knot of pencil, one mesh
const tangleMesh = (sx, sy, sz) => { const m = new THREE.Mesh(new THREE.TorusKnotGeometry(0.42, 0.05, 80, 5, 5, 7), new THREE.MeshLambertMaterial({ color: 0x3a3a44 })); m.scale.set(sx, sy, sz); m.visible = false; return m; };
function markSprite(text, colour) { // a big drawn "!" / "?" / "z" over a watcher
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'); x.font = 'bold 54px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 8; x.strokeStyle = '#2a2018'; x.strokeText(text, 32, 34); x.fillStyle = colour; x.fillText(text, 32, 34);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true }));
  s.scale.set(0.9, 0.9, 1); s.renderOrder = 3; s.visible = false; return s;
}
const SENSE_COLOURS = new Map(Object.values(SENSE_LOOKS).map(L => [L, { ring: new THREE.Color(L.ring), stone: new THREE.Color(L.stone), dim: new THREE.Color(L.dim) }]));
class SneakSense extends Piece {
  colours(L) { return SENSE_COLOURS.get(L) ?? SENSE_COLOURS.get(SENSE_LOOKS.echo); } // (owner 2026-12-05: the echo's green-blue, a sixth sense's pink)
  constructor(scene) {
    super(scene);
    this.run = this.s.world.trials?.sneaksense ?? null;
    const S = this.s.world.sneaksense;
    if (!this.run || !S || typeof document === 'undefined') { this.run = null; return; }
    this.d = new THREE.Object3D(); this.clock = 0; this.falls = [];
    // the watchers: the huts' and Snoozle (the last); their light cones on the floor
    this.watch = [...this.run.huts.map(H => ({ H })), ...(this.run.walk ? [{ K: this.run.walk }] : [])];
    this.guards = new THREE.InstancedMesh(watcherGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true }), this.watch.length);
    // the light: one yellow square on the floor per cell the watcher sees now (sneak.js Watcher.cone: walls block it, so it is drawn
    // exactly where you are seen)
    const sq = new THREE.PlaneGeometry(0.96, 0.96); sq.rotateX(-Math.PI / 2);
    this.cones = new THREE.InstancedMesh(sq, new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.42, depthWrite: false }), 400);
    this.cones.count = 0; this.coneCells = 0;
    this.cap = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.75, 10), new THREE.MeshLambertMaterial({ color: 0x3a4ab0 })); // Snoozle's nightcap
    this.marks = { seen: markSprite('!', '#ff4a3a'), squint: markSprite('?', '#ffe14a'), nap: markSprite('z', '#9fd8ff') };
    // the lifts, the hush stones (one instance each, lit by the echo), the echo's ring
    this.lifts = new THREE.InstancedMesh(liftGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x303844 }), this.run.bridges.length);
    const most = this.run.bridges.reduce((a, B0) => a + B0.b.cols * 4, 0);
    this.stones = new THREE.InstancedMesh(new THREE.BoxGeometry(1.94, 0.22, 1.94), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }), most); // (a fading stone shrinks: one material for all)
    this.stones.count = 0;
    for (let i = 0; i < most; i++) this.stones.setColorAt(i, SENSE_COLOURS.get(SENSE_LOOKS.echo).stone);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }));
    this.ring.rotation.x = -Math.PI / 2; this.ring.visible = false;
    // owner 2026-12-05 ("sense/echo should be 3 dimensional"): the echo is a growing bubble of lines too, so above and below are seen to count
    this.shell = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.3, depthWrite: false, wireframe: true }));
    this.shell.visible = false;
    // B3: the endings: the prisoner's scribble cage (and the Hushcoon in it, greyed), the lost Echobat on its hidden nook (greyed, seen
    // only while an echo lights it)
    this.cageMesh = tangleMesh(0.75, 2.0, 0.75);
    if (this.run.walk?.W.cage) this.cageMesh.position.set(this.run.walk.W.cage.x, this.run.walk.W.g + 2, this.run.walk.W.cage.z);
    this.pal = buildModel('hushcoon'); this.pal.visible = false; greyModel(this.pal, 1); this.palGrey = 1;
    this.bat = buildModel('echobat'); this.bat.visible = false; greyModel(this.bat, 1); this.batGrey = 1;
    this.group.add(this.guards, this.cones, this.cap, this.lifts, this.stones, this.ring, this.shell, ...Object.values(this.marks), this.cageMesh, this.pal, this.bat);
    this.group.traverse(o => { if (o.isInstancedMesh) o.frustumCulled = false; });
  }
  // the big button's word: "Echo!" when the creature you are can sense and its echo is back (not while you look at a chest: that opens it)
  near(p) {
    if (!this.run || !this.run.canEcho(p.be?.abilities ?? [])) return null;
    const hit = aimAt(this.s.world, p.eyePos, p.forward, 6);
    return hit?.id === B.CHEST ? null : senseLookOf(p.be?.type).word; // (owner 2026-12-05: "Echo!" for a Sound creature, "Sense!" for the rest)
  }
  offer(p) { const w = this.near(p); return w ? { word: w, t: 0, off: 0, anywhere: true } : null; } // (an anywhere action: any thing in front of you wins, aimrule.js)
  use(p) {
    if (!this.run || !this.run.doEcho(p, p.be?.abilities ?? [])) return false;
    this.look = senseLookOf(p.be?.type); // (the ring and the stones it shows take its colour)
    return true;
  }
  update(dt, p) {
    if (!this.run) return;
    this.clock += dt;
    const R = this.run, d = this.d, me = this.game.player?.pos, far = (x, z) => !me || Math.hypot(me.x - x, me.z - z) > FAR;
    for (const e of R.log.splice(0)) this.event(e, p);
    const put = (mesh, i, show, f) => { if (show) { f(); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); } else mesh.setMatrixAt(i, ZERO); return show; };
    const reset = () => { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); };
    // the watchers and their light
    let any = false, mark = null, nc = 0;
    this.cap.visible = false;
    this.watch.forEach((W, i) => {
      const w = W.H ? W.H.watcher : W.K.watcher, s = W.K ? R.snoozle() : null, gone = s?.kind === 'gone', big = W.K ? 1.25 : 1;
      const show = !far(w.x, w.z) && !gone, nap = s?.kind === 'nap';
      any = put(this.guards, i, show, () => { reset(); d.position.set(w.x, w.y + (nap ? -0.25 : 0), w.z); d.rotation.set(nap ? -0.35 : 0, w.heading, 0); d.scale.setScalar(big * (1 + 0.03 * Math.sin(this.clock * 3 + i))); }) || any;
      if (show && !w.stopped && w.range > 0.1) {
        const key = `${w.x.toFixed(2)},${w.z.toFixed(2)},${w.heading.toFixed(2)},${w.range}`;
        if (W.key !== key) { W.key = key; W.cells = w.cone((x, y, z) => this.s.world.isSolid(x, y, z)); }
        for (const [x, z] of W.cells) { if (nc >= 400) break; reset(); d.position.set(x + 0.5, w.y + 0.03, z + 0.5); d.updateMatrix(); this.cones.setMatrixAt(nc++, d.matrix); }
      }
      if (W.K && show) { this.cap.visible = true; this.cap.position.set(w.x - Math.sin(w.heading) * 0.12, w.y + 1.75 * big - (nap ? 0.3 : 0), w.z - Math.cos(w.heading) * 0.12); this.cap.rotation.set(-0.3 * Math.cos(w.heading), 0, 0.3 * Math.sin(w.heading)); }
      if (!show) return;
      const saw = this.clock - ((W.H ?? W.K).sawAt ?? -9) < 1.0, squint = (W.H ?? W.K).squint;
      const m = saw ? 'seen' : squint ? 'squint' : nap ? 'nap' : null;
      if (m) mark = { m, x: w.x, y: w.y + 2.5 * big + (m === 'nap' ? Math.sin(this.clock * 2) * 0.15 : 0), z: w.z };
    });
    this.guards.visible = any; this.cones.count = this.coneCells = nc; this.cones.visible = nc > 0; this.guards.instanceMatrix.needsUpdate = this.cones.instanceMatrix.needsUpdate = true;
    for (const [k, sp] of Object.entries(this.marks)) { sp.visible = mark?.m === k; if (sp.visible) sp.position.set(mark.x, mark.y, mark.z); }
    // the lifts (the one you ride carries you up)
    any = false;
    R.bridges.forEach((B0, i) => {
      const [lx, lz] = B0.b.lift, riding = R.seat?.L === B0.b;
      any = put(this.lifts, i, !B0.b.nest && !B0.b.noLift && !far(lx, lz), () => { reset(); d.position.set(riding ? R.seat.where().x : lx + 0.5, riding ? R.seat.y - 0.15 : B0.b.g + 1.02, lz + 0.5); d.rotation.y = this.clock * 0.6; }) || any;
    });
    this.lifts.visible = any; this.lifts.instanceMatrix.needsUpdate = true;
    // the hush stones: lit by the echo, the one under you faint (shaking before it drops), dropped ones falling
    let n = 0;
    const col = new THREE.Color(), LK = this.colours(this.look ?? senseLookOf(this.game.player?.be?.type ?? 'sound'));
    for (const B0 of R.bridges) {
      const sp = B0.b.span; if (far((sp.x0 + sp.x1) / 2, (sp.z0 + sp.z1) / 2) && far(sp.x0, sp.z0) && far(sp.x1, sp.z1)) continue;
      const under = p ? R.stoneUnder(B0, p) : null;
      for (const s of B0.stones) {
        if (B0.dropT.has(s.k)) continue;
        const Y = topOf(B0.b), on = B0.on.get(s.k) ?? 0, lit = B0.solid ? 1 : R.lit(s.x + 1, Y + 0.5, s.z + 1, B0), mine = under === s, v = Math.max(lit, mine ? 0.3 : 0);
        if (v <= 0.01) continue;
        const shake = mine && on > HUSH.shake ? Math.sin(this.clock * 60) * 0.06 * (on - HUSH.shake) / (HUSH.drop - HUSH.shake) * 2 : 0;
        const k = 0.35 + 0.65 * v; // (it shrinks as it fades)
        reset(); d.position.set(s.x + 1 + shake, Y + 0.9, s.z + 1 + shake * 0.7); d.scale.set(k, 1, k); d.updateMatrix(); this.stones.setMatrixAt(n, d.matrix);
        this.stones.setColorAt(n, lit > 0.01 ? LK.stone : col.copy(LK.dim).lerp(LK.stone, mine && on > HUSH.shake && Math.sin(this.clock * 30) > 0 ? 0.6 : 0));
        n++;
      }
    }
    this.falls = this.falls.filter(f => this.clock - f.t < 0.9);
    for (const f of this.falls) { const a = this.clock - f.t; reset(); d.position.set(f.x, (f.y ?? TOP) + 0.88 - 9 * a * a, f.z); d.rotation.set(a * 2, 0, a * 1.3); d.updateMatrix(); this.stones.setMatrixAt(n, d.matrix); d.scale.setScalar(Math.max(0.1, 1 - a / 0.9)); d.updateMatrix(); this.stones.setMatrixAt(n, d.matrix); this.stones.setColorAt(n, LK.dim); n++; }
    this.stones.count = n; this.stones.visible = n > 0; this.stones.instanceMatrix.needsUpdate = true; if (this.stones.instanceColor) this.stones.instanceColor.needsUpdate = true;
    // the echo's ring: out to its reach, then gone
    const e = R.echo, se = e ? R.t - e.t : 9;
    this.ring.visible = !!e && se < ECHO.ring + 0.35 && !far(e.x, e.z);
    if (this.ring.visible) { const r = Math.max(0.3, ECHO.r * Math.min(1, se / ECHO.ring)); this.ring.position.set(e.x, e.y - 0.4, e.z); this.ring.scale.set(r, r, 1); this.ring.material.color.copy(LK.ring); this.ring.material.opacity = 0.85 * Math.min(1, (ECHO.ring + 0.35 - se) / 0.35); }
    this.shell.visible = this.ring.visible;
    this.endings(dt, p, far); // (B3)
    if (this.shell.visible) { const r = Math.max(0.3, ECHO.r * Math.min(1, se / ECHO.ring)); this.shell.position.set(e.x, e.y, e.z); this.shell.scale.setScalar(r); this.shell.rotation.y = se * 1.5; this.shell.material.color.copy(LK.ring); this.shell.material.opacity = 0.3 * Math.min(1, (ECHO.ring + 0.35 - se) / 0.35); }
  }
  event(e) {
    const snd = n => { try { sound.play(n); } catch { /* optional */ } };
    const W = e.id && (this.watch.find(w => (w.H ? w.H.h.id : WALK.id) === e.id));
    if (e.kind === 'spotted') {
      snd('whistle'); if (W) (W.H ?? W.K).sawAt = this.clock;
      const q = this.game.player?.pos; if (q) this.s.puff({ x: q.x, y: q.y, z: q.z, colour: 0xffe14a });
      whyOnce(this.game, 'spotted', (this.game.player?.be?.abilities ?? []).includes('sneak') ? 'Spotted! Walk, don\'t run, and don\'t get too close.' : 'Spotted! Only a sneaky creature can creep past.');
    } else if (e.kind === 'squint') whyOnce(this.game, 'squint', 'Shh... It can\'t see you while you walk. Don\'t run!');
    else if (e.kind === 'look' && e.here) whyOnce(this.game, 'look', 'Snoozle looks back! Don\'t be too close.'); // (only on the Lantern Walk: it fired anywhere in Wobbleland)
    else if (e.kind === 'poof' || e.kind === 'appear') { const s = this.run.snoozle(); this.s.puff({ x: s.x, y: this.run.walk.W.g + 1, z: e.kind === 'poof' ? e.z : WALK.appear[1], colour: 0x9a9aa8 }); }
    else if (e.kind === 'echo') snd('echoping');
    else if (e.kind === 'shake') snd('atwobble');
    else if (e.kind === 'drop') { snd('crumble'); this.falls.push({ x: e.x, y: e.y, z: e.z, t: this.clock }); whyOnce(this.game, 'hushdrop', 'The stone dropped away! Hush stones only hold you for a moment.'); }
    else if (e.kind === 'puffed') { snd('boing'); const q = this.game.player?.pos; if (q) this.s.puff({ x: q.x, y: q.y, z: q.z, colour: 0x9fe8ff }); whyOnce(this.game, 'hushmoved', 'The hidden stones drifted to new places. Echo again!'); }
    else if (e.kind === 'lift') snd('whoosh');
    else if (e.kind === 'through') snd('win');
    // B3: the endings
    else if (e.kind === 'nap' && this.run.walk?.inRoom && !this.run.walkFreed) whyOnce(this.game, 'prisoner', 'Snoozle is asleep! Keep still by the grey Hushcoon\'s cage to open it.');
    else if (e.kind === 'fidget') whyOnce(this.game, 'cagestill', 'Keep still by the cage! The lock only comes undone slowly.');
    else if (e.kind === 'uncaged') { snd('padglow'); this.palGrey0 = this.clock; this.game.ui?.toast?.('Hushcoon is out! Sneak it out of the back door before Snoozle wakes.'); }
    else if (e.kind === 'woke') { snd('whistle'); this.game.ui?.toast?.('Snoozle woke up! Hushcoon is back in its cage.'); }
    else if (e.kind === 'freed') { endingSound('purr'); this.palFreeT = this.clock; rescueHere(this.game, 'lanternwalk'); }
    else if (e.kind === 'found') { try { sound.cry('echobat', 'sound'); } catch { /* optional */ } endingSound(null); this.batFreeT = this.clock; this.s.puff({ x: e.x, y: TOP + 1.5, z: e.z, colour: 0x9fe8ff }, 1); rescueHere(this.game, 'echopath'); }
  }
  // B3: the endings' drawing. The saved keys are the truth (a load, "Start this world over")
  endings(dt, p, far) {
    const R = this.run, beaten = this.game.beaten || [], P = R.prisoner;
    const wk = beaten.includes(WALK_KEY), ek = beaten.includes(ECHO_KEY);
    if (wk !== R.walkFreed && this.palFreeT == null) R.setWalkFreed(wk);
    if (ek !== R.echoFound && this.batFreeT == null) R.setEchoFound(ek);
    const C = R.walk?.W.cage;
    this.cageMesh.visible = !!C && P.state === 'caged' && !far(C.x, C.z);
    if (this.cageMesh.visible) { const k = P.pick > 0 ? 1 - 0.4 * P.pick / WALK.pick : 1; this.cageMesh.scale.set(0.75 * k, 2.0 * k, 0.75 * k); this.cageMesh.rotation.y = this.clock * (P.pick > 0 ? 3 : 0.5); }
    // the Hushcoon: in its cage (grey), at your heels (its colours back), out of the door and off to the Camp
    const out = this.palFreeT != null ? this.clock - this.palFreeT : -1;
    this.pal.visible = !!C && P.state !== 'free' ? !far(C.x, C.z) : out >= 0 && out < 1.6;
    if (this.pal.visible) {
      const at = P.state === 'follow' && P.at ? P.at : out >= 0 ? { x: (R.prisoner.at?.x ?? C.x) + out * 2, z: R.prisoner.at?.z ?? C.z } : { x: C.x, z: C.z };
      const last = this.palAt ?? at; if (Math.hypot(at.x - last.x, at.z - last.z) > 0.01) this.pal.rotation.y = Math.atan2(at.x - last.x, at.z - last.z);
      this.palAt = { x: at.x, z: at.z };
      this.pal.position.set(at.x, R.walk.W.g + 1 + (out >= 0 ? Math.abs(Math.sin(out * 8)) * 0.3 : 0), at.z);
      const gk = P.state === 'caged' ? 1 : Math.max(0, 1 - (this.clock - (this.palGrey0 ?? this.clock)) / 0.8);
      if (Math.abs(gk - this.palGrey) > 0.01) { greyModel(this.pal, gk); this.palGrey = gk; }
      animateModel(this.pal, this.clock, P.state !== 'caged');
      if (out > 1.5 && !this.palPuffed) { this.palPuffed = true; this.s.puff({ x: at.x, y: R.walk.W.g + 1.5, z: at.z, colour: 0xa8a0c8 }, 1); }
    }
    // the lost Echobat: seen only while an echo lights its nook (and a moment once found)
    const N = R.bridges.find(q => q.b.nest), nook = N?.nook, fo = this.batFreeT != null ? this.clock - this.batFreeT : -1;
    const lit = nook && !R.echoFound ? R.lit(nook.x + 1, TOP + 0.5, nook.z + 1, N) : 0;
    this.bat.visible = !!nook && ((lit > 0.05 && !far(nook.x, nook.z)) || (fo >= 0 && fo < 2));
    if (this.bat.visible) {
      this.bat.position.set(nook.x + 1, TOP + 1.4 + Math.sin(this.clock * 3) * 0.1 + (fo > 0 ? fo * 1.5 : 0), nook.z + 1);
      this.bat.scale.setScalar(fo >= 0 ? 1 : 0.6 + 0.4 * lit);
      const gk = fo >= 0 ? Math.max(0, 1 - fo / 0.6) : 1;
      if (Math.abs(gk - this.batGrey) > 0.01) { greyModel(this.bat, gk); this.batGrey = gk; }
      animateModel(this.bat, this.clock, fo >= 0);
    }
    // a peep from the clouds the first time you stand on the Echo Path's islet (only a sensing creature can be there)
    const me = this.game.player?.pos, M = R.bridges.find(q => q.b.deep && q.b.lost);
    if (me && M && !R.echoFound && me.y > TOP + 0.5 && me.x >= M.b.islet.x0 && me.x < M.b.islet.x1 + 1 && me.z >= M.b.islet.z0 && me.z < M.b.islet.z1 + 1)
      whyOnce(this.game, 'lostbat', `Peep... peep! Someone small is lost in the clouds. ${senseLookOf(this.game.player?.be?.type).word}`);
  }
  info() {
    if (!this.run) return {};
    return { prisonerShown: this.pal.visible, batShown: this.bat.visible, cageShown: this.cageMesh.visible, sneaksense: this.run.info(), stonesDrawn: this.stones.count, ring: this.ring.visible, shell: this.shell.visible, ringColour: this.ring.material.color.getHex(), senseName: (this.look ?? null)?.name ?? null, lightCells: this.coneCells, mark: Object.keys(this.marks).find(k => this.marks[k].visible) ?? null };
  }
}

// Step D, night 2026-11-29/30, pair 4 (liftrewind.js): Lift and Rewind. The rules are wayland.js Trials' LiftRewindRun; this draws the float
// stones (round lilac stones with a purple swirl band; lifted: glowing purple in a soft halo, a purple string from you to it and a little
// dot where you point, so you see it lag behind your look), the stone bowls (gold for the Glass Maze's cup), the maze's wooden shutters,
// every clockwork thing's brass dial (its hand runs round once in 3 s; red when it is about to reach the top; pale blue while a fallen
// thing can still be turned back; gone when it is too late), falling planks tumbling down, and a golden swirl spinning backward while a
// thing is turned back (the plank flying back up). Instanced; far ones hidden (FAR). It is the big button's "Lift!" / "Drop!" / "Rewind!",
// and a tap on a stone or a clockwork thing acts on it (or says why once).
const LR_LILAC = new THREE.Color(0xb8a8d8), LR_GLOW = new THREE.Color(0xc884ff), LR_BRASS = new THREE.Color(0xd8a838), LR_RED = new THREE.Color(0xe8402a), LR_GHOST = new THREE.Color(0x9ad0ff), LR_GOLD = new THREE.Color(0xffd84a), LR_STONE = new THREE.Color(0x8a8690);
function bowlGeometry() { // a shallow stone bowl on its foot (lathe)
  const pts = [[0.0, 0], [0.32, 0], [0.36, 0.05], [0.5, 0.14], [0.56, 0.3], [0.5, 0.31], [0.42, 0.2], [0.0, 0.16]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 16);
}
class LiftRewind extends Piece {
  constructor(scene) {
    super(scene);
    this.run = this.s.world.trials?.liftrewind ?? null;
    if (!this.run) return;
    const R = this.run, lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...o });
    this.d = new THREE.Object3D(); this.clock = 0; this.falls = []; this.swirls = [];
    // stones, their swirl bands, the held one's halo, the string and the dot
    this.stones = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(FLOAT.r, 1), lam(0xffffff, { emissive: 0x201030 }), Math.max(1, R.stones.length));
    this.bands = new THREE.InstancedMesh(new THREE.TorusGeometry(FLOAT.r + 0.02, 0.05, 5, 16), new THREE.MeshBasicMaterial({ color: 0x8a3ae0 }), Math.max(1, R.stones.length));
    this.halo = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 10), new THREE.MeshBasicMaterial({ color: 0xc884ff, transparent: true, opacity: 0.28, depthWrite: false }));
    this.string = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 5), new THREE.MeshBasicMaterial({ color: 0xd8a0ff, transparent: true, opacity: 0.7, depthWrite: false }));
    this.dot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }));
    // bowls (the Glass Maze's start cup too) and shutters
    this.bowlAt = R.bowls.map(B0 => ({ x: B0.b.x, y: B0.b.y - FLOAT.r - 0.12, z: B0.b.z, c: B0.b.goal ? LR_GOLD : LR_STONE }));
    const ms = R.stones.find(S => S.s.maze); if (ms) this.bowlAt.push({ x: ms.s.home.x, y: ms.s.home.y - FLOAT.r - 0.12, z: ms.s.home.z, c: LR_STONE });
    this.bowls = new THREE.InstancedMesh(bowlGeometry(), lam(0xffffff), Math.max(1, this.bowlAt.length));
    this.bowlAt.forEach((b, i) => { this.d.position.set(b.x, b.y, b.z); this.d.rotation.set(0, 0, 0); this.d.scale.set(1, 1, 1); this.d.updateMatrix(); this.bowls.setMatrixAt(i, this.d.matrix); this.bowls.setColorAt(i, b.c); });
    this.shutters = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lam(0xa8743a), Math.max(1, R.maze?.shutters.length ?? 1));
    // dials (a brass face and its hand) and falling planks, golden swirls
    this.dials = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 20), lam(0xffffff, { emissive: 0x2a2010 }), Math.max(1, R.clocks.length));
    this.rims = new THREE.InstancedMesh(new THREE.TorusGeometry(0.35, 0.04, 5, 20), new THREE.MeshBasicMaterial({ color: 0x5a3a12 }), Math.max(1, R.clocks.length));
    this.hands = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.28, 0.03), new THREE.MeshBasicMaterial({ color: 0x1a1410 }), Math.max(1, R.clocks.length));
    this.fallers = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lam(0xb08850), 12); this.fallers.count = 0;
    this.swirl = new THREE.InstancedMesh(new THREE.TorusGeometry(1, 0.07, 5, 24, Math.PI * 1.5), new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: 0.85, depthWrite: false }), 8); this.swirl.count = 0;
    // owner 2026-12-05: a resting stone a lifter could lift glows softly (a pulsing lilac halo round it): it reads as "the thing"
    this.glows = new THREE.InstancedMesh(new THREE.SphereGeometry(0.62, 12, 8), new THREE.MeshBasicMaterial({ color: 0xd8a0ff, transparent: true, opacity: 0.22, depthWrite: false }), Math.max(1, R.stones.length)); this.glows.count = 0; this.glowing = 0;
    this.group.add(this.stones, this.bands, this.halo, this.string, this.dot, this.bowls, this.shutters, this.dials, this.rims, this.hands, this.fallers, this.swirl, this.glows);
    // B2: the endings. Puzzlet in its glass bubble (a soap-film sphere, the little creature inside), Ringaling stopped in the air (grey, a
    // stopped grey dial over it, frozen motion lines); both models are their real ones (buildModel), greyed while stuck
    this.bubbleS = R.stones.find(S => S.s.bubble) ?? null; this.endT = {}; this.said = new Set();
    if (this.bubbleS) {
      this.bubble = new THREE.Mesh(new THREE.SphereGeometry(BUBBLE.r + 0.04, 18, 12), new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.32, depthWrite: false }));
      this.bubbleRim = new THREE.Mesh(new THREE.TorusGeometry(BUBBLE.r + 0.03, 0.025, 6, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }));
      this.puzzlet = fitModel(buildModel('puzzlet'), BUBBLE.r * 1.35);
      this.group.add(this.bubble, this.bubbleRim, this.puzzlet);
    }
    if (R.ring) {
      this.ringaling = fitModel(buildModel('ringaling'), 1.0);
      this.ringDial = new THREE.Group();
      const face = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 18), new THREE.MeshLambertMaterial({ color: 0xb8b4b0 })); face.rotation.x = Math.PI / 2;
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.03), new THREE.MeshBasicMaterial({ color: 0x302820 })); hand.position.set(0, 0.1, 0.04);
      this.ringHand = new THREE.Group(); this.ringHand.add(hand); this.ringHand.position.z = 0.03;
      this.ringDial.add(face, this.ringHand);
      this.ringLines = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, 0.5, 0.04), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }), 5);
      this.group.add(this.ringaling, this.ringDial, this.ringLines);
    }
    this.group.traverse(o => { if (o.isInstancedMesh) o.frustumCulled = false; });
    for (const m of [this.stones, this.dials]) for (let i = 0; i < m.count; i++) m.setColorAt(i, LR_LILAC);
    // each dial's frame: its middle, its face (normal), "up" on its face, and "right"
    this.frames = R.clocks.map(C => {
      const D = C.c.dial, n = C.c.kind === 'plank' ? new THREE.Vector3(-0.75, 0.55, -0.35).normalize() : new THREE.Vector3(D.face[0], 0, D.face[1]);
      const at = C.c.kind === 'plank' ? new THREE.Vector3((C.c.box.x0 + Math.min(C.c.box.x1, C.c.box.x0 + 4)) / 2 - 0.6, TOP_DIAL(C), C.c.box.z0 - 0.35) : new THREE.Vector3(D.x, D.y, D.z);
      const up = new THREE.Vector3(0, 1, 0).addScaledVector(n, -n.y).normalize(), right = new THREE.Vector3().crossVectors(n, up).normalize();
      return { at, n, up, right };
    });
  }
  abilities() { return this.game.player?.be?.abilities ?? []; }
  near(p) { return this.run?.aimed(p, p.be?.abilities ?? [])?.word ?? null; }
  offer(p) { return offerOf(this.run?.aimed(p, p.be?.abilities ?? [])); }
  tapOffer(o, d) { const p = this.game.player; return this.run && p ? offerOf(this.run.aimedRay(o, d, p.be?.abilities ?? [], undefined)) : null; }
  use(p) { return !!this.run && this.run.use(p, p.be?.abilities ?? []); }
  hit() { const p = this.game.player; return !!this.run && !!p && this.run.why(p.eyePos, p.forward, p.be?.abilities ?? []); } // (E at a stone or clockwork without the ability: why, once)
  tap(origin, dir) { // a tap on a stone or a clockwork thing (from the camera: a bit more reach)
    const p = this.game.player;
    if (!this.run || !p) return false;
    const ab = p.be?.abilities ?? [], extra = origin.distanceTo(p.eyePos);
    if (this.run.useRay(origin, dir, ab, undefined, p)) return true;
    return this.run.why(origin, dir, ab, Math.max(FLOAT.reach, REWIND.reach) + extra);
  }
  update(dt, p) {
    if (!this.run) return;
    this.clock += dt;
    const R = this.run, d = this.d, me = this.game.player?.pos, far = (x, z) => !me || Math.hypot(me.x - x, me.z - z) > FAR;
    for (const e of R.log.splice(0)) this.event(e);
    for (const [id, key] of Object.entries(LR_FRIENDS)) { const v = (this.game.beaten || []).includes(key); if (v !== R.isFreed(id) && this.endT[id] == null) R.setFreed(id, v); } // (B2: the saved key is the truth: a load, "Start this world over")
    this.drawEndings(far, me);
    const set = (mesh, i) => { d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); };
    const reset = () => { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); };
    // stones
    let any = false, gi = 0;
    const lifter = (this.game.player?.be?.abilities ?? []).includes('lift'), pulse = 0.5 + 0.5 * Math.sin(this.clock * 3);
    R.stones.forEach((S, i) => {
      const show = !far(S.pos.x, S.pos.z), held = S.state === 'held';
      if (show && lifter && S.state === 'rest' && me && Math.hypot(me.x - S.pos.x, me.z - S.pos.z) < FLOAT.reach + 4) { // (the soft glow)
        reset(); d.position.set(S.pos.x, S.pos.y, S.pos.z); d.scale.setScalar(0.9 + 0.25 * pulse); set(this.glows, gi++);
      }
      if (!show || S.s.bubble) { this.stones.setMatrixAt(i, ZERO); this.bands.setMatrixAt(i, ZERO); return; } // (B2: the bubble is drawn by drawEndings)
      any = true;
      const bob = held ? Math.sin(this.clock * 6) * 0.03 : 0;
      reset(); d.position.set(S.pos.x, S.pos.y + bob, S.pos.z); d.rotation.set(0, this.clock * (held ? 2 : 0.3), 0); set(this.stones, i);
      d.rotation.set(Math.PI / 2 + 0.4, this.clock * (held ? 2 : 0.3), 0.3); set(this.bands, i);
      this.stones.setColorAt(i, held ? LR_GLOW : lifter && S.state === 'rest' ? (this.lc ??= new THREE.Color()).copy(LR_LILAC).lerp(LR_GLOW, 0.3 + 0.5 * pulse) : LR_LILAC);
    });
    this.glows.count = gi; this.glows.visible = gi > 0; this.glowing = gi; this.glows.instanceMatrix.needsUpdate = true;
    this.stones.visible = this.bands.visible = any;
    this.stones.instanceMatrix.needsUpdate = this.bands.instanceMatrix.needsUpdate = true; if (this.stones.instanceColor) this.stones.instanceColor.needsUpdate = true;
    const H = R.held, pl = this.game.player;
    this.halo.visible = this.string.visible = this.dot.visible = !!H && !!pl;
    if (H && pl) {
      this.halo.position.set(H.pos.x, H.pos.y, H.pos.z); this.halo.scale.setScalar(1 + Math.sin(this.clock * 5) * 0.08);
      const a = this.va ??= new THREE.Vector3(), b = this.vb ??= new THREE.Vector3();
      a.set(pl.pos.x, pl.pos.y + pl.eye * 0.75, pl.pos.z); b.set(H.pos.x, H.pos.y, H.pos.z);
      const len = a.distanceTo(b); this.string.position.copy(a).add(b).multiplyScalar(0.5); this.string.scale.set(1, len, 1);
      this.string.quaternion.setFromUnitVectors(this.vy ??= new THREE.Vector3(0, 1, 0), b.sub(a).normalize());
      if (H.target) this.dot.position.set(H.target.x, H.target.y, H.target.z); else this.dot.visible = false;
    }
    this.bowls.visible = this.bowlAt.some(b => !far(b.x, b.z));
    // the maze's shutters
    const M = R.maze;
    if (M) {
      const on = !far(M.x0 + 8, M.z);
      this.shutters.visible = on;
      if (on) { M.shutters.forEach((_, k) => { const b = shutterBox(k, R.mazeT(), M.g, M); reset(); d.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2); d.scale.set(b.x1 - b.x0, b.y1 - b.y0, 0.8); set(this.shutters, k); }); this.shutters.instanceMatrix.needsUpdate = true; }
    }
    // dials and their hands
    const m = this.m1 ??= new THREE.Matrix4(), q = this.q1 ??= new THREE.Quaternion(), v = this.v1 ??= new THREE.Vector3(), sc = this.s1 ??= new THREE.Vector3(), yAx = this.vy2 ??= new THREE.Vector3(0, 1, 0);
    const hx = this.hx ??= new THREE.Vector3(), hy = this.hy ??= new THREE.Vector3();
    let dialsOn = false;
    R.clocks.forEach((C, i) => {
      const F = this.frames[i], dl = R.dial(C);
      if (far(F.at.x, F.at.z) || dl.look === 'late') { this.dials.setMatrixAt(i, ZERO); this.rims.setMatrixAt(i, ZERO); this.hands.setMatrixAt(i, ZERO); return; }
      dialsOn = true;
      q.setFromUnitVectors(yAx, F.n); m.compose(F.at, q, sc.set(1, 1, 1)); this.dials.setMatrixAt(i, m);
      q.setFromUnitVectors(this.vz ??= new THREE.Vector3(0, 0, 1), F.n); m.compose(v.copy(F.at).addScaledVector(F.n, 0.03), q, sc.set(1, 1, 1)); this.rims.setMatrixAt(i, m);
      const soon = dl.look === 'run' && C.due - R.t < 0.6;
      this.dials.setColorAt(i, dl.look === 'ghost' ? LR_GHOST : dl.look === 'replay' ? LR_GOLD : soon ? LR_RED : LR_BRASS);
      const ang = 2 * Math.PI * (dl.u + (dl.look === 'replay' ? 1 - dl.k : 0)); // (replay: it spins back a whole turn)
      hy.copy(F.up).multiplyScalar(Math.cos(ang)).addScaledVector(F.right, Math.sin(ang)); hx.crossVectors(hy, F.n);
      m.makeBasis(hx, hy, F.n); m.setPosition(v.copy(F.at).addScaledVector(hy, 0.13).addScaledVector(F.n, 0.05)); this.hands.setMatrixAt(i, m);
    });
    this.dials.visible = this.rims.visible = this.hands.visible = dialsOn;
    for (const x of [this.dials, this.rims, this.hands]) x.instanceMatrix.needsUpdate = true; if (this.dials.instanceColor) this.dials.instanceColor.needsUpdate = true;
    // falling planks (and the ones flying back up while turned back), golden swirls
    let f = 0;
    this.falls = this.falls.filter(o => this.clock - o.t < 1.3);
    for (const o of this.falls) { if (f >= 12) break; const a = this.clock - o.t; reset(); d.position.set(o.x + a * 0.3, o.y + 0.5 - 5 * a * a, o.z); d.rotation.set(a * 1.3, 0, a * 0.8 * o.s); d.scale.set(o.w, 0.9, o.d); set(this.fallers, f++); }
    let w = 0;
    for (const C of R.clocks) {
      if (C.state !== 'replay' || far(C.c.box.x0, C.c.box.z0)) continue;
      const k = Math.min(1, (R.t - C.from) / REWIND.replay), b = C.c.box, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
      if (C.c.kind === 'plank' && f < 12) { reset(); d.position.set(cx, b.y0 + 0.5 - 5 * (1 - k) * (1 - k), cz); d.scale.set(b.x1 - b.x0, 0.9, b.z1 - b.z0); set(this.fallers, f++); }
      if (w < 8) { const r = C.c.kind === 'plank' ? Math.min(2.6, (b.x1 - b.x0) / 2) : 1.2; reset(); d.position.set(cx, b.y0 + (C.c.kind === 'plank' ? 1.2 : 1.1), cz); d.rotation.set(C.c.kind === 'plank' ? Math.PI / 2 : 0, C.c.kind === 'plank' ? 0 : Math.atan2(C.c.dial.face[0], C.c.dial.face[1]), -this.clock * 14); d.scale.set(r, r, r); set(this.swirl, w++); }
    }
    this.fallers.count = f; this.fallers.visible = f > 0; this.fallers.instanceMatrix.needsUpdate = true;
    this.swirl.count = w; this.swirl.visible = w > 0; this.swirl.instanceMatrix.needsUpdate = true;
  }
  event(e) {
    const snd = n => { try { sound.play(n); } catch { /* optional */ } };
    if (e.kind === 'lift') snd('fizzlift');
    else if (e.kind === 'drop' && e.why !== 'drop') snd('wobble');
    else if (e.kind === 'bonk') { snd('boing'); this.s.puff({ x: e.x, y: e.y, z: e.z, colour: 0xc884ff }); whyOnce(this.game, 'lrbonk', 'Bonk! It floats home. Steer it round things.'); }
    else if (e.kind === 'home') this.s.puff({ x: e.x, y: e.y, z: e.z, colour: 0xc884ff });
    else if (e.kind === 'landed') snd('pebbleland');
    else if (e.kind === 'bowl') { snd(e.goal ? 'win' : 'keyfound'); this.s.puff({ x: e.x, y: e.y + 0.3, z: e.z, colour: e.goal ? 0xffd84a : 0xc884ff }, 1); }
    else if (e.kind === 'happen') {
      snd(e.what === 'door' ? 'knock' : 'crumble');
      const C = this.run.clocks.find(q => q.c.id === e.id);
      if (C && C.c.kind === 'plank') { const b = C.c.box; this.falls.push({ t: this.clock, x: (b.x0 + b.x1) / 2, y: b.y0, z: (b.z0 + b.z1) / 2, w: b.x1 - b.x0, d: b.z1 - b.z0, s: e.k % 2 ? 1 : -1 }); }
    }
    else if (e.kind === 'rewind') snd('swirlwarp');
    else if (e.kind === 'back') snd('ticktock');
    else if (e.kind === 'late') snd('miss');
    else if (e.kind === 'puffed') { snd('puff'); this.s.puff({ x: e.x, y: e.y, z: e.z, colour: 0xffd84a }); }
    else if (e.kind === 'heavy' && e.what === 'bubble') whyOnce(this.game, 'lrbubble', 'Puzzlet is stuck in a bubble! Only a creature that can Lift could float it down.');
    else if (e.kind === 'heavy' && e.what === 'ringaling') whyOnce(this.game, 'lrringaling', 'Ringaling is stuck in a stopped moment. Only a Time creature can turn it back.');
    else if (e.kind === 'heavy') whyOnce(this.game, e.what);
    // B2: the endings
    else if (e.kind === 'freed') { this.endT[e.id] = this.clock; endingSound(e.id === 'glassmaze' ? 'bubblefree' : 'ringafree'); this.s.puff({ x: e.x, y: e.y, z: e.z, colour: e.id === 'glassmaze' ? 0xdff4ff : 0xffd84a }, 1); rescueHere(this.game, e.id); }
    else if (e.kind === 'winding') { snd('ticktock'); this.say('lrwinding', 'Stay by Ringaling while time turns back!'); }
    else if (e.kind === 'ringlost') { snd('miss'); this.say('lrringlost', 'Time stopped again! Stay by Ringaling until it is free.'); }
    else if (e.kind === 'ringfar') this.say('lrringfar', 'Too far! Turn Ringaling back from the last plank.', 2.5);
  }
  say(id, text, gap) { // (a line once a visit; `gap`: again after that many seconds)
    const t = this.saidT ??= {};
    if (gap ? this.clock - (t[id] ?? -99) < gap : this.said.has(id)) return;
    this.said.add(id); t[id] = this.clock; this.game.ui?.toast?.(text);
  }
  // B2: Puzzlet in its bubble (and its hop out), Ringaling stopped in the air (and its flight up onto the islet)
  drawEndings(far, me) {
    const R = this.run, T = this.clock;
    if (this.bubbleS) {
      const S = this.bubbleS, freedT = this.endT.glassmaze, out = S.s.out, M = R.maze;
      const inBubble = S.state !== 'free', hop = freedT != null ? T - freedT : null, show = !far(S.pos.x, S.pos.z);
      this.bubble.visible = this.bubbleRim.visible = inBubble && show;
      if (this.bubble.visible) {
        const w = 1 + Math.sin(T * 4) * 0.04;
        this.bubble.position.set(S.pos.x, S.pos.y, S.pos.z); this.bubble.scale.set(w, 2 - w, w);
        this.bubbleRim.position.copy(this.bubble.position); this.bubbleRim.rotation.set(Math.PI / 2 + Math.sin(T) * 0.3, 0, T * 0.5);
      }
      // Puzzlet: in its bubble (grey, still), then hopping out of the start cup toward you and off to the Camp (2.6 s)
      const hopping = hop != null && hop < 2.6;
      this.puzzlet.visible = show && (inBubble || hopping);
      if (inBubble && show) { this.puzzlet.position.set(S.pos.x, S.pos.y - BUBBLE.r * 0.55, S.pos.z); this.puzzlet.rotation.y = Math.sin(T * 1.3) * 0.5; greyFull(this.puzzlet, S.state === 'held' ? 0.5 : 0.8); animateModel(this.puzzlet.children[0], T * 0.3, false); }
      else if (hopping && show) {
        const k = Math.min(1, hop / 1.2), to = { x: out.x, z: (M?.room?.z0 ?? out.z + 2) + 1 };
        this.puzzlet.position.set(out.x + (to.x - out.x) * k, out.y - 0.3 + Math.sin(k * Math.PI) * 1.6 + (M ? (M.g + 1 - out.y + 0.3) * k : 0), out.z + (to.z - out.z) * k);
        this.puzzlet.rotation.y = 0; this.puzzlet.scale.setScalar(this.puzzlet.userData.fit * (1 + 1.3 * k) * (hop > 2.2 ? Math.max(0.05, (2.6 - hop) / 0.4) : 1));
        greyFull(this.puzzlet, 0); animateModel(this.puzzlet.children[0], T, true);
      }
      if (hop != null && hop >= 2.6 && !this.endT.glassmazePuff) { this.endT.glassmazePuff = true; this.s.puff({ x: this.puzzlet.position.x, y: this.puzzlet.position.y + 0.4, z: this.puzzlet.position.z, colour: 0xb08aff }); }
      if (inBubble && me && !far(S.pos.x, S.pos.z) && Math.hypot(me.x - S.pos.x, me.z - S.pos.z) < 14) this.say('lrpuzzlet', 'A little Puzzlet is stuck in a bubble at the top! Float it down to the bottom cup.');
    }
    if (this.ringaling) {
      const g = R.ring, freedT = this.endT.clockbridge, k = freedT != null ? T - freedT : null, show = !far(g.x, g.z);
      const flying = k != null && k < 3.2, stuck = g.state !== 'free';
      this.ringaling.visible = show && (stuck || flying);
      this.ringDial.visible = this.ringLines.visible = show && stuck;
      if (stuck && show) {
        const wind = g.state === 'winding' ? Math.min(1, (R.t - g.from) / RING.cast) : 0;
        this.ringaling.position.set(g.x, g.y - 0.5 + wind * 0.4, g.z); this.ringaling.rotation.set(0.5 * (1 - wind), Math.PI, 0.35 * (1 - wind)); // (tipped over in mid-fall)
        greyFull(this.ringaling, 0.85 * (1 - wind)); if (wind) animateModel(this.ringaling.children[0], T, true);
        this.ringDial.position.set(g.x, g.y + 0.9, g.z + 0.02); this.ringDial.rotation.y = Math.PI;
        this.ringHand.rotation.z = wind ? -T * 14 : -1.1; // (stopped; spinning back while it winds)
        this.ringDial.children[0].material.color.setHex(wind ? 0xffd84a : 0xb8b4b0);
        const d = this.d;
        for (let i = 0; i < 5; i++) { d.position.set(g.x - 0.5 + i * 0.25, g.y + 0.6 + (i % 2) * 0.2, g.z - 0.3); d.rotation.set(0, 0, 0); d.scale.set(1, 1 - wind, 1); d.updateMatrix(); this.ringLines.setMatrixAt(i, d.matrix); } // (frozen motion lines over it: it was falling)
        this.ringLines.instanceMatrix.needsUpdate = true;
      } else if (flying && show) { // (up onto the islet, ringing, then off to the Camp)
        const isle = R.groups.find(G => G.g.kind === 'bridge')?.g, u = Math.min(1, k / 1.1), tx = g.x + 3.2, ty = g.y + 2.2;
        this.ringaling.position.set(g.x + (tx - g.x) * u, g.y + (ty - g.y) * u + Math.sin(u * Math.PI) * 1.5 + (k > 1.1 ? Math.abs(Math.sin(k * 14)) * 0.08 : 0), g.z - 1.2 * u);
        this.ringaling.rotation.set(0, Math.PI + (k > 1.1 ? Math.sin(k * 30) * 0.15 : 0), 0); // (it rings!)
        this.ringaling.scale.setScalar(this.ringaling.userData.fit * (k > 2.8 ? Math.max(0.05, (3.2 - k) / 0.4) : 1));
        greyFull(this.ringaling, 0); animateModel(this.ringaling.children[0], T, true); void isle;
      }
      if (k != null && k >= 3.2 && !this.endT.clockbridgePuff) { this.endT.clockbridgePuff = true; this.s.puff({ x: this.ringaling.position.x, y: this.ringaling.position.y + 0.4, z: this.ringaling.position.z, colour: 0xffd84a }); }
      if (stuck && me && R.groups.find(G => G.g.kind === 'bridge')?.triggered) this.say('lrringaling', 'Ringaling fell and time stopped! Turn it back from the last plank.');
    }
  }
  info() { return this.run ? { liftrewind: this.run.info(), stoneGlow: this.glowing ?? 0, fallersDrawn: this.fallers?.count ?? 0, swirls: this.swirl?.count ?? 0, string: !!this.string?.visible, puzzletShown: !!this.puzzlet?.visible, bubbleShown: !!this.bubble?.visible, ringalingShown: !!this.ringaling?.visible, ringaling: this.run.ring?.state ?? null } : {}; }
}
const TOP_DIAL = () => TOP + 1.25; // (the planks' dials stand just over the bridge, on its north edge)
// B2: a creature's real model inside a group scaled to `size` (its biggest side; `userData.fit` = the scale), feet at y 0
function fitModel(m, size) {
  const box = new THREE.Box3().setFromObject(m), v = box.getSize(new THREE.Vector3()), k = size / Math.max(0.01, v.x, v.y, v.z), g = new THREE.Group();
  m.position.y -= box.min.y; g.add(m); g.scale.setScalar(k); g.userData.fit = k; return g;
}
// B2: a stuck creature's colours pulled toward grey (k 1 = grey; as MarshLook.palGrey / scribble.js greyOut)
function greyFull(g, k) {
  g.traverse(o => {
    if (!o.isMesh) return;
    for (const mat of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!mat?.color) continue;
      const c = mat.userData.lrOrig ??= mat.color.clone(), l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
      mat.color.setRGB(c.r + (l * 0.8 - c.r) * k, c.g + (l * 0.8 - c.g) * k, c.b + (l * 0.82 - c.b) * k);
    }
  });
}

// Step D, night 2026-11-29/30, the last ability (charm.js): Charm. The rules are wayland.js Trials' CharmRun; this draws the grumpy ones (a
// mole, a hedgehog, goats: merged vertex-coloured bodies and heads, one instanced mesh per kind and part), their eyes (shut slits while they
// look away, nose in the air; open and glowing warm yellow exactly while a charm counts), the hearts over them (filled pink, empty dark; one
// more empty one when it gets grumpier), a grey scribble cloud while it sulks, a "Hmph!" over it, and the hop aside when it is won.
// Instanced; far ones hidden (FAR). It is the big button's "Charm!", and a tap on a grumpy one charms it (or says why once).
const CH_GLOW = new THREE.Color(0xfff06a), CH_SHUT = new THREE.Color(0x2a2018), CH_HAPPY = new THREE.Color(0xff8ac8), CH_PINK = new THREE.Color(0xff3d7f), CH_EMPTY = new THREE.Color(0x5c4f5a);
function mergedGeometry(build) { // build(add): add(geo, at, colour, scale?, euler?) -> one vertex-coloured geometry
  const pos = [], nor = [], col = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  build((geo, at, c, scale = one, rot = null) => {
    const g = geo.toNonIndexed(); g.applyMatrix4(m.compose(at, rot ? q.setFromEuler(rot) : q.identity(), scale));
    const P = g.attributes.position.array, N = g.attributes.normal.array, cc = new THREE.Color(c);
    for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); }
    for (let i = 0; i < P.length / 3; i++) col.push(cc.r, cc.g, cc.b);
  }, V);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
// Each kind: the body (facing +z, its feet at y 0), the neck (where the head turns), the head (facing +z from the neck) and its eyes.
const GRUMP_LOOKS = {
  mole: {
    neck: [0, 1.02, 0.16], eyes: [[-0.13, 0.17, 0.37], [0.13, 0.17, 0.37]],
    body: () => mergedGeometry((add, V) => {
      add(new THREE.SphereGeometry(0.55, 14, 10), V(0, 0.62, 0), 0x4e3a2e, V(1.05, 1.1, 1));              // round dark fur
      add(new THREE.SphereGeometry(0.4, 12, 8), V(0, 0.55, 0.28), 0x7a5e4c, V(1, 1.05, 0.6));              // its tummy
      for (const s of [-1, 1]) {
        add(new THREE.BoxGeometry(0.34, 0.12, 0.3), V(s * 0.48, 0.5, 0.36), 0xf0a8a0, V(1, 1, 1), new THREE.Euler(0, 0, s * 0.35)); // big pink digging paws
        for (let c = -1; c <= 1; c++) add(new THREE.ConeGeometry(0.035, 0.16, 5), V(s * 0.5 + c * 0.09, 0.5, 0.56), 0xf8f4e8, V(1, 1, 1), new THREE.Euler(Math.PI / 2, 0, 0));
        add(new THREE.BoxGeometry(0.22, 0.1, 0.3), V(s * 0.24, 0.05, 0.12), 0xf0a8a0);                     // feet
      }
    }),
    head: () => mergedGeometry((add, V) => {
      add(new THREE.SphereGeometry(0.34, 12, 9), V(0, 0.12, 0.12), 0x4e3a2e);
      add(new THREE.ConeGeometry(0.13, 0.32, 10), V(0, 0.05, 0.48), 0xf0a8a0, V(1, 1, 1), new THREE.Euler(Math.PI / 2, 0, 0)); // a pink snout
      add(new THREE.SphereGeometry(0.09, 8, 6), V(0, 0.05, 0.64), 0xff6a90);                                // its nose
      for (const s of [-1, 1]) {
        add(new THREE.BoxGeometry(0.16, 0.045, 0.04), V(s * 0.13, 0.27, 0.38), 0x1a120c, V(1, 1, 1), new THREE.Euler(0, 0, s * 0.45)); // cross brows
        add(new THREE.SphereGeometry(0.06, 6, 4), V(s * 0.24, 0.3, 0.05), 0x3a2a20);                         // ears
      }
    }),
  },
  hedgehog: {
    neck: [0, 0.68, 0.42], eyes: [[-0.12, 0.14, 0.3], [0.12, 0.14, 0.3]],
    body: () => mergedGeometry((add, V) => {
      add(new THREE.SphereGeometry(0.55, 14, 10), V(0, 0.55, 0), 0x8a6040, V(1, 0.95, 1.15));             // its back
      add(new THREE.SphereGeometry(0.4, 12, 8), V(0, 0.42, 0.3), 0xe8cfa0, V(1, 0.95, 0.7));               // cream tummy
      for (let i = 0; i < 34; i++) { // spikes all over its back
        const a = (i * 2.399) % (Math.PI * 2), r = 0.2 + 0.8 * ((i * 0.618) % 1), u = Math.acos(1 - r), dir = V(Math.sin(u) * Math.cos(a), Math.cos(u) * 0.95, -Math.abs(Math.sin(u) * Math.sin(a)) * 1.15 - 0.15).normalize();
        add(new THREE.ConeGeometry(0.07, 0.42, 5), V(dir.x * 0.55, 0.55 + dir.y * 0.52, dir.z * 0.6), 0x4a3020, V(1, 1, 1), new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir)));
      }
      for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.16, 0.1, 0.22), V(s * 0.25, 0.05, 0.25), 0x5a3a26);
    }),
    head: () => mergedGeometry((add, V) => {
      add(new THREE.SphereGeometry(0.28, 12, 9), V(0, 0.05, 0.08), 0xe8cfa0);
      add(new THREE.ConeGeometry(0.15, 0.34, 10), V(0, 0.0, 0.36), 0xe8cfa0, V(1, 1, 1), new THREE.Euler(Math.PI / 2, 0, 0)); // a pointy snout
      add(new THREE.SphereGeometry(0.07, 8, 6), V(0, 0.0, 0.54), 0x1a1210);
      for (const s of [-1, 1]) {
        add(new THREE.BoxGeometry(0.14, 0.04, 0.04), V(s * 0.12, 0.23, 0.3), 0x1a120c, V(1, 1, 1), new THREE.Euler(0, 0, s * 0.45));
        add(new THREE.SphereGeometry(0.07, 6, 4), V(s * 0.2, 0.24, -0.02), 0x8a6040);
      }
      for (let i = 0; i < 6; i++) add(new THREE.ConeGeometry(0.06, 0.3, 5), V((i - 2.5) * 0.08, 0.26, -0.12), 0x4a3020, V(1, 1, 1), new THREE.Euler(-0.9, 0, (i - 2.5) * 0.15)); // a crest of spikes
    }),
  },
  goat: {
    neck: [0, 1.3, 0.5], eyes: [[-0.12, 0.2, 0.44], [0.12, 0.2, 0.44]],
    body: () => mergedGeometry((add, V) => {
      add(new THREE.BoxGeometry(0.72, 0.62, 1.1), V(0, 1.0, 0), 0xeeeae0);                                   // its woolly white body
      add(new THREE.BoxGeometry(0.5, 0.5, 0.36), V(0, 1.22, 0.44), 0xeeeae0, V(1, 1, 1), new THREE.Euler(-0.5, 0, 0)); // the neck
      for (const [x, z] of [[-0.24, -0.38], [0.24, -0.38], [-0.24, 0.38], [0.24, 0.38]]) { add(new THREE.BoxGeometry(0.16, 0.7, 0.16), V(x, 0.35, z), 0xd8d2c4); add(new THREE.BoxGeometry(0.18, 0.12, 0.2), V(x, 0.06, z + 0.02), 0x3a3430); }
      add(new THREE.BoxGeometry(0.14, 0.2, 0.1), V(0, 1.25, -0.58), 0xeeeae0, V(1, 1, 1), new THREE.Euler(0.6, 0, 0)); // a stubby tail
    }),
    head: () => mergedGeometry((add, V) => {
      add(new THREE.BoxGeometry(0.4, 0.42, 0.5), V(0, 0.12, 0.2), 0xf4f0e6);
      add(new THREE.BoxGeometry(0.3, 0.26, 0.2), V(0, 0.0, 0.48), 0xc8bfb0);                                  // its muzzle
      add(new THREE.ConeGeometry(0.09, 0.3, 6), V(0, -0.24, 0.42), 0xd8d0c0, V(1, 1, 1), new THREE.Euler(Math.PI, 0, 0)); // a little beard
      for (const s of [-1, 1]) {
        add(new THREE.TorusGeometry(0.17, 0.05, 6, 12, Math.PI * 1.2), V(s * 0.13, 0.36, 0.0), 0x8a8070, V(1, 1, 1), new THREE.Euler(0, Math.PI / 2, -0.4)); // curly horns
        add(new THREE.BoxGeometry(0.26, 0.08, 0.13), V(s * 0.3, 0.2, 0.1), 0xe8e2d4, V(1, 1, 1), new THREE.Euler(0, 0, s * -0.35)); // floppy ears
        add(new THREE.BoxGeometry(0.15, 0.04, 0.04), V(s * 0.12, 0.3, 0.46), 0x2a2420, V(1, 1, 1), new THREE.Euler(0, 0, s * 0.45)); // cross brows
      }
    }),
  },
  lamb: { // B3: the Goat Lane's little candy-floss lamb (white here: its instance colour makes it scribble-grey, or pink once free)
    neck: [0, 0.78, 0.34], eyes: [[-0.1, 0.07, 0.25], [0.1, 0.07, 0.25]],
    body: () => mergedGeometry((add, V) => {
      for (const [x, y, z, r] of [[0, 0.62, 0, 0.32], [-0.2, 0.66, -0.15, 0.24], [0.2, 0.66, -0.15, 0.24], [-0.2, 0.62, 0.16, 0.22], [0.2, 0.62, 0.16, 0.22], [0, 0.82, -0.05, 0.24], [0, 0.66, -0.36, 0.16]]) add(new THREE.SphereGeometry(r, 10, 8), V(x, y, z), 0xffffff); // fluffy floss
      for (const [x, z] of [[-0.15, -0.2], [0.15, -0.2], [-0.15, 0.2], [0.15, 0.2]]) add(new THREE.BoxGeometry(0.1, 0.4, 0.1), V(x, 0.2, z), 0x6a5048);
    }),
    head: () => mergedGeometry((add, V) => {
      add(new THREE.SphereGeometry(0.2, 10, 8), V(0, 0.02, 0.1), 0xf6eef2, V(1, 1.05, 1.15));
      add(new THREE.SphereGeometry(0.15, 8, 6), V(0, 0.2, 0.02), 0xffffff); // a floss tuft
      add(new THREE.SphereGeometry(0.04, 6, 4), V(0, -0.05, 0.33), 0xb05878); // its nose
      for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.2, 0.06, 0.1), V(s * 0.22, 0.06, 0.04), 0xf0d8e2, V(1, 1, 1), new THREE.Euler(0, 0, s * -0.5)); // floppy ears
    }),
  },
};
const LAMB_GREY = new THREE.Color(0xa4a0a8), LAMB_PINK = new THREE.Color(0xffa8d4);
function heartGeometry() { // a puffy heart standing up, facing +z
  const s = new THREE.Shape(), k = 0.16;
  s.moveTo(0, -k * 1.2); s.bezierCurveTo(k * 1.6, -k * 0.2, k * 1.4, k * 1.3, 0, k * 0.55); s.bezierCurveTo(-k * 1.4, k * 1.3, -k * 1.6, -k * 0.2, 0, -k * 1.2);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -0.05); return g;
}
function wordSprite(text, colour) { // a short drawn word over a grumpy one ("Hmph!")
  const c = document.createElement('canvas'); c.width = 256; c.height = 96;
  const x = c.getContext('2d'); x.font = 'bold 60px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.strokeStyle = '#2a2018'; x.strokeText(text, 128, 50); x.fillStyle = colour; x.fillText(text, 128, 50);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true }));
  s.scale.set(1.6, 0.6, 1); s.renderOrder = 3; s.visible = false; return s;
}
class Charm extends Piece {
  constructor(scene) {
    super(scene);
    this.run = this.s.world.trials?.charm ?? null;
    if (!this.run || typeof document === 'undefined') { this.run = null; return; }
    const R = this.run, kinds = Object.keys(GRUMP_LOOKS);
    this.d = new THREE.Object3D(); this.clock = 0; this.word = null;
    this.slot = R.grumps.map(Q => R.grumps.filter(o => o.g.kind === Q.g.kind).indexOf(Q)); // (each one's instance in its kind's meshes)
    const lam = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.bodies = {}; this.heads = {};
    for (const k of kinds) {
      const n = Math.max(1, R.grumps.filter(Q => Q.g.kind === k).length), L = GRUMP_LOOKS[k];
      this.bodies[k] = new THREE.InstancedMesh(L.body(), lam, n); this.heads[k] = new THREE.InstancedMesh(L.head(), lam, n);
      this.group.add(this.bodies[k], this.heads[k]);
    }
    this.eyes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), R.grumps.length * 2);
    this.hearts = new THREE.InstancedMesh(heartGeometry(), new THREE.MeshBasicMaterial({ color: 0xffffff }), R.grumps.length * 7); this.hearts.count = 0;
    this.clouds = new THREE.InstancedMesh(new THREE.TorusKnotGeometry(0.32, 0.07, 48, 5, 3, 4), new THREE.MeshLambertMaterial({ color: 0x4a4a54 }), R.grumps.length); this.clouds.count = 0;
    this.hmph = wordSprite('Hmph!', '#ff8a5a');
    this.lamb = R.grumps.find(Q => Q.g.lamb) ?? null; // B3: the Goat Lane's lamb and the Scribble's gate in front of it
    this.gate = tangleMesh(0.9, 2.6, 0.9); this.group.add(this.gate);
    if (this.lamb) { const [x, y, z] = this.lamb.g.cells[1]; this.gate.position.set(x + 0.5, y + 0.5, z + 0.5); }
    for (let i = 0; i < this.eyes.count; i++) this.eyes.setColorAt(i, CH_SHUT);
    for (let i = 0; i < R.grumps.length * 7; i++) this.hearts.setColorAt(i, CH_EMPTY);
    this.group.add(this.eyes, this.hearts, this.clouds, this.hmph);
    this.group.traverse(o => { if (o.isInstancedMesh) o.frustumCulled = false; });
    this.m = new THREE.Matrix4(); this.m2 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.v = new THREE.Vector3(); this.sc = new THREE.Vector3();
  }
  near(p) { return this.run?.aimed(p, p.be?.abilities ?? [])?.word ?? null; }
  offer(p) { return offerOf(this.run?.aimed(p, p.be?.abilities ?? [])); }
  tapOffer(o, d) { const p = this.game.player; return this.run && p ? offerOf(this.run.aimedRay(o, d, p.be?.abilities ?? [], CHARM.reach + o.distanceTo(p.eyePos))) : null; }
  use(p) { return !!this.run && this.run.use(p, p.be?.abilities ?? []); }
  hit() { const p = this.game.player; return !!this.run && !!p && this.run.why(p.eyePos, p.forward, p.be?.abilities ?? []); } // (E at a grumpy one without Charm: "Hmph!")
  tap(origin, dir) { // a tap on a grumpy one (from the camera: a bit more reach)
    const p = this.game.player;
    if (!this.run || !p) return false;
    const ab = p.be?.abilities ?? [], reach = CHARM.reach + origin.distanceTo(p.eyePos);
    return this.run.useRay(origin, dir, ab, reach) || this.run.why(origin, dir, ab, reach);
  }
  update(dt, p) {
    if (!this.run) return;
    this.clock += dt;
    const R = this.run, me = this.game.player?.pos, cam = this.game.camera?.position ?? me, far = (x, z) => !me || Math.hypot(me.x - x, me.z - z) > FAR;
    for (const e of R.log.splice(0)) this.event(e);
    this.lambStep(me); // (B3)
    const { m, m2, q, e, v, sc } = this, seen = {}, eyeAt = [];
    let nh = 0, nc = 0;
    R.grumps.forEach((Q, i) => {
      const g = Q.g, k = g.kind, L = GRUMP_LOOKS[k], j = this.slot[i];
      if (g.lamb) { const c = Q.state === 'block' ? LAMB_GREY : LAMB_PINK; this.bodies[k].setColorAt(j, c); this.heads[k].setColorAt(j, c); } // (B3)
      if (far(g.x, g.z) || (g.lamb && (Q.state === 'free' || this.lambGone))) { this.bodies[k].setMatrixAt(j, ZERO); this.heads[k].setMatrixAt(j, ZERO); this.eyes.setMatrixAt(2 * i, ZERO); this.eyes.setMatrixAt(2 * i + 1, ZERO); return; }
      seen[k] = true;
      const V = R.view(Q, me), s = g.size, base = V.yaw + Math.PI, breathe = 1 + 0.025 * Math.sin(this.clock * 2.2 + i);
      const stomp = V.sulk ? Math.sin(this.clock * 18) * 0.04 * (1 - V.sulkK) : 0; // (a cross stamp)
      m.compose(v.set(V.x, V.y + Math.max(0, stomp), V.z), q.setFromEuler(e.set(0, base + stomp, 0)), sc.set(s, s * breathe, s)); this.bodies[k].setMatrixAt(j, m);
      // the head: from the neck, turned by its look, nose up while it looks away
      const n = L.neck;
      m.compose(v.set(V.x, V.y, V.z), q.setFromEuler(e.set(0, base, 0)), sc.set(s, s, s));
      m2.compose(v.set(n[0], n[1] * breathe, n[2]), q.setFromEuler(e.set(-V.nose, V.turn, 0, 'YXZ')), sc.set(1, 1, 1));
      m.multiply(m2); this.heads[k].setMatrixAt(j, m);
      L.eyes.forEach((o, w) => {
        const open = V.open || V.happy;
        m2.compose(v.set(o[0], o[1], o[2]), q.identity(), sc.set(open ? 1.25 : 1.15, open ? 1.25 : 0.22, open ? 1 : 0.6));
        this.m2b ??= new THREE.Matrix4(); this.m2b.multiplyMatrices(m, m2); this.eyes.setMatrixAt(2 * i + w, this.m2b);
        this.eyes.setColorAt(2 * i + w, V.happy ? CH_HAPPY : V.open ? CH_GLOW : CH_SHUT);
      });
      const top = V.y + KINDS[k].h * s + 0.3;
      eyeAt[i] = top;
      // the hearts: a row over it turned to the camera (only near, or once won)
      const close = me && Math.hypot(me.x - V.x, me.z - V.z) < 14;
      if ((close || V.happy) && (Q.state === 'block' || this.clock - (this.wonAt?.[g.id] ?? -9) < 6)) {
        const face = cam ? Math.atan2(cam.x - V.x, cam.z - V.z) : 0, rx = Math.cos(face), rz = -Math.sin(face), n2 = V.need, fx = Math.sin(face) * 0.75, fz = Math.cos(face) * 0.75; // (a little toward you: out of a doorway's walls)
        for (let h = 0; h < n2 && nh < this.hearts.instanceMatrix.count; h++) {
          const off = (h - (n2 - 1) / 2) * 0.5, bob = V.happy ? Math.sin(this.clock * 4 + h) * 0.08 + Math.min(1, (this.clock - (this.wonAt?.[g.id] ?? this.clock)) / 6) * 0.8 : 0;
          const full = V.happy || h < V.hearts, pop = full && !V.happy && h === V.hearts - 1 ? 1 + 0.4 * Math.max(0, 1 - (this.clock - (this.heartAt?.[g.id] ?? -9)) / 0.3) : 1;
          m.compose(v.set(V.x + fx + rx * off, top + bob, V.z + fz + rz * off), q.setFromEuler(e.set(0, face, 0)), sc.setScalar(1.45 * pop)); this.hearts.setMatrixAt(nh, m);
          this.hearts.setColorAt(nh++, full ? CH_PINK : CH_EMPTY);
        }
      }
      if (V.sulk && nc < R.grumps.length) { m.compose(v.set(V.x, top + 0.35 + Math.sin(this.clock * 3) * 0.05, V.z), q.setFromEuler(e.set(0.3, this.clock * 2, 0)), sc.setScalar(0.9 + 0.15 * Math.sin(this.clock * 7))); this.clouds.setMatrixAt(nc++, m); }
    });
    for (const k of Object.keys(GRUMP_LOOKS)) { this.bodies[k].visible = this.heads[k].visible = !!seen[k]; this.bodies[k].instanceMatrix.needsUpdate = this.heads[k].instanceMatrix.needsUpdate = true; if (this.bodies[k].instanceColor) this.bodies[k].instanceColor.needsUpdate = this.heads[k].instanceColor.needsUpdate = true; }
    this.eyes.visible = Object.keys(seen).length > 0; this.eyes.instanceMatrix.needsUpdate = true; if (this.eyes.instanceColor) this.eyes.instanceColor.needsUpdate = true;
    this.hearts.count = nh; this.hearts.visible = nh > 0; this.hearts.instanceMatrix.needsUpdate = true; if (this.hearts.instanceColor) this.hearts.instanceColor.needsUpdate = true;
    this.clouds.count = nc; this.clouds.visible = nc > 0; this.clouds.instanceMatrix.needsUpdate = true;
    // "Hmph!" over the one that said it
    const w = this.word, show = w && this.clock - w.t < 1.2 && eyeAt[w.i] != null;
    this.hmph.visible = !!show;
    if (show) { const Q = R.grumps[w.i], P = R.posOf(Q); this.hmph.position.set(P.x, eyeAt[w.i] + 0.75 + (this.clock - w.t) * 0.3, P.z); this.hmph.material.opacity = Math.min(1, (1.2 - (this.clock - w.t)) / 0.3); }
  }
  event(e) {
    const snd = n => { try { sound.play(n); } catch { /* optional */ } };
    // (e.k is the grumpy one's own number `g.k`, not its place in the list: overnight 2026-12-05 the book has fewer huts, the lane kept k0 3)
    const qi = e.k != null ? this.run.grumps.findIndex(q => q.g.k === e.k) : -1, Q = qi >= 0 ? this.run.grumps[qi] : null, P = Q ? this.run.posOf(Q) : null, top = Q ? Q.g.y + KINDS[Q.g.kind].h * Q.g.size + 0.4 : 0;
    if (e.kind === 'heart') { snd('padglow'); (this.heartAt ??= {})[e.id] = this.clock; this.s.puff({ x: P.x, y: top, z: P.z, colour: 0xff6aa8 }); }
    else if (e.kind === 'won') { snd('win'); (this.wonAt ??= {})[e.id] = this.clock; this.s.puff({ x: P.x, y: top, z: P.z, colour: 0xff3d7f }, 1); }
    else if (e.kind === 'grump') { snd('twinbonk'); this.word = { i: qi, t: this.clock }; this.s.puff({ x: P.x, y: top + 0.3, z: P.z, colour: 0x5a5a64 }); whyOnce(this.game, 'charmwait', 'Hmph! Charm it when it looks at you.'); }
    else if (e.kind === 'hmph') { snd('twinbonk'); this.word = { i: qi, t: this.clock }; whyOnce(this.game, 'grump'); }
    else if (e.kind === 'freed') { endingSound('baa'); this.lambFreeT = this.clock; this.s.puff({ x: this.gate.position.x, y: this.gate.position.y, z: this.gate.position.z, colour: 0x5a5a64 }, 1); rescueHere(this.game, 'goatlane'); } // (B3: the gate bursts; saved at once)
  }
  // B3: the Goat Lane's ending. The saved key is the truth (a load, "Start this world over"); the gate's tangle; the lamb hops out, then
  // off to the Camp in a pink puff; the first time you come near it, one line
  lambStep(me) {
    const R = this.run, Q = this.lamb;
    if (!Q) return;
    const key = (this.game.beaten || []).includes(LAMB_KEY);
    if (key !== R.freed && this.lambFreeT == null) R.setFreed(key);
    this.gate.visible = Q.state === 'block' && !!me && Math.hypot(me.x - Q.g.x, me.z - Q.g.z) < FAR;
    if (this.gate.visible) { this.gate.rotation.set(this.clock * 0.7, this.clock * 0.4, 0); }
    if (this.lambFreeT != null && !this.lambGone && this.clock - this.lambFreeT > 2.4) { this.lambGone = true; const P = R.posOf(Q); this.s.puff({ x: P.x, y: Q.g.y + 0.8, z: P.z, colour: 0xffa8d4 }, 1); }
    if (Q.state === 'block' && me && Math.hypot(me.x - Q.g.x, me.z - Q.g.z) < 7) whyOnce(this.game, 'lamb', 'A little lamb is stuck behind the Scribble\'s gate! Keep still, and charm it when it peeks.');
  }
  info() { if (!this.run) return {}; return { charm: this.run.info(), heartsDrawn: this.hearts.count, clouds: this.clouds.count, hmph: !!this.hmph.visible, lambGate: this.gate.visible, lambGone: !!this.lambGone }; }
}

// Step C (plans/chapter3-abilities-build.md): "the world says what it needs", generic: it reads `game.being.need()` (abilityplaces.js:
// `world.needPlaces` data + the tries) and knows no ability. Owner 2026-11-14: discovery first, so nothing shows at first (no badges,
// no button word: abilities work with the usual controls). Only after a few tries without what a place needs (being.js `hints`) a card
// shows at the top: the badge, "Needs Climb", and your three, the ones that can lit, the one Swap goes to ringed.
// Owner 2026-12-05, Heal's two places. A merged mesh from parts (vertex colours): [[geometry, [x, y, z], colour, [sx, sy, sz]?, [rx, ry, rz]?]]
function mergedParts(list) {
  const pos = [], nor = [], col = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const [geo, at, c, sc = [1, 1, 1], rot = [0, 0, 0]] of list) {
    const g = geo.toNonIndexed(); g.applyMatrix4(m.compose(new THREE.Vector3(...at), q.setFromEuler(e.set(...rot)), new THREE.Vector3(...sc)));
    const P = g.attributes.position.array, N = g.attributes.normal.array, cc = new THREE.Color(c);
    for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); }
    for (let i = 0; i < P.length / 3; i++) col.push(cc.r, cc.g, cc.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
const BABY_SCALE = 0.26, HG_FIRE = new THREE.Color(0xff8a2a), HG_FIRE2 = new THREE.Color(0xffd84a), HG_FROST = new THREE.Color(0xd8f4ff), HG_FROST2 = new THREE.Color(0x8fd0ff), HG_BABY = new THREE.Color(0x8fa6bf);
const HG_THORN = new THREE.Color(0x2a2a34), HG_HOT = new THREE.Color(0xff3f9a), HG_GOLD = new THREE.Color(0xffd84a), HG_HEAL = new THREE.Color(0x7dffb0), HG_WHITE = new THREE.Color(0xffffff), HG_BLACK = new THREE.Color(0x15151a), HG_PINK = new THREE.Color(0xff8fb8);
// The Hurt Giant (hurtgiant.js; the rules are wayland.js Trials' GiantRun): Mossback, a giant old tortoise with a mossy stone shell (three
// merged meshes: shell + legs, head, tail), the five scribble thorns (dark ink; the one you can heal now glows hot pink and pulses, with
// sparkles round it), its face (sad brows while it hurts, a smile once well), the slam's ring on the ground (faint while it follows where
// you are going, bright red and filling once it stops: then the tail or a front foot comes down there), healing sparkles flowing in, the
// gold glow on the pad by its head once it is well (the same ring, gold), the chest's sparkles. It rears (a foot) or lifts its tail while
// it winds up, shakes less with every healed thorn, swims low in the lake. Far away: hidden (FAR). Its "Heal!" is an aimed offer.
class GiantLook extends Piece {
  constructor(scene) {
    super(scene);
    this.run = this.s.world.trials?.giant ?? null;
    if (!this.run) return;
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const sph = new THREE.SphereGeometry(1, 18, 12), cyl = new THREE.CylinderGeometry(1, 1, 1, 12);
    const shell = [[sph, [0, 0.8, 0], 0x8a8f86, [4.3, 1.7, 2.8]], [new THREE.CylinderGeometry(1, 1, 0.35, 24), [0, 0.35, 0], 0x6e6a55, [4.4, 1, 2.95]]];
    for (const [x, z, r] of [[-1.2, -0.8, 1.2], [1.0, 0.9, 1.0], [-2.3, 1.1, 0.8], [0.5, -1.6, 0.9], [2.4, -0.2, 0.8], [-0.2, 0.2, 1.3]]) shell.push([sph, [x, 2.15 + (1 - Math.hypot(x / 4.3, z / 2.8)) * 0.3, z], 0x5f9a3c, [r, 0.32, r * 0.8]]); // moss
    for (const [x, z] of [[-2.8, -1.4], [2.6, 1.4], [-0.6, -2.2], [1.6, 2.1], [-3.2, 1.0]]) shell.push([sph, [x, 1.3, z * 1.05], 0x6e736b, [0.7, 0.45, 0.6]]); // stone plates
    for (const [x, z] of [[2.4, -2.3], [2.4, 2.3], [-2.4, -2.3], [-2.4, 2.3]]) shell.push([cyl, [x, 0.4, z], 0x9c9a7a, [0.85, 1.3, 0.85]], [sph, [x + 0.25, 0.05, z], 0x8a876a, [0.95, 0.3, 0.9]]); // legs and feet
    this.body = new THREE.Mesh(mergedParts(shell), mat);
    this.head = new THREE.Mesh(mergedParts([[cyl, [0.7, 0.15, 0], 0x9c9a7a, [0.75, 1.6, 0.75], [0, 0, -1.2]], [sph, [1.6, 0.55, 0], 0xa4a283, [1.15, 0.9, 1.0]],
      [sph, [2.1, 0.75, -0.55], 0xffffff, [0.28, 0.3, 0.2]], [sph, [2.1, 0.75, 0.55], 0xffffff, [0.28, 0.3, 0.2]], [sph, [2.3, 0.75, -0.6], 0x15151a, [0.13, 0.16, 0.1]], [sph, [2.3, 0.75, 0.6], 0x15151a, [0.13, 0.16, 0.1]]]), mat);
    this.tail = new THREE.Mesh(mergedParts([[new THREE.ConeGeometry(0.55, 2.0, 10), [-1.0, 0, 0], 0x9c9a7a, [1, 1, 1], [0, 0, Math.PI / 2]]]), mat);
    this.model = new THREE.Group(); this.headPivot = new THREE.Group(); this.tailPivot = new THREE.Group();
    this.headPivot.position.set(4.0, 1.0, 0); this.headPivot.add(this.head);
    this.tailPivot.position.set(-4.1, 0.55, 0); this.tailPivot.add(this.tail);
    this.model.add(this.body, this.headPivot, this.tailPivot); this.group.add(this.model);
    // thorns, its face's marks (instanced, unlit), the sparkles (unlit), the ring (outline + fill)
    this.marks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), 64);
    this.fx = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.14, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), 48);
    for (const m of [this.marks, this.fx]) { m.frustumCulled = false; m.count = 0; m.setColorAt(0, HG_WHITE); this.group.add(m); }
    // owner 2026-12-05 ("I don't know what's supposed to happen ... nothing changed"): five hearts over its shell, one per thorn, filling
    // pink as each is healed (charm.js' hearts); a thump empties the last one again
    this.hearts = new THREE.InstancedMesh(heartGeometry(), new THREE.MeshBasicMaterial({ color: 0xffffff }), SORES.length);
    this.hearts.frustumCulled = false; for (let i = 0; i < SORES.length; i++) this.hearts.setColorAt(i, CH_EMPTY);
    this.group.add(this.hearts); this.heartAt = -9;
    this.ringLine = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40), new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    this.ringFill = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    for (const m of [this.ringLine, this.ringFill]) { m.rotation.x = -Math.PI / 2; m.renderOrder = 2; this.group.add(m); }
    this.d = new THREE.Object3D(); this.clock = 0; this.wellAt = -99; this.slamT = -9; this.slamKind = 'foot'; this.m4 = new THREE.Matrix4(); this.v = new THREE.Vector3();
    // the ending (overnight 2026-12-05): its little one, the same tortoise small (its own material: icy grey-blue while frozen, its colours
    // back once free), the ice shells round it (one box each, see-through), the frost guard (scribbled shards circling, its gaps open), the
    // flame (instanced flecks along the line from you), the steam and frost bursts (this.s.puff)
    this.babyMat = new THREE.MeshLambertMaterial({ vertexColors: true, color: 0x8fa6bf });
    // its own baby model (the gap list of plans/chapter3-main.md section 7: it was Mossback's three meshes made small): a short round
    // shell with soft pale plates and one leaf sprouting on top, stubby legs, a big head with big shiny eyes, pink cheeks and a little
    // egg-tooth on its snout, a tiny tail (in Mossback's units, drawn at BABY_SCALE)
    this.baby = new THREE.Group(); this.babyHead = new THREE.Group(); this.babyTail = new THREE.Group();
    const bShell = [[sph, [0, 1.0, 0], 0x9fb08f, [3.0, 2.0, 2.6]], [new THREE.CylinderGeometry(1, 1, 0.3, 24), [0, 0.42, 0], 0x7d7a62, [3.1, 1, 2.7]],
      [new THREE.ConeGeometry(0.35, 1.1, 8), [0.2, 3.35, 0], 0x6fbf4a, [1, 1, 1], [0.3, 0, -0.25]], [sph, [0.55, 3.55, 0.1], 0x86d45e, [0.55, 0.14, 0.32], [0.2, 0, -0.5]]];
    for (const [x, z] of [[0, 0], [-1.3, -1.0], [1.2, 1.0], [-1.2, 1.1], [1.2, -1.0]]) bShell.push([sph, [x, 1.7 + (1 - Math.hypot(x / 3, z / 2.6)) * 0.95, z], 0xbcc9a6, [0.75, 0.35, 0.65]]); // soft plates
    for (const [x, z] of [[1.6, -1.6], [1.6, 1.6], [-1.6, -1.6], [-1.6, 1.6]]) bShell.push([cyl, [x, 0.3, z], 0xb4b08c, [0.7, 0.8, 0.7]], [sph, [x + 0.2, -0.05, z], 0xa8a47f, [0.8, 0.28, 0.75]]); // stubby legs
    this.babyHead.position.set(2.7, 1.1, 0);
    this.babyHead.add(new THREE.Mesh(mergedParts([[cyl, [0.35, 0.1, 0], 0xb4b08c, [0.7, 0.9, 0.7], [0, 0, -1.1]], [sph, [1.25, 0.55, 0], 0xbab690, [1.35, 1.2, 1.25]],
      [sph, [1.85, 0.85, -0.6], 0xffffff, [0.42, 0.46, 0.32]], [sph, [1.85, 0.85, 0.6], 0xffffff, [0.42, 0.46, 0.32]],
      [sph, [2.12, 0.85, -0.64], 0x15151a, [0.22, 0.27, 0.16]], [sph, [2.12, 0.85, 0.64], 0x15151a, [0.22, 0.27, 0.16]],
      [sph, [2.27, 0.99, -0.58], 0xffffff, [0.07, 0.08, 0.06]], [sph, [2.27, 0.99, 0.7], 0xffffff, [0.07, 0.08, 0.06]],
      [sph, [2.05, 0.35, -0.85], 0xff9cb8, [0.22, 0.12, 0.14]], [sph, [2.05, 0.35, 0.85], 0xff9cb8, [0.22, 0.12, 0.14]],
      [new THREE.ConeGeometry(0.1, 0.3, 6), [2.6, 0.45, 0], 0xfffbe8, [1, 1, 1], [0, 0, -Math.PI / 2]]]), this.babyMat));
    this.babyTail.position.set(-2.9, 0.5, 0);
    this.babyTail.add(new THREE.Mesh(mergedParts([[new THREE.ConeGeometry(0.35, 0.9, 8), [-0.4, 0, 0], 0xb4b08c, [1, 1, 1], [0, 0, Math.PI / 2]]]), this.babyMat));
    this.baby.add(new THREE.Mesh(mergedParts(bShell), this.babyMat), this.babyHead, this.babyTail); this.baby.scale.setScalar(BABY_SCALE);
    this.group.add(this.baby);
    this.ice = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xcfeeff, emissive: 0x3a6a8a, transparent: true, opacity: 0.38, depthWrite: false }), THAW.shells.length);
    this.shards = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }), 96);
    this.flames = new THREE.InstancedMesh(new THREE.ConeGeometry(0.16, 0.5, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }), 24);
    for (const m of [this.ice, this.shards, this.flames]) { m.frustumCulled = false; m.count = 0; m.setColorAt(0, HG_WHITE); this.group.add(m); }
    this.ice.renderOrder = 3; this.babyFreeT = null; this.frostT = -9;
  }
  ab() { return this.game.player?.be?.abilities ?? []; }
  near(p) { return this.run?.aimed(p, p.be?.abilities ?? [])?.word ?? null; }
  offer(p) { return offerOf(this.run?.aimed(p, p.be?.abilities ?? [])); }
  tapOffer(o, d) { const p = this.game.player; return this.run && p?.be ? offerOf(this.run.aimedRay(o, d, p.be.abilities, GIANT.reach + o.distanceTo(p.eyePos), p.pos)) : null; }
  use(p) { return !!this.run && this.run.use(p, p.be?.abilities ?? []); }
  hit() { const p = this.game.player; return !!this.run && !!p && this.run.why(p.eyePos, p.forward, p.be?.abilities ?? []); } // (E at the giant without Heal: why, once)
  pressWhy(p) { return !!this.run && this.run.why(p.eyePos, p.forward, p.be?.abilities ?? [], 12); } // (E at the giant from further than a block's reach)
  // the guide arrow by Mossback: to the side of the glowing thorn (a healer close by), then to the gold glow once it is well
  aim(pos) { // (pos: where you are, as the realm guide hands it)
    const R = this.run, G = GIANT, be = this.game.player?.be, ab = be?.abilities ?? [];
    if (!R || !pos) return null;
    // the ending (overnight 2026-12-05): in the Ice Fort, to the frozen little one (a burner: through a gap); once it is free, out of the gate
    if (inFortAt(pos) && R.state === 'docked') {
      if (!R.reunited) return { x: THAW.x, z: THAW.z, text: (a, m) => (ab.includes('burn') ? (m < 3 ? '🔥 Burn the ice through a gap!' : `🔥 Frozen little one ${a} ${m}m`) : '🧊 Frozen solid! Fire could melt it.') };
      return { x: G.gate.x - 1.5, z: G.z, text: (a, m) => `🐢 Out of the gate: ride on! ${a} ${m}m` };
    }
    if (Math.hypot(pos.x - R.gx, pos.z - R.gz) > 16) return null;
    if (R.state === 'hurt' && R.cur >= 0 && ab.includes('heal')) { const s = healSpot(R.cur, 2.6); return { x: s.x, z: s.z, text: (a, m) => (m < 2 ? '💚 Heal the glowing thorn!' : `💚 Glowing thorn ${a} ${m}m`) }; }
    const pad = R.pad();
    if (pad && (R.reunited || ab.includes('heal'))) return { x: pad.x, z: pad.z, text: (a, m) => (m < 2 ? '🐢 Step on the gold glow!' : `🐢 ${R.reunited ? 'Ride Mossback' : 'Gold glow'} ${a} ${m}m`) };
    return null;
  }
  tap(origin, dir) {
    const p = this.game.player;
    if (!this.run || !p) return false;
    const reach = GIANT.reach + origin.distanceTo(p.eyePos), ab = p.be?.abilities ?? [];
    return this.run.useRay(origin, dir, ab, reach, p.pos) || this.run.why(origin, dir, ab, reach + 3);
  }
  update(dt) {
    if (!this.run) return;
    this.clock += dt;
    const R = this.run, G = GIANT, T = this.clock, me = this.game.player?.pos, d = this.d;
    for (const e of R.log.splice(0)) this.event(e);
    const fam = (this.game.beaten || []).includes(FAMILY_KEY);
    if (fam !== R.reunited && R.freedAt == null) R.setReunited(fam); // (the saved key is the truth: a load, "Start this world over"; a fresh freeing saved it just above)
    const on = !!me && Math.hypot(me.x - (G.x + G.dock) / 2, me.z - G.z) < FAR + 12;
    this.group.visible = on;
    if (!on) return;
    const n = R.nHealed, hurt = R.state === 'hurt', ring = R.ring(), swim = Math.min(1, Math.max(0, Math.hypot(R.gx - G.x, R.gz - G.z) / 3));
    // the body: shakes while it hurts (less with each healed thorn), rears / lifts its tail while it winds up, drops on a slam; swims low
    const shake = hurt ? (1 - n / 5) : 0, sinceSlam = T - this.slamT;
    let rear = 0, tailUp = 0, turn = 0;
    if (ring) { const k = ring.phase === 'lock' ? 0.4 + 0.6 * ring.k : 0.4 * ring.k; if (ring.kind === 'tail') tailUp = k * 1.1; else rear = k * 0.22; turn = Math.max(-0.25, Math.min(0.25, Math.atan2(-(ring.z - G.z), ring.x - R.gx) * (ring.kind === 'tail' ? -0.08 : 0.12))); }
    if (sinceSlam < 0.25) { const k = 1 - sinceSlam / 0.25; if (this.slamKind === 'tail') tailUp = -0.25 * k; else rear = -0.05 * k; }
    this.model.position.set(R.gx, G.y - 0.55 * swim + (sinceSlam < 0.25 ? -0.08 * (1 - sinceSlam / 0.25) : 0), R.gz);
    this.model.rotation.set(Math.sin(T * 9) * 0.035 * shake, -R.h + turn + Math.sin(T * 2.3) * 0.03 * shake, rear + Math.sin(T * 7.3) * 0.02 * shake);
    this.tailPivot.rotation.set(0, Math.sin(T * (hurt ? 6 : 1.5)) * (hurt ? 0.25 : 0.12), tailUp);
    const well = !hurt, low = R.state === 'well' || R.state === 'docked' ? 0.35 + Math.sin(T * 1.6) * 0.05 : 0;
    this.headPivot.rotation.set(0, Math.sin(T * 1.1) * 0.1, -low + (hurt ? Math.sin(T * 5) * 0.06 * shake : 0));
    this.model.updateMatrixWorld(true);
    const put = (m, i, x, y, z, sx, sy, sz, c, rx = 0, ry = 0, rz = 0, parent = null) => {
      d.position.set(x, y, z); d.rotation.set(rx, ry, rz); d.scale.set(sx, sy, sz); d.updateMatrix();
      if (parent) d.matrix.premultiply(parent.matrixWorld);
      m.setMatrixAt(i, d.matrix); m.setColorAt(i, c);
    };
    let mi = 0, fi = 0;
    // the thorns: a little scribble of three spikes sticking out, in the body's frame; the glowing one pink and pulsing
    SORES.forEach((S, k) => {
      if (R.healed[k]) return;
      const hot = R.cur === k, pulse = hot ? 1 + 0.25 * Math.sin(T * 10) : 1, yaw = Math.atan2(-S.n[1], S.n[0]);
      for (let j = 0; j < 3; j++) {
        const a = j * 2.1 + k, len = (0.9 + 0.25 * j) * pulse, tilt = 0.5 * Math.sin(a);
        put(this.marks, mi++, S.lx + S.n[0] * len * 0.35, S.h + 0.15 * Math.cos(a), S.lz + S.n[1] * len * 0.35, len, 0.09 * pulse, 0.09 * pulse, hot ? HG_HOT : HG_THORN, 0, yaw + tilt * 0.6, tilt, this.model);
      }
    });
    // its face: brows sad while it hurts, a smile once well (in the head's frame)
    for (const s of [-1, 1]) put(this.marks, mi++, 2.15, 1.12, s * 0.55, 0.06, 0.07, 0.42, HG_BLACK, (well ? 0 : s * 0.45), 0, 0, this.head);
    if (well) put(this.marks, mi++, 2.55, 0.35, 0, 0.05, 0.08, 0.6, HG_PINK, 0, 0, 0, this.head);
    // the glowing thorn's sparkles; the heal flowing in
    if (hurt && R.cur >= 0) {
      const c = soreAt(R.cur, R.gx);
      for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI * 2 + T * 2.5, r = 0.75 + 0.15 * Math.sin(T * 6 + j); put(this.fx, fi++, c.x + Math.cos(a) * r, c.y + Math.sin(a * 1.3) * 0.35, c.z + Math.sin(a) * r, 1, 1, 1, R.casting ? HG_HEAL : HG_HOT, 0, a, 0); }
      if (R.casting && me) for (let j = 0; j < 10; j++) { const u = (T * 2.2 + j / 10) % 1, ox = Math.sin(j * 2.3) * 0.25, oz = Math.cos(j * 1.7) * 0.25; put(this.fx, fi++, me.x + (c.x - me.x) * u + ox, me.y + 1 + (c.y - me.y - 1) * u, me.z + (c.z - me.z) * u + oz, 0.9, 0.9, 0.9, HG_HEAL, 0, T * 4 + j, 0); }
    }
    // the chest in the fort: sparkles while it is shut
    const [chx, chz] = G.chest;
    if (this.s.world.get(chx, G.y, chz) === B.CHEST) for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI * 2 + T * 0.9, u = (T * 0.6 + j / 8) % 1; put(this.fx, fi++, chx + 0.5 + Math.cos(a) * 0.9, G.y + 0.4 + u * 1.6, chz + 0.5 + Math.sin(a) * 0.9, 1, 1, 1, HG_GOLD, 0, T * 3 + j, 0); }
    // the ring: the slam's (red), or the gold pad by its head once it is well
    let rx = null, rz = 0, rr = 1, col = 0xff2a2a, aLine = 0, aFill = 0;
    if (ring) { rx = ring.x; rz = ring.z; rr = ring.r; aLine = ring.phase === 'lock' ? 0.95 : 0.35; aFill = ring.phase === 'lock' ? 0.15 + 0.3 * ring.k : 0.06; }
    else if (R.pad()) { const q = R.pad(); rx = q.x; rz = q.z; rr = 1.3; col = 0xffd84a; aLine = 0.7 + 0.3 * Math.sin(T * 4); aFill = 0.25; }
    for (const [m, a] of [[this.ringLine, aLine], [this.ringFill, aFill]]) {
      m.visible = rx != null;
      if (rx == null) continue;
      m.position.set(rx, G.y + 0.04 + (m === this.ringLine ? 0.01 : 0), rz); m.scale.set(rr, rr, 1); m.material.color.setHex(col); m.material.opacity = a;
    }
    this.marks.count = mi; this.fx.count = fi;
    // the hearts: a row over its shell turned to the camera, while it is hurt (and a moment after it is well)
    const cam = this.game.camera?.position ?? me, showH = hurt || T - this.wellAt < 4;
    this.hearts.visible = showH;
    if (showH) {
      const face = cam ? Math.atan2(cam.x - R.gx, cam.z - R.gz) : 0, hx = Math.cos(face), hz = -Math.sin(face);
      for (let h = 0; h < SORES.length; h++) {
        const full = !hurt || h < n, pop = full && h === n - 1 && hurt ? 1 + 0.5 * Math.max(0, 1 - (T - this.heartAt) / 0.35) : 1;
        d.position.set(R.gx + hx * (h - 2) * 0.95, G.y + 4.1 + (hurt ? 0 : Math.sin(T * 4 + h) * 0.1), R.gz + hz * (h - 2) * 0.95);
        d.rotation.set(0, face, 0); d.scale.setScalar(2.4 * pop); d.updateMatrix();
        this.hearts.setMatrixAt(h, d.matrix); this.hearts.setColorAt(h, full ? CH_PINK : CH_EMPTY);
      }
      this.hearts.instanceMatrix.needsUpdate = true; if (this.hearts.instanceColor) this.hearts.instanceColor.needsUpdate = true;
    }
    this.drawFamily(T, me);
    for (const m of [this.marks, this.fx]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
  // the ending: the little one (frozen in its shells, hopping to Mossback once free, riding on its shell after), the frost guard, the flame
  drawFamily(T, me) {
    const R = this.run, G = GIANT, d = this.d, B0 = this.baby, put = (m, i, x, y, z, sx, sy, sz, c, rx = 0, ry = 0, rz = 0) => { d.position.set(x, y, z); d.rotation.set(rx, ry, rz); d.scale.set(sx, sy, sz); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, c); };
    if (R.freedAt != null && this.babyFreeT == null) this.babyFreeT = this.clock;
    if (R.freedAt == null && !R.reunited) this.babyFreeT = null;
    const since = this.babyFreeT == null ? (R.reunited ? 99 : -1) : this.clock - this.babyFreeT;
    // colour: icy grey-blue while frozen, its own colours back over 0.8 s
    const k = since < 0 ? 0 : Math.min(1, since / 0.8);
    this.babyMat.color.copy(HG_BABY).lerp(HG_WHITE, k);
    // where it is: in the ice, hopping out of the gate to its parent (2.6 s), then on Mossback's shell
    const home = { x: THAW.x, y: G.y + 0.05, z: THAW.z };
    if (B0.parent !== this.group && since < 3.4) { this.model.remove(B0); this.group.add(B0); B0.scale.setScalar(BABY_SCALE); }
    if (since < 0) { B0.position.set(home.x, home.y + 0.12, home.z); B0.rotation.set(0, Math.PI + Math.sin(T * 0.7) * 0.05, 0); this.babyHead.rotation.set(0, 0, 0.3); }
    else if (since < 3.4) {
      const u = Math.max(0, Math.min(1, (since - 0.8) / 2.6)), gate = { x: G.gate.x + 0.2, z: G.z }, shell = { x: R.gx, y: G.y + 2.2 - 0.55 * Math.min(1, Math.hypot(R.gx - G.x, R.gz - G.z) / 3), z: R.gz };
      const a = u < 0.45 ? u / 0.45 : (u - 0.45) / 0.55, from = u < 0.45 ? home : { ...gate, y: G.y + 0.05 }, to = u < 0.45 ? { ...gate, y: G.y + 0.05 } : shell;
      B0.position.set(from.x + (to.x - from.x) * a, from.y + (to.y - from.y) * a + Math.abs(Math.sin(a * Math.PI * (u < 0.45 ? 3 : 2))) * 0.6, from.z + (to.z - from.z) * a);
      B0.rotation.set(0, Math.atan2(-(to.z - from.z), to.x - from.x) || 0, 0); this.babyHead.rotation.set(0, Math.sin(T * 6) * 0.3, -0.2);
    } else if (B0.parent !== this.model) { this.group.remove(B0); this.model.add(B0); B0.position.set(-0.6, 2.05, 0); B0.rotation.set(0, 0, 0); B0.scale.setScalar(BABY_SCALE); }
    if (B0.parent === this.model) { this.babyHead.rotation.set(0, Math.sin(T * 1.3) * 0.25, -0.1); this.babyTail.rotation.set(0, Math.sin(T * 3) * 0.3, 0); }
    // the shells still frozen (biggest first), the one under the flame melting
    const N = THAW.shells.length, G0 = R.guard(), fl = G0?.flame;
    let ii = 0;
    if (since < 0) for (let i = R.shells; i < N; i++) {
      const sz = 1.95 - 0.22 * i, melt = fl && i === R.shells ? 1 - 0.18 * fl.k : 1;
      put(this.ice, ii++, THAW.x + Math.sin(i * 1.7) * 0.03, THAW.y - 0.95 + sz * melt / 2, THAW.z, sz * melt, sz * melt, sz * melt, HG_WHITE, 0, i * 0.35, 0);
    }
    this.ice.count = ii;
    // the frost guard: scribbled shards round the block, none in its gaps
    let si = 0;
    if (G0 && since < 0) {
      const S = THAW.shells[G0.k], step = 0.2, r = THAW.guard + 0.55;
      for (let a = 0; a < Math.PI * 2 - 1e-6 && si < 94; a += step) {
        const ang = G0.gaps[0] + S.w / 2 + 0.06 + a;
        if (G0.gaps.some(g => Math.abs(((ang - g) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI) < S.w / 2)) continue;
        const wob = Math.sin(a * 7 + T * 3) * 0.08, tall = 0.55 + 0.25 * Math.abs(Math.sin(a * 5.3));
        put(this.shards, si++, THAW.x + Math.cos(ang) * (r + wob), THAW.y - 0.2 + Math.sin(a * 3.1) * 0.25, THAW.z + Math.sin(ang) * (r + wob), 0.09, tall, 0.09, (si % 3) ? HG_FROST : HG_FROST2, 0.3 * Math.sin(a * 4), -ang, 0.35 * Math.cos(a * 3));
      }
    }
    this.shards.count = si;
    // the flame: flecks flowing from in front of you to the ice (orange to yellow)
    let fi = 0;
    if (fl && me) {
      const sx = fl.x, sz2 = fl.z, ex = THAW.x, ez = THAW.z, y0 = G.y + 1.0;
      for (let j = 0; j < 18; j++) {
        const u = (T * 2.6 + j / 18) % 1, wob = Math.sin(T * 13 + j) * 0.12 * (1 - u);
        put(this.flames, fi++, sx + (ex - sx) * (0.15 + 0.85 * u) + wob, y0 + (THAW.y - y0) * u + Math.cos(T * 11 + j) * 0.1, sz2 + (ez - sz2) * (0.15 + 0.85 * u) + wob, 1 - u * 0.5, 1 - u * 0.5, 1 - u * 0.5, j % 2 ? HG_FIRE : HG_FIRE2, Math.PI / 2, Math.atan2(-(ez - sz2), ex - sx) - Math.PI / 2, 0);
      }
    }
    this.flames.count = fi;
    for (const m of [this.ice, this.shards, this.flames]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
  // freed: saved at once; the little one stays with its parent (it does not join your team)
  freed() {
    const g = this.game;
    if ((g.beaten || []).includes(FAMILY_KEY)) return;
    (g.beaten ??= []).push(FAMILY_KEY);
    g.ui?.celebrate?.('The little one is free!', 'Mossback is well for good. Ride it round the lake!', 5000);
    g.save?.(true);
  }
  event(e) {
    const snd = n => { try { sound.play(n); } catch { /* optional */ } };
    const G = GIANT, near = (() => { const q = this.game.player?.pos; return !!q && Math.hypot(q.x - G.x, q.z - G.z) < 18; })();
    if (e.kind === 'glow' && near) whyOnce(this.game, 'giantglow', 'Mossback is hurt! Heal the glowing thorn. Step out of the red ring!');
    else if (e.kind === 'slam') { this.slamT = this.clock; this.slamKind = e.what; snd('crumble'); this.s.puff({ x: e.x, y: G.y, z: e.z, colour: 0x8a8f86 }); }
    else if (e.kind === 'thumped') { snd('boing'); whyOnce(this.game, 'giantthump', 'Thump! A thorn came back. Step out of the red ring once it stops.'); }
    else if (e.kind === 'healing') snd('heal');
    else if (e.kind === 'fizzle') whyOnce(this.game, 'giantfizzle', 'Keep still while you heal!');
    else if (e.kind === 'healed') { snd('flowerpop'); this.heartAt = this.clock; this.s.puff({ x: e.x, y: e.y, z: e.z, colour: 0x7dffb0 }); }
    else if (e.kind === 'well') { snd('win'); this.wellAt = this.clock; whyOnce(this.game, 'giantwell', 'Mossback feels better! Step on the gold glow by its head.'); }
    else if (e.kind === 'board') snd('whoosh');
    else if ((e.kind === 'docked' && this.run.reunited) || e.kind === 'home') snd('doorchime');
    else if (e.kind === 'heavy' && e.what === 'frozen') whyOnce(this.game, 'frozen');
    else if (e.kind === 'heavy' && (e.what === 'side' || e.what === 'wait')) { // (owner 2026-12-06: a healer is told where to go, not met with silence)
      const now = performance.now();
      if (!(now < (this.sideT ?? 0))) { this.sideT = now + 2500; this.game.ui?.toast?.(e.what === 'wait' ? '💚 Wait for a thorn to glow, then heal it.' : '💚 Go to the glowing thorn and look at it to Heal!'); }
    }
    else if (e.kind === 'heavy') whyOnce(this.game, 'giant', 'Mossback is hurt. A creature that can Heal could help it.');
    // the ending (overnight 2026-12-05)
    else if (e.kind === 'docked' && !this.run.reunited) whyOnce(this.game, 'giantbaby', "Mossback's little one is frozen in the ice! Melt it out.");
    else if (e.kind === 'flame') snd('fx:fire');
    else if (e.kind === 'frosted') { snd('fx:ice'); this.frostT = this.clock; this.s.puff({ x: THAW.x, y: THAW.y, z: THAW.z, colour: 0xd8f4ff }); whyOnce(this.game, 'giantfrost', 'Brr! The frost blew your fire out. Burn through a gap!'); }
    else if (e.kind === 'flameout') whyOnce(this.game, 'giantkeepstill', 'Keep still while you burn!');
    else if (e.kind === 'cold') whyOnce(this.game, 'giantcold', 'Your fire needs a moment to catch again.');
    else if (e.kind === 'shell') { snd('flowerpop'); this.s.puff({ x: THAW.x, y: THAW.y + 0.6, z: THAW.z, colour: 0xffffff }); }
    else if (e.kind === 'refroze') whyOnce(this.game, 'giantrefroze', 'The cold came back in. The ice froze again!');
    else if (e.kind === 'freed') { endingSound('icecrack'); this.s.puff({ x: THAW.x, y: THAW.y, z: THAW.z, colour: 0x7dffb0 }, 1); this.freed(); }
    else if (e.kind === 'landed') { snd('doorchime'); whyOnce(this.game, 'giantlanding', "The Marsh Landing, at the Ink Marsh's mouth! The gold glow by Mossback's head rides you home."); }
  }
  info() {
    if (!this.run) return {};
    return { giant: this.run.info(), giantShown: this.group.visible, giantThorns: this.marks.count, giantRing: this.ringLine.visible ? this.ringLine.material.opacity : 0, giantHearts: this.hearts.visible ? this.run.nHealed : null, giantWord: this.game.player ? this.near(this.game.player) : null,
      baby: { shells: this.ice.count, shards: this.shards.count, flames: this.flames.count, onShell: this.baby.parent === this.model, colour: +this.babyMat.color.r.toFixed(2) } };
  }
}

// The Ink Marsh (inkmarsh.js; the rules are wayland.js Trials' MarshRun): the frozen-ink walls' dark skin, scribble reeds, ink puddles and
// the geysers' vents (static, instanced), each geyser's bubbles while it warns and its splash column (instanced), the healing ring round
// you. Owner 2026-12-05: the ink takes your three creatures' real HP, shown where it always is (the HUD's team list, redrawn 4 times a
// second while it drops); no marsh meter of its own. "Heal!" is an anywhere offer in the marsh (a healer that can heal now).
class MarshLook extends Piece {
  constructor(scene) {
    super(scene);
    this.run = this.s.world.trials?.marsh ?? null;
    if (!this.run) return;
    const I = INK, y = I.y, d = new THREE.Object3D(), put = (m, i, x, yy, z, sx, sy, sz, c, ry = 0, rz = 0) => { d.position.set(x, yy, z); d.rotation.set(0, ry, rz); d.scale.set(sx, sy, sz); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, c); };
    const h = (i, a) => ((Math.sin(i * 12.9898 + a * 78.233) * 43758.5453) % 1 + 1) % 1;
    // the walls' skin (frozen ink): planes over both faces of each wall
    const skin = [], wy = I.top + 1 - y, wallFace = (x, z0, z1, side, h = wy) => skin.push([new THREE.PlaneGeometry(z1 - z0, h), [x, y + h / 2, (z0 + z1) / 2], 0x2a2140, [1, 1, 1], [0, side * Math.PI / 2, 0]]);
    for (const x of [I.x0 - 1, I.x1 + 1]) for (const side of [-1, 1]) { const fx = side < 0 ? x - 0.02 : x + 1.02; wallFace(fx, I.z0, I.z1 + 2, side); }
    skin.push([new THREE.PlaneGeometry(I.x1 - I.x0 + 3, wy), [(I.x0 + I.x1 + 1) / 2, y + wy / 2, I.z1 + 0.98], 0x2a2140, [1, 1, 1], [0, Math.PI, 0]], [new THREE.PlaneGeometry(I.x1 - I.x0 + 3, wy), [(I.x0 + I.x1 + 1) / 2, y + wy / 2, I.z1 + 2.02], 0x2a2140]);
    this.walls = new THREE.Mesh(mergedParts(skin), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide }));
    // reeds (scribble strokes in clumps by the walls), puddles and the vents
    this.reeds = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 1, 0.07), new THREE.MeshLambertMaterial({ color: 0xffffff }), 200);
    let ri = 0;
    for (let z = I.ink0; z <= I.ink1 && ri < 196; z += 2.3) for (const side of [0, 1]) {
      const bx = side ? I.x1 + 0.7 : I.x0 + 0.3;
      for (let j = 0; j < 2; j++) { const k = ri + j, hh = 1.1 + h(k, 1) * 1.2; put(this.reeds, ri++, bx + (h(k, 2) - 0.5) * 0.5, y + hh / 2, z + h(k, 3) * 1.5, 1, hh, 1, new THREE.Color(h(k, 4) > 0.5 ? 0x3a2a55 : 0x24242c), 0, (h(k, 5) - 0.5) * 0.4); }
    }
    this.reeds.count = ri;
    this.puddles = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 0.03, 18), new THREE.MeshLambertMaterial({ color: 0xffffff }), 120);
    let pi = 0;
    I.rows.forEach(z => I.cols.forEach(x => put(this.puddles, pi++, x, y + 0.02, z, 0.7, 1, 0.7, new THREE.Color(0x1a1424))));
    for (let k = 0; k < 60; k++) { const x = I.x0 + 0.8 + h(k, 7) * (I.x1 - I.x0 - 0.6), z = I.ink0 + h(k, 8) * (I.ink1 - I.ink0), r = 0.4 + h(k, 9) * 0.9; put(this.puddles, pi++, x, y + 0.015, z, r, 1, r * (0.6 + h(k, 6) * 0.5), new THREE.Color(0x2c2238), h(k, 3) * 3); }
    this.puddles.count = pi;
    // the geysers: bubbles (warning), the splash column; the heal ring's sparkles
    this.bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshLambertMaterial({ color: 0x3d2c5c, emissive: 0x1a0f2a }), I.rows.length * I.cols.length * 4);
    this.splash = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.7, 1, 1, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0x3b2660, transparent: true, opacity: 0.85, side: THREE.DoubleSide }), I.rows.length * I.cols.length);
    this.fx = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.13, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), 40);
    for (const m of [this.reeds, this.puddles, this.bubbles, this.splash, this.fx]) { m.frustumCulled = false; if (m.instanceColor == null) m.setColorAt(0, HG_WHITE); }
    this.bubbles.count = 0; this.splash.count = 0; this.fx.count = 0;
    this.group.add(this.walls, this.reeds, this.puddles, this.bubbles, this.splash, this.fx);
    this.d = d; this.clock = 0; this.washT = -9;
    // owner 2026-12-05: the ink takes your three creatures' real HP (inkmarsh.js); the run sees each through a small stable wrapper
    const g = this.game, wraps = new WeakMap(), wrap = c => {
      if (!wraps.has(c)) wraps.set(c, { get hp() { return c.hp; }, set hp(v) { c.hp = v; }, maxHp: () => statsFor(c).maxHp, c });
      return wraps.get(c);
    };
    const squad = () => g.being?.squad?.() ?? [];
    this.run.teamOf = () => squad().map(wrap);
    this.run.youOf = () => { const c = g.being?.creature; return c ? squad().indexOf(c) : -1; };
    this.run.swapTo = i => g.being?.become?.(i, false);
    this.run.rest = team => { for (const w of team) w.hp = w.maxHp(); g.ui?.renderHud?.(); };
    // the end (owner 2026-12-05: "after passing that ink marsh is again just a treasure chest? what's the point?"): Rubbit, grey in an
    // ink blob by the Scribble's spilled bottle. Healed: its colours come back, the ink is rubbed out for good (saved), it joins you
    const [px, pz] = I.pal;
    this.blob = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), new THREE.MeshLambertMaterial({ color: 0x1e1530, emissive: 0x0c0614 }));
    this.blob.scale.set(1.1, 0.42, 1.0); this.blob.position.set(px, y + 0.05, pz);
    const bottle = new THREE.Group(), glass = new THREE.MeshLambertMaterial({ color: 0x3a2f5a, transparent: true, opacity: 0.85 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.3, 14), glass), neck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.5, 10), glass);
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.25, 8), new THREE.MeshLambertMaterial({ color: 0xb58a55 }));
    neck.position.y = 0.9; cork.position.set(0.5, 0.05, 0.6);
    bottle.add(body, neck); bottle.rotation.z = Math.PI / 2; bottle.rotation.y = -0.6; bottle.position.set(px + 2.1, y + 0.55, pz + 0.9);
    const spill = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.03, 16), new THREE.MeshLambertMaterial({ color: 0x1a1424 }));
    spill.scale.set(1.3, 1, 0.8); spill.position.set(px + 1.0, y + 0.02, pz + 0.4);
    this.bottle = new THREE.Group(); this.bottle.add(bottle, spill, cork); cork.position.set(px + 2.9, y + 0.12, pz + 1.9);
    this.group.add(this.blob, this.bottle);
    this.palT = -1; this.freedT = -9; this.palModel = null;
  }
  get cleanKey() { return 'pw:wobble:inkclean'; }
  // Rubbit's model (built when first near, greyed while inked)
  palShow(on) {
    if (on && !this.palModel) {
      const m = buildModel('rubbit'); m.position.set(INK.pal[0], INK.y + 0.1, INK.pal[1]); m.rotation.y = Math.PI; m.scale.setScalar(1.1);
      this.palModel = m; this.group.add(m); this.palGrey(1);
    } else if (!on && this.palModel) { this.group.remove(this.palModel); disposeModel(this.palModel); this.palModel = null; }
  }
  palGrey(k) { // (as scribble.js' greyOut: pulls each colour toward its grey)
    this.palModel?.traverse(o => {
      if (!o.isMesh) return;
      for (const mat of Array.isArray(o.material) ? o.material : [o.material]) {
        if (!mat?.color) continue;
        const c = mat.userData.palOrig ??= mat.color.clone(), l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
        mat.color.setRGB(c.r + (l * 0.8 - c.r) * 0.8 * k, c.g + (l * 0.8 - c.g) * 0.8 * k, c.b + (l * 0.82 - c.b) * 0.8 * k);
      }
    });
  }
  // freed: Rubbit joins your team (or your box), once; the key is saved at once
  freed() {
    const g = this.game;
    if ((g.beaten || []).includes(this.cleanKey)) return;
    (g.beaten ??= []).push(this.cleanKey);
    const lv = Math.max(5, ...(g.being?.squad?.() ?? g.party ?? []).map(c => c.level | 0)) - 2;
    const c = makeCreature('rubbit', Math.max(3, lv)), toTeam = (g.party?.length ?? 0) < teamMax(g);
    (toTeam ? g.party : (g.box ??= [])).push(c);
    g.book?.markSeen?.('rubbit'); g.book?.markCaught?.('rubbit');
    g.ui?.renderHud?.();
    g.ui?.celebrate?.('Rubbit is free!', toTeam ? 'It rubbed out all the ink, and it joins your team!' : 'It rubbed out all the ink! It waits for you in your box.', 5000);
    g.save?.(true);
  }
  near(p) { return this.run?.aimed(p, p.be?.abilities ?? [])?.word ?? null; }
  offer(p) { const a = this.run?.aimed(p, p.be?.abilities ?? []); return a ? { word: a.word, t: a.t ?? 0, off: a.off ?? 0, anywhere: a.anywhere } : null; }
  inMarsh(p) { return !!p && (inMarsh(p.pos) || this.byPal(p)); }
  byPal(p) { return !!this.run && !this.run.clean && p.pos.z > INK.ink1 + 0.6 && p.pos.y < INK.y + 3 && Math.hypot(p.pos.x - INK.pal[0], p.pos.z - INK.pal[1]) < INK.palReach; }
  use(p) { return !!this.run && this.inMarsh(p) && this.run.use(p, p.be?.abilities ?? []); }
  hit() { const p = this.game.player; return !!this.run && this.inMarsh(p) && this.run.use(p, p.be?.abilities ?? []); } // (E in the marsh: heal, or why / resting; by Rubbit: free it)
  tap() { const p = this.game.player; return !!this.run && this.inMarsh(p) && this.run.use(p, p.be?.abilities ?? []); }
  pressWhy(p) { return !!this.run && this.inMarsh(p) && this.run.use(p, p.be?.abilities ?? []); } // (E looking along the marsh at nothing)
  update(dt) {
    if (!this.run) return;
    this.clock += dt;
    const R = this.run, I = INK, T = this.clock, me = this.game.player?.pos, d = this.d;
    for (const e of R.log.splice(0)) this.event(e);
    const key = (this.game.beaten || []).includes(this.cleanKey);
    if (key !== R.clean) R.setClean(key); // (the saved key is the truth: a load, "Start this world over"; a fresh freeing saved it just above)
    if (me && inMarsh(me) && !R.clean && (this.hudT = (this.hudT ?? 0) + dt) > 0.25) { this.hudT = 0; this.game.ui?.renderHud?.(); } // (the HP bars in the team list follow the ink)
    const cz = me ? Math.max(I.z0, Math.min(I.z1, me.z)) : 0, on = !!me && Math.hypot(me.x - (I.x0 + I.x1) / 2, me.z - cz) < FAR;
    this.group.visible = on;
    if (!on) return;
    // clean: the ink is rubbed out (the walls' frozen ink shows clear ice, no puddles of ink, no geysers); Rubbit hops off after its thanks
    const clean = R.clean, since = this.clock - this.freedT;
    this.walls.visible = this.puddles.visible = this.blob.visible = this.bottle.visible = !clean;
    this.palShow(!clean || since < 2.4);
    if (this.palModel) {
      const m = this.palModel, k = R.freeing ? 1 - Math.max(0, R.freeing.at - R.t) / INK.free : 0;
      if (!clean) { this.palGrey(1 - k * 0.6); m.position.y = INK.y + 0.1 - 0.25 + Math.sin(this.clock * 9) * 0.03 * (1 + k * 3); animateModel(m, this.clock * 0.4, false); }
      else { this.palGrey(0); const h = Math.max(0, Math.sin(since * 7)) * 0.6 * Math.max(0, 1 - since / 2.4); m.position.y = INK.y + 0.1 + h; m.rotation.y = Math.PI + since * 2; m.scale.setScalar(1.1 * Math.max(0.05, Math.min(1, (2.4 - since) * 1.5))); animateModel(m, this.clock, true); }
    }
    let bi = 0, si = 0, fi = 0;
    const put = (m, i, x, y, z, sx, sy, sz, c) => { d.position.set(x, y, z); d.rotation.set(0, 0, 0); d.scale.set(sx, sy, sz); d.updateMatrix(); m.setMatrixAt(i, d.matrix); if (c) m.setColorAt(i, c); };
    if (R.freeing) for (let j = 0; j < 14; j++) { const a = j / 14 * Math.PI * 2 + T * 4, r = 1.3 - (1 - Math.max(0, R.freeing.at - R.t) / INK.free) * 0.6; put(this.fx, fi++, INK.pal[0] + Math.cos(a) * r, INK.y + 0.3 + (j % 3) * 0.35, INK.pal[1] + Math.sin(a) * r, 1, 1, 1, HG_HEAL); }
    if (clean) { this.bubbles.count = this.splash.count = 0; this.fx.count = fi; this.fx.instanceMatrix.needsUpdate = true; if (this.fx.instanceColor) this.fx.instanceColor.needsUpdate = true; return; }
    I.rows.forEach((z, i) => I.cols.forEach((x, j) => {
      if (Math.abs(z - me.z) > 40) return;
      const g = geyserAt(i, j, R.t);
      if (g.st === 'bubble') for (let k = 0; k < 4; k++) { const u = (g.k * 3 + k * 0.25) % 1, a = k * 1.6 + i + j, r = 0.4 + 0.9 * g.k; put(this.bubbles, bi++, x + Math.cos(a) * r * (0.4 + u * 0.6), I.y + 0.1 + u * 0.5 * g.k, z + Math.sin(a) * r * (0.4 + u * 0.6), 0.5 + g.k, 0.5 + g.k, 0.5 + g.k); }
      if (g.st === 'splash') { const hgt = I.high * Math.sin(Math.min(1, g.k * 1.4) * Math.PI / 2) * (1 - Math.max(0, g.k - 0.7) / 0.3 * 0.6); put(this.splash, si++, x, I.y + hgt / 2, z, I.r * 0.75, Math.max(0.1, hgt), I.r * 0.75); }
    }));
    // healing: a ring of green sparkles round you while your healer washes the team, then a burst
    if (R.casting || T - this.washT < 0.6) {
      const k = R.casting ? 1 - (R.casting.at - R.t) / I.cast : 1 + (T - this.washT) * 3;
      for (let j = 0; j < 18; j++) { const a = j / 18 * Math.PI * 2 + T * 3, r = 0.6 + k * 1.2; put(this.fx, fi++, me.x + Math.cos(a) * r, me.y + 0.3 + (j % 3) * 0.4 * k, me.z + Math.sin(a) * r, 1, 1, 1, HG_HEAL); }
    }
    this.bubbles.count = bi; this.splash.count = si; this.fx.count = fi;
    for (const m of [this.bubbles, this.splash, this.fx]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
  event(e) {
    const snd = n => { try { sound.play(n); } catch { /* optional */ } };
    const me = this.game.player?.pos;
    if (e.kind === 'enter') whyOnce(this.game, 'marsh', 'Ink! It hurts your team as you wade. Heal them in time!');
    else if (e.kind === 'casting') snd('heal');
    else if (e.kind === 'washed') { this.washT = this.clock; snd('flowerpop'); this.game.ui?.renderHud?.(); }
    else if (e.kind === 'swap') { snd('twinbonk'); this.game.ui?.renderHud?.(); whyOnce(this.game, 'inkswap', 'Fainted in the ink! Your next creature takes over.'); }
    else if (e.kind === 'resting') { // (owner 2026-12-06: "my health refresh doesn't come back": every early press says how long, not only the first)
      const now = performance.now();
      if (!(now < (this.restT ?? 0))) { this.restT = now + 1500; this.game.ui?.toast?.(`💚 Your healer is resting: Heal! again in ${Math.max(1, Math.ceil(e.left))} s`); }
    }
    else if (e.kind === 'ready') { snd('padglow'); this.game.ui?.toast?.('💚 Heal! is ready again.'); }
    else if (e.kind === 'splashed') { snd('piesplat'); if (me) this.s.puff({ x: me.x, y: me.y + 1, z: me.z, colour: 0x2a1840 }); }
    else if (e.kind === 'fainted') { snd('boing'); whyOnce(this.game, 'inkfaint', 'All fainted in the ink! Back to the edge, rested.'); }
    else if (e.kind === 'heavy' && e.what === 'rubbit') whyOnce(this.game, 'rubbitheal', 'Rubbit is stuck in the ink. Only a creature that can Heal can wash it off.');
    else if (e.kind === 'heavy') whyOnce(this.game, 'marshheal', 'Only a creature that can Heal can wash the ink off.');
    else if (e.kind === 'spotted') whyOnce(this.game, 'rubbit', 'A little Rubbit is stuck in the spilled ink! Heal it.');
    else if (e.kind === 'freeing') snd('heal');
    else if (e.kind === 'moved') whyOnce(this.game, 'rubbitstill', 'Keep still while you heal Rubbit!');
    else if (e.kind === 'rapids') { // (owner 2026-12-07: the ink rapids, the marsh's only door: swept back out, told once in a while)
      const now = performance.now();
      if (!(now < (this.riverT ?? 0))) { this.riverT = now + 6000; snd('piesplat'); this.game.ui?.toast?.(this.game.world?.trials?.giant?.reunited ? 'The ink rapids are too strong! Mossback can swim up them. Ride on its back!' : 'The ink rapids are too strong! Only a giant swimmer could get up them.'); }
    }
    else if (e.kind === 'freed') { this.freedT = this.clock; endingSound('inkwash'); this.s.puff({ x: INK.pal[0], y: INK.y + 1, z: INK.pal[1], colour: 0xffffff }); this.freed(); }
  }
  info() {
    if (!this.run) return {};
    return { marsh: this.run.info(), rubbit: !!this.palModel, rubbitGrey: this.palModel ? !this.run.clean : null, marshShown: this.group.visible, marshSplash: this.splash.count, marshBubbles: this.bubbles.count, marshWord: this.game.player ? this.near(this.game.player) : null };
  }

}

class NeedPlaces extends Piece {
  constructor(scene) { super(scene); this.cardKey = null; this.card = null; this.cur = null; }
  update() {
    const need = this.s.playing() ? this.game.being?.need?.() ?? null : null;
    this.cur = need;
    this.showCard(need && need.shown && !need.has ? need : null, !!this.game.being?.hints?.folded?.());
  }
  // the card (DOM, browser only): redrawn only when what it says changes. Owner 2026-12-05 ("they should occupy less space on the screen
  // (especially tablet)"): one slim row: the badge, "Needs Lift", small faces of only the ones of your three that have it, 🔍; after
  // HINT.fold s in the place it folds to the badge and 🔍
  showCard(n, folded = false) {
    if (typeof document === 'undefined') return;
    const squad = this.game.being?.squad?.() ?? [];
    const swapTo = n ? this.game.being?.swapTarget?.() ?? null : null;
    const key = n ? `${n.needs}|${n.who.join()}|${swapTo}|${squad.map(c => c.uid ?? c.species).join()}|${folded}` : '';
    if (key === this.cardKey) return;
    this.cardKey = key;
    if (!this.card) { this.card = document.createElement('div'); this.card.id = 'need'; document.body.appendChild(this.card); }
    this.card.classList.toggle('hidden', !n);
    this.card.classList.toggle('folded', !!n && folded);
    if (!n) { this.card.replaceChildren(); return; }
    const a = ABILITIES[n.needs];
    this.card.innerHTML = `<span class="need-badge">${abilitySvg(n.needs, 30)}</span><span class="need-text">Needs ${a.name}</span><span class="need-who"></span>`;
    const who = this.card.querySelector('.need-who');
    squad.forEach((c, i) => {
      if (!n.who.includes(i)) return;
      const d = document.createElement('span');
      d.className = `need-mon can${i === swapTo ? ' next' : ''}`;
      d.innerHTML = `<img src="${portrait(c.species, 64, 54, false, c.paint, c)}" width="30" height="25" alt=""><span>${nameOf(c)}</span>`;
      who.appendChild(d);
    });
    // owner 2026-12-05: "Find one" opens your team with the box filtered by this ability (P on a desktop: the mouse is locked); F still swaps
    const find = document.createElement('button');
    find.className = 'need-find'; find.dataset.ability = n.needs; find.title = 'Find one';
    find.innerHTML = `🔍<span class="desktop-only"> P</span>`;
    find.addEventListener('pointerdown', e => e.stopPropagation()); // a tap here is not a look-drag
    find.addEventListener('click', e => { e.stopPropagation(); this.game.findInBox?.(n.needs); });
    this.card.appendChild(find);
  }
  info() { const n = this.cur; return { needAt: n?.place.id ?? null, needs: n?.needs ?? null, needHas: !!n?.has, needWho: n?.who ?? [], needShown: !!n?.shown, needTries: n ? this.game.being?.hints?.tries(n.place.id) ?? 0 : 0, needCard: !!this.card && !this.card.classList.contains('hidden'), needFolded: !!this.card?.classList.contains('folded') }; }
  dispose() { this.card?.remove(); this.card = null; super.dispose(); }
}
// Overnight 2026-12-05 (A1): the Practice Book's station signs (practicebook.js signSpots: one beside every place in the book): a log
// post with a paper board showing the ability's badge and name on both faces. One atlas (a tile per ability) and two merged meshes
// (posts, boards): 2 draw calls for every sign; far away they are not drawn (the book is one place, so all or none).
const SIGN = { tile: 128, cols: 5, w: 1.3, h: 1.3, post: 1.6 };
class BookSigns extends Piece {
  constructor(scene) {
    super(scene);
    const w = this.s.world;
    this.spots = w.book && w.needPlaces ? signSpots(w, b => b === B.AIR) : [];
    if (!this.spots.length) return;
    // owner 2026-12-06: a named place's sign carries its name (PLACE_NAMES), a natural spot's its ability's
    const key = q => (PLACE_NAMES[q.id] ? `p:${q.id}` : q.needs), ids = [...new Set(this.spots.map(key))], T = SIGN.tile, cols = SIGN.cols, rows = Math.ceil(ids.length / cols);
    const tileOf = q => ids.indexOf(key(q)), needOf = Object.fromEntries(this.spots.map(q => [key(q), q.needs]));
    // the atlas: drawn in the browser only (Node has no canvas: the meshes are still built, untextured)
    let map = null;
    if (typeof document !== 'undefined') {
      const cv = document.createElement('canvas'); cv.width = T * cols; cv.height = T * rows;
      const g = cv.getContext('2d');
      map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace;
      ids.forEach((k, i) => {
        const x = (i % cols) * T, y = Math.floor(i / cols) * T, id = needOf[k], name = k.startsWith('p:') ? PLACE_NAMES[k.slice(2)] : (ABILITIES[id]?.name ?? id);
        g.fillStyle = '#fbf6e8'; g.fillRect(x, y, T, T);
        g.strokeStyle = '#2a2018'; g.lineWidth = 6; g.strokeRect(x + 3, y + 3, T - 6, T - 6);
        g.fillStyle = '#2a2018'; g.textAlign = 'center'; g.textBaseline = 'middle';
        let px = 20; do g.font = `bold ${px}px sans-serif`; while (g.measureText(name).width > T - 16 && --px > 11);
        g.fillText(name, x + T / 2, y + T - 19);
        const img = new Image();
        img.onload = () => { g.drawImage(img, x + (T - 84) / 2, y + 10, 84, 84); map.needsUpdate = true; };
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(abilitySvg(id, 84).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
      });
      map.needsUpdate = true;
    }
    // the boards: two quads a sign (front and back, each reading the right way round), merged
    const pos = [], uv = [], idx = [];
    const quad = (q, side, t) => {
      const c = Math.cos(q.yaw), sn = Math.sin(q.yaw), hw = SIGN.w / 2, y0 = q.y + SIGN.post - 0.2, y1 = y0 + SIGN.h, off = 0.12 * side;
      const u0 = (t % cols) / cols, u1 = u0 + 1 / cols, v1 = 1 - Math.floor(t / cols) / rows, v0 = v1 - 1 / rows;
      const at = (a, y) => [q.x + c * a * side + sn * off, y, q.z - sn * a * side + c * off];
      const n = pos.length / 3;
      pos.push(...at(-hw, y0), ...at(hw, y0), ...at(hw, y1), ...at(-hw, y1));
      uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
      idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
    };
    for (const q of this.spots) { quad(q, 1, tileOf(q)); quad(q, -1, tileOf(q)); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    this.boards = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, color: map ? 0xffffff : 0xfbf6e8, side: THREE.DoubleSide }));
    this.boards.userData.keepColour = true;
    // the posts (one log each, behind the board) and the board's wooden back
    const post = new THREE.BoxGeometry(0.22, 1, 0.22), board = new THREE.Vector3((SIGN.w + 0.16) / 0.22, SIGN.h + 0.16, 1); // (the back: the same log box stretched)
    this.posts = new THREE.InstancedMesh(post, new THREE.MeshLambertMaterial({ color: 0x8a5a32 }), this.spots.length * 2);
    const m = new THREE.Matrix4(), qt = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(1, SIGN.post + SIGN.h - 0.2, 1);
    this.spots.forEach((q, i) => {
      e.set(0, q.yaw, 0); qt.setFromEuler(e);
      this.posts.setMatrixAt(i * 2, m.compose(new THREE.Vector3(q.x, q.y + sc.y / 2, q.z), qt, sc));
      this.posts.setMatrixAt(i * 2 + 1, m.compose(new THREE.Vector3(q.x, q.y + SIGN.post - 0.2 + SIGN.h / 2, q.z), qt, board));
    });
    this.group.add(this.boards, this.posts);
    const b = w.book; this.mid = [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2]; this.reach = Math.hypot(b.x1 - b.x0, b.z1 - b.z0) / 2 + FAR;
  }
  update(dt, p) { if (this.spots.length && p) this.group.visible = Math.hypot(p.pos.x - this.mid[0], p.pos.z - this.mid[1]) < this.reach; }
  info() { return { bookSigns: this.spots.length, bookSignsShown: !!this.spots.length && this.group.visible, signs: this.spots.map(q => ({ id: q.id, needs: q.needs, x: q.x, z: q.z })) }; }
  dispose() { this.boards?.material?.map?.dispose(); super.dispose(); }
}
// Owner 2026-11-14 (a fixed sky ceiling): the cloud layer where wings stop (FLY_CEILING), drawn as flat cotton puffs over all of
// Wobbleland, so a child sees why a flier goes no higher; the crags and the Drip Tower poke up through it. One instanced mesh.
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
class CloudLayer extends Piece {
  constructor(scene) {
    super(scene);
    if (!this.s.world.flyCeiling) return;
    this.puffs = []; this.hidden = new Set();
    const n = Math.round(110 * PAGE.W * PAGE.D / (224 * 224)), per = 4, geo = new THREE.SphereGeometry(1, 12, 8), mat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xe8eef6, emissiveIntensity: 0.55 });
    const mesh = new THREE.InstancedMesh(geo, mat, n * per), d = new THREE.Object3D(), y = this.s.world.flyCeiling + 2.6; // (puffy cotton just over where wings stop)
    for (let i = 0; i < n; i++) {
      const h = (a, b) => ((Math.sin(i * a + b) * 43758.5453) % 1 + 1) % 1;
      const cx = h(12.9, 1) * PAGE.W, cz = h(78.2, 3) * PAGE.D, big = 2.2 + h(5.7, 2) * 2.4;
      for (let k = 0; k < per; k++) {
        const g = (a) => ((Math.sin(i * 31.7 + k * a) * 9187.13) % 1 + 1) % 1;
        d.position.set(cx + (g(1.3) - 0.5) * big * 2.4, y + g(2.9) * 0.8, cz + (g(4.1) - 0.5) * big * 1.6);
        const r = big * (0.6 + g(5.3) * 0.5);
        d.scale.set(r * 1.3, r * 0.55, r); d.updateMatrix(); mesh.setMatrixAt(i * per + k, d.matrix);
        this.puffs.push({ x: d.position.x, y: d.position.y, z: d.position.z, r: r * 1.3, m: d.matrix.clone() });
      }
    }
    mesh.renderOrder = 2; this.group.add(mesh); this.mesh = mesh;
  }
  // a puff the camera is in or close to is not drawn (the camera behind a flier at the clouds would sit inside one: a grey screen)
  update() {
    const cam = this.game.camera?.position;
    if (!this.mesh || !cam) return;
    let changed = false;
    this.puffs.forEach((q, i) => {
      const near = Math.abs(cam.y - q.y) < q.r + 4 && Math.hypot(cam.x - q.x, cam.z - q.z) < q.r + 6;
      if (near === this.hidden.has(i)) return;
      changed = true;
      if (near) { this.hidden.add(i); this.mesh.setMatrixAt(i, ZERO); } else { this.hidden.delete(i); this.mesh.setMatrixAt(i, q.m); }
    });
    if (changed) this.mesh.instanceMatrix.needsUpdate = true;
  }
  info() { return { cloudLayer: this.mesh ? this.mesh.count : 0, cloudsHidden: this.hidden?.size ?? 0 }; }
}

// Owner 2026-12-06 ("I want these missions to lead to each other ... like an adventure"): adventure.js' trail. When a step is done the
// friend you just freed tells you where the next one is (a toast 2.5 s after its own thanks) and the guide arrow goes there by itself
// ("Where to go" shows it on top as 🗺️ Adventure). Coming back into Wobbleland with no place chosen, the arrow follows it again.
class Adventure extends Piece {
  constructor(scene) { super(scene); this.step = undefined; this.wait = -1; this.chose = false; this.toldFirst = false; }
  lead(tell) {
    const g = this.game, s = adventureStep(g.beaten || []);
    if (!s) { if (tell) g.ui?.toast?.('🎉 ' + ADVENTURE_DONE); return; }
    if (tell) g.ui?.toast?.('🗺️ ' + s.tip);
    if (this.quiet) { this.quiet = false; return; }
    const r = g.nav?.rows?.().find(x => x.dest.id === 'adventure'); // (through game.nav: no import of destinations.js here)
    if (r && !r.reason) { g.nav.choose(r.dest); g.updateGuide?.(); }
  }
  update(dt) {
    const g = this.game; if (!g?.beaten) return;
    const s = adventureStep(g.beaten), id = s?.id ?? 'done';
    if (this.step === undefined) { // the first frame here: lead on (and tell a newcomer what the adventure is, once a session)
      this.step = id;
      const first = id === ADVENTURE[0].id && !g.toldOnce?.has('adventure');
      if (first) g.toldOnce?.add('adventure');
      if (!g.nav?.choice && (first || adventureCount(g.beaten) > 0)) { this.wait = first ? 4 : 0.5; this.tell = first; this.quiet = first; } // (a newcomer is only told: the arrow keeps to the meadow's patches until a first friend is freed)
      return;
    }
    if (id !== this.step) { this.step = id; this.wait = 2.5; this.tell = true; } // a step done (its own thanks toast first)
    if (this.wait >= 0 && (this.wait -= dt) < 0) this.lead(this.tell);
  }
  info() { return { adventure: this.step, adventureCount: adventureCount(this.game?.beaten || []) }; }
}
// Owner 2026-12-07 (plans/chapter3-main.md section 8): the square page's lands that are not a journey yet, and the Ink Marsh's door.
//   * the ink rapids (inkmarsh.js RAPIDS): a dark sheet of ink over the tunnel's water and foam streaks racing out of it at the current's
//     speed, so you see why you are swept back (one mesh + one instanced mesh)
//   * the Big Knot's tangle hanging over its hills (six closed scribble loops as one mesh, turning slowly; seen from far away)
//   * walking up to Toytown's shut gate or the Big Knot's cliffs says what they are, once in a while
const STREAKS = 40;
class PageLands extends Piece {
  constructor(scene) {
    super(scene);
    this.clock = 0; this.told = {};
    const R = RAPIDS, w = R.x1 + 1 - R.x0, d = R.z1 + 1 - R.z0;
    this.ink = new THREE.Mesh(new THREE.PlaneGeometry(w, d + 1.2).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x2a1a3c, transparent: true, opacity: 0.86, depthWrite: false }));
    this.ink.position.set(R.x0 + w / 2, R.w + 0.93, R.z0 + d / 2 - 0.6); this.ink.renderOrder = 2; this.group.add(this.ink);
    this.foam = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.05, 1.4), new THREE.MeshBasicMaterial({ color: 0xd8c8ff }), STREAKS);
    this.foam.frustumCulled = false; this.group.add(this.foam);
    const T = KNOT_TANGLE, parts = [], rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
    for (let c = 0; c < 6; c++) {
      const pts = [];
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + c, r = T.r * (0.45 + 0.55 * rnd(c * 31 + i, 1)); pts.push(new THREE.Vector3(Math.cos(a) * r, (rnd(c * 17 + i, 2) - 0.5) * T.r * 1.3, Math.sin(a * (1 + (c % 3))) * r)); }
      parts.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.55, 5, true), [0, 0, 0], c % 2 ? 0x2a2140 : 0x3c3458, [1, 1, 1], [rnd(c, 3) * 3, rnd(c, 4) * 3, 0]]);
    }
    this.tangle = new THREE.Mesh(mergedParts(parts), new THREE.MeshLambertMaterial({ vertexColors: true }));
    this.tangle.position.set(T.x, T.y, T.z); this.group.add(this.tangle);
  }
  update(dt, p) {
    this.clock += dt;
    const R = RAPIDS, d = this.dummy ??= new THREE.Object3D(), len = R.z1 + 2 - R.z0;
    for (let i = 0; i < STREAKS; i++) {
      const lane = (i * 0.618) % 1, s = ((this.clock * R.speed + i * 7.3) % len + len) % len;
      d.position.set(R.x0 + 0.4 + lane * (R.x1 + 0.2 - R.x0), R.w + 0.97, R.z1 + 1 - s); d.updateMatrix(); this.foam.setMatrixAt(i, d.matrix);
    }
    this.foam.instanceMatrix.needsUpdate = true;
    this.tangle.rotation.y = this.clock * 0.05; this.tangle.rotation.x = Math.sin(this.clock * 0.13) * 0.12;
    this.tangle.visible = !(this.game.beaten || []).includes('pw:wobble:patch37'); // (2026-12-12: the Big Knot's own knot undone: its tangle is gone)
    if (!p) return;
    const x = p.pos.x, z = p.pos.z, T = TOYTOWN, G = T.gate, now = performance.now();
    const say = (k, text) => { if (!(now < (this.told[k] ?? 0))) { this.told[k] = now + 60000; this.game.ui?.toast?.(text); } };
    if (!this.world?.trials?.knot?.open && BIG_KNOT.some(b => x > b.x0 - 6 && x < b.x1 + 7 && z > b.z0 - 6 && z < b.z1 + 7 && !(x >= b.x0 && x <= b.x1 + 1 && z >= b.z0 && z <= b.z1 + 1))) say('knot', SOON.knot);
  }
  info() { return { rapidsFoam: STREAKS, tangle: !!this.tangle, toldClosed: Object.keys(this.told) }; }
}
const PIECES = [Puffs, PaintPots, Bugs, Springs, RiverMarks, HillStrings, Skids, NightEyes, Fireflies, WayPlaces, BurrowLook, ...HILLS_PIECES, ...DOWNS_PIECES, ...TOY_PIECES, ...WINDY_PIECES, ...KNOT_PIECES, KnotFriends, Earthworks, FireIce, SlipPieces, ZapSprint, GrowHeal, GiantLook, MarshLook, LiftRewind, Charm, SneakSense, NeedPlaces, CloudLayer, CampFriends, Workshop, BookSigns, Adventure, PageLands, ...SELF_PIECES]; // (LiftRewind and Charm before SneakSense: a Mind creature's Lift! / Drop! at a stone beats Echo!, which works anywhere; BurrowLook before Earthworks: a press at the Burrow Run's earth is about its way, not the grass round it; GiantLook and MarshLook (owner 2026-12-05, Heal's two places) before Charm / SneakSense: their E without Heal says why first)

export class WobbleLive {
  constructor(game, part) {
    this.game = game; this.part = part; this.world = game.world; this.scene = game.scene;
    this.group = new THREE.Group(); this.group.name = 'wobble-live';
    this.scene?.add(this.group);
    this.sig = null;
    this.pieces = PIECES.map(P => new P(this));
    [this.puffs, this.pots, this.bugs] = this.pieces;
    this.sync();
  }
  get field() { return this.bugs.field; } // (tests)
  puff(q, big) { this.puffs.add(q, big); }
  playing() { const g = this.game; return !g.inBattle && !g.scribble?.fighting && g.world === this.world && (g.playing?.() ?? true); }
  // the cleared patches' keys: a win adds a pot and takes its bugs away, a reload draws them all
  sync() {
    const sig = (this.game.beaten || []).filter(k => k.startsWith('pw:wobble:patch')).sort().join();
    if (sig === this.sig) return;
    const fresh = this.sig !== null;
    this.sig = sig;
    for (const x of this.pieces) x.keysChanged?.(fresh);
  }
  update(dt) {
    this.sync();
    const p = this.game.player;
    for (const x of this.pieces) x.update?.(dt, p);
  }
  // the live-part hooks: the big button's word and what it does. Owner 2026-12-05: ONE aim rule (aimrule.js): every piece offers what it
  // would do ({ word, t, off, anywhere }); a thing in front of you beats an anywhere action (Lift! at the stone beats Echo!), and among
  // things the one closest to your look wins (exact hits keep the pieces' order, as before)
  // the guide arrow: a piece that knows where you should go right now (owner 2026-12-05: Mossback's glowing thorn) beats the land's own
  aim(p) { for (const x of this.pieces) { const a = x.aim?.(p); if (a) return a; } return null; }
  offers(p) { return this.pieces.map(x => { const o = x.offer ? x.offer(p) : (w => (w ? { word: w, t: 0, off: 0 } : null))(x.near?.(p)); return o && { ...o, piece: x }; }); }
  chosen(p) { const pot = this.pots.near(p); if (pot) return { word: pot, t: 0, off: 0, piece: this.pots }; return pickOffer(this.offers(p)); } // (owner 2026-12-06: standing in a paint pot = a hop, even by the marsh's ice)
  near(p) {
    if (!this.playing() || p !== this.game.player) return null;
    return this.chosen(p)?.word ?? null;
  }
  use(p) {
    if (!this.playing()) return false;
    if (p === this.game.player) this.game.being?.tried?.(); // (owner 2026-12-05: a press at a place counts as a try at it)
    const c = this.chosen(p);
    if (c && c.piece.use(p)) return true;
    return this.pieces.some(x => x !== c?.piece && !(c && !c.anywhere && x.offer && x.offer(p)?.anywhere) && x.near?.(p) && x.use(p)); // (an anywhere action never fires in place of a thing)
  }
  holds(p) { return this.playing() && p === this.game.player && this.pieces.some(x => x.near?.(p) && x.holds?.(p)); }
  release(p) { return this.pieces.some(x => x.release?.(p)); }
  hit(block) { if (this.playing()) this.game.being?.tried?.(); return this.playing() && this.pieces.some(x => x.hit?.(block)); } // (step D: a tap on a thing you cannot act on says why)
  pressWhy(p) { return this.playing() && p === this.game.player && this.pieces.some(x => x.pressWhy?.(p)); } // (a press at nothing: the Hurt Giant / the Ink Marsh say why)
  // (step D: a tap on a thing that is no block, or further than a block: a sunflower, a Root Shield stone). Owner 2026-12-05: the same aim
  // rule as a press: the piece whose thing is closest to the tap's ray goes first (its own tap acts, or says why)
  tap(origin, dir) {
    if (!this.playing()) return false;
    this.game.being?.tried?.();
    const ranked = this.pieces.filter(x => x.tap).map((x, i) => ({ x, i, o: x.tapOffer?.(origin, dir) ?? null }));
    ranked.sort((a, b) => (!a.o - !b.o) || (a.o && b.o ? angleOf(a.o) - angleOf(b.o) : 0) || a.i - b.i);
    return ranked.some(r => r.x.tap(origin, dir));
  }
  tapsOnDown() { return this.playing() && this.pieces.some(x => x.tapsOnDown?.()); }
  info() { return Object.assign({}, ...this.pieces.map(x => x.info?.() ?? {})); }
  dispose() {
    for (const x of this.pieces) x.dispose();
    this.scene?.remove(this.group);
  }
}
