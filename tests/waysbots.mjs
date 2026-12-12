// Chapter 3 step C (plans/chapter3-abilities-build.md): the Drip Tower, the first ABILITY place (Climb), with the REAL Player in Node
// (wobbleEnv: the real Wobbleland terrain), the real body rules (creatureways.js bodyOf / bodyStep from abilities.js, player.js clingStep)
// and the real place rules (wayland.js Trials), in the game's own order each frame: Player.update, Trials.step, bodyStep. At 60 and
// 20 fps, from 12 moments of the drips' clock. Bodies come from real species (bodyOf(id, SPECIES[id])).
//   with Climb: a climber that just climbs (walks into the wall) is knocked down every time; a skilled one (waits in the nooks) always
//          reaches the roof (Sproutle: Grass; a Bug that also flies: it grips the wall it flies into);
//   without Climb nobody gets up: a flier (the fly cap: 6 over the floor right below), Boomwing, a walker jumping, you on foot,
//          a flier gliding in from the cave hill's top (the highest ground near), the tower's ice from outside even for a climber,
//          and mixes by swapping mid-way (flier -> walker at the cap, walker -> flier in a nook).
//   spots (the crags and clouds, SPOTS: anywhere in Wobbleland, nothing marks them): a climber walking into a crag gets on top, so does a
//          Bug (flies into it, then climbs); a flier never gets on a crag (taller than the fly cap), a walker never; a flier rises onto
//          every cloud, a climber and a walker never (no wall, too high to jump).
//   sluice (the Sluice Gate, Swim): a skilled swimmer (dives, rides the bubble jets) always gets through before the gate shuts, a Bubble
//          creature (Fly + Swim) too; straight through the kelp never; nobody without Swim (walker, on foot, flier, climber, a flier that
//          sinks as a walker) ever.
//   currents (the floating river, a lake lead, the cave river): every Swim creature swims up them (5+ blocks in 3 s), nobody else gets
//          more than 1 upstream (owner 2026-11-14).
//   dig (step D's second pair): every mound: a digger (Rattlepup, Bone; Pebblor, Rock) taps its way down to the buried chest, nobody else
//          ever sees it; the Warm-or-Cold Dig: a skilled digger (digs the square that splits where the key can be best) always finds the
//          key, digging at random rarely (at most a quarter), a non-digger never.
//   push:  every boulder cave: a pusher (Woolumph, Normal; Pebblor) walks the boulder in and follows it, nobody else gets in; the Ball
//          Garden: the 5-push solution opens the case, pushing each ball straight at its nearest hole never does, nor anyone without Push.
//   burn (step D's third pair): every thicket and ice hut: a burner (Blazehound, Fire; Scalewing, Drake) burns the door and walks in,
//          nobody else; the Windy Bramble Tunnel: lighting each plug as the windsock swings in always gets through, lighting it at
//          once never, nobody without Burn.
//   freeze: every rapids: a freezer (Frostling) freezes the water ahead and walks up, nobody else (not a swimmer sprinting or diving,
//          not a flier in the spray, not a climber on the wet walls); the Frozen Falls: freeze it, swap to a climber at once, climb:
//          always; waiting 4 s first: never; the freezer or the climber alone, a flier, a swimmer: never.
//   squeeze (step D's fourth pair): every cracked rock: a squishy creature (Antsy, Tiny; Wobblock, Slime: it squeezes instead of climbing;
//          Origrane, Paper) squashes flat through the crack, nobody else; the Boulder Run: hiding in the cracks as the boulders roll by
//          always gets up, walking straight up never, nobody without Squeeze.
//   pass:  every pencil house: a ghostly creature (Flipsy, Dream; Wispurr, Ghost) walks through its faded wall, nobody else (a climber
//          finds nothing to hold on it); the Sliding Smudge: drifting with each patch always, walking straight in never.
//   zap / sprint (night 2026-11-29/30, pair 1): see runZap / runSprint.
//   heal:  every bud hut and the hollow tree: a healer (Snugbun, Bitesize, Twinklet; Sproutle since Grass heals, owner 2026-12-05) brings
//          the door back and walks in, nobody else; the
//          Sunflower Steps: healing the next flower when level with it and hopping across always gets up to the pillar (Twinklet too,
//          sinking onto the next over the clouds), healing it as soon as it can be or waiting for the top never; nobody without Heal.
//   lift (pair 4): the glass pens and the ice shelf: a lifter (Thinkit, Mind; Zorbit, Alien) floats the stone up, across and down into the
//          bowl, nobody else; the Glass Maze: cell by cell, waiting for each shutter always, straight at the cup / cutting corners never.
//   rewind: the clock huts and the clock plank: a time creature (Flipsand, Pendulo) turns the door / plank back and gets in / across,
//          nobody else (a sprinter neither); the Clock Bridge: see bridgeBrain.
//   step E (src/wayshelp.js): the rows run with misses never helping (on Normal exactly as before step E); PC_DIFFICULTY=easy|hard runs
//          every place at that level, WAYS_KIND=max with the most kind help from the first try: naive still never, skilled still always.
//   burrow (owner 2026-12-05, src/burrowrun.js, in Root Run's place): digging the earth with the worm at each fork always (Rattlepup,
//          Pebblor, a Treasure and a Pirate digger, a kid 0.35 s late too); digging once and walking on, always straight on, toward the chest,
//          a random face, spinning round pressing, 2 s at a fork, standing outside never; nobody without Dig gets in
//          B1 (overnight 2026-12-05/06, the ending): every row that gets in frees the mole family (`freed` with each win); then `ending`:
//          freed, the need place gone; a reload (a new run on the freed world) has the way open: anyone (on foot, a healer) walks through the
//          hill and out of the back door and back again, 12 s in the tunnel and nothing falls in; "start over" shuts it again. On Easy /
//          WAYS_KIND=max the `slow` row (2 s at every fork) is 'any': the slower falling earth is for a slow child (step E, wayshelp.js)
//   giant (owner 2026-12-05, src/hurtgiant.js): healing Mossback's glowing thorn from its own side, keeping still while it heals and stepping
//   out of the red ring once it stops always (Snugbun, Food, Pixie, Grass, a kid 0.3 s late); standing still, never dodging, circling while
//   mashing, 0.7 s late never; a walker, flier, swimmer, climber, freezer, parkour runner or you on foot never reach the fort (its gate shut).
//   thaw (overnight 2026-12-05, task A3, hurtgiant.js THAW): Mossback's little one frozen in the Ice Fort, four shells under a turning frost
//   guard: Burn! a moment after a gap's edge reaches your side always (Fire, Drake, Toxic, from any side; a kid 0.35 s late mostly, with a
//   jittery hand too); 0.7 s late, pressing once a gap is right in front, mashing, at random, once and waiting, walking round, or only as a
//   gap leaves never (random: rarely, at most 1 in 6); a healer, a freezer or you on foot never. THAW_TRIES, THAW_ROWS=skilled,kid,...
//   ending: the whole ending in one go with the real Player (heal > swap > melt > out > landed > home), the need places and the ice gone,
//   a reload well for good (never hurts again), "Start this world over" brings it all back, leaving the fort half melted refreezes it.
//   marsh (owner 2026-12-05, src/inkmarsh.js; the ink takes real HP): healing in time and waiting for each geyser to splash always (a kid 0.35 s
//   late too, and healing only at the last moment); healing only at the start, walking straight on, dawdling 1 s at each row never; non-healers (flier, sprinter...) never.
//   node tests/waysbots.mjs     (exit 1 on a problem; WAYS_PLACES=tower,sluice,spots,currents,dig,push,burn,freeze,squeeze,pass,zap,sprint,heal,sneak,sense,lift,rewind,charm,burrow,giant,thaw,ending,rapids,marsh, WAYS_ROWS=..., GIANT_ROWS=..., MARSH_ROWS=...)
import { wobbleEnv } from './wobblenode.mjs';
import { hutBrain, walkBrain, hushBrain, prisonerBrain, nestBrain } from './sneaksensebrains.mjs'; // (Sneak and Sense: shared with the spec, which plays them in the page)
import { shiftOf } from '../src/practicebook.js';
// overnight 2026-12-05: the places moved into the Practice Book; a bot's own points (written for the old spots) move with their place
const SL = shiftOf('sluice', [124, 82]), SK = shiftOf('sky', [154, 31]);
const mv = ([x, y, z], d) => [x + d[0], y, z + d[1]];

const RIDE = { // riding.js RIDE
  land: { kind: 'land', speed: 7.0, sprint: 9.5, jump: 11.2 },
  water: { kind: 'water', speed: 4.3, sprint: 6.2, jump: 8.6, landSlow: 0.5 },
  sky: { kind: 'sky', speed: 7.5, climb: 5, sink: 4, cap: 6, glide: 6, drift: 1.2 },
};

export async function setup() {
  const E = await wobbleEnv(), W = await import('../src/wayland.js'), C = await import('../src/creatureways.js'), S = await import('../src/species.js');
  E.w.setLive = (x, y, z, id) => { if (E.w.inBounds(x, y, z)) E.w.data[E.w.index(x, y, z)] = id; }; // (the islands and the gate move blocks)
  const Q = await import('../src/sluice.js');
  const body = id => C.bodyOf(id, S.SPECIES[id]);
  const bug = Object.keys(S.SPECIES).find(k => S.SPECIES[k].type === 'bug' && !S.SPECIES[k].legendary);
  const B = { climber: body('sproutle'), bug: body(bug), flier: body('scalewing'), boomwing: body('boomwing'), walker: body('blazehound'), swimmer: body('tidalord'), bubble: body(Object.keys(S.SPECIES).find(k => S.SPECIES[k].type === 'bubble')) };
  return { ...E, W, C, S, Q, B, bugId: bug, B_WATER: (await import('../src/blocks.js')).B.WATER };
}

// one try: `brain(E, tr, t, st)` -> keys each frame (and may swap: st.swap = body). -> { won, t, knocks, maxY }
export function play(E, { body, start, yaw, phase, fps, secs, brain, won, lost }) {
  const { player: p, w, W, C } = E;
  p.carry = null; p.glide = null; p.ride = null; p.climbing = false; p.keys = {}; p.joy = null; p.diving = false; p.kick = null; p.dash = 0; p.dashDir = null; // (nothing carried over from the last try)
  let cur = body;
  const be = () => { p.be = cur ? { ...cur, slip: false } : null; if (!cur && p.ride?.be) p.ride = null; };
  be();
  p.pos.set(...start); p.vel.set(0, 0, 0); p.yaw = yaw; p.pitch = 0;
  const tr = new W.Trials(w); tr.t = phase; // (each try at another moment of the drips' clock)
  if (cur) C.bodyStep(p, w, cur, RIDE);
  const out = { won: false, t: 0, knocks: 0, maxY: p.pos.y }, st = {};
  const dt = 1 / fps;
  for (let t = 0; t < secs; t += dt) {
    const k = brain(E, tr, t, st) || {};
    if (st.swap !== undefined) { cur = st.swap; delete st.swap; be(); }
    p.keys = k;
    p.update(dt);
    for (const e of tr.step(p, dt)) if (e.kind === 'knocked') out.knocks++;
    if (cur) C.bodyStep(p, w, cur, RIDE);
    out.maxY = Math.max(out.maxY, p.pos.y);
    if (won(E, tr)) { out.won = true; out.t = +t.toFixed(2); break; }
    if (lost?.(E, tr)) break; // (a try that is over: puffed back from a tumble bridge)
  }
  return out;
}

const onRoof = E => { const { W, player: p } = E, T = W.SHAFT; return p.pos.y >= T.roof + 0.9 && p.onGround && !W.inShaft(p.pos); };
const shaftStart = E => { const T = E.W.SHAFT; return [T.x + 0.5, T.floor, T.z + 2.5]; }; // in the door, facing north into the shaft
const naiveClimb = () => ({ KeyW: true });
// skilled: wait where the drips cannot reach you (the door, a nook), watch them fall, and go only when you can climb to the next nook (or
// out at the roof) before the next one meets you; step into the nook there, and so on.
const skilled = (up = { KeyW: true }) => function (E, tr) { // (`up`: the keys that climb: walking into the wall)
  const { W, player: p } = E, T = W.SHAFT, x = p.pos.x, y = p.pos.y;
  const st = tr.bot ??= { going: false };
  const inNook = x > T.x + 1.4 && p.onGround, atDoor = p.pos.z > T.z + 1.1 && p.onGround;
  if ((inNook || atDoor) && !st.going) {
    const target = T.nooks.find(n => n > y + 0.05) ?? T.roof + 1, lag = atDoor ? 0.7 : 0.3; // (from the door: the walk in first)
    const need = (target - y) / 3 + lag + 0.3; // the climb, plus stepping out and in
    for (let s = 0; s <= need; s += 0.05) {
      const me = y + 3 * Math.max(0, s - lag);
      if (W.dripsAt(tr.t + s).some(d => d < me + p.height + 0.15 && d + 2 * T.r > me - 0.15)) return {}; // a drip would meet you: wait
    }
    st.going = true; st.target = target;
  }
  if (!st.going) return {};
  const target = st.target;
  if (target <= T.roof && y >= target - 0.02) { // level with the nook: step all the way in, then wait there
    if (x > T.x + 1.4 && p.onGround) { st.going = false; return {}; }
    return { KeyD: true };
  }
  if (x > T.x + 0.68) return { KeyA: true }; // out into the middle of the shaft first (the nook's ceiling is over its edge)
  if (p.pos.z > T.z + 0.9) return { KeyW: true }; // (walk in from the door)
  return { ...up };
};
// a flier that tries hard: up the shaft as high as it goes, into each nook it can reach, out again, up
export function flierTries(E, tr, t, st) {
  const { W, player: p } = E, T = W.SHAFT;
  st.n = (st.n ?? 0) + 1;
  if (p.pos.z > T.z + 0.6) return { KeyW: true, Space: true }; // (all the way in: not under the door's lintel)
  const phase = Math.floor(st.n / 90) % 3; // (it keeps trying: up, into the nook side, back out)
  return phase === 0 ? { Space: true } : phase === 1 ? { KeyD: true, Space: true } : { KeyA: true, Space: true };
}
const jumper = (E, tr, t) => (E.player.pos.z > E.W.SHAFT.z + 0.6 ? { KeyW: true } : { Space: true, KeyD: (t % 2) > 1 });
// mixes without Climb: a flier at the cap swaps to the walker and jumps; a walker in the shaft swaps to the flier
const mixFlierWalker = (E, tr, t, st) => { const p = E.player; if (!st.did && p.capped) { st.did = true; st.swap = E.B.walker; } return st.did ? { Space: true, KeyD: (t % 1.4) > 0.7 } : flierTries(E, tr, t, st); };
const mixWalkerFlier = (E, tr, t, st) => { if (!st.did && t > 1.5) { st.did = true; st.swap = E.B.boomwing; } return st.did ? flierTries(E, tr, t, st) : jumper(E, tr, t); };
// the hill shortcut: from the cave hill's top (east), fly straight at the tower's roof as high as the cap lets you
function glider(E) { const { W, player: p } = E, T = W.SHAFT; const dx = T.x + 0.5 - p.pos.x, dz = T.z + 0.5 - p.pos.z; p.yaw = Math.atan2(-dx, -dz); return { KeyW: true, Space: true }; }

const steer = (p, x, z) => { p.yaw = Math.atan2(-(x - p.pos.x), -(z - p.pos.z)); };

/* ---- the spots: crags (Climb) and clouds (Fly), anywhere in Wobbleland ---- */
// walk (or fly) straight at the spot's middle from 8 blocks south of it; a flier holds Jump (rises to its cap) all the way
const spotBrain = (q, { fly = false } = {}) => (E) => {
  const p = E.player, cx = q.kind === 'crag' ? q.x + q.w / 2 : q.x + 0.5, cz = q.kind === 'crag' ? q.z + q.d / 2 : q.z + 0.5;
  const over = Math.hypot(p.pos.x - cx, p.pos.z - cz) < 0.8; // (over its middle: let go of everything and settle onto it)
  steer(p, cx, cz);
  return over ? {} : { KeyW: true, Space: fly };
};
const spotTop = q => E => { const p = E.player; return p.onGround && p.pos.y >= q.top - 0.05; };
export async function runSpots({ fps = [60, 20] } = {}) {
  const E = await setup(), problems = [], out = {}, B = E.B;
  for (const q of E.w.spots) {
    const front = q.kind === 'crag' ? [q.x + q.w / 2, q.ground + 1, q.z + q.d + 8] : [q.x + 0.5, q.ground + 1, q.z + 8.5];
    const rows = q.kind === 'crag'
      ? { climber: [B.climber, {}, 'always'], bug: [B.bug, {}, 'always'], flier: [B.flier, { fly: true }, 'never'], boomwing: [B.boomwing, { fly: true }, 'never'], walker: [B.walker, { fly: true }, 'never'], onFoot: [null, { fly: true }, 'never'] }
      : { flier: [B.flier, { fly: true }, 'always'], boomwing: [B.boomwing, { fly: true }, 'always'], bug: [B.bug, { fly: true }, 'always'], climber: [B.climber, { fly: true }, 'never'], walker: [B.walker, { fly: true }, 'never'], onFoot: [null, { fly: true }, 'never'] };
    for (const [name, [body, how, want]] of Object.entries(rows)) for (const f of fps) {
      const res = play(E, { body, start: front, yaw: 0, phase: 0, fps: f, secs: 14, brain: spotBrain(q, how), won: spotTop(q) });
      out[`${q.id}.${name}@${f}`] = { won: res.won, t: res.t, top: +res.maxY.toFixed(1), need: q.top };
      if (want === 'always' && !res.won) problems.push(`${q.id}: ${name} at ${f} fps did not get on top (reached ${res.maxY.toFixed(1)} of ${q.top})`);
      if (want === 'never' && res.won) problems.push(`${q.id}: ${name} at ${f} fps got on top`);
    }
  }
  return { problems, out };
}

/* ---- the Sluice Gate (Swim) ---- */
// a swimmer bot: from the plate, through waypoints (x, y, z), looking at each (it swims where it looks under water), Shift held, kicks
export function sluiceBot(points, { kick = true } = {}) {
  return function (E, tr, t) {
    const p = E.player, st = tr.bot ??= { i: 0, n: 0 };
    while (st.i < points.length - 1 && Math.hypot(points[st.i][0] - p.pos.x, points[st.i][1] - p.pos.y - 0.4, points[st.i][2] - p.pos.z) < 1.1) st.i++;
    const [x, y, z] = points[st.i];
    steer(p, x, z);
    const d = Math.hypot(x - p.pos.x, z - p.pos.z) || 1;
    p.pitch = Math.max(-1.2, Math.min(1.2, Math.atan2(y - (p.pos.y + 0.9), d)));
    st.n++;
    return { KeyW: true, ShiftLeft: true, Space: kick && p.diving && st.n % 2 === 0 }; // (under water Jump kicks; never at the surface: there it jumps out)
  };
}
export async function runSluice({ tries = 6, fps = [60, 20] } = {}) {
  const E = await setup(), problems = [], out = {}, B = E.B, Q = E.Q, S = Q.SLUICE;
  const start = [S.plate.x + 0.5, 11, S.plate.z + 0.5];
  if (process.env.SLUICE_OPEN) S.shut = 99; // (tuning: how long each one takes)
  const yM = 6.6;
  const jets = [[128.5, 9.5, 90.2], [131.5, yM, 88.6], [141.5, yM, 88.7], [147.6, yM, 88.6], [147.6, yM, 99.5], [147.5, yM, 102.2]].map(q => mv(q, SL));
  const straight = [[128.5, 9.5, 90.2], [132, yM, 86.5], [145, yM, 86.5], [145, yM, 99.5], [145, yM, 102.2]].map(q => mv(q, SL));
  const rows = {
    naive: { body: B.swimmer, brain: sluiceBot(straight), want: 'never' },
    skilled: { body: B.swimmer, brain: sluiceBot(jets), want: 'always' },
    bubble: { body: B.bubble, brain: sluiceBot(jets), want: 'always' },
    walker: { body: B.walker, brain: sluiceBot(jets), want: 'never' },
    onFoot: { body: null, brain: sluiceBot(jets), want: 'never' },
    flier: { body: B.flier, brain: sluiceBot(jets), want: 'never' },
    climber: { body: B.climber, brain: sluiceBot(jets), want: 'never' },
    mixFlierWalker: { body: B.flier, brain: (E2, tr, t, st) => { const k = sluiceBot(jets)(E2, tr, t); if (!st.did && E2.player.pos.z < 90.5 + SL[1]) { st.did = true; st.swap = E2.B.walker; } return k; }, want: 'never' }, // (flies to the pond, then sinks as a walker)
  };
  for (const [name, r] of Object.entries(rows).filter(([n]) => !process.env.WAYS_ROWS || process.env.WAYS_ROWS.split(',').includes(n))) for (const f of fps) {
    let wins = 0, times = [];
    for (let i = 0; i < tries; i++) {
      let left = null, reached = null;
      const res = play(E, { body: r.body, start, yaw: 0, phase: i * 0.37, fps: f, secs: 30, brain: r.brain, won: (E2, tr) => { if (left == null && tr.sluice.since != null) left = tr.sluice.t; if (Q.inGrotto(E2.player.pos)) { reached = tr.sluice.t - (left ?? tr.sluice.t); return true; } return false; } });
      if (res.won) { wins++; times.push(+reached.toFixed(2)); }
    }
    out[`sluice.${name}@${f}`] = { wins, of: tries, times: times.sort((a, b) => a - b).join(' ') };
    if (r.want === 'never' && wins) problems.push(`sluice: ${name} at ${f} fps got through ${wins}/${tries}`);
    if (r.want === 'always' && wins < tries) problems.push(`sluice: ${name} at ${f} fps got through only ${wins}/${tries}`);
  }
  return { problems, out };
}

/* ---- currents: a swimmer swims up them, everyone else is held back or carried (owner 2026-11-14: Bottlet and Tightropa were as fast) ---- */
export async function runCurrents({ fps = [60, 20] } = {}) {
  const E = await setup(), problems = [], out = {}, w = E.w;
  const top = (x, z) => { let t = -1; for (let y = 0; y < 40; y++) if (w.get(x, y, z) === E.B_WATER) t = y; return t; };
  const places = [['river', 64, 196, Math.PI, 1], ['lead', 54, 168, 0, -1], ['cave', 199, 200, Math.PI, 1]]; // (the floating river, a lake lead, the cave river: x, z, yaw upstream, +1 = upstream is +z)
  const bodies = { bottlet: E.C.bodyOf('bottlet', E.S.SPECIES.bottlet), tidalord: E.B.swimmer, tightropa: E.C.bodyOf('tightropa', E.S.SPECIES.tightropa), walker: E.B.walker, onFoot: null };
  for (const [where, x, z, yaw, sign] of places) for (const [name, body] of Object.entries(bodies)) for (const f of fps) for (const sprint of [false, true]) {
    let z1 = z;
    play(E, { body, start: [x + 1, top(x, z) + 0.5, z + 0.5], yaw, phase: 0, fps: f, secs: 3, brain: () => ({ KeyW: true, ShiftLeft: sprint }), won: (E2) => { z1 = E2.player.pos.z; return false; } });
    const up = +(sign * (z1 - (z + 0.5))).toFixed(1), swims = !!body?.swim;
    out[`${where}.${name}${sprint ? '.sprint' : ''}@${f}`] = up;
    if (swims && up < 5) problems.push(`${where}: ${name} (Swim) swam only ${up} upstream in 3 s at ${f} fps`);
    if (!swims && up > 1) problems.push(`${where}: ${name} (no Swim) got ${up} upstream in 3 s at ${f} fps`);
  }
  // shallow water (the meadow's zigzag river, one block deep, no current): a swimmer is fast there too (owner 2026-11-15)
  for (const [name, body] of [['bottlet', bodies.bottlet], ['blazehound', bodies.walker], ['tightropa', bodies.tightropa]]) for (const f of fps) {
    let x1 = 161.5;
    play(E, { body, start: [161.5, top(161, 174) + 0.2, 174.5], yaw: Math.PI / 2, phase: 0, fps: f, secs: 1.2, brain: () => ({ KeyW: true }), won: (E2) => { x1 = E2.player.pos.x; return false; } });
    out[`shallow.${name}@${f}`] = +(161.5 - x1).toFixed(1);
  }
  for (const f of fps) if (!(out[`shallow.bottlet@${f}`] > 1.8 * out[`shallow.blazehound@${f}`])) problems.push(`shallow: Bottlet ${out[`shallow.bottlet@${f}`]} not clearly faster than Blazehound ${out[`shallow.blazehound@${f}`]} at ${f} fps`);
  return { problems, out };
}

