// Die Kunststoffkiste mit Klappdeckel, dazu Korkringe, Holzklotz und Namensschilder.
import * as THREE from 'three';
import { Build, box, cyl, lathe, rod, extr } from '../kit.js';
import { canvas, tex, SERIF } from '../textures.js';
import { mats, glassPatch } from '../materials.js';
import { G } from './texte.de.js';
import { SCHILD } from './plan.js';

export const KISTE = { w: 7.6, d: 5.0, h: 2.2 };
export function makeKiste() {
  const m = new THREE.MeshPhysicalMaterial({ color: '#f2f7fb', vertexColors: true, roughness: 0.3, transparent: true, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.1 }); glassPatch(m, 0.24, 0.72, 1.8); m.name = 'plastik'; Object.assign(m.userData, { cast: true, receive: false, order: 4, noAO: true }); mats.plastik = m;
  const { w, d, h } = KISTE, t = 0.12, b = new Build(), root = new THREE.Group();
  b.add(box(w - 0.3, 0.75, d - 0.3, 0.05), 'matte', '#2a2f36', [0, 0.12, 0]); // Schaumstoff
  for (const [x, z] of [[-2.4, -0.7], [-0.8, -0.9], [0.9, -0.9], [2.4, -0.7], [-1.7, 1], [0.1, 0.9], [1.5, 1], [2.6, 0.9]]) b.add(cyl(0.42, 0.42, 0.012, 28), 'matte', '#15181c', [x, 0.87, z]);
  b.add(box(w, 0.1, d, 0.05), 'plastik', '#ffffff'); for (const s of [-1, 1]) { b.add(box(w, h, t, 0.05), 'plastik', '#ffffff', [0, 0, s * (d - t) / 2]); b.add(box(t, h, d - 2 * t, 0.05), 'plastik', '#ffffff', [s * (w - t) / 2, 0, 0]); }
  for (const s of [-1, 1]) { b.add(box(w + 0.2, 0.12, 0.14, 0.05), 'plastik', '#ffffff', [0, h - 0.12, s * d / 2]); b.add(box(0.14, 0.12, d, 0.05), 'plastik', '#ffffff', [s * w / 2, h - 0.12, 0]); for (let i = -2; i <= 2; i++) b.add(box(0.07, h * 0.45, 0.08), 'plastik', '#ffffff', [i * 1.5, 0, s * (d / 2 + 0.02)]); }
  b.add(box(1.1, 0.42, 0.12, 0.05), 'enamel', '#1d3f6b', [0, h - 0.62, d / 2 + 0.1]);
  root.add(b.finish({ ao: 0 }));
  const l = new Build(), D = d + 0.16, L = w + 0.16, hh = 0.55; // Deckel, Drehachse an der Hinterkante
  l.add(box(L, 0.1, D, 0.05), 'plastik', '#ffffff', [0, hh, D / 2]); for (const z of [0.06, D - 0.06]) l.add(box(L, hh, 0.1, 0.04), 'plastik', '#ffffff', [0, 0, z]); for (const s of [-1, 1]) l.add(box(0.1, hh, D - 0.2, 0.04), 'plastik', '#ffffff', [s * (L / 2 - 0.05), 0, D / 2]);
  l.add(box(0.9, 0.5, 0.1, 0.04), 'enamel', '#1d3f6b', [0, -0.3, D + 0.05]);
  for (const s of [-1, 1]) l.add(rod([s * 1.9 - 0.5, 0.02, -0.04], [s * 1.9 + 0.5, 0.02, -0.04], 0.09, 12), 'plastik', '#ffffff');
  const lid = l.finish({ ao: 0 }); lid.position.set(0, h, -D / 2); root.add(lid);
  root.deckel = (a) => { lid.rotation.x = -a * 1.92; }; return root;
}
export function makeStand(kind) { // was runde Böden auf dem Tisch hält
  const b = new Build();
  if (kind === 'kork') b.add(lathe([[0.42, 0], [0.98, 0], [1.02, 0.1], [0.98, 0.36], [0.86, 0.42], [0.7, 0.34], [0.5, 0.2], [0.42, 0]], 48), 'matte', '#c49a68');
  if (kind === 'korkhoch') b.add(lathe([[0.2, 0], [0.86, 0], [0.9, 0.1], [0.8, 0.9], [0.7, 0.98], [0.5, 0.82], [0.2, 0.3], [0.2, 0]], 48), 'matte', '#c49a68');
  if (kind === 'klotz') { const s = new THREE.Shape([[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]].map((p) => new THREE.Vector2(...p))), o = new THREE.Path(); o.absarc(0, 0, 0.36, 0, 7); s.holes.push(o); b.add(extr(s, 0.95, 0.03, 26, 1), 'wood', '#a4703f', [0, 0.03, 0], [-Math.PI / 2, 0, 0]); }
  return b.finish({ ao: 0.5, aoH: 0.3 });
}
export const LIFT = { kork: 0.13, korkhoch: 0.12, klotz: 0.06 }; // so hoch steht das Gerät im Halter

