// Crafting, the Wizard's Workshop (owner 2026-12-11, plans/crafting.md v2): the pure rules. Node-runnable, no imports.
//
// The one rule (plans/crafting.md section 1): crafting never helps you past a challenge. It makes only two kinds of things now:
// your own Capture Cubes (a look only: the catch chance is the usual one) and Picture World blocks to build with in the main world.
//
// Save field `craft` (cleaned by loadCraft): { pouch: { thingId: n }, lesson: bool, designs: [design + { n }], use: index | -1,
// souvenirsGiven: bool, wardrobe: [accessory id], backdrops: [backdrop id], statues: [cleanStatue] } (owner 2026-12-13: finishes,
// accessories, more home blocks, statues, photo backdrops, treats). A creature caught in one of your cubes keeps that cube's look as `c.cube` (cleanLook).

/* ---- things you collect (ids append-only: they are saved) ---- */
export const PAINT_IDS = ['paint_r', 'paint_y', 'paint_b'];
export const THINGS = {};
export const addThing = (id, def) => { THINGS[id] = { id, ...def }; };
addThing('paint_r', { icon: '🔴', name: 'Red paint', where: 'Pop scribble bugs and clear scribble patches in Wobbleland.', hex: 0xe13c3c });
addThing('paint_y', { icon: '🟡', name: 'Yellow paint', where: 'Pop scribble bugs and clear scribble patches in Wobbleland.', hex: 0xf0c828 });
addThing('paint_b', { icon: '🔵', name: 'Blue paint', where: 'Pop scribble bugs and clear scribble patches in Wobbleland.', hex: 0x3c6edc });
addThing('gold', { icon: '🪙', name: 'Gold nugget', where: 'Break gold ore in your world.' });

// One souvenir per Picture World (never star-shaped: only the Wizard's star is a star). id = 'sv_' + the PICTURE_WORLDS id.
export const SOUVENIRS = {
  house: ['🍪', 'Giant crumb'], pirate: ['🪙', 'Pirate coin'], race: ['🛞', 'Rubber tyre'], stadium: ['👟', 'Bootlace'],
  portal: ['🌀', 'Swirl spark'], fair: ['🍭', 'Candyfloss'], doors: ['🎀', 'Party ribbon'], doodle: ['✏️', 'Pencil shavings'],
  atlantis: ['🐚', 'Glow scale'], castle: ['🧲', 'Horseshoe'], bubble: ['🧼', 'Bar of soap'], gravity: ['✨', 'Stardust'],
  mirror: ['🪞', 'Mirror shard'],
};
export const svId = world => `sv_${world}`;
for (const [w, [icon, name]] of Object.entries(SOUVENIRS)) addThing(svId(w), { icon, name, world: w, where: 'Win a rematch against this world\'s Boss, or play its games again just for fun.' });
export const SOUVENIR = { boss: 3, fun: 1, starred: 3 }; // a Boss win (first or rematch), a for-fun round, and once for every star you held when the workshop opened

/* ---- the pouch ---- */
export const POUCH_MAX = 999;
export function pouchAdd(craft, id, n = 1) {
  if (!THINGS[id] || !(n > 0)) return 0;
  const was = craft.pouch[id] || 0;
  craft.pouch[id] = Math.min(POUCH_MAX, was + Math.floor(n));
  return craft.pouch[id] - was;
}
export const pouchHas = (craft, need) => Object.entries(need).every(([id, n]) => (craft.pouch[id] || 0) >= n);
export function pouchTake(craft, need) {
  if (!pouchHas(craft, need)) return false;
  for (const [id, n] of Object.entries(need)) { craft.pouch[id] -= n; if (!craft.pouch[id]) delete craft.pouch[id]; }
  return true;
}

/* ---- paint from the colour of a patch or a bug: its nearest primaries (a mixed colour gives both) ---- */
export function paintsOfHex(hex) {
  const r = (hex >> 16) & 255, g = (hex >> 8) & 255, b = hex & 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  if (max - min < 30) return ['paint_r', 'paint_y', 'paint_b']; // grey or brown-ish: a bit of each
  let h = 0;
  if (max === r) h = ((g - b) / (max - min) + 6) % 6; else if (max === g) h = (b - r) / (max - min) + 2; else h = (r - g) / (max - min) + 4;
  h *= 60;
  if (h < 20 || h >= 330) return ['paint_r'];
  if (h < 45) return ['paint_r', 'paint_y'];         // orange
  if (h < 75) return ['paint_y'];
  if (h < 165) return ['paint_y', 'paint_b'];         // green
  if (h < 255) return ['paint_b'];
  return ['paint_r', 'paint_b'];                      // purple and pink
}
export const PAINT_GAIN = { patch: 5, bug: 1 }; // a cleared patch the first time splashes 5 drops (split over its primaries), a popped bug 1

