// Die Laborgeräte. Jedes Gerät entsteht aus EINER Formlinie: Daraus wird das 3D-Modell gedreht und die Strichzeichnung gezogen.
import * as THREE from 'three';
import { Build, V, box, cyl, lathe, spline, torus, rod, tube, extr, smooth, clamp } from '../kit.js';
import { mats } from '../materials.js';

// ---------- Striche ----------
const DIG = { 0: [[0.3, 0], [0.7, 0], [1, 0.4], [1, 1.6], [0.7, 2], [0.3, 2], [0, 1.6], [0, 0.4], [0.3, 0]], 1: [[0.2, 1.5], [0.7, 2], [0.7, 0]], 2: [[0, 1.6], [0.25, 2], [0.8, 2], [1, 1.6], [0.95, 1.15], [0, 0], [1, 0]], 3: [[0, 2], [1, 2], [0.45, 1.2], [0.85, 1], [1, 0.5], [0.7, 0], [0.25, 0], [0, 0.35]], 4: [[0.75, 0], [0.75, 2], [0, 0.6], [1.05, 0.6]], 5: [[1, 2], [0.1, 2], [0, 1.1], [0.6, 1.25], [1, 0.85], [1, 0.4], [0.7, 0], [0.2, 0], [0, 0.35]] };
const number = (n, x, y, h) => [...String(n)].map((c, i) => DIG[c].map(([a, b]) => [x + i * h * 0.66 + a * h * 0.42, y - h / 2 + b * h / 2]));
export const wand = (pr, y) => { if (y <= pr[1][1]) y = pr[1][1] + 0.0001; for (let i = 1; i < pr.length; i++) if (pr[i][1] >= y && pr[i][1] > pr[i - 1][1]) return pr[i - 1][0] + (pr[i][0] - pr[i - 1][0]) * (y - pr[i - 1][1]) / (pr[i][1] - pr[i - 1][1]); return pr[pr.length - 1][0]; }; // Radius der Wand in der Höhe y
const ML = 30.5; // Milliliter je Raumeinheit, für alle Gefäße gleich
export function pegel(pr, ml) { // Füllhöhe zu einer Wassermenge, aus dem Rauminhalt berechnet
  const vol = (h) => { let v = 0; for (let i = 0; i < 160; i++) v += Math.PI * wand(pr, (i + 0.5) / 160 * h) ** 2 * h / 160; return v * ML; }; let a = 0.05, b = pr[pr.length - 1][1]; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (vol(m) < ml) a = m; else b = m; } return a;
}
function scale(pr, vals, x, h = 0.25) { // senkrechte Linie, Teilstriche, Zahlen wie auf dem Arbeitsblatt; die Höhen stimmen mit dem Inhalt überein
  const Y = vals.map((v) => pegel(pr, v)), m = [[[x, Y[0]], [x, Y[Y.length - 1]]]]; vals.forEach((v, i) => { const y = Y[i]; m.push([[x, y], [x + 0.34, y]], ...number(v, x + 0.46, y, h)); if (i) { const z = pegel(pr, (v + vals[i - 1]) / 2); m.push([[x, z], [x + 0.2, z]]); } }); return m;
}
const hatch = (r, y0, y1, n) => Array.from({ length: n }, (_, i) => { const y = y0 + (y1 - y0) * i / (n - 1); return [[-r, y], [r, y]]; });
function fillet(pts) { // Linienzug mit gerundeten Ecken: [r, y, Radius]
  const out = []; pts.forEach(([x, y, R], i) => { if (!R) { out.push([x, y]); return; } const a = pts[i - 1], c = pts[i + 1], u = [a[0] - x, a[1] - y], v = [c[0] - x, c[1] - y], lu = Math.hypot(...u), lv = Math.hypot(...v); u[0] /= lu; u[1] /= lu; v[0] /= lv; v[1] /= lv;
    const h = Math.acos(clamp(u[0] * v[0] + u[1] * v[1], -1, 1)) / 2, t = Math.min(R / Math.tan(h), lu * 0.49, lv * 0.49), r = t * Math.tan(h), bl = Math.hypot(u[0] + v[0], u[1] + v[1]), k = r / Math.sin(h), cx = x + (u[0] + v[0]) / bl * k, cy = y + (u[1] + v[1]) / bl * k, a0 = Math.atan2(y + u[1] * t - cy, x + u[0] * t - cx); let da = Math.atan2(y + v[1] * t - cy, x + v[0] * t - cx) - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); for (let j = 0; j <= 12; j++) out.push([cx + Math.cos(a0 + da * j / 12) * r, cy + Math.sin(a0 + da * j / 12) * r]); });
  return out;
}
const mir = (p) => p.map(([x, y]) => [-x, y]);

