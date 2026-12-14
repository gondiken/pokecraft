# Crafting: the Wizard's Workshop (plan v3, 2026-12-11; first part built; second batch built 2026-12-13)

## 0. Decided and built (v3, 2026-12-11 night)

The owner's answers: "By throw cubes, I really meant unique capture cubes. like the ones we can design ourselves. I don't like the idea
of aiming and throwing cubes to move first. not sure about treats either. keep it as an open item, but don't build that ... I like the
idea of picture world blocks for home ... let's start building the mechanism + custom capture cubes and picture world blocks", then
"yeah great, go for it with your suggestions". So section 5's aiming Throw Cube is **not** built, the cauldron's Treats (section 6) stay an
**open item, not built**, and these suggestions were accepted and built:

- **The workbench** stands under a cloth at Inkpot Camp (`src/workshoplive.js`, a Wobbleland piece). Holding paint, "Look!" there = the
  Wizard's lesson (he hands you 1 gold, the panel opens on a first cube); the first cube made finishes it. After that the workshop opens
  anywhere from the pause screen's More (`#workshop-btn`), and "Workshop!" at the bench.
- **The pouch** (`src/craftcore.js`, save field `craft`): red / yellow / blue paint (5 from a cleared patch in the colour of its freed
  creature, 1 from a popped scribble bug), gold (natural gold ore in your own world, only after the lesson) and a souvenir per Picture
  World (1 per for-fun round, 3 per Boss win; once, 3 for each star you already held).
- **Scribble bugs come back**: after the lesson, every cleared patch has 2 bugs again each time you come to Wobbleland (no day counter
  exists, so "each visit" instead of "once a game day").
