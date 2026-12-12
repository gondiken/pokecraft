// Windy Heights (src/windyheights.js, 2026-12-11): model players for the journey's steps with the REAL Player and the real shared ability
// runs (wayland.js Trials: zapsprint.js, sneaksense.js, liftrewind.js and windyrun.js) in Node, at 60 and 20 fps, each try at another
// moment of the step's clocks:
//   up      a climber walks into the crag and climbs it; a zapper zaps the fan's coil and rides its wind up; a walker, a flier never
//   sense   a Mind / Sound creature that echoes, remembers and paces itself always (the Echo Path's own model player, turned round: the
//           steps run west); one echo and straight on, straight on, a creature without Sense never
//   sprint  a sprinter who jumps each hurdle at the right moment always; never jumping, bunny-hopping, a runner, a flier never
//   lift    a lifter who carries the arrow to the window, waits for a gap between the sails and goes through always (a kid 0.4 s late
//           mostly); dragging it straight in, a non-lifter never
//   fly     a flier who keeps inside the snaking ribbon always (a kid that follows it 0.3 s late mostly); flying straight across, a flier
//           before the arrow is back, a walker never
//   node tests/windybots.mjs   (exit 1 on a problem; WINDY_STEPS=up,sense,sprint,lift,fly, WINDY_ROWS=..., WINDY_TRIES=n)
import { hushBrain } from './sneaksensebrains.mjs';
const RIDE = { // riding.js RIDE
  land: { kind: 'land', speed: 7.0, sprint: 9.5, jump: 11.2 },
  water: { kind: 'water', speed: 4.3, sprint: 6.2, jump: 8.6, landSlow: 0.5 },
  sky: { kind: 'sky', speed: 7.5, climb: 5, sink: 4, cap: 6, glide: 6, drift: 1.2 },
};
const ENV = typeof process === 'undefined' ? {} : process.env, TRIES = +(ENV.WINDY_TRIES || 8);

export async function windySetup() {
  const E = await (await import('./wobblenode.mjs')).wobbleEnv();
  E.w.setLive = (x, y, z, id) => { if (E.w.inBounds(x, y, z)) E.w.data[E.w.index(x, y, z)] = id; };
  E.H = await import('../src/windyheights.js'); E.TH = await import('../src/things.js'); E.SS = await import('../src/sneaksense.js');
  E.C = await import('../src/creatureways.js'); E.S = await import('../src/species.js'); E.WH = await import('../src/wayshelp.js');
  E.Z = await import('../src/zapsprint.js');
  E.hurdlePlan = (await import('./waysbots.mjs')).hurdlePlan;
  const body = id => E.C.bodyOf(id, E.S.SPECIES[id]);
  E.body = { mind: body('thinkit'), sound: body(Object.keys(E.S.SPECIES).find(k => E.S.SPECIES[k].type === 'sound' && !E.S.SPECIES[k].legendary)), climber: body('sproutle'),
    zapper: body('ampup'), sprinter: body('vroomlet'), walker: body('blazehound'), flier: body('scalewing'), lifter: body('thinkit') };
  return E;
}
const steer = (p, x, z) => { p.yaw = Math.atan2(-(x - p.pos.x), -(z - p.pos.z)); };
const near = (p, x, z, r = 0.25) => Math.hypot(p.pos.x - x, p.pos.z - z) < r;

