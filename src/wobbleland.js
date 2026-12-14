// Chapter 3 (plans/chapter3-world.md, step 2): Wobbleland, the Wizard's very first drawing, as terrain data (realm `wobble`, PAGE 352 x 304 since
// 2026-12-05 (the first 224 x 224 unchanged), parent `swirl`). Node-runnable: needs only a world with W / D / data / ground / index / inBounds / get (tests/wobblecheck.mjs runs it on
// a stand-in). The same for every seed (a hand-made land: every patch spot is checked in Node).
//
// The first slice (section 4): Inkpot Camp at the south edge (the way back up to the Wizard's island, the healer), Puddle Meadow (soft bulgy
// hills, leaning and corkscrew trees, big puddles, a right-angle river, a giant flower, a cloud stuck on a hill, a house drawn too small
// with a huge door, stairs to nowhere) with its five scribbled patches and its knot; Slippy Lake west of it, Glowcap Caves east; north of them
// Doodle Downs (grey hills, the old Practice Pages' land); south of the Camp the Practice Book (the ability places in a fenced, coloured book,
// practicebook.js, `GATES`); east and south of the first page the Blank Page (new land, its regions to come: plans/chapter3-main.md). The whole map is a keep (nothing can be built: the Wizard's drawing).
// The look (the curling page, the first-draft colours, grey where the Scribble is) is drawn by wobblelook.js; nothing here is a look.
import { B, WOOL } from './blocks.js';
import { waysLand, Trials } from './wayland.js';
import { BOOK, BOOK_GATES, inBook } from './practicebook.js'; // overnight 2026-12-05: the ability places' fenced book
import { stickyAt as inkSticky } from './inkmarsh.js';
import { sluiceFlow, sluiceDrag } from './sluice.js';
import { rapidsFlow, fallsFlow } from './fireice.js'; // step D: Freeze's rapids and falls
import { fadedAt } from './slipthrough.js'; // step D: Pass through's faded walls // step D: the Swim place // chapter 3: the first way places (the Drip Tower, a Climb place; step C) in Bumpy Hills
import { fanLift } from './zapsprint.js'; // step D: Zap's fan (world.liftAt)
import { rapidsPush } from './inkmarsh.js'; // owner 2026-12-07: the ink rapids at the marsh's mouth
import { landAt, pageHeight, pageLand, PAGE_W, WOOD_PINES } from './pagelands.js'; // owner 2026-12-07: the square page's other lands (Toytown, the Big Knot, the woods, the ridge)
import { TOY_PATCHES, toytownLand, toytownRoute, YARDS as TOY_YARDS } from './toytown.js'; // 2026-12-11: Clockwork Toytown, the second mixed journey
import { WINDY_PATCHES, windyLand, windyRoute, ISLES as WINDY_ISLES, WTOP } from './windyheights.js';
import { KNOT_PATCHES, bigKnotLand, knotRoute, YARDS as KNOT_YARDS2, inKnot } from './bigknot.js'; // 2026-12-12: the Big Knot, the last journey // 2026-12-11: Windy Heights, the third, over Toytown
import { DOWNS_PATCHES, inDam, downsHeight, downsLand, downsFlow, downsPush, downsSpot, downsRoute, inJourney as inDownsJourney } from './doodledowns.js'; // overnight 2026-12-13/14: Doodle Downs' Ink Dam, the fourth mixed journey
import { HILL_PATCHES, HILLS, inHills, hillsHeight, hillsLand, hillsFlow, hillsLift, hillsRoute, hillsSpot } from './bumpyhills.js'; // A2 overnight 2026-12-05: Bumpy Hills, the first mixed journey
import { kit, buildWayBack } from './picturelands.js';
import { GROUND } from './groundrules.js'; // Slippy Lake: the ice's rule (the player and the fight both ask world.groundAt)

