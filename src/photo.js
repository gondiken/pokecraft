// Photo mode (owner 2026-11-29): `createPhoto(game, { atlas })` -> `game.photo`. The pause screen's "📷 Photo" opens the panel
// `#photo`: a little stage of its own (its own renderer and scene, never the world: nothing in the game changes, nothing is saved or
// sent) where your guardian, your team or everyone from your box line up like a class photo (photoshots.js `groupLayout`), with or
// without you, in a place built from the game's own blocks (`BACKDROPS`). Drag turns the camera, a pinch / the wheel zooms.
// Snap! takes the picture (`PHOTO.w` x `PHOTO.h` PNG); Save puts it on the computer (a download) or the tablet (the share sheet's
// "Save Image"; the picture can also be pressed and held). A new kind of photo = one `addShot`, a new place = one `BACKDROPS` entry.
import * as THREE from 'three';
import { B, BLOCKS, WOOL, tileX, tileY } from './blocks.js';
import { buildModel, animateModel, disposeModel, nameOf } from './species.js';
import { buildPerson, PLAYER_OUTFIT } from './npc.js';
import { el } from './util.js';
import { sound } from './sound.js';
import { PHOTO, SHOTS, shotOf, shotCreatures, firstShot, groupLayout, fitDistance, BACKDROPS, backdropOf, backdropOpen, fileName } from './photoshots.js';

const KEY = 'pokecraft-photo';
const TILE = 16;
const store = {
  get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } },
  set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private window */ } },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const POSES = [0, 0.714, 0.785, 2.356]; // moments of animateModel a creature is measured at: at rest, the top of its hop, the top and bottom of its hover

