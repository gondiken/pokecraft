// Chapter 3 step D, pair 3 of the night 2026-11-29/30 (plans/chapter3-abilities-build.md section 9; ?preview only, Wobbleland): SNEAK and
// SENSE. Pure, Node-runnable (wayland.js builds it into the land, its Trials steps SneakSenseRun; tests/waysbots.mjs plays it with the real
// Player). Nothing is saved but the opened chests (the game's own, +3 Capture Cubes).
//
//   Sneak (Camo, Ninja, Tiny): ONE rule for every WATCHER in Wobbleland (a grey scribble guard with one big eye and a lantern; its light
//     lies on the ground as a yellow cone, so a child sees where it looks). Anyone in its light is seen ("!", a whistle) and puffed back to
//     where the place starts (the world heals: no harm done). A sneaky creature that walks (does not run: Shift / the stick pushed all the
//     way) is not seen in the light unless it comes within SNEAK.near of the watcher; the watcher only squints ("?"). Walking into the light
//     is how it acts: no button. Natural spots: two WATCH HUTS (a stone hut, a watcher sitting at its back looking at the door, a chest in
//     the corner beside it).
//   Sense (Mind, Sound): ONE rule. The big button says "Echo!" (when the creature you are can, and its echo is ready again: ECHO.cool s)
//     anywhere: a ring of sound runs out from you and every hidden thing within ECHO.r glows as the ring reaches it, for ECHO.show s, then
//     fades. The hidden things are HUSH STONES: stepping stones nobody can see (solid, never drawn), high over the cloud layer (wings stop at
//     the clouds, so nobody flies over them). A hush stone holds you only HUSH.drop s in all, then it drops away (it shakes first): stand
//     still on one and you fall. A fall puffs you back to the start and the stones drift to new places. A LIFT (a cloud on the ground)
//     carries anyone up to where the stones start. Natural spots: two short hush bridges to a cloud islet with a chest.
//   The deeper places:
//     The Lantern Walk (Sneak): Snoozle the night watchman walks his lantern down a long hedge tunnel to his room (the chest) and naps
//       there. Its gates open for him and shut right behind him; three times on the way he stops and looks back down the tunnel (he stops,
//       turns slowly, then his lantern lights the whole stretch behind him). Anyone else is seen; a sneaker is seen only close to him. Skill:
//       follow close enough to get through each gate with him, and step back (walking, never running) when he turns round.
//     The Echo Path (Sense): a long winding way of hush stones over the clouds. Echo, remember the stones you saw, walk them in the dark;
//       the echo needs ECHO.cool s to come back and a stone drops if you stand on it too long, so you must walk from memory.
import { B } from './blocks.js';
import { Watcher } from './sneak.js';

import { placed } from './practicebook.js'; // (overnight 2026-12-05: the places are in the Practice Book; each keeps its layout round its own anchor)
import { addCampFriend } from './campfriends.js'; // B3 (overnight 2026-12-05/06): the Lantern Walk's and the Echo Path's endings
import { WaysHelp } from './wayshelp.js';       // B3: step E (Snoozle's walk and the hush stones on their own clocks)
export const PROP = B.HOUSE_PROP; // (solid, never drawn: a hush stone, a hut's sign)
export const TOP = 31;            // the hush stones' block: you stand at 32, over the wings' cloud ceiling (FLY_CEILING 26) and its puffs
// Sneak: a sneaker within `near` of a watcher is seen in its light; running = faster than `run` blocks a second (eased over `ease` s)
export const SNEAK = { near: 2.5, run: 8.2, ease: 0.12, angle: 0.65, calm: 0.6 };
// Sense: the ring reaches `r` in `ring` s; a stone stays lit `show` s after the echo (the last `fade` s fading); the next echo after `cool` s
export const ECHO = { r: 13, ring: 0.45, show: 1.5, fade: 0.5, cool: 3.0 };
// hush stones: one holds you `drop` s in all (it shakes from `shake`), a dropped one floats back `back` s later; a fall `fall` under the
// stones = puffed back to the start
export const HUSH = { drop: 1.2, shake: 0.5, back: 5, fall: 0.5 };
export const LIFT = { speed: 6, slide: 0.45 }; // the cloud lift: blocks a second up, then it slides you onto the landing

