// Chapter 3 step D, night 2026-11-29/30, pair 3 (src/sneaksense.js): the model players of Sneak and Sense, pure (no imports), shared by
// tests/waysbots.mjs (the real Player in Node) and tests/specs/ways.mjs (in the page, driving the game's own keys each frame).
// A brain is (E, tr, t, st) -> keys, with E = { player, SS: src/sneaksense.js } and tr = { sneaksense: the place's SneakSenseRun }.
export const steer = (p, x, z) => { p.yaw = Math.atan2(-(x - p.pos.x), -(z - p.pos.z)); };
// the keys that move you toward (x, z) and stop within `near` (Shift = run)
export const goKeys = (p, x, z, near = 0.15, run = false) => { if (Math.hypot(x - p.pos.x, z - p.pos.z) < near) return {}; steer(p, x, z); return { KeyW: true, ShiftLeft: run }; };
// a watch hut: in through the door and up along its west wall to the chest (`run`: the same running; `straight`: from the door straight at it)
export function hutBrain(h, { run = false, straight = false } = {}) {
  const pts = straight ? [[h.x + 3.5, h.z + 9.6], [h.x + 3.5, h.z + 7.4], [h.x + 1.6, h.z + 2.4]] : [[h.x + 3.5, h.z + 9.6], [h.x + 3.5, h.z + 7.4], [h.x + 1.6, h.z + 6.6], [h.x + 1.6, h.z + 2.4]];
  return (E, tr, t, st) => {
    const p = E.player; st.i ??= 0;
    st.sp0 ??= tr.sneaksense.counts.spotted ?? 0; if ((tr.sneaksense.counts.spotted ?? 0) > st.sp0) return {}; // (seen: this try is over)
    while (st.i < pts.length - 1 && Math.hypot(pts[st.i][0] - p.pos.x, pts[st.i][1] - p.pos.z) < 0.3) st.i++;
    return { ...goKeys(p, pts[st.i][0], pts[st.i][1], 0.2, run), Space: p.hitWall && p.ride?.kind !== 'sky' };
  };
}
// the Lantern Walk: wait at the side of the yard until Snoozle has passed, then fall in behind him. `keep(s)` = how far behind him to be
// (s = his state); `run(s)`: run while moving; `late`: react to his stop this late (s)
export function walkBrain({ keep, run = () => false, late = 0 }) {
  return (E, tr, t, st) => {
    const p = E.player, R = tr.sneaksense, s = R.snoozle(), W = E.SS.WALK;
    st.sp0 ??= R.counts.spotted ?? 0; if ((R.counts.spotted ?? 0) > st.sp0) return {}; // (seen: this try is over)
    if (!st.go) { if (s.kind === 'walk' && s.z > W.appear[1] + 2.2 && s.z < W.gates[0]) st.go = true; else return goKeys(p, W.start[0], W.start[1] + 2); }
    if (s.kind === 'nap') return goKeys(p, W.chest[0] + 0.5, W.chest[1] - 0.4, 0.3);
    const looking = s.kind !== 'walk' && s.kind !== 'nap' && s.kind !== 'gone';
    st.lookT = looking ? st.lookT ?? t : null;
    const s2 = looking && t - st.lookT < late ? { ...s, kind: 'walk' } : s; // (it has not noticed yet)
    const want = Math.min(s.z - keep(s2), W.room[0] + 1.6), x = W.lane + 0.5, dz = want - p.pos.z;
    if (Math.abs(dz) < 0.12 && Math.abs(p.pos.x - x) < 0.3) return {};
    steer(p, x, want);
    return { KeyW: true, ShiftLeft: run(s2) };
  };
}
// the hush bridges: ride the lift up, then walk the stones. kind: skilled (echoes whenever it can, remembers every stone it saw, paces
// itself so it is never long on one stone), kid (remembers, but walks at full speed and waits at the end of what it knows), seeOnly
// (walks only while stones glow, stands still otherwise), naive (one echo, then straight on), straight / guess (no echo: straight on, or a
// guess at every stone)
export function hushBrain(Bdef, kind, i) {
  return (E, tr, t, st) => {
    const p = E.player, R = tr.sneaksense, B0 = R.bridges.find(q => q.b.id === Bdef.id), SS = E.SS, TOP = SS.TOP;
    const [lx, lz] = Bdef.lift, Lg = Bdef.landing, I = Bdef.islet;
    if (p.carry) return {};
    if (p.pos.y < TOP) return goKeys(p, lx + 0.5, lz + 0.5, 0.2); // (to the lift's pad)
    if (st.seed !== B0.seed) { st.seed = B0.seed; st.known = new Map(); st.echoed = 0; st.dwell = 0; st.cur = null; if (st.n) st.falls = (st.falls ?? 0) + 1; st.n = 1; } // (a fall: the stones moved, forget them)
    const ab = p.be?.abilities ?? [];
    const press = () => { if (R.doEcho(p, ab)) st.echoed++; };
    if (kind !== 'straight' && kind !== 'guess' && !(kind === 'naive' && st.echoed >= 1)) press();
    const lit = R.shown().filter(o => o.b === Bdef.id && o.lit > 0.25);
    if (kind === 'seeOnly') st.known = new Map();
    for (const o of lit) st.known.set(o.s.k, o.s);
    const key = (x, z) => `${x},${z}`, at = new Map([...st.known.values()].map(s => [key(s.x, s.z), s]));
    const onIslet = p.pos.x >= I.x0;
    if (onIslet) return goKeys(p, I.x0 + 2.5, (I.z0 + I.z1 + 1) / 2, 0.3);
    const here = [...B0.stones].find(s => p.pos.x >= s.x && p.pos.x < s.x + 2 && p.pos.z >= s.z && p.pos.z < s.z + 2) ?? null;
    if (kind === 'straight' || kind === 'naive') { steer(p, I.x0 + 3, p.pos.z); return { KeyW: true }; }
    if (kind === 'guess') { // a guess at every new stone: on east, or a step up or down the lane (the same for every device: seeded)
      const cx = here ? here.x + 1 : Lg.x1 + 2, cz = here ? here.z + 1 : lz + 0.5;
      if (!st.pick || st.pick.from !== key(cx, cz)) { const h = ((i * 31 + Math.floor(cx) * 7 + Math.floor(cz) * 13 + (st.falls ?? 0) * 17) % 5); st.pick = { from: key(cx, cz), to: h < 3 ? [cx + 2, cz] : h === 3 ? [cx, cz - 2] : [cx, cz + 2] }; }
      steer(p, ...st.pick.to); return { KeyW: true };
    }
    // the way through the stones it knows: from the stone you are on (or the landing) to the known stone furthest east (or the islet)
    const start = here ? key(here.x, here.z) : null, prev = new Map(), q = [];
    const first = here ? [here] : [...st.known.values()].filter(s => s.x === Lg.x1 + 1 && s.z <= lz + 1 && s.z + 1 >= lz - 1);
    for (const s of first) { prev.set(key(s.x, s.z), null); q.push(s); }
    let best = null;
    while (q.length) { const s = q.shift(); if (!best || s.x >= best.x) best = s; for (const [dx, dz] of [[2, 0], [0, 2], [0, -2], [-2, 0]]) { const k = key(s.x + dx, s.z + dz); if (at.has(k) && !prev.has(k) && !B0.dropT.has(at.get(k).k)) { prev.set(k, s); q.push(at.get(k)); } } }
    if (!best) return {}; // (nothing known yet: wait on the landing for the echo)
    const way = []; for (let s = best; s; s = prev.get(key(s.x, s.z))) way.unshift(s);
    const atEnd = best.x + 2 >= I.x0, next = here ? way[way.indexOf(here) + 1] : way[0];
    if (here && here !== st.cur) { st.cur = here; st.since = t; }
    const ready = R.canEcho(ab), on = here ? B0.on.get(here.k) ?? 0 : 0;
    if (!next) {
      if (atEnd && here) { steer(p, I.x0 + 2.5, here.z + 1); return { KeyW: true }; }
      return {}; // (the end of what it knows: wait for the next echo)
    }
    // pacing (skilled): never long on one stone, and on the last stone it knows when the echo comes back (and its ring reaches the
    // next stones): the time still to stand, less the walk, is spread over the stones ahead, at most 0.85 s each; the landing holds any time
    if (kind === 'skilled' && !atEnd) {
      const left = here ? way.length - 1 - way.indexOf(here) : way.length, wait = R.echo ? Math.max(0, SS.ECHO.cool - (R.t - R.echo.t)) : 0;
      const need = wait + 0.45 - left * 0.25;
      if (!here && need > left * 0.85) return {}; // (on the landing: wait there)
      if (here && on < Math.min(0.85, need / (left + 1))) return {};
    }
    void ready;
    return goKeys(p, next.x + 1, next.z + 1, 0.12);
  };
}

