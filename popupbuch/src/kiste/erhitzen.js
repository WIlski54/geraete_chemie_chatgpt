// Doppelseite „Erhitzen“
import * as THREE from 'three';
import { V, box, cyl, lathe, rod, tube, torus, extr, spline, smooth } from '../kit.js';
import { fillet, mir, kreis, rect, strich, umriss, kurve, rohr, flach, gekippt, muendung, PORZELLAN, STAHL } from './formen.js';

export function gasbrenner() {
  const H = 5.2, fuss = fillet([[0, 0], [1.42, 0], [1.42, 0.22, 0.06], [0.5, 0.6, 0.12], [0.38, 0.72, 0.08], [0.38, 1.05]]), rohrP = [[0.94, 2.2], [0.25, 3.02], [0.25, H]], y = 1.24;
  const seite = (s) => [fuss.map(([a, b]) => [s * a, b]), [[0, 2.1], [s * 0.98, 2.1], [s * 0.98, 1.93], [0, 1.93]], [[0, 2.2], ...rohrP, [0, H]].map(([a, b]) => [s * a, b]), strich(s * 0.2, 1.4, s * 0.2, 1.93)];
  return { H, R: 1.5, cut: false, klang: 'metall', left: seite(-1), right: seite(1), details: [rect(-0.78, 1.08, 0.85, 1.4), rect(-1.12, 1.18, -0.78, 1.3), rect(-1.32, 0.98, -1.12, 1.5), [[0.85, 1.14], [1.48, 1.14], [1.48, 1.34], [0.85, 1.34]], ...[1.0, 1.15, 1.3].map((x) => strich(x, 1.08, x, 1.4)), ...[-1.27, -1.22, -1.17].map((x) => strich(x, 1.0, x, 1.48))],
    build(b) { b.add(lathe(fuss, 64), 'enamel', '#39444f'); b.add(cyl(0.2, 0.2, 0.9, 32), 'brass', '#cda349', [0, 1.05, 0]); b.add(rod([-0.78, y, 0], [0.85, y, 0], 0.16, 28), 'brass', '#cda349'); b.add(rod([-1.14, y, 0], [-0.7, y, 0], 0.06, 14), 'steel', STAHL); b.add(rod([-1.32, y, 0], [-1.12, y, 0], 0.26, 30), 'gloss', '#23282d'); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; b.add(box(0.2, 0.05, 0.05), 'gloss', '#30363c', [-1.22, y - 0.025 + Math.sin(a) * 0.26, Math.cos(a) * 0.26], [-a, 0, 0]); }
      muendung(b, [1.48, y, 0], [0, 0, -Math.PI / 2], 0.1, 0.062, 0.66, 0.6, 'brass', '#cda349', '#1d1509'); for (const x of [0.96, 1.11, 1.26]) b.add(rod([x, y, 0], [x + 0.1, y, 0], 0.16, 20, 0.1), 'brass', '#cda349'); b.add(cyl(0.96, 0.98, 0.17, 64), 'brass', '#b98f3c', [0, 1.93, 0]); for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; b.add(box(0.03, 0.13, 0.04), 'brass', '#cda349', [Math.cos(a) * 0.98, 1.95, Math.sin(a) * 0.98], [0, -a, 0]); }
      b.add(lathe([...rohrP, [0.19, H], [0.19, 3.1]], 48), 'steel', STAHL); b.add(lathe([[0.93, 2.2], [0.2, 3.0]], 48), 'steel', '#7d838a'); } };
}
export function dreifuss() {
  const Y = 4.0, ra = 1.35, ri = 1.0, K = gekippt(0.38, 0.32), F = [[-60, -1], [60, 1], [180, 0]].map(([g]) => { const a = g * Math.PI / 180; return [Math.sin(a), Math.cos(a)]; }), bein = ([x, z]) => [[x * 1.17, Y - 0.03, z * 1.17], [x * 1.24, Y * 0.45, z * 1.24], [x * 1.55, 0.04, z * 1.55]];
  const lin = F.map((f) => umriss(kurve(bein(f).map((q) => K.p(...q)), 20), 0.075, false)), unten = K.p(0, Y - 0.12, ra)[1], innen = K.p(0, Y, ri)[1];
  const teil = (L, a, c) => L.map((l) => l.filter(([, y]) => y <= a && y >= c)).filter((l) => l.length > 1), details = [...teil(lin[0], K.p(0, Y - 0.12, ra * 0.62)[1], -1), ...teil(lin[1], K.p(0, Y - 0.12, ra * 0.62)[1], -1), ...teil(lin[2], 9, innen + 0.02), ...teil(lin[2], unten, -1), K.ell(0, Y - 0.12, ra, 180, 360), ...lin.map(([l, r]) => [l[l.length - 1], r[r.length - 1]])];
  return { H: K.p(0, Y, -ra)[1], R: 1.55, cut: false, klang: 'metall', kipp: K, vorn: 0.75, haupt: [K.ell(0, Y, ra), K.ell(0, Y, ri)], details,
    build(b) { K.bau(b, (q) => { q.add(lathe([[ri, Y - 0.12], [ra, Y - 0.12], [ra, Y], [ri, Y], [ri, Y - 0.12]], 72), 'blech', '#8f969d'); for (const f of F) { q.add(rohr(bein(f), 0.075, 24, 12), 'blech', '#8f969d'); q.add(cyl(0.09, 0.09, 0.03, 16), 'blech', '#c9ced2', [f[0] * 1.17, Y, f[1] * 1.17]); q.add(cyl(0.1, 0.1, 0.08, 14), 'matte', '#22262a', [f[0] * 1.55, 0, f[1] * 1.55]); } }); } };
}
export function mineralfasernetz() {
  const a = 2.1, r = 1.18, n = 28, my = a, gitter = []; for (let i = 1; i < 12; i++) { const t = -a + i * a / 6, h = Math.abs(t) < r + 0.06 ? Math.sqrt((r + 0.06) ** 2 - t * t) : 0; for (const q of h ? [[-a, -h], [h, a]] : [[-a, a]]) { gitter.push(strich(q[0], my + t, q[1], my + t)); gitter.push(strich(t, my + q[0], t, my + q[1])); } }
  return { H: a * 2, R: a, cut: false, klang: 'metall', weiss: true, vorn: 0.09, left: [[0, 0], [-a, 0], [-a, a * 2], [0, a * 2]], right: [[0, 0], [a, 0], [a, a * 2], [0, a * 2]], details: [kreis(0, my, r), ...gitter],
    build(b) { for (let i = 0; i <= n; i++) { const t = -a + 0.02 + i * (a * 2 - 0.04) / n; b.add(box(a * 2, 0.035, 0.03), 'blech', '#8c939a', [0, my + t - 0.017, i & 1 ? 0.014 : -0.014]); b.add(box(0.035, a * 2, 0.03), 'blech', '#9aa1a8', [t, 0, i & 1 ? -0.014 : 0.014]); } for (const s of [-1, 1]) { b.add(box(a * 2, 0.08, 0.07), 'blech', '#7d848b', [0, s < 0 ? 0 : a * 2 - 0.08, 0]); b.add(box(0.08, a * 2, 0.07), 'blech', '#7d848b', [s * (a - 0.04), 0, 0]); } b.add(cyl(r, r, 0.18, 64), 'matte', '#ece8dc', [0, my, -0.09], [Math.PI / 2, 0, 0]); } };
}
export function tondreieck() {
  const P = [[0, 3.5], [-1.75, 0.5], [1.75, 0.5]], M = [0, 1.5], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], r = 0.21, paar = [[0, 1], [0, 2], [1, 2]], T = paar.map(([i, j]) => [mix(P[i], P[j], 0.13), mix(P[i], P[j], 0.87)]);
  const aus = P.map((p) => { const l = Math.hypot(p[0] - M[0], p[1] - M[1]); return [p[0] + (p[0] - M[0]) / l * 0.62, p[1] + (p[1] - M[1]) / l * 0.62]; });
  return { H: 4.12, R: 2.3, cut: false, klang: 'porzellan', left: umriss(T[0], r)[0], right: umriss(T[1], r)[0], details: [umriss(T[2], r)[0], ...P.flatMap((p, i) => [umriss([p, aus[i]], 0.075)[0], ...[0.25, 0.5, 0.75].map((t) => { const q = mix(p, aus[i], t), u = (aus[i][0] - p[0]) / 0.62, v = (aus[i][1] - p[1]) / 0.62; return strich(q[0] - v * 0.07 - u * 0.05, q[1] + u * 0.07 - v * 0.05, q[0] + v * 0.07 + u * 0.05, q[1] - u * 0.07 + v * 0.05); })]), ...paar.flatMap(([i, j], k) => [[P[i], T[k][0]], [T[k][1], P[j]]])],
    build(b) { for (const [u, v] of T) { b.add(rod([...u, 0], [...v, 0], r, 28), 'matte', '#dcc7ad'); for (const e of [u, v]) { const k = e === u ? 0.02 : 0.98, q = mix(u, v, k), w = mix(u, v, k > 0.5 ? 1.003 : -0.003); b.add(rod([...q, 0], [...w, 0], r * 0.5, 20), 'matte', '#5a4c40'); } } for (const [i, j] of paar) b.add(rod([...P[i], 0], [...P[j], 0], 0.05, 12), 'blech', '#9a8f84');
      P.forEach((p, i) => { for (const s of [0, Math.PI]) { const d = [aus[i][0] - p[0], aus[i][1] - p[1]], l = Math.hypot(...d), n = [-d[1] / l, d[0] / l], pts = []; for (let k = 0; k <= 30; k++) { const t = k / 30, a = t * Math.PI * 5 + s; pts.push([p[0] + d[0] * t + n[0] * Math.cos(a) * 0.05, p[1] + d[1] * t + n[1] * Math.cos(a) * 0.05, Math.sin(a) * 0.05]); } b.add(tube(pts, 0.045, 60, 8), 'blech', '#9a8f84'); } }); } };
}
export function porzellantiegel() {
  const H = 3.6, aussen = [...fillet([[0, 0], [0.92, 0, 0.08], [1.0, 0.16]]), ...spline([[1.0, 0.16], [1.3, 0.95], [1.52, 1.85], [1.64, 2.82]], 20).slice(1)], deckel = [[1.64, 2.86], [1.88, 2.86], [1.9, 2.94], [1.86, 3.02], [0.9, 3.12], [0.14, 3.16]], knopf = kreis(0, 3.36, 0.24, 0.24, -52, 90, 14), halb = [...aussen, ...deckel, ...knopf];
  return { H, R: 1.9, cut: false, klang: 'porzellan', left: mir(halb), right: halb, details: [strich(-1.64, 2.82, 1.64, 2.82), strich(-1.88, 2.88, 1.88, 2.88)], build(b) { b.add(lathe([...aussen, [1.5, 2.82], [1.38, 1.8], [0.9, 0.3], [0, 0.2]], 64), 'gloss', PORZELLAN); b.add(lathe([[0, 2.88], ...deckel, ...knopf], 64), 'gloss', '#fbf9f2'); } };
}
export function tiegelzange() {
  const m = 1.03, A = [[-2.72, 1.52], [-2.2, 1.08], [-1.25, 1.44], [0.1, m], [0.65, 0.72], [1.55, 0.7]], A2 = [[1.55, 0.7], [2.42, 0.7], [2.66, 0.55], [2.66, 0.22], [2.42, 0.08], [1.66, 0.08], [1.55, 0.18], [1.55, 0.5]], B = [[-2.78, 1.38], [-2.28, 0.9], [-1.25, 0.6], [0.1, m], [0.65, 1.34], [1.55, 1.36]], B2 = A2.map(([x, y]) => [x, 2.06 - y]);
  const arm = (p, q) => [...kurve(p, 40), ...kurve(q, 36).slice(1)], a = arm(A, A2), c = arm(B, B2), r = 0.082;
  return { H: 2.06, R: 2.8, cut: false, klang: 'metall', achse: [strich(-3, m, 3, m)], haupt: umriss(a, r), details: [...umriss(c, r), kreis(0.1, m, 0.15)],
    build(b) { b.add(rohr(a.map(([x, y]) => [x, y, 0.07]), r, 130, 12), 'blech', STAHL); b.add(rohr(c.map(([x, y]) => [x, y, -0.07]), r, 130, 12), 'blech', '#b4bac0'); b.add(cyl(0.15, 0.15, 0.34, 24), 'blech', '#dfe3e6', [0.1, m, -0.17], [Math.PI / 2, 0, 0]); for (const p of [a, c]) for (const e of [p[0], p[p.length - 1]]) b.add(new THREE.SphereGeometry(r, 12, 8), 'blech', STAHL, [e[0], e[1], p === a ? 0.07 : -0.07]); } };
}
export function abdampfschale() {
  const aussen = fillet([[0, 0], [1.15, 0, 0.12], [2.12, 1.1, 0.12], [2.36, 1.2, 0.03], [2.36, 1.28]]), innen = fillet([[2.3, 1.3], [2.0, 1.2, 0.12], [1.06, 0.14, 0.12], [0, 0.12]]), lip = (y, a) => smooth((y - 0.75) / 0.5) * Math.exp(-((a / 0.2) ** 2)) * 0.3, H = 1.32;
  return { H, R: 2.66, cut: false, rund: true, klang: 'porzellan', zuerst: 'z', left: mir(aussen.map(([r, y]) => [r + lip(y, 0), y])), right: aussen, details: [strich(-2.66, H - 0.02, 2.36, H - 0.02)],
    build(b) { const g = lathe([...aussen, ...innen], 96), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z); if (r < 0.2) continue; const k = 1 + lip(P.getY(i), Math.atan2(z, -x)) / r; P.setX(i, x * k); P.setZ(i, z * k); } g.computeVertexNormals(); b.add(g, 'gloss', PORZELLAN); } };
}
export function reagenzglasklammer() {
  const H = 5.2, kerbe = kreis(0, 4.15, 0.17, 0.45, 90, 270, 16), kr = kreis(0, 4.15, 0.17, 0.45, 90, -90, 16), lang = [[-0.02, 0], [-0.42, 0], [-0.42, 4.95], [-0.3, H], [-0.02, H], ...kerbe.map(([x, y]) => [x - 0.02, y])], kurz = [[0.02, H], [0.3, H], [0.42, 4.95], [0.42, 1.75], [0.28, 1.75], [0.02, 2.75], ...kr.map(([x, y]) => [x + 0.02, y]).reverse()], feder = [[0.42, 4.2], [0.6, 4.05], [0.62, 3.5], [0.44, 3.35], [0.3, 3.2], [0.44, 3.05], [0.5, 2.9]];
  return { H, R: 0.8, cut: false, klang: 'holz', vorn: 0.28, haupt: [[...lang, lang[0]]], details: [[...kurz, kurz[0]], ...umriss(kurve(feder, 24), 0.045)],
    build(b) { for (const [sh, col] of [[lang, '#cfa066'], [kurz, '#d9ae76']]) b.add(extr(flach(sh), 0.52, 0.02, 10, 1), 'wood', col, [0, 0, -0.26]); for (const z of [-0.12, 0.12]) b.add(rohr(feder.map(([x, y]) => [x, y, z]), 0.045, 40, 10), 'blech', STAHL); for (let i = 0; i < 4; i++) b.add(torus(0.13, 0.04, 24, 8), 'blech', STAHL, [0.02, 3.2, -0.12 + i * 0.08]); b.add(rod(V(0.42, 4.2, -0.12), V(0.42, 4.2, 0.12), 0.045, 10), 'blech', STAHL); } };
}
