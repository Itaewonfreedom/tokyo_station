// the office blocks: street level, across the plaza, from the air, by day and night
const img = {}, log = {}; S.run(4, 20);
const V = { street: [[-209, 1.7, 160], [-215, 6, 60], 60], naka: [[-160, 1.7, 98], [-215, 14, 97], 60], yaesu: [[163, 3, 130], [105, 24, 30], 66], air: [[-330, 190, 260], [-40, 0, -10], 45], plaza: [[-78, 2, 30], [-150, 40, 60], 66], far: [[240, 70, 330], [60, 60, 0], 50], shop: [[-206, 1.7, 118], [-222, 2.6, 108], 60], wall: [[-120, 26, 150], [-178, 40, 120], 50] };
for (const [n, tod] of globalThis.G || Object.keys(V).map(k => [k, 0])) { S.setTod(tod); S.run(1, 20); settle(...V[n]); S.updateSunShadow(); img[n + tod] = shot(.92); }
log.stats = stats(); return { img, log };
