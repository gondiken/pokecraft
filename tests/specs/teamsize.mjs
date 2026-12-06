// Owner 2026-12-06 ("instead of keeping the 3 creatures in my team in my storage box, that changed completely let go my 3 creatures!"):
// in Wobbleland three come along and the others wait IN THE BOX (marked "🏠 Back in your team when you leave"), never out of sight;
// leaving puts them back in the team. Six into Wobbleland, the box, a save and a reload there, "To team" there, out again: none lost.
import { openGame, newGame, continueGame, waitFor } from '../helpers.mjs';
import { intoWobble } from './wobble.mjs';
const frames = (page, n = 3) => page.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const count = page => page.evaluate(() => {
  const g = window.pokecraft, s = JSON.parse(localStorage.getItem('pokecraft-save-v2') || '{}');
  return { place: g.place, party: g.party.map(c => c.species).join(','), waiting: g.box.filter(c => c.waiting).map(c => c.species).join(','), box: g.box.length,
    all: [...g.party, ...g.box].map(c => c.uid).sort().join(','), saved: [...(s.party || []), ...(s.box || [])].map(c => c.uid).sort().join(',') };
});
export default async function ({ browser, base, t }) {
  const page = await openGame(browser, base, {});
  await newGame(page, 0);
  await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = ['auroraptor', 'blazehound', 'snugbun', 'thinkit', 'rattlepup', 'ampup'].map(id => S.makeCreature(id, 50)); g.box = [S.makeCreature('pebblor', 9)]; });
  await frames(page, 3);
  const a = await count(page);
  await intoWobble(page, { creature: true });
  await frames(page, 10);
  const b = await count(page);
  const card = await page.evaluate(() => { const g = window.pokecraft; g.ui.openPanel?.('party'); g.ui.refreshPanel(); const txt = document.getElementById('party')?.textContent || document.body.textContent; g.ui.closePanel?.(); return /Back in your team when you leave/.test(txt); });
  t.ok(b.party === 'auroraptor,blazehound,snugbun' && b.waiting === 'thinkit,rattlepup,ampup' && b.box === 4 && b.all === a.all && card, `in Wobbleland: three come along, the other three wait in the box, marked on their cards (${JSON.stringify({ ...b, all: undefined, saved: undefined, card })})`);
  await page.evaluate(() => window.pokecraft.ui.toast && null);
  await page.reload(); await continueGame(page); await waitFor(page, () => window.pokecraft.place === 'wobble' && !window.pokecraft.realms.busy, null, 120000); await frames(page, 10);
  const c = await count(page);
  t.ok(c.party === b.party && c.waiting === b.waiting && c.all === a.all && c.saved === a.all, `a save and a reload in Wobbleland: the same three, the same waiting in the box (${c.party} | ${c.waiting})`);
  // "To box" one and "To team" a waiting one in Wobbleland (the team screen's own buttons do the same splices)
  await page.evaluate(() => { const g = window.pokecraft, i = g.box.findIndex(x => x.species === 'thinkit'); const [m] = g.box.splice(i, 1); delete m.waiting; g.box.push(...g.party.splice(2, 1)); g.party.push(m); });
  await frames(page, 5);
  const d = await count(page);
  await page.evaluate(() => window.pokecraft.realms.leave()); await waitFor(page, () => window.pokecraft.place !== 'wobble' && !window.pokecraft.realms.busy, null, 120000); await frames(page, 10);
  const e = await count(page);
  t.ok(e.party === 'auroraptor,blazehound,thinkit,rattlepup,ampup' && !e.waiting && e.box === 2 && e.all === a.all, `out of Wobbleland: the waiting ones are back in the team, the one sent to the box stays there, none lost (${d.party} -> ${e.party}, box ${e.box})`);
  // an older page's out-of-sight list (game.awayTeam) is put back too
  await page.evaluate(async () => { const g = window.pokecraft, S = await import('/src/species.js'); g.awayTeam = [g.party.pop()]; });
  await frames(page, 4);
  const f = await count(page);
  t.ok(f.all === a.all && f.party.split(',').length === 5, `an old waiting list comes back into the team (${f.party})`);
}
