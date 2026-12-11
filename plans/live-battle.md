# Live battle for two in Wobbleland (overnight 2026-12-11/12)

Owner 2026-12-11: "let's plan and build multiplayer live battle. not sure how that'd be but it could be quite fun within the
wobbleland. i imagine doing "battle!" in wobbleland would be this version. note that this is different from two players battle
together against the computer, that'll come later."

Built overnight as a first version while the owner was away. Lines marked **(guess)** are choices I made alone; each is one
number or one line to change.

## What it is (one look, one line)

In Wobbleland you already ARE your creature. Look at a friend, press E (or tap them): the friend menu's **⚔️ Battle** there is the
**live battle** (everywhere else it stays the turn-based duel). Yes = a ring snaps round you both, "3, 2, 1, Fight!", and you fight
as your creatures with the scribble fight's three buttons:

- **Jump = Dodge** (Space): a quick hop with a moment where nothing hits you.
- **Attack** (Q, a click, the round action button): your creature's attacks in turn (Shot, Many shots, Big blast (hold), Rush).
- **Special** (E, the Place button): its help moves in turn (Heal, Power up, Tough, Slow cloud, Sleepy cloud, Speed up).
- **Swap** (F, 1 2 3, or a tap on a card at the top left): your three creatures, each with its own HP.

Knock out all three of your friend's creatures to win. The one line on screen: "Hit your friend's creature! Jump dodges."
Nothing is saved, nothing is won or lost, no block changes (like every game for two).

## Why it is "easy to understand, hard to master"

- Everything moves the way it already does in a scribble fight (the same moves, kinds, icons, buttons and numbers: `KIND_NUMBERS`).
- Moves aim themselves at the friend (no aiming a child must learn). But shots fly straight at where the friend IS, with only half a
  lead **(guess: `LB.lead` 1: aimed where it will be when the shot gets there)**, so a creature that keeps moving sideways makes most shots miss; standing still loses.
- **Dodge** is the skill: its safe moment is short, and it has a wait. A Rush is too fast to walk out of: only a well-timed Dodge or
  a **Tough** brace beats it.
- **Timed hits, like against the scribble monsters:** a Rush or a Big blast that catches the friend while they **wind up** (charging a
  big blast, sitting down to Heal, or sleeping in a cloud) hits x the timed strength (`dash.hit` 2.4 / a full blast); any other Rush is a
  plain hit. You can see a friend winding up: their blast ring grows on the ground, a heal glows green.
- **Big blast** shows its growing ring to the friend (it is sent the moment it starts): step out of it.
- **Tough** = a brace: a hit in its 0.7 s bounces off ("Blocked!") and the thrower is stunned for a moment (`LB.stun`).
- **Heal** sits you down; any hit spoils it. **Power up** lasts until you are hit.
- Clouds: a Slow cloud slows the friend while they stand in it; a Sleepy cloud puts them to sleep for `LB.sleep` 1.2 s **(guess: shorter
  than against monsters, 2.6 s, because a sleeping child just stands there)**.

## Fair for a parent and a child

- **Everyone fights at the same level** (`LB.level` 50) **(guess)**: the stronger team's levels do not decide it; the creatures' types,
  moves and the skill do. A choice for the owner: real levels (like the turn-based duel), or the same level.
- HP is x`LB.hp` 3 of a creature's normal HP **(guess)**, so a battle lasts one to three minutes (measured with the bots below).
- **Time's up** after `LB.time` 240 s **(guess)**: whoever has more HP left (all three shares added) wins; level = a draw. From
  `LB.shrinkAt` 120 s the ring closes in slowly (to `LB.shrinkTo` 4 blocks) **(guess)**, so two careful players still meet; without it
  two skilled bots ran round each other and dodged everything for minutes.
- Easy / Normal / Hard do not change a battle (like duels).

## Who decides what (two computers, no cheating needed, never out of step)

