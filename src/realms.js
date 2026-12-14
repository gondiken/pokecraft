// T31 realms: small separate worlds (own seed-made terrain) you travel to and back from; only one place is loaded at a
// time. The registry is data; the first realm is a bare-bones Dream (T35 adds creatures, a gym and polish). You reach it
// by sleeping at night in the Bed of your own finished cozy home, and wake up beside that Bed: at the Wake Stone, in
// the morning, or after losing a battle. The main world never changes (realms only ever build their own World).
import { B, WOOL } from './blocks.js';
import { GYMS } from './gyms.js';
import { dreamLand } from './dreamland.js';
import { buildDreamHouse } from './dreamhouse.js';
import { swirlLand, swirlAim, frameReturn } from './swirlland.js'; // T38a
import { PICTURE_WORLDS } from './pictureworlds.js'; // T40
import { wave15Open, worldOpen } from './comingsoon.js'; // wave 15 ships closed: the Swirl stays version 4 and the Pirate Seas version 1 until it opens
import { pictureStub, pictureAim } from './picturelands.js'; // T40
import { pirateLand, pirateAim } from './pirateland.js'; // T40b
import { PLAYLAND, playLand, playlandSpawns, PLAYLAND_ZONE_NAMES } from './playland.js'; // T40
import { houseLand, houseAim } from './giantland.js'; // T40a
import { TINY_SPAWNS, SURPRISE_SPAWNS, DOODLE_SPAWNS, PORTAL_SPAWNS } from './species.js'; // T40a, T44, T45, T42
import { partyLand, partyAim } from './partyland.js'; // T48 (the Room of Doors' place)
import { doodleLand, doodleAim, SIZE as DOODLE_SIZE, MIDDLE as DOODLE_MIDDLE } from './doodleland.js'; // T45
import { castleLand, castleAim, SIZE as CASTLE_SIZE } from './castleland.js'; // T49
import { CASTLE_SPAWNS, MEADOW_SPAWNS, MIRROR_SPAWNS } from './species.js'; // T49; wave 18
import { cubeLand, cubeAim, SIZE as CUBE_SIZE, DOOR as CUBE_DOOR } from './cubeland.js'; // Cube Planets
import { GRAVITY_SPAWNS } from './species.js'; // Cube Planets
import { bubbleLand, bubbleAim, SIZE as BUBBLE_SIZE } from './bubbleland.js'; // the Bubble Well
import { mirrorLand, mirrorAim, SIZE as MIRROR_SIZE, ARRIVAL as MIRROR_ARRIVAL } from './mirrorland.js'; // wave 18, the Mirror Palace
import { BUBBLE_SPAWNS } from './species.js'; // the Bubble Well
import { wizardLand, wizardAim } from './wizardland.js'; // wave 19, the Wizard's Tower
import { wobbleLand, wobbleAim, PAGE as WOBBLE_PAGE, CAMP as WOBBLE_CAMP, FREED_SPAWNS, freedSpawns, inOldPlaces } from './wobbleland.js';
import { closedAt } from './pagelands.js'; // owner 2026-12-07: the square page's closed lands // chapter 3, Wobbleland
import { BOOK, PRACTICED } from './practicebook.js'; // overnight 2026-12-05: the Practice Book (a first-timer arrives there)

export const MAIN = 'main';
export const REALMS = {
  dream: {
    id: 'dream', name: 'Dream realm', version: 2, // T35: v1 = T31's 64 x 64 island (its saved edits are dropped once)
    size: [256, 256],                   // fallback [192, 192] (plans/T35.md 2.3)
    seedSalt: 0xd2ea,                   // realm seed = realmSeed(mainSeed, salt)
    terrain: 'dreamLand',               // key into TERRAINS
    biome: 'dream',                     // world.biome() everywhere in the realm
    gravity: 0.5,                       // moon jumps everywhere here (World.gravity -> Player)
    timeSpeed: 0.5,                     // the clock runs at half speed here, so a dream night lasts twice as long (updateSky)
    levelBonus: 6,                      // wild Dream creatures are a bit tougher (creatures.wildLevel)
    spawns: { dream: [['flipsy', 1.2], ['scribbit', 1.2], ['bobbloon', 1.2], ['drizzup', 0.8], ['topsyturvy', 0.12], ['scrawlbert', 0.12], ['bobblimp', 0.1]] }, // T35
    walk: [B.DREAM_GRASS, WOOL.dream, WOOL.paper, WOOL.pixie, WOOL.mind], // blocks wild creatures walk on here (NOT the cloud sea)
    gyms: ['dream'],                    // GYMS ids built in this realm (REALM_BUILDERS)
    look: { sky: 0x6a4fb0, fog: [30, 90], time: null /* null = the main clock */, weather: false, light: 0.8 /* lowest brightness: the Dream is only visited at night */ },
    arrive: [128, 128],
    enterText: 'You fall asleep... and dream!',
    // T38a: per-realm words and rules, so no code has to name a realm
    arriveYaw: -Math.PI / 2,            // facing the Wake Stone
    morning: true,                      // the morning wakes you up
    clock: '☾ Dream', moon: true,       // the HUD clock text; the moon shows how long the night lasts
    travelText: 'Dreaming...',
    backText: 'You woke up in your bed. What a dream!',
    noHomeText: 'No homes in dreams! Build your home in your own world.',
    away: n => `${n} fell asleep and is in the Dream realm.`,
    hostAway: n => `${n} is asleep in the Dream realm. Look around until they wake up!`,
    // T38b: following a friend (the host's trip is the key: no Bed, night or title needed)
    returned: n => `${n} woke up!`,
    askFollow: n => `${n} is dreaming. Dream together?`, followText: 'Follow',
    joined: n => `You followed ${n} into the dream!`,
    too: n => `${n} woke up, so you wake up too!`,
    guide: n => `in ${n}'s dream`,
    entrance: 'bed', guestNote: () => 'You can dream in your own world. Sleep tight!', // how you get in on your own, and what a guest who cannot follow is told
  },
  // T38a: the Swirl, a purple sky with floating decks, lift streams, stairs, eleven covered picture frames and the sealed
  // Wizard's tower behind an empty row of star-bridge spots. You get there through the Portal Door (Champions only).
  swirl: {
    id: 'swirl', name: 'Swirl', version: !worldOpen('portal') ? 4 : 6, sameCells: !worldOpen('portal') ? undefined : [4, 5], /* wave 18: version 6 has the Mirror Palace's frame (S5), deck and lift (every old cell is where it was) */ house: worldOpen('portal'), /* owner 2026-10-30: the Portal House opens on its own (OPEN_NOW), not only with all of wave 15 */ size: [160, 160], seedSalt: 0x5317, // 4 (2026-10-26): 11 frames, 12 bridge stones (the Wizard gives no star); 5 (T42): the Portal House in the north-east sky (every old cell is where it was, so version 4 edits and positions are kept: sameCells)
    terrain: 'swirlLand', biome: 'swirl',
    locked: true, lockText: 'The Swirl stays just as it is. No breaking or building here!', // owner 2026-11-28: chapter 2's worlds are never changed
    showStars: true, doorName: 'Portal Door', doorVerb: 'go home', doorAction: 'Go home!', // T40: the HUD stars row and the words of the door home
    gravity: 1,                         // normal jumps: every way is walkable (stairs, decks, lifts)
    wild: { max: 4, every: 2 }, // owner 2026-10-27: fewer at once (creatures.js)
    spawns: { swirl: [], portal: PORTAL_SPAWNS, cave: [] }, // T42: wild Portal creatures only in the Portal House's calm rooms (world.realmBiome says 'portal' there)
    zoneNames: { portal: 'Portal House' }, levelBonus: 33, levelCap: 45, lose: 'stay', // T42: like a Picture World: a lost battle rests you at the nearest rest spot
    walk: [B.PO_FLOOR], gyms: [],
    look: { sky: 0xd8c8ff, fog: [44, 125], time: null, weather: false, light: 0.85, still: true, stars: false, zones: true }, // T38d: the zones' sky, fog and light come from swirlsky.js
    arrive: [43, 80], arriveYaw: -Math.PI / 2, // 4 in front of the door back, facing east
    morning: false,                     // the morning never wakes you here
    clock: '✦ Swirl', travelText: 'Swirling...', travelIcon: '🌀', enterText: 'Whoosh! Welcome to the Swirl!',
    backText: 'You stepped back through the Portal Door.',
    noHomeText: 'No homes in the Swirl! Build your home in your own world.',
    away: n => `${n} stepped through the Portal Door.`,
    hostAway: n => `${n} is in the Swirl. Look around until they come back!`,
    returned: n => `${n} is back!`,
    askFollow: n => `${n} went into the Swirl. Go too?`, followText: 'Go too',
    joined: n => `Your friend ${n} is a Champion, so the door opens for you too!`,
    too: n => `${n} went back through the Portal Door, so you go too!`,
    guide: n => `in the Swirl with ${n}`,
    entrance: 'portal', guestNote: n => `You can go to the Swirl in your own world, or follow ${n} when they go.`,
  },
};
REALMS.dream.spawns.cave = REALMS.dream.spawns.dream; // digging into the island: the same dreamers

