// each vehicle kind close up in the street
const img = {}, log = {}; S.run(5, 20);
for (const k of ['car', 'taxi', 'van', 'bus']) {
  const v = S.traffic.cars.filter(c => c.kind === k && c.mode === 'grid')[2] || S.traffic.cars.filter(c => c.kind === k)[0]; if (!v) continue;
  const f = [Math.sin(v.yaw), Math.cos(v.yaw)], r = [f[1], -f[0]], d = k === 'bus' ? 11 : 5.2;
  cam([v.px + f[0] * d + r[0] * d * .6, 1.9, v.pz + f[1] * d + r[1] * d * .6], [v.px, 0.9, v.pz], 42); S.traffic.update(0.001); S.updateSunShadow(); img[k] = shot(.92);
}
return { img, log };