/* ---- your own Capture Cubes ---- */
// Colours (ids append-only: a design saves indices). `cost` = the paint drops it takes (white, grey and black are free).
export const CUBE_COLOURS = [
  { name: 'White', hex: 0xf2f2f2, cost: [] },
  { name: 'Black', hex: 0x2a2a30, cost: [] },
  { name: 'Grey', hex: 0x9aa4ae, cost: [] },
  { name: 'Red', hex: 0xe33b3b, cost: ['paint_r'] },
  { name: 'Orange', hex: 0xff963c, cost: ['paint_r', 'paint_y'] },
  { name: 'Yellow', hex: 0xf0c828, cost: ['paint_y'] },
  { name: 'Green', hex: 0x50aa46, cost: ['paint_y', 'paint_b'] },
  { name: 'Blue', hex: 0x3c6edc, cost: ['paint_b'] },
  { name: 'Purple', hex: 0x8c46b4, cost: ['paint_r', 'paint_b'] },
  { name: 'Brown', hex: 0xa08250, cost: ['paint_r', 'paint_y', 'paint_b'] },
  { name: 'Pink', hex: 0xffafdc, cost: ['paint_r'] },
  { name: 'Sky Blue', hex: 0x96dceb, cost: ['paint_b'] },
];
export const PATTERNS = ['Plain', 'Stripes', 'Dots', 'Checks', 'Zigzag', 'Hearts']; // append-only
export const STICKERS = ['None', 'Heart', 'Moon', 'Bolt', 'Leaf', 'Flame', 'Drop', 'Flower', 'Paw', 'Smile', 'My guardian']; // append-only
export const GUARDIAN_STICKER = 10;
// Finishes (owner 2026-12-13, recipe 1): a shine over the whole cube, and its creature pops out of it in a burst of the cube's colours.
// Append-only (a design saves the index). `cost` is added to the design's cost.
export const FINISHES = [
  { name: 'None', cost: {} },
  { name: 'Glitter', cost: { gold: 1 } },
  { name: 'Glow', cost: { paint_y: 1, paint_b: 1 } },
  { name: 'Gold', cost: { gold: 2 } },
  { name: 'Rainbow', cost: { paint_r: 1, paint_y: 1, paint_b: 1 } },
];
// A design: top half, bottom half, band (colour indices), pattern (on both halves, in the band's colour), sticker (on the button).
export const PLAIN = Object.freeze({ top: 3, bottom: 0, band: 1, pattern: 0, sticker: 0 }); // the Wizard's own first cube: red over white
export const CUBE_MAKE = { gold: 1, makes: 3, designs: 6 }; // 1 gold nugget + the colours' paint -> 3 cubes; up to 6 saved designs

const idx = (v, n, d) => (Number.isInteger(v) && v >= 0 && v < n ? v : d);
// a cube's look, cleaned (junk -> the plain cube's parts)
export function cleanLook(d) {
  if (!d || typeof d !== 'object') return null;
  return {
    top: idx(d.top, CUBE_COLOURS.length, PLAIN.top), bottom: idx(d.bottom, CUBE_COLOURS.length, PLAIN.bottom), band: idx(d.band, CUBE_COLOURS.length, PLAIN.band),
    pattern: idx(d.pattern, PATTERNS.length, 0), sticker: idx(d.sticker, STICKERS.length, 0),
    ...(idx(d.finish, FINISHES.length, 0) ? { finish: d.finish } : {}), // (no finish = no key: a look from before finishes stays the same)
  };
}
export const sameLook = (a, b) => !!a && !!b && ['top', 'bottom', 'band', 'pattern', 'sticker'].every(k => a[k] === b[k]) && (a.finish || 0) === (b.finish || 0);
// (a finish adds `.f<n>`; a look without one keeps its old key)
export const lookKey = d => (d ? `${d.top}.${d.bottom}.${d.band}.${d.pattern}.${d.sticker}${d.finish ? `.f${d.finish}` : ''}` : 'plain');
// The paint a design takes: one drop of each primary in each distinct colour it uses, plus the gold.
export function designCost(d) {
  const need = { gold: CUBE_MAKE.gold };
  for (const c of new Set([d.top, d.bottom, d.band])) for (const p of CUBE_COLOURS[c]?.cost || []) need[p] = (need[p] || 0) + 1;
  for (const [p, n] of Object.entries(FINISHES[d.finish || 0]?.cost || {})) need[p] = (need[p] || 0) + n;
  return need;
}

