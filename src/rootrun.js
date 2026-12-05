// Chapter 3 step D, owner 2026-12-02 (plans/chapter3-abilities-build.md section 9, "Root Run"; ?preview only, Wobbleland): GROW's
// second deeper place (the owner chose to test all three new Grow ideas; Root Shield is the first). Pure, Node-runnable (wayland.js
// builds it into the land, its Trials steps RootRun; tests/waysbots.mjs plays it with the real Player). Nothing is saved but the chest
// (the game's own, +3 Capture Cubes).
//
//   Grow's ONE rule, unchanged: stone with a green mossy SEAM (things.js kind `seam`) splits when a growing creature looks at it and presses
//   the big button ("Grow!"): roots creep into the seam and split it. Here the seam is long: it runs on through a stone hill (Bumpy Hills'
//   west, between the Sunflower Steps and Root Shield, on the old grassy bump there) and you WATCH THE ROOTS CREEP along it, splitting one
//   stone after the next and opening a tunnel ahead of you, ROOT.speed stones a second. The world heals: each split stone grows back shut
//   ROOT.heal s after it split (its roots go brown first), so you follow the roots closely.
//   Where the seam forks the roots stop: two or three seams go on from there and you must grow the one that leads on (aim at its stone,
//   "Grow!") before the stone under you grows back. A dead end's seam runs into a stone scribbled red: when the roots reach it the Scribble
//   spoils them, they go grey and the tunnel shuts (a soft puff back out to the start, never harm). The way that leads on reaches the chest
//   room (a stone room in the hill with a glass skylight; its back door opens only from inside).
//   Readable without words: the hill is the Wizard's drawing, so the seams are drawn THROUGH the stone (green lines you see in the hill from
//   outside and from inside the tunnel, like a child drawing what is inside), the red scribbles at the dead ends and the gold chest too. From
//   the hill's top (steps up on its west side) you see the whole map under your feet.
//   Skill: direction (read which seam at a fork leads on, quickly, in a narrow tunnel: the dead ends often point at the chest) and timing
//   (keep up with the roots; decide before the stone under you grows back). Growing once and walking on, always straight on, toward the
//   chest, a random seam, waiting too long, standing still: never.
import { B } from './blocks.js';
import { GROW } from './growheal.js';
import { aimAt, thingAt } from './things.js';

// x0..x1, z0..z1: the hill (stone; its seams on a lattice of nodes 2 apart from (lx, lz), node (i, j) at x lx + 2i, z lz + 2j); the cells
// are one wide and two tall at the floor (ground + 1). speed: stones a second the roots split; heal: a split stone grows back shut this long
// after it split (its roots wither in the last `wither` part); spoil: how long a spoiled root takes to shut the tunnel; the chest room
// x 65..71, z 45..47 (2 tall, a glass skylight over its middle), its back door (north wall), where you start (and are puffed back to).
export const ROOT = {
  id: 'rootrun', x0: 61, x1: 75, z0: 44, z1: 68, lx: 62, lz: 49, speed: 3.6, heal: 2.6, wither: 0.4, spoil: 0.6,
  room: { x0: 65, x1: 71, z0: 45, z1: 47 }, chest: [68, 46], door: [68, 44], start: [68.5, 70.5], stairs: { x: 60, z: [66, 65] },
  xray: 26, // (the seams drawn through the stone are seen from this close)
};
// The seams as lattice nodes: the way that leads on (from the node behind the entrance, (3, 9), to the node in front of the chest room,
// (3, 0)) and the dead ends (each from a fork node on that way; `end` = the side its red-scribbled stone is on). Forks: (3, 8) three ways
// (straight on and right: dead), (1, 6) two, (1, 4) three (straight on: dead), (4, 4) three (straight on: dead), (4, 2) three. Straight on is
// a dead end at forks 1, 3 and 4, the seam that points most at the chest at forks 1 and 3.
export const RIGHT = [[3, 9], [3, 8], [2, 8], [1, 8], [1, 7], [1, 6], [1, 5], [1, 4], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [4, 1], [4, 0], [3, 0]];
export const DEAD = [
  { at: [3, 8], nodes: [[3, 7]], end: [0, -1] },
  { at: [3, 8], nodes: [[4, 8], [5, 8]], end: [1, 0] },
  { at: [1, 6], nodes: [[2, 6]], end: [1, 0] },
  { at: [1, 4], nodes: [[1, 3], [1, 2]], end: [0, -1] },
  { at: [1, 4], nodes: [[0, 4], [0, 3]], end: [0, -1] },
  { at: [4, 4], nodes: [[5, 4], [6, 4]], end: [0, 1] },
  { at: [4, 4], nodes: [[4, 5], [4, 6]], end: [0, 1] },
  { at: [4, 2], nodes: [[3, 2]], end: [-1, 0] },
  { at: [4, 2], nodes: [[5, 2], [6, 2]], end: [0, -1] },
];
// The flat ground (none: the place levels its own box, so nothing round it moves; wayland.js areaFlat is not asked)