export const SIZE = 224; // the first page: every place drawn on it is pinned to it (its land never moves)
// Owner 2026-12-05 (plans/chapter3-main.md): the page grew east and south for the real chapter 3; inside the first 224 x 224 every block
// is the same as before (tests/wobblecheck.mjs hashes it). New land is a blank page until a region is drawn there.
export const PAGE = { W: PAGE_W, D: 304 }; // owner 2026-12-07: a square page again (it was 352 wide; nothing stood past 304)
export const isNewLand = (x, z) => x >= SIZE || z >= SIZE;
export const FLY_CEILING = 26; // chapter 3: the cloud layer where wings stop (15 over the meadow, 5 over the cave hill; under the Drip Tower's roof and the crags' tops)
export const BASE = 10;                                       // the plain ground's top block
export const CAMP = { x: 112, z: 204, r: 13 };                 // Inkpot Camp: a flat coloured clearing
export const STAIR = { x: 112, z: 217, top: BASE + 3 };        // the way back: a paper frame on a little hill of steps, facing north
export const HEALER = { x: 104.5, z: 199.5 };                  // world.healer stands here (a fully coloured spot)
export const WIZARD_SPOT = { x: 119.5, z: 199.5 };             // the Wizard at the Camp (his lines, step 6)
// Owner 2026-11-11 ("too much empty space", plans/chapter3-world.md A1): Puddle Meadow is a packed box round the Camp (patch centres
// 26-28 apart, a 6-8 s walk) and the next regions sit right beside it: Bumpy Hills north, Slippy Lake west, Glowcap Caves east.
// Owner 2026-11-11 evening: "all regions should be visible / walkable, one region shouldn't be the dependency for another": no walls
// between them (the Scribble's wall is gone); a region still being drawn says so when you walk in.
export const MEADOW = { x0: 62, x1: 162, z0: 134, z1: SIZE - 1 };
export const inMeadow = (x, z) => x >= MEADOW.x0 && x <= MEADOW.x1 + 1 && z >= MEADOW.z0 && z <= MEADOW.z1 + 1;
// `soon` = still being drawn (walkable grey land, no patches yet).
export const REGIONS = {
  meadow: { name: 'Puddle Meadow', biome: 'wobble' },
  lake: { name: 'Slippy Lake', biome: 'wobbleLake' },
  cave: { name: 'Glowcap Caves', biome: 'wobbleCave' },
  hills: { name: 'Scribble Castle', biome: 'wobbleHills', journey: true }, // A2 2026-12-05: drawn on the new land south-east of the caves (bumpyhills.js)
  // Owner 2026-12-05: the ability places are fenced off like the test chambers of a puzzle game: in colour (the Scribble never got
  // there), no patches; the main game is round it. Overnight 2026-12-05 (A1): ONE compact Practice Book on the south strip of the new
  // land (practicebook.js BOOK); its old place (the first page's north band and middle) is Doodle Downs, plain grey main-game hills.
  lab: { name: 'Practice Book', biome: 'wobbleLab', practice: true },
  downs: { name: 'Doodle Downs', biome: 'wobbleDowns', journey: true }, // (the old Practice Pages' land; overnight 2026-12-13/14 (Alper: "still being drawn"): drawn: the Ink Dam journey in its north-west corner, open patches and doodles on the rest (doodledowns.js))
  blank: { name: 'Blank Page', biome: 'wobbleBlank', soon: true }, // (none left since 2026-12-07)
  toytown: { name: 'Clockwork Toytown', biome: 'wobbleToytown', journey: true },
  windy: { name: 'Windy Heights', biome: 'wobbleToytown', journey: true, sky: true }, // 2026-12-11: the cotton isles over Toytown (windyheights.js; regionAt never answers it: the isles are over Toytown's ground) // 2026-12-11: built (toytown.js; owner 2026-12-07: drawn, its gate shut until then)
  knot: { name: 'The Big Knot', biome: 'wobbleKnot', journey: true }, // the last region, behind its cliffs (2026-12-12: built, bigknot.js: through the Thorn Gate once the three big knots are free)
};
export const LAKE_Z0 = 72; // Slippy Lake: x 0..61 from z 72 to the page's south edge (as big as the meadow); Bumpy Hills north of it
export const CAVE_Z0 = 72; // Glowcap Caves: x 164..223 from z 72 to the page's south edge (the lake's mirror image); Bumpy Hills north of both
// owner 2026-12-07 (plans/chapter3-main.md section 8): every part of the page has a job (pagelands.js): Wobbly Woods belong to the lake,
// the Cliff Ridge to the cave hill, Clockwork Toytown and the Big Knot are drawn but closed until their journeys are built.
const PAGE_REGION = { woods: 'lake', ridge: 'cave', toytown: 'toytown', knot: 'knot' };
export const regionAt = (x, z) => (inBook(x, z) ? 'lab' : landAt(x, z) ? PAGE_REGION[landAt(x, z)] : isNewLand(x, z) ? (inHills(x, z) ? 'hills' : 'blank') : inMeadow(x, z) ? 'meadow' : x < MEADOW.x0 && z >= LAKE_Z0 ? 'lake' : x > MEADOW.x1 + 1 && z >= CAVE_Z0 ? 'cave' : 'downs');
export const inLab = (x, z) => regionAt(x, z) === 'lab';
// Overnight 2026-12-05 (realm version 3): where the old Practice Pages' places stood (their region, now Doodle Downs, and the Clock Bridge's
// islet that hung over the cave hill). A save of version 2 or older drops its edits there (opened chests) and a spot there (realms.js).
export const OLD_PLACE_SKY = { x0: 151, x1: 179, z0: 89, z1: 95, y0: 28 };
export const inOldPlaces = (x, y, z) => regionAt(x, z) === 'downs' || (x >= OLD_PLACE_SKY.x0 && x <= OLD_PLACE_SKY.x1 && z >= OLD_PLACE_SKY.z0 && z <= OLD_PLACE_SKY.z1 && y >= OLD_PLACE_SKY.y0);
export const KNOT = { x: 112, z: 62 };                          // the Big Knot (the end of the chapter) in the middle of the closed page
export const RING = 10;
// 2026-12-13: the journeys' fight twists (groundrules.js): inside a patch's ring in Clockwork Toytown the floor turns, on Windy Heights
// gusts blow, in the Big Knot the ink pulls (height-aware for the isles' rings)
// (Toytown's turning floor, groundrules.js `Turning`, is not used: with it the skilled bots lost 1-2 fights in 6 at every strength tried)
const TWISTS = [[WINDY_PATCHES, 'gusts'], [KNOT_PATCHES, 'inkpull']].flatMap(([list, id]) => list.map(q => ({ q, rule: GROUND[id] })));
export const twistAt = p => { if (!p) return null; for (const { q, rule } of TWISTS) if (Math.hypot(p.x - q.x - 0.5, p.z - q.z - 0.5) < RING + 0.5 && (q.y == null ? p.y < 30 : Math.abs(p.y - q.y) < 8)) return rule; return null; };                                         // the fight's ring (scribblefight.js FIGHT.R): patches are checked with it
// The patches (append-only ids: a cleared patch saves `pw:wobble:patch<id>`). size: smudge 3 monsters (2 were always mashable, tests/wobblebots.mjs), tangle 3-4, knot 4 + a Grumble.
// `wet`: a puddle inside the ring (the water twist: everyone swims slowly, Water creatures at full speed). `pot`: the paint pot's colour
// a cleared patch leaves (A3: paint-pot hops, wobblelive.js).
export const PATCHES = [
  // Puddle Meadow
  { id: 1, x: 112, z: 178, size: 'smudge', region: 'meadow', species: ['sproutle', 'hopsy', 'chirpit'], pot: 0xe8402a },
  { id: 2, x: 86, z: 184, size: 'smudge', region: 'meadow', species: ['beetlet', 'fluffin', 'flutterby'], pot: 0xf2c418 },
  { id: 3, x: 138, z: 184, size: 'tangle', region: 'meadow', species: ['flutterby', 'ripplet', 'kiteling'], pot: 0x2f9be8 },
  { id: 4, x: 84, z: 156, size: 'tangle', region: 'meadow', species: ['bubbuck', 'jellume', 'budling'], wet: true, pot: 0x3fc04a },
  { id: 5, x: 140, z: 156, size: 'tangle', region: 'meadow', species: ['hornbeetle', 'woolumph', 'balloony', 'mossloth'], pot: 0xf07ab8 },
  { id: 6, x: 112, z: 152, size: 'knot', region: 'meadow', species: ['thornox', 'gullop', 'monarchwing', 'bounceroo'], grumble: 'grovebeast', last: true, pot: 0x8a4ee0 },
  // Slippy Lake (owner 2026-11-11: the ground decides the fight): every ring is on the ice, so everyone slides but Ice creatures. One Ice
  // monster in each (it keeps its grip), one creature that charges by its nature (a Racer skater, Fizzbomb, a Pirate) so the ice's skid shows, the rest the lake's Bubble ducks, birds
  // and a Water one where there is open water (Ice
  // moves do half to Water and Ice: a lake of Water monsters would hide the grip behind the type chart, measured: plans/chapter3-world.md).
  // `holes`: open water in the ice inside the ring ([dx, dz, r]: the water twist there too, a Water creature swims at full speed). The
  // knot's big one is Blizzbear (an Ice Grumble: it keeps its grip). No smudges: the second region starts with tangles, and `step`: its
  // monsters are 2 levels over a meadow patch of the same size (scribblefight.js patchFight).
  { id: 7, x: 41, z: 204, size: 'tangle', region: 'lake', step: 2, species: ['frostling', 'shellby', 'zipskate'], pot: 0x46d0e0 },
  { id: 8, x: 41, z: 152, size: 'tangle', region: 'lake', step: 2, species: ['waddlice', 'suddly', 'parroteer'], pot: 0x9be36a },
  { id: 9, x: 17, z: 204, size: 'tangle', region: 'lake', step: 2, species: ['flurrydome', 'bottlet', 'shellby'], wet: true, holes: [[3, 3, 1.8], [-4, -3, 1.6]], pot: 0x1a9e8f },
  { id: 10, x: 17, z: 152, size: 'tangle', region: 'lake', step: 2, species: ['snowpaw', 'balloony', 'fizzbomb'], pot: 0x2a3fae },
  { id: 12, x: 17, z: 126, size: 'tangle', region: 'lake', step: 2, species: ['snowpaw', 'gullop', 'blastskate'], pot: 0x7a5cff },
  { id: 13, x: 41, z: 126, size: 'tangle', region: 'lake', step: 2, species: ['waddlice', 'bubbuck', 'zipskate'], wet: true, holes: [[-3, 3, 1.7]], pot: 0xff6a3c },
  { id: 11, x: 29, z: 99, size: 'knot', region: 'lake', species: ['frostling', 'suddly', 'blastskate'], grumble: 'blizzbear', last: true, wet: true, holes: [[-5, 3, 1.6], [4, -4, 1.5], [6, 5, 1.3]], pot: 0xd6f4ff },
  // Glowcap Caves (plans/chapter3-world.md "Glowcap Caves"): every ring down in the dark cave under the east hill (groundrules.js Dark: you see only inside
  // your creature's light). Ghost, Ninja, Grass and Bug monsters that keep to the dark, and ONE glowing monster in each (Fire / Light /
  // Electric / Cosmic: it lights itself, so you always see it): the light rule shows on their side too. Tangles 2 levels up like the
  // lake's; the knot's big one is Duskmare, a Ghost Grumble.
  { id: 14, x: 185, z: 204, size: 'tangle', region: 'cave', step: 2, species: ['wispurr', 'hushcoon', 'sparkitten'], pot: 0x3a2a6e },
  { id: 15, x: 210, z: 204, size: 'tangle', region: 'cave', step: 2, species: ['shadeling', 'budling', 'wattwink'], pot: 0xffe14a },
  { id: 16, x: 185, z: 166, size: 'tangle', region: 'cave', step: 2, species: ['peekaw', 'beetlet', 'moonhop'], pot: 0x2e8b3a },
  { id: 17, x: 210, z: 166, size: 'tangle', region: 'cave', step: 2, species: ['snoozle', 'flickit', 'dawnchick'], pot: 0xff9d2e },
  { id: 18, x: 185, z: 128, size: 'tangle', region: 'cave', step: 2, species: ['glowbug', 'mossloth', 'flarehawk'], pot: 0x7fe0a0 },
  { id: 19, x: 210, z: 128, size: 'tangle', region: 'cave', step: 2, species: ['shadeling', 'peekaw', 'voltwing'], pot: 0xb04ad8 },
  { id: 20, x: 197, z: 100, size: 'knot', region: 'cave', species: ['phantomaw', 'shadecoon', 'sparkitten'], grumble: 'duskmare', last: true, pot: 0x1b1340 },
  ...HILL_PATCHES, // A2: Bumpy Hills (ids 21-27, bumpyhills.js): one outside, two in each valley, one on the plateau, the knot on the summit
  ...TOY_PATCHES, // 2026-12-11: Clockwork Toytown (ids 28-32, toytown.js): two in the Gate Yard, one in the Toy Square, one in the Gear Yard, the knot in the Clock Square
  ...KNOT_PATCHES, // 2026-12-12: the Big Knot (ids 36-37, bigknot.js): one in the Thorn Yard, the last knot in the Nest (open only once the Thorn Gate is: `after`)
  ...DOWNS_PATCHES, // overnight 2026-12-13/14: Doodle Downs (ids 38-44, doodledowns.js): one in each of the Ink Dam's Gate, Mill and Thorn Yards, three on the open downs, the knot in the Inkwell Yard
  ...WINDY_PATCHES, // 2026-12-11: Windy Heights (ids 33-35, windyheights.js): on the Kite Isle, the Vane Isle, the knot on the Knot Isle (each with its own `y`, up on the isles)
];
export const CAMP_POT = { x: 120, z: 207, colour: 0xff8a1c };    // A3: the Camp's own paint pot (a hop back home)
export const patchKey = id => `pw:wobble:patch${id}`;
// Freed creatures (step 6): each patch's monsters live in the meadow as wild creatures once it is cleared (the 4th element: wildafter.js).
// Owner 2026-11-11: they stay near their own patch ('near:patch<id>'), and some live up on the floating hills ('near:float').
// (Patch 11, the lake's knot, sits at the lake's far north end: you meet the tangles on the way.)
// One table per region (realms.js spawns by the region's biome): the lake's creatures also live on its islands ('near:isle').
const HOMES = { downs: 'downs', lake: 'isle', cave: 'skylight', hills: 'hills', toytown: 'toytown', windy: 'windy', knot: 'knot' }; // where a region's freed creatures also live (wobbleSpot)
export const freedSpawns = region => PATCHES.filter(p => p.region === region).flatMap(p => [...p.species, ...(p.grumble ? [p.grumble] : [])].flatMap(sp => [
  [sp, p.grumble === sp ? 0.25 : 1, `near:patch${p.id}`, `wobble:${p.id}`],
  [sp, p.grumble === sp ? 0.15 : 0.5, `near:${HOMES[region] ?? 'float'}`, `wobble:${p.id}`],
]));
export const FREED_SPAWNS = freedSpawns('meadow');
// The patches you can fight now: every one not cleared, but a region's knot only once its other patches are clear (step 6: the knot is
// the region's end). Every region is open from the start (owner 2026-11-11). The one rule the arrow, "Where to go" and the fight read.
export function openPatches(beaten, list = PATCHES) {
  const keys = new Set(beaten || []), left = list.filter(p => !keys.has(patchKey(p.id)) && (!p.after || p.after.every(k => keys.has(k)))); // (2026-12-12: `after` = keys it waits for: the Big Knot's gate)
  return left.filter(p => !p.last || !left.some(q => q !== p && q.region === p.region));
}
// a region's meter: patches cleared of how many (the chip `🎨 <region> n / of`)
export const regionState = (beaten, region = 'meadow') => { const keys = new Set(beaten || []), mine = PATCHES.filter(p => p.region === region); return { n: mine.filter(p => keys.has(patchKey(p.id))).length, of: mine.length, name: REGIONS[region]?.name ?? region }; };
export const meadowState = beaten => regionState(beaten, 'meadow');
export const patchOf = id => PATCHES.find(p => p.id === id) ?? null;

// Soft bulgy hills: round bumps (x, z, height, width). Hand-placed, away from the patch rings (each ring is flattened anyway).
const BULGES = [
  [70, 210, 4, 6], [154, 210, 5, 7], [68, 172, 5, 6], [125, 166, 3, 4], [70, 142, 4, 6], [154, 142, 4, 6], [99, 166, 3, 4],
  // beyond the walls: Bumpy Hills (north) taller, the next region's ground; a few round the lake and in the wood
  [40, 90, 9, 10], [80, 100, 7, 9], [150, 96, 10, 11], [190, 80, 8, 10], [60, 40, 10, 12], [170, 30, 9, 11], [112, 20, 6, 9], [112, 112, 5, 8],
  [30, 120, 6, 8], [196, 120, 6, 8], [200, 200, 5, 9], [184, 156, 4, 7],
];
// Big puddles (x, z, radius): water at the ground's height, one block deep.
export const PUDDLES = [[100, 192, 2.5], [124, 190, 2.5], [123, 164, 2.4], [70, 184, 3], [154, 184, 3]];
// Slippy Lake (owner 2026-11-11, plans/chapter3-world.md "Slippy Lake"), west of the meadow (x 0..59, z 72..223, about the meadow's
// size): a frozen lake of two lobes (each a rounded square, |dx/rx|^4 + |dz/rz|^4 <= 1, so the rings in its corners are on the ice), its
// top block ICE at y LAKE.y (you stand one higher), water under it, a snowy shore rising to the meadow's height. Owner 2026-11-11
// evening ("pure ice ... a bit more integrated with other types of blocks, naturally"): snow drifts on the ice (`drift`: you keep your
// grip on them), logs frozen into it (`LOGS`), rocks poking through (`ROCKS`), a rock island, snowy pines and gravel on the shore.
// `isles`: snowy islands one block up. `hills`: stepped snow hills (a cone, one block up every `slope`), each with an ice chute.
export const LAKE = { lobes: [{ x: 30, z: 178, rx: 26, rz: 39 }, { x: 30, z: 111, rx: 26, rz: 31 }], y: BASE - 2,
  box: { x0: 0, x1: MEADOW.x0 - 3, z0: LAKE_Z0, z1: SIZE - 1 },
  isles: [{ x: 53, z: 178, r: 4.5 }, { x: 8, z: 178, r: 3 }, { x: 30, z: 178, r: 3, rock: true }], hills: [{ x: 55, z: 137, top: BASE + 7 }, { x: 55, z: 219, top: BASE + 7 }], slope: 1.25,
  drift: 0.72 };  // snow drifts where the drift noise is over this (about one cell in eight of the ice)
