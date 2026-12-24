// Versuch „Schwenken“: Beide Gläser bekommen dieselbe Bewegung, gleich viel Wasser und dieselben Spritzer.
// Ob ein Tropfen herausfliegt, entscheidet allein die Form der Wand.
import * as THREE from 'three';
import { V, smooth, rng } from '../kit.js';
import { mats } from '../materials.js';
import { wand as wall, pegel } from './geraete.js';

const N = 40, OMEGA = 8.2, GRAV = 13, DROPS = 130, R0 = 1.3;
export const DAUER = 7.4, MENGE = 200; // Milliliter in jedem Glas
class Glas {
  constructor(d) {
    this.d = d; this.pr = d.pr; const a = this.level = pegel(d.pr, MENGE);
    const rows = []; for (const q of [0, 0.5, 0.9, 1]) rows.push([q, 0.06]); for (let i = 1; i <= 14; i++) rows.push([1, 0.06 + (a - 0.06) * i / 14]); for (const q of [0.97, 0.85, 0.65, 0.4, 0.15, 0]) rows.push([q, a]); this.rows = rows;
    const g = this.g = new THREE.BufferGeometry(), n = rows.length * (N + 1), ix = [], C = new Float32Array(n * 3), c = new THREE.Color('#0f5fc4'); for (let i = 0; i < n; i++) C.set([c.r, c.g, c.b], i * 3); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    for (let j = 1; j < rows.length; j++) for (let i = 0; i < N; i++) { const p = (j - 1) * (N + 1) + i, q = p + N + 1; ix.push(p, q, p + 1, p + 1, q, q + 1); } g.setIndex(ix);
    this.m = new THREE.Mesh(g, mats.liquid); this.m.renderOrder = 14; this.m.frustumCulled = false; this.m.visible = false; d.g.add(this.m); this.raus = 0; this.form(0, 0);
  }
  form(phi, amp) { // schräge, umlaufende Oberfläche mit Mulde in der Mitte; gleiche Neigung in beiden Gläsern
    let top = 0;     const A = 1.0 * amp, B = 0.5 * amp, P = this.g.attributes.position; let k = 0; for (const [q, y] of this.rows) { const f = smooth(y / this.level); for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, c = Math.cos(a - phi); let yy = y, r = 0; for (let n = 0; n < 4; n++) { r = (wall(this.pr, Math.max(0.06, yy)) - 0.05) * q; const x = r / R0, w = y + f * (A * x * c + B * (x * x - 0.5)); yy = n ? (yy + w) / 2 : w; } yy = Math.max(0.06, yy); r = (wall(this.pr, yy) - 0.05) * q; P.setXYZ(k++, Math.cos(a) * r, yy, Math.sin(a) * r); if (q === 1 && yy > top) top = yy; } }
    P.needsUpdate = true; this.g.computeVertexNormals(); this.crest = top;
  }
}
export class Versuch {
  constructor(d1, d2) {
    this.G = [new Glas(d1), new Glas(d2)]; this.t = -1; this.acc = 0; this.phi = 0; this.r = rng(12);
    this.D = this.G.map((q) => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshPhysicalMaterial({ color: '#2f86de', roughness: 0.08, transparent: true, opacity: 0.92, emissive: '#1a5fae', emissiveIntensity: 0.4 }), DROPS); m.renderOrder = 18; m.frustumCulled = false; m.visible = false; q.d.g.add(m); return { m, q, L: Array.from({ length: DROPS }, () => ({ on: false, p: V(), v: V(), s: 0, out: false })) }; });
    this.M = new THREE.Matrix4(); this.next = 0; this.nv = V(); this.write();
  }
  show(on) { for (const q of this.G) q.m.visible = on; for (const d of this.D) d.m.visible = on; if (!on) { this.t = -1; this.reset(); } }
  reset() { for (const d of this.D) for (const x of d.L) x.on = false; for (const q of this.G) { q.raus = 0; q.form(0, 0); } this.write(); }
  start() { this.reset(); this.t = 0; this.acc = 0; this.r = rng(12); }
  get laeuft() { return this.t >= 0 && this.t < DAUER; }
  amp() { return this.t < 0 ? 0 : smooth(this.t / 1.6) * (1 - smooth((this.t - 5.4) / 1.4)); }
  step(dt) { // liefert true, wenn der Versuch gerade zu Ende ging
    if (this.t < 0) return false; const was = this.t; this.t = Math.min(DAUER, this.t + dt); const a = this.amp(); this.phi -= dt * OMEGA * (0.35 + 0.65 * a); for (const q of this.G) q.form(this.phi, a);
    if (a > 0.72 && was < DAUER) { this.acc += dt * 26; while (this.acc > 1) { this.acc--; this.spawn(a); } }
    const n = 3, h = dt / n; for (let i = 0; i < n; i++) for (const d of this.D) this.move(d, h); this.write(); return was < DAUER && this.t >= DAUER;
  }
  spawn(a) { // derselbe Zufall für beide Gläser
    const r = this.r, up = 5.4 + r() * 3.6, tan = 2.6 + r() * 2.2, da = (r() - 0.5) * 0.5, s = 0.035 + r() * 0.05, i = this.next = (this.next + 1) % DROPS;
    for (const { q, L } of this.D) { const x = L[i], w = this.phi + da, y = Math.min(q.crest, q.d.H * 0.8), R = wall(q.pr, y) - 0.08; x.on = true; x.out = x.top = false; x.s = s; x.p.set(Math.cos(w) * R, y, Math.sin(w) * R); x.v.set(Math.sin(w) * tan, up * a, -Math.cos(w) * tan); }
  }
  move({ q, L }, h) {
    const rim = q.pr[q.pr.length - 1][0]; for (const x of L) {
      if (!x.on) continue; const { p, v } = x; v.y -= GRAV * h; p.addScaledVector(v, h); const r = Math.hypot(p.x, p.z) || 1e-6;
      if (x.out) { if (p.y < -1.6) x.on = false; continue; }
      if (p.y > q.d.H) { x.top = true; continue; }
      if (x.top) { x.top = false; if (r > rim) { x.out = true; q.raus++; continue; } }
      if (p.y < q.level * 0.9 && v.y < 0) { x.on = false; continue; }
      const R = wall(q.pr, p.y) - x.s; if (r > R) { const m = (wall(q.pr, p.y + 0.05) - wall(q.pr, p.y - 0.05)) / 0.1, l = Math.hypot(1, m); this.nv.set(-p.x / r / l, m / l, -p.z / r / l); const vn = v.dot(this.nv); if (vn < 0) v.addScaledVector(this.nv, -1.12 * vn); p.x *= R / r; p.z *= R / r; }
    }
  }
  write() { for (const { m, L } of this.D) { L.forEach((x, i) => { const s = x.on ? x.s : 0.0001; this.M.makeScale(s, s * 1.15, s).setPosition(x.p); m.setMatrixAt(i, this.M); }); m.instanceMatrix.needsUpdate = true; } }
}
export const geneigt = (v, out) => { const a = v.amp() * 0.24; return out.set(Math.cos(v.phi) * a, 0, Math.sin(v.phi) * a); };
