// paint at arm's length: the side of each train in service, from 3.5 m and from 0.7 m
const img = {}, log = {}; S.run(4, 20); const T3 = S.THREE;
for (const ty of globalThis.TYPES || ['yamanote', 'keihin', 'tohoku', 'komachi', 'tokaido', 'kagayaki', 'yamabiko', 'ueno']) {
  const g = S.buildTrain(ty, true); g.group.position.set(0, 60, -900); S.layoutStraight(g); S.scene.add(g.group); g.group.visible = true; g.group.updateMatrixWorld(true);
  const c = g.cars[2], p = new T3.Vector3(); c.getWorldPosition(p); S.scene.fog.near = 5000; S.scene.fog.far = 9000; S.sun.target.position.copy(p); S.sun.position.copy(p).add(new T3.Vector3(-150, 180, 90)); S.sun.target.updateMatrixWorld(); S.skyGroup.position.set(p.x, p.y, p.z);
  const L = 10; cam([p.x - 6.2, p.y + 2.6, p.z + L * .62], [p.x - 1.5, p.y + 2.5, p.z + L * .35], 46); S.renderer.shadowMap.needsUpdate = true; img[ty] = shot(.92); cam([p.x - 2.35, p.y + 2.75, p.z + 8.6], [p.x - 1.5, p.y + 2.6, p.z + 5.6], 56); img[ty + 'X'] = shot(.92); S.scene.remove(g.group);
}
return { img, log };
