# Eggs: two creatures, a nest by your fireplace (plan, 2026-12-11, not built)

Planning only: nothing here is built. Open questions for the owner are marked **(Q n)** and listed in section 9.

## 0. What the owner decided (2026-12-11)

The owner, on the first two drafts: "home eggs is the only one I like but one addition: this opens up after chapter 2 because wizard
gives us a nest or sth that we can put in our home in front of fireplace, and then on the nest we can choose the two creatures. my only
concern is the color mix and whether the game can handle that complication on top of everything else. if yes, the plan for the baby to
be the first form of one parent and knows a move from another parent is perfect. maybe the nest disappears upon an egg hatching, and maybe
we get new nests only: 1) upon clearing a region in wobbleland fully, 2) every month from the wizard. I think eggs don't have to
contribute to the story massively, they're just a separate thing that just opens up in chapter 2's ending."

So, compared with the first drafts:
- **Dropped:** eggs from scribble patches and knots, the basket, the Wizard's nest at the Camp full of eggs, twin eggs with a friend.
- **Kept:** two creatures make an egg; the baby is the first form of one parent's family and knows a move from the other parent; the egg's
  lines rub off as you adventure.
- **New:** the Wizard gives you a **nest** at the end of chapter 2; you put it by your fireplace; **one nest = one egg = one baby** (the
  nest is used up when the egg hatches); more nests come from clearing a Wobbleland region fully and from the Wizard once a month.
- Eggs are a separate thing, not part of the story. STORY.md and ROADMAP.md's older egg ideas are not followed (a pointer to this plan
  is in ROADMAP.md).

**The colour mix is not a complication** (the owner's worry): only the **egg's shell** shows both parents' colours, as two-colour stripes
or swirls on one egg model (two `TYPE_COLORS`, one small shader or two materials, built once per egg). **The baby is not mixed**: it is
its family's normal model in its normal colours, so battles, duels, the Book, trades, riding and photo mode see an ordinary creature with
one extra move. Nothing anywhere else has to learn about mixing.

**Owner 2026-12-13:** "Nest can be in front of the fireplace inside a finished cozy home." "Baby should hatch at level 1, no double XP. No
need to complicate things. I just want one extra advantage of having the baby, but not sure what it could be." "We also haven't discussed
the incubation period for eggs." Folded in below: section 3 (the cozy home), section 5 (level 1, the incubation, the extra advantage).

**Owner 2026-12-13 (answers):** the extra advantage = **an ability from the other parent AND always rideable if its kind can be**;
stats are NOT higher than a wild one's. Incubation by playing, not by the clock. Several nests at once are fine (rare anyway). Any two
creatures can make an egg. A missed month's nest is gone. The monthly nest comes when you talk to the Wizard. Asked: define what clearing a
region means (section 6).

## 1. The idea in one paragraph

At the end of chapter 2 the Wizard gives you a **nest**. You put it in front of your fireplace at home. At the nest you choose **two of
your creatures**; they snuggle into it and leave an **egg striped in both their colours**, then go back to your team. While you are out
adventuring (battles, scribble fights, places, walking about), the egg's **pencil-thin lines rub off one by one**. When they are all gone,
the egg rocks in its nest, and the next time you come home it **hatches** in front of the fire: a baby of one parent's family that already
knows a move from the other parent. The nest is used up. Clear a whole Wobbleland region, or wait for the Wizard's monthly present, and you
get another nest.

## 2. How it opens: the end of chapter 2

- **New Wizard's Allies:** right after the drawing board (studio.js `choose`, the chapter 2 ending's `celebrate` and toasts), one more
  toast and the nest is yours: *"A present from me: a nest! Put it by the fire at home. Two creatures in it, and you'll see..."*
  The hotbar gets the nest (section 3). That is the only words the feature has; everything else is seen.
- **Players who are already Allies** (old saves): the next time they talk to the Wizard (his island in the Swirl or Inkpot Camp), he says
  the same line and gives the nest, plus one nest for each Wobbleland region they already cleared fully (section 6), at most 4 today.
- Nothing about eggs appears before that: no button, no chip, no Book line.

## 3. The nest

- **Not a block** (block ids are used up: CLAUDE.md "free are only 137-139", and those are spoken for). The nest is a **thing you hold**:
  a count in the save (`eggs.nests`), shown as one more hotbar slot 🪺 with its ×n like the limited blocks, greyed at 0.
