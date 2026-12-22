// Die Akademie: Säulenportikus, Seitenflügel, Uhrturm mit Kuppel und Atomkrone.
import * as THREE from 'three';
import { Build, V, box, cyl, sph, lathe, spline, torus, extr, tube, rod, clamp, smooth, easeOut, spring, seg } from './kit.js';
import { canvas, tex, SERIF } from './textures.js';

const ST = '#d8b88c', ST2 = '#ead2a8', DK = '#8a6a48', SL = '#3d5560', BR = '#d9a94c', WARM = '#ffb648';

function arch(w, h) { const s = new THREE.Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI); s.lineTo(-r, 0); return s; }
function win(b, x, y, z, w, h, ry = 0) { // Bogenfenster mit Laibung, Sprossen und Sims
  b.at([x, y, z], [0, ry, 0], 1, () => {
    const o = arch(w + 0.16, h + 0.08); o.holes.push(arch(w, h)); b.add(extr(o, 0.09, 0.012, 10, 1), 'smoothstone', ST2, [0, 0, -0.02]);
    b.add(new THREE.ShapeGeometry(arch(w, h), 10), 'window', (v) => (v.y % 1 > 0.4 ? '#ffb545' : '#ff8a24'), [0, 0, 0.012]);
    b.add(box(0.03, h, 0.03), 'paint', '#4a2f1c', [0, 0, 0.03]); for (const k of [0.33, 0.62]) b.add(box(w, 0.03, 0.03), 'paint', '#4a2f1c', [0, h * k, 0.03]);
    b.add(box(w + 0.24, 0.07, 0.16, 0.02), 'smoothstone', ST2, [0, -0.08, 0.04]);
  });
}
const cornice = (b, w, y, d, c = ST2) => { b.add(box(w + 0.16, 0.08, d + 0.16), 'smoothstone', c, [0, y, 0]); b.add(box(w + 0.32, 0.1, d + 0.32, 0.03), 'smoothstone', c, [0, y + 0.08, 0]); };
function roof(b, w, d, h, y, over = 0.18) { // Walmdach
  const W = w / 2 + over, D = d / 2 + over, k = Math.min(D * 0.95, W * 0.8), g = new THREE.BufferGeometry();
  const p = [[-W, 0, D], [W, 0, D], [W, 0, -D], [-W, 0, -D], [-W + k, h, 0], [W - k, h, 0]], f = [[0, 1, 5], [0, 5, 4], [1, 2, 5], [2, 3, 4], [2, 4, 5], [3, 0, 4]], a = [];
  for (const t of f) for (const i of t) a.push(...p[i]); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); b.add(g, 'slate', SL, [0, y, 0]);
  b.add(rod([-W + k, y + h, 0], [W - k, y + h, 0], 0.05, 8), 'brass', '#9fb0a2');
}
function balustrade(b, x0, x1, y, z) { const n = Math.round((x1 - x0) / 0.17); for (let i = 0; i <= n; i++) b.add(lathe([[0, 0], [0.045, 0], [0.03, 0.05], [0.05, 0.14], [0.025, 0.24], [0.04, 0.28]], 8), 'smoothstone', ST2, [x0 + (x1 - x0) * i / n, y, z]); b.add(box(x1 - x0 + 0.1, 0.05, 0.12), 'smoothstone', ST2, [(x0 + x1) / 2, y + 0.27, z]); }

