/* ===== Schüleransicht ===== */
const LOGO = '%%LOGO%%';
const KEY_S = 'gasbrenner7-schueler', KEY_T = 'gasbrenner7-tafel';
const LEER = () => ({ name: '', kurs: '', gestartet: false, cur: 0, reach: 0, status: {}, data: {}, exit: { text: '', gefuehl: '' } });
let S = Object.assign(LEER(), LS.get(KEY_S) || {});
const sichern = () => LS.set(KEY_S, S);
const D = id => S.data[id] || (S.data[id] = {});

const GLOSSAR = {
  brenngas: ['Brenngas', 'Ein Gas, das brennen kann. Im Labor sind das oft Erdgas oder Butangas.'],
  explosiv: ['explosives Gemisch', 'Gas und Luft sind vermischt. Ein Funke genügt, und alles brennt auf einmal. Das ist sehr gefährlich.'],
  regulieren: ['regulieren', 'Einstellen, wie viel durchströmt: mehr oder weniger.'],
  duese: ['Düse', 'Eine sehr enge Öffnung. Das Gas strömt dort schnell und als feiner Strahl heraus.'],
  teclu: ['Teclubrenner', 'Ein Gasbrenner mit einem Kegel am Brennerrohr. Die Luft regelst du mit einer drehbaren Scheibe. Er ist nach dem Chemiker Nicolae Teclu benannt.'],
  protokoll: ['protokollieren', 'Du schreibst auf, was du beim Versuch machst und beobachtest.'],
  kupplung: ['Gaskupplung', 'Ein Verschluss, der den Schlauch fest und dicht mit dem Gashahn verbindet.'],
  kegel: ['Innenkegel und Außenkegel', 'Die rauschende Flamme hat zwei Bereiche. Innen siehst du einen hellblauen Kegel. Außen liegt ein größerer, dunkler Kegel.'],
  inbetrieb: ['Inbetriebnahme', 'Alle Schritte vom Vorbereiten bis zur fertig eingestellten Flamme.']
};
const gl = (k, wort) => h('button', { class: 'gl', type: 'button', onclick: () => dialog(h('div', null, h('h3', null, GLOSSAR[k][0]), h('p', null, GLOSSAR[k][1]))) }, wort || GLOSSAR[k][0]);

/* ---------- Bausteine ---------- */
const fbox = (art, ...t) => h('div', { class: 'fb ' + art, role: 'status' }, ...t);
function bausteinMC(st, q, c) {
  const z = st[q.key] || (st[q.key] = { falsch: [], ok: false }), box = h('div', { class: 'mc' });
  const zeichne = () => fuell(box, h('div', { class: 'frage' }, q.frage), h('div', { class: 'opts' }, mischen(q.opts.map((t, i) => [t, i]), saat(q.key + q.frage)).map(([t, i]) =>
    h('button', { class: 'chip' + (z.ok && i === q.ok ? ' ok' + (z.falsch.length >= 2 ? ' loesung' : '') : z.falsch.includes(i) ? ' falsch' : ''), disabled: z.ok || z.falsch.includes(i), onclick: () => { if (i === q.ok) z.ok = true; else { z.falsch.push(i); if (z.falsch.length >= 2) z.ok = true; } zeichne(); c(); } }, t))),
    z.ok ? fbox(z.falsch.length >= 2 ? 'info' : 'ok', h('b', null, z.falsch.length >= 2 ? 'Das ist die Lösung. ' : 'Richtig! '), q.erkl) : z.falsch.length ? fbox('no', 'Noch nicht. Überlege noch einmal.') : null);
  zeichne(); return box;
}
const mcOk = (st, k) => !!(st[k] && st[k].ok);
function bausteinReihe(st, key, items, c, texte) {
  const z = st[key] || (st[key] = { wahl: [], ok: false, v: 0 }), box = h('div'); let rueck = null; const pool = mischen(items.map((_, i) => i), saat(key));
  const zeichne = () => fuell(box, 
    z.ok ? null : h('div', { class: 'pool' }, pool.filter(i => !z.wahl.includes(i)).map(i => h('button', { class: 'chip', onclick: () => { z.wahl.push(i); rueck = null; zeichne(); c(); } }, items[i]))),
    h('div', { class: 'reihe-ziel' }, z.wahl.length ? z.wahl.map((i, n) => h('button', { class: 'chip' + (z.ok || (rueck && rueck[n]) ? ' ok' : rueck ? ' falsch' : ''), disabled: z.ok, onclick: () => { z.wahl.splice(n, 1); rueck = null; zeichne(); c(); } }, h('span', { class: 'num' }, String(n + 1)), items[i])) : h('span', { class: 'leer' }, 'Deine Reihenfolge: Tippe oben die Karten nacheinander an.')),
    z.ok ? fbox('ok', texte.ok) : h('div', { class: 'zeile', style: 'margin-top:10px' }, h('button', { class: 'btn', disabled: z.wahl.length < items.length, onclick: () => { rueck = z.wahl.map((i, n) => i === n); if (rueck.every(Boolean)) z.ok = true; else z.v++; zeichne(); c(); } }, 'Reihenfolge prüfen'), z.v >= 2 ? h('button', { class: 'btn zwei', onclick: () => { z.wahl = items.map((_, i) => i); z.ok = true; zeichne(); c(); } }, 'Lösung übernehmen') : null),
    rueck && !z.ok ? fbox('no', 'Rot steht noch falsch. Tippe eine Karte an, dann wandert sie zurück.') : null);
  zeichne(); return box;
}
function bausteinZuordnen(st, key, items, kats, c, okText) { // items: [{t,k}], kats: [{k,n,img}]
  const z = st[key] || (st[key] = { lage: {}, v: 0, ok: false }), box = h('div'); let akt = null, meld = null; const reihe = mischen(items.map((_, i) => i), saat(key));
  const lege = k => { if (akt === null) return; if (items[akt].k === k) { z.lage[akt] = k; akt = null; meld = null; if (Object.keys(z.lage).length === items.length) z.ok = true; } else { z.v++; meld = `Die Karte passt nicht zu „${kats.find(x => x.k === k).n}“. Versuch es noch einmal.`; } zeichne(); c(); };
  const zeichne = () => fuell(box, 
    z.ok ? null : h('div', { class: 'pool' }, reihe.filter(i => !(i in z.lage)).map(i => h('button', { class: 'chip' + (akt === i ? ' sel' : ''), onclick: () => { akt = akt === i ? null : i; meld = null; zeichne(); } }, items[i].t))),
    h('div', { class: 'kats' }, kats.map(k => h('div', { class: 'kat' + (k.hoch ? ' hoch' : '') + (akt !== null ? ' ziel' : ''), role: 'button', tabindex: akt !== null ? 0 : -1, onclick: () => lege(k.k), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lege(k.k); } } }, h('div', { class: 'kk' }, k.img ? h('img', { src: k.img, alt: '' }) : null, k.n), items.map((it, i) => z.lage[i] === k.k ? h('div', { class: 'chip ok' + (z.gezeigt ? ' loesung' : '') }, it.t) : null)))),
    z.ok ? fbox('ok', okText) : meld ? fbox('no', meld) : null,
    !z.ok && z.v >= 3 ? h('div', { class: 'zeile', style: 'margin-top:10px' }, h('button', { class: 'btn zwei', onclick: () => { items.forEach((it, i) => z.lage[i] = it.k); z.ok = z.gezeigt = true; meld = null; zeichne(); c(); } }, 'Lösung zeigen')) : null);
  zeichne(); return box;
}
function bausteinMehrfach(st, key, opts, c, okText) {
  const z = st[key] || (st[key] = { an: [], v: 0, ok: false }), box = h('div'); let m = null; const reihe = mischen(opts.map((_, i) => i), saat(key));
  const zeichne = () => fuell(box, h('div', { class: 'pool' }, reihe.map(i => h('button', { class: 'chip' + (z.ok && opts[i].ok ? ' ok' : z.an.includes(i) ? ' sel' : ''), disabled: z.ok, 'aria-pressed': z.an.includes(i) ? 'true' : 'false', onclick: () => { z.an = z.an.includes(i) ? z.an.filter(x => x !== i) : [...z.an, i]; m = null; zeichne(); c(); } }, z.an.includes(i) ? '☑ ' : '☐ ', opts[i].t))),
    z.ok ? fbox('ok', okText) : h('div', { class: 'zeile' }, h('button', { class: 'btn', disabled: !z.an.length, onclick: () => { if (opts.every((o, i) => !!o.ok === z.an.includes(i))) z.ok = true; else { z.v++; m = 'Noch nicht ganz. Lies im Text noch einmal nach.'; } zeichne(); c(); } }, 'Prüfen'), z.v >= 2 ? h('button', { class: 'btn zwei', onclick: () => { z.an = opts.map((o, i) => o.ok ? i : -1).filter(i => i >= 0); z.ok = true; zeichne(); c(); } }, 'Lösung zeigen') : null), m && !z.ok ? fbox('no', m) : null);
  zeichne(); return box;
}
function bausteinText(st, key, o, c) {
  const ta = h('textarea', { id: 'text-' + key, 'aria-label': o.label || 'Deine Antwort', placeholder: o.platz || 'Schreibe hier …' }), z = h('div', { class: 'zaehler' }); ta.value = st[key] || '';
  const zaehl = () => { const n = ta.value.trim().length; z.textContent = n >= o.min ? `✅ ${n} Zeichen` : `${n} von mindestens ${o.min} Zeichen`; };
  ta.addEventListener('input', () => { st[key] = ta.value; zaehl(); c(); }); zaehl();
  return h('div', null, h('div', { class: 'pool' }, o.chips.map(t => h('button', { class: 'chip', type: 'button', onclick: () => { const a = ta.selectionStart ?? ta.value.length, v = ta.value; ta.value = v.slice(0, a) + (a && !/\s$/.test(v.slice(0, a)) ? ' ' : '') + t + ' ' + v.slice(ta.selectionEnd ?? a); st[key] = ta.value; zaehl(); c(); ta.focus(); } }, t))), ta, z);
}
function bausteinUrteil(st, key, items, c) {
  const z = st[key] || (st[key] = {}), box = h('div', { class: 'fm' }), reihe = mischen(items.map((_, i) => i), saat(key));
  const zeichne = () => fuell(box, ...reihe.map(i => { const q = items[i], a = z[i], ok = a !== undefined && a === q.gut; return h('div', { class: 'fmk' + (a === undefined ? '' : ok ? ' ok' : ' no') }, h('p', null, q.t), a === undefined ? h('div', { class: 'zeile' }, h('button', { class: 'btn klein gr', onclick: () => { z[i] = true; zeichne(); c(); } }, '👍 richtig'), h('button', { class: 'btn klein ro', onclick: () => { z[i] = false; zeichne(); c(); } }, '⚠️ gefährlich')) : h('small', null, h('b', null, ok ? 'Stimmt! ' : 'Leider nein. '), q.e)); }));
  zeichne(); return box;
}
function bausteinAbgehakt(st, key, text, c) {
  const b = h('button', { class: 'chip haekchen' }); const z = () => { b.className = 'chip haekchen' + (st[key] ? ' ok' : ''); b.textContent = (st[key] ? '☑ ' : '☐ ') + text; b.setAttribute('aria-pressed', st[key] ? 'true' : 'false'); };
  b.addEventListener('click', () => { st[key] = !st[key]; z(); c(); }); z(); return b;
}

