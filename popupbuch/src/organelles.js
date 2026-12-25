// Zellbestandteile in groß und mit Innenleben, für die Reise in die Zelle. y = 0 ist der Zellboden.
import * as THREE from 'three';
import { Build, V, box, cyl, sph, ico, lathe, torus, tube, rod, rng, lerp, clamp } from './kit.js';
import { ORG } from './cells.js';

const PI2 = Math.PI * 2;
// Netz an der Höhe y öffnen: Punkte darüber werden auf den Rand gelegt, Flächen darüber entfallen
export function clip(g, y) {
  const P = g.attributes.position, ix = g.index.array, out = []; for (let i = 0; i < ix.length; i += 3) if (P.getY(ix[i]) < y || P.getY(ix[i + 1]) < y || P.getY(ix[i + 2]) < y) out.push(ix[i], ix[i + 1], ix[i + 2]);
  for (let i = 0; i < P.count; i++) if (P.getY(i) > y) P.setY(i, y); g.setIndex(out); return g;
}
export function inside(g) { const ix = g.index.array, N = g.attributes.normal.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } for (let i = 0; i < N.length; i++) N[i] *= -1; return g; }
export function strip(A, B, closed = true) { // Band zwischen zwei Linien aus [x, y, z]
  const n = A.length, P = [], I = []; for (let i = 0; i < n; i++) P.push(...A[i], ...B[i]); for (let i = 0; i < (closed ? n : n - 1); i++) { const a = i * 2, c = ((i + 1) % n) * 2; I.push(a, c, a + 1, a + 1, c, c + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); let up = 0; for (let i = 0; i < n * 2; i++) up += g.attributes.normal.getY(i); return up < -0.1 ? inside(g) : g;
}
const stadium = (L, r, y = 0, n = 18) => { const p = []; for (const s of [1, -1]) for (let i = 0; i <= n; i++) { const a = (s > 0 ? -Math.PI / 2 : Math.PI / 2) + i / n * Math.PI; p.push([s * L / 2 + Math.cos(a) * r, y, Math.sin(a) * r]); if (i === n) for (let k = 1; k < 9; k++) p.push([s * L * (0.5 - k / 9), y, s * r]); } return p; };
const ell = (a, c, y, n = 60) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * PI2) * a, y, Math.sin(i / n * PI2) * c]);
const fan = (loop, y) => { const P = [0, y, 0], I = []; loop.forEach((p) => P.push(p[0], y, p[2])); const n = loop.length; for (let i = 0; i < n; i++) I.push(0, 1 + (i + 1) % n, 1 + i); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g.attributes.normal.getY(0) < 0 ? inside(g) : g; };