/* ---- Picture World blocks for home (main world only). block: a name in B (blocks.js), looked up by the caller ---- */
// world: the souvenir it needs; n: how many blocks one make gives. Ids append-only (they are the recipe's name in the save's `known`).
export const BLOCK_RECIPES = [
  { id: 'hedge', block: 'HEDGE', world: 'castle', paint: ['paint_y', 'paint_b'], n: 8 },
  { id: 'mirror', block: 'MIRROR_PANE', world: 'mirror', paint: ['paint_y'], n: 4 },
  { id: 'foam', block: 'FOAM', world: 'bubble', paint: ['paint_b'], n: 8 },
  { id: 'stargrass', block: 'STAR_GRASS', world: 'gravity', paint: ['paint_y', 'paint_b'], n: 8 },
  { id: 'trampoline', block: 'TRAMPOLINE', world: 'fair', paint: ['paint_r'], n: 2 },
  { id: 'bounce', block: 'BOUNCE', world: 'portal', paint: ['paint_y', 'paint_b'], n: 4 },
];
// each Picture World's own wool colour (WOOL[type] in blocks.js)
export const WORLD_WOOL = {
  house: 'tiny', pirate: 'pirate', race: 'racer', stadium: 'ball', portal: 'portal', fair: 'funfair', doors: 'surprise',
  doodle: 'doodle', atlantis: 'atlantis', castle: 'knight', bubble: 'bubble', gravity: 'gravity', mirror: 'mirror',
};
for (const [w, wool] of Object.entries(WORLD_WOOL)) BLOCK_RECIPES.push({ id: `wool_${w}`, wool, world: w, paint: [], n: 8 });
// Owner 2026-12-13 (recipe 3): more home blocks, each an existing Picture World block (no new ids are left), grouped by world.
for (const [id, block, world, paint, n] of [
  ['cookie', 'COOKIE', 'house', ['paint_y'], 8], ['wallpaper', 'WALLPAPER', 'house', ['paint_r'], 8], ['cupboard', 'CUPBOARD', 'house', [], 8],
  ['hull', 'HULL', 'pirate', [], 8], ['deck', 'DECK', 'pirate', [], 8], ['palmlog', 'PALM_LOG', 'pirate', [], 8], ['palmleaves', 'PALM_LEAVES', 'pirate', ['paint_y', 'paint_b'], 8], ['shellsand', 'SHELL_SAND', 'pirate', [], 8],
  ['checker', 'CHECKER', 'race', [], 8], ['tyrewall', 'TYRE_WALL', 'race', ['paint_r'], 8],
  ['courtfloor', 'COURT_FLOOR', 'stadium', ['paint_y'], 8], ['standseat', 'STAND_SEAT', 'stadium', ['paint_b'], 8], ['pitchlight', 'PITCH_LIGHT', 'stadium', ['paint_y'], 4],
  ['swirlstone', 'SWIRL_STONE', 'portal', [], 8], ['swirlpaint', 'SWIRL_PAINT', 'portal', ['paint_r', 'paint_b'], 8], ['swirlcloud', 'SWIRL_CLOUD', 'portal', [], 8], ['glowpuff', 'GLOW_PUFF', 'portal', ['paint_y'], 4],
  ['candystripe', 'CANDY_STRIPE', 'fair', ['paint_r'], 8], ['marquee', 'MARQUEE', 'fair', ['paint_y'], 4], ['fairfloor', 'FAIR_FLOOR', 'fair', [], 8],
  ['giftwall', 'GIFT_WALL', 'doors', ['paint_r'], 8], ['partyfloor', 'PARTY_FLOOR', 'doors', [], 8], ['present', 'PRESENT', 'doors', ['paint_b'], 4], ['cake', 'CAKE', 'doors', ['paint_r', 'paint_y'], 4],
  ['paper', 'DO_PAPER', 'doodle', [], 8], ['ink', 'DO_INK', 'doodle', [], 8], ['binding', 'DO_BINDING', 'doodle', ['paint_r'], 8],
  ['atbrick', 'AT_BRICK', 'atlantis', [], 8], ['mosaic', 'AT_MOSAIC', 'atlantis', ['paint_b'], 8], ['column', 'AT_COLUMN', 'atlantis', [], 8], ['coral', 'AT_RIM_CORAL', 'atlantis', ['paint_r'], 8],
  ['fizzwall', 'FIZZ_WALL', 'bubble', ['paint_b'], 8], ['planetrock', 'PLANET_ROCK', 'gravity', [], 8],
]) BLOCK_RECIPES.push({ id, block, world, paint, n });
export const recipeNeed = r => { const need = { [svId(r.world)]: 1 }; for (const p of r.paint) need[p] = (need[p] || 0) + 1; return need; };