// logs frozen into the ice (x, z, length, along x?) and rocks poking up through it (x, z, r, height): never in a ring (wobblecheck.mjs)
export const LOGS = [[29, 139, 3, true], [8, 196, 3, false], [52, 104, 4, false], [24, 188, 4, true], [45, 170, 3, false]];
export const ROCKS = [[29, 160, 1.6, 2], [8, 112, 1.4, 1], [48, 190, 1.3, 1], [29, 117, 1.5, 2], [6, 104, 1.6, 2], [52, 86, 1.3, 1], [17, 178, 1.2, 1], [42, 178, 1.4, 2]];
export const PINES = [[3, 150, 7], [2, 168, 6], [3, 214, 6], [58, 162, 7], [58, 196, 6], [4, 120, 7], [57, 112, 6], [12, 76, 6], [46, 76, 7], [30, 222, 5]];
export const inLakeBox = (x, z) => x >= LAKE.box.x0 && x <= LAKE.box.x1 && z >= LAKE.box.z0 && z <= LAKE.box.z1;
export const lakeShape = (x, z) => Math.min(...LAKE.lobes.map(l => ((x + 0.5 - l.x) / l.rx) ** 4 + ((z + 0.5 - l.z) / l.rz) ** 4)); // <= 1: the ice
// a smooth made-up noise 0..1 for the drifts (pure: the same for every seed)
const driftNoise = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.41 + z * 0.17) * Math.cos(z * 0.37 - x * 0.11) + 0.25 * Math.sin((x + z) * 0.23 + 1.7) * Math.sin((x - z) * 0.31);
export const driftAt = (x, z) => driftNoise(x, z) > LAKE.drift;
// Ways to move with no button: CHUTES (ice down a hill's side, a push `speed` along it: you shoot out onto the lake and glide on) and
// LEADS (open water in the ice with a current `speed` that carries you to the east island and lifts you out onto it). Straight runs
// along z: x0..x1 two wide, from z0 to z1 (dir = +1 south, -1 north). A chute's floor steps down from `from` to `to`.
export const CHUTES = [
  { x0: 54, x1: 55, z0: 137, z1: 152, dir: 1, from: BASE + 7, to: BASE - 1, speed: 8 },
  { x0: 54, x1: 55, z0: 219, z1: 206, dir: -1, from: BASE + 7, to: BASE - 1, speed: 8 },
];
export const LEADS = [
  { x0: 54, x1: 55, z0: 153, z1: 175, dir: 1, speed: 3.6 },
  { x0: 54, x1: 55, z0: 205, z1: 182, dir: -1, speed: 3.6 },
];
const along = (c, z) => (z - c.z0) * c.dir;                     // how far down a chute / lead (0 at its start)
const runLen = c => Math.abs(c.z1 - c.z0);
const inRun = (c, x, z) => x >= c.x0 && x <= c.x1 && along(c, z) >= 0 && along(c, z) <= runLen(c);
export const chuteFloor = (c, z) => c.from - Math.round(along(c, z) * (c.from - c.to) / runLen(c)); // the chute's ice block at z
const holeAt = (x, z) => PATCHES.some(p => p.holes?.some(([dx, dz, r]) => Math.hypot(x + 0.5 - (p.x + 0.5 + dx), z + 0.5 - (p.z + 0.5 + dz)) <= r));
const isleAt = (x, z) => LAKE.isles.find(i => Math.hypot(x + 0.5 - i.x - 0.5, z + 0.5 - i.z - 0.5) <= i.r) ?? null;
const rockAt = (x, z) => ROCKS.find(([rx, rz, r]) => Math.hypot(x + 0.5 - rx - 0.5, z + 0.5 - rz - 0.5) <= r) ?? null;
const logAt = (x, z) => LOGS.some(([lx, lz, n, ax]) => (ax ? z === lz && x >= lx && x < lx + n : x === lx && z >= lz && z < lz + n));
// the lake's ground height (the top block) at (x, z) inside its box (pure)
function lakeHeight(x, z) {
  const s = lakeShape(x, z);
  if (s <= 1) { const r = rockAt(x, z); return r ? LAKE.y + r[3] : isleAt(x, z) ? LAKE.y + 1 + (isleAt(x, z).rock ? 1 : 0) : LAKE.y; }
  let y = s <= 1.25 ? LAKE.y + 1 : BASE;
  for (const h of LAKE.hills) y = Math.max(y, h.top - Math.floor(Math.hypot(x + 0.5 - h.x - 0.5, z + 0.5 - h.z - 0.5) / LAKE.slope));
  return y;
}
// A river drawn with a ruler that kept slipping: right-angle zigzags, two blocks wide, the east wall -> the puddle at (154, 184).
export const RIVER = [[162, 174], [153, 174], [153, 184]];
// Wonky things (the Wizard's beginner drawing): x, z and their own numbers
export const TREES = [ // lean: blocks sideways per block up (dx, dz); twist: a corkscrew trunk
  { x: 70, z: 196, h: 7, lean: [0.45, 0] }, { x: 154, z: 196, h: 6, lean: [-0.4, 0.2] }, { x: 96, z: 198, h: 8, twist: true },
  { x: 126, z: 196, h: 7, lean: [0, -0.5] }, { x: 68, z: 162, h: 6, lean: [0.5, 0.5] }, { x: 150, z: 170, h: 8, twist: true },
  { x: 126, z: 170, h: 6, lean: [0.35, -0.35] }, { x: 98, z: 140, h: 9, twist: true },
  { x: 126, z: 140, h: 7, lean: [0.5, 0] }, { x: 70, z: 140, h: 6, twist: true }, { x: 154, z: 141, h: 7, lean: [-0.45, 0.2] },
  { x: 73, z: 217, h: 8, twist: true }, { x: 158, z: 214, h: 7, lean: [-0.5, -0.3] },
];
// Glowcap Caves (plans/chapter3-world.md "Glowcap Caves"; owner 2026-11-11: "properly dark" like the test arena's Dark Cave, and "use the
// world's vertical side ... to avoid always expanding horizontally": the cave goes DOWN). East of the meadow (x 164..223, z 72..223) the
// land is one big gentle hill (one block up per block from the meadow and from Bumpy Hills to its flat top at `roof` + 1); inside it,
// down at `floor`, a deep cave with `roof` - `floor` blocks of headroom (the fight's camera stays under the roof). The hill's top stays
// free for a later region. Three stair TUNNELS go down into it (two from the meadow, one from Bumpy Hills); 2 x 2 stone pillars every
// `step` blocks hold the roof (never in a ring, a skylight, by the river or on the paths between the patches), with gems in them.
// No daylight reaches inside (world.skyDim): it is black but for your creature's light (wobblelook.js), the glowing things (Glowcaps set
// into the floor; gems that glow but light nothing) and the SKYLIGHTS, holes in the hill where a shaft of sun comes down (jump in from the top if you dare).
// Two skylights have a big glowing mushroom with a chest on its cap and a Bounce Block beside it. The CAVE_RIVER runs north along the
// cave floor through the skylights to the knot's: step in and its current carries you (world.flowAt).
export const CAVE = { x0: MEADOW.x1 + 2, x1: SIZE - 1, z0: CAVE_Z0, z1: SIZE - 1, wallX: MEADOW.x1 + 12, wallZ: CAVE_Z0 + 9, floor: 2, roof: 19, step: 8, dim: 0.03,
  tunnels: [{ side: 'w', z0: 182, z1: 184 }, { side: 'w', z0: 148, z1: 150 }, { side: 'n', x0: 192, x1: 194 }], tunnelH: 4 };
