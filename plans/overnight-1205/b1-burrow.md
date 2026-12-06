# Overnight 2026-12-05/06, task B1: the Burrow Run's ending + its step E

Branch `overnight/b1-burrow` (from `claude/upbeat-cerf-dn3fnf` at 6891015). The owner asked for endings with a meaning
(plans/chapter3-main.md section 6): "The Burrow Run: a lost mole family at the end; once freed, the hill's tunnels stay open."

## What was built

1. **The mole family in the den** (`BURROW.moles` in burrowrun.js, placed with the place through `placed(...)`): the chest room is now a
   mole family's den. A Magmole and her two little ones huddle there, **grey and trembling, wound in the Scribble's ink** (wobblelive.js
   `BurrowLook`: three `buildModel('magmole')`, greyed like the Ink Marsh's Rubbit, 8 ink strokes each, one red). You see them through
   the skylight from the hill's top; within 16 blocks of the hill a line says once "A mole family is stuck in this hill! Dig your way to
   them."
2. **The rescue is the run itself** (Dig's skill in its meaning): digging your way to them with the worm's clue while the earth falls
   back in behind you, and **stepping into the den** frees them (`freed` event). No extra press, no new rule: the whole run is the
   challenge (5 forks, 1.6 s a fork on Normal).
3. **Freed:** their colours come back (0.8 s), they hop, then dig down out of sight (crumbs) and go to Inkpot Camp; earth puffs along the
   way. `rescueHere(game, 'moles')` (campfriends): key **`pw:wobble:moles`** in `beaten`, saved at once, the celebration "The mole family is
   free! / Their tunnels through the hill stay open for you."
4. **A lasting change:** `BurrowRun.setFreed(true)`: the way through the hill is open for good (it never fills in, also after a reload or a
   puff), the scribbled dead ends are plain stone (no worms, no scribbles, no Dig! anywhere), the back door stays open both ways: **a
   shortcut through the hill**, for anyone (a non-digger too). The need place `burrowrun` goes. The saved key is the truth (BurrowLook syncs
   `setFreed` from it each frame, like Mossback): a load, "Start this world over" (`setFreed(false)` = the run as built again).
5. **The Camp:** `addCampFriend({ id: 'moles', key: 'pw:wobble:moles', species: 'magmole', name: 'The mole family', spot: [-10, 4], line:
   'Our tunnels are open for you now!', thanks: ... })` at burrowrun.js' module load.
6. **The chest stays** as a small extra (+3 Capture Cubes, the game's own chest).
7. **Step E** (`wayshelp.js`, id `burrowrun`): the earth falling in and the scribble's cave-in run on the place's own clock (`BurrowRun.ct`;
   a cell's `open` and `spoilAt` are on it, `clockAt(s)` converts a moment of the run's time). The dig's crumble (your own action) stays on
   the run's time. A puff back (fill or scribble) = a miss; reaching the den = won. Normal with no misses: bit for bit the old run (the bot
   times are identical to the run before the change).

## Choices and why

- **Magmole** for the family: the game's only mole ("Digs tunnels through volcanoes"); original name. No new species.
- **The little one does NOT join you** (`join: false`): Magmole is a Fire creature (Glow, Burn), so as your creature in Wobbleland it could
  not even Dig: confusing for a child. The family stays together at the Camp (like Mossback's little one). Owner question below.
- **Freed when you step in, not when the last block crumbles:** you "reach" them; the half-in-the-door rule already keeps you safe there.
- **The rescue needs no extra mini-game:** the brief's example was "the last stretch digs them out while the earth falls back in, with the
  worm's clue", which is exactly the run. Adding a second game in a 7 x 3 room would only repeat Dig's one rule.
- **Not in `WAYS_EDGE`:** the naive shortcuts (straight on, toward the chest, random, mashing, spinning, digging once) fail by the scribble or
  the falling earth whatever the clock; a slower clock only gives a slow child more time at a fork (measured: the fork window).
- **The `slow` bot row (2 s at every fork) is 'any' on Easy and with WAYS_KIND=max**: it wins there (that is what Easy is for); never on
  Normal / Hard.
- Dead ends turn to plain **stone** (the brief: "the scribble dead ends gone").
- Only ~7 earth puffs along the way at the freeing (one Puffs group is ~10 meshes: 33 would be ~330 draw calls on the iPad).

## Bot tables (tests/waysbots.mjs `runBurrow`, the real Player, 8 tries, 60 / 20 fps)

Normal (`WAYS_PLACES=burrow node tests/waysbots.mjs`), times unchanged from before B1; every win also frees the moles (`freed` = wins):

| row | 60 fps | 20 fps | want |
| --- | --- | --- | --- |
| skilled (Rattlepup) / pebblor / pirate / wingDig | 8/8, 15.3-15.6 s | 8/8, 16.8-17.3 s | always |
| kid (0.35 s late, a bit off) | 8/8, 27.1 s | 8/8, 28.2 s | always |
| once / mash / toward / random / spin / slow / stand | 0/8 each | 0/8 each | never |
| healer / climber / flier / pusher / zapper / on foot | 0/8 each | 0/8 each | never |
| ending | won, freed, need gone; on foot through the open hill 10.5 s, a healer standing 12 s in the tunnel 18.5 s, back out 10.1 s; a reload (new run) 33/33 open, 0 faces; start over shuts it | the same (11.8 / 19.8 / 11.4 s) | always |

Easy: as Normal, but `slow` 0/8 at 60, 3/8 at 20 ('any'). Hard: as Normal. Easy + WAYS_KIND=max: `slow` 8/8 both; every naive row 0.
Normal + WAYS_KIND=max: `slow` 0/8 at 60, 8/8 at 20. Skilled / kid always 8/8 on every level.

The fork window (`BURROW_WAITS`: waiting that long at every fork, 60 fps): Hard about 1.45 s, Normal 1.65 s, Easy 1.75 s.

## Browser tests (tests/specs/ways.mjs)

- **`burrowend`** (desktop, real keys through the game's loop): **7/7 pass** (117 s): the den through the skylight, the moles grey, the line
  once; the whole run with key events (`burrowKeys`, hoisted from the `burrow` part) into the den: freed, colours back, saved at once, need
  place gone, the celebration; they go; the way open (33/33), no worms / scribbles, back door open; back out with W standing 10 s half way:
  nothing falls in; a reload: still open, Scalewing (no Dig) walks through the hill and out of the back door; the family at Inkpot Camp.
- **`burrowendipad`** (emulated iPad): the way dug up to the last fork as if just now, then the last stretch with taps on the round button and
  the joystick, into the den: freed. **4/4 pass** (85 s; 7/7 taps). The test counts the way behind you as just dug before each tap (the software
  renderer runs at 1-2 fps and the test's own steps between taps would let the earth fall in; the first try without that was caught).
- **`burrow`**: its skilled run now frees the moles; the part takes that back (as "Start this world over") before its old checks, and its
  falling-earth picture uses the place's clock (`R.ct`). **9/9 pass** (79 s).
- **`burrowipad`**: **4/4 pass** (58 s).
- `node tests/wobblecheck.mjs`: passes (no block changed); `node tests/campfriends.mjs`: passes.

Screenshots (`plans/chapter3/burrow/`): `burrowend-trapped.png` (the grey family through the skylight), `burrowend-free.png` (freed: the
celebration), `burrowend-tunnel.png` (standing in the open tunnel), `burrowend-camp.png` (the mother Magmole at Inkpot Camp),
`burrowend-ipad.png` (the worm at the last stretch), `burrowend-ipad-free.png`. (The committed `burrowend-trapped.png` still has the
first run's toasts over it; the spec now clears them before that picture.)

## Questions for the owner

1. Should a little mole join your team (it would Burn and Glow, not Dig: Magmole is a Fire creature), or is a family at the Camp better?
2. Is a shortcut through the hill a good enough lasting change in the Practice Book (it does not lead anywhere new)? In the real chapter
   it could become a way into a region.
3. Once freed the run cannot be played again (the tunnels stay open). Should it stay playable for fun (e.g. a second, scribbled way)?
4. The Camp shows one Magmole for the family (campfriends draws one model per friend). Three would need a small change there.

## What is left

- No sound of its own (`flowerpop`, `crumble`).
- The guide arrow does not point at the den (only the once line); a `liveAim` like Mossback's could lead a digger to the hill's entrance.
- Play together: per player, like every Wobbleland place.

## For CLAUDE.md

Code map row `src/burrowrun.js`, add after "bots `runBurrow`":

> **The ending (overnight 2026-12-05/06, B1):** the chest room is a mole family's den (`BURROW.moles`: a Magmole and two little ones,
> grey in the Scribble's ink). Stepping into it after digging there frees them (`freed` event): `setFreed(true)` = the way through the hill
> open for good (never fills in, dead ends stone, the back door open both ways, the need place gone); key `FAMILY_KEY` `pw:wobble:moles`
> (campfriends `moles`, saved at once by BurrowLook through `rescueHere`; not your team: Magmole is Fire); the chest stays. Step E: the
> falling earth and the cave-in on wayshelp.js clock `'burrowrun'` (`ct`, `clockAt`; a puff = a miss, the den = won).

wobblelive.js `BurrowLook`: add "the mole family (grey, trembling, wound in ink; freed: colours back, a hop, down out of sight), the once
line by the hill, the key sync (`setFreed` from `pw:wobble:moles`)".

wayshelp.js row: move "the Burrow Run" from "Not yet" to the wired places ("the Burrow Run's falling earth and cave-in").

Testing, `ways` line: add "`burrowend` (the mole family with real keys: grey through the skylight, the run into the den, freed and saved,
the way open, back out with nothing falling in, a reload, Scalewing through the hill, the Camp), `burrowendipad` (the last stretch with taps
and the joystick)" and `burrowend|burrowendipad` in `WAYS_ONLY`; `bots` `runBurrow` adds `freed` per win and the `ending` row.
