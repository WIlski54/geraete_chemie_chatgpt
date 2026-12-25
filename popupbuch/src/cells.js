// Tierische und pflanzliche Zelle als aufgeschnittene Modelle, dazu Flugbahn und Funkenspur.
import * as THREE from 'three';
import { Build, V, box, cyl, sph, ico, lathe, spline, torus, tube, rod, extr, rng, lerp, clamp, smooth, seg, spring } from './kit.js';
import { uni } from './materials.js';

// Farbschlüssel, in beiden Zellen gleich
export const ORG = { kern: '#7a55c4', kernk: '#452a86', mito: '#e0592f', cris: '#ffc089', er: '#4b86cf', ribo: '#22386e', golgi: '#f0b22e', lyso: '#d4477f', zentriol: '#fbf3df', chloro: '#3d9a35', grana: '#175f27', vakuole: '#6db4ee', wand: '#7fb648', membran: '#f3957f' };

function cut(g, y) { // obere Kappe flach abschneiden
  const P = g.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) > y) P.setY(i, y); g.computeVertexNormals(); return g;
}
const wob = (a, k) => Math.sin(a * 3 + k) * 0.5 + Math.sin(a * 5 - k * 1.7) * 0.3 + Math.sin(a * 8 + k * 2.3) * 0.2;
const stadium = (L, r, n = 14) => { const p = []; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI; p.push([L / 2 + Math.cos(a) * r, 0, Math.sin(a) * r]); } for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + i / n * Math.PI; p.push([-L / 2 + Math.cos(a) * r, 0, Math.sin(a) * r]); } return p; };

