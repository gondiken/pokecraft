// Eggs (owner 2026-12-11/13, plans/eggs.md): the RULES, no DOM, no THREE of its own (Node-runnable with the `three` resolver, like
// tests/movekinds.mjs). The Wizard gives you a nest at the end of chapter 2; you put it in front of the fireplace inside your finished
// cozy home; at the nest you choose two creatures; they leave an egg striped in both their colours; your adventures rub its pencil
// lines off (by playing, never by the clock); a ready egg hatches when you come home. One nest = one egg = one baby: the nest is used up.
// More nests: once per Wobbleland region cleared (every patch, its knot too, won at least once) and once a calendar month from the
// Wizard (a month you did not play is gone).
//
// The baby: level 1, the first form of ONE parent's family (half and half, from the egg's uid); it knows the OTHER parent's
// strongest ordinary move (another type is fine; never a big move), has TWO abilities that you pick at the nest, one from each parent
// (owner 2026-12-13: "two abilities (one from each parent) and it'd be possible to pick them ... besides flying of course if it has
// wings": they replace its type's list; Fly is never picked, it comes with the kind when its type flies), and is always rideable when
// its kind can be ridden (wild ones 1 in 4). Its stats are a wild one's (owner: not higher).
//
// Saved (`eggs` in the save): { nests, placed: [{ x, y, z, egg }], month, regions: [ids] }. An egg: { uid, parents: [spA, spB],
// species, move, abs: [from A, from B], rubbed }. A hatched creature carries `hatch: { parents, by }` and `abs` (abilities.js abilitiesOf).
import { SPECIES, MOVES, TYPE_COLORS, makeCreature, autoMoves, isBig } from './species.js';
import { CHOOSABLE, cleanChoice, abilitiesOf } from './abilities.js';
import { canHave, hash32 } from './traits.js';

export const EGG = {
  lines: 8,          // pencil lines on a new egg (about 10-20 minutes of play)
  walkPer: 300,      // blocks walked / ridden / flown / swum for one line (summed)
  stepMax: 6,        // one frame's move longer than this is a teleport, a puff or a trip: not counted
  level: 1,          // the baby's level (owner 2026-12-13)
  hatchR: 3,         // a ready egg hatches when you come this close
  maxPlaced: 12,     // nests down at once, at most (several are fine, owner 2026-12-13; a sane cap for a save)
  maxNests: 99,      // nests in your hand, at most
};

// One rule, one table: how many lines an adventure rubs off every egg in your nests.
export const RUB = {
  battle: 1,   // a won battle (wild, trainer, gym, Boss...), anywhere
  scribble: 2, // a won scribble fight in Wobbleland
  place: 2,    // a Wobbleland place finished (a Camp friend rescued)
  walk: 1,     // per EGG.walkPer blocks
};

/* ---------------------------------- families ---------------------------------- */

let before = null; // species id -> the species it evolves from
function evolvedFrom() {
  if (before) return before;
  before = {};
  for (const [id, sp] of Object.entries(SPECIES)) {
    const into = sp.evolve?.into;
    for (const to of Array.isArray(into) ? into : into ? [into] : []) if (SPECIES[to] && !before[to]) before[to] = id;
  }
  return before;
}
// The first form of a species' family (a family with one form gives itself)
export function firstForm(id) {
  const from = evolvedFrom();
  let s = id;
  for (let n = 0; n < 8 && from[s]; n++) s = from[s];
  return s;
}

// May this creature be a parent? Not a legendary (Zenithar), not your guardian (the part kit), not a retired designed one.
export const canParent = c => { const sp = SPECIES[c?.species]; return !!sp && !sp.legendary && !sp.kit && !sp.designed; };

// The other parent's move the baby knows: its strongest ordinary attack, else its first ordinary move, else (only big moves) its
// family's first ordinary move.
export function giftMove(c) {
  const ok = (c?.moves || []).filter(m => MOVES[m] && !isBig(m));
  const attacks = ok.filter(m => MOVES[m].power > 0).sort((a, b) => MOVES[b].power - MOVES[a].power);
  if (attacks.length) return attacks[0];
  if (ok.length) return ok[0];
  const first = SPECIES[firstForm(c?.species)]?.learn?.find(([, m]) => MOVES[m] && !isBig(m));
  return first ? first[1] : null;
}

