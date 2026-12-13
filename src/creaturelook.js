// A creature's own look from the Workshop (owner 2026-12-13, plans/crafting.md section 9): what it wears (`c.wear`, recipe 2: an
// accessory on its head) and its colour (`c.tint`, recipe 7: a treat brought it in another colour). Looks only: the same species,
// stats and Book entry. `dressModel(group, look)` is called by species.js buildModel(species, paint, look) before the root is scaled,
// so every place that draws a creature with its look (battles, riding, being it, photos, portraits, statues) gets the same.
import * as THREE from 'three';
import { CUBE_COLOURS, cleanTint, cleanWear } from './craftcore.js';

const mat = color => new THREE.MeshLambertMaterial({ color });
function blk(parent, w, h, d, color, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  m.position.set(x, y, z); parent.add(m); return m;
}
const GOLD = 0xf2c230;
const SRGB = THREE.SRGBColorSpace;

// Each accessory built about 1 block wide, sitting on y 0, its front toward +z. parts: the model's parts (a propeller spins).
export const WEAR_BUILDERS = {
  crown(g) {
    for (const [x, z, w, d] of [[0, 0.4, 0.9, 0.1], [0, -0.4, 0.9, 0.1], [0.4, 0, 0.1, 0.9], [-0.4, 0, 0.1, 0.9]]) blk(g, w, 0.22, d, GOLD, x, 0.11, z);
    for (const [x, z] of [[-0.4, 0.4], [0.4, 0.4], [-0.4, -0.4], [0.4, -0.4], [0, 0.4], [0, -0.4], [0.4, 0], [-0.4, 0]]) blk(g, 0.1, 0.16, 0.1, GOLD, x, 0.3, z);
    blk(g, 0.14, 0.14, 0.06, 0xe33b3b, 0, 0.12, 0.44);
  },
  piratehat(g) {
    blk(g, 1.1, 0.08, 0.7, 0x2a2a30, 0, 0.04, 0);
    blk(g, 0.7, 0.3, 0.5, 0x2a2a30, 0, 0.22, 0);
    const brim = blk(g, 1.0, 0.2, 0.06, 0x2a2a30, 0, 0.18, 0.33); brim.rotation.x = -0.35;
    blk(g, 0.16, 0.14, 0.04, 0xf2f2f2, 0, 0.22, 0.37);
  },
  partyhat(g) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.8, 8), mat(0xff6fb0)); cone.position.y = 0.4; g.add(cone);
    for (const y of [0.18, 0.42]) { const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.32 - y * 0.38, 0.32 - y * 0.38 + 0.04, 0.08, 8), mat(0xffe14d)); ring.position.y = y; g.add(ring); }
    blk(g, 0.16, 0.16, 0.16, 0x4d9dff, 0, 0.84, 0);
  },
  bow(g) {
    for (const s of [-1, 1]) { const l = blk(g, 0.36, 0.3, 0.12, 0xff4f8b, s * 0.22, 0.16, 0); l.rotation.z = s * 0.35; }
    blk(g, 0.14, 0.14, 0.14, 0xd6336c, 0, 0.16, 0);
  },
  tophat(g) {
    blk(g, 1.0, 0.07, 1.0, 0x22222a, 0, 0.035, 0);
    blk(g, 0.62, 0.7, 0.62, 0x22222a, 0, 0.42, 0);
    blk(g, 0.64, 0.1, 0.64, 0xc0392b, 0, 0.14, 0);
  },
  cap(g) {
    blk(g, 0.8, 0.26, 0.8, 0x3c6edc, 0, 0.13, 0);
    blk(g, 0.5, 0.1, 0.5, 0x3c6edc, 0, 0.3, 0);
    blk(g, 0.74, 0.06, 0.46, 0x2a4fa8, 0, 0.03, 0.56);
    blk(g, 0.1, 0.06, 0.1, 0xf2f2f2, 0, 0.37, 0);
  },
  chefhat(g) {
    blk(g, 0.8, 0.22, 0.8, 0xf6f6f6, 0, 0.11, 0);
    blk(g, 0.62, 0.36, 0.62, 0xffffff, 0, 0.4, 0);
    for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) blk(g, 0.38, 0.3, 0.38, 0xffffff, x, 0.68, z);
  },
  propeller(g, parts) {
    blk(g, 0.8, 0.24, 0.8, 0xffe14d, 0, 0.12, 0);
    for (const [x, c] of [[-0.2, 0xe33b3b], [0.2, 0x3c6edc]]) blk(g, 0.4, 0.25, 0.82, c, x, 0.13, 0);
    blk(g, 0.06, 0.24, 0.06, 0x555555, 0, 0.36, 0);
    const spin = new THREE.Group(); spin.position.y = 0.5; g.add(spin);
    blk(spin, 0.9, 0.03, 0.14, 0x50aa46);
    (parts.spin ??= []).push({ g: spin, axis: 'y', speed: 9 });
  },
  flowers(g) {
    const cols = [0xff6fb0, 0xffe14d, 0xffffff, 0x9d5cff, 0xff963c];
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2;
      blk(g, 0.16, 0.16, 0.16, cols[i % cols.length], Math.sin(a) * 0.42, 0.1, Math.cos(a) * 0.42);
      blk(g, 0.12, 0.06, 0.12, 0x50aa46, Math.sin(a + 0.3) * 0.44, 0.04, Math.cos(a + 0.3) * 0.44);
    }
  },
  bandana(g) {
    for (const [x, z, w, d] of [[0, 0.42, 0.9, 0.08], [0, -0.42, 0.9, 0.08], [0.42, 0, 0.08, 0.9], [-0.42, 0, 0.08, 0.9]]) blk(g, w, 0.18, d, 0xe33b3b, x, -0.34, z);
    for (const s of [-1, 1]) { const t = blk(g, 0.12, 0.26, 0.06, 0xe33b3b, s * 0.08, -0.46, -0.48); t.rotation.z = s * 0.4; }
    for (const x of [-0.25, 0.1, 0.32]) blk(g, 0.06, 0.06, 0.02, 0xffffff, x, -0.32, 0.47);
  },
};

