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

**Clockwork Toytown: built 2026-12-11 (first version; `src/toytown.js`, `src/toytownrun.js`, `src/toytownlive.js`, bots `tests/toytownbots.mjs`,
spec `toytown`).** On the square page's Toytown box (x 224..303, z 0..86), through the gate in its west wall from Doodle Downs. Every
step uses the ability's existing rule, nothing new to learn:
1. **Tin Street (Sneak):** a lamp soldier and two marchers on beats; three side pockets to wait in. Walking straight down it, running, a
   non-sneaker and a flier are always spotted; creeping pocket to pocket when the marcher has gone back past you gets through.
2. **The Tin Tram (Zap):** zap the coil at its stop; the charge lasts 4 s and the tram needs about 11, so zap each of the three poles as it
   comes by. Zapping once, or pressing Zap! while looking ahead, stalls it (puffed back to the stop).
3. **The Toppling Tunnel (Rewind):** four gates topple shut as you come near; Rewind! turns one back, read its hand before walking under it.
4. **The cog (Lift):** float it from its pedestal to the window and into its socket behind; a brass pendulum swings across the window on
   the cog's own clock (it starts when you lift it), so dragging it straight over always meets the weight; wait at the window and go
   right after the weight swings by. The socket opens the gatehouse.
5. **The gatekeeper (Charm):** a big grumpy goat in the gatehouse; charm it while its eyes are on you.
Then the Clock Square: the knot (patch 32, Grandtock) under the stopped clock, whose hands turn once it is free.

Bot table (8 tries each, 60 / 20 fps): sneak skilled 8/8, kid 8/8, straight / running / non-sneaker / flier 0; zap skilled 8/8, a kid
0.35 s late 8/8, once / mash / non-zapper 0; rewind skilled 8/8, kid 8/8, straight / non-rewinder 0; lift skilled 8/8, kid 8/8, straight
/ slow-straight / non-lifter 0; charm skilled 8/8, mash / pressing while it turns / non-charmer 0.

Guesses (owner, please say): the Rewind step's skill is thin (a rusher who rewinds each gate as it shuts also gets through: only
walking on without rewinding fails); the team is 3 in Wobbleland, so the five steps need box swaps ("Find one"); the gatekeeper is a
goat (Charm's grumpy kinds); the gate is open from the start (no step before it); the fight twist (moving floors) and an ending friend
are not built.

**Windy Heights: built 2026-12-11 (first version; `src/windyheights.js`, `src/windyrun.js`, `src/windylive.js`, bots `tests/windybots.mjs`,
spec `windy`).** Cotton isles at y 38 over Toytown's box (above the cloud ceiling 26 and every Toytown roof), reached from the Clock
Square. Every step again uses the ability's existing rule:
0. **Up (Climb or Zap):** the Windy Crag, a stone pillar in the Clock Square that climbers grip, and beside it a fan in the square's floor
   whose coil you zap to ride its wind up. A walker or a flier never gets up (fliers stop at the cloud ceiling).
1. **The hidden steps (Sense):** the Echo Path's hush stones (sneaksense.js), turned to run west from the crag to the Kite Isle.
2. **The tumbling bridge (Sprint):** the Tumble Run's cloud bridge (zapsprint.js) east to the Vane Isle, 34 long with five hurdles. New
   option `early`: it starts tumbling as soon as you are over it, so jumping onto it gives no lead (bunny-hopping won before that).
3. **The weathervane's arrow (Lift):** float the arrow from its plinth through the round window of the vane house, where a windmill's four
   sails turn on the arrow's own clock (liftrewind.js float stone with `boxes`, like Toytown's pendulum); wait at the window, go right
   after a sail passes, drop it in its cup. The vane turns the wind south.
4. **Ride the wind (Fly):** a snaking ribbon of wind (shown by streaks) carries a flier over the gap to the Knot Isle; outside it a flier
   sinks (it is above the cloud ceiling) and is puffed back. Done = a cloud walk over the gap, so the way home needs no wings.