// T40: a Picture World realm: a child of the Swirl, entered through a picture frame (entrance 'frame'), never by morning.
// Every field may be overridden; words use the def's own name, so no code has to name a Picture World.
export function pictureRealm(d) {
  const biome = d.biome ?? d.id, name = d.name;
  return {
    version: 1, biome, gravity: 1, timeSpeed: 1,
    levelBonus: 33, levelCap: 45,          // wild creatures about 45-55 for a Champion (creatures.wildLevel)
    wild: { max: 5, every: 2 },            // owner 2026-10-27: at most 5 wild creatures at once, a spawn try every 2 s (the main world: 16, 0.6 s)
    spawns: { [biome]: [], cave: [] },     // never fall back to the main world's SPAWNS (creatures.table)
    walk: [], gyms: [],
    look: { sky: 0xbfe6ff, fog: [40, 150], time: null, weather: false, light: 0.95, still: true, stars: false },
    arriveYaw: 0, morning: false, lose: 'stay', showStars: true,
    parent: 'swirl', entrance: 'frame',
    locked: true, lockText: `The ${name} stays just as it is. No breaking or building here!`, // owner 2026-11-28: chapter 2's worlds are never changed (world.js editAllowed; old edits there are dropped)
    clock: `🖼️ ${name}`, travelText: 'Into the picture...', travelIcon: '🖼️',
    enterText: `Whoosh! You stepped into the ${name}!`,
    arriveHint: 'Find the Boss and win the star! The way back is right behind you.',
    backText: 'You stepped out of the picture, back into the Swirl.',
    lostText: 'Your team had a little rest. Try again!',
    noHomeText: `No homes in the ${name}! Build your home in your own world.`,
    doorName: 'Way back', doorVerb: 'go back to the Swirl', doorAction: 'Back!',
    away: n => `${n} stepped into the ${name}.`,
    hostAway: n => `${n} is in the ${name}. Look around until they come back!`,
    returned: n => `${n} is back!`,
    askFollow: n => `${n} stepped into the ${name}. Go too?`, followText: 'Go too',
    joined: n => `You followed ${n} into the ${name}!`,
    too: n => `${n} went back to the Swirl, so you go too!`,
    guide: n => `in the ${name} with ${n}`,
    guestNote: n => `Wait for ${n} to step into a picture, then follow!`,
    ...d,
  };
}
// The stand-in Picture Worlds (each task replaces its own line with the real realm, keeping pictureRealm({...})).
REALMS.house = pictureRealm({ id: 'house', name: 'Giant House', seedSalt: 0x4a05, size: [192, 192], terrain: 'houseLand', arrive: [24, 181], // T40a
  version: 2, // T40a.5: the puzzle house (a save made in version 1 arrives at the start)
  clock: '🐭 Giant House', travelText: 'Shrinking...', travelIcon: '🐭', enterText: 'Whoa! Everything is HUGE! You are as small as a mouse.',
  arriveHint: 'Nibbles is in a sugar fort on the table. Ride the toy train to the fan, and look for the yellow notes!',
  spawns: { house: TINY_SPAWNS, cave: [] },
  look: { sky: 0xf7ecd8, fog: [50, 150], time: null, weather: false, light: 0.95, still: true, stars: false } });
// T41: the Sunken City's wild guardians (on the city floor, world.realmBiome 'atlantis')
const ATLANTIS_SPAWNS = [['jarling', 1.4], ['statuecub', 1.2], ['tilesnek', 1.2], ['runestone', 0.2, null, 'atlantis'], ['grandurnling', 0.12, null, 'atlantis'], ['guardlion', 0.12, null, 'atlantis'], ['mosaicoil', 0.12, null, 'atlantis']]; // the 4th element: wildafter.js
REALMS.pirate = pictureRealm({ id: 'pirate', name: 'Deep Blue', seedSalt: 0x91a7, size: worldOpen('atlantis') ? [320, 224] : [224, 224], terrain: 'pirateLand', arrive: [112, 186], biome: 'pirate', // T40b; T41: 320 wide (the strip east of the old 224 holds the Sunken City, nothing old moved)
  version: worldOpen('atlantis') ? 2 : 1, convert: worldOpen('atlantis') ? { 1: [224, 224] } : undefined, // T41: edits of version 1 (the 224 x 224 sea) are converted, not dropped (cleanRealmEdits)
  spawns: { atlantis: ATLANTIS_SPAWNS, pirate: [['pinchook', 1.4], ['parroteer', 1.2], ['anchorclaw', 0.12, null, 'pirate'], ['featherbeard', 0.12, null, 'pirate']], pirateSea: [['bottlet', 1.2], ['lookapus', 0.6, null, 'pirate'], ['shipshape', 0.1, null, 'pirate']], cave: [] },
  zoneNames: { pirate: 'Deep Blue · Pirate Seas', pirateSea: 'Deep Blue · at sea', atlantis: 'Deep Blue · Atlantis' }, walk: [B.SAND, B.SHELL_SAND, B.GRASS, B.AT_MOSAIC, B.AT_BRICK],
  look: { sky: 0x7cc8ff, fog: [35, 110], time: null, weather: false, light: 0.95, still: true, stars: false, underwater: true }, // always a sunny noon; T41: under water in the crater the fog turns blue-green (main.js updateSky)
  clock: '🌊 Deep Blue', travelText: 'Sailing in...', travelIcon: '🌊', enterText: 'Ahoy! Welcome to Deep Blue!', // owner 2026-10-28: the world of the Pirate Seas and Atlantis
  arriveHint: 'Stand on the cannon and press Fire! Captain Bananabeard has the star on his ship.',
  noHomeText: 'No homes at sea! Build your home in your own world.', followText: 'Sail too' });
REALMS.playland = pictureRealm({ id: 'playland', name: 'Playland', seedSalt: 0x9a1d, size: PLAYLAND.size, terrain: 'playLand',
  arrive: [112, 98], walk: [B.GRASS, B.GRAVEL, B.STONE_BRICKS], clock: '🎠 Playland', spawns: playlandSpawns(), zoneNames: PLAYLAND_ZONE_NAMES });

/* ==== T44 surprise ==== */
// T48 (owner 2026-10-28): Jolly Jax's Surprise Party (a Picture World behind the Swirl's gift-wrapped frame; it replaced T44's Room of Doors,
// keeping its ids `doors`): a birthday party inside a giant present, the Party Spinner, four party games, the cake.
// Version 2: new terrain (the Room of Doors' blocks were all fixed, so no player build is lost; its edits are dropped).
REALMS.doors = pictureRealm({ id: 'doors', name: 'Surprise Party', seedSalt: 0xd005, size: [112, 112], terrain: 'partyLand', arrive: [56, 72], walk: [B.PARTY_FLOOR], version: 2,
  spawns: { doors: SURPRISE_SPAWNS, cave: [] }, clock: '🎁 Surprise Party', travelText: 'Unwrapping...', travelIcon: '🎁',
  enterText: 'SURPRISE! Welcome to the party!', arriveHint: 'Win 4 party games for 4 golden bows! Spin the Party Spinner to pick one.',
  noHomeText: 'No homes at the party! Build your home in your own world.', followText: 'Party too',
  look: { sky: 0xffd8ec, fog: [40, 120], time: null, weather: false, light: 0.95, still: true, stars: false } });
/* ==== end of T44 surprise ==== */
/* ==== T45 doodle ==== */
// The Sketchbook: a pencil drawing (the sketch look is switched on by its `look.sketch`, see sketch.js).
REALMS.doodle = pictureRealm({ id: 'doodle', name: 'Sketchbook', seedSalt: 0xd0d1, size: [DOODLE_SIZE, DOODLE_SIZE], terrain: 'doodleLand', arrive: [80, 146], biome: 'doodle',
  spawns: { doodle: DOODLE_SPAWNS, cave: [] }, walk: [B.GRASS, B.PLANKS],
  look: { sky: 0xf6f2e8, fog: [18, 66], time: null, weather: false, light: 1, still: true, stars: false, sketch: { paper: 0xf6f2e8, ink: 0x3e3c46, edge: DOODLE_MIDDLE } },
  clock: '✏️ Sketchbook', travelText: 'Drawing you in...', travelIcon: '✏️', enterText: 'Whoosh! You are inside a drawing!',
  arriveHint: 'Stand on the star pad and press Draw! Keep your eyes on the pencil tip.',
  noHomeText: 'No homes in a drawing! Build your home in your own world.', followText: 'Draw too' });