const tmp = new THREE.Box3(), tc = new THREE.Vector3(), ts = new THREE.Vector3();
// Puts accessory `wear` on the model's head (parts.head, else the top of the body), sized to the head. -> the accessory group or null.
export function wearOn(group, wear) {
  const id = cleanWear(wear), build = id && WEAR_BUILDERS[id];
  const parts = group.userData.parts || {};
  const root = parts.root || group.children[0] || group;
  if (!build) return null;
  group.updateMatrixWorld(true);
  const head = parts.head || root;
  tmp.setFromObject(head);
  if (tmp.isEmpty()) return null;
  tmp.getCenter(tc); tmp.getSize(ts);
  const w = Math.min(1.4, Math.max(0.22, Math.min(ts.x, ts.z * 1.3) * 0.85));
  const hat = new THREE.Group();
  build(hat, parts);
  hat.scale.setScalar(w);
  hat.position.set(tc.x, tmp.max.y - 0.02 * w, tc.z);
  hat.userData.wear = id;
  root.add(hat); // (root is not scaled yet when buildModel calls this)
  if (parts.head) parts.head.attach(hat); // it nods with the head
  return hat;
}

// Turns a model to another colour: every part keeps its light and dark, its hue becomes the tint's. Eyes, white / black parts,
// glows and rainbow creatures stay as they are.
export function tintOn(group, tint) {
  const t = cleanTint(tint);
  const parts = group.userData.parts || {};
  if (t == null || parts.rainbow) return false;
  const hsl = {}, to = {};
  new THREE.Color(CUBE_COLOURS[t].hex).getHSL(to, SRGB);
  group.traverse(o => {
    if (!o.isMesh || o.userData.eye || o.userData.look || o.userData.wear) return;
    if (o.material?.vertexColors && o.material.color && !Array.isArray(o.material)) { // merged parts (wool, fur): a pastel of the tint over their colours
      o.material = o.material.clone(); o.material.color.setHSL(to.h, 0.6, 0.8, SRGB); o.material.userData = { tinted: true };
      return;
    }
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!m?.color || m.vertexColors || m.userData?.tinted) continue;
      m.color.getHSL(hsl, SRGB); // (in the colours you see, not the renderer's linear ones)
      if (hsl.s < 0.12 && hsl.l < 0.15) continue; // blacks (pupils, claws) stay
      if (hsl.s < 0.12 && hsl.l > 0.85) { if (o.userData.small) continue; m.color.setHSL(to.h, 0.6, 0.78, SRGB); m.userData = { ...m.userData, tinted: true }; continue; } // white fur / wool turns pastel
      m.color.setHSL(to.h, Math.max(0.45, Math.min(0.9, (hsl.s + to.s) / 2)), Math.min(0.78, Math.max(0.22, hsl.l)), SRGB);
      m.userData = { ...m.userData, tinted: true };
    }
  });
  return true;
}

// What buildModel does with a creature's look ({ tint, wear }, e.g. the creature itself)
export function dressModel(group, look) {
  if (!look) return group;
  if (look.tint != null) tintOn(group, look.tint);
  if (look.wear) wearOn(group, look.wear);
  return group;
}
