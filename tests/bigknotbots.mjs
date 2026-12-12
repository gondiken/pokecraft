// The Big Knot (src/bigknot.js, 2026-12-12): model players for the journey's steps with the REAL Player and the real shared ability runs
// (wayland.js Trials: sneaksense.js, liftrewind.js, zapsprint.js and bigknotrun.js) in Node, at 60 and 20 fps, each try at another moment
// of the step's clocks:
//   gate    shut (hedge) until the three big knots are free; real W into it never gets through; open after
//   sense   a Mind / Sound creature that echoes, remembers and paces itself always (the Echo Path's own model player, turned a quarter
//           round: the stones run south); one echo and straight on, straight on, a climber, a flier (the ink pulls it down) never
//   rewind  a rewinder who turns back the gate ahead and walks only when it will stay up long enough always (a kid 0.35 s late mostly);
//           walking straight in, a non-rewinder never
//   up      a climber walks into the crag and climbs it; a zapper zaps the fan's coil and rides its wind up; a walker, a flier never
//   node tests/bigknotbots.mjs   (exit 1 on a problem; KNOT_STEPS=gate,sense,rewind,up, KNOT_ROWS=..., KNOT_TRIES=n)
import { hushBrain } from './sneaksensebrains.mjs';
const RIDE = { // riding.js RIDE
  land: { kind: 'land', speed: 7.0, sprint: 9.5, jump: 11.2 },
  water: { kind: 'water', speed: 4.3, sprint: 6.2, jump: 8.6, landSlow: 0.5 },
  sky: { kind: 'sky', speed: 7.5, climb: 5, sink: 4, cap: 6, glide: 6, drift: 1.2 },
};
const ENV = typeof process === 'undefined' ? {} : process.env, TRIES = +(ENV.KNOT_TRIES || 8);
const GATE_KEYS = ['pw:wobble:patch27', 'pw:wobble:patch32', 'pw:wobble:patch35'];

export async function knotSetup() {
  const E = await (await import('./wobblenode.mjs')).wobbleEnv();
  E.w.setLive = (x, y, z, id) => { if (E.w.inBounds(x, y, z)) E.w.data[E.w.index(x, y, z)] = id; };
  E.K = await import('../src/bigknot.js'); E.TH = await import('../src/things.js'); E.SS = await import('../src/sneaksense.js');
  E.C = await import('../src/creatureways.js'); E.S = await import('../src/species.js'); E.WH = await import('../src/wayshelp.js');
  const body = id => E.C.bodyOf(id, E.S.SPECIES[id]);
  E.body = { mind: body('thinkit'), sound: body(Object.keys(E.S.SPECIES).find(k => E.S.SPECIES[k].type === 'sound' && !E.S.SPECIES[k].legendary)), climber: body('sproutle'),
    zapper: body('ampup'), rewinder: body('flipsand'), walker: body('blazehound'), flier: body('scalewing') };
  return E;
}
const steer = (p, x, z) => { p.yaw = Math.atan2(-(x - p.pos.x), -(z - p.pos.z)); };
const near = (p, x, z, r = 0.25) => Math.hypot(p.pos.x - x, p.pos.z - z) < r;

