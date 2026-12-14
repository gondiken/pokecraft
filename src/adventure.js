// Owner 2026-12-06 ("I want these missions to lead to each other ... like an adventure"): Wobbleland's places as ONE trail. Pure, no imports.
// Each step is a place (its "Where to go" row id, destinations.js NAMED_PLACES) with the key that says it is done (its friend rescued).
// When a step is done, the friend you just rescued tells you where the next one is (`tip`), and the guide arrow goes there by itself
// (wobblelive.js `Adventure`); "Where to go" shows the next step on top. Steps done out of order are skipped. Append-only ids.
//   step: { id, place, label, key, tip }   tip = what the friend of the step BEFORE says when this one comes next
export const ADVENTURE = [
  { id: 'glassmaze', place: 'glassmaze', label: 'Glass Maze', key: 'pw:wobble:puzzlet',
    tip: 'The Scribble has trapped creatures all over Wobbleland! Someone is stuck at the top of the Glass Maze, in the Practice Book.' },
  { id: 'echopath', place: 'echopath', label: 'Echo Path', key: 'pw:wobble:echopath',
    tip: 'Puzzlet: "From up there I saw a little bat lost on the Echo Path, just next door!"' },
  { id: 'lanternwalk', place: 'lanternwalk', label: 'Lantern Walk', key: 'pw:wobble:lanternwalk',
    tip: 'Echobat: "Peep! I hear someone crying in a cage, at the end of the Lantern Walk!"' },
  { id: 'burrowrun', place: 'burrowrun', label: 'Burrow Run', key: 'pw:wobble:moles',
    tip: 'Hushcoon: "Shh... I heard digging under the stone hill. A mole family is stuck in the Burrow Run!"' },
  { id: 'clockbridge', place: 'clockbridge', label: 'Clock Bridge', key: 'pw:wobble:ringaling',
    tip: 'The moles: "From our tunnels we heard a bell stop ringing, on the Clock Bridge!"' },
  { id: 'goatlane', place: 'goatlane', label: 'Goat Lane', key: 'pw:wobble:goatlane',
    tip: 'Ringaling: "Ring ring! A lamb is shut in behind the grumpy goats, down the Goat Lane!"' },
  { id: 'sunsteps', place: 'sunsteps', label: 'Sunflower Steps', key: 'pw:wobble:budling',
    tip: 'Flufflamb: "Baa! The sunflowers are sad. Little Budling is caught in thorns over the Sunflower Steps!"' },
  { id: 'mossback', place: 'hurtgiant', label: 'Mossback', key: 'pw:wobble:mossback',
    tip: 'Budling: "My big friend Mossback is hurt, by the lake on top of the cave hill. Please heal it!"' },
  { id: 'inkmarsh', place: 'inkmarsh', label: 'Ink Marsh', key: 'pw:wobble:inkclean',
    tip: 'Mossback: "Someone is stuck at the end of the Ink Marsh! Only I can swim up the ink rapids. Ride on my back to the Marsh Landing!"' },
  { id: 'hills', place: 'hills', label: 'Scribble Castle', key: 'pw:wobble:patch27',
    tip: 'Rubbit: "I rubbed the end wall away! The steps behind it go down to the Scribble\'s castle. Dig in, and its biggest knot is on the top."' },
  { id: 'toytown', place: 'toytown', label: 'Clockwork Toytown', key: 'pw:wobble:patch32', // (2026-12-11; GUESS: who says it)
    tip: 'From the castle\'s top you can see a town of toys, north of Doodle Downs. Its big clock has stopped! Its gate is in the wall.' },
  { id: 'windy', place: 'windy', label: 'Windy Heights', key: 'pw:wobble:patch35', // (2026-12-11; GUESS: who says it)
    tip: 'The clock rings again! Up over the town, cotton isles float in the wind. A crag in the Clock Square goes up to them.' },
  { id: 'downs', place: 'downs', label: 'The Ink Dam', key: 'pw:wobble:patch41', // (2026-12-13; GUESS: who says it)
    tip: 'From the windy isles you can see ink pouring over Doodle Downs! The Scribble built a dam there. Its gate is north of the meadow.' },
  { id: 'bigknot', place: 'bigknot', label: 'The Big Knot', key: 'pw:wobble:patch37', // (2026-12-12; GUESS: who says it)
    tip: 'Every big knot is free! The Thorn Gate at the castle\'s foot unravels. The Scribble waits in its Nest, inside the Big Knot.' },
];
export const ADVENTURE_DONE = 'You freed everyone the Scribble trapped! Wobbleland is safe again.';

// The step to do now: the first not done (null = all done). beaten = the save's beaten list.
export function adventureStep(beaten = []) {
  const has = new Set(beaten);
  return ADVENTURE.find(s => !has.has(s.key)) ?? null;
}
// How many are done (for "3 / 10").
export const adventureCount = (beaten = []) => { const has = new Set(beaten); return ADVENTURE.filter(s => has.has(s.key)).length; };
