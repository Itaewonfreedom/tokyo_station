// each vehicle kind close up, front and back, by day; one at night
const img = {}, log = {}; S.run(5, 20);
const at = (v, side, back, dist, h) => { const f = [Math.sin(v.yaw), Math.cos(v.yaw)], r = [f[1], -f[0]], k = back ? -1 : 1; cam([v.px + f[0] * dist * k + r[0] * dist * .62 * side, h, v.pz + f[1] * dist * k + r[1] * dist * .62 * side], [v.px, v.kind === 'bus' ? 1.5 : .75, v.pz], 40); S.traffic.update(0.001); S.updateSunShadow(); };
for (const k of ['car', 'taxi', 'van', 'bus']) { const v = S.traffic.cars.filter(c => c.kind === k && c.mode === 'grid')[2] || S.traffic.cars.filter(c => c.kind === k)[0]; if (!v) continue; const d = k === 'bus' ? 10 : 4.8; at(v, 1, false, d, 1.6); img[k] = shot(.92); at(v, -1, true, d, 1.7); img[k + 'B'] = shot(.92); }
S.setTod(2); S.run(1, 20); { const v = S.traffic.cars.filter(c => c.kind === 'taxi' && c.mode === 'grid')[2]; at(v, 1, false, 7, 1.6); img.night = shot(.92); }
return { img, log };
