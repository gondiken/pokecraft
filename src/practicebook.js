// Overnight 2026-12-05 (A1, owner: "about 110 x 110 is fine"): THE PRACTICE BOOK. Pure, no imports (every place file reads it).
// Wobbleland's ability places are packed into ONE fenced, coloured book on the south strip of the new land, like a puzzle game's test
// chambers: one skill place and one small natural spot per ability along one path, a sign with the ability's badge at each station
// (wobblelive.js `BookSigns`), 3-6 blocks of grass between neighbours. The old Practice Pages (the first page's north band and middle)
// became Doodle Downs, plain wobbly main-game land (wobbleland.js region `downs`).
//
// ONE ORIGIN PER PLACE: `PLACE_AT[id]` = where the place's own anchor stands now (the anchor is named in its file, beside its data:
// `placed(id, HOME, data, spec)`). Every place keeps its layout, rules and timings exactly; only the whole place moved. The Cloud Stairs'
// group (the stairs, the platform, the tumble bridge, the sky bridge, the clock span) moves as one: they hang together.
//
// A player who has not yet walked out of the book arrives at its entrance through the Paper Door (realms.js REALMS.wobble `arrival`);
// leaving it (only through a gate) saves `PRACTICED`, and from then on you arrive at Inkpot Camp as before.

export const BOOK = {
  x0: 36, x1: 187, z0: 224, z1: 303,      // the fence stands on the border cells (inside the page's south strip; A2's Bumpy Hills is x 224+)
  entry: [40.5, 11, 236.5, Math.PI],      // where a first-timer arrives: inside the north-west corner, looking south down the first row
  name: 'Practice Book',
};
export const PRACTICED = 'pw:wobble:practiced'; // saved (in `beaten`) the first time you walk out of the book
export const inBook = (x, z) => x >= BOOK.x0 && x <= BOOK.x1 && z >= BOOK.z0 && z <= BOOK.z1;

// Each place's anchor now (x, z). The comment says which point of the place it is (its file's HOME).
export const PLACE_AT = {
  // north row (z 226..240), west to east
  crag1: [42, 230],          // wayland.js SPOTS crag1 (x, z)                     Climb's natural spot
  driptower: [60, 232],      // wayland.js SHAFT (x, z)                           Climb
  cloud1: [75, 232],         // wayland.js SPOTS cloud1 (x, z)                    Fly
  falls: [87, 228],          // fireice.js FALLS (x, z)                           Freeze
  thicket1: [113, 228],      // fireice.js THICKETS thicket1                      Burn's natural spot
  cracked1: [124, 227],      // slipthrough.js CRACKED cracked1                   Squeeze's natural spot
  pencil1: [135, 228],       // slipthrough.js PENCIL pencil1                     Pass's natural spot
  bud1: [149, 228],          // growheal.js BUDS bud1                             Heal's natural spot
  burrow: [160, 228],        // charm.js HUTS burrow (the mole)                   Charm's natural spot
  hut1: [170, 227],          // sneaksense.js HUTS hut1                           Sneak's natural spot
  rapids1: [183, 239],       // fireice.js RAPIDS rapids1 (x, z0)                 Freeze's natural spot
  // second row (z 241..258)
  pen1: [41, 245],           // liftrewind.js PENS pen1                           Lift's natural spot
  glassmaze: [56, 244],      // liftrewind.js MAZE (x0, z)                        Lift
  cave1: [79, 241],          // earthworks.js CAVES cave1                         Push's natural spot
  goatlane: [110, 248],      // charm.js LANE (x0, z)                             Charm
  sky: [142, 251],           // zapsprint.js SKY.stairs (x, z): the Cloud Stairs' group (Zap / Sprint / Rewind's natural spots)
  echopath: [39, 256],       // sneaksense.js ECHOES echopath lift (x, z)         Sense
  // third row (z 258..292)
  smudge: [42, 263],         // slipthrough.js SMUDGE (x0, z0)                    Pass
  lanternwalk: [63, 261],    // sneaksense.js WALK (x0, yard[0])                  Sneak
  run: [78, 262],            // slipthrough.js RUN (x, z0)                        Squeeze
  burrowrun: [86, 260],      // burrowrun.js BURROW (x0, z0)                      Dig
  clockbridge: [105, 260],   // liftrewind.js BRIDGE (stairs.x0, z0)              Rewind
  sluice: [114, 268],        // sluice.js SLUICE.pond (x0, z0)                    Swim
  digpatch: [147, 265],      // earthworks.js DIG_PATCH (x0, z0)                  Dig
  garden: [162, 265],        // earthworks.js GARDEN (x0, z0)                     Push
  mound1: [179, 265],        // earthworks.js MOUNDS mound1                       Dig's natural spot
  echo1: [84, 290],          // sneaksense.js ECHOES echo1 lift (x, z)            Sense's natural spot
  tunnel: [159, 284],        // fireice.js TUNNEL (x0, z)                         Burn
  // south row (z 290..302)
  sunsteps: [161, 296],      // growheal.js STEPS (flowers[0].x, z)               Heal
  spark: [111, 296],         // zapsprint.js GATE (x0, z)                         Zap (and the lane: Sprint)
  tumblerun: [67, 300],      // zapsprint.js TUMBLES tumblerun from (x, z)        Sprint
};

