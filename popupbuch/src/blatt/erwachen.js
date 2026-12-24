// Regie für die Verwandlung: bereitet die Szene in kleinen Schritten vor, legt die Leinwand genau über das Blatt und räumt danach auf.
import * as THREE from 'three';
import * as B from './buehne.js';
import { Wachsen } from './wachsen.js';
import { blattSvg } from './blatt.js';

const lade = (src, w, h) => new Promise((ok, nein) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(i, 0, 0, w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; ok(t); }; i.onerror = nein; i.src = src; });
const pause = () => new Promise((f) => (window.requestIdleCallback ? requestIdleCallback(() => f(), { timeout: 120 }) : setTimeout(f, 24)));
export class Erwachen {
  constructor(scan, bilder) { this.scan = scan; this.bilder = bilder; this.w = null; this.laeuft = false; }
  vorbereiten() {
    return this.bereit ||= (async () => {
      await new Promise((f) => setTimeout(f, 250)); if (!B.starten()) return false;
      const [scan, text] = await Promise.all([lade(this.scan, 1130, 1686), lade('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(blattSvg(this.bilder, { nurText: true })), 1695, 2529)]);
      const w = new Wachsen(B.zeichner(), { scan, text }); while (w.schritt(this.bilder)) await pause(); await pause(); if (!B.leinwand.isConnected) await w.warm(); await pause(); await B.warm(['gasbrenner', 'erlenmeyer', 'gestell', 'schutzbrille', 'spritzflasche', 'thermometer', 'gaswaschflasche', 'reibschale']); this.w = w; return true;
    })().catch(() => false);
  }
  async los({ knoten, punkt, warten, beginnt, ablegen, weich, fertig }) {
    if (this.laeuft) return; const zuEnde = () => { this.laeuft = false; fertig(); }; this.laeuft = true;
    if (B.ruhig()) { weich(); setTimeout(zuEnde, 750); return; }
    if (!this.w) warten(); if (!(await this.vorbereiten())) { weich(); setTimeout(zuEnde, 750); return; }
    const w = this.w, cv = B.leinwand, ort = document.createElement('div'), html = document.documentElement; ort.className = 'wachs'; ort.innerHTML = '<div class="w-grund"></div><p class="w-hilfe">Ziehe mit dem Finger, um dich umzusehen</p>'; ort.insertBefore(cv, ort.lastChild); document.body.append(ort); html.classList.add('fest'); cv.style.touchAction = 'none'; cv.style.opacity = '1'; beginnt();
    const dpr = Math.min(devicePixelRatio || 1, 2), mass = () => w.groesse(ort.clientWidth, ort.clientHeight, w.pr); w.pr = dpr; mass(); addEventListener('resize', mass); let vorher = 0, zeit = 0, bilder = 0, abgelegt = false, finger = null, rect = knoten.getBoundingClientRect(); w.start(rect, punkt); w.beruehrt = false;
    let weg = 0; const ab = (e) => { finger = [e.clientX, e.clientY]; weg = 0; if (w.dreht) w.zug = 1; }, zieh = (e) => { if (!finger) return; weg += Math.abs(e.clientX - finger[0]) + Math.abs(e.clientY - finger[1]); if (w.dreht && weg > 8) { w.zug = 1; w.beruehrt = true; w.orb[0] = Math.min(0.9, Math.max(-0.9, w.orb[0] + (e.clientX - finger[0]) * 0.004)); w.orb[1] = Math.min(0.3, Math.max(-0.7, w.orb[1] + (finger[1] - e.clientY) * 0.003)); } finger = [e.clientX, e.clientY]; }, auf = (e) => { if (finger && e.type === 'pointerup' && weg <= 8 && w.dreht && w.T > 3.2) w.halt = 99; finger = null; w.zug = 0; }; // kurzer Tipp: weiter zum fertigen Blatt
    ort.addEventListener('pointerdown', ab); ort.addEventListener('pointermove', zieh); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) ort.addEventListener(n, auf);
    const schleife = (t) => {
      const roh = vorher ? t - vorher : 16; vorher = t; const dt = Math.min(0.055, roh / 1000); if (!abgelegt) { rect = knoten.getBoundingClientRect(); }
      if (w.T > 0.2 && roh < 400) { zeit += roh; if (++bilder === 14) { const m = zeit / bilder; zeit = bilder = 0; if (m > 30 && w.pr > 1) { w.pr = Math.max(1, w.pr * (m > 45 ? 0.6 : 0.75)); mass(); } } } // zu langsam: gröber zeichnen statt ruckeln
      let f = true; try { f = w.bild(dt, rect); } catch (fehler) { console.warn(fehler); } if (w.T > 0.05) knoten.style.visibility = 'hidden'; ort.classList.toggle('da', w.T > 0.3 && w.zurueck < 0.35); ort.classList.toggle('schau', w.dreht && w.T > 3.4 && !w.beruehrt);
      if (!f) return void requestAnimationFrame(schleife);
      abgelegt = true; ablegen(); cv.style.transition = 'opacity .35s'; requestAnimationFrame(() => { cv.style.opacity = '0'; }); setTimeout(() => { removeEventListener('resize', mass); w.ende(); cv.style.transition = cv.style.opacity = ''; B.weg(); ort.remove(); html.classList.remove('fest'); zuEnde(); }, 380);
    };
    requestAnimationFrame(schleife);
  }
}
