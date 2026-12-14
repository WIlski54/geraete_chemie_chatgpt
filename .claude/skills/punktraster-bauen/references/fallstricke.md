# Fallstricke (beim Prüfen des Kontaktbogens durchgehen)

| Symptom | Ursache | Abhilfe |
|---|---|---|
| Eine Fläche hat plötzlich die Farbe eines anderen Objekts | `g.fillRect` nach einem P-Helfer, der `g.fillStyle` umgesetzt hat | Farbe direkt davor setzen oder `P.rechteck(…, farbe)` |
| Bild springt beim Zurückspulen/Pausieren, Export sieht anders aus als live | Zustand zwischen Bildern (Variablen außerhalb von `zeichne`, `Math.random`) | Alles aus `z.t` berechnen; Zufall nur über `P.zufall`/`P.schwarm` |
| Sprung an der Schleifen-Naht (Bogen-Bilder „Naht: letztes/erstes Bild“ unterscheiden sich) | `z.t` direkt in `Math.sin`, `% 1`, `P.rauschen`; oder `z.mix`-Endwert der letzten ≠ Startwert der ersten Phase | `z.takt`/`z.schwingen`/`z.rauschen`; Werte angleichen |
| Sprung beim Phasenwechsel | Wert per `if (z.phase.id === …)` statt über `z.mix`; oder Funktionswerte, deren Ende nicht zum Anfang der nächsten Phase passt | `z.mix`/`z.farbe`; Endwerte angleichen |
| Zwei Beschriftungen halb übereinander | Text mit `z.w()` überblendet | `z.einblend(id)` als alpha |
| Objekt verschwindet hinter einem anderen | Zeichenreihenfolge (später = vorne) | Reihenfolge in `zeichne` ändern; fachlich mitdenken (Eis schwimmt oben!) |
| Alles wirkt flau/grau | Hintergrund zu hell oder zu viele mittlere Töne | Hintergrund dunkler, Hauptobjekt heller/gesättigter, eine Lichtquelle mehr |
| Weiße „Klötze“ | Flächen in fast Weiß ohne Kanten | Leicht farbig füllen, Licht- und Schattenkante als 1-Punkt-Linie |
| Flimmern | Hohe Frequenzen, Teilchen springen zwischen Rasterzellen hin und her | Langsamer, weniger Teilchen, Positionen mit `Math.round` nur bei 2×2-Teilchen |
| HUD-Zeile abgeschnitten | > ~55 Zeichen | Weniger/kürzere Einträge |
| Pixelschrift-Beschriftung überdeckt Objekte | Zu viele Zeichen (4 Punkte je Zeichen) | ≤ 8–12 Zeichen, Platz im Szenenplan reservieren |
| Breite schwarze/LED-Ränder am Smartboard | Raster passt nicht zum Bildschirm | Raster nach Hauptbildschirm wählen (api.md → Rastergröße) |
| Nur mit `code: true`: Code-Zeilen abgeschnitten, Fenster scrollt wild | Zeilen > 90 Zeichen; Anker `// @id` fehlen/falsche Reihenfolge | Umbrechen; je Phase ein Anker, in Reihenfolge |
| Engine startet nicht (`render.py`: „Seite nicht bereit“) | Syntaxfehler in szene.js oder `</script` im Text | HTML im Browser öffnen, Konsole lesen; `node --check szene.js` |
| Rote Fehlermeldung im Bild | Laufzeitfehler in `zeichne` (Meldung steht im Bild und in `render.py --info`) | Zeile beheben, neu bauen |
| Fachlich schief | Plateaus, Reihenfolgen, Farben (Indikatoren, Flammenfärbung) nicht geprüft | Vor dem Bauen im Szenenplan klären; Werte im HUD gegenprüfen |