// Owner 2026-12-06: each skill place's name (its sign and its "Where to go" row); a natural spot's sign shows only its ability.
export const PLACE_NAMES = {
  burrowrun: 'Burrow Run', glassmaze: 'Glass Maze', clockbridge: 'Clock Bridge', goatlane: 'Goat Lane', lanternwalk: 'Lantern Walk',
  echopath: 'Echo Path', sunsteps: 'Sunflower Steps', sluice: 'Sluice Gate', driptower: 'Drip Tower', digpatch: 'Warm-or-Cold Dig',
  garden: 'Ball Garden', tunnel: 'Bramble Tunnel', falls: 'Frozen Falls', run: 'Boulder Run', smudge: 'Sliding Smudge',
  sparklane: 'Spark Gate', tumblerun: 'Tumble Run',
};

// The book's gates (a 3-wide gap under a rainbow arch; `out` = the way out). `camp` is the big one: 5 wide, north toward Inkpot Camp.
export const BOOK_GATES = [
  { id: 'camp', x: 103, z: BOOK.z0, out: [0, -1], half: 2 },
  // (owner 2026-12-07: the east gate is gone: the page ends east of the book now)
];

// A place's shift: PLACE_AT[id] - its old anchor `home`.
export function shiftOf(id, home) {
  const at = PLACE_AT[id];
  if (!at) throw new Error(`practicebook: no PLACE_AT for ${id}`);
  return [at[0] - home[0], at[1] - home[1]];
}
const X_KEYS = ['x', 'x0', 'x1'], Z_KEYS = ['z', 'z0', 'z1'];
// Moves a place's data by (dx, dz), in place, and returns it. Numbers under x / x0 / x1 move by dx, z / z0 / z1 by dz (at any depth);
// spec.xz: keys holding an [x, z, ...] pair (or a list of pairs); spec.xs / spec.zs: keys holding a number or a list of numbers that are
// x's / z's; spec.skip: keys never touched (a y, a size, a grid index).
export function moveBy(obj, dx, dz, spec = {}) {
  const xs = new Set([...X_KEYS, ...(spec.xs || [])]), zs = new Set([...Z_KEYS, ...(spec.zs || [])]), xz = new Set(spec.xz || []), skip = new Set(spec.skip || []);
  const pair = p => (Array.isArray(p) && typeof p[0] === 'number' ? [p[0] + dx, p[1] + dz, ...p.slice(2)] : p);
  const walk = o => {
    if (Array.isArray(o)) { o.forEach(walk); return; }
    if (!o || typeof o !== 'object') return;
    for (const k of Object.keys(o)) {
      if (skip.has(k)) continue;
      const v = o[k];
      if (xz.has(k) && Array.isArray(v)) { o[k] = Array.isArray(v[0]) ? v.map(pair) : pair(v); continue; }
      const by = xs.has(k) ? dx : zs.has(k) ? dz : null;
      if (by != null && typeof v === 'number') { o[k] = v + by; continue; }
      if (by != null && Array.isArray(v) && typeof v[0] === 'number') { o[k] = v.map(n => n + by); continue; }
      walk(v);
    }
  };
  walk(obj);
  return obj;
}
// The one call each place file makes: its data moved from its old anchor `home` to PLACE_AT[id].
export const placed = (id, home, obj, spec) => { const [dx, dz] = shiftOf(id, home); return moveBy(obj, dx, dz, spec); };