// one try: every run as built, the saved keys `keys` (the gate open), the clocks at `phase`
export function play(E, { body, start, yaw = 0, phase = 0, fps, secs, brain, won, keys = [] }) {
  const { player: p, w, C } = E, T = w.trials;
  p.carry = null; p.glide = null; p.ride = null; p.climbing = false; p.keys = {}; p.joy = null; p.diving = false; p.kick = null; p.dash = 0; p.dashDir = null; p.pitch = 0;
  p.be = body ? { ...body, slip: false } : null;
  for (const R of [T.sneaksense, T.zapsprint, T.liftrewind, T.knot]) { R.help = new E.WH.WaysHelp(); R.reset?.(); R.events = []; R.log = []; R.counts = {}; }
  T.knot.applied = null; T.knot.done = Object.fromEntries(E.K.STEPS.map(s => [s, false])); T.knot.keys([...GATE_KEYS, ...keys]); T.knot.events = [];
  T.liftrewind.t = phase; T.zapsprint.t = phase; T.knot.t = phase; T.sneaksense.t = phase;
  for (const m of T.zapsprint.machines) m.c = 0;
  p.pos.set(...start); p.vel.set(0, 0, 0); p.yaw = yaw;
  if (body) C.bodyStep(p, w, body, RIDE);
  T.knot.step(p, 0); T.knot.log = []; T.knot.counts = {};
  const dt = 1 / fps;
  const out = { won: false, t: 0, misses: 0, events: {} }, st = { dt };
  for (let t = 0; t < secs; t += dt) {
    const k = brain(E, t, st) || {};
    p.keys = k;
    p.update(dt);
    if (st.press) { st.press = false; press(E, p); }
    for (const e of T.step(p, dt)) { out.events[e.kind] = (out.events[e.kind] ?? 0) + 1; if (e.kind === 'puffed') { out.misses++; st.puffed = true; } }
    if (body) C.bodyStep(p, w, body, RIDE);
    if (won(E)) { out.won = true; out.t = +t.toFixed(2); break; }
  }
  p.joy = null;
  return out;
}
function press(E, p) {
  const T = E.w.trials, ab = p.be?.abilities ?? [];
  const a = E.TH.aimedThing(E.w, p, ab);
  if (a?.kind === 'coil') { T.zapsprint.zap(a.cell, ab); return; }
  T.liftrewind.use(p, ab);
}
function rows(E, name, list, { tries, secs, start, yaw, won, keys, period }, out, problems) {
  for (const [row, r] of Object.entries(list).filter(([n]) => !ENV.KNOT_ROWS || ENV.KNOT_ROWS.split(',').includes(n))) for (const fps of [60, 20]) {
    let wins = 0, times = [], misses = 0;
    for (let i = 0; i < tries; i++) {
      const res = play(E, { body: r.body, start: r.start ? r.start(i) : start, yaw: r.yaw ?? yaw, phase: i * period / tries + 0.013, fps, secs: r.secs ?? secs, brain: r.brain(i), won, keys: r.keys ?? keys });
      if (res.won) { wins++; times.push(res.t); }
      misses += res.misses;
    }
    out[`${name}:${row}@${fps}`] = { wins, of: tries, median: times.sort((a, b) => a - b)[times.length >> 1] ?? null, misses };
    if (r.want === 'never' && wins) problems.push(`${name}: ${row} at ${fps} fps won ${wins}/${tries}`);
    if (r.want === 'always' && wins < tries) problems.push(`${name}: ${row} at ${fps} fps won only ${wins}/${tries}`);
    if (r.want === 'mostly' && wins < tries * 2 / 3) problems.push(`${name}: ${row} at ${fps} fps won only ${wins}/${tries} (want most)`);
  }
}

/* ---- 0 the Thorn Gate ---- */
export async function runGate() {
  const E = await knotSetup(), out = {}, problems = [], K = E.K, G = K.GATE, T = E.w.trials, p = E.player;
  const walk = keys => {
    T.knot.keys(keys);
    p.be = { ...E.body.climber, slip: false }; p.carry = null; p.ride = null; p.climbing = false;
    p.pos.set(G.x0 - 3.5, 11, (G.z0 + G.z1 + 1) / 2); p.vel.set(0, 0, 0); p.yaw = -Math.PI / 2;
    for (let t = 0; t < 5; t += 1 / 60) { p.keys = { KeyW: true }; p.update(1 / 60); T.step(p, 1 / 60); E.C.bodyStep(p, E.w, p.be, RIDE); }
    return +p.pos.x.toFixed(1);
  };
  out.shut = walk(GATE_KEYS.slice(0, 2)); out.open = walk(GATE_KEYS);
  if (out.shut > G.x0) problems.push(`gate: with two big knots free real W got through to x ${out.shut}`);
  if (out.open < G.x1 + 2) problems.push(`gate: open, real W stopped at x ${out.open}`);
  return { out, problems };
}

