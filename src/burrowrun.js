// Owner 2026-12-05 (plans/chapter3-abilities-build.md section 9, "Grow taken out, the Burrow Run"; ?preview only, Wobbleland): DIG's
// deeper place, in Root Run's place (the owner: "I liked the game itself" but "we're absolutely not growing when we play the root run";
// "root run can become a dig game"). Pure, Node-runnable (wayland.js builds it into the land, its Trials steps BurrowRun;
// tests/waysbots.mjs plays it with the real Player). Nothing is saved but the chest (the game's own, +3 Capture Cubes).
//
//   Dig's ONE rule, unchanged: look at soft earth and press the big button ("Dig!"; only a digger) and it crumbles away. Here a stone hill
//   (Bumpy Hills' west, the terraced hill that was Root Run) has a way of soft brown earth through it, one block wide and two tall: you
//   DIG YOUR WAY IN, one block after the next (each takes DIG.crumble s to crumble), and **the earth falls back in behind you**: a dug
//   block fills up again BURROW.fill s after it opened (first it trickles: crumbs fall from its roof, then a curtain of earth comes down),
//   so you cannot dawdle or go back. Caught by falling earth = a soft puff back out to the start (never harm).
//   Where the way forks two or three faces of soft earth show round you and only one leads on. The clue is VISIBLE, never a map: **a
//   pink worm wriggles out of the earth that leads on** (worms live where the earth goes on); every dead end has **a grey scribble curling
//   out of it** (the Scribble's mark: the same "thing poking out", so you must really look). Dig a scribble and the Scribble caves the
//   tunnel in (BURROW.spoil s, a soft puff back out). The worm is on every face you can dig on the way (also at a plain turn), so the rule
//   is one line: dig where the worm is.
//   Skill: turning quickly in a narrow tunnel to find the worm (forks of 3, 2, 3, 3, 3 ways; straight on is a dead end at the first, third
//   and fourth fork, the way toward the chest at the first and the third), with the earth closing behind you (about 1.6 s to choose at a
//   fork). Digging straight on, toward the chest, at random, digging once and walking on, waiting 2 s at a fork, standing still: never.
//   The end: the chest room (a stone room in the hill with a glass skylight: you see the chest from the hill's top) and its plank back
//   door that opens only from inside.
//   **The ending (overnight 2026-12-05/06, task B1; plans/chapter3-main.md section 6 "Ends with a meaning"):** the chest room is a mole
//   family's den. The Scribble scribbled their tunnels shut and greyed them: a Magmole and her two little ones huddle there, grey and
//   scared, seen through the skylight from the hill's top. Digging your way to them (the whole run: the worm's clue, the earth falling in
//   behind you) and stepping into their den frees them ('freed'): their colours come back, and they dig the way through the hill open FOR
//   GOOD (setFreed: the way on stays open, the scribbled dead ends are plain stone, the back door stays open both ways: a shortcut through
//   the hill; the need place goes). Saved at once by the game: the key FAMILY_KEY (campfriends.js `moles`: the family waits at Inkpot
//   Camp). The chest stays as a small extra. Step E: the earth falling in and the scribble's cave-in run on the place's own clock
//   (wayshelp.js 'burrowrun': Easy / Hard, kind help; Normal with no misses = bit for bit as before); a puff back = a miss, the den = won.
import { B } from './blocks.js';
import { aimAt, thingAt } from './things.js';
import { placed } from './practicebook.js';
import { WaysHelp } from './wayshelp.js'; // (B1: step E)
import { addCampFriend } from './campfriends.js'; // (B1: the mole family waits at the Camp once freed) // (overnight 2026-12-05: in the Practice Book; the layout below is relative to the hill's corner)