/* ---------- Prüfung: Fragen ---------- */
const FRAGEN = [
  { id: 'b1', g: 'Bauteile', s: 's1', f: 'Welches Bauteil lässt das Gas in einem feinen Strahl nach oben strömen?', o: ['Gasdüse', 'Schlauchschelle', 'Brennerfuß'], e: 'Die Gasdüse hat eine sehr enge Öffnung.' },
  { id: 'b2', g: 'Bauteile', s: 's1', f: 'Womit regelst du beim Teclubrenner die Luftzufuhr?', o: ['mit der Einstellschraube', 'mit der Schlauchschelle', 'mit der Gasdüse'], e: 'Die Einstellschraube ist die drehbare Scheibe unter dem Rohr.' },
  { id: 'b3', g: 'Bauteile', s: 's2', f: 'Wo mischen sich Gas und Luft?', o: ['im Brennerrohr', 'im Gasschlauch', 'im Gashahn'], e: 'Im Brennerrohr mischt sich das Gas mit der Luft. Oben verbrennt das Gemisch.' },
  { id: 'b4', g: 'Bauteile', s: 's1', f: 'Wozu dient die Schlauchschelle?', o: ['Der Schlauch kann nicht abrutschen.', 'Sie regelt die Luftzufuhr.', 'Sie kühlt den Brenner.'], e: 'Die Schelle sichert den Schlauch am Brenner.' },
  { id: 'b5', g: 'Bauteile', s: 's2', f: 'Du drehst die Einstellschraube nach unten. Was passiert?', o: ['Es strömt mehr Luft ein.', 'Es strömt weniger Luft ein.', 'Es strömt mehr Gas ein.'], e: 'Der Spalt unter dem Brennerrohr wird größer. Also strömt mehr Luft ein.' },
  { id: 'f1', g: 'Flammen', s: 's4', f: 'Welche Flamme siehst du?', bild: 0, o: ['leuchtende Flamme', 'nicht leuchtende Flamme', 'rauschende Flamme'], e: 'Gelb und flackernd: Das ist die leuchtende Flamme.' },
  { id: 'f2', g: 'Flammen', s: 's4', f: 'Welche Flamme siehst du?', bild: 2, o: ['rauschende Flamme', 'leuchtende Flamme', 'nicht leuchtende Flamme'], e: 'Du erkennst zwei Kegel. Das ist die rauschende Flamme.' },
  { id: 'f3', g: 'Flammen', s: 's4', f: 'Die Luftzufuhr ist geschlossen. Welche Flamme entsteht?', o: ['die leuchtende Flamme', 'die rauschende Flamme', 'die nicht leuchtende Flamme'], e: 'Ohne Luft im Rohr brennt die leuchtende Flamme.' },
  { id: 'f4', g: 'Flammen', s: 's4', f: 'Mit welcher Flamme arbeitest du bei den meisten Versuchen?', o: ['mit der nicht leuchtenden Flamme', 'mit der leuchtenden Flamme', 'mit der rauschenden Flamme'], e: 'Die nicht leuchtende Flamme nimmst du für die meisten Versuche.' },
  { id: 'f5', g: 'Flammen', s: 's4', f: 'Wo ist die rauschende Flamme am heißesten?', o: ['knapp über dem Innenkegel', 'im Innenkegel', 'ganz oben an der Spitze'], e: 'Dort sind es ca. 1200 °C. Im Innenkegel sind es nur ca. 300 °C.' },
  { id: 'f6', g: 'Flammen', s: 's4', f: 'Welche Flamme stellst du in einer kurzen Pause ein?', o: ['die leuchtende Flamme', 'die nicht leuchtende Flamme', 'die rauschende Flamme'], e: 'Die leuchtende Flamme ist gut zu sehen und nicht so heiß.' },
  { id: 's1', g: 'Sicherheit', s: 's5', f: 'Was machst du, bevor du den Brenner anzündest?', o: ['Schutzbrille aufsetzen und Haare zusammenbinden', 'Ärmel hochkrempeln und Fenster öffnen', 'Luftzufuhr und Gasregulierung öffnen'], e: 'Schutzbrille und zusammengebundene Haare kommen immer zuerst.' },
  { id: 's2', g: 'Sicherheit', s: 's3', f: 'Du schreibst länger an deinem Protokoll. Was machst du mit dem Brenner?', o: ['Ich stelle ihn aus.', 'Ich lasse die blaue Flamme brennen.', 'Ich schiebe ihn an die Tischkante.'], e: 'In längeren Pausen wird der Brenner ausgestellt.' },
  { id: 's3', g: 'Sicherheit', s: 's5', f: 'Der Brenner geht plötzlich aus. Was machst du zuerst?', o: ['Luftzufuhr und Gasregulierung schließen', 'sofort ein neues Streichholz daran halten', 'die Luftzufuhr weiter öffnen'], e: 'Vor dem neuen Anzünden muss beides geschlossen sein.' },
  { id: 's4', g: 'Sicherheit', s: 's5', f: 'Warum muss das Gas sofort nach dem Öffnen entzündet werden?', o: ['Gas und Luft bilden ein explosives Gemisch.', 'Das Gas wird sonst zu kalt.', 'Der Schlauch wird sonst zu heiß.'], e: 'Sammelt sich unverbranntes Gas an, kann es explodieren.' },
  { id: 's5', g: 'Sicherheit', s: 's3', f: 'Was gilt für den Gasschlauch?', o: ['Er darf nicht geknickt oder eingeklemmt sein.', 'Er darf unter einem Buch liegen.', 'Er muss nur locker aufgesteckt sein.'], e: 'Sonst geht die Flamme aus oder es strömt Gas aus.' },
  { id: 's6', g: 'Sicherheit', s: 's3', f: 'Es riecht nach Gas. Was machst du?', o: ['Gashahn schließen und der Lehrkraft Bescheid sagen', 'ein Streichholz anzünden, um die Stelle zu suchen', 'weiterarbeiten und später Bescheid sagen'], e: 'Gashahn zu, kein Feuer, sofort Bescheid sagen.' },
  { id: 'd1', g: 'Bedienung', s: 's5', f: 'Wie stehen Luftzufuhr und Gasregulierung vor dem Anzünden?', o: ['Beide sind geschlossen.', 'Beide sind geöffnet.', 'Nur die Luftzufuhr ist geöffnet.'], e: 'Vor dem Anzünden sind beide geschlossen.' },
  { id: 'd2', g: 'Bedienung', s: 's5', f: 'Was kommt zuerst?', o: ['das Streichholz entzünden, dann das Gas öffnen', 'das Gas öffnen, dann das Streichholz suchen', 'die Luftzufuhr öffnen, dann das Gas öffnen'], e: 'Erst muss das Streichholz brennen. Dann öffnest du das Gas.' },
  { id: 'd3', g: 'Bedienung', s: 's5', f: 'Du willst den Brenner abschalten. Was machst du zuerst?', o: ['Luftzufuhr schließen', 'Flamme auspusten', 'Schlauch abziehen'], e: 'Erst die Luftzufuhr schließen, dann die Gasregulierung zudrehen.' },
  { id: 'd4', g: 'Bedienung', s: 's5', f: 'Wo ist dein Kopf, wenn du den Brenner anzündest?', o: ['weit weg vom Brennerrohr', 'direkt über dem Brennerrohr', 'dicht neben der Flamme'], e: 'Die Flamme schießt nach oben. Halte den Kopf fern.' }];