// B3 (overnight 2026-12-05/06), the Lantern Walk's ending: follow Snoozle in like walkBrain; once he naps, stand still by the cage until its
// lock comes undone, then lead the Hushcoon out of the back door. kind: skilled; kid (0.35 s late to start); chest (opens the chest first:
// walks there and back); dawdle (stands 2.6 s first); fidget (shuffles by the cage); wait (frees it, then waits inside for the nap to end);
// alone (frees it, then goes back down the tunnel the way it came)
export function prisonerBrain(how, kind = 'skilled') {
  const follow = walkBrain(how);
  return (E, tr, t, st) => {
    const p = E.player, R = tr.sneaksense, s = R.snoozle(), W = E.SS.WALK, P = R.prisoner, C = R.walk.W.cage;
    st.sp0 ??= R.counts.spotted ?? 0; if ((R.counts.spotted ?? 0) > st.sp0) return {};
    if (P.state === 'caged' && (s.kind !== 'nap' || !R.walk.inRoom && !st.napT)) { st.napT = null; return follow(E, tr, t, st); }
    st.napT ??= t;
    const late = kind === 'kid' ? 0.35 : kind === 'dawdle' ? 2.6 : 0;
    if (t - st.napT < late) return {};
    if (P.state === 'caged') {
      if (kind === 'chest' && !st.chest) { if (Math.hypot(W.chest[0] + 0.5 - p.pos.x, W.chest[1] - 0.4 - p.pos.z) < 0.4) st.chest = true; else return goKeys(p, W.chest[0] + 0.5, W.chest[1] - 0.4, 0.3); }
      const k = goKeys(p, C.x + 1.2, C.z, 0.2);
      if (Object.keys(k).length) return k;
      if (kind === 'fidget') return Math.floor(t / 0.4) % 2 ? { KeyS: true } : { KeyW: true };
      return {};
    }
    if (kind === 'wait') return {};
    if (kind === 'alone') return goKeys(p, W.lane + 0.5, W.room[0] - 2, 0.2);
    st.i ??= 0;
    const pts = [[W.door[0] - 0.6, W.door[1] + 0.5], [W.door[0] + 0.5, W.door[1] + 0.5], [W.door[0] + 3.5, W.door[1] + 0.5]];
    while (st.i < pts.length - 1 && Math.hypot(pts[st.i][0] - p.pos.x, pts[st.i][1] - p.pos.z) < 0.3) st.i++;
    return goKeys(p, pts[st.i][0], pts[st.i][1], 0.2);
  };
}

