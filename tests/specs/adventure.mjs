// Owner 2026-12-06 ("I want these missions to lead to each other ... like an adventure"): adventure.js' trail through Wobbleland.
// A newcomer is told, "Where to go" shows the next step on top; freeing a step's friend = the friend tells where the next one is and the
// arrow goes there by itself; done out of order = skipped; the last one = the end words. Real W walks toward the arrow. Trail pots (owner
// 2026-12-06): Mossback's pot hops to the Ink Marsh, Rubbit's to Scribble Castle, with a real E.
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
  t.ok(a.top === 'Adventure: Glass Maze (1 / 10)' && a.group === 'quest' && !a.chose && /Glass Maze/.test(a.toast || ''), `a newcomer: told where the adventure starts, "Where to go" shows it on top, the arrow still free (${JSON.stringify(a)})`);
  // Puzzlet freed: its tip and the arrow to the Echo Path
  await page.evaluate(() => { window.pokecraft.beaten.push('pw:wobble:puzzlet'); window.__toasts = []; });
  await waitFor(page, () => window.pokecraft.nav.choice?.id === 'adventure', null, 60000).catch(() => {});
  await frames(page, 4);
  const b = await page.evaluate(() => { const g = window.pokecraft; return { label: g.nav.choice?.label, toast: window.__toasts.find(m => m.startsWith('🗺️')), guide: document.getElementById('guide')?.textContent || '' }; });
  t.ok(/Echo Path \(2 \/ 10\)/.test(b.label || '') && /Puzzlet/.test(b.toast || '') && /Echo Path/.test(b.guide), `Puzzlet freed: it says where the next friend is and the arrow goes to the Echo Path (${JSON.stringify(b)})`);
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
  t.ok(/Ink Marsh \(9 \/ 10\)/.test(c.label || '') && /Marsh Landing/.test(c.toast || ''), `Mossback well again: the Ink Marsh next, Mossback ferries you to the Marsh Landing (${JSON.stringify(c)})`);
  // owner 2026-12-06 ("mossback is still not leading to anything"): trail pots. Mossback's pot hops you to the Ink Marsh's, with a real E
  const hop = (from, to) => page.evaluate(async ([from, to]) => {
    const g = window.pokecraft, M = await import('/src/wobblelive.js'), P = M.potsOf(g.beaten, g.world), a = P.find(q => q.id === from), b = P.find(q => q.id === to);
    if (!a || !b) return { pots: P.map(q => q.id) };
    g.player.pos.set(a.x, a.y, a.z); g.player.vel.set(0, 0, 0); g.player.yaw = Math.atan2(-(b.x - a.x), -(b.z - a.z)); g.player.pitch = 0;
    return { pots: P.map(q => q.id), word: g.gymLive.of('part:wobble').near(g.player) };
  }, [from, to]);
  const near = (id) => page.evaluate(async id => { const g = window.pokecraft, q = (await import('/src/wobblelive.js')).potsOf(g.beaten, g.world).find(q => q.id === id); return Math.hypot(g.player.pos.x - q.x, g.player.pos.z - q.z); }, id);
  const h1 = await hop('mossback', 'inkmarsh');
  await frames(page, 3); await page.keyboard.press('e'); await frames(page, 4);
  const d2 = await near('inkmarsh');
  t.ok(h1.pots?.includes('mossback') && h1.pots.includes('inkmarsh') && !h1.pots.includes('landslide') && /Ink Marsh/.test(h1.word || '') && d2 < 3, `trail pots: Mossback's pot says "${h1.word}" and E hops you to the Ink Marsh (${d2.toFixed?.(1)} from its pot); pots ${h1.pots}`);
  await page.evaluate(() => { const g = window.pokecraft; if (!g.beaten.includes('pw:wobble:inkclean')) g.beaten.push('pw:wobble:inkclean'); });
  await frames(page, 4);
  const h2 = await hop('rubbit', 'landslide');
  await frames(page, 3); await page.keyboard.press('e'); await frames(page, 4);
  const d3 = await near('landslide'), zone = await page.evaluate(() => document.getElementById('zone')?.textContent ?? '');
  t.ok(h2.pots?.includes('rubbit') && h2.pots.includes('landslide') && /Scribble Castle/.test(h2.word || '') && d3 < 3, `Rubbit freed: the pot where it was hops you to Scribble Castle's door, the Landslide ("${h2.word}", ${d3.toFixed?.(1)} away) ${zone}`);
  await page.evaluate(async () => { const g = window.pokecraft, { ADVENTURE } = await import('/src/adventure.js'); for (const s of ADVENTURE) if (!g.beaten.includes(s.key)) g.beaten.push(s.key); window.__toasts = []; });
  await waitFor(page, () => window.__toasts.some(m => m.startsWith('🎉')), null, 60000).catch(() => {});
  const e = await page.evaluate(() => ({ toast: window.__toasts.find(m => m.startsWith('🎉')), top: window.pokecraft.nav.rows().some(r => r.dest.group === 'quest') }));
  t.ok(!!e.toast && !e.top, `all ten done: the end words, no adventure row any more (${JSON.stringify(e)})`);
}