/* ==== end of T45 doodle ==== */
/* ==== T49 castle ==== */
// The Castle (behind the Swirl's peach frame, the old secret3): Shield Up! on the meadow, the drawbridge, the hedge maze, the Joust in the
// Tilt Yard, Sir Clanksalot in the throne room. Riders are fenced out of the castle (its keep has no rideIn).
REALMS.castle = pictureRealm({ id: 'castle', name: 'Castle', seedSalt: 0xca57, size: [CASTLE_SIZE, CASTLE_SIZE], terrain: 'castleLand', arrive: [80, 153], biome: 'castle',
  walk: [B.GRASS, B.GRAVEL], spawns: { castle: CASTLE_SPAWNS, castleMeadow: MEADOW_SPAWNS, cave: [] }, zoneNames: { castle: 'The Castle', castleMeadow: 'Castle meadow' },
  look: { sky: 0xbfe0ff, fog: [50, 150], time: null, weather: false, light: 1, still: true, stars: false },
  clock: '🏰 Castle', travelText: 'Riding in...', travelIcon: '🏰', enterText: 'Ta-ta-taa! Welcome to the Castle!',
  arriveHint: 'Stand on the Shield Stone and press Shield! Block the pumpkins to bring the drawbridge down.',
  noHomeText: 'No homes in the Castle! Build your home in your own world.', followText: 'Ride in too' });
/* ==== end of T49 castle ==== */
/* ==== Gravity ==== */
// Cube Planets (plans/cube-planets.md): the little planets behind the Swirl's gold-and-lilac frame (the old secret5). Down is wherever your
// feet are (gravity.js, player.js's frame branch). The Orbikit Chase, the Planet Hop, the Moon Ferry (cubelive.js), Professor Orbit on the
// Great Cube. No building and no riding (cubeland.js keeps the whole sky). Version 2: the planets of step 0 moved; version 3 (the redesign
// 2026-10-29: planets further apart, the Moon Dock and the Lens Rocks): nothing was ever built here, so no edit is lost, and an older
// spot puts you at the arrival. The arrow is worked out on the face you stand on (cubeAim, crewAim: false). `camera`: the Ride slot (and
// V, and the pause screen) switch the third-person steady camera here (cubecam.js).
REALMS.gravity = pictureRealm({ id: 'gravity', name: 'Cube Planets', seedSalt: 0xc0be, size: [CUBE_SIZE, CUBE_SIZE], terrain: 'cubeLand', arrive: [CUBE_DOOR.x, CUBE_DOOR.z + 3], biome: 'gravity',
  version: 3, spawns: { gravity: GRAVITY_SPAWNS, cave: [] }, wild: { max: 4, every: 2 }, crewAim: false, zoneNames: { gravity: 'Cube Planets' }, camera: true,
  look: { sky: 0x141c4c, fog: [70, 220], time: null, weather: false, light: 1, still: true, stars: false },
  clock: '🪐 Cube Planets', travelText: 'Floating in...', travelIcon: '🪐', enterText: 'Whoosh! You are on a little cube planet!',
  arriveHint: 'Professor Orbit needs help!',
  noHomeText: 'No homes on the little planets! Build your home in your own world.', followText: 'Float in too',
  noRide: 'No riding on the little planets!' }); // owner 2026-10-29: riding is off here (riding.js; you get off on arrival)
/* ==== end of Gravity ==== */
/* ==== Bubble ==== */
// The Bubble Well (behind the Swirl's pale blue frame, the old secret4): one climb up a fizzing well, the Fizz Ledges, the Duckling
// Garden, the Chimney Ride, Captain Suds on the rim. The whole well is a keep (no building, no riding: your bubbles are the ride).
REALMS.bubble = pictureRealm({ id: 'bubble', name: 'Bubble Well', seedSalt: 0xb0bb, size: [BUBBLE_SIZE, BUBBLE_SIZE], terrain: 'bubbleLand', arrive: [80, 131], biome: 'bubble',
  walk: [B.FOAM], spawns: { bubble: BUBBLE_SPAWNS, cave: [] }, zoneNames: { bubble: 'Bubble Well' },
  look: { sky: 0xc8ecff, fog: [60, 170], time: null, weather: false, light: 1, still: true, stars: false },
  clock: '🫧 Bubble Well', travelText: 'Floating in...', travelIcon: '🫧', enterText: 'Pop! Welcome to the Bubble Well!',
  arriveHint: 'Dip your wand, blow a bubble, hop on!',
  version: 2, // redesign 2026-10-29 (natural rules): the Fizz Ledges replaced the bench and the shafts (nothing can be built here, so no edit is lost; an old spot arrives at the start)
  noHomeText: 'No homes in the well! Build your home in your own world.', followText: 'Float in too' });
/* ==== end of Bubble ==== */
/* ==== Mirror ==== */
// Wave 18, the Mirror Palace (behind the Swirl's lilac-and-gold frame, S5; plans/wave18-mirror.md): the Hall of Funny Mirrors, three wings (Bounce-Back,
// the Looking-Glass Rooms, the Moonlit Gallery) and Duke Dazzle in the Grand Mirror Hall. The whole map is a keep (no building); the palace keeps riders
// out, the garden lets them in. Wild Mirror creatures live only here (MIRROR_SPAWNS; the big ones after the first rounds, wildafter.js).
REALMS.mirror = pictureRealm({ id: 'mirror', name: 'Mirror Palace', seedSalt: 0x3177, size: [MIRROR_SIZE, MIRROR_SIZE], terrain: 'mirrorLand', arrive: [MIRROR_ARRIVAL.x, MIRROR_ARRIVAL.z - 4], biome: 'mirror',
  walk: [B.STONE_BRICKS, B.GRASS], zoneNames: { mirror: 'Mirror Palace' }, spawns: { mirror: MIRROR_SPAWNS, cave: [] },
  look: { sky: 0xf2e6ff, fog: [60, 160], time: null, weather: false, light: 1, still: true, stars: false },
  clock: '🪞 Mirror Palace', travelText: 'Looking in...', travelIcon: '🪞', enterText: 'Hello, hello! Welcome to the Mirror Palace!',
  arriveHint: 'Three games, three helpers, then Duke Dazzle!',
  noHomeText: 'No homes in the palace! Build your home in your own world.', followText: 'Look in too' });
/* ==== end of Mirror ==== */
/* ==== Wizard ==== */
// Wave 19 (plans/wave19-wizard-tower.md sections 3 and 10), the Wizard's Tower: a small realm of its own (48 x 48), entered through the Swirl's sealed door once
// the star bridge is whole (portal.js, wizardtower.js `towerOpen`). Not registered at all while it is closed (comingsoon.js: `?preview` or OPEN_NOW), so a save made inside
// it loads in the main world. Nothing can be built (one keep over the whole map), so there are never realm edits to convert.
if (worldOpen('wizard')) REALMS.wizard = pictureRealm({ id: 'wizard', name: "Wizard's Tower", seedSalt: 0x3172d, size: [48, 48], terrain: 'wizardLand', arrive: [24, 28], arriveYaw: 0 /* north, at the first canvas */, biome: 'wizard',
  entrance: 'tower', spawns: { wizard: [], cave: [] }, wild: { max: 0, every: 60 }, walk: [B.PLANKS], noRide: 'No riding inside the tower!', crewAim: false,
  look: { sky: 0xd8c8ff, fog: [40, 120], time: null, weather: false, light: 1, still: true, stars: false },
  clock: "🧙 Wizard's Tower", travelText: 'Up to the studio...', travelIcon: '🧙', enterText: "Welcome to the Wizard's studio!",
  arriveHint: 'Tap a paint pot, then tap the canvas. Copy the picture!', doorName: 'Way back', doorVerb: 'go back to the Swirl', doorAction: 'Back!',
  backText: 'You stepped out of the tower, back into the Swirl.',
  noHomeText: "No homes in the Wizard's studio!", followText: 'Go up too',
  askFollow: n => `${n} went into the Wizard's tower. Go too?`, joined: n => `You followed ${n} into the Wizard's tower!`,
  guestNote: n => `Follow ${n} when they go into the tower!` });
