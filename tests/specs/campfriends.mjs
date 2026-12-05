// Overnight 2026-12-05/06: the Camp fills up (src/campfriends.js, src/campfriendslive.js). Node: the pure rules (tests/campfriends.mjs).
// Browser: a friend rescued with rescueHere stands at Inkpot Camp as its model, the key is saved at once and kept over a reload, it turns
// to you and says its line when you come close, a join friend lands in the team; screenshot plans/chapter3/camp-friends.png.
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { ROOT, openGame, newGame, waitFor, continueGame } from '../helpers.mjs';
import { intoWobble } from './wobble.mjs';

export default async function ({ browser, base, t }) {
  t.ok(/all checks passed/.test(execFileSync('node', [path.join(ROOT, 'tests/campfriends.mjs')]).toString()), 'the pure rules (tests/campfriends.mjs)');
  const page = await openGame(browser, base, {});
  await newGame(page, 0);
  await intoWobble(page);
  const add = () => page.evaluate(async () => {
    const F = await import('/src/campfriends.js');
    if (!F.campFriend('spectest')) F.addCampFriend({ id: 'spectest', key: 'pw:wobble:spectest', species: 'rubbit', name: 'Testbun', spot: [0, 9], line: 'You found me!', thanks: 'It waits at the Camp.' });
    if (!F.campFriend('specjoin')) F.addCampFriend({ id: 'specjoin', key: 'pw:wobble:specjoin', species: 'rubbit', name: 'Joinbun', spot: [-9, 3], join: true });
  });
  await add();
  const r = await page.evaluate(async () => {
    const g = window.pokecraft, L = await import('/src/campfriendslive.js'), n0 = g.party.length + (g.box?.length ?? 0);
    const a = L.rescueHere(g, 'spectest'), b = L.rescueHere(g, 'spectest'), c = L.rescueHere(g, 'specjoin');
    const saved = JSON.parse(localStorage.getItem('pokecraft-save-v2') || '{}');
    return { a, b, c, n: g.party.length + (g.box?.length ?? 0) - n0, keySaved: (saved.beaten || []).includes('pw:wobble:spectest') };
  });
  t.ok(r.a && !r.b && r.c && r.n === 1 && r.keySaved, `rescued once (a second time does nothing), saved at once, the join friend joined (${JSON.stringify(r)})`);
  await page.evaluate(async () => { const g = window.pokecraft, { CAMP } = await import('/src/wobbleland.js'); window.__toasts = []; const t0 = g.ui.toast.bind(g.ui); g.ui.toast = (m, ...x) => { window.__toasts.push(String(m)); return t0(m, ...x); }; g.player.pos.set(CAMP.x + 0.5, 11.2, CAMP.z + 6); g.player.yaw = Math.PI; g.player.pitch = -0.15; });
  await waitFor(page, () => (window.pokecraft.gymLive.of('part:wobble').info().campFriends || []).length === 2, null, 20000);
  await page.evaluate(async () => { const g = window.pokecraft, { CAMP } = await import('/src/wobbleland.js'); g.player.pos.set(CAMP.x + 0.5, 11.2, CAMP.z + 7.2); });
  const said = await waitFor(page, () => window.__toasts.some(m => /Testbun: You found me!/.test(m)), null, 20000).then(() => true, () => false);
  const i = await page.evaluate(() => window.pokecraft.gymLive.of('part:wobble').info());
  t.ok(i.campShown && i.campFriends.includes('spectest') && i.campFriends.includes('specjoin'), `both stand at the Camp (${JSON.stringify(i.campFriends)})`);
  t.ok(said, 'coming close, it says its line');
  await page.evaluate(async () => { const g = window.pokecraft, { CAMP } = await import('/src/wobbleland.js'); g.player.pos.set(CAMP.x - 2, 12.5, CAMP.z - 3); g.player.yaw = Math.PI * 0.85; g.player.pitch = -0.3; });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(ROOT, 'plans/chapter3/camp-friends.png') });
  t.ok(true, 'screenshot plans/chapter3/camp-friends.png');
  await page.evaluate(() => window.pokecraft.save(true));
  await page.reload();
  await waitFor(page, () => !!window.pokecraft, null, 60000);
  await add();
  await continueGame(page);
  const back = await waitFor(page, () => (window.pokecraft.gymLive.of('part:wobble')?.info?.().campFriends || []).length === 2, null, 30000).then(() => true, () => false);
  t.ok(back, 'after a reload both are still at the Camp');
  await page.context().close();
}