/* ---- 1 SENSE: the hidden stones over the Ink Pit (the Echo Path's model player, the world turned a quarter round the lift cell) ---- */
export function turnedBrain(E, kind, i, id = 'knotsense') {
  const Bdef = E.w.sneaksense.bridges.find(b => b.id === id), [lx, lz] = Bdef.lift, cx = lx + 0.5, cz = lz + 0.5;
  // turn 1: unturned (east) -> world (south): world = c + R(u - c), R(a, b) = (-b, a); so u = c + (z - cz, cx - x)
  const P = (x, z) => [cx + (z - cz), cz + (cx - x)];
  const S = s => ({ ...s, x: s.z - lz + lx, z: lx + lz - 1 - s.x }); // (a world stone's north-west cell -> the unturned one)
  const u = { ...Bdef, turn: 0, landing: E.SS.landingOf({ ...Bdef, turn: 0 }), islet: E.SS.isletOf({ ...Bdef, turn: 0 }) };
  const inner = hushBrain(u, kind, i);
  return (E2, t, st) => {
    const p = E2.player, R = E2.w.trials.sneaksense, B0 = R.bridges.find(q => q.b.id === Bdef.id);
    const [ux, uz] = P(p.pos.x, p.pos.z);
    const fp = { pos: { x: ux, y: p.pos.y, z: uz }, be: p.be, carry: p.carry, get yaw() { return p.yaw + Math.PI / 2; }, set yaw(v) { p.yaw = v - Math.PI / 2; } };
    if (st.mapSeed !== B0.seed) { st.mapSeed = B0.seed; st.map = new Map(B0.stones.map(s => [s, S(s)])); }
    const ms = s => st.map.get(s) ?? S(s);
    const fakeB0 = { b: u, seed: B0.seed, stones: B0.stones.map(ms), dropT: B0.dropT, on: B0.on };
    const fakeR = { bridges: [fakeB0], shown: () => R.shown().filter(o => o.b === Bdef.id).map(o => ({ ...o, s: ms(o.s) })), doEcho: (_, ab) => R.doEcho(p, ab), canEcho: ab => R.canEcho(ab), get echo() { return R.echo; }, get t() { return R.t; }, counts: R.counts };
    return inner({ player: fp, SS: { ...E2.SS, TOP: E2.K.KNOT_BASE } }, { sneaksense: fakeR }, t, st);
  };
}
export async function runSense({ tries = TRIES } = {}) {
  const E = await knotSetup(), out = {}, problems = [], B = E.body, K = E.K;
  const won = E2 => E2.w.trials.knot.done.sense;
  const lay = (kind) => (i) => (E2, t, st) => { if (!st.laid) { st.laid = true; const R = E2.w.trials.sneaksense; R.lay(R.bridges.find(q => q.b.id === 'knotsense'), i * 5 + 3); } return turnedBrain(E2, kind, i)(E2, t, st); };
  const flyAcross = () => (E2) => { const p = E2.player; steer(p, 277.5, 285); return { KeyW: true, Space: true }; };
  rows(E, 'sense', {
    skilled: { body: B.mind, brain: lay('skilled'), want: 'always' },
    sound: { body: B.sound, brain: lay('skilled'), want: 'always' },
    kid: { body: B.mind, brain: lay('kid'), want: 'report' },
    naive: { body: B.mind, brain: lay('naive'), want: 'never' },
    straight: { body: B.mind, brain: lay('straight'), want: 'never' },
    climber: { body: B.climber, brain: lay('guess'), want: 'never' },
    flier: { body: B.flier, brain: lay('guess'), want: 'never' },
    flyAcross: { body: B.flier, brain: flyAcross, want: 'never', start: () => [277.5, 11, 244.5] },
  }, { tries, secs: 45, start: [277.5, K.KNOT_BASE + 1, 249.5], yaw: Math.PI, won, period: 1 }, out, problems);
  return { out, problems };
}

/* ---- 2 REWIND: the Thorn Gates (Toytown's tunnel brain, here) ---- */
export function archBrain({ wait = true, late = 0, rush = false, margin = 0 } = {}) {
  return () => (E, t, st) => {
    const p = E.player, R = E.w.trials.liftrewind, G = R.groups.find(q => q.g.id === 'knotarch'), A = E.K.ARCH, zm = A.z0 + 1;
    if (st.puffed) { st.puffed = false; st.go = null; }
    const tc = R.tOf(G.things[0]);
    const ahead = G.things.filter(C => C.c.box.x0 + 0.5 < p.pos.x - 0.1).sort((a, b) => b.c.box.x0 - a.c.box.x0);
    const C = ahead[0];
    if (!C) { steer(p, A.x0 - 3, zm); return { KeyW: true }; }
    const gx = C.c.box.x0 + 0.5;
    if (C.state === 'down' || C.state === 'replay') {
      if (C.state === 'down' && R.canRewind(C)) { const D = C.c.dial; p.lookAt({ x: D.x, y: D.y, z: D.z }); if (!st.cool || t > st.cool) { st.press = true; st.cool = t + 0.2; } }
      st.go = null;
      return rush || p.pos.x > gx + 2.2 ? { KeyW: true } : {};
    }
    if (C.state === 'armed' || rush) { p.yaw = Math.PI / 2; p.pitch = 0; return { KeyW: true }; }
    const need = (p.pos.x - gx + 1.4) / 6.0 + 0.25 + margin, left = C.due - tc - late;
    if (!wait) { st.go ??= t + late; if (t >= st.go) { p.yaw = Math.PI / 2; p.pitch = 0; return { KeyW: true }; } return {}; }
    if (left > need || p.pos.x < gx + 0.9) { p.yaw = Math.PI / 2; p.pitch = 0; return { KeyW: true }; }
    return p.pos.x > gx + 2.2 ? { KeyW: true } : {};
  };
}
const straightWest = () => (E) => { E.player.yaw = Math.PI / 2; E.player.pitch = 0; return { KeyW: true }; };
export async function runRewind({ tries = TRIES } = {}) {
  const E = await knotSetup(), out = {}, problems = [], B = E.body, K = E.K, A = K.ARCH;
  const won = E2 => E2.w.trials.knot.done.rewind;
  rows(E, 'rewind', {
    skilled: { body: B.rewinder, brain: archBrain(), want: 'always' },
    kid: { body: B.rewinder, brain: archBrain({ late: 0.35, margin: 0.3 }), want: 'mostly' },
    hasty: { body: B.rewinder, brain: archBrain({ wait: false, late: 0.35 }), want: 'report' },
    straight: { body: B.rewinder, brain: straightWest, want: 'never' },
    nonRewinder: { body: B.zapper, brain: archBrain(), want: 'never' },
  }, { tries, secs: 60, start: [A.back[0], 11, A.back[2]], yaw: A.back[3], won, period: 3, keys: [K.knotKey('sense')] }, out, problems);
  return { out, problems };
}

