// Eggs (plans/eggs.md): the Wizard's nests, a nest by the fire of a finished cozy home, two creatures make an egg, its lines come off
// by playing (battles, scribble fights, places, walking), it hatches at level 1 with a move from the other parent and a skill picked from each.
// Parts (EGGS_ONLY=rules|desktop|gifts|old|ipad):
//   rules   = tests/eggscheck.mjs in Node
//   desktop = real keys through the game's loop: talk to the Wizard (a nest), E on the floor in front of the fire (Put nest), E on the
//             nest (Choose two), click two cards + Make an egg!, a real won battle rubs a line, the rest rubbed, walking up hatches it;
//             the baby (level 1, the move, the ability, the hatch line on its card), the nest gone, a reload keeps it all
//   gifts   = only an Ally gets nests, once a month (a missed month is gone), one per cleared region (once), not cozy = no Put nest
//   old     = an old Wizard's Ally save (no `eggs`) gets the first nest at the next talk
//   ipad    = taps: the action button puts the nest, a tap on the nest opens the panel, taps on cards, Make an egg!
import { execFileSync } from 'node:child_process';
import { openGame, newGame, pause, waitFor, startWeakBattle, playBattle, seedSave, continueGame } from '../helpers.mjs';
import { devices } from 'playwright';

const want = part => !process.env.EGGS_ONLY || process.env.EGGS_ONLY.split(',').includes(part);

const fakeLock = () => {
  Object.defineProperty(Document.prototype, 'pointerLockElement', { configurable: true, get() { return window.__lock ? document.getElementById('game') : null; } });
  const change = on => { window.__lock = on; setTimeout(() => document.dispatchEvent(new Event('pointerlockchange')), 0); };
  HTMLCanvasElement.prototype.requestPointerLock = function () { change(true); return Promise.resolve(); };
  Document.prototype.exitPointerLock = function () { change(false); };
};

// Runs in the page: an example cozy house on a slab high up, made your home; helpers on window.__E.
const STAGE = async () => {
  const g = window.pokecraft, w = g.world;
  const { B } = await import('/src/blocks.js');
  const { placeExample } = await import('/src/hometypes.js');
  const S = await import('/src/species.js');
  const sx = Math.floor(g.spawnPoint.x), sz = Math.floor(g.spawnPoint.z), y = 42;
  for (let x = -3; x <= 22; x++) for (let z = -6; z <= 16; z++) {
    for (let h = y; h <= y + 9; h++) w.set(sx + x, h, sz + z, B.AIR);
    w.set(sx + x, y - 1, sz + z, B.STONE); w.set(sx + x, y, sz + z, B.GRASS);
  }
  const mat = placeExample(w, 'cozy', sx, y, sz);
  g.homes.place(...mat);
  g.weather.set('clear'); g.time = 0.25; g.creatures.clear(); g.creatures.spawnTimer = 1e9;
  const toasts = [];
  const t0 = g.ui.toast.bind(g.ui);
  g.ui.toast = s => { toasts.push(s); t0(s); };
  // two creatures of different types, plus the starter
  const a = S.makeCreature('cindercub' in S.SPECIES ? 'cindercub' : Object.keys(S.SPECIES).find(k => S.SPECIES[k].type === 'fire'), 30);
  const b = S.makeCreature(Object.keys(S.SPECIES).find(k => S.SPECIES[k].type === 'water' && !S.SPECIES[k].evolvesFrom && S.SPECIES[k].evolve), 30);
  g.party.push(a, b);
  // look from where you stand at a point
  const look = (x, yy, z) => { const p = g.player, e = p.pos.clone(); e.y += p.eye ?? 1.6; const dx = x - e.x, dy = yy - e.y, dz = z - e.z; p.yaw = Math.atan2(-dx, -dz); p.pitch = Math.atan2(dy, Math.hypot(dx, dz)); };
  const stand = (x, yy, z) => { g.player.pos.set(x, yy, z); g.player.vel.set(0, 0, 0); };
  window.__E = { g, B, mat, a, b, toasts, look, stand, y, home: () => g.homes.mine() };
  return { mat, a: { uid: a.uid, species: a.species, type: S.SPECIES[a.species].type }, b: { uid: b.uid, species: b.species, type: S.SPECIES[b.species].type }, cozy: g.homes.mine()?.is('cozy') };
};

