// Arbeitsblatt „Laborgeräte entdecken“: Aufbau, Aufgaben und Zustand. Läuft ohne Server; alles bleibt auf dem Gerät.
import { G, IDS } from '../kiste/texte.de.js';
import { svgOf } from '../kiste/geraete.js';
import { geraet } from './stoff.js';
import { PLAN, SICHT } from './plan.js';
import { EINFACH, LOESUNG, STATIONEN, WOZU } from './texte.js';
import * as B from './buehne.js';
import { Erwachen } from './erwachen.js';
import { ergebnisText, speichern, pdfBauen } from './ausgabe.js';
import BILDER from './bilder.json';
import A from './aufgaben.json';
import SCAN from './scan.webp';
import FELDER from './felder.png';

const $ = (s, w = document) => w.querySelector(s), app = $('#app');
function h(art, attr, ...kinder) {
  const e = document.createElement(art);
  for (const [k, v] of Object.entries(attr || {})) { if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...kinder.flat(9).filter((x) => x != null && x !== false)); return e;
}
const ZEICHEN = {
  dreh: '<path d="M4 12a8 8 0 0 1 13.7-5.6M20 12a8 8 0 0 1-13.7 5.6"/><path d="M18.5 2.8v4.4h-4.4M5.5 21.2v-4.4h4.4"/>', zu: '<path d="M6 6l12 12M18 6L6 18"/>', links: '<path d="M15 5l-7 7 7 7"/>', rechts: '<path d="M9 5l7 7-7 7"/>',
  schloss: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', haken: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', falsch: '<path d="M7 7l10 10M17 7L7 17"/>', uhr: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
};
const icon = (n) => h('span', { class: 'i', 'aria-hidden': 'true', html: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ZEICHEN[n]}</svg>` });
const knopf = (art, text, tun, attr = {}) => h('button', { type: 'button', class: 'k ' + art, onclick: tun, ...attr }, text);
const mischen = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const quelle = (id) => (BILDER.geraete[id] || BILDER.extra[id]).src, bild = (id, alt = '', klasse = '') => h('img', { src: quelle(id), alt, class: klasse, draggable: 'false', decoding: 'async' });
const nameVon = (id) => (WOZU[id] ? WOZU[id].name : G[id].name), wozuVon = (id) => (WOZU[id] || G[id]).wozu;

// ---------- Zustand ----------
const LS = { hol(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, setz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }, weg(k) { try { localStorage.removeItem(k); } catch { /* egal */ } } };
const SCHLUESSEL = { lernen: 'laborgeraete-ab:lernen', tafel: 'laborgeraete-ab:tafel' };
const leer = () => ({ v: 1, kuerzel: '', klasse: '', tab: 'uebersicht', gesehen: [], fertig: [], lese: { i: 0, ok: [], phase: 'lesen', bis: 0 }, zufall: {}, niveau: { 1: 'A', 2: 'A', 3: 'A' }, texte: {}, gesichert: {}, wahl: {}, quiz: { satz: '12', rest: [], id: '', runde: 1, richtig: [] }, zeichnung: { id: 'becherglas', phase: 'zeichnen', haken: [], fertig: [] }, domino: { liegt: [], rest: [], fehler: 0 } });
let rolle = '', S = leer();
const lehrkraft = () => rolle === 'tafel', sichern = () => { if (rolle) LS.setz(SCHLUESSEL[rolle], S); }, fertig = (k) => S.fertig.includes(k);
const offen = (tab) => lehrkraft() || (TABS[tab].braucht || []).every(fertig);
function erledigt(k) { if (!fertig(k)) { S.fertig.push(k); sichern(); fortschritt(); tabsMalen(); } }

const TABS = {
  lehrkraft: { name: 'Für die Lehrkraft', bau: () => lehrkraftSeite(), nur: 'tafel' },
  uebersicht: { name: 'Übersicht', bau: () => uebersicht() },
  lesepfad: { name: 'Lesepfad', bau: () => lesepfad(), deckt: ['M'] },
  einstieg: { name: 'Einstieg', bau: () => einstieg(), deckt: ['1', '2', '3'], braucht: ['M'], sperre: 'Schließe zuerst den Lesepfad ab.' },
  quiz: { name: 'Geräte-Quiz', bau: () => quiz(), deckt: ['Q'], braucht: ['1', '2', '3'], sperre: 'Bearbeite zuerst alle drei Aufgaben im Einstieg.' },
  zeichnen: { name: 'Zeichnen', bau: () => zeichnen(), deckt: ['Z'], braucht: ['Q'], sperre: 'Schließe zuerst das Geräte-Quiz ab.' },
  domino: { name: 'Domino', bau: () => domino(), deckt: ['D'], braucht: ['Z'], sperre: 'Schließe zuerst das Zeichnen ab.' },
  speichern: { name: 'Speichern', bau: () => speicherSeite(), nur: 'lernen' },
};
const tabListe = () => Object.keys(TABS).filter((t) => !TABS[t].nur || TABS[t].nur === rolle);

// ---------- Rahmen: Kopf, Reiter, Meldungen ----------
let haupt, reiter, balken, melder = $('#melder'), melderZeit = 0, uhr = 0;
function meldung(text) { melder.textContent = text; melder.classList.add('da'); clearTimeout(melderZeit); melderZeit = setTimeout(() => melder.classList.remove('da'), 3600); }
function rahmen() {
  reiter = h('nav', { class: 'reiter', 'aria-label': 'Bereiche' }); haupt = h('main', { id: 'inhalt', tabindex: '-1' }); balken = h('div', { class: 'fortschritt' });
  app.replaceChildren(h('header', { class: 'kopf' }, h('img', { class: 'logo', src: LOGO.gsm, alt: 'Gesamtschule Meiderich', width: '119', height: '50' }), h('div', { class: 'kopftext' }, h('h1', null, 'Laborgeräte entdecken'), h('p', null, lehrkraft() ? 'Ansicht für Lehrkraft und Smartboard' : 'Dein erster Rundgang durch den Chemieraum')),
    knopf('kopfknopf', lehrkraft() ? 'Schüleransicht' : 'Für Lehrkräfte', () => gehe(lehrkraft() ? 'lernen' : 'tafel'), { 'data-rolle': 'wechsel' }), h('img', { class: 'logo wk', src: LOGO.wk, alt: 'WK', width: '58', height: '50' })), balken, reiter, haupt);
  tabsMalen(); fortschritt();
}
function fortschritt() { if (!balken) return; const n = S.fertig.length; balken.hidden = lehrkraft(); balken.replaceChildren(h('strong', null, `${n} von 7 Lernstationen`), h('div', { class: 'spur', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '7', 'aria-valuenow': String(n), 'aria-label': 'Lernfortschritt' }, h('span', { style: `width:${n / 7 * 100}%` }))); }
function tabsMalen() {
  if (!reiter) return; const da = reiter.scrollLeft;
  reiter.replaceChildren(...tabListe().map((t) => { const auf = offen(t), d = TABS[t].deckt, ok = d && d.every(fertig) && !lehrkraft(); return h('button', { type: 'button', class: 'tab' + (S.tab === t ? ' an' : '') + (auf ? '' : ' zu'), 'data-tab': t, 'aria-current': S.tab === t ? 'page' : null, 'aria-disabled': auf ? null : 'true', onclick: () => zeigeTab(t) }, ok && icon('haken'), !auf && icon('schloss'), TABS[t].name); }));
  reiter.scrollLeft = da; const an = $('.an', reiter); if (an) { const a = an.offsetLeft - 16, b = an.offsetLeft + an.offsetWidth + 16 - reiter.clientWidth; if (reiter.scrollLeft > a) reiter.scrollLeft = a; else if (reiter.scrollLeft < b) reiter.scrollLeft = b; }
}
let platz = null; // wohin die 3D-Bühne gehört, wenn keine große Ansicht offen ist
function zeigeTab(t, ruhigBleiben) {
  if (!offen(t)) return meldung(TABS[t].sperre); S.tab = t; sichern(); platz = null; clearInterval(uhr); B.weg(); haupt.replaceChildren(...[TABS[t].bau()].flat()); tabsMalen(); buehneHin();
  if (!ruhigBleiben) scrollTo({ top: Math.min(scrollY, haupt.offsetTop - reiter.offsetHeight - 18), behavior: 'instant' });
}
const neu = () => { const y = scrollY; zeigeTab(S.tab, true); scrollTo({ top: y, behavior: 'instant' }); };
function buehneHin() { if (platz && platz.host.isConnected) { if (!B.zeigen(platz.host, platz.id, { sicht: platz.sicht })) platz.host.replaceChildren(bild(platz.id, 'Laborgerät', 'ersatz')); } else B.weg(); }
const weiter = (t, text) => !lehrkraft() && knopf('haupt weit', [text, icon('rechts')], () => zeigeTab(t), { 'data-weiter': t });
const kopfzeile = (titel, ...text) => h('div', { class: 'abschnitt' }, h('h2', null, titel), ...text.map((t) => h('p', null, t)));
const rueckmeldung = (art, ...inhalt) => h('div', { class: 'antwort ' + art, role: 'status' }, icon(art === 'ok' ? 'haken' : art === 'nein' ? 'falsch' : 'uhr'), h('div', null, ...inhalt));
const drehKnopf = (id, text = 'In 3D ansehen') => knopf('neben', [icon('dreh'), text], (e) => lupe(id, e.currentTarget.closest('.antwort, figure')?.querySelector('img') || null), { 'data-lupe': id });

// ---------- Große 3D-Ansicht ----------
let lup = null;
function lupe(id, ab) {
  const zurueckZu = document.activeElement, buehne = h('div', { class: 'l-buehne' }), name = h('h2', { id: 'l-name' }), wozu = h('p'), kenn = h('p', { class: 'kenn' });
  const e = h('div', { class: 'lupe', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'l-name' }, h('div', { class: 'l-grund' }), buehne, h('div', { class: 'l-text' }, name, wozu, kenn),
    knopf('rund l-zu', icon('zu'), () => zu(), { 'aria-label': 'Schließen' }), knopf('rund l-vor', icon('links'), () => schritt(-1), { 'aria-label': 'Voriges Gerät' }), knopf('rund l-nach', icon('rechts'), () => schritt(1), { 'aria-label': 'Nächstes Gerät' }), h('p', { class: 'l-hilfe' }, 'Ziehen zum Drehen'));
  const text = $('.l-text', e); let versteckt = null;
  const frei = () => { const w = innerWidth, hh = innerHeight, t = text.getBoundingClientRect(), quer = t.top < hh * 0.5; return quer ? [70, 70, t.left - 110, hh - 130] : [62, 70, w - 124, t.top - 104]; };
  const start = (img) => { if (!img || !img.isConnected) return null; const b = img.getBoundingClientRect(), v = BILDER.geraete[lup.id]; if (!v || b.width < 4 || b.bottom < 0 || b.top > innerHeight) return null; const p = PLAN.find((x) => x.id === lup.id), k = Math.min(b.width / v.w, b.height / v.h); return { x: b.left + b.width / 2, y: b.top + b.height / 2, u: v.u * k, sicht: [p.sicht?.[0] || 0, p.sicht?.[1] ?? 0.18] }; };
  const zeigImg = () => { if (versteckt) versteckt.style.opacity = ''; versteckt = null; };
  const setzen = (neuId, img) => {
    lup.id = neuId; name.textContent = nameVon(neuId); wozu.textContent = wozuVon(neuId); kenn.textContent = G[neuId] ? 'Daran erkennst du es: ' + G[neuId].kennzeichen + '.' : ''; const nav = !!G[neuId]; for (const k of ['.l-vor', '.l-nach']) $(k, e).hidden = !nav;
    if (G[neuId] && !S.gesehen.includes(neuId)) { S.gesehen.push(neuId); sichern(); gesehenMalen(); }
    const von = start(img); if (!B.zeigen(buehne, neuId, { voll: true, frei, von, sicht: [-0.5], name: nameVon(neuId) + ' als 3D-Modell. Mit den Pfeiltasten drehen.' })) buehne.replaceChildren(bild(neuId, nameVon(neuId), 'ersatz')); if (von && !B.ruhig()) { versteckt = img; img.style.opacity = '0'; }
  };
  const schritt = (r) => { zeigImg(); const i = PLAN.findIndex((x) => x.id === lup.id), n = PLAN[(i + r + PLAN.length) % PLAN.length].id; ab = null; setzen(n, null); };
  let geht = false;
  const zu = () => {
    if (geht) return; geht = true; const ziel = start(ab); e.classList.remove('da');
    const ende = () => { zeigImg(); lup = null; document.documentElement.classList.remove('fest'); buehneHin(); e.remove(); if (zurueckZu && zurueckZu.isConnected) zurueckZu.focus({ preventScroll: true }); };
    if (ziel && G[lup.id]) B.zurueck(ziel, ende); else setTimeout(ende, B.ruhig() ? 0 : 220);
  };
  lup = { id, zu, schritt }; document.body.append(e); document.documentElement.classList.add('fest'); setzen(id, ab); requestAnimationFrame(() => e.classList.add('da')); $('.l-zu', e).focus({ preventScroll: true });
}
addEventListener('keydown', (e) => {
  if (dlg && e.key === 'Escape') return dlg.zu(); if (erwachen.offen && e.key === 'Escape') return erwachen.offen.zu(); if (!lup) return;
  if (e.key === 'Escape') lup.zu(); else if (e.key === 'ArrowLeft' && !e.target.closest('canvas')) lup.schritt(-1); else if (e.key === 'ArrowRight' && !e.target.closest('canvas')) lup.schritt(1);
  else if (e.key === 'Tab') { const l = [...document.querySelectorAll('.lupe button:not([hidden]), .lupe canvas')], i = l.indexOf(document.activeElement); e.preventDefault(); l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus(); }
});
let dlg = null;
function dialog(titel, inhalt, knoepfe = [], gross) {
  const vorher = document.activeElement, zu = () => { e.remove(); dlg = null; document.documentElement.classList.remove('fest'); if (vorher && vorher.isConnected) vorher.focus({ preventScroll: true }); }, e = h('div', { class: 'dialog' + (gross ? ' gross' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': titel, onclick: (x) => { if (x.target === e) zu(); } }, h('div', { class: 'dkarte' }, h('h2', null, titel), inhalt, h('div', { class: 'reihe' }, ...knoepfe.map(([t, art, f]) => knopf(art, t, () => { zu(); f(); })), knopf('neben', knoepfe.length ? 'Abbrechen' : 'Schließen', zu))));
  dlg = { zu }; document.body.append(e); document.documentElement.classList.add('fest'); $('button', e).focus();
}

// ---------- Übersicht: das alte A4-Blatt ----------
// Es bleibt gedruckt. Nur das angetippte Gerät wächst heraus und legt sich beim Schließen wieder hin.
const erwachen = new Erwachen(SCAN, FELDER), [SX, SY, SB, SH] = SICHT;
const gesehenText = () => (S.gesehen.length >= IDS.length ? 'Alle 46 Geräte angesehen.' : `${S.gesehen.length} von 46 Geräten angesehen`);
function gesehenMalen() { const e = $('#gesehen'); if (e) e.textContent = gesehenText(); }
const griffe = PLAN.map((p) => { const [l, o, r, u] = p.druck, w = Math.max(r - l, 56), hh = Math.max(u - o, 56); return `<g class="g" role="button" tabindex="0" data-id="${p.id}" aria-label="${G[p.id].name.replace(/\u00AD/g, '')}: in 3D ansehen"><rect class="griff" x="${(l + r - w) / 2 - 5}" y="${(o + u - hh) / 2 - 5}" width="${w + 10}" height="${hh + 10}" rx="9"/></g>`; }).join('');
function altesBlatt() {
  const svg = h('div', { class: 'griffe', html: `<svg viewBox="${SICHT.join(' ')}" width="${SB}" height="${SH}" role="group" aria-label="Arbeitsblatt Laborgeräte mit 46 Zeichnungen">${griffe}</svg>` }), blatt = h('div', { class: 'papier' }, h('img', { src: SCAN, alt: '', width: String(SB), height: String(SH), draggable: 'false' }), svg);
  svg.addEventListener('click', (e) => { const r = blatt.getBoundingClientRect(), g = e.target.closest('.g'), id = erwachen.karte && (e.clientX || e.clientY) ? erwachen.treffer(SX + (e.clientX - r.left) / r.width * SB, SY + (e.clientY - r.top) / r.height * SH) : g && g.dataset.id; if (id) wecken(id, blatt, [e.clientX, e.clientY]); });
  svg.addEventListener('keydown', (e) => { const g = e.target.closest('.g'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); wecken(g.dataset.id, blatt); } });
  return blatt;
}
async function wecken(id, blatt, punkt) {
  if (erwachen.offen || lup) return; const zurueckZu = document.activeElement, p = PLAN.find((x) => x.id === id); let b = blatt.getBoundingClientRect(), roll = null; const k = b.width / SB, oben = b.top + (p.druck[1] - SY) * k, unten = b.top + (p.druck[3] - SY) * k;
  if (!punkt && (oben < 0 || unten > innerHeight)) { roll = scrollY; scrollTo({ top: roll + (oben + unten) / 2 - innerHeight / 2, behavior: 'instant' }); b = blatt.getBoundingClientRect(); } // aus der Liste: erst die Zeichnung auf dem Blatt zeigen
  const name = nameVon(id).replace(/\u00AD/g, '');
  if (!S.gesehen.includes(id)) { S.gesehen.push(id); sichern(); gesehenMalen(); } const pille = $('.pille'); if (pille) pille.remove();
  const karte = h('div', { class: 'w-karte' }, h('h2', { id: 'w-name' }, name), h('p', null, wozuVon(id)), h('p', { class: 'kenn' }, 'Daran erkennst du es: ' + G[id].kennzeichen + '.')), ort = h('div', { class: 'wachs', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'w-name', 'data-name': name }, h('div', { class: 'w-grund' }), karte, h('p', { class: 'w-hilfe' }, 'Ziehen zum Drehen'), knopf('rund w-zu', icon('zu'), () => erwachen.offen?.zu(), { 'aria-label': 'Zurück aufs Blatt legen' }));
  const frei = () => { const w = ort.clientWidth, hh = ort.clientHeight, t = karte.getBoundingClientRect(); return t.left > w * 0.45 ? [36, 74, t.left - 80, hh - 128] : [28, 78, w - 56, t.top - 118]; };
  const da = await erwachen.los({ id, knoten: blatt, punkt: punkt && punkt[0] ? punkt : [b.left + ((p.druck[0] + p.druck[2]) / 2 - SX) * k, b.top + ((p.druck[1] + p.druck[3]) / 2 - SY) * k], ort, frei, zuEnde: () => { if (roll !== null) scrollTo({ top: roll, behavior: 'instant' }); if (zurueckZu && zurueckZu.isConnected) zurueckZu.focus({ preventScroll: true }); } });
  if (!da) { if (roll !== null) scrollTo({ top: roll, behavior: 'instant' }); lupe(id, null); }
}
// Handy: Ausschnitte in der Liste von Strichen und Namen der Nachbarn befreien
async function putzen(raster) {
  if (!matchMedia('(max-width: 639px)').matches) return; const [K, img] = await Promise.all([erwachen.lesen(), new Promise((ok, nein) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nein; i.src = SCAN; })]);
  PLAN.forEach((p, n) => { const e = $(`[data-id="${p.id}"] .aus`, raster), [l, o, r, u] = p.druck, w = r - l + 8, hh = u - o + 8, c = document.createElement('canvas'); c.width = w; c.height = hh; const q = c.getContext('2d'); q.drawImage(img, SX - l + 4, SY - o + 4, SB, SH); const d = q.getImageData(0, 0, w, hh); for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const f = K.d[Math.min(K.h - 1, (y + o - 4 - SY) >> 1) * K.w + ((x + l - 4 - SX) >> 1)]; if (f !== n + 1) d.data.fill(255, (y * w + x) * 4, (y * w + x) * 4 + 4); } q.putImageData(d, 0, 0); c.style.width = e.style.width; e.replaceWith(c); });
}
function uebersicht() {
  const raster = h('div', { class: 'raster', style: `--scan:url(${SCAN})` }, PLAN.map((p) => { const [l, o, r, u] = p.druck, k = Math.min(86 / (r - l), 96 / (u - o)); return h('button', { type: 'button', 'data-id': p.id, onclick: () => wecken(p.id, $('.papier')) }, h('span', { class: 'rb' }, h('span', { class: 'aus', style: `width:${((r - l) * k).toFixed(1)}px;height:${((u - o) * k).toFixed(1)}px;background-size:${(SB * k).toFixed(1)}px;background-position:${((SX - l) * k).toFixed(1)}px ${((SY - o) * k).toFixed(1)}px` })), G[p.id].name); }));
  putzen(raster).catch(() => {}); return [h('div', { class: 'abschnitt zweispaltig' }, h('div', null, h('h2', null, 'Dein Arbeitsblatt'), h('p', null, 'Tippe auf ein Gerät. Es wächst aus dem Blatt und du kannst es drehen.')), h('p', { id: 'gesehen', class: 'zahl', 'aria-live': 'polite' }, gesehenText())), h('div', { class: 'blattort' }, altesBlatt(), !S.gesehen.length && h('p', { class: 'pille' }, 'Tippe auf ein Gerät')), raster, h('div', { class: 'reihe mitte' }, !fertig('M') && weiter('lesepfad', 'Weiter zum Lesepfad'))];
}
// Abbildung, die sich antippen und drehen lässt
const figur = (b, dreh = true) => (b.id === 'gruppe' ? h('figure', { class: 'gruppe' }, bild('gruppe', b.alt), h('figcaption', null, b.unter)) : h('figure', null, h('button', { type: 'button', class: 'figknopf', 'aria-label': `${nameVon(b.id)}: in 3D ansehen`, 'data-lupe': b.id, onclick: (e) => dreh && lupe(b.id, $('img', e.currentTarget)) }, bild(b.id), icon('dreh')), h('figcaption', null, b.unter, b.klein && h('span', null, b.klein))));

// ---------- Lesepfad ----------
function lesepfad() {
  const L = S.lese, n = A.lesepfad.length, alle = L.ok.length === n, i = L.i, experte = L.text === 'experte', reihe = experte ? A.lesepfad : A.lesepfad.map((x, k) => ({ ...x, ...EINFACH[k] })), a = reihe[i], frei = lehrkraft() || alle, geh = (k) => { Object.assign(L, { i: k, phase: 'lesen', bis: 0 }); sichern(); zeigeTab('lesepfad', true); $('.lese').scrollIntoView({ block: 'start', behavior: 'instant' }); };
  if (L.phase === 'nochmal' && Date.now() >= L.bis) L.phase = 'lesen';
  const punkte = h('div', { class: 'punkte' }, h('strong', null, `Abschnitt ${i + 1} von ${n}`), h('div', null, reihe.map((x, k) => h('button', { type: 'button', class: (k === i ? 'an ' : '') + (L.ok.includes(k) ? 'ok' : ''), disabled: !frei && !L.ok.includes(k) && k !== i && k !== L.ok.length, 'aria-label': `Abschnitt ${k + 1}: ${x.titel}`, 'aria-current': k === i ? 'step' : null, onclick: () => geh(k) }, String(k + 1)))));
  // zwei Fassungen: einfacher Text als Voreinstellung, Expertentext für alle, die mehr wollen
  const stufe = (k, t) => h('button', { type: 'button', class: (k === 'experte') === experte ? 'an' : '', 'data-text': k, 'aria-pressed': String((k === 'experte') === experte), onclick: () => { if ((k === 'experte') === experte) return; L.text = k; L.reihe = null; sichern(); neu(); $(`[data-text="${k}"]`).focus({ preventScroll: true }); } }, t);
  const wahl = h('div', { class: 'textwahl' }, h('div', { class: 'stufen', role: 'group', 'aria-label': 'Textfassung' }, stufe('einfach', 'Einfacher Text'), stufe('experte', 'Expertentext')));
  const fuss = h('div', { class: 'lfuss' }), frage = h('section', { class: 'frage', 'aria-label': 'Verständnisfrage' });
  const malen = () => {
    clearInterval(uhr); frage.replaceChildren(); fuss.replaceChildren(); const bestanden = L.ok.includes(i);
    if (L.phase === 'frage' || L.phase === 'richtig' || lehrkraft()) {
      const opt = L.reihe && L.reihe[0] === i ? L.reihe[1] : (L.reihe = [i, mischen(a.options)])[1], zeig = L.phase === 'richtig' || lehrkraft();
      frage.append(h('h3', null, a.question), h('div', { class: 'wahl' }, opt.map((o) => knopf('opt' + (zeig && o === a.correct ? ' richtig' : ''), o, () => antwort(o), { disabled: zeig }))));
      if (L.phase === 'richtig' && !lehrkraft()) frage.append(rueckmeldung('ok', h('p', null, L.ok.length === n ? 'Alle Fragen sind richtig. Der Einstieg ist jetzt frei.' : 'Richtig! Du kannst jetzt zum nächsten Abschnitt wechseln.')));
    }
    if (lehrkraft()) return void fuss.append(i > 0 && knopf('neben', 'Voriger Abschnitt', () => geh(i - 1)) || '', i < n - 1 ? knopf('haupt', 'Nächsten Abschnitt öffnen', () => geh(i + 1)) : '');
    if (L.phase === 'nochmal') {
      const zeit = h('strong', { 'aria-label': 'Verbleibende Lesezeit' }), tick = () => { const s = Math.max(0, Math.ceil((L.bis - Date.now()) / 1000)); zeit.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (!s) { L.phase = 'lesen'; sichern(); malen(); } };
      fuss.append(rueckmeldung('warte', h('p', null, 'Noch nicht richtig. Lies den Abschnitt noch einmal in Ruhe. ', zeit))); tick(); uhr = setInterval(tick, 500); return;
    }
    if (L.phase === 'lesen') fuss.append(bestanden && i < n - 1 ? knopf('haupt', 'Nächsten Abschnitt öffnen', () => geh(i + 1)) : bestanden ? '' : knopf('haupt', 'Frage zu diesem Abschnitt', () => { L.phase = 'frage'; sichern(); malen(); frage.scrollIntoView({ block: 'nearest', behavior: B.ruhig() ? 'instant' : 'smooth' }); }, { id: 'zur-frage' }));
    if (L.phase === 'richtig' && i < n - 1) fuss.append(knopf('haupt', 'Nächsten Abschnitt öffnen', () => geh(i + 1), { id: 'naechster' }));
    if (alle || L.ok.length === n) fuss.append(weiter('einstieg', 'Weiter zum Einstieg') || '');
  };
  const antwort = (o) => { if (L.phase !== 'frage') return; const ok = o === a.correct; if (ok) { if (!L.ok.includes(i)) L.ok.push(i); L.phase = 'richtig'; if (L.ok.length === n) erledigt('M'); } else { L.phase = 'nochmal'; L.bis = Date.now() + a.rereadSeconds * 1000; L.reihe = null; } sichern(); malen(); if (!ok) $('.lese').scrollIntoView({ block: 'start', behavior: B.ruhig() ? 'instant' : 'smooth' }); };
  malen(); L.start = 1;
  return [kopfzeile('Die Stoffe hinter den Laborgeräten', 'Warum ist ein Reagenzglas aus Glas, aber ein Stativ aus Metall? Lies die sechs Abschnitte. Nach jedem Abschnitt kommt eine Frage.'),
    h('article', { class: 'karte lese' }, punkte, wahl, h('div', { class: 'lspalten' + (a.bilder[0].id === 'gruppe' ? ' breit' : '') }, h('div', { class: 'ltext' }, h('p', { class: 'kapitel' }, a.kapitel), h('h3', null, a.titel), a.text.map((t) => (Array.isArray(t) ? h('ul', null, t.map((x) => h('li', { html: x }))) : h('p', { html: t }))), !experte && h('p', { class: 'merke' }, h('strong', null, 'Merke: '), a.merke)), h('div', { class: 'galerie' }, a.bilder.map((b) => figur(b)))), frage, fuss)];
}

// ---------- Einstieg: drei Aufgaben in A, B, C ----------
const NIVEAU = [['A', 'Basis'], ['B', 'Standard'], ['C', 'Experte']];
function aufgabe(nr, rubrik, titel, inhalte) {
  const feld = h('div', { class: 'afeld' }), wahl = h('div', { class: 'stufen', role: 'group', 'aria-label': `Niveau Aufgabe ${nr}` }), haken = h('span', { class: 'fertig' });
  const malen = () => { const n = S.niveau[nr]; wahl.replaceChildren(...NIVEAU.map(([k, t]) => h('button', { type: 'button', class: 'st-' + k + (k === n ? ' an' : ''), 'aria-pressed': String(k === n), onclick: () => { S.niveau[nr] = k; sichern(); malen(); } }, h('b', null, k), ' ' + t))); feld.replaceChildren(...[inhalte[n](() => stand(), malen)].flat().filter(Boolean)); stand(); };
  const stand = () => { haken.replaceChildren(...(fertig(String(nr)) && !lehrkraft() ? [icon('haken'), 'geschafft'] : [])); const w = $('#nach-einstieg'); if (w) w.hidden = !['1', '2', '3'].every(fertig); };
  malen(); return h('article', { class: 'karte aufgabe', 'data-aufgabe': nr }, h('header', null, h('span', { class: 'nr' }, String(nr)), h('div', null, h('p', { class: 'rubrik' }, rubrik), h('h3', null, titel)), haken, wahl), feld);
}
const loesungsKasten = (key) => h('div', { class: 'beispiel' }, h('strong', null, 'Beispiel zum Vergleichen'), LOESUNG[key].map((t) => h('p', null, t)));
function textAufgabe(nr, stufe, frage, platzhalter, bilder = []) {
  const key = nr + stufe; return (geschafft) => {
    const aus = h('div'), feld = h('textarea', { rows: '5', placeholder: platzhalter, 'aria-label': 'Deine Antwort', oninput: () => { S.texte[key] = feld.value; sichern(); } }); feld.value = S.texte[key] || '';
    const zeig = () => { if (S.gesichert[key]) aus.replaceChildren(rueckmeldung('ok', h('p', null, 'Antwort gespeichert. Vergleiche sie mit dem Beispiel und ergänze, was dir fehlt.')), loesungsKasten(key)); else if (lehrkraft()) aus.replaceChildren(knopf('neben', 'Beispiellösung zeigen', () => aus.replaceChildren(loesungsKasten(key)))); };
    zeig(); return [h('p', { class: 'auftrag', html: frage }), bilder.length > 0 && h('div', { class: 'galerie klein' }, bilder.map((b) => figur(b))), feld, h('div', { class: 'reihe' }, knopf('haupt', 'Antwort speichern', () => { if (feld.value.trim().length < 20) return void aus.replaceChildren(rueckmeldung('nein', h('p', null, 'Schreibe zuerst mindestens einen vollständigen Satz.'))); S.texte[key] = feld.value; S.gesichert[key] = true; erledigt(String(nr)); sichern(); zeig(); geschafft(); })), aus];
  };
}
function zufallsAufgabe(nr) {
  return (geschafft) => {
    const pool = A.fragen[nr], Z = S.zufall[nr] ||= { id: '', gesehen: [], richtig: [], wahl: '', fehl: 0, stand: '' }, ort = h('div');
    const naechste = () => { let l = pool.filter((f) => !Z.gesehen.includes(f.id)); if (!l.length) { l = pool.filter((f) => f.id !== Z.id); Z.gesehen = []; meldung('Alle Gerätefragen waren einmal dran. Die Runde wird neu gemischt.'); } const f = l[Math.floor(Math.random() * l.length)]; Object.assign(Z, { id: f.id, wahl: '', fehl: 0, stand: '', reihe: mischen(f.options.map((o) => o[0])) }); Z.gesehen.push(f.id); sichern(); };
    if (!pool.some((f) => f.id === Z.id) || !Z.reihe) naechste();
    const malen = () => {
      const f = pool.find((x) => x.id === Z.id), id = Object.fromEntries(f.options), zu = Z.stand === 'ok' || Z.stand === 'loesung', aus = h('div');
      const pruefen = knopf('haupt', 'Antwort prüfen', () => { if (!Z.wahl) return void aus.replaceChildren(rueckmeldung('nein', h('p', null, 'Bitte tippe zuerst eine Antwort an.'))); if (Z.wahl === f.correct) { Z.stand = 'ok'; if (!Z.richtig.includes(f.id)) Z.richtig.push(f.id); erledigt(String(nr)); } else { Z.fehl++; Z.stand = Z.fehl > 1 ? 'loesung' : 'nein'; } sichern(); malen(); geschafft(); });
      const weiterK = knopf(zu ? 'haupt' : 'neben', 'Weitere Zufallsfrage', () => { naechste(); malen(); });
      ort.replaceChildren(h('p', { class: 'auftrag' }, f.prompt), h('div', { class: 'gwahl' }, Z.reihe.map((o) => h('button', { type: 'button', class: 'gopt' + (o === Z.wahl ? ' gewaehlt' : '') + (zu && o === f.correct ? ' richtig' : '') + ((Z.stand === 'nein' || zu) && o === Z.wahl && o !== f.correct ? ' falsch' : ''), 'aria-pressed': String(o === Z.wahl), disabled: zu, 'data-o': o, onclick: () => { Z.wahl = o; if (Z.stand === 'nein') Z.stand = ''; sichern(); malen(); $(`[data-o="${o}"]`, ort).focus({ preventScroll: true }); } }, h('span', { class: 'gb' }, bild(id[o])), o))), aus,
        h('div', { class: 'reihe' }, !zu && pruefen, weiterK, lehrkraft() && !zu && knopf('neben', 'Lösung zeigen', () => { Z.stand = 'loesung'; malen(); }), h('span', { class: 'zahl' }, `Frage ${Z.gesehen.length} von ${pool.length}, ${Z.richtig.length} richtig`)));
      if (Z.stand === 'nein') aus.append(rueckmeldung('nein', h('p', null, 'Deine Antwort war noch nicht richtig. Nutze die Geräteübersicht und versuche es erneut.')));
      if (zu) aus.append(rueckmeldung(Z.stand === 'ok' ? 'ok' : 'warte', h('p', null, h('b', null, Z.stand === 'ok' ? 'Deine Antwort war richtig! ' : `Richtig ist: ${f.correct}. `), wozuVon(id[f.correct])), drehKnopf(id[f.correct])));
    };
    malen(); return ort;
  };
}
const ZUORDNEN = [['reagenzglas', 'Reagenzglas', ['genau 100 ml messen', 'kleine Stoffmengen untersuchen', 'Augen schützen'], 1], ['messzylinder', 'Messzylinder', ['Feststoffe zerreiben', 'Gefäß festhalten', 'Flüssigkeitsvolumen messen'], 2], ['reibschale', 'Mörser', ['Feststoffe zerreiben', 'Flüssigkeit verspritzen', 'Gas erhitzen'], 0]];
function zuordnen(geschafft) {
  const ort = h('div'); const malen = (gezeigt) => {
    const W = S.wahl, geprueft = W.geprueft, alle = ZUORDNEN.every(([id, , o, k]) => W[id] === o[k]);
    ort.replaceChildren(h('p', { class: 'auftrag' }, 'Wähle zu jedem Gerät die passende Aufgabe.'), h('div', { class: 'zuord' }, ZUORDNEN.map(([id, name, o, k]) => { const ok = geprueft && W[id] === o[k], s = h('select', { 'aria-label': `Aufgabe von ${name}`, onchange: () => { W[id] = s.value; W.geprueft = false; sichern(); malen(); } }, h('option', { value: '' }, 'Aufgabe wählen'), o.map((t) => h('option', { value: t }, t))); s.value = W[id] || ''; return h('div', { class: 'zkarte' + (geprueft ? (ok ? ' richtig' : ' falsch') : '') }, figur({ id, unter: name }), s); })),
      geprueft && rueckmeldung(alle ? 'ok' : 'nein', h('p', null, alle ? 'Alles richtig zugeordnet!' : W.fehl > 1 ? 'Noch nicht alles richtig. Du kannst dir die Lösung zeigen lassen.' : 'Noch nicht alles richtig. Rot markierte Geräte passen noch nicht. Schau in der Übersicht nach.')) || '',
      h('div', { class: 'reihe' }, !(geprueft && alle) && knopf('haupt', 'Antwort prüfen', () => { if (ZUORDNEN.some(([id]) => !W[id])) return meldung('Wähle erst bei allen drei Geräten eine Aufgabe.'); W.geprueft = true; if (ZUORDNEN.every(([id, , o, k]) => W[id] === o[k])) erledigt('2'); else W.fehl = (W.fehl || 0) + 1; sichern(); malen(); geschafft(); }), !(geprueft && alle) && (W.fehl > 1 || lehrkraft()) && knopf('neben', 'Lösung übernehmen', () => { for (const [id, , o, k] of ZUORDNEN) W[id] = o[k]; W.geprueft = true; W.hilfe = true; erledigt('2'); sichern(); malen(); geschafft(); })));
  }; malen(); return ort;
}
function einstieg() {
  const familie = [['becherglas', 'Aufbewahren', 'Becherglas'], ['messzylinder', 'Messen', 'Messzylinder'], ['gasbrenner', 'Erhitzen', 'Gasbrenner'], ['reibschale', 'Zerkleinern', 'Mörser'], ['stativ', 'Halten', 'Stativ']];
  return [h('section', { class: 'held' }, h('div', null, h('h2', null, 'Warum gibt es so viele Laborgeräte?'), h('p', null, 'Im Chemielabor hat jedes Gerät eine bestimmte Aufgabe. Manche Geräte halten Stoffe fest, andere messen, erhitzen, trennen oder schützen. Ein passendes Gerät macht einen Versuch sicherer und genauer.')), bild('gruppe', 'Dreifuß mit Gasbrenner, Erlenmeyerkolben, Messzylinder, Reagenzglasgestell, Schutzbrille und Reibschale')),
    h('div', { class: 'galerie fuenf' }, familie.map(([id, unter, klein]) => figur({ id, unter, klein }))),
    aufgabe(1, 'Sicher starten', 'Schützen, halten oder messen?', { A: zufallsAufgabe(1), B: textAufgabe(1, 'B', 'Nenne je ein Gerät zum <strong>Schützen</strong>, <strong>Messen</strong> und <strong>Erhitzen</strong>.', 'Schützen: …\nMessen: …\nErhitzen: …'), C: textAufgabe(1, 'C', 'Erkläre, warum ein Becherglas trotz Skala nicht für eine genaue Volumenmessung geeignet ist.', 'Ein Becherglas …', [{ id: 'becherglas', unter: 'Becherglas' }, { id: 'messzylinder', unter: 'Messzylinder' }]) }),
    aufgabe(2, 'Gerät und Aufgabe', 'Wofür wird es benutzt?', { A: zuordnen, B: textAufgabe(2, 'B', 'Beschreibe die Aufgabe von Reagenzglas, Messzylinder, Trichter und Spatel in eigenen Worten.', 'Das Reagenzglas …', ['reagenzglas', 'messzylinder', 'trichter', 'spatel'].map((id) => ({ id, unter: G[id].name }))), C: textAufgabe(2, 'C', 'Ordne fünf Geräte den Funktionsgruppen <em>Aufbewahren, Messen, Erhitzen, Trennen, Schützen</em> zu. Begründe eine Zuordnung.', 'Aufbewahren: …\nMessen: …\nErhitzen: …\nTrennen: …\nSchützen: …\nBegründung: …') }),
    aufgabe(3, 'Passend auswählen', 'Welches Gerät brauchst du?', { A: zufallsAufgabe(3), B: textAufgabe(3, 'B', 'Wähle passende Geräte: Wasser abmessen, Pulver aufnehmen, Flüssigkeit in ein schmales Gefäß füllen.', 'Abmessen: …\nPulver: …\nUmfüllen: …'), C: textAufgabe(3, 'C', 'Plane eine sichere Gerätekette, um eine kleine Menge Salz in Wasser zu lösen, vorsichtig zu erhitzen und danach abkühlen zu lassen.', 'Zuerst …') }),
    h('div', { class: 'reihe mitte', id: 'nach-einstieg', hidden: !['1', '2', '3'].every(fertig) }, weiter('quiz', 'Weiter zum Geräte-Quiz'))];
}

// ---------- Geräte-Quiz ----------
const schlicht = (t) => t.toLowerCase().replace(/ß/g, 'ss').replace(/ae/g, 'ä').replace(/oe/g, 'ö').replace(/ue/g, 'ü').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const abstand = (a, b) => { let v = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(v[j] + 1, n[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); v = n; } return v[b.length]; };
const AUCH = { gummistopfen: ['Gummistopfen', 'Stopfen', 'Durchbohrter Gummistopfen', 'Durchbohrte Gummistopfen'], standzylinder: ['Standzylinder', 'Standzylinder mit Abdeckscheibe', 'Standzylinder mit Abdeckscheiben'], buerste: ['Reagenzglasbürste', 'Bürste'], gestell: ['Reagenzglasgestell', 'Reagenzglasständer'], wanne: ['Pneumatische Wanne', 'Wanne'], buerette: ['Bürette'], mineralfasernetz: ['Mineralfasernetz', 'Drahtnetz', 'Keramiknetz'], tondreieck: ['Tondreieck'], porzellantiegel: ['Porzellantiegel', 'Tiegel'], porzellanschiffchen: ['Porzellanschiffchen', 'Schiffchen'], filternutsche: ['Filternutsche', 'Nutsche', 'Büchnertrichter'], reagenzglasklammer: ['Reagenzglasklammer', 'Reagenzglashalter'] };
const quizGeraet = (id) => A.quiz.find((x) => x.id === id) || { id, name: (G[id].kurz || G[id].name).replace(/\u00AD/g, ''), auch: AUCH[id] || [G[id].name] };
function quiz() {
  const Q = S.quiz, menge = () => (Q.satz === '46' ? IDS : A.quiz.map((x) => x.id)), ziehen = () => { Q.rest = Q.rest.filter((x) => menge().includes(x)); if (!Q.rest.length) Q.rest = mischen(menge().filter((x) => x !== Q.id)); Q.id = Q.rest.pop(); Object.assign(Q, { fehl: 0, stand: '', text: '' }); sichern(); };
  if (!Q.id) ziehen(); const d = quizGeraet(Q.id), host = h('div', { class: 'buehne' }), aus = h('div'), feld = h('input', { type: 'text', id: 'quizfeld', autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', placeholder: 'Deine Antwort …', oninput: () => { Q.text = feld.value; sichern(); }, onkeydown: (e) => { if (e.key === 'Enter') pruefen(); } }); feld.value = Q.text || '';
  const zu = () => Q.stand === 'ok' || Q.stand === 'loesung', reihe = h('div', { class: 'reihe' }), naechstes = () => { Q.runde++; ziehen(); neu(); };
  const pruefen = () => {
    if (zu()) return; const t = feld.value.trim(); if (!t) return void aus.replaceChildren(rueckmeldung('nein', h('p', null, 'Gib zuerst einen Gerätenamen ein.'))); const s = schlicht(t); Q.text = t;
    if (d.auch.some((x) => schlicht(x) === s)) { Q.stand = 'ok'; if (!Q.richtig.includes(d.id)) Q.richtig.push(d.id); erledigt('Q'); } else { Q.fehl++; Q.stand = d.auch.some((x) => schlicht(x).length > 5 && abstand(schlicht(x), s) <= 2) ? 'fast' : 'nein'; } sichern(); malen();
  };
  const malen = () => {
    feld.disabled = zu(); zaehler.textContent = `Richtig erkannt: ${Q.richtig.length} von ${menge().length}`; const tipp = Q.fehl > 0 && !zu() ? ` Tipp: Der Name beginnt mit „${d.name[0]}“ und hat ${d.name.length} Zeichen.` : '';
    aus.replaceChildren(...(Q.stand === 'ok' ? [rueckmeldung('ok', h('p', null, h('b', null, `Richtig: ${d.name}. `), wozuVon(d.id)))] : Q.stand === 'loesung' ? [rueckmeldung('warte', h('p', null, h('b', null, `Das ist: ${d.name}. `), wozuVon(d.id)))] : Q.stand === 'fast' ? [rueckmeldung('nein', h('p', null, 'Fast! Prüfe die Schreibweise.' + tipp))] : Q.stand === 'nein' ? [rueckmeldung('nein', h('p', null, 'Noch nicht. Vergleiche Form, Öffnung und Standfläche mit der Übersicht.' + tipp))] : []));
    reihe.replaceChildren(...[!zu() && knopf('haupt', 'Antwort prüfen', pruefen, { id: 'quizpruefen' }), !zu() && (Q.fehl > 1 || lehrkraft()) && knopf('neben', 'Lösung zeigen', () => { Q.stand = 'loesung'; sichern(); malen(); }), knopf(zu() ? 'haupt' : 'neben', zu() ? 'Nächstes Gerät' : 'Anderes Gerät', naechstes, { id: 'quizneu' })].filter(Boolean)); danach.hidden = !fertig('Q') || lehrkraft();
  };
  const zaehler = h('span', { class: 'zahl' }), danach = h('div', { class: 'reihe mitte' }, weiter('zeichnen', 'Weiter zum Zeichnen')); platz = { host, id: Q.id, sicht: [-0.35] }; malen();
  return [kopfzeile('Geräte-Quiz', 'Drehe das Gerät und tippe seinen Namen ein.'), h('div', { class: 'karte zwei' }, h('div', { class: 'halb' }, host, h('p', { class: 'unterb' }, 'Wie heißt dieses Laborgerät?')),
    h('div', { class: 'halb' }, h('div', { class: 'stufen', role: 'group', 'aria-label': 'Auswahl der Geräte' }, [['12', '12 häufige Geräte'], ['46', 'Alle 46 Geräte']].map(([k, t]) => h('button', { type: 'button', class: k === Q.satz ? 'an' : '', 'aria-pressed': String(k === Q.satz), onclick: () => { if (Q.satz === k) return; Q.satz = k; Q.rest = []; Q.id = ''; neu(); } }, t))), h('p', { class: 'zeile' }, h('strong', null, `Runde ${Q.runde}`), zaehler), h('label', { for: 'quizfeld' }, 'Gerätename'), feld, reihe, aus)), danach];
}

// ---------- Zeichnen auf Papier ----------
function zeichnen() {
  const Z = S.zeichnung, id = Z.id, g = G[id], name = (A.zeichnen.find((x) => x[1] === id) || [g.name])[0], d = geraet(id), host = h('div', { class: 'buehne' }), neuesGeraet = (n) => { Object.assign(Z, { id: n, phase: 'zeichnen', haken: [] }); sichern(); neu(); };
  const quer = d.achse && d.achse[0] && d.achse[0][0][1] === d.achse[0][1][1], tipps = [g.t1 || (quer ? 'Beginne mit einer feinen waagerechten Linie durch die Mitte.' : 'Beginne mit einer feinen Mittellinie. Sie hilft dir, beide Seiten gleich zu zeichnen.'), g.t2 || (d.cut ? 'Zeichne erst nur eine Hälfte vom Umriss. Die andere Hälfte sieht gespiegelt genauso aus.' : 'Zeichne erst nur die linke Seite. Die rechte sieht gespiegelt genauso aus.'), g.tipp, `Schreibe den Namen dazu: ${name}.`];
  const auswahl = h('select', { 'aria-label': 'Gerät aus eurer Kiste wählen', onchange: () => auswahl.value && neuesGeraet(auswahl.value) }, h('option', { value: '' }, 'Gerät aus eurer Kiste wählen'), [...IDS].sort((a, b) => G[a].name.localeCompare(G[b].name, 'de')).map((i) => h('option', { value: i }, G[i].name)));
  const pruefen = [...g.pruefe, 'Der Name steht dabei.'], rechts = Z.phase === 'zeichnen'
    ? [h('ol', { class: 'schritte' }, tipps.map((t) => h('li', null, t))), h('div', { class: 'reihe' }, knopf('haupt', 'Fertig gezeichnet: vergleichen', () => { Z.phase = 'vergleichen'; sichern(); neu(); }, { id: 'vergleichen' }))]
    : [h('p', null, 'Lege deine Zeichnung neben diese. Was stimmt schon? Verbessere den Rest.'), h('div', { class: 'haken' }, pruefen.map((t, i) => { const c = h('input', { type: 'checkbox', onchange: () => { Z.haken = c.checked ? [...new Set([...Z.haken, i])] : Z.haken.filter((x) => x !== i); if (Z.haken.length === pruefen.length) { if (!Z.fertig.includes(id)) Z.fertig.push(id); erledigt('Z'); } sichern(); fuss(); } }); c.checked = Z.haken.includes(i); return h('label', null, c, h('span', null, t)); })), h('div', { class: 'fussort' })];
  const fuss = () => { const f = $('.fussort', karte); if (!f) return; const ok = Z.haken.length === pruefen.length; f.replaceChildren(...[ok && rueckmeldung('ok', h('p', null, 'Geschafft! Deine Zeichnung zeigt alles Wichtige.')), h('div', { class: 'reihe' }, knopf(ok ? 'haupt' : 'neben', 'Neuer Auftrag', () => { const l = A.zeichnen.map((x) => x[1]).filter((x) => x !== id), r = l.filter((x) => !Z.fertig.includes(x)); neuesGeraet((r.length ? r : l)[Math.floor(Math.random() * (r.length || l.length))]); }), knopf('neben', 'Tipps noch einmal lesen', () => { Z.phase = 'zeichnen'; sichern(); neu(); }))].filter(Boolean)); danach.hidden = !fertig('Z') || lehrkraft(); };
  const danach = h('div', { class: 'reihe mitte', hidden: !fertig('Z') || lehrkraft() }, weiter('domino', 'Weiter zum Domino')), links = Z.phase === 'zeichnen' ? host : h('div', { class: 'skizze', role: 'img', 'aria-label': `Strichzeichnung: ${name}`, html: svgOf(d) });
  if (Z.phase === 'zeichnen') platz = { host, id, sicht: [-0.35] };
  const karte = h('div', { class: 'karte zwei' }, h('div', { class: 'halb' }, links, h('p', { class: 'unterb' }, Z.phase === 'zeichnen' ? 'Drehe das Modell, bis du es genau von vorn siehst.' : 'So kann deine Zeichnung aussehen.')), h('div', { class: 'halb' }, h('p', { class: 'rubrik' }, 'Dein Zeichenauftrag'), h('h3', { class: 'gross' }, name), ...rechts, h('div', { class: 'kiste' }, auswahl), Z.fertig.length > 0 && h('p', { class: 'zahl' }, 'Schon gezeichnet: ' + Z.fertig.map((x) => G[x].name).join(', '))));
  fuss(); return [kopfzeile('Zeichenlabor', 'Zeichne nur die wichtigen Formmerkmale auf dein Papier. Es geht nicht um Kunst, sondern um genaues Beobachten.'), karte, danach];
}

// ---------- Domino ----------
const DOMINO = ['Reagenzglas', 'Becherglas', 'Messzylinder', 'Erlenmeyerkolben', 'Spatel', 'Spritzflasche', 'Gasbrenner', 'Mörser'], TRENNEN = { Reagenzglas: 'Reagenz\u00ADglas', Becherglas: 'Becher\u00ADglas', Messzylinder: 'Mess\u00ADzylinder', Erlenmeyerkolben: 'Erlenmeyer\u00ADkolben', Spritzflasche: 'Spritz\u00ADflasche', Gasbrenner: 'Gas\u00ADbrenner' };
const dId = (n) => A.quiz.find((x) => x.name === n).id;
function domino() {
  const D = S.domino, N = DOMINO.length, legen = () => { D.liegt = [0]; D.rest = mischen(DOMINO.map((_, i) => i).slice(1)); D.fehler = 0; sichern(); }; if (!D.liegt.length) legen();
  const stein = (i) => [h('span', { class: 'db' }, bild(dId(DOMINO[i]))), h('span', { class: 'dn' }, TRENNEN[DOMINO[(i + 1) % N]] || DOMINO[(i + 1) % N])], ort = h('div');
  const malen = () => {
    const ziel = DOMINO[(D.liegt.at(-1) + 1) % N], voll = !D.rest.length;
    ort.replaceChildren(h('div', { class: 'dkopf', role: 'status' }, h('p', null, voll ? 'Domino vollständig – starke Arbeit!' : h('span', null, 'Gesucht: Bild ', h('b', null, `„${ziel}“`))), h('strong', null, `${D.liegt.length} / ${N}`)), h('div', { class: 'kette', 'aria-label': 'Domino-Kette' }, D.liegt.map((i) => h('div', { class: 'stein' }, stein(i)))),
      !voll && h('h3', null, 'Verfügbare Steine') || '', h('div', { class: 'steine' }, D.rest.map((i) => { const k = h('button', { type: 'button', class: 'stein', 'data-stein': i, 'aria-label': `Dominostein: Bild ${DOMINO[i]}, Name ${DOMINO[(i + 1) % N]}`, onclick: () => { if (DOMINO[i] !== ziel) { D.fehler++; sichern(); k.classList.add('falsch'); setTimeout(() => k.classList.remove('falsch'), 600); return meldung(`Das Bild passt nicht zu „${ziel}“.`); } D.liegt.push(i); D.rest = D.rest.filter((x) => x !== i); if (!D.rest.length) erledigt('D'); sichern(); malen(); } }, stein(i)); return k; })),
      h('div', { class: 'reihe' }, knopf('neben', 'Neu mischen', () => { legen(); malen(); }), voll && weiter('speichern', 'Weiter zum Speichern')));
  };
  malen(); return [kopfzeile('Laborgeräte-Domino', 'Der Name rechts bestimmt, welches Gerätebild als Nächstes angelegt werden muss. Tippe auf den passenden Stein.'), h('div', { class: 'karte' }, ort)];
}

// ---------- Speichern ----------
const daten = () => ({ S, A, G, STATIONEN, ZUORDNEN, quizGeraet });
function speicherSeite() {
  const feld = (k, t, ph) => { const i = h('input', { type: 'text', value: S[k], placeholder: ph, autocomplete: 'off', maxlength: '40', oninput: () => { S[k] = i.value; sichern(); } }); return h('label', null, t, i); }, aus = h('div', { role: 'status' });
  const text = () => ergebnisText(daten()), sag = (t, ok) => aus.replaceChildren(rueckmeldung(ok ? 'ok' : 'nein', h('p', null, t)));
  return [kopfzeile('Ergebnis speichern', 'Dein Arbeitsstand bleibt automatisch auf diesem iPad. Hier machst du daraus ein Ergebnisblatt zum Abgeben.'),
    h('div', { class: 'karte' }, h('div', { class: 'stationen' }, STATIONEN.map(([k, name, tab]) => h('button', { type: 'button', class: fertig(k) ? 'ok' : '', onclick: () => zeigeTab(tab) }, fertig(k) ? icon('haken') : icon('uhr'), h('span', null, name)))), h('div', { class: 'namen' }, feld('kuerzel', 'Dein Kürzel', 'zum Beispiel Lin K.'), feld('klasse', 'Klasse', 'zum Beispiel 7b')),
      h('div', { class: 'reihe' }, knopf('haupt', 'Als PDF speichern', async () => { const r = await speichern(`Laborgeraete_${(S.kuerzel || 'Ergebnis').replace(/[^\wäöüÄÖÜß-]+/g, '_')}.pdf`, () => pdfBauen(daten(), LOGO)); sag(r.text, r.ok); }, { id: 'pdf' }),
        knopf('neben', 'Text kopieren', async () => { try { await navigator.clipboard.writeText(text()); sag('Kopiert. Füge den Text jetzt in deine TaskCards-Karte ein.', true); } catch { const t = h('textarea', { rows: '10', readonly: true }); t.value = text(); aus.replaceChildren(h('p', null, 'Markiere den Text und kopiere ihn:'), t); t.focus(); t.select(); } }, { id: 'kopieren' }),
        knopf('neben', 'Ergebnisblatt groß anzeigen', () => dialog('Dein Ergebnisblatt', h('pre', { class: 'blatttext' }, text()), [], true), { id: 'gross' })), aus),
    h('div', { class: 'reihe mitte' }, knopf('leise', 'Für die nächste Person zurücksetzen', () => dialog('Alles löschen?', h('p', null, 'Alle Antworten auf diesem iPad werden gelöscht. Speichere vorher dein Ergebnis.'), [['Ja, alles löschen', 'warn', () => { S = leer(); sichern(); rahmen(); zeigeTab('uebersicht'); }]]), { id: 'reset' }))];
}

// ---------- Lehrkraft ----------
function lehrkraftSeite() {
  const liste = (nr) => h('ol', { class: 'loes' }, A.fragen[nr].map((f) => h('li', null, f.prompt, ' ', h('b', null, f.correct)))), auf = (titel, ...x) => h('details', null, h('summary', null, titel), ...x);
  return [kopfzeile('Für die Lehrkraft', 'In dieser Ansicht sind alle Bereiche offen, zum Beispiel für das Smartboard. In der Schüleransicht wird der nächste Bereich erst nach dem vorigen frei, wie in Ihrer Lernapp.'),
    h('div', { class: 'karte' }, h('h3', null, 'So arbeiten die Lernenden'), h('ol', { class: 'schritte' }, ['Übersicht: Ihr altes Blatt. Tippt ein Kind auf eine Zeichnung, wächst genau dieses Gerät als 3D-Modell heraus und lässt sich drehen. Danach legt es sich wieder hin. Die Übersicht bleibt immer offen, zum Nachschlagen.', 'Lesepfad: sechs Abschnitte mit je einer Frage. Voreingestellt ist der einfache Text. Über den Schalter „Expertentext“ bekommen leistungsstarke Kinder die ausführliche Fassung mit eigenen Fragen. Wechseln geht jederzeit, beide Fassungen zählen gleich. Nach einer falschen Antwort startet eine Lesezeit: 40 Sekunden beim einfachen Text, 60 bis 90 Sekunden beim Expertentext.', 'Einstieg: drei Aufgaben in den Niveaus A, B und C.', 'Geräte-Quiz: Name zum 3D-Modell eintippen, mit 12 oder allen 46 Geräten.', 'Zeichnen: auf Papier, danach Selbstkontrolle an einer Strichzeichnung. Die Kinder können auch ein Gerät aus ihrer Kiste wählen.', 'Domino: Bild an Namen legen.', 'Speichern: Ergebnis als PDF, als Text oder als Bildschirmfoto.'].map((t) => h('li', null, t)))),
    h('div', { class: 'karte' }, h('h3', null, 'Gut zu wissen'), h('ul', { class: 'punkt' }, ['Es gibt keinen Server. Antworten bleiben auf dem Gerät und erscheinen nicht in Ihrem Dashboard.', 'KI-Tutor, Handschrifterkennung und KI-Rückmeldung gibt es nur in der Lernapp.', 'Freie Texte werden nicht bewertet. Nach dem Speichern sehen die Kinder ein Beispiel zum Vergleichen.', 'Das PDF lässt sich in geteilten Artefakten nur mit eigener Anmeldung speichern. Ohne Anmeldung bleiben „Text kopieren“ und „Ergebnisblatt groß anzeigen“.'].map((t) => h('li', null, t)))),
    h('div', { class: 'karte' }, h('h3', null, 'Lösungen'), ...[['einfacher Text', EINFACH], ['Expertentext', A.lesepfad]].map(([t, l]) => auf(`Lesepfad, ${t}: sechs Fragen`, h('ol', { class: 'loes' }, l.map((s) => h('li', null, s.question, ' ', h('b', null, s.correct)))))), auf('Aufgabe 1 A: 24 Zufallsfragen', liste(1)), auf('Aufgabe 2 A: Zuordnung', h('ul', { class: 'loes' }, ZUORDNEN.map(([, n, o, k]) => h('li', null, n + ': ', h('b', null, o[k]))))), auf('Aufgabe 3 A: 22 Zufallsfragen', liste(3)), Object.keys(LOESUNG).map((k) => auf(`Aufgabe ${k[0]} ${k[1]}: Beispiellösung`, LOESUNG[k].map((t) => h('p', null, t)))))];
}

// ---------- Wege ----------
function gehe(ziel, ausHash) {
  const neueRolle = ziel === 'tafel' ? 'tafel' : 'lernen'; if (!ausHash) { try { history.replaceState(null, '', '#' + neueRolle); } catch { /* egal */ } } rolle = neueRolle; clearInterval(uhr); B.weg(); platz = null; document.body.dataset.rolle = rolle; scrollTo(0, 0);
  const alt = LS.hol(SCHLUESSEL[rolle]); S = Object.assign(leer(), alt || {}); if (!TABS[S.tab] || (TABS[S.tab].nur && TABS[S.tab].nur !== rolle) || !offen(S.tab)) S.tab = 'uebersicht'; rahmen(); zeigeTab(S.tab, true);
}
const LOGO = window.__LOGO; addEventListener('hashchange', () => gehe(location.hash.slice(1), true)); gehe(location.hash.slice(1), true); erwachen.vorbereiten();
window.__blatt = { stand: () => S, buehne: B.stand, rand: B.rand, erwachen, setz: (x) => { Object.assign(S, x); sichern(); rahmen(); zeigeTab(S.tab, true); }, erledigt, pdf: () => pdfBauen(daten(), LOGO), text: () => ergebnisText(daten()) };
