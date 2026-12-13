// Block definitions and the procedurally drawn pixel-art texture atlas.
import { BLOCK_RECIPES } from './craftcore.js';

const TILE = 16;

// Tile indices inside the atlas (a grid of 16x16 tiles, see ATLAS_COLS).
export const T = {
  GRASS_TOP: 0, GRASS_SIDE: 1, DIRT: 2, STONE: 3, SAND: 4, WATER: 5,
  LOG_SIDE: 6, LOG_TOP: 7, LEAVES: 8, PLANKS: 9, COBBLE: 10,
  SNOW: 11, SNOW_SIDE: 12, BRICK: 13, WOOL0: 14,
};

// Coloured "wool" blocks, one per creature type, used for gym roofs and carpets.
const WOOL_TYPES = [
  'normal', 'fire', 'water', 'grass', 'electric', 'rock', 'ice', 'bug', 'ghost',
  'mind', 'metal', 'toxic', 'pixie', 'drake', 'rainbow', 'cosmic', 'sound', 'bone', 'alien',
  'sky', 'slime', 'light', 'paper', // T10 gyms: ids 49-52 (see WOOL below)
  'time', 'camo', 'cyber', // T18: ids 54-56
  'cozy', 'treasure', // T21: ids 68-69
  'food', 'squad', 'dream', 'parkour', // wave 11 (T33-T36): ids 79-82
  'ninja', // wave 12 (T37): id 113
  'tiny', 'pirate', 'racer', 'ball', // wave 14 (T40): ids 140-143
  'portal', // wave 15 (T42): id 215
  'funfair', // wave 15 (T43): id 224
  'surprise', // wave 15 (T44): id 235
  'atlantis', // wave 15 (T41): id 204
  'doodle', // wave 15 (T45): id 244
  'knight', // T49 (the Castle): id 254
  'bubble', // the Bubble Well: id 255
  'gravity', // Cube Planets: id 149
  'custom', // the Wizard's Tower (Custom type): id 137, Canvas Wool
  'mirror', // wave 18, the Mirror Palace: id 138
];
const WOOL_RGB = {
  normal: [200, 196, 170], fire: [222, 96, 40], water: [60, 110, 220], grass: [80, 170, 70], electric: [240, 200, 40],
  rock: [160, 130, 80], ice: [150, 220, 235], bug: [140, 170, 30], ghost: [110, 80, 160],
  mind: [235, 120, 175], metal: [170, 180, 190], toxic: [140, 70, 180], pixie: [255, 175, 220], drake: [95, 90, 220],
  rainbow: [255, 255, 255], cosmic: [48, 50, 130], sound: [60, 200, 180], bone: [236, 228, 205], alien: [140, 225, 90],
  sky: [150, 210, 255], slime: [120, 220, 110], light: [255, 228, 110], paper: [250, 248, 240],
  time: [222, 170, 80], camo: [110, 150, 80], cyber: [40, 52, 80],
  cozy: [200, 110, 90], treasure: [230, 185, 60],
  food: [235, 110, 70], squad: [70, 150, 210], dream: [185, 150, 240], parkour: [225, 60, 60],
  ninja: [46, 40, 66],
  tiny: [230, 192, 138], pirate: [200, 90, 80], racer: [255, 150, 60], ball: [120, 190, 255],
  portal: [150, 110, 235], // T42
  funfair: [255, 150, 200],
  surprise: [248, 168, 58],
  atlantis: [70, 170, 170], // T41
  doodle: [236, 232, 220], // T45
  knight: [150, 165, 190], // T49: steel blue-grey with a gold cross
  bubble: [176, 228, 250], // the Bubble Well: soap blue with rainbow bubble rings
  gravity: [92, 70, 168], // Cube Planets: deep violet with a gold orbit ring and a little moon
  custom: [250, 245, 230], // the Custom type: cream linen
  mirror: [206, 204, 234], // wave 18, the Mirror Palace: lilac-silver with a white diagonal sheen
};
// More tiles after the wool ones.
const MORE_TILES = [
  'ICE', 'GRAVEL', 'SANDSTONE', 'SANDSTONE_TOP', 'CACTUS_SIDE', 'CACTUS_TOP', 'MUD', 'PINE_SIDE', 'PINE_LEAVES',
  'FLOWERS', 'CRYSTAL', 'GLASS', 'STONE_BRICKS', 'LAMP', 'COAL_ORE', 'GOLD_ORE',
  'GLOWCAP', 'CHEST_SIDE', 'CHEST_TOP', 'CHEST_OPEN_TOP', 'CLOUD',
  'LASER_RED', 'LASER_BLUE', 'LASER_FRIEND', 'SWITCH_RED_TOP', 'SWITCH_BLUE_TOP', 'FRIEND_PAD_TOP', 'RESET_BUTTON', 'CLOCK_DOOR', // T19
  'SUNSTONE', 'RUBY', 'SAPPHIRE', // T20 treasure blocks
  'DOORMAT_TOP', 'DOORMAT_SIDE', 'BED_TOP', 'BED_SIDE', 'FIREPLACE', 'FIREPLACE_TOP', // T22 home blocks
  'KEY_CHEST_SIDE', 'KEY_CHEST_TOP', 'VAULT_DOOR', // T23 Treasure Vault blocks
  'STAR_BLOCK', 'RAINBOW_BRICK', 'TROPHY_SIDE', 'TROPHY_TOP', // T29 mission blocks
  'WAKE_STONE', // T31 realms
  'POT_SIDE', 'POT_TOP', 'POT_GOLD', 'POT_BURNT', 'STOVE_SIDE', 'STOVE_TOP', // T33 Restaurant
  'SOFT_MAT', 'CHECKPOINT_TOP', 'CHECKPOINT_ON_TOP', 'BEAM_TOP', 'BEAM_SIDE', // T36 parkour
  'BOUNCE_TOP', 'BOUNCE_SIDE', 'DREAM_GRASS_TOP', 'DREAM_GRASS_SIDE', // T35 dream
  // T36.5 Obstacle Course: crumble, blink, zap, pusher, spring and exit pad tiles
  'CRUMBLE', 'CRUMBLE_SHAKE', 'BLINK', 'BLINK_WARN', 'ZAP_OFF_TOP', 'ZAP_WARN_TOP', 'ZAP_ON_TOP',
  'PUSHER', 'PUSHER_WARN', 'PUSHER_HEAD', 'SPRING_TOP', 'SPRING_SIDE', 'EXIT_TOP',
  'DANCE_0', 'DANCE_1', 'DANCE_2', 'DANCE_3', 'DANCE_0_LIT', 'DANCE_1_LIT', 'DANCE_2_LIT', 'DANCE_3_LIT', // Echo Gym dance floor
  // T37b Shadow Dojo: nightingale boards, tatami, paper screen, barrel, tall grass, paper lantern, stone lantern (dark / lit),
  // a watcher's lantern light on the floor, maple leaves
  'NIGHTINGALE', 'TATAMI', 'SHOJI', 'BARREL_SIDE', 'BARREL_TOP', 'TALL_GRASS', 'PAPER_LANTERN', 'STONE_LANTERN', 'STONE_LANTERN_ON',
  'LANTERN_LIGHT', 'MAPLE_LEAVES',
  // T38a swirl: the Portal Door (dim, swirling, frame), the Swirl's stone (top / side), picture frame, cloth, star stone, Wizard stone
  'PORTAL_DIM', 'PORTAL', 'PORTAL_FRAME', 'SWIRL_STONE_TOP', 'SWIRL_STONE', 'PICTURE_FRAME', 'CLOTH', 'STAR_STONE', 'WIZARD_STONE',
  // T38d swirl looks: SWIRL_PAINT and SWIRL_CLOUD must stay next to each other (one tint range, see caves.js swirlTint)
  'SWIRL_PAINT', 'SWIRL_CLOUD', 'GLOW_PUFF', 'GLOW_PUFF_MINT', 'BRISTLE_SIDE', 'BRISTLE_TOP',
  // T40 base (wave 14): a ready picture frame, the way back to the Swirl, the Boss's stand
  'PICTURE', 'WAY_BACK', 'BOSS_STAND_TOP', 'BOSS_STAND_SIDE',
  // T40d Ball Stadium: pitch stripes, chalk line, goal post, net, court floor and line, hoop, backboard, stadium seat (top / side)
  'PITCH_LIGHT', 'PITCH_DARK', 'PITCH_LINE', 'GOAL_POST', 'GOAL_NET', 'COURT_FLOOR', 'COURT_LINE', 'HOOP_RIM', 'BACKBOARD', 'SEAT_TOP', 'SEAT_SIDE',
  // T40c Race Track: asphalt, white line, chequer, kerb, boost pad (2), start light (3), tyre wall (2)
  'ASPHALT', 'TRACK_LINE', 'CHECKER', 'KERB', 'BOOST_PAD', 'BOOST_PAD_LIT', 'START_LIGHT', 'START_RED', 'START_GREEN', 'TYRE_SIDE', 'TYRE_TOP',
  // Race Track v2 (owner 2026-10-27): the orange flyover, its rails, the jump ramp
  'HOT_TRACK', 'HOT_SIDE', 'HOT_RAIL', 'KICKER',
  // T40a Giant House: kitchen floor (two), wallpaper, counter top / cupboard side, giant wood, cookie (top / side), crumb, fan grill, chrome,
  // fan switch (off / on), toy track, train remote button, tap handle, cat fur / sleeping eye / open eye, keyhole
  'FLOOR_TILE', 'FLOOR_TILE_DARK', 'WALLPAPER', 'COUNTER_TOP', 'CUPBOARD_SIDE', 'TABLE_WOOD', 'COOKIE_TOP', 'COOKIE_SIDE', 'CRUMB', 'FAN_GRILL',
  'CHROME', 'FAN_SWITCH', 'FAN_SWITCH_ON', 'TRACK_TOP', 'REMOTE_BUTTON', 'TAP_HANDLE', 'CAT_FUR', 'CAT_EYE', 'CAT_EYE_OPEN', 'KEYHOLE',
  // T44 / T48 Surprise Party (wave 15): gift wrap, party floor, present (side / top), gold present, pop-up box (lid / side / open), cake (side), candle flame, cake (top)
  'SU_WRAP', 'SU_FLOOR', 'SU_PRESENT', 'SU_PRESENT_TOP', 'SU_GOLD_PRESENT', 'SU_BOX_TOP', 'SU_BOX_SIDE', 'SU_BOX_OPEN', 'SU_CAKE', 'SU_FLAME', 'SU_CAKE_TOP',
  // T40b pirate (wave 14): ship planks, deck, rope ladder, cannon pad, target, rope post, palm, flag, chest (closed / open), wheel, coral, shell sand
  'HULL', 'DECK', 'ROPE_LADDER', 'CANNON_PAD', 'TARGET', 'ROPE_POST', 'ROPE_POST_TOP', 'PALM', 'PALM_TOP', 'PALM_LEAVES',
  'PIRATE_FLAG', 'BIG_CHEST', 'BIG_CHEST_TOP', 'BIG_CHEST_OPEN', 'WHEEL', 'CORAL', 'SHELL_SAND',
  // T42 portal (wave 15): the Portal House in the Swirl: lilac wall (top), swirl floor, white swirl pad, orange rim, roof (top / side), rail, shut door
  'PO_WALL', 'PO_WALL_TOP', 'PO_FLOOR', 'PO_PANEL', 'PO_RIM', 'PO_ROOF', 'PO_ROOF_SIDE', 'PO_RAIL', 'PO_SHUT', 'PO_PEACH',
  /* ==== T43 funfair tiles ==== */
  // floor (top / side), bumper floor, bumper rail (top / side), trampoline (top / side), carousel deck, coaster rail, white lattice, marquee bulbs,
  // red and white stripe, star stage
  'FF_FLOOR_A', 'FF_FLOOR_B', 'FF_BUMPER_FLOOR', 'FF_RAIL_TOP', 'FF_RAIL_SIDE', 'FF_TRAMP_TOP', 'FF_TRAMP_SIDE', 'FF_DECK', 'FF_RAIL', 'FF_LATTICE',
  'FF_MARQUEE', 'FF_STRIPE', 'FF_STAGE',
  /* ==== end of T43 funfair tiles ==== */
  // T41 Atlantis (wave 15): city bricks, mosaic floor, column (side / top), clay jar (side / top), district lantern (dark / lit), glass dome, glowing rim coral, small city lamp (dark / lit)
  'AT_BRICK', 'AT_MOSAIC', 'AT_COLUMN', 'AT_COLUMN_TOP', 'AT_JAR', 'AT_JAR_TOP', 'AT_LANTERN_OFF', 'AT_LANTERN_ON', 'AT_DOME', 'AT_RIM_CORAL', 'AT_LAMP_OFF', 'AT_LAMP_ON',
  // T45 doodle (wave 15): the blank page under the drawing, a drawn line (ink), the star pad (top / side), the sketchbook's spiral rings
  'DO_PAPER', 'DO_INK', 'DO_PAD_TOP', 'DO_PAD_SIDE', 'DO_BINDING',
  // T49 the Castle: a clipped hedge (side / top)
  'KN_HEDGE', 'KN_HEDGE_TOP',
  /* ==== Gravity ==== */
  // Cube Planets (step 0): Planet Rock (lilac-grey with craters) and Star Grass (blue-green grass with tiny stars, the same on every side)
  'CP_ROCK', 'CP_STAR_GRASS',
  // the Bubble Well: foam (top / side) and the fizzy soda wall (side / top)
  'BU_FOAM', 'BU_FOAM_SIDE', 'BU_FIZZ', 'BU_FIZZ_TOP',
  /* ==== Mirror ==== */
  'MI_PANE', // wave 18: the Mirror Palace's mirror pane (block 139): silver glass with a white diagonal sheen
];
MORE_TILES.forEach((name, i) => { T[name] = T.WOOL0 + WOOL_TYPES.length + i; });
export const TILE_COUNT = T.WOOL0 + WOOL_TYPES.length + MORE_TILES.length;
// Wave 14.5: the atlas is a grid, ATLAS_COLS tiles wide, as many rows as needed (it was one row, 256 tiles at most).
// Tile t sits at column t % ATLAS_COLS, row t / ATLAS_COLS (row 0 at the top of the canvas). Everything that finds a
// tile in the atlas goes through tileX / tileY (canvas pixels), tileUv (texture coordinates) or tileGlY (texture uploads).
export const ATLAS_COLS = 32;
export const ATLAS_ROWS = Math.ceil(TILE_COUNT / ATLAS_COLS);
export const tileX = t => (t % ATLAS_COLS) * TILE;
export const tileY = t => Math.floor(t / ATLAS_COLS) * TILE;
// The tile's y as WebGL counts it for renderer.copyTextureToTexture: from the bottom of the (flipped) texture.
export const tileGlY = t => (ATLAS_ROWS - 1) * TILE - tileY(t);
// Pushes the texture coordinates of corner (u, v) (each 0 or 1) of tile t, a hair inside the tile so its neighbours never bleed in.
export function tileUv(out, t, u, v) {
  out.push(((t % ATLAS_COLS) + (u ? 0.999 : 0.001)) / ATLAS_COLS, 1 - (Math.floor(t / ATLAS_COLS) + (v ? 0.001 : 0.999)) / ATLAS_ROWS);
}

export const B = {
  AIR: 0, GRASS: 1, DIRT: 2, STONE: 3, SAND: 4, WATER: 5,
  LOG: 6, LEAVES: 7, PLANKS: 8, COBBLE: 9, SNOW: 10, BRICK: 11,
  ICE: 12, GRAVEL: 13, SANDSTONE: 14, CACTUS: 15, MUD: 16, PINE_LOG: 17, PINE_LEAVES: 18, FLOWER_BUSH: 19,
  // 20-38 are the wool blocks.
  CRYSTAL: 40, GLASS: 41, STONE_BRICKS: 42, LAMP: 43, COAL_ORE: 44, GOLD_ORE: 45,
  GLOWCAP: 46, CHEST: 47, CHEST_OPEN: 48,
  // 49-52 are the sky / slime / light / paper wool blocks.
  CLOUD: 53,
  // 54-56 are the time / camo / cyber wool blocks, 68-69 the cozy / treasure ones (T21).
  // 57-64: T19 gym blocks (lasers, switches, reset button, clock door).
  LASER_RED: 57, LASER_BLUE: 58, LASER_FRIEND: 59, SWITCH_RED: 60, SWITCH_BLUE: 61, FRIEND_PAD: 62, RESET_BUTTON: 63, CLOCK_DOOR: 64,
  // 65-67: T20 treasure blocks (limited: you mine them to have them). 68-69: cozy / treasure wool (T21). (Next free id: 78, see below.)
  SUNSTONE: 65, RUBY: 66, SAPPHIRE: 67,
  // 70-72: T22 home blocks. 73-74: T23 Treasure Vault blocks (not placeable). Next free id: 78.
  DOORMAT: 70, BED: 71, FIREPLACE: 72,
  KEY_CHEST: 73, VAULT_DOOR: 74,
  // 75-77: T29 mission blocks (limited, only from Champion missions). Next free id: 78.
  STAR_BLOCK: 75, RAINBOW_BRICK: 76, GIANT_TROPHY: 77,
  // 78: T31 Wake Stone (only in realms, never in the main world). 79-82: food / squad / dream / parkour wool (wave 11).
  // Reserved for wave 11: 83-86 T33 (Restaurant), 87-88 T35 (Dream), 89-90 and 95-104 T36.5, 91-94 T36 (Parkour). Next free id: 105.
  WAKE_STONE: 78,
  POT: 83, POT_GOLDEN: 84, POT_BURNT: 85, STOVE: 86, // T33 Restaurant (not placeable)
  // T35 (87-88): Bounce Block and Dream Grass (natural, not placeable); 89-90 are the course's crumble blocks (T36.5).
  BOUNCE: 87, DREAM_GRASS: 88,
  // 91-94: T36 Obstacle Course blocks (not placeable). T36.5 adds 89-90 and 95-104. Next free id: 105.
  SOFT_MAT: 91, CHECKPOINT: 92, CHECKPOINT_ON: 93, BEAM: 94,
  CRUMBLE: 89, CRUMBLE_SHAKE: 90, BLINK: 95, BLINK_WARN: 96, ZAP_OFF: 97, ZAP_WARN: 98, ZAP_ON: 99,
  PUSHER: 100, PUSHER_WARN: 101, PUSHER_HEAD: 102, SPRING: 103, EXIT_PAD: 104,
  // 105-112: the Echo Gym's dance pads (red, blue, green, yellow) and their lit versions, drawn only with setLive. Next free id: 113.
  DANCE_0: 105, DANCE_1: 106, DANCE_2: 107, DANCE_3: 108, DANCE_0_LIT: 109, DANCE_1_LIT: 110, DANCE_2_LIT: 111, DANCE_3_LIT: 112,
  // 113: ninja wool (wave 12). 114-123: the Shadow Dojo (T37b, not placeable). Next free id: 124.
  NIGHTINGALE: 114, TATAMI: 115, SHOJI: 116, BARREL: 117, TALL_GRASS: 118, PAPER_LANTERN: 119,
  STONE_LANTERN: 120, STONE_LANTERN_ON: 121, LANTERN_LIGHT: 122, MAPLE_LEAVES: 123,
  // STONE_LANTERN_ON and LANTERN_LIGHT are drawn only with setLive (a lit checkpoint, a watcher's light cone).
  // 124-131: T38a, the Portal Door and the Swirl (none placeable). Next free id: 132.
  PORTAL_DIM: 124, PORTAL: 125, PORTAL_FRAME: 126, SWIRL_STONE: 127, PICTURE_FRAME: 128, CLOTH: 129, STAR_STONE: 130, WIZARD_STONE: 131,
  // 132-136: T38d, the Swirl's looks (none placeable, only in the Swirl). 137-139 are reserved for more Swirl looks. Next free id: 140.
  SWIRL_PAINT: 132, SWIRL_CLOUD: 133, GLOW_PUFF: 134, GLOW_PUFF_MINT: 135, BRISTLE: 136,
  // 140-143: wave 14 wool (tiny, pirate, racer, ball). 144-146: T40 base blocks (none placeable); 147-149 reserved for the base.
  // 150-203 belong to T40a-d (see plans/T40.md). Next free id after wave 14: 204.
  PICTURE: 144, WAY_BACK: 145, BOSS_STAND: 146,
  // 194-203: T40d, the Ball Stadium in Playland (none placeable, all fixed)
  PITCH_LIGHT: 194, PITCH_DARK: 195, PITCH_LINE: 196, GOAL_POST: 197, GOAL_NET: 198, COURT_FLOOR: 199, COURT_LINE: 200, HOOP_RIM: 201, BACKBOARD: 202, STAND_SEAT: 203,
  // 184-193: T40c, the Race Track (none placeable). BOOST_PAD_LIT, START_RED and START_GREEN are drawn only with setLive.
  ASPHALT: 184, TRACK_LINE: 185, CHECKER: 186, KERB: 187, BOOST_PAD: 188, BOOST_PAD_LIT: 189, START_LIGHT: 190, START_RED: 191, START_GREEN: 192, TYRE_WALL: 193,
  // 150-167: T40a, the Giant House (none placeable; HOUSE_FLOOR_DARK, FAN_SWITCH_ON and CAT_EYE_OPEN are drawn with setLive where they change)
  HOUSE_FLOOR: 150, HOUSE_FLOOR_DARK: 151, WALLPAPER: 152, CUPBOARD: 153, GIANT_WOOD: 154, COOKIE: 155, CRUMB: 156, FAN_GRILL: 157, FAN_SWITCH: 158, FAN_SWITCH_ON: 159,
  TRACK: 160, REMOTE_BUTTON: 161, TAP_HANDLE: 162, CAT_FUR: 163, CAT_EYE: 164, CAT_EYE_OPEN: 165, KEYHOLE: 166, CHROME: 167,
  // 250: T40a.5, the Giant House's puzzle things are models (houseprops.js); this hidden block is what you stand on, bump into and
  // tap under a model (the cat, the plug, the wind-up key...). Taken from the top so it never meets the ids wave 15 takes from 204 up.
  HOUSE_PROP: 250,
  // 251-253: Race Track v2 (owner 2026-10-27, none placeable, all fixed): orange flyover track, its rail, the jump ramp. Next free id: 254.
  HOT_TRACK: 251, HOT_RAIL: 252, KICKER: 253,
  // 235: surprise wool (wave 15). 236-243: T44, the Room of Doors; T48 (owner 2026-10-28) the Surprise Party took the same ids over (238 / 239
  // were its doors, 242 the ball pit, 243 a ribbon). None placeable, all fixed; POP_BOX (in a game's set), POP_BOX_OPEN and CANDLE are drawn only with setLive.
  GIFT_WALL: 236, PARTY_FLOOR: 237, PRESENT: 238, GOLD_PRESENT: 239, POP_BOX: 240, POP_BOX_OPEN: 241, CAKE: 242, CANDLE: 243,
  // 168-181: T40b, the Pirate Seas (183 reserved; none placeable, only in the Pirate Seas). 182: T49 the Castle's hedge.
  HULL: 168, DECK: 169, ROPE_LADDER: 170, CANNON_PAD: 171, TARGET: 172, ROPE_POST: 173, PALM_LOG: 174, PALM_LEAVES: 175,
  PIRATE_FLAG: 176, BIG_CHEST: 177, BIG_CHEST_OPEN: 178, SHIP_WHEEL: 179, CORAL: 180, SHELL_SAND: 181,
  // 182: T49, the Castle's clipped hedge (fixed, not placeable). 254: the knight wool. Ids still free: 137-139, 183, 249 (and 255).
  HEDGE: 182,
  // 147-148: the Bubble Well (none placeable, all fixed; 255 is the bubble wool). Ids still free after it: 137-139, 149, 183, 249.
  FOAM: 147, FIZZ_WALL: 148,
  // 215-223: T42, the Portal House in the Swirl (215 is the portal wool; none placeable, all fixed). 223 = the peach pad (owner 2026-10-27: your own orange swirl).
  PO_WALL: 216, PO_FLOOR: 217, PO_PANEL: 218, PO_RIM: 219, PO_ROOF: 220, PO_RAIL: 221, PO_SHUT: 222, PO_PEACH: 223,
  // 224-234: T43, the Funfair (224 is the funfair wool; none placeable, all fixed). MARQUEE is drawn as LAMP with setLive when lit.
  FAIR_FLOOR: 225, BUMPER_FLOOR: 226, BUMPER_RAIL: 227, TRAMPOLINE: 228, CAROUSEL_DECK: 229, COASTER_RAIL: 230, COASTER_SUPPORT: 231,
  MARQUEE: 232, CANDY_STRIPE: 233, STAR_STAGE: 234,
  // 204-214: T41, Atlantis (204 = its wool; none placeable, only in the Pirate Seas' crater). The lit lantern and lamp are drawn with setLive when a district is lit.
  AT_BRICK: 205, AT_MOSAIC: 206, AT_COLUMN: 207, AT_JAR: 208, AT_LANTERN_OFF: 209, AT_LANTERN_ON: 210, AT_DOME: 211, AT_RIM_CORAL: 212, AT_LAMP_OFF: 213, AT_LAMP_ON: 214,
  // 244-249: T45, the Sketchbook (244 is the doodle wool; 249 reserved; none placeable, all fixed). DO_INK is drawn only with setLive.
  DO_PAPER: 245, DO_INK: 246, DO_PAD: 247, DO_BINDING: 248,
  /* ==== Gravity ==== */
  // Cube Planets (plans/cube-planets.md section 7): 183 Planet Rock, 249 Star Grass (none placeable, all fixed); 149 is the gravity wool
  // (the launch flowers' pads). Ids still free after it: 137-139.
  PLANET_ROCK: 183, STAR_GRASS: 249,
  /* ==== Mirror ==== */
  // Wave 18, the Mirror Palace: 139 MIRROR_PANE (solid, fixed; light bounces off it); 138 is the mirror wool. After this only 137 is free (wave 19's Custom wool).
  MIRROR_PANE: 139,
};
// Block id of each type's wool block.
// The first 19 are 20 + i; the T10 ones can't continue there (39-48 are other blocks), so they sit at 49-52.
const WOOL_ID_OVERRIDE = { sky: 49, slime: 50, light: 51, paper: 52, time: 54, camo: 55, cyber: 56, cozy: 68, treasure: 69, food: 79, squad: 80, dream: 81, parkour: 82, ninja: 113, tiny: 140, pirate: 141, racer: 142, ball: 143, funfair: 224, surprise: 235 };
Object.assign(WOOL_ID_OVERRIDE, { atlantis: 204 }); // T41
Object.assign(WOOL_ID_OVERRIDE, { doodle: 244 }); // T45
Object.assign(WOOL_ID_OVERRIDE, { portal: 215 }); // T42
Object.assign(WOOL_ID_OVERRIDE, { knight: 254 }); // T49
Object.assign(WOOL_ID_OVERRIDE, { bubble: 255 }); // the Bubble Well
Object.assign(WOOL_ID_OVERRIDE, { gravity: 149 }); // Cube Planets
Object.assign(WOOL_ID_OVERRIDE, { custom: 137 }); // the Custom type (Canvas Wool)
Object.assign(WOOL_ID_OVERRIDE, { mirror: 138 }); // wave 18, the Mirror Palace (137 stays free: wave 19's Custom wool)
export const WOOL = Object.fromEntries(WOOL_TYPES.map((t, i) => [t, WOOL_ID_OVERRIDE[t] ?? 20 + i]));

