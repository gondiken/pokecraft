# A2 (overnight 2026-12-05): Bumpy Hills, the first mixed journey

Branch `overnight/a2-bumpy-hills`. The owner was asleep, so I made every choice myself; each one is written down here with its reason.

## What was built

Bumpy Hills is on Wobbleland's new land, south-east of Glowcap Caves (x 224..351, z 146..303). Mossback and the Ink Marsh are not touched. It is one rock massif, and the way up it is a **journey of four steps**. Each step is one ability used with skill. No type has both Dig and Zap, and only Grass / Bug / Ninja-like types climb, so the journey needs **at least three creatures**. Swapping on the way is part of it: F, or the Place slot on an iPad. The "Needs" card appears only after real tries (`world.needPlaces`, four places).

| # | Step (place) | Ability | What a child sees | The skill | Naive shortcut that fails |
|---|---|---|---|---|---|
| 1 | **The Landslide** (a tunnel of packed earth into the first valley) | Dig | A brown earth door in the cliff; lanterns in three side pockets | Dig cell by cell. Every 5.4 s the hill rumbles (dust, 1.2 s) and slides back in: anyone in the tunnel is puffed out and the tunnel fills again. Hide in a lit pocket, then dig on. | Digging straight on (mashing) and digging after a slide never get through: 17 cells take longer than a period |
| 2 | **The Boulder Crossing** (a tunnel to the second valley; two side lanes cross it) | Push | A big round stone in the tunnel; dust puffs out of a lane's hole before a boulder rolls | Push the stone north block by block. Boulders roll across the two lanes; one that meets the stone or you bonks you back. Push right after a boulder went by. | Holding W never gets across: lane 2's phase is set so a non-stop pusher always meets a boulder there |
| 3 | **The Stone Fall** (the only grippable cliff, up to the plateau) | Climb | A bare-rock cliff between two waterfalls; loose stones on its top | Climb. Stones drop down the seven columns in turn; a stone wobbles 1.2 s before it falls. Step aside (W + A / D) from the one above you. | Climbing straight up is always knocked down; fliers stop at the cloud ceiling (26), and the plateau is at 29 |
| 4 | **The Swinging Fan** (up to the summit) | Zap | A copper coil with five lamps; a fan grate at the summit's foot | Zap the coil (8 s of charge, lamps show it). The fan's wind column swings left and right (±3.5, 2.6 b/s). Keep under it as you rise; fall out of it and you land back on the plateau. | Standing still in the middle or at one end falls out; fliers cannot reach the summit (40) |

- **Patches** 21-27 (append-only ids) lie along the way. 21 is outside, 22 and 23 are in the first valley, 24 and 25 in the second, 26 is on the plateau. **The knot 27** is on the summit, with a Grumble (Stompasaur). Its fight opens only once the region's others are clear: the usual `openPatches` rule, unchanged.
- **Each step saves at once** as `pw:wobble:hills:<step>` (`dig`, `push`, `climb`, `zap`), using `game.beaten` + `save(true)`. Once done, it stays done: the tunnel stays open, the stone is gone, the boulders stop, the stones stop falling, and the fan blows for good.
- **A miss** is a soft puff back to that step's start, never a fail. The fan's fall is a plain landing back on the plateau.
- **The ending.** The knot's win floods the hills with colour (wobblelook.js' generic region flood). The Wizard says his line ("Up and up, one creature after another!"), and a **crayon rainbow** now arcs over the hills, from the summit to the Landslide's mouth. It can be seen from afar and is saved: it reads the patch key.
- **Freed creatures** appear near their patch and on the plateau: `freedSpawns('hills')` in realms.js, `hillsSpot`.
- **The guide arrow** follows the route: `hillsRoute` gives "⛏️ The Landslide", "🪨 The Boulder Crossing", "🧗 The Stone Fall", "⚡ The Swinging Fan", and "⬇️ Down" / "Back through" on the way down. It is used both by `wobbleAim` and by the "Where to go" rows (`JourneyDestination` in destinations.js; a row counts as reached only at the patch). While the fan blows, the arrow points into the wind.
- **Clocks.** Every step's clock goes through `wayshelp.js` (`WaysHelp.clock`, help ids `hillslide`, `hillcross`, `hillclimb`, `hillfan`). Easy runs them slower, Hard faster, and misses in a row help a little. The Crossing has a floor at `EDGE_RATE` 0.94: its naive shortcut sits at the edge, the same idea as `WAYS_EDGE`. With 16 % slower lanes, holding W won 2 times in 12.

