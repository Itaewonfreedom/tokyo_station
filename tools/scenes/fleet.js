// the Shinkansen side of the station: every service at its platform once
const img = {}, log = { seen: {} };
const want = new Set(globalThis.TYPES || ['tohoku', 'tsubasa', 'yamabiko', 'kagayaki', 'tokaido', 'hikari']);
for (let k = 0; k < 400 && want.size; k++) {
  S.run(0.5, 10);
  for (const t of S.trains) if (want.has(t.typeKey) && t.state === 'dwell' && t.doorK > 0.9) {
    want.delete(t.typeKey); log.seen[t.typeKey] = +(S.now).toFixed(0);
    const s = t.platSideWorld, z = t.cars[0].position.z, x = t.cars[0].position.x, d = Math.sign(t.cars[0].position.z - t.cars[1].position.z), y = 8.5;
    settle([x - s * 7, y + 4.2, z + d * 30], [x, y + 2.2, z + d * 4], 34); img[t.typeKey] = shot(.9);
    const m = t.cars[t.cars.length - 3].position; settle([m.x + s * 4.6, y + 3.4, m.z + 14], [m.x + s * 1.2, y + 2.6, m.z - 6], 50); img[t.typeKey + '_door'] = shot(.9);
    if (t.unitCars.length > 1) { const c = t.cars[t.unitCars[0]].position, e = t.carLens[t.unitCars[0]] / 2; settle([c.x - s * 13, y + 4.4, c.z + d * (e + 5)], [c.x, y + 2, c.z + d * e], 46); img[t.typeKey + '_joint'] = shot(.9); }
  }
}
log.missing = [...want];
return { img, log };