// ---------- Zellkern: Keil herausgeschnitten, Öffnung zeigt nach +z ----------
export const NR = 1.75, NY = 1.15;
export function nucleusXL() {
  const b = new Build(), W = 2.15, ps = Math.PI / 2 + W / 2, pl = PI2 - W, C = new THREE.Color(), r = rng(8);
  const lump = (g, k) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), f = 1 + 0.008 * k * Math.sin(x * 5 + y * 3) * Math.sin(z * 4 - y * 2); P.setXYZ(i, x * f, y * f, z * f); } return g; };
  b.add(lump(new THREE.SphereGeometry(NR, 72, 44, ps, pl), 1), 'soft', (v) => '#' + C.set(ORG.kern).offsetHSL(0, 0, Math.sin(v.x * 7) * Math.sin(v.y * 6 + 1) * Math.sin(v.z * 8) * 0.045).getHexString(), [0, NY, 0]);
  b.add(inside(new THREE.SphereGeometry(NR - 0.15, 52, 30, ps, pl)), 'soft', '#8e70d6', [0, NY, 0]);
  for (const s of [-1, 1]) { // Schnittkanten: zwei Membranen mit Spalt
    const ph = Math.PI / 2 + s * W / 2, arc = (R, n = 50) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI; return [-Math.cos(ph) * Math.sin(t) * R, NY + Math.cos(t) * R, Math.sin(ph) * Math.sin(t) * R]; });
    b.add(tube(arc(NR - 0.02), 0.05, 90, 8), 'soft', '#5a37a8'); b.add(tube(arc(NR - 0.15), 0.045, 90, 8), 'soft', '#5a37a8'); b.add(tube(arc(NR - 0.085), 0.042, 90, 6), 'soft', '#cbb9f4');
  }
  const pore = new Build(); for (let i = 0; i < 8; i++) { const a = i / 8 * PI2; pore.add(new THREE.SphereGeometry(0.036, 5, 3), 'soft', '#e9dcff', [Math.cos(a) * 0.082, Math.sin(a) * 0.082, 0]); } pore.add(new THREE.CircleGeometry(0.07, 9), 'soft', '#2c1660', [0, 0, 0.004]);
  const q = new THREE.Quaternion(), e = new THREE.Euler(), poreG = pore.parts.soft, pores = []; // Kernporen
  for (let i = 0; i < 150; i++) { const y = 1 - (i + 0.5) / 75, a = i * 2.39996, k = Math.sqrt(1 - y * y), d = V(Math.cos(a) * k, y, Math.sin(a) * k); if (y < -0.62 || Math.abs(Math.atan2(d.x, d.z)) < W / 2 + 0.09 / Math.max(0.2, k)) continue; pores.push(d); e.setFromQuaternion(q.setFromUnitVectors(V(0, 0, 1), d)); for (const g of poreG) (b.at([d.x * NR, NY + d.y * NR, d.z * NR], [e.x, e.y, e.z], 1, () => b.add(g, 'soft', (_, j) => (g.index.count > 30 ? '#e9dcff' : '#2c1660')))); }
  { const g = lump(sph(0.52, 34, 24), 6); b.add(g, 'soft', ORG.kernk, [0.22, NY + 0.15, -0.42]); for (let i = 0; i < 26; i++) { const a = r() * PI2, t = Math.acos(2 * r() - 1); b.add(ico(0.05 + r() * 0.05, 1), 'soft', i % 2 ? '#5c3bb0' : '#38206f', [0.22 + Math.sin(t) * Math.cos(a) * 0.5, NY + 0.15 + Math.cos(t) * 0.5, -0.42 + Math.sin(t) * Math.sin(a) * 0.5]); } } // Kernkörperchen
  const cols = ['#c7a4ff', '#ff9ec4', '#8fb7ff', '#a884f2', '#ffc27d', '#7fd3d8', '#d58af0', '#94a0ff', '#f2a0a0', '#b7d98a'];
  cols.forEach((col, k) => { // Chromatin: jedes Chromosom hat sein eigenes Gebiet
    const a = k / cols.length * PI2 + 0.3, ce = V(Math.cos(a) * 0.86, NY + (k % 3 - 1) * 0.55, Math.sin(a) * 0.86 - 0.1), p = ce.clone(), c = [], vel = V();
    for (let i = 0; i < 34; i++) { vel.add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.3)).addScaledVector(p.clone().sub(ce), -0.32).multiplyScalar(0.8); p.add(vel); const d = p.clone().sub(V(0, NY, 0)), l = d.length(), lim = NR - 0.3; if (l > lim) p.copy(d.multiplyScalar(lim / l).add(V(0, NY, 0))); if (p.z > 0.5) p.z = 0.5 - (p.z - 0.5) * 0.5; c.push([p.x, p.y, p.z]); }
    const cv = new THREE.CatmullRomCurve3(c.map((x) => V(...x))); b.add(new THREE.TubeGeometry(cv, 130, 0.03, 5), 'soft', col); for (let i = 0; i < 40; i++) { const x = cv.getPointAt(i / 39); b.add(new THREE.SphereGeometry(0.062, 7, 5), 'soft', col, [x.x, x.y, x.z]); }
  });
  { // Perlenkette im Vordergrund: DNA läuft in 1,65 Windungen um jede Histonspule
    const N = 7, ce = [[-1.02, 0.5, 0.72], [-0.62, 0.14, 1.0], [-0.2, 0.46, 1.06], [0.16, 0.02, 1.16], [0.52, 0.34, 1.02], [0.86, -0.1, 0.96], [1.14, 0.26, 0.62]].map(([x, y, z]) => V(x, NY + y - 0.28, z)), pts = [];
    for (let i = 0; i < N; i++) { const o = ce[i]; b.add(sph(0.125, 18, 12), 'soft', '#ffd9a0', [o.x, o.y, o.z], null, [1, 0.72, 1]); for (const [dx, dz, cl] of [[0.06, 0.03, '#f7b267'], [-0.05, 0.05, '#f4a259'], [0.0, -0.06, '#ffcf8f']]) b.add(sph(0.08, 12, 9), 'soft', cl, [o.x + dx, o.y + 0.03, o.z + dz], null, [1, 0.8, 1]); for (let k = 0; k <= 20; k++) { const a = Math.PI * 1.1 + k / 20 * 1.65 * PI2; pts.push([o.x + Math.cos(a) * 0.16, o.y + lerp(-0.075, 0.075, k / 20), o.z + Math.sin(a) * 0.16]); } }
    b.add(tube(pts, 0.03, 460, 6), 'soft', '#6f3fe0');
  }
  const g = b.finish({ ao: 0 }); g.pores = pores; return g;
}