// What a parent can hand on: its abilities (a hatched parent's own picks too), never Fly (Fly comes with the baby's kind).
export const parentAbilities = c => abilitiesOf(SPECIES[c?.species], c).filter(id => CHOOSABLE.includes(id));
// The picks at the nest: [from a, from b], each one of that parent's abilities, never the same twice. A missing or wrong pick takes the
// first one left (a parent with nothing new to give gives nothing: a Sky parent only flies).
export function cleanPicks(a, b, picks = []) {
  const fromA = parentAbilities(a), fromB = parentAbilities(b);
  const leavesB = id => fromB.some(x => x !== id); // b still has something else to give
  const pa = fromA.includes(picks[0]) ? picks[0] : fromA.find(id => id !== picks[1] && leavesB(id)) ?? fromA[0] ?? null;
  const restB = fromB.filter(id => id !== pa);
  const pb = restB.includes(picks[1]) ? picks[1] : restB[0] ?? null;
  return [pa, pb];
}

// a saved list of picked abilities: known, choosable, no doubles, at most two
export const cleanAbs = list => (Array.isArray(list) ? [...new Set(list.map(cleanChoice).filter(Boolean))].slice(0, 2) : []);

/* ------------------------------------- eggs ------------------------------------- */

const uid = () => Math.random().toString(36).slice(2, 10);

// Two parents -> an egg. Everything is decided here, from the egg's uid (no later random), and hidden until it hatches.
export function makeEgg(a, b, id = uid(), picks = []) {
  if (!canParent(a) || !canParent(b) || a === b || (a.uid && a.uid === b.uid)) return null;
  const first = hash32(`egg|${id}`) % 2 === 0; // which parent's family
  const mum = first ? a : b, other = first ? b : a;
  const species = firstForm(mum.species);
  return {
    uid: id,
    parents: [a.species, b.species],
    species,
    move: giftMove(other),
    abs: cleanPicks(a, b, picks).filter(Boolean),
    rubbed: 0,
  };
}

export const linesLeft = egg => Math.max(0, EGG.lines - (egg?.rubbed | 0));
export const isReady = egg => !!egg && linesLeft(egg) === 0;
// the shell's two colours (the parents' type colours), as numbers
export const shellColours = egg => (egg?.parents || []).map(s => parseInt(String(TYPE_COLORS[SPECIES[s]?.type] || '#cccccc').slice(1), 16));

// An adventure: every egg in your nests gets `n` lines rubbed off. -> [{ kind: 'rub' | 'ready', egg, at }] (`at` = the nest)
export function rub(placed, n) {
  const out = [];
  if (!(n > 0)) return out;
  for (const at of placed || []) {
    const egg = at.egg;
    if (!egg || isReady(egg)) continue;
    egg.rubbed = Math.min(EGG.lines, (egg.rubbed | 0) + n);
    out.push({ kind: isReady(egg) ? 'ready' : 'rub', egg, at });
  }
  return out;
}

// The hatchling: a real creature (makeCreature), level 1, the gift move among its moves, the gift ability, rideable when its kind can be.
export function hatchInto(egg, by = '') {
  if (!egg || !SPECIES[egg.species]) return null;
  const own = autoMoves(egg.species, EGG.level);
  const moves = egg.move && MOVES[egg.move] && !own.includes(egg.move) ? [...own.slice(0, 3), egg.move] : own;
  const c = makeCreature(egg.species, EGG.level, moves);
  c.hatch = { parents: [...egg.parents], by };
  const abs = cleanAbs(egg.abs);
  if (abs.length) c.abs = abs;
  if (canHave('rideable', egg.species) && !c.traits.includes('rideable')) c.traits.push('rideable');
  return c;
}

// What the card / Book says about a hatched creature
export function hatchLine(c, me) {
  if (!c?.hatch) return '';
  const names = (c.hatch.parents || []).map(s => SPECIES[s]?.name).filter(Boolean);
  const who = !c.hatch.by || c.hatch.by === me ? 'Hatched by you' : 'Hatched by a friend';
  return `🥚 ${who}${names.length === 2 ? ` · parents ${names[0]} and ${names[1]}` : ''}`;
}

