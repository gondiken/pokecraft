# Eggs, hatching and raising (plan, 2026-12-11, not built)

Owner 2026-12-11: "let's plan egg hatching in detail, ideally fitting into the game in a way that we'd enjoy doing so. it doesn't have
to be part of the story, but it should be sth that naturally (not forcefully) gets unlocked upon finishing chapter 2."

Owner 2026-12-11, after the first draft: "ignore `With a friend` part. I think fun part of eggs idea was also to be able to use two
creatures to make sth", and "what happens for the players who are already past the first scribble patch win". So: the friend eggs are
gone, **two creatures make an egg** is section 8, and old saves are section 2.

Planning only: nothing here is built. Open questions for the owner are marked **(Q n)** and listed in section 11.

## 0. What came before (and is kept)

- **STORY.md, chapter 3:** "the Wizard can save a scribbled creature by turning it back into an egg. Raise it, and it hatches bright and
  new. Eggs are how you heal the world." (Its "some eggs only hatch with a friend's help" is left out: owner 2026-12-11.)
- **ROADMAP.md, Eggs (owner 2026-10-20):** eggs found in chests / missions or left in a cozy home by two creatures of one type, carried in
  a team slot, hatched by walking; the baby is special from level 1. **No warmth, no "what it hears", no bond meter** ("they add special
  cases all over the game").
- **plans/chapter3-world.md section 9:** "from Bumpy Hills on, a Grumble doesn't hop away: the Wizard turns it back into an egg. Carried
  in a team slot, hatched by walking; some only hatch with a friend nearby."
- **Owner 2026-12-11 (chapter 3 Q1):** rescued Camp friends never join your team (only Rubbit does). So today chapter 3 gives you no new
  creatures of your own. **Eggs become chapter 3's way to get new creatures**, which is a good reason for them to exist.
- **The owner's standing rules** that shape this plan: easy to understand (one look, at most one short line); show, don't map; conditional,
  not everywhere; no special cases all over the game; no Pokémon terms (so no "egg moves", "egg groups", "day care", "shiny", no step
  counter on screen).

## 1. The idea in one paragraph

When you win a scribble fight in Wobbleland for the first time, the burst scribble curls up into a **grey egg wound in pencil lines** that
rolls out of the ring. You pick it up by walking into it. Every adventure you have while carrying it (winning fights, popping scribble
bugs, finishing a place, walking and flying about) **rubs one pencil line off the shell**, and colour shows through where it was. When the
last line comes off, the egg rocks, cracks and **a little creature hops out in full colour**, right where you are. It stays a **little one**
(smaller) until it has adventured with you a while, then it **grows up** with a small celebration. Healing the world hatches the eggs, and
the eggs give you chapter 3's new creatures.

## 2. How it unlocks (naturally, no pop-up)

- Wobbleland is reached only by the Wizard's Ally (the end of chapter 2), so anything that starts there is unlocked by finishing chapter 2.
- Nothing about eggs is shown before your first egg: **no new button, no chip, no Book tab**. The first time you win a patch, the egg rolls
  out in front of you, and the Wizard's one line (toast) says: *"Ooh, that one was too scribbled to run. I drew it back into an egg for
  you!"* The basket chip appears the moment you hold an egg.
- After your first egg hatches, the Wizard's next line opens the second kind of egg (section 8): *"Creatures make eggs too, you know.
  Leave two together at your cozy home and see!"* That's the only "new thing" line, and it comes when you already know what an egg is.

### Players who are already past the first patch win (old saves)

Nobody misses out, and nobody needs to redo anything:
- **The next time they enter Wobbleland**, the arrival toast is the Wizard's: *"I kept the scribble from the patches you cleared and drew
  it back into eggs. Come to my nest at the Camp!"* The Paper Door already brings them to the Camp (once the Practice Book is done), and
  "Where to go" gets a 🥚 **Wizard's nest** row until they have taken an egg from it.
- **The nest holds eggs for what they already did** (`oldSaveEggs(beaten)`, worked out once from the patch keys in `beaten`, then a mark
  key `pw:wobble:eggs1` so it never happens twice). **Q1:** one egg per region they cleared at least one patch in, plus a big egg per knot
  they beat (recommended: about 3 to 7 eggs, special, not a pile of 27), or one per patch won.
- **Patches they have not won yet** drop their egg as usual, so a player halfway through gets both.
- **Players who cleared everything** still have an endless source: two creatures making eggs at home (section 8), which needs no patch.
- The home eggs (section 8) open for an old player the same way: after their first hatch.

## 3. Where eggs come from

| Source | Egg | Lines to rub off | Inside |
| --- | --- | --- | --- |
| A patch won for the first time (smudge) | small grey egg | 6 | one of that patch's creatures, first form of its family |
| A patch won for the first time (tangle) | grey egg, more lines | 8 | the same |
| A region's knot (its Grumble), first win | **big egg** with gold cracks | 12 | the Grumble's family, first form (Grovebeast -> its first form) |
| Two creatures left together at your cozy home (section 8) | **swirled egg** in both parents' colours | 10 | the first form of one parent's family, with a move from the other |

- About 27 patches + 4 knots today, so about 30 eggs over the whole of chapter 3 so far, about one per fight: special, never a flood.
- **What's inside is decided when the egg is made**, from its uid (no extra `Math.random` later), but hidden until it hatches. It prefers a
  creature you have not hatched yet from that patch, so the same patch does not give three of one kind.
- **Patches that scribble back** (`scribble.js`: "It may scribble itself back later"): winning one again gives no egg (**Q2**: or an egg
  only when your basket and the nest are both empty, so there is always one to raise).
- **Not in this plan** (owner's older ideas, **Q6**): eggs in main-world chests and Champion missions. Each would be one more source.

## 4. Carrying eggs: the basket, not the team

The old notes said "carried in a team slot". **This plan changes that** (the one real choice made here): the team array is read
everywhere (the lead creature, battles, being your creature, the scribble squad, riding, trades, duels, photo mode, Wobbleland's team of 3),
and an egg in it would need a special case in each. So eggs live in their own **basket**:

- **The basket holds 3 eggs** (one look: three egg cups). A fourth egg you pick up goes to the Wizard's **nest at Inkpot Camp**, with a
  toast "Your basket is full. It went to the Wizard's nest!"
- **The nest** (a big twiggy nest by the Wizard, drawn with the eggs in it) holds the rest, any number. Walk up: the big button says
  "Swap eggs" and opens the basket panel with the nest beside it (tap an egg to move it).
- **The basket chip** sits beside `#party-mini`: three little egg icons, each showing its lines left. A tap opens the basket panel:
  the three eggs big and turning, with their lines; tapping an egg makes it wobble and tap back (just for fun, no rule).
- The basket goes everywhere with you (main world, Picture Worlds, Wobbleland), so it never gets in the way.

## 5. Raising an egg: rubbing the lines off

**One rule, one table** (`RAISE` in `eggs.js`): an event gives points, every egg in the basket gets them, each line is worth a point.

| Event (anywhere) | Points | Already an event in |
| --- | --- | --- |
| Win a scribble fight (patch or knot) | 2 | scribble.js `finishExit` |
| Pop a scribble bug | 1 | wobblelive.js `Bugs.pop` |
| Finish a place / rescue a Camp friend / a hills step | 2 | campfriends.js `rescue`, hillsrun.js keys, chests |
| Win any battle (main world, Picture Worlds, gyms) | 1 | main.js `onBattleEnd` |
| Walk, ride, fly or swim 300 blocks (summed) | 1 | main.js (player position each frame) |

- So a small egg hatches after about one fight, a few bugs and a walk (5-10 minutes of play); a big egg after a region's worth.
- **Show, don't map:** the shell's pencil lines come off one by one (a little puff of graphite and a "pip" sound) and the colour under
  them is the type's colour (`TYPE_COLORS`), in spots. With half the lines gone a child can start to guess the type ("it's going blue
  and white... Ice?"). The patch it came from is a hint too.
- **No warmth, no hearing, no bond meter, no timer that runs while the game is closed, nothing that can go wrong.** An egg never cools
  down or is lost; a battle you lose takes nothing.
- **Mostly passive on purpose:** the skill in chapter 3 is in the fights and the places; the egg is their reward, and a reason to go on.
  (**Q3**: is passive right, or should the very last line need a moment of its own? See section 10 for the ideas I left out.)

## 6. Hatching

- When the last line comes off, wherever you are (not in a battle, an ask or a panel: it waits until you are free), the egg hops out of
  the basket onto the ground in front of you, rocks three times, cracks, and **the little one pops out in full colour** with a burst of
  coloured paint drops (the Wobbleland colour flood, small). `ui.celebrate`: *"Your egg hatched! It's a Frostlet!"*
- It is **caught** (the Book's caught list) and joins your team, or the box when the team is full (in Wobbleland the team is 3: the
  teamsize.js rule decides, as for Rubbit).
- **Its level** (**Q4**): recommended = your team's best level minus 10 (at least 20), so it can fight beside your team at once but is a bit
  behind; `guardianLevel` already does this for the guardian (best - 5, at least 50).
- Saved at once (`save(true)`), like every reward: the egg leaves the basket and the creature arrives in the same save.

## 7. Raising the little one, and what makes a hatchling special

A hatched creature is worth more than a wild one, or eggs would not matter. Recommended (**Q5**: all of these, or which):

1. **"Hatched by you"**: a small 🥚 badge on its card and a line on its Book page: "Hatched by you". A traded one says
   "Hatched by Kid" (the friend's play-together name), which is nice to see in a friend's team. A home egg's baby also names its parents.
2. **It can always be ridden if its kind can** (`TRAITS.rideable`: wild ones only 1 in 4). Riding was a big hit.
3. **A little one** (owner: "raise it"): it hatches at 0.65 x its size, with a "Little one" line on its card. **It grows up** after
   20 points of the same `RAISE` table, earned only while it is **your lead creature** (or the creature you are in Wobbleland). So raising
   = taking it along and playing as it. Grown up: full size, a sparkle, a toast, and:
4. **It remembers a move from its grown-up self**: one move its family normally learns only after it evolves (the Book says "Learned
   before it grew up"). It is offered with the usual forget prompt, so nothing new in battles. (No Pokémon term: never "egg move".)

All four are plain data on the creature (section 9), so they survive trades, gifts and duels without a `VERSION` bump.

## 8. Two creatures make an egg (at your cozy home)

The "make something from two creatures" part: you choose two of your creatures, they spend time together at your home, and they leave
an egg whose baby takes something from each. The fun is in **planning the pair**: which family it can be, and which move it brings
along from the other parent.

**Where:** your **cozy home** in the main world (T22: the room with a Doormat, a Bed and a Fireplace). It already belongs to you, it is
cosy, and it gives the main world a reason to visit again in chapter 3. (**Q7**: or the Wizard's nest at the Camp, which every Wobbleland
player has without building a home.)

**How it plays:**
1. At home, the home panel (the Doormat's panel, `homeui.js`) has one new row, **🥚 Make an egg**: tap two creatures from your team or box.
   **Q8:** any two (recommended: odd pairs are the fun) or only two that share a type (your older note).
2. They **stay over**: they walk about your home, sit by the fireplace, nap on the bed (drawn by the home, like the Cozy Gym's guests).
   In the box they show 🏠 "Staying at home". Taking one into your team ends the stay (no question: one look says why).
3. **They make the egg while you're out adventuring:** the same `RAISE` table as rubbing lines (section 5), 10 points away from home.
   No clock that runs while the game is closed, no "come back in 2 hours". Next time you come home, the two are curled round an egg by the
   fireplace; walk up to it and it goes into your basket (or the Wizard's nest when the basket is full).
4. The pair then makes another egg the same way, as long as they stay. One egg waits at a time.
5. The egg is raised and hatched exactly like a scribble egg (sections 5-7), with 10 lines.

**What's inside (the "making" part):**
- **The shell is the two parents' type colours swirled together**, like mixing paint in the Wizard's Tower, so you see the pair in it.
- **Its family:** the first form of one parent's family, half and half, decided from the egg's uid when it is made (hidden until it hatches).
- **A move from the other parent:** the baby knows one move the *other* parent knows (its strongest attack, or a help move if it has no
  attack), **even a move of another type**. So a Fire baby from a Fire and Ice pair can hatch knowing an Ice move: that is the reason to
  plan pairs. The Book says "Learned from Frostlet". It keeps the move only as one of its four (the usual forget prompt if it learns more).
- **Never** a legendary (Zenithar), your guardian, or a creature that is waiting in the box in Wobbleland (`c.waiting`), as a parent.
- **Q9:** or did you mean something bigger, **a brand-new creature that mixes both** (a head from one, a body from the other)? The
  guardian's part kit could draw that, but it would be a new kind of creature everywhere (models, battles, duels, the Book, trades), so it
  is not in this plan unless you want it.

**Save:** each home record gets `stay: { a: uid, b: uid, points, egg }` (homes are saved in the world part; an orphan or broken home ends
the stay and the two are simply back in the box). The two creatures stay in `box` with `c.home = homeId` (like `c.waiting`), so nothing new
can lose them.

## 9. How to build it (for the builder session)

**Files** (all new but the hooks):
- `src/eggs.js` (pure, no imports but `species.js` data passed in): `EGG` (basket 3, `walkPer` 300, sizes), `EGG_KINDS`
  (`smudge` 6, `tangle` 8, `knot` 12, `home` 10; append-only ids), `RAISE` (the table above), `makeEgg(source, seed, opts)` ->
  `{ uid, kind, from: 'patch:7' | 'home', species, move?, parents?, got, rubbed: 0 }`, `homeEgg(a, b, seed)` (the family, the
  other parent's move), `firstForm(species, SPECIES)` (walk `evolve` backwards),
  `pickInside(patch, hatchedFrom)`, `raise(eggs, event)` -> events (`rub`, `ready`), `linesLeft(egg)`, `hatchInto(egg, makeCreature)`,
  `loadEggs` (cleans: known kinds, a known species, whole numbers; junk dropped), `oldSaveEggs(beaten)` (section 2).
- `src/eggslive.js`: `createEggs(game, { save })` -> `game.eggs`: `drop(patch, at)` (the egg model rolling out of the ring, picked up by
  walking into it), `raise(event)`, the walk counter, the hatch scene, the nest at the Camp (a `wobblelive.js` piece, like `CampFriends`),
  `info()` for tests.
- `src/eggprops.js`: the egg model (one merged mesh + an instanced set of pencil-line strips that hide one by one; the type colour spots
  under them), the big egg's gold cracks, the swirled home egg, the nest, the crack-and-hop animation. `tests/egg-preview.mjs` photographs them.
- UI: `#eggs` chip beside `#party-mini`, the basket panel `#basket` (with the nest's eggs when you stand by it), iPad-sized taps.

**Save:** a new field **`eggs`** = `{ basket: [egg x <= 3], nest: [egg], walked, hatched: { patchId: [species] } }`. Creature fields
(all optional, old saves have none): `hatch: { by, at, parents? }`, `little: n` (points left to grow up). `swapcore.js` `cleanCreature`
keeps `hatch` (and `little`) like `traits`. Rideable for a hatchling = `rideable` added to `traits` at hatch time when `canHave`. No
`WORLD_VERSION`, no duel `VERSION` bump (a duel draws a creature from its species and level; size and badge are looks).

**Hooks (one line each, `game.eggs?.raise(...)`):** scribble.js first win (`drop` + `raise('fight')`), wobblelive.js `Bugs.pop`,
campfriends.js `rescue`, hillslive.js step keys, main.js `onBattleEnd` (a win), main.js after `player.update` (distance while playing).
`buildModel` reads `c.little` for the scale (portraits too). The Book's creature page reads `hatch`.

**Tests** (spec `eggs`, `EGGS_ONLY=rules|drop|raise|hatch|nest|old|home|ipad`):
- rules (Node): the same egg from the same seed, `firstForm` for every species with a family, `pickInside` avoids repeats, `raise` sums,
  `loadEggs` drops junk, an old save's eggs, never lost: a reload between pickup / hatch keeps exactly one of egg or creature.
- drop / raise / hatch (browser, real keys through the game's loop): win a patch, the egg rolls out, W into it, the chip, a bug pop and a
  walk rub lines off, the hatch scene, the creature in team / box, a reload.
- nest: a fourth egg goes to the nest, Swap eggs at the Camp. old: an ally save with cleared patches finds eggs in the nest. ipad: taps.
- home: pick two in the home panel, they stay over (drawn, 🏠 in the box), points away, the egg by the fireplace, the baby knows the
  other parent's move, taking a parent out ends the stay, a broken Doormat puts both back, a reload in between.

**Build order:**
1. Eggs from patches and knots, the basket, rubbing lines off, hatching (sections 3-6). The core; useful alone.
2. The nest at the Camp, old saves, the Book line.
3. Little ones growing up and the remembered move (section 7).
4. Two creatures make an egg at your cozy home (section 8).
5. Main-world chests and missions, and eggs as presents to a friend, only if the owner wants them (Q6).

## 10. Ideas I left out (and why)

- **An egg in a team slot:** special cases everywhere (section 4).
- **The egg wants its own kind of place** (an Ice egg rubs faster on the lake): fun to discover, but it is the "warmth" idea in other
  clothes, and with 47 types it turns into a table to learn. Kept as a possible later twist, not in the plan.
- **A hatching mini-game** (tap the cracks in time): the owner's rule is skill where it matters; a press-in-time at the very end would be
  "one press". The hatch is the reward moment instead.
- **Choosing the creature inside / seeing it early:** the surprise is half the fun.
- **Eggs that need a certain ability to hatch:** couples eggs to abilities and to having the right creature; could come later as a rare
  "puzzle egg" if the owner wants.

## 11. Questions for the owner

1. **Old saves:** an ally who already cleared patches gets one egg per cleared region + one per knot (recommended), or one per patch?
2. **Patches that scribble back:** no egg again (recommended), or an egg when you have none to raise?
3. **Raising:** is "every adventure rubs off a line" (mostly passive, a reward for playing) right? Or would you rather the egg asks for
   something active?
4. **Hatch level:** your best creature's level minus 10, at least 20 (recommended)? Or level 1 to raise from scratch (slow so late in
   the game)?
5. **What makes a hatchling special:** the "Hatched by you" badge, always rideable if its kind can, a little one that grows up, and a
   remembered move. All four, or some?
6. **Eggs in main-world chests and missions, and eggs as presents to a friend:** later, or never?
7. **Two creatures make an egg:** at your cozy home (recommended) or at the Wizard's nest in the Camp?
8. **Which two:** any two creatures (recommended), or only two that share a type?
9. **"Make something from two":** is "one parent's family + a move from the other" what you meant, or a brand-new mixed creature?
10. **Basket of 3** (recommended) or more?
