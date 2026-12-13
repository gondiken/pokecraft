// Bumpy Hills (task A2, overnight 2026-12-05): model players for the journey's four steps with the REAL Player and the real HillsRun in Node
// (src/bumpyhills.js, src/hillsrun.js), at 60 and 20 fps, each try at another moment of the step's clock:
//   dig    a digger who waits in the mouth / a pocket for the hill to slide, then digs to the next pocket always; a kid 0.35 s late who just
//          goes right after each slide mostly; digging straight on (mashing), digging straight on after a slide, a non-digger never
//   push   a pusher who waits between the lanes and pushes right after a boulder went by always (a kid 0.35 s late too); pushing without
//          stopping, a non-pusher never
//   climb  a climber who steps aside when a stone above it wobbles or falls always (a kid 0.35 s late too); climbing straight up, a flier,
//          a walker never
//   zap    a zapper who keeps in the swinging wind always (a kid following it 0.35 s late too); zapping and standing still, a flier,
//          a non-zapper never
//   node tests/hillsbots.mjs   (exit 1 on a problem; HILLS_STEPS=dig,push,climb,zap, HILLS_ROWS=..., PC_DIFFICULTY=easy|hard, HILLS_KIND=max)
// (no Node import at the top: the browser spec tests/specs/hills.mjs imports BRAINS from here and drives the real game with them)

const RIDE = { // riding.js RIDE
  land: { kind: 'land', speed: 7.0, sprint: 9.5, jump: 11.2 },
  water: { kind: 'water', speed: 4.3, sprint: 6.2, jump: 8.6, landSlow: 0.5 },
  sky: { kind: 'sky', speed: 7.5, climb: 5, sink: 4, cap: 6, glide: 6, drift: 1.2 },
};

export async function hillsSetup() {
  const E = await (await import('./wobblenode.mjs')).wobbleEnv();
  E.w.setLive = (x, y, z, id) => { if (E.w.inBounds(x, y, z)) E.w.data[E.w.index(x, y, z)] = id; };
  E.H = await import('../src/bumpyhills.js'); E.R = await import('../src/hillsrun.js');
  E.C = await import('../src/creatureways.js'); E.S = await import('../src/species.js');
  E.WH = await import('../src/wayshelp.js');
  const body = id => E.C.bodyOf(id, E.S.SPECIES[id]);
  E.body = { digger: body('rattlepup'), rock: body('pebblor'), pusher: body('woolumph'), climber: body('sproutle'), zapper: body('ampup'), metal: body('clanklet'), flier: body('scalewing'), walker: body('blazehound') };
  return E;
}
const steer = (p, x, z) => { p.yaw = Math.atan2(-(x - p.pos.x), -(z - p.pos.z)); };

// one try: brain(E, run, t, st) -> keys each frame (it may press: st.press = true). -> { won, t, misses }
export function play(E, { body, start, yaw = 0, phase = 0, fps, secs, brain, won, keys = [] }) {
  const { player: p, w, C } = E;
  p.carry = null; p.glide = null; p.ride = null; p.climbing = false; p.keys = {}; p.joy = null; p.diving = false; p.kick = null; p.dash = 0; p.dashDir = null; p.pitch = 0;
  p.be = body ? { ...body, slip: false } : null;
  p.pos.set(...start); p.vel.set(0, 0, 0); p.yaw = yaw;
  const run = new E.R.HillsRun(w, w.setLive, new E.WH.WaysHelp());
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
    for (const e of run.step(p, dt)) { out.events[e.kind] = (out.events[e.kind] ?? 0) + 1; if (e.kind === 'puffed' || e.kind === 'fell') { out.misses++; st.puffed = true; } }
    if (body) C.bodyStep(p, w, body, RIDE);
    if (won(E, run)) { out.won = true; out.t = +t.toFixed(2); break; }
  }
  return out;
}

