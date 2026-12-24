// Vom Gerät zur Zeichnung: Lichtblatt, zwei Glashälften, Strichlinien und das Zeichenblatt.
import * as THREE from 'three';
import { V, lerp, smooth, seg } from '../kit.js';
import { canvas, tex, SERIF } from '../textures.js';
import { mats } from '../materials.js';
import { BLATT } from './plan.js';
import { G } from './texte.de.js';

export const DAUER = 7.2; // Länge der Verwandlung in Sekunden
const GOLD = new THREE.Color('#ffc65c').multiplyScalar(2.1), INK = new THREE.Color('#1f2a3a'), n = V();
export const weiss = (d) => d.weiss || d.klang === 'porzellan';
const GOLDW = new THREE.Color('#d9740a'); export const gold = (d) => (weiss(d) ? GOLDW : GOLD); // auf weißem Porzellan braucht die Linie mehr Farbe
const lineMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { k: { value: new THREE.Vector4() }, col: { value: INK.clone() }, op: { value: 1 }, pen: { value: 0 }, dick: { value: 1 } },
  vertexShader: 'uniform float dick; attribute vec2 off; attribute vec3 st; attribute float sd; varying vec3 s; varying float d; void main(){ s = st; d = sd; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy + off * dick, position.z, 1.0); }',
  fragmentShader: `uniform vec4 k; uniform vec3 col; uniform float op, pen; varying vec3 s; varying float d;
    void main(){ float p = s.x < 0.5 ? k.x : s.x < 1.5 ? k.y : s.x < 2.5 ? k.z : k.w; if (s.y > p || p <= 0.0) discard; if (s.x < 0.5) { float m = mod(s.z, 0.46); if (m > 0.3 && (m < 0.35 || m > 0.41)) discard; }
      float a = 1.0 - smoothstep(0.72, 1.0, abs(d)); float tip = p < 0.999 ? smoothstep(0.03, 0.0, p - s.y) : 0.0; gl_FragColor = vec4(col + vec3(2.4, 1.6, 0.6) * tip * pen, a * op); }` });

let paper, paperT; const planeGeo = () => new THREE.PlaneGeometry(BLATT.w, BLATT.h);
function nameTex(id) { const L = G[id].name, c = canvas(1024, 150, (g, w, h) => { let s = 96; do { g.font = `italic 600 ${s}px ${SERIF}`; s -= 2; } while (g.measureText(L).width > w - 30); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(L, w / 2, h / 2); }); return tex(c, { aniso: 16 }); }
const nameMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: null }, k: { value: 0 }, op: { value: 1 }, col: { value: INK.clone() } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D map; uniform float k, op; uniform vec3 col; varying vec2 u; void main(){ float a = texture2D(map, u).a * op * (1.0 - smoothstep(k * 1.06 - 0.05, k * 1.06, u.x)); if (a < 0.01) discard; gl_FragColor = vec4(col, a); }' });

