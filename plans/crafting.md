# Crafting: the Wizard's Workshop (plan, 2026-12-11; nothing built)

Owner 2026-12-11: "let's plan crafting in detail, ideally fitting into the game in a way that we'd enjoy doing so. it doesn't have to be
part of the story, but it should be sth that naturally (not forcefully) gets unlocked upon finishing chapter 2."

Builds on: `STORY.md` chapter 3 ("**His workshop:** he teaches you to make things yourself, like Capture Cubes (he made the first ones,
after all)"), `ROADMAP.md` chapter 3 ("Simple crafting", the owner's **Mixing** idea of 2026-10-28: "a magic or chemistry workshop where
mixing two or three things leads to something cool and fun (a colour change, a bounce, a glow, a tiny creature friend...)", not a
size-changing potion world), the backlog ("simple crafting: logs -> planks, stone -> stone bricks, gold -> Capture Cubes", "bouncy and fast
blocks you place", "a buddy that follows you"), and `plans/chapter3-world.md` section 9 ("the Wizard's workshop at Inkpot Camp: cleared
patches leave paint drops (never star-shaped); paint + blocks make Capture Cubes, Wobbleland's coloured blocks to build with at home, later
potions; `wizardtower.js` `mixPaint` is a start"). Open questions are marked **(Q n)** and listed in section 11.

## 1. The idea in one paragraph

After the Wizard comes out of his tower he has a little **workshop at Inkpot Camp**: a workbench and a cauldron over the campfire. The
first time you pop a scribble patch, **paint drops** splash out; the Wizard asks you to bring them over and shows you how he made the very
first Capture Cube. From then on you collect a few **things** while you play (paint drops in Wobbleland, gold nuggets and gems at home, one
**souvenir** from each Picture World you won), and make two kinds of things with them:

- **At the workbench, things that last:** Capture Cubes, a Gift Cube to wrap a present for a friend, special blocks to build with at home
  (bouncy, mirror, foam and hedge blocks from the Picture Worlds), and **souvenir toys** that bring a Picture World's trick home (a
  bubble wand, a pencil that draws bridges, a kite).
