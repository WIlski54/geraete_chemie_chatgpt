// Das alte Blatt erwacht: Der gedruckte Scan liegt als Papier im Raum. Vom Finger aus läuft eine Welle darüber,
// Tinte wird zu Relief, Relief zu Glas und Metall, die Geräte richten sich auf, während das Papier zurücksinkt.
import * as THREE from 'three';
import { mats } from '../materials.js';
import { geraet, licht, papier, welle } from './stoff.js';
import { PLAN } from './plan.js';

export const SICHT = [112, 100, 1130, 1686]; // Ausschnitt des Blatts auf dem Bildschirm
const [X0, Y0, BW, BH] = SICHT, klemme = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), weich = (t) => { t = klemme(t); return t * t * t * (t * (t * 6 - 15) + 10); }, misch = (a, b, t) => a + (b - a) * t;
const LICHT0 = new THREE.Vector3(-3, 6, 8), LICHT1 = new THREE.Vector3(-1.7, 2.7, 9.2), v = new THREE.Vector3(), m4 = new THREE.Matrix4(), rot = new THREE.Matrix4(), q4 = new THREE.Matrix4();
const NEIGUNG = 1.0, GRAD = 24;

export { LICHT1 };
export function kasten(o) { o.updateMatrixWorld(true); const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; o.traverse((m) => { if (!m.isMesh) return; const P = m.geometry.attributes.position, n = P.count, st = Math.max(1, Math.floor(n / 6000)); for (let i = 0; i < n; i += st) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); b[0] = Math.min(b[0], v.x); b[1] = Math.min(b[1], v.y); b[2] = Math.min(b[2], v.z); b[3] = Math.max(b[3], v.x); b[4] = Math.max(b[4], v.y); b[5] = Math.max(b[5], v.z); } }); return b; }