const nodeX = i => ROOT.lx + 2 * i, nodeZ = j => ROOT.lz + 2 * j;
// The cells: [{ k, x, z, parent, kids: [], dead: bool, leaf: 'dead' | 'room' | null, scribble: [x, z] | null }], the entrance first. Pure.
export function rootCells() {
  const cells = [], at = new Map(), key = (x, z) => x + ',' + z;
  const add = (x, z, parent, dead) => { const c = { k: cells.length, x, z, parent, kids: [], dead, leaf: null, scribble: null }; cells.push(c); at.set(key(x, z), c); if (parent != null) cells[parent].kids.push(c.k); return c.k; };
  const run = (from, nodes, dead) => { // a chain of nodes from cell `from` (its node), with the cell between each two
    let k = from, [pi, pj] = [(cells[from].x - ROOT.lx) / 2, (cells[from].z - ROOT.lz) / 2];
    for (const [i, j] of nodes) {
      k = add(nodeX(pi) + (i - pi), nodeZ(pj) + (j - pj), k, dead); // (the cell between)
      k = add(nodeX(i), nodeZ(j), k, dead);
      [pi, pj] = [i, j];
    }
    return k;
  };
  const e = add(nodeX(3), nodeZ(9) + 1, null, false);            // the entrance: its stone is in the hill's south face
  let k = add(nodeX(3), nodeZ(9), e, false);
  k = run(k, RIGHT.slice(1), false);
  const gate = add(nodeX(3), nodeZ(0) - 1, k, false);            // the last stone, in the chest room's wall
  cells[gate].leaf = 'room';
  for (const D of DEAD) {
    const from = at.get(key(nodeX(D.at[0]), nodeZ(D.at[1])));
    const last = run(from.k, D.nodes, true);
    cells[last].leaf = 'dead'; cells[last].scribble = [cells[last].x + D.end[0], cells[last].z + D.end[1]];
  }
  return cells;
}
// Checks (tests and wobblecheck): no two cells side by side unless one grew out of the other, every scribble only beside its own dead end,
// every cell inside the hill with stone round it, only the entrance at the hill's face, the chest room only beside the last stone.
export function checkRoots(cells = rootCells()) {
  const out = [], R = ROOT, at = new Map(cells.map(c => [c.x + ',' + c.z, c]));
  const near = (x, z) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dz]) => [x + dx, z + dz]);
  const inRoom = (x, z) => x >= R.room.x0 && x <= R.room.x1 && z >= R.room.z0 && z <= R.room.z1;
  for (const c of cells) {
    for (const [x, z] of near(c.x, c.z)) {
      const o = at.get(x + ',' + z);
      if (o && o.parent !== c.k && c.parent !== o.k) out.push(`cells ${c.k} and ${o.k} touch`);
      if (inRoom(x, z) && c.leaf !== 'room') out.push(`cell ${c.k} touches the chest room`);
    }
    if (c.k > 0 && (c.x <= R.x0 || c.x >= R.x1 || c.z <= R.z0 || c.z >= R.z1)) out.push(`cell ${c.k} is at the hill's edge`);
    if (c.scribble) for (const [x, z] of near(...c.scribble)) { const o = at.get(x + ',' + z); if (o && o !== c) out.push(`the scribble of ${c.k} touches ${o.k}`); }
    if (c.scribble && at.has(c.scribble.join(','))) out.push(`the scribble of ${c.k} is on a cell`);
  }
  const e = cells[0];
  if (e.z !== R.z1) out.push('the entrance is not in the face');
  return out;
}
// how many forks are on the way and how many ways each (the chance of a random pick is their product)
export function forksOf(cells = rootCells()) { return cells.filter(c => c.kids.length > 1).map(c => c.kids.length); }