// The station signs (pure, built once per world): one post with the ability's badge beside every place in the book, on open ground just
// outside the place (never on its blocks, never on the fence, never a step from another sign). A sky place's sign stands under where it
// starts. `air(id)` = is that block air (the caller passes it: no imports here). -> [{ id, needs, x, y, z, yaw }] (x, z = the cell's middle,
// y = the ground's top, yaw = the board faces the place's middle).
export function signSpots(world, air) {
  if (world.signSpots) return world.signSpots;
  const out = [], places = (world.needPlaces || []).filter(p => inBook(Math.floor((p.box.x0 + p.box.x1) / 2), Math.floor((p.box.z0 + p.box.z1) / 2)));
  const inside = (x, z, b) => x >= Math.floor(b.x0) && x <= Math.ceil(b.x1) && z >= Math.floor(b.z0) && z <= Math.ceil(b.z1);
  const low = p => p.box.y0 <= (world.ground[Math.floor((p.box.x0 + p.box.x1) / 2) + Math.floor((p.box.z0 + p.box.z1) / 2) * world.W] ?? 0) + 6;
  const ok = (x, z) => {
    if (x <= BOOK.x0 + 1 || x >= BOOK.x1 - 1 || z <= BOOK.z0 + 1 || z >= BOOK.z1 - 1) return false; // (not on the fence, nor right inside it)
    const g = world.ground[x + z * world.W];
    if (air(world.get(x, g, z)) || world.get(x, g, z) === 5) return false; // (on firm ground: 5 = water)
    for (let k = 1; k <= 3; k++) if (!air(world.get(x, g + k, z))) return false;
    if (places.some(q => low(q) && inside(x, z, q.box))) return false;
    if (BOOK_GATES.some(G => Math.abs(x - G.x) + Math.abs(z - G.z) < 5)) return false;
    return !out.some(s => Math.hypot(s.x - x - 0.5, s.z - z - 0.5) < 2.5);
  };
  for (const p of places) {
    const b = p.box, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    let best = null;
    for (let r = 1; r <= 4 && !best; r++) {
      for (let x = Math.floor(b.x0) - r; x <= Math.ceil(b.x1) + r; x++) for (let z = Math.floor(b.z0) - r; z <= Math.ceil(b.z1) + r; z++) {
        const edge = Math.max(Math.floor(b.x0) - x, x - Math.ceil(b.x1), Math.floor(b.z0) - z, z - Math.ceil(b.z1));
        if (edge !== r || !ok(x, z)) continue;
        const d = Math.hypot(x + 0.5 - cx, z + 0.5 - cz) + (z < cz ? 0 : 0.01); // (nearest to its middle; the north side first in a tie)
        if (!best || d < best.d) best = { x, z, d };
      }
    }
    if (!best) continue;
    const x = best.x + 0.5, z = best.z + 0.5;
    out.push({ id: p.id, needs: p.needs, x, y: world.ground[best.x + best.z * world.W] + 1, z, yaw: Math.atan2(cx - x, cz - z) + Math.PI });
  }
  return (world.signSpots = out);
}
