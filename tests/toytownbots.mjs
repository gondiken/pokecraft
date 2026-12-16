// Clockwork Toytown (src/toytown.js, 2026-12-11): model players for the journey's five steps with the REAL Player and the real shared
// ability runs (wayland.js Trials: sneaksense.js, zapsprint.js, liftrewind.js, charm.js and toytownrun.js) in Node, at 60 and 20 fps, each
// try at another moment of the step's clocks:
//   sneak   a sneaker who walks from pocket to pocket only when no marcher will come near on the way always; a kid who goes as soon as the
//           near marcher walks away (0.35 s late) mostly; walking straight down the street, running, a non-sneaker never
//   zap     a zapper who zaps the stop's coil, rides and zaps each pole as it comes into view always (a kid 0.35 s late too); zapping once
//           and riding, pressing Zap! while looking ahead, a non-zapper never
//   rewind  a rewinder who turns back the gate ahead and walks only when it will stay up long enough always (a kid that walks as soon as
//           the gate is up, 0.35 s late) mostly; walking straight in, rewinding each gate and running at once, a non-rewinder never
//   lift    a lifter who carries the cog to the window, waits there for the pendulum to swing by and goes through always; carrying it
//           straight through, a non-lifter never
//   charm   a charmer who presses when the goat's eyes are on it always; mashing Charm!, pressing while it turns, a non-charmer never
//   node tests/toytownbots.mjs   (exit 1 on a problem; TOY_STEPS=sneak,zap,rewind,lift,charm, TOY_ROWS=..., TOY_TRIES=n)
const RIDE = { // riding.js RIDE
  land: { kind: 'land', speed: 7.0, sprint: 9.5, jump: 11.2 },
  water: { kind: 'water', speed: 4.3, sprint: 6.2, jump: 8.6, landSlow: 0.5 },
  sky: { kind: 'sky', speed: 7.5, climb: 5, sink: 4, cap: 6, glide: 6, drift: 1.2 },
};

export async function toySetup() {
  const E = await (await import('./wobblenode.mjs')).wobbleEnv();
  E.w.setLive = (x, y, z, id) => { if (E.w.inBounds(x, y, z)) E.w.data[E.w.index(x, y, z)] = id; };
  E.T = await import('../src/toytown.js'); E.TH = await import('../src/things.js');
  E.C = await import('../src/creatureways.js'); E.S = await import('../src/species.js'); E.WH = await import('../src/wayshelp.js');
  E.CH = await import('../src/charm.js'); E.LR = await import('../src/liftrewind.js');
  const body = id => E.C.bodyOf(id, E.S.SPECIES[id]);
  E.body = { sneaker: body('hushcoon'), zapper: body('ampup'), rewinder: body('flipsand'), lifter: body('thinkit'), charmer: body('merrycolt'), walker: body('blazehound'), flier: body('scalewing') };
  return E;
}
const steer = (p, x, z) => { p.yaw = Math.atan2(-(x - p.pos.x), -(z - p.pos.z)); };
const near = (p, x, z, r = 0.25) => Math.hypot(p.pos.x - x, p.pos.z - z) < r;

