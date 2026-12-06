# Overnight 2026-12-05/06, task B3: endings for the Goat Lane, the Lantern Walk and the Echo Path (+ step E)

Branch `overnight/b3-charm-sneak-sense` (made from `claude/upbeat-cerf-dn3fnf`). Each of the three skill places now frees a creature of its
ability's type. The creature then waits at Inkpot Camp through `src/campfriends.js` (`addCampFriend` at module load, `rescueHere` at the end).
Each rescue is saved at once and celebrated, and each needs the place's own skill. All three places now run on Easy / Normal / Hard with
kind help (`src/wayshelp.js`), each on its own clock.

## What was built

1. **The Goat Lane (Charm): a shy lamb behind the Scribble's gate** (`charm.js`). The grumpy goats were guarding a little grey
   **Flufflamb** (a Funfair creature, which has Charm). It sits at the lane's far end (`LANE.lamb.x` 80) behind three hidden solid cells
   (the gate) with a scribble tangle drawn over them. It is charmed by the same one rule as the goats, with its own mood `MOODS.lamb`
   (3 hearts, short looks, one fake). The difference: **it is shy, not grumpy.** It only peeks at you after you have kept still for
   `shy` 0.5 s (a move faster than 0.6 blocks a second resets that wait), and a glance stops at once if you move. Charmed: the gate
   bursts, the lamb turns pink and is gone in a puff 2.4 s later, then `rescueHere(game, 'goatlane')` runs. Key `pw:wobble:goatlane`.
   A saved key = `setFreed(true)`: the gate is open and the lamb is gone, for good (the "far away = grumpy again" rule skips it).
   The first time you come close: "A little lamb is stuck behind the Scribble's gate! Keep still, and charm it when it peeks."
2. **The Lantern Walk (Sneak): Snoozle's prisoner** (`sneaksense.js`). A grey **Hushcoon** (Ninja) sits in a scribble cage
   (`WALK.cage`, two hidden cells) in Snoozle's room.
   - Follow him in as before. While he naps (6 s), stand by the cage (within 1.45) and keep still: the lock comes undone after
     `WALK.pick` 2.5 s of stillness.
   - The Hushcoon then follows your trail (0.6 s behind you). You must lead it out of the back door before he wakes.
   - If he wakes with it still inside, it is back in the cage and you are puffed back ("Snoozle woke up!").
   - Leaving the walk area puts it back in the cage. The back door stays open while it is following.
   - Freed: `rescueHere(game, 'lanternwalk')`, key `pw:wobble:lanternwalk`.
3. **The Echo Path (Sense): the lost Echobat** (`sneaksense.js`). The islet at the path's end says "Peep... peep! Someone small is lost
   in the clouds. Echo!" (Echo! or Sense!, following the type of the creature you are).
   - A second hidden bridge, the nest (`LOST`: 4 columns, 2 turns, built with `nestOf`), leads east from the islet to a nook. The
     grey **Echobat** (Sound) sits in the nook and is seen only while lit.
   - The bridge's hush stones show only while an echo lights them, exactly like the path. A fall puffs you back to the islet.
   - One echo shows only part of the way, so you echo, step along the edge, echo again, remember, and walk it.
   - Standing on the nook: `rescueHere(game, 'echopath')`, key `pw:wobble:echopath`. A saved key = no nook and no Echobat.
4. **The drawing** (`wobblelive.js`, marked B3):
   - The lamb is a fluffy model (`GRUMP_LOOKS.lamb`), grey, then pink once won.
   - The gate and the cage are pencil tangles (`tangleMesh`).
   - The Hushcoon and the Echobat are their real models, greyed (`greyModel`) until freed.
   - Puffs, sounds and the once-only lines.
5. **Step E** (`wayshelp.js` + the runs):
   - The Goat Lane's looks run on the clock `goatlane`: a cross press is a miss, the lamb freed is a win. The huts keep the run's own
     clock (natural spots).
   - Snoozle's rounds and the lock's pick run on `lanternwalk`: spotted on the walk is a miss, freed is a win.
   - The Echo Path's last bridge and the nest run on `echopath`: a fall there is a miss; disarming the islet or finding the nook is a win.
   - Normal with no misses is bit for bit the old game: the rate is exactly 1, so `dt * 1 === dt`. The one exception is the
     `walk.ninja@60` times, which moved 0.01-0.02 s because of the cage's new cells in his room; the wins are the same.

