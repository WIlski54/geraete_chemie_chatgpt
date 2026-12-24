// Eine Zeichnung erwacht: Der gedruckte Scan liegt als Papier im Raum. Vom Finger aus läuft eine Welle durch das Papier,
// die Tinte des angetippten Geräts wird zu Relief, dann zu Glas oder Metall, und es richtet sich auf, während das Blatt zurücksinkt.
// Alle anderen Zeichnungen bleiben gedruckt. Beim Schließen läuft derselbe Weg rückwärts.
import * as THREE from 'three';
import { geraet, licht, papier, welle } from './stoff.js';
import { PLAN, SICHT } from './plan.js';

const [X0, Y0, BW, BH] = SICHT, klemme = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), weich = (t) => { t = klemme(t); return t * t * t * (t * (t * 6 - 15) + 10); }, misch = (a, b, t) => a + (b - a) * t;
const LICHT = new THREE.Vector3(-3, 6, 8).normalize(), LICHT_FLACH = new THREE.Vector3(-1.7, 2.7, 9.2).normalize(), v = new THREE.Vector3(), foot = new THREE.Vector3(), m4 = new THREE.Matrix4(), rot = new THREE.Matrix4(), q4 = new THREE.Matrix4(), eul = new THREE.Euler();
const NEIGUNG = 0.95, GRAD = 24; export const ENDE = 2.7;
// Die Gummistopfen stehen auf dem alten Blatt übereinander, das Modell stellt sie nebeneinander: [von x, bis x, Versatz x, Versatz y]
const STAPEL = { gummistopfen: [[-9, -0.5, 1.68, 0], [-0.5, 1.45, -0.5, 2.6], [1.45, 9, -2.14, 4.9]] };

// 4 x 4 Proben: mittelt das Punktmuster der Glasschatten aus und gibt einen weichen Rand
const WEICH = `float weicherSchatten() {
          vec3 c = vDirectionalShadowCoord[0].xyz / vDirectionalShadowCoord[0].w; if (c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0) return 1.0; vec2 e = 1.0 / directionalLightShadows[0].shadowMapSize, j = (vec2(rauschen(gl_FragCoord.xy), rauschen(gl_FragCoord.yx + 17.0)) - 0.5) * 3.0; float s = 0.0, w = 3.0 + 4.0 * fern;
          for (int a = 0; a < 4; a++) for (int b = 0; b < 4; b++) s += texture(directionalShadowMap[0], vec3(c.xy + ((vec2(a, b) - 1.5) * w + j) * e, c.z + directionalLightShadows[0].shadowBias)); return s / 16.0; }`;
const HELL = { filternutsche: 1, porzellantiegel: 1, porzellanschiffchen: 1, abdampfschale: 1, reibschale: 1 }; // weißes Porzellan soll auch vor weißem Papier weiß sein

function zerlegen(obj, [von, bis]) {
  const o = obj.clone(); o.traverse((m) => { if (!m.isMesh) return; const g = m.geometry, P = g.attributes.position, I = g.index, neu = []; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2), x = (P.getX(a) + P.getX(b) + P.getX(c)) / 3; if (x >= von && x < bis) neu.push(a, b, c); } const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(neu); m.geometry = h; }); return o;
}

