// Chapter 3 step D, the last ability of the night 2026-11-29/30 (plans/chapter3-abilities-build.md section 9, "Charm"; ?preview only,
// Wobbleland): CHARM. Pure, Node-runnable (wayland.js builds it into the land, its Trials steps CharmRun; tests/waysbots.mjs plays it with
// the real Player). Nothing is saved but the opened chests (the game's own, +3 Capture Cubes).
//
//   Charm (Pixie, Cozy, Food, Funfair, Surprise): ONE rule for every GRUMPY creature (a grumpy mole, hedgehog or goat standing in your way,
//     a little grey cloud of scribble over it now and then). It mostly looks away from you, nose in the air ("Hmph!"). Now and then it
//     turns its head and LOOKS AT YOU: then its eyes open and glow. Look at it and press the big button ("Charm!") while its eyes are on
//     you and a heart fills over it (one heart a look: a quick double tap counts once). Press while it looks away, or a second time in the
//     same look, and it is cross: its hearts fly away, a scribble cloud hangs over it, it sulks a moment before it looks again and it gets
//     grumpier (one more empty heart to fill, at most CHARM.grumpier more). All its
//     hearts full: it smiles and steps aside (out of the doorway, into its stall). The world heals: once you are far away it is grumpy
//     again and back where it stood. A creature without Charm gets "Hmph!" and it never softens.
//   Natural spots (each with a chest behind the grumpy one): a MOLE in its burrow's door (a mound of earth, Bumpy Hills' north), a
//     HEDGEHOG in its leaf hut's door (east of the Big Knot) and a GOAT in its stone shed's door (the hills' strip west of the test area).
//     They look at you every couple of seconds and hold the look a good while: two hearts each.
//   The deeper place: the GOAT LANE (a long narrow plank lane with a glass roof, north of the test area): three grumpy goats in a row, one
//     behind the other, each with its own stall beside it; the chest at the far end. The little goat looks at you plainly (three hearts).
//     The middle one fakes: half its turns stop halfway with its eyes shut and go back (three hearts). The big one fakes too, its looks are
//     short, and it sometimes looks again right after a look (a double take) (four hearts). Skill: timing (press the moment the eyes open,
//     never while the head is still turning) and reading (a half turn with shut eyes is not a look).
import { B } from './blocks.js';
import { rayBox } from './liftrewind.js';
import { aimBall, bestAim } from './aimrule.js'; // owner 2026-12-05: the one aim rule

import { placed } from './practicebook.js'; // (overnight 2026-12-05: the places are in the Practice Book; each keeps its layout round its own anchor)
import { addCampFriend } from './campfriends.js'; // B3 (overnight 2026-12-05/06): the Goat Lane's ending
import { WaysHelp } from './wayshelp.js';       // B3: step E (the goats' looks on the lane's own clock)
export const PROP = B.HOUSE_PROP;
// how many more hearts it can come to need (each cross press makes it grumpier: one more heart, up to this many more), reach of a charm (from your eye), how far a grumpy one sees you, how far round from where it faces (radians), the look that counts as
// "on you" (0..1 of its head's turn), the double-tap guard (s), how far away you must be for it to be grumpy again (huts, the lane's mouth)
export const CHARM = { grumpier: 2, reach: 8, see: 10, sector: 1.25, on: 0.9, guard: 0.25, heal: 16, healLane: 12, aside: 0.6 };
// How each grumpy one behaves: hearts it needs, how long it looks away (s, a range), how long a look holds, how often a turn is only a half
// turn with shut eyes (a fake), how often it looks again right after a look (a double take), how long its head takes to turn, the sulk
export const MOODS = {
  spot: { need: 2, away: [1.4, 2.6], hold: 1.1, fake: 0, dbl: 0, turn: 0.3, sulk: 1.6 },
  little: { need: 3, away: [1.2, 2.4], hold: 0.9, fake: 0, dbl: 0, turn: 0.25, sulk: 1.8 },
  middle: { need: 3, away: [1.0, 2.4], hold: 0.8, fake: 0.5, dbl: 0, turn: 0.25, sulk: 1.8 },
  big: { need: 4, away: [0.8, 2.4], hold: 0.7, fake: 0.55, dbl: 0.35, turn: 0.25, sulk: 1.8 },
  // B3 (the Goat Lane's ending): the little lamb behind the Scribble's gate is SHY, not grumpy: it only peeks while you keep still (`shy`:
  // you moved within that many seconds = it does not look, and a look you move in ends at once), its peeks are short and it fakes
  lamb: { need: 3, away: [1.0, 2.2], hold: 0.65, fake: 0.4, dbl: 0.25, turn: 0.25, sulk: 1.8, shy: 0.5 },
};
export const FAKE = { part: 0.55, hold: 0.4 }; // a fake turns at the same speed as a look, stops at `part` of the way, holds, turns back
export const QUICK = [0.35, 0.5];             // a double take's short look away (s)
// how tall each kind is (its box: what a charm aims at) and its head's height (the eyes); a goat's size by its mood
export const KINDS = { mole: { h: 1.55, head: 1.15, w: 0.5 }, hedgehog: { h: 1.35, head: 0.95, w: 0.5 }, goat: { h: 1.85, head: 1.55, w: 0.45 }, lamb: { h: 1.2, head: 0.92, w: 0.42 } };
export const GOAT_SIZE = { little: 0.82, middle: 1.0, big: 1.2, spot: 0.95 };