## Choices and why

- **Species.**
  - Flufflamb (Funfair: Charm) for the goats: they guarded a lamb.
  - Hushcoon (Ninja: Sneak) as the night watchman's prisoner.
  - Echobat (Sound: Sense, "Echo!") as the one lost in the clouds you can only hear.
  - All three are original names and creatures from species.js.
- **None of them joins you** (`join: false`, all three). They stay at the Camp and "help the Wizard". The Ink Marsh already gives you a
  creature (Rubbit), and a rescue story reads better as "safe at home". This is a question for the owner (below).
- **The lamb is shy, not grumpy.** Its skill is the same timing as the goats plus **keeping still**. That fits Charm's meaning (gentle,
  patient), and it is new: mashing or shuffling never works. The `fidget` bot charms on time but shuffles, and frees it 0 / 6.
- **The prisoner is picked by keeping still,** not by a button. Sneak's meaning is "quiet and unseen". The only button near the cage is
  the self-ability Hide! ("Press E to hide" shows: see `sneak-end-pick.png`). Pressing it does no harm.
- **`WALK.pick` is 2.5 s.** At 2.0 s the `dawdle` bot (2.6 s late into the nap) still got it out. At 2.5 s it never does, while the
  skilled bot and a kid 0.35 s late always do: of the 6 s nap you need about 3.5 s (pick + walk out).
- **The nest is 4 columns with 2 turns.** That is short (about 2 s for a skilled bot, 2.5 s for the kid bot) but cannot be guessed: the
  `guess` and `straight` bots get 0 / 8, and the `seeOnly` bot, which forgets the stones as they fade, also gets 0 / 8.
- **`WAYS_FLOOR = { lanternwalk: 0.94 }`** (wayshelp.js). At the most kind help (rate 0.84: Easy plus many misses), Snoozle's rounds
  were slowed so much that a child 0.95 s late got in, while the skilled follower, who reads his rounds, fell out of step. The walk's
  clock therefore never runs slower than 0.94. Other ids are unchanged; `WAYS_EDGE` is still only the Tumble Run and the Spark Gate.
- **The Goat Lane's `slow` row is allowed to win at the most kind help** (`WAYS_KIND=max`: 6/6 at 60 fps, 5/6 at 20 fps). That bot
  presses 0.8 s late. With help maxed, a slow child getting through is the point of kind help, and mashing / random / turning still
  never win. On every level without forced help it stays at 0.
- **One clock per group** (`H.t += dt * rate`) instead of a second clock beside `R.t`. `tq(Q)` is a grumpy one's time, so the huts
  stay exactly on `R.t`.
- **Ids** `goatlane` / `lanternwalk` / `echopath` are the places' own ids. They are used for the keys, the camp spots and the WaysHelp
  clocks. Camp spots are the ones the brief gave: [-6, 9], [6, 9], [0, -10].
- Positions all come from `placed(...)` data. `WALK.cage` was added to the place's `xz` list, and the nest is built from the path's def.

## Bot tables (`node tests/waysbots.mjs`, the real Player; 60 / 20 fps)

All rows are "ok" with **0 problems** on Normal, `PC_DIFFICULTY=easy`, `PC_DIFFICULTY=hard` and `PC_DIFFICULTY=easy WAYS_KIND=max`.
Wins / tries at 60 fps and 20 fps (the two were the same unless shown):

