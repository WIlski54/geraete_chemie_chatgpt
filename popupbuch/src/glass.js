// Laborglas und Heizgeräte
import * as THREE from 'three';
import { Build, V, box, cyl, sph, ico, lathe, spline, torus, tube, rod, extr, rng, lerp } from './kit.js';
import { canvas, tex } from './textures.js';

const ST = '#cfd5da', BR = '#d9a94c';
// Flüssigkeit als Drehkörper aus der Innenkontur bis zur Füllhöhe, mit Meniskus
function fill(b, prof, level, col, p, gap = 0.05) {
  const pts = []; let rl = 0;
  for (let i = 0; i < prof.length; i++) { const [r, y] = prof[i]; if (y > level) { const [r0, y0] = prof[i - 1], t = (level - y0) / (y - y0 || 1); rl = r0 + (r - r0) * t - gap; break; } pts.push([Math.max(r - gap, 0), Math.max(y, gap)]); }
  pts.push([rl, level], [rl * 0.96, level - 0.03], [rl * 0.8, level - 0.045], [0, level - 0.045]); b.add(lathe(pts, 48), 'liquid', col, p); return rl;
}
const rimRing = (b, r, y, p, k = 0.045) => b.add(torus(r, k, 48, 8), 'glass', '#ffffff', [p[0], p[1] + y, p[2]], [Math.PI / 2, 0, 0]);

const tint = (a, c, y0, y1) => { const A = new THREE.Color(a), B = new THREE.Color(c), C = new THREE.Color(); return (v) => '#' + C.copy(A).lerp(B, Math.min(1, Math.max(0, (v.y - y0) / (y1 - y0)))).getHexString(); };
export const erlProfile = (R, H, n) => [[0, 0], [R * 0.9, 0], [R * 0.98, H * 0.018], [R, H * 0.05], [R * 0.975, H * 0.09], ...spline([[R * 0.93, H * 0.14], [n * 1.5, H * 0.62], [n * 1.06, H * 0.71], [n, H * 0.78]], 16), [n, H * 0.96], [n * 1.12, H * 0.985], [n * 1.2, H]];
export function erlenmeyer(b, p, R, H, n, level, col) {
  const pr = erlProfile(R, H, n); b.add(lathe(pr, 64), 'glass', '#ffffff', p); rimRing(b, n * 1.2, H, p); if (level) fill(b, pr, level, col, p); return pr;
}
export function roundFlask(b, p, R, n, nh, level, col) { const pr = []; const a1 = Math.PI - Math.asin(n / R); for (let i = 0; i <= 40; i++) { const a = i / 40 * a1; pr.push([Math.sin(a) * R, R - Math.cos(a) * R]); } pr.push([n, R * 2 + nh * 0.5], [n, R * 2 + nh]); b.add(lathe(pr, 56), 'glass', '#ffffff', p); rimRing(b, n, R * 2 + nh, p, 0.05); if (level) fill(b, pr, level, col, p); return pr; }
export function beaker(b, p, R, H, level, col) { const pr = [[0, 0], [R * 0.93, 0], [R, H * 0.05], [R, H * 0.95], [R * 1.08, H]]; b.add(lathe(pr, 48), 'glass', '#ffffff', p); rimRing(b, R * 1.08, H, p, 0.035); if (level) fill(b, pr, level, col, p); for (let i = 1; i < 6; i++) b.add(torus(R * 1.005, 0.01, 14, 5, i % 2 ? 0.35 : 0.6), 'paint', '#ffffff', [p[0], p[1] + H * (0.12 + i * 0.13), p[2]], [Math.PI / 2, 0, -Math.PI / 2 - 0.4]); }
export function testTube(b, p, r, h, level, col, rot) { b.at(p, rot, 1, () => { const pr = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; pr.push([Math.sin(a) * r, r - Math.cos(a) * r]); } pr.push([r, h * 0.96], [r * 1.15, h]); b.add(lathe(pr, 28), 'glass', '#ffffff'); rimRing(b, r * 1.15, h, [0, 0, 0], 0.025); fill(b, pr, level, col, null, 0.025); }); }