export async function runTower({ tries = 12, fps = [60, 20] } = {}) {
  const E = await setup(), problems = [], out = {}, T = E.W.SHAFT, B = E.B, L = E.L;
  const ice = [T.x + 3.4, T.floor, T.z + 0.5]; // outside the tower's east wall, facing west into it
  const { landAt } = await import('../src/pagelands.js'), standable = x => !['ridge', 'toytown', 'knot'].includes(landAt(x, T.z)); // (owner 2026-12-07: the Cliff Ridge's top is out of everyone's reach)
  let hx = T.x + 12; for (let x = T.x + 12; x < 222; x++) if (standable(x) && L.heightAt(x, T.z) > L.heightAt(hx, T.z)) hx = x; // (the highest ground east of the tower anyone can stand on)
  const hill = [hx + 0.5, L.heightAt(hx, T.z) + 1, T.z + 0.5]; // the top of the hill east of the tower
  const rows = {
    naiveClimb: { body: B.climber, brain: naiveClimb, want: 'never' },
    skilledClimb: { body: B.climber, brain: skilled(), want: 'always' },
    bugSkilled: { body: B.bug, brain: skilled(), want: 'always' },
    flier: { body: B.flier, brain: flierTries, want: 'never' },
    boomwing: { body: B.boomwing, brain: flierTries, want: 'never' },
    boomwingSkilled: { body: B.boomwing, brain: skilled(), want: 'never' },
    walker: { body: B.walker, brain: jumper, want: 'never' },
    onFoot: { body: null, brain: jumper, want: 'never' },
    mixFlierWalker: { body: B.flier, brain: mixFlierWalker, want: 'never' },
    mixWalkerFlier: { body: B.walker, brain: mixWalkerFlier, want: 'never' },
    hillGlider: { body: B.flier, start: hill, brain: glider, want: 'never' },
    iceWall: { body: B.climber, start: ice, yaw: Math.PI / 2, brain: () => ({ KeyW: true }), want: 'never' }, // (yaw pi/2: forward is -x)
  };
  for (const [name, r] of Object.entries(rows).filter(([n]) => !process.env.WAYS_ROWS || process.env.WAYS_ROWS.split(',').includes(n))) for (const f of fps) {
    let wins = 0, times = [], knocks = 0, top = 0;
    for (let i = 0; i < tries; i++) {
      const res = play(E, { body: r.body, start: r.start ?? shaftStart(E), yaw: r.yaw ?? 0, phase: i * T.every / tries + 0.011, fps: f, secs: 40, brain: r.brain, won: onRoof });
      if (res.won) { wins++; times.push(res.t); }
      knocks += res.knocks; top = Math.max(top, res.maxY);
    }
    out[`${name}@${f}`] = { wins, of: tries, median: times.sort((a, b) => a - b)[times.length >> 1] ?? null, knocks, top: +top.toFixed(1) };
    if (r.want === 'never' && wins) problems.push(`tower: ${name} at ${f} fps reached the roof ${wins}/${tries}`);
    if (r.want === 'always' && wins < tries) problems.push(`tower: ${name} at ${f} fps reached the roof only ${wins}/${tries}`);
  }
  out.bug = E.bugId; out.roof = T.roof + 1; out.hill = hill.map(v => +v.toFixed(1));
  return { problems, out };
}


/* ---- step D's second pair: Dig (soft earth: the mounds, the Warm-or-Cold Dig) and Push (the boulder caves, the Ball Garden) ---- */
// what pressing the big button does in the game (wobblelive.js Earthworks.use / hit): the aimed soft earth is dug if you can
export async function earthSetup() {
  const E = await setup(), T = await import('../src/things.js'), K = await import('../src/earthworks.js'), b = id => E.C.bodyOf(id, E.S.SPECIES[id]);
  E.T = T; E.K = K;
  Object.assign(E.B, { digger: b('rattlepup'), pusher: b('woolumph'), rock: b('pebblor'), swimmer2: b('tidalord') });
  return E;
}
const press = (E, tr) => { const p = E.player, hit = E.T.aimAt(E.w, p.eyePos, p.forward, 6); if (hit) tr.earth.dig(hit, p.be?.abilities ?? []); return hit; };
const lookAtCell = (p, x, y, z) => p.lookAt({ x: x + 0.5, y: y + 0.98, z: z + 0.5 }); // (its top face: what a child taps)
// walk to (x, z) and stop there (jumps when something is in the way). -> keys, or null when there
function walkTo(p, x, z, near = 0.22) {
  const d = Math.hypot(x - p.pos.x, z - p.pos.z);
  if (d < near) return null;
  steer(p, x, z);
  return { KeyW: true, Space: p.hitWall, ...(d < 0.8 ? {} : {}) };
}

// the mounds: a digger walks up, looks at where the chest must be and taps until it sees it (each tap digs the soft earth in the way);
// anyone else never sees it
function moundBrain(m) {
  return (E, tr, t, st) => {
    const p = E.player;
    st.n = (st.n ?? 0) + 1;
    const k = walkTo(p, m.x + 0.5, m.z + 2.6, 0.3);
    if (k) return k;
    lookAtCell(p, ...m.chest);
    if (st.n % 6 === 0) press(E, tr); // (a tap every few frames, like a child)
    return {};
  };
}
const seesChest = (x, y, z) => E => { const p = E.player, h = E.T.aimAt(E.w, p.eyePos, p.forward, 6); return !!h && h.x === x && h.y === y && h.z === z && h.id === E.B_CHEST; };

// the Warm-or-Cold Dig: stand by the patch's rim on the side nearest the square, look at it, press. Skilled: digs the square that splits
// the squares the key can still be under best; naive: random squares.
function patchBrain(pick) {
  return (E, tr, t, st) => {
    const p = E.player, P = E.w.earth.patch, R = tr.earth;
    st.cool = (st.cool ?? 0) - 1;
    if (R.rumble != null) { st.target = null; return {}; } // (the earth rumbles shut: wait)
    if (!st.target || E.w.get(P.x0 + st.target[0], P.g, P.z0 + st.target[1]) === 0) { st.target = pick(R, st); st.k = 0; }
    const [u, v] = st.target, x = P.x0 + u, z = P.z0 + v;
    // the stand: outside the rim, level with the square, on its nearest side
    const sides = [[x + 0.5, P.z0 - 1.6, v + 1], [x + 0.5, P.z0 + P.n + 1.6, P.n - v], [P.x0 - 1.6, z + 0.5, u + 1], [P.x0 + P.n + 1.6, z + 0.5, P.n - u]].sort((a, b) => a[2] - b[2]);
    const [sx, sz] = sides[0];
    const k = walkTo(p, sx, sz, 0.35);
    if (k) return k;
    lookAtCell(p, x, P.g, z);
    if (st.cool <= 0) { st.cool = 8; press(E, tr); }
    return {};
  };
}
const skilledPick = R => {
  const cands = R.w.earth && keyCands(R);
  const P = R.w.earth.patch, n = P.n, K = R.w.earth;
  let best = null, bestW = Infinity;
  for (let u = 0; u < n; u++) for (let v = 0; v < n; v++) {
    if (R.holesDug.some(([a, b]) => a === u && b === v)) continue;
    const parts = new Map();
    for (const [a, b] of cands) { const l = Math.max(Math.abs(a - u), Math.abs(b - v)); const key = Math.min(4, l); parts.set(key, (parts.get(key) ?? 0) + 1); }
    let worst = 0; for (const [l, c] of parts) if (l > 0) worst = Math.max(worst, c);
    const score = worst * 2 - (cands.some(([a, b]) => a === u && b === v) ? 1 : 0);
    if (score < bestW) { bestW = score; best = [u, v]; }
  }
  return best;
};
let keyCandsFn = null;
const keyCands = R => keyCandsFn(R.holesDug.map(h => h.slice()));
const randomPick = (R, st) => { st.rng = ((st.rng ?? 12345) * 1103515245 + 12345) % 2147483648; const n = R.w.earth.patch.n; for (;;) { st.rng = (st.rng * 1103515245 + 12345) % 2147483648; const u = st.rng % n, v = Math.floor(st.rng / n) % n; if (!R.holesDug.some(([a, b]) => a === u && b === v)) return [u, v]; } };

export async function runDig({ fps = [60, 20], tries = 8 } = {}) {
  const E = await earthSetup(), problems = [], out = {}, B = E.B;
  E.B_CHEST = (await import('../src/blocks.js')).B.CHEST; keyCandsFn = E.K.keyCandidates;
  const bodies = { digger: [B.digger, 'always'], rock: [B.rock, 'always'], pusher: [B.pusher, 'never'], flier: [B.flier, 'never'], climber: [B.climber, 'never'], walker: [B.walker, 'never'], swimmer: [B.swimmer, 'never'], onFoot: [null, 'never'] };
  for (const m of E.w.earth.mounds) for (const [name, [body, want]] of Object.entries(bodies)) for (const f of fps) {
    const res = play(E, { body, start: [m.x + 0.5, E.L.heightAt(m.x, m.z + 7) + 1, m.z + 7.5], yaw: 0, phase: 0, fps: f, secs: 12, brain: moundBrain(m), won: seesChest(...m.chest) });
    out[`${m.id}.${name}@${f}`] = res.won;
    if (want === 'always' && !res.won) problems.push(`${m.id}: ${name} at ${f} fps did not dig down to the chest`);
    if (want === 'never' && res.won) problems.push(`${m.id}: ${name} at ${f} fps saw the chest`);
  }
  // the Warm-or-Cold Dig: a round per try (each try a new key), the found key opens the case
  const P = E.w.earth.patch;
  const rows = { skilled: [B.digger, skilledPick, 'always'], naive: [B.digger, randomPick, 'rarely'], pusher: [B.pusher, skilledPick, 'never'], flier: [B.flier, skilledPick, 'never'] };
  for (const [name, [body, pick, want]] of Object.entries(rows)) for (const f of fps) {
    let wins = 0, digs = [], fails = [];
    for (let i = 0; i < tries; i++) {
      let found = false, end = null;
      play(E, { body, start: [P.x0 + 4.5, P.g + 1, P.z0 + P.n + 3.5], yaw: 0, phase: 0, fps: f, secs: 60,
        brain: (E2, tr, t, st) => { if (st.round == null) { st.round = tr.earth.round = i + 3 * f; st.rng = 777 + i * 31 + f; } return patchBrain(pick)(E2, tr, t, st); },
        won: (E2, tr) => { const R = tr.earth; if (R.found) { found = true; digs.push(R.holesDug.length + 1); return true; } if (R.rumble != null) { end = R.holesDug.length; return true; } return false; } });
      if (found) wins++; else fails.push(end ?? 'time');
    }
    out[`patch.${name}@${f}`] = { wins, of: tries, digs: digs.join(' '), fails: fails.join(' ') };
    if (want === 'always' && wins < tries) problems.push(`the Warm-or-Cold Dig: ${name} at ${f} fps found the key only ${wins}/${tries}`);
    if (want === 'rarely' && wins > tries / 4) problems.push(`the Warm-or-Cold Dig: ${name} at ${f} fps found the key ${wins}/${tries}`);
    if (want === 'never' && wins) problems.push(`the Warm-or-Cold Dig: ${name} at ${f} fps found the key ${wins}/${tries}`);
  }
  return { problems, out };
}

// the boulder caves: walk at the boulder in the mouth and keep walking: a pusher pushes it in and walks in after it
const caveBrain = c => (E) => { const p = E.player, mx = c.x + 2, mz = c.z + c.d - 1; steer(p, mx, mz - 3); return { KeyW: true }; };
const inCaveRoom = c => E => { const p = E.player; return p.pos.x > c.x && p.pos.x < c.x + c.w && p.pos.z > c.z && p.pos.z < c.z + c.d - 1.2 && p.pos.y < c.g + c.h; };

// the Ball Garden: plan a way on the garden's grid (posts and balls in the way, the low wall hopped over), walk to the cell behind a
// ball and walk into it; skilled = the found solution, naive = push each ball straight toward its nearest hole
function gardenGrid(E, tr) {
  const G = E.w.earth.garden, R = tr.earth, n = G.n;
  const ball = (u, v) => R.balls.some(b => b.at[1] === G.g + 1 && b.at[0] === G.x0 + u && b.at[2] === G.z0 + v);
  const post = (u, v) => G.posts.some(([a, b]) => a === u && b === v);
  const free = (u, v) => u >= -3 && v >= -3 && u <= n + 2 && v <= n + 2 && !(u >= 0 && v >= 0 && u < n && v < n && (post(u, v) || ball(u, v)));
  return { G, R, n, ball, post, free };
}
function pathTo(grid, from, to) {
  const { free } = grid, k = (u, v) => u + ',' + v, prev = new Map([[k(...from), null]]), q = [from];
  while (q.length) {
    const [u, v] = q.shift();
    if (u === to[0] && v === to[1]) { const out = []; for (let c = [u, v]; c; c = prev.get(k(...c))) out.unshift(c); return out; }
    for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nu = u + du, nv = v + dv; if (free(nu, nv) && !prev.has(k(nu, nv))) { prev.set(k(nu, nv), [u, v]); q.push([nu, nv]); } }
  }
  return null;
}
const gardenSolution = [[0, -1, 0], [0, 0, -1], [0, 1, 0], [0, 0, 1], [1, 0, 1]]; // (ball, du, dv): the search's 5 pushes (earthworks.js GARDEN)
function naivePush(grid) { // each ball toward its nearest open hole, along the bigger gap first
  const { G, R } = grid;
  for (let i = 0; i < R.balls.length; i++) {
    const b = R.balls[i]; if (b.at[1] !== G.g + 1) continue;
    const u = b.at[0] - G.x0, v = b.at[2] - G.z0, open = R.holes.filter(h => !h.full).map(h => [h.x - G.x0, h.z - G.z0]).sort((a, c) => Math.abs(a[0] - u) + Math.abs(a[1] - v) - Math.abs(c[0] - u) - Math.abs(c[1] - v));
    if (!open.length) continue;
    const [hu, hv] = open[0], du = Math.sign(hu - u), dv = Math.sign(hv - v);
    const dirs = Math.abs(hu - u) >= Math.abs(hv - v) ? [[du, 0], [0, dv]] : [[0, dv], [du, 0]];
    for (const [a, c] of dirs) if ((a || c) && grid.free(u - a, v - c) && grid.free(u + a, v + c)) return [i, a, c];
  }
  return null;
}
export { gardenBrain as __gardenBrain, naivePush as __naive };
function gardenBrain(plan) { // plan(grid, st) -> [ball, du, dv] or null
  return (E, tr, t, st) => {
    const p = E.player, grid = gardenGrid(E, tr), { G, R } = grid;
    if (R.balls.some(b => b.from || b.roll)) return {}; // (a ball is rolling: wait)
    if (!st.push) { st.push = plan(grid, st); st.path = null; st.into = 0; if (!st.push) return {}; }
    const [i, du, dv] = st.push, b = R.balls[i], bu = b.at[0] - G.x0, bv = b.at[2] - G.z0;
    if (st.moved != null && b.at.join() !== st.moved) { st.push = null; st.moved = null; return {}; } // (it went: the next push)
    const me = [Math.floor(p.pos.x) - G.x0, Math.floor(p.pos.z) - G.z0], stand = [bu - du, bv - dv];
    const up = p.pos.y > G.g + 1.3; // (standing on a ball's edge or the wall: walk on to the floor first)
    if (me[0] !== stand[0] || me[1] !== stand[1] || Math.hypot(p.pos.x - (G.x0 + stand[0] + 0.5), p.pos.z - (G.z0 + stand[1] + 0.5)) > (up ? 0.05 : 0.25)) {
      if (st.into) { st.into = 0; }
      st.path = pathTo(grid, me, stand);
      if (!st.path) return { KeyW: true };
      const next = st.path[Math.min(1, st.path.length - 1)], tx = G.x0 + next[0] + 0.5, tz = G.z0 + next[1] + 0.5;
      steer(p, tx, tz);
      const wall = (c) => c[0] < 0 || c[1] < 0 || c[0] >= G.n || c[1] >= G.n;
      const hop = wall(next) !== wall(me) || p.hitWall || p.pos.y < G.g + 0.9;
      const d = Math.hypot(tx - p.pos.x, tz - p.pos.z);
      return { KeyW: d > (up ? 0.02 : 0.15), Space: hop && d < 1.2 && !up };
    }
    st.moved = b.at.join();
    steer(p, G.x0 + bu + 0.5, G.z0 + bv + 0.5);
    return { KeyW: true };
  };
}

export async function runPush({ fps = [60, 20], tries = 1 } = {}) {
  const E = await earthSetup(), problems = [], out = {}, B = E.B;
  const bodies = { pusher: [B.pusher, 'always'], rock: [B.rock, 'always'], digger: [B.digger, 'never'], flier: [B.flier, 'never'], climber: [B.climber, 'never'], walker: [B.walker, 'never'], swimmer: [B.swimmer, 'never'], onFoot: [null, 'never'] };
  for (const c of E.w.earth.caves) for (const [name, [body, want]] of Object.entries(bodies)) for (const f of fps) {
    const mx = c.x + 2, mz = c.z + c.d - 1;
    const res = play(E, { body, start: [mx, c.g + 1, mz + 3.5], yaw: 0, phase: 0, fps: f, secs: 10, brain: caveBrain(c), won: inCaveRoom(c) });
    out[`${c.id}.${name}@${f}`] = res.won ? res.t : false;
    if (want === 'always' && !res.won) problems.push(`${c.id}: ${name} at ${f} fps did not push its way in`);
    if (want === 'never' && res.won) problems.push(`${c.id}: ${name} at ${f} fps got in`);
  }
  const G = E.w.earth.garden;
  const solution = () => { let k = 0; return () => gardenSolution[k++] ?? null; };
  const rows = { skilled: [B.pusher, 'always', solution], naive: [B.pusher, 'never', () => naivePush], digger: [B.digger, 'never', solution], flier: [B.flier, 'never', solution], walker: [B.walker, 'never', solution] };
  for (const [name, [body, want, mk]] of Object.entries(rows)) for (const f of fps) {
    let open = false;
    const plan = mk();
    const res = play(E, { body, start: [G.x0 + 4.5, G.g + 1, G.z0 + G.n + 2.5], yaw: 0, phase: 0, fps: f, secs: 60, brain: gardenBrain(plan), won: (E2, tr) => (open = tr.earth.gardenOpen) });
    const R = E.w.trials;
    out[`garden.${name}@${f}`] = res.won ? res.t : false;
    if (want === 'always' && !res.won) problems.push(`the Ball Garden: ${name} at ${f} fps did not open the case`);
    if (want === 'never' && res.won) problems.push(`the Ball Garden: ${name} at ${f} fps opened the case`);
  }
  return { problems, out };
}

/* ---- step D's third pair: Burn (thickets, ice huts, the Windy Bramble Tunnel) and Freeze (the rapids, the Frozen Falls) ---- */
export async function fireSetup() {
  const E = await earthSetup(), F = await import('../src/fireice.js'), b = id => E.C.bodyOf(id, E.S.SPECIES[id]);
  E.F = F;
  Object.assign(E.B, { burner: E.B.walker, freezer: b('frostling'), drake: b('scalewing') }); // (Blazehound is Fire: it burns; Scalewing is Drake: it burns and flies)
  return E;
}
const pressFire = (E, tr) => { const p = E.player, hit = E.T.aimAt(E.w, p.eyePos, p.forward, 6); if (hit) tr.fireice.act(hit, p.be?.abilities ?? []); return hit; };
// walk up to a door, look at it, tap until it is gone, walk in
function doorBrain(stand, door, inside) {
  return (E, tr, t, st) => {
    const p = E.player;
    st.n = (st.n ?? 0) + 1;
    if (!st.open) {
      const k = walkTo(p, stand[0], stand[1], 0.3);
      if (k) return k;
      lookAtCell(p, door[0], door[1], door[2]); p.pitch -= 0.25; // (the door's middle)
      if (st.n % 6 === 0) pressFire(E, tr);
      if (E.w.get(...door) === 0) st.open = true;
      return {};
    }
    steer(p, inside[0], inside[1]);
    return { KeyW: Math.hypot(inside[0] - p.pos.x, inside[1] - p.pos.z) > 0.3 };
  };
}
// the tunnel: walk east to the next plug; skilled waits for the wind to blow in (away from you) with time left, naive burns at once
function tunnelBrain(skilled) {
  return (E, tr, t, st) => {
    const p = E.player, T = E.w.fireice.tunnel, R = tr.fireice;
    st.n = (st.n ?? 0) + 1;
    const next = T.plugs.find(px => E.w.get(px, T.g + 1, T.z) !== 0);
    if (next == null) { steer(p, T.x1 + 3, T.z + 0.5); return { KeyW: true }; }
    const sx = next - 1.6;
    if (p.pos.x < sx - 0.3) { steer(p, sx, T.z + 0.5); return { KeyW: true }; }
    lookAtCell(p, next, T.g + 1, T.z); p.pitch -= 0.2;
    const wind = E.F.windAt(R.windT);
    if (st.n % 6 === 0 && (!skilled || (wind.way > 0 && wind.left > E.F.WIND.burn + 0.2))) pressFire(E, tr); // (skilled: light it as the windsock swings in)
    return {};
  };
}
export async function runBurn({ fps = [60, 20], tries = 8 } = {}) {
  const E = await fireSetup(), problems = [], out = {}, B = E.B, FI = E.w.fireice;
  const bodies = { burner: [B.burner, 'always'], drake: [B.drake, 'always'], freezer: [B.freezer, 'never'], digger: [B.digger, 'never'], pusher: [B.pusher, 'never'], climber: [B.climber, 'never'], swimmer: [B.swimmer, 'never'], onFoot: [null, 'never'] };
  const doors = [
    ...FI.thickets.map(h => ({ id: h.id, start: [h.x + 2.5, h.g + 1, h.z + 9.5], stand: [h.x + 2.5, h.z + 6.6], door: [h.x + 2, h.g + 2, h.z + 4], inside: [h.x + 2.5, h.z + 2.5], won: E2 => { const q = E2.player.pos; return q.x > h.x + 1 && q.x < h.x + 4 && q.z > h.z + 1 && q.z < h.z + 3.8; } })),
    ...FI.huts.map(h => ({ id: h.id, start: [h.x + 9.5, h.g + 1, h.z + 2.5], stand: [h.x + 6.6, h.z + 2.5], door: [h.x + 4, h.g + 2, h.z + 2], inside: [h.x + 2.5, h.z + 2.5], won: E2 => { const q = E2.player.pos; return q.x > h.x + 1 && q.x < h.x + 3.8 && q.z > h.z + 1 && q.z < h.z + 4; } })),
  ];
  const standY = (x, z) => { for (let y = 40; y > 0; y--) if (E.w.isSolid(Math.floor(x), y, Math.floor(z))) return y + 1; return 11; };
  for (const d of doors) for (const [name, [body, want]] of Object.entries(bodies)) for (const f of fps) {
    const res = play(E, { body, start: [d.start[0], standY(d.start[0], d.start[2]), d.start[2]], yaw: 0, phase: 0, fps: f, secs: 12, brain: doorBrain(d.stand, d.door, d.inside), won: d.won });
    out[`${d.id}.${name}@${f}`] = res.won;
    if (want === 'always' && !res.won) problems.push(`${d.id}: ${name} at ${f} fps did not get in`);
    if (want === 'never' && res.won) problems.push(`${d.id}: ${name} at ${f} fps got in`);
  }
  const T = FI.tunnel, rows = { skilled: [B.burner, true, 'always'], naive: [B.burner, false, 'rarely'], freezer: [B.freezer, true, 'never'], climber: [B.climber, true, 'never'] };
  for (const [name, [body, skilled, want]] of Object.entries(rows)) for (const f of fps) {
    let wins = 0, times = [], whoosh = 0;
    for (let i = 0; i < tries; i++) {
      const res = play(E, { body, start: [T.x0 - 2.5, T.g + 1, T.z + 0.5], yaw: -Math.PI / 2, phase: 0, fps: f, secs: 40,
        brain: (E2, tr, t, st) => { if (st.t0 == null) { st.t0 = tr.fireice.t = i * 1.37 + f * 0.11; } return tunnelBrain(skilled)(E2, tr, t, st); },
        won: (E2, tr) => { if (tr.fireice.log.some(e => e.kind === 'whoosh')) { whoosh++; tr.fireice.log.length = 0; } return E2.player.pos.x > T.x1 + 1; } });
      if (res.won) { wins++; times.push(res.t); }
    }
    out[`tunnel.${name}@${f}`] = { wins, of: tries, times: times.join(' '), whoosh };
    if (want === 'always' && wins < tries) problems.push(`the Windy Bramble Tunnel: ${name} at ${f} fps got through only ${wins}/${tries}`);
    if (want === 'rarely' && wins > tries / 4) problems.push(`the Windy Bramble Tunnel: ${name} at ${f} fps got through ${wins}/${tries}`);
    if (want === 'never' && wins) problems.push(`the Windy Bramble Tunnel: ${name} at ${f} fps got through ${wins}/${tries}`);
  }
  return { problems, out };
}

