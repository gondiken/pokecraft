// Owner 2026-12-05 ("let's just make the team 3 creatures in Wobbleland ... don't show those 6 at the top or in the team view at all"):
// a world may take fewer creatures along (realm def `team`, Wobbleland 3; elsewhere 6). Pure apart from the game object it is handed.
//   * syncTeam(game), once a frame: in such a world game.party keeps its first `team` creatures and the rest wait in game.awayTeam
//     (never drawn, never in the team view, never in a battle); leaving it puts them back after the team (more than six: the last go to
//     the box, in order). -> 'split' | 'joined' | null
//   * fullParty(game): what a save holds (the team and the ones waiting), so a save made inside is the same as one made outside.
//   * teamMax(game): how many the team holds here (a catch, "To team", the Wizard's guardian use it).
export const TEAM = { max: 6 };
export const teamMax = game => game?.world?.realm?.team ?? TEAM.max;
export const fullParty = game => (game.awayTeam?.length ? [...game.party, ...game.awayTeam] : game.party);
export function syncTeam(game) {
  const n = teamMax(game);
  if (!Array.isArray(game.party)) return null;
  if (n < TEAM.max) {
    const first = !game.awayTeam;
    if (!game.awayTeam) game.awayTeam = [];
    if (game.party.length <= n) return null;
    game.awayTeam.unshift(...game.party.splice(n)); // (more than n here, e.g. a team set by a test: the extras wait too)
    return first ? 'split' : 'more';
  }
  if (!game.awayTeam) return null;
  const back = game.awayTeam; game.awayTeam = null;
  if (!back.length) return null;
  game.party.push(...back);
  if (game.party.length > TEAM.max) (game.box ??= []).push(...game.party.splice(TEAM.max));
  return 'joined';
}
