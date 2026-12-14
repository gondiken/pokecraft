// Photo mode (owner 2026-11-29): the pause screen's Photo button, who is in the photo (Guardian / Team / Everyone, with or without
// you), where it is taken, the camera (drag, wheel, pinch), Snap! and Save (a download on a computer, the share sheet on a tablet).
//   rules   (Node): the shots, the class-photo layout (everyone has a spot, nobody overlaps, tall ones at the back and higher up,
//           you in the middle of the front row with a gap behind you), the cap, the file name
//   desktop (browser, real clicks): the button, every choice, everyone is in the picture, each place looks different, drag and wheel,
//           Snap = a 1600 x 1200 PNG that is not blank, Save = a real download of that file, Another one, Esc, nothing in the game changed;
//           a save with no guardian / an empty box: the dim choices say why
//   ipad    (taps): the panel fits in landscape and portrait, taps choose, one finger turns, two fingers zoom, Save = the share sheet
//           with the PNG file; with no share sheet it downloads
// PHOTO_ONLY=rules|desktop|ipad; screenshots photo-*.png
import fs from 'node:fs';
import { devices } from 'playwright';
import { ROOT, openGame, seedSave, continueGame, waitFor, click, pause, openMore } from '../helpers.mjs';
import { PHOTO, SHOTS, shotCreatures, firstShot, groupLayout, rowsFor, fitDistance, BACKDROPS as ALL_BACKDROPS, fileName } from '../../src/photoshots.js';
const BACKDROPS = ALL_BACKDROPS.filter(b => !b.craft); // (owner 2026-12-13: the Picture World places are made in the Workshop: spec workshop part photo)

const OUT = `${ROOT}/tests/screenshots`;
const ONLY = process.env.PHOTO_ONLY;
const PNG = [0x89, 0x50, 0x4e, 0x47];