// the rapids: a freezer looks at the water ahead, taps, walks on the ice, and so on up to the ledge; anyone else swims / flies / walks up
export { rapidsBrain as __rapidsBrain };
function rapidsBrain(r, freeze) {
  return (E, tr, t, st) => {
    const p = E.player;
    st.n = (st.n ?? 0) + 1;
    steer(p, r.x + 0.5, r.z0 + 0.5);
    if (freeze) { // freeze the water two ahead, walk only onto ice (never into the rushing water)
      const water = z => E.w.get(r.x, r.w, z) === E.B_WATER, a2 = Math.floor(p.pos.z) - 2, a1 = Math.floor(p.pos.z - 0.9);
      p.pitch = -0.3;
      if (water(a2) && st.n % 6 === 0) { lookAtCell(p, r.x, r.w, a2); pressFire(E, tr); }
      return { KeyW: !water(a1) && !water(a2) || (!water(a1) && a2 < r.z0 + 2) };
    }
    p.pitch = -0.6; // (a swimmer looking down dives)
    return { KeyW: true, ShiftLeft: true, Space: st.n % 2 === 0 };
  };
}
// the Frozen Falls: the Ice creature freezes the falls from the pool's edge; swap to a climber after `wait` s and climb
export { fallsBrain as __fallsBrain };
function fallsBrain(Fa, { wait = 0, climber, freezer, swap = true } = {}) {
  return (E, tr, t, st) => {
    const p = E.player, R = tr.fireice;
    st.n = (st.n ?? 0) + 1;
    if (!st.frozen) {
      const k = walkTo(p, Fa.fx + 0.5, Fa.z + Fa.d + 1.6, 0.3);
      if (k) return k;
      lookAtCell(p, Fa.fx, Fa.g + 2, Fa.z + Fa.d);
      if (st.n % 6 === 0) pressFire(E, tr);
      if (R.fallsT != null) { st.frozen = t; }
      return {};
    }
    if (swap && !st.swapped && t - st.frozen >= wait) { st.swapped = true; st.swap = climber; }
    steer(p, Fa.fx + 0.5, Fa.z + 0.5);
    return { KeyW: true };
  };
}
export async function runFreeze({ fps = [60, 20], tries = 4 } = {}) {
  const E = await fireSetup(), problems = [], out = {}, B = E.B, FI = E.w.fireice;
  const bodies = { freezer: [B.freezer, true, 'always'], swimmer: [B.swimmer, false, 'never'], bubble: [B.bubble, false, 'never'], flier: [B.flier, false, 'never'], burner: [B.burner, false, 'never'], climber: [B.climber, false, 'never'], onFoot: [null, false, 'never'] };
  for (const r of FI.rapids) for (const [name, [body, freeze, want]] of Object.entries(bodies)) for (const f of fps) {
    const res = play(E, { body, start: [r.x + 0.5, r.w + 1, r.z1 + 6.5], yaw: 0, phase: 0, fps: f, secs: 14, brain: rapidsBrain(r, freeze), won: E2 => E2.player.pos.z < r.z0 + 2 && E2.player.pos.y >= r.w + 0.9 && E2.player.pos.y < r.w + 2.5 }); // (inside the tunnel, on the ledge)
    out[`${r.id}.${name}@${f}`] = res.won ? res.t : false;
    if (want === 'always' && !res.won) problems.push(`${r.id}: ${name} at ${f} fps did not get up the rapids`);
    if (want === 'never' && res.won) problems.push(`${r.id}: ${name} at ${f} fps got up the rapids`);
  }
  const Fa = FI.falls, onTop = E2 => E2.player.onGround && E2.player.pos.y >= Fa.top + 0.9;
  const rows = {
    skilled: [B.freezer, { climber: B.climber }, 'always'], bug: [B.freezer, { climber: B.bug }, 'always'],
    slow: [B.freezer, { climber: B.climber, wait: 4 }, 'never'], freezerOnly: [B.freezer, { swap: false }, 'never'],
    climberOnly: [B.climber, { swap: false }, 'never'], flier: [B.flier, { swap: false }, 'never'], swimmer: [B.swimmer, { swap: false }, 'never'], bubble: [B.bubble, { swap: false }, 'never'],
  };
  for (const [name, [body, how, want]] of Object.entries(rows)) for (const f of fps) {
    let wins = 0, times = [];
    for (let i = 0; i < tries; i++) {
      const res = play(E, { body, start: [Fa.fx + 0.5, Fa.g + 1, Fa.z + Fa.d + 5.5], yaw: 0, phase: 0, fps: f, secs: 30, brain: (E2, tr, t, st) => { const k = fallsBrain(Fa, how)(E2, tr, t, st); if (name === 'flier' || name === 'bubble') k.Space = true; if (name === 'swimmer') { k.Space = st.n % 2 === 0; E2.player.pitch = 0.9; } return k; }, won: onTop });
      if (res.won) { wins++; times.push(res.t); }
    }
    out[`falls.${name}@${f}`] = { wins, of: tries, times: times.join(' ') };
    if (want === 'always' && wins < tries) problems.push(`the Frozen Falls: ${name} at ${f} fps got up only ${wins}/${tries}`);
    if (want === 'never' && wins) problems.push(`the Frozen Falls: ${name} at ${f} fps got up ${wins}/${tries}`);
  }
  return { problems, out };
}

/* ---- step D's fourth pair: Squeeze (cracked rocks, the Boulder Run) and Pass through (pencil houses, the Sliding Smudge) ---- */
export async function slipSetup() {
  const E = await fireSetup(), M = await import('../src/slipthrough.js'), b = id => E.C.bodyOf(id, E.S.SPECIES[id]);
  E.M = M;
  Object.assign(E.B, { squeezer: b('antsy'), slime: b('wobblock'), paperFly: b('origrane'), passer: b('flipsy'), ghost: b('wispurr') });
  return E;
}
// walk straight at a crack or a faded wall and on into the room behind
const intoBrain = (to) => (E) => { steer(E.player, to[0], to[1]); return { KeyW: true }; };
// the Boulder Run: wait in a crack until a boulder has rolled past and the next is far, then dash to the next crack (or the top)
export { runBrain as __runBrain };
function runBrain(skilled) {
  return (E, tr, t, st) => {
    const p = E.player, R = E.w.slip.run, z = p.pos.z, bs = E.M.bouldersAt(tr.slip.runT);
    if (!skilled) { steer(p, R.x + 0.5, R.z0 - 2); return { KeyW: true }; }
    if (tr.slip.hits !== (st.hits ?? 0)) { st.hits = tr.slip.hits; st.mode = 'wait'; } // (squished: back at the foot, wait again; step E's slower boulders can catch a dash)
    const rate = tr.slip.help.rate('run');
    if (rate !== 1 && st.mode === 'wait') { // (step E, not on Normal: the boulders run slower or faster; a person also watches the top for the next one, so look ahead over the dash)
      const next = [...R.nooks].sort((a, b) => b - a).find(n => n + 1 < z - 0.6), goal = next == null ? R.z0 - 2 : next + 1, v = p.ride?.speed ?? 4.3;
      for (let s = 0; s <= (z - goal) / v + 0.6; s += 0.05) { const me = Math.max(goal, z - v * Math.max(0, s - 0.3)); if (E.M.bouldersAt(tr.slip.runT + s * rate).some(b => Math.abs(b - me) < 1.6)) return {}; }
    }
    return runStep(p, R, bs, st);
  };
}
// one step of the skilled Boulder Run (also the spec's page-driven run): wait (at the foot or in a crack) until no boulder can meet you
// before the next crack, dash there, step into it, wait again; the last dash goes to the top
export function runStep(p, R, bs, st) {
  const z = p.pos.z, steerTo = (x, zz) => { p.yaw = Math.atan2(-(x - p.pos.x), -(zz - p.pos.z)); };
  st.mode ??= 'wait';
  if (st.mode === 'wait') {
    const next = [...R.nooks].sort((a, b) => b - a).find(n => n + 1 < z - 0.6), goal = next == null ? R.z0 - 2 : next + 1;
    const need = (z - goal) * 2 + 3; // (you and a boulder close in at twice your speed)
    if (bs.some(b => b < z + 1 && b > z - need)) return {};
    st.goal = goal; st.last = next == null; st.mode = p.pos.x < R.x + 0.1 ? 'exit' : 'out';
  }
  if (st.mode === 'exit') { if (p.pos.x < R.x + 0.45) { steerTo(R.x + 1.5, z); return { KeyW: true }; } st.mode = 'out'; }
  if (st.mode === 'out') { if (st.last || z > st.goal + 0.15) { steerTo(R.x + 0.5, st.goal - (st.last ? 0 : 0)); return { KeyW: true }; } st.mode = 'in'; }
  if (st.mode === 'in') { if (p.pos.x > R.x - 0.4) { steerTo(R.x - 1, z); return { KeyW: true }; } st.mode = 'wait'; }
  return {};
}
export async function runSqueeze({ fps = [60, 20], tries = 6 } = {}) {
  const E = await slipSetup(), problems = [], out = {}, B = E.B, S = E.w.slip;
  const bodies = { squeezer: [B.squeezer, 'always'], slime: [B.slime, 'always'], paper: [B.paperFly, 'always'], ghost: [B.ghost, 'never'], digger: [B.digger, 'never'], pusher: [B.pusher, 'never'], climber: [B.climber, 'never'], flier: [B.flier, 'never'], onFoot: [null, 'never'] };
  for (const c of S.cracked) for (const [name, [body, want]] of Object.entries(bodies)) for (const f of fps) {
    const res = play(E, { body, start: [c.x + 2.5, c.g + 1, c.z + 8.5], yaw: 0, phase: 0, fps: f, secs: 10, brain: intoBrain([c.x + 2.5, c.z + 2]), won: E2 => { const q = E2.player.pos; return q.z < c.z + 4.6 && q.z > c.z + 1 && q.x > c.x + 1 && q.x < c.x + 5 && q.y < c.g + 3; } });
    out[`${c.id}.${name}@${f}`] = res.won;
    if (want === 'always' && !res.won) problems.push(`${c.id}: ${name} at ${f} fps did not squeeze in`);
    if (want === 'never' && res.won) problems.push(`${c.id}: ${name} at ${f} fps got in`);
  }
  const R = S.run, rows = { skilled: [B.squeezer, true, 'always'], slime: [B.slime, true, 'always'], naive: [B.squeezer, false, 'never'], ghost: [B.ghost, true, 'never'], climber: [B.climber, true, 'never'], flier: [B.flier, true, 'never'] };
  for (const [name, [body, skilled, want]] of Object.entries(rows)) for (const f of fps) {
    let wins = 0, times = [], hits = 0;
    for (let i = 0; i < tries; i++) {
      const res = play(E, { body, start: [R.x + 0.5, R.g + 1, R.z1 + 2.5], yaw: 0, phase: 0, fps: f, secs: 40, brain: (E2, tr, t, st) => { if (st.t0 == null) st.t0 = tr.slip.t = i * 0.53 + f * 0.01; return runBrain(skilled)(E2, tr, t, st); }, won: (E2, tr) => { hits = Math.max(hits, tr.slip.hits); return E2.player.pos.z < R.z0 - 1; } });
      if (res.won) { wins++; times.push(res.t); }
    }
    out[`run.${name}@${f}`] = { wins, of: tries, times: times.join(' ') };
    if (want === 'always' && wins < tries) problems.push(`the Boulder Run: ${name} at ${f} fps got up only ${wins}/${tries}`);
    if (want === 'never' && wins) problems.push(`the Boulder Run: ${name} at ${f} fps got up ${wins}/${tries}`);
  }
  return { problems, out };
}
// the Sliding Smudge: skilled: in front of each wall, wait for the smudge to come by at the start of its slide, step in at it and drift
// along with it while crossing; naive: walk straight through when the smudge comes
export { smudgeBrain as __smudgeBrain };
function smudgeBrain(skilled) {
  return (E, tr, t, st) => {
    const p = E.player, M = E.w.slip.smudge, T = tr.slip.smudgeT, z = p.pos.z;
    const k = M.walls.findIndex(z0 => z < z0 + M.thick + 0.8);
    if (k < 0) { steer(p, (M.x0 + M.x1) / 2 + 0.5, M.room + 1.5); return { KeyW: true }; }
    const z0 = M.walls[k], c = E.M.smudgeAt(k, T) + M.w / 2, inWall = z > z0 - 0.35;
    if (!skilled) { steer(p, p.pos.x, z0 + M.thick + 2); return { KeyW: true }; }
    const c2 = E.M.smudgeAt(k, T + 0.15) + M.w / 2, v = (c2 - c) / 0.15;
    const sp = (p.ride?.speed ?? 4.3) * E.M.FADE.wade, track = () => { const vx = Math.max(-sp * 0.9, Math.min(sp * 0.9, v + (c - p.pos.x) * 2.5)), vz = Math.sqrt(Math.max(0.05, sp * sp - vx * vx)); steer(p, p.pos.x + vx, z + vz); };
    if (!inWall) { // wait in front of the wall near the end its patch starts its slide from, step in as its middle reaches you
      const span = M.x1 - M.x0 + 1 - M.w, edge = v > 0 ? E.M.smudgeAt(k, T) - M.x0 : M.x0 + span - E.M.smudgeAt(k, T);
      if (Math.abs(c - p.pos.x) < 0.4 && edge < 2) { track(); return { KeyW: true }; }
      const wait = v > 0 ? M.x0 + 2 : M.x1 - 1;
      if (Math.abs(p.pos.x - wait) > 0.3 || z < z0 - 1.6) { steer(p, wait, z0 - 1.2); return { KeyW: true }; }
      return {};
    }
    track(); return { KeyW: true }; // (inside: keep in the patch's middle as it slides, go on as fast as that leaves you)
  };
}
export async function runPass({ fps = [60, 20], tries = 6 } = {}) {
  const E = await slipSetup(), problems = [], out = {}, B = E.B, S = E.w.slip;
  const bodies = { passer: [B.passer, 'always'], ghost: [B.ghost, 'always'], squeezer: [B.squeezer, 'never'], digger: [B.digger, 'never'], pusher: [B.pusher, 'never'], burner: [B.burner, 'never'], climber: [B.climber, 'never'], flier: [B.flier, 'never'], onFoot: [null, 'never'] };
  for (const c of S.pencil) for (const [name, [body, want]] of Object.entries(bodies)) for (const f of fps) {
    const res = play(E, { body, start: [c.x + 7.5, c.g + 1, c.z + 2.5], yaw: Math.PI / 2, phase: 0, fps: f, secs: 10, brain: intoBrain([c.x + 1.5, c.z + 2.5]), won: E2 => { const q = E2.player.pos; return q.x > c.x + 1 && q.x < c.x + 3.6 && q.z > c.z + 1 && q.z < c.z + 4 && q.y < c.g + 2.5; } }); // (inside, not on its roof)
    out[`${c.id}.${name}@${f}`] = res.won;
    if (want === 'always' && !res.won) problems.push(`${c.id}: ${name} at ${f} fps did not pass through`);
    if (want === 'never' && res.won) problems.push(`${c.id}: ${name} at ${f} fps got in`);
  }
  const M = S.smudge, rows = { skilled: [B.passer, true, 'always'], ghost: [B.ghost, true, 'always'], naive: [B.passer, false, 'never'], squeezer: [B.squeezer, true, 'never'], flier: [B.flier, true, 'never'] };
  for (const [name, [body, skilled, want]] of Object.entries(rows)) for (const f of fps) {
    let wins = 0, times = [];
    for (let i = 0; i < tries; i++) {
      const res = play(E, { body, start: [(M.x0 + M.x1) / 2 + 0.5, M.g + 1, M.z0 - 1.5], yaw: 0, phase: 0, fps: f, secs: 60, brain: (E2, tr, t, st) => { if (st.t0 == null) st.t0 = tr.slip.t = i * 1.71 + f * 0.01; return smudgeBrain(skilled)(E2, tr, t, st); }, won: E2 => E2.player.pos.z > M.room + 0.5 });
      if (res.won) { wins++; times.push(res.t); }
    }
    out[`smudge.${name}@${f}`] = { wins, of: tries, times: times.join(' ') };
    if (want === 'always' && wins < tries) problems.push(`the Sliding Smudge: ${name} at ${f} fps got through only ${wins}/${tries}`);
    if (want === 'never' && wins) problems.push(`the Sliding Smudge: ${name} at ${f} fps got through ${wins}/${tries}`);
  }
  return { problems, out };
}

/* ---- step D, night 2026-11-29/30, pair 1: Zap (the shed, the fan, the sky bridge, the Spark Gate) and Sprint (the tumble bridges, the
   slam huts, the Tumble Run) ---- */
export async function zapSetup() {
  const E = await slipSetup(), Z = await import('../src/zapsprint.js'), b = id => E.C.bodyOf(id, E.S.SPECIES[id]);
  E.Z = Z;
  Object.assign(E.B, { zapper: b('ampup'), metal: b('clanklet'), cyber: b('pixbit'), sprinter: b('vroomlet'), parkour: b('tightropa') }); // (Ampup: Electric; Clanklet: Metal; Pixbit: Cyber; Vroomlet: Racer; Tightropa: Parkour, it also climbs)
  return E;
}
const pressZap = (E, tr) => { const p = E.player, hit = E.T.aimAt(E.w, p.eyePos, p.forward, 6); if (hit) tr.zapsprint.zap(hit, p.be?.abilities ?? []); return hit; };
const runOn = (E, tr, id) => (tr.zapsprint.machine(id)?.c ?? 0) > 0;
const standY = (E, x, z) => { for (let y = 40; y > 0; y--) if (E.w.isSolid(Math.floor(x), y, Math.floor(z))) return y + 1; return 11; };
// a machine place: walk to `stand`, look at the coil, tap until it runs (anyone else gives up after 2 s), then `go` (keys) until won;
// `swap`: a body to swap to as soon as it runs; `fly`: hold Jump all the way (a flier)
function machineBrain({ id, stand, coil, go, swap, fly = false, wait = 0 }) {
  return (E, tr, t, st) => {
    const p = E.player;
    st.n = (st.n ?? 0) + 1;
    if (!st.going) {
      const k = walkTo(p, stand[0], stand[1], 0.3);
      if (k) return { ...k, Space: k.Space || fly };
      p.lookAt({ x: coil[0] + 0.5, y: coil[1] + 0.5, z: coil[2] + 0.5 }); // (the coil's middle)
      if (st.n % 6 === 0 && st.on == null) pressZap(E, tr); // (once it runs, no more presses)
      if (runOn(E, tr, id)) st.on = st.on ?? t;
      if ((st.on != null && t - st.on >= wait) || t > 2.5) st.going = t;
      return { Space: fly };
    }
    if (swap && !st.swapped) { st.swapped = true; st.swap = swap; }
    const k = go(E, tr, t, st) || {};
    return { ...k, Space: k.Space || fly };
  };
}
const goTo = (pts, extra = {}) => (E, tr, t, st) => { // walk through the points in turn (jumping when something is in the way)
  const p = E.player; st.i ??= 0;
  while (st.i < pts.length - 1 && Math.hypot(pts[st.i][0] - p.pos.x, pts[st.i][1] - p.pos.z) < 0.35) st.i++;
  const k = walkTo(p, pts[st.i][0], pts[st.i][1], 0.2);
  return k ? { ...k, ...extra } : {};
};
export async function runZap({ fps = [60, 20], tries = 6 } = {}) {
  const E = await zapSetup(), problems = [], out = {}, B = E.B, Z = E.Z, ZS = E.w.zapsprint;
  const without = { sprinter: B.sprinter, parkour: B.parkour, flier: B.flier, climber: B.climber, digger: B.digger, pusher: B.pusher, burner: B.burner, freezer: B.freezer, squeezer: B.squeezer, passer: B.passer, onFoot: null };
  const zappers = { zapper: B.zapper, metal: B.metal, cyber: B.cyber };
  const check = (key, won, want, what) => { out[key] = won; if (want === 'always' && !won) problems.push(`${key}: did not ${what}`); if (want === 'never' && won) problems.push(`${key}: ${what}`); };
  // (overnight 2026-12-05: the stone shed and the fan's ice cliff were natural spots left out of the Practice Book: zapsprint.js SHED / FAN null)
  // the sky bridge (from the Cloud Stairs' top): zap the coil, walk across to the islet; a sprinter's long jump, a flier, a climber never
  { const M = ZS.machines.find(m => m.id === 'skybridge'), S = Z.SKY_BRIDGE, P = Z.SKY.plat, T = Z.TOP;
    const onIslet = E2 => { const q = E2.player.pos; return E2.player.onGround && q.y >= T + 0.9 && q.z >= S.islet.z0 && q.z < S.islet.z1 + 1; };
    const go = goTo([[177.5 + SK[0], 36 + SK[1]], [177.5 + SK[0], S.islet.z0 + 2.5]], { ShiftLeft: true });
    const jumper = (E2, tr, t, st) => { const p = E2.player; steer(p, 177.5 + SK[0], 60 + SK[1]); return { KeyW: true, ShiftLeft: true, Space: p.pos.z > P.z1 + 0.55 }; }; // (a run-up across the top, a jump at its edge)
    for (const [name, body] of Object.entries({ ...zappers, ...without })) for (const f of fps) {
      const res = play(E, { body, start: [177.5 + SK[0], T + 1, P.z0 + 0.5], yaw: Math.PI, phase: 0, fps: f, secs: 10, brain: zappers[name] ? machineBrain({ id: 'skybridge', stand: [176.5 + SK[0], P.z1 - 1.2], coil: M.coils[0], go }) : (name === 'flier' ? (E2) => { steer(E2.player, 177.5 + SK[0], 60 + SK[1]); return { KeyW: true, Space: true }; } : jumper), won: onIslet });
      check(`skybridge.${name}@${f}`, res.won, zappers[name] ? 'always' : 'never', 'got onto the islet');
    }
  }
  // the Spark Gate: zap the coil at the mouth, swap to a sprinter at once, sprint down the lane before the dark reaches the gate
  { const M = ZS.machines.find(m => m.id === 'sparkgate'), G = Z.GATE, room = M.room;
    const inRoom = E2 => { const q = E2.player.pos; return q.x < G.x0 - 1 && q.x > room.x0 && q.y < M.g + 2; };
    const lane = (shift) => (E2) => { const p = E2.player; steer(p, G.room, G.z + 0.5); return { KeyW: true, ShiftLeft: shift }; };
    const rows = {
      skilled: [B.zapper, { swap: B.sprinter }, 'always'], parkour: [B.metal, { swap: B.parkour }, 'always'], cyber: [B.cyber, { swap: B.sprinter }, 'always'],
      late: [B.zapper, { swap: B.sprinter, wait: 0.4 }, 'any'], slow: [B.zapper, { swap: B.sprinter, wait: 1.0 }, 'never'], walk: [B.zapper, { swap: B.sprinter, shift: false }, 'never'],
      zapperOnly: [B.zapper, {}, 'never'], sprinterOnly: [B.sprinter, {}, 'never'], zapFlier: [B.zapper, { swap: B.flier }, 'never'], zapClimber: [B.zapper, { swap: B.climber }, 'never'],
    };
    for (const [name, [body, how, want]] of Object.entries(rows)) for (const f of fps) {
      let wins = 0, times = [];
      for (let i = 0; i < tries; i++) {
        const res = play(E, { body, start: [G.x1 + 1.6 + (i % 3) * 0.2, M.g + 1, G.z + 0.5 + ((i % 2) - 0.5) * 0.4], yaw: Math.PI / 2, phase: 0, fps: f, secs: 9,
          brain: machineBrain({ id: 'sparkgate', stand: [G.x1 + 1.7, G.z + 0.6], coil: M.coils[0], swap: how.swap, wait: how.wait ?? 0, go: lane(how.shift ?? true) }), won: inRoom });
        if (res.won) { wins++; times.push(res.t); }
      }
      out[`gate.${name}@${f}`] = { wins, of: tries, times: times.join(' ') };
      if (want === 'always' && wins < tries) problems.push(`the Spark Gate: ${name} at ${f} fps got through only ${wins}/${tries}`);
      if (want === 'never' && wins) problems.push(`the Spark Gate: ${name} at ${f} fps got through ${wins}/${tries}`);
    }
  }
  return { problems, out };
}

