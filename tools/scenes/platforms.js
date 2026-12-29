// standing on the platforms (a* conventional, s* Shinkansen, d* the platform doors), _n by night
const img = {}, log = {}; S.run(16, 20);
const P = S.PLATFORMS, eye = 1.62 + 1.6, base = p => 8.5 + (p.up ? 9.4 : 0);
const along = (i, dz, dx = 0.9, len = 26, h = eye) => { const p = P[i], z = p.off + dz; return [[S.platX(p, z) + dx, base(p) + h, z], [S.platX(p, z - len), base(p) + h - 0.4, z - len], 62]; };
const V = { a34: () => along(1, 40), a56: () => along(2, 30, -0.9), a78: () => along(3, 48), a12: () => along(0, 36), s14: () => along(7, 30), s20: () => along(5, 40, -0.9),
  d5: () => { const p = P[2], z = p.off + 6; return [[S.platX(p, z) + 1.6, base(p) + eye, z + 7], [S.platX(p, z) - 2.4, base(p) + 2.2, z - 2], 58]; }, up: () => { const p = P[4], z = p.off + 20; return [[S.platX(p, z), base(p) + eye, z], [S.platX(p, z - 12) + 1.5, base(p) + 6.2, z - 12], 66]; } };
for (const k of globalThis.PICK || Object.keys(V)) { const n = k.endsWith('_n'), v = V[n ? k.slice(0, -2) : k]; S.setTod(n ? 2 : 0); settle(...v()); S.updateSunShadow(); img[k] = shot(.92); }
log.people = S.crowd.people.length; log.stats = stats();
return { img, log };
