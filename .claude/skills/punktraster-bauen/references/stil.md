# Stil: Punktraster

Ziel ist der Eindruck einer **leuchtenden Punktwand**, auf der eine kleine, stimmungsvolle Szene lebt. Was die Engine
festlegt (Punktform, Schein, Vignette, HUD, Code-Fenster), ist erledigt; dieses Blatt regelt, **was in die Szene kommt**.

## Bildaufbau
- **Ein Hauptobjekt**, groß und mittig oder im goldenen Schnitt (Becherglas, Baum, Vulkan, Zelle …). Mindestens 20–30 Punkte
  breit, sonst verschwindet es im Raster. Höchstens 2–3 Nebenobjekte.
- **Dunkle Grundstimmung** (Hintergrund in Helligkeit 10–30 %), damit die Punkte leuchten. Reines Schwarz nur für Nacht/All.
- **1–2 Lichtquellen** mit `P.leuchten`/`P.strahl` (Fenster, Sonne, Flamme, Lampe, Glut). Licht macht die Stimmung.
- **Boden/Horizont** im unteren Drittel; die untersten ~12 Zeilen gehören dem HUD (dort nur ruhige, dunkle Flächen).
- Oben rechts sitzt die Zeit (`t 09.87s`) – dort nichts Wichtiges.
- Konturen und dünne Dinge (Seile, Glaswände, Zweige) als **1-Punkt-Linien in hellen Farben** – das wirkt fein und typisch.

## Farbe
- Pro Phase eine **Leitfarbe** (Herbst: Orange/Ocker, Winter: Blaugrau/Weiß, Sieden: warmes Licht + Weiß). Phasenwechsel
  sind vor allem Farb- und Lichtwechsel – über `z.farbe`.
- Gesättigte Farben nur für das, worauf es ankommt (Thermometer rot, Teilchen blau, Indikator pink). Rest gedeckt.
- Helle Akzente (Glitzer, Funken, Sterne) sind einzelne fast weiße Punkte – sparsam, aber immer etwas in Bewegung.

## Bewegung
- Immer **etwas lebt**: Glitzern, Staub im Licht, sanftes Schwingen (Schaukel, Blätter, Wellen), Flackern.
- Teilchen (Blätter, Schnee, Blasen, Funken, Moleküle) als Einzelpunkte oder 2×2-Punkte; Menge folgt der Phase und erscheint
  als Zahl im HUD (`leaves 45`, `blasen 38`, `flakes 72`).
- Bewegungen langsam und weich (`P.rauschen`, `Math.sin` mit kleinen Frequenzen). Hektik zerfällt im Raster zu Flimmern.

## Teilchenebene (Chemie/Physik/Bio)
Ein runder **Lupen-Einschub** (wie in `wasser.js`) zeigt das Modell zum sichtbaren Geschehen: Teilchen als 2×2-Punkte,
Lage und Bewegung je Phase gemischt, darunter der Phasenname in Pixelschrift, eine dünne Linie zum Ort im Bild.
So verbinden Schüler Stoff- und Teilchenebene – das ist der didaktische Mehrwert gegenüber dem Vorbild.

## Texte
- Im Bild nur kurze Wörter/Werte in Pixelschrift (`100°C`, `FEST`, `pH 7`, `CO₂`). Ganze Sätze gehören in die `notiz`.
- HUD-Statuszeile kleinschreiben wie Programmausgabe: `herbst    blätter 45    wind 3.0 m/s`.
- `notiz`: ein Merksatz je Phase, fachlich exakt, Schülersprache, ≤ 60 Zeichen.

## Code-Fenster
Der Code ist Teil der Ästhetik und darf gelesen werden: deutsche Kommentare, die erklären, **was im Bild passiert**
(„// das Eis schwimmt oben, weil es eine geringere Dichte hat“), sprechende Namen, kurze Zeilen, ein Abschnitt je Phase.
