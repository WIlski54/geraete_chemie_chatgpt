/* ===== Interaktive 3D-Szenen ===== */
const { TEILE, NAMEN } = Mod;
const FARBE_TEIL = {};
const TEILINFO = {
  rohr: 'Hier mischen sich Gas und Luft. Oben an der Öffnung verbrennt das Gemisch.',
  duese: 'Die Öffnung ist sehr eng. Das Gas strömt in einem feinen Strahl nach oben.',
  luft: 'Damit regelst du die Luftzufuhr. Drehst du sie nach unten, strömt mehr Luft ein.',
  gas: 'Mit dieser Schraube stellst du ein, wie viel Gas in den Brenner strömt.',
  fuss: 'Der schwere Fuß gibt dem Brenner einen sicheren Stand.',
  schlauch: 'Er leitet das Gas vom Gashahn am Tisch zum Brenner. Er darf keinen Riss und keinen Knick haben.',
  schelle: 'Sie sichert den Schlauch. So kann er nicht vom Brenner abrutschen.'
};
const bild3 = (src, alt, k) => src ? h('img', { src, alt: alt || '', class: k }) : null;
const teilFoto = id => Drei.foto('teil-' + id, () => id === 'schlauch' ? Mod.schlauchRolle() : (() => { const B = Mod.baueTeclu({ schlauch: false }); return B.teile[id]; })(), id === 'gas' ? { theta: -.7 } : {});
const FL = [
  { id: 'leuchtend', name: 'leuchtende Flamme', luft: 0, zufuhr: 'geschlossen', aus: 'gelb-orange, flackert, gut sichtbar', wozu: 'für kurze Pausen' },
  { id: 'nicht', name: 'nicht leuchtende Flamme', luft: .5, zufuhr: 'ein Stück geöffnet', aus: 'blau, schlecht zu sehen', wozu: 'für die meisten Versuche' },
  { id: 'rauschend', name: 'rauschende Flamme', luft: 1, zufuhr: 'ganz geöffnet', aus: 'blau, innerer und äußerer Kegel, rauscht laut', wozu: 'wenn es sehr heiß sein muss' }
];
const flammenFoto = i => Drei.foto('flamme-' + i, s => {
  const g = new THREE.Group(), B = Mod.baueTeclu({ schlauch: false }), f = Mod.baueFlamme(); B.setLuft(FL[i].luft); f.gruppe.position.y = 15.5; f.u.uT.value = [1.7, 2.4, 3.1][i]; f.setze(FL[i].luft, 1); g.add(B.gruppe, f.gruppe); g.userData.f = f; s.userData.f = f; return g;
}, { w: 300, h: 400, grund: 'dunkel', ziel: [0, 18.6, 0], sichtH: 19, theta: 0, phi: 1.5, vorher: null });

/* Startbild */
function szHeld() {
  const b = new Drei.Buehne({ grund: 'dunkel', knoepfe: false, ziel: [1.5, 13.2, 0], sichtH: 30, sichtB: 17, theta: .45, phi: 1.38, titel: 'Teclubrenner mit Flamme' });
  const B = Mod.baueTeclu(), f = Mod.baueFlamme(), hahn = Mod.baueGashahn(); hahn.position.x = 11.5; f.gruppe.position.y = 15.5; b.szene.add(B.gruppe, hahn, f.gruppe, Mod.boden(20, 0x2a3f52)); B.setGas(1); b.dauer = true; b.lauf.push(f.lauf);
  b.lauf.push((dt, t) => { const z = t % 21, s = (a, e) => THREE.MathUtils.smoothstep(z, a, e); const l = .5 * s(6, 7.5) + .5 * s(12, 13.5) - s(19, 20.5); f.setze(l, 1); B.setLuft(l); });
  return b;
}

/* S1: Bauteile entdecken */
function szTeile(st, neu) {
  st.gesehen = st.gesehen || []; const REIHE = ['rohr', 'duese', 'luft', 'gas', 'fuss', 'schlauch', 'schelle']; let akt = null, ex = 1;
  const b = new Drei.Buehne({ ziel: [2.2, 10, 0], sichtH: 26, sichtB: 19, verh: 1.05, theta: .3, phi: 1.3, titel: 'Teclubrenner, auseinandergezogen' }), B = Mod.baueTeclu(); b.szene.add(B.gruppe, Mod.boden(18)); B.explosion(1);
  const ORT = { rohr: [1.2, 12, .3], duese: [0, 5.8, .4], luft: [-2.1, .2, 1], gas: [-2.8, 0, .4], fuss: [-2.4, .7, 3], schlauch: [7, 1, .5], schelle: [.6, .9, .4] }, NEB = { rohr: [52, 0], duese: [58, -34], luft: [-52, -14], gas: [-60, 6], fuss: [-46, 34], schlauch: [10, 44], schelle: [56, -22] };
  const punkte = {}, panel = h('div', { class: 'infopanel', 'aria-live': 'polite' }), liste = h('div', { class: 'punktliste' });
  const zeige = id => {
    akt = id; if (!st.gesehen.includes(id)) { st.gesehen.push(id); neu(); } B.leuchte(id); b.male();
    fuell(panel, h('h4', null, NAMEN[id]), h('p', null, TEILINFO[id]), h('p', { class: 'zaehler', style: 'text-align:left;margin:0' }, st.gesehen.length < 7 ? `${st.gesehen.length} von 7 Bauteilen entdeckt` : '✅ Alle 7 Bauteile entdeckt!')); male();
  };
  const male = () => { REIHE.forEach((id, i) => { const k = id === akt ? ' akt' : st.gesehen.includes(id) ? ' fertig' : ''; punkte[id].el.className = 'b3-p' + k; liste.children[i].className = k.trim(); }); };
  REIHE.forEach((id, i) => { const g = B.teile[id], v = new THREE.Vector3(...ORT[id]);
    punkte[id] = b.punkt(() => id === 'schlauch' ? g.position.clone().add(v) : id === 'rohr' || id === 'duese' || id === 'fuss' ? g.position.clone().add(v) : g.position.clone().add(v), String(i + 1), { onclick: () => zeige(id), 'aria-label': 'Bauteil ' + (i + 1) }); b.klick.push(g);
    liste.append(h('button', { onclick: () => zeige(id), 'aria-label': 'Bauteil ' + (i + 1) }, String(i + 1))); });
  REIHE.forEach(id => { [punkte[id].dx, punkte[id].dy] = NEB[id]; });
  b.onTipp = id => { if (id) zeige(id); };
  const k = b.zusatz('Zusammensetzen', () => { const v = ex; ex = ex ? 0 : 1; k.textContent = ex ? 'Zusammensetzen' : 'Auseinanderziehen'; b.tween(1.1, x => B.explosion(v + (ex - v) * x)); });
  panel.append(h('h4', null, 'Tippe die Zahlen 1 bis 7 an.'), h('p', null, 'Du erfährst dann, wie das Bauteil heißt und was es macht.')); male();
  return h('div', { class: 'b3-zwei' }, b.el, h('div', null, liste, panel));
}