// stand 2.5 blocks from a cell (on the house side away from the fire) and look at the floor block's top under it
const aimAtCell = (page, cell, { nest = false } = {}) => page.evaluate(([c, nest]) => {
  const { g, look, stand, B } = window.__E;
  const w = g.world;
  // the side the fireplace is NOT on
  const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let best = null;
  for (const [dx, dz] of sides) for (const k of [2, 3]) {
    const x = c.x + dx * k, z = c.z + dz * k;
    if (w.get(x, c.y, z) === B.AIR && w.get(x, c.y + 1, z) === B.AIR && w.get(x, c.y - 1, z) !== B.AIR) { best = [x, z]; break; }
  }
  if (!best) return false;
  stand(best[0] + 0.5, c.y, best[1] + 0.5);
  look(c.x + 0.5, nest ? c.y + 0.25 : c.y - 0.02, c.z + 0.5);
  return true;
}, [cell, nest]);

const pressE = async page => { await page.keyboard.down('KeyE'); await page.waitForTimeout(120); await page.keyboard.up('KeyE'); await page.waitForTimeout(400); };
const info = page => page.evaluate(() => window.pokecraft.eggs.info());
const wizard = page => page.evaluate(() => { window.pokecraft.studio.ally = true; window.pokecraft.talkTo?.({ name: 'The Wizard', kind: 'guest', def: {} }); return window.pokecraft.eggs.info(); });

