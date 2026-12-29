// Where does the JavaScript of a frame go? CPU profile of 300 frames (simulation and drawing) on a tiny picture, so that pixels hardly count.
//   node tools/profile.js [seed] [quality] [html] [tod]
// (derived from run.js)
// A scene is the body of an async function(S): S is window.__sim. It gets
//   cam(P, T, fov)      place the camera
//   settle(P, T, fov)   same, then let the occlusion cut calm down
//   shot()              render and return a data URL
//   stats()             draw calls, triangles, texture / geometry memory, programs
// and returns { img: {name: dataURL}, log: any }.
// three.js is served from $THREE_DIR (npm i three@0.160.0), nothing is downloaded.
const path = require('path'), fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright');
const T = process.env.THREE_DIR || path.join(process.cwd(), 'node_modules/three');
const [,, seed = '5', quality = 'med', html = path.join(__dirname, '../index.html'), tod = '0'] = process.argv;
const [W, H] = [96, 54];
(async () => {
  const b = await chromium.launch({ args: ['--js-flags=--expose-gc', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: W, height: H } });
  const errs = [];
  pg.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  pg.on('console', m => { if (m.type() === 'error' || /THREE.*(error|warn)/i.test(m.text())) errs.push(m.text().slice(0, 400)); });
  await pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', r => r.fulfill({ path: path.join(T, r.request().url().split('three@0.160.0/')[1]), contentType: 'application/javascript' }));
  await pg.addInitScript(q => {
    let s = 12345; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647;         // same scene every run
    const r = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = f => window.__noRaf ? 0 : r(f);
    localStorage.setItem('tokyoStation.prefs', JSON.stringify({ quality: q, sound: false }));
  }, quality);
  const t0 = Date.now();
  await pg.goto('file://' + path.resolve(html) + '?debug', { timeout: 180000 });
  await pg.waitForFunction(() => window.__sim, null, { timeout: 90000 }).catch(() => {});
  const boot = Date.now() - t0;
  await pg.waitForTimeout(2500);
  await pg.click('#overlay').catch(() => {});
  await pg.addStyleTag({ content: '#dock,#actions,#shots,.corner,#b-back,#gear-hint,#sheet{display:none!important}' });
  const cdp = await pg.context().newCDPSession(pg); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
  await pg.waitForTimeout(11000);                      // everything has been compiled and drawn once
  await pg.evaluate(([seed, tod]) => { window.__noRaf = true; const S = __sim; S.setTod(tod); S.rig.manual = false; S.run(+seed, 10); for (let i = 0; i < 40; i++) { S.run(1 / 60, 60); S.present(0); } }, [seed, +tod]);
  await cdp.send('Profiler.start');
  const ms = await pg.evaluate(() => { const S = __sim; let a = 0, b = 0; for (let i = 0; i < 300; i++) { const t = performance.now(); S.run(1 / 60, 60); const u = performance.now(); S.present(0); a += u - t; b += performance.now() - u; } return [a / 300, b / 300]; });
  const { profile } = await cdp.send('Profiler.stop');
  const by = {}, node = new Map(profile.nodes.map(n => [n.id, n])), dt = profile.timeDeltas; let tot = 0; profile.samples.forEach((id, i) => { const n = node.get(id), c = n.callFrame, k = c.functionName + ' ' + c.url.split('/').pop().slice(0, 18) + ':' + (c.lineNumber + 1); by[k] = (by[k] || 0) + dt[i]; tot += dt[i]; });
  const parent = new Map(); for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
  const inc = {}; profile.samples.forEach((id, i) => { const seen = new Set(); for (let q = id; q; q = parent.get(q)) { const c = node.get(q).callFrame, k = c.functionName + ':' + (c.lineNumber + 1); if (!seen.has(k)) { seen.add(k); inc[k] = (inc[k] || 0) + dt[i]; } } });
  const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => (v / 300000).toFixed(3) + ' ms  ' + k).join('\n');
  console.log('per frame: simulation ' + ms[0].toFixed(2) + ' ms, drawing calls ' + ms[1].toFixed(2) + ' ms\n--- own time\n' + top(by, 32) + '\n--- with what it calls\n' + top(inc, 40));
  await b.close(); if (errs.length) console.log(errs.slice(0, 3)); process.exit(0);
})();
