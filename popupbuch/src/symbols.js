// Instrumente und akademische Symbole
import * as THREE from 'three';
import { Build, V, box, cyl, sph, ico, lathe, spline, torus, tube, rod, extr, rng, lerp } from './kit.js';
import { canvas, tex, SERIF } from './textures.js';

const BR = '#d9a94c', IR = '#26343c', ST = '#d5dade';
const wrap = (b, o) => { const g = new THREE.Group(); g.add(b.finish(o)); return g; };

export function makeMicroscope() { // blickt nach links
  const b = new Build();
  const foot = new THREE.Shape(); foot.moveTo(-1.5, 0.95); foot.quadraticCurveTo(-1.75, 0.55, -1.35, 0.5); foot.lineTo(0.2, 0.36); foot.quadraticCurveTo(0.45, 0, 0.2, -0.36); foot.lineTo(-1.35, -0.5); foot.quadraticCurveTo(-1.75, -0.55, -1.5, -0.95); foot.lineTo(0.7, -1.0); foot.quadraticCurveTo(1.45, -0.9, 1.45, 0); foot.quadraticCurveTo(1.45, 0.9, 0.7, 1.0); foot.closePath();
  b.add(extr(foot, 0.26, 0.05, 16), 'enamel', IR, [0, 0.05, 0], [-Math.PI / 2, 0, 0]);
  // geschwungener Arm
  const arm = new THREE.Shape(); arm.moveTo(0.45, 0.25); arm.lineTo(1.15, 0.25); arm.bezierCurveTo(1.35, 1.2, 1.2, 1.6, 1.45, 2.4); arm.bezierCurveTo(1.7, 3.4, 1.35, 4.3, 0.35, 4.55); arm.lineTo(-0.1, 4.55); arm.lineTo(-0.1, 4.0); arm.bezierCurveTo(0.75, 3.95, 1.0, 3.2, 0.85, 2.5); arm.bezierCurveTo(0.65, 1.9, 0.55, 1.4, 0.45, 0.25);
  b.add(extr(arm, 0.42, 0.06, 24, 3), 'enamel', IR, [0, 0, -0.21]);
  for (const z of [-1, 1]) { b.add(cyl(0.42, 0.42, 0.24, 40), 'brass', BR, [1.02, 1.5, z * 0.24], [z * Math.PI / 2, 0, 0]); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283; b.add(box(0.03, 0.2, 0.03), 'brass', '#a87c2c', [1.02 + Math.cos(a) * 0.42, 1.5 + Math.sin(a) * 0.42, z * 0.26 + (z < 0 ? -0.2 : 0)], [Math.PI / 2, 0, 0]); } b.add(cyl(0.22, 0.22, 0.2, 30), 'brass', '#f0c469', [1.02, 1.5, z * 0.46], [z * Math.PI / 2, 0, 0]); b.add(cyl(0.2, 0.18, 0.2, 24), 'brass', BR, [1.2, 3.55, z * 0.24], [z * Math.PI / 2, 0, 0]); }
  // Objekttisch mit Präparat
  b.add(box(2.1, 0.13, 1.7, 0.05), 'enamel', '#1c272d', [-0.35, 2.0, 0]); b.add(cyl(0.3, 0.3, 0.02, 30), 'glow', '#fff2c8', [-0.6, 2.13, 0]); b.add(box(1.5, 0.03, 0.46, 0.01), 'glass', '#ffffff', [-0.6, 2.15, 0]); b.add(cyl(0.2, 0.2, 0.012, 24), 'gloss', '#d0568a', [-0.6, 2.18, 0]);
  for (const z of [-1, 1]) b.add(tube([[-0.05, 2.14, z * 0.62], [-0.05, 2.24, z * 0.6], [-0.35, 2.2, z * 0.24]], 0.03, 12, 6), 'steel', ST);
  b.add(cyl(0.24, 0.34, 0.42, 30), 'brass', BR, [-0.6, 1.56, 0]); b.add(cyl(0.4, 0.4, 0.07, 30), 'brass', '#f0c469', [-0.6, 1.72, 0]); b.add(rod([0.6, 1.65, 0], [-0.6, 1.65, 0], 0.09, 10), 'enamel', IR);
  b.add(cyl(0.44, 0.44, 0.09, 36), 'brass', BR, [-0.62, 0.78, 0], [0, 0, -0.5]); b.add(cyl(0.38, 0.38, 0.02, 36), 'steel', '#ffffff', [-0.58, 0.86, 0], [0, 0, -0.5]); b.add(torus(0.5, 0.045, 30, 8, Math.PI), 'brass', BR, [-0.6, 0.82, 0], [0, 0, Math.PI]); b.add(cyl(0.07, 0.07, 0.3, 12), 'brass', BR, [-0.6, 0.2, 0]);
  // Tubus, Revolver und Objektive
  b.at([-0.6, 4.05, 0], null, 1, () => {
    b.add(cyl(0.34, 0.34, 1.35, 40), 'brass', BR, [0, -0.35, 0]); for (const y of [-0.35, 0.05, 0.92]) b.add(torus(0.35, 0.04, 40, 8), 'brass', '#f3cd7a', [0, y, 0], [Math.PI / 2, 0, 0]); b.add(cyl(0.27, 0.27, 0.62, 36), 'brass', '#e8bc62', [0, 1.0, 0]); b.add(cyl(0.34, 0.31, 0.3, 36), 'enamel', '#1b2227', [0, 1.6, 0]); b.add(cyl(0.22, 0.22, 0.02, 30), 'gloss', '#6fa8c9', [0, 1.9, 0]);
    b.add(box(0.7, 0.55, 0.5, 0.08), 'enamel', IR, [0.35, 0.05, 0]); b.add(sph(0.42, 36, 18), 'brass', '#f0c469', [0, -0.42, 0], null, [1, 0.5, 1]);
    [[0, 0.95, '#c9423a'], [2.1, 0.62, '#3a86d6'], [-2.1, 0.75, '#e8c13a']].forEach(([a, l, c]) => b.at([0, -0.5, 0], [0, a, 0], 1, () => b.at([a ? 0.16 : 0, 0, 0], [0, 0, a ? 0.72 : 0], 1, () => { b.add(cyl(0.15, 0.19, l * 0.62, 26), 'brass', BR, [0, -l * 0.62, 0]); b.add(cyl(0.155, 0.155, 0.045, 26), 'gloss', c, [0, -l * 0.55, 0]); b.add(cyl(0.075, 0.13, l * 0.32, 22), 'steel', ST, [0, -l * 0.92, 0]); })));
  });
  return wrap(b, { ao: 0.6, aoH: 0.4 });
}