// x0..x1, z0..z1: the hill (its way on a lattice of nodes 2 apart from (lx, lz), node (i, j) at x lx + 2i, z lz + 2j; the cells are one wide
// and two tall at the floor, ground + 1); crumble: how long a dig takes; fill: a dug block fills in again this long after it opened (it
// trickles in the last `warn` s); spoil: a scribble's cave-in; the chest room x 65..71, z 45..47 (2 tall, a glass skylight over its middle),
// its back door (north wall), where you start (and are puffed back to); reach: how far the big button digs
export const BURROW = placed('burrowrun', [61, 44], {
  id: 'burrowrun', x0: 61, x1: 75, z0: 44, z1: 68, lx: 62, lz: 49, crumble: 0.3, fill: 2.6, warn: 0.9, spoil: 0.6, reach: 6,
  room: { x0: 65, x1: 71, z0: 45, z1: 47 }, chest: [68, 46], door: [68, 44], start: [68.5, 70.5],
  moles: [[66.1, 46.45, 1], [65.6, 45.45, 0.6], [67.25, 45.4, 0.6]], // (B1: the mole family in its den, [x, z, size]: the mother, two little ones)
}, { xs: ['lx'], zs: ['lz'], xz: ['chest', 'door', 'start', 'moles'] });
// B1, the ending: the saved key (in `beaten`) and the family at Inkpot Camp (campfriends.js). Magmole: the game's only mole ("Digs tunnels").
// It does not join your team: it is a Fire creature (Glow, Burn), so as your creature it could not even Dig (the owner's question).
export const FAMILY_KEY = 'pw:wobble:moles';
addCampFriend({ id: 'moles', key: FAMILY_KEY, species: 'magmole', name: 'The mole family', spot: [-10, 4],
  line: 'Our tunnels are open for you now!', thanks: 'Their tunnels through the hill stay open for you.' });
export const EARTH = B.DIRT; // (the way's soft earth; the hill round it is stone)
// The way on as lattice nodes (from the node behind the entrance, (3, 9), to the node in front of the chest room, (3, 0)) and the dead ends:
// one block of earth beside a fork node, toward `to` (a scribble curls out of it). Forks: (3, 8) three ways (straight on and right: dead),
// (1, 6) two, (1, 4) three (straight on: dead), (4, 4) three (straight on: dead), (4, 2) three. Root Run's layout, the owner liked it.
export const RIGHT = [[3, 9], [3, 8], [2, 8], [1, 8], [1, 7], [1, 6], [1, 5], [1, 4], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [4, 1], [4, 0], [3, 0]];
export const DEAD = [
  { at: [3, 8], to: [3, 7] }, { at: [3, 8], to: [4, 8] },
  { at: [1, 6], to: [2, 6] },
  { at: [1, 4], to: [1, 3] }, { at: [1, 4], to: [0, 4] },
  { at: [4, 4], to: [5, 4] }, { at: [4, 4], to: [4, 5] },
  { at: [4, 2], to: [3, 2] }, { at: [4, 2], to: [5, 2] },
];