// ---------- Raues ER: ein einziger gefalteter Membransack, dazu glatte Röhren ----------
export function erPath(cx, cz, r0, dr, n, a0, a1) { // Schlangenlinie um den Zellkern
  const p = []; for (let i = 0; i < n; i++) for (let k = 0; k <= 22; k++) { const f = i % 2 ? 1 - k / 22 : k / 22, a = lerp(a0 + i * 0.05, a1 - i * 0.07, f), r = r0 + i * dr + Math.sin(a * 9 + i) * 0.045; p.push(V(cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r)); }
  return new THREE.CatmullRomCurve3(p, false, 'centripetal');
}
export function erXL(cv, h, R = 0.062) { const b = new Build(), g = new THREE.TubeGeometry(cv, 380, R, 10), C = new THREE.Color(); b.add(g, 'soft', (v) => '#' + C.set(ORG.er).lerp(new THREE.Color('#9cc6f5'), clamp(v.y / h) * 0.65).getHexString(), [0, h / 2 - 0.05, 0], null, [1, h / (2 * R), 1]); for (const t of [0, 1]) { const p = cv.getPointAt(t); b.add(sph(R * 1.02, 12, 12), 'soft', t ? ORG.er : '#6ea3e2', [p.x, h / 2 - 0.05, p.z], null, [1, h / (2 * R), 1]); } return b.finish({ ao: 0 }); }
export function smoothER(list) { const b = new Build(); for (const [a, c, r] of list) { b.add(tube([a, [(a[0] + c[0]) / 2 + 0.1, (a[1] + c[1]) / 2 + 0.12, (a[2] + c[2]) / 2 - 0.08], c], r, 18, 9), 'soft', '#7fb0ea'); b.add(sph(r * 1.35, 14, 10), 'soft', '#7fb0ea', a); b.add(sph(r * 1.35, 14, 10), 'soft', '#7fb0ea', c); } return b.finish({ ao: 0 }); }

// ---------- Golgi-Apparat: gewölbte flache Säckchen mit verdickten Rändern ----------
export function golgiXL() {
  const b = new Build(), n = 6; for (let i = 0; i < n; i++) { const R = 0.72 + i * 0.2, sp = 1.02 - i * 0.055, y = 0.62, hh = 0.5 - Math.abs(i - 2.5) * 0.035, c = []; for (let k = 0; k <= 26; k++) { const a = -sp + 2 * sp * k / 26, q = R + Math.sin(a * 6 + i * 1.7) * 0.02; c.push([Math.sin(a) * q, 0, Math.cos(a) * q]); }
    const col = ['#ffd977', '#f8c74f', '#f0b22e', '#eaa325', '#e2921f', '#d9801c'][i]; b.add(tube(c, 0.06, 70, 12), 'soft', col, [0, y, 0], null, [1, hh / 0.06, 1]);
    for (const e of [c[0], c[26]]) b.add(sph(0.115, 18, 14), 'soft', col, [e[0], y, e[2]], null, [1, hh / 0.13, 1]); for (const k of [6, 13, 20]) if ((k + i) % 2) b.add(sph(0.09, 14, 10), 'soft', col, [c[k][0], y + hh * 0.96, c[k][2]]); }
  return b.finish({ ao: 0 });
}

