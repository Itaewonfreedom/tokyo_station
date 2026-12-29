// two surfaces in (nearly) the same plane fight over every pixel and blink: list overlapping faces that look the same way and lie
// less than GAP metres apart, in different colours or materials, biggest first. Every static mesh in the world, plus each instanced
// or moving geometry once in its own space. globalThis.ROOT = 'station' looks at the brick station only.
const T3 = S.THREE, GAP = globalThis.GAP || 0.013, MIN = globalThis.MIN || 0.02, res = new Map(), a = new T3.Vector3(), b = a.clone(), c = a.clone(), n = a.clone(), e1 = a.clone(), e2 = a.clone();
const colAt = (o, m, g, i) => { const k = g.attributes.color; return (m.customProgramCacheKey ? String(m.customProgramCacheKey()).replace(/\s+/g, ' ').slice(0, 10) : '') + '#' + (m.color ? m.color.getHexString() : '') + (k ? '/' + [0, 1, 2].map(q => (k.array[k.itemSize * i + q]).toFixed(2)).join() : ''); };
function scan(list, tag) {                       // list: [mesh, matrix]
  const planes = new Map();
  for (const [o, mat] of list) {
    const g = o.geometry, p = g.attributes.position, ix = g.index, tot = (ix ? ix.count : p.count) / 3, mats = [].concat(o.material), grp = g.groups.length ? g.groups : [{ start: 0, count: tot * 3, materialIndex: 0 }];
    if (tot > 400000) continue;
    for (const G of grp) { const m = mats[G.materialIndex || 0] || mats[0]; if (!m || m.transparent || m.visible === false || m.polygonOffset) continue;
      for (let i = G.start / 3; i < Math.min(tot, (G.start + G.count) / 3); i++) {
        const v = k => (ix ? ix.getX(i * 3 + k) : i * 3 + k); a.fromBufferAttribute(p, v(0)).applyMatrix4(mat); b.fromBufferAttribute(p, v(1)).applyMatrix4(mat); c.fromBufferAttribute(p, v(2)).applyMatrix4(mat);
        n.copy(e1.copy(b).sub(a)).cross(e2.copy(c).sub(a)); const ar = n.length() / 2; if (ar < MIN) continue; n.normalize(); if (n.y < -.5) continue;
        const d = n.dot(a), k = Math.round(n.x * 40) + ',' + Math.round(n.y * 40) + ',' + Math.round(n.z * 40) + ',' + Math.floor(d / GAP), q = [a.clone(), b.clone(), c.clone(), n.clone(), d, ar, colAt(o, m, g, v(0)), o]; (planes.get(k) || planes.set(k, []).get(k)).push(q);
      } }
  }
  const s = (u, v, p, nn) => e1.copy(v).sub(u).cross(e2.copy(p).sub(u)).dot(nn), ins = (p, t) => { const e = .004; return s(t[0], t[1], p, t[3]) > e && s(t[1], t[2], p, t[3]) > e && s(t[2], t[0], p, t[3]) > e; };
  const cen = new T3.Vector3(), cell = t => Math.floor(t.x / 12) + ',' + Math.floor(t.y / 12) + ',' + Math.floor(t.z / 12);
  for (const [k, L] of planes) { const kk = k.split(','), up = planes.get(kk.slice(0, 3).join() + ',' + (+kk[3] + 1)) || [], all = L.concat(up); if (all.length < 2 || all.length > 60000) continue;
    const grid = new Map(); for (const u of all) { const x0 = Math.floor(Math.min(u[0].x, u[1].x, u[2].x) / 12), x1 = Math.floor(Math.max(u[0].x, u[1].x, u[2].x) / 12), z0 = Math.floor(Math.min(u[0].z, u[1].z, u[2].z) / 12), z1 = Math.floor(Math.max(u[0].z, u[1].z, u[2].z) / 12); if ((x1 - x0 + 1) * (z1 - z0 + 1) > 4000) continue; for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const g = x + ',' + z; (grid.get(g) || grid.set(g, []).get(g)).push(u); } }
    for (const t of L) { cen.copy(t[0]).add(t[1]).add(t[2]).divideScalar(3); for (const u of grid.get(Math.floor(cen.x / 12) + ',' + Math.floor(cen.z / 12)) || []) { if (u === t || Math.abs(u[4] - t[4]) > GAP || u[6] === t[6] || !ins(cen, u)) continue; const key = tag + ' | ' + [t[6], u[6]].sort().join(' ~ ') + ' | gap ' + Math.abs(u[4] - t[4]).toFixed(3), r = res.get(key) || { n: 0, A: 0, at: cen.toArray().map(q => +q.toFixed(2)), nor: t[3].toArray().map(q => +q.toFixed(1)) }; r.n++; r.A += t[5]; res.set(key, r); break; } } }
}
const stat = [], own = new Map(), root = globalThis.ROOT ? S[ROOT] : S.scene, moving = new Set(S.trains.map(t => t.group)); S.scene.updateMatrixWorld(true);
const walk = (o, mv, inv) => { if (o.isMesh && o.geometry.attributes.position && o.geometry.attributes.normal) { if (o.isInstancedMesh) { if (!own.has(o.geometry)) own.set(o.geometry, [o, new T3.Matrix4()]); } else if (mv) { if (!own.has(o.geometry)) own.set(o.geometry, [o, new T3.Matrix4()]); } else stat.push([o, o.matrixWorld]); } for (const k of o.children) walk(k, mv || moving.has(k)); };
walk(root, false); scan(stat, 'world'); let i = 0; for (const v of own.values()) scan([v], 'part' + i++);
return { log: [...res].sort((x, y) => y[1].A - x[1].A).slice(0, globalThis.TOP || 60).map(([k, e]) => k + ' n' + e.n + ' A' + e.A.toFixed(1) + ' at ' + e.at + ' facing ' + e.nor) };