const at = (w, x, y, z) => w.index(x, y, z);
// The blocks (wayland.js waysLand, after the other places). Registers world.things (the seam cells), world.rootrun; returns the place.
export function rootRunLand(world, put, heightAt) {
  const R = ROOT, g = heightAt(R.start[0], R.start[1]), f = g + 1, cells = rootCells();
  const things = world.things ??= new Map(), spots = world.colourSpots ??= [];
  const W = world.W;
  // the box levelled (the old grassy bump here becomes the hill), then the hill: terraced stone with grass on top, 3 high at its edge to 6
  const top = (x, z) => { const d = Math.min(x - R.x0, R.x1 - x, z - R.z0, R.z1 - z); return f + 2 + Math.min(3, d); };
  for (let x = R.x0; x <= R.x1; x++) for (let z = R.z0 - 2; z <= R.z1 + 3; z++) {
    const hill = z >= R.z0 && z <= R.z1, h = hill ? top(x, z) : g;
    for (let y = g - 2; y <= 40; y++) put(x, y, z, y > h ? 0 : y === h ? B.GRASS : y >= f - 1 && hill ? B.STONE : y === g ? B.GRASS : B.DIRT);
    if (world.ground) world.ground[x + z * W] = h;
  }
  for (const [x, z] of [[R.x0 - 1, R.stairs.z[0]], [R.x0 - 1, R.stairs.z[1]]]) { // (steps up its west side: a lookout over the seams)
    const h = g + (z === R.stairs.z[0] ? 1 : 2);
    for (let y = g + 1; y <= h; y++) put(x, y, z, B.STONE_BRICKS);
  }
  // the seams: closed cells are stone (two high), registered as seams of this place
  for (const c of cells) for (let y = f; y <= f + 1; y++) { put(c.x, y, c.z, B.STONE); things.set(at(world, c.x, y, c.z), { kind: 'seam', run: R.id, k: c.k }); }
  // the chest room (2 tall: its roof is 2 thick, so nobody digs into it from the top), a glass skylight in its roof (the hill's top dips to
  // it), its back door (planks; open from inside), the chest
  const Rm = R.room;
  for (let x = Rm.x0; x <= Rm.x1; x++) for (let z = Rm.z0; z <= Rm.z1; z++) {
    for (let y = f; y <= f + 1; y++) put(x, y, z, 0);
    if (Math.abs(x - R.chest[0]) <= 1) { put(x, f + 2, z, B.GLASS); for (let y = f + 3; y <= 40; y++) put(x, y, z, 0); if (world.ground) world.ground[x + z * W] = f + 2; }
  }
  const doorCells = [[R.door[0], f, R.door[1]], [R.door[0], f + 1, R.door[1]]];
  for (const [x, y, z] of doorCells) put(x, y, z, B.PLANKS);
  put(R.chest[0], f, R.chest[1], B.CHEST);
  world.rootrun = { ...R, g, f, cells, doorCells, top };
  spots.push([(R.x0 + R.x1 + 1) / 2, (R.z0 + R.z1 + 1) / 2, 12]);
  // (the box starts at the hill's west edge: x 60 is where the spec's `tries` helper stands as "far away")
  return [{ id: R.id, needs: 'grow', box: { x0: R.x0, x1: R.x1 + 1, y0: g - 1, y1: g + 8, z0: R.z0 - 1, z1: R.z1 + 3 } }];
}

