// Das lebendige Labor – 3D-Popup-Buch. Alles in dieser Seite ist aus Code gebaut, nichts wird nachgeladen.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { V, clamp, lerp, smooth, seg, spring, easeOut } from './kit.js';
import { makeTextures } from './textures.js';
import { makeMaterials, mats, uni } from './materials.js';
import { Book, surfaceY } from './book.js';
import { makeEnv, makeRoom } from './room.js';
import { makeDNA } from './dna.js';
import { makeAcademy } from './academy.js';
import { makeHeroFlask, makeDistillation, makeRack, makeBench, makeShelf } from './glass.js';
import { makeMicroscope, makeBooks, makeBalance, makeCradle, makeBoard, makeCaffeine, makeWater, makeCubes, makeBohr, makeBulb, makeCrystals, caffeine, bondsOf } from './symbols.js';
import { Flight, Sparks } from './cells.js';
import { INFO } from './info.de.js';
import { Sound } from './sound.js';

const $ = (id) => document.getElementById(id);
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = $('bild');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#2a1c12');
const camera = new THREE.PerspectiveCamera(30, 1, 1, 260);

const TX = makeTextures(); makeMaterials(TX);
scene.environment = makeEnv(renderer); scene.environmentIntensity = 0.42;
const room = makeRoom(TX); scene.add(room);
const book = new Book(TX); scene.add(book.group);
const stage = new THREE.Group(); scene.add(stage);

// ---------- Popup-Elemente: Ort, Drehung, Größe, Start und Dauer, Klapprichtung ----------
const el = [];
function put(id, obj, x, z, ry, s, start, dur, { fold = -1, shadow = 0, pop } = {}) {
  const g = new THREE.Group(), h = new THREE.Group(); g.position.set(x, surfaceY(x) + 0.06, z); g.rotation.y = ry; h.scale.setScalar(s); h.add(obj); g.add(h); stage.add(g);
  if (shadow) { const m = new THREE.Mesh(new THREE.PlaneGeometry(shadow[0], shadow[1]).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: TX.blob, transparent: true, opacity: 0.75, depthWrite: false })); m.position.y = 0.045; m.renderOrder = 0; g.add(m); g.shadow = m; }
  const e = { id, obj, g, h, s, start, dur, fold, pop, k: -1 }; g.traverse((o) => { o.userData.el = e; }); el.push(e); return e;
}
const academy = makeAcademy(), dna = makeDNA(), flask = makeHeroFlask(), dist = makeDistillation();
put('akademie', academy, 5.05, -4.35, -0.06, 0.88, 3.0, 3.2, { shadow: [9, 5], pop: (e, l) => academy.setPop(l, l) });
put('dna', dna, -5.7, -3.3, 0, 0.97, 3.3, 3.2, { shadow: [6, 6], pop: (e, l) => dna.setPop(l * 1.0) });
put('regal', makeShelf(), -1.95, -4.9, 0.08, 0.8, 4.0, 1.3, { shadow: [4, 2.2] });
put('mikroskop', makeMicroscope(), 7.75, 0.55, 0.32, 0.8, 4.5, 1.3, { shadow: [3.6, 2.8] });
put('tafel', makeBoard(), 2.45, -0.85, 0.24, 0.76, 4.7, 1.2, { shadow: [3.6, 2.2] });
put('destille', dist, -6.7, 1.35, 0.16, 0.73, 4.6, 1.5, { shadow: [6, 2.4] });
put('kolben', flask, -2.15, 1.35, 0.12, 0.72, 5.1, 1.4, { shadow: [4.4, 4.4] });
put('buecher', makeBooks(), 4.75, 2.35, -0.1, 0.72, 5.3, 1.2, { shadow: [4.6, 2.6], fold: 1 });
put('bohr', makeBohr(), 8.5, 4.35, 0, 0.78, 5.9, 1.1, { shadow: [2, 2], fold: 1 });
put('waage', makeBalance(), 6.15, 5.1, -0.12, 0.66, 5.8, 1.1, { shadow: [2.6, 1.8], fold: 1 });
put('pendel', makeCradle(), 2.35, 5.15, 0.16, 0.8, 6.0, 1.1, { shadow: [2.9, 1.9], fold: 1 });
put('glaeser', makeRack(), -7.6, 4.55, 0.22, 0.72, 5.7, 1.1, { shadow: [3.4, 1.3], fold: 1 });
put('geraete', makeBench(), -5.15, 3.9, 0.08, 0.68, 5.9, 1.1, { shadow: [4.4, 1.9], fold: 1 });
put('wuerfel', makeCubes(), -4.0, 5.65, 0.1, 0.62, 6.2, 1.1, { shadow: [4.4, 1.8], fold: 1 });
put('koffein', makeCaffeine(), 1.75, 2.3, 0.1, 0.78, 5.6, 1.1, { shadow: [1.6, 1.6] });
put('wasser', makeWater(), -1.55, 4.6, 0.1, 0.62, 6.2, 1.0, { shadow: [2.6, 1.6], fold: 1 });
[[-9.05, -0.9, 1], [0.95, -2.9, 0.9], [9.2, -1.6, 1], [-9.1, 3.0, 0.85], [9.0, 2.6, 0.85]].forEach(([x, z, s], i) => put('birne', makeBulb(), x, z, 0, s, 4.3 + i * 0.28, 1.0, { shadow: [1.1, 1.1] }));
put('kristalle', makeCrystals('#1f6fe0', 1), -8.95, 5.9, 0, 0.7, 6.5, 0.9, { shadow: [1.6, 1.6] }); put('kristalle', makeCrystals('#1f6fe0', 5, 8), 9.05, 6.0, 0, 0.55, 6.6, 0.9, { shadow: [1.3, 1.3] }); put('kristalle', makeCrystals('#2a86d8', 9, 7), -0.95, -2.3, 0, 0.6, 5.0, 0.9, { shadow: [1.2, 1.2] });
// Lichter gehören fest zur Szene: käme eines erst beim Aufklappen dazu, müssten alle Shader neu übersetzt werden
scene.updateMatrixWorld(true); for (const o of [flask, dist]) stage.attach(o.light);
const END = 7.8, T_ALL = 8.2;

