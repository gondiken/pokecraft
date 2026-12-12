// Windy Heights (2026-12-11; src/windyheights.js, src/windyrun.js, src/windylive.js): Wobbleland's third mixed journey, cloud isles high
// over Clockwork Toytown: up the Windy Crag (Climb, or Zap the fan), then four steps in a row, Sense, Sprint, Lift, Fly.
//   node:   tests/windybots.mjs (each step with the real Player and the real shared runs at 60 / 20 fps: naive never, skilled always)
//   look:   the crag from the Clock Square and each step from where a child first sees it (screenshots plans/chapter3/windy/), the zone
//           name, the "Where to go" row, the guide arrow along the journey
//   real:   desktop, the journey through the game's own loop: a walker can't get up the crag; the model players of tests/windybots.mjs
//           play each step with key events (E for the button); every step's key saved at once, a reload keeps them
//   ipad:   an emulated iPad: the round button says Zap! at the fan's coil, a tap zaps it
//   WINDY_ONLY=node|look|real|ipad
import path from 'node:path';
import fs from 'node:fs';
import { devices } from 'playwright';
import { ROOT, openGame, newGame, waitFor } from '../helpers.mjs';
import { intoWobble } from './wobble.mjs';

const only = process.env.WINDY_ONLY;
const want = name => !only || only.split(',').includes(name);
const DIR = path.join(ROOT, 'plans', 'chapter3', 'windy');
const frames = (page, n = 3) => page.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const put = (page, x, y, z, yaw = 0, pitch = -0.1) => page.evaluate(([x, y, z, yaw, pitch]) => { const p = window.pokecraft.player; p.pos.set(x, y, z); p.vel.set(0, 0, 0); p.glide = null; p.carry = null; p.yaw = yaw; p.pitch = pitch; }, [x, y, z, yaw, pitch]);
const be = page => page.evaluate(() => window.pokecraft.being.info());
const act = page => page.evaluate(() => window.pokecraft.touch?.cur?.().act.label ?? '');
const toasts = page => page.evaluate(() => (window.__toasts || []).join(' | '));
const listen = page => page.evaluate(() => { const g = window.pokecraft; window.__toasts = []; if (!g.ui.__windy) { const t0 = g.ui.toast.bind(g.ui); g.ui.toast = (m, ...a) => { (window.__toasts ||= []).push(String(m)); return t0(m, ...a); }; g.ui.__windy = true; } });
const setTeam = (page, team) => page.evaluate(async team => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = team.map(s => S.makeCreature(s, 30)); }, team);
const as = async (page, sp, team) => { await setTeam(page, team); await frames(page, 3); for (let k = 0; k < 4 && (await be(page)).species !== sp; k++) { await page.keyboard.press(`Digit${team.indexOf(sp) + 1}`); await frames(page, 3); } return (await be(page)).species; };
const keys = async page => { await frames(page, 4); return page.evaluate(() => window.pokecraft.beaten.filter(k => k.startsWith('pw:wobble:windy:')).sort()); };
// a model player of tests/windybots.mjs through the game's own loop: its keys as key events each frame, its presses as E. `secs` = the
// shared runs' own clock (game seconds), so a slow software renderer only takes longer
const drive = (page, brain, opts, until, secs = 90) => page.evaluate(async ([brain, opts, until, secs]) => {
  const g = window.pokecraft, p = g.player, Bots = await import('/tests/windybots.mjs');
  const E = { player: p, w: g.world, H: await import('/src/windyheights.js'), TH: await import('/src/things.js'), SS: await import('/src/sneaksense.js'), Z: await import('/src/zapsprint.js') };
  const make = {
    climb: () => Bots.climbBrain()(), fan: () => Bots.fanBrain()(), sense: () => Bots.turnedBrain(E, 'skilled', 0), straightSense: () => Bots.turnedBrain(E, 'straight', 0),
    sprint: () => Bots.sprintBrain('kid')(), noJump: () => Bots.sprintBrain('noJump')(), lift: () => Bots.vaneBrain()(), fly: () => Bots.ribbonBrain({ keys: true })(),
    straightFly: () => (E2) => { E2.player.yaw = Math.PI; E2.player.pitch = 0; return { KeyW: true }; },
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
      if (done(g, Tr.windy)) return fin({ won: true });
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
    const WB = await import('../windybots.mjs'), { WAYS_HELP } = await import('../../src/wayshelp.js');
    WAYS_HELP.misses = false;
    for (const s of ['up', 'sense', 'sprint', 'lift', 'fly']) {
      const { out, problems } = await WB.STEP_RUNS[s](), rows = Object.entries(out).map(([k, v]) => `${k} ${v.wins}/${v.of}`).join(', ');
      t.ok(!problems.length, `${s}: ${rows}${problems.length ? ' PROBLEMS ' + problems.join('; ') : ''}`);
    }
    WAYS_HELP.misses = true;
  }

  if (want('look') || want('real')) {
    const page = await openGame(browser, base, { query: '?preview' });
    const pic = async name => { await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren()); await page.screenshot({ path: path.join(DIR, name), timeout: 180000 }); console.log(`    screenshot plans/chapter3/windy/${name}`); };
    await newGame(page, 0);
    await setTeam(page, ['sproutle', 'ampup', 'thinkit']);
    await intoWobble(page, { creature: true });
    await listen(page);
    const H = await page.evaluate(async () => { const m = await import('/src/windyheights.js'); return JSON.parse(JSON.stringify({ CRAG: m.CRAG, FAN: m.FAN, TUMBLE: m.TUMBLE, VANE: m.VANE, RIBBON: m.RIBBON, ISLES: m.ISLES, WTOP: m.WTOP })); });
    const top = H.WTOP + 1;

    if (want('look')) {
      await page.evaluate(() => window.pokecraft.being.setMe(true));
      const views = [
        ['windy-crag.png', H.CRAG.x0 + 1.5, 11, H.CRAG.z1 + 9, 0, 0.55],
        ['windy-steps.png', H.CRAG.x0 + 1.5, top, H.CRAG.z0 + 1.5, Math.PI / 2, -0.15],
        ['windy-bridge.png', H.TUMBLE.back[0], top, H.TUMBLE.back[1], -Math.PI / 2, -0.1],
        ['windy-windmill.png', H.VANE.stand[0], top, H.VANE.stand[1] - 1, -0.9, 0.05],
        ['windy-ribbon.png', H.RIBBON.x, top, H.RIBBON.z0 - 3, Math.PI, -0.2],
        ['windy-knot.png', H.RIBBON.x, top, H.ISLES.knot.boxes[0].z0 + 1, Math.PI, 0],
      ];
      for (const [name, x, y, z, yaw, pitch] of views) { await put(page, x, y, z, yaw, pitch); await frames(page, 6); await pic(name); }
      const L = await page.evaluate(async () => {
        const g = window.pokecraft, w = g.world, W = await import('/src/wobbleland.js');
        const all = Array.from({ length: 32 }, (_, i) => W.patchKey(i + 1)), at = (x, y, z, beaten) => { const a = W.wobbleAim(w, { x, y, z }, { beaten }); return a && (typeof a.text === 'function' ? a.text('↑', 9) : a.text); };
        g.player.pos.set(240, 39, 10);
        return {
                    rows: g.nav.rows().map(r => r.dest.id).filter(id => /windy|wobble:3[345]\b/.test(id)),
          route: [[258, 11, 45, all], [257.5, 39, 35.5, all], [240, 39, 10, [...all, W.patchKey(33)]], [290, 39, 20, [...all, W.patchKey(33), W.patchKey(34)]]].map(([x, y, z, b]) => at(x, y, z, b)),
          shown: g.gymLive.of('part:wobble').info().windyShown,
        };
      });
      t.ok(L.shown && L.rows.includes('place:windy') && L.route.every(Boolean), `the region: its live part drawn (${L.shown}); rows ${L.rows.join(', ')}; along the journey (the other regions cleared): ${L.route.join(' · ')}`);
      await page.evaluate(() => window.pokecraft.being.setMe(false));
    }
    if (want('real')) {
      await page.evaluate(() => { const g = window.pokecraft; g.beaten = g.beaten.filter(k => !k.startsWith('pw:wobble:windy:')); g.world.trials.windy.keys(g.beaten); });
      const foot = [H.CRAG.x0 + 1.5, 11, H.CRAG.z1 + 4.5, 0];
      // 0 up the crag: a walker walking into it stays down; Sproutle climbs it; Ampup zaps the fan and rides its wind up
      await as(page, 'blazehound', ['blazehound', 'sproutle', 'ampup']);
      await put(page, ...foot);
      const walker = await drive(page, 'climb', null, `g.player.pos.y > ${top - 0.2}`, 6);
      t.ok(!walker.won, `a walker walking into the Windy Crag stays at its foot (${JSON.stringify(walker)})`);
      await as(page, 'sproutle', ['blazehound', 'sproutle', 'ampup']);
      await put(page, ...foot);
      const climb = await drive(page, 'climb', null, `g.player.pos.y > ${top - 0.2}`, 30);
      t.ok(climb.won, `Sproutle climbs the crag (${JSON.stringify(climb)})`);
      await as(page, 'ampup', ['blazehound', 'sproutle', 'ampup']);
      await put(page, ...foot);
      const fan = await drive(page, 'fan', null, `g.player.pos.y > ${top - 0.2}`, 30);
      await pic('windy-crag-top.png');
      t.ok(fan.won, `Ampup zaps the fan (E) and rides its wind up onto the crag (${JSON.stringify(fan)}; "${await toasts(page)}")`);
      // 1 the hidden steps as Thinkit: echo, remember, keep moving
      await as(page, 'thinkit', ['thinkit', 'vroomlet', 'scalewing']);
      await put(page, H.CRAG.x0 + 1.5, top, H.CRAG.z0 + 1.5, Math.PI / 2, 0);
      const sense = await drive(page, 'sense', null, 'run.done.sense', 120);
      t.ok(sense.won && (await keys(page)).includes('pw:wobble:windy:sense'), `the hidden steps to the Kite Isle (${JSON.stringify(sense)}); the key saved`);
      // 2 the tumbling bridge as Vroomlet: sprint, jump each hurdle
      await as(page, 'vroomlet', ['thinkit', 'vroomlet', 'scalewing']);
      await put(page, H.TUMBLE.back[0], top, H.TUMBLE.back[1], H.TUMBLE.back[2], 0);
      const sprint = await drive(page, 'sprint', null, 'run.done.sprint', 60);
      t.ok(sprint.won && (await keys(page)).includes('pw:wobble:windy:sprint'), `over the tumbling bridge to the Vane Isle (${JSON.stringify(sprint)})`);
      // 3 the arrow through the windmill as Thinkit (Lift)
      await as(page, 'thinkit', ['thinkit', 'vroomlet', 'scalewing']);
      await put(page, H.VANE.stand[0], top, H.VANE.stand[1], 0, 0);
      const lift = await drive(page, 'lift', null, 'run.done.lift', 60);
      t.ok(lift.won && (await keys(page)).includes('pw:wobble:windy:lift'), `the arrow between the sails into its cup (${JSON.stringify(lift)})`);
      // 4 the ribbon as Scalewing: flying straight across falls and is puffed back; staying in the snaking wind gets over
      await as(page, 'scalewing', ['thinkit', 'vroomlet', 'scalewing']);
      await put(page, H.RIBBON.x, top, H.RIBBON.z0 - 1.5, Math.PI, 0);
      const straight = await drive(page, 'straightFly', null, 'run.done.fly', 8);
      t.ok(!straight.won, `flying straight across the gap: never over (${JSON.stringify(straight)})`);
      await put(page, H.RIBBON.x, top, H.RIBBON.z0 - 1.5, Math.PI, 0);
      const fly = await drive(page, 'fly', null, 'run.done.fly', 90);
      await pic('windy-knot-isle.png');
      t.ok(fly.won && (await keys(page)).length === 4, `riding the ribbon to the Knot Isle: all four steps saved (${JSON.stringify(fly)}; ${await keys(page)})`);
      // a reload keeps them
      await page.evaluate(() => window.pokecraft.save?.(true));
      await page.reload();
      await page.waitForFunction(() => window.pokecraft?.world, null, { timeout: 120000 });
      await page.evaluate(() => [...document.querySelectorAll('#title-buttons button')].find(b => /Continue/.test(b.textContent))?.click());
      await waitFor(page, () => window.pokecraft.place === 'wobble' && !window.pokecraft.realms.busy, null, 120000);
      await frames(page, 6);
      const re = await page.evaluate(() => window.pokecraft.world.trials.windy.info());
      t.ok(Object.values(re.done).every(Boolean), `after a reload every step stays done (${JSON.stringify(re)})`);
    }
    t.ok(!page.errors.length, `no page errors (${page.errors.join(' | ')})`);
    await page.close();
  }

  if (want('ipad')) {
    const page = await openGame(browser, base, { query: '?preview', contextOptions: devices['iPad (gen 7) landscape'] });
    await newGame(page, 0);
    await setTeam(page, ['ampup', 'sproutle', 'thinkit']);
    await intoWobble(page, { creature: true });
    const F = await page.evaluate(async () => (await import('/src/windyheights.js')).FAN);
    const [cx, cy, cz] = F.coil;
    await put(page, cx + 1.5, 11, cz + 0.5, 0, 0);
    await page.evaluate(([x, y, z]) => window.pokecraft.player.lookAt({ x, y, z }), [cx + 0.5, cy + 0.5, cz + 0.5]);
    await frames(page, 4);
    const a = await act(page);
    await page.tap('#btn-act'); await frames(page, 6);
    const c = await page.evaluate(() => window.pokecraft.world.trials.zapsprint.machine('windfan').c);
    await page.screenshot({ path: path.join(DIR, 'windy-ipad.png'), timeout: 180000 });
    t.ok(a === 'Zap!' && c > 0, `iPad: at the fan's coil the round button says "${a}" and a tap zaps it (charge ${c})`);
    t.ok(!page.errors.length, `no page errors (${page.errors.join(' | ')})`);
    await page.close();
  }
}
