// Regie für ein erwachendes Gerät: legt die Leinwand genau über das alte Blatt, lässt die angetippte Zeichnung wachsen, macht das Modell drehbar und legt es wieder hin.
import * as THREE from 'three';
import * as B from './buehne.js';
import { Wachsen, ENDE } from './wachsen.js';
import { PLAN, SICHT } from './plan.js';

const bild = (src) => new Promise((ok, nein) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nein; i.src = src; }), klemme = (x, a, b) => Math.min(b, Math.max(a, x));
const pause = () => new Promise((f) => (window.requestIdleCallback ? requestIdleCallback(() => f(), { timeout: 120 }) : setTimeout(f, 24)));
const flaeche = (i, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(i, 0, 0, w, h); return [c, g]; };

export class Erwachen {
  constructor(scan, felder) { this.scan = scan; this.felder = felder; this.w = null; this.offen = null; this.karte = null; }
  // Welcher Strich gehört zu welchem Gerät? Wird auch zum Antippen gebraucht.
  lesen() { return this.gelesen ||= bild(this.felder).then((i) => { const [, g] = flaeche(i, i.width, i.height), d = g.getImageData(0, 0, i.width, i.height).data, k = { w: i.width, h: i.height, d: new Uint8Array(i.width * i.height) }; for (let n = 0; n < k.d.length; n++) k.d[n] = d[n * 4]; return (this.karte = k); }); }
  // Gerät, dessen Strich oder Name der Stelle am nächsten liegt; x, y auf dem Blatt
  treffer(x, y) {
    const K = this.karte; if (!K) return null; const mx = (x - SICHT[0]) / 2, my = (y - SICHT[1]) / 2, weit = 20; let best = 0, nah = weit * weit;
    for (let j = Math.max(0, Math.floor(my - weit)); j < Math.min(K.h, my + weit); j++) for (let i = Math.max(0, Math.floor(mx - weit)); i < Math.min(K.w, mx + weit); i++) { const n = K.d[j * K.w + i]; if (!n) continue; const q = (i + 0.5 - mx) ** 2 + (j + 0.5 - my) ** 2; if (q < nah) { nah = q; best = n; } }
    if (best) return best === 200 ? 'standzylinder' : PLAN[(best > 100 ? best - 100 : best) - 1].id;
    const f = PLAN.filter((e) => x > e.druck[0] && x < e.druck[2] && y > e.druck[1] && y < e.druck[3])[0]; return f ? f.id : null; // mitten in einer großen, leeren Form
  }
  grundlage() { return this.basis ||= (async () => { const [k, s] = await Promise.all([this.lesen(), bild(this.scan)]); if (!B.starten()) return false; const t = new THREE.CanvasTexture(flaeche(s, SICHT[2], SICHT[3])[0]); t.anisotropy = 4; this.w = new Wachsen(B.zeichner(), { scan: t, felder: k }); return true; })().catch((e) => { console.warn(e); return false; }); }
  // in Ruhe alles bauen, damit später nichts stockt
  vorbereiten() {
    return this.bereit ||= (async () => {
      await new Promise((f) => setTimeout(f, 250)); if (!(await this.grundlage())) return false; const frei = async () => { await pause(); while (this.offen) await new Promise((f) => setTimeout(f, 300)); };
      for (const e of PLAN) { await frei(); this.w.bauen(e.id); } await frei(); if (!B.leinwand.isConnected) await this.w.warm(); await frei(); await B.warm(['gasbrenner', 'erlenmeyer', 'gestell', 'schutzbrille', 'spritzflasche', 'thermometer', 'gaswaschflasche', 'reibschale']); return true;
    })().catch(() => false);
  }
  // knoten: das Blatt auf der Seite; hin: fertige Bedienelemente; frei(): Platz für das Gerät; false, wenn 3D nicht geht
  async los({ id, knoten, punkt, ort, frei, zuEnde }) {
    if (this.offen) return true; this.offen = { id, zu() {} }; if (!(await this.grundlage())) { this.offen = null; return false; }
    const w = this.w, cv = B.leinwand, html = document.documentElement, ruhig = B.ruhig(); ort.insertBefore(cv, ort.children[1]); document.body.append(ort); html.classList.add('fest'); cv.style.touchAction = 'none'; cv.setAttribute('aria-label', ort.dataset.name + ' als 3D-Modell. Mit den Pfeiltasten drehen.');
    let neu = true; const mass = () => { w.groesse(ort.clientWidth, ort.clientHeight, w.pr); w.frei = frei(); neu = true; }; w.pr = Math.min(devicePixelRatio || 1, 2); mass(); addEventListener('resize', mass);
    w.start(id, knoten.getBoundingClientRect(), punkt, frei()); if (ruhig) { w.T = ENDE; w.beruehrt = true; } let vy = 0, vn = 0, vorher = 0, zeit = 0, bilder = 0, weg = 0, weite = 0; const finger = new Map(), dreht = () => !w.zu && w.T > 1.7, dreh = (dy, dn) => { w.anfassen(); w.yaw += dy; w.nick = klemme(w.nick + dn, -1.35 - w.n.nick, 1.4 - w.n.nick); neu = true; };
    const zu = () => { if (w.zu) return; if (ruhig) w.T = 0; vy = vn = 0; w.schliessen(); ort.classList.remove('da'); neu = true; }; this.offen.zu = zu;
    ort.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; finger.set(e.pointerId, [e.clientX, e.clientY]); try { ort.setPointerCapture(e.pointerId); } catch { /* egal */ } vy = vn = weite = 0; if (finger.size === 1) weg = 0; });
    ort.addEventListener('pointermove', (e) => { const a = finger.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; finger.set(e.pointerId, [e.clientX, e.clientY]); weg += Math.abs(dx) + Math.abs(dy); if (!dreht()) return; if (finger.size === 1) { dreh(dx * 0.011, dy * 0.009); vy = dx * 0.004; vn = dy * 0.003; } else { weg = 99; const [p, q] = [...finger.values()], s = Math.hypot(p[0] - q[0], p[1] - q[1]); w.anfassen(); if (weite) w.zoom = klemme(w.zoom * s / weite, 0.6, 2.6); weite = s; neu = true; } });
    for (const n of ['pointerup', 'pointercancel']) ort.addEventListener(n, (e) => { if (!finger.delete(e.pointerId)) return; weite = 0; if (ruhig) vy = vn = 0; if (n === 'pointerup' && weg < 9 && dreht()) { const r = w.rand(), t = 26; if (e.clientX < r[0] - t || e.clientX > r[2] + t || e.clientY < r[1] - t || e.clientY > r[3] + t) zu(); } }); // Tipp neben das Gerät legt es wieder hin
    ort.addEventListener('wheel', (e) => { e.preventDefault(); if (!dreht()) return; w.anfassen(); w.zoom = klemme(w.zoom * Math.exp(-e.deltaY * 0.0015), 0.6, 2.6); neu = true; }, { passive: false });
    ort.addEventListener('keydown', (e) => { const p = { ArrowLeft: [-0.16, 0], ArrowRight: [0.16, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[e.key]; if (p && dreht()) { e.preventDefault(); e.stopPropagation(); dreh(...p); } else if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === cv ? ort.querySelector('button') : cv).focus(); } }, true);
    ort.querySelector('button').focus({ preventScroll: true });
    const schleife = (t) => {
      const roh = vorher ? t - vorher : 16; vorher = t; const dt = Math.min(0.05, roh / 1000);
      if (roh < 400 && w.T > 0.2 && (w.T < ENDE || w.zu)) { zeit += roh; if (++bilder === 14) { const m = zeit / bilder; zeit = bilder = 0; if (m > 30 && w.pr > 1) { w.pr = Math.max(1, w.pr * (m > 45 ? 0.6 : 0.75)); mass(); } } } // zu langsam: gröber zeichnen statt ruckeln
      if (vy || vn) { dreh(vy, vn); const f = Math.exp(-dt * 5); vy *= f; vn *= f; if (Math.abs(vy) + Math.abs(vn) < 1e-4) vy = vn = 0; }
      let fertig = false; if (neu || w.zu || w.T < ENDE || !w.beruehrt) { neu = false; try { fertig = w.bild(dt, knoten.getBoundingClientRect()); } catch (fehler) { console.warn(fehler); fertig = true; } }
      if (w.T > 0.05 && !fertig) knoten.style.visibility = 'hidden'; ort.classList.toggle('grund', w.T > 0.35); ort.classList.toggle('gedreht', w.beruehrt); if (!w.zu) ort.classList.toggle('da', w.T > 1.5);
      if (!fertig) return void requestAnimationFrame(schleife);
      knoten.style.visibility = ''; removeEventListener('resize', mass); requestAnimationFrame(() => { w.ende(); cv.remove(); ort.remove(); html.classList.remove('fest'); this.offen = null; zuEnde(); });
    };
    requestAnimationFrame(schleife); return true;
  }
}
