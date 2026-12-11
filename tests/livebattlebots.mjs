// Live battle for two (src/livebattlerules.js, plans/live-battle.md): model players, two LiveSides in Node over a delayed line.
// The house rule ("easy to understand, hard to master"): a player who stands still or only mashes must lose to one who moves and
// dodges; two equal players are an even match; the same at 60 and 20 fps (fixed 1/120 s steps, each computer at its own frame rate).
// The line: every message arrives LAT s later; each sees the other's creature where it was SEEN s ago (the 5-a-second state, smoothed).
//   node tests/livebattlebots.mjs            the table (GAMES=n per pair, default 20)
// tests/specs/live-battle.mjs part `rules` runs `battleRows` and checks the rules below.
import { register } from 'node:module';
const THREE_URL = import.meta.resolve('three');
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { return next(s === 'three' ? ${JSON.stringify(THREE_URL)} : s, c); }`));

const LAT = 0.12, SEEN = 0.25, PRESS = 0.1;
const rng = seed => { let a = seed >>> 0; return () => { a = (Math.imul(a, 1103515245) + 12345) >>> 0; return (a >>> 8) / 16777216; }; };
const TEAM = ['blazehound', 'tidalord', 'thunderwolf'];

export async function battleRows({ games = Number(process.env.GAMES) || 20, quiet = false } = {}) {
  const R = await import('../src/livebattlerules.js');
  const S = await import('../src/species.js');
  const { LB, LiveSide, squadFor, ringOf, ringR, timeUp } = R;
  const ground = { solid: (x, y) => y < 0 };
  const WALK = 4.3;

  // ---- the brains: (me, view, dt) -> { mx, mz, push: [b], lift: [b] }
  const BRAINS = {
    still: () => () => ({ mx: 0, mz: 0, push: [], lift: [] }),            // doesn't know what to do
    presser: () => () => ({ mx: 0, mz: 0, push: [1], lift: [1] }),       // stands and presses Attack
    // walks straight at the friend, mashes both buttons, never dodges (a big blast is let go at once: a puff)
    masher: () => (v) => { const d = v.dist; return { mx: d > 2.5 ? v.tx : 0, mz: d > 2.5 ? v.tz : 0, push: [1, 2], lift: [1, 2] }; },
    // a child who runs round the friend (turning back now and then) and presses Attack whenever it can; never dodges
    kid: seed => { const r = rng(seed); let dir = 1, next = 2; return (v, dt) => {
      if ((next -= dt) <= 0) { dir = -dir; next = 1.5 + r() * 2; }
      const w = v.dist > 7 ? 0.6 : v.dist < 5 ? -0.6 : 0;
      return { mx: -v.tz * dir + v.tx * w, mz: v.tx * dir + v.tz * w, push: [1], lift: [1] };
    }; },
    // moves sideways unpredictably at 5-8 blocks, dodges a rush or a shot just before it lands (0.25 s to see it), rushes a friend who winds
    // up, lets a big blast grow only when the friend is close and stuck, heals when low and nothing flies at it, braces when close
    skilled: seed => { const r = rng(seed); let dir = 1, next = 0.8, wait = 0; return (v, dt) => {
      if ((next -= dt) <= 0) { dir = r() < 0.5 ? -1 : 1; next = 0.5 + r() * 1; }
      const s0 = v.side, a0 = s0.nextMove(1), close = a0 && ['burst', 'dash'].includes(s0.moves[a0 - 1].kind) && s0.moves.every(m => !m || ['burst', 'dash'].includes(m.kind) || !m.power); // (a creature with only close-up attacks goes in)
      const w = v.dist > (close ? 3 : 8) ? 0.7 : v.dist < (close ? 1.5 : 5) ? -0.7 : 0;
      const o = { mx: -v.tz * dir + v.tx * w, mz: v.tx * dir + v.tz * w, push: [], lift: [] };
      if (v.danger && (v.rushing || r() < 0.08)) { o.push.push(0); o.mx = -v.tz * dir; o.mz = v.tx * dir; } // dodge sideways
      const s = v.side, a = s.nextMove(1), am = a ? s.moves[a - 1] : null, sp = s.nextMove(2), smv = sp ? s.moves[sp - 1] : null;
      wait += dt;
      const ready = i => i && s.cd[i] <= 0;
      if (s.charge.slot > 0) { if (s.charge.t >= 1.1 || v.dist > 6) o.lift.push(s.held[1] ? 1 : 2); return o; }
      const pick = m => !m ? false : m.kind === 'dash' ? v.winding || v.dist < 3 || wait > 3 : m.kind === 'burst' ? v.dist < 4 || wait > 3 : true;
      if (ready(a) && pick(am)) { o.push.push(1); if (am.kind !== 'burst') o.lift.push(1); wait = 0; }
      const low = s.me.hp < s.me.max * 0.4;
      if (ready(sp) && smv) {
        const k = smv.kind === 'buff' && smv.stat === 'def' ? 'tough' : smv.kind;
        const go = k === 'heal' ? low && !v.danger && v.dist > 5 : k === 'tough' ? v.dist < 4 || v.rushing : k === 'dash' ? v.winding || v.dist < 3 : k === 'burst' ? v.dist < 4 : true;
        if (go) { o.push.push(2); if (smv.kind !== 'burst') o.lift.push(2); }
      }
      return o;
    }; },
  };

  function play(brainA, brainB, seed, fpsA = 60, fpsB = 60, limit = LB.time) {
    const r = rng(seed * 7919 + 1);
    const mk = (ids, lead) => new LiveSide({ squad: squadFor(ids.map(id => S.makeCreature(id, 40))), ground, lead });
    const P = [
      { side: mk(TEAM, 0), pos: { x: -5, y: 0, z: 0, heading: Math.PI / 2 }, brain: brainA(seed * 3 + 1), fps: fpsA, acc: 0, hist: [], inbox: [] },
      { side: mk(TEAM, 0), pos: { x: 5, y: 0, z: 0, heading: -Math.PI / 2 }, brain: brainB(seed * 3 + 2), fps: fpsB, acc: 0, hist: [], inbox: [] },
    ];
    const ring = ringOf(P[0].pos, P[1].pos);
    let time = 0;
    const H = 1 / 240;
    while (time < limit) {
      time += H;
      for (let k = 0; k < 2; k++) {
        const me = P[k], fo = P[1 - k];
        me.hist.push({ t: time, x: me.pos.x, y: me.pos.y, z: me.pos.z });
        if (me.hist.length > 400) me.hist.shift();
        me.acc += H;
        const frame = 1 / me.fps;
        if (me.acc < frame - 1e-9) continue;
        const dt = me.acc; me.acc = 0;
        // what arrived by now
        while (me.inbox.length && me.inbox[0].at <= time) { const q = me.inbox.shift(); me.side.receive(q.m, q.at - (time - dt)); } // (as the browser: it says how long after my last step it came)
        // the friend as I see them: SEEN s ago, with a velocity from what I saw
        const h = fo.hist, seenAt = time - SEEN, a = h.findLast(q => q.t <= seenAt) ?? h[0], b = h.findLast(q => q.t <= seenAt - 0.2) ?? h[0];
        const foe = { x: a.x, y: a.y, z: a.z, vx: (a.x - b.x) / 0.2, vz: (a.z - b.z) / 0.2 };
        const dx = foe.x - me.pos.x, dz = foe.z - me.pos.z, dist = Math.hypot(dx, dz) || 1;
        const st = me.seenSt || {};
        const danger = me.side.threats.some(th => {
          if (th.kind === 'rush') return Math.hypot(th.x - me.pos.x, th.z - me.pos.z) < 4;
          if (th.kind !== 'shot' || th.delay > 0) return false;
          const along = (me.pos.x - th.x) * th.dx + (me.pos.z - th.z) * th.dz, px = th.x + th.dx * along - me.pos.x, pz = th.z + th.dz * along - me.pos.z;
          return along > 0 && along < 3.5 && Math.hypot(px, pz) < 1.1 && (LB.shotRange - th.left) > 0.25 * 15;
        });
        const v = { side: me.side, dist, tx: dx / dist, tz: dz / dist, winding: st.ch >= 0 || st.heal === 1 || st.sleep === 1, rushing: me.side.threats.some(t => t.kind === 'rush'), danger };
        const o = me.brain(v, dt);
        // a person presses at most 5-10 times a second, whatever the frame rate (a bot pressing every frame mashed 3x faster at 60 fps)
        me.pressT = (me.pressT ?? 0) - dt;
        if (o.push.some(b => b > 0)) { if (me.pressT > 0) { o.push = o.push.filter(b => b === 0); o.lift = o.lift.filter(b => me.side.held[b]); } else me.pressT = PRESS + r() * 0.1; } // (and not like clockwork: two mirrored bots pressed in lock-step)
        me.pos.heading = Math.atan2(dx, dz);
        const ctx = () => ({ me: me.pos, foe, stick: { mx: o.mx, mz: o.mz } });
        for (const b of o.push) me.side.push(b, ctx());
        for (const b of o.lift) me.side.lift(b, ctx());
        // walk
        if (!me.side.frozen && !me.side.dash) {
          const m = Math.hypot(o.mx, o.mz), k2 = m > 1 ? 1 / m : 1;
          me.pos.x += o.mx * k2 * WALK * me.side.pace * dt; me.pos.z += o.mz * k2 * WALK * me.side.pace * dt;
        }
        me.side.step(dt, ctx());
        me.pos.x += me.side.shove.x; me.pos.z += me.side.shove.z; me.side.shove.x = me.side.shove.z = 0;
        const rx = me.pos.x - ring.x, rz = me.pos.z - ring.z, rd = Math.hypot(rx, rz), lim = ringR(ring, time) - 0.5;
        if (rd > lim) { me.pos.x = ring.x + rx * lim / rd; me.pos.z = ring.z + rz * lim / rd; }
        // send
        const lat = LAT + r() * 0.04;
        for (const m of me.side.out) { if (m.t === 'st') fo.seenSt = m; fo.inbox.push({ at: time + lat, m }); }
        me.side.out.length = 0;
        if (me.side.lost) return { win: 1 - k, time, a: P[0].side.stats, b: P[1].side.stats };
        me.side.events.length = 0;
      }
    }
    globalThis.__end = P.map(p => [p.side.info().hp, p.side.lead, p.pos.x.toFixed(1), p.pos.z.toFixed(1)]);
    const u = timeUp(P[0].side.share(), P[1].side.share());
    return { win: u === 1 ? 0 : u === -1 ? 1 : -1, timeUp: true, time, a: P[0].side.stats, b: P[1].side.stats };
  }

  if (process.env.ONE) { const [x, y] = process.env.ONE.split(","); const [fa, fb] = (process.env.FPS || "60,60").split(",").map(Number); const res = play(BRAINS[x], BRAINS[y], Number(process.env.SEED || 1), fa, fb, Number(process.env.LIMIT || LB.time)); console.log(JSON.stringify(res), JSON.stringify(globalThis.__end)); return []; }
  const PAIRS = [
    ['skilled', 'still'], ['skilled', 'presser'], ['kid', 'presser'], ['skilled', 'masher'], ['skilled', 'kid'], ['kid', 'masher'], ['kid', 'still'], ['skilled', 'skilled'], ['masher', 'masher'],
  ];
  const rows = [];
  for (const [x, y] of PAIRS) for (const [fa, fb] of [[60, 60], [20, 60]]) {
    let wa = 0, wb = 0, draw = 0, tsum = 0, up = 0;
    for (let g = 0; g < games; g++) {
      const flip = g % 2 === 1; // each starts on either side
      const res = flip ? play(BRAINS[y], BRAINS[x], g + 1, fb, fa) : play(BRAINS[x], BRAINS[y], g + 1, fa, fb);
      const w = res.win === -1 ? -1 : flip ? 1 - res.win : res.win;
      if (w === 0) wa++; else if (w === 1) wb++; else draw++;
      tsum += res.time; if (res.timeUp) up++;
    }
    const row = { a: x, b: y, fps: `${fa}/${fb}`, aWins: wa, bWins: wb, draws: draw, timeUps: up, games, avgTime: Math.round(tsum / games) };
    rows.push(row);
    if (!quiet) console.log(`${x.padEnd(8)} vs ${y.padEnd(8)} ${row.fps.padEnd(6)} ${String(wa).padStart(3)} : ${String(wb).padEnd(3)} draws ${draw}  time's up ${up}  ~${row.avgTime}s`);
  }
  return rows;
}

