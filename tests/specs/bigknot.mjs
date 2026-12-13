// The Big Knot (2026-12-12; src/bigknot.js, src/bigknotrun.js, src/bigknotlive.js): Wobbleland's last journey, the Scribble's own tangle
// behind the Thorn Gate at Scribble Castle's foot: Sense over the Ink Pit, Rewind through the Thorn Gates, up to the Nest (Climb or Zap),
// the last knot and the ending (Alper's choice: the Wizard finishes drawing the Scribble; it waits at Inkpot Camp).
//   node:   tests/bigknotbots.mjs (the gate; each step with the real Player and the real shared runs at 60 / 20 fps: naive never, skilled always)
//   look:   each step from where a child first sees it (screenshots plans/chapter3/bigknot/), the "Where to go" row, the arrow
//   real:   desktop, through the game's own loop: real W stops at the shut gate (it says why), opens with the three big knots; the model
//           players play each step with key events (E for the button); the keys saved, a reload keeps them; the ending
//   ipad:   an emulated iPad: the round button says Zap! at the fan's coil, a tap zaps it
//   KNOT_ONLY=node|look|real|ipad
import path from 'node:path';
import fs from 'node:fs';
import { devices } from 'playwright';
import { ROOT, openGame, newGame, waitFor } from '../helpers.mjs';
import { intoWobble } from './wobble.mjs';

const only = process.env.KNOT_ONLY;
const want = name => !only || only.split(',').includes(name);
const DIR = path.join(ROOT, 'plans', 'chapter3', 'bigknot');
const frames = (page, n = 3) => page.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const put = (page, x, y, z, yaw = 0, pitch = -0.1) => page.evaluate(([x, y, z, yaw, pitch]) => { const p = window.pokecraft.player; p.pos.set(x, y, z); p.vel.set(0, 0, 0); p.glide = null; p.carry = null; p.yaw = yaw; p.pitch = pitch; }, [x, y, z, yaw, pitch]);
const be = page => page.evaluate(() => window.pokecraft.being.info());
const act = page => page.evaluate(() => window.pokecraft.touch?.cur?.().act.label ?? '');
const toasts = page => page.evaluate(() => (window.__toasts || []).join(' | '));
const listen = page => page.evaluate(() => { const g = window.pokecraft; window.__toasts = []; if (!g.ui.__knot) { const t0 = g.ui.toast.bind(g.ui); g.ui.toast = (m, ...a) => { (window.__toasts ||= []).push(String(m)); return t0(m, ...a); }; g.ui.__knot = true; } });
const setTeam = (page, team) => page.evaluate(async team => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = team.map(s => S.makeCreature(s, 30)); }, team);
const as = async (page, sp, team) => { await setTeam(page, team); await frames(page, 3); for (let k = 0; k < 4 && (await be(page)).species !== sp; k++) { await page.keyboard.press(`Digit${team.indexOf(sp) + 1}`); await frames(page, 3); } return (await be(page)).species; };
const keys = async page => { await frames(page, 4); return page.evaluate(() => window.pokecraft.beaten.filter(k => k.startsWith('pw:wobble:knot:')).sort()); };
// a model player of tests/bigknotbots.mjs through the game's own loop: its keys as key events each frame, its presses as E. `secs` = the
// shared runs' own clock (game seconds), so a slow software renderer only takes longer
const drive = (page, brain, opts, until, secs = 90) => page.evaluate(async ([brain, opts, until, secs]) => {
  const g = window.pokecraft, p = g.player, Bots = await import('/tests/bigknotbots.mjs');
  const E = { player: p, w: g.world, K: await import('/src/bigknot.js'), TH: await import('/src/things.js'), SS: await import('/src/sneaksense.js') };
  const make = {
    climb: () => Bots.climbBrain()(), fan: () => Bots.fanBrain()(), sense: () => Bots.turnedBrain(E, 'skilled', 0), rewind: () => Bots.archBrain()(),
    straight: () => (E2) => { E2.player.yaw = Math.PI / 2; E2.player.pitch = 0; return { KeyW: true }; },
  };
  const b = make[brain](), st = { dt: 1 / 60 }, held = new Set(), done = new Function('g', 'run', 'return ' + until), Tr = g.world.trials;
  const key = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code === 'Space' ? ' ' : code.replace('Key', '').replace('Left', '').toLowerCase(), bubbles: true }));
  const t0 = performance.now(), r0 = Tr.t;
  let falls = 0, lastY = p.pos.y;
  return await new Promise(res => {
    const go = () => {
      const t = Tr.t - r0;
      if (p.pos.y - lastY > 6 || lastY - p.pos.y > 6) falls++; // (a puff back moves you at once)
      lastY = p.pos.y;
      const fin = r => { for (const c of held) key(c, false); res({ ...r, t: +t.toFixed(1), jumps: falls, x: +p.pos.x.toFixed(1), y: +p.pos.y.toFixed(1), z: +p.pos.z.toFixed(1) }); };
      if (done(g, Tr.knot)) return fin({ won: true });
      if (t > secs || performance.now() - t0 > 3000000) return fin({ won: false });
      const k = b(E, t, st) || {};
      for (const c of [...held]) if (!k[c]) { key(c, false); held.delete(c); }
      for (const c of Object.keys(k)) if (k[c] && !held.has(c)) { key(c, true); held.add(c); }
      if (st.press) { st.press = false; key('KeyE', true); key('KeyE', false); }
      requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  });
}, [brain, opts, until, secs]);

