// Doodle Downs' Ink Dam (overnight 2026-12-13/14): model players for the journey's four steps with the REAL Player and the real DownsRun in
// Node (src/doodledowns.js, src/downsrun.js), at 60 and 20 fps, each try at another moment of the step's clock:
//   freeze   a freezer who waits on the bank / an isle for a wave to go by, then freezes its way to the next isle always (a kid 0.35 s late
//            who goes right after each wave mostly); freezing its way straight across, a non-freezer, a swimmer, a flier, a sprinter never
//   swim     a swimmer who waits in the mouth / a bay for a blot to go by, then swims (sprinting) to the next bay always (a kid 0.35 s late
//            mostly); swimming straight up, a non-swimmer, a flier never
//   burn     a burner who burns only while the wind blows the way it burns (with time to spare) always (a kid 0.35 s late mostly); burning
//            at any wind, mashing, a non-burner, a flier never
//   squeeze  a squeezer who waits in a nook for a roller to go by, then crawls to the next always (a kid 0.35 s late mostly); crawling
//            straight on (running or walking), a non-squeezer never; one who waits 1.5 s at each stop whatever comes is reported
//   node tests/downsbots.mjs   (exit 1 on a problem; DOWNS_STEPS=freeze,swim,burn,squeeze, DOWNS_ROWS=..., PC_DIFFICULTY=easy|hard)
// (no Node import at the top: a browser spec may import BRAINS from here)

const RIDE = { // riding.js RIDE
  land: { kind: 'land', speed: 7.0, sprint: 9.5, jump: 11.2 },
  water: { kind: 'water', speed: 4.3, sprint: 6.2, jump: 8.6, landSlow: 0.5 },
  sky: { kind: 'sky', speed: 7.5, climb: 5, sink: 4, cap: 6, glide: 6, drift: 1.2 },
};

export async function downsSetup() {
  const E = await (await import('./wobblenode.mjs')).wobbleEnv();
  E.w.setLive = (x, y, z, id) => { if (E.w.inBounds(x, y, z)) E.w.data[E.w.index(x, y, z)] = id; };
  E.D = await import('../src/doodledowns.js'); E.R = await import('../src/downsrun.js');
  E.C = await import('../src/creatureways.js'); E.S = await import('../src/species.js');
  E.WH = await import('../src/wayshelp.js');
  if (process.env.PC_DIFFICULTY) { const Df = await import('../src/difficulty.js'); Df.setDifficulty(process.env.PC_DIFFICULTY); }
  const body = id => E.C.bodyOf(id, E.S.SPECIES[id]);
  E.body = { freezer: body('frostling'), swimmer: body('ripplet'), burner: body('emberpup'), squeezer: body('sketchkit'), slime: body('goopup'),
    flier: body('scalewing'), climber: body('sproutle'), sprinter: body('vroomlet'), pusher: body('woolumph') };
  return E;
}
const steer = (p, x, z) => { p.yaw = Math.atan2(-(x - p.pos.x), -(z - p.pos.z)); p.pitch = 0; };
const lookAt = (p, x, y, z) => p.lookAt({ x, y, z });