| Row | Normal | Easy | Hard | Easy + max help | Wanted |
| --- | --- | --- | --- | --- | --- |
| lane.skilled / food / pixie / kid | 6/6 | 6/6 | 6/6 | 6/6 | always |
| lane.slow (0.8 s late) | 0/6 | 0/6 | 0/6 | 6/6, 5/6 | never (any at max) |
| lane.turn / mash / random | 0/6 | 0/6 | 0/6 | 0/6 | never |
| lamb.skilled | 6/6 | 6/6 | 6/6 | 6/6 | always |
| lamb.fidget | 0/6 | 0/6 | 0/6 | 0/6 | never |
| lamb.saved | true | true | true | true | |
| walk.* (the old rows) | as before | as before | as before | as before | |
| prisoner.skilled / ninja / tiny / kid | 3/3 | 3/3 | 3/3 | 3/3 | always |
| prisoner.chest (the chest first) | 3/3 | 2/3 | 3/3 | 2/3 | any |
| prisoner.dawdle / fidget / wait / alone / mind / onFoot | 0/3 | 0/3 | 0/3 | 0/3 | never |
| prisoner.saved | true | true | true | true | |
| echopath.* (the old rows) | as before | as before | as before | as before | |
| lost.skilled / sound / kid | 8/8 | 8/8 | 8/8 | 8/8 | always |
| lost.seeOnly / straight / guess / camo | 0/8 | 0/8 | 0/8 | 0/8 | never |
| lost.saved | true | true | true | true | |

Times on Normal:
- lane with the lamb: 48-92 s.
- prisoner: about 26-47 s (the whole walk).
- lost: skilled about 1.9 s, kid about 2.5 s (from the islet).

The `kid` rows (0.35 s late) win every time on every level.

## Browser tests (`tests/specs/ways.mjs`, `PC_CHROMIUM=/opt/pw-browsers/chromium`, one part at a time)

There are four new parts (`WAYS_ONLY=charmend|sneakend|senseend|endsipad`; one block before `pose`). Each sets the team Snugbun /
Bushling / Thinkit and ends with a reload (Continue) to check that the friends are at Inkpot Camp, the keys are kept and the places
stay done.

| Part | What it does | Result |
| --- | --- | --- |
| `charmend` | Real E key events through the game's loop: walk up to each goat, press when its eyes glow; the three goats step aside. Then the lamb: keep still, press when it peeks. Checks: the celebration "Flufflamb is free! The little lamb waits for you at Inkpot Camp.", key in `beaten` and in localStorage at once, gate cells open. After the reload: `goatlane` at the Camp, `charm.freed` still true. | PASS (13 E presses), 244 s |
| `sneakend` | The bots' `prisonerBrain` drives `p.keys` in the page (as the old `sneak` part does with `walkBrain`): into the room behind Snoozle, still by the cage, then out of the back door with the Hushcoon. Checks: "Hushcoon is free!", saved at once. | PASS |
| `senseend` | Thinkit on the islet; the "Peep... peep!" line is shown; `nestBrain('skilled')` echoes through the game's own button hook (`gymLive.use`) and walks the nest from memory, 0 falls. Checks: "Echobat is free!", saved at once. After the reload (shared with `sneakend`): both at the Camp. | PASS, 46 s together with `sneakend` |
| `endsipad` | Emulated iPad: the Goat Lane and the lamb with real taps on the round action button `#btn-act`, then the reload and the Camp. | PASS (26 taps), 802 s |

### Re-runs of the old parts

I ran each part on its own after the endings were in:

- `sneak`: PASS, 57 s.
- `sense`: PASS, 65 s.
- `sneakipad`: PASS, 137 s.
- `charmipad`: PASS, 124 s.
- `charm`: **FAILED once, now PASS** (234 s). The failure was the old Goat Lane run:
  `FAIL the Goat Lane with real E presses through the game's loop ... the chest at the end (+0) ({"timeout":true,"presses":10})`.
  - Cause: the lamb's gate now stands between the third goat and the lane's chest. The chest comes after the rescue, by design.
  - Fix: the old in-page player now also charms the lamb (its id is passed with the goats').
  - Result: PASS, `{"through":true,"presses":13,"grumps":25,"t":71.6}`.
- `node tests/wobblecheck.mjs`: exit 0.

### Screenshots

- `plans/chapter3/charm/`: `charm-end-peek.png` (the lamb peeking), `charm-end-free.png` (the celebration in the open lane),
  `charm-end-ipad-*.png`.
- `plans/chapter3/sneak-sense/`:
  - `sneak-end-pick.png`: Bushling by the cage while Snoozle naps; the tangle cage and the grey Hushcoon.
  - `sneak-end-free.png`
  - `sense-end-found.png`: the celebration over the clouds; the nest's stones lit.
  - `ends-camp.png`: the Camp after the reload.

## Questions for the owner

1. **Should the freed creatures join your team** (like Rubbit from the Ink Marsh), or stay at the Camp as now? It is one flag per friend
   (`join: true` in `addCampFriend`).
2. **Is the Lantern Walk's ending too easy once you are in the room?** You need about 3.5 s of Snoozle's 6 s nap. The hard part is still
   following him in.
3. **Is the Echo Path's lost branch too short?** It takes about 2 s for a skilled player. It could be 6 columns and 3 turns: `LOST` in
   sneaksense.js.
4. Is a hand-built fluffy lamb in the lane fine, while the Camp shows the real Flufflamb model? Or should the lane use the real
   (greyed) model, as the Hushcoon and the Echobat do?
5. Near the cage the big button offers **Hide!** (Sneak's self ability). Should it say nothing there, so it is clear that keeping still
   is the trick?

## What's left

- The endings' iPad part covers only the Goat Lane with taps. The Lantern Walk and the Echo Path on the iPad use the joystick through the
  same model players, which the old `sneakipad` part already drives; I did not add more iPad runs (shared cores).
- Step E for the other places in this pair's file (the watch huts, the hush bridges and the charm huts) is left as it was: they are
  natural spots, not skill places.
- "Start this world over" clears the keys through the shared `pw:wobble:*` rule. I did not run it in a browser for these three; the runs'
  `setFreed(false)` / `setWalkFreed(false)` / `setEchoFound(false)` are checked in the bots (`*.saved`).

## Files touched

- `src/charm.js`, `src/sneaksense.js`: the endings, the clocks, the camp friends.
- `src/wobblelive.js`: the B3 parts of the Charm and SneakSense pieces, and the `greyModel` / `tangleMesh` helpers.
- `src/wayshelp.js`: `WAYS_FLOOR`.
- `tests/waysbots.mjs`: the `lamb` / `prisoner` / `lost` rows, `grumpBrain` 'fidget', and the lane's slow row at max.
- `tests/sneaksensebrains.mjs`: `prisonerBrain`, `nestBrain`.
- `tests/specs/ways.mjs`: `charmend` / `sneakend` / `senseend` / `endsipad`.
- Screenshots and this report.

## For CLAUDE.md

- Code map, `src/charm.js`: + "B3 (overnight 2026-12-05/06): the Goat Lane ends with a shy Flufflamb behind the Scribble's gate (`LANE.lamb`,
  `MOODS.lamb.shy`: it peeks only after you kept still 0.5 s; moving ends a glance); charmed = `rescueHere(game, 'goatlane')`, key
  `pw:wobble:goatlane` (`LAMB_KEY`, `setFreed`); the lane runs on the WaysHelp clock `goatlane` (`H.t`, `tq(Q)`)".
- Code map, `src/sneaksense.js`: + "B3: the Lantern Walk's prisoner (`WALK.cage`, a Hushcoon: keep still by the cage while Snoozle naps for
  `WALK.pick` 2.5 s, then lead it out of the back door before he wakes; `prisoner`, `setWalkFreed`, key `pw:wobble:lanternwalk`) and the
  Echo Path's lost Echobat (`LOST`, `nestOf` / `nookOf`: a hidden branch from the islet to a nook; `setEchoFound`, key
  `pw:wobble:echopath`); clocks `lanternwalk` / `echopath`".
- `src/wayshelp.js`: + "`WAYS_FLOOR` (`lanternwalk` 0.94: the clock never runs slower; at max help a late child got in and a skilled
  follower fell out of step)"; the "Not yet" list loses the Lantern Walk, the Echo Path and the Goat Lane.
- Camp friends: `goatlane` Flufflamb [-6, 9], `lanternwalk` Hushcoon [6, 9], `echopath` Echobat [0, -10], all `join: false`.
- Testing, `ways`: + "`charmend` / `sneakend` / `senseend` / `endsipad`: the three rescues with real keys / taps through the game's loop,
  celebrated, saved at once, at the Camp after a reload"; bots `runCharm` (`lamb.*`), `runSneak` (`prisoner.*`), `runSense` (`lost.*`).