export function makeBooks() { // Bücher, Doktorhut, Urkunde und die Eule der Weisheit
  const b = new Build();
  const bk = (y, w, h, d, c, ry, x = 0, z = 0) => b.at([x, y, z], [0, ry, 0], 1, () => { b.add(box(w, 0.07, d, 0.025), 'gloss', c); b.add(box(w, 0.07, d, 0.025), 'gloss', c, [0, h - 0.07, 0]); b.add(box(w, h, 0.1, 0.045), 'gloss', c, [0, 0, d / 2 - 0.03]); b.add(box(w - 0.16, h - 0.14, d - 0.16), 'matte', '#efe0bd', [0, 0.07, -0.02]); for (const k of [-0.36, -0.28, 0.28, 0.36]) b.add(box(0.03, h * 0.94, 0.02), 'brass', BR, [w * k, h * 0.03, d / 2 + 0.018]); b.add(box(w * 0.36, h * 0.4, 0.02, 0.004), 'brass', BR, [0, h * 0.3, d / 2 + 0.016]); for (let i = 0; i < 4; i++) b.add(box(w - 0.15, 0.008, d - 0.15), 'matte', '#c9b48a', [0.006, 0.1 + i * (h - 0.2) / 4, -0.018]); });
  bk(0, 2.7, 0.5, 1.95, '#1f4e5f', 0.1); bk(0.5, 2.5, 0.42, 1.8, '#a23b3b', -0.12); bk(0.92, 2.3, 0.48, 1.7, '#3d6b4a', 0.16); bk(1.4, 2.05, 0.36, 1.5, '#d08a2c', -0.05);
  b.at([-0.1, 1.76, 0], [0, 0.35, 0], 1, () => { // Doktorhut
    b.add(cyl(0.62, 0.58, 0.42, 40), 'matte', '#1b2430'); b.add(box(1.9, 0.07, 1.9, 0.02), 'matte', '#222d3b', [0, 0.42, 0], [0.05, Math.PI / 4, 0.03]); b.add(sph(0.08, 14, 8), 'brass', BR, [0, 0.52, 0]);
    b.add(tube([[0, 0.53, 0], [0.45, 0.54, 0.35], [0.86, 0.48, 0.62], [0.98, 0.2, 0.7], [1.0, -0.12, 0.7]], 0.028, 30, 6), 'paint', '#f0b83c'); b.add(sph(0.075, 12, 8), 'brass', BR, [1.0, -0.12, 0.7]); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; b.add(rod([1 + Math.cos(a) * 0.04, -0.14, 0.7 + Math.sin(a) * 0.04], [1 + Math.cos(a) * 0.09, -0.58, 0.7 + Math.sin(a) * 0.09], 0.016, 4), 'paint', i % 2 ? '#f0b83c' : '#d89a22'); } });
  b.at([2.35, 0.26, 0.55], [0, 0.5, 0], 1, () => { // Urkunde
    b.add(rod([-0.95, 0, 0], [0.95, 0, 0], 0.24, 30), 'matte', '#f3e6c6'); for (const s of [-1, 1]) for (let i = 1; i < 4; i++) b.add(torus(0.24 - i * 0.055, 0.012, 26, 5), 'matte', '#b99c66', [s * 0.955, 0, 0], [0, Math.PI / 2, 0]); b.add(rod([-0.13, 0, 0], [0.13, 0, 0], 0.255, 30), 'gloss', '#b3263a');
    for (const s of [-1, 1]) { b.add(tube([[0, 0.1, 0.24], [s * 0.3, 0.32, 0.32], [s * 0.36, 0.1, 0.34], [0, 0.06, 0.26]], 0.05, 20, 6), 'gloss', '#b3263a'); b.add(tube([[0, 0.05, 0.26], [s * 0.16, -0.12, 0.34], [s * 0.26, -0.24, 0.48]], 0.045, 14, 5), 'gloss', '#9c1f31'); } b.add(cyl(0.13, 0.13, 0.05, 20), 'gloss', '#d23c4e', [0, 0.06, 0.25], [Math.PI / 2, 0, 0]); });
  b.at([-2.15, 0, 0.35], [0, 0.35, 0], 1.12, () => { // Eule
    b.add(cyl(0.55, 0.5, 0.2, 36), 'wood', '#5a3420'); const c = '#b98a4e', c2 = '#e2c08a', c3 = '#7a5228';
    b.add(sph(0.6, 34, 26), 'paint', c, [0, 0.95, 0], null, [0.86, 1.22, 0.8]); b.add(sph(0.52, 34, 24), 'paint', c, [0, 1.82, 0.03], null, [1.0, 0.84, 0.88]);
    for (let r = 0; r < 7; r++) for (let i = 0; i < 7 - (r % 2); i++) { const a = (i - (6 - (r % 2)) / 2) * 0.27, y = 0.45 + r * 0.155, k = Math.sqrt(Math.max(0.05, 1 - ((y - 0.95) / 0.73) ** 2)); b.add(sph(0.105, 10, 8), 'paint', r % 2 ? c2 : '#cfa365', [Math.sin(a) * 0.52 * k, y, Math.cos(a) * 0.485 * k], [-0.5, a, 0], [0.8, 1.05, 0.35]); }
    for (const s of [-1, 1]) { b.add(sph(0.5, 24, 18), 'paint', c3, [s * 0.46, 0.95, -0.08], [0.12, 0, s * 0.12], [0.3, 1.18, 0.72]); for (let i = 0; i < 9; i++) b.add(sph(0.12, 8, 6), 'paint', i % 2 ? '#8f6434' : c3, [s * (0.58 - i * 0.012), 1.35 - i * 0.12, 0.18 - (i % 3) * 0.17], [0, 0, s * 0.1], [0.3, 1.1, 0.8]);
      b.add(sph(0.26, 28, 18), 'paint', c2, [s * 0.21, 1.86, 0.33], [0, s * 0.25, 0], [1, 1, 0.42]); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; b.add(rod([s * 0.21 + Math.cos(a) * 0.15, 1.86 + Math.sin(a) * 0.15, 0.44], [s * 0.22 + Math.cos(a) * 0.27, 1.86 + Math.sin(a) * 0.27, 0.38], 0.018, 4), 'paint', c3); }
      b.add(sph(0.155, 24, 16), 'gloss', '#ffb22e', [s * 0.2, 1.87, 0.42], null, [1, 1, 0.5]); b.add(sph(0.09, 18, 12), 'gloss', '#120c08', [s * 0.195, 1.87, 0.475], null, [1, 1, 0.5]); b.add(sph(0.024, 8, 6), 'glow', '#ffffff', [s * 0.195 + 0.035, 1.91, 0.52]);
      b.add(new THREE.ConeGeometry(0.12, 0.42, 10), 'paint', c3, [s * 0.34, 2.24, 0.02], [0.1, 0, -s * 0.45]); for (let i = -1; i < 2; i++) b.add(sph(0.06, 8, 6), 'paint', '#d8952c', [s * 0.18 + i * 0.075, 0.24, 0.42], null, [0.7, 0.7, 1.5]); }
    b.add(new THREE.ConeGeometry(0.07, 0.24, 10), 'gloss', '#d8952c', [0, 1.74, 0.52], [2.75, 0, 0]); });
  return wrap(b, { ao: 0.55, aoH: 0.35 });
}

