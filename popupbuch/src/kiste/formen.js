// Bausteine für die Laborgeräte: Striche, Skalen, Drehkörper, Umrisse. Ein Gerät ist immer zugleich Modell und Zeichnung.
import * as THREE from 'three';
import { V, box, cyl, lathe, torus, rod, tube, clamp } from '../kit.js';

// ---------- Striche ----------
const DIG = { 0: [[0.3, 0], [0.7, 0], [1, 0.4], [1, 1.6], [0.7, 2], [0.3, 2], [0, 1.6], [0, 0.4], [0.3, 0]], 1: [[0.2, 1.5], [0.7, 2], [0.7, 0]], 2: [[0, 1.6], [0.25, 2], [0.8, 2], [1, 1.6], [0.95, 1.15], [0, 0], [1, 0]], 3: [[0, 2], [1, 2], [0.45, 1.2], [0.85, 1], [1, 0.5], [0.7, 0], [0.25, 0], [0, 0.35]], 4: [[0.75, 0], [0.75, 2], [0, 0.6], [1.05, 0.6]], 5: [[1, 2], [0.1, 2], [0, 1.1], [0.6, 1.25], [1, 0.85], [1, 0.4], [0.7, 0], [0.2, 0], [0, 0.35]], 6: [[0.9, 2], [0.4, 1.8], [0, 0.9], [0, 0.4], [0.3, 0], [0.7, 0], [1, 0.4], [1, 0.75], [0.7, 1.1], [0.3, 1.1], [0, 0.75]], 7: [[0, 2], [1, 2], [0.4, 0]], 8: [[0.5, 1.08], [0.08, 1.35], [0.08, 1.7], [0.35, 2], [0.65, 2], [0.92, 1.7], [0.92, 1.35], [0.5, 1.08], [0, 0.7], [0, 0.35], [0.3, 0], [0.7, 0], [1, 0.35], [1, 0.7], [0.5, 1.08]], 9: [[0.1, 0], [0.6, 0.2], [1, 1.1], [1, 1.6], [0.7, 2], [0.3, 2], [0, 1.6], [0, 1.25], [0.3, 0.9], [0.7, 0.9], [1, 1.25]] };
export const number = (n, x, y, h) => [...String(n)].map((c, i) => DIG[c].map(([a, b]) => [x + i * h * 0.66 + a * h * 0.42, y - h / 2 + b * h / 2])).map((p) => Object.assign(p, { w: Math.min(0.034, h * 0.13) }));
export const wand = (pr, y) => { if (y <= pr[1][1]) y = pr[1][1] + 0.0001; for (let i = 1; i < pr.length; i++) if (pr[i][1] >= y && pr[i][1] > pr[i - 1][1]) return pr[i - 1][0] + (pr[i][0] - pr[i - 1][0]) * (y - pr[i - 1][1]) / (pr[i][1] - pr[i - 1][1]); return pr[pr.length - 1][0]; }; // Radius der Wand in der Höhe y
export const ML = 30.5; // Milliliter je Raumeinheit, für alle Gefäße gleich
export function pegel(pr, ml) { // Füllhöhe zu einer Wassermenge, aus dem Rauminhalt berechnet
  const vol = (h) => { let v = 0; for (let i = 0; i < 160; i++) v += Math.PI * wand(pr, (i + 0.5) / 160 * h) ** 2 * h / 160; return v * ML; }; let a = 0.05, b = pr[pr.length - 1][1]; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (vol(m) < ml) a = m; else b = m; } return a;
}
export function scale(pr, vals, x, h = 0.25) { // senkrechte Linie, Teilstriche, Zahlen wie auf dem Arbeitsblatt; die Höhen stimmen mit dem Inhalt überein
  const Y = vals.map((v) => pegel(pr, v)), m = [[[x, Y[0]], [x, Y[Y.length - 1]]]]; vals.forEach((v, i) => { const y = Y[i]; m.push([[x, y], [x + 0.34, y]], ...number(v, x + 0.46, y, h)); if (i) { const z = pegel(pr, (v + vals[i - 1]) / 2); m.push([[x, z], [x + 0.2, z]]); } }); return m;
}
export const hatch = (r, y0, y1, n) => Array.from({ length: n }, (_, i) => { const y = y0 + (y1 - y0) * i / (n - 1); return [[-r, y], [r, y]]; });
export function fillet(pts) { // Linienzug mit gerundeten Ecken: [r, y, Radius]
  const out = []; pts.forEach(([x, y, R], i) => { if (!R || !i || i === pts.length - 1) { out.push([x, y]); return; } const a = pts[i - 1], c = pts[i + 1], u = [a[0] - x, a[1] - y], v = [c[0] - x, c[1] - y], lu = Math.hypot(...u), lv = Math.hypot(...v); u[0] /= lu; u[1] /= lu; v[0] /= lv; v[1] /= lv;
    const h = Math.acos(clamp(u[0] * v[0] + u[1] * v[1], -1, 1)) / 2, t = Math.min(R / Math.tan(h), lu * 0.49, lv * 0.49), r = t * Math.tan(h), bl = Math.hypot(u[0] + v[0], u[1] + v[1]), k = r / Math.sin(h), cx = x + (u[0] + v[0]) / bl * k, cy = y + (u[1] + v[1]) / bl * k, a0 = Math.atan2(y + u[1] * t - cy, x + u[0] * t - cx); let da = Math.atan2(y + v[1] * t - cy, x + v[0] * t - cx) - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); for (let j = 0; j <= 12; j++) out.push([cx + Math.cos(a0 + da * j / 12) * r, cy + Math.sin(a0 + da * j / 12) * r]); });
  return out;
}
export const mir = (p) => p.map(([x, y]) => [-x, y]);

