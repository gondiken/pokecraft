// Chapter 3, 2026-12-13 (Alper: "add these to overnight builds", plans/chapter3-main.md section 3: Toytown and Windy Heights had no ending
// friend, Doodle Downs was not built): the ENDING FRIENDS of the journeys whose end is a big knot. Once a journey's knot is free (its key in
// `beaten`), a creature the Scribble had trapped there comes out: a few words, then it is rescued (campfriends.js: it waits at Inkpot Camp,
// never joins the team: Alper's rule). One registry and one piece: a new journey's ending = one entry here.
//   Clockwork Toytown  Tickatin, the tin mouse that winds the big clock, was stuck inside it
//   Windy Heights      Kiteling, a little kite, was tangled in the Knot Isle's strings
//   Doodle Downs       Nibling, a stubby pencil, was dunked in the Scribble's inkwell
// GUESS: who is trapped where, and the words. Saved: only the camp friend's key.
import { addCampFriend, rescue } from './campfriends.js';
import { sound } from './sound.js';

const play = n => { try { sound.play(n); } catch { /* sound is optional */ } };
export const KNOT_ENDINGS = [
  { id: 'clocktown', knot: 'pw:wobble:patch32', friend: { id: 'clocktown', key: 'pw:wobble:tickatin', species: 'tickatin', name: 'Tickatin', spot: [0, 11],
    line: 'Tick tock! I wind the big clock every morning now.', thanks: 'The clock ticks again! Tickatin waits for you at Inkpot Camp.' },
    lines: ['🧸 Tick... tock... Something is moving inside the big clock!', '🐭 A tin mouse hops out of the clock face, its key turning again.'] },
  { id: 'kiteisle', knot: 'pw:wobble:patch35', friend: { id: 'kiteisle', key: 'pw:wobble:kiteling', species: 'kiteling', name: 'Kiteling', spot: [9, 7.5],
    line: 'Wheee! The wind is friendly again. Thank you!', thanks: 'Untangled at last! Kiteling waits for you at Inkpot Camp.' },
    lines: ['🌬️ The Knot Isle\'s strings come loose...', '🪁 A little kite flutters free, giggling in the wind!'] },
  { id: 'inkwell', knot: 'pw:wobble:patch41', friend: { id: 'inkwell', key: 'pw:wobble:nibling', species: 'nibling', name: 'Nibling', spot: [-4, -11],
    line: 'I drew a little picture of you! It is on the Wizard\'s table.', thanks: 'Out of the ink! Nibling waits for you at Inkpot Camp.' },
    lines: ['🖋️ The Scribble\'s inkwell tips over and the ink runs clear...', '✏️ A stubby pencil climbs out of it, shaking off the ink!'] },
];
for (const E of KNOT_ENDINGS) addCampFriend(E.friend);
export const ENDING_TIME = { delay: 3.5, gap: 3 }; // (s after the knot's own words; between the lines)

// The one piece (wobblelive.js PIECES): plays an ending once its knot is free and its friend still trapped, never in a fight or a question.
export class KnotFriends {
  constructor(scene) { this.s = scene; this.now = null; this.t = 0; this.line = 0; }
  get game() { return this.s.game; }
  playing() { return this.s.playing(); }
  update(dt) {
    const g = this.game, beaten = g.beaten || [];
    const E = this.now ?? KNOT_ENDINGS.find(e => beaten.includes(e.knot) && !beaten.includes(e.friend.key));
    if (!E) return;
    if (g.scribble?.fighting || g.inBattle || g.ui?.asking) return;
    if (this.now !== E) { this.now = E; this.t = 0; this.line = 0; }
    if (this.playing()) this.t += dt;
    while (this.line < E.lines.length && this.t >= ENDING_TIME.delay + this.line * ENDING_TIME.gap) { g.ui?.toast?.(E.lines[this.line]); play('rainbow'); this.line++; }
    if (this.t >= ENDING_TIME.delay + E.lines.length * ENDING_TIME.gap) { rescue(g, E.friend.id); this.now = null; }
  }
  info() { return { knotEnding: this.now?.id ?? null }; }
  dispose() {}
}