const ZIEHEN = { Bauteile: 2, Flammen: 3, Sicherheit: 3, Bedienung: 2 };
function ziehe(st) {
  const alt = new Set(st.zuletztFalsch || []), sd = (Date.now() % 1e6) + (st.versuche || 0) * 77, w = [];
  for (const g in ZIEHEN) { const p = mischen(FRAGEN.filter(q => q.g === g), sd + saat(g)).sort((a, b) => alt.has(b.id) - alt.has(a.id)); w.push(...p.slice(0, ZIEHEN[g])); }
  return mischen(w, sd).map(q => q.id);
}
function szTheorie(st, c) {
  const box = h('div'); const start = () => { st.fragen = ziehe(st); st.antw = []; c(); zeichne(); };
  const zeichne = () => {
    if (!st.fragen) { fuell(box, h('p', null, 'Du bekommst 10 Fragen. Mit 8 richtigen Antworten hast du bestanden. Die Lösungen siehst du am Ende.'), st.bestanden ? fbox('ok', h('b', null, `Bestanden mit ${st.best} von 10 Punkten!`)) : null, h('button', { class: 'btn ' + (st.bestanden ? 'zwei' : 'mag'), onclick: start }, st.versuche ? 'Neuer Versuch' : 'Prüfung starten')); return; }
    const i = st.antw.length;
    if (i < st.fragen.length) { const q = FRAGEN.find(x => x.id === st.fragen[i]);
      fuell(box, h('div', { class: 'pruefkopf' }, h('span', null, `Frage ${i + 1} von 10 · ${q.g}`), h('span', { class: 'punkte10', 'aria-hidden': 'true' }, st.fragen.map((_, n) => h('i', { class: n <= i ? 'an' : '' })))),
        h('div', { class: 'mc' }, q.bild !== undefined ? bild3(flammenFoto(q.bild), 'Bild einer Brennerflamme', 'pbild') : null, h('div', { class: 'frage' }, q.f), h('div', { class: 'opts' }, mischen(q.o.map((t, n) => [t, n]), saat(q.id + (st.versuche || 0))).map(([t, n]) => h('button', { class: 'chip', onclick: () => { st.antw.push(n); if (st.antw.length === st.fragen.length) werte(); c(); zeichne(); } }, t))))); return; }
    const falsch = st.fragen.map((id, n) => [FRAGEN.find(x => x.id === id), st.antw[n]]).filter(([, a]) => a !== 0), p = 10 - falsch.length;
    fuell(box, fbox(p >= 8 ? 'ok' : 'no', h('b', null, p >= 8 ? `Bestanden! Du hast ${p} von 10 Punkten.` : `Noch nicht bestanden: ${p} von 10 Punkten. Du brauchst 8.`)),
      falsch.length ? h('div', null, h('p', { style: 'font-weight:700;margin-top:12px' }, 'Diese Fragen schaust du dir noch einmal an:'), h('ul', { class: 'falschliste' }, falsch.map(([q]) => h('li', null, h('b', null, q.f), h('br'), 'Richtig: ' + q.o[0] + (q.o[0].endsWith('.') ? ' ' : '. ') + q.e, ' ', h('i', null, `(Station ${q.s[1]})`))))) : h('p', null, 'Alles richtig. Stark!'),
      p >= 8 ? h('button', { class: 'btn zwei klein', onclick: start }, 'Noch einmal versuchen') : h('button', { class: 'btn mag', onclick: start }, 'Neuer Versuch'));
  };
  const werte = () => { const f = st.fragen.filter((_, n) => st.antw[n] !== 0), p = 10 - f.length; st.versuche = (st.versuche || 0) + 1; st.zuletztFalsch = f; st.best = Math.max(st.best || 0, p); if (p >= 8) { st.bestanden = true; st.datum = st.datum || heute(); } };
  zeichne(); return box;
}
function szPraxis(st, c) {
  const box = h('div'), start = () => fuell(box, szSimulator({ modus: 'pruefung', saat: 3 + (st.versuche || 0) * 5, fertig: (f, p) => { st.versuche = (st.versuche || 0) + 1; st.letzte = f; if (f <= 1) { st.bestanden = true; st.fehler = Math.min(st.fehler ?? 9, f); st.datum = heute(); } setTimeout(() => { c(); ergebnis(f, p); }, Drei.ruhig ? 0 : 900); } }));
  const ergebnis = (f, p) => box.append(h('div', { style: 'margin-top:10px' }, fbox(f <= 1 ? 'ok' : 'no', h('b', null, f <= 1 ? (f ? 'Bestanden mit einem Fehler!' : 'Bestanden ohne Fehler!') : `Noch nicht bestanden: ${f} Fehler. Erlaubt ist einer.`)), p.length ? h('ul', { class: 'falschliste' }, p.map(([s, t]) => h('li', null, h('b', null, `Schritt ${s + 1}: `), t))) : null, h('button', { class: 'btn ' + (f <= 1 ? 'zwei klein' : 'mag'), onclick: start }, f <= 1 ? 'Noch einmal versuchen' : 'Neuer Versuch')));
  if (st.bestanden) box.append(fbox('ok', h('b', null, 'Praktische Prüfung bestanden!')), h('div', { style: 'margin-top:10px' }, h('button', { class: 'btn zwei klein', onclick: start }, 'Noch einmal versuchen')));
  else box.append(h('p', null, 'Bediene den Brenner vom Vorbereiten bis zum Abschalten. Es gibt keine Hilfe. Ein Fehler ist erlaubt.'), h('button', { class: 'btn mag', onclick: start }, 'Praxis starten'));
  return box;
}
const scheinDa = () => { const d = S.data.s6 || {}; return !!(d.theorie && d.theorie.bestanden && d.praxis && d.praxis.bestanden); };
const brennerBild = () => Drei.foto('schein', s => { const g = new THREE.Group(), B = Mod.baueTeclu({ schlauch: false }), f = Mod.baueFlamme(); B.setLuft(.5); f.gruppe.position.y = 15.5; f.u.uT.value = 2.4; f.setze(.5, 1); g.add(B.gruppe, f.gruppe, Mod.boden(12, 0x2a3f52)); return g; }, { w: 360, h: 480, grund: 'dunkel', ziel: [0, 11.8, 0], sichtH: 27, theta: 0, phi: 1.4 });
function schein() {
  const d = S.data.s6; return h('div', { class: 'schein' }, h('div', null, h('h3', null, 'Brennerführerschein'), h('dl', null, h('dt', null, 'Name'), h('dd', null, S.name || '–'), h('dt', null, 'Klasse'), h('dd', null, S.kurs || '–'), h('dt', null, 'Theorie'), h('dd', null, `${d.theorie.best} von 10 Punkten`), h('dt', null, 'Praxis am Modell'), h('dd', null, d.praxis.fehler ? '1 Fehler' : 'ohne Fehler'), h('dt', null, 'Datum'), h('dd', null, d.praxis.datum || heute()))), bild3(brennerBild(), 'Brenner mit nicht leuchtender Flamme'), h('p', { class: 'unter' }, 'Du bist bereit für den echten Brenner. Halte dich auch dort an die Checkliste.'));
}

