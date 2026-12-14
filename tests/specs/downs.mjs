// Doodle Downs' Ink Dam (overnight 2026-12-13/14; src/doodledowns.js, src/downsrun.js, src/downslive.js): Wobbleland's fourth mixed journey,
// in the land that only said "Doodle Downs is still being drawn": Freeze across the Ink Pond, Swim up the Blot Stream, Burn through Thorn
// Canyon, Squeeze through the Roller Crack, the inkwell's knot and its ending friend (knotfriends.js).
//   node:   tests/downsbots.mjs (each step with the real Player and the real DownsRun at 60 / 20 fps: naive never, skilled always)
//   look:   each step from where a child first sees it (screenshots plans/chapter3/downs/), the "Where to go" rows, the arrow
//   real:   desktop, through the game's own loop: real W into the ink is puffed back; the skilled model players play each step with key
//           events (E for the button); the keys saved, a reload keeps them; the knot freed = Nibling comes to the Camp
//   ipad:   an emulated iPad: the round button says Freeze! at the ink, a tap freezes it
//   DOWNS_ONLY=node|look|real|ipad
import path from 'node:path';
import fs from 'node:fs';
import { devices } from 'playwright';
import { ROOT, openGame, newGame, waitFor } from '../helpers.mjs';
import { intoWobble } from './wobble.mjs';

const only = process.env.DOWNS_ONLY;
const want = name => !only || only.split(',').includes(name);
const DIR = path.join(ROOT, 'plans', 'chapter3', 'downs');
const frames = (page, n = 3) => page.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const put = (page, x, y, z, yaw = 0, pitch = -0.1) => page.evaluate(([x, y, z, yaw, pitch]) => { const p = window.pokecraft.player; p.pos.set(x, y, z); p.vel.set(0, 0, 0); p.glide = null; p.carry = null; p.yaw = yaw; p.pitch = pitch; }, [x, y, z, yaw, pitch]);
const be = page => page.evaluate(() => window.pokecraft.being.info());
const act = page => page.evaluate(() => window.pokecraft.touch?.cur?.().act.label ?? '');
const listen = page => page.evaluate(() => { const g = window.pokecraft; window.__toasts = []; if (!g.ui.__downs) { const t0 = g.ui.toast.bind(g.ui); g.ui.toast = (m, ...a) => { (window.__toasts ||= []).push(String(m)); return t0(m, ...a); }; g.ui.__downs = true; } });
const setTeam = (page, team) => page.evaluate(async team => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = team.map(s => S.makeCreature(s, 30)); }, team);
const as = async (page, sp, team) => { await setTeam(page, team); await frames(page, 3); for (let k = 0; k < 4 && (await be(page)).species !== sp; k++) { await page.keyboard.press(`Digit${team.indexOf(sp) + 1}`); await frames(page, 3); } return (await be(page)).species; };
const keys = async page => { await frames(page, 4); return page.evaluate(() => window.pokecraft.beaten.filter(k => k.startsWith('pw:wobble:downs:')).sort()); };
// a model player of tests/downsbots.mjs through the game's own loop: its keys as key events each frame, its presses as E; a puff back (a jump
// of the position) tells it to start again. `secs` = the run's own clock (game seconds), so a slow software renderer only takes longer
const drive = (page, brain, until, secs = 90) => page.evaluate(async ([brain, until, secs]) => {
  const g = window.pokecraft, p = g.player, Bots = await import('/tests/downsbots.mjs'), { B } = await import('/src/blocks.js');
  const E = { player: p, w: g.world, D: await import('/src/doodledowns.js'), B }, run = g.world.downs.run;
  const b = Bots.BRAINS[brain](), st = {}, held = new Set(), done = new Function('g', 'run', 'return ' + until);
  const key = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code === 'Space' ? ' ' : code.replace('Key', '').replace('Left', '').toLowerCase(), bubbles: true }));
  const t0 = performance.now(), r0 = run.t;
  let puffs = 0, last = { x: p.pos.x, z: p.pos.z };
  return await new Promise(res => {
    const go = () => {
      const t = run.t - r0;
      if (Math.hypot(p.pos.x - last.x, p.pos.z - last.z) > 4) { puffs++; st.puffed = true; }
      last = { x: p.pos.x, z: p.pos.z };
      const fin = r => { for (const c of held) key(c, false); res({ ...r, t: +t.toFixed(1), puffs, x: +p.pos.x.toFixed(1), y: +p.pos.y.toFixed(1), z: +p.pos.z.toFixed(1) }); };
      if (done(g, run)) return fin({ won: true });
      if (t > secs || performance.now() - t0 > 3000000) return fin({ won: false });
      const k = b(E, run, t, st) || {};
      for (const c of [...held]) if (!k[c]) { key(c, false); held.delete(c); }
      for (const c of Object.keys(k)) if (k[c] && !held.has(c)) { key(c, true); held.add(c); }
      if (st.press) { st.press = false; key('KeyE', true); key('KeyE', false); }
      requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  });
}, [brain, until, secs]);