// one try: every shared run as built, the saved steps `keys`, the clocks at `phase`
export function play(E, { body, start, yaw = 0, phase = 0, fps, secs, brain, won, keys = [] }) {
  const { player: p, w, C } = E, T = w.trials;
  p.carry = null; p.glide = null; p.ride = null; p.climbing = false; p.keys = {}; p.joy = null; p.diving = false; p.kick = null; p.dash = 0; p.dashDir = null; p.pitch = 0;
  p.be = body ? { ...body, slip: false } : null;
  for (const R of [T.sneaksense, T.zapsprint, T.liftrewind, T.charm, T.toytown]) { R.help = new E.WH.WaysHelp(); R.reset(); R.events = []; R.log = []; R.counts = {}; }
  T.toytown.applied = null; T.toytown.done = Object.fromEntries(E.T.STEPS.map(s => [s, false])); T.toytown.keys(keys); T.toytown.reset();
  T.charm.setSeed(1 + Math.floor(phase * 1000));
  for (const H of T.sneaksense.huts) if (H.h.toy && H.watcher.path.length > 1) { H.watcher.clock = (H.h.watcher.phase ?? 0) + phase; H.watcher.set(H.watcher.at(H.watcher.clock)); }
  T.liftrewind.t = phase; T.zapsprint.t = phase;
  for (const m of T.zapsprint.machines) m.c = 0;
  p.pos.set(...start); p.vel.set(0, 0, 0); p.yaw = yaw;
  if (body) C.bodyStep(p, w, body, RIDE);
  const out = { won: false, t: 0, misses: 0, events: {} }, st = {};
  const dt = 1 / fps;
  for (let t = 0; t < secs; t += dt) {
    const k = brain(E, t, st) || {};
    p.keys = k;
    p.update(dt);
    if (st.press) { st.press = false; press(E, p); }
    for (const e of T.step(p, dt)) { out.events[e.kind] = (out.events[e.kind] ?? 0) + 1; if (e.kind === 'puffed' || e.kind === 'spotted') { out.misses++; st.puffed = true; } }
    if (body) C.bodyStep(p, w, body, RIDE);
    if (won(E)) { out.won = true; out.t = +t.toFixed(2); break; }
  }
  return out;
}
// the big button as the game does it (wobblelive.js: the thing in front of you): a coil, a stone / clockwork thing, a grumpy one
function press(E, p) {
  const T = E.w.trials, ab = p.be?.abilities ?? [];
  const a = E.TH.aimedThing(E.w, p, ab);
  if (a?.kind === 'coil') { T.zapsprint.zap(a.cell, ab); return; }
  if (T.liftrewind.use(p, ab)) return;
  T.charm.use(p, ab);
}
function rows(E, name, list, { tries, secs, start, yaw, won, keys, period }, out, problems) {
  for (const [row, r] of Object.entries(list).filter(([n]) => !process.env.TOY_ROWS || process.env.TOY_ROWS.split(',').includes(n))) for (const fps of [60, 20]) {
    let wins = 0, times = [], misses = 0;
    for (let i = 0; i < tries; i++) {
      const res = play(E, { body: r.body, start: r.start ?? start, yaw, phase: i * period / tries + 0.013, fps, secs: r.secs ?? secs, brain: r.brain(), won, keys: r.keys ?? keys });
      if (res.won) { wins++; times.push(res.t); }
      misses += res.misses;
    }
    out[`${name}:${row}@${fps}`] = { wins, of: tries, median: times.sort((a, b) => a - b)[times.length >> 1] ?? null, misses };
    if (r.want === 'never' && wins) problems.push(`${name}: ${row} at ${fps} fps won ${wins}/${tries}`);
    if (r.want === 'always' && wins < tries) problems.push(`${name}: ${row} at ${fps} fps won only ${wins}/${tries}`);
    if (r.want === 'mostly' && wins < tries * 2 / 3) problems.push(`${name}: ${row} at ${fps} fps won only ${wins}/${tries} (want most)`);
  }
}
const ENV = typeof process === "undefined" ? {} : process.env, TRIES = +(ENV.TOY_TRIES || 8);

