# Das lebendige Labor

Ein 3D-Popup-Buch im Browser: Das Buch klappt auf, eine Laborlandschaft mit DNA-Doppelhelix, Glasgeräten und Akademie wächst heraus, dann steigen eine tierische und eine pflanzliche Zelle aus dem Erlenmeyerkolben und fliegen um das Buch.

Auf der zweiten Doppelseite stehen beide Zellen groß nebeneinander. Von dort führt eine Reise mit der Kamera hinein: sechs Stationen in der Tierzelle, fünf in der Pflanzenzelle.

Die fertige Seite ist eine einzige Datei: `static/popupbuch/index.html`. Sie läuft auch per Doppelklick ohne Server. In der Flask-App liegt sie unter `/static/popupbuch/index.html` und braucht keinen Login.

## Bedienung

| Aktion | Wirkung |
| --- | --- |
| Buch antippen | öffnet das Buch, die Zellen starten von selbst |
| Gegenstand antippen | Infokarte |
| Zelle antippen | Zelle schwebt nach vorn und bleibt dort, bis die Karte zu ist; „In die Zelle hineinfliegen“ startet die Reise |
| „Umblättern: Reise in die Zelle“ | Labor klappt ein, das Blatt wendet, die Zellen landen und wachsen |
| Zellbestandteil antippen | fliegt hin oder zeigt eine Karte |
| „Weiter“, Pfeil zurück, × | Stationen der Reise, zurück zum Buch |
| Tasten: Bild auf/ab, Pfeile, Esc | umblättern, Stationen wechseln, Reise beenden |
| Kolben antippen, „Zellen neu starten“ | Flug beginnt von vorn |
| Ziehen, zwei Finger oder Mausrad | drehen und zoomen |
| Knöpfe unten rechts | Ansicht zurücksetzen, Ton an/aus, Buch schließen |

Ist im Gerät „Bewegung reduzieren“ eingestellt, läuft alles ruhiger ab.

## Zweites Buch: „Die Laborkiste“ (Jahrgang 7, Einstieg Laborgeräte)

Datei: `../static/laborkiste/index.html`, im Betrieb unter `/static/laborkiste/index.html`. Gedacht für die Stunde mit den echten Kisten: Jedes Kind hat ein iPad, vier Kinder teilen sich eine Kiste, gezeichnet wird mit Bleistift auf Papier.

1. **Titelseite:** Eine Kiste springt auf, 13 Geräte fliegen heraus und um das Buch.
2. **Unsere Kiste:** Die Kinder tippen an, was in ihrer echten Kiste liegt. „Fertig“ blättert zum ersten gewählten Gerät und nennt alle, die noch fehlen.
3. **Ansehen:** Gerät antippen und drehen. Dazu stehen Name, Zweck und Merkmal.
4. **Zeichnen:** Drei Tipps helfen nacheinander (Mittellinie, eine Hälfte, Einzelheiten). Die fertige Musterzeichnung zeigt das Buch erst nach „Ich habe gezeichnet“.
5. **Vergleichen:** Das Gerät wird durchgeschnitten und zur Strichzeichnung. Die Kinder haken an ihrem Blatt ab, was stimmt.

Alle 46 Geräte des Arbeitsblatts sind enthalten, verteilt auf sechs Doppelseiten. „Inhalt“ springt direkt zu jeder Seite.

| Seite | Geräte |
| --- | --- |
| 1 Gefäße | Reagenzglas, Reagenzglasgestell, Becherglas, Standzylinder mit Abdeckscheibe, Erlenmeyerkolben, Rundkolben, Stehkolben, Spitzkolben |
| 2 Messen und dosieren | Messzylinder, Pipette, Bürette, Kolbenprober, Thermometer, Spritzflasche, Tropftrichter |
| 3 Erhitzen | Gasbrenner, Dreifuß, Mineralfasernetz, Tondreieck, Porzellantiegel, Tiegelzange, Abdampfschale, Reagenzglasklammer |
| 4 Halten und verbinden | Stativplatte, Stativstange, Stativmuffe, Stativklammer, Stativring, durchbohrte Gummistopfen, U-Rohr |
| 5 Trennen und kühlen | Trichter, Filternutsche, Saugflasche, Wasserstrahlpumpe, Gaswaschflasche, Pneumatische Wanne, Liebigkühler, Schlangenkühler |
| 6 Vorbereiten | Schutzbrille, Spatel, Reibschale mit Pistill, Uhrglas, Reagenzglasbürste, Säurekappenflasche, Verbrennungslöffel, Porzellanschiffchen |

Auswahl und Fortschritt bleiben im `localStorage` des Geräts und lassen sich unter „Unsere Kiste“ löschen. Es werden keine Schülerdaten übertragen.

Quellen: `src/kiste/`. Texte stehen in `texte.de.js`, die Umrisse der Geräte in `geraete.js`, `messen.js`, `erhitzen.js`, `halten.js`, `trennen.js` und `vorbereiten.js` (eine Linie je Gerät ergibt Modell und Zeichnung), der Seitenplan in `plan.js`.

## Arbeitsblatt „Laborgeräte entdecken“ (Jahrgang 7)

Datei: `../static/arbeitsblatt/index.html`, im Betrieb unter `/static/arbeitsblatt/index.html`. Das Arbeitsblatt der Lernapp als eine Seite ohne Server, mit den 3D-Modellen aus der Laborkiste.

