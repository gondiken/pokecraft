// Clockwork Toytown (2026-12-11; src/toytown.js, src/toytownrun.js, src/toytownlive.js): Wobbleland's second mixed journey, behind the
// toy-block wall north of Doodle Downs: five steps in a row, Sneak, Zap, Rewind, Lift, Charm, each one ability with skill.
//   node:   tests/toytownbots.mjs (the five steps with the real Player and the real shared runs at 60 / 20 fps: naive never, skilled always)
//   look:   the gate from Doodle Downs and each step from where a child first sees it (screenshots plans/chapter3/toytown/), the zone name,
//           the "Where to go" rows, the guide arrow along the journey
//   real:   desktop, the journey through the game's own loop: walking straight down Tin Street = spotted and puffed back; the model players
//           of tests/toytownbots.mjs play each step with key events (E for the button); every step's key saved at once, a reload keeps them
//   ipad:   an emulated iPad: the round button says Zap! at the tram's coil, a tap zaps it
//   TOYTOWN_ONLY=node|look|real|ipad
import path from 'node:path';
import fs from 'node:fs';
import { devices } from 'playwright';
import { ROOT, openGame, newGame, waitFor } from '../helpers.mjs';
import { intoWobble } from './wobble.mjs';

const only = process.env.TOYTOWN_ONLY;
const want = name => !only || only.split(',').includes(name);
const DIR = path.join(ROOT, 'plans', 'chapter3', 'toytown');
const frames = (page, n = 3) => page.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const put = (page, x, y, z, yaw = 0, pitch = -0.1) => page.evaluate(([x, y, z, yaw, pitch]) => { const p = window.pokecraft.player; p.pos.set(x, y, z); p.vel.set(0, 0, 0); p.glide = null; p.carry = null; p.yaw = yaw; p.pitch = pitch; }, [x, y, z, yaw, pitch]);
const be = page => page.evaluate(() => window.pokecraft.being.info());
const act = page => page.evaluate(() => window.pokecraft.touch?.cur?.().act.label ?? '');
const toasts = page => page.evaluate(() => (window.__toasts || []).join(' | '));
const listen = page => page.evaluate(() => { const g = window.pokecraft; window.__toasts = []; if (!g.ui.__toy) { const t0 = g.ui.toast.bind(g.ui); g.ui.toast = (m, ...a) => { (window.__toasts ||= []).push(String(m)); return t0(m, ...a); }; g.ui.__toy = true; } });
const setTeam = (page, team) => page.evaluate(async team => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = team.map(s => S.makeCreature(s, 30)); }, team);
const as = async (page, sp, team) => { await setTeam(page, team); await frames(page, 3); for (let k = 0; k < 4 && (await be(page)).species !== sp; k++) { await page.keyboard.press(`Digit${team.indexOf(sp) + 1}`); await frames(page, 3); } return (await be(page)).species; };
const keys = async page => { await frames(page, 4); return page.evaluate(() => window.pokecraft.beaten.filter(k => k.startsWith('pw:wobble:toytown:')).sort()); };
// a model player of tests/toytownbots.mjs through the game's own loop: its keys as key events each frame, its presses as E. `secs` = the
// shared runs' own clock (game seconds), so a slow software renderer only takes longer
const drive = (page, brain, opts, until, secs = 90) => page.evaluate(async ([brain, opts, until, secs]) => {
  const g = window.pokecraft, p = g.player, Bots = await import('/tests/toytownbots.mjs');
  const E = { player: p, w: g.world, T: await import('/src/toytown.js'), TH: await import('/src/things.js'), CH: await import('/src/charm.js') };
  const make = { sneak: () => Bots.sneakBrain(opts?.kid ? Bots.kidSneak : Bots.skilledSneak)(), tram: () => Bots.tramBrain(opts || {})(), arch: () => Bots.archBrain(opts || {})(), cog: () => Bots.cogBrain(opts || {})(), goat: () => Bots.goatBrain(opts || 'skilled')(), straight: () => (E2, t, st) => { E2.player.yaw = -Math.PI / 2; E2.player.pitch = 0; return { KeyW: true }; } };
  const b = make[brain](), st = {}, held = new Set(), done = new Function('g', 'run', 'return ' + until), Tr = g.world.trials;
  const key = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code === 'Space' ? ' ' : code.replace('Key', '').toLowerCase(), bubbles: true }));
  const t0 = performance.now(), r0 = Tr.t, c0 = { ...Tr.sneaksense.counts }, l0 = { ...Tr.liftrewind.counts }, z0 = { ...Tr.toytown.counts };
  return await new Promise(res => {
    const go = () => {
      const t = Tr.t - r0, misses = (Tr.sneaksense.counts.spotted ?? 0) - (c0.spotted ?? 0) + (Tr.liftrewind.counts.puffed ?? 0) - (l0.puffed ?? 0) + (Tr.toytown.counts.puffed ?? 0) - (z0.puffed ?? 0);
      if (misses > (st.m ?? 0)) { st.m = misses; st.puffed = true; }
      const fin = r => { for (const c of held) key(c, false); res({ ...r, t: +t.toFixed(1), misses, x: +p.pos.x.toFixed(1), z: +p.pos.z.toFixed(1) }); };
      if (done(g, Tr.toytown)) return fin({ won: true });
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
    const TB = await import('../toytownbots.mjs'), { WAYS_HELP } = await import('../../src/wayshelp.js');
    WAYS_HELP.misses = false;
    for (const s of ['sneak', 'zap', 'rewind', 'lift', 'charm', 'shut']) { // (shut: owner 2026-12-16, nobody gets in over the roofs or counts a step backwards)
      const { out, problems } = await TB.STEP_RUNS[s](), rows = Object.entries(out).map(([k, v]) => `${k} ${v.wins}/${v.of}`).join(', ');
      t.ok(!problems.length, `${s}: ${rows}${problems.length ? ' PROBLEMS ' + problems.join('; ') : ''}`);
    }
    WAYS_HELP.misses = true;
  }

  if (want('look') || want('real')) {
    const page = await openGame(browser, base, { query: '?preview' });
    const pic = async name => { await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren()); await page.screenshot({ path: path.join(DIR, name), timeout: 180000 }); console.log(`    screenshot plans/chapter3/toytown/${name}`); };
    await newGame(page, 0);
    await setTeam(page, ['hushcoon', 'ampup', 'flipsand']);
    await intoWobble(page, { creature: true });
    await listen(page);
    const T = await page.evaluate(async () => { const m = await import('/src/toytown.js'); return JSON.parse(JSON.stringify({ STREET: m.STREET, TRAM: m.TRAM, ARCH: m.ARCH, COG: m.COG, GATEHOUSE: m.GATEHOUSE, GATE: m.GATE, YARDS: m.YARDS, P: m.TOY_PATCHES })); });

    if (want('look')) {
      await page.evaluate(() => window.pokecraft.being.setMe(true));
      const views = [
        ['toytown-gate.png', T.GATE.out[0] - 8, 12, T.GATE.out[1], -Math.PI / 2, 0.05],
        ['toytown-street.png', T.STREET.start[0] - 1, 11, T.STREET.start[1], -Math.PI / 2, -0.05],
        ['toytown-tram.png', T.TRAM.x0 + 1, 11, T.TRAM.from + 5, 0, -0.1],
        ['toytown-tunnel.png', T.ARCH.back[0] + 1, 11, T.ARCH.back[2], Math.PI / 2, -0.05],
        ['toytown-cog.png', T.COG.stand[0] - 1, 11, T.COG.stand[1] - 2, -2.4, 0.15],
        ['toytown-goat.png', T.GATEHOUSE.x0 - 4.5, 11, T.GATEHOUSE.z + 0.5, -Math.PI / 2, 0],
        ['toytown-square.png', 258, 11, 46, -Math.PI / 2, 0.25],
      ];
      for (const [name, x, y, z, yaw, pitch] of views) { await put(page, x, y, z, yaw, pitch); await frames(page, 6); await pic(name); }
      const L = await page.evaluate(async () => {
        const g = window.pokecraft, w = g.world, W = await import('/src/wobbleland.js'), m = await import('/src/toytown.js');
        g.player.pos.set(m.STREET.start[0], 11, m.STREET.start[1]);
        const all = Array.from({ length: 27 }, (_, i) => W.patchKey(i + 1)), at = (x, z, beaten) => { const a = W.wobbleAim(w, { x, y: 11, z }, { beaten }); return a && (typeof a.text === 'function' ? a.text('↑', 9) : a.text); };
        return {
          zone: w.realm.zoneNames[w.realmBiome(250, 70)], region: W.regionAt(250, 70), gate: w.get(m.GATE.x, 11, m.GATE.z0 + 2),
          rows: g.nav.rows().map(r => r.dest.id).filter(id => /toytown|wobble:(2[89]|3[0-2])\b/.test(id)),
          route: [[210, 42, all], [250.5, 70.5, all], [298, 62, [...all, W.patchKey(28), W.patchKey(29), W.patchKey(30)]], [283, 12, [...all, W.patchKey(28), W.patchKey(29), W.patchKey(30)]]].map(([x, z, b]) => at(x, z, b)),
          shown: g.gymLive.of('part:wobble').info().toytownShown,
        };
      });
      t.ok(L.zone === 'Wobbleland · Clockwork Toytown' && L.region === 'toytown' && L.gate === 0 && L.shown && L.rows.includes('place:toytown'), `the region: "${L.zone}", its gate open (${L.gate}), its live part drawn (${L.shown}); rows ${L.rows.join(', ')}; along the journey (the other regions cleared): ${L.route.join(' · ')}`);
      await page.evaluate(() => window.pokecraft.being.setMe(false));
    }
    if (want('real')) {
      // (the look part's views stood in the yards, which counts as getting there: start the journey fresh)
      await page.evaluate(() => { const g = window.pokecraft; g.beaten = g.beaten.filter(k => !k.startsWith('pw:wobble:toytown:')); g.world.trials.toytown.keys(g.beaten); });
      await put(page, T.GATE.out[0], 11, T.GATE.out[1]); await frames(page, 4);
      // 1 Tin Street: walking straight down it is spotted and puffed back; the sneaker creeping from pocket to pocket gets through
      const S = T.STREET, start = [S.start[0], 11, S.start[1], S.start[2]];
      await as(page, 'hushcoon', ['hushcoon', 'ampup', 'flipsand']);
      await put(page, ...start); await page.evaluate(() => { window.__toasts = []; });
      const naive = await drive(page, 'straight', null, 'false', 6);
      t.ok(naive.misses >= 1 && !(await keys(page)).length, `walking straight down Tin Street: spotted and puffed back (${JSON.stringify(naive)}; "${await toasts(page)}")`);
      await put(page, ...start);
      const sneak = await drive(page, 'sneak', null, 'run.done.sneak', 90);
      await pic('toytown-toy-yard.png');
      t.ok(sneak.won && (await keys(page)).includes('pw:wobble:toytown:sneak'), `creeping from pocket to pocket: into the Toy Yard (${JSON.stringify(sneak)}); the key saved, the words "${await toasts(page)}"`);
      // 2 the Tin Tram as Ampup: zap the stop's coil (E), ride, zap each pole as it comes by
      await as(page, 'ampup', ['hushcoon', 'ampup', 'flipsand']);
      await put(page, T.TRAM.x0 + 1, 11, T.TRAM.from + 3.5, 0, 0);
      const zap = await drive(page, 'tram', {}, 'run.done.zap', 60);
      t.ok(zap.won && (await keys(page)).includes('pw:wobble:toytown:zap'), `the Tin Tram to the Depot (${JSON.stringify(zap)})`);
      await pic('toytown-depot.png');
      // 3 the Toppling Tunnel as Flipsand: turn each gate back as it shuts, walk when its hand is low
      await as(page, 'flipsand', ['hushcoon', 'ampup', 'flipsand']);
      await put(page, T.ARCH.back[0], 11, T.ARCH.back[2], T.ARCH.back[3], 0);
      const rewind = await drive(page, 'arch', {}, 'run.done.rewind', 60);
      t.ok(rewind.won && (await keys(page)).includes('pw:wobble:toytown:rewind'), `through the Toppling Tunnel (${JSON.stringify(rewind)})`);
      // 4 the cog as Thinkit (Mind: Lift): float it to the window, wait for the pendulum, into its socket
      await as(page, 'thinkit', ['thinkit', 'merrycolt', 'ampup']);
      await put(page, T.COG.stand[0], 11, T.COG.stand[1], 0, 0);
      const lift = await drive(page, 'cog', {}, 'run.done.lift', 60);
      t.ok(lift.won && (await keys(page)).includes('pw:wobble:toytown:lift'), `the cog through the window into its socket (${JSON.stringify(lift)})`);
      // 5 the gatekeeper goat as Merrycolt: Charm! only while its eyes are on you
      await as(page, 'merrycolt', ['thinkit', 'merrycolt', 'ampup']);
      await put(page, T.GATEHOUSE.x0 - 4.5, 11, T.GATEHOUSE.z + 0.5, -Math.PI / 2, 0);
      const charm = await drive(page, 'goat', 'skilled', 'run.done.charm', 90);
      await pic('toytown-square-open.png');
      t.ok(charm.won && (await keys(page)).length === 5, `the goat steps aside: all five steps saved (${JSON.stringify(charm)}; ${await keys(page)})`);
      // a reload keeps them
      await page.evaluate(() => window.pokecraft.save?.(true));
      await page.reload();
      await page.waitForFunction(() => window.pokecraft?.world, null, { timeout: 120000 });
      await page.evaluate(() => [...document.querySelectorAll('#title-buttons button')].find(b => /Continue/.test(b.textContent))?.click());
      await waitFor(page, () => window.pokecraft.place === 'wobble' && !window.pokecraft.realms.busy, null, 120000);
      await frames(page, 6);
      const re = await page.evaluate(() => { const r = window.pokecraft.world.trials.toytown; return r.info(); });
      t.ok(Object.values(re.done).every(Boolean) && re.tram.state === 'parked', `after a reload every step stays done, the tram parked at the Depot (${JSON.stringify(re)})`);
    }
    t.ok(!page.errors.length, `no page errors (${page.errors.join(' | ')})`);
    await page.close();
  }

  if (want('ipad')) {
    const page = await openGame(browser, base, { query: '?preview', contextOptions: devices['iPad (gen 7) landscape'] });
    await newGame(page, 0);
    await setTeam(page, ['ampup', 'hushcoon', 'flipsand']);
    await intoWobble(page, { creature: true });
    const C = await page.evaluate(async () => (await import('/src/toytown.js')).TRAM);
    await put(page, C.x0 + 1, 11, C.from + 0.2, 0, 0);
    await page.evaluate(([x, y, z]) => window.pokecraft.player.lookAt({ x, y, z }), [C.stopCoil[0] + 0.5, C.stopCoil[1] + 0.5, C.stopCoil[2] + 0.5]);
    await frames(page, 4);
    const a = await act(page);
    await page.tap('#btn-act'); await frames(page, 6);
    const r = await page.evaluate(() => window.pokecraft.world.trials.toytown.info().tram);
    await page.screenshot({ path: path.join(DIR, 'toytown-ipad.png'), timeout: 180000 });
    t.ok(a === 'Zap!' && (r.charge > 0 || r.state === 'run'), `iPad: at the tram's coil the round button says "${a}" and a tap zaps it (${JSON.stringify(r)})`);
    t.ok(!page.errors.length, `no page errors (${page.errors.join(' | ')})`);
    await page.close();
  }
}
