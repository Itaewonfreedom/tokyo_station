// is the train really in the picture? share of time per kind of take, over several minutes and trains
const log = {}, v = new S.THREE.Vector3(), M = new S.THREE.Matrix4(), by = {}; const types = globalThis.TYPES || [null]; const mins = globalThis.SECS || 240;
for (const ty of types) { if (ty) S.selectType(ty); S.rig.manual = false;
  for (let i = 0; i < mins * 10; i++) { S.run(0.1, 20); const c = S.cine.take; if (!c || c.away || S.rig.cur === 'cab') continue; const t = c.train; if (!t.group.visible) continue; S.camera.updateMatrixWorld(); M.multiplyMatrices(S.camera.projectionMatrix, S.camera.matrixWorldInverse);
    let ok = false, big = 0; t.cars.forEach((car, k) => { for (const o of [-9, 0, 9]) { v.set(0, 2.2, o).applyMatrix4(car.matrix); const d = v.distanceTo(S.camera.position); v.applyMatrix4(M); if (Math.abs(v.x) < .95 && Math.abs(v.y) < .95 && v.z < 1 && v.z > -1) { ok = true; big = Math.max(big, 3 / d / Math.tan(S.camera.fov * Math.PI / 360) / 2); } } });
    const b = by[c.kind] = by[c.kind] || { n: 0, seen: 0, big: 0, takes: new Set() }; b.n++; b.takes.add(c); if (ok) { b.seen++; b.big += big; } } }
for (const k in by) log[k] = by[k].takes.size + ' takes, in picture ' + Math.round(100 * by[k].seen / by[k].n) + '%, height ' + (by[k].big / Math.max(1, by[k].seen)).toFixed(2);
return { log };
