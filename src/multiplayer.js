// Play together: one player hosts their world and shares a code; others join and everyone
// sees each other move and build live. Teams and wild creatures stay per player; players can
// challenge each other to battles (see duel.js).
import * as THREE from 'three';
import { buildPerson } from './npc.js';
import { SPECIES, buildModel, animateModel, disposeModel } from './species.js';
import { cleanPaint } from './custom.js';
import { isSolid } from './blocks.js';
import { rideSpecies, fitRide } from './riding.js';
import { WORLD_W, WORLD_D } from './world.js';
import { realtimeChannel } from './cloud.js';
import { realmOf } from './realms.js'; // T31
import { FriendBody, cleanBe, beOf } from './friendbody.js';
import { holesOf } from './friendholes.js'; // chapter 3: a friend who is their creature is drawn as it
import { FRAMES } from './gravity.js'; // Cube Planets: a friend's avatar stands on its own face
const FRAME_Q = FRAMES.map(({ m }) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().set(m[0], m[1], m[2], 0, m[3], m[4], m[5], 0, m[6], m[7], m[8], 0, 0, 0, 0, 1)));
const YAW_Q = new THREE.Quaternion(), Y_AXIS = new THREE.Vector3(0, 1, 0);

const SEND_EVERY = 0.2;   // seconds between position updates (5 per second)
const GONE_AFTER = 8;     // seconds without news before a player counts as gone
const JOIN_TIMEOUT = 12;  // seconds to wait for the host to send their world
const EDITS_PER_MESSAGE = 3000;
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I/L mix-ups
// Bumped when the world's blocks change for the same seed (T8: big caves, the Fossil Gym in a cave; T10: four new gyms;
// 4: the Saucer Gym floats in the sky; 6: T19 three slot gyms and blocks 57-64).
const WORLD_VERSION = 20; // 20: T40 Picture Worlds (realm to realm trips, `up` on the realm part, new realm ids in state / block). 19: T38b realm requests (guests follow into realms). 18: T38a the Portal Door beside the tower (blocks 124-131). 17: wave 12 the Shadow Dojo (slot 8, blocks 114-123). 16: the Obstacle Course has no Exit Pad (the finish keeps its platform block). 15: the Obstacle Course has 4 flags instead of 9. 14: T36.5 the bigger Obstacle Course (blocks 89-90 and 95-104). 13: wave 11 south slot gyms (T33 Restaurant slot 5, blocks 83-86; T34 Big Top slot 6; T36 Obstacle Course slot 7, blocks 91-94). T32 12: the map is 288 x 368 (the south strip). T31 11: `place` on world / state / block (realms), the world part is always the main world. // T29 10: mission blocks 75-77. 7: T20 treasure blocks, 8: T22 home blocks, 9: T23 Treasure Vault, blocks 73-74
const EVENTS = ['hello', 'world', 'state', 'block', 'bye', 'duel', 'home', 'hs', 'realm', 'castle', 'swap', 'play']; // owner 2026-11-26: 'play' = games for two friends (friendgames.js: tag, football, basketball, a kart race); T30: 'hs' = hide and seek; wave 17: 'swap' = gifts and trades (old games never subscribe to it)

const OUTFITS = [
  { shirt: 0x3b6fd8, pants: 0x2a2a3a, hair: 0x3a2a1a, skin: 0xe8b98a },
  { shirt: 0xe04a4a, pants: 0x2a3a5a, hair: 0x1a1a1a, skin: 0xc68a5a },
  { shirt: 0x4ab04a, pants: 0x4a3a2a, hair: 0xe0c060, skin: 0xf2c79a },
  { shirt: 0xf0a020, pants: 0x3a3a50, hair: 0x7a4a2a, skin: 0xd9a066 },
  { shirt: 0x9a5ac0, pants: 0x2a2a2a, hair: 0x2a1a10, skin: 0xf0d0b0 },
];

