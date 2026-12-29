// Renders what the page sounds like, faster than real time, into a WAV file.
//   node tools/listen.js out.wav [html] [seconds] [type] [scene: platform | track | cab | plaza]
// A train of that type arrives, opens its doors, rings the bell and leaves; the camera stands still.
const path = require('path'), fs = require('fs'); const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright');
const T = process.env.THREE_DIR || path.join(process.cwd(), 'node_modules/three'); const [,, out = 'out.wav', html = path.join(__dirname, '../index.html'), secs = '50', type = 'yamanote', where = 'platform'] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const pg = await b.newPage({ viewport: { width: 96, height: 54 } }); const errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
  await pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', r => r.fulfill({ path: path.join(T, r.request().url().split('three@0.160.0/')[1]), contentType: 'application/javascript' }));
  await pg.addInitScript(n => { let s = 4321; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; localStorage.setItem('tokyoStation.prefs', JSON.stringify({ quality: 'low', sound: true, vol: 0.8 })); window.__audioCtx = new OfflineAudioContext(2, 32000 * n, 32000); }, +secs);
  await pg.goto('file://' + path.resolve(html) + '?debug'); await pg.waitForSelector('#overlay:not(.loading)', { timeout: 90000 }); await pg.waitForTimeout(300);
  const r = await pg.evaluate(async ([type, where, n]) => {
    const S = window.__sim, ctx = window.__audioCtx, raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; document.getElementById('overlay').click(); await new Promise(r => setTimeout(r, 1500)); S.sound.setOn(true); await new Promise(r => setTimeout(r, 1500)); void raf;
    S.run(2, 20); S.selectType(type); let t = S.rig.train; for (let i = 0; i < 4000 && !(t && t.typeKey === type && t.state === 'enter' && t.sStop - t.sHead < 330); i++) { S.simulate ? 0 : 0; S.run(0.25, 20); t = S.trains.find(q => q.typeKey === type && q.state === 'enter' && q.sStop - q.sHead < 330) || t; }
    S.rig.train = t; S.sound.setFocus(t); S.rig.manual = true; const p = S.PLATFORMS[S.LINES[t.line].p], c = S.camera, z = p.off + 10, x = S.platX(p, z);
    const P = where === 'platform' ? [x + 0.5, 8.5 + 1.62 + 1.6, z] : where === 'track' ? [S.lineXAt(t.line, 260) + 7, 11, 260] : where === 'plaza' ? [-120, 1.7, 10] : null; const log = []; let last = '';
    for (let k = 1; k * 0.05 < n; k++) ctx.suspend(k * 0.05).then(() => { if (P) { c.position.set(...P); S.controls.target.set(P[0], P[1], P[2] - 20); c.lookAt(P[0], P[1], P[2] - 20); c.updateMatrixWorld(); } S.run(0.05, 20); if (t.state !== last) { last = t.state; log.push([+(k * 0.05).toFixed(1), last, +t.speed.toFixed(1)]); } if (t.state === 'dwell' && t.dwellT > 9 && t.boarding <= 0) { t.timer = 0; } ctx.resume(); });
    const B = await ctx.startRendering(), L = B.getChannelData(0), R = B.getChannelData(1), o = new Int16Array(L.length * 2); for (let i = 0; i < L.length; i++) { o[2 * i] = Math.max(-1, Math.min(1, L[i])) * 32767; o[2 * i + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; }
    const u = new Uint8Array(o.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return { b: btoa(s), log, stats: S.sound.stats() };
  }, [type, where, +secs]);
  const d = Buffer.from(r.b, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(32000, 24); h.writeUInt32LE(128000, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
  fs.writeFileSync(out, Buffer.concat([h, d])); console.log(JSON.stringify({ log: r.log, stats: r.stats, errs: errs.slice(0, 4) })); await b.close();
})();