const sparks = new Sparks(); scene.add(sparks.o);
const fe = el.find((e) => e.id === 'kolben');
const flight = new Flight(scene, sparks, { x: fe.g.position.x, y: fe.g.position.y, z: fe.g.position.z, s: fe.s, dims: flask.dims });
const sound = new Sound();

function pose(T) { // Zustand von Buch und Szene, allein aus der Zeit T berechnet (vor- und rückwärts spielbar)
  book.set(clamp(T / 3.6)); book.setTiles(smooth(seg(T, 2.35, 3.0)) * 0.999 + (T > 5.35 ? 0.001 : 0));
  stage.position.copy(book.group.position); stage.rotation.copy(book.group.rotation);
  for (const e of el) {
    const l = seg(T, e.start, e.dur); if (l === e.k) continue; e.k = l; e.g.visible = l > 0; if (e.g.shadow) { e.g.shadow.material.opacity = 0.75 * smooth(l * 1.4); }
    if (e.pop) { e.pop(e, l); continue; }
    const p = spring(l), q = Math.min(1, p); // aus der Seite klappen, dabei Tiefe gewinnen
    e.h.rotation.x = e.fold * (1 - p) * 1.5; e.h.scale.set(e.s * lerp(0.55, 1, q), e.s * lerp(0.35, 1, q), e.s * Math.max(0.03, q * q));
  }
  const lit = smooth(seg(T, 6.0, 1.6)); uni.lit.value = lit; uni.flame.value = seg(T, 6.2, 0.4); mats.window.color.setScalar(lerp(0.12, 1.45, lit)); mats.glow.color.setScalar(1.7);
  flask.on = seg(T, 6.4, 0.8); dist.on = seg(T, 6.2, 0.6); state.lit = lit;
}