/* S2: Brenner zusammenbauen */
const ORTE = { mitte: 'auf den Tisch', links: 'links', oben: 'oben', rechts: 'rechts' };
const DOCK = { fuss: 'mitte', gas: 'links', duese: 'oben', luft: 'oben', rohr: 'oben', schlauch: 'rechts', schelle: 'rechts' };
const VORHER = { gas: ['fuss'], duese: ['fuss'], luft: ['fuss'], rohr: ['duese', 'luft'], schlauch: ['fuss'], schelle: ['schlauch'] };
const WARUM = { fuss: 'Fang mit dem Brennerfuß an. Alles andere wird daran befestigt.', duese: 'Halt! Unter dem Rohr fehlt noch die Gasdüse. Später kommst du nicht mehr daran.', luft: 'Halt! Unter dem Rohr fehlt noch die Einstellschraube für die Luft.', schlauch: 'Die Schelle hält den Schlauch fest. Also muss zuerst der Schlauch dran.' };
const HINW = { fuss: 'Der Fuß steht ganz unten auf dem Tisch.', gas: 'Links am Brennerfuß ist eine Öffnung für die Gasregulierung.', duese: 'Das Gas soll nach oben strömen. Wo gehört die Düse hin?', luft: 'Die Scheibe hat innen ein Gewinde. Sie wird von oben aufgedreht.', rohr: 'Das Rohr steht aufrecht. Oben kommt die Flamme heraus.', schlauch: 'Such den gerippten Anschluss am Brennerfuß.', schelle: 'Die Schelle sitzt dort, wo der Schlauch auf dem Brenner steckt.' };
const DAZU = { fuss: 'Der Brennerfuß steht sicher.', gas: 'Die Gasregulierung ist eingeschraubt.', duese: 'Die Gasdüse sitzt.', luft: 'Die Einstellschraube ist aufgedreht.', rohr: 'Das Brennerrohr steht.', schlauch: 'Der Gasschlauch ist aufgeschoben.', schelle: 'Die Schlauchschelle sitzt fest.' };
function szBauen(st, neu) {
  st.gesetzt = st.gesetzt || []; let wahl = null, bes = false, patzer = 0; const BAUREIHE = mischen(TEILE, 5);
  const b = new Drei.Buehne({ ziel: [2.6, 7.6, 0], sichtH: 19.5, sichtB: 24, theta: .22, phi: 1.3, verh: 1.4, titel: 'Werkbank: Teclubrenner zusammenbauen' }), B = Mod.baueTeclu(), hahn = Mod.baueGashahn(), rolle = Mod.schlauchRolle(); hahn.position.x = 11.5; rolle.visible = false; b.szene.add(B.gruppe, hahn, rolle, Mod.boden(20));
  const mitte = {}, HAND = [-6, 10.6, 3]; for (const id of TEILE) { const c = new THREE.Box3().setFromObject(B.teile[id]).getCenter(new THREE.Vector3()); mitte[id] = [HAND[0] - c.x, HAND[1] - c.y, HAND[2] - c.z]; B.teile[id].visible = st.gesetzt.includes(id); }
  const s = B.teile.schlauch.userData.netz, voll = s.geometry.index.count, spitze = () => st.gesetzt.includes('rohr') ? 16.4 : st.gesetzt.includes('duese') ? 7.2 : 5.8;
  const POS = { mitte: () => new THREE.Vector3(0, .8, 2), links: () => new THREE.Vector3(-2, 2.4, .6), oben: () => new THREE.Vector3(0, spitze(), 0), rechts: () => new THREE.Vector3(st.gesetzt.includes('schlauch') ? 2.6 : 3.4, st.gesetzt.includes('schlauch') ? 3.4 : 2.4, .4) };
  const docks = {}; for (const o in ORTE) docks[o] = b.punkt(POS[o], '＋', { class: 'b3-p dock', onclick: () => setze(o), 'aria-label': 'Hier einbauen: ' + ORTE[o] });
  const wohin = h('div', { class: 'zeile', style: 'margin:8px 0' }), tablett = h('div', { class: 'teile' }), ende = h('div');
  const zeichne = () => {
    const fertig = st.gesetzt.length === 7;
    for (const o in ORTE) { const da = !!wahl && !bes && (st.gesetzt.includes('fuss') ? o !== 'mitte' : o === 'mitte'); docks[o].el.hidden = !da; docks[o].el.classList.toggle('hilfe', da && patzer >= 2 && DOCK[wahl] === o); }
    fuell(wohin, ...(wahl && !bes ? [h('b', null, `${NAMEN[wahl]} – wohin?`), ...Object.keys(ORTE).filter(o => st.gesetzt.includes('fuss') ? o !== 'mitte' : o === 'mitte').map(o => h('button', { class: 'btn klein ' + (patzer >= 2 && DOCK[wahl] === o ? 'gr' : 'zwei'), onclick: () => setze(o) }, ORTE[o]))] : []));
    fuell(tablett, ...(fertig ? [] : BAUREIHE.map(id => { const w = st.gesetzt.includes(id); return h('button', { class: w ? 'weg' : id === wahl ? 'sel' : '', disabled: w || bes, onclick: () => nimm(id), 'aria-pressed': id === wahl ? 'true' : 'false' }, bild3(teilFoto(id), ''), w ? '✓ ' + NAMEN[id] : NAMEN[id]); })));
    fuell(ende, ...(fertig ? [h('div', { class: 'fb ok' }, h('b', null, 'Dein Brenner ist fertig! '), 'Er hat jetzt alle 7 Bauteile. Drehe ihn und schau hinein.'), h('div', { class: 'zeile', style: 'margin-top:10px' }, h('button', { class: 'btn zwei klein', onclick: () => { st.gesetzt = []; st.gebaut = true; wahl = null; B.setSchnitt(false); schnitt.classList.remove('an'); for (const i of TEILE) B.teile[i].visible = false; b.melde('Neuer Versuch: Wähle ein Bauteil aus.'); neu(); zeichne(); b.male(); } }, 'Noch einmal bauen'))] : []));
    schnitt.hidden = !fertig;
  };
  const inHand = id => { for (const i of TEILE) if (!st.gesetzt.includes(i)) B.teile[i].visible = false; rolle.visible = false; if (!id) return; if (id === 'schlauch') { rolle.visible = true; rolle.scale.setScalar(1); rolle.position.set(HAND[0], HAND[1] - 1, HAND[2]); } else { B.teile[id].visible = true; B.versatz(id, ...mitte[id]); } };
  const nimm = id => { if (bes) return; wahl = id; patzer = 0; if (id !== 'fuss' && !st.gesetzt.includes('fuss')) { b.melde(WARUM.fuss, 'no'); wahl = null; inHand(null); zeichne(); b.male(); return; } inHand(id); b.melde(`${NAMEN[id]}: Tippe auf die Stelle, an die das Teil gehört.`); zeichne(); b.male(); };
  const setze = o => {
    if (!wahl || bes) return; const id = wahl;
    if (DOCK[id] !== o) { patzer++; b.melde(`Da passt es nicht. ${HINW[id]}`, 'no'); zeichne(); return; }
    const fehlt = (VORHER[id] || []).find(v => !st.gesetzt.includes(v)); if (fehlt) { b.melde(WARUM[fehlt] || WARUM.fuss, 'no'); wahl = null; inHand(null); zeichne(); b.male(); return; }
    bes = true; zeichne(); const T0 = B.teile[id], a = mitte[id], z = { fuss: [0, 5, 0], gas: [-4.5, 0, 0], duese: [0, 4.5, 0], luft: [0, 5, 0], rohr: [0, 8, 0], schelle: [0, 3.6, 0] }[id];
    const fertig = () => { bes = false; wahl = null; if (!st.gesetzt.includes(id)) st.gesetzt.push(id); if (id === 'schlauch') { rolle.visible = false; s.geometry.setDrawRange(0, Infinity); } else B.versatz(id, 0, 0, 0); T0.rotation.set(0, 0, 0); T0.scale.setScalar(1); B.setLuft(0);
      if (st.gesetzt.length === 7) { st.gebaut = true; b.melde('Geschafft! Der Brenner ist komplett.', 'ok'); if (!Drei.ruhig) b.soll.theta += Math.PI * 2; } else b.melde(`${DAZU[id]} Noch ${7 - st.gesetzt.length} ${st.gesetzt.length === 6 ? 'Teil' : 'Teile'}.`, 'ok'); neu(); zeichne(); };
    if (id === 'schlauch') { T0.visible = true; const p = rolle.position.clone(); b.tween(1.5, x => { rolle.position.lerpVectors(p, new THREE.Vector3(5, 1.5, 0), Math.min(1, x * 1.6)); rolle.scale.setScalar(Math.max(.001, 1 - x)); s.geometry.setDrawRange(0, Math.floor(voll * x / 6) * 6); }, fertig); return; }
    b.tween(.7, x => B.versatz(id, ...a.map((v, i) => v + (z[i] - v) * x)), () => b.tween(.9, x => { B.versatz(id, ...z.map(v => v * (1 - x))); if (id === 'duese' || id === 'luft' || id === 'rohr') T0.rotation.y = (1 - x) * Math.PI * (id === 'rohr' ? 1 : 3); if (id === 'gas') T0.rotation.x = (1 - x) * Math.PI * 3; if (id === 'schelle') T0.scale.setScalar(1.35 - .35 * x); }, fertig));
  };
  const schnitt = b.zusatz('✂ Hineinschauen', () => { const an = schnitt.classList.toggle('an'); B.setSchnitt(an); if (an) b.blick({ theta: 0, phi: 1.45 }); b.male(); });
  b.melde(st.gesetzt.length === 7 ? 'Dein Brenner ist fertig.' : 'Wähle ein Bauteil aus.'); zeichne();
  return h('div', { class: 'werkbank' }, h('div', null, b.el), h('div', null, wohin, tablett, ende));
}

/* S2: Schnittbild mit Gas- und Luftweg */
function szStroemung() {
  const b = new Drei.Buehne({ ziel: [4.2, 7.7, 0], sichtH: 18, sichtB: 21, theta: 0, phi: 1.5, verh: 1.4, titel: 'Schnittbild: Weg von Gas und Luft' }), B = Mod.baueTeclu(), hahn = Mod.baueGashahn(), s = Mod.baueStroemung(1); hahn.position.x = 11.5; b.szene.add(B.gruppe, hahn, s.gruppe); B.setSchnitt(true); B.setGas(1); B.setLuft(.9); b.dauer = true; b.lauf.push((d, t) => s.lauf(d, t));
  b.rahmen.append(h('div', { class: 'b3-oben' }, h('span', { class: 'marke rot' }, '▲ Gas'), h('span', { class: 'marke blau' }, '▲ Luft')));
  let auf = true; const setz = (v) => { const a = B.luft; auf = v; k.textContent = v ? 'Luftzufuhr schließen' : 'Luftzufuhr öffnen'; b.melde(v ? 'Luftzufuhr offen: Die Luft strömt durch den Spalt ins Rohr.' : 'Luftzufuhr geschlossen: Nur Gas steigt im Rohr auf.'); b.tween(.8, x => { B.setLuft(a + ((v ? .9 : 0) - a) * x); s.luft = B.luft > .15 ? 1 : 0; }); };
  const k = b.zusatz('Luftzufuhr schließen', () => setz(!auf)); b.setzLuft = setz; b.stroemung = s; b.brenner = B; return b;
}

/* S2: Bunsenbrenner beschriften (AB 2) */
const BUNSEN = [
  { id: 'rohr', wort: 'Brennerrohr', kasten: 'rechts oben', pos: [.9, 11.5, .2] }, { id: 'loch', wort: 'Luftloch', kasten: 'rechts, zweiter Kasten', pos: [0, 5.25, 1.3] },
  { id: 'einlass', wort: 'Gaszufuhr', kasten: 'rechts unten, kleiner Kasten', pos: [4.4, 2.9, .4] }, { id: 'huelse', wort: 'Luftregulierung (drehbare Hülse)', kasten: 'links oben', pos: [-1.4, 6.3, .3] }, { id: 'gas', wort: 'Gasregulierung (Schraube)', kasten: 'links unten', pos: [-3.2, 2.9, .5] }];
