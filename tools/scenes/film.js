// what the film crew does with a minute or two: a frame every STEP seconds, the takes, and the cost of planning them
const img = {}, log = { cuts: [] }, N = globalThis.N || 25, STEP = globalThis.STEP || 2.5; S.setTod(globalThis.TOD || 0);
if (globalThis.TYPE) S.selectType(globalThis.TYPE); S.rig.manual = false; S.rig.free = false; S.run(globalThis.SKIP || 4, 30); let last = null, worst = 0, sum = 0, n = 0;
for (let i = 0; i < N; i++) {
  for (let k = 0; k < STEP * 30; k++) { const t0 = performance.now(); S.run(1 / 30, 30); const d = performance.now() - t0; worst = Math.max(worst, d); sum += d; n++; const c = S.cine.take; if (c !== last) { log.cuts.push([+S.now.toFixed(1), c ? c.kind : '-', c ? c.where : '', S.rig.train ? S.rig.train.typeKey : ''].join(' ')); last = c; } }
  S.updateSunShadow(); img[String(i).padStart(2, '0')] = shot(.8);
}
log.worst = +worst.toFixed(1); log.mean = +(sum / n).toFixed(2); return { img, log };