export function makeHeroFlask() { // Erlenmeyerkolben auf Magnetrührer – hier starten die Zellen
  const root = new THREE.Group(), b = new Build(), D = { R: 2.0, H: 5.6, n: 0.62, y: 1.12, level: 2.0 };
  b.add(box(4.5, 0.78, 4.5, 0.18), 'paint', '#c9d2d6', [0, 0.08, 0]); b.add(box(4.2, 0.1, 4.2, 0.04), 'paint', '#2f3b42'); b.add(cyl(2.0, 1.96, 0.2, 64), 'steel', '#e4e8eb', [0, 0.86, 0]); b.add(cyl(1.92, 1.9, 0.05, 64), 'gloss', '#f5f3ee', [0, 1.06, 0]);
  for (const s of [-1, 1]) { b.add(cyl(0.3, 0.27, 0.22, 28), 'enamel', '#22343c', [s * 1.35, 0.46, 2.24], [Math.PI / 2, 0, 0]); b.add(box(0.045, 0.2, 0.03), 'paint', '#ffffff', [s * 1.35, 0.5, 2.46], [0, 0, s * 0.7]); for (let i = 0; i < 9; i++) { const a = -2.3 + i * 0.575; b.add(sph(0.022, 6, 5), 'paint', '#51636c', [s * 1.35 + Math.sin(a) * 0.4, 0.46 + Math.cos(a) * 0.36, 2.255]); } }
  b.add(box(0.8, 0.26, 0.04, 0.015), 'paint', '#0f2f33', [0, 0.33, 2.245]); b.add(sph(0.045, 10, 8), 'glow', '#59ffb0', [-0.62, 0.46, 2.26]);
  erlenmeyer(b, [0, D.y, 0], D.R, D.H, D.n, D.level, tint('#045b66', '#22c4a4', D.y + 0.2, D.y + D.level));
  root.add(b.finish({ ao: 0.6, aoH: 0.35 }));
  // Aufdruck und Skala auf dem Glasmantel
  const dt = tex(canvas(512, 512, (g) => {
    g.strokeStyle = g.fillStyle = 'rgba(255,255,255,.96)'; g.lineWidth = 7; g.font = '700 64px Georgia, serif'; g.textAlign = 'center'; g.fillText('500 ml', 256, 76);
    g.textAlign = 'left'; g.font = '600 42px Georgia, serif';
    for (let i = 0; i < 6; i++) { const y = 150 + i * 62; g.beginPath(); g.moveTo(140, y); g.lineTo(i % 2 ? 214 : 268, y); g.stroke(); if (i % 2 === 0) g.fillText(String(400 - i * 50), 286, y + 14); }
  }), { srgb: true });
  const y0 = D.H * 0.16, y1 = D.H * 0.5, rad = (y) => lerp(D.R * 0.92, D.n * 1.62, (y - D.H * 0.14) / (D.H * 0.44)) + 0.02;
  const g = new THREE.CylinderGeometry(rad(y1), rad(y0), y1 - y0, 24, 1, true, -0.5, 1.0).translate(0, D.y + (y0 + y1) / 2, 0);
  const dec = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: dt, transparent: true, opacity: 0.8, depthWrite: false })); dec.renderOrder = 7; dec.rotation.y = -0.25; root.add(dec);
  // Rührfisch
  const st = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.8, 6, 14).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 })); st.position.y = D.y + 0.2; root.add(st);
  // Bläschen
  const N = 60, r = rng(8), bub = new THREE.InstancedMesh(sph(1, 10, 8), new THREE.MeshPhysicalMaterial({ color: '#d8fff6', transparent: true, opacity: 0.55, roughness: 0.05, emissive: '#7dffe2', emissiveIntensity: 0.5 }), N); bub.renderOrder = 2; bub.frustumCulled = false; root.add(bub);
  const B = Array.from({ length: N }, () => ({ a: r() * 6.28, q: Math.sqrt(r()), o: r(), s: 0.03 + r() * 0.06, v: 0.16 + r() * 0.25 })), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = V(), S = V();
  root.light = new THREE.PointLight('#38ffd2', 0, 9, 1.8); root.light.position.set(0, D.y + 1.2, 0); root.add(root.light);
  root.tick = (t, boil = 0) => {
    st.rotation.y = t * 9;
    B.forEach((x, i) => { const k = (x.o + t * x.v * (1 + boil * 2.5)) % 1, top = boil > 0.05 ? D.level + boil * 3.6 : D.level, y = 0.15 + k * (top - 0.15), rr = y < D.level ? lerp(D.R * 0.9, D.R * 0.62, y / D.level) : lerp(D.R * 0.62, D.n * 0.8, Math.min(1, (y - D.level) / 2)), a = x.a + t * 1.2; const on = i < 34 || boil > 0.05; P.set(Math.cos(a) * rr * x.q * 0.92, D.y + y, Math.sin(a) * rr * x.q * 0.92); S.setScalar(on ? x.s * (0.6 + k * 0.7) * (y > D.level ? 1.6 : 1) : 0.0001); M.compose(P, Q, S); bub.setMatrixAt(i, M); });
    bub.instanceMatrix.needsUpdate = true; root.light.intensity = (5 + Math.sin(t * 2.1) + boil * 14) * root.on;
  };
  root.on = 0; root.dims = D; return root;
}

