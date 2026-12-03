# API für szene.js

Eine Szene ist eine Datei mit `const SZENE = { … }` und beliebigen Hilfsfunktionen. Alles läuft im Raster:
1 Einheit = 1 Punkt, Ursprung oben links, Standard 100 Spalten × 125 Zeilen.

## SZENE

```js
const SZENE = {
  titel: 'Vom Eis zum Dampf',          // Browser-Tab (und <title>)
  datei: 'wasser.js',                  // Name in der Kopfzeile des Code-Fensters
  signatur: '@chemie.gsm',             // Zeile über der Statuszeile (weglassen = keine)
  raster: { spalten: 100, zeilen: 125 },   // Seitenverhältnis der Bühne; 90×120 … 120×150 sind gut
  schleife: false,                     // true: nahtloser Loop (letzte Phase blendet in die erste)
  uebergang: 1.6,                      // Sekunden Überblendung zwischen Phasen (< kürzeste Phase)
  fps: 30,                             // Anzeige „running · 30 fps“ und Export
  code: true,                          // Code-Fenster standardmäßig an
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

**Faustregel:** Alles, was sich zwischen Phasen ändert, über `z.mix`/`z.farbe` ausdrücken – dann gibt es nie Sprünge.
Bei `z.mix` mit Funktionen darauf achten, dass der Endwert einer Phase zum Startwert der nächsten passt.

## P – Zeichenhelfer (alle Koordinaten im Raster)

Formen: `P.pixel(x, y, f)` · `P.rechteck(x, y, w, h, f)` · `P.kreis(x, y, r, f)` · `P.ring(x, y, r, f, breite)` ·
`P.linie(x0, y0, x1, y1, f, breite)` · `P.form([[x,y], …], f)` (Vieleck) ·
`P.verlauf(x0, y0, x1, y1, [[0, f0], [1, f1]])` / `P.radial(x, y, r, stops)` → Füllung, an jede Form übergebbar.

Licht: `P.leuchten(x, y, r, f, stärke)` (additiver Lichthof) · `P.strahl(x0, y0, x1, y1, breite0, breite1, f, stärke)`
(Lichtkegel, z. B. Sonnenstrahlen durchs Laub/Fenster).

Teilchen: `P.schwarm(n, (i, a, b, c) => { …; return sichtbar; })` – ruft die Funktion für i = 0…n-1 mit drei festen
Zufallszahlen a, b, c ∈ [0,1) auf und zählt, wie oft `true` zurückkam (→ HUD-Zahl). Muster für Teilchen, die durchlaufen:
`const s = (z.t * tempo / weg + a) % 1;` → Position = Start + s · Weg. Mengen über die Phase steuern: `if (c > menge) return false;`.
`P.funkeln(x, y, t, seed, f)` – ein Glitzerpunkt, der unregelmäßig aufblitzt (gibt 1 zurück, wenn gerade hell).

Text im Raster: `P.schrift('100°C', x, y, f, { mitte, rechts, skala: 2, alpha })` – 3×5-Pixelschrift (A–Z, ÄÖÜ, 0–9,
`. , : - + = / ° % ( ) ! ? → ← ↑ ↓ ·`, tiefgestellt ₀–₉, hochgestellt ⁰–⁹). Ein Zeichen = 4 Punkte breit, 5 hoch.

Rechnen: `P.zufall(i, salz)` (fest, 0…1) · `P.rauschen(x, y, z)` (weiches Rauschen 0…1) · `P.fbm(x, y, z, oktaven)` ·
`P.glatt(x)` (Smoothstep) · `P.klemme(x, a, b)` · `P.lerp(a, b, f)` · `P.welle(t, periode, phase)` (−1…1) ·
`P.mischFarbe(f1, f2, anteil)` · `P.mitAlpha(f, a)`.

Bereiche: `P.ausschnitt(x, y, r, () => …)` (kreisförmig beschneiden, z. B. Lupe) · `P.additiv(() => …)` (heller addieren) ·
`P.deckkraft(a, () => …)`.

Daneben geht jede normale Canvas-2D-Anweisung auf `g` (`g.beginPath()`, `g.quadraticCurveTo(…)`, `g.fill()` …).
**Achtung:** Die P-Helfer setzen `g.fillStyle`/`g.strokeStyle`. Wer danach selbst `g.fillRect` aufruft, setzt die Farbe
direkt davor neu – oder benutzt gleich `P.rechteck(…, farbe)`.

## Code-Abschnitte

Ein Kommentar `// @<phasen-id> – Beschreibung` markiert den Beginn des Abschnitts zu dieser Phase. Während der Phase
wandert die Markierung (helle Zeile) durch den Abschnitt bis zum nächsten Anker; das Fenster scrollt mit.
Reihenfolge der Abschnitte = Reihenfolge der Phasen, dann scrollt es ohne Sprünge. Nur `//`-Kommentare verwenden.

## Steuerung und URL-Parameter

Tastatur: Leertaste/K Pause · ←/→ ±2 s · 1–9 Phase · R/Pos1 Anfang · C Code-Fenster · H HUD · F Vollbild.
Maus/Touch: Tippen = Pause/Weiter, Bedienleiste erscheint (Phasen-Knöpfe, code, Vollbild).
URL: `?t=12` Startzeit · `?pause=1` · `?code=0` · `?hud=0` · `?layout=hoch|quer` · `?export&w=1080&h=1920` (für render.py).

Layout automatisch: hochkant (Handy, iPad hochkant) Bühne oben, Code unten; quer (Smartboard) Bühne links, Code rechts.