function szBunsen(st, neu) {
  st.bun = st.bun || {}; let wahl = null, patzer = st.bunFehl || 0; const b = new Drei.Buehne({ ziel: [.5, 7.8, 0], sichtH: 18.5, sichtB: 13, theta: 0, phi: 1.42, verh: 1, titel: 'Bunsenbrenner mit fünf Zahlen' }), B = Mod.baueBunsen(); b.szene.add(B.gruppe, Mod.boden(16));
  const pk = BUNSEN.map((q, i) => b.punkt(q.pos, String(i + 1), { onclick: () => lege(q.id), 'aria-label': 'Stelle ' + (i + 1) })), woerter = h('div', { class: 'pool' }), plaetze = h('div', { class: 'slots' }), fb = h('div', { 'aria-live': 'polite' }); [[56, 0], [84, -26], [30, 48], [-62, -22], [-30, 48]].forEach((v, i) => { [pk[i].dx, pk[i].dy] = v; });
  let auf = true; const k = b.zusatz('Luftloch schließen', () => { auf = !auf; k.textContent = auf ? 'Luftloch schließen' : 'Luftloch öffnen'; const a = auf ? 0 : 1; b.tween(.7, x => B.setLuft(a + ((auf ? 1 : 0) - a) * x)); });
  const lege = id => {
    if (st.bun[id]) return; if (!wahl) { fuell(fb, h('div', { class: 'fb info' }, 'Tippe zuerst ein Wort an. Tippe dann auf die passende Zahl.')); return; }
    if (wahl === id) { st.bun[id] = 1; wahl = null; fuell(fb, h('div', { class: 'fb ok' }, 'Richtig!')); } else { patzer++; st.bunFehl = patzer; fuell(fb, h('div', { class: 'fb no' }, 'Das passt nicht. Schau dir die Stelle im Modell noch einmal an.', patzer >= 3 ? h('div', { style: 'margin-top:8px' }, h('button', { class: 'btn klein zwei', onclick: () => { BUNSEN.forEach(q => st.bun[q.id] = st.bun[q.id] || 2); wahl = null; fuell(fb, h('div', { class: 'fb info' }, 'Das ist die Lösung. Lies sie dir gut durch.')); zeichne(); neu(); } }, 'Lösung zeigen')) : null)); }
    zeichne(); neu();
  };
  const zeichne = () => {
    fuell(woerter, ...mischen(BUNSEN, 3).filter(q => !st.bun[q.id]).map(q => h('button', { class: 'chip' + (wahl === q.id ? ' sel' : ''), onclick: () => { wahl = q.id; zeichne(); } }, q.wort)));
    fuell(plaetze, ...BUNSEN.map((q, i) => h('button', { class: 'slot' + (st.bun[q.id] ? ' voll' : wahl ? ' ziel' : ''), onclick: () => lege(q.id) }, h('span', { class: 'num' }, String(i + 1)), h('span', null, st.bun[q.id] ? h('b', null, q.wort) : h('span', { class: 'leer' }, 'Wort hier ablegen'), h('small', null, 'AB 2: Kasten ' + q.kasten)))));
    pk.forEach((p, i) => p.el.className = 'b3-p' + (st.bun[BUNSEN[i].id] ? ' fertig' : wahl ? ' puls' : ''));
  }; zeichne();
  return h('div', { class: 'b3-zwei' }, b.el, h('div', null, woerter, plaetze, fb));
}

/* Schlauch im Raum, der sich verbiegen lässt */
function laborSchlauch(b, r) {
  const m = Mod.netz(new THREE.BufferGeometry(), Mod.stoff('gummi')); m.userData.teil = 'schlauch'; b.szene.add(m);
  return { netz: m, setze(p) { m.geometry.dispose(); m.geometry = Mod.schlauchGeo(Mod.schlauchKurve(p), r || .62, 100); } };
}
const misch = (a, b, x) => a.map((p, i) => p.map((v, j) => v + (b[i][j] - v) * x));

/* S3: Arbeitsplatz anschließen */
const AUFBAU = [
  { id: 'matte', t: 'Feuerfeste Unterlage in die Tischmitte legen', ok: 'Die Unterlage liegt sicher in der Tischmitte.' }, { id: 'brenner', t: 'Brenner auf die Unterlage stellen', ok: 'Der Brenner steht stabil.' },
  { id: 'schlauch', t: 'Gasschlauch fest auf den Brenner schieben', ok: 'Der Schlauch sitzt am Brenner.' }, { id: 'schelle', t: 'Schlauchschelle festziehen', ok: 'Der Schlauch kann nicht mehr abrutschen.' },
  { id: 'hahn', t: 'Schlauch am Gashahn des Tisches befestigen', ok: 'Die Gaskupplung schließt fest und dicht.' }, { id: 'pruefen', t: 'Alles prüfen: Schlauch fest? Kein Knick? Beide Regulierungen zu?', ok: 'Alles in Ordnung. Der Arbeitsplatz ist fertig!' }];
const AUFNEIN = { matte: 'Womit schützt du zuerst den Tisch?', brenner: 'Der Brenner steht noch nicht. Woran willst du das befestigen?', schlauch: 'Erst muss der Schlauch auf dem Brenner stecken.', schelle: 'Sichere erst den Schlauch am Brenner. Sonst rutscht er ab, wenn Gas kommt.', hahn: 'Der Schlauch hat noch keinen Gasanschluss am Tisch.' };
function szAufbau(st, neu) {
  st.auf = st.auf || 0; let bes = false; const b = new Drei.Buehne({ ziel: [3.5, 5, 0], sichtH: 24, sichtB: 36, theta: -.12, phi: 1.12, verh: 1.5, titel: 'Arbeitsplatz im Chemieraum' }), L = Mod.baueLabor(false), M = Mod.matte(), B = Mod.baueTeclu({ schlauch: false }), S = laborSchlauch(b); B.gruppe.position.y = .3; b.szene.add(L.gruppe, M, B.gruppe);
  const fest = Mod.laborWeg(0, .3, 0), HX = Mod.HAHN.x, liegt = fest.map((p, i) => i < 5 ? p : [[HX - .6, .66, 2.4], [HX - 2, .66, 5], [HX - 4.5, .66, 6.6], [HX - 7.4, .66, 7]][i - 5]), neben = liegt.map((p, i) => [p[0] + (i < 5 ? 3 - i * .3 : 1), .66, p[2] + (i < 5 ? 3 : 1)]);
  S.setze(st.auf > 4 ? fest : st.auf > 2 ? liegt : neben); M.visible = st.auf > 0; B.gruppe.visible = st.auf > 1; B.teile.schelle.visible = st.auf > 3;
  const kn = h('div', { class: 'bedien' }), fb = h('ol', { class: 'fund', style: 'list-style:none' });
  const zeichne = () => { fuell(kn, ...mischen(AUFBAU, 9).filter(a => AUFBAU.indexOf(a) >= st.auf).map(a => h('button', { onclick: () => mach(AUFBAU.indexOf(a)) }, a.t))); fuell(fb, ...AUFBAU.slice(0, st.auf).map((a, i) => h('li', null, h('b', null, `${i + 1}. ${a.t}`)))); };
  const mach = i => {
    if (bes) return; if (i !== st.auf) { b.melde('Noch nicht. ' + AUFNEIN[AUFBAU[st.auf].id], 'no'); return; } bes = true; const id = AUFBAU[i].id;
    const fertig = () => { bes = false; st.auf++; b.melde(AUFBAU[i].ok, 'ok'); zeichne(); neu(); };
    if (id === 'matte') { M.visible = true; b.tween(.9, x => M.position.set(-20 * (1 - x), 9 * (1 - x), 4 * (1 - x)), fertig); }
    else if (id === 'brenner') { B.gruppe.visible = true; b.tween(1, x => B.gruppe.position.set(-14 * (1 - x), .3 + 9 * Math.sin((1 - x) * 1.57), 0), fertig); }
    else if (id === 'schlauch') b.tween(1.1, x => S.setze(misch(neben, liegt, x)), fertig);
    else if (id === 'schelle') { B.teile.schelle.visible = true; b.tween(.9, x => { B.versatz('schelle', 0, 5 * (1 - x), 0); B.teile.schelle.scale.setScalar(1.4 - .4 * x); }, fertig); }
    else if (id === 'hahn') b.tween(1.4, x => S.setze(misch(liegt, fest, x).map((p, i) => [p[0], Math.max(.66, p[1]) + (i > 5 ? Math.sin(x * 3.14) * 1.5 : 0), p[2]])), () => { S.setze(fest); fertig(); });
    else { b.tween(2.2, x => { b.ist.theta = b.soll.theta = -.12 + Math.sin(x * 6.28) * .5; }, fertig, x => x); }
  };
  b.melde(st.auf >= 6 ? 'Der Arbeitsplatz ist fertig.' : st.auf ? 'Was machst du als Nächstes?' : 'Was machst du zuerst? Wähle einen Schritt aus.'); zeichne(); return h('div', { class: 'werkbank' }, h('div', null, b.el), h('div', null, kn, fb));
}

