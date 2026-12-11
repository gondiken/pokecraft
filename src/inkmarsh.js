// Owner 2026-12-05 (plans/chapter3-abilities-build.md section 9, "Heal's two places"; ?preview only, Wobbleland): THE INK MARSH, Heal's
// second deeper place. Pure, Node-runnable (wayland.js builds it into the land, its Trials steps MarshRun; tests/waysbots.mjs plays it with
// the real Player). Saved: only `pw:wobble:inkclean` (the marsh is clean for good, wobblelive.js MarshLook).
//
//   On Glowcap Caves' hilltop, along its east edge: a long marsh of the Scribble's ink between two walls of frozen ink (ice nobody grips,
//   higher than wings go), open only at its north end; at the far south end a clean island where a little Rubbit is stuck in an ink blob.
//   * The end (owner 2026-12-05: "after passing that ink marsh is again just a treasure chest? what's the point?"): Rubbit, the eraser
//     bunny, was rubbing out the ink when the Scribble spilled its whole bottle on it. "Heal!" by it (a healer, within INK.palReach, keep
//     still INK.free s) washes it clean: it rubs the whole marsh out (no ink, no geysers, nothing sticky, for good) and joins you.
//   * Inside, the ink hurts your team all the time, even outside fights: owner 2026-12-05 ("why would you set up yet another hp for ink?
//     ... just use the regular HPs that our creatures have. and if all die, we respawn back ... to the beginning of that ink splash area"):
//     it takes your three creatures' REAL HP (each loses its max HP in INK.life s; the HUD's portraits fill with ink as they lose it).
//     The creature you are faints = you hop into the next one that still has HP; all three fainted = a puff back to the marsh's mouth with
//     the team rested (like a lost battle in a Picture World). Leaving the marsh stops the ink; it heals nothing by itself.
//   * The ink is sticky: everyone wades at INK.cap blocks a second (walking, riding, flying), so it takes about a minute to cross, about
//     twice what a clean team lasts.
//   * Heal's ONE rule: the big button "Heal!" (only a healer; anywhere in the marsh) washes the team clean after INK.cast s: every creature
//     that has not fainted is back to its full HP; then your healer needs INK.rest s before it can heal again (its badge refills). A fainted
//     healer heals nobody (you are another creature then). So heal in time, not too early (a wasted heal leaves you waiting) and not too late.
//   * Ink geysers in rows across the marsh bubble (INK.warn s: a dark bubbling ring) and splash (INK.splash s): a splash adds a lot of
//     ink at once (INK.hit). Wait until the one ahead has just splashed, then wade through.
//   * The ink is the real HP, so a team that walks in hurt has less time.
import { B } from './blocks.js';
import { GIANT, STOPS, padOf, inFortAt } from './hurtgiant.js'; // (the way to the marsh is on Mossback's back)
import { WaysHelp } from './wayshelp.js';