function rules(t) {
  const guardian = { species: 'guardian' }, a = { species: 'emberpup' }, b = { species: 'bubbuck' };
  const game = { party: [a, guardian], box: [b], studio: { guardian } };
  const none = { party: [a], box: [], studio: { guardian: null } };
  t.ok(SHOTS.map(s => s.id).join() === 'guardian,team,everyone', 'three kinds of photo: Guardian, Team, Everyone');
  t.ok(shotCreatures(game, 'guardian').list.length === 1 && shotCreatures(game, 'guardian').list[0] === guardian, 'Guardian = your guardian alone');
  t.ok(shotCreatures(game, 'team').list.join() === [a, guardian].join() && shotCreatures(game, 'team').list.length === 2, 'Team = your team');
  t.ok(shotCreatures(game, 'everyone').list.length === 3, 'Everyone = the team and the box');
  t.ok(SHOTS.every(s => !s.whyNot(game)), 'with a guardian and a box nothing is dim');
  const why = Object.fromEntries(SHOTS.map(s => [s.id, s.whyNot(none)]));
  t.ok(why.guardian && !why.team && why.everyone, `no guardian / an empty box: those choices say why (${why.guardian} / ${why.everyone})`);
  t.ok(firstShot(none, 'guardian') === 'team' && firstShot(game, 'guardian') === 'guardian', 'a photo that cannot be taken falls back to the team');
  const many = { party: [a], box: Array.from({ length: 400 }, () => b), studio: {} };
  const cut = shotCreatures(many, 'everyone');
  t.ok(cut.list.length === PHOTO.max && cut.cut === 401 - PHOTO.max && cut.list[0] === a, `a very full box: the first ${PHOTO.max} are in the photo, the team first`);
  t.ok(/^pokecraft-team-and-me-2026-11-29-153007\.png$/.test(fileName('team', true, new Date(2026, 10, 29, 15, 30, 7))) && fileName('guardian', false, new Date(2026, 0, 2, 3, 4, 5)) === 'pokecraft-guardian-2026-01-02-030405.png', 'the file name says what and when');

  // the layout, for many groups
  let seed = 99;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const bad = [];
  let cases = 0;
  for (const n of [1, 2, 3, 4, 5, 6, 7, 9, 12, 20, 33, 60, 97, 150]) for (const me of [false, true]) for (let k = 0; k < 4; k++) {
    cases++;
    const sizes = Array.from({ length: n }, () => ({ w: 0.3 + rnd() * 2.2, d: 0.3 + rnd() * 2, h: 0.3 + rnd() * 2.8 }));
    const L = groupLayout(sizes, { me }), tag = `${n}${me ? '+me' : ''}`;
    if (L.spots.length !== n || L.spots.some(s => !s)) { bad.push(`${tag}: someone has no spot`); continue; }
    if (!!L.me !== me) bad.push(`${tag}: you`);
    const all = L.spots.map((s, i) => ({ ...s, w: Math.max(PHOTO.minW, sizes[i].w), h: sizes[i].h }));
    if (L.me) all.push({ ...L.me, w: PHOTO.me.w, h: 0, me: true });
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      if (all[i].row === all[j].row && Math.abs(all[i].x - all[j].x) < (all[i].w + all[j].w) / 2 + PHOTO.gap - 1e-6) bad.push(`${tag}: two overlap in row ${all[i].row}`);
    }
    for (let r = 1; r < L.rows.length; r++) {
      if (!(L.rows[r].y > L.rows[r - 1].y && L.rows[r].z < L.rows[r - 1].z)) bad.push(`${tag}: row ${r} is not higher and further back`);
      const front = Math.max(...all.filter(s => s.row === r - 1 && !s.me).map(s => s.h), 0), back = Math.min(...all.filter(s => s.row === r).map(s => s.h));
      if (back < front - 1e-9) bad.push(`${tag}: a shorter one stands behind a taller one`);
    }
    if (L.rows.length !== rowsFor(sizes, me) && L.rows.length > rowsFor(sizes, me)) bad.push(`${tag}: rows`);
    if (me) {
      if (Math.abs(L.me.x) > 1e-9 || L.me.row !== 0 || L.me.z !== 0) bad.push(`${tag}: you are not in the middle of the front row`);
      if (all.some(s => s.row === 1 && Math.abs(s.x) < (s.w + PHOTO.me.w * 0.9) / 2 - 1e-6)) bad.push(`${tag}: someone stands right behind you`);
    }
    for (const s of all) if (s.x - s.w / 2 < L.box.x0 - 1e-6 || s.x + s.w / 2 > L.box.x1 + 1e-6 || s.y + s.h > L.box.y1 + 1e-6) bad.push(`${tag}: outside the box`);
    if (all.some(s => Math.abs(s.yaw) > PHOTO.turn + 1e-9 || s.yaw * s.x > 1e-9)) bad.push(`${tag}: someone turns away from the camera`);
    if (JSON.stringify(groupLayout(sizes, { me })) !== JSON.stringify(L)) bad.push(`${tag}: not the same twice`);
    if (!(fitDistance(L.box) > 0)) bad.push(`${tag}: camera`);
  }
  t.ok(!bad.length, `the class-photo layout holds for ${cases} groups of 1 to 150 (${bad.slice(0, 4).join('; ') || 'a spot each, no overlaps, tall ones behind and higher, you in the middle with a gap behind you'})`);
  const six = Array.from({ length: 6 }, (_, i) => ({ w: 1 + (i % 3) * 0.2, d: 1, h: 0.8 + i * 0.25 }));
  t.ok(groupLayout(six).rows.length === 2 && groupLayout(six, { me: true }).rows.length === 2 && groupLayout([six[0]], { me: true }).rows.length === 1, 'a team of six stands in two rows; you and your guardian side by side');
  t.ok(BACKDROPS.length >= 4 && new Set(BACKDROPS.map(b => b.id)).size === BACKDROPS.length && BACKDROPS.every(b => b.name && b.icon && b.sky.length === 3 && b.ground && b.step), `${BACKDROPS.length} places: ${BACKDROPS.map(b => b.name).join(', ')}`);
}