## Map (not to scale; north is up)

```
 z146 +--------------------- Glowcap side / blank page --------------------------+
      |            MASSIF (rock to y 21, glossy ICE from 21 up, top 29)           |
      |                        +---- SUMMIT (ice, top 40) ----+                   |
      |                        |      (27) the KNOT           |                   |
      |                        +------------[ FAN grate ]-----+   z167            |
      |                                       (coil) z176                         |
      |   (26)   PLATEAU (grass at 30)                                            |
      |                                  ||| STONE FALL cliff z183 (x305-311)     |
      |          +====== VALLEY B (pit to y 11) ======+  z184                     |
      |          |  (24)                      (25)    |                           |
      |          +=========|  |=======================+  z214                     |
      |   lane 2  ---------|  |-------- (boulders x299 -> x282)   z217            |
      |   lane 1  ---------|[]|--------                           z224            |
      |          +=========|  |=======================+  z232   [] = the stone    |
      |          |  (22)  CROSSING x290-291    (23)   |                           |
      |          +====== VALLEY A (pit to y 11) ======+  z262                     |
      |                                  |:| LANDSLIDE tunnel x300 (pockets o)    |
 z279 +----------------------------------|:|---------------------------------------+
      |                         (21)      mouth  (start 300.5, 282.5)            |
 z303 +------------------------------ blank page ----------------------------------+
      x224        x236                          x300                     x338  x351
```

## Choices and reasons

1. **One massif with pits for valleys, ice from y 21 up.** This is the simplest way to rule out every way round. A climber can climb any non-ice wall but meets ice before any ledge. Fliers stop at the cloud ceiling (26), and both tops are higher: plateau 29, summit 40. A jump gets one block. `tests/hillscheck.mjs` proves it: 0 grippable blocks above y 21 apart from the Stone Fall's seven columns. The massif keeps 13 blocks from the page's east edge, because out-of-bounds would count as grippable.
2. **Dig → Push → Climb → Zap.** Each step uses its ability's own *meaning*: you dig through earth, push a stone, climb a cliff, and power a machine. Each also adds a timing skill a child can see: the rumble and dust, the dust before a boulder, the wobble before a stone falls, the swing of the wind. Two creatures cover all four only if one is Rock (Dig + Push) or Metal (Push + Zap). Climb needs a third creature, which forces a swap in the middle of the way.
3. **Reuse.** The steps import the abilities' own rules: things.js `aimAt` / `thingAt` (the earth is a `burrow` thing with `run: 'hillslide'`, which BurrowRun and Earthworks ignore), aimrule.js `aimBall` (the coil), earthworks.js `PUSH` (the push hold and move times), zapsprint.js `FULL.fan` (8 s of charge), and burrowrun.js `BURROW.crumble` (×1.5: packed earth). No A1 place file was edited, and none of A1's positions are imported.
4. **wobbleland.js hooks** are small and marked "A2":
   - the patches are appended;
   - `REGIONS.hills` is drawn, with `journey: true`;
   - `regionAt`, `heightAt` and `hillsLand` handle the hills;
   - `flowAt` gets the waterfalls and `liftAt` the fan;
   - `HOMES` and `wobbleSpot` know `'hills'`;
   - `wobbleAim` follows the route;
   - the Wizard's words are added.

   The realm version was not bumped. The whole page is a keep ("No building here!"), so no save has edits there, and no pillar of blocks can get round a step.