/* ---------- Stationen ---------- */
const TEXTMIN = 60, voll = (st, k, n) => (st[k] || '').trim().length >= (n || TEXTMIN);
const abBox = (nr, ...t) => h('div', { class: 'auftrag' }, h('div', { class: 'ab', 'aria-hidden': 'true' }, 'AB ' + nr), h('div', null, ...t.map(x => h('p', null, x))));
const REGELN = [
  { t: 'Beim Anzünden ist die Luftzufuhr geschlossen.', gut: true, e: 'So entsteht zuerst die leuchtende Flamme. Sie ist gut zu sehen.' },
  { t: 'Ich öffne das Gas und suche dann die Streichhölzer.', gut: false, e: 'Gas und Luft bilden ein explosives Gemisch. Das Streichholz muss vorher brennen.' },
  { t: 'Ich beuge mich über das Rohr. So sehe ich die Flamme besser.', gut: false, e: 'Die Flamme schießt nach oben. Halte deinen Kopf fern.' },
  { t: 'Meine langen Haare binde ich nach hinten zusammen.', gut: true, e: 'Offene Haare können in die Flamme geraten.' },
  { t: 'In einer kurzen Pause stelle ich die leuchtende Flamme ein.', gut: true, e: 'Sie ist gut sichtbar und nicht so heiß.' },
  { t: 'Beim Protokollieren lasse ich die blaue Flamme brennen.', gut: false, e: 'In längeren Pausen stellst du den Brenner aus. Die blaue Flamme siehst du kaum.' },
  { t: 'Der Brenner geht aus. Ich halte sofort ein neues Streichholz daran.', gut: false, e: 'Schließe zuerst Luftzufuhr und Gasregulierung. Dann zündest du neu an.' },
  { t: 'Es riecht nach Gas. Ich schließe den Gashahn und sage Bescheid.', gut: true, e: 'Richtig. Kein Feuer machen und sofort die Lehrkraft rufen.' }];