// ---------- Bausteine ----------
const ring = (b, r, y, k = 0.045) => b.add(torus(r, k, 64, 10), 'glass', '#ffffff', [0, y, 0], [Math.PI / 2, 0, 0]);
const rAt = (pr, y) => { for (let i = 1; i < pr.length; i++) if (pr[i][1] >= y && pr[i][1] > pr[i - 1][1]) return pr[i - 1][0] + (pr[i][0] - pr[i - 1][0]) * clamp((y - pr[i - 1][1]) / (pr[i][1] - pr[i - 1][1])); return pr[pr.length - 1][0]; };
function print(b, marks, pr, w = 0.026) { // Aufdruck: dieselben Striche, um das Glas gebogen
  for (const m of marks) for (let i = 1; i < m.length; i++) { const n = Math.max(1, Math.ceil(Math.abs(m[i][0] - m[i - 1][0]) / 0.12)), q = (t) => { const x = m[i - 1][0] + (m[i][0] - m[i - 1][0]) * t, y = m[i - 1][1] + (m[i][1] - m[i - 1][1]) * t, r = rAt(pr, y) + 0.014, a = x / r; return V(Math.sin(a) * r, y, Math.cos(a) * r); }; for (let k = 0; k < n; k++) b.add(rod(q(k / n), q((k + 1) / n), w / 2, 4), 'print', '#ffffff'); }
}
const bulb = (R, n, a0 = 0, N = 44) => { const p = [], a1 = Math.PI - Math.asin(n / R); for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N; p.push([Math.sin(a) * R, Math.cos(a0) * R - Math.cos(a) * R]); } return p; };
const joint = (y) => fillet([[0.42, y + 0.1], [0.42, y + 0.29, 0.12], [0.53, y + 0.44, 0.12], [0.51, y + 1.1, 0.1], [0.57, y + 1.18]]); // Hals mit Schliff
const jointGlass = (b, y) => b.add(lathe([[0.537, y + 0.5], [0.52, y + 1.06]], 48), 'frost', '#ffffff');
const jointMarks = (y) => [...hatch(0.52, y + 0.52, y + 1.04, 5), [[-0.57, y + 1.18], [0.57, y + 1.18]]];
// Drehkörper: Modell und Zeichnung aus derselben Linie
function turned(pr, { marks = [], details = [], extra, rim = true, seg = 72, left } = {}) {
  const [rt, H] = pr[pr.length - 1], half = pr.map((p) => [p[0], p[1]]);
  return { H, R: Math.max(...pr.map((p) => p[0])), pr, cut: true, left: left || mir(half), right: half, details: [...details, ...marks], build(b) { b.add(lathe(pr, seg), 'glass', '#ffffff'); if (rim) ring(b, rt, H); print(b, marks, pr); extra?.(b); } };
}

