// Storage box (T13): the count in the heading, sorting (remembered), the Filter sheet (owner 2026-12-05: it replaced the wall of
// type chips: abilities on top, types below, one filter at a time shown as one chip with ✕; a badge on a card filters too; a guardian's
// chosen ability counts), "To team" from a sorted and filtered view, "Let go" (asks first, the Book keeps it as caught, the save drops
// it), and the same with taps on an iPad. Screenshots plans/boxfilter/*.png.
import fs from 'node:fs';
import path from 'node:path';
import { devices } from 'playwright';
import { openGame, newGame, click, pause, ROOT } from '../helpers.mjs';

const SHOTS = path.join(ROOT, 'tests', 'screenshots');
const FSHOTS = path.join(ROOT, 'plans', 'boxfilter');

// Five creatures in the box, in catch order: Fluffin 5, Emberpup 12, Sproutle 3, Blazehound 20, Zapple 9.
const fillBox = page => page.evaluate(async () => {
  const g = window.pokecraft;
  const { makeCreature } = await import('/src/species.js');
  g.box.length = 0;
  for (const [s, l] of [['fluffin', 5], ['emberpup', 12], ['sproutle', 3], ['blazehound', 20], ['zapple', 9]]) {
    const c = makeCreature(s, l);
    g.box.push(c);
    g.book.caught.add(s); g.book.seen.add(s);
  }
  g.party.length = 1;
});
const cards = page => page.$$eval('#box-list .mon .nm', ns => ns.map(n => n.textContent));
// The box is below the fold in the team panel: scroll the button into view, then a real click.
const press = async (page, sel) => { await page.locator(sel).first().scrollIntoViewIfNeeded(); await click(page, sel); };
const boxIds = page => page.evaluate(() => window.pokecraft.box.map(c => c.species).join());
const sheetOpen = page => page.evaluate(() => { const s = document.getElementById('box-filter'); return !!s && !s.classList.contains('hidden'); });
const onChip = page => page.evaluate(() => document.querySelector('#box-tools .bf-on')?.dataset.filter ?? null);
// A guardian (kit, Custom type, no abilities of its own) whose design chose Climb (and has no wings).
const addGuardian = page => page.evaluate(async () => {
  const g = window.pokecraft;
  const { makeCreature } = await import('/src/species.js');
  const { BARE, cleanDesign } = await import('/src/guardiankit.js');
  const c = makeCreature('guardian', 15);
  c.paint = cleanDesign({ n: 'Rocky', p: [0, 0, 0, 0, 0, 0, 0], c: BARE.c, ab: 'climb' });
  g.box.push(c);
  g.ui.refreshPanel();
});