function mito(b, p, ry, s = 1, rx = 0) { b.at(p, [rx, ry, 0], s, () => {
  const L = 0.34, r = 0.17; b.add(cut(new THREE.CapsuleGeometry(r, L, 12, 26).rotateZ(Math.PI / 2), 0.045), 'soft', ORG.mito); b.add(tube(stadium(L, r - 0.012), 0.022, 70, 8, true), 'soft', '#c9431d', [0, 0.05, 0]); b.add(tube(stadium(L - 0.02, r - 0.055), 0.013, 70, 6, true), 'soft', '#ffd9b0', [0, 0.056, 0]);
  const c = []; const n = 7; for (let i = 0; i <= n; i++) { const x = -0.26 + i * 0.52 / n, w = Math.min(0.1, Math.sqrt(Math.max(0.0004, 0.115 ** 2 - Math.max(0, Math.abs(x) - 0.17) ** 2)) - 0.008), z = (i % 2 ? 1 : -1) * w; c.push([x - 0.018, 0.058, z], [x + 0.018, 0.058, z]); } b.add(tube(c, 0.017, 90, 7), 'soft', ORG.cris);
}); }
function chloro(b, p, ry, s = 1, rz = 0) { b.at(p, [0, ry, rz], s, () => {
  const g = cut(sph(1, 34, 22).scale(0.4, 0.2, 0.23), 0.05); b.add(g, 'soft', ORG.chloro); const el = (a, c) => Array.from({ length: 40 }, (_, i) => [Math.cos(i / 40 * 6.2832) * a, 0, Math.sin(i / 40 * 6.2832) * c]);
  b.add(tube(el(0.378, 0.215), 0.02, 70, 7, true), 'soft', '#2b7a28', [0, 0.052, 0]); b.add(tube(el(0.335, 0.175), 0.01, 70, 6, true), 'soft', '#c9ec9a', [0, 0.06, 0]);
  const G = [[-0.22, 0.02, 3], [-0.09, -0.075, 4], [-0.07, 0.085, 3], [0.08, -0.06, 3], [0.09, 0.075, 4], [0.23, 0.0, 3]]; G.forEach(([x, z, n], i) => { for (let k = 0; k < n; k++) b.add(cyl(0.056, 0.056, 0.02, 18), 'soft', k === n - 1 ? '#57c25a' : ORG.grana, [x, 0.052 + k * 0.026, z]); const N = G[(i + 1) % G.length]; if (i < 5) b.add(rod([x, 0.068, z], [N[0], 0.068, N[1]], 0.009, 5), 'soft', '#2f8a36'); });
}); }
function nucleus(b, p, r, rot = [0, 0, 0]) { b.at(p, rot, 1, () => {
  b.add(cut(sph(r, 48, 34), r * 0.42), 'soft', ORG.kern); const rr = Math.sqrt(1 - 0.42 ** 2) * r, y = r * 0.42;
  b.add(torus(rr, 0.026, 64, 8), 'soft', '#5a37a8', [0, y, 0], [Math.PI / 2, 0, 0]); b.add(torus(rr - 0.05, 0.018, 64, 8), 'soft', '#c3aef0', [0, y + 0.006, 0], [Math.PI / 2, 0, 0]); b.add(cyl(rr - 0.06, rr - 0.06, 0.01, 48), 'soft', '#b79ceb', [0, y - 0.004, 0]);
  for (let i = 0; i < 90; i++) { const yy = 1 - (i + 0.5) / 45, a = i * 2.39996, k = Math.sqrt(1 - yy * yy); if (yy > 0.33 || yy < -0.55) continue; const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(Math.cos(a) * k, yy, Math.sin(a) * k)), e = new THREE.Euler().setFromQuaternion(q); b.add(torus(r * 0.052, r * 0.021, 12, 6), 'soft', '#a98be4', [Math.cos(a) * k * r, yy * r, Math.sin(a) * k * r], [e.x, e.y, e.z]); }
  b.add(cut(sph(r * 0.3, 26, 18), r * 0.16), 'soft', ORG.kernk, [r * 0.16, y, -r * 0.1]); // Kernkörperchen
  const R = rng(5); for (let k = 0; k < 9; k++) { const c = []; let x = (R() - 0.5) * rr, z = (R() - 0.5) * rr; for (let i = 0; i < 9; i++) { x += (R() - 0.5) * r * 0.5; z += (R() - 0.5) * r * 0.5; const d = Math.hypot(x, z), m = rr * 0.76; if (d > m) { x *= m / d; z *= m / d; } c.push([x, y + 0.02 + R() * 0.02, z]); } b.add(tube(c, 0.018, 46, 6), 'soft', k % 2 ? '#5b3aa6' : '#8d6bd6'); }
}); }
function golgi(b, p, ry, s = 1) { b.at(p, [0, ry, 0], s, () => { for (let i = 0; i < 5; i++) { const R = 0.3 + i * 0.075, sp = 1.05 - i * 0.07, c = []; for (let k = 0; k <= 14; k++) { const a = -sp + 2 * sp * k / 14; c.push([Math.sin(a) * R, 0, Math.cos(a) * R]); } b.add(tube(c, 0.026, 40, 9), 'soft', i % 2 ? '#f7c95a' : ORG.golgi, null, null, [1, 3.0, 1]); for (const e of [c[0], c[14]]) b.add(sph(0.042, 14, 10), 'soft', '#f7c95a', e, null, [1, 1.9, 1]); } const R = rng(3); for (let i = 0; i < 9; i++) { const a = (R() - 0.5) * 2, q = 0.72 + R() * 0.16; b.add(sph(0.028 + R() * 0.018, 12, 8), 'soft', '#ffd978', [Math.sin(a) * q, 0.03, Math.cos(a) * q]); } }); }
function er(b, p, r0, n, a0, a1, h) { b.at(p, null, 1, () => { const R = rng(9); for (let i = 0; i < n; i++) { const c = [], r = r0 + i * 0.105, m = 26; for (let k = 0; k <= m; k++) { const a = lerp(a0 + i * 0.06, a1 - i * 0.05, k / m), q = r + wob(a * 2.2, i * 0.35) * 0.035; c.push([Math.cos(a) * q, 0, Math.sin(a) * q]); } b.add(tube(c, 0.02, 80, 8), 'soft', i % 2 ? '#6ea3e2' : ORG.er, null, null, [1, h, 1]); for (let k = 1; k < m; k++) for (const s of [-1, 1]) if (R() < 0.8) { const [x, , z] = c[k], d = Math.hypot(x, z); b.add(ico(0.015, 0), 'soft', ORG.ribo, [x * (1 + s * 0.022 / d), 0.02 * h * (0.35 + R() * 0.6), z * (1 + s * 0.022 / d)]); } } }); }
function polarGel(pt, y, dip, colA, colB, b, k) { // Zellplasma-Oberfläche
  const NR = 16, NA = 80, g = new THREE.BufferGeometry(), P = [], I = []; for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { const [x, z] = pt(j / NA), q = i / NR; P.push(x * q, y - dip * (1 - q * q) + Math.sin(x * q * 7 + k) * Math.sin(z * q * 6.3 - k) * 0.018, z * q); }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, c = a + NA + 1; I.push(a, a + 1, c, a + 1, c + 1, c); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); if (g.attributes.normal.getY(200) < 0) { for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } g.setIndex(I); g.computeVertexNormals(); }
  const A = new THREE.Color(colA), B = new THREE.Color(colB), C = new THREE.Color(); b.add(g, 'soft', (v, i) => '#' + C.copy(A).lerp(B, clamp(((i / (NA + 1)) | 0) / NR)).getHexString());
}

