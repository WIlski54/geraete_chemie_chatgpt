# Ideen und Muster je Fach

Jede Idee: Hauptobjekt · Phasen · Teilchen-Effekt · HUD-Werte · ggf. Lupe. Schleife ↻ oder Ablauf →.

## Chemie
- **Aggregatzustände** (Beispiel `wasser.js`) → Becherglas auf Brenner · fest/schmelzen/flüssig/sieden · Glitzer, Blasen, Dampf · T, eis/blasen, flamme · Lupe: Teilchenmodell.
- **Kerzenflamme** → Kerze im dunklen Raum · anzünden/Wachs schmilzt/Docht saugt/Wachsdampf verbrennt/ausblasen (Rauch) · Funken, Rauch · T, Flammenhöhe · Lupe: Wachsteilchen fest → flüssig → gasförmig → CO₂ + H₂O.
- **Rosten** → Eisennagel in Petrischale · trocken/feucht/Salzwasser/Tage später · Rostflecken wachsen (Rauschen-Schwelle steigt) · Tag, Rostanteil % · Lupe: Fe, O₂, H₂O.
- **Neutralisation/Indikator** → Erlenmeyerkolben mit Bürette · sauer/Tropfen/Umschlag/basisch · Tropfen fallen, Schlieren · pH, ml · Farbe nach echtem Indikator (Phenolphthalein: farblos → pink ab pH ~8,2; Universalindikator: rot → grün → blau).
- **Flammenfärbung** → Brenner mit Magnesiarinne · Na (gelb) / K (violett) / Li (rot) / Cu (grün) / Ca (ziegelrot) · Funken · Element, Farbe, Wellenlänge.
- **Elektrolyse von Wasser** → Hofmann-Apparat · Strom aus/an/Gasvolumen wächst/Knallgasprobe · Gasblasen an Elektroden · V(H₂) : V(O₂) = 2 : 1 · Lupe: H₂O → H₂ + O₂.
- **Kalkkreislauf** ↻ → Kalkstein/Branntkalk/Löschkalk/Kalkmörtel · Hitze, Wasserdampf, CO₂-Aufnahme · Masse, T.
- **Lösen von Salz** → Becherglas · Kristall/Rühren/gelöst/Eindampfen · Kristalle schrumpfen, Schlieren · gelöst g, Konzentration · Lupe: Ionengitter löst sich, Hydrathülle.

## Biologie
- **Photosynthese im Tagesverlauf** ↻ → Wasserpflanze im Aquarium · Nacht/Morgen/Mittag/Abend · O₂-Bläschen steigen nach Lichtstärke · Licht %, O₂-Blasen/min.
- **Keimung einer Bohne** → Topf im Querschnitt · Samen/Quellung/Wurzel/Spross/Blätter · Wassertropfen, Licht · Tag, Länge mm.
- **Laubfall/Jahreszeiten eines Laubbaums** ↻ → eigener Bildaufbau (z. B. Baum an einer Straße, Hügel, Vogelhaus – nicht See mit Schaukel) · Frühling/Sommer/Herbst/Winter · Blüten, Blätter, Schnee · Monat, Tageslänge h, T.

## Erdkunde / Physik
- **Wasserkreislauf** ↻ → Meer, Küste, Berg · Verdunsten/Kondensieren/Niederschlag/Abfluss · Dampf, Wolken, Regen, Fluss · T, Luftfeuchte %.
- **Vulkanausbruch** → Vulkan im Querschnitt · Ruhe/Magma steigt/Ausbruch/Lavastrom/Abkühlen · Funken, Asche · Druck, T.
- **Tag und Nacht/Mondphasen** ↻ → Horizont mit Häusern · Sonnenbahn, Sterne funkeln · Uhrzeit, Sonnenhöhe °.
- **Gezeiten** ↻ → Hafen mit Boot · Ebbe/Flut · Wasserstand m, Uhrzeit.

## Geschichte / GL
Eignet sich für **Wandel an einem Ort** (Phasen = Epochen): Dorfplatz 1850/1900/1950/heute, Hafen im Strukturwandel
(Ruhrgebiet: Zeche → Industriebrache → Landschaftspark) · Rauch, Lichter in Fenstern · Jahr, Einwohner, Arbeitsplätze.
Zahlen dann aus echten Quellen und im Szenenplan belegen.

## Muster, die sich bewährt haben
- **Teilchen, die durchlaufen**: `const s = (z.t * tempo / weg + a) % 1;` → x/y aus s; Menge `if (c > menge) return false`.
- **Objekt verschwindet stückweise** (schmelzen, verbrennen, rosten): Schwelle je Objekt `P.zufall(i, …)` gegen einen
  Fortschritt – die Teile verschwinden nacheinander, nicht gleichzeitig.
- **Flächen, die wachsen** (Rost, Moos, Schnee): Punkt sichtbar, wenn `P.rauschen(x*0.2, y*0.2) < anteil`.
- **Wellen/Oberflächen**: je Spalte `y = pegel + Math.sin(x*0.9 + z.t*k) * amp` und `P.rechteck(x, y, 1, tiefe, farbe)`.
- **Schwingen** (Schaukel, Pendel, Ast): Winkel = `amp * Math.sin(z.t * ω)`, Punkte entlang des Seils mit `P.linie`.