// the Tumble Run's hurdles: a skilled runner plans its jumps: the jump's arc (up at RIDE.land.jump, gravity 28) is over a hurdle's top
// between HOP.t1 and HOP.t2 and lands at HOP.t; it keeps running while it can still get through from one step further, else jumps now
const HOP = { t1: 0.0996, t2: 0.717, t: 0.834, m: 0.15 }; // (the arc starts half a 60 fps gravity step over the jump speed: player.js)
export function hurdlePlan(hurdles, v, hw) {
  const air = v * HOP.t, a1 = v * HOP.t1, a2 = v * HOP.t2, zones = hurdles.map(h => [h - hw - HOP.m, h + 1 + hw + HOP.m]), end = Math.max(...hurdles) + 2, memo = new Map();
  const clear = x => zones.every(([a, b]) => b <= x || a >= x + air + 0.3 || (x + a1 <= a && x + a2 >= b)); // a jump from x clears what it meets
  const groundOk = (x, y) => zones.every(([a, b]) => b <= x || a >= y); // running from x to y meets nothing
  const can = x => { // standing at x: a way on to the end exists
    if (x >= end) return true;
    const k = Math.round(x * 20);
    if (memo.has(k)) return memo.get(k);
    let ok = false;
    for (let y = x; !ok && y < end; y += 0.05) { if (!groundOk(x, y + 0.001)) break; if (clear(y) && can(y + air)) ok = true; }
    if (!ok && groundOk(x, end)) ok = true;
    memo.set(k, ok); return ok;
  };
  return { air, clear, groundOk, can, decide: (x, step) => !(groundOk(x, x + step) && can(x + step)) && clear(x) };
}
const KID_JUMP = { late: 1.2, early: 11, kid: 4.5 }; // (jump when the next hurdle is this close)
function tumbleBrain(kind) {
  return (E, tr, t, st) => {
    const p = E.player, T = E.w.zapsprint.tumbles.find(d => d.id === 'tumblerun'), hs = T.hurdles.map(i => T.from[0] + i);
    steer(p, 200, T.from[1] + 0.5);
    if (p.pos.x > T.islet.x0 + 2) return {}; // (across: stop on the islet)
    if (kind === 'noJump') return { KeyW: true, ShiftLeft: true };
    if (kind === 'hop') return { KeyW: true, ShiftLeft: true, Space: true };
    if (kind === 'flier') return { KeyW: true, ShiftLeft: true, Space: true };
    if (kind in KID_JUMP) { const d = hs.map(h => h - p.halfW - p.pos.x).filter(d => d > 0).sort((a, b) => a - b)[0]; return { KeyW: true, ShiftLeft: true, Space: p.onGround && d != null && d < KID_JUMP[kind] }; } // (a kid who jumps right at each fence, far too soon, or a few blocks before it)
    const v = (p.ride?.sprint ?? 6.2) * (p.be?.sprint ? E.Z.SPRINT.k : 1), dt = st.dt ?? 1 / 60, plan = st.plan ??= hurdlePlan(hs, v, p.halfW); // (its top speed: it runs the bridge at full speed)
    return { KeyW: true, ShiftLeft: true, Space: p.onGround && p.pos.x > T.from[0] - 1 && plan.decide(p.pos.x, v * dt * 1.02) };
  };
}
export async function runSprint({ fps = [60, 20], tries = 6 } = {}) {
  const E = await zapSetup(), problems = [], out = {}, B = E.B, Z = E.Z, ZS = E.w.zapsprint, TOP = Z.TOP;
  const sprinters = { sprinter: B.sprinter, parkour: B.parkour };
  const without = { runner: B.walker, zapper: B.zapper, flier: B.flier, climber: B.climber, swimmer: B.swimmer, squeezer: B.squeezer, onFoot: null };
  const puffed = (id) => (E2, tr) => tr.zapsprint.log.some(e => e.kind === 'puffed' && e.id === id);
  // the natural tumble bridge from the Cloud Stairs' top: run north across it to the islet (a runner jumps at the very end too)
  { const T = ZS.tumbles.find(d => d.id === 'tumble1'), I = T.islet;
    const onIslet = E2 => { const q = E2.player.pos; return E2.player.onGround && q.y >= TOP + 0.9 && q.z < I.z1 + 1 && q.z >= I.z0; };
    const rows = { ...sprinters, standing: B.sprinter, ...without, runnerHop: B.walker };
    for (const [name, body] of Object.entries(rows)) for (const f of fps) {
      const res = play(E, { body, start: [177.5 + SK[0], TOP + 1, name === 'standing' ? T.from[1] + 1.4 : 34.5 + SK[1]], yaw: 0, phase: 0, fps: f, secs: 8,
        brain: (E2) => { const p = E2.player; steer(p, 177.5 + SK[0], SK[1]); return { KeyW: true, ShiftLeft: true, Space: name === 'flier' || (name === 'runnerHop' && p.onGround && p.pos.z < 22 + SK[1]) }; }, won: onIslet, lost: puffed('tumble1') });
      out[`tumble1.${name}@${f}`] = res.won ? res.t : false;
      if (sprinters[name] || name === 'standing' ? !res.won : res.won) problems.push(`tumble1: ${name} at ${f} fps ${res.won ? 'got across' : 'did not get across'}`);
    }
  }
  // the slam huts: run over the plate and on to the door before it slides shut (a sprinter standing on the plate first makes it too)
  for (const h of ZS.slams) {
    const dir = h.side === 's' ? [0, -1] : [-1, 0], [px, pz] = h.plate, yaw = h.side === 's' ? 0 : Math.PI / 2;
    const inside = E2 => { const q = E2.player.pos; return q.x > h.room.x0 && q.x < h.room.x1 + 1 && q.z > h.room.z0 && q.z < h.room.z1 + 1 && q.y < h.g + 2; };
    const rows = { ...sprinters, standing: B.sprinter, ...without, runnerJump: B.walker };
    for (const [name, body] of Object.entries(rows)) for (const f of fps) {
      const back = name === 'standing' ? 0 : 4, sx = px + 0.5 - dir[0] * back, sz = pz + 0.5 - dir[1] * back;
      const res = play(E, { body, start: [sx, standY(E, sx, sz), sz], yaw, phase: 0, fps: f, secs: 6,
        brain: (E2) => { const p = E2.player; steer(p, h.room.x0 + 1.5, h.room.z0 + 1.5); return { KeyW: true, ShiftLeft: true, Space: name === 'flier' || name === 'runnerJump' }; }, won: inside });
      out[`${h.id}.${name}@${f}`] = res.won ? res.t : false;
      if (sprinters[name] || name === 'standing' ? !res.won : res.won) problems.push(`${h.id}: ${name} at ${f} fps ${res.won ? 'got in' : 'did not get in'}`);
    }
  }
  // the Tumble Run: jump each hurdle at the right moment (skilled); never jumping, bunny-hopping all the way, a runner, a flier: never
  { const T = ZS.tumbles.find(d => d.id === 'tumblerun'), I = T.islet;
    const onIslet = E2 => { const q = E2.player.pos; return E2.player.onGround && q.y >= TOP + 0.9 && q.x >= I.x0; };
    const rows = { skilled: [B.sprinter, 'skilled', 'always'], parkour: [B.parkour, 'skilled', 'always'], noJump: [B.sprinter, 'noJump', 'never'], hop: [B.sprinter, 'hop', 'never'], parkourHop: [B.parkour, 'hop', 'never'], late: [B.sprinter, 'late', 'never'], early: [B.sprinter, 'early', 'never'], kid: [B.sprinter, 'kid', 'any'],
      runner: [B.walker, 'skilled', 'never'], zapper: [B.zapper, 'skilled', 'never'], climber: [B.climber, 'skilled', 'never'], flier: [B.flier, 'flier', 'never'], onFoot: [null, 'skilled', 'never'] };
    for (const [name, [body, kind, want]] of Object.entries(rows)) for (const f of fps) {
      let wins = 0, times = [];
      for (let i = 0; i < tries; i++) {
        const start = [T.back[0] + (kind === 'hop' ? i * 1.1 : i * 0.13), TOP + 1, T.back[1] + ((i % 3) - 1) * 0.35]; // (a bunny-hopper starts at different places: every phase of its hops)
        const res = play(E, { body, start, yaw: T.back[2], phase: 0, fps: f, secs: 12, brain: (E2, tr, t, st) => { st.dt = 1 / f; return tumbleBrain(kind)(E2, tr, t, st); }, won: onIslet, lost: puffed('tumblerun') });
        if (res.won) { wins++; times.push(res.t); }
      }
      out[`tumblerun.${name}@${f}`] = { wins, of: tries, times: times.join(' ') };
      if (want === 'always' && wins < tries) problems.push(`the Tumble Run: ${name} at ${f} fps got across only ${wins}/${tries}`);
      if (want === 'never' && wins) problems.push(`the Tumble Run: ${name} at ${f} fps got across ${wins}/${tries}`);
    }
  }
  return { problems, out };
}

/* ---- Heal (step D, night 2026-11-29/30, src/growheal.js; Grow was taken out, owner 2026-12-05) ---- */
export async function growSetup() {
  const E = await zapSetup(), GH = await import('../src/growheal.js'), b = id => E.C.bodyOf(id, E.S.SPECIES[id]);
  E.GH = GH;
  Object.assign(E.B, { grower: b('sproutle'), grower2: b('bloomora'), healer: b('snugbun'), food: b('bitesize'), pixie: b('twinklet') }); // (Grass: Climb + Heal since owner 2026-12-05; Cozy / Food: Heal; Pixie: Fly + Heal)
  return E;
}
const pressGH = (E, tr) => tr.growheal.use(E.player, E.player.be?.abilities ?? []);
// a wilted door (a bud hut, the hollow tree): walk up, look at it, tap for 4 s, walk in to the chest (it was the seams' brain too: Grow's 'split')
function seamBrain(stand, look, inside) {
  return (E, tr, t, st) => {
    const p = E.player;
    st.n = (st.n ?? 0) + 1;
    if (!st.split) {
      const k = walkTo(p, stand[0], stand[1], 0.25);
      if (k) return k;
      p.lookAt({ x: look[0], y: look[1], z: look[2] });
      if (st.n % 6 === 0) pressGH(E, tr);
      if (tr.growheal.log.some(e => e.kind === 'split')) st.split = true;
      if (t > 4 && !st.split) { st.split = true; st.gaveUp = true; } // (anyone else: then just walk at it)
      return {};
    }
    return walkTo(p, inside[0], inside[1], 0.2) ?? {};
  };
}
// the bud huts and the hollow tree: walk up, look at the wilted door, tap, walk in
export async function runHeal({ fps = [60, 20], tries = 6 } = {}) {
  const E = await growSetup(), problems = [], out = {}, B = E.B, GH = E.GH, G = E.w.growheal;
  const healers = { healer: B.healer, food: B.food, pixie: B.pixie, grass: B.grower }; // (Sproutle: Grass heals since owner 2026-12-05)
  const without = { climber: B.parkour, zapper: B.zapper, sprinter: B.sprinter, flier: B.flier, digger: B.digger, pusher: B.pusher, burner: B.burner, freezer: B.freezer, squeezer: B.squeezer, passer: B.passer, onFoot: null };
  for (const d of G.doors) {
    const [fx, fz] = d.face, cx = d.cells[0][0], cz = d.cells[0][2], r = d.room;
    const stand = [cx + 0.5 + fx * 2.2, cz + 0.5 + fz * 2.2], look = [cx + 0.5 + fx * 0.48, d.g + 1.6, cz + 0.5 + fz * 0.48], inside = [(r.x0 + r.x1 + 1) / 2, (r.z0 + r.z1 + 1) / 2];
    const won = E2 => { const P = E2.player.pos; return P.x > r.x0 && P.x < r.x1 + 1 && P.z > r.z0 && P.z < r.z1 + 1 && P.y < d.g + 2.5; };
    for (const [name, body] of Object.entries({ ...healers, ...without })) for (const f of fps) {
      const res = play(E, { body, start: [cx + 0.5 + fx * 5, d.g + 1, cz + 0.5 + fz * 5], yaw: Math.atan2(fx, fz), phase: 0, fps: f, secs: 12, brain: seamBrain(stand, look, inside), won });
      out[`${d.id}.${name}@${f}`] = res.won;
      if (healers[name] ? !res.won : res.won) problems.push(`${d.id}: ${name} at ${f} fps ${res.won ? 'got in' : 'did not get in'}`);
    }
  }
  // the Sunflower Steps: heal the first and ride it; heal the next on the way (skilled: when you are about level with its wilted head),
  // hop across, and on to the pillar with the chest
  const S = G.steps, P = S.pillar, cz = S.z + 0.5, fl = S.flowers;
  const glowAt = []; // (each bot's first heal of each next flower: was its head glowing? the skilled ones yes, the naive ones no)
  const onPillar = E2 => { const q = E2.player.pos; return E2.player.onGround && !E2.player.carry && q.y >= P.top + 0.9 && q.x >= P.x0 && q.x < P.x1 + 1; };
  const stepsBrain = (kind, i) => (E2, tr, t, st) => {
    const p = E2.player, R = tr.growheal, me = R.seat?.f.k ?? null;
    if (me == null) {
      if (st.hop != null && t - st.hop < 0.9) { steer(p, st.to[0], st.to[1]); const fl2 = st.toK != null && R.flowers[st.toK]; return { KeyW: true, Space: !!(p.ride?.kind === 'sky' && fl2 && p.pos.y < R.headOf(fl2) + 0.25) }; } // (in the air: on across; a flier flies up to it)
      if (st.rode) return {}; // (fell: this try is over)
      const f0 = R.flowers[0];
      if (R.flowerState(f0) === 'wilted') { // on the first flower's wilted head, look down at it, heal it
        const k = walkTo(p, fl[0].x + 0.5 + (i % 3 - 1) * 0.3, cz, 0.25);
        if (k) return k;
        p.lookAt({ x: fl[0].x + 0.5, y: fl[0].low - 0.4, z: cz + 0.6 }); pressGH(E2, tr);
      }
      if (kind === 'nonHealer') { steer(p, P.x0 + 1, cz); return { KeyW: true, Space: p.hitWall || !!p.ride?.kind?.startsWith?.('sky') }; }
      return {};
    }
    st.rode = true;
    const mine = R.flowers[me], next = R.flowers[me + 1], h = R.headOf(mine);
    if (!next && kind.startsWith('bud') && !R.bloomed) return budBrain(kind, i)(E2, tr, t, st); // (B4: Budling's ending)
    if (!next) { st.to = [P.x0 + 1.5, cz]; steer(p, ...st.to); const go = R.flowerState(mine) === 'top' && R.seat.off[0] > 0.9; if (go) { st.hop = t; st.toK = null; } return { KeyW: go || R.seat.off[0] < 0.9, Space: go }; } // the last: to its edge, hop onto the pillar
    const nst = R.flowerState(next);
    if (nst === 'wilted') {
      const lvl = h - next.low; // (your feet against its drooping head)
      const fly = !!p.ride && p.ride.kind === 'sky'; // (a flier over the cloud layer sinks when it lets go: it lets the next one come up under it)
      const ready = kind === 'glow' ? R.healGlow(next) : kind === 'glowLast' ? R.healGlow(next) && lvl > GH.GLOW.hi - 0.12 : kind === 'eager' ? true : kind === 'top' ? R.flowerState(mine) === 'top' : kind === 'late' ? lvl > 1.5 : fly ? lvl > 1.6 + (i % 3) * 0.2 : lvl > -0.9 + (i % 3) * 0.3; // (skilled: when you are level with it; glow: when its head glows)
      if (ready) { if (!st.said?.has(next.k)) { (st.said ??= new Set()).add(next.k); glowAt.push([kind, R.healGlow(next)]); } p.lookAt({ x: next.x + 0.5, y: next.low - 0.4, z: cz }); pressGH(E2, tr); }
      steer(p, next.x + 0.5, cz); return {};
    }
    const dh = R.headOf(next) - h, fly = !!p.ride && p.ride.kind === 'sky', edge = R.seat.off[0] > 0.9;
    steer(p, next.x + 0.5, cz);
    if (fly && h + p.eye >= 26 ? !edge || dh > -1.9 || dh < -4.1 : false) return { KeyW: !edge }; // (a flier over the clouds: to the edge, and off when the next one is a bit below)
    if (fly && h + p.eye >= 26 ? true : dh < 0.8 && dh > -2.5) { st.hop = t; st.to = [next.x + 0.5, cz]; st.toK = next.k; return { KeyW: true, Space: true }; } // hop across
    return {};
  };
  // B4: Budling's ending, riding the last head. Every kind but budMiddle / budMash / budEager first walks to Budling's side of the head
  // (off z 0.95). kinds: budGlow (keeps still, Heal! when the ball glows), budMiddle (stays where it landed, as budGlow),
  // budKid (0.35 s after the glow starts), budMash (presses every
  // frame on the last head), budEager (presses as soon as it is offered), budTop (presses as the head reaches its top), budFidget (presses
  // at the glow but keeps walking toward Budling), budPillar (hops to the pillar and mashes from there), budLate (0.7 s after the glow)
  const budBrain = (kind, i) => (E2, tr, t, st) => {
    const p = E2.player, R = tr.growheal, L = R.last, ball = GH.budBall(L, S.z), S2 = R.seat;
    const press = () => { p.lookAt(ball); return pressGH(E2, tr); };
    st.bud ??= { t0: t };
    const b = st.bud;
    if (kind === 'budPillar') { st.to = [P.x0 + 1.5, cz]; steer(p, ...st.to); const go = R.flowerState(L) === 'top' && S2.off[0] > 0.9; if (go) { st.hop = t; st.toK = null; } return { KeyW: go || S2.off[0] < 0.9, Space: go }; }
    if (!['budMiddle', 'budMash', 'budEager'].includes(kind) && !b.edge) { const w = S2.where(); if (Math.hypot(S2.off[0], S2.off[1] - 1.0) > 0.15) { steer(p, w.x - S2.off[0], w.z - S2.off[1] + 1.0); return { KeyW: true }; } b.edge = true; } // (to Budling's side of the head)
    p.lookAt(ball);
    if (kind === 'budMash') { press(); return {}; }
    if (kind === 'budEager') { if (!b.did) b.did = press(); return {}; }
    if (kind === 'budTop') { if (!b.did && R.flowerState(L) === 'top') b.did = press(); return {}; }
    const g = R.budGlow();
    if (g && b.g0 == null) b.g0 = t;
    if (!g && !R.cast) b.g0 = null;
    const lag = kind === 'budKid' ? 0.35 : kind === 'budLate' ? 0.7 : 0;
    if (!R.cast && b.g0 != null && t - b.g0 >= lag - 1e-9) press();
    if (kind === 'budFidget' && R.cast) { steer(p, L.x + 0.5, cz + 5); return { KeyW: true }; }
    return {};
  };
  // B4: the bloomed field: anyone rides up (walks onto the first head at the bottom, hops onto the next as it comes up level, onto the pillar)
  const bloomBrain = () => (E2, tr, t, st) => {
    const p = E2.player, R = tr.growheal;
    if (!st.bl) { st.bl = true; R.setBloomed(true); }
    const me = R.seat?.f.k ?? null;
    if (me == null) {
      if (st.hop != null && t - st.hop < 0.9) { steer(p, st.to[0], st.to[1]); const n2 = st.toK != null && R.flowers[st.toK]; return { KeyW: true, Space: !!(p.ride?.kind === 'sky' && n2 && p.pos.y < R.headOf(n2) + 0.25) }; } // (a flier flies up to it)
      if (st.rodeB) return {};
      return walkTo(p, fl[0].x + 0.5, cz, 0.25) ?? {};
    }
    st.rodeB = true;
    const mine = R.flowers[me], next = R.flowers[me + 1], h = R.headOf(mine);
    if (!next) { st.to = [P.x0 + 1.5, cz]; steer(p, ...st.to); const go = R.flowerState(mine) === 'top' && R.seat.off[0] > 0.9; if (go) st.hop = t; return { KeyW: go || R.seat.off[0] < 0.9, Space: go }; }
    const dh = R.headOf(next) - h, sky = p.ride?.kind === 'sky' && h + p.eye >= 26; steer(p, next.x + 0.5, cz);
    if (R.seat.off[0] < 0.9) return { KeyW: true }; // (to the edge first)
    if (R.flowerState(mine) === 'top' && (sky ? dh < -1.9 && dh > -4.1 : dh < 0.5 && dh > -0.6)) { st.hop = t; st.to = [next.x + 0.5, cz]; st.toK = next.k; return { KeyW: true, Space: true }; } // (a flier over the clouds sinks: it goes while the next is a bit below)
    return {};
  };
  const rows = {
    skilled: [B.healer, 'skilled', 'always'], food: [B.food, 'skilled', 'always'], pixie: [B.pixie, 'skilled', 'always'], late: [B.healer, 'late', 'any'],
    eager: [B.healer, 'eager', 'never'], top: [B.healer, 'top', 'never'], pixieEager: [B.pixie, 'eager', 'never'],
    glow: [B.healer, 'glow', 'always'], glowLast: [B.healer, 'glowLast', 'always'], glowFood: [B.food, 'glow', 'always'], glowPixie: [B.pixie, 'glow', 'always'], glowPixieLast: [B.pixie, 'glowLast', 'always'],
    grass: [B.grower, 'skilled', 'always'], climber: [B.parkour, 'nonHealer', 'never'],
    // B4: Budling (won = freed)
    budGlow: [B.healer, 'budGlow', 'always', 'bud'], budGlowFood: [B.food, 'budGlow', 'always', 'bud'], budGlowPixie: [B.pixie, 'budGlow', 'always', 'bud'], budGlowGrass: [B.grower, 'budGlow', 'always', 'bud'],
    budMiddle: [B.healer, 'budMiddle', 'never', 'bud'], budKid: [B.healer, 'budKid', 'mostly', 'bud'], budLate: [B.healer, 'budLate', 'any', 'bud'],
    budMash: [B.healer, 'budMash', 'never', 'bud'], budEager: [B.healer, 'budEager', 'never', 'bud'], budTop: [B.healer, 'budTop', 'never', 'bud'],
    budFidget: [B.healer, 'budFidget', 'never', 'bud'], budPillar: [B.healer, 'budPillar', 'never', 'bud'],
    // B4: the bloomed field: anyone rides up to the pillar
    bloomOnFoot: [null, 'bloom', 'always'], bloomFlier: [B.flier, 'bloom', 'always'], bloomClimber: [B.parkour, 'bloom', 'always'], bloomHealer: [B.healer, 'bloom', 'always'], flier: [B.flier, 'nonHealer', 'never'], sprinter: [B.sprinter, 'nonHealer', 'never'], onFoot: [null, 'nonHealer', 'never'],
  };
  const only = process.env.HEAL_ROWS?.split(',');
  for (const [name, [body, kind, want, goal]] of Object.entries(rows)) for (const f of fps) {
    if (only && !only.includes(name)) continue;
    let wins = 0, times = [], far = 0;
    for (let i = 0; i < tries; i++) {
      const brain = kind === 'bloom' ? bloomBrain() : stepsBrain(kind, i);
      const res = play(E, { body, start: [fl[0].x + 0.5 - 3, S.g + 1, cz], yaw: -Math.PI / 2, phase: kind === 'bloom' ? i * 2.3 : 0, fps: f, secs: kind === 'bloom' ? 45 : goal ? 30 : 25, brain, won: (E2, tr) => { far = Math.max(far, tr.growheal.seat?.f.k ?? 0); return goal ? tr.growheal.bloomed : onPillar(E2); } });
      if (res.won) { wins++; times.push(res.t); }
    }
    out[`steps.${name}@${f}`] = { wins, of: tries, times: times.join(' '), far };
    if (want === 'always' && wins < tries) problems.push(`the Sunflower Steps: ${name} at ${f} fps ${goal ? 'freed Budling' : 'got up'} only ${wins}/${tries}`);
    if (want === 'mostly' && wins * 2 < tries) problems.push(`the Sunflower Steps: ${name} at ${f} fps ${goal ? 'freed Budling' : 'got up'} only ${wins}/${tries}`);
    if (want === 'never' && wins) problems.push(`the Sunflower Steps: ${name} at ${f} fps ${goal ? 'freed Budling' : 'got up'} ${wins}/${tries}`);
  }
  { // B4: a reload (the key kept: setBloomed(true)) and "Start this world over" (setBloomed(false)); a flick off is a miss (wayshelp.js)
    const tr = new E.W.Trials(E.w), R = tr.growheal, P2 = E.w.needPlaces, p = E.player;
    const had = P2.includes(G.place); R.setBloomed(true);
    p.carry = null; p.be = { ...B.healer }; p.pos.set(fl[1].x + 0.5, S.g + 1, cz + 3); p.lookAt({ x: fl[1].x + 0.5, y: fl[1].low, z: cz });
    let wilts = 0; for (let t = 0; t < 30; t += 1 / 60) for (const e of tr.step(p, 1 / 60)) if (e.kind === 'wilted' || e.kind === 'droop') wilts++;
    const bloomOk = had && !P2.includes(G.place) && !wilts && R.flowers.every(f => R.flowerState(f) !== 'wilted') && !R.aimed(p, ['heal']);
    R.setBloomed(false);
    const backOk = P2.includes(G.place) && R.flowers.every(f => R.flowerState(f) === 'wilted') && R.last.swaying;
    out['steps.bloomReload'] = bloomOk; out['steps.startOver'] = backOk;
    if (!bloomOk) problems.push(`the Sunflower Steps: bloomed for good went wrong (place ${had}/${P2.includes(G.place)}, ${wilts} wilts)`);
    if (!backOk) problems.push('the Sunflower Steps: "Start this world over" did not put the wilted flowers and the need place back');
    const { WAYS_HELP } = await import('../src/wayshelp.js'), was = WAYS_HELP.misses; WAYS_HELP.misses = true;
    let misses = null;
    play(E, { body: B.healer, start: [fl[0].x + 0.5 - 3, S.g + 1, cz], yaw: -Math.PI / 2, phase: 0, fps: 60, secs: 30, brain: stepsBrain('budMash', 0), won: (E2, tr2) => { misses = tr2.growheal.help.misses('sunsteps') - WAYS_HELP.start; return misses > 0 && E2.player.onGround; } });
    WAYS_HELP.misses = was;
    out['steps.flickMiss'] = misses;
    if (misses !== 1) problems.push(`the Sunflower Steps: a flick off and the fall should be one miss (${misses})`);
  }
  { // the glow agrees with "a heal now gets you across": every winning heal glowed, every naive one did not
    const bad = glowAt.filter(([k, g]) => (['skilled', 'late', 'glow', 'glowLast'].includes(k) ? !g : ['eager', 'top'].includes(k) ? g : false));
    out['steps.glowAgrees'] = `${glowAt.length - bad.length}/${glowAt.length}`;
    if (bad.length) problems.push(`the Sunflower Steps: the glow disagreed with the heal ${bad.length} times (${bad.slice(0, 4).map(b => b.join(':')).join(', ')})`);
  }
  return { problems, out };
}