function stand(b, x, z, h) { b.add(box(1.5, 0.14, 1.0, 0.04), 'enamel', '#2b3a42', [x, 0, z]); b.add(cyl(0.055, 0.055, h, 14), 'steel', ST, [x, 0.1, z + 0.3 * 0]); b.add(sph(0.075, 12, 8), 'steel', ST, [x, h + 0.1, z]); }
function clampArm(b, x, y, z, tx, tz, r) { b.add(box(0.24, 0.26, 0.24, 0.04), 'enamel', '#7a2f2a', [x, y - 0.13, z]); b.add(rod([x - 0.2, y, z], [x - 0.36, y, z], 0.035, 8), 'steel', ST); const d = Math.hypot(tx - x, tz - z), ux = (tx - x) / d, uz = (tz - z) / d; b.add(rod([x, y, z], [tx - ux * (r + 0.1), y, tz - uz * (r + 0.1)], 0.045, 10), 'steel', ST); b.add(torus(r + 0.045, 0.045, 30, 8, 5.2), 'steel', ST, [tx, y, tz], [Math.PI / 2, 0, Math.atan2(-uz, -ux) * -1 + 0.55]); }

export function makeDistillation() { // Destille: Siedekolben, Thermometer, Liebigkühler, Vorlage
  const root = new THREE.Group(), b = new Build();
  const fx = -2.5, fy = 2.25, R = 0.86;
  // Bunsenbrenner
  b.add(lathe([[0, 0], [0.55, 0], [0.55, 0.08], [0.42, 0.14], [0.16, 0.2], [0.14, 0.3], [0, 0.3]], 32), 'enamel', '#2b3a42', [fx, 0, 0]); b.add(cyl(0.12, 0.12, 0.95, 20), 'brass', BR, [fx, 0.28, 0]); b.add(cyl(0.17, 0.17, 0.2, 20), 'brass', '#c08e38', [fx, 0.42, 0]); b.add(cyl(0.06, 0.06, 0.1, 10), 'paint', '#3b2a12', [fx, 0.48, 0.13], [Math.PI / 2, 0, 0]);
  b.add(tube([[fx - 0.1, 0.24, 0.05], [fx - 0.7, 0.2, 0.2], [fx - 1.0, 0.08, 0.7], [fx - 0.7, 0.08, 1.4]], 0.075, 26, 8), 'paint', '#d8643a');
  // Dreifuß mit Drahtnetz
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; b.add(rod([fx + Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95], [fx + Math.cos(a) * 0.78, fy - 0.1, Math.sin(a) * 0.78], 0.045, 8), 'enamel', '#2b3a42'); } b.add(torus(0.8, 0.05, 40, 8), 'enamel', '#2b3a42', [fx, fy - 0.1, 0], [Math.PI / 2, 0, 0]);
  for (let i = -6; i <= 6; i++) { b.add(rod([fx - 0.78, fy - 0.03, i * 0.125], [fx + 0.78, fy - 0.03, i * 0.125], 0.012, 4), 'steel', '#8d959b'); b.add(rod([fx + i * 0.125, fy - 0.03, -0.78], [fx + i * 0.125, fy - 0.03, 0.78], 0.012, 4), 'steel', '#8d959b'); }
  roundFlask(b, [fx, fy, 0], R, 0.21, 0.5, 0.82, tint('#a8480c', '#f0a03a', fy, fy + 0.82));
  // Destillierbrücke mit Thermometer (Kugel auf Höhe des Abgangs)
  const top = fy + R * 2 + 0.45, ty = top + 0.75;
  b.add(cyl(0.18, 0.18, 1.35, 24, true), 'glass', '#ffffff', [fx, top - 0.25, 0]); b.add(cyl(0.235, 0.215, 0.26, 20), 'paint', '#b5784a', [fx, top + 1.02, 0]);
  b.add(cyl(0.04, 0.04, 1.7, 10), 'glass', '#ffffff', [fx, ty + 0.02, 0]); b.add(cyl(0.018, 0.018, 1.0, 6), 'paint', '#e03b2f', [fx, ty, 0]); b.add(sph(0.06, 12, 8), 'paint', '#e03b2f', [fx, ty, 0]); for (let i = 0; i < 8; i++) b.add(box(0.05, 0.008, 0.01), 'paint', '#334', [fx + 0.02, ty + 0.62 + i * 0.12, 0.042]);
  const a0 = V(fx + 0.16, ty - 0.02, 0), a1 = V(fx + 0.8, ty - 0.2, 0), dir = V(1, -0.47, 0).normalize(), c0 = a1.clone(), c1 = c0.clone().addScaledVector(dir, 3.7);
  b.add(rod(a0, a1, 0.1, 18), 'glass', '#ffffff'); b.add(rod(c0, c1, 0.085, 16), 'glass', '#ffffff');
  const j0 = c0.clone().addScaledVector(dir, 0.35), j1 = c0.clone().addScaledVector(dir, 3.05);
  b.add(rod(j0, j1, 0.25, 32), 'glass', '#ffffff'); b.add(rod(j0.clone().addScaledVector(dir, 0.04), j1.clone().addScaledVector(dir, -0.04), 0.215, 24), 'liquid', '#5fb8e8');
  for (const e of [j0, j1]) b.add(rod(e.clone().addScaledVector(dir, -0.06), e.clone().addScaledVector(dir, 0.06), 0.265, 28), 'glass', '#ffffff');
  const n = V(0.47, 1, 0).normalize(), low = j1.clone().addScaledVector(dir, -0.3), high = j0.clone().addScaledVector(dir, 0.3); // Wasser: unten hinein, oben hinaus
  b.add(rod(low, low.clone().addScaledVector(n, -0.5), 0.075, 12), 'glass', '#ffffff'); b.add(rod(high, high.clone().addScaledVector(n, 0.5), 0.075, 12), 'glass', '#ffffff');
  const lh = low.clone().addScaledVector(n, -0.4), hh = high.clone().addScaledVector(n, 0.4);
  b.add(tube([lh, lh.clone().add(V(-0.25, -0.6, 0.1)), lh.clone().add(V(-0.6, -2.2, 0.5)), V(lh.x - 1.1, 0.1, 1.3), V(lh.x - 0.2, 0.1, 1.9)], 0.1, 44, 10), 'paint', '#4a8fc4'); b.add(tube([hh, hh.clone().add(V(0.25, 0.45, -0.1)), hh.clone().add(V(0.95, 0.35, -0.6)), hh.clone().add(V(1.1, -1.6, -1.1)), V(hh.x + 1.3, 0.12, -1.25)], 0.1, 50, 10), 'paint', '#d8643a');
  // Vorstoß und Vorlage
  const v0 = c1.clone(); b.add(tube([v0.clone().addScaledVector(dir, -0.1), v0.clone().addScaledVector(dir, 0.18), v0.clone().add(V(0.36, -0.36, 0)), v0.clone().add(V(0.38, -0.8, 0))], 0.13, 24, 14), 'glass', '#ffffff');
  const ex = v0.x + 0.38; erlenmeyer(b, [ex, 0.42, 0], 0.82, 1.75, 0.27, 0.42, '#9fd9ee'); b.add(cyl(0.95, 0.95, 0.12, 40), 'wood', '#8a5a34', [ex, 0.3, 0]); b.add(cyl(0.72, 0.8, 0.3, 40), 'wood', '#6b4226', [ex, 0, 0]);
  stand(b, fx, -1.15, 6.1); clampArm(b, fx, top - 0.05, -1.15, fx, 0, 0.21); const mc = c0.clone().addScaledVector(dir, 1.75); stand(b, mc.x, -1.15, 5.2); clampArm(b, mc.x, mc.y, -1.15, mc.x, 0, 0.25);
  root.add(b.finish({ ao: 0.6, aoH: 0.5 }));
  // rauschende Flamme: hellblauer Innenkegel, blauvioletter Außenkegel
  const f = new Build(); f.add(lathe(spline([[0.11, 0], [0.17, 0.25], [0.15, 0.6], [0.05, 0.95], [0, 1.02]], 24), 28), 'flame', '#3a62ff', [fx, 1.23, 0]); f.add(lathe(spline([[0.085, 0], [0.09, 0.15], [0.03, 0.42], [0, 0.46]], 18), 20), 'flame', '#7fe3ff', [fx, 1.24, 0]); root.add(f.finish({ ao: 0 }));
  root.light = new THREE.PointLight('#6f8dff', 0, 6, 2); root.light.position.set(fx, 1.7, 0.4); root.add(root.light);
  const N = 22, r = rng(5), bub = new THREE.InstancedMesh(sph(1, 8, 6), new THREE.MeshPhysicalMaterial({ color: '#ffe9c4', transparent: true, opacity: 0.6, roughness: 0.05, emissive: '#ffb45a', emissiveIntensity: 0.4 }), N + 1), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = V(), S = V(); bub.renderOrder = 2; bub.frustumCulled = false; root.add(bub);
  const B = Array.from({ length: N }, () => ({ a: r() * 6.28, q: Math.sqrt(r()), o: r(), s: 0.03 + r() * 0.05, v: 0.5 + r() * 0.5 }));
  root.on = 0;
  root.tick = (t) => {
    B.forEach((x, i) => { const k = (x.o + t * x.v) % 1, y = 0.08 + k * 0.72, rr = Math.sqrt(Math.max(0, R * R - (R - y) ** 2)) - 0.12; P.set(fx + Math.cos(x.a) * x.q * rr, fy + y, Math.sin(x.a) * x.q * rr); S.setScalar(x.s * (0.4 + k) * root.on + 0.0001); M.compose(P, Q, S); bub.setMatrixAt(i, M); });
    const k = (t * 0.7) % 1; P.set(ex, v0.y - 0.86 - k * k * (v0.y - 0.86 - 0.86), 0); S.set(0.045, 0.06, 0.045).multiplyScalar(root.on * Math.min(1, k * 8) + 0.0001); M.compose(P, Q, S); bub.setMatrixAt(N, M); bub.instanceMatrix.needsUpdate = true;
    root.light.intensity = root.on * (5 + Math.sin(t * 23) * 0.6 + Math.sin(t * 13.3));
  };
  return root;
}

