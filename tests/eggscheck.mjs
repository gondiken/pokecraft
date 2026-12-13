// Eggs (plans/eggs.md): the pure rules of src/eggs.js, in Node. `node tests/eggscheck.mjs` (spec `eggs` part `rules` runs it).
import { register } from 'node:module';
const THREE_URL = import.meta.resolve('three');
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { return next(s === 'three' ? ${JSON.stringify(THREE_URL)} : s, c); }`));
const assert = (await import('node:assert/strict')).default;
const { SPECIES, MOVES, makeCreature, isBig } = await import('../src/species.js');
const { abilitiesOf } = await import('../src/abilities.js');
const E = await import('../src/eggs.js');

let n = 0;
const ok = (c, m) => { assert.ok(c, m); n++; };

// every family has one first form, and it is its own first form; evolving from it reaches the species
for (const [id, sp] of Object.entries(SPECIES)) {
  const f = E.firstForm(id);
  ok(SPECIES[f], `${id}: first form ${f} exists`);
  ok(E.firstForm(f) === f, `${id}: ${f} is a first form`);
  let s = f, seen = 0; while (s !== id && SPECIES[s].evolve && seen++ < 8) s = SPECIES[s].evolve.into;
  ok(s === id, `${id}: reached from ${f}`);
}
ok(E.firstForm('blazehound') !== 'blazehound', 'Blazehound has a first form');

// parents: never a legendary or the guardian, never the same creature twice
const fire = makeCreature('blazehound', 30), ice = makeCreature('blizzbear', 30);
ok(E.canParent(fire) && E.canParent(ice), 'ordinary creatures can be parents');
ok(!E.canParent(makeCreature('zenithar', 50)), 'Zenithar never');
ok(!E.canParent({ species: 'guardian', uid: 'g1' }), 'the guardian never');
ok(E.makeEgg(fire, fire) === null, 'not the same creature twice');

// the same egg from the same uid; each parent's family about half the time
const e1 = E.makeEgg(fire, ice, 'abc123'), e2 = E.makeEgg(fire, ice, 'abc123');
assert.deepEqual(e1, e2); n++;
let fromA = 0;
for (let i = 0; i < 400; i++) { const e = E.makeEgg(fire, ice, 'u' + i); if (e.species === E.firstForm('blazehound')) fromA++; else ok(e.species === E.firstForm('blizzbear'), 'one of the two families'); }
ok(fromA > 150 && fromA < 250, `half and half (${fromA} / 400)`);

// the other parent's move (another type is fine), never a big move; its ability (never Fly, never one it has)
for (let i = 0; i < 60; i++) {
  const e = E.makeEgg(fire, ice, 'm' + i);
  const other = e.species === E.firstForm('blazehound') ? ice : fire;
  ok(e.move === E.giftMove(other) && other.moves.includes(e.move), 'the other parent\'s move');
  ok(!isBig(e.move), 'never a big move');
  ok(e.ab === null || e.ab !== 'fly', 'never Fly');
}
const fireBaby = E.makeEgg(fire, ice, Array.from({ length: 50 }, (_, i) => 'f' + i).find(u => E.makeEgg(fire, ice, u).species === E.firstForm('blazehound')));
ok(fireBaby.ab === 'freeze', `a Fire baby from Fire + Ice can Freeze (${fireBaby.ab})`);
ok(MOVES[fireBaby.move].type === 'ice' || ice.moves.includes(fireBaby.move), 'it knows the Ice parent\'s move');
const bug = makeCreature('beetlet', 20);
ok(E.giftAbility('sproutle', 'beetlet') !== 'fly', 'a Bug parent gives Climb, not Fly');

// lines: an adventure rubs every egg in the nests; ready at 0
const placed = [{ x: 1, y: 2, z: 3, egg: E.makeEgg(fire, ice, 'r1') }, { x: 4, y: 2, z: 3, egg: null }];
ok(E.linesLeft(placed[0].egg) === E.EGG.lines, 'a new egg has all its lines');
let ev = E.rub(placed, E.RUB.scribble);
ok(ev.length === 1 && ev[0].kind === 'rub' && E.linesLeft(placed[0].egg) === E.EGG.lines - 2, 'two lines off');
for (let i = 0; i < 10 && !E.isReady(placed[0].egg); i++) ev = E.rub(placed, 1);
ok(E.isReady(placed[0].egg) && ev[0].kind === 'ready', 'ready');
ok(E.rub(placed, 1).length === 0, 'a ready egg is not rubbed again');

// hatching: level 1, the gift move, the gift ability counts, rideable when its kind can be, stats as a wild one's
const egg = E.makeEgg(fire, ice, 'h1');
const baby = E.hatchInto(egg, 'me');
ok(baby.level === 1 && baby.species === egg.species, 'level 1, the egg\'s species');
ok(baby.moves.includes(egg.move) && baby.moves.length <= 4, 'knows the gift move');
ok(!egg.ab || abilitiesOf(SPECIES[baby.species], baby).includes(egg.ab), 'the gift ability counts');
const plain = makeCreature(baby.species, 1);
assert.equal(JSON.stringify(Object.keys(plain).filter(k => !['uid', 'moves', 'learned', 'traits'].includes(k)).map(k => [k, plain[k]])), JSON.stringify(Object.keys(plain).filter(k => !['uid', 'moves', 'learned', 'traits'].includes(k)).map(k => [k, baby[k]]))); n++;
const rideEgg = E.makeEgg(makeCreature('blazehound', 30), makeCreature('blazehound', 30), 'ride1');
ok(E.hatchInto(rideEgg).traits.includes('rideable') === !!(SPECIES[rideEgg.species] && (await import('../src/traits.js')).canHave('rideable', rideEgg.species)), 'rideable exactly when its kind can be');
ok(E.hatchLine(baby, 'me').startsWith('🥚 Hatched by you') && E.hatchLine(baby, 'you').includes('a friend'), 'the card line');

// nests due: the first, regions cleared once, a new month once; a missed month is gone
const st = E.emptyEggs();
const jan = new Date(2027, 0, 5), feb = new Date(2027, 1, 2), apr = new Date(2027, 3, 9);
ok(E.nestsDue(st, { ally: false, now: jan }).n === 0, 'nothing before chapter 2 ends');
let due = E.nestsDue(st, { ally: true, regionsCleared: ['meadow', 'lake'], now: jan });
ok(due.first && due.n === 3 && !due.month, 'the first nest + two regions');
E.giveNests(st, due, jan);
ok(st.nests === 3 && E.nestsDue(st, { ally: true, regionsCleared: ['meadow', 'lake'], now: jan }).n === 0, 'nothing more this month');
ok(E.nestsDue(st, { ally: true, regionsCleared: ['meadow', 'lake', 'cave'], now: jan }).n === 1, 'a new region, one');
due = E.nestsDue(st, { ally: true, regionsCleared: ['meadow', 'lake'], now: feb }); ok(due.month && due.n === 1, 'a new month, one'); E.giveNests(st, due, feb);
due = E.nestsDue(st, { ally: true, regionsCleared: ['meadow', 'lake'], now: apr }); ok(due.n === 1, 'March missed: only one in April');

// the save: round trip, junk dropped
st.placed.push({ x: 5, y: 6, z: 7, egg: E.makeEgg(fire, ice, 'sv1') }, { x: 5, y: 6, z: 7, egg: null }, { x: 1.5, y: 2, z: 3 });
const back = E.loadEggs(JSON.parse(JSON.stringify(E.eggsToSave(st))));
ok(back.placed.length === 1 && back.placed[0].egg.uid === 'sv1' && back.nests === st.nests && back.month === st.month, 'round trip, one nest per spot');
const junk = E.loadEggs({ nests: -4, placed: [{ x: 1, y: 2, z: 3, egg: { uid: 'x', species: 'nope', parents: [] } }], month: 'soon', regions: [5, 'lake', 'lake'] });
ok(junk.nests === 0 && junk.placed[0].egg === null && junk.month === null && junk.regions.join() === 'lake', 'junk dropped');
ok(E.loadEggs(undefined).nests === 0 && !E.loadEggs(null).started, 'old saves have none');

console.log(`eggs rules: ${n} checks passed`);