- **At the cauldron, potions that do something fun for a few minutes:** jump higher, float down like a feather, glow in the dark, leave a
  rainbow trail, call creatures of one type, have your lead creature walk beside you. **The colour you mix decides what it does** (the
  tower's paint mixing, which every ally already learned on floor 3), and **stirring is a small skill**: pour at the sparkle for a perfect
  potion that lasts twice as long. It never fails.

No menus to grind, no timers, nothing taken away. Making a thing takes a few seconds; finding the recipes is the fun.

## 2. How it unlocks (naturally, after chapter 2)

The game already has the right moment: chapter 2 ends with "Something scribbly is still out there... I will need your help again", and
the **Paper Door** to Wobbleland opens only for the Wizard's Ally. Wobbleland is where the Wizard now lives (Inkpot Camp), so the workshop
is simply there, and its first ingredient (paint) only exists there.

1. **Before you are the Ally:** nothing. No button, no tab, no hint (the paint drops cannot exist yet: Wobbleland is closed).
2. **First visit to Inkpot Camp:** a workbench and a cauldron stand by the Camp, covered with a cloth (a model, no blocks). Tapping it: the
   Wizard says "My workshop! It's a mess. Bring me some colour and I'll show you." One line, nothing else.
3. **First patch cleared** (or the first scribble bug popped): it splashes **paint drops** of its colour (a little burst that flies into
   you, a 🎨 chip counts up). The guide arrow's next stop is the Wizard (only once).
4. **The lesson (about 30 s):** the cloth comes off. The Wizard: "Watch. Gold for the shell, paint for the magic." He hands you 1 gold
   nugget (so nobody is stuck), you put the gold and the paint on the board, a **Capture Cube** pops out, "+3 Capture Cubes". The workshop
   is open; the Book gets its **🧪 Workshop** tab; gold ore now also drops a nugget.
5. **Then the cauldron, a little later:** the first time you hold paint drops of **two** colours, the Wizard calls you over again ("Two
   colours! Let's mix."), you drop them in, stir, pour: your first potion (whatever colour you made). From here on everything is found by
   trying.
6. **At home:** after your first potion the Wizard says "Got a fireplace at home? Hang a pot over it." Any **Fireplace** you placed in
   the main world (T22) now has a cauldron over it (a model, drawn only for you; the block stays a Fireplace). The workbench travels with
   you: it is a panel you open anywhere, once you know it. **(Q 1)**

Old saves: an Ally who has already cleared patches gets the lesson on their next visit to the Camp (the paint they "would have had" is
not given back: they start with the lesson's paint). Players who are not yet Allies see nothing different.

## 3. The things you collect (the Pouch)

A small pouch of **things** (save field `craft.pouch`, counts per thing; shown in the Workshop tab and as a 🎒 line on the workbench).
Kept small on purpose: a child can name them all. Everything is found in play that already exists; nothing new to grind.

| Thing | Where it comes from | Why there |
| --- | --- | --- |
| 🔴 🟡 🔵 **Paint drops** (red, yellow, blue) | Wobbleland: a cleared patch splashes 5 of its colour the first time; each scribble bug popped 1; the bugs come back round cleared patches once a game day **(Q 2)**; later, the Scribble's leaks into our world | Chapter 3's colour: you are taking colour back from the Scribble. Only the three primaries; every other colour is mixed (the tower's rule) |
| 🪙 **Gold nugget** | Breaking natural gold ore (always 1; the old 35 % cube chance stays) | The backlog's "gold -> Capture Cubes" |
| 💎 **Gems** | The Sunstone / Ruby / Sapphire you already mined (`blockCounts`): using one at the workbench uses that block | They are already limited; no second counter |
| ❄️ **Snowball** | Breaking natural snow (1 in 3) | One cold thing for the cold potions |
| 🌸 **Petals** | Breaking natural flower bushes (1 in 2) | One soft thing for the gentle potions |
| 🎁 **Souvenirs** (one kind per Picture World) | Winning a round of that world's skill game **just for fun** after its star (1), its Boss rematch (3) | The reason to go back to chapter 2's worlds once chapter 2 is over, without changing them |

Souvenirs (one per world, never star-shaped; the owner's rule that only the Wizard's star is a star):

| World | Souvenir |
| --- | --- |
| Giant House | a crumb (the crumbs already there) |
| Pirate Seas | a gold coin |
| Atlantis | a glow scale |
| Race Track | a rubber tyre |
| Ball Stadium | a lace |
| Funfair | candyfloss |
| Surprise Party | a ribbon |
| Sketchbook | pencil shavings |
| Castle | a horseshoe |
| Portal House | a swirl spark |
| Bubble Well | a bar of soap |
| Cube Planets | stardust |
| Mirror Palace | a mirror shard |

**For fun stays "nothing saved" inside the world** (no key, bow, light, gate change): the souvenir goes to the pouch, nothing else.
This is a small change to the owner's "for fun saves nothing new" rule of 2026-10-28, so it is **(Q 3)**.

## 4. The workbench (things that last)

**How it plays:** the board is the Wizard's 3 x 3 drawing grid, the same look and taps as the tower's canvas (tap a thing in the pouch,
tap a square). **The shape is the recipe:** the things laid out roughly look like what you make (a cube is a ring of gold round a drop of
paint; a kite is a diamond of petals). A recipe you know shows as a faint drawing on the board to copy; once made, a **Make again** button
does it in one tap (and "x5"). A shape nobody told you about still works if it is right: the board glows when the shape matches a recipe,
and a new recipe page pops into the Book ("You found: Bounce Block!"). Wrong shapes simply do nothing (the board stays as it is).

**What you can make (first set, ids append-only):**

| Makes | Needs (shape) | Notes |
| --- | --- | --- |
| **3 Capture Cubes** | 1 gold + 1 paint drop of any colour | The lesson. Cubes are plentiful by now, so this is the story's gift more than a need **(Q 4)** |
| **Gift Cube** | 1 gold + 1 red + 1 ribbon (Surprise souvenir) | Wraps a creature, cubes or blocks as a **present** for a friend (wave 17's parcels); the friend unwraps it with the Surprise creatures' gift-box pop |
| **Throw Cube** | 2 gold + 1 blue + 1 swirl spark | Throw it at a wild creature in the world (aim, like the Castle's throws): a hit starts the battle and the creature is too surprised to run (Ninja's blink, Parkour's hop-away). A miss bounces back to you. "Catching live" from `plans/chapter3.md` **(Q 5)** |
| **Bounce Block** x4 | 2 slime-green (yellow + blue) + 1 rubber tyre | The Dream's block (87), jump on it to launch; the backlog's "bouncy blocks" |
| **Trampoline** x2 | 2 candyfloss + 1 red | The Funfair's (hold Jump to bounce higher) |
| **Mirror Pane** x4 | 1 mirror shard + 1 yellow | The Mirror Palace's glass; light bounces off it |
| **Foam** x8 | 1 bar of soap + 1 blue | The Bubble Well's foam |
| **Star Grass** x8 | 1 stardust + 1 yellow + 1 blue | Cube Planets' grass |
| **Hedge** x8 | 1 horseshoe + 2 yellow + 2 blue | The Castle's hedge, for your own maze |
| **Picture wools** x8 | 1 souvenir + 1 paint | Each Picture World's wool colour (they already exist as blocks) |
| **Bubble Wand** (a toy) | 1 soap + 2 blue + 1 gold | Blow a bubble anywhere at home and ride it up, the Bubble Well's rule (one dip in water = one bubble) |
| **Doodle Pencil** (a toy) | 2 pencil shavings + 1 gold | Draw a bridge over a gap at home, the Sketchbook's Draw! (limited ink, the line fades after a minute: never an edit) |
| **Kite** (a toy) | 4 petals + 1 lace | Jump off a high place and glide down slowly (the backlog's Glider), holding the kite |
| **Glow Lantern** (a toy) | 1 glow scale + 1 Sunstone | Carried, it lights round you like a glowing creature (caves, night) |

**Blocks made here are `limited`** (the T20 rule: `game.blockCounts`, shown x n in the Blocks panel, `getMore: 'Make more in the
Workshop!'`) **(Q 6)**. **Toys** are kept in a toy row on the workbench (one each, never used up), and you hold one in the hotbar's last slot like
a block; each toy is an object with `use(p)` and `allowed(place)`.

**No new block ids:** the world stores blocks as one byte and all 256 ids are taken (CLAUDE.md "Ids are used up"). Every block the
workshop makes already exists; the only work is checking each one behaves outside its own world (the Bounce Block launches anywhere,
the Mirror Pane is only a look outside the Gallery, the Trampoline's bounce is in `Player`), and adding it to `PLACEABLE` as limited.
Wobbleland's "wonky coloured blocks" (chapter3-world.md) are a shader look, not blocks, so they cannot be taken home without a new id;
they are left out. A two-byte world would free hundreds of ids but is its own big task, not part of this plan.

## 5. The cauldron (mixing potions)

**The one rule a child already knows:** the cauldron's colour is the mix of the paint drops you put in, **exactly the tower's floor-3
mixing** (`wizardtower.js` `mixPaint`: red + yellow = orange, yellow + blue = green, red + blue = purple, all three = brown). **The
colour decides what the potion does.** An extra thing (a snowball, petals, a souvenir) gives that colour a twist. So "what does green
do?" is found by trying, and the Book's page for green shows it with a ? for the twists you have not found.

**How it plays (about 10 s):**

1. **Drop things in:** tap a paint drop in the pouch (up to three drops) and at most one extra thing; each one flies in with a plop and
   the brew changes colour at once (you SEE the mix, like on the canvas).
2. **Stir:** drag in circles (the stick in circles, or the mouse / finger round the pot). The brew starts to swirl and bubble; the bubbles
   climb from dull to bright.
3. **Pour!** (the big button): any time after the first full swirl you get the potion. **Pour when the bubbles sparkle gold** (a short
   moment that comes round as you keep stirring, a little shorter for the potions with an extra thing) and it is a **perfect potion**: it
   glows, and it lasts twice as long. Pouring at any other moment still gives the potion. Stirring wildly makes the sparkle come round too
   fast to catch; a steady stir is the trick. **Easy to understand** (stir, pour), **hard to master** (the perfect pour).

Rules from the house style: a miss is never a fail (the potion still comes), the timing is one closed form of the stir's own clock
(1/120 s sub-steps, the same at 60 and 20 fps), Easy / Normal / Hard widen or narrow the sparkle through `kindHelp` / `Difficulty`, and
bots prove it: **pouring at random or mashing Pour is perfect under 10 % of the time; a steady stirrer who pours at the sparkle always**.

**The potions (first set; every mix makes something):**

| Colour | Potion | What it does (3 minutes, 6 if perfect) | With an extra thing |
| --- | --- | --- | --- |
| 🔴 red | **Zoom Juice** | You walk and run x1.3 | + tyre: x1.5 on paths and sand only (Racer!) |
| 🟡 yellow | **Glow Tonic** | Light round you like a glowing creature (caves, night) | + glow scale: twice as far |
| 🔵 blue | **Bubble Burp** | Every jump blows a little bubble (just for fun; friends see them) | + soap: a bubble you can stand on for 2 s once a jump |
| 🟠 orange | **Bouncy Brew** | Jumps go 1.6x as high (the Dream's feel) | + candyfloss: a bounce on landing, like a trampoline |
| 🟢 green | **Buddy Brew** | Your lead creature walks (swims, flies) beside you, sits when you stop, tap to pet (the backlog's buddy) | + petals: it brings you a flower now and then |
| 🟣 purple | **Feather Fizz** | You float down slowly from any height | + stardust: in water you float up like a cork |
| 🟤 brown (all three) | **Call Soup** | Wild creatures of one type come more often (the type of the extra thing's world; plain = the commonest type round you); the Book's "where to find" made easy | + any souvenir: that world's type, in the main world too, for the Book |
| a twist that does not fit | **Hiccup Fizz** | You hiccup and hop now and then for a minute (silly, harmless, never in a skill place) | |

**Where potions work:** the main world, the Dream and Wobbleland's open land. **Never** in a Picture World, a gym's box, the Practice
Book or a Wobbleland ability place (a box in `world.needPlaces`), a battle or a scribble fight: there the potion pauses (its time stands
still) and a small 🧪 chip says "Paused here". This keeps the owner's rule: **the obvious shortcut never beats a skill challenge** (a
Bouncy Brew must never climb a Picture World or the Drip Tower). Only one potion at a time; a new one replaces the old. The time left is
saved, so a reload keeps it.

**Not in the first set on purpose:** battle potions (a heal or a boost in a battle would be the monster-game "items" the owner wants us
to avoid copying, and would need a duel `VERSION` bump), a colour change of your creature (the owner said "no more custom design
features"), size changes (dropped by the owner). **(Q 7)**

## 6. The Workshop tab in the Book

A fourth tab, **🧪 Workshop**, after ⭐ Stars (only once the lesson is done):

- the pouch (what you have, and one line on where each thing comes from: "Pop scribble bugs", "Break gold ore", "Win the Bubble Well's
  games for fun");
- the workbench recipes as drawings (found ones in colour with their shape; unfound ones as grey silhouettes of what they make, with
  the Wizard's one-line hint, e.g. "Something bouncy... a tyre might help");
- the cauldron's seven colours as round swatches: found potions with their name and what they do, unfound ones as "?".

Counts like the Book's other tabs ("Recipes 6 / 14", "Potions 3 / 8"), so a child can see there is more to find.

## 7. Playing together

- **Presents:** the Gift Cube wraps a creature, cubes, blocks or a potion for a friend (one `addParcel` per kind; wave 17's save rules
  already make sure nothing is lost or doubled).
- **Seen by friends:** your potion's look (bubbles, glow, a buddy walking beside you, a rainbow of bubbles) goes in play together's
  `state` as one small number; nothing else.
- **Later, a cauldron for two:** both stir one pot (each their own circles); a pour at the sparkle by both makes **two** perfect potions,
  one each. Not in the first build.
- The workshop, pouch and potions are each player's own; a visiting friend uses their own pouch at your fireplace.

## 8. What it does not change

- No new block ids, no `WORLD_VERSION` bump (no world block changes; the cauldron and workbench are models; toys draw with meshes or
  `setLive`), no duel `VERSION` bump (no battle items).
- Chapter 2's worlds stay locked and unchanged; only "for fun" rounds and rematches also hand out a souvenir **(Q 3)**.
- Nothing appears before the Wizard's Ally; Normal is bit for bit the old game for everyone else.
- Capture Cubes from gold ore, chests and battles work as before.

## 9. How to build it (for the builder)

Object-oriented, one registry per idea (the house style: a new thing = one entry, nothing else knows it):

| File | What |
| --- | --- |
| `src/craftcore.js` | Pure, Node-runnable: `THINGS` (append-only ids: `paint_r`, `paint_y`, `paint_b`, `gold`, `snow`, `petal`, souvenirs `sv_<world>`; gems point at `blockCounts`), `addThing`, `Pouch` (`add` / `take` / `has` / `clean`), `RECIPES` / `addRecipe({ id, station: 'bench', shape, makes })` (append-only ids), `matchShape(board)` (a shape match allows moving it on the board), `loadCraft` / `cleanCraft` (save field **`craft`** = `{ pouch, known: [recipe ids], potions: [colours found], brew: { id, left, perfect }, lesson }`) |
| `src/brews.js` | Pure: `Brew` (base class: `start(game)`, `stop(game)`, `tick(dt)`, `allowed(place)`, `look`), `BREWS` by colour + twists (`addBrew`), `brewColour(drops)` = `mixPaint`, `Stir` (the stir's clock, the swirl, `sparkleAt(t)`, `pour(t)` -> `{ perfect }`, 1/120 s sub-steps, `kindHelp` / `Difficulty` levers) |
| `src/toys.js` | `Toy` (base: `use(p)`, `allowed(place)`), `TOYS` (`addToy`): the Bubble Wand reuses `bubbles.js` `BubbleField`, the Doodle Pencil `tracing.js` `drawStep` with `setLive`, the Kite `Player`'s fall cap, the Lantern `caveLight.uLantern` |
| `src/workshop.js` | `createWorkshop(game, { save })` -> `game.workshop`: the `#workshop` panel (the 3 x 3 board, the pouch, Make again; the cauldron view: drops, stir, Pour!), the lesson, the drops' pop and chip, Book tab hook |
| wobblelive.js `Workshop` piece | The Camp's bench and cauldron models, the cloth, the Wizard's lines; `offer(p)` = "Workshop!" by the bench |
| homeui.js / gymLive hook | A cauldron model over each of your Fireplaces in the main world; `near` / `use` opens the cauldron view |
| Hooks | `breakBlock` (gold, snow, petals; the same spot as the Restaurant's `broke`), `scribble.js` `onWin` and wobblelive.js bug pop (paint), `ForFun` / Boss rematch win (souvenirs), `Player` (`jumpK`, `fallK`, `speedK` already exists), `creatures.env` (Call Soup), `book.js` `BOOK_TABS`, swapcore.js `addParcel` |

**Where potions pause:** one function `brewAllowed(game)` = not in a battle / scribble fight, `world.realm?.parent` empty (not a Picture
World), not inside a gym box, not in `world.needPlaces` or the Practice Book (`inBook`). Each `Brew` can narrow it (`allowed`).

**Tests:** spec `workshop` with parts `rules` (Node: shapes, pouch, save cleaning, the stir clock at 60 / 20 fps, `tests/stirbots.mjs`:
random / mash / fast stir under 10 % perfect, steady always), `unlock` (a non-Ally sees nothing; an Ally: the cloth, the first patch's
drops, the lesson with real keys, the tab), `bench` (every recipe from its shape, Make again, limited blocks placed, a reload), `brews`
(every potion's effect, paused in a Picture World / the Drip Tower / a gym, a Bouncy Brew never climbs the Drip Tower or a Fizz Ledge,
the time saved), `home` (the fireplace cauldron), `toys`, `ipad` (taps on the board, finger circles stir, the round button pours), `pair`
(a Gift Cube present, a friend sees your bubbles), `old` (an Ally save with patches cleared gets the lesson; a pre-Ally save unchanged).

## 10. Build order (each one session; each ends with the spec green, real keys and an iPad run)

1. **Things and the pouch:** `craftcore.js`, the save field, paint drops from patches and bugs, gold / snow / petals, the 🎨 chip, the
   Book tab (pouch only). Small.
2. **The workbench and the lesson:** the Camp's covered bench, the Wizard's lesson, the 3 x 3 board, Capture Cubes, Bounce Block,
   Trampoline, Gift Cube (with its parcel).
3. **The cauldron:** stir and pour with bots, the seven colours' potions without twists, pausing in skill places, the home fireplace.
4. **Souvenirs:** one per world from for-fun rounds and rematches (one line in each world's win hook), the twists, the souvenir blocks.
5. **Toys,** one at a time, Bubble Wand first (it reuses the most), then the Kite, the Lantern, the Doodle Pencil.
6. **Throw Cube** (needs its own aim and the battle's "surprised" start; reuse the Shadow Dojo's surprise attack).
7. **For two:** the cauldron for two.

Eggs (a separate thread is planning them) may add a recipe or two here later (say, a cosy nest block); the registries make that one
entry each.

## 11. Questions for the owner

1. **Where is the workbench?** Proposed: the Wizard's bench at Inkpot Camp, then a panel you open anywhere; the cauldron only at the Camp
   and over your own Fireplaces at home. Or should the workbench also be a place (only the Camp and home)?
2. **Paint drops after every patch is cleared:** should the scribble bugs come back round cleared patches once a game day (proposed), or
   should paint come from somewhere new (the Scribble's leaks into our world, when those are built)?
3. **Souvenirs from chapter 2's worlds:** OK that a for-fun round gives one souvenir (and a Boss rematch three)? It changes "for fun saves
   nothing new" a little (nothing inside the world changes).
4. **Capture Cubes:** does your son ever run short? If not, the cube recipe stays only the Wizard's lesson and the special cubes (Gift,
   Throw) carry the workbench.
5. **The Throw Cube** (hit a wild creature in the world to start a battle it cannot run from): wanted? It is the first real aim skill in
   catching.
6. **Which home blocks matter most** to your son to build with: bouncy ones, the Picture World blocks (mirror, foam, hedge, star grass,
   the worlds' wools), or something else (they must be blocks that exist already)?
7. **Battle potions** (a heal or a boost inside a battle): left out on purpose. Keep them out?
8. **Potion length:** 3 minutes (6 if perfect). Longer, shorter?
9. **The first set:** 14 workbench recipes and 8 potions. Too many to start with, or about right?