/* ---- 1 SNEAK: Tin Street ---- */
// waypoints: the start, each pocket's back, the far end; a leg = out along the north lane to the next one
const sneakStops = T => [[T.STREET.start[0], 70.5], ...T.STREET.pockets.map(([a, b]) => [(a + b + 1) / 2, T.STREET.pocketZ[0] + 0.9]), [T.STREET.x1 + 3, 70.5]];
const LANE = 69.75; // (the north lane: the pockets' side, 4 from the lamp soldier)
// is the leg from stop i to i + 1 safe? every marcher's place (its closed form) while you walk it, kept `gap` away
function legSafe(E, i, gap = 2.85, v = 6.2) {
  const T = E.T, R = E.w.trials.sneaksense, S = sneakStops(T), [ax] = S[i], [bx] = S[i + 1];
  const dur = (Math.abs(bx - ax) + 7) / v;
  for (const H of R.huts) {
    if (!H.h.toy || H.watcher.path.length < 2) continue;
    const rate = R.help.rate('toystreet');
    for (let s = 0; s <= dur + 0.4; s += 0.05) {
      const m = H.watcher.at(H.watcher.clock + s * rate), x = s < 0.5 ? ax : Math.min(1, (s - 0.5) / Math.max(0.01, dur - 1)) * (bx - ax) + ax;
      if (Math.hypot(m.x - x, m.z - LANE) < gap) return false;
    }
  }
  return true;
}
export function sneakBrain(go) {
  return () => (E, t, st) => {
    const p = E.player, S = sneakStops(E.T);
    if (st.puffed) { st.puffed = false; st.at = 0; st.leg = null; }
    st.at ??= 0;
    if (st.leg == null) {
      const [sx, sz] = S[st.at];
      if (!near(p, sx, sz, 0.35)) { steer(p, sx, Math.abs(p.pos.x - sx) > 0.6 ? LANE : sz); return { KeyW: true }; } // (into the pocket's back)
      if (!go(E, st.at, t, st)) return {};
      st.leg = 0;
    }
    const [nx, nz] = S[st.at + 1];
    if (st.leg === 0) { if (Math.abs(p.pos.z - LANE) > 0.2) { steer(p, p.pos.x, LANE); return { KeyW: true }; } st.leg = 1; }
    if (st.leg === 1) { if (Math.abs(p.pos.x - nx) > 0.3) { steer(p, nx, LANE); return { KeyW: true }; } st.leg = 2; }
    if (!near(p, nx, nz, 0.3)) { steer(p, nx, nz); return { KeyW: true }; }
    st.at++; st.leg = null; return {};
  };
}
export const skilledSneak = (E, i) => legSafe(E, i);
// the kid: has got the idea (slip on once the marcher in the way walks off the other way, or has walked back past you) but sees it
// 0.35 s late and works nothing out
export const kidSneak = (E, i, t, st) => {
  const R = E.w.trials.sneaksense, S = sneakStops(E.T), x = S[i][0], nx = S[i + 1][0];
  const ms = R.huts.filter(H => H.h.toy && H.watcher.path.length > 1).map(H => H.watcher);
  const ok = ms.every(m => {
    const xs = m.path.map(q => q[0] ?? q.x), lo = Math.min(...xs), hi = Math.max(...xs);
    if (hi < x - 2.5 || lo > nx + 2) return true; // (its beat is not on the way)
    const v = m.at(m.clock + 0.1).x - m.x;
    return (m.x < x - 0.5 && v < 0) || (m.x > nx + 3 && v > 0) || m.x > nx + 6; // (gone back past you, well ahead walking off, or far off)
  });
  if (ok && st.saw == null) st.saw = t;
  if (!ok) st.saw = null;
  return st.saw != null && t - st.saw >= 0.35;
};
const straightBrain = (run = false) => () => (E, t, st) => { const p = E.player; steer(p, E.T.STREET.x1 + 4, 70.5); return { KeyW: true, ShiftLeft: run }; };

export async function runSneak({ tries = TRIES } = {}) {
  const E = await toySetup(), out = {}, problems = [], B = E.body, T = E.T;
  const won = E2 => E2.player.pos.x > T.YARDS.toy.x0 + 0.5;
  rows(E, 'sneak', {
    skilled: { body: B.sneaker, brain: sneakBrain(skilledSneak), want: 'always' },
    kid: { body: B.sneaker, brain: sneakBrain(kidSneak), want: 'mostly' },
    straight: { body: B.sneaker, brain: straightBrain(false), want: 'never' },
    running: { body: B.sneaker, brain: straightBrain(true), want: 'never' },
    nonSneaker: { body: B.zapper, brain: sneakBrain(skilledSneak), want: 'never' },
    flier: { body: B.flier, brain: sneakBrain(skilledSneak), want: 'never' },
  }, { tries, secs: 70, start: [T.STREET.start[0], 11, T.STREET.start[1]], yaw: T.STREET.start[2], won, period: 17 }, out, problems);
  return { out, problems };
}