export default async function ({ browser, base, t }) {
  fs.mkdirSync(DIR, { recursive: true });
  if (want('node')) {
    const KB = await import('../bigknotbots.mjs'), { WAYS_HELP } = await import('../../src/wayshelp.js');
    WAYS_HELP.misses = false;
    for (const s of ['gate', 'sense', 'rewind', 'up']) {
      const { out, problems } = await KB.STEP_RUNS[s](), rows = Object.entries(out).map(([k, v]) => `${k} ${v.wins ?? v}/${v.of ?? ''}`).join(', ');
      t.ok(!problems.length, `${s}: ${rows}${problems.length ? ' PROBLEMS ' + problems.join('; ') : ''}`);
    }
    WAYS_HELP.misses = true;
  }

  if (want('look') || want('real')) {
    const page = await openGame(browser, base, { query: '?preview' });
    const pic = async name => { await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren()); await page.screenshot({ path: path.join(DIR, name), timeout: 180000 }); console.log(`    screenshot plans/chapter3/bigknot/${name}`); };
    await newGame(page, 0);
    await setTeam(page, ['sproutle', 'ampup', 'thinkit']);
    await intoWobble(page, { creature: true });
    await listen(page);
    const K = await page.evaluate(async () => { const m = await import('/src/bigknot.js'); return JSON.parse(JSON.stringify({ GATE: m.GATE, PIT: m.PIT, ARCH: m.ARCH, CRAG: m.CRAG, FAN: m.FAN, YARDS: m.YARDS, GATE_NEEDS: m.GATE_NEEDS, KNOT_BASE: m.KNOT_BASE })); });
    const gz = (K.GATE.z0 + K.GATE.z1 + 1) / 2, nest = K.YARDS.nest.floor + 1;
    // the gate shut: real W into it stops and it says why
    await page.evaluate(() => { const g = window.pokecraft; g.beaten = g.beaten.filter(k => !/pw:wobble:(patch(2[0-9]|3[0-9])|knot:|scribble)/.test(k)); });
    await frames(page, 4);
    await as(page, 'sproutle', ['sproutle', 'ampup', 'thinkit']);
    await put(page, K.GATE.x0 - 5.5, 11, gz, -Math.PI / 2, 0);
    await page.keyboard.down('w'); await frames(page, 60); await page.keyboard.up('w'); await frames(page, 2);
    const shut = await page.evaluate(() => ({ x: +window.pokecraft.player.pos.x.toFixed(1), toast: (window.__toasts || []).find(m => /Thorn Gate/.test(m)) }));
    t.ok(shut.x < K.GATE.x0 && shut.toast, `the Thorn Gate is shut until the three big knots are free: real W stops and it says why (${JSON.stringify(shut)})`);
    if (want('look')) { await put(page, K.GATE.x0 - 9, 11, gz, -Math.PI / 2, 0.1); await frames(page, 6); await pic('knot-gate-shut.png'); }
    await page.evaluate(needs => { const g = window.pokecraft; for (const k of needs) if (!g.beaten.includes(k)) g.beaten.push(k); }, K.GATE_NEEDS);
    await frames(page, 6);
    await put(page, K.GATE.x0 - 3.5, 11, gz, -Math.PI / 2, 0);
    await page.keyboard.down('w'); await frames(page, 50); await page.keyboard.up('w'); await frames(page, 2);
    const open = await page.evaluate(() => ({ x: +window.pokecraft.player.pos.x.toFixed(1), toast: (window.__toasts || []).filter(m => /unravels|Big Knot!/.test(m)) }));
    t.ok(open.x > K.GATE.x1 + 1 && open.toast.length, `with the castle's, Toytown's and Windy Heights' knots free the gate unravels and real W walks in (${JSON.stringify(open)})`);

    if (want('look')) {
      await page.evaluate(() => window.pokecraft.being.setMe(true));
      const views = [
        ['knot-pit.png', 277.5, 11, 246.5, Math.PI, -0.35],
        ['knot-tunnel.png', K.ARCH.x1 + 3.5, 11, K.ARCH.z0 + 1, Math.PI / 2, 0],
        ['knot-crag.png', K.CRAG.x0 + 4, 11, K.CRAG.z1 + 9, 0.3, 0.55],
        ['knot-nest.png', K.CRAG.x0 + 1.5, nest, K.CRAG.z0 - 1, 0, 0],
      ];
      for (const [name, x, y, z, yaw, pitch] of views) { await put(page, x, y, z, yaw, pitch); await frames(page, 6); await pic(name); }
      const L = await page.evaluate(async () => {
        const g = window.pokecraft, w = g.world, W = await import('/src/wobbleland.js');
        const all = Array.from({ length: 35 }, (_, i) => W.patchKey(i + 1)), at = (x, y, z, beaten) => { const a = W.wobbleAim(w, { x, y, z }, { beaten }); return a && (typeof a.text === 'function' ? a.text('↑', 9) : a.text); };
        return {
          rows: g.nav.rows().map(r => r.dest.id).filter(id => /bigknot|wobble:3[67]\b/.test(id)),
          route: [[230, 11, 240, all], [262, 11, 240, all], [262, 11, 240, [...all, W.patchKey(36)]], [285, 11, 290, [...all, W.patchKey(36)]], [240, 11, 295, [...all, W.patchKey(36)]]].map(([x, y, z, b]) => at(x, y, z, b)),
        };
      });
      t.ok(L.rows.includes('place:bigknot') && L.route.every(Boolean), `rows ${L.rows.join(', ')}; along the journey: ${L.route.join(' · ')}`);
      await page.evaluate(() => window.pokecraft.being.setMe(false));
    }
    if (want('real')) {
      await put(page, K.GATE.x0 - 5.5, 11, gz, -Math.PI / 2, 0); await frames(page, 8); // (out of the yards first: the look's views stood in each)
      await page.evaluate(() => { const g = window.pokecraft; g.beaten = g.beaten.filter(k => !k.startsWith('pw:wobble:knot:')); g.world.trials.knot.keys(g.beaten); }); // (the look's views stood in each yard)
      await frames(page, 4);
      // 1 the hidden stones as Thinkit
      await as(page, 'thinkit', ['thinkit', 'flipsand', 'sproutle']);
      await put(page, 277.5, 11, 249.5, Math.PI, 0);
      const sense = await drive(page, 'sense', null, 'run.done.sense', 120);
      t.ok(sense.won && (await keys(page)).includes('pw:wobble:knot:sense'), `over the Ink Pit on the hidden stones (${JSON.stringify(sense)}); the key saved`);
      // 2 the Thorn Gates: straight in is puffed back; Flipsand rewinds them
      await as(page, 'flipsand', ['thinkit', 'flipsand', 'sproutle']);
      await put(page, K.ARCH.back[0], 11, K.ARCH.back[2], K.ARCH.back[3], 0);
      const straight = await drive(page, 'straight', null, 'run.done.rewind', 8);
      t.ok(!straight.won, `walking straight into the Thorn Gates never gets through (${JSON.stringify(straight)})`);
      await put(page, K.ARCH.back[0], 11, K.ARCH.back[2], K.ARCH.back[3], 0);
      const rewind = await drive(page, 'rewind', null, 'run.done.rewind', 60);
      t.ok(rewind.won && (await keys(page)).includes('pw:wobble:knot:rewind'), `Rewind! (E) turns each gate back: through to the Nest Yard (${JSON.stringify(rewind)})`);
      // 3 up the crag as Sproutle
      await as(page, 'sproutle', ['thinkit', 'flipsand', 'sproutle']);
      await put(page, K.CRAG.x0 + 1.5, 11, K.CRAG.z1 + 4.5, 0, 0);
      const up = await drive(page, 'climb', null, 'run.done.up', 40);
      await pic('knot-nest-top.png');
      t.ok(up.won && (await keys(page)).length === 3, `Sproutle climbs the crag to the Nest: all three steps saved (${JSON.stringify(up)}; ${await keys(page)})`);
      // a reload keeps them and the gate open
      await page.evaluate(() => window.pokecraft.save?.(true));
      await page.reload();
      await page.waitForFunction(() => window.pokecraft?.world, null, { timeout: 120000 });
      await page.evaluate(() => [...document.querySelectorAll('#title-buttons button')].find(b => /Continue/.test(b.textContent))?.click());
      await waitFor(page, () => window.pokecraft.place === 'wobble' && !window.pokecraft.realms.busy, null, 120000);
      await frames(page, 6);
      const re = await page.evaluate(() => window.pokecraft.world.trials.knot.info());
      t.ok(Object.values(re.done).every(Boolean) && re.gate, `after a reload every step stays done and the gate open (${JSON.stringify(re)})`);
      // the ending: the Nest's knot won = the Wizard draws the Scribble in; it waits at the Camp
      await listen(page);
      await page.evaluate(() => { const g = window.pokecraft; g.beaten.push('pw:wobble:patch36', 'pw:wobble:patch37'); });
      await waitFor(page, () => window.pokecraft.beaten.includes('pw:wobble:scribble'), null, 600000).catch(() => {});
      const end = await page.evaluate(() => ({ free: window.pokecraft.beaten.includes('pw:wobble:scribble'), words: (window.__toasts || []).filter(m => /🧙/.test(m)).length, info: window.pokecraft.gymLive.of('part:wobble').info() }));
      t.ok(end.free && end.words >= 3, `the ending: the Wizard's words (${end.words}), the Scribble drawn in and saved as a camp friend (${end.free})`);
    }
    t.ok(!page.errors.length, `no page errors (${page.errors.join(' | ')})`);
    await page.close();
  }

  if (want('ipad')) {
    const page = await openGame(browser, base, { query: '?preview', contextOptions: devices['iPad (gen 7) landscape'] });
    await newGame(page, 0);
    await setTeam(page, ['ampup', 'sproutle', 'thinkit']);
    await intoWobble(page, { creature: true });
    const F = await page.evaluate(async () => (await import('/src/bigknot.js')).FAN);
    const [cx, cy, cz] = F.coil;
    await put(page, cx + 1.5, 11, cz + 0.5, 0, 0);
    await page.evaluate(([x, y, z]) => window.pokecraft.player.lookAt({ x, y, z }), [cx + 0.5, cy + 0.5, cz + 0.5]);
    await frames(page, 4);
    const a = await act(page);
    await page.tap('#btn-act'); await frames(page, 6);
    const c = await page.evaluate(() => window.pokecraft.world.trials.zapsprint.machine('knotfan').c);
    await page.screenshot({ path: path.join(DIR, 'knot-ipad.png'), timeout: 180000 });
    t.ok(a === 'Zap!' && c > 0, `iPad: at the Nest Yard fan's coil the round button says "${a}" and a tap zaps it (charge ${c})`);
    t.ok(!page.errors.length, `no page errors (${page.errors.join(' | ')})`);
    await page.close();
  }
}
