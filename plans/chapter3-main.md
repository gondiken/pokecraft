# Chapter 3's main game: the Practice Pages, the bigger page, and regions as journeys (owner 2026-12-05)

Owner 2026-12-05: "it's time to start building the actual chapter 3, with the new areas, spaces, etc. the test games area is like the lab
part of half life portal games, where we learned practicing. maybe we can move areas a bit around to keep that space separate, so that
the ice area, the cave, etc that we already did are clearly part of the main game. and part of the main game should expand now with the
new areas that'll be uniquely challenging that'd be managed with the different abilities of creatures".

Read with: `plans/chapter3-abilities-build.md` section 10 (what we learned per ability: **skill, not one press**; the game matches the
ability's meaning; conditional, not everywhere; show, don't map; one aim rule) and `plans/chapter3-world.md` (Wobbleland, the patches,
the fight, places that change a fight).

## 0. Decided with the owner (2026-12-05)

| Question | Decision |
| --- | --- |
| Where do the ability places go? | **A fenced corner of Wobbleland** (not a page of their own) |
| How does the main game grow? | "**Fit as much as possible in Wobbleland**, and I'm also ok to grow Wobbleland unless the performance in the tablet suffers. You can use sky / caves if it opens up more space, but ultimately, if the iPad will struggle, that's the most important restriction and then yes, we should do new pages (hopefully each holding at least a few areas)" |
| What is a new region's challenge? | **A mixed journey**: a route that needs 3-5 different abilities in a row, so you swap creatures on the way and plan your team of three; plus its scribble patches |

## 1. Built this session

### The map now (x east, z south; one character = 16 blocks)

```
 x 0                       224                     352
 z 0 +------------------------+-----------------------+
     | PRACTICE PAGES (lab)   |                       |
     |  every ability place   |                       |
  72 |=====+..............+===|   BLANK PAGE          |
     | Slip|  (lab middle) |Glow|   (new land: the     |
 134 | -py |===gate===gate=|cap |    regions to come)  |
     | Lake|  Puddle Meadow|Caves                     |
     |     |  Inkpot Camp  |    |                      |
 224 +-----+---------------+----+                      |
     |   BLANK PAGE (new land)                         |
 304 +-------------------------------------------------+
```

- **The page grew** from 224 x 224 to **352 x 304** (`wobbleland.js` `PAGE`), east and south only, so **no old block moved**:
  `tests/wobblecheck.mjs` hashes the first 224 x 224 against the generator before the growth (fence and gate cells left out). Every old
  place keeps its coordinates (they are pinned to `SIZE` = 224, the first page). The realm is **version 2** with `convert: { 1: [224, 224] }`,
  so an opened chest stays open and a saved spot stays where it was.
