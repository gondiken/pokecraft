# Chapter 3: creature abilities, the build plan (owner 2026-11-13)

How the design talk in `plans/chapter3-ways.md` section 10 ended, turned into steps. The page with the full map, the grid and every
creature: https://claude.ai/artifact/EdtF4Naq98N1fUHBLhstny (private to the owner). This file is the source of truth for the build;
the page is the picture of it.

## 0. What was decided

1. **Every creature walks.** On top, its TYPE gives a set of abilities (none, one or several). **Every creature of a type has all of
   them** (never "some fly, some swim"). Types and abilities are many to many.
2. **The card says it:** a creature's abilities show as chips ([🪽 Fly] [💡 Glow]) on every card: team screen, Book, Swap, the
   creature you are. Walking has no chip.
3. **The world says what it needs:** at a place, the button word appears if your creature can ("Climb!"); if not, the place shows
   the chip it needs and which of your squad have it.
4. **Looks only must not contradict:** no wings in a type without Fly, no fish in a type without Swim. Other abilities need no drawing.
5. **Nobody changes type.** A creature whose body contradicts its type is **redesigned** (new body, often a new name) and stays in its
   type. A type that needs a little help gets a **type look** (drawn on every creature of the type that lacks it) or a small
   **animation** (same body, moves a bit differently).
6. **Owner 2026-11-13: a redesign reaches every player.** The species **id never changes**; a save stores only the id, so name and
   model come from `SPECIES` and every player who owns the creature sees its new name and shape at the next load (Book seen / caught
   are by id too). No save migration.
7. Sound walks AND flies ("sound travels through the air"): Boomwing and Echobat stay exactly as they are.

## 1. The 19 abilities (owner 2026-11-14; 18 in use since 2026-12-05, Grow retired; ids are saved: append-only, never renamed)

Section 7 led here: Bounce dropped, Dash -> Sprint, Hide -> Sneak, Rewind / Grow / Heal added. The guardian's chosen ability is the
first id saved (in its design, `ab`), so from now on an id never changes. Built in step B as `src/abilities.js` (`ABILITIES`, `TYPE_ABILITIES`).

| id | Ability | What a place asks (each solves something no other ability can) | Types |
| --- | --- | --- | --- |
| fly | 🪽 Fly | open sky, a gap with no floor; rises only 6 over the ground right below (`RIDE.sky.cap`) | bug, ghost, mind, pixie, drake, rainbow, cosmic, sound, alien, sky, paper, bubble, gravity |
| swim | 🌊 Swim | speed in water: a swim race, catching a fast swimmer, an underwater gate before it shuts (anyone can dive) | water, pirate, atlantis, bubble |
| climb | 🧗 Climb | a sheer wall taller than the 6-block fly cap | grass, bug, slime, parkour, ninja, gravity |
| dig | ⛏️ Dig | soft earth, buried chests | bone, treasure, pirate, rock |
| squeeze | 📄 Squeeze | a crack in real stone | slime, paper, tiny, doodle |
| pass | 👻 Pass through | faded, half-erased pencil walls only (solid to everyone else) | ghost, dream, portal, mirror |
| glow | 💡 Glow | the dark | fire, electric, rainbow, cosmic, light, atlantis |
| burn | 🔥 Burn | thorns, tangles, ice walls | fire, toxic, drake |
| freeze | ❄️ Freeze | moving water stops: a river's current, a waterfall into an ice wall (a climber then goes up) | ice |
| zap | ⚡ Zap | a machine: power a lift, a bridge, a door | electric, metal, cyber |
| sprint | 💨 Sprint (was dash) | closing doors, crumbling floors: fast enough makes it | parkour, racer |
| rewind | ⏪ Rewind | a place where it is already too late when you walk in (the bridge fell, the door slammed) | time |
| push | 💪 Push | boulders and balls (no longer breaks cracked walls) | normal, metal, squad, knight, rock, ball |
| sneak | 🥷 Sneak (was hide) | sneak past someone watching | camo, ninja, tiny |
| lift | ✨ Lift | something you see but can never reach (a cage, behind glass) | mind, alien |
| charm | 💖 Charm | win over someone grumpy (a treat when it looks at you) | pixie, cozy, food, funfair, surprise |
| sense | 🔊 Sense | an echo shows a hidden path; remember it | mind, sound |
| grow | 🌱 Grow | **retired 2026-12-05** (no type has it; the id stays for saves; a guardian that chose it gets Heal). See section 10 | none |
| heal | 💚 Heal | grey wilted things back (Sunflower Steps), a hurt giant (Mossback), your team in the Ink Marsh (HP drains all the time) | grass, pixie, cozy, food |

No Bounce. Custom has none of its own: the guardian has **Fly when its kit parts fly** (wings or the cloud, guardiankit `flies`) plus
**one ability chosen** on the drawing board (Fly is never chosen; saved in the design as `ab`, `cleanDesign` keeps it).

## 2. The 22 redesigns (id, stats, moves, evolution, catch rate kept; name, desc, model, flags, spawns may change)

**Names are decided** (2026-11-13). Rule: keep a name when it still fits the new body, so players lose as little as possible.

| id (type) | Name (old -> new) | New body |
| --- | --- | --- |
| finnibone (bone) | Finnibone (kept) | a bony fish that walks on its fins like a mudskipper, clacking along the cave floor |
| twirlshell (bug) | Twirlshell (kept) | a swirly-shelled snail with little dragonfly wings, buzzing from leaf to leaf |
| wifly (cyber) | Wifly -> **Wiflow** | a little Wi-Fi router toddling on stubby legs, signal bars on its back |
| wifly2 (cyber) | Wifly 2.0 -> **Wiflow 2.0** | a tower router striding on four legs, full signal bars |
| error404 (cyber) | Error404 (kept) | a glitchy pixel cat that flickers and skips frames as it walks |
| voltwing (electric) | Voltwing (kept, owner 2026-11-14) | the same bird with small wings; it walks instead of flying |
| wattwink (electric) | Wattwink (kept) | a glow-worm whose tail is a light bulb; it blinks hello on warm nights |
| joltail (electric) | Joltail (kept) | a land eel that slithers through wet grass, lighting it up with little zaps |
| flarehawk (fire) | Flarehawk -> **Flaremu** | an emu with a flaming tail plume that sprints across the plains |
| rivetron (metal) | Rivetron (kept) | a big tin beetle on rolling treads; its engine wings only buzz (nutlet, its first form, already walks) |
| peekaw (ninja) | Peekaw -> **Peekko** | a tiptoeing gecko that hides behind its own tail and peeks |
| ravenshade (ninja) | Ravenshade -> **Ninjecko** | a big masked gecko that creeps along walls without a sound |
| chirpit (normal) | Chirpit (kept) | a fluffy turkey chick that chirps and struts about at sunrise |
| loudbeak (normal) | Loudbeak (kept) | a peacock that fans its tail with a call that wakes the whole village |
| parroteer (pirate) | Parroteer -> **Monkeer** | a little monkey in a striped bandana that repeats everything you say |
| featherbeard (pirate) | Featherbeard -> **Bananabeard** | a monkey captain with a big hat, a long red coat and a banana-yellow beard |
| loopwyrm (portal) | Loopwyrm (kept) | a long snake that rolls like a hoop, a swirl in each loop |
| shimmerfin (rainbow) | Shimmerfin -> **Shimmerscale** | a little pangolin whose scales sparkle in every colour (never a swimmer) |
| spectrafin (rainbow) | Spectrafin -> **Spectrascale** | a big rainbow pangolin, good luck to see; ridden on LAND now (`traits.js` water -> land) |
| ringlet (treasure) | Ringlet (kept) | a gold ring that rolls along on its edge, gem eye on top |
| lustrelle (treasure) | Lustrelle (kept) | a gem candelabra that walks on its candle legs |
| gullop (water) | Gullop (kept, owner 2026-11-14) | a noisy duck (the old bird with a flat bill, small wings, webbed feet) that swims and waddles |

The bodies are the brief; the building session may refine details, then shows the owner screenshots before finishing.

**Type looks** (one thing drawn on the creatures listed; the rest of the type already fits):
alien = a hover glow under its feet (zorbit, blipling, blipstar, podlet, tallipod); cosmic = a stardust trail (moonhop, lunaroo);
gravity = little orbiting moons (orbikit, orbitah, danglet, turvysloth, wallibex); mind = a soft lifting glow (thinkit, visionelk,
puzzlet); paper = folds into a glider / a book flaps its pages (hopfold, frogami, pagelet, grandtome); pixie = small fairy wings
(starbelle, pompet, pomperina); rainbow = runs up its own rainbow (prismkit, spectrion, chromacurl); sound = rides its own sound
waves, rings of notes under it in the air (drumbo, bongorilla, gongolin, clawdio). Show a type look only while flying is fine.

**Animations only** (same body): beetlet, hornbeetle (wing cases open in flight), glitterbop (bops on the ground), pinwhirl (spins up
like a propeller), twilorb (rolls). Scalekin already has small wings.

## 3. Steps (each one session; the first is only the redesigns)

**A. The creature redesigns only** (no abilities yet; nothing changes in how anyone moves)
**Owner 2026-11-14:** Wiflow / Wiflow 2.0 / Error 404 keep their old bodies (walking, not floating), Voltwing keeps its name and bird body with small wings, Gullop is a duck (old bird + flat bill, swims). **Built 2026-11-13** (spec `redesign`, pictures `node tests/redesign-preview.mjs`): as below, plus: Joltail in meadows and swamps, Shimmerscale / Spectrascale in meadows and forests by day; Monkeer left the open-sea table; the Pirate Seas' Boss is renamed Captain Bananabeard (his "Squawk!" is "Ook ook!") and Parrot Perch is Palm Perch; Glitterbop and Twilorb no longer float; a type look is drawn always (small), not only in flight.
1. For each of the 22 in section 2, in `species.js`: same id; the new `name` where it changes, a new `desc`, a new `model` (a new body
   builder in `shapes.js` for a new family: the owner wants unique looks, evolutions may share one), `flies` / `floats` removed where the
   new body walks (twirlshell keeps flying). Move `SPAWNS` entries to biomes that fit (fish and sea birds that now walk leave water
   tables; check `blocks` / `roster` coverage specs).
2. `traits.js`: spectrafin's ride `water` -> `land`.
3. The eight type looks and five animations of section 2 (shapes.js / `animateModel`); a type look may show only while flying (that
   is chapter 3, so it can wait for step C if it needs creature mode). Keep draw calls low (`tests/perf.mjs`).
4. Texts: `grep` every old name (Voltwing, Flarehawk, Peekaw, Ravenshade, Parroteer, Featherbeard, Shimmerfin, Spectrafin, Gullop,
   Wifly) and every line that describes an old body (wings, fins, feathers) in `src/`, `README.md`, `STORY.md`, gym dialogue.
   Gym teams, Wobbleland patches and Bosses keep the ids: only check that their battles look right.
5. **No duel `VERSION` or `WORLD_VERSION` bump**: stats, moves, types and ids stay the same; only names and looks change.
6. Spec `redesign`: the 22 ids exist with stats, learn sets, evolutions, types and catch rates unchanged (compare with a fixture
   recorded before the change); no redesigned walker has `flies` / `floats`; an old save holding Flarehawk, Spectrafin and Wifly 2.0
   loads with the new names and models in the team, the box and the Book, and Spectrascale is ridden on land. Re-run `roster`,
   `blocks`, `seventh`, `four-types`, `three-types`, `ninja`, `pirate`, `fx`, `book`, `riding`, `traits`, `swap`, `pvp`, `gym`.
   A model photographer (like `tests/houseprops-preview.mjs`) for the owner: every redesign beside its old look.

**B. Abilities data + chips on cards** (**built 2026-11-14**, spec `abilities`: `src/abilities.js`, `src/abilitychips.js`, the drawing board's Ability tab; chips on the team screen and its trade mode, the trade bar, the Book's creature and type pages, the HUD row of the creature you are)
`src/abilities.js` (pure, no imports): `ABILITIES` (the 19, append-only ids, icon, name, short line), `TYPE_ABILITIES`,
`abilitiesOf(species, creature)` (from its type; the guardian from its design, section 6), `hasAbility`. Spec `abilities`: every wild
type mapped; consistency (no `flies` species in a type without Fly, every sky-ride species in a Fly type, every water-ride species in
a Swim type, no fish shape in a type without Swim). Then the chips:

Team screen card, the Book's creature page (and a type's abilities on its type page), the Swap list, the trade cards, the creature you
are (chapter 3). One chip style, icons from `ABILITIES`. Readable on the iPad. Spec: chips present and equal for two creatures of one
type.

**C. The world says what it needs** (chapter 3, ?preview) (**built 2026-11-14**, specs `ways`, `abilities`; bots `node tests/waysbots.mjs`)
As built: `src/abilityplaces.js` (pure): a place is data `{ id, needs, box, badge }` in `world.needPlaces` (wayland.js `NEED_PLACES`);
`placeAt`, `needOf` (-> `has`, `word` = the ability's `verb`, `who` = which of your three have it), `swapTo` (Swap goes straight to the
next one that has it, also from Be me), `ACTS` (what the button does; only `climb`: held = push toward the wall you face, `be.grab`).
wobblelive.js `NeedPlaces`: the drawn badge floats over the place (a sprite from `abilitySvg`), the button word ("Climb!", prompt
"Hold E to climb"), and when you lack it the card `#need` (badge, "Needs Climb", your three: the ones that can lit, the Swap target ringed).
`creatureways.js`: WAYS / wings gone; `bodyOf(id, sp, c)` = `abilitiesOf` -> `fly` (the sky ride), `swim` (the water ride, only in water;
everyone else still swims slowly), `climb` (`clingStep`; a flier with Climb, Bug / Gravity, grips a wall it flies into). Removed: the
wing-folding rule (`wingRoom`: no wings in tight places) and the `flies` / sky-ride wings; `tightAt` stays only for the camera.
The Drip Tower = Climb (the shaft is 15 sheer blocks, the fly cap 6: fliers top out at 17 of 27; gliding in from the cave hill tops out at
23). **Storm Island was dropped** (owner 2026-11-14: Fly gets a real place in step D). Glowcap Caves: `Dark.BRIGHT` = the Glow types
(Rainbow and Atlantis joined); `KEEN` (Ghost, Ninja) kept.
A generic hook for a place: `needs: '<ability>'` -> the button word if the creature you are has it; if not, the place shows the chip
and lights up which of your three have it (Swap is one tap). `creatureways.js` WAYS / `bodyOf` are replaced by `abilitiesOf`: in
creature mode a creature flies iff its type has Fly, dives iff Swim, climbs iff Climb (`clingStep` exists). Convert the two test
places: the Drip Tower = Climb; Storm Island = Fly (owner: it was "just timing": redo it as a real flying skill, or drop it).
Glowcap Caves: `groundrules.js` `Dark.BRIGHT` reads Glow (adds Rainbow and Atlantis; re-run `wobble` cave bots).

**D. One real place per ability, two at a time** (Bumpy Hills, then the next regions)
**Overnight 2026-11-15/16** (built while the owner slept; nothing waited for an answer: every choice below is mine and can be changed)

*Morning summary* (the details, alternatives and questions are under each pair below):
- **Built, all ?preview, all in Wobbleland, each pair committed and pushed (session branch, main, clever-ritchie):** Dig + Push
  (`src/earthworks.js`), Burn + Freeze (`src/fireice.js`), Squeeze + Pass through (`src/slipthrough.js`), on one shared layer
  `src/things.js` (what an ability acts on, how, and the one "why" line). Each ability has natural spots all over Wobbleland (21 in all:
  6 mounds, 3 boulder caves, 3 thickets, 2 ice huts, 2 rapids, 3 cracked rocks, 3 pencil houses, each with a chest) and one deeper
  skill place (6): the Warm-or-Cold Dig, the Ball Garden, the Windy Bramble Tunnel, the Frozen Falls (Freeze + Climb), the Boulder Run,
  the Sliding Smudge. Every place is a NEED_PLACES entry, so the "Needs X" card comes after 3 tries and Swap jumps to a creature that can.
- **How you act:** aim + the big button for things you work on (Dig! / Burn! / Freeze!, the word only when you can), walking into it
  for things you move or go through (Push, Squeeze, Pass). Never a hold. Nothing breaks in Wobbleland any more on the button ("Break" is
  gone there). The climbing pose has four gripping paws on limbs that reach up in turn (screenshots from behind, the side, 3/4).
