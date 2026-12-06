# Overnight 2026-12-05, task A3: Mossback's ending

Branch `overnight/a3-mossback`. The owner asked (after the Ink Marsh): "again just a treasure chest? what's the point?". Mossback (the
Hurt Giant, `src/hurtgiant.js`) now has a story ending: **why was it so upset? Its little one is frozen in the Ice Fort.**

**Base:** `hurtgiant.js` / `inkmarsh.js` exist only on `claude/upbeat-cerf-dn3fnf` (28cca24), not on `main` (1c72ec9), so this branch was
fast-forwarded to 28cca24 first. A1 / A2's branches start at the old `main`: merging needs `claude/upbeat-cerf-dn3fnf` in first.

## What was built

1. **The little one, frozen** (`THAW` in hurtgiant.js): in the Ice Fort, west of the chest, a baby Mossback (the same three meshes at
   0.26 x, grey while frozen) sits in a block of ice of **four shells** (two hidden solid `HOUSE_PROP` cells, things.js kind `frozen`).
   Round it turns a ring of **frost scribbles** (the frost guard: shards with 2-3 gaps, each shell's guard turning its own way and speed).
2. **Burn with skill** (Burn's one meaning: fire melts ice). "Burn!" (look at the ice, the big button; only a burner) lights a flame
   from where you stand to the ice. It melts one shell if it burns `THAW.burn` 1.0 s through a GAP while you keep still. A frost shard
   crossing the flame's line meanwhile blows it out: "Brr!", the last melted shell freezes again (undo 1) and your fire needs `cool`
   1.6 s to catch again. A gap passes your side in about 1.5 s, so the trick is to press **as a gap arrives** at your side (not when it
   is in front of you, not at any moment). Decided at the flame's start in closed form (`clearFor`), so 60 / 20 fps agree.
   Walking out of the fort lets the cold back in (every shell freezes again; `refroze`).
3. **The world says what it needs:** a non-burner pressing at the ice is told once "Frozen in thick ice! Only fire could melt it."
   (things.js `frozen.why`); the fort is a need place `icefort: burn` (after real tries the card "Needs Burn", F / Swap straight to a
   burner). Docking at the fort the first time says "Mossback's little one is frozen in the ice! Melt it out."
4. **Freed:** its colours come back, it hops out of the gate onto Mossback's shell (and rides there from then on); a celebration
   ("The little one is free!" / "Mossback is well for good. Ride it round the lake!"); the key **`pw:wobble:mossback`** goes into
   `beaten` and is saved at once (`save(true)`, like the Ink Marsh's `MarshLook.freed`). Mossback is **well for good**: no thorns, it
   never gets hurt again when you go far away, both need places (`hurtgiant`, `icefort`) are taken out of `world.needPlaces`.
5. **The ferry:** Mossback now swims round the lake: Home (west shore) -> the Ice Fort -> **the Marsh Landing** (the lake's south shore at
   x 209.5, z 106.2, by the Ink Marsh's mouth) -> Home. It turns before it swims (`GIANT.turn` 1.6 rad/s), so it faces where it goes.
   Before the ending it still only goes Home <-> the fort (it now turns round instead of swimming backwards).
6. **The guide arrow / words** (GiantLook `aim`): in the fort "🔥 Burn the ice through a gap!" (a burner) / "🧊 Frozen solid! Fire could
   melt it." (anyone else); once free and you are on a shore "🐢 Step on the gold glow!".
7. **Easy / Normal / Hard + kind help** (`wayshelp.js`): two clocks in GiantRun: `'giant'` (the heal game's slams: a thump = a miss,
   all five healed = won) and `'thaw'` (the frost guard's turning: a blow-out = a miss, freed = won). Normal with no misses = the old
   giant bit for bit (the giant rows print exactly the old times).
8. **"Start this world over"** clears the key: `setReunited(false)` puts the ice and the need places back and Mossback is hurt again.

## Choices and why

- **The little one stays with Mossback** (does not join your team): the ending is a family together again; the Ink Marsh already gives
  a creature (Rubbit). Owner question below.
- **The chest is kept** in the fort (+3 Capture Cubes, as before): it is now a small extra, not the point.
- **The landing on the south shore by the Ink Marsh** (inside x 181..223, within the hilltop box): it joins Heal's two places and gives the
  ferry a reason to exist (a short cut from Mossback to the marsh).
- **Four shells, not three:** with three, the random presser won 1 in 6 tries on Normal; with four it is 0 / 6 (Easy 0-1 / 6).
- **Undo one shell per blow-out** (like Mossback's thump undoing one thorn): mashing loses, a skilled child who slips once is not
  sent back to zero.
- **A blow-out needs a moment** (`cool`): otherwise mashing would, by chance, press at a gap's arrival.

## Bot tables (tests/waysbots.mjs, the real Player, 6 tries a row, 60 / 20 fps)

`WAYS_PLACES=giant,thaw,ending node tests/waysbots.mjs` (Normal):

| row | 60 fps | 20 fps | want |
| --- | --- | --- | --- |
| thaw skilled (Fire; Burn! 0.1 s after a gap's edge) | 6/6, 8.5-12.7 s | 6/6 | always |
| thaw drake / toxic (other burners) | 6/6 | 6/6 | always |
| thaw south (another side) | 6/6 | 6/6 | always |
| thaw kid (0.35 s late) | 6/6 | 6/6 | mostly |
| thaw kidJitter (0.2 s late, a 0.3 s jittery hand) | 6/6 | 6/6 | mostly |
| thaw slow (0.7 s late) | 0/6 | 0/6 | never |
| thaw middle (presses once a gap is in front) | 0/6 | 0/6 | never |
| thaw mash / random / wait / walker / order | 0/6 each | 0/6 each | never (random: rarely) |
| thaw healer / freezer / on foot | 0/6 | 0/6 | never |
| giant (all old rows) | unchanged times | unchanged | as before |
| ending (heal > swap > melt > out > landed) | won 44.9 s | won 48.2 s | always |
| ending reload / start over / leaving half melted | ok / ok / refreezes | ok / ok | |

Easy (`PC_DIFFICULTY=easy`): every row as wanted; random 0/6 at 60, 1/6 at 20 fps (48 s). Hard: skilled 6/6, kid 6/6 and 5/6 (20 fps),
kidJitter 6/6 (slower: up to 79 s); naive rows 0. Easy + the most kind help (`WAYS_KIND=max`): skilled / kid 6/6, slow 5/6 and 1/6 (allowed:
"any" there), random 1/6, middle / mash / order 0.

## Browser tests (tests/specs/ways.mjs)

New parts:
- `giantend` (desktop, real keys through the game's loop): **10/10 pass** (183 s): Mossback healed by the model player; the gold glow to the fort and "Mossback's little one is frozen in the ice!"; four shells and the frost guard drawn; as Snugbun E says "Frozen in thick ice! Only fire could melt it." and after 3 tries "Needs Burn" (Scalewing, Blazehound lit: Scalewing is Drake, it burns too, so F goes to Scalewing first); mashing E 24 times blows the fire out ("Brr!"), never frees it; the model player (Burn! 0.15 s after a gap's edge, E key events) frees it, saved at once, team unchanged, the celebration; its colours back, on Mossback's shell; out of the gate to the Marsh Landing; a reload keeps it well for good (no ice, no need places); its glow takes you on (to the fort).
- `giantendipad` (emulated iPad, taps): **2/2 pass** (92 s): the action button at the ice as Snugbun says why, the card, one tap Swap to a burner (the round button says Burn!), then 4 taps of the round button as each gap comes round free it.
- `giant` (the old part): its chest check now steps round the frozen little one (it stands between the gate and the chest), and the ride home starts from the gate. **7/7 pass** (111 s).
- `data`: PASS (17 checks with `giant`'s first run); the need place list now has `icefort:burn` after `hurtgiant:heal`.

Screenshots (`plans/chapter3/heal/`): `mossback-frozen.png` (the little one in its shells, the frost guard), `mossback-needburn.png`, `mossback-melt.png` (two shells melted), `mossback-family.png` (free: Mossback docked, the celebration), `mossback-ferry.png` (riding to the Marsh Landing), `mossback-landing.png`, `mossback-ipad.png`. The baby on the shell is small in these shots (0.26 x Mossback): a closer picture would help the owner judge it.

## Questions for the owner

1. Should the little one **join your team** after all (or offer to, like Rubbit), or is a family together the better ending?
2. Is the **Marsh Landing** the right second stop, or would you like the ferry to go somewhere new (e.g. an island with something on it)?
3. Four shells, about 10 s for a skilled child: too long / too short? The frost guard can turn slower on Easy only if a tablet child
   struggles (only the kind help and the level change it now).
4. Keep the chest in the fort, or replace it with something the little one gives you?

## What is left

- After the ending, looking at the fort's own ice walls still says "Burn!" (things.js: any ice is `ice`, thick ice only steams): the generic rule, not new; it can read like there is more to melt.

- The baby is the same three meshes as Mossback, scaled; a proper baby model (bigger head, a little egg-tooth) would read better.
- No sound of its own (uses `fx:fire`, `fx:ice`, `flowerpop`, `win`, `doorchime`).
- Play together: the ending is per player (like everything in Wobbleland's places); a friend sees nothing of it.
- Wayshelp for the other skill places listed in CLAUDE.md is untouched.

## For CLAUDE.md

Code map row `src/hurtgiant.js`, add after "never a battle; bots `runGiant`":

> **The ending (overnight 2026-12-05, task A3):** its little one frozen in the Ice Fort (`THAW`: four ice shells, two hidden `HOUSE_PROP`
> cells, things.js kind `frozen`; a turning frost guard with gaps per shell): "Burn!" (a burner) melts a shell only if the flame burns
> `THAW.burn` 1 s through a gap while you keep still (`clearFor`, decided at the flame's start: 60 / 20 fps agree); a shard crossing it =
> "Brr!", one shell back, `cool` 1.6 s; out of the fort = refrozen; the fort is a need place `icefort: burn`. Freed = key
> `pw:wobble:mossback` (`FAMILY_KEY`, saved at once by GiantLook `freed`), `setReunited(true)`: well for good (never hurt again, both need
> places gone), the little one rides its shell and stays with it (not your team), a ferry `STOPS` home -> dock -> land (the Marsh
> Landing) -> home (`NEXT_STOP`, turning at `GIANT.turn`); `help` = wayshelp clocks `'giant'` (slams) and `'thaw'` (the guard); bots
> `runThaw` / `runEnding`.

wobblelive.js `GiantLook`: add "the frozen little one (its ice shells, the frost guard's shards, flames; on Mossback's shell once free),
the ferry's pad at each stop, guide words in the fort".

wayshelp.js row: add "Mossback's slams (`'giant'`) and the frost guard (`'thaw'`)" to the wired places.

Testing, `ways` line: add "`giantend` (Mossback's ending with real keys: the ride, why + the card + F to Blazehound, mashing = Brr!, the
model player melts it out, the little one on the shell, the ferry to the Marsh Landing, a reload, home again), `giantendipad`
(the same with taps)" and `giantend|giantendipad` in `WAYS_ONLY`; `bots` adds `runThaw` / `runEnding`.