const randomId = () => Math.random().toString(36).slice(2, 10);
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

function makeCode() {
  return Array.from({ length: 5 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
}

export const cleanCode = code => code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);

// Normally Supabase Realtime. Adding ?mp=local to the address connects browser tabs on the same
// computer to each other instead, which is handy for testing without a server.
async function openTransport(code) {
  const name = `pokecraft-world-${code}`;
  if (new URLSearchParams(location.search).get('mp') === 'local') {
    const bc = new BroadcastChannel(name);
    const handlers = {};
    bc.onmessage = e => handlers[e.data.event]?.(e.data.payload);
    return {
      send: (event, payload) => bc.postMessage({ event, payload }),
      on: (event, fn) => { handlers[event] = fn; },
      close: () => bc.close(),
    };
  }
  return realtimeChannel(name, EVENTS);
}

function nameTag(text) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.font = '36px VT323, monospace';
  const w = Math.min(248, g.measureText(text).width + 24);
  g.fillStyle = 'rgba(0,0,0,0.55)';
  g.fillRect((256 - w) / 2, 8, w, 48);
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 128, 33);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  sprite.scale.set(1.6, 0.4, 1);
  sprite.position.y = 2.35;
  sprite.renderOrder = 10;
  return sprite;
}

// Another player as seen in this world: a blocky person, a name tag and their lead creature.
class Avatar {
  constructor(scene, info) {
    this.scene = scene;
    this.id = info.id;
    this.name = info.name;
    this.isHost = !!info.host;
    this.model = buildPerson(OUTFITS[hash(info.id) % OUTFITS.length]);
    this.tag = nameTag(info.name); // T30: hide and seek hides it from the seeker
    this.model.add(this.tag);
    this.hiding = false; // T30
    this.unseen = false; // T30: the hider during the head start is not drawn for the seeker
    this.place = info.place || 'main'; // T31: where this player is ('main' or a realm id)
    this.here = true;                   // T31: in the same place as you (else hidden, not pickable)
    this.model.userData.avatar = this;
    this.pos = new THREE.Vector3(info.x, info.y, info.z);
    this.target = this.pos.clone();
    this.yaw = info.yaw || 0;
    this.model.position.copy(this.pos);
    scene.add(this.model);
    this.lead = null;
    this.leadSpecies = null;
    this.rideModel = null;
    this.rideFit = null;
    this.rideSpecies = null;
    this.isDueling = false;
    this.body = new FriendBody(scene); // chapter 3 (friendbody.js): being their creature in Wobbleland
    this.beInfo = null;
    this.inGame = false; // a game for two with you (friendgames.js): no lead creature trotting behind them (owner 2026-11-28)
    this.heard = 0;
    this.t = 0;
  }

  update(info) {
    this.target.set(info.x, info.y, info.z);
    this.yaw = info.yaw;
    this.frame = Number.isInteger(info.f) && info.f > 0 && info.f < FRAMES.length ? info.f : 0; // Cube Planets: the face they stand on (old clients send none: upright)
    this.heard = 0;
    this.champ = !!info.champ; // the host finished chapter 1 (the Champion's title): Playland's games can be asked for anywhere
    const leadPaint = Array.isArray(info.leadPaint) ? info.leadPaint.slice(0, 3) : null; // the Custom guardians' paint (old games send none: default colours)
    if (info.lead !== this.leadSpecies || String(leadPaint) !== String(this.leadPaint)) this.setLead(info.lead, leadPaint);
    const r = rideSpecies(info.ride);
    if (r !== this.rideSpecies) this.setRide(r);
    const was = this.beInfo?.rewinds ?? null;
    this.beInfo = cleanBe(info.be); // chapter 3: [species, paint, hideBlock, rewinding, rewinds] (old games send none)
    this.rewound = was != null && (this.beInfo?.rewinds ?? 0) > was; // (a new Rewind! of theirs: Multiplayer pulls you back with it)
    this.holes = Array.isArray(info.holes) ? info.holes.filter(h => Array.isArray(h) && h.length === 3 && h.every(Number.isInteger)).slice(0, 24) : []; // (their dug holes: friendholes.js)
  }

