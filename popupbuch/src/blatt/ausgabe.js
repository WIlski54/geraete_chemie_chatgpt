// Ergebnisblatt: eine Quelle, drei Ausgaben (PDF, Text, große Anzeige).
export function abschnitte({ S, A, STATIONEN, ZUORDNEN, quizGeraet }) {
  const auf = (nr) => ['A', 'B', 'C'].flatMap((n) => {
    if (n !== 'A') return S.gesichert[nr + n] ? [['Text', `Niveau ${n}`, S.texte[nr + n]]] : [];
    if (nr === 2) return S.wahl.geprueft ? [`Niveau A: ${ZUORDNEN.map(([id, name]) => `${name} – ${S.wahl[id]}`).join('; ')}${S.wahl.hilfe ? ' (Lösung angesehen)' : ''}`] : [];
    const z = S.zufall[nr]; return z && (z.richtig.length || z.stand) ? [`Niveau A: ${z.richtig.length} von ${A.fragen[nr].length} Zufallsfragen richtig beantwortet`] : [];
  });
  const L = { M: [`${S.lese.ok.length} von 6 Abschnitten mit richtiger Antwort`], 1: auf(1), 2: auf(2), 3: auf(3), Q: S.quiz.richtig.length ? [`${S.quiz.richtig.length} ${S.quiz.richtig.length === 1 ? 'Gerät' : 'Geräte'} richtig benannt: ${S.quiz.richtig.map((id) => quizGeraet(id).name).join(', ')}`] : [], Z: S.zeichnung.fertig.length ? [`Auf Papier gezeichnet und verglichen: ${S.zeichnung.fertig.map((id) => quizGeraet(id).name).join(', ')}`] : [], D: S.domino.liegt.length > 1 ? [`${S.domino.liegt.length} von 8 Steinen gelegt, ${S.domino.fehler} ${S.domino.fehler === 1 ? 'Fehlversuch' : 'Fehlversuche'}`] : [] };
  return [['Übersicht', true, [`${S.gesehen.length} von 46 Geräten in 3D angesehen`]], ...STATIONEN.map(([k, name]) => [name, S.fertig.includes(k), L[k].length ? L[k] : ['Noch nicht bearbeitet']])];
}
const heute = () => new Date().toLocaleDateString('de-DE');
export function ergebnisText(d) {
  const { S } = d, z = ['Laborgeräte entdecken', [S.kuerzel, S.klasse && 'Klasse ' + S.klasse, heute()].filter(Boolean).join(', '), `${S.fertig.length} von 7 Lernstationen geschafft`, ''];
  for (const [t, ok, l] of abschnitte(d)) { z.push(`${t}${ok ? '' : ' (offen)'}`); for (const x of l) z.push(Array.isArray(x) ? `${x[1]}:\n${x[2]}` : x); z.push(''); } return z.join('\n').trim();
}
const rein = (t) => String(t).replace(/[„“”]/g, '"').replace(/[‚‘’]/g, "'").replace(/[–—]/g, '-').replace(/…/g, '...').replace(/\u00AD/g, '').replace(/→/g, '->').replace(/≈/g, 'ca.').replace(/≥/g, '>=').replace(/[^\u0000-\u00FF]/g, '');
export function pdfBauen(d, logo) {
  const { S } = d, p = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }), L = 18, B = 174; let y = 44;
  const kopf = () => { p.setFillColor(13, 27, 42); p.rect(0, 0, 210, 30, 'F'); p.setFillColor(247, 184, 0); p.rect(0, 30, 210, 1.4, 'F'); p.setTextColor(255); p.setFont('helvetica', 'bold').setFontSize(18); p.text(rein('Laborgeräte entdecken'), L, 14); p.setFont('helvetica', 'normal').setFontSize(11); p.text(rein([S.kuerzel, S.klasse && 'Klasse ' + S.klasse, heute()].filter(Boolean).join('   ')), L, 22); try { p.addImage(logo.png, 'PNG', 160, 5, 32, 32 * 126 / 300); } catch { /* ohne Logo */ } };
  const raum = (h) => { if (y + h > 280) { p.addPage(); kopf(); y = 44; } }, text = (t, x = L, b = B, fett) => { p.setFont('helvetica', fett ? 'bold' : 'normal').setFontSize(11).setTextColor(23, 33, 43); for (const z of p.splitTextToSize(rein(t), b)) { raum(6); p.text(z, x, y); y += 5.6; } };
  kopf(); text(`${S.fertig.length} von 7 Lernstationen geschafft`, L, B, true); y += 3;
  for (const [t, ok, l] of abschnitte(d)) { raum(18); p.setFillColor(...(ok ? [0, 106, 179] : [120, 134, 147])); p.rect(L, y - 4.6, 2.2, 6.4, 'F'); text(t + (ok ? '' : ' (offen)'), L + 5, B - 5, true); for (const x of l) if (Array.isArray(x)) { text(x[1] + ':', L + 5, B - 5, true); text(x[2], L + 5, B - 5); } else text(x, L + 5, B - 5); y += 4; }
  const n = p.getNumberOfPages(); for (let i = 1; i <= n; i++) { p.setPage(i); p.setFontSize(9).setTextColor(97, 113, 132); p.text(`Seite ${i} von ${n}`, 192, 290, { align: 'right' }); } return p.output('blob');
}
let dienst; const holen = async () => { if (dienst !== undefined) return dienst; if (!(window.claude && typeof window.claude.use === 'function')) return null; try { dienst = await window.claude.use('downloads'); } catch { dienst = null; } return dienst; }; setTimeout(holen, 400);
const AUSWEG = 'Nutze „Text kopieren“ oder „Ergebnisblatt groß anzeigen“ für ein Bildschirmfoto.';
export async function speichern(name, bauen) {
  let blob; try { blob = bauen(); } catch { return { ok: false, text: 'Das PDF konnte nicht erstellt werden. ' + AUSWEG }; }
  if (window.claude) { const d = await Promise.race([holen(), new Promise((r) => setTimeout(() => r(null), 6000))]); if (!d) return { ok: false, text: 'In dieser Ansicht lässt sich kein PDF speichern. ' + AUSWEG }; try { await d.save({ filename: name, data: blob }); return { ok: true, text: 'Gespeichert. Lade die Datei jetzt auf eure TaskCards-Pinnwand hoch.' }; } catch (e) { return { ok: false, text: (e && e.code === 'declined' ? 'Speichern abgebrochen. ' : 'Speichern ist hier gerade nicht möglich. ') + AUSWEG }; } }
  const u = URL.createObjectURL(blob), a = Object.assign(document.createElement('a'), { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000); return { ok: true, text: 'Gespeichert. Lade die Datei jetzt auf eure TaskCards-Pinnwand hoch.' };
}
