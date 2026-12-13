// Live battle for two in Wobbleland (owner 2026-12-11, plans/live-battle.md), pure rules: no scene, no DOM, Node-runnable.
// ONE side of the battle: MY creatures. Each computer owns only its own side (its HP, timers, where it stands), so two computers never
// disagree about a number:
//   - my moves become messages (`out`) the moment they start: a shot, a rush, a big blast, a cloud;
//   - the friend's messages (`receive`) are played here against MY creature where it really stands (a shot flies, a rush sweeps its line,
//     a blast checks its ring), in fixed 1/120 s steps (the same at 60 and 20 fps); a hit takes MY HP (battle.js's sum, arena/core.js
//     damage) and is answered (`h`: how much, Super!, Dodged!, Blocked!);
//   - my Dodge counts exactly when I pressed it, on my own screen.
// The moves, kinds, icons, buttons and numbers are the scribble fight's (scribblefight.js KIND_NUMBERS, LIVE): the same game, a friend
// instead of the Scribble's monsters. ScribbleFight's button rules (buttonsOf / nextMove / pad) are borrowed as they are.
import { damage } from './arena/core.js';
import { LIVE } from './arena/live.js';
import { KIND_NUMBERS, FIGHT, liveShape, squadOf, ScribbleFight, STEP } from './scribblefight.js';
import { statsFor, SPECIES } from './species.js';

export const LB = {
  R: 12, Rmax: 18,       // the ring's radius round the two of you (wider when you start further apart, at most Rmax)
  level: 50,             // (guess) everyone fights at the same level: the parent's stronger team does not decide it
  hp: 3,                 // (guess) x a creature's HP, so a battle lasts a minute or three (tests/livebattlebots.mjs)
  lead: 1,             // (guess) shots aim at where the friend will be, half-way: keep moving sideways and most miss
  shotRange: 22,         // a shot flies this far (the ring is about 24 across; the scribble fight's 13 was for a smaller fight)
  r: 0.75,               // a creature's body (as in the scribble fight)
  sleep: 1.2,            // (guess) a Sleepy cloud: asleep this long (2.6 against monsters: a sleeping child just stands there)
  slow: 0.45,            // a Slow cloud: walking x this while in it
  stun: 1.0,             // a hit that bounced off a Tough brace stops its thrower this long
  swapWait: 1.0,         // seconds between two swaps (no swapping to dodge everything)
  swapSafe: 0.35,        // a creature that just came out cannot be hit this long
  count: 3,              // "3, 2, 1, Fight!"
  time: 240,             // (guess) time's up after 4 minutes: the one with more HP left (all three together) wins
  shrinkAt: 120, shrinkTo: 4, shrink: 0.12, // (guess) after 2 minutes the ring closes in (0.12 blocks a second, to 4): no battle stalls
  send: 0.2,             // my state to the friend this often (and at once when a blast starts or ends)
};

const len2 = (x, z) => Math.hypot(x, z);
const waitOf = kind => KIND_NUMBERS[kind]?.wait ?? LIVE.cool[kind] ?? 1;

// Your three for a live battle: copies (never your real creatures), all at LB.level.
export function squadFor(party) { return squadOf(party).map(c => ({ ...c, level: LB.level })); }

// The ring round two players standing at a and b ({ x, y, z }).
export function ringOf(a, b) {
  const d = len2(a.x - b.x, a.z - b.z);
  return { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y), z: (a.z + b.z) / 2, R: Math.min(LB.Rmax, Math.max(LB.R, d / 2 + 4)) };
}

// The ring's radius `t` s after "Fight!" (it closes in after LB.shrinkAt: two careful players or two healers are pushed together).
export function ringR(ring, t) { return t <= LB.shrinkAt ? ring.R : Math.max(Math.min(ring.R, LB.shrinkTo), ring.R - (t - LB.shrinkAt) * LB.shrink * ring.R / LB.R); }