/* ==== end of Wizard ==== */
/* ==== Wobbleland ==== */
// Chapter 3 (plans/chapter3-world.md; open for everyone since 2026-12-05, plans/chapter3-multiplayer.md): the Wizard's very first drawing,
// under his tower. Its Paper Door (portal.js) is drawn only for the Wizard's Ally. The whole page is a
// keep (nothing can be built: no realm edits). A lost fight rests you at Inkpot Camp (`lose: 'stay'`, world.rests).
REALMS.wobble = pictureRealm({ id: 'wobble', locked: false /* chapter 3: its own keep rules */, name: 'Wobbleland', liveAim: 'part:wobble', team: 3 /* owner 2026-12-05: three creatures come along (teamsize.js) */, seedSalt: 0x30bb1e, size: [WOBBLE_PAGE.W, WOBBLE_PAGE.D], terrain: 'wobbleLand',
  version: 5, convert: { 1: [224, 224], 2: [352, 304], 3: [352, 304], 4: [352, 304] }, // owner 2026-12-05: the page grew east and south (an opened chest's edit moves with its cell; nothing old moved)
  // owner 2026-12-07 (version 4): Scribble Castle moved against the cave hill. Version 5 (the same day, plans/chapter3-main.md section 8):
  // the page is square again (304 x 304), Toytown and the Big Knot closed, the ink rapids at the marsh's mouth: a spot in a closed land, in
  // the old castle's place or by the marsh's mouth arrives at the Camp
  // overnight 2026-12-05 (version 3): the ability places moved into the Practice Book. An older save keeps its edits but where the old
  // places stood (`keepEdit`: their opened chests are gone with them) and its spot unless it was there (`keepPos`: you arrive at the Camp).
  keepEdit: (x, y, z) => !inOldPlaces(x, y, z), keepPos: p => !inOldPlaces(Math.floor(p[0]), Math.floor(p[1]), Math.floor(p[2])) && !(p[0] >= 304 || closedAt(Math.floor(p[0]), Math.floor(p[2]))) && !(p[0] >= 200 && p[2] >= 86),
  // a first-timer (who never walked out of the Practice Book) arrives at its entrance; then at the Camp as before
  arrival: game => (game.beaten?.includes(PRACTICED) ? null : BOOK.entry),
  arrive: [WOBBLE_CAMP.x, WOBBLE_CAMP.z + 2], arriveYaw: 0, biome: 'wobble', entrance: 'paper', spawns: { wobble: FREED_SPAWNS, wobbleHills: freedSpawns('hills') /* A2 */, wobbleLab: [], wobbleDowns: freedSpawns('downs') /* overnight 2026-12-13/14: Doodle Downs */, wobbleBlank: [], wobbleToytown: [...freedSpawns('toytown'), ...freedSpawns('windy')] /* 2026-12-11 (Windy Heights' over the town: on its isles) */, wobbleKnot: freedSpawns('knot') /* 2026-12-12: the Big Knot */, wobbleLake: freedSpawns('lake'), wobbleCave: freedSpawns('cave'), cave: [] }, wild: { max: 8, every: 1.5 }, // (owner 2026-11-11: more creatures)
  walk: [B.GRASS, B.SNOW, B.ICE, B.GRAVEL], crewAim: false, be: true /* chapter 3: be your creature here (being.js) */, zoneNames: { wobble: 'Wobbleland · Puddle Meadow', wobbleHills: 'Wobbleland · Scribble Castle', wobbleLab: 'Wobbleland · Practice Book', wobbleDowns: 'Wobbleland · Doodle Downs', wobbleBlank: 'Wobbleland · Blank Page', wobbleToytown: 'Wobbleland · Clockwork Toytown', wobbleKnot: 'Wobbleland · The Big Knot', wobbleLake: 'Wobbleland · Slippy Lake', wobbleCave: 'Wobbleland · Glowcap Caves' }, // B (owner 2026-11-11): riding and flying allowed
  look: { sky: 0xfff3c4, fog: [60, 190], time: null, weather: false, light: 1, still: true, stars: false, wobble: true },
  clock: '🖍️ Wobbleland', travelText: 'Down the paper stairs...', travelIcon: '🖍️', enterText: "Welcome to Wobbleland, the Wizard's very first drawing!",
  arriveHint: 'Grey means the Scribble. Win, and the colour comes back!', doorName: 'Way back', doorVerb: 'go back up to the Wizard', doorAction: 'Up!',
  backText: "You climbed back up to the Wizard's island.", lostText: 'Your team had a rest at Inkpot Camp. Try again!',
  noHomeText: "No homes in the Wizard's drawing!", followText: 'Go down too',
  askFollow: n => `${n} went down the Paper Door. Go too?`, joined: n => `You followed ${n} into Wobbleland!`,
  guestNote: n => `Follow ${n} when they go down the Paper Door!` });
/* ==== end of Wobbleland ==== */

export function realmSeed(mainSeed, salt) { return Math.imul((mainSeed ^ salt) | 0, 2654435761) >>> 0; }
// Night by the clock (the same moment main.js's game.night turns on: light < 0.3); read straight from game.time,
// so a game loaded in a realm by day wakes up only after the clock is known.
export const isNight = t => Math.sin(t * Math.PI * 2) < -0.04;
export function realmOf(id) { return Object.hasOwn(REALMS, id) ? REALMS[id] : null; }

// Terrain builders: (world, def) fill world.data / world.ground and set world.wake (the Wake Stone cell) and world.isles.
// Writes go straight into data (not edits), like the main terrain.
export const TERRAINS = { dreamLand, swirlLand, pictureStub, playLand };
TERRAINS.houseLand = houseLand; // T40a
// The guide arrow of a terrain when no realm gym is left: (world, p, game) => { x, z, text(arrow, distance) } (T38a). The Dream's is in aim() below.
export const TERRAIN_AIMS = { swirlLand: swirlAim };
// Where a Picture World's way back of Picture World `id` leads out in its parent (owner 2026-10-26): (id) -> [x, y, z, yaw, pitch] | null.
export const TERRAIN_RETURNS = { swirlLand: frameReturn };
TERRAIN_AIMS.houseLand = houseAim; // T40a
TERRAINS.pirateLand = pirateLand; // T40b
TERRAIN_AIMS.pirateLand = pirateAim; // T40b
TERRAINS.partyLand = partyLand; // T48
TERRAIN_AIMS.partyLand = partyAim; // T48
TERRAINS.doodleLand = doodleLand; // T45
TERRAIN_AIMS.doodleLand = doodleAim; // T45
TERRAINS.castleLand = castleLand; // T49
TERRAIN_AIMS.castleLand = castleAim; // T49
TERRAINS.cubeLand = cubeLand; // Cube Planets
TERRAIN_AIMS.cubeLand = cubeAim; // Cube Planets
TERRAINS.bubbleLand = bubbleLand; // the Bubble Well
TERRAIN_AIMS.bubbleLand = bubbleAim; // the Bubble Well
TERRAINS.mirrorLand = mirrorLand; // wave 18, the Mirror Palace
TERRAIN_AIMS.mirrorLand = mirrorAim; // wave 18
TERRAINS.wizardLand = wizardLand; TERRAIN_AIMS.wizardLand = wizardAim; // wave 19, the Wizard's Tower
TERRAINS.wobbleLand = wobbleLand; TERRAIN_AIMS.wobbleLand = wobbleAim; // chapter 3, Wobbleland

// Realm gym builders, by GYMS def.build: (world, def, isles) => gym object (with `protect`, like every gym).
export const REALM_BUILDERS = { dreamHouse: buildDreamHouse };

// Builds a realm's terrain and its gyms into a World whose `realm` is set (world.generate() calls this).
export function generateRealm(world) {
  const def = world.realm;
  TERRAINS[def.terrain](world, def);
  world.gyms = GYMS.filter(d => d.realm === def.id).map(d => REALM_BUILDERS[d.build](world, d, world.isles));
  world.tower = null;
  world.caves = null;
  world.walk = new Set([...(def.walk || []), ...(world.extraWalk || [])]); // T40: a terrain (Playland's parts) may add walkable blocks
  if (def.look?.light) world.litCol.fill(1); // bright everywhere: no cave darkness under the islands or inside the house
}

// Night progress for the Dream moon: 0 when the night starts (the moment isNight turns true), 1 when it ends.
const NIGHT_EDGE = Math.asin(0.04) / (2 * Math.PI);
export const nightProgress = t => Math.min(1, Math.max(0, (t - 0.5 - NIGHT_EDGE) / (0.5 - 2 * NIGHT_EDGE)));

// Your own home that is finished as a cozy home (the one whose Bed lets you dream), or null.
export function dreamHome(game) {
  return game.homes?.list.find(h => h.owner === game.playerId && h.types.includes('cozy')) ?? null;
}

