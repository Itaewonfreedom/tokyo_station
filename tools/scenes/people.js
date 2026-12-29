// figures close up: on a platform, at a door, on the plaza
const img = {}, log = {}; S.run(8, 20);
const ps = S.crowd.people; log.n = ps.length;
const near = (f) => ps.filter(f)[0];
const shotAt = (k, p, dx, dz) => { cam([p.x + dx, p.y + 1.5, p.z + dz], [p.x, p.y + 1.0, p.z], 40); S.run(0.05, 20); cam([p.x + dx, p.y + 1.5, p.z + dz], [p.x, p.y + 1.0, p.z], 40); S.updateSunShadow(); img[k] = shot(.92); };
const w = near(p => p.amp > 0.8 && p.y > 9) || ps[0]; shotAt('walk', w, 1.6, 3.4);
const q = near(p => p.board && p.amp < 0.2 && p.y > 9) || ps[1]; shotAt('queue', q, 2.2, -4);
const c = S.traffic.peds.filter(p => p.mode === 'plaza')[3]; const pp = { x: c.lx, y: 0.08, z: c.lz };
cam([-100, 1.7, 14], [-80, 2, -4], 50); S.run(0.1, 20); cam([-100, 1.7, 14], [-80, 2, -4], 50); S.updateSunShadow(); img.plaza = shot(.92); void pp;
return { img, log };
