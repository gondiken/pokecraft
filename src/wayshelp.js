// Chapter 3 step E (part, overnight 2026-11-29/30): Easy / Normal / Hard and the kind help of the ability SKILL places (the Windy
// Bramble Tunnel, the Frozen Falls, the Boulder Run, ...; not the natural spots). Pure, Node-runnable.
//
// ONE lever for every place: the place's own clock. Each skill place reads its hazards' time (the wind, the boulders, a smudge, a gate
// shutting, a charge running down, a collapse, ...) through `clock(id, t)`, which runs at `rate(id)` = kindHelp(misses).slow:
//   Normal, no misses   rate 1: the clock IS the run's clock, bit for bit the game as it was
//   misses in a row     the shared kind help (kindhelp.js: none for 0-1 misses, then 2 % a miss, at most 10 %): the hazards slow down
//   Easy / Hard         the level's `skill` (difficulty.js, the same table every Picture World game reads): Easy 6 % slower from the first
//                       try (up to 16 % with misses), Hard 5 % faster (misses still help)
// A slower clock only gives a child more time to see and react (the wind blows longer, a gate shuts later, the boulders roll slower);
// it never changes what to do, so the naive shortcut still fails (tests/waysbots.mjs at every level: PC_DIFFICULTY=easy|hard).
// The clock stays continuous when the rate changes (a miss, a level change in the pause screen). A miss = the place's own "back to the
// start" (a backfire, squished, inked in, puffed, the gate shut on you); getting through = won (the misses start again from 0).
// Puzzles (the Warm-or-Cold Dig, the Ball Garden) have no clock: no level, no kind help (like the Portal House and the Giant House).
import { kindHelp } from './kindhelp.js';

// tests only: `misses: false` = misses never help (the old bot rows of tests/waysbots.mjs print exactly what they printed before);
// `start` = the misses every place starts with (tests/waysbots.mjs WAYS_KIND=max: 6 = the most kind help from the first try)
export const WAYS_HELP = { misses: true, start: 0 };

// Places whose naive shortcut sits right at the edge (measured with tests/waysbots.mjs): any slower clock lets it win, so they only
// get faster on Hard (rate never below 1): the Tumble Run (6 % slower let bunny-hopping across) and the Spark Gate (a slower runner
// got through). Like kindhelp.js missHelp's games (Shield Up!, the Piñata Party, Bumper Cars), but here not even misses help.
export const WAYS_EDGE = Object.freeze(['tumblerun', 'sparkgate', 'toycog', 'windtumble', 'windvane']); // (2026-12-11: Windy Heights' tumbling bridge and windmill, as the Tumble Run and Toytown's pendulum)
// B3 (overnight 2026-12-05/06): places that slow down only so far (a rate floor): the Lantern Walk (Snoozle's walk: at 16 % slower the
// gates' and the looks' rhythm let a child 0.95 s late through and cost the skilled follower; Easy's 6 % is fine)
export const WAYS_FLOOR = Object.freeze({ lanternwalk: 0.94 });

export class WaysHelp {
  constructor() { this.p = {}; }
  place(id) { return this.p[id] ??= { misses: WAYS_HELP.start, rate: 1, off: 0 }; }
  misses(id) { return WAYS_HELP.misses ? this.place(id).misses : 0; }
  // how fast the place's hazards run now (1 on Normal with no misses)
  rate(id) { const r = kindHelp(this.misses(id)).slow; return WAYS_EDGE.includes(id) ? Math.max(1, r) : Math.max(WAYS_FLOOR[id] ?? 0, r); }
  // the place's clock at the run's time t (continuous when the rate changes; = t on Normal with no misses)
  clock(id, t) {
    const q = this.place(id), r = this.rate(id);
    if (r !== q.rate) { q.off = t * q.rate + q.off - t * r; q.rate = r; }
    return t * q.rate + q.off;
  }
  miss(id) { this.place(id).misses++; }
  won(id) { this.place(id).misses = WAYS_HELP.start; }
  info() { return Object.fromEntries(Object.entries(this.p).map(([id, q]) => [id, { misses: q.misses, rate: +this.rate(id).toFixed(3) }])); }
}