/* ---- creature accessories (owner 2026-12-13, recipe 2): a look only, worn on the head. Made once, yours for good (`wardrobe`). ---- */
// Ids append-only (a creature saves `c.wear` = an id). cost: souvenirs of its world.
export const ACCESSORIES = [
  { id: 'crown', icon: '👑', name: 'Crown', world: 'castle', n: 2 },
  { id: 'piratehat', icon: '🏴‍☠️', name: 'Pirate hat', world: 'pirate', n: 2 },
  { id: 'partyhat', icon: '🥳', name: 'Party hat', world: 'doors', n: 2 },
  { id: 'bow', icon: '🎀', name: 'Bow', world: 'fair', n: 2 },
  { id: 'tophat', icon: '🎩', name: 'Top hat', world: 'mirror', n: 2 },
  { id: 'cap', icon: '🧢', name: 'Sports cap', world: 'stadium', n: 2 },
  { id: 'chefhat', icon: '👨‍🍳', name: 'Chef hat', world: 'house', n: 2 },
  { id: 'propeller', icon: '🌀', name: 'Propeller cap', world: 'portal', n: 2 },
  { id: 'flowers', icon: '🌼', name: 'Flower crown', world: 'doodle', n: 2 },
  { id: 'bandana', icon: '🧣', name: 'Bandana', world: 'race', n: 2 },
];
export const accessoryOf = id => ACCESSORIES.find(a => a.id === id) || null;
export const accessoryNeed = a => ({ [svId(a.world)]: a.n });
export const cleanWear = w => (typeof w === 'string' && accessoryOf(w) ? w : null);

/* ---- creature tints (owner 2026-12-13, recipe 7): a treat brings a REGULAR creature in another colour. Same species, stats,
   Book entry, where and when it appears: only its colour. `c.tint` = a CUBE_COLOURS index from TINTS. ---- */
export const TINTS = [3, 4, 5, 6, 7, 8, 10, 11]; // red, orange, yellow, green, blue, purple, pink, sky blue
export const cleanTint = t => (TINTS.includes(t) ? t : null);
export const treatId = t => `treat_${t}`;
for (const t of TINTS) addThing(treatId(t), { icon: '🍬', name: `${CUBE_COLOURS[t].name} treat`, tint: t, hex: CUBE_COLOURS[t].hex, where: 'Make it in the Workshop.' });
export const treatNeed = t => { const need = {}; for (const p of CUBE_COLOURS[t].cost) need[p] = (need[p] || 0) + 1; return need; };
export const TREAT = { wait: 60, every: 2 }; // a treat put down waits up to 60 s; a visitor is tried every 2 s (the usual spawn rules)

/* ---- Picture World photo backdrops (owner 2026-12-13, recipe 6): made once, yours for good (`backdrops`). ids = photoshots.js BACKDROPS ids ---- */
export const BACKDROP_RECIPES = [
  { id: 'castle', world: 'castle' }, { id: 'fair', world: 'fair' }, { id: 'planets', world: 'gravity' }, { id: 'mirror', world: 'mirror' },
  { id: 'bubble', world: 'bubble' }, { id: 'pirate', world: 'pirate' }, { id: 'atlantis', world: 'atlantis' }, { id: 'party', world: 'doors' },
  { id: 'sketch', world: 'doodle' }, { id: 'house', world: 'house' }, { id: 'race', world: 'race' }, { id: 'stadium', world: 'stadium' }, { id: 'portal', world: 'portal' },
];
export const backdropNeed = r => ({ [svId(r.world)]: 2 });

