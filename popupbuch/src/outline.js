// Umrisse der beiden großen Zellen auf der zweiten Doppelseite. Druckbild und 3D-Modell nutzen dieselben Linien.
import { clamp } from './kit.js';

export const PLACE = { tier: [-5.0, -0.55], pflanze: [5.0, -0.55] }; // Mitte auf der Buchseite (x, z)
export const AX = 4.15, AZ = 5.25;
export const topY = (z) => 0.8 + clamp((AZ - z) / (2 * AZ)) * 1.35; // Schnitthöhe: vorn niedrig, hinten hoch

function resample(P, step) { // geschlossene Linie in gleich lange Stücke teilen: { x, z, nx, nz, s }
  const L = [0]; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; L.push(L[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const tot = L[P.length], n = Math.round(tot / step), out = []; let k = 0;
  for (let i = 0; i < n; i++) {
    const d = i / n * tot; while (L[k + 1] < d) k++;
    const a = P[k], b = P[(k + 1) % P.length], f = (d - L[k]) / (L[k + 1] - L[k]); out.push({ x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, s: d });
  }
  out.forEach((p, i) => { const a = out[(i + n - 1) % n], b = out[(i + 1) % n], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz); p.nx = dz / l; p.nz = -dx / l; if (p.nx * p.x + p.nz * p.z < 0) { p.nx *= -1; p.nz *= -1; } });
  return out;
}
const animalRaw = () => Array.from({ length: 360 }, (_, i) => { const a = i / 360 * Math.PI * 2, f = 1 + 0.022 * Math.sin(3 * a + 0.7) + 0.014 * Math.sin(5 * a + 2); return [Math.cos(a) * AX * f, Math.sin(a) * AZ * f]; });
function plantRaw() {
  let p = [[1, -0.66], [0.66, -1], [-0.62, -1], [-1, -0.7], [-0.97, 0.66], [-0.6, 1], [0.64, 0.98], [1, 0.68]];
  for (let k = 0; k < 4; k++) { const o = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; o.push([a[0] * 0.78 + b[0] * 0.22, a[1] * 0.78 + b[1] * 0.22], [a[0] * 0.22 + b[0] * 0.78, a[1] * 0.22 + b[1] * 0.78]); }); p = o; }
  return p.map(([x, z]) => [x * 4.3, z * 5.4]);
}
export const animalLine = (step = 0.21) => resample(animalRaw(), step);
export const plantLine = (step = 0.21) => resample(plantRaw(), step);
export const inset = (line, d) => line.map((p) => ({ ...p, x: p.x - p.nx * d, z: p.z - p.nz * d }));