Each computer owns only **its own creatures**: their HP, their timers, where they stand. This is the rule the other games for two use
("the defender's computer decides").

- **An attack is a message**, sent the moment it starts: a shot (from where, which way, how strong), a rush (from where, which way, how far,
  how fast), a big blast (where, how big, how strong), a cloud (where, how big, slow or sleepy).
- **The defender's computer plays it against its own creature**: the shot flies on its screen from where it was fired, a rush sweeps its
  line, a blast checks the ring. If it hits, the defender's computer takes the HP off (the battle sum, `arena/core.js damage`) and sends back
  what happened (`h`: the number, Super!, Dodged!, Blocked!). So on your own screen your Dodge always counts exactly when you pressed it.
- The attacker draws its own shot too (only a look) and floats the number when the answer comes.
- Each side sends a small state 5 times a second (`st`: its three HP shares, who leads, a blast's charge, healing, braced, powered up,
  asleep, slow) so the friend sees bars and rings; at once when a blast starts or ends.
- **The end:** the computer whose last creature faints says `out` and the battle is over on both screens ("You won!" / "Kid won!"); the
  usual friend-game rules make a lost `out` arrive anyway (a finished game repeats its last word).
- Moving is the game's own: you walk, swim and climb as your creature as always (no flying in a battle: Jump is Dodge). The ring is the
  only fence (`fence` hook). Dodges and rushes move you through the player's own collision.

## Measured with the bots (`node tests/livebattlebots.mjs`, 20 battles a row, a 0.12 s line)

| Who | 60 / 60 fps | 20 / 60 fps |
| --- | --- | --- |
| skilled vs stands still | 20 : 0 (~20 s) | 20 : 0 |
| skilled vs stands and presses Attack | 20 : 0 | 20 : 0 |
| skilled vs walks in and mashes both | 19 : 1 | 19 : 1 |
| skilled vs a child who runs round and presses Attack | 20 : 0 (~40 s) | 19 : 1 |
| child vs stands still | 20 : 0 | 20 : 0 |
| child vs masher | 19 : 1 | 20 : 0 |
| skilled vs skilled | 14 : 6 (~100 s) | 7 : 13 |

The bots press at most 5-10 times a second whatever the frame rate (a person does too). A friend's attack starts on my computer at the
exact moment it arrived, not at my next frame (`receive(m, late)`), so a slow computer is not missed more. Left over: a skilled bot on a
20 fps computer reacts up to a frame later, so it loses a bit more against a 60 fps one (about 12 : 20 over 32 battles); people react
slower than a frame, so this should not show in real play.

## Files

- `src/livebattlerules.js` (pure, Node-runnable): `LB`, `LiveSide` (my side: squad, buttons, cool-downs, outgoing attacks, incoming
  threats judged against my creature, statuses), `ringOf(a, b)`, `squadFor(party)`.
- `src/livebattle.js`: `LiveBattle` (a `FriendGame`, id `livebattle`), registered with `addFriendGame`; shown only in a realm with `be`
  (Wobbleland). Draws the ring, shots, blasts, clouds, rings round both creatures, HP bars, the squad cards, the three buttons' faces.
- `src/swapui.js`: in Wobbleland the menu's Battle choice is this game.
- `src/main.js` (two lines): while a live battle runs, the big button / taps belong to it (`friendGames.ownsInput`).
- `src/being.js` (two lines): Swap asks the battle (`friendGames.play.allowBe`), and Be me waits until it is over: a fainted creature can't come out; a short wait after a swap.
- Tests: `tests/livebattlebots.mjs` (two `LiveSide`s over a delayed line at 60 / 20 fps: still / presser / masher / kid / skilled),
  `tests/specs/live-battle.mjs` (`rules`, `pair`: two browsers in Wobbleland with real keys, `ipad`).

## Later (not built)

- Two players together against the computer (the owner: "that'll come later").
- A rematch button, a best-of-three, a choice of level (same / real).
- Watching friends (a third player).