- **Putting it down (owner 2026-12-13: in front of the fireplace inside a finished cozy home):** with the nest picked and the crosshair on
  the floor right in front of the Fireplace of a home that qualifies as Cozy (T22 `homes`, its types include `cozy`; one of the four cells
  beside the Fireplace, the floor under it free), the action button says **"Put nest"**. It sits there as a model (twigs, straw, a soft
  glow from the fire). Anywhere else the button stays dim, and a tap says why in one line: no home yet *"Put it by the fire in your cozy
  home!"*, a home that is not cozy yet *"Your home isn't cozy yet. Look at its panel!"* (the home panel already lists what is missing).
- **If the home stops being cozy** (a wall broken), the nest and egg stay and nothing is lost; the egg just waits (no lines rub off) until
  the home is cozy again, and the home's meter says so.
- **Picking it back up:** an empty nest (no egg in it) can be broken like a block and goes back into your hand. A nest with an egg cannot
  (the egg would be lost); the line is *"Wait for your egg to hatch first!"*
- **Saved** in the save's `eggs.placed` (`{ x, y, z, egg }`), **main world only** (realms and Picture Worlds have no homes, and
  chapter 2's worlds are locked). A broken Fireplace leaves the nest where it is (no rule changes under your feet).
- **Several nests at once:** if you hold more than one, you can put them by different fireplaces (or both sides of one), each with its own
  egg (owner 2026-12-13: fine, it will be rare).
- **Play together:** a friend visiting your world sees your nests and eggs (the `home` message pattern), cannot use them.

## 4. Choosing the two creatures

- Walk up to an empty nest: the action button says **"Choose two"** and opens a small panel: your team and box (the box's sort and Filter,
  as everywhere), tap two. **Any two creatures** (owner 2026-12-13).
- Tap **Make an egg!**: both hop out by the nest (their real models), snuggle in for a moment with a little cloud of hearts, and hop back
  into your team / box. **The egg appears at once**, striped in both parents' type colours. The parents are never used up or away.
- **Never a parent:** Zenithar (legendary), your guardian (the part kit), and the same creature twice. A creature in a trade's escrow is
  not in your box, so it cannot be picked anyway.
- What the egg will be is decided right then, from the egg's uid (no later `Math.random`), and saved in the egg; it is hidden until it hatches.

## 5. The egg, its lines and the hatch

**What's inside (owner: "perfect"):**
- **Its family:** the first form of one parent's family, half and half (walk `evolve` backwards: a Blazehound parent gives its first form).
  A family with one form gives itself.
- **A move from the other parent:** the baby knows one move the other parent knows: its strongest attack (or a help move if it has none),
  **even of another type**: a Fire baby from a Fire + Ice pair can hatch knowing an Ice move. That is the reason to plan pairs. The Book
  says *"Learned from Frostlet"*. Not a big move (T25: wild and young creatures never start with one); if the other parent knows only big
  moves, the baby gets the other parent's family's first ordinary move.
- **Its level (owner 2026-12-13):** **level 1**, no XP boost. A real baby: first form, it evolves the usual way.
  **(Replaced 2026-12-13, see section 9: two abilities picked at the nest, one from each parent.)**
- **The extra advantage (owner 2026-12-13: "one extra advantage ... not sure what it could be"), recommended: an ability from the other
  parent.** Besides the other parent's move, the baby also gets **one ability of the other parent's type** (chapter 3, abilities.js), so a
  Fire baby from a Fire + Ice pair can also **Freeze** in Wobbleland. It is the guardian's chosen-ability rule (`ab`, `cleanChoice`: never
  Fly, which comes from a body with wings) on an ordinary creature: `abilitiesOf(sp, c)` adds `c.ab`. Shown as one more chip on its card,
  with a small 🥚 corner. Why this one: it is something no wild creature can ever have, it makes planning the pair matter (which two
  creatures, for which place), and it fits the game the son plays now. Every ability place still needs its ability (the bots check the
  ability, not the type), so nothing gets a shortcut. Which of the other parent's abilities: the one listed first for its type, or (**Q1**)
  you pick it at the nest.
- **And always rideable** (owner 2026-12-13: "extra ability + rideability"): if its kind can be ridden at all (`TRAITS.rideable`), the
  baby can (wild ones only 1 in 4): `traits` gets `rideable` at hatch time when `canHave`. **Its stats are a wild one's** (owner: no higher).

**The incubation (owner 2026-12-13: "we haven't discussed the incubation period"), recommended: by playing, not by the clock.** The
egg wears **8 pencil lines**. Every adventure rubs some off, on every egg in your nests at once, from
anywhere (one rule, one table in `eggs.js`):