  // The lead creature hides while this player is in a battle with you (their creature is out).
  set dueling(on) { this.isDueling = on; if (this.lead) this.lead.visible = !on && !this.rideModel; }

  // T27: the creature this player is riding (null = walking). Not a child of the person, so picks only hit the person.
  setRide(species) {
    if (this.rideModel) { this.scene.remove(this.rideModel); disposeModel(this.rideModel); this.rideModel = null; }
    this.rideSpecies = null;
    if (species) {
      try {
        this.rideModel = buildModel(species);
        this.rideFit = fitRide(this.rideModel);
        this.scene.add(this.rideModel);
        this.rideSpecies = species;
      } catch { this.rideModel = null; this.rideSpecies = species; }
    }
    if (this.lead) this.lead.visible = !this.isDueling && !this.inGame && !this.rideModel;
  }

  setLead(species, paint = null) {
    if (this.lead) { this.scene.remove(this.lead); disposeModel(this.lead); this.lead = null; }
    this.leadSpecies = species;
    this.leadPaint = paint;
    if (!species) return;
    try {
      this.lead = buildModel(species, cleanPaint(paint, species, SPECIES) ?? undefined);
      this.lead.scale.setScalar(0.8);
      this.lead.position.copy(this.pos);
      this.scene.add(this.lead);
    } catch { this.lead = null; }
  }

  tick(dt, world) {
    this.t += dt;
    this.heard += dt;
    const before = this.pos.clone();
    this.pos.lerp(this.target, Math.min(1, dt * 10));
    const moving = before.distanceTo(this.pos) / Math.max(dt, 1e-3) > 0.5;
    this.moving = moving;
    this.model.position.copy(this.pos);
    // Players' cameras face -Z at yaw 0, but people models face +Z.
    this.model.rotation.set(0, this.yaw + Math.PI, 0); // (set all three: an avatar back from a sideways face stands up again)
    if (this.frame) this.model.quaternion.copy(FRAME_Q[this.frame]).multiply(YAW_Q.setFromAxisAngle(Y_AXIS, this.yaw + Math.PI)); // Cube Planets: turned to their face
    const p = this.model.userData.parts;
    const riding = !!this.rideModel;
    if (riding) {
      // Sitting on a creature: raised, legs apart, no swing.
      this.model.position.y += this.rideFit.seat - 0.75;
      p.legs.forEach((l, i) => { l.g.rotation.x = 0; l.g.rotation.z = i % 2 ? 0.5 : -0.5; });
      for (const a of p.arms) a.g.rotation.x = 0;
      const f = this.rideFit;
      this.rideModel.position.set(this.pos.x - Math.sin(this.yaw) * f.shift, this.pos.y + f.lift, this.pos.z - Math.cos(this.yaw) * f.shift);
      this.rideModel.rotation.y = this.yaw + Math.PI;
      animateModel(this.rideModel, this.t, moving);
    } else {
      for (const l of p.legs) { l.g.rotation.z = 0; l.g.rotation.x = moving ? Math.sin(this.t * 9 + l.phase) * 0.7 : 0; }
      for (const a of p.arms) a.g.rotation.x = moving ? Math.sin(this.t * 9 + a.phase) * 0.6 : 0;
    }
    if (this.lead) {
      // The lead creature trots along behind and to the side.
      const back = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw)).multiplyScalar(1.4);
      const side = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).multiplyScalar(0.9);
      const want = this.pos.clone().add(back).add(side);
      want.y = groundBelow(world, want.x, want.z, this.pos.y + 1);
      this.lead.position.lerp(want, Math.min(1, dt * 4));
      this.lead.rotation.y = this.yaw + Math.PI;
      animateModel(this.lead, this.t, moving);
    }
    this.tag.visible = !this.hiding; // T30
    if (this.lead && this.frame) this.lead.visible = false; // Cube Planets: no follower on a sideways face
    if (this.lead && this.hiding) this.lead.visible = false;
    this.model.visible = this.here && !this.unseen; // T31: a player in another place is not drawn (T30: nor a hider in the head start)
    if (!this.here) { if (this.lead) this.lead.visible = false; if (this.rideModel) this.rideModel.visible = false; }
    else { if (this.rideModel) this.rideModel.visible = true; if (this.lead && !this.hiding) this.lead.visible = !this.isDueling && !this.inGame && !this.rideModel; }
    // chapter 3 (friendbody.js): being their creature, they are drawn as it (their person's parts hidden, the name tag over the creature; no
    // tag at all while they hide as a block), no lead creature trotting behind
    this.body.set(this.beInfo, world);
    const asBody = this.body.tick(dt, this, world, this.viewer);
    if (asBody || this.wasBody) {
      for (const c of this.model.children) if (c !== this.tag) c.visible = !asBody;
      this.tag.position.y = asBody ? this.body.top() : 2.35;
      if (asBody) { this.tag.visible = !this.hiding && !this.body.d; if (this.lead) this.lead.visible = false; if (this.rideModel) this.rideModel.visible = false; }
      this.wasBody = asBody;
    }
  }

  dispose() {
    this.scene.remove(this.model);
    disposeModel(this.model);
    this.setLead(null);
    this.setRide(null);
    this.body.dispose();
  }
}