// The rules, one step after the player moved. set(x, y, z, id): a live block (LiveCells in the game: never solid inside you).
// -> events [{ kind: 'rooting' | 'split' | 'fork' | 'scribbled' | 'spoiled' | 'heal' | 'caught' | 'puffed' | 'reach' | 'heavy' | 'door', ... }]
export class RootRun {
  constructor(world, set) {
    this.w = world; this.set = set; this.t = 0; this.events = []; this.log = []; this.counts = {};
    this.R = world.rootrun ?? null;
    this.cells = this.R ? this.R.cells.map(c => ({ c, open: null })) : [];
    this.reset();
  }
  // everything back as built (a new run on the same world: a reload of the live part, each bot try, a puff back)
  reset() {
    for (const C of this.cells) this.shut(C); // (every stone shut, also one a run before left open)
    this.tip = null; // the roots: { k, at } = rooting into cell k (it splits at `at`), or creeping on: the next cell splits at `at`
    this.idle = null; // where the roots wait at a fork (a cell index) or null
    this.spoilAt = null; this.reached = false; this.doorOpen = false;
    if (this.R) for (const [x, y, z] of this.R.doorCells) this.set(x, y, z, B.PLANKS);
  }
  shut(C) { for (let y = this.R.f; y <= this.R.f + 1; y++) this.set(C.c.x, y, C.c.z, B.STONE); C.open = null; }
  split(C) { for (let y = this.R.f; y <= this.R.f + 1; y++) this.set(C.c.x, y, C.c.z, B.AIR); C.open = this.t; }
  // a cell's state now: 'shut', 'rooting' (roots creeping into it), 'open' (k: 0..1 of its time; it withers in the last part) or 'grey'
  // (spoiled, shutting)
  stateOf(k, t = this.t) {
    const C = this.cells[k];
    if (this.tip?.k === k && (C.open == null || this.tip.at > t)) return { st: 'rooting', k: 1 - Math.max(0, this.tip.at - t) / this.tip.dur };
    if (C.open == null) return { st: 'shut', k: 0 };
    if (this.spoilAt != null) return { st: 'grey', k: 1 - Math.max(0, this.spoilAt - t) / ROOT.spoil };
    return { st: 'open', k: Math.min(1, (t - C.open) / ROOT.heal) };
  }
  // can a grower start roots in cell k now? (it is shut, the cell it grows out of is open, or it is the entrance; the roots are not busy)
  plantable(k) {
    const C = this.cells[k];
    if (!C || C.open != null || this.tip || this.spoilAt != null) return false;
    const p = C.c.parent;
    return p == null || this.cells[p].open != null;
  }
  // what the big button would act on now: a seam cell of this place you can start roots in. -> { kind, word, k, cell } or null
  aimed(p, abilities) { return this.aimedRay(p.eyePos, p.forward, abilities); }
  aimedRay(eye, dir, abilities, reach = GROW.reach) {
    if (!this.R || !(abilities || []).includes('grow')) return null;
    const hit = aimAt(this.w, eye, dir, reach), th = hit && thingAt(this.w, hit.x, hit.y, hit.z);
    if (th?.run !== ROOT.id || !this.plantable(th.k)) return null;
    return { kind: 'root', word: 'Grow!', k: th.k, cell: hit, t: hit.t, off: 0 };
  }
  use(p, abilities) { return this.act(this.aimed(p, abilities)); }
  useRay(eye, dir, abilities, reach) { return this.act(this.aimedRay(eye, dir, abilities, reach)); }
  act(a) {
    if (!a || !this.plantable(a.k)) return false;
    this.tip = { k: a.k, at: this.t + GROW.root, dur: GROW.root }; this.idle = null;
    const c = this.cells[a.k].c;
    this.events.push({ kind: 'rooting', what: 'root', k: a.k, x: c.x + 0.5, y: this.R.f + 1, z: c.z + 0.5 });
    return true;
  }
  // a tap on a cell (touch): a grower starts roots there (when it can); anyone else is told why once
  tapped(cell, abilities) {
    const th = thingAt(this.w, cell.x, cell.y, cell.z);
    if (th?.run !== ROOT.id) return false;
    if (!(abilities || []).includes('grow')) { this.events.push({ kind: 'heavy', what: 'seam' }); return true; }
    this.act({ k: th.k });
    return true;
  }
  // is the player in cell C (any part of it)?
  inCell(p, C) { const f = this.R.f; return !!p.overlapsBlock?.(C.c.x, f, C.c.z) || !!p.overlapsBlock?.(C.c.x, f + 1, C.c.z); }
  inRoom(pos) { const Rm = ROOT.room; return pos.x >= Rm.x0 && pos.x < Rm.x1 + 1 && pos.z >= Rm.z0 && pos.z < Rm.z1 + 1 && pos.y < this.R.f + 2 && pos.y > this.R.f - 0.5; }
  // caught by stone growing back (or a spoiled tunnel): a soft puff back out to the start, everything shut
  puff(p, ev, why) {
    p.pos.set(ROOT.start[0], this.R.g + 1, ROOT.start[1]); p.vel?.set?.(0, 0, 0); p.yaw = 0; p.climbing = false;
    this.lastCaught = why; ev.push({ kind: 'caught', why }, { kind: 'puffed' });
    this.reset();
  }
  step(p, dt) {
    this.t += dt;
    const ev = this.events; this.events = [];
    if (!this.R) return ev;
    const t = this.t, pos = p.pos;
    // the roots: split the stone they creep into; on to the next (one way on), stop at a fork, spoil at a scribble, reach the chest room
    while (this.tip && t >= this.tip.at && this.spoilAt == null) {
      const C = this.cells[this.tip.k], c = C.c, at = this.tip.at;
      this.split(C); C.open = at;
      ev.push({ kind: 'split', what: 'root', k: c.k, x: c.x + 0.5, y: this.R.f + 1, z: c.z + 0.5 });
      if (c.leaf === 'room') { this.tip = null; this.reached = true; ev.push({ kind: 'reach' }); break; }
      if (c.leaf === 'dead') { this.tip = null; this.spoilAt = at + ROOT.spoil; ev.push({ kind: 'scribbled', k: c.k, x: c.scribble[0] + 0.5, y: this.R.f + 1, z: c.scribble[1] + 0.5 }); break; }
      if (c.kids.length === 1) this.tip = { k: c.kids[0], at: at + 1 / ROOT.speed, dur: 1 / ROOT.speed }; // (one way on: creep on, through a stone still open too)
      else { this.tip = null; this.idle = c.k; ev.push({ kind: 'fork', k: c.k, ways: c.kids.length }); break; }
    }
    // spoiled: the tunnel shuts (you are puffed back out if you are in it)
    if (this.spoilAt != null && t >= this.spoilAt) {
      if (this.cells.some(C => C.open != null && this.inCell(p, C))) { this.puff(p, ev, 'scribble'); return this.done(ev); }
      for (const C of this.cells) if (C.open != null) this.shut(C);
      this.spoilAt = null; this.idle = null; ev.push({ kind: 'spoiled' });
    }
    // the world heals: a split stone grows back ROOT.heal after it split (the roots that waited at a fork die with their stone)
    for (const C of this.cells) {
      if (C.open == null || this.spoilAt != null || t < C.open + ROOT.heal) continue;
      if (this.inCell(p, C)) { if (this.inRoom(pos)) continue; this.puff(p, ev, 'heal'); return this.done(ev); } // (half in the chest room: safe, it shuts once you are in)
      this.shut(C); ev.push({ kind: 'heal', k: C.c.k });
      if (this.idle === C.c.k) this.idle = null;
    }
    // the chest room's back door: open while you are inside the room (never shut on you)
    const inside = this.inRoom(pos);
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
    return { open: this.cells.filter(C => C.open != null).map(C => C.c.k), tip: this.tip?.k ?? null, idle: this.idle, spoiling: this.spoilAt != null, reached: this.reached, door: this.doorOpen };
  }
}
