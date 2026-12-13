// Eggs (plans/eggs.md): the game side. createEggs(game, { save }) -> game.eggs. Rules in eggs.js, models in eggprops.js.
//   - the Wizard's nests: `gift(why)` (the end of chapter 2, a talk with him: the first nest, regions cleared, this month's),
//     `patchWon(region)` (a region's last patch: one more at once)
//   - `offer(origin, dir, hit, reach)` -> { word, prompt, kind } for the crosshair (main.js updateTarget), `use()` does it (E / tap /
//     the action button): "Put nest" on the floor in front of your cozy home's Fireplace, "Choose two" at an empty nest (the panel
//     #nest), "Hatch!" at a ready egg; a ready egg also hatches by itself when you come within EGG.hatchR
//   - `rub(kind)` (a won battle, a scribble fight, a place) and `moved(from, to)` (walking): every egg in your nests loses lines
//   - the chip #eggs-chip (🪺 nests in hand, 🥚 lines left / ✓ ready); `info()` for tests
// Nests are drawn only in your own main world (not while visiting a friend, not in a realm). Nothing is sent in play together.
import * as THREE from 'three';
import { SPECIES, MOVES, TYPE_COLORS, nameOf, buildModel, animateModel, disposeModel } from './species.js';
import { ABILITIES, abilityText } from './abilities.js';
import { abilityIcon } from './abilitychips.js';
import { EGG, RUB, makeEgg, canParent, parentAbilities, cleanPicks, linesLeft, isReady, rub, hatchInto, shellColours, nestsDue, giveNests, loadEggs, eggsToSave, emptyEggs, nestCells } from './eggs.js';
import { buildNest, buildEgg, setLines, buildShellBits, moveShellBits, disposeGroup } from './eggprops.js';
import { PATCHES, REGIONS, regionState } from './wobbleland.js';
import { teamMax } from './teamsize.js';
import { portrait } from './ui.js';
import { B } from './blocks.js';
import { el } from './util.js';
import { sound } from './sound.js';

export const WORDS = {
  first: 'The Wizard: A present from me: a nest! Put it by the fire in your cozy home. Two creatures in it, and you\'ll see...',
  month: 'The Wizard: A new month, a new nest!',
  region: name => `The Wizard: The whole of ${name} is clean! Here, another nest.`,
  regions: n => `The Wizard: And ${n === 1 ? 'one more nest' : `${n} more nests`} for the places you cleaned up!`,
  put: 'Your nest is by the fire. Look at it to choose two creatures!',
  where: 'Put your nest right in front of the fire in your cozy home!',
  notCozy: "Your home isn't cozy yet. Stand on its Doormat to see what's missing!",
  noHome: 'Put your nest by the fire in your cozy home! Build one with a Doormat first.',
  laid: 'An egg! Go on adventures and its lines will come off.',
  ready: '🥚 Your egg is ready to hatch! Go home to see it.',
  waiting: n => `🥚 ${n} ${n === 1 ? 'line' : 'lines'} left. Battles, scribble fights and walking rub them off!`,
};
const isWizardNpc = npc => !!(npc && (npc.def?.wizard || npc.def?.allyWizard || npc.name === 'The Wizard'));