// the rules the spec checks
export function battleProblems(rows) {
  const bad = [], at = (a, b, fps) => rows.find(r => r.a === a && r.b === b && r.fps === fps);
  for (const fps of ['60/60', '20/60']) {
    for (const [a, b, min] of [['skilled', 'still', 0.9], ['skilled', 'masher', 0.75], ['skilled', 'kid', 0.6], ['kid', 'still', 0.75]]) {
      const r = at(a, b, fps); if (r && r.aWins < r.games * min) bad.push(`${a} beat ${b} only ${r.aWins} / ${r.games} at ${fps} (want ${Math.round(min * 100)} %)`);
    }
    const e = at('skilled', 'skilled', fps);
    if (e && Math.max(e.aWins, e.bWins) > e.games * 0.75) bad.push(`two skilled players are not even at ${fps}: ${e.aWins} : ${e.bWins}`);
    for (const r of rows.filter(q => q.fps === fps && q.a === 'skilled')) if (r.timeUps > r.games * 0.2) bad.push(`${r.a} vs ${r.b}: time ran out ${r.timeUps} / ${r.games}`);
  }
  return bad;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const rows = await battleRows();
  const bad = battleProblems(rows);
  console.log(bad.length ? `PROBLEMS:\n  ${bad.join('\n  ')}` : 'all good');
}
