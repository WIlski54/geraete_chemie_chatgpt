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
};