/* S3: Gefahren finden */
const GEFAHREN = {
  brenner: ['Der Brenner steht an der Tischkante', 'Er kann herunterfallen. Stell ihn in die Tischmitte auf die feuerfeste Unterlage.'],
  heft: ['Papier liegt neben dem Brenner', 'Papier fängt schnell Feuer. Räum alles weg, was brennen kann.'],
  spiritus: ['Spiritus steht neben dem Brenner', 'Spiritus ist leicht entzündbar. Er gehört nie neben eine Flamme.'],
  buch: ['Ein Buch klemmt den Gasschlauch ein', 'Der Schlauch darf nicht eingeklemmt oder geknickt sein.'],
  schelle: ['Der Schlauch sitzt locker', 'Gas kann ausströmen und sich entzünden. Schieb den Schlauch fest auf und zieh die Schelle an.'],
  brille: ['Die Schutzbrille liegt auf dem Tisch', 'Sie gehört auf die Nase, bevor der Brenner brennt.']
};
function szGefahren(st, neu, ohneListe) {
  st.gef = st.gef || []; const G = st.gef, weg = id => G.includes(id), alle = Object.keys(GEFAHREN);
  const b = new Drei.Buehne({ ziel: [.5, 3.6, 2], sichtH: 25, sichtB: 39, theta: -.05, phi: 1.02, verh: 1.5, titel: 'Arbeitsplatz mit sechs Gefahren' }), L = Mod.baueLabor(false), M = Mod.matte(), B = Mod.baueTeclu({ schlauch: false }), S = laborSchlauch(b); M.position.set(2, 0, -1); b.szene.add(L.gruppe, M, B.gruppe);
  const D = { heft: Mod.baueHeft(), spiritus: Mod.baueSpiritus(), buch: Mod.baueBuch(), brille: Mod.baueBrille() }; D.heft.position.set(-9.6, 0, 8); D.heft.rotation.y = .12; D.spiritus.position.set(-4.6, 0, 1.4); D.buch.position.set(11.3, .45, 4); D.buch.rotation.set(.04, -.25, .05); D.brille.position.set(-16.5, 1.35, 1); D.brille.rotation.y = .4; for (const i in D) b.szene.add(D[i]);
  const lose = Mod.baueTeclu({ schlauch: false }).teile.schelle; lose.position.set(4.6, .28, 9.8); lose.rotation.z = Math.PI / 2; lose.userData.teil = 'schelle'; b.szene.add(lose);
  B.gruppe.userData.teil = 'brenner'; B.gruppe.traverse(o => { if (o !== B.gruppe) delete o.userData.teil; }); B.teile.schelle.visible = weg('schelle');
  const Z = { b: weg('brenner') ? 1 : 0, l: weg('schelle') ? 0 : 1, d: weg('buch') ? 0 : 1 };
  const stell = () => { const x = -1 + 3 * Z.b, y = .3 * Z.b, z = 10.2 - 11.2 * Z.b, w = Mod.laborWeg(x, y, z, Z.l, 0); w[4] = w[4].map((v, i) => v + ([11.4, .35, 3.7][i] - v) * Z.d); if (Z.l) w[0][1] -= .5 * Z.l; B.gruppe.position.set(x, y, z); S.setze(w); }; stell();
  D.heft.visible = !weg('heft'); D.spiritus.visible = !weg('spiritus'); D.buch.visible = !weg('buch'); D.brille.visible = !weg('brille'); lose.visible = !weg('schelle');
  const trefferfeld = (o, a, c, d, y) => Mod.treffer(o, a, c, d, y); trefferfeld(D.brille, 7.4, 4, 7, 0); trefferfeld(lose, 3, 3, 3, 0); for (const o of [B.gruppe, L.hahn, M, lose, S.netz, ...Object.values(D)]) b.klick.push(o);
  const kopf = h('div', { class: 'stand' }), liste = h('ul', { class: 'fund' }), zaehl = h('span'), tipp = b.zusatz('💡 Tipp', () => { const o = alle.find(i => !weg(i) && !tipps[i]) || alle.find(i => !weg(i)); if (o) zeigTipp(o); }), tipps = {};
  const ORT = { brenner: () => new THREE.Vector3(B.gruppe.position.x, 3, B.gruppe.position.z + 3.6), heft: () => D.heft.position.clone().setY(.6), spiritus: () => D.spiritus.position.clone().setY(5), buch: () => D.buch.position.clone().setY(2.4), schelle: () => lose.position.clone().setY(1), brille: () => D.brille.position.clone().setY(1.4) };
  const zeigTipp = o => { if (tipps[o]) return; tipps[o] = b.punkt(ORT[o], '?', { class: 'b3-p puls', onclick: () => finde(o), 'aria-label': 'Gefahr anschauen' }); b.melde('Tipp: Schau dir die markierte Stelle genau an.'); };
  const male = () => { zaehl.textContent = `${G.length} von 6 Gefahren gefunden`; fuell(kopf, zaehl); if (!ohneListe) fuell(liste, ...G.map(i => h('li', null, h('b', null, GEFAHREN[i][0]), GEFAHREN[i][1]))); tipp.hidden = G.length > 5; };
  const finde = id => {
    if (weg(id)) return; G.push(id); if (tipps[id]) { tipps[id].weg(); delete tipps[id]; } b.melde(GEFAHREN[id][0] + ': ' + GEFAHREN[id][1], 'ok'); const p = D[id] && D[id].position.clone();
    if (id === 'heft') b.tween(1, x => D.heft.position.set(p.x - 18 * x, p.y + 4 * Math.sin(x * 3.1), p.z), () => D.heft.visible = false);
    else if (id === 'spiritus') b.tween(1.2, x => D.spiritus.position.set(p.x - 20 * x, p.y + 9 * Math.sin(x * 1.57), p.z - 12 * x), () => D.spiritus.visible = false);
    else if (id === 'buch') { b.tween(1.1, x => { D.buch.position.set(p.x + 14 * x, p.y + 7 * Math.sin(x * 2.4), p.z + 4 * x); Z.d = 1 - x; stell(); }, () => D.buch.visible = false); }
    else if (id === 'brille') b.tween(1, x => { D.brille.position.lerpVectors(p, b.kamera.position, x * .9); D.brille.rotation.x = -.4 * x; }, () => D.brille.visible = false);
    else if (id === 'schelle') { const q = lose.position.clone(); b.tween(1, x => { Z.l = 1 - x; stell(); lose.position.set(q.x, q.y + 6 * x, q.z); lose.scale.setScalar(Math.max(.01, 1 - x)); }, () => { lose.visible = false; B.teile.schelle.visible = true; b.male(); }); }
    else if (id === 'brenner') b.tween(1.4, x => { Z.b = x; stell(); });
    if (G.length > 5) b.blick({ z: [2, 6.6, 0], zoom: 1.04 }); male(); neu();
  };
  b.onTipp = (id, p) => { if (id === 'schlauch') id = p && p.x > 7 && !weg('buch') ? 'buch' : !weg('schelle') ? 'schelle' : 'ok'; if (id && GEFAHREN[id] && !weg(id)) finde(id); else if (id) b.melde('Hier ist alles in Ordnung. Such weiter!'); };
  b.melde(G.length > 5 ? 'Alle Gefahren sind beseitigt.' : 'Tippe auf alles, was hier gefährlich ist.'); male(); b.gefahren = { finde, zeigTipp }; return h('div', null, b.el, kopf, liste);
}

/* Rauschen der Flamme */
const Ton = { an: false, ctx: null, g: null, start() { if (this.ctx) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.ctx = new A(), n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = n; s.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .5; this.g = c.createGain(); this.g.gain.value = 0; s.connect(f).connect(this.g).connect(c.destination); s.start(); },
  setze(luft, gas) { if (!this.g) return; const v = this.an ? gas * (.004 + .16 * THREE.MathUtils.smoothstep(luft, .55, 1)) : 0; this.g.gain.setTargetAtTime(v, this.ctx.currentTime, .12); } };

/* S4: Flammen einstellen */
const flammeVon = l => l < .2 ? 0 : l > .3 && l < .74 ? 1 : l > .86 ? 2 : -1;
function flammenBuehne(o) {
  const b = new Drei.Buehne(Object.assign({ grund: 'dunkel', ziel: [0, 13.6, 0], sichtH: 29.5, sichtB: 15, theta: .25, phi: 1.36, verh: .92, titel: 'Brenner mit einstellbarer Flamme' }, o)), B = Mod.baueTeclu(), f = Mod.baueFlamme(); f.gruppe.position.y = 15.5; b.szene.add(B.gruppe, f.gruppe, Mod.boden(18, 0x2a3f52)); B.setGas(1); b.dauer = true; b.lauf.push(f.lauf);
  const r = h('input', { type: 'range', min: 0, max: 100, step: 1, 'aria-label': 'Luftzufuhr einstellen' }), wert = h('span'); let l = .45;
  const setz = v => { l = v; r.value = Math.round(v * 100); f.setze(v, 1); B.setLuft(v); Ton.setze(v, 1); wert.textContent = v < .02 ? 'geschlossen' : v > .98 ? 'ganz geöffnet' : Math.round(v * 100) + ' % geöffnet'; b.male(); if (b.beiLuft) b.beiLuft(v); };
  r.addEventListener('input', () => setz(r.value / 100)); const regler = h('div', { class: 'regler' }, h('div', { class: 'kopfz' }, h('span', null, 'Luftzufuhr'), wert), h('span', null, 'zu'), r, h('span', null, 'auf'));
  const t = b.zusatz('🔇 Ton aus', () => { Ton.start(); Ton.an = !Ton.an; if (Ton.ctx) Ton.ctx.resume(); t.textContent = Ton.an ? '🔊 Ton an' : '🔇 Ton aus'; t.classList.toggle('an', Ton.an); Ton.setze(l, 1); }); b.beimEnde = () => { Ton.an = false; Ton.setze(0, 0); };
  setz(l); return { b, B, f, regler, setz, get luft() { return l; } };
}
function szFlammen(st, neu) {
  st.fl = st.fl || 0; const F = flammenBuehne(), ziele = h('div', { class: 'ziele' }), fb = h('div', { 'aria-live': 'polite' }), auftrag = h('p', { style: 'font-weight:700;margin:6px 0' }), pruef = h('button', { class: 'btn', onclick: () => {
    const i = flammeVon(F.luft); if (i === st.fl) { st.fl++; fuell(fb, h('div', { class: 'fb ok' }, [`Richtig! Die Luftzufuhr ist zu. Die Flamme leuchtet gelb und flackert.`, `Richtig! Etwas Luft strömt ein. Das Leuchten verschwindet, die Flamme ist blau.`, `Richtig! Viel Luft strömt ein. Du siehst zwei Kegel. Diese Flamme ist sehr heiß.`][i])); zeichne(); neu(); }
    else fuell(fb, h('div', { class: 'fb no' }, i < 0 ? 'Du bist genau zwischen zwei Flammen. Dreh noch ein Stück weiter.' : `Das ist die ${FL[i].name}. Gesucht ist die ${FL[st.fl].name}. ${['Schließe die Luftzufuhr ganz.', 'Öffne die Luftzufuhr ungefähr bis zur Hälfte.', 'Öffne die Luftzufuhr ganz.'][st.fl]}`)); } }, 'Flamme prüfen');
  const zeichne = () => { fuell(ziele, ...FL.map((x, i) => h('div', { class: i < st.fl ? 'fertig' : i === st.fl ? 'akt' : '' }, i < st.fl ? bild3(flammenFoto(i), x.name) : h('span', { class: 'leerbild' }, '?'), (i < st.fl ? '✓ ' : '') + x.name))); auftrag.textContent = st.fl < 3 ? `Stelle jetzt die ${FL[st.fl].name} ein.` : 'Du hast alle drei Flammen eingestellt.'; pruef.hidden = st.fl > 2; }; zeichne();
  return h('div', { class: 'b3-zwei' }, F.b.el, h('div', null, auftrag, F.regler, pruef, fb, ziele));
}

