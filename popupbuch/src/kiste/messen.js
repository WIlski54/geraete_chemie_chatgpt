// Doppelseite „Messen und dosieren“
import { box, cyl, lathe, rod } from '../kit.js';
import { ML, fillet, turned, ring, print, number, joint, jointGlass, jointMarks, mir, kreis, rect, strich, umriss, kurve, rohr, hahn, hahnLinien, kegelschliff } from './formen.js';

const DUNKEL = '#22303f';
export function messzylinder() {
  const r = 0.8, H = 5.1, y0 = 0.46, y = (v) => y0 + v / (ML * Math.PI * r * r), pr = [...fillet([[0, 0], [1.5, 0, 0.05], [1.44, 0.13, 0.06], [r, 0.4, 0.22], [r, H * 0.5]]), [r, H - 0.16], [r * 1.02, H - 0.06], [r * 1.09, H]], marks = [];
  for (let v = 25; v <= 250; v += 25) { const g = v % 50 === 0; marks.push(strich(g ? -0.46 : -0.36, y(v), g ? -0.02 : -0.12, y(v))); if (g) marks.push(...number(v, 0.12, y(v), 0.25)); }
  return turned(pr, { marks, details: [strich(-r * 1.09, H, r * 1.09, H), strich(-r, y0, r, y0)], extra: (b) => b.add(lathe([[0, y0 - 0.02], [r * 0.97, y0]], 48), 'glass', '#ffffff') });
}
export function pipette() {
  const r = 0.21, H = 5.2, pr = [[0.05, 0], [0.065, 0.04], ...fillet([[0.1, 0.25], [r, 0.8, 0.5], [r, 2.4]]), ...fillet([[r, 3], [r, 4.42, 0.2], [0.11, 4.62, 0.2], [0.11, H]])], marks = [], y = (v) => 4.1 - v * 0.3;
  for (let i = 0; i <= 20; i++) { const v = i / 2; marks.push(strich(-0.19, y(v), i % 10 === 0 ? -0.06 : i % 2 ? -0.13 : -0.1, y(v))); } for (const v of [0, 5, 10]) marks.push(...number(v, v > 9 ? -0.03 : 0.02, y(v), 0.15));
  return turned(pr, { marks, seg: 40, rim: false, details: [strich(-0.11, H, 0.11, H), strich(-r, 4.3, r, 4.3)], extra: (b) => b.add(cyl(r * 1.02, r * 1.02, 0.07, 40, true), 'gloss', '#2f6fb5', [0, 4.27, 0]) });
}
export function buerette() {
  const x = 0.5, r = 0.18, H = 5.3, bx = -0.52, marks = [], y = (i) => 4.95 - i * 0.155;
  const weg = fillet([[x, H], [x, 0.98, 0.34], [bx + 0.1, 0.8]]), arm = weg.slice(1), lang = arm.length - 1, [links, rechts] = umriss(weg, (t) => { const i = t * lang; return i < 1 ? r : Math.max(0.088, r - (i - 1) * 0.0085); }, false);
  for (let i = 0; i <= 20; i++) marks.push(strich(x - 0.16, y(i), i % 5 ? x - 0.05 : x + 0.05, y(i)));
  return {
    H, R: 1.05, cut: true, achse: [strich(x, 1.1, x, H + 0.3)], haupt: [links, rechts, strich(x - r, H, x + r, H)],
    details: [[[bx - 0.2, 1.22], [bx - 0.14, 0.6], [bx - 0.07, 0.52], [bx - 0.035, 0], [bx + 0.035, 0], [bx + 0.07, 0.52], [bx + 0.14, 0.6], [bx + 0.2, 1.22], [bx - 0.2, 1.22]], rect(bx - 0.06, 1.22, bx + 0.06, 1.42), rect(bx - 0.42, 1.42, bx + 0.42, 1.54), ...marks],
    build(b) { b.add(lathe([[0.088, arm[0][1]], [0.13, 1.5], [r, 1.72], [r, 3], [r, H - 0.06], [r * 1.18, H]], 40), 'glass', '#ffffff', [x, 0, 0]); b.at([x, 0, 0], null, undefined, (q) => { ring(q, r * 1.16, H, 0.035); }); b.add(rohr(arm, 0.088, 40, 12), 'glass'); b.add(lathe([[0.035, 0], [0.07, 0.5], [0.14, 0.58], [0.2, 1.22]], 32), 'glass', '#ffffff', [bx, 0, 0]); b.add(lathe([[0, 0.62], [0.11, 0.62], [0.165, 1.2], [0, 1.22]], 32), 'frost', '#ffffff', [bx, 0, 0]); b.add(cyl(0.06, 0.06, 0.24, 16), 'gloss', '#2f6fb5', [bx, 1.2, 0]); b.add(box(0.84, 0.12, 0.16, 0.05), 'gloss', '#2f6fb5', [bx, 1.42, 0]);
      b.at([x, 0, 0], null, undefined, (q) => print(q, marks.map((m) => m.map(([a, c]) => [a - x, c])), [[r, 0], [r, 0.1], [r, H]])); },
  };
}
export function kolbenprober() {
  const H = 5.3, y = (v) => 3.55 - v * 0.0222, marks = []; for (let v = 0; v <= 100; v += 10) { marks.push(strich(-0.4, y(v), v % 20 ? -0.2 : -0.06, y(v))); if (v % 20 === 0) marks.push(...number(v, 0.02, y(v), 0.19)); }
  const oben = fillet([[0.66, 0.62], [0.66, 0.74, 0.04], [0.5, 0.78, 0.05], [0.5, 3.86, 0.14], [0.1, 4.0, 0.08], [0.1, H]]), griff = [[0, 0], [0.54, 0], [0.54, 0.14], [0.4, 0.2], [0.33, 0.62]], halb = [...griff, ...oben], w = 4.68;
  return { H, R: 0.8, cut: true, pr: oben, left: mir(halb), right: halb, details: [strich(-0.1, H, 0.1, H), strich(-0.66, 0.62, 0.66, 0.62), strich(-0.43, 1.02, 0.43, 1.02), [[-0.43, 0.74], [-0.43, 1.02]], [[0.43, 0.74], [0.43, 1.02]], ...hahnLinien(0, w, -1, 0.95), ...marks],
    build(b) { b.add(lathe(oben, 64), 'glass'); ring(b, 0.1, H, 0.03); ring(b, 0.66, 0.68, 0.05); b.add(lathe([...griff, [0.43, 0.7], [0.43, 1.0], [0, 1.02]], 48), 'frost'); b.add(lathe([...griff, [0.36, 0.7]], 48), 'glass'); hahn(b, 0, w, -1, 0.95); print(b, marks, [[0.5, 0], [0.5, 0.1], [0.5, 4]]); } };
}
export function thermometer() {
  const r = 0.36, H = 5.3, y = (t) => 1.25 + t * 0.031, kugel = kreis(0, 5.07, 0.23, 0.23, -65, 90, 16), pr = [...fillet([[0, 0], [0.13, 0, 0.1], [0.13, 0.56, 0.1], [0.18, 0.66, 0.1], [r, 1.0, 0.2], [r, 2.4]]), ...fillet([[r, 3], [r, 4.72, 0.22], [0.1, 4.84, 0.05]]), ...kugel], marks = [];
  for (let t = 0; t <= 100; t += 10) { marks.push(strich(-0.29, y(t), t % 20 ? -0.18 : -0.11, y(t))); if (t % 20 === 0) marks.push(...number(t, 0.055, y(t), 0.13)); }
  return { H, R: r, cut: true, weiss: true, pr, left: mir(pr), right: pr, details: [rect(-0.075, 0.08, 0.075, 0.6), strich(0, 0.6, 0, y(22)), ...marks],
    build(b) { b.add(lathe(pr, 44), 'glass'); b.add(box(0.6, 3.55, 0.02), 'gloss', '#fbfaf4', [0, 1.05, -0.06]); b.add(cyl(0.085, 0.085, 0.5, 20), 'gloss', '#c4252b', [0, 0.08, 0]); b.add(cyl(0.03, 0.03, y(22) - 0.5, 10), 'gloss', '#c4252b', [0, 0.5, 0]); print(b, marks, [[r, 0], [r, 0.1], [r, 5]], 0.026, DUNKEL); } };
}
export function spritzflasche() {
  const H = 5.2, R = 1.05, pr = fillet([[0, 0], [R, 0, 0.16], [R, 2.35, 0.7], [0.4, 3.3, 0.3], [0.4, 3.6]]), aus = [[0, 3.95], [0, 4.75], [-0.06, 5.0], [-0.24, 5.1], [-0.42, 5.02], [-1.5, 4.3]], weg = (t) => (t < 0.55 ? 0.085 : 0.085 - (t - 0.55) * 0.12);
  return { H, R: 1.5, cut: true, pr, klang: 'gummi', left: mir(pr), right: pr, details: [rect(-0.5, 3.45, 0.5, 3.95), ...[-0.25, 0, 0.25].map((x) => strich(x, 3.52, x, 3.88)), ...umriss(kurve(aus, 50), weg), [[-0.07, 3.45], [-0.07, 0.25], [0.07, 0.25], [0.07, 3.45]]],
    build(b) { b.add(lathe(pr, 64), 'milch', '#f4f7f6'); b.add(cyl(0.5, 0.5, 0.5, 40), 'gloss', '#c0392b', [0, 3.45, 0]); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; b.add(box(0.05, 0.42, 0.05), 'gloss', '#a93226', [Math.cos(a) * 0.5, 3.49, Math.sin(a) * 0.5], [0, -a, 0]); } b.add(lathe([[0, 3.95], [0.3, 3.95], [0.26, 4.08], [0.1, 4.14]], 30), 'gloss', '#c0392b'); b.add(rohr(aus.slice(0, 5), 0.085, 40, 12), 'milch', '#ffffff'); b.add(rod([-0.42, 5.02, 0], [-1.5, 4.3, 0], 0.085, 14, 0.03), 'milch', '#ffffff'); b.add(cyl(0.07, 0.07, 3.3, 14, true), 'milch', '#ffffff', [0, 0.25, 0]); } };
}
export function tropftrichter() {
  const H = 5.23, k = joint(4.05), pr = [[0.085, 0], [0.09, 0.5], [0.3, 0.55], [0.38, 1.22], ...fillet([[0.3, 1.32], [0.11, 1.42, 0.06], [0.11, 2.12, 0.05], [0.74, 2.42, 0.36], [0.74, 3.86, 0.34], [0.42, 4.1, 0.1], [0.42, 4.14]]), ...k];
  return turned(pr, { details: [...jointMarks(4.05), ...[0.68, 0.82, 0.96, 1.1].map((y) => strich(-0.3 - (y - 0.55) * 0.12, y, 0.3 + (y - 0.55) * 0.12, y)), ...hahnLinien(0, 1.76, 1)], extra: (b) => { jointGlass(b, 4.05); kegelschliff(b, 0.3, 0.56, 0.38, 1.21); hahn(b, 0, 1.76, 1); } });
}
