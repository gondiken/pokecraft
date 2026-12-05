# Chapter 3 for everyone, and playing together there as creatures

Owner 2026-12-05: "once the other session is done with its changes to some abilities (grow removal) and games (root run etc) in chapter 3,
let's open up chapter 3 to all. no longer just in preview anymore. and then let's start building the multiplayer for chapter 3 ... play
their tag or hide and seek etc there, but this time with their creatures, so they can use their creatures to do unique things to escape or
catch etc. like sneak can camouflage, sprint can run faster, time can rewind time in the game (btw these abilities should apply even
outside multiplayer ... they should look like the surrounding landscape when they use "hide" with a sneak-abled creature, or should be able
to turn back time a bit if they use rewind). and players can switch their creatures throughout as well."

## Decided with the owner (2026-12-05)

- **What opens:** Wobbleland only (the Paper Door for the Wizard's Ally, being your creature, its scribble fights, its ability places). The
  old main-world scribble test patch and the drawing board's Attacks tab stay behind `?preview` (both were tests).
- **Hide (Sneak):** a button. The big button says **Hide!** anywhere on the ground; you turn into a block of what is round you. Standing
  still or creeping keeps you hidden; Jump, Sprint (Shift), a fall or the button again (**Pop out!**) pops you out. The stick pushed all the
  way never pops you (children on tablets always push it all the way); hidden you only creep (`HIDE.creep` 0.3 of your pace).
- **Rewind on yourself (Time):** **Rewind!** puts you back where you were 3 s ago (a golden swirl along your trail), then about 10 s before
  it works again. Only you go back. A clockwork thing in front of you still wins (its own Rewind!, liftrewind.js).
- **No new "against the friend" powers** (no zapping a friend, no ice under them). The owner: "regular abilities with the surrounding
  should help. a seeker with glow will see better in a cave anyway. flyer will escape in 3d, so the catcher will need to switch to a flyer
  too. digger will be able to dig and hide, so maybe the catcher will need too etc." Swap (F / the Place button) works during the games.
- **Sense alerts, everywhere:** "if the sent signal reaches the friend, it alerts the player (both in sound and maybe with hud arrow or
  sth). but actually even this one should also apply in general, single-player wobbleland too, where the sensed creatures were notified to
  us." The echo / sixth sense ring (sneaksense.js ECHO, unchanged) pings for every wild creature and friend it reaches, puts a mark over
  each (seen through walls) and an arrow at the screen's edge for the ones off screen, for 4 s.

## Built (this session)

- `src/selfabilities.js` (pure): `HIDE`, `pickLook` (the block to hide as), `Hiding`, `SELF_REWIND`, `Trail` (rewind; a puff / trip starts
  it again), `SENSE_ALERT`, `SenseAlerts`, `arrowAngle`. `tests/selfcheck.mjs` checks it (60 and 20 fps).
- `src/selfpieces.js`: `HidePiece`, `RewindPiece`, `SensePiece`: Wobbleland live-part pieces (wobblelive.js `PIECES`), anywhere offers
  (aimrule.js: a thing in front of you always wins).
- `src/friendbody.js`: `FriendBody`: a friend who is their creature is drawn as it (paint, name over it), as a blinking block when hidden,
  with a golden swirl while rewinding; `state.be` = `[species, paint, hideBlock, rewinding]`.
- Tag and hide and seek allowed in Wobbleland (the games' rules unchanged; the play area as before).

## The owner's second round (2026-12-05)

"share the dug holes with the friend too. and rewind shouldn't just affect me, I think it should affect everyone/everything (as much as
possible without hurting the performance). also general comment, I see too many of these warnings (needs lift / sense / charm etc)
around. the rule for showing these should be stricter, and they should occupy less space on the screen (especially tablet)."

- **Shared holes** (`src/friendholes.js`): each player sends the ground holes they have now in `state.holes` (at most 24); everybody draws
  the union of their friends' holes with live blocks (`HoleSync`, selfpieces.js `FriendHoles`); a hole fills on your screen when the
  digger's fills, when they leave or the game; never while you stand in it (LiveCells). The trials' own digs (mounds, the Warm-or-Cold Dig,
  the Burrow Run) stay each player's own game.
- **Rewind takes everything back**: within `SELF_REWIND.reach` 32 the wild creatures and the scribble bugs (`Rewinds`: a cheap trail per
  thing, a point every 0.1 s, at most 48 things), the ground holes you dug in those 3 s (`EarthRun.undig`), and a friend close by (a
  counter in `be`: their own trail, without using up their own wait; "⏪ Kid turned time back!" once). A golden glow round the screen
  while it runs back. Popped bugs stay popped; clockwork things keep their own Rewind!.
- **The "Needs ..." card**: only real tries count now (`abilityplaces.js` `HINT`): walking into the place from at least 4 blocks outside it
  (hovering at its edge counts once), or pressing the big button / tapping there (at most one try every 2 s). Time spent in it no longer
  counts (it was a try every 8 s). The card is one slim row (badge, "Needs Lift", small faces of only the ones that have it, 🔍) and folds
  to the badge and 🔍 after 6 s in the place.

## Later / open
- The other friend games (football, races...) stay in their own worlds; a trip from Wobbleland to them works as from anywhere.