5. **The kid bot wins every try.** The task asked for a kid who "mostly" wins. My kid reacts to what is shown, 0.35 s late, and wins 100 %. I left it like this because the owner keeps asking for easy and the naive rows never win. If it proves too easy, the levers are each step's `warn` / `period` / `gap` / `speed` in `bumpyhills.js`.
6. **The high-ground fight twist is not built** (task: "if time allows"). Patch 26 sits on the plateau and patch 27 on the summit, but they fight on flat rings like everywhere else.

## Bot tables (tests/hillsbots.mjs, the real Player and HillsRun in Node; wins at 60 fps · 20 fps)

Each cell = wins at 60 fps · 20 fps. "kid" reacts only to what is shown, 0.35 s late. "Easy + most help" = Easy with the most kind help from the first try (`HILLS_KIND=max`). Naive rows never win on any level; skilled and kid always do. Run: `node tests/hillsbots.mjs` (`PC_DIFFICULTY=easy|hard`, `HILLS_KIND=max`).

| step · bot | Normal | Easy | Hard | Easy + most help | median s (Normal, 60) |
| --- | --- | --- | --- | --- | --- |
| dig · skilled | 8/8 · 8/8 | 8/8 · 8/8 | 8/8 · 8/8 | 8/8 · 8/8 | 21.55 |
| dig · skilledRock | 8/8 · 8/8 | 8/8 · 8/8 | 8/8 · 8/8 | 8/8 · 8/8 | 21.55 |
| dig · kid | 8/8 · 8/8 | 8/8 · 8/8 | 8/8 · 8/8 | 8/8 · 8/8 | 22.58 |
| dig · mash | 0/8 · 0/8 | 0/8 · 0/8 | 0/8 · 0/8 | 0/8 · 0/8 | - |
| dig · afterSlide | 0/8 · 0/8 | 0/8 · 0/8 | 0/8 · 0/8 | 0/8 · 0/8 | - |
| dig · nonDigger | 0/8 · 0/8 | 0/8 · 0/8 | 0/8 · 0/8 | 0/8 · 0/8 | - |
| dig · climber | 0/8 · 0/8 | 0/8 · 0/8 | 0/8 · 0/8 | 0/8 · 0/8 | - |
| push · skilled | 12/12 · 12/12 | 12/12 · 12/12 | 12/12 · 12/12 | 12/12 · 12/12 | 13.37 |
| push · skilledMetal | 12/12 · 12/12 | 12/12 · 12/12 | 12/12 · 12/12 | 12/12 · 12/12 | 13.37 |
| push · kid | 12/12 · 12/12 | 12/12 · 12/12 | 12/12 · 12/12 | 12/12 · 12/12 | 13.97 |
| push · holdW | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | - |
| push · nonPusher | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | - |
| push · zapper | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | - |
| climb · skilled | 12/12 · 12/12 | 12/12 · 12/12 | 12/12 · 12/12 | 12/12 · 12/12 | 7.77 |
| climb · kid | 12/12 · 12/12 | 12/12 · 12/12 | 12/12 · 12/12 | 12/12 · 12/12 | 7.77 |
| climb · straightUp | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | - |
| climb · flier | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | - |
| climb · walker | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | - |
| climb · pusher | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | - |
| zap · skilled | 12/12 · 12/12 | 12/12 · 12/12 | 12/12 · 12/12 | 12/12 · 12/12 | 4.55 |
| zap · skilledMetal | 12/12 · 12/12 | 12/12 · 12/12 | 12/12 · 12/12 | 12/12 · 12/12 | 4.55 |
| zap · kid | 12/12 · 12/12 | 12/12 · 12/12 | 12/12 · 12/12 | 12/12 · 12/12 | 4.43 |
| zap · standStill | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | - |
| zap · standAtEnd | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | - |
| zap · nonZapper | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | - |
| zap · flier | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | 0/12 · 0/12 | - |

