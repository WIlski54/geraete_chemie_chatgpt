// Die 3D-Bühne: EIN Renderer, dessen Leinwand dorthin wandert, wo gerade ein Gerät gedreht werden soll.
import * as THREE from 'three';
import { geraet, licht, grund, papier } from './stoff.js';

const TAN = Math.tan(Math.PI / 20), D = 34, HOCH = 2 * D * TAN, klemme = (x, a, b) => Math.min(b, Math.max(a, x)), weich = (t) => t * t * (3 - 2 * t);
export const ruhig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = document.createElement('canvas'); cv.className = 'leinwand'; cv.tabIndex = 0; cv.setAttribute('role', 'img');
let r = null, geht = null, szene, kam, li, g, host = null, frei = () => [0, 0, 1, 1], d = null, W = 1, H = 1, laeuft = 0, zuletzt = 0, sichtbar = true, fertigZu = null;
const z = { yaw: 0, nick: 0.15, vy: 0, vn: 0, zoom: 1, beruehrt: false, t: 0, hub: 1, ziel: 1, von: null };

export function starten() {
  if (geht !== null) return geht;
  try {
    r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.95; r.setClearColor(0, 0);
    szene = new THREE.Scene(); g = new THREE.Group(); szene.add(g); kam = new THREE.PerspectiveCamera(18, 1, 0.5, 80); kam.position.z = D; li = licht(szene, r); grund(); geht = true;
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); }); cv.addEventListener('webglcontextrestored', () => los());
  } catch (e) { geht = false; }
  return geht;
}
const beob = new ResizeObserver(() => { mass(); los(); }), schau = new IntersectionObserver((l) => { sichtbar = l[l.length - 1].isIntersecting; if (sichtbar) los(); });
function mass() { if (!host) return; const b = host.getBoundingClientRect(); W = Math.max(1, b.width); H = Math.max(1, b.height); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(W, H, false); kam.aspect = W / H; kam.updateProjectionMatrix(); }

// host: Element, in dem die Leinwand liegt. o.frei(): Bereich [x, y, w, h] in px für das Gerät. o.von: {x, y, u} Startplatz auf dem Blatt (Mitte in px, px je Modelleinheit)
export function zeigen(neu, id, o = {}) {
  if (!starten()) return false;
  if (host !== neu) { if (host) { beob.unobserve(host); schau.unobserve(host); } host = neu; host.append(cv); beob.observe(host); schau.observe(host); sichtbar = true; }
  cv.style.touchAction = o.voll ? 'none' : 'pan-y'; cv.setAttribute('aria-label', o.name || 'Laborgerät als 3D-Modell. Mit den Pfeiltasten drehen.');
  frei = o.frei || (() => [W * 0.06, H * 0.055, W * 0.88, H * 0.89]); d = geraet(id); g.clear(); d.obj.position.set(0, 0, 0); d.obj.rotation.x = d.kipp ? -d.kipp.w : 0;
  if (!d.mitte) { const b = new THREE.Box3().setFromObject(d.obj, false), m = b.getCenter(new THREE.Vector3()); if (!d.kipp) { m.x = 0; m.z = 0; } d.obj.updateMatrixWorld(true); d.mitte = m; } // vor dem Einhängen messen: die Bühne trägt noch Lage und Größe des vorigen Geräts
  g.add(d.obj); d.obj.position.copy(d.mitte).negate(); const [yaw = -0.45, nick = d.kipp ? d.kipp.w : 0.18] = o.sicht || [];
  Object.assign(z, { yaw, nick, vy: 0, vn: 0, zoom: 1, beruehrt: false, t: 0, von: ruhig() ? null : o.von || null, hub: o.von && !ruhig() ? 0 : 1, ziel: 1 }); fertigZu = null; mass(); los(); return true;
}
// Gerät zurück an seinen Platz auf dem Blatt; ruft danach fertig()
export function zurueck(von, fertig) { if (!host || !d || !von || ruhig()) return fertig(); z.von = von; z.ziel = 0; z.hub = Math.min(z.hub, 1); z.yaw = Math.atan2(Math.sin(z.yaw), Math.cos(z.yaw)); z.y0 = z.yaw; z.n0 = z.nick; fertigZu = fertig; los(); }
export function weg() { if (host) { beob.unobserve(host); schau.unobserve(host); host = null; } cv.remove(); d = null; }
export const leinwand = cv, zeichner = () => r;
export async function warm(ids) { if (host) return; g.clear(); for (const id of ids) g.add(geraet(id).obj); r.setSize(32, 32, false); papier(0); try { await r.compileAsync(szene, kam); } catch { /* egal */ } if (!host) { r.render(szene, kam); g.clear(); } }
export const drehen = (dy, dn = 0) => { z.beruehrt = true; z.vy += dy; z.vn += dn; los(); };