// lane: the marsh between its walls (x0..x1 inclusive cells; walls at x0 - 1 and x1 + 1; z0..z1 its walls' run, the south wall z1 + 1;
// walls to `top` all round; owner 2026-12-07: no low part any more, the only door is the rapids);
// ink: where the ink is (z from ink0 to ink1), the clean island after it; mouth: where you start (and are puffed back to); life: s from clean
// to all inky; rest: s between two heals (owner 2026-12-06: 10 -> 7, and the game now says when it is ready again); cast: a heal's washing; pal: Rubbit (stuck in its ink blob), palReach: how close a heal reaches
// it, free: s of keeping still while it is washed, spot: how close you are when you first see it; cap: the sticky ink's speed (blocks a second); rows / cols: the geysers (z middles, x middles), r: a splash's
// radius, high: how high it reaches over the ground, period / warn / splash / hit: each geyser's clock and how much ink a splash adds
export const INK = {
  id: 'inkmarsh', x0: 209, x1: 220, z0: 122, z1: 220, ink0: 124, ink1: 211, y: 21, mouth: [214.5, 122.9], pal: [214.5, 216.5], palReach: 4.5, free: 1.6, spot: 9,
  life: 28, rest: 7, cast: 0.8, clean: 2, cap: 2.0, top: 28,
  rows: Array.from({ length: 14 }, (_, i) => 128.5 + 6 * i), cols: [211, 215, 219], r: 2.0, high: 7, period: 3.4, warn: 1.2, splash: 0.5, hit: 0.3,
};
const SURFACE = 20; // (the hilltop's grass over Glowcap Caves, as hurtgiant.js)
// geyser (i, j)'s next eruption after time t (its own phase) and its state at t: 'still' | 'bubble' (k 0..1) | 'splash' (k 0..1)
export const geyserPhase = (i, j) => (((i * 0.41 + j * 0.27) % 1) + 1) % 1 * INK.period;
export function geyserAt(i, j, t) {
  const P = INK.period, s = ((t - geyserPhase(i, j)) % P + P) % P; // (s = time since its last eruption began)
  if (s < INK.splash) return { st: 'splash', k: s / INK.splash, since: s };
  if (s > P - INK.warn) return { st: 'bubble', k: (s - (P - INK.warn)) / INK.warn, since: s };
  return { st: 'still', k: 0, since: s };
}
// Owner 2026-12-07 ("why can't that river be crossed only with mossback ... so mossback carries us to ink marsh"; then "technically I
// could fly over it ... forced setup"): THE INK RAPIDS, the marsh's only door. Its walls are ice to 28 all round (over the wings' cloud
// ceiling 26; nobody grips ice), and its north end is a thick block of ice with one tunnel through it, where the marsh's ink pours out into
// Mossback's lake. In the tunnel the current carries a swimmer or a wader back out (world.flowAt) and its spray pushes a flier back out
// (world.pushAt): the Frozen Falls' rapids rule (fireice.js), 12 a second, faster than any swimmer. Ink never freezes (things.js kind
// `inkflow`). Mossback, a giant, strong swimmer, swims up it with you on its shell (hurtgiant.js STOPS.land); going out, anyone slides down.
// tunnel: x0..x1 the water, z0..z1 its run (z1 + 1 = the Marsh Landing inside), w the water's top, deep, roof (the first ice over it);
// wall: the ice block round it (to INK.top)
export const RAPIDS = { x0: 211, x1: 217, z0: 112, z1: 121, w: 20, deep: 1, roof: 26, speed: 12, wall: { x0: 208, x1: 223, z0: 112, z1: 121 }, east: { x0: 222, x1: 223 } };
export const inRapids = pos => pos.x >= RAPIDS.x0 && pos.x < RAPIDS.x1 + 1 && pos.z >= RAPIDS.z0 && pos.z < RAPIDS.z1 + 1 && pos.y > RAPIDS.w - RAPIDS.deep && pos.y < RAPIDS.roof + 0.5;
// the push (world.flowAt in the water, world.pushAt in the spray over it): out of the tunnel (north), toward its middle
export const rapidsPush = pos => (inRapids(pos) ? { x: ((RAPIDS.x0 + RAPIDS.x1 + 1) / 2 - pos.x) * 0.6, y: 0, z: -RAPIDS.speed } : null);
// in the marsh's walls (the landing, the lane, the strip behind its end wall), and the guide's way there: null = you are there; out of the
// fort's gate when you are in it; else Mossback's pad at home (it swims you up the rapids)
export const inWalls = pos => pos.x >= INK.x0 && pos.x < INK.x1 + 1 && pos.z >= RAPIDS.z1 + 1 && pos.z < 224 && pos.y < SURFACE + 12;
export function marshWay(pos) {
  if (inWalls(pos)) return null;
  if (inFortAt(pos)) return { x: GIANT.gate.x - 1.5, z: GIANT.z, label: '🐢 Out of the gate' };
  const H = STOPS.home, pad = padOf(H.x, H.z, H.h);
  return { x: pad.x, z: pad.z, label: '🐢 Ride Mossback' };
}
// the marsh's far end (owner 2026-12-07: "why wouldn't the end of the ink marsh be the connection to that dig space?"): once Rubbit is
// free its south wall washes away here (live cells) and steps go down to Scribble Castle's foot (bumpyhills.js STEPS_DOWN, FOOT)
export const EXIT = { x0: 213, x1: 216, z: 221 };
export const exitCells = () => { const out = []; for (let x = EXIT.x0; x <= EXIT.x1; x++) for (let y = SURFACE + 1; y <= INK.top; y++) out.push([x, y, EXIT.z]); return out; };
export const inMarsh = pos => pos.x >= INK.x0 && pos.x < INK.x1 + 1 && pos.z >= INK.ink0 && pos.z < INK.ink1 + 1 && pos.y < SURFACE + 12;
export const inLane = pos => pos.x >= INK.x0 - 1 && pos.x < INK.x1 + 2 && pos.z >= INK.z0 && pos.z < INK.z1 + 2 && pos.y < SURFACE + 12;
// world.stickyAt (player.js): the most you move per second in the ink, or null
export const stickyAt = pos => (inMarsh(pos) ? INK.cap : null);
// on the island by Rubbit (close enough for "Heal!")
export const byPal = pos => pos.z > INK.ink1 + 0.6 && pos.y < SURFACE + 4 && Math.hypot(pos.x - INK.pal[0], pos.z - INK.pal[1]) < INK.palReach;