export function makeSchild(id) { // Namensschild mit Zeichen für „in unserer Kiste“ und „gezeichnet“
  const c = canvas(588, 188, () => {}), t = tex(c, { srgb: true, aniso: 16 }), grp = new THREE.Group(), g = c.getContext('2d');
  const face = new THREE.Mesh(new THREE.PlaneGeometry(SCHILD.w, SCHILD.h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })), back = new THREE.Mesh(new THREE.BoxGeometry(SCHILD.w, SCHILD.h, 0.03), new THREE.MeshStandardMaterial({ color: '#e9dcc0', roughness: 0.9 })); face.position.z = 0.017; for (const m of [face, back]) { m.position.y = SCHILD.h / 2; m.castShadow = m.receiveShadow = true; grp.add(m); }
  const prop = new THREE.Mesh(new THREE.BoxGeometry(SCHILD.w * 0.6, SCHILD.h * 0.92, 0.03), back.material); prop.position.set(0, SCHILD.h * 0.42, -0.36); prop.rotation.x = 0.95; prop.castShadow = true; grp.add(prop);
  grp.draw = (kiste, fertig) => {
    g.fillStyle = fertig ? '#e6f0dc' : kiste ? '#fbe6ae' : '#fbf5e4'; g.fillRect(0, 0, 588, 188); g.strokeStyle = fertig ? '#3c7a3a' : kiste ? '#b9812a' : '#1d3f6b'; g.lineWidth = 9; g.strokeRect(12, 12, 564, 164);
    const L = id === 'gestell' ? ['Reagenzglas-', 'gestell'] : id === 'standzylinder' ? ['Standzylinder mit', 'Abdeckscheibe'] : [G[id].name], mark = kiste || fertig, w = mark ? 444 : 530; g.fillStyle = '#26303f'; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = L.length > 1 ? 62 : 74; do { g.font = `700 ${s}px ${SERIF}`; s -= 2; } while (Math.max(...L.map((l) => g.measureText(l).width)) > w); L.forEach((l, i) => g.fillText(l, 24 + w / 2 + (mark ? 0 : 6), 97 + (i - (L.length - 1) / 2) * 66));
    if (fertig) { g.strokeStyle = '#3c7a3a'; g.lineWidth = 17; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(488, 98); g.lineTo(512, 124); g.lineTo(552, 66); g.stroke(); }
    else if (kiste) { g.strokeStyle = '#8a5a12'; g.lineWidth = 8; g.lineJoin = 'round'; g.strokeRect(488, 92, 66, 42); g.beginPath(); g.moveTo(488, 92); g.lineTo(496, 58); g.lineTo(562, 58); g.lineTo(554, 92); g.stroke(); }
    t.needsUpdate = true;
  };
  grp.draw(false, false); return grp;
}