| Event (anywhere) | Lines | Already an event in |
| --- | --- | --- |
| Win any battle | 1 | main.js `onBattleEnd` |
| Win a scribble fight in Wobbleland | 2 | scribble.js `finishExit` |
| Finish a Wobbleland place, rescue a Camp friend, a hills step | 2 | campfriends.js `rescue`, hillsrun.js keys |
| Walk, ride, fly or swim 300 blocks (summed) | 1 | main.js (player position each frame) |

About **10-20 minutes of play**, so a nest made at the start of a session hatches before it ends. (Owner 2026-12-13: by playing, not by the clock. 8 lines unless
the owner wants it longer after trying it.) No clock that runs while the game is closed, no "come back in 2 hours", nothing that can go wrong: an egg
never cools down and a lost battle takes nothing away. **While you are away** a small chip `🥚 3` (lines left; `🥚 ✓` when ready) sits by
`#party-mini`, so the child knows when to go home; a tap on it opens "Where to go" with a 🪺 row to the nearest nest (T39a).

**The hatch:** a ready egg rocks in its nest. Walk up to it (within 3 blocks, not in a battle, ask or panel): it rocks three times, cracks,
and the baby pops out in a puff of both parents' colours. `ui.celebrate`: *"Your egg hatched! It's a Frostlet!"* It joins your team (or
the box when the team is full), the Book marks it caught, and **the nest crumbles into a few twigs** (the nest is used up). Saved at once
(`save(true)`): the egg and nest go, the creature comes, in one save.

**Hatched by you:** the baby has a small 🥚 badge on its card and on its Book page *"Hatched by you. Parents: Blazehound and Frostlet."*
(a traded one keeps it).

## 6. Getting more nests

- **Clearing a Wobbleland region fully** (owner's rule 1). **What it means:** a region is cleared when **every scribble patch in it, its knot
  (the big Grumble fight) included, has been won at least once** (scribble.js, `regionState(beaten, region)` gives `n === of`). The ability
  places, chests and Camp friends in it are not needed. Today, from `PATCHES`:

  | Region | Patches (knot included) | Nests |
  | --- | --- | --- |
  | Puddle Meadow | 6 | 1 |
  | Slippy Lake | 7 | 1 |
  | Glowcap Caves | 7 | 1 |
  | Scribble Castle (Bumpy Hills) | 7 | 1 |

  So **4 nests** from regions today, one for each; each later region with patches (Clockwork Toytown, the Big Knot...) adds one by itself.
  The Practice Book and Doodle Downs have no patches, so they give none. The moment the last one is won, the Wizard's toast: *"The whole
  lake is clean! Here, another nest."* `nests + 1`, **once per region** (a mark key `pw:wobble:nest:<region>`, so a patch that scribbles
  itself back and is won again never gives a second one).
- **Every month from the Wizard** (owner's rule 2): the first time you play in a new calendar month (by the device's date), the next talk
  with the Wizard (island or Camp) gives a nest: *"A new month, a new nest!"* Saved as `eggs.month: 'YYYY-MM'`. No pile-up: a month you
  didn't play is simply missed (owner 2026-12-13). Talking to him is the moment, so the child sees where it came from (owner 2026-12-13).
- A child who never goes to Wobbleland still gets a nest a month.

## 7. How to build it (for the builder session)

**Files:**
- `src/eggs.js` (pure; `SPECIES` / `MOVES` handed in, like `registerMoves`): `EGG` (`lines` 8, `walkPer` 300, `level` 1), `RUB` (the table above), `firstForm(species)`, `makeEgg(a, b, seed)` -> `{ uid, parents: [spA, spB], types: [colourA,
  colourB], species, move, ab, rubbed: 0 }`, `rub(eggs, event)` -> events (`rub`, `ready`), `linesLeft`, `hatchInto(egg, makeCreature)`,
  `canParent(c)`, `monthKey(date)`, `loadEggs` (cleans: whole counts, known species and moves, junk dropped).
- `src/eggslive.js`: `createEggs(game, { save })` -> `game.eggs`: the hotbar slot and "Put nest", the nest models and their eggs (drawn
  only in the main world, within 40 blocks), "Choose two" and the panel, the snuggle, rubbing, the chip, the hatch scene, the Wizard's
  gifts (studio.js `choose` and his talk call `game.eggs.gift(why)`), the region rule, `info()` for tests.
