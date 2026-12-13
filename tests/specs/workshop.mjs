// Owner 2026-12-11 (plans/crafting.md): the Wizard's Workshop. rules: the pure rules (craftcore.js). unlock: real E at the covered bench at
// Inkpot Camp (no paint = his ask), a cleared patch's paint, the guide to the bench, E again = the lesson, a real click on Make = your
// own cubes, the pause button, a reload keeps it all. design: real clicks on colours / pattern / sticker, the cost, Make, the saved designs,
// a screenshot. battle: your design is thrown, the caught creature keeps it (its card shows it), it pops out of it next battle, a plain cube
// when yours run out. blocks: souvenirs for the stars you hold, a Picture World block made, placed and broken back at home, refused in
// a realm and in a gym, its count saved. ipad: the panel with taps. old: an old save loads with an empty workshop.
// Owner 2026-12-13 (the second batch of recipes): recipes: their pure rules (finishes, accessories, photo places, treats, statues, the
// save). finish: a real click on a finish, its cost, the creature pops out in a burst. dress: an accessory made and worn with real clicks,
// on its model and card, a reload and a trade keep it. statues: a stone and a gold statue in front of you, only in your own world, a
// reload, taken down. photo: a Picture World place made, in photo mode, a photo. treats: a treat put down with a real click, a regular
// creature of that place comes in the treat's colour (its own species, stats and Book entry), caught it keeps the colour; never in a
// realm. ipad2: every new tab with taps, the panel fits.
// WORKSHOP_ONLY=rules|unlock|design|battle|blocks|ipad|old|recipes|finish|dress|statues|photo|treats|ipad2
import path from 'node:path';
import { ROOT, openGame, newGame, waitFor, continueGame, pause, click, startWeakBattle, platform } from '../helpers.mjs';
import { intoWobble } from './wobble.mjs';

const ONLY = (process.env.WORKSHOP_ONLY || '').split(',').filter(Boolean);
const want = p => !ONLY.length || ONLY.includes(p);
const shot = (page, name) => page.screenshot({ path: path.join(ROOT, `plans/crafting/${name}.png`) });

const hook = page => page.evaluate(() => { const g = window.pokecraft; window.__toasts = []; const t0 = g.ui.toast.bind(g.ui); g.ui.toast = (m, ...x) => { window.__toasts.push(String(m)); return t0(m, ...x); }; });
const toasted = (page, re) => waitFor(page, re => window.__toasts.some(m => new RegExp(re).test(m)), re.source, 20000).then(() => true, () => false);
const toBench = page => page.evaluate(async () => {
  const g = window.pokecraft, { BENCH } = await import('/src/workshoplive.js');
  g.player.pos.set(BENCH.x, 11.2, BENCH.z + 2.2); g.player.vel.set(0, 0, 0); g.player.yaw = 0; g.player.pitch = -0.2; // (yaw 0 looks north, at the bench)
});
const pressE = async page => { await page.keyboard.down('KeyE'); await page.waitForTimeout(250); await page.keyboard.up('KeyE'); };
const relock = page => page.evaluate(() => { document.getElementById('pause')?.classList.add('hidden'); });

async function unlocked(page) { // a quick way to an open workshop (the unlock part plays it for real)
  await page.evaluate(async () => {
    const g = window.pokecraft, C = await import('/src/craftcore.js');
    C.pouchAdd(g.craft, 'paint_r', 6); C.pouchAdd(g.craft, 'paint_y', 6); C.pouchAdd(g.craft, 'paint_b', 6); C.pouchAdd(g.craft, 'gold', 4);
    g.craft.lesson = true; g.workshop.refreshButton();
  });
}

