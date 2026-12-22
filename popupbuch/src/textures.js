// Alle Texturen entstehen im Browser aus Code, es wird nichts nachgeladen.
import * as THREE from 'three';
import { rng, lerp, clamp, smooth } from './kit.js';

export function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }
export function tex(c, { srgb = false, repeat = null, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.anisotropy = aniso; return t;
}
// kachelbares Wert-Rauschen 0..1
export function noise(n, fx, fy, oct, seed) {
  const out = new Float32Array(n * n); let amp = 1, sum = 0;
  for (let o = 0; o < oct; o++) {
    const r = rng(seed + o * 101), gx = fx << o, gy = fy << o, L = new Float32Array(gx * gy);
    for (let i = 0; i < L.length; i++) L[i] = r();
    for (let y = 0; y < n; y++) {
      const v = y / n * gy, y0 = v | 0, ty = v - y0, sy = ty * ty * (3 - 2 * ty), a = y0 * gx, b = ((y0 + 1) % gy) * gx;
      for (let x = 0; x < n; x++) {
        const u = x / n * gx, x0 = u | 0, tx = u - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % gx;
        const p = L[a + x0] + (L[a + x1] - L[a + x0]) * sx, q = L[b + x0] + (L[b + x1] - L[b + x0]) * sx;
        out[y * n + x] += (p + (q - p) * sy) * amp;
      }
    }
    sum += amp; amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= sum;
  return out;
}
export function gray(n, fn) {
  return canvas(n, n, (g) => { const d = g.createImageData(n, n); for (let i = 0; i < n * n; i++) { const v = clamp(fn(i % n, (i / n) | 0, i)) * 255; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; } g.putImageData(d, 0, 0); });
}
export function rgb(n, fn) {
  const o = [0, 0, 0];
  return canvas(n, n, (g) => { const d = g.createImageData(n, n); for (let i = 0; i < n * n; i++) { fn(i % n, (i / n) | 0, i, o); d.data[i * 4] = clamp(o[0]) * 255; d.data[i * 4 + 1] = clamp(o[1]) * 255; d.data[i * 4 + 2] = clamp(o[2]) * 255; d.data[i * 4 + 3] = 255; } g.putImageData(d, 0, 0); });
}
// Zellmuster (Leder)
export function worley(n, cells, seed) {
  const r = rng(seed), px = [], out = new Float32Array(n * n);
  for (let i = 0; i < cells * cells; i++) px.push([r(), r()]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n * cells, v = y / n * cells, cx = u | 0, cy = v | 0; let a = 9, b = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const p = px[((cy + j + cells) % cells) * cells + ((cx + i + cells) % cells)], dx = cx + i + p[0] - u, dy = cy + j + p[1] - v, d = Math.sqrt(dx * dx + dy * dy);
      if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    out[y * n + x] = clamp((b - a) * 1.7);
  }
  return out;
}
export const SERIF = '"Palatino Linotype", Palatino, "Book Antiqua", Georgia, "DejaVu Serif", serif';

export function makeTextures() {
  const T = {}, N = 512;
  { // Holz
    const a = noise(N, 2, 40, 4, 11), b = noise(N, 3, 6, 3, 21), f = noise(N, 8, 128, 2, 31);
    const ring = (x, y, i) => { const w = Math.sin((y / N * 9 + b[i] * 3.2) * Math.PI * 2) * 0.5 + 0.5; return a[i] * 0.55 + w * 0.25 + f[i] * 0.3; };
    T.wood = tex(rgb(N, (x, y, i, o) => { const v = 0.62 + ring(x, y, i) * 0.42; o[0] = v; o[1] = v * 0.98; o[2] = v * 0.94; }), { srgb: true, repeat: [1, 1] });
    T.woodB = tex(gray(N, (x, y, i) => ring(x, y, i)), { repeat: [1, 1] });
  }
  { // Tischplatte: feine Maserung mit Fladern
    const S = 1024, a = noise(S, 2, 90, 3, 211), b = noise(S, 2, 3, 3, 221), f = noise(S, 10, 512, 1, 231), H = new Float32Array(S * S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x, w = Math.abs(Math.sin((y / S * 7 + b[i] * 5) * Math.PI * 2)); H[i] = a[i] * 0.42 + Math.pow(w, 0.5) * 0.3 + f[i] * 0.34; }
    T.plank = tex(rgb(S, (x, y, i, o) => { const v = 0.45 + H[i] * 0.72; o[0] = v; o[1] = v * 0.965 - 0.01; o[2] = v * 0.9 - 0.02; }), { srgb: true, repeat: [1, 1], aniso: 16 }); T.plankB = tex(gray(S, (x, y, i) => H[i]), { repeat: [1, 1] });
  }
  { // Leder
    const w1 = worley(N, 46, 5), w2 = worley(N, 20, 9), n = noise(N, 4, 4, 4, 3);
    T.leatherH = new Float32Array(N * N); for (let i = 0; i < N * N; i++) T.leatherH[i] = w1[i] * 0.55 + w2[i] * 0.25 + n[i] * 0.4;
    T.leatherN = n;
  }
  { // Putz / Papier
    const a = noise(N, 6, 6, 5, 41), b = noise(N, 64, 64, 2, 51), c = noise(N, 3, 3, 3, 61);
    T.plaster = tex(gray(N, (x, y, i) => a[i] * 0.7 + b[i] * 0.3), { repeat: [5, 3] });
    T.plasterC = tex(gray(N, (x, y, i) => 0.86 + (c[i] - 0.5) * 0.18 + (a[i] - 0.5) * 0.08), { srgb: true, repeat: [2, 1] });
    T.fibre = tex(gray(N, (x, y, i) => b[i] * 0.6 + a[i] * 0.4), { repeat: [3, 4] });
    T.speck = tex(gray(N, (x, y, i) => 0.8 + (b[i] - 0.5) * 0.35 + (a[i] - 0.5) * 0.3), { srgb: true, repeat: [1, 1] });
  }
  { // Mauerwerk: Quader mit Fugen
    const S = 512, rows = 8, r = rng(77), n = noise(S, 32, 32, 3, 71), H = new Float32Array(S * S), C = new Float32Array(S * S);
    const tone = []; for (let k = 0; k < rows * 4; k++) tone.push(r());
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const rh = S / rows, ro = (y / rh) | 0, bw = S / 4, xx = (x + (ro % 2) * bw / 2) % S, co = (xx / bw) | 0;
      const dx = Math.min(xx % bw, bw - xx % bw), dy = Math.min(y % rh, rh - y % rh), e = smooth(Math.min(dx, dy) / 5), i = y * S + x;
      H[i] = e * (0.75 + n[i] * 0.25); C[i] = lerp(0.62, 0.86 + (tone[ro * 4 + co] - 0.5) * 0.2, e) + (n[i] - 0.5) * 0.14;
    }
    T.stone = tex(rgb(S, (x, y, i, o) => { o[0] = C[i]; o[1] = C[i] * 0.985; o[2] = C[i] * 0.96; }), { srgb: true, repeat: [1, 1] });
    T.stoneB = tex(gray(S, (x, y, i) => H[i]), { repeat: [1, 1] });
  }
  { // Buchschnitt: feine Blattkanten
    const a = noise(N, 3, 200, 2, 81), b = noise(N, 4, 40, 3, 91);
    T.edge = tex(rgb(N, (x, y, i, o) => { const v = 0.6 + a[i] * 0.42 + (b[i] - 0.5) * 0.22; o[0] = v; o[1] = v * 0.93; o[2] = v * 0.8; }), { srgb: true, repeat: [1, 1] });
    T.edgeB = tex(gray(N, (x, y, i) => a[i]), { repeat: [1, 1] });
  }
  T.pebble = tex(gray(256, (x, y) => { let m = 0; for (const [a, b] of [[0, 0], [0.5, 0.5]]) { const u = ((x / 64 + a + 0.5) % 1) - 0.5, v = ((y / 64 + b + 0.5) % 1) - 0.5; m = Math.max(m, 1 - (u * u + v * v) / 0.27); } return 0.42 + 0.58 * Math.sqrt(clamp(m)); }), { srgb: true, repeat: [1, 1] });
  T.blob = tex(canvas(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 6, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.85)'); r.addColorStop(0.45, 'rgba(0,0,0,.45)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
  return T;
}
