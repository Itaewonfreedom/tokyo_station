// GL draw calls per frame of the REAL loop (animate), shadow pass and bloom included, by day and at night
const log = {}, gl = S.renderer.getContext(); let n = 0;
for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const o = gl[f].bind(gl); gl[f] = (...a) => { n++; return o(...a); }; }
window.__noRaf = false; S.renderer.render(S.scene, S.camera);
let loops = 0; { const o = S.renderer.shadowMap.render.bind(S.renderer.shadowMap); let last = -1; S.renderer.shadowMap.render = (...a) => { if (S.now !== last) { last = S.now; loops++; } return o(...a); }; }       // one count per simulated step drawn
const run = async ms => { const f0 = loops, n0 = n; await new Promise(r => setTimeout(r, ms)); return [loops - f0, n - n0]; };
log.keys = Object.keys(S).includes('animate');
if (S.animate) for (const t of [0, 2]) { S.setTod(t); cam([-128, 1.7, 4], [-75, 13, -6], 62); S.animate(); await run(3000); const [f, d] = await run(6000); log[t ? 'night' : 'day'] = { draws: d, frames: f, perFrame: +(d / f).toFixed(0) }; }
return { img: {}, log };