function groundBelow(world, x, z, fromY) {
  const xi = Math.floor(x), zi = Math.floor(z);
  for (let y = Math.floor(fromY); y >= 0; y--) if (isSolid(world.get(xi, y, zi))) return y + 1;
  return fromY;
}

export class Multiplayer {
  // hooks: { loadWorld(data), toast(text), ended(reason) }
  constructor(game, hooks) {
    this.game = game;
    this.hooks = hooks;
    this.id = randomId();
    this.role = null; // 'host' | 'joining' | 'guest'
    this.code = null;
    this.t = null;
    this.others = new Map();
    this.sendTimer = 0;
    this.raycaster = new THREE.Raycaster();
  }

  get active() { return this.role === 'host' || this.role === 'guest'; }
  get players() { return [...this.others.values()].map(a => a.name); }
  get hostAvatar() { return [...this.others.values()].find(a => a.isHost); } // T38b
  get hostName() { return [...this.others.values()].find(a => a.isHost)?.name; }

  async host(name) {
    this.name = name;
    for (let tries = 0; tries < 3 && !this.t; tries++) {
      this.code = makeCode();
      this.t = await openTransport(this.code);
    }
    if (!this.t) return { error: "Couldn't connect to the game server. Check the internet connection." };
    this.role = 'host';
    this.listen();
    return { code: this.code };
  }

  async join(code, name) {
    this.name = name;
    this.code = cleanCode(code);
    if (this.code.length !== 5) return { error: 'World codes have 5 letters and numbers.' };
    this.role = 'joining';
    this.t = await openTransport(this.code);
    if (!this.t) { this.role = null; return { error: "Couldn't connect to the game server. Check the internet connection." }; }
    this.listen();
    const world = await new Promise(resolve => {
      this.parts = [];
      this.gotWorld = resolve;
      setTimeout(() => resolve(null), JOIN_TIMEOUT * 1000);
      this.t.send('hello', { id: this.id, name });
    });
    this.gotWorld = null;
    if (world?.wrongVersion) {
      this.close();
      return { error: 'Your friend has a newer game. Please reload the page!' };
    }
    if (!world) {
      this.close();
      return { error: `No world found with code ${this.code}. Check the code, and that the other player is hosting.` };
    }
    this.role = 'guest';
    this.hooks.loadWorld(world);
    this.sendState();
    this.hooks.joined?.(); // T49: the guest asks for shared state (the Castle's gates)
    return { hostName: world.hostName };
  }

