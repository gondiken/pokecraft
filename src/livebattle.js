// Live battle for two in Wobbleland (owner 2026-12-11, plans/live-battle.md): a game for two (friendgames.js) where both fight AS their
// creatures with the scribble fight's three buttons, in a ring round the two of them. In Wobbleland the friend menu's ⚔️ Battle is this
// (swapui.js); everywhere else it stays the turn-based duel.
//   Jump = Dodge (Space), Attack (Q, a click, the round action button), Special (E, the Place button), Swap (F, 1 2 3, a tap on a card).
// The rules are livebattlerules.js (pure): each computer owns only its own creatures, the friend's attacks are played against mine here,
// and the hits go back as `h`. You move with the game's own body (being.js: walk, swim, climb as your creature); the ring is the fence.
// Nothing is saved, sent to the server or changed in the world.
import * as THREE from 'three';
import { FriendGame, addFriendGame } from './friendgames.js';
import { LB, LiveSide, squadFor, ringOf, ringR, blastR, timeUp } from './livebattlerules.js';
import { groundOf, FIGHT } from './scribblefight.js';
import { LIVE } from './arena/live.js';
import { SPECIES, TYPE_COLORS } from './species.js';
import { sound } from './sound.js';

const typeHex = t => parseInt((TYPE_COLORS[t] || '#cccccc').match(/#([0-9a-f]{6})/i)?.[1] ?? 'cccccc', 16);
const typeCss = t => `#${typeHex(t).toString(16).padStart(6, '0')}`;
const SLOT_IDS = ['btn-jump', 'btn-act', 'btn-place'];
const KEYS = { Space: 0, KeyQ: 1, KeyE: 2 };
const KEY_NAMES = ['Space', 'Q', 'E'];
const clock = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
// the drawn icons of the move kinds (the same pictures as the scribble fight's buttons, scribble.js KIND_SVG)
const L = 'fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
const KIND_SVG = {
  bolt: `<circle cx="31" cy="24" r="9" fill="#fff"/><path ${L} d="M5 17h13M3 24h14M5 31h13"/>`,
  volley: `<circle cx="34" cy="11" r="5.5" fill="#fff"/><circle cx="38" cy="24" r="5.5" fill="#fff"/><circle cx="34" cy="37" r="5.5" fill="#fff"/><path ${L} stroke-width="3" d="M6 24L25 13M6 24h24M6 24l19 11"/>`,
  burst: `<circle cx="24" cy="24" r="5" fill="#fff"/><circle cx="24" cy="24" r="12" ${L}/><circle cx="24" cy="24" r="20" ${L} stroke-dasharray="5 5"/>`,
  dash: `<path ${L} stroke-width="5" d="M9 10l14 14L9 38M25 10l14 14-14 14"/>`,
  heal: `<path ${L} stroke-width="8" d="M24 8v32M8 24h32"/>`,
  buff: `<path ${L} stroke-width="6" d="M10 24L24 9l14 15M24 10v30"/>`,
  tough: `<path ${L} d="M24 5l15 6v12c0 10-7 17-15 20C16 40 9 33 9 23V11z"/><path ${L} d="M24 13v22"/>`,
  cloud: `<path ${L} d="M13 32h22a7 7 0 0 0 0-14 10 10 0 0 0-19-3 8 8 0 0 0-3 17z"/><path ${L} stroke-width="3" d="M12 40c3-3 5 3 8 0s5 3 8 0 5 3 8 0"/>`,
  sleep: `<path ${L} d="M11 34h22a7 7 0 0 0 0-14 10 10 0 0 0-19-3 8 8 0 0 0-3 17z"/><path ${L} stroke-width="3" d="M33 4h8l-8 9h8"/>`,
  speed: `<path ${L} stroke-width="5" d="M24 10l14 14-14 14"/><path ${L} stroke-width="3.5" d="M4 14h14M8 24h14M4 34h14"/>`,
  dodge: `<path ${L} stroke-width="5" d="M8 34c6-14 14-20 26-20"/><path ${L} stroke-width="5" d="M28 8l8 6-6 8"/>`,
};
const KIND_WORD = { bolt: 'Shot', volley: 'Many shots', burst: 'Blast', dash: 'Rush', heal: 'Heal', buff: 'Power up', tough: 'Tough', cloud: 'Slow cloud', sleep: 'Sleepy cloud', speed: 'Speed up' };
const kindKey = m => (m.kind === 'buff' && m.stat === 'def' ? 'tough' : m.kind);
const svgOf = (k, px) => `<svg viewBox="0 0 48 48" width="${px}" height="${px}" style="display:block;margin:0 auto">${KIND_SVG[k] || ''}</svg>`;

const CSS = `
#lb-ui { position: fixed; inset: 0; pointer-events: none; z-index: 4; font-family: inherit; }
#lb-ui.hidden { display: none; }
#lb-ui .bar { position: absolute; left: 0; top: 0; width: 70px; height: 10px; background: #000a; border: 2px solid #fff; border-radius: 5px; }
#lb-ui .bar i { display: block; height: 100%; background: #5fe05f; border-radius: 2px; }
#lb-ui .bar.me { border-color: #ffd23a; }
#lb-ui .bar.low i { background: #ff5a3c; }
#lb-ui .bar b { position: absolute; left: 50%; bottom: 13px; transform: translateX(-50%); font-size: 11px; color: #fff; text-shadow: 0 1px 0 #000, 0 0 4px #000; white-space: nowrap; font-weight: normal; }
#lb-ui .float { position: absolute; transform: translate(-50%, -50%); font-size: 18px; color: #fff; text-shadow: 0 2px 0 #000, 0 0 6px #000; animation: lb-up .9s ease-out forwards; white-space: nowrap; }
#lb-ui .float.ouch { color: #ff7b6b; } #lb-ui .float.super { color: #ffe14a; font-size: 15px; } #lb-ui .float.miss { color: #cfe3ff; font-size: 14px; } #lb-ui .float.heal { color: #7dff8a; }
@keyframes lb-up { to { transform: translate(-50%, -150%); opacity: 0; } }
#lb-ui .word { position: absolute; left: 50%; top: 30%; transform: translate(-50%, -50%); font-size: 44px; color: #fff; text-shadow: 0 3px 0 #000, 0 0 10px #000; white-space: nowrap; transition: opacity .3s; }
#lb-ui .hint { position: absolute; left: 50%; top: 12%; transform: translateX(-50%); font-size: 14px; color: #fff; background: #0008; padding: 6px 12px; border-radius: 10px; white-space: nowrap; max-width: 92vw; overflow: hidden; text-overflow: ellipsis; }
#lb-ui .hint.hidden { display: none; }
#lb-ui .squad { position: absolute; top: calc(12px + env(safe-area-inset-top)); display: flex; flex-direction: column; gap: 6px; }
#lb-ui .squad.mine { left: calc(10px + env(safe-area-inset-left)); pointer-events: auto; }
#lb-ui .squad.theirs { right: calc(10px + env(safe-area-inset-right)); top: calc(56px + env(safe-area-inset-top)); }
#lb-ui .squad h4 { margin: 0; font-size: 11px; color: #fff; text-shadow: 0 1px 0 #000; font-weight: normal; }
#lb-ui .mate { --col: #fff; font: inherit; font-size: 11px; color: #fff; text-align: left; width: 140px; padding: 5px 8px 10px; border-radius: 10px; border: 3px solid var(--col); background: #1d2438cc; position: relative; touch-action: none; }
#lb-ui .theirs .mate { width: 110px; font-size: 10px; padding: 3px 6px 8px; }
#lb-ui .mate i { position: absolute; left: 6px; bottom: 4px; height: 5px; background: #5fe05f; border-radius: 3px; max-width: calc(100% - 12px); }
#lb-ui .mate.lead { box-shadow: 0 0 0 3px #fff; } #lb-ui .mate.out { opacity: .35; }
#lb-ui .moves { position: absolute; left: 50%; bottom: 18px; transform: translateX(-50%); display: flex; gap: 8px; }
body.touch #lb-ui .moves { display: none; }
#lb-ui .mv { --col: #e8eef7; position: relative; min-width: 120px; padding: 8px 10px 5px; border-radius: 12px; border: 3px solid var(--col); background: #1d2438d9; color: #fff; font-size: 14px; text-align: center; overflow: hidden; }
#lb-ui .mv small { display: block; opacity: .75; font-size: 11px; margin-top: 3px; }
#lb-ui .mv kbd { display: block; font: inherit; font-size: 9px; opacity: .6; margin-top: 3px; }
#lb-ui .mv .cd { position: absolute; left: 0; bottom: 0; height: 100%; background: #000a; }
#lb-ui .mv.on { background: color-mix(in srgb, var(--col) 55%, #1d2438); }
#lb-ui .mv b { display: block; line-height: 0; margin: 2px 0 3px; }
body.livebattle #hotbar, body.livebattle #cubes, body.livebattle #party-mini, body.livebattle #prompt, body.livebattle #need { display: none !important; }
#touch.lbfight #btn-down, #touch.lbfight #btn-ride { display: none !important; }
#touch.lbfight #btn-act { width: 124px !important; height: 124px !important; right: calc(126px + env(safe-area-inset-right)); bottom: 70px; }
#touch.lbfight #btn-jump { width: 96px !important; height: 96px !important; font-size: 19px !important; }
#touch.lbfight #btn-place { width: 92px !important; height: 92px !important; right: calc(22px + env(safe-area-inset-right)); bottom: 200px; }
#touch.lbfight #touch-buttons button .lb-ic { display: block; line-height: 0; }
#touch.lbfight #touch-buttons button .lb-w { display: block; font-size: 13px; line-height: 1.15; font-weight: bold; margin-top: 2px; }
#touch.lbfight #touch-buttons button { border-color: var(--lb-col, #fff) !important; }
#touch.lbfight #touch-buttons button.lb-on { background: rgba(255,255,255,.45) !important; }
`;

// the one battle that runs now (input listeners are attached once and act only while it fights)
let current = null;
const pressed = new Set();
function hookInput() {
  if (typeof document === 'undefined' || hookInput.done) return;
  hookInput.done = true;
  const fighting = () => !!current?.fighting;
  const active = () => fighting() && !current.game.ui?.asking && !current.game.ui?.panelOpen;
  document.addEventListener('keydown', e => {
    if (!fighting() || e.target instanceof HTMLInputElement || current.game.ui?.asking) return;
    if (!(e.code in KEYS)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat || !active()) return;
    pressed.add(e.code); current.push(KEYS[e.code]);
  }, true);
  document.addEventListener('keyup', e => { if (e.code in KEYS && pressed.has(e.code)) { pressed.delete(e.code); current?.lift(KEYS[e.code]); e.stopImmediatePropagation(); } }, true);
  document.addEventListener('mousedown', e => {
    if (!fighting() || document.pointerLockElement == null || current.game.ui?.asking) return;
    e.stopImmediatePropagation();
    if (e.button === 0 && active()) { pressed.add('mouse'); current.push(1); }
  }, true);
  document.addEventListener('mouseup', e => { if (e.button === 0 && pressed.has('mouse')) { pressed.delete('mouse'); current?.lift(1); e.stopImmediatePropagation(); } }, true);
  const hook = () => SLOT_IDS.forEach((id, slot) => {
    const el = document.getElementById(id);
    if (!el || el.dataset.livebattle) return;
    el.dataset.livebattle = '1';
    let mine = null, lastAt = -1e9;
    el.addEventListener('pointerdown', e => {
      if (!fighting()) return;
      e.preventDefault(); e.stopImmediatePropagation();
      try { el.setPointerCapture(e.pointerId); } catch { /* gone */ }
      lastAt = performance.now();
      if (!active()) return;
      mine = e.pointerId; el.classList.add('down'); current.push(slot);
    }, true);
    const up = e => { if (mine == null || e.pointerId !== mine) return; mine = null; el.classList.remove('down'); current?.lift(slot); e.stopImmediatePropagation(); };
    el.addEventListener('pointerup', up, true); el.addEventListener('pointercancel', up, true);
    el.addEventListener('click', e => { if (fighting() || performance.now() - lastAt < 600) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
}

export class LiveBattle extends FriendGame {
  // ---- the start: the leader puts the ring round the two of them
  setup() {
    const p = this.game.player.pos, a = this.avatar();
    const ring = ringOf({ x: p.x, y: p.y, z: p.z }, a ? { x: a.pos.x, y: a.pos.y, z: a.pos.z } : { x: p.x + 6, y: p.y, z: p.z });
    return { ring };
  }
  start(data) {
    const game = this.game;
    this.ring = data.ring;
    this.t = -LB.count;               // seconds since "Fight!" (the count runs up to 0)
    this.over = null;                 // 'won' | 'lost' | 'draw'
    this.fs = null;                   // the friend's last state (`st`)
    this.seen = [];                   // where I saw the friend's creature (its velocity, for aiming)
    this.lastSay = null; this.shown = new Set();
    const being = game.being;
    if (being && !being.on) being.become(0, false); // ("Be me" mode: you fight as your first creature)
    this.side = new LiveSide({ squad: squadFor(being?.squad?.() ?? game.party), ground: groundOf(game.world), lead: being?.index ?? 0 });
    current = this;
    hookInput();
    this.makeUi();
    this.makeScene();
    game.player.keys = {};
    this.toWord('3', 1);
    sound.play('ask');
    this.hint(game.isTouch?.() ? 'Hit your friend\'s creature! Jump dodges · tap a card to swap' : 'Hit your friend\'s creature! Q attack · E special · Space dodges · F swaps');
  }
  get fighting() { return !!this.side && this.t >= 0 && !this.over; }
  get ownsInput() { return !!this.side && !this.over; }
  get frozen() { return !!this.side && !this.over && (this.t < 0 || this.side.frozen); }
  get noRide() { return 'No riding in a battle!'; }
  get usesFriend() { return true; }
  // being.js asks before a swap (F, 1 2 3): a fainted creature cannot come out; a short wait between swaps
  allowBe(i) { return !this.side || this.over || i === this.side.lead || this.side.canSwap(i); }
  get keepsBe() { return !!this.side && !this.over; } // ("Be me" waits until the battle is over)

  // ---- input (hookInput)
  ctx() {
    const g = this.game, p = g.player, a = this.avatar();
    const k = p.keys || {}, j = g.touch?.joy || { x: 0, y: 0 };
    let f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0), s = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
    if (Math.hypot(j.x, j.y) > 0.15) { f = -j.y; s = j.x; }
    const y = p.yaw, mx = -Math.sin(y) * f + Math.cos(y) * s, mz = -Math.cos(y) * f - Math.sin(y) * s;
    const foe = a && a.here !== false ? { x: a.pos.x, y: a.pos.y, z: a.pos.z, ...this.foeVel() } : null;
    const heading = foe ? Math.atan2(foe.x - p.pos.x, foe.z - p.pos.z) : Math.atan2(-Math.sin(y), -Math.cos(y));
    return { me: { x: p.pos.x, y: p.pos.y, z: p.pos.z, heading }, foe, stick: { mx, mz } };
  }
  foeVel() {
    const s = this.seen;
    if (s.length < 2) return { vx: 0, vz: 0 };
    const a = s[s.length - 1], b = s.find(q => a.t - q.t <= 0.3) ?? s[0], dt = a.t - b.t;
    return dt > 0.05 ? { vx: (a.x - b.x) / dt, vz: (a.z - b.z) / dt } : { vx: 0, vz: 0 };
  }
  push(b) { if (!this.fighting) return; this.side.push(b, this.ctx()); this.flush(); }
  lift(b) { if (!this.side) return; this.side.lift(b, this.ctx()); this.flush(); }
  tag() { if (this.fighting) this.push(1); return true; } // (E / a tap on the friend: an attack, never the friend menu)
  prompt(avatar) { return `Battle with ${avatar.name}!`; }
  action() { return ''; }

  // ---- messages
  flush() {
    const out = this.side.out; if (!out.length) return;
    let st = null;
    for (const m of out) { if (m.t === 'st') st = m; else this.say(m); }
    if (st) this.say(st);
    out.length = 0;
  }
  message(p) {
    if (!this.side) return;
    if (p.t === 'a' || p.t === 'h') {
      if (this.t < 0 && p.t === 'a') return; // (nothing hurts before "Fight!")
      this.side.receive(p, this.stepAt ? performance.now() / 1000 - this.stepAt : 0);
      if (p.t === 'a') this.drawIncoming(p);
    } else if (p.t === 'st') this.fs = p;
    else if (p.t === 'out') this.end2('won');
    else if (p.t === 'up') this.end2(p.w === this.me ? 'won' : p.w ? 'lost' : 'draw');
  }
  beat() { return { t: this.t }; }
  heard(d) { if (this.t < -1 && typeof d.t === 'number' && d.t > this.t + 0.5) this.t = Math.min(0, d.t); } // (a friend who started late catches up with the count)
  farewell() { return this.last ?? null; }
  end2(how) {
    if (this.over) return;
    this.over = how;
    const pn = this.partnerName;
    if (how === 'lost') this.last = { t: 'out' };
    this.toWord(how === 'won' ? 'You won!' : how === 'lost' ? `${pn} won!` : 'A draw!', 3);
    sound.play(how === 'won' ? 'win' : how === 'lost' ? 'faint' : 'ask');
    const text = how === 'won' ? `🏆 You won the battle against ${pn}!` : how === 'lost' ? `${pn} won this time. Good battle!` : 'A draw! Good battle!';
    setTimeout(() => this.finish(text), 50);
  }

  // ---- every frame (real seconds)
  update(dt) {
    const g = this.game, p = g.player;
    if (!this.side) return;
    const a = this.avatar();
    if (a && a.here !== false) { this.seen.push({ t: performance.now() / 1000, x: a.pos.x, z: a.pos.z }); if (this.seen.length > 30) this.seen.shift(); }
    const was = this.t;
    this.t += dt;
    if (this.t < 0) { const n = Math.ceil(-this.t); if (Math.ceil(-was) !== n) { this.toWord(String(n), 0.9); sound.play('whoosh'); } }
    else if (was < 0) { this.toWord('Fight!', 0.9); sound.play('cube'); this.hint(''); }
    // swaps: the game's Swap (being.js) -> mine; a faint -> the next one comes out by itself
    const be = g.being;
    if (be?.on && be.index != null && be.index !== this.side.lead && !this.side.lost) { if (!this.side.swapTo(be.index)) be.become(this.side.lead, false); }
    const ctx = this.ctx();
    if (!this.over && this.t >= 0) { this.side.step(dt, ctx); this.stepAt = performance.now() / 1000; }
    if (be && be.index !== this.side.lead && !this.side.lost) be.become(this.side.lead, false);
    this.flush();
    // my body: slowed / sped up (the shove is moved in fence(), right after the player moves)
    p.speedK = this.side.pace;
    // the end
    if (!this.over && this.side.lost) this.end2('lost');
    else if (!this.over && this.leader && this.t >= LB.time) {
      const r = timeUp(this.side.share(), this.friendShare());
      const w = r === 1 ? this.me : r === -1 ? this.partner : null;
      this.last = { t: 'up', w };
      this.say(this.last);
      this.end2(r === 1 ? 'won' : r === -1 ? 'lost' : 'draw');
    }
    // no wild creatures in the ring, no new ones while you battle
    if (g.creatures) {
      g.creatures.spawnTimer = Math.max(g.creatures.spawnTimer || 0, 1);
      if ((this.dropT = (this.dropT || 0) + dt) > 0.5) { this.dropT = 0; for (const w of [...(g.creatures.list || [])]) if (Math.hypot(w.pos.x - this.ring.x, w.pos.z - this.ring.z) < this.ring.R + 2) g.creatures.remove(w); }
    }
    this.events();
    this.draw(dt);
  }
  friendShare() { const h = this.fs?.hp; return h?.length ? h.reduce((x, y) => x + y, 0) / h.length : 1; }
  // right after the player moved: dodges and rushes (the shove) through the player's own collision, then the ring
  fence(pos) {
    if (!this.side) return;
    const p = this.game.player, sh = this.side.shove;
    const n = Math.ceil(Math.hypot(sh.x, sh.z) / 0.2);
    for (let i = 0; i < n; i++) {
      const x0 = pos.x, z0 = pos.z;
      p.moveAxis('x', sh.x / n); p.moveAxis('z', sh.z / n);
      if ((pos.x === x0 && sh.x) || (pos.z === z0 && sh.z)) { // a step up a block, as walking does
        const up = pos.clone(); up.y += 1.05; up.x = x0 + sh.x / n; up.z = z0 + sh.z / n;
        if (!p.collides(up)) pos.copy(up);
      }
    }
    sh.x = sh.z = 0;
    const R = ringR(this.ring, Math.max(0, this.t)) - 0.6, dx = pos.x - this.ring.x, dz = pos.z - this.ring.z, d = Math.hypot(dx, dz);
    if (d > R) {
      const nx = this.ring.x + dx * R / d, nz = this.ring.z + dz * R / d, q = pos.clone(); q.x = nx; q.z = nz;
      if (!p.collides(q)) { pos.x = nx; pos.z = nz; } else { const b = pos.clone(); b.x = this.ring.x + dx * (R - 0.4) / d; b.z = this.ring.z + dz * (R - 0.4) / d; if (!p.collides(b)) pos.copy(b); }
      if (!this.game.toldOnce?.has('lb:ring')) { this.game.toldOnce?.add('lb:ring'); this.hint('The ring keeps you in!'); setTimeout(() => this.hint(''), 2000); }
    }
  }
  chip() {
    if (!this.side) return null;
    const dots = hs => hs.map(h => (h <= 0 ? '○' : '●')).join('');
    const mine = dots(this.side.squad.map(q => q.hp)), theirs = dots(this.fs?.hp ?? [1, 1, 1]);
    const left = LB.time - Math.max(0, this.t);
    const shrink = this.t > LB.shrinkAt ? ' · the ring closes in!' : '';
    return { score: `⚔️ You ${mine} · ${this.partnerName} ${theirs} · ${clock(left)}`, phase: this.t < 0 ? 'Get ready!' : `Battle!${shrink}`, hot: true };
  }
  tick() {}
  end() {
    const g = this.game;
    if (current === this) current = null;
    pressed.clear();
    if (g.player) { g.player.speedK = 1; }
    this.dropScene();
    if (this.ui) { this.ui.root.remove(); this.ui = null; }
    if (typeof document !== 'undefined') {
      document.body.classList.remove('livebattle');
      const t = document.getElementById('touch'); t?.classList.remove('lbfight');
      for (const id of SLOT_IDS) { const el = document.getElementById(id); el?.classList.remove('lb-on', 'dim', 'down'); el?.style.removeProperty('--lb-col'); if (el) { delete el.dataset.lbFace; } }
      if (g.touch) { g.touch.state = {}; g.touch.rideView = {}; g.touch.state.act = ''; } // (the next setButtons writes every slot again)
      const ab = document.getElementById('btn-act'); if (ab) ab.textContent = '';
      for (const id of ['btn-jump', 'btn-place']) { const el = document.getElementById(id); if (el) el.textContent = id === 'btn-jump' ? 'Jump' : 'Swap'; }
    }
  }

  // ---- the look
  makeUi() {
    if (typeof document === 'undefined') return;
    if (!document.getElementById('lb-style')) { const st = document.createElement('style'); st.id = 'lb-style'; st.textContent = CSS; document.head.append(st); }
    const root = document.createElement('div'); root.id = 'lb-ui';
    root.innerHTML = '<div class="bars"></div><div class="squad mine"></div><div class="squad theirs"></div><div class="moves"></div><div class="hint hidden"></div><div class="word" style="opacity:0"></div>';
    document.body.append(root);
    this.ui = { root, bars: root.querySelector('.bars'), mine: root.querySelector('.mine'), theirs: root.querySelector('.theirs'), moves: root.querySelector('.moves'), hint: root.querySelector('.hint'), word: root.querySelector('.word'), barMe: null, barFoe: null, cache: {} };
    document.body.classList.add('livebattle');
    document.getElementById('touch')?.classList.add('lbfight');
  }
  toWord(text, time = 1.2) { const u = this.ui; if (!u) return; u.word.textContent = text; u.word.style.opacity = '1'; clearTimeout(u.wordT); u.wordT = setTimeout(() => { if (this.ui) u.word.style.opacity = '0'; }, time * 1000); this.lastWord = text; }
  hint(text) { const u = this.ui; if (!u) return; u.hint.textContent = text || ''; u.hint.classList.toggle('hidden', !text); }
  project(x, y, z) { const v = this.tmp.set(x, y, z).project(this.game.camera); return v.z > 1 ? null : { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight }; }
  float(x, y, z, text, cls = '') {
    if (!this.ui) return;
    const s = this.project(x, y, z); if (!s) return;
    const el = document.createElement('div'); el.className = `float ${cls}`; el.textContent = text;
    el.style.left = `${s.x}px`; el.style.top = `${s.y}px`;
    this.ui.bars.append(el); setTimeout(() => el.remove(), 900);
  }
  makeScene() {
    const scene = this.game.scene;
    this.tmp = new THREE.Vector3();
    if (!scene) return;
    const g = this.group = new THREE.Group(); g.userData.keepColour = true; scene.add(g);
    const fence = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 2.2, 72, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
    fence.userData.keepColour = true;
    const top = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 4, 96), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    top.rotation.x = Math.PI / 2; top.userData.keepColour = true;
    this.fenceMesh = fence; this.fenceTop = top; g.add(fence, top);
    this.shotGeo = new THREE.BoxGeometry(0.4, 0.4, 0.4);
    this.disc = new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2);
    this.ringGeo = new THREE.RingGeometry(0.8, 1, 40).rotateX(-Math.PI / 2);
    this.shotMeshes = new Map(); this.fx = [];
    const aura = () => { const m = new THREE.Mesh(this.ringGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, depthTest: false })); m.renderOrder = 2; m.userData.keepColour = true; g.add(m); return m; };
    this.auraMe = aura(); this.auraFoe = aura();
    this.streak = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 1.8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 })); this.streak.userData.keepColour = true; g.add(this.streak);
  }
  dropScene() {
    if (!this.group) return;
    this.game.scene?.remove(this.group);
    this.group.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); });
    this.group = null; this.shotMeshes?.clear();
  }
  burst(type, x, y, z, r, time = 0.45, o = 0.6) {
    if (!this.group) return;
    const m = new THREE.Mesh(this.disc, new THREE.MeshBasicMaterial({ color: typeHex(type), transparent: true, opacity: o, depthWrite: false }));
    m.position.set(x, y + 0.1, z); m.userData.keepColour = true; this.group.add(m);
    this.fx.push({ mesh: m, t: 0, time, r, o });
  }
  cloudMesh(c) {
    if (!this.group) return;
    const m = new THREE.Mesh(this.disc, new THREE.MeshBasicMaterial({ color: typeHex(c.type ?? c.ty), transparent: true, opacity: 0.35, depthWrite: false }));
    m.position.set(c.x, c.y + 0.15, c.z); m.scale.setScalar(c.r); m.userData.keepColour = true; this.group.add(m);
    this.fx.push({ mesh: m, t: 0, time: c.time, r: c.r, o: 0.35, cloud: true });
  }
  drawIncoming(m) {
    if (m.k === 'burst') this.burst(m.ty, m.o[0], m.o[1], m.o[2], m.r, 0.5, 0.7);
    else if (m.k === 'cloud' || m.k === 'sleep') this.cloudMesh({ ...m, type: m.ty });
    if (m.k !== 'bolt' && m.k !== 'volley') sound.play(`fx:${m.ty}`);
    else sound.play(`fx:${m.ty}`);
  }
  events() {
    const S = this.side, p = this.game.player, a = this.avatar();
    const me = [p.pos.x, p.pos.y + 1.6, p.pos.z], foe = a ? [a.pos.x, a.pos.y + 1.6, a.pos.z] : null;
    for (const e of S.events) {
      if (e.kind === 'hit') { this.float(...me, `-${e.amount}`, 'ouch'); if (e.eff > 1) this.float(me[0] + 0.6, me[1] + 0.5, me[2], 'Super!', 'super'); sound.play('hit'); }
      else if (e.kind === 'dealt') {
        if (!foe) continue;
        if (e.dodged) this.float(...foe, 'Dodged!', 'miss');
        else if (e.blocked) { this.float(...foe, 'Blocked!', 'super'); sound.play('boing'); }
        else if (e.amt) { this.float(...foe, `-${e.amt}`); if (e.eff > 1) this.float(foe[0] + 0.6, foe[1] + 0.5, foe[2], 'Super!', 'super'); else if (e.eff < 1) this.float(foe[0] + 0.6, foe[1] + 0.5, foe[2], 'Not much...', 'miss'); sound.play('hit'); }
      } else if (e.kind === 'dodged') this.float(...me, 'Dodged!', 'miss');
      else if (e.kind === 'braced') { this.float(...me, 'Blocked!', 'super'); sound.play('boing'); }
      else if (e.kind === 'stunned') { this.float(...me, 'Bonk!', 'miss'); sound.play('boing'); }
      else if (e.kind === 'heal') this.float(...me, e.amount ? `+${e.amount}` : 'Full!', 'heal');
      else if (e.kind === 'healSpoilt') this.float(...me, 'Oops! No heal', 'miss');
      else if (e.kind === 'buffLost') this.float(...me, 'Power up lost', 'miss');
      else if (e.kind === 'asleep') this.float(...me, 'Zzz...', 'miss');
      else if (e.kind === 'interrupt') { this.float(...me, 'Stopped!', 'super'); sound.play('boing'); }
      else if (e.kind === 'dodge') sound.play('whoosh');
      else if (e.kind === 'move') sound.play(`fx:${e.s.type}`);
      else if (e.kind === 'burst') this.burst(e.type, e.x, e.y, e.z, e.r, 0.5, 0.7);
      else if (e.kind === 'cloud') this.cloudMesh(e);
      else if (e.kind === 'blocked') this.burst(e.type, e.x, e.y - 0.5, e.z, 0.6, 0.25, 0.8);
      else if (e.kind === 'buff') this.toWord(e.def ? 'Tough!' : 'Power up!', 0.8);
      else if (e.kind === 'speedUp') this.float(...me, 'Speed up!', 'heal');
      else if (e.kind === 'faint') { sound.play('faint'); this.toWord(`${SPECIES[S.squad[e.i].c.species].name} is out!`, 1.2); }
      else if (e.kind === 'swap') { if (this.game.being?.index !== e.i) this.game.being?.become(e.i, false); sound.play('whoosh'); this.toWord(`Go, ${SPECIES[S.squad[e.i].c.species].name}!`, 0.9); }
    }
    S.events.length = 0;
  }
  draw(dt) {
    const S = this.side, g = this.game, p = g.player, a = this.avatar();
    const tt = (this.tt = (this.tt || 0) + dt);
    if (this.group) {
      // the ring: a fence of light, closing in after LB.shrinkAt
      const R = ringR(this.ring, Math.max(0, this.t));
      this.fenceMesh.position.set(this.ring.x, this.ring.y + 1.0, this.ring.z); this.fenceMesh.scale.set(R, 1, R);
      this.fenceTop.position.set(this.ring.x, this.ring.y + 2.1, this.ring.z); this.fenceTop.scale.setScalar(R);
      this.fenceMesh.material.opacity = 0.16 + 0.06 * Math.sin(tt * 3);
      // shots: mine (a look) and the friend's (flying at me)
      const live = new Set();
      for (const sh of [...S.ghosts.filter(q => q.live), ...S.threats.filter(q => q.kind === 'shot' && q.delay <= 0)]) {
        let m = this.shotMeshes.get(sh);
        if (!m) { m = new THREE.Mesh(this.shotGeo, new THREE.MeshBasicMaterial({ color: typeHex(sh.type ?? sh.ty) })); m.userData.keepColour = true; this.group.add(m); this.shotMeshes.set(sh, m); }
        m.position.set(sh.x, sh.y, sh.z); m.rotation.y += dt * 9; live.add(sh);
      }
      for (const [k, m] of this.shotMeshes) if (!live.has(k)) { this.group.remove(m); m.material.dispose(); this.shotMeshes.delete(k); }
      // a friend's rush coming at me: a streak of its colour (their creature on my screen is a moment behind)
      const rush = S.threats.find(q => q.kind === 'rush');
      this.streak.visible = !!rush;
      if (rush) { this.streak.position.set(rush.x, rush.y + 0.6, rush.z); this.streak.rotation.y = Math.atan2(rush.dx, rush.dz); this.streak.material.color.setHex(typeHex(rush.ty)); }
      // bursts and clouds
      for (const f of this.fx) {
        f.t += dt; const k = Math.min(1, f.t / f.time);
        if (f.cloud) f.mesh.material.opacity = f.o * Math.min(1, (f.time - f.t) * 2);
        else { f.mesh.scale.setScalar(f.r * (0.3 + 0.7 * k)); f.mesh.material.opacity = f.o * (1 - k); }
      }
      this.fx = this.fx.filter(f => { if (f.t < f.time) return true; this.group.remove(f.mesh); f.mesh.material.dispose(); return false; });
      // rings round both creatures: a blast growing (step out of the friend's!), a heal (green), a brace (white), a power up (orange)
      const ring = (m, x, y, z, st) => {
        let r = 0, col = 0xffffff, op = 0;
        if (st.ch >= 0) { r = blastR(st.ch); col = st.ch >= 1 ? 0xffffff : typeHex(st.type); op = 0.55 + 0.35 * Math.sin(tt * (6 + 14 * st.ch)); }
        else if (st.heal) { r = 1.1 + 0.15 * Math.sin(tt * 10); col = 0x5be36b; op = 0.8; }
        else if (st.brace) { r = 1.25; op = 0.9; }
        else if (st.buff) { r = 0.95 + 0.06 * Math.sin(tt * 5); col = 0xff9a2e; op = 0.7; }
        m.visible = op > 0;
        if (m.visible) { m.position.set(x, y + 0.08, z); m.scale.setScalar(r); m.material.color.setHex(col); m.material.opacity = Math.max(0.2, op); }
      };
      const ch = S.charge.slot > 0 ? S.moves[S.charge.slot - 1] : null;
      ring(this.auraMe, p.pos.x, p.pos.y, p.pos.z, { ch: ch ? Math.min(1, S.charge.t / LIVE.charge) : -1, type: ch?.type, heal: !!S.healing, brace: S.t.brace > 0, buff: S.t.buff > 0 });
      const fs = this.fs || {}, fsp = fs.sp?.[fs.lead];
      if (a && a.here !== false) ring(this.auraFoe, a.pos.x, a.pos.y, a.pos.z, { ch: fs.ch ?? -1, type: fsp ? SPECIES[fsp]?.type : null, heal: fs.heal, brace: fs.brace, buff: fs.buff });
      else this.auraFoe.visible = false;
    }
    if (!this.ui) return;
    // HP bars over both creatures
    const bar = (key, x, y, z, frac, name, cls) => {
      let el = this.ui[key];
      if (!el) { el = this.ui[key] = document.createElement('div'); el.className = `bar ${cls}`; el.innerHTML = '<i></i><b></b>'; this.ui.bars.append(el); }
      const s = this.project(x, y, z);
      el.style.display = s ? '' : 'none';
      if (!s) return;
      el.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -100%)`;
      el.firstChild.style.width = `${Math.max(0, Math.min(1, frac)) * 100}%`;
      el.classList.toggle('low', frac < 0.3);
      if (el.lastChild.textContent !== name) el.lastChild.textContent = name;
    };
    const m = S.me;
    bar('barMe', p.pos.x, p.pos.y + 1.75, p.pos.z, m.hp / m.max, '', 'me');
    if (a && a.here !== false) bar('barFoe', a.pos.x, a.pos.y + 1.75, a.pos.z, this.fs?.hp?.[this.fs.lead] ?? 1, this.partnerName, 'foe');
    else if (this.ui.barFoe) this.ui.barFoe.style.display = 'none';
    this.drawSquads();
    this.drawPad();
  }
  drawSquads() {
    const S = this.side, fs = this.fs;
    const key = `${S.lead}:${S.squad.map(q => Math.ceil(q.hp)).join(',')}|${fs ? `${fs.lead}:${fs.hp.join(',')}` : ''}`;
    if (this.ui.cache.sq === key) return;
    this.ui.cache.sq = key;
    const card = (sp, frac, lead, i, tap) => {
      const b = document.createElement(tap ? 'button' : 'div');
      b.className = `mate${lead ? ' lead' : ''}${frac <= 0 ? ' out' : ''}`;
      b.style.setProperty('--col', typeCss(SPECIES[sp]?.type));
      b.innerHTML = `${tap ? `${i + 1} ` : ''}${SPECIES[sp]?.name ?? sp}<i style="width:${Math.max(0, frac) * 100}%"></i>`;
      if (tap) b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (this.fighting && this.side.canSwap(i)) this.game.being?.become(i); });
      return b;
    };
    this.ui.mine.replaceChildren(...S.squad.map((q, i) => card(q.c.species, q.hp / q.max, i === S.lead, i, true)));
    const h = document.createElement('h4'); h.textContent = this.partnerName;
    this.ui.theirs.replaceChildren(h, ...(fs?.sp || []).map((sp, i) => card(sp, fs.hp[i], i === fs.lead, i, false)));
  }
  drawPad() {
    const S = this.side, pad = S.pad();
    const faces = pad.map((q, i) => (i === 0 ? { k: 'dodge', word: 'Dodge', hold: false } : q.move ? { k: kindKey(q.move), word: KIND_WORD[kindKey(q.move)] || q.label, hold: q.move.kind === 'burst' } : { k: null, word: q.label, hold: false }));
    const key = JSON.stringify(pad.map(q => [q.move?.id, q.dim, q.on, Math.round((q.cd || 0) * 20)]));
    if (this.ui.cache.pad !== key) {
      this.ui.cache.pad = key;
      this.ui.moves.replaceChildren(...pad.map((q, i) => {
        const d = document.createElement('div'), f = faces[i];
        d.className = `mv${q.on ? ' on' : ''}`; d.style.opacity = q.none ? '.35' : '';
        d.style.setProperty('--col', q.move ? typeCss(q.move.type) : '#e8eef7');
        const sub = q.move ? q.move.name : i ? '—' : 'hop away';
        d.innerHTML = `<span class="cd" style="width:${Math.round((q.charge ? 0 : q.cd || 0) * 100)}%"></span>${f.k ? `<b style="position:relative">${svgOf(f.k, 40)}</b>` : ''}<span style="position:relative;font-weight:bold">${f.word}${f.hold ? ' · hold' : ''}</span><small style="position:relative">${sub}</small><kbd style="position:relative">${KEY_NAMES[i]}</kbd>`;
        return d;
      }));
    }
    if (!this.game.isTouch?.() || typeof document === 'undefined') return;
    pad.forEach((q, i) => {
      const el = document.getElementById(SLOT_IDS[i]); if (!el) return;
      const f = faces[i], k2 = `${f.k}|${f.word}|${f.hold}`;
      if (el.dataset.lbFace !== k2) { el.dataset.lbFace = k2; el.innerHTML = f.k ? `<span class="lb-ic">${svgOf(f.k, i === 1 ? 58 : 44)}</span><span class="lb-w">${f.word}${f.hold ? '<br>hold' : ''}</span>` : f.word; el.style.removeProperty('font-size'); el.style.removeProperty('padding'); }
      el.classList.toggle('dim', !!q.dim);
      el.classList.toggle('lb-on', !!q.on);
      el.style.setProperty('--lb-col', q.move ? typeCss(q.move.type) : '#ffffff');
    });
  }
  // tests
  info() {
    const S = this.side;
    return S ? { t: +this.t.toFixed(2), over: this.over, ring: this.ring, R: ringR(this.ring, Math.max(0, this.t)), side: S.info(), friend: this.fs, word: this.lastWord, pad: S.pad().map(q => q.move?.kind ?? q.label) } : null;
  }
}

addFriendGame({
  id: 'livebattle', icon: '⚔️', art: 'battle', name: 'Battle', sub: 'Live, as your creatures! They stay safe.',
  ask: name => `${name} wants a live battle, creature against creature!`,
  shown: game => !!game.world?.realm?.be, // (only in Wobbleland, where you ARE your creature: swapui.js shows it as the menu's Battle)
  whyNot: game => (!(game.being?.squad?.() ?? []).length ? 'You need a creature with moves first!' : ''),
  make: (game, s) => new LiveBattle(game, s),
});
