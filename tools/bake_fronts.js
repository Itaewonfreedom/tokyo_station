// Paints the Shinkansen fronts (paintLead in index.html) and the train pictures on the cards and embeds them (id="fronts-b64", "cards-b64"),
// so that no visitor's phone has to.
//   node tools/bake_fronts.js [html]          after any change to the shape or the livery of a train
const fs = require('fs'), path = require('path'); const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright');
const T = process.env.THREE_DIR || path.join(process.cwd(), 'node_modules/three'), html = path.resolve(process.argv[2] || path.join(__dirname, '../index.html'));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await b.newPage({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 2 });
  await pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', r => r.fulfill({ path: path.join(T, r.request().url().split('three@0.160.0/')[1]), contentType: 'application/javascript' }));
  await pg.goto('file://' + html + '?debug&paint'); await pg.waitForFunction(() => window.__sim, null, { timeout: 90000 });
  const out = await pg.evaluate(() => {
    const S = __sim, o = {}, mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return { image: c, userData: {} }; };
    for (const type in S.leadSkinCache) { const m = mk(512, 1024), d = mk(256, 512), mi = m.image, di = d.image; for (const _ of S.paintLead(type, m, d)); o[type] = [mi.toDataURL('image/webp', 0.93), di.toDataURL('image/png')]; }
    return o;
  });
  // the cards, with the fronts just painted
  await pg.waitForSelector('#overlay:not(.loading)', { timeout: 100000 }); const cards = await pg.evaluate(() => { const S = __sim, o = {}; S.gov.st.x = 0; S.renderer.setPixelRatio(2); window.__noRaf = true; for (const t of S.TYPE_ORDER) { S.renderer.shadowMap.needsUpdate = true; o[t] = S.renderThumbs(t, 'image/webp'); } return o; });
  await b.close(); let s = fs.readFileSync(html, 'utf8'); const re = /(<script type="application\/json" id="fronts-b64">)[^<]*(<\/script>)/; if (!re.test(s)) throw new Error('no fronts-b64 tag');
  s = s.replace(/(<script type="application\/json" id="cards-b64">)[^<]*(<\/script>)/, (m, a, z) => a + JSON.stringify(cards) + z).replace(re, (m, a, z) => a + JSON.stringify(out) + z); fs.writeFileSync(html, s);
  console.log('cards', Math.round(JSON.stringify(cards).length / 1024) + ' KB'); for (const k in out) console.log(k, out[k].map(u => Math.round(u.length / 1024) + ' KB').join(' + ')); 
})();
