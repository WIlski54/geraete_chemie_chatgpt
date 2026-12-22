# Das lebendige Labor

Ein 3D-Popup-Buch im Browser: Das Buch klappt auf, eine Laborlandschaft mit DNA-Doppelhelix, Glasgeräten und Akademie wächst heraus, dann steigen eine tierische und eine pflanzliche Zelle aus dem Erlenmeyerkolben und fliegen um das Buch.

Die fertige Seite ist eine einzige Datei: `static/popupbuch/index.html`. Sie läuft auch per Doppelklick ohne Server. In der Flask-App liegt sie unter `/static/popupbuch/index.html` und braucht keinen Login.

## Bedienung

| Aktion | Wirkung |
| --- | --- |
| Buch antippen | öffnet das Buch, die Zellen starten von selbst |
| Gegenstand antippen | Infokarte |
| Zelle antippen | Zelle schwebt nach vorn und bleibt dort, bis die Karte zu ist |
| Kolben antippen, „Zellen neu starten“ | Flug beginnt von vorn |
| Ziehen, zwei Finger oder Mausrad | drehen und zoomen |
| Knöpfe unten rechts | Ansicht zurücksetzen, Ton an/aus, Buch schließen |

Ist im Gerät „Bewegung reduzieren“ eingestellt, läuft alles ruhiger ab.

## Bauen und prüfen

```sh
npm ci
npm run build                 # schreibt ../static/popupbuch/index.html
node tools/test.mjs maus      # ebenso: touch, ruhig, ton
node tools/shot.mjs bilder 1366x1024 12.6 19
```

Für die Prüfwerkzeuge muss Playwright mit Chromium verfügbar sein; es steht absichtlich nicht in `package.json`. Mit `SEITE=/pfad/datei.html` prüfen sie eine andere Datei.

## Aufbau

- `src/main.js`: Ablauf, Kamera, Eingabe. Jede Stellung ist eine Funktion der Zeit, deshalb läuft das Buch auch rückwärts zu.
- `src/book.js`, `room.js`, `dna.js`, `academy.js`, `glass.js`, `symbols.js`: Szene
- `src/cells.js`: beide Zellen, Funkenspur und Flugbahn
- `src/info.de.js`: alle Kartentexte
- `src/sound.js`: Klänge, live im Browser erzeugt

Modelle, Texturen und Töne entstehen im Code. Es gibt keine Anfragen an fremde Server und keine Cookies. Verwendet wird three.js (MIT-Lizenz).

## Grenzen

- Geprüft in Chromium mit Software-Grafik, nicht auf einem echten iPad und nicht in Safari.
- Der Ton wurde nur gemessen, nicht angehört.
- Die Kartentexte sind nicht fachlich gegengelesen.
- Größen sind nicht maßstäblich. Die Farben der Zellbestandteile sind gewählt, nicht natürlich.
