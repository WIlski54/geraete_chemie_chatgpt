// Bausatz: kleine Geometrie-Helfer und ein Sammler, der alles je Material zu EINEM Mesh verschmilzt.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mats } from './materials.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const seg = (t, start, dur) => clamp((t - start) / dur);
export const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
// Feder mit leichtem Überschwingen (Papiermechanik): 0 -> 1
export const spring = (x) => { x = clamp(x); return x >= 1 ? 1 : (1 - Math.exp(-6.2 * x) * Math.cos(9.5 * x)) + (x ** 6) * Math.exp(-6.2) * Math.cos(9.5); };

export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const box = (w, h, d, r = 0) => {
  const g = r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d);
  return g.translate(0, h / 2, 0);
};
export const cyl = (rb, rt, h, s = 24, open = false) => new THREE.CylinderGeometry(rt, rb, h, s, 1, open).translate(0, h / 2, 0);
export const sph = (r, w = 24, h = 16) => new THREE.SphereGeometry(r, w, h);
export const ico = (r, d = 1) => new THREE.IcosahedronGeometry(r, d);
export const torus = (R, r, a = 40, b = 10, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, b, a, arc);
export const lathe = (pts, s = 40) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(Math.max(p[0], 0.0001), p[1])), s);
export const spline = (pts, n = 40) => new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(p[0], p[1]))).getPoints(n).map((p) => [Math.max(p.x, 0), p.y]);
export const tube = (pts, r, s = 40, rad = 8, closed = false, type = 'catmullrom') =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : V(...p))), closed, type, 0.5), s, r, rad, closed);
export const extr = (shape, depth, bevel = 0, cs = 12, bs = 2) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: bs, curveSegments: cs });
export function rod(a, b, r, s = 10, r2 = r) {
  const A = a.isVector3 ? a : V(...a), B = b.isVector3 ? b : V(...b), d = B.clone().sub(A), L = d.length();
  const g = new THREE.CylinderGeometry(r2, r, L, s, 1).translate(0, L / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
  return g.translate(A.x, A.y, A.z);
}

const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color(), _v = V();
function M(p, r, s) {
  _e.set(r?.[0] || 0, r?.[1] || 0, r?.[2] || 0);
  const sc = s === undefined ? V(1, 1, 1) : (typeof s === 'number' ? V(s, s, s) : V(...s));
  return new THREE.Matrix4().compose(V(p?.[0] || 0, p?.[1] || 0, p?.[2] || 0), _q.setFromEuler(_e), sc);
}

export class Build {
  constructor() { this.parts = {}; this.mat = new THREE.Matrix4(); this.stack = []; }
  at(p, r, s, fn) { this.stack.push(this.mat.clone()); this.mat.multiply(M(p, r, s)); fn(this); this.mat = this.stack.pop(); return this; }
  add(geo, name = 'paint', color = '#ffffff', p, r, s) {
    let g = geo.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    const n = g.attributes.position.count;
    if (!g.index) { const ix = new Uint32Array(n); for (let i = 0; i < n; i++) ix[i] = i; g.setIndex(new THREE.BufferAttribute(ix, 1)); }
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    g.clearGroups();
    const m = this.mat.clone(); if (p || r || s !== undefined) m.multiply(M(p, r, s));
    g.applyMatrix4(m);
    if (m.determinant() < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 2]; ix[i + 2] = t; } }
    const col = new Float32Array(n * 3), P = g.attributes.position;
    const fn = typeof color === 'function' ? color : null;
    if (!fn) _c.set(color);
    for (let i = 0; i < n; i++) { if (fn) { _v.fromBufferAttribute(P, i); _c.set(fn(_v, i)); } col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const tri = mats[name]?.userData.tri;
    if (tri) { // Box-Projektion in Objektkoordinaten
      const N = g.attributes.normal, U = g.attributes.uv;
      for (let i = 0; i < n; i++) {
        const ax = Math.abs(N.getX(i)), ay = Math.abs(N.getY(i)), az = Math.abs(N.getZ(i));
        const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        if (ay > ax && ay > az) U.setXY(i, x * tri, z * tri); else if (ax > az) U.setXY(i, z * tri, y * tri); else U.setXY(i, x * tri, y * tri);
      }
    }
    (this.parts[name] ||= []).push(g);
    return this;
  }
  // ao: unterer Rand wird dunkler, damit die Dinge auf dem Boden "sitzen"
  finish({ ao = 0.7, aoH = 0.9 } = {}) {
    const grp = new THREE.Group();
    for (const [name, list] of Object.entries(this.parts)) {
      const g = mergeGeometries(list, false), mat = mats[name];
      if (!mat) throw new Error('Material fehlt: ' + name);
      if (ao && !mat.userData.noAO) {
        const P = g.attributes.position, C = g.attributes.color;
        for (let i = 0; i < P.count; i++) { const k = lerp(1 - ao * 0.7, 1, smooth(P.getY(i) / aoH)); if (k < 1) C.setXYZ(i, C.getX(i) * k, C.getY(i) * k, C.getZ(i) * k); }
      }
      const m = new THREE.Mesh(g, mat); m.name = name;
      m.castShadow = mat.userData.cast !== false; m.receiveShadow = mat.userData.receive !== false;
      m.renderOrder = mat.userData.order || 0;
      grp.add(m);
    }
    return grp;
  }
}