// ---------- Mitochondrium: oben geöffnet, innere Membran zu Cristae gefaltet ----------
export function mitoXL() { // liegt entlang x, Länge 3,2, Breite 1,6
  const b = new Build(), L = 1.6, r = 0.8, yc = 0.6, cut = 0.2, ri = r - 0.17, C = new THREE.Color(), at = (d) => Math.sqrt(d * d - cut * cut);
  b.add(clip(new THREE.CapsuleGeometry(r, L, 22, 56, 26).rotateZ(Math.PI / 2), cut), 'soft', (v) => '#' + C.set(ORG.mito).offsetHSL(0, 0, Math.sin(v.x * 9) * Math.sin(v.y * 8 + v.z * 5) * 0.03).getHexString(), [0, yc, 0]);
  b.add(inside(clip(new THREE.CapsuleGeometry(ri, L, 18, 48, 20).rotateZ(Math.PI / 2), cut)), 'soft', '#f08a4a', [0, yc, 0]);
  const o = at(r), i = at(ri); b.add(strip(stadium(L, o, yc + cut), stadium(L, i, yc + cut)), 'soft', '#ffd3a0'); for (const [d, col, t] of [[o - 0.015, '#c23f1a', 0.042], [o - 0.075, '#fff0d8', 0.02], [i + 0.015, '#c23f1a', 0.042]]) b.add(tube(stadium(L, d, yc + cut + 0.004), t, 150, 8, true), 'soft', col);
  b.add(fan(stadium(L, Math.sqrt(ri * ri - 0.09)), yc - 0.3), 'soft', '#c94a1e'); // Matrix
  const tips = [], N = 9; for (let k = 0; k < N; k++) { // Cristae wachsen abwechselnd von beiden Längsseiten herein
    const x = -1.16 + k * 2.32 / (N - 1), s = k % 2 ? 1 : -1, w = Math.sqrt(Math.max(0.05, i * i - Math.max(0, Math.abs(x) - L / 2) ** 2)), hw = 0.062, z0 = -s * w * 0.98, z1 = s * w * (0.52 + 0.12 * Math.sin(k * 2.1)), c = []; for (let j = 0; j <= 6; j++) c.push([x - hw + Math.sin(j) * 0.012, 0, lerp(z0, z1, j / 6)]); c.push([x, 0, z1 + s * 0.075]); for (let j = 6; j >= 0; j--) c.push([x + hw + Math.sin(j) * 0.012, 0, lerp(z0, z1, j / 6)]);
    b.add(tube(c, 0.036, 90, 9), 'soft', '#ffb25e', [0, yc - 0.06, 0], null, [1, 6.6, 1]); b.add(tube([[x, 0, z0], [x, 0, z1]], 0.045, 12, 8), 'soft', '#ffcf8c', [0, yc + 0.1, 0], null, [1, 1.3, 1]);
    for (let j = 0; j < 5; j++) tips.push([x, yc + 0.145, lerp(z0, z1, 0.2 + j * 0.185)]);
  }
  const R = rng(6); for (let k = 0; k < 40; k++) { const x = (R() - 0.5) * 2.4, z = (R() - 0.5) * 0.9; b.add(ico(0.026, 1), 'soft', ORG.ribo, [x, yc - 0.27, z]); } b.add(torus(0.12, 0.016, 30, 6), 'soft', '#6f3fe0', [0.14, yc - 0.27, 0.05], [Math.PI / 2, 0.1, 0]);
  const g = b.finish({ ao: 0 }); g.tips = tips; return g;
}
export function synthaseGeo() { // ATP-Synthase: Rotorring, Achse, Kopf aus sechs Untereinheiten; Ursprung am Membranrand
  const b = new Build(); for (let i = 0; i < 9; i++) { const a = i / 9 * PI2; b.add(new THREE.CylinderGeometry(0.018, 0.018, 0.09, 5), 'soft', '#7fd3d8', [Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05]); } b.add(cyl(0.02, 0.026, 0.15, 8), 'soft', '#fff2cf', [0, 0.03, 0]);
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI2; b.add(new THREE.SphereGeometry(0.055, 8, 5), 'soft', i % 2 ? '#e84a7a' : '#ffe27a', [Math.cos(a) * 0.062, 0.21, Math.sin(a) * 0.062], null, [1, 1.35, 1]); } return b.finish({ ao: 0 }).children[0].geometry;
}