const STATIONEN = [
  { id: 's1', nr: '1', titel: 'Den Brenner kennenlernen', kurz: 'Kennenlernen', min: 8, ab: 'AB 1: Text und Bild 3', auftrag: () => abBox(1, ['Lies auf AB 1 die beiden Abschnitte „Der Gasbrenner – eine im Labor häufig verwendete Heizquelle“ und „Wie funktioniert ein Gasbrenner?“.'], ['Dein Modell ist ein ', gl('teclu'), '. Du siehst ihn auch auf AB 1 in Bild 3.']),
    teile: [
      { titel: 'Entdecke die 7 Bauteile', bau: szTeile, fertig: st => (st.gesehen || []).length >= 7 },
      { titel: 'Was macht welches Bauteil?', bau: (st, c) => h('div', null, h('p', null, 'Tippe eine Karte an. Tippe dann auf das passende Bauteil.'), bausteinZuordnen(st, 'zu', [{ t: 'gibt einen sicheren Stand', k: 'fuss' }, { t: 'regelt, wie viel Gas strömt', k: 'gas' }, { t: 'lässt Gas als feinen Strahl ausströmen', k: 'duese' }, { t: 'regelt, wie viel Luft einströmt', k: 'luft' }, { t: 'mischt Gas und Luft', k: 'rohr' }, { t: 'verhindert, dass der Schlauch abrutscht', k: 'schelle' }], ['rohr', 'duese', 'luft', 'gas', 'fuss', 'schelle'].map(k => ({ k, n: k === 'luft' ? 'Einstellschraube (Luft)' : NAMEN[k], img: teilFoto(k) })), c, 'Super! Du kennst jetzt die Aufgabe jedes Bauteils.')), fertig: st => !!(st.zu && st.zu.ok) },
      { titel: 'Welche Brenner gibt es?', bau: (st, c) => h('div', null, h('p', null, 'Welche drei Gasbrenner nennt der Text auf AB 1? Kreuze an.'), bausteinMehrfach(st, 'typ', [{ t: 'Teclubrenner', ok: 1 }, { t: 'Bunsenbrenner', ok: 1 }, { t: 'Kartuschenbrenner', ok: 1 }, { t: 'Kerzenbrenner' }, { t: 'Lötbrenner' }], c, 'Richtig! Bei allen drei Brennern kannst du die Luftzufuhr regeln.')), fertig: st => !!(st.typ && st.typ.ok) }],
    zusammenfassung: st => [(st.gesehen || []).length + ' von 7 Bauteilen entdeckt', st.zu && st.zu.ok ? 'Bauteile und Aufgaben zugeordnet' : null, st.typ && st.typ.ok ? 'Brennertypen: Teclubrenner, Bunsenbrenner, Kartuschenbrenner' : null] },
  { id: 's2', nr: '2', titel: 'Den Brenner zusammenbauen', kurz: 'Zusammenbauen', min: 12, ab: 'AB 1: Bild 3 · AB 2: Zeichnung', auftrag: () => abBox(2, ['Jetzt baust du deinen Brenner. Danach beschriftest du die Zeichnung auf AB 2.']),
    teile: [
      { titel: 'Baue den Teclubrenner', bau: szBauen, fertig: st => !!st.gebaut },
      { titel: 'Welchen Weg nehmen Gas und Luft?', bau: (st, c) => { const b = szStroemung(); return h('div', null, h('p', null, 'Der Brenner ist aufgeschnitten. Rote Pfeile zeigen das Gas. Blaue Pfeile zeigen die Luft.'), b.el, h('p', { style: 'font-weight:700' }, 'Welchen Weg nimmt das Gas? Bringe die Karten in die richtige Reihenfolge.'), bausteinReihe(st, 'weg', ['Gashahn am Tisch', 'Gasschlauch', 'Gasdüse', 'Brennerrohr', 'Flamme'], c, { ok: 'Genau. Vom Gashahn strömt das Gas durch Schlauch und Düse ins Rohr. Oben verbrennt es.' }), bausteinMC(st, { key: 'luftweg', frage: 'Wo strömt die Luft in den Teclubrenner?', opts: ['durch den Spalt zwischen Einstellschraube und Brennerrohr', 'durch den Gasschlauch', 'von oben in das Brennerrohr'], ok: 0, erkl: 'Je weiter du die Schraube nach unten drehst, desto größer wird der Spalt.' }, c)); }, fertig: st => !!(st.weg && st.weg.ok) && mcOk(st, 'luftweg') },
      { titel: 'Beschrifte den Bunsenbrenner von AB 2', bau: (st, c) => h('div', null, h('p', null, 'Auf AB 2 siehst du einen anderen Brenner: den Bunsenbrenner. Bei ihm strömt die Luft durch ein Loch im Rohr. Tippe ein Wort an und dann die passende Zahl.'), szBunsen(st, c), h('div', { class: 'hinweis' }, h('b', null, 'Jetzt auf Papier: '), 'Schreibe die Wörter in die Kästen auf AB 2. Zeichne den Weg des Gases mit roten Pfeilen ein. Zeichne den Weg der Luft mit blauen Pfeilen ein.'), bausteinAbgehakt(st, 'ab2', 'AB 2 ist beschriftet und die Pfeile sind eingezeichnet.', c)), fertig: st => !!st.ab2 && BUNSEN.every(q => st.bun && st.bun[q.id]) }],
    zusammenfassung: st => [st.gebaut ? 'Teclubrenner aus 7 Bauteilen zusammengebaut' : null, st.weg && st.weg.ok ? 'Weg des Gases: Gashahn, Schlauch, Gasdüse, Brennerrohr, Flamme' : null, mcOk(st, 'luftweg') ? 'Weg der Luft: durch den Spalt zwischen Einstellschraube und Brennerrohr' : null, st.ab2 ? 'AB 2: Bunsenbrenner beschriftet, Pfeile eingezeichnet' : null] },
  { id: 's3', nr: '3', titel: 'Der sichere Arbeitsplatz', kurz: 'Arbeitsplatz', min: 11, ab: 'AB 1: Richtiger Umgang', auftrag: () => abBox(1, ['Lies auf AB 1 den Abschnitt „Richtiger Umgang mit dem Gasbrenner“.'], ['Im Chemieraum kommt das Gas aus dem Gashahn am Tisch. Eine ', gl('kupplung'), ' verbindet ihn mit dem Schlauch.']),
    teile: [
      { titel: 'Baue den Arbeitsplatz auf', bau: szAufbau, fertig: st => (st.auf || 0) >= 6 },
      { titel: 'Finde die 6 Gefahren', bau: (st, c) => h('div', null, h('p', null, 'Hier hat jemand unordentlich gearbeitet. Tippe im Bild auf alles, was gefährlich ist.'), szGefahren(st, c)), fertig: st => (st.gef || []).length >= 6 },
      { titel: 'Richtig oder gefährlich?', bau: (st, c) => bausteinUrteil(st, 'reg', REGELN, c), fertig: st => Object.keys(st.reg || {}).length >= REGELN.length }],
    zusammenfassung: st => [(st.auf || 0) >= 6 ? 'Arbeitsplatz in 6 Schritten aufgebaut' : null, `${(st.gef || []).length} von 6 Gefahren gefunden`, st.reg ? `Sicherheitsregeln: ${REGELN.filter((r, i) => st.reg[i] === r.gut).length} von ${REGELN.length} richtig beurteilt` : null] },
  { id: 's4', nr: '4', titel: 'Drei Flammen', kurz: 'Flammen', min: 13, ab: 'AB 1: Bild 4', auftrag: () => abBox(1, ['Schau dir auf AB 1 Bild 4 an: leuchtend – nicht leuchtend – rauschend.'], ['Gleich stellst du die Flammen selbst ein. Du änderst dafür nur die Luftzufuhr.']),
    teile: [
      { titel: 'Stelle die drei Flammen ein', bau: szFlammen, fertig: st => (st.fl || 0) >= 3 },
      { titel: 'Welche Flamme passt?', bau: (st, c) => h('div', null, h('p', null, 'Tippe eine Karte an. Tippe dann auf die passende Flamme.'), bausteinZuordnen(st, 'zf', FL.flatMap(f => [{ t: 'Luftzufuhr: ' + f.zufuhr, k: f.id }, { t: f.aus, k: f.id }, { t: f.wozu, k: f.id }]), FL.map((f, i) => ({ k: f.id, n: f.name, img: flammenFoto(i), hoch: 1 })), c, 'Richtig! Merke dir vor allem: In kurzen Pausen stellst du die leuchtende Flamme ein.')), fertig: st => !!(st.zf && st.zf.ok) },
      { titel: 'Miss die Temperatur', bau: (st, c) => h('div', null, h('p', null, 'Die rauschende Flamme hat einen ', gl('kegel', 'Innenkegel und einen Außenkegel'), '. Miss an allen drei Stellen.'), szTemperatur(st, c), bausteinMC(st, { key: 'heiss', frage: 'Du willst etwas stark erhitzen. Wohin hältst du es?', opts: ['knapp über den Innenkegel', 'mitten in den Innenkegel', 'ganz oben an die Flammenspitze'], ok: 0, erkl: 'Knapp über dem Innenkegel ist die heißeste Zone. Dort sind es ca. 1200 °C.' }, c)), fertig: st => (st.temp || []).length >= 3 && mcOk(st, 'heiss') },
      { titel: 'Erkläre es', bau: (st, c) => h('div', null, h('p', { style: 'font-weight:700' }, 'Warum stellst du in einer kurzen Pause die leuchtende Flamme ein? Erkläre in ganzen Sätzen.'), bausteinText(st, 'text', { min: TEXTMIN, chips: ['In einer kurzen Pause', 'Die leuchtende Flamme ist', 'gut sichtbar', 'nicht so heiß', 'Die blaue Flamme', 'Deshalb'] }, c)), fertig: st => voll(st, 'text') }],
    zusammenfassung: st => [(st.fl || 0) >= 3 ? 'Alle drei Flammen eingestellt: leuchtend, nicht leuchtend, rauschend' : `${st.fl || 0} von 3 Flammen eingestellt`, (st.temp || []).length >= 3 ? 'Gemessen: Innenkegel ca. 300 °C, heißeste Zone ca. 1200 °C, Außenkegel ca. 800 °C' : null, st.text ? ['TEXT', 'Warum in kurzen Pausen die leuchtende Flamme?', st.text] : null] },
  { id: 's5', nr: '5', titel: 'Training für den Führerschein', kurz: 'Training', min: 14, ab: 'AB 2: Checkliste', auftrag: () => abBox(2, ['Nimm die grüne Checkliste auf AB 2 zur Hand. Diese Schritte brauchst du für die Prüfung.']),
    teile: [
      { titel: 'Lerne die Reihenfolge', bau: (st, c) => h('div', null, h('p', null, 'So läuft die ', gl('inbetrieb'), ' ab. Bringe die 5 Schritte in die richtige Reihenfolge.'), bausteinReihe(st, 'folge', CHECK.slice(0, 5).map(x => x.t), c, { ok: 'Perfekt! Beim Abschalten gilt: erst die Luftzufuhr schließen, dann die Gasregulierung zudrehen.' })), fertig: st => !!(st.folge && st.folge.ok) },
      { titel: 'Übe am Modell', bau: (st, c) => { const box = h('div'), neu = () => fuell(box, szSimulator({ modus: 'uebung', tipps: !st.runden, saat: 4 + (st.runden || 0), fertig: f => { st.runden = (st.runden || 0) + 1; c(); setTimeout(() => box.append(h('div', { style: 'margin-top:10px' }, fbox(f ? 'info' : 'ok', h('b', null, f ? `Geschafft mit ${f} ${f === 1 ? 'Fehler' : 'Fehlern'}. ` : 'Geschafft ohne Fehler! '), 'Übe so oft, bis du die Checkliste nicht mehr brauchst.'), h('button', { class: 'btn zwei klein', style: 'margin-top:10px', onclick: neu }, 'Noch eine Runde üben'))), Drei.ruhig ? 0 : 700); } })); neu(); return h('div', null, h('p', null, st.runden ? 'Übe noch einmal. Diesmal ohne markierte Knöpfe.' : 'Bediene den Brenner Schritt für Schritt. Die Checkliste hilft dir.'), box); }, fertig: st => (st.runden || 0) >= 1 },
      { titel: 'Dreh selbst: Gas und Luft', bau: (st, c) => h('div', null, h('p', null, 'Am echten Brenner drehst du mit den Fingern. Das übst du jetzt. Fass das Bauteil an und ziehe es.'), szDrehen(st, c)), fertig: st => !!st.dreh8 },
      { titel: 'Was tun, wenn die Flamme ausgeht?', bau: (st, c) => bausteinMC(st, { key: 'aus', frage: 'Der Brenner geht plötzlich aus. Was machst du, bevor du ihn neu anzündest?', opts: ['Luftzufuhr und Gasregulierung schließen', 'sofort ein neues Streichholz an das Rohr halten', 'die Gasregulierung weiter öffnen'], ok: 0, erkl: 'Sonst sammelt sich unverbranntes Gas. Es bildet mit Luft ein explosives Gemisch.' }, c), fertig: st => mcOk(st, 'aus') }],
    zusammenfassung: st => [st.folge && st.folge.ok ? 'Reihenfolge der Inbetriebnahme gelernt' : null, `Übungsrunden am Modell: ${st.runden || 0}`, st.dreh8 ? 'Gas- und Luftzufuhr selbst gedreht: alle 8 Aufträge geschafft' : null] },
  { id: 's6', nr: '6', titel: 'Die Führerscheinprüfung', kurz: 'Prüfung', min: 14, ab: 'AB 2: Checkliste', auftrag: () => abBox(2, ['Leg AB 1 und AB 2 zur Seite. Jetzt zeigst du, was du kannst.'], ['Du darfst beide Teile so oft wiederholen, bis du bestehst.']),
    teile: [
      { titel: 'Theorie: 10 Fragen', bau: (st, c) => szTheorie(st.theorie || (st.theorie = {}), c), fertig: st => !!(st.theorie && st.theorie.bestanden) },
      { titel: 'Praxis: Bediene den Brenner', bau: (st, c) => szPraxis(st.praxis || (st.praxis = {}), c), fertig: st => !!(st.praxis && st.praxis.bestanden) },
      { titel: 'Dein Führerschein', bau: () => schein(), fertig: () => scheinDa() }],
    zusammenfassung: st => [st.theorie && st.theorie.versuche ? `Theorie: ${st.theorie.bestanden ? 'bestanden' : 'noch nicht bestanden'}, bestes Ergebnis ${st.theorie.best} von 10 Punkten` : 'Theorie: noch nicht versucht', st.praxis && st.praxis.versuche ? `Praxis am Modell: ${st.praxis.bestanden ? 'bestanden' : 'noch nicht bestanden'}` : 'Praxis am Modell: noch nicht versucht'] },
  { id: 's7', nr: '★', titel: 'Drei Brenner im Vergleich', kurz: 'Bonus', min: 0, bonus: true, ab: 'AB 1: erster Abschnitt', auftrag: () => abBox(1, ['Für Schnelle: Vergleiche die drei Brenner von AB 1.']),
    teile: [
      { titel: 'Schau dir die Brenner an', bau: szVergleich, fertig: st => (st.drei || []).length >= 3 },
      { titel: 'Welcher Brenner passt?', bau: (st, c) => bausteinZuordnen(st, 'zb', [{ t: 'Luft regeln mit der Einstellschraube', k: 'teclu' }, { t: 'Kegel unten am Brennerrohr', k: 'teclu' }, { t: 'Luft regeln an den Luftlöchern', k: 'bunsen' }, { t: 'auf AB 2 abgebildet', k: 'bunsen' }, { t: 'hat das Gas im Fuß dabei', k: 'kart' }, { t: 'für Räume ohne Gasanschluss', k: 'kart' }], [{ k: 'teclu', n: 'Teclubrenner' }, { k: 'bunsen', n: 'Bunsenbrenner' }, { k: 'kart', n: 'Kartuschenbrenner' }], c, 'Richtig zugeordnet!'), fertig: st => !!(st.zb && st.zb.ok) },
      { titel: 'Entscheide dich', bau: (st, c) => h('div', null, h('p', { style: 'font-weight:700' }, 'Ihr experimentiert auf dem Schulhof. Welchen Brenner nehmt ihr mit? Begründe.'), bausteinText(st, 'text', { min: 40, chips: ['Wir nehmen den', 'weil', 'Auf dem Schulhof gibt es', 'Die Kartusche'] }, c)), fertig: st => voll(st, 'text', 40) }],
    zusammenfassung: st => [st.zb && st.zb.ok ? 'Drei Brenner verglichen' : null, st.text ? ['TEXT', 'Bonus: Welcher Brenner für den Schulhof?', st.text] : null] }];
