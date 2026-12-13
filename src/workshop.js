// The Wizard's Workshop (owner 2026-12-11, plans/crafting.md v2): `createWorkshop(game, { save, atlas })` -> game.workshop.
// What you collect (the pouch), the Wizard's lesson at Inkpot Camp, and the `#workshop` panel: design your own Capture Cube (colours,
// pattern, sticker; a look only, the catch chance stays the usual one) and make Picture World blocks to build with in the main world.
// The one rule (plans/crafting.md section 1): nothing made here helps you past a challenge.
import {
  THINGS, PAINT_IDS, SOUVENIR, svId, pouchAdd, pouchHas, pouchTake, paintsOfHex, PAINT_GAIN, CUBE_COLOURS, PATTERNS, STICKERS,
  GUARDIAN_STICKER, PLAIN, CUBE_MAKE, cleanLook, designCost, makeCubes, BLOCK_RECIPES, recipeNeed, loadCraft,
  FINISHES, ACCESSORIES, accessoryNeed, makeAccessory, cleanWear, BACKDROP_RECIPES, backdropNeed, makeBackdrop,
  TINTS, treatId, treatNeed, makeTreat, STATUE,
} from './craftcore.js';
import { BACKDROPS } from './photoshots.js';
import { nameOf } from './species.js';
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
  let isOpen = false, tab = 'cubes', lessonMode = false, dressPick = 0, statuePick = 0;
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
    // ---- owner 2026-12-13: accessories, photo places, treats, statues
    makeAccessory(id) {
      const a = ACCESSORIES.find(q => q.id === id);
      if (!a) return false;
      if (!makeAccessory(craft(), id)) { if (!craft().wardrobe.includes(id)) toast(`You need ${needText(accessoryNeed(a))}.`); return false; }
      sound.play('cube'); toast(`${a.icon} You made a ${a.name}! Pick a creature to wear it.`);
      save(); render();
      return true;
    },
    pickDress(i) { dressPick = i; render(); },
    // put accessory `id` (or null = take it off) on team creature i
    wear(i, id) {
      const c = game.party?.[i];
      if (!c || (id && !craft().wardrobe.includes(id))) return false;
      if (id) c.wear = cleanWear(id); else delete c.wear;
      sound.play('place'); save(); render(); game.ui?.renderHud?.();
      return true;
    },
    makeBackdrop(id) {
      const r = BACKDROP_RECIPES.find(q => q.id === id), b = BACKDROPS.find(q => q.id === id);
      if (!r) return false;
      if (!makeBackdrop(craft(), id)) { if (!craft().backdrops.includes(id)) toast(`You need ${needText(backdropNeed(r))}.`); return false; }
      sound.play('cube'); toast(`🖼️ ${b?.name ?? 'A new place'} for your photos! Pause, ⚙️ More, 📷 Photo.`);
      save(); render();
      return true;
    },
    makeTreat(t) {
      if (!makeTreat(craft(), t)) { toast(`You need ${needText(treatNeed(t))}.`); return false; }
      sound.play('cube'); toast(`+1 ${THINGS[treatId(t)].name}!`);
      save(); render();
      return true;
    },
    putTreat(t) { if (!game.treats?.put(t)) { render(); return false; } game.closeWorkshop?.(); return true; },
    pickStatue(i) { statuePick = i; render(); },
    makeStatue(kind) {
      const c = game.party?.[statuePick];
      if (!game.statues?.make(c, kind)) { render(); return false; }
      game.closeWorkshop?.();
      return true;
    },
    removeStatue(i) { const ok = game.statues?.remove(i); render(); return !!ok; },
    info() { const c = craft(); return { open: isOpen, tab, lesson: c.lesson, seen: c.seen, pouch: { ...c.pouch }, designs: c.designs.map(d => ({ ...d })), use: c.use, draft: { ...draft }, wardrobe: [...c.wardrobe], backdrops: [...c.backdrops], statues: c.statues.length, dressPick, statuePick }; },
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
        })),
        el('div', { class: 'ws-row' }, el('b', {}, 'Finish'), ...FINISHES.map((f, i) => el('button', { // owner 2026-12-13: recipe 1
          class: `ws-tag${(draft.finish || 0) === i ? ' sel' : ''}`, 'data-finish': i, title: i ? `${f.name} (${needText(f.cost)})` : 'None', onclick: () => api.set('finish', i),
        }, i ? `${['', '✨', '💡', '🥇', '🌈'][i]} ${f.name}` : 'None'))))),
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
    const order = PICTURE_WORLDS.map(w => w.id); // owner 2026-12-13: grouped by world (more home blocks)
    const sorted = [...BLOCK_RECIPES].sort((a, b) => order.indexOf(a.world) - order.indexOf(b.world));
    let last = null;
    const rows = sorted.flatMap(r => {
      const b = blockOf(r), need = recipeNeed(r), can = pouchHas(c, need), pw = PICTURE_WORLDS.find(w => w.id === r.world);
      if (b == null) return [];
      const head = r.world !== last ? el('h4', { class: 'ws-world' }, `${pw?.emoji ?? ''} ${pw?.name ?? r.world}`, el('small', {}, ` · ${THINGS[`sv_${r.world}`]?.icon ?? ''} ×${c.pouch[`sv_${r.world}`] || 0}`)) : null;
      last = r.world;
      const icon = atlas ? drawBlockIcon(atlas, b, 40) : el('span', {}, '■');
      return [head, el('div', { class: `ws-block${can ? '' : ' cant'}` }, icon,
        el('span', { class: 'ws-bname' }, BLOCKS[b].name),
        el('span', { class: 'ws-need' }, needText(need)),
        el('span', { class: 'ws-have' }, `have ×${game.blockCounts?.[b] || 0}`),
        el('button', { class: 'primary', 'data-recipe': r.id, disabled: !can, onclick: () => api.makeBlock(r.id) }, `Make ${r.n}`))];
    });
    return [
      el('p', { class: 'ws-note' }, 'Blocks from the Picture Worlds, made from their souvenirs. Build with them in your own world.'),
      el('div', { class: 'ws-blocks' }, ...rows),
    ];
  }

  // ---- owner 2026-12-13: the new recipes' tabs
  const card = (c, i, sel, on) => el('button', { class: `ws-crit${sel ? ' sel' : ''}`, 'data-crit': i, onclick: on },
    el('img', { src: portrait(c.species, 70, 60, false, c.paint, c), width: 56, height: 48, alt: '' }), el('span', {}, nameOf(c)));
  function dressTab() {
    const c = craft(), team = game.party || [];
    if (dressPick >= team.length) dressPick = 0;
    const who = team[dressPick];
    return [
      el('p', { class: 'ws-note' }, 'Hats and things for your creatures, made from Picture World souvenirs. Just for looks!'),
      el('div', { class: 'ws-grid' }, ...ACCESSORIES.map(a => {
        const mine = c.wardrobe.includes(a.id), need = accessoryNeed(a), can = pouchHas(c, need);
        return el('div', { class: `ws-item${mine || can ? '' : ' cant'}` }, el('span', { class: 'ws-ico' }, a.icon), el('span', { class: 'ws-bname' }, a.name),
          mine ? el('span', { class: 'ws-have' }, '✓ yours') : el('button', { class: 'primary', 'data-acc': a.id, disabled: !can, onclick: () => api.makeAccessory(a.id) }, `Make ${needText(need)}`));
      })),
      el('h3', {}, 'Dress up'),
      el('div', { class: 'ws-crits' }, ...team.map((cr, i) => card(cr, i, i === dressPick, () => api.pickDress(i)))),
      who ? el('div', { class: 'ws-row' }, el('b', {}, 'Wears'),
        el('button', { class: `ws-tag${who.wear ? '' : ' sel'}`, 'data-wear': '', onclick: () => api.wear(dressPick, null) }, 'Nothing'),
        ...ACCESSORIES.filter(a => c.wardrobe.includes(a.id)).map(a => el('button', { class: `ws-tag${who.wear === a.id ? ' sel' : ''}`, 'data-wear': a.id, onclick: () => api.wear(dressPick, a.id) }, `${a.icon} ${a.name}`))) : null,
    ];
  }
  function statuesTab() {
    const c = craft(), team = game.party || [];
    if (statuePick >= team.length) statuePick = 0;
    const gold = c.pouch.gold || 0;
    return [
      el('p', { class: 'ws-note' }, 'A statue of one of your creatures. It stands in front of you, out in your own world.'),
      el('div', { class: 'ws-crits' }, ...team.map((cr, i) => card(cr, i, i === statuePick, () => api.pickStatue(i)))),
      el('p', { class: 'ws-make' },
        el('button', { class: 'primary', id: 'ws-statue-stone', disabled: gold < STATUE.stone.gold, onclick: () => api.makeStatue('stone') }, `🗿 Stone ${needText(STATUE.stone)}`),
        el('button', { class: 'primary', id: 'ws-statue-gold', disabled: gold < STATUE.gold.gold, onclick: () => api.makeStatue('gold') }, `🏆 Gold ${needText(STATUE.gold)}`)),
      c.statues.length ? el('h3', {}, `Your statues (${c.statues.length} / ${STATUE.max})`) : null,
      el('div', { class: 'ws-grid' }, ...c.statues.map((st, i) => el('div', { class: 'ws-item' }, el('span', { class: 'ws-ico' }, st.kind === 'gold' ? '🏆' : '🗿'), el('span', { class: 'ws-bname' }, st.name),
        el('button', { 'data-unstatue': i, onclick: () => api.removeStatue(i) }, '✕ Take down')))),
    ];
  }
  function photoTab() {
    const c = craft();
    return [
      el('p', { class: 'ws-note' }, 'New places for photo mode, from the Picture Worlds you won.'),
      el('div', { class: 'ws-grid' }, ...BACKDROP_RECIPES.map(r => {
        const b = BACKDROPS.find(q => q.id === r.id), mine = c.backdrops.includes(r.id), need = backdropNeed(r), can = pouchHas(c, need);
        if (!b) return null;
        return el('div', { class: `ws-item${mine || can ? '' : ' cant'}` }, el('span', { class: 'ws-ico' }, b.icon), el('span', { class: 'ws-bname' }, b.name),
          mine ? el('span', { class: 'ws-have' }, '✓ yours') : el('button', { class: 'primary', 'data-backdrop': r.id, disabled: !can, onclick: () => api.makeBackdrop(r.id) }, `Make ${needText(need)}`));
      })),
    ];
  }
  function treatsTab() {
    const c = craft();
    return [
      el('p', { class: 'ws-note' }, 'Put a treat down outside in your world and wait close by. A creature that lives there may come for it, in the treat\'s colour!'),
      el('div', { class: 'ws-grid' }, ...TINTS.map(t => {
        const need = treatNeed(t), have = c.pouch[treatId(t)] || 0, can = pouchHas(c, need);
        return el('div', { class: 'ws-item' }, el('span', { class: 'ws-sw sel', style: `background:${css(CUBE_COLOURS[t].hex)}` }), el('span', { class: 'ws-bname' }, CUBE_COLOURS[t].name, el('small', {}, ` ×${have}`)),
          el('button', { class: 'primary', 'data-treat': t, disabled: !can, onclick: () => api.makeTreat(t) }, `Make ${needText(need)}`),
          el('button', { 'data-put': t, disabled: !have || game.treats?.active, onclick: () => api.putTreat(t) }, 'Put down'));
      })),
    ];
  }
  const TABS = [['cubes', '🧊 Cubes'], ['blocks', '🧱 Blocks'], ['dress', '🎀 Dress up'], ['statues', '🗿 Statues'], ['photo', '🖼️ Photo places'], ['treats', '🍬 Treats']];
  const TAB_BODY = { cubes: () => cubesTab(), blocks: () => blocksTab(), dress: dressTab, statues: statuesTab, photo: photoTab, treats: treatsTab };

  function render() {
    if (typeof document === 'undefined') return;
    const body = document.getElementById('workshop-body');
    if (!body || !isOpen) return;
    const c = craft();
    const tabs = el('div', { class: 'ws-tabs' }, ...(c.lesson ? TABS : TABS.slice(0, 1)).map(([id, label]) =>
      el('button', { class: tab === id ? 'sel' : '', 'data-tab': id, onclick: () => api.setTab(id) }, label)));
    body.replaceChildren(el('h2', {}, '🧪 The Wizard\'s Workshop'), pouchRow(), tabs, ...(c.lesson && TAB_BODY[tab] ? TAB_BODY[tab]() : cubesTab()));
  }

  addPauseButton();
  return api;
}
