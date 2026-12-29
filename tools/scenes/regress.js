// 180 s of simulated service: does the station still work?
//  - passengers stay on their own deck (or on a stair, or stepping through a door)
//  - boarding finishes, every line gets trains in AND out, nobody overlaps on a line
//  - street vehicles keep moving and don't sit inside one another
const log = { off: 0, offEx: [], boardedOK: 0, boardLeft: 0, dep: {}, arr: {}, overlap: 0, carClash: 0, nan: 0 };
const was = new Map(), T0 = S.now, dist = new Map();
for (const c of S.traffic.cars) dist.set(c, 0);
for (let k = 0; k < 360; k++) {
  S.run(0.5, 20);
  for (const p of S.crowd.people) {
    if (p.delay > 0 && p.i === 1) continue;
    const cx = S.platX(p.pl, p.z), h = 2.6 * S.platTaper(p.pl, p.z);
    if (!isFinite(p.x + p.y + p.z)) log.nan++;
    if (Math.abs(p.x - cx) > h + 0.35 && !p.inside && !(p.i === 1 && p.sink)) { log.off++; if (log.offEx.length < 4) log.offEx.push([S.PLATFORMS.indexOf(p.pl), +(p.x - cx).toFixed(2), +h.toFixed(2), +p.z.toFixed(0)]); }
  }
  for (const t of S.trains) {
    const o = was.get(t); if (o !== t.state) { if (t.state === 'dwell') log.arr[t.line] = (log.arr[t.line] || 0) + 1; if (o === 'dwell') { log.dep[t.line] = (log.dep[t.line] || 0) + 1; if (t.boarding > 0) log.boardLeft += t.boarding; else log.boardedOK++; } was.set(t, t.state); }
    if (!isFinite(t.sHead)) log.nan++;
  }
  const vis = S.trains.filter(t => t.group.visible);
  for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) if (vis[i].line === vis[j].line && vis[i].dir === vis[j].dir) { const a = vis[i], b = vis[j], f = a.sHead > b.sHead ? a : b, r = f === a ? b : a; if (f.sHead - f.len < r.sHead) log.overlap++; }
  if (k % 10 === 0) { const c = S.traffic.cars; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) if (c[i].init && c[j].init && Math.abs(c[i].py - c[j].py) < 3 && Math.hypot(c[i].px - c[j].px, c[i].pz - c[j].pz) < 1.2) log.carClash++; }
}
log.states = S.trains.map(t => t.typeKey[0] + t.typeKey[1] + ':' + t.line + ':' + t.state).join(' ');
return { log };