// Where a creature at `me` aims at a friend at `foe` (with velocity foe.vx / vz): `LB.lead` of the way to where it will be when the shot
// gets there. -> a unit direction [dx, dy, dz]
export function aimAt(me, foe, speed = LIVE.shotSpeed) {
  if (!foe) return null;
  let tx = foe.x, tz = foe.z;
  const d0 = len2(tx - me.x, tz - me.z), t = d0 / speed;
  tx += (foe.vx || 0) * t * LB.lead; tz += (foe.vz || 0) * t * LB.lead;
  const d = len2(tx - me.x, tz - me.z) || 1;
  return [(tx - me.x) / d, (foe.y - me.y) / d, (tz - me.z) / d];
}

export class LiveSide {
  // opts: { squad: [creature] (squadFor), ground (scribblefight.js groundOf or a stand-in with solid(x, y, z)), lead?: index }
  constructor(opts) {
    this.g = opts.ground;
    this.squad = opts.squad.map(c => { const max = Math.round(statsFor(c).maxHp * LB.hp); return { c, hp: max, max }; });
    this.lead = Math.max(0, Math.min(this.squad.length - 1, opts.lead ?? 0));
    this.t = { safe: 0, buff: 0, guard: 0, brace: 0, speed: 0, slow: 0, sleep: 0, stun: 0, swap: 0 };
    this.cd = [0, 0, 0, 0, 0]; this.cdMax = [LIVE.dodge.cool, 1, 1, 1, 1];
    this.usedAt = [0, -1e9, -1e9, -1e9, -1e9]; this.held = [0, 0, 0];
    this.charge = { slot: -1, t: 0 };
    this.moves = this.squad[this.lead].c.moves.map(liveShape);
    this.dash = null; this.healing = null;
    this.threats = [];   // the friend's attacks, played against me: shots, rushes, clouds
    this.ghosts = [];    // my own shots, only a look (they stop at the friend as I see them)
    this.out = []; this.events = [];
    this.shove = { x: 0, z: 0 };   // how far my body must move now (dodge, rush, a knock): the game moves the player through its collision
    this.acc = 0; this.clock = 0; this.nextId = 1; this.lost = false; this.pendingSwap = null;
    this.stats = { dealt: 0, taken: 0, dodged: 0, blocked: 0, hits: 0, swaps: 0, dodges: 0, moves: 0 };
  }
  get me() { return this.squad[this.lead]; }
  // how much of my team's HP is left, 0..1 (time's up: the bigger share wins)
  share() { return this.squad.reduce((a, q) => a + q.hp / q.max, 0) / this.squad.length; }
  get alive() { return this.me.hp > 0; }
  // what the friend's computer needs to work out my hit on it (attack, level, power up)
  src() { const c = this.me.c; return { s: c.species, l: c.level, a: this.t.buff > 0 ? KIND_NUMBERS.buff.atk : 1 }; }
  // I am winding up: charging a big blast, sitting down to heal, asleep. A Rush or a big blast now hits me x its timed strength.
  get winding() { return this.charge.slot > 0 || !!this.healing || this.t.sleep > 0; }
  // the player cannot move now (healing, asleep, stunned)
  get frozen() { return !!this.healing || this.t.sleep > 0 || this.t.stun > 0; }
  // walking speed x this (a Slow cloud, Speed up, charging a blast)
  get pace() { return (this.t.slow > 0 ? LB.slow : 1) * (this.t.speed > 0 ? KIND_NUMBERS.speed.mult : 1) * (this.charge.slot > 0 ? 0.55 : 1); }
  emit(e) { this.events.push(e); }
  send(m) { this.out.push(m); }