const all = t => ({ top: t, side: t, bottom: t });
export const BLOCKS = {
  [B.GRASS]: { name: 'Grass', top: T.GRASS_TOP, side: T.GRASS_SIDE, bottom: T.DIRT },
  [B.DIRT]: { name: 'Dirt', ...all(T.DIRT) },
  [B.STONE]: { name: 'Stone', ...all(T.STONE) },
  [B.SAND]: { name: 'Sand', ...all(T.SAND) },
  [B.WATER]: { name: 'Water', ...all(T.WATER) },
  [B.LOG]: { name: 'Log', top: T.LOG_TOP, side: T.LOG_SIDE, bottom: T.LOG_TOP },
  [B.LEAVES]: { name: 'Leaves', ...all(T.LEAVES) },
  [B.PLANKS]: { name: 'Planks', ...all(T.PLANKS) },
  [B.COBBLE]: { name: 'Cobblestone', ...all(T.COBBLE) },
  [B.SNOW]: { name: 'Snow', top: T.SNOW, side: T.SNOW_SIDE, bottom: T.STONE },
  [B.BRICK]: { name: 'Brick', ...all(T.BRICK) },
  [B.ICE]: { name: 'Ice', ...all(T.ICE) },
  [B.GRAVEL]: { name: 'Gravel', ...all(T.GRAVEL) },
  [B.SANDSTONE]: { name: 'Sandstone', top: T.SANDSTONE_TOP, side: T.SANDSTONE, bottom: T.SANDSTONE_TOP },
  [B.CACTUS]: { name: 'Cactus', top: T.CACTUS_TOP, side: T.CACTUS_SIDE, bottom: T.CACTUS_TOP },
  [B.MUD]: { name: 'Mud', ...all(T.MUD) },
  [B.PINE_LOG]: { name: 'Pine Log', top: T.LOG_TOP, side: T.PINE_SIDE, bottom: T.LOG_TOP },
  [B.PINE_LEAVES]: { name: 'Pine Leaves', ...all(T.PINE_LEAVES) },
  [B.FLOWER_BUSH]: { name: 'Flower Bush', ...all(T.FLOWERS) },
  [B.CRYSTAL]: { name: 'Star Crystal', ...all(T.CRYSTAL), glow: true },
  [B.GLASS]: { name: 'Glass', ...all(T.GLASS) },
  [B.STONE_BRICKS]: { name: 'Stone Bricks', ...all(T.STONE_BRICKS) },
  [B.LAMP]: { name: 'Lamp', ...all(T.LAMP), glow: true },
  [B.COAL_ORE]: { name: 'Coal Ore', ...all(T.COAL_ORE) },
  [B.GOLD_ORE]: { name: 'Gold Ore', ...all(T.GOLD_ORE) },
  [B.GLOWCAP]: { name: 'Glowcap', ...all(T.GLOWCAP), glow: true },
  [B.CHEST]: { name: 'Treasure Chest', top: T.CHEST_TOP, side: T.CHEST_SIDE, bottom: T.CHEST_TOP },
  [B.CHEST_OPEN]: { name: 'Open Chest', top: T.CHEST_OPEN_TOP, side: T.CHEST_SIDE, bottom: T.CHEST_TOP },
};
BLOCKS[B.CLOUD] = { name: 'Cloud', ...all(T.CLOUD) };
// T19 gym blocks: none can be placed. `noLight` = drawn bright at night but lights nothing around it (lasers flip often);
// `wallText` = what the toast says when someone tries to break it.
const LASER_TEXT = "Lasers can't be broken. Find the switch!";
BLOCKS[B.LASER_RED] = { name: 'Red Laser', ...all(T.LASER_RED), glow: true, noLight: true, wallText: LASER_TEXT };
BLOCKS[B.LASER_BLUE] = { name: 'Blue Laser', ...all(T.LASER_BLUE), glow: true, noLight: true, wallText: LASER_TEXT };
BLOCKS[B.LASER_FRIEND] = { name: 'Friend Laser', ...all(T.LASER_FRIEND), glow: true, noLight: true, wallText: 'A friend can open this one!' };
BLOCKS[B.SWITCH_RED] = { name: 'Red Switch', top: T.SWITCH_RED_TOP, side: T.STONE_BRICKS, bottom: T.STONE_BRICKS };
BLOCKS[B.SWITCH_BLUE] = { name: 'Blue Switch', top: T.SWITCH_BLUE_TOP, side: T.STONE_BRICKS, bottom: T.STONE_BRICKS };
BLOCKS[B.FRIEND_PAD] = { name: 'Friend Pad', top: T.FRIEND_PAD_TOP, side: T.STONE_BRICKS, bottom: T.STONE_BRICKS };
BLOCKS[B.RESET_BUTTON] = { name: 'Reset Button', ...all(T.RESET_BUTTON) };
BLOCKS[B.CLOCK_DOOR] = { name: 'Clock Door', ...all(T.CLOCK_DOOR), wallText: 'This door opens at its time. Look at the big clock!' };
// T20 treasure blocks. `limited`: you only have the ones you mined (game.blockCounts); breaking one gives 1, placing
// one uses 1. They glint in the dark (glow material) without lighting the cave around them.
BLOCKS[B.SUNSTONE] = { name: 'Sunstone', ...all(T.SUNSTONE), glow: true, noLight: true, limited: true };
BLOCKS[B.RUBY] = { name: 'Ruby', ...all(T.RUBY), glow: true, noLight: true, limited: true };
BLOCKS[B.SAPPHIRE] = { name: 'Sapphire', ...all(T.SAPPHIRE), glow: true, noLight: true, limited: true };
// T22 home blocks: full cubes. The Fireplace lights its room like a lamp and shows its fire on all four sides.
BLOCKS[B.DOORMAT] = { name: 'Doormat', top: T.DOORMAT_TOP, side: T.DOORMAT_SIDE, bottom: T.DOORMAT_SIDE };
BLOCKS[B.BED] = { name: 'Bed', top: T.BED_TOP, side: T.BED_SIDE, bottom: T.PLANKS };
BLOCKS[B.FIREPLACE] = { name: 'Fireplace', top: T.FIREPLACE_TOP, side: T.FIREPLACE, bottom: T.STONE_BRICKS, glow: true };
// T23 Treasure Vault blocks: not placeable. The key chest glints in the dark without lighting anything; an opened one is
// drawn as CHEST_OPEN (live, per player). The vault door stays until you have all three golden keys.
BLOCKS[B.KEY_CHEST] = { name: 'Golden Key Chest', top: T.KEY_CHEST_TOP, side: T.KEY_CHEST_SIDE, bottom: T.KEY_CHEST_TOP, glow: true, noLight: true, wallText: 'Open it! Click or tap the chest.' };
BLOCKS[B.VAULT_DOOR] = { name: 'Vault Door', ...all(T.VAULT_DOOR), wallText: 'The vault is locked. Find the 3 golden keys!' };
// T29 mission blocks: limited like the treasure blocks, but never in the world: Champion missions are the only way to get them.
const MISSION_MORE = 'Finish Champion missions to get more!';
BLOCKS[B.STAR_BLOCK] = { name: 'Star Block', ...all(T.STAR_BLOCK), glow: true, noLight: true, limited: true, getMore: MISSION_MORE };
BLOCKS[B.RAINBOW_BRICK] = { name: 'Rainbow Brick', ...all(T.RAINBOW_BRICK), limited: true, getMore: MISSION_MORE };
BLOCKS[B.GIANT_TROPHY] = { name: 'Giant Trophy', top: T.TROPHY_TOP, side: T.TROPHY_SIDE, bottom: T.TROPHY_TOP, limited: true, getMore: MISSION_MORE };
// T31: the Wake Stone in a realm: touch (use or break) it to wake up. Not placeable.
BLOCKS[B.WAKE_STONE] = { name: 'Wake Stone', ...all(T.WAKE_STONE), glow: true, wallText: 'Touch the Wake Stone to wake up!' };
// T33 Restaurant blocks: not placeable. The pot is drawn per player with setLive (raw -> golden -> burnt).
const POT_TEXT = 'Cook in it! Click or tap the pot.';
BLOCKS[B.POT] = { name: 'Cooking Pot', top: T.POT_TOP, side: T.POT_SIDE, bottom: T.POT_SIDE, wallText: POT_TEXT };
BLOCKS[B.POT_GOLDEN] = { name: 'Golden Pot', ...all(T.POT_GOLD), glow: true, noLight: true, wallText: POT_TEXT };
BLOCKS[B.POT_BURNT] = { name: 'Burnt Pot', ...all(T.POT_BURNT), wallText: POT_TEXT };
BLOCKS[B.STOVE] = { name: 'Stove', top: T.STOVE_TOP, side: T.STOVE_SIDE, bottom: T.STOVE_SIDE, glow: true, wallText: 'The stove is hot! Cook in the pot on top.' };
// T36 Obstacle Course blocks: none can be placed. The checkpoint flag turns green (CHECKPOINT_ON) with setLive once you stood on it.
BLOCKS[B.SOFT_MAT] = { name: 'Soft Mat', ...all(T.SOFT_MAT), wallText: 'A soft mat. Jump back on the course!' };
BLOCKS[B.CHECKPOINT] = { name: 'Checkpoint Flag', top: T.CHECKPOINT_TOP, side: T.WOOL0 + WOOL_TYPES.indexOf('parkour'), bottom: T.WOOL0 + WOOL_TYPES.indexOf('parkour'), wallText: 'Stand on the flag! If you fall, you come back here.' };
BLOCKS[B.CHECKPOINT_ON] = { name: 'Checkpoint Flag', top: T.CHECKPOINT_ON_TOP, side: T.WOOL0 + WOOL_TYPES.indexOf('parkour'), bottom: T.WOOL0 + WOOL_TYPES.indexOf('parkour'), glow: true, noLight: true, wallText: 'Stand on the flag! If you fall, you come back here.' };
BLOCKS[B.BEAM] = { name: 'Balance Beam', top: T.BEAM_TOP, side: T.BEAM_SIDE, bottom: T.BEAM_TOP, wallText: 'A balance beam. Walk along it!' };
// T36.5 Obstacle Course blocks (none can be placed). The "live only" ones (shake, warn, zap on/warn, pusher warn/head) are drawn
// with setLive while you are near; the others are what the world holds.
const PK = T.WOOL0 + WOOL_TYPES.indexOf('parkour');
BLOCKS[B.CRUMBLE] = { name: 'Crumble Block', ...all(T.CRUMBLE), wallText: 'Crumbly! It falls soon after you step on it.' };
BLOCKS[B.CRUMBLE_SHAKE] = { name: 'Crumble Block', ...all(T.CRUMBLE_SHAKE), wallText: 'Crumbly! It falls soon after you step on it.' };
BLOCKS[B.BLINK] = { name: 'Blink Block', ...all(T.BLINK), glow: true, noLight: true, wallText: 'A blink block: it comes and goes.' };
BLOCKS[B.BLINK_WARN] = { name: 'Blink Block', ...all(T.BLINK_WARN), glow: true, noLight: true, wallText: 'A blink block: it comes and goes.' };
BLOCKS[B.ZAP_OFF] = { name: 'Zap Tile', top: T.ZAP_OFF_TOP, side: PK, bottom: PK, wallText: 'A zap tile! Cross it when it is dark.' };
BLOCKS[B.ZAP_WARN] = { name: 'Zap Tile', top: T.ZAP_WARN_TOP, side: PK, bottom: PK, glow: true, noLight: true, wallText: 'A zap tile! Cross it when it is dark.' };
BLOCKS[B.ZAP_ON] = { name: 'Zap Tile', top: T.ZAP_ON_TOP, side: PK, bottom: PK, glow: true, noLight: true, wallText: 'A zap tile! Cross it when it is dark.' };
BLOCKS[B.PUSHER] = { name: 'Pusher', ...all(T.PUSHER), wallText: 'A pusher! Go when it pulls back.' };
BLOCKS[B.PUSHER_WARN] = { name: 'Pusher', ...all(T.PUSHER_WARN), glow: true, noLight: true, wallText: 'A pusher! Go when it pulls back.' };
BLOCKS[B.PUSHER_HEAD] = { name: 'Pusher', ...all(T.PUSHER_HEAD), wallText: 'A pusher! Go when it pulls back.' };
BLOCKS[B.SPRING] = { name: 'Spring', top: T.SPRING_TOP, side: T.SPRING_SIDE, bottom: T.SPRING_SIDE, glow: true, noLight: true, bounce: 4, wallText: 'A spring! Jump on it to fly up.' };
// EXIT_PAD (104) is no longer in the world (WORLD_VERSION 16); the id stays reserved.
BLOCKS[B.EXIT_PAD] = { name: 'Exit Pad', top: T.EXIT_TOP, side: PK, bottom: PK, glow: true, noLight: true, wallText: 'Stand on it to go back down.' };
// Echo Gym dance pads (not placeable): the world holds the gym's planks; the pads are drawn per player with setLive.
for (let k = 0; k < 4; k++) {
  const text = 'The dance floor! Talk to Leader Melody for a dance-off.';
  BLOCKS[B[`DANCE_${k}`]] = { name: 'Dance Pad', ...all(T[`DANCE_${k}`]), wallText: text };
  BLOCKS[B[`DANCE_${k}_LIT`]] = { name: 'Dance Pad', ...all(T[`DANCE_${k}_LIT`]), glow: true, noLight: true, wallText: text };
}
// T35: the Bounce Block (jump on it to fly `bounce` blocks up; `fixed` = nobody can break or replace it) and Dream Grass.
BLOCKS[B.BOUNCE] = { name: 'Bounce Block', top: T.BOUNCE_TOP, side: T.BOUNCE_SIDE, bottom: T.BOUNCE_SIDE, glow: true, noLight: true, bounce: 14, fixed: true, wallText: "It's too springy to break! Jump on it instead." };
BLOCKS[B.DREAM_GRASS] = { name: 'Dream Grass', top: T.DREAM_GRASS_TOP, side: T.DREAM_GRASS_SIDE, bottom: T.CLOUD };
// T37b Shadow Dojo blocks (not placeable). The lit stone lantern and the lantern light are drawn only with setLive.
BLOCKS[B.NIGHTINGALE] = { name: 'Nightingale Floor', ...all(T.NIGHTINGALE), wallText: 'Squeaky golden boards! Walk softly, never run.' };
BLOCKS[B.TATAMI] = { name: 'Tatami Mat', top: T.TATAMI, side: T.PLANKS, bottom: T.PLANKS, wallText: 'A soft tatami mat. It is always quiet.' };
BLOCKS[B.SHOJI] = { name: 'Paper Screen', ...all(T.SHOJI), wallText: 'A paper screen. Hide behind it!' };
BLOCKS[B.BARREL] = { name: 'Barrel', top: T.BARREL_TOP, side: T.BARREL_SIDE, bottom: T.BARREL_TOP, wallText: 'A big barrel. Hide between the barrels!' };
BLOCKS[B.TALL_GRASS] = { name: 'Tall Grass', ...all(T.TALL_GRASS), wallText: 'Tall grass. Step into the gap to hide!' };
BLOCKS[B.PAPER_LANTERN] = { name: 'Paper Lantern', ...all(T.PAPER_LANTERN), glow: true, wallText: 'A paper lantern. It lights the garden.' };
BLOCKS[B.STONE_LANTERN] = { name: 'Stone Lantern', ...all(T.STONE_LANTERN), wallText: 'A stone lantern. Walk past it: if a watcher spots you, you come back here.' };
BLOCKS[B.STONE_LANTERN_ON] = { name: 'Stone Lantern', ...all(T.STONE_LANTERN_ON), glow: true, noLight: true, wallText: 'A stone lantern. Walk past it: if a watcher spots you, you come back here.' };
BLOCKS[B.LANTERN_LIGHT] = { name: 'Lantern Light', ...all(T.LANTERN_LIGHT), glow: true, noLight: true, wallText: "A watcher's lantern light. Stay out of it!" };
BLOCKS[B.MAPLE_LEAVES] = { name: 'Maple Leaves', ...all(T.MAPLE_LEAVES), wallText: 'Red maple leaves. So pretty at dusk!' };
// T38a: the Portal Door and the Swirl. None can be placed; 125-131 are `fixed` (nobody can break or replace them).
// PORTAL_DIM is what the main world holds; Champions see PORTAL (setLive). STAR_STONE is drawn only with setLive.
BLOCKS[B.PORTAL_DIM] = { name: 'Portal Door', ...all(T.PORTAL_DIM), wallText: 'Only a Champion can open this door. Win in the tower first!' };
BLOCKS[B.PORTAL] = { name: 'Portal Door', ...all(T.PORTAL), glow: true, noLight: true, fixed: true, wallText: 'Step into the swirl! (press E or tap)' };
BLOCKS[B.PORTAL_FRAME] = { name: 'Portal Frame', ...all(T.PORTAL_FRAME), glow: true, noLight: true, fixed: true, wallText: "The Portal Door is made of magic. It can't break!" };
BLOCKS[B.SWIRL_STONE] = { name: 'Swirl Stone', top: T.SWIRL_STONE_TOP, side: T.SWIRL_STONE, bottom: T.SWIRL_STONE, fixed: true, wallText: 'Swirl Stone is too magic to break. You can build on it!' };
BLOCKS[B.PICTURE_FRAME] = { name: 'Picture Frame', ...all(T.PICTURE_FRAME), fixed: true, wallText: 'A picture frame. Somebody magic hung it here.' };
BLOCKS[B.CLOTH] = { name: 'Cloth', ...all(T.CLOTH), fixed: true, wallText: 'A cloth covers the picture. This world is not open yet!' };
BLOCKS[B.STAR_STONE] = { name: 'Star Stone', ...all(T.STAR_STONE), glow: true, noLight: true, fixed: true, wallText: 'A star stone. It lit up because you won a star!' };
BLOCKS[B.WIZARD_STONE] = { name: 'Wizard Stone', ...all(T.WIZARD_STONE), fixed: true, wallText: 'The Wizard is inside, holding the Swirl together. Bring him stars!' };
// T38d: the Swirl's looks. Paint and Cloud are tinted by the zone you are in (caves.js swirlTint); Glow Puffs glow and light their cells.
BLOCKS[B.SWIRL_PAINT] = { name: 'Swirl Paint', ...all(T.SWIRL_PAINT), fixed: true, wallText: 'Wet paint that never dries. Too magic to break!' };
BLOCKS[B.SWIRL_CLOUD] = { name: 'Swirl Cloud', ...all(T.SWIRL_CLOUD), fixed: true, wallText: 'A soft Swirl cloud. It holds you up!' };
BLOCKS[B.GLOW_PUFF] = { name: 'Glow Puff', ...all(T.GLOW_PUFF), glow: true, fixed: true, wallText: 'A glowing puff. Too magic to break!' };
BLOCKS[B.GLOW_PUFF_MINT] = { name: 'Glow Puff', ...all(T.GLOW_PUFF_MINT), glow: true, fixed: true, wallText: 'A glowing puff. Too magic to break!' };
BLOCKS[B.BRISTLE] = { name: 'Brush Bristles', top: T.BRISTLE_TOP, side: T.BRISTLE_SIDE, bottom: T.BRISTLE_TOP, fixed: true, wallText: 'The giant paintbrush is too big to break!' };
// T40 base: PICTURE is drawn only with setLive (a ready frame in the Swirl); WAY_BACK is the picture you step into to go back up
BLOCKS[B.PICTURE] = { name: 'Picture', ...all(T.PICTURE), glow: true, noLight: true, fixed: true, wallText: "It's a picture of another world. Step in! (press E or tap)" };
BLOCKS[B.WAY_BACK] = { name: 'Way Back', ...all(T.WAY_BACK), glow: true, noLight: true, fixed: true, wallText: 'This is the way back to the Swirl. Step in!' };
BLOCKS[B.BOSS_STAND] = { name: 'Boss Stand', top: T.BOSS_STAND_TOP, side: T.BOSS_STAND_SIDE, bottom: T.BOSS_STAND_SIDE, fixed: true, wallText: 'The Boss stands here!' };
// T40d Ball Stadium: none placeable, all `fixed`. The hoop glows (easy to see from far) without lighting anything.
{
  const PITCH = 'This is the football pitch! Kick the ball into a goal.', GOAL = 'The goal! Kick the ball in here.', HOOPS = 'Shoot hoops! Tap Shoot! next to the ball.';
  BLOCKS[B.PITCH_LIGHT] = { name: 'Pitch Grass', top: T.PITCH_LIGHT, side: T.GRASS_SIDE, bottom: T.DIRT, fixed: true, wallText: PITCH };
  BLOCKS[B.PITCH_DARK] = { name: 'Pitch Grass', top: T.PITCH_DARK, side: T.GRASS_SIDE, bottom: T.DIRT, fixed: true, wallText: PITCH };
  BLOCKS[B.PITCH_LINE] = { name: 'Chalk Line', top: T.PITCH_LINE, side: T.GRASS_SIDE, bottom: T.DIRT, fixed: true, wallText: PITCH };
  BLOCKS[B.GOAL_POST] = { name: 'Goal Post', ...all(T.GOAL_POST), fixed: true, wallText: GOAL };
  BLOCKS[B.GOAL_NET] = { name: 'Goal Net', ...all(T.GOAL_NET), fixed: true, wallText: GOAL };
  BLOCKS[B.COURT_FLOOR] = { name: 'Court Floor', top: T.COURT_FLOOR, side: T.PLANKS, bottom: T.PLANKS, fixed: true, wallText: HOOPS };
  BLOCKS[B.COURT_LINE] = { name: 'Court Line', top: T.COURT_LINE, side: T.PLANKS, bottom: T.PLANKS, fixed: true, wallText: HOOPS };
  BLOCKS[B.HOOP_RIM] = { name: 'Hoop', ...all(T.HOOP_RIM), glow: true, noLight: true, fixed: true, wallText: HOOPS };
  BLOCKS[B.BACKBOARD] = { name: 'Backboard', ...all(T.BACKBOARD), fixed: true, wallText: HOOPS };
  BLOCKS[B.STAND_SEAT] = { name: 'Stadium Seat', top: T.SEAT_TOP, side: T.SEAT_SIDE, bottom: T.SEAT_SIDE, fixed: true, wallText: 'The stands. Go down onto the pitch!' };
}
// T40c Race Track: all fixed (nobody breaks or replaces them), none placeable. The lit pads and lamps glow without lighting anything.
BLOCKS[B.ASPHALT] = { name: 'Asphalt', ...all(T.ASPHALT), fixed: true, wallText: "That's the race track. Too tough to dig!" };
BLOCKS[B.TRACK_LINE] = { name: 'Track Line', top: T.TRACK_LINE, side: T.ASPHALT, bottom: T.ASPHALT, fixed: true, wallText: "That's the race track. Too tough to dig!" };
BLOCKS[B.CHECKER] = { name: 'Chequer', ...all(T.CHECKER), fixed: true, wallText: 'The start and finish line. Too tough to dig!' };
BLOCKS[B.KERB] = { name: 'Kerb', top: T.KERB, side: T.ASPHALT, bottom: T.ASPHALT, fixed: true, wallText: "That's the race track. Too tough to dig!" };
BLOCKS[B.BOOST_PAD] = { name: 'Boost Pad', top: T.BOOST_PAD, side: T.ASPHALT, bottom: T.ASPHALT, glow: true, noLight: true, fixed: true, wallText: 'A boost pad! Run over it. Zoom!' };
BLOCKS[B.BOOST_PAD_LIT] = { name: 'Boost Pad', top: T.BOOST_PAD_LIT, side: T.ASPHALT, bottom: T.ASPHALT, glow: true, noLight: true, fixed: true, wallText: 'A boost pad! Run over it. Zoom!' };
BLOCKS[B.START_LIGHT] = { name: 'Start Light', ...all(T.START_LIGHT), fixed: true, wallText: 'The start lights. Wait for green!' };
BLOCKS[B.START_RED] = { name: 'Start Light', ...all(T.START_RED), glow: true, noLight: true, fixed: true, wallText: 'The start lights. Wait for green!' };
BLOCKS[B.START_GREEN] = { name: 'Start Light', ...all(T.START_GREEN), glow: true, noLight: true, fixed: true, wallText: 'The start lights. Wait for green!' };
BLOCKS[B.TYRE_WALL] = { name: 'Tyre Wall', top: T.TYRE_TOP, side: T.TYRE_SIDE, bottom: T.TYRE_TOP, fixed: true, wallText: 'Bouncy tyres keep racers on the track.' };
BLOCKS[B.HOT_TRACK] = { name: 'Orange Track', top: T.HOT_TRACK, side: T.HOT_SIDE, bottom: T.HOT_SIDE, fixed: true, wallText: 'The orange flyover! Race up it in your kart.' };
BLOCKS[B.HOT_RAIL] = { name: 'Track Rail', top: T.HOT_RAIL, side: T.HOT_RAIL, bottom: T.HOT_SIDE, fixed: true, wallText: 'The rail keeps karts on the flyover.' };
BLOCKS[B.KICKER] = { name: 'Jump Ramp', top: T.KICKER, side: T.HOT_SIDE, bottom: T.HOT_SIDE, fixed: true, wallText: 'A jump ramp! Go fast and fly over the pond.' };
// T40a: the Giant House (everything is `fixed` except the crumbs, which you pick up with a click through houselive.js)
{
  const HOUSE = "It's the Wizard's house. Everything is too big to change!", fx = { fixed: true };
  const cyberTile = T.WOOL0 + WOOL_TYPES.indexOf('cyber');
  BLOCKS[B.HOUSE_FLOOR] = { name: 'Kitchen Floor', ...all(T.FLOOR_TILE), ...fx, wallText: 'The kitchen floor. Far too big to dig!' };
  BLOCKS[B.HOUSE_FLOOR_DARK] = { name: 'Kitchen Floor', ...all(T.FLOOR_TILE_DARK), ...fx, wallText: 'The kitchen floor. Far too big to dig!' };
  BLOCKS[B.WALLPAPER] = { name: 'Wallpaper', ...all(T.WALLPAPER), ...fx, wallText: "It's the wall of the house. Too big to break!" };
  BLOCKS[B.CUPBOARD] = { name: 'Cupboard', top: T.COUNTER_TOP, side: T.CUPBOARD_SIDE, bottom: T.CUPBOARD_SIDE, ...fx, wallText: HOUSE };
  BLOCKS[B.GIANT_WOOD] = { name: 'Giant Wood', ...all(T.TABLE_WOOD), ...fx, wallText: 'Giant furniture! Too big to break.' };
  BLOCKS[B.COOKIE] = { name: 'Giant Cookie', top: T.COOKIE_TOP, side: T.COOKIE_SIDE, bottom: T.COOKIE_SIDE, ...fx, wallText: "Yum! But it is Nibbles' cookie." };
  BLOCKS[B.CRUMB] = { name: 'Cookie Crumb', ...all(T.CRUMB), glow: true, noLight: true, wallText: 'A cookie crumb! Pick it up.' };
  BLOCKS[B.FAN_GRILL] = { name: 'Fan Grill', top: T.FAN_GRILL, side: T.CHROME, bottom: T.CHROME, ...fx, wallText: HOUSE };
  BLOCKS[B.FAN_SWITCH] = { name: 'Fan Switch', ...all(T.FAN_SWITCH), ...fx, wallText: "It's the fan's switch. Press it!" };
  BLOCKS[B.FAN_SWITCH_ON] = { name: 'Fan Switch', ...all(T.FAN_SWITCH_ON), glow: true, noLight: true, ...fx, wallText: "It's the fan's switch. Press it!" };
  BLOCKS[B.TRACK] = { name: 'Toy Track', top: T.TRACK_TOP, side: T.TABLE_WOOD, bottom: T.TABLE_WOOD, ...fx, wallText: HOUSE };
  BLOCKS[B.REMOTE_BUTTON] = { name: 'Train Remote', top: T.REMOTE_BUTTON, side: cyberTile, bottom: cyberTile, glow: true, noLight: true, ...fx, wallText: "It's the train's remote. Press it!" };
  BLOCKS[B.TAP_HANDLE] = { name: 'Tap Handle', ...all(T.TAP_HANDLE), ...fx, wallText: "It's the tap. Turn it on!" };
  BLOCKS[B.CAT_FUR] = { name: 'Cat Fur', ...all(T.CAT_FUR), ...fx, wallText: 'Shh! Let the cat sleep.' };
  BLOCKS[B.CAT_EYE] = { name: 'Sleepy Cat', ...all(T.CAT_EYE), ...fx, wallText: 'Shh! Let the cat sleep.' };
  BLOCKS[B.CAT_EYE_OPEN] = { name: 'Cat Eye', ...all(T.CAT_EYE_OPEN), ...fx, wallText: 'Shh! Let the cat sleep.' };
  BLOCKS[B.KEYHOLE] = { name: 'Keyhole', ...all(T.KEYHOLE), ...fx, wallText: 'A brass keyhole. You are small enough to squeeze through!' };
  BLOCKS[B.CHROME] = { name: 'Shiny Metal', ...all(T.CHROME), ...fx, wallText: HOUSE };
  BLOCKS[B.HOUSE_PROP] = { name: 'Giant House thing', ...all(T.CHROME), ...fx, hidden: true, wallText: HOUSE }; // never drawn: a model shows it
}
// T40b Pirate Seas blocks (none can be placed). Gadget blocks are `fixed`; palm, coral and shell sand are natural (breakable, no cubes).
BLOCKS[B.HULL] = { name: 'Ship Planks', ...all(T.HULL), wallText: "Captain Bananabeard's ship is too strong to break!" };
BLOCKS[B.DECK] = { name: 'Deck', top: T.DECK, side: T.PLANKS, bottom: T.PLANKS, wallText: "Captain Bananabeard's ship is too strong to break!" };
BLOCKS[B.ROPE_LADDER] = { name: 'Rope Ladder', top: T.HULL, side: T.ROPE_LADDER, bottom: T.HULL, fixed: true, wallText: 'A rope ladder! Swim into it and up you go.' };
BLOCKS[B.CANNON_PAD] = { name: 'Cannon Pad', top: T.CANNON_PAD, side: T.PLANKS, bottom: T.PLANKS, fixed: true, wallText: 'Stand on the cannon and press Fire!' };
BLOCKS[B.TARGET] = { name: 'Target', top: T.TARGET, side: T.SAND, bottom: T.SAND, fixed: true, wallText: 'The cannon lands here. Boom!' };
BLOCKS[B.ROPE_POST] = { name: 'Rope Post', top: T.ROPE_POST_TOP, side: T.ROPE_POST, bottom: T.ROPE_POST_TOP, fixed: true, wallText: 'A rope post. Stand here and press Swing!' };
BLOCKS[B.PALM_LOG] = { name: 'Palm Log', top: T.PALM_TOP, side: T.PALM, bottom: T.PALM_TOP };
BLOCKS[B.PALM_LEAVES] = { name: 'Palm Leaves', ...all(T.PALM_LEAVES) };
BLOCKS[B.PIRATE_FLAG] = { name: 'Pirate Flag', ...all(T.PIRATE_FLAG), fixed: true, wallText: 'A pirate flag with a white feather and two spoons. Ahoy!' };
BLOCKS[B.BIG_CHEST] = { name: "Captain's Chest", top: T.BIG_CHEST_TOP, side: T.BIG_CHEST, bottom: T.BIG_CHEST_TOP, fixed: true, wallText: "Captain Bananabeard's treasure chest! It's locked tight." };
BLOCKS[B.BIG_CHEST_OPEN] = { name: "Captain's Chest", top: T.BIG_CHEST_OPEN, side: T.BIG_CHEST, bottom: T.BIG_CHEST_TOP, glow: true, noLight: true, fixed: true, wallText: 'Only gold coins left. Ook ook!' };
BLOCKS[B.SHIP_WHEEL] = { name: 'Ship Wheel', top: T.PLANKS, side: T.WHEEL, bottom: T.PLANKS, fixed: true, wallText: "The Captain's wheel. Only he steers this ship!" };
BLOCKS[B.CORAL] = { name: 'Coral', ...all(T.CORAL) };
BLOCKS[B.SHELL_SAND] = { name: 'Shell Sand', ...all(T.SHELL_SAND) };
// T42 Portal House blocks (none can be placed, all fixed). None of them glows (owner 2026-10-27: a glowing block gives its chunk a second
// mesh, one more draw call; the Swirl is bright everywhere anyway). PO_SHUT is a hall door that opens (setLive -> air) when the room
// before it is done; PO_PEACH is the peach pad your own orange swirl sticks to.
{
  const HOUSE = 'This is the Portal House. Too magic to break!';
  BLOCKS[B.PO_WALL] = { name: 'House Wall', top: T.PO_WALL_TOP, side: T.PO_WALL, bottom: T.PO_WALL, fixed: true, wallText: HOUSE };
  BLOCKS[B.PO_FLOOR] = { name: 'Swirl Floor', ...all(T.PO_FLOOR), fixed: true, wallText: HOUSE };
  BLOCKS[B.PO_PANEL] = { name: 'Swirl Pad', ...all(T.PO_PANEL), fixed: true, wallText: 'A white pad! Tap it to stick your swirl here.' };
  BLOCKS[B.PO_RIM] = { name: 'Orange Rim', ...all(T.PO_RIM), fixed: true, wallText: 'The orange swirl is joined to yours!' };
  BLOCKS[B.PO_ROOF] = { name: 'House Roof', top: T.PO_ROOF, side: T.PO_ROOF_SIDE, bottom: T.PO_ROOF_SIDE, fixed: true, wallText: HOUSE };
  BLOCKS[B.PO_RAIL] = { name: 'Swirl Rail', ...all(T.PO_RAIL), fixed: true, wallText: 'Swirls slide along this rail.' };
  BLOCKS[B.PO_PEACH] = { name: 'Peach Pad', ...all(T.PO_PEACH), fixed: true, wallText: 'A peach pad! Tap it to stick your orange swirl here.' };
  BLOCKS[B.PO_SHUT] = { name: 'Shut Door', ...all(T.PO_SHUT), fixed: true, wallText: 'Finish the room before it to open this door!' };
}
// T45 Sketchbook blocks (none placeable, all fixed). The ink is drawn only with setLive (the pencil draws a line as you follow its tip).
BLOCKS[B.DO_PAPER] = { name: 'Blank Page', ...all(T.DO_PAPER), fixed: true, wallText: "It's the blank page under the drawing." };
BLOCKS[B.DO_INK] = { name: 'Pencil Line', ...all(T.DO_INK), fixed: true, wallText: "The pencil drew this. You can't rub it out!" };
BLOCKS[B.DO_PAD] = { name: 'Pencil Pad', top: T.DO_PAD_TOP, side: T.DO_PAD_SIDE, bottom: T.DO_PAD_SIDE, fixed: true, wallText: 'Stand on the pencil pad and press Draw!' }; // owner 2026-10-30: was a star pad (only the Wizard's star is a star)
BLOCKS[B.DO_BINDING] = { name: 'Sketchbook Rings', ...all(T.DO_BINDING), fixed: true, wallText: "The sketchbook's spiral rings. Too big to break!" };
// T49 the Castle: a neat clipped hedge (the hedge garden and the maze). Solid, fixed, not placeable.
BLOCKS[B.HEDGE] = { name: 'Castle Hedge', top: T.KN_HEDGE_TOP, side: T.KN_HEDGE, bottom: T.KN_HEDGE, fixed: true, wallText: 'A neat castle hedge. The gardener would be cross!' };
/* ==== Gravity ==== */
// Cube Planets (step 0): the planets' rock and grass. All faces look the same: a planet's side is as much a floor as its top.
BLOCKS[B.PLANET_ROCK] = { name: 'Planet Rock', ...all(T.CP_ROCK), fixed: true, wallText: 'Planet rock! The little planets are too small to dig.' };
BLOCKS[B.STAR_GRASS] = { name: 'Star Grass', ...all(T.CP_STAR_GRASS), fixed: true, wallText: 'Star grass! It grows on every side of the little planets.' };
/* ==== Bubble ==== */
// The Bubble Well: soft foam ledges and the fizzy soda wall. Solid, fixed, not placeable.
BLOCKS[B.FOAM] = { name: 'Soap Foam', top: T.BU_FOAM, side: T.BU_FOAM_SIDE, bottom: T.BU_FOAM_SIDE, fixed: true, wallText: 'Soft soap foam. Too squishy to dig!' };
BLOCKS[B.FIZZ_WALL] = { name: 'Fizzy Wall', top: T.BU_FIZZ_TOP, side: T.BU_FIZZ, bottom: T.BU_FIZZ_TOP, fixed: true, wallText: 'The fizzy wall of the well. Bubbles only, no digging!' };
/* ==== end of Bubble ==== */
/* ==== Mirror ==== */
// Wave 18, the Mirror Palace: a mirror pane (silver glass with a white diagonal sheen). Solid, fixed, not placeable; the Moonlit Gallery's beam bounces off it.
BLOCKS[B.MIRROR_PANE] = { name: 'Mirror', ...all(T.MI_PANE), fixed: true, wallText: 'A shiny mirror! It is too pretty to break.' };
/* ==== end of Mirror ==== */
// T43 Funfair: all fixed, none placeable. The trampoline launches you again on every landing (player.js reads `trampoline`).
{
  const fx = { fixed: true };
  BLOCKS[B.FAIR_FLOOR] = { name: 'Fair Floor', top: T.FF_FLOOR_A, side: T.FF_FLOOR_B, bottom: T.FF_FLOOR_B, ...fx, wallText: "The fair's floor. Play a game!" };
  BLOCKS[B.BUMPER_FLOOR] = { name: 'Bumper Car Floor', top: T.FF_BUMPER_FLOOR, side: T.FF_BUMPER_FLOOR, bottom: T.FF_BUMPER_FLOOR, ...fx, wallText: 'The bumper car floor. Press Drive! by a car.' };
  BLOCKS[B.BUMPER_RAIL] = { name: 'Bumper Rail', top: T.FF_RAIL_TOP, side: T.FF_RAIL_SIDE, bottom: T.FF_RAIL_SIDE, ...fx, wallText: 'The bumper car floor. Press Drive! by a car.' };
  BLOCKS[B.TRAMPOLINE] = { name: 'Trampoline', top: T.FF_TRAMP_TOP, side: T.FF_TRAMP_SIDE, bottom: T.FF_TRAMP_SIDE, ...fx, trampoline: { min: 2, max: 13, step: 2, drop: 1.5 }, wallText: 'A trampoline! Hold Jump to bounce higher.' };
  BLOCKS[B.CAROUSEL_DECK] = { name: 'Carousel Deck', top: T.FF_DECK, side: T.FF_DECK, bottom: T.FF_DECK, ...fx, wallText: 'The carousel! Press Ride! at its edge.' };
  BLOCKS[B.COASTER_RAIL] = { name: 'Coaster Rail', ...all(T.FF_RAIL), ...fx, wallText: 'The roller coaster! Win 3 tickets to ride.' };
  BLOCKS[B.COASTER_SUPPORT] = { name: 'Coaster Support', ...all(T.FF_LATTICE), ...fx, wallText: 'The roller coaster! Win 3 tickets to ride.' };
  BLOCKS[B.MARQUEE] = { name: 'Fair Lights', ...all(T.FF_MARQUEE), ...fx, wallText: 'Fair lights! They come on when the fair wakes up.' };
  BLOCKS[B.CANDY_STRIPE] = { name: 'Candy Stripe', ...all(T.FF_STRIPE), ...fx, wallText: 'A fair stall.' };
  BLOCKS[B.STAR_STAGE] = { name: 'Sky Stage', ...all(T.FF_STAGE), ...fx, wallText: 'The Sky Stage! Merry Mae waits here.' }; // owner 2026-10-30: was the Star Stage
}
// T44 / T48 Surprise Party: none placeable, all `fixed`. The games' sets, open pop-up boxes and lit candles are setLive cells (never edits).
{
  const WRAP = 'Gift wrap! The whole party is inside a giant present.', fx = { fixed: true };
  BLOCKS[B.GIFT_WALL] = { name: 'Gift Wrap', ...all(T.SU_WRAP), ...fx, wallText: WRAP };
  BLOCKS[B.PARTY_FLOOR] = { name: 'Party Floor', ...all(T.SU_FLOOR), ...fx, wallText: 'A party floor. Too much fun to dig!' };
  BLOCKS[B.PRESENT] = { name: 'Present', top: T.SU_PRESENT_TOP, side: T.SU_PRESENT, bottom: T.SU_PRESENT_TOP, ...fx, wallText: 'A present! It is for the party.' };
  BLOCKS[B.GOLD_PRESENT] = { name: 'Gold Present', top: T.SU_PRESENT_TOP, side: T.SU_GOLD_PRESENT, bottom: T.SU_PRESENT_TOP, glow: true, noLight: true, ...fx, wallText: 'A golden present! It is for the party.' };
  BLOCKS[B.POP_BOX] = { name: 'Pop-Up Box', top: T.SU_BOX_TOP, side: T.SU_BOX_SIDE, bottom: T.SU_BOX_SIDE, ...fx, wallText: 'A pop-up box. Something jumps out of it in the party games!' };
  BLOCKS[B.POP_BOX_OPEN] = { name: 'Pop-Up Box', top: T.SU_BOX_OPEN, side: T.SU_BOX_SIDE, bottom: T.SU_BOX_SIDE, ...fx, wallText: 'A pop-up box. Something jumps out of it in the party games!' };
  BLOCKS[B.CAKE] = { name: 'Birthday Cake', top: T.SU_CAKE_TOP, side: T.SU_CAKE, bottom: T.SU_CAKE, ...fx, wallText: 'The birthday cake! Win four golden bows to light its candles.' };
  BLOCKS[B.CANDLE] = { name: 'Candle Flame', ...all(T.SU_FLAME), glow: true, noLight: true, ...fx, wallText: 'A candle! Make a wish.' };
}
// T41 Atlantis blocks (none can be placed, all `fixed`). The lit lantern, lamp and rim coral glow; the glow lights nothing around them (the city's light is the fish).
{
  const CITY = 'The Sunken City is part of the picture. It is too old to break!';
  BLOCKS[B.AT_BRICK] = { name: 'City Brick', ...all(T.AT_BRICK), fixed: true, wallText: CITY };
  BLOCKS[B.AT_MOSAIC] = { name: 'Mosaic Floor', ...all(T.AT_MOSAIC), fixed: true, wallText: CITY };
  BLOCKS[B.AT_COLUMN] = { name: 'City Column', top: T.AT_COLUMN_TOP, side: T.AT_COLUMN, bottom: T.AT_COLUMN_TOP, fixed: true, wallText: CITY };
  BLOCKS[B.AT_JAR] = { name: 'Clay Jar', top: T.AT_JAR_TOP, side: T.AT_JAR, bottom: T.AT_JAR_TOP, fixed: true, wallText: 'A clay jar. Something shy is inside! Bump it and get ready.' };
  BLOCKS[B.AT_LANTERN_OFF] = { name: 'District Lantern', ...all(T.AT_LANTERN_OFF), fixed: true, wallText: 'A dark lantern. Swim into it with glowfish in your net!' };
  BLOCKS[B.AT_LANTERN_ON] = { name: 'District Lantern', ...all(T.AT_LANTERN_ON), glow: true, noLight: true, fixed: true, wallText: 'This lantern is lit. The district is bright again!' };
  BLOCKS[B.AT_DOME] = { name: 'Dome Glass', ...all(T.AT_DOME), fixed: true, wallText: 'The palace dome. The Queen keeps the sea out!' };
  BLOCKS[B.AT_RIM_CORAL] = { name: 'Glow Coral', ...all(T.AT_RIM_CORAL), glow: true, noLight: true, fixed: true, wallText: CITY };
  BLOCKS[B.AT_LAMP_OFF] = { name: 'City Lamp', ...all(T.AT_LAMP_OFF), fixed: true, wallText: CITY };
  BLOCKS[B.AT_LAMP_ON] = { name: 'City Lamp', ...all(T.AT_LAMP_ON), glow: true, noLight: true, fixed: true, wallText: CITY };
}
export const MISSION_BLOCKS = [B.STAR_BLOCK, B.RAINBOW_BRICK, B.GIANT_TROPHY];
// chapter 3 (creature abilities): nobody can climb these (player.js wallsBeside); the text is what a climber is told, once (being.js)
BLOCKS[B.ICE].noGrip = 'Too slippery! Ice can\'t be climbed.';
BLOCKS[B.CLOUD].noGrip = 'Too soft! Clouds can\'t be climbed.';
export const TREASURE = [B.SUNSTONE, B.RUBY, B.SAPPHIRE];
export const isLimited = id => !!BLOCKS[id]?.limited;
WOOL_TYPES.forEach((t, i) => { BLOCKS[WOOL[t]] = { name: `${t[0].toUpperCase()}${t.slice(1)} Wool`, ...all(T.WOOL0 + i) }; });
BLOCKS[WOOL.custom].name = 'Canvas Wool'; // the Custom type (137)