export default async function ({ browser, base, t }) {
  fs.mkdirSync(DIR, { recursive: true });
  if (want('node')) {
    const DB = await import('../downsbots.mjs'), { WAYS_HELP } = await import('../../src/wayshelp.js');
    WAYS_HELP.misses = false;
    for (const s of ['freeze', 'swim', 'burn', 'squeeze']) {
      const { out, problems } = await DB.STEP_RUNS[s](), rows = Object.entries(out).map(([k, v]) => `${k} ${v.wins}/${v.of}`).join(', ');
      t.ok(!problems.length, `${s}: ${rows}${problems.length ? ' PROBLEMS ' + problems.join('; ') : ''}`);
    }
    WAYS_HELP.misses = true;
  }

  if (want('look') || want('real')) {
    const page = await openGame(browser, base, { query: '?preview' });
    const pic = async name => { await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren()); await page.screenshot({ path: path.join(DIR, name), timeout: 180000 }); console.log(`    screenshot plans/chapter3/downs/${name}`); };
    await newGame(page, 0);
    await setTeam(page, ['frostling', 'ripplet', 'emberpup']);
    await intoWobble(page, { creature: true });
    await listen(page);
    const D = await page.evaluate(async () => { const m = await import('/src/doodledowns.js'); return JSON.parse(JSON.stringify({ POND: m.POND, STREAM: m.STREAM, CANYON: m.CANYON, PRESS: m.PRESS, GATE: m.GATE, YARDS: m.YARDS, INKWELL: m.INKWELL })); });
    // no "still being drawn" any more: the region has its journey
    const soon = await page.evaluate(async () => { const L = await import('/src/wobbleland.js'); return L.REGIONS.downs; });
    t.ok(!soon.soon && soon.journey, `Doodle Downs is a journey now, not "still being drawn" (${JSON.stringify(soon)})`);

    if (want('look')) {
      await page.evaluate(() => window.pokecraft.being.setMe(true));
      const views = [
        ['downs-gate.png', D.GATE.out[0], 11, D.GATE.out[1] + 6, 0, 0.15],
        ['downs-pond.png', D.POND.x1 + 3, 11, 46.5, Math.PI / 2, -0.25],
        ['downs-stream.png', 62, 11, D.STREAM.z1 + 3, 0, -0.15],
        ['downs-canyon.png', D.CANYON.start[0], 11, D.CANYON.start[2], Math.PI / 2, 0],
        ['downs-crack.png', D.PRESS.x + 0.5, 11, D.PRESS.z1 + 3.5, 0, -0.1],
        ['downs-inkwell.png', D.INKWELL.x + 8, 11, D.INKWELL.z + 8, Math.PI / 4 * 1, 0.2],
      ];
      for (const [name, x, y, z, yaw, pitch] of views) { await put(page, x, y, z, yaw, pitch); await frames(page, 8); await pic(name); }
      const L = await page.evaluate(async () => {
        const g = window.pokecraft, w = g.world, W = await import('/src/wobbleland.js');
        const at = (x, y, z, beaten) => { const a = W.wobbleAim(w, { x, y, z }, { beaten }); return a && (typeof a.text === 'function' ? a.text('↑', 9) : a.text); };
        const all = Array.from({ length: 37 }, (_, i) => W.patchKey(i + 1)), D2 = await import('/src/doodledowns.js');
        return {
          rows: g.nav.rows().map(r => r.dest.id).filter(id => /place:downs|wobble:(3[89]|4[0-4])\b/.test(id)),
          route: [[D2.GATE.out[0], 11, D2.GATE.out[1] + 2], [D2.POND.x1 + 3, 11, 46.5], [60, 11, 45], [50, 11, 10], [27.5, 11, 45]].map(([x, y, z]) => at(x, y, z, all)),
        };
      });
      t.ok(L.rows.includes('place:downs') && L.route.every(Boolean), `rows ${L.rows.join(', ')}; along the journey: ${L.route.join(' · ')}`);
      await page.evaluate(() => window.pokecraft.being.setMe(false));
    }
    if (want('real')) {
      await page.evaluate(() => { const g = window.pokecraft; g.beaten = g.beaten.filter(k => !k.startsWith('pw:wobble:downs:')); g.world.downs.run.keys(g.beaten); });
      await frames(page, 4);
      // real W straight into the ink as Frostling: washed or sunk back to the Gate Yard
      await as(page, 'frostling', ['frostling', 'ripplet', 'emberpup']);
      await put(page, ...D.POND.start, 0);
      await page.keyboard.down('w'); await frames(page, 40); await page.keyboard.up('w'); await frames(page, 2);
      const sunk = await page.evaluate(() => ({ x: +window.pokecraft.player.pos.x.toFixed(1), words: (window.__toasts || []).filter(m => /Blub|Splash|ink/i.test(m)) }));
      t.ok(sunk.x > D.POND.x1 && sunk.words.length, `real W into the ink never gets across (${JSON.stringify(sunk)})`);
      const steps = [
        ['freeze', 'frostling', D.POND.start, 'run.done.freeze', 120],
        ['swim', 'ripplet', D.STREAM.start, 'run.done.swim', 120],
        ['burn', 'emberpup', D.CANYON.start, 'run.done.burn', 150],
      ];
      for (const [step, sp, start, until, secs] of steps) {
        await as(page, sp, ['frostling', 'ripplet', 'emberpup']);
        await put(page, ...start, 0); await frames(page, 4);
        const r = await drive(page, step, until, secs);
        t.ok(r.won && (await keys(page)).includes('pw:wobble:downs:' + step), `${step} as ${sp} through the game's loop (${JSON.stringify(r)}); the key saved`);
      }
      await as(page, 'sketchkit', ['sketchkit', 'frostling', 'ripplet']);
      await put(page, ...D.PRESS.start, 0); await frames(page, 4);
      const sq = await drive(page, 'squeeze', 'run.done.squeeze', 90);
      t.ok(sq.won && (await keys(page)).length === 4, `squeeze as Sketchkit through the Roller Crack: all four steps saved (${JSON.stringify(sq)}; ${await keys(page)})`);
      // a reload keeps them
      await page.evaluate(() => window.pokecraft.save?.(true));
      await page.reload();
      await page.waitForFunction(() => window.pokecraft?.world, null, { timeout: 120000 });
      await page.evaluate(() => [...document.querySelectorAll('#title-buttons button')].find(b => /Continue/.test(b.textContent))?.click());
      await waitFor(page, () => window.pokecraft.place === 'wobble' && !window.pokecraft.realms.busy, null, 120000);
      await frames(page, 6);
      const re = await page.evaluate(() => window.pokecraft.world.downs.run.info());
      t.ok(Object.values(re.done).every(Boolean), `after a reload every step stays done (${JSON.stringify(re.done)})`);
      // the inkwell's knot won = Nibling climbs out and waits at the Camp
      await listen(page);
      await page.evaluate(() => { const g = window.pokecraft; g.beaten.push('pw:wobble:patch41'); });
      await waitFor(page, () => window.pokecraft.beaten.includes('pw:wobble:nibling'), null, 600000).catch(() => {});
      const end = await page.evaluate(() => ({ free: window.pokecraft.beaten.includes('pw:wobble:nibling'), words: (window.__toasts || []).filter(m => /inkwell|pencil/i.test(m)).length }));
      t.ok(end.free && end.words >= 2, `the ending: the inkwell's words (${end.words}), Nibling rescued as a camp friend (${end.free})`);
    }
    t.ok(!page.errors.length, `no page errors (${page.errors.join(' | ')})`);
    await page.close();
  }

  if (want('ipad')) {
    const page = await openGame(browser, base, { query: '?preview', contextOptions: devices['iPad (gen 7) landscape'] });
    await newGame(page, 0);
    await setTeam(page, ['frostling', 'ripplet', 'emberpup']);
    await intoWobble(page, { creature: true });
    const P = await page.evaluate(async () => (await import('/src/doodledowns.js')).POND);
    await put(page, P.x1 + 1.6, 11, 46.5, Math.PI / 2, 0);
    await page.evaluate(([x, y, z]) => window.pokecraft.player.lookAt({ x, y, z }), [P.x1 - 0.5, P.y + 0.7, 46.5]);
    await frames(page, 4);
    const a = await act(page);
    await page.tap('#btn-act'); await frames(page, 6);
    const ice = await page.evaluate(() => window.pokecraft.world.downs.run.ice.size);
    await page.screenshot({ path: path.join(DIR, 'downs-ipad.png'), timeout: 180000 });
    t.ok(a === 'Freeze!' && ice > 0, `iPad: at the ink the round button says "${a}" and a tap freezes it (${ice} columns of ice)`);
    t.ok(!page.errors.length, `no page errors (${page.errors.join(' | ')})`);
    await page.close();
  }
}