  // ---------------------------------------------------------------- the three buttons (ScribbleFight's own rules)
  buttonsOf() { return ScribbleFight.prototype.buttonsOf.call(this); }
  nextMove(b) { return ScribbleFight.prototype.nextMove.call(this, b); }
  pad() { return ScribbleFight.prototype.pad.call(this); }
  canAct() { return !this.lost && this.alive && !this.frozen && !this.dash; }
  // ctx = { me: { x, y, z, heading }, foe: { x, y, z, vx, vz } | null (the friend as I see them), stick: { mx, mz } (world) }
  push(b, ctx) {
    if (b === 0) return this.dodge(ctx);
    const i = this.nextMove(b);
    if (!i || this.cd[i] > 0 || !this.canAct()) return;
    const s = this.moves[i - 1];
    this.held[b] = i;
    if (s.kind === 'burst') { this.charge = { slot: i, t: 0 }; this.sendState(); return; } // (the friend sees the ring grow from now: step out)
    this.use(i, 0, 0, ctx);
  }
  lift(b, ctx) {
    const i = this.held[b]; this.held[b] = 0;
    if (i && this.charge.slot === i) this.release(ctx);
  }
  release(ctx) {
    const i = this.charge.slot, held = this.charge.t, k = Math.min(1, held / LIVE.charge);
    this.charge = { slot: -1, t: 0 };
    this.use(i, k, held, ctx);
    this.sendState();
  }
  dodge(ctx) {
    if (this.cd[0] > 0 || this.dash || this.lost || this.t.sleep > 0 || this.t.stun > 0) return;
    if (this.healing) { this.healing = null; this.emit({ kind: 'healSpoilt' }); }
    if (this.charge.slot > 0) { this.charge = { slot: -1, t: 0 }; this.sendState(); }
    let { mx: dx, mz: dz } = ctx.stick || { mx: 0, mz: 0 };
    if (Math.hypot(dx, dz) < 0.1) { const h = ctx.me.heading ?? 0; dx = -Math.sin(h); dz = -Math.cos(h); } // no stick: hop back
    const d = Math.hypot(dx, dz);
    this.dash = { x: dx / d, z: dz / d, t: LIVE.dodge.time, speed: LIVE.dodge.speed };
    this.t.safe = Math.max(this.t.safe, LIVE.dodge.safe);
    this.cd[0] = LIVE.dodge.cool; this.stats.dodges++;
    this.emit({ kind: 'dodge' });
  }
  use(slot, charge, held, ctx) {
    const s = this.moves[slot - 1], K = KIND_NUMBERS[s.kind] || {}, me = ctx.me, cool = waitOf(s.kind);
    this.usedAt[slot] = this.clock; this.stats.moves++;
    this.cd[slot] = s.kind === 'burst' && K.fromPress ? Math.max(0.2, cool - held) : cool; this.cdMax[slot] = cool;
    const h = me.heading ?? 0, aim = aimAt(me, ctx.foe) || [Math.sin(h), 0, Math.cos(h)];
    const base = { t: 'a', n: this.nextId++, src: this.src(), p: s.power, ty: s.type, k: s.kind };
    this.emit({ kind: 'move', s });
    const y = me.y + FIGHT.chest;
    if (s.kind === 'bolt' || s.kind === 'volley') {
      const n = s.kind === 'bolt' ? 1 : K.bits, shots = [];
      for (let i = 0; i < n; i++) {
        const turn = s.kind === 'bolt' ? 0 : (i - (n - 1) / 2) * K.spread, c = Math.cos(turn), sn = Math.sin(turn);
        const d = [aim[0] * c + aim[2] * sn, aim[1], aim[2] * c - aim[0] * sn];
        shots.push({ o: [me.x, y, me.z], d, delay: s.kind === 'bolt' ? 0 : i * 0.09 });
      }
      this.send({ ...base, m: K.hit, shots });
      for (const sh of shots) this.ghosts.push({ id: base.n, x: sh.o[0], y: sh.o[1], z: sh.o[2], dx: sh.d[0], dy: sh.d[1], dz: sh.d[2], left: LB.shotRange, delay: sh.delay, type: s.type });
    } else if (s.kind === 'dash') {
      const R0 = KIND_NUMBERS.dash, f = ctx.foe, far = f ? len2(f.x - me.x, f.z - me.z) : 0;
      const reach = f ? Math.max(R0.min, Math.min(R0.max, far + R0.past)) : R0.min; // (through the friend and out behind them)
      const dx = aim[0], dz = aim[2], k = Math.hypot(dx, dz) || 1;
      this.dash = { x: dx / k, z: dz / k, t: reach / R0.speed, speed: R0.speed, rush: true };
      this.t.safe = Math.max(this.t.safe, R0.safe);
      this.send({ ...base, o: [me.x, me.y, me.z], d: [dx / k, dz / k], len: reach, speed: R0.speed });
      if (s.recoil) { const n = Math.min(this.me.hp - 1, Math.max(1, Math.round(this.me.max / LB.hp * 0.06))); if (n > 0) this.hurt(n); } // (a recoil never knocks out: as in the scribble fight)
    } else if (s.kind === 'burst') {
      const B = KIND_NUMBERS.burst, r = B.r0 + (B.r1 - B.r0) * charge, m = B.m0 + (B.hit - B.m0) * charge ** B.pow;
      this.send({ ...base, o: [me.x, me.y, me.z], r, m, full: charge >= 1 });
      this.emit({ kind: 'burst', type: s.type, x: me.x, y: me.y, z: me.z, r, full: charge >= 1 });
    } else if (s.kind === 'heal') { this.healing = { t: KIND_NUMBERS.heal.time }; this.emit({ kind: 'resting' }); this.sendState(); }
    else if (s.kind === 'buff') {
      if (s.stat === 'def') { this.t.guard = KIND_NUMBERS.tough.time; this.t.brace = KIND_NUMBERS.tough.brace; } else this.t.buff = KIND_NUMBERS.buff.time;
      this.emit({ kind: 'buff', def: s.stat === 'def' }); this.sendState();
    } else if (s.kind === 'speed') { this.t.speed = KIND_NUMBERS.speed.time; this.emit({ kind: 'speedUp' }); }
    else if (s.kind === 'cloud' || s.kind === 'sleep') {
      const f = ctx.foe, x = f ? f.x : me.x + Math.sin(h) * 5, z = f ? f.z : me.z + Math.cos(h) * 5;
      const c = { x, y: f ? f.y : me.y, z, r: 2.3, time: s.kind === 'sleep' ? 2.2 : 5, sleep: s.kind === 'sleep' };
      this.send({ ...base, ...c });
      this.emit({ kind: 'cloud', type: s.type, ...c });
    }
  }
  // Swap to creature i (the game's Swap / 1 2 3, or by itself after a faint). -> true when it changed
  swapTo(i, auto = false) {
    const m = this.squad[i];
    if (!m || i === this.lead || m.hp <= 0 || this.lost || (!auto && this.t.swap > 0)) return false;
    this.lead = i; this.t.swap = LB.swapWait; this.t.safe = Math.max(this.t.safe, LB.swapSafe); this.stats.swaps++;
    this.dash = null; this.healing = null; this.charge = { slot: -1, t: 0 }; this.held = [0, 0, 0];
    this.t.buff = this.t.guard = this.t.brace = this.t.speed = 0;
    this.usedAt = [0, -1e9, -1e9, -1e9, -1e9];
    this.moves = m.c.moves.map(liveShape);
    this.cd = this.cd.map((c, k) => (k ? 0 : c));
    this.emit({ kind: 'swap', i, auto });
    this.sendState();
    return true;
  }
  canSwap(i) { const m = this.squad[i]; return !!m && i !== this.lead && m.hp > 0 && !this.lost && this.t.swap <= 0; }

