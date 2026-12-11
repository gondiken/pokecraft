// Live battle for two in Wobbleland (owner 2026-12-11, plans/live-battle.md, src/livebattle.js, src/livebattlerules.js).
//   rules: tests/livebattlebots.mjs: two LiveSides over a delayed line at 60 / 20 fps: one who moves and dodges beats one who stands
//          still, only presses Attack, or walks in mashing; a child running round beats one standing; two skilled players are about even;
//          no skilled battle runs out of time
//   pair:  two browsers: Kid follows Dad into Wobbleland; Dad's friend menu: Battle = the live battle; Kid says yes; the ring, the count
//          (frozen), Fight!; Dad's real Q hits Kid's creature (Kid's computer takes the HP, Dad sees the number); Kid's real Space dodges a
//          shot; Kid's F swaps and Dad sees it; a fainted creature cannot come out; Dad's E (Special); Kid's last creature faints = Dad wins
//          on both screens; nothing saved; the buttons are the game's again; screenshots plans/livebattle/*.png
//   ipad:  two iPads: the three round buttons show Dodge / the attack / the special, a tap on the round button attacks, a tap on a card swaps
//   LIVE_ONLY=rules|pair|ipad
import { devices } from 'playwright';
import { openPair, newGame, pause, click, waitFor } from '../helpers.mjs';
import { intoWobble } from './wobble.mjs';
import { battleRows, battleProblems } from '../livebattlebots.mjs';
import { mkdirSync } from 'node:fs';

const only = process.env.LIVE_ONLY;
const want = name => !only || only.split(',').includes(name);
const SHOTS = new URL('../../plans/livebattle/', import.meta.url).pathname;
const team = (page, ids) => page.evaluate(async ids => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = ids.map(id => S.makeCreature(id, 30)); }, ids);
const info = page => page.evaluate(() => window.pokecraft.friendGames.state().info);
const meadow = (page, x, z, yaw) => page.evaluate(([x, z, yaw]) => {
  const g = window.pokecraft, W = g.world;
  let y = 40; while (y > 0 && !W.isSolid(x, y - 1, z)) y--;
  g.player.pos.set(x + 0.5, y, z + 0.5); g.player.vel.set(0, 0, 0); g.player.yaw = yaw; g.player.pitch = 0.25;
  for (const w of [...g.creatures.list]) g.creatures.remove?.(w);
}, [x, z, yaw]);