function becherglas() {
  const R = 1.35, H = 3.8, pr = [...fillet([[0, 0], [R, 0, 0.24], [R, H * 0.8]]), [R, H * 0.86], [R, H * 0.9], [R * 1.01, H * 0.94], [R * 1.04, H * 0.975], [R * 1.09, H]], marks = scale(pr, [100, 200, 300, 400, 500], 0.02);
  const lip = (y, a) => smooth((y - H * 0.84) / (H * 0.16)) * Math.exp(-((a / 0.3) ** 2)) * 0.34; // Ausguss auf der linken Seite
  const d = turned(pr, { marks, rim: false, left: mir(pr.map(([r, y]) => [r + lip(y, 0), y])) });
  d.R = R * 1.09 + 0.3; d.details.unshift([[-(R * 1.09 + 0.34), H], [R * 1.09, H]]);
  d.build = (b) => { const g = lathe(pr, 96), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z); if (r < 0.1) continue; const k = 1 + lip(P.getY(i), Math.atan2(z, -x)) / r; P.setX(i, x * k); P.setZ(i, z * k); } g.computeVertexNormals(); b.add(g, 'glass', '#ffffff');
    const pts = []; for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2, r = R * 1.09 + lip(H, Math.atan2(Math.sin(a), Math.cos(a))); pts.push([-Math.cos(a) * r, H, Math.sin(a) * r]); } b.add(tube(pts, 0.045, 192, 8, true), 'glass', '#ffffff'); print(b, marks, pr); };
  return d;
}
function erlenmeyer() {
  const R = 1.5, H = 4.4, n = 0.52, pr = fillet([[0, 0], [R, 0, 0.26], [n, 2.95, 0.9], [n, H - 0.16, 0.2], [n * 1.2, H]]), marks = scale(pr, [100, 150, 200, 250], -0.4, 0.23);
  return turned(pr, { marks, details: [[[-n * 1.2, H], [n * 1.2, H]]] });
}
function rundkolben() { const p = bulb(1.45, 0.42), y = p[p.length - 1][1]; return turned([...p, ...joint(y)], { details: jointMarks(y), extra: (b) => jointGlass(b, y) }); }
function stehkolben() { const p = [[0, 0], ...bulb(1.45, 0.42, 0.52)], y = p[p.length - 1][1]; return turned([...p, ...joint(y)], { details: jointMarks(y), extra: (b) => jointGlass(b, y) }); }
function spitzkolben() { const p = [[0, 0], ...spline([[0.05, 0.01], [0.13, 0.12], [0.4, 0.72], [0.78, 1.42], [0.97, 1.95], [0.93, 2.4], [0.68, 2.74], [0.42, 2.95]], 44)], y = 2.95; return turned([...p, ...joint(y)], { details: jointMarks(y), extra: (b) => jointGlass(b, y) }); }
function reagenzglas() { const r = 0.34, H = 4.4, pr = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; pr.push([Math.sin(a) * r, r - Math.cos(a) * r]); } pr.push([r, H * 0.5], [r, H * 0.955], [r * 1.12, H * 0.985], [r * 1.24, H]); return turned(pr, { details: [[[-r * 1.24, H], [r * 1.24, H]]], seg: 48 }); }
function standzylinder() {
  const r = 0.64, H = 5.0, pr = [...fillet([[0, 0], [1.1, 0, 0.07], [1.1, 0.17, 0.08], [r, 0.36, 0.22], [r, H * 0.6]]), ...fillet([[r, H * 0.7], [r, H - 0.12, 0.2], [r * 1.16, H]])], disc = (y) => [[-1.02, y], [1.02, y], [1.02, y + 0.09], [-1.02, y + 0.09], [-1.02, y]];
  const d = turned(pr, { details: [[[-r * 0.97, 0.42], [r * 0.97, 0.42]], disc(H + 0.035)], extra: (b) => { b.add(lathe([[0, 0.4], [r * 0.97, 0.42]], 48), 'glass', '#ffffff'); b.add(lathe([[0, H + 0.04], [1.0, H + 0.04], [1.02, H + 0.06], [1.02, H + 0.11], [1.0, H + 0.13], [0, H + 0.13]], 64), 'glass', '#ffffff'); ring(b, 1.02, H + 0.085, 0.03); } });
  d.H = H + 0.15; return d;
}
function gestell() { // Holzgestell mit zwei Lochreihen
  const w = 5.0, h = 2.7, dp = 1.7, n = 6, xs = Array.from({ length: n }, (_, i) => -1.9 + i * 0.76), hw = w / 2, sw = 0.26, y1 = 0.42, y2 = 1.95, th = 0.17;
  const rect = (x0, y0, x1, y3) => [[x0, y0], [x0, y3], [x1, y3], [x1, y0], [x0, y0]];
  const panel = new THREE.Shape(); panel.moveTo(-dp / 2, 0); panel.lineTo(-dp / 2 + 0.3, 0); panel.quadraticCurveTo(0, 0.42, dp / 2 - 0.3, 0); panel.lineTo(dp / 2, 0); panel.lineTo(dp / 2, h * 0.7); panel.quadraticCurveTo(dp / 2, h * 0.98, dp * 0.18, h); panel.lineTo(-dp * 0.18, h); panel.quadraticCurveTo(-dp / 2, h * 0.98, -dp / 2, h * 0.7);
  const board = (R) => { const s = new THREE.Shape([[-hw + sw, -dp / 2 + 0.1], [hw - sw, -dp / 2 + 0.1], [hw - sw, dp / 2 - 0.1], [-hw + sw, dp / 2 - 0.1]].map((p) => new THREE.Vector2(...p))); for (const x of xs) for (const z of [-0.38, 0.38]) { const o = new THREE.Path(); o.absarc(x, z, R, 0, Math.PI * 2); s.holes.push(o); } return s; };
  const pegs = xs.slice(1).map((x) => x - 0.38);
  return { H: h, R: hw, cut: false, left: [[0, y2 + th], [-hw + sw, y2 + th], [-hw + sw, h], [-hw, h], [-hw, 0], [-hw + sw, 0], [-hw + sw, y1], [0, y1]], right: [[0, y2 + th], [hw - sw, y2 + th], [hw - sw, h], [hw, h], [hw, 0], [hw - sw, 0], [hw - sw, y1], [0, y1]],
    details: [[[-hw + sw, y1], [-hw + sw, y2 + th]], [[hw - sw, y1], [hw - sw, y2 + th]], [[-hw + sw, y2], [hw - sw, y2]], [[-hw + sw, y1 + th], [hw - sw, y1 + th]], ...pegs.flatMap((x) => [[[x - 0.05, y1 + th], [x - 0.05, y2]], [[x + 0.05, y1 + th], [x + 0.05, y2]]])],
    build(b) { for (const s of [-1, 1]) b.add(extr(panel, sw - 0.04, 0.02, 14, 1), 'wood', '#a4703f', [s < 0 ? -hw + 0.02 : hw - sw + 0.02, 0, 0], [0, Math.PI / 2, 0]); b.add(extr(board(0.27), th - 0.03, 0.015, 22, 1), 'wood', '#c08a52', [0, y2 + 0.015, 0], [-Math.PI / 2, 0, 0]); b.add(extr(board(0.2), th - 0.03, 0.015, 18, 1), 'wood', '#b57f48', [0, y1 + 0.015, 0], [-Math.PI / 2, 0, 0]); for (const x of pegs) for (const z of [-0.62, 0.62]) b.add(cyl(0.05, 0.05, y2 - y1 - th, 12), 'wood', '#8a5730', [x, y1 + th, z]); } };
}

