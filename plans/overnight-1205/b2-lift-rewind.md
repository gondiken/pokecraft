# Overnight 2026-12-05/06, task B2: the Glass Maze's and the Clock Bridge's endings (+ step E)

Branch `overnight/b2-lift-rewind` (from `claude/upbeat-cerf-dn3fnf` at 6891015). The owner's question for the Ink Marsh ("again just
a treasure chest? what's the point?") now has an answer at Lift's and Rewind's big places too: each ends by **freeing a creature**, who
then waits at Inkpot Camp (`src/campfriends.js`).

## What was built

1. **Puzzlet in a bubble (the Glass Maze, Lift).** A little Puzzlet (Mind, a jigsaw piece "looking for the friend it fits with") is stuck
   in a soap bubble up under the cap of the gold cup's cell, at the maze's TOP. The bubble is one more float stone (`bubble: true`,
   `BUBBLE` in liftrewind.js): the same Lift rule (look + "Lift!", it goes where you point, lags, bonks home on any touch, the same two
   shutters on the maze's own clock). It is the stone's way **backwards**: down the maze from the top to the start cup at the bottom.
   Reaching the start cup's middle (`BUBBLE.out` 0.45) pops it: Puzzlet is free. A bubble never falls: dropped or bonked, it floats back
   up to where it was stuck (lifting it floats it DOWN out of its cap, so a lift never bonks at once). Seen from 16 (`BUBBLE.reach`):
   it is high up, so you stand back to see it over the maze's floor. First time near: "A little Puzzlet is stuck in a bubble at the top!
   Float it down to the bottom cup." A non-lifter pressing at it gets one heavy why line, like a stone.
2. **Ringaling stopped in time (the Clock Bridge, Rewind).** When the bridge starts falling, a Ringaling (Time, an alarm clock) tipped
   off the last plank and stopped in mid-fall, grey, just beside the last plank (`RING`, `L.ring`). "Rewind!" aimed at it turns it back,
   but only **from the last plank** (`RING.near` 1.6; from the islet: "Too far! Turn Ringaling back from the last plank.") and only if you
   **keep still by it for `RING.cast` 1.2 s** while its colours come back ("Stay by Ringaling while time turns back!"; stepping away =
   "Time stopped again!"). The skill: the last plank must hold for walking there, the 1.2 s, and stepping back onto the islet, so you
   wait on the islet, turn the last plank back when it falls, and go only while its hand is far from the top. Pressing the moment you
   are by it usually drops you (puffed back to the top step). Waiting on the islet, a last plank gone too late to turn back comes up
   again and falls 0.8 s later (`RING.again`), so a slow child is never stuck there (found by the iPad test: before, only jumping off
   and being puffed back healed it). The bot rows did not change.
3. **Freed = saved at once, the Camp fills up.** Both go through `rescueHere(game, id)` (campfriendslive.js): key `pw:wobble:puzzlet` /
   `pw:wobble:ringaling` in `beaten`, `save(true)`, `ui.celebrate("Puzzlet is free!" / "Ringaling is free!", "... It waits for you at
   Inkpot Camp.")`. Registered once at module load with `addCampFriend` (spots `glassmaze` [10, 4], `clockbridge` [11, -1]; their lines
   "I fit right in here! Thank you for bringing me down." / "Ring ring! Time is ticking again. Thank you!"). Drawn: the bubble with Puzzlet
   grey inside, a hop out and a puff; Ringaling grey and tipped with motion lines, winding back into colour, ringing over to the islet, a
   puff. After a reload the saved key is the truth (`setFreed`; wobblelive.js syncs it every frame unless an ending is playing), so
   "Start this world over" puts both back.
4. **Step E** (wayshelp.js, no edit there): `LiftRewindRun.help = new WaysHelp()`; the Glass Maze's clock (`mazeT()`, the shutters) is
   `help.clock('glassmaze', t)` (a bonk in the maze = a miss, the gold cup or Puzzlet = won) and the Clock Bridge's hands are
   `bridgeT` = `help.clock('clockbridge', t)` (a puff = a miss, the islet / Ringaling = won). Normal with no misses = bit for bit as
   before (all old rows print the old times). Neither is a `WAYS_EDGE` place: the naive players stay at 0 on Easy too (measured below).
5. **The chests stay** as small extras (the maze's gold cup case and the bridge's islet chest); the Puzzlet bubble is independent of the
   stone (you may do either first).

## Choices and why

- **Puzzlet and Ringaling** (existing species, Mind and Time): Lift is Mind's, Rewind is Time's, and both fit a story a child gets at a
  glance (a bubble stuck at the top; a clock frozen in mid-fall).
- **They stay at the Camp, they do not join the team** (`join` false): Rubbit already joins from the Ink Marsh, and a Camp that fills up
  is the reward the brief describes. One line each to change (`join: true` in their `addCampFriend`). Owner question below.
- **The bubble goes DOWN the maze**: the same rule and the same shutters as the stone, but the other way round, so the place is "played
  again" with one more idea (from the top you cannot see the shutters the same way), not a new rule.
- **Ringaling needs keeping still on a falling plank**: Rewind's meaning (turn time back) applied to a creature, and the skill is the
  bridge's own (read the hands), not one press. Pressing from the safe islet never works (`islet` bot 0).
- **Bubble reach 16 / standing back**: from close under it the maze's own floor hides it; tested with the bots (stand 1.5 west, 6.5 south).

## Bot tables (`node tests/waysbots.mjs`, WAYS_PLACES=lift,rewind; wins / tries, 60 fps and 20 fps)

Normal (misses never help: `WAYS_HELP.misses = false`, the old rows unchanged bit for bit):

| row | 60 fps | 20 fps | want |
| --- | --- | --- | --- |
| maze.skilled / alien | 4/4 (14.58 s) | 4/4 (14.7 s) | always |
| maze.kid | 4/4 | 4/4 | mostly |
| maze.straight / cut / noWait | 0 / 0 / 0 | 0 / 0 / 0 | never / any |
| bubble.skilled / alien | 4/4 (16.68 s) | 4/4 (16.75 s) | always |
| bubble.kid (0.35 s late) | 4/4 (17-34 s) | 4/4 (26.9 s) | mostly |
| bubble.straight / cut / noWait | 0 / 0 / 0 | 0 / 0 / 0 | never / any |
| bubble.timer / flier / climber / onFoot | 0 | 0 | never |
| bubble.reload (freed in the save: gone, not liftable, also after stepping) | true | | |
| bridge.skilled | 6/6 | 6/6 | always |
| bridge.kid | 3/6 | 2/6 | (as before B2) |
| ring.ring / ring2 | 6/6 (~8.6 s) | 6/6 | always |
| ring.ringkid | 3/6 | 2/6 | any (the bridge kid's own limit) |
| ring.rush (presses the moment it is by it) | 1/6 | 1/6 | any |
| ring.islet / walk / careless / lifter / sprinter / onFoot | 0 | 0 | never |
| ring.reload | true | | |

Easy (`PC_DIFFICULTY=easy`): maze / bubble skilled and kid 4/4, naive 0; bridge.kid 6/6 and 5/6; ring 6/6, ringkid 6/6 and 5/6, rush
5/6 and 4/6 (it still has to cross the bridge and keep still; Easy's slower hands give it the time), islet / walk / careless / sprinter 0.
Hard (`PC_DIFFICULTY=hard`): skilled rows all win; bridge.kid 0, ringkid 0, rush 0, every naive row 0.
Easy + `WAYS_KIND=max`: every skilled and kid row wins, naive rows 0.

## Browser tests (tests/specs/ways.mjs, `PC_CHROMIUM=/opt/pw-browsers/chromium`)

New parts:
- `liftend` (87 s): PASS all 4. As Thinkit at the maze's foot: the toast, "Lift!", E lifts the bubble; steered down with the look cell by
  cell, waiting at each shutter (E key events to lift again if needed; 0 bonks, 1 lift); "Puzzlet is free!", key saved at once; a
  reload: Puzzlet at the Camp, the bubble gone (`free`).
- `rewindend` (63 s): PASS all 4. Flipsand put on the landing (the bridge falls, the toast), then on the islet (crossing itself is the
  `rewind` part's): "Too far!" from the islet; then a player in the page with real E / W key events: rewinds the last plank, steps
  onto it by Ringaling when the hand is far, E, keeps still: "Ringaling is free!", saved; reload: Ringaling at the Camp.
- `liftrewindipad`: both endings on an emulated iPad: a tap on the bubble lifts it (the steering is the look, as a finger drag would),
  the round button turns the last plank back, a tap on Ringaling frees it, both at the Camp after a reload. The plank's Rewind! is sent
  as the round button's own pointer / click events from inside the page (page.tap's round trip at 1-2 fps made the plank never hold
  long enough), and the iPad player's margin is 0.2 s instead of 0.6 s (its frames are longer). `LRE_PART=lift|ring` runs one ending.
  Its first runs found the "stuck on the islet" case above. Final results: see "Final runs" below.

First `liftend` run FAILED and found a real bug: `after a reload: glassmaze wait at Inkpot Camp ({"friends":["glassmaze"],"bubble":"rest",
...})`: a freed bubble went down the falling branch of `step` and landed as a liftable stone again. Fixed (`state === 'free'` is skipped
in `step`), and the bots' `bubble.reload` check now steps the run 2 s before checking.

Screenshots in `plans/chapter3/lift-rewind/`: `liftend-bubble.png`, `liftend-steer.png`, `liftend-free.png`, `rewindend-stopped.png`,
`rewindend-free.png`, `liftrewind-end-camp.png`, and the iPad's `ipad-*end-*.png`.

## Final runs (after the last change)

- `liftrewindipad` 238 s: 6/6 PASS (both endings with taps, both at the Camp after a reload).
- `rewindend` 60 s: 4/4 PASS. `liftend` 87 s: 4/4 PASS (run after the freed-bubble fix; the later change touched only the bridge).
- Re-runs of the old parts: `lift` 7/7, `rewind` 4/4, `liftipad` 6/6 PASS.
- Node: `WAYS_PLACES=lift` and `WAYS_PLACES=rewind` bots exit 0 (rows as in the tables); `node tests/campfriends.mjs` passes;
  spec `difficulty` (`DIFFICULTY_ONLY=node`) passes.
- Not run: the whole `ways` spec and the other ability places' parts (shared machine; B1 / B3 / B4 own them).

## Questions for the owner

1. Should Puzzlet and Ringaling **join your team** (like Rubbit) or keep waiting at the Camp? (Now: the Camp.)
2. On Easy, a child who rushes to Ringaling and presses at once wins 4-5 of 6; is that kind enough or too kind? (Normal 1/6, Hard 0.)
3. The bubble is high up and seen best from a few steps back; is it clear enough, or should it glow / bob more?

## What is left

- The two endings have no Easy-only extras (`EASY_GAMES`); not needed by the numbers.
- The Glass Maze's stone and Puzzlet's bubble share one maze clock; doing both at once is possible (no bot plays that).
- The desktop `rewindend` starts on the islet (the crossing is the `rewind` part's); a full crossing + rescue run would take minutes more.

## Files touched

- `src/liftrewind.js` (the rules), `src/wobblelive.js` (B2-marked: imports, the LiftRewind piece's drawing and events, `fitModel` /
  `greyModel` helpers), `tests/waysbots.mjs` (B2-marked: `bridgeBrain` ring kinds, `runLift` bubble rows, `runRewind` ring rows),
  `tests/specs/ways.mjs` (parts `liftend`, `rewindend`, `liftrewindipad`, the header), screenshots, this report. `wayshelp.js` unchanged.

## For CLAUDE.md

- liftrewind.js (B2): the endings: `BUBBLE` (Puzzlet in a bubble at the Glass Maze's top, a float stone with `bubble: true` floated DOWN
  to the start cup; never falls, a drop / bonk floats it back up) and `RING` (Ringaling stopped in mid-fall by the Clock Bridge's last
  plank: "Rewind!" only from that plank, keep still `cast` 1.2 s; `ring.state` frozen / winding / free); `LR_FRIENDS` keys
  `pw:wobble:puzzlet` / `pw:wobble:ringaling`, camp friends `glassmaze` / `clockbridge` (stay at the Camp, `join` false); `setFreed` /
  `isFreed` (wobblelive.js syncs from `beaten`); step E: `help` = `WaysHelp`, `mazeT()` / `bridgeT` are its clocks `glassmaze` /
  `clockbridge` (Normal with no misses = as before). Bots rows `bubble.*` / `ring.*` in `runLift` / `runRewind`; spec `ways` parts
  `liftend|rewindend|liftrewindipad`.
