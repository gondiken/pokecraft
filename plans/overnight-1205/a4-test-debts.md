# Overnight 2026-12-05, task A4: the three test debts

Branch `overnight/a4-test-debts`. All three were test problems, not game bugs; no game code changed (`src/` untouched).
Only `tests/specs/fx.mjs`, `tests/specs/touch.mjs` and `tests/specs/hide-seek.mjs` changed.

## 1. `fx`: "all 120 effects ... removed" and "no geometries or textures leak"

**Cause.** Not the Swirl Seal and not an fx leak. `fx.stats` stayed balanced (made = disposed, 1844 / 1844) every
time. The "leaked" geometries were not in the scene graph either: they were existing objects drawn for the first
time (`renderer.info.memory.geometries` counts a geometry when it is first uploaded). The spec sets the clock to
0.25 (morning) and the effect checks take about two game hours of the 480 s day; at `game.time` 0.5064 night starts
(`realms.js` `isNight`) and `npc.js` `setNight` makes the night gyms' people and saucers visible: ~45 geometries and
~50 draw calls, counted against whichever effect was running at that moment. Seen in my runs at game time
0.5058-0.5075 on `sig swirlseal` twice, `status heal` once, plus a 1-geometry step a little later (`status recoil`,
`status curse`, `status shield`, `status down`) and once `crownjewel: 19 extra draw calls`. The Swirl Seal is the last
signature move, so it was simply where nightfall usually landed (the list grew over the waves).

**Fix (test).** The spec stops the clock at 0.25 while it counts (`Object.defineProperty(g, 'time', ...)`, next to its
existing `creatures.update = () => {}`); effects never read the clock. I did not change the game: freezing night
people would be changing behaviour for a measuring artefact.

**Runs.** Before: 3 runs on this branch's base, all FAIL (45 / 45 / 1 geometries "left"). After: 2 runs, both
"All checks passed" (1301/33 -> 1301/33, 1217/33 -> 1217/33).

## 2. `touch`: "flying: Jump says Up in the same place; no Down button"

**Cause (test).** The game is right: `touch.setButtons({ sky: true })` writes "Up" on `#btn-jump` and `#btn-down`
stays hidden (owner 2026-11-09). But the spec called `setButtons` in one `page.evaluate` and read the DOM in the
next; the game's own `updateTarget` calls `setButtons` every frame from what the player really does (standing, not
flying), so a frame in between put "Jump" back before the read (the failure showed `text: "Jump"`, Down hidden).

**Fix.** Set `sky: true` and read the buttons in ONE evaluate (one JS task, no frame can run in between).

**The two flakes.**
- "after a reset the joystick walks again": caught it failing with the joystick holding the finger (`joy.y` -1) but
  `vel` 0: the first joystick walk had ended pressed into a corner (pos x / z both `.301` = 0.3 from a block), and
  the second walk pushed the same way. Fix: turn the player round (`yaw += PI`) before the second walk; back the way
  it came is always clear.
- "the action button breaks a block": the fixed 300 ms wait became a `waitForFunction` on `world.edits.size`, and if
  the first tap broke nothing (it came before the game had a block under the crosshair) it waits for "Break" bright
  and taps once more (logged when it happens). I could not reproduce this flake in my runs.

**Runs.** Before: FAIL "flying" (and once "joystick walks again"). After: 2 runs, all checks passed.

## 3. `hide-seek` after `friend-games`: "Kid is asked" never came

**Reproduced** at once: `FRIEND_ONLY=tag node run.mjs friend-games hide-seek` failed the first time, with Kid's
debug line `fence: true`, seed 556018767.

**Cause (test, seed-dependent, not the order).** Every new game has a random seed. The spec stands both players on
platforms at y 42 at fixed offsets from the spawn point (dx -20..40). For seed 556018767 the Champion's Tower box
(x 120..134, y 1..47) starts 1.5 blocks east of the spawn (118.5), so Kid's platform at spawn + 4 was inside the
Tower's box. `hideseek.js` `busy()` includes `inGym()`, so Kid answered `no` (busy) and was never asked; Dad's
"Kid is busy" toast had faded by the time the spec printed the toasts. No state leaks between specs: every spec
gets fresh contexts (own localStorage), and `openPair`'s BroadcastChannel stand-in is per context and relays only
to its own pair. Running right after `friend-games` was a coincidence (a few seeds in a hundred do this).

**Fix (test).** `ORIGIN()` in the spec: the spawn point, or the nearest spot along x / z from it (steps of 4, up to
120) where the whole strip the spec uses (dx -24..44, dz -3..3, y 40..46) is outside every gym / Tower / keep box;
`standAt` and the bump step use it. Both players share the world, so both pick the same spot. A probe on seeds
556018767 / 12345 / 22: the old spot was inside the Tower box for the first; the new spots (moved 64 / 12 / 4 blocks)
are clear for all three. The game's rule (no hide and seek asked from inside a gym) is right and unchanged.
(friend-games' tag uses spawn-relative platforms too, but `friendgames.js` does not refuse inside gyms.)

**Runs.** Before: `FRIEND_ONLY=tag node run.mjs friend-games hide-seek` 1 run, FAIL (crashed at `#ask-yes`).
After: the same pair 3 times: `hide-seek` "Kid is asked" PASS and hide-seek all checks passed in all three; run 3 had
one unrelated `friend-games` failure (below).

## Still flaky / not done

- `friend-games` (tag) "afterwards the friend's lead creature is back, and the usual arrow" failed once (run 3 of the
  pair above), then passed 3 times alone (`FRIEND_ONLY=tag`). Its guide-text half was read once with no wait; I split
  it: the "usual arrow" (`/Next:/` in `ui.guideText`) now waits up to 20 s, and a failure prints both halves'
  state (`inGame`, `lead`, the guide text), so the next failure says which half it is. Cause not found.

- I ran `friend-games` only as `FRIEND_ONLY=tag` before `hide-seek` (the cause turned out to be the seed, so the
  other parts do not matter).
- The `touch` "breaks a block" flake was not seen; the retry is a guess at its cause (a tap before a target).

## For CLAUDE.md

- Remove the Open items line "The `touch` spec's check 'flying: Jump says Up ...' fails on `main` ... (timing)."
- Remove the Open items line "The `hide-seek` spec's first invite failed twice when it ran right after `friend-games`
  ..."; optionally add under Testing gotchas: "Specs that build platforms at offsets from the spawn point must keep
  out of gym / Tower boxes (random seeds put the Tower right beside the spawn now and then; hide-seek's `ORIGIN`)."
- Remove the Open items line "The `fx` spec's 'all 120 effects ... removed' and 'no geometries or textures leak' fail
  on `main` ..."; optionally add under Testing gotchas: "A spec that counts geometries or draw calls over minutes must
  stop the clock: nightfall shows the night gyms' people and saucers (fx.mjs pins `game.time`)."