const MAKE = { reagenzglas, gestell, becherglas, standzylinder, erlenmeyer, rundkolben, stehkolben, spitzkolben };

// Strichband: s läuft je Abschnitt von 0 bis 1, damit sich die Linie zeichnen lässt. Abschnitte: 0 Mittellinie, 1 linke Hälfte, 2 rechte Hälfte, 3 Einzelheiten
function ribbons(list, w) {
  const pos = [], off = [], st = [], uv = [], ix = [];
  for (let q = 0; q < 4; q++) {
    const L = list.filter((e) => e.q === q).map((e) => { let l = 0; const len = e.p.map((p, i) => (l += i ? Math.hypot(p[0] - e.p[i - 1][0], p[1] - e.p[i - 1][1]) : 0)); return { ...e, len, l }; }), sum = L.reduce((a, e) => a + e.l, 0) || 1; let o = 0;
    for (const e of L) {
      const n = e.p.length, k0 = pos.length / 3, W = (e.w || w) / 2;
      for (let i = 0; i < n; i++) {
        const a = e.p[Math.max(0, i - 1)], c = e.p[Math.min(n - 1, i + 1)], p = e.p[i], u = [p[0] - a[0], p[1] - a[1]], v = [c[0] - p[0], c[1] - p[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1; let tx = (i ? u[0] / lu : 0) + (i < n - 1 ? v[0] / lv : 0), ty = (i ? u[1] / lu : 0) + (i < n - 1 ? v[1] / lv : 0); const lt = Math.hypot(tx, ty) || 1; tx /= lt; ty /= lt;
        const mi = i && i < n - 1 ? 1 / Math.max(0.5, Math.sqrt((1 + (u[0] * v[0] + u[1] * v[1]) / (lu * lv)) / 2)) : 1, cap = i === 0 ? -W : i === n - 1 ? W : 0;
        for (const s of [-1, 1]) { pos.push(p[0], p[1], 0); off.push(tx * cap - ty * W * mi * s, ty * cap + tx * W * mi * s); st.push(q, (o + e.len[i]) / sum, e.len[i]); uv.push(s); }
        if (i) { const k = k0 + i * 2; ix.push(k - 2, k, k - 1, k - 1, k, k + 1); }
      }
      o += e.l;
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('off', new THREE.Float32BufferAttribute(off, 2)); g.setAttribute('st', new THREE.Float32BufferAttribute(st, 3)); g.setAttribute('sd', new THREE.Float32BufferAttribute(uv, 1)); g.setIndex(ix); return g;
}

export function makeDevices(ids) {
  mats.frost ||= Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, color: '#d5e0e6', roughness: 0.95, transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false }), { name: 'frost' }); Object.assign(mats.frost.userData, { cast: false, receive: false, order: 6, noAO: true });
  mats.print ||= Object.assign(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.92 }), { name: 'print' }); Object.assign(mats.print.userData, { cast: false, receive: false, order: 7, noAO: true });
  return ids.map((id) => {
    const d = MAKE[id](), b = new Build(); d.build(b); d.id = id; d.obj = b.finish({ ao: 0 });
    d.strokes = [{ q: 0, p: [[0, -0.35], [0, d.H + 0.35]], w: 0.03 }, { q: 1, p: d.left }, { q: 2, p: d.right }, ...d.details.map((p) => ({ q: 3, p, w: 0.034 }))]; d.lines = ribbons(d.strokes, 0.055); return d;
  });
}
// dieselben Striche als SVG für Knöpfe und als Stich auf der Buchseite
export function svgOf(d) { const m = 0.25, w = d.R * 2 + m * 2, h = d.H + m * 2, P = d.strokes.filter((s) => s.q > 0).map((s) => `<path stroke-width="${s.q === 3 ? 0.05 : 0.1}" d="M${s.p.map(([x, y]) => `${(x + d.R + m).toFixed(2)} ${(d.H + m - y).toFixed(2)}`).join('L')}"/>`).join(''); return `<svg viewBox="0 0 ${w.toFixed(2)} ${h.toFixed(2)}" aria-hidden="true">${P}</svg>`; }
export function engrave(g, d, x, y, s, k = 1) { for (const e of d.strokes) { if (!e.q) continue; g.lineWidth = (e.q === 3 ? 0.9 : 1.8) * k; g.beginPath(); e.p.forEach(([a, b], i) => (i ? g.lineTo(x + a * s, y - b * s) : g.moveTo(x + a * s, y - b * s))); g.stroke(); } }