function los() { if (!laeuft && host && d) { zuletzt = performance.now(); laeuft = requestAnimationFrame(bild); } }
function bild(t) {
  laeuft = 0; if (!host || !d || !sichtbar || document.hidden) return;
  const dt = Math.min(0.05, (t - zuletzt) / 1000); zuletzt = t; z.t += dt;
  if (z.hub !== z.ziel) z.hub = klemme(z.hub + (z.ziel ? dt : -dt) / (z.ziel ? 0.7 : 0.45), 0, 1);
  z.yaw += z.vy; z.nick = klemme(z.nick + z.vn, -1.25, 1.35); const f = Math.exp(-dt * 5); z.vy *= f; z.vn *= f; if (Math.abs(z.vy) + Math.abs(z.vn) < 1e-4) z.vy = z.vn = 0;
  const k = weich(z.hub), pe = HOCH / H, [fx, fy, fw, fh] = frei(), px = Math.min(fh / (d.H * 1.04 + 0.35), fw / (d.R * 2 + 0.35)) * z.zoom, wiege = z.beruehrt || ruhig() || !z.ziel ? 0 : Math.sin(z.t * 0.7) * 0.55 * k;
  let s = px * pe, x = (fx + fw / 2 - W / 2) * pe, y = (H / 2 - fy - fh / 2) * pe, yaw = z.yaw + wiege, nick = z.nick;
  if (z.von && k < 1) { const v = z.von, m = (a, b) => a + (b - a) * k; s = m(v.u * pe, s); x = m((v.x - W / 2) * pe, x); y = m((H / 2 - v.y) * pe, y); if (!z.ziel) { yaw = m(v.sicht[0], yaw); nick = m(v.sicht[1], nick); } }
  g.position.set(x, y, 0); g.rotation.set(nick, yaw, 0, 'XYZ'); g.scale.setScalar(s); li.position.set(-3, nick < 0 ? 6 + nick * 12 : 6, 8);
  papier(z.von ? 1 - k : 0); szene.environmentIntensity = z.von ? 0.45 + 0.25 * k : 0.7; r.render(szene, kam);
  if (fertigZu && z.hub <= 0) { const w = fertigZu; fertigZu = null; w(); return; }
  if (z.hub !== z.ziel || z.vy || z.vn || (!z.beruehrt && !ruhig()) || finger.size) los();
}
const finger = new Map(); let weite = 0;
cv.addEventListener('pointerdown', (e) => { finger.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId); } catch { /* egal */ } if (!z.beruehrt) { z.yaw += ruhig() ? 0 : Math.sin(z.t * 0.7) * 0.55 * weich(z.hub); z.beruehrt = true; } z.vy = z.vn = 0; weite = 0; los(); });
cv.addEventListener('pointermove', (e) => {
  const a = finger.get(e.pointerId); if (!a || !z.ziel) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; finger.set(e.pointerId, [e.clientX, e.clientY]);
  if (finger.size === 1) { z.yaw += dx * 0.011; z.nick = klemme(z.nick + dy * 0.009, -1.25, 1.35); z.vy = dx * 0.004; z.vn = dy * 0.003; }
  else { const [p, q] = [...finger.values()], w = Math.hypot(p[0] - q[0], p[1] - q[1]); if (weite) z.zoom = klemme(z.zoom * w / weite, 0.6, 3); weite = w; } los();
});
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, (e) => { finger.delete(e.pointerId); weite = 0; if (ruhig()) z.vy = z.vn = 0; los(); });
cv.addEventListener('wheel', (e) => { if (cv.style.touchAction !== 'none') return; e.preventDefault(); z.zoom = klemme(z.zoom * Math.exp(-e.deltaY * 0.0015), 0.6, 3); z.beruehrt = true; los(); }, { passive: false });
cv.addEventListener('keydown', (e) => { const p = { ArrowLeft: [-0.03, 0], ArrowRight: [0.03, 0], ArrowUp: [0, -0.025], ArrowDown: [0, 0.025] }[e.key]; if (p) { e.preventDefault(); e.stopPropagation(); drehen(...p); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) los(); });
export const stand = () => ({ yaw: z.yaw, nick: z.nick, zoom: z.zoom, hub: z.hub, id: d && d.id, da: !!host });
// Rand des Geräts auf der Leinwand in Prozent, für Prüfungen
export function rand() { if (!d) return null; g.updateMatrixWorld(true); const v = new THREE.Vector3(), b = [9, 9, -9, -9]; g.traverse((m) => { if (!m.isMesh) return; const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i += 3) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld).project(kam); b[0] = Math.min(b[0], v.x); b[1] = Math.min(b[1], v.y); b[2] = Math.max(b[2], v.x); b[3] = Math.max(b[3], v.y); } }); return b.map((x) => Math.round(x * 100)); }
