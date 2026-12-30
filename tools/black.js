// Does the picture ever go black? Runs the page live, lets the governor work, and counts the frames shown with an emptied canvas
// (a new size, or something else drawn on it, and no whole picture after that); then takes the graphics context away.
//   node tools/black.js [html] [seconds] [quality] [lose]
const path = require('path'); const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright');
const T = process.env.THREE_DIR || path.join(process.cwd(), 'node_modules/three'), [,, html = path.join(__dirname, '../index.html'), secs = '40', quality = 'high', lose = ''] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await b.newPage({ viewport: { width: 200, height: 120 } }), errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  await pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', r => r.fulfill({ path: path.join(T, r.request().url().split('three@0.160.0/')[1]), contentType: 'application/javascript' }));
  await pg.addInitScript(q => { window.__gov = true; if (!localStorage.getItem('tokyoStation.prefs')) localStorage.setItem('tokyoStation.prefs', JSON.stringify({ quality: q, sound: false, fs: false })); }, quality);
  const ready = () => pg.waitForSelector('#overlay:not(.loading)', { timeout: 60000 });
  const state = () => pg.evaluate(() => ({ perf: JSON.parse(localStorage.getItem('tokyoStation.prefs')).perf, overlay: document.getElementById('overlay').className, px: __sim.renderer.getPixelRatio(), shadows: __sim.renderer.shadowMap.enabled, dead: __sim.renderer.getContext().isContextLost() }));
  await pg.goto('file://' + path.resolve(html) + '?debug'); await ready();
  await pg.evaluate(() => {
    const S = __sim, R = S.renderer, c = R.domElement, d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'width'), W = window.__w = { frames: 0, black: 0, resized: 0, longest: 0, run: 0 }; let empty = false;
    Object.defineProperty(c, 'width', { get() { return d.get.call(c); }, set(v) { d.set.call(c, v); empty = true; W.resized++; } });
    const r = R.render; R.render = function (s, cam) { r.call(R, s, cam); if (!R.getRenderTarget()) empty = s !== S.scene; };
    const look = () => { W.frames++; if (empty) { W.black++; W.longest = Math.max(W.longest, ++W.run); } else W.run = 0; requestAnimationFrame(look); }; requestAnimationFrame(look);
  });
  await pg.click('#overlay'); await pg.waitForTimeout(+secs * 1000);
  console.log(JSON.stringify({ shown: await pg.evaluate(() => __w), log: await pg.evaluate(() => __sim.gov.st.log), ...await state(), errs: errs.slice(0, 4) }));
  for (let k = 0; k < +lose; k++) {
    const nav = pg.waitForNavigation({ timeout: 15000 }).then(() => true, () => false);
    await pg.evaluate(() => { __sim.renderer.getContext().getExtension('WEBGL_lose_context').loseContext(); }); await pg.waitForTimeout(300); const during = await state().catch(() => null);
    const again = await nav; if (again) { await ready(); await pg.click('#overlay'); await pg.waitForTimeout(500); } console.log('lost', k + 1, JSON.stringify({ during: during && during.overlay, reloaded: again, ...await state() }));
  }
  await b.close();
})();