- **Bots** (the real Player in Node, 60 · 20 fps; `node tests/waysbots.mjs`, all green):

  | Place | skilled | naive with the ability | without it (every other kind, swap mixes) |
  | --- | --- | --- | --- |
  | Mounds (Dig) | every mound | (no skill) | never |
  | Warm-or-Cold Dig | 8/8 · 8/8 (2-5 digs) | at random 1/12 · 0/12, 0/8 · 0/8 | 0 |
  | Boulder caves (Push) | every cave (about 1 s) | (no skill) | never |
  | Ball Garden | the 5 pushes (9 s) | straight at the holes: never | never |
  | Thickets, ice huts (Burn) | every door | (no skill) | never |
  | Windy Bramble Tunnel | 8/8 · 8/8 (about 20 s) | lit at once: 0/8 · 0/8 | 0 |
  | Rapids (Freeze) | both (3-4 s) | (no skill) | never: not a sprinting or diving swimmer, a flier, a climber |
  | Frozen Falls (Freeze + Climb) | 4/4 · 4/4 (6.6 s), a Bug too | waiting 4 s: 0 | the freezer or climber alone, flier, swimmer: 0 |
  | Cracked rocks (Squeeze) | every rock (Tiny, Slime, Paper) | (no skill) | never |
  | Boulder Run | 6/6 · 6/6 (9-15 s) | straight up: 0 | ghost, climber, flier: 0 |
  | Pencil houses (Pass through) | every house (Dream, Ghost) | (no skill) | never (a climber finds no grip) |
  | Sliding Smudge | 6/6 · 6/6 (18-28 s) | straight in: 0 | 0 |

- **Spec `ways`:** new parts `dig`, `push`, `earthipad`, `burn`, `freeze`, `fireipad`, `squeeze`, `pass`, `slipipad`, `pose` (real keys,
  an emulated iPad with real touches, screenshots in `plans/chapter3/dig-push/`, `burn-freeze/`, `squeeze-pass/`), and `bots` runs all
  ten bot groups. Re-run green: `ways` (all parts), `wobble` (land, ride, look, springs, river, lake, cave, ice), `abilities`, `touch`,
  `riding` (alone), `jump`, `water`.
- **What did not work at first** (all fixed): a masher won the Bramble Tunnel (a press in the calm was free); the Warm-or-Cold Dig was
  9 x 9 and its middle was out of reach (now 7 x 7); the Frozen Falls' pool stood a climber in water (climbing never starts in water);
  an ice hut sat on the lake's glide-test lane; the frozen falls were invisible (instanced meshes culled by stale bounds); the draw-call
  budget went to 414 of 400 (models far away are now hidden, the brambles are one merged mesh: 397 after all three pairs).
- **Questions for the morning** (my picks are in place; each pair's section has more): the colour spots in grey Bumpy Hills; the Warm-or-
  Cold Dig's 5 wrong holes; Burn not melting the lake; the Frozen Falls' 8 s; squeezing into ANY one-high gap; the Sliding Smudge being
  the hardest (a slower patch on Easy?). Step E (kind help, Easy / Hard, the guide and "Where to go") is still to do for all six places.

*Decisions for all pairs (how an ability acts on a thing):*
- **Aim + the big button for things you work on (Dig, and later Burn, Freeze); walking into it for things you move or go through (Push,
  and later Squeeze, Pass).** Why: digging is what breaking a block always was (look at it, press), so a child already knows it, and the
  button's word ("Dig!") is a real word only when the creature you are can; pushing a boulder is just walking into it (no button, like
  climbing). Never a hold. Alternatives: walking into soft earth digs (no aiming, but then every walk along a mound would dig; and a
  buried chest needs digging DOWN); a button for pushing (a needless extra step). `src/things.js`: one table `THINGS` (kind -> ability,
  aim / walk, its "why" line), `aimAt` (a ray that also sees water: Freeze will aim at it), `aimedThing`, `walkedInto`.