/* ---- the Burrow Run (Dig, owner 2026-12-05, src/burrowrun.js, in Root Run's place) ---- */
// kinds: skilled (reads the worms: digs the way on at once), kid (0.35 s late at every dig, a bit off), once (digs the entrance and walks
// on), mash (looks the way it walks and presses all the time: straight on at a fork), toward (at a fork the face that points most at the
// chest), random (a random face at each fork), spin (turns round and round at a fork pressing all the time), slow (waits 2 s at a fork, then the worm), stand (digs the entrance and stays outside),
// waitN (the fork window, measured); anyone without Dig tries the same as skilled (the presses do nothing)
export function burrowBrain(kind, i = 0) {
  return (E, tr, t, st) => {
    const p = E.player, BR = tr.burrow, R = E.w.burrow, cells = R.cells, M = E.BU;
    st.route ??= M.burrowRoute(cells); st.i ??= 0; st.n = (st.n ?? 0) + 1;
    const press = () => BR.use(p, p.be?.abilities ?? []);
    const ctr = k => [cells[k].x + 0.5, cells[k].z + 0.5];
    const lag = kind === 'kid' ? 0.35 : 0, off = kind === 'kid' ? 0.15 : 0;
    const dig = k => { // look at cell k's face (the kid a bit off) and press (the kid `lag` s after it could)
      const f = M.faceOf(cells, R.f, k);
      p.lookAt({ x: f.x + (f.dx ? 0 : Math.sin(t * 9) * off), y: f.y + Math.cos(t * 7) * off, z: f.z + (f.dz ? 0 : Math.sin(t * 9) * off) });
      st.lookT ??= tr.t;
      if (tr.t - st.lookT >= lag) press();
    };
    if (BR.reached && BR.inRoom(p.pos)) return {};
    // outside: walk up to the entrance, look at its earth, dig it (once)
    if (!st.planted) {
      const k = walkTo(p, R.start[0], R.z1 + 1.4, 0.25);
      if (k) return k;
      if (kind === 'mash') { p.lookAt(M.faceOf(cells, R.f, 0)); press(); } else dig(0);
      if (BR.cells[0].open != null) { st.planted = tr.t; st.lookT = null; }
      return {};
    }
    if (kind === 'stand') return {};
    const route = st.route, here = route[st.i];
    if (BR.cells[here].open == null) return {}; // (still crumbling: wait)
    const [cx, cz] = ctr(here), d = Math.hypot(p.pos.x - cx, p.pos.z - cz), nxt = route[st.i + 1];
    if (nxt == null && cells[here].leaf === 'room') { steer(p, R.chest[0] + 0.5, R.chest[1] + 1.5); return { KeyW: true }; } // (the last block is open: into the chest room)
    if (nxt != null && BR.cells[nxt].open != null) { if (d < 0.35) { st.i++; st.lookT = null; return {}; } steer(p, cx, cz); return { KeyW: true }; }
    if (d >= 0.25) { steer(p, cx, cz); return { KeyW: true }; }
    if (kind === 'once' || BR.digging) return {};
    const kids = cells[here].kids;
    let pick = nxt;
    if (kids.length > 1) { // a fork: which face?
      st.forkT ??= tr.t;
      const wait = kind === 'slow' ? 2.0 : kind.startsWith('wait') ? +kind.slice(4) : 0;
      if (tr.t - st.forkT < wait) return {};
      const dir = cells[here].parent != null ? [cells[here].x - cells[cells[here].parent].x, cells[here].z - cells[cells[here].parent].z] : [0, -1];
      if (kind === 'mash') pick = kids.find(q => cells[q].x - cells[here].x === dir[0] && cells[q].z - cells[here].z === dir[1]) ?? null;
      if (kind === 'toward') pick = kids.slice().sort((a, b) => { const s = q => ((cells[q].x - cells[here].x) * (R.chest[0] - cells[here].x) + (cells[q].z - cells[here].z) * (R.chest[1] - cells[here].z)) / Math.hypot(R.chest[0] - cells[here].x, R.chest[1] - cells[here].z); return s(b) - s(a); })[0];
      if (kind === 'random') { const h = (Math.imul(here + 31 * i + 7, 2654435761) >>> 0) ^ (i * 40503); pick = kids[(h >>> 7) % kids.length]; }
      if (kind === 'spin') { // turning round and round, pressing all the time: whatever face it meets first
        const a = tr.t * 5 + i * 1.3; p.lookAt({ x: cx - Math.sin(a) * 0.6, y: R.f + 0.9, z: cz - Math.cos(a) * 0.6 }); press();
        pick = BR.digging?.k ?? null; if (pick == null) return {};
      }
      if (pick == null) { p.lookAt({ x: cells[here].x + 0.5 + dir[0] * 0.6, y: R.f + 0.9, z: cells[here].z + 0.5 + dir[1] * 0.6 }); press(); return {}; } // (pressing at the plain stone ahead)
    }
    if (pick == null) return {}; // (a dead end it dug: the scribble caves it in)
    dig(pick);
    if (BR.digging?.k === pick) { // its own pick: from now on it follows that way
      st.forkT = null;
      if (pick !== nxt) { const path = [pick]; for (let c = cells[pick]; c.kids.length === 1; c = cells[c.kids[0]]) path.push(c.kids[0]); st.route = route.slice(0, st.i + 1).concat(path); }
    }
    return {};
  };
}
export async function runBurrow({ fps = [60, 20], tries = 8 } = {}) {
  const E = await growSetup(), problems = [], out = {}, B = E.B, R = E.w.burrow;
  E.BU = await import('../src/burrowrun.js');
  const shape = E.BU.checkBurrow(); if (shape.length) problems.push(...shape.map(s => 'the Burrow Run: ' + s));
  out['burrowrun.forks'] = E.BU.forksOf().join(' x ');
  const b = id => E.C.bodyOf(id, E.S.SPECIES[id]);
  Object.assign(B, { dig2: b('pebblor'), pirate: b(E.S.SPECIES.lookapus ? 'lookapus' : 'parroteer') });
  B.wingDig = { ...B.flier, abilities: ['fly', 'dig'] }; // (a guardian with wings that chose Dig on the drawing board)
  const rows = {
    skilled: [B.digger, 'skilled', 'always'], pebblor: [B.dig2, 'skilled', 'always'], pirate: [B.pirate, 'skilled', 'always'], wingDig: [B.wingDig, 'skilled', 'always'], kid: [B.digger, 'kid', 'always'],
    once: [B.digger, 'once', 'never'], mash: [B.digger, 'mash', 'never'], toward: [B.digger, 'toward', 'never'], random: [B.digger, 'random', 'never'], spin: [B.digger, 'spin', 'never'], slow: [B.digger, 'slow', 'never'], stand: [B.digger, 'stand', 'never'],
    healer: [B.healer, 'skilled', 'never'], climber: [B.climber, 'skilled', 'never'], flier: [B.flier, 'skilled', 'never'], pusher: [B.pusher, 'skilled', 'never'], zapper: [B.zapper, 'skilled', 'never'], onFoot: [null, 'skilled', 'never'],
  };
  for (const w of (process.env.BURROW_WAITS || '').split(',').filter(Boolean)) rows['wait' + w] = [B.digger, 'wait' + w, 'any'];
  // B1: a slow child (2 s at every fork) may get in on Easy / with the most kind help: that is what the slower falling earth is for
  const { DIFFICULTY } = await import('../src/difficulty.js');
  if (DIFFICULTY.current?.id === 'easy' || process.env.WAYS_KIND === 'max') rows.slow[2] = 'any';
  const unfree = () => { R.freed = false; const P = E.w.needPlaces; if (P && R.need && !P.includes(R.need)) P.push(R.need); }; // (B1: each try on the hill as built)
  const inRoom = (E2, tr) => tr.burrow.inRoom(E2.player.pos);
  for (const [name, [body, kind, want]] of Object.entries(rows)) for (const f of fps) {
    let wins = 0, freed = 0; const times = [], why = {};
    for (let i = 0; i < tries; i++) {
      let caught = null; unfree();
      const res = play(E, { body, start: [R.start[0] + ((i % 3) - 1) * 0.6, R.g + 1, R.start[1] + 0.8], yaw: 0, phase: 0, fps: f, secs: 45, brain: burrowBrain(kind, i), won: inRoom,
        lost: (E2, tr) => { const L = tr.burrow.log, c = L.find(e => e.kind === 'caught'); L.length = 0; if (c) caught = c.why; return !!c; } });
      if (res.won) { wins++; times.push(res.t); if (R.freed) freed++; } else { const k = caught ?? 'out'; why[k] = (why[k] ?? 0) + 1; }
    }
    out[`burrowrun.${name}@${f}`] = { wins, of: tries, times: times.join(' '), why, ...(wins ? { freed } : {}) };
    if (want === 'always' && wins < tries) problems.push(`the Burrow Run: ${name} at ${f} fps got in only ${wins}/${tries}`);
    if (want === 'never' && wins) problems.push(`the Burrow Run: ${name} at ${f} fps got in ${wins}/${tries}`);
    if (freed !== wins) problems.push(`the Burrow Run: ${name} at ${f} fps: ${wins} in, but the moles freed only ${freed} times`);
  }
  // B1, the ending: freed once, then the way through the hill stays open (a reload = a new run on the freed world)
  for (const f of fps) {
    unfree();
    const won = play(E, { body: B.digger, start: [R.start[0], R.g + 1, R.start[1] + 0.8], yaw: 0, phase: 0, fps: f, secs: 45, brain: burrowBrain('skilled'), won: inRoom });
    const need = (E.w.needPlaces || []).some(q => q.id === R.id), wasFreed = R.freed;
    const pts = R.cells.length ? E.BU.burrowRoute(R.cells).map(k => [R.cells[k].x + 0.5, R.cells[k].z + 0.5]) : [];
    const roomIn = [R.chest[0] + 1.5, R.chest[1] + 0.5], outDoor = [R.door[0] + 0.5, R.door[1] - 2.5], outFront = [R.start[0], R.start[1] + 1];
    const walkPts = (list, wait = null) => (E2, tr, t, st) => { // (walk point to point; `wait`: stand still this long at that point)
      st.i ??= 0; const q = list[st.i];
      if (!q) return {};
      if (wait && st.i === wait[0] && (st.w ??= t) + wait[1] > t && Math.hypot(q[0] - E2.player.pos.x, q[1] - E2.player.pos.z) < 0.35) return {};
      const k = walkTo(E2.player, q[0], q[1], 0.3); if (!k) { st.i++; return {}; } return k;
    };
    const caughtLog = (E2, tr) => tr.burrow.log.some(e => e.kind === 'caught');
    const through = (body, list, won, wait) => play(E, { body, start: [R.start[0], R.g + 1, R.start[1]], yaw: 0, phase: 0, fps: f, secs: 60, brain: walkPts(list, wait), won, lost: caughtLog });
    const fwd = [outFront, ...pts, roomIn, [R.door[0] + 0.5, R.door[1] + 1.4], [R.door[0] + 0.5, R.door[1] + 0.5], outDoor];
    const north = (E2) => E2.player.pos.z < R.door[1] - 1.5;
    const a = R.freed ? through(null, fwd, north) : { won: false };
    const b = R.freed ? through(B.healer, fwd, north, [8, 12]) : { won: false };
    // and back: from beyond the back door, through the room and down the tunnel, out of the entrance
    const back = R.freed ? play(E, { body: null, start: [outDoor[0], R.g + 1, outDoor[1]], yaw: Math.PI, phase: 0, fps: f, secs: 60, brain: walkPts(fwd.slice().reverse()), won: E2 => E2.player.pos.z > R.z1 + 1.2, lost: caughtLog }) : { won: false };
    const T2 = new E.W.Trials(E.w).burrow; // (a reload: the run built again on the freed world)
    const openNow = T2.info().open.length, faces = T2.faces().length;
    T2.setFreed(false); // ("Start this world over")
    const shut = T2.info().open.length === 0 && T2.faces().length === 1 && (E.w.needPlaces || []).some(q => q.id === R.id);
    out[`burrowrun.ending@${f}`] = { won: won.won, t: won.t, freed: wasFreed, needGone: !need, onFoot: a.won && a.t, healer12s: b.won && b.t, back: back.won && back.t, reloadOpen: openNow, faces, startOver: shut };
    if (!won.won || !wasFreed || need || !a.won || !b.won || !back.won || openNow !== pts.length || faces || !shut) problems.push(`the Burrow Run's ending at ${f} fps: ${JSON.stringify(out[`burrowrun.ending@${f}`])}`);
  }
  unfree();
  return { problems, out };
}