// one try: brain(E, run, t, st) -> keys each frame (it may press: st.press = true). -> { won, t, misses }
export function play(E, { body, start, phase = 0, fps, secs, brain, won, keys = [] }) {
  const { player: p, w, C } = E;
  p.carry = null; p.glide = null; p.ride = null; p.climbing = false; p.keys = {}; p.joy = null; p.diving = false; p.kick = null; p.dash = 0; p.dashDir = null; p.pitch = 0;
  if (p.squashed) p.unsquash(true);
  p.be = body ? { ...body, slip: false } : null;
  p.pos.set(start[0], start[1], start[2]); p.vel.set(0, 0, 0); p.yaw = start[3] ?? 0;
  const run = new E.R.DownsRun(w, w.setLive, new E.WH.WaysHelp());
  run.keys(keys);
  run.t = phase;
  if (body) C.bodyStep(p, w, body, RIDE);
  const out = { won: false, t: 0, misses: 0, events: {} }, st = {};
  const dt = 1 / fps;
  for (let t = 0; t < secs; t += dt) {
    const k = brain(E, run, t, st) || {};
    p.keys = k;
    p.update(dt);
    if (st.press) { st.press = false; run.use(p); }
    for (const e of run.step(p, dt)) { out.events[e.kind] = (out.events[e.kind] ?? 0) + 1; if (e.kind === 'puffed') { out.misses++; st.puffed = true; } }
    if (body) C.bodyStep(p, w, body, RIDE);
    if (won(E, run)) { out.won = true; out.t = +t.toFixed(2); break; }
  }
  return out;
}
function rows(E, name, list, { tries, secs, start, won, keys, period }, out, problems) {
  for (const [row, r] of Object.entries(list).filter(([n]) => !process.env.DOWNS_ROWS || process.env.DOWNS_ROWS.split(',').includes(n))) for (const fps of [60, 20]) {
    let wins = 0; const times = []; let misses = 0;
    for (let i = 0; i < tries; i++) {
      const res = play(E, { body: r.body, start: r.start ?? start, phase: i * period / tries + 0.013, fps, secs: r.secs ?? secs, brain: r.brain(), won, keys });
      if (res.won) { wins++; times.push(res.t); }
      misses += res.misses;
    }
    out[`${name}:${row}@${fps}`] = { wins, of: tries, median: times.sort((a, b) => a - b)[times.length >> 1] ?? null, misses };
    if (r.want === 'never' && wins) problems.push(`${name}: ${row} at ${fps} fps won ${wins}/${tries}`);
    if (r.want === 'always' && wins < tries) problems.push(`${name}: ${row} at ${fps} fps won only ${wins}/${tries}`);
    if (r.want === 'rarely' && wins > tries / 3) problems.push(`${name}: ${row} at ${fps} fps won ${wins}/${tries} (want few)`);
    if (r.want === 'mostly' && wins < tries * 2 / 3) problems.push(`${name}: ${row} at ${fps} fps won only ${wins}/${tries} (want most)`);
  }
}
const tap = (st, every = 3) => { st.n = (st.n ?? 0) + 1; if (st.n % every === 0) st.press = true; };