1. **Übersicht:** Das alte Blatt liegt da (Scan). Wer eine Zeichnung antippt, weckt genau dieses Gerät: Vom Finger läuft eine Welle über das Papier, die Tinte wird zu Relief und Farbe, das Gerät steht auf, während das Blatt zurücksinkt und unscharf wird. Alle anderen Zeichnungen bleiben gedruckt. Das Gerät lässt sich drehen und vergrößern, beim Schließen legt es sich wieder in seine Zeichnung. Bei „Bewegung reduzieren“ steht es sofort da.
2. **Lesepfad, Einstieg (A/B/C), Geräte-Quiz, Zeichnen, Domino:** Der Lesepfad hat zwei Fassungen: den einfachen Text (Voreinstellung, `src/blatt/texte.js`) und den Expertentext, umschaltbar in jedem Abschnitt, jeweils mit eigenen Fragen. Expertentext und alle übrigen Fragen stammen wörtlich aus `../templates/index.html` und `../static/js/app.js`. Gezeichnet wird auf Papier, danach vergleichen die Kinder mit einer Strichzeichnung.
3. **Speichern:** PDF, Text oder Ergebnisblatt in groß. Alles bleibt im `localStorage` des Geräts.
4. **Für Lehrkräfte** (`#tafel`): alle Bereiche offen, dazu die Lösungen.

Nicht enthalten, weil sie einen Server brauchen: KI-Tutor, Handschrifterkennung, KI-Rückmeldung, Dashboard und Anmeldung.

Zum Ausdrucken: `../static/material/laborgeraete_uebersicht_3d.pdf` (A4, gleiche Anordnung wie das alte Blatt).

Quellen: `src/blatt/`. `plan.js` legt den Platz jedes Geräts fest, `wachsen.js` und `erwachen.js` lassen ein Gerät aus dem Blatt wachsen, `buehne.js` ist die drehbare 3D-Ansicht in den Aufgaben. `felder.png` sagt für jeden Strich des Scans, zu welchem Gerät er gehört. `felder.png`, `bilder.json` und `aufgaben.json` sind erzeugt (siehe unten).

## Bauen und prüfen

```sh
npm ci
npm run build                 # schreibt ../static/popupbuch/index.html
node build.mjs kiste          # schreibt ../static/laborkiste/index.html
node tools/blatt-bilder.mjs   # rendert die Gerätebilder nach src/blatt/bilder.json
node tools/blatt-felder.mjs schau.png  # ordnet die Striche des Scans den Geräten zu (src/blatt/felder.png), schau.png zeigt es farbig
node tools/blatt-aufgaben.mjs # liest Texte und Fragen aus der Lernapp nach src/blatt/aufgaben.json
node build.mjs blatt          # schreibt ../static/arbeitsblatt/index.html
node tools/blatt-druck.mjs    # schreibt das A4-Blatt als PDF
node tools/blatt-test/durchlauf.mjs   # ebenso: ansicht, breiten, lehrkraft, decken 0|1|2|3, geraete 820x1180 0|1, antippen 820 1180, verwandlung naht|fehler
node tools/blatt-test/bilder.mjs 1180 820 erlenmeyer 0.6,1.0,1.4,2.7   # Übergang als Einzelbilder
node tools/test.mjs maus      # ebenso: touch, ruhig, ton, zelle, zelletouch, zellezu
node tools/kiste-test.mjs maus   # Laborkiste, ebenso: touch, ruhig, ton, zu, seiten, seitentouch, geraete1 bis geraete6, layout1, layout2
node tools/shot.mjs bilder 1366x1024 12.6 19
node tools/kiste.mjs bilder 1366x1024 titel s3 an:becherglas k:becherglas:7.3
node tools/reise.mjs bilder 1366x1024 b p2.7 tier3 pflanze1   # Zellseite, Umblättern, Stationen
```

Für die Prüfwerkzeuge muss Playwright mit Chromium verfügbar sein; es steht absichtlich nicht in `package.json`. Mit `SEITE=/pfad/datei.html` prüfen sie eine andere Datei.

## Aufbau

- `src/main.js`: Ablauf, Kamera, Eingabe. Jede Stellung ist eine Funktion der Zeit, deshalb läuft das Buch auch rückwärts zu.
- `src/book.js`, `room.js`, `dna.js`, `academy.js`, `glass.js`, `symbols.js`: Szene
- `src/cells.js`: beide Zellen, Funkenspur und Flugbahn
- `src/outline.js`, `organelles.js`, `cellworld.js`: die großen Zellen der zweiten Doppelseite
- `src/tour.js`: Kamerafahrt und Blickpunkte der Reise
- `src/info.de.js`: alle Texte der Karten und Stationen
- `src/sound.js`: Klänge, live im Browser erzeugt

Modelle, Texturen und Töne entstehen im Code. Es gibt keine Anfragen an fremde Server und keine Cookies. Verwendet wird three.js (MIT-Lizenz).

## Grenzen

- Die automatischen Tests laufen in Chromium mit Software-Grafik, nicht auf einem echten iPad und nicht in Safari.
- Der Ton wurde nur gemessen, nicht angehört.
- Die Zahlen der Reise sind per Websuche belegt (`facts.md`), aber kein Text ist fachlich gegengelesen.
- Die Zellseite ist aufwendiger als das Labor. Auf schwachen Geräten sinkt automatisch die Bildschärfe.
- Größen sind nicht maßstäblich. Die Farben der Zellbestandteile sind gewählt, nicht natürlich.