function clockTex() {
  return tex(canvas(256, 256, (g) => {
    g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.strokeStyle = '#5a3a1c'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(128, 128, 84, 0, 7); g.stroke();
    g.fillStyle = '#3a2412'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 25px ${SERIF}`;
    ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { g.save(); g.translate(128, 128); g.rotate(i * Math.PI / 6); g.translate(0, -100); g.fillText(t, 0, 0); g.restore(); });
  }), { srgb: true });
}

export function makeAcademy() {
  const root = new THREE.Group(), parts = {};
  { // Mittelbau mit Portikus
    const b = new Build(), w = 3.3, d = 2.6;
    b.add(box(w, 3.5, d), 'stone', ST, [0, 0.3, 0]); b.add(box(w + 0.2, 0.36, d + 0.2, 0.03), 'smoothstone', DK);
    cornice(b, w, 3.72, d); 
    for (let i = 0; i < 5; i++) b.add(box(3.5 - i * 0.08, 0.09, 2.0 - i * 0.2, 0.015), 'smoothstone', i % 2 ? ST2 : '#dcc49a', [0, i * 0.09, d / 2 + 0.55 - i * 0.02]);
    const zc = d / 2 + 0.95;
    for (let i = 0; i < 6; i++) { // Säulen mit Kanneluren
      const x = -1.4 + i * 0.56; const g = new THREE.CylinderGeometry(0.115, 0.14, 2.25, 40, 1), P = g.attributes.position;
      for (let k = 0; k < P.count; k++) { const a = Math.atan2(P.getZ(k), P.getX(k)), f = 1 - 0.09 * Math.pow(Math.abs(Math.sin(a * 10)), 0.7); P.setX(k, P.getX(k) * f); P.setZ(k, P.getZ(k) * f); } g.computeVertexNormals(); g.translate(0, 1.125, 0);
      b.at([x, 0.45, zc], null, 1, () => { b.add(g, 'smoothstone', ST2, [0, 0.12, 0]); b.add(box(0.38, 0.06, 0.38, 0.01), 'smoothstone', ST2); b.add(torus(0.145, 0.035, 24, 8), 'smoothstone', ST2, [0, 0.09, 0], [Math.PI / 2, 0, 0]);
        for (const s of [-1, 1]) for (const z of [-0.11, 0.11]) b.add(torus(0.055, 0.025, 14, 6), 'smoothstone', ST2, [s * 0.12, 2.4, z]); b.add(box(0.38, 0.06, 0.32, 0.01), 'smoothstone', ST2, [0, 2.45, 0]); });
    }
    b.add(box(3.35, 0.42, 1.25), 'smoothstone', ST2, [0, 2.96, zc - 0.42]); b.add(box(3.6, 0.09, 1.45, 0.02), 'smoothstone', ST2, [0, 3.38, zc - 0.42]);
    const t = new THREE.Shape([[-1.75, 0], [1.75, 0], [0, 0.88]].map((p) => new THREE.Vector2(...p))); b.add(extr(t, 1.25, 0.03), 'smoothstone', ST, [0, 3.47, zc - 1.05]);
    for (const s of [-1, 1]) b.add(rod([s * 1.85, 3.48, zc + 0.16], [0, 4.42, zc + 0.16], 0.055, 8), 'smoothstone', ST2);
    for (let i = 0; i < 3; i++) b.add(torus(0.27, 0.018, 40, 6), 'brass', BR, [0, 3.83, zc + 0.27], [0, 0, i * Math.PI / 3], [1, 0.36, 1]); b.add(sph(0.065), 'brass', BR, [0, 3.83, zc + 0.28]);
    // Tür und Nischen
    b.add(extr(arch(0.86, 1.75), 0.05, 0.02), 'smoothstone', ST2, [0, 0.42, d / 2]); b.add(new THREE.ShapeGeometry(arch(0.66, 1.6), 10), 'window', '#ff9a30', [0, 0.45, d / 2 + 0.09]);
    for (const s of [-1, 1]) { b.add(box(0.3, 1.18, 0.05), 'wood', '#6b3f22', [s * 0.17, 0.45, d / 2 + 0.1]); b.add(sph(0.03, 8, 6), 'brass', BR, [s * 0.05, 1.0, d / 2 + 0.17]); win(b, s * 1.05, 1.15, d / 2, 0.42, 1.2); }
    for (const s of [-1, 1]) win(b, s * (w / 2), 1.5, 0.3, 0.42, 1.3, s * Math.PI / 2);
    parts.core = b.finish({ ao: 0.8, aoH: 0.8 });
    const ins = tex(canvas(1024, 96, (g) => { g.clearRect(0, 0, 1024, 96); g.fillStyle = '#7a4a16'; g.font = `700 62px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('S C I E N T I A  ·  E T  ·  V E R I T A S', 512, 50, 980); }), { srgb: true });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.3), new THREE.MeshStandardMaterial({ map: ins, transparent: true, metalness: 0.5, roughness: 0.4 })); m.position.set(0, 3.17, zc + 0.21); parts.core.add(m);
  }
  for (const s of [-1, 1]) { // Seitenflügel, klappen vom Mittelbau weg auf
    const b = new Build(), w = 2.45, d = 2.1, cx = s * w / 2;
    b.at([cx, 0, 0], null, 1, () => {
      b.add(box(w, 2.75, d), 'stone', ST, [0, 0.25, 0]); b.add(box(w + 0.12, 0.3, d + 0.12, 0.02), 'smoothstone', DK); b.add(box(w + 0.05, 0.07, d + 0.08), 'smoothstone', ST2, [0, 1.55, 0]); cornice(b, w, 2.92, d); roof(b, w, d, 0.95, 3.1); balustrade(b, -w / 2 + 0.05, w / 2 - 0.05, 3.1, d / 2 + 0.1);
      for (let i = 0; i < 3; i++) { win(b, -0.76 + i * 0.76, 0.52, d / 2, 0.4, 0.85); win(b, -0.76 + i * 0.76, 1.78, d / 2, 0.4, 0.92); }
      for (const y of [0.52, 1.78]) win(b, s * w / 2, y, 0, 0.4, 0.88, s * Math.PI / 2);
      b.add(box(0.26, 0.9, 0.26), 'stone', '#b98d62', [s * 0.55, 3.45, -0.2]); b.add(box(0.34, 0.08, 0.34), 'smoothstone', ST2, [s * 0.55, 4.35, -0.2]);
    });
    parts[s < 0 ? 'wingL' : 'wingR'] = b.finish({ ao: 0.8, aoH: 0.8 });
  }
  const quoins = (b, w, h, y0) => { for (let i = 0; i < h / 0.3 - 0.5; i++) for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = i % 2 ? 0.3 : 0.2; b.add(box(l, 0.26, 0.5 - l), 'smoothstone', ST2, [sx * (w / 2 - l / 2 + 0.03), y0 + i * 0.3, sz * (w / 2 - (0.5 - l) / 2 + 0.03)]); } };
  { const b = new Build(), w = 1.95; // Turm, unterer Teil
    b.add(box(w, 4.6, w), 'stone', ST); quoins(b, w, 4.5, 0.05); cornice(b, w, 4.55, w);
    b.add(box(w + 0.14, 0.12, w + 0.14, 0.02), 'smoothstone', ST2, [0, 2.0, 0]);
    for (const [x, z, r] of [[0, w / 2, 0], [-w / 2, 0, -Math.PI / 2], [w / 2, 0, Math.PI / 2]]) { win(b, x, 2.45, z, 0.52, 1.7, r); win(b, x, 0.75, z, 0.42, 1.0, r); }
    parts.t1 = b.finish({ ao: 0 }); }
  { const b = new Build(), w = 1.75; // Uhrgeschoss
    b.add(box(w, 1.9, w), 'stone', ST); quoins(b, w, 1.8, 0.03); cornice(b, w, 1.88, w); parts.t2 = b.finish({ ao: 0 });
    const ct = clockTex(), cm = new THREE.MeshStandardMaterial({ map: ct, emissive: '#ffcf87', emissiveMap: ct, emissiveIntensity: 0, roughness: 0.5 }); parts.clockM = cm; parts.hands = [];
    for (const [x, z, r] of [[0, 1, 0], [-1, 0, -Math.PI / 2], [1, 0, Math.PI / 2]]) {
      const c = new THREE.Group(), k = new Build(); k.add(torus(0.62, 0.055, 48, 8), 'brass', BR); c.add(k.finish({ ao: 0 })); c.add(new THREE.Mesh(new THREE.CircleGeometry(0.6, 48), cm));
      const hd = [[0.3, 0.05], [0.47, 0.035]].map(([l, ww]) => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(ww, l, 0.02).translate(0, l / 2 - 0.05, 0.03), new THREE.MeshStandardMaterial({ color: '#2a1a0d' })); g.add(m); c.add(g); return g; });
      parts.hands.push(hd); c.position.set(x * (w / 2 + 0.03), 1.0, z * (w / 2 + 0.03)); c.rotation.y = r; parts.t2.add(c);
    } }
  { const b = new Build(); // Laterne mit Säulen, Kupferkuppel
    b.add(cyl(0.92, 0.92, 0.16, 8), 'smoothstone', ST2, null, [0, Math.PI / 8, 0]); b.add(cyl(0.42, 0.42, 1.2, 24), 'window', '#ffa53a', [0, 0.16, 0]);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; b.add(cyl(0.085, 0.07, 1.25, 14), 'smoothstone', ST2, [Math.cos(a) * 0.76, 0.16, Math.sin(a) * 0.76]); b.add(box(0.2, 0.06, 0.2), 'smoothstone', ST2, [Math.cos(a) * 0.76, 1.38, Math.sin(a) * 0.76], [0, -a, 0]); }
    b.add(cyl(0.98, 0.98, 0.14, 8), 'smoothstone', ST2, [0, 1.42, 0], [0, Math.PI / 8, 0]); b.add(cyl(1.06, 1.02, 0.08, 40), 'smoothstone', ST2, [0, 1.56, 0]);
    const dome = spline([[0.98, 0], [0.95, 0.3], [0.8, 0.72], [0.5, 1.05], [0.2, 1.24], [0.12, 1.42]], 30);
    b.add(lathe(dome, 48), 'enamel', '#4f9c8c', [0, 1.62, 0]); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; b.add(tube(dome.filter((_, k) => k % 3 === 0).map(([r, y]) => [Math.cos(a) * (r + 0.01), 1.62 + y, Math.sin(a) * (r + 0.01)]), 0.026, 18, 6), 'brass', '#b9d0a6'); }
    b.add(lathe([[0, 0], [0.2, 0], [0.16, 0.12], [0.07, 0.2], [0.05, 0.62], [0, 0.62]], 24), 'brass', BR, [0, 3.0, 0]);
    parts.t3 = b.finish({ ao: 0 }); }
  { const b = new Build(); b.add(sph(0.13), 'brass', '#f0c060'); // Atom als Turmkrone
    for (let i = 0; i < 3; i++) { b.add(torus(0.62, 0.022, 64, 8), 'brass', BR, null, [Math.PI / 2 * 0.86, i * Math.PI / 3 * 0 + 0, i * Math.PI / 3], [1, 0.42, 1]); }
    parts.atom = b.finish({ ao: 0 }); parts.atom.position.y = 4.05; parts.t3.add(parts.atom);
    parts.el = [0, 1, 2].map(() => { const m = new THREE.Mesh(sph(0.055, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2.6, 2.6) })); parts.atom.add(m); return m; }); }

  const piv = (o, x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); o.position.set(-0, 0, -z); g.add(o); root.add(g); return g; };
  const wl = piv(parts.wingL, -1.6, -0.9), wr = piv(parts.wingR, 1.6, -0.9);
  root.add(parts.core, parts.t1, parts.t2, parts.t3);
  const tz = -0.35;
  root.setPop = (k, lin) => { // lin: 0..1 linear; Klappflügel und Teleskopturm
    const c = spring(seg(lin, 0, 0.42)); parts.core.scale.set(1, 1, Math.max(0.02, Math.min(1, c))); parts.core.rotation.x = -(1 - c) * 1.45; 
    const w = spring(seg(lin, 0.2, 0.4)); wl.rotation.y = (1 - w) * 1.5; wr.rotation.y = -(1 - w) * 1.5; wl.visible = wr.visible = lin > 0.2;
    for (const [g, s] of [[wl, 1], [wr, 1]]) g.scale.set(Math.max(0.02, Math.min(1, w)), Math.min(1, 0.2 + w * 0.8), 1);
    const a = easeOut(seg(lin, 0.34, 0.26)), b2 = easeOut(seg(lin, 0.52, 0.24)), c2 = spring(seg(lin, 0.68, 0.32));
    parts.t1.position.set(0, 3.6 - (1 - a) * 5.6, tz); parts.t2.position.set(0, parts.t1.position.y + 4.72 - (1 - b2) * 2.2, tz); parts.t3.position.set(0, parts.t2.position.y + 2.05 - (1 - c2) * 1.9, tz);
    parts.t1.visible = lin > 0.3; parts.t2.visible = lin > 0.4; parts.t3.visible = lin > 0.6;
    parts.t3.scale.set(Math.min(1, 0.55 + c2 * 0.45), Math.max(0.05, c2), Math.min(1, 0.55 + c2 * 0.45));
  };
  root.tick = (t, lit) => {
    parts.atom.rotation.y = t * 0.6; parts.clockM.emissiveIntensity = 0.55 * lit;
    parts.el.forEach((e, i) => { const a = t * (2.4 + i * 0.4) + i * 2, v = V(Math.cos(a) * 0.62, Math.sin(a) * 0.62 * 0.42, 0).applyEuler(new THREE.Euler(Math.PI / 2 * 0.86, 0, i * Math.PI / 3)); e.position.copy(v); });
    const d = new Date(), h = d.getHours() % 12 + d.getMinutes() / 60, m = d.getMinutes() + d.getSeconds() / 60;
    for (const [a, b] of parts.hands) { a.rotation.z = -h / 12 * Math.PI * 2; b.rotation.z = -m / 60 * Math.PI * 2; }
  };
  root.setPop(0, 0); return root;
}