// The starting hotbar. Players can swap any slot for another block in the Blocks panel.
export const HOTBAR = [B.GRASS, B.DIRT, B.STONE, B.COBBLE, B.PLANKS, B.LOG, B.GLASS, B.BRICK, B.LAMP];
// Every block players can build with (the Blocks panel), in a sensible order.
export const PLACEABLE = [
  B.GRASS, B.DIRT, B.STONE, B.COBBLE, B.STONE_BRICKS, B.BRICK, B.PLANKS, B.LOG, B.PINE_LOG,
  B.LEAVES, B.PINE_LEAVES, B.FLOWER_BUSH, B.CACTUS, B.SAND, B.SANDSTONE, B.GRAVEL, B.MUD, B.SNOW,
  B.ICE, B.GLASS, B.CLOUD, B.LAMP, B.CRYSTAL, B.GLOWCAP, B.COAL_ORE, B.GOLD_ORE,
  B.SUNSTONE, B.RUBY, B.SAPPHIRE, // limited: only as many as you have mined
];
// T22: home blocks, then eight wool colours as rugs (any wool counts as a rug). Added after the others so nothing moves.
PLACEABLE.splice(PLACEABLE.indexOf(B.LAMP) + 1, 0, B.DOORMAT, B.BED, B.FIREPLACE);
PLACEABLE.push(WOOL.cozy, WOOL.normal, WOOL.fire, WOOL.water, WOOL.grass, WOOL.electric, WOOL.pixie, WOOL.treasure);
PLACEABLE.push(...MISSION_BLOCKS); // T29
// Owner 2026-12-11 (plans/crafting.md): Picture World blocks you make in the Wizard's Workshop (craftcore.js BLOCK_RECIPES) and build with
// in the main world only. Limited like the gems (a count; breaking one you placed gives it back); `crafted` lets a placed one be broken
// at home although it is `fixed` in its own world (world.js editAllowed). Shown in the Blocks panel once the workshop is open.
// Owner 2026-12-13: the list is craftcore.js BLOCK_RECIPES (more home blocks: existing ids of every Picture World, no new ids).
export const CRAFTED_BLOCKS = [...new Set(BLOCK_RECIPES.map(r => (r.wool ? WOOL[r.wool] : B[r.block])).filter(id => id != null))];
for (const id of CRAFTED_BLOCKS) Object.assign(BLOCKS[id], { limited: true, crafted: true, getMore: 'Make more in the Workshop!' });
// Owner 2026-12-13: they are kept out of PLACEABLE (the build missions' wool list, the specs' "cannot be built with" checks read it):
// BUILDABLE = what the Blocks panel and the hotbar may hold.
export const BUILDABLE = [...PLACEABLE, ...CRAFTED_BLOCKS];