/* ---- Heal's two places (owner 2026-12-05): the Hurt Giant (src/hurtgiant.js) and the Ink Marsh (src/inkmarsh.js) ---- */
export async function healSetup() {
  const E = await growSetup(), b = id => E.C.bodyOf(id, E.S.SPECIES[id]);
  E.HG = await import('../src/hurtgiant.js'); E.IM = await import('../src/inkmarsh.js'); E.B_PROP = (await import('../src/blocks.js')).B.HOUSE_PROP;
  Object.assign(E.B, { flyBug: E.B.bug });
  return E;
}
const ab = E => E.player.be?.abilities ?? [];
// the Hurt Giant. kind: 'skilled' (goes to where the next thorn glows, stands still while the ring follows it, steps straight out of the
// ring once it stops, heals the glowing thorn; `late` s to see the ring stop), 'stand' (stands by the tail, mashing Heal at the giant),
// 'noDodge' (goes to each glowing thorn and heals it, never minds the ring), 'circle' (walks round it sideways looking at it, mashing),
// 'cross' (anyone: straight for the Ice Fort's gate over the lake: walking, swimming, flying up its wall, freezing the water ahead, jumping)
export function giantBrain(kind, { late = 0, off = 0 } = {}) {
  return (E, tr, t, st) => {
    const p = E.player, R = tr.giant, G = E.HG.GIANT, pos = p.pos;
    if (kind === 'cross') { // over the lake to the fort's gate, then up its wall / into the gate, pressing at it
      const gx = G.gate.x - 0.4, gz = G.z, d = Math.hypot(gx - pos.x, gz - pos.z);
      if (ab(E).includes('freeze') && pos.x > G.lake.x0 - 4 && (st.n = (st.n ?? 0) + 1) % 6 === 0) { // (freeze the water ahead)
        const ax = Math.floor(pos.x + 2), az = Math.floor(pos.z); if (E.w.get(ax, 20, az) === E.B_WATER) { p.lookAt({ x: ax + 0.5, y: 20.9, z: az + 0.5 }); const h = E.T.aimAt(E.w, p.eyePos, p.forward, 6); if (h) tr.fireice?.act(h, ab(E)); }
      }
      steer(p, gx + 2, gz + Math.sin(t * 0.7) * 2.5); // (into the gate, sliding along the wall)
      if (d < 2.5 && (st.m = (st.m ?? 0) + 1) % 5 === 0) R.use(p, ab(E));
      return { KeyW: true, Space: d < 3 || pos.y > 21.2 || (t % 1.2) < 0.2, ShiftLeft: true };
    }
    if (R.state === 'well' || R.state === 'docked') { // all five healed: onto the pad, then (docked) to the chest
      if (R.state === 'docked') { steer(p, G.chest[0] + 0.5, G.chest[1] + 1.5); return { KeyW: !R.inFort(pos) || pos.x < G.chest[0] - 0.5 }; }
      steer(p, R.gx + G.pad, G.z); return { KeyW: true };
    }
    if (R.state !== 'hurt') return {};
    const ring = R.ring(), cur = R.cur;
    const k = cur >= 0 ? cur : E.HG.nextSore(R.healed, R.last);
    const press = () => { if ((st.m = (st.m ?? 0) + 1) % 2 === 0) R.use(p, ab(E)); };
    if (kind === 'stand') { const s = E.HG.healSpot(0, 2.4); if (Math.hypot(s.x - pos.x, s.z - pos.z) > 0.4) { steer(p, s.x, s.z); return { KeyW: true }; } p.lookAt({ x: R.gx, y: G.y + 1, z: G.z }); press(); return {}; }
    if (kind === 'circle') { p.lookAt({ x: R.gx, y: G.y + 1, z: G.z }); press(); const d = Math.hypot(pos.x - R.gx, pos.z - G.z); return { KeyD: true, KeyW: d > 6.5, KeyS: d < 4.2 }; }
    const goal = E.HG.healSpot(k, 2.6 + off), c = E.HG.soreAt(k, R.gx);
    if (kind === 'skilled' && ring) {
      if (ring.phase === 'lock') { st.lockAt ??= t; } else st.lockAt = null;
      const dr = Math.hypot(pos.x - ring.x, pos.z - ring.z);
      if (ring.phase === 'track') { if (cur >= 0) { p.lookAt(c); press(); } return {}; } // (stand still: it locks where you are)
      if (t - st.lockAt >= late && dr < ring.r + 0.9 && !(R.casting && R.casting.at < R.t + (R.atk.slamAt - R.clockT) / R.help.rate('giant') - 0.35)) { // step straight out (round the giant, toward the next thorn when it is right on you)
        let ex = pos.x - ring.x, ez = pos.z - ring.z;
        if (Math.hypot(ex, ez) < 0.3) { const gx = pos.x - R.gx, gz = pos.z - G.z, L = Math.hypot(gx, gz) || 1; ex = -gz / L; ez = gx / L; const nx = goal.x - pos.x, nz = goal.z - pos.z; if (ex * nx + ez * nz < 0) { ex = -ex; ez = -ez; } }
        steer(p, pos.x + ex, pos.z + ez); return { KeyW: true };
      }
      if (t - st.lockAt < late) return {};
      if (cur >= 0) { p.lookAt(c); press(); } return {}; // (out of it: wait for the slam)
    } else st.lockAt = null;
    if (Math.hypot(goal.x - pos.x, goal.z - pos.z) > 0.5) { steer(p, goal.x, goal.z); if (kind === 'noDodge' && cur >= 0) { /* (keeps walking) */ } return { KeyW: true }; }
    if (cur >= 0) { p.lookAt(c); press(); }
    return {};
  };
}
export async function runGiant({ fps = [60, 20], tries = 6 } = {}) {
  const E = await healSetup(), problems = [], out = {}, B = E.B, G = E.HG.GIANT;
  const rows = {
    skilled: [B.healer, 'skilled', {}, 'always'], food: [B.food, 'skilled', {}, 'always'], pixie: [B.pixie, 'skilled', {}, 'always'], grass: [B.climber, 'skilled', {}, 'always'], kid: [B.healer, 'skilled', { late: 0.3 }, 'always'],
    stand: [B.healer, 'stand', {}, 'never'], noDodge: [B.healer, 'noDodge', {}, 'never'], circle: [B.healer, 'circle', {}, 'never'], slow: [B.healer, 'skilled', { late: 0.7 }, 'never'],
    walker: [B.walker, 'cross', {}, 'never'], flier: [B.flier, 'cross', {}, 'never'], swimmer: [B.swimmer, 'cross', {}, 'never'], climber: [B.flyBug, 'cross', {}, 'never'], freezer: [B.freezer, 'cross', {}, 'never'], parkour: [B.parkour, 'cross', {}, 'never'], onFoot: [null, 'cross', {}, 'never'],
    walkerHeals: [B.walker, 'skilled', {}, 'never'],
  };
  const want = process.env.GIANT_ROWS?.split(',');
  for (const [name, [body, kind, o, wantIs]] of Object.entries(rows)) for (const f of fps) {
    if (want && !want.includes(name)) continue;
    let wins = 0; const times = [], why = {};
    for (let i = 0; i < tries; i++) {
      let thumps = 0;
      const start = kind === 'cross' ? [G.lake.x0 - 2.5, G.y, G.z + ((i % 3) - 1) * 2] : [G.start[0], G.y, G.start[1] + ((i % 3) - 1) * 0.7];
      const res = play(E, { body, start, yaw: -Math.PI / 2, phase: 0, fps: f, secs: kind === 'cross' ? 40 : 90, brain: giantBrain(kind, { ...o, off: (i % 2) * 0.3 }), won: (E2, tr) => tr.giant.inFort(E2.player.pos),
        lost: (E2, tr) => { const L = tr.giant.log, n = L.filter(e => e.kind === 'thumped').length; L.length = 0; thumps += n; return false; } });
      if (res.won) { wins++; times.push(res.t); } else why[`thumped${Math.min(thumps, 9)}`] = (why[`thumped${Math.min(thumps, 9)}`] ?? 0) + 1;
    }
    out[`giant.${name}@${f}`] = { wins, of: tries, times: times.join(' '), why };
    if (wantIs === 'always' && wins < tries) problems.push(`the Hurt Giant: ${name} at ${f} fps got there only ${wins}/${tries}`);
    if (wantIs === 'never' && wins) problems.push(`the Hurt Giant: ${name} at ${f} fps got there ${wins}/${tries}`);
  }
  return { problems, out };
}
// the ending (overnight 2026-12-05, task A3): the little one frozen in the Ice Fort (hurtgiant.js THAW). Mossback waits docked; the bot
// starts inside the fort. kind: 'skilled' (stands on one side, presses Burn! `late` s after a gap's leading edge reaches its side: a child
// who sees the gap come), 'middle' (presses once a gap is right in front of it: "now I see it"), 'mash' (presses whenever it can),
// 'random' (presses at random moments, 0.5-3 s apart), 'wait' (presses once, then waits), 'walker' (presses at good moments but keeps
// walking round), 'order' (a burner pressing only once each gap has nearly passed: the wrong moment)
export function thawBrain(kind, { late = 0.1, side = -Math.PI / 2, seed = 1, jitter = 0 } = {}) {
  return (E, tr, t, st) => {
    const p = E.player, R = tr.giant, T = E.HG.THAW, pos = p.pos;
    if (!st.init) { st.init = true; st.rng = seed * 7919 % 2147483647 || 1; st.next = 0; }
    const rnd = () => (st.rng = st.rng * 48271 % 2147483647) / 2147483647;
    const spot = { x: T.x + Math.cos(side) * 2.1, z: T.z + Math.sin(side) * 2.1 };
    if (kind === 'walker') { // back and forth along the fort's north side, pressing whenever a gap is on its side (never keeps still)
      if (!st.leg) st.leg = 1;
      const tx = st.leg > 0 ? 220.3 : 216.6; if (Math.abs(tx - pos.x) < 0.3) st.leg = -st.leg;
      p.lookAt({ x: T.x, y: T.y, z: T.z });
      if (R.shells < T.shells.length && E.HG.clearFor(R.shells, E.HG.angleAt(pos), R.thawT) > 0.3) R.use(p, ab(E));
      steer(p, tx, 98.6); return { KeyW: true };
    }
    if (Math.hypot(spot.x - pos.x, spot.z - pos.z) > 0.3) { steer(p, spot.x, spot.z); return { KeyW: true }; }
    p.lookAt({ x: T.x, y: T.y, z: T.z });
    if (R.reunited || R.shells >= T.shells.length) return {};
    const k = R.shells, ang = E.HG.angleAt(pos), c = R.thawT, open = E.HG.clearFor(k, ang, c) > 0;
    const press = () => R.use(p, ab(E));
    if (kind === 'mash') { press(); return {}; }
    if (kind === 'wait') { if (!st.once) st.once = press(); return {}; }
    if (kind === 'random') { if (t >= st.next) { press(); st.next = t + 0.5 + rnd() * 2.5; } return {}; }
    if (kind === 'middle') { const S = T.shells[k]; if (open && E.HG.clearFor(k, ang, c) * S.speed < S.w / 2) press(); return {}; }
    if (kind === 'order') { if (open && E.HG.clearFor(k, ang, c) / R.help.rate('thaw') < 0.5) press(); return {}; }
    // skilled: the moment the gap's edge arrives, then `late` s to react
    if (open && !st.wasOpen) st.edge = t + rnd() * jitter; // (a child: 0.2-0.5 s late, a different moment each time)
    st.wasOpen = open;
    if (open && st.edge != null && t >= st.edge + late) { press(); st.edge = null; }
    return {};
  };
}
export async function runThaw({ fps = [60, 20], tries = +(process.env.THAW_TRIES || 6) } = {}) {
  const E = await healSetup(), problems = [], out = {}, B = E.B, G = E.HG.GIANT;
  const easiest = process.env.WAYS_KIND === 'max'; // (the most kind help from the first try: a slow child may get it, that is what it is for)
  const toxic = E.C.bodyOf(Object.keys(E.S.SPECIES).find(k => E.S.SPECIES[k].type === 'toxic' && !E.S.SPECIES[k].legendary), E.S.SPECIES[Object.keys(E.S.SPECIES).find(k => E.S.SPECIES[k].type === 'toxic' && !E.S.SPECIES[k].legendary)]);
  const rows = {
    skilled: [B.burner, 'skilled', {}, 'always'], drake: [B.drake, 'skilled', {}, 'always'], toxic: [toxic, 'skilled', {}, 'always'], south: [B.burner, 'skilled', { side: Math.PI / 2 }, 'always'],
    kid: [B.burner, 'skilled', { late: 0.35 }, 'mostly'], kidJitter: [B.burner, 'skilled', { late: 0.2, jitter: 0.3 }, 'mostly'], slow: [B.burner, 'skilled', { late: 0.7 }, easiest ? 'any' : 'never'],
    middle: [B.burner, 'middle', {}, 'never'], mash: [B.burner, 'mash', {}, 'never'], random: [B.burner, 'random', {}, 'rarely'], wait: [B.burner, 'wait', {}, 'never'], walker: [B.burner, 'walker', {}, 'never'], order: [B.burner, 'order', {}, 'never'],
    healer: [B.healer, 'mash', {}, 'never'], freezer: [B.freezer, 'mash', {}, 'never'], onFoot: [null, 'mash', {}, 'never'],
  };
  const want = process.env.THAW_ROWS?.split(',');
  for (const [name, [body, kind, o, wantIs]] of Object.entries(rows)) for (const f of fps) {
    if (want && !want.includes(name)) continue;
    let wins = 0; const times = [], why = {};
    for (let i = 0; i < tries; i++) {
      E.w.giant.reunited = false;
      let frost = 0;
      const res = play(E, { body, start: [G.fort.x0 + 1.7, G.y, G.z + ((i % 3) - 1) * 0.5], yaw: -Math.PI / 2, phase: 0, fps: f, secs: 90,
        brain: (E2, tr, t, st) => { if (!st.docked) { st.docked = true; const R = tr.giant; R.state = 'docked'; R.gx = G.dock; R.at = 'dock'; R.t = i * 1.37; } return thawBrain(kind, { ...o, seed: i + 1 })(E2, tr, t, st); },
        won: (E2, tr) => tr.giant.reunited,
        lost: (E2, tr) => { const L = tr.giant.log; frost += L.filter(e => e.kind === 'frosted').length; L.length = 0; return false; } });
      if (res.won) { wins++; times.push(res.t); } else { const k = `frosted${Math.min(frost, 20)}`; why[k] = (why[k] ?? 0) + 1; }
    }
    E.w.giant.reunited = false;
    out[`thaw.${name}@${f}`] = { wins, of: tries, times: times.join(' '), why };
    if (wantIs === 'always' && wins < tries) problems.push(`the little one: ${name} at ${f} fps melted it only ${wins}/${tries}`);
    if (wantIs === 'mostly' && wins * 2 <= tries) problems.push(`the little one: ${name} at ${f} fps melted it only ${wins}/${tries}`);
    if (wantIs === 'rarely' && wins > Math.ceil(tries / 6)) problems.push(`the little one: ${name} at ${f} fps melted it ${wins}/${tries} (at most 1 in 6)`);
    if (wantIs === 'never' && wins) problems.push(`the little one: ${name} at ${f} fps melted it ${wins}/${tries}`);
  }
  return { problems, out };
}
// the whole ending in one go with the real Player (Snugbun heals, Blazehound burns; Swap = F), then the ferry, a reload and going far away
export function endingBrain(E, { late = 0.1 } = {}) {
  const heal = giantBrain('skilled'), melt = thawBrain('skilled', { late });
  return (E2, tr, t, st) => {
    const p = E2.player, R = tr.giant, G = E2.HG.GIANT, S = E2.HG.STOPS, pos = p.pos;
    st.log ??= [];
    const say = w => { if (st.log[st.log.length - 1] !== w) st.log.push(w); };
    if (R.state === 'hurt' || (R.state === 'well' && !R.reunited)) { say('heal'); return heal(E2, tr, t, st.h ??= {}); }
    if (R.state === 'docked' && !R.reunited) { // in the fort: Swap to the burner, melt the shells
      if (!st.swapped) { st.swapped = true; st.swap = E2.B.burner; say('swap'); }
      say('melt'); return melt(E2, tr, t, st.m ??= {});
    }
    if (!R.reunited) return {};
    // well for good: out of the gate (Mossback ferries you to the Marsh Landing), then onto the pad there (home)
    if (R.state === 'docked') { say('out'); steer(p, G.gate.x - 1, G.z); return { KeyW: true }; }
    if (R.state === 'well' && R.at === 'land') { say('landed'); const pad = R.pad(); steer(p, pad.x, pad.z); return { KeyW: true }; }
    if (R.state === 'well' && R.at === 'home') { say('home'); return {}; }
    return {};
  };
}
export async function runEnding({ fps = [60, 20] } = {}) {
  const E = await healSetup(), problems = [], out = {}, B = E.B, G = E.HG.GIANT, S = E.HG.STOPS;
  const fail = (k, m) => { problems.push(`the ending ${k}: ${m}`); };
  for (const f of fps) {
    E.w.giant.reunited = false;
    const nPlaces = E.w.needPlaces.length;
    let st0;
    const res = play(E, { body: B.healer, start: [G.start[0], G.y, G.start[1]], yaw: -Math.PI / 2, phase: 0, fps: f, secs: 160, brain: (E2, tr, t, st) => { st0 = st; return endingBrain(E2)(E2, tr, t, st); },
      won: (E2, tr) => tr.giant.reunited && tr.giant.state === 'well' && tr.giant.at === 'home' && !E2.player.carry });
    const steps = st0.log.join(' > '), placesGone = E.w.needPlaces.length === nPlaces - 2, props = E.HG.THAW.cells.every(([x, y, z]) => E.w.get(x, y, z) === 0);
    out[`ending@${f}`] = { won: res.won, t: res.t, steps, placesGone, props };
    if (!res.won || steps !== 'heal > swap > melt > out > landed') fail(`at ${f} fps`, `${res.won ? '' : 'not '}home again after ${res.t} s: ${steps}`);
    if (!placesGone || !props) fail(`at ${f} fps`, `need places ${E.w.needPlaces.length} (was ${nPlaces}), ice cells ${props ? 'gone' : 'still there'}`);
    // a reload (a new run on the same world, the key kept): well at home, nothing glows, it never hurts again however far you go
    const tr = new E.W.Trials(E.w), p = E.player; p.carry = null; p.be = { ...B.walker }; p.pos.set(G.x - 40, G.y, G.z); p.vel.set(0, 0, 0);
    let bad = 0; for (let t = 0; t < 8; t += 1 / f) for (const e of tr.step(p, 1 / f)) if (['glow', 'hurtagain', 'windup'].includes(e.kind)) bad++;
    p.pos.set(S.home.set[0], G.y, S.home.set[1]); // (beside its pad, as close as a child stands)
    for (let t = 0; t < 4; t += 1 / f) for (const e of tr.step(p, 1 / f)) if (['glow', 'hurtagain', 'windup'].includes(e.kind)) bad++;
    const R = tr.giant, ok = R.state === 'well' && R.nHealed === 5 && R.reunited && !bad;
    out[`ending.reload@${f}`] = ok;
    if (!ok) fail(`reload at ${f} fps`, `state ${R.state}, healed ${R.nHealed}, ${bad} hurting events`);
    // "Start this world over": the key gone -> hurt again, the ice and its need places back
    R.setReunited(false);
    const back = R.state === 'hurt' && E.HG.THAW.cells.every(([x, y, z]) => E.w.get(x, y, z) === E.B_PROP) && E.w.needPlaces.length === nPlaces;
    out[`ending.startover@${f}`] = back;
    if (!back) fail(`start over at ${f} fps`, `state ${R.state}, places ${E.w.needPlaces.length}`);
  }
  // leaving the fort half melted: the cold comes back (every shell frozen again)
  {
    E.w.giant.reunited = false;
    let shellsOut = null, refroze = 0;
    play(E, { body: B.burner, start: [G.fort.x0 + 1.7, G.y, G.z], yaw: -Math.PI / 2, phase: 0, fps: 60, secs: 40,
      brain: (E2, tr, t, st) => { const R = tr.giant; if (!st.d) { st.d = true; R.state = 'docked'; R.gx = G.dock; R.at = 'dock'; } if (R.shells < 2 && !st.leave) return thawBrain('skilled')(E2, tr, t, st.m ??= {}); st.leave = true; steer(E2.player, G.gate.x - 1, G.z); return { KeyW: true }; },
      won: (E2, tr) => { refroze += tr.giant.log.filter(e => e.kind === 'refroze').length; tr.giant.log.length = 0; shellsOut = tr.giant.shells; return tr.giant.state === 'well' && tr.giant.at === 'home'; } });
    out['ending.leave'] = { shells: shellsOut, refroze };
    if (shellsOut !== 0 || !refroze) fail('leaving half melted', `${shellsOut} shells still melted`);
  }
  E.w.giant.reunited = false;
  return { problems, out };
}
// Owner 2026-12-07 (the square page, plans/chapter3-main.md section 8): the ink rapids, the Ink Marsh's only door. From the lake in front of
// its tunnel, a walker, a flier (flying up to the cloud ceiling), a swimmer (on top and diving), a climber hugging the tunnel's wall and a
// creature that flies and swims never get up into the marsh (each is swept back and told why); out of the marsh anyone slides down into the
// lake; Mossback, well for good, ferries you home -> the Ice Fort -> up the rapids onto the Marsh Landing, and comes up to fetch you home.
export async function runRapids({ fps = [60, 20] } = {}) {
  const E = await healSetup(), problems = [], out = {}, B = E.B, G = E.HG.GIANT, S = E.HG.STOPS, R = E.IM.RAPIDS, mid = (R.x0 + R.x1 + 1) / 2;
  const inside = p => E.IM.inWalls(p.pos) && p.pos.y >= R.w + 0.5;
  const reset = well => { E.w.giant.reunited = well; }; // (each try builds new Trials: Mossback as the world says)
  for (const f of fps) {
    reset(false);
    const tries = { walker: [B.walker, 0, 0, 0], flier: [B.flier, 0, 22.5, 0], flierLow: [B.flier, 0, 21.4, 1.5], swimmer: [B.swimmer, 0, 0, 0], diver: [B.swimmer, -0.7, 0, 0], climber: [B.climber, 0, 0, -2.6], bubble: [B.bubble, 0, 22.5, 0] }; // (fly: the height a flier keeps, under the tunnel's roof)
    for (const [name, [body, pitch, fly, side]] of Object.entries(tries)) {
      let swept = 0, got = false;
      play(E, { body, start: [mid, R.w + 1, R.z0 - 5.5], yaw: Math.PI, phase: 0, fps: f, secs: 16,
        brain: (E2, tr) => { swept += tr.marsh.log.filter(e => e.kind === 'rapids').length; tr.marsh.log.length = 0; const p = E2.player; steer(p, mid + side, R.z1 + 6); p.pitch = pitch; return { KeyW: true, ShiftLeft: true, Space: !!fly && p.pos.y < fly }; },
        won: E2 => (got = got || inside(E2.player)) });
      out[`rapids.${name}@${f}`] = { got, swept };
      if (got || !swept) problems.push(`the ink rapids: a ${name} at ${f} fps ${got ? 'got up into the marsh' : 'was never swept back'}`);
    }
    // out of the marsh: walk north into the rapids and slide down into the lake
    let slid = false;
    play(E, { body: B.walker, start: [mid, R.w + 1, R.z1 + 2], yaw: 0, phase: 0, fps: f, secs: 8, brain: E2 => { steer(E2.player, mid, R.z0 - 8); return { KeyW: true }; }, won: E2 => (slid = E2.player.pos.z < R.z0 - 1) });
    out[`rapids.slide@${f}`] = slid;
    if (!slid) problems.push(`out of the marsh at ${f} fps: the rapids do not carry you down into the lake`);
    // Mossback well for good: home -> the fort -> out of its gate -> up the rapids onto the Marsh Landing
    reset(true);
    let rode = [], landed = false;
    play(E, { body: B.walker, start: [S.home.set[0], G.y, S.home.set[1]], yaw: Math.PI, phase: 0, fps: f, secs: 90,
      brain: (E2, tr) => { const H = tr.giant, p = E2.player; if (p.carry) { if (rode.at(-1) !== H.to) rode.push(H.to); return {}; } if (H.state === 'docked') { steer(p, G.gate.x - 1.2, G.z); return { KeyW: true }; } if (H.state === 'well') { const pad = H.pad(); if (pad) steer(p, pad.x, pad.z); return { KeyW: true }; } return {}; },
      won: (E2, tr) => (landed = inside(E2.player) && !E2.player.carry && tr.giant.at === 'land') });
    out[`rapids.ferry@${f}`] = { rode, landed };
    if (!landed) problems.push(`Mossback at ${f} fps did not ferry you up the rapids onto the Marsh Landing (${rode})`);
    // ... and fetches you home: it waits at home, you stand on the landing
    reset(true);
    let came = false, home = false, boarded = false;
    play(E, { body: B.walker, start: [S.land.set[0], R.w + 1, S.land.set[1]], yaw: Math.PI, phase: 0, fps: f, secs: 60,
      brain: (E2, tr) => { const H = tr.giant; if (H.state === 'well' && H.at === 'land') { came = true; const pad = H.pad(); steer(E2.player, pad.x, pad.z); return { KeyW: true }; } if (E2.player.carry) boarded = true; return {}; },
      won: (E2, tr) => (home = boarded && tr.giant.at === 'home' && tr.giant.state === 'well' && !E2.player.carry) });
    out[`rapids.fetch@${f}`] = { came, boarded, home };
    if (!home) problems.push(`Mossback at ${f} fps did not come up the rapids and swim you home (${JSON.stringify({ came, boarded })})`);
  }
  reset(false);
  return { problems, out };
}
// the Ink Marsh. kind: 'skilled' (down the middle; at each row waits in the clean strip before it until its geyser has just splashed,
// then wades through, `delay` s after; heals when it can and the ink is over `at`), 'late' (heals only once the ink is at the eyes), 'start' (heals only
// in the first `secs` s), 'noDodge' (straight down, heals when it can), 'cross' (anyone without Heal: the skilled way)
export function marshBrain(kind, { at = 0.7, startSecs = 6, phase = 0, delay = 0 } = {}) {
  return (E, tr, t, st) => {
    const p = E.player, R = tr.marsh, I = E.IM.INK, pos = p.pos;
    if (!st.init) { st.init = true; R.t = phase; }
    const heal = () => { if (R.aimed(p, ab(E))) R.use(p, ab(E)); };
    if (kind === 'skilled' || kind === 'noDodge' || kind === 'cross') { if (R.meter < at && E.IM.inMarsh(pos)) heal(); }
    else if (kind === 'late') { if (R.meter < 0.12 && E.IM.inMarsh(pos)) R.use(p, ab(E)); } // (owner 2026-12-05: no "too inky" any more; the ink is real HP)
    else if (kind === 'start') { if (t < startSecs) R.use(p, ab(E)); }
    const x = 215, row = I.rows.findIndex(z => z + I.r + 0.35 > pos.z); // (the next row ahead, or none)
    steer(p, x, I.pal[1]);
    if (kind === 'noDodge' || row < 0) return { KeyW: true };
    const z = I.rows[row], edge = z - I.r - 0.35;
    if (pos.z < edge - 0.05) return { KeyW: true }; // (walk up to the clean strip before it)
    if (pos.z > edge + 0.2) return { KeyW: true }; // (in it: go on)
    const g = E.IM.geyserAt(row, 1, R.t);
    return { KeyW: delay ? g.st === 'still' && g.since >= I.splash + delay && g.since < I.splash + delay + 0.15 : g.st === 'splash' && g.k > 0.9 || g.st === 'still' && g.since < I.splash + 0.15 };
  };
}
export async function runMarsh({ fps = [60, 20], tries = 6 } = {}) {
  const E = await healSetup(), problems = [], out = {}, B = E.B, I = E.IM.INK;
  E.w.marsh.clean = false;
  const rows = {
    skilled: [B.healer, 'skilled', {}, 'always'], food: [B.food, 'skilled', {}, 'always'], pixie: [B.pixie, 'skilled', {}, 'always'], grass: [B.climber, 'skilled', {}, 'always'], early: [B.healer, 'skilled', { at: 1.01 }, 'any'], kid: [B.healer, 'skilled', { delay: 0.35 }, 'always'], dawdle: [B.healer, 'skilled', { delay: 1.0 }, 'any'] /* owner 2026-12-06 (rest 10 -> 7): dodging every geyser but a second slow now gets across; ignoring them (noDodge) never */,
    late: [B.healer, 'late', {}, 'any'], start: [B.healer, 'start', {}, 'never'], noDodge: [B.healer, 'noDodge', {}, 'never'],
    walker: [B.walker, 'cross', {}, 'never'], flier: [B.flier, 'cross', {}, 'never'], sprinter: [B.sprinter, 'cross', {}, 'never'], swimmer: [B.swimmer, 'cross', {}, 'never'], climber: [B.flyBug, 'cross', {}, 'never'], onFoot: [null, 'cross', {}, 'never'],
  };
  const want = process.env.MARSH_ROWS?.split(',');
  for (const [name, [body, kind, o, wantIs]] of Object.entries(rows)) for (const f of fps) {
    if (want && !want.includes(name)) continue;
    let wins = 0; const times = [], why = {};
    for (let i = 0; i < tries; i++) {
      let fainted = false, splashes = 0;
      const res = play(E, { body, start: [I.mouth[0] + ((i % 3) - 1) * 0.6, I.y, I.mouth[1]], yaw: Math.PI, phase: 0, fps: f, secs: 150, brain: marshBrain(kind, { ...o, phase: i * 0.57 }),
        won: (E2) => E2.player.pos.z > I.ink1 + 1.2 && E2.player.pos.x > I.x0,
        lost: (E2, tr) => { const L = tr.marsh.log; splashes += L.filter(e => e.kind === 'splashed').length; fainted = L.some(e => e.kind === 'fainted'); L.length = 0; return fainted; } });
      if (res.won) { wins++; times.push(res.t); } else { const k = fainted ? `fainted(${splashes} splashes)` : 'out'; why[k] = (why[k] ?? 0) + 1; }
    }
    out[`marsh.${name}@${f}`] = { wins, of: tries, times: times.join(' '), why };
    if (wantIs === 'always' && wins < tries) problems.push(`the Ink Marsh: ${name} at ${f} fps got across only ${wins}/${tries}`);
    if (wantIs === 'never' && wins) problems.push(`the Ink Marsh: ${name} at ${f} fps got across ${wins}/${tries}`);
  }
  // the end (owner 2026-12-05: not just a chest): Rubbit in its ink blob on the island. A healer pressing Heal! and keeping still frees it
  // (the marsh is clean); anyone else, or a healer who keeps walking, never does. Once clean the ink takes no HP and nothing is sticky.
  const free = { healer: [B.healer, 'still', 'always'], food: [B.food, 'still', 'always'], walker: [B.walker, 'still', 'never'], flier: [B.flier, 'still', 'never'], wander: [B.healer, 'wander', 'never'], onFoot: [null, 'still', 'never'] };
  if (!want || want.includes('rubbit')) for (const [name, [body, how, wantIs]] of Object.entries(free)) for (const f of fps) {
    E.w.marsh.clean = false;
    const res = play(E, { body, start: [I.pal[0] + 1.5, I.y, I.pal[1] - 2.5], yaw: 0, phase: 0, fps: f, secs: 8, won: (E2, tr) => tr.marsh.clean,
      brain: (E2, tr, t) => { const p = E2.player; steer(p, I.pal[0], I.pal[1]); if (Math.floor(t * 5) !== Math.floor((t - 1 / f) * 5)) tr.marsh.use(p, ab(E2)); return how === 'wander' ? (t % 1.5 < 0.75 ? { KeyW: true } : { KeyS: true }) : {}; } });
    out[`marsh.rubbit.${name}@${f}`] = res.won;
    if (wantIs === 'always' && !res.won) problems.push(`the Ink Marsh: ${name} at ${f} fps did not free Rubbit`);
    if (wantIs === 'never' && res.won) problems.push(`the Ink Marsh: ${name} at ${f} fps freed Rubbit`);
  }
  { // clean: wading the marsh takes nothing, the ink is not sticky, no geyser splashes
    E.w.marsh.clean = true;
    const tr = new E.W.Trials(E.w), p = E.player; p.pos.set(215, I.y, I.ink0 + 2); p.be = { ...B.healer };
    let splashed = 0; for (let t = 0; t < 20; t += 1 / 60) { p.pos.z += 0.05; for (const e of tr.step(p, 1 / 60)) if (e.kind === 'splashed') splashed++; }
    const ok = tr.marsh.meter === 1 && !splashed && E.w.stickyAt(p.pos) == null;
    out['marsh.clean'] = ok; if (!ok) problems.push(`the Ink Marsh: after Rubbit the marsh still hurts (meter ${tr.marsh.meter}, ${splashed} splashes, sticky ${E.w.stickyAt(p.pos)})`);
    E.w.marsh.clean = false;
  }
  return { problems, out };
}

/* ---- Sneak and Sense (step D, night 2026-11-29/30, pair 3, src/sneaksense.js; the brains: tests/sneaksensebrains.mjs) ---- */
export { walkBrain as __walkBrain, hushBrain as __hushBrain };
export async function sneakSetup() {
  const E = await growSetup(), SS = await import('../src/sneaksense.js'), b = id => E.C.bodyOf(id, E.S.SPECIES[id]);
  E.SS = SS;
  Object.assign(E.B, { camo: b('bushling'), ninja: b('hushcoon'), tiny: b('antsy'), mind: b('thinkit'), sound: b('echobat') }); // (Camo: Sneak; Ninja: Climb + Sneak; Tiny: Squeeze + Sneak; Mind / Sound: Fly + Sense)
  return E;
}
const nearChest = (c, r = 2.2) => E => { const q = E.player.pos; return Math.hypot(q.x - (c[0] + 0.5), q.z - (c[2] + 0.5)) < r && Math.abs(q.y - c[1]) < 1.5; };
const inRoom = E => { const q = E.player.pos, r = E.w.sneaksense.walk.room; return q.x > r.x0 && q.x < r.x1 + 1 && q.z > r.z0 && q.z < r.z1 + 1; };
export async function runSneak({ fps = [60, 20], tries = 3 } = {}) {
  const E = await sneakSetup(), problems = [], out = {}, B = E.B, SS = E.SS, Sw = E.w.sneaksense;
  const sneakers = { camo: B.camo, ninja: B.ninja, tiny: B.tiny };
  const without = { mind: B.mind, flier: B.flier, climber: B.climber, sprinter: B.sprinter, digger: B.digger, pusher: B.pusher, burner: B.burner, slime: B.slime, passer: B.passer, zapper: B.zapper, grower: B.grower, onFoot: null }; // (Antsy, the squeezer, is Tiny: it sneaks)
  const check = (key, won, want, what) => { out[key] = won; if (want === 'always' && !won) problems.push(`${key}: did not ${what}`); if (want === 'never' && won) problems.push(`${key}: ${what}`); };
  // the watch huts: in along the west wall to the chest
  for (const h of Sw.huts.filter(q => !q.toy)) { // (2026-12-11: Toytown's are tests/toytownbots.mjs)
    const rows = { ...Object.fromEntries(Object.entries(sneakers).map(([k, v]) => [k, [v, {}, 'always']])), camoRun: [B.camo, { run: true }, 'never'], camoStraight: [B.camo, { straight: true }, 'any'], ...Object.fromEntries(Object.entries(without).map(([k, v]) => [k, [v, {}, 'never']])) };
    for (const [name, [body, how, want]] of Object.entries(rows)) for (const f of fps) {
      const res = play(E, { body, start: h.start.slice(0, 3), yaw: 0, phase: 0, fps: f, secs: 10, brain: hutBrain(h, how), won: nearChest(h.chest) });
      check(`${h.id}.${name}@${f}`, res.won, want, 'reached the chest');
    }
  }
  // the Lantern Walk: follow Snoozle through his gates; step back when he looks round
  const W = SS.WALK, close = 1.3, back = 3.1;
  const looking = s => s.kind !== 'walk' && s.kind !== 'nap' && s.kind !== 'gone';
  const rows = {
    skilled: [B.camo, { keep: s => (looking(s) ? back : close) }, 'always'], ninja: [B.ninja, { keep: s => (looking(s) ? back : close) }, 'always'], tiny: [B.tiny, { keep: s => (looking(s) ? back : close) }, 'always'],
    kid: [B.camo, { keep: s => (looking(s) ? back : close), late: 0.45 }, 'any'],
    close: [B.camo, { keep: () => close }, 'never'], far: [B.camo, { keep: () => back }, 'never'], between: [B.camo, { keep: () => 2.2 }, 'never'],
    slow: [B.camo, { keep: s => (looking(s) ? back : close), late: 0.95 }, 'never'],
    ...Object.fromEntries(Object.entries(without).map(([k, v]) => [k, [v, { keep: s => (looking(s) ? back : close) }, 'never']])),
    farFlier: [B.flier, { keep: () => 8 }, 'never'],
  };
  for (const [name, [body, how, want]] of Object.entries(rows)) for (const f of fps) {
    let wins = 0, times = [], seen = 0;
    for (let i = 0; i < tries; i++) {
      const brain = walkBrain(how);
      const res = play(E, { body, start: [W.start[0] - 0.3 * i, Sw.walk.g + 1, W.start[1] + 2 + 0.4 * i], yaw: Math.PI, phase: 0, fps: f, secs: 50, brain: (E2, tr, t, st) => { if (!st.n) { st.n = 1; tr.sneaksense.walkT0 = -11.3 * i; } return brain(E2, tr, t, st); }, won: (E2, tr) => { seen = Math.max(seen, tr.sneaksense.counts.spotted ?? 0); return inRoom(E2) && nearChest([W.chest[0], Sw.walk.g + 1, W.chest[1]])(E2); } });
      if (res.won) { wins++; times.push(res.t); }
    }
    out[`walk.${name}@${f}`] = { wins, of: tries, times: times.join(' ') };
    if (want === 'always' && wins < tries) problems.push(`the Lantern Walk: ${name} at ${f} fps got in only ${wins}/${tries}`);
    if (want === 'never' && wins) problems.push(`the Lantern Walk: ${name} at ${f} fps got in ${wins}/${tries}`);
  }
  // B3, the ending: Snoozle's prisoner (the Hushcoon) out of the back door before his nap is over
  const keepIt = { keep: s => (looking(s) ? back : close) };
  const prows = { skilled: [B.camo, 'skilled', 'always'], ninja: [B.ninja, 'skilled', 'always'], tiny: [B.tiny, 'skilled', 'always'], kid: [B.camo, 'kid', 'always'], chest: [B.camo, 'chest', 'any'],
    dawdle: [B.camo, 'dawdle', 'never'], fidget: [B.camo, 'fidget', 'never'], wait: [B.camo, 'wait', 'never'], alone: [B.camo, 'alone', 'never'], mind: [B.mind, 'skilled', 'never'], onFoot: [null, 'skilled', 'never'] };
  for (const [name, [body, kind, want]] of Object.entries(prows)) for (const f of fps) {
    let wins = 0; const times = [];
    for (let i = 0; i < tries; i++) {
      const brain = prisonerBrain({ ...keepIt, late: kind === 'kid' ? 0.35 : 0 }, kind);
      const res = play(E, { body, start: [W.start[0] - 0.3 * i, Sw.walk.g + 1, W.start[1] + 2 + 0.4 * i], yaw: Math.PI, phase: 0, fps: f, secs: 50, brain: (E2, tr, t, st) => { if (!st.n) { st.n = 1; tr.sneaksense.walkT0 = -11.3 * i; } return brain(E2, tr, t, st); }, won: (E2, tr) => tr.sneaksense.walkFreed, lost: (E2, tr) => (tr.sneaksense.counts.woke ?? 0) > 0 });
      if (res.won) { wins++; times.push(res.t); }
    }
    out[`prisoner.${name}@${f}`] = { wins, of: tries, times: times.join(' ') };
    if (want === 'always' && wins < tries) problems.push(`the Lantern Walk's prisoner: ${name} at ${f} fps freed it only ${wins}/${tries}`);
    if (want === 'never' && wins) problems.push(`the Lantern Walk's prisoner: ${name} at ${f} fps freed it ${wins}/${tries}`);
  }
  { const tr = new E.W.Trials(E.w); tr.sneaksense.setWalkFreed(true); tr.cells?.flush?.();
    const ok = Sw.walk.cage.cells.every(([x, y, z]) => !E.w.get(x, y, z)) && tr.sneaksense.prisoner.state === 'free';
    out['prisoner.saved'] = ok; if (!ok) problems.push('the Lantern Walk: a run with the saved key still has the cage shut');
    tr.sneaksense.setWalkFreed(false); tr.cells?.flush?.(); }
  return { problems, out };
}