/* ---- 1 FREEZE: the Ink Pond ---- */
// stops: the bank, the niches (inside them), the far bank. A freezer freezes the lane ahead and walks along its middle; it steps into a
// niche (north) and waits there until go().
const pondStops = D => [{ x: D.POND.x1 + 1.6, z: 46.5 }, ...D.POND.niches.map(n => ({ x: n.x0 + 1, z: D.POND.z1 + 1.9, niche: n })), { x: D.POND.x0 - 1.5, z: 46.5 }];
function pondBrain(go) {
  return () => (E, run, t, st) => {
    const p = E.player, { POND } = E.D, stops = pondStops(E.D), lane = (POND.z0 + POND.z1 + 1) / 2;
    if (st.puffed) { st.puffed = false; st.at = 0; st.going = false; st.turn = -1; }
    st.at ??= 0;
    const here = stops[st.at], target = stops[st.at + 1];
    if (!st.going) {
      if (Math.abs(p.pos.x - here.x) > 0.25 || Math.abs(p.pos.z - here.z) > 0.3) { steer(p, here.x, here.z); return { KeyW: true }; }
      if (!go(E, run, t, st, here.x, target.x)) return {};
      st.going = true;
    }
    if (Math.abs(p.pos.x - target.x) < 0.3 && Math.abs(p.pos.z - target.z) < 0.35) { st.at++; st.going = false; return {}; }
    // out of a niche into the lane, along the lane, into the next niche (its cells are stone: no ice needed)
    if (p.pos.z > POND.z1 + 0.9 && Math.abs(p.pos.x - target.x) > 0.3) { // (freeze the lane in front of the niche first)
      if (E.w.get(Math.floor(p.pos.x), POND.y, POND.z1) !== E.B.ICE || E.w.get(Math.floor(p.pos.x) - 1, POND.y, POND.z1) !== E.B.ICE) { lookAt(p, Math.floor(p.pos.x) + 0.2, POND.y + 0.7, POND.z1 + 0.5); tap(st, 2); return {}; }
      steer(p, p.pos.x - 0.01, lane); return { KeyW: true };
    }
    if (Math.abs(p.pos.x - target.x) <= 0.3) { steer(p, target.x, target.z); return { KeyW: true }; }
    const ahead = Math.floor(p.pos.x - p.halfW - 0.45), ok = x => x < POND.x0 || x > POND.x1 || E.w.get(x, POND.y, Math.floor(lane)) === E.B.ICE;
    if (!ok(ahead) || !ok(ahead - 1)) { lookAt(p, Math.max(POND.x0 + 0.5, p.pos.x - 2.2), POND.y + 1, lane); tap(st, 2); if (!ok(ahead)) return {}; }
    else steer(p, p.pos.x - 3, lane);
    return { KeyW: true };
  };
}
// when the wave front will reach x (s, on the pond's clock: run.rate('freeze') converts)
const waveEta = (E, run, x) => { const { POND } = E.D, P = POND.period, tp = run.clock('freeze'), u = ((tp % P) + P) % P, reach = (x - POND.x0) / POND.speed; return ((reach - u) % P + P) % P / run.rate('freeze'); };
const pondSkilled = (E, run, t, st, here, target) => {
  const { POND } = E.D, w = run.waveNow(), edge = target < POND.x0 ? POND.x0 + 0.4 : target + 1.4;
  return (w == null || w > here + 0.8) && waveEta(E, run, edge) > (here - target) / 3.2 + 0.8;
};
const pondKid = (E, run, t, st, here) => { const w = run.waveNow(); if (st.saw == null && st.w != null && (w == null || w > here - 0.6) && (st.w <= here - 0.6)) st.saw = t; st.w = w; if (st.saw != null && t >= st.saw + 0.35) { st.saw = null; return true; } return false; }; // (goes 0.35 s after the wave reached it)
const pondStraight = () => (E, run, t, st) => { // (freezes its way straight along the lane, never stepping into a niche)
  const p = E.player, { POND } = E.D, lane = 46.5, ok = x => x < POND.x0 || x > POND.x1 || E.w.get(x, POND.y, 46) === E.B.ICE, ahead = Math.floor(p.pos.x - p.halfW - 0.45);
  lookAt(p, p.pos.x - 2.2, POND.y + 1, lane);
  if (!ok(ahead) || !ok(ahead - 1)) { tap(st, 2); if (!ok(ahead)) return {}; }
  return { KeyW: true };
};
const pondNicheHop = pondBrain(() => true); // (steps into each niche on the way but goes straight on: never waits for a wave)
const walkWest = () => (E, run, t, st) => { const p = E.player; steer(p, E.D.POND.x0 - 4, 46.5); tap(st, 4); return { KeyW: true, ShiftLeft: true, Space: st.n % 20 < 3 }; };
const flyWest = () => (E, run, t, st) => { const p = E.player; steer(p, E.D.POND.x0 - 4, 46.5); return { KeyW: true, Space: true }; };

export async function runFreezeStep({ tries = 6 } = {}) {
  const E = await downsSetup(), out = {}, problems = [], B = E.body, { POND } = E.D;
  const won = E2 => E2.player.pos.x < POND.x0 - 0.6 && E2.player.pos.y < 15 && E2.player.pos.y > 10.5;
  rows(E, 'freeze', {
    skilled: { body: B.freezer, brain: pondBrain(pondSkilled), want: 'always' },
    kid: { body: B.freezer, brain: pondBrain(pondKid), want: 'mostly' },
    straight: { body: B.freezer, brain: pondStraight, want: 'never' },
    nicheHop: { body: B.freezer, brain: pondNicheHop, want: 'report' }, // (steps into the niches but never waits: reported only)
    nonFreezer: { body: B.burner, brain: walkWest, want: 'never' },
    swimmer: { body: B.swimmer, brain: walkWest, want: 'never' },
    flier: { body: B.flier, brain: flyWest, want: 'never' },
    sprinter: { body: B.sprinter, brain: walkWest, want: 'never' },
    climber: { body: B.climber, brain: walkWest, want: 'never' },
  }, { tries, secs: 60, start: POND.start, won, period: POND.period }, out, problems);
  return { out, problems };
}