export function makeBalance() { // Balkenwaage mit Newtons Apfel
  const root = new THREE.Group(), b = new Build();
  b.add(lathe([[0, 0], [0.95, 0], [0.95, 0.1], [0.8, 0.18], [0.3, 0.3], [0.14, 0.45], [0.1, 0.8], [0.1, 3.1], [0.16, 3.2], [0.08, 3.35], [0, 3.35]], 44), 'brass', BR); b.add(torus(0.95, 0.03, 44, 6), 'brass', '#f3cd7a', [0, 0.1, 0], [Math.PI / 2, 0, 0]); b.add(sph(0.15), 'brass', '#f3cd7a', [0, 3.45, 0]); b.add(sph(0.14), 'brass', '#f3cd7a', [0, 1.7, 0], null, [1, 0.6, 1]); root.add(b.finish({ ao: 0.5, aoH: 0.3 }));
  const beam = new Build(); beam.add(tube([[-1.5, -0.06, 0], [-0.8, 0.1, 0], [0, 0.02, 0], [0.8, 0.1, 0], [1.5, -0.06, 0]], 0.05, 50, 10), 'brass', '#f0c469'); beam.add(rod([0, 0, 0.08], [0, -0.85, 0.08], 0.025, 6, 0.008), 'brass', '#f0c469'); for (const s of [-1, 1]) beam.add(sph(0.08, 12, 8), 'brass', BR, [s * 1.5, -0.06, 0]); const B = beam.finish({ ao: 0 }); B.position.y = 3.1; root.add(B);
  const pans = [-1, 1].map((s) => { const p = new Build(); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; for (let k = 0; k < 13; k++) p.add(torus(0.032, 0.01, 8, 4), 'brass', BR, [Math.cos(a) * 0.55 * k / 12, -0.05 - k * 0.12, Math.sin(a) * 0.55 * k / 12], [0, (k % 2) * Math.PI / 2 + a, 0]); }
    p.add(lathe(spline([[0, -1.72], [0.35, -1.68], [0.56, -1.56], [0.62, -1.48], [0.56, -1.53], [0.33, -1.64], [0, -1.68]], 30), 40), 'brass', '#e8bc62');
    if (s < 0) { p.add(lathe(spline([[0, -1.62], [0.13, -1.66], [0.3, -1.56], [0.4, -1.32], [0.36, -1.08], [0.2, -0.99], [0.05, -1.05], [0, -1.08]], 40), 40), 'gloss', (v) => (Math.sin(Math.atan2(v.z, v.x) * 2 + 1) > 0.55 ? '#e8b23a' : '#c9252d')); p.add(tube([[0, -1.08, 0], [0.02, -0.95, 0], [0.08, -0.82, 0]], 0.02, 8, 5), 'paint', '#5a3a1c'); p.add(sph(0.14, 14, 8), 'gloss', '#5fa83a', [0.17, -0.86, 0], [0, 0, 0.5], [1, 0.12, 0.5]); }
    else [[0, 0.17, 0.42, 0], [0.3, 0.1, 0.26, 0.1], [-0.25, 0.08, 0.2, 0.16]].forEach(([x, r, h, z]) => { p.add(cyl(r, r, h, 24), 'brass', '#f0c469', [x, -1.66, z]); p.add(sph(r * 0.45, 12, 8), 'brass', '#f3cd7a', [x, -1.66 + h + r * 0.3, z]); });
    const g = p.finish({ ao: 0 }); root.add(g); return g; });
  root.tick = (t) => { const a = Math.sin(t * 0.9) * 0.075; B.rotation.z = a; pans.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(s * 1.5 * Math.cos(a), 3.04 + s * 1.5 * Math.sin(a), 0); p.rotation.z = Math.sin(t * 0.9 - 0.7) * 0.03; }); };
  return root;
}

