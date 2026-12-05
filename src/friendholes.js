// Chapter 3, owner 2026-12-05 ("share the dug holes with the friend too"): a hole a friend digs in Wobbleland's ground (Dig, earthworks.js
// `ground`: one block deep, it fills in once the digger is away) is a hole on your screen too, so a digger can hide in it in hide and seek
// and you can drop into it. Each player sends the ground holes they have now in play together's `state` (`holes`: [[x, y, z]], at most
// 24; multiplayer.js); everybody draws the union of their friends' holes with live blocks (never saved, never an edit). A hole fills in
// on your screen when the digger's fills in, when they leave the place or the game; never while you stand in it (LiveCells waits).
// Pure (no THREE, no DOM): `holesOf` and `HoleSync`; drawn by selfpieces.js `FriendHoles`.
export const HOLES = { most: 24 };

// the holes to send for the player (only the plain ground holes: the trials' own digs stay each player's own game)
export function holesOf(game) {
  try { // (never throws: a throw here would stop your state messages and the friend would think you left)
    const h = game.world?.trials?.earth?.groundHoles?.();
    return h && h.length ? h.slice(-HOLES.most) : undefined;
  } catch { return undefined; }
}

// The friends' holes on this screen. step(want, io) with want = [[x, y, z]] (every friend here), io = { get, set, ok(x, y, z) (a cell that
// may be opened: natural soft ground's top), mine(x, y, z) (a hole of your own there) } -> how many cells changed.
export class HoleSync {
  constructor() { this.applied = new Map(); } // 'x,y,z' -> [x, y, z, the block it was]
  step(want, io) {
    let n = 0;
    const keys = new Set();
    for (const [x, y, z] of want) {
      const k = `${x},${y},${z}`;
      keys.add(k);
      if (this.applied.has(k) || !io.ok(x, y, z)) continue;
      this.applied.set(k, [x, y, z, io.get(x, y, z)]); io.set(x, y, z, 0); n++;
    }
    for (const [k, [x, y, z, id]] of [...this.applied]) {
      if (keys.has(k)) continue;
      this.applied.delete(k);
      if (!io.mine(x, y, z)) { io.set(x, y, z, id); n++; } // (you dug it too meanwhile: yours now, your own rule fills it)
    }
    return n;
  }
  get size() { return this.applied.size; }
  // everything back (leaving the place)
  clear(io) { for (const [x, y, z, id] of this.applied.values()) if (!io.mine(x, y, z)) io.set(x, y, z, id); this.applied.clear(); }
}
