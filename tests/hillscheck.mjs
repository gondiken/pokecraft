// Bumpy Hills (task A2, overnight 2026-12-05): the land in Node (src/bumpyhills.js through the real wobbleLand), a walk over standing cells
// (two free blocks over a solid one; up one block = a jump, any drop) with the steps as they are and as each one leaves them once done:
//   - outside the massif you walk to patch 21 and the Landslide's mouth, never into a valley, onto the plateau or the summit
//   - owner 2026-12-07: the foot is reached only through the Ink Marsh's far end once Rubbit is free (never from the rest of the hilltop,
//     never with its end wall up; the ink rapids at the marsh's mouth push everyone back out, so the walk never steps in them)
//   - owner 2026-12-07 (the square page): a creature that can do EVERYTHING (walk, jump, climb any wall it can grip, fly up to the cloud
//     ceiling, swim) never gets from the Camp into the marsh, the castle's foot, the castle, Clockwork Toytown or the Big Knot but up the
//     ink rapids (which push it back: tests/waysbots.mjs runRapids); with the rapids it gets into the marsh and no further
//   - once dug: the first valley (patches 22, 23) and the crossing's south end, not the second valley
//   - once pushed: the second valley (24, 25), never up onto the plateau (the Stone Fall is the only way up: climbed)
//   - from the Stone Fall's top: the plateau (26) and the fan's grate, never the summit (27: only the fan's wind)
//   - no way round: every face of the massif from y 21 up is ice (noGrip), but the Stone Fall's 7 columns; its top (29) and the summit's
//     (40) are over the wings' cloud ceiling (26); the massif keeps 13 blocks from the page's edge (out of bounds would grip)
//   - every patch ring 100 % walkable where it stands
//   node tests/hillscheck.mjs
import { pathToFileURL } from 'node:url';
import { wobbleEnv } from './wobblenode.mjs';

