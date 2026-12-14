# API für szene.js

Eine Szene ist eine Datei mit `const SZENE = { … }` und beliebigen Hilfsfunktionen. Alles läuft im Raster:
1 Einheit = 1 Punkt, Ursprung oben links, Standard 100 Spalten × 125 Zeilen.

## SZENE

```js
const SZENE = {
  titel: 'Vom Eis zum Dampf',          // Browser-Tab (und <title>)
  datei: 'wasser.js',                  // nur für das (optionale) Code-Fenster
  signatur: '@chemie.gsm',             // Zeile über der Statuszeile (weglassen = keine)
  raster: { spalten: 100, zeilen: 125 },   // Seitenverhältnis der Bühne (siehe „Rastergröße“)
  schleife: false,                     // Standard true: nahtloser Loop; false: Ablauf mit Ab-/Aufblende
  uebergang: 1.6,                      // Sekunden Überblendung zwischen Phasen (< kürzeste Phase)
  fps: 30,                             // Anzeige „running · 30 fps“ und Export
  code: false,                         // Standard: kein Code-Fenster; true nur, wenn ausdrücklich gewünscht
  titelImBild: false,                  // Titel oben links ins HUD schreiben
  stil: { punkt: 0.42, glimmen: 0.30, bloom: 0.16, vignette: 0.45 },   // nur in Ausnahmefällen ändern
  phasen: [
    { id: 'fest', name: 'fest', dauer: 6, notiz: 'Eis: Die Teilchen sitzen fest.' },
    …
  ],
  zeichne(g, z, P) { …; return { T, blasen }; },   // Werte für das HUD
  hud(z, w) { return [z.phase.name, `T ${w.T.toFixed(1)} °C`, `blasen ${w.blasen}`]; },
};
```

- `id`: kurz, ohne Leerzeichen (wird im Code als `// @id` und in `z.mix` benutzt). `name`: Anzeige (HUD, Bedienleiste, Lupe).
- `notiz`: Merksatz, erscheint gelblich über Signatur/Statuszeile; Phasenwechsel blenden nacheinander, nicht übereinander.
- `hud` gibt eine Liste zurück; Einträge werden mit 4 Leerzeichen getrennt. Max. ~55 Zeichen insgesamt (passt hochkant).
- `zeichne` bekommt den Raster-Kontext `g` frisch geschwärzt; Zustand (globalAlpha, Composite, Clip) wird danach zurückgesetzt.

## z – Zeit und Phasen

| | |
|---|---|
| `z.t` | Sekunden seit Beginn (bei Schleife 0 … dauer) |
| `z.i`, `z.phase` | aktuelle Phase (Index, Objekt mit `id, name, start, ende, dauer, notiz`) |
| `z.lokal`, `z.fortschritt` | Sekunden bzw. 0…1 innerhalb der aktuellen Phase |
| `z.phasen`, `z.gewichte` | alle Phasen; Überblend-Gewichte (Summe 1) |
| `z.w('id')` | Gewicht einer Phase 0…1 (weich) |
| `z.p('id')` | Fortschritt 0…1 in dieser Phase (davor 0, danach 1) |
| `z.einblend('id')` | für Texte: 0…1, aber nie zwei Texte gleichzeitig halb sichtbar |
| `z.mix({fest: -12, schmelzen: p => -12 + 12 * p, sieden: 100})` | Zahl, je Phase festgelegt, weich überblendet. Fehlende Phasen übernehmen den Wert der vorigen. Funktionen bekommen den Fortschritt `p` der Phase |
| `z.farbe({fest: '#a9d4f2', sieden: '#f6c48f'})` | dasselbe für Farben (`#rgb`, `#rrggbb`, `rgba()`) |
| `z.spur([[0, 0], [5, 1], [9, 0.3]])` | Wert über absolute Zeit, weich verbunden |

Bewegung über die Zeit – **immer diese Helfer statt `z.t` direkt**, dann ist jede Schleife nahtlos:

| | |
|---|---|
| `z.takt(periode, versatz)` | 0…1 Sägezahn mit etwa dieser Periode (Sekunden). In einer Schleife wird die Periode so gerundet, dass sie ganzzahlig in die Gesamtdauer passt |
| `z.schwingen(periode, versatz)` | −1…1 Sinus, ebenso schleifensicher (Wellen, Schaukeln, Flackern) |
| `z.rauschen(x, y, tempo)` | weiches Rauschen 0…1, das mit der Zeit wandert, schleifensicher (Wolken, Schlieren, Flammen) |

`P.funkeln` ist schon schleifensicher. Ohne Schleife (`schleife: false`) darf man auch `z.t` direkt benutzen.

**Faustregel:** Alles, was sich zwischen Phasen ändert, über `z.mix`/`z.farbe` ausdrücken – dann gibt es nie Sprünge.
Bei `z.mix` mit Funktionen darauf achten, dass der Endwert einer Phase zum Startwert der nächsten passt – in einer
Schleife auch der Endwert der letzten Phase zum Startwert der ersten.

## P – Zeichenhelfer (alle Koordinaten im Raster)