// run the rows: each at 60 and 20 fps, `tries` tries spread over the step's clock. want 'always' / 'never' / 'mostly' (>= 2/3)
function rows(E, name, list, { tries, secs, start, yaw, won, keys, period }, out, problems) {
  for (const [row, r] of Object.entries(list).filter(([n]) => !process.env.HILLS_ROWS || process.env.HILLS_ROWS.split(',').includes(n))) for (const fps of [60, 20]) {
    let wins = 0, times = [], misses = 0;
    for (let i = 0; i < tries; i++) {
      const res = play(E, { body: r.body, start: r.start ?? start, yaw, phase: i * period / tries + 0.013, fps, secs: r.secs ?? secs, brain: r.brain(), won, keys });
      if (res.won) { wins++; times.push(res.t); }
      misses += res.misses;
    }
    out[`${name}:${row}@${fps}`] = { wins, of: tries, median: times.sort((a, b) => a - b)[times.length >> 1] ?? null, misses };
    if (r.want === 'never' && wins) problems.push(`${name}: ${row} at ${fps} fps won ${wins}/${tries}`);
    if (r.want === 'always' && wins < tries) problems.push(`${name}: ${row} at ${fps} fps won only ${wins}/${tries}`);
    if (r.want === 'mostly' && wins < tries * 2 / 3) problems.push(`${name}: ${row} at ${fps} fps won only ${wins}/${tries} (want most)`);
  }
}
const lookAt = (p, x, y, z) => p.lookAt({ x, y, z });
// press the big button every `every` frames (a child tapping)
const tap = (st, every = 3) => { st.n = (st.n ?? 0) + 1; if (st.n % every === 0) st.press = true; };

/* ---- 1 DIG: the Landslide ---- */
// A digger's plan: dig from where it is to the next pocket (or out), cell by cell; step into the pocket; wait there for the slide.
// `go(run, from, to)` says whether to set off now (skilled: enough time before the next slide; kid: right after a slide, 0.35 s late).
function slideBrain(go) {
  return () => (E, run, t, st) => {
    const p = E.player, { SLIDE, slideZ, SLIDE_N } = E.H, pockets = [...SLIDE.pockets, SLIDE_N + 1];
    if (st.puffed) { st.puffed = false; st.at = -1; st.going = false; }
    st.at ??= -1; // -1 = the mouth, else the pocket's k
    const target = pockets.find(k => k > st.at);
    if (!st.going) {
      if (st.at >= 0 && p.pos.x < SLIDE.x + 1.32) return { KeyD: true }; // (all the way into the pocket)
      if (st.at < 0 && p.pos.z < SLIDE.z1 + 1.8) { steer(p, SLIDE.x + 0.5, SLIDE.z1 + 3); return { KeyW: true }; } // (back out of the mouth)
      if (!go(E, run, t, st, target)) { if (st.at < 0) steer(p, SLIDE.x + 0.5, 0); return {}; }
      st.going = true;
    }
    // the cell to open next: in the pocket, the tunnel cell beside it; then each cell north up to the target
    const inPocket = p.pos.x > SLIDE.x + 1.05;
    if (st.at >= 0 && inPocket) {
      if (run.dug.has(st.at)) { steer(p, SLIDE.x - 5, p.pos.z); return { KeyW: true }; }
      lookAt(p, SLIDE.x + 0.5, SLIDE.y + 0.6, slideZ(st.at) + 0.5); if (run.diggable(st.at)) tap(st, 2); return {};
    }
    const here = p.pos.z > SLIDE.z1 + 0.6 ? -1 : SLIDE.z1 - Math.floor(p.pos.z); // the tunnel cell you are in
    if (target <= SLIDE_N - 1 && here === target) { // at the pocket: step in
      if (Math.abs(p.pos.z - slideZ(target) - 0.5) > 0.12) { steer(p, SLIDE.x + 0.5, slideZ(target) + 0.5); return { KeyW: true }; }
      st.at = target; st.going = false; p.yaw = 0; return { KeyD: true };
    }
    const next = here + 1;
    if (next >= SLIDE_N) { p.yaw = 0; return { KeyW: true }; } // (out into the valley)
    if (!run.dug.has(next)) {
      if (Math.abs(p.pos.x - SLIDE.x - 0.5) > 0.15) { steer(p, SLIDE.x + 0.5, p.pos.z - 0.5); return { KeyW: true }; }
      lookAt(p, SLIDE.x + 0.5, SLIDE.y + 0.6, slideZ(next) + 0.5); if (run.diggable(next)) tap(st, 2); return {};
    }
    steer(p, SLIDE.x + 0.5, slideZ(next) + 0.5); return { KeyW: true };
  };
}
const PER_CELL = 0.85; // s a cell takes a digger (crumble, a step), with room to spare
const timeToSlide = (E, run) => { const { SLIDE } = E.H, P = SLIDE.period, ts = run.clock('dig'); return (P - (ts % P)) / run.rate('dig'); };
const skilledGo = (E, run, t, st, target) => { const cells = Math.min(target, E.H.SLIDE_N) - st.at; return timeToSlide(E, run) > cells * PER_CELL + 0.8; };
// the kid: sets off the moment it sees the hill has slid (0.35 s late), whatever the time
const kidGo = (E, run, t, st) => { const s = run.slideNow().n; if (st.seen == null) st.seen = s; if (s !== st.seen && !st.late) st.late = t + 0.35; if (st.late != null && t >= st.late) { st.late = null; st.seen = s; return true; } return false; };
// naive: dig straight on, pressing all the time
const mashBrain = () => (E, run, t, st) => { const p = E.player, { SLIDE } = E.H; steer(p, SLIDE.x + 0.5, p.pos.z - 4); p.pitch = 0; tap(st, 3); return { KeyW: true }; };
// naive after a slide: waits for one, then digs straight on (never into a pocket)
const afterSlideBrain = () => { const m = mashBrain(); return (E, run, t, st) => { const s = run.slideNow().n; st.first ??= s; if (s === st.first && !st.puffed) return {}; return m(E, run, t, st); }; };

