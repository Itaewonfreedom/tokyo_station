// what a frame costs, from the views people actually use
const log = {};
S.run(10, 20);
const tm = (f, n) => { const t0 = performance.now(); for (let i = 0; i < n; i++) f(); return +((performance.now() - t0) / n).toFixed(2); };
log.simMs = tm(() => S.run(1 / 30, 30), 60);
log.auto = stats();
const so = z => 160 - 0.0625 * z;
cam([-213 + 4, 1.7, 40], [-215, 6, -60], 60); S.run(0.2, 20); cam([-213 + 4, 1.7, 40], [-215, 6, -60], 60); log.street = stats();
cam([-300, 260, 300], [0, 0, 0], 50); S.run(0.2, 20); cam([-300, 260, 300], [0, 0, 0], 50); log.air = stats();
return { log };
