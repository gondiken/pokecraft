// The Wizard's Workshop (owner 2026-12-11, plans/crafting.md v2): `createWorkshop(game, { save, atlas })` -> game.workshop.
// What you collect (the pouch), the Wizard's lesson at Inkpot Camp, and the `#workshop` panel: design your own Capture Cube (colours,
// pattern, sticker; a look only, the catch chance stays the usual one) and make Picture World blocks to build with in the main world.
// The one rule (plans/crafting.md section 1): nothing made here helps you past a challenge.
import {
  THINGS, PAINT_IDS, SOUVENIR, svId, pouchAdd, pouchHas, pouchTake, paintsOfHex, PAINT_GAIN, CUBE_COLOURS, PATTERNS, STICKERS,
  GUARDIAN_STICKER, PLAIN, CUBE_MAKE, cleanLook, designCost, makeCubes, BLOCK_RECIPES, recipeNeed, loadCraft,
} from './craftcore.js';
import { cubePicture, drawSticker } from './cubelook.js';
import { sound } from './sound.js';
import { B, BLOCKS, WOOL, drawBlockIcon } from './blocks.js';
import { PICTURE_WORLDS } from './pictureworlds.js';
import { portrait } from './ui.js';

export const WORKSHOP = {
  words: {
    mess: "The Wizard: My workshop! It's such a mess. Bring me some colour from the scribbles and I'll show you something.",
    lesson: 'The Wizard: Paint drops! Watch: gold for the shell, paint for the magic. That is how I made the very first Capture Cube.',
    gift: 'The Wizard: Here, have a gold nugget. You find more in gold ore.',
    done: 'You made your own Capture Cubes! Open the Workshop any time: pause, ⚙️ More, 🧪 Workshop.',
    souvenirs: n => `🎁 ${n} souvenirs from the Picture Worlds you won! Make their blocks in the Workshop.`,
  },
};

const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else if (v != null && v !== false) e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k);
  return e;
};
const css = hex => `#${hex.toString(16).padStart(6, '0')}`;
const needText = need => Object.entries(need).map(([id, n]) => `${THINGS[id]?.icon ?? '?'}${n > 1 ? `×${n}` : ''}`).join(' ');

export const blockOf = r => (r.wool ? WOOL[r.wool] : B[r.block]);
// Picture World blocks are limited blocks you build with in the main world only (crafting never helps past a challenge)
export const CRAFT_BLOCKS = new Set(BLOCK_RECIPES.map(blockOf).filter(id => id != null));

