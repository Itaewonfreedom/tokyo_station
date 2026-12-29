// a line-up on the plaza: standing and walking, front and back, near and far; then a crowded platform
const img = {}, log = {}; S.run(8, 20); const F = S.makePeople(40, S.scene); let sd = 7; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
const looks = Array.from({ length: 24 }, () => S.makeLook(0.2, r)), draw = (yaw, amp, x0) => { F.begin(); looks.slice(0, 12).forEach((L, i) => F.put(x0 + (i % 6) * 0.95, 0.09, 4 + (i / 6 | 0) * 1.7, yaw + (i % 3 - 1) * 0.35, i * 1.1, amp, L)); F.end(); };
const V = [[-111.6, 1.55, -0.6], [-111.6, 0.95, 5], 46]; cam(...V); draw(Math.PI, 0, -114); S.updateSunShadow(); img.front = shot(.92); draw(Math.PI, 1, -114); img.walk = shot(.92); draw(0.4, 1, -114); img.back = shot(.92);
cam([-113.2, 1.62, 2.6], [-113.05, 1.5, 4], 34); draw(Math.PI, 0, -114); img.face = shot(.92); F.begin(); F.end();
log.tris = [F.near.geometry.index.count / 3, F.far.geometry.index.count / 3];
const P = S.PLATFORMS[2], z = P.off + 12, v = [[S.platX(P, z) + 1.6, 8.5 + 1.62 + 1.6, z], [S.platX(P, z - 14), 8.5 + 1.62 + 1.2, z - 14], 54]; settle(...v); img.plat = shot(.92);
return { img, log };