// The places. A hut: 5 x 5 (x, z = its north-west corner), walls 3 high, the door 1 x 2 in the middle of its south wall, the grumpy one in
// the door, the chest in the middle of the back. The lane: east-west, the mouth at x1 (east), the chest at x0 (west), the goats at gx.
// `k` / `k0`: each grumpy one's number for its own random looks (overnight 2026-12-05: the leaf hut and the goat shed went with the old
// Practice Pages; the burrow's mole and the lane's goats keep the numbers they had, so they look about exactly as before)
export const HUTS = [
  placed('burrow', [55, 14], { id: 'burrow', kind: 'mole', x: 55, z: 14, wall: B.DIRT, roof: B.GRASS, k: 0 }),          // a mound of earth
];
export const LANE = placed('goatlane', [78, 76], { id: 'goatlane', x0: 78, x1: 102, z: 76, k0: 3, goats: [{ x: 98, mood: 'little' }, { x: 91, mood: 'middle' }, { x: 84, mood: 'big' }], lamb: { x: 80 } }); // (B3: the lamb's cell; the Scribble's gate is the cell east of it)
// B3 (overnight 2026-12-05/06, plans/chapter3-main.md section 6 "Ends with a meaning"): the grumpy goats were guarding a little lamb (a
// Flufflamb, Funfair: Charm) stuck grey behind the Scribble's gate at the lane's far end. Charm it out (the same rule, a shy mood): its
// colours come back, the gate bursts, it waits for you at Inkpot Camp and helps the Wizard. Saved at once (campfriendslive.js rescueHere).
export const LAMB_KEY = 'pw:wobble:goatlane';
addCampFriend({ id: 'goatlane', key: LAMB_KEY, species: 'flufflamb', name: 'Flufflamb', spot: [-6, 9], line: 'Baa! The goats were only grumpy because they were scared too.', thanks: 'The little lamb waits for you at Inkpot Camp.' });
const rand = seed => { let a = seed | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const yawOf = (fx, fz) => Math.atan2(-fx, -fz); // (the game's rule: forward is (-sin yaw, -cos yaw))

// The blocks (wayland.js waysLand). Registers world.charm and world.colourSpots; returns the places.
export function charmLand(world, put, heightAt) {
  const spots = world.colourSpots ??= [], places = [];
  const C = world.charm = { grumps: [], groups: [] };
  const clear = (x0, x1, z0, z1, g, h = 7) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { put(x, g, z, B.GRASS); for (let y = g + 1; y <= g + h; y++) put(x, y, z, 0); } };
  // the huts: walls, a roof, the door, the chest; the grumpy one in the door (hidden solid cells under its model)
  for (const h of HUTS) {
    const g = heightAt(h.x + 2.5, h.z + 2.5);
    clear(h.x - 1, h.x + 5, h.z - 1, h.z + 9, g);
    for (let x = h.x; x < h.x + 5; x++) for (let z = h.z; z < h.z + 5; z++) {
      const wall = x === h.x || x === h.x + 4 || z === h.z || z === h.z + 4;
      for (let y = g + 1; y <= g + 3; y++) put(x, y, z, wall ? h.wall : 0);
      put(x, g + 4, z, h.roof);
      if (h.kind === 'mole' && !wall) put(x, g + 5, z, B.GRASS); // (a mound: a hump on top)
    }
    const dx = h.x + 2, dz = h.z + 4, cells = [[dx, g + 1, dz], [dx, g + 2, dz]];
    for (const [x, y, z] of cells) put(x, y, z, PROP);
    put(h.x + 2, g + 1, h.z + 1, B.CHEST);
    const G = { id: h.id, kind: 'hut', inside: { x0: h.x + 1, x1: h.x + 3, z0: h.z + 1, z1: h.z + 3 }, anchor: { x: dx + 0.5, z: dz + 0.5 }, heal: CHARM.heal, g, chest: [h.x + 2, g + 1, h.z + 1], door: { x: dx + 0.5, z: dz + 0.5 }, face: [0, 1] };
    const gr = { id: h.id, k: h.k ?? C.grumps.length, group: h.id, kind: h.kind, mood: 'spot', size: h.kind === 'goat' ? GOAT_SIZE.spot : 1,
      x: dx + 0.5, y: g + 1, z: dz + 0.5, yaw: yawOf(0, 1), cells, aside: { x: dx + 2.1, z: dz + 1.5, yaw: yawOf(-1, 0.4) } };
    C.grumps.push(gr); G.grumps = [gr]; C.groups.push(G);
    spots.push([h.x + 2.5, h.z + 4, 7]);
    places.push({ id: h.id, needs: 'charm', box: { x0: h.x - 1, x1: h.x + 5, y0: g - 1, y1: g + 6, z0: h.z - 1, z1: h.z + 9 } });
  }
  // the Goat Lane: a plank floor and walls, the lane one wide (z), a stall north of each goat, a window south of it, a glass roof, the
  // chest at the west end, the mouth open to the east
  { const L = LANE, g = heightAt((L.x0 + L.x1) / 2, L.z + 0.5);
    clear(L.x0 - 2, L.x1 + 5, L.z - 3, L.z + 2, g);
    for (let x = L.x0 - 1; x <= L.x1; x++) {
      for (let z = L.z - 2; z <= L.z + 1; z++) put(x, g, z, B.PLANKS);
      for (let y = g + 1; y <= g + 3; y++) {
        put(x, y, L.z - 2, B.PLANKS); put(x, y, L.z - 1, B.PLANKS); put(x, y, L.z + 1, B.PLANKS);
        put(x, y, L.z, x < L.x0 ? B.PLANKS : 0);
      }
      for (let z = L.z - 2; z <= L.z + 1; z++) put(x, g + 4, z, B.GLASS);
    }
    const G = { id: L.id, kind: 'lane', inside: { x0: L.x0 - 1, x1: L.x1, z0: L.z - 2, z1: L.z + 1 }, anchor: { x: L.x1 + 0.5, z: L.z + 0.5 }, heal: CHARM.healLane, g, chest: [L.x0, g + 1, L.z], grumps: [] };
    for (const q of L.goats) {
      for (let y = g + 1; y <= g + 3; y++) put(q.x, y, L.z - 1, 0); // (its stall)
      put(q.x, g + 2, L.z + 1, B.GLASS); // (its window)
      const cells = [[q.x, g + 1, L.z], [q.x, g + 2, L.z], [q.x, g + 3, L.z]];
      for (const [x, y, z] of cells) put(x, y, z, PROP);
      const gr = { id: `${L.id}-${q.mood}`, k: L.k0 != null ? L.k0 + L.goats.indexOf(q) : C.grumps.length, group: L.id, kind: 'goat', mood: q.mood, size: GOAT_SIZE[q.mood],
        x: q.x + 0.5, y: g + 1, z: L.z + 0.5, yaw: yawOf(1, 0), cells, aside: { x: q.x + 0.5, z: L.z - 0.5, yaw: yawOf(0, 1) } };
      C.grumps.push(gr); G.grumps.push(gr);
    }
    if (L.lamb) { // B3: the lamb at the far end, the Scribble's gate (hidden solid cells under a scribble tangle) right east of it
      const gx = L.lamb.x + 1, cells = [[gx, g + 1, L.z], [gx, g + 2, L.z], [gx, g + 3, L.z]];
      for (const [x, y, z] of cells) put(x, y, z, PROP);
      const gr = { id: `${L.id}-lamb`, k: (L.k0 ?? 0) + L.goats.length, group: L.id, kind: 'lamb', mood: 'lamb', size: 1, lamb: true, gate: gx,
        x: L.lamb.x + 0.5, y: g + 1, z: L.z + 0.5, yaw: yawOf(1, 0), cells, aside: { x: gx + 1.4, z: L.z + 0.5, yaw: yawOf(1, 0) } };
      C.grumps.push(gr); G.grumps.push(gr); G.lamb = gr;
    }
    put(L.x0, g + 1, L.z, B.CHEST);
    C.groups.push(G); C.lane = G;
    spots.push([(L.x0 + L.x1) / 2, L.z, 15], [L.x1 + 3, L.z, 6]);
    places.push({ id: L.id, needs: 'charm', box: { x0: L.x0 - 2, x1: L.x1 + 5, y0: g - 1, y1: g + 6, z0: L.z - 3, z1: L.z + 2 } });
  }
  return places;
}