/* S4: Temperaturen messen */
const ZONEN = [{ n: 'Innenkegel', w: 300, y: 1.5 }, { n: 'heißeste Zone', w: 1200, y: 4.5 }, { n: 'Außenkegel', w: 800, y: 6.7 }];
function szTemperatur(st, neu) {
  st.temp = st.temp || []; const b = new Drei.Buehne({ grund: 'dunkel', knoepfe: false, fest: true, ziel: [.6, 19.4, 0], sichtH: 12.6, sichtB: 10.5, theta: 0, phi: 1.52, verh: 1.35, titel: 'Rauschende Flamme mit drei Messpunkten' }), B = Mod.baueTeclu({ schlauch: false }), f = Mod.baueFlamme(); f.gruppe.position.y = 15.5; f.setze(1, 1); B.setLuft(1); b.szene.add(B.gruppe, f.gruppe); b.dauer = true; b.lauf.push(f.lauf);
  const F = new THREE.Group(); F.add(Mod.kiste(5, .16, .16, Mod.stoff('stahl'), -2.6, 0, 0), Mod.kiste(1.8, .55, .55, Mod.stoff('dunkel'), -5.4, 0, 0)); F.position.set(-4, 16, .9); b.szene.add(F);
  for (const z of ZONEN) { const m = new THREE.Mesh(new THREE.BoxGeometry(2.6, .05, .05), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.position.set(1.7, 15.5 + z.y, .9); b.szene.add(m); }
  const kacheln = h('div', { class: 'messung' }), zahl = ZONEN.map((z, i) => h('b', null, st.temp.includes(i) ? `ca. ${z.w} °C` : '– – –')); ZONEN.forEach((z, i) => kacheln.append(h('div', null, zahl[i], z.n)));
  const miss = i => { const y = F.position.y, z = ZONEN[i]; b.tween(.6, x => { F.position.y = y + (15.5 + z.y - y) * x; F.position.x = -4 + 4 * x - .1; }, () => { let t = 0; b.tween(.9, x => { zahl[i].textContent = `ca. ${Math.round(z.w * x / 10) * 10} °C`; }, () => { if (!st.temp.includes(i)) { st.temp.push(i); neu(); } pk[i].el.classList.add('fertig'); }); }); };
  const pk = ZONEN.map((z, i) => b.punkt([3.4, 15.5 + z.y, .9], String(i + 1), { class: 'b3-p' + (st.temp.includes(i) ? ' fertig' : ' puls'), onclick: () => miss(i), 'aria-label': 'Messen: ' + z.n }));
  return h('div', null, b.el, h('div', { class: 'zeile' }, ZONEN.map((z, i) => h('button', { class: 'btn zwei klein', onclick: () => miss(i) }, `${i + 1} ${z.n} messen`))), kacheln);
}

/* S5 und S6: Brenner bedienen */
const CHECK = [
  { id: 'brille', t: 'Schutzbrille aufsetzen, Haare nach hinten zusammenbinden', k: 'Schutzbrille aufsetzen und Haare zusammenbinden' }, { id: 'pruefen', t: 'Prüfen: Sind Luftzufuhr und Gasregulierung geschlossen?', k: 'Prüfen, ob Luftzufuhr und Gasregulierung zu sind' },
  { id: 'streich', t: 'Streichholz entzünden und über das Brennerrohr halten. Kopf fernhalten!', k: 'Streichholz entzünden und über das Brennerrohr halten' }, { id: 'gasauf', t: 'Gasregulierung öffnen: leuchtende Flamme', k: 'Gasregulierung öffnen' }, { id: 'luftauf', t: 'Luftzufuhr öffnen: nicht leuchtende Flamme', k: 'Luftzufuhr öffnen' },
  { id: 'luftzu', t: 'Luftzufuhr schließen: Die Flamme leuchtet wieder', k: 'Luftzufuhr schließen' }, { id: 'gaszu', t: 'Gasregulierung zudrehen: Die Flamme erlischt', k: 'Gasregulierung zudrehen' }];
const SAGT = ['Schutzbrille sitzt, Haare sind zusammengebunden.', 'Gut geprüft! Die Luftzufuhr war noch offen. Jetzt ist beides geschlossen.', 'Das Streichholz brennt über dem Rohr. Dein Kopf ist weit weg.', 'Der Brenner brennt mit leuchtender Flamme.', 'Jetzt brennt die nicht leuchtende Flamme. Der Versuch läuft. Danach: Schalte den Brenner sicher aus.', 'Die Flamme leuchtet wieder.', 'Die Flamme ist aus. Zum Schluss kommt auch der Gashahn am Tisch zu.'];
function simFehler(s, id) {
  const i = CHECK.findIndex(c => c.id === id); if (i < s && !(s >= 5 && i < 5 && i > 2)) return ({ brille: 'Das hast du schon erledigt.', pruefen: 'Das hast du schon geprüft.', streich: 'Das Streichholz brennt schon. Was kommt danach?', gasauf: 'Die Gasregulierung ist schon offen.', luftauf: 'Die Luftzufuhr ist schon offen.', luftzu: 'Die Luftzufuhr ist schon geschlossen.' })[id] || 'Das ist schon erledigt.';
  if (s === 0) return 'Stopp! Denk zuerst an deinen Schutz: Augen und Haare.';
  if (id === 'gasauf' && s < 3) return 'Halt! Jetzt strömt Gas aus und nichts brennt. Gas und Luft bilden ein explosives Gemisch. Zuerst muss das Streichholz brennen.';
  if (s === 1) return 'Noch nicht. Schau zuerst nach, ob Luftzufuhr und Gasregulierung geschlossen sind.';
  if (s === 2) return 'Noch nicht. Womit willst du das Gas entzünden?';
  if (s === 3) return id === 'luftauf' ? 'Nein. Beim Anzünden bleibt die Luftzufuhr geschlossen.' : 'Das Streichholz brennt schon. Jetzt fehlt das Gas.';
  if (s === 4) return id === 'gaszu' ? 'So geht die Flamme aus. Du brauchst aber erst die nicht leuchtende Flamme für den Versuch.' : 'Die Luftzufuhr ist noch geschlossen. Du brauchst jetzt die nicht leuchtende Flamme.';
  if (s === 5) return id === 'gaszu' ? 'Fast! Schließe zuerst die Luftzufuhr. Dann drehst du das Gas zu.' : 'Der Versuch ist fertig. Jetzt wird abgeschaltet.';
  return 'Die Luftzufuhr ist zu. Jetzt fehlt noch das Gas.';
}
function szSimulator(o) {
  const pr = o.modus === 'pruefung'; let s = 0, fehler = 0, bes = false, ende = false; const patzer = [];
  const b = new Drei.Buehne({ grund: 'labor', ziel: [1.2, 12.6, 0], sichtH: 32.5, sichtB: 21, theta: .12, phi: 1.32, knoepfe: false, verh: pr ? 1.4 : 1.3, titel: 'Brenner am Arbeitsplatz bedienen' }), L = Mod.baueLabor(true), M = Mod.matte(), B = Mod.baueTeclu({ schlauch: false }), S = laborSchlauch(b), f = Mod.baueFlamme(), H = Mod.baueStreichholz(), W = Mod.baueGaswolke();
  B.gruppe.position.y = .3; f.gruppe.position.y = 15.8; W.netz.position.y = 15.6; S.setze(Mod.laborWeg(0, .3, 0)); b.szene.add(L.gruppe, M, B.gruppe, f.gruppe, H.gruppe, W.netz); let luft = .65, gas = 0; B.setLuft(luft); H.gruppe.visible = false; H.gruppe.rotation.z = -1.05; H.gruppe.position.set(-5.2, 15.4, 1); H.flamme.gruppe.rotation.z = 1.05; H.flamme.setze(0, 1);
  b.lauf.push(f.lauf, H.flamme.lauf, (d, t) => W.lauf(d, t)); b.dauer = true; const stell = () => { f.setze(luft, gas); B.setLuft(luft); B.setGas(gas); };
  const haare = h('div', { class: 'haare', html: '<svg viewBox="0 0 400 300" width="400" height="300" preserveAspectRatio="none" style="width:100%;height:100%"><g fill="none" stroke-linecap="round"><g stroke="#4a2c17" stroke-width="11"><path d="M14-8C30 70 8 150 34 262"/><path d="M34-8C60 80 28 170 58 236"/><path d="M58-8C78 60 56 120 84 188"/><path d="M386-8C370 70 394 150 366 262"/><path d="M364-8C340 80 372 170 342 236"/><path d="M340-8C322 60 346 120 316 188"/></g><g stroke="#7a4a28" stroke-width="5"><path d="M24-8C44 80 16 160 46 250"/><path d="M46-8C70 70 44 150 72 214"/><path d="M376-8C356 80 384 160 354 250"/><path d="M352-8C330 70 356 150 328 214"/></g></g></svg>' });
  const brille = h('div', { class: 'brillenrand aus', html: '<svg viewBox="0 0 400 300" width="400" height="300" preserveAspectRatio="none" style="width:100%;height:100%"><path fill="#0b3f6b" fill-opacity=".82" fill-rule="evenodd" d="M0 0H400V300H0ZM60 10Q12 10 12 70V215Q12 290 80 290H150Q184 290 200 262Q216 290 250 290H320Q388 290 388 215V70Q388 10 340 10Z"/><path fill="none" stroke="#1f7ad1" stroke-width="6" d="M60 10Q12 10 12 70V215Q12 290 80 290H150Q184 290 200 262Q216 290 250 290H320Q388 290 388 215V70Q388 10 340 10Z"/></svg>' });
  b.rahmen.append(haare, brille); if (!pr) { b.punkt(() => new THREE.Vector3(-3.4, 2.7, .6), 'Gas', { class: 'b3-p schild' }).dy = 26; b.punkt(() => new THREE.Vector3(2.2, 4.4 - .9 * luft, 1), 'Luft', { class: 'b3-p schild' }).dx = 34; }
  const stand = h('div', { class: 'stand' }), knopf = h('div', { class: 'bedien' }), extra = h('div'), liste = h('ul', { class: 'checkliste' }); const REIHE = mischen(CHECK, o.saat || 4);
  const zeichne = () => {
    fuell(stand, h('span', null, `Schritt ${Math.min(7, s + 1)} von 7`), h('span', { class: fehler ? 'fehler' : '' }, `Fehler: ${fehler}`));
    fuell(knopf, ...(ende ? [] : REIHE.map(c => h('button', { class: !pr && o.tipps && CHECK[s] && CHECK[s].id === c.id ? 'tipp' : '', onclick: () => druck(c.id) }, c.k))));
    if (!pr) fuell(liste, h('li', { class: 'kopfz' }, 'Inbetriebnahme'), ...CHECK.slice(0, 5).map((c, i) => zeile(c, i, i + 1)), h('li', { class: 'kopfz' }, 'Abschalten'), ...CHECK.slice(5).map((c, i) => zeile(c, i + 5, i + 1)));
  };
  const zeile = (c, i, n) => h('li', { class: i < s ? 'erl' : i === s ? 'dran' : '' }, h('span', { class: 'box' }, i < s ? '✓' : ''), `${n}. ${c.t}`);
  const weiter = () => { b.melde((pr ? '✓ ' : 'Richtig! ') + SAGT[s], 'ok'); s++; bes = false; if (s > 6) { ende = true; b.dauer = false; } zeichne(); if (ende) o.fertig(fehler, patzer); };
  const falsch = t => { fehler++; patzer.push([s, t]); b.melde(t, 'no'); zeichne(); };
  const druck = id => {
    if (bes || ende) return; if (id !== CHECK[s].id) { falsch(simFehler(s, id)); if (id === 'gasauf' && s < 3 && s > 0) { bes = true; b.tween(.8, x => { gas = x; B.setGas(x); W.an = x; }, () => setTimeout(() => b.tween(.9, x => { B.setGas(1 - x); W.an = 1 - x; }, () => { gas = 0; stell(); bes = false; }), Drei.ruhig ? 0 : 900)); } return; }
    bes = true;
    if (id === 'brille') { haare.classList.add('weg'); brille.classList.remove('aus'); setTimeout(weiter, Drei.ruhig ? 0 : 650); }
    else if (id === 'pruefen') { const a = luft; b.tween(1, x => { luft = a * (1 - x); stell(); }, weiter); }
    else if (id === 'streich') { fuell(knopf, h('div', { style: 'grid-column:1/-1;font-weight:700' }, 'Wo ist dein Kopf, wenn du das Streichholz über das Rohr hältst?'), ...mischen([['Direkt über dem Rohr, damit ich alles sehe', 0], ['Weit weg vom Brennerrohr', 1]], o.saat || 2).map(([t, ok]) => h('button', { onclick: () => { if (!ok) { falsch('Gefährlich! Die Flamme schießt nach oben. Halte deinen Kopf fern.'); bes = false; return; } fuell(knopf); H.gruppe.visible = true; b.tween(.9, x => H.gruppe.position.set(-12 + 6.2 * x, 20 - 5 * x, 1), weiter); } }, t))); b.melde('Eine Frage, bevor du loslegst:'); }
    else if (id === 'gasauf') { luft = 0; b.tween(.9, x => { gas = x; stell(); }, () => { const p = H.gruppe.position.clone(); b.tween(.7, x => H.gruppe.position.set(p.x - 8 * x, p.y + 3 * x, 1), () => { H.gruppe.visible = false; }); weiter(); }); }
    else if (id === 'luftauf') b.tween(1.3, x => { luft = .5 * x; stell(); }, weiter);
    else if (id === 'luftzu') b.tween(1.2, x => { luft = .5 * (1 - x); stell(); }, weiter);
    else b.tween(1.1, x => { gas = 1 - x; stell(); }, weiter);
  };
  b.melde(pr ? 'Prüfung: Nimm den Brenner in Betrieb und schalte ihn danach aus.' : 'Du stehst am Arbeitsplatz. Beginne mit Schritt 1.'); zeichne(); b.druck = druck;
  return h('div', null, pr ? h('div', { class: 'werkbank' }, h('div', null, b.el), h('div', null, stand, knopf)) : h('div', null, h('div', { class: 'b3-zwei' }, b.el, h('div', null, stand, liste)), knopf), extra);
}

/* S5: Luft- und Gaszufuhr am Modell selbst drehen */
/* Griff auf einem drehbaren Bauteil: Der Finger zieht den Rand mit, wie am echten Brenner. */
function drehGriff(b, o) {
  const el = h('div', { class: 'b3-p griff ' + o.art, role: 'slider', tabindex: 0, 'aria-label': o.name, 'aria-valuemin': 0, 'aria-valuemax': 100 }), p = b.punkt(o.mitte, '', null); p.el.replaceWith(el); p.el = el;
  const V3 = THREE.Vector3, bild = v => { const q = v.clone().project(b.kamera); return [(q.x * .5 + .5) * b.w, (-q.y * .5 + .5) * b.h]; };
  /* Weg am Bildschirm (px) je Bogenmaß an der Stelle, die der Finger berührt */
  const tangente = (x, y) => {
    const c = o.mitte(), a = o.achse, r = b.kamera.position.clone().sub(c).normalize(), l = r.dot(a), an = u => { const P = c.clone().addScaledVector(u, o.r), t = new V3().crossVectors(a, u).multiplyScalar(o.r * .02), m = bild(P), n = bild(P.clone().add(t)); return [(n[0] - m[0]) / .02, (n[1] - m[1]) / .02, m]; };
    if (Math.abs(l) < .8) return an(r.addScaledVector(a, -l).normalize());
    const e1 = new V3(0, 1, 0).cross(a).normalize(), e2 = new V3().crossVectors(a, e1), m = bild(c), w = Math.atan2(y - m[1], x - m[0]); let best = null, d = 9;
    for (let i = 0; i < 32; i++) { const t = an(e1.clone().multiplyScalar(Math.cos(i * .19635)).addScaledVector(e2, Math.sin(i * .19635))), k = Math.abs(Math.atan2(Math.sin(Math.atan2(t[2][1] - m[1], t[2][0] - m[0]) - w), Math.cos(Math.atan2(t[2][1] - m[1], t[2][0] - m[0]) - w))); if (k < d) { d = k; best = t; } } return best;
  };
  const zeig = () => { const v = o.lies(); el.setAttribute('aria-valuenow', Math.round(v * 100)); el.setAttribute('aria-valuetext', v <= 0 ? 'zu' : v >= 1 ? 'ganz auf' : Math.round(v * 100) + ' Prozent geöffnet'); };
  const dreh = d => { let v = Math.min(1, Math.max(0, o.lies() + d)); if (d < 0 && v < .04) v = 0; if (d > 0 && v > .985) v = 1; o.setz(v); zeig(); }; let zuletzt = null;
  el.addEventListener('pointerdown', e => { e.preventDefault(); if (zuletzt) return; try { el.setPointerCapture(e.pointerId); } catch (x) {} zuletzt = [e.pointerId, e.clientX, e.clientY]; el.classList.add('fasst'); if (o.fass) o.fass(); });
  el.addEventListener('pointermove', e => { if (!zuletzt || zuletzt[0] !== e.pointerId) return; const r = b.rahmen.getBoundingClientRect(), t = tangente(e.clientX - r.left, e.clientY - r.top), L = Math.hypot(t[0], t[1]) || 1, dx = e.clientX - zuletzt[1], dy = e.clientY - zuletzt[2]; zuletzt = [e.pointerId, e.clientX, e.clientY]; dreh((dx * t[0] + dy * t[1]) / L / Math.max(L, o.r * b.h / b.o.sichtH * .5) / o.voll); });
  const los = e => { if (!zuletzt || zuletzt[0] !== e.pointerId) return; zuletzt = null; el.classList.remove('fasst'); o.ende(); }; el.addEventListener('pointerup', los); el.addEventListener('pointercancel', los);
  el.addEventListener('keydown', e => { const s = { ArrowUp: .06, ArrowRight: .06, ArrowDown: -.06, ArrowLeft: -.06, Home: -1, End: 1 }[e.key]; if (s) { e.preventDefault(); dreh(s); o.ende(); } });
  b.lauf.push(() => { const f = b.h / (2 * Math.tan(b.o.fov * Math.PI / 360)) / b.kamera.position.distanceTo(o.mitte()); el.style.width = Math.max(56, o.breit * f).toFixed(0) + 'px'; el.style.height = Math.max(56, o.hoch * f).toFixed(0) + 'px'; p.f = f; }); zeig();
  return { el, p, dreh: d => { dreh(d); o.ende(); }, zeig };
}
/* l = Luft, g = Gas (0 bis 1), an = Flamme brennt. start gilt auch nach dem Neuladen. */
const DREH = [
  { t: 'Der Gashahn am Tisch ist noch zu. Drehe zuerst beide Regler am Brenner ganz zu.', griffe: 'gl', tipp: 'Gas: Ziehe an der roten Schraube nach unten. Luft: Ziehe an der Scheibe nach rechts.', start: { g: .35, l: .55 }, gut: z => z.g === 0 && z.l === 0, ok: 'Beides ist zu. Jetzt darf der Gashahn am Tisch auf.', sag: z => z.g ? (z.l ? 'Noch sind beide Regler offen.' : 'Die Luft ist zu. Jetzt fehlt noch das Gas.') : 'Das Gas ist zu. Jetzt fehlt noch die Luft.' },
  { t: 'Zünde den Brenner an. Erst brennt das Streichholz, dann drehst du das Gas auf.', griffe: 'g', holz: 1, tipp: 'Tippe auf „Streichholz anzünden“. Ziehe dann an der roten Schraube nach oben.', start: { g: 0, l: 0 }, gut: z => z.an && z.l < .2, ok: 'Der Brenner brennt. Die Luft ist zu, also leuchtet die Flamme.', sag: z => z.an ? 'Die Luftzufuhr ist offen. Zum Anzünden bleibt sie zu.' : z.holz ? 'Das Streichholz brennt. Drehe jetzt das Gas auf.' : 'Zuerst muss das Streichholz brennen.' },
  { t: 'Mit dem Gas regelst du die Größe der Flamme. Die Flammenspitze soll im grünen Feld liegen.', griffe: 'g', band: 1, tipp: 'Mehr Gas macht die Flamme größer. Weniger Gas macht sie kleiner.', start: { g: .4, l: 0, an: 1 }, gut: (z, x) => z.an && z.g >= x.a && z.g <= x.b, ok: 'Genau richtig! Mehr Gas heißt: größere Flamme.', sag: (z, x) => z.g < x.a ? 'Die Flamme ist noch zu klein.' : 'Die Flamme ist zu groß.' },
  { t: 'Du willst einen Versuch machen. Stelle die nicht leuchtende Flamme ein.', griffe: 'l', tipp: 'Ziehe an der Scheibe nach links. Sie wandert nach unten und der Spalt wird größer.', start: { g: .7, l: 0, an: 1 }, gut: z => z.an && flammeVon(z.l) === 1, ok: 'Das Leuchten ist weg. Das ist die nicht leuchtende Flamme.', sag: z => z.l < .3 ? 'Die Flamme leuchtet noch. Sie braucht mehr Luft.' : 'Das ist zu viel Luft. Drehe ein Stück zurück.' },
  { t: 'Ein Luftzug! Die Flamme ist aus, aber das Gas strömt weiter. Was drehst du jetzt?', griffe: 'gl', aus: 1, tipp: 'Schließe zuerst das Gas und dann die Luft.', start: { g: .7, l: .5 }, gut: z => z.g === 0 && z.l === 0, ok: 'Sehr gut! Erst wenn beides zu ist, darfst du neu anzünden.', sag: z => z.g ? 'Es strömt noch Gas aus!' : 'Das Gas ist zu. Schließe auch die Luftzufuhr.' },
  { t: 'Zünde den Brenner neu an.', griffe: 'g', holz: 1, tipp: 'Erst das Streichholz anzünden, dann das Gas aufdrehen.', start: { g: 0, l: 0 }, gut: z => z.an && z.l < .2, ok: 'Der Brenner brennt wieder.', sag: z => z.an ? 'Die Luftzufuhr ist offen. Zum Anzünden bleibt sie zu.' : z.holz ? 'Das Streichholz brennt. Drehe jetzt das Gas auf.' : 'Zuerst muss das Streichholz brennen.' },
  { t: 'Jetzt muss es sehr heiß werden. Stelle die rauschende Flamme ein.', griffe: 'l', tipp: 'Die rauschende Flamme braucht sehr viel Luft. Ziehe an der Scheibe weit nach links.', start: { g: .7, l: 0, an: 1 }, gut: z => z.an && flammeVon(z.l) === 2, ok: 'Du siehst zwei Kegel. Das ist die rauschende Flamme.', sag: () => 'Da geht noch mehr Luft.' },
  { t: 'Der Versuch ist fertig. Schalte den Brenner in der richtigen Reihenfolge ab.', griffe: 'lg', tipp: 'Schließe zuerst die Luft. Drehe dann das Gas zu.', start: { g: .7, l: 1, an: 1 }, gut: z => z.g === 0 && z.l === 0, ok: 'Der Brenner ist aus. Zum Schluss kommt auch der Gashahn am Tisch zu.', sag: z => z.an ? (z.l ? 'Welcher Regler kommt zuerst dran?' : 'Die Luft ist zu, die Flamme leuchtet. Drehe jetzt das Gas zu.') : 'Die Flamme ist aus, aber die Luft ist noch offen. Merke dir: erst die Luft, dann das Gas.' }];
function szDrehen(st, neu) {
  st.dreh = st.dreh || 0; const V3 = THREE.Vector3, z = { g: 0, l: 0, an: false, holz: false }, band = { a: .62, b: .82 }; let warten = false, falschAus = false, gewarnt = false;
  const b = new Drei.Buehne({ fest: true, ziel: [-.55, 3.75, 0], sichtH: 7.6, sichtB: 10, theta: -.38, phi: 1.2, verh: 1.3, titel: 'Brennerfuß von Nahem: Gasregulierung und Einstellschraube zum Drehen' }), B = Mod.baueTeclu(); B.weg = 1.5; B.marken(); b.szene.add(B.gruppe, Mod.boden(18));
  const f = new Drei.Buehne({ fest: true, knoepfe: false, grund: 'dunkel', ziel: [0, 19.4, 0], sichtH: 18, sichtB: 13, theta: 0, phi: 1.5, verh: .965, titel: 'Brennerrohr mit Flamme' }), B2 = Mod.baueTeclu({ schlauch: false }), F = Mod.baueFlamme(), W = Mod.baueGaswolke(), H = Mod.baueStreichholz();
  F.gruppe.position.y = 15.5; W.netz.position.y = 15.3; H.gruppe.rotation.z = -1.05; H.flamme.gruppe.rotation.z = 1.05; H.flamme.setze(0, 1); H.gruppe.visible = false;
  const feld = new THREE.Mesh(new THREE.PlaneGeometry(9, 1), new THREE.MeshBasicMaterial({ color: 0x35d07f, transparent: true, opacity: .34, depthWrite: false })); feld.position.z = -2; feld.visible = false; f.szene.add(B2.gruppe, feld, F.gruppe, W.netz, H.gruppe);
  f.lauf.push(F.lauf, H.flamme.lauf, (d, t) => { const s = z.an || z.holz || st.dreh === 0 ? 0 : z.g; W.an += (s - W.an) * (Drei.ruhig ? 1 : Math.min(1, d * 5)); W.lauf(d, t); });
  f.beimEnde = () => { Ton.an = false; Ton.setze(0, 0); };
  const stell = () => { B.setLuft(z.l); B.setGas(z.g); B2.setLuft(z.l); B2.setGas(z.g); F.setze(z.l, z.an ? Math.max(.12, z.g) : 0); Ton.setze(z.l, z.an ? z.g : 0); f.dauer = z.an || z.holz || z.g > 0 || W.an > .01; b.male(); f.male(); male(); };
  const wert = v => v <= 0 ? 'zu' : v >= 1 ? 'ganz auf' : v < .35 ? 'wenig auf' : v < .7 ? 'halb auf' : 'weit auf';
  const sagt = (t, art) => b.melde(t, art);
  /* Folgen beim Drehen am Gas */
  const gas = v => {
    z.g = v; if (z.an && v < .04) { z.g = 0; z.an = false; if (st.dreh === 7 && z.l > .05) falschAus = true; }
    if (!z.an && z.holz && z.g > .1) { z.an = true; z.holz = false; const p = H.gruppe.position.clone(); f.tween(.8, x => H.gruppe.position.set(p.x - 9 * x, p.y + 3 * x, 1), () => { if (!z.holz) H.gruppe.visible = false; }); }
    if (!z.an && !z.holz && z.g > .1 && st.dreh > 0 && DREH[st.dreh] && !DREH[st.dreh].aus && !gewarnt) { gewarnt = true; sagt('Stopp! Gas strömt aus und nichts brennt. Drehe das Gas sofort wieder zu.', 'no'); } if (z.g === 0) gewarnt = false; stell();
  };
  const luft = v => { z.l = v; stell(); };
  const zuend = () => {
    if (z.an || z.holz || warten) return; if (z.g > 0) { sagt('Halt! Hier strömt schon Gas aus. Schließe zuerst das Gas. Sonst kann es explodieren.', 'no'); return; }
    if (z.l > 0) { sagt('Halt! Die Luftzufuhr ist noch offen. Schließe sie vor dem Anzünden.', 'no'); return; }
    z.holz = true; H.gruppe.visible = true; f.dauer = true; f.tween(.9, x => H.gruppe.position.set(-12 + 6.2 * x, 19.7 - 5 * x, 1)); sagt('Das Streichholz brennt über dem Rohr. Dein Kopf ist weit weg. Drehe jetzt langsam das Gas auf.'); stell();
  };
  const pruefe = () => {
    const a = DREH[st.dreh]; if (warten) return; if (!a) { frei(); return; }
    if (!a.gut(z, band)) { if (!z.an && z.g > 0 && !z.holz && st.dreh > 0 && !a.aus) sagt('Stopp! Gas strömt aus und nichts brennt. Drehe das Gas sofort wieder zu.', 'no'); else if (!z.an && !a.holz && a.start.an && st.dreh !== 7) sagt('Du hast das Gas zugedreht. Die Flamme ist aus. Zünde neu an.', 'no'); else sagt(a.sag(z, band)); return; }
    sagt(st.dreh === 7 && falschAus ? 'Der Brenner ist aus. Merke dir für die Prüfung: erst die Luft schließen, dann das Gas.' : a.ok, 'ok'); warten = true; const w = st.dreh + 1; male();
    setTimeout(() => { if (!b.el.isConnected) return; warten = false; st.dreh = w; if (w >= DREH.length) st.dreh8 = true; if (DREH[w] && DREH[w].aus) { z.an = false; if (z.g < .3) z.g = .6; G.zeig(); } if (DREH[w] && DREH[w].band) [band.a, band.b] = z.g < .55 ? [.64, .86] : [.3, .48]; falschAus = false; zeigAuftrag(); stell(); neu(); }, Drei.ruhig ? 0 : 1900);
  };
  const frei = () => sagt(z.an ? `Das ist die ${flammeVon(z.l) < 0 ? 'Flamme zwischen zwei Einstellungen' : FL[flammeVon(z.l)].name}.` : z.g > 0 && !z.holz ? 'Stopp! Gas strömt aus und nichts brennt.' : 'Die Flamme ist aus.', !z.an && z.g > 0 && !z.holz ? 'no' : '');
  const G = drehGriff(b, { art: 'gas', name: 'Gasregulierung drehen', mitte: () => new V3(-2.72 - .45 * z.g, 2.4, 0), achse: new V3(-1, 0, 0), r: .95, breit: 1.75, hoch: 2.3, voll: Math.PI * 2, lies: () => z.g, setz: gas, ende: pruefe });
  const L = drehGriff(b, { art: 'luft', name: 'Einstellschraube für die Luft drehen', mitte: () => new V3(0, 4.5 - .93 * z.l, 0), achse: new V3(0, -1, 0), r: 2.2, breit: 4.8, hoch: 1.9, voll: Math.PI * 1.5, lies: () => z.l, setz: luft, ende: pruefe });
  const sg = b.punkt(() => new V3(-2.72 - .45 * z.g, 2.4, 0), '', { class: 'b3-p pfeile gas' }), sl = b.punkt(() => new V3(0, 4.5 - .93 * z.l, 0), '', { class: 'b3-p pfeile luft' }); sg.el.append(h('span', null, '▲ auf'), h('b', null, 'Gas'), h('span', null, '▼ zu')); sl.el.append(h('b', null, 'Luft'), h('span', null, '◀ auf'), h('span', null, 'zu ▶'));
  b.lauf.push(() => { sg.dx = -(G.el.offsetWidth / 2 + 30); sl.dx = L.el.offsetWidth / 2 + 34; }); sg.ohne = sl.ohne = true;
  const kopf = h('div', { class: 'drehauftrag', 'aria-live': 'polite' }), balken = [h('i'), h('i')], text = [h('span'), h('span')], reihe = (n, i, g) => h('div', { class: 'drehwert ' + ['gas', 'luft'][i] }, h('b', null, n), h('div', { class: 'bahn' }, balken[i]), text[i], h('span', { class: 'pm' }, h('button', { class: 'btn klein zwei', 'aria-label': n + ' weiter zudrehen', onclick: () => g.dreh(-.1) }, '－'), h('button', { class: 'btn klein zwei', 'aria-label': n + ' weiter aufdrehen', onclick: () => g.dreh(.1) }, '＋')));
  const holz = h('button', { class: 'btn or', onclick: zuend }, '🔥 Streichholz anzünden'), tipp = h('button', { class: 'btn zwei', onclick: () => { const a = DREH[st.dreh]; if (!a) return; sagt('Tipp: ' + a.tipp); G.el.classList.toggle('hilfe', a.griffe.includes('g')); L.el.classList.toggle('hilfe', a.griffe.includes('l')); } }, '💡 Tipp');
  const ton = h('button', { class: 'btn zwei', onclick: () => { Ton.start(); Ton.an = !Ton.an; if (Ton.ctx) Ton.ctx.resume(); ton.textContent = Ton.an ? '🔊 Ton an' : '🔇 Ton aus'; Ton.setze(z.l, z.an ? z.g : 0); } }, '🔇 Ton aus');
  const el = h('div', { class: 'dreh' }), kn = h('button', { class: 'btn leise', onclick: () => { const an = el.classList.toggle('knoepfe'); kn.textContent = an ? 'Knöpfe ausblenden' : 'Lieber mit Knöpfen drehen'; } }, 'Lieber mit Knöpfen drehen');
  const male = () => { [z.g, z.l].forEach((v, i) => { balken[i].style.width = v * 100 + '%'; text[i].textContent = wert(v); }); holz.disabled = z.an || z.holz || warten; };
  const zeigAuftrag = () => {
    const a = DREH[st.dreh]; G.el.classList.remove('hilfe'); L.el.classList.remove('hilfe'); feld.visible = !!(a && a.band); if (a && a.band) { feld.scale.y = 10.3 * (band.b - band.a); feld.position.y = 15.5 + 10.3 * (band.a + band.b) / 2; } tipp.hidden = !a;
    fuell(kopf, a ? [h('div', { class: 'nr' }, `Auftrag ${st.dreh + 1} von ${DREH.length}`, h('span', { class: 'punkte10', 'aria-hidden': 'true' }, DREH.map((_, i) => h('i', { class: i <= st.dreh ? 'an' : '' })))), h('p', null, a.t)] : [h('div', { class: 'nr' }, '✅ Alle 8 Aufträge geschafft'), h('p', null, 'Jetzt kannst du frei üben. Genau so drehst du gleich am echten Brenner.'), h('button', { class: 'btn zwei klein', onclick: () => { st.dreh = 0; beginn(); } }, 'Aufträge noch einmal machen')]);
  };
  const beginn = () => { const a = DREH[st.dreh]; Object.assign(z, { g: 0, l: 0, an: false, holz: false }, a ? { g: a.start.g, l: a.start.l, an: !!a.start.an } : null); H.gruppe.visible = false; warten = falschAus = gewarnt = false; band.a = .64; band.b = .86; zeigAuftrag(); G.zeig(); L.zeig(); stell(); sagt(a ? 'Fass an der roten Schraube oder an der Scheibe an und ziehe.' : 'Frei üben: Zünde an und drehe.'); };
  el.append(kopf, h('div', { class: 'b3-zwei' }, b.el, h('div', { class: 'flammenblick' }, f.el, h('div', { class: 'zeile' }, holz, tipp, ton))), h('div', { class: 'drehwerte' }, reihe('Gas', 0, G), reihe('Luft', 1, L)), h('div', { class: 'zeile' }, kn)); if (!b.ok) { el.classList.add('knoepfe'); kn.hidden = true; } beginn(); b.stand = z; return el;
}

/* Bonus: drei Brenner */
const BRENNER3 = { teclu: ['Teclubrenner', 'Die Luftzufuhr regelst du mit einer Einstellschraube. Du drehst sie hoch oder hinunter. Er braucht einen Gasanschluss am Tisch.'], bunsen: ['Bunsenbrenner', 'Die Luftzufuhr regelst du an den Luftlöchern. Du kannst sie mehr oder weniger verschließen. Er braucht einen Gasanschluss am Tisch.'], kart: ['Kartuschenbrenner', 'Das Gas ist in der Kartusche im Fuß. Er funktioniert auch ohne Gasanschluss im Raum.'] };
function szVergleich(st, neu) {
  st.drei = st.drei || []; const b = new Drei.Buehne({ ziel: [0, 7.5, 0], sichtH: 20, sichtB: 40, theta: 0, phi: 1.32, verh: 1.7, titel: 'Teclubrenner, Bunsenbrenner und Kartuschenbrenner' }), t = Mod.baueTeclu({ schlauch: false }), u = Mod.baueBunsen(), k = Mod.baueKartusche(), x = { teclu: [t, -12.5], bunsen: [u, 0], kart: [k, 12.5] }, panel = h('div', { class: 'infopanel', 'aria-live': 'polite', style: 'min-height:110px' }, h('p', null, 'Tippe die drei Brenner nacheinander an.')), pk = {};
  t.teile.schelle.visible = false; const zeige = i => { if (!st.drei.includes(i)) { st.drei.push(i); neu(); } fuell(panel, h('h4', null, BRENNER3[i][0]), h('p', null, BRENNER3[i][1])); for (const j in pk) pk[j].el.className = 'b3-p' + (j === i ? ' akt' : st.drei.includes(j) ? ' fertig' : ''); };
  Object.keys(x).forEach((i, n) => { const g = x[i][0].gruppe; g.position.x = x[i][1]; g.traverse(o => { delete o.userData.teil; }); g.userData.teil = i; b.szene.add(g); b.klick.push(g); pk[i] = b.punkt([x[i][1], 17.2, 0], String(n + 1), { onclick: () => zeige(i), 'aria-label': BRENNER3[i][0] }); }); b.szene.add(Mod.boden(30)); b.onTipp = i => { if (i) zeige(i); };
  return h('div', null, b.el, panel);
}