const cr = (species, level, uid, extra = {}) => ({ species, level, xp: level ** 3, hp: 20, moves: ['tackle'], uid, ...extra });
const DESIGN = { n: 'Sparky', p: [0, 0, 0, 1, 0, 1, 0], c: [2, 2, 7, 2, 2, 7, 2] };
const BOX = ['voltwing', 'fluffin', 'sproutle', 'grovebeast', 'rattlepup', 'blazehound', 'bubbuck', 'emberpup', 'fluffin', 'voltwing', 'sproutle', 'rattlepup', 'emberpup', 'bubbuck'];
function save({ guardian = true, box = BOX } = {}) {
  const party = [cr('emberpup', 12, 'a1'), cr('blazehound', 30, 'a2'), cr('bubbuck', 14, 'a3'), cr('sproutle', 9, 'a4'), cr('fluffin', 11, 'a5')];
  if (guardian) party.push(cr('guardian', 40, 'a6', { paint: DESIGN }));
  const seen = [...new Set([...party.map(c => c.species), ...box])];
  return {
    seed: 4242, edits: [], pos: [100.5, 31, 102.5], yaw: 0, pitch: 0, time: 0.3, size: [224, 224], cubes: 5, badges: [], beaten: [], savedAt: 1,
    party, box: box.map((s, i) => cr(s, 5 + i, `b${i}`)), seen, caught: seen,
    ...(guardian ? { wizard: { won: true, ally: true, design: 'guardian', look: DESIGN, wins: 0 } } : {}),
  };
}

