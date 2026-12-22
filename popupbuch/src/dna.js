// DNA-Doppelhelix (B-Form): rechtsgängig, 10,5 Basenpaare je Windung, große und kleine Furche,
// Ganghöhe : Durchmesser = 3,4 : 2,0. A–T mit zwei, G–C mit drei Wasserstoffbrücken.
import * as THREE from 'three';
import { Build, V, box, cyl, sph, ico, lathe, spline, torus, rng, lerp, clamp, smooth } from './kit.js';
import { mats } from './materials.js';

export const BASE = { A: '#3fae6a', T: '#e4572e', G: '#f2b233', C: '#3a86d6' };
const R = 1.5, RISE = (3.4 / 2) * 2 * R / 10.5, N = 25, GROOVE = 2.45; // Winkel der kleinen Furche (rad)

export function makeDNA() {
  const root = new THREE.Group(), spin = new THREE.Group(); root.add(spin);
  const b = new Build(); // Sockel
  b.add(lathe([[0, 0], [2.15, 0], [2.15, 0.16], [2.05, 0.2], [1.95, 0.45], [1.95, 0.5], [1.7, 0.56], [1.7, 0.62], [0, 0.62]], 64), 'wood', '#5a3420');
  for (const [r, y] of [[2.08, 0.19], [1.72, 0.62]]) b.add(torus(r, 0.05, 72, 8), 'brass', '#d9a94c', [0, y, 0], [Math.PI / 2, 0, 0]);
  b.add(box(1.5, 0.32, 0.05, 0.02), 'brass', '#e0b154', [0, 0.1, 2.12], [-0.12, 0, 0]);
  b.add(cyl(0.28, 0.16, 0.35, 20), 'brass', '#d9a94c', [0, 0.6, 0]);
  root.add(b.finish({ ao: 0.6, aoH: 0.4 }));

  const r = rng(12), seq = Array.from({ length: N }, () => 'ATGC'[(r() * 4) | 0]), pair = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const inst = (g, m, n) => { const I = new THREE.InstancedMesh(g, m, n); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; spin.add(I); return I; };
  const plain = (o) => new THREE.MeshPhysicalMaterial(o);
  const phos = inst(ico(0.2, 2), plain({ color: '#ffffff', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }), N * 2);
  const sugar = inst(new THREE.CylinderGeometry(0.17, 0.17, 0.11, 5), plain({ color: '#ffffff', roughness: 0.35, clearcoat: 0.6 }), N * 2);
  const plate = inst(new THREE.BoxGeometry(1, 0.13, 0.42), plain({ color: '#ffffff', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 }), N * 2);
  const hb = inst(sph(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.45, 1.3) }), N * 3); hb.castShadow = false;
  const SUB = 8, strands = [0, 1].map((k) => { const g = new THREE.BufferGeometry(); const m = new THREE.Mesh(g, plain({ color: k ? '#e9c069' : '#8fd3cf', metalness: 0.55, roughness: 0.25, clearcoat: 0.6 })); m.castShadow = true; m.frustumCulled = false; spin.add(m); return m; });
  const RAD = 10, NS = (N - 1) * SUB + 1;
  for (const s of strands) { // Rohr mit festem Netz, nur Positionen ändern sich
    const ix = []; for (let i = 0; i < NS - 1; i++) for (let j = 0; j < RAD; j++) { const a = i * (RAD + 1) + j, c = a + RAD + 1; ix.push(a, c, a + 1, c, c + 1, a + 1); }
    s.geometry.setIndex(ix); s.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NS * (RAD + 1) * 3), 3)); s.geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NS * (RAD + 1) * 3), 3));
  }
  const c = new THREE.Color();
  for (let i = 0; i < N; i++) { const x = seq[i], y = pair[x]; plate.setColorAt(i * 2, c.set(BASE[x])); plate.setColorAt(i * 2 + 1, c.set(BASE[y])); for (let k = 0; k < 2; k++) { phos.setColorAt(i * 2 + k, c.set(k ? '#f6d98d' : '#bdeeea')); sugar.setColorAt(i * 2 + k, c.set(k ? '#d59b3a' : '#4aa6a4')); } }

  const Y0 = 1.05, M = new THREE.Matrix4(), q = new THREE.Quaternion(), s1 = V(1, 1, 1), p = V(), zero = V(0.0001, 0.0001, 0.0001), up = V(0, 1, 0);
  const bx = V(), bz = V(), by = V(0, 1, 0), A = V(), B = V(), T1 = V(), Nn = V(), Bn = V();
  const place = (k, i, tw, rise, out) => { // Rückgratpunkt; tw = Verdrillung 0 (Leiter) .. 1 (Helix)
    const ph = (i / 10.5) * Math.PI * 2 * tw + (k ? lerp(Math.PI, GROOVE, tw) : 0);
    return out.set(Math.sin(ph) * R, Y0 + i * RISE * rise, Math.cos(ph) * R);
  };
  let last = -1;
  root.setPop = (k) => { // Aufbau: erst Leiter, dann dreht sie sich ein
    k = clamp(k, 0, 1.2); if (k === last) return; last = k;
    const rise = smooth(k * 1.25), tw = clamp(smooth((k - 0.2) / 0.75), 0, 1.05);
    for (let i = 0; i < N; i++) {
      const show = clamp(k * 1.5 * N - i, 0, 1);
      place(0, i, tw, rise, A); place(1, i, tw, rise, B);
      bx.copy(B).sub(A); const L = bx.length(); bx.normalize(); bz.crossVectors(bx, by).normalize();
      M.makeBasis(bx, by, bz); q.setFromRotationMatrix(M);
      const pu = 'AG'.includes(seq[i]) ? 0.56 : 0.4, gap = 0.2, inner = L - 0.36, la = (inner - gap) * pu / 0.96, lb = (inner - gap) - la;
      const ps = show > 0 ? 1 : 0.0001;
      M.compose(p.copy(A).addScaledVector(bx, 0.18 + la / 2), q, s1.set(la * show + 0.0001, ps, ps)); plate.setMatrixAt(i * 2, M);
      M.compose(p.copy(B).addScaledVector(bx, -0.18 - lb / 2), q, s1.set(lb * show + 0.0001, ps, ps)); plate.setMatrixAt(i * 2 + 1, M);
      const n = 'GC'.includes(seq[i]) ? 3 : 2, mid = p.copy(A).addScaledVector(bx, 0.18 + la + gap / 2).clone();
      for (let h = 0; h < 3; h++) { M.compose(p.copy(mid).addScaledVector(bz, (h - (n - 1) / 2) * 0.13), q, h < n && show > 0.9 ? s1.set(1, 1, 1) : zero); hb.setMatrixAt(i * 3 + h, M); }
      [A, B].forEach((X, k2) => {
        M.compose(X, q, s1.setScalar(ps)); sugar.setMatrixAt(i * 2 + k2, M);
        place(k2, i + 0.5, tw, rise, p); const f = 1.06; p.x *= f; p.z *= f; M.compose(p, q, s1.setScalar(i === N - 1 ? 0.0001 : ps)); phos.setMatrixAt(i * 2 + k2, M);
      });
    }
    for (const I of [phos, sugar, plate, hb]) I.instanceMatrix.needsUpdate = true;
    strands.forEach((st, k2) => {
      st.geometry.setDrawRange(0, Math.floor(clamp(k * 1.5) * (NS - 1)) * RAD * 6);
      const P = st.geometry.attributes.position, Q = st.geometry.attributes.normal;
      for (let i = 0; i < NS; i++) {
        const t = i / SUB; place(k2, t, tw, rise, A); place(k2, t + 0.05, tw, rise, B); T1.copy(B).sub(A).normalize();
        Nn.set(A.x, 0, A.z).normalize(); Bn.crossVectors(T1, Nn).normalize(); Nn.crossVectors(Bn, T1);
        const rr = 0.095 * Math.min(1, k * 4);
        for (let j = 0; j <= RAD; j++) { const a = j / RAD * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a), id = i * (RAD + 1) + j, nx = Nn.x * cs + Bn.x * sn, ny = Nn.y * cs + Bn.y * sn, nz = Nn.z * cs + Bn.z * sn; P.setXYZ(id, A.x + nx * rr, A.y + ny * rr, A.z + nz * rr); Q.setXYZ(id, nx, ny, nz); }
      }
      P.needsUpdate = Q.needsUpdate = true;
    });
  };
  root.spin = spin; root.height = Y0 + N * RISE;
  root.setPop(0); return root;
}
