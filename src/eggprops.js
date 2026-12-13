// Eggs (plans/eggs.md): the models. A nest of twigs and straw, and an egg striped in its two parents' colours (a soft swirl, vertex
// colours, one mesh) wound in thin pencil lines that come off one by one (`setLines`). Cheap: a few meshes per nest; nests are only
// drawn in your own main world near you.
import * as THREE from 'three';

const twig = new THREE.MeshLambertMaterial({ color: 0x8a5a2b });
const straw = new THREE.MeshLambertMaterial({ color: 0xd9b45a });
const pencil = new THREE.MeshBasicMaterial({ color: 0x3a3a44 });

// The nest: a ring of twigs with straw inside, 1.1 wide, about 0.3 high, its middle at (0, 0, 0) on the floor.
export function buildNest() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.12, 6, 14), twig);
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.14; ring.scale.set(1, 1, 0.9);
  g.add(ring);
  const bed = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.3, 0.1, 12), straw);
  bed.position.y = 0.06; g.add(bed);
  const stick = new THREE.BoxGeometry(0.7, 0.04, 0.04);
  for (let i = 0; i < 9; i++) { // a few twigs sticking out
    const m = new THREE.Mesh(stick, i % 3 ? twig : straw);
    const a = i * 2.39;
    m.position.set(Math.cos(a) * 0.36, 0.12 + (i % 3) * 0.06, Math.sin(a) * 0.36);
    m.rotation.set(0.3 * Math.sin(i), a + 1.2, 0.25 * Math.cos(i * 1.7));
    g.add(m);
  }
  g.userData.nest = true;
  return g;
}

// The egg: about 0.45 tall, its bottom at y 0. colours = [a, b] (numbers). lines = how many pencil lines it shows now.
export function buildEgg(colours, lines, total = lines) {
  const [a, b] = colours.length === 2 ? colours : [0xdddddd, 0xbbbbbb];
  const geo = new THREE.SphereGeometry(0.2, 18, 14);
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
  const ca = new THREE.Color(a), cb = new THREE.Color(b), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const swirl = Math.sin(Math.atan2(z, x) * 2 + y * 22); // two coloured swirls round the egg
    c.copy(ca).lerp(cb, swirl > 0 ? 1 : 0).lerp(new THREE.Color(0xffffff), 0.12 * (1 + y / 0.2));
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const shell = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
  shell.scale.set(1, 1.2, 1); shell.position.y = 0.24;
  const g = new THREE.Group();
  g.add(shell);
  const strokes = [];
  for (let i = 0; i < total; i++) { // pencil lines wound round it, at slants
    const h = -0.15 + (i + 0.5) * (0.3 / total);
    const r = 0.2 * Math.sqrt(Math.max(0.05, 1 - (h / 0.2) ** 2)) + 0.006;
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 4, 22), pencil);
    m.position.y = 0.24 + h * 1.2; m.rotation.set(Math.PI / 2 + 0.25 * Math.sin(i * 2.1), 0.2 * Math.cos(i * 1.3), 0);
    g.add(m); strokes.push(m);
  }
  g.userData = { shell, strokes, egg: true };
  setLines(g, lines);
  return g;
}
export function setLines(egg, n) { egg.userData.strokes.forEach((m, i) => { m.visible = i < n; }); }

// Bits of shell flying apart (the hatch): a little group of flat pieces; `t` 0..1 moves them out and down.
export function buildShellBits(colours) {
  const g = new THREE.Group();
  const geo = new THREE.BoxGeometry(0.1, 0.02, 0.08);
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: colours[i % 2] ?? 0xffffff }));
    m.userData.dir = new THREE.Vector3(Math.cos(i * 0.63 * Math.PI), 1.2 + (i % 3) * 0.4, Math.sin(i * 0.63 * Math.PI)).multiplyScalar(0.9);
    g.add(m);
  }
  g.userData.bits = true;
  return g;
}
export function moveShellBits(g, t) {
  for (const m of g.children) {
    const d = m.userData.dir;
    m.position.set(d.x * t, 0.25 + d.y * t - 2.4 * t * t, d.z * t);
    m.rotation.set(t * 9, t * 5, t * 7);
  }
}

export function disposeGroup(g) {
  g?.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && ![twig, straw, pencil].includes(o.material)) o.material.dispose?.(); });
  g?.removeFromParent();
}