// ---------- Bausteine ----------
export const ring = (b, r, y, k = 0.045) => b.add(torus(r, k, 64, 10), 'glass', '#ffffff', [0, y, 0], [Math.PI / 2, 0, 0]);
const rAt = (pr, y) => { for (let i = 1; i < pr.length; i++) if (pr[i][1] >= y && pr[i][1] > pr[i - 1][1]) return pr[i - 1][0] + (pr[i][0] - pr[i - 1][0]) * clamp((y - pr[i - 1][1]) / (pr[i][1] - pr[i - 1][1])); return pr[pr.length - 1][0]; };
export function print(b, marks, pr, w = 0.026, col = '#ffffff') { // Aufdruck: dieselben Striche, um das Glas gebogen
  for (const m of marks) for (let i = 1; i < m.length; i++) { const n = Math.max(1, Math.ceil(Math.abs(m[i][0] - m[i - 1][0]) / 0.12)), q = (t) => { const x = m[i - 1][0] + (m[i][0] - m[i - 1][0]) * t, y = m[i - 1][1] + (m[i][1] - m[i - 1][1]) * t, r = rAt(pr, y) + 0.014, a = x / r; return V(Math.sin(a) * r, y, Math.cos(a) * r); }; for (let k = 0; k < n; k++) b.add(rod(q(k / n), q((k + 1) / n), w / 2, 4), 'print', col); }
}
export const bulb = (R, n, a0 = 0, N = 44) => { const p = [], a1 = Math.PI - Math.asin(n / R); for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N; p.push([Math.sin(a) * R, Math.cos(a0) * R - Math.cos(a) * R]); } return p; };
export const joint = (y) => fillet([[0.42, y + 0.1], [0.42, y + 0.29, 0.12], [0.53, y + 0.44, 0.12], [0.51, y + 1.1, 0.1], [0.57, y + 1.18]]); // Hals mit Schliff
export const jointGlass = (b, y) => b.add(lathe([[0.537, y + 0.5], [0.52, y + 1.06]], 48), 'frost', '#ffffff');
export const jointMarks = (y) => [...hatch(0.52, y + 0.52, y + 1.04, 5), [[-0.57, y + 1.18], [0.57, y + 1.18]]];
// Drehkörper: Modell und Zeichnung aus derselben Linie
export function turned(pr, { marks = [], details = [], extra, rim = true, seg = 72, left, right } = {}) {
  const [rt, H] = pr[pr.length - 1], half = pr.map((p) => [p[0], p[1]]);
  return { H, R: Math.max(...pr.map((p) => p[0])), pr, cut: true, left: left || mir(half), right: right || half, details: [...details, ...marks], build(b) { b.add(lathe(pr, seg), 'glass', '#ffffff'); if (rim) ring(b, rt, H); print(b, marks, pr); extra?.(b); } };
}


