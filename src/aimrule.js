// Owner 2026-12-05 (Wobbleland's big button; plans/chapter3-abilities-build.md section 9, "Owner 2026-12-05 fixes"), pure, no imports:
// THE AIM RULE. "The rule should be a bit more generic, because the actual game will be bigger than this one thing."
//   1. Aim at the thing you SEE: a thing drawn as a model (a sunflower, a float stone, a clock, a grumpy goat, a bean) is aimed at with a
//      little slack round it (aim assist): a look that passes within `slackAt(t)` of it counts, the slack growing a little with the
//      distance t; a look that hits it exactly always counts. Slack only within `AIM.close`: far away only an exact hit counts.
//   2. The big button picks ONE offer. Every live piece may offer something ({ word, t, off, anywhere }): a THING offer (an ability
//      acting on the thing in front of you: Lift!, Heal!, Grow!, Rewind!, Charm!, Dig!, Burn!, Zap!...) always beats an ANYWHERE offer
//      (an ability that needs no thing: Echo!). So far away, or looking elsewhere, Echo stays; close to the stone and roughly at it, Lift!.
//      Among thing offers the one closest to your look wins (the smallest angle off / t; exact hits = 0, in the pieces' order as before),
//      so two things side by side never flicker: the nearer to your look wins, and only a look that moves past the half-way swaps them.
//   The same rule serves a press (E, a click, the action button) and a tap on the screen (a ray from the camera).
export const AIM = { slack: 0.3, grow: 0.06, most: 0.75, close: 12 };
// how far off a thing the look may pass and still count, t along the look
export const slackAt = t => (t > AIM.close ? 0 : Math.min(AIM.most, AIM.slack + AIM.grow * Math.max(0, t)));

// A look (eye, dir: unit) against a ball (c, r), with the slack. -> { t, off } (t: along the look to it; off: how far the look misses
// the ball, 0 = a hit) or null (behind you, beyond reach, or too far off)
export function aimBall(eye, dir, c, r, reach = Infinity, slack = slackAt) {
  const ox = c.x - eye.x, oy = c.y - eye.y, oz = c.z - eye.z, along = ox * dir.x + oy * dir.y + oz * dir.z, o2 = ox * ox + oy * oy + oz * oz;
  if (o2 <= r * r) return { t: 0, off: 0 }; // (inside it)
  if (along <= 0) return null;
  const d2 = Math.max(0, o2 - along * along), miss = Math.sqrt(d2) - r;
  if (miss <= 0) { const t = Math.max(0, along - Math.sqrt(r * r - d2)); return t <= reach ? { t, off: 0 } : null; }
  return along <= reach && miss <= slack(along) ? { t: along, off: miss } : null;
}
// A look against a rod from a to b of radius r (a stem): the nearest points of the look and the rod. -> { t, off } or null
export function aimRod(eye, dir, a, b, r, reach = Infinity, slack = slackAt) {
  const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, L2 = ux * ux + uy * uy + uz * uz || 1e-9;
  const wx = eye.x - a.x, wy = eye.y - a.y, wz = eye.z - a.z;
  const dd = dir.x * ux + dir.y * uy + dir.z * uz, dw = dir.x * wx + dir.y * wy + dir.z * wz, uw = ux * wx + uy * wy + uz * wz;
  const den = L2 - dd * dd; // (dir is unit)
  let s = den > 1e-9 ? (uw - dd * dw) / den : 0; s = Math.max(0, Math.min(1, s)); // (along the rod)
  const p = { x: a.x + ux * s, y: a.y + uy * s, z: a.z + uz * s };
  // then the look's nearest point to that point of the rod, and the ball of radius r there
  return aimBall(eye, dir, p, r, reach, slack);
}
// the better of several aims (the smaller angle, then the nearer)
export const angleOf = h => (h.off ? h.off / Math.max(h.t, 0.5) : 0);
export function bestAim(...hits) {
  let best = null;
  for (const h of hits) if (h && (!best || angleOf(h) < angleOf(best) - 1e-9 || (Math.abs(angleOf(h) - angleOf(best)) <= 1e-9 && h.t < best.t))) best = h;
  return best;
}
// The big button's pick among the pieces' offers (in the pieces' order; null entries skipped). -> the winning offer or null
export function pickOffer(offers) {
  let best = null;
  for (const o of offers) {
    if (!o || !o.word) continue;
    if (!best) { best = o; continue; }
    if (o.anywhere) continue; // (an anywhere offer never beats one already chosen)
    if (best.anywhere) { best = o; continue; } // (a thing beats anywhere)
    if (angleOf(o) < angleOf(best) - 1e-9) best = o; // (closer to your look; a tie keeps the pieces' order)
  }
  return best;
}