// Blocks you can see through, so they don't hide the faces of their neighbours.
const SEE_THROUGH = new Set([B.AIR, B.WATER, B.LEAVES, B.PINE_LEAVES, B.FLOWER_BUSH, B.GLASS, B.MAPLE_LEAVES, B.HOUSE_PROP, B.COASTER_SUPPORT]);
SEE_THROUGH.add(B.AT_DOME); // T41: the palace dome
export const isOccluder = id => !SEE_THROUGH.has(id);
// Blocks the player and creatures collide with.
export const isSolid = id => id !== B.AIR && id !== B.WATER;

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function drawAtlas() {
  const c = document.createElement('canvas');
  c.width = TILE * ATLAS_COLS;
  c.height = TILE * ATLAS_ROWS;
  const g = c.getContext('2d');
  const rand = mulberry32(42);

  const put = (t, x, y, col) => {
    g.fillStyle = `rgb(${clamp(col[0])},${clamp(col[1])},${clamp(col[2])})`;
    g.fillRect(tileX(t) + x, tileY(t) + y, 1, 1);
  };
  const clamp = v => Math.max(0, Math.min(255, v | 0));
  const shade = (col, f) => col.map(v => v * f);
  const each = fn => { for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) fn(x, y); };
  const noisy = (t, col, amt) => each((x, y) => put(t, x, y, shade(col, 1 + (rand() - 0.5) * amt)));

  const GREEN = [96, 160, 56];
  const DIRT = [134, 96, 67];

  noisy(T.GRASS_TOP, GREEN, 0.35);

  noisy(T.DIRT, DIRT, 0.3);
  for (let i = 0; i < 14; i++) put(T.DIRT, (rand() * 16) | 0, (rand() * 16) | 0, shade(DIRT, 0.7));

  // Grass side: dirt with a ragged strip of grass on top.
  const edge = Array.from({ length: TILE }, () => 2 + ((rand() * 3) | 0));
  each((x, y) => put(T.GRASS_SIDE, x, y,
    y < edge[x] ? shade(GREEN, 1 + (rand() - 0.5) * 0.35) : shade(DIRT, 1 + (rand() - 0.5) * 0.3)));

  const STONE = [128, 128, 128];
  noisy(T.STONE, STONE, 0.22);
  for (let i = 0; i < 12; i++) {
    const x = (rand() * 15) | 0, y = (rand() * 16) | 0;
    put(T.STONE, x, y, shade(STONE, 0.72));
    put(T.STONE, x + 1, y, shade(STONE, 0.78));
  }

  noisy(T.SAND, [222, 210, 166], 0.14);

  each((x, y) => {
    const f = 1 + 0.13 * Math.sin((x + y * 2) * 0.8) + (rand() - 0.5) * 0.1;
    put(T.WATER, x, y, shade([50, 100, 210], f));
  });

  const BARK = [104, 82, 52];
  each((x, y) => put(T.LOG_SIDE, x, y, shade(BARK, (x % 4 === 0 ? 0.72 : 1) * (1 + (rand() - 0.5) * 0.2))));

  each((x, y) => {
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
    const col = d > 6.5 ? BARK : shade([176, 140, 88], Math.floor(d) % 2 ? 0.85 : 1);
    put(T.LOG_TOP, x, y, shade(col, 1 + (rand() - 0.5) * 0.12));
  });

  each((x, y) => {
    const r = rand();
    put(T.LEAVES, x, y, r < 0.12 ? [30, 72, 22] : shade([62, 132, 42], 1 + (rand() - 0.5) * 0.5));
  });

  each((x, y) => {
    const row = Math.floor(y / 4);
    const seam = x === (row * 5 + 3) % 16;
    const f = (y % 4 === 3 || seam ? 0.68 : 1) * (1 + (rand() - 0.5) * 0.12);
    put(T.PLANKS, x, y, shade([182, 146, 92], f));
  });

  // Cobblestone: voronoi-ish stones with dark mortar.
  const pts = Array.from({ length: 9 }, () => [rand() * 16, rand() * 16, 0.85 + rand() * 0.3]);
  each((x, y) => {
    let d1 = 1e9, d2 = 1e9, best = 0;
    for (const p of pts) {
      for (const ox of [-16, 0, 16]) for (const oy of [-16, 0, 16]) {
        const d = Math.hypot(x - p[0] - ox, y - p[1] - oy);
        if (d < d1) { d2 = d1; d1 = d; best = p[2]; } else if (d < d2) d2 = d;
      }
    }
    const mortar = d2 - d1 < 1.1;
    put(T.COBBLE, x, y, shade([122, 122, 122], mortar ? 0.55 : best * (1 + (rand() - 0.5) * 0.15)));
  });

  noisy(T.SNOW, [240, 246, 250], 0.06);
  const snowEdge = Array.from({ length: TILE }, () => 3 + ((rand() * 3) | 0));
  each((x, y) => put(T.SNOW_SIDE, x, y,
    y < snowEdge[x] ? shade([240, 246, 250], 1 + (rand() - 0.5) * 0.06) : shade(STONE, 1 + (rand() - 0.5) * 0.22)));

  each((x, y) => {
    const row = Math.floor(y / 4);
    const mortar = y % 4 === 3 || (x + (row % 2) * 4) % 8 === 0;
    put(T.BRICK, x, y, mortar ? [200, 196, 186] : shade([160, 70, 50], 1 + (rand() - 0.5) * 0.2));
  });

  // Slime bubbles: round, with a darker rim, a pale middle and a shine.
  const SLIME_BUBBLE = (x, y) => {
    for (const [bx, by, r] of [[4, 5, 3.2], [11, 10, 2.6], [12, 3, 1.8]]) {
      const d = Math.hypot(x - bx, y - by);
      if (d > r) continue;
      if (d > r - 1) return [70, 165, 80];
      return x === bx - 1 && y === by - 1 ? [235, 255, 225] : [175, 245, 150];
    }
    return null;
  };
  const STRIPES = [[230, 70, 70], [245, 150, 50], [245, 220, 60], [90, 200, 90], [70, 140, 230], [150, 90, 210]];
  WOOL_TYPES.forEach((t, i) => each((x, y) => {
    const f = (1 + (rand() - 0.5) * 0.12) * ((x + y) % 4 === 0 ? 0.92 : 1);
    const base = t === 'rainbow' ? STRIPES[Math.floor((x + y) / 6) % STRIPES.length]
      : t === 'cosmic' && (x * 7 + y * 13) % 23 === 0 ? [255, 236, 150] // a sky full of stars
        : t === 'bone' && (x * 5 + y * 3) % 19 === 0 ? [150, 140, 120] // little cracks
          : t === 'alien' && (x * 11 + y * 7) % 17 === 0 ? [170, 110, 230] // purple dots
            : t === 'sky' && (x * 5 + y * 9) % 14 === 0 ? [255, 255, 255] // little clouds
              : t === 'slime' && SLIME_BUBBLE(x, y) ? SLIME_BUBBLE(x, y) // round bubbles
                : t === 'light' && (x * 7 + y * 5) % 9 === 0 ? [255, 255, 255] // sparkles
                  : t === 'paper' && y % 4 === 0 ? [205, 225, 245] // pale blue lines
                    : t === 'time' && (x === 0 || y === 0 || x === 15 || y === 15) && (x + y) % 4 === 0 ? [150, 100, 40] // clock ticks
                      : t === 'camo' && (x * 3 + y * 7) % 11 < 3 ? [70, 105, 55] // blotches
                        : t === 'camo' && (x * 5 + y * 2) % 13 === 0 ? [150, 130, 90]
                          : t === 'cyber' && (x % 4 === 0 || y % 4 === 0) ? [80, 220, 255] // glowing grid
                            : t === 'cozy' ? (x % 8 < 2 && y % 8 < 2 ? [150, 70, 60] : x % 8 < 2 || y % 8 < 2 ? [240, 200, 150] : WOOL_RGB[t]) // blanket plaid
                              : t === 'treasure' ? (x === 0 || y === 0 ? [255, 230, 140] : (x * 5 + y * 3) % 17 === 0 ? [230, 60, 80] : (x * 3 + y * 7) % 19 === 0 ? [80, 140, 240] : WOOL_RGB[t]) // gold with gems
                                : t === 'food' ? (((x >> 2) + (y >> 2)) % 2 ? [250, 240, 230] : WOOL_RGB[t]) // tablecloth check (T33)
                                : t === 'doodle' ? (y % 5 === 2 ? [176, 200, 232] : WOOL_RGB[t]) // T45: notebook paper with blue ruled lines
                                : t === 'knight' ? ((x === 7 || x === 8 || y === 7 || y === 8) ? [232, 196, 90] : WOOL_RGB[t]) // T49: a gold cross on steel
                                : t === 'bubble' ? ((d => (d > 4.2 && d < 5.4 ? STRIPES[(x + y) % STRIPES.length] : d < 1.3 ? [255, 255, 255] : WOOL_RGB[t]))(Math.hypot(((x + 4) % 16) - 7.5, ((y + 4) % 16) - 7.5))) // a rainbow bubble ring
                                : t === 'mirror' ? (((x + y) % 16 < 2 || (x + y) % 16 === 15) ? [255, 255, 255] : (x + y) % 16 < 4 ? [228, 226, 248] : WOOL_RGB[t]) // wave 18: lilac-silver with a white diagonal sheen
                                : t === 'gravity' ? ((d => (Math.abs(d - 5.6) < 0.6 ? [240, 200, 90] : Math.hypot(x - 12.5, y - 4.5) < 1.6 ? [235, 235, 250] : WOOL_RGB[t]))(Math.hypot((x - 7.5) * 1.6, (y - 7.5) * 0.7))) // Cube Planets: a gold orbit ring and a little moon
                                : t === 'custom' ? (x % 4 === 0 || y % 4 === 0 ? [236, 228, 208] : WOOL_RGB[t]) // the Custom type: a cream linen weave
                                : WOOL_RGB[t];
    put(T.WOOL0 + i, x, y, shade(base, f));
  }));

  // Cloud: soft white with faint grey puffs.
  each((x, y) => {
    const puff = ((x - 4) ** 2 + (y - 4) ** 2 < 7) || ((x - 11) ** 2 + (y - 9) ** 2 < 10) || ((x - 5) ** 2 + (y - 13) ** 2 < 5);
    put(T.CLOUD, x, y, shade(puff ? [226, 232, 242] : [250, 252, 255], 1 + (rand() - 0.5) * 0.04));
  });

  // Ice: pale blue with white cracks.
  each((x, y) => put(T.ICE, x, y, (x * 3 + y * 5) % 17 === 0 || x === y ? [235, 248, 255] : shade([150, 200, 240], 1 + (rand() - 0.5) * 0.08)));
  each((x, y) => {
    const r = rand();
    put(T.GRAVEL, x, y, shade(r < 0.3 ? [150, 140, 130] : r < 0.6 ? [110, 104, 100] : [128, 120, 112], 1 + (rand() - 0.5) * 0.2));
  });
  const SANDSTONE = [214, 196, 140];
  each((x, y) => put(T.SANDSTONE, x, y, shade(SANDSTONE, (y % 5 === 4 ? 0.82 : 1) * (1 + (rand() - 0.5) * 0.08))));
  noisy(T.SANDSTONE_TOP, SANDSTONE, 0.1);
  each((x, y) => put(T.CACTUS_SIDE, x, y, x % 5 === 2 && y % 3 === 0 ? [230, 230, 200] : shade([60, 140, 60], (x % 5 === 0 ? 0.8 : 1) * (1 + (rand() - 0.5) * 0.12))));
  each((x, y) => put(T.CACTUS_TOP, x, y, shade([80, 160, 70], Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)) > 6 ? 0.8 : 1)));
  each((x, y) => put(T.MUD, x, y, shade([92, 70, 54], 1 + (rand() - 0.5) * 0.25 + (rand() < 0.08 ? -0.25 : 0))));
  each((x, y) => put(T.PINE_SIDE, x, y, shade([72, 52, 34], (x % 3 === 0 ? 0.75 : 1) * (1 + (rand() - 0.5) * 0.2))));
  each((x, y) => put(T.PINE_LEAVES, x, y, rand() < 0.15 ? [16, 50, 30] : shade([36, 96, 60], 1 + (rand() - 0.5) * 0.4)));
  const PETALS = [[240, 80, 90], [250, 210, 60], [180, 120, 240], [255, 255, 255]];
  each((x, y) => {
    const flower = (x % 5 === 2 && y % 5 === 1) || (x % 5 === 4 && y % 5 === 3);
    put(T.FLOWERS, x, y, flower ? PETALS[(x * 3 + y) % PETALS.length] : shade([70, 150, 50], 1 + (rand() - 0.5) * 0.4));
  });
  each((x, y) => {
    const facet = (x + y) % 8 < 4 ? 1.1 : 0.85;
    put(T.CRYSTAL, x, y, (x * 7 + y * 3) % 19 === 0 ? [255, 250, 200] : shade([150, 120, 240], facet * (1 + (rand() - 0.5) * 0.1)));
  });
  // Glass: a frame with a see-through middle (and a little shine).
  g.clearRect(tileX(T.GLASS), tileY(T.GLASS), TILE, TILE);
  each((x, y) => {
    if (x === 0 || y === 0 || x === 15 || y === 15) put(T.GLASS, x, y, [200, 225, 235]);
    else if ((x === 3 && y > 2 && y < 7) || (x === 4 && y > 3 && y < 6)) put(T.GLASS, x, y, [240, 250, 255]);
  });
  each((x, y) => {
    const mortar = y % 8 === 7 || (x + (Math.floor(y / 8) % 2) * 8) % 16 === 15;
    put(T.STONE_BRICKS, x, y, mortar ? [90, 90, 90] : shade([140, 140, 140], 1 + (rand() - 0.5) * 0.12));
  });
  each((x, y) => {
    const frame = x < 2 || y < 2 || x > 13 || y > 13;
    put(T.LAMP, x, y, frame ? [110, 80, 50] : shade([255, 220, 120], (x + y) % 6 === 0 ? 0.9 : 1));
  });
  const ore = (tile, col) => {
    each((x, y) => put(tile, x, y, shade(STONE, 1 + (rand() - 0.5) * 0.22)));
    for (const [x, y] of [[3, 3], [9, 2], [6, 7], [12, 9], [2, 11], [8, 12]]) {
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1]]) put(tile, x + dx, y + dy, shade(col, 1 + (rand() - 0.5) * 0.2));
    }
  };
  ore(T.COAL_ORE, [40, 40, 40]);
  ore(T.GOLD_ORE, [250, 210, 60]);
  // Glowcap: a teal-blue mushroom cap with pale glowing spots.
  each((x, y) => {
    const spot = (x * 5 + y * 3) % 11 === 0 || (x * 3 + y * 7) % 13 === 0;
    put(T.GLOWCAP, x, y, spot ? [225, 255, 245] : shade([40, 150, 170], 1 + (rand() - 0.5) * 0.25 + (y % 4 === 3 ? -0.12 : 0)));
  });
  // Treasure chest: planks with a gold band and lock; the top is a lid (or dark inside when open).
  each((x, y) => {
    const band = y >= 6 && y <= 8;
    const lock = x >= 6 && x <= 9 && y >= 5 && y <= 10;
    const edgeLine = x === 0 || x === 15 || y === 0 || y === 15;
    put(T.CHEST_SIDE, x, y, lock ? [250, 215, 70] : band ? [214, 170, 50] : edgeLine ? [90, 56, 30] : shade([150, 98, 52], (y % 5 === 4 ? 0.8 : 1) * (1 + (rand() - 0.5) * 0.1)));
    put(T.CHEST_TOP, x, y, edgeLine ? [90, 56, 30] : x === 7 || x === 8 ? [214, 170, 50] : shade([164, 108, 58], 1 + (rand() - 0.5) * 0.1));
    put(T.CHEST_OPEN_TOP, x, y, edgeLine || x === 1 || x === 14 || y === 1 || y === 14 ? [120, 76, 40] : shade([34, 24, 20], 1 + (rand() - 0.5) * 0.3));
  });

  // T23 Golden Key Chest: gold planks, a dark keyhole and a white glint; the lid has a gold key shape.
  each((x, y) => {
    const edgeLine = x === 0 || x === 15 || y === 0 || y === 15;
    const hole = (x === 7 || x === 8) && y >= 6 && y <= 9;
    const glint = x === 11 && y === 3;
    const band = y >= 6 && y <= 8;
    put(T.KEY_CHEST_SIDE, x, y, glint ? [255, 255, 255] : hole ? [40, 28, 12] : edgeLine ? [120, 84, 20] : band ? [255, 226, 110] : shade([232, 186, 56], (y % 5 === 4 ? 0.82 : 1) * (1 + (rand() - 0.5) * 0.08)));
    const ring = (x - 5) ** 2 + (y - 7.5) ** 2 <= 6.5 && (x - 5) ** 2 + (y - 7.5) ** 2 >= 2.2;
    const shaft = y === 7 && x >= 6 && x <= 12 || y === 8 && x >= 6 && x <= 12;
    const teeth = (x === 11 || x === 13) && (y === 9 || y === 10);
    put(T.KEY_CHEST_TOP, x, y, edgeLine ? [120, 84, 20] : ring || shaft || teeth ? [255, 240, 150] : shade([232, 186, 56], 1 + (rand() - 0.5) * 0.08));
  });
  // T23 Vault Door: heavy grey metal, gold rivets, a round gold wheel and three keyholes in a row.
  each((x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5);
    const rivet = (x === 1 || x === 14) && (y === 1 || y === 14) || (x === 1 || x === 14 || y === 1 || y === 14) && (x + y) % 4 === 0 && x > 0 && y > 0 && x < 15 && y < 15;
    const keyhole = y >= 12 && y <= 13 && (x === 3 || x === 7 || x === 12);
    put(T.VAULT_DOOR, x, y, rivet ? [255, 214, 70] : keyhole ? [20, 20, 26]
      : d < 2 ? [255, 226, 110] : d < 3.2 ? [150, 110, 30] : d < 5.4 ? [236, 190, 60] : d < 6.4 ? [90, 94, 104]
      : shade([142, 150, 162], (x === 0 || y === 0 || x === 15 || y === 15 ? 0.7 : 1) * (1 + (rand() - 0.5) * 0.06)));
  });

  // T29 Star Block: deep night blue, a few yellow plus-shaped stars and white dots.
  { // own random numbers, so no older tile changes
    const r2 = mulberry32(2929);
    const stars = [[4, 4], [11, 6], [6, 11], [12, 12]];
    each((x, y) => {
      const star = stars.some(([sx, sy]) => (Math.abs(x - sx) + Math.abs(y - sy) <= 1));
      const dot = (x * 7 + y * 13) % 29 === 0;
      put(T.STAR_BLOCK, x, y, star ? [255, 226, 80] : dot ? [255, 255, 255] : shade([24, 30, 84], 1 + (r2() - 0.5) * 0.25));
    });
    // Rainbow Brick: brick pattern, each brick row one rainbow colour.
    const RB = [[220, 50, 50], [240, 140, 40], [240, 210, 50], [70, 180, 70], [60, 120, 230], [140, 70, 200]];
    each((x, y) => {
      const row = (y / 3) | 0, off = row % 2 ? 4 : 0;
      const mortar = y % 3 === 2 || y >= 15 || (x + off) % 8 === 0;
      put(T.RAINBOW_BRICK, x, y, mortar ? [225, 222, 214] : shade(RB[Math.min(row, 5)], 1 + (r2() - 0.5) * 0.16));
    });
    // Giant Trophy: a gold cup with handles on a dark-gold plate.
    each((x, y) => {
      const cup = y >= 2 && y <= 8 && x >= 5 && x <= 10 && (y < 7 || (x >= 6 && x <= 9));
      const handle = y >= 3 && y <= 5 && (x === 3 || x === 4 || x === 11 || x === 12) && !(y === 4 && (x === 4 || x === 11));
      const stem = y >= 9 && y <= 10 && x >= 7 && x <= 8;
      const plate = y >= 11 && y <= 13 && x >= 3 && x <= 12;
      const rim = y === 2 && x >= 5 && x <= 10;
      put(T.TROPHY_SIDE, x, y, rim ? [150, 100, 10] : cup ? shade([255, 205, 50], 1 + (r2() - 0.5) * 0.1) : handle ? [255, 232, 130] : stem ? [230, 180, 40]
        : plate ? [150, 100, 16] : shade([96, 66, 18], 1 + (r2() - 0.5) * 0.15));
      const d = Math.hypot(x - 7.5, y - 7.5), edge = x === 0 || y === 0 || x === 15 || y === 15;
      put(T.TROPHY_TOP, x, y, edge ? [130, 88, 10] : d > 4.5 && d < 5.8 ? [255, 236, 140] : shade([226, 174, 40], 1 + (r2() - 0.5) * 0.08));
    });
  }
  { // T31 Wake Stone: a pale glowing stone with a sleepy moon. Own random numbers, so no older tile changes.
    const r3 = mulberry32(3131);
    each((x, y) => {
      const moon = Math.hypot(x - 7.5, y - 7.5) < 4.6 && Math.hypot(x - 9.3, y - 6.3) > 3.6;
      const edge = x === 0 || y === 0 || x === 15 || y === 15;
      put(T.WAKE_STONE, x, y, edge ? [150, 120, 220] : moon ? [255, 236, 150] : shade([210, 200, 255], 1 + (r3() - 0.5) * 0.12));
    });
  }

  { // T33 Restaurant: the cooking pot (iron with bubbling soup; golden = ready; burnt), and the stove. Own random numbers.
    const r4 = mulberry32(3333);
    const bubbles = (x, y) => (x * 5 + y * 3) % 7 === 0;
    const potSide = (tile, iron, rim, soup, soupDark, glint) => each((x, y) => {
      const handle = (x <= 1 || x >= 14) && y >= 6 && y <= 8;
      put(tile, x, y, handle ? rim : y <= 2 ? rim : y <= 5 ? (bubbles(x, y) ? soupDark : soup)
        : glint && (x * 3 + y * 7) % 11 === 0 ? glint : shade(iron, 1 + (r4() - 0.5) * 0.1));
    });
    potSide(T.POT_SIDE, [70, 74, 80], [110, 114, 122], [245, 235, 205], [225, 210, 170]);
    potSide(T.POT_GOLD, [255, 205, 70], [200, 140, 30], [255, 240, 150], [255, 205, 70], [255, 250, 200]);
    each((x, y) => {
      const d = Math.hypot(x - 7.5, y - 7.5);
      put(T.POT_TOP, x, y, d > 6.4 ? [60, 64, 70] : d > 5.4 ? [110, 114, 122] : (x * 5 + y * 3) % 9 === 0 ? [225, 210, 170] : [245, 235, 205]);
    });
    each((x, y) => {
      const smoke = (x + y * 2) % 7 === 0 && y > 2 && y < 12;
      const ember = (x * 7 + y * 3) % 17 === 0;
      put(T.POT_BURNT, x, y, ember ? [160, 40, 20] : smoke ? [120, 120, 120] : shade([35, 30, 28], 1 + (r4() - 0.5) * 0.3));
    });
    each((x, y) => {
      const fire = x >= 4 && x <= 11 && y >= 9 && y <= 13;
      const up = 13 - y, flame = fire && up <= 1 + (((x * 5) % 4) + 1);
      const knob = y >= 2 && y <= 3 && (x === 3 || x === 7 || x === 12);
      put(T.STOVE_SIDE, x, y, fire ? (flame ? (up < 1 ? [255, 235, 120] : up < 2 ? [255, 170, 40] : [235, 90, 30]) : [30, 24, 22])
        : knob ? [170, 174, 180] : x === 0 || x === 15 || y === 15 ? [24, 24, 28] : shade([40, 40, 46], 1 + (r4() - 0.5) * 0.12));
    });
    each((x, y) => {
      const ring = [[4, 4], [11, 11]].some(([cx, cy]) => { const d = Math.hypot(x - cx, y - cy); return d > 1.8 && d < 3.2; });
      put(T.STOVE_TOP, x, y, ring ? [255, 140, 40] : x % 4 === 0 || y % 4 === 0 ? [16, 16, 18] : shade([48, 48, 54], 1 + (r4() - 0.5) * 0.1));
    });
  }
  { // T36 Obstacle Course tiles. Own random numbers, so no older tile changes.
    const r4 = mulberry32(3636);
    const edge = (x, y) => x === 0 || y === 0 || x === 15 || y === 15;
    // Soft Mat: blue gym-mat foam with lighter seams in a 2 x 2 grid.
    each((x, y) => put(T.SOFT_MAT, x, y, edge(x, y) || x === 7 || x === 8 || y === 7 || y === 8 ? [130, 180, 255] : shade([58, 118, 222], 1 + (r4() - 0.5) * 0.1)));
    // Checkpoint flag: a white pad with a flag on a pole (red; green on gold when reached).
    const flag = (tile, pad, cloth, border) => each((x, y) => {
      const pole = x === 4 && y >= 2 && y <= 13;
      const cloth_ = x >= 5 && x <= 12 && y >= 2 && y <= 2 + Math.round(5 - Math.max(0, x - 8) * 1.2);
      put(tile, x, y, pole ? [60, 40, 30] : cloth_ ? cloth : edge(x, y) ? border : shade(pad, 1 + (r4() - 0.5) * 0.05));
    });
    flag(T.CHECKPOINT_TOP, [245, 245, 250], [235, 50, 50], [190, 190, 200]);
    flag(T.CHECKPOINT_ON_TOP, [255, 214, 90], [40, 180, 80], [200, 150, 30]);
    // Balance beam: light wood on top, red and white stripes down the sides.
    each((x, y) => {
      put(T.BEAM_TOP, x, y, y % 5 === 2 ? [196, 156, 98] : edge(x, y) ? [186, 146, 90] : shade([232, 198, 140], 1 + (r4() - 0.5) * 0.08));
      put(T.BEAM_SIDE, x, y, ((x + y) >> 2) % 2 ? [248, 248, 248] : [226, 52, 52]);
    });
  }
  { // T36.5 Obstacle Course tiles (own random numbers).
    const r4 = mulberry32(3650);
    const edge = (x, y) => x === 0 || y === 0 || x === 15 || y === 15;
    // Crumble: a sandy biscuit with thin cracks; the shaking one has many dark cracks and missing corners.
    const crack = (x, y) => (x * 3 + y * 5) % 11 === 0 || (x + 2 * y) % 13 === 1;
    each((x, y) => {
      const biscuit = shade([222, 188, 120], 1 + (r4() - 0.5) * 0.1);
      put(T.CRUMBLE, x, y, edge(x, y) ? [176, 138, 80] : (x * 5 + y * 3) % 17 === 0 ? [168, 130, 76] : biscuit);
      const corner = (x < 3 && y < 3) || (x > 12 && y > 12);
      put(T.CRUMBLE_SHAKE, x, y, corner ? [40, 30, 24] : crack(x, y) || (x + y) % 6 === 0 ? [70, 46, 24] : edge(x, y) ? [120, 86, 50] : shade([206, 166, 98], 1 + (r4() - 0.5) * 0.1));
    });
    // Blink: bright cyan glass with a white frame; the warning one has orange-red stripes.
    each((x, y) => {
      put(T.BLINK, x, y, edge(x, y) ? [255, 255, 255] : x === 1 || y === 1 || x === 14 || y === 14 ? [120, 220, 255] : shade([60, 200, 240], 1 + (r4() - 0.5) * 0.08));
      put(T.BLINK_WARN, x, y, edge(x, y) ? [255, 255, 255] : ((x + y) >> 1) % 2 ? [255, 90, 40] : [255, 190, 60]);
    });
    // Zap tile tops: dark tile with a red zigzag outline; half lit orange; on = bright red/yellow electric zigzag.
    const zig = (x, y) => Math.abs(y - (7.5 + (((x >> 1) % 2) ? 3.5 : -3.5))) < 1.3 || Math.abs(x - 7.5) > 6 && Math.abs(y - 7.5) > 3 && ((x + y) % 4 === 0);
    each((x, y) => {
      const zz = zig(x, y), line = edge(x, y);
      put(T.ZAP_OFF_TOP, x, y, line ? [200, 40, 40] : zz ? [170, 36, 36] : shade([52, 52, 60], 1 + (r4() - 0.5) * 0.08));
      put(T.ZAP_WARN_TOP, x, y, line ? [255, 150, 40] : zz && x < 8 ? [255, 190, 70] : zz ? [170, 36, 36] : shade([66, 56, 56], 1 + (r4() - 0.5) * 0.08));
      put(T.ZAP_ON_TOP, x, y, line ? [255, 240, 80] : zz ? [255, 255, 200] : (x + y) % 3 === 0 ? [255, 190, 40] : [235, 40, 30]);
    });
    // Pusher: grey metal box with yellow-black hazard stripes; warning = red stripes and a white "!".
    const bang = (x, y) => (x === 7 || x === 8) && (y >= 3 && y <= 9 || y === 12);
    each((x, y) => {
      const stripe = ((x + y) >> 2) % 2;
      put(T.PUSHER, x, y, edge(x, y) ? [60, 60, 66] : stripe ? [250, 210, 40] : [40, 40, 44]);
      put(T.PUSHER_WARN, x, y, bang(x, y) ? [255, 255, 255] : edge(x, y) ? [255, 255, 255] : stripe ? [235, 40, 40] : [120, 16, 20]);
      const d = Math.hypot(x - 7.5, y - 7.5);
      put(T.PUSHER_HEAD, x, y, d > 7 || edge(x, y) ? [255, 255, 255] : d < 3.5 ? [255, 120, 120] : shade([220, 40, 50], 1 + (r4() - 0.5) * 0.08));
    });
    // Spring: green with a yellow coil spiral on top; green / yellow bands on the sides.
    each((x, y) => {
      const d = Math.hypot(x - 7.5, y - 7.5), ring = Math.abs(((d * 1.2 + Math.atan2(y - 7.5, x - 7.5) / 1.6) % 3 + 3) % 3) < 1.1;
      put(T.SPRING_TOP, x, y, edge(x, y) ? [30, 120, 50] : ring ? [255, 220, 60] : [60, 190, 90]);
      put(T.SPRING_SIDE, x, y, y % 4 < 2 ? [60, 190, 90] : [255, 220, 60]);
    });
    // Exit pad: green with a big white down arrow.
    each((x, y) => {
      const arrow = (x >= 6 && x <= 9 && y >= 2 && y <= 8) || (y >= 8 && y <= 13 && Math.abs(x - 7.5) <= 13.5 - y - 0.5);
      put(T.EXIT_TOP, x, y, arrow ? [255, 255, 255] : edge(x, y) ? [20, 120, 50] : shade([50, 190, 90], 1 + (r4() - 0.5) * 0.06));
    });
  }
  { // Echo Gym dance pads: a coloured tile with a light border and a note in the middle; lit = bright with a white glow.
    const PADS = [[230, 60, 70], [60, 120, 235], [60, 190, 90], [245, 205, 50]];
    const note = (x, y) => (Math.hypot(x - 6, y - 10.5) < 2.2) || (x === 8 && y >= 3 && y <= 10) || (y === 3 && x >= 8 && x <= 11) || (y === 4 && x >= 10 && x <= 11);
    PADS.forEach((c, k) => each((x, y) => {
      const rim = x === 0 || y === 0 || x === 15 || y === 15, inner = x === 1 || y === 1 || x === 14 || y === 14;
      put(T[`DANCE_${k}`], x, y, rim ? [40, 36, 50] : inner ? shade(c, 0.55) : note(x, y) ? shade(c, 0.45) : shade(c, 0.72));
      put(T[`DANCE_${k}_LIT`], x, y, rim ? [255, 255, 255] : inner ? shade(c, 1.25) : note(x, y) ? [255, 255, 255] : shade(c, 1.15));
    }));
  }
  { // T37b Shadow Dojo tiles (own random numbers, so no older tile changes).
    const r5 = mulberry32(3737);
    const edge = (x, y) => x === 0 || y === 0 || x === 15 || y === 15;
    each((x, y) => {
      // Nightingale boards: golden planks in four rows with dark seams and little nail dots.
      const seam = y % 4 === 3, nail = y % 4 === 1 && (x + (y >> 2) * 5) % 8 === 2;
      put(T.NIGHTINGALE, x, y, seam ? [120, 84, 20] : nail ? [250, 236, 160] : shade([226, 178, 64], 1 + (r5() - 0.5) * 0.14 + (x % 7 === 0 ? -0.08 : 0)));
      // Tatami: straw green with woven lines and a dark cloth border on two sides.
      const border = y < 2 || y > 13;
      put(T.TATAMI, x, y, border ? (y === 0 || y === 15 ? [30, 40, 30] : [44, 66, 44]) : shade(x % 2 ? [176, 186, 112] : [164, 176, 100], 1 + (r5() - 0.5) * 0.08));
      // Paper screen: white paper in a dark wooden grid.
      const wood = x === 0 || x === 15 || y === 0 || y === 15 || x === 5 || x === 10 || y === 5 || y === 10;
      put(T.SHOJI, x, y, wood ? [70, 46, 30] : shade([246, 238, 214], 1 + (r5() - 0.5) * 0.04));
      // Barrel: brown staves with two dark iron hoops; the top is a round lid.
      const hoop = y === 3 || y === 4 || y === 11 || y === 12;
      put(T.BARREL_SIDE, x, y, hoop ? [54, 50, 52] : shade(x % 4 === 0 ? [118, 74, 40] : [150, 98, 52], 1 + (r5() - 0.5) * 0.1));
      const dl = Math.hypot(x - 7.5, y - 7.5);
      put(T.BARREL_TOP, x, y, dl > 7 ? [54, 50, 52] : dl > 6 ? [118, 74, 40] : shade(y % 3 ? [170, 116, 64] : [146, 98, 54], 1 + (r5() - 0.5) * 0.08));
      // Tall grass: thick blades in dusky greens.
      const blade = (x * 7 + ((y * 3) >> 2)) % 5;
      put(T.TALL_GRASS, x, y, blade === 0 ? [30, 64, 34] : blade === 2 ? shade([96, 150, 64], 1 + (r5() - 0.5) * 0.2) : shade([62, 116, 52], 1 + (r5() - 0.5) * 0.25));
      // Paper lantern: red paper with dark caps, gold bands and thin ribs.
      const cap = y < 2 || y > 13, rib = y % 3 === 0, lx = Math.abs(x - 7.5);
      put(T.PAPER_LANTERN, x, y, cap ? [60, 40, 30] : y === 2 || y === 13 ? [240, 190, 70] : rib ? [210, 70, 50] : shade([255, 120 - lx * 6, 70 - lx * 3], 1 + (r5() - 0.5) * 0.06));
      // Stone lantern: grey stone with a window; dark when unlit, warm orange when lit.
      const win = x >= 4 && x <= 11 && y >= 4 && y <= 10;
      put(T.STONE_LANTERN, x, y, win ? [36, 32, 34] : edge(x, y) ? [104, 102, 96] : shade([150, 148, 140], 1 + (r5() - 0.5) * 0.18));
      put(T.STONE_LANTERN_ON, x, y, win ? (Math.hypot(x - 7.5, y - 7) < 2.4 ? [255, 250, 200] : [255, 186, 70]) : edge(x, y) ? [130, 120, 100] : shade([176, 168, 150], 1 + (r5() - 0.5) * 0.12));
      // A watcher's lantern light on the floor: warm yellow, brightest in the middle.
      put(T.LANTERN_LIGHT, x, y, shade([255, 214, 110], 1.05 - dl * 0.03 + (r5() - 0.5) * 0.05));
      // Maple leaves: red and orange with a few dark gaps.
      const r = r5();
      put(T.MAPLE_LEAVES, x, y, r < 0.1 ? [70, 20, 18] : r < 0.4 ? shade([236, 110, 40], 1 + (r5() - 0.5) * 0.2) : shade([200, 44, 40], 1 + (r5() - 0.5) * 0.3));
    });
  }
  { // T38a swirl tiles (own random numbers). The Portal Door is a purple and pink spiral; 4 frames turn it (see swirlPortal).
    const r6 = mulberry32(3838);
    const edge = (x, y) => x === 0 || y === 0 || x === 15 || y === 15;
    const spiral = (x, y, turn) => {
      const dx = x - 7.5, dy = y - 7.5, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const v = Math.sin(a * 2 + d * 0.9 - turn * Math.PI / 2);
      return d < 1.4 ? [255, 255, 255] : v > 0.35 ? [255, 140, 220] : v > -0.35 ? [170, 90, 240] : [90, 40, 170];
    };
    each((x, y) => {
      put(T.PORTAL_DIM, x, y, spiral(x, y, 0).map(v => v * 0.38 + 30));
      put(T.PORTAL, x, y, spiral(x, y, 0));
      put(T.PORTAL_FRAME, x, y, edge(x, y) ? [120, 70, 200] : (x + y) % 6 === 0 ? [255, 235, 150] : shade([190, 150, 250], 1 + (r6() - 0.5) * 0.14));
      const swirlBand = ((x + y * 2) >> 2) % 2 === 0;
      put(T.SWIRL_STONE_TOP, x, y, shade(swirlBand ? [150, 110, 220] : [118, 84, 190], 1 + (r6() - 0.5) * 0.1));
      put(T.SWIRL_STONE, x, y, edge(x, y) ? [84, 56, 150] : shade(y % 5 < 2 ? [112, 80, 184] : [132, 98, 206], 1 + (r6() - 0.5) * 0.1));
      const inner = x >= 3 && x <= 12 && y >= 3 && y <= 12;
      put(T.PICTURE_FRAME, x, y, edge(x, y) ? [96, 60, 20] : inner ? shade([226, 188, 90], 1 + (r6() - 0.5) * 0.1) : shade([200, 150, 52], 1 + (r6() - 0.5) * 0.14));
      const fold = Math.sin(x * 0.9 + Math.sin(y * 0.5) * 1.6);
      put(T.CLOTH, x, y, shade([176, 70, 110], 0.8 + 0.22 * fold + (r6() - 0.5) * 0.06));
      const dd = Math.hypot(x - 7.5, y - 7.5), starRay = Math.abs(x - 7.5) < 1 || Math.abs(y - 7.5) < 1 || Math.abs(Math.abs(x - 7.5) - Math.abs(y - 7.5)) < 1;
      put(T.STAR_STONE, x, y, dd < 2.5 ? [255, 255, 235] : starRay && dd < 7 ? [255, 226, 110] : edge(x, y) ? [210, 160, 40] : shade([250, 200, 70], 1 + (r6() - 0.5) * 0.1));
      const star = r6() < 0.07;
      put(T.WIZARD_STONE, x, y, star ? [235, 240, 255] : edge(x, y) ? [18, 28, 80] : shade([30, 46, 120], 1 + (r6() - 0.5) * 0.2));
    });
    const turnFrames = [];
    for (let k = 0; k < 4; k++) {
      each((x, y) => put(T.PORTAL, x, y, spiral(x, y, k)));
      turnFrames.push(g.getImageData(tileX(T.PORTAL), tileY(T.PORTAL), TILE, TILE));
    }
    g.putImageData(turnFrames[0], tileX(T.PORTAL), tileY(T.PORTAL));
    c.portalFrames = turnFrames;
  }
  { // T38d swirl looks (own random numbers): pale canvas stone, wet paint, cloud, glow puffs, brush bristles
    const r7 = mulberry32(3842);
    const sh = (col, a) => shade(col, 1 + (r7() - 0.5) * a);
    each((x, y) => {
      const dx = x - 7.5, dy = y - 7.5, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const spiral = (((a / (Math.PI * 2)) * 16 + d + 64) % 4) < 1;
      put(T.SWIRL_STONE_TOP, x, y, sh(spiral ? [212, 208, 220] : [240, 236, 244], 0.05));
      const stroke = y % 4 === 1 && ((x * 7 + (y >> 2) * 5) % 13) < 8;
      put(T.SWIRL_STONE, x, y, y === 15 ? [200, 196, 210] : sh(stroke ? [214, 210, 222] : [232, 228, 238], 0.05));
      put(T.SWIRL_PAINT, x, y, sh((((a / (Math.PI * 2)) * 16 + d + 64) % 4) < 1 ? [238, 230, 250] : [204, 190, 232], 0.06));
      const blot = Math.sin(x * 0.9 + Math.sin(y * 0.7) * 1.4) + Math.sin(y * 0.8 + x * 0.3) > 0.9;
      put(T.SWIRL_CLOUD, x, y, sh(blot ? [232, 230, 238] : [246, 244, 250], 0.04));
      const bump = Math.sin(a * 4) * 0.8;
      put(T.GLOW_PUFF, x, y, d < 3 ? [255, 238, 248] : d < 6 + bump ? [255, 214, 236] : d < 7.5 ? [255, 176, 218] : [240, 140, 200]);
      put(T.GLOW_PUFF_MINT, x, y, d < 3 ? [240, 255, 250] : d < 6 + bump ? [190, 245, 228] : d < 7.5 ? [140, 228, 206] : [90, 200, 180]);
      put(T.BRISTLE_SIDE, x, y, sh(x % 2 ? [250, 242, 224] : [228, 212, 180], 0.06 + (y > 11 ? 0.2 : 0)));
      put(T.BRISTLE_TOP, x, y, sh([246, 128, 186], 0.06));
    });
    each((x, y) => { if (r7() < 0.012) put(T.SWIRL_CLOUD, x, y, [255, 255, 255]); });
  }
  { // T40 base blocks (own random numbers): a pale swirl of paint, the Swirl's purple sky seen through a way back, the Boss's star stand
    const r8 = mulberry32(4040);
    const edge = (x, y) => x === 0 || y === 0 || x === 15 || y === 15;
    each((x, y) => {
      const dx = x - 7.5, dy = y - 7.5, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const sw = Math.sin(a * 2 + d * 0.8);
      put(T.PICTURE, x, y, edge(x, y) ? [230, 220, 245] : shade(sw > 0.3 ? [255, 250, 240] : sw > -0.3 ? [235, 225, 250] : [215, 205, 240], 1 + (r8() - 0.5) * 0.05));
      const deck = (y === 11 || y === 12) && ((x >= 2 && x <= 6) || (x >= 9 && x <= 13));
      put(T.WAY_BACK, x, y, edge(x, y) ? [120, 70, 200] : deck ? [236, 228, 252] : shade([128 + y * 3, 90 + y * 2, 200 + y], 1 + (r8() - 0.5) * 0.08));
      const star = d < 2.4 || (Math.abs(dx) < 0.9 && Math.abs(dy) < 6) || (Math.abs(dy) < 0.9 && Math.abs(dx) < 6);
      put(T.BOSS_STAND_TOP, x, y, edge(x, y) ? [255, 226, 110] : star ? [255, 226, 110] : shade([96, 56, 170], 1 + (r8() - 0.5) * 0.08));
      put(T.BOSS_STAND_SIDE, x, y, edge(x, y) ? [255, 226, 110] : shade(y % 4 < 2 ? [110, 70, 190] : [92, 56, 164], 1 + (r8() - 0.5) * 0.06));
    });
  }
  { // T40d Ball Stadium tiles (own random numbers)
    const r9 = mulberry32(4044);
    const edge = (x, y) => x === 0 || y === 0 || x === 15 || y === 15;
    each((x, y) => {
      const blade = r9() < 0.12 ? 0.9 : 1 + (r9() - 0.5) * 0.1;
      put(T.PITCH_LIGHT, x, y, shade([112, 188, 70], blade));
      put(T.PITCH_DARK, x, y, shade([84, 156, 54], blade));
      const chalk = (x + y * 3) % 11 === 0 ? 0.92 : 1; // a slightly uneven edge on the chalk
      put(T.PITCH_LINE, x, y, edge(x, y) && (x + y) % 5 === 0 ? shade([96, 168, 62], 1) : shade([248, 248, 240], chalk * (1 + (r9() - 0.5) * 0.04)));
      put(T.GOAL_POST, x, y, edge(x, y) ? [176, 180, 188] : shade([252, 252, 252], 1 + (r9() - 0.5) * 0.02));
      const mesh = (x + y) % 4 === 0 || (x - y + 16) % 4 === 0;
      put(T.GOAL_NET, x, y, mesh ? [236, 240, 244] : [58, 84, 74]);
      const board = y % 8 === 7, nailed = y % 8 === 3 && (x + (y >> 3) * 5) % 8 === 2; // two long boards a tile: calmer from far away
      put(T.COURT_FLOOR, x, y, board ? [184, 108, 42] : nailed ? [236, 164, 92] : shade([226, 140, 60], 1 + (r9() - 0.5) * 0.06));
      put(T.COURT_LINE, x, y, y >= 6 && y <= 9 ? [250, 250, 245] : board ? [184, 108, 42] : shade([226, 140, 60], 1 + (r9() - 0.5) * 0.06));
      const ring = Math.abs(Math.hypot(x - 7.5, y - 7.5) - 5.5) < 1.1;
      put(T.HOOP_RIM, x, y, ring ? [255, 150, 40] : edge(x, y) ? [255, 190, 90] : shade([255, 110, 20], 1 + (r9() - 0.5) * 0.06));
      const square = x >= 4 && x <= 11 && y >= 4 && y <= 11 && (x === 4 || x === 11 || y === 4 || y === 11);
      put(T.BACKBOARD, x, y, square ? [220, 40, 40] : edge(x, y) ? [150, 154, 164] : shade([250, 252, 255], 1 + (r9() - 0.5) * 0.03));
      const seat = (x % 8 < 6) && (y % 8 < 6);
      put(T.SEAT_TOP, x, y, seat ? shade([50, 110, 230], 1 + (r9() - 0.5) * 0.06) : [28, 56, 130]);
      put(T.SEAT_SIDE, x, y, y < 10 ? (y === 9 ? [24, 50, 120] : shade([50, 108, 224], 1 + (r9() - 0.5) * 0.06)) : shade([156, 160, 168], 1 + (r9() - 0.5) * 0.08)); // a blue seat back over grey concrete
    });
  }
  { // T44 Room of Doors tiles (own random numbers)
    const r10 = mulberry32(4444);
    const edge = (x, y) => x === 0 || y === 0 || x === 15 || y === 15;
    const sh = (col, a) => shade(col, 1 + (r10() - 0.5) * a);
    each((x, y) => {
      const dx = x - 7.5, dy = y - 7.5, d = Math.hypot(dx, dy);
      // gift wrap: warm orange with white diagonal stripes and pink dots
      const stripe = ((x + y) % 8) < 2, dot = (x % 8 === 3 || x % 8 === 4) && (y % 8 === 3 || y % 8 === 4);
      put(T.SU_WRAP, x, y, dot ? [255, 130, 160] : stripe ? [255, 238, 214] : sh([248, 168, 58], 0.05));
      // party floor: big pastel checks
      put(T.SU_FLOOR, x, y, edge(x, y) ? [210, 200, 230] : ((x >> 3) + (y >> 3)) % 2 ? sh([190, 232, 255], 0.04) : sh([255, 214, 232], 0.04));
      // present: lilac wrapping with a cream ribbon down the middle (and across the top: a ribbon cross), a darker border
      const band = Math.abs(dx) < 1.6;
      put(T.SU_PRESENT, x, y, edge(x, y) ? [120, 70, 150] : band ? [255, 240, 200] : sh(x % 4 < 2 ? [176, 140, 232] : [166, 128, 224], 0.05));
      put(T.SU_PRESENT_TOP, x, y, edge(x, y) ? [120, 70, 150] : Math.abs(dx) < 1.6 || Math.abs(dy) < 1.6 ? [255, 240, 200] : sh([176, 140, 232], 0.05));
      // gold present: bright gold paper with a red ribbon down the middle
      put(T.SU_GOLD_PRESENT, x, y, edge(x, y) ? [160, 110, 20] : band ? [232, 56, 74] : sh([255, 214, 70], 0.06));
      // pop-up box: red with white stars on top (a lid) and blue side with a yellow stripe
      const star = (Math.abs(dx) < 0.9 && Math.abs(dy) < 3.4) || (Math.abs(dy) < 0.9 && Math.abs(dx) < 3.4);
      put(T.SU_BOX_TOP, x, y, edge(x, y) ? [150, 30, 40] : star ? [255, 244, 160] : sh([232, 60, 74], 0.05));
      put(T.SU_BOX_SIDE, x, y, edge(x, y) ? [24, 60, 130] : y === 7 || y === 8 ? [255, 214, 70] : sh([58, 120, 232], 0.05));
      put(T.SU_BOX_OPEN, x, y, edge(x, y) ? [150, 30, 40] : d < 5.6 ? sh([46, 20, 40], 0.1) : sh([232, 60, 74], 0.05));
      // cake: sponge with two cream layers and a pink icing drip at the top; its top is pink icing with sprinkles; a candle flame
      const drip = y < 3 + ((x * 7) % 3);
      put(T.SU_CAKE, x, y, drip ? sh([255, 150, 190], 0.04) : y === 7 || y === 12 ? [255, 246, 228] : sh([238, 196, 130], 0.06));
      const sprinkle = ((x * 5 + y * 3) % 11) === 0, cols = [[255, 214, 70], [58, 140, 232], [70, 200, 110], [255, 255, 255]];
      put(T.SU_CAKE_TOP, x, y, sprinkle ? cols[(x + y) % 4] : sh([255, 160, 196], 0.04));
      const fl = Math.abs(dx) / Math.max(0.1, 1 - y / 16) / 7;
      put(T.SU_FLAME, x, y, fl < 0.35 ? [255, 255, 220] : fl < 0.7 ? [255, 210, 70] : fl < 1 ? [255, 130, 40] : [255, 236, 200]);
    });
  }
  { // T40c Race Track tiles (own random numbers): dark grain, a white edge line, a 4 x 4 chequer, red and white kerb, chevron boost pads, lamps, stacked tyres
    const r9 = mulberry32(4141);
    const grain = (x, y, base = [58, 60, 68], a = 0.12) => shade(base, 1 + (r9() - 0.5) * a + (r9() < 0.06 ? -0.12 : 0));
    each((x, y) => {
      put(T.ASPHALT, x, y, grain(x, y));
      put(T.TRACK_LINE, x, y, y < 3 ? [244, 244, 240] : y === 3 ? [120, 122, 130] : grain(x, y));
      put(T.CHECKER, x, y, ((x >> 2) + (y >> 2)) % 2 ? [24, 24, 30] : [244, 244, 240]);
      put(T.KERB, x, y, (x >> 2) % 2 ? [230, 50, 50] : [244, 244, 240]);
      const chev = (yy, lit) => { const k = ((y + Math.abs(x - 7.5) * 1.1) % 6); return k < 2.2 ? (lit ? [255, 245, 90] : [255, 150, 30]) : (lit ? [110, 90, 30] : [44, 40, 50]); };
      put(T.BOOST_PAD, x, y, x === 0 || x === 15 ? [255, 190, 60] : chev(y, false));
      put(T.BOOST_PAD_LIT, x, y, x === 0 || x === 15 ? [255, 255, 160] : chev(y, true));
      const d = Math.hypot(x - 7.5, y - 7.5), lamp = d < 4.2;
      put(T.START_LIGHT, x, y, lamp ? [58, 40, 44] : [30, 30, 36]);
      put(T.START_RED, x, y, lamp ? (d < 2 ? [255, 210, 200] : [255, 50, 40]) : [30, 30, 36]);
      put(T.START_GREEN, x, y, lamp ? (d < 2 ? [210, 255, 215] : [40, 230, 80]) : [30, 30, 36]);
      const row = y >> 2, tx = (x + (row % 2) * 4) % 8; // stacked black tyres, a white ring on each
      const ring = Math.abs(Math.hypot((tx - 3.5) / 1.0, ((y % 4) - 1.5) * 1.6) - 3.2) < 0.7;
      put(T.TYRE_SIDE, x, y, y % 4 === 3 ? [10, 10, 14] : ring ? [236, 236, 232] : grain(x, y, [34, 34, 40], 0.25));
      const td = Math.hypot(x - 7.5, y - 7.5);
      put(T.TYRE_TOP, x, y, td < 2.5 ? [14, 14, 18] : td > 4.4 && td < 5.4 ? [236, 236, 232] : td > 7.4 ? [14, 14, 18] : grain(x, y, [38, 38, 44], 0.25));
      // owner 2026-10-27, Race Track v2: shiny orange plastic track with a lighter middle line, its side, a rail with a white top, a ramp with yellow chevrons
      const shine = y === 2 || y === 13 ? 1.12 : 1;
      put(T.HOT_TRACK, x, y, x === 7 || x === 8 ? (y % 6 < 3 ? [255, 214, 120] : grain(x, y, [255, 120, 20], 0.06)) : shade(grain(x, y, [255, 120, 20], 0.06), shine));
      put(T.HOT_SIDE, x, y, y < 2 ? [255, 170, 80] : grain(x, y, [220, 90, 10], 0.08));
      put(T.HOT_RAIL, x, y, y < 3 ? [250, 250, 245] : grain(x, y, [255, 110, 15], 0.08));
      put(T.KICKER, x, y, (y + Math.abs(x - 7.5)) % 6 < 2.4 ? [255, 228, 40] : grain(x, y, [255, 110, 15], 0.06));
    });
  }
  { // T40a Giant House blocks (own random numbers)
    const rg = mulberry32(4001);
    const edge = (x, y) => x === 0 || y === 0 || x === 15 || y === 15;
    const sh = (col, a) => shade(col, 1 + (rg() - 0.5) * a);
    each((x, y) => {
      const dx = x - 7.5, dy = y - 7.5, d = Math.hypot(dx, dy);
      put(T.FLOOR_TILE, x, y, x === 0 || y === 0 ? [196, 184, 156] : sh([238, 228, 202], 0.06));
      put(T.FLOOR_TILE_DARK, x, y, x === 0 || y === 0 ? [140, 74, 52] : sh([200, 114, 82], 0.08));
      const stripe = x % 4 < 2, flower = (x % 8 === 3 && y % 8 === 3) || (x % 8 === 4 && y % 8 === 2) || (x % 8 === 2 && y % 8 === 4) || (x % 8 === 3 && y % 8 === 4) || (x % 8 === 4 && y % 8 === 4);
      put(T.WALLPAPER, x, y, flower && (x + y) % 3 ? [250, 160, 190] : flower ? [255, 250, 240] : sh(stripe ? [204, 232, 196] : [186, 218, 178], 0.05));
      put(T.COUNTER_TOP, x, y, rg() < 0.1 ? [150, 146, 140] : rg() < 0.08 ? [250, 248, 244] : sh([222, 216, 206], 0.05));
      const panel = x === 2 || x === 13 || y === 2 || y === 13, knob = Math.abs(x - 11) < 1.5 && Math.abs(y - 7.5) < 1.5;
      put(T.CUPBOARD_SIDE, x, y, knob ? [236, 196, 80] : panel ? [118, 78, 42] : sh([178, 126, 76], 0.08));
      put(T.TABLE_WOOD, x, y, sh(Math.sin(y * 1.3 + Math.sin(x * 0.4) * 2) > 0.55 ? [160, 102, 54] : [194, 136, 76], 0.05));
      const chip = ((x * 5 + y * 3) % 11 === 0) || ((x * 7 + y) % 13 === 0);
      put(T.COOKIE_TOP, x, y, chip ? [96, 56, 32] : sh([218, 166, 92], 0.1));
      put(T.COOKIE_SIDE, x, y, y > 12 ? [176, 120, 60] : ((x * 3 + y) % 9 === 0 ? [255, 226, 170] : sh([226, 176, 102], 0.1)));
      put(T.CRUMB, x, y, d > 6.4 ? [150, 100, 50] : d < 3 ? [255, 240, 190] : sh([236, 190, 110], 0.1));
      put(T.FAN_GRILL, x, y, x % 4 === 0 || y % 4 === 0 ? [188, 194, 206] : [64, 70, 82]);
      const hi = Math.abs(x - y) < 2 || Math.abs(x - y - 8) < 1;
      put(T.CHROME, x, y, edge(x, y) ? [128, 136, 150] : hi ? [248, 250, 255] : sh([196, 204, 216], 0.06));
      const plate = Math.abs(dx) < 5 && Math.abs(dy) < 5;
      put(T.FAN_SWITCH, x, y, edge(x, y) ? [40, 40, 48] : plate ? (dy > 0 ? [150, 40, 40] : [214, 70, 70]) : [78, 80, 92]);
      put(T.FAN_SWITCH_ON, x, y, edge(x, y) ? [40, 40, 48] : plate ? (dy > 0 ? [60, 170, 90] : [120, 240, 140]) : [78, 80, 92]);
      const rail = (y >= 2 && y <= 3) || (y >= 12 && y <= 13), sleeper = x % 4 < 2;
      put(T.TRACK_TOP, x, y, rail ? [206, 212, 224] : sleeper ? [178, 124, 66] : sh([126, 88, 52], 0.1));
      put(T.REMOTE_BUTTON, x, y, edge(x, y) ? [30, 30, 40] : d < 4.6 ? (d < 2 ? [255, 150, 150] : [226, 40, 40]) : d < 6 ? [150, 24, 28] : [50, 52, 66]);
      const bar = Math.abs(dx) < 2.2 && Math.abs(dy) < 7 ? [64, 110, 240] : Math.abs(dy) < 2.2 && Math.abs(dx) < 7 ? [230, 52, 52] : null;
      put(T.TAP_HANDLE, x, y, bar ?? sh([196, 204, 216], 0.05));
      const stripeC = y % 5 < 2 && x % 7 !== 3;
      put(T.CAT_FUR, x, y, sh(stripeC ? [186, 92, 28] : [240, 158, 66], 0.08));
      const closed = (y === 8 && x >= 3 && x <= 12) || (y === 9 && (x === 3 || x === 12));
      put(T.CAT_EYE, x, y, closed ? [70, 40, 20] : sh(stripeC ? [186, 92, 28] : [240, 158, 66], 0.08));
      put(T.CAT_EYE_OPEN, x, y, d < 3.4 ? (Math.abs(dx) < 1 ? [20, 20, 20] : [150, 230, 90]) : d < 5 ? [240, 244, 200] : sh(stripeC ? [186, 92, 28] : [240, 158, 66], 0.08));
      const hole = Math.hypot(x - 7.5, y - 5) < 2.7 || (x >= 6 && x <= 9 && y >= 6 && y <= 12);
      put(T.KEYHOLE, x, y, hole ? [24, 20, 16] : edge(x, y) ? [150, 112, 36] : sh([214, 170, 62], 0.08));
    });
  }
  { // T40b pirate blocks (own random numbers)
    const r9 = mulberry32(4141);
    const sh9 = (col, a) => shade(col, 1 + (r9() - 0.5) * a);
    const edge9 = (x, y) => x === 0 || y === 0 || x === 15 || y === 15;
    each((x, y) => {
      // HULL: dark brown boards with a thin yellow line every 4 rows and a few nails
      put(T.HULL, x, y, y % 4 === 0 ? [214, 170, 60] : (x + (y >> 2) * 5) % 8 === 0 ? [60, 36, 20] : sh9([104, 62, 34], 0.14));
      // DECK: long light boards, dark seams, nail dots
      const nail = (y % 8 === 1 || y % 8 === 5) && (x === 2 || x === 13);
      put(T.DECK, x, y, nail ? [90, 70, 50] : y % 4 === 3 ? [128, 96, 60] : sh9([206, 166, 106], 0.1));
      // ROPE_LADDER: hull planks with rope rungs and two side ropes
      const rung = y % 4 === 1 || y % 4 === 2, rail = x === 3 || x === 4 || x === 11 || x === 12;
      put(T.ROPE_LADDER, x, y, rail ? sh9([214, 188, 130], 0.12) : rung && x > 3 && x < 12 ? sh9([196, 164, 100], 0.12) : y % 4 === 0 ? [214, 170, 60] : sh9([104, 62, 34], 0.14));
      // CANNON_PAD: an iron plate with a gold arrow
      const arrow = (x >= 7 && x <= 8 && y >= 5 && y <= 13) || (y >= 2 && y <= 5 && Math.abs(x - 7.5) <= y - 1.5);
      const rivet = (x === 2 || x === 13) && (y === 2 || y === 13);
      put(T.CANNON_PAD, x, y, edge9(x, y) ? [40, 40, 46] : arrow ? [255, 214, 70] : rivet ? [150, 150, 160] : sh9([82, 84, 94], 0.1));
      // TARGET: red-white rings on sand
      const d = Math.hypot(x - 7.5, y - 7.5);
      put(T.TARGET, x, y, d < 1.8 ? [230, 50, 50] : d < 3.6 ? [250, 246, 240] : d < 5.4 ? [230, 50, 50] : d < 7.2 ? [250, 246, 240] : sh9([222, 210, 166], 0.14));
      // ROPE_POST: a log wrapped in rope; top is the log end with a rope ring
      const coil = (y + (x >> 1)) % 3 === 0;
      put(T.ROPE_POST, x, y, y > 3 && y < 14 && coil ? sh9([222, 196, 140], 0.1) : y > 3 && y < 14 ? sh9([176, 140, 90], 0.12) : sh9([104, 82, 52], 0.2));
      const dd = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
      put(T.ROPE_POST_TOP, x, y, dd > 6.5 ? sh9([104, 82, 52], 0.1) : dd > 4.5 ? sh9([222, 196, 140], 0.1) : sh9([176, 140, 88], 0.12));
      // PALM trunk: ring bands; top: end rings
      put(T.PALM, x, y, y % 3 === 0 ? sh9([120, 92, 58], 0.1) : sh9([170, 136, 92], 0.14));
      put(T.PALM_TOP, x, y, dd > 5.5 ? sh9([130, 100, 62], 0.1) : Math.floor(dd) % 2 ? sh9([176, 140, 88], 0.1) : sh9([150, 114, 70], 0.1));
      // PALM_LEAVES: long fronds in two greens
      const frond = Math.abs(((x + y) % 8) - 4) < 1.3 || Math.abs(((x - y + 16) % 8) - 4) < 1;
      put(T.PALM_LEAVES, x, y, frond ? sh9([108, 190, 70], 0.12) : sh9([52, 140, 60], 0.18));
      // PIRATE_FLAG: black, a white feather and two crossed spoons (no skulls)
      const feather = Math.abs(y - 7.5) < 1.2 && x > 2 && x < 9 || (x === 5 && y > 3 && y < 12) || (Math.abs((x - 5) - (y - 7.5) * 0.5) < 0.9 && x > 2 && x < 9 && Math.abs(y - 7.5) < 4);
      const spoon1 = Math.abs((x - 9) - (y - 3)) < 0.8 && x >= 9 && y >= 3 && y <= 12, spoon2 = Math.abs((x - 9) + (y - 12)) < 0.8 && x >= 9 && y >= 3 && y <= 12;
      put(T.PIRATE_FLAG, x, y, feather ? [250, 246, 240] : spoon1 || spoon2 ? [210, 214, 224] : sh9([24, 24, 32], 0.1));
      // BIG_CHEST: wood, two gold bands, a lock
      const band = x === 2 || x === 3 || x === 12 || x === 13 || y === 0 || y === 1 || y === 14 || y === 15;
      const lock = x >= 7 && x <= 8 && y >= 6 && y <= 9;
      put(T.BIG_CHEST, x, y, lock ? [255, 226, 110] : band ? sh9([232, 184, 56], 0.1) : y % 4 === 3 ? [86, 50, 26] : sh9([140, 88, 44], 0.14));
      put(T.BIG_CHEST_TOP, x, y, edge9(x, y) || x === 2 || x === 13 ? sh9([232, 184, 56], 0.1) : sh9([150, 96, 48], 0.14));
      // BIG_CHEST_OPEN (top): a heap of gold coins with a star glint
      const coin = (Math.floor(x / 2) + Math.floor(y / 2)) % 2 === 0, glint = (Math.abs(x - 7.5) < 0.9 && Math.abs(y - 7.5) < 3.2) || (Math.abs(y - 7.5) < 0.9 && Math.abs(x - 7.5) < 3.2);
      put(T.BIG_CHEST_OPEN, x, y, glint ? [255, 255, 235] : edge9(x, y) ? [232, 184, 56] : coin ? sh9([255, 214, 60], 0.1) : sh9([226, 170, 30], 0.12));
      // WHEEL: spoked wheel on a post
      const dw = Math.hypot(x - 7.5, y - 6.5), ang = Math.atan2(y - 6.5, x - 7.5), spoke = Math.abs(Math.sin(ang * 4)) < 0.2;
      const sea = [150, 190, 220], rim = dw >= 4.4 && dw < 5.8, tip = dw >= 5.8 && dw < 7 && Math.abs(Math.sin(ang * 4)) < 0.2;
      put(T.WHEEL, x, y, dw < 1.6 ? [232, 184, 56] : tip ? [232, 184, 56] : rim ? sh9([150, 96, 48], 0.1) : dw < 4.4 && spoke ? sh9([176, 120, 62], 0.1) : y > 12 && x > 5 && x < 10 ? sh9([104, 62, 34], 0.1) : sea);
      // CORAL: pink and orange branches on a darker coral red
      const br = (Math.abs(x - 3) < 1.2 && y > 5) || (Math.abs(x - 8) < 1.5 && y > 2) || (Math.abs(x - 12.5) < 1.2 && y > 7) || (y === 6 && x > 2 && x < 9) || (y === 9 && x > 8 && x < 13);
      put(T.CORAL, x, y, br ? ((x + y) % 3 === 0 ? sh9([255, 170, 110], 0.12) : sh9([250, 130, 170], 0.12)) : sh9([196, 84, 112], 0.2));
      // SHELL_SAND: sand with pink and white shell flecks
      const fleck = r9() < 0.07;
      put(T.SHELL_SAND, x, y, fleck ? (r9() < 0.5 ? [250, 226, 226] : [240, 150, 160]) : sh9([226, 214, 170], 0.14));
    });
  }
  { // T43 Funfair tiles (own random numbers)
    const rf = mulberry32(4343);
    const shf = (col, a) => shade(col, 1 + (rf() - 0.5) * a);
    const edgeF = (x, y) => x === 0 || y === 0 || x === 15 || y === 15;
    g.clearRect(tileX(T.FF_LATTICE), tileY(T.FF_LATTICE), TILE, TILE); // the lattice has holes
    each((x, y) => {
      // FAIR_FLOOR: pastel pink and cream, 4 x 4 checks; the side is a cream edge with a pink line
      put(T.FF_FLOOR_A, x, y, ((x >> 2) + (y >> 2)) % 2 ? shf([255, 206, 228], 0.05) : shf([255, 244, 214], 0.05));
      put(T.FF_FLOOR_B, x, y, y < 2 ? [255, 160, 205] : shf([255, 244, 214], 0.06));
      // BUMPER_FLOOR: dark metal, a faint grid, a few sparkles
      put(T.FF_BUMPER_FLOOR, x, y, rf() < 0.05 ? [200, 220, 255] : x % 8 === 0 || y % 8 === 0 ? [30, 34, 48] : shf([52, 58, 78], 0.14));
      // BUMPER_RAIL: yellow and black diagonal stripes on top, black rubber with a yellow band on the side
      put(T.FF_RAIL_TOP, x, y, ((x + y) >> 2) % 2 ? [250, 214, 40] : [28, 28, 34]);
      put(T.FF_RAIL_SIDE, x, y, y >= 6 && y <= 9 ? [250, 214, 40] : shf([32, 32, 38], 0.18));
      // TRAMPOLINE: a blue mat with a lighter cross-stitch grid and silver springs round the edge; side = dark pad with spring coils
      const dd = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
      put(T.FF_TRAMP_TOP, x, y, dd > 6.5 ? ((x + y) % 2 ? [190, 196, 210] : [90, 96, 112]) : dd > 5.5 ? [30, 40, 90] : (x % 4 === 0 || y % 4 === 0) ? [140, 190, 255] : shf([60, 120, 235], 0.08));
      put(T.FF_TRAMP_SIDE, x, y, y < 3 ? [30, 40, 90] : (x + (y >> 1)) % 4 < 2 ? [200, 206, 220] : [86, 92, 108]);
      // CAROUSEL_DECK: painted boards, red / white / gold, with gold dots
      put(T.FF_DECK, x, y, (x === 3 || x === 12) && (y === 3 || y === 12) ? [255, 224, 90] : y % 8 < 4 ? shf([235, 70, 80], 0.08) : shf([252, 240, 224], 0.06));
      // COASTER_RAIL: red steel with two silver rails
      put(T.FF_RAIL, x, y, y === 3 || y === 12 ? [220, 224, 232] : y === 2 || y === 4 || y === 11 || y === 13 ? [110, 116, 130] : shf([220, 50, 60], 0.1));
      // MARQUEE: a dark panel of unlit bulbs
      const bulb = Math.hypot((x % 8) - 3.5, (y % 8) - 3.5) < 2.2;
      put(T.FF_MARQUEE, x, y, bulb ? ((x % 8) - 3.5 < 0 && (y % 8) - 3.5 < 0 ? [250, 236, 190] : [214, 190, 120]) : shf([70, 34, 50], 0.1));
      // CANDY_STRIPE: red and white vertical stripes
      put(T.FF_STRIPE, x, y, (x >> 2) % 2 ? shf([252, 246, 240], 0.04) : shf([230, 50, 70], 0.06));
      // STAR_STAGE: gold and pink, a gold star in a pink square
      const star = Math.abs(x - 7.5) + Math.abs(y - 7.5) < 4.5 || (Math.abs(x - 7.5) < 1 && Math.abs(y - 7.5) < 7) || (Math.abs(y - 7.5) < 1 && Math.abs(x - 7.5) < 7);
      put(T.FF_STAGE, x, y, edgeF(x, y) ? [255, 226, 110] : star ? [255, 214, 70] : shf([255, 140, 200], 0.08));
    });
    // the lattice: two white diagonals in every 8 x 8 cell and a white frame, the rest is clear
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const dx = x % 8, dy = y % 8;
      if (dx === dy || dx + dy === 7 || dx === 0 || dy === 0) put(T.FF_LATTICE, x, y, shf([250, 250, 252], 0.04));
    }
  }
  { // T41 Atlantis blocks (own random numbers, so no older tile changes)
    const r10 = mulberry32(4141 + 41);
    const sh10 = (col, a) => shade(col, 1 + (r10() - 0.5) * a);
    each((x, y) => {
      // AT_BRICK: warm sandstone bricks with dark seams and a little green moss
      const row = Math.floor(y / 4), seam = y % 4 === 0 || (x + (row % 2) * 4) % 8 === 0;
      put(T.AT_BRICK, x, y, seam ? [96, 84, 66] : (x * 3 + y * 7) % 23 === 0 ? [90, 150, 110] : sh10([214, 190, 140], 0.16));
      // AT_MOSAIC: little teal, cream and gold tiles in a pattern with dark grout
      const tx = x % 4, ty = y % 4, cell = (Math.floor(x / 4) + Math.floor(y / 4)) % 3;
      put(T.AT_MOSAIC, x, y, tx === 0 || ty === 0 ? [60, 74, 84] : cell === 0 ? sh10([60, 170, 176], 0.12) : cell === 1 ? sh10([240, 226, 190], 0.1) : sh10([232, 184, 70], 0.1));
      // AT_COLUMN: pale stone with vertical fluting, a darker band top and bottom; top: a ring
      put(T.AT_COLUMN, x, y, y < 2 || y > 13 ? sh10([150, 138, 112], 0.1) : x % 4 === 0 ? sh10([176, 164, 136], 0.1) : sh10([226, 216, 190], 0.1));
      const dd = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
      put(T.AT_COLUMN_TOP, x, y, dd > 6.5 ? sh10([150, 138, 112], 0.1) : Math.floor(dd) % 2 ? sh10([226, 216, 190], 0.1) : sh10([200, 188, 160], 0.1));
      // AT_JAR: terracotta with two painted teal bands and a wavy line; top: the dark mouth of the jar
      const wave = Math.abs(y - (8 + Math.sin(x * 0.9) * 1.5)) < 0.8;
      put(T.AT_JAR, x, y, y === 3 || y === 4 || y === 12 ? sh10([60, 170, 176], 0.08) : wave ? [250, 226, 150] : sh10([196, 104, 64], 0.16));
      const dj = Math.hypot(x - 7.5, y - 7.5);
      put(T.AT_JAR_TOP, x, y, dj < 3.6 ? [40, 30, 36] : dj < 5.2 ? sh10([150, 70, 44], 0.1) : sh10([196, 104, 64], 0.14));
      // AT_LANTERN_OFF / ON: a glass lantern in a brass frame; dark = grey-blue glass, lit = warm gold light
      const frame = x < 2 || x > 13 || y < 2 || y > 13 || x === 7 || x === 8 || y === 7 || y === 8;
      put(T.AT_LANTERN_OFF, x, y, frame ? sh10([150, 120, 60], 0.12) : sh10([58, 86, 104], 0.12));
      const glowD = Math.hypot(x - 7.5, y - 7.5);
      put(T.AT_LANTERN_ON, x, y, frame ? sh10([232, 184, 70], 0.1) : glowD < 3 ? [255, 252, 220] : glowD < 6 ? [255, 228, 130] : [255, 190, 90]);
      // AT_DOME: pale blue glass with a white shine line and thin frame bars
      put(T.AT_DOME, x, y, x === 0 || y === 0 ? [236, 250, 255] : (x + y) % 11 === 0 ? [255, 255, 255] : sh10([150, 214, 230], 0.08));
      // AT_RIM_CORAL: glowing pink-teal coral branches
      const br2 = (Math.abs(x - 3) < 1.2 && y > 4) || (Math.abs(x - 8) < 1.5 && y > 1) || (Math.abs(x - 12.5) < 1.2 && y > 6) || (y === 5 && x > 2 && x < 9) || (y === 9 && x > 8 && x < 13);
      put(T.AT_RIM_CORAL, x, y, br2 ? ((x + y) % 3 === 0 ? sh10([140, 255, 230], 0.1) : sh10([255, 150, 210], 0.1)) : sh10([40, 130, 140], 0.2));
      // AT_LAMP_OFF / ON: a small brass post lamp; lit has a bright core
      const core = Math.hypot(x - 7.5, y - 7.5);
      put(T.AT_LAMP_OFF, x, y, core < 4 ? sh10([70, 96, 112], 0.1) : sh10([140, 112, 60], 0.14));
      put(T.AT_LAMP_ON, x, y, core < 2.5 ? [255, 255, 235] : core < 4.5 ? [255, 232, 140] : sh10([232, 176, 70], 0.1));
    });
  }
  { // T49 the Castle's hedge (own random numbers): dense clipped leaves, tiny lighter dots, no holes; the top a little lighter
    const r49 = mulberry32(4949);
    each((x, y) => {
      const v = r49(), leaf = (x * 5 + y * 3) % 7 === 0;
      put(T.KN_HEDGE, x, y, leaf ? shade([96, 160, 70], 1 + (v - 0.5) * 0.1) : shade([46, 112, 44], 1 + (v - 0.5) * 0.22));
      put(T.KN_HEDGE_TOP, x, y, leaf ? shade([120, 180, 84], 1 + (v - 0.5) * 0.1) : shade([62, 132, 54], 1 + (r49() - 0.5) * 0.2));
    });
  }
  /* ==== Gravity ==== */
  { // Cube Planets (own random numbers): Planet Rock = lilac-grey rock with two small round craters; Star Grass = blue-green grass with
    // a few tiny yellow stars (the same on every side)
    const rc = mulberry32(1830);
    each((x, y) => {
      const c1 = Math.hypot(x - 4.5, y - 5), c2 = Math.hypot(x - 11, y - 11.5);
      const crater = c1 < 2.2 || c2 < 1.7, rim = (c1 >= 2.2 && c1 < 3) || (c2 >= 1.7 && c2 < 2.4);
      put(T.CP_ROCK, x, y, crater ? shade([118, 108, 140], 1 + (rc() - 0.5) * 0.08) : rim ? shade([196, 188, 214], 1 + (rc() - 0.5) * 0.06) : shade([160, 152, 180], 1 + (rc() - 0.5) * 0.16));
      const star = (x === 3 && y === 4) || (x === 11 && y === 2) || (x === 8 && y === 10) || (x === 13 && y === 13) || (x === 2 && y === 13);
      const glint = [[3, 4], [11, 2], [8, 10], [13, 13], [2, 13]].some(([sx, sy]) => Math.abs(sx - x) + Math.abs(sy - y) === 1);
      put(T.CP_STAR_GRASS, x, y, star ? [255, 236, 120] : glint ? [170, 220, 150] : shade([70, 160, 120], 1 + (rc() - 0.5) * 0.3));
    });
  }
  /* ==== Bubble ==== */
  { // the Bubble Well (own random numbers): white foam with soft round bubbles (the side has a foamy drip edge); the fizzy wall is
    // soda pink and mint in wavy bands with rising fizz dots and a glitter speck here and there
    const rb = mulberry32(5150);
    const BUBS = [[3, 4, 2.6], [10, 3, 2.1], [7, 10, 3.0], [13, 12, 1.8], [2, 13, 1.6]];
    each((x, y) => {
      let b = null;
      for (const [cx, cy, r] of BUBS) { const d = Math.hypot(x - cx, y - cy); if (d < r) b = d > r - 0.9 ? [214, 226, 240] : x < cx && y < cy ? [255, 255, 255] : [246, 250, 255]; }
      put(T.BU_FOAM, x, y, b ?? shade([238, 244, 252], 1 + (rb() - 0.5) * 0.05));
      const drip = y < 5 + Math.round(1.5 * Math.sin(x * 1.1) + (x % 5 === 2 ? 2 : 0));
      put(T.BU_FOAM_SIDE, x, y, drip ? (b ?? [244, 248, 255]) : shade([178, 222, 246], 1 + (rb() - 0.5) * 0.08));
      const band = Math.floor((y + 2 * Math.sin(x * 0.7)) / 4) % 3;
      const fizz = (x * 7 + y * 3) % 13 === 0, glit = (x * 5 + y * 11) % 29 === 0;
      const base = band === 0 ? [255, 176, 210] : band === 1 ? [255, 206, 226] : [176, 236, 214];
      put(T.BU_FIZZ, x, y, glit ? [255, 255, 255] : fizz ? [255, 246, 252] : shade(base, 1 + (rb() - 0.5) * 0.08));
      put(T.BU_FIZZ_TOP, x, y, glit ? [255, 255, 255] : (x + y) % 5 === 0 ? [255, 236, 246] : shade([255, 196, 222], 1 + (rb() - 0.5) * 0.06));
    });
  }
  /* ==== end of Bubble ==== */
  /* ==== Mirror ==== */
  { // wave 18: the mirror pane (own random numbers): pale silver glass, a bright white diagonal sheen, a thin darker frame line
    const rm = mulberry32(1818);
    each((x, y) => {
      const d = (x + y) % 16, frame = x === 0 || y === 0 || x === 15 || y === 15;
      put(T.MI_PANE, x, y, frame ? [170, 170, 204] : d < 2 ? [255, 255, 255] : d < 5 ? [236, 238, 252] : shade([210, 214, 236], 1 + (rm() - 0.5) * 0.04));
    });
  }
  /* ==== end of Mirror ==== */
  { // T45 Sketchbook tiles (own random numbers): the colour versions; the pencil versions are drawn by sketchatlas.js
    const r5 = mulberry32(4545), CREAM = [244, 240, 228];
    each((x, y) => {
      put(T.DO_PAPER, x, y, y === 5 || y === 11 ? [176, 200, 232] : shade(CREAM, 1 + (r5() - 0.5) * 0.03)); // a notebook page: faint blue ruled lines
      const hi = (x + y) % 9 === 0 && x > 2 && x < 13; // the drawn line: dark graphite with one bright stroke
      put(T.DO_INK, x, y, hi ? [150, 150, 170] : shade([56, 54, 66], 1 + (r5() - 0.5) * 0.2));
      const d = Math.hypot(x - 7.5, y - 7.5), u = x - y, v = x + y - 15; // owner 2026-10-30: a pencil in a circle (it was a star): along the diagonal u
      const cone = Math.abs(v) <= (u + 8) * 0.55, lead = cone && u >= -8 && u < -5.5, cWood = cone && u >= -5.5 && u < -2, stick = Math.abs(v) <= 2.8 && u >= -2 && u <= 8, rubber = stick && u > 6;
      put(T.DO_PAD_TOP, x, y, d > 6.4 ? [90, 84, 100] : lead ? [60, 58, 70] : cWood ? [230, 190, 140] : rubber ? [255, 140, 170] : stick ? (Math.abs(v) > 1.6 ? [214, 160, 20] : [255, 214, 60]) : shade(CREAM, 1 + (r5() - 0.5) * 0.03));
      const body = y >= 5 && y <= 10 && x >= 2, tip = x < 5 && Math.abs(y - 7.5) < x - 0.5; // a pencil lying down: yellow body, wood cone, dark lead
      put(T.DO_PAD_SIDE, x, y, y === 4 || y === 11 ? [90, 84, 100] : body && x >= 5 ? (y === 5 || y === 10 ? [214, 160, 20] : [255, 214, 60]) : tip ? (x < 2 ? [60, 58, 70] : [230, 190, 140]) : shade(CREAM, 1 + (r5() - 0.5) * 0.03));
      put(T.DO_BINDING, x, y, (y % 5 >= 1 && y % 5 <= 2 && x > 1 && x < 14) ? [196, 200, 214] : shade([150, 118, 84], 1 + (r5() - 0.5) * 0.1));
    });
  }
  { // T42 portal blocks (own random numbers): lilac plaster with a faint swirl, teal-and-cream checks, a white pad with a grey ring, orange rim, violet shingles, rail, shut door
    const r15 = mulberry32(4242);
    const sh15 = (col, a) => shade(col, 1 + (r15() - 0.5) * a);
    const edge15 = (x, y) => x === 0 || y === 0 || x === 15 || y === 15;
    each((x, y) => {
      const sw = Math.sin(Math.atan2(y - 7.5, x - 7.5) * 2 + Math.hypot(x - 7.5, y - 7.5) * 0.9);
      put(T.PO_WALL, x, y, sw > 0.82 ? sh15([196, 172, 244], 0.06) : sh15([214, 196, 250], 0.08));
      put(T.PO_WALL_TOP, x, y, edge15(x, y) ? [170, 146, 220] : sh15([226, 212, 255], 0.06));
      put(T.PO_FLOOR, x, y, (x >> 2) + (y >> 2) & 1 ? sh15([110, 214, 206], 0.08) : sh15([250, 238, 214], 0.06));
      const d = Math.hypot(x - 7.5, y - 7.5);
      put(T.PO_PANEL, x, y, edge15(x, y) ? [200, 200, 212] : d > 5 && d < 6.4 ? [170, 170, 190] : d < 1.5 ? [200, 220, 240] : sh15([252, 252, 255], 0.03));
      const rim = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
      put(T.PO_RIM, x, y, rim > 5.5 ? [255, 190, 90] : rim > 3.5 ? [255, 150, 40] : [255, 220, 150]);
      const shingle = (y + (x >> 3) * 2) % 4;
      put(T.PO_ROOF, x, y, shingle === 0 ? sh15([92, 64, 170], 0.05) : sh15([130, 98, 220], 0.1));
      put(T.PO_ROOF_SIDE, x, y, y % 4 === 0 ? [96, 68, 176] : sh15([126, 94, 214], 0.1));
      put(T.PO_RAIL, x, y, y < 3 || y > 12 ? [255, 150, 40] : (x + y) % 4 === 0 ? [255, 235, 190] : [255, 190, 90]);
      const knob = Math.hypot(x - 11, y - 8) < 1.4;
      put(T.PO_SHUT, x, y, knob ? [255, 214, 90] : edge15(x, y) || x === 7 || x === 8 ? [92, 64, 170] : sh15([150, 118, 232], 0.08));
      put(T.PO_PEACH, x, y, edge15(x, y) ? [236, 150, 90] : d > 5 && d < 6.4 ? [240, 130, 50] : d < 1.5 ? [255, 236, 210] : sh15([255, 204, 160], 0.04)); // peach, an orange ring
    });
  }
  { // T35 dream blocks (own random numbers). Bounce Block: a trampoline top (rings of pink and cyan round a white middle), striped sides.
    const r4 = mulberry32(3535);
    each((x, y) => {
      const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); // a trampoline: rings of pink and cyan round a white middle
      put(T.BOUNCE_TOP, x, y, d > 6.6 ? [120, 70, 200] : d < 1.6 ? [255, 255, 255] : d < 3.6 ? [255, 150, 220] : d < 5.6 ? [130, 230, 255] : [255, 150, 220]);
      put(T.BOUNCE_SIDE, x, y, y % 4 < 2 ? [255, 150, 220] : [130, 230, 255]);
      const speck = r4() < 0.07;
      put(T.DREAM_GRASS_TOP, x, y, speck ? [255, 170, 225] : shade([190, 160, 245], 1 + (r4() - 0.5) * 0.16));
      const band = y < 4 || (y < 6 && r4() < 0.5);
      put(T.DREAM_GRASS_SIDE, x, y, band ? shade([190, 160, 245], 1 + (r4() - 0.5) * 0.14) : shade([240, 238, 252], 1 + (r4() - 0.5) * 0.05));
    });
  }

  // T19 gym blocks. Lasers: three thin bright beams with dark gaps.
  const laser = (tile, base, dark, beam) => each((x, y) => put(tile, x, y, [1, 2, 3].some(k => Math.abs(y - (k * 4 - 2)) < 1)
    ? beam : (x + y) % 5 === 0 ? shade(base, 0.8) : y % 4 === 0 || y % 4 === 3 ? dark : base));
  laser(T.LASER_RED, [255, 60, 60], [120, 16, 24], [255, 235, 230]);
  laser(T.LASER_BLUE, [60, 110, 255], [18, 30, 120], [225, 238, 255]);
  laser(T.LASER_FRIEND, [190, 90, 255], [70, 24, 120], [245, 230, 255]);
  // Switches and the friend pad: a dark plate with a big round button (or a white ring).
  const plate = (tile, plateCol, fn) => each((x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5), edgeLine = x === 0 || y === 0 || x === 15 || y === 15;
    put(tile, x, y, edgeLine ? [30, 30, 38] : fn(d) || shade(plateCol, 1 + (rand() - 0.5) * 0.1));
  });
  plate(T.SWITCH_RED_TOP, [48, 48, 58], d => (d < 3 ? [255, 70, 70] : d < 5.2 ? [150, 24, 30] : null));
  plate(T.SWITCH_BLUE_TOP, [48, 48, 58], d => (d < 3 ? [70, 120, 255] : d < 5.2 ? [24, 40, 150] : null));
  plate(T.FRIEND_PAD_TOP, [110, 60, 170], d => (d > 3.2 && d < 5 ? [255, 255, 255] : null));
  // Reset button: a green face with a white round arrow.
  each((x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5), edgeLine = x === 0 || y === 0 || x === 15 || y === 15;
    const ring = d > 3 && d < 5 && !(x > 7 && y < 7); // a ring with a gap at the upper right
    const head = (x === 9 || x === 10) && y >= 3 && y <= 5 || (x >= 8 && x <= 11 && y === 5 && d < 6);
    put(T.RESET_BUTTON, x, y, edgeLine ? [20, 80, 40] : ring || head ? [255, 255, 255] : shade([50, 180, 90], 1 + (rand() - 0.5) * 0.08));
  });
  // Clock door: brass planks with a small clock dial.
  each((x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5);
    const hand = (x === 8 && y >= 4 && y <= 8) || (y === 8 && x >= 8 && x <= 10);
    const col = d < 1.8 && !hand ? [60, 40, 20] : hand ? [50, 30, 14] : d < 4.2 ? [250, 240, 205] : d < 5.2 ? [110, 72, 30] : shade([214, 170, 80], (y % 4 === 3 ? 0.78 : 1) * (1 + (rand() - 0.5) * 0.08));
    put(T.CLOCK_DOOR, x, y, col);
  });

  // T20 treasure blocks: big cut gems set in dark rock, each in its own shape so they never look like ore or crystal.
  // Sunstone: a warm round sun with rays; Ruby: a red diamond; Sapphire: a blue octagon. Facets: light upper left.
  const ROCK = [58, 52, 60];
  const gem = (tile, inside, col, rim) => each((x, y) => {
    const dx = x - 7.5, dy = y - 7.5, k = inside(dx, dy);
    if (k < 0) { put(tile, x, y, shade(ROCK, 1 + (rand() - 0.5) * 0.3)); return; }
    const facet = dx + dy < -3 ? 1.35 : dx + dy > 3 ? 0.72 : Math.abs(dx - dy) < 1 ? 1.15 : 1;
    const shine = (x === 5 && y >= 4 && y <= 5) || (y === 4 && x === 6);
    put(tile, x, y, shine ? [255, 255, 245] : k < 1 ? rim : shade(col, facet));
  });
  gem(T.SUNSTONE, (dx, dy) => {
    const d = Math.hypot(dx, dy), ray = Math.abs(dx) < 0.6 || Math.abs(dy) < 0.6 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.7;
    return d < 4.6 ? 4.6 - d : ray && d < 7.4 ? 0.5 : -1;
  }, [255, 196, 60], [255, 140, 20]);
  gem(T.RUBY, (dx, dy) => 6.6 - Math.abs(dx) - Math.abs(dy) * 0.9 - 0.4, [215, 30, 60], [120, 10, 30]);
  gem(T.SAPPHIRE, (dx, dy) => {
    const a = Math.max(Math.abs(dx), Math.abs(dy)), b = (Math.abs(dx) + Math.abs(dy)) * 0.72;
    return 6 - Math.max(a, b);
  }, [50, 110, 235], [20, 40, 140]);

  // T22 home blocks. Doormat: coir brown with a dark border and a small heart; Bed: pillow + quilt; Fireplace: stone
  // bricks around a dark opening with logs and flames (4 flame frames, see flickerFire).
  const COIR = [170, 120, 70];
  each((x, y) => {
    const border = x < 2 || y < 2 || x > 13 || y > 13;
    const heart = [[6, 6], [9, 6], [5, 7], [6, 7], [7, 7], [8, 7], [9, 7], [10, 7], [5, 8], [6, 8], [7, 8], [8, 8], [9, 8], [10, 8],
      [6, 9], [7, 9], [8, 9], [9, 9], [7, 10], [8, 10]].some(([hx, hy]) => hx === x && hy === y);
    put(T.DOORMAT_TOP, x, y, heart ? [92, 40, 40] : border ? shade([110, 72, 40], 1 + (rand() - 0.5) * 0.2) : shade(COIR, 1 + (rand() - 0.5) * 0.3));
    put(T.DOORMAT_SIDE, x, y, shade(y % 3 === 1 ? [140, 96, 54] : COIR, 1 + (rand() - 0.5) * 0.2));
  });
  each((x, y) => {
    const pillow = y <= 4, seam = pillow && (y === 4 || x === 0 || x === 15 || y === 0);
    const diamond = !pillow && (Math.abs((x % 6) - 3) + Math.abs(((y - 5) % 6) - 3)) === 2;
    put(T.BED_TOP, x, y, pillow ? (seam ? [200, 200, 205] : shade([245, 245, 240], 1 + (rand() - 0.5) * 0.04))
      : diamond ? [226, 100, 108] : shade([200, 60, 70], 1 + (rand() - 0.5) * 0.08));
    const frame = y >= 11;
    put(T.BED_SIDE, x, y, frame ? shade([160, 120, 70], (y === 11 ? 0.7 : 1) * (1 + (rand() - 0.5) * 0.1))
      : y === 4 || y === 5 ? [240, 240, 235] : shade([200, 60, 70], 1 + (rand() - 0.5) * 0.08));
  });
  const brick = (tile, x, y) => {
    const mortar = y % 8 === 7 || (x + (Math.floor(y / 8) % 2) * 8) % 16 === 15;
    put(tile, x, y, mortar ? [90, 90, 90] : shade([140, 140, 140], 1 + (rand() - 0.5) * 0.12));
  };
  each((x, y) => {
    const hole = x >= 6 && x <= 9 && y >= 6 && y <= 9;
    if (hole) put(T.FIREPLACE_TOP, x, y, [30, 28, 28]); else brick(T.FIREPLACE_TOP, x, y);
  });
  const drawFire = k => {
    const r = mulberry32(700 + k * 31);
    each((x, y) => {
      const inside = x >= 3 && x <= 12 && y >= 5 && (y >= 8 || (x >= 5 && x <= 10 && y >= 6) || (x >= 4 && x <= 11 && y >= 7));
      if (!inside) { brick(T.FIREPLACE, x, y); return; }
      if (y >= 14) { put(T.FIREPLACE, x, y, shade([100, 62, 32], y === 14 ? 1 : 0.8)); return; }
      const h = 5 + Math.sin(x * 1.3 + k * 1.7) * 1.6 + r() * 1.6 - Math.abs(x - 7.5) * 0.45; // flame height from the logs up
      const up = 13 - y; // 0 at the log line
      const flame = up < h * (k === 3 ? 0.85 : 1);
      put(T.FIREPLACE, x, y, flame ? (up < h * 0.35 ? [255, 235, 120] : up < h * 0.7 ? [255, 170, 40] : [235, 90, 30]) : [34, 28, 26]);
    });
  };
  const fireFrames = [];
  for (let k = 0; k < 4; k++) {
    drawFire(k);
    fireFrames.push(g.getImageData(tileX(T.FIREPLACE), tileY(T.FIREPLACE), TILE, TILE));
  }
  g.putImageData(fireFrames[0], tileX(T.FIREPLACE), tileY(T.FIREPLACE));
  c.fireFrames = fireFrames;

  return c;
}

