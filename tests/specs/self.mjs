// Chapter 3, owner 2026-12-05 (plans/chapter3-multiplayer.md): the abilities that act on YOU anywhere in Wobbleland, and playing there
// together as your creatures. Without ?preview (chapter 3 is open for everyone). Real keys through the game's own loop.
//   rules:  tests/selfcheck.mjs (Hide, Rewind's trail at 60 / 20 fps, everything going back with you, a friend's holes, Sense alerts)
//   hide:   Bushling (Camo): the big button says Hide!; E hides you as the meadow's grass; W only creeps; Space pops you out; Scalewing has none
//   rewind: Flipsand (Time): walk with W, E = Rewind! takes you back about 3 s along your way, a creature walking beside you goes back
//           too and a hole dug just now fills in; then the word waits
//   sense:  Thinkit (Mind): Sense! marks a wild creature the ring reaches, an arrow at the edge for one behind you; one far away is not marked
//   pair:   two browsers: Kid follows Dad down the Paper Door; each sees the other AS their creature (not a person, no lead creature); Dad's
//           Hide! turns him into a block on Kid's screen (no name tag); Kid's Sense! marks Dad; Kid's dug hole opens and fills on Dad's
//           screen; Kid's Rewind! pulls Dad back too; tag starts in Wobbleland; Swap during it
//   ipad:   the round action button says Hide! and a tap hides you
//   SELF_ONLY=rules|hide|rewind|sense|pair|ipad
import { devices } from 'playwright';
import { openGame, openPair, newGame, pause, click, waitFor } from '../helpers.mjs';
import { intoWobble } from './wobble.mjs';
import { selfProblems } from '../selfcheck.mjs';

const only = process.env.SELF_ONLY;
const want = name => !only || only.split(',').includes(name);
const frames = (page, n = 3) => page.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const team = (page, ids) => page.evaluate(async ids => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = ids.map(id => S.makeCreature(id, 30)); }, ids);
const live = page => page.evaluate(() => window.pokecraft.gymLive.of('part:wobble').info());
const word = page => page.evaluate(() => { const g = window.pokecraft; return g.gymLive.of('part:wobble').near(g.player); });
// an open meadow spot east of Inkpot Camp, standing on the ground
const meadow = (page, yaw = 0) => page.evaluate(async yaw => {
  const g = window.pokecraft, x = 124, z = 196, W = g.world;
  let y = 40; while (y > 0 && !W.isSolid(x, y - 1, z)) y--;
  g.player.pos.set(x + 0.5, y, z + 0.5); g.player.vel.set(0, 0, 0); g.player.yaw = yaw; g.player.pitch = 0.35; // (looking a little up: nothing in front)
  for (const w of [...g.creatures.list]) g.creatures.remove?.(w);
}, yaw);
const hold = async (page, key, ms) => { await page.keyboard.down(key); await page.waitForTimeout(ms); await page.keyboard.up(key); };
const lock = page => page.evaluate(() => document.querySelector('canvas')?.requestPointerLock?.());