export const inCaveBox = (x, z) => x >= CAVE.x0 && x <= CAVE.x1 && z >= CAVE.z0 && z <= CAVE.z1;
const interior = (x, z) => x > CAVE.wallX && x < CAVE.x1 && z > CAVE.wallZ && z < CAVE.z1; // the cave itself (under the hill's top)
export const SKYLIGHTS = [{ x: 197, z: 214, r: 5 }, { x: 197, z: 185, r: 7 }, { x: 197, z: 147, r: 7 }, { x: 197, z: 117, r: 4 }];
export const BIG_SHROOMS = [{ x: 191, z: 185, stalk: 8, cap: 3, spring: [191, 190] }, { x: 191, z: 147, stalk: 8, cap: 3, spring: [191, 152] }];
export const CAVE_RIVER = { x0: 199, x1: 200, z0: 218, z1: 119, dir: -1, speed: 3.6 };
const skylightAt = (x, z, pad = 0) => SKYLIGHTS.find(c => Math.hypot(x + 0.5 - c.x - 0.5, z + 0.5 - c.z - 0.5) <= c.r + pad) ?? null;
const caveRingAt = (x, z, pad = 0) => PATCHES.some(p => p.region === 'cave' && Math.hypot(x + 0.5 - p.x - 0.5, z + 0.5 - p.z - 0.5) <= RING + pad);
// paths with no pillar on them: straight from every patch to every other one near it, and in from the meadow
const segDist = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz, t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / L)) : 0; return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
const CAVE_PATHS = (() => {
  const ps = PATCHES.filter(p => p.region === 'cave'), out = [[MEADOW.x1, 183.5, 185.5, 183.5], [MEADOW.x1, 149.5, 185.5, 149.5], [193.5, CAVE_Z0, 193.5, 100]];
  for (const p of ps) for (const q of ps) if (p.id < q.id && Math.hypot(p.x - q.x, p.z - q.z) < 90) out.push([p.x + 0.5, p.z + 0.5, q.x + 0.5, q.z + 0.5]);
  return out;
})();
// the pillars (x, z of their north-west block), on a jittered grid, never in a ring, a skylight, by the river or on the box's edge (pure)
export const CAVE_PILLARS = (() => {
  const out = [];
  for (let x = CAVE.wallX + 4; x <= CAVE.x1 - 3; x += CAVE.step) for (let z = CAVE.wallZ + 4; z <= CAVE.z1 - 3; z += CAVE.step) {
    const tx = x + ((x * 13 + z * 7) % 3) - 1, tz = z + ((x * 5 + z * 11) % 3) - 1;
    if (caveRingAt(tx, tz, 2) || caveRingAt(tx + 1, tz + 1, 2) || skylightAt(tx, tz, 2) || skylightAt(tx + 1, tz + 1, 2)) continue;
    if (tx + 1 >= CAVE_RIVER.x0 - 2 && tx <= CAVE_RIVER.x1 + 2 && tz <= CAVE_RIVER.z0 + 2 && tz >= CAVE_RIVER.z1 - 2) continue;
    if (CAVE_PATHS.some(([ax, az, bx, bz]) => segDist(tx + 1, tz + 1, ax, az, bx, bz) < 5.5)) continue; // (paths between the patches stay free: a wide path)
    out.push([tx, tz]);
  }
  return out;
})();
// inside the cave (the dark): every column of the cave but the skylights; the tunnels down into it
export const inCave = (x, z) => interior(x, z) && !skylightAt(x, z);
const tunnelOf = (x, z) => CAVE.tunnels.find(t => (t.side === 'w' ? z >= t.z0 && z <= t.z1 && x >= CAVE.x0 && x <= CAVE.wallX : x >= t.x0 && x <= t.x1 && z >= CAVE.z0 && z <= CAVE.wallZ)) ?? null;
export const inTunnel = (x, z) => !!tunnelOf(x, z);
// the hill's height at (x, z) in the cave's box: the cave floor inside, else its slopes up to the flat top (pure)
function caveHeight(x, z) {
  if (interior(x, z)) return CAVE.floor;
  let h = CAVE.roof + 1;
  if (x <= CAVE.wallX) h = Math.min(h, BASE + 1 + (x - CAVE.x0));
  if (z <= CAVE.wallZ) h = Math.min(h, BASE + 1 + (z - CAVE.z0));
  return h;
}
// a tunnel's floor at (x, z): stairs one block down per block from where it starts to the cave's floor
const tunnelFloor = (t, x, z, top) => Math.max(CAVE.floor, top - 1 - (t.side === 'w' ? x - CAVE.x0 : z - CAVE.z0));
export const FLOWER = { x: 140, z: 206, stem: 13, petal: 4 };       // a flower taller than a house
export const CLOUD_HILL = { x: 68, z: 172 };                        // a cloud stuck on a hilltop (on the bulge there)
export const SMALL_HOUSE = { x: 78, z: 204, w: 4, d: 4, h: 3 };     // a house drawn too small, with a door far too big for it
export const STAIRS_NOWHERE = { x: 146, z: 216, n: 8 };             // stone steps climbing into the air
export const MUSHROOM = { x: 157, z: 160, stalk: 4, cap: 4 };       // a mushroom-shaped hill
// C4 / C5 (owner 2026-11-11, "more different than our regular world"): shapes our world can never have, and a drawing's way to move.
// Hills that float on strings (a chest on top), each with a drawn spring beside it (the Bounce Block: jump on it, steer onto the hill)
// (owner 2026-11-11: "more floating hills, with more creatures": wild creatures live on them too, `spawnSpot('float')`). No `spring` = the
// floating river (RIVER_UP) is its way up.
export const FLOATERS = [
  { x: 69, z: 148, y: 21, r: 3.6, spring: [69, 156] }, { x: 155, z: 146, y: 22, r: 3.6, spring: [155, 154] },
  { x: 66, z: 160, y: 22, r: 3.8 }, { x: 124, z: 215, y: 21, r: 3.6, spring: [124, 208] }, { x: 98, z: 167, y: 23, r: 3.6, spring: [100, 173] },
  { x: 8, z: 178, y: 20, r: 3.2, spring: [8, 186] }, // Slippy Lake: over the west island, its spring on the ice (glide up to it and jump)
];
// The floating river (owner 2026-11-11: "floating river", nothing to press): water on a paper strip that starts on the ground by the
// Camp and runs uphill to a floating hill; step in and it carries you up (world.flowAt, read by Player in water).
export const RIVER_UP = { x0: 64, x1: 65, z0: 216, z1: 164, from: 11, rise: 4, top: 22, speed: 3.6 };
export const riverLevel = z => Math.min(RIVER_UP.top, RIVER_UP.from + Math.floor((RIVER_UP.z0 - z) / RIVER_UP.rise));
// the water's own height there (over a bump of ground it runs on the ground)
export const riverY = z => Math.max(riverLevel(z), heightAt(RIVER_UP.x0, z), heightAt(RIVER_UP.x1, z));
export const UPSIDE_TREES = [{ x: 88, z: 214, h: 7 }, { x: 132, z: 215, h: 6 }]; // leaves on the ground, roots in the air
export const CRAYONS = [{ x: 71, z: 203, h: 13, c: 'fire' }, { x: 158, z: 191, h: 11, c: 'water' }, { x: 98, z: 152, h: 12, c: 'grass' }]; // giant crayons stuck in the ground

const smooth = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
// The ground's height at (x, z) (pure: the checks and the look use it too). Patch rings are flat (a gentle edge outside them), the Camp is flat.
export function heightAt(x, z) {
  if (inHills(x, z)) return hillsHeight(x, z); // A2: Bumpy Hills (Scribble Castle)
  if (inDam(x, z)) return downsHeight(x, z); // overnight 2026-12-13/14: Doodle Downs' Ink Dam (flat: its hill is blocks)
  const ph = pageHeight(x, z); if (ph != null) return ph; // owner 2026-12-07: Toytown, the Big Knot, the woods, the ridge (pagelands.js)
  if (isNewLand(x, z)) return BASE; // the Practice Book is flat grass
  if (inLakeBox(x, z)) return lakeHeight(x, z);
  if (inCaveBox(x, z)) return caveHeight(x, z); // Glowcap Caves: the hill and the cave in it
  let h = 0;
  for (const [bx, bz, a, w] of BULGES) { const d2 = ((x - bx) ** 2 + (z - bz) ** 2) / (w * w); if (d2 < 9) h += a * Math.exp(-d2); }
  let flat = 1 - smooth(CAMP.r, CAMP.r + 8, Math.hypot(x - CAMP.x, z - CAMP.z));
  for (const p of PATCHES) flat = Math.max(flat, 1 - smooth(RING + 1, RING + 7, Math.hypot(x - p.x, z - p.z)));
  return BASE + Math.round(h * (1 - flat));
}
const inPuddle = (x, z) => PUDDLES.some(([px, pz, r]) => Math.hypot(x + 0.5 - px, z + 0.5 - pz) <= r);
function onRiver(x, z) {
  for (let i = 0; i + 1 < RIVER.length; i++) {
    const [ax, az] = RIVER[i], [bx, bz] = RIVER[i + 1];
    if (az === bz && z >= az && z <= az + 1 && x >= Math.min(ax, bx) && x <= Math.max(ax, bx) + 1) return true;
    if (ax === bx && x >= ax && x <= ax + 1 && z >= Math.min(az, bz) && z <= Math.max(az, bz) + 1) return true;
  }
  return false;
}

