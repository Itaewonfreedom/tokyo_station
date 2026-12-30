// Headless render / check harness (not part of the app).
//   node tools/run.js <scene.js> <outPrefix> [WxH] [quality] [html]          (IPHONE=1: a phone's user agent and three pixels per point)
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
const [,, scene, out = 'out', size = '960x540', quality = 'high', html = path.join(__dirname, '../index.html')] = process.argv;
const [W, H] = size.split('x').map(Number);
(async () => {
  const b = await chromium.launch({ args: ['--js-flags=--expose-gc', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: W, height: H }, ...(process.env.IPHONE ? { deviceScaleFactor: 3, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' } : {}) });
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
  const pre = `window.__noRaf = true; const S = __sim, T = S.THREE;
    const shot = (q = .88) => { S.present ? S.present(0) : S.renderer.render(S.scene, S.camera); return S.renderer.domElement.toDataURL('image/jpeg', q); };
    const cam = (P, Q, fov = 50) => { S.rig.manual = true; S.rig.lastTouch = S.now; S.rig.hasCarry = false; S.camera.position.set(...P); S.controls.target.set(...Q); S.camera.fov = fov; S.camera.lookAt(...Q); S.camera.updateProjectionMatrix(); S.camera.updateMatrixWorld(); };
    const settle = (P, Q, fov) => { cam(P, Q, fov); for (let i = 0; i < 30; i++) { S.run(1 / 30, 30); cam(P, Q, fov); } };
    const stats = () => { S.renderer.render(S.scene, S.camera); if (window.gc) { gc(); gc(); } const i = S.renderer.info; let tex = 0; const seen = new Set();
      const add = t => { if (!t || !t.isTexture || seen.has(t.source)) return; seen.add(t.source); const im = t.userData.size ? { width: t.userData.size[0], height: t.userData.size[1] } : t.image; if (im && im.width) tex += im.width * im.height * 4 * (t.generateMipmaps ? 1.333 : 1); };
      let geo = 0; const gs = new Set();
      S.scene.traverse(o => { if (o.geometry && !gs.has(o.geometry)) { gs.add(o.geometry); for (const k in o.geometry.attributes) geo += (o.geometry.attributes[k].array || { byteLength: 0 }).byteLength; if (o.geometry.index) geo += o.geometry.index.array.byteLength; }
        for (const m of [].concat(o.material || [])) for (const k in m) add(m[k]); });
      return { calls: i.render.calls, tris: i.render.triangles, programs: i.programs.length, textures: i.memory.textures, texMB: +(tex / 1048576).toFixed(1), geoMB: +(geo / 1048576).toFixed(1), heapMB: +(performance.memory.usedJSHeapSize / 1048576).toFixed(0) }; };\n`;
  let res = {};
  try {
    res = await pg.evaluate(new Function('return (async () => {' + pre + fs.readFileSync(scene, 'utf8') + '\n})()'));
  } catch (e) { errs.push('SCENE ' + e.message.slice(0, 600)); }
  for (const [k, v] of Object.entries(res.img || {})) fs.writeFileSync(`${out}_${k}.jpg`, Buffer.from(v.split(',')[1], 'base64'));
  console.log(JSON.stringify({ boot, log: res.log, errs: errs.slice(0, 5) }));
  await b.close();
  process.exit(errs.length ? 1 : 0);
})();