/* ---- 2 ZAP: the Tin Tram ---- */
const coilOf = (E, c) => ({ x: c[0] + 0.5, y: c[1] + 0.5, z: c[2] + 0.5 });
export function tramBrain({ poles = true, late = 0, mash = false } = {}) {
  return () => (E, t, st) => {
    const p = E.player, R = E.w.trials.toytown, T = E.T, M = R.zap;
    if (R.state === 'stop') {
      if (!R.onTram(p)) { steer(p, T.TRAM.x0 + 1, T.TRAM.from + 0.5); return { KeyW: true }; }
      p.lookAt(coilOf(E, T.TRAM.stopCoil)); st.n = (st.n ?? 0) + 1; if (st.n % 4 === 0 && M.c <= 0) st.press = true; return {};
    }
    if (R.state !== 'run') return {};
    if (mash) { p.yaw = 0; p.pitch = 0; st.n = (st.n ?? 0) + 1; if (st.n % 3 === 0) st.press = true; return {}; }
    if (!poles) { p.yaw = 0; p.pitch = 0; return {}; }
    // the next pole you can see (in the tram's window: within reach, not behind the blocks)
    const pole = T.TRAM.poles.find(c => c[2] + 0.5 < p.pos.z + 3 && c[2] + 0.5 > p.pos.z - 5.4 && !st.zapped?.has(c[2]));
    if (!pole) { p.yaw = 0; p.pitch = 0; return {}; }
    st.seen ??= {}; st.seen[pole[2]] ??= t;
    if (t - st.seen[pole[2]] < late) return {};
    p.lookAt(coilOf(E, pole));
    const a = E.TH.aimedThing(E.w, p, p.be?.abilities ?? []);
    if (a?.kind === 'coil') { st.press = true; (st.zapped ??= new Set()).add(pole[2]); }
    return {};
  };
}
export async function runZap({ tries = TRIES } = {}) {
  const E = await toySetup(), out = {}, problems = [], B = E.body, T = E.T;
  const won = E2 => E2.w.trials.toytown.done.zap;
  rows(E, 'zap', {
    skilled: { body: B.zapper, brain: tramBrain(), want: 'always' },
    kid: { body: B.zapper, brain: tramBrain({ late: 0.35 }), want: 'always' },
    once: { body: B.zapper, brain: tramBrain({ poles: false }), want: 'never' },
    mash: { body: B.zapper, brain: tramBrain({ mash: true }), want: 'never' },
    nonZapper: { body: B.sneaker, brain: tramBrain(), want: 'never' },
  }, { tries, secs: 40, start: [T.TRAM.x0 + 1, 11, T.TRAM.from + 3.5], yaw: 0, won, period: 3, keys: [T.toyKey('sneak')] }, out, problems);
  return { out, problems };
}