// B3 (overnight 2026-12-05/06), the Echo Path's ending: from the islet, find the lost Echobat's nook at the end of the hidden branch.
// kind: skilled (echoes from the islet's east edge, moves along the edge toward what it saw and echoes again until it knows the whole way
// to the nook, then walks it from memory); kid (the same, starts each walk 0.35 s late and walks a little slower); seeOnly (walks only while
// stones glow, forgets them as they fade); straight (no echo: straight east); guess (echoes once, then guesses at each stone it does not
// know). Nest = the branch's run object (tr.sneaksense.bridges, b.nest), I = the main islet.
export function nestBrain(kind, i = 0) {
  return (E, tr, t, st) => {
    const p = E.player, R = tr.sneaksense, SS = E.SS, TOP = SS.TOP, N = R.bridges.find(q => q.b.nest), I = N.b.landing, ab = p.be?.abilities ?? [];
    if (st.seed !== N.seed) { st.seed = N.seed; st.known = new Map(); st.nook = null; st.walking = false; st.wait = null; }
    const key = (x, z) => `${x},${z}`;
    const lit = R.shown().filter(o => o.b === N.b.id && o.lit > 0.25);
    if (kind === 'seeOnly') st.known = new Map();
    for (const o of lit) st.known.set(key(o.s.x, o.s.z), o.s);
    if (N.nook && R.lit(N.nook.x + 1, TOP + 0.5, N.nook.z + 1, N) > 0.25) st.nook = N.nook;
    if (kind === 'seeOnly' && !lit.length) st.nook = null;
    const here = N.stones.find(s => p.pos.x >= s.x && p.pos.x < s.x + 2 && p.pos.z >= s.z && p.pos.z < s.z + 2 && !N.dropT.has(s.k)) ?? null;
    const onIslet = p.pos.x < I.x1 + 1;
    if (kind === 'straight') { steer(p, p.pos.x + 5, p.pos.z); return { KeyW: true }; }
    if (onIslet && kind !== 'straight' && !(kind === 'guess' && st.echoed)) { if (R.doEcho(p, ab)) st.echoed = true; }
    // the way: BFS over known stones from the first column (or the stone you are on) to the nook
    const firstX = I.x1 + 1, at = new Map([...st.known.values()].map(s => [key(s.x, s.z), s]));
    const q = [], prev = new Map();
    for (const s of here ? [here] : [...st.known.values()].filter(s => s.x === firstX)) { prev.set(key(s.x, s.z), null); q.push(s); }
    let end = null, best = null;
    while (q.length) { const s = q.shift(); if (!best || s.x > best.x) best = s; if (st.nook && s.x + 2 === st.nook.x && s.z === st.nook.z) { end = s; break; } for (const [dx, dz] of [[2, 0], [0, 2], [0, -2], [-2, 0]]) { const k = key(s.x + dx, s.z + dz); if (at.has(k) && !prev.has(k) && !N.dropT.has(at.get(k).k)) { prev.set(k, s); q.push(at.get(k)); } } }
    if (kind === 'guess' && !onIslet) { // a guess at each new stone: on east, or a row up or down
      if (st.nook && here && here.x + 2 === st.nook.x) return goKeys(p, st.nook.x + 1, st.nook.z + 1, 0.15);
      const cx = here ? here.x + 1 : firstX + 1, cz = here ? here.z + 1 : p.pos.z;
      if (!st.pick || st.pick.from !== key(cx, cz)) { const h = (i * 31 + Math.floor(cx) * 7 + Math.floor(cz) * 13) % 5; st.pick = { from: key(cx, cz), to: h < 3 ? [cx + 2, cz] : h === 3 ? [cx, cz - 2] : [cx, cz + 2] }; }
      steer(p, ...st.pick.to); return { KeyW: true };
    }
    if (!end) {
      if (!onIslet) { if (kind === 'seeOnly' && best && here) { const nx = [...st.known.values()].find(s => Math.abs(s.x - here.x) + Math.abs(s.z - here.z) === 2 && s.x >= here.x); if (nx) return goKeys(p, nx.x + 1, nx.z + 1, 0.12); } return goKeys(p, I.x1 - 0.2, p.pos.z, 0.2); } // (back to the islet)
      if (kind === 'guess') { steer(p, firstX + 1, p.pos.z); return { KeyW: true }; }
      // on the islet: stand at the east edge level with the furthest stone seen (or the entry row) and wait for the next echo
      const z = best ? best.z + 1 : N.b.lift[1] + 0.5;
      return goKeys(p, I.x1 + 0.4, Math.max(I.z0 + 0.5, Math.min(I.z1 + 0.5, z)), 0.2);
    }
    const way = []; for (let s = end; s; s = prev.get(key(s.x, s.z))) way.unshift(s);
    if (kind === 'kid') { st.wait ??= t; if (t - st.wait < 0.35) return {}; }
    const next = here ? way[way.indexOf(here) + 1] : way[0];
    if (!here && onIslet && Math.abs(p.pos.z - (next.z + 1)) > 0.25) return goKeys(p, I.x1 + 0.4, next.z + 1, 0.12); // (along the islet's edge first, level with the first stone)
    if (!next) return goKeys(p, st.nook.x + 1, st.nook.z + 1, 0.15);
    const k = goKeys(p, next.x + 1, next.z + 1, 0.12);
    return kind === 'kid' && k.KeyW && Math.floor(t * 10) % 5 === 0 ? {} : k; // (a kid walks a bit slower)
  };
}
