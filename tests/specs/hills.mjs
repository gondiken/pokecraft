// Bumpy Hills (task A2, overnight 2026-12-05; src/bumpyhills.js, src/hillsrun.js, src/hillslive.js): Wobbleland's first mixed journey
// on the new land south-east of the caves: four steps, each one ability with skill, on the way up a rock massif to the summit's knot.
//   node:   tests/hillsbots.mjs (the four steps with the real Player at 60 / 20 fps: naive never, skilled always, a kid 0.35 s late mostly)
//           and tests/hillscheck.mjs (the land: every patch and the knot only by the journey; no climb, flight or jump gets past a step)
//   look:   the region from the air and each step from where a child first sees it (screenshots plans/chapter3/bumpy-hills/), the zone name,
//           the "Where to go" rows, the guide arrow along the route
//   real:   desktop, the whole journey through the game's own loop: as Scalewing at the Landslide nothing, a press says why, the card after
//           tries, F straight to a digger, real E digs; the model players (tests/hillsbots.mjs BRAINS) play each step with key events;
//           every step's key saved at once, a reload keeps them; a patch fight (walk into patch 22); the knot (patch 27) floods the hills
//   ipad:   an emulated iPad: the Landslide's "Dig!" on the round button, F = the Place slot, the joystick walks into the tunnel
//   HILLS_ONLY=node|look|real|ipad
import path from 'node:path';
import fs from 'node:fs';
import { devices } from 'playwright';
import { ROOT, openGame, newGame, waitFor } from '../helpers.mjs';
import { intoWobble } from './wobble.mjs';