/* ---- 3 REWIND: the Toppling Tunnel ---- */
export function archBrain({ wait = true, late = 0, rush = false, margin = 0 } = {}) {
  return () => (E, t, st) => {
    const p = E.player, R = E.w.trials.liftrewind, G = R.groups.find(q => q.g.id === 'toyarch'), A = E.T.ARCH;
    if (st.puffed) { st.puffed = false; st.go = null; }
    const tc = R.tOf(G.things[0]);
    // the next gate ahead of you
    const ahead = G.things.filter(C => C.c.box.x0 + 0.5 < p.pos.x - 0.1).sort((a, b) => b.c.box.x0 - a.c.box.x0);
    const C = ahead[0];
    if (!C) { steer(p, A.x0 - 3, 12); return { KeyW: true }; }
    const gx = C.c.box.x0 + 0.5;
    if (C.state === 'down' || C.state === 'replay') {
      if (C.state === 'down' && R.canRewind(C)) { const D = C.c.dial; p.lookAt({ x: D.x, y: D.y, z: D.z }); if (!st.cool || t > st.cool) { st.press = true; st.cool = t + 0.2; } }
      st.go = null;
      return rush || p.pos.x > gx + 2.2 ? { KeyW: true } : {}; // (wait a little way before it)
    }
    if (C.state === 'armed' || rush) { p.yaw = Math.PI / 2; p.pitch = 0; return { KeyW: true }; } // (not set off yet: walk in)
    // up: walk under it only if it stays up long enough (its hand: due - now), else wait out of its way
    const need = (p.pos.x - gx + 1.4) / 6.0 + 0.25 + margin, left = C.due - tc - late;
    if (!wait) { st.go ??= t + late; if (t >= st.go) { p.yaw = Math.PI / 2; p.pitch = 0; return { KeyW: true }; } return {}; }
    if (left > need || p.pos.x < gx + 0.9) { p.yaw = Math.PI / 2; p.pitch = 0; return { KeyW: true }; }
    return p.pos.x > gx + 2.2 ? { KeyW: true } : {};
  };
}
const straightWest = () => (E, t, st) => { E.player.yaw = Math.PI / 2; E.player.pitch = 0; return { KeyW: true }; };
export async function runRewind({ tries = TRIES } = {}) {
  const E = await toySetup(), out = {}, problems = [], B = E.body, T = E.T, A = T.ARCH;
  const won = E2 => E2.player.pos.x < A.x0 - 1;
  rows(E, 'rewind', {
    skilled: { body: B.rewinder, brain: archBrain(), want: 'always' },
    kid: { body: B.rewinder, brain: archBrain({ late: 0.35, margin: 0.3 }), want: 'mostly' },
    hasty: { body: B.rewinder, brain: archBrain({ wait: false, late: 0.35 }), want: 'report' },
    rush: { body: B.rewinder, brain: archBrain({ rush: true }), want: 'report' }, // (GUESS, asked: rewinding each gate as it shuts and walking on wins: the skill is only seeing it shut in time)
    straight: { body: B.rewinder, brain: straightWest, want: 'never' },
    nonRewinder: { body: B.zapper, brain: archBrain(), want: 'never' },
  }, { tries, secs: 60, start: [A.back[0], 11, A.back[2]], yaw: A.back[3], won, period: 3, keys: ['sneak', 'zap'].map(T.toyKey) }, out, problems);
  return { out, problems };
}