// The watch huts: stone 7 x 9 (x, z = the north-west corner), the door in the south wall's middle, the watcher at the back looking at it
export const HUTS = [placed('hut1', [184, 46], { id: 'hut1', x: 184, z: 46 })]; // (overnight 2026-12-05: hut2 went with the old Practice Pages)
export const HUT = { w: 7, d: 9, range: 8 };
// The Lantern Walk: a yard (where you wait), a hedge tunnel one block wide (x = lane) with gates (z), Snoozle's room. He walks `v` blocks
// a second; a gate opens when he is `open` before it and shuts when he is `shut` past it; he looks back at the `looks` (z); naps `nap` s
export const WALK = placed('lanternwalk', [214, 38], {
  id: 'lanternwalk', x0: 214, x1: 220, lane: 217, yard: [38, 44], gates: [45, 51, 57, 64], room: [64, 70], looks: [49.5, 55.5, 62],
  v: 2, open: 1.0, shut: 1.8, ahead: 2.5, range: 7, look: { stop: 0.5, turn: 0.7, hold: 1.2, back: 0.4 }, nap: 6, gone: 3,
  appear: [217.5, 39.5], bed: 67.5, start: [215.5, 40.5, Math.PI], door: [220, 67], chest: [215, 69],
  cage: [215, 66], pick: 2.5, trail: 0.6, // B3: the prisoner's cage (x, z), how long its scribble lock takes to undo (s, keeping still), how far behind you it follows (s)
}, { xs: ['lane'], zs: ['yard', 'gates', 'room', 'looks', 'bed'], xz: ['appear', 'start', 'door', 'chest', 'cage'] });
// B3 (overnight 2026-12-05/06, plans/chapter3-main.md section 6 "Ends with a meaning"): Snoozle keeps a prisoner in his room, a little
// Hushcoon (Ninja: Sneak) grey in a scribble cage. Follow him in, and while he naps keep still by the cage until its lock comes undone
// (WALK.pick); the Hushcoon follows you, and you must sneak it out of the back door before his nap is over (he wakes with it still in his
// room = you are both caught: back to the start, it back in its cage). Out: it waits for you at Inkpot Camp and helps the Wizard.
export const WALK_KEY = 'pw:wobble:lanternwalk';
addCampFriend({ id: 'lanternwalk', key: WALK_KEY, species: 'hushcoon', name: 'Hushcoon', spot: [6, 9], line: 'Shh! I tiptoe round the Camp so the Wizard can rest.', thanks: 'Hushcoon waits for you at Inkpot Camp.' });
// The Echo Path's ending: a little Echobat (Sound: Sense) is lost in the clouds past the islet, on one more hidden stone (the nook) at the
// end of a short hidden branch (LOST). Echo from the islet, remember the way and walk it: standing on its nook finds it.
export const ECHO_KEY = 'pw:wobble:echopath';
export const LOST = { cols: 4, turns: 2 };
addCampFriend({ id: 'echopath', key: ECHO_KEY, species: 'echobat', name: 'Echobat', spot: [0, -10], line: 'Peep! I hear everything at the Camp now. You are never lost!', thanks: 'The little Echobat waits for you at Inkpot Camp.' });
// The hush bridges: `lift` = the cloud lift's pad on the ground (x, z); the landing 3 x 3 east of it; `cols` columns of stones (2 x 2 each)
// going east; `lane` = the rows they may wander over (z); the cloud islet with the chest after the last column (it spans the lane).
// `seedX`: the lift's x where the stones were first laid out (overnight 2026-12-05: the places moved; the same stones as before).
const ECHO_SPEC = { xz: ['lift'], zs: ['lane'] };
export const ECHOES = [
  placed('echo1', [67, 5], { id: 'echo1', lift: [67, 5], cols: 6, lane: [0, 9], turns: 3, seedX: 67 }, ECHO_SPEC),
  placed('echopath', [108, 5], { id: 'echopath', lift: [108, 5], cols: 18, lane: [0, 9], turns: 10, deep: true, seedX: 108, lost: true }, ECHO_SPEC),
]; // (echo2 went with the old Practice Pages)
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const rand = seed => { let a = seed | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/* ---- hush stones ---- */
// A bridge's landing (3 x 3 at TOP east of the lift) and islet
// 2026-12-11 (Windy Heights): a bridge may run another way than east (`turn`: quarter turns round its lift's cell, 2 = west) and at
// another height (`top`, its stones' block; TOP when not set). Its layout is made going east and then turned: `turnRect` (a rect of cells)
export function turnRect(e, r) {
  const k = ((e.turn ?? 0) % 4 + 4) % 4;
  if (!k) return r;
  const [lx, lz] = e.lift, f = (x, z) => { const dx = x - lx, dz = z - lz; return k === 1 ? [lx - dz, lz + dx] : k === 2 ? [lx - dx, lz - dz] : [lx + dz, lz - dx]; };
  const a = f(r.x0, r.z0), b = f(r.x1, r.z1);
  return { ...r, x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), z0: Math.min(a[1], b[1]), z1: Math.max(a[1], b[1]) };
}
export const topOf = b => b.top ?? TOP;
export const landingOf = e => turnRect(e, { x0: e.lift[0] + 1, x1: e.lift[0] + 3, z0: e.lift[1] - 1, z1: e.lift[1] + 1 });
export const isletOf = e => turnRect(e, { x0: e.lift[0] + 4 + 2 * e.cols, x1: e.lift[0] + 7 + 2 * e.cols, z0: e.lane[0], z1: e.lane[1] });
// B3: the lost one's hidden branch past bridge e's islet, laid by hushPlan like a bridge (its `lift` is only where its first column starts:
// the column right east of the islet); its landing is e's islet, its end the nook (nookOf: one more stone past its last column)
export const nestOf = e => { const I = isletOf(e); return { id: e.id + '-lost', nest: e.id, lift: [I.x1 - 3, e.lift[1]], cols: LOST.cols, lane: e.lane, turns: LOST.turns, seedX: (e.seedX ?? e.lift[0]) + 7 }; };
export const nookOf = (n, stones) => { const last = stones[stones.length - 1]; return { x: n.lift[0] + 4 + 2 * n.cols, z: last.z, x0: n.lift[0] + 4 + 2 * n.cols, x1: n.lift[0] + 5 + 2 * n.cols, z0: last.z, z1: last.z + 1 }; };
// The stones of bridge e, laid out from `seed` (the same on every device): [{ x, z, k }] (x, z = the north-west cell of a 2 x 2 stone),
// a winding way east: each column of the way is a run of stones up or down the lane (it never turns straight back on itself, so no two
// stones of different runs sit side by side but where the way goes on). At least `e.turns` columns turn (so walking straight on, or
// guessing, never gets across).
export function hushPlan(e, seed) {
  for (let v = 0; ; v++) {
    const out = hushTry(e, seed * 64 + v);
    if (v >= 63 || out.turns >= (e.turns ?? 0)) return e.turn ? out.stones.map(s => { const r = turnRect(e, { x0: s.x, x1: s.x + 1, z0: s.z, z1: s.z + 1 }); return { ...s, x: r.x0, z: r.z0 }; }) : out.stones;
  }
}
function hushTry(e, seed) {
  const r = rand((seed + 1) * 7919 + e.cols * 104729 + (e.seedX ?? e.lift[0]) * 31), rows = [];
  let turns = 0;
  for (let z = e.lift[1] - 1 - 2 * Math.floor((e.lift[1] - 1 - e.lane[0]) / 2); z + 1 <= e.lane[1]; z += 2) rows.push(z);
  let row = rows.indexOf(e.lift[1] - 1), dir = 0;
  const out = [];
  for (let c = 0; c < e.cols; c++) {
    const x = e.lift[0] + 4 + 2 * c;
    out.push({ x, z: rows[row], k: out.length });
    if (c === e.cols - 1) break; // (the islet spans the lane: the last column needs no run)
    const opts = [];
    for (const d of [-1, 1]) {
      if (dir === -d) continue; // (never straight back over the column before's run)
      for (const n of [1, 2]) if (rows[row + d * n] != null) opts.push([d, n]);
    }
    const stay = c === 0 || r() < 0.3 || !opts.length; // (the first column goes straight on from the landing)
    if (!stay) {
      const [d, n] = opts[Math.floor(r() * opts.length)];
      for (let i = 1; i <= n; i++) out.push({ x, z: rows[row + d * i], k: out.length });
      row += d * n; dir = d; turns++;
    } else dir = 0;
  }
  return { stones: out, turns };
}
const inRect = (r, p) => p.x >= r.x0 - 0.3 && p.x < r.x1 + 1.3 && p.z >= r.z0 - 0.3 && p.z < r.z1 + 1.3;
const tileHas = (s, x, z) => x >= s.x && x <= s.x + 1 && z >= s.z && z <= s.z + 1;