export async function runDigStep({ tries = 8 } = {}) {
  const E = await hillsSetup(), out = {}, problems = [], { SLIDE, VALLEY_A } = E.H, B = E.body;
  const won = (E2) => E2.player.pos.z < SLIDE.z0 - 0.6 && E2.player.pos.y < 20;
  rows(E, 'dig', {
    skilled: { body: B.digger, brain: slideBrain(skilledGo), want: 'always' },
    skilledRock: { body: B.rock, brain: slideBrain(skilledGo), want: 'always' },
    kid: { body: B.digger, brain: slideBrain(kidGo), want: 'mostly' },
    mash: { body: B.digger, brain: mashBrain, want: 'never' },
    afterSlide: { body: B.digger, brain: afterSlideBrain, want: 'never' },
    nonDigger: { body: B.pusher, brain: mashBrain, want: 'never' },
    climber: { body: B.climber, brain: mashBrain, want: 'never' },
  }, { tries, secs: 60, start: SLIDE.start, yaw: 0, won, period: SLIDE.period }, out, problems);
  return { out, problems };
}

/* ---- 2 PUSH: the Boulder Crossing ---- */
// lane L's place in its period now (0 = a boulder comes out of its hole; it is in the tunnel over hillsrun.js laneSpan(L))
const tauOf = (E, run, L) => { const P = E.H.CROSS.period; return ((run.clock('push') - L.phase) % P + P) % P; };
// push the stone (hold W), but stop with it 2 blocks south of each lane (lane z + 2: you stand clear of the lane behind) until `go(...)` says so
function crossBrain(go) {
  return () => (E, run, t, st) => {
    const p = E.player, { CROSS } = E.H;
    if (st.puffed) { st.puffed = false; st.go = {}; }
    st.go ??= {};
    steer(p, CROSS.x0 + 1, p.pos.z - 4);
    const waitAt = CROSS.lanes.findIndex(L => L.z + 2 === run.stone);
    if (waitAt >= 0 && !st.go[run.stone] && run.from == null) {
      if (!go(E, run, CROSS.lanes[waitAt], waitAt, st, t)) return {};
      st.go[run.stone] = true;
    }
    return { KeyW: true };
  };
}
// skilled: right after the lane's boulder left the tunnel (`out` .. `out` + 0.55 of its period)
const skilledCross = (E, run, L) => { const tau = tauOf(E, run, L), out = E.R.laneSpan(L)[1]; return tau > out + 0.05 && tau < out + 0.55; };
// the kid: sees the boulder leave the tunnel and goes 0.35 s later
const kidCross = (E, run, L, i, st, t) => { const tau = tauOf(E, run, L), out = E.R.laneSpan(L)[1]; if (st.seenAt == null && tau > out && tau < out + 0.35) st.seenAt = t; if (st.seenAt != null && t >= st.seenAt + 0.35) { st.seenAt = null; return true; } return false; };
// looks only one way: waits for the westward lanes' boulders like the skilled player but walks straight into the eastward lane
const oneWayCross = (E, run, L, i) => (L.dir ?? -1) > 0 || skilledCross(E, run, L);
const holdW = () => (E) => { steer(E.player, E.H.CROSS.x0 + 1, E.player.pos.z - 4); return { KeyW: true }; };

