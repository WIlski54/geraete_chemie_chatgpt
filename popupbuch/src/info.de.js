import { ORG } from './cells.js';
import { BASE } from './dna.js';
// Karten: Titel, Text, optional Farbschlüssel [[Farbe, Begriff], …]
export const INFO = {
  dna: ['DNA-Doppelhelix', 'Zwei Stränge winden sich rechtsherum umeinander, auf eine Windung kommen etwa 10,5 Basenpaare. A und T halten mit zwei Wasserstoffbrücken zusammen, G und C mit drei.', [[BASE.A, 'Adenin'], [BASE.T, 'Thymin'], [BASE.G, 'Guanin'], [BASE.C, 'Cytosin']]],
  akademie: ['Akademie', '„Scientia et Veritas“ heißt „Wissen und Wahrheit“. Die Turmuhr zeigt die echte Uhrzeit, und auf der Kuppel kreist ein Atom.'],
  kolben: ['Erlenmeyerkolben', 'Emil Erlenmeyer beschrieb ihn um 1860. Der enge Hals verhindert, dass beim Schwenken und Rühren etwas herausspritzt.'],
  destille: ['Destillation', 'Der Kolben wird erhitzt, der Dampf steigt auf und wird im Liebigkühler wieder flüssig. Das Kühlwasser fließt von unten nach oben, damit der Kühler immer voll bleibt.'],
  mikroskop: ['Lichtmikroskop', 'Objektiv und Okular vergrößern nacheinander, die Vergrößerungen werden multipliziert: 40 mal 10 ergibt 400-fach. Damit werden Zellen und Zellkerne sichtbar.'],
  regal: ['Chemikalienregal', 'Braune Flaschen schützen Stoffe, die sich im Licht zersetzen, zum Beispiel Silbernitrat oder Wasserstoffperoxid.'],
  tafel: ['Formeltafel', 'Oben steht die Fotosynthese: Aus Kohlenstoffdioxid und Wasser entstehen mithilfe von Licht Traubenzucker und Sauerstoff.'],
  buecher: ['Eule, Doktorhut, Urkunde', 'Die Eule war das Tier der Göttin Athene und steht seit der Antike für Weisheit. Der flache Hut wird zum Studienabschluss getragen.'],
  waage: ['Balkenwaage', 'Sie vergleicht zwei Massen miteinander. Der Apfel erinnert an Isaac Newton und die Schwerkraft.'],
  pendel: ['Newtonpendel', 'Eine Kugel stößt an, eine Kugel fliegt weg: Impuls und Energie wandern durch die ruhenden Kugeln hindurch.'],
  bohr: ['Kohlenstoffatom', 'Im Schalenmodell: sechs Protonen und sechs Neutronen im Kern, zwei Elektronen auf der inneren und vier auf der äußeren Schale.', [['#e0453a', 'Proton'], ['#4a7fd8', 'Neutron'], ['#5fd9e8', 'Elektron']]],
  koffein: ['Koffein', 'C₈H₁₀N₄O₂ als Kugel-Stab-Modell mit realistischen Abständen und Winkeln.', [['#3a3f45', 'Kohlenstoff'], ['#f7f7f4', 'Wasserstoff'], ['#2f62d8', 'Stickstoff'], ['#e0322b', 'Sauerstoff']]],
  wasser: ['Wasser und Methan', 'Das Wassermolekül ist gewinkelt (104,5°), Methan bildet ein Tetraeder (109,5°).', [['#e0322b', 'Sauerstoff'], ['#f7f7f4', 'Wasserstoff'], ['#3a3f45', 'Kohlenstoff']]],
  wuerfel: ['Elementwürfel', 'C, H, N, O, P und S machen fast die ganze Masse einer Zelle aus. Gold und Eisen sind als Gäste dabei. Oben steht die Ordnungszahl, unten die Atommasse in u.'],
  glaeser: ['Reagenzgläser', 'Höchstens zu einem Drittel füllen, dann bleibt beim Schütteln und Erhitzen alles drin.'],
  geraete: ['Messzylinder, Becherglas, Mörser', 'Genau misst nur der Messzylinder. Ablesen musst du auf Augenhöhe, am tiefsten Punkt der gewölbten Oberfläche.'],
  birne: ['Glühlampe', 'Ein dünner Wolframdraht glüht bei rund 2500 °C. Das Schutzgas im Kolben verhindert, dass er verbrennt.'],
  kristalle: ['Kupfersulfat', 'Die blauen Kristalle enthalten Wasser: CuSO₄ · 5 H₂O. Beim Erhitzen geht es verloren und das Salz wird weiß.'],
  tier: ['Tierische Zelle', 'Sie ist nur von einer dünnen Membran umgeben und deshalb weich und rundlich.', [[ORG.membran, 'Zellmembran'], [ORG.kern, 'Zellkern'], [ORG.mito, 'Mitochondrium'], [ORG.er, 'Endoplasmatisches Retikulum'], [ORG.golgi, 'Golgi-Apparat'], [ORG.lyso, 'Lysosom'], [ORG.zentriol, 'Zentriolen'], [ORG.ribo, 'Ribosomen']]],
  pflanze: ['Pflanzliche Zelle', 'Anders als die Tierzelle hat sie eine Zellwand, Chloroplasten und eine große Zentralvakuole. Die Wand macht sie eckig und fest.', [[ORG.wand, 'Zellwand'], ['#f1eeb0', 'Zellmembran'], [ORG.chloro, 'Chloroplast'], [ORG.vakuole, 'Zentralvakuole'], [ORG.kern, 'Zellkern'], [ORG.mito, 'Mitochondrium'], [ORG.er, 'Endoplasmatisches Retikulum'], [ORG.golgi, 'Golgi-Apparat']]],
  lysosom: ['Lysosom', 'Hier wird aufgeräumt: Enzyme zerlegen verbrauchte Zellteile und aufgenommene Nahrung in kleine Bausteine, die die Zelle wieder verwenden kann.'],
  zentriol: ['Zentriolen', 'Zwei kurze Röhren, die quer zueinander stehen. Jede besteht aus neun Dreierbündeln. Rundherum beginnen die Mikrotubuli, die Transportwege der Zelle.'],
  er: ['Endoplasmatisches Retikulum', 'Ein Netz aus gefalteten Membranen rund um den Zellkern. An den Ribosomen auf seiner Außenseite entstehen Proteine.'],
  golgi: ['Golgi-Apparat', 'Er verändert, sortiert und verpackt Proteine. Bei Pflanzen stellt er auch Bausteine für die Zellwand her.'],
};
// Stationen der Reise: Titel und Text
export const TOUR = {
  tier: [
    ['Zellmembran', 'Die Hülle der Zelle ist nur etwa 5 Millionstel Millimeter dünn. Sie besteht aus zwei Schichten von Fettmolekülen. Durch Kanäle und Transporter aus Proteinen gelangen nur bestimmte Stoffe hinein, hier zum Beispiel Traubenzucker.'],
    ['Mitochondrium', 'Hier läuft die Zellatmung: Mit Sauerstoff wird die Energie aus der Nahrung nutzbar. Auf den Falten drehen sich winzige Turbinen, die ATP-Synthasen. Jede volle Drehung liefert drei ATP. Dein Körper setzt am Tag ungefähr so viel ATP um, wie du wiegst.'],
    ['Zellkern', 'Im Zellkern liegt der Bauplan, die DNA. Aus einer einzigen Zelle wären alle Fäden zusammen rund 2 Meter lang. Damit sie hineinpassen, sind sie um Spulen aus Protein gewickelt. Abschriften verlassen den Kern durch die Kernporen.'],
    ['Ribosom', 'Das Ribosom liest die Abschrift der DNA und hängt dabei Aminosäuren aneinander, etwa fünf in der Sekunde. So entsteht ein Protein. Viele Ribosomen sitzen auf den blauen Membranen, dem endoplasmatischen Retikulum.'],
    ['Golgi-Apparat', 'Die Poststelle der Zelle: Hier kommen Proteine in kleinen Bläschen an, den Vesikeln. Sie werden verändert, sortiert und neu verpackt. Dann reisen sie weiter an ihren Einsatzort.'],
    ['Transport mit Kinesin', 'Dieses Motorprotein läuft auf einem Mikrotubulus und zieht ein Vesikel zur Zellmembran. Jeder Schritt ist 8 Millionstel Millimeter lang und kostet ein ATP. Bis zu 100 Schritte schafft es in der Sekunde.'],
  ],
  pflanze: [
    ['Zellwand', 'Anders als die Tierzelle hat die Pflanzenzelle außen eine feste Wand. Reißfeste Fasern aus Cellulose geben ihr Halt. Direkt dahinter liegt die Zellmembran. Durch die Tüpfel ist die Zelle mit ihren Nachbarn verbunden.'],
    ['Chloroplast', 'Hier läuft die Fotosynthese. Das Chlorophyll in den grünen Stapeln, den Grana, fängt Licht ein. Aus Kohlenstoffdioxid und Wasser entstehen Traubenzucker und Sauerstoff. Die roten Kugelpaare sind Sauerstoffmoleküle.'],
    ['Mitochondrium', 'Auch Pflanzen atmen! Ihre Mitochondrien machen die Energie aus dem Traubenzucker nutzbar, am Tag und in der Nacht. Chloroplasten ersetzen sie also nicht, Pflanzenzellen brauchen beides.'],
    ['Zentralvakuole', 'Ein großer Raum voll Zellsaft: Wasser mit gelösten Salzen, Zuckern und manchmal Farbstoffen. Er füllt oft mehr als 80 Prozent der Zelle und drückt gegen die Wand, oft stärker als die Luft in einem Autoreifen. Fehlt Wasser, welkt die Pflanze.'],
    ['Zellkern', 'Auch die Pflanzenzelle bewahrt ihren Bauplan im Zellkern auf. Die Vakuole braucht so viel Platz, dass sie ihn an den Rand schiebt. Um ihn herum liegt wieder das endoplasmatische Retikulum.'],
  ],
};
