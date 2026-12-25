// Gemeinsame Grundlage für Bilder und Bühne: Materialien, Licht, Modelle und kleine Aufbauten aus mehreren Geräten.
import * as THREE from 'three';
import { Build, lathe } from '../kit.js';
import { mats, makeMaterials } from '../materials.js';
import { makeTextures } from '../textures.js';
import { glas, dunkel } from '../kiste/glas.js';
import { makeDevices } from '../kiste/geraete.js';

const fertig = new Map();
let bereit = false;
export function grund() { if (bereit) return; bereit = true; makeMaterials(makeTextures()); glas(); makeDevices([]); for (const n in mats) impfen(mats[n]); }

// Gemeinsame Welle für Papier und Modelle: front = (Radius Druck -> Modell, Radius Tusche -> Farbe, Mittelpunkt); derselbe Kornfilter auf beiden Seiten, damit jeder Bildpunkt entweder Druck oder Modell ist
export const welle = { front: { value: new THREE.Vector4() }, zuBlatt: { value: new THREE.Matrix4() }, an: { value: 0 } };
Object.defineProperty(welle, 'glsl', { enumerable: false, value: `uniform vec4 front; uniform mat4 zuBlatt; uniform float an;
  float rauschen(vec2 p) { return fract(52.9829189 * fract(dot(floor(p), vec2(0.06711056, 0.00583715)))); }
  float zelle(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float wolke(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(zelle(i), zelle(i + vec2(1, 0)), f.x), mix(zelle(i + vec2(0, 1)), zelle(i + vec2(1, 1)), f.x), f.y); }
  float maske(vec2 q, float r) { float d = distance(q, front.zw) + (wolke(q * 0.03) - 0.5) * 90.0 + (wolke(q * 0.11) - 0.5) * 34.0; return 1.0 - smoothstep(r - 120.0, r, d); }
` });
function impfen(m) {
  if (!m.isMeshStandardMaterial && !m.isMeshBasicMaterial) return; const alt = m.onBeforeCompile, key = m.customProgramCacheKey(), basis = !!m.isMeshBasicMaterial;
  m.onBeforeCompile = (s, r) => {
    alt.call(m, s, r); Object.assign(s.uniforms, welle); s.vertexShader = 'varying vec3 vBl;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vBl = mvPosition.xyz;');
    s.fragmentShader = welle.glsl + 'varying vec3 vBl;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      float farb = 1.0; if (an > 0.5) { vec2 q = (zuBlatt * vec4(vBl, 1.0)).xy; if (maske(q, front.x) <= rauschen(gl_FragCoord.xy)) discard; farb = maske(q, front.y); }`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
      if (farb < 1.0) { ${basis ? '' : `float kante = 1.0 - smoothstep(0.16, 0.46, abs(dot(normalize(vBl), normalize(normal))));
        #ifdef OPAQUE
          gl_FragColor.rgb = mix(mix(vec3(0.985), vec3(0.09), kante) , gl_FragColor.rgb, farb);
        #else
          gl_FragColor = mix(vec4(vec3(0.09), kante * 0.95 * (1.0 - smoothstep(0.82, 0.96, abs((vec4(normal, 0.0) * viewMatrix).y)))), gl_FragColor, farb);
        #endif
`} }`);
  }; m.customProgramCacheKey = () => key + '|blatt'; m.needsUpdate = true;
}
// k = 1: Modell liegt auf weißem Papier (dunkle Glaskanten, dunkle Skala); k = 0: vor dunkelblauem Grund
const TINTE = new THREE.Color('#16303f'), WEISS = new THREE.Color('#ffffff');
export function papier(k) { dunkel.value = k; mats.print.color.lerpColors(WEISS, TINTE, k); }

export function geraet(id) {
  grund(); if (fertig.has(id)) return fertig.get(id);
  const d = AUFBAU[id] ? AUFBAU[id]() : makeDevices([id])[0]; fertig.set(id, d); return d;
}
const teil = (id, o = {}) => { const d = geraet(id), g = d.obj.clone(); if (o.dreh) g.rotation.set(...o.dreh); if (o.s) g.scale.setScalar(o.s); g.position.set(...(o.p || [0, 0, 0])); return g; };
const satz = (id, H, R, teile) => { const obj = new THREE.Group(); obj.add(...teile); return { id, H, R, obj }; };
function scheibe() { const b = new Build(); b.add(lathe([[0, 0], [1, 0], [1.02, 0.02], [1.02, 0.08], [1, 0.1], [0, 0.1]], 72), 'glass'); b.add(new THREE.TorusGeometry(1.0, 0.022, 8, 90), 'gloss', '#6d929f', [0, 0.05, 0], [Math.PI / 2, 0, 0]); return b.finish({ ao: 0 }); }

// Aufbauten, die es nur auf dem Arbeitsblatt gibt
const AUFBAU = {
  abdeckscheibe: () => { const s = scheibe(); s.rotation.x = 0.9; s.position.y = 0.9; return satz('abdeckscheibe', 1.8, 1.02, [s]); },
  reagenzglaeser: () => satz('reagenzglaeser', 6.4, 2.6, [teil('reagenzglas', { p: [-0.7, 0, 0], s: 0.98 }), teil('reagenzglas', { p: [3.75, 5.0, 0], dreh: [0, 0, 1.38], s: 0.98 })]),
  scheiben: () => satz('scheiben', 1.8, 2.4, [[-1.15, 0.7], [1.15, 0.76], [0, 0.3]].map(([x, y], i) => { const s = scheibe(); s.rotation.set(0.75, 0, -0.1 + i * 0.12); s.position.set(x, y, i * 0.35); return s; })),
  stativ: () => satz('stativ', 5.5, 2.1, [teil('stativplatte', { s: 0.6 }), teil('stativstange', { p: [0, 0.16, 0] }), teil('stativring', { p: [-1.1, 2.3, -0.32], dreh: [Math.PI / 2, Math.PI, 0], s: 0.36 }), teil('stativmuffe', { p: [0, 1.85, 0.16], s: 0.2 }), teil('stativklammer', { p: [-1.1, 3.72, 0.16], s: 0.36 }), teil('stativmuffe', { p: [0, 3.68, 0.16], s: 0.2 })]),
};

// helles, neutrales Studio: So bleibt Porzellan weiß und Stahl grau.
function studio(renderer) {
  const s = new THREE.Scene(), p = (grau, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(grau, grau, grau * 1.02), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 p; void main(){ float h = p.y * 0.5 + 0.5; gl_FragColor = vec4(mix(vec3(0.16, 0.17, 0.19), vec3(0.86, 0.9, 0.95), smoothstep(0.1, 0.95, h)), 1.); }' })));
  p(11, 9, 7, 16, 18, 4); p(5, 5, 16, -22, 8, 14); p(5, 5, 16, -16, 8, 20); p(2.4, 14, 8, -10, 14, -20); p(2.6, 20, 3, 6, 3, 26);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, 0.015).texture; g.dispose(); return t;
}
export function licht(szene, renderer) {
  const li = new THREE.DirectionalLight('#fffaf2', 2.6); li.position.set(-3, 6, 8); szene.add(li, li.target); szene.environment = studio(renderer); return li;
}