export async function runPushStep({ tries = 12 } = {}) {
  const E = await hillsSetup(), out = {}, problems = [], { CROSS } = E.H, B = E.body;
  const won = (E2, run) => run.done.push;
  rows(E, 'push', {
    skilled: { body: B.pusher, brain: crossBrain(skilledCross), want: 'always' },
    skilledMetal: { body: B.metal, brain: crossBrain(skilledCross), want: 'always' },
    kid: { body: B.pusher, brain: crossBrain(kidCross), want: 'mostly' },
    holdW: { body: B.pusher, brain: holdW, want: 'never' },
    oneWay: { body: B.pusher, brain: crossBrain(oneWayCross), want: 'never' },
    nonPusher: { body: B.climber, brain: holdW, want: 'never' },
    zapper: { body: B.zapper, brain: crossBrain(skilledCross), want: 'never' },
  }, { tries, secs: 45, start: CROSS.start, yaw: 0, won, keys: ['pw:wobble:hills:dig'], period: CROSS.period }, out, problems);
  return { out, problems };
}

/* ---- 3 CLIMB: the Stone Fall ---- */
// the cliff's column the player is in (0..6) and how soon a stone meets it there (the stones' closed form, the way a child sees them
// wobble and fall): the first time within `ahead` s that the stone of column c is level with you (you keep climbing at 3 b/s)
const colOf = (E, p) => Math.floor(p.pos.x) - E.H.CLIMB.x0;
function hitIn(E, run, c, p, ahead = 2.5, climbing = true) {
  const tk = run.clock('climb'), r = run.rate('climb');
  for (let s = 0; s <= ahead; s += 0.05) {
    const st = E.R.stoneOf(c, tk + s * r), y = p.pos.y + (climbing ? 3 * s : 0);
    if (st.y != null && st.y < y + p.height + 0.25 && st.y + 0.9 > y - 0.25) return s;
  }
  return Infinity;
}
// climb the cliff (walk into it); when the stone of your column will meet you within `warn` s, slide to the neighbour column that stays
// clear longest (W + A or W + D); `late` = the decision is carried out that much later (a kid)
export function climbBrainForTest(o) { return climbBrain(o); }
function climbBrain({ warn = 0.9, late = 0 } = {}) {
  return () => (E, run, t, st) => {
    const p = E.player, { CLIMB } = E.H, n = CLIMB.x1 - CLIMB.x0;
    p.yaw = 0;
    if (st.puffed) { st.puffed = false; st.target = null; st.q = []; }
    st.q ??= [];
    if (p.pos.z > CLIMB.face + 1.5 && p.onGround) { // (at the foot: walk up to the cliff in the middle column, when it is clear)
      if (hitIn(E, run, colOf(E, p), p, 1.6) < 1.6) return {};
      return { KeyW: true };
    }
    const c = colOf(E, p);
    if (st.target == null && !st.q.length && hitIn(E, run, c, p) < warn) {
      let best = null;
      // a neighbour (or the one past it) that stays clear while you slide over (0.5 s a column) and long after; the longest clear wins
      for (const d of [-1, 1, -2, 2]) {
        const k = c + d, move = Math.abs(d) * 0.5 + late;
        if (k < 0 || k > n || hitIn(E, run, c + Math.sign(d), p, move) < move) continue;
        const h = hitIn(E, run, k, p, 4);
        if (h > move + 0.4 && (!best || h - move > best.h)) best = { k, h: h - move };
      }
      if (best) st.q.push({ at: t + late, k: best.k });
    }
    while (st.q.length && st.q[0].at <= t) st.target = st.q.shift().k;
    if (st.target != null) {
      const x = CLIMB.x0 + st.target + 0.5;
      if (Math.abs(p.pos.x - x) < 0.12) st.target = null;
      else return { KeyW: true, [p.pos.x < x ? 'KeyD' : 'KeyA']: true };
    }
    return { KeyW: true };
  };
}
const straightUp = () => (E) => { E.player.yaw = 0; return { KeyW: true }; };
const flyUp = () => (E) => { E.player.yaw = 0; return { KeyW: true, Space: true }; };

