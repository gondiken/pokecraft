// HUD, toasts, team screen and creature portraits.
import * as THREE from 'three';
import { BLOCKS, BUILDABLE, drawBlockIcon } from './blocks.js';
import { TRAITS } from './traits.js';
import { rideKind } from './riding.js';
import { SPECIES, MOVES, TYPE_COLORS, statsFor, nameOf, xpForLevel, buildModel, disposeModel } from './species.js';
import { hpColor, el } from './util.js';
import { cubePicture } from './cubelook.js'; // owner 2026-12-11: the cube a creature was caught in
import { GYMS } from './gyms.js';
import { STAR_WORLDS, starsWon } from './pictureworlds.js'; // T38a; wave 18: the row and the count are the worlds of the bridge (a removed world's star stays in the save, unseen)
import { typeLink } from './book.js';
import { creatureChips, abilityIcon } from './abilitychips.js'; // chapter 3 step B: ability chips on every card
import { ABILITIES, ABILITY_IDS, abilitiesOf } from './abilities.js'; // owner 2026-12-05: the box's Filter sheet
import { Glint } from './glint.js';
import { teamMax } from './teamsize.js'; // owner 2026-12-05: three in Wobbleland
import { hatchLine } from './eggs.js'; // eggs (plans/eggs.md): the card's line

const BOX_SORT_KEY = 'pokecraft-box-sort';
const BOX_SORTS = [['newest', 'Newest'], ['level', 'Level'], ['name', 'Name'], ['type', 'Type']];
const TYPE_ORDER = Object.keys(TYPE_COLORS);

let portraitRenderer = null;
const portraitCache = new Map();

// Renders a creature model to a small image (cached per species).
// look: a creature's own { tint, wear } (owner 2026-12-13, creaturelook.js); pass the creature itself
export function portrait(species, w = 140, h = 120, silhouette = false, paint = null, look = null) {
  const dress = look && (look.tint != null || look.wear) ? { tint: look.tint ?? null, wear: look.wear ?? null } : null;
  const key = `${species}:${w}x${h}${silhouette ? ':s' : ''}${paint ? `:p${Array.isArray(paint) ? paint.join('.') : JSON.stringify(paint)}` : ''}${dress ? `:t${dress.tint}:w${dress.wear}` : ''}`; // a designed guardian's paint (or part-kit design) is part of its picture
  if (portraitCache.has(key)) return portraitCache.get(key);
  if (!portraitRenderer) {
    portraitRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  }
  portraitRenderer.setSize(w, h, false);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x556655, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(2, 4, 3);
  scene.add(sun);
  const model = buildModel(species, paint || undefined, dress);
  if (silhouette) model.traverse(o => { if (o.isMesh) { o.material.dispose(); o.material = new THREE.MeshBasicMaterial({ color: 0x0d0f16 }); } });
  scene.add(model);
  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3()).length();
  const cam = new THREE.PerspectiveCamera(35, w / h, 0.1, 50);
  cam.position.set(center.x + size * 0.95, center.y + size * 0.5, center.z + size * 1.45);
  cam.lookAt(center);
  portraitRenderer.render(scene, cam);
  const url = portraitRenderer.domElement.toDataURL();
  disposeModel(model);
  portraitCache.set(key, url);
  return url;
}

export class UI {
  constructor(game, atlas) {
    this.game = game;
    this.atlas = atlas;
    this.hotbar = document.getElementById('hotbar');
    this.cubes = document.getElementById('cubes');
    this.partyMini = document.getElementById('party-mini');
    this.toastBox = document.getElementById('toast');
    this.promptEl = document.getElementById('prompt');
    this.clock = document.getElementById('clock');
    this.guide = document.getElementById('guide');
    this.keyCompass = document.getElementById('key-compass');
    this.scoreChip = document.getElementById('score-chip');
    this.badgeRow = document.getElementById('badges');
    this.starsRow = document.getElementById('stars'); // T38a
    this.badgesShown = undefined; this.starsShown = undefined; // owner 2026-11-08: '3/32', '1/13' or null (chip hidden)
    for (const [chip, tab] of [[this.badgeRow, 'badges'], [this.starsRow, 'stars']]) {
      chip.title = tab === 'badges' ? 'Your badges (in the Book)' : 'Your stars (in the Book)';
      chip.addEventListener('pointerdown', e => e.stopPropagation()); // a tap here is not a look-drag
      chip.addEventListener('click', e => { e.stopPropagation(); this.game.openBook?.(tab); });
    }
    this.partyPanel = document.getElementById('party');
    this.blocksPanel = document.getElementById('blocks');
    this.bookPanel = document.getElementById('book');
    this.homePanel = document.getElementById('home'); // T22
    this.missionsPanel = document.getElementById('missions'); // T29
    this.navPanel = document.getElementById('nav'); // T39a
    this.slots = [];
    // Storage box view: the sort is remembered on this device, the filter is not.
    // Both are only for showing: game.box keeps its order, so saves don't change.
    // Owner 2026-11-08: a second tap on the chosen sort button turns the order round (saved as e.g. 'level' or 'level:rev').
    this.boxSort = 'newest'; this.boxRev = false;
    try {
      const [v, rev] = (localStorage.getItem(BOX_SORT_KEY) || '').split(':');
      if (BOX_SORTS.some(([k]) => k === v)) { this.boxSort = v; this.boxRev = rev === 'rev'; }
    } catch { /* ignore */ }
    // Owner 2026-12-05: ONE filter at a time, a type or an ability (null = all): { type } | { ability }. Chosen in the Filter sheet,
    // by a badge on a card, or by the "Needs ..." card in chapter 3's lands (game.findInBox). Never saved.
    this.boxFilter = null;
    this.confirmBox = document.getElementById('box-confirm');
    document.getElementById('box-confirm-no').addEventListener('click', e => { e.stopPropagation(); this.closeConfirm(); });
    document.getElementById('box-confirm-yes').addEventListener('click', e => { e.stopPropagation(); this.confirmYes?.(); });
  }