const PFLICHT = STATIONEN.filter(s => !s.bonus).length;

/* ---------- Kopf und Ansichten ---------- */
const app = $('#app');
function kopf(titel, unter, tafel) {
  fuell($('#kopf'), h('img', { src: LOGO, alt: 'Gesamtschule Meiderich', width: 300, height: 130 }), h('div', { class: 'titel' }, h('b', null, titel), h('span', null, unter)), !tafel && S.gestartet && S.name ? h('span', { class: 'wer' }, S.name + (S.kurs ? ' · ' + S.kurs : '')) : null, h('button', { class: 'rolle', onclick: () => { location.hash = ''; if (!location.hash) route(); } }, 'Ansicht wechseln'));
}
function startseite() {
  document.body.classList.remove('tafelmodus'); kopf('Der Gasbrenner', 'Chemie · Jahrgang 7'); $('#kopf .rolle').remove();
  fuell(app, h('div', { class: 'held' }, h('div', { class: 'worte' }, h('h1', null, 'Der Gasbrenner'), h('p', null, 'Lerne dein erstes Laborgerät kennen. Baue es zusammen, stelle die Flamme ein und mach den Brennerführerschein.')), szHeld().el),
    h('div', { class: 'rollen' }, h('button', { class: 'r1', onclick: () => location.hash = 'lernen' }, h('b', null, 'Ich bin Schüler/in'), h('span', null, '6 Stationen mit 3D-Modellen, Prüfung und Führerschein')), h('button', { class: 'r2', onclick: () => location.hash = 'tafel' }, h('b', null, 'Lehrkraft · Smartboard'), h('span', null, 'Ablauf, 3D-Modelle für die Tafel, Lösungen und Prüfungsliste'))));
}
function lernen() {
  document.body.classList.remove('tafelmodus'); kopf('Der Gasbrenner', 'Chemie · Jahrgang 7'); if (!S.gestartet) return anmeldung(); S.cur === 'ende' ? abschluss() : zeigeStation(S.cur);
}
function anmeldung() {
  const n = h('input', { type: 'text', id: 'feld-name', autocomplete: 'off', placeholder: 'z. B. Alex', maxlength: 40 }), k = h('input', { type: 'text', id: 'feld-klasse', autocomplete: 'off', placeholder: 'z. B. 7b', maxlength: 12 }), f = h('div'); n.value = S.name; k.value = S.kurs;
  const los = () => { if (!n.value.trim()) { fuell(f, fbox('no', 'Trage deinen Vornamen ein. Er steht später auf deinem Führerschein.')); n.focus(); return; } S.name = n.value.trim(); S.kurs = k.value.trim(); S.gestartet = true; sichern(); lernen(); scrollTo(0, 0); };
  fuell(app, h('div', { class: 'karte' }, h('h2', null, 'Willkommen im Chemielabor!'), h('p', null, 'Leg AB 1 (Infotext) und AB 2 (Brennercheckliste) neben dein iPad. Arbeite die Stationen der Reihe nach durch.'), h('p', { class: 'hinweis' }, 'Hier übst du am Modell. Danach bekommst du einen echten Brenner.'),
    h('div', { style: 'display:grid;gap:12px;max-width:420px' }, h('label', { for: 'feld-name' }, h('b', null, 'Vorname'), n), h('label', { for: 'feld-klasse' }, h('b', null, 'Klasse'), k), f, h('button', { class: 'btn', onclick: los }, 'Los geht’s →')), h('p', { style: 'color:var(--grau);font-size:.92rem;margin-top:14px' }, 'Deine Antworten bleiben nur auf diesem Gerät. Am Ende speicherst du sie als PDF.')));
}
function leiste() {
  const l = h('nav', { class: 'leiste', 'aria-label': 'Stationen' }, STATIONEN.map((s, i) => { const t = S.status[s.id], offen = s.bonus ? S.reach >= PFLICHT : i <= S.reach; return h('button', { class: (S.cur === i ? 'akt ' : '') + (t || ''), disabled: !offen, 'aria-current': S.cur === i ? 'step' : null, onclick: () => geh(i) }, (t === 'fertig' ? '✓ ' : t === 'skip' ? '⏭ ' : !offen ? '🔒 ' : '') + s.nr + ' ' + s.kurz); }), h('button', { class: 'abschluss' + (S.cur === 'ende' ? ' akt' : ''), onclick: () => geh('ende') }, '💾 Speichern'));
  requestAnimationFrame(() => { const a = $('.akt', l); if (a) l.scrollLeft = a.offsetLeft - l.offsetLeft - 60; }); return l;
}
function geh(i) { S.cur = i; sichern(); lernen(); scrollTo(0, 0); }
function zeigeStation(i) {
  const s = STATIONEN[i], st = D(s.id), teile = h('div'), fuss = h('div', { class: 'fuss' }), gebaut = [], nav = h('div', null, leiste());
  const fertigBis = () => { let n = 0; while (n < s.teile.length && s.teile[n].fertig(st)) n++; return n; };
  const aktualisieren = () => {
    const n = Math.max(fertigBis(), 0), zeig = Math.min(s.teile.length, n + 1);
    while (gebaut.length < zeig || gebaut.length < (st._teile || 0)) { const t = s.teile[gebaut.length], k = h('span', { class: 'haken' }), nr = gebaut.length + 1, el = h('section', { class: 'teil' + (gebaut.laeuft ? ' neu' : '') }, h('h3', null, h('span', { class: 'tn' }, `Teil ${nr}`), t.titel, k), t.bau(st, aendern)); gebaut.push({ el, k, t }); teile.append(el); if (gebaut.laeuft) setTimeout(() => el.scrollIntoView({ behavior: Drei.ruhig ? 'auto' : 'smooth', block: 'start' }), 900); }
    st._teile = Math.max(st._teile || 0, gebaut.length); gebaut.forEach(g => g.k.textContent = g.t.fertig(st) ? '✓ erledigt' : '');
    const f = s.teile.filter(t => t.fertig(st)).length, alles = f === s.teile.length; if (alles && !s.bonus) S.reach = Math.max(S.reach, i + 1); if (alles && S.status[s.id] !== 'fertig') { S.status[s.id] = 'fertig'; fuell(nav, leiste()); } const letzte = i === PFLICHT - 1;
    fuell(fuss, h('div', { class: 'fortschritt' }, `${f} von ${s.teile.length} Teilen erledigt`, h('div', { class: 'balken' }, h('i', { style: `width:${f / s.teile.length * 100}%` }))), h('div', { class: 'zeile' },
      !alles ? h('button', { class: 'btn leise', onclick: () => { S.status[s.id] = 'skip'; if (!s.bonus) S.reach = Math.max(S.reach, i + 1); geh(s.bonus || letzte ? 'ende' : i + 1); } }, 'Später machen ⏭') : null, alles && letzte ? h('button', { class: 'btn or', onclick: () => geh(PFLICHT) }, '★ Bonus-Station') : null,
      h('button', { class: 'btn' + (letzte || s.bonus ? ' mag' : ''), disabled: !alles, onclick: () => geh(letzte || s.bonus ? 'ende' : i + 1) }, letzte || s.bonus ? 'Zum Speichern →' : 'Station fertig – weiter →'))); sichern();
  };
  const aendern = () => aktualisieren();
  fuell(app, nav, h('div', { class: 'karte' }, h('div', { class: 'stkopf' + (s.bonus ? ' bonus' : '') }, h('div', { class: 'nr' }, s.nr), h('div', null, h('h2', null, s.titel), h('div', { class: 'meta' }, (s.min ? `⏱ etwa ${s.min} Minuten · ` : 'ohne Zeit · ') + s.ab))), s.auftrag(), teile, fuss));
  aktualisieren(); gebaut.laeuft = true;
}