export function makeCradle() { // Newtonpendel
  const root = new THREE.Group(), b = new Build(), w = 2.3, d = 1.2, h = 2.1, n = 5, r = 0.2;
  b.add(box(w + 0.5, 0.16, d + 0.4, 0.05), 'wood', '#3c2415'); for (const z of [-1, 1]) b.add(tube([[-w / 2, 0.1, z * d / 2], [-w / 2, h - 0.15, z * d / 2], [-w / 2 + 0.12, h, z * d / 2], [w / 2 - 0.12, h, z * d / 2], [w / 2, h - 0.15, z * d / 2], [w / 2, 0.1, z * d / 2]], 0.05, 60, 10, false, 'chordal'), 'steel', ST); root.add(b.finish({ ao: 0.4, aoH: 0.3 }));
  const L = 1.35, balls = Array.from({ length: n }, (_, i) => { const k = new Build(); k.add(sph(r, 32, 22), 'steel', '#f2f5f7', [0, -L, 0]); for (const z of [-1, 1]) k.add(rod([0, -L + r, 0], [0, 0, z * d / 2], 0.009, 4), 'steel', '#ffffff'); const g = k.finish({ ao: 0 }); g.position.set((i - 2) * r * 2.002, h, 0); root.add(g); return g; });
  root.tick = (t) => { const s = Math.sin(t * 3.1) * 0.72; balls.forEach((g, i) => { g.rotation.z = (i === 0 ? Math.min(0, s) : i === n - 1 ? Math.max(0, s) : 0); }); };
  return root;
}

