// a train whose bogies show but whose bodies do not: per sample, hide the bodies of each nearby train; if the picture stays the same while hiding the bogies changes it, something is wrong
const img = {}, log = { n: 0, tested: 0, bad: [] }; const R = S.renderer, gl = R.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
for (let i = 0; i < (globalThis.SEED || 0) * 37; i++) Math.random();
S.selectType(globalThis.TYPE || 'komachi'); S.rig.manual = false; S.rig.free = false; S.run(4, 30); R.shadowMap.autoUpdate = false;
const grab = () => { R.render(S.scene, S.camera); const a = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; }, diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 30) n++; return n; };
const T0 = performance.now(); const fr = new S.THREE.Frustum(), M = new S.THREE.Matrix4();
while (performance.now() - T0 < (globalThis.SECS || 55) * 1000 && log.bad.length < 3) {
  S.run(.7, 20); log.n++; const c = S.camera; c.updateMatrixWorld(); fr.setFromProjectionMatrix(M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse));
  const near = S.trains.filter(t => t.group.visible && t.cars.some(q => q.position.distanceTo(c.position) < 60 && fr.containsPoint(q.position)));
  if (!near.length) continue; let base = null;
  for (const t of near) for (let k = 0; k + 1 < t.instanced.length; k += 3) { const body = t.instanced[k], gear = t.instanced[k + 1]; base = base || grab(); gear.visible = false; const g = diff(base, grab()); gear.visible = true; if (g < 25) continue; body.visible = false; const b = diff(base, grab()); body.visible = true; log.tested++;
    if (b < g * .5) { const m = body.instanceMatrix.array, e = gear.instanceMatrix.array; log.bad.push({ t: +S.now.toFixed(1), take: S.cine.take && S.cine.take.kind, type: t.typeKey, line: t.line, state: t.state, g, b, cab: t.cabCar, lod: gear.geometry === gear.userData.lod[1], cut: S.cutU.uCutK.value, body: [m[0], m[5], m[12], m[13], m[14]].map(v => +v.toFixed(2)), gear: [e[0], e[5], e[12], e[13], e[14]].map(v => +v.toFixed(2)), car0: t.cars[0].position.toArray().map(v => +v.toFixed(1)), occ: [].concat(body.material).map(q => q.defines && 'OCCLUDER' in q.defines), bs: [body.boundingSphere.radius, gear.boundingSphere.radius].map(v => +v.toFixed(1)), frustumCulled: body.frustumCulled }); img['bad' + log.bad.length] = R.domElement.toDataURL('image/jpeg', .9); R.render(S.scene, c); img['bad' + log.bad.length] = R.domElement.toDataURL('image/jpeg', .9); } }
}
return { img, log };