export function wobbleLand(world) {
  const { W, D } = world;
  kit(world);
  const put = (x, y, z, id) => { if (world.inBounds(x, y, z)) world.data[world.index(x, y, z)] = id; };
  // the ground
  for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
    const y = heightAt(x, z), wet = inPuddle(x, z) || onRiver(x, z);
    for (let k = 0; k <= y; k++) put(x, k, z, k === y ? (wet ? B.WATER : B.GRASS) : k >= y - 3 ? (k === y - 1 && wet ? B.SAND : B.DIRT) : B.STONE);
    world.ground[x + z * W] = y;
  }
  // the water twist: a puddle in each wet patch's ring, off its middle (where the fight starts you stand dry)
  for (const p of PATCHES.filter(q => q.wet)) for (let dx = -4; dx <= 4; dx++) for (let dz = -3; dz <= 3; dz++) {
    if (Math.hypot(dx / 4, dz / 3) > 1) continue;
    const x = p.x - 4 + dx, z = p.z + dz;
    put(x, heightAt(x, z), z, B.WATER); put(x, heightAt(x, z) - 1, z, B.SAND);
  }
  // Inkpot Camp: a round clearing of colour: a ring of every first-draft wool, planks in the middle
  const camp = [WOOL.fire, WOOL.electric, WOOL.grass, WOOL.water, WOOL.pixie, WOOL.light];
  for (let x = CAMP.x - CAMP.r; x <= CAMP.x + CAMP.r; x++) for (let z = CAMP.z - CAMP.r; z <= CAMP.z + CAMP.r; z++) {
    const d = Math.hypot(x + 0.5 - CAMP.x, z + 0.5 - CAMP.z);
    if (d > CAMP.r) continue;
    const a = Math.atan2(z + 0.5 - CAMP.z, x + 0.5 - CAMP.x);
    put(x, BASE, z, d > CAMP.r - 1.5 ? camp[Math.floor((a + Math.PI) / (2 * Math.PI) * 24) % camp.length] : d < 4 ? B.PLANKS : B.GRASS);
  }
  // the way back: steps up to a paper frame (the Swirl's way back) on a little platform, facing north into the Camp
  for (let k = 1; k <= 3; k++) for (let x = STAIR.x - 3; x <= STAIR.x + 3; x++) for (let z = STAIR.z - 7 + 2 * k; z <= STAIR.z + 2; z++) put(x, BASE + k, z, B.STONE_BRICKS);
  buildWayBack(world, 'wobble', { x: STAIR.x, y: STAIR.top, z: STAIR.z, facing: [0, -1] });
  world.arrivals.wobble = [CAMP.x + 0.5, BASE + 1, CAMP.z + 2.5, 0]; // you arrive in the Camp, looking north at Puddle Meadow (yaw 0)
  world.rests.length = 0; world.rests.push(world.arrivals.wobble);      // a lost fight rests you at the Camp (realms.lost: the nearest rest)
  world.book = { ...BOOK, gates: BOOK_GATES }; // the Practice Book (a first-timer arrives at BOOK.entry: realms.js REALMS.wobble `arrival`)
  world.healer = [HEALER.x, BASE + 1, HEALER.z, 0]; // (npc.js: Healer Stella, as in the Dream and the Portal House)
  slippyLake(world, put);
  caveLand(world, put);
  waysLand(world, put, (x, z) => heightAt(Math.floor(x), Math.floor(z))); // chapter 3 (plans/chapter3-abilities-build.md step C): the Drip Tower (Climb), the Sluice Gate (Swim), the crags and clouds (SPOTS)
  toytownLand(world, put); // 2026-12-11: Clockwork Toytown (toytown.js): its houses and ways, and its live things added to the shared runs' lists (so before Trials)
  bigKnotLand(world, put); // 2026-12-12: the Big Knot (bigknot.js): the Thorn Gate, the Ink Pit, the Thorn Gates' tunnel, the crag and fan to the Nest (before Trials too)
  windyLand(world, put); // 2026-12-11: Windy Heights (windyheights.js): the crag in the Clock Square, the isles over the town, their live things (before Trials too)
  world.trials = new Trials(world);
  // wonky things
  for (const t of TREES) {
    const g = heightAt(t.x, t.z);
    let tx = t.x, tz = t.z;
    for (let k = 1; k <= t.h; k++) {
      if (t.twist) { tx = t.x + Math.round(Math.cos(k * 1.2) * 1.2); tz = t.z + Math.round(Math.sin(k * 1.2) * 1.2); }
      else { tx = t.x + Math.round(k * t.lean[0]); tz = t.z + Math.round(k * t.lean[1]); }
      put(tx, g + k, tz, B.LOG);
    }
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = 0; dy <= 2; dy++) {
      if (dx * dx + dz * dz + (dy - 1) * (dy - 1) * 2 > 6) continue;
      if (world.get(tx + dx, g + t.h + dy, tz + dz) === B.AIR) put(tx + dx, g + t.h + dy, tz + dz, B.LEAVES);
    }
  }
  { const f = FLOWER, g = heightAt(f.x, f.z);
    for (let k = 1; k <= f.stem; k++) put(f.x, g + k, f.z, WOOL.grass);
    for (let dx = -f.petal; dx <= f.petal; dx++) for (let dz = -f.petal; dz <= f.petal; dz++) {
      const d = Math.hypot(dx, dz);
      if (d <= f.petal) put(f.x + dx, g + f.stem + 1, f.z + dz, d < 1.5 ? WOOL.electric : WOOL.pixie);
    } }
  { const c = CLOUD_HILL, g = heightAt(c.x, c.z);
    for (let dx = -3; dx <= 3; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = 1; dy <= 2; dy++) if (Math.hypot(dx / 3, dz / 2, (dy - 1) / 1.5) <= 1) put(c.x + dx, g + dy, c.z + dz, B.CLOUD); }
  { const s = SMALL_HOUSE, g = heightAt(s.x, s.z);
    for (let dx = 0; dx < s.w; dx++) for (let dz = 0; dz < s.d; dz++) for (let k = 1; k <= s.h + 1; k++) {
      const edge = dx === 0 || dz === 0 || dx === s.w - 1 || dz === s.d - 1;
      put(s.x + dx, g + k, s.z + dz, k === s.h + 1 ? B.BRICK : edge ? B.PLANKS : B.AIR);
    }
    // the huge door: taller than the house (a door frame of logs sticking out over the roof, the opening right through)
    for (let k = 1; k <= s.h + 3; k++) { put(s.x, g + k, s.z + 1, k <= s.h ? B.AIR : B.LOG); put(s.x, g + k, s.z + 2, k <= s.h ? B.AIR : B.LOG); }
    for (const dz of [0, 3]) for (let k = 1; k <= s.h + 3; k++) put(s.x - 1, g + k, s.z + dz, B.LOG); }
  { const s = STAIRS_NOWHERE, g = heightAt(s.x, s.z);
    for (let k = 0; k < s.n; k++) for (let y = g + 1; y <= g + 1 + k; y++) for (const dx of [0, 1]) put(s.x + dx, y, s.z - k, B.STONE_BRICKS); }
  { const m = MUSHROOM, g = heightAt(m.x, m.z);
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let k = 1; k <= m.stalk; k++) put(m.x + dx, g + k, m.z + dz, B.SANDSTONE);
    for (let dx = -m.cap; dx <= m.cap; dx++) for (let dz = -m.cap; dz <= m.cap; dz++) if (Math.hypot(dx, dz) <= m.cap + 0.3) put(m.x + dx, g + m.stalk + 1, m.z + dz, WOOL.fire); }
  // C4 / C5: floating hills on strings with a chest on top, a spring beside each
  for (const f of FLOATERS) {
    for (let dx = -5; dx <= 5; dx++) for (let dz = -5; dz <= 5; dz++) {
      const d = Math.hypot(dx, dz);
      if (d > f.r) continue;
      const depth = Math.round((f.r - d) * 0.9); // a round lump: thickest in the middle, hanging down
      for (let k = 0; k <= depth; k++) put(f.x + dx, f.y - k, f.z + dz, k === 0 ? B.GRASS : B.DIRT);
    }
    // (its string is a drawn line up to the top of the page: wobblelive.js HillStrings)
    put(f.x, f.y + 1, f.z, B.CHEST);
    if (f.spring) { const [sx, sz] = f.spring; put(sx, heightAt(sx, sz), sz, B.BOUNCE); }
  }
  // the floating river: water on a paper strip, a step up every RIVER_UP.rise blocks, into the last floating hill
  for (let z = RIVER_UP.z1; z <= RIVER_UP.z0; z++) for (let x = RIVER_UP.x0; x <= RIVER_UP.x1; x++) {
    const g = heightAt(x, z), y = riverY(z);
    if (world.get(x, y, z) !== B.AIR && y > g) continue; // (into the hill: stop)
    put(x, y, z, B.WATER); if (y > g) put(x, y - 1, z, WOOL.paper);
  }
  for (const t of UPSIDE_TREES) {
    const g = heightAt(t.x, t.z);
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = 1; dy <= 3; dy++) if (dx * dx + dz * dz + (dy - 2) * (dy - 2) * 2 <= 6) put(t.x + dx, g + dy, t.z + dz, B.LEAVES);
    for (let k = 4; k <= t.h + 3; k++) put(t.x, g + k, t.z, B.LOG);
    const top = g + t.h + 3; // the roots, spreading out in the air
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { put(t.x + dx, top + 1, t.z + dz, B.LOG); put(t.x + dx * 2, top + 2, t.z + dz * 2, B.LOG); }
    put(t.x, top + 1, t.z, B.DIRT);
  }
  for (const c of CRAYONS) {
    const g = heightAt(c.x, c.z);
    for (let k = 1; k <= c.h; k++) for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      if (k === 1 && (dx || dz)) continue; // the tip goes into the ground
      const band = k >= c.h * 0.35 && k <= c.h * 0.7; // the paper wrapper
      put(c.x + dx, g + k, c.z + dz, band ? (dx === 0 || dz === 0 ? WOOL.paper : WOOL[c.c]) : WOOL[c.c]);
    }
  }
  practiceFence(world, put);
  pageLand(world, put); // owner 2026-12-07: Toytown's wall and towers, the frozen tops of the closed cliffs, the Big Knot's ink (pagelands.js)
  downsLand(world, put, heightAt); // overnight 2026-12-13/14: Doodle Downs' Ink Dam and doodles (rewrites the dam's box; world.downs, its need places)
  hillsLand(world, put); // A2: Bumpy Hills (rewrites its own box: the massif, its ice, the four steps' blocks; world.hills, its need places)
  // where the Scribble is: the patches (scribble.js draws them; their keys say which are cleared), the regions, the wall
  world.wobble = { patches: PATCHES.map(p => ({ ...p, y: p.y ?? heightAt(p.x, p.z) + 1 })), camp: { ...CAMP, y: BASE + 1 }, regions: REGIONS, knot: KNOT };
  // B (owner 2026-11-11: "why can't I ride or fly my creature here?"): the page keeps out building, never riders (`rideIn`). A rider who reaches a patch hops off as the fight starts (scribble.js).
  world.keeps.push({ name: 'wobble', rideIn: true, protect: [{ x0: 0, x1: W - 1, y0: 0, y1: 47, z0: 0, z1: D - 1 }], wallText: "This is the Wizard's drawing. No building here!" });
  world.people ??= []; // the Wizard at the Camp (step 6): his words follow your progress (WIZARD_LINES; scribble.js says them on a win)
  world.people.push({ name: 'The Wizard', title: 'The Wizard · Inkpot Camp', colors: { skin: 0xf2c9a0, hair: 0xf4f0ea, shirt: 0x6a3ab8, pants: 0x4a2a90 }, look: 'wizard',
    line: "The Scribble is in my very first drawing. Let's colour it back in! Grey means the Scribble.", pos: [WIZARD_SPOT.x, BASE + 1, WIZARD_SPOT.z], heading: Math.PI });
  world.flowAt = p => riverFlow(p) ?? lakeFlow(p) ?? caveFlow(p) ?? sluiceFlow(p) ?? rapidsFlow(world, p) ?? fallsFlow(world, p) ?? rapidsPush(p) ?? hillsFlow(p) ?? downsFlow(world, p); // (step D: the Sluice Gate's bubble jets; Freeze's rapids and falls)
  world.pushAt = p => rapidsFlow(world, p) ?? rapidsPush(p) ?? downsPush(world, p) ?? world.trials?.windy?.wind(p) ?? world.trials?.knot?.wind(p) ?? null; // (2026-12-11: Windy Heights' ribbon of wind: windyrun.js) // (owner 2026-12-07: the Ink Marsh's rapids, its only door: inkmarsh.js RAPIDS)
  world.fadedAt = (x, y, z) => fadedAt(world, x, y, z, world.slipT ?? 0); // (step D: a ghostly creature walks through these solid cells; slipthrough.js SlipRun keeps world.slipT) // (step D: the rapids' spray pushes a flier back too, and nobody grips the wet walls there)
  world.dragAt = p => sluiceDrag(p);
  world.stickyAt = p => (world.marsh?.clean ? null : inkSticky(p)); // (owner 2026-12-05, inkmarsh.js: the Ink Marsh's sticky ink caps everyone's speed; player.js reads it)
  world.liftAt = p => fanLift(world, p) ?? hillsLift(world, p); // (A2: Bumpy Hills' Swinging Fan)
  // (step D, Zap: a running fan's wind carries you up; player.js reads world.liftAt)
  world.flyCeiling = FLY_CEILING; // owner 2026-11-14: wings go up to the cloud layer, the same height everywhere (player.js fly; never 6 over whatever is under you here) // step D: the Sluice Gate's kelp slows a swimmer (player.js; undefined in every other world)
  world.skyDim = (x, y, z) => (y < CAVE.roof && inCave(x, z) ? CAVE.dim : 1); // Glowcap Caves: no daylight inside (world.skyAt: the blocks' baked light; main.js: underground) // the floating river's current, the lake's chutes and leads (player.js)
  world.groundAt = p => iceUnder(world, p) ?? darkIn(p) ?? twistAt(p) ?? (p && inHills(Math.floor(p.x), Math.floor(p.z)) ? GROUND.high : null); // Slippy Lake: on ice you slide; Glowcap Caves: inside it is dark (groundrules.js; the player and the fight ask it)
  world.spawnSpot = (arg, near) => wobbleSpot(world, arg, near); // creatures.js: where 'near:<arg>' creatures appear
  world.parts.push({ id: 'wobble', live: 'wobble' }); // wobblelive.js: the paint-pot hops (A3)
  world.realmBiome = (x, z) => REGIONS[regionAt(x, z)].biome;
  world.spawnAt = world.arrivals.wobble;
  return world;
}