export function makeAnimal() {
  const b = new Build(), R = 1.7, yc = 0.32, th = Math.acos(yc / R), rO = Math.sin(th) * R, c1 = new THREE.Color();
  const o = new THREE.SphereGeometry(R, 84, 50, 0, Math.PI * 2, th, Math.PI - th), P = o.attributes.position;
  for (let i = 0; i < P.count; i++) { const v = V().fromBufferAttribute(P, i), a = Math.atan2(v.z, v.x), k = clamp((yc - v.y) / 0.4), f = 1 + (wob(a, v.y * 1.6) * 0.022 + Math.sin(v.y * 5 + a * 2) * 0.012) * k; P.setXYZ(i, v.x * f, v.y, v.z * f); } o.computeVertexNormals();
  b.add(o, 'soft', (v) => '#' + c1.set(ORG.membran).offsetHSL(Math.sin(v.y * 9 + v.x * 6) * 0.008, 0, (Math.sin(v.x * 11) * Math.sin(v.y * 13) * Math.sin(v.z * 12)) * 0.05).getHexString());
  b.add(lathe([[rO, yc], [rO - 0.2, yc], [rO - 0.2, yc - 0.3]], 84), 'soft', '#ffc4ae'); const n = 104; // Lipiddoppelschicht am Schnittrand
  for (let i = 0; i < n; i++) { const a = i / n * 6.28319, c = Math.cos(a), s = Math.sin(a); for (const [q, col] of [[rO - 0.03, '#ef6f58'], [rO - 0.17, '#ef6f58']]) b.add(sph(0.047, 9, 7), 'soft', col, [c * q, yc + 0.012, s * q]); for (const [q0, q1] of [[rO - 0.05, rO - 0.095], [rO - 0.15, rO - 0.105]]) b.add(rod([c * q0, yc + 0.012, s * q0], [c * q1, yc + 0.012, s * q1], 0.014, 4), 'soft', '#ffe3a8'); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.3; b.add(cyl(0.075, 0.075, 0.12, 14), 'soft', i % 2 ? '#5fa8d8' : '#9ccf6a', [Math.cos(a) * (rO - 0.1), yc - 0.03, Math.sin(a) * (rO - 0.1)]); } // Membranproteine
  const gy = yc - 0.13; polarGel((t) => [Math.cos(t * 6.28319) * (rO - 0.19), Math.sin(t * 6.28319) * (rO - 0.19)], gy, 0.14, '#ffd3bf', '#ff9f88', b, 1); const Y = (x, z) => gy - 0.14 * (1 - (x * x + z * z) / 2.1);
  const at = (x, z, d = 0) => [x, Y(x, z) + d, z];
  nucleus(b, at(0.32, -0.36, 0.02), 0.6, [0.1, 0, -0.06]); er(b, at(0.32, -0.36, 0.03), 0.71, 4, 1.75, 4.35, 4.2);
  golgi(b, at(-0.82, 0.42, 0.06), -0.75, 0.9); mito(b, at(0.92, 0.62, 0.05), 0.7, 1.12); mito(b, at(0.05, 1.06, 0.06), -0.2, 1.05); mito(b, at(-1.05, -0.5, 0.05), 1.2, 1.05); mito(b, at(1.17, -0.25, 0.05), 1.9, 0.95); mito(b, at(-0.35, -1.12, 0.05), 0.2, 0.95);
  const T = (p, rot) => b.at(p, rot, 1, () => { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; for (let k = 0; k < 3; k++) { const q = 0.105 - k * 0.018, w = a + k * 0.24; b.add(cyl(0.0135, 0.0135, 0.26, 7), 'soft', k ? '#e9d3a2' : ORG.zentriol, [Math.cos(w) * q, -0.13, Math.sin(w) * q]); } } }); T(at(0.42, 0.5, 0.12), [Math.PI / 2, 0, 0.5]); T(at(0.17, 0.44, 0.14), [0.12, 0, 0.1]); // Zentriolenpaar
  const r = rng(31); for (const [x, z, s] of [[-0.35, 0.78, 0.13], [0.62, 1.08, 0.105], [-1.22, 0.05, 0.12], [1.3, 0.2, 0.1], [-0.72, -0.92, 0.1], [0.5, -1.18, 0.11]]) { b.add(sph(s, 22, 16), 'soft', ORG.lyso, at(x, z, 0.05)); for (let i = 0; i < 5; i++) { const a = r() * 6.28, e = r() * 1.2; b.add(sph(0.022, 7, 5), 'soft', '#ffb3cf', [at(x, z)[0] + Math.cos(a) * Math.cos(e) * s, at(x, z)[1] + 0.05 + Math.sin(e) * s, z + Math.sin(a) * Math.cos(e) * s]); } }
  for (let i = 0; i < 190; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * 1.36, x = Math.cos(a) * q, z = Math.sin(a) * q; if (Math.hypot(x - 0.32, z + 0.36) > 0.68) b.add(ico(0.019, 0), 'soft', ORG.ribo, at(x, z, 0.015)); }
  for (let i = 0; i < 9; i++) { const a = 0.2 + i * 0.66, c = []; for (let k = 0; k < 6; k++) { const q = 0.18 + k * 0.2, w = a + Math.sin(k + i) * 0.1, x = 0.25 + Math.cos(w) * q, z = 0.48 + Math.sin(w) * q; if (Math.hypot(x, z) < 1.34) c.push(at(x, z, 0.012)); } if (c.length > 2) b.add(tube(c, 0.011, 24, 5), 'soft', '#fff4dc'); }
  b.add(new THREE.SphereGeometry(R * 1.0, 60, 22, 0, Math.PI * 2, 0, th), 'membrane', '#ffb9a6');
  const g = new THREE.Group(); g.add(b.finish({ ao: 0 })); g.traverse((m) => { m.receiveShadow = false; }); return g;
}