const nodeX = i => BURROW.lx + 2 * i, nodeZ = j => BURROW.lz + 2 * j;
// The cells: [{ k, x, z, parent, kids: [], dead: bool, leaf: 'dead' | 'room' | null }], the entrance first. Pure.
export function burrowCells() {
  const cells = [], at = new Map(), key = (x, z) => x + ',' + z;
  const add = (x, z, parent, dead) => { const c = { k: cells.length, x, z, parent, kids: [], dead, leaf: null }; cells.push(c); at.set(key(x, z), c); if (parent != null) cells[parent].kids.push(c.k); return c.k; };
  const e = add(nodeX(3), nodeZ(9) + 1, null, false);            // the entrance: its earth is in the hill's south face
  let k = add(nodeX(3), nodeZ(9), e, false), [pi, pj] = RIGHT[0];
  for (const [i, j] of RIGHT.slice(1)) { k = add(nodeX(pi) + (i - pi), nodeZ(pj) + (j - pj), k, false); k = add(nodeX(i), nodeZ(j), k, false); [pi, pj] = [i, j]; }
  const gate = add(nodeX(3), nodeZ(0) - 1, k, false);            // the last block, in the chest room's wall
  cells[gate].leaf = 'room';
  for (const D of DEAD) { // (in DEAD's order: a fork's kids are the way on first, then its dead ends)
    const from = at.get(key(nodeX(D.at[0]), nodeZ(D.at[1])));
    const d = add(from.x + (D.to[0] - D.at[0]), from.z + (D.to[1] - D.at[1]), from.k, true);
    cells[d].leaf = 'dead';
  }
  return cells;
}
// Checks (tests and wobblecheck): no two cells side by side unless one opens out of the other, every cell inside the hill with stone round
// it, only the entrance at the hill's face, the chest room only beside the last block.
export function checkBurrow(cells = burrowCells()) {
  const out = [], R = BURROW, at = new Map(cells.map(c => [c.x + ',' + c.z, c]));
  const inRoom = (x, z) => x >= R.room.x0 && x <= R.room.x1 && z >= R.room.z0 && z <= R.room.z1;
  for (const c of cells) {
    for (const [x, z] of [[c.x + 1, c.z], [c.x - 1, c.z], [c.x, c.z + 1], [c.x, c.z - 1]]) {
      const o = at.get(x + ',' + z);
      if (o && o.parent !== c.k && c.parent !== o.k) out.push(`cells ${c.k} and ${o.k} touch`);
      if (inRoom(x, z) && c.leaf !== 'room') out.push(`cell ${c.k} touches the chest room`);
    }
    if (c.k > 0 && (c.x <= R.x0 || c.x >= R.x1 || c.z <= R.z0 || c.z >= R.z1)) out.push(`cell ${c.k} is at the hill's edge`);
  }
  if (cells[0].z !== R.z1) out.push('the entrance is not in the face');
  return out;
}
// how many forks are on the way and how many ways each (the chance of a random pick is their product)
export function forksOf(cells = burrowCells()) { return cells.filter(c => c.kids.length > 1).map(c => c.kids.length); }
// the way through (cell indices, from the entrance to the last block) and where to look at a cell: the middle of its face toward the cell
// it opens out of (the entrance: its south face), a hair inside it
export function burrowRoute(cells) { const out = []; for (let c = cells.find(q => q.leaf === 'room'); c; c = c.parent != null ? cells[c.parent] : null) out.unshift(c.k); return out; }
export function faceOf(cells, f, k) {
  const c = cells[k], p = c.parent != null ? cells[c.parent] : { x: c.x, z: c.z + 1 }, dx = c.x - p.x, dz = c.z - p.z;
  return { x: c.x + 0.5 - dx * 0.48, y: f + 0.9, z: c.z + 0.5 - dz * 0.48, dx, dz };
}

const at = (w, x, y, z) => w.index(x, y, z);
// The blocks (wayland.js waysLand, after the other places). Registers world.things (the way's earth), world.burrow; returns the place.
// (overnight 2026-12-05: the Practice Book packs places close; the levelling stops under the sky places that hang over its box, the
// Echo Bridge's islet among them)
const CLEAR_TOP = 28;
export function burrowLand(world, put, heightAt) {
  const R = BURROW, g = heightAt(R.start[0], R.start[1]), f = g + 1, cells = burrowCells();
  const things = world.things ??= new Map(), spots = world.colourSpots ??= [];
  const W = world.W;
  // the box levelled (nothing round it moves), then the hill: terraced stone with grass on top, 3 high at its edge to 6 in its middle
  const top = (x, z) => { const d = Math.min(x - R.x0, R.x1 - x, z - R.z0, R.z1 - z); return f + 2 + Math.min(3, d); };
  for (let x = R.x0; x <= R.x1; x++) for (let z = R.z0 - 2; z <= R.z1 + 3; z++) {
    const hill = z >= R.z0 && z <= R.z1, h = hill ? top(x, z) : g;
    for (let y = g - 2; y <= CLEAR_TOP; y++) put(x, y, z, y > h ? 0 : y === h ? B.GRASS : y >= f - 1 && hill ? B.STONE : y === g ? B.GRASS : B.DIRT);
    if (world.ground) world.ground[x + z * W] = h;
  }
  // the way: soft earth (two high), registered as this place's earth
  for (const c of cells) for (let y = f; y <= f + 1; y++) { put(c.x, y, c.z, EARTH); things.set(at(world, c.x, y, c.z), { kind: 'burrow', run: R.id, k: c.k }); }
  // the chest room (2 tall: its roof is 2 thick, so nobody digs into it from the top), a glass skylight in its roof (the hill's top dips to
  // it), its back door (planks; open from inside), the chest
  const Rm = R.room;
  for (let x = Rm.x0; x <= Rm.x1; x++) for (let z = Rm.z0; z <= Rm.z1; z++) {
    for (let y = f; y <= f + 1; y++) put(x, y, z, 0);
    if (Math.abs(x - R.chest[0]) <= 1) { put(x, f + 2, z, B.GLASS); for (let y = f + 3; y <= CLEAR_TOP; y++) put(x, y, z, 0); if (world.ground) world.ground[x + z * W] = f + 2; }
  }
  const doorCells = [[R.door[0], f, R.door[1]], [R.door[0], f + 1, R.door[1]]];
  for (const [x, y, z] of doorCells) put(x, y, z, B.PLANKS);
  put(R.chest[0], f, R.chest[1], B.CHEST);
  const need = { id: R.id, needs: 'dig', box: { x0: R.x0, x1: R.x1 + 1, y0: g - 1, y1: g + 8, z0: R.z0 - 1, z1: R.z1 + 3 } };
  world.burrow = { ...R, g, f, cells, doorCells, top, need, freed: false };
  spots.push([(R.x0 + R.x1 + 1) / 2, (R.z0 + R.z1 + 1) / 2, 12]);
  return [need];
}