export async function runClimbStep({ tries = 12 } = {}) {
  const E = await hillsSetup(), out = {}, problems = [], { CLIMB } = E.H, B = E.body;
  const won = (E2, run) => run.done.climb;
  rows(E, 'climb', {
    skilled: { body: B.climber, brain: climbBrain(), want: 'always' },
    kid: { body: B.climber, brain: climbBrain({ late: 0.35, warn: 1.25 }), want: 'mostly' },
    straightUp: { body: B.climber, brain: straightUp, want: 'never' },
    flier: { body: B.flier, brain: flyUp, want: 'never' },
    walker: { body: B.walker, brain: straightUp, want: 'never' },
    pusher: { body: B.pusher, brain: climbBrain(), want: 'never' },
  }, { tries, secs: 30, start: CLIMB.start, yaw: 0, won, keys: ['pw:wobble:hills:dig', 'pw:wobble:hills:push'], period: E.H.CLIMB_CYCLE }, out, problems);
  return { out, problems };
}

/* ---- 4 ZAP: the Swinging Fans (owner 2026-12-12: two, the first up to the Fan Ledge, the second from there over the summit) ---- */
// zap the coil (look at it, press), walk onto the grate, keep under the wind (A / D toward where it was `late` s ago); at the first wind's
// top, step east onto the ledge when the wind is near its east end (`hop`: false = never); on the ledge zap the second coil, ride its wind
// and once over the summit's top, W onto it. `follow: false` = zap and stand in the middle.
export function fanBrainForTest(o) { return fanBrain(o); }
function fanBrain({ late = 0, follow = true, zap = true, hop = true } = {}) {
  return () => (E, run, t, st) => {
    const p = E.player, { FAN, FANS, LEDGE, SUMMIT } = E.H;
    if (p.onGround || st.f == null) st.f = p.pos.y > LEDGE.top + 0.5 ? 1 : 0; // (a brain started mid-ride: the fan under it by height)
    const f = st.f ?? 0, F = FANS[f];
    if (st.puffed) { st.puffed = false; st.hopping = false; }
    if (p.onGround) st.hopping = false;
    const behind = f === 0 ? p.pos.z > F.coil[2] : p.pos.z > F.coil[2] - 0.2;
    if (!run.blowing(f) && p.onGround && (behind || f === 1)) { // (by the coil: look at it and zap)
      if (f === 1 && Math.hypot(p.pos.x - (F.coil[0] - 1), p.pos.z - (F.coil[2] + 0.5)) > 0.3) { steer(p, F.coil[0] - 1, F.coil[2] + 0.5); return { KeyW: true }; }
      if (!zap) { st.zapped = true; }
      else { lookAt(p, F.coil[0] + 0.5, F.coil[1] + 0.6, F.coil[2] + 0.5); tap(st, 4); return {}; }
    }
    p.pitch = 0;
    if (f === 0 && p.pos.z > F.coil[2] - 1.2) { steer(p, F.coil[0] + 2.5, F.coil[2] - 2); return { KeyW: true }; } // (round the coil)
    if (p.pos.z > F.z0 + 0.9 && !st.hopping) { steer(p, f === 1 ? F.x - 1.5 : F.x, F.z0 + 0.6); return { KeyW: true }; }
    p.yaw = 0;
    if (p.pos.y > SUMMIT.top + 1.3) return { KeyW: true };
    if (follow !== true) { const at = typeof follow === 'number' ? follow : null; return at == null || Math.abs(p.pos.x - at) < 0.15 ? {} : { [at > p.pos.x ? 'KeyD' : 'KeyA']: true }; }
    st.seen ??= [];
    st.seen.push([t, run.windNow(f)]);
    while (st.seen.length > 1 && st.seen[1][0] <= t - late) st.seen.shift();
    const x = f === 1 && p.onGround ? Math.max(LEDGE.x0 + 0.6, Math.min(LEDGE.x1 + 0.4, st.seen[0][1])) : st.seen[0][1], d = x - p.pos.x; // (on the ledge: never off its edge)
    // the hop: high in the first wind and it is near its east end (as seen) = step east onto the ledge
    if (f === 0 && hop && (st.hopping || (!p.onGround && p.pos.y > LEDGE.top + 0.9 && x > F.x + F.amp - 1.2))) { st.hopping = true; return { KeyD: true }; }
    return Math.abs(d) < 0.15 ? {} : { [d > 0 ? 'KeyD' : 'KeyA']: true };
  };
}
const flyAtSummit = () => (E) => { const p = E.player, { FAN } = E.H; steer(p, FAN.x, FAN.z0 - 3); return { KeyW: true, Space: true }; };

