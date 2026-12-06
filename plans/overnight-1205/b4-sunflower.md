# Overnight 2026-12-05/06, task B4: the Sunflower Steps' ending + step E

Branch `overnight/b4-sunflower` (from `claude/upbeat-cerf-dn3fnf` at 6891015). The Sunflower Steps (Heal, `src/growheal.js`) ended in a
chest. Now they end with a rescue and a lasting change.

## What was built

**Budling in the Scribble's thorns.** Budling (an existing Grass creature: "the flower on its head opens up on sunny days") is the
sunflowers' little gardener. The Scribble hung it in a ball of thorny scribble on a string over the LAST sunflower: that is why the
flowers wilted. It is drawn grey inside ink strokes (one red), the string going up into the sky (`GrowHeal.drawBud`).

**The skill (timing while riding, plus keeping still):**
- While Budling is caught, the last head holds its top longer (`BUD.swings` x `BUD.period` = 7.2 s, was 2 s) and **sways** along z, toward
  Budling's ball and back (`BUD.sway` 1.2 blocks, a sway every 3.6 s; `swayAt`, carried into `FlowerSeat.where`).
- **Heal!** is offered only while you ride the last head and look at the ball. A heal takes `BUD.cast` 0.7 s of keeping still, and lands
  only if Budling stays within `BUD.close` 1.0 (measured along the sway, your feet to the ball) the WHOLE time (`budFail`, a closed form
  of the flowers' clock decided at the press, so 60 / 20 fps agree). From the head's middle it never reaches: you must walk to Budling's
  side of the head (a head is only 1.3 round: careful) and press as the sway carries you toward it.
- **The ball glows gold exactly while a heal now lands** (`budGlow`, like the next head's glow the owner asked for on 2026-12-02).
- Pressed at any other moment (too early, while rising, at the far end of the sway) **the thorns flick you off the flower**: you fall to
  the foot and climb again (`flick`). Walking or hopping during the heal stops it quietly ("Keep still while you heal!").
- One short line when you board the last head the first time: "Budling is stuck in the thorns! Stand by it and Heal! when it glows."

**Freed:** colours back, a hop and a spin, a yellow puff, `rescueHere(game, 'sunflower')` (campfriends: key `pw:wobble:budling` in
`beaten`, saved at once, `ui.celebrate('Budling is free!', 'The sunflowers bloom for good. Budling waits at Inkpot Camp.')`).
Budling stands at Inkpot Camp (spot [-11, -1]) and says "The sun is out again! My flowers say thank you." once a visit.

**The lasting change: the sunflowers bloom for good** (`setBloomed`): no flower wilts again; each head goes up and down by itself
(`BLOOM`: up at the old rise speed, 3.5 s at the top, down, 2.5 s rest), each one `lag` 4 s after the one before, so the next comes up
level with yours about a second into your top: hop across. **Anyone rides them up** (a non-healer, you on foot, a flier, a friend):
a quick way up for good. The need place `sunsteps: heal` is taken out of `world.needPlaces`. Freeing it while riding the last head starts
the bloomed field with that head still up (no jump). The saved key is the truth each frame (a reload; "Start this world over" clears
`pw:wobble:*` and the wilted flowers, Budling and the need place come back).

**Step E (`wayshelp.js`):** the flowers have their own clock `'sunsteps'` (`GrowHealRun.ct`): the heads' perk / rise / hold / droop,
the sway, the next head's glow and Budling's glow all run on it; the heal's 0.7 s of keeping still stays in real seconds. A miss = a fall
back to the foot after riding (`fell`, also after a flick); won = Budling freed. Normal with no misses = `ct === t` exactly: the old
steps' bot times print exactly as before (except the last flower, which the ending changes on purpose: longer top, sway). Not in
`WAYS_EDGE`: a slower clock slows the head you ride and the next one together, so the naive shortcuts (heal at once, at the top,
mashing) stay wrong on every level (measured below).

## Choices (and why)

- **Budling** (Grass): its own description is about the sun and flowers; a Grass creature heals too, so it is "one of us" for Heal. No new species.
- **Budling does not join your team** (`join: false`): the Camp should fill up, and the Ink Marsh's Rubbit already joins. Owner question 1.
- **The chest stays** on the pillar as a small extra (+3 Capture Cubes, as before).
- **The sway, not a moving ball:** the window comes from the head you ride, so every ride gets the same two sways (a ball on its own
  clock would often swing by while your head was still rising: no fair chance). Two sways = two chances a ride.
- **A flick sends you down** (the whole climb again, about 13 s): it makes mashing hopeless (mashing presses the moment the button says
  Heal!, while the head still rises). Kind help then slows the flowers' clock after misses.
- **Distance along the sway only** (not across): where you stand left / right on the head does not matter; only "go to Budling's side".
  Standing at Budling's side makes the window bigger (0.66 s at 0.85 from the middle, 0.81 s at 1.0), which is the skill.
- **Not offered from the pillar** (Budling is out of reach from there) and not from the middle-height heads.
- **Bloomed heads are rides for everyone**, by the same boarding rule; `lag` 4 s was picked so the next head comes level about 1 s into your top.
- **Nothing sent in play together** (as the other Wobbleland places): each player frees their own Budling.

## Bot tables (`WAYS_PLACES=heal node tests/waysbots.mjs`, the real Player, 6 tries, 60 / 20 fps; won = Budling free, bloom rows = on the pillar)

| row | what it does | Normal | Easy | Hard | Easy + `WAYS_KIND=max` | want |
| --- | --- | --- | --- | --- | --- | --- |
| budGlow (Snugbun), Food, Pixie (flier), Grass | to Budling's side, E as the ball glows, still | 6/6 · 6/6 each | 6/6 | 6/6 | 6/6 | always |
| budKid | the same 0.35 s after the glow starts | 6/6 · 6/6 | 6/6 | 6/6 | 6/6 | mostly |
| budLate | 0.7 s after the glow starts | 0/6 · 0/6 | 0/6 | 0/6 | 2/6 · 6/6 | any |
| budMiddle | stays in the head's middle, E on glow | 0/6 · 0/6 | 0 | 0 | 0 | never |
| budMash | E every frame on the last head | 0/6 · 0/6 | 0 | 0 | 0 | never |
| budEager | E as soon as it is offered | 0/6 · 0/6 | 0 | 0 | 0 | never |
| budTop | E as the head reaches its top | 0/6 · 0/6 | 0 | 0 | 0 | never |
| budFidget | E on glow but walks toward Budling meanwhile | 0/6 · 0/6 | 0 | 0 | 0 | never |
| budPillar | hops to the pillar, mashes from there | 0/6 · 0/6 | 0 | 0 | 0 | never |
| bloomOnFoot / Flier / Climber / Healer | after the rescue: ride the bloomed heads up | 6/6 · 6/6 each (about 28.6 s) | 6/6 (30.4 s) | 6/6 (27.3 s) | | always |
| bloomReload / startOver / flickMiss | key kept -> bloomed, no wilts, no Heal! offer, place gone; cleared -> back; a flick + fall = 1 miss | true / true / 1 | | | | |

The old rows (skilled, food, pixie, late, eager, top, glow*, grass, the non-healers, the bud hut) print exactly what they printed before
(times unchanged on Normal; `glowAgrees` 566/566). On Hard `late` (the old "a bit late" steps row, want `any`) is 6/6 at 60 and 0/6 at 20 fps.

## Browser tests (`tests/specs/ways.mjs`)

New parts (`PC_CHROMIUM=/opt/pw-browsers/chromium WAYS_ONLY=healend|healendipad node run.mjs ways`):
- `healend` (real keys through the game's loop): mashing E at Budling = flicked off, falls; pictures of Budling in its thorns and of the
  glow; to Budling's side (W), E while it glows, keeping still: free, saved at once, the celebration, the team unchanged, the need place
  gone; the bloomed field: Blazehound (no Heal) rides the first head up; a reload: still bloomed, Budling at the Camp says its line.
- `healendipad`: the same on an emulated iPad: the round button says Heal! on Budling's side, one tap while it glows frees it; the bloom
  ride; the reload and the Camp.

Results: see "Test results" at the end.

Screenshots in `plans/chapter3/grow-heal/`: `sunend-ball.png`, `sunend-glow.png`, `sunend-free.png`, `sunend-bloom.png`, `sunend-camp.png`,
`sunend-ipad.png`, `sunend-ipad-bloom.png`, `sunend-ipad-camp.png`.

## Questions for the owner

1. Should Budling **join your team** (like Rubbit), or is "it waits at the Camp" right?
2. Is being **flicked off** (the whole climb again) too harsh for a mistimed heal? A gentler choice: a short "Ouch!" and a 1.5 s wait,
   but then mashing would sometimes win (it would need a second rule).
3. The bloomed field rides everyone up, but the only thing up there is the (opened) chest. Should the top get something (a view, a
   slide down, a seed for the Camp's garden)?
4. Budling's ball over a 43-high head is small on screen; a closer camera while you ride the last head may help a child see the glow.

## What is left

- The guide arrow does not point at Budling (the Steps never had one).
- No sound of its own (`heal`, `boing`, `win`).
- The bloomed heads stay in the old flower colours; they do not turn to the sun yet (the sky's sun is not in a shared place).

## For CLAUDE.md

Code map row `src/growheal.js`, add after "the bots' window).":

> **The ending (overnight 2026-12-05/06, task B4):** Budling caught in the Scribble's thorns in a ball over the last sunflower (`BUD`,
> `budBall`); while caught the last head holds its top `BUD.swings` x `period` and sways toward it (`swayAt`, `FlowerSeat.where`). Heal!
> only riding the last head: `cast` 0.7 s keeping still, lands only if Budling stays within `close` along the sway the whole time
> (`budFail`, closed form at the press); the ball glows exactly then (`budGlow`); otherwise the thorns flick you off (you fall), moving stops
> it. Free = campfriends `'sunflower'` (key `pw:wobble:budling`, `rescueHere`, saved at once; it waits at the Camp, never joins) and
> `setBloomed(true)`: the flowers bloom for good (`BLOOM`, `bloomAt`: up, hold, down, rest, each `lag` 4 s after the last: anyone rides
> them up), the need place `sunsteps` gone. Step E: the flowers' clock `ct` = wayshelp `'sunsteps'` (a fall after riding = a miss, Budling
> free = won); bots `runHeal` rows `bud*` / `bloom*`.

wobblelive.js `GrowHeal`: add "B4: Budling grey in its thorny ball with its string, gold diamonds while `budGlow`, its rescue (`rescueHere`),
the last head drawn swaying, bloomed heads in full petals; syncs `setBloomed` from the saved key each frame".

wayshelp.js row: add "the Sunflower Steps (`GrowHealRun.ct`, `'sunsteps'`)" to the wired places and remove "Sunflower Steps" from "Not yet".

Testing, `ways` line: add "`healend` (the Sunflower Steps' ending with real keys: mashing = flicked off, from Budling's side E while it
glows = free, saved, the field blooms (Blazehound rides a head), a reload, Budling at the Camp; `sunend-*.png`), `healendipad` (the
same with a tap)" and `healend|healendipad` in `WAYS_ONLY`; `bots` adds the `bud*` / `bloom*` rows of `runHeal` (`HEAL_ROWS=...`).

## Test results (2026-12-06)

- Node: `WAYS_PLACES=heal node tests/waysbots.mjs` = ok on Normal, Easy, Hard and Easy + `WAYS_KIND=max` (60 and 20 fps).
- Browser (`PC_CHROMIUM=/opt/pw-browsers/chromium`, one part at a time): `healend` 5/5 PASS, `healendipad` 4/4 PASS, `heal` 8/8 PASS,
  `healipad` 3/3 PASS.
- The first `healendipad` run failed: the tap arrived after the glow was over, because a CDP tap takes a few slow frames under software
  WebGL. The part now taps as the glow starts, with `force`. The game's rule was not changed.
- `sunend-camp.png` shows the Camp and Budling's line, but Budling itself is small or out of view. The check reads `campFriends` and the toast.