const info = p => p.evaluate(() => window.pokecraft.photo.info());
// Is everyone inside the picture? Every model's box (and you) through the stage's own camera.
const inView = p => p.evaluate(async () => {
  const THREE = await import('three'), s = window.pokecraft.photo.stage;
  s.scene.updateMatrixWorld(true); s.cam.updateMatrixWorld(true);
  const box = new THREE.Box3(), v = new THREE.Vector3();
  let worst = 0;
  for (const o of [...s.models.map(m => m.holder), s.person].filter(Boolean)) {
    box.setFromObject(o);
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
      v.set(x, y, z).project(s.cam);
      worst = Math.max(worst, Math.abs(v.x), Math.abs(v.y));
    }
  }
  return worst;
});
// The picture just taken: its first bytes, its size once decoded, and a few colours (is it a real picture and not one flat colour?).
const lookAt = p => p.evaluate(async () => {
  const ph = window.pokecraft.photo, blob = await fetch(document.getElementById('photo-shot').src).then(r => r.blob());
  const head = [...new Uint8Array(await blob.slice(0, 4).arrayBuffer())];
  const bmp = await createImageBitmap(blob), c = document.createElement('canvas');
  c.width = 160; c.height = 120;
  const g = c.getContext('2d'); g.drawImage(bmp, 0, 0, 160, 120);
  const d = g.getImageData(0, 0, 160, 120).data, colours = new Set();
  for (let i = 0; i < d.length; i += 4) colours.add((d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | (d[i + 2] >> 4));
  const px = (x, y) => [...g.getImageData(x, y, 1, 1).data.slice(0, 3)];
  return { head, w: bmp.width, h: bmp.height, bytes: blob.size, colours: colours.size, sky: px(80, 3), ground: px(6, 100), info: ph.info().photo };
});

async function desktop(t, browser, base) {
  const p = await openGame(browser, base, { setup: seedSave(save()), contextOptions: { acceptDownloads: true } });
  await continueGame(p);
  await pause(p);
  const before = await p.evaluate(() => { const g = window.pokecraft; const same = c => ({ ...c, hp: 0 }); return JSON.stringify([g.party.map(same), g.box.map(same), g.cubes, g.world.edits.size]); }); // (hp: creatures rest by themselves while you play)
  await openMore(p);
  t.ok(await p.evaluate(() => { const b = document.getElementById('photo-btn'); const r = b.getBoundingClientRect(); return r.width > 40 && b.textContent.includes('Photo') && !document.getElementById('pause').classList.contains('hidden'); }), 'the pause screen has a Photo button');
  await click(p, '#photo-btn');
  await waitFor(p, () => window.pokecraft.photo.isOpen && window.pokecraft.photo.info().count > 0);
  let i = await info(p);
  t.ok(i.open && i.shot === 'team' && i.me && i.count === 6 && i.person && await p.evaluate(() => window.pokecraft.ui.panelOpen && document.getElementById('pause').classList.contains('hidden')),
    `Photo opens on your team with you in it (${i.count} creatures, ${i.rows} rows), the pause screen is gone`);
  t.ok(i.shots.every(s => !s.why) && await p.evaluate(() => document.querySelectorAll('#photo-shots .ph-opt').length === 3 && document.querySelectorAll('#photo-places .ph-opt').length >= 4 && !!document.getElementById('photo-snap')), 'Who? has three choices, Where? the places, and a big Snap! button');
  t.ok(await inView(p) <= 1.001, `everyone is inside the picture (${(await inView(p)).toFixed(2)})`);
  await p.waitForTimeout(600);
  await p.screenshot({ path: `${OUT}/photo-panel-desktop.png` });

  // each of the owner's photos, by real clicks
  const pictures = {};
  const take = async name => {
    await click(p, '#photo-snap');
    await waitFor(p, () => !!window.pokecraft.photo.info().photo && !!document.getElementById('photo-shot'));
    pictures[name] = await lookAt(p);
    fs.writeFileSync(`${OUT}/photo-${name}.png`, Buffer.from(await p.evaluate(async () => { const b = await fetch(document.getElementById('photo-shot').src).then(r => r.arrayBuffer()); let s = ''; const u = new Uint8Array(b); for (let k = 0; k < u.length; k += 8192) s += String.fromCharCode(...u.subarray(k, k + 8192)); return btoa(s); }), 'base64'));
    return pictures[name];
  };
  const again = async () => { await click(p, '#photo-again'); await waitFor(p, () => !window.pokecraft.photo.info().photo && !!document.getElementById('photo-snap')); };

  await click(p, '#photo-shot-guardian'); await click(p, '#photo-me');
  i = await info(p);
  t.ok(i.shot === 'guardian' && !i.me && i.count === 1 && !i.person && i.species[0] === 'guardian' && i.rows === 1, 'Guardian + "With me: no": the guardian alone');
  t.ok(await inView(p) <= 1.001, 'the guardian fills the picture and is all in it');
  let pic = await take('guardian');
  t.ok(pic.head.join() === PNG.join() && pic.w === PHOTO.w && pic.h === PHOTO.h && pic.bytes > 20000 && pic.colours > 12, `Snap! = a ${pic.w} x ${pic.h} PNG, a real picture (${pic.colours} colours, ${Math.round(pic.bytes / 1024)} kB)`);
  t.ok(/^pokecraft-guardian-\d{4}-\d\d-\d\d-\d{6}\.png$/.test(pic.info.name), `named ${pic.info.name}`);
  t.ok(await p.evaluate(() => window.pokecraft.sound.played.includes('camera')), 'the shutter clicks');
  t.ok(await p.evaluate(() => { const im = document.getElementById('photo-shot'), r = im.getBoundingClientRect(), s = document.getElementById('photo-stage').getBoundingClientRect(); return im.naturalWidth === 1600 && Math.abs(r.width - s.width) < 8 && !!document.getElementById('photo-save') && !!document.getElementById('photo-again') && !document.getElementById('photo-snap'); }), 'the picture shows, with Save and Another one');
  await p.screenshot({ path: `${OUT}/photo-result-desktop.png` });

  // Save = a real download of that very file
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), click(p, '#photo-save')]);
  const file = `${OUT}/photo-downloaded.png`;
  await dl.saveAs(file);
  const bytes = fs.readFileSync(file);
  t.ok(dl.suggestedFilename() === pic.info.name && bytes.length === pic.bytes && [...bytes.subarray(0, 4)].join() === PNG.join(), `Save downloads it (${dl.suggestedFilename()}, ${bytes.length} bytes on the disk)`);
  t.ok((await info(p)).saved === 'download' && /Downloads/.test(await p.textContent('#photo-said')), `and says where it went ("${await p.textContent('#photo-said')}")`);
  await again();

  await click(p, '#photo-me');
  i = await info(p);
  t.ok(i.shot === 'guardian' && i.me && i.count === 1 && i.person && await inView(p) <= 1.001, 'Guardian + "With me: yes": you and your guardian, both in the picture');
  await take('guardian-and-me'); await again();
  await click(p, '#photo-shot-team');
  i = await info(p);
  t.ok(i.shot === 'team' && i.count === 6 && i.person && i.rows === 2 && await inView(p) <= 1.001, 'Team + you: the six of the team and you, in two rows');
  await take('team-and-me'); await again();
  await click(p, '#photo-me');
  i = await info(p);
  t.ok(i.count === 6 && !i.person && await inView(p) <= 1.001, 'Team, "With me: no": the creature team only');
  await take('team'); await again();
  await click(p, '#photo-shot-everyone');
  i = await info(p);
  t.ok(i.shot === 'everyone' && i.count === 6 + BOX.length && i.rows >= 3 && !i.cut && await inView(p) <= 1.001, `Everyone: the team and the ${BOX.length} of the box (${i.count} in ${i.rows} rows), all in the picture`);
  await take('everyone'); await again();
  await click(p, '#photo-me');
  t.ok((await info(p)).person && await inView(p) <= 1.001, 'Everyone + you');

  // the places look different
  const skies = {};
  for (const b of BACKDROPS) {
    await click(p, `#photo-place-${b.id}`);
    if ((await info(p)).backdrop !== b.id) t.ok(false, `the place ${b.id} was not picked`);
    const shot = await take(`place-${b.id}`);
    skies[b.id] = shot.sky.join() + '|' + shot.ground.join();
    await again();
  }
  t.ok(new Set(Object.values(skies)).size === BACKDROPS.length, `each place has its own sky and ground (${Object.keys(skies).join(', ')})`);
  t.ok(await p.evaluate(() => JSON.parse(localStorage.getItem('pokecraft-photo')).backdrop) === BACKDROPS.at(-1).id, 'the place you picked is remembered');

  // the camera: a real drag turns it, the wheel zooms, never out of its limits
  const box = await p.locator('#photo-canvas').boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  const a0 = await info(p);
  await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx - 90, cy + 30, { steps: 6 }); await p.mouse.up();
  const a1 = await info(p);
  t.ok(a1.yaw > a0.yaw + 0.3 && a1.pitch > a0.pitch + 0.05, `a drag turns the camera (yaw ${a0.yaw.toFixed(2)} -> ${a1.yaw.toFixed(2)}, pitch ${a0.pitch.toFixed(2)} -> ${a1.pitch.toFixed(2)})`);
  const sel0 = await p.evaluate(() => window.pokecraft.selected);
  await p.mouse.move(cx, cy); await p.mouse.wheel(0, -400);
  await p.waitForTimeout(200);
  const a2 = await info(p);
  t.ok(a2.zoom < a1.zoom - 0.1 && a2.dist < a1.dist, `the wheel zooms in (${a1.zoom.toFixed(2)} -> ${a2.zoom.toFixed(2)})`);
  for (let k = 0; k < 5; k++) { await p.mouse.move(cx - 150, cy + 120); await p.mouse.down(); await p.mouse.move(cx + 150, cy - 120, { steps: 5 }); await p.mouse.up(); }
  for (let k = 0; k < 12; k++) await p.mouse.wheel(0, 900);
  await p.waitForTimeout(200);
  const a3 = await info(p);
  t.ok(Math.abs(a3.yaw + PHOTO.yaw) < 1e-6 && Math.abs(a3.pitch - PHOTO.pitch[0]) < 1e-6 && Math.abs(a3.zoom - PHOTO.zoom[1]) < 1e-6, 'it stops at its limits (never behind the group, never under the ground)');
  t.ok(await p.evaluate(() => window.pokecraft.selected) === sel0 && (await info(p)).open, 'the wheel does not change the picked block');

  // Esc closes; nothing in the game changed
  await p.keyboard.press('Escape');
  await waitFor(p, () => !window.pokecraft.photo.isOpen);
  i = await info(p);
  t.ok(!i.open && i.count === 0 && !i.photo && await p.evaluate(() => !window.pokecraft.ui.panelOpen), 'Esc closes it and the stage is empty again');
  const after = await p.evaluate(() => { const g = window.pokecraft; const same = c => ({ ...c, hp: 0 }); return JSON.stringify([g.party.map(same), g.box.map(same), g.cubes, g.world.edits.size]); }); // (hp: creatures rest by themselves while you play)
  const differ = [];
  if (after !== before) { const A = JSON.parse(before), B = JSON.parse(after); for (const k of [0, 1]) A[k].forEach((c, n) => { for (const key of new Set([...Object.keys(c), ...Object.keys(B[k][n] || {})])) if (JSON.stringify(c[key]) !== JSON.stringify(B[k][n]?.[key])) differ.push(`${k ? 'box' : 'team'} ${n} ${key}: ${JSON.stringify(c[key])} -> ${JSON.stringify(B[k][n]?.[key])}`); }); }
  t.ok(after === before, `your team, box, cubes and world are exactly as before (${differ.slice(0, 4).join('; ') || 'the same'})`);
  await pause(p);
  await click(p, '#photo-btn');
  await waitFor(p, () => window.pokecraft.photo.isOpen && window.pokecraft.photo.info().count > 0);
  t.ok((await info(p)).shot === 'everyone' && (await info(p)).me, 'opened again: the same kind of photo as last time');
  await click(p, '#photo-close');
  await waitFor(p, () => !window.pokecraft.photo.isOpen);
  t.ok(!p.errors.length, `no page errors (${p.errors.join(' | ') || 'none'})`);
  await p.context().close();

  // no guardian, an empty box
  const q = await openGame(browser, base, { setup: seedSave(save({ guardian: false, box: [] })) });
  await continueGame(q);
  await pause(q);
  await click(q, '#photo-btn');
  await waitFor(q, () => window.pokecraft.photo.isOpen && window.pokecraft.photo.info().count > 0);
  i = await info(q);
  t.ok(i.shot === 'team' && i.count === 5 && i.shots.find(s => s.id === 'guardian').why && i.shots.find(s => s.id === 'everyone').why, 'no guardian yet and an empty box: the team photo opens');
  t.ok(await q.evaluate(() => document.getElementById('photo-shot-guardian').classList.contains('dim') && document.getElementById('photo-shot-everyone').classList.contains('dim') && !document.getElementById('photo-shot-team').classList.contains('dim')), 'Guardian and Everyone are dim');
  await click(q, '#photo-shot-guardian');
  const said = await q.textContent('#photo-said');
  t.ok(/no guardian yet/.test(said) && (await info(q)).shot === 'team', `a tap on the dim Guardian says why ("${said}") and changes nothing`);
  await click(q, '#photo-shot-everyone');
  t.ok(/box is empty/.test(await q.textContent('#photo-said')), `Everyone too ("${await q.textContent('#photo-said')}")`);
  t.ok(!q.errors.length, `no page errors (${q.errors.join(' | ') || 'none'})`);
  await q.context().close();
}

