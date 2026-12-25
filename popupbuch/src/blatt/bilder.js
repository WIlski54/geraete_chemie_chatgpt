// Läuft nur im Bauwerkzeug (tools/blatt-bilder.mjs): rendert jedes Gerät freigestellt für das Arbeitsblatt.
import * as THREE from 'three';
import { geraet, papier, licht, grund } from './stoff.js';
import { PLAN } from './plan.js';

const cv = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.95; r.setClearColor(0, 0);
const szene = new THREE.Scene(), g = new THREE.Group(), kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 80); szene.add(g); const li = licht(szene, r); grund();
const v = new THREE.Vector3();
function rahmen(o) { o.updateMatrixWorld(true); let a = [1e9, 1e9, -1e9, -1e9]; o.traverse((m) => { if (!m.isMesh) return; const P = m.geometry.attributes.position, n = P.count, st = Math.max(1, Math.floor(n / 9000)); for (let i = 0; i < n; i += st) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); a = [Math.min(a[0], v.x), Math.min(a[1], v.y), Math.max(a[2], v.x), Math.max(a[3], v.y)]; } }); return a; }
export function stellen(d, sicht) { const [yaw = 0, nick = d.kipp ? d.kipp.w : 0.18] = sicht || []; g.clear(); g.add(d.obj); d.obj.rotation.x = d.kipp ? -d.kipp.w : 0; g.rotation.set(nick, yaw, 0, 'XYZ'); return rahmen(g); }

// DICHTE: Bildpunkte je Blatteinheit; 2 entspricht auf A4 gut 300 dpi
window.bild = (e, dichte = 2) => {
  papier(1); szene.environmentIntensity = 0.45; li.intensity = 2.6; li.position.set(-1.7, 2.7, 9.2);
  const d = geraet(e.modell || e.id), b = stellen(d, e.sicht), [fx0, fy0, fx1, fy1] = e.feld, bw = b[2] - b[0], bh = b[3] - b[1], u = e.u || Math.min((fx1 - fx0) / bw, (fy1 - fy0) / bh), w = bw * u, h = bh * u;
  let x = e.links ? fx0 : (fx0 + fx1 - w) / 2, y = e.unten ? fy1 - h : (fy0 + fy1 - h) / 2; if (e.punkt) { x = e.punkt[0] + b[0] * u; y = e.punkt[1] - b[3] * u; }
  const m = 2, pw = Math.ceil((w + m * 2) * dichte), ph = Math.ceil((h + m * 2) * dichte), k = 1 / u, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
  r.setSize(pw, ph, false); Object.assign(kam, { left: -pw / dichte * k / 2, right: pw / dichte * k / 2, top: ph / dichte * k / 2, bottom: -ph / dichte * k / 2 }); kam.position.set(cx, cy, 30); kam.updateProjectionMatrix(); r.render(szene, kam);
  return { o: [+(x - b[0] * u).toFixed(2), +(y + b[3] * u).toFixed(2)], x: +(x - m).toFixed(1), y: +(y - m).toFixed(1), w: +(pw / dichte).toFixed(1), h: +(ph / dichte).toFixed(1), u: +u.toFixed(3), src: cv.toDataURL('image/webp', 0.86) };
};
// Gruppenbild vor dunklem Grund
window.gruppe = (liste, W, H, breite, blick = [0, 0.2], y0 = -0.2) => {
  papier(0); szene.environmentIntensity = 0.7; li.position.set(-3, 6, 8); g.clear(); g.rotation.set(blick[1], blick[0], 0);
  for (const [id, x, y, z, s = 1, dreh = 0] of liste) { const d = geraet(id), h = new THREE.Group(); d.obj.rotation.x = d.kipp ? -d.kipp.w * 0 : 0; h.add(d.obj.clone()); h.position.set(x, y, z); h.scale.setScalar(s); h.rotation.y = dreh; g.add(h); }
  r.setSize(W, H, false); const p = new THREE.PerspectiveCamera(20, W / H, 0.1, 100), hoch = breite * H / W; p.position.set(0, y0 + hoch / 2, hoch / 2 / Math.tan(Math.PI / 18)); r.render(szene, p); return cv.toDataURL('image/webp', 0.88);
};
window.PLAN = PLAN;
window.masse = () => PLAN.map((e) => { const d = geraet(e.modell || e.id); return [e.id, +d.H.toFixed(2), +d.R.toFixed(2), stellen(d, e.sicht).map((x) => +x.toFixed(2))].join(' '); });
