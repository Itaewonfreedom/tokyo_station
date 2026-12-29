// Each train alone on plain ground in daylight, like a catalogue photo.
//   globals set by a wrapper: TYPES (array), VIEWS (array of names)
const img = {}, log = {};
S.run(1, 20);
const types = globalThis.TYPES || ['yamanote', 'keihin', 'chuo', 'ueno', 'tokaido', 'hikari', 'tohoku', 'komachi', 'tsubasa', 'kagayaki', 'yamabiko'];
const views = globalThis.VIEWS || ['q', 'front', 'side', 'bogie', 'roof'];
const gnd = new T.Mesh(new T.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x8c8a85, roughness: 1 }));
gnd.position.y = 8.5 + 0.36; gnd.receiveShadow = true; S.scene.add(gnd);
const rail = new T.MeshStandardMaterial({ color: 0x9a938c, roughness: 0.4, metalness: 0.8 });
const keep = new Set([gnd]);
S.scene.children.forEach(o => { let l = o.isLight; o.traverse(q => { if (q.isLight) l = true; }); if (l || (o.children[0] && o.children[0].material && o.children[0].material.side === T.BackSide)) keep.add(o); });
for (const ty of types) {
  const t = S.buildTrain(ty, true); S.scene.add(t.group); t.group.visible = true; S.layoutStraight(t); S.setTravel(t, true);
  t.group.position.set(0, 8.5, -t.carLens[0] / 2); t.group.updateMatrixWorld(true);
  const vis = S.scene.children.map(o => o.visible);
  S.scene.children.forEach(o => { o.visible = keep.has(o) || o === t.group; }); t.group.visible = true;
  const rails = [-0.5335, 0.5335].map(x => { const m = new T.Mesh(new T.BoxGeometry(0.07, 0.17, 400), rail); m.position.set(x, 8.5 + 0.445, -120); m.receiveShadow = true; S.scene.add(m); return m; });
  const y = 8.5, L = t.carLens[0], shk = L > 24;
  const V = {
    photo: [[(ty === 'kagayaki' || ty === 'yamabiko' ? -1 : 1) * 17, y + 6.5, 105], [(ty === 'kagayaki' || ty === 'yamabiko' ? -1 : 1) * 1.6, y + 1.8, 0], 4.6],
    prof: [[30, y + 2.4, 0], [0, y + 2.4, 0], shk ? 27 : 22],
    q: [[7.2, y + 2.6, shk ? 13 : 10], [0, y + 2.1, shk ? -7 : -3.5], shk ? 40 : 34],
    front: [[0, y + 2.4, 13], [0, y + 2.25, 0], 21],
    side: [[-13, y + 2.5, -L * 1.5], [0, y + 2.2, -L * 1.5], 74],
    bogie: [[5.2, y + 1.6, -L - 1.5], [1.2, y + 1.35, -L - 5.5], 42],
    roof: [[6.5, y + 9.5, -L * 1.0], [0, y + 3.6, -L * 1.9], 45],
    top: [[0.01, y + 24, -6], [0, y, -7], 40],
    door: [[4.0, y + 2.6, -L * 1.62], [1.4, y + 2.6, -L * 1.62], 40],
    tail: [[-6.5, y + 2.4, -t.len - 9], [0, y + 2.1, -t.len + 4], 36],
  };
  const lit = q => q[0][0] > 1 ? [[-q[0][0], ...q[0].slice(1)], [-q[1][0], ...q[1].slice(1)], q[2]] : q;      // (the afternoon sun stands on the −x side)
  for (const v of views) { cam(...lit(V[v])); S.updateSunShadow(); img[ty + '_' + v] = shot(.92); }
  rails.forEach(m => S.scene.remove(m)); S.scene.remove(t.group); S.scene.children.forEach((o, i) => { if (i < vis.length) o.visible = vis[i]; });
}
return { img, log };