/* ---- 2 SWIM: the Blot Stream ---- */
// stops: the mouth (in the Mill Yard), the bays (south first), out at the head. A swimmer sprints from stop to stop when go() says so.
const streamStops = D => [{ x: 62, z: D.STREAM.z1 + 1.6 }, ...D.STREAM.bays.map(b => ({ x: b.x0 + 1, z: (b.z0 + b.z1 + 1) / 2, bay: b })), { x: 62, z: D.STREAM.z0 - 1.6 }];
function streamBrain(go, { sprint = true } = {}) {
  return () => (E, run, t, st) => {
    const p = E.player, stops = streamStops(E.D), S = E.D.STREAM;
    if (st.puffed) { st.puffed = false; st.at = 0; st.going = false; st.turn = -1; }
    st.at ??= 0;
    const here = stops[st.at], target = stops[st.at + 1];
    if (!st.going) {
      if (Math.hypot(p.pos.x - here.x, p.pos.z - here.z) > 0.5) { steer(p, here.x, here.z); return { KeyW: true, Space: p.hitWall }; }
      if (!go(E, run, t, st, here, target)) { steer(p, 62, S.z0); return {}; }
      st.going = true;
    }
    if (target.bay ? p.pos.x > target.bay.x0 + 0.45 && p.pos.z < target.bay.z1 + 0.7 : p.pos.z < target.z + 0.6) { st.at++; st.going = false; return {}; }
    // in the channel: up its middle, then into the bay beside it
    if (target.bay && p.pos.z < target.z + 0.35) st.turn = st.at; // (latched: the current must not swing it back)
    const aimX = target.bay && st.turn === st.at ? target.x + 0.6 : (p.pos.x > 62.6 ? 61.9 : 62);
    steer(p, aimX, target.bay ? target.z : target.z - 2);
    return { KeyW: true, ShiftLeft: sprint, Space: p.hitWall };
  };
}
// the next blot's arrival at z (s): blots go south from z0 - 1 at `blot`
const blotEta = (E, run, z) => { const S = E.D.STREAM, ts = run.clock('swim'), u = ((ts % S.every) + S.every) % S.every, reach = (z - (S.z0 - 1)) / S.blot; return ((reach - u) % S.every + S.every) % S.every / run.rate('swim'); };
const streamSkilled = (E, run, t, st, here, target) => { const zf = (target.bay ? target.bay.z1 + 1 : target.z) + 0.8; return blotEta(E, run, zf) > Math.abs(here.z - target.z) / 5.0 + 0.6 && run.blotsNow().every(b => b > here.z + 1.5 || b < zf - 1); };
const streamKid = (E, run, t, st, here) => { const near = run.blotsNow().some(b => b > here.z - 2.5 && b < here.z + 3); if (near) { st.near = true; return false; } if (st.near) { st.near = false; st.saw = t; } if (st.saw != null && t >= st.saw + 0.35) { st.saw = null; return true; } return false; }; // (a child goes 0.35 s after a blot went by)
const swimStraight = () => (E, run, t, st) => { const p = E.player; steer(p, 62, E.D.STREAM.z0 - 3); return { KeyW: true, ShiftLeft: true, Space: p.hitWall || p.pos.z < E.D.STREAM.z0 + 0.5 }; };
const flyNorth = () => (E, run, t, st) => { const p = E.player; steer(p, 62, E.D.STREAM.z0 - 3); return { KeyW: true, Space: true }; };

export async function runSwimStep({ tries = 6 } = {}) {
  const E = await downsSetup(), out = {}, problems = [], B = E.body, { STREAM } = E.D;
  const won = E2 => E2.player.pos.z < STREAM.z0 - 0.5 && E2.player.pos.y > 10.5;
  rows(E, 'swim', {
    skilled: { body: B.swimmer, brain: streamBrain(streamSkilled), want: 'always' },
    kid: { body: B.swimmer, brain: streamBrain(streamKid), want: 'mostly' },
    straight: { body: B.swimmer, brain: swimStraight, want: 'never' },
    nonSwimmer: { body: B.freezer, brain: swimStraight, want: 'never' },
    flier: { body: B.flier, brain: flyNorth, want: 'never' },
    climber: { body: B.climber, brain: swimStraight, want: 'never' },
  }, { tries, secs: 60, start: STREAM.start, won, period: STREAM.every }, out, problems);
  return { out, problems };
}