- **The "why" line** lives in `THINGS[kind].why` (said once per session, like a block's `noGrip`), e.g. "Soft earth! Only a digger can
  dig it." / "Too heavy! Only a strong creature can push it.". The place's card ("Needs Dig") still only comes after 3 tries.
- **Colour:** Bumpy Hills is still grey ("being drawn"), and grey soft earth looked like stone. Every place of these pairs is in colour
  (`world.colourSpots`, read by wobblelook.js like the river's colour): a child must see soft earth is earth. Question: fine, or should
  they stay grey until Bumpy Hills is drawn?
- **Rewards:** the game's own chests (+3 Capture Cubes, saved as opened like every chest). The skill places put theirs in a glass case
  that opens when you win (it shuts again when you leave, so it can be played again for fun). No new save keys.
- **No new block ids** (all 256 are used): soft earth is Mud; boulders and balls are models over the hidden solid `HOUSE_PROP` (moved
  with `setLive` / `LiveCells`, never saved).
- **Action button:** in Wobbleland it no longer says "Break" (nothing breaks there); it says nothing at a wall, "Dig!" at soft earth you
  can dig, "Open" at a chest (main.js `updateTarget`).
- **Climbing pose** (being.js `CLIMB_POSE`, `grips`): from behind it read as a flat slab (it lay back 1.15 rad). Now it leans in only
  0.5, sways, and four paws in its own colour grip the wall at its sides, the diagonal pairs reaching up in turn as it climbs.
  Screenshots from behind, the side and three quarters: `plans/chapter3/dig-push/ways-pose-*.png`.

*Pair 1: Dig + Push* (`src/earthworks.js`, `src/things.js`; built into the land by wayland.js `waysLand`, stepped by its `Trials`
(`EarthRun`), drawn by wobblelive.js `Earthworks`):
- **Dig, natural spots:** six **mounds** of soft earth (a 3 x 3 hump with a cross on top) all over Wobbleland (four in Bumpy Hills, two in
  Puddle Meadow); a chest is buried one under its middle. A digger looks at it and taps: two digs and the chest shows. Dug earth comes
  back when you are far away. Types with Dig: Bone, Treasure, Pirate, Rock.
- **Dig, the deeper place: the Warm-or-Cold Dig** (Bumpy Hills, x 132, z 40): a square of 7 x 7 soft earth (two deep) by a glass case.
  A gold key is buried under one square; each hole glows how close it is (red = next to it, orange = 2 away, yellow = 3, blue = cold),
  little red flags on the rim fall one per wrong hole, and the 6th wrong hole makes the earth rumble shut and the key move. Skill =
  reading the colours (directional thinking, a kid's "hot or cold"); it is mind + skill, which the owner allowed where it fits. Every
  square is in reach from outside the rim (why 7 x 7: at 9 x 9 the middle was out of reach). Bots: a skilled digger (digs the square
  that splits the possible squares best) always finds it in 2-5 digs (worst case 4 with perfect play); digging at random 1/12 · 0/12;
  no digger 0. Alternatives I weighed: a dig race against a scribble mole (pure speed: mashing would win), a tide that refills holes
  (timing, but a naive kid wins by luck), whack-a-mole (the Surprise Party already has one).
- **Push, natural spots:** three **boulder caves** (rock lumps with a 2 x 2 x 2 boulder in the mouth and a chest inside): walk into the
  boulder and a pusher pushes it a block per push (a boulder is heavy and does not roll); it rolls home when you are far away. Types with
  Push: Normal, Metal, Squad, Knight, Rock, Ball.
- **Push, the deeper place: the Ball Garden** (Bumpy Hills, x 90, z 40): a walled garden (a low wall you hop over; a ball never) with
  stone posts and two holes; two stone balls ROLL when pushed until they bump something or drop into a hole. Both holes full = the glass
  case opens; walk out and the balls roll home. Skill = directional tactics: use the posts as stops (the layout came from a search: 5
  pushes; pushing each ball straight at its nearest hole only sends it to the wall). Bots: the 5 pushes open it (about 9 s), the straight
  pusher never, nobody without Push. Alternatives: a Sokoban yard (one block per push: a slower puzzle), a boulder on Slippy Lake's ice
  (the right idea, but you slide too: pushing from the right side on ice was too fiddly for a child and for the bots), bowling (too
  close to the Ball Stadium).
- Questions I would have asked: (1) Is the Warm-or-Cold Dig's 6 tries right, or should a wrong round just go on (no rumble)? (2) Should
  a found key / an opened case give something more than the chest (a star-free prize, a new paint pot)? (3) Mud for soft earth, or a new
  look (a model of loose clods over it)?

*Pair 2: Burn + Freeze* (`src/fireice.js`; built by wayland.js `waysLand`, stepped by `Trials` (`FireIceRun`), drawn by wobblelive.js `FireIce`):
- Both act on a thing you look at with the big button ("Burn!", "Freeze!"), like Dig. Burn: Fire, Toxic, Drake. Freeze: Ice.
- **Burn, natural spots:** three **thickets** (hedge huts, a door of brambles: a tangle of dark twigs with red thorns, drawn over the hidden
  solid block) and two **ice huts** on Slippy Lake's shore (snow, a door of thick ice). Burn = the whole door burns away / melts; it
  grows back when you are far away. Why lines: "Thorns! Only fire can burn them away." / "Thick ice! Only fire can melt it."
- **Burn, the deeper place: the Windy Bramble Tunnel** (Bumpy Hills, x 140, z 16): a hedge tunnel with five bramble plugs, a chest at
  the end. The wind takes turns blowing in and out with a short calm between (a windsock at the mouth, leaves blowing through the tunnel;
  the flames lean with it). A plug takes 1 s to burn through; if the wind blows at you meanwhile the fire blows back: "Whoosh!", puffed
  back to the mouth and the plugs grow back. Skill = timing + reading the wind (fire follows the wind: natural). Bots: lighting each plug
  as the windsock swings in 8/8 · 8/8 (about 20 s), lighting at once (mashing) 0/8 · 0/8, nobody without Burn. First version let a masher
  win (a press in the calm was free, so mashing lit every plug at the very start of a blow); fixed by the burn time and the plain
  in / out turns.
- **Freeze:** any water you look at freezes over (its top, about 2 round where you look); frozen water has no current and you walk on it;
  it thaws after 25 s or when you are far away. A waterfall freezes as a whole into rough ice (bright bumpy chunks: not the cliff's smooth
  ice) that a climber can grip.
- **Freeze, natural spots:** two **rapids** (a stream rushing out of a low stone tunnel, the chest on a ledge at its spring). The current
  (12 a second) beats a sprinting Swim creature (10.5) and a diving one with kicks; its spray pushes a flier back and nobody grips the
  wet walls (new world hook `world.pushAt`, read by player.js `fly` and `clingStep`; only Wobbleland has it). Frozen: walk up on the ice.
- **Freeze, the deeper place: the Frozen Falls** (Bumpy Hills, x 40, z 4; the owner's own example, two abilities together): a waterfall
  down an ice cliff 18 tall (its top above the cloud layer), a chest on top. Freeze it as an Ice creature, Swap to a climber at once and
  climb before it melts (8 s, then from the top down: "Drip, drip... the ice is melting!"). A waterfall also pushes a swimmer down
  (player.js: a downward flow). Bots: freeze + swap + climb 4/4 · 4/4 (6.6 s), a Bug 4/4, waiting 4 s first 0, the freezer or the
  climber alone 0, a flier 0, a swimmer 0.
- Decisions: the tunnel's chest and the falls' chest are ordinary chests (no case); freezing works on ANY water (natural: a child will
  try puddles; it harms nothing, it thaws). Alternatives: Freeze only on marked "running water" (felt arbitrary); Burn on every hedge
  (the Castle's hedges are not brambles; only thorns burn). The ice cliff stays smooth `ICE` (noGrip), the frozen falls are a hidden
  solid block under a model, so climbing tells them apart without a new block id.
- Questions I would have asked: (1) Should Burn also melt Slippy Lake's ice (dangerous: the lake would become water)? I said no: only
  ice walls. (2) The Frozen Falls lasts 8 s: right for a child on the iPad, or longer on Easy (step E)? (3) Should the brambles hurt
  (a little push back) or just block?

*Pair 3: Squeeze + Pass through* (`src/slipthrough.js`; built by wayland.js `waysLand`, stepped by `Trials` (`SlipRun`), drawn by
wobblelive.js `SlipPieces`; the body rules are in player.js):
- Both are walking into it, no button (like Push). Squeeze: Slime, Paper, Tiny, Doodle. Pass through: Ghost, Dream, Portal, Mirror.
- **Squeeze = a crack one block high.** A squishy creature walking into a gap its feet fit in but its head does not squashes flat
  (player.js `trySquash`: height 0.8, eye 0.55, crawling at 0.45 x speed; drawn squashed, being.js) and stands up again where there is
  room. Anyone else bumps its head ("Too narrow! Only a squishy creature fits in a crack."). A squishy climber (Slime) squeezes into a
  crack instead of climbing over it (`gapAhead`). Decision: it works on ANY one-high gap in Wobbleland (natural, "anywhere"), not only
  marked cracks; the cracks are drawn with jagged ink lines round them so they read as cracks in stone.
- **Squeeze, natural spots:** three **cracked rocks** (6 x 6 rock lumps, a room with a chest, the only way in a crack at the foot).
- **Squeeze, the deeper place: the Boulder Run** (Bumpy Hills' north-east, x 212, z 4..34): a stone corridor too low to fly over
  anything, a chest at the top; stone wheels roll down it every 3.2 s; one that meets you rolls you back to the foot ("Bonk!"). Long
  low cracks in its west wall are the only places to duck into. Skill = timing (wait in a crack, dash to the next when the next wheel is
  far enough). Bots: hiding in the cracks 4/4 · 4/4 (9-15 s), Wobblock (Slime) too, walking straight up 0, nobody without Squeeze (a
  ghost, a climber, a flier) gets up.
- **Pass through = faded pencil walls**, solid to everyone else (`world.fadedAt`, read by player.js `collides`); a ghostly creature wades
  through them slowly (0.3 x speed, also flying) and nobody can grip one (a climber finds nothing to hold).
- **Pass, natural spots:** three **pencil houses** (planks; one wall half erased: faint paper with broken pencil lines, a chest inside).
- **Pass, the deeper place: the Sliding Smudge** (Bumpy Hills, x 108..120, z 98..129, in a roofed hall): three thick inked walls,
  solid even to ghosts, each with a rubbed-out patch sliding along it (a pink eraser rides on top). Inside a wall you are slow, and if
  the patch slides off you the ink closes round you: "Inked in!", back to the start. Skill = dexterity (track a moving target while
  you cross). Bots: drifting with each patch 4/4 · 4/4 (18-28 s; Wispurr flying too), walking straight in when the patch comes 0,
  nobody without Pass. The first bot only aimed a little sideways and was always left behind: it must move sideways as fast as the
  patch.
- Decisions: Squeeze is ANY one-high gap, Pass ONLY faded walls (the owner's rule: "Pass through: only faded, half-erased pencil walls").
  The Boulder Run's boulders are drawn stone wheels judged by a closed form (no blocks move). Alternatives I dropped: breathing cracks
  that open and shut (holding W against a shut one is already the right timing: a naive kid wins), a re-inking pencil (the same timing
  idea as the Boulder Run).
- Questions I would have asked: (1) Squeezing anywhere: fine, or only marked cracks? (2) The Sliding Smudge is the hardest of the six
  deeper places for a child (18-28 s for a perfect bot); slower patches on Easy (step E)? (3) Should a ghost be able to pass the pencil
  house walls from inside out too (it can now)?

**Owner 2026-11-15, third play:** "I still can't seem to understand the difference between Bottlet and Blazehound in speed within the
river" and "I can't seem to switch to Tightropa ... while in the river". Two bugs: (1) in shallow water (the meadow's zigzag river,
puddles) a swimmer stands on the bottom and walked like everyone (2.4); now a Swim creature is fast in any water (player.js walkStep:
`BE_SWIM`; bots `runCurrents` "shallow": Bottlet 8.2 vs Blazehound / Tightropa 2.8 blocks in 1.2 s). (2) At a place that needs Swim (the
Sluice Gate's channel, its "high current" jets) with the hint up, Swap always jumped to the swimmer, so it went Bottlet <-> Blazehound
and never reached Tightropa; now it jumps to a creature that can ONCE per visit, then goes round all three (spec `ways` places).

**Owner 2026-11-14/15, second play:** climbing worked on the crags "but not on the outer wall of the drip tower. that was strange";
"why flyers can't fly above a certain level ... illogical" (in chapters 1-2 a flier "almost teleported right 6 block above the tall surface
they were flying over"); "I couldn't figure out swimming at all. I used Bottlet vs Tightropa and both had the same speed in that high current
water"; "fix the animations for climbing ... awkward to see the same character just moving vertically up near the wall". Built:
- **A fixed sky ceiling** (owner's pick): in Wobbleland wings go up to one height, `FLY_CEILING` 26 (`world.flyCeiling`, player.js `fly`;
  15 over the meadow, 5 over the cave hill), drawn as puffy cotton clouds just above it (wobblelive.js `CloudLayer`, one instanced mesh;
  puffs near the camera are hidden), with one line the first time ("Wings only go up to the clouds!"). The crags now top out at 29 and the
  Drip Tower's roof is 27, both above it. Chapters 1-2 keep "6 over what is under you".
- **The Drip Tower's ice made obvious** (owner's pick): a glossy blue skin, shine streaks and icicles; a climber walking into ice (or a
  cloud) is told once why (`noGrip` is now the text: "Too slippery! Ice can't be climbed.").
- **Swimming:** a creature with Swim is 1.7x as fast at the surface too (`BE_SWIM`), and only swims where it is not standing on the bottom
  (in shallow water everyone wades: the old rule made Bottlet swim slowly where Tightropa ran on the riverbed). Bots (`runCurrents`): 3 s
  upstream in the floating river / a lake lead / the cave river: Bottlet 11-20 blocks, Tidalord the same; Tightropa, a walker and you on
  foot never more than 1 (carried back).
- **Climbing pose** (being.js): it turns to face the wall, leans its front up it, wiggles side to side and bobs in step (`pose`, `tilt`).

**Owner 2026-11-14, after playing (rebuilt the same day):** "A climber, flyer etc shouldn't have to press E ... these attributes should
be applicable ANYWHERE in the world ... climbers could only climb inside the tower with very obvious directions, which doesn't give any
chance to the player to think 'oh wait I have a climber'"; "the fly challenge pretty lame"; "climb challenge itself was interesting, it just
needed that general element of being part of the game rather than a spotlighted place". Decided (owner's picks): abilities work all over
Wobbleland with the usual controls (Jump flies like riding, walking into any wall climbs, looking down dives, Jump kicks under water; no
E, no button words, `ACTS` and `verb` removed); **the hint only after trying** (`NeedHints`: walking into a place's box 3 times without
what it needs, or every 8 s spent in it, then the card; Swap goes straight to a creature that can only once the card shows; no floating
badges); **the Floating Isles were removed**; the Drip Tower and the Sluice Gate stay as ordinary parts of Bumpy Hills; **natural spots**
(`wayland.js` `SPOTS`): three sheer crags (8-10 tall, a chest on top: only a climber, a flier stops at the cap) and four clouds floating
5 over the ground (a chest: only a flier; no wall, too high to jump), in Bumpy Hills, its far north and over Slippy Lake's ice. Bots
(`runSpots`): every crag only climbers (a Bug flies into it and climbs), every cloud only fliers, at 60 and 20 fps.

**Built 2026-11-14 (first version, partly replaced above): Fly + Swim** (owner's pick), specs `ways` (parts `bots`, `places`, `ipad`), bots `node tests/waysbots.mjs`:
- **The Floating Isles (Fly, `src/skyisles.js`)** where Storm Island was: five cloud islands, each 2 higher, over a pit of ink; over the
  ink the fly cap drops (6 over the ink), so you sink 4 a second: hover to your highest at the island's edge, then go straight. The
  fourth drifts toward you and away (gap 6..12, go when it is 2-3 closer), the fifth (the chest) bobs 0..3 up (go when it is all the way
  down). The ink mist (feet under 12.6 over the pit) puffs you onto the last island you reached. Clouds give no grip (`noGrip`, ice too).
  Bots, 12 tries at 60 · 20 fps: flying straight on 0 · 0 (not even island 1), hovering with no timing 1 · 2, skilled 12 · 12 (about
  16 s), Boomwing and a Bug 12 · 12; without Fly (walker, climber, on foot, a Bug climbing a cloud's side, flier -> climber) 0.
- **The Sluice Gate (Swim, `src/sluice.js`)** north-west of the Drip Tower: a gold plate by a pond opens the gate at the end of a
  water-filled channel under a glass roof; stepping off, it lowers row by row (three lights on the plate's post and over the gate go out;
  the bottom row shuts at 5.6 s). Swim creatures dive (look down) and swim fast under water (`BE_SWIM` 1.7, kicks: tap Swim! or Jump);
  everyone else paddles. Kelp in the middle of each stretch (x 0.35), bubble jets along the outside (+3.2). Bots, 6 tries: skilled 6 · 6
  (3.4-3.8 s), a Bubble creature (Fly + Swim settles onto water and dives) 6 · 6, straight through the kelp 0 (7.2 s), without Swim
  (walker, on foot, flier, climber, a flier that sinks as a walker) 0 (8.3 s at best).
- The hook got `ACTS.fly` (hold Fly! = rise) and `ACTS.swim` (a tap = a kick); the creature you are under water gets the Sunken City's
  blue-green fog (main.js). Not yet: kind help, Easy / Hard (step E), the guide and "Where to go".
Each a skill game, never a key: easy to understand, hard to master; bots with the real Player prove a naive kid with the ability fails,
a skilled one wins, and no creature without it (or a mix through Swap) gets in, at 60 and 20 fps. The obvious shortcut must never
win (CLAUDE.md). Charm and Sense must be real timing / memory games or be dropped. Places hold extras (chests, secret patches,
shortcuts), the main way stays open to everyone.

**E. Later:** Easy / Normal / Hard (`difficulty.js`), kind help, play together (a friend sees your creature), the guide and "Where to
go" for ability places.

## 4. What must not break

- Saves: only ids are stored; never rename an id. `cleanCreature`, trades, duels, the box, the Book all key on ids.
- Outside chapter 3 nothing changes in how anyone moves; riding keeps its own list (only spectrafin's kind changes).
- Gyms, Bosses and Picture Worlds that use a redesigned creature keep it by id (e.g. the Electric gym's Voltwing and Joltail, the Fire
  gym's Flarehawk, the Water gym's Gullop, Wobbleland patches): check the battles still look right.
- Saturnowl (the Cube Planets Boss's giant) is not redesigned.

## 5. Weak spots to keep an eye on

Freeze has one type; Grass's Climb and Time's Dash are weak fits; Sense and Charm need real skill games. Trimming to 15 would
drop Freeze and fold Lift into Mind's Sense.

## 6. Decided (2026-11-13)

1. **Names:** section 2.
2. **Normal keeps Push.**
3. **The guardian (Custom):** it is the only Custom creature a player can have, so its abilities may come from its own design: it
   has **Fly when its parts fly** (wings or the cloud: guardiankit `flies`), plus **one ability you choose** on the drawing board (a
   new row of ability chips; saved in the design, `cleanDesign` keeps it; the rematch redesign may change it). Built in step B.

## 7. Owner 2026-11-14 (after step A)

- Renamed: Dash -> **Sprint** (going fast), Hide -> **Sneak**, Zap -> **Power** (its first name: making a machine work).
- Time loses Dash and gets **Rewind** (a new ability): a place where it is already too late when you walk in (the bridge falls, the
  door slams the moment you enter); only turning the last moments back gets you through. Sprint = you can make it if fast enough;
  Rewind = nobody can, it already happened.
- Grass keeps Climb; a better Grass ability is welcome, but ask the owner first.
- **Every ability must solve something no other ability can** (owner: "how could Bounce solve something Fly can't?"). Review in
  progress: the proposals and the open questions are in the chat of 2026-11-14 and on the map page.
- Later the same day: Zap stays **Zap** ("Power" could be misread). Bounce is dropped (nothing it solves that Fly cannot); Ball gets
  Push (kicking = pushing), Surprise proposed Charm. **Swim = fast in water** (up a waterfall, against a current; anyone can already
  dive), Freeze = water you must not touch (freeze a path, walk on top). **Pass Through** stays for Ghost (maybe Portal), to be
  told apart from Squeeze (proposal: Pass = no opening at all, Squeeze = a crack); Dream and Mirror need their own. Lift = something
  you see but can never reach (a cage, behind glass). Open: Climb vs Fly (the owner never liked the wing-folding rule; it is no
  reason). Proposals: Grow for Grass (roots split cracked stone, Push then only shoves), Heal for Pixie / Cozy / Food. Kick, Reflect
  and Portal as abilities: no (Portal "almost a cheat code").
- Confirmed (2026-11-14): Grow for Grass (with Climb), Heal for Pixie / Cozy / Food, Charm for Surprise, Pass Through for Ghost,
  Portal, Dream and Mirror. **Climb vs Fly holds with no exception:** flying rises only `RIDE.sky.cap` 6 over the floor right
  below you (player.js `fly`, `floorBelow`), so a sheer wall taller than 6 in one face needs Climb; a stepped slope can be flown
  ledge by ledge. **Pass Through** only through faded walls (half-erased pencil walls, solid to everyone else). Open: Swim vs Freeze.
- Swim and Freeze (owner): **Swim = speed in water** (a swim race, catching a fast swimmer, an underwater gate before it shuts; no
  currents, no waterfalls). **Freeze = moving water stops**: a river's current, a waterfall turned into an ice wall that a climber
  then goes up (two abilities together). The fly cap is measured from the one block column right under your middle
  (`floorBelow`), so over a tall building you are 6 over its roof, but you can never get there if its wall rises more than 6 over the
  ground you fly from: you meet the wall first. The same in chapters 1 and 2.
- Voltwing keeps its small wings (owner 2026-11-14): a look only; it has no `flies` and never flies.

## 8. Owner 2026-11-29: one rule per ability, the world heals (answers to the overnight questions)

- **The owner's rule:** "I really hate these things where our decisions have to have guardrails because it doesn't fit the game." So an
  ability works the same everywhere, and the world puts itself right instead of saying no. A special place is special by what it asks
  of you (timing, order, two abilities), never because an ability is switched off elsewhere.
- **Burn** (fireice.js `meltIce`, `MELT`): any ice can be burnt (things.js `ice`, the button says Burn!). Ice on water melts into a
  hole (`MELT.r` 1.2 round where you aim: about 5 blocks) that freezes over again after `MELT.refreeze` 8 s, never round you; Freeze on
  a burnt hole makes lake ice again; ice that Freeze made goes back to water. Thick ice (nothing but ice or ground under it: the Drip
  Tower's shell, the Frozen Falls' cliff, the chutes) only steams, with the one line "Fsssh! This ice is too thick to melt." Real ice
  works this way, and it keeps the tower and the falls fair: you can't burn steps into them.
- **Dig** (earthworks.js `dig`, things.js `ground` / `groundThing` / `SOFT_GROUND`): a digger digs any soft ground (grass, dirt, sand,
  snow, gravel, mud) where it is the ground's own top block (`world.ground`) with air over it: a hole is one block deep (always a hop
  out; nobody tunnels into a hill or under water). It fills in again once you are away (like the mounds). The mounds and the
  Warm-or-Cold Dig keep their deeper soft earth.
- **Freeze** already worked on any water; **Squeeze** already into any one-high gap. Burn and lake ice: decided above (it melts, it
  freezes again). The Frozen Falls' 8 s: kept. The Sliding Smudge: kept as is (Easy unchanged). The Warm-or-Cold Dig's wrong holes and
  the grey hills' colour spots: no change asked.
- The Windy Bramble Tunnel's wind is now seen (owner: "the thorns push me back on the third one"): leaves and wind streaks race through
  the tunnel and out of its mouth, the windsock flaps hard before the wind turns, a backfire rolls back as a ball of fire (`WIND_LOOK`).
- Bots unchanged (`node tests/waysbots.mjs`: every row as before); spec `ways`: `dig` digs plain grass one deep and sees it fill in,
  `burn` melts a hole in Slippy Lake and sees it freeze over, the Drip Tower's icy wall says Burn! and only steams.

## 9. Overnight 2026-11-29/30

*Morning summary* (built while the owner slept, 2026-11-29/30; every choice is mine and can be changed; the details, the alternatives
I dropped and at most two questions per pair are in each subsection below):
- **All of step D is built:** the nine abilities left (Zap, Sprint, Grow, Heal, Sneak, Sense, Lift, Rewind, Charm), all ?preview, all in
  Wobbleland (mostly Bumpy Hills), each one rule that works the same everywhere, used with the usual controls (aim + the big button:
  Zap!, Grow!, Heal!, Echo!, Lift!, Rewind!, Charm!; walking: Sprint (running), Sneak (walking slowly)). Each has natural spots with a
  chest and one deeper skill place; every place is a NEED_PLACES entry (the "Needs X" card after 3 tries, Swap jumps to one that can).
  Sense and Charm were made real skill games (memory + pacing; reading glances), so neither was dropped. One file per pair:
  `src/zapsprint.js`, `src/growheal.js`, `src/sneaksense.js`, `src/liftrewind.js`, `src/charm.js`.
- **Step E, part of it:** Easy / Normal / Hard and the kind help for seven skill places (`src/wayshelp.js`: Sluice Gate, Bramble Tunnel,
  Frozen Falls, Boulder Run, Sliding Smudge, Spark Gate, Tumble Run). Not yet: the Geode Drop, Sunflower Steps, Lantern Walk, Echo Path,
  Glass Maze, Clock Bridge, Goat Lane (same pattern), and nothing in the guide / "Where to go" (abilities stay "discovery first").
- **The deeper places** (bots with the real Player in Node, 60 · 20 fps; `node tests/waysbots.mjs`, every old row unchanged):

  | Place (where, what it looks like) | Ability | skilled | naive with the ability | without it |
  | --- | --- | --- | --- | --- |
  | Spark Gate (Bumpy Hills west, a glass-roofed stone lane, lamps going dark toward a metal gate) | Zap + Sprint | 6/6 · 6/6 (2.5 s) | swap 1 s late, walking, the zapper alone: 0 | 0 |
  | Tumble Run (north-west, a long cloud bridge over the clouds that tumbles behind you, five hurdles) | Sprint | 6/6 · 6/6 (4.9 s) | never jumping, bunny-hopping: 0 | 0 |
  | Geode Drop (a tall ice cliff with pegs, stone eggs bouncing down; replaced 2026-12-02 by Root Shield, below) | Grow | 8/8 · 8/8 (14 s) | pressing at one spot, sweeping: 0 | 0 |
  | Sunflower Steps (three giant grey sunflowers and an ice pillar) | Heal | 6/6 · 6/6 (12 s) | healing at once, waiting for the top: 0 | 0 |
  | Lantern Walk (far east, a hedge tunnel; Snoozle the guard walks it, gates shut behind him) | Sneak | 3/3 · 3/3 | always close, always back, too slow: 0 | 0 |
  | Echo Path (north edge, hidden stones over the clouds, glowing 1.5 s after an echo) | Sense | 4/4 · 4/4 (18-21 s) | walking only while they glow, one echo then straight: 0 | 0 |
  | Glass Maze (a maze behind glass with two sliding shutters; you float a stone through it) | Lift | 4/4 · 4/4 (15 s) | straight, cutting corners, rushing the shutters: 0 | 0 |
  | Clock Bridge (east of the Sluice Gate, five planks with brass dials over the clouds) | Rewind | 6/6 · 6/6 (6 s) | walking on, rewinding only the next plank: 0 | 0, a sprinter too |
  | Goat Lane (a plank lane, glass roof, three grumpy goats) | Charm | 6/6 · 6/6 (41-75 s) | mashing, at random, pressing on every turn: 0 | 0 |

- **Spec `ways`:** new parts zap, sprint, zapipad, grow, heal, growipad, sneak, sense, sneakipad, lift, rewind, liftipad, charm, charmipad
  (real keys and an emulated iPad with real taps; screenshots in `plans/chapter3/zap-sprint/`, `grow-heal/`, `sneak-sense/`,
  `lift-rewind/`, `charm/`). The whole spec now takes about 40 minutes, so `run.mjs` gives it 60. Draw calls in Wobbleland: 397, unchanged.
- **Fixed on the way** (by me, checking the agents' work): a bot that rushed the Glass Maze's shutters won 1 in 4 (now never); a player
  pressing after every goat head turn got through the Goat Lane 1 in 6 (a goat that fakes now always fakes before its last heart);
  Snoozle's "looks back!" line showed anywhere in Wobbleland (now only on the Lantern Walk).
- **Two flaky checks seen tonight** (both pass when run again; noted in CLAUDE.md): `wobble` look's "the main world draws the same frame
  after a trip" failed about 1 run in 4 at times, also with nothing else running (the fog is now pinned in the check; the cause is not found), and `wobble` lake's
  "freed lake creatures" once (random spawns).
- **Smaller things to know:** Wobbleland is getting crowded (the mole's burrow sits right by the Tumble Run's stairs); Rewind only turns
  back clockwork (a brass dial), not Sprint's tumble bridges and slam doors (else a Time creature would solve Sprint's places).

*Pair 1: Zap + Sprint* (`src/zapsprint.js`; built by wayland.js `waysLand`, stepped by `Trials` (`ZapSprintRun`), drawn by wobblelive.js
`ZapSprint`; Sprint's speed is player.js `dashStep`; the fan's wind is `world.liftAt`):
- **Zap (Electric, Metal, Cyber): one rule for every machine.** Each machine has a copper **coil** on a stone foot with a board of five
  lamps (things.js kind `coil`: look at it and press the big button, "Zap!"; anyone else is told once "A machine! Only a zappy creature can
  power it up."). A zap fills it with charge: it runs (a door slides up, a fan blows, a plank bridge slides out) while the lamps are lit;
  they go out one by one (the last one blinks) and when the last goes out the machine goes back by itself. A zap while it runs tops it up.
  Doors also open from inside (a push bar), so nobody is ever shut in. Charges: door 8 s, fan 8 s, bridge 9 s, the Spark Gate 3 s.
  A bolt of light jumps from you to the coil; the `zap` sound.
- **Zap, natural spots** (each with a chest): the **stone shed** (Bumpy Hills, x 122, z 17: a little stone-brick shed with a grey metal
  door, the coil two blocks in front of it); the **fan** under an **ice cliff** (Bumpy Hills, x 139, z 60: a 5 x 4 cliff of ice up past the
  cloud layer to y 30, a fan's grate in front of it: zapped, its wind (white streaks rising) carries anyone standing over it up the
  cliff; climbers find no grip on ice, fliers stop at the clouds); the **sky bridge** (from the top of the **Cloud Stairs**, Bumpy Hills
  x 154..179, z 30..34: 21 stone steps up over the clouds; south of the top a 14-block gap to a floating cloud islet; zapped, planks
  slide out over the gap; a sprinter's long jump reaches 12-13, so it never jumps it).
- **Sprint (Parkour, Racer): one rule.** Running (Shift, or the stick pushed all the way, as running everywhere) a sprinter builds up
  speed over 0.6 s to 1.6 x the run (9.5 -> 15.2 blocks a second); in the air it keeps its speed; bumping into something, turning
  sharper than 50 degrees or stopping loses the run-up. Dust puffs fly up behind it at full speed. Nothing else changes.
  *On the iPad:* the joystick pushed all the way already runs (player.js `stickSprint`, analog > 0.95), so a sprinter sprints with it.
- **Sprint, natural spots** (each with a chest): two **slam huts** (plank huts; Bumpy Hills x 152, z 44 and x 89, z 17): a gold plate 16
  blocks in front of the door; stepping on it flips the heavy wooden door up and it slides down again over 1.35 s (you watch it
  coming down). From the plate only a sprinter gets in (a runner arrives about 3 blocks too late). It is not a machine: no coil, Zap does
  nothing. And the **tumble bridge** north of the Cloud Stairs' top: a rickety cloud bridge (3 wide, 20 long, over the clouds at y 31) to a
  cloud islet. **One rule for tumble bridges:** step on one and it tumbles down behind you, from where you stepped on, at 13.5 blocks a
  second (faster than anyone runs, slower than a sprinter): the cloud blocks fall away as tumbling chunks; anyone it catches falls and a
  cloud puffs them back up to its start ("Run! The bridge is tumbling down!" once); 2.5 s after it reached the end the clouds drift
  back.
- **Sprint, the deeper place: the Tumble Run** (Bumpy Hills, stairs at x 46..66, z 25..27 up to a run-up of stone, then a tumble bridge
  60 long east over the clouds to a cloud islet at x 135..143): the same tumbling rule, plus five wooden **hurdles** across the bridge
  (at 7, 10, 25, 40, 55: a double, then singles). Bumping a hurdle stops you and your run-up, so the collapse catches you; jumping too
  early lands you short of the next one or comes down on it; at full speed a jump carries about 12.7 blocks. Skill: take a run-up and
  jump each hurdle at the right moment (one jump clears the double), never slowing down. Found by a search over hurdle layouts: every
  phase of a bunny-hopper meets a hurdle at least twice, while a planned run keeps take-off windows of 4 blocks (0.28 s).
- **Zap, the deeper place: the Spark Gate (Zap + Sprint, the owner's own example)** (Bumpy Hills, x 34..76, z 37..41): a lane 3 wide
  and 34 long under a glass roof, a heavy metal gate at its far (west) end with the chest room behind it, the coil outside the mouth.
  The gate's lamps (17) run along the lane's north wall; a zap lights them all and they go dark from the mouth toward the gate in 3 s
  (the dark chases you). Zap, Swap (F / the Place button) to a sprinter at once, sprint down the lane before the dark reaches the gate.
  The zapper running alone, walking, or swapping a second late never makes it.
- **Bots** (the real Player in Node, 60 · 20 fps; `node tests/waysbots.mjs`, `WAYS_PLACES=zap,sprint`; old rows unchanged):

  | Place | skilled | naive with the ability | without it (every other kind, swap mixes) |
  | --- | --- | --- | --- |
  | Stone shed (Zap) | Ampup, Clanklet, Pixbit | (no skill) | never (11 kinds incl. Sprint, Fly, Climb, Burn, Push, on foot) |
  | Fan + ice cliff (Zap) | every zapper; a zapper that swaps to a walker or climber after zapping too | (no skill) | never (a flier stops at the clouds, a climber slips on ice) |
  | Sky bridge (Zap) | every zapper | (no skill) | never (a sprinter's long jump, a flier, a climber) |
  | Spark Gate (Zap + Sprint) | zap + swap + sprint 6/6 · 6/6 (2.5 s), Metal + Parkour, Cyber too; swapping 0.4 s late still 6/6 | swapping 1 s late 0, walking 0, the zapper alone 0 | the sprinter alone 0, zap + flier 0, zap + climber 0 |
  | Slam huts (Sprint) | Vroomlet, Tightropa (from a run-up or standing on the plate) | (no skill) | never (a runner, also jumping; a flier, climber, swimmer, zapper, on foot) |
  | Tumble bridge (Sprint) | Vroomlet, Tightropa, also from standing at its start (1.3-1.7 s) | (no skill) | never (a runner, also hopping at the end; a flier, a climber...) |
  | Tumble Run (Sprint) | planned jumps 6/6 · 6/6 (4.9 s), Tightropa too; a kid jumping 4.5 blocks before each hurdle 6/6 | never jumping 0, bunny-hopping (6 phases) 0, jumping right at the hurdle 0, far too soon 0 | a runner, zapper, climber, flier, on foot: 0 |

- **Spec `ways`:** new parts `zap`, `sprint`, `zapipad` (real keys; an emulated iPad with real taps and the joystick), and `bots` runs
  `runZap` / `runSprint`. Screenshots in `plans/chapter3/zap-sprint/`. Draw calls in Wobbleland: 397 (unchanged: every new model is one
  instanced mesh per kind, hidden when far).
- **Choices** (each with what I dropped):
  - *Every machine has a coil* (the one thing you zap), not "zap the door itself": the Spark Gate's gate is far from its coil by design,
    so the rule had to be the same everywhere. Dropped: zapping any part of a machine (then the gate could be zapped from the lane's end).
  - *An overload rule* (zapping a full machine pops it) to stop mashing: dropped as an invented rule; mashing never helps anyway (a full
    machine is just topped up, and the Spark Gate's coil is out of reach once you run).
  - *The fan as Zap's lift* (a column of wind: world.liftAt, as the Swirl's lift streams) instead of a moving platform (a `carry` ride):
    simpler, and a child sees the wind. Fliers are not lifted by it (they stop at the cloud ceiling as everywhere in Wobbleland).
  - *Sprint builds up* (0.6 s) and a bump or a sharp turn loses it: reads as a run, and makes hurdles matter. Dropped: an instant 1.5 x
    (a bump would cost nothing, so the Tumble Run had no skill).
  - *Tumble bridges over the clouds* (y 31): fliers in Wobbleland stop at y 26, so a falling floor can't simply be flown over. Dropped:
    a crumbling floor on the ground (any flier crosses it) and a long-jump course (its take-off windows were 0.15-0.2 s, too tight for a
    child, and a runner that swaps to a flier mid-jump could sink across).
  - *Slam doors are not machines* (no coil): otherwise a zapper would just zap one open and walk in.
  - *A fall from a tumble bridge puffs you back up* to its start (like the Windy Bramble Tunnel's puff), so a child does not walk back
    round and up 21 steps each time.
  - *The Spark Gate's 3 s*: a quick child swapping 0.4 s late still makes it; 1 s late never.
- Questions for the owner:
  1. The Tumble Run (Bumpy Hills, north-west, a long white cloud bridge over the clouds with five wooden hurdles): is jumping hurdles
     while the bridge falls behind you the right kind of hard, or should the hurdles be fewer on Easy (step E)?
  2. The Spark Gate (a long glass-roofed stone lane with lamps along its wall, Bumpy Hills west): zap, swap, sprint in 3 s. Fun with the
     swap, or would you rather Zap had a place of its own that needs no second creature?

*Pair 2: Grow + Heal* (`src/growheal.js`; built by wayland.js `waysLand`, stepped by `Trials` (`GrowHealRun`), drawn by wobblelive.js
`GrowHeal`; a sunflower's head is a duck-typed `carry`, `FlowerSeat`):
- **Grow (Grass): one rule.** Stone with a green mossy **seam** (things.js kind `seam`) splits when a growing creature looks at it and presses
  the big button ("Grow!"): little roots creep into the seam and after 0.4 s the whole piece the seam runs round falls open in two halves.
  It closes again once you are 16 blocks away (the world heals). Anyone else: no word, a press says once "A mossy seam! Only a growing
  creature can split it." A seam is closed stone with a bright green line and little leaves on it; Squeeze's cracks stay open gaps with
  ink round them, and Grow does not touch them (so Squeeze is never made pointless).
- **Grow, natural spots** (each with a chest): two **geodes** (Bumpy Hills x 106, z 36 and the far east x 206, z 62: a big round grey stone
  egg, a green seam over its top; split, the halves fall apart and there are purple crystals round a chest inside) and the **grotto**
  (Bumpy Hills' far north-west, x 20, z 3: a rock lump whose door is a stone slab with a green zigzag seam; split, it opens in two).
- **Grow, the deeper place: the Geode Drop** (replaced on 2026-12-02 by Root Shield: see "Owner 2026-12-02" below) (Bumpy Hills, x 78..92, z 58, just south-east of the Spark Gate): a tall ice cliff (up to y 37,
  over the cloud layer; nobody grips ice) with rows of wooden pegs on its face. Geodes (small stone eggs with a green ring) drop out of three
  holes at its top in turn and bounce down the pegs, left or right at each, into the gutter at its foot. Split one before it lands and
  its green gem flies into one of five sockets low on the cliff; one that lands ("Plop!") empties them. Five in a row opens the glass case
  (east of the cliff) with the chest. They come faster with each gem (2.6 s apart down to 1.5). Skill: aim at a moving target in time
  (roots take a moment, so a geode nearly in the gutter is too late) and keep under the lowest one. Only the lowest few rows are in reach
  from the ground.
- **Heal (Pixie, Cozy, Food): one rule.** A grey, wilted flower (kind `wilted`, or a giant sunflower) comes back to colour when a healer looks
  at it and presses the big button ("Heal!") and does its job again; it stays well for a while, its petals fall one by one so you see the
  time run out, then it wilts again (a door never shuts on you). Only a grey thing can be healed: a flower in colour needs nothing.
- **Heal, natural spots** (each with a chest): two **bud huts** (plank cottages with a leaf roof, Bumpy Hills x 151, z 117 beside the Drip
  Tower and x 198, z 12: the doorway is a tall grey drooping bud; healed it folds open in pink petals, 12 s) and the **hollow tree**
  (x 138, z 125, by the meadow's north edge: a log trunk with a leafy crown, its door a wilted flower curtain that opens in lilac).
- **Heal, the deeper place: the Sunflower Steps** (Bumpy Hills, x 44..57, z 52, just south of the Spark Gate's west half): three giant grey
  sunflowers, their drooping heads at 11, 20 and 29, and an ice pillar with the chest on top (y 42). Heal the first (you stand on its head
  on the ground): its stem stands up and the flat head lifts you 3 blocks a second to its top (14 up), stays 2 s, then droops and you slide
  off. Each next head is out of reach from the ground and from the top of the one before, so you must heal it on the way up: too early and
  it stays above you all the way (it rises as fast as you do); too late and yours wilts before it gets to you; **heal it when you are level
  with it** and you rise side by side and just hop across. From the last head, hop onto the pillar. Skill: timing while riding (and a
  hop). A winged healer sinks over the cloud layer, so it heals a bit later and drops onto the next head.
- **Bots** (the real Player in Node, 60 · 20 fps; `node tests/waysbots.mjs`, `WAYS_PLACES=grow,heal`; every old row unchanged):

  | Place | skilled | naive with the ability | without it |
  | --- | --- | --- | --- |
  | Geodes, grotto (Grow) | Sproutle, Bloomora | (no skill) | never (12 kinds incl. Heal, Fly, Climb, Dig, Push, Burn, Zap, on foot) |
  | Geode Drop | following the lowest geode 8/8 · 8/8 (14 s), Bloomora too, a winged Grow guardian 8/8; a kid 0.35 s late and 0.25 off 8/8 · 8/8 | pressing E at one spot 0/8 · 0/8 (about 100 land), sweeping the cliff 0, a winged guardian mashing under a hole 0 | Snugbun, Tightropa, Scalewing, Ampup, on foot: 0 |
  | Bud huts, hollow tree (Heal) | Snugbun, Bitesize, Twinklet | (no skill) | never (11 kinds) |
  | Sunflower Steps | healing when level 6/6 · 6/6 (12 s), Bitesize too, Twinklet (flying) 6/6; a bit late 6/6 | healing as soon as it can be 0 (Twinklet too), waiting for the top 0 | Sproutle, Tightropa, Scalewing, Vroomlet, on foot: 0 |

- **Spec `ways`:** new parts `grow`, `heal`, `growipad` (real keys; key events through the game for the Drop and the Steps' relay; an
  emulated iPad with taps on the action button, Swap and a tumbling geode), and `bots` runs `runGrow` / `runHeal`. Screenshots in
  `plans/chapter3/grow-heal/`.
- **Choices** (each with what I dropped):
  - *Grow acts on its own seams, not on Squeeze's cracks.* Widening the cracks so anyone walks in would have made Squeeze pointless.
  - *One rule for Grow: split.* No vine bridges or vine ladders (a second rule); the brief's "steer the roots along a crack" idea was dropped
    because it is the Sketchbook's Draw! (steering a line by where you face) again.
  - *The Geode Drop is a moving-target game*, new in chapter 3 (shooting gallery with bouncing paths). Dropped: rolling geodes down a gully
    (looked like the Boulder Run), one-root-at-a-time (an extra rule; the five-in-a-row and the three holes already stop mashing).
  - *The three holes take turns in a shuffled order* (never the same one more than twice running): a winged guardian with Grow hovering at
    the cloud layer could reach the straight fall under a hole; with one random hole it won by mashing there 1 time in 16.
  - *The cliff is ice*: growers climb (Grass has Climb), and on a stone cliff a climber could hang by the holes and split every geode the
    moment it appears. The pegs are only drawn (nothing to stand on).
  - *Healed plants wilt again after a while* (like Zap's charge), not "when you are away": the Steps need it. Doors 12 s, never on you.
  - *Heal does not touch scribbled creatures* (Charm has the same types and "a grumpy creature" is Charm's), and leaves the patches alone.
  - *The sunflowers are drawn, nothing solid*: if the wilted heads were blocks you could drop from one flower's top onto the next wilted head
    and heal it there (no timing). Heads are platforms you ride (a `carry`), walk on, and hop off with Jump; walking off the edge drops you.
  - *Natural Heal spots are doors* (bud huts, a hollow tree) rather than a single sunflower lift, which would have been Zap's fan again.
  - *The Sunflower Steps sit away from (60, 60)*: the spec's `tries` helper uses that spot as "far away".
- Questions for the owner:
  1. The Sunflower Steps (Bumpy Hills west, three giant grey sunflowers and a tall ice pillar): "heal the next one when you are level with
     it" is the trick. Is it clear enough just by watching the first try go wrong, or should the next flower's head glow when it is just right?
  2. The Geode Drop (a tall ice cliff with pegs, stone eggs bouncing down): five in a row, getting faster. Right for your son, or four on Easy?

*Pair 3: Sneak + Sense* (`src/sneaksense.js`; built by wayland.js `waysLand`, stepped by `Trials` (`SneakSenseRun`), drawn by wobblelive.js
`SneakSense`; the cloud lift is a duck-typed `carry`, `LiftSeat`; the bots' model players are `tests/sneaksensebrains.mjs`, shared by
`tests/waysbots.mjs` and the spec, which plays them in the page):
- **Sneak (Camo, Ninja, Tiny): one rule for every watcher.** A watcher is a grey scribble guard with one big eye and a lantern; its light
  lies on the floor as yellow squares, a cone (exactly the cells it sees: `sneak.js` `Watcher.cone`, walls block it). Anyone in the light is seen: a red
  "!" over it, a whistle, and a puff back to where the place starts (no harm: the world heals). A sneaky creature that **walks** (does not
  run: Shift, or the stick pushed all the way) is not seen in the light unless it comes within 2.5 blocks of the watcher; the watcher only
  squints (a yellow "?"). The first time it says "Shh... It can't see you while you walk. Don't run!". Walking into the light is how it
  acts: no button.
- **Sneak, natural spots** (each with a chest): two **watch huts** (Bumpy Hills, x 184, z 46 east of the rapids, and x 160, z 0 by the map's
  north edge): a stone hut 7 x 9 with a roof, a doorway in the middle of its south wall, a watcher sitting at its back looking at the door,
  the chest in the corner beside him (out of his light, so a sneaker creeps up along the wall).
- **Sneak, the deeper place: the Lantern Walk** (Bumpy Hills' far east, x 214..220, z 38..70): a grassy yard, a hedge tunnel one block wide
  under a glass roof with four hedge gates, and Snoozle's stone room (the chest, a back door that opens only from inside). **Snoozle the
  night watchman** (a bigger watcher with a blue nightcap) pops up in the yard, walks his lantern down the tunnel at 2 blocks a second and
  naps in his room for 6 s, then pops off and comes back to the yard (a round is 30 s). His gates open for him and shut right behind him
  (1.8 blocks past; never on you). Three times on the way he stops, turns round slowly (0.5 s still, 0.7 s turning) and holds his lantern
  back down the tunnel for 1.2 s. Skill: follow close enough to get through each gate with him (within about 2 blocks), and when he
  stops, step back (walking) beyond 2.5 before his light comes round; then catch up before the next gate. Always close, always back, or
  anything in between never works; a non-sneaker is seen anywhere in the light (it reaches 7 blocks down the tunnel and the gates behind are
  shut).
- **Sense (Mind, Sound): one rule.** The big button says "Echo!" whenever the creature you are can sense and its echo is back (3 s after the
  last one; not while you look at a chest, where it says Open). A ring of sound runs out from you (0.35 s, 9 blocks) and every hidden thing
  it reaches glows light blue for 1.5 s, fading over the last 0.5 s. The hidden things are **hush stones**: 2 x 2 stepping stones nobody can
  see (solid hidden blocks, `HOUSE_PROP`, live cells), always over the cloud layer (wings stop at the clouds, so nobody flies over them). A
  hush stone holds you 1.2 s in all and then drops away (it shakes from 0.5 s; "The stone dropped away! Hush stones only hold you for a
  moment."): stand still on one and you fall. A fall puffs you back up to the start and the stones drift to new places (a new way from the
  next seed), so nobody can learn a way by falling. A dropped stone floats back after 5 s. A **cloud lift** (a white cloud on the ground with
  a blue arrow) carries anyone standing on it up to the stone landing where the stones start (everyone: it is not an ability; Mind and Sound
  creatures all fly, and fliers cannot climb stairs over the clouds).
- **Sense, natural spots** (each with a chest): two **hush bridges** (Bumpy Hills' north edge: lift at x 67, z 5 and in the far north-west
  corner at x 1, z 6): the lift, a 3 x 3 stone landing high over the clouds, 6 columns of hidden stones winding east (at least 3 turns), a
  cloud islet with the chest.
- **Sense, the deeper place: the Echo Path** (Bumpy Hills' north edge, lift at x 108, z 5; islet at x 148..151): 18 columns of hidden
  stones winding over a lane 10 wide (at least 10 turns, about 30-36 stones). One echo shows only the next few stones; the next echo
  comes 3 s later, and a stone drops if you are on it 1.2 s. Skill: echo, remember the stones you saw, and keep moving on them in the dark,
  pacing yourself so you are on the last one you know just as the echo comes back. Walking only while they glow and waiting in the dark
  drops you; walking straight on falls at the first turn.
- **Bots** (the real Player in Node, 60 · 20 fps; `node tests/waysbots.mjs`, `WAYS_PLACES=sneak,sense`; every old row unchanged):

  | Place | skilled | naive with the ability | without it |
  | --- | --- | --- | --- |
  | Watch huts (Sneak) | Bushling, Hushcoon, Antsy (along the wall), also straight from the door | running in: never | never (12 kinds incl. Mind, Fly, Climb, Sprint, Squeeze (Wobblock), on foot) |
  | Lantern Walk | following 1.3 behind, stepping back to 3.1 when he stops: 3/3 · 3/3 (23-43 s, by when you arrive), Hushcoon, Antsy; a kid 0.45 s late 3/3 · 3/3 | always 1.3 behind 0, always 3.1 behind 0 (a gate shuts), always 2.2 behind 0, stepping back 0.95 s late 0 | Thinkit, Scalewing, Sproutle, on foot... 0; a flier 8 behind 0 |
  | Hush bridges (Sense) | Thinkit, Echobat 4/4 · 4/4 (9-11 s) | walking only while they glow: sometimes (short), one echo and straight on 0 | guessing at every stone (12 kinds) 0/4, straight on 0 |
  | Echo Path | echo, remember, pace: 4/4 · 4/4 (18-21 s, no falls), Echobat 4/4 · 4/4; remembering but never pacing 1/4 · 4/4 (after falls) | walking only while they glow 0/4 · 0/4, one echo and straight on 0 | guessing (12 kinds) 0, straight on 0 |

- **Spec `ways`:** new parts `sneak`, `sense`, `sneakipad` (real keys; the Lantern Walk and the stones' walk with the model players
  through the game's own keys and button hook; an emulated iPad with the joystick and taps), the `data` part checks the rules in Node and
  the six new places, `bots` runs `runSneak` / `runSense`. Screenshots in `plans/chapter3/sneak-sense/`.
- **Choices** (each with what I dropped):
  - *Running is speed, not a key*: faster than 8.2 blocks a second (eased over 0.12 s), so Shift and the stick pushed all the way count the
    same. Dropped: a crouch key (a new control).
  - *A sneaker is seen only close (2.5)*, never "invisible": that keeps a skill in the Lantern Walk. Dropped: sneakers are never seen (the
    Lantern Walk would only be a timing of the gates, and the Shadow Dojo is already that).
  - *The Lantern Walk is "follow the guard"*, new in the game: the ability lets you be in his light, the skill is distance. Dropped: sleeping
    guards woken by noisy floors (the Shadow Dojo's squeak boards again) and a garden of sweeping lights (the Dojo's timing again).
  - *Snoozle's tunnel is one block wide*: in a wider lane you could stand beside him when he turns (out of his light even without Sneak).
  - *Hush stones over the clouds with a lift*: every Sense creature flies, so a hidden path anywhere under the clouds is just flown over;
    over the clouds wings sink, and fliers cannot climb stairs there, so the lift brings everyone up.
  - *Stones drop if you stay on one 1.2 s* (time on a stone adds up): without it, waiting in the dark for the next echo wins without
    remembering anything (the owner wants memory). Dropped: a time limit for the whole path (less clear), a shorter glow (1.5 s is the rule).
  - *A fall re-lays the stones*: else a creature without Sense could learn the way by falling off at every guess.
  - *Falling off the landing or the islet is just a way down*: only a fall from a stone puffs you back up.
  - *"Echo!" works anywhere*, also where nothing is hidden (one rule); it gives way to a chest under the crosshair (Open).
- Questions for the owner:
  1. The Echo Path (Bumpy Hills' north edge, a cloud lift up to a stone landing over the clouds, the islet far east): echo, remember, keep
     moving, because a hidden stone only holds you a moment. Is 1.2 s on a stone and 3 s between echoes right for your son, or should Easy
     give the stones longer (step E)?
  2. The Lantern Walk (Bumpy Hills' far east, a long hedge tunnel with a glass roof): is following Snoozle and stepping back when he turns
     round clear from one look, or should his lantern flicker before he turns?

*Pair 4: Lift + Rewind* (`src/liftrewind.js`; built by wayland.js `waysLand`, stepped by `Trials` (`LiftRewindRun`), drawn by wobblelive.js
`LiftRewind`):
- **Lift (Mind, Alien): one rule for every FLOAT STONE** (a round lilac stone with a purple swirl band: the one thing Lift moves). Look at
  one and press the big button ("Lift!"): it floats up 0.6, glowing purple in a soft halo, and then **moves with your look** on the wall
  in front of you (from where it floated up: keep looking at it and it just hangs there) (it keeps its distance, like a cursor; at most 3.2 blocks a second, so it lags behind a quick look). A purple string
  runs from you to it and a little white dot shows where you point. Press again ("Drop!") and it drops straight down. Turn away (more than
  1.1 rad off it) or go more than 15 away and it drops too. **If it touches anything at all (a wall, glass, a shutter) it is knocked out of
  the air and floats back home** ("Bonk! It floats home. Steer it round things." once). It is never solid (no standing on it, no
  staircase, no riding it), and a stone left away from home floats back once you are 16 away (the world heals). A stone set down in a stone
  **bowl** weighs it down: the bowl's glass case opens (it shuts when the stone is lifted out). Anyone else: no word, a press or a tap says
  once "A float stone! Only a creature that can lift things can float it."
- **Lift, natural spots** (each with a chest in a glass case): two **glass pens** (a 3 x 3 pen of glass three high, open on top, the stone
  inside; a stone bowl on a post 5 east, the case 3 further: hills strip west of the test area x 66, z 88, and north between the first
  geode and the Dig patch x 114, z 43): up over the glass, across, down, Drop!; and the **ice shelf** (a single ice pillar 7 tall with the
  stone on top, nobody grips ice; the bowl 5 east, the case beyond it: north, x 106, z 53).
- **Lift, the deeper place: the Glass Maze** (the hills strip west of the test area, x 64..80, z 100, the case at x 82, z 104): a maze
  standing on its edge, 16 wide and 13 tall, purple walls on white between a pane of glass in front and a white back, 5 x 4 cells two blocks
  wide. The float stone sits in a cup at the bottom left; the gold cup is top right, entered from the side. Steer the stone cell by cell
  (14 cells, 13 corners, 6 dead ends) and Drop! it in the gold cup: the case opens. Touch any wall and it bonks back to the start. Two
  wooden shutters slide across the way (open 1.2 s, shut 1.6 s, sliding 0.3 s, on the maze's own clock from when you lift the stone): one in the floor between the first and second row, one in
  the last passage into the gold cup. Skill: steady pointing along corridors (looking ahead cuts a corner), waiting for each shutter.
- **Rewind (Time): one rule for every CLOCKWORK thing** (it wears a brass clock dial: a clock door, a clock plank). A clockwork thing
  **happens** (a door slams, a plank falls) the moment you get there: it is already too late. Its hand runs round once in 3 s; when it
  reaches the top the thing happens (the dial goes red in the last 0.6 s). Look at one that has just happened and press ("Rewind!"): its
  last 3 s are turned back (a golden swirl spins backward round it, the hand spins back a whole turn, a fallen plank flies back up) and it
  is as it was **until its hand comes round to the top again**: then it happens again, and can be turned back again. A fallen thing's dial
  is pale blue while it can still be turned back; after a whole turn it fades away: too late, until you go away and come back (the world
  heals: 16 away for a hut, off the stairs' top for a bridge). A door never slams on you, opens from inside when you walk up to it, and is
  open again once you are away. Sprinting never beats it: it happens before anyone gets there. Anyone else: no word, a press says once
  "Clockwork! Only a time creature can turn it back." (Rewind acts only on clockwork, not on the Sprint places' tumble bridges and slam
  doors: see the questions.)
- **Rewind, natural spots** (each with a chest): two **clock huts** (plank huts with a roof of time wool; the clock door slams as you come
  within 6 of it from outside: north x 120, z 51, door south; far north-west x 4, z 18, door south) and the **clock plank** (one long plank,
  14, off the east side of Zap's Cloud Stairs top over the cave hill's slope to a little cloud islet: it falls as you step up to it; a
  sprinter's long jump is 12-13).
- **Rewind, the deeper place: the Clock Bridge** (east of the Sluice Gate: 21 stone stairs rising north at x 152..154 from z 114, a stone
  landing at z 91..93, five clock planks of 4 east to a cloud islet at x 175..179 with the chest, over the clouds; fliers stop at the
  clouds). As you step onto the landing the bridge falls in a jumble: the first plank at once, then the last, the fourth, the second, the
  middle one (0, 0.5, 1, 1.5, 2.5 s). Turn each back as it falls (the far ones first: they fell first); every plank then falls again 3 s
  after its last fall, so you keep turning them back, and you step onto a plank only when its hand is far from the top: wait at the end of
  the one you are on until the next has fallen and come back. A fall puffs you back to the top step and the bridge stands again. The
  order was found by a search with the bots over all orders: in a plain far-to-near or near-to-far order "turn back the plank in front of
  you and walk" won, so the jumble is what makes you read the hands.
- **Bots** (the real Player in Node, 60 · 20 fps; `node tests/waysbots.mjs`, `WAYS_PLACES=lift,rewind`; every old row unchanged, also its
  times):

  | Place | skilled | naive with the ability | without it |
  | --- | --- | --- | --- |
  | Glass pens, ice shelf (Lift) | Thinkit, Zorbit (up, across, down, Drop!) | straight at the bowl: never at the pens | never (13 kinds incl. Time, Fly, Climb, Sprint, Push, on foot) |
  | Glass Maze | cell by cell, waiting for the shutters 4/4 · 4/4 (14.6-14.7 s), Zorbit too; a kid 0.3 s late and 0.22 off 4/4 · 4/4 | straight at the cup 0, cutting corners 0, rushing through without waiting for a shutter 0/4 · 0/4 | 0 (13 kinds) |
  | Clock huts, clock plank (Rewind) | Flipsand, Pendulo (also running at the hut) | (no skill) | never (13 kinds; a sprinter running at the door, a sprinter's long jump at the plank, a flier) |
  | Clock Bridge | turning each back, reading the hands 6/6 · 6/6 (5.8-6.0 s), Pendulo too; a kid 0.35-0.55 s late 3/6 · 2/6 | walking on 0, only the plank in front 0, turning back for 3.5 s then running 0, turning back everything but never waiting 0 | 0, a sprinter 0 |

- **Draw calls** in Wobbleland (the wobble spec's Camp view): 397, unchanged (every model is instanced, far ones hidden).
- **Spec `ways`:** new parts `lift`, `rewind`, `liftipad` (real keys; the Glass Maze and the Clock Bridge with a player through the game's
  own loop and E key events; an emulated iPad with taps on a stone, on a slammed door, Swap and the action button); `data` checks the
  shutters, a dial's turn and the new place ids; `bots` runs `runLift` / `runRewind`. Screenshots in `plans/chapter3/lift-rewind/`.
- **Choices** (each with what I dropped):
  - *One kind of thing for Lift: float stones*, not crates, chests or keys. A chest that floats would need its opened state saved at a
    moving place; a stone in a bowl opens the game's own chest case instead. Dropped: lifting any loose block (that would be building).
  - *The stone moves on the wall in front of you* (the plane through it facing the way you looked when you lifted it), like a cursor. So it
    never comes toward you or goes away, which a child can't steer, and the maze behind glass works with the same rule. Dropped: holding it
    at a fixed distance on your look (in the maze it would touch the glass at once).
  - *Any touch knocks it home* (the buzz-wire rule) everywhere, not only in the maze; a lifted stone is never solid. Dropped: sliding along
    walls (no skill), a stone you can stand on (a Lift staircase over every wall).
  - *A top speed* (3.2 blocks a second): the lag is the skill: pointing far ahead cuts corners.
  - *The shutters run on the maze's own clock*, which starts when its stone is lifted out of the start cup, and their phases are set so a stone
    rushed straight through meets both shut (at first a rusher got lucky 1 time in 4). Dropped: shutters on the world clock (luck decides).
  - *Rewind = its last 3 seconds turned back, literally*: a thing that happened 1 s ago comes back for the 2 s until its hand comes round;
    the dial shows it. Dropped: a fresh 3 s from every rewind (then pressing late is as good as pressing at once, and mashing wins).
  - *Rewind acts on clockwork only* (one visible kind, a dial on it), like Zap acts on machines with a coil.
  - *The Clock Bridge's planks*: a search over every order of falls (the bots' table for each); the chosen jumble is the only kind where
    a skilled player always gets across, a child usually does and every naive way never does. 4 planks of 4 (16) was too short: the plank
    in front was always enough.
  - *Places*: kept away from Zap's ice cliff (the waysbots check that no sky floor is within 17 of it: the first try of the Clock Bridge at
    z 52 was 5 from it and a sprinter could have long-jumped onto the cliff), from the lake's shore and from every old place.
- Questions for the owner:
  1. The Clock Bridge (east of the Sluice Gate, stairs up over the clouds, five planks with brass clock dials to a cloud islet): turning
     planks back in a rhythm and reading their dials is the hardest of tonight's places (a child who reacts slowly falls). Keep it, or give
     the planks longer on Easy (step E)?
  2. Rewind only turns back clockwork things (with a brass dial). Should it also turn back the Sprint places' tumble bridges and slam doors
     (one rule for everything that "happens"), even though a time creature could then get into the Sprint places?

*Charm* (`src/charm.js`; built by wayland.js `waysLand`, stepped by `Trials` (`CharmRun`), drawn by wobblelive.js `Charm`):
- **Charm (Pixie, Cozy, Food, Funfair, Surprise): one rule for every GRUMPY creature** (things.js kind `grump`: look at it and press the big
  button, "Charm!"; anyone else gets "Hmph!" over it and, once, "Hmph! Only a charming creature can cheer it up."). A grumpy one stands in
  your way and mostly looks away from you, eyes shut, nose in the air. Now and then it turns its head and LOOKS AT YOU: its eyes open and
  glow warm yellow. A charm while its eyes glow fills a heart over it (one heart a look; a quick double tap counts once). A charm while
  it looks away (or turns, or a second time in the same look) makes it cross: its hearts fly away, a grey scribble cloud hangs over it,
  it stamps and sulks 1.8 s before it looks again, and it gets **grumpier: one more empty heart to fill** (at most two more). All hearts
  full: it smiles (pink eyes, hearts floating up) and hops aside. The world heals: 16 blocks away (12 from the lane's mouth) it is grumpy
  again and back in the way. The first cross charm says once "Hmph! Charm it when it looks at you." Nothing else is explained.
- **Charm, natural spots** (each with a chest behind the grumpy one, two hearts, a look every 1.4-2.6 s held 1.1 s, no tricks): the
  **burrow** (Bumpy Hills' north, x 55, z 14, beside the Tumble Run's stairs: a mound of earth with a grassy hump, a big grumpy mole with
  pink digging paws in its door), the **leaf hut** (east of the Big Knot, x 127, z 68: planks and a leaf roof, a spiky hedgehog in the door)
  and the **goat shed** (the hills' strip west of the test area, x 65, z 118: stone bricks, a plank roof, a white goat with curly horns in
  the door). It hops out beside its door when charmed.
- **Charm, the deeper place: the Goat Lane** (north of the test area, x 77..102, z 74..77: a long narrow plank lane with a glass roof, its
  mouth open to the east, the chest at its west end): three grumpy goats one behind the other, each with its own stall (north) and a
  window (south) to look out of. The **little goat** (3 hearts) looks plainly (held 0.9 s). The **middle goat** (3 hearts) fakes: half its
  turns stop halfway with its eyes still shut and go back. The **big goat** (4 hearts) fakes even more (55 %), its looks are short (0.7 s)
  and a third of the time it looks again right after a look (a double take). A goat that fakes always fakes once just before its last
  heart (so a player who presses at every turn of the head never gets past it). Each steps into its stall when won. Skill: timing (press the
  moment the eyes open, never while the head is still turning) and reading (a half turn with shut eyes is not a look), with no slip for
  four looks at the big one.
- **Bots** (the real Player in Node, 60 · 20 fps; `node tests/waysbots.mjs`, `WAYS_PLACES=charm`; every old row unchanged, also its times):

  | Place | skilled | naive with the ability | without it |
  | --- | --- | --- | --- |
  | Burrow, leaf hut, goat shed (Charm) | Snugbun, Bitesize, Twinklet (6-7 s) | mashing E: never | never (14 kinds incl. Heal's Grow, Fly, Climb, Lift, Time, Sprint, on foot); every chest sealed behind them (a flood fill, even one-high gaps) |
  | Goat Lane | pressing 0.12-0.2 s after the eyes glow 6/6 · 6/6 (41-75 s), Bitesize, Twinklet too; a kid 0.35-0.45 s late 6/6 · 6/6 (35-58 s) | 0.8 s late 0/6 · 0/6, pressing while it turns 0, mashing 0, at random 0, pressing 0.3 s after every turn (never reading a half turn) 0/6 · 0/6 | Sproutle, Scalewing, Thinkit, Vroomlet, on foot: 0 |

- **Spec `ways`:** new parts `charm` (real keys: the burrow as Scalewing, "Hmph!", the card, Swap to Snugbun, a cross charm, hearts when the
  eyes glow, aside, the chest, healed far away; the Goat Lane: mashing E never; a player pressing E through the game's loop gets past all
  three) and `charmipad` (the leaf hut with taps); `data` checks a look's timing, a fake, one heart a look, cross and healing and the new
  place ids; `bots` runs `runCharm`. Screenshots in `plans/chapter3/charm/`.
- **Choices** (each with what I dropped):
  - *Charm is about being IN its look at the right moment*, the opposite of Sneak (stay out of a look). The eyes glowing is the one signal,
    so a child learns "press when it looks at me" in one try. Dropped: a treat you throw (aiming + a second rule), a sweeping look you must
    stand in (Sneak's cones again, and a kid can just stand still).
  - *Cross = hearts gone AND one more heart* ("it gets grumpier", the brief's own words). Hearts gone alone was not enough: a player who
    pressed at every turn of the head (never reading the half turns) still won the lane 5 times in 6 within 150 s; with "grumpier" 1 in 6;
    with the fake that always comes just before a faking goat's last heart, never (the skilled run went from 33-57 s to 41-75 s).
    Dropped: more hearts for everyone (the skilled run went to 60-70 s), a cross goat sending the ones you won back into the lane (you'd
    be shut in between goats).
  - *One heart a look, a double tap counts once (0.25 s)*: so mashing always crosses it (the second press of a look), but a child's
    accidental double tap on the iPad does not.
  - *Fakes stop halfway with shut eyes* and turn exactly as fast as a real look, so only the eyes tell (reading), never a sound or a word.
  - *A lane one block wide with stalls*: nobody slips past a goat (the goat's cells are the hidden `HOUSE_PROP`, three high), it has
    somewhere to go when won, and the glass roof keeps fliers out. Dropped: a covered bridge over a stream (no free stream near; the lane
    is on flat ground between the Geode Drop and the test area).
  - *Funfair and Surprise creatures charm too* (by type), but the bots use Snugbun (Cozy), Bitesize (Food), Twinklet (Pixie).
  - *Owner's coordinator, same night:* the Lantern Walk's "Snoozle looks back!" line fired anywhere in Wobbleland; now only while you are on
    the Lantern Walk (sneaksense.js `look` event `here`).
  - *Draw calls*: the grumpy ones are instanced per kind and part (3 bodies, 3 heads, eyes, hearts, clouds, one "Hmph!" sprite), all hidden
    when far; nothing of it is in view at the Camp.
- Questions for the owner:
  1. The Goat Lane (north of the test area, a long plank lane with a glass roof and three goats): the big goat's half turns and short looks
     are the hard part, and a cross press makes it need one more heart. Too hard for your son, or right? (Easy could give longer looks in
     step E.)
  2. When a grumpy creature is charmed it just steps aside. Would you like it to follow you for a while, or give a little present too?

*Step E (part): Easy / Normal / Hard and the kind help for the ability skill places* (`src/wayshelp.js`; wired into sluice.js,
fireice.js, slipthrough.js, zapsprint.js; drawn by wobblelive.js from the same clocks; spec `difficulty` checks the clocks in Node):
- **One lever for every place: the place's own clock.** Each skill place reads the time of its hazards (the Bramble Tunnel's wind and a
  plug's burn, the Frozen Falls' hold and melt, the Boulder Run's boulders, the Sliding Smudge's patches, the Sluice Gate's shutting, the
  Spark Gate's charge, the Tumble Run's collapse) through `WaysHelp.clock(id, t)`, which runs at `kindHelp(misses).slow`. So the level
  comes in through the SAME table every Picture World game reads (`Difficulty.skill`: Easy 6 % slower from the first try, up to 16 % with
  misses; Hard 5 % faster) and the kind help after misses in a row (2 % a miss after two, at most 10 %). A miss = the place's own "back to
  the start" (a backfire, squished, inked in, puffed off the Tumble Run, the gate shut before you got through, the falls thawed before you
  got up); getting through starts the misses again. A slower world only gives a child more time to see and react; what to do never
  changes. Normal with no misses = the run's own clock, bit for bit (all old `node tests/waysbots.mjs` rows identical, timings too).
- **The edge places: the Tumble Run and the Spark Gate only get faster on Hard, never slower** (`WAYS_EDGE`). Measured: a Tumble Run
  only 6 % slower (Easy) let a bunny-hopper across (1 of 6 at 20 fps), at 16 % 4-5 of 6, and "late" / "early" jumpers always; a Spark
  Gate charge 16 % longer let the slow runner through 6 of 6. Their skill is the race itself, like Shield Up! / Bumper Cars in kindhelp.js.
- **Puzzles have no clock: the Warm-or-Cold Dig and the Ball Garden stay the same on every level** (like the Portal House and the Giant
  House). A sixth dig on Easy would have let random digging find the key more often.
- **Not done tonight** (out of time; the same pattern fits each): the Geode Drop, the Sunflower Steps, the Lantern Walk, the Echo Path,
  the Glass Maze, the Clock Bridge, the Goat Lane. Each needs its clock read where its run uses `this.t` (and the drawing / bots too),
  its miss and its win; the Tumble-Run kind of check (does a slower clock let the naive bot win?) decides if it is an edge place. Also
  not done: a slow "kid" bot row per place at Easy, and "Where to go" rows (skipped on purpose: "discovery first, none marked").
- Bots (`node tests/waysbots.mjs`: misses never help, so the rows are the old ones; `PC_DIFFICULTY=easy|hard`, `WAYS_KIND=max` = the
  most kind help from the first try; every row naive 0 / skilled all at 60 and 20 fps; the times are the skilled bot's first win at 60 fps):

  | place | Normal | Easy | Easy + most help (16 % slower) | Hard | Hard + most help |
  | --- | --- | --- | --- | --- | --- |
  | Windy Bramble Tunnel (skilled / lighting at once) | 8/8 18.4 s / 0 | 8/8 19.5 / 0 | 8/8 21.6 / 0 | 8/8 17.7 / 0 | 8/8 19.3 / 0 |
  | Frozen Falls (freeze + swap / wait 4 s first) | 4/4 / 0 | 4/4 / 0 | 4/4 / 0 | 4/4 / 0 | 4/4 / 0 |
  | Boulder Run (crack to crack / straight up) | 6/6 9.5 / 0 | 6/6 10.1 / 0 | 6/6 11.1 / 0 | 6/6 9.2 / 0 | 6/6 10.0 / 0 |
  | Sliding Smudge (drift with the patch / straight in) | 6/6 18.3 / 0 | 6/6 18.9 / 0 | 6/6 13.6 / 0 | 6/6 18.0 / 0 | 6/6 18.7 / 0 |
  | Sluice Gate (jets / straight through the kelp) | 6/6 / 0 | 6/6 / 0 | 6/6 / 0 | 6/6 / 0 | 6/6 / 0 |
  | Spark Gate (edge: skilled / slow runner) | 6/6 / 0 | same | same | 6/6 / 0 | same as Normal |
  | Tumble Run (edge: skilled, kid / bunny-hop) | 6/6, 6/6 / 0 | same | same | 6/6, 6/6 / 0 | same as Normal |

  The skilled Boulder Run bot learned two things a person does: after being squished it waits at the foot again, and (only off Normal,
  so the old rows stay) it watches the top for the next boulder over its whole dash.
- Choices: the level through `Difficulty.skill` + kind help (one table already there) instead of a new `Difficulty.ways` table or
  `EASY_GAMES` entries (dropped: sixteen hand-tuned entries for places the owner has not played yet); a slower clock instead of per-place
  levers (longer windows, slower hazards) because it is one rule, keeps every closed form (wind, boulders, smudges) as it is and the
  drawings follow by themselves; misses per place, not per run file.
- Question for the owner:
  1. On Easy the ability places run a little slower (the wind in the Bramble Tunnel, the boulders in the Boulder Run, the inky walls'
     patches, the Sluice Gate shutting), and a bit slower again after a few misses. The Tumble Run (the collapsing cloud bridge with
     hurdles) and the Spark Gate (the lane you sprint down before the big gate closes) stay as on Normal on Easy, because slower let the
     wrong way win. Is that right for your son, or should those two get some other help on Easy?

*Owner 2026-12-02: the Sunflower Steps made readable, Root Shield replaces the Geode Drop* (`src/growheal.js`, drawn by wobblelive.js
`GrowHeal`; the owner played tonight's places: the Geode Drop and the Sunflower Steps were "not understood at all", and for Grow "I want
the challenge specific to the ability"; of three new Grow ideas he chose to test all three, this is the first, **Root Shield**):
- **The Sunflower Steps, readable (same game, same rules, same bot outcomes):** each wilted sunflower is now plainly a sunflower: a thick
  grey-green stem with two hanging leaves, a big head hanging face down toward you (a brown disc) with a ring of big dull, droopy petals;
  healed, the stem and leaves are green and up, the head flat on top with yellow petals (which still fall one by one as its time runs
  out). **The moment to heal is shown:** while you ride a head up, the next wilted head turns gold and gets a ring of pulsing gold
  diamonds exactly while a heal now gets you across (`GLOW`, `glowsAt`, `GrowHealRun.healGlow`). The window comes from the bots: healing
  at the first moment you are more than X over its head wins for X from -1.3 to 3.3 (a walker) and 1.0 to 3.2 (Twinklet, who sinks
  over the clouds); the glow is -0.9 .. 2.6 (1.3 .. 2.6 for a flier) to keep a margin (a 20 fps frame moves 0.45). The goal shows: the
  chest on the ice pillar has eight gold sparkles rising round it until it is opened.
- **Root Shield (Grow; Bumpy Hills, x 80..92, z 52..68, where the Geode Drop stood):** a gully of three stone lanes runs down a stepped
  slope toward you; on top of its back wall sits the glass case with the chest (sparkling), under it three dark holes. Grey boulders
  wound round with black scribble roll out of the holes and down a lane (big ones slowly, small ones fast). At the foot of each lane a
  big round rock with a bright green seam sits in the lane's wall. You stand on a stone lookout two blocks up, so you see up all three
  lanes; its front row is a flower bed. Grow! on a rock: roots creep into the seam (0.4 s, Grow's one rule), the rock cracks open in two
  and thick green roots shoot across the lane. **They hold 1.1 s**, then go brown, sag and drop, and the rock heals shut (its seam dark)
  for 1.8 s before it is green again. A boulder rolling into live roots is caught, shakes and crumbles, and a flower blooms in the bed;
  **five in a row open the case** (a Grass creature climbs the back wall to it, a winged one flies). One that gets through ("Too soon!
  The roots withered." / "Too late! The roots were still growing.", each said once) rolls up to the lookout and bumps it, and the
  flowers are gone. Walking into a lane is a soft bonk back onto the lookout. Leaving the gully resets it (the case shuts). Skill: the
  right rock (aim) at the right moment (about a second before it arrives: late enough that the roots have not withered, early enough that
  they are across). `pickBoulder` never sends a boulder nobody could stop (one lane's boulders at least 3.9 s apart at the net, any two
  0.9 s apart); they come 3.0 down to 2.0 s apart as the flowers grow.
- **Removed:** the Geode Drop entirely (its ice cliff, pegs, holes, gems and sockets, `DROP`, `DROP_RULES`, `geodePlan`, `geodeAt`, its
  place `geodedrop`, its bot rows `drop.*` and its spec checks and pictures). Its flat ground (FLATS5) and the clearing of its blocks stay,
  so nothing round it moved. The NEED_PLACES entry is now `rootshield` (needs grow), in the same place in the list.
- **Bots** (the real Player in Node, 60 · 20 fps; `WAYS_PLACES=grow,heal node tests/waysbots.mjs`; every old row unchanged except the 24
  `drop.*` rows, which are gone):

  | Place | skilled | naive with the ability | without it |
  | --- | --- | --- | --- |
  | Root Shield | the right rock a second ahead 8/8 · 8/8 (14.6 s), Bloomora 8/8, a winged Grow guardian 8/8, a kid 0.35 s late and a bit off 8/8 | E on the nearest boulder's rock all the time 0, sweeping all three rocks 0, all three when one shows 0, as soon as one shows 0, just before it comes 0, at random moments while it rolls 0/8 · 0/8 (a third stopped) | Snugbun, Tightropa, Scalewing, Ampup, on foot 0; standing in its lane: bonked, 0 |
  | Sunflower Steps (new rows) | healing while the next head glows 6/6 · 6/6 (Snugbun, Bitesize, Twinklet), at its last glowing moment 6/6 · 6/6 | (old rows unchanged: as soon as it can 0, from the top 0) | (unchanged) |

  `steps.glowAgrees`: every heal of every bot checked: each winning bot's heal glowed, no naive one did (252/252).
- **Spec `ways`:** `grow` (Root Shield: E on the middle rock all the time for 15 s = the roots shoot across and wither, boulders get
  through, the case stays shut; the right rock a second ahead with key events through the game's loop = five flowers, the case opens),
  `heal` (healing at once: the next head did not glow, a fall; healing while it glows: both heals glowed, the drawn ring agreed with
  `healGlow`, up to the pillar; a ride level with the second flower: its head glows), `growipad` (a tap on a Root Shield rock roots it the
  moment the finger touches, its roots go across). Pictures in `plans/chapter3/grow-heal/`: `ways-shield-start.png`, `-roots.png`,
  `-flowers.png`, `-case.png`, `ways-ipad-shield-roots.png`, `ways-sun-wilted.png`, `ways-sun-glow.png`, `ways-sun-ride.png` (healed),
  `ways-sun-top.png`. Draw calls in Wobbleland (`WOBBLE_ONLY=look`): 397, unchanged.
- **Choices** (each with what I dropped):
  - *The roots come out of seamed rocks beside the lanes* (Grow's own seam rule, unchanged) and lie across the lane as a net, rather than
    seams on the boulders themselves (aiming at a moving ball = the Geode Drop again) or one rock in the middle of each lane.
  - *Roots hold 1.1 s, then wither visibly; the rock rests 1.8 s.* With 1.3 s a bot pressing at random moments while a boulder rolled won
    3-5 times in 8 (once its "random" was really random it was 0 at 1.1 s); with a rest the masher and the "all three at once" player
    always have a withered or shut rock when the boulder comes.
  - *Three lanes* (aim) instead of one (timing only: too simple for "hard to master") or five (too far to aim at on a tablet).
  - *The chest on top of the back wall*, in view from the lookout all the time (sparkling), rather than behind you (it was there first:
    the screenshot showed nothing of the game from the start) or beside the lookout (out of view while you play).
  - *A raised lookout* (the first try stood on the ground: the rocks hid the lanes and the flowers were hidden behind the lookout's edge;
    now the flowers bloom on its front row, right under your view).
  - *Rocks are aimed at from up to 9 blocks* (`SHIELD.reach`, only these rocks): from the lookout the outer rocks are 7-8 away.
  - *The glow is a drawing of the bots' window*, not a new rule: healing elsewhere still works the same (late heals up to 3.3 still win).
  - *Root Shield and the Sunflower Steps are not on Easy / Hard yet* (wayshelp.js), like the other places left by step E.
- Questions for the owner:
  1. Root Shield (Bumpy Hills, the stone gully with three lanes and the glass case on top of its back wall): the roots hold about a second.
     Is "grow the rock when the boulder is about a second away" readable for your son from watching the roots wither or grow too late, or
     should the rock's seam also glow when it is the moment?
  2. The Sunflower Steps (Bumpy Hills west, three giant sunflowers and an ice pillar): does the gold ring on the next head make it clear?

*Owner 2026-12-02: Root Run, the second of the three new Grow places* (`src/rootrun.js`; built by wayland.js `waysLand` (`rootRunLand`, last
of the places), stepped by `Trials` (`trials.rootrun`, `RootRun`), drawn by wobblelive.js `RootRunLook`; the owner chose to test all three
Grow ideas, Root Shield is the first, the Beanstalk is still to come):
- **Where and what it looks like:** Bumpy Hills' west, between the Sunflower Steps and Root Shield (x 61..75, z 44..68; it is the old grassy
  bump that stood there, levelled into its own box so nothing round it moved): a stone hill in three grass terraces (3 high at its edge, 6
  in its middle), steps up its west side, a stone face toward the south with ONE stone framed in green moss and a green zigzag seam (the
  entrance). The Wizard drew what is inside the hill: **bright green lines run through the stone** along its floor (drawn over everything,
  seen from 26 blocks in, outside and inside the tunnel; not under your feet, where the real roots are), they branch at five forks, every
  dead end stops at a **red scribble** and one way reaches **a gold chest** (gold sparkles) in a room at the far end. From the hill's top the
  whole map lies under your feet (`ways-rootrun-map.png`). The chest room has a glass skylight (you see the chest from the top) and a plank
  back door in the north face that opens only while you are inside.
- **The rule (Grow's one rule, the seam just runs on):** Grow! on the entrance stone: roots creep into it (0.4 s, as everywhere) and split
  it, then **creep on along the seam, splitting 3.6 stones a second**, so a tunnel (one wide, two tall) opens ahead of you; thick green roots
  lie along its floor. **Each split stone grows back shut 2.6 s after it split** (its roots go brown first), so you follow the roots. Where
  the seam forks the roots stop and the stones you can grow next wear a pulsing green zigzag and moss: look at the one that leads on and
  Grow! (the button says "Grow!" only at a stone you can grow now; one root at a time). A dead end's roots touch its red scribble: they go
  grey and the tunnel shuts 0.6 s later. Caught by a stone growing back, or in a spoiled tunnel: **a soft puff back out to the start**
  ("The stone grew back! Keep up with the roots." / "Scribble! That seam was a dead end.", each once); never harm. The last stone opens into
  the chest room (you are safe there: a stone half behind you never catches you in the room). Leaving needs no Grow: the back door.
- **Skill:** direction (read the drawing at each fork in a narrow tunnel: the forks are 3, 2, 3, 3, 3 ways; straight on is a dead end at
  the first, third and fourth fork, the way toward the chest at the first and the third) and timing (keep up; choose before the
  stone under you grows back: about 1.7 s after you reach a fork for an instant player, measured: a bot waiting 1.7 s still wins at 60 fps,
  1.6 s at 20 fps, 1.8 s never). About 11 s for a skilled player, 13 s for a kid 0.35 s late.
- **Bots** (the real Player in Node, 60 · 20 fps; `WAYS_PLACES=rootrun node tests/waysbots.mjs`, `runRootRun`; every old row unchanged):

  | Place | skilled | naive with the ability | without it |
  | --- | --- | --- | --- |
  | Root Run | the seam that leads on at each fork 8/8 · 8/8 (11.2 s), Bloomora 8/8, a winged Grow guardian 8/8, a wingless one (only Grow) 8/8, a kid 0.35 s late and a bit off 8/8 · 8/8 (13 s) | Grow once and walk on 0 (caught), always straight on (holding E) 0 (scribble), the seam toward the chest 0 (scribble), a random seam 0/8 · 0/8 (1 in 162 a try by chance), 2 s at each fork 0 (caught), standing outside 0 | Snugbun, Tightropa, Scalewing, Rattlepup, Ampup, on foot: 0 (never in) |

  `checkRoots()` (in the bots and usable by any test): no two seam stones touch unless one grew out of the other, every red scribble only
  beside its own dead end, only the entrance in the hill's face, the chest room only beside the last stone; the roof is two blocks thick
  everywhere (a digger digging the hill's grass never opens a seam or the room).
- **Spec `ways`:** `rootrun` (real keys: the hill from the front and the top; the entrance as Scalewing: no word, why, the card; Swap to
  Sproutle "Grow!"; E once and W held: puffed out at the first fork; the seam straight on: the scribble spoils it; following and growing
  the right seam at each fork with key events through the game: the chest room, the chest +3, out through the back door, shut behind
  you), `rootipad` (the why with the action button, Swap, a tap on the entrance's seam, the joystick in to the first fork, a tap on the
  seam that leads on), `bots` runs `runRootRun`; `data` lists the place `rootrun:grow`. Pictures in `plans/chapter3/grow-heal/`:
  `ways-rootrun-start.png` (the hill's face), `-map.png` (from the top), `-without.png` (the card), `-follow.png` (the first fork from inside),
  `-fork.png` (the second), `-chest.png`, `-ipad.png`. Draw calls in Wobbleland (`WOBBLE_ONLY=look`): 397, unchanged (two instanced meshes,
  hidden when far); by the hill itself about 95-125 (measured in the browser). `ways-rootrun-ipad-without.png` is the iPad's card.
- **Choices** (each with what I dropped):
  - *The seams are drawn through the stone* (an x-ray drawing; Wobbleland is a drawing, so it shows what is inside) instead of a hidden maze
    (a guessing game: random would win often) or the right seam glowing (no reading left: only timing).
  - *One root at a time; the roots creep on by themselves and stop at each fork* (you grow each fork's seam: Grow is what you do at every
    decision), instead of steering the roots by facing (that is the Sketchbook's Draw!) or the roots choosing by themselves.
  - *A dead end's scribble spoils the whole tunnel* (soft puff), not only a wasted moment: otherwise a quick guesser recovers.
  - *Stones grow back by time (2.6 s), not when you are away* (like Root Shield's rest; the natural seams still close when you are 16
    away). 2.2 s gave a fork window of about 1.25 s for an instant player; 2.6 s gives about 1.7 s for a child turning on a tablet.
  - *Flat tunnels on one level*: a step up in a two-tall tunnel cannot be jumped, and a wingless Grow guardian has no Climb.
  - *Not the Spark Gate:* nothing chases you down a lane; the roots lead, you follow and choose.
  - *Its own box levelled* (no new FLATS entry): a new flat box would have eased the heights round it and could have moved old places.
  - *Root Run's seams are things.js `seam` with `run: 'rootrun'`*: the same why line as every seam, and GrowHealRun ignores them (two lines).
  - *Not on Easy / Hard yet* (wayshelp.js), like Root Shield and the Sunflower Steps.
- Questions for the owner:
  1. Root Run (Bumpy Hills west, the terraced stone hill with green lines and red scribbles drawn through it): is reading the drawing from
     inside the narrow tunnel clear enough for your son, or should he first climb the steps and look at the map from the top?
  2. The stones grow back 2.6 s after the roots split them: about 1.7 s to choose at a fork. More time on Easy (wayshelp.js), or is it fine?

*Owner 2026-12-02: the Beanstalk, the third of the three new Grow places* (`src/beanstalk.js`; built by wayland.js `waysLand` (`beanLand`, last
of the places), stepped by `Trials` (`trials.bean`, `BeanRun`), drawn by wobblelive.js `Beanstalks`; the owner chose to test all three Grow
ideas: Root Shield, Root Run and this):
- **Grow's one rule, widened: "Grow makes plants grow fast."** Roots split a mossy seam (as before) and a **magic bean** shoots up into a
  beanstalk. abilities.js' line is now "Plants grow fast: roots split stone, beans shoot up."; things.js has a kind `seed` ("A magic bean!
  Only a growing creature can make it grow.", aimed at by its own ray like Lift's stones). A bean is a big green bean with two purple spots
  and a little sprout, in a mound of soil. Grow! on it: roots spread (0.4 s, Grow's own time), then a thick stalk twists up with leaves
  unfolding along it and a big round leaf on top, which carries whoever stands on the bean. At the top it stays a moment, then wilts
  brown: the leaf droops and you slide off (a fall never hurts) and it shrinks back into a bean (the world heals). **The bean's size is its
  stalk:** a giant bean grows slowly, very tall and stays 2.5 s; the smaller, the faster up and the sooner it wilts.
- **Natural spots** (each with a chest at height 29, over the wings' 26; clouds and ice give a climber no grip, and the stalk is only drawn,
  nothing to climb): a giant bean beside a **cloud island** (Bumpy Hills east, x 149, z 30, at the foot of the cave hill's slope) and one
  beside a tall **ice pillar** (Slippy Lake's east shore, x 47, z 88). Grow it while you stand on it, ride up 18-20 blocks, step off.
- **The Beanstalk** (just north of Puddle Meadow, x 71..96, z 123..137: flat ground, in view from the meadow): a big bean on the ground; over
  it **two clouds go round one ring** (radius 4), one at 20, one at 29 (anticlockwise once in 11 s, clockwise once in 8 s), each a little
  cloud with a smaller bean in its middle; east of the ring a **cloud bank at 36 with the chest** (gold sparkles over it while it is shut).
  Grow your bean and its leaf pushes you up into the cloud above, **but only if that cloud is there when the stalk gets to the top**: the
  stalk takes a while (a big bean 2.6 s, the middle one 2 s), so you grow it while the cloud is still coming round. On a cloud you stand
  by its bean and do the same for the next cloud (growing it holds your cloud still: its roots dangle under it); from the last cloud you
  grow its small bean when your cloud has come round close to the bank, ride up and hop up onto the bank (the last leaf stops 1.2 under
  its lip). Missed: the stalk wilts and you slide off to the meadow by the big bean: try again. **The moment is shown:** your bean turns
  gold and a ring of gold diamonds spins round it exactly while growing it now gets you there (`glowOf`, a drawing of the bots' window,
  like the Sunflower Steps); the first miss says once "Missed! Grow it when your bean glows gold." Skill: lead a moving target by your
  own stalk's growing time (different for each bean), and aim at a small bean on a moving cloud. A skilled run takes 11-21 s.
- **Bots** (the real Player in Node, 60 · 20 fps, 8 tries from 8 moments of the clouds' clocks, a minute each; `WAYS_PLACES=bean node
  tests/waysbots.mjs`, `runBean`; every old row unchanged):

  | Place | skilled | naive with the ability | without it |
  | --- | --- | --- | --- |
  | Giant beans (cloud island, ice pillar) | Sproutle, Bloomora, a winged and a wingless Grow guardian | (no skill) | never (Snugbun, Twinklet, Tightropa, Scalewing, Rattlepup, Ampup, Blazehound, on foot) |
  | The Beanstalk | growing so the cloud is there at the top 8/8 · 8/8 (11-21 s), Bloomora 8/8, a wingless Grow guardian 8/8, when it glows 8/8, a kid 0.35 s after the glow starts (and hopping 0.35 s late) 8/8 · 8/8 | when the cloud is right over you 0, mashing 0, growing at once and jumping at the cloud 0, after the glow 0, at a random moment 0/8 · 0/8 (Monte Carlo: 1-2 in 200 tries of a minute); a winged Grow guardian 0 (it sinks over the clouds and misses the bank) | Snugbun, Twinklet, Tightropa, Scalewing, Vroomlet, on foot 0 |

  `bean.glowAgrees`: every grow of the skilled bots glowed, no grow with the cloud right over you did (328/328).
- **Spec `ways`:** `beanstalk` (real keys: the Beanstalk from the meadow; its bean as Scalewing: no word, why, the card; Swap to Sproutle
  "Grow!"; E when the cloud is right over the bean: up, the cloud has gone on, slid off, "Missed!"; E whenever the bean glows, with key events
  through the game's loop: up into both clouds, a hop onto the bank, the chest +3; a giant bean up to its cloud island), `beanipad` (the why
  with the action button, Swap, a tap on the action button as the bean glows: up into the cloud; a tap as the cloud's bean glows: up into the next; the
  emulated iPad runs at a few frames a second, so the cloud above is held still while each tap travels: the timing is the desktop part's
  and the bots'),
  `bots` runs `runBean`, `data` lists `bean1`, `bean2`, `beanstalk`. Pictures in `plans/chapter3/grow-heal/`: `ways-bean-start.png` (from the
  meadow), `-without.png`, `-glow.png`, `-ride.png`, `-cloud.png`, `-top.png`, `-spot.png`, `-ipad-without.png`, `-ipad.png`.
- **Choices** (each with what I dropped):
  - *Clouds go round one ring*, not to and fro along a line: a line passes over a spot twice a turn and a random presser got up 2 times in 8.
    On one ring, wherever a cloud stops the next one comes round over it once a turn.
  - *Clouds are soft (a jump goes through them) and a leaf up in the air is only ridden from its own cloud.* A creature hops almost 6 blocks:
    with clouds to land on, hopping from the leaf to a passing cloud (or growing a passing cloud's bean and hopping onto its rising leaf)
    made the timing pointless.
  - *A wilting stalk drops you* (you slide off), it does not lower you back onto your cloud: with the gentle way a random presser just kept
    trying each stage until it got lucky.
  - *The last leaf stops under the bank*: from above, a hop reached the bank from half the ring (a random grow made it 1 time in 3).
  - *Not the Sunflower Steps:* there you ride your flower and heal the NEXT one when level; here you time your OWN stalk to meet a moving
    cloud (lead it), each bean grows at its own speed and the clouds go round opposite ways.
  - *The stalks are drawn only*: nothing to climb or stand on but the top leaf; clouds and the bank are cloud blocks (nobody grips them).
  - *The glow* (as on the Sunflower Steps) is the readable moment, plus one line on the first miss; dropped: the clouds' shadows (more to
    draw, and a shadow says where it IS, not where it will be).
  - *North of the meadow*, not in Bumpy Hills: the hills have no free 25 x 15 box left; this ground is flat and the chest at 36 is seen from
    the meadow. Its own box, no FLATS entry (nothing round it moves).
  - *A winged Grow guardian* gets past the first cloud by flying but cannot hop up from the last leaf (it sinks over the cloud layer): left so.
  - *A growing leaf cups you into its middle* while you stand still (the glow is worked out from there): a child standing on the bean's
    edge was otherwise 0.9 off the stalk, and the cloud above (radius 1.2) often did not cover him; the first browser run found it.
  - *Not on Easy / Hard yet* (wayshelp.js), like Root Shield, Root Run and the Sunflower Steps.
- Questions for the owner:
  1. The Beanstalk (just north of Puddle Meadow: a big bean, two clouds going round over it, a cloud bank with a chest at the top): is "grow
     it before the cloud gets there, when your bean glows" clear for your son, and is about a second to tap a bean on a moving cloud OK on the iPad?
  2. Of the three new Grow places (Root Shield, Root Run, the Beanstalk), which should stay?

### Owner 2026-12-05 fixes (after the owner's play)

What the owner found: at the Glass Maze Cerebrix (Mind: Fly, Lift, Sense) only ever showed "Echo!" (Lift! needed a look straight at the
small stone); at the Sunflower Steps Quiltbun (Cozy: Charm, Heal) never saw "Heal!" looking at a wilted sunflower (only its drooping head
counted, from 6 blocks); Root Run's x-ray map through the hill felt confusing / forced; "echo" is weird for a Mind creature.

- **One aim rule** (`src/aimrule.js`, owner: "the rule should be a bit more generic, because the actual game will be bigger"). Every live
  piece in Wobbleland offers what the big button would do: `{ word, t, off, anywhere }` (`offer(p)`, `tapOffer(origin, dir)`; a piece
  with only `near` offers an exact hit). A THING offer (an ability acting on the thing in front of you: Lift!, Heal!, Grow!, Rewind!,
  Charm!, Dig!, Burn!, Zap!...) always beats an ANYWHERE offer (Echo! / Sense!); among things the one closest to your look wins (the
  angle off / t; exact hits keep the pieces' old order, so nothing that worked before changed). A thing drawn as a model is aimed at with
  a little slack round it: 0.3 + 0.06 a block (at most 0.75) within 12 blocks, exact only beyond: far away, or looking elsewhere, Echo
  stays; close to the stone and roughly at it, Lift!. Two things side by side never flicker: the nearer to your look wins. Taps rank the
  pieces by the same rule. Used by float stones, sunflowers, beans and grumpy ones (blocks, seams and coils were already big targets).
- **Heal: the whole sunflower counts** (`aimFlower`: the stem with its leaves as a rod, the head as a ball), its head within `SUN.reach`
  10 from the ground. Riding a sunflower the reach stays GROW.reach 6: with 10 the bot that heals at the TOP of its own flower got across
  (6/6), which the glow (the game's timing) is about; with 6 it fails as before.
- **Float stones glow softly** for a creature that can lift (a pulsing lilac halo on every resting stone within reach + 4, `stoneGlow`).
- **Root Run**: the drawing through the stone shows only while the creature you are can Grow; anyone else sees the plain hill with the
  green seam on its entrance stone.
- **Sense by type** (`abilities.js` `SENSE_LOOKS` / `senseLookOf`): a Sound creature sends out an **Echo** ("Echo!", the green-blue ring,
  as before); any other sensing creature (Mind) uses its **Sixth sense** ("Sense!", a pink ring, the hush stones glow pink). One rule
  underneath (the same `ECHO` numbers). The chips name it "Sixth sense" for a Mind creature, "Echo" for a Sound one (`abilityText`).
  Not done: a separate sound and a separate drawn icon for the sixth sense (both still the echo's); the "Needs Sense" card keeps the plain name.
- **Bots:** `node tests/waysbots.mjs` gives exactly the old output (every row, every time). `tests/aimcheck.mjs` (spec `ways` part `data`):
  Cerebrix 10.3 from the maze's stone looking 0.75 to its side = Lift! (the old ray missed), looking away / 4 blocks further back =
  Sense!, Echobat = Echo!; Quiltbun at the second sunflower's stem or a leaf = Heal! (the old head-only ray missed), the grass = nothing.
- **Spec `ways`:** `heal` (Quiltbun on the grass at a stem: Heal!, E heals it), `lift` (Cerebrix by the maze looking 0.75 beside the stone:
  Lift!, the glow, looking away: Sense!, E lifts it), `liftipad` (a tap 0.8 beside a pen's stone lifts it), `sense` (Thinkit says Sense!
  with a pink ring; Echobat Echo! with the green-blue one), `rootrun` (Scalewing: nothing through the stone; Sproutle: the map). Pictures in
  `plans/chapter3/fixes-1205/`: `heal-stem.png`, `lift-maze.png`, `sense-mind.png`, `sense-echo.png`, `rootrun-nongrower.png`, `rootrun-grower.png`.

*Owner 2026-12-05: Grow taken out, the Burrow Run*

What the owner said: Grow did not feel like an ability ("we're absolutely not growing when we play the root run"), but "I liked the game
itself": take Grow out, keep the Sunflower Steps (Heal), and make Root Run a Dig game. A guardian that chose Grow gets Heal.

- **Grow is retired** (`src/abilities.js`): the id `grow` stays (ids are append-only) with `retired: true`; no type has it (Grass = Climb +
  Heal), it has no chip, the box's Filter sheet shows 18 badges, the drawing board cannot pick it. `RETIRED = { grow: 'heal' }`:
  `cleanChoice` turns a saved guardian's `ab: 'grow'` into Heal (studio.js `setAbility` uses it too). `ALL_ABILITY_IDS` keeps all 19.
- **Gone:** Root Shield, the geodes, the grotto (growheal.js is Heal only; `FLATS5` keeps their old boxes so no land moves), Root Run
  (`src/rootrun.js`) and the Beanstalk and beans (`src/beanstalk.js`), things.js `seam` / `seed`, wobblelive.js `RootRunLook` /
  `Beanstalks` and the Root Shield drawing, waysbots `runGrow` / `runRootRun` / `runBean`, spec parts `grow` / `growipad` / `rootrun` /
  `rootipad` / `beanstalk` / `beanipad` and their pictures. Kept: the bud huts, the hollow tree, the Sunflower Steps.
- **The Burrow Run** (`src/burrowrun.js`, in Root Run's place x 61..75, z 44..68, its layout the owner liked; built by wayland.js
  `waysLand` (`burrowLand`, last), stepped by `Trials` (`trials.burrow`), drawn by wobblelive.js `BurrowLook`, `NEED_PLACES` entry
  `burrowrun` with `needs: 'dig'`). Dig's one rule unchanged: look at the soft earth, "Dig!", it crumbles (0.3 s). A way of brown earth
  (one wide, two tall) runs through a stone hill; **the earth falls back in behind you**: a dug block trickles crumbs from its roof for
  0.9 s and then fills, 2.6 s after it opened; caught = a soft puff back to the start. At each fork (3, 2, 3, 3, 3 ways) **a pink worm
  wriggles out of the earth that leads on** and **a grey scribble curls out of each dead end**; digging a scribble caves the tunnel in
  (0.6 s, the Scribble's tangle, a puff back). The worm is on every face you can dig, so the whole rule is "dig where the worm is". The end
  is the chest room under a glass skylight (+3 Capture Cubes) and a plank back door that opens only from inside. A non-digger is told
  once "Soft earth! Only a digger can dig it." and, after the usual tries, the "Needs Dig" card (Swap goes straight to a digger).
- **Bots** (`node tests/waysbots.mjs`, rows `burrowrun.*`, 8 tries each at 60 / 20 fps; the prefix is `burrowrun.` because Charm's
  burrow hut already prints `burrow.*` rows):

  | bot | 60 fps | 20 fps | |
  | --- | --- | --- | --- |
  | skilled (Rattlepup: digs where the worm is) | 8/8, 15.6 s | 8/8, 17.2 s | |
  | Pebblor, Lookapus (other diggers), a digging flier | 8/8 | 8/8 | 15.3-15.6 s |
  | kid (0.35 s late at every dig) | 8/8, 27.1 s | 8/8, 28.2 s | |
  | once (digs once, walks on) / slow | 0/8 | 0/8 | the earth fills in |
  | mashing straight on / toward the chest / random / spinning | 0/8 | 0/8 | a scribble |
  | standing still | 0/8 | 0/8 | |
  | healer, climber, flier, pusher, zapper, on foot (no Dig) | 0/8 | 0/8 | never in |

  Waiting at a fork (`BURROW_WAITS`): 1.2 s still wins, 1.5 s is the edge (5/8 at 20 fps), 1.7 s loses: about 1.6 s to look round.
  Every other waysbots row is the same as before, except: the removed places' rows are gone; at the bud huts, the hollow tree and the
  Sunflower Steps the old `grower` rows (Sproutle, Grass, then a "non-healer") became `grass` (Sproutle now heals: true / 6 of 6) and a new
  `climber` row (Tightropa, Parkour: false) keeps a non-healer; `steps.glowAgrees` counts 276 checks (was 252) because of the new row.
- **Spec `ways`:** `burrow` (real keys: pictures from the front and the top; Scalewing gets the why line and the card; Swap to Rattlepup,
  "Dig!"; E + W held is caught by the falling earth; mashing straight on is caught by a scribble; digging where the worm is through the
  game's loop reaches the chest room, opens the chest and goes out the back door, which shuts behind you), `burrowipad` (taps on the
  action button and the joystick to the first fork). Pictures in `plans/chapter3/burrow/` (`burrow-*.png`). `heal` / `healipad` now try
  the bud hut as Blazehound. The older subsections above still name pictures of the removed places; those files were deleted.
- **Draw calls:** `BurrowLook` adds two (instanced meshes for the clues and the falling earth); spec `wobble` `look` measures 397 in Wobbleland (curl on and off), under 400.

Choices (mine): the worm as the clue (a living thing poking out where the earth goes on; the dead end's scribble is the same "thing poking
out", so a child must really look, not only see "something"). Dropped: Root Run's x-ray map through the hill (the owner found it
confusing), warmer / colder earth (that is the Warm-or-Cold Dig's idea: never the same challenge twice), a different earth colour on the
right way (too faint on the iPad, and it shows the whole way at once). The things kind is `burrow`, not `soft`, so the Earthworks mounds'
rules never touch it. No Easy / Hard yet (wayshelp.js could slow its fill like the other runs).

Questions for the owner:
1. Is 2.6 s before the earth falls back in (about 1.6 s to look round at a fork) right for your son, or should Easy give more?
2. Is the pink worm easy enough to spot on the iPad, or should it glow a little in the dark tunnel?

*Owner 2026-12-05: Heal's two places* (`src/hurtgiant.js` and `src/inkmarsh.js`; built by wayland.js `waysLand` after the Burrow Run
(`giantLand`, `marshLand`), stepped by `Trials` (`trials.giant`, `trials.marsh`), drawn by wobblelive.js `GiantLook` and `MarshLook` (after
`GrowHeal`); the Sunflower Steps and the bud huts stay as they were)

- **Where and how they look.** Both are on Glowcap Caves' hilltop (y 20 grass over the cave; that top was free for a later region), so
  nothing else moves. **The Hurt Giant** (x 181..223, z 89..112): Mossback, a huge mossy tortoise (merged meshes: shell, head and tail on
  pivots) sits on the shore of a little lake, five scribble thorns stuck in it (tail, back leg, front leg, neck, side). Across the lake an Ice
  Fort (ice walls to 28, over the wings' cloud ceiling; a log gate on its shore side) holds the chest. **The Ink Marsh** (x 208..221,
  z 120..222, along the hilltop's east edge): a long lane of ink mud between two walls of frozen ink (ice, nobody grips it, to 28; only two blocks high for the first 20 by the
  mouth), open only at its north end; 14 rows of three ink geysers; a clean island with the chest at the far south end.
- **The Hurt Giant's rules.** One thorn glows at a time, in an order that sends you round the body. "Heal!" only from the glowing thorn's
  own side, within 4.5, aimed with aimrule.js' slack; a heal takes 0.8 s of keeping still (sparkles flow in; moving fizzles it), so running
  past mashing never heals. It thrashes: a red ring on the ground follows where you are GOING (0.3 s), stops still for 0.9 s (it brightens),
  then thumps; a thump = a soft puff back to the start and every thorn back. Each heal makes the next thump come later (it calms down).
  All five healed: Mossback smiles, a gold glow by its head; stand on it and it swims you across (a `carry`, `GiantSeat`), the fort's gate
  opens while it is docked or you are inside; walk out of the gate onto its back and it swims you home. Go far away (30) for 3 s and it is
  hurt again. It is never a battle and never asks for timing against its eyes (that is Charm): you dodge and heal.
- **The Ink Marsh's rules.** Inside, the HUD's `#ink-meter` (three portraits filling with ink from the bottom, a pink dashed line at
  their eyes, the healer's badge) drains in 28 s; the ink is sticky (2 blocks a second for everyone: walking, riding, flying), so a crossing
  takes about 70 s. "Heal!" (anywhere in the marsh, only a healer) washes it clean after 0.8 s; then the healer rests 10 s (its badge
  refills). Once the ink is over the eyes it is too late ("Too inky to heal!"). A geyser bubbles 1.2 s, then splashes 0.5 s: a splash on you
  adds 0.3 at once. Empty = "All inky!": a puff back to the mouth, clean. Leaving cleans you, but the only way out is the mouth.
  **Choice: the marsh's own meter, never the real HP.** Draining the real HP would hurt a child's team for walking somewhere, would have to
  be saved or healed back, and would touch the battle numbers and the Scribble fights; a separate meter shows the same thing (the team's
  portraits getting inky) and nothing outside the marsh changes. Dropped: the real HP bars (above), and a marsh you could leave from the side.
- **Bots** (`tests/waysbots.mjs` `runGiant` / `runMarsh`, the real Player, 6 tries each):

  | bot | 60 fps | 20 fps | |
  | --- | --- | --- | --- |
  | giant: skilled (Snugbun), Food, Pixie, Grass healers, a kid 0.3 s late | 6/6 | 6/6 | about 20.7 s |
  | giant: standing still, never dodging, circling while mashing, 0.7 s late | 0/6 | 0/6 | thumped |
  | giant: walker, flier, swimmer, climber, freezer, parkour, on foot (no Heal) | 0/6 | 0/6 | the gate stays shut |
  | marsh: skilled, Food, Pixie, Grass, a kid 0.35 s late, healing at once each time | 6/6 | 6/6 | 68-71 s |
  | marsh: healing too late, never, walking straight on, dawdling 1 s at each row | 0/6 | 0/6 | all inky |
  | marsh: walker, flier, sprinter, swimmer, climber, on foot (no Heal) | 0/6 | 0/6 | all inky |

  Healing again as soon as the badge is full also wins (the rest 10 s is well under the 28 s life): the skill is the geysers and not
  letting the ink reach the eyes, not a perfect heal moment. Every older waysbots row is the same as before.
- **Spec `ways`:** `giant` (real keys: from the shore; Blazehound's why line and the card, Swap to Snugbun; standing still pressing E is
  thumped back; the model player through the game's loop heals all five, rides across, opens the chest and rides home), `marsh` (in as
  Blazehound: the meter and its line, the why line, the card; Snugbun's Heal!, the badge resting; too inky; all inky; a geyser bubbling and
  splashing; the model player over the last rows to the chest; W held is splashed), `healipad2` (the same first steps with taps, a tap on
  the glowing thorn heals it). Pictures in `plans/chapter3/heal/`.
- **A press at nothing:** E / the action button only reached a piece through a block in reach (`hit`), so a child looking along the
  marsh or at the giant from a few blocks away got no answer (the iPad said "Look at something to use this button!"). A new generic hook
  `pressWhy(p)` (gymlive.js; main.js `interact` asks it only when nothing at all is targeted) lets both say why / heal.
- **Draw calls:** both pieces are hidden from afar (`FAR`). The blocks still cost: water draws twice (two passes), so the lake sits in ONE
  chunk (x 208..223, z 96..111: +2), and the marsh's tall walls pulled one more chunk into the Camp's view, so its walls are only two
  high for its first 20 blocks (going in over them is going into the ink anyway). Spec `wobble` `look`: 399 (was 397).

Questions for the owner:
1. Is the Ink Marsh's minute of wading (sticky ink, 28 s of ink) too long for your son, or should Easy slow the ink down?
2. Should Mossback stay a tortoise, or would he like a different hurt giant (a whale in the lake, a big bear)?

## 10. Where the abilities stand (owner 2026-12-05, after playing every place)

**Read this first** before building more ability places or the real chapter 3 world. Wobbleland's ability places are a **test
area** (like the test chambers in Valve's Portal: a good warm-up that can stay in the game); the real chapter 3 world is built
in other sessions (multiplayer, the world, eggs, crafting, flags) and should use what is learned here.

### The owner's certainty per ability
| Certainty | Abilities |
| --- | --- |
| Certain ("so obvious, so clear") | Swim, Climb, Fly, Glow, Burn, Freeze, Dig, Push, Zap, Sprint, Rewind, Charm |
| About 75 % | Squeeze, Pass through |
| Keep, needed a better use (now has three places) | Heal |
| Positive ("the game is genuinely done well") | Sneak |
| Liked the Mind version | Sense (Sound = green Echo!, Mind = pink Sense! / "Sixth sense") |
| Not tested yet by the owner | Lift |
| Retired | Grow |

### What we learned (keep for every new place)
1. **An ability must ask for skill, not one press.** Grow failed because "nothing unique about growing sth to split open a
   treasure chest": one button, no timing, dexterity, strategy or puzzle. Every place needs timing, aim, movement or reading.
2. **The game must match the ability's meaning.** Root Run was a good game, but "we're absolutely not growing": the same game
   became a Dig game (the Burrow Run). A grey-colouring game was rejected as Heal ("it's just coloring... not HEAL").
3. **Conditional, not everywhere.** A rule that applies in every fight (reviving a fainted creature) was rejected: an ability
   should matter in a situation, not always. The Ink Marsh makes Heal matter by its place (HP drains even outside fights),
   and leaving to rest is no shortcut because the chest is deep inside.
4. **Show, don't map.** Root Run's map of seams through the stone was "confusing"; the Burrow Run's clue is a visible pink worm
   in the right way and a grey scribble at dead ends.
5. **One generic rule for the button** (aimrule.js): a thing in front of you beats an anywhere-action (Echo!, Sense!), the one
   closest to your look wins. Lift "only showed Echo" before it; the real game will have many more things, so never fix it per place.
6. **Finding the right creature:** the box's Filter ▾ sheet (abilities + types), the Needs card's "🔍 Find one", a badge tap on a card.
   No new picker rows ("it's just gonna get more crowded"); the type wall was already too much.
7. **Rejected ideas (don't propose again):** revive in fights, Grey Spread colouring, un-greying wild creatures, Grow as roots /
   beans / seams.

### The places now (all in Wobbleland, open for everyone since 2026-12-05 (the multiplayer session); each with natural spots + chests)
| Ability | Skill place(s) |
| --- | --- |
| Fly / Swim | crags, clouds / the Sluice Gate, currents |
| Climb | the Drip Tower |
| Dig | Warm-or-Cold Dig, **the Burrow Run** (2026-12-05) |
| Push | the Ball Garden, boulder caves |
| Burn / Freeze | the Windy Bramble Tunnel / the Frozen Falls, rapids |
| Squeeze / Pass | the Boulder Run / the Sliding Smudge |
| Zap / Sprint | the Spark Gate / the Tumble Run |
| Heal | the Sunflower Steps, **Mossback the Hurt Giant**, **the Ink Marsh** (2026-12-05) |
| Sneak / Sense | the Lantern Walk / the Echo Path |
| Lift / Rewind | the Glass Maze / the Clock Bridge |
| Charm | the Goat Lane |
| Glow | Glowcap Caves (the dark) |

### Left
- Easy / Normal / Hard (wayshelp.js) not yet on: the Burrow Run, Mossback, the Ink Marsh, the Sunflower Steps, Sneak / Sense / Lift /
  Rewind / Charm places (see section 9's step E notes).
- The owner's open questions: section 9's subsections "Grow taken out, the Burrow Run" and "Heal's two places".