// The Practice Book's fence (owner 2026-12-05: "a fenced corner"; overnight 2026-12-05: round the book, practicebook.js BOOK): white paper
// pickets two high on its border cells, a log post three high every six, and gates (a gap under a rainbow arch) where the ways in are.
// Built last, only into air (a place standing on the line keeps its blocks). Every gate has a clear walk 12 in and 4 out
// (tests/wobblecheck.mjs). Each gate: where its middle is, which way it faces out of the book (dx, dz), `half` its gap's half width.
// `camp` is the big gate north toward Inkpot Camp: a first-timer walks out of it (that saves practicebook.js PRACTICED).
export const GATES = BOOK_GATES;
const gateAt = (x, z) => GATES.find(g => (g.out[0] ? x === g.x && Math.abs(z - g.z) <= (g.half ?? 1) : z === g.z && Math.abs(x - g.x) <= (g.half ?? 1))) ?? null;
// a book cell on the line: in the book, with a neighbour that is not
export const onFence = (x, z) => inLab(x, z) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => !inLab(x + dx, z + dz));
export function practiceFence(world, put) {
  const free = (x, y, z) => world.get(x, y, z) === B.AIR;
  for (let x = BOOK.x0; x <= BOOK.x1; x++) for (let z = BOOK.z0; z <= BOOK.z1; z++) {
    if (!onFence(x, z) || gateAt(x, z)) continue;
    const g = world.ground[x + z * world.W], post = (x + z) % 6 === 0;
    if (world.get(x, g, z) === B.WATER || !free(x, g + 1, z)) continue; // (water, or a place on the line)
    for (let k = 1; k <= (post ? 3 : 2); k++) if (free(x, g + k, z)) put(x, g + k, z, post ? B.LOG : WOOL.paper);
  }
  const arch = [WOOL.fire, WOOL.electric, WOOL.grass, WOOL.water, WOOL.pixie, WOOL.light, WOOL.fire];
  world.colourSpots ??= [];
  for (const G of GATES) world.colourSpots.push([G.x + 0.5 + G.out[0] * 2, G.z + 0.5 + G.out[1] * 2, 5]); // (each gate's arch in colour from outside too: wobblelook.js paints these circles)
  for (const G of GATES) {
    const along = G.out[0] ? [0, 1] : [1, 0], g = world.ground[G.x + G.z * world.W], h = (G.half ?? 1) + 1, tall = h > 2 ? 6 : 4;
    const at = (s, k, id) => { const x = G.x + along[0] * s, z = G.z + along[1] * s; if (free(x, g + k, z)) put(x, g + k, z, id); }; // (only into air: never a place's block)
    for (const s of [-h, h]) for (let k = 1; k <= tall; k++) at(s, k, B.LOG);
    for (let s = -h; s <= h; s++) at(s, tall + 1, arch[(s + h) % arch.length]); // (the way through is the fence's gap: nothing is cleared)
  }
}

// Slippy Lake's blocks (the heights are heightAt's): ice over water inside the lake, snow on the shore, the islands and the hills, holes of
// open water in two rings, the chutes (an ice floor on snow, a snow kerb each side) and the leads (open water with sand under it).
function slippyLake(world, put) {
  const { x0, x1, z0, z1 } = LAKE.box;
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    const y = lakeHeight(x, z), on = lakeShape(x, z) <= 1, isle = on && isleAt(x, z), rock = on && (rockAt(x, z) || isle?.rock);
    if (rock) { for (let k = LAKE.y - 2; k <= y; k++) put(x, k, z, k === y ? B.SNOW : (x + k + z) % 3 ? B.STONE : B.COBBLE); } // rocks poking through, a snow cap
    else if (on && !isle) { put(x, y, z, holeAt(x, z) ? B.WATER : logAt(x, z) ? B.LOG : driftAt(x, z) ? B.SNOW : B.ICE); put(x, y - 1, z, B.WATER); put(x, y - 2, z, B.SAND); }
    else { put(x, y, z, !on && driftNoise(x, z) < 0.3 ? B.GRAVEL : B.SNOW); put(x, y - 1, z, B.DIRT); }
  }
  for (const c of CHUTES) for (let k = 0; k <= runLen(c); k++) {
    const z = c.z0 + k * c.dir, f = chuteFloor(c, z);
    for (let x = c.x0 - 1; x <= c.x1 + 1; x++) {
      const kerb = x < c.x0 || x > c.x1, top = kerb ? f + 1 : f;
      for (let y = world.ground[x + z * world.W] + 1; y <= top; y++) put(x, y, z, B.SNOW);
      for (let y = top + 1; y <= top + 8; y++) put(x, y, z, B.AIR); // (carved through the hill)
      if (!kerb) put(x, f, z, B.ICE);
      world.ground[x + z * world.W] = top;
    }
  }
  for (const l of LEADS) for (let k = 0; k <= runLen(l); k++) {
    const z = l.z0 + k * l.dir;
    for (let x = l.x0; x <= l.x1; x++) { for (let y = LAKE.y + 1; y <= LAKE.y + 3; y++) put(x, y, z, B.AIR); put(x, LAKE.y, z, B.WATER); put(x, LAKE.y - 1, z, B.WATER); put(x, LAKE.y - 2, z, B.SAND); world.ground[x + z * world.W] = LAKE.y; }
  }
  // snowy pines on the shore
  for (const [px, pz, h] of [...PINES, ...WOOD_PINES]) {
    const g = world.ground[px + pz * world.W];
    for (let k = 1; k <= h; k++) put(px, g + k, pz, B.PINE_LOG);
    for (let dy = 2; dy <= h + 1; dy++) { const r = dy > h ? 0 : dy < h - 1 ? 2 - (dy % 2) : 1; for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if ((dx || dz || dy > h) && Math.abs(dx) + Math.abs(dz) <= r + 0.5 && world.get(px + dx, g + dy, pz + dz) === B.AIR) put(px + dx, g + dy, pz + dz, B.PINE_LEAVES); }
  }
  // a little pine on the east island (where the leads come in), a snowy one on the west
  for (const [i, h] of [[LAKE.isles[0], 5], [LAKE.isles[1], 3]]) {
    const g = LAKE.y + 1;
    for (let k = 1; k <= h; k++) put(i.x, g + k, i.z, B.PINE_LOG);
    for (let dy = 2; dy <= h + 1; dy++) { const r = dy > h ? 0 : dy < h - 1 ? 1 : 0; for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if ((dx || dz || dy > h) && world.get(i.x + dx, g + dy, i.z + dz) === B.AIR) put(i.x + dx, g + dy, i.z + dz, B.PINE_LEAVES); }
  }
}
// Glowcap Caves' blocks (the heights are heightAt's: the cave floor inside, the hill's slopes and top round it): the cave floor (stone
// and gravel, grass under the skylights), the hill (stone inside, its walls with crystals, grass on its slopes and top), the roof
// (stalactites under it, never over a ring), the skylights (open from the floor to the sky), the tunnels' stairs, the pillars, Glowcaps
// set into the floor, the big mushrooms, the river.
function caveLand(world, put) {
  const { x0, x1, z0, z1, floor, roof } = CAVE, top = roof + 1;
  const noise = (x, z) => Math.sin(x * 0.37 + z * 0.21) * Math.cos(z * 0.29 - x * 0.13) + 0.5 * Math.sin((x + 2 * z) * 0.17);
  const hash = (x, y, z) => { const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); };
  // gems glow in the rock but light nothing (noLight): the cave stays dark, only the Glowcaps make pools of light (owner 2026-11-12: a few, not
  // too many: 0.6 % of the rock)
  const GEMS = [B.SAPPHIRE, B.RUBY, B.SUNSTONE], gem = (x, y, z) => GEMS[Math.floor(hash(z, x, y) * 3)];
  const rock = (x, y, z) => (hash(x, y, z) < 0.006 ? gem(x, y, z) : (x + y + z) % 4 ? B.STONE : B.COBBLE);
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    const g = world.ground[x + z * world.W], n = noise(x, z);
    if (!interior(x, z)) { for (let y = 1; y < g; y++) put(x, y, z, y >= g - 2 ? B.DIRT : rock(x, y, z)); continue; } // the hill round the cave (its inner face: rock with crystals)
    if (skylightAt(x, z)) continue; // a shaft of sun from the sky down to the grass on the floor
    if (world.get(x, g, z) === B.GRASS) put(x, g, z, n > 0.6 ? B.GRAVEL : B.STONE); // the cave's floor
    put(x, roof, z, hash(x, roof, z) < 0.005 ? gem(x, roof, z) : B.STONE); put(x, top, z, B.GRASS);   // the roof, the hill's top
    if (n > 0.55) { put(x, top, z, B.DIRT); put(x, top + 1, z, B.GRASS); }                         // lumps on the top
    if (n < -0.8 && !caveRingAt(x, z, 2)) put(x, roof - 1, z, hash(x, 1, z) < 0.08 ? gem(x, roof - 1, z) : B.STONE); // stalactites (never over a ring)
  }
  // the tunnels: stairs down into the cave, four high, cut into the hill
  for (const t of CAVE.tunnels) {
    const h0 = t.side === 'w' ? BASE + 1 : heightAt(t.x0, z0 - 1) + 1; // (where the stairs start: the ground outside)
    const xs = t.side === 'w' ? [x0, CAVE.wallX + 4] : [t.x0, t.x1], zs = t.side === 'w' ? [t.z0, t.z1] : [z0, CAVE.wallZ + 4]; // (the last steps may stand on the cave floor)
    for (let x = xs[0]; x <= xs[1]; x++) for (let z = zs[0]; z <= zs[1]; z++) {
      const f = tunnelFloor(t, x, z, h0);
      for (let y = floor; y <= f; y++) put(x, y, z, B.STONE_BRICKS);
      for (let y = f + 1; y <= f + CAVE.tunnelH; y++) put(x, y, z, B.AIR);
    }
  }
  for (const [tx, tz] of CAVE_PILLARS) for (let y = floor + 1; y < roof; y++) for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) put(tx + dx, y, tz + dz, rock(tx + dx, y, tz + dz));
  // Glowcaps set into the floor (nothing to trip over): never in a ring, a skylight or by the river
  for (let x = CAVE.wallX + 2; x <= x1 - 1; x += 11) for (let z = CAVE.wallZ + 2; z <= z1 - 1; z += 11) {
    const mx = x + ((x * 7 + z * 3) % 4) - 1, mz = z + ((x * 3 + z * 5) % 4) - 1;
    if (!inCave(mx, mz) || caveRingAt(mx, mz, 1.5) || Math.abs(mx - CAVE_RIVER.x0) < 4) continue;
    if (world.get(mx, floor + 1, mz) !== B.AIR) continue;
    put(mx, floor, mz, B.GLOWCAP); if ((mx + mz) % 3 === 0 && inCave(mx + 1, mz)) put(mx + 1, floor, mz, B.GLOWCAP); // (one or two caps)
  }
  // the big glowing mushrooms in two skylights: a stalk, a round cap of Glowcap, a chest on top, a Bounce Block beside it
  for (const m of BIG_SHROOMS) {
    for (let k = 1; k <= m.stalk; k++) put(m.x, floor + k, m.z, B.SANDSTONE);
    for (let dx = -m.cap; dx <= m.cap; dx++) for (let dz = -m.cap; dz <= m.cap; dz++) {
      const d = Math.hypot(dx, dz);
      if (d <= m.cap + 0.3) put(m.x + dx, floor + m.stalk + 1, m.z + dz, B.GLOWCAP);
      if (d > m.cap - 0.9 && d <= m.cap + 0.3) put(m.x + dx, floor + m.stalk, m.z + dz, B.GLOWCAP); // the cap's rim hangs down
    }
    put(m.x, floor + m.stalk + 2, m.z, B.CHEST);
    const [sx, sz] = m.spring; put(sx, floor, sz, B.BOUNCE);
  }
  // the river: open water two deep, flush with the floor, sand under it
  for (let z = CAVE_RIVER.z1; z <= CAVE_RIVER.z0; z++) for (let x = CAVE_RIVER.x0; x <= CAVE_RIVER.x1; x++) {
    for (let y = floor + 1; y <= floor + 3; y++) put(x, y, z, B.AIR);
    put(x, floor, z, B.WATER); put(x, floor - 1, z, B.WATER); put(x, floor - 2, z, B.SAND);
  }
  world.cave = { floor, roof, skylights: SKYLIGHTS, river: CAVE_RIVER, tunnels: CAVE.tunnels };
}
// The dark: inside the cave the ground's rule is groundrules.js Dark (you see only inside your light)
export function darkIn(p) { return p && inCave(Math.floor(p.x), Math.floor(p.z)) && p.y < CAVE.roof ? GROUND.dark : null; }
// The cave river's current (blocks a second; in its water only; the last bit lifts you out into the skylight by the knot), or null
export function caveFlow(p) {
  const R = CAVE_RIVER, z = Math.floor(p.z);
  if (p.x < R.x0 - 0.3 || p.x > R.x1 + 1.3 || z > R.z0 || z < R.z1 - 1) return null;
  const g = heightAt(R.x0, z), end = z - R.z1;
  if (p.y > g + (end < 2.5 ? 2.2 : 0.95)) return null; // (only a swimmer in it)
  return { x: ((R.x0 + R.x1 + 1) / 2 - p.x) * 2, z: R.dir * R.speed, y: end < 2.5 ? 10.5 : 0 };
}
// The ground's rule where p stands (groundrules.js): ice under your feet (or under you in a jump, up to 3 blocks down) = slide.
// (Over an edge, held up by the ice behind you, the corners of your feet count: you glide off the edge, never stop on it.)
export function iceUnder(world, p) {
  if (!inLakeBox(Math.floor(p.x), Math.floor(p.z))) return null;
  const under = (x, z) => { for (let y = Math.floor(p.y - 0.05); y >= Math.floor(p.y) - 3; y--) { const b = world.get(x, y, z); if (b !== B.AIR) return b; } return B.AIR; };
  const b = under(Math.floor(p.x), Math.floor(p.z));
  if (b === B.ICE) return GROUND.ice;
  if (b !== B.AIR && b !== B.WATER) return null;
  for (const [dx, dz] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) if (under(Math.floor(p.x + dx), Math.floor(p.z + dz)) === B.ICE) return GROUND.ice;
  return null;
}
// The lake's pushes (blocks a second): down a chute, along a lead (in its water; the last bit lifts you out onto the island), or null.
export function lakeFlow(p) {
  const x = Math.floor(p.x), z = Math.floor(p.z);
  for (const c of CHUTES) if (inRun(c, x, z) && p.y >= chuteFloor(c, z) + 0.5 && p.y < chuteFloor(c, z) + 3) return { x: ((c.x0 + c.x1 + 1) / 2 - p.x) * 2, z: c.dir * c.speed, y: 0 };
  for (const l of LEADS) if (p.x >= l.x0 - 0.3 && p.x <= l.x1 + 1.3 && along(l, z) >= 0 && along(l, z) <= runLen(l) + 1) {
    const end = runLen(l) - along(l, z);
    if (p.y > LAKE.y + (end < 2.5 ? 2.2 : 0.95)) continue; // (only a swimmer in it; the ice beside it stays still)
    return { x: ((l.x0 + l.x1 + 1) / 2 - p.x) * 2, z: l.dir * l.speed, y: end < 2.5 ? 10.5 : 0 }; // (10.5: a push that climbs one block out of the water)
  }
  return null;
}