// ---------- Chloroplast: oben geöffnet, Grana wie Münzstapel ----------
export function chloroXL() { // liegt entlang x, Länge 3,1, Breite 1,7
  const b = new Build(), A = 1.55, B = 0.8, D = 0.86, yc = 0.62, cut = 0.16, C = new THREE.Color(), k = Math.sqrt(1 - (cut / B) ** 2), ki = Math.sqrt(1 - (cut / (B - 0.13)) ** 2);
  b.add(clip(sph(1, 80, 50).scale(A, B, D), cut), 'soft', (v) => '#' + C.set(ORG.chloro).offsetHSL(0, 0, Math.sin(v.x * 8 + v.z * 4) * Math.sin(v.y * 9) * 0.03).getHexString(), [0, yc, 0]); b.add(inside(clip(sph(1, 70, 44).scale(A - 0.14, B - 0.13, D - 0.14), cut)), 'soft', '#5fae45', [0, yc, 0]);
  b.add(strip(ell(A * k, D * k, yc + cut, 90), ell((A - 0.14) * ki, (D - 0.14) * ki, yc + cut, 90)), 'soft', '#d9f2a6'); for (const [a, d, col, t] of [[A * k - 0.01, D * k - 0.01, '#226e22', 0.04], [(A - 0.14) * ki + 0.01, (D - 0.14) * ki + 0.01, '#226e22', 0.036]]) b.add(tube(ell(a, d, yc + cut + 0.004, 40), t, 150, 8, true), 'soft', col);
  b.add(fan(ell((A - 0.14) * 0.9, (D - 0.14) * 0.9, 0), yc - 0.28), 'soft', '#7cc04a'); // Stroma
  const disc = lathe([[0, 0], [0.13, 0], [0.165, 0.012], [0.172, 0.027], [0.165, 0.042], [0.13, 0.054], [0, 0.054]], 22), G = [[-1.02, 0.1, 6], [-0.74, -0.32, 7], [-0.62, 0.36, 8], [-0.32, 0.02, 9], [-0.18, -0.44, 7], [-0.05, 0.45, 8], [0.16, -0.08, 10], [0.4, -0.45, 7], [0.46, 0.36, 9], [0.68, -0.05, 8], [0.93, 0.3, 6], [1.04, -0.12, 6]], y0 = yc - 0.27;
  G.forEach(([x, z, n], i) => { for (let j = 0; j < n; j++) b.add(disc, 'soft', j === n - 1 ? '#3da843' : j % 2 ? '#13602a' : '#1f7f33', [x, y0 + j * 0.064, z]); const [x2, z2] = G[(i + 2) % 12]; if (Math.hypot(x2 - x, z2 - z) < 0.75) for (const h of [0.1, 0.29]) b.add(rod([x, y0 + h, z], [x2, y0 + h, z2], 0.05, 8), 'soft', '#257f33', null, null); });
  b.add(sph(0.2, 20, 14), 'soft', '#fbf6e4', [0.76, y0 + 0.06, 0.52], [0, 0.4, 0], [1, 0.6, 0.5]); b.add(torus(0.1, 0.014, 28, 6), 'soft', '#6f3fe0', [-0.4, y0 + 0.03, -0.18], [Math.PI / 2, 0, 0]);
  const g = b.finish({ ao: 0 }); g.tops = G.map(([x, z, n]) => [x, y0 + n * 0.064, z]); return g;
}
export function chloroClosed() { const b = new Build(), r = rng(2), C = new THREE.Color(); b.add(sph(1, 40, 26).scale(0.78, 0.42, 0.46), 'soft', (v) => '#' + C.set('#46a53c').offsetHSL(0, 0, Math.sin(v.x * 10) * Math.sin(v.z * 9) * 0.03).getHexString()); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 26) * 0.9, x = Math.cos(a) * q * 0.72, z = Math.sin(a) * q * 0.42, y = 0.42 * Math.sqrt(Math.max(0.02, 1 - (x / 0.78) ** 2 - (z / 0.46) ** 2)); b.add(sph(0.06 + r() * 0.02, 10, 7), 'soft', '#1f7a2e', [x, y, z], null, [1, 0.35, 1]); } return b.finish({ ao: 0 }); }
export function mitoClosed() { const b = new Build(), g = new THREE.CapsuleGeometry(0.34, 0.85, 14, 30, 20).rotateZ(Math.PI / 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i); P.setZ(i, P.getZ(i) + Math.sin(x * 2.2) * 0.1); const f = 1 + 0.03 * Math.sin(x * 15); P.setY(i, P.getY(i) * f); } g.computeVertexNormals(); b.add(g, 'soft', (v) => (Math.sin(v.x * 15) > 0.3 ? '#e8693a' : ORG.mito)); return b.finish({ ao: 0 }); }

