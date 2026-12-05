// Chapter 3 step C (plans/chapter3-abilities-build.md, ?preview only): "the world says what it needs". Pure, no game imports
// (Node bots and the game share it).
//   A PLACE is data: { id, needs: '<ability id>', box: { x0, x1, y0, y1, z0, z1 } (where trying counts and the hint shows) }. A world lists its places in `world.needPlaces` (wayland.js); nothing here knows any ability or place.
//   - it doesn't (or you are yourself, "Be me") and you tried a few times (`NeedHints`): a small card shows the ability's badge and which
//     of your first three have it; Swap goes straight to the next one that has it (one tap).
//   A new place = one data entry.
import { ABILITIES } from './abilities.js';

// the place the position is in (the first), or null. pos: { x, y, z } (world units, the feet)
export function placeAt(places, pos) {
  if (!places?.length || !pos) return null;
  for (const q of places) {
    const b = q.box;
    if (pos.x >= b.x0 && pos.x < b.x1 + 1 && pos.z >= b.z0 && pos.z < b.z1 + 1 && pos.y >= b.y0 && pos.y < b.y1 + 1) return q;
  }
  return null;
}

// What the place says to you. you = your abilities now (an array; [] when you are yourself), squad = each of your three's abilities.
// -> { place, needs, name, has, who: [squad indexes that have it] }
export function needOf(place, you, squad = []) {
  if (!place) return null;
  const id = place.needs, a = ABILITIES[id];
  const has = (you || []).includes(id), who = squad.map((ab, i) => ((ab || []).includes(id) ? i : -1)).filter(i => i >= 0);
  return { place, needs: id, name: a?.name ?? id, has, who };
}

// Swap at a place: the next squad creature after `from` (null = yourself) that has what the place needs, or null when none does
// (then Swap goes round as always).
export function swapTo(need, from, n) {
  if (!need || need.has || !need.who.length) return null;
  const start = from == null ? -1 : from;
  for (let k = 1; k <= n; k++) { const i = (start + k) % n; if (need.who.includes(i)) return i; }
  return null;
}

// The hint comes only after trying (owner 2026-11-14: "doesn't give any chance to the player to think 'oh wait I have a climber'"):
// no badge and no card at first. Owner 2026-12-05 ("too many of these warnings ... the rule for showing these should be stricter"): a try
// is now a REAL try only: walking into the place from at least `away` blocks outside it (hovering at its edge counts once), or pressing
// the big button / tapping there (at most one a `gap` s: mashing is one try). Time spent in it no longer counts. After `tries` tries its
// card shows (small; it folds to the badge after `fold` s) and Swap goes straight to one that can. Abilities need no button: you fly with
// Jump (like riding), climb by walking into a wall, dive by looking down.
export const HINT = { tries: 3, away: 4, gap: 2, fold: 6 };
// how far pos is outside a place's box (0 inside)
export function boxDist(b, pos) {
  const d = (v, a, z) => (v < a ? a - v : v > z + 1 ? v - z - 1 : 0);
  return Math.hypot(d(pos.x, b.x0, b.x1), d(pos.y, b.y0, b.y1), d(pos.z, b.z0, b.z1));
}
export class NeedHints {
  constructor() { this.n = new Map(); this.in = null; this.armed = new Set(); this.pressAt = new Map(); this.t = 0; this.since = 0; }
  add(id) { this.n.set(id, (this.n.get(id) ?? 0) + 1); }
  // place = where you are now (or null), has = you can do what it needs, pos + places = where you are (arms the places you are well away
  // from; no pos = every place but this one is armed, the old callers). -> how many tries at it so far
  step(place, has, dt, pos = null, places = null) {
    this.t += dt;
    if (pos && places) { for (const q of places) if (q !== place && boxDist(q.box, pos) >= HINT.away) this.armed.add(q.id); }
    if (!place) { this.in = null; return 0; }
    if (this.in !== place.id) {
      this.in = place.id; this.since = 0;
      const first = !this.n.has(place.id) && !this.seen?.has(place.id);
      if (!has && (first || this.armed.has(place.id) || !pos)) this.add(place.id);
      (this.seen ??= new Set()).add(place.id);
      this.armed.delete(place.id);
    } else this.since += dt;
    return this.n.get(place.id) ?? 0;
  }
  // a press of the big button / a tap in the place without what it needs
  press(place, has) {
    if (!place || has) return false;
    const last = this.pressAt.get(place.id) ?? -99;
    if (this.t - last < HINT.gap) return false;
    this.pressAt.set(place.id, this.t); this.add(place.id);
    return true;
  }
  tries(id) { return this.n.get(id) ?? 0; }
  shown(id) { return this.tries(id) >= HINT.tries; }
  folded() { return this.since >= HINT.fold; } // (the card folds to its badge after a while in the place)
}