export async function runZapStep({ tries = 12 } = {}) {
  const E = await hillsSetup(), out = {}, problems = [], { FAN } = E.H, B = E.body;
  const won = (E2, run) => run.done.zap;
  rows(E, 'zap', {
    skilled: { body: B.zapper, brain: fanBrain(), want: 'always' },
    skilledMetal: { body: B.metal, brain: fanBrain(), want: 'always' },
    kid: { body: B.zapper, brain: fanBrain({ late: 0.35 }), want: 'mostly' },
    standStill: { body: B.zapper, brain: fanBrain({ follow: false }), want: 'never' },
    standAtEnd: { body: B.zapper, brain: fanBrain({ follow: FAN.x + FAN.amp }), want: 'never' },
    noHop: { body: B.zapper, brain: fanBrain({ hop: false }), want: 'never' },
    nonZapper: { body: B.climber, brain: fanBrain(), want: 'never' },
    flier: { body: B.flier, brain: flyAtSummit, want: 'never' },
  }, { tries, secs: 45, start: FAN.start, yaw: 0, won, keys: ['pw:wobble:hills:dig', 'pw:wobble:hills:push', 'pw:wobble:hills:climb'], period: 4 * FAN.amp / FAN.speed }, out, problems);
  return { out, problems };
}

// the model players, for the browser spec: BRAINS.<name>(...) -> brain(E, run, t, st), E = { player, H: bumpyhills.js, R: hillsrun.js }
export const BRAINS = { slide: () => slideBrain(skilledGo)(), slideKid: () => slideBrain(kidGo)(), mash: mashBrain, cross: () => crossBrain(skilledCross)(), holdW, climb: o => climbBrain(o)(), straightUp, fan: o => fanBrain(o)() };

if (typeof process !== 'undefined' && import.meta.url === `file://${process.argv[1]}`) {
  const { WAYS_HELP } = await import('../src/wayshelp.js');
  if (process.env.PC_DIFFICULTY) console.log(`level: ${(await import('../src/difficulty.js')).setDifficulty(process.env.PC_DIFFICULTY).label}`);
  if (process.env.HILLS_KIND === 'max') { WAYS_HELP.misses = true; WAYS_HELP.start = 6; console.log('kind help: the most from the first try'); } else WAYS_HELP.misses = false;
  const which = (process.env.HILLS_STEPS || 'dig,push,climb,zap').split(','), runs = { dig: runDigStep, push: runPushStep, climb: runClimbStep, zap: runZapStep }, problems = [];
  for (const w of which) { const a = await runs[w](); for (const [k, v] of Object.entries(a.out)) console.log(k.padEnd(26), JSON.stringify(v)); problems.push(...a.problems); }
  if (problems.length) { console.log('PROBLEMS:\n' + problems.join('\n')); process.exit(1); }
  console.log('ok');
}