/* ---- 4 LIFT: the cog through the window ---- */
export function cogBrain({ waits = true, late = 0.15, slow = false, dropX = null } = {}) {
  return () => (E, t, st) => {
    const p = E.player, R = E.w.trials.liftrewind, S = R.stones.find(q => q.s.id === 'toycog'), C = E.T.COG;
    if (!near(p, C.stand[0], C.stand[1], 0.3) && S.state !== 'held') { steer(p, C.stand[0], C.stand[1]); return { KeyW: true }; }
    if (S.state === 'rest') { p.lookAt(S.pos); if (!st.cool || t > st.cool) { st.press = true; st.cool = t + 0.4; } st.phase = 0; return {}; }
    if (S.state !== 'held') return {};
    const off = S.off ?? { x: 0, y: 0, z: 0 }, aim = q => { // (a hand that drags it along: the look leads it by at most a block)
      const dx = q.x - S.pos.x, dy = q.y - S.pos.y, dz = q.z - S.pos.z, L = Math.hypot(dx, dy, dz), k = L > 1 ? 1 / L : 1;
      p.lookAt({ x: S.pos.x + dx * k - off.x, y: S.pos.y + dy * k - off.y, z: S.pos.z + dz * k - off.z });
    };
    const y = 15.75, wait = { x: 251.2, y, z: 29 }, socket = { x: dropX ?? C.socket[0], y, z: 29 }; // (dropX: a child lets go as soon as it is past the pendulum)
    st.phase ??= 0;
    if (st.phase === 0) { aim(wait); if (Math.hypot(S.pos.x - wait.x, S.pos.y - wait.y) < 0.12) st.phase = 1; return {}; }
    if (st.phase === 1) { // wait for the pendulum to have just swung past the window (it comes back in a half swing)
      const P = C.pendulum, h = (((R.stoneClock(S) - P.phase) % (P.period / 2)) + P.period / 2) % (P.period / 2);
      const clear = h > late && h < late + 0.15 && Math.abs(S.pos.x - wait.x) < 0.15;
      aim(wait); if (!waits || clear) st.phase = 2; return {};
    }
    if (slow && st.n2 == null) st.n2 = 0;
    if (slow && (st.n2++ % 2)) return {}; // (a slow, careful hand: half the time it holds still)
    aim(socket);
    if (Math.abs(S.pos.x - socket.x) < 0.1) { st.press = true; st.phase = 3; } // (Drop!)
    return {};
  };
}
export async function runLift({ tries = TRIES } = {}) {
  const E = await toySetup(), out = {}, problems = [], B = E.body, T = E.T;
  const won = E2 => E2.w.trials.toytown.done.lift;
  rows(E, 'lift', {
    skilled: { body: B.lifter, brain: cogBrain(), want: 'always' },
    kid: { body: B.lifter, brain: cogBrain({ late: 0.4 }), want: 'mostly' },
    sill: { body: B.lifter, brain: cogBrain({ dropX: 253.2 }), want: 'always' }, // (owner 2026-12-16: let go on the window's sill, just past the pendulum: it rolls in)
    straight: { body: B.lifter, brain: cogBrain({ waits: false }), want: 'never' },
    slowStraight: { body: B.lifter, brain: cogBrain({ waits: false, slow: true }), want: 'report' },
    nonLifter: { body: B.zapper, brain: cogBrain(), want: 'never' },
  }, { tries, secs: 30, start: [T.COG.stand[0], 11, T.COG.stand[1]], yaw: 0, won, period: T.COG.pendulum.period, keys: ['sneak', 'zap', 'rewind'].map(T.toyKey) }, out, problems);
  return { out, problems };
}

/* ---- 5 CHARM: the gatekeeper ---- */
export function goatBrain(mode) {
  return () => (E, t, st) => {
    const p = E.player, R = E.w.trials.charm, Q = R.grumps.find(q => q.g.id === 'toygoat'), H = E.T.GATEHOUSE;
    const sx = H.x0 - 2.5, sz = H.z + 0.5;
    if (!near(p, sx, sz, 0.3) && Q.state === 'block') { steer(p, sx, sz); return { KeyW: true }; }
    if (Q.state !== 'block') { steer(p, H.x1 + 2, sz); return { KeyW: true }; }
    p.lookAt({ x: Q.g.x, y: E.CH.headY(Q.g), z: Q.g.z });
    if (mode === 'mash') { st.n = (st.n ?? 0) + 1; if (st.n % 4 === 0) st.press = true; return {}; }
    const look = R.lookAt(Q), glance = Q.ph.kind === 'glance';
    if (mode === 'turning') { if (look > 0.3 && look < 0.7 && Q.ph !== st.last) { st.last = Q.ph; st.press = true; } return {}; }
    if (glance && look >= E.CH.CHARM.on && Q.ph !== st.last) { st.last = Q.ph; st.press = true; }
    return {};
  };
}
export async function runCharm({ tries = TRIES } = {}) {
  const E = await toySetup(), out = {}, problems = [], B = E.body, T = E.T;
  const won = E2 => E2.w.trials.toytown.done.charm;
  rows(E, 'charm', {
    skilled: { body: B.charmer, brain: goatBrain('skilled'), want: 'always' },
    mash: { body: B.charmer, brain: goatBrain('mash'), want: 'never' },
    turning: { body: B.charmer, brain: goatBrain('turning'), want: 'never' },
    nonCharmer: { body: B.zapper, brain: goatBrain('skilled'), want: 'never' },
  }, { tries, secs: 60, start: [T.GATEHOUSE.x0 - 4.5, 11, T.GATEHOUSE.z + 0.5], yaw: -Math.PI / 2, won, period: 7, keys: ['sneak', 'zap', 'rewind', 'lift'].map(T.toyKey) }, out, problems);
  return { out, problems };
}