// T22: draws flame frame k % 4 of the Fireplace into the atlas canvas and returns { frame, x, y } (its ImageData and the
// tile's place for renderer.copyTextureToTexture: y counted from the bottom, tileGlY), so the caller can upload just that
// tile (re-uploading the whole atlas is slow on tablets).
export function flickerFire(atlas, k) {
  const f = atlas.fireFrames;
  if (!f) return null;
  const frame = f[((k % 4) + 4) % 4], x = tileX(T.FIREPLACE);
  atlas.getContext('2d').putImageData(frame, x, tileY(T.FIREPLACE));
  return { frame, x, y: tileGlY(T.FIREPLACE) };
}

// T38a: the Portal Door's spiral: draws frame k % 4 into the atlas canvas like flickerFire (upload only that tile).
export function swirlPortal(atlas, k) {
  const f = atlas.portalFrames;
  if (!f) return null;
  const frame = f[((k % 4) + 4) % 4], x = tileX(T.PORTAL);
  atlas.getContext('2d').putImageData(frame, x, tileY(T.PORTAL));
  return { frame, x, y: tileGlY(T.PORTAL) };
}

// Small isometric-ish icon for a block, used by the hotbar.
export function drawBlockIcon(atlas, id, size = 48) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const def = BLOCKS[id];
  const pad = size * 0.12;
  g.drawImage(atlas, tileX(def.side), tileY(def.side), TILE, TILE, pad, pad, size - pad * 2, size - pad * 2);
  return c;
}