// a grumpy one's box (what a charm aims at)
export function grumpBox(gr, pos = gr) {
  const K = KINDS[gr.kind], s = gr.size, w = K.w * Math.max(1, s);
  return { x0: pos.x - w, x1: pos.x + w, y0: gr.y, y1: gr.y + K.h * s, z0: pos.z - w, z1: pos.z + w };
}
export const headY = gr => gr.y + KINDS[gr.kind].head * gr.size;
// does anything you can't see through stand between a and b? (glass, water and the hidden props are see-through)
function blocked(world, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz);
  for (let s = 0.4; s < d - 0.4; s += 0.25) {
    const id = world.get(Math.floor(a.x + dx * s / d), Math.floor(a.y + dy * s / d), Math.floor(a.z + dz * s / d));
    if (id && id !== B.WATER && id !== B.GLASS && id !== PROP) return true;
  }
  return false;
}

// The rules, one step after the player moved. set(x, y, z, id): a live block (LiveCells in the game: never solid inside you).
// -> events [{ kind: 'heart' | 'grump' | 'won' | 'hmph' | 'healed' | 'look', id, ... }]
export class CharmRun {
  constructor(world, set) {
    this.w = world; this.set = set; this.t = 0; this.events = []; this.log = []; this.counts = {}; this.seed = 1;
    const C = world.charm;
    this.grumps = (C?.grumps ?? []).map(g => ({ g, m: MOODS[g.mood] }));
    this.groups = (C?.groups ?? []).map(G => ({ G, grumps: G.grumps.map(g => this.grumps.find(q => q.g === g)), t: 0 }));
    for (const H of this.groups) for (const Q of H.grumps) Q.H = H;
    // B3 step E (wayshelp.js): the Goat Lane's looks run on its own clock 'goatlane' (Easy / Hard, kind help: a cross press there is a miss,
    // the lamb freed is a win); the huts' clocks are always the run's (natural spots). On Normal with no misses H.t is this.t bit for bit.
    this.help = new WaysHelp(); this.freed = false; this.moved = -9; this.lastPos = null;
    this.reset();
  }
  // a new seed: every grumpy one's looks come in another order (each bot try; the game starts from the world's seed)
  tq(Q) { return Q.H ? Q.H.t : this.t; } // (a grumpy one's own clock: its group's)
  rate(H) { return H.G.kind === 'lane' || H.G.help ? this.help.rate(H.G.id) : 1; } // (2026-12-11: Toytown's gatekeeper too, `help`)
  // 2026-12-11 (Toytown, a step done for good): a group's grumpy ones stand aside for good (never grumpy again), or are grumpy again
  keepAside(id, on) {
    const H = this.groups.find(q => q.G.id === id);
    if (!H) return;
    H.kept = !!on;
    for (const Q of H.grumps) {
      if (on) { Q.state = 'aside'; Q.hearts = 0; Q.wonT = -1e9; for (const [x, y, z] of Q.g.cells) this.set(x, y, z, B.AIR); }
      else this.grumpy(Q);
    }
  }
  // B3: the lamb rescued (a saved key: a load, "Start this world over"): its gate stays open and it is gone; false = back as built
  setFreed(on) {
    this.freed = !!on;
    for (const Q of this.grumps) if (Q.g.lamb) {
      if (on) { Q.state = 'free'; Q.hearts = 0; for (const [x, y, z] of Q.g.cells) this.set(x, y, z, B.AIR); } else this.grumpy(Q);
    }
  }
  setSeed(s) { this.seed = s | 0; for (const Q of this.grumps) Q.rng = rand(this.seed * 7919 + Q.g.k * 104729 + (Q.visits ?? 0) * 31); }
  reset() { for (const Q of this.grumps) { Q.visits = 0; if ((Q.g.lamb && this.freed) || Q.H?.kept) continue; this.grumpy(Q); } this.setSeed(this.seed); }
  grumpy(Q) { // back as built: in its door / the lane, no hearts, not looking
    Q.hearts = 0; Q.extra = 0; Q.mustFake = false; Q.state = 'block'; Q.ph = { kind: 'idle', t0: this.tq(Q), t1: Infinity, side: 1 }; Q.charmed = false; Q.good = -9; Q.wonT = null; Q.seen = false; Q.look = 0;
    for (const [x, y, z] of Q.g.cells) this.set(x, y, z, PROP);
  }
  // where the grumpy one is now (it steps aside when won)
  posOf(Q) {
    if (Q.state !== 'aside') return { x: Q.g.x, z: Q.g.z, yaw: Q.g.yaw };
    const k = Math.min(1, (this.tq(Q) - Q.wonT) / CHARM.aside), a = Q.g.aside;
    return { x: Q.g.x + (a.x - Q.g.x) * k, z: Q.g.z + (a.z - Q.g.z) * k, yaw: k < 1 ? Q.g.yaw + wrap(a.yaw - Q.g.yaw) * k : a.yaw, hop: Math.sin(k * Math.PI) * 0.35 };
  }
  // can it see you? (in front within its sector and reach, nothing in the way)
  sees(Q, p) {
    const g = Q.g, dx = p.pos.x - g.x, dz = p.pos.z - g.z, d = Math.hypot(dx, dz);
    if (d > CHARM.see || Math.abs(p.pos.y - g.y) > 3 || d < 0.2) return false;
    const fwd = [-Math.sin(g.yaw), -Math.cos(g.yaw)];
    if (Math.acos(Math.max(-1, Math.min(1, (dx * fwd[0] + dz * fwd[1]) / d))) > CHARM.sector) return false;
    return !blocked(this.w, { x: g.x, y: headY(g), z: g.z }, { x: p.pos.x, y: p.pos.y + 1.2, z: p.pos.z });
  }
  // the next part of its looking about, after `prev`
  next(Q, prev) {
    const m = Q.m, r = Q.rng, t0 = prev.t1, side = -prev.side || 1;
    if (m.shy && prev.kind === 'away' && this.tq(Q) - this.moved < m.shy) return { kind: 'away', t0, t1: t0 + m.shy, side: prev.side }; // (B3: the shy lamb does not peek while you move)
    if (Q.mustFake && (prev.kind === 'away' || prev.kind === 'quick' || prev.kind === 'glance')) { Q.mustFake = false; return { kind: 'fake', t0: t0 + (prev.kind === 'glance' ? m.away[0] : 0), t1: t0 + (prev.kind === 'glance' ? m.away[0] : 0) + 2 * FAKE.part * m.turn + FAKE.hold, side: prev.side }; } // (a trickster tests you with a half turn before its last heart)
    if (prev.kind === 'glance' && r() < m.dbl) return { kind: 'quick', t0, t1: t0 + QUICK[0] + r() * (QUICK[1] - QUICK[0]), side: prev.side };
    if (prev.kind === 'away' || prev.kind === 'quick') {
      if (prev.kind === 'away' && r() < m.fake) return { kind: 'fake', t0, t1: t0 + 2 * FAKE.part * m.turn + FAKE.hold, side: prev.side };
      Q.charmed = false;
      return { kind: 'glance', t0, t1: t0 + 2 * m.turn + m.hold, side: prev.side };
    }
    return { kind: 'away', t0, t1: t0 + m.away[0] + r() * (m.away[1] - m.away[0]), side };
  }
  // how far its head is turned toward you (0 away .. 1 on you) at time t
  lookAt(Q, t = this.tq(Q)) {
    const ph = Q.ph, m = Q.m, u = t - ph.t0;
    if (ph.kind === 'glance') return u < m.turn ? u / m.turn : u < m.turn + m.hold ? 1 : Math.max(0, 1 - (u - m.turn - m.hold) / m.turn);
    if (ph.kind === 'fake') { const v = FAKE.part * m.turn; return u < v ? u / m.turn : u < v + FAKE.hold ? FAKE.part : Math.max(0, FAKE.part - (u - v - FAKE.hold) / m.turn); }
    return 0;
  }
  // how many hearts it needs now (one more for each cross press, up to CHARM.grumpier more)
  need(Q) { return Q.m.need + Q.extra; }
  // its eyes are on you (the moment a charm counts)
  onYou(Q) { return Q.state === 'block' && Q.seen && Q.ph.kind === 'glance' && this.lookAt(Q) >= CHARM.on; }
  // what the big button would do now. -> { word, target } or null
  aimed(p, abilities) { return this.aimedRay(p.eyePos, p.forward, abilities); }
  aimedRay(eye, dir, abilities, reach) {
    if (!(abilities || []).includes('charm')) return null;
    const Q = this.pick(eye, dir, reach);
    return Q && Q.state === 'block' ? { word: 'Charm!', target: Q, t: this.lastAim?.t ?? 0, off: this.lastAim?.off ?? 0 } : null;
  }
  // the grumpy one on the ray (the nearest), within reach
  pick(eye, dir, reach = CHARM.reach) {
    let best = null, bt = Infinity;
    for (const Q of this.grumps) {
      if (Q.state === 'free') continue; // (B3: the rescued lamb is gone)
      const t = rayBox(eye, dir, grumpBox(Q.g, this.posOf(Q)));
      if (t < bt && t <= reach) { bt = t; best = Q; }
    }
    if (best) { this.lastAim = { t: bt, off: 0 }; return !blocked(this.w, eye, { x: eye.x + dir.x * bt, y: eye.y + dir.y * bt, z: eye.z + dir.z * bt }) ? best : null; }
    // owner 2026-12-05 (aimrule.js): no exact hit: the grumpy one closest to your look, within the slack round its box (as a ball)
    let bh = null;
    for (const Q of this.grumps) {
      if (Q.state === 'free') continue;
      const b = grumpBox(Q.g, this.posOf(Q)), c = { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, z: (b.z0 + b.z1) / 2 }, h = aimBall(eye, dir, c, Math.min(b.x1 - b.x0, b.y1 - b.y0) / 2, reach);
      if (h && (!bh || bestAim(h, bh) === h) && !blocked(this.w, eye, c)) { bh = h; best = Q; }
    }
    this.lastAim = bh;
    return best;
  }
  // the big button (abilities = the creature you are's). -> true when it did something
  use(p, abilities) { return this.act(this.aimed(p, abilities)); }
  useRay(eye, dir, abilities, reach) { return this.act(this.aimedRay(eye, dir, abilities, reach)); }
  // a press at a grumpy one by someone who can't charm: "Hmph!" (wobblelive.js says why once); true when it was one of ours
  why(eye, dir, abilities, reach) {
    if ((abilities || []).includes('charm')) return false;
    const Q = this.pick(eye, dir, reach);
    if (!Q || Q.state !== 'block') return false;
    this.events.push({ kind: 'hmph', id: Q.g.id, k: Q.g.k });
    return true;
  }
  act(a) {
    if (!a) return false;
    const Q = a.target;
    const T = this.tq(Q);
    if (T - Q.good < CHARM.guard) return true; // (a quick double tap counts once)
    if (this.onYou(Q) && !Q.charmed) {
      Q.hearts++; Q.charmed = true; Q.good = T;
      this.events.push({ kind: 'heart', id: Q.g.id, k: Q.g.k, hearts: Q.hearts, need: this.need(Q) });
      if (Q.m.fake > 0 && Q.hearts === this.need(Q) - 1) Q.mustFake = true; // (a goat that fakes always fakes once before its last heart)
      if (Q.hearts >= this.need(Q)) { // won: it smiles and steps aside
        Q.state = 'aside'; Q.wonT = T;
        for (const [x, y, z] of Q.g.cells) this.set(x, y, z, B.AIR);
        this.events.push({ kind: 'won', id: Q.g.id, k: Q.g.k, group: Q.g.group });
        if (Q.g.lamb) { this.freed = true; this.help.won(Q.g.group); this.events.push({ kind: 'freed', id: Q.g.id, k: Q.g.k, group: Q.g.group }); } // (B3: the gate bursts)
      }
      return true;
    }
    // cross: its hearts fly away, it sulks
    const lost = Q.hearts, early = Q.ph.kind === 'fake' || (Q.ph.kind === 'glance' && !Q.charmed);
    Q.hearts = 0; Q.charmed = true; Q.mustFake = false; Q.extra = Math.min(CHARM.grumpier, Q.extra + 1);
    Q.ph = { kind: 'sulk', t0: T, t1: T + Q.m.sulk, side: Q.ph.side || 1 };
    if (Q.H?.G.kind === 'lane' || Q.H?.G.help) this.help.miss(Q.H.G.id); // (B3 step E: a cross press in the lane)
    this.events.push({ kind: 'grump', id: Q.g.id, k: Q.g.k, lost, early, need: this.need(Q) });
    return true;
  }
  step(p, dt) {
    const ev = this.events; this.events = [];
    this.t += dt;
    for (const H of this.groups) H.t += dt * this.rate(H);
    const pos = p.pos;
    if (this.lastPos && Math.hypot(pos.x - this.lastPos.x, pos.z - this.lastPos.z) > 0.6 * dt) this.moved = this.grumps.find(q => q.g.lamb)?.H?.t ?? this.t; // (B3: you moved (faster than 0.6 blocks a second): the shy lamb's clock)
    this.lastPos = { x: pos.x, z: pos.z };
    for (const Q of this.grumps) {
      if (Q.state !== 'block') continue;
      const t = this.tq(Q);
      if (Q.m.shy && Q.ph.kind === 'glance' && t - this.moved < 0.05) Q.ph = { kind: 'away', t0: t, t1: t + Q.m.shy, side: Q.ph.side || 1 }; // (B3: you moved while it peeked: it ducks back)
      const seen = this.sees(Q, p);
      if (Q.ph.kind === 'sulk') { if (t < Q.ph.t1) { Q.seen = seen; continue; } Q.ph = { kind: 'away', t0: t, t1: t + Q.m.away[0] + Q.rng() * (Q.m.away[1] - Q.m.away[0]), side: -Q.ph.side || 1 }; }
      if (!seen) { if (Q.ph.kind !== 'idle') Q.ph = { kind: 'idle', t0: t, t1: Infinity, side: Q.ph.side || 1 }; Q.seen = false; continue; }
      if (!Q.seen || Q.ph.kind === 'idle') { Q.seen = true; Q.ph = { kind: 'away', t0: t, t1: t + Q.m.away[0] + Q.rng() * (Q.m.away[1] - Q.m.away[0]), side: Q.ph.side || 1 }; }
      while (t >= Q.ph.t1) { const was = Q.ph.kind; Q.ph = this.next(Q, Q.ph); if (Q.ph.kind === 'glance' || Q.ph.kind === 'fake') ev.push({ kind: 'look', id: Q.g.id, k: Q.g.k, fake: Q.ph.kind === 'fake', after: was }); }
    }
    // the world heals: far from a group (and not inside it), every grumpy one there is grumpy again
    for (const H of this.groups) {
      const G = H.G, I = G.inside, inside = pos.x >= I.x0 && pos.x < I.x1 + 1 && pos.z >= I.z0 && pos.z < I.z1 + 1;
      if (H.kept || inside || Math.hypot(pos.x - G.anchor.x, pos.z - G.anchor.z) <= G.heal) continue; // (2026-12-11: `kept` = aside for good)
      if (!H.grumps.some(Q => (Q.state !== 'block' && Q.state !== 'free') || Q.hearts > 0 || Q.extra > 0)) continue;
      for (const Q of H.grumps) { if (Q.state === 'free') continue; Q.visits++; Q.rng = rand(this.seed * 7919 + Q.g.k * 104729 + Q.visits * 31); this.grumpy(Q); }
      ev.push({ kind: 'healed', id: G.id });
    }
    for (const e of ev) this.counts[e.kind] = (this.counts[e.kind] ?? 0) + 1;
    this.log.push(...ev); if (this.log.length > 96) this.log.splice(0, this.log.length - 96);
    return ev;
  }
  // what the drawing needs for one grumpy one: where, its head's turn (relative to its body), eyes open, hearts, sulking
  view(Q, you) {
    const P = this.posOf(Q), g = Q.g, look = Q.state === 'block' ? this.lookAt(Q) : 0;
    let toward = 0;
    if (you) toward = Math.max(-1.2, Math.min(1.2, wrap(Math.atan2(-(you.x - P.x), -(you.z - P.z)) - P.yaw)));
    const side = Q.ph.side || 1, sulk = Q.state === 'block' && Q.ph.kind === 'sulk';
    const away = side * (sulk ? 1.5 : 1.3), idle = Q.state === 'block' && Q.ph.kind === 'idle';
    const turn = Q.state === 'aside' ? toward * 0.6 : idle ? side * 0.9 * Math.sin((this.tq(Q) - Q.ph.t0) * 0.6 + g.k) : away + (toward - away) * look;
    return { x: P.x, y: g.y + (P.hop ?? 0), z: P.z, yaw: P.yaw, turn, nose: Q.state === 'block' ? (1 - look) * (sulk ? 0.45 : 0.3) : 0, open: this.onYou(Q), happy: Q.state === 'aside',
      hearts: Q.hearts, need: this.need(Q), sulk, sulkK: sulk ? (this.tq(Q) - Q.ph.t0) / Q.m.sulk : 0, look, freed: Q.state === 'free' };
  }
  info() {
    return { grumps: Object.fromEntries(this.grumps.map(Q => [Q.g.id, { state: Q.state, hearts: Q.hearts, need: this.need(Q), phase: Q.ph.kind, seen: Q.seen, on: this.onYou(Q) }])), freed: this.freed, help: this.help.info() };
  }
}