export function makeBoard() { // Tafel mit Formeln
  const root = new THREE.Group(), b = new Build(), w = 3.9, h = 2.5;
  for (const s of [-1, 1]) { b.add(rod([s * 1.45, 0, 0.35], [s * 0.95, 4.35, -0.25], 0.075, 8), 'wood', '#8a5730'); } b.add(rod([0, 0, -1.2], [0, 4.2, -0.3], 0.07, 8), 'wood', '#7a4a28'); b.add(rod([-1.35, 0.95, 0.24], [1.35, 0.95, 0.24], 0.06, 8), 'wood', '#8a5730');
  const tilt = -0.13; b.at([0, 1.35, 0.32], [tilt, 0, 0], 1, () => { for (const y of [0, h - 0.12]) b.add(box(w, 0.14, 0.14, 0.03), 'wood', '#9a6238', [0, y, 0]); for (const s of [-1, 1]) b.add(box(0.14, h, 0.14, 0.03), 'wood', '#9a6238', [s * (w / 2 - 0.07), 0, 0]); b.add(box(w * 0.7, 0.05, 0.2, 0.01), 'wood', '#9a6238', [0, -0.03, 0.14]); b.add(rod([-0.5, 0.07, 0.17], [-0.15, 0.07, 0.17], 0.035, 8), 'matte', '#ffffff'); b.add(rod([0, 0.07, 0.17], [0.25, 0.07, 0.19], 0.035, 8), 'matte', '#f2c230'); });
  root.add(b.finish({ ao: 0.3 }));
  const t = tex(canvas(1536, 960, (g, W, H) => {
    g.fillStyle = '#17443b'; g.fillRect(0, 0, W, H); const r = rng(6); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(255,255,255,${r() * 0.045})`; g.lineWidth = 8 + r() * 40; g.beginPath(); const x = r() * W, y = r() * H; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 420, y + (r() - 0.5) * 120); g.stroke(); }
    const f = '"Bradley Hand", "Segoe Print", "Chalkboard SE", "Comic Sans MS", ' + SERIF; g.fillStyle = g.strokeStyle = '#f7f3e6'; g.lineCap = 'round'; g.textBaseline = 'middle'; g.textAlign = 'center';
    g.font = `600 78px ${f}`; g.fillText('6 CO₂ + 6 H₂O  →  C₆H₁₂O₆ + 6 O₂', W / 2, 120, W - 110); g.strokeStyle = '#f2c94c'; g.lineWidth = 6; g.beginPath(); g.moveTo(80, 190); g.bezierCurveTo(500, 178, 900, 200, W - 90, 184); g.stroke();
    g.fillStyle = '#ffd97a'; g.font = `600 88px ${f}`; g.fillText('p · V = n · R · T', 420, 310, 700); g.fillStyle = '#9fe0ff'; g.fillText('E = m · c²', 380, 470); g.fillStyle = '#ffb3b8'; g.font = `600 70px ${f}`; g.fillText('A = T     G ≡ C', 390, 625, 680); g.fillStyle = '#f7f3e6'; g.font = `600 66px ${f}`; g.fillText('pH = −lg c(H₃O⁺)', 420, 790, 700);
    g.strokeStyle = '#f7f3e6'; g.lineWidth = 9; g.save(); g.translate(1130, 560); const hx = (R, q) => { g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(R * Math.sin(i * Math.PI / 3), -R * Math.cos(i * Math.PI / 3)); g.stroke(); }; hx(170); for (let i = 0; i < 3; i++) { const a = i * 2 * Math.PI / 3 + 0.12, c = a + Math.PI / 3 - 0.24; g.beginPath(); g.moveTo(138 * Math.sin(a), -138 * Math.cos(a)); g.lineTo(138 * Math.sin(c), -138 * Math.cos(c)); g.stroke(); } g.font = `600 58px ${f}`; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(170 * Math.sin(a), -170 * Math.cos(a)); g.lineTo(224 * Math.sin(a), -224 * Math.cos(a)); g.stroke(); g.fillText('H', 256 * Math.sin(a), -256 * Math.cos(a)); } g.restore(); g.font = `italic 46px ${f}`; g.fillText('Benzol  C₆H₆', 1130, 880);
  }), { srgb: true, aniso: 16 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.2, h - 0.2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 })); m.receiveShadow = true; const g = new THREE.Group(); g.position.set(0, 1.35, 0.32); g.rotation.x = tilt; m.position.set(0, h / 2, 0.02); g.add(m); root.add(g);
  return root;
}

// ---------- Moleküle (Kugel-Stab) ----------
const EL = { C: ['#3a3f45', 0.3], H: ['#f7f7f4', 0.19], O: ['#e0322b', 0.29], N: ['#2f62d8', 0.29] };
const CAFF = `H -3.3804130 -1.1272367 0.5733036|N 0.9668296 -1.0737425 -0.8198227|C 0.0567293 0.8527195 0.3923156|N -1.3751742 -1.0212243 -0.0570552|C -1.2615018 0.2590713 0.5234135|C -0.3068337 -1.6836331 -0.7169344|C 1.1394235 0.1874122 -0.2700900|N 0.5602627 2.0839095 0.8251589|O -0.4926797 -2.8180554 -1.2094732|C -2.6328073 -1.7303959 -0.0060953|O -2.2301338 0.7988624 1.0899730|H 2.5496990 2.9734977 0.6229590|C 2.0527432 -1.7360887 -1.4931279|H -2.4807715 -2.7269528 0.4882631|H -3.0089039 -1.9025254 -1.0498023|H 2.9176101 -1.8481516 -0.7857866|H 2.3787863 -1.1211917 -2.3743655|H 1.7189877 -2.7489920 -1.8439205|C -0.1518450 3.0970046 1.5348347|C 1.8934096 2.1181245 0.4193193|N 2.2861252 0.9968439 -0.2440298|H -0.1687028 4.0436553 0.9301094|H 0.3535322 3.2979060 2.5177747|H -1.2074498 2.7537592 1.7203047`;
const parse = (s) => s.split('|').map((l) => { const [e, x, y, z] = l.split(' '); return { e, p: V(+x, +y, +z) }; });
export function bondsOf(at) { const o = []; for (let i = 0; i < at.length; i++) for (let j = 0; j < i; j++) { const h = (at[i].e === 'H') + (at[j].e === 'H'), d = at[i].p.distanceTo(at[j].p); if (h < 2 && d < (h ? 1.25 : 1.65)) o.push([i, j]); } return o; }
export const caffeine = () => parse(CAFF);
const water = () => { const a = 104.5 / 2 * Math.PI / 180, l = 0.96; return [{ e: 'O', p: V(0, 0, 0) }, { e: 'H', p: V(Math.sin(a) * l, -Math.cos(a) * l, 0) }, { e: 'H', p: V(-Math.sin(a) * l, -Math.cos(a) * l, 0) }]; };
const methane = () => { const l = 1.09 / Math.sqrt(3); return [{ e: 'C', p: V() }, ...[[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]].map((v) => ({ e: 'H', p: V(...v).multiplyScalar(l) }))]; };
function molecule(at, scale, k = 1) { const b = new Build(); for (const a of at) b.add(sph(EL[a.e][1] * k, 26, 18), 'gloss', EL[a.e][0], a.p.toArray()); for (const [i, j] of bondsOf(at)) { const m = at[i].p.clone().add(at[j].p).multiplyScalar(0.5); b.add(rod(at[i].p, m, 0.095 * k, 12), 'gloss', EL[at[i].e][0]); b.add(rod(at[j].p, m, 0.095 * k, 12), 'gloss', EL[at[j].e][0]); } const g = b.finish({ ao: 0 }); g.scale.setScalar(scale); return g; }
export function makeCaffeine() { const r = new THREE.Group(), m = molecule(caffeine(), 0.5, 1.15), b = new Build(); b.add(cyl(0.62, 0.55, 0.14, 40), 'wood', '#5a3420'); b.add(torus(0.6, 0.025, 40, 6), 'brass', BR, [0, 0.1, 0], [Math.PI / 2, 0, 0]); b.add(rod([0, 0.1, 0], [0, 1.4, 0], 0.035, 8), 'brass', BR); r.add(b.finish({ ao: 0.4, aoH: 0.2 })); const h = new THREE.Group(); h.position.y = 2.25; { const a = caffeine(), n = a[4].p.clone().sub(a[2].p).cross(a[6].p.clone().sub(a[2].p)).normalize(); m.quaternion.setFromUnitVectors(n, V(0, 0, 1)); } h.add(m); r.add(h); r.tick = (t) => { h.rotation.y = -0.2 + Math.sin(t * 0.35) * 0.5; }; return r; }
export function makeWater() { const r = new THREE.Group(); const a = molecule(water(), 0.95, 1.5); a.position.set(0, 1.18, 0); r.add(a); const c = molecule(methane(), 0.62, 1.4); c.position.set(1.7, 0.62, 0.35); c.rotation.set(0.62, 0.5, 0.6); r.add(c); return r; }

export function makeCubes() { // Elementwürfel mit Ordnungszahl und Atommasse
  const root = new THREE.Group(), E = [['H', 1, '1,008', '#d9534a'], ['C', 6, '12,011', '#3f7f6a'], ['N', 7, '14,007', '#3a6fb8'], ['O', 8, '15,999', '#d98a2b'], ['P', 15, '30,974', '#8a4fa8'], ['S', 16, '32,06', '#d6b02a'], ['Au', 79, '196,97', '#b88a2a'], ['Fe', 26, '55,845', '#6b7480']];
  const at = tex(canvas(1024, 512, (g) => E.forEach(([s, z, m, c], i) => { const x = (i % 4) * 256, y = (i >> 2) * 256; g.fillStyle = c; g.fillRect(x, y, 256, 256); const q = g.createLinearGradient(x, y, x + 256, y + 256); q.addColorStop(0, 'rgba(255,255,255,.16)'); q.addColorStop(1, 'rgba(0,0,0,.16)'); g.fillStyle = q; g.fillRect(x, y, 256, 256); g.strokeStyle = g.fillStyle = '#fff6de'; g.lineWidth = 5; g.strokeRect(x + 20, y + 20, 216, 216); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 118px ${SERIF}`; g.fillText(s, x + 128, y + 138); g.font = `600 36px ${SERIF}`; g.textAlign = 'left'; g.fillText(String(z), x + 34, y + 50); g.textAlign = 'right'; g.font = `500 27px ${SERIF}`; g.fillText(m, x + 222, y + 212); })), { srgb: true, aniso: 16 });
  const mat = new THREE.MeshPhysicalMaterial({ map: at, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  // Position, Drehung, Größe
  const L = [[0, 0, 0, 0.25], [1.12, 0, 0.18, -0.2], [0.52, 0.98, 0.08, 0.05], [2.3, 0, -0.35, 0.5], [-1.2, 0, 0.45, -0.35], [3.1, 0, 0.75, 0.1], [-2.0, 0, -0.55, 0.6], [1.75, 0, 1.25, 0.8]], ord = [1, 0, 3, 2, 4, 5, 6, 7];
  L.forEach(([x, y, z, r], n) => { const i = ord[n], s = 0.96, g = box(s, s, s, 0.07), U = g.attributes.uv, P = g.attributes.position, N = g.attributes.normal; // UV je Seite neu
    for (let k = 0; k < P.count; k++) { const ax = Math.abs(N.getX(k)), ay = Math.abs(N.getY(k)), az = Math.abs(N.getZ(k)), px = P.getX(k) / s + 0.5, py = P.getY(k) / s, pz = P.getZ(k) / s + 0.5; let u, v; if (ay >= ax && ay >= az) { u = px; v = 1 - pz; } else if (ax >= az) { u = N.getX(k) > 0 ? 1 - pz : pz; v = py; } else { u = N.getZ(k) > 0 ? px : 1 - px; v = py; } U.setXY(k, ((i % 4) + u) / 4, 1 - ((i >> 2) + 1 - v) / 2); }
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.position.set(x, y, z); m.rotation.y = r; root.add(m); });
  return root;
}

export function makeBohr() { // Kohlenstoffatom im Schalenmodell: 6 p, 6 n, Schalen 2 und 4
  const root = new THREE.Group(), b = new Build(); b.add(lathe([[0, 0], [0.85, 0], [0.85, 0.12], [0.6, 0.2], [0.12, 0.34], [0.06, 0.6], [0.05, 1.7], [0, 1.7]], 40), 'brass', BR); root.add(b.finish({ ao: 0.5, aoH: 0.3 }));
  const h = new THREE.Group(); h.position.y = 2.15; root.add(h); const n = new Build(), r = rng(2); for (let i = 0; i < 12; i++) { const y = 1 - (i + 0.5) / 6, a = i * 2.39996, k = Math.sqrt(1 - y * y); n.add(sph(0.15, 20, 14), 'gloss', i % 2 ? '#e0453a' : '#4a7fd8', [Math.cos(a) * k * 0.23, y * 0.23, Math.sin(a) * k * 0.23]); } h.add(n.finish({ ao: 0 }));
  const sh = [[0.78, 2, [0.5, 0, 0.35]], [1.35, 4, [-0.35, 0, -0.3]]].map(([R, c, e], j) => { const g = new THREE.Group(); g.rotation.set(...e); const q = new Build(); q.add(torus(R, 0.022, 90, 8), 'brass', '#f3cd7a', null, [Math.PI / 2, 0, 0]); g.add(q.finish({ ao: 0 })); const s = new THREE.Group(); g.add(s); for (let i = 0; i < c; i++) { const m = new THREE.Mesh(sph(0.085, 18, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.9, 2.3) })); const a = i / c * 6.2832; m.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); s.add(m); } h.add(g); return [g, s, j]; });
  root.tick = (t) => sh.forEach(([g, s, j]) => { s.rotation.y = t * (j ? 0.9 : -1.7); g.rotation.y = t * 0.12; }); return root;
}