export function makePlant() {
  const b = new Build(), h = 1.75, A = 2.0, B = 1.36;
  let pts = [[A, 0.28], [A * 0.56, B], [-A * 0.5, B * 1.02], [-A, 0.34], [-A * 0.98, -0.36], [-A * 0.52, -B], [A * 0.55, -B * 1.02], [A * 1.0, -0.3]]; for (let k = 0; k < 3; k++) { const o = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; o.push([p[0] * 0.8 + q[0] * 0.2, p[1] * 0.8 + q[1] * 0.2], [p[0] * 0.2 + q[0] * 0.8, p[1] * 0.2 + q[1] * 0.8]); }); pts = o; }
  const ins = (d) => pts.map(([x, z]) => [x * (1 - d / A), z * (1 - d / B)]), sh = (p) => new THREE.Shape(p.map((q) => new THREE.Vector2(q[0], -q[1]))), ring = (d0, d1) => { const s = sh(ins(d0)); s.holes.push(new THREE.Path(ins(d1).map((q) => new THREE.Vector2(q[0], -q[1])).reverse())); return s; };
  const up = [-Math.PI / 2, 0, 0], C = new THREE.Color(), fib = (base) => (v) => '#' + C.set(base).offsetHSL(0, 0, Math.sin(v.y * 26 + Math.sin(v.x * 3 + v.z * 2) * 2) * 0.035).getHexString();
  const wall = (d0, d1, H, bev) => { const n = 16; const s = ring(d0, d1), g = new THREE.ExtrudeGeometry(s, { depth: H, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, steps: n }); return g; };
  b.add(wall(0.02, 0.2, h, 0.03), 'soft', fib(ORG.wand), null, up); b.add(extr(sh(ins(0.02)), 0.12, 0.03), 'soft', '#6aa03a', [0, -0.06, 0], up);
  for (const d of [0.05, 0.1, 0.15]) b.add(tube(ins(d).map(([x, z]) => [x, h + 0.03, z]), 0.018, 180, 6, true), 'soft', d === 0.1 ? '#5b9134' : '#b5dd80'); // Zellulosefasern am Schnittrand
  b.add(wall(0.23, 0.3, h - 0.1, 0.012), 'soft', '#f1eeb0', null, up); const gy = h - 0.27; const gp = ins(0.3); polarGel((t) => { const f = t * gp.length, i = Math.floor(f) % gp.length, q = gp[(i + 1) % gp.length], k = f - Math.floor(f); return [lerp(gp[i][0], q[0], k), lerp(gp[i][1], q[1], k)]; }, gy, 0.1, '#d9ecA0', '#b4d676', b, 2);
  // Tüpfel mit Plasmodesmen in der Wand
  for (let i = 0; i < pts.length; i += 4) { const [x, z] = pts[i], [x2, z2] = pts[(i + 1) % pts.length], n = V(z2 - z, 0, x - x2).normalize(); if (n.x * x + n.z * z < 0) n.negate(); const ry = Math.atan2(n.x, n.z); for (const y of [0.42, 0.98]) { b.at([x + n.x * 0.012, y + (i % 8 ? 0.16 : 0), z + n.z * 0.012], [0, ry, 0], 1, () => { b.add(torus(0.085, 0.02, 20, 6), 'soft', '#a6d169'); b.add(cyl(0.07, 0.07, 0.015, 18), 'soft', '#3f6b22', null, [Math.PI / 2, 0, 0]); }); } }
  const at = (x, z, d = 0) => [x, gy - 0.05 + d, z];
  b.add(sph(1, 48, 30).scale(0.84, 0.34, 0.53), 'vacuole', ORG.vakuole, at(-0.26, 0.03, 0.02), [0, -0.12, 0]); // Zentralvakuole
  b.add(torus(1, 0.02, 80, 8), 'soft', '#5fa7dc', at(-0.26, 0.03, 0.05), [Math.PI / 2, 0, 0.12], [0.826, 0.523, 1]);
  nucleus(b, at(1.1, -0.3, 0.0), 0.4, [0.06, 0, -0.05]); er(b, at(1.1, -0.3, 0.02), 0.47, 3, 0.75, 2.75, 3.2); golgi(b, at(0.86, 0.6, 0.05), 0.5, 0.42);
  chloro(b, at(-1.3, -0.44, 0.07), 0.95, 0.86); chloro(b, at(-0.78, -0.79, 0.07), 0.12, 0.9); chloro(b, at(0.1, -0.79, 0.07), -0.05, 0.9); chloro(b, at(-1.3, 0.5, 0.07), -0.9, 0.86); chloro(b, at(-0.66, 0.84, 0.07), -0.08, 0.9); chloro(b, at(0.2, 0.83, 0.07), 0.08, 0.9); chloro(b, at(1.36, 0.3, 0.07), 1.25, 0.74);
  mito(b, at(0.68, -0.72, 0.05), -0.5, 0.62); mito(b, at(0.62, 0.36, 0.05), -0.7, 0.55); mito(b, at(-1.5, 0.03, 0.05), 1.5, 0.6);
  const r = rng(17); for (let i = 0; i < 170; i++) { const p = gp[(r() * gp.length) | 0], q = 0.35 + r() * 0.6; b.add(ico(0.018, 0), 'soft', ORG.ribo, at(p[0] * q, p[1] * q, 0.03)); }
  const g = new THREE.Group(), m = b.finish({ ao: 0 }); m.position.y = -h / 2; g.add(m); g.traverse((x) => { x.receiveShadow = false; }); return g;
}