export class Wachsen {
  constructor(renderer, { scan, text }) {
    this.r = renderer; const s = this.szene = new THREE.Scene(); this.kam = new THREE.PerspectiveCamera(2, 1, 1, 10); this.li = licht(s, renderer); this.blatt = new THREE.Group(); this.blatt.rotation.order = 'YXZ'; s.add(this.blatt); this.g = []; this.T = 0;
    const li = this.li, sh = li.shadow; li.castShadow = true; sh.mapSize.set(2048, 2048); sh.radius = 3.5; sh.intensity = 1; this.schattenlicht = sh;
    const P = this.papier = new THREE.ShadowMaterial({ opacity: 0.34 }); P.transparent = false; P.toneMapped = false; P.depthWrite = true; this.pu = { scan: { value: scan }, text: { value: text }, wellenhub: { value: 0 } };
    P.onBeforeCompile = (k) => {
      Object.assign(k.uniforms, this.pu, welle);
      k.vertexShader = 'uniform vec4 front; uniform float wellenhub; varying vec2 vB; varying float vHang;\n' + k.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vB = position.xy; vec2 dv = vB - front.zw; float da = length(dv), x = (da - front.x) / 62.0, h = exp(-x * x) * wellenhub; transformed.z += h; vec2 ri = da > 1.0 ? dv / da : vec2(0.0); vHang = dot(-2.0 * x / 62.0 * h * ri, vec2(-0.45, 0.75));`);
      k.fragmentShader = welle.glsl + 'uniform sampler2D scan, text; varying vec2 vB; varying float vHang;\n' + k.fragmentShader.replace('void main() {', `
        float weicherSchatten() { // 4 x 4 Proben im Abstand 3: mittelt das Punktmuster der Glasschatten genau aus und gibt einen weichen Rand
          vec3 c = vDirectionalShadowCoord[0].xyz / vDirectionalShadowCoord[0].w; if (c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0) return 1.0; vec2 e = 1.0 / directionalLightShadows[0].shadowMapSize, j = (vec2(rauschen(gl_FragCoord.xy), rauschen(gl_FragCoord.yx + 17.0)) - 0.5) * 3.0; float s = 0.0;
          for (int a = 0; a < 4; a++) for (int b = 0; b < 4; b++) s += texture(directionalShadowMap[0], vec3(c.xy + ((vec2(a, b) - 1.5) * 3.0 + j) * e, c.z + directionalLightShadows[0].shadowBias)); return s / 16.0; }
        void main() {`).replace(/gl_FragColor = vec4\([^;]*;/, `
        vec2 uv = vB / vec2(${BW}.0, ${BH}.0) + 0.5; float m = maske(vB, front.x) ; vec3 c = (m > rauschen(gl_FragCoord.xy) ? texture2D(text, uv) : texture2D(scan, uv)).rgb;
        gl_FragColor = vec4(c * (1.0 - opacity * (1.0 - weicherSchatten())) * clamp(1.0 - vHang * 1.5, 0.86, 1.03), 1.0);`).replace('#include <tonemapping_fragment>', '').replace('#include <colorspace_fragment>', '');
    }; P.customProgramCacheKey = () => 'papier';
    const b = this.bogen = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH, 84, 126), P); b.receiveShadow = true; b.castShadow = true; this.blatt.add(b); b.customDepthMaterial = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
    const t = this.tisch = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.ShadowMaterial({ opacity: 0.2 })); t.receiveShadow = true; t.position.z = -16; this.blatt.add(t);
    // Glas wirft nur einen lichten Schatten
    this.glasTiefe = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); this.glasTiefe.onBeforeCompile = (k) => { k.fragmentShader = k.fragmentShader.replace('#include <clipping_planes_fragment>', 'if (fract(dot(floor(gl_FragCoord.xy), vec2(0.5, 0.25)) + 0.1) > 0.3) discard;\n#include <clipping_planes_fragment>'); }; this.glasTiefe.customProgramCacheKey = () => 'glastiefe';
    this.offen = PLAN.flatMap((e) => [{ e, id: e.modell || e.id, z: e }, ...(e.dazu ? [{ e, id: e.dazu.modell, z: e.dazu }] : [])]);
  }
  // baut ein weiteres Gerät; true, solange noch welche fehlen
  schritt(bilder) {
    const o = this.offen.shift(); if (!o) return false; const d = geraet(o.id), b0 = o.z === o.e ? bilder[o.e.id] : bilder[o.e.id].dazu, [yaw = 0, nick = d.kipp ? d.kipp.w : 0.18] = o.z.sicht || [];
    const n = { d, id: o.e.id, yaw, nick, u: b0.u, fuss: new THREE.Group(), flach: new THREE.Group(), dreh: new THREE.Group(), start: -1, richtung: this.g.length % 2 ? 1 : -1, maschen: [], nm: new THREE.Matrix4() }, obj = d.obj.clone();
    obj.rotation.set(d.kipp ? -d.kipp.w : 0, 0, 0); obj.position.set(0, 0, 0); n.dreh.rotation.set(nick, yaw, 0, 'XYZ'); n.dreh.add(obj); const b = n.b = kasten(n.dreh); n.mitte = [-(b[0] + b[3]) / 2, -b[1], -b[2]];
    const ziel = [b0.o[0] + (b[0] + b[3]) / 2 * n.u, b0.o[1] - b[1] * n.u], dr = o.z === o.e ? o.e.druck : [1018, 755, 1128, 842]; n.ziel = [ziel[0] - X0 - BW / 2, Y0 + BH / 2 - ziel[1]];
    n.von = dr ? [(dr[0] + dr[2]) / 2 - X0 - BW / 2, Y0 + BH / 2 - dr[3]] : n.ziel; n.vs = dr ? [(dr[2] - dr[0]) / (b[3] - b[0]), (dr[3] - dr[1]) / (b[4] - b[1])] : [n.u, n.u]; n.hoch = (b[4] - b[1]) * n.u; n.ebene = o.e.ebene || 0;
    n.fuss.add(n.flach); n.flach.add(n.dreh); this.blatt.add(n.fuss); this.g.push(n);
    obj.traverse((m) => { if (!m.isMesh) return; n.maschen.push(m); const nm = new THREE.Matrix3(), lage = new THREE.Matrix4().extractRotation(m.matrixWorld).premultiply(q4.extractRotation(n.dreh.matrixWorld).invert()), voll = new THREE.Matrix4(), klar = /glass|frost|milch|print/.test(m.name); m.castShadow = m.name !== 'print'; m.receiveShadow = false; m.frustumCulled = false; if (klar) m.customDepthMaterial = this.glasTiefe; m.normalMatrix.getNormalMatrix = function () { return this.copy(nm.setFromMatrix4(voll.multiplyMatrices(n.nm, lage))); }; }); // Licht wie am vollen Modell, auch wenn es noch flach im Papier liegt
    return this.offen.length > 0;
  }
  groesse(w, h, pr = this.pr || 1) { this.w = w; this.h = h; this.pr = pr; this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.kam.aspect = w / h; }
  // rect: Platz des Blatts auf der Seite; punkt: Stelle des Fingers in px
  start(rect, punkt) {
    const k = rect.width / BW; this.P = [(punkt[0] - rect.left) / k - BW / 2, BH / 2 - (punkt[1] - rect.top) / k]; this.weit = Math.max(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => Math.hypot(a * BW / 2 - this.P[0], b * BH / 2 - this.P[1]))) + 160; this.T = 0; this.halt = 0; this.orb = [0, 0]; this.zug = 0; this.zurueck = -1; for (const n of this.g) n.start = -1; welle.front.value.set(0, 0, ...this.P); welle.an.value = 1; this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap;
  }
  // Shader übersetzen und Formen einmal zeichnen, bevor jemand tippt
  async warm() { this.groesse(64, 64, 1); this.start({ left: 0, top: 0, width: 64, height: 96 }, [32, 32]); this.T = 2; try { await this.r.compileAsync(this.szene, this.kam); } catch { /* dann beim Zeichnen */ } this.bild(0.01, { left: 0, top: 0, width: 64, height: 96 }); this.ende(); }
  ende() { welle.an.value = 0; this.r.shadowMap.enabled = false; papier(0); }
  // liefert true, wenn alles wieder als Blatt daliegt
  bild(dt, rect) {
    this.dreht = this.zurueck < 0 && this.T > 2.6; const T = this.T += dt, W = this.w, H = this.h, HIN = 2.5, STEHT = 4.5;
    if (T > STEHT && this.zurueck < 0) { if (this.zug) this.halt = 0; else this.halt += dt; if (this.halt > (this.beruehrt ? 3.2 : 1.7)) this.zurueck = 0; } if (this.zurueck >= 0) this.zurueck = Math.min(1, this.zurueck + dt / 1.75); const Z = weich(Math.max(0, this.zurueck)), rf = (t) => this.weit * (t <= 0 ? 0 : Math.pow(klemme(t / HIN), 1.25)) - (t <= 0 ? 200 : 0);
    const f = welle.front.value; f.x = rf(T); f.y = rf(T - 0.5); if (T > HIN + 0.6) f.x = f.y = 1e5; this.pu.wellenhub.value = 9 * weich(T / 0.5) * (1 - weich((T - HIN * 0.7) / (HIN * 0.4)));
    const auf = weich((T - 0.45) / 2.3) * (1 - Z), tau = klemme(NEIGUNG + this.orb[1], 0.25, 1.35) * auf, orb = (this.orb[0] + Math.sin(Math.max(0, T - 1) * 0.55) * 0.17) * auf, grad = misch(1.6, GRAD, auf);
    const D = H / 2 / Math.tan(grad * Math.PI / 360), c = this.kam; c.fov = grad; c.near = Math.max(20, D - 1800); c.far = D + 2600; c.position.set(0, 0, D); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const k0 = rect.width / BW, tief = BH * Math.cos(NEIGUNG), k1 = Math.min(H * 0.86 / (tief + 230), W * 0.95 / (BW * 1.27)), k = misch(k0, k1, auf), B = this.blatt; B.scale.setScalar(k); B.position.set(misch(rect.left + rect.width / 2 - W / 2, 0, auf), misch(H / 2 - rect.top - rect.height / 2, -H * 0.045, auf), 0); B.rotation.set(-tau, orb, 0); B.updateMatrix(); B.updateMatrixWorld(true);
    welle.zuBlatt.value.copy(B.matrixWorld).invert().multiply(c.matrixWorld); papier(1); this.szene.environmentIntensity = 0.45;
    const li = this.li; li.position.lerpVectors(LICHT1, LICHT0, auf).normalize().multiplyScalar(1600); const sh = this.schattenlicht.camera, w = BH * 0.62 * k; if (sh.right !== w) { Object.assign(sh, { left: -w, right: w, top: w, bottom: -w, near: 200, far: 3400 }); sh.updateProjectionMatrix(); } this.schattenlicht.normalBias = 0.6; this.papier.opacity = misch(0.2, 0.32, auf);
    for (const n of this.g) {
      if (n.start < 0 && Math.hypot(n.von[0] - this.P[0], n.von[1] + n.hoch * 0.45 - this.P[1]) < f.x) n.start = T; const t = n.start < 0 ? 0 : T - n.start, g = weich(t / 1.35), dicke = n.start < 0 ? 0.012 : misch(0.012, 1, g + Math.sin(klemme((t - 0.7) / 1.1) * Math.PI) * 0.05), s = weich(t / 1.5);
      const sx = misch(n.vs[0], n.u, s), sy = misch(n.vs[1], n.u, s), sz = n.u * dicke, hub = Math.sin(klemme(t / 2.1) * Math.PI) * 26 * g * (1 - Z); n.fuss.visible = f.x > Math.hypot(n.von[0] - this.P[0], n.von[1] - this.P[1]) - n.hoch - 260;
      n.fuss.position.set(misch(n.von[0], n.ziel[0], s), misch(n.von[1], n.ziel[1], s), 1 + n.ebene * 6 + hub); n.fuss.rotation.x = tau * weich((t - 0.12) / 1.6) * 0.97;
      n.flach.scale.set(sx, sy, sz); n.flach.position.set(n.mitte[0] * sx, n.mitte[1] * sy, n.mitte[2] * sz); const wende = Math.sin(klemme((t - 0.35) / 2.6) * Math.PI * 2) * 0.55 * (1 - Z) * n.richtung; n.dreh.rotation.set(n.nick, n.yaw + wende, 0);
      for (const m of n.maschen) m.castShadow = m.name !== 'print' && t > 0.15; n.fuss.updateMatrixWorld(true); rot.extractRotation(n.fuss.matrixWorld); m4.makeRotationFromEuler(n.dreh.rotation); n.nm.copy(c.matrixWorldInverse).multiply(rot).multiply(m4);
    }
    this.r.render(this.szene, c); return this.zurueck >= 1;
  }
}
