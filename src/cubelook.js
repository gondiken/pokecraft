// Your own Capture Cube's look (owner 2026-12-11, plans/crafting.md): the 3D cube a battle throws and the little picture the workshop
// and the team cards show. A look is craftcore.js `cleanLook` (top, bottom, band, pattern, sticker); null = the plain red-and-white cube.
import * as THREE from 'three';
import { CUBE_COLOURS, PLAIN, GUARDIAN_STICKER, lookKey } from './craftcore.js';

const css = hex => `#${hex.toString(16).padStart(6, '0')}`;
const hexOf = i => CUBE_COLOURS[i]?.hex ?? 0xffffff;

// a pattern over a square of `s` pixels (the colour the band's)
function drawPattern(ctx, s, pattern, ink) {
  ctx.fillStyle = ink; ctx.strokeStyle = ink;
  const u = s / 8;
  if (pattern === 1) for (let i = 1; i < 8; i += 2) ctx.fillRect(0, i * u, s, u * 0.8);                               // stripes
  else if (pattern === 2) for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { ctx.beginPath(); ctx.arc((x + 0.5 + (y % 2) * 0.5) * s / 4 % s, (y + 0.5) * s / 4, u * 0.55, 0, Math.PI * 2); ctx.fill(); } // dots
  else if (pattern === 3) for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2) ctx.fillRect(x * s / 4, y * s / 4, s / 4, s / 4); // checks
  else if (pattern === 4) { ctx.lineWidth = u * 0.7; for (const y0 of [s * 0.3, s * 0.72]) { ctx.beginPath(); for (let k = 0; k <= 8; k++) ctx.lineTo(k * s / 8, y0 + (k % 2 ? -u : u)); ctx.stroke(); } } // zigzag
  else if (pattern === 5) for (const [x, y] of [[0.25, 0.3], [0.75, 0.3], [0.5, 0.72], [0.05, 0.75], [0.95, 0.75]]) heart(ctx, x * s, y * s, u * 1.1); // hearts
}
function heart(ctx, x, y, r) {
  ctx.beginPath(); ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.6, y - r * 1.2, x, y - r * 0.35);
  ctx.bezierCurveTo(x + r * 0.6, y - r * 1.2, x + r * 1.4, y - r * 0.1, x, y + r * 0.9); ctx.fill();
}
// a sticker drawn in a circle of radius r round (x, y)
export function drawSticker(ctx, sticker, x, y, r, guardianImg = null) {
  ctx.save();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = Math.max(1, r * 0.12); ctx.strokeStyle = '#222'; ctx.stroke();
  const k = r * 0.62;
  ctx.fillStyle = '#222'; ctx.strokeStyle = '#222'; ctx.lineWidth = Math.max(1, r * 0.14); ctx.lineCap = 'round';
  switch (sticker) {
    case 1: ctx.fillStyle = '#e8405a'; heart(ctx, x, y, k * 0.75); break;
    case 2: ctx.fillStyle = '#f0c828'; ctx.beginPath(); ctx.arc(x, y, k, 0.6, Math.PI * 2 - 0.6); ctx.arc(x + k * 0.5, y, k * 0.75, Math.PI * 2 - 0.9, 0.9, true); ctx.fill(); break;
    case 3: ctx.fillStyle = '#f0b020'; ctx.beginPath(); for (const [a, b] of [[0.2, -1], [-0.5, 0.15], [0, 0.15], [-0.2, 1], [0.5, -0.15], [0, -0.15]]) ctx.lineTo(x + a * k, y + b * k); ctx.fill(); break;
    case 4: ctx.fillStyle = '#50aa46'; ctx.beginPath(); ctx.ellipse(x, y, k * 0.45, k, 0.6, 0, Math.PI * 2); ctx.fill(); break;
    case 5: ctx.fillStyle = '#ff7a2a'; ctx.beginPath(); ctx.moveTo(x, y - k); ctx.quadraticCurveTo(x + k, y + k * 0.2, x, y + k); ctx.quadraticCurveTo(x - k, y + k * 0.2, x, y - k); ctx.fill(); break;
    case 6: ctx.fillStyle = '#3c8ee8'; ctx.beginPath(); ctx.moveTo(x, y - k); ctx.quadraticCurveTo(x + k * 0.8, y + k * 0.3, x, y + k * 0.8); ctx.quadraticCurveTo(x - k * 0.8, y + k * 0.3, x, y - k); ctx.fill(); break;
    case 7: ctx.fillStyle = '#ff8ac8'; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * k * 0.5, y + Math.sin(a) * k * 0.5, k * 0.38, 0, Math.PI * 2); ctx.fill(); } ctx.fillStyle = '#f0c828'; ctx.beginPath(); ctx.arc(x, y, k * 0.3, 0, Math.PI * 2); ctx.fill(); break;
    case 8: ctx.fillStyle = '#7a5030'; ctx.beginPath(); ctx.ellipse(x, y + k * 0.3, k * 0.45, k * 0.38, 0, 0, Math.PI * 2); ctx.fill(); for (const [a, b] of [[-0.55, -0.25], [-0.2, -0.6], [0.2, -0.6], [0.55, -0.25]]) { ctx.beginPath(); ctx.arc(x + a * k, y + b * k, k * 0.18, 0, Math.PI * 2); ctx.fill(); } break;
    case 9: ctx.fillStyle = '#f0c828'; ctx.beginPath(); ctx.arc(x, y, k, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#222'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * k * 0.35, y - k * 0.2, k * 0.12, 0, Math.PI * 2); ctx.fill(); } ctx.beginPath(); ctx.arc(x, y + k * 0.05, k * 0.5, 0.3, Math.PI - 0.3); ctx.stroke(); break;
    case GUARDIAN_STICKER:
      if (guardianImg?.complete && guardianImg.naturalWidth) { ctx.beginPath(); ctx.arc(x, y, r * 0.9, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(guardianImg, x - r * 1.1, y - r * 0.95, r * 2.2, r * 1.9); }
      else { ctx.fillStyle = '#8c46b4'; ctx.font = `${Math.round(k * 1.4)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('★', x, y); }
      break;
    default: break;
  }
  ctx.restore();
}

// one half's face: its colour and the pattern in the band's colour
function halfCanvas(look, half, s = 64) {
  const c = document.createElement('canvas'); c.width = c.height = s;
  const ctx = c.getContext('2d');
  ctx.fillStyle = css(hexOf(look[half])); ctx.fillRect(0, 0, s, s);
  if (look.pattern) { ctx.globalAlpha = 0.55; drawPattern(ctx, s, look.pattern, css(hexOf(look.band))); ctx.globalAlpha = 1; }
  return c;
}

const textures = new Map(); // look key -> { top, bottom, sticker } textures (shared, never disposed: a few at most)
function texturesOf(look, guardianImg) {
  const key = lookKey(look) + (look.sticker === GUARDIAN_STICKER && guardianImg?.complete ? ':g' : '');
  if (textures.has(key)) return textures.get(key);
  const tex = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; return t; };
  const st = document.createElement('canvas'); st.width = st.height = 64;
  drawSticker(st.getContext('2d'), look.sticker, 32, 32, 30, guardianImg);
  const out = { top: tex(halfCanvas(look, 'top')), bottom: tex(halfCanvas(look, 'bottom')), sticker: look.sticker ? tex(st) : null };
  textures.set(key, out);
  return out;
}

// The battle's Capture Cube (0.3 wide), in your design. Its materials are its own (disposed with the group: disposeCube).
export function makeCubeMesh(look = null, guardianImg = null) {
  const g = new THREE.Group();
  if (!look) {
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.3), new THREE.MeshLambertMaterial({ color: 0xe33b3b }));
    const bottom = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.3), new THREE.MeshLambertMaterial({ color: 0xf2f2f2 }));
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.32), new THREE.MeshLambertMaterial({ color: 0x222222 }));
    const button = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.04), new THREE.MeshLambertMaterial({ color: 0xffffff }));
    top.position.y = 0.075; bottom.position.y = -0.075; button.position.z = 0.16;
    g.add(top, bottom, band, button);
    return g;
  }
  const t = texturesOf(look, guardianImg);
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.3), new THREE.MeshLambertMaterial({ map: t.top }));
  const bottom = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.3), new THREE.MeshLambertMaterial({ map: t.bottom }));
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.32), new THREE.MeshLambertMaterial({ color: hexOf(look.band) }));
  const button = new THREE.Mesh(new THREE.BoxGeometry(t.sticker ? 0.13 : 0.08, t.sticker ? 0.13 : 0.08, 0.04), t.sticker ? new THREE.MeshBasicMaterial({ map: t.sticker, transparent: true }) : new THREE.MeshLambertMaterial({ color: 0xffffff }));
  top.position.y = 0.075; bottom.position.y = -0.075; button.position.z = 0.16;
  g.add(top, bottom, band, button);
  g.userData.look = lookKey(look);
  return g;
}
// frees a cube's geometries and materials (the shared textures stay)
export function disposeCube(g) { g?.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); }

// A flat picture of a cube from the front, for the workshop and the team cards (a canvas `px` square).
export function cubePicture(look, px = 64, guardianImg = null) {
  const d = look || PLAIN;
  const c = document.createElement('canvas'); c.width = c.height = px;
  const ctx = c.getContext('2d');
  const m = px * 0.1, w = px - 2 * m, h = w;
  ctx.drawImage(halfCanvas(d, 'top', 64), 0, 0, 64, 32, m, m, w, h / 2);
  ctx.drawImage(halfCanvas(d, 'bottom', 64), 0, 32, 64, 32, m, m + h / 2, w, h / 2);
  ctx.fillStyle = css(hexOf(d.band)); ctx.fillRect(m - px * 0.02, m + h / 2 - px * 0.05, w + px * 0.04, px * 0.1);
  ctx.lineWidth = Math.max(1, px * 0.03); ctx.strokeStyle = '#222'; ctx.strokeRect(m, m, w, h);
  if (d.sticker) drawSticker(ctx, d.sticker, px / 2, m + h / 2, px * 0.16, guardianImg);
  else { ctx.fillStyle = '#fff'; ctx.fillRect(px / 2 - px * 0.07, m + h / 2 - px * 0.07, px * 0.14, px * 0.14); ctx.strokeRect(px / 2 - px * 0.07, m + h / 2 - px * 0.07, px * 0.14, px * 0.14); }
  return c;
}