export class Wachsen {
  // felder: { w, h, d } mit einem Wert je Bildpunkt, siehe tools/blatt-felder.mjs
  constructor(renderer, { scan, felder }) {
    this.r = renderer; const s = this.szene = new THREE.Scene(); this.kam = new THREE.PerspectiveCamera(2, 1, 1, 10); this.li = licht(s, renderer); s.add(this.li.target); this.blatt = new THREE.Group(); this.blatt.rotation.order = 'YXZ'; s.add(this.blatt); this.geraete = new Map(); this.n = null; this.T = 0;
    const li = this.li, sh = this.schattenlicht = li.shadow; li.castShadow = true; sh.mapSize.set(2048, 2048); sh.radius = 3.5; sh.intensity = 1; sh.normalBias = 0.6;
    const zeilen = new Uint8Array(felder.w * felder.h); for (let y = 0; y < felder.h; y++) zeilen.set(felder.d.subarray((felder.h - 1 - y) * felder.w, (felder.h - y) * felder.w), y * felder.w); const ft = new THREE.DataTexture(zeilen, felder.w, felder.h, THREE.RedFormat); ft.unpackAlignment = 1; ft.needsUpdate = true;
    const P = this.papier = new THREE.ShadowMaterial({ opacity: 0.34 }); P.transparent = false; P.toneMapped = false; P.depthWrite = true; this.pu = { scan: { value: scan }, felder: { value: ft }, meins: { value: 0 }, wellenhub: { value: 0 }, kreis: { value: 0 }, fern: { value: 0 }, standort: { value: new THREE.Vector2() } };
    P.onBeforeCompile = (k) => {
      Object.assign(k.uniforms, this.pu, welle);
      k.vertexShader = 'uniform vec4 front; uniform float wellenhub, kreis; varying vec2 vB; varying float vHang;\n' + k.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vB = position.xy; vec2 dv = vB - front.zw; float da = length(dv), x = (da - kreis) / 62.0, h = exp(-x * x - da / 620.0) * wellenhub; transformed.z += h; vec2 ri = da > 1.0 ? dv / da : vec2(0.0); vHang = dot(-2.0 * x / 62.0 * h * ri, vec2(-0.45, 0.75));`);
      k.fragmentShader = welle.glsl + 'uniform sampler2D scan, felder; uniform float meins, fern; uniform vec2 standort; varying vec2 vB; varying float vHang;\n' + k.fragmentShader.replace('void main() {', `
        ${WEICH}
        vec3 druck(vec2 uv, float r) { // steht das Gerät, rückt das Blatt in die Unschärfe, je weiter weg, desto mehr
          if (r < 0.25) return texture2D(scan, uv).rgb; vec2 e = r / vec2(${BW}.0, ${BH}.0); float l = max(0.0, log2(r) - 0.6), w = rauschen(gl_FragCoord.xy) * 0.52; vec3 s = vec3(0.0); for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996 + w, d = sqrt((float(i) + 0.5) / 12.0) * 2.0; s += textureLod(scan, uv + vec2(cos(a), sin(a)) * d * e, l).rgb; } return s / 12.0; }
        void main() {`).replace(/gl_FragColor = vec4\([^;]*;/, `
        vec2 uv = vB / vec2(${BW}.0, ${BH}.0) + 0.5; vec3 c = mix(druck(uv, fern * (1.3 + distance(vB, standort) / 330.0)), vec3(1.0), 0.3 * fern); if (abs(texture2D(felder, uv).r * 255.0 - meins) < 0.5 && maske(vB, front.x) > rauschen(gl_FragCoord.xy)) c = vec3(0.994);
        gl_FragColor = vec4(c * (1.0 - opacity * (1.0 - weicherSchatten())) * clamp(1.0 - vHang * 1.5, 0.86, 1.03), 1.0);`).replace('#include <tonemapping_fragment>', '').replace('#include <colorspace_fragment>', '');
    }; P.customProgramCacheKey = () => 'papier';
    const b = this.bogen = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH, 84, 126), P); b.receiveShadow = true; b.castShadow = true; b.frustumCulled = false; this.blatt.add(b); b.customDepthMaterial = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
    const t = this.tisch = new THREE.Mesh(new THREE.PlaneGeometry(12000, 12000), new THREE.ShadowMaterial({ opacity: 0.2 })); t.receiveShadow = true; t.material.customProgramCacheKey = () => 'tisch';
    t.material.onBeforeCompile = (k) => { k.uniforms.fern = this.pu.fern; k.fragmentShader = `uniform float fern; float rauschen(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }\n` + k.fragmentShader.replace('void main() {', WEICH + '\nvoid main() {').replace('getShadowMask()', 'weicherSchatten()'); }; t.position.z = -16; this.blatt.add(t);
    // Glas wirft nur einen lichten Schatten
    this.glasTiefe = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); this.glasTiefe.onBeforeCompile = (k) => { k.fragmentShader = k.fragmentShader.replace('#include <clipping_planes_fragment>', 'if (fract(dot(floor(gl_FragCoord.xy), vec2(0.5, 0.25)) + 0.1) > 0.3) discard;\n#include <clipping_planes_fragment>'); }; this.glasTiefe.customProgramCacheKey = () => 'glastiefe';
  }
  bauen(id) {
    if (this.geraete.has(id)) return this.geraete.get(id);
    const e = PLAN.find((x) => x.id === id), d = geraet(e.modell || id), [yaw = 0, nick = d.kipp ? d.kipp.w : 0.18] = e.sicht || [], n = { id, d, yaw, nick, nr: PLAN.indexOf(e) + 1, fuss: new THREE.Group(), flach: new THREE.Group(), dreh: new THREE.Group(), maschen: [], nm: new THREE.Matrix4(), teile: [], punkte: [] };
    for (const s of STAPEL[id] || [null]) { const g = new THREE.Group(), o = s ? zerlegen(d.obj, s) : d.obj.clone(); o.rotation.set(d.kipp ? -d.kipp.w : 0, 0, 0); o.position.set(0, 0, 0); g.add(o); n.dreh.add(g); n.teile.push({ g, x: s ? s[2] : 0, y: s ? s[3] : 0 }); }
    n.dreh.updateMatrixWorld(true); const M = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    n.teile.forEach((t, k) => t.g.traverse((m) => {
      if (!m.isMesh) return; n.maschen.push(m); const P = m.geometry.attributes.position, I = m.geometry.index, st = Math.max(1, Math.floor(I.count / 1800)); for (let i = 0; i < I.count; i += st) { v.fromBufferAttribute(P, I.getX(i)).applyMatrix4(m.matrixWorld); n.punkte.push(v.x, v.y, v.z, k); M[0] = Math.min(M[0], v.x); M[1] = Math.min(M[1], v.y); M[2] = Math.min(M[2], v.z); M[3] = Math.max(M[3], v.x); M[4] = Math.max(M[4], v.y); M[5] = Math.max(M[5], v.z); }
      const klar = /glass|frost|milch|print/.test(m.name); m.receiveShadow = false; m.frustumCulled = false; if (klar) m.customDepthMaterial = this.glasTiefe;
      const nm = new THREE.Matrix3(), lage = new THREE.Matrix4().extractRotation(m.matrixWorld), voll = new THREE.Matrix4(); m.normalMatrix.getNormalMatrix = function () { return this.copy(nm.setFromMatrix4(voll.multiplyMatrices(n.nm, lage))); }; // Licht wie am vollen Modell, auch wenn es noch flach im Papier liegt
    }));
    n.achse = [(M[0] + M[3]) / 2, (M[1] + M[4]) / 2, (M[2] + M[5]) / 2]; const b = this.kasten(n, nick, yaw, 1), [l, o, r, u] = e.sitz || e.druck; n.b0 = b; n.von = [(l + r) / 2 - X0 - BW / 2, Y0 + BH / 2 - u]; n.vs = [(r - l) / (b[3] - b[0]), (u - o) / (b[4] - b[1])]; n.eck = [[l, o], [r, o], [l, u], [r, u]].map(([x, y]) => [x - X0 - BW / 2, Y0 + BH / 2 - y]); const c = this.kasten(n, nick, yaw, 0); n.hoch = c[4] - c[1];
    n.fuss.add(n.flach); n.flach.add(n.dreh); n.fuss.visible = false; this.blatt.add(n.fuss); this.geraete.set(id, n); return n;
  }
  // Ausdehnung des gedrehten Geräts; stapel: 1 = angeordnet wie auf dem alten Blatt
  kasten(n, nick, yaw, stapel) { const e = m4.makeRotationFromEuler(eul.set(nick, yaw, 0)).elements, P = n.punkte, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i += 4) { const t = n.teile[P[i + 3]], x = P[i] + t.x * stapel, y = P[i + 1] + t.y * stapel, z = P[i + 2], a = e[0] * x + e[4] * y + e[8] * z, c = e[1] * x + e[5] * y + e[9] * z, d = e[2] * x + e[6] * y + e[10] * z; if (a < b[0]) b[0] = a; if (a > b[3]) b[3] = a; if (c < b[1]) b[1] = c; if (c > b[4]) b[4] = c; if (d < b[2]) b[2] = d; if (d > b[5]) b[5] = d; } return b; }
  // Alles einmal übersetzen und zeichnen, bevor jemand tippt
  async warm() {
    const S = this.r.shadowMap, G = [...this.geraete.values()]; S.enabled = true; S.type = THREE.PCFShadowMap; welle.an.value = 0; for (const n of G) n.fuss.visible = true;
    try { const f = this.r.compileAsync(this.szene, this.kam); for (const n of G) n.fuss.visible = false; S.enabled = false; await f; } catch { /* dann beim Zeichnen */ } finally { if (!this.laeuft) { S.enabled = false; for (const n of G) n.fuss.visible = false; } }
  }
  groesse(w, h, pr = this.pr || 1) { this.w = w; this.h = h; this.pr = pr; this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.kam.aspect = w / h; }
  // rect: Platz des Blatts auf der Seite; punkt: Stelle des Fingers in px; frei: Platz für das große Gerät [x, y, Breite, Höhe]
  start(id, rect, punkt, frei) {
    this.laeuft = true; const n = this.bauen(id), k = rect.width / BW; for (const x of this.geraete.values()) x.fuss.visible = x === n; this.n = n; this.frei = frei; this.P = [(punkt[0] - rect.left) / k - BW / 2, BH / 2 - (punkt[1] - rect.top) / k]; this.weit = Math.max(...n.eck.map(([x, y]) => Math.hypot(x - this.P[0], y - this.P[1]))) + 170;
    Object.assign(this, { T: 0, steht: 0, zu: false, beruehrt: false, yaw: 0, nick: 0, zoom: 1, gepasst: null }); this.pu.meins.value = n.nr; welle.front.value.set(0, 0, ...this.P); welle.an.value = 1; this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap;
  }
  // Größe und Standort so, dass das Gerät perspektivisch genau in den freien Platz passt, auch beim leichten Hin- und Herdrehen
  passen() {
    const n = this.n, [fx, fy, fw, fh] = this.frei, D = this.h / 2 / Math.tan(GRAD * Math.PI / 360), P = n.punkte, cx = fx + fw / 2 - this.w / 2, cy = this.h / 2 - fy - fh / 2; let u = Math.min(fh / n.hoch, fw / (n.d.R * 2)), x = cx, y = cy - n.hoch * u / 2;
    const lagen = [-0.5, 0, 0.5].map((w) => { const e = new THREE.Matrix4().makeRotationFromEuler(eul.set(n.nick, n.yaw + w, 0)), b = this.kasten(n, n.nick, n.yaw + w, 0); v.set(...n.achse).applyMatrix4(e); return { e: e.elements, b, m: v.x }; });
    for (let r = 0; r < 16; r++) { const g = [1e9, 1e9, -1e9, -1e9]; for (const { e, b, m } of lagen) for (let i = 0; i < P.length; i += 4) { const a = P[i], c = P[i + 1], d = P[i + 2], f = D / Math.max(1, D - (e[2] * a + e[6] * c + e[10] * d - b[2]) * u), X = (x + (e[0] * a + e[4] * c + e[8] * d - m) * u) * f, Y = (y + (e[1] * a + e[5] * c + e[9] * d - b[1]) * u) * f; if (X < g[0]) g[0] = X; if (X > g[2]) g[2] = X; if (Y < g[1]) g[1] = Y; if (Y > g[3]) g[3] = Y; } u *= Math.min(fw / (g[2] - g[0]), fh / (g[3] - g[1])); x += cx - (g[0] + g[2]) / 2; y += cy - (g[1] + g[3]) / 2; }
    this.ziel = { u, x, y }; this.gepasst = this.frei;
  }
  wiege() { return this.beruehrt ? 0 : Math.sin(this.steht * 0.75) * 0.5; }
  anfassen() { if (this.beruehrt) return; this.yaw += this.wiege(); this.beruehrt = true; }
  schliessen() { if (this.zu) return; this.anfassen(); this.yaw = Math.atan2(Math.sin(this.yaw), Math.cos(this.yaw)); this.zu = true; }
  ende() { this.laeuft = false; welle.an.value = 0; this.r.shadowMap.enabled = false; if (this.n) this.n.fuss.visible = false; papier(0); }
  // liefert true, wenn das Gerät wieder als Zeichnung daliegt
  bild(dt, rect) {
    const T = this.T = this.zu ? Math.max(0, this.T - dt * 1.5) : Math.min(ENDE, this.T + dt), W = this.w, H = this.h, n = this.n; if (!this.zu && T >= ENDE && !this.beruehrt) this.steht += dt;
    const rf = (t) => (t <= 0 ? -200 : t > 1.15 ? 1e5 : this.weit * Math.pow(t / 1.15, 1.15)), f = welle.front.value; f.x = rf(T); f.y = rf(T - 0.42); this.pu.kreis.value = T * 640; this.pu.wellenhub.value = this.zu ? 0 : 11 * weich(T / 0.25) * (1 - weich((T - 0.45) / 1.0));
    const auf = weich((T - 0.3) / 2.0), g = weich((T - 0.32) / 1.3), s = weich((T - 0.5) / 1.9), tau = NEIGUNG * auf, grad = misch(1.6, GRAD, auf), D = H / 2 / Math.tan(grad * Math.PI / 360), c = this.kam;
    if (this.gepasst !== this.frei) this.passen(); const px = this.ziel.u, k0 = rect.width / BW, k1 = klemme(px / ((n.vs[0] + n.vs[1]) / 2), k0, Math.max(k0 * 1.5, 0.9)), k = misch(k0, k1, auf), u = px / k1 * misch(1, this.zoom, s);
    c.fov = grad; c.near = Math.max(20, D - 1500 * k); c.far = D + 1900 * k + 600; c.position.set(0, 0, D); c.updateProjectionMatrix(); c.updateMatrixWorld(); papier(1); const hell = (HELL[n.id] || 0) * s; this.szene.environmentIntensity = misch(0.45, 1.05, hell); this.li.intensity = misch(2.6, 3.7, hell);
    // Gerät: vom flachen Druck zum vollen Modell; der tiefste Punkt berührt immer das Papier
    const nick = n.nick + this.nick * s, yaw = n.yaw + (this.yaw + this.wiege()) * s, b = this.kasten(n, nick, yaw, 1 - s), dicke = T <= 0.32 ? 0.012 : misch(0.012, 1, g), sx = misch(n.vs[0], u, s), sy = misch(n.vs[1], u, s), sz = misch((n.vs[0] + n.vs[1]) / 2, u, s) * dicke; for (const t of n.teile) t.g.position.set(t.x * (1 - s), t.y * (1 - s), 0);
    n.dreh.rotation.set(nick, yaw, 0); m4.makeRotationFromEuler(n.dreh.rotation); v.set(...n.achse).applyMatrix4(m4); const mitte = misch((n.b0[0] + n.b0[3]) / 2, v.x, s); n.flach.scale.set(sx, sy, sz); n.flach.position.set(-mitte * sx, -b[1] * sy, -b[2] * sz); n.fuss.position.set(n.von[0], n.von[1], 1 + Math.sin(klemme((T - 0.4) / 2.0) * Math.PI) * 22); n.fuss.rotation.x = tau * 0.97;
    // Blatt: beginnt genau über dem Blatt der Seite und sinkt so zurück, dass der Fuß des Geräts an seinen Platz im freien Feld kommt
    const B = this.blatt, zx = this.ziel.x, hoch = this.nick ? this.kasten(n, nick, n.yaw, 0) : null, zy = this.ziel.y + (n.hoch - (hoch ? hoch[4] - hoch[1] : n.hoch) * this.zoom) * px / 2 * s; B.scale.setScalar(k); B.rotation.set(-tau, 0, 0); B.position.set(0, 0, 0); B.updateMatrix(); foot.set(n.von[0], n.von[1], 0).applyMatrix4(B.matrix); B.position.set(misch(rect.left + rect.width / 2 - W / 2, zx - foot.x, auf), misch(H / 2 - rect.top - rect.height / 2, zy - foot.y, auf), misch(0, -foot.z, auf)); B.updateMatrixWorld(true); welle.zuBlatt.value.copy(B.matrixWorld).invert().multiply(c.matrixWorld);
    this.papier.opacity = misch(0.2, 0.3, auf); this.pu.fern.value = weich((T - 0.9) / 1.6); this.pu.standort.value.set(...n.von); const li = this.li, sh = this.schattenlicht.camera, w = Math.max(900, n.hoch * px * 1.1, H * 0.8); li.target.position.set(zx * auf, zy * auf + n.hoch * px * 0.3 * auf, 0); if (auf < 1) { const e = 1 - auf; foot.set(n.von[0], n.von[1], 0).applyMatrix4(B.matrixWorld); li.target.position.x += foot.x * e; li.target.position.y += foot.y * e; } li.position.lerpVectors(LICHT_FLACH, LICHT, auf).normalize().multiplyScalar(2200).add(li.target.position); if (sh.right !== w) { Object.assign(sh, { left: -w, right: w, top: w, bottom: -w, near: 100, far: 5200 }); sh.updateProjectionMatrix(); }
    rot.extractRotation(n.fuss.matrixWorld).multiply(m4.makeRotationFromEuler(n.dreh.rotation)); n.nm.copy(q4.copy(c.matrixWorldInverse).multiply(rot)); for (const m of n.maschen) m.castShadow = m.name !== 'print' && T > 0.4;
    this.r.render(this.szene, c); return this.zu && T <= 0;
  }
  // Rand des Geräts auf dem Bildschirm in px [links, oben, rechts, unten]
  rand() { const n = this.n, b = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < n.punkte.length; i += 4) { const t = n.teile[n.punkte[i + 3]]; v.set(n.punkte[i], n.punkte[i + 1], n.punkte[i + 2]).add(t.g.position).applyMatrix4(n.dreh.matrixWorld).project(this.kam); const x = (v.x + 1) / 2 * this.w, y = (1 - v.y) / 2 * this.h; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } return b.map(Math.round); }
}
