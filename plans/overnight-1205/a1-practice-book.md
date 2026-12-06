# A1: the Practice Book (overnight 2026-12-05)

Branch `overnight/a1-practice-book` (not pushed). Built while the owner slept, so I decided things myself; every choice is listed
with its reason below. Nothing at x >= 224 (A2's Bumpy Hills), `hurtgiant.js` / `inkmarsh.js` untouched, CLAUDE.md and
`plans/chapter3-main.md` untouched (the CLAUDE.md lines are drafted at the end).

## What was built

- **One fenced, coloured book** on Wobbleland's south strip, x 36..187, z 224..303 (152 x 80; the brief said "about 110 x 110 is
  fine", the strip is 80 deep so it is wider instead). The fence is the Practice Pages' fence (rainbow posts) on the border cells.
  Two gates under rainbow arches: **`camp`** (north, 5 wide, at x 103: the way to Inkpot Camp) and **`east`** (3 wide, at z 280).
  `src/practicebook.js` (new, pure, no imports) holds `BOOK`, `PLACE_AT`, `BOOK_GATES`, `PRACTICED`, `inBook`, `shiftOf`,
  `moveBy`, `placed` and `signSpots`.
- **One origin per place:** every place file keeps its data as before round its old anchor and wraps it in
  `placed(id, HOME, data, spec)`, which moves the whole place by `PLACE_AT[id] - HOME`. Layout, rules, timings and the bots' moves
  are untouched; only where the place stands changed. The Cloud Stairs' group (stairs, platform, tumble bridge, sky bridge, clock
  span) moves as one (`PLACE_AT.sky`).