const only = process.env.HILLS_ONLY;
const want = name => !only || only.split(',').includes(name);
const DIR = path.join(ROOT, 'plans', 'chapter3', 'bumpy-hills');
const frames = (page, n = 3) => page.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const put = (page, x, y, z, yaw = 0, pitch = -0.1) => page.evaluate(([x, y, z, yaw, pitch]) => { const p = window.pokecraft.player; p.pos.set(x, y, z); p.vel.set(0, 0, 0); p.glide = null; p.yaw = yaw; p.pitch = pitch; }, [x, y, z, yaw, pitch]);
const be = page => page.evaluate(() => window.pokecraft.being.info());
const info = page => page.evaluate(() => window.pokecraft.gymLive.of('part:wobble').info());
const act = page => page.evaluate(() => window.pokecraft.touch?.cur?.().act.label ?? '');
const toasts = page => page.evaluate(() => (window.__toasts || []).join(' | '));
const listen = page => page.evaluate(() => { const g = window.pokecraft; window.__toasts = []; if (!g.ui.__hills) { const t0 = g.ui.toast.bind(g.ui); g.ui.toast = (m, ...a) => { (window.__toasts ||= []).push(String(m)); return t0(m, ...a); }; g.ui.__hills = true; } });
const TEAM = ['pebblor', 'sproutle', 'ampup']; // Rock (Dig + Push), Grass (Climb), Electric (Zap): the journey needs all three
const setTeam = (page, team = TEAM) => page.evaluate(async team => { const g = window.pokecraft, S = await import('/src/species.js'); g.party = team.map(s => S.makeCreature(s, 30)); }, team);
const as = async (page, sp, team = TEAM) => { for (let k = 0; k < 3 && (await be(page)).species !== sp; k++) { await page.keyboard.press(`Digit${team.indexOf(sp) + 1}`); await frames(page, 3); } };
// a model player of tests/hillsbots.mjs through the game's own loop: its keys as key events each frame, its presses as E. `secs` = game
// seconds (the run's own clock), so a slow software renderer only takes longer; `until` is read on the run as it is now
const drive = (page, brain, opts, until, secs = 120) => page.evaluate(async ([brain, opts, until, secs]) => {
  const g = window.pokecraft, p = g.player, H = await import('/src/bumpyhills.js'), R = await import('/src/hillsrun.js'), B = (await import('/tests/hillsbots.mjs')).BRAINS;
  const E = { player: p, H, R }, b = B[brain](opts), st = {}, held = new Set(), done = new Function('g', 'run', 'return ' + until);
  const key = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code === 'Space' ? ' ' : code.replace('Key', '').toLowerCase(), bubbles: true }));
  const t0 = performance.now(), first = g.world.hills.run, r0 = first.t; let misses = 0, hooked = null, runs = 0;
  const hook = r => { if (hooked === r) return; hooked = r; runs++; const orig = r.emit.bind(r); r.emit = e => { if (e.kind === 'puffed' && r === g.world.hills.run) { misses++; st.puffed = true; } return orig(e); }; };
  return await new Promise(res => {
    const go = () => {
      const run = g.world.hills.run; hook(run);
      const t = run === first ? run.t - r0 : (first.t - r0) + run.t;
      const fin = r => { for (const c of held) key(c, false); res({ ...r, t: +t.toFixed(1), misses, runs, y: +p.pos.y.toFixed(1), z: +p.pos.z.toFixed(1) }); };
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
}, [brain, opts, until, secs]);

export default async function ({ browser, base, t }) {
  fs.mkdirSync(DIR, { recursive: true });
  if (want('node')) {
    const HB = await import('../hillsbots.mjs'), { WAYS_HELP } = await import('../../src/wayshelp.js');
    WAYS_HELP.misses = false;
    for (const run of [HB.runDigStep, HB.runPushStep, HB.runClimbStep, HB.runZapStep]) {
      const { out, problems } = await run(), rows = Object.entries(out).map(([k, v]) => `${k} ${v.wins}/${v.of}`).join(', ');
      t.ok(!problems.length, `${run.name}: ${rows}${problems.length ? ' PROBLEMS ' + problems.join('; ') : ''}`);
    }
    WAYS_HELP.misses = true;
    const { checkHills } = await import('../hillscheck.mjs'), r = await checkHills();
    t.ok(!r.problems.length, `the land: ${JSON.stringify(r.out)}${r.problems.length ? ' PROBLEMS ' + r.problems.join('; ') : ''}`);
  }

  if (want('look') || want('real')) {
    const page = await openGame(browser, base, { query: '?preview' });
    const pic = async name => { await page.evaluate(() => window.pokecraft.ui.toastBox?.replaceChildren()); await page.screenshot({ path: path.join(DIR, name), timeout: 180000 }); console.log(`    screenshot plans/chapter3/bumpy-hills/${name}`); };
    await newGame(page, 0);
    await setTeam(page);
    await intoWobble(page, { creature: true });
    await listen(page);
    const H = await page.evaluate(async () => { const m = await import('/src/bumpyhills.js'); return JSON.parse(JSON.stringify({ SLIDE: m.SLIDE, CROSS: m.CROSS, CLIMB: m.CLIMB, FAN: m.FAN, FAN2: m.FAN2, LEDGE: m.LEDGE, MASSIF: m.MASSIF, SUMMIT: m.SUMMIT, P: m.HILL_PATCHES })); });

    if (want('look')) {
      await as(page, 'pebblor');
      await page.evaluate(() => window.pokecraft.being.setMe(true));
      const views = [
        ['hills-air.png', 236, 46, 250, -0.7, -0.45],
        ['hills-slide.png', H.SLIDE.start[0] + 3, 12, H.SLIDE.start[2] + 6, 0.4, -0.15],
        ['hills-cross.png', H.CROSS.start[0] + 0.5, 12.6, H.CROSS.start[2] + 1.5, 0, -0.1],
        ['hills-climb.png', H.CLIMB.start[0], 12.5, H.CLIMB.start[2] + 5, 0, 0.45],
        ['hills-fan.png', H.FAN.start[0] + 2, H.FAN.start[1] + 0.5, H.FAN.start[2] + 4, 0.3, 0.2],
        ['hills-ledge.png', H.FAN.start[0] - 4, H.FAN.start[1] + 1.5, H.FAN.start[2] + 6, -0.35, 0.25], // (owner 2026-12-12: the Fan Ledge and its second fan)
        ['hills-cross-arrow.png', H.CROSS.start[0] - 0.4, 11, H.CROSS.start[2] - 0.2, 0, -0.25], // (the gold arrow on the stone)
      ];
      for (const [name, x, y, z, yaw, pitch] of views) { await put(page, x, y, z, yaw, pitch); await page.evaluate(() => { window.pokecraft.player.vel.set(0, 0, 0); }); await frames(page, 6); await pic(name); }
      const L = await page.evaluate(async () => {
        const g = window.pokecraft, w = g.world, W = await import('/src/wobbleland.js'), m = await import('/src/bumpyhills.js');
        g.player.pos.set(m.SLIDE.start[0], 11, m.SLIDE.start[2] + 8);
        return { zone: w.realm.zoneNames[w.realmBiome(260, 190)], region: W.regionAt(260, 190), rows: g.nav.rows().filter(r => /wobble:2[1-7]\b/.test(r.dest.id)).map(r => r.dest.id), aim: (() => { const a = W.wobbleAim(w, g.player.pos, g); return a && { x: Math.round(a.x), z: Math.round(a.z), text: typeof a.text === 'function' ? a.text('↑', 9) : a.text }; })(), shown: g.gymLive.of('part:wobble').info().hillsShown, route: (() => { const done = Array.from({ length: 20 }, (_, i) => W.patchKey(i + 1)); return [[m.FOOT.x0 + 22.5, 11, m.FOOT.z0 + 12], m.CROSS.start, m.CLIMB.start, m.FAN.start].map(([x, y, z]) => { const a = W.wobbleAim(w, { x, y, z }, { beaten: [...done, W.patchKey(21), ...(z < m.SLIDE.z0 ? [W.patchKey(22), W.patchKey(23)] : []), ...(z < m.VALLEY_B.z0 ? [W.patchKey(24), W.patchKey(25)] : [])] }); return typeof a.text === 'function' ? a.text('↑', 9) : a.text; }); })() };
      });
      t.ok(L.zone === 'Wobbleland · Scribble Castle' && L.region === 'hills' && L.shown && /Landslide/.test(L.route[0]), `the region: "${L.zone}", its live part drawn near it (${L.shown}); rows ${L.rows.join(', ')}; the arrow ${JSON.stringify(L.aim)}; along the journey (the other regions cleared): ${L.route.join(' · ')}`);
      await page.evaluate(() => window.pokecraft.being.setMe(false));
    }
    if (want('real')) {
      // (the look part's views stand in valley A and on the plateau, which really does those steps: start the journey fresh)
      await page.evaluate(() => { const g = window.pokecraft; g.beaten = g.beaten.filter(k => !k.startsWith('pw:wobble:hills:')); g.world.hills.run.keys(g.beaten); window.__toasts = []; });
      await frames(page, 3);
      const look = (x, y, z) => page.evaluate(([x, y, z]) => window.pokecraft.player.lookAt({ x, y, z }), [x, y, z]);
      const run = () => page.evaluate(() => window.pokecraft.world.hills.run.info());
      const keys = () => page.evaluate(() => window.pokecraft.beaten.filter(k => k.startsWith('pw:wobble:hills:')).sort());
      const S = H.SLIDE, mouth = [S.start[0], 11, S.start[2]], earth = [S.x + 0.5, S.y + 0.6, S.z1 + 0.5];
      // 1 the Landslide as Sproutle: no word, a press says why; after three tries the card; F straight to Pebblor: "Dig!"
      await as(page, 'sproutle');
      for (let i = 0; i < 3; i++) { await put(page, S.start[0], 11, S.start[2] + 12); await frames(page, 2); await put(page, ...mouth, 0, -0.1); await frames(page, 3); }
      await look(...earth); await frames(page, 2);
      const a0 = await act(page);
      await page.keyboard.press('KeyE'); await frames(page, 4);
      const why = await toasts(page), card = await page.evaluate(() => { const c = document.getElementById('need'); return c && !c.classList.contains('hidden') ? c.textContent : ''; });
      t.ok(a0 === '' && /only a digger/i.test(why) && /Needs Dig/.test(card) && /Pebblor/.test(card), `the Landslide as Sproutle: no word ("${a0}"), a press says why ("${why}"), the card "${card}"`);
      await pic('hills-need-dig.png');
      await page.keyboard.press('KeyF'); await frames(page, 4); await put(page, ...mouth); await look(...earth); await frames(page, 3);
      const a1 = await act(page), sp1 = (await be(page)).species;
      t.ok(sp1 === 'pebblor' && a1 === 'Dig!', `F goes straight to ${sp1}; at the packed earth the button says "${a1}"`);
      // naive: dig straight on (E whenever it says Dig!): the hill slides back in and puffs you out
      await page.evaluate(() => { window.__toasts = []; });
      const mash = await drive(page, 'mash', null, 'false', 12);
      const r1 = await run();
      t.ok(mash.misses >= 1 && !r1.done.dig, `digging straight on: the hill slides back in, puffed out to the mouth (${JSON.stringify(mash)}; "${await toasts(page)}")`);
      // skilled, through the game's loop: dig to a lit pocket, wait there while it rumbles, on to the next
      await put(page, ...mouth);
      const dig = await drive(page, 'slide', null, 'run.done.dig', 90);
      t.ok(dig.won && (await keys()).includes('pw:wobble:hills:dig'), `waiting in the lit pockets: through the Landslide (${JSON.stringify(dig)}); the key saved (${await keys()})`);
      await pic('hills-valley-a.png');
      // 2 the Boulder Crossing as Pebblor (Rock: Push too): pushing without stopping meets a boulder; pushing right after one went by gets across
      const C = H.CROSS;
      await put(page, ...C.start, 0, -0.05); await frames(page, 2);
      await frames(page, 3);
      const signs = await page.evaluate(() => window.pokecraft.gymLive.of('part:wobble').info().hillsSigns);
      t.ok(signs === true, `the Crossing's gold arrow (on the stone) and gold ring (where it goes) are shown (${signs})`);
      const hold = await drive(page, 'holdW', null, 'false', 10);
      t.ok(hold.misses >= 1 && !(await run()).done.push, `holding W against the stone: a boulder bonks it, puffed back (${JSON.stringify(hold)})`);
      await put(page, ...C.start, 0, -0.05);
      const push = await drive(page, 'cross', null, 'run.done.push', 60);
      t.ok(push.won && (await keys()).includes('pw:wobble:hills:push'), `pushing right after each boulder: across (${JSON.stringify(push)}); saved`);
      // 3 the Stone Fall as Sproutle: climbing straight up is knocked down; stepping aside from a wobbling stone gets up
      await as(page, 'sproutle');
      await put(page, ...H.CLIMB.start, 0, 0); await frames(page, 2);
      const straight = await drive(page, 'straightUp', null, 'false', 8);
      t.ok(straight.misses >= 1 && !(await run()).done.climb, `climbing straight up: a stone knocks you down (${JSON.stringify(straight)})`);
      await put(page, ...H.CLIMB.start, 0, 0);
      const climb = await drive(page, 'climb', {}, 'run.done.climb', 60);
      t.ok(climb.won && (await keys()).includes('pw:wobble:hills:climb'), `stepping aside: up the Stone Fall (${JSON.stringify(climb)}); saved`);
      await pic('hills-plateau.png');
      // 4 the Swinging Fan as Ampup: zap the coil, keep in the swinging wind, onto the summit
      await as(page, 'ampup');
      await put(page, ...H.FAN.start, 0, 0); await frames(page, 2);
      await page.evaluate(() => { window.__toasts = []; });
      const zap = await drive(page, 'fan', {}, 'run.done.zap || g.player.pos.y > 38.5', 50);
      await pic('hills-fan-ride.png');
      const zap2 = zap.won && !(await run()).done.zap ? await drive(page, 'fan', {}, 'run.done.zap', 40) : zap;
      t.ok(zap2.won && (await keys()).length === 4, `in the swinging winds up to the Fan Ledge, its second fan, then onto the summit in ${zap.t + (zap2 === zap ? 0 : zap2.t)} s; all four steps saved (${await keys()})`);
      const said = await toasts(page);
      t.ok(/Another coil/.test(said) && /big knot sleeps up here.*\d+ left/.test(said), `the ledge's line and, the castle's other patches not yet free, why the summit is empty ("${said}")`);
      // a reload keeps them: the slide is open, the stone gone, the fan blowing
      const reload = async () => {
        await page.evaluate(() => window.pokecraft.save?.(true));
        await page.reload();
        await page.waitForFunction(() => window.pokecraft?.world, null, { timeout: 120000 });
        await page.evaluate(() => [...document.querySelectorAll('#title-buttons button')].find(b => /Continue/.test(b.textContent))?.click());
        await waitFor(page, () => window.pokecraft.place === 'wobble' && !window.pokecraft.realms.busy, null, 120000);
        await listen(page);
        await frames(page, 6);
      };
      await reload();
      const re = await page.evaluate(async () => { const g = window.pokecraft, m = await import('/src/bumpyhills.js'), w = g.world, r = w.hills.run; return { done: r.done, slide: w.get(m.SLIDE.x, m.SLIDE.y, m.slideZ(3)), stone: r.stone, blowing: r.blowing() }; });
      t.ok(Object.values(re.done).every(Boolean) && re.slide === 0 && re.stone == null && re.blowing, `after a reload: every step stays done, the tunnel open, the stone gone, the fan blowing (${JSON.stringify(re)})`);
      // a patch fight in the first valley: walk in, win, its key
      const fight = async id => {
        const q = H.P.find(r => r.id === id), y = id === 27 ? H.SUMMIT.top + 1 : id === 26 ? H.MASSIF.top + 1 : 11;
        // (the knot: from the summit's east side, facing west; since 2026-12-12 the air south of the summit is the fans' wind, which no longer reaches its top)
        await page.evaluate(([x, z, y, east]) => { const p = window.pokecraft.player; if (east) { p.pos.set(x + 12.5, y, z + 0.5); p.yaw = Math.PI / 2; } else { p.pos.set(x + 0.5, y, z + 11.5); p.yaw = 0; } p.vel.set(0, 0, 0); p.pitch = -0.1; }, [q.x, q.z, y, id === 27]);
        await waitFor(page, id => window.pokecraft.scribble.info().patch === id, id, 30000).catch(() => {});
        await page.keyboard.down('w');
        await waitFor(page, () => window.pokecraft.scribble.info().phase === 'fight', null, 120000).catch(() => {});
        await page.keyboard.up('w'); await frames(page, 6);
        return page.evaluate(() => window.pokecraft.scribble.fightOf()?.foes.map(f => f.c.species + (f.grumble ? '*' : '')));
      };
      const win = async () => {
        await page.evaluate(() => { const F = window.pokecraft.scribble.fightOf(); for (const x of F.foes) { x.openT = 1; F.hit(F.you, x, 99999, 'normal'); } });
        await waitFor(page, () => !window.pokecraft.scribble.fighting && window.pokecraft.scribble.info().phase !== 'exit', null, 120000).catch(() => {});
        await waitFor(page, () => !window.pokecraft.wobbleLook.info().floods, null, 30000).catch(() => {});
        await frames(page, 6);
      };
      const f22 = await fight(22);
      await pic('hills-fight.png');
      t.ok(f22?.length >= 3, `walking into patch 22 in the first valley starts its fight (${f22})`);
      await win();
      const k22 = await page.evaluate(async () => (window.pokecraft.beaten.includes((await import('/src/wobbleland.js')).patchKey(22))));
      t.ok(k22, 'a win saves patch 22');
      // the knot on the summit (the others cleared): its Grumble; the win floods the hills with colour, the Wizard's words, a reload keeps it
      await page.evaluate(async () => { const g = window.pokecraft, L = await import('/src/wobbleland.js'); for (const id of [21, 23, 24, 25, 26]) if (!g.beaten.includes(L.patchKey(id))) g.beaten.push(L.patchKey(id)); window.__toasts = []; });
      const before = await page.evaluate(() => window.pokecraft.wobbleLook.colourAt(259, 97));
      const f27 = await fight(27);
      await pic('hills-knot.png');
      t.ok(f27?.length === 4 && f27.some(x => x.endsWith('*')), `walking into the knot on the summit starts its fight with the Grumble (${f27})`);
      await win();
      const after = await page.evaluate(async () => { const g = window.pokecraft; return { key: g.beaten.includes((await import('/src/wobbleland.js')).patchKey(27)), colour: g.wobbleLook.colourAt(259, 97), chip: document.getElementById('score-chip')?.textContent, rainbow: g.gymLive.of('part:wobble').info().hillsRainbow }; });
      t.ok(after.key && after.rainbow && after.colour === 1 && before < 1 && /7 \/ 7/.test(after.chip ?? ''), `the knot freed: Bumpy Hills floods with colour (${before} -> ${after.colour}), a crayon rainbow from the summit to the Landslide (${after.rainbow}), the chip "${after.chip}", the words "${await toasts(page)}"`);
      await put(page, 236, 46, 250, -0.7, -0.45); await frames(page, 8);
      await pic('hills-bright.png');
      await reload();
      const kept = await page.evaluate(() => window.pokecraft.wobbleLook.colourAt(259, 97));
      t.ok(kept === 1, `after a reload the hills stay in colour (${kept})`);
    }
    t.ok(!page.errors.length, `no page errors (${page.errors.join(' | ')})`);
    await page.close();
  }

  if (want('ipad')) {
    const page = await openGame(browser, base, { query: '?preview', contextOptions: devices['iPad (gen 7) landscape'] });
    await newGame(page, 0);
    await setTeam(page);
    await intoWobble(page, { creature: true });
    await listen(page);
    const S = await page.evaluate(async () => JSON.parse(JSON.stringify((await import('/src/bumpyhills.js')).SLIDE)));
    const aim = () => page.evaluate(([x, y, z]) => window.pokecraft.player.lookAt({ x, y, z }), [S.x + 0.5, S.y + 0.6, S.z1 + 0.5]);
    const digging = () => page.evaluate(() => { const r = window.pokecraft.world.hills.run; return !!r.digging || r.dug.size > 0; });
    await as(page, 'sproutle');
    await page.tap('#btn-place'); await frames(page, 4);
    const sp = (await be(page)).species;
    await put(page, S.start[0], 11, S.start[2]); await aim(); await frames(page, 3);
    const a = await act(page);
    await page.tap('#btn-act'); await frames(page, 4);
    const dig = await digging();
    t.ok(sp === 'ampup' && a === '' && !dig, `iPad: the Place slot swaps (Sproutle -> ${sp}); Ampup at the packed earth: the round button has no word ("${a}"), a tap digs nothing`);
    await page.tap('#btn-place'); await frames(page, 4); await put(page, S.start[0], 11, S.start[2]); await aim(); await frames(page, 3);
    const sp2 = (await be(page)).species, a2 = await act(page);
    await page.tap('#btn-act'); await frames(page, 4);
    const dug = await digging();
    await page.screenshot({ path: path.join(DIR, 'hills-ipad.png'), timeout: 180000 });
    t.ok(sp2 === 'pebblor' && a2 === 'Dig!' && dug, `iPad: swapped round to ${sp2}, the round button says "${a2}" and a tap digs (${dug})`);
    t.ok(!page.errors.length, `no page errors (${page.errors.join(' | ')})`);
    await page.close();
  }
}