export default async function ({ browser, base, t }) {
  if (want('rules')) {
    const out = execFileSync('node', [new URL('../eggscheck.mjs', import.meta.url).pathname], { encoding: 'utf8' });
    t.ok(/checks passed/.test(out) && !/FAIL/.test(out), `eggs rules in Node: ${out.trim().split('\n').pop()}`);
  }

  if (want('desktop')) {
    const page = await openGame(browser, base, { setup: ctx => ctx.addInitScript(fakeLock) });
    await newGame(page, 0);
    const st = await page.evaluate(STAGE);
    t.ok(st.cozy, `the example house is a finished cozy home ${JSON.stringify(st)}`);
    t.ok(await page.evaluate(() => typeof window.pokecraft.talkTo === 'function'), 'talkTo is there for tests');
    let I = await info(page);
    t.ok(I.nests === 0 && !I.started && !I.chip, `no nests before the Wizard ${JSON.stringify(I)}`);
    I = await page.evaluate(() => { window.pokecraft.talkTo({ name: 'The Wizard', kind: 'guest', def: {} }); return window.pokecraft.eggs.info(); });
    t.ok(I.nests === 0, 'not an Ally yet: no nest');
    I = await wizard(page);
    t.ok(I.nests === 1 && I.started && /🪺 1/.test(I.chip ?? ''), `the Wizard gives the first nest ${JSON.stringify({ n: I.nests, chip: I.chip })}`);
    I = await wizard(page);
    t.ok(I.nests === 1, 'talking again this month: no more');
    t.ok(I.cells.length >= 1, `cells in front of the fire ${JSON.stringify(I.cells)}`);
    const cell = I.cells[0];

    // real E on the floor in front of the fire
    await page.evaluate(() => document.getElementById('game').requestPointerLock());
    await waitFor(page, () => window.pokecraft.playing(), null, 20000);
    t.ok(await aimAtCell(page, cell), 'a spot to stand beside the cell');
    await waitFor(page, () => window.pokecraft.eggs.info().last === 'put', null, 20000).catch(() => {});
    const word = await page.evaluate(() => document.getElementById('btn-act')?.textContent + ' | ' + (document.getElementById('prompt')?.textContent ?? ''));
    t.ok((await info(page)).last === 'put', `the crosshair offers Put nest (${word})`);
    await pressE(page);
    I = await info(page);
    t.ok(I.nests === 0 && I.placed.length === 1 && I.placed[0].x === cell.x && I.placed[0].z === cell.z && I.models === 1, `E puts the nest by the fire ${JSON.stringify(I.placed)}`);

    // E on the nest opens the panel
    await aimAtCell(page, cell, { nest: true });
    await waitFor(page, () => window.pokecraft.eggs.info().last === 'choose', null, 20000).catch(() => {});
    t.ok((await info(page)).last === 'choose', 'looking at the nest: Choose two');
    await pressE(page);
    await waitFor(page, () => window.pokecraft.eggs.info().open, null, 10000).catch(() => {});
    t.ok((await info(page)).open && await page.evaluate(() => !document.getElementById('nest').classList.contains('hidden')), 'E opens the nest panel');
    const cards = await page.evaluate(() => document.querySelectorAll('#nest-body .nest-mon').length);
    t.ok(cards >= 3, `the team's cards are there (${cards})`);
    await page.click(`#nest-body .nest-mon[data-uid="${st.a.uid}"]`);
    t.ok(await page.evaluate(() => document.getElementById('nest-make').classList.contains('dim')), 'one picked: Make is dim');
    await page.click(`#nest-body .nest-mon[data-uid="${st.b.uid}"]`);
    // owner 2026-12-13: one skill picked from each parent (defaults first, a click changes one; never Fly)
    const sides = await page.evaluate(() => [0, 1].map(i => [...document.querySelectorAll(`#nest-body .nest-abi[data-side="${i}"]`)].map(b => b.dataset.ability)));
    t.ok(sides[0].includes('burn') && sides[1].length && !sides.flat().includes('fly'), `each parent's skills to pick from ${JSON.stringify(sides)}`);
    await page.click('#nest-body .nest-abi[data-side="0"][data-ability="burn"]');
    const picked = await page.evaluate(() => window.pokecraft.eggs.picks());
    t.ok(picked[0] === 'burn' && picked[1] && picked[1] !== 'burn', `a click picks Burn ${JSON.stringify(picked)}`);
    await page.click('#nest-make');
    I = await info(page);
    const egg = I.placed[0].egg;
    t.ok(egg && JSON.stringify(egg.abs) === JSON.stringify(picked), `the egg keeps the picks ${JSON.stringify(egg?.abs)}`);
    t.ok(egg && egg.lines === 8 && egg.parents.length === 2 && [st.a.species, st.b.species].includes(egg.parents[0]) && !I.open, `the egg is laid ${JSON.stringify(egg)}`);
    t.ok(await page.evaluate(() => document.getElementById('nest').classList.contains('hidden')), 'the panel closes');
    t.ok(/🥚 8/.test(I.chip ?? ''), `the chip shows the lines (${I.chip})`);
    const sameTeam = await page.evaluate(() => window.pokecraft.party.length);
    t.ok(sameTeam === 3, 'the parents stay in the team');

    // a real won battle rubs a line
    await page.evaluate(() => { const g = window.pokecraft; g.__team = g.party; });
    await startWeakBattle(page, { species: st.a.species, level: 30 });
    await playBattle(page);
    await page.evaluate(() => { const g = window.pokecraft; g.party = g.__team; });
    I = await info(page);
    t.ok(I.placed[0].egg.lines === 7, `a won battle rubs off a line (${I.placed[0].egg.lines})`);
    // walking
    const w0 = I.walked;
    await page.evaluate(() => { const g = window.pokecraft, p = g.player.pos; const a = p.clone(); for (let i = 0; i < 70; i++) { const b = a.clone(); b.x += 5; g.eggs.moved(a, b); } });
    I = await info(page);
    t.ok(I.placed[0].egg.lines === 6 && I.walked < 300, `walking 350 blocks rubs a line (${I.placed[0].egg.lines}, walked ${I.walked} from ${w0})`);
    await page.evaluate(() => { const g = window.pokecraft, p = g.player.pos; g.eggs.moved(p, p.clone().setX(p.x + 50)); });
    t.ok((await info(page)).walked === I.walked, 'a teleport does not count as walking');
    await pause(page); // (standing right by the nest, a ready egg would hatch at once)
    await page.evaluate(() => { for (let i = 0; i < 3; i++) window.pokecraft.eggs.rub('scribble'); });
    I = await info(page);
    t.ok(I.placed[0].egg.ready && I.placed[0].egg.lines === 0 && /✓/.test(I.chip ?? ''), `scribble fights rub off two each: ready ${JSON.stringify(I.placed[0].egg)} ${I.chip}`);
    t.ok(I.placed[0].egg && (await page.evaluate(() => window.__E.toasts.some(s => /ready to hatch/.test(s)))), 'a toast says it is ready');

    // a reload keeps the ready egg (saved away from the nest: right by it, it would hatch as the game starts)
    await page.evaluate(m => { const g = window.pokecraft; g.player.pos.set(m[0] + 16.5, m[1] + 1, m[2] + 0.5); g.save?.(true); }, st.mat);
    await page.waitForTimeout(500);
    await page.reload();
    await page.waitForFunction(() => window.pokecraft && window.pokecraft.world, null, { timeout: 120000 });
    await continueGame(page);
    I = await info(page);
    t.ok(I.placed.length === 1 && I.placed[0].egg?.ready && I.nests === 0 && I.started, `after a reload the ready egg is still there ${JSON.stringify(I.placed)}`);

    // walking up hatches it (the game's own loop)
    await page.evaluate(() => { window.__toasts = []; const g = window.pokecraft; const t0 = g.ui.toast.bind(g.ui); g.ui.toast = s => { window.__toasts.push(s); t0(s); }; });
    await page.evaluate(() => document.getElementById('game').requestPointerLock());
    await waitFor(page, () => window.pokecraft.playing(), null, 20000);
    const before = await page.evaluate(() => window.pokecraft.party.length + window.pokecraft.box.length);
    await page.evaluate(c => { const g = window.pokecraft; g.player.pos.set(c.x + 0.5, c.y, c.z + 2.5); g.player.vel.set(0, 0, 0); }, cell);
    await waitFor(page, () => window.pokecraft.eggs.info().placed.length === 0, null, 30000).catch(() => {});
    I = await info(page);
    const baby = await page.evaluate(n => { const g = window.pokecraft; const all = [...g.party, ...g.box]; return all.length > n ? all.find(c => c.hatch) : null; }, before);
    t.ok(I.placed.length === 0 && I.nests === 0, 'coming close hatches it and the nest is used up');
    t.ok(baby && baby.level === 1 && [egg.species].includes(baby.species), `the baby: level 1, the egg's kind ${JSON.stringify(baby && { s: baby.species, l: baby.level })}`);
    t.ok(baby && baby.moves.includes(egg.move), `it knows the other parent's move ${egg.move} (${baby?.moves})`);
    t.ok(baby && JSON.stringify(baby.abs) === JSON.stringify(egg.abs), `it has the picked abilities ${egg.abs} (${baby?.abs})`);
    t.ok(baby && baby.hatch?.parents?.length === 2, `it remembers its parents ${JSON.stringify(baby?.hatch)}`);
    const abil = await page.evaluate(async () => { const { abilitiesOf } = await import('/src/abilities.js'); const S = await import('/src/species.js'); const g = window.pokecraft; const c = [...g.party, ...g.box].find(x => x.hatch); return [...abilitiesOf(S.SPECIES[c.species], c)]; });
    t.ok(egg.abs.every(id => abil.includes(id)) && abil.filter(id => id !== 'fly').length === egg.abs.length, `abilitiesOf = the picks (+ Fly if its kind flies) (${abil})`);
    t.ok(await page.evaluate(() => window.__toasts.length > 0 || !!document.querySelector('.celebrate, #celebrate')), 'the hatch is celebrated');
    // the card's hatch line
    await pause(page);
    const line = await page.evaluate(() => { window.pokecraft.ui.openPanel?.('team'); return [...document.querySelectorAll('.hatched')].map(e => e.textContent); });
    t.ok(line.some(s => /hatched|egg|Hatched/i.test(s)), `the team card says where it came from ${JSON.stringify(line)}`);
    await page.evaluate(() => window.pokecraft.ui.closePanel?.());
    // reload: the baby is kept with its gifts
    await page.evaluate(() => window.pokecraft.save?.(true));
    await page.waitForTimeout(500);
    await page.reload();
    await page.waitForFunction(() => window.pokecraft && window.pokecraft.world, null, { timeout: 120000 });
    await continueGame(page);
    const kept = await page.evaluate(() => { const g = window.pokecraft; const c = [...g.party, ...g.box].find(x => x.hatch); return c && { s: c.species, abs: c.abs ?? null, hatch: !!c.hatch, moves: c.moves }; });
    t.ok(kept && kept.hatch && JSON.stringify(kept.abs) === JSON.stringify(egg.abs) && kept.moves.includes(egg.move), `after a reload the baby keeps its gifts ${JSON.stringify(kept)}`);
    t.ok((await info(page)).placed.length === 0, 'and the nest stays gone');
    t.ok(page.errors.length === 0, `no page errors ${page.errors.slice(0, 3)}`);
    await page.context().close();
  }

  if (want('gifts')) {
    const page = await openGame(browser, base);
    await newGame(page, 0);
    await pause(page);
    const R = await page.evaluate(async () => {
      const g = window.pokecraft, E = g.eggs, o = {};
      const W = await import('/src/wobbleland.js');
      const { monthKey } = await import('/src/eggs.js');
      const talk = () => { g.talkTo({ name: 'The Wizard', kind: 'guest', def: {} }); return E.info().nests; };
      g.studio.ally = false; o.notAlly = talk();
      g.studio.ally = true; o.first = talk(); o.again = talk();
      // a missed month: set two months back, talk: only one nest
      E.state.month = '2000-01'; o.missed = talk(); o.monthNow = E.state.month === monthKey(new Date());
      // a region cleared: win every meadow patch -> patchWon gives one at once, then never again
      const meadow = W.PATCHES.filter(p => p.region === W.PATCHES[0].region);
      for (const p of meadow) g.beaten.add?.(W.patchKey(p.id)) ?? g.beaten.push?.(W.patchKey(p.id));
      E.patchWon(W.PATCHES[0].region); o.region = E.info().nests; o.regions = E.info().regions;
      E.patchWon(W.PATCHES[0].region); o.regionAgain = E.info().nests;
      o.talkAfter = talk();
      // the end of chapter 2: the gift is the same first nest (already started: nothing)
      o.end = E.gift('end');
      return o;
    });
    t.ok(R.notAlly === 0 && R.first === 1 && R.again === 1, `only the Wizard's Ally gets a nest, once ${JSON.stringify(R)}`);
    t.ok(R.missed === 2 && R.monthNow, `a missed month is gone: a new month = one nest (${R.missed})`);
    t.ok(R.region === 3 && R.regions.length === 1 && R.regionAgain === 3 && R.talkAfter === 3 && R.end === false, `a cleared region gives one nest, once ${JSON.stringify(R)}`);
    // not cozy: no Put nest offered anywhere; the chip tells where
    const nc = await page.evaluate(() => { const g = window.pokecraft; return { cells: g.eggs.info().cells.length, tip: g.eggs.info().chip }; });
    t.ok(nc.cells === 0 && /🪺 3/.test(nc.tip ?? ''), `no cozy home: nowhere to put a nest ${JSON.stringify(nc)}`);
    t.ok(page.errors.length === 0, `no page errors ${page.errors.slice(0, 3)}`);
    await page.context().close();
  }

  if (want('old')) {
    // an old save of a Wizard's Ally from before eggs
    const page0 = await openGame(browser, base);
    await newGame(page0, 0);
    await pause(page0);
    const save = await page0.evaluate(() => { const g = window.pokecraft; g.save?.(true); const s = JSON.parse(localStorage.getItem('pokecraft-save-v2')); delete s.eggs; s.wizard = { won: true, ally: true, design: 'guardian', wins: 0, paint: null }; return s; });
    await page0.context().close();
    t.ok(save && !('eggs' in save) && save.wizard?.ally, 'an old Ally save without eggs');
    const page = await openGame(browser, base, { setup: seedSave(save) });
    await continueGame(page);
    await pause(page);
    let I = await info(page);
    t.ok(I.nests === 0 && !I.started && I.placed.length === 0, 'it loads with no nests');
    I = await page.evaluate(() => { window.pokecraft.talkTo({ name: 'The Wizard', kind: 'guest', def: {} }); return window.pokecraft.eggs.info(); });
    t.ok(I.nests === 1 && I.started, 'the next talk with the Wizard gives the first nest');
    t.ok(page.errors.length === 0, `no page errors ${page.errors.slice(0, 3)}`);
    await page.context().close();
  }

  if (want('ipad')) {
    const page = await openGame(browser, base, { contextOptions: devices['iPad (gen 7) landscape'] });
    await newGame(page, 0);
    const st = await page.evaluate(STAGE);
    let I = await wizard(page);
    const cell = I.cells[0];
    await page.evaluate(() => document.getElementById('pause').classList.add('hidden'));
    await aimAtCell(page, cell);
    await waitFor(page, () => window.pokecraft.eggs.info().last === 'put', null, 20000).catch(() => {});
    const act = await page.evaluate(() => document.getElementById('btn-act')?.textContent ?? '');
    t.ok(/Put nest/.test(act), `the action button says Put nest (${act})`);
    await page.tap('#btn-act');
    await page.waitForTimeout(500);
    I = await info(page);
    t.ok(I.placed.length === 1, 'a tap on the action button puts the nest');
    // a tap on the nest in the middle of the screen opens the panel
    await aimAtCell(page, cell, { nest: true });
    await page.waitForTimeout(400);
    const vp = page.viewportSize();
    await page.touchscreen.tap(vp.width / 2, vp.height / 2);
    await waitFor(page, () => window.pokecraft.eggs.info().open, null, 10000).catch(() => {});
    t.ok((await info(page)).open, 'a tap on the nest opens the panel');
    await page.tap(`#nest-body .nest-mon[data-uid="${st.a.uid}"]`);
    await page.tap(`#nest-body .nest-mon[data-uid="${st.b.uid}"]`);
    await page.tap('#nest-body .nest-abi[data-side="0"][data-ability="burn"]');
    t.ok((await page.evaluate(() => window.pokecraft.eggs.picks()))[0] === 'burn', 'a tap picks a skill');
    const fits = await page.evaluate(() => { const r = document.querySelector('#nest .panel').getBoundingClientRect(); return r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && r.top >= -1; });
    t.ok(fits, 'the panel fits the iPad screen');
    await page.screenshot({ path: new URL('../screenshots/eggs-ipad-panel.png', import.meta.url).pathname });
    await page.tap('#nest-make');
    I = await info(page);
    t.ok(I.placed[0].egg && !I.open, 'taps make an egg');
    await aimAtCell(page, cell, { nest: true });
    await page.screenshot({ path: new URL('../screenshots/eggs-ipad-snuggle.png', import.meta.url).pathname });
    await page.waitForTimeout(4000);
    await page.screenshot({ path: new URL('../screenshots/eggs-ipad-nest.png', import.meta.url).pathname });
    t.ok(page.errors.length === 0, `no page errors ${page.errors.slice(0, 3)}`);
    await page.context().close();
  }
}
