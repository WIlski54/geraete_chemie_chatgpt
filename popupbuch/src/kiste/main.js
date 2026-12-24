// Die Laborkiste – 3D-Popup-Buch für den Einstieg in Klasse 7. Alles entsteht aus Code, nichts wird nachgeladen.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { V, clamp, lerp, smooth, seg, spring } from '../kit.js';
import { makeTextures } from '../textures.js';
import { makeMaterials, mats, uni } from '../materials.js';
import { Book, surfaceY, slope } from '../book.js';
import { makeEnv, makeRoom } from '../room.js';
import { Sparks } from '../cells.js';
import { Klang } from './klang.js';
import { makeDevices, svgOf } from './geraete.js';
import { IDS, G } from './texte.de.js';
import { PLAN, S, BLATT, SCHILD } from './plan.js';
import { cover, titel, gefaesse } from './seiten.js';
import { makeKiste, makeStand, makeSchild, LIFT } from './kasten.js';
import { makeBlatt, makeHalves, setClip, verwandeln, ganz, fertig, Lichtblatt, GOLD, DAUER } from './zeichnung.js';
import { Versuch, geneigt, MENGE } from './versuch.js';

const rand = { value: 1 }, $ = (id) => document.getElementById(id), CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = $('bild'), renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95; renderer.localClippingEnabled = true;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#231c1a'); const camera = new THREE.PerspectiveCamera(30, 1, 1, 260);
const TX = makeTextures(); makeMaterials(TX); glas(); scene.environment = makeEnv(renderer); scene.environmentIntensity = 0.45; scene.add(makeRoom(TX));

function glas() { // Glas mit dunklem Rand: auf hellem Papier sonst kaum zu sehen. Vor dunklem Grund (rand = 0) leuchtet der Rand hell.
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, color: '#eefaff', roughness: 0.04, transparent: true, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6, ior: 1.6 }); m.name = 'glass'; Object.assign(m.userData, mats.glass.userData); mats.glass = m;
  m.onBeforeCompile = (s) => { s.uniforms.dunkel = rand; s.fragmentShader = 'uniform float dunkel;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
    float fr = pow(1.0 - saturate(abs(dot(normalize(vViewPosition), normal))), 1.7), up = abs((vec4(normal, 0.0) * viewMatrix).y);
    float sp = dot(reflectedLight.directSpecular + reflectedLight.indirectSpecular, vec3(0.333)) * (1.0 - 0.86 * smoothstep(0.93, 1.0, up));
    outgoingLight = mix(outgoingLight, vec3(0.045, 0.12, 0.16) + reflectedLight.directSpecular * 0.6, dunkel * smoothstep(0.12, 0.75, fr));
    diffuseColor.a = clamp(mix(mix(0.05, 0.09, dunkel), mix(0.62, 0.86, dunkel), fr) + sp * 0.8, 0.0, 1.0) * opacity;
    #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'laborglas';
}

// ---------- Gemerktes: nur auf diesem Gerät ----------
const KEY = 'laborkiste.v1', merk = { kiste: new Set(), fertig: new Set() };
try { const m = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const k of ['kiste', 'fertig']) for (const id of m[k] || []) if (IDS.includes(id)) merk[k].add(id); } catch { /* ohne Speicher beginnt das Buch leer */ }
const sichern = () => { try { localStorage.setItem(KEY, JSON.stringify({ kiste: [...merk.kiste], fertig: [...merk.fertig] })); } catch { /* dann gilt es nur bis zum Schließen */ } };