async function ipad(t, browser, base) {
  // the tablet's share sheet, recorded
  const share = ctx => ctx.addInitScript(() => {
    window.__shared = [];
    navigator.canShare = d => !!d?.files?.length;
    navigator.share = async d => { window.__shared.push((d.files || []).map(f => ({ name: f.name, type: f.type, size: f.size }))); };
  });
  const setup = async ctx => { await seedSave(save())(ctx); await share(ctx); };
  const p = await openGame(browser, base, { setup, contextOptions: { ...devices['iPad (gen 7) landscape'], acceptDownloads: true } });
  await p.tap('#title-buttons button:has-text("Continue")');
  await waitFor(p, () => window.pokecraft.started);
  await p.waitForTimeout(400);
  await p.tap('#btn-pause');
  await waitFor(p, () => !document.getElementById('pause').classList.contains('hidden'));
  await p.tap('#more-btn'); await p.tap('#photo-btn');
  await waitFor(p, () => window.pokecraft.photo.isOpen && window.pokecraft.photo.info().count > 0);
  const fits = () => p.evaluate(() => {
    const vh = window.innerHeight, vw = window.innerWidth, r = id => document.getElementById(id).getBoundingClientRect();
    const st = r('photo-stage'), snap = r('photo-snap'), close = r('photo-close');
    return { vh, vw, stage: [Math.round(st.width), Math.round(st.height)], ok: st.top >= 0 && st.right <= vw + 1 && snap.bottom <= vh + 1 && close.bottom <= vh + 1 && snap.right <= vw + 1, tap: Math.min(...[...document.querySelectorAll('#photo .ph-opt, #photo-snap')].map(b => b.getBoundingClientRect().height)) };
  });
  let f = await fits();
  t.ok(f.ok && f.stage[0] >= 480 && f.tap >= 44, `iPad on its side: the whole panel is on the screen, the stage is ${f.stage.join(' x ')}, the smallest button ${Math.round(f.tap)} px high`);
  await p.waitForTimeout(600);
  await p.screenshot({ path: `${OUT}/photo-panel-ipad.png` });

  await p.tap('#photo-shot-guardian');
  let i = await info(p);
  t.ok(i.shot === 'guardian' && i.count === 1 && i.person, 'a tap picks Guardian (with you)');
  await p.tap('#photo-me');
  t.ok(!(await info(p)).person, 'a tap on "With me" takes you out');
  await p.tap('#photo-place-night');
  t.ok((await info(p)).backdrop === 'night', 'a tap picks the place');
  await p.tap('#photo-shot-everyone'); await p.tap('#photo-me');
  i = await info(p);
  t.ok(i.shot === 'everyone' && i.person && i.count === 6 + BOX.length, 'Everyone with you');

  // one finger turns, two fingers zoom
  const cdp = await p.context().newCDPSession(p);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
  const box = await p.locator('#photo-canvas').boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  const a0 = await info(p);
  await touch('touchStart', [[cx, cy, 1]]);
  for (let k = 1; k <= 6; k++) await touch('touchMove', [[cx + k * 15, cy + k * 4, 1]]);
  await touch('touchEnd', []);
  await p.waitForTimeout(150);
  const a1 = await info(p);
  t.ok(a1.yaw < a0.yaw - 0.3 && a1.pitch > a0.pitch, `one finger turns the camera (yaw ${a0.yaw.toFixed(2)} -> ${a1.yaw.toFixed(2)})`);
  await touch('touchStart', [[cx - 40, cy, 1]]);
  await touch('touchStart', [[cx - 40, cy, 1], [cx + 40, cy, 2]]);
  for (let k = 1; k <= 6; k++) await touch('touchMove', [[cx - 40 - k * 12, cy, 1], [cx + 40 + k * 12, cy, 2]]);
  await touch('touchEnd', []);
  await p.waitForTimeout(150);
  const a2 = await info(p);
  t.ok(a2.zoom < a1.zoom - 0.2 && Math.abs(a2.yaw - a1.yaw) < 0.05, `two fingers apart zoom in (${a1.zoom.toFixed(2)} -> ${a2.zoom.toFixed(2)}) without turning`);
  t.ok(await p.evaluate(() => { const g = window.pokecraft; return !g.touch?.stick?.active && g.ui.panelOpen; }), 'the game under the panel does not get the fingers');

  await p.tap('#photo-snap');
  await waitFor(p, () => !!window.pokecraft.photo.info().photo && !!document.getElementById('photo-shot'));
  const pic = await lookAt(p);
  t.ok(pic.head.join() === PNG.join() && pic.w === PHOTO.w && pic.h === PHOTO.h && pic.colours > 12, `Snap! on the iPad = a ${pic.w} x ${pic.h} PNG`);
  t.ok(await p.evaluate(() => { const im = document.getElementById('photo-shot'), cs = getComputedStyle(im); return (cs.webkitTouchCallout ?? 'default') !== 'none' && /hold the picture/.test(document.querySelector('#photo .ph-tip').textContent); }), 'the picture can be pressed and held, and the line says so');
  f = await p.evaluate(() => { const r = id => document.getElementById(id).getBoundingClientRect(); return r('photo-save').bottom <= window.innerHeight && r('photo-again').bottom <= window.innerHeight && r('photo-save').height >= 44; });
  t.ok(f, 'Save and Another one are on the screen');
  await p.screenshot({ path: `${OUT}/photo-result-ipad.png` });
  let downloads = 0;
  p.on('download', () => downloads++);
  await p.tap('#photo-save');
  await waitFor(p, () => window.__shared.length > 0);
  const shared = await p.evaluate(() => window.__shared);
  t.ok(shared.length === 1 && shared[0].length === 1 && shared[0][0].type === 'image/png' && shared[0][0].name === pic.info.name && shared[0][0].size === pic.bytes && (await info(p)).saved === 'share',
    `Save opens the tablet's share sheet with the PNG file (${shared[0]?.[0]?.name}, ${shared[0]?.[0]?.size} bytes)`);
  await p.waitForTimeout(400);
  t.ok(downloads === 0, 'and does not also download it');

  // a tablet with no share sheet: it downloads
  await p.evaluate(() => { navigator.canShare = undefined; navigator.share = undefined; });
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.tap('#photo-save')]);
  t.ok(dl.suggestedFilename() === pic.info.name && (await info(p)).saved === 'download', `with no share sheet Save downloads the file (${dl.suggestedFilename()})`);
  // the sheet closed without saving: no words, no download
  await p.evaluate(() => { navigator.canShare = () => true; navigator.share = async () => { const e = new Error('closed'); e.name = 'AbortError'; throw e; }; });
  downloads = 0;
  await p.tap('#photo-save');
  await p.waitForTimeout(500);
  t.ok(downloads === 0 && (await p.textContent('#photo-said')) === '', 'closing the share sheet does nothing more');
  await p.tap('#photo-again');
  await waitFor(p, () => !window.pokecraft.photo.info().photo);
  await p.tap('#photo-close');
  await waitFor(p, () => !window.pokecraft.photo.isOpen);
  t.ok(await p.evaluate(() => !window.pokecraft.ui.panelOpen) && !p.errors.length, `Close goes back to the game; no page errors (${p.errors.join(' | ') || 'none'})`);
  await p.context().close();

  // held upright
  const q = await openGame(browser, base, { setup, contextOptions: devices['iPad (gen 7)'] });
  await q.tap('#title-buttons button:has-text("Continue")');
  await waitFor(q, () => window.pokecraft.started);
  await q.waitForTimeout(400);
  await q.tap('#btn-pause');
  await waitFor(q, () => !document.getElementById('pause').classList.contains('hidden'));
  await q.tap('#more-btn'); await q.tap('#photo-btn');
  await waitFor(q, () => window.pokecraft.photo.isOpen && window.pokecraft.photo.info().count > 0);
  f = await q.evaluate(() => {
    const vh = window.innerHeight, vw = window.innerWidth, r = id => document.getElementById(id).getBoundingClientRect();
    const st = r('photo-stage'), snap = r('photo-snap'), close = r('photo-close');
    return { stage: [Math.round(st.width), Math.round(st.height)], ok: st.top >= 0 && st.left >= 0 && st.right <= vw + 1 && snap.bottom <= vh + 1 && close.bottom <= vh + 1 };
  });
  t.ok(f.ok && f.stage[0] >= 480, `iPad upright: the stage (${f.stage.join(' x ')}) on top, the choices under it, all on the screen`);
  await q.waitForTimeout(600);
  await q.screenshot({ path: `${OUT}/photo-panel-ipad-upright.png` });
  t.ok(!q.errors.length, `no page errors (${q.errors.join(' | ') || 'none'})`);
  await q.context().close();
}

export default async function ({ browser, base, t }) {
  if (!ONLY || ONLY === 'rules') rules(t);
  if (!ONLY || ONLY === 'desktop') await desktop(t, browser, base);
  if (!ONLY || ONLY === 'ipad') await ipad(t, browser, base);
}
