# Der Gasbrenner (Chemie, Jahrgang 7)

Interaktive Lernseite mit 3D-Modellen. Die Schülerinnen und Schüler lernen die Bauteile kennen,
bauen den Brenner zusammen, stellen die drei Flammen ein und drehen Gas- und Luftzufuhr selbst.
Am Ende steht die Vorbereitung auf den Brennerführerschein am echten Brenner.

Die Seite besteht aus einer einzigen Datei: `dist/index.html`. Sie braucht keinen Server und ist
unabhängig von der Flask-App in diesem Repo. Zum Ausprobieren genügt es, die Datei im Browser zu
öffnen. `#lernen` ist die Schüleransicht, `#tafel` die Ansicht für Lehrkraft und Smartboard.

## Ändern und bauen

Benötigt werden Node.js und Python 3.

```bash
npm ci
python3 build.py
```

| Datei | Inhalt |
|---|---|
| `src/app.js` | Stationen, Texte, Prüfungsfragen, PDF für die Lernenden |
| `src/szenen.js` | 3D-Szenen der Aufgaben, auch „Dreh selbst“ (`szDrehen`, Aufträge in `DREH`) |
| `src/modelle.js` | 3D-Modelle: Brenner, Flamme, Gashahn, Labortisch |
| `src/drei.js` | 3D-Bühne: Kamera, Licht, Beschriftungen |
| `src/tafel.js` | Lehreransicht: Hinweise, Ablaufpläne (`PLAENE`), Tafelbilder |
| `src/hilfen.js`, `src/style.css`, `src/index.html` | Hilfsfunktionen, Gestaltung, Gerüst |

## Prüfen

Die Skripte in `pruefung/` spielen die Seite mit Playwright durch. Aufruf aus diesem Ordner,
nach dem Bauen. Playwright muss dafür installiert sein.

```bash
node pruefung/stationen.js ruhig 1180 800 5     # Stationen: 01, 2, 3, 4, 5, 6 oder 78
node pruefung/drehen.js 820 1080 touch          # „Dreh selbst“ mit Touch-Gesten
node pruefung/tafel.js 1600 900                 # Lehreransicht
node pruefung/breiten-pdf.js breite 375 700     # auch: pdf, ohnewebgl
```

## Hinweise

- Antworten bleiben im Browser des Geräts (`localStorage`). Es werden keine Daten verschickt.
- Die Seite verweist auf zwei Arbeitsblätter (AB 1 Infotext, AB 2 Brennercheckliste). Diese liegen
  nicht im Repo.
- Eingebettet sind three.js 0.160.0 und jsPDF 2.5.1, beide unter MIT-Lizenz.
