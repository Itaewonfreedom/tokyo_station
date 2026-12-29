// late afternoon: towards the sun, away from it, on the platforms, from the air
const img = {}, log = {}; S.run(16, 20); const P = S.PLATFORMS, p3 = P[3], z3 = p3.off + p3.len / 2;
const V = { plaza: [[-128, 1.7, 4], [-75, 13, -6], 62], west: [[-75, 2.2, 20], [-160, 16, 80], 62], air: [[-250, 150, 230], [-20, 5, 20], 48], airw: [[230, 130, -160], [0, 10, 20], 52], plat: [[S.platX(p3, z3) + 9, 13.5, z3 + 20], [S.platX(p3, z3 - 20), 10, z3 - 20], 50], yaesu: [[163, 3, 130], [105, 14, 30], 62] };
for (const k of globalThis.PICK || Object.keys(V)) { S.setTod(globalThis.TOD ?? 1); S.run(1, 20); settle(...V[k]); S.updateSunShadow(); img[k] = shot(.92); }
return { img, log };
