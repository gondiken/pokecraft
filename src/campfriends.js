// Overnight 2026-12-05/06 (plans/chapter3-main.md section 6, "Ends with a meaning"; the owner: "after passing that ink marsh is again just
// a treasure chest? what's the point?"): pure, no imports. THE CAMP FILLS UP: a creature you rescue at the end of a place (the Glass Maze,
// the Clock Bridge, the Goat Lane...) comes to Inkpot Camp and waits there by the Wizard (STORY.md chapter 3: the Wizard is weak and needs
// helpers). One registry, one save rule, one drawing (campfriendslive.js); a place only calls `rescue(game, id)` at its end.
//
// Saved: only the friend's `key` in `beaten` (a `pw:wobble:...` key passes loadKeys), pushed and saved at once.
// `join: true` = it also joins your team (or the box once three are with you in Wobbleland), like the Ink Marsh's Rubbit.

// id: append-only; key: the saved key that means "rescued"; species: its model; name: what the child reads; spot: [dx, dz] from the Camp's
// middle (CAMP x 112, z 204; the clearing's radius is 13: keep spots between 6 and 11 from the middle, clear of the healer (-7.5, -4.5) and
// the Wizard (7.5, -4.5)); line: what it says when you come close (once a visit); thanks: the toast when it is rescued; join: see above
export const CAMP_FRIENDS = [];
export const CAMP_FRIEND = { near: 3.2, far: 40 }; // near: it turns to you and says its line; far: drawn only within this of the Camp

export function addCampFriend(def) {
  if (!def?.id || !def.key || !def.species) throw new Error('addCampFriend: id, key and species are needed');
  if (CAMP_FRIENDS.some(f => f.id === def.id)) throw new Error('addCampFriend: ' + def.id + ' twice');
  const f = { name: def.species, spot: [0, 9], line: 'Thank you!', thanks: 'It waits for you at the Camp.', join: false, ...def };
  CAMP_FRIENDS.push(f);
  return f;
}
export const campFriend = id => CAMP_FRIENDS.find(f => f.id === id) ?? null;
export const isRescued = (beaten, id) => { const f = campFriend(id); return !!f && (beaten ?? []).includes(f.key); };
// the friends at the Camp now (in registry order)
export const friendsHome = beaten => CAMP_FRIENDS.filter(f => (beaten ?? []).includes(f.key));

// Rescue one: keep its key, save at once, celebrate; `deps.join(f)` (the game: makeCreature into the team or the box) only for join
// friends. Returns false if it was rescued already (a second time does nothing: no second creature, no second celebration).
export function rescue(game, id, deps = {}) {
  const f = campFriend(id);
  if (!f) throw new Error('rescue: no camp friend ' + id);
  if ((game.beaten ?? []).includes(f.key)) return false;
  (game.beaten ??= []).push(f.key);
  if (f.join) deps.join?.(f);
  game.ui?.celebrate?.(f.name + ' is free!', f.thanks, 5000);
  game.eggs?.rub?.('place'); // eggs (plans/eggs.md): a place finished rubs lines off
  game.save?.(true);
  return true;
}