/* ---- the town is shut (owner 2026-12-16): from Scribble Castle's summit nobody walks or flies the roofs into a yard; walking the
   Toppling Tunnel backwards from the Gear Yard never counts the tram's step ---- */
export async function runShut({ tries = TRIES } = {}) {
  const E = await toySetup(), out = {}, problems = [], B = E.body, T = E.T, Y = T.YARDS;
  const inYard = E2 => { const q = E2.player.pos, x = Math.floor(q.x), z = Math.floor(q.z); return q.y < 15 && ['toy', 'depot', 'gear', 'square'].some(n => x >= Y[n].x0 && x <= Y[n].x1 && z >= Y[n].z0 && z <= Y[n].z1); };
  const anyStep = E2 => inYard(E2) || Object.values(E2.w.trials.toytown.done).some(Boolean);
  // off the summit's north edge, walking or flying north, north-west or north-east, at several places along it
  const starts = [233.5, 246.5, 252.5, 260.5, 268.5, 273.5].map(x => [x, 41, 89]);
  for (const [row, body, fly] of [['walker', B.walker, false], ['flier', B.flier, true], ['climber', E.C.bodyOf('sproutle', E.S.SPECIES.sproutle), false]]) for (const fps of [60, 20]) {
    let wins = 0, n = 0;
    for (const yaw of [0, 0.6, -0.6]) for (const st of starts) { n++; if (play(E, { body, start: st, yaw, fps, secs: 20, brain: (E2) => { E2.player.yaw = yaw; return { KeyW: true, Space: fly }; }, won: anyStep }).won) wins++; }
    out[`shut:${row}@${fps}`] = { wins, of: n, median: null, misses: 0 };
    if (wins) problems.push(`shut: a ${row} off the summit got into a yard or a step ${wins}/${n} at ${fps} fps`);
  }
  // backwards through the tunnel (the gates as built): the Depot never counts as the tram's step
  rows(E, 'shut', { backwards: { body: B.flier, brain: () => (E2) => { E2.player.yaw = -Math.PI / 2; E2.player.pitch = 0; return { KeyW: true }; }, want: 'never' } },
    { tries: 2, secs: 15, start: [T.ARCH.x0 - 2.5, 11, 12], yaw: -Math.PI / 2, won: E2 => E2.w.trials.toytown.done.zap || E2.w.trials.toytown.done.rewind, period: 3 }, out, problems);
  return { out, problems };
}

export const STEP_RUNS = { sneak: runSneak, zap: runZap, rewind: runRewind, lift: runLift, charm: runCharm, shut: runShut };
if (typeof process !== "undefined" && import.meta.url === `file://${process.argv[1]}`) {
  const which = (process.env.TOY_STEPS || 'sneak,zap,rewind,lift,charm,shut').split(',');
  let bad = 0;
  for (const s of which) {
    const { out, problems } = await STEP_RUNS[s]();
    for (const [k, v] of Object.entries(out)) console.log(k.padEnd(28), `${v.wins}/${v.of}`, 'median', v.median, 'misses', v.misses);
    for (const q of problems) { console.log('PROBLEM', q); bad++; }
  }
  process.exit(bad ? 1 : 0);
}
