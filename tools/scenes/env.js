// the views people actually see: directed shots, platforms, streets, air, dusk, night
const img = {}, log = {};
const so = z => 160 - 0.0625 * z;
const P = S.PLATFORMS, y = 8.5 + 1.62;
const pick = globalThis.PICK || ['auto1', 'auto2', 'plat', 'platend', 'plaza', 'street', 'air', 'yaesu', 'dusk', 'night'];
const V = {
  plat: () => { const p = P[3], z = p.off + 20; return [[S.platX(p, z + 22) + 1.2, y + 1.6, z + 22], [S.platX(p, z - 20) - 0.6, y + 1.1, z - 20], 58]; },
  platend: () => { const p = P[4], z = p.off + p.len / 2; return [[S.platX(p, z) + 9, y + 3.4, z + 20], [S.platX(p, z - 14), y, z - 14], 45]; },
  plaza: () => [[-128, 1.7, 4], [-75, 13, -6], 62],
  street: () => [[-213 + 4, 1.7, 40], [-215, 7, -60], 60],
  air: () => [[-250, 150, 230], [-20, 5, 20], 48],
  yaesu: () => [[so(60) + 6, 3, 130], [so(60) - 50, 14, 30], 62],
  dusk: () => V.platend(), night: () => V.plat(),
};
for (const k of pick) {
  S.setTod(k === 'dusk' ? 1 : k === 'night' ? 2 : 0);
  if (k.startsWith('auto')) { S.rig.manual = false; S.run(k === 'auto1' ? 14 : 26, 20); img[k] = shot(.92); continue; }
  if (k === 'dusk' || k === 'night') S.run(3, 20);
  settle(...V[k]()); img[k] = shot(.92);
}
return { img, log };