The skilled rows win with every team that has the ability (e.g. `skilledRock` digs as a Rock creature). Without it, a creature never wins (`nonDigger`, `climber`, `nonPusher`, `zapper`, `pusher`, `nonZapper`). Fliers fail both the Stone Fall and the Swinging Fan.

## The land (tests/hillscheck.mjs)

`node tests/hillscheck.mjs`: **ok**. It walks the standing cells (one block up, any drop) as built and again after each step:
- as built, only the outside can be reached (8,918 cells);
- after Dig, valley A too (10,829);
- after Push, valley B (12,810);
- after Climb, the plateau (22,221);
- after Zap, the summit (22,830).

Above y 21 the only grippable faces are the Stone Fall's seven columns. Both tops sit over the cloud ceiling, and the massif keeps away from the page's edges.

## Perf (`node tests/perf.mjs 1 --realm=wobble`)

| | before | after |
| --- | --- | --- |
| desktop: Wobbleland vertices | 831,776 | 911,376 |
| desktop: GPU memory | 30 MB | 33 MB |
| desktop: enter | 908 ms | 970 ms |
| desktop: fps (software GL) | 14.26 | 13.72 |
| iPad: vertices | 831,836 | 911,436 |
| iPad: GPU memory | 30 MB | 33 MB |
| iPad: enter | 1,092 ms | 1,245 ms |
| iPad: fps (software GL) | 6.76 | 7.02 |
| draw calls N / E / S / W (desktop) | 404 / 271 / 94 / 163 | 410 / 285 / 100 / 169 |

The new hills probes (draw calls, desktop · iPad):
- `hillsAir` 191 · 180
- `hillsSlide` 249 · 239
- `hillsCross` 206 · 194
- `hillsFan` 161 · 155
- `hillsTop` 137 · 131

The main world is unchanged. One run each, so the fps numbers are noise.

## Tests

- `node run.mjs hills` (`HILLS_ONLY=node|look|real|ipad`): **all pass**. `real` takes about 4 min; `node,look,ipad` together about 1 min.
  - **node:** the bots and the land check.
  - **look:** screenshots; route labels along the journey ("⛏️ The Landslide · ⛏️ Dig through · 🪨 The Boulder Crossing · 🪨 Push it through · 🧗 The Stone Fall · ⬇️ Down").
  - **real:** real keys through the game's own loop.
    - At the Landslide as a non-digger: the why line, then the card after tries, then F swaps to the digger.
    - Naive runs fail: mashing E (12 game-s), holding W (10 s), climbing straight up (8 s).
    - Skilled runs of Dig, Push, Climb and Zap each save their key at once.
    - Reload: the steps stay done.
    - A fight at patch 22.
    - The knot 27: four foes including the Grumble. The hills colour in, the rainbow shows, and both survive a reload.
  - **ipad:** the Place slot swaps, and the action button digs.
- `node tests/hillsbots.mjs` on Normal, Easy, Hard and Easy + most help: all rows ok (table above).
- `node tests/hillscheck.mjs`: ok.
- `node tests/wobblecheck.mjs`: ok except "the first page changed", which fails on the base too (see Left / known).
- Patch bots (browser): see Left / known.

## Screenshots (`plans/chapter3/bumpy-hills/`)

- `hills-air.png`: the massif from the air.
- `hills-slide.png`: the Landslide.
- `hills-need-dig.png`: the "Needs Dig" card.
- `hills-valley-a.png`: the first valley.
- `hills-cross.png`: the Boulder Crossing.
- `hills-climb.png`: the Stone Fall.
- `hills-plateau.png`: the plateau.
- `hills-fan.png`: the coil and fan.
- `hills-fan-ride.png`: riding the wind.
- `hills-fight.png`: a hills fight.
- `hills-knot.png`: the knot's Grumble.
- `hills-bright.png`: coloured in with the rainbow.
- `hills-ipad.png`: the iPad view.

## Questions for the owner