/* ---------- Abschluss ---------- */
function ergebnisAbschnitte() { return STATIONEN.map(s => ({ titel: (s.bonus ? '★ Bonus: ' : `Station ${s.nr}: `) + s.titel, status: S.status[s.id], zeilen: S.data[s.id] ? s.zusammenfassung(S.data[s.id]).filter(Boolean) : [] })).filter(a => a.zeilen.length || a.status); }
const GEFUEHL = [['sicher', '😀', 'Ich fühle mich sicher.'], ['mittel', '😐', 'Ich möchte noch üben.'], ['hilfe', '😟', 'Ich brauche Hilfe.']];
function ergebnisText() { return ['Der Gasbrenner – ' + S.name + (S.kurs ? ', ' + S.kurs : '') + ', ' + heute(), scheinDa() ? 'Brennerführerschein am Modell: bestanden' : 'Brennerführerschein am Modell: noch offen', '', ...ergebnisAbschnitte().flatMap(a => [a.titel, ...a.zeilen.map(z => Array.isArray(z) ? `- ${z[1]}\n  ${z[2]}` : '- ' + z), '']), S.exit.text ? 'Meine wichtigste Regel:\n' + S.exit.text : '', S.exit.gefuehl ? 'Selbsteinschätzung: ' + GEFUEHL.find(g => g[0] === S.exit.gefuehl)[2] : ''].join('\n').trim(); }
function ergebnisblatt() { return h('div', { class: 'ergebnisblatt' }, h('h3', null, `Der Gasbrenner – ${S.name}${S.kurs ? ', ' + S.kurs : ''}`), h('p', null, heute()), h('p', null, h('b', null, scheinDa() ? '✅ Brennerführerschein am Modell bestanden' : '⏳ Brennerführerschein noch offen')), ergebnisAbschnitte().map(a => [h('h4', null, a.titel), a.zeilen.map(z => Array.isArray(z) ? [h('p', null, h('b', null, z[1])), h('p', { style: 'white-space:pre-wrap' }, z[2])] : h('p', null, '• ' + z))]), S.exit.text ? [h('h4', null, 'Meine wichtigste Regel'), h('p', { style: 'white-space:pre-wrap' }, S.exit.text)] : null); }
function abschluss() {
  const meld = h('div', { 'aria-live': 'polite' }), ge = h('div', { class: 'gefuehl' }); const zG = () => fuell(ge, ...GEFUEHL.map(g => h('button', { class: S.exit.gefuehl === g[0] ? 'sel' : '', 'aria-pressed': S.exit.gefuehl === g[0] ? 'true' : 'false', onclick: () => { S.exit.gefuehl = g[0]; sichern(); zG(); } }, h('span', null, g[1]), g[2]))); zG();
  fuell(app, leiste(), h('div', { class: 'karte' }, h('h2', null, scheinDa() ? 'Geschafft! Dein Führerschein ist fertig.' : 'So weit bist du gekommen'), scheinDa() ? schein() : null, h('ul', { class: 'uebersicht', style: 'margin-top:14px' }, STATIONEN.map((s, i) => { const offen = s.bonus ? S.reach >= PFLICHT : i <= S.reach; return h('li', null, h('button', { disabled: !offen, onclick: () => geh(i) }, h('span', null, `${s.nr} ${s.titel}`), h('b', null, S.status[s.id] === 'fertig' ? '✅' : S.status[s.id] === 'skip' ? '⏭ noch offen' : offen ? '⏳' : '🔒'))); }))),
    h('div', { class: 'karte' }, h('h3', null, 'Exit-Ticket'), h('p', null, 'Welche Regel am Brenner ist für dich die wichtigste? Warum?'), bausteinText(S.exit, 'text', { min: 30, chips: ['Am wichtigsten finde ich,', 'weil', 'Sonst kann'] }, sichern), h('p', { style: 'font-weight:700;margin-top:14px' }, 'Wie sicher fühlst du dich mit dem Brenner?'), ge),
    h('div', { class: 'speichern' }, h('h3', null, 'Ergebnis speichern'), h('ol', null, h('li', null, 'Tippe auf „PDF speichern“.'), h('li', null, 'Öffne deine TaskCards-Pinnwand.'), h('li', null, 'Tippe auf ＋, dann auf Datei, und wähle das PDF aus.')), h('div', { class: 'zeile' }, h('button', { class: 'btn or', onclick: async e => { const b = e.currentTarget; b.disabled = true; fuell(meld, fbox('info', 'Das PDF wird erstellt …')); let r; try { r = await speichereDatei('Gasbrenner_' + (S.name || 'Ergebnis').replace(/[^\wäöüÄÖÜß-]+/g, '_') + '.pdf', schuelerPDF().output('blob')); } catch (x) { r = { ok: false, text: 'Das PDF konnte nicht erstellt werden. Kopiere dein Ergebnis als Text.' }; } b.disabled = false; fuell(meld, fbox(r.ok ? 'ok' : 'no', r.text)); } }, '💾 PDF speichern'), h('button', { class: 'btn zwei', onclick: () => kopieren(ergebnisText(), meld) }, 'Ergebnis als Text kopieren'), h('button', { class: 'btn zwei', onclick: () => dialog(ergebnisblatt(), true) }, 'Ergebnisblatt groß anzeigen')), meld),
    h('div', { class: 'zeile' }, h('button', { class: 'btn leise', onclick: () => bestaetigen('Alle Antworten und der Führerschein auf diesem Gerät werden gelöscht.', 'Ja, alles löschen', () => { S = LEER(); LS.del(KEY_S); lernen(); scrollTo(0, 0); }) }, 'Für nächste Person zurücksetzen')));
}