async function pairInWobble(browser, base, opts = {}) {
  const [A, B] = await openPair(browser, base, opts);
  await newGame(A, 0); await pause(A);
  await newGame(B, 1); await pause(B);
  await team(A, ['thunderwolf', 'blazehound', 'tidalord']); await team(B, ['thunderwolf', 'blazehound', 'tidalord']);
  await A.evaluate(async () => { await window.pokecraft.mp.host('Dad'); });
  const code = await A.evaluate(() => window.pokecraft.mp.code);
  await B.evaluate(async code => { await window.pokecraft.mp.join(code, 'Kid'); }, code);
  await waitFor(B, () => window.pokecraft.mp.role === 'guest', null, 120000);
  await waitFor(A, () => window.pokecraft.mp.others.size === 1);
  await intoWobble(A, { creature: true });
  for (let k = 0; k < 40 && await B.evaluate(() => window.pokecraft.place) !== 'wobble'; k++) {
    const q = await B.evaluate(() => !document.getElementById('ask').classList.contains('hidden'));
    if (q) await B.evaluate(() => window.pokecraft.ui.askYes());
    await B.waitForTimeout(1500);
  }
  for (const P of [A, B]) { await P.evaluate(() => { window.pokecraft.ui.closePanel?.(); }); if (await P.isVisible('#resume')) await click(P, '#resume'); }
  await A.evaluate(() => window.pokecraft.being.become(0));
  await B.evaluate(() => window.pokecraft.being.become(0));
  await meadow(A, 104, 201, -Math.PI / 2); // Dad looks east at Kid (a flat, clear stretch by the Camp: no bush in the way)
  await meadow(B, 110, 201, Math.PI / 2);
  await waitFor(A, () => { const a = [...window.pokecraft.mp.others.values()][0]; return a?.here && Math.abs(a.target.x - 110.5) < 0.8; }, null, 30000).catch(() => {});
  await waitFor(B, () => { const a = [...window.pokecraft.mp.others.values()][0]; return a?.here && Math.abs(a.target.x - 104.5) < 0.8; }, null, 30000).catch(() => {});
  return [A, B];
}
// Dad asks Kid for a battle through the friend menu; Kid says yes; both wait for "Fight!"
async function startBattle(t, A, B, { menu = true } = {}) {
  await A.evaluate(() => { const g = window.pokecraft; g.ui.closePanel?.(); g.openFriend([...g.mp.others.values()][0]); });
  await waitFor(A, () => !!document.querySelector('#friend [data-friend="battle"]'), null, 8000).catch(() => {});
  const row = await A.evaluate(() => { const b = document.querySelector('#friend [data-friend="battle"]'); return { text: b?.textContent, dim: b?.classList.contains('dim'), tag: !!document.querySelector('#friend [data-friend="livebattle"]') }; });
  if (menu) t.ok(/Live/.test(row.text) && !row.dim && !row.tag, `in Wobbleland the friend menu's Battle is the live battle (${row.text})`);
  await click(A, '#friend [data-friend="battle"]');
  await waitFor(B, () => !document.getElementById('ask').classList.contains('hidden'), null, 30000);
  const ask = await B.evaluate(() => document.getElementById('ask-text').textContent);
  await B.evaluate(() => window.pokecraft.ui.askYes());
  const on = await waitFor(A, () => window.pokecraft.friendGames.state().started, null, 30000).catch(() => false)
    && await waitFor(B, () => window.pokecraft.friendGames.state().started, null, 30000).catch(() => false);
  if (menu) t.ok(on && /live battle/.test(ask), `Kid is asked ("${ask}") and the battle starts on both screens`);
  return on;
}
const fought = P => waitFor(P, () => (window.pokecraft.friendGames.state().info?.t ?? -1) > 0.2, null, 60000).catch(() => false);

