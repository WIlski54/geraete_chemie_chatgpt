// Doppelseite „Halten und verbinden“
import * as THREE from 'three';
import { box, cyl, lathe, rod, torus, extr } from '../kit.js';
import { kreis, rect, strich, umriss, flach, gekippt, hatch, kegelschliff, lochscheibe, bohrung, STAHL, GUMMI } from './formen.js';

const GUSS = '#5d6873';
export function stativplatte() {
  const w = 2.6, H = 0.72, seite = (s) => [[0, 0.44], [s * w, 0.44], [s * w, 0], [s * 1.95, 0], [s * 1.95, 0.18], [0, 0.18]];
  return { H, R: w, cut: false, klang: 'metall', vorn: 1.45, left: seite(-1), right: seite(1), details: [rect(-0.22, 0.44, 0.22, H)], build(b) { b.add(box(w * 2, 0.26, 2.9, 0.05), 'enamel', GUSS, [0, 0.18, 0]); for (const s of [-1, 1]) b.add(box(0.65, 0.2, 2.9, 0.04), 'enamel', '#49535d', [s * (w - 0.325), 0, 0]); b.add(lathe([[0.24, 0.44], [0.22, 0.72], [0.12, 0.72], [0.12, 0.46], [0, 0.46]], 32), 'blech', STAHL); } };
}
export function stativstange() {
  const H = 5.2, r = 0.13, halb = (s) => [[0, 0], [s * 0.085, 0], [s * 0.085, 0.42], [s * r, 0.42], [s * r, H - 0.04], [s * 0.09, H], [0, H]];
  return { H, R: r, cut: false, klang: 'metall', left: halb(-1), right: halb(1), details: hatch(0.085, 0.07, 0.36, 5), build(b) { b.add(lathe(halb(1), 32), 'blech', STAHL); for (let i = 0; i < 7; i++) b.add(torus(0.085, 0.014, 20, 6), 'blech', '#9aa0a6', [0, 0.05 + i * 0.055, 0], [Math.PI / 2, 0, 0]); } };
}
export function stativmuffe() { // zwei Klauen, um 90° gegeneinander gedreht: eine für die Stange, eine für Klammer oder Ring
  const m = 2.35, oben = [[-0.6, 3.72], [0.66, 3.72], [0.66, m], [-0.6, m], [-0.6, m + 0.42], [-0.22, m + 0.16], [0.18, m + 0.42], [0.18, 3.36], [-0.6, 3.36]], y = (v) => 2 * m - v;
  const knopf = (v) => kreis(0, v, 0.58, 0.24), schraube = (a, c) => rect(-0.1, a, 0.1, c);
  return { H: 4.7, R: 0.75, cut: false, klang: 'metall', vorn: 0.32, haupt: [[...oben, oben[0]], rect(-0.32, y(3.72), 0.32, m)], details: [strich(-0.32, y(3.36), 0.32, y(3.36)), strich(-0.32, y(m + 0.42), 0.32, y(m + 0.42)), strich(-0.32, y(m + 0.16), 0.32, y(m + 0.16)), schraube(3.72, 4.24), knopf(4.46), schraube(y(4.24), y(3.72)), knopf(y(4.46)), schraube(3.05, 3.36), strich(-0.1, 3.9, 0.1, 3.9), strich(-0.1, 4.06, 0.1, 4.06), strich(-0.1, y(3.9), 0.1, y(3.9)), strich(-0.1, y(4.06), 0.1, y(4.06))],
    build(b) { const g = extr(flach(oben), 0.58, 0.03, 6, 2).translate(0, 0, -0.29); b.add(g, 'enamel', '#8a949d'); b.add(g, 'enamel', '#7d8790', [0, 2 * m, 0], [Math.PI, Math.PI / 2, 0]); for (const s of [1, -1]) b.at([0, s > 0 ? 0 : 2 * m, 0], [s > 0 ? 0 : Math.PI, 0, 0], 1, (q) => { q.add(cyl(0.1, 0.1, 1.24, 18), 'blech', STAHL, [0, 3.05, 0]); for (let i = 0; i < 6; i++) q.add(torus(0.1, 0.016, 18, 6), 'blech', '#8d949a', [0, 3.78 + i * 0.075, 0], [Math.PI / 2, 0, 0]); q.add(new THREE.SphereGeometry(1, 28, 16), 'blech', '#d3d8dc', [0, 4.46, 0], null, [0.58, 0.24, 0.17]); }); } };
}
export function stativklammer() {
  const m = 1.4, c = [-1.72, m], ra = 0.98, ri = 0.7, bogen = (r, a0, a1) => kreis(c[0], c[1], r, r, a0, a1, 22), backe = [...bogen(ra, 158, 42), [-0.55, 1.98], [0.02, 1.8], [0.02, m + 0.06], [-0.8, m + 0.06], ...bogen(ri, 12, 158)], un = (p) => p.map(([x, y]) => [x, 2 * m - y]);
  const stab = [[0.42, m + 0.11], [2.78, m + 0.11], [2.78, m]], block = [[0.02, m + 0.3], [0.42, m + 0.3], [0.42, m]];
  return { H: 2.42, R: 2.78, cut: false, klang: 'metall', vorn: 0.3, achse: [strich(-3.05, m, 3.05, m)], left: [[...backe, backe[0]], stab, block], right: [[...un(backe), un(backe)[0]], un(stab), un(block)], details: [[...bogen(ri, 24, 150), ...bogen(ri - 0.13, 150, 24), bogen(ri, 24, 25)[0]], un([...bogen(ri, 24, 150), ...bogen(ri - 0.13, 150, 24), bogen(ri, 24, 25)[0]]), rect(-0.46, 0.16, -0.3, 0.86), umriss([[-0.78, 0.06], [-0.38, 0.3], [0.02, 0.06]], 0.07)[0]],
    build(b) { const g = extr(flach(backe), 0.56, 0.02, 8, 1).translate(0, 0, -0.28), k = extr(flach([...bogen(ri, 24, 150), ...bogen(ri - 0.13, 150, 24)]), 0.5, 0, 8, 1).translate(0, 0, -0.25); for (const s of [0, 1]) b.at([0, s ? 2 * m : 0, 0], [s ? Math.PI : 0, 0, 0], 1, (q) => { q.add(g, 'enamel', '#8a949d'); q.add(k, 'matte', '#c79a62'); }); b.add(box(0.42, 0.6, 0.5, 0.05), 'blech', '#aab1b7', [0.22, m - 0.3, 0]); b.add(rod([0.4, m, 0], [2.78, m, 0], 0.11, 22), 'blech', STAHL); b.add(cyl(0.08, 0.08, 2.1, 16), 'blech', STAHL, [-0.38, 0.16, 0]); b.add(cyl(0.16, 0.16, 0.14, 20), 'blech', STAHL, [-0.38, 1.98, 0]); for (const s of [-1, 1]) b.add(rod([-0.38, 0.3, 0], [-0.38 + s * 0.4, 0.06, 0], 0.1, 14, 0.07), 'blech', '#dfe3e6'); } };
}
export function stativring() {
  const m = 1.3, c = 1.45, R = 1.15, r = 0.12, nase = (a) => kreis(c + Math.cos(a) * (R - r), m + Math.sin(a) * (R - r), 0.13, 0.13, 0, 360, 20);
  return { H: 2.6, R: 2.75, cut: false, klang: 'metall', achse: [strich(-3.05, m, 3, m)], haupt: [kreis(c, m, R + r, R + r, 0, 360, 72), kreis(c, m, R - r, R - r, 0, 360, 72)], details: [rect(-2.75, m - 0.11, -0.02, m + 0.11), [[-0.02, m + 0.11], [c - R - r - 0.0, m + 0.2]], [[-0.02, m - 0.11], [c - R - r - 0.0, m - 0.2]], nase(0), nase(Math.PI * 2 / 3), nase(-Math.PI * 2 / 3)],
    build(b) { b.add(torus(R, r, 90, 16), 'blech', '#9da4ab', [c, m, 0]); b.add(rod([-2.75, m, 0], [c - R + 0.02, m, 0], 0.11, 20), 'blech', STAHL); b.add(rod([-0.02, m, 0], [c - R - 0.06, m, 0], 0.11, 20, 0.19), 'blech', '#9da4ab'); for (const a of [0, Math.PI * 2 / 3, -Math.PI * 2 / 3]) b.add(new THREE.SphereGeometry(0.13, 16, 12), 'blech', '#9da4ab', [c + Math.cos(a) * (R - r), m + Math.sin(a) * (R - r), 0]); } };
}
export function gummistopfen() {
  const K = gekippt(0.55, 0.42), T = [{ x: -1.68, a: 1.02, u: 0.78, h: 1.5, l: [-0.36, 0.36], f: '#4b5057', i: '#1c1e21' }, { x: 0.5, a: 0.78, u: 0.6, h: 1.2, l: [0], f: GUMMI, i: '#3d150c' }, { x: 2.14, a: 0.56, u: 0.44, h: 0.95, l: [0], f: '#4b5057', i: '#1c1e21' }], lo = 0.17;
  return { H: K.p(0, 1.5, -1.02)[1], R: 2.72, cut: false, klang: 'gummi', kipp: K, vorn: 0.6, achse: T.map((t) => strich(t.x, K.p(0, 0, t.u)[1] - 0.25, t.x, K.p(0, t.h, -t.a)[1] + 0.25)), haupt: T.map((t) => K.ell(t.x, t.h, t.a)), details: T.flatMap((t) => [[K.p(t.x - t.a, t.h, 0), ...K.ell(t.x, 0, t.u, 180, 360), K.p(t.x + t.a, t.h, 0)], ...t.l.map((q) => K.ell(t.x + q, t.h, lo))]),
    build(b) { K.bau(b, (q) => { for (const t of T) { // Mantel, dazu Ober- und Unterseite mit echten Bohrungen
      q.add(lathe([[t.u - 0.03, 0], [t.u, 0.03], [t.a - 0.02, t.h - 0.03], [t.a - 0.05, t.h]], 48), 'matte', t.f, [t.x, 0, 0]);
      const L = t.l.map((l) => [l, 0, lo]); lochscheibe(q, t.a - 0.05, t.h, 1, L, 'matte', t.f, t.x); lochscheibe(q, t.u - 0.03, 0, -1, L, 'matte', t.f, t.x);
      for (const l of t.l) { bohrung(q, t.x + l, 0, lo, 0, t.h, t.i); for (const y of [0.004, t.h - 0.004]) q.add(torus(lo, 0.018, 28, 6), 'matte', t.f, [t.x + l, y, 0], [Math.PI / 2, 0, 0]); } } }); } };
}
export function urohr() {
  const R = 1.25, r = 0.45, y = 1.7, H = 4.62, bein = (s, q) => [[r, y], [r, 3.5], [0.36, 3.68], [0.33, 3.78], [0.42, 4.55], [0.47, H]].map(([a, h]) => [s * R + q * a, h]);
  const seite = (s) => [...kreis(0, y, R + r, R + r, 270, s < 0 ? 180 : 360, 24), ...bein(s, s).slice(1), ...bein(s, -s).reverse(), ...kreis(0, y, R - r, R - r, s < 0 ? 180 : 360, 270, 20)];
  return { H, R: R + r, cut: true, left: seite(-1), right: seite(1), details: [-1, 1].flatMap((s) => [3.92, 4.07, 4.22, 4.37].map((h) => strich(s * R - 0.33 - (h - 3.78) * 0.117, h, s * R + 0.33 + (h - 3.78) * 0.117, h))),
    build(b) { b.add(torus(R, r, 60, 28, Math.PI), 'glass', '#ffffff', [0, y, 0], [0, 0, Math.PI]); for (const s of [-1, 1]) { b.add(lathe(bein(0, 1), 40), 'glass', '#ffffff', [s * R, 0, 0]); b.add(torus(0.47, 0.04, 40, 8), 'glass', '#ffffff', [s * R, H, 0], [Math.PI / 2, 0, 0]); kegelschliff(b, 0.34, 3.86, 0.42, 4.5, s * R); } } };
}