// ---------- Geräte ----------
const list = makeDevices(IDS), dev = Object.fromEntries(list.map((d) => [d.id, d])), foto = {};
{ // kleine Fotos der 3D-Modelle für die Auswahl „Unsere Kiste“
  const s = new THREE.Scene(), cm = new THREE.PerspectiveCamera(22, 1, 0.1, 100), L = new THREE.DirectionalLight('#fff2dd', 2.6), n = 220; s.background = new THREE.Color('#1f3d5e'); s.environment = scene.environment; s.environmentIntensity = 0.9; L.position.set(4, 7, 8); s.add(L); rand.value = 0; renderer.setPixelRatio(1); renderer.setSize(n, n, false);
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = n;
  for (const d of list) { s.add(d.obj); d.obj.rotation.y = 0.35; const e = Math.max(d.H, d.R * 2) * 0.62; cm.position.set(0, d.H / 2 + e * 1.1, e * 5.4); cm.lookAt(0, d.H / 2, 0); renderer.render(s, cm); g.drawImage(canvas, 0, 0); foto[d.id] = c.toDataURL('image/jpeg', 0.86); foto.grund = `rgb(${g.getImageData(3, 3, 1, 1).data.slice(0, 3)})`; d.obj.rotation.y = 0; s.remove(d.obj); } rand.value = 1;
}
const book = new Book(TX, { base: '#173a63', cover: cover(dev), spine: 'LABORKISTE', art: [titel, gefaesse(dev)], tiles: false }); scene.add(book.group);
const stage = new THREE.Group(); scene.add(stage);
const KZ = -0.9, KY = surfaceY(2.6) + 0.05, kiste = makeKiste(); { const g = new THREE.Group(); g.add(kiste); g.position.set(0, KY, KZ); stage.add(g); kiste.g = g; }
const F = V(0, 15, 3); // hier schwebt ein Gerät beim Ansehen
const boxGeo = new THREE.BoxGeometry(1, 1, 1), hidden = new THREE.MeshBasicMaterial({ visible: false }), picks = [];
const proxy = (par, id, w, h, d, y = 0, z = 0) => { const m = new THREE.Mesh(boxGeo, hidden); m.scale.set(w, h, d); m.position.set(0, y + h / 2, z); m.userData.id = id; par.add(m); picks.push(m); return m; };
const shadow = (w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: TX.blob, transparent: true, opacity: 0, depthWrite: false })); m.renderOrder = 0; return m; };
list.forEach((d, i) => {
  const p = d.p = PLAN[d.id]; d.i = i; d.g = new THREE.Group(); d.g.add(d.obj); for (const m of d.obj.children) m.userData.ord = m.renderOrder; for (const h of makeHalves(d)) d.g.add(h); d.blatt = makeBlatt(d); stage.add(d.g, d.blatt); if (!d.cut) d.L.position.z = d.vorn = 0.92;
  d.druck = d.obj.children.find((m) => m.name === 'print'); proxy(d.g, d.id, d.R * 2 + 0.5, d.H + 0.4, Math.min(d.R * 2, 2.2) + 0.3);
  const y = surfaceY(p.x), fest = d.fest = new THREE.Group(); fest.position.set(p.x, y + 0.02, p.z); stage.add(fest); if (p.stand) { d.halter = makeStand(p.stand); d.halter.scale.setScalar(S); fest.add(d.halter); }
  d.schild = makeSchild(d.id); d.schild.position.set(SCHILD.dx, surfaceY(p.x + SCHILD.dx) - y, SCHILD.dz); fest.add(d.schild); proxy(d.schild, d.id, SCHILD.w, SCHILD.h + 0.2, 0.5, 0, -0.15); d.blob = shadow(d.R * 2.6 * S + 0.5, Math.min(d.R, 1.6) * 2.6 * S + 0.5); d.blob.position.y = 0.03; fest.add(d.blob);
  d.slot = V(p.x, y + 0.05 + (LIFT[p.stand] || 0) * S, p.z); Object.assign(d, { j: 0, jt: 0, bj: 0, bt: 0, K: -1, yaw: 0, pitch: 0, vy: 0, vp: 0, fx: 0, fs: 1, front: 0, tipp: 0, sh: 0, last: V(), fp: V(), fq: new THREE.Quaternion() });
  const bx = p.x + BLATT.dx; d.bp = V(bx, surfaceY(bx) + 0.05, p.z + BLATT.dz); d.bq = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.atan(slope(bx))).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), ((i * 7) % 5 - 2) * 0.02));
});
proxy(kiste, 'kiste', 7.6, 2.4, 5);
const licht = new Lichtblatt(); stage.add(licht.o); const versuch = new Versuch(dev.becherglas, dev.erlenmeyer);
const sparks = new Sparks(900); scene.add(sparks.o); sparks.o.renderOrder = 30; const sound = new Klang();
// dunkler Hintergrund beim Ansehen, dazu ein Licht von vorn links
const veil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: 0 }, m: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 u; void main(){ u = uv - 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float a; uniform vec2 m; varying vec2 u; void main(){ float r = length((u - m) * vec2(1.5, 1.2)); vec3 c = mix(vec3(0.045, 0.115, 0.20), vec3(0.006, 0.012, 0.025), smoothstep(0.0, 0.62, r)); gl_FragColor = vec4(c, a); }' })); veil.renderOrder = 8; veil.frustumCulled = false; scene.add(veil);
const lampe = new THREE.PointLight('#fff0dc', 0, 24, 1.6); lampe.position.set(-5, F.y + 4, F.z + 8); scene.add(lampe);

// ---------- Zeitstrahl ----------
// T: Buch auf, Kiste springt auf, Geräte fliegen einmal ums Buch. P: Umblättern zu „Gefäße“. Beides läuft auch rückwärts.
const T0 = 4.35, TD = CALM ? 2.2 : 5.4, TI = CALM ? 0.12 : 0.34, TE = T0 + 7 * TI + TD, PT = 5.1;
const REIHE = IDS.map((id) => [...IDS].sort((a, b) => PLAN[a].x - PLAN[b].x || PLAN[a].z - PLAN[b].z).indexOf(id)); // Platz in der Luft beim Umblättern
const state = { T: 0, P: 0, now: 0, offen: false, seite: 0, modus: 'buch', id: '', jc: 0, eile: 1, dreh: 0 }, view = { ox: 0, oy: 0, fw: 1, fh: 1, D: 16, hN: 6.4, wN: 5 };
const _p = V(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _o = V(), _a = V(), _c = new THREE.Color('#ffd98a'), _s = V(), YA = V(0, 1, 0), XA = V(1, 0, 0), q2 = new THREE.Quaternion(); let weit = 1;
function buchLage(d, T, P, t) { // Lage eines Geräts in Kiste, Flug, Schweben oder auf der Seite; liefert die Größe
  const p = d.p, i = d.i, u = seg(T, T0 + i * TI, TD), e = smooth(u), b = Math.sin(Math.PI * e), [hx, hy, hz] = p.schwebt, rx = 1.12, rz = 0.8, a1 = Math.atan2(hz / rz, hx / rx), r1 = Math.hypot(hz / rz, hx / rx), w = CALM ? 0 : 1, ang = a1 + Math.PI * 2 * (1 - e) * w, r = r1 * e + 9.3 * weit * Math.pow(b, 1.5) * w, k0 = (1 - e) ** 4;
  _p.set(Math.cos(ang) * r * rx + p.kiste[0] * k0, lerp(KY + 0.9, hy, e) + (5.6 * Math.pow(b, 0.75)) * (w ? 1 : 0.35) + Math.sin(ang * 3 + i) * 0.7 * b * w, Math.sin(ang) * r * rz + (p.kiste[1] + KZ) * k0);
  const h = e * (1 - smooth(seg(P, 0, 0.8))), sw = CALM ? 0.25 : 1; _p.y += Math.sin(t * 0.9 + i * 1.3) * 0.13 * h * sw; let yaw = Math.PI * 3 * (1 - e) * w + Math.sin(t * 0.42 + i * 2.1) * 0.4 * h * sw, tx = b * 0.5 * w + Math.sin(t * 0.7 + i) * 0.05 * h * sw, tz = -b * 0.35 * w + (i < 4 ? 1 : -1) * 0 + Math.cos(t * 0.6 + i * 1.7) * 0.06 * h * sw, s = lerp(0.25, S, smooth(u * 2.4)) * smooth(seg(T, 3.0, 0.7));
  if (P > 0) { const up = smooth(seg(P, 0.1, 1.15)), dn = smooth(seg(P, 2.35 + i * 0.14, 1.45)); _a.set(-9.6 + REIHE[i] * 2.74, 10.6 + (REIHE[i] % 2) * 0.5, -2.2); _p.lerp(_a, up); s = lerp(s, 0.56, up); _p.lerp(d.slot, dn); _p.y += Math.sin(Math.PI * dn) * 0.4; s = lerp(s, S, dn); yaw = lerp(yaw + up * Math.PI * 2 * w, d.id === 'gestell' ? 0.12 : 0, dn); if (dn >= 1) { yaw = d.id === 'gestell' ? 0.12 : 0; } tx *= 1 - dn; tz *= 1 - dn; }
  _q.setFromEuler(_e.set(tx, yaw, tz)); return s;
}
function lage(d, t, dt) {
  const s0 = buchLage(d, state.T, state.P, t), J = smooth(d.j), g = d.g; g.visible = state.T > 3.0 || d.j > 0;
  if (dt && !CALM && state.T > T0 && state.T < TE) { const v = _o.copy(_p).sub(d.last); if (v.length() > 0.02) { d.acc = (d.acc || 0) + v.length(); while (d.acc > 0.16) { d.acc -= 0.16; const r = sparks.r; _a.set((r() - 0.5) * 0.9, 1.2 + (r() - 0.5) * 1.6, (r() - 0.5) * 0.9).add(_p); sparks.add(_a, _o.set((r() - 0.5) * 0.5, -0.25 - r() * 0.3, (r() - 0.5) * 0.5), _c, 0.9 + r() * 0.8, 0.07 + r() * 0.09, 0.05); } } } d.last.copy(_p);
  let s = s0; d.blob.material.opacity = 0.7 * smooth(1 - (_p.y - d.slot.y) / 2.5) * smooth(seg(state.P, 2.6, 1)) * (1 - J);
  // Haltung im Vordergrund
  const fr = smooth(d.front), sw = !CALM && d.jt && state.modus === 'versuch' ? 1 : 0; d.fq.setFromAxisAngle(XA, d.pitch * (1 - fr)).multiply(q2.setFromAxisAngle(YA, d.yaw * (1 - fr))); if (sw || d.fx) d.fq.identity();
  d.fp.set(0, -(d.fx ? 2.1 : d.H / 2 - d.sh) * d.fs, 0).applyQuaternion(d.fq).add(F); d.fp.x += d.fx; if (d.fx) d.fp.add(geneigt(versuch, _o)); else if (!CALM && d.front < 0.5) d.fp.y += Math.sin(t * 1.1) * 0.05;
  if (J > 0) { _p.lerp(d.fp, J); _p.z += Math.sin(Math.PI * J) * 3.2; _q.slerp(d.fq, J); s = lerp(s0, d.fs, J); } g.position.copy(_p); g.quaternion.copy(_q); g.scale.setScalar(Math.max(s, 0.0001));
  const ord = d.j > 0 ? 10 : 0; if (d.ord !== ord) { d.ord = ord; for (const m of d.obj.children) m.renderOrder = m.userData.ord + ord; }
  // Zeichenblatt: im Vordergrund genau hinter dem Gerät, sonst auf der Buchseite
  const B = d.blatt, f = merk.fertig.has(d.id), jb = smooth(d.bj), pg = smooth(seg(state.P, 3.3, 0.8)), any = d.lk.x + d.lk.y + d.lk.z > 0 || d.K >= 0; B.visible = f ? pg > 0 || d.bj > 0 : any && d.j > 0; if (!B.visible) return;
  if (f && d.K < 0) fertig(d); if (!f) { d.lu.op.value = J; if (d.K >= 0) { d.nu.op.value = J; d.P.material.opacity *= J; } } const jj = f ? jb : 1;
  _a.set(0, -d.y0 * d.fs, 0).applyQuaternion(d.fq).add(d.fp); B.position.copy(d.bp).lerp(_a, jj); B.position.z += Math.sin(Math.PI * jj) * 2; B.quaternion.copy(d.bq).slerp(d.fq, jj); B.scale.setScalar(Math.max(0.0001, lerp(BLATT.s * pg, d.fs, jj)));
  if (!f && J < 1) { _a.set(0, -d.y0, 0).multiplyScalar(s).applyQuaternion(_q).add(_p); B.position.copy(_a); B.quaternion.copy(_q); B.scale.setScalar(Math.max(s, 0.0001)); }
  d.lu.dick.value = lerp(2.1, 1, jj); d.P.material.color.setRGB(lerp(1.12, 1.15, jj), lerp(1.0, 1.12, jj), lerp(0.8, 1.05, jj)); const o = d.bj > 0.001 || !f; d.P.renderOrder = o ? 12 : 0; d.L.renderOrder = d.N.renderOrder = o ? 22 : 1;
}
function pose(T, P) {
  book.set(clamp(T / 3.6)); book.turn(seg(P, 1.15, 1.45)); stage.position.copy(book.group.position); stage.rotation.copy(book.group.rotation);
  const k = seg(T, 2.5, 1.3) * (1 - smooth(seg(P, 0.15, 0.95))), p = P > 0 ? k : spring(k), q = Math.min(1, p); kiste.g.visible = k > 0; kiste.rotation.x = -(1 - p) * 0.5; kiste.scale.set(lerp(0.6, 1, q), Math.max(0.01, p), lerp(0.7, 1, q));
  const l = seg(T, 3.85, 0.95); kiste.deckel(T >= 4.8 ? 1 - 0.55 * smooth(seg(P, 0, 0.5)) : spring(l));
  for (const d of list) { const a = seg(P, 2.55 + d.i * 0.08, 1.0), v = spring(a), w = Math.min(1, v); d.fest.visible = a > 0; if (!a) continue; d.schild.rotation.x = -0.42 - (1 - v) * 1.1; d.schild.scale.set(1, Math.max(0.02, w), 1); if (d.halter) d.halter.scale.set(S * lerp(0.7, 1, w), S * Math.max(0.02, v), S * lerp(0.7, 1, w)); }
}

// ---------- Ablauf ----------
const ui = { hint: $('hinweis'), tafel: $('tafel'), auf: $('auf'), ton: $('ton'), seiten: $('seiten') };
const ruhe = () => state.offen && state.T >= TE && (state.seite ? state.P >= PT : state.P <= 0);
function oeffnen(on) { if (state.offen === on) return; state.offen = on; state.eile = 1; if (!on) { buch(); state.seite = 0; home(); } ui.hint.classList.toggle('weg', on); const s = on ? 'Buch schließen' : 'Buch öffnen'; ui.auf.setAttribute('aria-label', s); ui.auf.title = s; document.body.classList.toggle('offen', on); sound.unlock(); if (on && state.T < 0.1) sound.open(); }
function blaettern(n) { if (!state.offen || state.seite === n) return; buch(); state.seite = n; home(); sound.unlock(); }
function step(dt) {
  state.now += dt; const t = state.now, T1 = state.T, P1 = state.P; uni.time.value = t;
  if (!state.offen || state.T < TE) { if (state.P > 0) state.P = Math.max(0, state.P - dt * 2.2); else state.T = clamp(state.T + dt * (state.offen ? state.eile * (CALM ? 1.5 : 1) : state.T > T0 ? -4.2 : -2.3), 0, TE); }
  else { const z = state.seite * PT; state.P = state.P < z ? Math.min(z, state.P + dt * (CALM ? 1.5 : 1)) : Math.max(z, state.P - dt * 1.7); }
  const over = (a, b, x) => a < x && b >= x, T = state.T, P = state.P;
  if (over(T1, T, 2.5)) sound.rise(2); if (over(T1, T, 3.85)) sound.deckel(); if (T > T1) for (const d of list) { if (over(T1, T, T0 + d.i * TI + 0.1)) sound.start(d.i); if (over(T1, T, T0 + d.i * TI + TD * 0.93)) sound.kling(d.i); } if (over(T, T1, 3.4)) sound.close();
  if (over(P1, P, 1.2) || over(P, P1, 2.5)) sound.page(); if (P > P1) for (const d of list) if (over(P1, P, 2.35 + d.i * 0.14 + 1.3)) sound.kling(d.i);
  pose(T, P); fokus(dt); for (const d of list) lage(d, t, dt); if (state.id && dev[state.id].K >= 0) setClip(dev[state.id]); knoepfe(); cam(dt); sparks.flush();
}
function fokus(dt) { // Vordergrund: Gerät heranholen, drehen, Tipps einblenden, verwandeln
  const on = !/buch|kiste|weiter/.test(state.modus); state.jc = clamp(state.jc + (on ? dt : -dt) / (CALM ? 0.8 : 1.25)); const f = Math.exp(-dt * 5);
  for (const d of list) {
    d.j = clamp(d.j + (d.jt ? dt : -dt) / (CALM ? 0.8 : 1.25)); d.bj = clamp(d.bj + (d.bt ? dt : -dt) / (CALM ? 0.8 : 1.3)); if (!d.jt && d.j <= 0) { if (d.K >= 0 || d.tipp) { d.K = -1; d.tipp = 0; ganz(d); d.lk.set(0, 0, 0, 0); d.P.material.opacity = 0; d.nu.k.value = 0; } d.yaw = d.pitch = d.front = d.sh = d.fx = 0; d.fs = 1; continue; } if (!d.jt) continue;
    if (state.modus === 'ansehen' && !CALM && !state.dreh) d.yaw += dt * 0.35; d.yaw += d.vy; d.pitch = clamp(d.pitch + d.vp, -0.75, 1.1); d.vy *= f; d.vp *= f;
    const vorn = /zeichnen|verwandeln|vergleichen/.test(state.modus) && !state.zieht; d.front = clamp(d.front + (vorn ? dt : -dt) / 0.8); if (d.front >= 1 && vorn) d.yaw = d.pitch = d.vy = d.vp = 0;
    const paper = d.K >= 0; d.sh = lerp(d.sh, paper ? 0.75 : 0, 1 - Math.exp(-dt * 3));
    if (paper) { const k0 = d.K; d.K = Math.min(DAUER, d.K + dt * (CALM ? 1.5 : 1)); if (k0 < 0.7 && d.K >= 0.7) sound.schnitt(); if (k0 < 4 && d.K >= 4) sound.stift(1.4); if (k0 < 5.5 && d.K >= 5.5) sound.stift(1.2); verwandeln(d, d.K, licht); if (d.K >= DAUER && state.modus === 'verwandeln') vergleichen(d.id); }
    else if (d.tipp || d.lk.x > 0) { const m = (a, b, r) => (a < b ? Math.min(b, a + dt / r) : b); const hb = d.id === 'becherglas' ? 'z' : 'y'; d.lk.x = m(d.lk.x, d.tipp >= 1 ? 1 : 0, 0.8); d.lk[hb] = m(d.lk[hb], d.tipp >= 2 ? 1 : 0, 1.6); d.lk.w = m(d.lk.w, d.tipp >= 3 ? 1 : 0, 1.8); d.lu.col.value.copy(GOLD); d.lu.pen.value = 1; }
  }
  for (const d of list) if (d.druck) d.druck.visible = !(d.tipp >= 3 && d.lk.w > 0 && d.K < 0);
  const d = dev[state.id]; if (d && d.K >= 0) { if (licht.o.parent !== d.g) d.g.add(licht.o); } else licht.o.visible = false;
  if (versuch.t >= 0 && state.modus === 'versuch') { const e = versuch.laeuft ? versuch.step(dt) : (versuch.t += dt) && false; if (e) auswerten(); }
}

// ---------- Kamera ----------
const C = { az: 0, el: 0, zo: 0, vaz: 0, vel: 0, tx: 0, ty: 0, fz: 0 }, look = V(), cp = V(), fl = V(); let aspect = 1; const TAN = Math.tan(15 * Math.PI / 180);
function cam(dt) {
  const T = state.T, e = smooth(seg(T, 0.2, 4.2)), b = smooth(seg(state.P, 1.7, 2.2)), nar = clamp((1.25 - aspect) / 0.75), t = state.now, f = Math.exp(-dt * 5); C.az += C.vaz; C.el += C.vel; C.vaz *= f; C.vel *= f; C.az = clamp(C.az, -1.15, 1.15); C.el = clamp(C.el, -0.3, 0.75); C.zo = clamp(C.zo, -1.15, 0.28); C.fz = clamp(C.fz, -0.6, 0.35);
  const wide = 2 * TAN * aspect, dC = Math.max(27.5, 16.5 / wide), dT = Math.max(35.5, 23 / wide), dP = Math.max(33, 24.6 / wide), az = lerp(lerp(-0.42, -0.12, e), 0, b) + C.az + (CALM ? 0 : Math.sin(t * 0.16) * 0.04 * (1 - b * 0.6)), el = lerp(lerp(0.62, 0.42, e), 0.8, b) + C.el, mt = Math.sin(Math.PI * smooth(seg(state.P, 0.2, 3.9))), d = (lerp(lerp(dC, dT, e), dP, b) + 7 * mt) * Math.exp(C.zo);
  look.set(C.tx, lerp(lerp(1.2, 4.3 - nar * 0.4, e), 0.9, b) + C.ty + 3.2 * mt, lerp(lerp(0, 0.2, e), 0.35, b)); camera.position.set(look.x + Math.sin(az) * Math.cos(el) * d, Math.max(1.2, look.y + Math.sin(el) * d), look.z + Math.cos(az) * Math.cos(el) * d);
  const J = smooth(state.jc), D = Math.max(view.hN / (2 * TAN * view.fh), view.wN / (wide * view.fw)); view.D = lerp(view.D, D, state.jc < 0.05 ? 1 : 1 - Math.exp(-dt * 4)); F.y = 15 + Math.max(0, view.D - 20) * 0.42; lampe.position.y = F.y + 4; if (J > 0) { fl.copy(F); cp.set(0, F.y + 0.5, F.z + view.D * Math.exp(C.fz)); camera.position.lerp(cp, J); look.lerp(fl, J); }
  if (J > 0) camera.setViewOffset(innerWidth, innerHeight, view.ox * J, view.oy * J, innerWidth, innerHeight); else if (camera.view?.enabled) camera.clearViewOffset(); camera.lookAt(look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  veil.visible = J > 0; if (J > 0) { const q = camera.position.distanceTo(look) + 5; veil.material.uniforms.a.value = J * J; veil.material.uniforms.m.value.set(-view.ox * J / innerWidth / 1.6, view.oy * J / innerHeight / 1.6); veil.position.copy(look).sub(camera.position).normalize().multiplyScalar(q).add(camera.position); veil.quaternion.copy(camera.quaternion); veil.scale.set(wide * q * 1.6, 2 * TAN * q * 1.6, 1); } lampe.intensity = 150 * J; rand.value = 1 - J;
  sparks.o.material.uniforms.px.value = innerHeight * renderer.getPixelRatio() / (2 * TAN);
}
function home() { Object.assign(C, { az: 0, el: 0, zo: 0, vaz: 0, vel: 0, tx: 0, ty: 0, fz: 0 }); for (const d of list) if (d.jt) d.yaw = d.pitch = d.vy = d.vp = 0; }
function frei() { // freie Fläche neben oder über der Tafel
  if (ui.tafel.hidden || !/ansehen|zeichnen|verwandeln|vergleichen|versuch/.test(state.modus)) { view.ox = view.oy = 0; view.fw = view.fh = 1; return; } const r = ui.tafel.getBoundingClientRect(), side = r.right < innerWidth * 0.62 && innerWidth > innerHeight; view.ox = side ? -r.right / 2 : 0; view.oy = side ? 0 : (innerHeight - r.top) / 2; view.fw = side ? 1 - r.right / innerWidth : 1; view.fh = side ? 1 : Math.max(0.25, r.top / innerHeight);
}

// ---------- Tafel (Texte und Knöpfe) ----------
const el = (tag, cls, txt, on) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; if (on) e.addEventListener('click', on); return e; };
const knopf = (cls, txt, on, id) => { const b = el('button', cls, txt, on); if (id) b.id = id; return b; }, pfeil = (r, label, on) => { const b = knopf('pfeil' + (r ? '' : ''), '', on, r ? 't-weiter' : 't-zurueck'); b.setAttribute('aria-label', label); b.title = label; b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${r ? 'm10 5.500 6.500 6.500-6.500 6.500' : 'm14 5.500-6.500 6.500 6.500 6.500'}"/></svg>`; return b; };
const haken = (txt, an, on) => { const b = el('button', 'haken'); b.append(el('i'), txt); b.setAttribute('aria-pressed', String(an)); b.addEventListener('click', () => { const n = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(n)); sound.tick(); on?.(n); }); return b; };
const reihe = (...n) => { const r = el('div', 'reihe'); r.append(...n); return r; };
function tafel(titelText, nodes, breit = false) { const z = knopf('zu', '×', buch, 't-zu'); z.setAttribute('aria-label', 'Schließen'); ui.tafel.replaceChildren(z, el('h2', '', titelText), ...nodes.filter(Boolean)); ui.tafel.classList.toggle('breit', breit); ui.tafel.hidden = false; ui.tafel.scrollTop = 0; frei(); knoepfe(); }
function setzen(modus, ids) { state.modus = modus; state.id = ids[0] || ''; for (const d of list) { d.jt = ids.includes(d.id) ? 1 : 0; if (!d.jt) d.bt = 0; } versuch.show(modus === 'versuch'); }
function buch() { setzen('buch', []); ui.tafel.hidden = true; ui.tafel.replaceChildren(); frei(); knoepfe(); }
function ansehen(id) {
  const d = dev[id], g = G[id], i = IDS.indexOf(id); if (state.id !== id) { state.dreh = 0; d.yaw = d.j > 0 ? d.yaw : -0.5; d.pitch = d.j > 0 ? d.pitch : 0.12; } if (d.K >= 0) zurueck(d); d.tipp = 0; d.lk.set(0, 0, 0, 0); setzen('ansehen', [id]); d.bt = 0; d.fx = 0; d.fs = 1; view.hN = Math.max(5.2, d.H + 1.5); view.wN = Math.max(4.4, d.R * 2 + 1.3);
  const kenn = el('p'); kenn.append(el('b', '', 'Daran erkennst du es: '), g.kennzeichen + '.');
  tafel(g.name, [el('p', '', g.wozu), kenn, haken('Liegt in unserer Kiste', merk.kiste.has(id), (n) => markieren(id, n)), merk.fertig.has(id) ? reihe(knopf('haupt', 'Zeichnung ansehen', () => blattZeigen(id), 't-blatt'), nav(-1, i), nav(1, i)) : reihe(knopf('haupt', 'Zeichnen', () => zeichnen(id), 't-zeichnen'), nav(-1, i), nav(1, i)), /becherglas|erlenmeyer/.test(id) && reihe(knopf('neben', 'Versuch: Schwenken', versuchen, 't-versuch'))]); sound.unlock(); sound.kling(i);
}
const nav = (s, i) => { const n = IDS[(i + s + IDS.length) % IDS.length], b = pfeil(s > 0, (s > 0 ? 'Nächstes Gerät: ' : 'Voriges Gerät: ') + G[n].name, () => ansehen(n)); if (s < 0) b.classList.add('rechts'); return b; };
function zurueck(d) { d.K = -1; ganz(d); d.lk.set(0, 0, 0, 0); d.P.material.opacity = 0; d.nu.k.value = 0; }
const TIPPS = (d) => ['Beginne mit einer feinen Mittellinie. Sie hilft dir, beide Seiten gleich zu zeichnen.', d.cut ? 'Zeichne erst nur eine Hälfte vom Umriss. Die andere Hälfte sieht gespiegelt genauso aus.' : 'Zeichne erst nur die linke Seite. Die rechte sieht gespiegelt genauso aus.', G[d.id].tipp];
function zeichnen(id) {
  const d = dev[id]; if (d.K >= 0) zurueck(d); setzen('zeichnen', [id]); state.dreh = 1; d.yaw = Math.atan2(Math.sin(d.yaw), Math.cos(d.yaw)); view.hN = d.H + 1.7; view.wN = Math.max(4.4, d.R * 2 + 1.3); const L = TIPPS(d), ol = el('ol', 'tipps'), T = knopf('neben', '', () => { d.tipp++; sound.stift(0.7); malen(); }, 't-tipp');
  const malen = () => { ol.replaceChildren(...L.slice(0, d.tipp).map((x) => el('li', '', x))); ol.hidden = !d.tipp; T.disabled = d.tipp >= 3; T.textContent = d.tipp >= 3 ? 'Alle Tipps gezeigt' : `Tipp ${d.tipp + 1} von 3`; frei(); };
  tafel('Zeichne auf Papier', [el('p', '', 'Leg das Gerät aus eurer Kiste vor dich. Zeichne es mit Bleistift genau von vorn und schreibe den Namen dazu.'), ol, reihe(T, knopf('haupt', 'Ich habe gezeichnet', () => los(id), 't-los'))]); malen();
}
function los(id) { // jetzt erst zeigt das Buch seine Zeichnung
  const d = dev[id]; setzen('verwandeln', [id]); d.K = 0; d.bj = d.bt = 1; d.tipp = Math.max(d.tipp, 1); d.lk.set(0, 0, 0, 0); view.hN = 8.9; view.wN = 6.6; sound.unlock();
  tafel(G[id].name, [el('p', '', d.cut ? 'Stell dir vor, du schneidest das Gerät genau in der Mitte durch. Auf dem Papier bleibt nur der Rand der Schnittfläche.' : 'Stell dir vor, du drückst das Gestell ganz flach. Auf dem Papier bleiben nur die Linien, die du von vorn siehst.')]);
}
function vergleichen(id) {
  const d = dev[id]; setzen('vergleichen', [id]); d.bt = 1; view.hN = 8.9; view.wN = 6.6;
  tafel(G[id].name, [el('p', '', 'So zeichnet es das Buch. Vergleiche mit deinem Blatt und hake ab, was stimmt.'), ...[...G[id].pruefe, 'Der Name steht richtig daneben.'].map((x) => haken(x, false)), reihe(knopf('haupt', 'Fertig', () => abschliessen(id), 't-fertig'), knopf('neben', 'Noch einmal zeigen', () => los(id), 't-nochmal'))]);
}
function blattZeigen(id) { const d = dev[id]; setzen('vergleichen', [id]); d.K = DAUER; d.bt = 1; verwandeln(d, DAUER, licht); vergleichen(id); }
function abschliessen(id) { merk.fertig.add(id); schild(id); sichern(); sound.erfolg(); if (!state.seite) state.seite = 1; const rest = [...merk.kiste].filter((k) => !merk.fertig.has(k)); if (!merk.kiste.size) { buch(); return; } setzen('weiter', []); tafel(rest.length ? (rest.length === 1 ? 'Noch ein Gerät' : `Noch ${rest.length} Geräte`) : 'Alles gezeichnet', rest.length ? [el('p', '', 'Diese Geräte aus eurer Kiste fehlen dir noch:'), reihe(...rest.map((k) => knopf('neben', G[k].kurz || G[k].name, () => ansehen(k))))] : [el('p', '', 'Du hast alle Geräte aus eurer Kiste gezeichnet. Legt eure Blätter nebeneinander: Sehen eure Zeichnungen gleich aus?')]); }
const schild = (id) => dev[id].schild.draw(merk.kiste.has(id), merk.fertig.has(id)); function markieren(id, n) { merk.kiste[n ? 'add' : 'delete'](id); schild(id); sichern(); }
function unsereKiste() {
  setzen('kiste', []); const st = el('p', 'klein'), zaehlen = () => { const n = merk.kiste.size, f = [...merk.kiste].filter((k) => merk.fertig.has(k)).length; st.textContent = n ? `${n === 1 ? '1 Gerät' : n + ' Geräte'} angetippt, ${f} gezeichnet. Vergleicht zu viert: Habt ihr alle dasselbe angetippt?` : 'Nimm jedes Gerät einmal in die Hand und suche es hier.'; };
  const gr = el('div', 'gitter'); for (const id of IDS) { const b = el('button'), f = el('div', 'foto'), done = merk.fertig.has(id); b.dataset.id = id; if (done) { b.className = 'fertig'; f.innerHTML = svgOf(dev[id]); } else { f.style.backgroundImage = `url(${foto[id]})`; f.style.backgroundColor = foto.grund; } b.append(f, el('span', '', G[id].kurz || G[id].name)); b.setAttribute('aria-pressed', String(merk.kiste.has(id))); b.addEventListener('click', () => { const n = !merk.kiste.has(id); b.setAttribute('aria-pressed', String(n)); markieren(id, n); zaehlen(); sound.unlock(); sound.tick(); }); gr.append(b); }
  let sicher = false; const weg = knopf('neben rechts', 'Alles löschen', () => { if (!sicher) { sicher = true; weg.textContent = 'Wirklich löschen?'; return; } merk.kiste.clear(); merk.fertig.clear(); sichern(); for (const d of list) { schild(d.id); zurueck(d); } unsereKiste(); }, 't-weg'); zaehlen();
  tafel('Was liegt in eurer Kiste?', [gr, st, el('p', 'klein', 'Fehlt ein Gerät? Dieses Buch zeigt erst die Gefäße. Den Namen findest du auf deinem Arbeitsblatt.'), reihe(knopf('haupt', 'Fertig', () => { buch(); blaettern(1); }, 't-ok'), merk.kiste.size || merk.fertig.size ? weg : '')], true);
}
let tippte = ''; const PAAR = ['becherglas', 'erlenmeyer'];
function versuchen() {
  for (const id of PAAR) { const d = dev[id]; if (d.K >= 0) zurueck(d); d.tipp = 0; d.lk.set(0, 0, 0, 0); } setzen('versuch', PAAR); PAAR.forEach((id, i) => { const d = dev[id]; d.fx = i ? 1.95 : -1.95; d.fs = 0.92; d.yaw = d.pitch = 0; }); versuch.reset(); versuch.t = -1; view.hN = 6.2; view.wN = 8.2; tippte = '';
  tafel('Versuch: Schwenken', [el('p', '', `In beiden Gläsern sind ${MENGE} ml gefärbtes Wasser. Aus welchem spritzt beim Schwenken mehr heraus? Vermute zuerst.`), reihe(...PAAR.map((id) => knopf('haupt', G[id].name, () => { tippte = id; versuch.start(); sound.unlock(); sound.wasser(); tafel('Versuch: Schwenken', [el('p', '', `Du vermutest: ${G[id].name}. Schau genau hin …`)]); }, 'v-' + id)))]);
}
function auswerten() { const [a, b] = versuch.G.map((q) => q.raus); tafel(tippte === 'becherglas' ? 'Richtig vermutet' : 'Anders als vermutet', [el('p', '', `Daneben gegangen: Becherglas ${a} Tropfen, Erlenmeyerkolben ${b} Tropfen.`), el('p', '', 'Beim Becherglas läuft das Wasser an der geraden Wand hoch und über den Rand. Die schräge Wand und der enge Hals des Erlenmeyerkolbens lenken fast alles zurück.'), reihe(knopf('neben', 'Noch einmal', versuchen, 'v-nochmal'), knopf('haupt', 'Zum Buch', buch, 'v-fertig'))]); }
function knoepfe() { const m = ruhe() && state.modus === 'buch' ? 1 + state.seite : 0; if (m === knoepfe.m) return; knoepfe.m = m; ui.seiten.hidden = !m; $('s-vor').hidden = m !== 1; $('s-versuch').hidden = $('s-rueck').hidden = m !== 2; }

// ---------- Eingabe ----------
const ptr = new Map(); let moved = 0, pinch = 0, mid = null; const vorn = () => /ansehen|zeichnen|vergleichen/.test(state.modus);
canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture?.(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) moved = 0; pinch = 0; mid = null; });
canvas.addEventListener('pointermove', (e) => {
  const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
  if (ptr.size === 1) { if (moved <= 6) return; if (vorn()) { const d = dev[state.id]; if (state.modus === 'vergleichen') return; state.zieht = state.dreh = 1; d.yaw += dx * 0.011; d.pitch = clamp(d.pitch + dy * 0.008, -0.75, 1.1); d.vy = dx * 0.002; d.vp = dy * 0.0012; } else if (state.modus !== 'versuch') { C.az -= dx * 0.0052; C.el += dy * 0.004; C.vaz = -dx * 0.0009; C.vel = dy * 0.0007; } }
  else { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z = state.jc > 0.5 ? 'fz' : 'zo'; if (pinch) C[z] -= Math.log(d / pinch); pinch = d; if (mid && z === 'zo') { const k = 0.028 * Math.exp(C.zo); C.tx = clamp(C.tx - (m[0] - mid[0]) * k, -9, 9); C.ty = clamp(C.ty + (m[1] - mid[1]) * k, -4, 7); } mid = m; moved = 99; }
});
const up = (e) => { if (!ptr.has(e.pointerId)) return; const one = ptr.size === 1; ptr.delete(e.pointerId); pinch = 0; mid = null; if (one) state.zieht = 0; if (one && moved < 9 && e.type === 'pointerup') tap(e.clientX, e.clientY); };
canvas.addEventListener('touchend', (e) => { if (e.cancelable) e.preventDefault(); sound.unlock(); }, { passive: false }); // sonst trifft derselbe Tipp noch die gerade erschienene Tafel
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('wheel', (e) => { e.preventDefault(); C[state.jc > 0.5 ? 'fz' : 'zo'] += e.deltaY * 0.0011; }, { passive: false });
const ray = new THREE.Raycaster(), nd = new THREE.Vector2();
function pick(x, y) { nd.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(nd, camera); const h = ray.intersectObjects(picks, false).find((q) => q.object.userData.id === 'kiste' ? state.P <= 0 : q.object.parent === dev[q.object.userData.id].g || state.P >= PT); return h ? h.object.userData.id : null; }
function tap(x, y) { sound.unlock(); if (!state.offen) { if (state.T <= 0) oeffnen(true); return; } if (state.T < TE) { state.eile = 3.2; return; } if (!ruhe() || state.jc > 0.02 || !/buch|weiter|kiste/.test(state.modus)) return; let id = null; for (const [a, b] of [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9]]) if ((id = pick(x + a, y + b))) break; if (id === 'kiste') unsereKiste(); else if (id) ansehen(id); else buch(); }
ui.auf.addEventListener('click', () => oeffnen(!state.offen)); $('haus').addEventListener('click', home); $('s-vor').addEventListener('click', () => blaettern(1)); $('s-rueck').addEventListener('click', () => blaettern(0)); $('s-kiste').addEventListener('click', unsereKiste); $('s-versuch').addEventListener('click', versuchen);
ui.ton.addEventListener('click', () => { const on = sound.toggle(); ui.ton.setAttribute('aria-pressed', String(on)); ui.ton.title = on ? 'Ton ausschalten' : 'Ton einschalten'; });
addEventListener('keydown', (e) => { if (e.target.closest?.('button') && (e.key === ' ' || e.key === 'Enter')) return; const k = e.key; if (k === ' ' || k === 'Enter') { e.preventDefault(); ui.auf.click(); } else if (k === 'Escape') buch(); else if (k === 'PageDown' && ruhe()) { e.preventDefault(); blaettern(1); } else if (k === 'PageUp' && ruhe()) { e.preventDefault(); blaettern(0); } else if (/^Arrow/.test(k)) { const s = /Right|Down/.test(k) ? 1 : -1, h = /Left|Right/.test(k); if (vorn() && state.modus !== 'vergleichen') { state.dreh = 1; const d = dev[state.id]; if (h) d.vy += s * 0.03; else d.vp += s * 0.02; } else if (h) C.vaz += s * 0.02; else C.vel -= s * 0.012; } else if (k === '+' || k === '-') C[state.jc > 0.5 ? 'fz' : 'zo'] += k === '+' ? -0.08 : 0.08; });