// ---------- Ribosom, Kinesin, Mikrotubulus, Zentriolen, Kanal ----------
export function ribosomeXL() { const b = new Build(), r = rng(14), blob = (n, R, col, col2, p, s) => { for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, k = Math.sqrt(1 - y * y); b.add(ico(R * (0.42 + r() * 0.16), 2), 'soft', i % 3 ? col : col2, [p[0] + Math.cos(a) * k * R * 0.66 * s[0], p[1] + y * R * 0.62 * s[1], p[2] + Math.sin(a) * k * R * 0.66 * s[2]]); } }; blob(26, 0.5, '#3a5fb0', '#5b86d8', [0, 0.52, 0], [1.1, 0.95, 1]); blob(18, 0.36, '#f0a04b', '#ffc276', [0, 1.06, 0], [1.35, 0.75, 1]); return b.finish({ ao: 0 }); }
export function microtubule(a, c, R = 0.16, d = 0.066) { // 13 Protofilamente aus Tubulin-Paaren
  const A = V(...a), D = V(...c).sub(A), L = D.length(), n = Math.floor(L / (d * 1.75)), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), D.clone().normalize()), out = [], u = V(); for (let i = 0; i < n; i++) for (let j = 0; j < 13; j++) { const w = j / 13 * PI2, h = (i + j * 3 / 13) * d * 1.75; if (h > L) continue; u.set(Math.cos(w) * R, h, Math.sin(w) * R).applyQuaternion(q).add(A); out.push([u.x, u.y, u.z, i % 2 ? '#7fd0a8' : '#4aa886']); } return out;
}
export function centriole() { const b = new Build(); for (let i = 0; i < 9; i++) { const a = i / 9 * PI2; for (let k = 0; k < 3; k++) { const q = 0.25 - k * 0.04, w = a + k * 0.25; b.add(cyl(0.031, 0.031, 0.62, 9), 'soft', k ? '#e6cb94' : '#fff6e0', [Math.cos(w) * q, -0.31, Math.sin(w) * q]); } } return b.finish({ ao: 0 }); }
export function channelGeo() { const b = new Build(); for (let i = 0; i < 7; i++) { const a = i / 7 * PI2, c = []; for (let k = 0; k <= 30; k++) { const t = k / 30, w = t * PI2 * 3.5; c.push([lerp(-0.47, 0.47, t), Math.cos(a) * 0.27 + Math.cos(w) * 0.05, Math.sin(a) * 0.27 + Math.sin(w) * 0.05]); } b.add(tube(c, 0.05, 60, 6), 'soft', i % 2 ? '#3f8fd0' : '#69b7ea'); } b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.8, 20, 1, true).rotateZ(Math.PI / 2), 'soft', '#1d4f86'); b.add(inside(new THREE.CylinderGeometry(0.17, 0.17, 0.82, 20, 1, true).rotateZ(Math.PI / 2)), 'soft', '#2a6cae'); return b.finish({ ao: 0 }).children[0].geometry; }
export function sugarGeo() { const b = new Build(); for (let i = 0; i < 6; i++) { const a = i / 6 * PI2, n = (i + 1) / 6 * PI2, y = (i % 2 ? 1 : -1) * 0.02; b.add(sph(0.045, 9, 7), 'soft', i ? '#41474e' : '#e0322b', [Math.cos(a) * 0.1, y, Math.sin(a) * 0.1]); b.add(rod([Math.cos(a) * 0.1, y, Math.sin(a) * 0.1], [Math.cos(n) * 0.1, -y, Math.sin(n) * 0.1], 0.018, 5), 'soft', '#c9c2b4'); if (i) b.add(sph(0.036, 8, 6), 'soft', '#e0322b', [Math.cos(a) * 0.17, y * 2.6, Math.sin(a) * 0.17]); } return b.finish({ ao: 0 }).children[0].geometry; }
export function o2Geo() { const b = new Build(); for (const s of [-1, 1]) b.add(sph(0.075, 14, 10), 'soft', '#e0322b', [s * 0.055, 0, 0]); return b.finish({ ao: 0 }).children[0].geometry; }
export function kinesinParts() { const f = new Build(), S = new Build(); f.add(ico(0.085, 2), 'soft', '#d9527c', [0, 0.07, 0], null, [1, 0.85, 1.25]); f.add(ico(0.06, 2), 'soft', '#ef7fa0', [0, 0.13, 0.03]); S.add(ico(0.42, 4), 'soft', (v) => (Math.sin(v.x * 21) * Math.sin(v.y * 19) * Math.sin(v.z * 23) > 0.42 ? '#fff0c4' : '#f2b63c')); return { foot: f.finish({ ao: 0 }), sac: S.finish({ ao: 0 }) }; }
