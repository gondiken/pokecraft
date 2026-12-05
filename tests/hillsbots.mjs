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
import { wobbleEnv } from './wobblenode.mjs';

const RIDE = { // riding.js RIDE
  land: { kind: 'land', speed: 7.0, sprint: 9.5, jump: 11.2 },
  water: { kind: 'water', speed: 4.3, sprint: 6.2, jump: 8.6, landSlow: 0.5 },
  sky: { kind: 'sky', speed: 7.5, climb: 5, sink: 4, cap: 6, glide: 6, drift: 1.2 },
};

export async function hillsSetup() {
  const E = await wobbleEnv();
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

if (import.meta.url === `file://${process.argv[1]}`) {
  const { WAYS_HELP } = await import('../src/wayshelp.js');
  if (process.env.PC_DIFFICULTY) console.log(`level: ${(await import('../src/difficulty.js')).setDifficulty(process.env.PC_DIFFICULTY).label}`);
  if (process.env.HILLS_KIND === 'max') { WAYS_HELP.misses = true; WAYS_HELP.start = 6; console.log('kind help: the most from the first try'); } else WAYS_HELP.misses = false;
  const which = (process.env.HILLS_STEPS || 'dig').split(','), runs = { dig: runDigStep }, problems = [];
  for (const w of which) { const a = await runs[w](); for (const [k, v] of Object.entries(a.out)) console.log(k.padEnd(26), JSON.stringify(v)); problems.push(...a.problems); }
  if (problems.length) { console.log('PROBLEMS:\n' + problems.join('\n')); process.exit(1); }
  console.log('ok');
}