  listen() {
    const t = this.t;
    t.on('hello', p => { if (this.role === 'host') this.sendWorld(p.id); });
    t.on('world', p => {
      if (this.role !== 'joining' || p.to !== this.id || !this.gotWorld) return;
      if ((p.wv || 1) !== WORLD_VERSION) { this.gotWorld({ wrongVersion: true }); return; }
      this.parts[p.part] = p;
      if (this.parts.filter(Boolean).length < p.parts) return;
      const edits = this.parts.flatMap(x => x.edits);
      const { seed, time, hostPos, hostName, size, weather, homes, owner, place } = p;
      this.gotWorld({ seed, time, hostPos, hostName, edits, size, weather, homes, owner, place });
    });
    t.on('state', p => {
      if (!this.active || p.id === this.id) return;
      let a = this.others.get(p.id);
      if (!a) {
        a = new Avatar(this.game.scene, p);
        this.others.set(p.id, a);
        this.hooks.toast(`${p.name} ${p.host ? 'is hosting this world' : 'joined the world'}!`);
      }
      a.update(p);
      const place = typeof p.place === 'string' ? p.place : 'main'; // T31
      if (place !== a.place) {
        const was = realmOf(a.place); // T38a: the words come from the realm's def (away / returned)
        a.place = place;
        const r = realmOf(place);
        this.hooks.toast(r ? (r.away?.(a.name) ?? `${a.name} fell asleep and is in the ${r.name}.`) : was?.returned?.(a.name) ?? `${a.name} woke up!`);
      }
      a.here = a.place === (this.game.place || 'main');
      if (a.rewound && a.here) this.game.selfParts?.rewind?.pulled?.(a); // owner 2026-12-05: a friend's Rewind! takes everyone near them back too
      if (p.host && this.role === 'guest' && typeof p.time === 'number') this.game.time = p.time;
      if (p.host && this.role === 'guest' && p.weather) this.game.weather?.apply(p.weather);
    });
    t.on('block', p => {
      if (!this.active || p.id === this.id) return;
      if ((p.place || 'main') !== (this.game.place || 'main')) { // T31: kept for the main world; T38b: the host keeps a realm block too
        if ((p.place || 'main') === 'main') this.game.realms?.stashBlock(p);
        else if (this.role === 'host') this.game.realms?.stashRealmBlock(p);
        return;
      }
      if (!this.game.world.editAllowed(p.x, p.y, p.z, p.b)) return; // gyms stay whole (T17)
      this.game.world.set(p.x, p.y, p.z, p.b);
    });
    t.on('home', p => { // T22: another player placed / changed their home
      if (this.active && p.id !== this.id) this.hooks.home?.(p.home);
    });
    t.on('castle', p => { // T49: the Castle's drawbridge and portcullis are the same for everybody (castlegate.js)
      if (this.active && p.id !== this.id) this.hooks.castle?.(p);
    });
    t.on('swap', p => { // wave 17: gifts and trades (swaps.js)
      if (this.active && p.to === this.id && p.from !== this.id) this.hooks.swap?.(p);
    });
    t.on('play', p => { // games for two friends (friendgames.js)
      if (this.active && p.to === this.id && p.from !== this.id) this.hooks.play?.(p);
    });
    t.on('hs', p => { // T30
      if (this.active && p.to === this.id && p.from !== this.id) this.hooks.hs?.(p);
    });
    t.on('realm', p => { // T38b: a guest follows the host into a realm
      if (!this.active || p.to !== this.id || p.from === this.id) return;
      if (p.type === 'ask') { if (this.role === 'host') this.hooks.realm?.(p); return; }
      const r = this.realmReq;
      if (!r || r.id !== p.id) return;
      if (p.type === 'no') { r.done({ error: `${this.hostName || 'Your friend'} is not there any more.` }); return; }
      if (p.type !== 'part') return;
      const def = realmOf(p.realm);
      if (!def || (p.rv ?? 1) !== (def.version ?? 1)) { r.done({ error: 'Your friend has a newer game. Please reload the page!' }); return; }
      r.parts[p.part] = p;
      if (r.parts.filter(Boolean).length < p.parts) return;
      r.done({ edits: r.parts.flatMap(x => x.edits), ret: p.ret, spot: p.spot, up: p.up });
    });
    t.on('bye', p => this.removePlayer(p.id, true));
    t.on('duel', p => {
      if (this.active && p.to === this.id && p.from !== this.id) this.hooks.duel?.(p);
    });
  }