  // The hotbar shows game.hotbar. Tapping the selected slot again opens the Blocks panel.
  buildHotbar() {
    const g = this.game;
    this.hotbarKey = g.hotbar.join();
    this.slots = g.hotbar.map((id, i) => el('div', {
      class: 'slot', title: BLOCKS[id].name,
      onpointerdown: e => {
        e.preventDefault();
        if (g.selected === i && g.started && !g.inBattle) g.openBlocks?.();
        else { g.selected = i; this.renderHud(); }
      },
    }, drawBlockIcon(this.atlas, id), el('span', {}, i + 1), BLOCKS[id].limited ? el('b', { class: 'count' }) : ''));
    this.hotbar.replaceChildren(...this.slots);
  }

  renderBlocks() {
    const g = this.game;
    document.getElementById('blocks-slot').textContent = g.selected + 1;
    // Limited blocks (T20 treasure) show how many you have ("Ruby ×3") and are greyed out at 0.
    document.getElementById('block-list').replaceChildren(...BUILDABLE.filter(id => !BLOCKS[id].crafted || g.craft?.lesson || g.blockCounts[id]).map(id => { // (owner 2026-12-11: Picture World blocks once the workshop is open)
      const def = BLOCKS[id], n = g.blockCounts[id] || 0;
      return el('button', {
        class: `${id === g.hotbar[g.selected] ? 'sel' : ''}${def.limited && !n ? ' empty' : ''}`, title: def.name,
        onclick: () => { g.hotbar[g.selected] = id; this.renderHud(); g.closeBlocks?.(); },
      }, drawBlockIcon(this.atlas, id), def.limited ? `${def.name} ×${n}` : def.name);
    }));
  }

  renderHud() {
    const g = this.game;
    if (this.hotbarKey !== g.hotbar.join()) this.buildHotbar();
    this.slots.forEach((s, i) => {
      s.classList.toggle('sel', i === g.selected);
      const count = s.querySelector('.count');
      if (!count) return;
      const n = g.blockCounts[g.hotbar[i]] || 0;
      count.textContent = `×${n}`;
      s.classList.toggle('empty', !n);
    });
    this.cubes.textContent = `Capture Cubes: ${g.cubes}`;
    // Owner 2026-11-08: badges and stars are two small chips (the full lists are the Book's Badges and Stars tabs; a tap opens them).
    // Each pulses when its count goes up. The badge chip goes away with every badge won (a calm HUD); the star chip shows in the
    // Swirl or once you have a star.
    const nb = GYMS.filter(gym => g.badges.includes(gym.id)).length;
    const badgesShown = nb === GYMS.length ? null : `${nb}/${GYMS.length}`;
    if (this.badgesShown !== badgesShown) {
      if (this.badgesShown !== undefined && badgesShown && nb > this.badgeCount) this.pulse(this.badgeRow);
      this.badgesShown = badgesShown; this.badgeCount = nb;
      this.badgeRow.classList.toggle('hidden', badgesShown === null);
      this.badgeRow.textContent = badgesShown === null ? '' : `🏅 ${badgesShown}`;
    }
    const won = starsWon(g.stars), starsShown = g.world?.realm?.showStars || won.length ? `${won.length}/${STAR_WORLDS.length}` : null;
    if (this.starsShown !== starsShown) {
      if (this.starsShown !== undefined && starsShown && won.length > (this.starCount ?? 0)) this.pulse(this.starsRow);
      this.starsShown = starsShown; this.starCount = won.length;
      this.starsRow.classList.toggle('hidden', starsShown === null);
      this.starsRow.textContent = starsShown === null ? '' : `⭐ ${starsShown}`;
    }
    this.partyMini.replaceChildren(...g.party.map((c, i) => {
      const st = statsFor(c);
      const frac = c.hp / st.maxHp;
      return el('div', { class: `mini${i === 0 ? ' lead' : ''}` },
        el('div', { class: 'row' }, el('span', {}, (g.being?.on && g.being.creature === c ? '🐾 ' : '') + nameOf(c)), el('span', {}, `Lv${c.level}`)), // (chapter 3: the creature you are)
        g.being?.on && g.being.creature === c && creatureChips(SPECIES[c.species], c, { icons: true, cls: 'be-abis' }), // chapter 3 step B: what the creature you are can do
        el('div', { class: 'hpbar' }, el('div', { style: `width:${frac * 100}%;background:${hpColor(frac)}` })));
    }));
  }

  setPrompt(text) {
    if (this.promptEl.textContent !== text) this.promptEl.textContent = text;
  }

  pulse(chip) {
    chip.classList.remove('pulse'); void chip.offsetWidth; chip.classList.add('pulse');
    clearTimeout(chip.pulseTimer); chip.pulseTimer = setTimeout(() => chip.classList.remove('pulse'), 2600);
  }