// ---------- Funkenspur ----------
export class Sparks {
  constructor(n = 1500) {
    this.n = n; this.i = 0; const g = this.g = new THREE.BufferGeometry(); const A = (k, s) => { const a = new THREE.BufferAttribute(new Float32Array(n * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; };
    this.p = A('position', 3); this.v = A('vel', 3); this.c = A('col', 3); this.b = A('info', 4); for (let i = 0; i < n; i++) this.b.setXYZW(i, -99, 1, 0, 0);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { time: uni.time, px: { value: 600 } },
      vertexShader: `uniform float time, px; attribute vec3 vel, col; attribute vec4 info; varying vec3 c; varying float a;
        void main(){ float t = time - info.x, k = t / info.y; vec3 p = position + vel * (1.0 - exp(-t * 1.6)) / 1.6 + vec3(0.0, -info.w * t * t, 0.0); p.x += sin(t * 2.1 + info.x * 9.0) * 0.12 * t; vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        a = (t < 0.0 || k > 1.0) ? 0.0 : smoothstep(0.0, 0.08, k) * pow(1.0 - k, 1.4) * (0.75 + 0.25 * sin(t * 11.0 + info.x * 40.0)); gl_PointSize = a > 0.0 ? info.z * px / -mv.z * (0.55 + 0.45 * (1.0 - k)) : 0.0; c = col; }`,
      fragmentShader: `varying vec3 c; varying float a; void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q) * 2.0; float core = smoothstep(0.34, 0.0, r), halo = pow(max(0.0, 1.0 - r), 2.4); float s = (halo * 0.75 + core) * a; if (s < 0.004) discard; gl_FragColor = vec4((c * halo * 1.3 + (c * 0.4 + 0.9) * core * 1.7) * a, clamp(s * 0.55, 0.0, 1.0)); }` });
    this.o = new THREE.Points(g, m); this.o.frustumCulled = false; this.o.renderOrder = 8; this.r = rng(99);
  }
  add(p, v, c, life, size, grav = 0) { const i = this.i = (this.i + 1) % this.n; this.p.setXYZ(i, p.x, p.y, p.z); this.v.setXYZ(i, v.x, v.y, v.z); this.c.setXYZ(i, c.r, c.g, c.b); this.b.setXYZW(i, uni.time.value, life, size, grav); this.dirty = true; }
  flush() { if (!this.dirty) return; this.dirty = false; for (const a of [this.p, this.v, this.c, this.b]) a.needsUpdate = true; }
  clear() { for (let i = 0; i < this.n; i++) this.b.setX(i, -99); this.dirty = true; }
}

