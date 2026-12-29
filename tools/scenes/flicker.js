// does the wall blink? The camera creeps along in sub-pixel steps; a well filtered picture then changes smoothly,
// a shimmering one jumps back and forth. Second difference per pixel over the frames: mean, and the share that jumps.
const img = {}, log = {}, R = S.renderer, gl = R.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, N = 10;
const V = globalThis.VIEWS || { plaza: [[-140, 2, 10], [-74, 13, -4], 50, 0], far: [[-215, 30, 90], [-72, 12, 0], 40, 0], train: [[-20, 18, 120], [-60, 14, 10], 50, 0], night: [[-140, 2, 10], [-74, 13, -4], 50, 2], farnight: [[-215, 30, 90], [-72, 12, 0], 40, 2] };
for (const k in V) {
  const [P, Q, f, tod] = V[k]; S.setTod(tod); S.run(1, 20); settle(P, Q, f); S.updateSunShadow();
  const fr = []; for (let i = 0; i < N; i++) { const o = i * 0.017; cam([P[0], P[1], P[2] + o], [Q[0], Q[1], Q[2] + o], f); R.render(S.scene, S.camera); const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); fr.push(b); }
  let sum = 0, big = 0, n = 0; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H);
  for (let q = 0; q < W * H; q++) { let m = 0; for (let i = 1; i < N - 1; i++) { const d = Math.abs(fr[i - 1][q * 4 + 1] - 2 * fr[i][q * 4 + 1] + fr[i + 1][q * 4 + 1]); sum += d; if (d > m) m = d; } if (m > 40) big++; n++; const o = ((H - 1 - (q / W | 0)) * W + q % W) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = Math.min(255, m * 3); im.data[o + 3] = 255; }
  g.putImageData(im, 0, 0); img[k + '_map'] = c.toDataURL('image/jpeg', .9); cam(P, Q, f); img[k] = shot(.92); log[k] = { mean: +(sum / n / (N - 2)).toFixed(3), jumps: +(100 * big / n).toFixed(2) + '%' };
}
return { img, log };