// ---------- Bild ----------
let last = 0, slow = 0, manual = false, ema = 16; const Q = { pr: Math.min(devicePixelRatio || 1, 2), bloom: true }, MAXPX = 3.1e6;
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })); composer.addPass(new RenderPass(scene, camera)); const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.24, 0.5, 1.15); composer.addPass(bloom); composer.addPass(new OutputPass());
function resize() { const w = innerWidth, h = innerHeight; aspect = w / h; camera.aspect = aspect; weit = clamp(aspect / 1.2, 0.5, 1); const pr = Math.min(Q.pr, Math.sqrt(MAXPX / (w * h))); renderer.setPixelRatio(pr); renderer.setSize(w, h, false); composer.setPixelRatio(pr); composer.setSize(w, h); frei(); }
addEventListener('resize', resize); resize(); renderer.shadowMap.autoUpdate = false; let fr = 0;
function draw() { renderer.shadowMap.needsUpdate = manual || (state.T > 0 && state.T < TE) || (state.P > 0 && state.P < PT) || (fr++ & 1) === 0; composer.render(); }
function frame(ms) { if (manual) return; requestAnimationFrame(frame); const raw = ms - last; last = ms; if (document.hidden) return; step(Math.min(raw / 1000, 1 / 20)); draw(); if (raw < 400) { ema = lerp(ema, raw, 0.05); slow = ema > 27 ? slow + 1 : 0; if (slow > 70 && (Q.pr > 0.8 || Q.bloom)) { slow = 0; ema = 16; if (Q.pr > 1) Q.pr = Math.max(1, Q.pr - 0.35); else if (Q.bloom) { Q.bloom = false; bloom.enabled = false; } else Q.pr = 0.8; resize(); } } }
for (const id of IDS) schild(id);
{ // einmal alles zeichnen, damit später nichts ruckelt
  state.offen = true; state.T = TE; state.P = PT; state.seite = 1; const d = dev.rundkolben; Object.assign(d, { j: 1, jt: 1, bj: 1, K: 2.6 }); state.modus = 'verwandeln'; state.id = d.id; state.jc = 0.6; versuch.show(true); step(0); d.obj.visible = true; renderer.compile(scene, camera); draw(); versuch.show(false); d.j = d.jt = d.bj = 0; fokus(0); licht.o.visible = false; Object.assign(state, { offen: false, T: TE, P: 0, seite: 0, modus: 'buch', id: '', jc: 0 }); step(0); draw(); state.T = 0; step(0); draw();
}
$('laden').remove(); requestAnimationFrame((t) => { last = t; frame(t); });
window.__kiste = { state, dev, list, merk, C, view, Q, versuch, Klang, renderer, scene, camera, PT, TE, DAUER, IDS, G, oeffnen, blaettern, ansehen, zeichnen, los, vergleichen, abschliessen, unsereKiste, versuchen, buch, pick, stop() { manual = true; }, run(sec, fps = 30) { for (let i = 0; i < sec * fps; i++) step(1 / fps); }, draw };