  // T38b, guest: ask the host for the realm they are in -> { edits, ret, spot } | { error } (child words).
  askRealm(realm) {
    return new Promise(resolve => {
      const host = this.hostAvatar;
      if (!this.active || !host) { resolve({ error: 'Your friend is not here any more.' }); return; }
      const id = randomId();
      const done = res => { clearTimeout(timer); if (this.realmReq?.id === id) this.realmReq = null; resolve(res); };
      const timer = setTimeout(() => done({ error: `Couldn't reach ${host.name}'s trip. Try again from the pause screen.` }), JOIN_TIMEOUT * 1000);
      this.realmReq = { id, parts: [], done };
      this.t.send('realm', { type: 'ask', id, from: this.id, to: host.id, realm });
    });
  }

  // T38b, host: the answer to a guest's ask (data: { type, id, ... }); big edit lists go out in parts like the world.
  sendRealm(to, data) {
    if (!this.active) return;
    const edits = data.edits || [];
    const parts = Math.max(1, Math.ceil(edits.length / EDITS_PER_MESSAGE));
    for (let i = 0; i < parts; i++) this.t.send('realm', { ...data, from: this.id, to, part: i, parts, edits: edits.slice(i * EDITS_PER_MESSAGE, (i + 1) * EDITS_PER_MESSAGE) });
  }

  sendCastle(data) { // T49
    if (this.active) this.t.send('castle', { ...data, id: this.id });
  }

  sendSwap(to, data) { // wave 17
    if (this.active) this.t.send('swap', { ...data, from: this.id, to });
  }

  sendPlay(to, data) { // games for two friends (friendgames.js)
    if (this.active) this.t.send('play', { ...data, from: this.id, to, name: this.name });
  }

  sendHs(to, data) { // T30
    if (this.active) this.t.send('hs', { ...data, from: this.id, to, name: this.name });
  }

  sendDuel(to, data) {
    if (this.active) this.t.send('duel', { ...data, from: this.id, to, name: this.name });
  }

  // The other player under a ray (for challenging them), like NpcManager.pick.
  pick(origin, dir, maxDist) {
    if (!this.others.size) return null;
    this.raycaster.set(origin, dir);
    this.raycaster.far = maxDist;
    const meshes = [];
    const reach = maxDist + 3;
    const inGame = !!(this.game.hideSeek?.active || this.game.friendGames?.active); // (chapter 3: a friend hidden as a block (Hide!) is only found in a game: the crosshair must not give them away)
    for (const a of this.others.values()) if (a.here && (inGame || !a.body?.d) && a.pos.distanceToSquared(origin) < reach * reach) a.model.traverse(o => { if (o.isMesh) meshes.push(o); }); // not the name tag sprite
    const hits = this.raycaster.intersectObjects(meshes, false);
    if (!hits.length) return null;
    let o = hits[0].object;
    while (o && !o.userData.avatar) o = o.parent;
    return o ? { player: o.userData.avatar, dist: hits[0].distance } : null;
  }

