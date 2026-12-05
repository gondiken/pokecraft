// Chapter 3 (owner 2026-12-05): the pure rules of the abilities that act on YOU (src/selfabilities.js): Hide, Rewind, Sense alerts.
// node tests/selfcheck.mjs -> prints problems, exits 1 if any. Also used by the spec `self`.
import { Rewinds, HIDE, SELF_REWIND, SENSE_ALERT, hideable, pickLook, Hiding, Trail, SenseAlerts, arrowAngle, arrowAngle3 } from '../src/selfabilities.js';
import { B } from '../src/blocks.js';
import { HoleSync } from '../src/friendholes.js';

export function selfProblems() {
  const bad = [];
  const ok = (c, s) => { if (!c) bad.push(s); };
  // pickLook: a meadow of grass with a stone under you -> stone counts double but grass wins by numbers; water / air never
  const meadow = (x, y, z) => (y < 10 ? B.DIRT : y === 10 ? B.GRASS : B.AIR);
  ok(pickLook(meadow, 5.5, 11, 5.5) === B.GRASS, 'meadow: hide as grass');
  ok(pickLook((x, y, z) => (y <= 10 ? B.WATER : B.AIR), 5, 11, 5) === null, 'water: nothing to hide as');
  ok(pickLook(() => B.AIR, 5, 30, 5) === null, 'air: nothing to hide as');
  ok(!hideable(B.CHEST) && !hideable(B.ICE) && !hideable(B.CLOUD) && hideable(B.STONE), 'hideable blocks');
  const cave = (x, y, z) => (y === 1 || y >= 6 ? B.STONE : B.AIR);
  ok(pickLook(cave, 3, 2, 3) === B.STONE, 'cave: stone');
  // Hiding
  const h = new Hiding();
  ok(h.word(0, false, B.GRASS) === null, 'no Hide! in the air');
  ok(h.word(0, true, null) === null, 'no Hide! with nothing round you');
  ok(h.press(0, true, B.GRASS) === 'hid' && h.hidden && h.speedK() === HIDE.creep, 'Hide! hides and slows to a creep');
  ok(h.word(1, true, B.GRASS) === HIDE.out, 'hidden: Pop out!');
  ok(h.step(1, { onGround: true }) === null && h.hidden, 'standing / creeping keeps you hidden');
  ok(h.step(1.1, { onGround: true, sprint: true }) === 'sprint' && !h.hidden, 'sprinting pops you out');
  ok(h.press(1.2, true, B.GRASS) === null, 'a short wait before hiding again');
  ok(h.press(2, true, B.GRASS) === 'hid', 'hide again');
  ok(h.step(2.1, { onGround: true, jump: true }) === 'jump', 'a jump pops you out');
  h.press(3, true, B.GRASS);
  ok(h.step(3.05, { onGround: false }) === null, 'a bump just after hiding is no fall');
  ok(h.step(3.5, { onGround: false }) === 'air', 'falling off pops you out');
  h.press(4, true, B.GRASS); ok(h.press(4.1, true, B.GRASS) === 'out', 'the button again pops you out');
  // Trail and Rewind at 60 and 20 fps: back to where you were 3 s ago, then a wait
  for (const fps of [60, 20]) {
    const T = new Trail(); let t = 0;
    for (; t < 5; t += 1 / fps) T.push(t, t * 4, 10, 0, 0); // walking +x at 4 b/s
    ok(T.ready(t), `${fps} fps: ready after 5 s`);
    const path = T.start(t); ok(path && path.length > 5, `${fps} fps: a path`);
    let end = null; for (let s = t; s < t + 1; s += 1 / fps) { const a = T.at(s); if (a) end = a; if (a?.done) break; }
    const want = (t - SELF_REWIND.back) * 4;
    ok(end?.done && Math.abs(end.x - want) < 4 * SELF_REWIND.every + 0.3, `${fps} fps: back about 3 s (${end?.x?.toFixed(2)} vs ${want.toFixed(2)})`);
    ok(!T.ready(t + 2), `${fps} fps: then it waits`);
    for (let s = t + 1; s < t + SELF_REWIND.cool + 1; s += 1 / fps) T.push(s, 0, 10, 0, 0);
    ok(T.ready(t + SELF_REWIND.cool + 1), `${fps} fps: ready again after the wait`);
  }
  const J = new Trail(); for (let t = 0; t < 4; t += 0.05) J.push(t, t < 2 ? 0 : 50, 10, 0, 0); // a puff back at 2 s
  const jp = J.start(4); ok(jp && jp.every(q => q.x === 50), 'a puff starts the trail again: never back through it');
  // Sense alerts: the ring reaches the near one first, the far one never; marks fade after SENSE_ALERT.show
  const S = new SenseAlerts(), echo = { x: 0, y: 0, z: 0, t: 0 };
  const targets = [{ id: 'a', x: 2, y: 0, z: 0 }, { id: 'b', x: 8, y: 0, z: 0 }, { id: 'c', x: 20, y: 0, z: 0 }];
  const order = [];
  for (let t = 0; t < 2; t += 1 / 60) for (const q of S.step(echo, t, targets)) order.push(q.id);
  ok(order.join() === 'a,b', `sensed in order, far one never (${order})`);
  ok(S.marks(1).length === 2 && S.marks(SENSE_ALERT.show + 1).length === 0, 'marks shown, then gone');
  S.step(echo, SENSE_ALERT.show + 1, targets); ok(S.list.size === 0, 'old marks dropped');
  ok(Math.abs(arrowAngle(0, 0, 0, 0, -5)) < 1e-9, 'arrow: straight ahead = up');
  ok(arrowAngle(0, 0, 0, 5, 0) > 1.5, 'arrow: right of you = right');
  ok(Math.abs(arrowAngle3(0, 0, 0, 0, 0, 1, 12, 3)) < 0.2, 'arrow 3D: high over you (even a little behind) = up');
  ok(Math.abs(Math.abs(arrowAngle3(0, 0, 0, 0, 0, 0, -12, 3)) - Math.PI) < 0.2, 'arrow 3D: far below you = down');
  ok(Math.abs(arrowAngle3(0, 0, 0, 0, 0, 5, 0.5, 0) - arrowAngle(0, 0, 0, 5, 0)) < 1e-9, 'arrow 3D: a level mark = the flat arrow');
  { const s3 = new SenseAlerts(), got = s3.step({ x: 0, y: 0, z: 0, t: 0 }, 1, [{ id: 'up', kind: 'wild', x: 1, y: SENSE_ALERT.r - 2, z: 1 }]); ok(got.length === 1, 'Sense reaches a creature right over you (3D)'); }
  { const tr = new Trail(); tr.replay = { t: 0, path: [{ t: 0, x: 1, y: 2, z: 3, yaw: 0 }] }; const r = tr.at(0.2); ok(r && r.x === 1 && r.z === 3, 'a rewind path of one point (a long stall) still replays'); }
  // owner 2026-12-05: Rewind! takes everything near you back too (a trail per thing), at 60 and 20 fps the same 3 s
  for (const fps of [60, 20]) {
    const R = new Rewinds(), a = { k: 'a' }, b = { k: 'b' }; let t = 0;
    for (; t < 5; t += 1 / fps) R.record(t, [{ key: a, x: t * 2, y: 0, z: 0 }, { key: b, x: 0, y: 0, z: -t }]);
    const n = R.start(t); let end = null;
    for (let s = t; s < t + 1; s += 1 / fps) { const m = R.at(s); if (m.size) end = m; }
    ok(n === 2 && Math.abs(end.get(a).x - (t - SELF_REWIND.back) * 2) < 0.5 && Math.abs(end.get(b).z + (t - SELF_REWIND.back)) < 0.3 && !R.busy, `${fps} fps: two creatures go back about 3 s with you (${end.get(a).x.toFixed(2)}, ${end.get(b).z.toFixed(2)})`);
    for (let s = t + 1; s < t + 1 + SELF_REWIND.keep + 0.5; s += 1 / fps) R.record(s, [{ key: a, x: 0, y: 0, z: 0 }]);
    ok(R.trails.size === 1, `${fps} fps: a thing gone for ${SELF_REWIND.keep} s is forgotten`);
  }
  const F = new Trail(); for (let t = 0; t < 2; t += 0.05) F.push(t, t, 0, 0, 0); F.used = 1.9;
  ok(!F.ready(2) && F.start(2, true) && F.used === 1.9, "a friend's rewind pulls you back without using up your own wait");
  // owner 2026-12-05: a friend's dug holes open on your screen and fill again when theirs fill; never yours
  const cells = new Map(), io = { get: (x, y, z) => cells.get(`${x},${y},${z}`) ?? 1, set: (x, y, z, id) => cells.set(`${x},${y},${z}`, id), ok: (x, y, z) => (cells.get(`${x},${y},${z}`) ?? 1) === 1, mine: (x) => x === 9 };
  const H = new HoleSync();
  H.step([[1, 5, 1], [2, 5, 1]], io); const open1 = io.get(1, 5, 1) === 0 && io.get(2, 5, 1) === 0;
  H.step([[2, 5, 1]], io); const back1 = io.get(1, 5, 1) === 1 && io.get(2, 5, 1) === 0;
  H.step([[9, 5, 1]], io); cells.set('9,5,1', 0); H.step([], io);
  ok(open1 && back1 && io.get(2, 5, 1) === 1 && io.get(9, 5, 1) === 0 && H.size === 0, "friends' holes open, fill back when theirs fill, never fill one you dug there too");
  return bad;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const bad = selfProblems();
  console.log(bad.length ? bad.join('\n') : 'self: all good');
  process.exit(bad.length ? 1 : 0);
}