// The cloud lift: a ride (player.js `carry`) from the pad up to the landing
export class LiftSeat {
  constructor(run, L, p) { this.run = run; this.L = L; this.rider = p; this.y0 = p.pos.y; this.y = p.pos.y; this.u = 0; this.spaceHeld = !!p.keys?.Space; }
  where() { return { x: this.L.lift[0] + 0.5 + 2 * this.u, y: this.y, z: this.L.lift[1] + 0.5 }; }
  wantsLeave(space) { const fresh = !!space && !this.spaceHeld; this.spaceHeld = !!space; return fresh && this.y < TOP; } // (Jump hops off on the way up)
  leave(jump) {
    const p = this.rider;
    if (!p || p.carry !== this) return;
    p.carry = null; this.rider = null; this.run.seat = null; this.run.offT = this.run.t;
    if (jump) p.vel.y = 4;
  }
  advance(dt) {
    if (this.y < TOP + 1) this.y = Math.min(TOP + 1.02, this.y + LIFT.speed * dt);
    else if ((this.u += dt / LIFT.slide) >= 1) { this.u = 1; const p = this.rider; this.leave(false); p.pos.set(this.L.lift[0] + 2.5, TOP + 1, this.L.lift[1] + 0.5); p.vel.set(0, 0, 0); p.onGround = true; return true; }
    return false;
  }
  safe() { return { x: this.L.lift[0] + 0.5, y: this.y0, z: this.L.lift[1] + 2.5 }; }
}

/* ---- the Lantern Walk: Snoozle as a closed form of his own clock ---- */
// his rounds: [{ kind, t0, t1, z0, z1 }]: walk / stop / turn / hold / back / nap / gone; period = the last t1
export function walkPlan(W = WALK) {
  const out = [], L = W.look;
  let t = 0, z = W.appear[1];
  const walk = z1 => { out.push({ kind: 'walk', t0: t, t1: t + (z1 - z) / W.v, z0: z, z1 }); t += (z1 - z) / W.v; z = z1; };
  const seg = (kind, d) => { out.push({ kind, t0: t, t1: t + d, z0: z, z1: z }); t += d; };
  for (const lz of W.looks) { walk(lz); seg('stop', L.stop); seg('turn', L.turn); seg('hold', L.hold); seg('back', L.back); }
  walk(W.bed); seg('nap', W.nap); seg('gone', W.gone);
  return { segs: out, period: t };
}
const PLAN = walkPlan();
// Snoozle at clock t: { x, z, heading (0 = facing +z, the way he walks), range (his light ahead or back), kind, u (0..1 through it) }
export function snoozleAt(t, plan = PLAN) {
  const u0 = ((t % plan.period) + plan.period) % plan.period;
  const s = plan.segs.find(q => u0 < q.t1) ?? plan.segs[plan.segs.length - 1];
  const u = s.t1 > s.t0 ? (u0 - s.t0) / (s.t1 - s.t0) : 1, z = s.z0 + (s.z1 - s.z0) * u;
  const heading = s.kind === 'turn' ? Math.PI * u : s.kind === 'hold' ? Math.PI : s.kind === 'back' ? Math.PI * (1 - u) : 0;
  const range = s.kind === 'nap' || s.kind === 'gone' ? 0 : Math.abs(wrap(heading)) > Math.PI / 2 ? WALK.range : WALK.ahead;
  return { x: WALK.lane + 0.5, z, heading, range, kind: s.kind, u, round: Math.floor(t / plan.period) };
}

