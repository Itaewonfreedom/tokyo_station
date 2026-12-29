// who costs what: triangles in the main and shadow pass, shader programs, textures, boot time marks
const log = {}; S.run(10, 20); const R = S.renderer;
R.render(S.scene, S.camera); log.all = [R.info.render.calls, R.info.render.triangles];
const sh = R.shadowMap.enabled; R.shadowMap.autoUpdate = false; R.render(S.scene, S.camera); log.noShadowPass = [R.info.render.calls, R.info.render.triangles]; R.shadowMap.autoUpdate = true; void sh;
const by = {}; const tri = o => { const g = o.geometry; if (!g) return 0; const n = (g.index ? g.index.count : g.attributes.position.count) / 3; return n * (o.isInstancedMesh ? o.count : 1); };
S.scene.traverseVisible(o => { if (!o.isMesh && !o.isInstancedMesh) return; const m = [].concat(o.material)[0]; const k = (o.isInstancedMesh ? 'I ' : 'M ') + (m.name || m.customProgramCacheKey().slice(0, 14) || m.type) + ' #' + (m.color ? m.color.getHexString() : '') + ' x' + (o.count || 1); by[k] = by[k] || { n: 0, tri: 0, cast: 0 }; by[k].n++; by[k].tri += tri(o); if (o.castShadow) by[k].cast += tri(o); });
log.top = Object.entries(by).sort((a, b) => b[1].tri - a[1].tri).slice(0, 34).map(([k, v]) => [k, v.n, Math.round(v.tri), Math.round(v.cast)]);
const pk = {}; for (const p of R.info.programs) { const n = p.name + '|' + p.cacheKey.length; pk[p.name] = (pk[p.name] || 0) + 1; void n; } log.progs = pk;
const tx = new Map(); S.scene.traverse(o => { for (const m of [].concat(o.material || [])) for (const k in m) { const t = m[k]; if (t && t.isTexture && t.image && t.image.width) tx.set(t.source.uuid, [k, t.image.width + 'x' + t.image.height, +(t.image.width * t.image.height * 4 * (t.generateMipmaps ? 1.333 : 1) / 1048576).toFixed(1)]); } });
const agg = {}; for (const [, v] of tx) { const k = v[0] + ' ' + v[1]; agg[k] = agg[k] || [0, 0]; agg[k][0]++; agg[k][1] = +(agg[k][1] + v[2]).toFixed(1); } log.tex = Object.entries(agg).sort((a, b) => b[1][1] - a[1][1]).slice(0, 26);
return { log };