// ---------- Ablauf ----------
const state = { T: 0, dir: 0, lit: 0, now: 0, launched: false, closeAt: 0, again: 0 };
const ui = { hint: $('hinweis'), karte: $('karte'), auf: $('auf'), ton: $('ton'), haus: $('haus') };
function openBook() { if (state.dir > 0) return; if (state.dir < 0) { state.launched = false; if (flight.state === 'heim') flight.idle(); } state.dir = 1; state.closeAt = 0; ui.hint.classList.add('weg'); ui.auf.setAttribute('aria-label', 'Buch schließen'); ui.auf.title = 'Buch schließen'; document.body.classList.add('offen'); sound.unlock(); if (state.T < 0.1) sound.open(); }
function closeBook() { if (state.dir < 0 || state.closeAt) return; card(null); flight.home(state.now); state.again = 0; state.closeAt = state.now + (flight.state === 'heim' ? 1.6 : 0.01); ui.auf.setAttribute('aria-label', 'Buch öffnen'); ui.auf.title = 'Buch öffnen'; document.body.classList.remove('offen'); }
function relaunch() { if (flight.state !== 'flug') return; flight.home(state.now); state.again = state.now + 1.6; sound.tick(); }
function launch() { flight.start(state.now); state.launched = true; sound.bubble(); }
flight.onPop = (c) => { sound.pop(c.i); };

function step(dt) {
  state.now += dt; const t = state.now; uni.time.value = t;
  if (state.closeAt && t >= state.closeAt) { state.closeAt = 0; state.dir = -1; sound.close(); }
  if (state.again && t >= state.again) { state.again = 0; launch(); }
  if (state.dir) {
    const was = state.T; state.T = clamp(state.T + dt * (state.dir > 0 ? (CALM ? 2 : 1) : -2.3), 0, T_ALL);
    if (state.dir > 0) for (const e of el) if (was < e.start && state.T >= e.start) sound.rise(e.start);
    if (state.dir < 0 && state.T < 6.4) { flight.hide(); state.launched = false; }
    if (state.dir > 0 && flight.state === 'aus' && state.T > 6.3) flight.idle();
    if (state.dir > 0 && state.T >= T_ALL && !state.launched && !state.closeAt) launch();
    if (state.dir < 0 && state.T <= 0) { state.dir = 0; ui.hint.classList.remove('weg'); }
  }
  pose(state.T);
  dna.spin.rotation.y = (CALM ? 0.12 : 0.24) * t; academy.tick(t, state.lit); flask.tick(t, flight.boil(t)); dist.tick(t);
  for (const e of el) if (e.obj.tick && ![academy, flask, dist].includes(e.obj)) e.obj.tick(t);
  cam(dt); flight.update(t, dt, camera, CALM ? 0.3 : 1); sparks.flush();
}