// Blatt eines Geräts: Papier, Linien und Name. Ursprung ist die Blattmitte, das Gerät steht auf Höhe y0.
export function makeBlatt(d) {
  if (!paper) { paper = planeGeo(); paperT = tex(canvas(480, 640, (g, w, h) => { g.fillStyle = '#fdf9ee'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,130,170,.2)'; g.lineWidth = 1; for (let i = 20; i < w; i += 20) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); } for (let i = 20; i < h; i += 20) { g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }), { srgb: true, aniso: 16 }); }
  const g = new THREE.Group(), y0 = 0.75 - d.H / 2, lm = lineMat(), nm = nameMat(), pm = new THREE.MeshBasicMaterial({ map: paperT, color: '#d9d9d9', transparent: true, opacity: 0, side: THREE.DoubleSide });
  const P = new THREE.Mesh(paper, pm), L = new THREE.Mesh(d.lines, lm), N = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 0.79), nm); const z = (d.pz = d.R > 2.6 ? 1.1 : 1); P.scale.setScalar(z); P.position.z = -0.03; L.position.set(0, y0, 0); N.position.set(0, -3.2 * z, 0); g.add(P, L, N); g.visible = false;
  Object.assign(d, { blatt: g, P, L, N, y0, lk: lm.uniforms.k.value, lu: lm.uniforms, nu: nm.uniforms }); return g;
}
export const beschriften = (d) => { d.nu.map.value ||= nameTex(d.id); }; // erst wenn ein Blatt gebraucht wird, spart Speicher
// Zwei Hälften des Glases mit Schnittebene durch die Mitte
const clip = [0, 1].map(() => ({ plane: new THREE.Plane(), m: {} }));
function half(side, name) { const c = clip[side]; if (c.m[name]) return c.m[name]; const s = mats[name], m = s.clone(); m.onBeforeCompile = s.onBeforeCompile; m.customProgramCacheKey = s.customProgramCacheKey; m.clippingPlanes = [c.plane]; m.transparent = true; m.userData.o = s.opacity; return (c.m[name] = m); }
export function makeHalves(d) { d.halves = d.cut ? [0, 1].map((side) => { const g = new THREE.Group(); for (const o of d.obj.children) { const m = new THREE.Mesh(o.geometry, half(side, o.material.name)); m.renderOrder = o.renderOrder + 10; g.add(m); } g.visible = false; return g; }) : null; return d.halves || []; }
export const halbeStoffe = () => clip.flatMap((c) => Object.values(c.m));
const at = V();
export function setClip(d) { if (!d.halves) return; d.halves.forEach((h, i) => { h.updateWorldMatrix(true, false); n.set(0, 0, i ? -1 : 1).transformDirection(h.matrixWorld); clip[i].plane.setFromNormalAndCoplanarPoint(n, at.setFromMatrixPosition(h.matrixWorld)); }); }
const fade = (side, k) => { for (const m of Object.values(clip[side].m)) m.opacity = m.userData.o * k; };

export class Lichtblatt { // die dünne Ebene, die das Gerät von unten nach oben durchfährt
  constructor() { this.u = { k: { value: 0 }, a: { value: 0 } }; this.o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float k, a; varying vec2 u; void main(){ if (u.y > k) discard; float e = exp(-(k - u.y) * 26.0), s = smoothstep(0.0, 0.12, u.x) * smoothstep(1.0, 0.88, u.x); gl_FragColor = vec4(vec3(1.0, 0.72, 0.28) * (0.5 + e * 3.2), (0.10 + e * 0.75) * s * a); }' })); this.o.renderOrder = 17; this.o.visible = false; }
}
// Zustand der Verwandlung zur Zeit K. Alles hängt nur von K ab.
export function verwandeln(d, K, licht) {
  const cut = smooth(seg(K, 0.7, 1.5)), off = smooth(seg(K, 2.3, 1.4)), gone = smooth(seg(K, 3.2, 1.0)), pap = smooth(seg(K, 3.0, 1.1)), ink = smooth(seg(K, 3.7, 1.0)), H = d.H + 0.5;
  licht.o.visible = K > 0.7 && K < 3.4; licht.o.scale.set(d.R * 2 + 1.2, H, 1); licht.o.position.set(0, H / 2 - 0.25, 0); licht.u.k.value = cut; licht.u.a.value = 1 - smooth(seg(K, 2.3, 0.9));
  d.lk.set(Math.max(d.lk.x, 0), cut, cut, seg(K, 4.0, 1.5)); d.lu.col.value.copy(gold(d)).lerp(INK, ink); d.lu.pen.value = 1; d.lu.op.value = 1; d.P.material.opacity = pap; d.nu.k.value = seg(K, 5.5, 1.3); d.nu.col.value.copy(INK); d.nu.op.value = 1;
  if (d.halves) { const h = K > 0.7 && K < 4.3; d.obj.visible = K <= 0.7; d.halves[0].visible = h && off < 0.999; d.halves[1].visible = h; d.halves[0].position.set(off * 2.6, off * 0.3, off * 2.4); d.halves[0].rotation.y = off * 0.5; fade(0, 1 - smooth(seg(K, 2.7, 1.0))); fade(1, 1 - gone); }
  else { d.obj.visible = K < 4.0; tiefe(d, lerp(d.w ? 0.4 : 1, 0.004, smooth(seg(K, 2.2, 1.6)))); }
}
export const tiefe = (d, s) => { d.obj.scale.z = s; d.L.position.z = (d.vorn || 0) * s; }; // so flach ist das Gerät gedrückt, die Linien liegen auf seiner Vorderseite
export function ganz(d) { d.obj.visible = true; tiefe(d, 1); if (d.halves) for (const h of d.halves) h.visible = false; } // Gerät wieder vollständig
export function fertig(d) { d.lk.set(0, 1, 1, 1); d.lu.col.value.copy(INK); d.lu.pen.value = 0; d.lu.op.value = 1; d.P.material.opacity = 1; d.nu.k.value = 1; d.nu.op.value = 1; d.nu.col.value.copy(INK); }
export { INK };
