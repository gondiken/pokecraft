// Chapter 3 step B: the ONE chip style of a creature's abilities (abilities.js), used on every card: the team screen (and its trade
// mode), the Book's creature and type pages, the trade bar's cards and the creature you are (the HUD, icons only). Walking has no chip.
import { el } from './util.js';
import { abilitiesOf, abilityText } from './abilities.js';
import { abilitySvg } from './abilityicons.js'; // owner 2026-11-14: drawn badges, not emojis

// One drawn badge as an element (the chips, the drawing board).
export function abilityIcon(id, px) {
  const s = el('span', { class: 'abi-ico' });
  s.innerHTML = abilitySvg(id, px);
  return s;
}

// ids -> a row of chips (null when there are none). icons: the HUD's small row (the name stays in the chip's title). type: the creature's
// type (owner 2026-12-05: a Mind creature's Sense is its "Sixth sense", a Sound creature's its "Echo"; abilities.js abilityText)
export function abilityChips(ids, { icons = false, cls = '', type = null } = {}) {
  if (!ids?.length) return null;
  return el('div', { class: `abis${icons ? ' icons' : ''}${cls ? ' ' + cls : ''}` }, ...ids.map(id => {
    const a = abilityText(id, type);
    return el('span', { class: 'abi', 'data-ability': id, title: `${a.name}: ${a.line}` }, abilityIcon(id, icons ? 22 : 24), icons ? '' : a.name);
  }));
}
// A creature's chips: sp = its SPECIES entry, c = the creature (the guardian's come from its design).
export const creatureChips = (sp, c, opts) => abilityChips(abilitiesOf(sp, c), { type: sp?.type ?? null, ...opts });