// The way between the islands: where the player is and what to do next to reach island `to`. Used by the guide arrow.
// kind: 'here' (on the target island) | 'pad' (walk to the pad towards the next island) | 'jump' (on that pad) | 'air' (flying) | 'sea'.
export function routeOf(world, p, to, entrance = null) {
  const I = world.isles;
  if (!I) return null;
  const byId = Object.fromEntries(I.list.map(i => [i.id, i]));
  if (p.y < 4) { // on the cloud sea: the nearest sea pad
    let best = null, bd = Infinity;
    for (const [x, , z] of I.seaPads) { const d = Math.hypot(x + 0.5 - p.x, z + 0.5 - p.z); if (d < bd) { bd = d; best = [x, z]; } }
    return best ? { kind: 'sea', x: best[0] + 0.5, z: best[1] + 0.5 } : null;
  }
  let here = null;
  for (const i of I.list) {
    if (Math.hypot(p.x - i.x, p.z - i.z) > i.r + 1.5 || p.y < i.top - 0.5 || p.y > i.top + 14) continue;
    if (!here || Math.abs(p.y - i.top) < Math.abs(p.y - here.top)) here = i;
  }
  let flying = false;
  if (!here) { // in the air: route from the island nearest to you
    flying = true;
    let bd = Infinity;
    for (const i of I.list) { const d = Math.hypot(p.x - i.x, p.z - i.z) - i.r; if (d < bd) { bd = d; here = i; } }
  }
  if (here.id === to) {
    if (!entrance) return { kind: 'here', x: here.x + 0.5, z: here.z + 0.5 };
    const near = Math.hypot(p.x - entrance[0] - 0.5, p.z - entrance[2] - 0.5) < 2.2 && !flying;
    return { kind: flying ? 'air' : near ? 'jump' : 'here', x: entrance[0] + 0.5, z: entrance[2] + 0.5 };
  }
  // breadth-first search over the links, from the target back to `here`
  const next = new Map([[to, null]]), queue = [to];
  while (queue.length) {
    const a = queue.shift();
    for (const [x, y] of I.links) {
      const other = x === a ? y : y === a ? x : null;
      if (other && !next.has(other)) { next.set(other, a); queue.push(other); }
    }
  }
  const step = next.get(here.id);
  if (!step) return null;
  const link = I.links.find(([a, b]) => (a === here.id && b === step) || (b === here.id && a === step));
  const pad = link[0] === here.id ? link[2] : link[3];
  const N = byId[step];
  if (flying) return { kind: 'air', x: N.x + 0.5, z: N.z + 0.5, to: step };
  const onPad = Math.hypot(p.x - pad[0] - 0.5, p.z - pad[2] - 0.5) < 2.2;
  return onPad ? { kind: 'jump', x: N.x + 0.5, z: N.z + 0.5, to: step } : { kind: 'pad', x: pad[0] + 0.5, z: pad[2] + 0.5, to: step };
}

// Which home Bed lets you dream: a Bed inside one of YOUR homes that is finished as a cozy home.
function bedHome(game, x, y, z) {
  return game.homes.list.find(h => h.owner === game.playerId && h.types.includes('cozy') && h.report?.inside?.some(([ix, iz]) => ix === x && iz === z)
    && y > h.report.f && y <= h.report.f + 3) ?? null;
}

// Where you wake up: a free cell beside the Bed (or on it).
function besideBed(game, [x, y, z]) {
  const p = game.player, v = p.pos.clone();
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
    v.set(x + dx + 0.5, y, z + dz + 0.5);
    if (!p.collides(v)) return [v.x, v.y, v.z];
  }
  return [x + 0.5, y + 1, z + 0.5];
}

