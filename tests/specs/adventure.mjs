// Owner 2026-12-06 ("I want these missions to lead to each other ... like an adventure"): adventure.js' trail through Wobbleland.
// A newcomer is told, "Where to go" shows the next step on top; freeing a step's friend = the friend tells where the next one is and the
// arrow goes there by itself; done out of order = skipped; the last one = the end words. Real W walks toward the arrow. Owner
// 2026-12-07: the ink rapids (only Mossback swims up them, real keys on its back), the marsh's end opening onto Scribble Castle's foot,
// the Big Knot's cliffs and Toytown's open gate, with real W.
import { openGame, newGame, waitFor } from '../helpers.mjs';
import { intoWobble } from './wobble.mjs';
const frames = (page, n = 3) => page.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
export default async function ({ browser, base, t }) {
  const page = await openGame(browser, base, {});
  await newGame(page, 0);
  await page.evaluate(() => { const g = window.pokecraft; window.__toasts = []; const t0 = g.ui.toast.bind(g.ui); g.ui.toast = (m, ...a) => { window.__toasts.push(String(m)); return t0(m, ...a); }; });
  await intoWobble(page, { creature: true });
  await waitFor(page, () => window.__toasts.some(m => m.startsWith('🗺️')), null, 60000).catch(() => {});
  const a = await page.evaluate(() => { const g = window.pokecraft, top = g.nav.rows()[0]; return { top: top?.dest.label, group: top?.dest.group, chose: g.nav.choice?.id ?? null, toast: window.__toasts.find(m => m.startsWith('🗺️')) }; });
  t.ok(a.top === 'Adventure: Glass Maze (1 / 13)' && a.group === 'quest' && !a.chose && /Glass Maze/.test(a.toast || ''), `a newcomer: told where the adventure starts, "Where to go" shows it on top, the arrow still free (${JSON.stringify(a)})`);
  // Puzzlet freed: its tip and the arrow to the Echo Path
  await page.evaluate(() => { window.pokecraft.beaten.push('pw:wobble:puzzlet'); window.__toasts = []; });
  await waitFor(page, () => window.pokecraft.nav.choice?.id === 'adventure', null, 60000).catch(() => {});
  await frames(page, 4);
  const b = await page.evaluate(() => { const g = window.pokecraft; return { label: g.nav.choice?.label, toast: window.__toasts.find(m => m.startsWith('🗺️')), guide: document.getElementById('guide')?.textContent || '' }; });
  t.ok(/Echo Path \(2 \/ 13\)/.test(b.label || '') && /Puzzlet/.test(b.toast || '') && /Echo Path/.test(b.guide), `Puzzlet freed: it says where the next friend is and the arrow goes to the Echo Path (${JSON.stringify(b)})`);
  // walking toward the arrow with real keys gets closer
  const d0 = await page.evaluate(() => { const g = window.pokecraft, a = g.nav.choice.target(g).aim(g.player.pos); return Math.hypot(a.x - g.player.pos.x, a.z - g.player.pos.z); });
  await page.evaluate(() => { const g = window.pokecraft, a = g.nav.choice.target(g).aim(g.player.pos); g.player.yaw = Math.atan2(-(a.x - g.player.pos.x), -(a.z - g.player.pos.z)); });
  await page.keyboard.down('w'); await frames(page, 40); await page.keyboard.up('w');
  const d1 = await page.evaluate(() => { const g = window.pokecraft, a = g.nav.choice.target(g).aim(g.player.pos); return Math.hypot(a.x - g.player.pos.x, a.z - g.player.pos.z); });
  t.ok(d1 < d0 - 1, `W toward the arrow gets closer (${d0.toFixed(1)} -> ${d1.toFixed(1)})`);
  // out of order: everything up to Mossback done at once -> the Ink Marsh, with Mossback's words
  await page.evaluate(async () => { const g = window.pokecraft, { ADVENTURE } = await import('/src/adventure.js'); for (const s of ADVENTURE.slice(0, 8)) if (!g.beaten.includes(s.key)) g.beaten.push(s.key); window.__toasts = []; });
  await waitFor(page, () => /Ink Marsh/.test(window.pokecraft.nav.choice?.label || ''), null, 60000).catch(() => {});
  const c = await page.evaluate(() => ({ label: window.pokecraft.nav.choice?.label, toast: window.__toasts.find(m => m.startsWith('🗺️')) }));
  t.ok(/Ink Marsh \(9 \/ 13\)/.test(c.label || '') && /Marsh Landing/.test(c.toast || ''), `Mossback well again: the Ink Marsh next, Mossback ferries you to the Marsh Landing (${JSON.stringify(c)})`);
  // owner 2026-12-07 ("why can't that river be crossed only with mossback ...", then "technically I could fly over it"): the ink rapids are
  // the marsh's only door. From the lake in front of them the arrow says to ride Mossback; real W into them sweeps you back out, with words
  const arrow = () => page.evaluate(() => { const g = window.pokecraft, a = g.nav.choice?.target(g).aim(g.player.pos); return { x: a?.x, z: a?.z, text: a?.text?.('↓', 9) ?? '', guide: document.getElementById('guide')?.textContent || '' }; });
  const put = (x, y, z, yaw) => page.evaluate(([x, y, z, yaw]) => { const p = window.pokecraft.player; p.pos.set(x, y, z); p.vel.set(0, 0, 0); p.yaw = yaw; p.pitch = 0; window.__toasts = []; }, [x, y, z, yaw]);
  const M = await page.evaluate(async () => { const m = await import('/src/inkmarsh.js'), h = await import('/src/bumpyhills.js'), pl = await import('/src/pagelands.js'), hg = await import('/src/hurtgiant.js'); return JSON.parse(JSON.stringify({ R: m.RAPIDS, INK: m.INK, EXIT: m.EXIT, STEPS: h.STEPS_DOWN, FOOT: h.FOOT, T: pl.TOYTOWN, G: hg.GIANT, S: hg.STOPS })); });
  const mid = (M.R.x0 + M.R.x1 + 1) / 2;
  await put(mid, 21, M.R.z0 - 3.5, Math.PI); await frames(page, 3);
  const r1 = await arrow();
  await page.keyboard.down('w');
  await waitFor(page, () => window.__toasts.some(m => /ink rapids/.test(m)), null, 60000).catch(() => {});
  await frames(page, 30);
  await page.keyboard.up('w');
  const r2 = await page.evaluate(() => { const g = window.pokecraft; return { z: +g.player.pos.z.toFixed(1), toast: window.__toasts.find(m => /ink rapids/.test(m)) }; });
  t.ok(/Ride Mossback/.test(r1.text) && r2.toast && r2.z < M.R.z1 - 2, `the ink rapids: the arrow says "${r1.text}", real W into them is swept back (z ${r2.z}, "${r2.toast}")`);
  // Mossback swims you up: on its pad at home (real W), to the fort, out of its gate (real W), up the rapids onto the Marsh Landing
  const pad = await page.evaluate(() => window.pokecraft.world.trials.giant.pad());
  await put(pad.x - 2.2, 21, pad.z, -Math.PI / 2); await frames(page, 2);
  const face = to => page.evaluate(q => { const p = window.pokecraft.player; p.yaw = Math.atan2(-(q.x - p.pos.x), -(q.z - p.pos.z)); }, to);
  await face(pad); await page.keyboard.down('w');
  await waitFor(page, () => !!window.pokecraft.player.carry, null, 30000).catch(() => {});
  await page.keyboard.up('w');
  await waitFor(page, () => window.pokecraft.world.trials.giant.state === 'docked' && !window.pokecraft.player.carry, null, 120000).catch(() => {});
  await face({ x: M.G.gate.x - 1.5, z: M.G.z }); await page.keyboard.down('w');
  await waitFor(page, () => !!window.pokecraft.player.carry, null, 30000).catch(() => {});
  await page.keyboard.up('w');
  await waitFor(page, () => { const g = window.pokecraft; return g.world.trials.giant.at === 'land' && !g.player.carry; }, null, 120000).catch(() => {});
  const r2b = await page.evaluate(async () => { const g = window.pokecraft, m = await import('/src/inkmarsh.js'); return { at: g.world.trials.giant.at, inside: m.inWalls(g.player.pos), z: +g.player.pos.z.toFixed(1), toast: window.__toasts.find(x => /Marsh Landing/.test(x)) || '' }; });
  t.ok(r2b.at === 'land' && r2b.inside, `Mossback with real keys: home -> the fort -> out of its gate -> up the rapids onto the Marsh Landing (${JSON.stringify(r2b)})`);
  // Rubbit freed: the marsh's end wall is gone; from Rubbit's spot the arrow leads out of it, and real W walks down the steps to the castle
  await page.evaluate(() => { const g = window.pokecraft; if (!g.beaten.includes('pw:wobble:inkclean')) g.beaten.push('pw:wobble:inkclean'); });
  await waitFor(page, () => /Scribble Castle/.test(window.pokecraft.nav.choice?.label || ''), null, 60000).catch(() => {});
  await frames(page, 4);
  const wall = await page.evaluate(E => { const w = window.pokecraft.world; return [w.get(E.x0, 21, E.z), w.get(E.x1, 24, E.z)]; }, M.EXIT);
  await put(M.INK.pal[0], 21, M.INK.pal[1] + 1, Math.PI); await frames(page, 3);
  const r3 = await arrow();
  await page.keyboard.down('w');
  await waitFor(page, z => window.pokecraft.player.pos.z > z, M.STEPS.z1 + 1.5, 90000).catch(() => {});
  await page.keyboard.up('w'); await frames(page, 3);
  const r4 = await page.evaluate(() => { const g = window.pokecraft; const w = g.world, q = g.player.pos; return { y: +q.y.toFixed(1), z: +q.z.toFixed(1), zone: w.realm.zoneNames[w.realmBiome(Math.floor(q.x), Math.floor(q.z))] ?? '' }; });
  const r5 = await arrow();
  t.ok(wall.every(b => b === 0) && /Out of the marsh/.test(r3.text) && r4.z > M.STEPS.z1 + 1 && r4.y < 12 && /Scribble Castle/.test(r4.zone) && /Landslide/.test(r5.text),
    `Rubbit freed: the end wall is gone (${wall}), the arrow says "${r3.text}", real W walks out and down the steps to the castle's foot (${JSON.stringify(r4)}), then "${r5.text}"`);
  // owner 2026-12-07 (the square page): the castle's foot ends at the Big Knot's ice cliffs, and (since 2026-12-11) Clockwork Toytown's
  // gate is open: real W stops at the cliffs and walks into the town; each says once what it is
  await put(230.5, 11, M.FOOT.z1 - 3.5, Math.PI); await frames(page, 3);
  await page.keyboard.down('w'); await frames(page, 60);
  await waitFor(page, () => window.__toasts.some(m => /Big Knot/.test(m)), null, 30000).catch(() => {});
  await page.keyboard.up('w'); await frames(page, 2);
  const r6 = await page.evaluate(() => { const g = window.pokecraft; return { z: +g.player.pos.z.toFixed(1), y: +g.player.pos.y.toFixed(1), toast: window.__toasts.find(m => /Big Knot/.test(m)) }; });
  t.ok(r6.toast && r6.z < M.FOOT.z1 + 1 && r6.y < 14, `the castle's foot ends at the Big Knot's cliffs: real W stops there (${JSON.stringify(r6)})`);
  await put(M.T.x0 - 5.5, 11, (M.T.gate.z0 + M.T.gate.z1 + 1) / 2, -Math.PI / 2); await frames(page, 3);
  await page.keyboard.down('w'); await frames(page, 60);
  await waitFor(page, () => window.__toasts.some(m => /Toytown/.test(m)), null, 30000).catch(() => {});
  await page.keyboard.up('w'); await frames(page, 2);
  const r7 = await page.evaluate(() => { const g = window.pokecraft; return { x: +g.player.pos.x.toFixed(1), toast: window.__toasts.find(m => /Toytown/.test(m)) }; });
  t.ok(r7.toast && r7.x > M.T.x0, `Clockwork Toytown's gate is open since 2026-12-11: real W walks in and it says its name (${JSON.stringify(r7)})`);
  await page.evaluate(async () => { const g = window.pokecraft, { ADVENTURE } = await import('/src/adventure.js'); for (const s of ADVENTURE) if (!g.beaten.includes(s.key)) g.beaten.push(s.key); window.__toasts = []; });
  await waitFor(page, () => window.__toasts.some(m => m.startsWith('🎉')), null, 60000).catch(() => {});
  const e = await page.evaluate(() => ({ toast: window.__toasts.find(m => m.startsWith('🎉')), top: window.pokecraft.nav.rows().some(r => r.dest.group === 'quest') }));
  t.ok(!!e.toast && !e.top, `all ten done: the end words, no adventure row any more (${JSON.stringify(e)})`);
}