  // Confetti and a big message when the player becomes Champion.
  celebrate(big = 'You are the Champion!', small = 'Your team is the best in the world!', ms = 7000) { // T40: words and time as arguments (a star's note)
    document.getElementById('celebrate')?.remove();
    const colors = ['#ff5a5a', '#ffa23a', '#ffd84a', '#5ad85a', '#4aa8ff', '#a06aff'];
    const confetti = Array.from({ length: 40 }, () => el('span', {
      style: `left:${Math.random() * 100}%;animation-delay:${(Math.random() * 3).toFixed(2)}s;background:${colors[Math.floor(Math.random() * colors.length)]}`,
    }));
    const box = el('div', { id: 'celebrate' },
      el('div', { class: 'big' }, big),
      el('div', { class: 'small' }, small),
      ...confetti);
    document.body.append(box);
    setTimeout(() => box.remove(), ms);
  }

  setGuide(text) {
    this.guideText = text;
    this.renderGuide();
  }

  // T23 key compass: null hides it; otherwise { period, found } (seconds per glint, keys found so far).
  // T35: the moon of the Dream HUD. p = how far the night is (0 start, 1 end) or null = hidden. The moon moves along an arc
  // from the top left to the bottom right and sinks out of sight; the last part of the strip turns dawn pink.
  setMoon(p) {
    const m = this.moon ??= document.getElementById('moon');
    const v = p == null ? null : Math.round(Math.min(1, Math.max(0, p)) * 100) / 100;
    this.moonShown = v;
    if (!m) return;
    m.classList.toggle('hidden', v === null);
    if (v === null) return;
    const icon = m.firstElementChild;
    const x = 4 + v * 78, y = Math.sin(v * Math.PI) * -6 + v * v * 28; // up a little, then down out of sight
    icon.style.transform = `translate(${x}px, ${y}px)`;
    m.style.setProperty('--dawn', String(Math.max(0, (v - 0.85) / 0.15)));
  }

  // The stadium's score for the Captain (owner 2026-10-26): null hides it; { text, done }. The DOM is written only on change.
  setScore(state) {
    const c = this.scoreChip, tag = state ? `${state.text}/${state.done}` : null;
    if (!c || tag === this.scoreShown) return;
    this.scoreShown = tag;
    c.classList.toggle('hidden', !state);
    if (state) { c.textContent = state.text; c.classList.toggle('done', !!state.done); }
  }