// deps: createWorld(seed, edits, size, { realm }), save(important), WORLD size [W, D] of the main world.
export function createRealms(game, { createWorld, save, size }) {
  let stash = null;      // the main world while you are in a realm: { seed, edits, homes, owner, ret: [x, y, z, yaw, pitch] }
  let busy = false;      // travelling right now
  let asked = false;     // our 'Go to sleep?' box is showing
  let told = {};         // T35: the Dream's one-time hints (bounce block, steering, the cloud sea)
  let following = false; // T38b: a guest is waiting for the host's realm (askRealm)
  let offered = false;   // T38b: the follow ask was shown for the host's current trip
  let followBox = null;  // T38b: our follow box (ui.asked) while it is showing
  let seenHost = null;   // T38b: where the host was last time we looked (a change = a new trip)
  let lastGround = null; // T38b: host in a realm: the last spot on the ground ([x, y, z])
  const overlay = () => document.getElementById('travel');
  const show = (text, icon = '☾') => { const o = overlay(); if (!o) return; o.querySelector('.travel-text').textContent = text; o.querySelector('.travel-moon').textContent = icon; o.classList.remove('hidden'); };
  const hide = () => overlay()?.classList.add('hidden');
  const frame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 30)));

  // T38b: the realm id the host is in (null = main or unknown); only for guests
  function hostPlace() {
    if (game.mp?.role !== 'guest') return null;
    const a = game.mp.hostAvatar;
    return a && realmOf(a.place) ? a.place : null;
  }
  const hostName = () => game.mp?.hostName || 'Your friend';

  function why() { // the reason travel is not possible now, or ''
    if (busy) return 'Wait a moment...';
    if (game.inBattle || game.duels?.incoming) return 'Finish the battle first!';
    if (game.hideSeek?.active) return 'Not during hide and seek!';
    if (game.friendGames?.active) return 'Finish your game first!';
    return '';
  }

  // T40: back up one level (Picture World -> the Swirl). The host keeps its own edits; a guest asks the host for the parent's edits.
  async function goUp(reason, via = null) {
    busy = true;
    if (game.hideSeek?.active) game.hideSeek.stop();
      if (game.friendGames?.active) game.friendGames.stop();
    const left = realmOf(game.place), P = realmOf(stash.up.id);
    const out = via && via !== stash.up.via ? TERRAIN_RETURNS[P.terrain]?.(via) : null; // through another door of a shared world: out at that door's own frame
    if (out) { stash.up.ret = out; stash.up.via = via; }
    let edits;
    if (!stash.guest) { game.realmEdits = self.edits(); edits = game.realmEdits[P.id]; }
    lastGround = null;
    game.riding?.stop('quiet');
    show(left.travelText || 'Travelling...', left.travelIcon);
    if (stash.guest) { // the host went up first and is in the parent now: ask for its edits (a copy from when we went down is the fallback)
      let res = null;
      try { res = await game.mp.askRealm(P.id); } catch { res = null; }
      edits = Array.isArray(res?.edits) ? res.edits : stash.up.edits;
      if (!Array.isArray(edits)) { busy = false; hide(); return self.leave(reason, { home: true }); }
    }
    await frame();
    const up = stash.up;
    try {
      createWorld(realmSeed(stash.seed, P.seedSalt), edits, P.size, { realm: P });
      game.place = P.id;
      stash.up = null;
      const p = game.player;
      if (up.ret) { p.pos.set(up.ret[0], up.ret[1], up.ret[2]); p.yaw = up.ret[3] ?? 0; p.pitch = up.ret[4] ?? 0; } else p.pos.copy(game.spawnPoint);
      p.vel.set(0, 0, 0);
      if (p.collides(p.pos)) p.pos.copy(game.spawnPoint);
      game.weather.snap?.();
    } finally { busy = false; hide(); }
    told = {};
    game.ui.toast(reason === 'friend' ? (left.too?.(hostName()) ?? `${hostName()} went back, so you go too!`) : left.backText || 'You stepped back out of the picture.');
    game.mp?.sendState();
    save(true);
    return true;
  }

  const self = {
    get place() { return game.place; },
    get stash() { return stash; },
    get busy() { return busy; },
    get following() { return following; },
    get lastGround() { return lastGround; },
    hostPlace,
    realm() { return realmOf(game.place); },
    // T40: a trip one level deeper (Swirl -> Picture World): which Picture World you came in by, and the part for the save / the realm answer
    get via() { return stash?.up?.via ?? null; },
    upPart() { return stash?.up ? { id: stash.up.id, ret: stash.up.ret, via: stash.up.via } : null; },

    // The main world's save part while in a realm (snapshot, and the host's `world` message).
    mainPart() {
      if (!stash) return null;
      const [x, y, z, yaw, pitch] = stash.ret;
      return { seed: stash.seed, edits: stash.edits, size, pos: [x, y, z], yaw, pitch, homes: stash.homes, owner: stash.owner };
    },
    // Edits of every realm, the current one up to date.
    edits() {
      const out = { ...game.realmEdits };
      if (stash?.guest) return out; // T38b: a guest in the host's realm: only the guest's own lists are theirs to save
      if (game.place !== MAIN && game.world?.realm) out[game.place] = [...game.world.edits];
      return out;
    },
    // A home message from a friend while you are away: keep it for the main world.
    stashHome(rec) {
      if (!stash || !rec || typeof rec.owner !== 'string') return;
      stash.homes = [...stash.homes.filter(h => h.owner !== rec.owner && !(h.x === rec.x && h.y === rec.y && h.z === rec.z)), rec];
    },

    // A friend's block edit in the main world while you are away (applyEdits drops gym cells when you wake up).
    stashBlock({ x, y, z, b }) {
      if (!stash || ![x, y, z, b].every(Number.isInteger) || x < 0 || z < 0 || y < 0 || x >= size[0] || z >= size[1] || y >= 48) return;
      const i = x + size[0] * (z + size[1] * y);
      stash.edits = stash.edits.filter(e => e[0] !== i);
      stash.edits.push([i, b]);
    },

    // T38b: a guest's block in a realm while I (the host) am not there: keep it in that realm's edits.
    stashRealmBlock({ x, y, z, b, place }) {
      const def = realmOf(place);
      if (!def || ![x, y, z, b].every(Number.isInteger) || x < 0 || z < 0 || y < 0 || x >= def.size[0] || z >= def.size[1] || y >= 48 || b < 0 || b >= 256) return;
      const i = x + def.size[0] * (z + def.size[1] * y);
      game.realmEdits[place] = (game.realmEdits[place] || []).filter(e => e[0] !== i).concat([[i, b]]);
    },

    // T38b, host: a guest asks for my realm (p = { id, from, realm }).
    answer(p) {
      const def = realmOf(p.realm);
      if (!def || game.place !== p.realm || busy || !stash || stash.guest) { game.mp.sendRealm(p.from, { type: 'no', id: p.id, why: 'gone' }); return; }
      game.mp.sendRealm(p.from, { type: 'part', id: p.id, realm: def.id, rv: def.version ?? 1, edits: [...game.world.edits], ret: stash.ret, spot: lastGround, up: self.upPart() });
    },

    // T38b, guest: a friend's trip to a realm. Asks the host for the realm's edits, then goes there.
    async follow() {
      if (game.mp?.role !== 'guest') return false;
      const id = hostPlace(), def = realmOf(id);
      if (!(game.place === MAIN || (def?.parent && def.parent === game.place)) || following) return false; // T40: from main, or one level up from the host's Picture World
      const no = why();
      if (no) { game.ui.toast(no); return false; }
      if (!def) { game.ui.toast(`${hostName()} is not away. Follow them when they go to sleep!`); return false; }
      following = true;
      game.ui.closeAsk?.();
      show(def.travelText || 'Travelling...', def.travelIcon);
      let res;
      try { res = await game.mp.askRealm(id); } finally { hide(); following = false; }
      if (res.error) { game.ui.toast(res.error); return false; }
      return self.enter(id, { follow: { ...res, host: hostName() } });
    },

    // T38b, guest: is the host in a realm whose entrance is of this kind (`def.entrance`)? Then the guest may follow through it.
    // T40: the whole chain counts (a host in the Giant House can still be followed through the Portal Door).
    followableAt(kind) { for (let d = realmOf(hostPlace()); d; d = realmOf(d.parent)) if (d.entrance === kind) return true; return false; },
    // T38b, guest used an entrance (a Bed, the Portal Door...): follow the host when he went through this kind, else say why not
    // with the realm's own words (`guestNote`). The entrance rules (bed + night, Champion title) are the host's; a guest skips them.
    guestEntrance(kind) {
      if (self.followableAt(kind)) { self.offerFollow(true); return true; } // T39b: you started it
      const def = Object.values(REALMS).find(r => r.entrance === kind);
      if (def?.guestNote) game.ui.toast(def.guestNote(hostName()));
      return !!def?.guestNote;
    },

    // T38b, guest: the "Dad is dreaming. Dream together?" box (once per host trip, or when asked for).
    offerFollow(byYou = false) { // T39b: byYou = you used a Bed / door ('mine'), else it popped up by itself ('incoming')
      const id = hostPlace(), def = realmOf(id);
      if (!def || !(game.place === MAIN || (def.parent && def.parent === game.place))) return false; // T40: also from the Swirl into a Picture World
      if (followBox && game.ui.asked === followBox) return true;
      const no = why();
      if (no) { game.ui.toast(no); return true; }
      offered = true;
      const name = hostName();
      game.ui.ask({ text: def.askFollow?.(name) ?? `${name} went to the ${def.name}. Go too?`, yes: def.followText || 'Follow', no: 'Not now', kind: byYou ? 'mine' : 'incoming',
        onYes: () => { self.follow(); } });
      followBox = game.ui.asked;
      return true;
    },

    // The prompt / action for a Bed you look at ('' = nothing to say).
    bedPrompt(how) { return game.place === MAIN ? `Bed · ${how} to sleep` : ''; },

    // You used a Bed: dream (night, your own cozy home's bed) or a toast that says why not.
    useBed(hit) {
      if (game.place !== MAIN) return false;
      if (game.mp?.role === 'guest') return self.guestEntrance('bed'); // T38b: a guest goes where the host is
      const home = bedHome(game, hit.x, hit.y, hit.z);
      if (!home) { game.ui.toast('To dream, sleep in the Bed of your own cozy home.'); return true; }
      if (!isNight(game.time)) { game.ui.toast('You can only dream at night.'); return true; }
      const no = why();
      if (no) { game.ui.toast(no); return true; }
      asked = true;
      game.ui.ask({ text: 'Go to sleep and dream?', yes: 'Sleep', no: 'Not now', onYes: () => { asked = false; self.enter('dream', { bed: [hit.x, hit.y, hit.z] }); }, onNo: () => { asked = false; } });
      return true;
    },

    // Travel to a realm. opts.bed: the Bed cell (you wake up beside it). Returns a promise of true when you arrived.
    // T40: a realm with a `parent` (a Picture World) is entered from that parent (a hop down, stash.up remembers the way up), or by a
    // guest straight from main when the host is in it (follow). opts.arrive: which Picture World you came by (its arrival spot).
    async enter(id, { bed, back: backAt, follow, arrive } = {}) {
      const def = realmOf(id);
      const hop = !!def?.parent && game.place === def.parent && game.place !== MAIN;         // B: a hop down
      const joinDeep = !!def?.parent && game.place === MAIN && !!follow;                     // C: a guest joins a host who is already deep
      const no = !def ? 'There is no such place.'
        : def.parent && game.place === MAIN && !follow ? 'Step into its picture in the Swirl!'
        : game.place !== MAIN && !hop ? 'You are already away!' : why();
      if (no) { game.ui.toast(no); return false; }
      busy = true;
      if (game.hideSeek?.active) game.hideSeek.stop();
      if (game.friendGames?.active) game.friendGames.stop();
      const p = game.player, w = game.world;
      if (hop) {
        if (!stash.guest) game.realmEdits[game.place] = [...w.edits];                         // the Swirl's edits are kept
        stash.up = { id: game.place, ret: backAt ? [backAt[0], backAt[1], backAt[2], backAt[3] ?? p.yaw, 0] : [p.pos.x, p.pos.y, p.pos.z, p.yaw, p.pitch],
          via: arrive ?? null, edits: stash.guest ? [...w.edits] : null };
        if (validRet(follow?.up?.ret)) stash.up.ret = cleanRet(follow.up.ret);                // a guest comes back at the host's frame
        if (PICTURE_WORLDS.some(w => w.id === follow?.up?.via)) stash.up.via = follow.up.via;
      } else {
        const back = bed ? besideBed(game, bed) : [p.pos.x, p.pos.y, p.pos.z];
        // backAt (T38a): a ready [x, y, z, yaw] to wake up / come back at (the Portal Door's stand)
        stash = { seed: w.seed, edits: [...w.edits], homes: game.homes.toSave(), owner: game.homes.worldOwner, ret: backAt ? [backAt[0], backAt[1], backAt[2], backAt[3] ?? p.yaw, 0] : [...back, p.yaw, p.pitch] };
        if (follow) { // T38b: the host's trip: wake up where the host wakes up, and the realm is the host's (never my realmEdits)
          stash.guest = true;
          const r = follow.ret;
          if (Array.isArray(r) && r.length >= 3 && r.slice(0, 5).every(Number.isFinite)) stash.ret = [r[0], r[1], r[2], r[3] ?? 0, r[4] ?? 0];
        }
        if (joinDeep) stash.up = { id: def.parent, ret: cleanRet(follow.up?.ret), via: cleanVia(follow.up?.via, def.id), edits: null };
      }
      const rode = !!game.riding?.on; // owner 2026-10-29: a realm with `noRide` says why you got off
      game.riding?.stop('quiet');
      game.ui.closeAsk?.();
      show(def.travelText || 'Travelling...', def.travelIcon);
      await frame();
      try {
        createWorld(realmSeed(stash.seed, def.seedSalt), follow ? follow.edits : game.realmEdits[id], def.size, { realm: def });
        game.place = id;
        game.player.pos.copy(game.spawnPoint);
        game.player.yaw = def.arriveYaw ?? -Math.PI / 2; game.player.pitch = 0; // facing the Wake Stone (T38a: or the realm's own way)
        const at = def.arrival?.(game) ?? game.world.arrivals?.[arrive ?? stash.up?.via]; // T40: a Picture World's arrival spot, in front of its way back (overnight 2026-12-05: or the realm def's own `arrival`)
        if (Array.isArray(at)) { game.player.pos.set(at[0], at[1], at[2]); game.player.yaw = at[3] ?? game.player.yaw; }
        const sp = follow?.spot, np = game.player;
        if (Array.isArray(sp) && sp.slice(0, 3).every(Number.isFinite)) { // beside the host
          np.pos.set(sp[0] + 1.5, sp[1], sp[2] + 1.5);
          for (let i = 0; i < 20 && np.collides(np.pos); i++) np.pos.y += 1;
          if (np.collides(np.pos)) np.pos.copy(game.spawnPoint);
        }
        game.weather.snap?.();
      } finally { busy = false; hide(); }
      told = {};
      lastGround = null; offered = true;
      game.ui.toast(follow ? (def.joined?.(follow.host) ?? `You followed ${follow.host} into the ${def.name}!`) : def.enterText || `Welcome to the ${def.name}!`);
      if (game.world.gyms.some(g => !game.badges.includes(g.def.id))) game.ui.toast('Everything is light here: jump high! An upside-down house floats somewhere. Follow the arrow.');
      else if (def.arriveHint) game.ui.toast(def.arriveHint);
      else if (game.world.wake) game.ui.toast('Touch the glowing Wake Stone to wake up.');
      if (rode && def.noRide) game.ui.toast(def.noRide);
      game.mp?.sendState();
      save(true);
      return true;
    },

    // Back to the main world, beside the Bed. reason: 'stone' | 'morning' | 'lost' | 'quiet'.
    // T40: from a Picture World it goes up to the Swirl first (stash.up), unless opts.home (visiting a friend, a guest whose host went home).
    async leave(reason = 'stone', { home = false, via = null } = {}) {
      if (game.place === MAIN || !stash || busy) return false;
      if (stash.up && !home) return goUp(reason, via);
      busy = true;
      if (game.hideSeek?.active) game.hideSeek.stop();
      if (game.friendGames?.active) game.friendGames.stop();
      const left = game.place;
      if (!stash.guest) game.realmEdits = self.edits(); // T38b: a guest's realm is the host's
      lastGround = null;
      game.riding?.stop('quiet');
      show(realmOf(left)?.morning === false ? 'Swirling...' : 'Waking up...', realmOf(left)?.travelIcon); // T38a
      await frame();
      const s = stash;
      try {
        createWorld(s.seed, s.edits, size);
        game.homes.load(s.homes, s.owner);
        game.npcs.undisguise(key => game.beaten.includes(key));
        game.place = MAIN;
        stash = null;
        const p = game.player, [x, y, z, yaw, pitch] = s.ret;
        p.pos.set(x, y, z); p.vel.set(0, 0, 0);
        if (p.collides(p.pos)) p.pos.copy(game.spawnPoint);
        p.yaw = yaw; p.pitch = pitch;
        game.weather.snap?.();
      } finally { busy = false; hide(); }
      const waits = (realmOf(left)?.gyms || []).some(id => !game.badges.includes(id)); // T35: a gym of that realm is still unbeaten
      const words = { stone: realmOf(left)?.backText || 'You woke up in your bed. What a dream!', door: realmOf(left)?.backText || 'You stepped back through the Portal Door.', morning: waits ? 'Good morning! The gym will wait for you tonight.' : 'Good morning! You woke up in your bed.', lost: 'Oh! You woke up in your bed. Your team is rested.', friend: realmOf(left)?.too?.(hostName()) ?? `${hostName()} went back, so you go too!` };
      if (words[reason]) game.ui.toast(words[reason]);
      game.mp?.sendState();
      save(true);
      return true;
    },

    // Owner 2026-11-28: a straight trip from wherever you are to another place, and back (friendgames.js: football, basketball and a
    // kart race in the host's Playland, asked for anywhere). No entrance, no questions, no "one level" rule: the world you stand in
    // is put away the usual way (the main world into the stash, a realm's edits into realmEdits) and the other one is built.
    //   to = { place, pos?: [x, y, z, yaw, pitch, frame?] (stand exactly there: the way back), arrive?: a Picture World id (its arrival
    //          spot), up?: { ret, via } (a Picture World's way up, as upPart() gave it), text? }
    // The host goes with its own edits. A guest goes where the host already is (tripFollow asks the host for that place first).
    async trip(to, { follow = null } = {}) {
      const def = realmOf(to?.place);
      if (busy || !game.started || (!def && to?.place !== MAIN)) return false;
      if (to.place === game.place) return true;
      if (game.place === MAIN && to.place === MAIN) return true;
      busy = true;
      lastGround = null;
      game.riding?.stop('quiet');
      game.player.carry?.leave?.();
      game.ui.closeAsk?.();
      show(to.text || def?.travelText || 'Travelling...', def?.travelIcon);
      await frame();
      try {
        const p0 = game.player, w = game.world;
        if (game.place === MAIN) {
          stash = { seed: w.seed, edits: [...w.edits], homes: game.homes.toSave(), owner: game.homes.worldOwner, ret: [p0.pos.x, p0.pos.y, p0.pos.z, p0.yaw, p0.pitch] };
          if (follow) stash.guest = true; // the realm is the host's (never my realmEdits)
        } else if (!stash.guest) game.realmEdits = self.edits();
        if (to.place === MAIN) {
          const s0 = stash;
          createWorld(s0.seed, s0.edits, size);
          game.homes.load(s0.homes, s0.owner);
          game.npcs.undisguise(key => game.beaten.includes(key));
          game.place = MAIN;
          stash = null;
          const p = game.player, at = validRet(to.pos) ? to.pos : s0.ret;
          p.pos.set(at[0], at[1], at[2]); p.yaw = at[3] ?? 0; p.pitch = at[4] ?? 0;
        } else {
          createWorld(realmSeed(stash.seed, def.seedSalt), follow ? follow.edits : game.realmEdits[def.id], def.size, { realm: def });
          game.place = def.id;
          stash.up = def.parent ? { id: def.parent, ret: cleanRet(to.up?.ret ?? follow?.up?.ret), via: cleanVia(to.up?.via ?? follow?.up?.via ?? to.arrive, def.id), edits: null } : null;
          const p = game.player, at = game.world.arrivals?.[to.arrive ?? stash.up?.via], sp = follow?.spot;
          p.pos.copy(game.spawnPoint); p.yaw = def.arriveYaw ?? -Math.PI / 2; p.pitch = 0;
          if (validRet(to.pos)) { p.pos.set(to.pos[0], to.pos[1], to.pos[2]); p.yaw = to.pos[3] ?? 0; p.pitch = to.pos[4] ?? 0; if (Number.isInteger(to.pos[5])) p.setFrame?.(to.pos[5]); }
          else if (Array.isArray(at)) { p.pos.set(at[0], at[1], at[2]); p.yaw = at[3] ?? p.yaw; }
          else if (validRet(sp)) { p.pos.set(sp[0] + 1.5, sp[1], sp[2] + 1.5); for (let i = 0; i < 20 && p.collides(p.pos); i++) p.pos.y += 1; }
        }
        const p = game.player;
        p.vel.set(0, 0, 0);
        if (p.collides(p.pos)) p.pos.copy(game.spawnPoint);
        game.weather.snap?.();
      } finally { busy = false; hide(); }
      told = {};
      offered = true;
      game.mp?.sendState();
      save(true);
      return true;
    },
    // A guest's half of a trip: the host is in `to.place` already; ask for that place as the host has it, then go.
    async tripFollow(to) {
      if (game.mp?.role !== 'guest' || busy || following) return false;
      if (to.place === MAIN || to.place === game.place) return self.trip(to); // (the main world is in my stash already)
      following = true;
      let res = null;
      try { res = await game.mp.askRealm(to.place); } catch { res = null; } finally { following = false; }
      if (!res || res.error || !Array.isArray(res.edits)) return false;
      return self.trip(to, { follow: res });
    },

    // T40: losing a battle. A Picture World keeps you there (healed, at the nearest rest spot); the Dream wakes you up as before.
    lost() {
      const def = realmOf(game.place);
      if (!def || def.lose !== 'stay') { self.leave('lost'); return; }
      const p = game.player, rests = game.world.rests || [];
      let best = null;
      for (const r of rests) if (!best || Math.hypot(r[0] - p.pos.x, r[2] - p.pos.z) < Math.hypot(best[0] - p.pos.x, best[2] - p.pos.z)) best = r;
      if (best) { p.pos.set(best[0], best[1], best[2]); p.yaw = best[3] ?? p.yaw; } else p.pos.copy(game.spawnPoint);
      p.vel.set(0, 0, 0);
      game.ui.toast(def.lostText || 'Your team had a little rest. Try again!');
    },

    // From a save: { place, realmPos, realmEdits } plus the main part. Loads the realm when the save was made in one.
    // Call after the main world exists and the player stands at the main return spot.
    restore(saved) {
      game.realmEdits = cleanRealmEdits(saved?.realmEdits, saved?.realmVersions);
      const def = realmOf(saved?.place);
      game.place = MAIN;
      stash = null;
      if (!def || saved.place === MAIN) return false;
      const p = game.player, w = game.world;
      stash = { seed: w.seed, edits: [...w.edits], homes: game.homes.toSave(), owner: game.homes.worldOwner, ret: [p.pos.x, p.pos.y, p.pos.z, p.yaw, p.pitch] };
      if (def.parent) stash.up = { id: def.parent, ret: cleanRet(saved.realmUp?.ret), via: cleanVia(saved.realmUp?.via, def.id), edits: null }; // T40
      createWorld(realmSeed(w.seed, def.seedSalt), game.realmEdits[def.id], def.size, { realm: def });
      game.place = def.id;
      const sv = saved.realmVersions?.[def.id] ?? 1, rp0 = sv === (def.version ?? 1) || def.convert?.[sv] || def.sameCells?.includes(sv) ? saved.realmPos : null;
      const rp = sv !== (def.version ?? 1) && def.keepPos && Array.isArray(rp0) && rp0.slice(0, 3).every(Number.isFinite) && !def.keepPos(rp0) ? null : rp0; // (overnight 2026-12-05: a converted spot where a place moved away) // T41: a converted version keeps its spot (nothing moved); T42: sameCells = an older version whose cells did not move // T35: another version of the realm: arrive at the start
      const np = game.player;
      if (Array.isArray(rp) && rp.slice(0, 3).every(Number.isFinite)) { np.pos.set(rp[0], rp[1], rp[2]); np.yaw = rp[3] || 0; np.pitch = rp[4] || 0; }
      if (Array.isArray(rp) && rp.slice(0, 3).every(Number.isFinite)) np.setFrame?.(rp[5]); // Cube Planets: the 6th value is the frame (0-23; missing = upright); only a world with gravityAt reads it
      else np.pos.copy(game.spawnPoint);
      if (np.collides(np.pos)) np.pos.copy(game.spawnPoint);
      return true;
    },

    // Every frame: morning wakes you up (never in the middle of a battle or a duel invite); one-time hints.
    // T38b: the host's trip decides for a guest (follow ask in main, come back when the host does).
    update() {
      if (game.place !== MAIN && game.mp?.role !== 'guest' && !busy && game.player.onGround) lastGround = [game.player.pos.x, game.player.pos.y, game.player.pos.z];
      if (busy || following || game.inBattle || game.duels?.incoming || !game.started) return;
      if (game.mp?.role === 'guest' && !game.friendGames?.tripping) { // (a game's own trip to Playland and back goes by itself)
        const a = game.mp.hostAvatar, hp = hostPlace();
        if (a && (a.place || 'main') !== seenHost) { seenHost = a.place || 'main'; offered = false; }
        if (a && game.place !== MAIN && hp !== game.place) { // T40: the host is not here any more
          const up = realmOf(game.place)?.parent, hd = realmOf(hp);
          if (!(hd?.parent && hd.parent === game.place)) { self.leave('friend', { home: !(up && hp && (hp === up || hd?.parent === up)) }); return; } // up when the host is in my parent or a sibling
        }
        if (!hp && followBox && game.ui.asked === followBox) { game.ui.closeAsk?.(); followBox = null; } // the host is back: the question is old
        if (a && hp && hp !== game.place && !offered && (game.place === MAIN || realmOf(hp)?.parent === game.place) && !game.hideSeek?.active && !game.friendGames?.active && !game.ui.asking) self.offerFollow();
      }
      if (game.place === MAIN) return;
      if (game.world.realm?.morning && !isNight(game.time)) { self.leave('morning'); return; }
      const p = game.player;
      if (!game.world.isles) return; // T38a: the hints below are the Dream's
      if (p.onBounce && !told.pad) { told.pad = true; game.ui.toast('A bounce block! Jump on it to fly up high. Boing!'); }
      else if (p.pos.y < 3 && p.onGround && !told.sea) { told.sea = true; game.ui.toast('You fell into the cloud sea! Find a bounce block to jump back up.'); }
    },
    // The player just launched from a Bounce Block (main.js).
    onBounce() { if (!told.steer && game.place !== MAIN) { told.steer = true; game.ui.toast('Steer while you fly to land on the next island!'); } },

    // Where to go next in this realm (see routeOf): the island you are on, and the next pad.
    route(p, isleId, entrance) { return game.world?.isles ? routeOf(game.world, p, isleId, entrance) : null; },
    // The realm's own guide arrow when no realm gym is left: to the home island, then the Wake Stone.
    aim(p) {
      const w = game.world, wake = w?.wake;
      if (w?.realm?.parent && w.realm.crewAim !== false && game.bosses?.crewAim) { const c = game.bosses.crewAim(p); if (c) return c; } // owner 2026-10-27: the Boss waits for his helpers (crewAim: false = the terrain's own aim knows them: Cube Planets)
      if (w?.realm?.liveAim) { const live = game.gymLive?.of?.(w.realm.liveAim)?.aim?.(p); if (live) return live; } // owner 2026-12-05: a live part points first (Wobbleland: Mossback's glowing thorn)
      const own = TERRAIN_AIMS[w?.realm?.terrain]?.(w, p, game); // T38a
      if (own) return own;
      if (w?.realm?.parent && (w.bosses?.length || w.doors?.length)) return game.gymLive?.aim?.(p) ?? pictureAim(w, p, { stars: game.stars, via: self.via }); // T40: a live part (a race) may point the arrow first
      if (!wake) return null;
      const r = routeOf(w, p, w.isles?.home ?? 'home');
      if (!r || r.kind === 'here') return { x: wake[0] + 0.5, z: wake[2] + 0.5, text: (a, d) => `${a} Wake Stone · ${d} m` };
      return { x: r.x, z: r.z, text: (a, d) => (r.kind === 'sea' ? `Bounce back up! ${a} ${d}m` : r.kind === 'jump' ? `Jump! Then fly this way ${a}` : r.kind === 'air' ? `Fly this way ${a}` : `Bounce to the next island ${a} ${d}m`) };
    },
    // realmVersions for a save: every realm's version (missing in a save = 1).
    versions() { return Object.fromEntries(Object.values(REALMS).map(r => [r.id, r.version ?? 1])); },

    // The title screen / a new game: forget everything.
    reset() { stash = null; busy = false; following = false; offered = false; followBox = null; seenHost = null; lastGround = null; told = {}; game.place = MAIN; hide(); },
  };
  game.place = MAIN;
  game.realmEdits = {};
  return self;
}