// ---------- Kamera ----------
const C = { az: 0, el: 0, zo: 0, vaz: 0, vel: 0, touched: 0, tx: 0, ty: 0, karte: 0 }, look = V();
let aspect = 1;
function cam(dt) {
  const T = state.T, e = smooth(seg(T, 0.2, 4.6)), narrow = clamp((1.25 - aspect) / 0.75), t = state.now;
  C.az += C.vaz; C.el += C.vel; const f = Math.exp(-dt * 5); C.vaz *= f; C.vel *= f; C.az = clamp(C.az, -1.15, 1.35); C.el = clamp(C.el, -0.36, 0.95); C.zo = clamp(C.zo, -1.15, 0.28);
  const tan = Math.tan(camera.fov * Math.PI / 360), dO = Math.max(37.3, lerp(23.4, 25, narrow) / (2 * tan * aspect)), dC = Math.max(27.5, 16.5 / (2 * tan * aspect));
  const drift = CALM ? 0 : Math.sin(t * 0.16) * 0.05, az = lerp(-0.42, -0.2, e) + C.az + drift, el = lerp(0.62, 0.4, e) + C.el * 1 + narrow * 0.04, d = lerp(dC, dO, e) * Math.exp(C.zo);
  C.karte = lerp(C.karte, ui.karte.hidden || /tier|pflanze/.test(ui.karte.dataset.id) ? 0 : 1, 1 - Math.exp(-dt * 5)); const zoomIn = clamp(-C.zo / 1.1); look.set(C.tx + 0.35 * e, lerp(1.2, lerp(5.75, 4.4, zoomIn), e) + C.ty - narrow * 0.6 - 9 * narrow * C.karte, lerp(0, -0.2, e));
  camera.position.set(look.x + Math.sin(az) * Math.cos(el) * d, look.y + Math.sin(el) * d, look.z + Math.cos(az) * Math.cos(el) * d); if (camera.position.y < 1.2) camera.position.y = 1.2; camera.lookAt(look); camera.updateMatrixWorld();
}
const ptr = new Map(); let moved = 0, pinch = 0, mid = null;
canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture?.(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) moved = 0; pinch = 0; mid = null; });
canvas.addEventListener('pointermove', (e) => {
  const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
  if (ptr.size === 1) { if (moved > 6) { C.az -= dx * 0.0052; C.el += dy * 0.004; C.vaz = -dx * 0.0009; C.vel = dy * 0.0007; } }
  else { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (pinch) C.zo -= Math.log(d / pinch); pinch = d; if (mid) { const k = 0.028 * Math.exp(C.zo); C.tx = clamp(C.tx - (m[0] - mid[0]) * k, -9, 9); C.ty = clamp(C.ty + (m[1] - mid[1]) * k, -4, 7); } mid = m; moved = 99; }
});
const up = (e) => { if (!ptr.has(e.pointerId)) return; const single = ptr.size === 1; ptr.delete(e.pointerId); pinch = 0; mid = null; if (single && moved < 9 && e.type === 'pointerup') tap(e.clientX, e.clientY); };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
canvas.addEventListener('wheel', (e) => { e.preventDefault(); C.zo += e.deltaY * 0.0011; }, { passive: false });
function home() { Object.assign(C, { az: 0, el: 0, zo: 0, vaz: 0, vel: 0, tx: 0, ty: 0 }); }

// ---------- Antippen ----------
const ray = new THREE.Raycaster(), nd = new THREE.Vector2(), sphere = new THREE.Sphere(), bx = new THREE.Box3();
function pick(x, y) {
  nd.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(nd, camera); const hit = V(); let best = null, bd = 1e9;
  if (flight.state !== 'aus') for (const c of flight.cells) { sphere.set(c.pos, 2.0 * c.g.scale.x + 0.15); if (ray.ray.intersectSphere(sphere, hit)) { const d = hit.distanceTo(ray.ray.origin); if (d < bd && c.g.scale.x > 0.4) { bd = d; best = { id: c.id }; } } }
  if (state.T >= END) { const h = ray.intersectObject(stage, true).find((q) => q.object !== q.object.userData.el?.g.shadow && q.object.userData.el); if (h && h.distance < bd) best = h.object.userData.el; }
  return best;
}
function tap(x, y) {
  if (state.dir === 0 || state.T === 0) { openBook(); return; } if (state.dir < 0) { return; }
  let p = null; for (const [a, b] of [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9]]) { p = pick(x + a, y + b); if (p) break; } // etwas Spielraum für Finger
  if (!p || !INFO[p.id]) { card(null); return; }
  sound.tick(); card(p.id);
}
function card(id) {
  flight.focus = id;
  if (!id) { ui.karte.hidden = true; ui.karte.dataset.id = ''; return; } const [t, x, key] = INFO[id]; ui.karte.dataset.id = id; $('k-titel').textContent = t; $('k-text').textContent = x; const l = $('k-farben'); l.replaceChildren(...(key || []).map(([c, n]) => { const li = document.createElement('li'), i = document.createElement('i'); i.style.background = c; li.append(i, n); return li; })); l.hidden = !key; $('k-neu').hidden = id !== 'kolben'; ui.karte.hidden = false; ui.karte.scrollTop = 0;
}
$('k-zu').addEventListener('click', () => card(null)); $('k-neu').addEventListener('click', () => { card(null); relaunch(); });
ui.auf.addEventListener('click', () => { if (state.dir > 0 && !state.closeAt) closeBook(); else if (!state.closeAt) openBook(); });
ui.haus.addEventListener('click', home);
ui.ton.addEventListener('click', () => { const on = sound.toggle(); ui.ton.setAttribute('aria-pressed', String(on)); ui.ton.title = on ? 'Ton ausschalten' : 'Ton einschalten'; });
addEventListener('keydown', (e) => { if (e.target.closest?.('button') && (e.key === ' ' || e.key === 'Enter')) return; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); ui.auf.click(); } else if (e.key === 'Escape') card(null); else if (e.key === 'ArrowLeft') C.vaz -= 0.02; else if (e.key === 'ArrowRight') C.vaz += 0.02; else if (e.key === 'ArrowUp') C.vel += 0.012; else if (e.key === 'ArrowDown') C.vel -= 0.012; else if (e.key === '+') C.zo -= 0.08; else if (e.key === '-') C.zo += 0.08; });