// ---------- Umrisse ----------
export const kreis = (x, y, rx, ry = rx, a0 = 0, a1 = 360, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
export const rect = (x0, y0, x1, y1) => [[x0, y0], [x0, y1], [x1, y1], [x1, y0], [x0, y0]];
export const strich = (x0, y0, x1, y1) => [[x0, y0], [x1, y1]];
export function kurve(pts, n = 40) { return new THREE.CatmullRomCurve3(pts.map(([x, y]) => V(x, y, 0)), false, 'centripetal').getPoints(n).map((p) => [p.x, p.y]); }
export function umriss(path, r, zu = true) { // Rand eines dicken Strichs, zum Beispiel eines Rohrs
  const L = [], R = [], n = path.length, rr = typeof r === 'function' ? r : () => r; path.forEach((p, i) => { const a = path[Math.max(0, i - 1)], c = path[Math.min(n - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = -(c[1] - a[1]) / l, ny = (c[0] - a[0]) / l, k = rr(i / (n - 1)); L.push([p[0] + nx * k, p[1] + ny * k]); R.push([p[0] - nx * k, p[1] - ny * k]); }); const o = [...L, ...R.reverse()]; if (zu) o.push(L[0]); return zu ? [o] : [L, R.reverse()];
}
export const flach = (sh) => new THREE.Shape(sh.map((p) => new THREE.Vector2(...p)));
export const rohr = (path, r, seg = 60, rad = 14) => tube(path.map(([x, y, z = 0]) => [x, y, z]), r, seg, rad, false, 'centripetal');
// schräg von oben gesehen, wie auf dem Arbeitsblatt: das Modell ist um w gekippt gebaut und richtet sich auf der Seite wieder auf
export function gekippt(w, hub) { const s = Math.sin(w), c = Math.cos(w); return { s, c, w, hub, p: (x, y, z = 0) => [x, y * c - z * s + hub], ell: (x, y, r, a0 = 0, a1 = 360) => kreis(x, y * c + hub, r, r * s, a0, a1), bau: (b, fn) => b.at([0, hub, 0], [w, 0, 0], 1, fn) }; }
export const PORZELLAN = '#f6f3ea', STAHL = '#c4c9ce', GUMMI = '#a5462f';
// Glashahn: quer liegendes Küken mit Griff auf einer und Mutter auf der anderen Seite
export function hahn(b, x, y, s = 1, k = 1) { b.add(cyl(0.16 * k, 0.16 * k, 0.56 * k, 24), 'glass', '#ffffff', [x + 0.28 * k, y, 0], [0, 0, Math.PI / 2]); b.add(cyl(0.1 * k, 0.1 * k, 1.0 * k, 20), 'gloss', '#f4f5f2', [x + 0.5 * k, y, 0], [0, 0, Math.PI / 2]); b.add(box(0.13 * k, 0.56 * k, 0.16 * k, 0.05), 'gloss', '#2f6fb5', [x + s * 0.55 * k, y - 0.28 * k, 0]); b.add(cyl(0.17 * k, 0.17 * k, 0.14 * k, 12), 'gloss', '#2f6fb5', [x - s * 0.36 * k + 0.07 * k, y, 0], [0, 0, Math.PI / 2]); }
export const hahnLinien = (x, y, s = 1, k = 1) => [rect(x - 0.28 * k, y - 0.16 * k, x + 0.28 * k, y + 0.16 * k), rect(x + s * 0.485 * k, y - 0.28 * k, x + s * 0.615 * k, y + 0.28 * k), strich(x + s * 0.28 * k, y + 0.07 * k, x + s * 0.485 * k, y + 0.07 * k), strich(x + s * 0.28 * k, y - 0.07 * k, x + s * 0.485 * k, y - 0.07 * k), rect(x - s * 0.29 * k, y - 0.17 * k, x - s * 0.43 * k, y + 0.17 * k)];
// Schlauchanschluss: Röhrchen mit Rillen am Ende
export function olive(b, path, r, mat = 'glass', col = '#ffffff') { b.add(rohr(path, r, 28, 14), mat, col); const n = path.length, e = V(...path[n - 1], ...(path[n - 1].length < 3 ? [0] : [])), a = V(...path[n - 2], ...(path[n - 2].length < 3 ? [0] : [])), d = e.clone().sub(a).normalize(); for (let i = 0; i < 3; i++) { const p = e.clone().addScaledVector(d, -0.05 - i * 0.13), q = p.clone().addScaledVector(d, -0.09); b.add(rod(q, p, r * 1.38, 14, r * 1.02), mat, col); } }
export function oliveLinien(path, r) { const [o] = umriss(path, r), n = path.length, e = path[n - 1], a = path[n - 2], l = Math.hypot(e[0] - a[0], e[1] - a[1]), dx = (e[0] - a[0]) / l, dy = (e[1] - a[1]) / l; return [o, ...[0.14, 0.27, 0.4].map((k) => { const x = e[0] - dx * k, y = e[1] - dy * k, q = r * 1.35; return [[x - dy * q, y + dx * q], [x + dy * q, y - dx * q]]; })]; }
export const kegelschliff = (b, r0, y0, r1, y1, x = 0) => b.add(lathe([[r0 + 0.008, y0], [r1 + 0.008, y1]], 40), 'frost', '#ffffff', [x, 0, 0]);
// echte Öffnungen: eine Scheibe mit Bohrungen [x, z, Radius] (s = 1 zeigt nach oben, -1 nach unten) und das offene Ende eines Rohrs
export function lochscheibe(b, r, y, s, loch, mat, col, x0 = 0) { const sh = new THREE.Shape().absarc(0, 0, r, 0, Math.PI * 2); for (const [x, z, l] of loch) sh.holes.push(new THREE.Path().absarc(x, -s * z, l, 0, Math.PI * 2, true)); b.add(new THREE.ShapeGeometry(sh, 24), mat, col, [x0, y, 0], [-s * Math.PI / 2, 0, 0]); }
export const bohrung = (b, x, z, l, y0, y1, col) => b.add(lathe([[l, y1], [l, y0]], 24), 'matte', col, [x, 0, z]);
export const muendung = (b, p, rot, ra, ri, L, T, mat, col, innen) => b.at(p, rot, 1, (q) => { q.add(lathe([[ra, -L], [ra, 0]], 28), mat, col); q.add(lathe([[ra, 0], [ri, 0]], 28), mat, col); q.add(lathe([[ri, 0], [ri, -T]], 28), 'matte', innen); });