/* --------------------------------- nests to give --------------------------------- */

export const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

// The Wizard's nests due now: the first one (you are his ally and never had one), the regions cleared and not yet paid, this month's.
// regionsCleared: ids of the regions whose every patch is won. Returns { first, regions: [ids], month: bool, n }.
export function nestsDue(state, { ally, regionsCleared = [], now = new Date() }) {
  if (!ally) return { first: false, regions: [], month: false, n: 0 };
  const first = !state.started;
  const regions = regionsCleared.filter(r => !state.regions.includes(r));
  const month = !first && state.month !== monthKey(now); // the first nest counts for this month
  return { first, regions, month, n: (first ? 1 : 0) + regions.length + (month ? 1 : 0) };
}

// Take what is due into the state (after nestsDue). Returns the number of nests given.
export function giveNests(state, due, now = new Date()) {
  if (!due.n) return 0;
  state.started = true;
  state.month = monthKey(now);
  for (const r of due.regions) if (!state.regions.includes(r)) state.regions.push(r);
  state.nests = Math.min(EGG.maxNests, state.nests + due.n);
  return due.n;
}

/* ----------------------------------- the save ----------------------------------- */

export const emptyEggs = () => ({ started: false, nests: 0, placed: [], month: null, regions: [], walked: 0 });

function cleanEgg(e) {
  if (!e || typeof e !== 'object' || !SPECIES[e.species] || !/^[a-z0-9]{1,16}$/.test(String(e.uid))) return null;
  const parents = Array.isArray(e.parents) ? e.parents.filter(s => SPECIES[s]).slice(0, 2) : [];
  if (parents.length !== 2) return null;
  return {
    uid: String(e.uid), parents, species: e.species,
    move: typeof e.move === 'string' && MOVES[e.move] && !isBig(e.move) ? e.move : null,
    abs: cleanAbs(e.abs),
    rubbed: Math.max(0, Math.min(EGG.lines, Math.floor(Number(e.rubbed)) || 0)),
  };
}

// The `eggs` save field: whole counts, known species and moves, sane spots; junk dropped. Old saves have none.
export function loadEggs(saved) {
  const s = emptyEggs();
  if (!saved || typeof saved !== 'object') return s;
  s.started = !!saved.started;
  s.nests = Math.max(0, Math.min(EGG.maxNests, Math.floor(Number(saved.nests)) || 0));
  s.month = typeof saved.month === 'string' && /^\d{4}-\d{2}$/.test(saved.month) ? saved.month : null;
  s.regions = Array.isArray(saved.regions) ? [...new Set(saved.regions.filter(r => typeof r === 'string' && /^[a-z0-9_-]{1,24}$/.test(r)))] : [];
  s.walked = Math.max(0, Math.min(EGG.walkPer, Number(saved.walked) || 0));
  const seen = new Set();
  for (const at of Array.isArray(saved.placed) ? saved.placed : []) {
    if (!at || ![at.x, at.y, at.z].every(Number.isInteger)) continue;
    const k = `${at.x},${at.y},${at.z}`;
    if (seen.has(k) || s.placed.length >= EGG.maxPlaced) continue;
    seen.add(k);
    s.placed.push({ x: at.x, y: at.y, z: at.z, egg: at.egg ? cleanEgg(at.egg) : null });
  }
  return s;
}
export const eggsToSave = s => ({ started: s.started, nests: s.nests, placed: s.placed.map(at => ({ x: at.x, y: at.y, z: at.z, egg: at.egg ? { ...at.egg } : null })), month: s.month, regions: [...s.regions], walked: Math.round(s.walked * 10) / 10 });

/* ------------------------------ where a nest may go ------------------------------ */

// The floor cells in front of a Fireplace inside a home: a free cell of the home (solid floor, air above, not the mat, not the door)
// with a Fireplace right beside it (the four sides, at the cell's height or one up). home = homes.js Home (checked).
export function nestCells(home, world, B) {
  const out = [];
  for (const c of home?.freeCells?.() ?? []) {
    let fire = false;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const dy of [0, 1]) if (world.get(c.x + dx, c.y + dy, c.z + dz) === B.FIREPLACE) fire = true;
    if (fire) out.push(c);
  }
  return out;
}