- **Your own Capture Cubes** (`src/cubelook.js`, `src/workshop.js`): top, bottom and band colours (white, black, grey free; the others
  need the paints that mix them, the Wizard's Tower's mixing rule), a pattern and a sticker (shapes, or your guardian's face). One make
  = 1 gold + 1 paint per colour = 3 cubes. Up to 6 designs; you pick the one you throw. A look only: catching is exactly as before. A
  caught creature remembers its cube (`c.cube`: its card shows it, it pops out of it in battle, a trade keeps it). Plain cubes stay free.
- **Picture World blocks for home**: Castle Hedge, Mirror Pane, Foam, Star Grass, Trampoline, Bounce Block and the 13 worlds' wools,
  made from souvenirs (+ paint for some). They are `limited` blocks (`blocks.js` `CRAFTED_BLOCKS`, `crafted: true`): only in your own
  world, never in a gym or a realm; a placed one breaks back into your bag (`world.js` `editAllowed`). No new block ids.
- Test: spec `workshop` (`WORKSHOP_ONLY=rules|unlock|design|battle|blocks|ipad|old`), screenshots in `plans/crafting/`.

Not built yet: more recipes later (sections 6-7 left-overs), Treats.


**v2, after the owner's first read (2026-12-11):** "ignore gift cubes. throw cubes sound cool, not sure what you mean by picture world
blocks to build with at home. not sure about those tricky toys, because that could be quite difficult to manage in other worlds. looking
at cauldron too, it could get really tricky because it could help us cheat our way in the rest of the game. while I like cauldron idea, we
need to be very careful. you need to plan better also what can be crafted."

So this version starts from **one rule** (section 1), checks **every idea against every kind of challenge in the game** (sections 2 and
3), and only then lists what can be made (sections 4-7). Gift Cubes, the toys and every potion that changes how you move or fight are out.

Builds on: `STORY.md` chapter 3 ("**His workshop:** he teaches you to make things yourself, like Capture Cubes"), `ROADMAP.md` chapter 3
(simple crafting; the owner's **Mixing** idea of 2026-10-28), the backlog ("gold -> Capture Cubes", "bouncy blocks you place") and
`plans/chapter3-world.md` section 9 (the workshop at Inkpot Camp, paint drops from cleared patches, `wizardtower.js` `mixPaint`). Open
questions are marked **(Q n)** and listed in section 11.

## 0b. The second batch (owner 2026-12-13, built overnight)

Alper picked recipes 1, 2, 3, 5 and 6 from the options list, and reshaped 7 (treats). He said no to 4 (fireworks). Everything is a
look only, so the rule in section 1 still holds: nothing made here helps you past a challenge.

**1. Cube finishes.** A design can have a finish: Glitter (1 🪙), Glow (🟡 🔵), Gold (2 🪙, gold band and rim) or Rainbow (🔴 🟡 🔵).
It is part of the design (`finish`, ids append-only). A design without one keeps its old fields and key, so old cubes stay the same.
A creature caught in one of your cubes now pops out of it in a burst of the cube's colours (`cubelook.js makeBurst`). A finished cube
gives a bigger burst in its finish's colours.

**3. More home blocks.** 33 more blocks, all existing Picture World ids (no ids are left): Giant House (cookie, wallpaper, cupboard),
Pirate Seas (ship planks, deck, palm log and leaves, shell sand), Race Track (chequer, tyre wall), Ball Stadium (court floor, seat,
pitch grass), Portal House (swirl stone, paint, cloud, glow puff), Funfair (candy stripe, fair lights, fair floor), Surprise Party
(gift wrap, party floor, present, cake), Sketchbook (blank page, pencil line, rings), Sunken City (brick, mosaic, column, glow coral),
Bubble Well (fizzy wall), Cube Planets (planet rock). Each costs 1 souvenir of its world, plus a paint drop for the colourful ones.
The Blocks tab now groups them by world. They are only in the build list (`BUILDABLE`), not in `PLACEABLE`. Before this,
PR #4's blocks leaked into the build missions' wool list and into the specs' "cannot be built with" checks.

**2. Accessories** (`creaturelook.js`). There are 10, each made from 2 souvenirs of its world, and once made you keep it:
Crown (Castle), Pirate hat, Party hat, Bow (Funfair), Top hat (Mirror), Sports cap (Stadium), Chef hat (Giant House),
Propeller cap (Portal, it spins), Flower crown (Sketchbook) and Bandana (Race Track). The Dress up tab puts one on a team creature
(`c.wear`). It sits on the head, sized to it, and nods with it. It shows everywhere the creature is drawn: battles, riding,
being it, photos, cards, the scribble fight and statues. A trade keeps it, cleaned.

**5. Statues** (`statues.js`). In the Statues tab, pick a team creature. A stone statue costs 1 🪙 and a gold one costs 3 🪙. It
stands 3 blocks in front of you on a plinth, in your own world only. It can't go in a gym, a realm, underground or a friend's
world, and you can have at most 24. It is a model, not blocks: you walk through it and it is never sent to friends. You can take
a statue down in the tab.

**6. Photo places.** 13 Picture World backdrops for photo mode, each made from 2 souvenirs of its world (`craft.backdrops`).
Photo mode lists only the places you have made, plus a dim "🧪 More places" button. Each place is built from its world's own
blocks; the Pirate Seas has a beach with palms.

**7. Treats** (`treats.js`, `creatures.js treatStep`). Alper's rule: a treat brings a REGULAR creature in a different colour, and
it still follows its own rules. How it works:
- You make a treat in one of 8 colours (its paint) and put it down outside in your own world.
- Every 2 s, for up to 60 s, the game makes an ordinary spawn try 3-7 blocks from the bowl. It uses the usual table of that place
  and its time and conditions, so only a creature that can appear there at that moment comes.
- The creature that comes has its usual species, stats, level rules and Book entry. Only its colour is the treat's (`c.tint`).
  It keeps that colour when you catch it.
- If nobody comes, you keep the treat. The treat leaves the pouch only once it is eaten, so a reload never loses one.

**Tests:** spec `workshop`, parts `recipes|finish|dress|statues|photo|treats|ipad2` (real clicks, the iPad, reloads, a real visitor
caught). Previews of every accessory and colour are made by `tests/crafting-preview.mjs` -> `plans/crafting/preview-*.png`.

**My guesses (Alper can change them):**
- The costs.
- Dress up and statues are only for creatures in your team, not the box.
- Treats work only in the main world.
- A statue has no colour (stone or gold), but it keeps its accessory.

## 1. The rule: crafting never helps you past a challenge

A crafted thing may only touch three things:

1. **Collecting creatures in the open world** (finding and catching wild creatures: the Book),
2. **Building at home** (in the main world, where you can already build anything),
3. **Making things yourself** (the workshop itself is the fun).

It may **never**:

- change how you or your creature **moves, jumps, flies, swims, sees or reaches** (that is what every skill place, Picture World and
  Wobbleland ability place tests);
- change a **battle's numbers** or a **scribble fight** (no heals, no boosts, no extra moves);
- work **inside a challenge**: a Picture World, the Swirl, a gym's box, the Champion's Tower, the Wizard's Tower, Wobbleland's ability
  places, the Practice Book or a scribble ring;
- **make a reward that something else gives**: badges, stars, keys, gems (a Treasure home needs 15 *mined* gems), mission blocks (Star
  Block, Rainbow Brick, Giant Trophy: only from Champion missions), creatures from conditions (night, golden hour, homes, friends,
  perches, Picture Worlds, Wobbleland).

Every candidate below is checked against this rule before it is planned, and the spec gets a `nocheat` part that tries each crafted thing
in each kind of challenge (section 9).

## 2. Where the challenges are (what a crafted thing could break)

| Challenge | What it tests | What would break it |
| --- | --- | --- |
| Gyms, the Tower, rematches | battles; some gyms' climbs (Cloud, Saucer), sneaking (Dojo), parkour (Course) | battle boosts, movement, placing blocks in a gym (already refused: `protect`) |
| Picture Worlds (13) | aim, timing, dexterity per world; the owner's "naive kid must fail" bots | movement, extra light, anything placed or carried in (they are locked keeps) |
| The Wizard's Tower | painting puzzles; the hardest battle | battle boosts, paint for free |
| Wobbleland: ability places, journeys, the Practice Book | one ability with skill each; no shortcut ("fliers stop at the cloud ceiling", "nobody builds") | movement, light in Glowcap Caves (darkness is its twist), anything that does an ability's job |
| Scribble fights | dodging, timing, kinds | heals, boosts, light (the `Dark` rule) |
| Collecting | finding creatures (biomes, conditions, rare ones) | making rare or conditioned creatures common |
| Homes | building rooms; 15 mined gems for a Treasure home | making gems |
| Missions | building, finding treasure, rare blocks as rewards | making mission blocks |

## 3. Every idea, checked

| Idea | Verdict | Why |
| --- | --- | --- |
| Capture Cubes (gold + paint) | **in** | the story's lesson; cubes are plentiful, so it changes nothing (Q 4) |
| **Throw Cube** | **in** | the owner liked it; it only changes how a wild battle *starts*, and only in the open world (section 5) |
| **Treats** from the cauldron (call a common creature) | **in, with limits** | collecting only; conditioned and rare creatures never come to a treat (section 6) |
| **Home blocks** from the Picture Worlds | **in, main world only** | you can already build a pillar to anywhere in the main world, and every gym and the Tower refuse placed blocks (section 7) |
| Gift Cube | out | the owner (2026-12-11) |
| Toys (bubble wand, pencil, kite, lantern) | out | the owner: hard to manage in other worlds; each would be a shortcut somewhere |
| Bouncy / feather / zoom potions | out | movement: they would climb Fizz Ledges, the Drip Tower, sky gyms |
| Glow potion | out | Glowcap Caves' darkness and the `Dark` fight rule are challenges |
| Heal / boost potions | out | battle numbers (and a duel `VERSION` bump) |
| A "buddy" potion (your lead creature walks beside you) | **maybe, later** | looks only; but it is better as a plain feature than a potion (Q 7) |
| Crafted gems | out | a Treasure home needs mined gems |
| Crafted mission blocks | out | missions' rewards |
| Crafted Wobbleland coloured blocks | out | they are a shader look, not blocks; a new block needs an id and **all 256 are taken** |
| Creature statues / a trophy shelf at home | **idea for later** | looks only, but needs a new "objects at home" system (Q 8) |

## 4. The workshop and how it unlocks

**Where:** the Wizard's workbench and a cauldron over the campfire at **Inkpot Camp** (Wobbleland), the place the Wizard lives now.
Both are models (no block ids). After the lesson the workbench is also a panel you can open anywhere outside a challenge (pause screen,
More, 🧪 Workshop); the cauldron only at the Camp **(Q 1)**.

**Unlock, naturally after chapter 2** (Wobbleland exists only for the Wizard's Ally, and so does its paint):

1. Before you are the Ally: nothing, no button, no tab.
2. First visit to the Camp: the bench and the cauldron stand under a cloth. Tap: "My workshop! It's a mess. Bring me some colour."
3. Your first cleared scribble patch splashes **paint drops** of its colour (a little burst flies into you; a 🎨 chip counts up).
4. **The lesson** (about 30 s): the cloth comes off, the Wizard gives you one gold nugget so nobody is stuck, you lay gold and paint on
   the board, **3 Capture Cubes** pop out. The 🧪 Workshop tab appears in the Book; from now on gold ore also drops a nugget.
5. The first time you have paint of two colours, he calls you to the cauldron ("Two colours! Let's mix.") and you make your first treat.

Old saves: an Ally who already cleared patches gets the lesson on their next visit to the Camp.

**The workbench board:** the tower's 3 x 3 canvas, with the same taps (tap a thing in your pouch, tap a square). The shape is the
recipe: things laid out roughly the shape of what you make (a cube = gold round a drop of paint). Known recipes show faintly to copy;
**Make again** (and x5) after the first time. A right shape you were never told still works and its page pops into the Book.

**The things you collect (the pouch, save field `craft.pouch`)**, kept small:

| Thing | Where from |
| --- | --- |
| 🔴 🟡 🔵 **Paint drops** (only the three primaries; the rest are mixed) | a cleared patch splashes 5 of its colour the first time; a popped scribble bug 1; the bugs come back round cleared patches once a game day **(Q 2)** |
| 🪙 **Gold nugget** | breaking natural gold ore (always 1; its old 35 % Capture Cube chance stays) |
| 🎁 **Souvenirs** (one kind per Picture World: a horseshoe, a mirror shard, a bar of soap...) | winning a round of that world's game **for fun** after its star (1), or its Boss rematch (3) **(Q 3)**; used only for that world's home block |

## 5. The Throw Cube

**What:** a Capture Cube you throw at a wild creature **in the world**, before any battle. Today you start a wild battle by walking into
a creature or pressing E next to it; several kinds make that their little game (a Ninja creature blinks away if you rush it, a Parkour one
hops away, a Racer dashes, a Portal one pops off, a Tiny one peeks and hides). A Throw Cube is a second way in, and **an aim skill**.

**How it plays:**
- Hold a Throw Cube in the hotbar's last slot (the Throw Cube icon, `x n`). The big button says **Throw!** while a wild creature is within
  `THROW.reach` (about 12 blocks) and in front of you.
- Hold and let go, like the Pirate Seas' cannons and the Ball Stadium's kicks: the longer you hold, the further it flies; it flies in a
  real arc from your hand, the way you look (white dots show the arc while you hold, only for the first few throws **(Q 5)**).
- **Hit** (the cube touches the creature's body): the cube bursts open round it, the battle starts, and **the creature is too surprised
  to run, and you move first in round 1** (the Shadow Dojo's sneak attack rule, `surprise: true`, already in battle.js). Nothing else in
  the battle changes: the catch chance is the usual one.
- **Miss:** the cube bounces and rolls; it is not lost (walk over it to pick it up, or it pops back into your hand after 3 s). Creatures
  that notice things (the gaits above) react to a miss as if you had rushed them, so a careless throw scares a shy one off.
- Moving creatures are the hard part: a wanderer walks on while the cube flies, a Racer dashes, a hopper hops. Easy to understand
  (aim, throw), hard to master (leading a moving target from far away).

**Where:** anywhere with wild creatures in the open: the main world, the Dream, the Swirl's open decks and Wobbleland's open land. **Never**
in a gym box, at people (trainers, leaders, Bosses, crews, the Wizard: the button never says Throw! at them), in a scribble ring, or at a
creature that belongs to a game (Orbikits, Glowfish, Gloomies, scribble bugs, Camp friends).
A disguised Camo creature hit by a Throw Cube is revealed and surprised (a reward for spotting it).

**Made from:** 1 gold nugget + 1 paint drop -> 2 Throw Cubes (a plain cube is 1 gold + 1 paint -> 3, so a throw costs a little more).

**Cheat check:** it gives no new creature (only those already there), no battle number, no movement; it trades one small skill (walking
up slowly) for another (aiming). The surprise only gives the first move in a *wild* battle.

## 6. The cauldron: Treats

The owner likes the cauldron but it must not help cheat. So the cauldron makes **one kind of thing: Treats** that call a wild creature to
you. It never makes anything for you or your team.

**The one rule a child already knows:** the cauldron's colour is the mix of the paint drops you put in, exactly the tower's floor-3
mixing (`mixPaint`: red + yellow = orange, yellow + blue = green, red + blue = purple, all three = brown). **The treat's colour decides
which creatures like it.**

**Making one (about 10 s):** tap up to three paint drops in; each plops in and the brew changes colour at once. **Stir** in circles (stick,
mouse or finger); the bubbles climb from dull to bright. **Pour!** any time after one full swirl gives the treat; **pour when the bubbles
sparkle gold** and it is a **perfect treat** (below). Never fails. Bots prove it: mashing Pour or stirring wildly is perfect under 10 % of
the time, a steady stirrer who pours at the sparkle always, at 60 and 20 fps; Easy / Hard widen or narrow the sparkle (`kindHelp` /
`Difficulty`).

**Using one:** in the main world, put it down (the big button: **Put treat**) where you stand: a little bowl, a model, never a block. Within
about 30 s a wild creature that likes that colour comes from the edge of view, sniffs, and eats it (then it is a normal wild creature:
battle it, catch it, throw a cube at it, or leave it). One treat down at a time; walking 30 blocks away takes it back into your pouch.

**Who comes (the limits):**
- only a creature that **already spawns at that spot** by the normal biome tables (`SPAWNS[biome]`), at its normal level;
- **never** one with a condition (night, dawn / dusk golden hour, evening, a friend near, perches, homes, nooks), a Picture World or
  Wobbleland creature, a "big evolved form after you got further" (`wildafter`), or the legendary;
- only in the main world (not in the Dream, the Swirl, a Picture World or Wobbleland), outside every gym box and the Tower;
- **colour -> types:** each main-world type likes exactly one of the seven colours (a data table `TREAT_TYPES`, chosen by the type's own
  colour: red likes Fire, blue likes Water and Ice, green likes Grass and Bug, and so on); if no type of that colour spawns here: "Nobody
  here likes purple", and the treat stays in your pouch.
- **A perfect treat** brings, if it can, a creature of that colour **you have not caught yet** (the Book's Caught list); otherwise any.

**Cheat check:** it never makes a rare or conditioned creature common, never works where a challenge is, and the creature it calls is an
ordinary wild one at its ordinary level. What it changes on purpose: filling the Book's common creatures is quicker for a child who is
missing one type **(Q 6)**.

**The Book:** the Workshop tab shows the seven colour swatches; tap one to see the types that like it (with the type chips the Book already
has), and a ✓ on each type whose common creatures you have all caught.

## 7. Home blocks from the Picture Worlds

**What it means:** each Picture World has blocks you only see there, like the Mirror Palace's mirror glass, the Castle's hedge, the
Funfair's trampoline, the Bubble Well's foam and Cube Planets' star grass. Today you cannot build with them; you can only look. The
workbench lets you make **a few of that world's blocks** from its souvenir and paint, and **place them in the main world**, where you
already build: your home, your own castle with a hedge maze, a mirror room, a trampoline park.

| Block | Made from | At home |
| --- | --- | --- |
| Hedge x8 | 1 horseshoe + 2 green | a leafy wall: build your own maze |
| Mirror Pane x4 | 1 mirror shard + 1 yellow | a shiny glass block (only a look; it bounces light only in the Gallery's game) |
| Foam x8 | 1 bar of soap + 1 blue | a soft white block |
| Star Grass x8 | 1 stardust + 1 green | a starry grass block |
| Trampoline x2 | 1 candyfloss + 1 red | hold Jump to bounce higher |
| Bounce Block x4 | 1 swirl spark + 1 green | jump on it to launch (the Dream's block) |
| that world's wool x8 (13 colours) | 1 souvenir + 1 paint | the Picture Worlds' wool colours |

They are `limited` blocks (the T20 rule: a count, `x n` in the Blocks panel, "Make more in the Workshop!"), **placeable only in the main
world** (`editAllowed` already refuses every edit in the Picture Worlds, the Swirl, Wobbleland, every gym and the Tower).

**Cheat check:** the only ones that move you are the Trampoline and the Bounce Block. In the main world a child can already build a pillar
of dirt to any height (sky gyms are *meant* to be reached by a pillar on their pad), and every gym box refuses placed blocks, so they
add fun, not a shortcut. Each block must be checked to behave the same outside its own world (the spec places each and tests it).

**No new block ids:** the world stores one byte per block and all 256 ids are taken, so the workshop makes only blocks that exist. (A
two-byte world would free more, but it is a big task of its own.)

## 8. What does not change

No `WORLD_VERSION` bump (the bench, cauldron and treat bowls are models), no duel `VERSION` bump (no battle items), no change inside any
challenge. Before the Wizard's Ally nothing is different. Capture Cubes from gold ore, chests and battles work as before.

## 9. How to build it

| File | What |
| --- | --- |
| `src/craftcore.js` | Pure: `THINGS` (append-only ids), `Pouch`, `RECIPES` / `addRecipe({ id, station, shape, makes })` (append-only), `matchShape(board)`, `loadCraft` / `cleanCraft`; save field **`craft`** = `{ pouch, known, lesson }` |
| `src/treats.js` | Pure: `TREAT_TYPES` (colour -> types), `treatColour(drops)` = `mixPaint`, `Stir` (the stir's clock, `sparkleAt`, `pour` -> `{ perfect }`, 1/120 s sub-steps), `treatCandidates(world, pos, colour, caught, perfect)` (only unconditioned `SPAWNS` entries of that biome; never `wildafter`, never legendary) |
| `src/throwcube.js` | Pure: `THROW` (reach, hold -> speed, gravity, body radius), `throwArc`, `hitOf(arc, creatures)`; `canThrowAt(game, wild)` (the "never" list of section 5 as data) |
| `src/workshop.js` | `createWorkshop(game, { save })` -> `game.workshop`: the `#workshop` panel (board, pouch, Make again; the cauldron view), the lesson, the paint chip, the Book's 🧪 tab |
| wobblelive.js `Workshop` piece | the Camp's bench, cauldron, cloth, the Wizard's lines |
| Hooks | `breakBlock` (gold), `scribble.js` `onWin` and the bug pop (paint), `ForFun` / Boss rematch wins (souvenirs), creatures.js (a treat's caller; a thrown cube's hit -> `startBattle({ surprise: true })`), blocks.js `PLACEABLE` (the limited home blocks) |

**Tests:** spec `workshop`: `rules` (Node: shapes, pouch, save cleaning, `tests/stirbots.mjs`, `tests/throwbots.mjs`: a kid throwing
straight at a moving creature from far misses most, leading it hits; 60 / 20 fps), `unlock` (a non-Ally sees nothing; the cloth, the drops,
the lesson with real keys), `bench`, `treats` (only unconditioned creatures come; a perfect treat brings an uncaught one; refused in every
place but the main world), `throw` (real keys and the iPad: hit, miss, a surprised first move; never at people or game creatures),
`blocks` (each home block placed and working in the main world, refused elsewhere), **`nocheat`** (every crafted thing tried in a Picture
World, the Swirl, a gym box, the Tower, the Wizard's Tower, a Wobbleland ability place, the Practice Book, a scribble ring: nothing
happens), `old`, `ipad`.

## 10. Build order (each one session)

1. **The pouch and the lesson:** `craftcore.js`, paint drops, gold nuggets, the Camp's bench, the lesson, Capture Cubes, the Book tab.
2. **The Throw Cube** (with its bots and the iPad).
3. **The cauldron and Treats** (with the stir bots and the `nocheat` part).
4. **Souvenirs and home blocks.**

Eggs are planned in their own thread; a recipe or two may come from there later (one registry entry each).

## 11. Questions for the owner

1. **Workbench anywhere?** Proposed: after the lesson, a panel you open anywhere outside a challenge; the cauldron only at the Camp. Or
   both only at the Camp?
2. **Paint once every patch is cleared:** the scribble bugs come back round cleared patches once a game day (proposed), or something else?
3. **Souvenirs:** OK that a for-fun round of a Picture World gives one souvenir and a Boss rematch three? (Nothing else in the world
   changes.)
4. **Capture Cubes:** does your son ever run short? If not, the plain cube is only the lesson.
5. **Throw Cube's aim dots:** show the arc's white dots only for the first few throws (proposed), always, or never?
6. **Treats** make the Book's common creatures quicker to find (never rare ones). Is that welcome, or too much help?
7. **A buddy** (your lead creature walking beside you, looks only): wanted as its own small feature?
8. **Later idea:** creature statues or a trophy shelf at home (looks only, needs a new "things at home" system). Interested?