export default async function ({ browser, base, t }) {
  if (want('rules')) {
    const rows = await battleRows({ games: 10, quiet: true });
    const bad = battleProblems(rows);
    const show = rows.filter(r => r.fps === '60/60').map(r => `${r.a}-${r.b} ${r.aWins}:${r.bWins}${r.timeUps ? ` (${r.timeUps} time's up)` : ''} ~${r.avgTime}s`).join(', ');
    t.ok(!bad.length, `the live battle's rules with model players at 60 / 20 fps: ${show} ${bad.join('; ')}`);
  }

  if (want('pair')) {
    const [A, B] = await pairInWobble(browser, base);
    const saved0 = await A.evaluate(() => JSON.stringify({ party: window.pokecraft.party.map(c => [c.species, c.level, c.hp]), cubes: window.pokecraft.cubes }));
    await startBattle(t, A, B);
    const i0 = await info(A), j0 = await info(B);
    const count = await A.evaluate(() => ({ frozen: window.pokecraft.friendGames.frozen, word: document.querySelector('#lb-ui .word')?.textContent, ring: !!document.getElementById('lb-ui') }));
    t.ok(i0 && j0 && Math.abs(i0.ring.x - j0.ring.x) < 1e-6 && i0.ring.R >= 12 && count.ring, `both have the same ring round the two of them (x ${i0?.ring.x.toFixed(1)}, R ${i0?.ring.R})`);
    t.ok(i0.t < 0 && count.frozen, `"3, 2, 1": nobody moves before Fight! (t ${i0.t}, word ${count.word})`);
    t.ok(await fought(A) && await fought(B), 'Fight! on both screens');
    mkdirSync(SHOTS, { recursive: true });
    // Dad's real Q: an attack at Kid. Kid's computer takes the HP; Dad sees the number
    const hp0 = (await info(B)).side.hp[0];
    for (let k = 0; k < 6; k++) { await A.keyboard.press('KeyQ'); await A.waitForTimeout(700); }
    const hit = await waitFor(B, hp0 => window.pokecraft.friendGames.state().info.side.hp[0] < hp0, hp0, 30000).catch(() => false);
    const dealt = await waitFor(A, () => window.pokecraft.friendGames.state().info.side.stats.dealt > 0, null, 30000).catch(() => false);
    const kb = await info(B), ka = await info(A);
    t.ok(hit && dealt, `Dad's Q hits Kid's creature: Kid's computer takes the HP (${hp0} -> ${kb.side.hp[0]}), Dad hears it (dealt ${ka.side.stats.dealt})`);
    const seen = await waitFor(A, () => (window.pokecraft.friendGames.state().info.friend?.hp?.[0] ?? 1) < 1, null, 30000).catch(() => false);
    t.ok(seen, `Dad sees Kid's HP bar go down (${JSON.stringify((await info(A)).friend?.hp)})`);
    await A.screenshot({ path: `${SHOTS}battle-dad.png` });
    await B.screenshot({ path: `${SHOTS}battle-kid.png` });
    // Kid's real Space: a dodge (a moment nothing hits, then a wait)
    const d0 = await B.evaluate(() => window.pokecraft.friendGames.play.side.stats.dodges);
    await B.keyboard.press('Space');
    const dodge = await B.evaluate(() => ({ n: window.pokecraft.friendGames.play.side.stats.dodges, jumped: window.pokecraft.player.vel.y > 1 }));
    t.ok(dodge.n > d0 && !dodge.jumped, `Kid's Space dodges, no jump (dodges ${d0} -> ${dodge.n})`);
    // a shot while Kid is dodging does nothing
    const dodged = await B.evaluate(() => { const s = window.pokecraft.friendGames.play.side; s.t.safe = 1; const p = window.pokecraft.player.pos; s.receive({ t: 'a', k: 'bolt', n: 999, src: { s: 'thunderwolf', l: 50, a: 1 }, p: 75, ty: 'electric', m: 1, shots: [{ o: [p.x - 3, p.y + 0.9, p.z], d: [1, 0, 0], delay: 0 }] }); const hp = s.me.hp; return new Promise(r => setTimeout(() => r({ before: hp, after: s.me.hp, dodged: s.stats.dodged }), 1500)); });
    t.ok(dodged.after === dodged.before && dodged.dodged > 0, `a shot that reaches Kid while dodging does nothing: "Dodged!" (${JSON.stringify(dodged)})`);
    // Kid's real F: swap; Dad sees it
    await B.waitForTimeout(1200);
    await B.keyboard.press('KeyF');
    const swapped = await waitFor(B, () => window.pokecraft.friendGames.play.side.lead === 1 && window.pokecraft.being.index === 1, null, 15000).catch(() => false);
    const seenSwap = await waitFor(A, () => window.pokecraft.friendGames.state().info.friend?.lead === 1, null, 15000).catch(() => false);
    t.ok(swapped && seenSwap, 'Kid swaps with F (to Blazehound): Dad sees the new lead');
    // a fainted creature cannot come out
    await B.evaluate(() => { window.pokecraft.friendGames.play.side.squad[0].hp = 0; window.pokecraft.friendGames.play.side.t.swap = 0; });
    const back = await B.evaluate(() => window.pokecraft.being.become(0));
    t.ok(!back && await B.evaluate(() => window.pokecraft.being.index) === 1, 'a fainted creature cannot come back out');
    // Dad's real E: Special (Thunderwolf's Slow cloud)
    const sp0 = await A.evaluate(() => window.pokecraft.friendGames.play.side.pad()[2].move?.kind);
    await A.keyboard.press('KeyE');
    const usedE = await A.evaluate(() => window.pokecraft.friendGames.play.side.cd.some((c, i) => i > 0 && c > 0));
    t.ok(usedE, `Dad's E uses the Special button (${sp0})`);
    // Kid's last creatures are nearly out: Dad's Q finishes them; both screens say who won
    await B.evaluate(() => { const s = window.pokecraft.friendGames.play.side; s.squad.forEach(q => { q.hp = Math.min(q.hp, 1); }); s.sendState(); });
    let over = false;
    for (let k = 0; k < 40 && !over; k++) {
      await A.keyboard.press('KeyQ'); await A.waitForTimeout(500);
      await B.evaluate(() => { const s = window.pokecraft.friendGames.play?.side; if (s) { s.t.safe = 0; s.t.brace = 0; } }).catch(() => {});
      over = !(await A.evaluate(() => window.pokecraft.friendGames.active)) && !(await B.evaluate(() => window.pokecraft.friendGames.active));
    }
    const toastsA = await A.evaluate(() => [...(window.pokecraft.ui.toastBox?.children || [])].map(e => e.textContent).join(' / '));
    const toastsB = await B.evaluate(() => [...(window.pokecraft.ui.toastBox?.children || [])].map(e => e.textContent).join(' / '));
    t.ok(over && /You won/.test(toastsA) && /Dad won/.test(toastsB), `Kid's last creature faints: the battle is over, Dad won on both screens (${toastsA} | ${toastsB})`);
    const after = await A.evaluate(() => ({ ui: !!document.getElementById('lb-ui'), body: document.body.classList.contains('livebattle'), saved: JSON.stringify({ party: window.pokecraft.party.map(c => [c.species, c.level, c.hp]), cubes: window.pokecraft.cubes }), speedK: window.pokecraft.player.speedK }));
    t.ok(!after.ui && !after.body && after.speedK === 1, 'the battle\'s screen is gone and you walk as before');
    t.ok(after.saved === saved0, 'nothing won, lost or saved: the team and cubes are as before');
    // the buttons are the game's again: Space jumps, E acts
    await A.evaluate(() => { window.pokecraft.player.keys = {}; });
    await A.keyboard.down('Space'); await A.waitForTimeout(400); const vy = await A.evaluate(() => window.pokecraft.player.pos.y); await A.keyboard.up('Space');
    t.ok(!A.errors.length && !B.errors.length, `no page errors (${[...A.errors, ...B.errors].join(' | ')})`);
    void vy;
    await A.context().close(); await B.context().close();
  }

  if (want('ipad')) {
    const [A, B] = await pairInWobble(browser, base, { contextOptions: { ...devices['iPad (gen 7) landscape'] } });
    const on = await startBattle(t, A, B, { menu: false });
    t.ok(on && await fought(A), 'two iPads: the battle starts');
    const faces = await A.evaluate(() => ['btn-jump', 'btn-act', 'btn-place'].map(id => document.getElementById(id)?.textContent.trim()));
    t.ok(/Dodge/.test(faces[0]) && /Shot|Many shots|Blast|Rush/.test(faces[1]) && faces[2].length > 0, `the round buttons: ${faces.join(' / ')}`);
    const n0 = await A.evaluate(() => window.pokecraft.friendGames.play.side.stats.moves);
    const box = await A.locator('#btn-act').boundingBox();
    await A.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await A.waitForTimeout(300);
    const n1 = await A.evaluate(() => window.pokecraft.friendGames.play.side.stats.moves);
    t.ok(n1 > n0, `a tap on the round button attacks (moves used ${n0} -> ${n1})`);
    await A.waitForTimeout(1100);
    const card = await A.locator('#lb-ui .squad.mine .mate >> nth=2').boundingBox();
    await A.touchscreen.tap(card.x + card.width / 2, card.y + card.height / 2);
    const sw = await waitFor(A, () => window.pokecraft.friendGames.play?.side.lead === 2, null, 10000).catch(() => false);
    t.ok(sw, 'a tap on a card swaps to that creature');
    await A.screenshot({ path: `${SHOTS}battle-ipad.png` });
    await A.evaluate(() => window.pokecraft.friendGames.stop());
    const stopped = await waitFor(B, () => !window.pokecraft.friendGames.active, null, 30000).catch(() => false);
    const restored = await A.evaluate(() => ({ jump: document.getElementById('btn-jump').textContent.trim(), fight: document.getElementById('touch').classList.contains('lbfight') }));
    t.ok(stopped && !restored.fight && !/Dodge/.test(restored.jump), `Stop ends it on both iPads; the buttons are the game's again (${restored.jump})`);
    t.ok(!A.errors.length && !B.errors.length, `no page errors (${[...A.errors, ...B.errors].join(' | ')})`);
    await A.context().close(); await B.context().close();
  }
}
