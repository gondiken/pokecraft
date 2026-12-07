// Chapter 3: being your creature and its abilities in the world (plans/chapter3-ways.md, plans/chapter3-abilities-build.md steps C-D;
// ?preview only, Wobbleland only). Owner 2026-11-14: abilities work anywhere in Wobbleland with the usual controls (Jump flies, walking
// into a wall climbs, looking down dives, Jump kicks under water: no E), and a place only hints at what it needs after a few tries.
//   data:   bodies from abilities (fly / swim / climb), the place hook (placeAt, needOf, swapTo, NeedHints: the hint after 3 tries), the
//           places (the Sluice Gate, the Drip Tower, the crags and clouds), Glowcap Caves' glowing types = Glow
//   bots:   tests/waysbots.mjs with the real Player on the real terrain at 60 / 20 fps: the Drip Tower (Climb: just climbing never, waiting in
//           the nooks always, nobody without Climb or by swapping), the Sluice Gate (Swim), every crag (only climbers) and cloud (only fliers)
//   real:   real keys in a browser: you are your creature by itself, no bar, the pause screen's Be me (R), F = Swap, 1 2 3, V; the camera
//           stays behind; at the tower as Boomwing nothing shows until the third try, F goes round as always until then, then the card
//           (Climb, Sproutle lit) and F straight to Sproutle; no button word; W into the shaft's wall climbs; Be me shows the card too
//   places: the Sluice Gate (the card after tries, F to Tidalord, the plate, a run with real keys and Jump kicks through before it shuts),
//           a crag (Sproutle walks into it and climbs on top; Scalewing flies at it and stops at the cap), a cloud (Scalewing rises with
//           Jump and settles on it; Sproutle cannot); ways-sluice-*.png, ways-crag*.png, ways-cloud*.png
//   fight:  walking into a scribble patch AS your creature: it leads (no Capture Cube), you are it again afterwards, where it stood
//   ipad:   an emulated iPad: Place = Swap, Jump = Up while you fly; at the tower the card after tries, one tap on Swap, the joystick pushed
//           into the shaft's wall climbs; at a cloud the card, Swap, the Jump button held rises
//   closed: without ?preview and in the main world there is no creature mode and 1 2 3 still pick blocks
//   step D's second pair (overnight 2026-11-15/16, plans/chapter3-abilities-build.md "Overnight"): Dig and Push (earthworks.js, things.js)
//   bots:   + runDig (every mound's chest only for diggers; the Warm-or-Cold Dig: skilled always, at random at most a quarter, no digger
//           never) and runPush (the boulder caves only for pushers; the Ball Garden: the 5 pushes open it, straight at the holes never)
//   dig:    real keys: at a wall the button says nothing (it said "Break"); a mound as Scalewing: no word, a press says why, the card after
//           3 tries, Swap to Rattlepup, "Dig!", dig down, open the buried chest; the Warm-or-Cold Dig won with E presses (ways-digpatch*.png)
//   push:   a boulder cave: Scalewing walking into it is told it is too heavy, Woolumph walks it in; the Ball Garden: a real-key push rolls a
//           ball to the wall, the rest of the solution opens the glass case (ways-cave-*.png, ways-garden*.png)
//   earthipad: the same on an emulated iPad (the action button, Swap, the joystick into the boulder)
//   pose:   the climbing pose from behind, the side and three quarters (ways-pose-*.png): faces the wall, leans in, four paws grip it
//   step D's third pair: Burn and Freeze (fireice.js)
//   bots:   + runBurn (thickets and ice huts only for burners; the Windy Bramble Tunnel: lit as the windsock swings in always, lit at
//           once never) and runFreeze (the rapids only for freezers; the Frozen Falls: freeze + swap + climb always, slow never, alone never)
//   burn:   real keys: a thicket's bramble door as Sproutle (why, the card, Swap to Blazehound, "Burn!", it burns); the tunnel: lit while
//           the wind blows at you = whoosh, back to the mouth; lit as the windsock swings in = gone; all five plugs (ways-thicket-*.png,
//           ways-tunnel-*.png)
//   freeze: real keys: the rapids as Frostling ("Freeze!", the water freezes, up on the ice to the ledge); the Frozen Falls: freeze it, F to
//           Sproutle, W climbs it to the top before it melts (ways-rapids-*.png, ways-falls-*.png)
//   fireipad: the thicket and the rapids' first freeze with taps on an emulated iPad
//   step D's fourth pair: Squeeze and Pass through (slipthrough.js)
//   bots:   + runSqueeze (cracked rocks only for squishy creatures; the Boulder Run: hiding in the cracks always, straight up never) and
//           runPass (pencil houses only for ghostly creatures; the Sliding Smudge: drifting with the patch always, straight in never)
//   squeeze: real keys: a cracked rock as Scalewing (why, the card, Swap to Antsy: it squashes flat and crawls in); the Boulder Run:
//           straight up = bonk, back to the foot; hiding in the cracks = the top (ways-crack-*.png, ways-run-*.png)
//   pass:   real keys: a pencil house's faded wall as Antsy (why, the card, Swap to Flipsy: it wades through); the Sliding Smudge: straight
//           in = inked in, back to the start; drifting with the patch = through (ways-faded-*.png, ways-smudge*.png)
//   slipipad: the crack and the faded wall with the joystick and a tap on Swap
//   step D, night 2026-11-29/30, pair 1: Zap and Sprint (zapsprint.js)
//   bots:   + runZap (the shed, the fan and the sky bridge only for zappers; the Spark Gate: zap + swap + sprint always, swapping 1 s
//           late / walking / alone never) and runSprint (the tumble bridge and the slam huts only for sprinters; the Tumble Run: jumping
//           each hurdle at the right moment always, never jumping / bunny-hopping / jumping at the hurdle / far too soon never)
//   zap:    real keys: the tin shed as Sproutle (no word, why, the card, Swap to Ampup, "Zap!", the door slides up, in; it runs down and
//           shuts once you are out); the fan (its wind up past the clouds onto the ice cliff); the sky bridge (planks slide out); the
//           Spark Gate (Ampup alone: the dark reaches the gate first; zap, F to Vroomlet, Shift + W: through) (ways-shed-*.png,
//           ways-fan-*.png, ways-skybridge.png, ways-gate-*.png)
//   sprint: real keys: a slam hut as Sproutle (the door slides shut first, the card), Swap to Vroomlet, Shift + W: in; the tumble
//           bridge (Ampup is puffed back, Vroomlet across); the Tumble Run (never jumping: caught; jumping each hurdle: across)
//           (ways-slam-*.png, ways-tumble-*.png, ways-tumblerun-across.png)
//   zapipad: the shed and a slam hut with taps on the action button and Swap, the joystick (pushed all the way = run)
//   step D, night 2026-11-29/30, pair 2: Heal (growheal.js; owner 2026-12-05: Grow was taken out, its geodes, grotto and Root Shield gone)
//   bots:   + runHeal (the bud huts and the hollow tree only for healers, Sproutle too since Grass heals; the Sunflower Steps: healing the next
//           flower when level with it always, as soon as it can / from the top never, nobody without Heal; owner 2026-12-02: healing while
//           its head glows always, and every winning heal glowed, no naive one did)
//   heal:   real keys: a bud hut as Blazehound (why, the card, Swap to Snugbun, "Heal!", it blooms open); the Sunflower Steps (key events
//           through the game: healing the next one at once = it stays above, a fall, and its head did not glow; healing when it glows =
//           up to the pillar; the glow drawn exactly while GrowHealRun.healGlow) (ways-bud-*.png, ways-sun-*.png)
//   healipad: the bud hut with taps on the action button and Swap
//   step D, night 2026-11-29/30, pair 3: Sneak and Sense (sneaksense.js; the model players tests/sneaksensebrains.mjs)
//   bots:   + runSneak (the watch huts only for sneakers, never running; the Lantern Walk: following Snoozle and stepping back when he
//           looks round always, always close / always back / in between / 0.95 s late never, nobody without Sneak) and runSense (the hush
//           bridges only with Sense; the Echo Path: echo, remember, keep moving always, one echo and straight on / walking only while it
//           glows / guessing never)
//   sneak:  real keys: a watch hut as Sproutle (spotted, puffed back, the card), Swap to Bushling: it walks in through the light (the
//           watcher only squints "?") along the wall to the chest; running in = spotted; the Lantern Walk (key events through the game):
//           Sproutle is spotted when Snoozle looks back, Bushling steps back and follows him into his room (ways-hut-*.png, ways-walk-*.png)
//   sense:  real keys: the cloud lift up a hush bridge as Sproutle (no word, walking on falls, puffed back up, the card), Swap to Thinkit:
//           "Sense!" (a Mind creature; a Sound one says "Echo!": owner 2026-12-05), the ring, the stones glow; walking them from memory (the model player through the game's button) to the chest; the
//           Echo Path: one echo and straight on falls, echo + remember + keep moving gets across (ways-echo-*.png, ways-echopath-back.png)
//   sneakipad: the hut with the joystick (a little = walk, all the way = run) and a tap on Swap and the action button; the hush bridge
//           with taps (Swap, Echo!) and the joystick
//   step D, night 2026-11-29/30, pair 4: Lift and Rewind (liftrewind.js)
//   bots:   + runLift (the glass pens and the ice shelf only for lifters; the Glass Maze: cell by cell, waiting for the shutters always, straight
//           at the cup / cutting corners never) and runRewind (the clock huts and the clock plank only for time creatures, a sprinter never;
//           the Clock Bridge: turning each plank back as it falls and reading the hands always, walking / the plank in front only / turning
//           back for a while then running / turning back but never waiting never)
//   lift:   real keys: a glass pen as Scalewing (no word, why, the card, Swap to Thinkit, "Lift!", it floats glowing, "Drop!"; steered up,
//           across, down, Drop!: the case opens); the Glass Maze (pointed toward the cup: bonk, home; cell by cell with the shutters: the cup)
//           (ways-pen-*.png, ways-maze-*.png)
//   rewind: real keys: a clock hut as Scalewing (the door slams, why, the card; far away it opens again), Swap to Flipsand: it slams,
//           "Rewind!", it opens, in to the chest; the clock plank off the Cloud Stairs (falls, Rewind!, across); the Clock Bridge (walking on:
//           puffed back; turning each plank back with E and waiting on the hands: across) (ways-clockhut-*.png, ways-span-*.png, ways-bridge-*.png)
//   liftipad: the second pen (a tap on the stone says why; Swap; a tap on the stone lifts it, the action button drops it) and the second
//           clock hut (a tap on the slammed door turns it back) on an emulated iPad (ways-ipad-pen-*.png)
//   step D, night 2026-11-29/30, the last ability: Charm (charm.js)
//   bots:   + runCharm (the mole, the hedgehog and the goat in their doors only for charmers, mashing never, every chest sealed; the Goat
//           Lane: pressing when the eyes glow always, a kid 0.35-0.45 s late always, 0.8 s late / while it turns / mashing / at random / pressing at
//           every turn (never reading a half turn: a goat that fakes always fakes once before its last heart) never, nobody without Charm)
//   charm:  real keys: the burrow as Scalewing (no word, "Hmph!" over the mole and why, the card), Swap to Snugbun ("Charm!"; a charm while
//           it looks away: cross, a cloud, one more heart), a charm each time its eyes glow: it steps aside, in to the chest; far away it is
//           back; the Goat Lane: mashing E never; a player pressing E when the eyes glow (through the game's loop) gets past all three to the
//           chest (charm-*.png, charm-lane-*.png)
//   charmipad: the leaf hut on an emulated iPad (a tap on the hedgehog says why, Swap, taps on the action button when its eyes glow)
//   owner 2026-12-05: the Burrow Run (burrowrun.js), Dig's deeper place in Root Run's place (Grow was taken out)
//   bots:   + runBurrow (digging where the worm is at each fork always, Pebblor, a Pirate, a winged Dig guardian, a kid 0.35 s late at
//           every dig too; digging once and walking on, always straight on, toward the chest, a random face, spinning round pressing, 2 s
//           at a fork, standing outside never; nobody without Dig)
//   burrow: real keys: the hill from the south and its top (plans/chapter3/burrow/burrow-start.png, -top.png); the entrance as Scalewing (no
//           word, why, the card), Swap to Rattlepup ("Dig!"); E once and W held: the earth falls back in, puffed out; digging straight on
//           (E whenever it says Dig!): the scribble at the first fork, a cave-in, puffed out; digging where the worm is at each fork (key
//           events through the game): the chest room, the chest, out through the back door, shut behind you; the earth falling in drawn
//           (burrow-without.png, -scribble.png, -fork.png, -fork2.png, -chest.png, -fill.png)
//   burrowipad: an emulated iPad: the why with the action button, Swap, a tap on the entrance's earth digs it, the joystick in, a tap on
//           each face to the first fork's worm (burrow-ipad.png)
//   owner 2026-12-05: Heal's two places (hurtgiant.js, inkmarsh.js; plans/chapter3/heal/*.png)
//   bots:   + runGiant (the Hurt Giant: going to the next glowing thorn, standing still while the ring follows, stepping out once it stops,
//           healing: Snugbun, Bitesize, Twinklet, Sproutle, a kid 0.3 s late always; standing mashing, healing without minding the ring,
//           circling sideways mashing, 0.7 s late never; nobody without Heal reaches the Ice Fort: walking, swimming, flying, climbing,
//           freezing the lake, jumping) and runMarsh (the Ink Marsh: waiting for each geyser to splash and healing when the ink is a third up
//           always, a kid 0.35 s late too; healing only once the ink is at the eyes, only at the start, never minding the geysers, waiting
//           too long never; nobody without Heal)
//   giant:  real keys: Mossback from the shore (a thorn glowing; giant-hurt.png); as Blazehound (no word, why, the card), Swap to Snugbun;
//           standing still pressing E: the ring stops on you, thump, back to the start (giant-ring.png); the model player through the
//           game's loop: all five thorns (giant-heal.png), it smiles (giant-well.png), onto the pad, it swims you across (giant-ride.png),
//           into the Ice Fort, the chest (giant-chest.png), out of the gate: back to the shore
//   marsh:  real keys: into the marsh as Blazehound (the meter, the ink rising, the card; E says why) (marsh-in.png); Swap to
//           Snugbun, E: Heal!, full HP, the badge resting (marsh-heal.png); the ink takes REAL HP: low (marsh-low.png), the creature you are
//           faints and the next takes over, all fainted: puffed to the edge, rested;
//           a geyser bubbling and splashing on you (marsh-bubble.png, marsh-splash.png); walking straight on: splashed; the model player
//           through the game's loop over the last rows to the clean island; Rubbit stuck in the ink: E frees it, the marsh is clean for good, Rubbit joins (marsh-rubbit.png, marsh-free.png)
//   healipad2: an emulated iPad: the action button at Mossback without Heal (why), Swap, a tap on the glowing thorn heals it; the marsh's
//           meter, the action button heals (heal-ipad-giant.png, heal-ipad-marsh.png)
//   giantend: overnight 2026-12-05 (task A3) Mossback's ending with real keys: healed by the model player, the gold glow to the Ice Fort, its little
//           one frozen in four shells; as Snugbun E says why and the card says Needs Burn, F to Blazehound, mashing E = "Brr!" (the frost
//           blows the fire out), the model player's Burn! through each gap frees it (saved at once), it rides Mossback's shell, the ferry
//           to the Marsh Landing, a reload (still well), the landing's glow home (mossback-*.png in plans/chapter3/heal/)
//   giantendipad: the same on an emulated iPad with taps (why, Swap, the round button through the gaps; mossback-ipad.png)
//   healend: (B4, overnight 2026-12-05/06) the Sunflower Steps' ending with real keys: mashing E at Budling = flicked off; from its side of the
//           swaying last head, E while its ball glows = free (saved at once, celebrated, not in the team), the sunflowers bloom for good
//           (Blazehound rides one up), a reload: still bloomed, Budling at Inkpot Camp (sunend-*.png in plans/chapter3/grow-heal/)
//   healendipad: the same on an emulated iPad, a tap on the round button while the ball glows (sunend-ipad*.png)
//   liftend / rewindend / liftrewindipad: B2 the Glass Maze's and the Clock Bridge's endings: Puzzlet's bubble floated down the maze, Ringaling turned
//           back from the last plank (real keys / taps), the celebration, saved at once, both at Inkpot Camp after a reload (*end-*.png in plans/chapter3/lift-rewind/)
//   WAYS_ONLY=data|bots|real|places|dig|push|earthipad|burn|freeze|fireipad|squeeze|pass|slipipad|zap|sprint|zapipad|heal|healipad|healend|healendipad|burrow|burrowipad|burrowend|burrowendipad|giant|marsh|healipad2|giantend|giantendipad|sneak|sense|sneakipad|charmend|sneakend|senseend|endsipad|lift|rewind|liftipad|liftend|rewindend|liftrewindipad|charm|charmipad|pose|fight|ipad|closed
import path from 'node:path';
import { devices } from 'playwright';
import { ROOT, openGame, newGame, waitFor, continueGame } from '../helpers.mjs'; // (continueGame: B4's healend reload)
import { intoWobble } from './wobble.mjs';
import { shiftOf } from '../../src/practicebook.js';
// overnight 2026-12-05: the ability places moved into the Practice Book; a spot written for a place's old position moves with it
const mvp = (id, home, q) => { const d = shiftOf(id, home); return [q[0] + d[0], q[1], q[2] + d[1], ...q.slice(3)]; };
const SLD = shiftOf('sluice', [124, 82]), SKD = shiftOf('sky', [154, 31]), SPD = shiftOf('spark', [40, 39]), GDD = shiftOf('garden', [90, 40]);

const only = process.env.WAYS_ONLY;
const want = name => !only || only.split(',').includes(name);
const SHOTS = path.join(ROOT, 'tests', 'screenshots');
const shot = async (page, name) => { await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren()); await page.screenshot({ path: path.join(SHOTS, name), timeout: 180000 }); console.log(`    screenshot ${name}`); };
const FIXES = path.join(ROOT, 'plans', 'chapter3', 'fixes-1205'); // owner 2026-12-05's fixes: the pictures go with the plan
const shotTo = async (page, name) => { const fs = await import('node:fs'); fs.mkdirSync(FIXES, { recursive: true }); await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren()); await page.screenshot({ path: path.join(FIXES, name), timeout: 180000 }); console.log(`    screenshot plans/chapter3/fixes-1205/${name}`); };
const frames = (page, n = 3) => page.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const team = page => page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = [S.makeCreature('scalewing', 30), S.makeCreature('sproutle', 30), S.makeCreature('boomwing', 30)]; });
const put = (page, x, y, z, yaw = 0, pitch = -0.1) => page.evaluate(([x, y, z, yaw, pitch]) => { const p = window.pokecraft.player; p.pos.set(x, y, z); p.vel.set(0, 0, 0); p.yaw = yaw; p.pitch = pitch; }, [x, y, z, yaw, pitch]);
const be = page => page.evaluate(() => window.pokecraft.being.info());
const need = page => page.evaluate(() => {
  const g = window.pokecraft, i = g.gymLive.of('part:wobble').info(), c = document.getElementById('need'), card = !!c && !c.classList.contains('hidden');
  return { needAt: i.needAt, needs: i.needs, needHas: i.needHas, card, badge: card && !!c.querySelector('.need-badge svg'), text: card ? c.querySelector('.need-text').textContent : '',
    lit: card ? [...c.querySelectorAll('.need-mon.can span')].map(e => e.textContent).join() : '', next: card ? c.querySelector('.need-mon.next span')?.textContent ?? '' : '',
    act: g.touch?.cur?.().act.label ?? document.getElementById('btn-act')?.textContent.trim(), tries: i.needTries, prompt: document.getElementById('prompt')?.textContent ?? '' };
});
// walk into a place's box `n` times (from far away: owner 2026-12-05, a try counts only from at least 4 blocks outside it), so the place counts n tries
const tries = async (page, at, n, from = [60.5, 11, 60.5]) => { for (let i = 0; i < n; i++) { await put(page, ...from); await frames(page, 2); await put(page, ...at); await frames(page, 3); } };
const poll = (page, fn) => page.evaluate(src => new Promise(res => { const f = new Function('g', 'return ' + src), t0 = performance.now(); const go = () => { const g = window.pokecraft; let v = null; try { v = f(g); } catch { v = null; } if (v || performance.now() - t0 > 200000) res(v); else requestAnimationFrame(go); }; go(); }), fn);
const toastLike = (page, re) => page.evaluate(src => new Promise(res => { const r = new RegExp(src, 'i'), t0 = performance.now(), seen = []; const go = () => { const s = [...(window.pokecraft.ui.toastBox?.children || [])].map(e => e.textContent).join(' | '); if (s && !seen.includes(s)) seen.push(s); if (r.test(s) || performance.now() - t0 > 60000) res(seen.join(' | ')); else requestAnimationFrame(go); }; go(); }), re.source); // (waits for a line: the slow test browser may need a while)
const toasts = page => page.evaluate(() => [...(window.pokecraft.ui.toastBox?.children || [])].map(e => e.textContent).join(' | '));
// B1: the Burrow Run's skilled player through the game's loop (key events: at each face look for the worm's earth, E when the button
// says Dig!, W along the way; into the den). Used by the parts burrow and burrowend.
const burrowKeys = (page, route, faces, fresh, stopAt) => page.evaluate(async ([route, faces, fresh, stopAt]) => {
  const g = window.pokecraft, p = g.player, R = g.world.trials.burrow, W = g.world.burrow, cells = W.cells;
  const key = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
  const st = window.__bw ??= {};
  if (fresh) { R.reset(); p.pos.set(cells[0].x + 0.5, W.g + 1, cells[0].z + 1.45); p.vel.set(0, 0, 0); Object.assign(st, { i: -1, forks: 0, aimed: null, c0: R.counts.caught ?? 0 }); }
  return await new Promise(res => {
    const t0 = performance.now();
    const go = () => {
      const done = r => { key('KeyW', false); res({ ...r, forks: st.forks, i: st.i }); };
      if ((R.counts.caught ?? 0) > st.c0) return done({ caught: R.lastCaught });
      if (R.reached && R.inRoom(p.pos)) return done({ room: true });
      if (performance.now() - t0 > 400000) return done({ timeout: true });
      const here = st.i >= 0 ? route[st.i] : null, nxt = route[st.i + 1], c = here != null ? cells[here] : null, d = c ? Math.hypot(p.pos.x - c.x - 0.5, p.pos.z - c.z - 0.5) : 0;
      if (nxt == null) { p.yaw = Math.atan2(-(W.chest[0] + 0.5 - p.pos.x), -(W.chest[1] + 1.5 - p.pos.z)); key('KeyW', true); return requestAnimationFrame(go); }
      if (R.cells[nxt].open != null) { const n = cells[nxt]; p.yaw = Math.atan2(-(n.x + 0.5 - p.pos.x), -(n.z + 0.5 - p.pos.z)); key('KeyW', true); if (Math.hypot(p.pos.x - n.x - 0.5, p.pos.z - n.z - 0.5) < 0.3) st.i++; return requestAnimationFrame(go); }
      if (c && d >= 0.25) { p.yaw = Math.atan2(-(c.x + 0.5 - p.pos.x), -(c.z + 0.5 - p.pos.z)); key('KeyW', true); return requestAnimationFrame(go); }
      key('KeyW', false);
      const fork = c && c.kids.length > 1, f = faces[st.i + 1];
      if (fork && stopAt && st.forks + 1 === stopAt) { p.lookAt({ x: f[0], y: f[1] + 0.1, z: f[2] }); return done({ fork: here }); }
      p.lookAt({ x: f[0], y: f[1], z: f[2] });
      if (g.touch?.cur?.().act.label === 'Dig!' && st.aimed === nxt) { key('KeyE', true); key('KeyE', false); if (fork) st.forks++; st.aimed = null; } else st.aimed = nxt;
      requestAnimationFrame(go);
    };
    go();
  });
}, [route, faces, fresh, stopAt]);

export default async function ({ browser, base, t }) {
  if (want('data')) {
    await import('../wobblenode.mjs'); // (registers 'three' for Node)
    const C = await import('../../src/creatureways.js'), S = await import('../../src/species.js'), P = await import('../../src/abilityplaces.js');
    const W = await import('../../src/wayland.js'), G = await import('../../src/groundrules.js');
    const b = id => C.bodyOf(id, S.SPECIES[id]);
    const bw = b('boomwing'), sw = b('scalewing'), sp = b('sproutle'), td = b('tidalord'), bt = b('beetlet'), vw = b('voltwing');
    t.ok(bw.fly && sw.fly && !sw.climb && sp.climb && !sp.fly && td.swim && !td.fly && bt.fly && bt.climb && !vw.fly, `bodies come from abilities: Boomwing and Scalewing fly, Sproutle climbs, Tidalord swims, Beetlet flies and climbs, Voltwing (small wings, Electric) walks`);
    t.ok(b('bubbuck').swim && b(Object.keys(S.SPECIES).find(k => S.SPECIES[k].type === 'bubble')).fly, 'Swim: Water and Bubble creatures; Bubble also flies (it settles onto water and dives)');
    const place = W.NEED_PLACES.find(q => q.id === 'driptower'), at = P.placeAt(W.NEED_PLACES, { x: W.SHAFT.x + 0.5, y: W.SHAFT.floor, z: W.SHAFT.z + 3 }), off = P.placeAt(W.NEED_PLACES, { x: 60, y: 11, z: 60 });
    const n1 = P.needOf(at, sw.abilities, [sw.abilities, sp.abilities, bw.abilities]), n2 = P.needOf(at, sp.abilities, []), n3 = P.needOf(at, [], [sw.abilities, bw.abilities]);
    t.ok(place.needs === 'climb' && at === place && !off && !n1.has && n1.who.join() === '1' && P.swapTo(n1, 2, 3) === 1 && P.swapTo(n1, null, 3) === 1 && n2.has && !n3.who.length && P.swapTo(n3, 0, 2) === null,
      `a place is one data entry (the Drip Tower needs ${place.needs}); Scalewing: not it, Sproutle lit, Swap goes straight to Sproutle; nobody: no shortcut`);
    // owner 2026-12-05 ("the rule for showing these should be stricter"): only real tries count
    const PL = W.NEED_PLACES, inside = { x: W.SHAFT.x + 0.5, y: W.SHAFT.floor, z: W.SHAFT.z + 3 }, far = { x: 60, y: 11, z: 60 };
    const edge = { x: place.box.x1 + 2, y: place.box.y0, z: (place.box.z0 + place.box.z1) / 2 };
    const h = new P.NeedHints(), seen = [];
    for (let i = 0; i < 3; i++) { h.step(null, false, 0.1, far, PL); h.step(place, false, 0.1, inside, PL); seen.push(h.shown(place.id)); }
    const h2 = new P.NeedHints(); h2.step(place, false, 0.1, inside, PL); for (let i = 0; i < 1000; i++) h2.step(place, false, 0.1, inside, PL);
    const h4 = new P.NeedHints(); for (let i = 0; i < 6; i++) { h4.step(null, false, 0.1, edge, PL); h4.step(place, false, 0.1, inside, PL); }
    const h5 = new P.NeedHints(); h5.step(place, false, 0.1, inside, PL); let pr = 0; for (let i = 0; i < 10; i++) { pr += h5.press(place, false) ? 1 : 0; h5.step(place, false, 0.1, inside, PL); } h5.step(place, false, P.HINT.gap, inside, PL); pr += h5.press(place, false) ? 1 : 0;
    const h3 = new P.NeedHints(); for (let i = 0; i < 3; i++) { h3.step(null, true, 0.1, far, PL); h3.step(place, true, 0.1, inside, PL); h3.press(place, true); }
    const h6 = new P.NeedHints(); h6.step(place, false, 0.1, inside, PL); for (let i = 0; i < 70; i++) h6.step(place, false, 0.1, inside, PL);
    t.ok(seen.join() === 'false,false,true' && h2.tries(place.id) === 1 && h4.tries(place.id) === 1 && pr === 2 && h5.tries(place.id) === 3 && !h3.shown(place.id) && h6.folded(),
      `the hint only after real tries: walking in from away 3 times (${seen}); staying ${100} s is one try (${h2.tries(place.id)}); hovering at its edge in and out 6 times is one (${h4.tries(place.id)}); mashing the button is one a ${P.HINT.gap} s (${pr} of 11 presses); never while you can (${h3.tries(place.id)}); the card folds after ${P.HINT.fold} s`);
    const E = await (await import('../wobblenode.mjs')).wobbleEnv(), ids = E.w.needPlaces.map(q => `${q.id}:${q.needs}`).join();
    const ceil = E.w.flyCeiling, tops = E.w.spots.map(q => `${q.id} ${q.top}`).join(', ');
    t.ok(ids === 'sluice:swim,driptower:climb,mound1:dig,mound5:dig,mound6:dig,cave1:push,digpatch:dig,garden:push,thicket1:burn,icehut1:burn,icehut2:burn,rapids1:freeze,tunnel:burn,falls:freeze,cracked1:squeeze,pencil1:pass,pencil2:pass,run:squeeze,smudge:pass,skybridge:zap,tumble1:sprint,tumblerun:sprint,sparkcoil:zap,sparklane:sprint,bud1:heal,sunsteps:heal,hut1:sneak,lanternwalk:sneak,echo1:sense,echopath:sense,pen1:lift,glassmaze:lift,clockspan:rewind,clockbridge:rewind,burrow:charm,goatlane:charm,burrowrun:dig,hurtgiant:heal,icefort:burn,inkmarsh:heal,crag1:climb,cloud1:fly,cloud4:fly,hills-dig:dig,hills-push:push,hills-climb:climb,hills-zap:zap' && ceil === 26 && W.SHAFT.roof + 1 > ceil && E.w.spots.every(q => q.kind === 'crag' ? q.top > ceil + 1 : q.top <= ceil && q.top - (q.ground + 1) > 2.3),
      `places: ${ids}; one cloud ceiling for wings at ${ceil} (owner 2026-11-14): the crags' tops and the tower's roof (${W.SHAFT.roof + 1}) above it, the clouds under it and over a jump (${tops})`);
    const TH = await import('../../src/things.js'), K = await import('../../src/earthworks.js'), A = await import('../../src/abilities.js');
    const kinds = Object.entries(TH.THINGS).map(([k, v]) => `${k}:${v.needs}/${v.how}`).join(' ');
    const c1 = K.keyCandidates([[3, 3, 4]]).length, c2 = K.keyCandidates([[3, 3, 1]]).length, worst = Math.max(...Array.from({ length: 49 }, (_, i) => K.keyCandidates([[0, 0, K.warmth(0, 0, i % 7, Math.floor(i / 7))]]).length));
    t.ok(Object.entries(TH.THINGS).every(([k, v]) => A.ABILITIES[v.needs] && (v.why || ['water', 'ice', 'ground'].includes(k)) && (v.how === 'walk' || v.word)) && c1 === 0 && c2 === 8 && worst === 33,
      `things an ability acts on (things.js): ${kinds}; every one says why (but plain water, ice and ground: owner 2026-11-29); the Warm-or-Cold Dig: a cold hole in the middle leaves ${c1} squares, a red one ${c2}, a cold corner hole ${worst} (of 49)`);
    { // Sneak and Sense (sneaksense.js): the watcher's rule, the echo's light, the hush stones' ways
      const SS = await import('../../src/sneaksense.js'), { Watcher } = await import('../../src/sneak.js');
      const R = Object.assign(Object.create(SS.SneakSenseRun.prototype), { w: { isSolid: () => false }, speed: 0 });
      const wt = Object.assign(new Watcher({ id: 'w', path: [[0.5, 0.5]], range: 8, angle: SS.SNEAK.angle, y: 0 }), { heading: 0 });
      const at = (x, z, speed, sneaky) => { R.speed = speed; return R.seen(wt, { pos: { x, y: 0, z } }, sneaky) ?? 'unseen'; };
      const rule = [at(0.5, 5, 7, true), at(0.5, 2.2, 7, true), at(0.5, 5, 9.5, true), at(0.5, 5, 7, false), at(4.5, 2, 7, false), at(0.5, -3, 9.5, false)].join();
      const runE = Object.assign(Object.create(SS.SneakSenseRun.prototype), { t: 0, echo: { x: 0, y: 0, z: 0, t: 0 } });
      const lit = [[0.05, 3], [0.2, 3], [1.0, 8], [1.4, 3], [1.6, 3], [0.2, 10]].map(([t, d]) => { runE.t = t; return runE.lit(d, 0, 0).toFixed(1); }).join();
      const plans = SS.ECHOES.map(e => [0, 1, 2, 3, 4].map(seed => { const st = SS.hushPlan(e, seed), I = SS.isletOf(e), L = SS.landingOf(e); const k = new Set(st.map(s => s.x + ',' + s.z)); const nb = s => [[2, 0], [-2, 0], [0, 2], [0, -2]].filter(([dx, dz]) => k.has((s.x + dx) + ',' + (s.z + dz))).length;
        return st[0].x === L.x1 + 1 && st[0].z <= L.z1 && st[0].z + 1 >= L.z0 && st[st.length - 1].x + 2 === I.x0 && st.every((s, i) => i === 0 || Math.abs(s.x - st[i - 1].x) + Math.abs(s.z - st[i - 1].z) === 2) && st.every(s => nb(s) <= 2) && new Set(st.map(s => s.z)).size > 1; }).every(Boolean));
      t.ok(rule === 'squint,seen,seen,seen,unseen,unseen' && lit === '0.0,1.0,1.0,0.2,0.0,0.0' && plans.every(Boolean), `Sneak: in a watcher's light a sneaker walking is only squinted at, close or running it is seen, anyone else is seen, out of the light nobody (${rule}); Sense: a stone lights when the ring reaches it and fades out by ${SS.ECHO.show} s (${lit}); every hush way goes from its landing to its islet one stone at a time, never side by side, and turns (${plans})`);
    }
    { // Lift and Rewind (liftrewind.js): the maze's shutters, a clockwork hand, a float stone never solid
      const LR = await import('../../src/liftrewind.js'), M = LR.MAZE;
      const P0 = M.shutters[0].phase, open = [0, 1.25, 1.6, 3.2].map(u => LR.shutterOpen(0, u - P0 + 3.4).toFixed(2)).join(), leads = [0, 1, 2, 3, 4].map(LR.plankLead).join();
      const E2 = await (await import('../wobblenode.mjs')).wobbleEnv(), Rn = new (await import('../../src/wayland.js')).Trials(E2.w).liftrewind;
      const C = Rn.clocks.find(q => q.c.id === 'clockbridge0'); C.state = 'down'; C.last = Rn.t;
      const d0 = Rn.dial(C).look; Rn.t += 1; const d1 = Rn.dial(C); Rn.t += 2.1; const d2 = Rn.dial(C).look;
      const solid = Rn.stones.every(S => !E2.w.get(Math.floor(S.pos.x), Math.floor(S.pos.y), Math.floor(S.pos.z)));
      t.ok(open === '1.00,0.83,0.00,0.33' && leads === '0,1.5,2.5,1,0.5' && d0 === 'ghost' && Math.abs(d1.u - 1 / 3) < 1e-9 && d2 === 'late' && solid && M.path.length === 14,
        `Lift: the maze's shutters open / shutting / shut / opening (${open}), a float stone is no block (${solid}); Rewind: the bridge's planks fall at ${leads} s, a fallen plank's dial is pale (${d0}), a third round after 1 s (${d1.u.toFixed(2)}), too late after 3 s (${d2})`);
    }
    { // Charm (charm.js): a look's timing, a fake, one heart a look, cross = hearts gone + one more to fill, the world heals
      const CH = await import('../../src/charm.js'), E3 = await (await import('../wobblenode.mjs')).wobbleEnv(), Rn = new (await import('../../src/wayland.js')).Trials(E3.w).charm;
      const Q = Rn.grumps.find(q => q.g.id === 'goatlane-middle'), m = Q.m, ab = ['charm'];
      const pl = { pos: { x: Q.g.x + 2.2, y: Q.g.y, z: Q.g.z } };
      // (B3: the lane's goats run on the lane's own clock, Rn.tq(Q); `adv` moves both clocks)
      const adv = u => { Rn.t += u; if (Q.H) Q.H.t += u; }, T = () => Rn.tq(Q);
      Rn.step(pl, 0.01); Q.ph = { kind: 'glance', t0: T(), t1: T() + 2 * m.turn + m.hold, side: 1 }; Q.charmed = false;
      const looks = [0.1, 0.24, 0.5, m.turn + m.hold + 0.02, m.turn + m.hold + 0.1].map(u => Rn.lookAt(Q, T() + u).toFixed(2)).join();
      const fk = { kind: 'fake', t0: T(), t1: T() + 1 }, Qf = { ...Q, ph: fk }, fakes = [0.1, 0.3, 0.5].map(u => Rn.lookAt(Qf, T() + u).toFixed(2)).join();
      adv(0.5); const on = Rn.onYou(Q), first = Rn.act({ target: Q }), h1 = Q.hearts; adv(0.1); Rn.act({ target: Q }); const guard = Q.hearts; adv(0.2); Rn.act({ target: Q });
      const crossed = [Q.hearts, Rn.need(Q), Q.ph.kind].join();
      Rn.step({ pos: { x: 60, y: 11, z: 60 } }, 0.1); const healed = [Q.hearts, Rn.need(Q), Q.state].join();
      t.ok(looks === '0.40,0.96,1.00,0.92,0.60' && fakes === '0.40,0.55,0.55' && on && first && h1 === 1 && guard === 1 && crossed === '0,4,sulk' && healed === '0,3,block' && !Rn.aimedRay({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, []) && CH.MOODS.big.need === 4,
        `Charm: a look turns in ${m.turn} s and holds ${m.hold} s (${looks}), a fake stops at ${CH.FAKE.part} with shut eyes (${fakes}); a charm while its eyes are on you = a heart (${h1}), a double tap counts once (${guard}), a second press in the same look = cross: hearts gone, one more to fill, a sulk (${crossed}); far away it is grumpy again (${healed}); needs ${Object.entries(CH.MOODS).map(([k, v]) => k + ' ' + v.need).join(', ')}`);
    }
    { // owner 2026-12-05: the big button's one aim rule (src/aimrule.js, tests/aimcheck.mjs)
      const { problems, out: o } = await (await import('../aimcheck.mjs')).runAim();
      t.ok(!problems.length, `the aim rule: Cerebrix ${o['maze.dist']} from the Glass Maze's stone, looking 0.75 to its side (the old ray missed: ${o['maze.oldRayMissed']}) = ${o['maze.rough']}, looking away = ${o['maze.away']}, further back = ${o['maze.far']}; a Sound creature = ${o.sound}; Quiltbun at a wilted sunflower's stem = ${o.stem} (the old head-only ray missed: ${o['stem.oldRayMissed']}), its leaves = ${o.leaves}, the grass = ${o.ground}; two things side by side: always ${o.twoThings} ${problems.join('; ')}`);
    }
    t.ok(G.BRIGHT.slice().sort().join() === 'atlantis,cosmic,electric,fire,light,rainbow' && G.KEEN.join() === 'ghost,ninja', `Glowcap Caves: the glowing types are the Glow ability's (${G.BRIGHT}); Ghost / Ninja still sense (${G.KEEN})`);
  }

  if (want('bots')) {
    const { runTower, runSluice, runSpots, runCurrents, runDig, runPush, runBurn, runFreeze, runSqueeze, runPass, runZap, runSprint, runHeal, runSneak, runSense, runLift, runRewind, runCharm, runBurrow, runGiant, runMarsh } = await import('../waysbots.mjs');
    { const gi = await runGiant(), ma = await runMarsh(), g2 = (o, k) => `${o[k + '@60'].wins}/${o[k + '@60'].of} · ${o[k + '@20'].wins}/${o[k + '@20'].of}`, G = gi.out, M = ma.out;
      t.ok(!gi.problems.length, `the Hurt Giant (Heal), 60 · 20 fps: skilled ${g2(G, 'giant.skilled')} (${G['giant.skilled@60'].times.split(' ')[0]} s), Bitesize ${g2(G, 'giant.food')}, Twinklet ${g2(G, 'giant.pixie')}, Sproutle ${g2(G, 'giant.grass')}, a kid 0.3 s late ${g2(G, 'giant.kid')}; standing mashing ${g2(G, 'giant.stand')}, healing without minding the ring ${g2(G, 'giant.noDodge')}, circling mashing ${g2(G, 'giant.circle')}, 0.7 s late ${g2(G, 'giant.slow')}; to the fort without Heal: walking ${g2(G, 'giant.walker')}, flying ${g2(G, 'giant.flier')}, swimming ${g2(G, 'giant.swimmer')}, a climbing flier ${g2(G, 'giant.climber')}, freezing ${g2(G, 'giant.freezer')}, jumping ${g2(G, 'giant.parkour')}, on foot ${g2(G, 'giant.onFoot')} ${gi.problems.join('; ')}`);
      t.ok(!ma.problems.length, `the Ink Marsh (Heal), 60 · 20 fps: skilled ${g2(M, 'marsh.skilled')} (${M['marsh.skilled@60'].times.split(' ')[0]} s), Bitesize ${g2(M, 'marsh.food')}, Twinklet ${g2(M, 'marsh.pixie')}, Sproutle ${g2(M, 'marsh.grass')}, a kid 0.35 s late ${g2(M, 'marsh.kid')}, healing whenever it can ${g2(M, 'marsh.early')}; healing at the eyes ${g2(M, 'marsh.late')}, only at the start ${g2(M, 'marsh.start')}, never minding the geysers ${g2(M, 'marsh.noDodge')}, waiting too long ${g2(M, 'marsh.dawdle')}; without Heal: walking ${g2(M, 'marsh.walker')}, flying ${g2(M, 'marsh.flier')}, sprinting ${g2(M, 'marsh.sprinter')}, swimming ${g2(M, 'marsh.swimmer')}, climbing ${g2(M, 'marsh.climber')}, on foot ${g2(M, 'marsh.onFoot')} ${ma.problems.join('; ')}`); }
    { const br = await runBurrow(), o = br.out, g10 = k => `${o[k + '@60'].wins}/${o[k + '@60'].of} · ${o[k + '@20'].wins}/${o[k + '@20'].of}`;
      t.ok(!br.problems.length, `the Burrow Run (Dig), 60 · 20 fps (forks ${o['burrowrun.forks']}): digging where the worm is at each fork ${g10('burrowrun.skilled')} (${o['burrowrun.skilled@60'].times.split(' ')[0]} s), Pebblor ${g10('burrowrun.pebblor')}, a Pirate ${g10('burrowrun.pirate')}, a winged Dig guardian ${g10('burrowrun.wingDig')}, a kid 0.35 s late at every dig and a bit off ${g10('burrowrun.kid')}; digging once and walking on ${g10('burrowrun.once')}, always straight on ${g10('burrowrun.mash')}, toward the chest ${g10('burrowrun.toward')}, a random face ${g10('burrowrun.random')}, spinning round pressing ${g10('burrowrun.spin')}, 2 s at each fork ${g10('burrowrun.slow')}, standing outside ${g10('burrowrun.stand')}; without Dig (Snugbun, Sproutle, Scalewing, Woolumph, Ampup, on foot) ${['healer', 'climber', 'flier', 'pusher', 'zapper', 'onFoot'].map(k => g10('burrowrun.' + k)).join(', ')} ${br.problems.join('; ')}`); }
    { const ch = await runCharm(), g9 = (o, k) => `${o[k + '@60'].wins}/${o[k + '@60'].of} · ${o[k + '@20'].wins}/${o[k + '@20'].of}`;
      const in9 = (o, re) => [...new Set(Object.entries(o).filter(([k, v]) => re.test(k) && v !== false && v !== true).map(([k]) => k.split('.')[1].split('@')[0]))].join(', ');
      t.ok(!ch.problems.length, `Charm, 60 · 20 fps: past the mole, the hedgehog and the goat in their doors: ${in9(ch.out, /^(burrow|leafhut|goatshed)\./)} only (mashing never), every chest sealed behind them (${['burrow', 'leafhut', 'goatshed', 'goatlane'].map(k => ch.out[k + '.sealed']).join()}); the Goat Lane: pressing when the eyes glow ${g9(ch.out, 'lane.skilled')} (${ch.out['lane.skilled@60'].times} s), Bitesize ${g9(ch.out, 'lane.food')}, Twinklet ${g9(ch.out, 'lane.pixie')}, a kid 0.35-0.45 s late ${g9(ch.out, 'lane.kid')}, 0.8 s late ${g9(ch.out, 'lane.slow')}, pressing at every turn ${g9(ch.out, 'lane.turn')}, while it turns ${g9(ch.out, 'lane.eager')}, mashing ${g9(ch.out, 'lane.mash')}, at random ${g9(ch.out, 'lane.random')}, without Charm ${g9(ch.out, 'lane.grower')} / ${g9(ch.out, 'lane.flier')} / ${g9(ch.out, 'lane.climber')} / ${g9(ch.out, 'lane.onFoot')} ${ch.problems.join('; ')}`); }
    { const lf = await runLift(), rw = await runRewind(), g8 = (o, k) => `${o[k + '@60'].wins}/${o[k + '@60'].of} · ${o[k + '@20'].wins}/${o[k + '@20'].of}`;
      const in8 = (o, re) => [...new Set(Object.entries(o).filter(([k, v]) => re.test(k) && v === true).map(([k]) => k.split('.')[1].split('@')[0]))].join(', ');
      t.ok(!lf.problems.length, `Lift, 60 · 20 fps: the stone into its bowl at the pens and the ice shelf: ${in8(lf.out, /^(pen|iceshelf)/)} only; the Glass Maze: cell by cell, waiting for the shutters ${g8(lf.out, 'maze.skilled')} (${lf.out['maze.skilled@60'].times} s), Zorbit ${g8(lf.out, 'maze.alien')}, a kid a bit late and off ${g8(lf.out, 'maze.kid')}, never waiting ${g8(lf.out, 'maze.noWait')}, straight at the cup ${g8(lf.out, 'maze.straight')}, cutting corners ${g8(lf.out, 'maze.cut')}, without Lift ${g8(lf.out, 'maze.timer')} / ${g8(lf.out, 'maze.flier')} / ${g8(lf.out, 'maze.onFoot')} ${lf.problems.join('; ')}`);
      t.ok(!rw.problems.length, `Rewind, 60 · 20 fps: into the clock huts: ${in8(rw.out, /^clockhut/)} only; across the clock plank: ${in8(rw.out, /^clockspan/)} only; the Clock Bridge: turning each back and reading the hands ${g8(rw.out, 'bridge.skilled')} (${rw.out['bridge.skilled@60'].times.split(' ')[0]} s), Pendulo ${g8(rw.out, 'bridge.time2')}, a kid 0.35-0.55 s late ${g8(rw.out, 'bridge.kid')}, walking on ${g8(rw.out, 'bridge.walk')}, only the plank in front ${g8(rw.out, 'bridge.near')}, for 3.5 s then running ${g8(rw.out, 'bridge.burst')}, never waiting ${g8(rw.out, 'bridge.careless')}, a sprinter ${g8(rw.out, 'bridge.sprinter')}, without Rewind ${g8(rw.out, 'bridge.lifter')} / ${g8(rw.out, 'bridge.flier')} / ${g8(rw.out, 'bridge.onFoot')} ${rw.problems.join('; ')}`); }
    { const sn = await runSneak(), se = await runSense(), g7 = (o, k) => `${o[k + '@60'].wins}/${o[k + '@60'].of} · ${o[k + '@20'].wins}/${o[k + '@20'].of}`;
      const in7 = (o, re) => [...new Set(Object.entries(o).filter(([k, v]) => re.test(k) && v === true).map(([k]) => k.split('.')[1].split('@')[0]))].join(', ');
      t.ok(!sn.problems.length, `Sneak, 60 · 20 fps: to the watch huts' chests: ${in7(sn.out, /^hut/)} only (running ${sn.out['hut1.camoRun@60']}); the Lantern Walk: following and stepping back ${g7(sn.out, 'walk.skilled')} (${sn.out['walk.skilled@60'].times} s), Hushcoon ${g7(sn.out, 'walk.ninja')}, Antsy ${g7(sn.out, 'walk.tiny')}, a kid 0.45 s late ${g7(sn.out, 'walk.kid')}, always close ${g7(sn.out, 'walk.close')}, always back ${g7(sn.out, 'walk.far')}, in between ${g7(sn.out, 'walk.between')}, 0.95 s late ${g7(sn.out, 'walk.slow')}, without Sneak ${g7(sn.out, 'walk.mind')} / ${g7(sn.out, 'walk.flier')} / ${g7(sn.out, 'walk.climber')} / ${g7(sn.out, 'walk.onFoot')} ${sn.problems.join('; ')}`);
      t.ok(!se.problems.length, `Sense, 60 · 20 fps: the hush bridges: echo and remember ${g7(se.out, 'echo1.skilled')}, without Sense ${g7(se.out, 'echo1.camo')} / ${g7(se.out, 'echo1.flier')} (the Practice Book keeps one hush bridge); the lost Echobat: ${g7(se.out, 'lost.skilled')}, guessing ${g7(se.out, 'lost.guess')}; the Echo Path: echo, remember, keep moving ${g7(se.out, 'echopath.skilled')} (${se.out['echopath.skilled@60'].times} s), Echobat ${g7(se.out, 'echopath.sound')}, remembering but never pacing ${g7(se.out, 'echopath.kid')}, walking only while it glows ${g7(se.out, 'echopath.seeOnly')}, one echo and straight on ${g7(se.out, 'echopath.naive')}, guessing without Sense ${g7(se.out, 'echopath.camo')} / ${g7(se.out, 'echopath.flier')} / ${g7(se.out, 'echopath.climber')} / ${g7(se.out, 'echopath.onFoot')} ${se.problems.join('; ')}`); }
    { const he = await runHeal(), g6 = (o, k) => `${o[k + '@60'].wins}/${o[k + '@60'].of} · ${o[k + '@20'].wins}/${o[k + '@20'].of}`;
      const in6 = (o, re) => [...new Set(Object.entries(o).filter(([k, v]) => re.test(k) && v).map(([k]) => k.split('.')[1].split('@')[0]))].join(', ');
      t.ok(!he.problems.length, `Heal, 60 · 20 fps: into the bud huts and the hollow tree: ${in6(he.out, /^(bud|hollow)/)} only; the Sunflower Steps: healing the next one when level with it ${g6(he.out, 'steps.skilled')} (${he.out['steps.skilled@60'].times.split(' ')[0]} s), Bitesize ${g6(he.out, 'steps.food')}, Twinklet flying ${g6(he.out, 'steps.pixie')}, a bit late ${g6(he.out, 'steps.late')}, as soon as it can ${g6(he.out, 'steps.eager')} / ${g6(he.out, 'steps.pixieEager')}, from the top ${g6(he.out, 'steps.top')}, while its head glows ${g6(he.out, 'steps.glow')} / at its last glowing moment ${g6(he.out, 'steps.glowLast')} / Twinklet ${g6(he.out, 'steps.glowPixie')}, Sproutle (Grass heals) ${g6(he.out, 'steps.grass')}, the glow agrees with the heal ${he.out['steps.glowAgrees']}, without Heal ${g6(he.out, 'steps.climber')} / ${g6(he.out, 'steps.flier')} / ${g6(he.out, 'steps.sprinter')} ${he.problems.join('; ')}`); }
    { const za = await runZap(), sr = await runSprint(), g5 = (o, k) => `${o[k + '@60'].wins}/${o[k + '@60'].of} · ${o[k + '@20'].wins}/${o[k + '@20'].of}`;
      const in5 = (o, re) => [...new Set(Object.entries(o).filter(([k, v]) => re.test(k) && v).map(([k]) => k.split('.')[1].split('@')[0]))].join(', ');
      t.ok(!za.problems.length, `Zap, 60 · 20 fps: into the shed: ${in5(za.out, /^shed/)} only; up the fan: ${in5(za.out, /^fan/)} only; across the sky bridge: ${in5(za.out, /^skybridge/)} only; the Spark Gate: zap + swap + sprint ${g5(za.out, 'gate.skilled')} (${za.out['gate.skilled@60'].times} s), Metal + Parkour ${g5(za.out, 'gate.parkour')}, swapping 0.4 s late ${g5(za.out, 'gate.late')}, 1 s late ${g5(za.out, 'gate.slow')}, walking ${g5(za.out, 'gate.walk')}, the zapper alone ${g5(za.out, 'gate.zapperOnly')}, the sprinter alone ${g5(za.out, 'gate.sprinterOnly')}, zap + flier ${g5(za.out, 'gate.zapFlier')} ${za.problems.join('; ')}`);
      t.ok(!sr.problems.length, `Sprint, 60 · 20 fps: across the tumble bridge: ${in5(sr.out, /^tumble1/)} only; into the slam huts: ${in5(sr.out, /^slam/)} only; the Tumble Run: skilled ${g5(sr.out, 'tumblerun.skilled')} (${sr.out['tumblerun.skilled@60'].times} s), Tightropa ${g5(sr.out, 'tumblerun.parkour')}, a kid jumping 4.5 before each hurdle ${g5(sr.out, 'tumblerun.kid')}, never jumping ${g5(sr.out, 'tumblerun.noJump')}, bunny-hopping ${g5(sr.out, 'tumblerun.hop')}, jumping at the hurdle ${g5(sr.out, 'tumblerun.late')}, far too soon ${g5(sr.out, 'tumblerun.early')}, without Sprint ${g5(sr.out, 'tumblerun.runner')} / ${g5(sr.out, 'tumblerun.flier')} / ${g5(sr.out, 'tumblerun.climber')} ${sr.problems.join('; ')}`); }
    const sq = await runSqueeze(), pa = await runPass(), g3 = (o, k) => `${o[k + '@60'].wins}/${o[k + '@60'].of} · ${o[k + '@20'].wins}/${o[k + '@20'].of}`;
    const in3 = (o, re) => [...new Set(Object.entries(o).filter(([k, v]) => re.test(k) && v).map(([k]) => k.split('.')[1].split('@')[0]))].join(', ');
    t.ok(!sq.problems.length, `Squeeze, 60 · 20 fps: into the cracked rocks: ${in3(sq.out, /^cracked/)} only; the Boulder Run: hiding in the cracks ${g3(sq.out, 'run.skilled')} (${sq.out['run.skilled@60'].times} s), Wobblock ${g3(sq.out, 'run.slime')}, straight up ${g3(sq.out, 'run.naive')}, without Squeeze ${g3(sq.out, 'run.ghost')} / ${g3(sq.out, 'run.climber')} / ${g3(sq.out, 'run.flier')} ${sq.problems.join('; ')}`);
    t.ok(!pa.problems.length, `Pass through, 60 · 20 fps: into the pencil houses: ${in3(pa.out, /^pencil/)} only; the Sliding Smudge: drifting with the patch ${g3(pa.out, 'smudge.skilled')} (${pa.out['smudge.skilled@60'].times} s), Wispurr ${g3(pa.out, 'smudge.ghost')}, straight in ${g3(pa.out, 'smudge.naive')}, without Pass ${g3(pa.out, 'smudge.squeezer')} / ${g3(pa.out, 'smudge.flier')} ${pa.problems.join('; ')}`);
    const bu = await runBurn(), fr = await runFreeze(), g2 = (o, k) => `${o[k + '@60'].wins}/${o[k + '@60'].of} · ${o[k + '@20'].wins}/${o[k + '@20'].of}`;
    const in2 = (o, re) => [...new Set(Object.entries(o).filter(([k, v]) => re.test(k) && v).map(([k]) => k.split('.')[1].split('@')[0]))].join(', ');
    t.ok(!bu.problems.length, `Burn, 60 · 20 fps: into the thickets and ice huts: ${in2(bu.out, /^(thicket|icehut)/)} only; the Windy Bramble Tunnel: lit as the windsock swings in ${g2(bu.out, 'tunnel.skilled')} (${bu.out['tunnel.skilled@60'].times} s), lit at once ${g2(bu.out, 'tunnel.naive')}, without Burn ${g2(bu.out, 'tunnel.freezer')} / ${g2(bu.out, 'tunnel.climber')} ${bu.problems.join('; ')}`);
    t.ok(!fr.problems.length, `Freeze, 60 · 20 fps: up the rapids: ${in2(fr.out, /^rapids/)} only (${fr.out['rapids1.freezer@60']} s); the Frozen Falls: freeze + swap + climb ${g2(fr.out, 'falls.skilled')} (${fr.out['falls.skilled@60'].times} s), a Bug ${g2(fr.out, 'falls.bug')}, waiting 4 s ${g2(fr.out, 'falls.slow')}, only the freezer ${g2(fr.out, 'falls.freezerOnly')}, only the climber ${g2(fr.out, 'falls.climberOnly')}, flier ${g2(fr.out, 'falls.flier')}, swimmer ${g2(fr.out, 'falls.swimmer')} ${fr.problems.join('; ')}`);
    const dg = await runDig({ tries: 12 }), pu = await runPush(), d = (o, k) => `${o[k + '@60'].wins}/${o[k + '@60'].of} · ${o[k + '@20'].wins}/${o[k + '@20'].of}`;
    const ok = (o, re) => [...new Set(Object.entries(o).filter(([k, v]) => re.test(k) && v).map(([k]) => k.split('.')[1].split('@')[0]))].join(', ');
    t.ok(!dg.problems.length, `Dig, 60 · 20 fps: the mounds' chests seen by ${ok(dg.out, /^mound/)} only; the Warm-or-Cold Dig: skilled ${d(dg.out, 'patch.skilled')} (digs ${dg.out['patch.skilled@60'].digs}), at random ${d(dg.out, 'patch.naive')}, without Dig: ${d(dg.out, 'patch.pusher')} / ${d(dg.out, 'patch.flier')} ${dg.problems.join('; ')}`);
    t.ok(!pu.problems.length, `Push, 60 · 20 fps: into the boulder caves: ${ok(pu.out, /^cave/)} only; the Ball Garden: the 5 pushes ${pu.out['garden.skilled@60']} s · ${pu.out['garden.skilled@20']} s, straight at the holes ${pu.out['garden.naive@60']} · ${pu.out['garden.naive@20']}, without Push ${pu.out['garden.digger@60']} / ${pu.out['garden.flier@60']} / ${pu.out['garden.walker@60']} ${pu.problems.join('; ')}`);
    const a = await runTower(), ss = await runSluice(), sp = await runSpots(), cu = await runCurrents();
    const c = k => cu.out[k + '@60'];
    t.ok(!cu.problems.length, `shallow water, 1.2 s: Bottlet ${c('shallow.bottlet')}, Blazehound ${c('shallow.blazehound')}, Tightropa ${c('shallow.tightropa')}; currents, 3 s upstream at 60 · 20 fps: Bottlet ${c('river.bottlet')} / ${c('lead.bottlet')} / ${c('cave.bottlet')} (river / lake lead / cave river), Tidalord ${c('lead.tidalord')}; no Swim: Tightropa ${c('river.tightropa.sprint')} / ${c('lead.tightropa.sprint')} / ${c('cave.tightropa.sprint')} sprinting, on foot ${c('lead.onFoot')} ${cu.problems.join('; ')}`);
    const g = (o, k) => `${o[k + '@60'].wins}/${o[k + '@60'].of} · ${o[k + '@20'].wins}/${o[k + '@20'].of}`, f = k => g(a.out, k);
    t.ok(!a.problems.length, `the Drip Tower (Climb), the real Player at 60 · 20 fps: just climbing ${f('naiveClimb')}, skilled ${f('skilledClimb')} (${a.out['skilledClimb@60'].median} s), a Bug (${a.out.bug}) ${f('bugSkilled')}; without Climb: flier ${f('flier')} (top ${a.out['flier@60'].top} < roof ${a.out.roof}), Boomwing ${f('boomwing')}, walker ${f('walker')}, on foot ${f('onFoot')}, flier -> walker ${f('mixFlierWalker')}, walker -> flier ${f('mixWalkerFlier')}, glide from the hill ${f('hillGlider')} (top ${a.out['hillGlider@60'].top}), the ice outside ${f('iceWall')} ${a.problems.join('; ')}`);
    t.ok(!ss.problems.length, `the Sluice Gate (Swim), 60 · 20 fps: straight through the kelp ${g(ss.out, 'sluice.naive')}, skilled ${g(ss.out, 'sluice.skilled')} (${ss.out['sluice.skilled@60'].times} s), Bubble ${g(ss.out, 'sluice.bubble')}; without Swim: walker ${g(ss.out, 'sluice.walker')}, on foot ${g(ss.out, 'sluice.onFoot')}, flier ${g(ss.out, 'sluice.flier')}, climber ${g(ss.out, 'sluice.climber')}, flier -> walker ${g(ss.out, 'sluice.mixFlierWalker')} ${ss.problems.join('; ')}`);
    const won = Object.entries(sp.out).filter(([, v]) => v.won).map(([k]) => k.split('@')[0]);
    t.ok(!sp.problems.length, `the crags and clouds at 60 · 20 fps: on top: ${[...new Set(won)].join(', ')}; nobody else ${sp.problems.join('; ')}`);
  }

  if (want('real') || want('fight')) {
    const page = await openGame(browser, base, { query: '?preview' });
    await newGame(page, 0);
    await team(page);
    await intoWobble(page, { creature: true });
    await put(page, 100.5, 11, 137.5);
    await frames(page, 4);
    if (want('real')) {
      const b1 = await be(page);
      t.ok(!(await page.evaluate(() => !!document.getElementById('squad'))) && b1.on && !b1.me && b1.species === 'scalewing' && b1.flying && b1.behind && b1.model, `in Wobbleland you are your first creature by itself (owner 2026-11-12), Scalewing, flying, the camera behind it; no extra bar (${JSON.stringify(b1)})`);
      // the camera stays put while you walk forward and sideways (owner 2026-11-12: it flashed in and out on W, A, D)
      const camSteady = await page.evaluate(async () => {
        const g = window.pokecraft, p = g.player, out = [];
        for (const k of ['KeyW', 'KeyD', 'KeyA', 'KeyS']) {
          p.keys[k] = true;
          for (let i = 0; i < 10; i++) { await new Promise(r => requestAnimationFrame(r)); const c = g.camera.position; out.push(Math.hypot(c.x - p.pos.x, c.y - p.pos.y - 1.2, c.z - p.pos.z)); }
          p.keys[k] = false;
        }
        return { min: Math.min(...out), max: Math.max(...out) };
      });
      t.ok(camSteady.min > 3.5, `walking W, D, A, S the camera stays behind your creature (distance ${camSteady.min.toFixed(2)}..${camSteady.max.toFixed(2)}, never on its head)`);
      await shot(page, 'ways-scalewing.png');
      await page.keyboard.press('KeyF'); await page.keyboard.press('KeyF'); await frames(page, 4);
      const b3 = await be(page);
      t.ok(b3.species === 'boomwing' && b3.flying, `F twice: Swap goes round your three to Boomwing (${b3.species}); swapping works in the air too`);
      // V switches the camera
      await page.keyboard.press('KeyV'); await frames(page, 3);
      const eyes = await be(page);
      await page.keyboard.press('KeyV'); await frames(page, 2);
      t.ok(eyes.view === 'eyes' && !eyes.model, `V: the camera goes into its eyes (${eyes.view}), V again behind`);
      // the Drip Tower (step C, owner 2026-11-14: discovery first): as Boomwing nothing shows at first, F goes round as always
      const T = mvp('driptower', [140, 112], [140.5, 11, 117.5, 0, 0.32]);
      await tries(page, T, 1);
      const n0 = await need(page);
      await page.keyboard.press('KeyF'); await frames(page, 3);
      const r0 = await be(page);
      t.ok(n0.needAt === 'driptower' && !n0.card && r0.species === 'scalewing', `at the Drip Tower as Boomwing: no card at first (tries ${n0.tries}); F goes round as always (${r0.species})`);
      await page.keyboard.press('KeyF'); await frames(page, 2); await page.keyboard.press('KeyF'); await frames(page, 2); // (back to Boomwing)
      await tries(page, T, 2);
      const n1 = await need(page);
      t.ok((await be(page)).species === 'boomwing' && n1.card && n1.badge && n1.text === 'Needs Climb' && n1.lit === 'Sproutle' && n1.next === 'Sproutle', `after the third try: the card with the drawn Climb badge, "${n1.text}", Sproutle lit and ringed (tries ${n1.tries})`);
      await shot(page, 'ways-need-without.png');
      await page.keyboard.press('KeyF'); await frames(page, 4);
      const n2 = await need(page), sp = await be(page);
      t.ok(sp.species === 'sproutle' && sp.climb && n2.needHas && !n2.card && n2.act !== 'Climb!' && !/climb/i.test(n2.prompt), `now F goes straight to Sproutle; the card goes, no button word (action "${n2.act}", prompt "${n2.prompt}")`);
      t.ok(sp.move === 'land' && sp.speed === 7, `Sproutle walks at the land ride's speed (${sp.speed})`);
      await shot(page, 'ways-need-with.png');
      // just walk in and on into the shaft's wall: it climbs
      await page.keyboard.down('w');
      const climb = await page.evaluate(() => new Promise(res => { const t0 = performance.now(); const f = () => { const g = window.pokecraft, p = g.player; if (p.pos.y > 12.5 || performance.now() - t0 > 200000) res({ y: p.pos.y, ...g.being.info() }); else requestAnimationFrame(f); }; f(); }));
      await shot(page, 'ways-shaft.png');
      await page.keyboard.up('w'); await frames(page, 2);
      t.ok(climb.y > 12.5 && climb.climbing && climb.tight && !climb.behind, `W into the shaft's wall climbs it (y ${climb.y.toFixed(1)}), no button; in the shaft the camera is in its eyes`);
      // Be me: you have no Climb, the card shows too (the tries are already counted)
      await put(page, ...T);
      await page.evaluate(() => window.pokecraft.being.setMe(true)); await frames(page, 4);
      const n3 = await need(page);
      t.ok(n3.card && !n3.needHas && n3.lit === 'Sproutle', `as yourself (Be me) the same card: Sproutle lit (${n3.lit})`);
      await shot(page, 'ways-need-me.png');
      // owner 2026-12-05: the card's "Find one" (P on a desktop) opens the team screen with the box filtered by Climb
      const boxView = () => page.evaluate(() => ({ open: !document.getElementById('party').classList.contains('hidden'), on: document.querySelector('#box-tools .bf-on')?.dataset.filter ?? null,
        f: window.pokecraft.ui.boxFilter?.ability ?? null, find: !!document.querySelector('#need .need-find[data-ability="climb"]') }));
      await page.evaluate(() => { const g = window.pokecraft, mk = s => ({ ...g.party.find(c => c.species === 'sproutle'), uid: 'bx' + s, species: s });
        g.box.push(mk('fluffin'), mk('sproutle'), mk('emberpup')); });
      const f0 = await boxView();
      await page.keyboard.press('KeyP'); await frames(page, 2);
      const f1 = await boxView(), fc = await page.$$eval('#box-list .mon .nm', ns => ns.map(n => n.textContent).join());
      t.ok(f0.find && f1.open && f1.f === 'climb' && f1.on === 'ability:climb' && fc === 'Sproutle', `the card has "Find one"; P opens the team screen with the box filtered by Climb (${fc})`);
      await page.keyboard.press('KeyP'); await frames(page, 2);
      await page.evaluate(() => { window.pokecraft.ui.filterBox(null); window.pokecraft.ui.closePanel(); document.querySelector('#need .need-find').click(); }); await frames(page, 2);
      const f2 = await boxView();
      t.ok(f2.open && f2.f === 'climb', 'a tap on "Find one" does the same');
      await page.evaluate(() => { const g = window.pokecraft; for (let i = g.box.length - 1; i >= 0; i--) if (String(g.box[i].uid).startsWith('bx')) g.box.splice(i, 1); g.ui.filterBox(null); });
      await page.keyboard.press('KeyP'); await frames(page, 3);
      await page.keyboard.press('KeyF'); await frames(page, 3);
      t.ok((await be(page)).species === 'sproutle', 'and Swap from yourself goes straight to Sproutle');
      await page.evaluate(() => window.pokecraft.being.setMe(false)); await frames(page, 2);
      // the pause screen's button: Be me, and back
      await page.evaluate(() => document.exitPointerLock()); await page.waitForTimeout(400);
      const btn1 = await page.evaluate(() => document.getElementById('beme-btn')?.textContent);
      await page.evaluate(() => document.getElementById('beme-btn').click()); await frames(page, 4);
      const me = await be(page), btn2 = await page.evaluate(() => document.getElementById('beme-btn')?.textContent);
      t.ok(btn1 === '🧍 Be me' && !me.on && me.me && btn2 === '🐾 Be my creature' && !(await page.evaluate(() => window.pokecraft.player.be)), `the pause screen: "${btn1}" makes you you and stays so (${btn2})`);
      await page.evaluate(() => document.getElementById('beme-btn').click()); await frames(page, 3);
      t.ok((await be(page)).on, 'and "Be my creature" makes you your creature again');
      await page.evaluate(() => document.getElementById('resume').click()); await frames(page, 3); // (back to playing)
      await page.evaluate(() => window.pokecraft.being.setMe(true)); await frames(page, 2);
    }
    if (want('fight')) {
      await put(page, 112.5, 11, 194.5);
      await frames(page, 3);
      await page.evaluate(() => window.pokecraft.being.setMe(false)); await frames(page, 3); await page.keyboard.press('Digit2'); await frames(page, 3); // (creature mode again, 2 = Sproutle)
      await page.keyboard.down('w');
      await waitFor(page, () => window.pokecraft.scribble.fighting, null, 240000).catch(() => {});
      await page.keyboard.up('w');
      const f = await page.evaluate(() => { const S = window.pokecraft.scribble, i = S.info(); return { fighting: S.fighting, lead: S.fight?.lead, you: S.fight?.you?.c?.species, cube: i.cube, avatar: i.avatar }; });
      t.ok(f.fighting && f.lead === 1 && f.you === 'sproutle' && !f.cube && !f.avatar, `walking in as Sproutle: it leads the fight (squad place 2), no Capture Cube, no person standing by (${JSON.stringify(f)})`);
      await waitFor(page, () => window.pokecraft.scribble.info().phase === 'fight', null, 120000).catch(() => {});
      await shot(page, 'ways-fight.png');
      await page.evaluate(() => { const F = window.pokecraft.scribble.fight; for (const x of F.foes) { x.hp = 0; x.alive = false; } F.finish(true); });
      await waitFor(page, () => !window.pokecraft.scribble.fighting, null, 240000).catch(() => {});
      const after = await page.evaluate(() => ({ ...window.pokecraft.being.info(), key: window.pokecraft.beaten.includes('pw:wobble:patch1') }));
      t.ok(after.on && after.species === 'sproutle' && after.key, `after the win you are still Sproutle, where it fought; the patch is cleared (${JSON.stringify({ on: after.on, species: after.species, key: after.key })})`);
    }
    t.ok(!page.errors.length, `no page errors (${page.errors.join('; ')})`);
    await page.context().close();
  }

  if (want('places')) { // step D with real keys through the game's loop: the Sluice Gate (Swim), a crag (Climb), a cloud (Fly)
    const page = await openGame(browser, base, { query: '?preview' });
    await newGame(page, 0);
    await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = [S.makeCreature('sproutle', 30), S.makeCreature('scalewing', 30), S.makeCreature('tidalord', 30)]; });
    await intoWobble(page, { creature: true });
    const live = () => page.evaluate(() => window.pokecraft.gymLive.of('part:wobble').info());
    const poll = fn => page.evaluate(src => new Promise(res => { const f = new Function('g', 'return ' + src), t0 = performance.now(); const go = () => { const g = window.pokecraft; let v = null; try { v = f(g); } catch { v = null; } if (v || performance.now() - t0 > 200000) res(v); else requestAnimationFrame(go); }; go(); }), fn);
    const spots = await page.evaluate(() => window.pokecraft.world.spots.map(q => ({ ...q })));
    // a crag, as Sproutle: walk into it and climb on top (nothing marks it)
    const crag = spots.find(q => q.id === 'crag1'), cx = crag.x + crag.w / 2, cz = crag.z + crag.d / 2;
    await put(page, cx, crag.ground + 1, cz + crag.d / 2 + 4, 0, 0.35); await frames(page, 4);
    const c0 = await need(page);
    await shot(page, 'ways-crag.png');
    await page.keyboard.down('w');
    const mid = await poll(`g.player.climbing && g.player.pos.y > ${crag.ground + 5} && g.being.info()`);
    await shot(page, 'ways-crag-climb.png');
    t.ok(mid && mid.pose > 0.8 && mid.tilt < -0.3 && mid.paws && mid.behind, `climbing, it faces the wall and leans into it (pose ${mid?.pose}, tilt ${mid?.tilt}), four paws grip the wall (${mid?.paws}), the camera behind it`);
    const onTop = await poll(`g.player.onGround && g.player.pos.y >= ${crag.top - 0.05} && g.player.pos.y`);
    await page.keyboard.up('w'); await frames(page, 3);
    t.ok(!c0.card && onTop, `a crag (nothing marks it: no card ${!c0.card}): Sproutle walks into its wall and climbs on top (y ${onTop})`);
    await page.evaluate(() => { window.pokecraft.player.pitch = -0.5; }); await frames(page, 3);
    await shot(page, 'ways-crag-top.png');
    // Scalewing (no Climb) flies at it holding Jump: it stops at the fly cap
    await put(page, cx, crag.ground + 1, cz + crag.d / 2 + 4, 0, 0.35); await page.keyboard.press('Digit2'); await frames(page, 3);
    await page.keyboard.down('Space'); await page.keyboard.down('w');
    await page.waitForTimeout(4000);
    const flyTop = await page.evaluate(() => window.pokecraft.player.pos.y), tcCrag = await toasts(page);
    await page.keyboard.up('w'); await page.keyboard.up('Space');
    t.ok(flyTop < crag.top - 0.5, `Scalewing flies at the crag holding Jump: it cannot get up it (${flyTop.toFixed(1)} < ${crag.top}): the top is above the clouds`);
    // the cloud layer: holding Jump, Scalewing stops at it and is told once why
    const ceil = await page.evaluate(() => window.pokecraft.world.flyCeiling);
    await put(page, 60.5, 11, 160.5, 0, 0.6); await frames(page, 2);
    await page.keyboard.down('Space');
    const atCeil = await poll(`g.player.capped && g.player.pos.y`);
    await page.keyboard.up('Space');
    const tc = await toasts(page);
    await shot(page, 'ways-ceiling.png');
    t.ok(Math.abs(atCeil - ceil) < 0.1 && /up to the clouds/.test(tc + tcCrag), `holding Jump anywhere, Scalewing rises to the cloud layer (${atCeil}, ceiling ${ceil}), the same height everywhere, and is told why once (${tc})`);
    // a cloud, as Scalewing: hold Jump (no E), fly over it, let go and settle on it
    const cl = spots.find(q => q.id === 'cloud1');
    await put(page, cl.x + 0.5, cl.ground + 1, cl.z + 7.5, 0, 0.4); await frames(page, 3);
    await page.keyboard.down('Space');
    await poll(`g.player.pos.y > ${cl.top + 0.6}`);
    await page.keyboard.down('w');
    await poll(`Math.hypot(g.player.pos.x - ${cl.x + 0.5}, g.player.pos.z - ${cl.z + 0.5}) < 0.9`);
    await page.keyboard.up('w'); await page.keyboard.up('Space');
    const onCloud = await poll(`g.player.onGround && g.player.pos.y >= ${cl.top - 0.05} && g.player.pos.y`);
    t.ok(onCloud, `a cloud: Scalewing rises with Jump, flies over it, lets go and settles on it (y ${onCloud})`);
    await page.evaluate(() => { window.pokecraft.player.pitch = -0.3; }); await frames(page, 3);
    await shot(page, 'ways-cloud.png');
    // the Drip Tower's ice, as Sproutle: walking into it from outside does not climb, and it says why once
    await page.keyboard.press('Digit1'); await frames(page, 3);
    await put(page, ...mvp('driptower', [140, 112], [145.0, 11, 112.5, Math.PI / 2, 0.2])); await frames(page, 2);
    await page.keyboard.down('w'); await page.waitForTimeout(2500);
    const iceY = await page.evaluate(() => window.pokecraft.player.pos.y), ti = await toasts(page);
    await shot(page, 'ways-ice.png');
    await page.keyboard.up('w');
    t.ok(iceY < 12 && /slippery/i.test(ti), `the Drip Tower's outside is glossy ice: Sproutle cannot climb it (y ${iceY.toFixed(1)}) and is told why (${ti})`);
    await page.keyboard.press('Digit2'); await frames(page, 3);
    // the Sluice Gate, as Scalewing: the card after tries, Tidalord lit; F goes to Tidalord
    const SP = mvp('sluice', [124, 82], [128.5, 11, 96, 0, -0.2]);
    await tries(page, SP, 3);
    const n3 = await need(page);
    t.ok(n3.needAt === 'sluice' && n3.needs === 'swim' && n3.card && n3.lit === 'Tidalord', `the Sluice Gate as Scalewing, after 3 tries: "${n3.text}", Tidalord lit`);
    await shot(page, 'ways-sluice-without.png');
    await page.keyboard.press('KeyF'); await frames(page, 4);
    await put(page, ...mvp('sluice', [124, 82], [128.5, 11, 93.5, 0, -0.2])); await frames(page, 6);
    const g1 = await live();
    t.ok((await be(page)).species === 'tidalord' && g1.gateShut === 0, `F: Tidalord; on the gold plate the gate is open (${g1.gateShut} rows shut)`);
    // after that one jump Swap goes round all three as always (owner 2026-11-15: it went back and forth between two and never reached the third)
    const round = [];
    for (let i = 0; i < 3; i++) { await page.keyboard.press('KeyF'); await frames(page, 3); round.push((await be(page)).species); }
    t.ok(round.join() === 'sproutle,scalewing,tidalord', `at the Sluice Gate, after the jump to Tidalord, F goes round all three: ${round.join(' -> ')}`);
    await shot(page, 'ways-sluice-with.png');
    // a run with real keys (W + Shift held, Jump kicks under water): the page only turns the head toward each spot, like a child steering
    await page.evaluate(D => {
      const g = window.pokecraft, p = g.player, y = 6.6, pts = [[128.5, 9.5, 90.2], [131.5, y, 88.6], [141.5, y, 88.7], [147.6, y, 88.6], [147.6, y, 99.5], [147.5, y, 102.2]].map(q => [q[0] + D[0], q[1], q[2] + D[1]]);
      let i = 0; const t0 = performance.now();
      const go = () => {
        while (i < pts.length - 1 && Math.hypot(pts[i][0] - p.pos.x, pts[i][1] - p.pos.y - 0.4, pts[i][2] - p.pos.z) < 1.1) i++;
        const [x, yy, z] = pts[i], d = Math.hypot(x - p.pos.x, z - p.pos.z) || 1;
        p.yaw = Math.atan2(-(x - p.pos.x), -(z - p.pos.z)); p.pitch = Math.max(-1.2, Math.min(1.2, Math.atan2(yy - (p.pos.y + 0.9), d)));
        if (!g.gymLive.of('part:wobble').info().through && performance.now() - t0 < 240000) requestAnimationFrame(go);
      };
      go();
    }, SLD);
    await page.keyboard.down('Shift'); await page.keyboard.down('w');
    let kicking = true;
    const kicks = (async () => { while (kicking) { if (await page.evaluate(() => window.pokecraft.player.diving).catch(() => false)) await page.keyboard.press('Space').catch(() => {}); await page.waitForTimeout(350); } })();
    const thru = await poll("(() => { const i = g.gymLive.of('part:wobble').info(); if (g.player.diving) window.__dived = true; if (window.__dived && !window.__shot && g.player.pos.x > " + (136 + SLD[0]) + ") { window.__shot = 1; return 'shot'; } return i.through ? i : null; })()");
    if (thru === 'shot') await shot(page, 'ways-sluice-dive.png');
    const done = thru === 'shot' ? await poll("(() => { const i = g.gymLive.of('part:wobble').info(); return i.through ? i : null; })()") : thru;
    kicking = false; await kicks;
    await page.keyboard.up('w'); await page.keyboard.up('Shift');
    t.ok(done?.through && await page.evaluate(() => !!window.__dived), `Tidalord dives (looking down), kicks with Jump, rides the bubble jets and gets through the gate before it shuts`);
    t.ok(!page.errors.length, `places: no page errors (${page.errors.join('; ')})`);
    await page.context().close();
  }

  // step D's second pair: Dig and Push with real keys through the game's own loop (desktop, then iPad)
  if (want('dig') || want('push') || want('earthipad')) for (const dev of [(want('dig') || want('push')) && null, want('earthipad') && 'iPad (gen 7) landscape'].filter(x => x !== false)) {
    const ipad = !!dev, tag = ipad ? 'iPad: ' : '';
    const page = await openGame(browser, base, { query: '?preview', ...(dev ? { contextOptions: devices[dev] } : {}) });
    await newGame(page, 0);
    await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = [S.makeCreature('scalewing', 30), S.makeCreature('rattlepup', 30), S.makeCreature('woolumph', 30)]; });
    await intoWobble(page, { creature: true });
    const live = () => page.evaluate(() => window.pokecraft.gymLive.of('part:wobble').info().earth);
    const act = () => page.evaluate(() => ({ act: window.pokecraft.touch?.cur?.().act.label ?? '', dim: window.pokecraft.touch?.cur?.().act.dim, prompt: document.getElementById('prompt')?.textContent ?? '' }));
    const press = async () => { if (ipad) await page.tap('#btn-act'); else await page.keyboard.press('KeyE'); await frames(page, 3); };
    const swap = async () => { if (ipad) await page.tap('#btn-place'); else await page.keyboard.press('KeyF'); await frames(page, 3); };
    const look = (x, y, z) => page.evaluate(([x, y, z]) => window.pokecraft.player.lookAt({ x, y, z }), [x, y, z]);
    const E = await page.evaluate(() => { const e = window.pokecraft.world.earth; return { mounds: e.mounds, caves: e.caves.map(c => ({ id: c.id, x: c.x, z: c.z, w: c.w, d: c.d, g: c.g, h: c.h })), patch: { x0: e.patch.x0, z0: e.patch.z0, n: e.patch.n, g: e.patch.g, case: e.patch.case }, garden: { x0: e.garden.x0, z0: e.garden.z0, n: e.garden.n, g: e.garden.g } }; });
    if (want('dig') || ipad) {
      // nothing breaks in Wobbleland: at a plain wall the button says nothing (owner 2026-11-15: it said "Break")
      await put(page, ...mvp('driptower', [140, 112], [141.5, 11, 116.6, 0, 0.1])); await frames(page, 3);
      const wall = await act();
      // owner 2026-11-29: any ice can be burnt (one rule everywhere): Scalewing (Drake) says "Burn!" at the tower's icy shell, but thick
      // ice only steams: the wall stays
      const aimed = () => page.evaluate(async () => { const g = window.pokecraft, T = await import('/src/things.js'), h = T.aimAt(g.world, g.player.eyePos, g.player.forward, 6); return h ? g.world.get(h.x, h.y, h.z) : null; });
      const before = await aimed();
      t.ok(wall.act === 'Burn!' && !wall.dim, `${tag}looking at the Drip Tower's icy wall as a fire creature the button says "Burn!" (never "Break"): "${wall.act}", dim ${wall.dim}`);
      await press(); await frames(page, 4);
      const after = await aimed();
      t.ok(before != null && after === before, `${tag}the tower's thick ice only steams: the wall stays (block ${before} -> ${after})`);
      // a mound as Scalewing (no Dig): the button says nothing; a press says why once; after 3 tries the card, Swap goes to Rattlepup
      const m = E.mounds[0], top = [m.x + 0.5, m.g + 1.98, m.z + 0.5];
      await tries(page, [m.x + 0.5, m.g + 1, m.z + 2.8, 0, -0.5], 3);
      await look(...top); await frames(page, 2);
      const a0 = await act();
      await press();
      const why = await toasts(page), n0 = await need(page);
      t.ok(a0.act === '' && /only a digger/i.test(why) && n0.card && n0.text === 'Needs Dig' && n0.lit === 'Rattlepup', `${tag}a mound of soft earth as Scalewing: no word on the button ("${a0.act}"), a press says why ("${why}"), after 3 tries the card "${n0.text}" with ${n0.lit} lit`);
      await shot(page, `ways-${ipad ? 'ipad-' : ''}mound-without.png`);
      await swap();
      await look(...top); await frames(page, 2);
      const a1 = await act(), who = (await be(page)).species;
      t.ok(who === 'rattlepup' && a1.act === 'Dig!' && !a1.dim, `${tag}Swap goes straight to Rattlepup; looking at the mound the button says "${a1.act}" (prompt "${a1.prompt}")`);
      await page.evaluate(([x, y, z]) => window.pokecraft.player.lookAt({ x: x + 0.5, y: y + 0.98, z: z + 0.5 }), m.chest);
      for (let i = 0; i < 4; i++) { const h = await page.evaluate(([x, y, z]) => window.pokecraft.world.get(x, y, z), m.chest); const a = await act(); if (a.act !== 'Dig!') break; await press(); }
      const sees = await page.evaluate(() => window.pokecraft.touch?.cur?.().act.label ?? '');
      await shot(page, `ways-${ipad ? 'ipad-' : ''}mound-dug.png`);
      const cubes0 = await page.evaluate(() => window.pokecraft.cubes);
      await press();
      const opened = await page.evaluate(([x, y, z]) => window.pokecraft.world.get(x, y, z), m.chest), cubes1 = await page.evaluate(() => window.pokecraft.cubes);
      t.ok(sees === 'Open' && cubes1 === cubes0 + 3, `${tag}Rattlepup digs down with the action button (it says "${sees}" at the chest) and opens the buried chest (+${cubes1 - cubes0} Capture Cubes, block ${opened})`);
    }
    if (want('dig') && !ipad) {
      // the Warm-or-Cold Dig with real presses: the head turns to each square (like a child looking), E digs; the glows guide the next
      const P = E.patch;
      await put(page, P.x0 + 3.5, P.g + 1, P.z0 + P.n + 1.6, 0, -0.6); await frames(page, 3);
      await shot(page, 'ways-digpatch.png');
      for (let k = 0; k < 8; k++) {
        const st = await live();
        if (st.patchOpen) break;
        const pick = await page.evaluate(async () => { // the squares the key can still be under: dig the one that splits them best (waysbots.mjs skilledPick)
          const K = await import('/src/earthworks.js'), R = window.pokecraft.world.trials.earth, P = window.pokecraft.world.earth.patch, c = K.keyCandidates(R.holesDug);
          let best = null, bw = 1e9;
          for (let u = 0; u < P.n; u++) for (let v = 0; v < P.n; v++) {
            if (R.holesDug.some(([a, b]) => a === u && b === v)) continue;
            const parts = new Map(); for (const [a, b] of c) { const l = Math.min(4, Math.max(Math.abs(a - u), Math.abs(b - v))); parts.set(l, (parts.get(l) ?? 0) + 1); }
            let w = 0; for (const [l, n] of parts) if (l) w = Math.max(w, n);
            const sc = w * 2 - (c.some(([a, b]) => a === u && b === v) ? 1 : 0); if (sc < bw) { bw = sc; best = [u, v]; }
          }
          return best;
        });
        const [u, v] = pick, x = P.x0 + u, z = P.z0 + v;
        const sides = [[x + 0.5, P.z0 - 1.6, v], [x + 0.5, P.z0 + P.n + 1.6, P.n - 1 - v], [P.x0 - 1.6, z + 0.5, u], [P.x0 + P.n + 1.6, z + 0.5, P.n - 1 - u]].sort((a, b) => a[2] - b[2]);
        await put(page, sides[0][0], P.g + 1, sides[0][1]); await frames(page, 2);
        await look(x + 0.5, P.g + 0.98, z + 0.5); await frames(page, 2);
        await press();
      }
      await frames(page, 6);
      const won = await live();
      await put(page, P.case.x + 0.5, P.g + 1, P.case.z + 3.2, 0, -0.35); await frames(page, 6);
      await shot(page, 'ways-digpatch-found.png');
      t.ok(won.patchOpen && won.holesDug.length <= 4, `the Warm-or-Cold Dig with E presses: holes glow red / orange / yellow / blue (${won.holesDug.join(', ')}), the key found within ${won.holesDug.length + 1} digs, the glass case opens`);
    }
    if (want('dig') && !ipad) {
      // owner 2026-11-29 (one rule everywhere): a digger digs ANY soft ground, one block deep, and it fills in again once you are away
      if ((await be(page)).species !== 'rattlepup') { await page.keyboard.press('Digit2'); await frames(page, 3); }
      const spot = await page.evaluate(async () => {
        const g = window.pokecraft, w = g.world, B = (await import('/src/blocks.js')).B;
        for (let x = 104; x < 140; x++) for (let z = 120; z < 160; z++) {
          const y = w.ground[x + z * w.W]; let clear = true;
          for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 3; dz++) { const c = w.ground[x + dx + (z + dz) * w.W]; if (c !== y || w.get(x + dx, y, z + dz) !== B.GRASS || w.get(x + dx, y + 1, z + dz) || w.get(x + dx, y + 2, z + dz) || w.things?.has(w.index(x + dx, y, z + dz))) clear = false; }
          if (clear) return { x, y, z };
        }
        return null;
      });
      await put(page, spot.x + 0.5, spot.y + 1, spot.z + 2.5, 0, -0.5); await frames(page, 2);
      await look(spot.x + 0.5, spot.y + 0.98, spot.z + 0.5); await frames(page, 2);
      const d0 = await act();
      await press(); await frames(page, 3);
      const hole = await page.evaluate(([x, y, z]) => window.pokecraft.world.get(x, y, z), [spot.x, spot.y, spot.z]);
      await put(page, spot.x + 0.5, spot.y + 1, spot.z + 1.7, 0, -0.5); await frames(page, 2); // (right at its edge, so the eye sees its bottom)
      await look(spot.x + 0.5, spot.y - 0.02, spot.z + 0.5); await frames(page, 2);
      const seen = await page.evaluate(async () => { const g = window.pokecraft, T = await import('/src/things.js'), h = T.aimAt(g.world, g.player.eyePos, g.player.forward, 6); return h && [h.x, h.y, h.z].join(); });
      const d1 = await act();
      await press(); await frames(page, 3);
      const under = await page.evaluate(([x, y, z]) => window.pokecraft.world.get(x, y, z), [spot.x, spot.y - 1, spot.z]);
      await shot(page, 'ways-dig-ground.png');
      t.ok(d0.act === 'Dig!' && hole === 0 && d1.act === '' && under !== 0, `plain grass as Rattlepup: "${d0.act}", E digs a hole (block ${hole}); its bottom (${seen}) says "${d1.act}" and stays (block ${under}): one block deep`);
      await put(page, spot.x + 0.5, spot.y + 1, spot.z + 30.5); await frames(page, 4);
      const back = await page.evaluate(([x, y, z]) => window.pokecraft.world.get(x, y, z), [spot.x, spot.y, spot.z]);
      t.ok(back !== 0, `walk away and the hole fills in again (block ${back})`);
    }
    if (want('push') || ipad) {
      // a boulder cave: as Scalewing walking into the boulder: why once; as Woolumph walking on: it pushes in
      const c = E.caves[0], mx = c.x + 2, mz = c.z + c.d - 1;
      if (!ipad) {
        await page.keyboard.press('Digit1'); await frames(page, 3);
        await put(page, mx, c.g + 1, mz + 2.5, 0, 0); await frames(page, 2);
        await page.keyboard.down('w'); await page.waitForTimeout(3500); await page.keyboard.up('w');
        const heavy = await toasts(page), b0 = (await live()).boulders[0];
        t.ok(/too heavy/i.test(heavy) && b0 === `${mx - 1},${c.g + 1},${mz - 1}`, `Scalewing walks into the cave's boulder: it does not move (${b0}) and says why ("${heavy}")`);
        await shot(page, 'ways-cave-without.png');
        await page.keyboard.press('Digit3'); await frames(page, 3);
      } else { await swap(); }
      await put(page, mx, c.g + 1, mz + 2.5, 0, 0); await frames(page, 3);
      let cdp = null;
      if (ipad) { // the joystick, with real touches
        cdp = await page.context().newCDPSession(page);
        const j = await page.evaluate(() => { const r = document.getElementById('joystick').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: j[0], y: j[1], id: 1 }] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: j[0], y: j[1] - 60, id: 1 }] });
      } else await page.keyboard.down('w');
      const inside = await page.evaluate(([c]) => new Promise(res => { const t0 = performance.now(); const f = () => { const p = window.pokecraft.player; if (p.pos.z < c.z + c.d - 1.3 || performance.now() - t0 > 200000) res({ z: p.pos.z, b: window.pokecraft.gymLive.of('part:wobble').info().earth.boulders[0], sp: window.pokecraft.being.info().species }); else requestAnimationFrame(f); }; f(); }), [c]);
      if (ipad) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); else await page.keyboard.up('w');
      await shot(page, `ways-${ipad ? 'ipad-' : ''}cave-with.png`);
      t.ok(inside.sp === 'woolumph' && inside.z < c.z + c.d - 1.3 && inside.b !== `${mx - 1},${c.g + 1},${mz - 1}`, `${tag}as Woolumph (Push) ${ipad ? 'the joystick pushed' : 'W held'} into the boulder pushes it in, block by block, and walks in after it (boulder at ${inside.b})`);
    }
    if (want('push') && !ipad) {
      // the Ball Garden: one push with real keys: the ball rolls on until it bumps the low wall
      const G = E.garden;
      await put(page, G.x0 + 8.5, G.g + 1, G.z0 + 4.5, Math.PI / 2, -0.2); await frames(page, 3); // (east of ball 1, facing west)
      await shot(page, 'ways-garden.png');
      await page.keyboard.down('w');
      await poll(page, `g.gymLive.of('part:wobble').info().earth.balls[0] !== '${97 + GDD[0]},11,${44 + GDD[1]}'`);
      await page.keyboard.up('w');
      const rolled = await poll(page, `(() => { const e = g.gymLive.of('part:wobble').info().earth; return e.balls[0] === '${91 + GDD[0]},11,${44 + GDD[1]}' && e; })()`);
      await shot(page, 'ways-garden-rolled.png');
      t.ok(rolled, `the Ball Garden: walking into a stone ball as Woolumph, it rolls on until it bumps the low wall (${rolled?.balls?.[0]})`);
      // the rest of the solution: the pushes are walked by the page like a bot (tests/waysbots.mjs proves them with the real Player); the case opens
      const solved = await page.evaluate(async () => {
        const g = window.pokecraft, R = g.world.trials.earth, steps = [[0, 0, -1], [0, 1, 0], [0, 0, 1], [1, 0, 1]];
        for (const [i, dx, dz] of steps) {
          const b = R.balls[i]; g.player.pos.set(b.at[0] - dx + 0.5, b.at[1], b.at[2] - dz + 0.5); g.player.vel.set(0, 0, 0); g.player.yaw = Math.atan2(-dx, -dz);
          g.player.keys.KeyW = true;
          const at = b.at.join();
          await new Promise(res => { const t0 = performance.now(); const f = () => (b.at.join() !== at && !b.roll && !b.from) || performance.now() - t0 > 60000 ? res() : requestAnimationFrame(f); f(); });
          g.player.keys.KeyW = false;
          await new Promise(r => setTimeout(r, 300));
        }
        return g.gymLive.of('part:wobble').info().earth;
      });
      await put(page, 94.5 + GDD[0], E.garden.g + 1, 39.2 + GDD[1], 0, -0.3); await frames(page, 6);
      await shot(page, 'ways-garden-open.png');
      t.ok(solved.gardenOpen && solved.holesFull === 2, `both balls in their holes: the glass case opens (${JSON.stringify({ open: solved.gardenOpen, full: solved.holesFull })})`);
    }
    t.ok(!page.errors.length, `${tag}dig / push: no page errors (${page.errors.join('; ')})`);
    await page.context().close();
  }

  // step D's third pair: Burn and Freeze with real keys through the game's own loop (desktop, then iPad)
  if (want('burn') || want('freeze') || want('fireipad')) for (const dev of [(want('burn') || want('freeze')) && null, want('fireipad') && 'iPad (gen 7) landscape'].filter(x => x !== false)) {
    const ipad = !!dev, tag = ipad ? 'iPad: ' : '';
    const page = await openGame(browser, base, { query: '?preview', ...(dev ? { contextOptions: devices[dev] } : {}) });
    await newGame(page, 0);
    await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = [S.makeCreature('sproutle', 30), S.makeCreature('blazehound', 30), S.makeCreature('frostling', 30)]; });
    await intoWobble(page, { creature: true });
    const act = () => page.evaluate(() => ({ act: window.pokecraft.touch?.cur?.().act.label ?? '', dim: window.pokecraft.touch?.cur?.().act.dim }));
    const press = async () => { if (ipad) await page.tap('#btn-act'); else await page.keyboard.press('KeyE'); await frames(page, 3); };
    const swap = async () => { if (ipad) await page.tap('#btn-place'); else await page.keyboard.press('KeyF'); await frames(page, 3); };
    const look = (x, y, z) => page.evaluate(([x, y, z]) => window.pokecraft.player.lookAt({ x, y, z }), [x, y, z]);
    const fi = () => page.evaluate(() => window.pokecraft.gymLive.of('part:wobble').info().fireice);
    const F = await page.evaluate(() => { const f = window.pokecraft.world.fireice; return { th: f.thickets[0], tunnel: { x0: f.tunnel.x0, x1: f.tunnel.x1, z: f.tunnel.z, g: f.tunnel.g, plugs: f.tunnel.plugs }, rapids: f.rapids[0], falls: { fx: f.falls.fx, z: f.falls.z, d: f.falls.d, g: f.falls.g, top: f.falls.top } }; });
    if (want('burn') || ipad) {
      // a thicket as Sproutle: the bramble door: no word, a press says why; after 3 tries the card, Swap to Blazehound: "Burn!"; it burns; walk in
      const h = F.th, door = [h.x + 2.5, h.g + 1.5, h.z + 4.5];
      await tries(page, [h.x + 2.5, h.g + 1, h.z + 6.6, 0, -0.2], 3);
      await look(...door); await frames(page, 2);
      const a0 = await act(); await press();
      const why = await toasts(page), n0 = await need(page);
      t.ok(a0.act === '' && /only fire/i.test(why) && n0.card && n0.text === 'Needs Burn' && n0.lit === 'Blazehound', `${tag}a thicket's bramble door as Sproutle: no word ("${a0.act}"), a press says why ("${why}"), after 3 tries "${n0.text}" with ${n0.lit} lit`);
      await shot(page, `ways-${ipad ? 'ipad-' : ''}thicket-without.png`);
      await swap(); await look(...door); await frames(page, 2);
      const a1 = await act(), who = (await be(page)).species;
      await press(); await frames(page, 4);
      await shot(page, `ways-${ipad ? 'ipad-' : ''}thicket-burnt.png`);
      const gone = await page.evaluate(([x, y, z]) => window.pokecraft.world.get(x, y, z), [h.x + 2, h.g + 1, h.z + 4]);
      t.ok(who === 'blazehound' && a1.act === 'Burn!' && gone === 0, `${tag}Swap goes straight to Blazehound; the button says "${a1.act}"; the brambles burn away (block ${gone})`);
    }
    if (want('burn') && !ipad) {
      // the Windy Bramble Tunnel: light a plug while the wind blows at you: whoosh, back to the mouth; light it as the windsock swings in: gone
      const T = F.tunnel, plug = T.plugs[0];
      await put(page, plug - 1.6, T.g + 1, T.z + 0.5, -Math.PI / 2, -0.15); await frames(page, 3);
      await look(plug + 0.5, T.g + 1.5, T.z + 0.5);
      await poll(page, "(() => { const R = g.world.trials.fireice; return R && (R.info().wind < 0) && 1; })()"); // (watching the windsock: it points out at you)
      await shot(page, 'ways-tunnel-wind-out.png');
      await press();
      const back = await poll(page, "(() => { const p = g.player.pos; return p.x < " + (T.x0) + " && p.x; })()");
      const why2 = await toasts(page);
      t.ok(back && /whoosh/i.test(why2), `the Windy Bramble Tunnel: lit while the wind blows at you, the fire blows back: "${why2}", puffed back to the mouth (x ${back?.toFixed?.(1)})`);
      await put(page, plug - 1.6, T.g + 1, T.z + 0.5, -Math.PI / 2, -0.15); await frames(page, 3); await look(plug + 0.5, T.g + 1.5, T.z + 0.5);
      await poll(page, "(() => { const R = g.world.trials.fireice; return R && R.info().wind > 0 && 1; })()"); // (the windsock swings in)
      await press(); await frames(page, 2);
      await shot(page, 'ways-tunnel-burning.png');
      const burnt = await poll(page, `g.world.get(${plug}, ${T.g + 1}, ${T.z}) === 0 && 1`);
      t.ok(burnt, `lit as the windsock swings in (the wind blows away from you), the plug burns through`);
      // the other plugs: the same, the page only waits for the wind like a child watching the windsock
      for (const px of T.plugs.slice(1)) {
        await put(page, px - 1.6, T.g + 1, T.z + 0.5, -Math.PI / 2, -0.15); await frames(page, 2); await look(px + 0.5, T.g + 1.5, T.z + 0.5);
        for (let k = 0; k < 4 && await page.evaluate(([x, y, z]) => window.pokecraft.world.get(x, y, z), [px, T.g + 1, T.z]); k++) {
          await poll(page, `(() => { const { windAt, WIND } = window.__fi ??= {}; const R = g.world.trials.fireice; return R && R.info().wind > 0 && 1; })()`);
          await press();
          await poll(page, `(g.world.get(${px}, ${T.g + 1}, ${T.z}) === 0 || g.world.trials.fireice.backfire != null || !g.world.trials.fireice.burning) && 1`);
          await frames(page, 3);
          if (await page.evaluate(() => window.pokecraft.player.pos.x) < T.x0) break;
        }
      }
      const left = (await fi()).plugs;
      await put(page, T.x1 + 1.5, T.g + 1, T.z + 0.5, -Math.PI / 2, -0.3); await frames(page, 4);
      await shot(page, 'ways-tunnel-through.png');
      t.ok(left === 0, `all five plugs burnt by lighting each as the wind blew in (${left} left); the chest room at the end`);
    }
    if (want('burn') && !ipad) {
      // owner 2026-11-29 (one rule everywhere): fire melts the lake's ice into a hole that freezes over again
      if ((await be(page)).species !== 'blazehound') { await page.keyboard.press('Digit2'); await frames(page, 3); }
      const ice = await page.evaluate(async () => {
        const g = window.pokecraft, w = g.world, B = (await import('/src/blocks.js')).B, L = await import('/src/wobbleland.js'), y = L.LAKE.y;
        for (let x = 14; x < 46; x++) for (let z = 150; z < 200; z++) {
          let ok = true;
          for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 4; dz++) if (w.get(x + dx, y, z + dz) !== B.ICE || w.get(x + dx, y - 1, z + dz) !== B.WATER || w.get(x + dx, y + 1, z + dz)) ok = false;
          if (ok) return { x, y, z };
        }
        return null;
      });
      await put(page, ice.x + 0.5, ice.y + 1, ice.z + 3.5, 0, -0.5); await frames(page, 2);
      await look(ice.x + 0.5, ice.y + 0.98, ice.z + 0.5); await frames(page, 2);
      const b0 = await act();
      await press(); await frames(page, 3);
      const melted = await page.evaluate(([x, y, z]) => window.pokecraft.world.get(x, y, z), [ice.x, ice.y, ice.z]);
      await shot(page, 'ways-lake-hole.png');
      t.ok(b0.act === 'Burn!' && melted === 5, `Slippy Lake's ice as Blazehound: "${b0.act}", E melts a hole (block ${melted})`);
      await page.evaluate(() => { window.pokecraft.world.trials.fireice.t += 9; }); // (skip the 8 s wait)
      await frames(page, 4);
      const refrozen = await page.evaluate(([x, y, z]) => window.pokecraft.world.get(x, y, z), [ice.x, ice.y, ice.z]);
      t.ok(refrozen !== 5, `the hole freezes over again (block ${refrozen})`);
    }
    if (want('freeze') || ipad) {
      // the rapids as Frostling: "Freeze!" at the water; it freezes over; walk up on the ice
      if ((await be(page)).species !== 'frostling') { if (ipad) { await swap(); if ((await be(page)).species !== 'frostling') await swap(); } else { await page.keyboard.press('Digit3'); await frames(page, 3); } }
      const r = F.rapids;
      await put(page, r.x + 0.5, r.w + 1, r.z1 + 6.5, 0, -0.3); await frames(page, 3);
      await look(r.x + 0.5, r.w + 0.98, r.z1 + 3.5); await frames(page, 2);
      const a2 = await act();
      await shot(page, `ways-${ipad ? 'ipad-' : ''}rapids-before.png`);
      await press(); await frames(page, 3);
      const f1 = await fi();
      t.ok(a2.act === 'Freeze!' && f1.frozen > 3, `${tag}at the rapids as Frostling the button says "${a2.act}"; a press freezes the water over (${f1.frozen} blocks)`);
      if (!ipad) {
        // up the rapids: freeze ahead, walk on (the page turns the head to the water ahead, like a child)
        for (let k = 0; k < 80; k++) {
          const z = await page.evaluate(() => window.pokecraft.player.pos.z);
          if (z < r.z0 + 2) break;
          await look(r.x + 0.5, r.w + 0.98, Math.floor(z) - 2 + 0.5); await frames(page, 1);
          if (await page.evaluate(([x, y, z]) => window.pokecraft.world.get(x, y, z) === 5, [r.x, r.w, Math.floor(z) - 2])) await press();
          await page.keyboard.down('w'); await frames(page, 2); await page.keyboard.up('w'); await frames(page, 1);
        }
        const up = await page.evaluate(() => window.pokecraft.player.pos);
        await page.evaluate(() => { window.pokecraft.player.pitch = -0.2; }); await frames(page, 3);
        await shot(page, 'ways-rapids-up.png');
        t.ok(up.z < r.z0 + 3, `up the rapids on the ice it froze, to the ledge with the chest (z ${up.z.toFixed(1)}, ledge at ${r.z0})`);
      }
    }
    if (want('freeze') && !ipad) {
      // the Frozen Falls: freeze it as Frostling, Swap (F) to Sproutle at once, climb it before it melts
      const Fa = F.falls;
      await put(page, Fa.fx + 0.5, Fa.g + 1, Fa.z + Fa.d + 1.6, 0, 0.3); await frames(page, 3);
      await look(Fa.fx + 0.5, Fa.g + 2.5, Fa.z + Fa.d + 0.5); await frames(page, 2);
      const a3 = await act();
      await press(); await frames(page, 3);
      await shot(page, 'ways-falls-frozen.png');
      await page.keyboard.press('KeyF'); await frames(page, 2);
      const sp = (await be(page)).species;
      await page.evaluate(() => { window.pokecraft.player.pitch = 0.3; });
      await page.keyboard.down('w');
      const mid = await poll(page, `g.player.climbing && g.player.pos.y > ${Fa.g + 6} && g.player.pos.y`);
      await shot(page, 'ways-falls-climb.png');
      const top = await poll(page, `(g.player.onGround && g.player.pos.y >= ${Fa.top + 0.9} && g.player.pos.y) || (g.gymLive.of('part:wobble').info().fireice.fallsRows === 0 && -1)`);
      await page.keyboard.up('w'); await frames(page, 3);
      await page.evaluate(() => { window.pokecraft.player.pitch = -0.4; }); await frames(page, 2);
      await shot(page, 'ways-falls-top.png');
      t.ok(a3.act === 'Freeze!' && sp === 'sproutle' && mid && top > 0, `the Frozen Falls: "${a3.act}" freezes it into rough ice, F to Sproutle, W climbs it (mid ${mid?.toFixed?.(1)}) to the top (y ${top}) before it melts`);
    }
    t.ok(!page.errors.length, `${tag}burn / freeze: no page errors (${page.errors.join('; ')})`);
    await page.context().close();
  }

  // step D's fourth pair: Squeeze and Pass through with real keys through the game's own loop (desktop, then iPad)
  if (want('squeeze') || want('pass') || want('slipipad')) for (const dev of [(want('squeeze') || want('pass')) && null, want('slipipad') && 'iPad (gen 7) landscape'].filter(x => x !== false)) {
    const ipad = !!dev, tag = ipad ? 'iPad: ' : '';
    const page = await openGame(browser, base, { query: '?preview', ...(dev ? { contextOptions: devices[dev] } : {}) });
    await newGame(page, 0);
    await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = [S.makeCreature('scalewing', 30), S.makeCreature('antsy', 30), S.makeCreature('flipsy', 30)]; });
    await intoWobble(page, { creature: true });
    const swap = async () => { if (ipad) await page.tap('#btn-place'); else await page.keyboard.press('KeyF'); await frames(page, 3); };
    const S = await page.evaluate(() => { const s = window.pokecraft.world.slip; return { c: s.cracked[0], h: s.pencil[0], run: { x: s.run.x, z0: s.run.z0, z1: s.run.z1, g: s.run.g, nooks: s.run.nooks }, m: { x0: s.smudge.x0, x1: s.smudge.x1, z0: s.smudge.z0, walls: s.smudge.walls, thick: s.smudge.thick, room: s.smudge.room, g: s.smudge.g } }; });
    let cdp = null, joy = null;
    if (ipad) { cdp = await page.context().newCDPSession(page); joy = await page.evaluate(() => { const r = document.getElementById('joystick').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); }
    const hold = async on => { // walk forward: W, or the joystick pushed up on the iPad
      if (!ipad) { if (on) await page.keyboard.down('w'); else await page.keyboard.up('w'); return; }
      if (on) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: joy[0], y: joy[1], id: 1 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: joy[0], y: joy[1] - 60, id: 1 }] }); }
      else await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    if (want('squeeze') || ipad) {
      // a cracked rock as Scalewing: walking into the crack it bumps its head and is told why; after 3 tries the card; Swap to Antsy; it squashes flat and crawls in
      const c = S.c, front = [c.x + 2.5, c.g + 1, c.z + 7.5, 0, -0.1];
      await tries(page, front, 3);
      await put(page, ...front); await frames(page, 2);
      await hold(true); const why = await toastLike(page, /too narrow/); await hold(false); await frames(page, 2);
      const n0 = await need(page);
      t.ok(/too narrow/i.test(why) && n0.card && n0.text === 'Needs Squeeze' && n0.lit === 'Antsy', `${tag}a cracked rock as Scalewing: walking into the crack says why ("${why}"); after 3 tries "${n0.text}" with ${n0.lit} lit`);
      await shot(page, `ways-${ipad ? 'ipad-' : ''}crack-without.png`);
      await swap();
      const who = (await be(page)).species;
      await put(page, ...front); await frames(page, 2);
      await hold(true);
      const sq = await poll(page, `g.player.squashed && g.player.pos.z < ${c.z + 6.2} && ({ z: g.player.pos.z, h: g.player.height })`);
      await shot(page, `ways-${ipad ? 'ipad-' : ''}crack-squash.png`);
      const inside = await poll(page, `g.player.pos.z < ${c.z + 4.5} && !g.player.squashed && g.player.pos.z`);
      await hold(false); await frames(page, 3);
      t.ok(who === 'antsy' && sq && sq.h < 1 && inside, `${tag}Swap: Antsy (Squeeze) walks into the crack, squashes flat (height ${sq?.h}) and crawls through into the rock (z ${inside?.toFixed?.(1)}), standing up again inside`);
      if (!ipad) { await page.evaluate(() => { window.pokecraft.player.yaw = Math.PI; window.pokecraft.player.pitch = -0.2; }); await frames(page, 3); await shot(page, 'ways-crack-inside.png'); }
    }
    if (want('squeeze') && !ipad) {
      // the Boulder Run as Antsy: walking straight up, a boulder rolls you back; hiding in each crack until one has rolled by gets you up
      const R = S.run;
      await put(page, R.x + 0.5, R.g + 1, R.z1 + 2.5, 0, 0); await frames(page, 2);
      await page.keyboard.down('w');
      const bonk = await poll(page, "(g.gymLive.of('part:wobble').info().slip.hits > 0) && 1");
      await page.keyboard.up('w'); await frames(page, 2);
      const why2 = await toasts(page);
      t.ok(bonk && /boulder/i.test(why2), `the Boulder Run: walking straight up, a rolling boulder pushes you back to the foot ("${why2}")`);
      // a skilled run: the page holds the keys like a child watching the boulders (waysbots.mjs runBrain's rule)
      const done = await page.evaluate(async ([R]) => {
        const g = window.pokecraft, M = await import('/src/slipthrough.js'), p = g.player, run = g.world.trials.slip, st = {};
        const step = (bs) => { // (tests/waysbots.mjs runStep, the same rule)
          const z = p.pos.z, steerTo = (x, zz) => { p.yaw = Math.atan2(-(x - p.pos.x), -(zz - p.pos.z)); };
          st.mode ??= 'wait';
          if (st.mode === 'wait') { const next = [...R.nooks].sort((a, b) => b - a).find(n => n + 1 < z - 0.6), goal = next == null ? R.z0 - 2 : next + 1, need = (z - goal) * 2 + 3; if (bs.some(b => b < z + 1 && b > z - need)) return {}; st.goal = goal; st.last = next == null; st.mode = p.pos.x < R.x + 0.1 ? 'exit' : 'out'; }
          if (st.mode === 'exit') { if (p.pos.x < R.x + 0.45) { steerTo(R.x + 1.5, z); return { KeyW: true }; } st.mode = 'out'; }
          if (st.mode === 'out') { if (st.last || z > st.goal + 0.15) { steerTo(R.x + 0.5, st.goal); return { KeyW: true }; } st.mode = 'in'; }
          if (st.mode === 'in') { if (p.pos.x > R.x - 0.4) { steerTo(R.x - 1, z); return { KeyW: true }; } st.mode = 'wait'; }
          return {};
        };
        return await new Promise(res => {
          const t0 = performance.now();
          const go = () => {
            p.keys = step(M.bouldersAt(run.runT ?? run.t));
            if (p.pos.z < R.z0 - 1 || performance.now() - t0 > 400000) { p.keys = {}; res({ z: p.pos.z, hits: run.hits }); } else requestAnimationFrame(go);
          };
          go();
        });
      }, [R]);
      await page.evaluate(() => { window.pokecraft.player.pitch = -0.3; }); await frames(page, 3);
      await shot(page, 'ways-run-top.png');
      t.ok(done.z < R.z0 - 1, `the Boulder Run as Antsy, hiding in the cracks while the boulders roll by: up to the chest room (z ${done.z.toFixed(1)})`);
    }
    if (want('pass') || ipad) {
      // a pencil house as Antsy: its faded wall stops it and says why; after 3 tries the card; Swap to Flipsy (Pass through) walks through
      if ((await be(page)).species === 'scalewing') { await swap(); }
      const h = S.h, front = [h.x + 7.5, h.g + 1, h.z + 2.5, Math.PI / 2, -0.1];
      await tries(page, front, 3);
      await put(page, ...front); await frames(page, 2);
      await hold(true); const why = await toastLike(page, /faded pencil wall/); await hold(false); await frames(page, 2);
      const n0 = await need(page);
      t.ok(/faded pencil wall/i.test(why) && n0.card && n0.text === 'Needs Pass through' && n0.lit === 'Flipsy', `${tag}a pencil house's faded wall stops ${(await be(page)).species} and says why ("${why}"); after 3 tries "${n0.text}" with ${n0.lit} lit`);
      await shot(page, `ways-${ipad ? 'ipad-' : ''}faded-without.png`);
      await swap();
      const who = (await be(page)).species;
      await put(page, ...front); await frames(page, 2);
      await hold(true);
      const mid = await poll(page, `g.player.pos.x < ${h.x + 5} && g.player.inFaded() && g.player.pos.x`);
      await shot(page, `ways-${ipad ? 'ipad-' : ''}faded-through.png`);
      const inside = await poll(page, `g.player.pos.x < ${h.x + 3.5} && g.player.pos.x`);
      await hold(false); await frames(page, 2);
      t.ok(who === 'flipsy' && mid && inside, `${tag}Swap: Flipsy (Dream: Pass through) walks into the faded wall, slowly through it (x ${mid?.toFixed?.(1)}) and into the house (x ${inside?.toFixed?.(1)})`);
    }
    if (want('pass') && !ipad) {
      // the Sliding Smudge as Flipsy: walking straight in when the patch comes, the ink closes round you: back to the start
      const M = S.m;
      await put(page, (M.x0 + M.x1) / 2 + 0.5, M.g + 1, M.walls[0] - 1.2, Math.PI, 0); await frames(page, 2); // (facing the walls: +z)
      await shot(page, 'ways-smudge.png');
      await page.keyboard.down('w');
      const why = await toastLike(page, /inked in/);
      const inked = await poll(page, `(g.player.pos.z < ${M.walls[0] - 1}) && 1`);
      await page.keyboard.up('w'); await frames(page, 2);
      t.ok(inked && /inked in/i.test(why), `the Sliding Smudge: walking straight in, the patch slides away and the ink closes round you ("${why}"): back to the start`);
      // a skilled crossing, the page steering like a child following the patch (waysbots.mjs smudgeBrain's rule)
      const done = await page.evaluate(async ([M]) => {
        const g = window.pokecraft, SL = await import('/src/slipthrough.js'), p = g.player, run = g.world.trials.slip;
        return await new Promise(res => {
          const t0 = performance.now();
          const go = () => {
            const T = run.smudgeT ?? run.t, z = p.pos.z, k = M.walls.findIndex(z0 => z < z0 + M.thick + 0.8);
            const steer = (x, zz) => { p.yaw = Math.atan2(-(x - p.pos.x), -(zz - p.pos.z)); };
            p.keys = {};
            if (k < 0) { steer((M.x0 + M.x1) / 2 + 0.5, M.room + 1.5); p.keys.KeyW = true; }
            else {
              const z0 = M.walls[k], w = 4, c = SL.smudgeAt(k, T) + w / 2, v = (SL.smudgeAt(k, T + 0.15) + w / 2 - c) / 0.15, inWall = z > z0 - 0.35;
              const sp = (p.ride?.speed ?? 4.3) * SL.FADE.wade, track = () => { const vx = Math.max(-sp * 0.9, Math.min(sp * 0.9, v + (c - p.pos.x) * 2.5)), vz = Math.sqrt(Math.max(0.05, sp * sp - vx * vx)); steer(p.pos.x + vx, z + vz); p.keys.KeyW = true; };
              if (inWall) track(); // (the same rule as tests/waysbots.mjs smudgeBrain)
              else {
                const span = M.x1 - M.x0 + 1 - w, edge = v > 0 ? SL.smudgeAt(k, T) - M.x0 : M.x0 + span - SL.smudgeAt(k, T);
                if (Math.abs(c - p.pos.x) < 0.4 && edge < 2) track();
                else { const wait = v > 0 ? M.x0 + 2 : M.x1 - 1; if (Math.abs(p.pos.x - wait) > 0.3 || z < z0 - 1.6) { steer(wait, z0 - 1.2); p.keys.KeyW = true; } }
              }
              if (inWall && !window.__inWallShot) window.__inWallShot = 1;
            }
            if (p.pos.z > M.room + 0.5 || performance.now() - t0 > 500000) { p.keys = {}; res({ z: p.pos.z }); } else requestAnimationFrame(go);
          };
          go();
        });
      }, [M]);
      await page.evaluate(() => { window.pokecraft.player.yaw = 0; window.pokecraft.player.pitch = -0.2; }); await frames(page, 3); // (looking back at the walls it came through)
      await shot(page, 'ways-smudge-through.png');
      t.ok(done.z > M.room + 0.5, `the Sliding Smudge as Flipsy, drifting along with each rubbed-out patch: through all three inked walls to the chest (z ${done.z.toFixed(1)})`);
    }
    t.ok(!page.errors.length, `${tag}squeeze / pass: no page errors (${page.errors.join('; ')})`);
    await page.context().close();
  }

  // step D, night 2026-11-29/30, pair 1: Zap and Sprint (zapsprint.js) with real keys through the game's own loop (desktop, then iPad)
  if (want('zap') || want('sprint') || want('zapipad')) for (const dev of [(want('zap') || want('sprint')) && null, want('zapipad') && 'iPad (gen 7) landscape'].filter(x => x !== false)) {
    const ipad = !!dev, tag = ipad ? 'iPad: ' : '';
    const page = await openGame(browser, base, { query: '?preview', ...(dev ? { contextOptions: devices[dev] } : {}) });
    await newGame(page, 0);
    await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = [S.makeCreature('sproutle', 30), S.makeCreature('ampup', 30), S.makeCreature('vroomlet', 30)]; });
    await intoWobble(page, { creature: true });
    const act = () => page.evaluate(() => window.pokecraft.touch?.cur?.().act.label ?? '');
    const press = async () => { if (ipad) await page.tap('#btn-act'); else await page.keyboard.press('KeyE'); await frames(page, 3); };
    const swap = async () => { if (ipad) await page.tap('#btn-place'); else await page.keyboard.press('KeyF'); await frames(page, 3); };
    const look = (x, y, z) => page.evaluate(([x, y, z]) => window.pokecraft.player.lookAt({ x, y, z }), [x, y, z]);
    const zi = () => page.evaluate(() => window.pokecraft.gymLive.of('part:wobble').info());
    const block = (x, y, z) => page.evaluate(([x, y, z]) => window.pokecraft.world.get(x, y, z), [x, y, z]);
    const as = async sp => { for (let k = 0; k < 3 && (await be(page)).species !== sp; k++) await page.keyboard.press(['Digit1', 'Digit2', 'Digit3'][['sproutle', 'ampup', 'vroomlet'].indexOf(sp)]).then(() => frames(page, 3)); };
    const Z = await page.evaluate(() => { const z = window.pokecraft.world.zapsprint; return { machines: z.machines.map(m => ({ id: m.id, kind: m.kind, coils: m.coils, cells: m.cells, room: m.room, g: m.g, lift: m.lift })), slams: z.slams.map(h => ({ id: h.id, plate: h.plate, door: h.door, room: h.room, g: h.g, cells: h.cells })), tumbles: z.tumbles.map(d => ({ id: d.id, from: d.from, back: d.back, islet: d.islet, hurdles: d.hurdles })) }; });
    const M = id => Z.machines.find(m => m.id === id);
    let cdp = null, joy = null;
    if (ipad) { cdp = await page.context().newCDPSession(page); joy = await page.evaluate(() => { const r = document.getElementById('joystick').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); }
    const hold = async (on, run = false) => { // walk (W) or run (Shift + W) forward; on the iPad the joystick pushed up (all the way = run)
      if (!ipad) { if (on) { if (run) await page.keyboard.down('Shift'); await page.keyboard.down('w'); } else { await page.keyboard.up('w'); await page.keyboard.up('Shift'); } return; }
      if (on) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: joy[0], y: joy[1], id: 1 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: joy[0], y: joy[1] - (run ? 110 : 30), id: 1 }] }); }
      else await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    if (want('zap') || ipad) {
      // overnight 2026-12-05: the Practice Book's Zap spot is the sky bridge off the Cloud Stairs (the tin shed and the fan were left out).
      // As Sproutle: no word at its coil, a press says why; after 3 tries the card; Swap to Ampup: "Zap!"; the planks slide out; across
      const S = M('skybridge'), c = S.coils[0], stand = [c[0] + 2.5, S.g + 1, c[2] - 0.6, Math.PI, -0.2], [dx, dy, dz] = S.cells[0];
      await as('sproutle');
      await tries(page, stand, 3);
      await put(page, ...stand); await frames(page, 2); await look(c[0] + 0.5, c[1] + 0.5, c[2] + 0.5); await frames(page, 2);
      const gap0 = await block(dx, dy, dz);
      const a0 = await act(); await press();
      const why = await toasts(page), n0 = await need(page);
      t.ok(gap0 === 0 && a0 === '' && /machine/i.test(why) && n0.card && n0.text === 'Needs Zap' && n0.lit === 'Ampup', `${tag}the sky bridge's coil as Sproutle: no bridge (block ${gap0}), no word ("${a0}"), a press says why ("${why}"), after 3 tries "${n0.text}" with ${n0.lit} lit`);
      await shot(page, `ways-${ipad ? 'ipad-' : ''}skybridge-without.png`);
      await swap(); await look(c[0] + 0.5, c[1] + 0.5, c[2] + 0.5); await frames(page, 2);
      const a1 = await act(), who = (await be(page)).species;
      await press(); await frames(page, 2);
      const i1 = await zi(), gap1 = await block(dx, dy, dz);
      t.ok(who === 'ampup' && a1 === 'Zap!' && i1.zapsprint.machines.skybridge > 6 && gap1 !== 0, `${tag}Swap goes straight to Ampup; the button says "${a1}"; a press zaps the coil (charge ${i1.zapsprint.machines.skybridge} s) and the planks slide out (block ${gap1})`);
      await page.evaluate(() => { const p = window.pokecraft.player; p.yaw = Math.PI; p.pitch = -0.25; }); await frames(page, 3);
      await shot(page, `ways-${ipad ? 'ipad-' : ''}skybridge.png`);
      await hold(true); const across = await poll(page, `g.player.onGround && g.player.pos.z > ${S.cells.at(-1)[2] + 1.5} && g.player.pos.y > ${S.g + 0.5} && g.player.pos.z`); await hold(false); await frames(page, 2);
      t.ok(across, `${tag}walked across to the islet (z ${across?.toFixed?.(1)})`);
    }
    if (want('zap') && !ipad) {
      // the Spark Gate: zap, then run as Ampup: the dark reaches the gate first; zap, F to Vroomlet at once, sprint: through
      const G = M('sparkgate'), gc = G.coils[0], gx = G.cells[0][0];
      const gate = async swapIt => {
        await as('ampup');
        await page.evaluate(() => { const r = window.pokecraft.world.trials.zapsprint; r.machine('sparkgate').c = 0; });
        await put(page, 75.2 + SPD[0], G.g + 1, 39.6 + SPD[1], Math.PI / 2, -0.2); await frames(page, 6);
        await look(gc[0] + 0.5, gc[1] + 0.5, gc[2] + 0.5); await frames(page, 1); await press();
        if (swapIt) await page.keyboard.press('KeyF');
        await page.evaluate(() => { const p = window.pokecraft.player; p.yaw = Math.PI / 2; p.pitch = -0.05; });
        await hold(true, true);
        if (swapIt) { await poll(page, `g.player.pos.x < ${62 + SPD[0]} && 1`); await shot(page, 'ways-gate-run.png'); }
        const end = await poll(page, `(g.player.pos.x < ${gx} && 'in') || (g.world.trials.zapsprint.machine('sparkgate').c === 0 && g.player.pos.x > ${gx + 0.4} && 'shut')`);
        await hold(false); await frames(page, 2);
        return { end, who: (await be(page)).species, x: await page.evaluate(() => window.pokecraft.player.pos.x) };
      };
      const g1 = await gate(false);
      await shot(page, 'ways-gate-shut.png');
      const g2 = await gate(true);
      await page.evaluate(() => { const p = window.pokecraft.player; p.yaw = Math.PI / 2; p.pitch = -0.4; }); await frames(page, 3);
      await shot(page, 'ways-gate-through.png');
      t.ok(g1.end === 'shut' && g2.end === 'in' && g2.who === 'vroomlet', `the Spark Gate: Ampup zaps and runs: the dark reaches the gate first (${g1.end} at x ${g1.x.toFixed(1)}); zap, F to ${g2.who} at once, Shift + W: through (${g2.end})`);
    }
    if (want('sprint') || ipad) {
      // overnight 2026-12-05: the Practice Book's Sprint spot is the tumble bridge off the Cloud Stairs (the slam huts were left out).
      // As Sproutle, running: the clouds tumble down under it, it is puffed back; after 3 tries the card; Swap to Vroomlet: across
      const T = Z.tumbles.find(d => d.id === 'tumble1'), stand = [T.from[0] + 0.5, 32, T.from[1] + 1.4, 0, -0.15];
      const cross = async () => {
        await page.evaluate(() => { const g = window.pokecraft; g.world.trials.zapsprint.reset(); window.__dash = 0; const f = () => { window.__dash = Math.max(window.__dash, g.player.dash ?? 0); if (window.__dash < 1) requestAnimationFrame(f); }; f(); });
        const n0 = await page.evaluate(() => window.pokecraft.world.trials.zapsprint.counts.puffed ?? 0);
        await put(page, ...stand); await frames(page, 4);
        await hold(true, true);
        const r = await poll(page, `(g.player.onGround && g.player.pos.z < ${T.islet.z1 + 1} && g.player.pos.y > 31.5 && 'across') || ((g.world.trials.zapsprint.counts.puffed ?? 0) > ${n0} && 'puffed')`);
        await hold(false); await frames(page, 2);
        return r;
      };
      await as('sproutle');
      await tries(page, stand, 3);
      const r0 = await cross();
      await put(page, ...stand); await frames(page, 4);
      const n0 = await need(page);
      await shot(page, `ways-${ipad ? 'ipad-' : ''}tumble-without.png`);
      t.ok(r0 === 'puffed' && n0.card && n0.text === 'Needs Sprint' && n0.lit === 'Vroomlet', `${tag}the tumble bridge as Sproutle: the clouds tumble down under it (${r0}); "${n0.text}" with ${n0.lit} lit`);
      await swap();
      const who = (await be(page)).species, r1 = await cross(), d1 = await page.evaluate(() => window.__dash);
      if (r1 === 'across') { await page.evaluate(() => { window.pokecraft.player.yaw = Math.PI; window.pokecraft.player.pitch = -0.35; }); await frames(page, 2); await shot(page, `ways-${ipad ? 'ipad-' : ''}tumble-behind.png`); }
      t.ok(who === 'vroomlet' && r1 === 'across' && d1 > 0.9, `${tag}Swap to ${who}; running (${ipad ? 'the joystick pushed all the way' : 'Shift + W'}) it builds up speed (run-up ${d1.toFixed(2)}) and gets across before the clouds tumble (${r1})`);
    }
    if (want('sprint') && !ipad) {
      // the Tumble Run as Vroomlet: never jumping, a hurdle stops it and the clouds catch it; jumping each hurdle at the right moment: across
      const R = Z.tumbles.find(d => d.id === 'tumblerun');
      const n1 = await page.evaluate(() => { const r = window.pokecraft.world.trials.zapsprint; r.reset(); return r.counts.puffed ?? 0; });
      await put(page, R.back[0], 32, R.back[1], R.back[2], -0.1); await frames(page, 4);
      await hold(true, true);
      const naive = await poll(page, `(g.world.trials.zapsprint.counts.puffed ?? 0) > ${n1} && 'puffed'`);
      await hold(false); await frames(page, 4);
      const done = await page.evaluate(async ([R]) => { // (the page holds Shift + W and presses Jump like a child who reads the hurdles: tests/waysbots.mjs hurdlePlan, the same rule)
        const g = window.pokecraft, p = g.player, run = g.world.trials.zapsprint, Z = await import('/src/zapsprint.js');
        run.reset(); p.pos.set(R.back[0], 32, R.back[1]); p.vel.set(0, 0, 0); p.yaw = R.back[2]; p.pitch = -0.1;
        const hs = R.hurdles.map(i => R.from[0] + i), v = 9.5 * Z.SPRINT.k, A = v * 0.834, a1 = v * 0.0996, a2 = v * 0.717, hw = p.halfW, m = 0.15;
        const zones = hs.map(h => [h - hw - m, h + 1 + hw + m]), end = Math.max(...hs) + 2, memo = new Map();
        const clear = x => zones.every(([a, b]) => b <= x || a >= x + A + 0.3 || (x + a1 <= a && x + a2 >= b)), gOk = (x, y) => zones.every(([a, b]) => b <= x || a >= y);
        const can = x => { if (x >= end) return true; const k = Math.round(x * 20); if (memo.has(k)) return memo.get(k); let ok = false; for (let y = x; !ok && y < end; y += 0.05) { if (!gOk(x, y + 0.001)) break; if (clear(y) && can(y + A)) ok = true; } if (!ok && gOk(x, end)) ok = true; memo.set(k, ok); return ok; };
        let last = performance.now(); const n0 = run.counts.puffed ?? 0;
        return await new Promise(res => {
          const t0 = performance.now();
          const go = () => {
            const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
            const x = p.pos.x, step = v * dt * 1.02, jump = p.onGround && x > R.from[0] - 1 && !(gOk(x, x + step) && can(x + step)) && clear(x);
            p.keys = { KeyW: x < R.islet.x0 + 2, ShiftLeft: true, Space: jump };
            const puffed = (run.counts.puffed ?? 0) > n0;
            if ((p.onGround && x > R.islet.x0 && p.pos.y > 31.5) || puffed || now - t0 > 400000) { p.keys = {}; res({ x, puffed }); } else requestAnimationFrame(go);
          };
          go();
        });
      }, [R]);
      await page.evaluate(() => { window.pokecraft.player.pitch = -0.3; window.pokecraft.player.yaw = Math.PI / 2; }); await frames(page, 3);
      await shot(page, 'ways-tumblerun-across.png');
      t.ok(naive === 'puffed' && !done.puffed && done.x > R.islet.x0, `the Tumble Run as Vroomlet: never jumping, a hurdle stops it and the clouds catch it (${naive}); jumping each hurdle at the right moment: across to the islet (x ${done.x.toFixed(1)})`);
    }
    t.ok(!page.errors.length, `${tag}zap / sprint: no page errors (${page.errors.join('; ')})`);
    await page.context().close();
  }

  if (want('heal') || want('healipad')) for (const dev of [want('heal') && null, want('healipad') && 'iPad (gen 7) landscape'].filter(x => x !== false)) {
    const ipad = !!dev, tag = ipad ? 'iPad: ' : '';
    const page = await openGame(browser, base, { query: '?preview', ...(dev ? { contextOptions: devices[dev] } : {}) });
    await newGame(page, 0);
    await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = [S.makeCreature('scalewing', 30), S.makeCreature('blazehound', 30), S.makeCreature('snugbun', 30)]; }); // (owner 2026-12-05: Grass heals now, so Blazehound is the one without Heal)
    await intoWobble(page, { creature: true });
    const act = () => page.evaluate(() => window.pokecraft.touch?.cur?.().act.label ?? '');
    const press = async () => { if (ipad) await page.tap('#btn-act'); else await page.keyboard.press('KeyE'); await frames(page, 3); };
    const swap = async () => { if (ipad) await page.tap('#btn-place'); else await page.keyboard.press('KeyF'); await frames(page, 3); };
    const look = (x, y, z) => page.evaluate(([x, y, z]) => window.pokecraft.player.lookAt({ x, y, z }), [x, y, z]);
    const gi = () => page.evaluate(() => window.pokecraft.gymLive.of('part:wobble').info().growheal);
    const block = (x, y, z) => page.evaluate(([x, y, z]) => window.pokecraft.world.get(x, y, z), [x, y, z]);
    const as = async sp => { for (let k = 0; k < 3 && (await be(page)).species !== sp; k++) await page.keyboard.press(['Digit1', 'Digit2', 'Digit3'][['scalewing', 'blazehound', 'snugbun'].indexOf(sp)]).then(() => frames(page, 3)); };
    const GH = await page.evaluate(() => { const G = window.pokecraft.world.growheal; return { doors: G.doors.map(d => ({ id: d.id, cells: d.cells, face: d.face, room: d.room, g: d.g })), steps: { z: G.steps.z, g: G.steps.g, flowers: G.steps.flowers, pillar: G.steps.pillar } }; });
    if (want('heal') || ipad) {
      // a bud hut as Blazehound: no word at the grey bud, a press says why, the card (Needs Heal, Snugbun lit); Swap: "Heal!", it blooms open
      await as('blazehound');
      const Dd = GH.doors.find(q => q.id === 'bud1'), [dx, dy, dz] = Dd.cells[0], [fx, fz] = Dd.face, stand = [dx + 0.5 + fx * 2.6, Dd.g + 1, dz + 0.5 + fz * 2.6, Math.atan2(fx, fz), -0.1];
      const bud = [dx + 0.5 + fx * 0.5, Dd.g + 1.6, dz + 0.5 + fz * 0.5];
      await tries(page, stand, 3);
      await put(page, ...stand); await frames(page, 2); await look(...bud); await frames(page, 2);
      const a0 = await act(); await press();
      const why = await toasts(page), n0 = await need(page);
      t.ok(a0 === '' && /wilted flower/i.test(why) && n0.card && n0.text === 'Needs Heal' && n0.lit === 'Snugbun', `${tag}a bud hut as Blazehound: no word ("${a0}"), a press says why ("${why}"), after 3 tries "${n0.text}" with ${n0.lit} lit`);
      await shot(page, `ways-${ipad ? 'ipad-' : ''}bud-without.png`);
      await swap(); await look(...bud); await frames(page, 2);
      const a1 = await act(), who = (await be(page)).species;
      await press(); await frames(page, 6);
      const open = await block(dx, dy, dz);
      await shot(page, `ways-${ipad ? 'ipad-' : ''}bud-healed.png`);
      t.ok(who === 'snugbun' && a1 === 'Heal!' && open === 0, `${tag}Swap goes straight to ${who}; the button says "${a1}"; a press: the bud blooms open (block ${open})`);
    }
    if (want('heal') && !ipad) {
      // the Sunflower Steps as Snugbun: heal the first, ride its head up; heal the next as soon as it can be (too early): it stays above, you fall;
      // heal it when you are level with it: you rise side by side, hop across, and so on up to the pillar with the chest (key events through the game)
      await as('snugbun');
      const St = GH.steps, F0 = St.flowers[0], cz = St.z + 0.5;
      await put(page, St.flowers[1].x + 0.5, St.g + 1, cz + 12, 0, 0.3); await frames(page, 4); // (from the south: the three grey sunflowers and the ice pillar)
      await shot(page, 'ways-sun-wilted.png');
      const ride = (kind) => page.evaluate(async ([kind]) => {
        const g = window.pokecraft, p = g.player, R = g.world.trials.growheal, P = R.w.growheal.steps.pillar, cz = R.w.growheal.steps.z + 0.5;
        const key = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
        const tap = code => { key(code, true); key(code, false); };
        R.reset(); p.pos.set(R.flowers[0].x + 0.5, R.w.growheal.steps.g + 1, cz); p.vel.set(0, 0, 0);
        let aimed = false, hop = null, rode = false, mid = false;
        const glows = [], drawn = { on: 0, off: 0, bad: 0 }; // (was the next head glowing at each heal; the drawn glow against GrowHealRun.healGlow)
        return await new Promise(res => {
          const t0 = performance.now();
          const go = () => {
            const seat = R.seat, me = seat?.f.k;
            for (const c of ['KeyW', 'Space']) if (p.keys[c]) key(c, false);
            const done = (r) => { for (const c of ['KeyW', 'Space']) key(c, false); res({ ...r, glows, drawn }); };
            { const want = R.flowers.some(f => R.healGlow(f)), info = g.gymLive.of('part:wobble').info(); if (want) drawn.on++; else drawn.off++; if (want !== (info.glowDrawn >= 12)) drawn.bad++; } // (glowDrawn: the ring's diamonds only, drawn in the last frame: a frame apart at a change)
            if (p.onGround && !p.carry && p.pos.y > P.top + 0.9 && p.pos.x >= P.x0) return done({ top: true, y: p.pos.y });
            if (performance.now() - t0 > 400000) return done({ top: false, timeout: true });
            if (me == null) {
              if (hop && R.t - hop.t < 0.9) { p.yaw = Math.atan2(-(hop.x - p.pos.x), 0); key('KeyW', true); }
              else if (rode) { if (p.onGround && p.pos.y < 13) return done({ top: false, fell: true, far: rode }); }
              else { p.lookAt({ x: R.flowers[0].x + 0.5, y: R.flowers[0].low - 0.4, z: cz + 0.6 }); if (aimed && g.touch?.cur?.().act.label === 'Heal!') tap('KeyE'); aimed = true; }
              return requestAnimationFrame(go);
            }
            rode = Math.max(rode || 0, me + 1);
            const mine = R.flowers[me], next = R.flowers[me + 1], h = R.headOf(mine);
            if (!next) { p.yaw = Math.atan2(-(P.x0 + 1.5 - p.pos.x), 0); p.pitch = -0.2; if (R.flowerState(mine) === 'top' && seat.off[0] > 0.9) { key('KeyW', true); key('Space', true); hop = { t: R.t, x: P.x0 + 1.5 }; } else if (seat.off[0] < 0.9) key('KeyW', true); return requestAnimationFrame(go); }
            if (R.flowerState(next) === 'wilted') {
              const ready = kind === 'eager' || R.healGlow(next); // (skilled: heal it while its head glows)
              if (ready) { p.lookAt({ x: next.x + 0.5, y: next.low - 0.4, z: cz }); if (aimed && g.touch?.cur?.().act.label === 'Heal!') { glows.push(R.healGlow(next)); tap('KeyE'); } aimed = true; }
              return requestAnimationFrame(go);
            }
            aimed = false;
            p.yaw = Math.atan2(-(next.x + 0.5 - p.pos.x), 0); p.pitch = -0.15;
            const dh = R.headOf(next) - h;
            if (dh > -0.3 && dh < 0.6 && !mid) mid = true; // (side by side)
            if (dh < 0.8 && dh > -2.5) { key('KeyW', true); key('Space', true); hop = { t: R.t, x: next.x + 0.5 }; }
            requestAnimationFrame(go);
          };
          go();
        });
      }, [kind]);
      const eager = await ride('eager');
      t.ok(!eager.top && eager.fell && eager.far === 1 && eager.glows.length && !eager.glows.some(Boolean), `the Sunflower Steps: healing the next flower as soon as it can be (its head not glowing: ${eager.glows}): it rises above Snugbun, the first wilts, Snugbun falls (far ${eager.far})`);
      const skilled = await ride('skilled');
      t.ok(skilled.glows.length === 2 && skilled.glows.every(Boolean) && skilled.drawn.on > 0 && skilled.drawn.bad <= 4, `the Sunflower Steps: the next head glows gold while a heal now gets you across (drawn on ${skilled.drawn.on} frames, off ${skilled.drawn.off}, disagreeing ${skilled.drawn.bad} (a frame apart at most)); both heals while it glowed (${skilled.glows})`);
      await page.evaluate(() => { const p = window.pokecraft.player; p.yaw = Math.PI / 2; p.pitch = -0.55; }); await frames(page, 3);
      await shot(page, 'ways-sun-top.png');
      t.ok(skilled.top, `the Sunflower Steps: healing the next one while its head glows, hopping across: up to the pillar with the chest (y ${skilled.y?.toFixed?.(1)})`);
      // a picture of the ride: Snugbun on the first, the second rising beside it
      await page.evaluate(() => { const g = window.pokecraft, R = g.world.trials.growheal, p = g.player; R.reset(); const f = R.flowers[0], cz = R.w.growheal.steps.z + 0.5; p.pos.set(f.x + 0.5, f.low, cz); p.vel.set(0, 0, 0); f.healed = R.t - 2.6; R.flowers[1].healed = R.t - 0.3; p.pos.y = R.headOf(f) + 0.05; p.yaw = -Math.PI / 2 - 0.5; p.pitch = -0.1; });
      await frames(page, 4); await shot(page, 'ways-sun-ride.png');
      // the glow: riding the first head up, the second flower's hanging head ringed with gold (a heal now gets you across)
      const lit = await page.evaluate(() => { const g = window.pokecraft, R = g.world.trials.growheal, p = g.player; R.reset(); const f = R.flowers[0], n = R.flowers[1], cz = R.w.growheal.steps.z + 0.5; p.pos.set(f.x + 0.5, f.low, cz); p.vel.set(0, 0, 0); f.healed = R.t - (0.3 + (n.low - f.low) / 3); p.pos.y = R.headOf(f) + 0.02; return true; });
      await frames(page, 3);
      await page.evaluate(() => { const g = window.pokecraft, R = g.world.trials.growheal, n = R.flowers[1], p = g.player; p.yaw = -1.2; p.pitch = 0.02; }); // (the camera behind Snugbun, south-west of the next head: its face hangs toward the south
      await frames(page, 2);
      const gl = await page.evaluate(() => { const i = window.pokecraft.gymLive.of('part:wobble').info(); return { riding: i.growheal.riding, glowing: i.glowing, drawn: i.glowDrawn }; });
      await shot(page, 'ways-sun-glow.png');
      t.ok(lit && gl.riding === 0 && gl.glowing[1] && gl.drawn >= 12, `riding the first head level with the second: its head glows gold, a ring of ${gl.drawn} gold diamonds round it (${JSON.stringify(gl)})`);      // owner 2026-12-05: Quiltbun on the grass looking at a wilted sunflower's STEM (not its head): the button says Heal!, E heals it
      await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party[2] = S.makeCreature('quiltbun', 30); g.world.trials.growheal.reset(); });
      await page.keyboard.press('Digit1'); await frames(page, 3); await page.keyboard.press('Digit3'); await frames(page, 3);
      const f2 = St.flowers[1];
      await put(page, f2.x + 0.5 - 2, St.g + 1, cz + 3.5); await frames(page, 2); await look(f2.x + 0.5, St.g + 3, cz); await frames(page, 3);
      const qa = await act(), qwho = (await be(page)).species;
      await shotTo(page, 'heal-stem.png');
      await page.keyboard.press('KeyE'); await frames(page, 3);
      const qst = await page.evaluate(() => window.pokecraft.world.trials.growheal.flowerState(window.pokecraft.world.trials.growheal.flowers[1]));
      t.ok(qwho === 'quiltbun' && qa === 'Heal!' && qst !== 'wilted', `Quiltbun on the grass looking at the second sunflower's stem: the button says "${qa}", E heals it (${qst})`);
      await page.keyboard.press('Digit2'); await frames(page, 3);
    }
    t.ok(!page.errors.length, `${tag}heal: no page errors (${page.errors.join('; ')})`);
    await page.context().close();
  }

  // B4 (overnight 2026-12-05/06): the Sunflower Steps' ending. Budling caught in the Scribble's thorns over the last sunflower; the last head
  // sways at its top; Heal! from Budling's side of the head while it glows, keeping still = free (saved at once, a celebration), the
  // sunflowers bloom for good (anyone rides them up), Budling waits at Inkpot Camp after a reload. healend: real keys (E, W, Space through the
  // game's loop); healendipad: an emulated iPad, the round action button tapped as the ball glows.
  if (want('healend') || want('healendipad')) for (const dev of [want('healend') && null, want('healendipad') && 'iPad (gen 7) landscape'].filter(x => x !== false)) {
    const ipad = !!dev, tag = ipad ? 'iPad: ' : '';
    const fs = await import('node:fs'), DIR = path.join(ROOT, 'plans', 'chapter3', 'grow-heal'); fs.mkdirSync(DIR, { recursive: true });
    let page = null;
    const snap = async name => { await page.screenshot({ path: path.join(DIR, name), timeout: 180000 }); console.log(`    screenshot plans/chapter3/grow-heal/${name}`); };
    page = await openGame(browser, base, { query: '?preview', ...(dev ? { contextOptions: devices[dev] } : {}) });
    await newGame(page, 0);
    await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = [S.makeCreature('scalewing', 30), S.makeCreature('blazehound', 30), S.makeCreature('snugbun', 30)]; });
    await intoWobble(page, { creature: true });
    await page.evaluate(() => { window.__yay = []; const u = window.pokecraft.ui, c0 = u.celebrate.bind(u); u.celebrate = (a, b, ...x) => { window.__yay.push(a + ' / ' + b); return c0(a, b, ...x); }; });
    const as = async sp => { for (let k = 0; k < 3 && (await be(page)).species !== sp; k++) await page.keyboard.press(['Digit1', 'Digit2', 'Digit3'][['scalewing', 'blazehound', 'snugbun'].indexOf(sp)]).then(() => frames(page, 3)); };
    await as('snugbun');
    const n0 = await page.evaluate(() => window.pokecraft.party.length + (window.pokecraft.box?.length ?? 0));
    // up the steps with real keys (heal each next head while it glows, hop across), onto the last head, then to Budling's side of it
    // (W); then `mode`: 'mash' (E every frame from boarding the last head), 'glow' (E when the ball glows, the button saying Heal!), 'side' (stop there: the iPad taps)
    const climb = mode => page.evaluate(async ([mode]) => {
      const g = window.pokecraft, p = g.player, R = g.world.trials.growheal, St = R.w.growheal.steps, cz = St.z + 0.5;
      const key = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
      const tap = code => { key(code, true); key(code, false); };
      R.reset(); p.pos.set(R.flowers[0].x + 0.5, St.g + 1, cz); p.vel.set(0, 0, 0);
      let aimed = false, hop = null, rode = false, flicked = false, pressedGlow = null, drawn = 0, wasLit = true; const flick0 = R.counts.flick ?? 0;
      return await new Promise(res => {
        const t0 = performance.now();
        const go = () => {
          const seat = R.seat, me = seat?.f.k, L = R.last;
          for (const c of ['KeyW', 'Space']) if (p.keys[c]) key(c, false);
          const done = r => { for (const c of ['KeyW', 'Space']) key(c, false); res({ ...r, flicked, pressedGlow, drawn, rode }); };
          if (R.bloomed) return done({ freed: true });
          if ((R.counts.flick ?? 0) > flick0) flicked = true;
          if (performance.now() - t0 > 500000) return done({ timeout: true });
          if (me == null) {
            if (hop && R.t - hop.t < 0.9) { p.yaw = Math.atan2(-(hop.x - p.pos.x), 0); key('KeyW', true); }
            else if (rode) { if (p.onGround && p.pos.y < St.g + 2) return done({ fell: true }); }
            else { p.lookAt({ x: R.flowers[0].x + 0.5, y: R.flowers[0].low - 0.4, z: cz + 0.6 }); if (aimed && g.touch?.cur?.().act.label === 'Heal!') tap('KeyE'); aimed = true; }
            return requestAnimationFrame(go);
          }
          rode = Math.max(rode || 0, me + 1);
          const mine = R.flowers[me], next = R.flowers[me + 1], h = R.headOf(mine);
          if (!next) { // the last head: Budling
            const ball = { x: L.x + 0.5, y: L.high + 1.25, z: cz + 2.5 };
            if (mode === 'mash') { p.lookAt(ball); if (g.touch?.cur?.().act.label === 'Heal!') tap('KeyE'); return requestAnimationFrame(go); }
            if (Math.hypot(seat.off[0], seat.off[1] - 1.0) > 0.15 && !R.cast) { const w = seat.where(); p.yaw = Math.atan2(seat.off[0], seat.off[1] - 1.0); p.pitch = 0; void w; key('KeyW', true); return requestAnimationFrame(go); }
            p.lookAt(ball);
            if (g.gymLive.of('part:wobble').info().thornsDrawn > 0) drawn++;
            if (mode === 'side') { const lit = !R.cast && R.budGlow(), label = g.touch?.cur?.().act.label; if (lit && !wasLit && label === 'Heal!') return done({ side: true, label }); wasLit = lit; return requestAnimationFrame(go); } // (the iPad taps as the glow starts: a tap takes a few slow frames to arrive)
            if (!R.cast && R.budGlow() && g.touch?.cur?.().act.label === 'Heal!') { pressedGlow = true; tap('KeyE'); }
            return requestAnimationFrame(go);
          }
          if (R.flowerState(next) === 'wilted') {
            if (R.healGlow(next)) { p.lookAt({ x: next.x + 0.5, y: next.low - 0.4, z: cz }); if (aimed && g.touch?.cur?.().act.label === 'Heal!') tap('KeyE'); aimed = true; }
            return requestAnimationFrame(go);
          }
          aimed = false;
          p.yaw = Math.atan2(-(next.x + 0.5 - p.pos.x), 0); p.pitch = -0.15;
          const dh = R.headOf(next) - h;
          if (dh < 0.8 && dh > -2.5) { key('KeyW', true); key('Space', true); hop = { t: R.t, x: next.x + 0.5 }; }
          requestAnimationFrame(go);
        };
        go();
      });
    }, [mode]);
    if (!ipad) {
      // mashing E on the last head (from the moment it says Heal!): the thorns flick Snugbun off, it falls; Budling still caught
      const m = await climb('mash');
      const mt = await toasts(page), mi = await page.evaluate(() => window.pokecraft.gymLive.of('part:wobble').info().growheal);
      t.ok(m.flicked && m.fell && !mi.bloomed, `the Sunflower Steps' ending: mashing E at Budling as the last head rises: the thorns flick Snugbun off and it falls (${JSON.stringify(m)}; "${mt}")`);
      // pictures: Budling grey in its ball of thorns over the last head (from its side), then ringed with gold while a heal now lands
      await climb('side');
      await page.evaluate(() => { const p = window.pokecraft.player; p.pitch = 0.1; }); await frames(page, 3); await snap('sunend-ball.png');
      await poll(page, 'g.world.trials.growheal.budGlow()'); await frames(page, 1); await snap('sunend-glow.png');
      // the skilled way: to Budling's side of the head, E only while the ball glows, keep still: free
      const s = await climb('glow');
      await frames(page, 6);
      await snap('sunend-free.png');
      const r = await page.evaluate(() => {
        const g = window.pokecraft, R = g.world.trials.growheal, saved = JSON.parse(localStorage.getItem('pokecraft-save-v2') || '{}');
        return { bloomed: R.bloomed, key: g.beaten.includes('pw:wobble:budling'), saved: (saved.beaten || []).includes('pw:wobble:budling'), yay: window.__yay.join(' | '), n: g.party.length + (g.box?.length ?? 0), place: g.world.needPlaces.some(q => q.id === 'sunsteps') };
      });
      t.ok(s.freed && s.pressedGlow && s.drawn > 0 && r.bloomed && r.key && r.saved && /Budling is free/.test(r.yay) && r.n === n0 && !r.place, `Budling: from its side of the swaying head, E while its ball glows, keeping still: free (${JSON.stringify(s)}), saved at once (${r.saved}), "${r.yay}", it does not join the team (${r.n} creatures), the need place gone (${!r.place})`);
    } else {
      const s = await climb('side');
      const glow = s.side, a = s.label;
      await page.tap('#btn-act', { force: true });
      const freed = await poll(page, 'g.world.trials.growheal.bloomed || !g.world.trials.growheal.seat && "off the flower"');
      await frames(page, 4); await snap('sunend-ipad.png');
      const yay = await page.evaluate(() => window.pokecraft.ui.celebrate && window.__yay.join(' | '));
      t.ok(s.side && glow && a === 'Heal!' && freed === true && /Budling is free/.test(yay), `${tag}on Budling's side of the last head the round button says "${a}"; a tap while the ball glows frees it (${freed}; "${yay}"; ${JSON.stringify(s)}; "${await toasts(page)}")`);
    }
    // the lasting change: the sunflowers bloom for good: no wilted head, each goes up and down by itself; Blazehound (no Heal) rides one up
    await as('blazehound');
    const bl = await page.evaluate(async () => {
      const g = window.pokecraft, p = g.player, R = g.world.trials.growheal, St = R.w.growheal.steps, cz = St.z + 0.5, f = R.flowers[0], B = await import('/src/growheal.js');
      p.carry = null; R.seat = null; R.bloomOff = R.ct - (B.bloomPeriod(f) - 0.8); // (the first head resting at the bottom, about to rise)
      p.pos.set(f.x + 0.5, St.g + 1, cz); p.vel.set(0, 0, 0); p.yaw = Math.PI / 2; p.pitch = -0.3;
      return await new Promise(res => { const t0 = R.t; const go = () => { if (R.seat && R.headOf(f) > f.high - 0.5) return res({ riding: true, y: +p.pos.y.toFixed(1), states: R.flowers.map(q => R.flowerState(q)) }); if (R.t - t0 > 12) return res({ riding: !!R.seat, y: p.pos.y, states: R.flowers.map(q => R.flowerState(q)) }); requestAnimationFrame(go); }; go(); });
    });
    await page.evaluate(() => { const p = window.pokecraft.player; p.pitch = -0.25; p.yaw = -Math.PI / 2; }); await frames(page, 3);
    await snap(ipad ? 'sunend-ipad-bloom.png' : 'sunend-bloom.png');
    t.ok(bl.riding && bl.y >= 24 && !bl.states.includes('wilted'), `${tag}the sunflowers bloom for good: none wilted (${bl.states}); Blazehound, without Heal, rides the first head up to ${bl.y}`);
    // a reload: still bloomed; Budling waits at Inkpot Camp and says its line
    await page.evaluate(() => { const g = window.pokecraft; g.player.carry = null; g.world.trials.growheal.seat = null; g.save(true); });
    await page.reload();
    await waitFor(page, () => !!window.pokecraft, null, 60000);
    await continueGame(page);
    const back = await poll(page, 'g.place === "wobble" && g.world.trials?.growheal?.bloomed');
    await page.evaluate(async () => { const g = window.pokecraft, { CAMP } = await import('/src/wobbleland.js'); window.__toasts = []; const t0 = g.ui.toast.bind(g.ui); g.ui.toast = (m, ...x) => { window.__toasts.push(String(m)); return t0(m, ...x); }; g.player.pos.set(CAMP.x - 11.5, 11.2, CAMP.z - 3.5); g.player.yaw = 0; g.player.pitch = -0.25; });
    const camp = await poll(page, '(g.gymLive.of("part:wobble").info().campFriends || []).includes("sunflower") && window.__toasts.some(m => /Budling:/.test(m))');
    await page.evaluate(async () => { const g = window.pokecraft, { CAMP } = await import('/src/wobbleland.js'); g.player.pos.set(CAMP.x - 11, 11.5, CAMP.z - 6.5); g.player.yaw = 0; g.player.pitch = -0.3; });
    await frames(page, 4); await snap(ipad ? 'sunend-ipad-camp.png' : 'sunend-camp.png');
    t.ok(back && camp, `${tag}after a reload the sunflowers still bloom (${!!back}); Budling waits at Inkpot Camp and says its line (${!!camp})`);
    t.ok(!page.errors.length, `${tag}healend: no page errors (${page.errors.join('; ')})`);
    await page.context().close();
  }

  if (want('giant') || want('marsh') || want('healipad2') || want('giantend') || want('giantendipad')) for (const dev of [(want('giant') || want('marsh') || want('giantend')) && null, (want('healipad2') || want('giantendipad')) && 'iPad (gen 7) landscape'].filter(x => x !== false)) {
    // owner 2026-12-05, Heal's two places: the Hurt Giant (hurtgiant.js) and the Ink Marsh (inkmarsh.js), on Glowcap Caves' hilltop
    const ipad = !!dev, tag = ipad ? 'iPad: ' : '', ipadOld = ipad && want('healipad2'), ipadEnd = ipad && want('giantendipad');
    const page = await openGame(browser, base, { query: '?preview', ...(dev ? { contextOptions: devices[dev] } : {}) });
    await newGame(page, 0);
    await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = [S.makeCreature('scalewing', 30), S.makeCreature('blazehound', 30), S.makeCreature('snugbun', 30)]; });
    await intoWobble(page, { creature: true });
    const fs = await import('node:fs'), DIR = path.join(ROOT, 'plans', 'chapter3', 'heal'); fs.mkdirSync(DIR, { recursive: true });
    const pic = async name => { await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren()); await page.screenshot({ path: path.join(DIR, name), timeout: 180000 }); console.log(`    screenshot plans/chapter3/heal/${name}`); };
    const act = () => page.evaluate(() => window.pokecraft.touch?.cur?.().act.label ?? '');
    const press = async () => { if (ipad) await page.tap('#btn-act'); else await page.keyboard.press('KeyE'); await frames(page, 3); };
    const swap = async () => { if (ipad) await page.tap('#btn-place'); else await page.keyboard.press('KeyF'); await frames(page, 3); };
    const look = (x, y, z) => page.evaluate(([x, y, z]) => window.pokecraft.player.lookAt({ x, y, z }), [x, y, z]);
    const wi = () => page.evaluate(() => { const i = window.pokecraft.gymLive.of('part:wobble').info(); return { giant: i.giant, giantShown: i.giantShown, thorns: i.giantThorns, ring: i.giantRing, gword: i.giantWord, marsh: i.marsh, rubbit: i.rubbit, rubbitGrey: i.rubbitGrey, mword: i.marshWord, marshShown: i.marshShown, splash: i.marshSplash, bubbles: i.marshBubbles, panel: !!document.getElementById('ink-meter'), hud: [...document.querySelectorAll('#party-mini .hpbar > div')].map(d => Math.round(parseFloat(d.style.width))) }; });
    const as = async sp => { for (let k = 0; k < 3 && (await be(page)).species !== sp; k++) await page.keyboard.press(['Digit1', 'Digit2', 'Digit3'][['scalewing', 'blazehound', 'snugbun'].indexOf(sp)]).then(() => frames(page, 3)); };
    const cubes = () => page.evaluate(() => window.pokecraft.cubes);
    const G = await page.evaluate(async () => (await import('/src/hurtgiant.js')).GIANT), I = await page.evaluate(async () => (await import('/src/inkmarsh.js')).INK);
    const fresh = (meter = 0.6, z = 125.5) => page.evaluate(([I, meter, z]) => { const g = window.pokecraft, R = g.world.trials.marsh, p = g.player; g.creatures.clear(); R.reset(); R.setAll(meter); R.wasIn = true; g.ui.renderHud(); p.pos.set(I.mouth[0], I.y, z); p.vel.set(0, 0, 0); p.yaw = Math.PI; p.pitch = -0.1; }, [I, meter, z]); // (looking along the marsh at nothing: E still says why, gymLive.pressWhy; z 125.5 is clear of the first geysers' splash)
    // the model player of the Hurt Giant (tests/waysbots.mjs giantBrain 'skilled'), through the game's loop: key events, its look set as a
    // mouse would. mode: 'well' (until all five are healed), 'cast' (until a heal is under way), 'stand' (stands still pressing E: thumped)
    const giantRun = (mode, base = null) => page.evaluate(async ([mode, base]) => {
      const g = window.pokecraft, p = g.player, R = g.world.trials.giant, HG = await import('/src/hurtgiant.js'), G = HG.GIANT;
      const key = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
      const steer = (x, z) => { p.yaw = Math.atan2(-(x - p.pos.x), -(z - p.pos.z)); };
      let w = false; const W = on => { if (on !== w) { key('KeyW', on); w = on; } };
      const label = () => g.touch?.cur?.().act.label ?? '', e0 = base ?? R.counts.thumped ?? 0; // (base: counted before a screenshot, which lets the game run on)
      let n = 0;
      const heal = c => { p.lookAt(c); if (label() === 'Heal!' && n++ % 2 === 0) { key('KeyE', true); key('KeyE', false); } };
      return await new Promise(res => {
        const t0 = performance.now();
        const go = () => {
          const done = r => { W(false); res({ ...r, state: R.state, healed: R.nHealed, thumps: (R.counts.thumped ?? 0) - e0, ...(r.timeout ? { t: +R.t.toFixed(1), playing: g.playing?.(), atk: !!R.atk, pos: [p.pos.x, p.pos.y, p.pos.z].map(v => +v.toFixed(1)), slams: R.counts.slam ?? 0 } : {}) }); };
          if (performance.now() - t0 > (mode === 'stand' ? 150000 : 400000)) return done({ timeout: true });
          if (mode === 'well' && R.state !== 'hurt') return done({ well: true });
          if (mode === 'cast' && R.casting) return done({ cast: true });
          if ((R.counts.thumped ?? 0) > e0 && mode !== 'well') return done({ thumped: true });
          const pos = p.pos, ring = R.ring(), cur = R.cur, k = cur >= 0 ? cur : HG.nextSore(R.healed, R.last), c = HG.soreAt(k, R.gx);
          if (mode === 'stand') { W(false); p.pitch = -1.2; key('KeyE', true); key('KeyE', false); return requestAnimationFrame(go); }
          const goal = HG.healSpot(k, 2.6);
          if (ring) {
            if (ring.phase === 'track') { W(false); if (cur >= 0) heal(c); return requestAnimationFrame(go); }
            if (Math.hypot(pos.x - ring.x, pos.z - ring.z) < ring.r + 0.9 && !(R.casting && R.casting.at < R.atk.slamAt - 0.35)) {
              let ex = pos.x - ring.x, ez = pos.z - ring.z;
              if (Math.hypot(ex, ez) < 0.3) { const gx = pos.x - R.gx, gz = pos.z - G.z, L = Math.hypot(gx, gz) || 1; ex = -gz / L; ez = gx / L; if (ex * (goal.x - pos.x) + ez * (goal.z - pos.z) < 0) { ex = -ex; ez = -ez; } }
              steer(pos.x + ex, pos.z + ez); W(true); return requestAnimationFrame(go);
            }
            W(false); if (cur >= 0) heal(c); return requestAnimationFrame(go);
          }
          if (Math.hypot(goal.x - pos.x, goal.z - pos.z) > 0.5) { steer(goal.x, goal.z); W(true); } else { W(false); if (cur >= 0) heal(c); }
          requestAnimationFrame(go);
        };
        go();
      });
    }, [mode, base]);
    if (want('giant') || ipadOld) {
      await as('blazehound');
      // from the shore: Mossback, a thorn glowing
      await put(page, G.x - 9, G.y, G.z + 9, -2.3, -0.15); await frames(page, 2); await look(G.x, G.y + 1.5, G.z);
      await poll(page, `g.world.trials.giant.cur >= 0 && 1`); await frames(page, 3);
      const w0 = await wi();
      if (!ipad) await pic('giant-hurt.png');
      t.ok(w0.giantShown && w0.thorns >= 15 && w0.giant.state === 'hurt' && w0.giant.glowing >= 0, `${tag}the Hurt Giant from the shore: Mossback drawn with ${w0.thorns} scribble thorn strokes, thorn ${w0.giant.glowing} glowing`);
      // as Blazehound: no word, why, the card; Swap to Snugbun
      const at = [G.start[0] + 2, G.y, G.start[1], -Math.PI / 2, -0.1];
      await tries(page, at, 3);
      await put(page, ...at); await frames(page, 2); await look(G.x, G.y + 1.5, G.z); await frames(page, 2);
      const a0 = await act(); await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren()); await press();
      const why = await toastLike(page, /could help it/), n0 = await need(page);
      t.ok(a0 === '' && /A creature that can Heal could help it/i.test(why) && n0.card && n0.text === 'Needs Heal' && n0.lit === 'Snugbun', `${tag}at Mossback as Blazehound: no word ("${a0}"), a press says why ("${why}"), after 3 tries "${n0.text}" with ${n0.lit} lit`);
      await swap();
      t.ok((await be(page)).species === 'snugbun', `${tag}Swap goes straight to Snugbun`);
    }
    if (want('giant') && !ipad) {
      // standing still pressing E (real key presses through the game): the ring follows, stops on you, thump: back to the start, thorns back
      const S0 = await page.evaluate(async () => { const HG = await import('/src/hurtgiant.js'); return HG.healSpot(0, 2.4); });
      await put(page, S0.x, G.y, S0.z, -Math.PI / 2, -0.2);
      await poll(page, `g.world.trials.giant.ring()?.phase === 'lock' && 1`); await frames(page, 1);
      await page.evaluate(() => { const g = window.pokecraft, p = g.player, R = g.world.trials.giant; p.lookAt({ x: R.gx, y: 21, z: 100.5 }); p.pitch = -0.45; });
      const r1 = await wi(), th0 = await page.evaluate(() => window.pokecraft.world.trials.giant.counts.thumped ?? 0);
      await pic('giant-ring.png');
      const st = await giantRun('stand', th0);
      const back = await page.evaluate(() => window.pokecraft.player.pos.x), toldBefore = await page.evaluate(() => !!window.pokecraft.toldOnce?.has('thing:giantthump')), told = toldBefore ? '(told once already: thumped while trying)' : await toastLike(page, /Thump/);
      t.ok(r1.ring > 0.9 && st.thumped && st.healed === 0 && Math.abs(back - G.start[0]) < 1.5 && (toldBefore || /Thump/.test(told)), `standing still pressing E (${JSON.stringify(st)}): the ring stops on you (bright, ${r1.ring}), thump: back to the start (x ${back.toFixed(1)}), every thorn back ("${told}")`);
      // the model player through the game's loop: a heal under way, then all five
      const c1 = await giantRun('cast');
      await frames(page, 1); await pic('giant-heal.png');
      const ok = await giantRun('well');
      await frames(page, 4);
      await page.evaluate(() => { const g = window.pokecraft, p = g.player, R = g.world.trials.giant; p.lookAt({ x: R.gx + 6.1, y: 21, z: 100.5 }); });
      await frames(page, 2);
      const w1 = await wi();
      await pic('giant-well.png');
      t.ok(c1.cast && ok.well && ok.healed === 5 && w1.giant.state === 'well' && w1.ring > 0, `the model player through the game's loop: a heal takes a moment (sparkles flowing in), all five thorns healed (${ok.thumps} thumps on the way); Mossback smiles, the gold glow by its head`);
      // onto the pad: it swims you across; into the Ice Fort; the chest
      const rode = await page.evaluate(() => new Promise(res => { const g = window.pokecraft, p = g.player, R = g.world.trials.giant, key = (c, d) => document.dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: c, bubbles: true })), t0 = performance.now();
        const go = () => { if (R.state === 'out' || performance.now() - t0 > 120000) { key('KeyW', false); return res(R.state); } p.yaw = Math.atan2(-(R.gx + 6.1 - p.pos.x), -(100.5 - p.pos.z)); key('KeyW', true); requestAnimationFrame(go); }; go(); }));
      await poll(page, `g.world.trials.giant.gx > ${G.x + 6} && 1`);
      await page.evaluate(() => { const p = window.pokecraft.player; p.yaw = -Math.PI / 2 - 0.5; p.pitch = -0.25; });
      await frames(page, 2); await pic('giant-ride.png');
      const docked = await poll(page, `g.world.trials.giant.state === 'docked' && g.world.trials.giant.inFort(g.player.pos) && 1`);
      await frames(page, 3);
      await put(page, G.chest[0] - 0.5, G.y, G.chest[1] - 1.4, 0, -0.2); await frames(page, 2); // (round the frozen little one: it stands between the gate and the chest)
      await look(G.chest[0] + 0.5, G.y + 0.5, G.chest[1] + 0.5); await frames(page, 3);
      await pic('giant-chest.png');
      const k0 = await cubes(); await page.keyboard.press('KeyE'); await frames(page, 3);
      const opened = await page.evaluate(([x, y, z]) => window.pokecraft.world.get(x, y, z), [G.chest[0], G.y, G.chest[1]]), k1 = await cubes();
      const gate = (await wi()).giant.gate;
      t.ok(rode === 'out' && docked && gate && opened === 48 && k1 === k0 + 3, `onto the pad: Mossback swims you across the lake; into the Ice Fort (its gate open: ${gate}); the chest (+${k1 - k0} cubes)`);
      // out of the gate: back to the shore
      await put(page, G.fort.x0 + 1.6, G.y, G.z, Math.PI / 2, -0.1); await frames(page, 2);
      const home = await page.evaluate(() => new Promise(res => { const g = window.pokecraft, p = g.player, R = g.world.trials.giant, key = (c, d) => document.dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: c, bubbles: true })), t0 = performance.now();
        const go = () => { if (R.state === 'back' || performance.now() - t0 > 120000) { key('KeyW', false); return res(R.state); } p.yaw = Math.PI / 2; key('KeyW', true); requestAnimationFrame(go); }; go(); }));
      const shore = await poll(page, `g.world.trials.giant.state === 'well' && !g.player.carry && g.player.pos.x < ${G.lake.x0} && 1`);
      t.ok(home === 'back' && shore, `out of the gate: on its back again, it swims you back to the shore`);
    }
    if (want('giantend') || ipadEnd) {
      // overnight 2026-12-05 (task A3), Mossback's ending: its little one frozen in the Ice Fort, melted out with Burn through the gaps of the
      // frost guard (hurtgiant.js THAW); then Mossback is well for good and ferries you round the lake (the fort, the Marsh Landing, home)
      const T = await page.evaluate(async () => (await import('/src/hurtgiant.js')).THAW), FAM = await page.evaluate(async () => (await import('/src/hurtgiant.js')).FAMILY_KEY);
      const SP = { x: T.x, z: T.z - 2.1 }; // (where the model player stands: south of the ice, facing north)
      // the model player of the frost guard (tests/waysbots.mjs thawBrain 'skilled'): presses Burn! (E, or the action button's word) a
      // child's moment after a gap's edge reaches its side, through the game's loop. until: 'shells2' | 'free'
      const thawRun = until => page.evaluate(async ([until, SP]) => {
        const g = window.pokecraft, p = g.player, R = g.world.trials.giant, HG = await import('/src/hurtgiant.js'), T = HG.THAW;
        const key = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
        const label = () => g.touch?.cur?.().act.label ?? '';
        let was = false, edge = null, presses = 0;
        return await new Promise(res => {
          const t0 = performance.now();
          const go = () => {
            if (until === 'shells2' && R.shells >= 2) return res({ shells: R.shells, presses });
            if (R.reunited) return res({ free: true, presses, frosted: R.counts.frosted ?? 0 });
            if (performance.now() - t0 > 400000) return res({ timeout: true, shells: R.shells, presses, t: R.t });
            p.pos.x = SP.x; p.pos.z = SP.z; p.lookAt({ x: T.x, y: T.y, z: T.z });
            const open = HG.clearFor(R.shells, HG.angleAt(p.pos), R.thawT) > 0;
            if (open && !was) edge = R.t;
            was = open;
            if (open && edge != null && R.t >= edge + 0.15 && label() === 'Burn!') { key('KeyE', true); key('KeyE', false); presses++; edge = null; }
            requestAnimationFrame(go);
          };
          go();
        });
      }, [until, SP]);
      const ride = (to, aim) => page.evaluate(([to, aim]) => new Promise(res => { const g = window.pokecraft, p = g.player, R = g.world.trials.giant, key = (c, d) => document.dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: c, bubbles: true })), t0 = performance.now();
        const go = () => { if (R.state === to || performance.now() - t0 > 150000) { key('KeyW', false); return res(R.state); } const q = aim === 'pad' ? R.pad() : aim; if (q) p.yaw = Math.atan2(-(q.x - p.pos.x), -(q.z - p.pos.z)); key('KeyW', !!q); requestAnimationFrame(go); }; go(); }), [to, aim]);
      const baby = () => page.evaluate(() => { const i = window.pokecraft.gymLive.of('part:wobble').info(); return { ...i.baby, ice: i.baby.shells, state: i.giant.state, at: i.giant.at, melted: i.giant.shells, reunited: i.giant.reunited }; }); // (ice: shells drawn)
      if (!ipadEnd) {
        // heal Mossback (the model player through the game's loop) unless the giant part already did
        await as('snugbun');
        if ((await page.evaluate(() => window.pokecraft.world.trials.giant.state)) === 'hurt') {
          await put(page, G.start[0], G.y, G.start[1], -Math.PI / 2, -0.1); await frames(page, 2);
          const ok = await giantRun('well');
          t.ok(ok.well && ok.healed === 5, `the ending: Mossback healed first by the model player through the game's loop (${ok.thumps} thumps)`);
        }
        // onto the gold glow (W, real key): it swims you to the Ice Fort; docked, "its little one is frozen"
        await put(page, G.x + 3.5, G.y, G.z + 2.3, -Math.PI / 2, -0.1); await frames(page, 2);
        await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren());
        const toldBaby = await page.evaluate(() => !!window.pokecraft.toldOnce?.has('thing:giantbaby')); // (the giant part may have docked there already)
        const out = await ride('out', 'pad');
        const docked = await poll(page, `g.world.trials.giant.state === 'docked' && g.world.trials.giant.inFort(g.player.pos) && 1`);
        const told = toldBaby ? 'little one is frozen in the ice (told once already)' : await toastLike(page, /frozen in the ice/);
        await put(page, T.x - 1.6, G.y, T.z + 1.8, 0, 0); await look(T.x, T.y, T.z); await frames(page, 4);
        const b0 = await baby();
        await pic('mossback-frozen.png');
        t.ok(out === 'out' && docked && /little one is frozen in the ice/i.test(told) && b0.ice === 4 && b0.shards > 0 && !b0.onShell && b0.colour < 0.8, `the ending: on the gold glow Mossback swims you to the Ice Fort ("${told.split(' | ').find(x => /frozen/.test(x))}"); its little one frozen grey in four shells of ice (${b0.ice}), frost shards guarding it (${b0.shards})`);
        // as Snugbun: E at the ice says why; after three tries the card "Needs Burn" with Blazehound lit; F straight to Blazehound
        const at = [SP.x, G.y, SP.z, Math.PI, 0];
        await tries(page, at, 3);
        await put(page, ...at); await frames(page, 2); await look(T.x, T.y, T.z); await frames(page, 2);
        const a0 = await act(); await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren()); await page.keyboard.press('KeyE'); await frames(page, 3);
        const why = await toastLike(page, /Only fire could melt it/), n0 = await need(page);
        await pic('mossback-needburn.png');
        t.ok(a0 !== 'Burn!' && /Frozen in thick ice! Only fire could melt it/i.test(why) && n0.card && n0.text === 'Needs Burn' && n0.lit.includes('Blazehound') && !n0.lit.includes('Snugbun'), `the ending as Snugbun: no Burn! ("${a0}"), E says why ("${why.split(' | ').pop()}"), after 3 tries "${n0.text}" with ${n0.lit} lit`);
        await page.keyboard.press('KeyF'); await frames(page, 3);
        const sw = (await be(page)).species, a1 = await act();
        t.ok(['blazehound', 'scalewing'].includes(sw) && a1 === 'Burn!', `F goes straight to a burner (${sw}): the button says "${a1}"`);
        // mashing E (real key presses): the frost blows the fire out ("Brr!"), it never gets out
        await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren());
        const f0 = await page.evaluate(() => window.pokecraft.world.trials.giant.counts.frosted ?? 0);
        for (let i = 0; i < 24; i++) { await page.keyboard.press('KeyE'); await frames(page, 2); }
        const brr = await page.evaluate(() => window.pokecraft.toldOnce?.has('thing:giantfrost')), m = await page.evaluate(() => { const R = window.pokecraft.world.trials.giant; return { frosted: (R.counts.frosted ?? 0), reunited: R.reunited, shells: R.shells }; });
        t.ok(m.frosted > f0 && !m.reunited && brr, `mashing E: the frost blows the fire out ${m.frosted - f0} times ("Brr!"), still frozen (${m.shells} shells melted)`);
        // the model player through the game's loop: Burn! as each gap comes round; two shells, then all four
        await page.evaluate(() => { const R = window.pokecraft.world.trials.giant; R.coolUntil = 0; });
        const h2 = await thawRun('shells2');
        await page.evaluate(([SP]) => { const p = window.pokecraft.player; p.pos.x = SP.x - 1.2; p.pos.z = SP.z - 0.9; }, [SP]); // (a step aside for the picture: walking away does not melt the next shell)
        await look(T.x, T.y, T.z); await frames(page, 2); await pic('mossback-melt.png');
        const h4 = await thawRun('free');
        const yay = await page.evaluate(() => document.getElementById('celebrate')?.textContent ?? '');
        const sv = await page.evaluate(([FAM]) => { const g = window.pokecraft; return { key: g.beaten.includes(FAM), saved: (localStorage.getItem('pokecraft-save-v2') || '').includes(FAM), places: g.world.needPlaces.filter(q => q.id === 'icefort' || q.id === 'hurtgiant').length, team: [...g.party, ...(g.awayTeam || []), ...(g.box || [])].length }; }, [FAM]);
        t.ok(h2.shells >= 2 && h4.free && sv.key && sv.saved && sv.places === 0 && sv.team === 3 && /little one is free/.test(yay), `the model player through the game's loop (Burn! a moment after each gap comes round; ${h2.presses + h4.presses} presses, ${h4.frosted} blown out on the way): the little one is free; saved at once (${FAM}), Mossback's places gone, the little one stays with its family (team and box still ${sv.team}) ("${yay}")`);
        // its colours come back; it hops out of the gate onto Mossback's shell
        const onShell = await poll(page, `g.gymLive.of('part:wobble').info().baby.onShell && 1`);
        await put(page, G.dock - 5, G.y, G.z + 4.5, 0, -0.2); // (from the shore: a camera behind your creature in the fort sees only its wings)
        await frames(page, 2);
        await page.evaluate(() => { const g = window.pokecraft, R = g.world.trials.giant; g.player.lookAt({ x: R.gx, y: 21.6, z: R.gz }); }); await frames(page, 3);
        const b1 = await baby();
        await pic('mossback-family.png');
        t.ok(onShell && b1.onShell && b1.ice === 0 && b1.colour > 0.8, `its colours come back (${b1.colour}) and it rides on Mossback's shell`);
        // out of the gate (W): now it ferries you on round the lake to the Marsh Landing
        await put(page, G.fort.x0 + 1.6, G.y, G.z, Math.PI / 2, -0.1); await frames(page, 2);
        await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren());
        const fer = await ride('ferry', { x: G.gate.x - 1, z: G.z });
        await poll(page, `g.world.trials.giant.gz > ${G.z + 3} && 1`);
        await page.evaluate(() => { const p = window.pokecraft.player; p.yaw = Math.PI * 0.85; p.pitch = -0.3; }); await frames(page, 2);
        await pic('mossback-ferry.png');
        const land = await poll(page, `g.world.trials.giant.state === 'well' && g.world.trials.giant.at === 'land' && !g.player.carry && 1`);
        const lt = await toastLike(page, /Marsh Landing/);
        await page.evaluate(() => { const g = window.pokecraft, R = g.world.trials.giant; g.player.lookAt({ x: R.gx, y: 21, z: R.gz }); }); await frames(page, 3);
        await pic('mossback-landing.png');
        t.ok(fer === 'ferry' && land && /Marsh Landing/.test(lt), `out of the gate: Mossback ferries you round the lake to the Marsh Landing ("${lt.split(' | ').find(x => /Landing/.test(x))}"; ${fer}, ${land}, ${JSON.stringify(await page.evaluate(() => { const g = window.pokecraft, R = g.world.trials.giant; return { s: R.state, at: R.at, to: R.to, carry: !!g.player.carry, p: [g.player.pos.x, g.player.pos.y, g.player.pos.z].map(v => +v.toFixed(1)), told: [...(g.toldOnce || [])].filter(k => /giant/.test(k)) }; }))}, ${lt.slice(0, 300)})`);
        // a reload: still well, the little one on its shell, nothing glows, the ferry still runs (the landing's glow takes you home)
        await page.evaluate(() => window.pokecraft.save?.(true));
        await page.reload();
        await page.waitForFunction(() => window.pokecraft?.world, null, { timeout: 120000 });
        await page.evaluate(() => [...document.querySelectorAll('#title-buttons button')].find(b => /Continue/.test(b.textContent))?.click());
        await waitFor(page, () => window.pokecraft.place === 'wobble' && !window.pokecraft.realms.busy && window.pokecraft.world.trials?.giant, null, 120000);
        await frames(page, 8);
        const r = await page.evaluate(() => { const g = window.pokecraft, R = g.world.trials.giant, i = g.gymLive.of('part:wobble').info(); return { state: R.state, healed: R.nHealed, reunited: R.reunited, cur: R.cur, onShell: i.baby.onShell, ice: g.world.get(217, 21, 100), places: g.world.needPlaces.filter(q => q.id === 'icefort' || q.id === 'hurtgiant').length }; });
        t.ok(['well', 'ferry', 'back'].includes(r.state) && r.healed === 5 && r.reunited && r.cur < 0 && r.onShell && r.ice === 0 && r.places === 0, `after a reload: Mossback still well for good (${JSON.stringify(r)}), the little one on its shell`);
        await poll(page, `g.world.trials.giant.state === 'well' && 1`); // (it may be swimming to you: you were set down at the Marsh Landing)
        if ((await page.evaluate(() => window.pokecraft.world.trials.giant.at)) !== 'home') { const S = await page.evaluate(async () => (await import('/src/hurtgiant.js')).STOPS.home.set); await put(page, S[0], G.y, S[1], 0, 0); await poll(page, `g.world.trials.giant.state === 'well' && g.world.trials.giant.at === 'home' && 1`); } // (standing by the lake calls it home)
        const pad = await page.evaluate(() => window.pokecraft.world.trials.giant.pad());
        await put(page, pad.x + 2.5, G.y, pad.z, Math.PI / 2, -0.1); await frames(page, 2);
        const r2 = await page.evaluate(() => new Promise(res => { const g = window.pokecraft, p = g.player, R = g.world.trials.giant, key = (c, d) => document.dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: c, bubbles: true })), t0 = performance.now(); const go = () => { if (R.state !== 'well' || performance.now() - t0 > 150000) { key('KeyW', false); return res(R.state); } const q = R.pad(); p.yaw = Math.atan2(-(q.x - p.pos.x), -(q.z - p.pos.z)); key('KeyW', true); requestAnimationFrame(go); }; go(); }));
        const homeAgain = await poll(page, `(g.world.trials.giant.state === 'well' || g.world.trials.giant.state === 'docked') && !g.player.carry && g.world.trials.giant.at`);
        t.ok(r2 === 'out' && homeAgain === 'dock', `after the reload it waits at home: its gold glow and the ferry runs on (to the fort: ${homeAgain})`);
      } else {
        // iPad: the ending with taps (Mossback well already, docked at the fort; the heal and the ride are the desktop's)
        await page.evaluate(async () => { const g = window.pokecraft, R = g.world.trials.giant, HG = await import('/src/hurtgiant.js'); R.reset(); R.healed = HG.SORES.map(() => true); R.order = []; R.state = 'docked'; R.atk = null; R.cur = -1; R.gx = HG.GIANT.dock; R.at = 'dock'; });
        await as('snugbun');
        const at = [SP.x, G.y, SP.z, Math.PI, 0];
        await tries(page, at, 3);
        await put(page, ...at); await frames(page, 2); await look(T.x, T.y, T.z); await frames(page, 2);
        await page.tap('#btn-act'); await frames(page, 3);
        const why = await toastLike(page, /Only fire could melt it/), n0 = await need(page);
        await page.tap('#btn-place'); await frames(page, 3);
        const sw = (await be(page)).species, a1 = await act();
        t.ok(/Only fire could melt it/i.test(why) && n0.text === 'Needs Burn' && ['blazehound', 'scalewing'].includes(sw) && a1 === 'Burn!', `iPad: the action button at the ice as Snugbun says why ("${why.split(' | ').pop()}"), "${n0.text}", one tap Swap to a burner (${sw}): the round button says "${a1}"`);
        // the model player's moments, tapping the round button
        const SPi = SP;
        const tapAt = await page.evaluate(() => { const r = document.getElementById('btn-act').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
        let shells = 0, taps = 0;
        const tEnd = Date.now() + 400000, log = [];
        for (let k = 0; k < 60 && Date.now() < tEnd && !(await page.evaluate(() => window.pokecraft.world.trials.giant.reunited)); k++) {
          const now = await page.evaluate(async ([SP]) => { const g = window.pokecraft, p = g.player, R = g.world.trials.giant, HG = await import('/src/hurtgiant.js'), T = HG.THAW; p.pos.x = SP.x; p.pos.z = SP.z; p.lookAt({ x: T.x, y: T.y, z: T.z });
            // wait in the page until a gap's edge has come round and a moment more (as the desktop's model player does)
            return await new Promise(res => { let was = R.shells < T.shells.length && HG.clearFor(R.shells, HG.angleAt(p.pos), R.thawT) > 0, edge = null; const t0 = performance.now(); const go = () => { if (R.reunited || R.shells >= T.shells.length) return res(false); const open = HG.clearFor(R.shells, HG.angleAt(p.pos), R.thawT) > 0; if (open && !was) edge = R.t; was = open; if ((edge != null && R.t >= edge + 0.15) || performance.now() - t0 > 20000) return res(edge != null); requestAnimationFrame(go); }; go(); });
          }, [SPi]);
          if (process.env.WAYS_DEBUG) console.log(`      thaw tap ${k}: edge ${now}, ${JSON.stringify(await page.evaluate(() => { const g = window.pokecraft, R = g.world.trials.giant; return { t: +R.t.toFixed(2), playing: g.playing?.(), shells: R.shells, state: R.state, act: g.touch?.cur?.().act.label, pos: [g.player.pos.x, g.player.pos.y, g.player.pos.z].map(v => +v.toFixed(1)) }; }))}`);
          if (!now) continue;
          await page.touchscreen.tap(tapAt[0], tapAt[1]); taps++;
          shells = await page.evaluate(() => window.pokecraft.world.trials.giant.shells);
          await frames(page, 2);
          log.push(await page.evaluate(() => { const R = window.pokecraft.world.trials.giant; return `${R.shells}/${R.counts.frosted ?? 0}/${R.counts.flameout ?? 0}/${R.counts.cold ?? 0}${R.flame ? 'f' : ''}`; }));
        }
        await frames(page, 4);
        const r = await baby();
        await put(page, T.x - 1.6, G.y, T.z + 1.8, 0, 0); await look(T.x, T.y, T.z); await frames(page, 2);
        await pic('mossback-ipad.png');
        t.ok(r.reunited, `iPad: tapping the round button as each gap comes round (${taps} taps; shells / blown out / fizzled / cold after each: ${log.join(' ')}): the little one is free`);
      }
    }
    if (ipadOld) {
      // a tap on the glowing thorn heals it (Snugbun beside it)
      const tapped = await page.evaluate(async () => {
        const g = window.pokecraft, p = g.player, R = g.world.trials.giant, HG = await import('/src/hurtgiant.js');
        R.reset(); R.nextAtk = R.t + 30; R.cur = 3; R.last = 3; R.until = R.t + 30;
        const s = HG.healSpot(3, 2.4); p.pos.set(s.x, 21, s.z); p.vel.set(0, 0, 0); p.lookAt(HG.soreAt(3)); return true;
      });
      await frames(page, 4);
      const xy = await page.evaluate(async () => { const g = window.pokecraft, HG = await import('/src/hurtgiant.js'), THREE = await import('three'), c = HG.soreAt(3), v = new THREE.Vector3(c.x, c.y, c.z).project(g.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; });
      await page.touchscreen.tap(xy[0], xy[1]); await frames(page, 3);
      const cast = await page.evaluate(() => !!window.pokecraft.world.trials.giant.casting || window.pokecraft.world.trials.giant.healed[3]);
      await pic('heal-ipad-giant.png');
      t.ok(tapped && cast, `iPad: a tap on the glowing thorn heals it (at ${xy.map(Math.round)})`);
    }
    if (want('marsh') || ipadOld) {
      // into the marsh as Blazehound: the meter, the ink rising, the line; E says why; the card
      await as('blazehound');
      await put(page, I.mouth[0], I.y, I.mouth[1], Math.PI, -0.1); await frames(page, 2);
      if (ipad) await page.evaluate(() => { window.pokecraft.player.pos.z = 125.5; }); else { await page.keyboard.down('w'); await poll(page, `g.player.pos.z > ${I.ink0 + 1.2} && 1`); await page.keyboard.up('w'); }
      const inLine = await toastLike(page, /Ink!/);
      await tries(page, [I.mouth[0], I.y, I.ink0 + 3, Math.PI, -0.1], 3);
      await fresh(); await frames(page, 4);
      const m0 = await wi(), a0 = await act();
      await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren()); await press();
      const why = await toastLike(page, /Only a creature that can Heal/), n0 = await need(page);
      await pic(ipad ? 'heal-ipad-marsh-in.png' : 'marsh-in.png');
      t.ok(m0.marshShown && m0.hud.length === 3 && m0.hud.every(f => f <= 62) && !m0.panel && /Ink!/.test(inLine) && a0 === '' && /Only a creature that can Heal/i.test(why) && n0.text === 'Needs Heal' && n0.lit === 'Snugbun', `${tag}into the Ink Marsh as Blazehound: the team list (top left) shows the three with their HP down to ${m0.hud.join(' / ')} % and no marsh panel (the first time: "${inLine.split(' | ').find(x => /Ink!/.test(x))}"); no word, E says why ("${why.split(' | ').pop()}"); the card "${n0.text}" (${n0.lit})`);
      // Swap to Snugbun: Heal!, clean again, the badge rests
      await swap(); await fresh(); await frames(page, 3);
      const a1 = await act(); await press();
      const washed = await poll(page, `g.world.trials.marsh.counts.washed > 0 && 1`); await frames(page, 2);
      const m1 = await wi();
      await pic(ipad ? 'heal-ipad-marsh.png' : 'marsh-heal.png');
      await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren()); await press(); const rest = await toastLike(page, /rest/);
      t.ok(a1 === 'Heal!' && washed && m1.marsh.meter > 0.9 && m1.marsh.rest > 0 && m1.hud.every(f => f >= 95) && /rest/i.test(rest), `${tag}Swap to Snugbun: "${a1}", washed clean (${m1.marsh.meter}), its badge resting ${m1.marsh.rest} s ("${rest}")`);
    }
    if (want('marsh') && !ipad) {
      // owner 2026-12-05: the ink is the team's real HP. Low: the portraits shake; the creature you are faints: the next takes over; all
      // fainted: back to the edge, rested (full HP)
      const f0 = await page.evaluate(() => window.pokecraft.world.trials.marsh.counts.fainted ?? 0), sw0 = await page.evaluate(() => window.pokecraft.world.trials.marsh.counts.swap ?? 0);
      const you0 = (await be(page)).species;
      await page.evaluate(() => { const R = window.pokecraft.world.trials.marsh; R.setAll(0.2, 0.06); }); await frames(page, 2);
      const lowSeen = await poll(page, `[...document.querySelectorAll('#party-mini .hpbar > div')].some(d => parseFloat(d.style.width) < 25) && 1`); // (the HUD's HP bars show it)
      await pic('marsh-low.png');
      const swapped = await poll(page, `(g.world.trials.marsh.counts.swap ?? 0) > ${sw0} && g.being.info().species`);
      const swapLine = await page.evaluate(() => window.pokecraft.toldOnce?.has('thing:inkswap')) && !(await toasts(page)).includes('Fainted') ? '(told once already)' : await toastLike(page, /Fainted in the ink/);
      const hpReal = await page.evaluate(() => { const g = window.pokecraft; return g.being.squad().map(c => c.hp); });
      const z2 = await poll(page, `(g.world.trials.marsh.counts.fainted ?? 0) > ${f0} && g.player.pos.z`);
      const faint = await page.evaluate(() => window.pokecraft.toldOnce?.has('thing:inkfaint')) && !(await toasts(page)).includes('All fainted') ? '(told once already)' : await toastLike(page, /All fainted/);
      const full = await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); return g.being.squad().every(c => c.hp === S.statsFor(c).maxHp); });
      t.ok(lowSeen && swapped && swapped !== you0 && hpReal.some(h => h < 20) && z2 < I.ink0 && full && /All fainted/.test(faint), `the ink takes REAL HP (${JSON.stringify(hpReal)}): low = the team list's HP bars; ${you0} faints, ${swapped} takes over ("${swapLine}"); all fainted: back to the edge (z ${z2?.toFixed?.(1)}), rested ("${faint}")`);
      await as('snugbun');
      // a geyser bubbling and splashing on you
      await page.evaluate(([I]) => { const g = window.pokecraft, R = g.world.trials.marsh, p = g.player; R.reset(); R.setAll(1); p.pos.set(I.cols[1], I.y, I.rows[2] - 0.5); p.vel.set(0, 0, 0); p.yaw = Math.PI; p.pitch = -0.5;
        const ph = (((2 * 0.41 + 0.27) % 1) + 1) % 1 * I.period; R.t = ph + I.period - I.warn * 0.4; }, [I]);
      await frames(page, 2); const b1 = await wi();
      await page.evaluate(() => { window.pokecraft.player.yaw = 0; window.pokecraft.player.pos.z -= 3.4; }); await frames(page, 1);
      await pic('marsh-bubble.png');
      await page.evaluate(([I]) => { window.pokecraft.player.pos.z = I.rows[2] - 0.5; }, [I]);
      const sp = await poll(page, `g.world.trials.marsh.counts.splashed > 0 && g.world.trials.marsh.meter`);
      await page.evaluate(() => { window.pokecraft.player.pos.z -= 3.4; }); await frames(page, 1);
      await pic('marsh-splash.png');
      t.ok(b1.bubbles > 0 && sp < 0.75, `a geyser bubbles (${b1.bubbles} bubbles), then splashes on you: the ink jumps up (meter ${sp?.toFixed?.(2)})`);
      // the model player (tests/waysbots.mjs marshBrain 'skilled') through the game's loop over the last three rows, to the chest
      const run = await page.evaluate(async ([I]) => {
        const g = window.pokecraft, p = g.player, R = g.world.trials.marsh, IM = await import('/src/inkmarsh.js');
        const key = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
        let w = false; const W = on => { if (on !== w) { key('KeyW', on); w = on; } };
        R.reset(); R.setAll(1); p.pos.set(215, I.y, I.rows[12] - I.r - 0.4); p.vel.set(0, 0, 0); R.wasIn = true;
        const s0 = R.counts.splashed ?? 0, f0 = R.counts.fainted ?? 0, w0 = R.counts.washed ?? 0, hit = [];
        return await new Promise(res => {
          const t0 = performance.now();
          const go = () => {
            const pos = p.pos;
            if (pos.z > I.ink1 + 1.2 || (R.counts.fainted ?? 0) > f0 || performance.now() - t0 > 400000) { W(false); return res({ timeout: performance.now() - t0 > 400000, meter: +R.meter.toFixed(2), at: hit, z: pos.z, splashed: (R.counts.splashed ?? 0) - s0, fainted: (R.counts.fainted ?? 0) - f0, washed: (R.counts.washed ?? 0) - w0 }); }
            if ((R.counts.splashed ?? 0) > s0 + hit.length) hit.push(`${pos.z.toFixed(2)}@${(R.t % 100).toFixed(2)}`);
            if (R.meter < 0.7 && g.touch?.cur?.().act.label === 'Heal!') { key('KeyE', true); key('KeyE', false); }
            p.yaw = Math.atan2(-(215 - pos.x), -(I.pal[1] - pos.z));
            const row = I.rows.findIndex(z => z + I.r + 0.35 > pos.z);
            if (row < 0) { W(true); return requestAnimationFrame(go); }
            const edge = I.rows[row] - I.r - 0.5; // (a little further back than the bots' brain: the slow test browser stops late)
            if (pos.z < edge - 0.05 || pos.z > edge + 0.15) { W(true); return requestAnimationFrame(go); }
            const gg = IM.geyserAt(row, 1, R.t);
            W(gg.st === 'still' && gg.since < I.splash + 0.15); // (a key press reaches the game a frame late: no head start in the last of the splash)
            requestAnimationFrame(go);
          };
          go();
        });
      }, [I]);
      await frames(page, 3);
      // the end (owner 2026-12-05: not just a chest): Rubbit grey in the spilled ink. E (Heal!) and keep still: free, the marsh rubbed
      // out for good (saved), Rubbit in your box (three come along here)
      const KEY = 'pw:wobble:inkclean', count = () => page.evaluate(() => { const g = window.pokecraft; return [...g.party, ...(g.awayTeam || []), ...(g.box || [])].filter(c => c.species === 'rubbit').length; });
      await page.evaluate(([x, z]) => { const p = window.pokecraft.player; p.pos.set(x + 0.4, 21, z - 2.6); p.vel.set(0, 0, 0); }, I.pal);
      await look(I.pal[0], I.y + 0.5, I.pal[1]); await frames(page, 3);
      const r0 = await wi(), c0 = await count(), spot = await page.evaluate(() => window.pokecraft.toldOnce?.has('thing:rubbit'));
      await pic('marsh-rubbit.png');
      await page.keyboard.press('KeyE');
      const freed = await poll(page, `g.world.trials.marsh.clean && g.world.trials.marsh.t`);
      await frames(page, 4); await pic('marsh-free.png');
      const r1 = await page.evaluate(([KEY]) => { const g = window.pokecraft, p = g.player; return { key: g.beaten.includes(KEY), saved: (localStorage.getItem('pokecraft-save-v2') || '').includes(KEY), sticky: g.world.stickyAt({ x: 215, y: 21, z: 150 }), party: g.party.length }; }, [KEY]), c1 = await count(), m3 = await wi();
      t.ok(run.z > I.ink1 + 1.2 && !run.splashed && !run.fainted && run.washed >= 0 && m3.marsh.hp.every(h => h > 0), `the model player through the game's loop: waiting for each geyser to splash, over the last rows to the clean island (${JSON.stringify(run)}); all still standing`);
      t.ok(r0.rubbit && r0.rubbitGrey && r0.mword === 'Heal!' && spot && freed && r1.key && r1.saved && r1.sticky == null && c1 === c0 + 1 && r1.party === 3 && m3.marsh.clean && !m3.splash, `the end: Rubbit grey in the spilled ink (told once you came close: ${spot}; the word ${r0.mword}); E and keeping still frees it: the marsh is rubbed out for good (saved, not sticky, no geysers), Rubbit joins (${c0} -> ${c1}; the team stays three)`);
      await page.evaluate(([KEY]) => { const g = window.pokecraft, R = g.world.trials.marsh; g.beaten = g.beaten.filter(k => k !== KEY); R.setClean(false); }, [KEY]); await frames(page, 2);
      // walking straight on (W held, real key) through the first rows: splashed
      await page.evaluate(([I]) => { const g = window.pokecraft, R = g.world.trials.marsh, p = g.player; R.reset(); R.setAll(1); p.pos.set(215, I.y, I.ink0 + 0.5); p.vel.set(0, 0, 0); p.yaw = Math.PI; }, [I]);
      const s1 = await page.evaluate(() => window.pokecraft.world.trials.marsh.counts.splashed ?? 0);
      await page.keyboard.down('w');
      const zs = await poll(page, `(g.world.trials.marsh.counts.splashed ?? 0) > ${s1} && g.player.pos.z`);
      await page.keyboard.up('w');
      t.ok(zs > I.ink0, `walking straight on (W held): a geyser splashes on you (at z ${zs?.toFixed?.(1)})`);
    }
    await page.close();
  }

  if (want('burrow') || want('burrowipad')) for (const dev of [want('burrow') && null, want('burrowipad') && 'iPad (gen 7) landscape'].filter(x => x !== false)) {
    // the Burrow Run (owner 2026-12-05, burrowrun.js): dig your way through a stone hill; the earth falls back in behind you; at each fork
    // dig where the worm is (a scribble curls out of every dead end)
    const ipad = !!dev, tag = ipad ? 'iPad: ' : '';
    const page = await openGame(browser, base, { query: '?preview', ...(dev ? { contextOptions: devices[dev] } : {}) });
    await newGame(page, 0);
    await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = [S.makeCreature('scalewing', 30), S.makeCreature('rattlepup', 30), S.makeCreature('snugbun', 30)]; });
    await intoWobble(page, { creature: true });
    const fs = await import('node:fs'), DIR = path.join(ROOT, 'plans', 'chapter3', 'burrow'); fs.mkdirSync(DIR, { recursive: true });
    const pic = async name => { await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren()); await page.screenshot({ path: path.join(DIR, name), timeout: 180000 }); console.log(`    screenshot plans/chapter3/burrow/${name}`); };
    const act = () => page.evaluate(() => window.pokecraft.touch?.cur?.().act.label ?? '');
    const look = (x, y, z) => page.evaluate(([x, y, z]) => window.pokecraft.player.lookAt({ x, y, z }), [x, y, z]);
    const bw = () => page.evaluate(() => { const i = window.pokecraft.gymLive.of('part:wobble').info(); return { ...i.burrow, clues: i.burrowClues, dirt: i.burrowDirt, word: i.burrowWord }; });
    const BW = await page.evaluate(() => { const R = window.pokecraft.world.burrow; return { g: R.g, f: R.f, start: R.start, z1: R.z1, x0: R.x0, chest: R.chest, door: R.door, cells: R.cells.map(c => ({ k: c.k, x: c.x, z: c.z, parent: c.parent, kids: c.kids, leaf: c.leaf, dead: c.dead })) }; });
    const route = []; for (let c = BW.cells.find(q => q.leaf === 'room'); c; c = c.parent != null ? BW.cells[c.parent] : null) route.unshift(c.k);
    const face = k => { const c = BW.cells[k], p = c.parent != null ? BW.cells[c.parent] : { x: c.x, z: c.z + 1 }; return [c.x + 0.5 - (c.x - p.x) * 0.48, BW.f + 0.9, c.z + 0.5 - (c.z - p.z) * 0.48]; };
    const front = [BW.start[0], BW.g + 1, BW.z1 + 1.45, 0, -0.1];
    const cubes = () => page.evaluate(() => window.pokecraft.cubes);
    const as = async sp => { for (let k = 0; k < 3 && (await be(page)).species !== sp; k++) await page.keyboard.press(['Digit1', 'Digit2', 'Digit3'][['scalewing', 'rattlepup', 'snugbun'].indexOf(sp)]).then(() => frames(page, 3)); };
    if (!ipad) { // the hill from the south (the worm on the entrance's earth) and from its top (the chest under the skylight, sparkling)
      await as('scalewing');
      await put(page, BW.start[0] + 2.5, BW.g + 1, BW.z1 + 5, 0.45, -0.12); await frames(page, 4);
      const far = await bw();
      await pic('burrow-start.png');
      await put(page, BW.chest[0] + 0.5, BW.f + 6, BW.chest[1] + 4, 0, -0.9); await frames(page, 4);
      await pic('burrow-top.png');
      t.ok(far.clues >= 6 && far.faces.length === 1 && far.faces[0].worm && !far.open.length, `the Burrow Run from the south: a stone hill, a worm wriggling out of the soft earth in its face (${far.clues} pieces drawn: the worm, the chest's sparkles)`);
    }
    // the entrance as Scalewing: no word, a press says why; after 3 tries the card (Needs Dig, Rattlepup lit); Swap: "Dig!"
    await as('scalewing');
    await tries(page, front, 3, [112.5, 11, 150.5]); // (from the meadow: the usual far spot is right beside the Burrow Run)
    await put(page, ...front); await frames(page, 2); await look(...face(0)); await frames(page, 2);
    const a0 = await act();
    if (ipad) await page.tap('#btn-act'); else await page.keyboard.press('KeyE');
    await frames(page, 3);
    const why = await toasts(page), n0 = await need(page);
    t.ok(a0 === '' && /soft earth/i.test(why) && n0.card && n0.text === 'Needs Dig' && n0.lit === 'Rattlepup', `${tag}the Burrow Run's entrance as Scalewing: no word ("${a0}"), a press says why ("${why}"), after 3 tries "${n0.text}" with ${n0.lit} lit`);
    if (!ipad) await pic('burrow-without.png');
    if (ipad) await page.tap('#btn-place'); else await page.keyboard.press('KeyF');
    await frames(page, 3); await put(page, ...front); await look(...face(0)); await frames(page, 2);
    const a1 = await act(), who = (await be(page)).species;
    t.ok(who === 'rattlepup' && a1 === 'Dig!', `${tag}Swap goes straight to ${who}; at the entrance's earth the button says "${a1}"`);
    if (!ipad) {
      // naive, real keys: E once at the entrance, then W held: in, up to the earth ahead; the earth falls back in: puffed out to the start
      await page.keyboard.press('KeyE');
      await poll(page, `g.world.trials.burrow.cells[0].open != null && 1`);
      await page.keyboard.down('w');
      const caught = await poll(page, `(g.world.trials.burrow.counts.caught ?? 0) > 0 && g.player.pos.z`);
      await page.keyboard.up('w'); await frames(page, 3);
      const told = await toasts(page), last = await page.evaluate(() => window.pokecraft.world.trials.burrow.lastCaught);
      t.ok(last === 'fill' && caught > BW.z1 + 1 && /fell back in/i.test(told), `${tag}E once and W held: in to the earth ahead; the earth falls back in behind: puffed out to the start (z ${caught?.toFixed?.(1)}, "${told}")`);
      // naive, key events through the game's loop: always digging straight on, E pressed whenever the button says Dig!: the first fork's
      // way straight on (toward the chest) is a dead end: the scribble, a cave-in, puffed out
      const mash = await page.evaluate(async () => {
        const g = window.pokecraft, p = g.player, R = g.world.trials.burrow, W = g.world.burrow, cells = W.cells;
        const key = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
        R.reset(); p.pos.set(cells[0].x + 0.5, W.g + 1, cells[0].z + 1.45); p.vel.set(0, 0, 0);
        const c0 = R.counts.caught ?? 0; let cur = -1;
        return await new Promise(res => {
          const t0 = performance.now();
          const go = () => {
            if ((R.counts.caught ?? 0) > c0 || R.spoilAt != null || performance.now() - t0 > 300000) { key('KeyW', false); return res({ spoil: R.spoilAt != null, caught: R.lastCaught, cur }); }
            const kids = cur < 0 ? [0] : cells[cur].kids, c = cur < 0 ? { x: cells[0].x, z: cells[0].z + 1 } : cells[cur];
            const next = kids.find(k => cells[k].x === c.x && cells[k].z === c.z - 1); // (straight on: north)
            if (next != null && R.cells[next].open != null) { const n = cells[next]; p.yaw = Math.atan2(-(n.x + 0.5 - p.pos.x), -(n.z + 0.5 - p.pos.z)); key('KeyW', true); if (Math.hypot(p.pos.x - n.x - 0.5, p.pos.z - n.z - 0.5) < 0.35) cur = next; }
            else { p.lookAt({ x: c.x + 0.5, y: W.f + 0.9, z: c.z - 0.5 }); key('KeyW', true); if (g.touch?.cur?.().act.label === 'Dig!') { key('KeyE', true); key('KeyE', false); } }
            requestAnimationFrame(go);
          };
          go();
        });
      });
      await pic('burrow-scribble.png');
      const caught2 = await poll(page, `g.world.trials.burrow.lastCaught === 'scribble' && g.player.pos.z`);
      const told2 = await toasts(page);
      t.ok(mash.spoil && caught2 > BW.z1 + 1, `${tag}digging straight on (E whenever it says Dig!): the first fork's way on toward the chest is a dead end: the scribble, the tunnel caves in, puffed out (cell ${mash.cur}, "${told2}")`);
      // skilled, key events through the game's loop: at each face look for the worm and dig there; the chest room, its chest, the back door
      const run = (fresh, stopAt) => burrowKeys(page, route, route.map(face), fresh, stopAt); // (B1: hoisted for burrowend)
      const atFork1 = await run(true, 1);
      const fi = await bw();
      await pic('burrow-fork.png'); // (at the first fork: the worm on the way on, scribbles on the dead ends)
      const atFork2 = await run(false, 2);
      await pic('burrow-fork2.png');
      const ran = await run(false, 0);
      await frames(page, 3);
      const inRoom = await bw();
      await page.evaluate(([x, z, f]) => window.pokecraft.player.lookAt({ x: x + 0.5, y: f + 0.5, z: z + 0.5 }), [BW.chest[0], BW.chest[1], BW.f]); await frames(page, 3);
      await pic('burrow-chest.png');
      const c0 = await cubes(); await page.keyboard.press('KeyE'); await frames(page, 3);
      const opened = await page.evaluate(([x, y, z]) => window.pokecraft.world.get(x, y, z), [BW.chest[0], BW.f, BW.chest[1]]), c1 = await cubes();
      const worms = fi.faces.filter(q => q.worm).length, scribbles = fi.faces.length - worms;
      t.ok(atFork1.fork === route[atFork1.i] && worms === 1 && scribbles === 2 && fi.clues >= 6 + 2 * 7 && atFork2.fork != null && ran.room && ran.forks === 5 && inRoom.door && opened === 48 && c1 === c0 + 3,
        `the Burrow Run, key events through the game's loop: at the first fork ${fi.faces.length} faces to dig (${worms} with the worm, ${scribbles} with a scribble; ${fi.clues} pieces drawn); digging where the worm is at each of the ${ran.forks} forks: the chest room; its back door opens from inside (${inRoom.door}); the chest (+${c1 - c0} cubes)`);
      // B1: stepping into the den freed the mole family (burrowend checks that); taken back here (as "Start this world over") for the old checks
      await page.evaluate(() => { const g = window.pokecraft; g.beaten = g.beaten.filter(k => k !== 'pw:wobble:moles'); g.world.trials.burrow.setFreed(false); });
      // the earth falling back in, seen from inside (the run's clock held still for the picture): a crack, crumbs, the curtain coming down
      const fill = await page.evaluate(([route]) => {
        const g = window.pokecraft, p = g.player, R = g.world.trials.burrow, W = g.world.burrow, cells = W.cells;
        R.reset(); const t = R.ct ?? R.t, at = (k, s) => { R.dugOut(R.cells[k]); R.cells[k].open = t - s; };
        at(route[0], 2.45); at(route[1], 2.1); at(route[2], 1.6); at(route[3], 0.2);
        const c = cells[route[3]]; p.pos.set(c.x + 0.5, W.f, c.z + 0.5); p.vel.set(0, 0, 0); p.yaw = Math.PI; p.pitch = -0.05;
        window.__bwStep = R.step; R.step = () => []; // (held still)
        return R.cells.filter(C => R.stateOf(C.c.k).falling).length;
      }, [route]);
      await frames(page, 4);
      const dirt = (await bw()).dirt;
      await pic('burrow-fill.png');
      await page.evaluate(() => { const R = window.pokecraft.world.trials.burrow; R.step = window.__bwStep; R.reset(); });
      t.ok(fill >= 2 && dirt >= 10, `the earth falling back in behind you is drawn: ${fill} blocks falling in (${dirt} pieces: cracks in their roofs, crumbs trickling down, a curtain of earth)`);
      await page.evaluate(([x, z, f]) => { const p = window.pokecraft.player; p.yaw = 0; p.pitch = 0; p.pos.set(x + 0.5, f, z + 1.6); p.vel.set(0, 0, 0); }, [BW.door[0], BW.door[1], BW.f]); await frames(page, 3);
      await page.keyboard.down('w'); const out = await poll(page, `g.player.pos.z < ${BW.door[1] - 0.6} && g.player.pos.z`); await page.keyboard.up('w'); await frames(page, 4);
      const shut = await page.evaluate(([x, z, f]) => window.pokecraft.world.get(x, f, z), [BW.door[0], BW.door[1], BW.f]);
      t.ok(out && shut !== 0, `the Burrow Run: out through the back door (z ${out?.toFixed?.(1)}); behind you it is shut again (block ${shut}): nobody gets in that way`);
    }
    if (ipad) {
      // a tap on the entrance's earth (where it is on the screen) digs it; the joystick walks in; at each face a tap on the worm's earth
      await put(page, ...front); await look(...face(0)); await frames(page, 3);
      const xyOf = ([x, y, z]) => page.evaluate(async ([x, y, z]) => { const g = window.pokecraft, THREE = await import('three'); g.camera.updateMatrixWorld(); const v = new THREE.Vector3(x, y, z).project(g.camera); return [(v.x + 1) / 2 * window.innerWidth, (1 - v.y) / 2 * window.innerHeight]; }, [x, y, z]);
      const d0 = await page.evaluate(() => window.pokecraft.world.trials.burrow.counts.dug ?? 0);
      const xy = await xyOf(face(0)); await page.touchscreen.tap(xy[0], xy[1]);
      const d1 = await poll(page, `(g.world.trials.burrow.counts.dug ?? 0) > ${d0} && g.world.trials.burrow.counts.dug`);
      // the joystick held up (real touches): in through the open earth; the view turned along the way (as a finger's drag would); at each
      // face it stops: a tap on the next face (the worm's at the fork)
      const cdp = await page.context().newCDPSession(page), joy = await page.evaluate(() => { const r = document.getElementById('joystick').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
      let i = 0, tapsOk = 0;
      for (; i < 5; i++) { // to the first fork (cells 1..4: route[4] is the fork's way on)
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: joy[0], y: joy[1], id: 1 }] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: joy[0], y: joy[1] - 30, id: 1 }] });
        const at = await page.evaluate(async ([k]) => {
          const g = window.pokecraft, p = g.player, c = g.world.burrow.cells[k];
          return await new Promise(res => { const t0 = performance.now(); const go = () => { p.yaw = Math.atan2(-(c.x + 0.5 - p.pos.x), -(c.z + 0.5 - p.pos.z)); if (Math.hypot(p.pos.x - c.x - 0.5, p.pos.z - c.z - 0.5) < 0.3 || performance.now() - t0 > 120000) return res(Math.hypot(p.pos.x - c.x - 0.5, p.pos.z - c.z - 0.5)); requestAnimationFrame(go); }; go(); });
        }, [route[i]]);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await frames(page, 1);
        if (at > 0.3) break;
        const f = face(route[i + 1]);
        await page.evaluate(([x, y, z]) => window.pokecraft.player.lookAt({ x, y: y + 0.15, z: z + 0.2 }), f); await frames(page, 1); // (turned toward it, a little to the side: a tap, not the crosshair)
        if (i === 3) await pic('burrow-ipad.png');
        const n0 = await page.evaluate(() => window.pokecraft.world.trials.burrow.counts.dug ?? 0);
        const xy2 = await xyOf(f); await page.touchscreen.tap(xy2[0], xy2[1]);
        if (await poll(page, `(g.world.trials.burrow.counts.dug ?? 0) > ${n0} && 1`)) tapsOk++; else break;
        if ((await page.evaluate(() => window.pokecraft.world.trials.burrow.counts.caught ?? 0)) > 0) break;
      }
      const ok = await page.evaluate(([k]) => window.pokecraft.world.trials.burrow.cells[k].open != null, [route[5]]);
      t.ok(d1 > d0 && tapsOk === 5 && ok, `iPad: a tap on the entrance's earth digs it; the joystick walks in; a tap on each face digs it, the worm's at the first fork too (${tapsOk} taps, the way on open: ${ok})`);
    }
    t.ok(!page.errors.length, `${tag}the Burrow Run: no page errors (${page.errors.join('; ')})`);
    await page.context().close();
  }
  if (want('burrowend') || want('burrowendipad')) for (const dev of [want('burrowend') && null, want('burrowendipad') && 'iPad (gen 7) landscape'].filter(x => x !== false)) {
    // B1 (overnight 2026-12-05/06): the Burrow Run's ending: a mole family trapped grey in the den; dig your way to them and step in:
    // freed (saved at once, celebrated), the way through the hill open for good (also after a reload), the family at Inkpot Camp
    const ipad = !!dev, tag = ipad ? 'iPad: ' : '', FAM = 'pw:wobble:moles';
    const page = await openGame(browser, base, { query: '?preview', ...(dev ? { contextOptions: devices[dev] } : {}) });
    await newGame(page, 0);
    await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = [S.makeCreature('scalewing', 30), S.makeCreature('rattlepup', 30), S.makeCreature('snugbun', 30)]; });
    await intoWobble(page, { creature: true });
    const fs = await import('node:fs'), DIR = path.join(ROOT, 'plans', 'chapter3', 'burrow'); fs.mkdirSync(DIR, { recursive: true });
    const pic = async name => { await page.screenshot({ path: path.join(DIR, name), timeout: 180000 }); console.log(`    screenshot plans/chapter3/burrow/${name}`); };
    const info = () => page.evaluate(() => { const g = window.pokecraft, i = g.gymLive.of('part:wobble').info(); return { ...i.burrow, moles: i.moles, camp: i.campFriends, key: g.beaten.includes('pw:wobble:moles'), saved: (localStorage.getItem('pokecraft-save-v2') || '').includes('pw:wobble:moles'), need: g.world.needPlaces.some(q => q.id === 'burrowrun') }; });
    const BW = await page.evaluate(() => { const R = window.pokecraft.world.burrow; return { g: R.g, f: R.f, start: R.start, z1: R.z1, chest: R.chest, door: R.door, moles: R.moles, cells: R.cells.map(c => ({ k: c.k, x: c.x, z: c.z, parent: c.parent, kids: c.kids, leaf: c.leaf, dead: c.dead })) }; });
    const route = []; for (let c = BW.cells.find(q => q.leaf === 'room'); c; c = c.parent != null ? BW.cells[c.parent] : null) route.unshift(c.k);
    const face = k => { const c = BW.cells[k], p = c.parent != null ? BW.cells[c.parent] : { x: c.x, z: c.z + 1 }; return [c.x + 0.5 - (c.x - p.x) * 0.48, BW.f + 0.9, c.z + 0.5 - (c.z - p.z) * 0.48]; };
    const as = async sp => { for (let k = 0; k < 3 && (await be(page)).species !== sp; k++) { if (ipad) await page.tap('#btn-place'); else await page.keyboard.press('KeyF'); await frames(page, 3); } };
    // W held along points (key events through the game's loop, the view turned along the way) -> { caught, at }
    const walk = pts => page.evaluate(pts => new Promise(res => {
      const g = window.pokecraft, p = g.player, R = g.world.trials.burrow, c0 = R.counts.caught ?? 0, key = (c, d) => document.dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: c, bubbles: true }));
      let i = 0; const t0 = performance.now();
      const go = () => {
        const q = pts[i], end = r => { key('KeyW', false); res(r); };
        if ((R.counts.caught ?? 0) > c0) return end({ caught: R.lastCaught, i });
        if (!q || performance.now() - t0 > 300000) return end({ i, done: !q, x: p.pos.x, z: p.pos.z });
        if (Math.hypot(q[0] - p.pos.x, q[1] - p.pos.z) < 0.35) { i++; return requestAnimationFrame(go); }
        p.yaw = Math.atan2(-(q[0] - p.pos.x), -(q[1] - p.pos.z)); key('KeyW', true); requestAnimationFrame(go);
      };
      go();
    }), pts);
    const pts = route.map(k => [BW.cells[k].x + 0.5, BW.cells[k].z + 0.5]), roomIn = [BW.chest[0] + 1.5, BW.chest[1] + 0.5];
    const outDoor = [BW.door[0] + 0.5, BW.door[1] - 2.5], fwd = [[BW.start[0], BW.start[1] - 0.5], ...pts, roomIn, [BW.door[0] + 0.5, BW.door[1] + 1.4], [BW.door[0] + 0.5, BW.door[1] + 0.5], outDoor];
    // the den from the hill's top, through the skylight: the mole family, grey, wound in the Scribble's ink; the story line once
    await page.evaluate(() => { const g = window.pokecraft; window.__said = []; const t0 = g.ui.toast.bind(g.ui); g.ui.toast = (m, ...x) => { window.__said.push(String(m)); return t0(m, ...x); }; });
    await put(page, BW.chest[0] + 0.5, BW.f + 3.2, BW.chest[1] + 2.6, 0, -1.1); await frames(page, 6);
    const i0 = await info(), told = await page.evaluate(() => window.__said.join(' | '));
    if (!ipad) { await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren()); await frames(page, 2); await pic('burrowend-trapped.png'); }
    t.ok(i0.moles === 'grey' && !i0.freed && i0.need && /mole family is stuck/i.test(told), `${tag}the den through the skylight: the mole family drawn grey in the Scribble's ink (${i0.moles}); "${told}"`);
    await as('rattlepup');
    let ran;
    if (!ipad) ran = await burrowKeys(page, route, route.map(face), true, 0); // (the whole run with key events: the worm at each fork)
    else { // iPad: the way dug up to the last fork as if just now, then the last stretch with the joystick and taps on the round button
      const last = route.findLastIndex(k => BW.cells[k].kids.length > 1);
      await page.evaluate(([route, last]) => { const g = window.pokecraft, R = g.world.trials.burrow, W = g.world.burrow, p = g.player, c = W.cells[route[last]]; R.reset(); for (let i = 0; i <= last; i++) { R.dugOut(R.cells[route[i]]); R.cells[route[i]].open = R.ct; } p.pos.set(c.x + 0.5, W.f, c.z + 0.5); p.vel.set(0, 0, 0); }, [route, last]);
      const cdp = await page.context().newCDPSession(page), joy = await page.evaluate(() => { const r = document.getElementById('joystick').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
      let taps = 0, i = last;
      for (; i < route.length - 1; i++) {
        // (the software renderer's 1-2 fps: the test's own steps between taps would let the earth fall in; the way behind counts as just dug)
        await page.evaluate(([x, y, z]) => { const R = window.pokecraft.world.trials.burrow; for (const C of R.cells) if (C.open != null) C.open = R.ct; window.pokecraft.player.lookAt({ x, y, z }); }, face(route[i + 1])); await frames(page, 1);
        const n0 = await page.evaluate(() => window.pokecraft.world.trials.burrow.counts.dug ?? 0);
        await page.tap('#btn-act');
        if (await poll(page, `(g.world.trials.burrow.counts.dug ?? 0) > ${n0} && 1`)) taps++; else break;
        if (i === last) await pic('burrowend-ipad.png');
        const c = BW.cells[route[i + 1]];
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: joy[0], y: joy[1], id: 1 }] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: joy[0], y: joy[1] - 30, id: 1 }] });
        const at = await page.evaluate(([x, z]) => new Promise(res => { const p = window.pokecraft.player, t0 = performance.now(); const go = () => { p.yaw = Math.atan2(-(x - p.pos.x), -(z - p.pos.z)); const d = Math.hypot(p.pos.x - x, p.pos.z - z); if (d < 0.3 || performance.now() - t0 > 120000) return res(d); requestAnimationFrame(go); }; go(); }), [c.x + 0.5, c.z + 0.5]);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await frames(page, 1);
        if (at > 0.3 || (await page.evaluate(() => window.pokecraft.world.trials.burrow.counts.caught ?? 0)) > 0) break;
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: joy[0], y: joy[1], id: 1 }] }); // (into the den)
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: joy[0], y: joy[1] - 30, id: 1 }] });
      const inDen = await page.evaluate(([x, z]) => new Promise(res => { const g = window.pokecraft, p = g.player, R = g.world.trials.burrow, t0 = performance.now(); const go = () => { p.yaw = Math.atan2(-(x - p.pos.x), -(z - p.pos.z)); if (R.freed || performance.now() - t0 > 120000) return res(R.freed); requestAnimationFrame(go); }; go(); }), roomIn);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      ran = { room: inDen, taps, of: route.length - 1 - last, caught: await page.evaluate(() => window.pokecraft.world.trials.burrow.lastCaught ?? null) };
    }
    await poll(page, `g.world.trials.burrow.freed && 1`); await frames(page, 4);
    await page.evaluate(([x, z, f]) => window.pokecraft.player.lookAt({ x: x + 0.3, y: f + 0.4, z }), [BW.moles[0][0], BW.moles[0][1], BW.f]); await frames(page, 3);
    const yay = await page.evaluate(() => document.getElementById('celebrate')?.textContent ?? ''), i1 = await info();
    await pic(ipad ? 'burrowend-ipad-free.png' : 'burrowend-free.png');
    t.ok(ran.room && i1.freed && i1.moles === 'free' && i1.key && i1.saved && !i1.need && /mole family is free/i.test(yay), `${tag}dug to the den (${JSON.stringify(ran)}): the mole family is free (colours back), saved at once (${FAM}), the need place gone; "${yay}"`);
    const gone = await poll(page, `!g.gymLive.of('part:wobble').info().moles && 1`);
    const i2 = await info();
    t.ok(gone && i2.open.length === route.length && !i2.faces.length && i2.door, `${tag}they dig down out of sight (off to the Camp); the way through the hill is open (${i2.open.length}/${route.length} blocks), no worms or scribbles, the back door open`);
    if (!ipad) {
      // back out through the tunnel with W, standing 10 s half way: nothing falls in
      const back = await walk(fwd.slice(0, -4).reverse().slice(0, 12));
      await page.evaluate(() => { window.__t0 = window.pokecraft.world.trials.burrow.t; }); await poll(page, `g.world.trials.burrow.t - window.__t0 > 10 && 1`);
      await pic('burrowend-tunnel.png');
      const back2 = await walk(fwd.slice(0, -4).reverse().slice(12));
      t.ok(!back.caught && !back2.caught && back2.done, `${tag}walking back out through the open tunnel (W, 10 s standing half way): nothing falls in (${JSON.stringify(back2)})`);
      // a reload: still open; on foot as Scalewing (no Dig) through the hill and out of the back door
      await page.evaluate(() => window.pokecraft.save?.(true));
      await page.reload();
      await page.waitForFunction(() => window.pokecraft?.world, null, { timeout: 120000 });
      await page.evaluate(() => [...document.querySelectorAll('#title-buttons button')].find(b => /Continue/.test(b.textContent))?.click());
      await waitFor(page, () => window.pokecraft.place === 'wobble' && !window.pokecraft.realms.busy && window.pokecraft.world.trials?.burrow, null, 120000);
      await frames(page, 8);
      await as('scalewing');
      await put(page, BW.start[0], BW.g + 1, BW.start[1]); await frames(page, 3);
      const i3 = await info(), thru = await walk(fwd);
      t.ok(i3.freed && i3.open.length === route.length && !i3.need && thru.done && !thru.caught, `after a reload the way stays open (${i3.open.length} blocks); Scalewing (no Dig) walks through the hill and out of the back door (${JSON.stringify(thru)})`);
      // the family at Inkpot Camp
      await page.evaluate(async () => { const g = window.pokecraft, { CAMP } = await import('/src/wobbleland.js'); g.player.pos.set(CAMP.x - 6.5, 11.5, CAMP.z + 1); g.player.yaw = Math.PI * 0.73; g.player.pitch = -0.25; });
      const atCamp = await waitFor(page, () => (window.pokecraft.gymLive.of('part:wobble').info().campFriends || []).includes('moles'), null, 30000).then(() => true, () => false);
      await frames(page, 4); await pic('burrowend-camp.png');
      t.ok(atCamp, 'the mole family waits at Inkpot Camp');
    }
    t.ok(!page.errors.length, `${tag}the Burrow Run's ending: no page errors (${page.errors.join('; ')})`);
    await page.context().close();
  }
  if (want('lift') || want('rewind') || want('liftipad')) for (const dev of [(want('lift') || want('rewind')) && null, want('liftipad') && 'iPad (gen 7) landscape'].filter(x => x !== false)) {
    // Lift and Rewind (liftrewind.js): float stones, the Glass Maze, clockwork, the Clock Bridge
    const ipad = !!dev, tag = ipad ? 'iPad: ' : '', dir = ipad ? 'ipad-' : '';
    const page = await openGame(browser, base, { query: '?preview', ...(dev ? { contextOptions: devices[dev] } : {}) });
    await newGame(page, 0);
    await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = [S.makeCreature('scalewing', 30), S.makeCreature('thinkit', 30), S.makeCreature('flipsand', 30)]; });
    await intoWobble(page, { creature: true });
    const act = () => page.evaluate(() => window.pokecraft.touch?.cur?.().act.label ?? '');
    const press = async () => { if (ipad) await page.tap('#btn-act'); else await page.keyboard.press('KeyE'); await frames(page, 3); };
    const swap = async () => { if (ipad) await page.tap('#btn-place'); else await page.keyboard.press('KeyF'); await frames(page, 3); };
    const look = (x, y, z) => page.evaluate(([x, y, z]) => window.pokecraft.player.lookAt({ x, y, z }), [x, y, z]);
    const li = () => page.evaluate(() => window.pokecraft.world.trials.liftrewind.info());
    const block = (x, y, z) => page.evaluate(([x, y, z]) => window.pokecraft.world.get(x, y, z), [x, y, z]);
    const as = async sp => { for (let k = 0; k < 3 && (await be(page)).species !== sp; k++) await page.keyboard.press(['Digit1', 'Digit2', 'Digit3'][['scalewing', 'thinkit', 'flipsand'].indexOf(sp)]).then(() => frames(page, 3)); };
    // a tap on the screen where a point of the world is (the iPad: a tap on a stone or a clockwork thing)
    const tapAt = async (x, y, z) => { const at = await page.evaluate(([x, y, z]) => { const g = window.pokecraft, c = g.camera; c.updateMatrixWorld(); const v = c.position.clone().set(x, y, z).project(c); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, [x, y, z]); await page.touchscreen.tap(at[0], at[1]); await frames(page, 3); return at; };
    const LR = await page.evaluate(() => { const L = window.pokecraft.world.liftrewind; return { stones: L.stones, bowls: L.bowls.map(b => ({ id: b.id, x: b.x, y: b.y, z: b.z, front: b.case.front })), maze: { x0: L.maze.x0, z: L.maze.z, g: L.maze.g, path: L.maze.path, stand: L.maze.stand }, groups: L.groups.map(g => ({ id: g.id, kind: g.kind, door: g.door, face: g.face, g: g.g, room: g.room, chest: g.chest })) }; });
    // steer the held stone through points with the look (as a mouse would), in the game's own loop; `wait(i, t)` = hold at point i - 1
    const steer = (pts, opts = {}) => page.evaluate(async ([pts, opts]) => {
      const g = window.pokecraft, p = g.player, R = g.world.trials.liftrewind, LRm = await import('/src/liftrewind.js');
      return await new Promise(res => {
        let i = 0, went = -1; const t0 = performance.now();
        if (R.held) { let best = 1e9; pts.forEach((q, k) => { const d = Math.hypot(R.held.pos.x - q[0], R.held.pos.y - q[1], R.held.pos.z - q[2]); if (d < best) { best = d; i = k; } }); } // (go on from the nearest point)
        const go = () => {
          const S = R.held;
          if (!S && opts.lift) { // (lift it again: a bonk sends it home; look at it and press E)
            const H = R.stones.find(q => q.s.id === opts.lift);
            if (H.bowl) { res({ done: true, bonks: R.counts.bonk ?? 0 }); return; }
            if (H.state === 'rest') { p.lookAt(H.pos); if (g.touch?.cur?.().act.label === 'Lift!') { document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true })); document.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true })); i = 0; went = -1; } }
            if (performance.now() - t0 > 400000) res({ timeout: true, i }); else requestAnimationFrame(go);
            return;
          }
          if (!S) { res({ dropped: true, i, bonks: R.counts.bonk ?? 0 }); return; }
          const at = q => Math.hypot(S.pos.x - q[0], S.pos.y - q[1], S.pos.z - q[2]);
          while (i < pts.length - 1 && at(pts[i]) < 0.08) i++;
          if (i === pts.length - 1 && at(pts[i]) < 0.08 && opts.noDrop) { res({ there: true }); return; }
          if (i === pts.length - 1 && at(pts[i]) < 0.08) { document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true })); document.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true })); }
          let k = i;
          const w = (opts.waits || []).find(q => q.at === i);
          if (w && went !== i) { let ok = true; for (let s = 0.1; s <= 0.85; s += 0.05) if (LRm.shutterOpen(w.k, R.mazeT() + s) < 1) ok = false; if (ok) went = i; else k = Math.max(0, i - 1); }
          const o = S.off ?? { x: 0, y: 0, z: 0 }; p.lookAt({ x: pts[k][0] - o.x, y: pts[k][1] - o.y, z: pts[k][2] - o.z }); // (it keeps its offset from your look)
          if (opts.shotAt != null && i === opts.shotAt && !window.__shotTaken) { window.__shotTaken = true; res({ pause: true, i }); return; }
          if (performance.now() - t0 > 400000) res({ timeout: true, i }); else requestAnimationFrame(go);
        };
        go();
      });
    }, [pts, opts]);
    if (want('lift') || ipad) {
      // a glass pen as Scalewing: no word at the stone, a press says why; after 3 tries the card (Needs Lift, Thinkit lit); Swap: "Lift!",
      // the stone floats up glowing, "Drop!"; steered up over the glass, across and down over the bowl, Drop!: the case opens, the chest
      const S = LR.stones.find(q => q.id === 'pen1'), Bw = LR.bowls.find(q => q.id === S.id), h = S.home;
      const stand = [(h.x + Bw.x) / 2, h.y - 0.35, h.z + 6, 0, -0.2];
      await tries(page, stand, 3);
      await put(page, ...stand); await frames(page, 2); await look(h.x, h.y, h.z); await frames(page, 2);
      const a0 = await act(); if (ipad) await tapAt(h.x, h.y, h.z); else await press();
      const why = await toasts(page), n0 = await need(page);
      t.ok(a0 === '' && /float stone/i.test(why) && n0.card && n0.text === 'Needs Lift' && n0.lit === 'Thinkit', `${tag}a glass pen as Scalewing: no word ("${a0}"), a ${ipad ? 'tap on the stone' : 'press'} says why ("${why}"), after 3 tries "${n0.text}" with ${n0.lit} lit`);
      await shot(page, `ways-${dir}pen-without.png`);
      await swap(); await look(h.x, h.y, h.z); await frames(page, 2);
      const a1 = await act(), who = (await be(page)).species;
      if (ipad) await tapAt(h.x + 0.8, h.y, h.z); else await press(); // (owner 2026-12-05: a tap a little beside the stone counts, aimrule.js)
      await frames(page, 20);
      const held = await li(), a2 = await act();
      t.ok(who === 'thinkit' && a1 === 'Lift!' && held.held === S.id && a2 === 'Drop!', `${tag}Swap goes straight to ${who}; the button says "${a1}"; ${ipad ? 'a tap a little beside the stone' : 'a press'}: it floats up (held ${held.held}), the button says "${a2}"`);
      const high = h.y + 3.7, pts = [[h.x, high, h.z], [Bw.x, high, Bw.z], [Bw.x, Bw.y + 0.25, Bw.z]];
      if (!ipad) { await steer(pts.slice(0, 1), { noDrop: true }); await frames(page, 6); await shot(page, 'ways-pen-lift.png'); }
      // the iPad: steer it with the look, then a tap on the action button = Drop!
      const r = ipad ? await steer(pts.slice(0, 2).concat([[Bw.x, Bw.y + 0.25, Bw.z], [Bw.x, Bw.y + 0.25, Bw.z]]), {}) : await steer(pts);
      await frames(page, 30);
      const after = await li(), open = (await block(...Bw.front[0])) === 0;
      if (ipad && !after.bowls[S.id]) { await page.tap('#btn-act'); await frames(page, 30); }
      const after2 = await li(), open2 = (await block(...Bw.front[0])) === 0;
      await shot(page, `ways-${dir}pen-bowl.png`);
      t.ok(after2.bowls[S.id] && open2 && !after2.held, `${tag}steered up over the glass, across, down over the bowl, Drop!: it sits in the bowl and the glass case opens (${JSON.stringify(r)}, ${open || open2})`);
    }
    if (want('lift') && !ipad) {
      // the Glass Maze: straight at the gold cup = bonk, back to its start cup; cell by cell, waiting for the shutters: in the cup, the case opens
      const M = LR.maze, Sm = LR.stones.find(q => q.maze), mid = ([i, j]) => [M.x0 + 2 + 3 * i, M.g + 3 + 3 * j, M.z + 0.5];
      const pts = M.path.map(mid); pts.push([pts.at(-1)[0], pts.at(-1)[1] - 0.4, pts.at(-1)[2]]);
      await as('thinkit');
      await put(page, M.stand[0], M.g + 1, M.stand[1], 0, 0.1); await frames(page, 4);
      await look(Sm.home.x, Sm.home.y, Sm.home.z); await frames(page, 2); await press(); await frames(page, 15);
      const goal = pts.at(-2);
      await look(Sm.home.x + 3, Sm.home.y + 4.5, Sm.home.z); void goal; // (a quick look up and right, toward the cup: straight through the maze's wall)
      const bonk = await poll(page, '(g.world.trials.liftrewind.counts.bonk ?? 0) > 0 && g.world.trials.liftrewind.info().stones.glassmaze');
      const bw = await toasts(page);
      t.ok(bonk && Math.abs(bonk.x - Sm.home.x) < 0.01 && Math.abs(bonk.y - Sm.home.y) < 0.01, `the Glass Maze: lifted and pointed up toward the gold cup, it touches a wall: bonk, back in its start cup (${JSON.stringify(bonk)}; "${bw}")`);
      await look(Sm.home.x, Sm.home.y, Sm.home.z); await frames(page, 2); await press(); await frames(page, 15);
      const before = await page.evaluate(() => { const R = window.pokecraft.world.trials.liftrewind, S = R.stones.find(q => q.s.maze); return { held: R.held?.s.id ?? null, pos: S.pos, off: S.off, bonks: R.counts.bonk ?? 0, drops: R.counts.drop ?? 0, lifts: R.counts.lift ?? 0, t: R.t }; });
      const waits = [{ at: M.path.findIndex(c => c[0] === 2 && c[1] === 1), k: 0 }, { at: M.path.findIndex(c => c[0] === 4 && c[1] === 3), k: 1 }];
      const half = await steer(pts, { waits, shotAt: 7, lift: 'glassmaze' });
      await shot(page, 'ways-maze-steer.png');
      await page.evaluate(() => { window.__shotTaken = true; });
      const end = await steer(pts, { waits, lift: 'glassmaze' });
      await frames(page, 30);
      const mz = await li(), open = (await block(...LR.bowls.find(q => q.id === 'glassmaze').front[0])) === 0;
      await page.evaluate(() => { const p = window.pokecraft.player; p.pitch = 0.25; }); await frames(page, 3);
      await shot(page, 'ways-maze-cup.png');
      t.ok(half.pause && mz.bowls.glassmaze && open, `the Glass Maze: cell by cell (the stone lags the look), waiting at each shutter until it will stay open: into the gold cup, Drop!, the case opens (before ${JSON.stringify(before)}, ${JSON.stringify(end)}, bonks ${(await page.evaluate(() => window.pokecraft.world.trials.liftrewind.counts.bonk ?? 0))})`);
      // owner 2026-12-05: Cerebrix (Mind: Fly, Lift, Sense) by the maze, looking ROUGHLY at its stone (0.75 to its side): Lift!, not Sense!;
      // the stone glows softly; looking away: Sense! (its sixth sense); E with the rough look lifts it
      await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party[1] = S.makeCreature('cerebrix', 30); g.world.trials.liftrewind.reset(); });
      await page.keyboard.press('Digit1'); await frames(page, 3); await page.keyboard.press('Digit2'); await frames(page, 3);
      await put(page, M.stand[0], M.g + 1, M.stand[1], 0, 0.1); await frames(page, 3);
      await look(Sm.home.x + 0.75, Sm.home.y + 0.1, Sm.home.z); await frames(page, 4);
      const cw = await act(), cwho = (await be(page)).species, glow = (await page.evaluate(() => window.pokecraft.gymLive.of('part:wobble').info().stoneGlow));
      await shotTo(page, 'lift-maze.png');
      await look(Sm.home.x + 5, Sm.home.y + 4, Sm.home.z); await frames(page, 3);
      const cAway = await act();
      await look(Sm.home.x + 0.75, Sm.home.y + 0.1, Sm.home.z); await frames(page, 3); await press(); await frames(page, 6);
      const cHeld = await page.evaluate(() => window.pokecraft.world.trials.liftrewind.held?.s.id ?? null);
      t.ok(cwho === 'cerebrix' && cw === 'Lift!' && cAway === 'Sense!' && glow > 0 && cHeld === 'glassmaze', `Cerebrix by the Glass Maze looking 0.75 to the side of its stone: "${cw}" (looking away: "${cAway}"), ${glow} resting stone(s) glowing softly; E lifts it (${cHeld})`);
      await page.keyboard.press('KeyE'); await frames(page, 3); await page.keyboard.press('Digit2'); await frames(page, 3);
    }
    if (want('rewind') || ipad) {
      // overnight 2026-12-05: the Practice Book's Rewind spot is the clock plank off the Cloud Stairs (the clock huts were left out).
      // As Scalewing: no word at the plank's dial, a press says why; after 3 tries the card (Needs Rewind, Flipsand lit); Swap; the plank
      // falls as Flipsand steps up to it, its dial pale blue; Rewind!: back; running on, across to its islet
      const SP = await page.evaluate(async () => (await import('/src/liftrewind.js')).SPAN), TOPY = 31;
      const mid = [(SP.x0 + SP.x1 + 1) / 2 - 4, TOPY + 0.9, (SP.z0 + SP.z1 + 1) / 2], stand = [SP.plat.x1 - 0.5, TOPY + 1, mid[2], -Math.PI / 2, -0.25];
      const cdp2 = ipad ? await page.context().newCDPSession(page) : null, joy2 = ipad ? await page.evaluate(() => { const r = document.getElementById('joystick').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }) : null;
      await as('scalewing');
      await tries(page, stand, 3);
      await put(page, ...stand); await frames(page, 3); await look(...mid); await frames(page, 2);
      const a0 = await act(); if (ipad) await tapAt(...mid); else await press();
      const why = await toasts(page), n0 = await need(page);
      t.ok(a0 === '' && n0.card && n0.text === 'Needs Rewind' && n0.lit === 'Flipsand', `${tag}the clock plank as Scalewing: no word ("${a0}"; a ${ipad ? 'tap' : 'press'} on the plank still up: "${why}"), after 3 tries "${n0.text}" with ${n0.lit} lit`);
      await swap();
      const who = (await be(page)).species;
      await page.evaluate(() => window.pokecraft.world.trials.liftrewind.reset?.()); await put(page, ...stand); await frames(page, 4); await look(...mid);
      if (ipad) { await cdp2.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: joy2[0], y: joy2[1], id: 1 }] }); await cdp2.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: joy2[0], y: joy2[1] - 30, id: 1 }] }); }
      else await page.keyboard.down('w');
      // (the poll reads the button's word and where the plank is on the screen in the same frame it falls)
      const dn = await poll(page, `g.world.trials.liftrewind.info().clocks.clockspan === 'down' && (() => { const c = g.camera; c.updateMatrixWorld(); const v = c.position.clone().set(${mid[0]}, ${mid[1]}, ${mid[2]}).project(c); return { a: g.touch?.cur?.().act.label ?? '', x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; })()`);
      if (ipad) await cdp2.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); else await page.keyboard.up('w');
      // (a Rewind turns back only what is left of the last 3 s (the hand runs on from when it happened): at the tests' 1-2 fps every
      // extra step here eats the run's time, so the press / tap comes at once and the run starts the moment the plank is back; the view
      // still looks along the plank)
      const fell = 'down'; // (the poll above)
      const a = ipad ? dn.a : await act(); if (ipad) await page.touchscreen.tap(dn.x, dn.y); else await press();
      const tTap = await page.evaluate(() => window.pokecraft.world.trials.liftrewind.t);
      await poll(page, `g.world.trials.liftrewind.info().clocks.clockspan === 'up' && 1`);
      if (ipad) { await cdp2.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: joy2[0], y: joy2[1], id: 1 }] }); await cdp2.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: joy2[0], y: joy2[1] - 110, id: 1 }] }); }
      else { await page.keyboard.down('Shift'); await page.keyboard.down('w'); }
      const before = await page.evaluate(() => { const p = window.pokecraft.player; return [+p.pos.x.toFixed(1), +p.pos.y.toFixed(1), +p.pos.z.toFixed(1), +window.pokecraft.world.trials.liftrewind.t.toFixed(2)]; });
      // (the islet is 4 wide: a running kid stops on it; here the walk stops the moment it is over the islet, at any frame rate: real
      // key-up events in the page, the joystick's finger forgotten)
      await page.evaluate(x => { const g = window.pokecraft, p = g.player; window.__spanStop = null; const up = code => document.dispatchEvent(new KeyboardEvent('keyup', { code, key: code === 'KeyW' ? 'w' : 'Shift', bubbles: true })); const go = () => { if (p.pos.x > x && p.pos.y > 31.5) { up('KeyW'); up('ShiftLeft'); g.touch?.reset?.(); p.vel.x = 0; p.vel.z = 0; window.__spanStop = [+p.pos.x.toFixed(1), +p.pos.y.toFixed(1)]; } else { const R = g.world.trials.liftrewind; if (!window.__spanDrop && p.pos.y < 31.2) window.__spanDrop = { x: +p.pos.x.toFixed(1), t: +(R.t - t0).toFixed(2), plank: R.info().clocks.clockspan }; requestAnimationFrame(go); } }; const t0 = g.world.trials.liftrewind.t; window.__spanDrop = null; go(); }, SP.islet.x0 + 1);
      const across = await poll(page, `(g.player.onGround && g.player.pos.x > ${SP.islet.x0 + 0.5} && g.player.pos.y > ${TOPY + 0.5} && 1) || ((g.world.trials.liftrewind.counts.puffed ?? 0) > 0 && 2)`);
      const at = await page.evaluate(() => { const p = window.pokecraft.player.pos; return `${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)}; stopped at ${JSON.stringify(window.__spanStop)}, dropped ${JSON.stringify(window.__spanDrop)}`; }) + `; ran from ${before}, rewound at ${tTap.toFixed(2)}`;
      if (ipad) await cdp2.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); else { await page.keyboard.up('w'); await page.keyboard.up('Shift'); }
      if (!ipad) await shot(page, 'ways-span-across.png');
      t.ok(who === 'flipsand' && fell === 'down' && a === 'Rewind!' && across === 1, `${tag}Swap goes to ${who}; the plank falls as it steps up to it (${fell}); "${a}": it flies back up; running on, Flipsand is across before its hand comes round (${across}, at ${at})`);
    }
    if (want('rewind') && !ipad) {
      const TOPY = 31;
      // the Clock Bridge: walking straight on (W) falls and is puffed back; turning each plank back as it falls and stepping on only when
      // its hand is far from the top (a player through the game's own keys) gets across
      const BR = await page.evaluate(async () => { const M = await import('/src/liftrewind.js'); return M.BRIDGE; });
      await put(page, BR.back[0], TOPY + 1, BR.back[1], 0, -0.1); await frames(page, 3);
      await page.evaluate(([x]) => { const p = window.pokecraft.player; p.yaw = 0; }, [0]);
      await page.keyboard.down('w'); await poll(page, `g.player.pos.z < ${BR.z1 + 0.5} && 1`); await page.keyboard.up('w');
      await page.evaluate(() => { const p = window.pokecraft.player; p.yaw = -Math.PI / 2; p.pitch = -0.15; }); await frames(page, 6);
      await shot(page, 'ways-bridge-falling.png');
      await page.keyboard.down('w'); const fall = await poll(page, `((g.world.trials.liftrewind.counts.puffed ?? 0) > 0 && 'puffed') || (g.player.pos.x > ${BR.islet.x0 + 0.5} && g.player.pos.y > 31.5 && 'across')`); await page.keyboard.up('w'); await frames(page, 3);
      const crossed = await page.evaluate(async () => {
        const g = window.pokecraft, p = g.player, R = g.world.trials.liftrewind, M = await import('/src/liftrewind.js'), BR = M.BRIDGE, G = R.groups.find(q => q.g.id === BR.id), planks = G.things, cz = (BR.z0 + BR.z1 + 1) / 2;
        const key = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
        const steerTo = x => { p.yaw = Math.atan2(-(x - p.pos.x), -(cz - p.pos.z)); };
        return await new Promise(res => {
          const t0 = performance.now(); let pressed = -9, pic = false, aimed = null;
          const go = () => {
            const x = p.pos.x, m = x < BR.x0 ? -1 : Math.min(BR.planks - 1, Math.floor((x - BR.x0) / BR.len));
            if (!G.triggered) { p.yaw = 0; p.keys.KeyW = p.pos.z > BR.z1; }
            else {
              const cand = planks.filter(C => C.state === 'down' && R.canRewind(C) && R.t - C.last > 0.15 && C.c.k > m).sort((a, b) => a.last - b.last);
              p.keys.KeyW = false;
              if (cand.length && R.t - pressed > 0.2) {
                const C = cand[0], b = C.c.box; p.lookAt({ x: (b.x0 + b.x1) / 2, y: b.y0 + 0.9, z: (b.z0 + b.z1) / 2 });
                if (aimed === C && g.touch?.cur?.().act.label === 'Rewind!') { key('KeyE', true); key('KeyE', false); pressed = R.t; aimed = null; if (!pic && C.c.k >= 2) { pic = true; window.__pic = true; } } else aimed = C;
              } else {
                const left = C => (C.state === 'up' ? C.due - R.t : -1), edge = k => (k < 0 ? BR.landing.x1 + 0.5 : BR.x0 + (k + 1) * BR.len - 0.45), next = m + 1, N = planks[next], mine = m >= 0 ? planks[m] : null;
                const offMine = mine ? (BR.x0 + (m + 1) * BR.len + 0.4 - x) / 7 : 0, toNext = next >= BR.planks ? 0 : (next === BR.planks - 1 ? BR.x0 + BR.planks * BR.len + 0.5 - x : edge(next) - x) / 7;
                const go2 = (!mine || left(mine) > offMine + 0.25) && (next >= BR.planks || left(N) > toNext + 0.25 + (next === BR.planks - 1 ? 0 : 0.3));
                const target = go2 ? (next >= BR.planks ? BR.islet.x0 + 2 : edge(next)) : edge(m);
                p.pitch = -0.15; steerTo(target); p.keys.KeyW = Math.abs(x - target) > 0.25 || go2;
              }
            }
            const done = p.onGround && x > BR.islet.x0 + 0.5 && p.pos.y > 31.5;
            if (done || (R.counts.puffed ?? 0) > 3 || performance.now() - t0 > 400000) { p.keys = {}; res({ across: done, puffed: R.counts.puffed ?? 0, rewinds: R.counts.rewind ?? 0 }); } else requestAnimationFrame(go);
          };
          go();
        });
      });
      await page.evaluate(() => { const p = window.pokecraft.player; p.yaw = Math.PI / 2; p.pitch = -0.2; }); await frames(page, 4);
      await shot(page, 'ways-bridge-across.png');
      t.ok(fall === 'puffed' && crossed.across, `the Clock Bridge: walking straight on, the planks fall under Flipsand: puffed back to the top step (${fall}); turning each plank back as it falls (E), waiting on a plank until the next is back and its hand far from the top: across (${JSON.stringify(crossed)})`);
    }
    t.ok(!page.errors.length, `${tag}lift / rewind: no page errors (${page.errors.join('; ')})`);
    await page.context().close();
  }

  // B2 (overnight 2026-12-05/06): the Glass Maze's and the Clock Bridge's endings with real keys / taps through the game's own loop:
  // Puzzlet's bubble floated down the maze (waiting at each shutter), Ringaling turned back from the last plank; the celebration, saved at
  // once, both at Inkpot Camp after a reload (screenshots *end-*.png in plans/chapter3/lift-rewind/)
  if (want('liftend') || want('rewindend') || want('liftrewindipad')) for (const dev of [(want('liftend') || want('rewindend')) && null, want('liftrewindipad') && 'iPad (gen 7) landscape'].filter(x => x !== false)) {
    const ipad = !!dev, tag = ipad ? 'iPad: ' : '', dir = ipad ? 'ipad-' : '', doLift = (ipad && process.env.LRE_PART !== 'ring') || want('liftend'), doRing = (ipad && process.env.LRE_PART !== 'lift') || want('rewindend'); // (LRE_PART=lift|ring: one ending of the iPad run)
    const LRD = path.join(ROOT, 'plans/chapter3/lift-rewind');
    const shotLR = async (page, name) => { await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren()); await page.screenshot({ path: path.join(LRD, name), timeout: 180000 }); console.log(`    screenshot plans/chapter3/lift-rewind/${name}`); };
    const page = await openGame(browser, base, { query: '?preview', ...(dev ? { contextOptions: devices[dev] } : {}) });
    await newGame(page, 0);
    await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = [S.makeCreature('scalewing', 30), S.makeCreature('thinkit', 30), S.makeCreature('flipsand', 30)]; });
    await intoWobble(page, { creature: true });
    const act = () => page.evaluate(() => window.pokecraft.touch?.cur?.().act.label ?? '');
    const look = (x, y, z) => page.evaluate(([x, y, z]) => window.pokecraft.player.lookAt({ x, y, z }), [x, y, z]);
    const as = async sp => { for (let k = 0; k < 3 && (await be(page)).species !== sp; k++) await page.keyboard.press(['Digit1', 'Digit2', 'Digit3'][['scalewing', 'thinkit', 'flipsand'].indexOf(sp)]).then(() => frames(page, 3)); };
    const tapAt = async (x, y, z) => { const at = await page.evaluate(([x, y, z]) => { const g = window.pokecraft, c = g.camera; c.updateMatrixWorld(); const v = c.position.clone().set(x, y, z).project(c); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, [x, y, z]); await page.touchscreen.tap(at[0], at[1]); await frames(page, 3); return at; };
    const yay = () => page.evaluate(() => document.getElementById('celebrate')?.textContent ?? '');
    const saved = key => page.evaluate(k => ({ key: window.pokecraft.beaten.includes(k), saved: (localStorage.getItem('pokecraft-save-v2') || '').includes(k) }), key);
    const FR = await page.evaluate(async () => (await import('/src/liftrewind.js')).LR_FRIENDS);
    if (doLift) {
      // Puzzlet's bubble: as Thinkit at the maze's foot, look up at it: Lift!; steered down cell by cell, waiting at each shutter until it
      // will stay open, to the start cup: it pops, Puzzlet is free (celebrate), saved at once
      const B0 = await page.evaluate(async () => { const g = window.pokecraft, L = g.world.liftrewind, M = L.maze, LR = await import('/src/liftrewind.js'), S = L.stones.find(q => q.bubble), cells = [...M.path].reverse();
        const pair = (a, b, sh) => (a[0] === sh.a[0] && a[1] === sh.a[1] && b[0] === sh.b[0] && b[1] === sh.b[1]) || (a[0] === sh.b[0] && a[1] === sh.b[1] && b[0] === sh.a[0] && b[1] === sh.a[1]);
        return { home: S.home, out: S.out, g: M.g, z: M.z, pts: [[S.home.x, S.home.y, S.home.z], ...cells.map(([i, j]) => { const c = LR.cellMid(i, j, M.g); return [c.x, c.y, c.z]; }), [S.out.x, S.out.y, S.out.z]],
          waits: M.shutters.map((sh, k) => ({ k, at: 1 + cells.findIndex((c, n) => n > 0 && pair(cells[n - 1], c, sh)) })) }; });
      await as('thinkit');
      await put(page, B0.home.x - 1.5, B0.g + 1, B0.z + 7.5, 0, 0.3); await frames(page, 4);
      await look(B0.home.x, B0.home.y, B0.home.z); await frames(page, 3);
      const told = await toastLike(page, /Puzzlet/), a0 = await act();
      await shotLR(page, `${dir}liftend-bubble.png`);
      if (ipad) await tapAt(B0.home.x, B0.home.y, B0.home.z); else { await page.keyboard.press('KeyE'); await frames(page, 3); }
      await frames(page, 10);
      const held = await page.evaluate(() => window.pokecraft.world.trials.liftrewind.held?.s.id ?? null);
      t.ok(a0 === 'Lift!' && held === 'puzzlet' && /stuck in a bubble/i.test(told), `${tag}Puzzlet's bubble at the maze's top: "${told.split(' | ').find(x => /Puzzlet/.test(x)) ?? told}"; the button says "${a0}"; ${ipad ? 'a tap on it' : 'E'} lifts it (${held})`);
      // the steering (as a mouse / a finger turning the view would), in the page: a dropped / bonked bubble is lifted again with E
      const r = await page.evaluate(async ([pts, waits]) => {
        const g = window.pokecraft, p = g.player, R = g.world.trials.liftrewind, LRm = await import('/src/liftrewind.js'), key = c => { document.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true })); document.dispatchEvent(new KeyboardEvent('keyup', { code: c, bubbles: true })); };
        return await new Promise(res => {
          let i = 0, went = -1, pic = false; const t0 = performance.now();
          const go = () => {
            const H = R.stones.find(q => q.s.bubble), S = R.held;
            if (R.isFreed('glassmaze')) { res({ freed: true, bonks: R.counts.bonk ?? 0, lifts: R.counts.lift ?? 0 }); return; }
            if (performance.now() - t0 > 500000) { res({ timeout: true, i }); return; }
            if (!S) { if (H.state === 'rest') { p.lookAt(H.pos); if (g.touch?.cur?.().act.label === 'Lift!') { key('KeyE'); i = 0; went = -1; } } requestAnimationFrame(go); return; }
            const at = q => Math.hypot(S.pos.x - q[0], S.pos.y - q[1], S.pos.z - q[2]);
            while (i < pts.length - 1 && at(pts[i]) < 0.08) i++;
            let k = i; const w = waits.find(q => q.at === i);
            if (w && went !== i) { let ok = true; for (let s = 0.1; s <= 0.85; s += 0.05) if (LRm.shutterOpen(w.k, R.mazeT() + s) < 1) ok = false; if (ok) went = i; else k = Math.max(0, i - 1); }
            const o = S.off ?? { x: 0, y: 0, z: 0 }; p.lookAt({ x: pts[k][0] - o.x, y: pts[k][1] - o.y, z: pts[k][2] - o.z });
            if (!pic && i >= 4) { pic = true; res({ pause: true, i }); return; }
            requestAnimationFrame(go);
          };
          go();
        });
      }, [B0.pts, B0.waits]);
      if (r.pause && !ipad) await shotLR(page, 'liftend-steer.png');
      const r2 = r.pause ? await page.evaluate(async ([pts, waits]) => { // (on from where it is)
        const g = window.pokecraft, p = g.player, R = g.world.trials.liftrewind, LRm = await import('/src/liftrewind.js'), key = c => { document.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true })); document.dispatchEvent(new KeyboardEvent('keyup', { code: c, bubbles: true })); };
        return await new Promise(res => {
          let i = 0, went = -1; const t0 = performance.now();
          if (R.held) { let best = 1e9; pts.forEach((q, k) => { const d = Math.hypot(R.held.pos.x - q[0], R.held.pos.y - q[1], R.held.pos.z - q[2]); if (d < best) { best = d; i = k; } }); }
          const go = () => {
            const H = R.stones.find(q => q.s.bubble), S = R.held;
            if (R.isFreed('glassmaze')) { res({ freed: true, bonks: R.counts.bonk ?? 0, lifts: R.counts.lift ?? 0 }); return; }
            if (performance.now() - t0 > 500000) { res({ timeout: true, i }); return; }
            if (!S) { if (H.state === 'rest') { p.lookAt(H.pos); if (g.touch?.cur?.().act.label === 'Lift!') { key('KeyE'); i = 0; went = -1; } } requestAnimationFrame(go); return; }
            const at = q => Math.hypot(S.pos.x - q[0], S.pos.y - q[1], S.pos.z - q[2]);
            while (i < pts.length - 1 && at(pts[i]) < 0.08) i++;
            let k = i; const w = waits.find(q => q.at === i);
            if (w && went !== i) { let ok = true; for (let s = 0.1; s <= 0.85; s += 0.05) if (LRm.shutterOpen(w.k, R.mazeT() + s) < 1) ok = false; if (ok) went = i; else k = Math.max(0, i - 1); }
            const o = S.off ?? { x: 0, y: 0, z: 0 }; p.lookAt({ x: pts[k][0] - o.x, y: pts[k][1] - o.y, z: pts[k][2] - o.z });
            requestAnimationFrame(go);
          };
          go();
        });
      }, [B0.pts, B0.waits]) : r;
      await frames(page, 4);
      const y1 = await yay(), s1 = await saved(FR.glassmaze);
      await frames(page, 6); await shotLR(page, `${dir}liftend-free.png`);
      t.ok(r2.freed && /Puzzlet is free/.test(y1) && s1.key && s1.saved, `${tag}steered down the maze, waiting at each shutter: at the start cup the bubble pops, "${y1}" (${JSON.stringify(r2)}), saved at once (${JSON.stringify(s1)})`);
    }
    if (doRing) {
      // Ringaling: as Flipsand up onto the bridge's landing (the planks start falling: Ringaling stopped in mid-fall), then on its islet
      // (crossing is the 'rewind' part's); from there turn the last plank back, step onto it by Ringaling, Rewind! it and keep still
      const BR = await page.evaluate(async () => { const M = await import('/src/liftrewind.js'), L = window.pokecraft.world.liftrewind; return { ...M.BRIDGE, ring: L.ring, cast: M.RING.cast }; });
      await as('flipsand');
      const cz = (BR.z0 + BR.z1 + 1) / 2;
      await put(page, (BR.landing.x0 + BR.landing.x1 + 1) / 2, 32, cz, -Math.PI / 2, -0.1); await frames(page, 4);
      const trig = await poll(page, `g.world.trials.liftrewind.groups.find(q => q.g.id === '${BR.id}').triggered && 1`);
      if (!trig) console.log('    (not triggered)', JSON.stringify(await page.evaluate(() => { const p = window.pokecraft.player; return { pos: p.pos, onGround: p.onGround, fly: p.flying ?? p.be?.fly, be: window.pokecraft.being.info().species, carry: !!p.carry }; })));
      await put(page, BR.islet.x0 + 2, 32, cz, Math.PI / 2, -0.1); await frames(page, 4);
      await look(BR.ring.x, BR.ring.y, BR.ring.z); await frames(page, 3);
      const told = await toastLike(page, /Ringaling/), shown = (await page.evaluate(() => window.pokecraft.gymLive.of('part:wobble').info().ringalingShown));
      await shotLR(page, `${dir}rewindend-stopped.png`);
      // from the islet: a press at Ringaling is too far
      const a0 = await act(); if (ipad) await tapAt(BR.ring.x, BR.ring.y, BR.ring.z); else { await page.keyboard.press('KeyE'); await frames(page, 3); }
      const far = await toastLike(page, /Too far/), st0 = await page.evaluate(() => window.pokecraft.world.trials.liftrewind.ring.state);
      t.ok((/time stopped/i.test(told) || (ipad && shown)) && a0 === 'Rewind!' && /Too far/.test(far) && st0 === 'frozen', `${tag}the bridge falls, Ringaling stopped in mid-fall: "${told.split(' | ').find(x => /Ringaling/.test(x)) ?? told}"; from the islet "${a0}" says "${far.split(' | ').find(x => /far/.test(x)) ?? far}" (${st0})`);
      // the player, in the page: E / W as real key events; on the iPad the Rewind! at Ringaling is a tap on it (handed out of the page)
      const ring = async () => page.evaluate(async ([BR, ipad]) => {
        const g = window.pokecraft, p = g.player, R = g.world.trials.liftrewind, G = R.groups.find(q => q.g.id === BR.id), L4 = G.things[BR.planks - 1], cz = (BR.z0 + BR.z1 + 1) / 2;
        const key = c => { document.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true })); document.dispatchEvent(new KeyboardEvent('keyup', { code: c, bubbles: true })); };
        const mid = C => { const b = C.c.box; return { x: (b.x0 + b.x1) / 2, y: b.y0 + 0.9, z: (b.z0 + b.z1) / 2 }; };
        const steerTo = (x, z) => { p.yaw = Math.atan2(-(x - p.pos.x), -(z - p.pos.z)); p.pitch = -0.15; };
        const ringX = BR.ring.x + 0.8, ringZ = BR.z1 + 0.68, speed = 7, margin = ipad ? 0.2 : 0.6; // (the iPad's frames are longer at 1-2 fps: a press lands later)
        return await new Promise(res => {
          const t0 = performance.now(); let pressed = -9, aimed = false;
          const go = () => {
            const Rg = R.ring, x = p.pos.x, RT = R.bridgeT, RR = R.help.rate(BR.id), left = L4.state === 'up' ? (L4.due - RT) / RR : -1;
            const need = (Math.abs(ringX - x) + 0.1) / speed + BR.cast + (BR.islet.x0 - 0.2 - ringX) / speed + margin;
            p.keys.KeyW = false;
            if (Rg.state === 'free') { p.keys = {}; res({ free: true, puffed: R.counts.puffed ?? 0, rewinds: R.counts.rewind ?? 0 }); return; }
            if ((R.counts.puffed ?? 0) > 4 || performance.now() - t0 > (ipad ? 150000 : 400000)) { p.keys = {}; res({ free: false, puffed: R.counts.puffed ?? 0, state: Rg.state, x: +x.toFixed(2), y: +p.pos.y.toFixed(2), z: +p.pos.z.toFixed(2), plank: L4.state, left: +left.toFixed(2), need: +need.toFixed(2), label: g.touch?.cur?.().act.label, trig: G.triggered, near: R.nearRing(p.pos), be: g.being.info().species }); return; }
            if (Rg.state === 'winding') { p.lookAt(Rg); requestAnimationFrame(go); return; } // (keep still while it turns back)
            if (x >= BR.islet.x0 - 0.2) { // on the islet: turn the last plank back when it falls, step on when it holds long enough
              if (L4.state === 'down' && R.canRewind(L4) && R.t - pressed > 0.3) { p.lookAt(mid(L4)); if (aimed && g.touch?.cur?.().act.label === 'Rewind!') { pressed = R.t; aimed = false; if (ipad) { const b = document.getElementById('btn-act'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' })); b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' })); b.click(); } else key('KeyE'); } else aimed = true; } // (the iPad: the round button's own tap events in the page: page.tap's round trip is too slow at 1-2 fps)
              else if (L4.state === 'up' && left > need) { steerTo(ringX, ringZ); p.keys.KeyW = true; }
              else p.lookAt(mid(L4));
            } else if (R.nearRing(p.pos) && Math.abs(x - ringX) < 0.35) { // by Ringaling on the last plank
              p.lookAt(Rg);
              const back = (BR.islet.x0 - 0.2 - x) / speed;
              if (left > BR.cast + back + margin && g.touch?.cur?.().act.label === 'Rewind!') { if (ipad) { res({ tap: true }); return; } key('KeyE'); }
              else if (left <= back + 0.4) { steerTo(BR.islet.x0 + 1.5, cz); p.keys.KeyW = true; } // (it will not hold: back to the islet)
            } else if (L4.state === 'up' && left > need) { steerTo(ringX, ringZ); p.keys.KeyW = true; }
            else { steerTo(BR.islet.x0 + 1.5, cz); p.keys.KeyW = true; }
            requestAnimationFrame(go);
          };
          go();
        });
      }, [BR, ipad]);
      let rr = await ring();
      for (let k = 0, w = 0; k < (process.env.LRE_TRIES | 0 || 60) && (rr.btn || rr.tap); k++) { if (process.env.LRE_TRIES) console.log('   ', JSON.stringify(rr)); // (the iPad: the last plank turned back with the round button, Ringaling with a tap on it)
        if (rr.btn) await page.tap('#btn-act'); else { await tapAt(BR.ring.x, BR.ring.y, BR.ring.z); if (!w++) await shotLR(page, `${dir}rewindend-winding.png`); }
        rr = await ring();
      }
      await frames(page, 4);
      const y2 = await yay(), s2 = await saved(FR.clockbridge);
      await page.evaluate(([x, z]) => { const p = window.pokecraft.player; p.lookAt({ x, y: 33, z }); }, [BR.islet.x0 + 2, cz]); await frames(page, 6);
      await shotLR(page, `${dir}rewindend-free.png`);
      t.ok(rr.free && /Ringaling is free/.test(y2) && s2.key && s2.saved, `${tag}the last plank turned back, on it by Ringaling, ${ipad ? 'a tap on it' : 'E'} and keeping still: time turns back, "${y2}" (${JSON.stringify(rr)}), saved at once (${JSON.stringify(s2)})`);
    }
    // a reload: both wait at Inkpot Camp; the bubble and Ringaling are gone from their places
    await page.evaluate(() => window.pokecraft.save?.(true));
    await page.reload();
    await page.waitForFunction(() => window.pokecraft?.world, null, { timeout: 120000 });
    await page.evaluate(() => [...document.querySelectorAll('#title-buttons button')].find(b => /Continue/.test(b.textContent))?.click());
    await waitFor(page, () => window.pokecraft.place === 'wobble' && !window.pokecraft.realms.busy && window.pokecraft.world.trials?.liftrewind, null, 120000);
    const want2 = [doLift && 'glassmaze', doRing && 'clockbridge'].filter(Boolean);
    const C0 = await page.evaluate(async () => { const W = await import('/src/wobbleland.js'); return W.CAMP; });
    await put(page, C0.x + 10.5, 11, C0.z + 6.5, 0, -0.1); await frames(page, 6);
    const home = await waitFor(page, ids => ids.every(id => (window.pokecraft.gymLive.of('part:wobble').info().campFriends || []).includes(id)), want2, 60000).then(() => true, () => false);
    const after = await page.evaluate(() => { const R = window.pokecraft.world.trials.liftrewind, i = window.pokecraft.gymLive.of('part:wobble').info(); return { friends: i.campFriends, bubble: R.stones.find(q => q.s.bubble).state, ring: R.ring.state, freed: R.info().freed }; });
    await page.evaluate(([x, z]) => window.pokecraft.player.lookAt({ x, y: 11.5, z }), [C0.x + 10.5, C0.z + 1.5]); await frames(page, 6);
    await shotLR(page, `${dir}liftrewind-end-camp.png`);
    t.ok(home && (!doLift || after.bubble === 'free') && (!doRing || after.ring === 'free'), `${tag}after a reload: ${want2.join(' and ')} wait at Inkpot Camp (${JSON.stringify(after)})`);
    t.ok(!page.errors.length, `${tag}lift / rewind endings: no page errors (${page.errors.join('; ')})`);
    await page.context().close();
  }

  if (want('charm') || want('charmipad')) for (const dev of [want('charm') && null, want('charmipad') && 'iPad (gen 7) landscape'].filter(x => x !== false)) {
    // Charm (charm.js): grumpy ones in doors (a mole, a hedgehog, a goat), the Goat Lane's three goats
    const ipad = !!dev, tag = ipad ? 'iPad: ' : '', dir = ipad ? 'ipad-' : '';
    const page = await openGame(browser, base, { query: '?preview', ...(dev ? { contextOptions: devices[dev] } : {}) });
    await newGame(page, 0);
    await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = [S.makeCreature('scalewing', 30), S.makeCreature('snugbun', 30), S.makeCreature('sproutle', 30)]; });
    await intoWobble(page, { creature: true });
    const act = () => page.evaluate(() => window.pokecraft.touch?.cur?.().act.label ?? '');
    const press = async () => { if (ipad) await page.tap('#btn-act'); else await page.keyboard.press('KeyE'); await frames(page, 3); };
    const swap = async () => { if (ipad) await page.tap('#btn-place'); else await page.keyboard.press('KeyF'); await frames(page, 3); };
    const look = (x, y, z) => page.evaluate(([x, y, z]) => window.pokecraft.player.lookAt({ x, y, z }), [x, y, z]);
    const ci = () => page.evaluate(() => window.pokecraft.world.trials.charm.info().grumps);
    const li = () => page.evaluate(() => window.pokecraft.gymLive.of('part:wobble').info());
    const block = (x, y, z) => page.evaluate(([x, y, z]) => window.pokecraft.world.get(x, y, z), [x, y, z]);
    const tapAt = async (x, y, z) => { const at = await page.evaluate(([x, y, z]) => { const g = window.pokecraft, c = g.camera; c.updateMatrixWorld(); const v = c.position.clone().set(x, y, z).project(c); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, [x, y, z]); await page.touchscreen.tap(at[0], at[1]); await frames(page, 3); return at; };
    const CHW = await page.evaluate(async () => { const C = window.pokecraft.world.charm, M = await import('/src/charm.js'); return { groups: C.groups.map(G => ({ id: G.id, kind: G.kind, g: G.g, chest: G.chest, door: G.door, grumps: G.grumps.map(q => ({ id: q.id, x: q.x, y: q.y, z: q.z, yaw: q.yaw, head: M.headY(q) })) })), LANE: M.LANE }; });
    // wait (in the page) until a grumpy one is in `want` ('on': its eyes on you; 'away': looking away, no turn coming within 0.6 s)
    const waitFor2 = (id, want2) => page.evaluate(([id, want2]) => new Promise(res => { const R = window.pokecraft.world.trials.charm, Q = R.grumps.find(q => q.g.id === id), t0 = performance.now(); const go = () => { const ok = want2 === 'on' ? R.onYou(Q) : Q.ph.kind === 'away' && Q.ph.t1 - R.t > 0.6; if (ok || performance.now() - t0 > 240000) res(ok); else requestAnimationFrame(go); }; go(); }), [id, want2]);
    // the burrow (overnight 2026-12-05: the Practice Book's one charm hut, desktop and iPad)
    const H = CHW.groups.find(G => G.id === 'burrow'), Gr = H.grumps[0], head = [Gr.x, Gr.head, Gr.z];
    const stand = [H.door.x, H.g + 1, H.door.z + 3, 0, -0.1];
    await tries(page, stand, 3);
    await put(page, ...stand); await frames(page, 3); await look(...head); await frames(page, 2);
    const a0 = await act(); if (ipad) await tapAt(...head); else await press();
    const why = await toastLike(page, /charming/), n0 = await need(page), h0 = (await li()).hmph;
    t.ok(a0 === '' && /charming creature/i.test(why) && h0 && n0.card && n0.text === 'Needs Charm' && n0.lit === 'Snugbun', `${tag}the ${Gr.id} as Scalewing: no word ("${a0}"), a ${ipad ? 'tap on it' : 'press'} says "Hmph!" over it and why ("${why}"), after 3 tries "${n0.text}" with ${n0.lit} lit`);
    await shot(page, `charm-${dir}hmph.png`);
    await swap(); await look(...head); await frames(page, 2);
    const who = (await be(page)).species, a1 = await act();
    // a charm while it looks away: cross (its cloud, one more heart to fill)
    await waitFor2(Gr.id, 'away'); await look(...head);
    if (ipad) await tapAt(...head); else await press();
    const cross = (await ci())[Gr.id], why2 = await toastLike(page, /looks at you/), cl = (await li()).clouds;
    t.ok(who === 'snugbun' && a1 === 'Charm!' && cross.hearts === 0 && cross.need === 3 && cl > 0 && /looks at you/i.test(why2), `${tag}Swap goes straight to ${who}; the button says "${a1}"; a charm while it looks away: cross (a cloud ${cl}, it needs ${cross.need} hearts now: "${why2}")`);
    if (!ipad) await shot(page, 'charm-cross.png');
    // a charm each time its eyes are on you (glowing): hearts, then it steps aside
    for (let k = 0; k < 3; k++) {
      await waitFor2(Gr.id, 'on'); await look(...head);
      if (ipad) await page.tap('#btn-act'); else await page.keyboard.press('KeyE');
      await frames(page, 2);
      if (k === 0 && !ipad) await shot(page, 'charm-heart.png');
      await poll(page, `(() => { const Q = g.world.trials.charm.grumps.find(q => q.g.id === '${Gr.id}'); return Q.ph.kind !== 'glance' || Q.state !== 'block'; })()`);
    }
    const won = (await ci())[Gr.id];
    await frames(page, 20);
    await shot(page, `charm-${dir}aside.png`);
    t.ok(won.state === 'aside', `${tag}a charm each time its eyes glow (${ipad ? 'a tap on the action button' : 'E'}): hearts fill, it steps aside (${JSON.stringify(won)})`);
    // in to the chest (W / the joystick... here the walk), open it
    const cubes0 = await page.evaluate(() => window.pokecraft.cubes);
    await page.evaluate(([x, z]) => { const p = window.pokecraft.player; p.yaw = Math.atan2(-(x - p.pos.x), -(z - p.pos.z)); p.pitch = -0.1; }, [H.door.x, H.door.z - 2]);
    await page.keyboard.down('w'); const inside = await poll(page, `(g.player.pos.z < ${H.door.z - 1.6}) && 1`); await page.keyboard.up('w'); await frames(page, 2);
    const C = H.chest; await look(C[0] + 0.5, C[1] + 0.5, C[2] + 0.5); await frames(page, 2); await press(); await frames(page, 3);
    const cubes1 = await page.evaluate(() => window.pokecraft.cubes), chest = await block(...C);
    t.ok(inside && chest === 48 && cubes1 === cubes0 + 3, `${tag}Snugbun walks in past it and opens the chest (+${cubes1 - cubes0} cubes)`);
    // far away it is grumpy again, back in its door
    await put(page, 60.5, 11, 60.5); await frames(page, 4);
    const healed = (await ci())[Gr.id], cell = await block(Math.floor(Gr.x), H.g + 1, Math.floor(Gr.z));
    t.ok(healed.state === 'block' && healed.hearts === 0 && cell === 250, `${tag}far away it is grumpy again and back in its door (${healed.state}, block ${cell})`);
    if (!ipad) {
      // the Goat Lane: mashing E at the little goat never wins it (hearts fly away, it gets grumpier)
      const L = CHW.groups.find(G => G.id === 'goatlane'), [g1, g2, g3] = L.grumps, LN = CHW.LANE;
      await put(page, LN.x1 + 4.5, L.g + 1, LN.z + 0.5, Math.PI / 2, -0.05); await frames(page, 4);
      await shot(page, 'charm-lane.png');
      await page.evaluate(([x]) => { const p = window.pokecraft.player; p.pos.x = x; }, [g1.x + 2.3]); await frames(page, 3); await look(g1.x, g1.head, g1.z);
      for (let i = 0; i < 24; i++) { await page.keyboard.press('KeyE'); await frames(page, 2); }
      const mash = (await ci())[g1.id], grumps = await page.evaluate(() => window.pokecraft.world.trials.charm.counts.grump ?? 0);
      t.ok(mash.state === 'block' && grumps > 0, `the Goat Lane: mashing E at the little goat: it stays (${JSON.stringify(mash)}), cross ${grumps} times`);
      await shot(page, 'charm-lane-mash.png');
      await put(page, 60.5, 11, 60.5); await frames(page, 4);
      // a player through the game's own loop: walk (W) up to each goat, look at it, press E (a real key event) once its eyes have been
      // on you a moment (never at a half turn), walk on when it steps aside; the chest at the end
      await put(page, LN.x1 + 4.5, L.g + 1, LN.z + 0.5, Math.PI / 2, -0.05); await frames(page, 3);
      await page.evaluate(async ([ids, x0]) => { // (the player, kept in the page: it stops for a picture of a half turn and of the big goat's glowing eyes)
        const g = window.pokecraft, p = g.player, R = g.world.trials.charm, M = await import('/src/charm.js');
        const key = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
        const pic = { fake: false, glow: false }; let presses = 0, onAt = null;
        window.__charmRun = () => new Promise(res => {
          const t0 = performance.now();
          const go = () => {
            const Q = ids.map(id => R.grumps.find(q => q.g.id === id)).find(q => q.state === 'block');
            if (!Q) { p.yaw = Math.PI / 2; p.pitch = -0.1; p.keys.KeyW = p.pos.x > x0 + 1.6; if (!p.keys.KeyW) { p.keys = {}; res({ through: true, presses, grumps: R.counts.grump ?? 0, t: +R.t.toFixed(1) }); return; } }
            else {
              p.keys.KeyW = p.pos.x > Q.g.x + 2.45; p.yaw = Math.PI / 2;
              if (!p.keys.KeyW) {
                p.lookAt({ x: Q.g.x, y: M.headY(Q.g), z: Q.g.z });
                if (Q.ph.kind === 'fake' && R.lookAt(Q) >= 0.5 && !pic.fake) { pic.fake = true; p.keys = {}; res({ pause: 'fake' }); return; }
                const on = R.onYou(Q); if (on) onAt ??= R.t; else onAt = null;
                if (on && Q.g.mood === 'big' && !pic.glow) { pic.glow = true; p.keys = {}; res({ pause: 'glow' }); return; }
                if (on && !Q.charmed && R.t - onAt >= 0.15 && g.touch?.cur?.().act.label === 'Charm!') { key('KeyE', true); key('KeyE', false); presses++; }
              }
            }
            if (performance.now() - t0 > 1500000) { p.keys = {}; res({ timeout: true, presses }); } else requestAnimationFrame(go);
          };
          go();
        });
      }, [[g1.id, g2.id, g3.id, ...L.grumps.slice(3).map(q => q.id)], LN.x0]); // (B3: the shy lamb behind the Scribble's gate comes before the chest)
      let r = await page.evaluate(() => window.__charmRun()), pics = [];
      for (let k = 0; k < 4 && r.pause; k++) { pics.push(r.pause); await shot(page, `charm-lane-${r.pause}.png`); r = await page.evaluate(() => window.__charmRun()); }
      await frames(page, 6);
      const inLane = await ci();
      await page.evaluate(() => { const p = window.pokecraft.player; p.yaw = -Math.PI / 2; p.pitch = -0.15; }); await frames(page, 4);
      await shot(page, 'charm-lane-through.png');
      const c0 = await page.evaluate(() => window.pokecraft.cubes), LC = L.chest;
      await look(LC[0] + 0.5, LC[1] + 0.5, LC[2] + 0.5); await frames(page, 2); await page.keyboard.press('KeyE'); await frames(page, 3);
      const c1 = await page.evaluate(() => window.pokecraft.cubes);
      t.ok(r.through && [g1, g2, g3].every(q => inLane[q.id].state === 'aside') && c1 === c0 + 3 && pics.includes('glow'), `the Goat Lane with real E presses through the game's loop: each goat charmed when its eyes glow (never at a half turn: pictures ${pics.join(', ')}): all three step into their stalls, the chest at the end (+${c1 - c0}) (${JSON.stringify(r)})`);
    }
    t.ok(!page.errors.length, `${tag}charm: no page errors (${page.errors.join('; ')})`);
    await page.context().close();
  }

  if (want('sneak') || want('sense') || want('sneakipad')) for (const dev of [(want('sneak') || want('sense')) && null, want('sneakipad') && 'iPad (gen 7) landscape'].filter(x => x !== false)) {
    const ipad = !!dev, tag = ipad ? 'iPad: ' : '', dir = ipad ? 'ipad-' : '';
    const page = await openGame(browser, base, { query: '?preview', ...(dev ? { contextOptions: devices[dev] } : {}) });
    await newGame(page, 0);
    await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = [S.makeCreature('sproutle', 30), S.makeCreature('bushling', 30), S.makeCreature('thinkit', 30)]; });
    await intoWobble(page, { creature: true });
    const act = () => page.evaluate(() => window.pokecraft.touch?.cur?.().act.label ?? '');
    const press = async () => { if (ipad) await page.tap('#btn-act'); else await page.keyboard.press('KeyE'); await frames(page, 3); };
    const swap = async () => { if (ipad) await page.tap('#btn-place'); else await page.keyboard.press('KeyF'); await frames(page, 3); };
    const look = (x, y, z) => page.evaluate(([x, y, z]) => window.pokecraft.player.lookAt({ x, y, z }), [x, y, z]);
    const si = () => page.evaluate(() => window.pokecraft.gymLive.of('part:wobble').info());
    const block = (x, y, z) => page.evaluate(([x, y, z]) => window.pokecraft.world.get(x, y, z), [x, y, z]);
    const as = async sp => { for (let k = 0; k < 3 && (await be(page)).species !== sp; k++) await page.keyboard.press(['Digit1', 'Digit2', 'Digit3'][['sproutle', 'bushling', 'thinkit'].indexOf(sp)]).then(() => frames(page, 3)); };
    const spotted = () => page.evaluate(() => window.pokecraft.world.trials.sneaksense.counts.spotted ?? 0);
    const SS = await page.evaluate(() => { const S = window.pokecraft.world.sneaksense; return { huts: S.huts.map(h => ({ id: h.id, x: h.x, z: h.z, g: h.g, chest: h.chest, start: h.start, watcher: h.watcher })), walk: { g: S.walk.g, room: S.walk.room }, bridges: S.bridges.map(b => ({ id: b.id, lift: b.lift, g: b.g, landing: b.landing, islet: b.islet })) }; });
    let cdp = null, joy = null;
    if (ipad) { cdp = await page.context().newCDPSession(page); joy = await page.evaluate(() => { const r = document.getElementById('joystick').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); }
    const hold = async (on, run = false) => { // walk (W) or run (Shift + W) forward; on the iPad the joystick pushed up a little (all the way = run)
      if (!ipad) { if (on) { if (run) await page.keyboard.down('Shift'); await page.keyboard.down('w'); } else { await page.keyboard.up('w'); await page.keyboard.up('Shift'); } return; }
      if (on) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: joy[0], y: joy[1], id: 1 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: joy[0], y: joy[1] - (run ? 110 : 30), id: 1 }] }); }
      else await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    // walk (real keys / the joystick) toward (x, z) until there, or until spotted
    const walkTo = async (x, z, run = false) => {
      const s0 = await spotted();
      await page.evaluate(([x, z]) => { const p = window.pokecraft.player; p.yaw = Math.atan2(-(x - p.pos.x), -(z - p.pos.z)); p.pitch = -0.1; }, [x, z]);
      await hold(true, run);
      const r = await poll(page, `(Math.hypot(g.player.pos.x - ${x}, g.player.pos.z - ${z}) < 0.45 && 'there') || ((g.world.trials.sneaksense.counts.spotted ?? 0) > ${s0} && 'spotted') || (Math.hypot(g.player.pos.x - ${x}, g.player.pos.z - ${z}) > 30 && 'lost')`);
      await hold(false); await frames(page, 2);
      return r;
    };
    if (want('sneak') || ipad) {
      // a watch hut as Sproutle: in through the door: spotted (a whistle, back outside); after 3 tries the card; Swap to Bushling: in along
      // the west wall to the chest (a "?" over the watcher while it walks in the light), the chest opens
      const H = SS.huts[0], st = H.start;
      await tries(page, [st[0], st[1], st[2], 0, -0.1], 3);
      await put(page, st[0], st[1], st[2], 0, -0.1); await frames(page, 3);
      const r0 = await walkTo(H.x + 3.5, H.z + 7.4), why = await toasts(page), n0 = await need(page);
      const back = await page.evaluate(() => ({ x: window.pokecraft.player.pos.x, z: window.pokecraft.player.pos.z }));
      t.ok(r0 === 'spotted' && Math.hypot(back.x - st[0], back.z - st[2]) < 0.6 && /spotted/i.test(why) && n0.card && n0.text === 'Needs Sneak' && n0.lit === 'Bushling', `${tag}a watch hut as Sproutle: walking in the watcher's light it is spotted (${r0}) and puffed back to the start (${back.x.toFixed(1)}, ${back.z.toFixed(1)}): "${why}"; after 3 tries "${n0.text}" with ${n0.lit} lit`);
      if (!ipad) { await put(page, H.x + 3.5, H.g + 1, H.z + 10.5, 0, -0.25); await frames(page, 4); await shot(page, 'ways-hut-light.png'); await put(page, ...st, 0, -0.1); await frames(page, 2); }
      await swap();
      const who = (await be(page)).species;
      const a = await walkTo(H.x + 3.5, H.z + 9.6), b = await walkTo(H.x + 3.5, H.z + 7.4);
      const squint = await si();
      if (!ipad) await shot(page, 'ways-hut-squint.png');
      const c = await walkTo(H.x + 1.6, H.z + 6.6), d = await walkTo(H.x + 1.6, H.z + 2.4);
      const cubes0 = await page.evaluate(() => window.pokecraft.cubes);
      await look(H.chest[0] + 0.5, H.chest[1] + 0.6, H.chest[2] + 0.5); await frames(page, 2);
      const word = await act(); await press();
      const cubes1 = await page.evaluate(() => window.pokecraft.cubes), opened = await block(...H.chest);
      if (!ipad) { await page.evaluate(() => { const p = window.pokecraft.player; p.yaw = -Math.PI / 2 - 0.5; p.pitch = -0.25; }); await frames(page, 3); await shot(page, 'ways-hut-chest.png'); }
      t.ok(who === 'bushling' && [a, b, c, d].every(r => r === 'there') && squint.mark === 'squint' && word === 'Open' && cubes1 === cubes0 + 3, `${tag}Swap to ${who}: walking${ipad ? ' (the joystick pushed a little)' : ''} it creeps in through the light (the watcher only squints: "${squint.mark}") along the wall to the chest (${[a, b, c, d]}); "${word}": +${cubes1 - cubes0} Capture Cubes (block ${opened})`);
      // running in the light: seen, even as Bushling
      await put(page, ...st, 0, -0.1); await frames(page, 3);
      await walkTo(H.x + 3.5, H.z + 9.6);
      const r2 = await walkTo(H.x + 3.5, H.z + 6.0, true);
      t.ok(r2 === 'spotted', `${tag}Bushling running in (${ipad ? 'the joystick pushed all the way' : 'Shift + W'}): spotted (${r2})`);
    }
    if (want('sneak') && !ipad) {
      // the Lantern Walk: Sproutle follows Snoozle: spotted when he looks back; Bushling follows (key events through the game, the bots'
      // model player): steps back when he turns, through the gates, into his room while he naps, the chest
      const follow = (kind) => page.evaluate(async ([kind]) => {
        const g = window.pokecraft, p = g.player, R = g.world.trials.sneaksense, SSm = await import('/src/sneaksense.js'), Bm = await import('/tests/sneaksensebrains.mjs'), W = SSm.WALK;
        const looking = s => s.kind !== 'walk' && s.kind !== 'nap' && s.kind !== 'gone';
        const brain = Bm.walkBrain({ keep: s => (looking(s) ? 3.1 : 1.3) }), st = {}, n0 = R.counts.spotted ?? 0, E = { player: p, SS: SSm }, tr = { sneaksense: R };
        R.walkT0 = R.t; p.pos.set(W.start[0], R.walk.W.g + 1, W.start[1] + 2); p.vel.set(0, 0, 0);
        const shots = {};
        return await new Promise(res => {
          const t0 = performance.now();
          const go = () => { for (let n = 0; n < 6; n++) { if (n) { p.update(0.05); g.gymLive.update(0.05); g.being.step(0.05); } if (step()) return; } requestAnimationFrame(go); }; // (the game's own frame and five more of its own steps: the slow test browser)
          const step = () => {
            const s = R.snoozle(), k = brain(E, tr, R.t, st);
            p.keys = { KeyW: !!k.KeyW, ShiftLeft: !!k.ShiftLeft }; p.pitch = -0.15;
            if (s.kind === 'hold' && !shots.look && p.pos.z > W.gates[0]) { shots.look = { z: p.pos.z, sz: s.z, mark: R.walk.squint }; window.__lookShot = true; }
            const room = R.walk.inRoom, done = room && s.kind === 'nap' && Math.hypot(p.pos.x - (W.chest[0] + 0.5), p.pos.z - (W.chest[1] - 0.4)) < 0.6;
            if (done || (R.counts.spotted ?? 0) > n0 || performance.now() - t0 > 400000) { p.keys = {}; res({ end: done ? 'room' : (R.counts.spotted ?? 0) > n0 ? 'spotted' : 'time', look: shots.look ?? null, kind: s.kind }); return true; }
            return false;
          };
          go();
        });
      }, [kind]);
      await as('sproutle');
      const w0 = await follow('sproutle');
      await frames(page, 3);
      await shot(page, 'ways-walk-spotted.png');
      await as('bushling');
      const w1 = await follow('bushling');
      const cubes0 = await page.evaluate(() => window.pokecraft.cubes);
      const ch = await page.evaluate(async () => { const S = await import('/src/sneaksense.js'); return [S.WALK.chest[0], window.pokecraft.world.sneaksense.walk.g + 1, S.WALK.chest[1]]; });
      await look(ch[0] + 0.5, ch[1] + 0.6, ch[2] + 0.5); await frames(page, 2);
      await press();
      const cubes1 = await page.evaluate(() => window.pokecraft.cubes);
      await page.evaluate(() => { const p = window.pokecraft.player; p.yaw = -Math.PI / 2 - 0.3; p.pitch = -0.25; }); await frames(page, 3);
      await shot(page, 'ways-walk-nap.png');
      t.ok(w0.end === 'spotted' && w1.end === 'room' && w1.look && cubes1 === cubes0 + 3, `the Lantern Walk: Sproutle following Snoozle is spotted when he looks back (${w0.end}); Bushling steps back when he turns (he looked back at z ${w1.look?.sz} with Bushling at ${w1.look?.z?.toFixed?.(1)}: "${w1.look?.mark ? '?' : '-'}"), gets through every gate with him and into his room while he naps (${w1.end}); the chest +${cubes1 - cubes0}`);
      // a look-back from inside the tunnel (a screenshot): Bushling a few blocks behind, his light lying down the tunnel
      await page.evaluate(async () => { const g = window.pokecraft, R = g.world.trials.sneaksense, S = await import('/src/sneaksense.js'), plan = S.walkPlan(), hold = plan.segs.find(q => q.kind === 'hold'); R.walkT0 = R.t - hold.t0 - 0.3; g.player.pos.set(S.WALK.lane + 0.5, R.walk.W.g + 1, hold.z0 - 3.2); g.player.vel.set(0, 0, 0); g.player.yaw = Math.PI; g.player.pitch = -0.1; R.calm = R.t; });
      await frames(page, 3);
      await shot(page, 'ways-walk-look.png');
    }
    if (want('sense') || ipad) {
      // a hush bridge as Sproutle: the cloud lift up, no word on the button, walking on falls (puffed back up); after 3 tries the card;
      // Swap to Thinkit: "Sense!" (owner 2026-12-05: a Mind creature's sixth sense, a pink ring), the ring and the stones light up; walking them (from memory: the bots' model player) to the islet's chest
      await as('sproutle');
      const Bd = SS.bridges.find(b => b.id === 'echo1'), [lx, lz] = Bd.lift;
      await put(page, lx + 0.5, Bd.g + 1, lz + 3.5, 0, -0.1); await frames(page, 3);
      const up = await walkTo(lx + 0.5, lz + 0.5);
      const top = await poll(page, `!g.player.carry && g.player.pos.y > 31.5 && g.player.onGround && g.player.pos.y`);
      const a0 = await act();
      const s0 = await page.evaluate(() => window.pokecraft.world.trials.sneaksense.counts.puffed ?? 0);
      await page.evaluate(() => { const p = window.pokecraft.player; p.yaw = -Math.PI / 2; p.pitch = -0.2; }); await hold(true);
      const fell = await poll(page, `(g.world.trials.sneaksense.counts.puffed ?? 0) > ${s0} && 'puffed'`); await hold(false); await frames(page, 3);
      const tr2 = await page.evaluate(([B]) => { const g = window.pokecraft; return [B.landing.x0 + 1.5, 32, B.landing.z0 + 1.5]; }, [Bd]);
      await tries(page, tr2, 2);
      await put(page, ...tr2, -Math.PI / 2, -0.2); await frames(page, 3);
      const n0 = await need(page);
      t.ok(up === 'there' && top >= 31.9 && a0 === '' && fell === 'puffed' && n0.card && n0.text === 'Needs Sense' && n0.lit === 'Thinkit', `${tag}a hush bridge as Sproutle: the cloud lift carries it up (y ${top}); no word on the button ("${a0}"); walking on it falls and is puffed back up (${fell}); after 3 tries "${n0.text}" with ${n0.lit} lit`);
      if (!ipad) await shot(page, 'ways-echo-without.png');
      await swap();
      const who = (await be(page)).species, a1 = await act();
      await press(); await frames(page, 2);
      const i1 = await si();
      await page.evaluate(() => { const p = window.pokecraft.player; p.yaw = -Math.PI / 2; p.pitch = -0.6; }); await frames(page, 1);
      await shot(page, `ways-${dir}echo-lit.png`);
      const a2 = await act();
      t.ok(who === 'thinkit' && a1 === 'Sense!' && i1.sneaksense.lit > 0 && i1.stonesDrawn > 0 && a2 !== 'Sense!' && i1.ringColour === 0xff9ad8 && i1.senseName === 'Sixth sense', `${tag}Swap to ${who}: the button says "${a1}"; a press: the ring runs out and ${i1.sneaksense.lit} hidden stones glow (${i1.stonesDrawn} drawn); the echo needs a moment to come back (the button: "${a2}")`);
      const cross = (id) => page.evaluate(async ([id]) => { // the bots' model player in the page (skilled: echoes through the game's own button hook, remembers, paces)
        const g = window.pokecraft, p = g.player, R = g.world.trials.sneaksense, SSm = await import('/src/sneaksense.js'), Bm = await import('/tests/sneaksensebrains.mjs');
        const B0 = R.bridges.find(q => q.b.id === id), Bdef = B0.b, n0 = R.counts.puffed ?? 0;
        const tr = { sneaksense: Object.assign(Object.create(R), { doEcho: () => g.gymLive.use(p) }) }, brain = Bm.hushBrain(Bdef, 'skilled', 0), st = {};
        const I = Bdef.islet, chest = [I.x0 + 2.5, (I.z0 + I.z1 + 1) / 2];
        let mid = null;
        return await new Promise(res => {
          const t0 = performance.now();
          const go = () => { for (let n = 0; n < 6; n++) { if (n) { p.update(0.05); g.gymLive.update(0.05); g.being.step(0.05); } if (step()) return; } requestAnimationFrame(go); };
          const step = () => {
            const k = brain({ player: p, SS: SSm }, tr, R.t, st);
            p.keys = { KeyW: !!k.KeyW }; p.pitch = -0.35;
            if (!mid && p.pos.x > (Bdef.landing.x1 + I.x0) / 2 && R.shown().length > 2) { mid = { x: p.pos.x }; window.__midShot = true; }
            const done = p.onGround && p.pos.y > 31.5 && Math.hypot(p.pos.x - chest[0], p.pos.z - chest[1]) < 1.6;
            if (done || performance.now() - t0 > 500000) { p.keys = {}; res({ done, falls: (R.counts.puffed ?? 0) - n0, x: p.pos.x }); return true; }
            return false;
          };
          go();
        });
      }, [id]);
      const c1 = await cross('echo1');
      const cubes0 = await page.evaluate(() => window.pokecraft.cubes);
      const I = Bd.islet, ch = [I.x0 + 2, 32, (I.z0 + I.z1 + 1) >> 1];
      await look(ch[0] + 0.5, ch[1] + 0.6, ch[2] + 0.5); await frames(page, 2);
      const word = await act(); await press();
      const cubes1 = await page.evaluate(() => window.pokecraft.cubes);
      t.ok(c1.done && word === 'Open' && cubes1 === cubes0 + 3, `${tag}Thinkit walks the stones it saw to the islet (${c1.done}, ${c1.falls} falls on the way) and opens the chest ("${word}": +${cubes1 - cubes0}; at a chest the button says Open, not Sense!)`);
      if (!ipad) {
        // owner 2026-12-05: the same game for a Sound creature: Echobat says "Echo!" and its ring is the echo's green-blue; Thinkit's pink (a picture)
        await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party[1] = S.makeCreature('echobat', 30); g.world.trials.sneaksense.echo = null; });
        await put(page, Bd.landing.x0 + 1.5, 32, Bd.landing.z0 + 1.5, -Math.PI / 2, -0.6); await frames(page, 3);
        await page.keyboard.press('Digit2'); await frames(page, 3);
        const ew = await act(); await press(); await frames(page, 2);
        const ei = await si();
        await shotTo(page, 'sense-echo.png');
        await page.evaluate(() => { window.pokecraft.world.trials.sneaksense.echo = null; });
        await page.keyboard.press('Digit3'); await frames(page, 3);
        const mw = await act(); await press(); await frames(page, 2);
        const mi = await si();
        await shotTo(page, 'sense-mind.png');
        t.ok(ew === 'Echo!' && ei.ringColour === 0x9fe8ff && ei.senseName === 'Echo' && mw === 'Sense!' && mi.ringColour === 0xff9ad8 && mi.senseName === 'Sixth sense' && mi.sneaksense.lit > 0, `Sense, one rule, two looks: Echobat (Sound) "${ew}" with a green-blue ring (${ei.ringColour.toString(16)}), Thinkit (Mind) "${mw}" with a pink ring (${mi.ringColour.toString(16)}), ${mi.sneaksense.lit} stones lit`);
        // the Echo Path: walking straight on after one echo falls; the skilled way (echo, remember, keep moving) gets across
        const E = SS.bridges.find(b => b.id === 'echopath');
        await put(page, E.landing.x0 + 1.5, 32, E.landing.z0 + 1.5, -Math.PI / 2, -0.3); await frames(page, 3);
        await page.evaluate(() => { const R = window.pokecraft.world.trials.sneaksense; R.echo = null; });
        await press();
        const p0 = await page.evaluate(() => window.pokecraft.world.trials.sneaksense.counts.puffed ?? 0);
        await hold(true); const naive = await poll(page, `(g.world.trials.sneaksense.counts.puffed ?? 0) > ${p0} && 'puffed'`); await hold(false); await frames(page, 3);
        await page.evaluate(() => { window.pokecraft.world.trials.sneaksense.echo = null; });
        const c2 = await cross('echopath');
        await page.evaluate(() => { const g = window.pokecraft, p = g.player; g.world.trials.sneaksense.echo = null; p.pos.x -= 1.5; p.yaw = Math.PI / 2; p.pitch = -0.55; }); await frames(page, 1); await press(); await frames(page, 3);
        await shot(page, 'ways-echopath-back.png');
        t.ok(naive === 'puffed' && c2.done, `the Echo Path: one echo and straight on falls (${naive}); echo, remember, keep moving: across (${c2.done}, ${c2.falls} falls)`);
      }
    }
    t.ok(!page.errors.length, `${tag}sneak / sense: no page errors (${page.errors.join('; ')})`);
    await page.context().close();
  }

  // B3 (overnight 2026-12-05/06): the three endings with real keys through the game's loop: the Goat Lane's lamb (charmend), the Lantern
  // Walk's Hushcoon (sneakend), the Echo Path's lost Echobat (senseend): each rescue celebrated and saved at once, all three at Inkpot Camp
  // after a reload; endsipad: the lamb with taps on the action button (charm-end-*.png, sneak-sense/sneak-end-*.png, sense-end-*.png)
  if (want('charmend') || want('sneakend') || want('senseend') || want('endsipad')) for (const dev of [(want('charmend') || want('sneakend') || want('senseend')) && null, want('endsipad') && 'iPad (gen 7) landscape'].filter(x => x !== false)) {
    const ipad = !!dev, tag = ipad ? 'iPad: ' : '';
    const page = await openGame(browser, base, { query: '?preview', ...(dev ? { contextOptions: devices[dev] } : {}) });
    await newGame(page, 0);
    const TEAM = ['snugbun', 'bushling', 'thinkit'];
    await page.evaluate(async ([TEAM]) => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = TEAM.map(s => S.makeCreature(s, 30)); }, [TEAM]);
    await intoWobble(page, { creature: true });
    const as = async sp => { for (let k = 0; k < 3 && (await be(page)).species !== sp; k++) { await page.keyboard.press(['Digit1', 'Digit2', 'Digit3'][TEAM.indexOf(sp)]); await frames(page, 3); } };
    const CH = path.join(ROOT, 'plans', 'chapter3', 'charm'), SN = path.join(ROOT, 'plans', 'chapter3', 'sneak-sense');
    const pic = async (dir, name) => { await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren()); await page.screenshot({ path: path.join(dir, name), timeout: 180000 }); console.log(`    screenshot ${path.relative(ROOT, path.join(dir, name))}`); };
    await page.evaluate(() => { const u = window.pokecraft.ui, c0 = u.celebrate.bind(u); window.__yay = []; u.celebrate = (a, b, ...x) => { window.__yay.push(`${a} ${b ?? ''}`); return c0(a, b, ...x); }; });
    const yay = () => page.evaluate(() => (window.__yay || []).join(' | '));
    const saved = key => page.evaluate(([key]) => ({ key: window.pokecraft.beaten.includes(key), saved: (localStorage.getItem('pokecraft-save-v2') || '').includes(key) }), [key]);
    const KEYS = { goatlane: 'pw:wobble:goatlane', lanternwalk: 'pw:wobble:lanternwalk', echopath: 'pw:wobble:echopath' };
    const done = [];
    if (want('charmend') || ipad) {
      // the Goat Lane to its end as Snugbun: each goat charmed when its eyes glow, then the lamb behind the Scribble's gate: walk up, keep
      // still, charm it each time it peeks (E, or on the iPad a tap on the action button: a real touch through the game)
      await as('snugbun');
      const L = await page.evaluate(async () => { const g = window.pokecraft, M = await import('/src/charm.js'), G = g.world.charm.groups.find(q => q.id === 'goatlane'); return { g: G.g, ids: G.grumps.map(q => q.id), lamb: G.lamb.id, LANE: M.LANE, lx: G.lamb.x, head: M.headY(G.lamb) }; });
      await put(page, L.LANE.x1 + 4.5, L.g + 1, L.LANE.z + 0.5, Math.PI / 2, -0.05); await frames(page, 3);
      await page.evaluate(async ([ids, ipad]) => {
        const g = window.pokecraft, p = g.player, R = g.world.trials.charm, M = await import('/src/charm.js');
        const key = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
        let presses = 0, onAt = null, peek = false;
        window.__laneRun = () => new Promise(res => {
          const t0 = performance.now();
          const go = () => {
            const Q = ids.map(id => R.grumps.find(q => q.g.id === id)).find(q => q.state === 'block');
            if (!Q) { p.keys = {}; res({ through: true, presses, grumps: R.counts.grump ?? 0, freed: R.freed }); return; }
            p.keys.KeyW = p.pos.x > Q.g.x + 2.45; p.yaw = Math.PI / 2;
            if (!p.keys.KeyW) {
              p.keys = {}; p.lookAt({ x: Q.g.x, y: M.headY(Q.g), z: Q.g.z });
              const on = R.onYou(Q); if (on) onAt ??= R.t; else onAt = null;
              if (on && Q.g.lamb && !peek) { peek = true; res({ pause: 'peek' }); return; }
              if (on && !Q.charmed && R.t - onAt >= 0.15 && g.touch?.cur?.().act.label === 'Charm!') { if (ipad) { res({ tap: true }); return; } key('KeyE', true); key('KeyE', false); presses++; }
            }
            if (performance.now() - t0 > 1500000) { p.keys = {}; res({ timeout: true, presses }); } else requestAnimationFrame(go);
          };
          go();
        });
      }, [[...L.ids], ipad]);
      let r = await page.evaluate(() => window.__laneRun()), taps = 0;
      for (let k = 0; k < 60 && (r.pause || r.tap); k++) {
        if (r.pause) await pic(CH, ipad ? 'charm-end-ipad-peek.png' : 'charm-end-peek.png');
        if (r.tap) { await page.tap('#btn-act'); taps++; }
        r = await page.evaluate(() => window.__laneRun());
      }
      const y = await yay(), s = await saved(KEYS.goatlane);
      await frames(page, 10);
      const gate = await page.evaluate(([L]) => { const g = window.pokecraft; return [1, 2, 3].map(d => g.world.get(Math.floor(L.lx) + 1, L.g + d, L.LANE.z)); }, [L]);
      await page.evaluate(([L]) => { const p = window.pokecraft.player; p.lookAt({ x: L.lx + 0.5, y: L.g + 1.2, z: L.LANE.z + 0.5 }); }, [L]); await frames(page, 4);
      await pic(CH, ipad ? 'charm-end-ipad-free.png' : 'charm-end-free.png');
      t.ok(r.through && r.freed && /Flufflamb is free/.test(y) && s.key && s.saved && gate.every(b => !b), `${tag}the Goat Lane through the game's loop as Snugbun (${ipad ? `${taps} taps on the action button` : `${r.presses} E presses`}, each when the eyes glow; the lamb only peeks while you keep still): the three goats aside, the Scribble's gate bursts, the lamb is free ("${y}"), saved at once (${JSON.stringify(s)}), the gate's cells open (${gate.join()})`);
      done.push('goatlane');
    }
    if (want('sneakend') && !ipad) {
      // the Lantern Walk as Bushling, to its end: follow Snoozle into his room, sneak to the cage while he naps and keep still by it
      // (the lock opens), then lead the Hushcoon out of the back door before he wakes (the bots' model player, keys through the game)
      await as('bushling');
      const run = await page.evaluate(async () => {
        const g = window.pokecraft, p = g.player, R = g.world.trials.sneaksense, SSm = await import('/src/sneaksense.js'), Bm = await import('/tests/sneaksensebrains.mjs'), W = SSm.WALK;
        const looking = s => s.kind !== 'walk' && s.kind !== 'nap' && s.kind !== 'gone';
        const brain = Bm.prisonerBrain({ keep: s => (looking(s) ? 3.1 : 1.3) }, 'skilled'), st = {}, n0 = R.counts.spotted ?? 0, w0 = R.counts.woke ?? 0, E = { player: p, SS: SSm }, tr = { sneaksense: R };
        R.walkT0 = R.t; p.pos.set(W.start[0], R.walk.W.g + 1, W.start[1] + 2); p.vel.set(0, 0, 0);
        let pick = null;
        return await new Promise(res => {
          const t0 = performance.now();
          const go = () => { for (let n = 0; n < 6; n++) { if (n) { p.update(0.05); g.gymLive.update(0.05); g.being.step(0.05); } if (step()) return; } requestAnimationFrame(go); };
          const step = () => {
            const k = brain(E, tr, R.t, st);
            p.keys = { KeyW: !!k.KeyW, KeyS: !!k.KeyS, KeyA: !!k.KeyA, KeyD: !!k.KeyD }; p.pitch = -0.15;
            if (!pick && R.prisoner.pick > 1.2) { pick = { at: R.prisoner.pick }; p.keys = {}; res({ pause: true }); window.__sneakGo = () => new Promise(r2 => { res = r2; go(); }); return true; }
            const end = R.walkFreed ? 'freed' : (R.counts.spotted ?? 0) > n0 ? 'spotted' : (R.counts.woke ?? 0) > w0 ? 'woke' : performance.now() - t0 > 900000 ? 'time' : null;
            if (end) { p.keys = {}; res({ end, state: R.prisoner.state }); return true; }
            return false;
          };
          go();
        });
      });
      let r = run;
      if (r.pause) { await page.evaluate(() => { const p = window.pokecraft.player; p.pitch = -0.35; }); await frames(page, 2); await pic(SN, 'sneak-end-pick.png'); r = await page.evaluate(() => window.__sneakGo()); }
      const y = await yay(), s = await saved(KEYS.lanternwalk);
      await page.evaluate(() => { const p = window.pokecraft.player; p.yaw = -Math.PI / 2; p.pitch = -0.2; }); await frames(page, 4);
      await pic(SN, 'sneak-end-free.png');
      t.ok(r.end === 'freed' && /Hushcoon is free/.test(y) && s.key && s.saved, `the Lantern Walk through the game's loop as Bushling: into Snoozle's room behind him, kept still by the cage while he naps (the lock opens), the Hushcoon led out of the back door (${r.end}): "${y}", saved at once (${JSON.stringify(s)})`);
      done.push('lanternwalk');
    }
    if (want('senseend') && !ipad) {
      // the Echo Path's islet, to its end as Thinkit: the "Peep... peep!", then echo from the east edge, walk along the edge to what lit up,
      // echo again, until the whole hidden way to the nook is known; walk it from memory to the lost Echobat
      await as('thinkit');
      const N = await page.evaluate(() => { const B0 = window.pokecraft.world.trials.sneaksense.bridges.find(q => q.b.nest); return { I: B0.b.landing, lift: B0.b.lift }; });
      await put(page, N.I.x1 + 0.4, 32, N.lift[1] + 0.5, -Math.PI / 2, -0.4); await frames(page, 4);
      const heard = await toastLike(page, /lost in the clouds/);
      const run = await page.evaluate(async () => {
        const g = window.pokecraft, p = g.player, R = g.world.trials.sneaksense, SSm = await import('/src/sneaksense.js'), Bm = await import('/tests/sneaksensebrains.mjs');
        const tr = { sneaksense: Object.assign(Object.create(R), { doEcho: () => g.gymLive.use(p) }) }, brain = Bm.nestBrain('skilled', 0), st = {}, n0 = R.counts.puffed ?? 0;
        return await new Promise(res => {
          const t0 = performance.now();
          const go = () => { for (let n = 0; n < 6; n++) { if (n) { p.update(0.05); g.gymLive.update(0.05); g.being.step(0.05); } if (step()) return; } requestAnimationFrame(go); };
          const step = () => {
            const k = brain({ player: p, SS: SSm }, tr, R.t, st);
            p.keys = { KeyW: !!k.KeyW, KeyS: !!k.KeyS, KeyA: !!k.KeyA, KeyD: !!k.KeyD }; p.pitch = -0.35;
            const end = R.echoFound ? 'found' : performance.now() - t0 > 900000 ? 'time' : null;
            if (end) { p.keys = {}; res({ end, falls: (R.counts.puffed ?? 0) - n0 }); return true; }
            return false;
          };
          go();
        });
      });
      const y = await yay(), s = await saved(KEYS.echopath);
      await page.evaluate(() => { const p = window.pokecraft.player; p.yaw = Math.PI / 2; p.pitch = -0.3; }); await frames(page, 4);
      await pic(SN, 'sense-end-found.png');
      t.ok(/lost in the clouds/.test(heard) && run.end === 'found' && /Echobat is free/.test(y) && s.key && s.saved, `the Echo Path's islet through the game's loop as Thinkit: "${heard.split(' | ').find(x => /lost/.test(x))}"; echoes and walks the hidden way from memory to the nook (${run.end}, ${run.falls} falls): "${y}", saved at once (${JSON.stringify(s)})`);
      done.push('echopath');
    }
    // a reload: every friend freed here waits at Inkpot Camp
    await page.evaluate(() => window.pokecraft.save?.(true));
    await page.reload();
    await page.waitForFunction(() => window.pokecraft?.world, null, { timeout: 120000 });
    await page.evaluate(() => [...document.querySelectorAll('#title-buttons button')].find(b => /Continue/.test(b.textContent))?.click());
    await waitFor(page, () => window.pokecraft.place === 'wobble' && !window.pokecraft.realms.busy, null, 120000);
    await page.evaluate(async () => { const g = window.pokecraft, { CAMP } = await import('/src/wobbleland.js'); g.player.pos.set(CAMP.x + 0.5, 12.5, CAMP.z + 1); g.player.vel.set(0, 0, 0); g.player.yaw = Math.PI; g.player.pitch = -0.2; });
    const there = await waitFor(page, ([d]) => { const f = window.pokecraft.gymLive.of('part:wobble')?.info?.().campFriends || []; return d.every(id => f.includes(id)); }, [done], 30000).then(() => true, () => false);
    const friends = there && await page.evaluate(() => window.pokecraft.gymLive.of('part:wobble').info().campFriends);
    const keys = await page.evaluate(([K]) => Object.values(K).filter(k => window.pokecraft.beaten.includes(k)), [KEYS]);
    await frames(page, 6);
    await pic(ipad ? CH : SN, ipad ? 'charm-end-ipad-camp.png' : 'ends-camp.png');
    const still = await page.evaluate(() => { const R = window.pokecraft.world.trials; return { lamb: R.charm.freed, walk: R.sneaksense.walkFreed, echo: R.sneaksense.echoFound }; });
    t.ok(friends && keys.length === done.length && (!done.includes('goatlane') || still.lamb) && (!done.includes('lanternwalk') || still.walk) && (!done.includes('echopath') || still.echo), `${tag}after a reload: ${done.join(', ')} stand at Inkpot Camp (${JSON.stringify(friends)}), keys kept (${keys.length}), the places stay done (${JSON.stringify(still)})`);
    t.ok(!page.errors.length, `${tag}endings: no page errors (${page.errors.join('; ')})`);
    await page.context().close();
  }

  if (want('pose')) { // the climbing pose (owner 2026-11-15: make it read clearly as climbing): from behind and from the side, screenshots
    const page = await openGame(browser, base, { query: '?preview' });
    await newGame(page, 0);
    await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = [S.makeCreature('sproutle', 30), S.makeCreature('scalewing', 30), S.makeCreature('woolumph', 30)]; });
    await intoWobble(page, { creature: true });
    const crag = await page.evaluate(() => ({ ...window.pokecraft.world.spots.find(q => q.id === 'crag1') }));
    const cx = crag.x + crag.w / 2, face = crag.z + crag.d;
    const views = [['behind', 0, 'w', 0.2], ['side', Math.PI / 2, 'd', 0.05], ['three-quarter', Math.PI / 4, 'w', 0.15]];
    for (const [name, yaw, key, pitch] of views) {
      await put(page, cx + 0.5, crag.ground + 1, face + 0.4, yaw, pitch); await frames(page, 3);
      await page.keyboard.down(key);
      const mid = await poll(page, `g.player.climbing && g.player.pos.y > ${crag.ground + 4} && g.being.info()`);
      await page.keyboard.up(key); await frames(page, 2);
      await page.keyboard.down(key); await frames(page, 4); // (mid-scramble: the paws reaching)
      await shot(page, `ways-pose-${name}.png`);
      await page.keyboard.up(key);
      t.ok(mid && mid.climbing && mid.paws && mid.pose > 0.8 && mid.behind, `climbing pose seen from ${name}: facing the wall, leaning in (tilt ${mid?.tilt}), four paws on the wall (${mid?.paws}), the camera behind`);
      await page.evaluate(() => { const p = window.pokecraft.player; p.keys = {}; }); await frames(page, 2);
    }
    t.ok(!page.errors.length, `pose: no page errors (${page.errors.join('; ')})`);
    await page.context().close();
  }

  if (want('ipad')) {
    const page = await openGame(browser, base, { query: '?preview', contextOptions: devices['iPad (gen 7) landscape'] });
    await newGame(page, 0);
    await team(page);
    await intoWobble(page, { creature: true });
    await put(page, 100.5, 11, 137.5);
    await frames(page, 4);
    const label = () => page.evaluate(() => ({ act: document.getElementById('btn-act')?.textContent.trim(), ride: document.getElementById('btn-ride')?.textContent.trim(), place: document.getElementById('btn-place')?.textContent.trim(), jump: document.getElementById('btn-jump')?.textContent.trim() }));
    const a = await be(page), l1 = await label(), rideShown = await page.evaluate(() => !document.getElementById('btn-ride')?.classList.contains('hidden'));
    t.ok(a.species === 'scalewing' && a.flying && !rideShown && l1.place === 'Swap' && l1.jump === 'Up', `iPad: you are Scalewing by itself; no Creature / Me button (Ride hidden: ${!rideShown}), the Place button says ${l1.place}, Jump says ${l1.jump}`);
    await shot(page, 'ways-ipad.png');
    // the Drip Tower on the iPad: the card after tries, one tap on Swap, the joystick pushed into the shaft's wall climbs
    await tries(page, mvp('driptower', [140, 112], [140.5, 11, 117.5, 0, 0.32]), 3);
    const n1 = await need(page);
    t.ok(n1.card && n1.badge && n1.lit === 'Sproutle' && n1.next === 'Sproutle', `iPad: at the Drip Tower as Scalewing, after 3 tries, the card shows the Climb badge and lights Sproutle`);
    await shot(page, 'ways-ipad-need-without.png');
    await page.tap('#btn-place'); await frames(page, 4);
    const n2 = await need(page), l2 = await label();
    t.ok((await be(page)).species === 'sproutle' && !n2.card && l2.act !== 'Climb!', `iPad: one tap on Swap = Sproutle; no button word (${l2.act})`);
    await shot(page, 'ways-ipad-need-with.png');
    await put(page, ...mvp('driptower', [140, 112], [140.5, 11, 112.5, 0, 0]));
    await frames(page, 3);
    const cdp = await page.context().newCDPSession(page);
    const joy = await page.evaluate(() => { const r = document.getElementById('joystick').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: joy[0], y: joy[1], id: 1 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: joy[0], y: joy[1] - 60, id: 1 }] });
    const y1 = await page.evaluate(() => new Promise(res => { const t0 = performance.now(); const f = () => { const p = window.pokecraft.player; if (p.pos.y > 12.5 || performance.now() - t0 > 200000) res(p.pos.y); else requestAnimationFrame(f); }; f(); }));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await frames(page, 2);
    t.ok(y1 > 12.5, `iPad: the joystick pushed into the shaft's wall climbs it (y ${y1.toFixed(1)})`);
    // a cloud on the iPad as Sproutle: the card after tries lights Scalewing and Boomwing, one tap on Swap, the Jump button held rises
    const cl = await page.evaluate(() => ({ ...window.pokecraft.world.spots.find(q => q.id === 'cloud1') }));
    await tries(page, [cl.x + 0.5, cl.ground + 1, cl.z + 4.5, 0, 0.3], 3);
    if ((await be(page)).species !== 'sproutle') { await page.evaluate(() => window.pokecraft.being.become(1, false)); await frames(page, 3); } // (Sproutle, as on the tower)
    const n3 = await need(page);
    t.ok(n3.needs === 'fly' && n3.card && n3.lit === 'Scalewing,Boomwing' && n3.next === 'Boomwing', `iPad: at a cloud as Sproutle the card lights Scalewing and Boomwing, Swap goes to Boomwing next (${JSON.stringify(n3)})`);
    await shot(page, 'ways-ipad-cloud-without.png');
    await page.tap('#btn-place'); await frames(page, 4);
    const l3 = await label();
    t.ok((await be(page)).species === 'boomwing' && l3.jump === 'Up', `iPad: one tap on Swap = Boomwing; the Jump button says ${l3.jump}`);
    const box2 = await page.evaluate(() => { const r = document.getElementById('btn-jump').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    const y0 = await page.evaluate(() => window.pokecraft.player.pos.y);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box2[0], y: box2[1], id: 2 }] });
    const y2 = await page.evaluate(y0 => new Promise(res => { const t0 = performance.now(); const f = () => { const p = window.pokecraft.player; if (p.pos.y > y0 + 3 || performance.now() - t0 > 120000) res(p.pos.y); else requestAnimationFrame(f); }; f(); }), y0);
    await shot(page, 'ways-ipad-cloud-with.png');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await frames(page, 2);
    t.ok(y2 > y0 + 3, `iPad: holding the Jump button rises (${y0.toFixed(1)} -> ${y2.toFixed(1)}), no other button`);
    await page.tap('#btn-pause'); await page.waitForTimeout(500);
    await page.tap('#more-btn'); await page.tap('#beme-btn'); await frames(page, 3);
    t.ok(!(await be(page)).on, 'iPad: the pause screen\'s "Be me" = me mode');
    t.ok(!page.errors.length, `iPad: no page errors (${page.errors.join('; ')})`);
    await page.context().close();
  }

  if (want('closed')) {
    for (const q of ['', '?preview']) {
      const page = await openGame(browser, base, { query: q });
      await newGame(page, 0);
      await team(page);
      await frames(page, 3);
      await page.evaluate(() => document.querySelector('#title') && null);
      await page.keyboard.press('Digit3'); await frames(page, 2);
      await page.keyboard.press('KeyF'); await frames(page, 2);
      const r = await page.evaluate(() => ({ can: window.pokecraft.being.can(), on: window.pokecraft.being.on, place: document.getElementById('btn-place')?.textContent.trim(), sel: window.pokecraft.selected }));
      t.ok(!r.can && !r.on && r.place === 'Place' && r.sel === 2, `${q || 'without ?preview'}, in the main world: no creature mode (R and F do nothing new), 3 picks the third block (${JSON.stringify(r)})`);
      await page.context().close();
    }
  }
}
