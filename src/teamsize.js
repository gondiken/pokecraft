// Owner 2026-12-05 ("let's just make the team 3 creatures in Wobbleland ... don't show those 6 at the top or in the team view at all"):
// a world may take fewer creatures along (realm def `team`, Wobbleland 3; elsewhere 6). Pure apart from the game object it is handed.
//   * syncTeam(game), once a frame: in such a world game.party keeps its first `team` creatures and the rest wait in game.awayTeam
//     (never drawn, never in the team view, never in a battle); leaving it puts them back after the team (more than six: the last go to
//     the box, in order). -> 'split' | 'joined' | null
//   * fullParty(game): what a save holds (the team and the ones waiting), so a save made inside is the same as one made outside.
//   * teamMax(game): how many the team holds here (a catch, "To team", the Wizard's guardian use it).
export const TEAM = { max: 6 };
export const teamMax = game => game?.world?.realm?.team ?? TEAM.max;
// Owner 2026-12-06 ("instead of keeping the 3 creatures in my team in my storage box, that changed completely let go my 3
// creatures!"): they were never lost, but they waited out of sight (game.awayTeam: in neither the team view nor the box). Now the
// ones that do not come along wait IN THE BOX, at its front, marked `waiting` ("🏠 Back in your team when you leave"); leaving puts
// them back in the team (as many as fit, in order). A save holds them in the box like any other, so nothing extra is saved.
export const fullParty = game => (game.awayTeam?.length ? [...game.party, ...game.awayTeam] : game.party); // (an old page's waiting list)
export function syncTeam(game) {
  const n = teamMax(game);
  if (!Array.isArray(game.party)) return null;
  game.box ??= [];
  if (game.awayTeam?.length) { game.party.push(...game.awayTeam); } // (only ever from an older page's state)
  game.awayTeam = null;
  if (n < TEAM.max) {
    const first = !game.teamSplit;
    game.teamSplit = true;
    if (game.party.length <= n) return first ? 'split0' : null;
    const extra = game.party.splice(n);
    for (const c of extra) c.waiting = true;
    game.box.unshift(...extra);
    return 'split';
  }
  if (!game.teamSplit && !game.box.some(c => c?.waiting)) return null;
  game.teamSplit = false;
  const back = game.box.filter(c => c?.waiting);
  for (const c of game.party) if (c) delete c.waiting;
  if (!back.length) return null;
  game.box = game.box.filter(c => !c?.waiting);
  for (const c of back) delete c.waiting;
  const room = Math.max(0, TEAM.max - game.party.length);
  game.party.push(...back.slice(0, room));
  game.box.unshift(...back.slice(room));
  return 'joined';
}