- **The new land is a Blank Page**: flat, the Sketchbook's ruled paper (`B.DO_PAPER`), region `blank` ("still being drawn" once).
- **The Practice Pages** (region `lab`): exactly the old "Bumpy Hills" cells, i.e. the north band (z 0..71) and the middle between the lake
  and the caves (x 62..163, z 72..133): every ability skill place (Drip Tower, Sluice Gate, Burrow Run, Goat Lane, Glass Maze, ...).
  - **In colour** (`wobblelook.js`: `bright.add('lab')`): the Scribble never got there, so one look says it is another place.
  - **Fenced** (`practiceFence`): white paper pickets two high, a log post every six, built last and only into air (a place on the line
    keeps its blocks). **Eight gates** (`GATES`) under rainbow arches, each with a clear straight walk 12 in and 4 out (checked).
  - Walking in: "📓 The Practice Pages! Try your creatures' abilities here." (at most once a minute), out: "🖍️ Back in Wobbleland."; the
    chip says 📓 Practice Pages there; "Where to go" has a 📓 row to the nearest gate.
  - **The guide arrow never points into the fence** (`aroundLab`): inside, it follows a flow field from the gates over the walkable cells
    (`labFlow`, round the places' buildings) and goes straight through the gate you stand on; outside, if the straight way crosses the
    Practice Pages it goes round an outer corner. Checked: the arrow-following kid still clears all 20 patches with 0 stuck steps, and
    kids starting at six spots deep inside get out by the arrow alone.
- **Left in the main game on purpose** (the owner 2026-11-29: "one rule per ability, the same everywhere"): the small natural spots that sit in
  the meadow, the lake and the caves (mounds 5-6, pencil house 2, ice huts 1-2, cloud 4) and **Mossback and the Ink Marsh** on the Glowcap
  hill: they are the world, not the lab. The wizard's line after the caves now says he is drawing more land east and south.

### Performance (`node tests/perf.mjs 1 --realm=wobble`, software WebGL, same machine; compare runs, not absolute numbers)

| | main world 288 x 368 | Wobbleland before (224 x 224) | Wobbleland now (352 x 304) |
| --- | --- | --- | --- |
| generate + mesh (desktop / iPad profile) | 985 / 1046 ms | 387 / 442 ms | 594 / 600 ms |
| enter (desktop / iPad) | | 651 / 805 ms | 857 / 1169 ms |
| chunks / vertices / GPU | 414 / 1.69 M / 61 MB | 196 / 0.58 M / 21 MB | 418 / 0.83 M / 30 MB |
| fps at the arrival (desktop / iPad) | 19.7 / 11.4 | 19.6 / 9.0 | 14.2 / 6.9 |

**What it showed:** load and memory grew as expected and stay well under the main world. **The frame rate at the arrival fell by about a
quarter** (desktop 19.6 -> 14.2, iPad profile 9.0 -> 6.9): the probe looks south from the Camp, where there was sky past the page's edge
and is now land, drawn by the wobble shader (per pixel). Any land there costs the same, so it is the price of growing, not of the blank
page itself. **The guard (built):** `resolution.js` now also covers Wobbleland in a `full` mode: it keeps the old pixel ratio and draws fewer
pixels only while the frames are slow (under 38 fps for 1.2 s, down x0.85 to 0.6; back up over 56 fps), so a fast iPad sees no change and
a struggling one stays playable (the Sketchbook's fix of 2026-11-23). The look spec's draw-call budget went from 400 to 410 (399 -> 403: a few
chunks of new land at the view's edges). **To try on the real iPad:** walk south of the Camp and look round; if it feels slow, say so: the
next step is a nearer fog in Wobbleland (fewer far chunks), then new pages.

Frame cost depends on how far you see (the fog, `World.cull`), not on how big the map is; a bigger page costs load time and memory. The
main world, which the iPad already runs, is the yardstick: **Wobbleland stays at or under the main world's area** (352 x 304 = 107 k
columns, the main world 106 k). Wobbleland's frames already cost more than the main world's (the wobble shader), so every new region
gets its own `perf.mjs` probe, and if the iPad struggles the next regions go on a new page (the owner's rule).

## 2. A region is a journey (the rules)

1. **One look, one line.** Each step of the way shows what it wants (a cliff, a river, a grumpy goat at a gate); the Needs card appears
   only after real tries, with "🔍 Find one".
2. **Each step = one ability with skill** (timing, aim, movement or reading), never one press. Reuse each ability's ONE rule (things.js,
   the Runs); a step is a new arrangement, not a new rule.
3. **3-5 abilities per region, over at least two creatures**: you plan your three at the Camp (the box's Filter by ability) and swap on
   the way (F). A step may take one of two abilities only when both fit its meaning (a high ledge: Climb or Fly), never "any".
4. **No shortcut** (easy to understand, hard to master): fliers stop at the cloud ceiling (`FLY_CEILING` 26) and under overhangs and roofs,
   nobody builds in Wobbleland, the naive way (run straight, mash the button, fly over) fails; bots prove it, like every skill place.
5. **A miss is never a fail**: a soft puff back to the step's start; the region keeps the steps you did (a `pw:wobble:<region>:<step>` key).
6. **The Scribble is on the way**: the region's patches stand along the route, its knot (with its Grumble) at the end; the region's
   ground twists the fights (chapter3-world.md section 6).
7. **Levels and kind help** through `wayshelp.js` (each step's own clock) from the start.
8. **Fun for two**: a friend can do a step alongside (each their own step, like the Practice Pages today); later, steps that need two.

## 3. The regions (proposal for the owner)

The space: east x 224..351 (all of z), south x 0..223 (z 224..303), the sky over them up to the cloud ceiling, and caves inside hills (as
Glowcap: a hill raised to 20 with the cave down in it; the world is 48 high, the ground at 10).

| Region | Where | The look | The journey (each step one ability) | The fight's twist |
| --- | --- | --- | --- | --- |
| **Bumpy Hills** | east, beside the Glowcap hill (x 224..351, z 150..303) | big bulgy hills, deep drops, a waterfall | **Climb** a cliff under an overhang (fliers bump the overhang) -> **Dig** through a landslide that falls back in -> **Push** a rolling boulder into a gap to stop the boulders racing down a valley -> **Zap** a fan to ride its wind up a ridge (or **Fly** a gusty gap) | high ground: a stomp reaches only its own height; Sky / Drake creatures hop two blocks |
| **Smudge Shore** | south of the Camp and the lake (x 0..223, z 224..303) | a beach where the Scribble's ink leaks into the sea; a lighthouse | **Freeze** ink waves into stepping stones in time -> **Swim** under a pier through the dark (**Glow** lights it) -> **Pass through** a smudged sea wall -> **Heal** the lighthouse keeper before the ink takes your team (the Ink Marsh's meter) | wet sand: slow; Water creatures swim at full speed in the shallows |
| **Clockwork Toytown** | north-east (x 224..351, z 0..150) | a wobbly toy town the Scribble wound up wrong: tin houses, a tram, wind-up guards | **Sneak** past wind-up guards in the streets -> **Zap** the tram's coil and ride it -> **Rewind** a toppling bridge of blocks -> **Lift** the last cog through a window into the clock -> **Charm** the grumpy gatekeeper | moving floors (conveyors carry everyone; Metal / Electric creatures grip) |
| **Windy Heights** | the sky over the east (floating isles above the clouds) | cotton isles on strings, a weather vane | reached by **Climb** (a crag) or a **Zap** fan; **Sense** hidden cloud steps -> **Sprint** tumbling cloud bridges -> **Lift** a weathervane round to turn the wind -> **Fly** with the wind | gusts push everyone; heavy creatures (Rock, Metal) stand firm |
| **The Big Knot** | the far south-east corner | the Scribble itself on the skyline, a huge tangle | the last journey: one step from every region, in a new order, and the Scribble's end (chapter 3's story: finishing its drawing) | all twists in turn |

## 4. Build order (each one session; each with naive / skilled bots, real keys, an iPad run and a perf probe)

1. **Done:** the bigger page, the Practice Pages, the arrow round them, perf measured.
2. **Bumpy Hills** (it was always next; its abilities are the owner's "certain" ones): terrain on the new land, the four steps, 6 patches and
   its knot, the guide along the route, perf probe there.
3. Smudge Shore, 4. Clockwork Toytown, 5. Windy Heights (only if the sky's draw calls allow it on the iPad), 6. The Big Knot.
Leaks into our world, flags, eggs and the workshop (STORY.md) come with or after these; they are separate plans.

## 5. Questions for the owner

1. Are these four regions and the Big Knot the right flavour? Any to swap, or an idea of the son's to put in?
2. Bumpy Hills first?
3. Should a region's knot wait until its journey is done (like a Boss's crew), or can a child fight it any time?
4. The Practice Pages stay open from the start (to practise), and their chests stay. OK?

## 6. The owner's notes after playing (2026-12-05, evening) and what came of them

| Note | Done / proposed |
| --- | --- |
| 1. "Can't the practice page be slightly smaller by making all these practice obstacles closer to each other? The blank distance is huge at times." | **Approved** ("110x110 is also fine by me"); not built yet: its own session, see "A compact Practice Book" below |
| 2. No strong opinion on which region first, or whether a knot waits for its journey; "mix & match ... whatever makes the game more fun" | **Decided:** Bumpy Hills first; fights are part of the journey, some before a step, some after, the knot at the end |
| 3. The Practice Pages should be open, "maybe it should be the first thing players go through"; the current layout (meadow and ice on one side, the lab in the middle, the cave on the other) is "a bit messy" | Goes with 1 (below) |
| 4. The Ink Marsh: "why another HP for ink? ... just use the regular HPs ... if all die, respawn at the beginning" | **Built:** the ink takes the three creatures' real HP; the one you are faints = the next takes over; all fainted = back to the mouth, rested. "Too inky to heal" is gone (a fainted healer simply cannot heal). Bots: dodging + healing in time always, a kid 0.35 s late too; healing only at the start, walking straight on, dawdling, every non-healer never |
| 5. "Team being 6 normally and 3 in this world is confusing. Should we swap between 6?" | **Decided by the owner:** "let's just make the team 3 creatures in wobbleland ... don't show those 6 at the top or in the team view at all". **Built** (`src/teamsize.js`): in Wobbleland your team IS three (the HUD and the team screen show only them; the others wait at home and come back when you leave; a catch there goes to the box once three are with you); a toast says once who came along |
| 8. "We should start building actual ideas in the ends of these places. After passing that ink marsh is again just a treasure chest? What's the point?" | **Built for the Ink Marsh:** its chest is gone; at the end a little Rubbit (the eraser bunny) is stuck grey in the Scribble's spilled ink. Heal it and keep still: its colours come back, it rubs the whole marsh out for good (no ink, no geysers, not sticky; saved) and joins you. Bots: every healer frees it, a fidgety healer and every non-healer never. **Next:** the same for the other ends (below) |
| 9. "the side panel shows their portraits with HP bars, we literally don't need this" | **Built:** the marsh's panel is gone; the HUD's team list (top left) shows the HP |
| 6. Mossback: "I tried to heal it ... saw those green dots ... nothing changed" | **Built:** the glowing thorn stays lit until healed (it used to hop on every 4 s, so you chased it round), five hearts over its shell fill one by one, the guide arrow leads a healer to the glowing thorn's side, a thump takes back only the last heal (it took all of them: "nothing changed"), a heal takes 1.3 s (it was 0.8: with a steady glow, ignoring the ring won otherwise). Bots: dodging always, a kid 0.3 s late too; standing still, ignoring the ring, circling, 0.7 s late never |
| 7. "Too many settings in the main menu ... most used: sound, difficulty, play together, resume" | **Built:** Resume, Sound, the level and ⚙️ More; More holds Photo, Effects, Main menu, the page curl, the creature camera, Be me (and the keys help) |

### A compact Practice Book (proposal for 1 and 3)

Today the Practice Pages are ~70 places spread over 224 x 72 plus the middle (x 62..163, z 72..133): about 22 000 columns, many of them
empty paper between places, and four or five copies of some (mounds 1-6, boulder caves 1-3, thickets 1-3...).

- **One station per ability idea, close together:** for each ability its skill place (Burrow Run, Glass Maze, Goat Lane...) and ONE small
  natural spot (one mound, one boulder cave, one thicket...), not three to six. About 18 skill places + 18 small spots.
- **Packed along one loop path** (like Portal's test chambers: one after another, a sign with the ability's badge at each door), 3-6
  blocks of grass between neighbours instead of 20-40 of blank paper. Estimate: it fits in about **100 x 100** (a third of today's area).
- **The first thing you meet:** the Paper Door's arrival moves to the Practice Book's gate (or the Camp stays and the Practice Book is right
  beside it), so a new player walks through a few stations first, then out through a big gate into the main game.
- **What it frees:** the north band and the middle become main-game land: Slippy Lake, the meadow and Glowcap Caves join up into one
  world (no lab between them), with room for regions without growing the page further.
- **What it costs:** every place's coordinates move (11 place files, their specs and bots); the old saves' opened chests in the lab are
  dropped once (a realm version bump), so a chest there gives its 3 Capture Cubes again. About one long session.
- **Measured 2026-12-05:** the places' boxes run from x 0 to 221 and z -2 to 208 (some natural spots sit in the meadow, the lake and on
  the new land); the sky places (Tumble Run, Echo Path, sky bridge, clock span and bridge) hang together at one height off the Cloud
  Stairs. Each place file keeps absolute coordinates, so the move needs one offset per place (a `PLACE_AT` table: every place's origin)
  rather than a blind shift of numbers. The owner's size: about 110 x 110 is fine ("you don't have to push it so hard").

### Ends with a meaning (note 8, proposals for the next sessions)

Each place should end in something that changes the world or gives you a friend, in the story's way (the Scribble greys creatures and
land; you colour them back). Ideas, one per place, each a rescue or a lasting change, never only a chest:

- **The Hurt Giant (Mossback):** a baby tortoise frozen in the Ice Fort (Burn melts it out); afterwards Mossback swims you to a new
  place (a ferry that stays), not only to a chest.
- **The Burrow Run:** a lost mole family at the end; once freed, the hill's tunnels stay open (a shortcut through the hill for good).
- **The Glass Maze / the Clock Bridge / the Goat Lane:** each frees a creature of its ability's type that then joins the chapter's
  story (it waits at the Camp and helps the Wizard), so the Camp fills up as you go.
- **Wobbleland's regions** (the real journeys) end at their knot: the knot's Grumble freed is the region's ending (already so).

### 6 creatures or 3 (proposal for 5; the owner chose 3, built)

My view: **swap between all six in Wobbleland.** Your team is the six you chose, everywhere else in the game; "the first three" is a rule a
child cannot see. Swap (F / the Place button) and 1-6 go round all six; the "Needs ..." card's 🔍 still finds one in the box. The scribble
fight keeps three on the field at once (the screen and the iPad's buttons), but they are the creature you are and the next two of your six,
and Swap in a fight goes round all six too. Cost: being.js' `squad` (3) -> the team (6), the fight's swap, the HUD's creature list in
Wobbleland, the Ink Marsh's portraits (6), bots that count on three.