/* ---- 3 BURN: Thorn Canyon ---- */
// walk to the next plug (stand `gap` in front of it), burn it when go() says so, walk through
function canyonBrain(go) {
  return () => (E, run, t, st) => {
    const p = E.player, { CANYON, plugCells } = E.D;
    if (st.puffed) { st.puffed = false; }
    const q = CANYON.plugs.find(q => run.plugs.has(q.id));
    if (!q) { steer(p, 27.5, CANYON.lane2.z1 + 3); return { KeyW: true }; }
    const c = plugCells(q)[4]; // (its middle cell)
    const stand = q.x != null ? { x: q.x + 2.2, z: 7.5 } : { x: 27.5, z: q.z - 1.6 };
    // the corner: from lane 1 round into lane 2
    const via = q.z != null && p.pos.x > 29 ? { x: 27.5, z: 7.5 } : stand;
    if (Math.hypot(p.pos.x - via.x, p.pos.z - via.z) > 0.35) { steer(p, via.x, via.z); return { KeyW: true }; }
    lookAt(p, c[0] + 0.5, c[1] + 0.5, c[2] + 0.5);
    if (run.burning) return {};
    if (go(E, run, t, st, q)) st.press = true;
    return {};
  };
}
// the time this wind has left (s of the run), and whether it blows the plug's way
const windOk = (E, run, q, need) => { const w = run.windNow(), r = run.rate('burn'); return w.dir === q.dir && w.left / r > need; };
const burnSkilled = (E, run, t, st, q) => windOk(E, run, q, E.D.CANYON.cast + 0.25);
const burnKid = (E, run, t, st, q) => { const w = run.windNow(); if (w.dir === q.dir && st.saw == null) st.saw = t; if (w.dir !== q.dir) st.saw = null; return st.saw != null && t >= st.saw + 0.35 && windOk(E, run, q, E.D.CANYON.cast); };
const burnAnyWind = (E, run, t, st) => { const w = run.windNow(); if (w.dir && st.saw == null) st.saw = t; if (!w.dir) st.saw = null; return st.saw != null && t >= st.saw + 0.35; }; // (any wind at all)
const burnMash = (E, run, t, st) => { st.k = (st.k ?? 0) + 1; return st.k % 4 === 0; };

export async function runBurnStep({ tries = 6 } = {}) {
  const E = await downsSetup(), out = {}, problems = [], B = E.body, { CANYON } = E.D;
  const won = E2 => E2.player.pos.z > CANYON.lane2.z1 + 0.6 && E2.player.pos.x < 34;
  rows(E, 'burn', {
    skilled: { body: B.burner, brain: canyonBrain(burnSkilled), want: 'always' },
    kid: { body: B.burner, brain: canyonBrain(burnKid), want: 'mostly' },
    mash: { body: B.burner, brain: canyonBrain(burnMash), want: 'never' },
    anyWind: { body: B.burner, brain: canyonBrain(burnAnyWind), want: 'never' },
    nonBurner: { body: B.freezer, brain: canyonBrain(burnMash), want: 'never' },
    flier: { body: B.flier, brain: canyonBrain(burnMash), want: 'never' },
  }, { tries, secs: 90, start: CANYON.start, won, period: 4 * (CANYON.blow + CANYON.calm) }, out, problems);
  return { out, problems };
}

/* ---- 4 SQUEEZE: the Roller Crack ---- */
// stops: the mouth (in the Thorn Yard), the two nooks, out in the Inkwell Yard; crawl to the next when go() says so
const pressStops = D => { const P = D.PRESS; return [{ x: P.x + 0.5, z: P.start[2] }, ...P.nooks.map(n => ({ x: P.x + 2.2, z: (n.z0 + n.z1 + 1) / 2, nook: true })), { x: P.x + 0.5, z: P.z0 - 1.6 }]; };
function pressBrain(go) {
  return () => (E, run, t, st) => {
    const p = E.player, P = E.D.PRESS, stops = pressStops(E.D);
    if (st.puffed) { st.puffed = false; st.at = 0; st.going = false; st.turn = -1; }
    st.at ??= 0;
    const here = stops[st.at], target = stops[st.at + 1];
    if (!st.going) {
      if (Math.hypot(p.pos.x - here.x, p.pos.z - here.z) > 0.3) { steer(p, here.x, here.z); return { KeyW: true }; }
      if (!go(E, run, t, st, here, target)) { steer(p, P.x + 0.5, P.z0 - 5); return {}; }
      st.going = true;
    }
    if (target.nook ? p.pos.x > P.x + 1.75 && Math.abs(p.pos.z - target.z) < 0.8 : p.pos.z < target.z + 0.3) { st.at++; st.going = false; return {}; }
    if (target.nook && p.pos.z < target.z + 0.3) st.turn = st.at; // (level with the nook: in it goes)
    if (target.nook && st.turn === st.at) steer(p, target.x + 0.3, target.z);
    else if (p.pos.x > P.x + 0.68 && !target.nook || p.pos.x > P.x + 0.68 && p.pos.z > target.z + 0.3 && Math.abs(p.pos.z - target.z) > 1) steer(p, P.x - 0.5, p.pos.z); // (out of the nook first, back into the crack)
    else steer(p, P.x + 0.5, target.z - (target.nook ? 0 : 2));
    return { KeyW: true, ShiftLeft: true };
  };
}
// a roller between where I go and me, coming at me: not now; else the next one must reach my next stop after I do
const rollerClear = (E, run, here, target) => { const P = E.D.PRESS, rs = run.rollersNow(), r = run.rate('squeeze');
  if (rs.some(z => z > target.z - 1.5 && z < here.z + 0.9)) return false;
  const north = rs.filter(z => z <= target.z - 1.5), next = north.length ? Math.max(...north) : P.z0 - 1 - P.roll * (((-run.clock('squeeze')) % P.every + P.every) % P.every);
  return (target.z - 1 - next) / P.roll / r > 1.9; };
