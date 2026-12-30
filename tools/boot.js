// What still has to be done after the start button: runs the page live and lists, second by second, the shaders built, the textures
// and buffers sent to the graphics chip and the longest frame; and how long the loading screen stood.
//   node tools/boot.js [html] [seconds] [quality] [WxH]
const path = require('path'); const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright');
const T = process.env.THREE_DIR || path.join(process.cwd(), 'node_modules/three'), [,, html = path.join(__dirname, '../index.html'), secs = '30', quality = 'med', size = '200x120'] = process.argv, [w, h] = size.split('x').map(Number);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await b.newPage({ viewport: { width: w, height: h } }), errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  await pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', r => r.fulfill({ path: path.join(T, r.request().url().split('three@0.160.0/')[1]), contentType: 'application/javascript' }));
  await pg.addInitScript(q => {
    localStorage.setItem('tokyoStation.prefs', JSON.stringify({ quality: q, sound: true, fs: false }));
    const N = window.__n = { link: 0, tex: 0, buf: 0, kb: 0, ms: 0 }, P = WebGL2RenderingContext.prototype;
    for (const [k, c] of [['linkProgram', 'link'], ['texImage2D', 'tex'], ['texSubImage2D', 'tex'], ['texStorage2D', 'tex'], ['bufferData', 'buf']]) { const f = P[k]; P[k] = function (...a) { N[c]++; if (c === 'buf') N.kb += (a[1] && a[1].byteLength || 0) / 1024; const t = performance.now(), r = f.apply(this, a); N.ms += performance.now() - t; return r; }; }
    window.__rows = []; let last = performance.now(), was = { ...N }, from = last, long = 0, n = 0;
    const f = t => { const d = t - last; last = t; n++; if (d > long) long = d; if (t - from > 1000) { __rows.push({ at: Math.round(t), n, long: Math.round(long), link: N.link - was.link, tex: N.tex - was.tex, buf: N.buf - was.buf, kb: Math.round(N.kb - was.kb), ms: Math.round(N.ms - was.ms) }); was = { ...N }; from = t; long = n = 0; } requestAnimationFrame(f); }; requestAnimationFrame(f);
  }, quality);
  const t0 = Date.now(); await pg.goto('file://' + path.resolve(html) + '?debug'); await pg.waitForSelector('#overlay:not(.loading)', { timeout: 170000 }); const open = Date.now() - t0;
  const at = await pg.evaluate(() => performance.now()); await pg.click('#overlay'); await pg.waitForTimeout(+secs * 1000);
  const rows = await pg.evaluate(() => __rows); console.log('loading screen', open, 'ms;', errs.slice(0, 3).join(' | '));
  for (const r of rows) if (r.at > at - 1200) console.log(`${((r.at - at) / 1000).toFixed(1)} s: frames ${r.n}, longest ${r.long} ms, shaders ${r.link}, textures ${r.tex}, buffers ${r.buf} (${r.kb} KB)`);
  await b.close();
})();