Formen: `P.pixel(x, y, f)` · `P.rechteck(x, y, w, h, f)` · `P.kreis(x, y, r, f)` · `P.ring(x, y, r, f, breite)` ·
`P.linie(x0, y0, x1, y1, f, breite)` · `P.form([[x,y], …], f)` (Vieleck) ·
`P.verlauf(x0, y0, x1, y1, [[0, f0], [1, f1]])` / `P.radial(x, y, r, stops)` → Füllung, an jede Form übergebbar.

Licht: `P.leuchten(x, y, r, f, stärke)` (additiver Lichthof) · `P.strahl(x0, y0, x1, y1, breite0, breite1, f, stärke)`
(Lichtkegel, z. B. Sonnenstrahlen durchs Laub/Fenster).

Teilchen: `P.schwarm(n, (i, a, b, c) => { …; return sichtbar; })` – ruft die Funktion für i = 0…n-1 mit drei festen
Zufallszahlen a, b, c ∈ [0,1) auf und zählt, wie oft `true` zurückkam (→ HUD-Zahl). Muster für Teilchen, die durchlaufen:
`const s = z.takt(weg / tempo * (0.8 + 0.4 * b), a);` → Position = Start + s · Weg. Mengen über die Phase steuern:
`if (c > menge) return false;`.
`P.funkeln(x, y, t, seed, f)` – ein Glitzerpunkt, der unregelmäßig aufblitzt (gibt 1 zurück, wenn gerade hell).

Text im Raster: `P.schrift('100°C', x, y, f, { mitte, rechts, skala: 2, alpha })` – 3×5-Pixelschrift (A–Z, ÄÖÜ, 0–9,
`. , : - + = / ° % ( ) ! ? → ← ↑ ↓ ·`, tiefgestellt ₀–₉, hochgestellt ⁰–⁹). Ein Zeichen = 4 Punkte breit, 5 hoch
(Umlaute 7 hoch). **Platz einplanen:** Breite = 4 · Zeichen − 1, also bei 100 Spalten höchstens ~12 Zeichen pro Beschriftung,
neben einer Lupe eher 8. Lieber kurze Wörter (`DAMPF`, `pH 7`) als Phrasen.

Rechnen: `P.zufall(i, salz)` (fest, 0…1) · `P.rauschen(x, y, z)` (weiches Rauschen 0…1) · `P.fbm(x, y, z, oktaven)` ·
`P.glatt(x)` (Smoothstep) · `P.klemme(x, a, b)` · `P.lerp(a, b, f)` · `P.welle(t, periode, phase)` (−1…1) ·
`P.mischFarbe(f1, f2, anteil)` · `P.mitAlpha(f, a)`.

Bereiche: `P.ausschnitt(x, y, r, () => …)` (kreisförmig beschneiden, z. B. Lupe) · `P.additiv(() => …)` (heller addieren) ·
`P.deckkraft(a, () => …)`.

Daneben geht jede normale Canvas-2D-Anweisung auf `g` (`g.beginPath()`, `g.quadraticCurveTo(…)`, `g.fill()` …).
**Achtung:** Die P-Helfer setzen `g.fillStyle`/`g.strokeStyle`. Wer danach selbst `g.fillRect` aufruft, setzt die Farbe
direkt davor neu – oder benutzt gleich `P.rechteck(…, farbe)`.

## Rastergröße

| Hauptbildschirm | Raster | Video (`--format auto`) |
|---|---|---|
| Smartboard, Beamer (16:9) | 160 × 90 | 1920 × 1080 |
| iPad, allgemein (passt überall ordentlich) | 100 × 125 | 1536 × 1920 |
| Handy-Video hochkant (TikTok, Reels) | 90 × 160 | 1080 × 1920 |

Was die Bühne nicht ausfüllt, wird mit leeren LED-Punkten aufgefüllt, die das Licht der Szene schwach aufnehmen
(`stil.wand`, `stil.umgebung`). Objekte unabhängig vom Raster ≥ 20 Punkte groß; bei 160 × 90 ist die Höhe knapp –
Hauptobjekt eher breit anlegen, HUD braucht die unteren ~12 Zeilen.

## Code-Fenster (optional, nur mit `code: true`)

Ein Kommentar `// @<phasen-id> – Beschreibung` markiert den Beginn des Abschnitts zu dieser Phase. Während der Phase
wandert die Markierung (helle Zeile) durch den Abschnitt bis zum nächsten Anker; das Fenster scrollt mit.
Reihenfolge der Abschnitte = Reihenfolge der Phasen, dann scrollt es ohne Sprünge. Nur `//`-Kommentare verwenden.

## Steuerung und URL-Parameter

Tastatur: Leertaste/K Pause · ←/→ ±2 s · 1–9 Phase · R/Pos1 Anfang · H HUD · F Vollbild (C Code-Fenster, falls erlaubt).
Maus/Touch: Tippen = Pause/Weiter, oben erscheint die Bedienleiste (Abspielen, Phasen-Knöpfe, Vollbild).
URL: `?t=12` Startzeit · `?pause=1` · `?hud=0` · `?code=1` · `?export&w=1920&h=1080` (für render.py).

Die Bühne wird immer so groß wie möglich mittig gezeigt, der Rest ist LED-Wand. Mit Code-Fenster: hochkant Code unten,
quer Code rechts.