export async function runSense({ fps = [60, 20], tries = 4 } = {}) {
  const E = await sneakSetup(), problems = [], out = {}, B = E.B, Sw = E.w.sneaksense, TOP = E.SS.TOP;
  const without = { camo: B.camo, flier: B.flier, climber: B.climber, sprinter: B.sprinter, digger: B.digger, pusher: B.pusher, burner: B.burner, squeezer: B.squeezer, passer: B.passer, zapper: B.zapper, grower: B.grower, onFoot: null };
  for (const Bdef of Sw.bridges.filter(q => !q.nest && !q.windy && !q.knot)) { // (2026-12-11: Windy Heights' hidden steps are tests/windybots.mjs) // (B3: the lost one's branch has its own rows below)
    const I = Bdef.islet, chest = [I.x0 + 2, TOP + 1, (I.z0 + I.z1 + 1) >> 1];
    const rows = {
      skilled: [B.mind, 'skilled', 'always'], sound: [B.sound, 'skilled', 'always'], kid: [B.mind, 'kid', 'any'],
      seeOnly: [B.mind, 'seeOnly', Bdef.deep ? 'never' : 'any'], naive: [B.mind, 'naive', 'never'],
      ...Object.fromEntries(Object.entries(without).map(([k, v]) => [k, [v, 'guess', 'never']])), straight: [B.camo, 'straight', 'never'],
    };
    for (const [name, [body, kind, want]] of Object.entries(rows)) for (const f of fps) {
      let wins = 0, times = [], falls = 0;
      for (let i = 0; i < tries; i++) {
        let seed0 = null;
        const res = play(E, { body, start: [Bdef.lift[0] + 0.5, Bdef.g + 1, Bdef.lift[1] + 3.5], yaw: 0, phase: 0, fps: f, secs: Bdef.deep ? 60 : 30, brain: (E2, tr, t, st) => { if (seed0 == null) { const B0 = tr.sneaksense.bridges.find(q => q.b.id === Bdef.id); tr.sneaksense.lay(B0, i * 5); seed0 = i * 5; } return hushBrain(Bdef, kind, i)(E2, tr, t, st); },
          won: (E2, tr) => { falls = Math.max(falls, (tr.sneaksense.counts.puffed ?? 0)); return E2.player.onGround && nearChest(chest)(E2); } });
        if (res.won) { wins++; times.push(res.t); }
      }
      out[`${Bdef.id}.${name}@${f}`] = { wins, of: tries, times: times.join(' '), falls };
      if (want === 'always' && wins < tries) problems.push(`${Bdef.id}: ${name} at ${f} fps got across only ${wins}/${tries}`);
      if (want === 'never' && wins) problems.push(`${Bdef.id}: ${name} at ${f} fps got across ${wins}/${tries}`);
    }
  }
  // B3, the ending: the lost Echobat on its hidden nook past the Echo Path's islet (from the islet)
  const N = Sw.bridges.find(q => q.nest), I = N.landing;
  const nrows = { skilled: [B.mind, 'skilled', 'always'], sound: [B.sound, 'skilled', 'always'], kid: [B.mind, 'kid', 'always'], seeOnly: [B.mind, 'seeOnly', 'never'], straight: [B.mind, 'straight', 'never'], guess: [B.mind, 'guess', 'never'], camo: [B.camo, 'skilled', 'never'] };
  for (const [name, [body, kind, want]] of Object.entries(nrows)) for (const f of fps) {
    let wins = 0, falls = 0; const times = [];
    for (let i = 0; i < tries * 2; i++) {
      const res = play(E, { body, start: [I.x1 + 0.4, TOP + 1, I.z0 + 1.5 + (i % 4) * 2], yaw: -Math.PI / 2, phase: 0, fps: f, secs: 40,
        brain: (E2, tr, t, st) => { if (st.s0 == null) { st.s0 = 1; const B0 = tr.sneaksense.bridges.find(q => q.b.nest); tr.sneaksense.lay(B0, i * 7 + 1); } return nestBrain(kind, i)(E2, tr, t, st); },
        won: (E2, tr) => { falls += 0; return tr.sneaksense.echoFound; } });
      if (res.won) { wins++; times.push(res.t); }
    }
    out[`lost.${name}@${f}`] = { wins, of: tries * 2, times: times.join(' ') };
    if (want === 'always' && wins < tries * 2) problems.push(`the Echo Path's lost one: ${name} at ${f} fps found it only ${wins}/${tries * 2}`);
    if (want === 'never' && wins) problems.push(`the Echo Path's lost one: ${name} at ${f} fps found it ${wins}/${tries * 2}`);
  }
  { const tr = new E.W.Trials(E.w); tr.sneaksense.setEchoFound(true); const ok = tr.sneaksense.nook() === null; out['lost.saved'] = ok; if (!ok) problems.push('the Echo Path: a run with the saved key still has its lost one'); }
  return { problems, out };
}

/* ---- Lift and Rewind (step D, night 2026-11-29/30, pair 4, src/liftrewind.js) ---- */
export async function liftSetup() {
  const E = await sneakSetup(), LR = await import('../src/liftrewind.js'), b = id => E.C.bodyOf(id, E.S.SPECIES[id]);
  E.LR = LR;
  Object.assign(E.B, { lifter: b('thinkit'), alien: b('zorbit'), timer: b('flipsand'), time2: b('pendulo') }); // (Mind: Fly + Lift + Sense; Alien: Fly + Lift; Time: Rewind)
  return E;
}
const pressLR = (E, tr) => tr.liftrewind.use(E.player, E.player.be?.abilities ?? []);
// a float stone's way: look at it, press (Lift!), then look at each point in turn (the stone follows where you point on its wall, lagging);
// press again (Drop!) over the last one. `kind`: 'skilled' (the points), 'straight' (straight at the last), 'cut' (always two points
// ahead), 'noWait' (the points, never waiting for a shutter), 'kid' (the points, a bit late and a bit off)
export function stoneBrain({ id, stand, pts, kind = 'skilled', waits = [] }) {
  return (E, tr, t, st) => {
    const p = E.player, R = tr.liftrewind, S = R.stones.find(q => q.s.id === id);
    st.n = (st.n ?? 0) + 1;
    if (!st.there) { const k = walkTo(p, stand[0], stand[1], 0.25); if (k) return k; st.there = true; }
    if (S.state === 'rest' && !S.bowl && !R.held) { // lift it (again: it bonked home)
      p.lookAt(S.pos); if (st.n % 4 === 0) { if (pressLR(E, tr)) st.i = 0; }
      return {};
    }
    if (R.held !== S) return {};
    const lag = kind === 'kid' ? 0.3 : 0;
    if (S.state === 'held' && t - (st.lastI ?? -9) < lag) { p.lookAt(st.aim); return {}; }
    let i = st.i ?? 0;
    const at = q => Math.hypot(S.pos.x - q[0], S.pos.y - q[1], S.pos.z - q[2]);
    const close = kind === 'kid' ? 0.3 : 0.08;
    while (i < pts.length - 1 && at(pts[i]) < close) i++;
    if (i === pts.length - 1 && at(pts[i]) < close) { st.aim = null; pressLR(E, tr); return {}; } // (over the bowl: Drop!)
    const w = waits.find(q => q.at === i);
    if (w && st.went !== i && kind !== 'noWait' && kind !== 'cut' && kind !== 'straight') { if (w.go(R.mazeT() + (kind === 'kid' ? 0.3 : 0), kind === 'kid')) st.went = i; else i = Math.max(0, i - 1); } // (wait at the cell before until the shutter will stay open while it goes through)
    st.i = i;
    let q = kind === 'straight' ? pts[pts.length - 1] : kind === 'cut' ? pts[Math.min(pts.length - 1, i + 1)] : pts[i];
    if (kind === 'kid') q = [q[0] + Math.sin(t * 5.3) * 0.22, q[1] + Math.cos(t * 4.1) * 0.22, q[2]];
    const o = S.off ?? { x: 0, y: 0, z: 0 }; // (it keeps the offset it had from your look when it floated up)
    st.aim = { x: q[0] - o.x, y: q[1] - o.y, z: q[2] - o.z }; st.lastI = t;
    p.lookAt(st.aim);
    return {};
  };
}
export async function runLift({ fps = [60, 20], tries = 4 } = {}) {
  const E = await liftSetup(), problems = [], out = {}, B = E.B, LR = E.LR, L = E.w.liftrewind;
  const lifters = { lifter: B.lifter, alien: B.alien };
  const without = { timer: B.timer, flier: B.flier, climber: B.climber, sprinter: B.sprinter, digger: B.digger, pusher: B.pusher, burner: B.burner, squeezer: B.squeezer, passer: B.passer, zapper: B.zapper, grower: B.grower, camo: B.camo, onFoot: null };
  const check = (key, won, want, what) => { out[key] = won; if (want === 'always' && !won) problems.push(`${key}: did not ${what}`); if (want === 'never' && won) problems.push(`${key}: ${what}`); };
  const r = LR.FLOAT.r, bowlOpen = id => (E2, tr) => !!tr.liftrewind.bowls.find(b => b.b.id === id)?.open;
  // the pens and the ice shelf: up out of the pen (or off the shelf), across, down onto the bowl, Drop!
  for (const S of L.stones.filter(q => !q.maze && !q.toy && !q.windy)) {
    const b = L.bowls.find(q => q.id === S.id), h = S.home, pen = LR.PENS.find(q => q.id === S.id);
    const high = pen ? h.y + 3.7 : h.y + 0.6;
    const pts = [[h.x, high, h.z], [b.x, high, b.z], [b.x, b.y + 0.25, b.z]];
    const stand = [(h.x + b.x) / 2, h.z + 6];
    const rows = { ...Object.fromEntries(Object.entries(lifters).map(([k, v]) => [k, [v, 'skilled', 'always']])), straight: [B.lifter, 'straight', pen ? 'never' : 'any'], ...Object.fromEntries(Object.entries(without).map(([k, v]) => [k, [v, 'skilled', 'never']])) };
    for (const [name, [body, kind, want]] of Object.entries(rows)) for (const f of fps) {
      const res = play(E, { body, start: [stand[0], b.y - 1 - r, stand[1] + 1], yaw: 0, phase: 0, fps: f, secs: 14, brain: stoneBrain({ id: S.id, stand, pts, kind }), won: bowlOpen(S.id) });
      check(`${S.id}.${name}@${f}`, res.won, want, 'opened the case');
    }
  }
  // the Glass Maze: cell to cell to the gold cup, waiting at each shutter until it will stay open while the stone goes through
  { const M = L.maze, S = L.stones.find(q => q.maze), pts = M.path.map(([i, j]) => { const c = LR.cellMid(i, j, M.g); return [c.x, c.y, c.z]; });
    pts.push([pts[pts.length - 1][0], pts[pts.length - 1][1] - 0.4, pts[pts.length - 1][2]]); // (low in the cup, then Drop!)
    const waits = M.shutters.map((sh, k) => ({ at: M.path.findIndex(c => c[0] === sh.b[0] && c[1] === sh.b[1]), go: (T, wide) => { for (let s = wide ? -0.1 : 0.1; s <= (wide ? 1.0 : 0.85); s += 0.05) if (LR.shutterOpen(k, T + s) < 1) return false; return true; } })); // (a kid, late and a bit off, wants a wider gap)
    const rows = {
      skilled: [B.lifter, 'skilled', 'always'], alien: [B.alien, 'skilled', 'always'], kid: [B.lifter, 'kid', 'any'],
      straight: [B.lifter, 'straight', 'never'], cut: [B.lifter, 'cut', 'never'], noWait: [B.lifter, 'noWait', 'any'],
      ...Object.fromEntries(Object.entries(without).map(([k, v]) => [k, [v, 'skilled', 'never']])),
    };
    for (const [name, [body, kind, want]] of Object.entries(rows)) for (const f of fps) {
      let wins = 0, times = [], bonks = 0;
      for (let i = 0; i < tries; i++) {
        const res = play(E, { body, start: [M.stand[0] + (i % 3) - 1, M.g + 1, M.stand[1]], yaw: 0, phase: 0, fps: f, secs: 60,
          brain: (E2, tr, t, st) => { if (!st.t0) { st.t0 = 1; tr.liftrewind.t = i * 0.93; } return stoneBrain({ id: S.id, stand: [M.stand[0] + (i % 3) - 1, M.stand[1]], pts, kind, waits })(E2, tr, t, st); },
          won: (E2, tr) => { bonks = Math.max(bonks, tr.liftrewind.counts.bonk ?? 0); return bowlOpen(M.id)(E2, tr); } });
        if (res.won) { wins++; times.push(res.t); }
      }
      out[`maze.${name}@${f}`] = { wins, of: tries, times: times.join(' '), bonks };
      if (want === 'always' && wins < tries) problems.push(`the Glass Maze: ${name} at ${f} fps got there only ${wins}/${tries}`);
      if (want === 'never' && wins) problems.push(`the Glass Maze: ${name} at ${f} fps got there ${wins}/${tries}`);
    }
  }
  // B2: Puzzlet's bubble (the ending): from under the cap in the gold cup's cell all the way DOWN the maze to the start cup, waiting at each
  // shutter (the same players as the stone's: straight / cut / noWait / kid; a bubble that is dropped or bonks floats back up)
  { const M = L.maze, Sb = L.stones.find(q => q.bubble), cells = [...M.path].reverse(), pts = [[Sb.home.x, Sb.home.y, Sb.home.z], ...cells.map(([i, j]) => { const c = LR.cellMid(i, j, M.g); return [c.x, c.y, c.z]; })];
    const pair = (a, b, sh) => (a[0] === sh.a[0] && a[1] === sh.a[1] && b[0] === sh.b[0] && b[1] === sh.b[1]) || (a[0] === sh.b[0] && a[1] === sh.b[1] && b[0] === sh.a[0] && b[1] === sh.a[1]);
    const waits = M.shutters.map((sh, k) => ({ at: 1 + cells.findIndex((c, n) => n > 0 && pair(cells[n - 1], c, sh)), go: (T, wide) => { for (let s = wide ? -0.1 : 0.1; s <= (wide ? 1.0 : 0.85); s += 0.05) if (LR.shutterOpen(k, T + s) < 1) return false; return true; } }));
    const stand = [Sb.home.x - 1.5, M.z + 6.5]; // (close under it: the bubble is high up; from there the whole maze is within reach)
    const rows = {
      skilled: [B.lifter, 'skilled', 'always'], alien: [B.alien, 'skilled', 'always'], kid: [B.lifter, 'kid', 'mostly'],
      straight: [B.lifter, 'straight', 'never'], cut: [B.lifter, 'cut', 'never'], noWait: [B.lifter, 'noWait', 'any'],
      timer: [B.timer, 'skilled', 'never'], flier: [B.flier, 'skilled', 'never'], climber: [B.climber, 'skilled', 'never'], onFoot: [null, 'skilled', 'never'],
    };
    for (const [name, [body, kind, want]] of Object.entries(rows)) for (const f of fps) {
      let wins = 0, times = [], bonks = 0;
      for (let i = 0; i < tries; i++) {
        const res = play(E, { body, start: [stand[0], M.g + 1, stand[1] + 1], yaw: 0, phase: 0, fps: f, secs: 60,
          brain: (E2, tr, t, st) => { if (!st.t0) { st.t0 = 1; tr.liftrewind.t = i * 0.93; } return stoneBrain({ id: Sb.id, stand, pts, kind, waits })(E2, tr, t, st); },
          won: (E2, tr) => { bonks = Math.max(bonks, tr.liftrewind.counts.bonk ?? 0); return tr.liftrewind.isFreed('glassmaze'); } });
        if (res.won) { wins++; times.push(res.t); }
      }
      out[`bubble.${name}@${f}`] = { wins, of: tries, times: times.join(' '), bonks };
      if (want === 'always' && wins < tries) problems.push(`Puzzlet's bubble: ${name} at ${f} fps freed it only ${wins}/${tries}`);
      if (want === 'mostly' && wins * 2 <= tries) problems.push(`Puzzlet's bubble: ${name} at ${f} fps freed it only ${wins}/${tries}`);
      if (want === 'never' && wins) problems.push(`Puzzlet's bubble: ${name} at ${f} fps freed it ${wins}/${tries}`);
    }
    // saved over a reload: a run told it was freed (from the save) has no bubble to lift, and keeps it so after a reset
    const tr = new E.W.Trials(E.w), Rr = tr.liftrewind;
    Rr.setFreed('glassmaze', true); Rr.reset(); for (let k = 0; k < 120; k++) Rr.step(E.player, 1 / 60); // (B2: and it stays gone while the run steps)
    const S2 = Rr.stones.find(q => q.s.bubble), eye = { x: S2.s.home.x, y: S2.s.home.y - 2, z: S2.s.home.z + 4 }, d = { x: 0, y: 2, z: -4 }, Ld = Math.hypot(2, 4); d.y /= Ld; d.z /= Ld;
    const ok = S2.state === 'free' && Rr.aimedRay(eye, d, ['lift'])?.kind !== 'lift';
    out['bubble.reload'] = ok; if (!ok) problems.push('Puzzlet: a freed bubble (from the save) can still be lifted');
  }
  return { problems, out };
}

