// NaN, infinite or absurdly bright (> 14) pixels in the linear HDR picture, multisampled as in the app: each one becomes a flash once bloom spreads it.
// (At dusk the low sun mirrored in office glass is reported too: that one is real, and bloom is off by then.)
// The directed camera flies the film; every bad pixel is named by hiding halves of the scene. PART = [from, to) of the times of day, SEED offsets the film.
const log = { shots: 0, bad: [] }, W = 960, H2 = 540, rt = new T.WebGLRenderTarget(W, H2, { type: T.HalfFloatType, samples: 4 }), b = new Uint16Array(W * H2 * 4), one = new Uint16Array(4), D = T.DataUtils.fromHalfFloat;
const draw = () => { S.renderer.setRenderTarget(rt); S.renderer.render(S.scene, S.camera); };
const isBad = h => (h & 0x7c00) === 0x7c00 || (h < 0x8000 ? h >= 0x4b00 : h > 0x8c00);
for (const tod of globalThis.TODS || [0, 1, 2]) { S.setTod(tod); S.rig.manual = false; S.run(3 + (globalThis.SEED || 0), 15);
  for (let f = 0; f < (globalThis.N || 24); f++) { S.run(2.7, 15); S.updateSunShadow(); draw(); S.renderer.readRenderTargetPixels(rt, 0, 0, W, H2, b); S.renderer.setRenderTarget(null); log.shots++;
    let p = null, n = 0, m = 0; for (let i = 0; i < W * H2; i++) for (let k = 0; k < 3; k++) if (isBad(b[i * 4 + k])) { n++; if (!p || b[i * 4 + k] > m) { p = [i % W, i / W | 0, k]; m = b[i * 4 + k]; } }
    if (!p) continue;
    const bad = () => { draw(); S.renderer.readRenderTargetPixels(rt, p[0], p[1], 1, 1, one); S.renderer.setRenderTarget(null); return isBad(one[p[2]]); };
    let set = []; S.scene.traverseVisible(o => { if (o.isMesh || o.isPoints || o.isSprite) set.push(o); });
    while (set.length > 1) { const h = set.slice(0, set.length >> 1), was = h.map(o => o.visible); h.forEach(o => o.visible = false); const v = bad(); h.forEach((o, i) => o.visible = was[i]); set = v ? set.slice(set.length >> 1) : h; }
    const o = set[0], q = [].concat(o.material)[0]; log.bad.push([tod, S.rig.cur, n, D(m), p[0], H2 - 1 - p[1], q.type, q.customProgramCacheKey().slice(0, 30), q.color ? q.color.getHexString() : '', o.geometry.type, o.count || 0]); if (log.bad.length > 10) return { img: {}, log };
  } }
return { img: {}, log };