export function createPhoto(game, { atlas }) {
  const kept = store.get();
  const st = {
    shot: 'team', me: kept.me !== false, backdrop: backdropOf(kept.backdrop).id,
    yaw: 0, pitch: PHOTO.pitch0, zoom: 1,
    photo: null,   // the picture just taken: { url, blob, name, w, h }
    saved: null,   // how the last picture was saved: 'share' | 'download'
    cut: 0,        // creatures that did not fit
  };
  let stage = null;  // { renderer, scene, cam, group, place, dome, lights, models: [{ holder, model, phase }], person, layout, raf, t, last, frame, ro }
  let wired = false;

  // ---- the game's blocks as textures ----
  const tiles = new Map();
  function tileTex(t) {
    if (!tiles.has(t)) {
      const c = document.createElement('canvas'); c.width = c.height = TILE;
      c.getContext('2d').drawImage(atlas, tileX(t), tileY(t), TILE, TILE, 0, 0, TILE, TILE);
      const tex = new THREE.CanvasTexture(c);
      tex.magFilter = THREE.NearestFilter; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace;
      tiles.set(t, tex);
    }
    return tiles.get(t);
  }
  const mats = new Map();
  const tileMat = t => { if (!mats.has(t)) mats.set(t, new THREE.MeshLambertMaterial({ map: tileTex(t) })); return mats.get(t); };
  // A box of one block kind, w x h x d blocks big, each face tiled one tile a block.
  function blockBox(id, w, h, d) {
    const def = BLOCKS[id], geo = new THREE.BoxGeometry(w, h, d), uv = geo.attributes.uv;
    const face = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) uv.setXY(f * 4 + k, uv.getX(f * 4 + k) * face[f][0], uv.getY(f * 4 + k) * face[f][1]);
    const m = new THREE.Mesh(geo, [def.side, def.side, def.top, def.bottom, def.side, def.side].map(tileMat));
    m.userData.box = true;
    return m;
  }
  const bid = name => (name.startsWith('wool:') ? WOOL[name.slice(5)] : B[name]); // a block by its B name, or 'wool:<type>'
  const put = (parent, mesh, x, y, z) => { mesh.position.set(x, y, z); parent.add(mesh); return mesh; };

  // ---- the sky: a band of dome behind the group that follows the camera (40 degrees up to 10 below the horizon, half way round) ----
  const SKY = { w: 2048, h: 512, up: 40, down: 10 };
  const skyY = deg => (SKY.up - deg) / (SKY.up + SKY.down) * SKY.h; // the canvas row of a height over the horizon (degrees)
  const skyX = deg => (0.5 - deg / 180) * SKY.w;                     // the canvas column of a direction (degrees to the right of straight ahead)
  function skyTexture(bd) {
    const c = document.createElement('canvas'); c.width = SKY.w; c.height = SKY.h;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, SKY.h), at = deg => skyY(deg) / SKY.h;
    grad.addColorStop(0, bd.sky[0]); grad.addColorStop(at(24), bd.sky[0]); grad.addColorStop(at(7), bd.sky[1]); grad.addColorStop(at(0), bd.sky[2]); grad.addColorStop(1, bd.sky[2]);
    g.fillStyle = grad; g.fillRect(0, 0, SKY.w, SKY.h);
    if (bd.stars) {
      let s = 12345;
      const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 900; i++) {
        const x = rnd() * SKY.w, deg = 0.6 + rnd() * 36, r = rnd() < 0.15 ? 3 : 2;
        g.fillStyle = `rgba(255,255,${200 + Math.floor(rnd() * 55)},${(0.35 + rnd() * 0.65) * Math.min(1, deg / 3)})`;
        g.fillRect(Math.round(x), Math.round(skyY(deg)), r, r);
      }
    }
    if (bd.moon) { // a blocky moon behind the group, up to the right
      const mx = Math.round(skyX(13)), my = Math.round(skyY(6.5)), r = 13;
      const glow = g.createRadialGradient(mx, my, r * 0.5, mx, my, r * 4);
      glow.addColorStop(0, 'rgba(255,250,220,0.45)'); glow.addColorStop(1, 'rgba(255,250,220,0)');
      g.fillStyle = glow; g.fillRect(mx - r * 4, my - r * 4, r * 8, r * 8);
      g.fillStyle = '#fdf6d8'; g.fillRect(mx - r, my - r, r * 2, r * 2);
      g.fillStyle = '#e4d9ae'; g.fillRect(mx - 7, my - 5, 6, 6); g.fillRect(mx + 3, my + 3, 5, 5);
    }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // ---- what stands behind the group ----
  // v: { z(k) = how far behind the group thing k stands, half = half the picture's width there, up(k, deg) = the height that shows `deg` over the horizon there }
  const DECOR = {
    trees(g, box, v) {
      [[-0.92, 0.2], [-0.5, 1.2], [-0.12, 2.2], [0.38, 1], [0.8, 0.1], [1.2, 1.6], [-1.3, 2]].forEach(([kx, k], i) => {
        const x = Math.round(kx * v.half(k)), z = Math.round(v.z(k)), h = 3 + (i % 3);
        put(g, blockBox(B.LOG, 1, h, 1), x, h / 2, z);
        put(g, blockBox(B.LEAVES, 3, 2, 3), x, h + 1, z);
        put(g, blockBox(B.LEAVES, 1, 1, 1), x, h + 2.5, z);
      });
      for (const [kx, k] of [[-0.7, -0.4], [0.62, -0.3], [1.02, -0.5], [-1.08, 0]]) put(g, blockBox(B.FLOWER_BUSH, 1, 1, 1), Math.round(kx * v.half(k)), 0.5, Math.round(v.z(k)));
    },
    pines(g, box, v) {
      [[-0.95, 0.3], [-0.55, 1.4], [-0.15, 2.4], [0.36, 1.1], [0.82, 0.2], [1.2, 1.8], [-1.32, 2.1]].forEach(([kx, k], i) => {
        const x = Math.round(kx * v.half(k)), z = Math.round(v.z(k)), h = 5 + (i % 2);
        put(g, blockBox(B.PINE_LOG, 1, h, 1), x, h / 2, z);
        put(g, blockBox(B.PINE_LEAVES, 5, 1, 5), x, 2.5, z);
        put(g, blockBox(B.PINE_LEAVES, 3, 1, 3), x, 3.5, z);
        put(g, blockBox(B.PINE_LEAVES, 3, 1, 3), x, h - 0.5, z);
        put(g, blockBox(B.PINE_LEAVES, 1, 2, 1), x, h + 1, z);
        put(g, blockBox(B.SNOW, 1, 0.25, 1), x, h + 2.1, z);
      });
    },
    sea(g, box, v) {
      const z0 = v.z(0.4), geo = new THREE.PlaneGeometry(1800, 900);
      geo.attributes.uv.array.forEach((u, i, a) => { a[i] = u * (i % 2 ? 900 : 1800); });
      const sea = new THREE.Mesh(geo, tileMat(BLOCKS[B.WATER].top));
      sea.rotation.x = -Math.PI / 2;
      put(g, sea, 0, 0.04, z0 - 450);
      for (const [kx, k, w, h] of [[-0.95, -0.2, 2, 1], [-0.85, 0, 1, 2], [0.95, -0.3, 2, 1], [1.1, -0.1, 1, 1]]) put(g, blockBox(B.SANDSTONE, w, h, 1), Math.round(kx * v.half(k)), h / 2, Math.round(v.z(k)));
    },
    // owner 2026-12-13: a Picture World backdrop's stacks of its own blocks (photoshots.js PW) and things floating in its sky
    props(g, box, v, bd) {
      [[-0.92, 0.2], [-0.5, 1.2], [-0.12, 2.2], [0.38, 1], [0.8, 0.1], [1.2, 1.6], [-1.3, 2]].forEach(([kx, k], i) => {
        const stack = bd.props?.[i % bd.props.length] || [];
        const x = Math.round(kx * v.half(k)), z = Math.round(v.z(k));
        let y = 0;
        for (const [name, w, h, d = w] of stack) { put(g, blockBox(bid(name), w, h, d), x, y + h / 2, z); y += h; }
      });
      if (bd.float) for (const [kx, k, deg, w] of [[-0.8, 0.6, 3, 2], [-0.3, 2.4, 6, 3], [0.45, 1.6, 4.5, 2], [0.85, 0.4, 2.5, 2], [0.1, 3, 7, 3], [-1.1, 2.8, 5.5, 2]]) {
        put(g, blockBox(bid(bd.float), w, w, w), Math.round(kx * v.half(k)), Math.round(v.up(k, deg)), Math.round(v.z(k)));
      }
    },
    palms(g, box, v, bd) {
      DECOR.sea(g, box, v, bd);
      [[-0.92, 0.1], [-0.55, 0.3], [0.42, 0.25], [0.86, 0.05], [1.15, 0.35]].forEach(([kx, k], i) => {
        const x = Math.round(kx * v.half(k)), z = Math.round(v.z(k)), h = 4 + (i % 2);
        put(g, blockBox(B.PALM_LOG, 1, h, 1), x, h / 2, z);
        put(g, blockBox(B.PALM_LEAVES, 5, 1, 1), x, h + 0.5, z);
        put(g, blockBox(B.PALM_LEAVES, 1, 1, 5), x, h + 0.5, z);
        put(g, blockBox(B.PALM_LEAVES, 1, 1, 1), x, h + 1.5, z);
      });
    },
    puffs(g, box, v) {
      for (const [kx, k, deg, w, d] of [[-0.8, 0.6, 3, 4, 2], [-0.3, 2.4, 6, 5, 3], [0.45, 1.6, 4.5, 3, 2], [0.85, 0.4, 2.5, 4, 2], [0.1, 3, 7, 6, 3], [-1.1, 2.8, 5.5, 3, 2]]) {
        const x = Math.round(kx * v.half(k)), y = Math.round(v.up(k, deg)), z = Math.round(v.z(k));
        put(g, blockBox(B.CLOUD, w, 1, d), x, y, z);
        put(g, blockBox(B.CLOUD, Math.max(1, w - 2), 1, Math.max(1, d - 1)), x, y + 1, z);
      }
    },
  };

  function disposePlace() {
    const s = stage;
    if (!s?.place) return;
    s.place.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.userData.own) o.material.dispose(); } });
    s.scene.remove(s.place); s.place = null;
    s.dome?.material.map?.dispose();
  }
  // The place: the ground, the steps the back rows stand on, the things behind, the sky and its light.
  function buildPlace() {
    const s = stage, bd = backdropOf(st.backdrop), L = s.layout;
    disposePlace();
    const g = new THREE.Group();
    const geo = new THREE.PlaneGeometry(1800, 1800);
    geo.attributes.uv.array.forEach((v, i, a) => { a[i] = v * 1800; });
    const ground = new THREE.Mesh(geo, tileMat(BLOCKS[bid(bd.ground)].top));
    ground.rotation.x = -Math.PI / 2;
    g.add(ground);
    const x0 = L.box.x0 - 0.7, x1 = L.box.x1 + 0.7;
    L.rows.forEach((row, r) => {
      if (row.y <= 0) return;
      const last = r === L.rows.length - 1;
      const front = row.z + row.d / 2 + PHOTO.rowGap / 2, back = row.z - row.d / 2 - (last ? 0.5 : PHOTO.rowGap / 2);
      put(g, blockBox(bid(bd.step), x1 - x0, row.y, front - back), (x0 + x1) / 2, row.y / 2, (front + back) / 2);
    });
    const fit = fitCamera(), tanH = Math.tan(PHOTO.fov * Math.PI / 360) * PHOTO.w / PHOTO.h;
    const behind = k => 13 + fit.dist * 0.4 + k * (5 + fit.dist * 0.22);
    DECOR[bd.decor]?.(g, L.box, {
      z: k => L.box.z0 - behind(k),
      half: k => (fit.dist + (L.box.z1 - L.box.z0) / 2 + behind(k)) * tanH,
      up: (k, deg) => fit.y + Math.sin(PHOTO.pitch0) * fit.dist + (fit.dist + (L.box.z1 - L.box.z0) / 2 + behind(k)) * Math.tan(deg * Math.PI / 180),
    }, bd);
    s.scene.add(g); s.place = g;
    const horizon = new THREE.Color(bd.sky[2]);
    s.dome.material.map = skyTexture(bd); s.dome.material.needsUpdate = true;
    s.scene.fog = new THREE.Fog(horizon, 30, 200);
    const tint = bd.tint ?? 0xffffff;
    s.lights.hemi.color.setHex(tint); s.lights.hemi.groundColor.setHex(bd.light[1]); s.lights.hemi.intensity = bd.light[0];
    s.lights.sun.color.setHex(tint); s.lights.sun.intensity = bd.light[2];
    frame();
  }

  function disposeGroup() {
    const s = stage;
    if (!s?.group) return;
    for (const m of s.models) disposeModel(m.model);
    if (s.person) disposeModel(s.person);
    s.scene.remove(s.group);
    s.group = null; s.models = []; s.person = null;
  }
  // Everyone in the photo: built, measured, and put on their spots.
  function buildGroup() {
    const s = stage;
    disposeGroup();
    const { list, cut } = shotCreatures(game, st.shot);
    st.cut = cut;
    const g = new THREE.Group(), shadowMat = s.shadowMat, bb = new THREE.Box3(), one = new THREE.Box3(), c = new THREE.Vector3();
    const built = list.map((cr, i) => {
      const model = buildModel(cr.species, cr.paint || undefined, cr);
      bb.makeEmpty();
      for (const t of POSES) { animateModel(model, t, false); bb.union(one.setFromObject(model)); } // its room while it bobs, hops and hovers
      bb.getCenter(c);
      return { cr, model, cx: c.x, cz: c.z, size: { w: bb.max.x - bb.min.x, d: bb.max.z - bb.min.z, h: Math.max(0.3, bb.max.y) }, phase: (i * 1.7) % 6.28 };
    });
    const L = groupLayout(built.map(b => b.size), { me: st.me });
    const shadow = (spot, w, d) => {
      const m = new THREE.Mesh(s.shadowGeo, shadowMat);
      m.rotation.x = -Math.PI / 2; m.scale.set(w * 0.5, d * 0.5, 1); m.position.set(spot.x, spot.y + 0.03, spot.z);
      m.userData.shadow = true; m.renderOrder = 1;
      g.add(m);
    };
    s.models = built.map((b, i) => {
      const spot = L.spots[i], holder = new THREE.Group();
      holder.position.set(spot.x, spot.y, spot.z); holder.rotation.y = spot.yaw;
      b.model.position.set(-b.cx, 0, -b.cz);
      holder.add(b.model); g.add(holder);
      shadow(spot, Math.max(0.5, b.size.w), Math.max(0.5, b.size.d));
      return { holder, model: b.model, phase: b.phase, creature: b.cr };
    });
    if (L.me) {
      const p = buildPerson(PLAYER_OUTFIT);
      p.position.set(L.me.x, L.me.y, L.me.z); p.rotation.y = L.me.yaw;
      g.add(p); s.person = p;
      shadow(L.me, 0.8, 0.6);
    }
    s.scene.add(g); s.group = g; s.layout = L;
    // one row is looked at from lower down (more sky); a creature alone turns a little, like a portrait
    s.yaw0 = built.length === 1 && !L.me ? PHOTO.soloYaw : 0;
    st.yaw = s.yaw0; st.pitch = L.rows.length === 1 ? PHOTO.pitchLow : PHOTO.pitch0; st.zoom = 1;
    animate(0);
  }

  // The camera looks at the middle of the group from where the drag and the zoom put it.
  // Where the camera looks (the group's middle) and how far back it stands to see everyone (zoom 1).
  function fitCamera() {
    const b = stage.layout.box, p0 = PHOTO.pitch0;
    const hh = (b.y1 - b.y0) / 2, hd = (b.z1 - b.z0) / 2;
    const y0 = stage.yaw0 || 0, hw = (b.x1 - b.x0) / 2, wide = hw * Math.cos(y0) + hd * Math.sin(Math.abs(y0)); // turned a little, the depth adds to the width
    const seen = { x0: -wide, x1: wide, y0: 0, y1: 2 * (hh * Math.cos(p0) + hd * Math.sin(p0)), z0: b.z0, z1: b.z1 }; // looked at a little from above, the depth adds to the height
    return { x: (b.x0 + b.x1) / 2, y: hh * 0.92, z: (b.z0 + b.z1) / 2, dist: fitDistance(seen, PHOTO.w / PHOTO.h) };
  }
  function frame() {
    const s = stage;
    if (!s?.layout) return;
    const { x: tx, y: ty, z: tz, dist: d0 } = fitCamera(), dist = d0 * st.zoom;
    s.cam.position.set(tx + Math.sin(st.yaw) * Math.cos(st.pitch) * dist, ty + Math.sin(st.pitch) * dist, tz + Math.cos(st.yaw) * Math.cos(st.pitch) * dist);
    s.cam.lookAt(tx, ty, tz);
    s.dome.position.copy(s.cam.position);
    s.dist = dist;
    if (s.scene.fog) { s.scene.fog.near = dist + 25; s.scene.fog.far = dist + 190; }
    s.lights.sun.position.set(tx + 4, ty + 9, tz + 7); s.lights.sun.target.position.set(tx, ty, tz); s.lights.sun.target.updateMatrixWorld();
  }

  function animate(t) {
    const s = stage;
    for (const m of s.models) animateModel(m.model, t + m.phase, false);
    const parts = s.person?.userData.parts;
    if (parts) { // you wave
      parts.arms[1].g.rotation.z = 2.55 + Math.sin(t * 5) * 0.28;
      parts.arms[0].g.rotation.z = 0; parts.arms[0].g.rotation.x = Math.sin(t * 1.3) * 0.05;
    }
  }
  const draw = () => { const s = stage; s.renderer.render(s.scene, s.cam); };

  function fit() {
    const s = stage, box = document.getElementById('photo-stage');
    if (!s || !box) return;
    const w = Math.max(160, box.clientWidth), h = Math.round(w * PHOTO.h / PHOTO.w);
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    if (s.w === w && s.ratio === ratio) return;
    s.w = w; s.ratio = ratio;
    s.renderer.setPixelRatio(ratio);
    s.renderer.setSize(w, h, false);
  }

  function ensureStage() {
    if (stage) return stage;
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    const scene = new THREE.Scene();
    const hemi = new THREE.HemisphereLight(0xffffff, 0x556655, 1.6), sun = new THREE.DirectionalLight(0xffffff, 1.4);
    scene.add(hemi, sun, sun.target);
    const cam = new THREE.PerspectiveCamera(PHOTO.fov, PHOTO.w / PHOTO.h, 0.3, 4000);
    const rad = Math.PI / 180;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 12, Math.PI, Math.PI, (90 - SKY.up) * rad, (SKY.up + SKY.down) * rad),
      new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false }));
    dome.renderOrder = -1;
    scene.add(dome);
    const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false });
    stage = { renderer, scene, cam, dome, lights: { hemi, sun }, shadowMat, shadowGeo: new THREE.CircleGeometry(1, 20), models: [], person: null, group: null, place: null, layout: null, raf: 0, t: 0, last: 0, frameNo: 0, w: 0 };
    renderer.domElement.id = 'photo-canvas';
    wireCanvas(renderer.domElement);
    return stage;
  }

  // drag = turn, pinch / wheel = zoom
  function wireCanvas(c) {
    const pts = new Map();
    let pinch = 0;
    const spread = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    c.addEventListener('pointerdown', e => { c.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 2) pinch = spread(); e.preventDefault(); });
    c.addEventListener('pointermove', e => {
      const p = pts.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      if (pts.size === 1) api.turn(-dx * 0.007, dy * 0.005);
      else if (pts.size === 2) { const d = spread(); if (pinch > 0 && d > 0) api.zoomBy(pinch / d); pinch = d; }
    });
    const up = e => { pts.delete(e.pointerId); pinch = 0; };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); api.zoomBy(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  }

  function loop(now) {
    const s = stage;
    if (!s || !api.isOpen) { if (s) s.raf = 0; return; }
    s.raf = requestAnimationFrame(loop);
    if (st.photo) return; // the picture just taken is showing
    const dt = Math.min(0.1, (now - s.last) / 1000); s.last = now; s.t += dt;
    if (s.models.length > PHOTO.slowOver && ++s.frameNo % 3) return;
    fit();
    animate(s.t);
    draw();
  }

  // ---- the panel ----
  const $ = id => document.getElementById(id);
  const say = text => { const p = $('photo-said'); if (p) p.textContent = text || ''; };
  function render() {
    const body = $('photo-body');
    if (!body) return;
    const touch = !!game.isTouch?.();
    const opt = (id, cls, on, dim, ...kids) => el('button', { id, class: `ph-opt ${cls}${on ? ' on' : ''}${dim ? ' dim' : ''}` }, ...kids);
    body.replaceChildren(
      el('div', { class: 'ph-main' },
        el('div', { class: 'ph-left' },
          el('div', { id: 'photo-stage', class: st.photo ? 'shot' : '' },
            stage.renderer.domElement,
            st.photo ? el('img', { id: 'photo-shot', src: st.photo.url, alt: 'Your photo', draggable: 'false' }) : null,
            el('div', { id: 'photo-flash' })),
          el('p', { class: 'ph-tip' }, st.photo ? (touch ? 'Tap Save. Or press and hold the picture.' : 'Save puts it in your Downloads.') : (touch ? 'Drag to turn · pinch to zoom' : 'Drag to turn · wheel to zoom'))),
        st.photo
          ? el('div', { class: 'ph-side' },
            el('h2', {}, 'Nice photo!'),
            el('button', { id: 'photo-save', class: 'primary ph-big', onclick: () => api.save() }, '💾 Save'),
            el('button', { id: 'photo-again', class: 'ph-big', onclick: () => api.again() }, '📷 Another one'),
            el('p', { id: 'photo-said', class: 'ph-said' }))
          : el('div', { class: 'ph-side' },
            el('h2', {}, '📷 Photo'),
            el('div', { class: 'ph-label' }, 'Who?'),
            el('div', { class: 'ph-row', id: 'photo-shots' }, SHOTS.map(s => {
              const why = s.whyNot(game);
              const b = opt(`photo-shot-${s.id}`, 'ph-who', s.id === st.shot, !!why, el('span', { class: 'ph-ico' }, s.icon), el('span', {}, s.name));
              b.addEventListener('click', () => (why ? say(why) : api.pick(s.id)));
              return b;
            })),
            (() => { const b = opt('photo-me', 'ph-me', st.me, false, el('span', { class: 'ph-ico' }, '🧍'), el('span', {}, st.me ? 'With me: yes' : 'With me: no')); b.addEventListener('click', () => api.setMe(!st.me)); return b; })(),
            el('div', { class: 'ph-label' }, 'Where?'),
            el('div', { class: 'ph-row', id: 'photo-places' }, BACKDROPS.filter(b => backdropOpen(b, game.craft)).map(b => {
              const k = opt(`photo-place-${b.id}`, 'ph-place', b.id === st.backdrop, false, el('span', { class: 'ph-ico' }, b.icon), el('span', {}, b.name));
              k.addEventListener('click', () => api.setBackdrop(b.id));
              return k;
            }), game.craft?.lesson && BACKDROPS.some(b => !backdropOpen(b, game.craft)) // owner 2026-12-13: Picture World places are made in the Workshop
              ? (() => { const k = opt('photo-place-more', 'ph-place', false, true, el('span', { class: 'ph-ico' }, '🧪'), el('span', {}, 'More places')); k.addEventListener('click', () => say('Make Picture World places in the Workshop!')); return k; })()
              : null),
            el('button', { id: 'photo-snap', class: 'primary ph-big', onclick: () => api.snap() }, '📸 Snap!'),
            el('p', { id: 'photo-said', class: 'ph-said' }, st.cut ? `So many! The first ${PHOTO.max} are in the photo.` : ''))));
    stage.w = 0; // the stage box is new: measure it again
    fit();
  }
  function wire() {
    if (wired) return;
    wired = true;
    window.addEventListener('resize', () => { if (api.isOpen && stage) { stage.w = 0; fit(); if (!st.photo) draw(); } });
  }

  // The name of the guardian (or nothing) and a small "PokeCraft" in the corners of the saved picture.
  function caption(g, w, h) {
    const { list } = shotCreatures(game, st.shot);
    const title = shotOf(st.shot)?.title?.(game, list, nameOf) || '';
    const k = w / 1600;
    g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    const text = (s, x, y, px, align) => {
      g.font = `${Math.round(px * k)}px VT323, ui-monospace, monospace`; g.textAlign = align;
      g.lineWidth = Math.max(3, px * k * 0.18); g.strokeStyle = 'rgba(10,12,24,0.85)'; g.strokeText(s, x, y);
      g.fillStyle = '#fff'; g.fillText(s, x, y);
    };
    if (title) text(title, 34 * k, h - 32 * k, 64, 'left');
    text('PokeCraft', w - 30 * k, h - 30 * k, 44, 'right');
  }

  const api = {
    get isOpen() { const p = $('photo'); return !!p && !p.classList.contains('hidden'); },
    // ui.openPanel('photo') calls this once the overlay shows
    open() {
      ensureStage(); wire();
      st.photo = null; st.saved = null;
      st.shot = firstShot(game, st.shot) ?? 'team';
      if (!backdropOpen(backdropOf(st.backdrop), game.craft)) st.backdrop = BACKDROPS[0].id; // (a place made in another save)
      buildGroup(); buildPlace();
      render();
      const s = stage;
      s.last = performance.now();
      draw();
      if (!s.raf) s.raf = requestAnimationFrame(loop);
    },
    // ui.closePanel() calls this: the stage is emptied (the renderer stays for the next time)
    close() {
      if (!stage) return;
      cancelAnimationFrame(stage.raf); stage.raf = 0;
      disposeGroup(); disposePlace();
      stage.layout = null;
      if (st.photo) { URL.revokeObjectURL(st.photo.url); st.photo = null; }
      $('photo-body')?.replaceChildren();
    },
    pick(id) {
      const s = shotOf(id);
      if (!s || s.whyNot(game) || !api.isOpen) return false;
      st.shot = id;
      buildGroup(); buildPlace(); render(); draw();
      return true;
    },
    setMe(on) {
      st.me = !!on; store.set({ me: st.me, backdrop: st.backdrop });
      if (!api.isOpen) return;
      buildGroup(); buildPlace(); render(); draw();
    },
    setBackdrop(id) {
      if (!backdropOpen(backdropOf(id), game.craft)) { say('Make this place in the Workshop first!'); return false; }
      st.backdrop = backdropOf(id).id; store.set({ me: st.me, backdrop: st.backdrop });
      if (!api.isOpen) return;
      buildPlace(); render(); draw();
    },
    turn(dyaw, dpitch) {
      st.yaw = clamp(st.yaw + dyaw, -PHOTO.yaw, PHOTO.yaw);
      st.pitch = clamp(st.pitch + dpitch, PHOTO.pitch[0], PHOTO.pitch[1]);
      if (stage?.layout && !st.photo) { frame(); draw(); }
    },
    zoomBy(k) {
      st.zoom = clamp(st.zoom * k, PHOTO.zoom[0], PHOTO.zoom[1]);
      if (stage?.layout && !st.photo) { frame(); draw(); }
    },
    // Takes the picture: the stage drawn once at the photo's own size, the caption on top. -> the photo (also st.photo)
    async snap({ w = PHOTO.w, h = PHOTO.h } = {}) {
      const s = stage;
      if (!api.isOpen || !s?.layout || api.busy) return null;
      api.busy = true;
      try {
        const max = s.renderer.capabilities.maxTextureSize || 4096;
        if (w > max) { h = Math.round(h * max / w); w = max; }
        sound.play('camera');
        frame(); animate(s.t);
        s.renderer.setPixelRatio(1); s.renderer.setSize(w, h, false);
        draw();
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const g = c.getContext('2d');
        g.drawImage(s.renderer.domElement, 0, 0, w, h);
        s.w = 0; fit(); draw(); // the stage back at its own size
        caption(g, w, h);
        const blob = await new Promise(res => c.toBlob(res, 'image/png'));
        if (!blob) { say('That did not work. Try again!'); return null; }
        if (st.photo) URL.revokeObjectURL(st.photo.url);
        st.photo = { url: URL.createObjectURL(blob), blob, name: fileName(st.shot, st.me), w, h };
        st.saved = null;
        if (api.isOpen) { render(); const f = $('photo-flash'); f?.classList.add('go'); }
        return st.photo;
      } finally { api.busy = false; }
    },
    again() {
      if (st.photo) { URL.revokeObjectURL(st.photo.url); st.photo = null; }
      st.saved = null;
      if (!api.isOpen) return;
      render(); stage.last = performance.now(); draw();
    },
    // Saves the picture just taken: the tablet's share sheet ("Save Image") where there is one, else a download.
    async save() {
      const p = st.photo;
      if (!p) return null;
      const file = typeof File === 'function' ? new File([p.blob], p.name, { type: 'image/png' }) : null;
      let can = false;
      try { can = !!(game.isTouch?.() && file && navigator.share && navigator.canShare?.({ files: [file] })); } catch { can = false; }
      if (can) {
        try { await navigator.share({ files: [file] }); st.saved = 'share'; say('Done!'); return st.saved; } catch (e) {
          if (e?.name === 'AbortError') { say(''); return null; } // closed the sheet: nothing to say
        }
      }
      const a = el('a', { href: p.url, download: p.name, style: 'display:none' });
      document.body.append(a); a.click(); a.remove();
      st.saved = 'download';
      say(game.isTouch?.() ? 'Saved! Look in your Files, or press and hold the picture.' : 'Saved! Look in your Downloads.');
      return st.saved;
    },
    get stage() { return stage; }, // (tests look through the stage's own camera)
    info() {
      const s = stage;
      return {
        open: api.isOpen, shot: st.shot, me: st.me, backdrop: st.backdrop, yaw: st.yaw, pitch: st.pitch, zoom: st.zoom, cut: st.cut,
        count: s?.models.length ?? 0, person: !!s?.person, rows: s?.layout?.rows.length ?? 0, dist: s?.dist ?? 0,
        shots: SHOTS.map(x => ({ id: x.id, why: x.whyNot(game) })),
        species: s?.models.map(m => m.creature.species) ?? [],
        photo: st.photo ? { name: st.photo.name, w: st.photo.w, h: st.photo.h, bytes: st.photo.blob.size } : null, saved: st.saved,
      };
    },
  };
  return api;
}
