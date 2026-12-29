// the brick station and its forecourt, near and far, day and night
const img = {}, log = {}; S.run(4, 20);
const V = { wall: [[-92, 3, 30], [-76, 6, 18], 50], plaza: [[-128, 1.7, 4], [-75, 13, -6], 62], dome: [[-150, 14, -118], [-72, 16, -92], 46], yaesu: [[163, 3, 130], [105, 14, 30], 62], kitte: [[-190, 20, 150], [-120, 18, 110], 60], tree: [[-128, 1.8, -40], [-150, 3, -70], 55] };
for (const k of globalThis.PICK || Object.keys(V)) { const n = k.endsWith('_n'), v = V[n ? k.slice(0, -2) : k]; S.setTod(n ? 2 : 0); if (n) S.run(2, 20); settle(...v); S.updateSunShadow(); img[k] = shot(.92); }
return { img, log };
