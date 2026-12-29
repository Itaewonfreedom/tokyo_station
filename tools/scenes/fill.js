// how long one picture takes in the software renderer (relative cost of the shaders, not a frame rate): fixed views, median of 7
const log = {}; S.run(6, 20); const gl = S.renderer.getContext(), px = new Uint8Array(4);
const time = () => { const a = []; for (let i = 0; i < 7; i++) { const t = performance.now(); S.renderer.render(S.scene, S.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); a.push(performance.now() - t); } return Math.round(a.sort((x, y) => x - y)[3]); };
const V = { street: [[-137, 1.7, 175], [-137, 3, 60], 60], plaza: [[-125, 1.7, 20], [-70, 12, -10], 62], platform: [[S.platX(S.PLATFORMS[2], 40) + 1.2, 11.7, 40], [S.platX(S.PLATFORMS[2], 0), 11.2, 0], 60], air: [[-260, 150, 160], [0, 10, 0], 50], yard: [[-20, 24, 330], [0, 9, 200], 50] };
for (const k in V) { settle(...V[k]); log[k] = time(); }
// the side of a train filling the picture
const T3 = S.THREE; for (const ty of ['yamanote', 'tokaido']) { const g = S.buildTrain(ty, true); g.group.position.set(0, 60, -900); S.layoutStraight(g); S.scene.add(g.group); g.group.visible = true; g.group.updateMatrixWorld(true); void T3; cam([-6, 62.6, -930], [0, 62.4, -933], 60); log['side_' + ty] = time(); S.scene.remove(g.group); }
return { log };