  // T49: up to 3 little arrows round the crosshair that point at a danger (the Castle's pumpkins): list = [{ angle, colour, size }] or null.
  // angle = where it is relative to the view (0 = straight ahead, + = to the right), size 0..1. One element, written only on change.
  // Pointers round the crosshair (Shield Up!): list = [{ angle, colour, size, sky }] (angle 0 = straight ahead, + = to the right, PI =
  // behind you). Owner 2026-10-31 ("sometimes I confused what back meant and what front meant"): `shield` = { angle, up, cover } draws YOUR
  // shield on the same ring (a blue arc, `cover` each side), so a child only puts the blue arc on the arrows; a faint track shows the ring
  // is round you. A sky throw (`sky`) is a purple circle in the middle (over your head), and a shield held up fills the middle in blue.
  setPointers(list, shield = null) {
    const sh = list?.length && shield ? `${shield.up ? 'up' : shield.angle.toFixed(2)}/${(shield.cover ?? 0.6).toFixed(2)}` : '';
    const tag = list?.length ? list.map(p => `${p.sky ? 'sky' : p.angle.toFixed(2)}/${p.colour}/${(p.size ?? 1).toFixed(1)}`).join('|') + '#' + sh : '';
    if (tag === this.pointersShown) return;
    this.pointersShown = tag;
    let box = this.pointersBox;
    if (!box) {
      if (typeof document === 'undefined') return;
      box = this.pointersBox = document.createElement('div');
      box.id = 'pointers';
      box.style.cssText = 'position:fixed;left:50%;top:50%;width:0;height:0;pointer-events:none;z-index:6';
      document.body.appendChild(box);
    }
    const R = 74, IN = 36, NS = 'http://www.w3.org/2000/svg', kids = [];
    if (list?.length) {
      const svg = document.createElementNS(NS, 'svg'), W = 2 * R + 30;
      svg.setAttribute('width', W); svg.setAttribute('height', W); svg.setAttribute('viewBox', `${-W / 2} ${-W / 2} ${W} ${W}`);
      svg.style.cssText = `position:absolute;left:${-W / 2}px;top:${-W / 2}px;overflow:visible`;
      const el = (name, at) => { const e = document.createElementNS(NS, name); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); svg.appendChild(e); return e; };
      el('circle', { cx: 0, cy: 0, r: R - 12, fill: 'none', stroke: 'rgba(255,255,255,0.22)', 'stroke-width': 3 }); // the track round you
      for (const p of list) if (p.sky) {
        const k = Math.max(0, Math.min(1, p.size ?? 1));
        el('circle', { cx: 0, cy: 0, r: IN, fill: 'none', stroke: p.colour, 'stroke-width': 3 + 4 * k, 'stroke-dasharray': '7 5', opacity: 0.55 + 0.4 * k });
      }
      if (shield?.up) el('circle', { cx: 0, cy: 0, r: IN - 4, fill: 'rgba(90,138,255,0.35)', stroke: '#6a9aff', 'stroke-width': 6 });
      else if (shield) {
        const c = Math.min(1.4, shield.cover ?? 0.6), r = R - 12, a0 = shield.angle - c, a1 = shield.angle + c;
        const pt = a => `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`;
        el('path', { d: `M ${pt(a0)} A ${r} ${r} 0 0 1 ${pt(a1)}`, fill: 'none', stroke: '#6a9aff', 'stroke-width': 11, 'stroke-linecap': 'round', opacity: 0.9 });
        el('path', { d: `M ${pt(a0)} A ${r} ${r} 0 0 1 ${pt(a1)}`, fill: 'none', stroke: '#ffd84a', 'stroke-width': 2, 'stroke-linecap': 'round' });
      }
      kids.push(svg);
    }
    for (const p of (list || []).filter(p => !p.sky).slice(0, 3)) {
      const d = document.createElement('div'), r = R, sz = 18 + 16 * Math.max(0, Math.min(1, p.size ?? 1));
      d.className = 'pointer';
      d.textContent = '▲';
      d.style.cssText = `position:absolute;left:${Math.sin(p.angle) * r - sz / 2}px;top:${-Math.cos(p.angle) * r - sz / 2}px;width:${sz}px;height:${sz}px;font-size:${sz}px;line-height:${sz}px;text-align:center;color:${p.colour};transform:rotate(${p.angle}rad);text-shadow:0 0 3px #000,0 0 2px #000`;
      kids.push(d);
    }
    box.replaceChildren(...kids);
  }

  setKeyCompass(state) {
    const c = this.keyCompass;
    if (!c) return;
    if (!state) { if (this.keyShown !== null) { c.classList.add('hidden'); this.keyShown = null; } return; }
    const tag = `${Glint.tag(state.period)}/${state.found}`;
    if (tag === this.keyShown) return;
    this.keyShown = tag;
    c.classList.remove('hidden');
    Glint.show(c, state.period);
    c.querySelectorAll('.pip').forEach((p, i) => p.classList.toggle('got', i < state.found));
  }

  // T33: the open order's ingredients: [{ emoji, name, got, period }] or null. A missing one glows every `period` seconds
  // (faster when nearer) or stays dim when none is near. The glow goes on the guide line's own emojis; only when the guide
  // shows no order (a rematch dish while it points at another gym) do they get their own row (#food-compass, ticks on found ones).
  setFoodCompass(list) {
    this.food = list;
    this.renderGuide();
  }

  renderGuide() {
    const text = this.guideText ?? '', list = this.food;
    const missing = (list || []).filter(i => !i.got);
    const inGuide = !!list && missing.every(i => text.includes(i.emoji));
    const tag = `${text}|${(list || []).map(i => `${i.emoji}${i.got ? '+' : i.period == null ? '-' : Glint.tag(i.period)}`).join()}`;
    if (tag === this.guideTag) return;
    this.guideTag = tag;
    const chip = i => {
      const s = document.createElement('span');
      s.className = `food ${i.got ? 'got' : i.period == null ? 'far' : 'near'}`;
      s.textContent = i.emoji;
      s.title = i.got ? `You have ${i.name}` : i.period == null ? `No ${i.name} near here` : `${i.name} is near! It glows faster when you get closer.`;
      if (!i.got && i.period != null) Glint.show(s, i.period);
      return s;
    };
    if (!inGuide || !missing.length) this.guide.textContent = text;
    else { // split the text at the missing ingredients' emojis and make those glow
      const nodes = [];
      let rest = text;
      for (;;) {
        let at = -1, hit = null;
        for (const i of missing) { const k = rest.indexOf(i.emoji); if (k >= 0 && (at < 0 || k < at)) { at = k; hit = i; } }
        if (!hit) { nodes.push(rest); break; }
        nodes.push(rest.slice(0, at), chip(hit));
        rest = rest.slice(at + hit.emoji.length);
      }
      this.guide.replaceChildren(...nodes);
    }
    const row = this.foodCompass ??= document.getElementById('food-compass');
    if (!row) return;
    row.classList.toggle('hidden', !list || inGuide);
    if (list && !inGuide) row.replaceChildren(...list.map(chip));
  }

  // T30 hide and seek: the warmer / colder compass, the score line and the seeker's dark screen.
  setSeekCompass(state) {
    const c = this.seekCompass ??= document.getElementById('seek-compass');
    if (!c) return;
    if (!state) { if (this.seekShown !== null) { c.classList.add('hidden'); this.seekShown = null; } return; }
    const tag = `${Glint.tag(state.period)}/${state.word}`;
    if (tag === this.seekShown) return;
    this.seekShown = tag;
    c.classList.remove('hidden');
    c.classList.toggle('hot', !!state.hot);
    c.classList.toggle('wobble', !!state.wobble);
    Glint.show(c, state.period);
    c.querySelector('.word').textContent = state.word;
  }

  setHideSeek(hud) {
    const box = this.hsHud ??= document.getElementById('hs-hud');
    if (!hud) { if (this.hsShown !== null) { box.classList.add('hidden'); this.hsShown = null; } return; }
    const tag = `${hud.score}|${hud.phase}|${hud.hot ? 1 : 0}`;
    if (tag === this.hsShown) return;
    this.hsShown = tag;
    box.classList.remove('hidden');
    box.classList.toggle('hot', !!hud.hot); // tag: you are IT
    box.querySelector('.score').textContent = hud.score;
    box.querySelector('.phase').textContent = hud.phase;
  }

  setDark(d) {
    const box = this.hsDark ??= document.getElementById('hs-dark');
    if (!this.hsDarkWired) {
      this.hsDarkWired = true;
      document.getElementById('hs-stop').addEventListener('click', e => { e.stopPropagation(); this.game.hideSeek?.stop(); });
    }
    if (!d) { if (this.darkShown !== null) { box.classList.add('hidden'); this.darkShown = null; } return; }
    const tag = `${d.who}|${d.count}`;
    if (tag === this.darkShown) return;
    this.darkShown = tag;
    box.classList.remove('hidden');
    box.querySelector('.hs-who').textContent = d.who;
    box.querySelector('.hs-count').textContent = d.count;
  }

  setClock(text) {
    if (this.clock.textContent !== text) this.clock.textContent = text;
  }

  // Small words at the top edge instead of the middle (the Castle's Shield Stone: the pumpkins come over the middle of the screen).
  toastSmall(on) {
    if (!this.toastBox || this.toastSmallOn === !!on) return;
    this.toastSmallOn = !!on;
    this.toastBox.classList.toggle('small', !!on);
  }
  toast(msg) {
    const d = el('div', {}, msg);
    this.toastBox.append(d);
    setTimeout(() => d.remove(), 3000);
  }

  monCard(c, i, inParty) {
    const g = this.game;
    const sp = SPECIES[c.species];
    const st = statsFor(c);
    const frac = c.hp / st.maxHp;
    const xpFrac = (c.xp - xpForLevel(c.level)) / (xpForLevel(c.level + 1) - xpForLevel(c.level));
    const btns = [];
    if (this.tradeView) btns.push(...this.tradeView.buttons(c, inParty)); // wave 17: trading, the card's one button is Offer / Take back
    else if (inParty) {
      if (i > 0) btns.push(el('button', { onclick: () => { g.party.unshift(...g.party.splice(i, 1)); this.refreshPanel(); } }, 'Make lead'));
      if (rideKind(c)) btns.push(el('button', { class: 'ride', 'data-ride': c.uid, onclick: () => g.riding.toggle(c) }, g.riding?.creature === c ? 'Get off' : 'Ride'));
      if (g.party.length > 1) btns.push(el('button', { onclick: () => { g.box.push(...g.party.splice(i, 1)); this.refreshPanel(); } }, 'To box'));
    } else {
      // i is the real index in game.box (the box view may be sorted or filtered).
      if (g.party.length < teamMax(g)) btns.push(el('button', { onclick: () => { const [m] = g.box.splice(i, 1); delete m.waiting; g.party.push(m); this.refreshPanel(); } }, 'To team'));
      btns.push(sp.designed ? el('button', { class: 'letgo dim', title: 'Your guardian is one of a kind' }, 'Stays with you') // a designed guardian never goes (the Wizard's Tower)
        : el('button', { class: 'letgo', onclick: () => this.askLetGo(c) }, 'Let go'));
    }
    const match = inParty && this.boxFilter && this.boxMatch(c, sp); // a team card that fits the box's filter is ringed
    return el('div', { class: `mon${inParty && i === 0 ? ' lead' : ''}${match ? ' match' : ''}` },
      el('div', { class: 'top' },
        el('button', { class: 'wlink pic', 'data-species': c.species, title: `${sp.name} in the Creature Book`, onclick: () => this.openBook({ species: c.species }) },
          el('img', { src: portrait(c.species, 70, 60, false, c.paint, c), width: 70, height: 60, alt: sp.name })),
        el('div', { style: 'flex:1;margin-left:8px' },
          el('button', { class: 'wlink nm', 'data-species': c.species, onclick: () => this.openBook({ species: c.species }) }, nameOf(c)),
          c.cube && Object.assign(cubePicture(c.cube, 22, this.game.workshop?.guardianImg?.()), { className: 'own-cube', title: 'Caught in your own Capture Cube' }), // owner 2026-12-11
          el('div', {}, typeLink(sp.type, t => this.openBook({ type: t })), ` Lv${c.level}`),
          (c.traits || []).length > 0 && el('div', { class: 'traits' }, ...c.traits.filter(id => TRAITS[id]).map(id =>
            el('span', { class: 'trait', 'data-trait': id }, TRAITS[id].text))))),
      !inParty && c.waiting && el('div', { class: 'waiting' }, '🏠 Back in your team when you leave'), // owner 2026-12-06 (teamsize.js)
      c.hatch && el('div', { class: 'hatched' }, hatchLine(c, g.playerId)), // eggs (plans/eggs.md)
      creatureChips(sp, c, { onPick: id => this.filterBox({ ability: id }, true) }), // chapter 3 step B: what it can do, the card's full width; owner 2026-12-05: a tap on a badge filters the box by it
      el('div', {}, `HP ${c.hp}/${st.maxHp} · ATK ${st.atk} · DEF ${st.def} · SPD ${st.spd}`),
      el('div', { class: 'hpbar' }, el('div', { style: `width:${frac * 100}%;background:${hpColor(frac)}` })),
      el('div', { class: 'xpbar' }, el('div', { style: `width:${Math.max(0, Math.min(1, xpFrac)) * 100}%` })),
      el('div', { class: 'moves' }, ...c.moves.map(m => el('button', { 'data-move': m, style: `background:${TYPE_COLORS[MOVES[m].type]}`, onclick: () => this.openBook({ move: m }) }, MOVES[m].name))),
      btns.length > 0 && el('div', { class: 'btns' }, ...btns));
  }

  refreshPanel() {
    const g = this.game;
    this.partyPanel.classList.toggle('trading', !!this.tradeView); // wave 17: the trade bar on top, the title hidden
    document.getElementById('trade-bar')?.replaceChildren(...(this.tradeView ? [this.tradeView.bar()] : []));
    const title = this.partyPanel.querySelector('h2'), few = teamMax(g) < 6; // owner 2026-12-05: Wobbleland's team is three (teamsize.js)
    if (title) title.textContent = few ? `Your Team (${teamMax(g)} come along here)` : 'Your Team';
    document.getElementById('party-list').replaceChildren(...g.party.map((c, i) => this.monCard(c, i, true)));
    this.renderBox();
    this.renderHud();
  }

  // Owner 2026-12-05 ("the type wall is already a lot"): does creature c fit the box's filter?
  boxMatch(c, sp = SPECIES[c.species]) {
    const f = this.boxFilter;
    if (!f) return true;
    if (f.type) return sp.type === f.type;
    return abilitiesOf(sp, c).includes(f.ability); // the guardian's chosen ability counts
  }

  // Set the filter (null = all). scroll: bring the box into view (a badge on a team card, the "Needs ..." card).
  filterBox(f, scroll = false) {
    this.boxFilter = f && (f.type && TYPE_COLORS[f.type] ? { type: f.type } : f.ability && ABILITY_IDS.includes(f.ability) ? { ability: f.ability } : null); // (a retired ability, Grow, is never a filter)
    this.closeFilter();
    this.refreshPanel();
    if (scroll) document.getElementById('box-title')?.scrollIntoView?.({ block: 'start' });
  }

  get filterOpen() { return !!this.filterSheet && !this.filterSheet.classList.contains('hidden'); }
  closeFilter() { this.filterSheet?.classList.add('hidden'); }

  // The Filter sheet: two picture grids, what it can do (the 19 drawn badges) on top and the types below, each with how many in the box.
  // A tap picks and closes it; Esc or a tap outside closes it (main.js asks filterOpen first).
  openFilter() {
    const g = this.game;
    if (!this.filterSheet) {
      this.filterSheet = el('div', { id: 'box-filter', class: 'hidden', onclick: e => { e.stopPropagation(); if (e.target === this.filterSheet) this.closeFilter(); } });
      this.partyPanel.append(this.filterSheet);
    }
    const types = {}, abis = {};
    for (const c of g.box) {
      const sp = SPECIES[c.species];
      types[sp.type] = (types[sp.type] || 0) + 1;
      for (const id of abilitiesOf(sp, c)) abis[id] = (abis[id] || 0) + 1;
    }
    const f = this.boxFilter;
    const abiBtn = id => el('button', {
      class: `bf-abi${f?.ability === id ? ' sel' : ''}${abis[id] ? '' : ' none'}`, 'data-ability': id, title: ABILITIES[id].line,
      onclick: e => { e.stopPropagation(); if (abis[id]) this.filterBox({ ability: id }); },
    }, abilityIcon(id, 40), el('span', { class: 'bf-nm' }, ABILITIES[id].name), el('span', { class: 'bf-n' }, abis[id] || 0));
    const typeBtn = ty => el('button', {
      class: `chip bf-type${f?.type === ty ? ' sel' : ''}`, 'data-type': ty, style: `background:${TYPE_COLORS[ty]}`,
      onclick: e => { e.stopPropagation(); this.filterBox({ type: ty }); },
    }, `${ty} ${types[ty]}`);
    this.filterSheet.replaceChildren(el('div', { class: 'bf-sheet' },
      el('div', { class: 'bf-head' },
        el('button', { class: `bf-all${f ? '' : ' sel'}`, 'data-filter': 'all', onclick: e => { e.stopPropagation(); this.filterBox(null); } }, `Show all ${g.box.length}`),
        el('button', { class: 'bf-close', title: 'Close', onclick: e => { e.stopPropagation(); this.closeFilter(); } }, '✕')),
      el('h3', {}, 'What can it do?'),
      el('div', { class: 'bf-abis' }, ...ABILITY_IDS.map(abiBtn)),
      el('h3', {}, 'Type'),
      el('div', { class: 'bf-types' }, ...TYPE_ORDER.filter(ty => types[ty]).map(typeBtn))));
    this.filterSheet.classList.remove('hidden');
  }

  // The storage box: sort buttons, the Filter button (+ the chosen filter as one chip with ✕) and the cards.
  renderBox() {
    const g = this.game;
    const f = this.boxFilter;
    document.getElementById('box-title').textContent = g.box.length ? `Storage Box (${g.box.length})` : 'Storage Box';
    const tools = document.getElementById('box-tools');
    if (g.box.length > 1 || (f && g.box.length)) {
      const sortBtn = ([key, label]) => el('button', {
        class: key === this.boxSort ? 'sel' : '', 'data-sort': key, 'data-rev': key === this.boxSort && this.boxRev ? '1' : '',
        title: key === this.boxSort ? 'Tap again to turn the order round' : '',
        onclick: () => {
          this.boxRev = key === this.boxSort ? !this.boxRev : false;
          this.boxSort = key;
          try { localStorage.setItem(BOX_SORT_KEY, this.boxRev ? `${key}:rev` : key); } catch { /* ignore */ }
          this.renderBox();
        },
      }, key === this.boxSort ? `${label} ${this.boxRev ? '▲' : '▼'}` : label);
      const on = f && el('button', {
        class: `bf-on${f.type ? ' chip' : ''}`, 'data-filter': f.type ? `type:${f.type}` : `ability:${f.ability}`, title: 'Show all again',
        style: f.type ? `background:${TYPE_COLORS[f.type]}` : '', onclick: e => { e.stopPropagation(); this.filterBox(null); },
      }, f.ability && abilityIcon(f.ability, 24), f.type || ABILITIES[f.ability].name, el('b', { class: 'bf-x' }, '✕'));
      tools.replaceChildren(
        el('div', { class: 'row' }, el('span', { class: 'lbl' }, 'Sort:'), ...BOX_SORTS.map(sortBtn),
          el('button', { id: 'box-filter-btn', class: f ? 'sel' : '', onclick: e => { e.stopPropagation(); this.openFilter(); } }, 'Filter ▾'), on));
    } else tools.replaceChildren();

    let list = g.box.map((c, i) => ({ c, i, sp: SPECIES[c.species] }));
    if (f) list = list.filter(e => this.boxMatch(e.c, e.sp));
    const byName = (a, b) => a.sp.name.localeCompare(b.sp.name);
    const sorts = {
      newest: (a, b) => b.i - a.i,
      level: (a, b) => b.c.level - a.c.level || byName(a, b),
      name: (a, b) => byName(a, b) || b.c.level - a.c.level,
      type: (a, b) => TYPE_ORDER.indexOf(a.sp.type) - TYPE_ORDER.indexOf(b.sp.type) || b.c.level - a.c.level || byName(a, b),
    };
    const sort = sorts[this.boxSort] || sorts.newest;
    list.sort(this.boxRev ? (a, b) => sort(b, a) : sort);
    const none = !g.box.length ? 'Empty. Catch more than 6 creatures and the extras land here.'
      : f?.type ? `No ${f.type} creatures in your box. Tap ✕ to see all.`
        : `Nobody in your box can ${ABILITIES[f?.ability]?.name}. Tap ✕ to see all.`;
    document.getElementById('box-list').replaceChildren(...(list.length
      ? list.map(e => this.monCard(e.c, e.i, false))
      : [el('div', { class: 'empty' }, none)]));
  }

  // "Let go" on a box card: ask first, in big friendly words. The Creature Book keeps it as caught.
  askLetGo(c) {
    const name = nameOf(c);
    document.getElementById('box-confirm-text').replaceChildren(
      el('img', { src: portrait(c.species, 100, 86, false, c.paint, c), width: 100, height: 86, alt: '' }),
      `Say goodbye to ${name} (Lv ${c.level})? It goes back to the wild.`);
    this.confirmYes = () => {
      const g = this.game;
      const i = g.box.indexOf(c);
      this.closeConfirm();
      if (i < 0) return;
      g.box.splice(i, 1);
      this.toast(`Bye bye, ${name}! It went back to the wild.`);
      this.refreshPanel();
      g.save?.();
    };
    this.confirmBox.classList.remove('hidden');
  }

  closeConfirm() {
    this.confirmYes = null;
    this.confirmBox.classList.add('hidden');
  }

  // Wiki links on the team screen: jump to a Creature Book page; its Back button comes back here.
  openBook(at) {
    this.teamScroll = this.partyPanel.querySelector('.panel')?.scrollTop || 0;
    this.closeConfirm();
    this.partyPanel.classList.add('hidden');
    this.game.book.open({ ...at, from: 'team' });
  }

  backToTeam() {
    this.openPanel('team');
    const panel = this.partyPanel.querySelector('.panel');
    if (panel && this.teamScroll != null) panel.scrollTop = this.teamScroll;
    this.teamScroll = null;
  }

  // The team panel or the Blocks panel.
  get panelOpen() { return !this.partyPanel.classList.contains('hidden') || !this.blocksPanel.classList.contains('hidden') || !this.bookPanel.classList.contains('hidden') || !this.homePanel.classList.contains('hidden') || !this.missionsPanel.classList.contains('hidden') || !this.navPanel.classList.contains('hidden') || !!this.game.swapUi?.isOpen || this.boardOpen || this.photoOpen || !!this.game.workshop?.isOpen || !!this.game.eggs?.isOpen; } // T29: + missions; T39a: + nav; wave 17: + swap; wave 19: + the Wizard's drawing board
  get boardOpen() { const b = document.getElementById('drawboard'); return !!b && !b.classList.contains('hidden'); } // wave 19
  get photoOpen() { return !!this.game.photo?.isOpen; } // owner 2026-11-29: photo mode (photo.js)
  get missionsOpen() { return !this.missionsPanel.classList.contains('hidden'); } // T29
  get navOpen() { return !this.navPanel.classList.contains('hidden'); } // T39a
  get homeOpen() { return !this.homePanel.classList.contains('hidden'); }

  openPanel(which = 'team') {
    this.setPrompt(''); // the prompt line would show through the panel
    if (which === 'book') { this.game.book.open(); return; }
    if (which === 'home') { // T22: homeUi.open() fills #home-body
      this.homePanel.classList.remove('hidden');
      const view = this.game.homeUi.want ?? 'home';
      this.game.homeUi.want = null;
      this.game.homeUi.open(view);
      return;
    }
    if (which === 'missions') { // T29: missionUi.open() fills #missions-body
      this.missionsPanel.classList.remove('hidden');
      const mode = this.game.missionUi.want ?? 'view';
      this.game.missionUi.want = null;
      this.game.missionUi.open(mode);
      return;
    }
    if (which === 'nav') { // T39a: navUi.open() fills #nav-body
      this.navPanel.classList.remove('hidden');
      this.game.navUi.open();
      return;
    }
    if (which === 'drawboard') { // wave 19: the Wizard's drawing board; studio.renderBoard() fills #drawboard-body
      document.getElementById('drawboard').classList.remove('hidden');
      this.game.studio.renderBoard();
      return;
    }
    if (which === 'nest') { // eggs (plans/eggs.md): choose two creatures at your nest
      document.getElementById('nest').classList.remove('hidden');
      this.game.eggs.open();
      return;
    }
    if (which === 'photo') { // owner 2026-11-29: photo mode; photo.open() fills #photo-body
      document.getElementById('photo').classList.remove('hidden');
      this.game.photo.open();
      return;
    }
    if (which === 'workshop') { // owner 2026-12-11: the Wizard's Workshop; workshop.show() fills #workshop-body
      document.getElementById('workshop').classList.remove('hidden');
      this.game.workshop.show();
      return;
    }
    if (which === 'friend') { // wave 17: the friend menu (Battle, Trade, Hide and seek); swapUi.open() fills #friend-body
      document.getElementById('friend').classList.remove('hidden');
      this.game.swapUi.open();
      return;
    }
    if (which === 'blocks') {
      this.renderBlocks();
      this.blocksPanel.classList.remove('hidden');
    } else {
      this.refreshPanel();
      this.partyPanel.classList.remove('hidden');
    }
  }

  // T39b: a question with two buttons: ask({ text, yes, no, onYes, onNo, kind }).
  // kind 'mine' = you started it (bed, rematch, follow from a Bed): a fresh E / tap / click says yes after 350 ms.
  // kind 'incoming' = it came to you (duel, giant, hide and seek, automatic follow): E / tap / click only after 1 s.
  // Y and the Yes button work at once. Esc, N, Backspace and "Not now" say no.
  ask({ text, yes = 'Battle!', no = 'Not now', onYes, onNo, kind = 'mine' }) {
    this.askBox = this.askBox || document.getElementById('ask');
    if (!this.askWired) {
      this.askWired = true;
      document.getElementById('ask-yes').addEventListener('click', e => { e.stopPropagation(); this.askYes('button'); });
      document.getElementById('ask-no').addEventListener('click', e => { e.stopPropagation(); this.askNo(); });
    }
    this.asked = { onYes, onNo, kind, yes, no, openedAt: performance.now() };
    document.getElementById('ask-text').textContent = text;
    document.getElementById('ask-yes').textContent = yes;
    document.getElementById('ask-no').textContent = no;
    document.getElementById('ask-hint').innerHTML = `<b>E</b> = ${yes} · <b>Esc</b> = ${no}`;
    this.askBox.classList.remove('hidden');
  }

  get asking() { return !!this.asked; }

  // Is this press allowed to say yes? how: 'y' / 'button' (always), 'key' (E, Enter: not held), 'tap', 'click' (fresh and not too quick).
  canConfirm(how, e) {
    const a = this.asked;
    if (!a) return false;
    if (how === 'y' || how === 'button') return true;
    if (how === 'key' && e?.repeat) return false;
    return performance.now() - a.openedAt >= (a.kind === 'incoming' ? 1000 : 350);
  }

  // Returns true when the answer was taken.
  askYes(how = 'button', e) {
    if (!this.canConfirm(how, e)) return false;
    const a = this.asked; this.closeAsk(); a?.onYes?.();
    return true;
  }

  askNo() { const a = this.asked; this.closeAsk(); a?.onNo?.(); }

  closeAsk() {
    this.asked = null;
    (this.askBox || document.getElementById('ask'))?.classList.add('hidden');
  }

  closePanel() {
    this.closeConfirm();
    this.closeFilter(); // owner 2026-12-05: the box's Filter sheet (the filter itself stays until the page reloads, like before)
    this.teamScroll = null;
    this.partyPanel.classList.add('hidden');
    this.blocksPanel.classList.add('hidden');
    this.bookPanel.classList.add('hidden');
    this.homePanel.classList.add('hidden');
    this.game.homeUi?.close();
    this.missionsPanel.classList.add('hidden'); // T29
    this.game.missionUi?.close();
    this.navPanel.classList.add('hidden'); // T39a
    this.game.navUi?.close();
    if (this.game.swapUi?.isOpen) { document.getElementById('friend').classList.add('hidden'); this.game.swapUi.close(); } // wave 17: the friend menu
    document.getElementById('drawboard')?.classList.add('hidden'); // wave 19
    if (this.game.workshop?.isOpen) { document.getElementById('workshop').classList.add('hidden'); this.game.workshop.close(); } // the workshop
    if (this.photoOpen) { document.getElementById('photo').classList.add('hidden'); this.game.photo.close(); } // photo mode
    if (this.game.eggs?.isOpen) { document.getElementById('nest').classList.add('hidden'); this.game.eggs.close(); } // eggs
    if (this.tradeView) { this.tradeView = null; this.partyPanel.classList.remove('trading'); this.game.swapUi?.closed(); } // wave 17: closing the trade screen stops a trade not yet going
  }
}
