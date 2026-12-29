// every train type at its platform: nose three-quarter, side close-up, roof
const img = {}, log = {};
S.run(2, 20);
const types = (typeof TYPES !== 'undefined') ? TYPES : ['yamanote', 'keihin', 'chuo', 'ueno', 'tokaido', 'tohoku'];
for (const ty of types) {
  const t = S.trains.find(x => x.typeKey === ty);
  if (!t) { log[ty] = 'missing'; continue; }
  for (const o of S.trains) { o.group.visible = o === t; if (o !== t) { o.state = 'wait'; o.timer = 1e9; } }
  t.state = 'dwell'; t.timer = 1e9; t.speed = 0; t.sHead = t.sStop; S.setTravel(t, true); S.placeCars(t);
  const c = t.cars[0], L = t.carLens[0];
  const at = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(c.matrix).toArray();
  // local frame: the nose is at +z or -z of car 0
  const m0 = new T.Vector3(0, 0, 0).applyMatrix4(t.cars[0].matrix), m1 = new T.Vector3(0, 0, 0).applyMatrix4(t.cars[1].matrix);
  const fwd = m0.clone().sub(m1).normalize(), side = new T.Vector3(-fwd.z, 0, fwd.x), up = new T.Vector3(0, 1, 0);
  const P = (f, s, u) => m0.clone().addScaledVector(fwd, f).addScaledVector(side, s).addScaledVector(up, u).toArray();
  const s = (typeof SIDE !== 'undefined') ? SIDE : 1;
  // hide the canopies so the train itself can be judged
  cam(P(L / 2 + 13, s * 7, 3.0), P(L / 2 - 4, 0, 1.9), 34); S.run(0.05, 20); cam(P(L / 2 + 13, s * 7, 3.0), P(L / 2 - 4, 0, 1.9), 34); img[ty + '_nose'] = shot();
  cam(P(L / 2 + 16, 0, 2.2), P(L / 2, 0, 1.9), 22); img[ty + '_front'] = shot();
  cam(P(-L * 0.6, s * 9, 2.4), P(-L, 0, 1.8), 48); img[ty + '_side'] = shot();
  cam(P(-L * 0.4, s * 6, 7.5), P(-L * 1.2, 0, 2.6), 45); img[ty + '_roof'] = shot();
}
return { img, log };