// The rules, one step after the player moved. set(x, y, z, id): a live block (LiveCells in the game: never solid inside you).
// -> events [{ kind: 'digging' | 'dug' | 'scribbled' | 'caved' | 'filled' | 'caught' | 'puffed' | 'reach' | 'heavy' | 'door', ... }]
export class BurrowRun {
  constructor(world, set) {
    this.w = world; this.set = set; this.t = 0; this.events = []; this.log = []; this.counts = {};
    this.R = world.burrow ?? null;
    this.cells = this.R ? this.R.cells.map(c => ({ c, open: null })) : [];
    this.help = new WaysHelp(); // (B1 step E: the falling earth's and the cave-in's clock, wayshelp.js)
    this.reset();
  }
  // B1 step E: the place's own clock (= t on Normal with no misses); a cell's `open` and `spoilAt` are on it. clockAt(s): a moment s of the
  // run's time on it (exactly s while the clock is the run's time)
  get ct() { return this.help.clock(BURROW.id, this.t); }
  clockAt(s) { const c = this.ct; return c === this.t ? s : c - (this.t - s) * this.help.rate(BURROW.id); }
  // B1, the ending: the mole family free = the way through the hill open for good (the game sets it from the saved key, the run when you
  // step into the den). false = the Burrow Run as built ("Start this world over")
  get freed() { return !!this.R?.freed; }
  setFreed(v) {
    if (!this.R || !!v === this.freed) return;
    this.R.freed = !!v;
    const P = this.w.needPlaces, q = this.R.need, i = P && q ? P.indexOf(q) : -1;
    if (P && q) { if (v && i >= 0) P.splice(i, 1); else if (!v && i < 0) P.push(q); }
    this.reset();
  }
  // everything back as built (a new run on the same world: a reload of the live part, each bot try, a puff back)
  reset() {
    for (const C of this.cells) this.fillIn(C); // (all earth again, also a block a run before left open)
    this.digging = null; // { k, at }: a dig under way (the block crumbles away at `at`)
    this.spoilAt = null; this.reached = false; this.doorOpen = false;
    if (this.R) for (const [x, y, z] of this.R.doorCells) this.set(x, y, z, B.PLANKS);
    if (this.freed) { // (B1: the moles dug the way open for good: it never fills in, the scribbled dead ends are stone, the back door open)
      for (const C of this.cells) {
        if (C.c.dead) for (let y = this.R.f; y <= this.R.f + 1; y++) this.set(C.c.x, y, C.c.z, B.STONE);
        else this.dugOut(C);
      }
      this.reached = true; this.doorOpen = true;
      for (const [x, y, z] of this.R.doorCells) this.set(x, y, z, B.AIR);
    }
  }
  fillIn(C) { for (let y = this.R.f; y <= this.R.f + 1; y++) this.set(C.c.x, y, C.c.z, EARTH); C.open = null; }
  dugOut(C) { for (let y = this.R.f; y <= this.R.f + 1; y++) this.set(C.c.x, y, C.c.z, B.AIR); C.open = this.t; }
  // a cell's state now: 'shut', 'digging' (k: 0..1), 'open' (k: 0..1 of its time; `falling` in its last BURROW.warn s) or 'caving' (a
  // scribble's cave-in under way)
  stateOf(k, t = this.t) {
    const C = this.cells[k], c = this.clockAt(t); // (B1: the falling in on the place's clock; the dig on yours)
    if (this.digging?.k === k) return { st: 'digging', k: 1 - Math.max(0, this.digging.at - t) / BURROW.crumble };
    if (C.open == null) return { st: 'shut', k: 0 };
    if (this.freed) return { st: 'open', k: 0, falling: false };
    if (this.spoilAt != null) return { st: 'caving', k: 1 - Math.max(0, this.spoilAt - c) / BURROW.spoil };
    const s = c - C.open;
    return { st: 'open', k: Math.min(1, s / BURROW.fill), falling: s > BURROW.fill - BURROW.warn };
  }
  // can a digger dig cell k now? (it is earth, the cell it opens out of is open, or it is the entrance; no other dig under way)
  diggable(k) {
    const C = this.cells[k];
    if (!C || C.open != null || this.digging || this.spoilAt != null || this.freed) return false;
    const p = C.c.parent;
    return p == null || this.cells[p].open != null;
  }
  // the faces you can dig now and what is on each: the worm on the way on, a scribble on a dead end (the drawing reads it)
  faces() { return this.cells.filter(C => this.diggable(C.c.k)).map(C => ({ k: C.c.k, worm: !C.c.dead })); }
  // what the big button would act on now: this place's earth you can dig. -> { kind, word, k, cell, t, off } or null
  aimed(p, abilities) { return this.aimedRay(p.eyePos, p.forward, abilities); }
  aimedRay(eye, dir, abilities, reach = BURROW.reach) {
    if (!this.R || !(abilities || []).includes('dig')) return null;
    const hit = aimAt(this.w, eye, dir, reach), th = hit && thingAt(this.w, hit.x, hit.y, hit.z);
    if (th?.run !== BURROW.id || !this.diggable(th.k)) return null;
    return { kind: 'burrow', word: 'Dig!', k: th.k, cell: hit, t: hit.t, off: 0 };
  }
  use(p, abilities) { return this.act(this.aimed(p, abilities)); }
  useRay(eye, dir, abilities, reach) { return this.act(this.aimedRay(eye, dir, abilities, reach)); }
  act(a) {
    if (!a || !this.diggable(a.k)) return false;
    this.digging = { k: a.k, at: this.t + BURROW.crumble };
    const c = this.cells[a.k].c;
    this.events.push({ kind: 'digging', k: a.k, x: c.x + 0.5, y: this.R.f + 1, z: c.z + 0.5 });
    return true;
  }
  // a tap on a cell (touch) or a press at it (E): a digger digs it (when it can); anyone else is told why once
  tapped(cell, abilities) {
    const th = thingAt(this.w, cell.x, cell.y, cell.z);
    if (th?.run !== BURROW.id || this.freed) return false;
    if (!(abilities || []).includes('dig')) { this.events.push({ kind: 'heavy', what: 'burrow' }); return true; }
    this.act({ k: th.k });
    return true;
  }
  // is the player in cell C (any part of it)?
  inCell(p, C) { const f = this.R.f; return !!p.overlapsBlock?.(C.c.x, f, C.c.z) || !!p.overlapsBlock?.(C.c.x, f + 1, C.c.z); }
  inRoom(pos) { const Rm = BURROW.room; return pos.x >= Rm.x0 && pos.x < Rm.x1 + 1 && pos.z >= Rm.z0 && pos.z < Rm.z1 + 1 && pos.y < this.R.f + 2 && pos.y > this.R.f - 0.5; }
  // caught by the earth falling in (or a scribble's cave-in): a soft puff back out to the start, all earth again
  puff(p, ev, why) {
    p.pos.set(BURROW.start[0], this.R.g + 1, BURROW.start[1]); p.vel?.set?.(0, 0, 0); p.yaw = 0; p.climbing = false;
    this.lastCaught = why; ev.push({ kind: 'caught', why }, { kind: 'puffed' });
    this.help.miss(BURROW.id); // (B1 step E: a miss)
    this.reset();
  }
  step(p, dt) {
    this.t += dt;
    const ev = this.events; this.events = [];
    if (!this.R) return ev;
    const t = this.t, pos = p.pos, ct = this.ct; // (ct: the place's clock, B1 step E)
    // a dig: the block crumbles away; a dead end shows its scribble (the cave-in starts), the last block opens the chest room
    if (this.digging && t >= this.digging.at) {
      const C = this.cells[this.digging.k], c = C.c, when = this.digging.at;
      this.digging = null; this.dugOut(C); C.open = this.clockAt(when);
      ev.push({ kind: 'dug', k: c.k, x: c.x + 0.5, y: this.R.f + 1, z: c.z + 0.5 });
      if (c.leaf === 'dead') { this.spoilAt = C.open + BURROW.spoil; ev.push({ kind: 'scribbled', k: c.k, x: c.x + 0.5, y: this.R.f + 1, z: c.z + 0.5 }); }
      if (c.leaf === 'room') { this.reached = true; ev.push({ kind: 'reach' }); }
    }
    // a scribble's cave-in: the whole tunnel falls in (you are puffed back out if you are in it)
    if (this.spoilAt != null && ct >= this.spoilAt) {
      if (this.cells.some(C => C.open != null && this.inCell(p, C)) && !this.inRoom(pos)) { this.puff(p, ev, 'scribble'); return this.done(ev); }
      for (const C of this.cells) if (C.open != null) this.fillIn(C);
      this.spoilAt = null; ev.push({ kind: 'caved' });
    }
    // the earth falls back in: a dug block fills up again BURROW.fill after it opened
    for (const C of this.cells) {
      if (C.open == null || this.spoilAt != null || this.freed || ct < C.open + BURROW.fill) continue;
      if (this.inCell(p, C)) { if (this.inRoom(pos)) continue; this.puff(p, ev, 'fill'); return this.done(ev); } // (half in the chest room: safe, it fills once you are in)
      this.fillIn(C); ev.push({ kind: 'filled', k: C.c.k });
    }
    // B1, the ending: stepping into the den (the way dug to it) frees the mole family; the way through the hill stays open for good
    const inside = this.inRoom(pos);
    if (inside && this.reached && !this.freed) { this.help.won(BURROW.id); this.setFreed(true); ev.push({ kind: 'freed' }); }
    // the chest room's back door: open while you are inside the room (never shut on you; open both ways once the moles are free)
    if (this.freed) return this.done(ev);
    if (inside !== this.doorOpen) {
      const blocked = !inside && this.R.doorCells.some(([x, y, z]) => p.overlapsBlock?.(x, y, z));
      if (!blocked) { this.doorOpen = inside; for (const [x, y, z] of this.R.doorCells) this.set(x, y, z, inside ? B.AIR : B.PLANKS); ev.push({ kind: 'door', open: inside }); }
    }
    return this.done(ev);
  }
  done(ev) {
    for (const e of ev) this.counts[e.kind] = (this.counts[e.kind] ?? 0) + 1;
    this.log.push(...ev); if (this.log.length > 96) this.log.splice(0, this.log.length - 96);
    return ev;
  }
  info() {
    return { open: this.cells.filter(C => C.open != null).map(C => C.c.k), digging: this.digging?.k ?? null, faces: this.faces(), caving: this.spoilAt != null, reached: this.reached, door: this.doorOpen, freed: this.freed, help: this.help.info() };
  }
}