/* ---- 3 UP: the crag and the fan to the Nest ---- */
const onNest = E => E.w.trials.knot.done.up;
export const climbBrain = () => () => (E2) => { const p = E2.player, C = E2.K.CRAG; steer(p, C.x0 + 1.5, C.z0 + 1.5); return { KeyW: true }; };
export const fanBrain = () => () => (E2, t, st) => {
  const p = E2.player, K = E2.K, F = K.FAN, [cx, cy, cz] = F.coil, M = E2.w.trials.zapsprint.machine('knotfan');
  if (!st.zapped) {
    if (!near(p, cx + 1.5, cz + 0.5, 0.3)) { steer(p, cx + 1.5, cz + 0.5); return { KeyW: true }; }
    p.lookAt({ x: cx + 0.5, y: cy + 0.5, z: cz + 0.5 }); if (!st.cool || t > st.cool) { st.press = true; st.cool = t + 0.5; }
    if (M.c > 0) st.zapped = true; else if (t > 3) st.zapped = 'gave up';
    return {};
  }
  if (p.pos.y < K.YARDS.nest.floor + 1.2) { // (round the coil from the south, onto the grate)
    if (!st.lane && !near(p, F.x[0] + 1, F.z[1] + 1.6, 0.3)) { steer(p, F.x[0] + 1, F.z[1] + 1.6); return { KeyW: true }; }
    st.lane = true; steer(p, F.x[0] + 1, F.z[0] + 1); return near(p, F.x[0] + 1, F.z[0] + 1, 0.3) ? {} : { KeyW: true };
  }
  steer(p, F.x[0] + 1, K.YARDS.nest.z1 - 3); return { KeyW: true };
};
export async function runUp({ tries = 2 } = {}) {
  const E = await knotSetup(), out = {}, problems = [], B = E.body, K = E.K, C = K.CRAG;
  rows(E, 'up', {
    climber: { body: B.climber, brain: climbBrain(), want: 'always' },
    zapper: { body: B.zapper, brain: fanBrain(), want: 'always' },
    walker: { body: B.walker, brain: climbBrain(), want: 'never' },
    walkerFan: { body: B.walker, brain: fanBrain(), want: 'never' },
    climbWall: { body: B.climber, brain: () => (E2) => { const p = E2.player; steer(p, 240.5, 280); return { KeyW: true }; }, want: 'never', start: () => [240.5, 11, 290.5] },
    flier: { body: B.flier, brain: () => (E2) => { const p = E2.player; steer(p, C.x0 + 1.5, 275); return { KeyW: true, Space: true }; }, want: 'never' },
  }, { tries, secs: 25, start: [C.x0 + 1.5, 11, C.z1 + 4.5], yaw: 0, won: onNest, period: 1, keys: ['sense', 'rewind'].map(K.knotKey) }, out, problems);
  return { out, problems };
}

export const STEP_RUNS = { gate: runGate, sense: runSense, rewind: runRewind, up: runUp };
if (typeof process !== 'undefined' && import.meta.url === `file://${process.argv[1]}`) {
  const which = (ENV.KNOT_STEPS || 'gate,sense,rewind,up').split(',');
  let bad = 0;
  for (const s of which) {
    const { out, problems } = await STEP_RUNS[s]();
    console.log(s, JSON.stringify(out, null, 1));
    for (const q of problems) { console.log('PROBLEM', q); bad++; }
  }
  process.exit(bad ? 1 : 0);
}