- `src/eggprops.js`: the nest, the striped egg (two colours, its lines as thin strips hidden one by one), the crack, the twig crumble.
  `tests/egg-preview.mjs` photographs them.

**Save:** a new field **`eggs`** = `{ nests, placed: [{ x, y, z, egg | null }], month, got: [regions] }` (the region marks may also be
keys in `beaten`). Creature fields (optional, old saves have none): `hatch: { parents: [a, b], by }`, `abs` (the two abilities picked at the nest, cleaned with
`cleanChoice`; abilities.js `abilitiesOf` gives exactly them + Fly when the kind flies). `swapcore.js` `cleanCreature` keeps `hatch` and `abs`. No `WORLD_VERSION` (the nest is no block) and no duel `VERSION` bump (a duel
copies species, level and moves; the badge is a look).

**Hooks (one line each, `game.eggs?.rub(...)`):** main.js `onBattleEnd` (a win), scribble.js first win (+ the region rule), campfriends.js
`rescue`, hillslive.js step keys, main.js after `player.update` (distance while playing), studio.js `choose` and `talk` (the gifts),
main.js `breakBlock` / `interact` (Put nest, Choose two, the hatch).

**Tests** (spec `eggs`, `EGGS_ONLY=rules|nest|egg|hatch|gifts|old|ipad`):
- rules (Node): `firstForm` for every family, the same egg from the same seed, the other parent's move (another type, never a big move),
  rubbing sums, month keys, `loadEggs` drops junk, never lost: a reload between any two steps keeps exactly one of nest / egg / creature.
- nest (browser, real keys): the ending gives a nest, the slot, "Put nest" only in front of a fireplace (dim + its line elsewhere), break
  an empty one back, a full one refuses.
- egg / hatch: Choose two (team and box, Filter), the snuggle, the striped egg, a battle and a walk rub lines, the chip and the 🪺 row, the
  hatch at home, the baby's move and badge, the nest gone, a reload.
- gifts: a region cleared = a nest once, a patch scribbled back = none; a new month at the Wizard = a nest, the same month = none.
- old: an Ally save gets its nests at the next talk. ipad: taps for everything.

**Build order:** one session: the nest, two creatures, the egg, rubbing, the hatch and the gifts are small and need each other. Then (if
wanted) the rideable rule and anything the questions add.

## 8. Ideas left out (and why)

- Eggs from scribble patches, a basket, the Camp's egg nest, twin eggs with a friend: dropped by the owner (2026-12-11).
- A brand-new creature mixing both parents' bodies: a new kind of creature everywhere (models, battles, duels, Book, trades); the owner
  liked "one family + the other's move" instead.
- The parents staying over at home for a while: it takes two creatures out of play for no gain; the snuggle shows the pairing instead.
- A hatching mini-game, warmth, a bond meter: special cases everywhere (the owner's older note).

## 9. Questions for the owner (still open, 2026-12-13)

All decided. Owner 2026-12-13: **"I thought baby would have two abilities (one from each parent) and it'd be possible to pick them.
This would be besides flying of course if it has wings. 8 lines are fine."** So the baby has exactly two abilities, picked at the nest,
one from each parent (any of that parent's abilities, a hatched parent's own picks too; never Fly, never the same twice), plus Fly when
its kind flies (its type has Fly). This replaces the "one ability of the other parent's type" above (the extra advantage).

## 10. Built (2026-12-13)

Files: `src/eggs.js` (rules), `src/eggslive.js` (the game side), `src/eggprops.js` (nest and egg models); spec `eggs`, Node check
`tests/eggscheck.mjs`; pictures in `plans/eggs/`. Choices made while building (easy to change):
- Abilities: when two creatures are tapped, the panel shows "From A:" and "From B:" with each parent's ability badges; the first of
  each is picked, a tap changes it (B's badge that A already gives is dim). Saved on the egg and the baby as `abs: [fromA, fromB]`;
  `abilitiesOf` then gives exactly those two (+ Fly when its kind flies) instead of its type's list. Two Water parents can only give Swim,
  so that baby has one (a parent with nothing new gives nothing).
- 8 lines: a won battle 1, a scribble fight 2, a rescued friend 2, every 300 blocks walked 1 (owner: "8 lines are fine").
- The family (which parent's first form) is picked by the egg itself, so it can't be re-rolled by reloading.
- A ready egg hatches as you walk up to it (or E / tap "Hatch!"). The nest panel also has "Pick up nest" while it is empty.