// The blocks (wayland.js waysLand). Registers world.sneaksense, world.colourSpots; returns the places (where trying counts).
export function sneakSenseLand(world, put, heightAt) {
  const spots = world.colourSpots ??= [], places = [];
  const S = world.sneaksense = { huts: [], walk: null, bridges: [], run: null };
  // the watch huts: stone walls 3 high, a roof, a stone floor, the door (1 x 2) in the south wall's middle; the watcher sits at the back,
  // the chest in the corner beside him
  for (const h of HUTS) {
    const g = heightAt(h.x + 3.5, h.z + 4.5), W = HUT.w, D = HUT.d;
    for (let x = h.x; x < h.x + W; x++) for (let z = h.z; z < h.z + D; z++) {
      put(x, g, z, B.STONE_BRICKS);
      for (let y = g + 1; y <= g + 4; y++) put(x, y, z, x === h.x || x === h.x + W - 1 || z === h.z || z === h.z + D - 1 || y === g + 4 ? B.STONE_BRICKS : 0);
    }
    const dx = h.x + 3;
    for (let y = g + 1; y <= g + 2; y++) put(dx, y, h.z + D - 1, 0);
    for (let x = h.x - 1; x <= h.x + W; x++) for (let z = h.z + D; z <= h.z + D + 4; z++) for (let y = heightAt(x + 0.5, z + 0.5) + 1; y <= g + 3; y++) put(x, y, z, 0); // (a clear yard before the door)
    put(h.x + 1, g + 1, h.z + 1, B.CHEST);
    S.huts.push({ ...h, g, watcher: { x: dx + 0.5, z: h.z + 1.5, y: g + 1, heading: 0, range: HUT.range }, chest: [h.x + 1, g + 1, h.z + 1], room: { x0: h.x + 1, x1: h.x + W - 2, z0: h.z + 1, z1: h.z + D - 2 }, start: [dx + 0.5, g + 1, h.z + D + 2.5, 0] });
    spots.push([h.x + 3.5, h.z + 4.5, 7]);
    places.push({ id: h.id, needs: 'sneak', box: { x0: h.x - 1, x1: h.x + W, y0: g - 1, y1: g + 5, z0: h.z - 1, z1: h.z + D + 3 } });
  }
  // the Lantern Walk: the yard (open), the hedge tunnel (hedges 3 high, a glass roof, one block wide), its gates (hedge: shut), the room
  { const W = WALK, g = heightAt(W.lane + 0.5, (W.gates[0] + W.room[1]) / 2), L = W.lane;
    for (let x = W.x0; x <= W.x1; x++) for (let z = W.yard[0]; z <= W.room[1]; z++) {
      put(x, g, z, z < W.gates[0] ? B.GRASS : B.STONE_BRICKS);
      for (let y = g + 1; y <= g + 5; y++) put(x, y, z, 0);
    }
    for (let z = W.gates[0]; z < W.room[0]; z++) for (let y = g + 1; y <= g + 3; y++) { put(L - 1, y, z, B.HEDGE); put(L + 1, y, z, B.HEDGE); if (y === g + 3) put(L, y, z, B.GLASS); }
    for (let x = W.x0; x <= W.x1; x++) for (let z = W.room[0]; z <= W.room[1]; z++) for (let y = g + 1; y <= g + 4; y++) {
      const wall = x === W.x0 || x === W.x1 || z === W.room[0] || z === W.room[1];
      put(x, y, z, y === g + 4 || wall ? B.STONE_BRICKS : 0);
    }
    const gates = W.gates.map(z => { const cells = []; for (let y = g + 1; y <= g + 2; y++) { put(L, y, z, B.HEDGE); cells.push([L, y, z]); } return { z, cells }; });
    const door = []; for (let y = g + 1; y <= g + 2; y++) { put(W.door[0], y, W.door[1], PROP); door.push([W.door[0], y, W.door[1]]); }
    for (let x = W.door[0] + 1; x <= W.door[0] + 2; x++) for (let y = heightAt(x + 0.5, W.door[1] + 0.5) + 1; y <= g + 3; y++) put(x, y, W.door[1], 0);
    put(W.chest[0], g + 1, W.chest[1], B.CHEST);
    const cage = []; for (let y = g + 1; y <= g + 2; y++) { put(W.cage[0], y, W.cage[1], PROP); cage.push([W.cage[0], y, W.cage[1]]); } // (B3: the scribble cage)
    S.walk = { g, gates, door, cage: { cells: cage, x: W.cage[0] + 0.5, z: W.cage[1] + 0.5 }, room: { x0: W.x0 + 1, x1: W.x1 - 1, z0: W.room[0] + 1, z1: W.room[1] - 1 } };
    spots.push([L + 0.5, (W.yard[0] + W.room[1]) / 2, 18]);
    places.push({ id: W.id, needs: 'sneak', box: { x0: W.x0 - 1, x1: W.x1 + 1, y0: g - 1, y1: g + 5, z0: W.yard[0] - 1, z1: W.room[1] } });
  }
  // the hush bridges: the lift's cloud pad (a model; the column over it is clear), the stone landing, the cloud islet with the chest; the
  // stones themselves are live cells (SneakSenseRun lays them)
  for (const e of ECHOES) {
    const [lx, lz] = e.lift, gl = heightAt(lx + 0.5, lz + 0.5), Lg = landingOf(e), I = isletOf(e);
    for (let y = gl + 1; y <= TOP + 3; y++) put(lx, y, lz, 0);
    for (let x = Lg.x0; x <= Lg.x1; x++) for (let z = Lg.z0; z <= Lg.z1; z++) put(x, TOP, z, B.STONE_BRICKS);
    for (let x = I.x0; x <= I.x1; x++) for (let z = I.z0; z <= I.z1; z++) put(x, TOP, z, B.CLOUD);
    put(I.x0 + 2, TOP + 1, (I.z0 + I.z1 + 1) >> 1, B.CHEST);
    const span = { x0: Lg.x0, x1: I.x1, z0: e.lane[0], z1: e.lane[1] };
    S.bridges.push({ ...e, g: gl, landing: Lg, islet: I, span });
    if (e.lost) { const n = nestOf(e); S.bridges.push({ ...n, g: gl, landing: I, islet: null, span: { x0: I.x0, x1: n.lift[0] + 5 + 2 * n.cols, z0: e.lane[0], z1: e.lane[1] } }); } // (B3: its stones are live cells too)
    spots.push([(span.x0 + span.x1) / 2, (span.z0 + span.z1) / 2, (span.x1 - span.x0) / 2 + 3], [lx + 0.5, lz + 0.5, 3]);
    places.push({ id: e.id, needs: 'sense', box: { x0: Lg.x0 - 1, x1: I.x0 - 1, y0: TOP - 4, y1: TOP + 4, z0: e.lane[0] - 2, z1: e.lane[1] + 2 } });
  }
  return places;
}