// Rewind: a clock thing's middle (to look at); the bridge's planks
const clockMid = C => ({ x: (C.c.box.x0 + C.c.box.x1) / 2, y: C.c.box.y0 + (C.c.kind === 'plank' ? 0.9 : 1), z: (C.c.box.z0 + C.c.box.z1) / 2 });
// a clock hut or the clock plank: walk at it; when it has happened, look at it and press (Rewind!); go once it is back
function clockBrain({ id, path, sprint = false }) {
  return (E, tr, t, st) => {
    const p = E.player, R = tr.liftrewind, C = R.clocks.find(q => q.c.id === id);
    st.n = (st.n ?? 0) + 1;
    if (C.state === 'down' && R.canRewind(C)) { p.lookAt(clockMid(C)); if (st.n % 3 === 0) pressLR(E, tr); return {}; }
    if (C.state === 'replay') return {};
    const k = goTo(path, sprint ? { ShiftLeft: true } : {})(E, tr, t, st);
    return k;
  };
}
export async function runRewind({ fps = [60, 20], tries = 6 } = {}) {
  const E = await liftSetup(), problems = [], out = {}, B = E.B, LR = E.LR, L = E.w.liftrewind, TOP = LR.BRIDGE && E.Z.TOP;
  const timers = { timer: B.timer, time2: B.time2 };
  const without = { lifter: B.lifter, flier: B.flier, climber: B.climber, sprinter: B.sprinter, digger: B.digger, pusher: B.pusher, burner: B.burner, squeezer: B.squeezer, passer: B.passer, zapper: B.zapper, grower: B.grower, camo: B.camo, onFoot: null };
  const check = (key, won, want, what) => { out[key] = won; if (want === 'always' && !won) problems.push(`${key}: did not ${what}`); if (want === 'never' && won) problems.push(`${key}: ${what}`); };
  // the clock huts: walk up to the door (it slams), turn it back, walk in to the chest
  for (const G of L.groups.filter(g => g.kind === 'hut')) {
    const [fx, fz] = G.face, d = G.door, r = G.room, chest = G.chest;
    const path = [[d.x + fx * 3, d.z + fz * 3], [d.x, d.z], [(r.x0 + r.x1 + 1) / 2, (r.z0 + r.z1 + 1) / 2]];
    const won = E2 => { const q = E2.player.pos; return Math.hypot(q.x - (chest[0] + 0.5), q.z - (chest[2] + 0.5)) < 1.8 && q.y < G.g + 2.5; };
    const rows = { ...Object.fromEntries(Object.entries(timers).map(([k, v]) => [k, [v, false, 'always']])), timerRun: [B.timer, true, 'always'], ...Object.fromEntries(Object.entries(without).map(([k, v]) => [k, [v, k === 'sprinter', 'never']])) };
    for (const [name, [body, sprint, want]] of Object.entries(rows)) for (const f of fps) {
      const res = play(E, { body, start: [d.x + fx * 14, G.g + 1, d.z + fz * 14], yaw: Math.atan2(fx, fz), phase: 0, fps: f, secs: 12, brain: clockBrain({ id: G.id, path, sprint }), won });
      check(`${G.id}.${name}@${f}`, res.won, want, 'got in');
    }
  }
  // the clock plank off the Cloud Stairs: step up to it (it falls), turn it back, walk across to its islet
  { const S = LR.SPAN, I = S.islet, path = [[S.plat.x1 + 0.5, 32.5 + SK[1]], [I.x0 + 1.5, 32.5 + SK[1]]];
    const won = E2 => { const q = E2.player.pos; return E2.player.onGround && q.y >= TOP + 0.9 && q.x >= I.x0 && q.x < I.x1 + 1; };
    const jumper = (E2) => { const p = E2.player; steer(p, I.x0 + 2, 32.5 + SK[1]); return { KeyW: true, ShiftLeft: true, Space: p.pos.x > S.plat.x1 + 0.6 }; };
    const rows = { ...Object.fromEntries(Object.entries(timers).map(([k, v]) => [k, [v, null, 'always']])), ...Object.fromEntries(Object.entries(without).map(([k, v]) => [k, [v, k === 'sprinter' ? jumper : k === 'flier' || k === 'lifter' ? (E2) => { steer(E2.player, I.x0 + 2, 32.5 + SK[1]); return { KeyW: true, Space: true }; } : null, 'never']])) };
    for (const [name, [body, brain, want]] of Object.entries(rows)) for (const f of fps) {
      const res = play(E, { body, start: [176.5 + SK[0], TOP + 1, 32.5 + SK[1]], yaw: -Math.PI / 2, phase: 0, fps: f, secs: 12, brain: brain ?? clockBrain({ id: S.id, path }), won, lost: (E2, tr) => (tr.liftrewind.counts.puffed ?? 0) > 0 });
      check(`${S.id}.${name}@${f}`, res.won, want, 'got across');
    }
  }
  // the Clock Bridge (see bridgeBrain)
  const R = LR.BRIDGE, I = R.islet;
  const onIslet = E2 => { const q = E2.player.pos; return E2.player.onGround && q.y >= TOP + 0.9 && q.x >= I.x0 && q.x < I.x1 + 1 && q.z >= I.z0 && q.z < I.z1 + 1; };
  const rows = {
    skilled: [B.timer, 'skilled', 'always'], time2: [B.time2, 'skilled', 'always'], kid: [B.timer, 'kid', 'any'],
    walk: [B.timer, 'walk', 'never'], near: [B.timer, 'near', 'never'], burst: [B.timer, 'burst', 'never'], careless: [B.timer, 'careless', 'any'],
    ...Object.fromEntries(Object.entries(without).map(([k, v]) => [k, [v, k === 'sprinter' ? 'sprint' : 'skilled', 'never']])),
  };
  for (const [name, [body, kind, want]] of Object.entries(rows)) for (const f of fps) {
    let wins = 0, times = [], falls = 0;
    for (let i = 0; i < tries; i++) {
      const res = play(E, { body, start: [R.back[0], TOP + 1, R.back[1] + 0.3], yaw: 0, phase: 0, fps: f, secs: 30, brain: bridgeBrain(kind, i), won: onIslet, lost: (E2, tr) => { falls = Math.max(falls, tr.liftrewind.counts.puffed ?? 0); return (tr.liftrewind.counts.puffed ?? 0) >= 3; } });
      if (res.won) { wins++; times.push(res.t); }
    }
    out[`bridge.${name}@${f}`] = { wins, of: tries, times: times.join(' '), falls };
    if (want === 'always' && wins < tries) problems.push(`the Clock Bridge: ${name} at ${f} fps got across only ${wins}/${tries}`);
    if (want === 'never' && wins) problems.push(`the Clock Bridge: ${name} at ${f} fps got across ${wins}/${tries}`);
  }
  // B2: Ringaling (the ending): turned back from the last plank, the plank holding for it
  const ringRows = {
    ring: [B.timer, 'ring', 'always'], ring2: [B.time2, 'ring', 'always'], ringkid: [B.timer, 'ringkid', 'any'], // (as the bridge's own kid row: each try 0.04 s later, so 0.35-0.43 s late wins, later falls on the bridge itself)
    rush: [B.timer, 'rush', 'any'], islet: [B.timer, 'islet', 'never'], walk: [B.timer, 'walk', 'never'], careless: [B.timer, 'careless', 'never'],
    lifter: [B.lifter, 'ring', 'never'], sprinter: [B.sprinter, 'sprint', 'never'], onFoot: [null, 'ring', 'never'],
  };
  for (const [name, [body, kind, want]] of Object.entries(ringRows)) for (const f of fps) {
    let wins = 0, times = [], falls = 0;
    for (let i = 0; i < tries; i++) {
      const res = play(E, { body, start: [R.back[0], TOP + 1, R.back[1] + 0.3], yaw: 0, phase: 0, fps: f, secs: 45, brain: bridgeBrain(kind, i),
        won: (E2, tr) => tr.liftrewind.ring?.state === 'free', lost: (E2, tr) => { falls = Math.max(falls, tr.liftrewind.counts.puffed ?? 0); return (tr.liftrewind.counts.puffed ?? 0) >= 5; } });
      if (res.won) { wins++; times.push(res.t); }
    }
    out[`ring.${name}@${f}`] = { wins, of: tries, times: times.join(' '), falls };
    if (want === 'always' && wins < tries) problems.push(`Ringaling: ${name} at ${f} fps freed it only ${wins}/${tries}`);
    if (want === 'mostly' && wins * 2 <= tries) problems.push(`Ringaling: ${name} at ${f} fps freed it only ${wins}/${tries}`);
    if (want === 'never' && wins) problems.push(`Ringaling: ${name} at ${f} fps freed it ${wins}/${tries}`);
  }
  // saved over a reload: a run told it was freed (from the save) offers nothing at Ringaling, and a new run on the same world keeps it free
  { const tr = new E.W.Trials(E.w), Rr = tr.liftrewind;
    Rr.setFreed('clockbridge', true); Rr.reset();
    const g = Rr.ring, eye = { x: g.x, y: g.y + 2, z: g.z - 1.2 }, d = { x: 0, y: -2, z: 1.2 }, L = Math.hypot(d.y, d.z); d.y /= L; d.z /= L;
    const ok = g.state === 'free' && !Rr.aimedRay(eye, d, ['rewind']);
    out['ring.reload'] = ok; if (!ok) problems.push('Ringaling: a freed one (from the save) is still offered');
  }
  return { problems, out };
}
// The Clock Bridge's players. skilled: from the landing turn back every plank the moment it falls (the oldest first), and step onto the
// next plank only when it is up and its hand will not reach the top before you are off it (else wait where you are; step back if yours is
// about to go). kid: the same, but it sees a fall 0.35 s late, presses at most every 0.3 s and wants a bigger margin. walk: never rewinds.
// near: turns back only the plank in front of it and walks on whenever that one is up. burst: rewinds every fall for the first 3.5 s, then
// just walks. careless: rewinds every fall all the time but walks on without looking at the hands. sprint: runs straight across.
// B2 (Ringaling, the ending): ring: the skilled player, but it stops on the last plank by Ringaling and turns it back (Rewind! 1.2 s) only
// when that plank holds for it and the step off; ringkid: the same as a kid (0.35 s late, a bigger margin); rush: turns Ringaling back the
// moment it is by it, however long the plank holds; islet: crosses like the skilled player, then presses at Ringaling from the islet.
export function bridgeBrain(kind0, i) {
  const ringKind = ['ring', 'ringkid', 'rush', 'islet'].includes(kind0), kind = kind0 === 'ringkid' ? 'kid' : ringKind ? 'skilled' : kind0;
  return (E, tr, t, st) => {
    const p = E.player, R = tr.liftrewind, LR = E.LR, BR = LR.BRIDGE, G = R.groups.find(g => g.g.id === BR.id), planks = G.things, cz = (BR.z0 + BR.z1 + 1) / 2;
    const RT = R.bridgeT, RR = R.help.rate(BR.id); // (B2: the bridge's own clock, wayshelp.js; RR: its rate, to turn its seconds into real ones)
    st.n = (st.n ?? 0) + 1;
    const x = p.pos.x, onLanding = x < BR.x0, m = onLanding ? -1 : Math.min(BR.planks - 1, Math.floor((x - BR.x0) / BR.len));
    if (!G.triggered) { st.t0 = null; return walkTo(p, (BR.landing.x0 + BR.landing.x1 + 1) / 2 - 0.4 + (i % 3) * 0.3, cz, 0.2) ?? {}; } // (up onto the landing: it falls)
    st.t0 ??= R.t;
    const since = R.t - st.t0, react = (kind === 'kid' ? 0.35 : 0.1) + 0.04 * i, cool = kind === 'kid' ? 0.3 : 0.15; // (each try a bit slower to react)
    if (kind === 'sprint') { steer(p, BR.islet.x0 + 2, cz); return { KeyW: true, ShiftLeft: true, Space: x > BR.x0 - 0.5 && x < BR.x0 }; }
    const ring = R.ring, ringOn = ringKind && kind0 !== 'islet' && ring && ring.state !== 'free', last = BR.planks - 1, ringX = (ring?.x ?? 0) + 0.8, ringZ = BR.z1 + 0.68;
    if (ringKind && ring?.state === 'winding') { p.lookAt(ring); return {}; } // (keep still while it turns back)
    if (kind0 === 'islet' && x >= BR.islet.x0 && ring?.state === 'frozen') { p.lookAt(ring); if (st.n % 3 === 0) pressLR(E, tr); return {}; }
    // presses
    const doRewind = kind !== 'walk' && !(kind === 'burst' && since > 3.5);
    if (doRewind && R.t - (st.pressed ?? -9) >= cool) {
      let cand = planks.filter(C => C.state === 'down' && R.canRewind(C) && (RT - C.last) / RR >= react && (C.c.k > m));
      if (kind === 'near') cand = cand.filter(C => C.c.k === m + 1);
      cand.sort((a, b) => a.last - b.last);
      if (cand.length) { p.lookAt(clockMid(cand[0])); if (pressLR(E, tr)) st.pressed = R.t; return {}; }
    }
    if (kind === 'walk' || kind === 'careless' || (kind === 'burst' && since > 3.5)) { if (kind !== 'burst' || since > 3.5) { steer(p, BR.islet.x0 + 2, cz); return { KeyW: true }; } return {}; }
    // skilled / kid: wait at the far edge of where you are. Go on to the next plank's far edge only when yours holds until you are off it
    // and the next one is up and holds until you are at its far edge (and a bit). If yours is about to go, step back if that holds.
    const REPLAY = LR.REWIND.replay, speed = 7, margin = kind === 'kid' ? 0.4 : 0.15, edge = k => (k < 0 ? BR.landing.x1 + 0.5 : BR.x0 + (k + 1) * BR.len - 0.45);
    const left = C => (C.state === 'up' ? (C.due - RT) / RR : C.state === 'replay' ? -1 : -1); // (how long it holds; -1 = not there now)
    const next = m + 1, N = planks[next], mine = m >= 0 ? planks[m] : null;
    const offMine = mine ? (BR.x0 + (m + 1) * BR.len + 0.4 - x) / speed : 0;
    const toNext = next >= BR.planks ? 0 : (next === BR.planks - 1 ? BR.x0 + BR.planks * BR.len + 0.5 - x : edge(next) - x) / speed;
    const mineOk = !mine || left(mine) > offMine + margin;
    const ringNeed = (spot) => (Math.abs(spot - x) + 0.1) / speed + LR.RING.cast + (BR.islet.x0 - 0.2 - ringX) / speed; // (B2: to the spot by Ringaling, turn it back, step back onto the islet)
    if (ringOn && x >= BR.islet.x0 - 0.2) { // (B2: across without it: wait on the islet, turn the last plank back, step back onto it when it holds)
      const L4 = planks[last];
      if (L4.state === 'down' && R.canRewind(L4) && (RT - L4.last) / RR >= react && R.t - (st.pressed ?? -9) >= cool) { p.lookAt(clockMid(L4)); if (pressLR(E, tr)) st.pressed = R.t; return {}; }
      if (L4.state === 'up' && (kind0 === 'rush' || left(L4) > ringNeed(x) + margin)) { steer(p, ringX, ringZ); return { KeyW: true }; }
      p.lookAt(clockMid(L4)); return {};
    }
    if (ringOn && m === last) { // (B2: on the last plank by Ringaling)
      if (R.nearRing(p.pos) && Math.abs(x - ringX) < 0.3) {
        p.lookAt(ring);
        if (kind0 === 'rush' || left(mine) > ringNeed(x) - (Math.abs(ringX - x) + 0.1) / speed + margin) { pressLR(E, tr); return {}; }
      } else if (kind0 === 'rush' || left(mine) > ringNeed(x) + margin) { steer(p, ringX, ringZ); return { KeyW: true }; }
    }
    const nextOk = next >= BR.planks || left(N) > toNext + margin + (next === BR.planks - 1 ? 0 : 0.3);
    if (mineOk && nextOk) { steer(p, next >= BR.planks ? BR.islet.x0 + 2 : edge(next), cz); return { KeyW: true }; }
    const readyIn = next >= BR.planks ? 0 : N.state === 'up' ? 0 : N.state === 'replay' ? (N.end - RT) / RR : N.state === 'down' && R.canRewind(N) ? react + cool + REPLAY : 99; // (when the next one will be there)
    if (mine && left(mine) < Math.min((x - (BR.x0 + m * BR.len) + 0.45) / speed + margin + 0.1, 9) && readyIn + offMine + margin > left(mine)) { // (mine goes before the next is back: step back if that holds)
      const back = m - 1, bk = back >= 0 ? planks[back] : null;
      if (!bk || left(bk) > 1) { steer(p, back < 0 ? BR.landing.x1 + 0.3 : BR.x0 + back * BR.len + 2, cz); return { KeyW: true }; }
    }
    const at = edge(m);
    if (Math.abs(x - at) > 0.25) { steer(p, at, cz); return { KeyW: true }; }
    p.yaw = -Math.PI / 2; return {};
  };
}

/* ---- Charm (step D, night 2026-11-29/30, the last ability, src/charm.js) ---- */
export async function charmSetup() {
  const E = await liftSetup(), CH = await import('../src/charm.js'), b = id => E.C.bodyOf(id, E.S.SPECIES[id]);
  E.CH = CH;
  Object.assign(E.B, { cozy: b('snugbun'), food: b('bitesize'), pixie: b('twinklet') }); // (Cozy / Food: Heal + Charm; Pixie: Fly + Heal + Charm)
  return E;
}
// A player at the grumpy ones `ids` in turn: walk up in front of the next one still in the way (`stand` blocks in front of it), look at
// its head and press the big button by `kind`; when all stepped aside walk on through `after` (the points to the chest).
//   skilled: presses when its eyes have been on you `react` s (0.12-0.2 s), once a look. kid: the same 0.35-0.5 s late. slow: 0.8 s late.
//   turn: presses 0.3 s after its head starts to turn toward you, whatever the turn (it never reads a half turn with shut eyes).
//   eager: presses as soon as its head starts to turn (0.1 s). mash: presses every frame. random: presses at random moments (about one a
//   second, a seeded clock per try). A creature without Charm plays like `skilled` (its presses do nothing but "Hmph!").
export function grumpBrain({ ids, stand = 2.2, after, kind = 'skilled' }, i = 0) {
  return (E, tr, t, st) => {
    const p = E.player, R = tr.charm, CH = E.CH;
    if (st.seeded == null) { st.seeded = true; R.setSeed(1000 + i * 17 + (kind.length * 5)); st.rng = ((a) => () => { a = (a * 16807) % 2147483647; return a / 2147483647; })(97 + i * 131); st.nextT = 0.6 + st.rng() * 1.4; }
    const Q = ids.map(id => R.grumps.find(q => q.g.id === id)).find(q => q.state === 'block');
    if (!Q) { st.i2 ??= 0; while (st.i2 < after.length - 1 && Math.hypot(after[st.i2][0] - p.pos.x, after[st.i2][1] - p.pos.z) < 0.35) st.i2++; return walkTo(p, after[st.i2][0], after[st.i2][1], 0.2) ?? {}; }
    const g = Q.g, fx = -Math.sin(g.yaw), fz = -Math.cos(g.yaw), sx = g.x + fx * stand, sz = g.z + fz * stand;
    const k = walkTo(p, sx, sz, kind === 'fidget' && g.lamb ? 0.9 : 0.3);
    if (k) return k;
    p.lookAt({ x: g.x, y: CH.headY(g), z: g.z });
    if (kind === 'fidget' && g.lamb) { // (B3: charms like the skilled one, but shuffles about while it waits: the shy lamb never peeks)
      const on = R.onYou(Q); if (on) st.onSince ??= R.t; else st.onSince = null;
      if (on && !Q.charmed && R.t - st.onSince >= 0.15) tr.charm.use(p, p.be?.abilities ?? []);
      return Math.floor(t / 0.4) % 2 ? { KeyA: true } : { KeyD: true };
    }
    const press = () => tr.charm.use(p, p.be?.abilities ?? []) || tr.charm.why(p.eyePos, p.forward, p.be?.abilities ?? []);
    const on = R.onYou(Q), ph = Q.ph;
    if (on) st.onSince ??= R.t; else st.onSince = null;
    const turning = (ph.kind === 'glance' || ph.kind === 'fake') && Q.seen;
    if (kind === 'mash') { press(); return {}; }
    if (kind === 'random') { if (R.t >= st.nextT) { press(); st.nextT = R.t + 0.15 + -Math.log(1 - st.rng()) * 1.0; } return {}; }
    if (kind === 'turn' || kind === 'eager') {
      const wait = kind === 'turn' ? 0.3 : 0.1;
      if (turning && st.pressedAt !== ph.t0 && R.t - ph.t0 >= wait) { st.pressedAt = ph.t0; press(); }
      return {};
    }
    const react = kind === 'kid' ? 0.35 + 0.05 * (i % 3) : kind === 'slow' ? 0.8 : 0.12 + 0.02 * (i % 4);
    if (on && !Q.charmed && st.onSince != null && R.t - st.onSince >= react) press();
    return {};
  };
}
export async function runCharm({ fps = [60, 20], tries = 6 } = {}) {
  const E = await charmSetup(), problems = [], out = {}, B = E.B, Cw = E.w.charm;
  const charmers = { cozy: B.cozy, food: B.food, pixie: B.pixie };
  const without = { grower: B.grower, zapper: B.zapper, sprinter: B.sprinter, flier: B.flier, climber: B.climber, digger: B.digger, pusher: B.pusher, burner: B.burner, freezer: B.freezer, squeezer: B.squeezer, passer: B.passer, camo: B.camo, lifter: B.lifter, timer: B.timer, onFoot: null };
  const nearChest = c => E2 => { const q = E2.player.pos; return Math.hypot(q.x - (c[0] + 0.5), q.z - (c[2] + 0.5)) < 1.8 && Math.abs(q.y - c[1]) < 1.5; };
  // the huts: charm the grumpy one in the door, walk in to the chest
  for (const G of Cw.groups.filter(q => q.kind === 'hut')) {
    const d = G.door, gr = G.grumps[0], won = nearChest(G.chest), after = [[d.x, d.z + 0.6], [d.x, d.z - 2.2]];
    const rows = { ...Object.fromEntries(Object.entries(charmers).map(([k, v]) => [k, [v, 'skilled', 'always']])), mash: [B.cozy, 'mash', 'never'], ...Object.fromEntries(Object.entries(without).map(([k, v]) => [k, [v, 'skilled', 'never']])) };
    for (const [name, [body, kind, want]] of Object.entries(rows)) for (const f of fps) {
      const res = play(E, { body, start: [d.x + 0.3, G.g + 1, d.z + 4.4], yaw: 0, phase: 0, fps: f, secs: 30, brain: grumpBrain({ ids: [gr.id], after, kind }), won });
      out[`${G.id}.${name}@${f}`] = res.won ? res.t : false;
      if (want === 'always' && !res.won) problems.push(`${G.id}: ${name} at ${f} fps did not get in`);
      if (want === 'never' && res.won) problems.push(`${G.id}: ${name} at ${f} fps got in`);
    }
  }
  // sealed: with every grumpy one in its place no air cell next to a chest can be reached from outside its place (even through a
  // one-high gap: a squishy creature's), and with all stepped aside it can
  for (const G of Cw.groups.filter(q => q.chest)) { // (Toytown's gate has no chest)
    const q = E.w.needPlaces.find(n => n.id === G.id).box, [cx, cy, cz] = G.chest;
    const reach = open => { // flood over air cells (one high is enough) from the box's rim
      const W = E.w, seen = new Set(), st = [], key = (x, y, z) => `${x},${y},${z}`, air = (x, y, z) => { const id = W.get(x, y, z); return !id || (open && id === E.CH.PROP) || id === E.B_WATER; };
      for (let x = q.x0 - 2; x <= q.x1 + 2; x++) for (let z = q.z0 - 2; z <= q.z1 + 2; z++) for (let y = q.y0; y <= q.y1 + 2; y++) if ((x === q.x0 - 2 || x === q.x1 + 2 || z === q.z0 - 2 || z === q.z1 + 2 || y === q.y1 + 2) && air(x, y, z)) { seen.add(key(x, y, z)); st.push([x, y, z]); }
      while (st.length) { const [x, y, z] = st.pop(); for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const X = x + a, Y = y + b, Z = z + c; if (X < q.x0 - 2 || X > q.x1 + 2 || Z < q.z0 - 2 || Z > q.z1 + 2 || Y < q.y0 || Y > q.y1 + 2 || seen.has(key(X, Y, Z)) || !air(X, Y, Z)) continue; seen.add(key(X, Y, Z)); st.push([X, Y, Z]); } }
      return [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]].some(([a, b, c]) => seen.has(key(cx + a, cy + b, cz + c)));
    };
    const shut = !reach(false), open = reach(true);
    out[`${G.id}.sealed`] = shut && open;
    if (!shut || !open) problems.push(`${G.id}: the chest is ${shut ? 'not reachable with the way clear' : 'reachable past the grumpy ones'}`);
  }
  // the Goat Lane: three goats in a row, the chest at the far end
  const L = Cw.lane, ids = L.grumps.map(q => q.id), won = nearChest(L.chest), after = [[E.CH.LANE.x0 + 1.5, E.CH.LANE.z + 0.5]];
  const rows = {
    skilled: [B.cozy, 'skilled', 'always'], food: [B.food, 'skilled', 'always'], pixie: [B.pixie, 'skilled', 'always'], kid: [B.cozy, 'kid', 'always'],
    slow: [B.cozy, 'slow', process.env.WAYS_KIND === 'max' ? 'any' : 'never'] /* B3: the most kind help (16 % slower looks) lets a child 0.8 s late through: what it is for */, turn: [B.cozy, 'turn', 'never'], eager: [B.cozy, 'eager', 'never'], mash: [B.cozy, 'mash', 'never'], random: [B.cozy, 'random', 'never'],
    grower: [B.grower, 'skilled', 'never'], flier: [B.flier, 'skilled', 'never'], climber: [B.climber, 'skilled', 'never'], lifter: [B.lifter, 'skilled', 'never'], sprinter: [B.sprinter, 'skilled', 'never'], onFoot: [null, 'skilled', 'never'],
  };
  for (const [name, [body, kind, want]] of Object.entries(rows)) for (const f of fps) {
    let wins = 0, times = [], far = 0, grumps = 0;
    for (let i = 0; i < tries; i++) {
      const res = play(E, { body, start: [E.CH.LANE.x1 + 4.5, L.g + 1, E.CH.LANE.z + 0.5], yaw: Math.PI / 2, phase: 0, fps: f, secs: 150, brain: grumpBrain({ ids, after, kind }, i), won: (E2, tr) => { far = Math.max(far, tr.charm.grumps.filter(q => q.g.group === L.id && q.state === 'aside').length); grumps = Math.max(grumps, tr.charm.counts.grump ?? 0); return won(E2); } });
      if (res.won) { wins++; times.push(res.t); }
    }
    out[`lane.${name}@${f}`] = { wins, of: tries, times: times.join(' '), far };
    if (want === 'always' && wins < tries) problems.push(`the Goat Lane: ${name} at ${f} fps got through only ${wins}/${tries}`);
    if (want === 'never' && wins) problems.push(`the Goat Lane: ${name} at ${f} fps got through ${wins}/${tries}`);
  }
  // B3, the ending: the shy lamb behind the Scribble's gate (the lane's 4th). Freed = the gate open for good; a fidget (charms on time but
  // shuffles while it waits) never; a new run with the saved key has it gone and the gate open; far away it never comes back
  for (const f of fps) {
    let freed = 0, fid = 0;
    for (let i = 0; i < tries; i++) {
      const r1 = play(E, { body: B.cozy, start: [E.CH.LANE.x1 + 4.5, L.g + 1, E.CH.LANE.z + 0.5], yaw: Math.PI / 2, phase: 0, fps: f, secs: 150, brain: grumpBrain({ ids, after, kind: 'skilled' }, i), won: (E2, tr) => tr.charm.freed });
      if (r1.won) freed++;
      const r2 = play(E, { body: B.cozy, start: [E.CH.LANE.x1 + 4.5, L.g + 1, E.CH.LANE.z + 0.5], yaw: Math.PI / 2, phase: 0, fps: f, secs: 150, brain: grumpBrain({ ids, after, kind: 'fidget' }, i), won: (E2, tr) => tr.charm.freed });
      if (r2.won) fid++;
    }
    out[`lamb.skilled@${f}`] = `${freed}/${tries}`; out[`lamb.fidget@${f}`] = `${fid}/${tries}`;
    if (freed < tries) problems.push(`the Goat Lane's lamb: skilled at ${f} fps freed it only ${freed}/${tries}`);
    if (fid) problems.push(`the Goat Lane's lamb: a fidget at ${f} fps freed it ${fid}/${tries}`);
  }
  { const tr = new E.W.Trials(E.w); tr.charm.setFreed(true); const lamb = tr.charm.grumps.find(q => q.g.lamb), p = E.player; tr.cells?.flush?.();
    const gateOpen = () => lamb.g.cells.every(([x, y, z]) => !E.w.get(x, y, z));
    p.pos.set(E.CH.LANE.x1 + 40, L.g + 1, E.CH.LANE.z); for (let k = 0; k < 120; k++) tr.step(p, 1 / 60);
    const ok = lamb.state === 'free' && gateOpen() && !tr.charm.aimedRay({ x: lamb.g.x + 2, y: L.g + 2, z: lamb.g.z }, { x: -1, y: 0, z: 0 }, ['charm']);
    out['lamb.saved'] = ok; if (!ok) problems.push('the Goat Lane\'s lamb: a run with the saved key still has it caged');
    tr.charm.setFreed(false); E.w.charm && lamb.g.cells.forEach(([x, y, z]) => E.w.setLive(x, y, z, E.CH.PROP)); }
  return { problems, out };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  // step E (wayshelp.js): the rows run with misses never helping, so on Normal they print exactly what they printed before step E.
  // PC_DIFFICULTY=easy|hard: every place at that level (naive still never, skilled still always). WAYS_KIND=max: every place starts with
  // the most kind help (6 misses in a row) and misses help (with PC_DIFFICULTY=easy: the easiest the game ever gets).
  const { WAYS_HELP } = await import('../src/wayshelp.js');
  if (process.env.PC_DIFFICULTY) console.log(`level: ${(await import('../src/difficulty.js')).setDifficulty(process.env.PC_DIFFICULTY).label}`);
  if (process.env.WAYS_KIND === 'max') { WAYS_HELP.misses = true; WAYS_HELP.start = 6; console.log('kind help: the most from the first try'); } else WAYS_HELP.misses = false;
  const which = (process.env.WAYS_PLACES || 'tower,sluice,spots,currents,dig,push,burn,freeze,squeeze,pass,zap,sprint,heal,sneak,sense,lift,rewind,charm,burrow,giant,thaw,ending,rapids,marsh').split(',');
  const runs = { tower: runTower, sluice: runSluice, spots: runSpots, currents: runCurrents, dig: runDig, push: runPush, burn: runBurn, freeze: runFreeze, squeeze: runSqueeze, pass: runPass, zap: runZap, sprint: runSprint, heal: runHeal, sneak: runSneak, sense: runSense, lift: runLift, rewind: runRewind, charm: runCharm, burrow: runBurrow, giant: runGiant, thaw: runThaw, ending: runEnding, rapids: runRapids, marsh: runMarsh }, problems = [];
  for (const w of which) { const a = await runs[w](); for (const [k, v] of Object.entries(a.out)) console.log(k.padEnd(24), JSON.stringify(v)); problems.push(...a.problems); }
  if (problems.length) { console.log('PROBLEMS:\n' + problems.join('\n')); process.exit(1); }
  console.log('ok');
}