export function makeBulb() { // Glühbirne auf Messingständer als Laterne
  const b = new Build(); b.add(lathe([[0, 0], [0.4, 0], [0.4, 0.07], [0.28, 0.14], [0.09, 0.26], [0.06, 0.5], [0.055, 2.1], [0.12, 2.16], [0.2, 2.24], [0.2, 2.3], [0, 2.3]], 30), 'enamel', IR); b.add(torus(0.075, 0.03, 20, 6), 'brass', BR, [0, 1.2, 0], [Math.PI / 2, 0, 0]); for (let i = 0; i < 4; i++) b.add(torus(0.165, 0.028, 26, 6), 'brass', BR, [0, 2.34 + i * 0.06, 0], [Math.PI / 2 + 0.06, 0, 0]);
  b.add(lathe(spline([[0.15, 2.56], [0.2, 2.68], [0.38, 2.95], [0.42, 3.2], [0.3, 3.46], [0.0, 3.56]], 30), 36), 'glass', '#fff3d8'); b.add(rod([-0.04, 2.55, 0], [-0.13, 3.05, 0], 0.012, 5), 'steel', ST); b.add(rod([0.04, 2.55, 0], [0.13, 3.05, 0], 0.012, 5), 'steel', ST);
  const f = []; for (let i = 0; i <= 60; i++) { const a = i / 60; f.push([lerp(-0.13, 0.13, a), 3.05 + Math.sin(a * Math.PI) * 0.1 + Math.cos(a * 44) * 0.035, Math.sin(a * 44) * 0.035]); } b.add(tube(f, 0.018, 90, 6), 'window', '#ffd27a'); b.add(sph(0.15, 14, 10), 'window', '#ff9b36', [0, 3.08, 0], null, [1.1, 0.8, 0.7]);
  return wrap(b, { ao: 0.5, aoH: 0.3 });
}
export function makeCrystals(col = '#1f6fe0', seed = 1, n = 11) { // Kupfersulfat-Kristalle
  const b = new Build(), r = rng(seed); for (let i = 0; i < n; i++) { const a = r() * 6.28, q = Math.sqrt(i / n) * 0.75, h = lerp(1.25, 0.3, i / n) * (0.8 + r() * 0.4), w = lerp(0.3, 0.14, i / n); const g = new THREE.CylinderGeometry(w * 0.86, w, h, 6, 1).toNonIndexed().translate(0, h / 2, 0), c = new THREE.ConeGeometry(w * 0.86, w * 0.9, 6, 1).toNonIndexed().translate(0, h + w * 0.45, 0); g.computeVertexNormals(); c.computeVertexNormals(); const R = [Math.sin(a) * q * 0.75 + (r() - 0.5) * 0.15, r() * 3, -Math.cos(a) * q * 0.75]; for (const x of [g, c]) b.add(x, 'crystal', col, [Math.cos(a) * q, -0.05, Math.sin(a) * q], [Math.sin(a) * q * 0.75, 0, -Math.cos(a) * q * 0.75]); }
  return wrap(b, { ao: 0 });
}