  // ---------------------------------------------------------------- the friend's messages
  // `late` = seconds since my last step when it arrived: it starts exactly then, whatever my frame rate (a slow computer would
  // otherwise start the friend's shots up to a frame late and its creature would be missed more)
  receive(m, late = 0) {
    const from = this.clock + this.acc + Math.max(0, late);
    if (m.t === 'a') {
      if (m.k === 'bolt' || m.k === 'volley') for (const sh of m.shots || []) this.threats.push({ kind: 'shot', id: m.n, src: m.src, p: m.p, ty: m.ty, k: m.k, m: m.m, x: sh.o[0], y: sh.o[1], z: sh.o[2], dx: sh.d[0], dy: sh.d[1], dz: sh.d[2], left: LB.shotRange, delay: sh.delay || 0, from });
      else if (m.k === 'dash') this.threats.push({ kind: 'rush', id: m.n, src: m.src, p: m.p, ty: m.ty, x: m.o[0], y: m.o[1], z: m.o[2], dx: m.d[0], dz: m.d[1], left: m.len, speed: m.speed, from });
      else if (m.k === 'burst') this.threats.push({ kind: 'blast', m, from });
      else if (m.k === 'cloud' || m.k === 'sleep') this.threats.push({ kind: 'cloud', id: m.n, ty: m.ty, x: m.x, y: m.y, z: m.z, r: m.r, left: m.time, sleep: !!m.sleep, done: false, from });
    } else if (m.t === 'h') { // what my attack did, as the friend's computer saw it
      if (m.b) { this.t.stun = LB.stun; this.charge = { slot: -1, t: 0 }; this.dash = null; this.emit({ kind: 'stunned' }); }
      if (m.amt) { this.stats.dealt += m.amt; this.stats.hits++; }
      this.ghosts = this.ghosts.filter(g => g.id !== m.n || m.k !== 'bolt'); // (a hit shot is gone)
      this.emit({ kind: 'dealt', amt: m.amt || 0, eff: m.eff || 1, dodged: !!m.d, blocked: !!m.b, ko: !!m.ko });
    }
  }
  // a big blast: everything inside its ring now (the moment it arrives) is hit
  blastAt(m) {
    const me = this.at;
    if (!me) return;
    if (len2(me.x - m.o[0], me.z - m.o[2]) < m.r + LB.r * 0.5 && Math.abs(me.y - m.o[1]) < 2.5) {
      const wound = this.winding;
      const amt = this.hitMe({ ...m, id: m.n }, m.m);
      if (wound && amt > 0 && m.full) this.interrupt(me.x - m.o[0], me.z - m.o[2]);
    }
  }
  // caught winding up: my charge and heal are stopped and I am knocked away
  interrupt(dx, dz) {
    const d = len2(dx, dz) || 1;
    this.charge = { slot: -1, t: 0 }; this.healing = null; this.t.sleep = 0;
    this.shove.x += dx / d * KIND_NUMBERS.dash.knock; this.shove.z += dz / d * KIND_NUMBERS.dash.knock;
    this.emit({ kind: 'interrupt' }); this.sendState();
  }
  // a hit on my creature from attack m (x mult). -> the HP it took (0 = dodged / blocked)
  hitMe(m, mult = 1) {
    if (this.lost || !this.alive) return 0;
    if (this.t.safe > 0) { this.stats.dodged++; this.emit({ kind: 'dodged' }); this.send({ t: 'h', n: m.id, k: m.k, d: 1 }); return 0; }
    if (this.t.brace > 0) { this.stats.blocked++; this.emit({ kind: 'braced' }); this.send({ t: 'h', n: m.id, k: m.k, b: 1 }); return 0; }
    if (this.healing) { this.healing = null; this.emit({ kind: 'healSpoilt' }); }
    if (this.t.buff > 0) { this.t.buff = 0; this.emit({ kind: 'buffLost' }); }
    const atk = { species: m.src.s, level: m.src.l, atkUp: m.src.a || 1 };
    if (!SPECIES[atk.species]) return 0;
    const def = { species: this.me.c.species, level: this.me.c.level, defUp: this.t.guard > 0 ? KIND_NUMBERS.tough.def : 1 };
    const { amount, eff } = damage(atk, def, m.p || 0, m.ty, mult);
    const ko = this.hurt(amount, eff);
    this.send({ t: 'h', n: m.id, k: m.k, amt: amount, eff, ko: ko ? 1 : 0 });
    return amount;
  }
  hurt(amount, eff = 1) {
    const me = this.me;
    me.hp = Math.max(0, me.hp - amount);
    this.stats.taken += amount;
    this.emit({ kind: 'hit', amount, eff });
    if (me.hp > 0) return false;
    this.emit({ kind: 'faint', i: this.lead });
    this.charge = { slot: -1, t: 0 }; this.healing = null; this.dash = null;
    const next = this.squad.findIndex(q => q.hp > 0);
    if (next >= 0) this.pendingSwap = next;
    else { this.lost = true; this.emit({ kind: 'out' }); this.send({ t: 'out' }); }
    this.sendState();
    return true;
  }
  // ---------------------------------------------------------------- time
  // ctx: as push (me = where my creature stands now). Any dt: runs the fixed steps.
  step(dt, ctx) {
    this.at = ctx.me;
    this.acc += dt;
    let n = 0;
    while (this.acc >= STEP - 1e-9 && n++ < 240) { this.acc -= STEP; this.oneStep(STEP, ctx); }
    if (this.acc > STEP) this.acc = 0;
    this.sendT = (this.sendT ?? 0) - dt;
    if (this.sendT <= 0) this.sendState();
  }
  oneStep(dt, ctx) {
    if (this.pendingSwap != null) { const i = this.pendingSwap; this.pendingSwap = null; this.swapTo(i, true); }
    this.clock += dt;
    for (const k in this.t) this.t[k] = Math.max(0, this.t[k] - dt);
    for (let i = 0; i < 5; i++) this.cd[i] = Math.max(0, this.cd[i] - dt);
    if (this.charge.slot > 0) { this.charge.t += dt; if (this.charge.t >= LIVE.charge) { this.held = this.held.map(h => (h === this.charge.slot ? 0 : h)); this.release(ctx); } }
    if (this.healing && (this.healing.t -= dt) <= 0) {
      this.healing = null;
      const me = this.me, n = Math.min(me.max - me.hp, Math.round(me.max * KIND_NUMBERS.heal.amount));
      me.hp += n; this.emit({ kind: 'heal', amount: n }); this.sendState();
    }
    if (this.dash) {
      const d = this.dash, st = d.speed * dt;
      this.shove.x += d.x * st; this.shove.z += d.z * st;
      if ((d.t -= dt) <= 0) this.dash = null;
    }
    // the friend's attacks against me, where I stand
    const me = ctx.me, ret = [];
    for (const th of this.threats) {
      if (th.from > this.clock + 1e-9) { ret.push(th); continue; } // (not here yet: it arrived later in this frame)
      if (th.kind === 'blast') { this.blastAt(th.m); continue; }
      if (th.kind === 'shot') {
        if (th.delay > 0) { th.delay -= dt; ret.push(th); continue; }
        const st = LIVE.shotSpeed * dt;
        th.x += th.dx * st; th.y += th.dy * st; th.z += th.dz * st; th.left -= st;
        if (this.g.solid(th.x, th.y, th.z)) { this.emit({ kind: 'blocked', x: th.x, y: th.y, z: th.z, type: th.ty }); continue; }
        if (th.left <= 0) continue;
        if (len2(me.x - th.x, me.z - th.z) < LB.r + 0.2 && Math.abs(me.y + FIGHT.chest - th.y) < 1.3) { this.hitMe(th, th.m); continue; }
        ret.push(th);
      } else if (th.kind === 'rush') {
        const st = Math.min(th.left, th.speed * dt);
        th.x += th.dx * st; th.z += th.dz * st; th.left -= st;
        if (len2(me.x - th.x, me.z - th.z) < LB.r * 2 + 0.2 && Math.abs(me.y - th.y) < 1.6) {
          const wound = this.winding, R0 = KIND_NUMBERS.dash;
          const amt = this.hitMe({ ...th, k: 'dash' }, wound ? R0.hit : R0.plain);
          if (amt > 0 && wound) this.interrupt(th.dx, th.dz);
          continue;
        }
        if (th.left > 0) ret.push(th);
      } else if (th.kind === 'cloud') {
        th.left -= dt;
        if (len2(me.x - th.x, me.z - th.z) <= th.r && Math.abs(me.y - th.y) <= 3) {
          if (th.sleep) { if (!th.done) { th.done = true; if (this.t.safe <= 0 && this.t.brace <= 0) { this.t.sleep = LB.sleep; this.charge = { slot: -1, t: 0 }; this.emit({ kind: 'asleep' }); this.sendState(); } } }
          else if (this.t.slow <= 0.05) { this.t.slow = 0.2; this.emit({ kind: 'slowed' }); } else this.t.slow = 0.2;
        }
        if (th.left > 0) ret.push(th);
      }
    }
    this.threats = ret;
    // my own shots (a look only): they stop at the friend as I see them, or in a wall
    const f = ctx.foe, keep = [];
    for (const g of this.ghosts) {
      if (g.delay > 0) { g.delay -= dt; keep.push(g); continue; }
      const st = LIVE.shotSpeed * dt;
      g.x += g.dx * st; g.y += g.dy * st; g.z += g.dz * st; g.left -= st; g.live = true;
      if (this.g.solid(g.x, g.y, g.z)) { this.emit({ kind: 'blocked', x: g.x, y: g.y, z: g.z, type: g.type }); continue; }
      if (g.left <= 0) continue;
      if (f && len2(f.x - g.x, f.z - g.z) < LB.r + 0.2 && Math.abs(f.y + FIGHT.chest - g.y) < 1.3) continue;
      keep.push(g);
    }
    this.ghosts = keep;
  }
  // what the friend sees of me: HP shares, who leads, a blast's charge, rings
  state() {
    return { t: 'st', hp: this.squad.map(q => Math.round(q.hp / q.max * 100) / 100), sp: this.squad.map(q => q.c.species), lead: this.lead,
      ch: this.charge.slot > 0 ? Math.round(Math.min(1, this.charge.t / LIVE.charge) * 100) / 100 : -1,
      heal: this.healing ? 1 : 0, brace: this.t.brace > 0 ? 1 : 0, buff: this.t.buff > 0 ? 1 : 0, sleep: this.t.sleep > 0 ? 1 : 0, slow: this.t.slow > 0 ? 1 : 0, lost: this.lost ? 1 : 0 };
  }
  sendState() { this.sendT = LB.send; this.out.push(this.state()); }
  info() {
    return { lead: this.lead, hp: this.squad.map(q => q.hp), max: this.squad.map(q => q.max), lost: this.lost, charge: this.charge.slot > 0 ? this.charge.t : 0,
      healing: !!this.healing, threats: this.threats.length, ghosts: this.ghosts.length, t: { ...this.t }, stats: { ...this.stats } };
  }
}

// the blast ring's radius for a charge k (0..1)
// Time's up: who won, from both shares (0..1). 1 = a, -1 = b, 0 = a draw (closer than LB.tie).
export function timeUp(a, b) { return Math.abs(a - b) < LB.tie ? 0 : a > b ? 1 : -1; }
LB.tie = 0.02;

export const blastR = k => { const B = KIND_NUMBERS.burst; return B.r0 + (B.r1 - B.r0) * Math.max(0, Math.min(1, k)); };
