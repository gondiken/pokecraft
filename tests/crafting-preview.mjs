// Owner 2026-12-13: photographs the Workshop's looks (crafting recipes 1, 2, 7) for a quick check: every accessory on a few creatures,
// treat colours, and the cube finishes. -> plans/crafting/preview-*.png. Run: PC_CHROMIUM=/opt/pw-browsers/chromium node crafting-preview.mjs
import path from 'node:path';
import { serve, launch, openGame, newGame, ROOT } from './helpers.mjs';
const { server, base } = await serve();
const browser = await launch();
const page = await openGame(browser, base, {});
await newGame(page, 0);
await page.evaluate(async () => {
  const { portrait } = await import('/src/ui.js'), C = await import('/src/craftcore.js'), L = await import('/src/cubelook.js');
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#2b2f45;color:#fff;font:13px sans-serif;overflow:auto;padding:8px;display:flex;flex-wrap:wrap;gap:4px;align-content:flex-start';
  const cell = (src, label) => { const d = document.createElement('div'); d.style.cssText = 'width:120px;text-align:center'; const i = new Image(); i.src = src; i.width = 120; i.height = 100; d.append(i, document.createElement('br'), label); box.append(d); };
  for (const sp of ['emberpup', 'fluffin', 'zapple', 'sproutle']) for (const a of C.ACCESSORIES) { try { cell(portrait(sp, 120, 100, false, null, { wear: a.id }), `${sp} ${a.name}`); } catch (e) { cell('', `${sp}: ${e.message}`); } }
  window.__box1 = box; document.body.append(box);
});
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(ROOT, 'plans/crafting/preview-wear.png'), fullPage: false });
await page.evaluate(async () => {
  window.__box1.replaceChildren();
  const { portrait } = await import('/src/ui.js'), C = await import('/src/craftcore.js'), L = await import('/src/cubelook.js');
  const cell = (el, label) => { const d = document.createElement('div'); d.style.cssText = 'width:120px;text-align:center'; d.append(el, document.createElement('br'), label); window.__box1.append(d); };
  for (const sp of ['emberpup', 'fluffin', 'zapple']) for (const t of [null, ...C.TINTS]) { const i = new Image(); i.src = portrait(sp, 120, 100, false, null, t == null ? null : { tint: t }); i.width = 120; i.height = 100; cell(i, `${sp} ${t == null ? 'usual' : C.CUBE_COLOURS[t].name}`); }
  for (let f = 0; f < C.FINISHES.length; f++) cell(L.cubePicture({ top: 7, bottom: 0, band: 1, pattern: 2, sticker: 1, finish: f }, 100), C.FINISHES[f].name);
});
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(ROOT, 'plans/crafting/preview-tint.png'), fullPage: false });
console.log('errors', page.errors);
await browser.close(); server.close();
