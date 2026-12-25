/* ===== Hilfen ===== */
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'value') e.value = v; else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat(9)) if (k !== null && k !== undefined && k !== false) e.append(k);
  return e;
}
/* Inhalt ersetzen; null und false werden übersprungen */
const fuell = (e, ...k) => e.replaceChildren(...k.flat(9).filter(x => x !== null && x !== undefined && x !== false));
const $ = (s, w) => (w || document).querySelector(s);
const LS = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
/* feste Mischung: nach dem Neuladen bleibt die Reihenfolge gleich */
function mischen(arr, seed) {
  const a = arr.slice(); let s = (seed || 7) >>> 0;
  for (let i = a.length - 1; i > 0; i--) { s = (s * 1664525 + 1013904223) >>> 0; const j = Math.floor(s / 4294967296 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const saat = t => [...String(t)].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 11);
const heute = () => new Date().toLocaleDateString('de-DE');
let aktDialog = null;
function dialog(inhalt, gross, zu) {
  if (aktDialog) aktDialog();
  const vorher = document.activeElement;
  const schliessen = () => { ov.remove(); document.removeEventListener('keydown', taste); aktDialog = null; if (vorher && vorher.focus && vorher.isConnected) vorher.focus({ preventScroll: true }); if (zu) zu(); };
  const taste = e => { if (e.key === 'Escape') schliessen(); };
  const k = h('button', { class: 'zu', 'aria-label': 'Schließen', onclick: schliessen }, '✕');
  const ov = h('div', { class: 'overlay', onclick: e => { if (e.target === ov) schliessen(); } }, h('div', { class: 'dialog' + (gross ? ' gross' : ''), role: 'dialog', 'aria-modal': 'true' }, k, inhalt));
  document.body.append(ov); document.addEventListener('keydown', taste); aktDialog = schliessen; k.focus({ preventScroll: true });
  return schliessen;
}
function bestaetigen(text, jaText, ja) {
  const zu = dialog(h('div', null, h('h3', null, 'Sicher?'), h('p', null, text), h('div', { class: 'zeile' },
    h('button', { class: 'btn mag', onclick: () => { zu(); ja(); } }, jaText), h('button', { class: 'btn zwei', onclick: () => zu() }, 'Abbrechen'))));
}