- **One skill place and one natural spot per ability** (18 abilities, 34 places, 32 on the ground plus the sky group):

  | Ability | Skill place | Natural spot |
  | --- | --- | --- |
  | Fly | (none had one) | cloud1 |
  | Swim | the Sluice Gate | (the sluice is both) |
  | Climb | the Drip Tower | crag1 |
  | Dig | Warm-or-Cold Dig, the Burrow Run | mound1 |
  | Push | the Ball Garden | cave1 |
  | Burn | the Windy Bramble Tunnel | thicket1 |
  | Freeze | the Frozen Falls | rapids1 |
  | Squeeze | the Boulder Run | cracked1 |
  | Pass | the Sliding Smudge | pencil1 |
  | Zap | the Spark Gate | the sky bridge |
  | Sprint | the Tumble Run (and the Spark Gate's lane) | tumble1 |
  | Heal | the Sunflower Steps | bud1 |
  | Sneak | the Lantern Walk | hut1 |
  | Sense | the Echo Path | echo1 |
  | Lift | the Glass Maze | pen1 |
  | Rewind | the Clock Bridge | the clock plank (clockspan) |
  | Charm | the Goat Lane | the burrow (mole) |
  | Glow | (the caves; not a book place) | |

  Mossback and the Ink Marsh (Heal's deeper places) stay on Glowcap Caves' hilltop: A3 owns them and they are main-game places,
  not practice.
- **A sign with the ability's badge at each station** (`signSpots` in practicebook.js finds a dry spot 1-4 outside each place's
  box, not in another place, not by a gate, at least 2.5 from another sign, the nearest to the place's middle; wobblelive.js
  `BookSigns` draws all 34 in 2 draw calls: an atlas of `abilitySvg` badges with the ability's name on merged boards, posts and
  backs instanced; hidden once you are far from the book).
- **First-timer arrival:** a save without `pw:wobble:practiced` arrives through the Paper Door at the book's north-west corner
  (`BOOK.entry`, looking south down the first row; realms.js `REALMS.wobble.arrival`). Walking out through a gate saves
  `PRACTICED` at once with the toast "Off you go! ..."; from then on the Paper Door brings you to Inkpot Camp as before. The 📓
  chip and the toasts in / out say "Practice Book".
- **Doodle Downs:** the old Practice Pages (the first page's north band and middle) are plain wobbly main-game land now
  (wobbleland.js region `downs`, no fence, no places, the region's own colour); their old builds are gone.
- **Realm version 3:** `REALMS.wobble.version` 3 with `convert` (2 = same size, 1 = 224 x 224). Old edits where the old places stood (Doodle Downs
  and the old Cloud Stairs' sky box, `inOldPlaces`) are dropped (`keepEdit`); every other edit is kept. A saved spot there is not
  restored (`keepPos`): you arrive as on a new visit (the book's entrance for a first-timer, else the Camp).
- **The guide inside the book:** `aroundLab` now leads round the book's fence to its gates and, inside, along `labFlow`, which is
  now a cheapest-path search: a step up or down or a wet cell costs 8 (`LAB_STEP`), so the arrow keeps to the flat grass between
  the places instead of leading through the Frozen Falls' pool (a real-keys walk got stuck there).
- **"Where to go"** has the Practice Book row (destinations.js) pointing at the camp gate.

## Choices and why

1. **The south strip, x 36..187.** It is the only free land on the page that is west of A2's x 224 line and big enough; x 0..35
   stays plain land so the Slippy Lake's south shore is not fenced in.
2. **Wider than deep (152 x 80).** The strip is 80 deep. Five rows of places with 3-6 blocks of grass between neighbours.
3. **One natural spot per ability, not two or three.** The brief asks for one; the extra spots (crags 2-3, clouds 2-3, mounds
   2-4, caves 2-3, thickets 2-3, pen2, bud2, hut2, the hollow tree, the ice shelf, the clock huts, the leaf hut and the goat shed)
   were dropped (`null` / fewer entries; their code stays for a later place).
   The natural spots that were never in the Practice Pages stay where they were, out in the main land: mounds 5-6 and the
   second pencil house in Puddle Meadow, the snow huts and cloud4 by Slippy Lake (abilities work anywhere).
4. **Zap's and Sprint's natural spots are the sky bridge and the tumble bridge**, not the tin shed, the fan cliff and the slam
   huts. The Cloud Stairs' group had to come along anyway (Rewind's clock plank hangs off it), and the fan cliff alone needed
   more room than a whole row. Shed, fan and slam huts are kept as code (`null`), not built.
5. **Rewind's natural spot is the clock plank** on the Cloud Stairs, not the clock huts (same reason: it is already there).
6. **Charm's natural spot is the burrow** (the mole): the smallest of the three.
7. **Mossback and the Ink Marsh stay where they are** (A3's files; they are the main game's Heal places).
8. **Arrival rule.** "First-timer" = no `PRACTICED` key. A player who once walked out never arrives in the book again, even if
   they go back in; the Camp is the home of the main game. An Ally made before this change has no key, so the owner and his son
   will arrive in the book once: walking out of the north gate sets it. I think that is right (they have never seen the book).
9. **Leaving = through a gate.** The fence has no other way out but flying over it, which counts too (leaving the book's region).
10. **The camp gate is 5 wide** (the big one); the east gate 3 wide.
11. **Edits:** dropping edits where the old places stood loses only builds in the old test area (and its opened chests, which
    moved with their places); the rest of the page keeps them. Edits on the south strip (blank paper in version 2, where nobody had
    a reason to build) are kept; see the questions.
12. **burrowrun.js levelling clears only up to y 28** (`CLEAR_TOP`, it was 40): at its new place clearing to 40 erased the echo1
    islet's cells (the echo1 skilled bot failed 3 of 4). 28 is above the Burrow Run's hill and below the hush stones (31).
13. **The guide's flow is cheapest, not shortest** (see above).
14. **Test helper default:** `intoWobble(page, { practiced = true })` pushes `PRACTICED` first, so every old test still starts at
    the Camp; the new `practice` part uses `practiced: false`.

## Map

```
x 34 .. 188 (2 blocks a character), z 222 (top, north) .. 304
                                                                              
 #################################..######################################### 
 #ZZZZZZZ.BBBBBBB0000000.JJJJJJJ......GGGGG.KKKKK.LLLLL..QQQQ.WWWWbSSSSS....# 
 #ZZZZZZZ+BBBBBBB0000000.JJJJJJJ......GGGGG.KKKKK+LLLLL..QQQQ.WWWWbSSSSS....# 
 #ZZZZZZZ.BBBBBBB+000000.JJJJJJJ......+GGGG+KKKKK.LLLLL.+QQQQ.+WWWbSSSSS....# 
 #ZZZZZZZ+BBBBBBB0000000+JJJJJJJ......GGGGG.KKKKK.LLLLL..QQQQ.WWWWb+SSSS....# 
 #ZZZZZZZ.BBBBBBB0000000.JJJJJJJ......GGGGG.KKKKK.LLLLL..QQQQ.WWWWbSSSSS....# 
 #Z@ZZZZZ.BBBBBBB0000000.JJJJJJJ..............................WWWWbSSSSS....# 
 #ZZZZZZZ.BBBBBBB0000000.JJJJJJJ...............................+bbbSSSSS.HHH# 
 #...+...............DDDDDDD....................................bbbb.....HHH# 
 #UUUUUUU............DDDDDDD....................................bbbb.....HHH# 
 #UUUUUUU............+DDDDDD.........XXXXXXX+XXXXXXXX...........bbbb.....HHH# 
 #UUUUUUU.VVVVVVVVVVVDDDDDDD.........XXXXXXXXXXXXXXXX...........bbbb.....HHH# 
 #UUUUUUUeVVVVVVVVVVVDDDDDDD.........XXXXXXXXXXXXXXXX...........bbbb..+.+HHH# 
 #UUUUUUUeVVVVVVVVVVVDDDDDDD.........XXXXXXXXXXXXXXXX...........bbbbfffffHHH# 
 #eeeeeeeeVVVVV+VVVVVDDDDDDD....................................aaaafffffHHH# 
 #eeeeeeeeeeeeeeeeeeeee.........................................aaaafffffHHH# 
 #eeeeeeeeeeeeeeeeeeeee.........................................aaaa.....HHH# 
 #eeeeeeeeeeeeeeeeeeMMMM..YYYYYYYY.gggggg+gggggggg.....EEEEEEE.+FFFFFF...HHH# 
 #eNNNNNNNNNeeTTTTTeMMMM..YYYYYYYY.ggggggggggggggg.....EEEEEEE.FFFFFFF......# 
 #eNNNNNNNNN+eTTTTTeMMMM..YYYYYYYY.ggggggggggggggg.....EEEEEEE.FFFFFFF.CCCC.# 
 #.NNNNNNNNN..TTTTT.MMMM..YYYYYYYY...........+.........EEEEEEE.FFFFFFF+CCCC.# 
 #.NNNNNNNNN..TTTTT.MMMM..YYYYYYYY....AAAAAAAAAAAAAAAA+EEEEEEE+FFFFFFF.CCCC.# 
 #.NNNNNNNNN..TTTTT.MMMM..YYYYYYYY....AAAAAAAAAAAAAAAA.EEEEEEE.FFFFFFF.CCCC.# 
 #.NNNNNNNNN..TTTTT.MMMM..YYYYYYYY....AAAAAAAAAAAAAAAA.EEEEEEE.FFFFFFF......# 
 #.NNNNNNNNN..TTTTT.MMMM.+YYYYYYYY....AAAAAAAAAAAAAAAA.EEEEEEE.FFFFFFF......# 
 #.NNNNNNNNN..TTTTT.MMMM..YYYYYYYY....AAAAAAAAAAAAAAAA.EEEEEEE.FFFFFFF......# 
 #+NNNNNNNNN.+TTTTT.+MMM..YYYYYYYY....AAAAAAAAAAAAAAAA.........FFFFFFF......# 
 #.NNNNNNNNN..TTTTT.MMMM..YYYYYYYY....AAAAAAAAAAAAAAAA.............+........# 
 #.NNNNNNNNN..TTTTT.MMMM..YYYYYYYY....AAAAAAAAAAAAAAAA......IIIIIIIIIIIIIIII. 
 #.NNNNNNNNN..TTTTT.MMMM.dYYYYYYYY....AAAAAAAAAAAAAAAA......IIIIIIIIIIIIIIII# 
 #.NNNNNNNNN..TTTTT.MMMM.dYYYYYYYY....AAAAAAAAAAAAAAAA......IIIIIIIIIIIIIIII# 
 #.NNNNNNNNN..TTTTT.MMMM.dYYYYYYYY....AAAAAAAAAAAAAAAA......IIIIIIIIIIIIIIII# 
 #.NNNNNNNNN..TTTTT.MMMM+dddddddd.....AAAAAAAAAAAAAAAA......IIIIIIIIIIIIIIII# 
 #.NNNNNNNNN..TTTTT.MMMM.dddddddd.....AAAAAAAAAAAAAAAA.......RRRR+RRRRRR....# 
 #.NNNNNNNNN..TTTTT.MMMM.dddddddd............+.........OOOO..RRRRRRRRRRR....# 
 #.NNNNNNNNN........MMMM.dddddd+d..PPPPPPPPPPPPPPPPPPPPOOOO..RRRRRRRRRRR....# 
 #..........ccccccccMMMMcccccccccccPPPPPPPPPPPPPPPPPPPPOOOO..RRRRRRRRRRR....# 
 #..........cccccccccccccccccccccccPPPPPPPPPPPPPPPPPPPP+OOO..RRRRRRRRRRR....# 
 #..........ccccccccccccccccccccccccccccccccccccccc....OOOO..RRRRRRRRRRR....# 
 ############################################################################ 
                                                                              
```

Ground places: A sluice (swim), B driptower (climb), C mound1 (dig), D cave1 (push), E digpatch (dig), F garden (push), G thicket1 (burn), H rapids1 (freeze), I tunnel (burn), J falls (freeze), K cracked1 (squeeze), L pencil1 (pass), M run (squeeze), N smudge (pass), O sparkcoil (zap), P sparklane (sprint), Q bud1 (heal), R sunsteps (heal), S hut1 (sneak), T lanternwalk (sneak), U pen1 (lift), V glassmaze (lift), W burrow (charm), X goatlane (charm), Y burrowrun (dig), Z crag1 (climb), 0 cloud1 (fly)

Sky places (drawn where no ground place is under them): a skybridge (zap), b tumble1 (sprint), c tumblerun (sprint), d echo1 (sense), e echopath (sense), f clockspan (rewind), g clockbridge (rewind)

`#` fence, `.` grass, `+` a station sign; north is up (Inkpot Camp is north of the gap in the top fence = the camp gate; the east gate is the gap on the right).

## Bots (`tests/waysbots.mjs`, every book place, 60 / 20 fps, Normal / Easy / Hard)

All naive rows fail, all skilled rows win, on every level and frame rate (EXIT 0 three times).

| place | skilled row | N 60 | N 20 | E 60 | E 20 | H 60 | H 20 | naive row | N 60 | N 20 | E 60 | E 20 | H 60 | H 20 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| sluice | skilled | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | naive | 0/6 | 0/6 | 0/6 | 0/6 | 0/6 | 0/6 |
| crag1 | climber | yes | yes | yes | yes | yes | yes | walker | no | no | no | no | no | no |
| cloud1 | flier | yes | yes | yes | yes | yes | yes | walker | no | no | no | no | no | no |
| mound1 | digger | yes | yes | yes | yes | yes | yes | walker | no | no | no | no | no | no |
| patch | skilled | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 | naive | 0/8 | 0/8 | 0/8 | 0/8 | 0/8 | 0/8 |
| cave1 | pusher | yes | yes | yes | yes | yes | yes | walker | no | no | no | no | no | no |
| garden | skilled | yes | yes | yes | yes | yes | yes | naive | no | no | no | no | no | no |
| thicket1 | burner | yes | yes | yes | yes | yes | yes | onFoot | no | no | no | no | no | no |
| tunnel | skilled | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 | naive | 0/8 | 0/8 | 0/8 | 0/8 | 0/8 | 0/8 |
| rapids1 | freezer | yes | yes | yes | yes | yes | yes | onFoot | no | no | no | no | no | no |
| falls | skilled | 4/4 | 4/4 | 4/4 | 4/4 | 4/4 | 4/4 | bubble | 0/4 | 0/4 | 0/4 | 0/4 | 0/4 | 0/4 |
| cracked1 | squeezer | yes | yes | yes | yes | yes | yes | onFoot | no | no | no | no | no | no |
| run | skilled | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | naive | 0/6 | 0/6 | 0/6 | 0/6 | 0/6 | 0/6 |
| pencil1 | passer | yes | yes | yes | yes | yes | yes | onFoot | no | no | no | no | no | no |
| smudge | skilled | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | naive | 0/6 | 0/6 | 0/6 | 0/6 | 0/6 | 0/6 |
| skybridge | zapper | yes | yes | yes | yes | yes | yes | onFoot | no | no | no | no | no | no |
| gate | skilled | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | slow | 0/6 | 0/6 | 0/6 | 0/6 | 0/6 | 0/6 |
| tumble1 | sprinter | yes | yes | yes | yes | yes | yes | runner | no | no | no | no | no | no |
| tumblerun | skilled | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | noJump | 0/6 | 0/6 | 0/6 | 0/6 | 0/6 | 0/6 |
| bud1 | healer | yes | yes | yes | yes | yes | yes | onFoot | no | no | no | no | no | no |
| steps | skilled | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | eager | 0/6 | 0/6 | 0/6 | 0/6 | 0/6 | 0/6 |
| hut1 | camo | yes | yes | yes | yes | yes | yes | camoRun | no | no | no | no | no | no |
| walk | skilled | 3/3 | 3/3 | 3/3 | 3/3 | 3/3 | 3/3 | onFoot | 0/3 | 0/3 | 0/3 | 0/3 | 0/3 | 0/3 |
| echo1 | skilled | 4/4 | 4/4 | 4/4 | 4/4 | 4/4 | 4/4 | naive | 0/4 | 0/4 | 0/4 | 0/4 | 0/4 | 0/4 |
| echopath | skilled | 4/4 | 4/4 | 4/4 | 4/4 | 4/4 | 4/4 | naive | 0/4 | 0/4 | 0/4 | 0/4 | 0/4 | 0/4 |
| pen1 | lifter | yes | yes | yes | yes | yes | yes | straight | no | no | no | no | no | no |
| maze | skilled | 4/4 | 4/4 | 4/4 | 4/4 | 4/4 | 4/4 | straight | 0/4 | 0/4 | 0/4 | 0/4 | 0/4 | 0/4 |
| clockspan | timer | yes | yes | yes | yes | yes | yes | onFoot | no | no | no | no | no | no |
| bridge | skilled | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | onFoot | 0/6 | 0/6 | 0/6 | 0/6 | 0/6 | 0/6 |
| burrow | cozy | yes | yes | yes | yes | yes | yes | mash | no | no | no | no | no | no |
| lane | skilled | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | mash | 0/6 | 0/6 | 0/6 | 0/6 | 0/6 | 0/6 |
| burrowrun | skilled | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 | once | 0/8 | 0/8 | 0/8 | 0/8 | 0/8 | 0/8 |

Also `node tests/wobblecheck.mjs`: passes (the first page's hash 3387562564 unchanged, all 34 book places walkable from the
entrance, the lab kids get out of the book through a gate).

## Perf (`node tests/perf.mjs 1 --realm=wobble`, software WebGL)

One run each on this machine (4 cores shared by 4 agents at night, software WebGL: the numbers wobble by 10-20 % between runs;
the main world, which nothing here touched, went 21.4 -> 18.5 fps on desktop between the two runs). `fpsPractice` (new in
perf.mjs) stands at the practice places: before = the old Practice Pages' middle, after = the Practice Book's entrance.

| | desktop before | desktop after | iPad before | iPad after |
| --- | --- | --- | --- | --- |
| Wobbleland fps (the Camp) | 14.2 | 11.1 | 6.8 | 6.1 |
| fps at the practice places | 9.8 | 13.1 | 5.6 | 6.0 |
| enter (ms) | 908 | 1100 | 1092 | 1102 |
| chunks | 418 | 418 | 418 | 418 |
| vertices | 831 776 | 819 552 | 831 836 | 819 612 |
| draw calls N / E / S / W at the Camp | 404 / 271 / 94 / 163 | 292 / 284 / 144 / 296 | 381 / 259 / 94 / 159 | 269 / 273 / 142 / 307 |

Fewer vertices (the dropped extra natural spots), the practice places themselves faster (packed in one place, not spread over
the page's middle). At the Camp the south / west views now see the book's 34 places and signs (more draw calls there, fewer
north). The Camp's fps drop is within this machine's noise but may be partly real: the book is in view from the Camp. Worth a
real-iPad look.

## Tests

All with `PC_CHROMIUM=/opt/pw-browsers/chromium`, one part at a time (4 cores shared by 4 agents). Last run of each:

| Run | Result |
| --- | --- |
| `node tests/waysbots.mjs` (plain, `PC_DIFFICULTY=easy`, `PC_DIFFICULTY=hard`) | EXIT 0 all three (table above) |
| `node tests/wobblecheck.mjs` | pass (first page's hash unchanged, the 34 places reachable, kids get out) |
| `wobble` page / practice / practiceipad / door | 5 / 7 / 6 / 7 pass, 0 fail |
| `ways` data, real, places | pass (real 16, places 11) |
| `ways` zap / sprint / zapipad | 5 / 4 / 6 pass |
| `ways` lift / rewind / liftipad | 7 / 4 / 6 pass |
| `ways` charm / charmipad | 8 / 6 pass |
| `ways` dig / push / earthipad | 9 / 5 / 7 pass |
| `ways` burn / freeze / fireipad | 8 / 4 / 4 pass |
| `ways` squeeze / pass / slipipad | 5 / 5 / 5 pass |
| `ways` heal / healipad / burrow / burrowipad | 8 / 3 / 9 / 4 pass |
| `ways` sneak / sense / sneakipad / ipad | 5 / 6 / 7 / 9 pass |
| `self` hide / rewind / sense / pair / ipad | 7 / 6 / 4 / 13 / 2 pass |
| `difficulty` (node) | 46 pass |
| `perf.mjs 1 --realm=wobble` | ran, 0 page errors |

Also `ways` data 11, giant 7, marsh 7, pose 4, closed 2 pass (A3's places on the hilltop are untouched and still pass).

**A real bug found by the tests and fixed:** wobblelive.js `Charm.event` looked a grumpy one up by its event's `k`, which is the
grumpy one's own number for its random looks, not its place in the list. With two huts gone the Goat Lane kept `k0` 3 (so its
goats look the same as before), the lookup ran past the list and threw every frame a goat got a heart ("Cannot read properties of
null"): the Goat Lane could not be finished. Now it finds the grumpy one by `g.k`.

**Spec changes:** the old natural spots that are not in the book (the shed, the fan, the slam huts, the clock huts, the second pen,
the leaf hut) are no longer walked; Zap's need demo is the sky bridge, Sprint's the tumble bridge, Rewind's the clock plank
(new: as Scalewing the card, Swap to Flipsand, the plank falls, Rewind!, across; the press comes at once, since a rewind turns back
only what is left of its 3 s). Literal coordinates read the shifts (`shiftOf`). `tests/helpers.mjs`: `PC_STACK=1` prints a page
error's stack (that is how the Charm bug was found). The specs' re-taken screenshots in `plans/chapter3/burrow/` and
`plans/chapter3/fixes-1205/` now show those places in the book.

Not run: the other spec parts (`ways` fight / healipad2 / bots (the Node bots ran on their own), the other `wobble` parts: lake, cave, patches...) and the whole suite;
nothing they test moved, but the page around them changed (Doodle Downs).

## Screenshots (`plans/chapter3/practice-book/`)

- `practice-entrance.png`: a first-timer at the book's entrance after the Paper Door.
- `practice-stations.png`: walking along the first row, signs in view.
- `practice-sign.png`: a station sign (Lift's badge) by the Glass Maze.
- `practice-overview.png`: the whole book from above (the fence, both gates, every place).
- `practice-gate.png`: the camp gate (the 5-wide rainbow arch north toward Inkpot Camp).

## Questions for the owner, and what is left

- **Is 152 x 80 OK** instead of about 110 x 110? The strip is only 80 deep.
- **One natural spot per ability** (the shed, the fan cliff, the slam huts, the clock huts, the hollow tree, the ice shelf, the
  leaf hut and the goat shed are not built now). Bring any back somewhere in the main game?
- **The guide line inside the book** names the nearest place by the flow ("Smudge ↖ 4m"); a first-timer may want a plain
  "📓 Out to Inkpot Camp" arrow instead. Not changed.
- **Old edits on the south strip are kept** (it was blank paper before, so hardly anyone built there); drop them too?
- **Doodle Downs is empty land** for now: a later region (or A2) can use it.
- **Signs are pictures only** (badge + name); no words on how. Good, or should a sign say the one short line?
- The Practice Book is not yet on Easy / Hard for the places step E had left (unchanged from before).

## For CLAUDE.md

Code-map row:

| `src/practicebook.js` | Overnight 2026-12-05 (A1), pure: **the Practice Book**, Wobbleland's ability places in ONE fenced, coloured book on the south strip (`BOOK` x 36..187, z 224..303; nothing at x >= 224): `PLACE_AT` (one origin per place; each file wraps its data in `placed(id, HOME, data, spec)` = moved by `shiftOf(id, HOME)`, layout and rules unchanged; the Cloud Stairs' group moves as one, `sky`), `BOOK_GATES` (`camp` north 5 wide, `east`), `PRACTICED` = `pw:wobble:practiced` (saved when you first walk out; until then the Paper Door arrives at `BOOK.entry`), `inBook`, `moveBy`, `signSpots(world, air)` (a sign by each place; drawn by wobblelive.js `BookSigns`, 2 draw calls) |

Key-idea lines (Wobbleland):

- **The Practice Book (A1, overnight 2026-12-05):** one skill place and one natural spot per ability in one fenced book
  (practicebook.js); the old Practice Pages are **Doodle Downs** (region `downs`, plain land). `REALMS.wobble` **version 3**
  (`convert` from 1 and 2): edits and a saved spot where the old places stood (`inOldPlaces`) are dropped (`keepEdit` / `keepPos`).
  A first-timer arrives at the book's entrance; walking out of a gate saves `pw:wobble:practiced`, then the Camp as before. The
  guide inside follows `labFlow` (cheapest path, a step or water costs `LAB_STEP` 8). A place moved = change its `PLACE_AT`
  entry only; a new place = an entry + `placed(...)` in its file + a NEED_PLACES entry. Tests: `intoWobble(page, { practiced })`
  (default true = the Camp), spec `wobble` parts `practice|practiceipad`.
- burrowrun.js' levelling clears only up to `CLEAR_TOP` 28 (higher erased the echo1 islet).
