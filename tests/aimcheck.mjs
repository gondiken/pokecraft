// Owner 2026-12-05: the big button's ONE aim rule in Wobbleland (src/aimrule.js), in Node with the real places' rules and the real Player:
//   Cerebrix (Mind: fly lift sense) by the Glass Maze looking roughly at its float stone -> Lift! (the old exact ray missed it: Echo!);
//   further back than the stone's reach -> its sense word; Quiltbun (Cozy: charm heal) looking at a wilted sunflower's STEM from the ground -> Heal! (the old rule
//   only knew its drooping head); a Sound creature senses with "Echo!", a Mind creature with "Sense!"; two things side by side: the one
//   closest to your look, the same answer every frame while the look stays put.
//   The offers are built the way wobblelive.js' pieces build them (each piece's run's `aimed`, Sense = an anywhere offer), then
//   aimrule.js `pickOffer`, the function WobbleLive.near / use / tap use.
//   node tests/aimcheck.mjs   (exit 1 on a problem); tests/specs/ways.mjs part `data` runs it
import { liftSetup } from './waysbots.mjs';

export async function runAim() {
  const E = await liftSetup(), A = await import('../src/aimrule.js'), AB = await import('../src/abilities.js'), GH = await import('../src/growheal.js'), LR = await import('../src/liftrewind.js');
  const { player: p, w, W, C, S } = E, problems = [], out = {};
  const body = id => C.bodyOf(id, S.SPECIES[id]);
  const tr = new W.Trials(w);
  const offerOf = a => (a?.word ? { word: a.word, t: a.t ?? 0, off: a.off ?? 0 } : null);
  const offers = () => { const ab = p.be?.abilities ?? []; return [offerOf(tr.bean?.aimed(p, ab)), offerOf(tr.growheal.aimed(p, ab)), offerOf(tr.rootrun?.aimed(p, ab)), offerOf(tr.liftrewind.aimed(p, ab)), offerOf(tr.charm?.aimed(p, ab)), tr.sneaksense.canEcho(ab) ? { word: AB.senseLookOf(p.be.type).word, t: 0, off: 0, anywhere: true } : null]; };
  const word = () => A.pickOffer(offers())?.word ?? null;
  const at = (id, x, y, z) => { p.be = body(id); p.carry = null; p.ride = null; p.pos.set(x, y, z); p.vel.set(0, 0, 0); };
  const check = (name, got, want) => { out[name] = got; if (got !== want) problems.push(`${name}: ${got} (want ${want})`); };

  // the Glass Maze's stone, from the maze's stand (glass between: see-through)
  const M = w.liftrewind.maze, St = tr.liftrewind.stones.find(q => q.s.maze), sp = St.pos;
  const side = { x: 1, y: 0, z: 0 };
  at('cerebrix', M.stand[0] + 0.5, M.g + 1, M.stand[1] + 0.5);
  const dist = Math.hypot(sp.x - p.eyePos.x, sp.y - p.eyePos.y, sp.z - p.eyePos.z);
  p.lookAt({ x: sp.x + side.x * 0.75, y: sp.y + 0.1, z: sp.z }); // (roughly at it: 0.75 to its side)
  const oldRay = LR.rayBall(p.eyePos, p.forward, sp, LR.FLOAT.r + 0.15);
  check('maze.rough', word(), 'Lift!');
  out['maze.dist'] = +dist.toFixed(2); out['maze.oldRayMissed'] = oldRay === Infinity;
  p.lookAt({ x: sp.x + 4, y: sp.y + 3, z: sp.z }); check('maze.away', word(), 'Sense!'); // (looking well away from it)
  at('cerebrix', M.stand[0] + 0.5, M.g + 1, M.stand[1] + 0.5 + 4); p.lookAt({ x: sp.x + 0.75, y: sp.y + 0.1, z: sp.z }); check('maze.far', word(), 'Sense!'); // (further back than FLOAT.reach: Sense stays)
  p.lookAt(sp); check('maze.farExact', word(), 'Sense!'); // (even right at it: out of reach)
  at('echobat', M.stand[0] + 0.5, M.g + 1, M.stand[1] + 0.5 + 9); p.lookAt({ x: sp.x + 4, y: sp.y + 3, z: sp.z }); check('sound', word(), 'Echo!');

  // the Sunflower Steps: Quiltbun on the ground beside the second flower, looking at its stem (head far up)
  const Sg = w.growheal.steps, f2 = Sg.flowers[1], cz = Sg.z + 0.5;
  at('quiltbun', f2.x + 0.5 - 2, Sg.g + 1, cz + 3.5); // (between the first and second flowers, a little in front)
  p.lookAt({ x: f2.x + 0.5, y: Sg.g + 3, z: cz });
  check('stem', word(), 'Heal!');
  out['stem.oldRayMissed'] = GH.rayBall(p.eyePos, p.forward, { x: f2.x + 0.5, y: f2.low - 0.4, z: cz }, 0.95) === Infinity;
  p.lookAt({ x: f2.x + 0.5 + 0.75, y: Sg.g + 4, z: cz - 0.75 }); check('leaves', word(), 'Heal!'); // (a leaf: off the stem's middle)
  p.lookAt({ x: f2.x + 0.5 - 2, y: Sg.g + 1, z: cz + 9 }); check('ground', word(), null); // (the grass behind you: nothing)
  at('snugbun', Sg.flowers[0].x + 0.5 - 2.5, Sg.g + 1, cz); p.lookAt({ x: Sg.flowers[0].x + 0.5, y: Sg.g + 1.2, z: cz + 0.6 }); check('firstFlower', word(), 'Heal!');

  // two things side by side: the one closer to the look wins, and it stays the same while the look stays
  const a = A.aimBall({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }, { x: 0.6, y: 0, z: 5 }, 0.3, 12), b = A.aimBall({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }, { x: -0.75, y: 0, z: 5 }, 0.3, 12);
  const picks = new Set(Array.from({ length: 20 }, () => A.pickOffer([{ word: 'B', ...b }, { word: 'A', ...a }, { word: 'Echo!', t: 0, off: 0, anywhere: true }])?.word));
  check('twoThings', [...picks].join(), 'A');
  check('slackFar', A.slackAt(A.AIM.close + 0.1), 0);
  return { problems, out };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { problems, out } = await runAim();
  for (const [k, v] of Object.entries(out)) console.log(k.padEnd(22), JSON.stringify(v));
  if (problems.length) { console.log('PROBLEMS:\n' + problems.join('\n')); process.exit(1); }
  console.log('ok');
}