export default async function ({ browser, base, t }) {
  if (want('rules')) {
    const C = await import(path.join(ROOT, 'src/craftcore.js'));
    const c = C.loadCraft(null);
    t.ok(!C.pouchTake(c, { gold: 1 }) && C.pouchAdd(c, 'gold', 2) === 2 && C.pouchAdd(c, 'nope', 2) === 0, 'the pouch: nothing taken when short, unknown things refused');
    t.ok(JSON.stringify(C.designCost({ top: 8, bottom: 0, band: 1 })) === JSON.stringify({ gold: 1, paint_r: 1, paint_b: 1 }) && JSON.stringify(C.designCost({ top: 3, bottom: 3, band: 3 })) === JSON.stringify({ gold: 1, paint_r: 1 }), 'a design costs one gold and one drop per primary in each distinct colour (white, black, grey free)');
    C.pouchAdd(c, 'paint_r', 2);
    const i = C.makeCubes(c, { top: 3, bottom: 0, band: 1, pattern: 2, sticker: 4 }), j = C.makeCubes(c, { top: 3, bottom: 0, band: 1, pattern: 2, sticker: 4 });
    t.ok(i === 0 && j === 0 && c.designs[0].n === 6 && c.use === 0 && C.makeCubes(c, { top: 3, bottom: 0, band: 1 }) === -1, `make: the same design adds up, an empty pouch makes nothing (${JSON.stringify(c.designs)})`);
    const thrown = C.cubeToThrow(c); thrown.n = 0;
    t.ok(C.cubeToThrow(c) === null, 'no cubes of your design left = a plain cube');
    const junk = C.loadCraft({ pouch: { gold: 3, paint_r: -2, fake: 9, paint_b: 1.5 }, lesson: 'yes', designs: [{ top: 99, bottom: 1, band: 2, pattern: 'x', sticker: 3, n: 4 }, null, 5], use: 7 });
    t.ok(JSON.stringify(junk.pouch) === '{"gold":3}' && junk.lesson === false && junk.designs.length === 1 && junk.designs[0].top === C.PLAIN.top && junk.designs[0].n === 4 && junk.use === -1, `loadCraft cleans junk (${JSON.stringify(junk)})`);
    t.ok(JSON.stringify(C.paintsOfHex(0xe8402a)) === '["paint_r"]' && JSON.stringify(C.paintsOfHex(0x3fc04a)) === '["paint_y","paint_b"]' && JSON.stringify(C.paintsOfHex(0x2f9be8)) === '["paint_b"]', 'a patch colour gives its nearest primaries (green = yellow + blue)');
    const B = await import(path.join(ROOT, 'src/blocks.js'));
    const ids = C.BLOCK_RECIPES.map(r => (r.wool ? B.WOOL[r.wool] : B.B[r.block]));
    t.ok(ids.every(id => B.BLOCKS[id]?.limited && B.BLOCKS[id]?.crafted && B.BUILDABLE.includes(id) && !B.PLACEABLE.includes(id)) && C.BLOCK_RECIPES.length === 52, `the 52 Picture World blocks exist, limited and placeable (${ids.map(id => B.BLOCKS[id]?.name).join(', ')})`);
    t.ok(!Object.values(C.THINGS).some(x => /star/i.test(x.name) && x.id !== 'sv_gravity') && !/⭐/.test(JSON.stringify(C.THINGS)), 'no thing looks like or is called a star (only the Wizard\'s star is a star; stardust is a dust)');
  }

  if (want('unlock')) {
    const page = await openGame(browser, base, {});
    await newGame(page, 0);
    await intoWobble(page);
    await hook(page);
    t.ok(await page.evaluate(() => !document.getElementById('workshop-btn') && !window.pokecraft.craft.lesson), 'no workshop button before the lesson');
    await toBench(page);
    const covered = await waitFor(page, () => window.pokecraft.gymLive.of('part:wobble').info().cloth === true && window.pokecraft.gymLive.of('part:wobble').near(window.pokecraft.player) === 'Look!', null, 20000).then(() => true, () => false);
    t.ok(covered, 'the bench at the Camp is under a cloth; the big button says Look!');
    await pressE(page);
    t.ok(await toasted(page, /Bring me some colour/), 'real E with no paint: the Wizard asks for colour');
    // a cleared patch splashes paint (the hook scribble.js calls on a first win)
    await page.evaluate(async () => { const g = window.pokecraft, { PATCHES } = await import('/src/wobbleland.js'); g.workshop.patchCleared(PATCHES[2]); });
    const paint = await page.evaluate(() => ({ ...window.pokecraft.craft.pouch }));
    t.ok(paint.paint_b === 5, `patch 3 (blue) splashed 5 blue drops (${JSON.stringify(paint)})`);
    const aim = await page.evaluate(() => { const g = window.pokecraft; g.player.pos.x += 30; const a = g.gymLive.of('part:wobble').aim(g.player.pos); g.player.pos.x -= 30; return a && a.text('↑', 30); });
    t.ok(/workshop/.test(aim || ''), `holding paint, the guide arrow leads to the bench (${aim})`);
    await pressE(page);
    const opened = await waitFor(page, () => window.pokecraft.workshop.isOpen, null, 20000).then(() => true, () => false);
    t.ok(opened && await toasted(page, /very first Capture Cube/), 'real E with paint: the lesson, the workshop opens');
    await shot(page, 'workshop-lesson');
    await click(page, '#ws-make');
    const after = await page.evaluate(() => ({ ...window.pokecraft.workshop.info(), btn: !!document.getElementById('workshop-btn') }));
    t.ok(after.lesson && after.designs.length === 1 && after.designs[0].n === 3 && after.btn, `a real click on Make: 3 of your own cubes, the lesson done, the pause button (${JSON.stringify(after.designs)})`);
    t.ok(await toasted(page, /made your own Capture Cubes/), 'the Wizard says where to find the workshop');
    await page.keyboard.press('Escape');
    await waitFor(page, () => !window.pokecraft.workshop.isOpen, null, 10000);
    t.ok(await page.evaluate(() => window.pokecraft.gymLive.of('part:wobble').info().cloth === false), 'the cloth is off');
    await page.evaluate(() => window.pokecraft.save(true));
    await page.reload();
    await waitFor(page, () => !!window.pokecraft, null, 60000);
    await continueGame(page);
    const back = await page.evaluate(() => ({ lesson: window.pokecraft.craft.lesson, n: window.pokecraft.craft.designs[0]?.n, btn: !!document.getElementById('workshop-btn') }));
    t.ok(back.lesson && back.n === 3 && back.btn, `a reload keeps the workshop, the cubes and the button (${JSON.stringify(back)})`);
    t.ok(!page.errors.length, `no page errors (${page.errors.slice(0, 3).join(' | ')})`);
    await page.context().close();
  }

  if (want('design')) {
    const page = await openGame(browser, base, {});
    await newGame(page, 0);
    await unlocked(page);
    await pause(page);
    await click(page, '#workshop-btn');
    await waitFor(page, () => window.pokecraft.workshop.isOpen, null, 10000);
    await click(page, '.ws-sw[data-part="top"][data-i="8"]');   // purple
    await click(page, '.ws-sw[data-part="bottom"][data-i="5"]'); // yellow
    await click(page, '.ws-sw[data-part="band"][data-i="1"]');   // black
    await click(page, '[data-pattern="2"]');                      // dots
    await click(page, '[data-sticker="3"]');                      // bolt
    const d = await page.evaluate(() => window.pokecraft.workshop.draft);
    t.ok(d.top === 8 && d.bottom === 5 && d.band === 1 && d.pattern === 2 && d.sticker === 3, `real clicks design the cube (${JSON.stringify(d)})`);
    const cost = await page.evaluate(() => document.querySelector('.ws-make span').textContent);
    t.ok(/🪙/.test(cost) && /🔴/.test(cost) && /🔵/.test(cost) && /🟡/.test(cost), `the cost shows gold, red + blue (purple) and yellow (${cost})`);
    const p0 = await page.evaluate(() => ({ ...window.pokecraft.craft.pouch }));
    await click(page, '#ws-make');
    const p1 = await page.evaluate(() => ({ ...window.pokecraft.craft.pouch, designs: window.pokecraft.craft.designs.length, use: window.pokecraft.craft.use }));
    t.ok(p1.gold === p0.gold - 1 && p1.paint_r === p0.paint_r - 1 && p1.paint_b === p0.paint_b - 1 && p1.paint_y === p0.paint_y - 1 && p1.designs === 1 && p1.use === 0, `Make took the cost and saved the design, chosen for battles (${JSON.stringify(p1)})`);
    await shot(page, 'workshop-design');
    await click(page, '.ws-design[data-design="-1"]');
    t.ok(await page.evaluate(() => window.pokecraft.craft.use === -1), 'choosing the plain cube for battles');
    await click(page, '.ws-design[data-design="0"]');
    await page.context().close();
  }

  if (want('battle')) {
    const page = await openGame(browser, base, {});
    await newGame(page, 0);
    await platform(page, { day: true });
    await unlocked(page);
    await page.evaluate(async () => { const g = window.pokecraft, C = await import('/src/craftcore.js'); C.makeCubes(g.craft, { top: 6, bottom: 0, band: 1, pattern: 3, sticker: 1 }); g.battle.catchChance = () => 0.999; });
    await startWeakBattle(page, { species: 'zapple', level: 30 });
    await waitFor(page, () => [...document.querySelectorAll('#b-actions button')].some(b => /^Cube x/.test(b.textContent)), null, 60000);
    const label = await page.evaluate(() => [...document.querySelectorAll('#b-actions button')].find(b => /^Cube x/.test(b.textContent)).textContent);
    const cubes0 = await page.evaluate(() => window.pokecraft.cubes);
    await page.evaluate(() => [...document.querySelectorAll('#b-actions button')].find(b => /^Cube x/.test(b.textContent)).click());
    const thrownLook = await waitFor(page, () => window.pokecraft.scene.children.find(o => o.userData?.look)?.userData.look, null, 20000).then(h => h.jsonValue(), () => null);
    await waitFor(page, () => !window.pokecraft.inBattle || [...document.querySelectorAll('#b-actions button')].some(b => /Continue/.test(b.textContent)), null, 60000);
    for (let i = 0; i < 10 && await page.evaluate(() => window.pokecraft.inBattle); i++) { await page.evaluate(() => document.querySelector('#b-actions button')?.click()); await page.waitForTimeout(600); }
    const r = await page.evaluate(() => { const g = window.pokecraft, c = [...g.party, ...g.box].find(x => x.species === 'fluffin'); return { cube: c?.cube, n: g.craft.designs[0].n, cubes: g.cubes }; });
    t.ok(/x(\d+)/.exec(label)[1] === String(cubes0 + 3), `the Cube button counts your cubes too (${label}, plain ${cubes0})`);
    t.ok(thrownLook === '6.0.1.3.1' && r.n === 2 && r.cubes === cubes0, `your own cube is thrown (${thrownLook}), one of yours used, no plain one (${JSON.stringify(r)})`);
    t.ok(r.cube && r.cube.top === 6 && r.cube.sticker === 1, `the caught Fluffin remembers its cube (${JSON.stringify(r.cube)})`);
    await page.evaluate(() => { const g = window.pokecraft, i = g.party.findIndex(x => x.species === 'fluffin'); const [c] = g.party.splice(i, 1); g.party.unshift(c); });
    await pause(page);
    await page.evaluate(() => window.pokecraft.ui.openPanel('team'));
    const card = await waitFor(page, () => !!document.querySelector('.mon.lead .own-cube'), null, 10000).then(() => true, () => false);
    t.ok(card, 'its card shows the cube it was caught in');
    const traded = await page.evaluate(async () => { const S = await import('/src/swapcore.js'), c = window.pokecraft.party[0]; return JSON.stringify(S.cleanCreature({ ...c, cube: { ...c.cube, extra: 1 } }).cube); });
    t.ok(traded === '{"top":6,"bottom":0,"band":1,"pattern":3,"sticker":1}', `a traded creature keeps its cube, cleaned (${traded})`);
    await shot(page, 'workshop-card');
    await page.evaluate(() => window.pokecraft.ui.closePanel());
    // next battle: it pops out of its cube
    await page.evaluate(async () => {
      const g = window.pokecraft, S = await import('/src/species.js'), { Wild } = await import('/src/creatures.js');
      g.party[0].hp = 999; const wild = new Wild(S.makeCreature('fluffin', 2), S.buildModel('fluffin'), g.player.pos.clone().setX(g.player.pos.x + 3));
      g.creatures.list.push(wild); g.scene.add(wild.model); wild.model.position.copy(wild.pos);
      g.inBattle = true; document.body.classList.add('in-battle'); document.getElementById('pause').classList.add('hidden');
      window.__popped = false; const add = g.scene.add.bind(g.scene);
      g.scene.add = (...o) => { if (o.some(x => x?.userData?.look === '6.0.1.3.1')) window.__popped = true; return add(...o); };
      g.battle.start({ wild });
    });
    t.ok(await waitFor(page, () => window.__popped, null, 30000).then(() => true, () => false), 'next battle, it pops out of its own cube');
    // run out of your own: a plain cube
    await page.evaluate(() => { window.pokecraft.craft.designs[0].n = 0; });
    await waitFor(page, () => [...document.querySelectorAll('#b-actions button')].some(b => /^Cube x/.test(b.textContent)), null, 60000);
    const plain0 = await page.evaluate(() => window.pokecraft.cubes);
    await page.evaluate(() => [...document.querySelectorAll('#b-actions button')].find(b => /^Cube x/.test(b.textContent)).click());
    await page.waitForTimeout(1500);
    t.ok(await page.evaluate(n => window.pokecraft.cubes === n - 1, plain0), 'none of yours left: a plain cube is thrown');
    t.ok(!page.errors.length, `no page errors (${page.errors.slice(0, 3).join(' | ')})`);
    await page.context().close();
  }

  if (want('blocks')) {
    const page = await openGame(browser, base, {});
    await newGame(page, 0);
    await platform(page, { day: true });
    await page.evaluate(async () => { const g = window.pokecraft; g.stars = ['castle', 'fair', 'mirror']; const C = await import('/src/craftcore.js'); C.pouchAdd(g.craft, 'paint_r', 3); C.pouchAdd(g.craft, 'paint_y', 3); C.pouchAdd(g.craft, 'paint_b', 3); });
    await hook(page);
    // the lesson's first make hands out souvenirs for the stars you hold
    await page.evaluate(() => { const g = window.pokecraft; g.workshop.bench(); });
    await waitFor(page, () => window.pokecraft.workshop.isOpen, null, 10000);
    await pause(page);
    await click(page, '#ws-make');
    const sv = await page.evaluate(() => window.pokecraft.craft.pouch);
    t.ok(sv.sv_castle === 3 && sv.sv_fair === 3 && sv.sv_mirror === 3 && !sv.sv_bubble, `3 souvenirs for each star you held (${JSON.stringify(sv)})`);
    t.ok(await toasted(page, /9 souvenirs/), 'and it says so');
    await click(page, '[data-tab="blocks"]');
    await shot(page, 'workshop-blocks');
    const B = await page.evaluate(async () => { const m = await import('/src/blocks.js'); return { hedge: m.B.HEDGE, tramp: m.B.TRAMPOLINE, wool: m.WOOL.knight }; });
    // 52 recipes now, grouped by world: scroll each into view first, as a child would
    for (const id of ['hedge', 'trampoline']) {
      await page.locator(`[data-recipe="${id}"]`).scrollIntoViewIfNeeded();
      await click(page, `[data-recipe="${id}"]`);
    }
    const counts = await page.evaluate(b => ({ hedge: window.pokecraft.blockCounts[b.hedge], tramp: window.pokecraft.blockCounts[b.tramp], sv: window.pokecraft.craft.pouch.sv_castle }), B);
    t.ok(counts.hedge === 8 && counts.tramp === 2 && counts.sv === 2, `real clicks made 8 Castle Hedge and 2 Trampolines (${JSON.stringify(counts)})`);
    await page.evaluate(() => window.pokecraft.closeWorkshop());
    // the Blocks panel lists them now
    const listed = await page.evaluate(() => { window.pokecraft.ui.renderBlocks(); return [...document.querySelectorAll('#block-list button')].map(b => b.title); });
    t.ok(listed.includes('Castle Hedge') && listed.includes('Trampoline'), 'the Blocks panel lists the made blocks');
    const r = await page.evaluate(b => {
      const g = window.pokecraft, s = g.player.pos, x = Math.floor(s.x) + 2, y = Math.floor(s.y) - 1, z = Math.floor(s.z);
      g.hotbar[g.selected] = b.hedge;
      g.placeBlock({ x, y, z, id: 3, normal: [0, 1, 0] });
      const placed = g.world.get(x, y + 1, z) === b.hedge, left = g.blockCounts[b.hedge];
      g.breakBlock({ x, y: y + 1, z, id: b.hedge });
      return { placed, left, broke: g.world.get(x, y + 1, z) === 0, back: g.blockCounts[b.hedge] };
    }, B);
    t.ok(r.placed && r.left === 7 && r.broke && r.back === 8, `placed at home, broken back into your bag (${JSON.stringify(r)})`);
    const gym = await page.evaluate(b => {
      const g = window.pokecraft, gy = g.world.gyms.find(q => q.x != null && q.protect?.length), p = gy.protect[0];
      g.hotbar[g.selected] = b.hedge;
      const n = g.blockCounts[b.hedge], x = Math.floor((p.x0 + p.x1) / 2), z = Math.floor((p.z0 + p.z1) / 2);
      let y = 46; while (y > 1 && !g.world.get(x, y, z)) y--;
      g.placeBlock({ x, y, z, id: g.world.get(x, y, z), normal: [0, 1, 0] });
      return g.blockCounts[b.hedge] === n && g.world.get(x, y + 1, z) !== b.hedge;
    }, B);
    t.ok(gym, 'never inside a gym');
    // a realm refuses them
    await intoWobble(page);
    const realm = await page.evaluate(b => {
      const g = window.pokecraft, n = g.blockCounts[b.tramp]; g.hotbar[g.selected] = b.tramp;
      const x = Math.floor(g.player.pos.x) + 2, z = Math.floor(g.player.pos.z); let y = 40; while (y > 1 && !g.world.get(x, y, z)) y--;
      g.placeBlock({ x, y, z, id: g.world.get(x, y, z), normal: [0, 1, 0] });
      return g.blockCounts[b.tramp] === n;
    }, B);
    t.ok(realm, 'never in Wobbleland (or any realm)');
    t.ok(!page.errors.length, `no page errors (${page.errors.slice(0, 3).join(' | ')})`);
    await page.context().close();
  }

  if (want('ipad')) {
    const page = await openGame(browser, base, { contextOptions: { viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true } });
    await page.locator('#title-buttons button:has-text("New Game")').tap();
    await page.waitForTimeout(500);
    await page.locator('.starter >> nth=0').tap();
    await waitFor(page, () => window.pokecraft.started, null, 30000);
    await unlocked(page);
    await page.evaluate(() => window.pokecraft.openWorkshop());
    await waitFor(page, () => window.pokecraft.workshop.isOpen, null, 10000);
    await page.locator('.ws-sw[data-part="top"][data-i="7"]').tap();
    await page.locator('[data-sticker="7"]').tap();
    await page.locator('#ws-make').tap();
    const r = await page.evaluate(() => ({ d: window.pokecraft.craft.designs[0], fits: document.querySelector('#workshop .panel').getBoundingClientRect().height <= innerHeight }));
    t.ok(r.d && r.d.top === 7 && r.d.sticker === 7 && r.d.n === 3 && r.fits, `iPad: taps design and make a cube, the panel fits (${JSON.stringify(r)})`);
    await shot(page, 'workshop-ipad');
    await page.locator('#workshop-close').tap();
    t.ok(await waitFor(page, () => !window.pokecraft.workshop.isOpen, null, 10000).then(() => true, () => false), 'Close closes it');
    await page.context().close();
  }

  if (want('old')) {
    const page = await openGame(browser, base, {});
    await newGame(page, 0);
    await page.evaluate(() => { const g = window.pokecraft; g.save(true); const s = JSON.parse(localStorage.getItem('pokecraft-save-v2')); delete s.craft; localStorage.setItem('pokecraft-save-v2', JSON.stringify(s)); });
    await page.reload();
    await waitFor(page, () => !!window.pokecraft, null, 60000);
    await continueGame(page);
    const r = await page.evaluate(() => ({ lesson: window.pokecraft.craft.lesson, pouch: Object.keys(window.pokecraft.craft.pouch).length, btn: !!document.getElementById('workshop-btn'), listed: [...document.querySelectorAll('#block-list button')].some(b => b.title === 'Castle Hedge') }));
    t.ok(!r.lesson && !r.pouch && !r.btn, `an old save: an empty, closed workshop (${JSON.stringify(r)})`);
    const gold = await page.evaluate(() => { const g = window.pokecraft; g.workshop.goldOre(); return g.craft.pouch.gold || 0; });
    t.ok(gold === 0, 'before the lesson, gold ore gives no nugget');
    await page.context().close();
  }

  if (want('recipes')) {
    const C = await import(path.join(ROOT, 'src/craftcore.js'));
    const plain = { top: 3, bottom: 0, band: 1, pattern: 0, sticker: 0 };
    t.ok(C.lookKey(C.cleanLook(plain)) === '3.0.1.0.0' && !('finish' in C.cleanLook(plain)) && C.lookKey(C.cleanLook({ ...plain, finish: 4 })) === '3.0.1.0.0.f4', 'a finish adds .f<n> to the key; a look without one keeps its old key and fields');
    t.ok(JSON.stringify(C.designCost({ ...plain, finish: 3 })) === JSON.stringify({ gold: 3, paint_r: 1 }) && C.cleanLook({ ...plain, finish: 9 }).finish === undefined && !C.sameLook(plain, { ...plain, finish: 1 }), 'a finish adds its cost; junk finishes are dropped; a finished cube is another design');
    const c = C.loadCraft(null);
    C.pouchAdd(c, 'sv_castle', 3);
    t.ok(C.makeAccessory(c, 'crown') && !C.makeAccessory(c, 'crown') && !C.makeAccessory(c, 'tophat') && c.pouch.sv_castle === 1 && c.wardrobe.join() === 'crown', 'an accessory costs 2 souvenirs of its world, is made once and kept');
    C.pouchAdd(c, 'sv_castle', 1);
    t.ok(C.makeBackdrop(c, 'castle') && !C.makeBackdrop(c, 'castle') && !c.pouch.sv_castle && c.backdrops.join() === 'castle', 'a photo place costs 2 souvenirs, made once');
    C.pouchAdd(c, 'paint_r', 1); C.pouchAdd(c, 'paint_b', 1);
    t.ok(C.makeTreat(c, 8) && c.pouch.treat_8 === 1 && !C.makeTreat(c, 8) && !C.makeTreat(c, 0), 'a purple treat takes red + blue paint; white is no treat colour');
    const st = C.cleanStatue({ species: 'fluffin', kind: 'gold', x: 1, y: 2, z: 3, wear: 'crown', tint: 99, name: 'x'.repeat(40) });
    t.ok(st && st.kind === 'gold' && st.wear === 'crown' && st.tint === null && st.name.length === 24 && !C.cleanStatue({ species: 'fluffin', x: 'a', y: 1, z: 1 }), 'statues are cleaned');
    c.statues.push(st);
    const back = C.loadCraft(JSON.parse(JSON.stringify({ ...c, wardrobe: [...c.wardrobe, 'nope', 'crown'], backdrops: ['castle', 'meadow'], statues: [...c.statues, null, { species: 'fluffin' }] })));
    t.ok(back.wardrobe.join() === 'crown' && back.backdrops.join() === 'castle' && back.statues.length === 1 && back.pouch.treat_8 === 1, `the save keeps them, cleaned (${JSON.stringify(back)})`);
    t.ok(C.cleanTint(5) === 5 && C.cleanTint(0) === null && C.cleanWear('bow') === 'bow' && C.cleanWear('hat') === null, 'tints are treat colours, wears are accessories');
    const P = await import(path.join(ROOT, 'src/photoshots.js'));
    t.ok(C.BACKDROP_RECIPES.every(r => P.BACKDROPS.find(b => b.id === r.id)?.craft) && P.backdropOpen(P.backdropOf('meadow'), null) && !P.backdropOpen(P.backdropOf('castle'), c.wardrobe ? { backdrops: [] } : null), 'every photo place recipe has a backdrop; it is shut until made');
  }

  if (want('finish')) {
    const page = await openGame(browser, base, {});
    await newGame(page, 0);
    await platform(page, { day: true });
    await unlocked(page);
    await pause(page);
    await click(page, '#workshop-btn');
    await waitFor(page, () => window.pokecraft.workshop.isOpen, null, 10000);
    await click(page, '[data-finish="4"]');
    const cost = await page.evaluate(() => document.querySelector('.ws-make span').textContent);
    t.ok(await page.evaluate(() => window.pokecraft.workshop.draft.finish === 4) && /🟡/.test(cost) && /🔵/.test(cost), `a real click picks the Rainbow finish, its paint in the cost (${cost})`);
    await click(page, '#ws-make');
    const d = await page.evaluate(() => window.pokecraft.craft.designs[0]);
    t.ok(d && d.finish === 4 && d.n === 3, `made 3 rainbow cubes (${JSON.stringify(d)})`);
    await shot(page, 'workshop-finish');
    await page.evaluate(() => window.pokecraft.closeWorkshop());
    await page.evaluate(() => { const g = window.pokecraft; g.battle.catchChance = () => 0.999; });
    await startWeakBattle(page, { species: 'zapple', level: 30 });
    await waitFor(page, () => [...document.querySelectorAll('#b-actions button')].some(b => /^Cube x/.test(b.textContent)), null, 60000);
    await page.evaluate(() => [...document.querySelectorAll('#b-actions button')].find(b => /^Cube x/.test(b.textContent)).click());
    await waitFor(page, () => !window.pokecraft.inBattle || [...document.querySelectorAll('#b-actions button')].some(b => /Continue/.test(b.textContent)), null, 60000);
    for (let i = 0; i < 10 && await page.evaluate(() => window.pokecraft.inBattle); i++) { await page.evaluate(() => document.querySelector('#b-actions button')?.click()); await page.waitForTimeout(600); }
    const caught = await page.evaluate(() => [...window.pokecraft.party, ...window.pokecraft.box].find(x => x.species === 'fluffin')?.cube);
    t.ok(caught?.finish === 4, `the caught creature keeps the rainbow cube (${JSON.stringify(caught)})`);
    await page.evaluate(async () => {
      const g = window.pokecraft, S = await import('/src/species.js'), { Wild } = await import('/src/creatures.js');
      const i = g.party.findIndex(x => x.species === 'fluffin'); const [c] = g.party.splice(i, 1); g.party.unshift(c); c.hp = 999;
      const wild = new Wild(S.makeCreature('fluffin', 2), S.buildModel('fluffin'), g.player.pos.clone().setX(g.player.pos.x + 3));
      g.creatures.list.push(wild); g.scene.add(wild.model); wild.model.position.copy(wild.pos);
      g.inBattle = true; document.body.classList.add('in-battle'); document.getElementById('pause').classList.add('hidden');
      window.__burst = 0; const add = g.scene.add.bind(g.scene);
      g.scene.add = (...o) => { for (const x of o) if (x?.userData?.burst) window.__burst = x.geometry.attributes.position.count; return add(...o); };
      g.battle.start({ wild });
    });
    const burst = await waitFor(page, () => window.__burst, null, 30000).then(h => h.jsonValue(), () => 0);
    t.ok(burst >= 40, `next battle it pops out of its rainbow cube in a burst (${burst} bits)`);
    await page.screenshot({ path: path.join(ROOT, 'plans/crafting/workshop-burst.png') });
    t.ok(await waitFor(page, () => !window.pokecraft.scene.children.some(o => o.userData?.burst), null, 20000).then(() => true, () => false), 'the burst is gone again');
    t.ok(!page.errors.length, `no page errors (${page.errors.slice(0, 3).join(' | ')})`);
    await page.context().close();
  }

  if (want('dress')) {
    const page = await openGame(browser, base, {});
    await newGame(page, 0);
    await unlocked(page);
    await page.evaluate(async () => { const C = await import('/src/craftcore.js'); C.pouchAdd(window.pokecraft.craft, 'sv_castle', 2); C.pouchAdd(window.pokecraft.craft, 'sv_portal', 2); });
    await pause(page);
    await click(page, '#workshop-btn');
    await waitFor(page, () => window.pokecraft.workshop.isOpen, null, 10000);
    await click(page, '[data-tab="dress"]');
    t.ok(await page.evaluate(() => document.querySelector('[data-acc="tophat"]').disabled && !document.querySelector('[data-acc="crown"]').disabled), 'without its souvenirs an accessory is greyed out');
    await click(page, '[data-acc="crown"]');
    await click(page, '[data-acc="propeller"]');
    await click(page, '.ws-crit[data-crit="0"]');
    await click(page, '[data-wear="crown"]');
    const r = await page.evaluate(() => ({ wear: window.pokecraft.party[0].wear, wardrobe: window.pokecraft.craft.wardrobe, sv: window.pokecraft.craft.pouch.sv_castle || 0 }));
    t.ok(r.wear === 'crown' && r.wardrobe.join() === 'crown,propeller' && r.sv === 0, `real clicks: made a crown and a propeller cap, the lead wears the crown (${JSON.stringify(r)})`);
    await shot(page, 'workshop-dress');
    const m = await page.evaluate(async () => {
      const g = window.pokecraft, S = await import('/src/species.js'), c = g.party[0];
      const has = x => { let w = null; x.traverse(o => { if (o.userData?.wear) w = o.userData.wear; }); return w; };
      const dressed = S.buildModel(c.species, c.paint, c), bare = S.buildModel(c.species, c.paint);
      const { portrait } = await import('/src/ui.js');
      return { dressed: has(dressed), bare: has(bare), pics: portrait(c.species, 70, 60, false, c.paint, c) !== portrait(c.species, 70, 60, false, c.paint) };
    });
    t.ok(m.dressed === 'crown' && !m.bare && m.pics, `its model wears the crown, its portrait shows it (${JSON.stringify(m)})`);
    await click(page, '[data-wear="propeller"]');
    t.ok(await page.evaluate(() => window.pokecraft.party[0].wear === 'propeller'), 'swapped for the propeller cap');
    await page.evaluate(() => window.pokecraft.closeWorkshop());
    await page.evaluate(() => window.pokecraft.ui.openPanel('team'));
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(ROOT, 'plans/crafting/workshop-dress-card.png') });
    await page.evaluate(() => window.pokecraft.ui.closePanel());
    // battle: the ally model wears it
    await page.evaluate(async () => {
      const g = window.pokecraft, S = await import('/src/species.js'), { Wild } = await import('/src/creatures.js');
      const wild = new Wild(S.makeCreature('fluffin', 2), S.buildModel('fluffin'), g.player.pos.clone().setX(g.player.pos.x + 3));
      g.creatures.list.push(wild); g.scene.add(wild.model); wild.model.position.copy(wild.pos);
      g.inBattle = true; document.body.classList.add('in-battle'); document.getElementById('pause').classList.add('hidden');
      g.battle.start({ wild });
    });
    const inBattle = await waitFor(page, () => { let w = null; window.pokecraft.battle.allyModel?.traverse(o => { if (o.userData?.wear) w = o.userData.wear; }); return w; }, null, 30000).then(h => h.jsonValue(), () => null);
    t.ok(inBattle === 'propeller', `in battle it wears its propeller cap (${inBattle})`);
    await page.evaluate(() => window.pokecraft.battle.end?.('ran'));
    const S2 = await page.evaluate(async () => { const S = await import('/src/swapcore.js'), c = window.pokecraft.party[0]; return S.cleanCreature({ ...c, wear: 'propeller' }).wear + '|' + (S.cleanCreature({ ...c, wear: 'junk' }).wear ?? 'none'); });
    t.ok(S2 === 'propeller|none', `a traded creature keeps what it wears, cleaned (${S2})`);
    await page.evaluate(() => window.pokecraft.save(true));
    await page.reload();
    await waitFor(page, () => !!window.pokecraft, null, 60000);
    await continueGame(page);
    t.ok(await page.evaluate(() => window.pokecraft.party[0].wear === 'propeller' && window.pokecraft.craft.wardrobe.length === 2), 'a reload keeps it');
    t.ok(!page.errors.length, `no page errors (${page.errors.slice(0, 3).join(' | ')})`);
    await page.context().close();
  }

  if (want('statues')) {
    const page = await openGame(browser, base, {});
    await newGame(page, 0);
    await platform(page, { day: true });
    await unlocked(page);
    await page.evaluate(() => { window.pokecraft.player.pitch = -0.3; });
    await pause(page);
    await click(page, '#workshop-btn');
    await waitFor(page, () => window.pokecraft.workshop.isOpen, null, 10000);
    await click(page, '[data-tab="statues"]');
    await click(page, '#ws-statue-gold');
    const r = await page.evaluate(() => ({ open: window.pokecraft.workshop.isOpen, ...window.pokecraft.statues.info(), gold: window.pokecraft.craft.pouch.gold }));
    t.ok(!r.open && r.count === 1 && r.shown && r.statues[0].kind === 'gold' && r.gold === 1, `a real click: a gold statue stands in front of you, 3 gold used (${JSON.stringify(r)})`);
    await page.waitForTimeout(800);
    await shot(page, 'workshop-statue');
    t.ok(await page.evaluate(() => !window.pokecraft.statues.make(window.pokecraft.party[0], 'gold')), 'not enough gold for a second gold one');
    await page.evaluate(() => { window.pokecraft.player.yaw += Math.PI / 2; });
    t.ok(await page.evaluate(() => window.pokecraft.statues.make(window.pokecraft.party[0], 'stone') && window.pokecraft.statues.info().count === 2), 'a stone one for 1 gold');
    await page.evaluate(() => window.pokecraft.save(true));
    await page.reload();
    await waitFor(page, () => !!window.pokecraft, null, 60000);
    await continueGame(page);
    const back = await page.evaluate(() => window.pokecraft.statues.info());
    t.ok(back.count === 2 && back.shown, `a reload keeps both (${back.count})`);
    await intoWobble(page);
    const inRealm = await page.evaluate(() => ({ shown: window.pokecraft.statues.info().shown, made: window.pokecraft.statues.make(window.pokecraft.party[0], 'stone') }));
    t.ok(!inRealm.shown && !inRealm.made, `in Wobbleland they are not shown and none can be made (${JSON.stringify(inRealm)})`);
    await page.evaluate(async () => { await window.pokecraft.realms.leave('quiet', { home: true }); });
    await waitFor(page, () => window.pokecraft.place === 'main', null, 60000);
    await page.evaluate(() => window.pokecraft.openWorkshop());
    await waitFor(page, () => window.pokecraft.workshop.isOpen, null, 10000);
    await click(page, '[data-tab="statues"]');
    await click(page, '[data-unstatue="0"]');
    t.ok(await page.evaluate(() => window.pokecraft.statues.info().count === 1 && window.pokecraft.statues.info().statues[0].kind === 'stone'), 'a real click takes the gold one down');
    t.ok(!page.errors.length, `no page errors (${page.errors.slice(0, 3).join(' | ')})`);
    await page.context().close();
  }

  if (want('photo')) {
    const page = await openGame(browser, base, {});
    await newGame(page, 0);
    await unlocked(page);
    await page.evaluate(() => window.pokecraft.ui.openPanel('photo'));
    await waitFor(page, () => window.pokecraft.photo.isOpen && !!document.getElementById('photo-places'), null, 20000);
    const before = await page.evaluate(() => ({ places: [...document.querySelectorAll('#photo-places button')].map(b => b.id), set: window.pokecraft.photo.setBackdrop('castle') }));
    t.ok(!before.places.includes('photo-place-castle') && before.places.includes('photo-place-more') && before.set === false, `before it is made: no Castle in photo mode, a "More places" hint (${before.places.join(', ')})`);
    await page.evaluate(() => window.pokecraft.ui.closePanel());
    await page.evaluate(async () => { const C = await import('/src/craftcore.js'); C.pouchAdd(window.pokecraft.craft, 'sv_castle', 2); C.pouchAdd(window.pokecraft.craft, 'sv_pirate', 2); C.pouchAdd(window.pokecraft.craft, 'sv_gravity', 2); });
    await page.evaluate(() => window.pokecraft.openWorkshop());
    await waitFor(page, () => window.pokecraft.workshop.isOpen, null, 10000);
    await click(page, '[data-tab="photo"]');
    for (const id of ['castle', 'pirate', 'planets']) await click(page, `[data-backdrop="${id}"]`);
    t.ok(await page.evaluate(() => window.pokecraft.craft.backdrops.join() === 'castle,pirate,planets'), 'real clicks made three photo places');
    await page.evaluate(() => window.pokecraft.closeWorkshop());
    await page.evaluate(() => window.pokecraft.ui.openPanel('photo'));
    await waitFor(page, () => window.pokecraft.photo.isOpen && !!document.getElementById('photo-place-castle'), null, 20000);
    for (const id of ['castle', 'pirate', 'planets']) {
      await click(page, `#photo-place-${id}`);
      await page.waitForTimeout(600);
      t.ok(await page.evaluate(id => window.pokecraft.photo.info().backdrop === id, id), `a real click on ${id} in photo mode`);
      await page.screenshot({ path: path.join(ROOT, `plans/crafting/photo-${id}.png`) });
    }
    const blob = await page.evaluate(async () => { const b = await window.pokecraft.photo.snap(); return b?.size ?? (b ? 1 : 0); });
    t.ok(blob > 0, 'a photo is taken there');
    t.ok(!page.errors.length, `no page errors (${page.errors.slice(0, 3).join(' | ')})`);
    await page.context().close();
  }

  if (want('treats')) {
    const page = await openGame(browser, base, {});
    await newGame(page, 0);
    await unlocked(page);
    await hook(page);
    await page.evaluate(() => { window.pokecraft.player.pitch = -0.3; });
    await pause(page);
    await click(page, '#workshop-btn');
    await waitFor(page, () => window.pokecraft.workshop.isOpen, null, 10000);
    await click(page, '[data-tab="treats"]');
    await click(page, '[data-treat="10"]'); // pink: red paint
    t.ok(await page.evaluate(() => window.pokecraft.craft.pouch.treat_10 === 1), 'a real click made a pink treat');
    await shot(page, 'workshop-treats');
    await click(page, '[data-put="10"]');
    const down = await page.evaluate(() => ({ open: window.pokecraft.workshop.isOpen, info: window.pokecraft.treats.info(), spot: !!window.pokecraft.creatures.treat }));
    t.ok(!down.open && down.info && down.info.tint === 10 && down.spot, `a real click puts it down in front of you (${JSON.stringify(down.info)})`);
    await page.evaluate(() => { document.getElementById('pause')?.classList.add('hidden'); });
    const came = await waitFor(page, () => window.pokecraft.treats.info()?.eaten || !window.pokecraft.treats.info(), null, 240000).then(() => true, () => false);
    const v = await page.evaluate(() => {
      const g = window.pokecraft, w = g.creatures.list.find(x => x.data.tint === 10);
      if (!w) return null;
      let pinkish = 0, all = 0;
      w.model.traverse(o => { if (o.isMesh && o.material?.color && !o.userData.eye) { all++; const h = {}; o.material.color.getHSL(h); if (h.s > 0.3 && (h.h > 0.85 || h.h < 0.02)) pinkish++; } });
      const biome = g.creatures.biomeAt(Math.floor(w.pos.x), Math.floor(w.pos.z));
      const inTable = g.creatures.table(biome).some(e => e[0] === w.data.species);
      return { species: w.data.species, pinkish, all, inTable, dist: Math.hypot(w.pos.x - g.player.pos.x, w.pos.z - g.player.pos.z), when: w.when };
    });
    t.ok(came && v && v.inTable && v.pinkish > 0, `a ${v?.species} of this place came for the treat, in pink (${JSON.stringify(v)})`);
    t.ok(await toasted(page, /pink .* came for your treat/), 'it says so');
    await page.waitForTimeout(2500);
    t.ok(await page.evaluate(() => !window.pokecraft.treats.info() && !(window.pokecraft.craft.pouch.treat_10 > 0)), 'the treat is eaten, the bowl gone');
    const same = await page.evaluate(async () => {
      const g = window.pokecraft, S = await import('/src/species.js'), w = g.creatures.list.find(x => x.data.tint === 10), c = w.data;
      const fresh = S.makeCreature(c.species, c.level, c.moves);
      return { sameStats: JSON.stringify(S.statsFor(c)) === JSON.stringify(S.statsFor(fresh)), species: c.species };
    });
    t.ok(same.sameStats, `its stats are its species' usual ones (${same.species})`);
    // catch it: it keeps its colour
    await page.evaluate(() => {
      const g = window.pokecraft, w = g.creatures.list.find(x => x.data.tint === 10);
      g.battle.catchChance = () => 0.999; w.data.hp = 1; g.cubes = 5;
      g.inBattle = true; document.body.classList.add('in-battle'); document.getElementById('pause').classList.add('hidden');
      g.battle.start({ wild: w });
    });
    await waitFor(page, () => [...document.querySelectorAll('#b-actions button')].some(b => /^Cube x/.test(b.textContent)), null, 60000);
    await page.evaluate(() => [...document.querySelectorAll('#b-actions button')].find(b => /^Cube x/.test(b.textContent)).click());
    await waitFor(page, () => !window.pokecraft.inBattle || [...document.querySelectorAll('#b-actions button')].some(b => /Continue/.test(b.textContent)), null, 60000);
    for (let i = 0; i < 10 && await page.evaluate(() => window.pokecraft.inBattle); i++) { await page.evaluate(() => document.querySelector('#b-actions button')?.click()); await page.waitForTimeout(600); }
    const kept = await page.evaluate(sp => { const g = window.pokecraft; const c = [...g.party, ...g.box].find(x => x.species === sp && x.tint === 10); return { tint: c?.tint, book: g.book?.caught?.has?.(sp) ?? null }; }, same.species);
    t.ok(kept.tint === 10, `caught, it keeps its pink colour (${JSON.stringify(kept)})`);
    await page.evaluate(() => window.pokecraft.ui.openPanel('team'));
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(ROOT, 'plans/crafting/treat-caught.png') });
    await page.evaluate(() => window.pokecraft.ui.closePanel());
    // never in a realm
    await page.evaluate(async () => { const C = await import('/src/craftcore.js'); C.pouchAdd(window.pokecraft.craft, 'treat_5', 1); });
    await intoWobble(page);
    t.ok(await page.evaluate(() => !window.pokecraft.treats.put(5) && window.pokecraft.craft.pouch.treat_5 === 1), 'in Wobbleland a treat cannot be put down');
    t.ok(!page.errors.length, `no page errors (${page.errors.slice(0, 3).join(' | ')})`);
    await page.context().close();
  }

  if (want('ipad2')) {
    const page = await openGame(browser, base, { contextOptions: { viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true } });
    await page.locator('#title-buttons button:has-text("New Game")').tap();
    await page.waitForTimeout(500);
    await page.locator('.starter >> nth=0').tap();
    await waitFor(page, () => window.pokecraft.started, null, 30000);
    await unlocked(page);
    await page.evaluate(async () => { const C = await import('/src/craftcore.js'); for (const w of ['castle', 'doors', 'fair']) C.pouchAdd(window.pokecraft.craft, `sv_${w}`, 6); });
    await page.evaluate(() => window.pokecraft.openWorkshop());
    await waitFor(page, () => window.pokecraft.workshop.isOpen, null, 10000);
    await page.locator('[data-finish="1"]').tap();
    t.ok(await page.evaluate(() => window.pokecraft.workshop.draft.finish === 1), 'iPad: a tap picks Glitter');
    for (const [tab, sel] of [['dress', '[data-acc="partyhat"]'], ['photo', '[data-backdrop="fair"]'], ['treats', '[data-treat="7"]'], ['blocks', '[data-recipe="cake"]']]) {
      await page.locator(`[data-tab="${tab}"]`).tap();
      await page.locator(sel).tap();
      const fits = await page.evaluate(() => { const r = document.querySelector('#workshop .panel').getBoundingClientRect(); return r.height <= innerHeight && r.width <= innerWidth; });
      t.ok(fits, `iPad: the ${tab} tab fits`);
      await shot(page, `workshop-ipad-${tab}`);
    }
    await page.locator('[data-tab="dress"]').tap();
    await page.locator('[data-wear="partyhat"]').tap();
    const r = await page.evaluate(() => ({ wear: window.pokecraft.party[0].wear, fair: window.pokecraft.craft.backdrops.includes('fair'), treat: window.pokecraft.craft.pouch.treat_7, cake: window.pokecraft.blockCounts[242] }));
    t.ok(r.wear === 'partyhat' && r.fair && r.treat === 1 && r.cake === 4, `iPad: taps made a party hat (worn), a photo place, a treat and cake blocks (${JSON.stringify(r)})`);
    await page.locator('#workshop-close').tap();
    t.ok(!page.errors.length, `no page errors (${page.errors.slice(0, 3).join(' | ')})`);
    await page.context().close();
  }
}