1. Is four steps the right length? A whole climb is about 50 s of skill plus the walks between steps. A fifth step could go on the summit's far side.
2. The kid bot wins every try. Should the hills be harder (shorter warnings, faster boulders), or is easy right for him?
3. Does the rainbow feel like an ending? Another option is that freeing the knot melts the ice, so climbers can go anywhere on the massif. That would rewrite thousands of live cells, so I did not do it.
4. The fights' high-ground twist (the plateau and summit patches fighting from a height) is not built. Is it wanted?

## Left / known

- The high-ground fight twist (above).
- In-browser patch bots for 21-27: `WOBBLE_PATCHES=21,22,23,24,25,26,27 node tests/wobblebots.mjs` works without changes (hills patches go through `runPatches`). Result with `WOBBLE_GAMES=1 WOBBLE_NAIVE=6`: every patch is **ok**.

| patch | mashing | skilled | person | person's times |
| --- | --- | --- | --- | --- |
| 21 | 2/24 | 2/2 | 2/2 | 44, 54 s |
| 22 | 0/24 | 2/2 | 2/2 | 58, 96 s |
| 23 | 0/24 | 2/2 | 2/2 | 55, 60 s |
| 24 | 0/24 | 2/2 | 2/2 | 49, 85 s |
| 25 | 0/24 | 2/2 | 2/2 | 56, 102 s |
| 26 | 0/24 | 2/2 | 1/2 | 98 s |
| 27 (knot) | 0/24 | 2/2 | 2/2 | 92, 133 s |
- `tests/wobblecheck.mjs` "the first page changed (hash 2321076220)" also fails **without** my changes. The first 224 x 224 page is block for block the same as `claude/upbeat-cerf-dn3fnf` (I compared every cell). The pinned hash is stale from an earlier change, not from this one.
- My worktree was branched from an old base (1c72ec9). I reset it to `claude/upbeat-cerf-dn3fnf` (28cca24) first. Other overnight worktrees may have the same old base.

## For CLAUDE.md

- Code map rows:
  - `src/bumpyhills.js`: A2 Bumpy Hills as data (Node-runnable): `HILLS`, `MASSIF` (ice from `ICE_FROM` 21), `VALLEY_A` / `VALLEY_B`, `SUMMIT`, the four steps `SLIDE` / `CROSS` / `CLIMB` / `FAN`, `HILL_PATCHES` (21-27, the knot 27), `STEPS`, `hillsKey(step)` = `pw:wobble:hills:<step>`, `hillsHeight`, `hillsLand` (sets `world.hills`, `needPlaces`), `hillsFlow` / `hillsLift`, `legOf`, `hillsRoute` (the guide's way through the steps), `hillsSpot`.
  - `src/hillsrun.js`: pure: `HillsRun` (the four steps' rules: `aimed` / `use` (Dig! / Zap!), `step` -> events, `keys(beaten)`, clocks through `WaysHelp`; `EDGE_RATE` = the Crossing's slowest clock), `lane`, `stoneOf`, `windX`.
  - `src/hillslive.js`: `HillsLook`, a wobblelive.js piece (`HILLS_PIECES`, after BurrowLook): makes and steps the run with `LiveCells`; draws lanterns, dust, the stone, boulders, falling stones, the coil's lamps, the fan and its wind, and the knot's rainbow; why lines, toasts, saving the keys.
- Wobbleland: `REGIONS.hills` (`journey: true`: wobblecheck skips its patches past the first step; `tests/hillscheck.mjs` checks them). `destinations.js` `JourneyDestination` = a patch row whose arrow follows `hillsRoute`.
- Tests: spec `hills` (`HILLS_ONLY=node|look|real|ipad`), `tests/hillsbots.mjs` (`HILLS_STEPS`, `HILLS_ROWS`, `PC_DIFFICULTY`, `HILLS_KIND=max`; `BRAINS` for the browser), `tests/hillscheck.mjs`; perf probes `hillsAir` / `hillsSlide` / `hillsCross` / `hillsFan` / `hillsTop`.
- Open: the wobblecheck first-page hash is stale (pre-existing); the high-ground fight twist is not built.