export function createEggs(game, { save }) {
  let S = emptyEggs();
  const models = new Map(); // "x,y,z" -> { group, nest, egg, lines }
  let shown = null, last = null, open = false, pick = [], picks = [], anims = [];
  const toast = t => game.ui?.toast(t);
  const key = at => `${at.x},${at.y},${at.z}`;
  const here = () => !!game.world && !game.world.realm && !game.homeWorld && (game.place ?? 'main') === 'main';
  const myCozy = () => { const h = game.homes?.mine(); return h && h.is('cozy') ? h : null; };

  /* ---- models ---- */
  function clearModels() { for (const m of models.values()) disposeGroup(m.group); models.clear(); }
  function sync() {
    const world = here() ? game.world : null;
    if (shown !== world) { clearModels(); shown = world; }
    if (!world) return;
    const want = new Set(S.placed.map(key));
    for (const [k, m] of models) if (!want.has(k)) { disposeGroup(m.group); models.delete(k); }
    for (const at of S.placed) {
      const k = key(at);
      let m = models.get(k);
      if (!m) {
        const group = new THREE.Group();
        group.position.set(at.x + 0.5, at.y, at.z + 0.5);
        group.add(buildNest());
        game.scene.add(group);
        m = { group, egg: null, uid: null, lines: -1 };
        models.set(k, m);
      }
      if ((at.egg?.uid ?? null) !== m.uid) {
        if (m.egg) { disposeGroup(m.egg); m.egg = null; }
        if (at.egg) { m.egg = buildEgg(shellColours(at.egg), linesLeft(at.egg), EGG.lines); m.egg.position.y = 0.08; m.group.add(m.egg); }
        m.uid = at.egg?.uid ?? null; m.lines = at.egg ? linesLeft(at.egg) : -1;
      }
      if (at.egg && m.lines !== linesLeft(at.egg)) { m.lines = linesLeft(at.egg); setLines(m.egg, m.lines); }
    }
  }

  /* ---- the chip ---- */
  let chipEl = null, chipText = null;
  function chip() {
    chipEl ??= document.getElementById('eggs-chip');
    if (!chipEl) return;
    if (!chipEl.wired) {
      chipEl.wired = true;
      chipEl.addEventListener('pointerdown', e => e.stopPropagation());
      chipEl.addEventListener('click', e => { e.stopPropagation(); toast(tip()); });
    }
    const eggs = S.placed.filter(a => a.egg).map(a => a.egg);
    const parts = [];
    if (S.nests) parts.push(`🪺 ${S.nests}`);
    if (eggs.some(isReady)) parts.push('🥚 ✓');
    else if (eggs.length) parts.push(`🥚 ${Math.min(...eggs.map(linesLeft))}`);
    const text = game.started && !game.world?.realm?.noEggChip ? parts.join(' · ') : '';
    if (text === chipText) return;
    chipText = text;
    chipEl.textContent = text;
    chipEl.classList.toggle('hidden', !text);
  }
  function tip() {
    const eggs = S.placed.filter(a => a.egg).map(a => a.egg);
    if (eggs.some(isReady)) return WORDS.ready;
    if (eggs.length) return WORDS.waiting(Math.min(...eggs.map(linesLeft)));
    if (S.placed.length) return WORDS.put;
    return whereWhy();
  }
  function whereWhy() { const h = game.homes?.mine(); return !h ? WORDS.noHome : !h.is('cozy') ? WORDS.notCozy : WORDS.where; }

  /* ---- the crosshair ---- */
  const tmp = new THREE.Vector3();
  function nestUnder(origin, dir, reach) {
    let best = null;
    for (const at of S.placed) {
      tmp.set(at.x + 0.5, at.y + 0.25, at.z + 0.5).sub(origin);
      const t = tmp.dot(dir);
      if (t < 0 || t > reach + 1) continue;
      const d2 = tmp.lengthSq() - t * t;
      if (d2 < 0.55 * 0.55 && (!best || t < best.t)) best = { at, t };
    }
    return best;
  }
  function offer(origin, dir, hit, reach) {
    last = null;
    if (!here() || !game.started) return null;
    const n = nestUnder(origin, dir, reach);
    if (n && (!hit || n.t < hit.t + 0.6)) {
      const e = n.at.egg;
      last = !e ? { kind: 'choose', at: n.at, word: 'Choose two', prompt: 'Your nest' }
        : isReady(e) ? { kind: 'hatch', at: n.at, word: 'Hatch!', prompt: 'Your egg is ready' }
        : { kind: 'egg', at: n.at, word: 'Egg', prompt: `Your egg · ${linesLeft(e)} ${linesLeft(e) === 1 ? 'line' : 'lines'} left` };
      return last;
    }
    if (S.nests > 0 && hit && hit.t <= reach && hit.normal?.[1] === 1) {
      const cell = { x: hit.x, y: hit.y + 1, z: hit.z };
      const h = myCozy();
      if (h && !S.placed.some(a => a.x === cell.x && a.y === cell.y && a.z === cell.z) && S.placed.length < EGG.maxPlaced
        && nestCells(h, game.world, B).some(c => c.x === cell.x && c.y === cell.y && c.z === cell.z)) {
        last = { kind: 'put', cell, word: 'Put nest', prompt: 'In front of the fire' };
        return last;
      }
    }
    return null;
  }
  function use(o = last) {
    if (!o) return false;
    if (o.kind === 'put') return putNest(o.cell);
    if (o.kind === 'choose') { openPanel(o.at); return true; }
    if (o.kind === 'hatch') return hatch(o.at);
    if (o.kind === 'egg') { toast(WORDS.waiting(linesLeft(o.at.egg))); return true; }
    return false;
  }

  function putNest(cell) {
    if (S.nests <= 0) return false;
    S.nests--;
    S.placed.push({ ...cell, egg: null });
    sync(); chip();
    sound.play('place');
    toast(WORDS.put);
    save(true);
    return true;
  }

  /* ---- choosing two (the #nest panel) ---- */
  let nestAt = null;
  function openPanel(at) {
    nestAt = at; pick = []; picks = [];
    game.openNest?.();
  }
  function render() {
    const body = document.getElementById('nest-body');
    if (!body || !nestAt) return;
    const all = [...game.party.map(c => ({ c, where: 'team' })), ...game.box.map(c => ({ c, where: 'box' }))];
    const card = ({ c }) => {
      const sp = SPECIES[c.species], ok = canParent(c), on = pick.includes(c);
      return el('button', {
        class: `nest-mon${on ? ' on' : ''}${ok ? '' : ' dim'}`, 'data-uid': c.uid, type: 'button',
        title: ok ? sp.name : `${sp.name} is one of a kind`,
        onclick: () => {
          if (!ok) { toast(`${nameOf(c)} is one of a kind. Choose another!`); return; }
          pick = on ? pick.filter(x => x !== c) : [...pick.slice(-1), c];
          picks = [];
          render();
        },
      }, el('img', { src: portrait(c.species, 70, 60, false, c.paint), width: 70, height: 60, alt: sp.name }),
      el('div', { class: 'nm' }, nameOf(c)),
      el('div', { class: 'ty', style: `background:${TYPE_COLORS[sp.type]}` }, sp.type));
    };
    const two = pick.length === 2;
    if (two) picks = cleanPicks(pick[0], pick[1], picks);
    // owner 2026-12-13: the baby gets two abilities, one picked from each parent (Fly comes by itself when its kind flies)
    const side = i => {
      const c = pick[i], type = SPECIES[c.species].type, other = picks[1 - i];
      const ids = parentAbilities(c);
      return el('div', { class: 'nest-side' }, el('div', { class: 'nest-from' }, `From ${nameOf(c)}:`),
        ids.length ? el('div', { class: 'nest-abis' }, ...ids.map(id => {
          const taken = i === 1 && id === other, on = picks[i] === id, a = abilityText(id, type);
          return el('button', { class: `nest-abi${on ? ' on' : ''}${taken ? ' dim' : ''}`, 'data-side': String(i), 'data-ability': id, type: 'button', title: a.line,
            onclick: () => { if (taken) { toast(`${a.name} comes from ${nameOf(pick[0])} already. Pick another!`); return; } pickAbility(i, id); } },
          abilityIcon(id, 30), el('span', {}, a.name));
        })) : el('div', { class: 'nest-none' }, 'Nothing new to give'));
    };
    body.replaceChildren(
      el('h2', {}, '🪺 Choose two creatures'),
      el('p', { class: 'nest-line' }, two ? `${nameOf(pick[0])} and ${nameOf(pick[1])}! Pick one skill from each for their baby:`
        : 'Tap two. Their baby will be one of their kinds, with a move from the other and a skill from each!'),
      two ? el('div', { class: 'nest-picks' }, side(0), side(1)) : null,
      el('div', { class: 'nest-grid' }, ...all.map(card)),
      el('div', { class: 'nest-buttons' },
        el('button', { id: 'nest-make', class: `primary${two ? '' : ' dim'}`, type: 'button', onclick: () => make() }, 'Make an egg!'),
        el('button', { id: 'nest-pickup', type: 'button', onclick: () => pickUp() }, 'Pick up nest'),
        el('button', { id: 'nest-close', type: 'button', onclick: () => game.closeNest?.() }, 'Not now')),
    );
  }
  function pickAbility(i, id) {
    if (pick.length !== 2) return false;
    const next = [...picks]; next[i] = id;
    if (i === 0 && next[1] === id) next[1] = null; // b gives something else
    picks = cleanPicks(pick[0], pick[1], next);
    render();
    return picks[i] === id;
  }
  function make() {
    if (pick.length !== 2 || !nestAt || nestAt.egg) return false;
    const egg = makeEgg(pick[0], pick[1], undefined, picks);
    if (!egg) return false;
    nestAt.egg = egg;
    snuggle(nestAt, pick.map(c => c.species));
    pick = []; picks = [];
    game.closeNest?.();
    sync(); chip();
    sound.play('caught');
    toast(WORDS.laid);
    save(true);
    return true;
  }
  function pickUp() {
    if (!nestAt || nestAt.egg) return false;
    S.placed = S.placed.filter(a => a !== nestAt);
    S.nests++;
    nestAt = null;
    game.closeNest?.();
    sync(); chip();
    toast('You picked up your nest.');
    save(true);
    return true;
  }

  /* ---- little scenes: the parents snuggle in, the baby hops out ---- */
  function snuggle(at, species) {
    species.forEach((s, i) => {
      const m = buildModel(s); const k = 0.55 / Math.max(0.6, new THREE.Box3().setFromObject(m).getSize(tmp).y);
      m.scale.multiplyScalar(Math.min(0.6, k)); // small, so the nest and its new egg stay in view
      game.scene.add(m);
      anims.push({ m, t: 0, T: 1.8, kind: 'parent', x: at.x + 0.5 + (i ? 1.0 : -1.0), y: at.y, z: at.z + 0.5, side: i ? -1 : 1 });
    });
  }
  function hatch(at) {
    const egg = at.egg;
    if (!egg || !isReady(egg)) return false;
    const c = hatchInto(egg, game.playerId ?? '');
    if (!c) return false;
    const full = game.party.length >= teamMax(game);
    (full ? game.box : game.party).push(c);
    game.book?.markCaught(c.species);
    S.placed = S.placed.filter(a => a !== at); // one nest = one egg: the nest is used up
    if (here()) {
      const bits = buildShellBits(shellColours(egg));
      bits.position.set(at.x + 0.5, at.y, at.z + 0.5); game.scene.add(bits);
      anims.push({ m: bits, t: 0, T: 1.2, kind: 'bits' });
      const baby = buildModel(c.species); game.scene.add(baby);
      anims.push({ m: baby, t: 0, T: 2.6, kind: 'baby', x: at.x + 0.5, y: at.y, z: at.z + 0.5 });
    }
    sync(); chip();
    sound.play('evolve');
    const name = SPECIES[c.species].name;
    game.ui?.celebrate('Your egg hatched!', `It's a ${name}!`, 6000);
    const extra = [c.moves.includes(egg.move) && egg.move ? `it already knows ${MOVES[egg.move]?.name ?? egg.move}` : null,
      c.abs?.length ? `it can ${c.abs.map(id => abilityText(id, SPECIES[c.species].type).name).join(' and ')}` : null].filter(Boolean);
    if (extra.length) toast(`${name}: ${extra.join(', and ')}!`);
    if (c.traits.includes('rideable')) toast(`You can ride ${name} when it grows big!`);
    if (full) toast(`${name} is waiting in your box.`);
    game.ui?.renderHud();
    save(true);
    return true;
  }

  /* ---- rubbing lines off ---- */
  function rubBy(n) {
    const ev = rub(S.placed, n);
    if (!ev.length) return;
    if (ev.some(e => e.kind === 'ready')) { toast(WORDS.ready); sound.play('star'); }
    sync(); chip();
    save();
  }
  let walkedSince = 0;
  const api = {
    get state() { return S; },
    get isOpen() { return open; },
    load(saved) { S = loadEggs(saved); clearModels(); shown = null; chipText = null; sync(); chip(); },
    toSave() { return eggsToSave(S); },
    offer, use,
    tap(origin, dir, hit, reach) { const o = offer(origin, dir, hit, reach); return o ? use(o) : false; },
    rub(kind) { if (S.placed.some(a => a.egg && !isReady(a.egg))) rubBy(RUB[kind] | 0); },
    moved(from, to) {
      if (!S.placed.some(a => a.egg && !isReady(a.egg)) || !from || !to) return;
      const d = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
      if (!(d > 0) || d > EGG.stepMax) return;
      S.walked += d;
      if (S.walked >= EGG.walkPer) { S.walked -= EGG.walkPer; rubBy(RUB.walk); }
    },
    // the Wizard's nests: why = 'end' (chapter 2's end) or 'talk'; true when he gave any
    gift(why = 'talk') {
      const due = nestsDue(S, { ally: !!game.studio?.ally, regionsCleared: regionsCleared() });
      if (!due.n) return false;
      giveNests(S, due);
      const lines = [due.first ? WORDS.first : null, due.month ? WORDS.month : null,
        due.regions.length ? (due.first || due.month ? WORDS.regions(due.regions.length) : WORDS.region(due.regions.map(r => REGIONS[r]?.name ?? r).join(' and '))) : null].filter(Boolean);
      for (const t of lines) toast(t);
      sound.play('star');
      chip();
      save(true);
      return true;
    },
    talk(npc) { return isWizardNpc(npc) && !!game.studio?.ally && api.gift('talk'); },
    patchWon(region) { if (game.studio?.ally && S.started && regionsCleared().includes(region) && !S.regions.includes(region)) api.gift('region'); },
    open() { open = true; render(); },
    close() { open = false; nestAt = null; pick = []; picks = []; },
    // tests: pick creatures by uid and make the egg as the panel's buttons do
    choose(uids) { pick = uids.map(u => [...game.party, ...game.box].find(c => c.uid === u)).filter(Boolean); picks = []; render(); return pick.length; },
    pickAbility, picks: () => [...picks],
    make, pickUp,
    update(dt) {
      sync(); chip();
      const p = game.player?.pos, now = performance.now() / 1000;
      for (const [k, m] of models) { // a ready egg rocks
        const at = S.placed.find(a => key(a) === k);
        if (m.egg) m.egg.rotation.z = at?.egg && isReady(at.egg) ? Math.sin(now * 6) * 0.25 * (Math.sin(now * 1.3) > 0 ? 1 : 0.2) : 0;
      }
      if (p && here() && game.playing?.() && !game.ui?.asking) {
        for (const at of [...S.placed]) if (at.egg && isReady(at.egg) && Math.hypot(at.x + 0.5 - p.x, at.z + 0.5 - p.z) < EGG.hatchR && Math.abs(at.y - p.y) < 2.5) hatch(at);
      }
      for (const a of [...anims]) {
        a.t += dt;
        const k = Math.min(1, a.t / a.T);
        if (a.kind === 'bits') moveShellBits(a.m, k);
        else if (a.kind === 'baby') { a.m.position.set(a.x, a.y + Math.abs(Math.sin(a.t * 7)) * 0.5 * (1 - k), a.z); animateModel(a.m, now, false); }
        else if (a.kind === 'parent') { const s = Math.sin(k * Math.PI); a.m.position.set(a.x + a.side * 0.25 * s, a.y + Math.abs(Math.sin(a.t * 8)) * 0.25 * (1 - k), a.z); a.m.lookAt(a.x + a.side * 2, a.y, a.z); }
        if (a.t >= a.T) { if (a.kind === 'bits') disposeGroup(a.m); else { a.m.removeFromParent(); disposeModel(a.m); } anims.splice(anims.indexOf(a), 1); }
      }
    },
    info() {
      return { nests: S.nests, started: S.started, month: S.month, regions: [...S.regions], walked: S.walked, models: models.size, open,
        placed: S.placed.map(a => ({ x: a.x, y: a.y, z: a.z, egg: a.egg ? { species: a.egg.species, parents: a.egg.parents, move: a.egg.move, abs: a.egg.abs, lines: linesLeft(a.egg), ready: isReady(a.egg) } : null })),
        cells: (() => { const h = myCozy(); return h && game.world ? nestCells(h, game.world, B) : []; })(), chip: chipText, last: last?.kind ?? null };
    },
  };
  function regionsCleared() {
    const ids = [...new Set(PATCHES.map(p => p.region))];
    return ids.filter(r => { const s = regionState(game.beaten, r); return s.of > 0 && s.n === s.of; });
  }
  return api;
}