// The blocks (wayland.js waysLand): levelled to the hilltop, mud, the frozen-ink walls, the clean island. Registers world.marsh (`clean`:
// Rubbit freed; wobbleland.js' world.stickyAt reads it).
export function marshLand(world, put) {
  const I = INK, y0 = SURFACE, x0 = I.x0 - 3, x1 = 223, z0 = I.z0 - 2, z1 = 223;
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    const lane = x >= I.x0 && x <= I.x1 && z >= I.z0 && z <= I.z1, ink = lane && z >= I.ink0 && z <= I.ink1;
    put(x, y0, z, ink ? B.MUD : B.GRASS);
    for (let y = y0 + 1; y <= 32; y++) put(x, y, z, 0);
    const wall = (x === I.x0 - 1 || x === I.x1 + 1) && z >= I.z0 && z <= z1 || z === I.z1 + 1 && x >= I.x0 - 1 && x <= I.x1 + 1; // (the side walls run on to the page's edge: the steps behind the end wall are only reached through it)
    if (wall) for (let y = y0 + 1; y <= I.top; y++) put(x, y, z, B.ICE); // (ice: nobody grips it; to `top` 28, over the wings' cloud ceiling)
  }
  // the ink rapids (owner 2026-12-07): the thick ice block at the marsh's north end with its tunnel, and the strip east of the marsh up to
  // the castle's rock frozen too (no way round). The tunnel's water is `inkflow` (it never freezes: things.js)
  const R = RAPIDS, Wl = R.wall;
  for (let x = Wl.x0; x <= Wl.x1; x++) for (let z = Wl.z0; z <= Wl.z1; z++) for (let y = y0 + 1; y <= I.top; y++) put(x, y, z, B.ICE);
  for (let x = R.east.x0; x <= R.east.x1; x++) for (let z = Wl.z1 + 1; z <= 223; z++) for (let y = y0 + 1; y <= I.top; y++) put(x, y, z, B.ICE);
  world.things ??= new Map();
  for (let x = R.x0; x <= R.x1; x++) for (let z = R.z0; z <= R.z1; z++) {
    put(x, R.w - R.deep, z, B.STONE);
    for (let y = R.w - R.deep + 1; y <= R.w; y++) { put(x, y, z, B.WATER); if (world.inBounds?.(x, y, z)) world.things.set(world.index(x, y, z), { kind: 'inkflow' }); }
    for (let y = R.w + 1; y < R.roof; y++) put(x, y, z, 0);
  }
  world.marsh = { ...I, clean: false }; // (the island's chest is gone: Rubbit is the end now; an old save's opened-chest edit there is dropped)
  (world.colourSpots ??= []).push([(I.x0 + I.x1 + 1) / 2, (I.z0 + I.z1) / 2, 10]);
  return [{ id: I.id, needs: 'heal', box: { x0: I.x0 - 1, x1: I.x1 + 2, y0: y0 - 1, y1: y0 + 10, z0: I.z0 - 3, z1: I.z1 + 2 } }];
}