export default async function ({ browser, base, t }) {
  fs.mkdirSync(SHOTS, { recursive: true }); fs.mkdirSync(FSHOTS, { recursive: true });
  const page = await openGame(browser, base);
  await newGame(page, 0);
  await fillBox(page);
  await pause(page);
  await page.keyboard.press('p');
  await page.waitForTimeout(400);
  t.ok(await page.textContent('#box-title') === 'Storage Box (5)', `the heading counts the box (${await page.textContent('#box-title')})`);
  t.ok((await cards(page)).join() === 'Zapple,Blazehound,Sproutle,Emberpup,Fluffin', `Newest first by default (${await cards(page)})`);

  await press(page, '#box-tools button[data-sort="level"]');
  t.ok((await cards(page)).join() === 'Blazehound,Emberpup,Zapple,Fluffin,Sproutle', `sort by Level (${await cards(page)})`);
  t.ok(await page.evaluate(() => localStorage.getItem('pokecraft-box-sort')) === 'level', 'the sort is remembered on this device');
  await press(page, '#box-tools button[data-sort="name"]');
  t.ok((await cards(page)).join() === 'Blazehound,Emberpup,Fluffin,Sproutle,Zapple', `sort by Name (${await cards(page)})`);
  // Owner 2026-11-08: tapping the chosen sort again turns the order round (and back).
  await press(page, '#box-tools button[data-sort="name"]');
  t.ok((await cards(page)).join() === 'Zapple,Sproutle,Fluffin,Emberpup,Blazehound', `a second tap on Name turns it round (${await cards(page)})`);
  t.ok(await page.evaluate(() => localStorage.getItem('pokecraft-box-sort')) === 'name:rev' && /▲/.test(await page.textContent('#box-tools button[data-sort="name"]')), 'the turned-round sort is remembered and shown');
  await press(page, '#box-tools button[data-sort="level"]');
  t.ok((await cards(page)).join() === 'Blazehound,Emberpup,Zapple,Fluffin,Sproutle', `another sort starts the normal way round (${await cards(page)})`);
  await press(page, '#box-tools button[data-sort="level"]');
  t.ok((await cards(page)).join() === 'Sproutle,Fluffin,Zapple,Emberpup,Blazehound', `a second tap on Level: lowest first (${await cards(page)})`);
  await press(page, '#box-tools button[data-sort="level"]');
  t.ok((await cards(page)).join() === 'Blazehound,Emberpup,Zapple,Fluffin,Sproutle', `a third tap: highest first again (${await cards(page)})`);
  await press(page, '#box-tools button[data-sort="type"]');
  t.ok((await cards(page)).join() === 'Fluffin,Blazehound,Emberpup,Sproutle,Zapple', `sort by Type (${await cards(page)})`);
  t.ok(await boxIds(page) === 'fluffin,emberpup,sproutle,blazehound,zapple', 'sorting does not change the box order (or the save)');

  t.ok(!(await page.$('#box-tools .chip[data-type]')) && await page.isVisible('#box-filter-btn') && !(await sheetOpen(page)) && (await cards(page)).length === 5,
    'no wall of type chips: one Filter button, the sheet closed, all creatures shown');
  await page.screenshot({ path: path.join(FSHOTS, 'desktop-closed.png') });
  await press(page, '#box-filter-btn');
  t.ok(await sheetOpen(page), 'Filter opens the sheet');
  const abis = await page.$$eval('#box-filter .bf-abi', bs => bs.map(b => `${b.dataset.ability}:${b.querySelector('.bf-n').textContent}:${b.classList.contains('none') ? 0 : 1}`));
  t.ok(abis.length === 18 && !abis.some(a => a.startsWith('grow:')) && abis.includes('glow:3:1') && abis.includes('burn:2:1') && abis.includes('push:1:1') && abis.includes('fly:0:0'), `the sheet shows all 18 abilities (no Grow: owner 2026-12-05) with counts, none dimmed (${abis.filter(a => !a.endsWith(':0')).join(' ')})`);
  t.ok(await page.$$eval('#box-filter .bf-abi svg', s => s.length) === 18, 'each ability is its drawn badge');
  const chips = await page.$$eval('#box-filter .bf-type', bs => bs.map(b => b.textContent));
  t.ok(chips.join() === 'normal 1,fire 2,grass 1,electric 1', `type chips show only the types in the box, with counts (${chips})`);
  await page.screenshot({ path: path.join(FSHOTS, 'desktop-open.png') });
  await page.keyboard.press('Escape');
  t.ok(!(await sheetOpen(page)) && await page.isVisible('#box-list'), 'Esc closes the sheet and keeps the team screen open');
  await press(page, '#box-filter-btn');
  await page.mouse.click(4, 4); // outside the sheet
  t.ok(!(await sheetOpen(page)) && await page.isVisible('#box-list'), 'a click outside closes the sheet');
  await press(page, '#box-filter-btn');
  await click(page, '#box-filter .bf-abi[data-ability="fly"]');
  t.ok(await sheetOpen(page) && await onChip(page) === null, 'a dimmed ability (nobody can) does nothing');
  await click(page, '#box-filter .bf-abi[data-ability="glow"]');
  t.ok(!(await sheetOpen(page)) && await onChip(page) === 'ability:glow' && (await cards(page)).join() === 'Blazehound,Emberpup,Zapple', `an ability picks, closes the sheet and filters (${await cards(page)})`);
  t.ok(/Glow/.test(await page.textContent('#box-tools .bf-on')) && await page.$('#box-tools .bf-on svg'), 'the filter shows as one chip with its badge');
  await page.screenshot({ path: path.join(FSHOTS, 'desktop-filtered.png') });
  await press(page, '#box-tools .bf-on');
  t.ok(await onChip(page) === null && (await cards(page)).length === 5, 'the chip\'s ✕ shows all again');
  // a guardian's chosen ability counts
  await addGuardian(page);
  await press(page, '#box-filter-btn');
  await click(page, '#box-filter .bf-abi[data-ability="climb"]');
  t.ok((await cards(page)).sort().join() === 'Rocky,Sproutle', `Climb: Sproutle and the guardian who chose it (${await cards(page)})`);
  // a badge on a card filters
  await press(page, '#box-list .mon:has-text("Sproutle") .abi[data-ability="heal"]');
  t.ok(await onChip(page) === 'ability:heal' && (await cards(page)).join() === 'Sproutle', `a tap on a card's badge filters by it (${await cards(page)})`);
  await page.evaluate(() => { const g = window.pokecraft; g.box.splice(g.box.findIndex(c => c.species === 'guardian'), 1); g.ui.filterBox(null); });
  await press(page, '#box-filter-btn');
  await click(page, '#box-filter .bf-type[data-type="fire"]');
  t.ok(await onChip(page) === 'type:fire' && (await cards(page)).join() === 'Blazehound,Emberpup', `the fire type shows only fire creatures (${await cards(page)})`);
  await page.screenshot({ path: path.join(SHOTS, 'box-sorted.png') });

  // "To team" on the second card of the sorted, filtered view moves Emberpup (box index 1), not box[1] of the view.
  await press(page, '#box-list .mon >> nth=1 >> button:has-text("To team")');
  t.ok(await page.evaluate(() => window.pokecraft.party.at(-1).species === 'emberpup') && await boxIds(page) === 'fluffin,sproutle,blazehound,zapple',
    `"To team" moves the right creature (${await boxIds(page)})`);
  t.ok((await cards(page)).join() === 'Blazehound', 'the fire filter now shows just Blazehound');

  // Let go: asks first; "Keep it" keeps it.
  await press(page, '#box-tools .bf-on');
  await press(page, '#box-list .mon:has-text("Sproutle") button:has-text("Let go")');
  const ask = await page.textContent('#box-confirm-text');
  t.ok(await page.isVisible('#box-confirm') && ask.includes('Say goodbye to Sproutle (Lv 3)?') && ask.includes('back to the wild'), `it asks first (${ask})`);
  await page.screenshot({ path: path.join(SHOTS, 'box-letgo.png') });
  await press(page, '#box-confirm-no');
  t.ok(!(await page.isVisible('#box-confirm')) && (await boxIds(page)).includes('sproutle'), '"Keep it" keeps it');
  await press(page, '#box-list .mon:has-text("Sproutle") button:has-text("Let go")');
  await press(page, '#box-confirm-yes');
  await page.waitForTimeout(300);
  t.ok(await boxIds(page) === 'fluffin,blazehound,zapple' && (await cards(page)).join() === 'Fluffin,Blazehound,Zapple', `"Yes, let it go" removes it (${await boxIds(page)})`);
  t.ok(await page.textContent('#box-title') === 'Storage Box (3)', 'the count goes down');
  t.ok(await page.evaluate(() => window.pokecraft.book.caught.has('sproutle')), 'the Creature Book still has it as caught');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('pokecraft-save-v2')));
  t.ok(saved.box.map(c => c.species).join() === 'fluffin,blazehound,zapple' && saved.caught.includes('sproutle'), 'the save no longer has it (and still counts it as caught)');
  t.ok(await page.evaluate(() => [...document.querySelectorAll('#party-list .mon button')].every(b => b.textContent !== 'Let go')), 'team cards have no "Let go" button');
  t.ok(!page.errors.length, `no page errors ${page.errors.join('; ')}`);
  await page.context().close();

  // iPad: the same with taps.
  const pad = await openGame(browser, base, { contextOptions: devices['iPad (gen 7) landscape'] });
  await pad.tap('text=New Game');
  await pad.tap('.starter >> nth=0');
  await pad.waitForTimeout(1500);
  await fillBox(pad);
  await pad.tap('#party-mini');
  await pad.waitForTimeout(400);
  t.ok((await cards(pad)).join() === 'Zapple,Blazehound,Sproutle,Emberpup,Fluffin', 'iPad: the box shows five cards, newest first');
  await pad.locator('#box-filter-btn').scrollIntoViewIfNeeded();
  await pad.tap('#box-filter-btn');
  const fit = await pad.evaluate(() => { const r = document.querySelector('#box-filter .bf-sheet').getBoundingClientRect(); return r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1; });
  t.ok(await sheetOpen(pad) && fit, 'iPad: the Filter sheet opens and fits the screen on its side');
  const hs = await pad.$$eval('#box-filter .bf-abi, #box-filter .bf-type, #box-filter-btn', bs => Math.min(...bs.map(b => b.getBoundingClientRect().height)));
  t.ok(hs >= 44, `iPad: its buttons are big enough for a finger (${hs}px)`);
  await pad.screenshot({ path: path.join(FSHOTS, 'ipad-open.png') });
  await pad.tap('#box-filter .bf-type[data-type="grass"]');
  t.ok((await cards(pad)).join() === 'Sproutle' && !(await sheetOpen(pad)), 'iPad: tapping a type filters and closes the sheet');
  await pad.screenshot({ path: path.join(FSHOTS, 'ipad-filtered.png') });
  await pad.tap('#box-list .mon button:has-text("Let go")');
  await pad.tap('#box-confirm-yes');
  await pad.waitForTimeout(300);
  t.ok(await boxIds(pad) === 'fluffin,emberpup,blazehound,zapple' && (await cards(pad)).length === 0 && await pad.isVisible('#box-tools .bf-on'),
    'iPad: tapping "Let go" then "Yes" lets it go; the empty grass filter still shows its ✕ chip');
  await pad.tap('#box-tools .bf-on');
  t.ok((await cards(pad)).length === 4, 'iPad: ✕ shows all four again');
  await pad.tap('#box-filter-btn');
  await pad.tap('#box-filter .bf-abi[data-ability="burn"]');
  t.ok((await cards(pad)).join() === 'Blazehound,Emberpup', `iPad: tapping an ability filters (${await cards(pad)})`);
  await pad.tap('#party-list .mon .abi[data-ability]');
  t.ok(await onChip(pad) != null, `iPad: a tap on a team card's badge filters the box (${await onChip(pad)})`);
  // upright
  await pad.setViewportSize({ width: 810, height: 1080 });
  await pad.tap('#box-filter-btn');
  const fitUp = await pad.evaluate(() => { const r = document.querySelector('#box-filter .bf-sheet').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1; });
  t.ok(fitUp, 'iPad upright: the sheet fits too');
  await pad.screenshot({ path: path.join(FSHOTS, 'ipad-upright.png') });
  await pad.tap('#box-filter .bf-close');
  await pad.screenshot({ path: path.join(SHOTS, 'box-ipad.png') });
  t.ok(!pad.errors.length, `no page errors ${pad.errors.join('; ')}`);
  await pad.context().close();
}
