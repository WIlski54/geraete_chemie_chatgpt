// Doppelseite „Trennen, kühlen, Gase auffangen“
import { V, box, cyl, lathe, rod, tube, torus } from '../kit.js';
import { fillet, turned, ring, joint, jointGlass, jointMarks, mir, kreis, rect, strich, umriss, kurve, rohr, gekippt, olive, oliveLinien, kegelschliff, PORZELLAN } from './formen.js';

const schraeg = (g, r, h = 0.3) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) < 0.01) P.setY(i, h * (r - P.getX(i)) / (2 * r)); g.computeVertexNormals(); return g; }; // schräg abgeschnittenes Rohr
export function trichter() {
  const H = 5.0, r = 0.15, pr = [[r, 0], [r, 1.6], ...fillet([[0.17, 2.9], [0.2, 3.1, 0.15], [1.66, 4.95, 0.05], [1.72, H]])];
  return { H, R: 1.72, cut: true, pr, left: mir(pr).map((p, i) => (i ? p : [-r, 0.3])), right: pr, details: [strich(-1.72, H, 1.72, H), strich(-r, 0.3, r, 0)], build(b) { b.add(schraeg(lathe(pr, 72), r), 'glass'); ring(b, 1.72, H); } };
}
export function filternutsche() {
  const H = 4.1, p = 2.55, aussen = [...fillet([[0.26, 0], [0.32, 1.45, 0.1], [0.5, 1.72, 0.12], [1.3, 2.02, 0.2], [1.42, 2.3]]), [1.56, H]], innen = [[1.42, H], [1.3, p], [0, p]], stiel = [[0, p - 0.14], [1.2, p - 0.14], [1.16, 2.2], [0.44, 1.9], [0.18, 1.5], [0.15, 0]], loch = []; for (const [n, r] of [[1, 0], [6, 0.34], [12, 0.68], [18, 1.02]]) for (let i = 0; i < n; i++) loch.push([Math.cos(i / n * 6.283) * r, Math.sin(i / n * 6.283) * r]);
  return { H, R: 1.56, cut: true, klang: 'porzellan', left: mir(aussen), right: aussen, details: [strich(-1.56, H, 1.56, H), strich(-1.3, p, 1.3, p), strich(-1.22, p - 0.14, 1.22, p - 0.14), ...Array.from({ length: 9 }, (_, i) => rect(-1.09 + i * 0.26, p - 0.12, -0.99 + i * 0.26, p - 0.02)), strich(-0.26, 0, 0.26, 0)],
    build(b) { b.add(lathe([...aussen, ...innen], 72), 'gloss', PORZELLAN); b.add(lathe(stiel, 48), 'gloss', '#e2ddd0'); for (const [x, z] of loch) b.add(cyl(0.07, 0.07, 0.01, 14), 'matte', '#2a2622', [x, p, z]); } };
}
export function saugflasche() {
  const H = 4.3, n = 0.6, pr = fillet([[0, 0], [1.6, 0, 0.26], [n, 2.95, 0.8], [n, H - 0.16, 0.16], [n * 1.2, H]]), y = 3.42, in_ = fillet([[0, 0.1], [1.46, 0.1, 0.22], [n - 0.1, 2.95, 0.8], [n - 0.1, H - 0.1]]), ol = [[n - 0.02, y], [1.2, y], [1.95, y]], k = pr.findIndex((p) => p[1] > y - 0.17);
  const rechts = [pr.slice(0, k).concat([[n, y - 0.17], [1.95, y - 0.17]]), [[1.95, y + 0.17], [n, y + 0.17], ...pr.slice(k).filter((p) => p[1] > y + 0.2)]];
  return { H, R: 1.95, cut: true, pr, left: mir(pr), right: rechts, details: [strich(-n * 1.2, H, n * 1.2, H), strich(1.95, y - 0.17, 1.95, y + 0.17), ...[1.5, 1.65, 1.8].map((x) => strich(x, y - 0.24, x, y + 0.24))], build(b) { b.add(lathe(pr, 72), 'glass'); b.add(lathe(in_, 72), 'glass'); b.add(torus(n * 1.18, 0.08, 64, 12), 'glass', '#ffffff', [0, H - 0.04, 0], [Math.PI / 2, 0, 0]); olive(b, ol, 0.17); } };
}
export function wasserstrahlpumpe() {
  const H = 5.3, y = 3.72, links = [[0, H], [-0.56, H], [-0.56, 4.86], [-0.33, 4.86], [-0.33, 4.36], [-0.42, 4.3], [-0.5, 4.2], [-0.5, 3.2], [-0.4, 3.08], [-0.19, 3.02], [-0.19, 0], [0, 0]], m = links.map(([a, c]) => [-a, c]);
  return { weiss: true, H, R: 1.5, cut: false, klang: 'gummi', left: links, right: m, details: [strich(-0.33, 4.86, 0.33, 4.86), ...[-0.4, -0.24, -0.08, 0.08, 0.24, 0.4].map((x) => strich(x, 4.9, x, H - 0.04)), strich(-0.5, 4.2, 0.5, 4.2), strich(-0.5, 3.2, 0.5, 3.2), rect(0.5, y - 0.36, 0.78, y + 0.36), rect(0.78, y - 0.25, 1.06, y + 0.25), rect(1.06, y - 0.15, 1.5, y + 0.15), strich(1.2, y - 0.15, 1.2, y + 0.15), strich(1.34, y - 0.15, 1.34, y + 0.15)],
    build(b) { b.add(cyl(0.56, 0.56, 0.44, 40), 'gloss', '#2f3b46', [0, 4.86, 0]); for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; b.add(box(0.05, 0.4, 0.06), 'gloss', '#3d4a56', [Math.cos(a) * 0.55, 4.88, Math.sin(a) * 0.55], [0, -a, 0]); } b.add(cyl(0.4, 0.4, 0.02, 32), 'matte', '#11161a', [0, H, 0]); b.add(lathe([[0.19, 0], [0.19, 3.02], [0.4, 3.08], [0.5, 3.2], [0.5, 4.2], [0.42, 4.3], [0.33, 4.36], [0.33, 4.88]], 48), 'gloss', '#cfd9df'); b.add(lathe([[0.19, 0.0], [0.13, 0], [0.13, 0.6]], 32), 'gloss', '#8d9ba5'); for (const [x0, x1, r, c] of [[0.42, 0.78, 0.36, '#2f3b46'], [0.7, 1.06, 0.25, '#cfd9df'], [1, 1.5, 0.12, '#cfd9df']]) b.add(rod([x0, y, 0], [x1, y, 0], r, 30), 'gloss', c); for (const x of [1.14, 1.28]) b.add(rod([x, y, 0], [x + 0.12, y, 0], 0.15, 22, 0.12), 'gloss', '#cfd9df'); } };
}
export function gaswaschflasche() {
  const H = 5.15, pr = fillet([[0, 0], [1.3, 0, 0.05], [1.3, 0.13, 0.05], [0.95, 0.3, 0.12], [0.95, 3.5, 0.5], [0.44, 3.86, 0.1], [0.42, 3.95], [0.5, 4.42]]), kappe = [[0.5, 4.42], [0.46, 4.5], [0.3, 4.6], [0.22, 4.62]], halb = [...pr, ...kappe], y = 4.98, w = 1.55, rein = [[0.05, 0.35], [0.05, 3], [0.05, 4.62], [0.14, 4.88], [0.42, y], [0.9, y], [1.4, y]], raus = [[-0.16, 4.5], [-0.17, 4.7], [-0.28, 4.9], [-0.52, y], [-0.95, y], [-1.4, y]];
  return { H, R: 1.4, cut: true, pr, left: mir(halb), right: halb, details: [...umriss(kurve(rein, 60), 0.085), ...umriss(kurve(raus, 30), 0.085), ...[1.06, 1.18, 1.3].flatMap((x) => [strich(x, y - 0.12, x, y + 0.12), strich(-x, y - 0.12, -x, y + 0.12)]), strich(-0.95, w, 0.95, w), ...[4.04, 4.16, 4.28].map((h) => strich(-0.45, h, 0.45, h)), strich(-0.95, 0.38, 0.95, 0.38)],
    build(b) { b.add(lathe(pr, 72), 'glass'); b.add(lathe(kappe, 48), 'glass'); b.add(lathe([[0, 0.36], [0.92, 0.38]], 48), 'glass'); kegelschliff(b, 0.43, 3.98, 0.49, 4.4); b.add(lathe([[0, 0.4], [0.9, 0.4], [0.9, w], [0, w]], 56), 'liquid', '#5fa8d8'); olive(b, rein, 0.085); olive(b, raus, 0.085); } };
}
export function wanne() {
  const R = 2.5, h = 2.35, K = gekippt(0.27, R * Math.sin(0.27) + 0.02), H = K.p(0, h, -R)[1];
  return { H, R, cut: false, kipp: K, vorn: 0.35, haupt: [K.ell(0, h, R)], details: [[K.p(-R, h), ...K.ell(0, 0.08, R, 180, 360), K.p(R, h)], K.ell(0, 0.08, R * 0.97, 25, 155)], build(b) { K.bau(b, (q) => { q.add(lathe(fillet([[0, 0], [R, 0, 0.12], [R, h]]), 96), 'glass'); q.add(lathe([[0, 0.09], [R * 0.96, 0.09]], 72), 'glass'); q.add(torus(R, 0.06, 110, 10), 'glass', '#ffffff', [0, h, 0], [Math.PI / 2, 0, 0]); }); } };
}
export function liebigkuehler() {
  const y = 1.12, quer = [0, 0, -Math.PI / 2], mantel = fillet([[0.12, -1.95], [0.36, -1.72, 0.14], [0.36, 1.2, 0.14], [0.12, 1.42]]), rechts = fillet([[0.12, 1.42], [0.13, 1.5, 0.1], [0.31, 1.86, 0.15], [0.31, 2.68], [0.36, 2.76]]), arm = (x) => [[x, y - 0.3], [x, 0.5], [x, 0]], o = (P, s) => P.map(([r, x]) => [x, y + s * r]);
  return { H: y + 0.38, R: 2.8, cut: true, achse: [strich(-3, y, 3, y)], haupt: [[...o(mantel, 1), ...o(mantel, -1).reverse(), o(mantel, 1)[0]]], details: [[[-1.95, y + 0.11], [-2.8, y + 0.11], [-2.6, y - 0.11], [-1.95, y - 0.11]], strich(-1.95, y + 0.11, 1.42, y + 0.11), strich(-1.95, y - 0.11, 1.42, y - 0.11), [...o(rechts, 1), ...o(rechts, -1).reverse()], ...[-1.55, 1.05].flatMap((x) => [strich(x - 0.1, y - 0.36, x - 0.1, 0), strich(x + 0.1, y - 0.36, x + 0.1, 0), strich(x - 0.1, 0, x + 0.1, 0), ...[0.12, 0.24, 0.36].map((h) => strich(x - 0.14, h, x + 0.14, h))])],
    build(b) { b.add(lathe(mantel, 56), 'glass', '#ffffff', [0, y, 0], quer); b.add(lathe([[0.11, -2.8], [0.11, 1.45], ...rechts], 40), 'glass', '#ffffff', [0, y, 0], quer); b.add(torus(0.36, 0.04, 48, 8), 'glass', '#ffffff', [2.76, y, 0], [0, Math.PI / 2, 0]); for (const x of [-1.55, 1.05]) olive(b, arm(x), 0.1); } };
}
export function schlangenkuehler() {
  const k = joint(4.1), H = 5.28, pr = [[0.26, 0], [0.35, 0.82], ...fillet([[0.2, 0.96, 0.06], [0.2, 1.08, 0.05], [0.62, 1.22, 0.14], [0.62, 3.88, 0.14], [0.2, 4.02, 0.05], [0.24, 4.1], [0.42, 4.18]]), ...k], n = 9, y = (t) => 1.42 + t * 2.3, spirale = Array.from({ length: n * 20 + 1 }, (_, i) => { const t = i / (n * 20), a = t * n * Math.PI * 2; return [Math.sin(a) * 0.38, y(t), Math.cos(a) * 0.38]; });
  const oben = [[0.58, 3.55], [0.85, 3.72], [1.1, 3.66], [1.3, 3.32]], unten = [[0.58, 1.5], [0.85, 1.42], [1.08, 1.24], [1.3, 0.9]];
  return { H, R: 1.4, cut: true, pr, left: mir(pr), right: pr, details: [...jointMarks(4.1), spirale.map((p) => [p[0], p[1]]), [[0, 0.3], [0, 1.2], [0, y(0)]], [[0, y(1)], [0, 4.1]], ...oliveLinien(kurve(oben, 18), 0.09), ...oliveLinien(kurve(unten, 18), 0.09), ...[0.14, 0.32, 0.5, 0.68].map((h) => strich(-0.27 - h * 0.1, h, 0.27 + h * 0.1, h))],
    build(b) { b.add(lathe(pr, 56), 'glass'); jointGlass(b, 4.1); kegelschliff(b, 0.265, 0.03, 0.35, 0.8); b.add(tube([V(0, 1.12, 0), V(0, 1.25, 0.1), ...spirale.filter((_, i) => i % 2 === 0).map((p) => V(...p)), V(0, 3.9, 0.12), V(0, 4.02, 0)], 0.075, 300, 10), 'glass', '#d8ecf6'); ring(b, 0.57, H, 0.03); olive(b, oben, 0.09); olive(b, unten, 0.09); } };
}
