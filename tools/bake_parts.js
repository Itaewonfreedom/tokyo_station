// Bakes the under-floor / wheel / air-conditioner crops of the photo sheets
// into the one small sheet embedded in index.html (id="parts-b64").
//   node tools/bake_parts.js   (needs playwright; textures/*.png are the sources)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const R = path.join(__dirname, '..'), html = path.join(R, 'index.html');
const SRC = {
  louvre: ['k', 45, 810, 104, 76], hatch: ['k', 167, 809, 134, 78], relay: ['k', 320, 800, 70, 90], door1: ['k', 401, 799, 90, 91],
  door2: ['k', 503, 799, 96, 91], grilleV: ['k', 17, 901, 150, 70], louvre2: ['k', 184, 901, 116, 70], tray: ['k', 403, 910, 131, 92],
  door3: ['k', 546, 910, 54, 92], coils: ['k', 17, 985, 85, 93], slots: ['k', 117, 985, 153, 92], breaker: ['k', 282, 985, 47, 92],
  louvre3: ['k', 350, 1019, 116, 57], mesh: ['k', 479, 1019, 121, 57],
  wheel: ['k', 1319, 816, 83, 86], wheel2: ['k', 968, 918, 84, 86],
  tank: ['e', 1140, 517, 144, 44], box1: ['e', 1089, 613, 66, 102], box2: ['e', 1165, 613, 86, 102], box3: ['e', 1215, 733, 140, 122],
  fans: ['e', 1088, 803, 134, 46], fan6: ['e', 1093, 862, 126, 72],
  acFans: ['k', 662, 658, 168, 132], acPanel: ['k', 832, 662, 230, 128], acE: ['e', 470, 660, 145, 180],
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const u = f => 'data:image/png;base64,' + fs.readFileSync(path.join(R, 'textures', f)).toString('base64');
  const out = await p.evaluate(async ({ SRC, k, e }) => {
    const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; }), im = { k: await load(k), e: await load(e) };
    const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#6a6c70'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, 70, 70);
    let s = 77; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 160; i++) { const X = rnd() * 64, Y = rnd() * 64, r = 6 + rnd() * 14, q = g.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, `rgba(60,52,44,${rnd() * 0.07})`); q.addColorStop(1, 'rgba(60,52,44,0)'); g.fillStyle = q; g.fillRect(0, 0, 68, 68); }
    let x = 72, y = 0, sh = 0; const rect = {};
    for (const n of Object.keys(SRC).sort((a, b) => SRC[b][4] - SRC[a][4])) {
      const [key, sx, sy, w, h] = SRC[n];
      if (x + w + 4 > W) { x = 0; y += sh + 4; sh = 0; }
      g.drawImage(im[key], sx, sy, w, h, x, y, w, h); rect[n] = [x, y, w, h];
      // the sheets were shot very dark: lift the under-floor pieces to a real painted grey
      const lift = n.startsWith('ac') ? 1.12 : 1.75, id = g.getImageData(x, y, w, h), d = id.data;
      for (let i = 0; i < d.length; i += 4) for (let q = 0; q < 3; q++) d[i + q] = Math.min(255, 255 * Math.pow(d[i + q] / 255, 0.92) * lift);
      g.putImageData(id, x, y); x += w + 4; sh = Math.max(sh, h);
    }
    return { url: c.toDataURL('image/jpeg', 0.86), rect, used: y + sh };
  }, { SRC, k: u('keihin_atlas.png'), e: u('e235_atlas.png') });
  await b.close();
  let s = fs.readFileSync(html, 'utf8'); const re = /(<script type="text\/plain" id="parts-b64">)[^<]*(<\/script>)/;
  if (!re.test(s)) throw new Error('no parts-b64 tag'); s = s.replace(re, (m, a, z) => a + out.url + z);
  s = s.replace(/const PART_PX = \{.*\};/, () => 'const PART_PX = ' + JSON.stringify(out.rect) + ';'); fs.writeFileSync(html, s);
  console.log('used rows', out.used, 'bytes', out.url.length, JSON.stringify(out.rect));
})();