// The rules, one step after the player moved. set(x, y, z, id): a live block (LiveCells in the game: never solid inside you).
// -> events [{ kind: 'spotted' | 'squint' | 'echo' | 'shake' | 'drop' | 'puffed' | 'lift' | 'landing' | 'gate' | 'look' | 'nap' | 'poof' | 'appear' | 'through', ... }]
// a hut's watcher (2026-12-11, Clockwork Toytown: a watcher may also walk a beat (`path`, `speed`, `pause`, its clock starting at `phase`)
// and have its own light (`angle`); a hut's sits still at the back as before)
function hutWatcher(h) {
  const w = h.watcher, path = w.path ?? [[w.x, w.z]];
  const W = new Watcher({ id: h.id, path, range: w.range, angle: w.angle ?? SNEAK.angle, y: w.y, speed: w.speed ?? 1.1, pause: w.pause ?? 1.6 });
  if (path.length === 1) Object.assign(W, { heading: w.heading, home: w.heading });
  else { W.clock = w.phase ?? 0; W.set(W.at(W.clock)); }
  return W;
}
export class SneakSenseRun {
  constructor(world, set) {
    this.w = world; this.set = set; this.t = 0; this.events = []; this.log = []; this.counts = {};
    const S = world.sneaksense;
    this.huts = (S?.huts ?? []).map(h => ({ h, watcher: hutWatcher(h), saw: -9, squint: false, off: false }));
    this.walk = S?.walk ? { W: S.walk, watcher: new Watcher({ id: WALK.id, path: [[WALK.appear[0], WALK.appear[1]]], range: WALK.range, angle: SNEAK.angle, y: S.walk.g + 1 }), open: WALK.gates.map(() => false), door: false, kind: null, saw: -9, squint: false, inRoom: false } : null;
    this.bridges = (S?.bridges ?? []).map(b => ({ b, seed: 0, stones: [], on: new Map(), dropT: new Map(), armed: false }));
    this.seat = null; this.offT = -9; this.echo = null; this.speed = 0; this.last = null; this.calm = -9;
    this.walkT0 = 0;
    // B3: the endings (prisoner = the Lantern Walk's Hushcoon: caged / follow; found = the Echo Path's Echobat) and step E (wayshelp.js:
    // 'lanternwalk' = Snoozle's clock, 'echopath' = the hush stones' (how long one holds you, how long the echo shows them); Normal with
    // no misses = bit for bit as before)
    this.help = new WaysHelp(); this.walkFreed = false; this.echoFound = false; this.prisoner = { state: 'caged', pick: 0, trail: [], at: null };
    if (S) S.run = this;
    this.reset();
  }
  // everything back as built (a new run on the same world: a reload of the live part, each bot try)
  reset() {
    for (const B0 of this.bridges) this.lay(B0, 0);
    if (this.seat?.rider) this.seat.rider.carry = null;
    this.seat = null; this.echo = null; this.speed = 0; this.last = null; this.calm = -9; this.walkT0 = this.t;
    if (this.walk) { this.walk.open = WALK.gates.map(() => null); this.walk.door = null; this.applyWalk(null); }
  }
  /* -- Sense -- */
  // lay bridge B0's stones from `seed` (the old ones go)
  lay(B0, seed) {
    const y = topOf(B0.b);
    for (const s of B0.stones) for (const [x, z] of [[s.x, s.z], [s.x + 1, s.z], [s.x, s.z + 1], [s.x + 1, s.z + 1]]) this.set(x, y, z, B.AIR);
    if (B0.nook) this.placeStone(B0.nook, B.AIR);
    B0.seed = seed; B0.stones = hushPlan(B0.b, seed); B0.on = new Map(); B0.dropT = new Map(); B0.armed = false;
    for (const s of B0.stones) this.placeStone(s, PROP, y);
    if (B0.b.nest) { B0.nook = nookOf(B0.b, B0.stones); this.placeStone(B0.nook, PROP); } // (B3: the lost one's nook: a hidden stone that never drops)
  }
  // B3 step E: a bridge's clock rate ('echopath' for the Echo Path and its branch; the natural spot's never changes)
  rateOf(B0) { return B0 && B0.b.help ? this.help.rate(B0.b.help) : B0 && (B0.b.deep || B0.b.nest) ? this.help.rate('echopath') : 1; }
  // 2026-12-11 (Windy Heights, a step done for good): a bridge's stones stay up and shown (never drop), or hide again
  setSolid(id, on) {
    for (const B0 of this.bridges) if (B0.b.id === id && !!B0.solid !== !!on) {
      B0.solid = !!on; B0.dropT = new Map(); B0.on = new Map();
      for (const s of B0.stones) this.placeStone(s, PROP, topOf(B0.b));
    }
  }
  // B3: the saved endings (a load, "Start this world over")
  setWalkFreed(on) {
    this.walkFreed = !!on; const P = this.prisoner; P.trail = []; P.pick = 0; P.at = null;
    P.state = on ? 'free' : 'caged';
    for (const [x, y, z] of this.walk?.W.cage?.cells ?? []) this.set(x, y, z, on ? B.AIR : PROP);
  }
  setEchoFound(on) { this.echoFound = !!on; }
  // the lost Echobat's nook (null once found)
  nook() { if (this.echoFound) return null; const N = this.bridges.find(q => q.b.nest); return N?.nook ?? null; }
  placeStone(s, id, y = TOP) { for (const [x, z] of [[s.x, s.z], [s.x + 1, s.z], [s.x, s.z + 1], [s.x + 1, s.z + 1]]) this.set(x, y, z, id); }
  // can the creature you are echo now (the big button's word)
  canEcho(abilities) { return (abilities || []).includes('sense') && (!this.echo || this.t - this.echo.t >= ECHO.cool); }
  // the big button: an echo from where you are. -> true when it did something
  doEcho(p, abilities) {
    if (!this.canEcho(abilities)) return false;
    this.echo = { x: p.pos.x, y: p.pos.y + 0.5, z: p.pos.z, t: this.t };
    this.events.push({ kind: 'echo', x: p.pos.x, y: p.pos.y, z: p.pos.z });
    return true;
  }
  // how bright a hidden thing at (x, y, z) is now (0 = unseen .. 1): the ring reaches it, it glows `show` s, the last `fade` s fading
  lit(x, y, z, B0 = null) {
    const e = this.echo;
    if (!e) return 0;
    const d = Math.hypot(x - e.x, y - e.y, z - e.z), s = (this.t - e.t) * this.rateOf(B0); // (B3 step E: a slower clock shows them longer)
    if (d > ECHO.r || s < d / ECHO.r * ECHO.ring || s > ECHO.show) return 0;
    return Math.min(1, (ECHO.show - s) / ECHO.fade);
  }
  // the stones you can see now, of every bridge: [{ b, s, lit }] (the bots read the same as a child sees)
  shown() {
    const out = [];
    for (const B0 of this.bridges) for (const s of B0.stones) {
      if (B0.dropT.has(s.k)) continue;
      const v = B0.solid ? 1 : this.lit(s.x + 1, topOf(B0.b) + 0.5, s.z + 1, B0); // (Windy Heights: a bridge whose step is done shows for good)
      if (v > 0) out.push({ b: B0.b.id, s, lit: v });
    }
    return out;
  }
  stoneUnder(B0, p) {
    if (!p.onGround) return null;
    const x = Math.floor(p.pos.x), z = Math.floor(p.pos.z);
    if (Math.abs(p.pos.y - (topOf(B0.b) + 1)) > 0.05) return null;
    return B0.stones.find(s => !B0.dropT.has(s.k) && tileHas(s, x, z)) ?? null;
  }
  stepSense(p, dt, ev) {
    const pos = p.pos;
    // the lift: stand on its pad and it carries you up; at the top it slides you onto the landing
    if (this.seat) { if (this.seat.advance(dt)) ev.push({ kind: 'landing', id: this.seat?.L?.id }); }
    else if (!p.carry && p.onGround && this.t - this.offT > 0.6) {
      for (const B0 of this.bridges) {
        if (B0.b.nest || B0.b.noLift) continue; // (B3: a branch has no lift; nor has Windy Heights' bridge: its start is a crag)
        const [lx, lz] = B0.b.lift;
        if (Math.hypot(pos.x - (lx + 0.5), pos.z - (lz + 0.5)) < 0.75 && Math.abs(pos.y - (B0.b.g + 1)) < 0.6) {
          this.seat = new LiftSeat(this, B0.b, p); p.carry = this.seat; p.vel.set(0, 0, 0); p.climbing = false;
          ev.push({ kind: 'lift', id: B0.b.id }); break;
        }
      }
    }
    for (const B0 of this.bridges) {
      const sp = B0.b.span, near = pos.x > sp.x0 - 3 && pos.x < sp.x1 + 4 && pos.z > sp.z0 - 3 && pos.z < sp.z1 + 4;
      // a dropped stone floats back (never into you)
      const Y = topOf(B0.b);
      for (const [k, t0] of B0.dropT) if (this.t - t0 > HUSH.back) { const s = B0.stones[k]; if (![[s.x, s.z], [s.x + 1, s.z], [s.x, s.z + 1], [s.x + 1, s.z + 1]].some(([x, z]) => p.overlapsBlock?.(x, Y, z))) { B0.dropT.delete(k); B0.on.delete(k); this.placeStone(s, PROP, Y); } }
      if (!near) continue;
      const s = this.stoneUnder(B0, p);
      if (s && B0.solid) B0.armed = true; // (Windy Heights: a bridge whose step is done never drops)
      else if (s) {
        B0.armed = true;
        const was = B0.on.get(s.k) ?? 0, now = was + dt * this.rateOf(B0); // (B3 step E)
        B0.on.set(s.k, now);
        if (was < HUSH.shake && now >= HUSH.shake) ev.push({ kind: 'shake', id: B0.b.id, k: s.k });
        if (now >= HUSH.drop) { B0.dropT.set(s.k, this.t); this.placeStone(s, B.AIR, Y); ev.push({ kind: 'drop', id: B0.b.id, k: s.k, x: s.x + 1, y: Y, z: s.z + 1 }); }
      } else if (p.onGround && pos.y >= Y + 0.9 && (inRect(B0.b.landing, pos) || inRect(B0.b.islet ?? B0.nook, pos))) { // (on the landing or the islet: a step off there is just a way down)
        if (B0.armed && B0.b.deep && inRect(B0.b.islet, pos)) this.help.won('echopath'); // (B3 step E: across)
        if (B0.armed && B0.b.help && inRect(B0.b.islet, pos)) this.help.won(B0.b.help);
        B0.armed = false;
        if (B0.b.nest && !this.echoFound && B0.nook && inRect({ x0: B0.nook.x0 + 0.3, x1: B0.nook.x1 - 0.3, z0: B0.nook.z0 + 0.3, z1: B0.nook.z1 - 0.3 }, pos)) { this.echoFound = true; this.help.won('echopath'); ev.push({ kind: 'found', id: B0.b.nest, x: B0.nook.x + 1, z: B0.nook.z + 1 }); } // (B3: the lost Echobat)
      }
      if (B0.armed && pos.y < Y + HUSH.fall && !p.carry) { // fell off the stones: back up to the landing, the stones drift to new places
        const Lg = B0.b.landing;
        pos.set(Lg.x0 + 1.5, Y + 1, Lg.z0 + 1.5); p.vel.set(0, 0, 0); p.yaw = B0.b.yaw ?? -Math.PI / 2; p.climbing = false;
        if (!B0.solid) this.lay(B0, B0.seed + 1);
        if (B0.b.deep || B0.b.nest) this.help.miss('echopath'); // (B3 step E: a fall on the Echo Path)
        if (B0.b.help) this.help.miss(B0.b.help); // (Windy Heights: its hidden steps on their own clock)
        ev.push({ kind: 'puffed', id: B0.b.id, seed: B0.seed });
      }
    }
  }
  /* -- Sneak -- */
  // is the player seen by this watcher now? sneaky = the creature you are can sneak
  seen(watcher, p, sneaky) {
    const solid = (x, y, z) => this.w.isSolid(x, y, z);
    if (!watcher.sees(p.pos, solid)) return null;
    const d = Math.hypot(p.pos.x - watcher.x, p.pos.z - watcher.z);
    return !sneaky || this.speed > SNEAK.run || d < SNEAK.near ? 'seen' : 'squint';
  }
  spotted(p, to, id, ev) {
    p.pos.set(to[0], to[1], to[2]); p.vel.set(0, 0, 0); p.yaw = to[3]; p.climbing = false; p.dash = 0;
    this.speed = 0; this.last = null; this.calm = this.t;
    ev.push({ kind: 'spotted', id });
  }
  // Snoozle's clock: his rounds start when the live part does
  snoozle() { return snoozleAt(this.help.clock('lanternwalk', this.t) - this.walkT0); } // (B3 step E: on Normal with no misses = this.t)
  applyWalk(p) {
    const K = this.walk, W = WALK, s = this.snoozle(), away = s.kind === 'nap' || s.kind === 'gone';
    K.watcher.x = s.x; K.watcher.z = s.z; K.watcher.heading = s.heading; K.watcher.range = s.range || 0.01; K.watcher.stopped = s.kind === 'nap' || s.kind === 'gone';
    W.gates.forEach((z, i) => {
      const want = !away && s.z > z - W.open && s.z < z + 0.5 + W.shut;
      if (want === K.open[i]) return;
      if (!want && p && K.W.gates[i].cells.some(([x, y, zz]) => p.overlapsBlock?.(x, y, zz))) return; // (never shut on you)
      K.open[i] = want;
      for (const [x, y, zz] of K.W.gates[i].cells) this.set(x, y, zz, want ? B.AIR : B.HEDGE);
    });
    const r = K.W.room, inside = !!p && p.pos.x > r.x0 - 0.3 && p.pos.x < r.x1 + 1.3 && p.pos.z > r.z0 - 0.3 && p.pos.z < r.z1 + 1.3 && p.pos.y < K.W.g + 3;
    const inDoor = !!p && K.W.door.some(([x, y, z]) => p.overlapsBlock?.(x, y, z));
    const P = this.prisoner, palIn = P.state === 'follow' && P.at && P.at.x < W.door[0] + 1.4; // (B3: and while the Hushcoon you lead is still inside)
    const door = inside || inDoor || palIn; // the room's back door opens only from inside (and never shuts on you)
    if (door !== K.door) { K.door = door; for (const [x, y, z] of K.W.door) this.set(x, y, z, door ? B.AIR : PROP); }
    K.inRoom = inside;
    return s;
  }
  stepSneak(p, dt, ev) {
    const pos = p.pos, sneaky = (p.be?.abilities ?? []).includes('sneak');
    // how fast you move (eased: running is Shift or the stick pushed all the way; a puff or a ride is no run)
    if (this.last && !p.carry) { const v = Math.hypot(pos.x - this.last.x, pos.z - this.last.z) / Math.max(dt, 1e-6); if (v < 40) this.speed += (v - this.speed) * Math.min(1, dt / SNEAK.ease); }
    this.last = { x: pos.x, z: pos.z };
    const calm = this.t - this.calm < SNEAK.calm;
    for (const H of this.huts) {
      const r = H.h, Z = r.zone;
      if (H.watcher.path.length > 1 && !H.off) H.watcher.update(dt * (r.toy ? this.help.rate('toystreet') : 1)); // (Toytown's marchers walk their beats; step E: on the street's clock)
      const near = Z ? pos.x >= Z.x0 && pos.x < Z.x1 + 1 && pos.z >= Z.z0 && pos.z < Z.z1 + 1 && pos.y < r.g + 5 : Math.abs(pos.x - (r.x + 3.5)) < 12 && Math.abs(pos.z - (r.z + 4.5)) < 12;
      if (!near || H.off) { H.squint = false; continue; }
      const how = calm ? null : this.seen(H.watcher, p, sneaky);
      if (how === 'seen') { H.saw = this.t; if (r.toy) this.help.miss('toystreet'); this.spotted(p, r.start, r.id, ev); }
      if ((how === 'squint') !== H.squint) { H.squint = how === 'squint'; if (H.squint) ev.push({ kind: 'squint', id: r.id }); }
    }
    if (this.walk) {
      const K = this.walk, s = this.applyWalk(p);
      const inWalk = pos.x > WALK.x0 - 2 && pos.x < WALK.x1 + 2 && pos.z > WALK.yard[0] - 2 && pos.z < WALK.room[1] + 1;
      if (s.kind !== K.kind) {
        if (s.kind === 'stop') ev.push({ kind: 'look', id: WALK.id, here: inWalk }); // (here: you are on the Lantern Walk; its line is said only then)
        if (s.kind === 'nap') ev.push({ kind: 'nap', id: WALK.id });
        if (s.kind === 'gone') ev.push({ kind: 'poof', id: WALK.id, x: s.x, z: s.z });
        if (K.kind === 'gone') ev.push({ kind: 'appear', id: WALK.id });
        K.kind = s.kind;
      }
      const how = calm || !inWalk ? null : this.seen(K.watcher, p, sneaky);
      if (how === 'seen') { K.saw = this.t; this.help.miss('lanternwalk'); this.cage(); this.spotted(p, [WALK.start[0], K.W.g + 1, WALK.start[1], WALK.start[2]], WALK.id, ev); this.applyWalk(p); }
      if ((how === 'squint') !== K.squint) { K.squint = how === 'squint'; if (K.squint) ev.push({ kind: 'squint', id: WALK.id }); }
      if (K.inRoom && !K.wasIn) { ev.push({ kind: 'through', id: WALK.id }); if (this.walkFreed) this.help.won('lanternwalk'); }
      K.wasIn = K.inRoom;
      if (!this.walkFreed && K.W.cage) this.stepPrisoner(p, dt, s, ev);
    }
  }
  // 2026-12-11 (Toytown): a group of watchers stand still for good (`off`: the step is done) or watch again
  setOff(ids, off) { for (const H of this.huts) if (ids.includes(H.h.id)) { H.off = !!off; H.watcher.stopped = !!off; if (off) H.squint = false; } }
  // B3: the prisoner back in its cage (caught, or you went away)
  cage() {
    const P = this.prisoner;
    if (this.walkFreed || P.state === 'caged') { P.pick = 0; return; }
    P.state = 'caged'; P.pick = 0; P.trail = []; P.at = null;
    for (const [x, y, z] of this.walk.W.cage.cells) this.set(x, y, z, PROP);
  }
  // B3: the Lantern Walk's ending. Keep still by the cage while Snoozle naps: its lock comes undone; then it follows you; out of the back
  // door = free; his nap over with it still inside = caught
  stepPrisoner(p, dt, s, ev) {
    const P = this.prisoner, C = this.walk.W.cage, pos = p.pos, W = WALK, nap = s.kind === 'nap';
    if (P.state === 'caged') {
      const by = Math.hypot(pos.x - C.x, pos.z - C.z) < 1.45 && Math.abs(pos.y - (this.walk.W.g + 1)) < 0.6;
      if (by && nap && this.speed < 0.6) {
        const was = P.pick; P.pick += dt * this.help.rate('lanternwalk');
        if (was === 0) ev.push({ kind: 'picking', id: W.id });
        if (P.pick >= W.pick) {
          P.state = 'follow'; P.trail = [{ t: this.t, x: C.x, z: C.z }]; P.at = { x: C.x, z: C.z };
          for (const [x, y, z] of C.cells) this.set(x, y, z, B.AIR);
          ev.push({ kind: 'uncaged', id: W.id });
        }
      } else if (P.pick > 0) { if (by && nap) ev.push({ kind: 'fidget', id: W.id }); P.pick = 0; }
      return;
    }
    if (P.state !== 'follow') return;
    P.trail.push({ t: this.t, x: pos.x, z: pos.z });
    while (P.trail.length > 2 && P.trail[1].t <= this.t - W.trail) P.trail.shift();
    const a = P.trail[0]; P.at = { x: a.x, z: a.z };
    if (P.at.x > W.door[0] + 1.3) { this.walkFreed = true; P.state = 'free'; this.help.won('lanternwalk'); ev.push({ kind: 'freed', id: W.id, x: P.at.x, z: P.at.z }); return; }
    const inWalk = pos.x > W.x0 - 3 && pos.x < W.x1 + 4 && pos.z > W.yard[0] - 2 && pos.z < W.room[1] + 3;
    if (s.kind === 'gone') { // his nap is over and it is still in his room: caught
      this.help.miss('lanternwalk'); this.cage(); ev.push({ kind: 'woke', id: W.id });
      if (inWalk) this.spotted(p, [W.start[0], this.walk.W.g + 1, W.start[1], W.start[2]], W.id, ev);
    } else if (!inWalk) this.cage(); // (you went off without it)
  }
  step(p, dt) {
    this.t += dt;
    const ev = this.events; this.events = [];
    this.stepSneak(p, dt, ev);
    this.stepSense(p, dt, ev);
    for (const e of ev) this.counts[e.kind] = (this.counts[e.kind] ?? 0) + 1;
    this.log.push(...ev); if (this.log.length > 96) this.log.splice(0, this.log.length - 96);
    return ev;
  }
  info() {
    const s = this.walk ? this.snoozle() : null;
    return {
      huts: Object.fromEntries(this.huts.map(H => [H.h.id, H.squint ? 'squint' : this.t - H.saw < 1 ? 'seen' : 'watching'])),
      snoozle: s ? { z: +s.z.toFixed(2), kind: s.kind, heading: +s.heading.toFixed(2), gates: this.walk.open.map(Boolean), door: !!this.walk.door, squint: this.walk.squint } : null,
      speed: +this.speed.toFixed(2), echo: this.echo ? +(this.t - this.echo.t).toFixed(2) : null, ready: !this.echo || this.t - this.echo.t >= ECHO.cool,
      bridges: Object.fromEntries(this.bridges.map(B0 => [B0.b.id, { seed: B0.seed, stones: B0.stones.length, dropped: B0.dropT.size }])), lit: this.shown().length, lift: this.seat ? this.seat.L.id : null,
      prisoner: { state: this.prisoner.state, pick: +this.prisoner.pick.toFixed(2) }, walkFreed: this.walkFreed, echoFound: this.echoFound, nook: this.nook() ? [this.nook().x, this.nook().z] : null, help: this.help.info(),
    };
  }
}