// one try: every run as built, the saved steps `keys`, the clocks at `phase`
export function play(E, { body, start, yaw = 0, phase = 0, fps, secs, brain, won, keys = [] }) {
  const { player: p, w, C, H } = E, T = w.trials;
  p.carry = null; p.glide = null; p.ride = null; p.climbing = false; p.keys = {}; p.joy = null; p.diving = false; p.kick = null; p.dash = 0; p.dashDir = null; p.pitch = 0;
  p.be = body ? { ...body, slip: false } : null;
  for (const R of [T.sneaksense, T.zapsprint, T.liftrewind, T.windy]) { R.help = new E.WH.WaysHelp(); R.reset?.(); R.events = []; R.log = []; R.counts = {}; }
  T.windy.applied = null; T.windy.done = Object.fromEntries(H.STEPS.map(s => [s, false])); T.windy.walked = null; T.windy.keys(keys); T.windy.reset();
  T.liftrewind.t = phase; T.zapsprint.t = phase; T.windy.t = phase; T.sneaksense.t = phase;
  for (const m of T.zapsprint.machines) m.c = 0;
  p.pos.set(...start); p.vel.set(0, 0, 0); p.yaw = yaw;
  if (body) C.bodyStep(p, w, body, RIDE);
  T.windy.step(p, 0); T.windy.log = []; T.windy.counts = {};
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
  for (const [row, r] of Object.entries(list).filter(([n]) => !ENV.WINDY_ROWS || ENV.WINDY_ROWS.split(',').includes(n))) for (const fps of [60, 20]) {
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
const onCrag = E => { const q = E.player.pos, C = E.H.CRAG; return q.y >= E.H.WTOP + 0.9 && q.x >= C.x0 && q.x < C.x1 + 1 && q.z >= C.z0 && q.z < C.z1 + 1; };

/* ---- 0 UP: the Windy Crag ---- */
export const climbBrain = () => () => (E2) => { const p = E2.player, C = E2.H.CRAG; steer(p, C.x0 + 1.5, C.z0 + 1.5); return { KeyW: true }; };
// zap the coil, then stand in the wind and walk onto the top once high enough
export const fanBrain = () => () => (E2, t, st) => {
    const p = E2.player, H = E2.H, C = H.CRAG, F = H.FAN, [cx, cy, cz] = F.coil, M = E2.w.trials.zapsprint.machine('windfan');
    if (!st.zapped) {
      if (!near(p, cx + 1.5, cz + 0.5, 0.3)) { steer(p, cx + 1.5, cz + 0.5); return { KeyW: true }; }
      p.lookAt({ x: cx + 0.5, y: cy + 0.5, z: cz + 0.5 }); if (!st.cool || t > st.cool) { st.press = true; st.cool = t + 0.5; }
      if (M.c > 0) st.zapped = true; else if (t > 3) st.zapped = 'gave up';
      return {};
    }
    if (p.pos.y < H.WTOP + 1.2) { // (round the coil from the south, onto the grate)
      if (!st.lane && !near(p, F.x[0] + 1, F.z[1] + 1.6, 0.3)) { steer(p, F.x[0] + 1, F.z[1] + 1.6); return { KeyW: true }; }
      st.lane = true; steer(p, F.x[0] + 1, F.z[0] + 1); return near(p, F.x[0] + 1, F.z[0] + 1, 0.3) ? {} : { KeyW: true };
    }
    steer(p, C.x0 + 1.5, C.z0 + 1.5); return { KeyW: true };
  };
export async function runUp({ tries = TRIES } = {}) {
  const E = await windySetup(), out = {}, problems = [], B = E.body, H = E.H, C = H.CRAG;
  const climb = climbBrain, fan = fanBrain;
  rows(E, 'up', {
    climber: { body: B.climber, brain: climb(), want: 'always' },
    zapper: { body: B.zapper, brain: fan(), want: 'always' },
    walker: { body: B.walker, brain: climb(), want: 'never' },
    walkerFan: { body: B.walker, brain: fan(), want: 'never' },
    flier: { body: B.flier, brain: () => (E2) => { const p = E2.player; steer(p, C.x0 + 1.5, C.z0 + 1.5); return { KeyW: true, Space: true }; }, want: 'never' },
  }, { tries: 2, secs: 20, start: [C.x0 + 1.5, 11, C.z1 + 4.5], yaw: 0, won: onCrag, period: 1 }, out, problems);
  return { out, problems };
}

/* ---- 1 SENSE: the hidden steps (the Echo Path's model player, the world turned round the steps' lift cell) ---- */
export function turnedBrain(E, kind, i) {
  const H = E.H, Bdef = E.w.sneaksense.bridges.find(b => b.id === 'windsense'), [lx, lz] = Bdef.lift;
  const P = (x, z) => [2 * lx + 1 - x, 2 * lz + 1 - z], S = s => ({ ...s, x: 2 * lx - 1 - s.x, z: 2 * lz - 1 - s.z });
  const u = { ...Bdef, turn: 0, landing: E.SS.landingOf({ ...Bdef, turn: 0 }), islet: E.SS.isletOf({ ...Bdef, turn: 0 }) };
  const inner = hushBrain(u, kind, i);
  return (E2, t, st) => {
    const p = E2.player, R = E2.w.trials.sneaksense, B0 = R.bridges.find(q => q.b.id === Bdef.id);
    const [ux, uz] = P(p.pos.x, p.pos.z);
    const fp = { pos: { x: ux, y: p.pos.y, z: uz }, be: p.be, carry: p.carry, get yaw() { return p.yaw - Math.PI; }, set yaw(v) { p.yaw = v + Math.PI; } };
    if (st.mapSeed !== B0.seed) { st.mapSeed = B0.seed; st.map = new Map(B0.stones.map(s => [s, S(s)])); }
    const ms = s => st.map.get(s) ?? S(s);
    const fakeB0 = { b: u, seed: B0.seed, stones: B0.stones.map(ms), dropT: B0.dropT, on: B0.on };
    const fakeR = { bridges: [fakeB0], shown: () => R.shown().filter(o => o.b === Bdef.id).map(o => ({ ...o, s: ms(o.s) })), doEcho: (_, ab) => R.doEcho(p, ab), canEcho: ab => R.canEcho(ab), get echo() { return R.echo; }, get t() { return R.t; }, counts: R.counts };
    return inner({ player: fp, SS: { ...E2.SS, TOP: H.WTOP } }, { sneaksense: fakeR }, t, st);
  };
}
export async function runSense({ tries = TRIES } = {}) {
  const E = await windySetup(), out = {}, problems = [], B = E.body, H = E.H, C = H.CRAG;
  const won = E2 => E2.w.trials.windy.done.sense;
  const lay = (kind) => (i) => (E2, t, st) => { if (!st.laid) { st.laid = true; const R = E2.w.trials.sneaksense; R.lay(R.bridges.find(q => q.b.id === 'windsense'), i * 5 + 3); } return turnedBrain(E2, kind, i)(E2, t, st); };
  rows(E, 'sense', {
    skilled: { body: B.mind, brain: lay('skilled'), want: 'always' },
    sound: { body: B.sound, brain: lay('skilled'), want: 'always' },
    kid: { body: B.mind, brain: lay('kid'), want: 'report' },
    naive: { body: B.mind, brain: lay('naive'), want: 'never' },
    straight: { body: B.mind, brain: lay('straight'), want: 'never' },
    climber: { body: B.climber, brain: lay('guess'), want: 'never' },
    flier: { body: B.flier, brain: lay('guess'), want: 'never' },
  }, { tries, secs: 40, start: [C.x0 + 1.5, H.WTOP + 1, C.z0 + 1.5], yaw: Math.PI / 2, won, period: 1 }, out, problems);
  return { out, problems };
}

/* ---- 2 SPRINT: the tumbling bridge ---- */
export const sprintBrain = kind => () => (E2, t, st) => {
  const p = E2.player, T = E2.H.TUMBLE, hs = T.hurdles.map(i => T.from[0] + i); steer(p, 300, T.from[1] + 0.5);
  if (kind === 'noJump') return { KeyW: true, ShiftLeft: true };
  if (kind === 'hop' || kind === 'flier') return { KeyW: true, ShiftLeft: true, Space: true };
  if (kind === 'kid') { const d = hs.map(h => h - p.halfW - p.pos.x).filter(d => d > 0).sort((a, b) => a - b)[0]; return { KeyW: true, ShiftLeft: true, Space: p.onGround && d != null && d < 4.5 }; } // (jumps a few blocks before each hurdle)
  const v = (p.ride?.sprint ?? 6.2) * (p.be?.sprint ? E2.Z.SPRINT.k : 1), plan = st.plan ??= E2.hurdlePlan(hs, v, p.halfW);
  return { KeyW: true, ShiftLeft: true, Space: p.onGround && p.pos.x > T.from[0] - 1 && plan.decide(p.pos.x, v * st.dt * 1.02) };
};
export async function runSprint({ tries = TRIES } = {}) {
  const E = await windySetup(), out = {}, problems = [], B = E.body, H = E.H, T = H.TUMBLE;
  const won = E2 => E2.w.trials.windy.done.sprint;
  const brain = sprintBrain;
  rows(E, 'sprint', {
    skilled: { body: B.sprinter, brain: brain('skilled'), want: 'always' },
    noJump: { body: B.sprinter, brain: brain('noJump'), want: 'never' },
    hop: { body: B.sprinter, brain: brain('hop'), want: 'never', start: i => [T.back[0] + i * 1.1 - 3, 39, T.back[1]] }, // (a bunny-hopper starts at different places: every phase of its hops)
    kid: { body: B.sprinter, brain: brain('kid'), want: 'report' },
    runner: { body: B.walker, brain: brain('skilled'), want: 'never' },
    flier: { body: B.flier, brain: brain('flier'), want: 'never' },
  }, { tries: 6, secs: 12, start: [T.back[0], H.WTOP + 1, T.back[1]], yaw: T.back[2], won, period: 1, keys: [H.windyKey('sense')] }, out, problems);
  return { out, problems };
}

/* ---- 3 LIFT: the arrow through the windmill ---- */
export function vaneBrain({ waits = true, late = 0.1 } = {}) {
  return () => (E, t, st) => {
    const p = E.player, R = E.w.trials.liftrewind, S = R.stones.find(q => q.s.id === 'windvane'), V = E.H.VANE;
    if (!near(p, V.stand[0], V.stand[1], 0.3) && S.state !== 'held') { steer(p, V.stand[0], V.stand[1]); return { KeyW: true }; }
    if (S.state === 'rest') { p.lookAt(S.pos); if (!st.cool || t > st.cool) { st.press = true; st.cool = t + 0.4; } st.phase = 0; return {}; }
    if (S.state !== 'held') return {};
    const off = S.off ?? { x: 0, y: 0, z: 0 }, aim = q => {
      const dx = q.x - S.pos.x, dy = q.y - S.pos.y, dz = q.z - S.pos.z, L = Math.hypot(dx, dy, dz), k = L > 1 ? 1 / L : 1;
      p.lookAt({ x: S.pos.x + dx * k - off.x, y: S.pos.y + dy * k - off.y, z: S.pos.z + dz * k - off.z });
    };
    const y = V.hub.y - 1.6, wait = { x: V.hub.x - 1.25, y, z: V.hub.z }, cup = { x: V.cup[0] + 0.5, z: V.cup[1] + 0.5 };
    st.phase ??= 0;
    if (st.phase === 0) { aim(wait); if (Math.hypot(S.pos.x - wait.x, S.pos.y - wait.y, S.pos.z - wait.z) < 0.12) st.phase = 1; return {}; }
    if (st.phase === 1) { // a sail has just passed under the hub: go now (the next comes a quarter turn later)
      const q = V.period / V.sails, h = ((((R.stoneClock(S) - V.phase) / V.period * V.sails) % 1) + 1) % 1 * q; // (time since a sail pointed straight down)
      const clear = h > late && h < late + 0.2;
      aim(wait); if (!waits || clear) st.phase = 2; return {};
    }
    aim({ x: cup.x, y, z: cup.z });
    if (Math.abs(S.pos.x - cup.x) < 0.1) { st.press = true; st.phase = 3; } // (Drop!)
    return {};
  };
}
export async function runLift({ tries = TRIES } = {}) {
  const E = await windySetup(), out = {}, problems = [], B = E.body, H = E.H, V = H.VANE;
  const won = E2 => E2.w.trials.windy.done.lift;
  rows(E, 'lift', {
    skilled: { body: B.lifter, brain: vaneBrain(), want: 'always' },
    kid: { body: B.lifter, brain: vaneBrain({ late: 0.4 }), want: 'mostly' },
    straight: { body: B.lifter, brain: vaneBrain({ waits: false }), want: 'never' },
    nonLifter: { body: B.zapper, brain: vaneBrain(), want: 'never' },
  }, { tries, secs: 30, start: [V.stand[0], H.WTOP + 1, V.stand[1]], yaw: 0, won, period: V.period, keys: ['sense', 'sprint'].map(H.windyKey) }, out, problems);
  return { out, problems };
}

/* ---- 4 FLY: ride the ribbon ---- */
// `keys`: steering with the look and W only (full speed: what a desktop player does), aiming a little ahead along the ribbon
export function ribbonBrain({ follow = true, late = 0, fwd = 1.2, keys = false, lead = 2.2 } = {}) {
  return () => (E, t, st) => {
    const p = E.player, R = E.w.trials.windy, H = E.H, RB = H.RIBBON, sp = p.ride?.speed ?? 7.5;
    if (keys) {
      if (p.pos.z >= RB.z1 + 1.5) { p.yaw = Math.PI; return { KeyW: true }; }
      const ct = R.clock - late, z = Math.max(RB.z0, p.pos.z);
      if (p.pos.z < RB.z0 - 0.2 && Math.abs(H.ribbonX(ct, RB.z0) - p.pos.x) > 0.6) { p.yaw = Math.PI; return {}; } // (on the edge: wait for it)
      const tz = z + lead, tx = H.ribbonX(ct + lead / (sp + RB.push), tz);
      steer(p, tx, tz); return { KeyW: true };
    }
    p.yaw = 0;
    if (p.pos.z >= RB.z1 + 1.5) { p.joy = { x: 0, y: 0.6 }; return {}; } // (over the Knot Isle: land)
    if (!follow) { p.joy = { x: 0, y: 1 }; return {}; }
    const ct = R.clock - late, vz = fwd + RB.push, z = p.pos.z, ahead = 0.12;
    const x0 = H.ribbonX(ct, Math.max(RB.z0, z)), x1 = H.ribbonX(ct + ahead, Math.max(RB.z0, z + vz * ahead));
    const vx = (x1 - x0) / ahead + 5 * (x0 - p.pos.x);
    let jx = vx / sp, jy = fwd / sp; const m = Math.hypot(jx, jy); if (m > 1) { jx /= m; jy /= m; }
    if (p.pos.z < RB.z0 - 0.2 && Math.abs(x0 - p.pos.x) > 0.5) jy = 0.16; // (on the edge: wait for the ribbon to come by)
    p.joy = { x: jx, y: Math.max(0.16, jy) };
    return {};
  };
}
export async function runFly({ tries = TRIES } = {}) {
  const E = await windySetup(), out = {}, problems = [], B = E.body, H = E.H, RB = H.RIBBON;
  const won = E2 => E2.w.trials.windy.done.fly;
  const keys = ['sense', 'sprint', 'lift'].map(H.windyKey);
  rows(E, 'fly', {
    skilled: { body: B.flier, brain: ribbonBrain(), want: 'always' },
    keys: { body: B.flier, brain: ribbonBrain({ keys: true }), want: 'always' },
    kid: { body: B.flier, brain: ribbonBrain({ late: 0.3 }), want: 'mostly' },
    slowKid: { body: B.flier, brain: ribbonBrain({ late: 0.6 }), want: 'report' },
    straight: { body: B.flier, brain: ribbonBrain({ follow: false }), want: 'never' },
    noArrow: { body: B.flier, brain: ribbonBrain(), keys: ['sense', 'sprint'].map(H.windyKey), want: 'never' },
    walker: { body: B.walker, brain: () => (E2) => { const p = E2.player; steer(p, RB.x, RB.z1 + 3); return { KeyW: true, ShiftLeft: true, Space: true }; }, want: 'never' },
  }, { tries, secs: 20, start: [RB.x, H.WTOP + 1, RB.z0 - 1.5], yaw: Math.PI, won, period: RB.period, keys }, out, problems);
  return { out, problems };
}

export const STEP_RUNS = { up: runUp, sense: runSense, sprint: runSprint, lift: runLift, fly: runFly };
if (typeof process !== "undefined" && import.meta.url === `file://${process.argv[1]}`) {
  const which = (ENV.WINDY_STEPS || 'up,sense,sprint,lift,fly').split(',');
  let bad = 0;
  for (const s of which) {
    const { out, problems } = await STEP_RUNS[s]();
    for (const [k, v] of Object.entries(out)) console.log(k.padEnd(28), typeof v === 'object' ? JSON.stringify(v) : v);
    for (const q of problems) { console.log('PROBLEM', q); bad++; }
  }
  console.log(bad ? `${bad} problems` : 'ok');
  process.exit(bad ? 1 : 0);
}