// T41: edits made on a map of size `from` ([W, D]) moved to a map of size `to` that has the same x / z for every old cell (a realm that
// grew east or south): the index of a block is x + W * (z + D * y). Cells that fall outside the new map are dropped. Pure.
export function convertRealmEdits(list, from, to) {
  if (!Array.isArray(list)) return [];
  const [w, d] = from, [W, D] = to, out = [];
  for (const e of list) {
    if (!Array.isArray(e) || !Number.isInteger(e[0]) || e[0] < 0) continue;
    const i = e[0], x = i % w, z = Math.floor(i / w) % d, y = Math.floor(i / (w * d));
    if (x < W && z < D && y < 48) out.push([x + W * (z + D * y), e[1]]);
  }
  return out;
}

// realmEdits from a save: only known realms, only [index, block] pairs of whole numbers. T35: a realm's list is dropped
// when the save was made in another version of that realm (versions[id], missing = 1; the Dream is version 2).
export function cleanRealmEdits(saved, versions) {
  const out = {};
  if (!saved || typeof saved !== 'object') return out;
  for (const [id, list] of Object.entries(saved)) {
    const def = realmOf(id);
    if (!def || !Array.isArray(list)) continue;
    const v = versions?.[id] ?? 1;
    let edits = list;
    if (v !== (def.version ?? 1) && !def.sameCells?.includes(v)) { // another version: dropped, unless the def says how to convert that one (T41: the Pirate Seas grew east) or its cells did not move (T42: sameCells)
      const from = def.convert?.[v];
      if (!from) continue;
      edits = convertRealmEdits(list, from, def.size);
      if (def.keepEdit) { const [W, D] = def.size; edits = edits.filter(e => !Array.isArray(e) || !Number.isInteger(e[0]) || def.keepEdit(e[0] % W, Math.floor(e[0] / (W * D)), Math.floor(e[0] / W) % D)); } // (overnight 2026-12-05: cells whose place moved away)
    }
    const max = def.size[0] * def.size[1] * 48;
    out[id] = edits.filter(e => Array.isArray(e) && Number.isInteger(e[0]) && Number.isInteger(e[1]) && e[0] >= 0 && e[0] < max && e[1] >= 0 && e[1] < 256);
  }
  return out;
}

// T40: a saved return spot: 3 finite numbers (yaw and pitch default to 0), else null.
function validRet(r) { return Array.isArray(r) && r.length >= 3 && r.slice(0, 3).every(Number.isFinite); }
function cleanRet(r) { return validRet(r) ? [r[0], r[1], r[2], Number.isFinite(r[3]) ? r[3] : 0, Number.isFinite(r[4]) ? r[4] : 0] : null; }
// T40: a saved `via`: a PICTURE_WORLDS id whose realm is `realm`, else null.
function cleanVia(v, realm) { return PICTURE_WORLDS.some(w => w.id === v && w.realm === realm) ? v : null; }