Then the Knot Isle: the knot (patch 35, Whaloft), with tangles 33 (Kite Isle) and 34 (Vane Isle). Down pads on each isle take you back
to the Clock Square.

Bot table (60 / 20 fps): up climber / zapper 2/2, walker / flier 0; sense skilled and a Sound creature 8/8, a kid 8/8, one echo / straight
on / climber / flier 0; sprint skilled and a kid jumping a few blocks early 6/6, never jumping / bunny-hopping / a non-sprinter / a flier
0; lift skilled 8/8, a kid 0.4 s late 8/8, dragging straight / non-lifter 0; fly skilled, keys-only and a kid 0.3 s late 8/8, 0.6 s late
0, straight across / before the vane is turned / a walker 0.

Performance (`node tests/perf.mjs 1 --realm=wobble`, new `fpsWindy` = on the Vane Isle looking west over the bridge and the town):
desktop 10.2 fps there against 12.3 at the arrival, the iPad profile 5.5 against 6.1 (about a tenth less: the town below is in view);
chunks 361, 0.98 M vertices, 35 MB. Worth trying on the real iPad; the guard (fewer pixels while slow) covers it.

Guesses (owner, please say): the step order Sense, Sprint, Lift, Fly (the plan's); the clock tower is frosted from y 21 like the houses
(a climber on it could glide onto the Vane Isle); the monsters (Sky, Electric, Bubble, Drake) and Whaloft as the Grumble; the isles hang
in the sky without strings drawn yet; the fight twist (gusts, heavy creatures stand firm) and an ending friend are not built.

**The Big Knot: built 2026-12-12 (first version; `src/bigknot.js`, `src/bigknotrun.js`, `src/bigknotlive.js`, bots
`tests/bigknotbots.mjs`, spec `bigknot`).** The finale, in the Big Knot's east box (x 251..303, z 221..303), dug down into its thorny
hills (floors at 10, walls ice from 21 so nobody climbs out, the hills 33+ over the wings' ceiling). One step from each region, in a new
order, every one through the shared rules:
0. **The Thorn Gate** in the castle's foot's east edge (x 251..253, z 236..240): a tangle that unravels once the three big knots are
   free (Scribble Castle 27, Toytown 32, Windy Heights 35). GUESS. Its patches (36, 37) wait for the gate too.
1. **The Ink Pit (Sense, Windy's):** from the Thorn Yard (patch 36), hidden stones run south over a pit of ink (a hush bridge turned
   south). The ink pulls fliers down, the pit's walls are ice (no wall-crawling round it).
2. **The Thorn Gates (Rewind, Toytown's):** from the Ink Ledge a tunnel west whose gates topple shut as you come.
3. **Up to the Nest (Climb or Zap, the castle's):** a stone crag and a fan in the Nest Yard up to the flattened hilltop at 33.
4. **The Scribble's Nest:** the last knot (patch 37), then the ending (Alper's card; built with the recommended one, GUESS, easy to
   swap in `bigknotlive.js` ENDING): the Wizard comes and finishes drawing the Scribble; it waits at Inkpot Camp and the page fills with colour.
   **Alper chose this ending on his card (2026-12-12): "Fight, then the Wizard draws it".** The Scribble is a Notquite (GUESS: "it is not
   finished yet" fits a drawing the Wizard never finished), a camp friend (`pw:wobble:scribble`), not your team.

Bots (`node tests/bigknotbots.mjs`, 60 / 20 fps, wins of tries): the gate, shut with two knots free: real W stops at x 250.7; open: walks in.
Sense: skilled 4/4 and a Sound creature 4/4 (about 8 s), a kid 4/4, naive / straight / a climber / a flier / flying straight over the pit
0 (the ink pulls fliers down). Rewind: skilled and a kid 0.35 s late 8/8 (about 3.3 s), hasty 8/8, straight in / a non-rewinder 0 (GUESS,
as in Toytown: rewinding each gate as it falls wins; the skill is seeing it fall in time). Up: a climber 2/2, a zapper 2/2, a walker,
a climber on the Nest's frozen wall, a flier 0. Perf (`perf.mjs 1 --realm=wobble`, on the Ink Ledge): desktop 9.5 fps, iPad profile 5.7
(Windy Heights 5.2, Practice Book 5.9 in the same run). Spec `bigknot` passes (gate, rows, arrow, the steps through the game's loop, a
reload, the ending, the iPad).
Other guesses: the patches' monsters (Doodle and Paper creatures), the order (Sense, Rewind, then Climb / Zap), the Needs card at the crag
says Climb (Zap works too), the adventure's tip words. Not built: a fight twist for the knot's rings.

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

## 7. Overnight 2026-12-05/06: the morning summary

The owner was asleep and asked me to decide things myself and write every choice down. Eight builders worked in parallel, each in its
own git worktree: A1-A4 first, then B1-B4 once A1 was merged. I merged them into `claude/upbeat-cerf-dn3fnf` and ran everything.
Each task's full report (what was built, the complete bot tables, every choice and its reason, the questions, what is left) is in
`plans/overnight-1205/<task>.md`. This section is the short version.

### What was built

| Task | What | Saved as |
| --- | --- | --- |
| **A1 Practice Book** (`src/practicebook.js`) | All ability places now sit in ONE fenced, coloured book on the south strip (x 36..187, z 224..303: **152 x 80**, because the strip is only 80 deep). There is one skill place and one natural spot per ability (34 places), each moved as a whole from **one origin** in the `PLACE_AT` table (`placed(id, HOME, data)`; no numbers were shifted by hand). The Paper Door arrives inside the book until you first walk out of its north gate to Inkpot Camp. The old Practice Pages' land is free again as **Doodle Downs** (empty, for later). Picture signs show each place's badge. `REALMS.wobble` is **version 3** (old edits and positions in the moved places are dropped; elsewhere they are kept). | `pw:wobble:practiced` |
| **A2 Bumpy Hills** (`bumpyhills.js`, `hillsrun.js`, `hillslive.js`) | The first **mixed journey**, on the new land (x 224..351, z 146..303): one massif, ice from y 21 up, so no climbing or flying round it. Four steps in a row: **Dig** the Landslide (hide in the lit pockets when it rumbles), **Push** a stone across the Boulder Crossing, **Climb** the Stone Fall (step aside from the wobbling stone), **Zap** the Swinging Fan (stay in its wind). Seven patches along the way (21-27). The knot 27 (Stompasaur) on the summit. Freeing it floods the hills with colour and a crayon rainbow. The guide and "Where to go" follow the route. | `pw:wobble:hills:dig/push/climb/zap` (+ patches, rainbow) |
| **A3 Mossback's ending** (`hurtgiant.js`) | Why Mossback was so upset: **its little one is frozen in the Ice Fort**. Burn melts four shells, each only if the flame burns 1 s through a gap in the turning frost guard while you keep still. A shard = "Brr!", one shell back. Afterwards Mossback is well for good, the little one rides its shell, and Mossback is a **ferry**: Home -> Ice Fort -> the new Marsh Landing -> Home. | `pw:wobble:mossback` |
| **A4 test debts** | All three were test bugs; no game code changed. `fx`: nightfall drew the night gyms mid-count (now the clock is pinned). `touch`: the frame loop reset the buttons between two evaluates. `hide-seek`: the Tower sometimes stood beside the spawn (`ORIGIN()`). | — |
| **B1 the Burrow Run** | **A mole family** (Magmole and two little ones) is stuck in the den at the end. Reaching them by digging frees them. Then **the tunnels stay open for good**: a shortcut through the hill for anyone, the dead ends plain stone. | `pw:wobble:moles` |
| **B2 Glass Maze + Clock Bridge** | **Puzzlet** is stuck in a bubble at the maze's top: float it DOWN through the shutters (Lift backwards). **Ringaling** is stopped in mid-fall by the last plank: Rewind! from that plank and keep still 1.2 s while it lasts. | `pw:wobble:puzzlet`, `pw:wobble:ringaling` |
| **B3 Goat Lane + Lantern Walk + Echo Path** | A **shy lamb** (Flufflamb) behind the Scribble's gate at the lane's end: it only peeks once you keep still, then charm it. A **Hushcoon** caged in Snoozle's room: keep still by the cage while he naps, then lead it out before he wakes. A **lost Echobat** on a hidden branch off the islet: echo and remember. | `pw:wobble:goatlane`, `pw:wobble:lanternwalk`, `pw:wobble:echopath` |
| **B4 the Sunflower Steps** | **Budling** is caught in a ball of thorns over the last sunflower. Ride the swaying last head to Budling's side and Heal! while the ball glows (otherwise the thorns flick you off). Afterwards **the sunflowers bloom for good** and go up and down by themselves: anyone rides them up. | `pw:wobble:budling` |
| **Me: the Camp fills up** (`campfriends.js`, `campfriendslive.js`) | One registry and one drawing: every rescued friend waits at **Inkpot Camp** by the Wizard, bobs, turns to you and says its line once a visit. Seven friends now (moles, Puzzlet, Ringaling, the lamb, the Hushcoon, the Echobat, Budling); Mossback's little one stays with Mossback. | its key |

**Step E (Easy / Hard + kind help, `wayshelp.js`)** now also covers the Burrow Run, the Sunflower Steps, the Glass Maze, the Clock
Bridge, the Goat Lane, the Lantern Walk, the Echo Path, Mossback (the slams and the thaw) and Bumpy Hills' four steps. New:
`WAYS_FLOOR` (the Lantern Walk's clock never runs slower than 0.94, because a slower Snoozle let a dawdler through). Still missing:
**the Ink Marsh** (no clock yet).

### Bot tables (wins at 60 fps · 20 fps, Normal unless said; each report has the Easy / Hard / max-help columns)

Every naive row fails and every skilled row wins at 60 and 20 fps, on Normal, Easy and Hard. Exceptions, all on purpose (rows marked
"any": Easy is for exactly this child):

| Place | Skilled / kid | Naive rows (all 0) | Allowed on Easy / max help |
| --- | --- | --- | --- |
| Practice Book, every place (A1) | 6/6-8/8 · same | as before the move | — |
| Bumpy Hills, 4 steps (A2) | skilled 8/8-12/12, kid 0.35 s late 8/8 | mash, after the slide, non-digger, climber, rush, straight up, ... | — |
| Bumpy Hills' patches 21-27 (in-browser) | skilled 2/2 each, a person 13/14 | mashing 2/168 (patch 21 twice) | — |
| Mossback's thaw (A3) | skilled 6/6, other burners 6/6, kid 6/6 | slow 0.7 s, middle, mash, random, wait, non-burners | — |
| Burrow Run's ending (B1) | 8/8 (15.3 s), kid 8/8 | once, mash, toward, random, spin, slow, stand, non-diggers | `slow` (2 s at every fork) wins on Easy at 20 fps (3/8) and with max help |
| Puzzlet's bubble (B2) | 4/4 (16.7 s), kid 4/4 | straight, cut, no wait, non-lifters | — |
| Ringaling (B2) | skilled 6/6; **kid 3/6 · 2/6** | from the islet 0, rushing 1/6 | rushing wins 4-5/6 on Easy |
| The lamb (B3) | 6/6 | fidget 0 | the lane's `slow` 6/6 with max help |
| The Hushcoon (B3) | 3/3, kid 3/3 | dawdle, non-sneakers | — |
| The Echobat (B3) | skilled 3/3, kid | guess, non-sensers | — |
| Budling (B4) | 6/6, kid 6/6 | middle, mash, eager, top, fidget, from the pillar | `budLate` (0.7 s) 2/6 · 6/6 with max help |

### Tests run after merging everything (Phase C)

All green on the merged branch, with `PC_CHROMIUM=/opt/pw-browsers/chromium`. The long specs were run in parts so that none hit the
time limit:

- **`ways`**, all 46 parts, in seven groups: all pass.
- **`wobble`**, all 23 parts: all pass.
- **`self`**, **`difficulty`**, **`hills`** and **`campfriends`** (new): all pass.
- **`node tests/waysbots.mjs`** on Normal, Easy and Hard: "ok" with 0 problems (about 1,190 rows each).
- `wobblecheck`, `hillscheck`, `hillsbots` and `tests/campfriends.mjs`: ok.
- Every `src/` file was checked as an ES module: ok.

What I had to fix while merging (all test expectations that had gone stale, except the first two, which were real bugs):

- **A duplicate `import { rescueHere }` in wobblelive.js** (B4 merge) broke the browser, though the Node bots passed. Fixed.
- **Two helpers called `greyModel`** (B2 and B3). B2's is now `greyFull`.
- `ways` data: the need-place list now has Bumpy Hills' four steps. The Charm check now reads the Goat Lane's own clock (B3 step E).
  The Sense row lost its second hush bridge (the Practice Book keeps one).
- `wobble`: the "blank page" probe at (300, 290) is now inside Bumpy Hills, so it moved to (300, 60). The lake / cave / meadow row
  lists now look only at patches 1-20, because Bumpy Hills' 21-27 have their own `hills` spec.
- `hills`: the look part's screenshots stand in valley A and on the plateau, which really does those steps. So the real-keys part now
  starts the journey fresh. A2 had only run the parts one at a time.
- Two flakes under a full machine (4 test browsers on 4 cores), both green when re-run: `wobble` bugs on the iPad (the bug got away)
  and `wobble` part 3 (15-minute limit; run in pieces with `PC_SPEC_TIMEOUT_MIN=45`).

**Performance** (`node tests/perf.mjs 3 --realm=wobble`, median of 3, the machine idle; software GL, so compare ratios, not fps):

| | main world | Wobbleland at the Camp | Wobbleland / main | before tonight |
| --- | --- | --- | --- | --- |
| desktop fps | 14.7 | 9.1 | 0.62 | 0.72 (14.2 / 19.7) |
| iPad profile fps | 9.2 | 4.6 | 0.50 | 0.61 (6.9 / 11.4) |
| vertices / GPU | 1.69 M / 61 MB | 0.90 M / 33 MB | | 0.83 M / 30 MB |
| draw calls N / E / S / W (desktop) | | 298 / 298 / 150 / 334 | | 404 / 271 / 94 / 163 |

**The Camp got about 15 % slower compared with the main world.** The likely cause: the Practice Book's 34 places start 20 blocks south
of the Camp, inside the probe's view. A1 saw the same and took it for noise; three runs say it is real. The `full` resolution guard
(fewer pixels only while slow) is still in place. **Please walk round the Camp on the real iPad.** If it feels slow, the cheap fixes are
a nearer fog in Wobbleland, or hiding the book's models until you are close to its fence.

### My choices (the main ones; every report lists more)

1. **The Practice Book is 152 x 80, not 110 x 110**: the strip is only 80 deep.
2. **One natural spot per ability.** The others (the tin shed, the fan cliff, the slam huts, the clock huts, the hollow tree, the ice
   shelf, the leaf hut and the goat shed) are not built now; their code is kept.
3. **No rescued friend joins your team** (`join: false` for all). The Ink Marsh's Rubbit already does, and a Camp filling up is the
   reward the plan describes. Changing it is one flag per friend.
4. **Mossback's little one stays with Mossback**, and the old chests stay as small extras (+3 cubes).
5. **Bumpy Hills is Dig -> Push -> Climb -> Zap.** No type has both Dig and Zap, so you must swap on the way. The realm version was not
   bumped for it (the page is a keep, so nobody built there).
6. **The Burrow Run cannot be replayed once freed** (the tunnels stay open); the Sunflower Steps become a ride for everyone.
7. **Keeping still** is the new skill in several endings (the lamb, the Hushcoon, Ringaling, Budling, the thaw): it fits gentle
   abilities and makes mashing hopeless.
8. While merging, B2's and B3's helpers had the same name (`greyModel`), and B4 left a duplicate import that only broke the browser
   (the Node bots never load that file). I fixed both, and I now check every `src/` file as a module.

### Questions for the owner

1. **Should rescued friends join your team** (like Rubbit), or keep waiting at the Camp? (Asked by A3, B1, B2, B3, B4.)
2. **Practice Book:** is 152 x 80 OK? Bring any dropped natural spots back somewhere? Should the guide inside the book say
   "📓 Out to Inkpot Camp" instead of naming the nearest place? Should signs carry one short line, not only a picture?
3. **Bumpy Hills:** are four steps enough (about 50 s of skill)? The kid bot wins every try: harder, or right for him? Is the rainbow
   enough of an ending, or should the knot melt the massif's ice? Do you want the high-ground fight twist?
4. **Mossback:** is the Marsh Landing the right second ferry stop? Is the thaw (about 10 s) the right length?
5. **Burrow Run:** keep it playable for fun after the rescue (e.g. a second scribbled way)? Draw the three moles at the Camp, not one?
6. **Ringaling on Easy:** a child who rushes wins 4-5/6. Too kind? **Puzzlet's bubble:** clear enough from below?
7. **Lantern Walk:** is the ending too easy once you are in the room? Is the Echobat's branch too short (about 2 s)? Near the cage the
   button offers Hide!: should it say nothing there?
8. **Sunflower Steps:** is being flicked off (the whole climb again) too harsh? Should the top get something now that everyone can ride
   up? Does Budling's ball need a closer camera on the iPad?

### What didn't make it

- ~~**Bumpy Hills' high-ground fight twist** (A2 skipped it).~~ Built 2026-12-11, see "Gaps fixed" below.
- ~~**Step E for the Ink Marsh.**~~ Built 2026-12-11.
- ~~The guide arrow does not lead to the moles' den or to Budling (one line tells you instead).~~ Built 2026-12-11.
- ~~No new sounds: the endings reuse existing ones.~~ Built 2026-12-11.
- ~~Mossback's little one is Mossback's three meshes made smaller; a real baby model would read better.~~ Built 2026-12-11.
- ~~After Mossback's ending, the fort's ice walls still offer "Burn!" (the generic "any ice" rule; nothing to melt).~~ Fixed 2026-12-11.
- The Camp draws one Magmole for the mole family.
- Play together: every ending is per player, as every Wobbleland place is.

### Gaps fixed (2026-12-11)

- **High ground** (groundrules.js `High`, `GROUND.high`; bumpyhills.js `HIGH_ROCKS`): every Bumpy Hills ring (21-27) has three cobble
  rocks two blocks high. A step of two is a wall, so only **Sky** and **Drake** creatures (and Sky / Drake monsters) flap up them (a puff
  and a whoosh); up there a stomp from below misses ("Too high!"). Shots still fly straight and stop at the rock, so it is cover too.
  Moving outside a fight is unchanged (the rule keeps everyone's grip). The rocks sit 8.5 from the middle: at 5.5 and 7.5 they got in
  the skilled bot's way (patches 21, 23, 25 lost fights), at 8.5 it wins every fight on all seven patches and mashing still loses. The bots
  do not climb the rocks, so how much they help a Sky / Drake team is not measured yet.
- **The Ink Marsh on Easy / Hard** (`MarshRun.help`, wayshelp.js id `inkmarsh`): only the ink's drain runs at the place's rate (Easy up to
  16 % slower, Hard 5 % faster); all three fainted = a miss, the island or Rubbit = won. The geysers keep the real time: on their own clock
  the bot that never dodges got across 3/6 on Easy and 2/6 on Hard (lucky splashes), so their rhythm stays the same on every level.
  `PC_DIFFICULTY=easy|hard WAYS_PLACES=marsh node tests/waysbots.mjs`: naive rows 0 on every level, skilled and kid always.
- **The guide arrow**: by the Burrow Run, to the face you dig in at, then (inside) to the face the worm pokes out of, never straight at
  the den; at the Sunflower Steps, to the first sunflower, the next one while you ride, and Budling's ball from the last head ("Heal
  Budling now!" while it glows).
- **Ending sounds** (sound.js): `rescue` (one shared "free!" tune), plus how each friend comes free: `molesfree`, `bubblefree` (Puzzlet),
  `ringafree` (Ringaling), `baa` (the lamb), `purr` (the Hushcoon), the Echobat's own cry, `thornsnap` (Budling), `icecrack` (Mossback's
  little one), `inkwash` (Rubbit).
- **Mossback's little one** is its own model: a short round shell with pale plates and a leaf sprout, stubby legs, a big head with big
  shiny eyes, pink cheeks and an egg-tooth.
- **The Ice Fort's walls** stop offering "Burn!" once the little one is free (`GiantRun.quietFort`: a things.js entry with no kind).

## 8. One layout for the whole page (owner 2026-12-07, proposal, not built)

The owner: removing the blank paper left a page that "is not a square anymore" with nothing in the gaps, and the ink river only stops a
flier by a made-up puff. Picture: `plans/wobble-layout-plan.png` (one pixel = a third of a block; x east, z south).

**The page** goes back to a square, **304 x 304** (the east strip past x 304 held nothing but air). Every part has a job:

| Part | Where | Now | Later |
| --- | --- | --- | --- |
| The first page (meadow, lake, caves, Doodle Downs) | x 0..223, z 0..223 | as it is | as it is |
| The Practice Book | x 36..187, z 224..303 | as it is | as it is |
| Scribble Castle + its foot | x 210..298, z 87..254 | as it is | as it is |
| Clockwork Toytown (the next region, section 3) | x 224..303, z 0..86 | a closed tin-town wall and hills: seen, not yet open | its journey |
| The Big Knot (the last region) | x 210..303, z 221..303 round the castle's foot | thorny hills, the Scribble's huge tangle on the skyline | the last journey |
| Wooded hills / a cliff ridge | x 0..35 and x 188..209 south of z 224, x 299..303 east of the castle | natural edges, cliffs to 29 (over the cloud ceiling) | stay |
| Windy Heights | the sky over the east | - | floating isles (if the iPad allows) |
| Smudge Shore | - | - | on a later page (the Practice Book took its strip) |

No void, no puff at a page edge: the world's own edge and cliffs over the cloud ceiling (the one fly rule Wobbleland already has) keep you
on the page and keep the castle's foot reachable only through the marsh.

**The ink river becomes the marsh's outflow, not a moat.** The marsh's walls go to 28 all round (no low part by the mouth), so its only door
is the north mouth, and that mouth pours **ink rapids** down into Mossback's lake (the lake grows south to meet it). The rapids use the
rule the Frozen Falls' rapids already have: the current carries a swimmer back down, the spray pushes a flier back and stops climbing. Both
are seen (foam, streaks, spray). Nobody is puffed by an invisible line: you try, and the river sweeps you out into the lake. Mossback is a
giant, strong swimmer: it swims you up the rapids into the mouth. Going out is the fun part: slide down the rapids into the lake. Ink is not
water, so Freeze does nothing to it (one rule per ability stays true).

Removed again: the moat, `PageEdge`, `offPage` voids, the "Ink!" puff.

## 9. Alper's playtest of Scribble Castle (2026-12-12, on Normal)

Alper: "dig is hard but doable and fun. push was quite easy, just discovering what to do was a bit tricky, but then it was super short.
climb was quite hard, but fun. I'd keep it as is. zap was fun, difficulty was just right, but the challenge was too short (or maybe
there's more to it that I didn't discover yet because I don't know what to do after I used that wind upwards to climb that summit)."

Changed (Dig and Climb untouched):

- **Push (the Boulder Crossing):** three boulder lanes instead of two (z 168, 163, 158); the third rolls the other way (east), so you look
  both ways. A gold arrow stands on the stone's back pointing up the tunnel, and a gold ring on the second valley's floor shows where it
  goes; the guide says "Push the big stone" / "Push it to the gold ring". Bots: skilled and a kid 0.35 s late 12/12 at 60 and 20 fps
  (about 18 s, was 13); holding W and a player who only watches the westward lanes never. Easy, Hard and Easy with the most kind help pass.
- **Zap (the Swinging Fans):** the first fan's wind now stops at the **Fan Ledge** (x 265..272, z 108..115, top 35, ice sides) beside the
  summit's foot. Hop east onto it from the wind, zap its own coil, and ride the second fan (narrower sweep, a little faster, starting the
  other way) up over the summit. Bots: skilled and kid 12/12 (about 9 s, was 4.5); standing still, standing at an end, never hopping off,
  a non-zapper and a flier never. `hillscheck` proves the ledge is not reached on foot and the summit not from the ledge.
- **What comes after the summit:** the knot 27 (Stompasaur) waits up there, but only once the castle's six other patches (21-26) are
  free. Before that the summit was simply empty. Now reaching it says so: "The castle's big knot sleeps up here. Free the castle's other
  scribble patches first (n left)!".

## 10. Overnight 2026-12-13/14: Doodle Downs, ending friends, fight twists

Alper: "In some parts of wobbleland I still see lots of empty land, with the words: doodle downs is still being drawn."

### What was built

- **Doodle Downs is drawn** (`src/doodledowns.js`, `src/downsrun.js`, `src/downslive.js`). Its north-west corner is **the Ink Dam**,
  the fourth mixed journey, with the four abilities no journey used yet: the **Ink Pond** (Freeze: ink puffs you back, freeze it and
  run from isle to isle right after an ink wave), the **Blot Stream** (Swim: up a strong current, bay to bay while ink blots go by),
  **Thorn Canyon** (Burn: four bramble plugs; the wind turns round the compass, burn only while it blows away from you, else the fire
  blows back) and the **Roller Crack** (Squeeze: a one-high crack, ink rollers roll down it, two nooks beside it are safe). Patches
  38-40 in its yards, the knot 41 (a Graphitan Grumble) at the Scribble's inkwell, three open patches 42-44 on the downs with giant
  pencils, paper balls and ink puddles. The adventure's 13th step (the Big Knot is now 14th), a "Where to go" row, the guide arrow.
- **Ending friends** (`src/knotfriends.js`): freeing Toytown's knot frees **Tickatin**, Windy Heights' knot **Kiteling**, the Ink
  Dam's knot **Nibling**. Each says a few lines and waits at Inkpot Camp (none joins your team).
- **Fight twists** (`src/groundrules.js` `drift`, `scribblefight.js`, drawn as white arrows round the ring by `scribble.js`):
  Windy Heights' rings have **gusts** (they blow your creature; Rock, Metal and Ground creatures stand firm; arrows show the next gust
  first), the Big Knot's rings an **ink pull** toward the middle (Water and Slime creatures slip out). A monster winding up never drifts.

### Bot tables

Ink Dam (`tests/downsbots.mjs`, 6 runs at 60 and 20 fps, Normal; Easy and Hard pass too): skilled and a kid 0.35 s late win every step
(freeze about 14 s, swim 10 s, burn 39 s, squeeze 9 s); walking straight, the wrong creature, fliers, swimmers in ink, mashing
Burn!, burning in any wind and walking straight through the crack never do. Fights (`tests/wobblebots.mjs`, 3 games): patches 33-37
skilled 6/6, mashing at most 6/24.

### Not built / changed my mind

- **Toytown's turning floor** (`Turning` is in groundrules.js but not used): at every strength tried (everyone, only you, only the
  monsters) the skilled bots lost 1-2 fights in 6 on patches 28-30. Toytown's fights stay as they were.

### GUESSES for Alper

- Every number of the four Ink Dam steps (wave timing, blot gaps, wind order and times, roller speed and gaps).
- Who the ending friends are, where they stand at the Camp and their words.
- The Ink Dam's knot is NOT needed to open the Big Knot's Thorn Gate (that still needs knots 27, 32, 35).
- The twists' strengths (gusts 2.6 b/s, ink pull 0.7 b/s) and who stands firm.