  sendWorld(to) {
    const g = this.game;
    const main = g.realms?.mainPart(); // T31: while the host is in a realm, guests still get the main world
    const edits = main ? main.edits : [...g.world.edits];
    const parts = Math.max(1, Math.ceil(edits.length / EDITS_PER_MESSAGE));
    const p = main ? { x: main.pos[0], y: main.pos[1], z: main.pos[2] } : g.player.pos;
    for (let i = 0; i < parts; i++) {
      this.t.send('world', {
        to, wv: WORLD_VERSION, part: i, parts, seed: main ? main.seed : g.world.seed, place: g.place || 'main', time: g.time, weather: g.weather?.state(), hostName: this.name, size: [WORLD_W, WORLD_D],
        hostPos: [p.x, p.y, p.z], homes: main ? main.homes : g.homes.toSave(), owner: main ? main.owner : g.homes.worldOwner, edits: edits.slice(i * EDITS_PER_MESSAGE, (i + 1) * EDITS_PER_MESSAGE),
      });
    }
  }

  sendState() {
    if (!this.active) return;
    const g = this.game, p = g.player.pos;
    this.t.send('state', {
      id: this.id, name: this.name, host: this.role === 'host', place: g.place || 'main', // T31
      x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), yaw: +g.player.yaw.toFixed(2),
      ride: g.riding?.species ?? g.rideShow ?? null, // T49: a live part may show you riding (the Castle's horse)
      f: g.player.frameNo?.() || undefined, // Cube Planets: the face you stand on (0-23; only off upright, only in a world with gravityAt)
      be: beOf(g) || undefined, // chapter 3 (friendbody.js): the creature you are in Wobbleland, hidden as a block, rewinding
      holes: g.world?.realm?.be ? holesOf(g) : undefined, // owner 2026-12-05: the holes you dug, so a friend sees them (friendholes.js)
      lead: g.party.find(c => c.hp > 0)?.species ?? g.party[0]?.species ?? null,
      leadPaint: (g.party.find(c => c.hp > 0) ?? g.party[0])?.paint || undefined, // only when the lead is a designed guardian
      champ: this.role === 'host' && g.champion ? 1 : undefined, // friendgames.js: a trip to the host's Playland
      time: this.role === 'host' ? +g.time.toFixed(4) : undefined,
      weather: this.role === 'host' ? g.weather?.state() : undefined,
    });
  }

  // T22: a home record { owner, name, x, y, z, type } (Home.toSave()).
  sendHome(record) {
    if (this.active) this.t.send('home', { id: this.id, home: record });
  }

  sendBlock(x, y, z, b) {
    if (this.active) this.t.send('block', { id: this.id, x, y, z, b, place: this.game.place || 'main' }); // T31
  }

  removePlayer(id, said) {
    const a = this.others.get(id);
    if (!a) return;
    a.dispose();
    this.others.delete(id);
    this.hooks.left?.(id);
    this.hooks.toast(`${a.name} ${said ? 'left' : 'lost connection'}.`);
    if (a.isHost && this.role === 'guest') this.hooks.ended('host-left');
  }

  update(dt) {
    if (!this.active) return;
    this.sendTimer += dt;
    if (this.sendTimer >= SEND_EVERY) { this.sendTimer = 0; this.sendState(); }
    for (const a of [...this.others.values()]) {
      a.here = a.place === (this.game.place || 'main'); // T31
      a.viewer = this.game.camera?.position ?? null; // (a hidden friend's block blinks toward you)
      a.tick(dt, this.game.world);
      if (a.heard > GONE_AFTER) this.removePlayer(a.id, false);
    }
  }

  close() {
    this.game.duels?.reset();
    this.game.hideSeek?.reset(); // T30
    this.game.friendGames?.reset();
    if (this.t) {
      if (this.active) this.t.send('bye', { id: this.id });
      // Give the goodbye a moment to go out before closing.
      const t = this.t;
      setTimeout(() => t.close(), 300);
    }
    for (const a of this.others.values()) a.dispose();
    this.others.clear();
    this.t = null;
    this.role = null;
    this.code = null;
  }
}