/* ---------- Speichern und PDF ---------- */
let downloadsNS;
async function holeDownloads() { if (downloadsNS !== undefined) return downloadsNS; if (!(window.claude && typeof window.claude.use === 'function')) return null; try { downloadsNS = await window.claude.use('downloads'); } catch (e) { downloadsNS = null; } return downloadsNS; }
async function speichereDatei(name, blob) {
  const dl = await holeDownloads();
  if (dl) { try { await dl.save({ filename: name, data: blob }); return { ok: true, text: '✅ Gespeichert. Du findest das PDF in der App „Dateien“ unter Downloads.' }; } catch (e) { return { ok: false, text: e && e.code === 'declined' ? 'Speichern abgebrochen. Tippe noch einmal auf „PDF speichern“.' : 'Speichern ist hier gerade nicht möglich. Kopiere den Text oder mach ein Bildschirmfoto vom Ergebnisblatt.' }; } }
  if (!window.claude) { const u = URL.createObjectURL(blob), a = h('a', { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); return { ok: true, text: '✅ Das PDF wurde heruntergeladen.' }; }
  return { ok: false, text: 'In dieser Ansicht kann kein PDF gespeichert werden. Kopiere den Text oder mach ein Bildschirmfoto vom Ergebnisblatt.' };
}
function kopieren(text, ziel) {
  const notfall = () => { const t = h('textarea', { readonly: true, 'aria-label': 'Text zum Kopieren' }); t.value = text; fuell(ziel, fbox('info', 'Markiere den Text und kopiere ihn.'), t); t.focus(); t.select(); };
  try { navigator.clipboard.writeText(text).then(() => fuell(ziel, fbox('ok', '✅ Der Text ist kopiert. Du kannst ihn jetzt einfügen.')), notfall); } catch (e) { notfall(); }
}
const pdfSicher = t => String(t ?? '').replace(/[„“”]/g, '"').replace(/[‚‘’]/g, "'").replace(/[–—]/g, '-').replace(/→/g, '->').replace(/≈/g, 'ca.').replace(/≥/g, '>=').replace(/…/g, '...').replace(/[★]/g, '*').replace(/[\u{1F000}-\u{1FAFF}\u{2300}-\u{23FF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '');
function pdfSchreiber(orient) {
  const { jsPDF } = window.jspdf, d = new jsPDF({ orientation: orient || 'p', unit: 'mm', format: 'a4' }), B = d.internal.pageSize.getWidth(), H = d.internal.pageSize.getHeight(), R = 16;
  const P = { d, B, H, R, y: 20, platz(n) { if (P.y + n > H - 16) { d.addPage(); P.y = 18; } }, text(t, o) { o = Object.assign({ g: 11, fett: false, f: [22, 33, 46], x: R, b: B - 2 * R, ab: 1.5 }, o); d.setFont('helvetica', o.fett ? 'bold' : 'normal'); d.setFontSize(o.g); d.setTextColor(...o.f); const zh = o.g * .46; for (const z of d.splitTextToSize(pdfSicher(t), o.b)) { P.platz(zh); d.text(z, o.x, P.y + zh * .75); P.y += zh; } P.y += o.ab; },
    balken(t, f) { P.platz(26); P.y += 2; d.setFillColor(...(f || [0, 106, 179])); d.roundedRect(R, P.y, B - 2 * R, 8, 1.6, 1.6, 'F'); d.setFont('helvetica', 'bold'); d.setFontSize(12); d.setTextColor(255, 255, 255); d.text(pdfSicher(t), R + 3, P.y + 5.6); P.y += 10.5; },
    kasten(titel, t, f) { P.text(titel, { fett: true, ab: .5 }); d.setFont('helvetica', 'normal'); d.setFontSize(11); let z = d.splitTextToSize(pdfSicher(t), B - 2 * R - 8); while (z.length) { P.platz(14); const n = Math.max(1, Math.min(z.length, Math.floor((H - 20 - P.y) / 5.1))), s = z.splice(0, n); d.setDrawColor(...(f || [173, 0, 124])); d.setLineWidth(.5); d.roundedRect(R, P.y, B - 2 * R, n * 5.1 + 4, 2, 2, 'S'); d.setTextColor(22, 33, 46); d.setFont('helvetica', 'normal'); d.setFontSize(11); s.forEach((q, i) => d.text(q, R + 4, P.y + 5.6 + i * 5.1)); P.y += n * 5.1 + 7; if (z.length) { d.addPage(); P.y = 18; } } },
    fusszeilen(t) { const n = d.getNumberOfPages(); for (let i = 1; i <= n; i++) { d.setPage(i); d.setFont('helvetica', 'normal'); d.setFontSize(9); d.setTextColor(91, 103, 118); d.text(pdfSicher(t), R, H - 8); d.text(`Seite ${i} von ${n}`, B - R, H - 8, { align: 'right' }); } },
    kopf(titel, unter) { d.setFillColor(13, 27, 42); d.rect(0, 0, B, 26, 'F'); d.setFillColor(247, 184, 0); d.rect(0, 26, B, 1.4, 'F'); d.setFont('helvetica', 'bold'); d.setFontSize(18); d.setTextColor(255, 255, 255); d.text(pdfSicher(titel), R, 12); d.setFont('helvetica', 'normal'); d.setFontSize(11); d.text(pdfSicher(unter), R, 19.5); try { d.addImage(LOGO, 'PNG', B - R - 39, 4.5, 39, 17); } catch (e) {} P.y = 34; } };
  return P;
}
function pdfSchein(P) {
  const { d, B, R } = P, y = P.y, b = B - 2 * R, q = S.data.s6; d.setFillColor(247, 196, 40); d.setDrawColor(43, 32, 0); d.setLineWidth(1); d.roundedRect(R, y, b, 62, 5, 5, 'FD'); d.setTextColor(43, 32, 0); d.setFont('helvetica', 'bold'); d.setFontSize(21); d.text('BRENNERFÜHRERSCHEIN', R + 7, y + 13);
  [['Name', S.name], ['Klasse', S.kurs || '-'], ['Theorie', `${q.theorie.best} von 10 Punkten`], ['Praxis am Modell', q.praxis.fehler ? 'bestanden, 1 Fehler' : 'bestanden, ohne Fehler'], ['Datum', q.praxis.datum || heute()]].forEach(([a, c], i) => { d.setFontSize(11.5); d.setFont('helvetica', 'normal'); d.text(a, R + 7, y + 22.5 + i * 6.2); d.setFont('helvetica', 'bold'); d.text(d.splitTextToSize(pdfSicher(c), 78)[0], R + 45, y + 22.5 + i * 6.2); });
  const im = brennerBild(); if (im) { d.addImage(im, 'JPEG', R + b - 45, y + 5, 39, 52); d.rect(R + b - 45, y + 5, 39, 52, 'S'); } d.setLineWidth(.3); d.line(R + 7, y + 57, R + 78, y + 57); d.setFont('helvetica', 'normal'); d.setFontSize(8.5); d.text('Prüfung am echten Brenner: Datum, Unterschrift Lehrkraft', R + 7, y + 60.4); P.y = y + 68;
}
function schuelerPDF() {
  const P = pdfSchreiber('p'); P.kopf('Der Gasbrenner', `${S.name}${S.kurs ? ' · ' + S.kurs : ''} · ${heute()}`); if (scheinDa()) pdfSchein(P);
  for (const a of ergebnisAbschnitte()) { P.balken(a.titel + (a.status === 'skip' ? ' (noch offen)' : ''), a.titel.startsWith('★') ? [160, 115, 0] : undefined); for (const z of a.zeilen) Array.isArray(z) ? P.kasten(z[1], z[2]) : P.text('• ' + z, { ab: .8 }); P.y += 1; }
  if (S.exit.text || S.exit.gefuehl) { P.balken('Exit-Ticket', [173, 0, 124]); if (S.exit.text) P.kasten('Meine wichtigste Regel am Brenner', S.exit.text); if (S.exit.gefuehl) P.text('Selbsteinschätzung: ' + GEFUEHL.find(g => g[0] === S.exit.gefuehl)[2]); }
  P.fusszeilen('Der Gasbrenner · Gesamtschule Meiderich'); return P.d;
}