export default async function ({ browser, base, t }) {
  if (want('rules')) {
    const bad = selfProblems();
    t.ok(!bad.length, `Hide, Rewind's trail (60 / 20 fps) and Sense alerts: the pure rules (${bad.join('; ') || 'all good'})`);
  }

  async function solo(ids, i) {
    const page = await openGame(browser, base);
    await newGame(page, 0);
    await team(page, ids);
    await intoWobble(page, { creature: true });
    await page.evaluate(i => window.pokecraft.being.become(i), i);
    await meadow(page);
    await frames(page, 6);
    return page;
  }

  if (want('hide')) {
    const page = await solo(['scalewing', 'bushling'], 0);
    const w0 = await word(page);
    await page.evaluate(() => window.pokecraft.being.become(1));
    await meadow(page); await frames(page, 6);
    const w1 = await word(page);
    t.ok(w0 !== 'Hide!' && w1 === 'Hide!', `the big button says Hide! for Bushling (Camo, Sneak), never for Scalewing (${w0} / ${w1})`);
    await page.keyboard.press('KeyE'); await frames(page, 3);
    const h = await live(page);
    const look = await page.evaluate(() => { const g = window.pokecraft, p = g.player; return { block: g.world.get(Math.floor(p.pos.x), Math.floor(p.pos.y) - 1, Math.floor(p.pos.z)), x: p.pos.x % 1, modelShown: g.scene.children.some(o => o.visible && o.userData?.parts && o.position.distanceTo(p.pos) < 0.6) }; });
    t.ok(h.hidden && h.hideBlock === look.block && Math.abs(look.x - 0.5) < 1e-6 && await word(page) === 'Pop out!', `E: hidden as the ground under you (block ${h.hideBlock}), on the grid; the button now says Pop out!`);
    const at = await page.evaluate(() => window.pokecraft.player.pos.z);
    await lock(page); await hold(page, 'KeyW', 1500);
    const crept = Math.abs(await page.evaluate(() => window.pokecraft.player.pos.z) - at);
    t.ok((await live(page)).hidden, `W keeps you hidden: you creep (${crept.toFixed(2)} blocks)`);
    await page.keyboard.press('Space'); await frames(page, 3);
    t.ok(!(await live(page)).hidden && (await live(page)).hideWhy === 'jump', 'Space pops you out');
    await frames(page, 30);
    const at2 = await page.evaluate(() => window.pokecraft.player.pos.z);
    await hold(page, 'KeyW', 1500);
    const walked = Math.abs(await page.evaluate(() => window.pokecraft.player.pos.z) - at2);
    t.ok(walked > crept * 2, `out of hiding the same W goes much further (${walked.toFixed(2)} vs ${crept.toFixed(2)})`);
    await meadow(page); await frames(page, 4);
    await page.keyboard.press('KeyE'); await frames(page, 2); await page.keyboard.press('KeyE'); await frames(page, 2);
    t.ok(!(await live(page)).hidden && (await live(page)).hideWhy === 'button', 'E again pops you out');
    t.ok(!page.errors.length, `no page errors (${page.errors.join(' | ')})`);
    await page.context().close();
  }

  if (want('rewind')) {
    const page = await solo(['flipsand'], 0);
    await lock(page);
    const start = await page.evaluate(() => window.pokecraft.player.pos.z);
    // owner 2026-12-05: everything near you goes back too: a creature walking beside you (moved by the test, frozen for its own AI)
    await page.evaluate(() => {
      const g = window.pokecraft, p = g.player.pos, W = g.world, x = Math.floor(p.x) + 3, z = Math.floor(p.z);
      let y = 40; while (y > 0 && !W.isSolid(x, y - 1, z)) y--;
      const w = g.creatures.spawnAt('fluffin', x, y, z); w.frozen = true; window.__walker = w;
      let last = performance.now(); const go = () => { const now = performance.now(), dt = (now - last) / 1000; last = now; if (window.__walk) w.pos.z -= 3 * dt; requestAnimationFrame(go); }; window.__walk = true; go();
    });
    await page.keyboard.down('KeyW');
    await waitFor(page, () => window.pokecraft.gymLive.of('part:wobble').info().rewindReady, null, 60000);
    await page.waitForTimeout(2500);
    await page.keyboard.up('KeyW'); await frames(page, 2);
    // ... and a hole dug just now (as if a digger dug it: the trials' own dig)
    const hole = await page.evaluate(async () => {
      window.__walk = false;
      const g = window.pokecraft, p = g.player.pos, W = g.world, T = await import('/src/things.js');
      for (let dx = 2; dx < 8; dx++) { const x = Math.floor(p.x) + dx, z = Math.floor(p.z); let y = 40; while (y > 0 && !W.isSolid(x, y, z)) y--;
        if (T.groundThing(W, x, y, z) && W.trials.earth.dig({ x, y, z }, ['dig'])) return [x, y, z, W.get(x, y, z)]; }
      return null;
    });
    const before = await page.evaluate(() => window.pokecraft.player.pos.z), wz0 = await page.evaluate(() => window.__walker.pos.z);
    const w = await word(page);
    await lock(page); await frames(page, 2); // (a full run is busy: a lost mouse lock pauses the game, and the replay's clock with it)
    await page.keyboard.press('KeyE');
    const ended = await waitFor(page, () => !window.pokecraft.gymLive.of('part:wobble').info().rewinding, null, 60000).then(() => true, () => false);
    if (!ended) console.log('  SELF_DEBUG rewind stuck:', JSON.stringify(await page.evaluate(() => ({ locked: !!document.pointerLockElement, playing: window.pokecraft.playing?.(), info: window.pokecraft.gymLive.of('part:wobble').info() }))));
    t.ok(ended, 'the rewind ends by itself');
    await frames(page, 3);
    const after = await page.evaluate(() => window.pokecraft.player.pos.z), i = await live(page), wz1 = await page.evaluate(() => window.__walker.pos.z);
    const filled = hole && await page.evaluate(([x, y, z]) => window.pokecraft.world.get(x, y, z), hole);
    t.ok(w === 'Rewind!' && after > before + 2 && after <= start + 0.5, `Rewind! takes Flipsand back along its way (z ${before.toFixed(1)} -> ${after.toFixed(1)}, started at ${start.toFixed(1)})`);
    t.ok(wz1 > wz0 + 2 && i.rewoundThings >= 1, `the creature walking beside it goes back too (z ${wz0.toFixed(1)} -> ${wz1.toFixed(1)}; ${i.rewoundThings} things)`);
    t.ok(hole && hole[3] === 0 && filled !== 0 && i.rewoundHoles === 1, `the hole dug just now fills in again (block ${hole?.[3]} -> ${filled})`);
    t.ok(!i.rewindReady && i.rewindWait > 5 && await word(page) !== 'Rewind!', `then it waits (${i.rewindWait} s) before the next one`);
    t.ok(!page.errors.length, `no page errors (${page.errors.join(' | ')})`);
    await page.context().close();
  }

  if (want('sense')) {
    const page = await solo(['thinkit'], 0);
    const ids = await page.evaluate(() => {
      const g = window.pokecraft, p = g.player.pos, W = g.world;
      const put = (dx, dz) => { const x = Math.floor(p.x + dx), z = Math.floor(p.z + dz); let y = 40; while (y > 0 && !W.isSolid(x, y - 1, z)) y--; return g.creatures.spawnAt('fluffin', x, y, z); };
      const a = put(0, -5), b = put(0, 6), c = put(0, -25); // ahead, behind, far
      const u = g.creatures.spawnAt('fluffin', Math.floor(p.x) + 2, Math.floor(p.y) + 10, Math.floor(p.z) + 1); // (owner 2026-12-05: 3D: high over you)
      for (const w of [a, b, c, u]) if (w) w.frozen = true;
      if (u) { window.__high = u; const hold = () => { u.pos.y = Math.floor(p.y) + 10; requestAnimationFrame(hold); }; hold(); } // (kept up there)
      return [a, b, c, u].map(w => !!w);
    });
    const w = await word(page);
    await page.keyboard.press('KeyE');
    const shell = await page.evaluate(() => window.pokecraft.gymLive.of('part:wobble').info().shell);
    await waitFor(page, () => window.pokecraft.gymLive.of('part:wobble').info().senseMarks.length >= 3, null, 30000).catch(() => {});
    const i = await live(page), arrows = await page.evaluate(() => document.querySelectorAll('#sense-arrows .sense-arrow').length);
    t.ok(ids.every(Boolean) && w === 'Sense!' && i.senseMarks.length === 3 && i.sensed.length === 3, `Sense!: the echo marks the three creatures it reaches (ahead, behind, 10 blocks over you), not the one 25 blocks away (${JSON.stringify(i.senseMarks)})`);
    t.ok(shell, 'the echo is a growing bubble too (3D), not only a ring on the ground');
    t.ok(arrows >= 1, `the one behind you gets an arrow at the screen's edge (${arrows})`);
    await page.waitForTimeout(500);
    t.ok(!page.errors.length, `no page errors (${page.errors.join(' | ')})`);
    await page.context().close();
  }

  if (want('pair')) {
    const [A, B] = await openPair(browser, base);
    await newGame(A, 0); await pause(A);
    await newGame(B, 1); await pause(B);
    await team(A, ['bushling', 'scalewing']); await team(B, ['thinkit', 'scalewing', 'flipsand']);
    await A.fill('#mp input[placeholder="Your name"]', 'Dad');
    await click(A, '#mp button:has-text("Share my world")');
    await A.waitForTimeout(500);
    const code = (await A.textContent('.mp-code')).trim();
    await B.fill('#mp input[placeholder="Your name"]', 'Kid');
    await B.fill('#mp .mp-code-input', code);
    await click(B, '#mp button:has-text("Join a world")');
    await waitFor(B, () => window.pokecraft.mp.role === 'guest', null, 120000);
    await waitFor(A, () => window.pokecraft.mp.others.size === 1);
    await intoWobble(A, { creature: true });
    // Kid is asked to follow at each step (into the Swirl, then down the Paper Door) and says yes
    const asks = [];
    for (let k = 0; k < 40 && await B.evaluate(() => window.pokecraft.place) !== 'wobble'; k++) {
      const q = await B.evaluate(() => (document.getElementById('ask').classList.contains('hidden') ? null : document.getElementById('ask-text').textContent));
      if (q) { asks.push(q); await B.evaluate(() => window.pokecraft.ui.askYes()); }
      if (process.env.SELF_DEBUG) console.log('   ', k, await A.evaluate(() => window.pokecraft.place), await B.evaluate(() => window.pokecraft?.place), A.errors.join('|'), B.errors.join('|'), await B.evaluate(() => [...(window.pokecraft?.ui.toastBox?.children || [])].map(e => e.textContent).join(' / ')));
      await B.waitForTimeout(1500);
    }
    t.ok(asks.length > 0 && await B.evaluate(() => window.pokecraft.place) === 'wobble', `Kid is asked to follow Dad and comes with him into Wobbleland (${asks.join(' / ')})`);
    for (const P of [A, B]) { await P.evaluate(() => { window.pokecraft.ui.closePanel?.(); }); if (await P.isVisible('#resume')) await click(P, '#resume'); }
    await A.evaluate(() => window.pokecraft.being.become(0));
    await B.evaluate(() => window.pokecraft.being.become(0));
    await meadow(A);
    await waitFor(B, () => { const a = [...window.pokecraft.mp.others.values()][0]; return a && Math.abs(a.target.x - 124.5) < 0.6 && Math.abs(a.target.z - 196.5) < 0.6; }, null, 30000).catch(() => {});
    await B.evaluate(() => { const g = window.pokecraft, a = [...g.mp.others.values()][0]; g.player.pos.set(a.target.x - 4, a.target.y + 1, a.target.z); g.player.yaw = -Math.PI / 2; g.player.pitch = 0.3; });
    const seen = async (page, sp) => waitFor(page, sp => { const a = [...window.pokecraft.mp.others.values()][0]; return a?.here && a.body.model && a.body.key.startsWith(sp + '|') && a.body.model.visible; }, sp, 30000).catch(() => false);
    t.ok(await seen(B, 'bushling') && await seen(A, 'thinkit'), 'each sees the other AS their creature (Kid sees Bushling, Dad sees Thinkit)');
    const look = await B.evaluate(() => { const a = [...window.pokecraft.mp.others.values()][0]; return { person: a.model.children.filter(c => c !== a.tag).some(c => c.visible), tag: a.tag.visible, lead: !!a.lead?.visible }; });
    t.ok(!look.person && look.tag && !look.lead, `no person, the name tag over the creature, no lead creature behind (${JSON.stringify(look)})`);
    // Dad hides
    await frames(A, 4);
    t.ok(await word(A) === 'Hide!', 'Dad (Bushling) can hide');
    await A.keyboard.press('KeyE');
    const hid = await waitFor(B, () => { const a = [...window.pokecraft.mp.others.values()][0]; return !!a.body.d && a.body.d.group.visible && !a.body.model.visible && !a.tag.visible; }, null, 30000).catch(() => false);
    t.ok(hid, "on Kid's screen Dad turns into a block (no creature, no name tag)");
    // Kid senses him
    await frames(B, 4);
    t.ok(await word(B) === 'Sense!', 'Kid (Thinkit) can sense');
    await B.keyboard.press('KeyE');
    const marked = await waitFor(B, () => window.pokecraft.gymLive.of('part:wobble').info().senseMarks.some(m => m.kind === 'friend' && m.name === 'Dad'), null, 30000).catch(() => false);
    const why = marked ? '' : JSON.stringify(await B.evaluate(() => { const g = window.pokecraft, r = g.world.trials?.sneaksense, a = [...g.mp.others.values()][0]; return { echo: r?.echo, t: r?.t, me: g.player.pos, dad: a?.pos, here: a?.here, friend: !document.getElementById('friend')?.classList.contains('hidden'), info: g.gymLive.of('part:wobble').info().senseMarks }; }));
    t.ok(marked, `Kid's Sense! reaches hidden Dad: a mark over him ${why}`);
    await A.keyboard.press('KeyE'); // (out of hiding)
    // owner 2026-12-05: a hole Kid digs is a hole on Dad's screen too, and fills in on Dad's screen when Kid's fills
    const hole = await B.evaluate(async () => {
      const g = window.pokecraft, p = g.player.pos, W = g.world, T = await import('/src/things.js');
      for (let dz = 2; dz < 9; dz++) { const x = Math.floor(p.x), z = Math.floor(p.z) + dz; let y = 40; while (y > 0 && !W.isSolid(x, y, z)) y--;
        if (T.groundThing(W, x, y, z) && W.trials.earth.dig({ x, y, z }, ['dig'])) return [x, y, z]; }
      return null;
    });
    const opened = hole && await waitFor(A, h => window.pokecraft.world.get(...h) === 0, hole, 30000).catch(() => false);
    await B.evaluate(() => window.pokecraft.world.trials.earth.undig(1e9));
    const shut = hole && await waitFor(A, h => window.pokecraft.world.get(...h) !== 0, hole, 30000).catch(() => false);
    t.ok(opened && shut, `Kid digs a hole: it opens on Dad's screen too, and fills in on Dad's screen when Kid's fills (${hole})`);
    // owner 2026-12-05: Rewind! takes everyone back: Kid (Flipsand) rewinds and Dad, close by, goes back along his own trail too
    await B.evaluate(() => window.pokecraft.being.become(2)); await frames(B, 4);
    const dz0 = await A.evaluate(() => window.pokecraft.player.pos.z);
    await A.evaluate(() => { const p = window.pokecraft.player.pos; p.z += 3; }); await A.waitForTimeout(1200);
    await waitFor(B, () => window.pokecraft.gymLive.of('part:wobble').info().rewindReady, null, 30000).catch(() => {});
    const rw = await word(B);
    await B.keyboard.press('KeyE');
    const pulled = await waitFor(A, () => window.pokecraft.gymLive.of('part:wobble').info().rewindPulledBy === 'Kid', null, 30000).catch(() => false);
    await waitFor(A, () => !window.pokecraft.gymLive.of('part:wobble').info().rewinding, null, 30000).catch(() => {});
    const dz1 = await A.evaluate(() => window.pokecraft.player.pos.z), ai = await live(A);
    t.ok(rw === 'Rewind!' && pulled && Math.abs(dz1 - dz0) < 1.5 && ai.rewinds === 0, `Kid's Rewind! pulls Dad, close by, back along his own way too (z ${dz0.toFixed(1)} -> +3 -> ${dz1.toFixed(1)})`);
    await B.evaluate(() => window.pokecraft.being.become(0));
    // tag in Wobbleland; Swap during it
    await A.evaluate(() => { const g = window.pokecraft; g.ui.closePanel?.(); g.openFriend([...g.mp.others.values()][0]); });
    await waitFor(A, () => !!document.querySelector('#friend [data-friend="tag"]') && !document.querySelector('#friend [data-friend="tag"]').classList.contains('dim'), null, 8000).catch(() => {});
    const dim = await A.evaluate(() => document.querySelector('#friend [data-friend="tag"]')?.classList.contains('dim'));
    t.ok(dim === false, 'Tag is in the friend menu in Wobbleland');
    await click(A, '#friend [data-friend="tag"]');
    await waitFor(B, () => !document.getElementById('ask').classList.contains('hidden'), null, 30000);
    await B.evaluate(() => window.pokecraft.ui.askYes());
    const on = await waitFor(A, () => window.pokecraft.friendGames.active, null, 30000).catch(() => false) && await waitFor(B, () => window.pokecraft.friendGames.active, null, 30000).catch(() => false);
    t.ok(on, 'tag starts on both screens in Wobbleland');
    await B.evaluate(() => window.pokecraft.being.next());
    t.ok(await seen(A, 'scalewing'), 'Kid swaps to Scalewing during tag; Dad sees the new creature');
    t.ok(!A.errors.length && !B.errors.length, `no page errors (${[...A.errors, ...B.errors].join(' | ')})`);
    await A.context().close(); await B.context().close();
  }

  if (want('ipad')) {
    const page = await openGame(browser, base, { contextOptions: { ...devices['iPad (gen 7) landscape'] } });
    await newGame(page, 0);
    await team(page, ['bushling']);
    await intoWobble(page, { creature: true });
    await page.evaluate(() => window.pokecraft.being.become(0));
    await meadow(page); await frames(page, 6);
    const label = await page.evaluate(() => window.pokecraft.touch?.cur?.().act.label ?? document.getElementById('btn-act')?.textContent.trim());
    const box = await page.locator('#btn-act').boundingBox();
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); await frames(page, 3);
    t.ok(/Hide!/.test(label) && (await live(page)).hidden, `the round action button says Hide! (${label}) and a tap hides you`);
    t.ok(!page.errors.length, `no page errors (${page.errors.join(' | ')})`);
    await page.context().close();
  }
}