export function makeRack() { // Reagenzglasgestell
  const b = new Build(), n = 6, w = 3.7, cols = ['#d6336c', '#f08c2e', '#f2c230', '#2fae66', '#2f7fd6', '#7d4bc9'];
  for (const s of [-1, 1]) b.add(box(0.14, 1.75, 0.8, 0.04), 'wood', '#8a5730', [s * w / 2, 0, 0]); b.add(box(w, 0.14, 0.8, 0.03), 'wood', '#8a5730', [0, 0.06, 0]);
  const top = new THREE.Shape([[-w / 2, -0.4], [w / 2, -0.4], [w / 2, 0.4], [-w / 2, 0.4]].map((p) => new THREE.Vector2(...p))); for (let i = 0; i < n; i++) { const h = new THREE.Path(); h.absarc(-1.45 + i * 0.58, 0, 0.215, 0, 7); top.holes.push(h); }
  for (const y of [0.86, 1.52]) b.add(extr(top, 0.1, 0.012, 20, 1), 'wood', '#a06a3c', [0, y, 0], [-Math.PI / 2, 0, 0]);
  for (let i = 0; i < n; i++) testTube(b, [-1.45 + i * 0.58, 0.2, 0], 0.18, 2.15, 0.8 + ((i * 7) % 5) * 0.14, cols[i]);
  const g = new THREE.Group(); g.add(b.finish({ ao: 0.6, aoH: 0.5 })); return g;
}
export function makeBench() { // Messzylinder, Becherglas mit Glasstab, Spritzflasche, Mörser
  const b = new Build();
  b.at([0, 0, 0], null, 1, () => { const pr = [[0, 0.14], [0.24, 0.16], [0.26, 0.3], [0.26, 2.75], [0.31, 2.85]]; b.add(cyl(0.52, 0.5, 0.1, 6), 'glass', '#fff'); b.add(cyl(0.5, 0.3, 0.1, 6), 'glass', '#fff', [0, 0.08, 0]); b.add(lathe(pr, 32), 'glass', '#fff'); rimRing(b, 0.31, 2.85, [0, 0, 0], 0.03); fill(b, pr, 1.75, '#3f7ff0', null, 0.03); for (let i = 0; i < 18; i++) b.add(torus(0.264, 0.008, 12, 4, i % 5 ? 0.5 : 1.0), 'paint', '#fff', [0, 0.45 + i * 0.125, 0], [Math.PI / 2, 0, -Math.PI / 2 - 0.45]); });
  beaker(b, [1.35, 0, 0.35], 0.72, 1.5, 0.75, '#e8447a'); b.add(rod([1.0, 0.12, 0.2], [2.25, 2.1, 0.7], 0.045, 10), 'glass', '#fff');
  b.at([2.95, 0, -0.3], null, 1, () => { // Mörser mit Pistill
    b.add(lathe(spline([[0, 0], [0.42, 0], [0.46, 0.1], [0.4, 0.2], [0.72, 0.55], [0.82, 0.95], [0.76, 0.97], [0.6, 0.6], [0.3, 0.36], [0, 0.32]], 50), 48), 'gloss', '#f3efe6'); b.add(rod([0.1, 0.42, 0.05], [0.72, 1.5, 0.25], 0.1, 16, 0.075), 'gloss', '#f3efe6'); b.add(sph(0.17), 'gloss', '#f3efe6', [0.1, 0.46, 0.05]); b.add(sph(0.12), 'wood', '#8a5730', [0.74, 1.54, 0.26]);
    const r = rng(3); for (let i = 0; i < 60; i++) { const a = r() * 6.3, q = Math.sqrt(r()) * 0.42; b.add(ico(0.035 + r() * 0.03, 0), 'gloss', '#2f7fd6', [Math.cos(a) * q, 0.42 + r() * 0.05, Math.sin(a) * q]); } });
  const g = new THREE.Group(); g.add(b.finish({ ao: 0.6, aoH: 0.4 })); return g;
}
export function makeShelf() { // Chemikalienregal
  const b = new Build(), w = 3.6, h = 5.2, r = rng(19), wood = '#6b4022';
  for (const s of [-1, 1]) b.add(box(0.16, h, 0.95, 0.03), 'wood', wood, [s * w / 2, 0, 0]); b.add(box(w, h - 0.1, 0.06), 'wood', '#4c2c17', [0, 0.05, -0.44]);
  b.add(box(w + 0.5, 0.16, 1.2, 0.04), 'wood', wood, [0, h, 0]); b.add(box(w + 0.3, 0.12, 1.08, 0.03), 'wood', '#7d4c2a', [0, h - 0.12, 0]);
  const ped = new THREE.Shape(); ped.moveTo(-w / 2, 0); ped.quadraticCurveTo(-w / 4, 0.1, -0.55, 0.62); ped.quadraticCurveTo(0, 0.95, 0.55, 0.62); ped.quadraticCurveTo(w / 4, 0.1, w / 2, 0); b.add(extr(ped, 0.12, 0.03), 'wood', wood, [0, h + 0.16, 0.2]); for (let i = 0; i < 3; i++) b.add(torus(0.24, 0.018, 36, 6), 'brass', BR, [0, h + 0.52, 0.37], [0, 0, i * Math.PI / 3], [1, 0.38, 1]);
  const cols = ['#7a3d14', '#2456a8', '#7a3d14', '#1f7a52', '#8c2a4a', '#7a3d14', '#5b3a93', '#b8691c'];
  for (let k = 0; k < 4; k++) { const y = 0.12 + k * 1.27; b.add(box(w, 0.1, 0.92, 0.02), 'wood', '#7d4c2a', [0, y, 0]); b.add(box(w, 0.05, 0.03), 'brass', BR, [0, y + 0.2, 0.44]);
    let x = -w / 2 + 0.36; let i = k * 3; while (x < w / 2 - 0.25) { const R = 0.2 + r() * 0.1, H = 0.5 + r() * 0.28, c = cols[i++ % cols.length], p = [x, y + 0.1, -0.05 + (r() - 0.5) * 0.16];
      b.add(lathe([[0, 0], [R * 0.95, 0], [R, 0.04], [R, H * 0.72], [R * 0.85, H * 0.84], [R * 0.42, H * 0.92], [R * 0.4, H * 1.06], [R * 0.52, H * 1.08], [R * 0.52, H * 1.12], [0, H * 1.12]], 24), 'bottle', c, p); b.add(lathe([[0, 0], [R * 0.34, 0], [R * 0.36, 0.08], [R * 0.6, 0.12], [R * 0.55, 0.2], [0, 0.22]], 18), r() < 0.5 ? 'gloss' : 'wood', r() < 0.5 ? '#efe7d6' : '#a9764a', [p[0], p[1] + H * 1.1, p[2]]);
      b.add(new THREE.CylinderGeometry(R * 1.02, R * 1.02, H * 0.38, 16, 1, true, -0.75, 1.5), 'matte', '#f7edd2', [p[0], p[1] + H * 0.4, p[2]]); for (let l = 0; l < 3; l++) b.add(new THREE.CylinderGeometry(R * 1.03, R * 1.03, 0.022, 10, 1, true, -0.5 + l * 0.05, 1.0 - l * 0.16), 'matte', l ? '#6d5a44' : '#b03a2e', [p[0], p[1] + H * (0.5 - l * 0.09), p[2]]);
      x += R * 2 + 0.1 + r() * 0.06; } }
  const g = new THREE.Group(); g.add(b.finish({ ao: 0.6, aoH: 0.6 })); return g;
}