// ---------- Flug ----------
export class Flight {
  constructor(scene, sparks, flask) { // flask: { x, y, z, s, dims } in Weltkoordinaten
    this.sp = sparks; this.F = flask; this.cells = [['tier', makeAnimal(), 0, '#ff9a7a'], ['pflanze', makePlant(), 2.3, '#a6f06a']].map(([id, m, delay, col], i) => { const g = new THREE.Group(); g.add(m); g.name = id; g.visible = false; scene.add(g); return { id, g, m, delay, i, col: new THREE.Color(col), pos: V(), last: V(), popped: false, acc: 0, size: i ? 1.0 : 1.06 }; });
    this.state = 'aus'; this.setWide(1);
  }
  setWide(k) { // Breite der Bahn an das Bildformat anpassen
    if (this.wk === k) return; this.wk = k; const { x, y, z, s, dims: D } = this.F, top = y + (D.y + D.H) * s, surf = y + (D.y + D.level * 0.7) * s;
    // Zwischen Helix und Turm hindurch, hinter dem Turm entlang, rechts herum, vorn vorbei, links zurück und hinter der Helix
    const f = lerp(0.55, 1, clamp((k - 0.72) / 0.28)), nx = (a) => (Math.abs(a) > 6.5 ? Math.sign(a) * (6.5 + (Math.abs(a) - 6.5) * f) : a);
    const loop = [[-0.2, 10.4, -1.4], [0.9, 12.4, -6.6], [6.0, 13.4, -9.4], [11.8, 9.6, -5.0], [12.6, 6.2, 3.0], [6.4, 6.2, 9.6], [-1.4, 8.2, 10.2], [-9.2, 6.6, 7.6], [-12.4, 8.0, 0.2], [-10.6, 11.6, -7.4], [-5.0, 12.8, -9.6]].map(([a, b, c]) => V(nx(a), b, c));
    const pre = [[x, surf, z], [x, surf + (top - surf) * 0.55, z], [x, top + 0.5, z], [x + 0.35, top + 2.6, z - 0.5]].map((p) => V(...p));
    this.loop = new THREE.CatmullRomCurve3(loop, true); this.open = new THREE.CatmullRomCurve3([...pre, ...loop.slice(0, 5)], false); this.loop.arcLengthDivisions = this.open.arcLengthDivisions = 900;
    const Lo = this.open.getLengths(), Lc = this.loop.getLengths(), no = pre.length + 4; // Übergang am Stützpunkt loop[1]
    this.LO = Lo[900]; this.LC = Lc[900]; this.dSw = Lo[Math.round(900 * (pre.length + 1) / no)]; this.dC = Lc[Math.round(900 / loop.length)]; this.dNeck = Lo[Math.round(900 * 2 / no)] - 0.5;
  }
  at(d, out) { return d < this.dSw ? this.open.getPointAt(clamp(d / this.LO), out) : this.loop.getPointAt((((d - this.dSw + this.dC) / this.LC) % 1 + 1) % 1, out); }
  dist(t) { const T1 = 1.5, a = this.dNeck; if (t <= 0) return 0; if (t < T1) return a * (t / T1) ** 2; const v1 = 2 * a / T1, vc = 4.3, k = 0.9, x = t - T1; return a + vc * x + (v1 - vc + 4) * k * (1 - Math.exp(-x / k)); }
  start(t) { this.state = 'flug'; this.t0 = t; for (const c of this.cells) c.popped = false; }
  idle() { this.state = 'kolben'; }
  home(t) { if (this.state === 'aus') return; if (this.state === 'flug') { this.state = 'heim'; this.tH = t; for (const c of this.cells) { c.from = c.pos.clone(); c.fs = c.g.scale.x; } } }
  hide() { this.state = 'aus'; for (const c of this.cells) c.g.visible = false; }
  land() { // vor dem Umblättern: erst hinter das Buch, dann in die neuen Seiten eintauchen
    if (this.state === 'aus') return; this.state = 'landung'; for (const c of this.cells) { c.from = c.pos.clone(); c.fs = c.g.scale.x; c.sunk = false; } }
  boil(t) { if (this.state !== 'flug') return 0; const x = t - this.t0; return smooth(x / 0.8) * (1 - smooth((x - 4.6) / 1.2)); }
  update(t, dt, cam, calm = 1) {
    if (this.state === 'aus') return; const { x, y, z, s, dims: D } = this.F, p = V(), q = V(), tan = V(), u = V(), up = V(0, 1, 0), rgt = V(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
    for (const c of this.cells) {
      c.g.visible = true; const a = t * 0.9 + c.i * Math.PI, inF = p.set(x + Math.cos(a) * 0.72 * s, y + (D.y + D.level * 0.52 + Math.sin(t * 1.3 + c.i * 2) * 0.22) * s, z + Math.sin(a) * 0.72 * s).clone(), s0 = 0.2 * s / 0.72; let sc = s0, st = 1;
      if (this.state === 'kolben') { c.pos.copy(inF); }
      else if (this.state === 'heim') { const k = smooth((t - this.tH) / 1.5), top = q.set(x, y + (D.y + D.H) * s + 1.2, z); p.copy(c.from).lerp(top, smooth(k * 1.35)); p.y += Math.sin(Math.PI * Math.min(1, k * 1.35)) * 1.8; if (k > 0.74) p.lerp(inF, (k - 0.74) / 0.26); c.pos.copy(p); sc = lerp(c.fs, s0, smooth(k * 1.25)); }
      else if (this.state === 'landung') {
        const sd = c.i ? 1 : -1, k = smooth(this.P / 2.5), s2 = clamp((this.P - 2.9 - c.i * 0.12) / 1.25), k2 = smooth(s2); p.copy(c.from).lerp(q.set(sd * 4.7, 8.0 + Math.sin(t * 1.1 + c.i) * 0.3, -9.3), k); p.y += Math.sin(Math.PI * Math.min(1, this.P / 2.5)) * 1.6; p.x = lerp(p.x, sd * 5, k2); p.z = lerp(p.z, -0.55, k2); p.y = lerp(p.y + Math.sin(Math.PI * k2) * 1.2, -1.6, s2 ** 2.2);
        c.pos.copy(p); sc = lerp(c.fs, c.size, smooth(this.P / 1.4)) * (1 + 0.25 * s2); tan.set(0, 0, 0);
        if (!c.sunk && p.y < 1.9 && s2 > 0.3) { c.sunk = true; this.onSink?.(c); for (let i = 0; i < 170; i++) { const r = this.sp.r, e = r() * 6.283, o = 1.5 + r() * 5; this.sp.add(q.set(p.x + Math.cos(e) * 1.4, 1.4, p.z + Math.sin(e) * 1.4), u.set(Math.cos(e) * o, 1.5 + r() * 5, Math.sin(e) * o * 1.15), c.col, 0.9 + r() * 1.5, 0.2 + r() * 0.34, 1.3); } }
        if (s2 >= 1) sc = 1e-4;
      }
      else {
        const tt = (t - this.t0 - c.delay), d = this.dist(tt); if (tt <= 0) { c.pos.copy(inF); } else {
          this.at(d, p); this.at(d + 0.15, q); tan.copy(q).sub(p).normalize(); const free = smooth((d - this.dNeck - 1) / 7), w = clamp(tt / 0.7); rgt.crossVectors(tan, up).normalize(); const h = d * 0.42 + c.i * Math.PI; u.crossVectors(rgt, tan).normalize();
          p.addScaledVector(rgt, Math.cos(h) * 0.75 * free).addScaledVector(u, Math.sin(h) * 0.75 * free); if (w < 1) p.lerpVectors(inF, p, smooth(w)); c.pos.copy(p);
          const g = clamp((d - this.dNeck) / 6.5); sc = lerp(s0, c.size, g <= 0 ? 0 : Math.min(1.06, spring(g))); st = 1 + 0.55 * Math.exp(-(((d - this.dNeck) / 1.6) ** 2));
          if (!c.popped && d > this.dNeck + 0.3) { c.popped = true; this.onPop?.(c); const m = c.col.clone().lerp(new THREE.Color('#5fffe0'), 0.5); for (let i = 0; i < 130; i++) { const r = this.sp.r, e = r() * 6.283, o = 0.5 + r() * 2.2; this.sp.add(c.pos, V(Math.cos(e) * o, 3 + r() * 6.5, Math.sin(e) * o), r() < 0.5 ? m : c.col, 1.1 + r() * 1.5, 0.22 + r() * 0.34, 1.6); } }
        } }
      // Angetippte Zelle kommt nach vorn und bleibt dort schweben, solange ihre Karte offen ist
      c.near = clamp((c.near || 0) + dt * (this.focus === c.id && this.state === 'flug' ? 0.9 : -0.9)); const nr = smooth(c.near);
      if (nr > 0) { const th = Math.tan(cam.fov * Math.PI / 360), D = Math.max(14.5, 2.25 / (th * cam.aspect)), wide = cam.aspect > 1.1; q.set(wide ? 0.34 * th * cam.aspect * D : 0, (wide ? 0.06 : 0.36) * th * D + Math.sin(t * 1.1) * 0.12, -D).applyMatrix4(cam.matrixWorld); c.pos.lerp(q, nr); }
      // Schnittfläche zur Kamera neigen, damit man die Organellen sieht
      u.copy(cam.position).sub(c.pos).normalize().multiplyScalar(0.6).addScaledVector(up, 0.74); u.x += Math.sin(t * 0.7 + c.i * 2) * 0.24; u.z += Math.cos(t * 0.53 + c.i) * 0.14; if (this.state === 'flug') u.addScaledVector(tan, -0.18); u.normalize();
      qa.setFromUnitVectors(up, u); qb.setFromAxisAngle(up, t * (c.i ? -0.2 : 0.24) + c.i * 0.4); c.g.quaternion.copy(qa).multiply(qb);
      const wb = 1 + Math.sin(t * 3.4 + c.i * 2) * 0.014; c.g.position.copy(c.pos); c.g.scale.set(sc / Math.sqrt(st) * wb, sc * Math.sqrt(st) / wb, sc / Math.sqrt(st) * wb);
      if (this.state !== 'kolben' && dt > 0 && sc > 0.35 && c.pos.y > 1.2) { c.acc += dt * 85 * calm; while (c.acc > 1) { c.acc--; const r = this.sp.r; q.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(1.45 * sc * (0.5 + r() * 0.5)); u.copy(q).multiplyScalar(0.25); q.add(c.pos).addScaledVector(tan, -1.0 * sc); this.sp.add(q, u, r() < 0.25 ? new THREE.Color('#fff0c4') : c.col, 1.5 + r() * 2.0, 0.12 + r() * r() * 0.36, 0.04); } }
    }
  }
}