const pressSkilled = (E, run, t, st, here, target) => rollerClear(E, run, here, target);
const pressKid = (E, run, t, st, here, target) => { const near = run.rollersNow().some(z => z > here.z - 2.5 && z < here.z + 1.5); if (near) { st.near = true; return false; } if (st.near) { st.near = false; st.saw = t; } if (st.saw != null && t >= st.saw + 0.35) { st.saw = null; return true; } return false; }; // (0.35 s after one rolled by)
const pressImpatient = (E, run, t, st) => { st.w ??= t; if (t >= st.w + 1.5) { st.w = null; return true; } return false; }; // (waits 1.5 s at each stop, whatever comes)
const crawlWalk = () => (E, run, t, st) => { const p = E.player; steer(p, E.D.PRESS.x + 0.5, E.D.PRESS.z0 - 4); return { KeyW: true }; };
const crawlStraight = () => (E, run, t, st) => { const p = E.player; steer(p, E.D.PRESS.x + 0.5, E.D.PRESS.z0 - 4); return { KeyW: true, ShiftLeft: true }; };

export async function runSqueezeStep({ tries = 6 } = {}) {
  const E = await downsSetup(), out = {}, problems = [], B = E.body, { PRESS } = E.D;
  const won = E2 => E2.player.pos.z < PRESS.z0 - 0.6;
  rows(E, 'squeeze', {
    skilled: { body: B.squeezer, brain: pressBrain(pressSkilled), want: 'always' },
    skilledSlime: { body: B.slime, brain: pressBrain(pressSkilled), want: 'always' },
    kid: { body: B.squeezer, brain: pressBrain(pressKid), want: 'mostly' },
    straight: { body: B.squeezer, brain: crawlStraight, want: 'never' },
    straightWalk: { body: B.squeezer, brain: crawlWalk, want: 'never' },
    impatient: { body: B.squeezer, brain: pressBrain(pressImpatient), want: 'report' }, // (about one try in ten gets lucky: it pays in puffs)
    nonSqueezer: { body: B.pusher, brain: crawlStraight, want: 'never' },
  }, { tries, secs: 60, start: PRESS.start, won, period: PRESS.every }, out, problems);
  return { out, problems };
}

// the skilled players and where they start, for the browser spec (through the game's own loop)
export const BRAINS = { freeze: () => pondBrain(pondSkilled)(), swim: () => streamBrain(streamSkilled)(), burn: () => canyonBrain(burnSkilled)(), squeeze: () => pressBrain(pressSkilled)(),
  pondStraight: () => pondStraight };
export const STEP_RUNS = { freeze: runFreezeStep, swim: runSwimStep, burn: runBurnStep, squeeze: runSqueezeStep };
if (typeof process !== 'undefined' && import.meta.url === `file://${process.argv[1]}`) {
  const steps = (process.env.DOWNS_STEPS || 'freeze,swim,burn,squeeze').split(',');
  let bad = 0;
  for (const s of steps) {
    const { out, problems } = await STEP_RUNS[s]();
    for (const [k, v] of Object.entries(out)) console.log(k.padEnd(28), `${v.wins}/${v.of}`, v.median != null ? `median ${v.median}s` : '', `misses ${v.misses}`);
    for (const pr of problems) { console.log('PROBLEM', pr); bad++; }
  }
  process.exit(bad ? 1 : 0);
}