/* ---- statues (owner 2026-12-13, recipe 5): a stone or gold statue of a creature you caught, set up in your own world ---- */
export const STATUE = { stone: { gold: 1 }, gold: { gold: 3 }, max: 24 };
const num = v => (typeof v === 'number' && Number.isFinite(v) ? v : null);
export function cleanStatue(s) {
  if (!s || typeof s !== 'object' || typeof s.species !== 'string' || !s.species) return null;
  const x = num(s.x), y = num(s.y), z = num(s.z);
  if (x == null || y == null || z == null) return null;
  return {
    species: s.species, kind: s.kind === 'gold' ? 'gold' : 'stone', x, y, z, yaw: num(s.yaw) ?? 0,
    paint: s.paint ?? null, tint: cleanTint(s.tint), wear: cleanWear(s.wear), name: typeof s.name === 'string' ? s.name.slice(0, 24) : '',
  };
}

/* ---- the save ---- */
export function newCraft() { return { pouch: {}, lesson: false, designs: [], use: -1, souvenirsGiven: false, seen: false, wardrobe: [], backdrops: [], statues: [] }; }
export function loadCraft(saved) {
  const out = newCraft();
  if (!saved || typeof saved !== 'object') return out;
  for (const [id, n] of Object.entries(saved.pouch || {})) if (THINGS[id] && Number.isInteger(n) && n > 0) out.pouch[id] = Math.min(POUCH_MAX, n);
  out.lesson = saved.lesson === true;
  out.seen = saved.seen === true;
  out.souvenirsGiven = saved.souvenirsGiven === true;
  out.designs = (Array.isArray(saved.designs) ? saved.designs : []).slice(0, CUBE_MAKE.designs).map(d => {
    const look = cleanLook(d);
    return look && { ...look, n: Number.isInteger(d.n) && d.n > 0 ? Math.min(POUCH_MAX, d.n) : 0 };
  }).filter(Boolean);
  out.use = Number.isInteger(saved.use) && saved.use >= 0 && saved.use < out.designs.length ? saved.use : -1;
  out.wardrobe = [...new Set((Array.isArray(saved.wardrobe) ? saved.wardrobe : []).filter(cleanWear))];
  out.backdrops = [...new Set((Array.isArray(saved.backdrops) ? saved.backdrops : []).filter(id => BACKDROP_RECIPES.some(r => r.id === id)))];
  out.statues = (Array.isArray(saved.statues) ? saved.statues : []).map(cleanStatue).filter(Boolean).slice(0, STATUE.max);
  return out;
}

// Make cubes of a design: takes the cost, adds `makes` cubes to that design (a new one if it is not saved yet; at most CUBE_MAKE.designs:
// then the one with fewest cubes left is replaced). -> the design's index, or -1 when the pouch has too little.
export function makeCubes(craft, look) {
  const d = cleanLook(look);
  if (!d || !pouchTake(craft, designCost(d))) return -1;
  let i = craft.designs.findIndex(x => sameLook(x, d));
  if (i < 0) {
    if (craft.designs.length >= CUBE_MAKE.designs) {
      i = craft.designs.reduce((best, x, k) => (x.n < craft.designs[best].n ? k : best), 0);
      craft.designs[i] = { ...d, n: 0 };
    } else { craft.designs.push({ ...d, n: 0 }); i = craft.designs.length - 1; }
  }
  craft.designs[i].n = Math.min(POUCH_MAX, craft.designs[i].n + CUBE_MAKE.makes);
  craft.use = i;
  return i;
}
// The cube a battle throws: your chosen design while you have any, else a plain one (null).
export function cubeToThrow(craft) { const d = craft?.designs?.[craft.use]; return d && d.n > 0 ? d : null; }

// Make once and keep: an accessory or a backdrop. -> true when made (false: already yours, unknown, or too little in the pouch)
export function makeAccessory(craft, id) {
  const a = accessoryOf(id);
  if (!a || craft.wardrobe.includes(id) || !pouchTake(craft, accessoryNeed(a))) return false;
  craft.wardrobe.push(id); return true;
}
export function makeBackdrop(craft, id) {
  const r = BACKDROP_RECIPES.find(q => q.id === id);
  if (!r || craft.backdrops.includes(id) || !pouchTake(craft, backdropNeed(r))) return false;
  craft.backdrops.push(id); return true;
}
export function makeTreat(craft, t) {
  if (cleanTint(t) == null || !pouchTake(craft, treatNeed(t))) return false;
  return pouchAdd(craft, treatId(t), 1) > 0;
}