// The rules, one step after the player moved. -> events [{ kind: 'enter' | 'casting' | 'washed' | 'resting' | 'splash' | 'splashed' |
// 'swap' (the creature you are fainted: you are creature `to` now) | 'fainted' (all three) | 'heavy' | 'spotted' (Rubbit, the first time
// close) | 'freeing' | 'freed' (the marsh is clean) | 'moved' (a freeing spoilt by moving), ... }]
// The team: `teamOf()` -> the creatures whose HP the ink takes ({ hp, maxHp }, changed in place; the game: your three, being.js `squad`),
// `youOf()` -> which of them you are, `swapTo(i)` -> become creature i, `rest(team)` -> after all fainted (the game: full HP). Without them
// (Node bots) the run keeps three of its own with 100 HP.
export class MarshRun {
  constructor(world, set = null) {
    this.w = world; this.set = set; this.t = 0; this.events = []; this.log = []; this.counts = {}; // (set: a live block, LiveCells)
    this.R = world.marsh ?? null;
    this.teamOf = null; this.youOf = null; this.swapTo = null; this.rest = null;
    this.own = [0, 1, 2].map(() => ({ hp: 100, maxHp: 100 })); this.ownYou = 0;
    this.acc = new WeakMap(); // (the part of a point of HP not taken yet: HP stays whole)
    // step E (the gap list of plans/chapter3-main.md section 7): the marsh's rate 'inkmarsh' (wayshelp.js: Easy / Hard and the kind help)
    // runs ONLY the ink's drain (Easy: the ink takes your HP up to 16 % slower, Hard 5 % faster). The geysers stay on the real time: on
    // their own clock a walker who never dodges got lucky with the splashes on Easy AND Hard (tests/waysbots.mjs runMarsh noDodge 3/6 and
    // 2/6), so their rhythm is the same on every level. A heal's wash, its rest and Rubbit's freeing are your creature's: real time too.
    // All three fainted = a miss; reaching the island (or freeing Rubbit) = won. Normal with no misses = bit for bit as before.
    this.help = new WaysHelp();
    this.reset();
  }
  reset() {
    this.casting = null; this.restUntil = -1; this.inside = false; this.hits = new Set(); this.wasIn = false; this.freeing = null;
  }
  // the marsh is clean (Rubbit freed; the game sets it from the saved key): no ink, no geysers, nothing sticky
  get clean() { return !!this.R?.clean; }
  setClean(v) {
    if (this.R) this.R.clean = !!v;
    if (v) { this.casting = null; this.freeing = null; }
    if (this.R && this.set) for (const [x, y, z] of exitCells()) this.set(x, y, z, v ? B.AIR : B.ICE); // (the end wall washed away: the way on to Scribble Castle)
  }
  team() { return this.teamOf?.() ?? this.own; }
  you() { return this.youOf ? this.youOf() : this.ownYou; }
  maxOf(c) { return Math.max(1, typeof c.maxHp === 'function' ? c.maxHp() : c.maxHp ?? 1); }
  // the lowest HP fraction of the creatures that have not fainted (1 = clean), 0 when all fainted
  get meter() { const L = this.team().filter(c => c.hp > 0); return L.length ? Math.min(...L.map(c => c.hp / this.maxOf(c))) : 0; }
  // take `amount` HP (may be fractional: kept until a whole point) from creature c
  hurt(c, amount) {
    if (c.hp <= 0) return;
    const a = (this.acc.get(c) ?? 0) + amount, whole = Math.floor(a);
    this.acc.set(c, a - whole);
    if (whole > 0) c.hp = Math.max(0, c.hp - whole);
  }
  ready() { return !this.casting && this.t >= this.restUntil; }
  restLeft() { return Math.max(0, this.restUntil - this.t); }
  // the big button: "Heal!" anywhere in the marsh for a healer that can heal now. -> { kind, word, anywhere } or null
  aimed(p, abilities) {
    if (this.R && !this.clean && byPal(p.pos)) return (abilities || []).includes('heal') && !this.freeing ? { kind: 'free', word: 'Heal!', anywhere: false, t: Math.hypot(p.pos.x - INK.pal[0], p.pos.z - INK.pal[1]), off: 0 } : null;
    if (!this.R || this.clean || !inMarsh(p.pos) || !(abilities || []).includes('heal') || !this.ready()) return null;
    return { kind: 'wash', word: 'Heal!', anywhere: true, t: 0, off: 0 };
  }
  use(p, abilities) {
    if (this.R && !this.clean && byPal(p.pos)) { // Rubbit: keep still while it is washed (no rest needed: it is the end)
      if (!(abilities || []).includes('heal')) { this.events.push({ kind: 'heavy', what: 'rubbit' }); return true; }
      if (this.freeing) return false;
      this.freeing = { at: this.t + INK.free, x: p.pos.x, z: p.pos.z }; this.events.push({ kind: 'freeing' });
      return true;
    }
    if (!this.R || this.clean || !inMarsh(p.pos)) return false;
    if (!(abilities || []).includes('heal')) { this.events.push({ kind: 'heavy', what: 'marsh' }); return true; }
    if (this.casting) return false;
    if (!this.ready()) { this.events.push({ kind: 'resting', left: this.restLeft() }); return true; }
    this.casting = { at: this.t + INK.cast }; this.events.push({ kind: 'casting' });
    return true;
  }
  step(p, dt) {
    this.t += dt;
    const ev = this.events; this.events = [];
    if (!this.R) return ev;
    const t = this.t, rate = this.help.rate(INK.id), pos = p.pos, here = inMarsh(pos) && !this.clean;
    if (inWalls(pos)) this.inAt = t;
    if (!p.carry && inRapids(pos) && !(t - (this.inAt ?? -9) < 3)) ev.push({ kind: 'rapids' }); // (swept back out on the way in: the words say who can get up; sliding out of the marsh says nothing)
    if (!this.clean && !this.seen && pos.z > INK.ink1 + 0.6 && Math.hypot(pos.x - INK.pal[0], pos.z - INK.pal[1]) < INK.spot) { this.seen = true; ev.push({ kind: 'spotted' }); }
    if (this.freeing) {
      if (Math.hypot(pos.x - this.freeing.x, pos.z - this.freeing.z) > 0.8 || !byPal(pos)) { this.freeing = null; ev.push({ kind: 'moved' }); }
      else if (t >= this.freeing.at) { this.freeing = null; this.setClean(true); this.help.won(INK.id); ev.push({ kind: 'freed' }); }
    }
    if (here && !this.wasIn) ev.push({ kind: 'enter' });
    if (!here && this.wasIn && !this.clean && pos.z > INK.ink1) this.help.won(INK.id); // (across the ink, onto Rubbit's island)
    this.wasIn = here;
    const team = this.team();
    if (this.casting && t >= this.casting.at) {
      this.casting = null; this.restUntil = t + INK.rest;
      for (const c of team) if (c.hp > 0) { c.hp = this.maxOf(c); this.acc.set(c, 0); }
      ev.push({ kind: 'washed' });
    }
    if (here && !this.casting && this.restUntil > 0 && t >= this.restUntil && t - dt < this.restUntil) ev.push({ kind: 'ready' }); // (owner 2026-12-06: say it is back)
    if (!here) return this.done(ev);
    for (const c of team) this.hurt(c, this.maxOf(c) * (rate === 1 ? dt : dt * rate) / INK.life);
    // the geysers: a splash on you adds ink (once a splash)
    const r = INK.r + 0.3;
    INK.rows.forEach((z, i) => {
      if (Math.abs(pos.z - z) > r) return;
      INK.cols.forEach((x, j) => {
        if (Math.hypot(pos.x - x, pos.z - z) > r || pos.y > SURFACE + 1 + INK.high) return;
        const g = geyserAt(i, j, t);
        if (g.st !== 'splash') return;
        const id = `${i},${j},${Math.floor((t - geyserPhase(i, j)) / INK.period)}`;
        if (this.hits.has(id)) return;
        this.hits.add(id); for (const c of team) this.hurt(c, this.maxOf(c) * INK.hit);
        ev.push({ kind: 'splashed', x: pos.x, y: pos.y, z: pos.z });
      });
    });
    if (this.hits.size > 64) this.hits = new Set([...this.hits].slice(-16));
    const living = team.map((c, i) => (c.hp > 0 ? i : -1)).filter(i => i >= 0);
    if (!living.length) { // all three fainted: back to the mouth, rested
      p.pos.set(INK.mouth[0], INK.y, INK.mouth[1]); p.vel?.set?.(0, 0, 0); p.yaw = Math.PI; p.climbing = false; p.carry = null;
      if (this.rest) this.rest(team); else for (const c of team) c.hp = this.maxOf(c);
      for (const c of team) this.acc.set(c, 0);
      this.help.miss(INK.id);
      ev.push({ kind: 'fainted' });
      this.reset(); this.wasIn = false;
    } else if (team[this.you()] && team[this.you()].hp <= 0) { // the creature you are fainted: into the next one with HP
      const y = this.you(), to = living.find(i => i > y) ?? living[0];
      if (this.casting) this.casting = null;
      if (this.swapTo) this.swapTo(to); else this.ownYou = to;
      ev.push({ kind: 'swap', from: y, to });
    }
    return this.done(ev);
  }
  done(ev) {
    for (const e of ev) this.counts[e.kind] = (this.counts[e.kind] ?? 0) + 1;
    this.log.push(...ev); if (this.log.length > 96) this.log.splice(0, this.log.length - 96);
    return ev;
  }
  // tests: every creature at fraction f of its HP (the one you are at `youF`)
  setAll(f, youF = f) { this.team().forEach((c, i) => { c.hp = Math.max(1, Math.round(this.maxOf(c) * (i === this.you() ? youF : f))); this.acc.set(c, 0); }); }
  info() { return { clean: this.clean, freeing: !!this.freeing, meter: +this.meter.toFixed(3), hp: this.team().map(c => c.hp), you: this.you(), casting: !!this.casting, rest: +this.restLeft().toFixed(2), ready: this.ready(), inMarsh: this.wasIn, help: this.help.info() }; }
}
