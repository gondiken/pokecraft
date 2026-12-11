// Crafting, the Wizard's Workshop (owner 2026-12-11, plans/crafting.md v2): the pure rules. Node-runnable, no imports.
//
// The one rule (plans/crafting.md section 1): crafting never helps you past a challenge. It makes only two kinds of things now:
// your own Capture Cubes (a look only: the catch chance is the usual one) and Picture World blocks to build with in the main world.
//
// Save field `craft` (cleaned by loadCraft): { pouch: { thingId: n }, lesson: bool, designs: [design + { n }], use: index | -1,
// souvenirsGiven: bool }. A creature caught in one of your cubes keeps that cube's look as `c.cube` (cleanLook).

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
  };
}
export const sameLook = (a, b) => !!a && !!b && ['top', 'bottom', 'band', 'pattern', 'sticker'].every(k => a[k] === b[k]);
export const lookKey = d => (d ? `${d.top}.${d.bottom}.${d.band}.${d.pattern}.${d.sticker}` : 'plain');
// The paint a design takes: one drop of each primary in each distinct colour it uses, plus the gold.
export function designCost(d) {
  const need = { gold: CUBE_MAKE.gold };
  for (const c of new Set([d.top, d.bottom, d.band])) for (const p of CUBE_COLOURS[c]?.cost || []) need[p] = (need[p] || 0) + 1;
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
export const recipeNeed = r => { const need = { [svId(r.world)]: 1 }; for (const p of r.paint) need[p] = (need[p] || 0) + 1; return need; };

/* ---- the save ---- */
export function newCraft() { return { pouch: {}, lesson: false, designs: [], use: -1, souvenirsGiven: false, seen: false }; }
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