// The guide in Wobbleland (step 6 fills in the patches through scribble.js; until then: the nearest uncleared patch, else the way back).
// The floating river's current at a place (blocks a second; y = a lift over the next step), or null off it.
export function riverFlow(p) {
  const R = RIVER_UP;
  if (p.x < R.x0 - 0.3 || p.x > R.x1 + 1.3 || p.z < R.z1 - 2 || p.z > R.z0 + 1) return null; // (2 more onto the hill: off the edge)
  const lvl = riverY(Math.floor(p.z)), next = riverY(Math.floor(p.z - 1.2)), mid = (R.x0 + R.x1 + 1) / 2;
  if (p.y < lvl - 1 || p.y > lvl + 1.6) return null;
  return { x: (mid - p.x) * 2, z: -R.speed, y: next > lvl || p.z < R.z1 + 2.5 ? 7 : 0 }; // downstream is north (-z); a step up ahead lifts you
}
// Where a 'near:<arg>' creature appears (owner 2026-11-11: freed creatures stay near their patch; floating hills have their own):
// 'patch<id>' = round its cleared ring, 'float' = on top of a floating hill. Only within 45 of the player, else none this time.
export function wobbleSpot(world, arg, near) {
  const rnd = Math.random, ok = (x, z) => !near || Math.hypot(x - near.x, z - near.z) < 45;
  if (arg === 'float') {
    const f = FLOATERS.filter(q => ok(q.x, q.z))[Math.floor(rnd() * FLOATERS.length)];
    if (!f) return null;
    const a = rnd() * Math.PI * 2, r = 1 + rnd() * 1.6, x = Math.floor(f.x + Math.cos(a) * r), z = Math.floor(f.z + Math.sin(a) * r);
    return world.get(x, f.y + 1, z) === B.AIR && world.get(x, f.y, z) === B.GRASS ? { x, y: f.y + 1, z } : null; // (on the hill's grass)
  }
  if (arg === 'isle') { // Slippy Lake: on an island's snow
    const i = LAKE.isles[Math.floor(rnd() * LAKE.isles.length)];
    if (!ok(i.x, i.z)) return null;
    const a = rnd() * Math.PI * 2, r = 1.2 + rnd() * (i.r - 1.4), x = Math.floor(i.x + 0.5 + Math.cos(a) * r), z = Math.floor(i.z + 0.5 + Math.sin(a) * r);
    return world.get(x, LAKE.y + 2, z) === B.AIR && world.get(x, LAKE.y + 1, z) === B.SNOW ? { x, y: LAKE.y + 2, z } : null;
  }
  if (arg === 'hills') return hillsSpot(world, near); // A2: Bumpy Hills' plateau
  if (arg === 'downs') return downsSpot(world, near); // Doodle Downs' Ink Dam: its Mill and Thorn Yards
  if (arg === 'toytown') { // 2026-12-11: Clockwork Toytown's Clock Square
    const b = TOY_YARDS.square, x = Math.floor(b.x0 + 1 + rnd() * (b.x1 - b.x0 - 1)), z = Math.floor(b.z0 + 1 + rnd() * (b.z1 - b.z0 - 1));
    return ok(x, z) && world.get(x, 11, z) === B.AIR && world.get(x, 12, z) === B.AIR ? { x, y: 11, z } : null;
  }
  if (arg === 'knot') { // 2026-12-12: the Big Knot's Thorn Yard and Nest
    const b = rnd() < 0.5 ? KNOT_YARDS2.thorn : KNOT_YARDS2.nest, x = Math.floor(b.x0 + 1 + rnd() * (b.x1 - b.x0 - 1)), z = Math.floor(b.z0 + 1 + rnd() * (b.z1 - b.z0 - 1)), y = b.floor + 1;
    return ok(x, z) && world.get(x, y, z) === B.AIR && world.get(x, y + 1, z) === B.AIR && world.get(x, y - 1, z) !== B.AIR ? { x, y, z } : null;
  }
  if (arg === 'windy') { // 2026-12-11: Windy Heights: on an isle's cloud
    const I = Object.values(WINDY_ISLES)[Math.floor(rnd() * 3)], b = I.boxes[0], x = Math.floor(b.x0 + 1 + rnd() * (b.x1 - b.x0 - 1)), z = Math.floor(b.z0 + 1 + rnd() * (b.z1 - b.z0 - 1));
    return ok(x, z) && world.get(x, WTOP + 1, z) === B.AIR && world.get(x, WTOP, z) === B.CLOUD ? { x, y: WTOP + 1, z } : null;
  }
  if (arg === 'skylight') { // Glowcap Caves: in a skylight's shaft of sun
    const c = SKYLIGHTS[Math.floor(rnd() * SKYLIGHTS.length)];
    if (!ok(c.x, c.z)) return null;
    const a = rnd() * Math.PI * 2, r = 1 + rnd() * (c.r - 1.5), x = Math.floor(c.x + 0.5 + Math.cos(a) * r), z = Math.floor(c.z + 0.5 + Math.sin(a) * r), y = heightAt(x, z) + 1;
    return world.get(x, y, z) === B.AIR && world.get(x, y - 1, z) === B.GRASS ? { x, y, z } : null;
  }
  const p = PATCHES.find(q => `patch${q.id}` === arg);
  if (!p || !ok(p.x, p.z)) return null;
  const a = rnd() * Math.PI * 2, r = 3 + rnd() * 8.4, x = Math.floor(p.x + Math.cos(a) * r), z = Math.floor(p.z + Math.sin(a) * r);
  if (p.y != null) return world.get(x, p.y, z) === B.AIR && world.get(x, p.y - 1, z) !== B.AIR ? { x, y: p.y, z } : null; // (2026-12-11: a patch up on an isle)
  return { x, y: heightAt(x, z) + 1, z };
}
const SIZE_RANK = { smudge: 0, tangle: 1, knot: 2 };
// the tunnel on the shortest way from p to patch q: its top (`out`, just outside the hill) and its foot (`in`, on the cave floor)
export function caveMouth(p, q) {
  const ends = t => (t.side === 'w' ? { t, out: { x: CAVE.x0 - 1.5, z: (t.z0 + t.z1 + 1) / 2 }, in: { x: CAVE.wallX + 3.5, z: (t.z0 + t.z1 + 1) / 2 } }
    : { t, out: { x: (t.x0 + t.x1 + 1) / 2, z: CAVE.z0 - 1.5 }, in: { x: (t.x0 + t.x1 + 1) / 2, z: CAVE.wallZ + 4.5 } });
  const len = e => Math.hypot(e.out.x - p.x, e.out.z - p.z) + Math.hypot(q.x - e.in.x, q.z - e.in.z);
  return CAVE.tunnels.map(ends).sort((a, b) => len(a) - len(b))[0];
}
// Owner 2026-12-05: the Practice Book's fence stands between some places; the arrow never points into it. Inside the book it leads out
// through the nearest gate first; outside, if the straight way crosses it, round one of its outer corners (pure).
const LAB_CORNERS = [{ x: BOOK.x0 - 1.5, z: BOOK.z0 - 1.5 }, { x: BOOK.x1 + 1.5, z: BOOK.z0 - 1.5 }];
const crossesLab = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az)); for (let i = 1; i < n; i++) { const t = i / n; if (inLab(Math.floor(ax + (bx - ax) * t), Math.floor(az + (bz - az) * t))) return true; } return false; };
// The way out of the Practice Book (pure, built once per world): a search from every gate over the cells you can walk (a step of at most
// one block up or down, two free blocks over it), so the arrow goes round the places' buildings, never into a wall.
function labFlow(world) {
  if (world.labFlow) return world.labFlow;
  const W = world.W, D = world.D, N = W * D, dist = new Int32Array(N).fill(-1), ys = new Int16Array(N), best = new Int32Array(N).fill(1 << 30), buckets = [[]];
  const get = (x, y, z) => (x < 0 || z < 0 || x >= world.W || z >= world.D || y < 0 ? B.STONE : world.get(x, y, z));
  const solid = (x, y, z) => { const b = get(x, y, z); return b !== B.AIR && b !== B.WATER; };
  const stand = (x, z, near) => { for (let y = near + 1; y >= near - 1; y--) { if (get(x, y - 1, z) === B.AIR) continue; return solid(x, y, z) || solid(x, y + 1, z) ? null : y; } return null; };
  // (overnight 2026-12-05: cheapest, not shortest: a step up or down or a wet cell costs LAB_STEP, so the arrow keeps to the book's flat
  // grass between the places instead of leading through a place's pool or over its steps)
  const push = (i, c, y) => { if (c >= best[i]) return; best[i] = c; ys[i] = y; (buckets[c] ??= []).push(i); };
  for (const G of GATES) for (let d = -(G.half ?? 1); d <= (G.half ?? 1); d++) {
    const x = G.x + (G.out[0] ? 0 : d), z = G.z + (G.out[1] ? 0 : d);
    if (x < W && z < D) push(x + z * W, 0, world.ground[x + z * world.W] + 1);
  }
  for (let c = 0; c < buckets.length; c++) for (const i of buckets[c] ?? []) {
    if (dist[i] >= 0 || best[i] !== c) continue;
    dist[i] = c;
    const x = i % W, z = (i - x) / W;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, nz = z + dz, j = nx + nz * W;
      if (nx < 0 || nz < 0 || nx >= W || nz >= D || dist[j] >= 0 || !inLab(nx, nz)) continue;
      const y = stand(nx, nz, ys[i]);
      if (y == null) continue;
      push(j, c + (y !== ys[i] || get(nx, y - 1, nz) === B.WATER || get(nx, y, nz) === B.WATER ? LAB_STEP : 1), y);
    }
  }
  return (world.labFlow = { dist, W, D });
}
const LAB_STEP = 8;
export function aroundLab(p, x, z, world = null) {
  if (inLab(Math.floor(x), Math.floor(z))) return { x, z };
  if (inLab(Math.floor(p.x), Math.floor(p.z))) {
    const out = g => ({ x: g.x + 0.5 + g.out[0] * 3, z: g.z + 0.5 + g.out[1] * 3 });
    const F = world?.get && world.ground ? labFlow(world) : null, at = (cx, cz) => (F && cx >= 0 && cz >= 0 && cx < F.W && cz < F.D ? F.dist[cx + cz * F.W] : -1);
    let cx = Math.floor(p.x), cz = Math.floor(p.z);
    if (at(cx, cz) > 0) { // downhill on the flow for a few cells: the arrow points along the way out
      for (let k = 0; k < 4; k++) {
        let best = null;
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = at(cx + dx, cz + dz); if (v >= 0 && v < at(cx, cz) && (!best || v < best[2])) best = [cx + dx, cz + dz, v]; }
        if (!best) break;
        [cx, cz] = best;
        if (best[2] === 0) break;
      }
      return { x: cx + 0.5, z: cz + 0.5 };
    }
    const on = gateAt(cx, cz);
    if (on) return out(on); // (on a gate: straight through it)
    const len = g => Math.hypot(g.x - p.x, g.z - p.z) + Math.hypot(out(g).x - x, out(g).z - z);
    const g = GATES.slice().sort((a, b) => len(a) - len(b))[0];
    return { x: g.x + 0.5, z: g.z + 0.5 }; // (no way known from here, e.g. on a roof: toward the gate on the way)
  }
  if (!crossesLab(p.x, p.z, x, z)) return { x, z };
  const cost = c => Math.hypot(c.x - p.x, c.z - p.z) + Math.hypot(x - c.x, z - c.z) + (crossesLab(p.x, p.z, c.x, c.z) || crossesLab(c.x, c.z, x, z) ? 1000 : 0);
  return LAB_CORNERS.slice().sort((a, b) => cost(a) - cost(b))[0];
}
export function wobbleAim(world, p, game) {
  const open = openPatches(game?.beaten, world.wobble?.patches || []);
  const rank = q => SIZE_RANK[q.size] ?? 1; // A1: the packed meadow puts tangles as near as smudges: the arrow shows the small ones first
  const sky = q => (REGIONS[q.region]?.sky ? 1 : 0); // (2026-12-11: Windy Heights' isles last: they are reached through Toytown)
  const q = open.sort((a, b) => sky(a) - sky(b) || rank(a) - rank(b) || Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
  const word = q && (q.size === 'knot' ? 'Knot' : q.size === 'tangle' ? 'Tangle' : 'Smudge');
  // Glowcap Caves: the cave is down inside the hill: the arrow leads to the top of a tunnel, down its stairs, then on (and back out
  // the same way)
  const ix = Math.floor(p.x), iz = Math.floor(p.z), down = interior(ix, iz) && p.y < CAVE.roof, inT = inTunnel(ix, iz) && p.y < heightAt(ix, iz) + 0.5; // (on the hill over a tunnel is not in it)
  if (q && (q.region === 'cave') !== down) {
    const e = caveMouth(down ? { x: q.x, z: q.z } : p, down ? p : q), going = q.region === 'cave';
    const near = (pt, r) => Math.hypot(pt.x - p.x, pt.z - p.z) < r;
    const t = e.t, lane = t.side === 'w' ? p.z >= t.z0 && p.z < t.z1 + 1 && p.x < CAVE.wallX + 5 : p.x >= t.x0 && p.x < t.x1 + 1 && p.z < CAVE.wallZ + 5; // (lined up with its stairs)
    const to = going ? (inT || lane || near(e.out, 2.5) ? e.in : e.out) : (inT || (lane && down) ? e.out : e.in);
    const v = aroundLab(p, to.x, to.z, world);
    return { x: v.x, z: v.z, text: (a, d) => (going ? `🕳️ ${word} down in the cave ${a} ${d}m` : `🕳️ Way up ${a} ${d}m`) };
  }
  if (q?.region === 'knot') { const r = knotRoute(p, q, pp => hillsRoute(pp, HILL_PATCHES[0], !!world.marsh?.clean)), v = r.here || inKnot(p) ? r : aroundLab(p, r.x, r.z, world); return { x: v.x, z: v.z, text: (a, m) => `${r.label} ${a} ${m}m` }; } // 2026-12-12: the Big Knot's way: down to the castle's foot, the Thorn Gate, over the pit, through the tunnel, up
  if (q?.region === 'windy') { const r = windyRoute(p, q), v = r.up ? r : aroundLab(p, r.x, r.z, world); return { x: v.x, z: v.z, text: (a, m) => `${r.label} ${a} ${m}m` }; } // 2026-12-11: Windy Heights' way: through Toytown, up the crag, over the isles
  if (q?.region === 'downs' && inDownsJourney(q)) { const r = downsRoute(p, q), v = aroundLab(p, r.x, r.z, world); return { x: v.x, z: v.z, text: (a, m) => `${r.label} ${a} ${m}m` }; } // overnight 2026-12-13/14: the Ink Dam's way goes through its steps
  if (q?.region === 'toytown') { const r = toytownRoute(p, q), v = aroundLab(p, r.x, r.z, world); return { x: v.x, z: v.z, text: (a, m) => `${r.label} ${a} ${m}m` }; } // 2026-12-11: Toytown's way goes through its steps
  if (q?.region === 'hills') { const r = hillsRoute(p, q, !!world.marsh?.clean), v = aroundLab(p, r.x, r.z, world); return { x: v.x, z: v.z, text: (a, m) => `${r.label ?? `✏️ ${word}`} ${a} ${m}m` }; } // A2: Bumpy Hills' way goes through its steps
  if (q) { const v = aroundLab(p, q.x + 0.5, q.z + 0.5, world); return { x: v.x, z: v.z, text: (a, m) => `✏️ ${word} ${a} ${m}m` }; }
  const d = world.doors?.[0]?.stand;
  return d ? { x: d[0], z: d[2], text: (a, m) => `🖼️ Way back ${a} ${m}m` } : null;
}

// The Paper Door (step 3): a crumpled-paper door in the south wall of the Wizard's tower on his island in the Swirl (world.swirl.wizard),
// drawn only for his Ally (portal.js). Its three-by-three cells and where you stand when you come back up (in front of it, looking south).
export function paperDoor(world) {
  const wz = world?.swirl?.wizard;
  if (!wz?.box) return null;
  const y0 = wz.box.y0, z = wz.box.z1, cells = [];
  for (let dx = -1; dx <= 1; dx++) for (let k = 0; k < 3; k++) cells.push([wz.x + dx, y0 + k, z]);
  return { cells, stand: [wz.x + 0.5, y0, z + 2.5, Math.PI] };
}
// The Wizard's words after a patch is cleared (n = patches cleared in the region, of = how many it has).
const NEXT_WORDS = { meadow: 'Next: Slippy Lake, west of the meadow!', lake: 'Next: Glowcap Caves, east of the meadow.', cave: 'Next: Scribble Castle, south-east of the caves!', hills: 'Next: Clockwork Toytown! Its gate is in the wall north of Doodle Downs.', toytown: 'Next: Windy Heights! Climb the crag in the Clock Square.', windy: 'Next: the Ink Dam! Its gate is in Doodle Downs, north of the meadow.', downs: 'Next: the Big Knot! The Thorn Gate is in the castle\'s foot.', knot: 'The Scribble is free of its knot!' }; // (A2: Bumpy Hills)
const KNOT_WORDS = { meadow: 'Be careful: something grumbles in there!', lake: 'Be careful: something big and icy waits in there!', cave: 'Be careful: something big hides in the dark there!', hills: 'Be careful: something big stomps on the summit!', toytown: 'Be careful: something big ticks in the Clock Square!', downs: 'Be careful: something big and inky waits by the inkwell!', windy: 'Be careful: something huge floats on the Knot Isle!' , knot: 'Be careful: the Scribble itself waits in its Nest!' };
const FIRST_WORDS = { lake: '🧙 You did it! Ice is slippy, but you kept your feet!', cave: '🧙 You did it! Even in the dark, you found the way!', hills: '🧙 You did it! Up and up, one creature after another!', toytown: '🧙 You did it! Every toy is a little brighter!', downs: '🧙 You did it! The ink is running clearer already!', windy: '🧙 You did it! You rode the wind!' , knot: '🧙 You did it! Even the Scribble\'s own thorns let go!' };
export function wizardLine(n, of, region = 'meadow') {
  const name = REGIONS[region]?.name ?? 'Puddle Meadow';
  if (n >= of) return `🧙 ${name} is bright again! ${NEXT_WORDS[region] ?? ''}`.trim();
  if (n === 1) return FIRST_WORDS[region] ?? '🧙 You did it! Look, the colour is coming back!';
  if (n === of - 1) return `🧙 Only the big knot is left. ${KNOT_WORDS[region] ?? KNOT_WORDS.meadow}`;
  return `🧙 Wonderful! ${of - n} more to go.`;
}
export const PAPER_WORDS = {
  prompt: how => `The Paper Door · ${how} to go down`, action: 'Down!',
  first: "The Scribble is in my very first drawing. Let's colour it back in!",
};