// ---------- Bild ----------
let last = 0, slow = 0, manual = false, ema = 16;
const Q = { pr: Math.min(devicePixelRatio || 1, 2), bloom: true }, MAXPX = 3.1e6; // Obergrenze schont den Speicher auf Tablets
const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, camera)); const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.26, 0.55, 1.15); composer.addPass(bloom); composer.addPass(new OutputPass());
function resize() {
  const w = innerWidth, h = innerHeight; aspect = w / h; camera.aspect = aspect; camera.updateProjectionMatrix(); const pr = Math.min(Q.pr, Math.sqrt(MAXPX / (w * h))); renderer.setPixelRatio(pr); renderer.setSize(w, h, false); composer.setPixelRatio(pr); composer.setSize(w, h);
  sparks.o.material.uniforms.px.value = h * pr / (2 * Math.tan(camera.fov * Math.PI / 360)); flight.setWide(clamp(aspect / 1.15, 0.72, 1.0));
}
addEventListener('resize', resize); resize();
renderer.shadowMap.autoUpdate = false; let fr = 0; // Schatten nur jedes zweite Bild neu, außer beim Aufklappen
function draw() { renderer.shadowMap.needsUpdate = state.dir !== 0 && state.T < T_ALL || (fr++ & 1) === 0 || manual; composer.render(); }
function frame(ms) {
  if (manual) return; requestAnimationFrame(frame); const raw = ms - last; last = ms; if (document.hidden) return; const dt = Math.min(raw / 1000, 1 / 20); step(dt); draw();
  if (raw < 400) { ema = lerp(ema, raw, 0.05); slow = ema > 27 ? slow + 1 : 0; if (slow > 70 && (Q.pr > 0.8 || Q.bloom)) { slow = 0; ema = 16; if (Q.pr > 1) Q.pr = Math.max(1, Q.pr - 0.35); else if (Q.bloom) { Q.bloom = false; bloom.enabled = false; } else Q.pr = 0.8; resize(); } }
}
pose(T_ALL); flight.idle(); step(0); renderer.compile(scene, camera); draw(); // einmal alles zeichnen, damit beim Aufklappen nichts ruckelt
flight.hide(); pose(0); step(0); draw(); $('laden').remove(); requestAnimationFrame((t) => { last = t; frame(t); });

// Für Tests: feste Zeitpunkte ansteuern
window.__labor = { koffein() { const a = caffeine(), n = {}; for (const x of a) n[x.e] = (n[x.e] || 0) + 1; return [a.length, bondsOf(a).length, ['C', 'H', 'N', 'O'].map((k) => k + n[k]).join('')]; }, Sound, state, flight, el, C, INFO, Q, renderer, scene, openBook, closeBook, card, pick, camera, resize, rtc: THREE.WebGLRenderTarget, stop() { manual = true; }, run(sec, fps = 30) { for (let i = 0; i < sec * fps; i++) step(1 / fps); }, draw };