export function createWorkshop(game, { save = () => {}, atlas = null } = {}) {
  let isOpen = false, tab = 'cubes', lessonMode = false;
  let draft = { ...PLAIN };
  const craft = () => (game.craft ??= loadCraft(null));
  const toast = t => game.ui?.toast?.(t);

  // the guardian's face, for its sticker (a portrait picture, made once per design)
  let gImg = null, gKey = '';
  const guardianImg = () => {
    const g = [...(game.party || []), ...(game.box || [])].find(c => c?.species === 'guardian');
    if (!g || typeof Image === 'undefined') return null;
    const key = JSON.stringify(g.paint ?? null);
    if (key !== gKey) { gKey = key; gImg = new Image(); gImg.onload = () => { if (isOpen) render(); }; try { gImg.src = portrait('guardian', 96, 84, false, g.paint); } catch { gImg = null; } }
    return gImg;
  };

  const api = {
    get isOpen() { return isOpen; },
    get open() { return craft().lesson; },
    guardianImg,
    // ---- what you collect
    gain(id, n = 1, why = '') {
      const got = pouchAdd(craft(), id, n);
      if (got > 0) { chip(id, got); if (why) toast(why); }
      return got;
    },
    // a colour (a cleared patch, a popped bug) -> paint drops of its nearest primaries
    paint(hex, n) {
      const ps = paintsOfHex(hex);
      ps.forEach((id, i) => api.gain(id, Math.max(1, Math.floor(n / ps.length) + (i < n % ps.length ? 1 : 0))));
      if (!craft().seen && !craft().lesson && game.place === 'wobble') toast('🎨 Paint drops! The Wizard by his workshop at the Camp wants to see them.');
    },
    patchCleared(patch) { api.paint(patch.pot ?? 0x888888, PAINT_GAIN.patch); save(); },
    bugPopped(hex) { api.paint(hex, PAINT_GAIN.bug); },
    goldOre() { if (craft().lesson) api.gain('gold', 1, '🪙 A gold nugget!'); },
    bossWon(world) { if (craft().lesson && THINGS[svId(world)]) { api.gain(svId(world), SOUVENIR.boss, `🎁 +${SOUVENIR.boss} ${THINGS[svId(world)].name}`); save(); } },
    funWon(world) { if (craft().lesson && THINGS[svId(world)]) { api.gain(svId(world), SOUVENIR.fun, `🎁 +1 ${THINGS[svId(world)].name}`); save(); } },
    hasPaint: () => PAINT_IDS.some(id => (craft().pouch[id] || 0) > 0),
    // ---- the bench at the Camp (workshoplive.js): before the lesson the Wizard asks for colour; with paint, the lesson
    bench() {
      const c = craft();
      if (c.lesson) { game.openWorkshop?.(); return true; }
      if (!api.hasPaint()) { c.seen = true; toast(WORKSHOP.words.mess); return true; }
      c.seen = true;
      if (!pouchHas(c, { gold: 1 })) { pouchAdd(c, 'gold', 1); toast(WORKSHOP.words.gift); }
      toast(WORKSHOP.words.lesson);
      const top = { paint_r: 3, paint_y: 5, paint_b: 7 }[PAINT_IDS.find(id => (c.pouch[id] || 0) > 0)] ?? PLAIN.top; // (the lesson's cube is in a colour you have)
      lessonMode = true; draft = { ...PLAIN, top }; tab = 'cubes';
      game.openWorkshop?.();
      return true;
    },
    // ---- the panel
    show(which) { isOpen = true; if (which) tab = which; render(); },
    close() { isOpen = false; lessonMode = false; },
    setTab(t) { tab = t; render(); },
    set(part, v) { draft = cleanLook({ ...draft, [part]: v }); render(); },
    get draft() { return { ...draft }; },
    makeCubes() {
      const c = craft();
      const i = makeCubes(c, draft);
      if (i < 0) { toast(`You need ${needText(designCost(draft))} to make these.`); return false; }
      sound.play('cube');
      toast(`+${CUBE_MAKE.makes} of your own Capture Cubes!`);
      if (!c.lesson) finishLesson();
      save(); render(); game.ui?.renderHud?.();
      return true;
    },
    use(i) { const c = craft(); c.use = i >= 0 && i < c.designs.length ? i : -1; save(); render(); game.ui?.renderHud?.(); },
    makeBlock(id) {
      const r = BLOCK_RECIPES.find(q => q.id === id), b = r && blockOf(r);
      if (!r || b == null) return false;
      if (!pouchTake(craft(), recipeNeed(r))) { toast(`You need ${needText(recipeNeed(r))}.`); return false; }
      game.blockCounts[b] = (game.blockCounts[b] || 0) + r.n;
      sound.play('place');
      toast(`+${r.n} ${BLOCKS[b].name}! Build with them in your own world.`);
      save(); render(); game.ui?.renderHud?.();
      return true;
    },
    info() { const c = craft(); return { open: isOpen, tab, lesson: c.lesson, seen: c.seen, pouch: { ...c.pouch }, designs: c.designs.map(d => ({ ...d })), use: c.use, draft: { ...draft } }; },
  };

  function finishLesson() {
    const c = craft();
    c.lesson = true; lessonMode = false;
    toast(WORKSHOP.words.done);
    if (!c.souvenirsGiven) { // once: a souvenir pile for every star you already hold (you won those worlds before the workshop opened)
      c.souvenirsGiven = true;
      let n = 0;
      for (const w of game.stars || []) if (THINGS[svId(w)]) n += pouchAdd(c, svId(w), SOUVENIR.starred);
      if (n) toast(WORKSHOP.words.souvenirs(n));
    }
    addPauseButton();
  }

  // a little "+n 🔴" chip that floats up (the score chip is busy in games, so a toast-free sign)
  function chip(id, n) {
    if (typeof document === 'undefined') return;
    const c = el('div', { class: 'ws-chip' }, `+${n} ${THINGS[id].icon}`);
    document.body.append(c);
    setTimeout(() => c.remove(), 1400);
  }

  // the pause screen's button (under ⚙️ More), once the workshop is open
  function addPauseButton() {
    if (typeof document === 'undefined' || document.getElementById('workshop-btn') || !craft().lesson) return;
    const after = document.getElementById('photo-btn');
    if (!after) return;
    const b = el('button', { id: 'workshop-btn', onclick: e => { e.stopPropagation(); document.getElementById('pause')?.classList.add('hidden'); game.openWorkshop?.(); } }, '🧪 Workshop');
    after.after(b); after.after(document.createTextNode(' '));
  }
  api.refreshButton = addPauseButton;

  function pouchRow() {
    const c = craft();
    const ids = Object.keys(THINGS).filter(id => (c.pouch[id] || 0) > 0 || PAINT_IDS.includes(id) || id === 'gold');
    return el('div', { class: 'ws-pouch' }, ...ids.map(id => el('span', { class: `ws-thing${(c.pouch[id] || 0) ? '' : ' none'}`, title: `${THINGS[id].name}: ${THINGS[id].where}` }, `${THINGS[id].icon} ${c.pouch[id] || 0}`)));
  }

  function swatches(part) {
    return el('div', { class: 'ws-row' }, el('b', {}, { top: 'Top', bottom: 'Bottom', band: 'Band' }[part]),
      ...CUBE_COLOURS.map((col, i) => el('button', {
        class: `ws-sw${draft[part] === i ? ' sel' : ''}`, title: `${col.name}${col.cost.length ? ` (${col.cost.map(p => THINGS[p].icon).join('')})` : ' (free)'}`,
        style: `background:${css(col.hex)}`, 'data-part': part, 'data-i': i, onclick: () => api.set(part, i),
      })));
  }

  function cubesTab() {
    const c = craft(), cost = designCost(draft), can = pouchHas(c, cost), gi = guardianImg();
    const big = cubePicture(draft, 120, gi); big.className = 'ws-big';
    const designs = c.designs.map((d, i) => {
      const pic = cubePicture(d, 44, gi);
      return el('button', { class: `ws-design${c.use === i ? ' sel' : ''}`, 'data-design': i, onclick: () => api.use(i), title: 'Throw these in battles' }, pic, el('span', {}, `×${d.n}`));
    });
    const plainPic = cubePicture(null, 44);
    return [
      el('div', { class: 'ws-cube' }, big, el('div', { class: 'ws-pick' },
        swatches('top'), swatches('bottom'), swatches('band'),
        el('div', { class: 'ws-row' }, el('b', {}, 'Pattern'), ...PATTERNS.map((p, i) => el('button', { class: `ws-tag${draft.pattern === i ? ' sel' : ''}`, 'data-pattern': i, onclick: () => api.set('pattern', i) }, p))),
        el('div', { class: 'ws-row' }, el('b', {}, 'Sticker'), ...STICKERS.map((s, i) => {
          if (i === GUARDIAN_STICKER && !gi) return null;
          const pic = document.createElement('canvas'); pic.width = pic.height = 30;
          if (i) drawSticker(pic.getContext('2d'), i, 15, 15, 13, gi);
          return el('button', { class: `ws-tag ws-st${draft.sticker === i ? ' sel' : ''}`, 'data-sticker': i, title: s, onclick: () => api.set('sticker', i) }, i ? pic : 'None');
        })))),
      el('p', { class: 'ws-make' },
        el('span', {}, `Costs ${needText(cost)} · makes ${CUBE_MAKE.makes}`),
        el('button', { id: 'ws-make', class: `primary${lessonMode ? ' pulse' : ''}`, disabled: !can, onclick: () => api.makeCubes() }, `Make ${CUBE_MAKE.makes}!`)),
      el('p', { class: 'ws-note' }, can ? 'It is just a look: it catches like any Capture Cube.' : 'Not enough. Pop scribble bugs for paint, break gold ore for gold.'),
      el('h3', {}, 'Throw in battles'),
      el('div', { class: 'ws-designs' },
        el('button', { class: `ws-design${c.use < 0 ? ' sel' : ''}`, 'data-design': -1, onclick: () => api.use(-1) }, plainPic, el('span', {}, `×${game.cubes ?? 0}`)),
        ...designs),
    ];
  }

  function blocksTab() {
    const c = craft();
    const rows = BLOCK_RECIPES.map(r => {
      const b = blockOf(r), need = recipeNeed(r), can = pouchHas(c, need), pw = PICTURE_WORLDS.find(w => w.id === r.world);
      if (b == null) return null;
      const icon = atlas ? drawBlockIcon(atlas, b, 40) : el('span', {}, '■');
      return el('div', { class: `ws-block${can ? '' : ' cant'}` }, icon,
        el('span', { class: 'ws-bname' }, BLOCKS[b].name, el('small', {}, ` ${pw?.emoji ?? ''} ${pw?.name ?? ''}`)),
        el('span', { class: 'ws-need' }, needText(need)),
        el('span', { class: 'ws-have' }, `have ×${game.blockCounts?.[b] || 0}`),
        el('button', { class: 'primary', 'data-recipe': r.id, disabled: !can, onclick: () => api.makeBlock(r.id) }, `Make ${r.n}`));
    });
    return [
      el('p', { class: 'ws-note' }, 'Blocks from the Picture Worlds, made from their souvenirs. Build with them in your own world.'),
      el('div', { class: 'ws-blocks' }, ...rows),
    ];
  }

  function render() {
    if (typeof document === 'undefined') return;
    const body = document.getElementById('workshop-body');
    if (!body || !isOpen) return;
    const c = craft();
    const tabs = el('div', { class: 'ws-tabs' },
      el('button', { class: tab === 'cubes' ? 'sel' : '', 'data-tab': 'cubes', onclick: () => api.setTab('cubes') }, '🧊 My Capture Cubes'),
      c.lesson ? el('button', { class: tab === 'blocks' ? 'sel' : '', 'data-tab': 'blocks', onclick: () => api.setTab('blocks') }, '🧱 Picture World blocks') : null);
    body.replaceChildren(el('h2', {}, '🧪 The Wizard\'s Workshop'), pouchRow(), tabs, ...(tab === 'blocks' && c.lesson ? blocksTab() : cubesTab()));
  }

  addPauseButton();
  return api;
}