export async function checkHills() {
  const E = await wobbleEnv(), { w, B } = E, H = await import('../src/bumpyhills.js'), { HillsRun } = await import('../src/hillsrun.js');
  const { BLOCKS } = await import('../src/blocks.js'), L = E.L, M = await import('../src/inkmarsh.js');
  w.setLive = (x, y, z, id) => { if (w.inBounds(x, y, z)) w.data[w.index(x, y, z)] = id; };
  const problems = [], out = {}, P = await import('../src/pagelands.js'), R = M.RAPIDS;
  const rapidsCell = (x, z) => x >= R.x0 && x <= R.x1 && z >= R.z0 && z <= R.z1;
  const solid = (x, y, z) => w.isSolid(x, y, z), free = (x, y, z) => !solid(x, y, z);
  const standable = (x, y, z) => solid(x, y - 1, z) && free(x, y, z) && free(x, y + 1, z);
  // every standing cell reachable from (x, y, z) within the box round the hills
  const X0 = H.HILLS.x0 - 12, X1 = Math.min(w.W - 1, H.HILLS.x1), Z0 = H.HILLS.z0 - 12, Z1 = Math.min(w.D - 1, H.HILLS.z1);
  function walk(x, y, z) {
    const seen = new Set(), todo = [[x, y, z]], key = (x, y, z) => `${x},${y},${z}`;
    seen.add(key(x, y, z));
    while (todo.length) {
      const [cx, cy, cz] = todo.pop();
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, nz = cz + dz;
        if (nx < X0 || nx > X1 || nz < Z0 || nz > Z1 || rapidsCell(nx, nz)) continue;
        let ny = null;
        if (standable(nx, cy, nz)) ny = cy;
        else if (standable(nx, cy + 1, nz) && free(cx, cy + 2, cz)) ny = cy + 1; // (a jump: one block up)
        else if (free(nx, cy, nz) && free(nx, cy + 1, nz)) { for (let y2 = cy - 1; y2 > 0; y2--) if (standable(nx, y2, nz)) { ny = y2; break; } } // (off an edge)
        if (ny == null || seen.has(key(nx, ny, nz))) continue;
        seen.add(key(nx, ny, nz)); todo.push([nx, ny, nz]);
      }
    }
    const cols = new Map(); for (const k of seen) { const [a, b, c] = k.split(',').map(Number); const ck = `${a},${c}`; cols.set(ck, Math.max(cols.get(ck) ?? -1, b)); }
    return { seen, at: (x, z, minY = 0) => [...seen].some(k => { const [a, b, c] = k.split(',').map(Number); return a === x && c === z && b >= minY; }), cols, n: seen.size };
  }
  const where = r => {
    const has = {};
    for (const k of r.seen) {
      const [x, y, z] = k.split(',').map(Number), leg = H.legOf({ x: x + 0.5, y, z: z + 0.5 });
      if (H.inBox(H.SUMMIT, x, z) && y > H.SUMMIT.top) has.summit = true;
      else if (H.inMassif(x, z) && y > H.MASSIF.top) has.plateau = true;
      else if (H.inBox(H.VALLEY_B, x, z)) has.valleyB = true;
      else if (H.inBox(H.VALLEY_A, x, z)) has.valleyA = true;
      else if (leg === 0 && !H.inMassif(x, z)) has.outside = true;
    }
    return has;
  };
  const patchAt = (r, id) => { const q = H.HILL_PATCHES.find(p => p.id === id); return r.at(q.x, q.z); };
  const run = new HillsRun(w, w.setLive);
  const steps = {};
  // 0: as built
  const g0 = L.heightAt(H.SLIDE.start[0], H.SLIDE.start[2]) + 1, r0 = walk(Math.floor(H.SLIDE.start[0]), g0, Math.floor(H.SLIDE.start[2]));
  steps.built = where(r0);
  if (!steps.built.outside || !patchAt(r0, 21)) problems.push('outside: patch 21 or the open land is not reachable from the Landslide\'s mouth');
  if (steps.built.valleyA || steps.built.valleyB || steps.built.plateau || steps.built.summit) problems.push(`as built, on foot you reach ${Object.keys(steps.built)}`);
  // the camp to the hills on foot
  const inFoot = r => [...r.seen].some(k => { const [x, , z] = k.split(',').map(Number); return H.inFoot(x, z); });
  out.fromMarshShut = inFoot(walk(214, M.INK.y, 200));
  if (out.fromMarshShut) problems.push('the castle\'s foot can be walked to from the marsh with its end wall up');
  const exit = M.exitCells(); for (const [x, y, z] of exit) w.setLive(x, y, z, B.AIR);
  const rm = walk(214, M.INK.y, 200); out.fromMarsh = inFoot(rm) && rm.at(Math.floor(H.SLIDE.start[0]), Math.floor(H.SLIDE.start[2]));
  if (!out.fromMarsh) problems.push('the Landslide\'s mouth cannot be walked to from the marsh once its end wall is gone');
  out.fromHill = inFoot(walk(195, M.INK.y, 160)) || inFoot(walk(222, M.INK.y, 105));
  if (out.fromHill) problems.push('the castle\'s foot can be walked to from the cave hill without going through the marsh');
  for (const [x, y, z] of exit) w.setLive(x, y, z, B.ICE);
  // 1: dug
  run.keys(['pw:wobble:hills:dig']);
  const r1 = walk(Math.floor(H.SLIDE.start[0]), g0, Math.floor(H.SLIDE.start[2])); steps.dug = where(r1);
  if (!steps.dug.valleyA || !patchAt(r1, 22) || !patchAt(r1, 23)) problems.push('once dug: the first valley or its patches 22, 23 cannot be reached');
  if (steps.dug.valleyB || steps.dug.plateau || steps.dug.summit) problems.push(`once dug, on foot you also reach ${Object.keys(steps.dug)}`);
  // 2: pushed
  run.keys(['pw:wobble:hills:dig', 'pw:wobble:hills:push']);
  const r2 = walk(Math.floor(H.SLIDE.start[0]), g0, Math.floor(H.SLIDE.start[2])); steps.pushed = where(r2);
  if (!steps.pushed.valleyB || !patchAt(r2, 24) || !patchAt(r2, 25) || !r2.at(Math.floor(H.CLIMB.start[0]), Math.floor(H.CLIMB.start[2]))) problems.push('once pushed: the second valley, its patches 24, 25 or the Stone Fall\'s foot cannot be reached');
  if (steps.pushed.plateau || steps.pushed.summit) problems.push(`once pushed, on foot you also reach ${Object.keys(steps.pushed)}`);
  // 3: from the Stone Fall's top (climbed)
  const top = H.MASSIF.top + 1, r3 = walk(Math.floor(H.CLIMB.start[0]), top, H.CLIMB.face); steps.climbed = where(r3);
  if (!steps.climbed.plateau || !patchAt(r3, 26) || !r3.at(Math.floor(H.FAN.start[0]), Math.floor(H.FAN.start[2]))) problems.push('from the Stone Fall\'s top: the plateau, patch 26 or the fan cannot be reached');
  if (steps.climbed.summit) problems.push('from the plateau the summit can be walked or jumped onto');
  // owner 2026-12-12: the Fan Ledge (the second fan's) is only reached by the first fan's wind, and the summit from it only by the second's
  out.ledgeOnFoot = r3.at(H.LEDGE.x0 + 3, H.LEDGE.z0 + 3, H.LEDGE.top + 1);
  if (out.ledgeOnFoot) problems.push('the Fan Ledge can be walked or jumped onto from the plateau');
  const rl = walk(H.LEDGE.x0 + 3, H.LEDGE.top + 1, H.LEDGE.z0 + 3); out.ledgeToSummit = where(rl).summit ?? false;
  if (out.ledgeToSummit) problems.push('the summit can be walked or jumped onto from the Fan Ledge');
  // 4: the summit (the fan): patch 27 on it
  const r4 = walk(Math.floor(H.FAN.x), H.SUMMIT.top + 1, H.SUMMIT.z1 - 2);
  if (!patchAt(r4, 27)) problems.push('on the summit, patch 27 cannot be reached');
  // no way round: ice on every face from ICE_FROM up but the Stone Fall's columns; tops over the cloud ceiling; away from the page's edge
  let bare = 0; const bares = [];
  const rocks = new Set(H.HIGH_ROCKS.flatMap(P => P.rocks.flatMap(R => R.cells.map(([x, z]) => x + ',' + z)))), rockCell = (x, z) => rocks.has(x + ',' + z);
  for (let x = H.MASSIF.x0 - 1; x <= H.MASSIF.x1 + 1; x++) for (let z = H.MASSIF.z0 - 1; z <= H.MASSIF.z1 + 1; z++) for (let y = H.ICE_FROM; y <= H.SUMMIT.top; y++) {
    const id = w.get(x, y, z); if (!w.inBounds(x, y, z) || !solid(x, y, z)) continue;
    const open = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => w.inBounds(x + dx, y, z + dz) && !solid(x + dx, y, z + dz) && w.get(x + dx, y, z + dz) !== B.WATER);
    if (!open || BLOCKS[id]?.noGrip) continue;
    const cliff = x >= H.CLIMB.x0 && x <= H.CLIMB.x1 && z === H.CLIMB.face || rockCell(x, z); // (a high-ground rock in a ring: two blocks over the ring, nothing to reach)
    const stand = !solid(x, y + 1, z); // (a top block: you stand on it, nothing to climb past it)
    if (!cliff && !stand) { bare++; if (bares.length < 6) bares.push([x, y, z, id]); }
  }
  out.bare = bare;
  if (bare) problems.push(`${bare} grippable blocks on the massif's faces from y ${H.ICE_FROM} up (${JSON.stringify(bares)})`);
  out.ceiling = w.flyCeiling;
  if (!(H.MASSIF.top >= w.flyCeiling + 2 && H.SUMMIT.top >= w.flyCeiling + 2)) problems.push(`the tops (${H.MASSIF.top}, ${H.SUMMIT.top}) are not over the cloud ceiling ${w.flyCeiling}`);
  out.edge = { east: w.W - 1 - H.MASSIF.x1 }; // (owner 2026-12-07: it reaches the page's east edge, which nobody grips: player.js wallsBeside)
  // owner 2026-12-07: everything at once from the Camp (a superset of every creature): into free cells only; up or sideways only where you
  // could fly (y <= the cloud ceiling) or hold on (a grippable block beside, inside the page); down always; never into the rapids
  const ceil = w.flyCeiling, W = w.W, Dp = w.D, HH = 48, idx = (x, y, z) => (y * Dp + z) * W + x;
  const hold = (x, y, z) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => { const a = x + dx, c = z + dz; if (a < 0 || c < 0 || a >= W || c >= Dp) return false; const id = w.get(a, y, c); return solid(a, y, c) && !BLOCKS[id]?.noGrip; });
  function reachAll(sx, sy, sz, rapidsOpen) {
    const seen = new Uint8Array(W * Dp * HH), q = new Int32Array(W * Dp * HH), par = new Int32Array(W * Dp * HH).fill(-1); let h = 0, t = 0, from = -1;
    const push = (x, y, z) => { const i = idx(x, y, z); if (seen[i]) return; seen[i] = 1; par[i] = from; q[t++] = i; };
    push(sx, sy, sz);
    while (h < t) {
      const i = q[h++], x = i % W, z = Math.floor(i / W) % Dp, y = Math.floor(i / (W * Dp)); from = i;
      for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]]) {
        const nx = x + dx, ny = y + dy, nz = z + dz;
        if (nx < 0 || nz < 0 || ny < 1 || nx >= W || nz >= Dp || ny >= HH || seen[idx(nx, ny, nz)] || solid(nx, ny, nz)) continue;
        if (!rapidsOpen && rapidsCell(nx, nz) && ny >= R.w - R.deep + 1 && ny < R.roof) continue;
        const up = dy > 0 || (dy === 0 && !solid(nx, ny - 1, nz)); // (a move that needs flying or holding on: not down, not onto ground)
        if (up && !(ny <= ceil || hold(nx, ny, nz) || hold(x, y, z))) continue;
        push(nx, ny, nz);
      }
    }
    const got = { marsh: false, foot: false, castle: false, toytown: false, knot: false };
    for (let k = 0; k < t; k++) {
      const i = q[k], x = i % W, z = Math.floor(i / W) % Dp, y = Math.floor(i / (W * Dp));
      if (y >= M.INK.y && M.inWalls({ x: x + 0.5, y, z: z + 0.5 })) { /* (Glowcap Caves run under it) */ if (!got.marsh && process.env.HC_PATH) { const path = []; for (let j = i; j >= 0 && path.length < 400; j = par[j]) path.push([j % W, Math.floor(j / (W * Dp)), Math.floor(j / W) % Dp]); console.log('PATH', JSON.stringify(path.reverse().filter((_, k, a) => k % 4 === 0 || k > a.length - 30))); } got.marsh = true; }
      if (H.inFoot(x, z)) got.foot = true;
      if (H.inMassif(x, z) && (y > H.MASSIF.top || H.inBox(H.VALLEY_A, x, z) || H.inBox(H.VALLEY_B, x, z))) got.castle = true;
      const l = P.landAt(x, z);
      // (2026-12-11: Clockwork Toytown is open, through its gate from Doodle Downs: not checked here, tests/toytownbots.mjs plays its way)
      if (l === 'knot') got.knot = true;
    }
    return { got, n: t };
  }
  const cy = L.heightAt(L.CAMP.x, L.CAMP.z) + 1, shut = reachAll(Math.floor(L.CAMP.x), cy, Math.floor(L.CAMP.z), false), open = reachAll(Math.floor(L.CAMP.x), cy, Math.floor(L.CAMP.z), true);
  out.everything = { shut: shut.got, open: open.got, cells: shut.n };
  const leak = Object.entries(shut.got).filter(([, v]) => v).map(([k]) => k);
  if (leak.length) problems.push(`a creature that can do everything gets from the Camp into ${leak} without the ink rapids`);
  if (!open.got.marsh) problems.push('even up the ink rapids the marsh cannot be reached (the test of the test)');
  if (open.got.foot || open.got.castle || open.got.toytown || open.got.knot) problems.push(`up the rapids, with the marsh's end wall up, it also gets into ${Object.entries(open.got).filter(([k, v]) => v && k !== 'marsh').map(([k]) => k)}`);
  for (const [name, at] of [['plateau', [Math.floor(H.FAN.start[0]), H.MASSIF.top + 1, Math.floor(H.FAN.start[2])]], ['foot', [Math.floor(H.SLIDE.start[0]), L.heightAt(H.SLIDE.start[0], H.SLIDE.start[2]) + 1, Math.floor(H.SLIDE.start[2])]]]) {
    const r = reachAll(...at, true); out.everything[name] = r.got; // (the steps are done by now: the castle is open from its foot)
    if (r.got.toytown || r.got.knot) problems.push(`from the castle's ${name} a creature that can do everything gets into ${r.got.toytown ? 'Toytown' : 'the Big Knot'}`);
  }
  // the west side: the massif stands against Glowcap Caves' hill (owner 2026-12-07). Its top (y 20) must be under ICE_FROM, so a climber
  // standing on it meets ice
  out.caveTop = Math.max(...Array.from({ length: H.MASSIF.z1 - H.MASSIF.z0 + 1 }, (_, i) => L.heightAt(H.MASSIF.x0 - 1, H.MASSIF.z0 + i)));
  if (out.caveTop > H.ICE_FROM - 1) problems.push(`west of the massif the ground reaches ${out.caveTop}: a climb from it skips the ice`);
  out.steps = Object.fromEntries(Object.entries(steps).map(([k, v]) => [k, Object.keys(v).join('+')]));
  out.cells = { built: r0.n, dug: r1.n, pushed: r2.n, plateau: r3.n, summit: r4.n };
  return { problems, out };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = await checkHills();
  console.log(JSON.stringify(r.out, null, 1));
  for (const p of r.problems) console.log('PROBLEM', p);
  console.log(r.problems.length ? `${r.problems.length} problems` : 'ok');
  process.exit(r.problems.length ? 1 : 0);
}
