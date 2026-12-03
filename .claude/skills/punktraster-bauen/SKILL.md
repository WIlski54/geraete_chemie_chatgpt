---
name: punktraster-bauen
description: Verwenden, wenn Stephan eine Animation im Punktraster-/LED-Look will – eine Szene aus leuchtenden runden Punkten (Dot-Matrix, „ASCII-/Pixel-Art wie auf TikTok“, „wie die Seeschaukel-Demo“, „Jahreszeiten-Animation mit Code darunter“), die in Phasen abläuft (z. B. Aggregatzustände, Reaktionsverlauf, Tag/Nacht, Jahreszeiten, Stoffkreislauf), mit Teilchen-Effekten, Statuszeile mit Messwerten und mitlaufendem Code-Fenster darunter. Auch bei „/punktraster-bauen …“, „mach das im Punkt-Look“, „Dot-Matrix-Animation zu Thema X“, „Loop fürs Smartboard/Instagram/TikTok mit Code“, „Pixel-Animation, die zeigt, was im Becherglas passiert“. Für jedes Fach und Thema. Erzeugt eine einzige offline-fähige HTML-Datei (iPad, Smartboard, Beamer, im Arbeitsblatt einbettbar) und auf Wunsch ein MP4 (hochkant 1080×1920 oder quer). Nicht für Papiertheater (papiertheater-bauen), 3D-Modellwelten (modellwelt-bauen) oder Arbeitsblätter selbst (ab-bauen).
---

# Punktraster-Animation bauen

Eine kurze, stumme Animation im festen **Punktraster-Look**: Die Szene wird als kleines Pixelbild (Standard 100 × 125)
gezeichnet und jedes Pixel als runder, leicht glimmender Punkt auf fast schwarzem Grund dargestellt – wie eine LED-Wand.
Die Szene läuft in **Phasen** ab, die weich ineinander überblenden (Sommer → Herbst → Winter, fest → flüssig → gasförmig …);
Glitzer, Blasen, Flocken, Funken leben als einzelne helle Punkte. Darüber eine Monospace-Statuszeile mit Live-Messwerten
(`sieden   T 100.0 °C   blasen 38   flamme 100%`), oben rechts die Zeit (`t 21.84s`), darunter ein Editor-Fenster, das den
**echten Quelltext der Szene** zeigt und mitscrollt – passend zur jeweiligen Phase („running · 30 fps“).

Vorbild war ein TikTok-Clip (See mit Schaukel, Jahreszeiten, Python-Code darunter). Dessen Urheber verbietet KI-Verarbeitung
seines Codes – deshalb ist hier **alles eigenständig neu gebaut**: nur die Optik ist übernommen, kein Code, keine Szene.
Nie den Originalclip oder dessen Szene nachbauen; jedes Projekt bekommt eine eigene, zum Thema passende Bildidee.

Ergebnis je Projekt: `szene.js` (die einzige Datei, die du schreibst) → `<name>.html` (eine Datei, offline) + optional
`<name>.mp4` + Kontaktbogen zur Kontrolle.

## Gesetzt – nicht nachfragen

| Vorgabe | Wo |
|---|---|
| Punktraster, Schein, Vignette, HUD-Aufbau, Code-Fenster (Farben, Kopfzeile, Mitscrollen), Bedienleiste, Steuerung per Tastatur/Touch, iframe-Schnittstelle | `assets/engine.js` + `assets/huelle.html` – nie anfassen |
| Bildsprache: dunkle Grundstimmung, 1–2 Lichtquellen mit Schein, wenige klare Objekte, Teilchen als Einzelpunkte, Phasen als Stimmungswechsel | `references/stil.md` |
| Kein Ton (wie das Vorbild). Texte im Bild nur über HUD-Notiz und 3×5-Pixelschrift | – |
| Ausgabe: HTML immer, MP4 auf Wunsch (Standard hochkant 1080×1920, für Smartboard `--format quer`) | `scripts/render.py` |

## Ablauf

### 1 · Klären (eine Nachricht, nur was fehlt)
- **Thema** und worauf es ankommt (Kernaussage(n), die man am Ende gesehen haben soll), ggf. Jahrgang.
- **Phasen**: 3–5 Zustände/Stationen. Schlag sie selbst vor, wenn Stephan nur das Thema nennt.
- **Endlosschleife** (Jahreszeiten, Kreisläufe, Tag/Nacht → `schleife: true`) oder **Ablauf mit Ende** (Reaktion, Erhitzen → `false`)?
- Optional: Signatur (Standard `@chemie.gsm`), MP4 ja/nein und Format.

Hat Stephan das schon gesagt oder „mach einfach“, nicht nachfragen – sinnvolle Annahmen treffen und im Plan nennen.

### 2 · Szenenplan (kurz zeigen, Freigabe abwarten)
Als knappe Liste im Chat: **Bildaufbau** (Hintergrund, Hauptobjekt, Lichtquelle, wo was im 100×125-Raster liegt),
**je Phase** Dauer (4–9 s), was sich ändert, Teilchen-Effekt, `notiz` (ein Merksatz ≤ 60 Zeichen),
**HUD-Werte** (2–4 echte Größen: Temperatur, pH, Anzahl Teilchen, Uhrzeit …) und ggf. **Lupe/Teilchenebene** als Einschub.
Fachlich prüfen: Was im Bild passiert, muss stimmen (Plateaus, Farben von Indikatoren, Reihenfolge). Vereinfachungen nennen.
Ideen und erprobte Muster je Fach: `references/ideen.md`.

### 3 · Bauen
1. Projektordner anlegen (PC: `D:\KI Projekte\<Thema> (Punktraster)`; Cloud: Arbeitsordner der Sitzung) und das
   passende Beispiel als `szene.js` hineinkopieren: `assets/beispiele/wasser.js` (Ablauf mit Ende) oder
   `wasserkreislauf.js` (Endlosschleife). Beide zeigen alle Bausteine (Phasen, Mischen, Teilchen, Lupe mit
   Teilchenmodell, Pixelschrift, Code-Abschnitte). Raster nach Haupteinsatz wählen (`references/api.md` → „Rastergröße“).
2. `szene.js` für das Thema neu schreiben. API: `references/api.md`. Die Grundsätze dahinter:
   - `zeichne(g, z, P)` ist eine **reine Funktion der Zeit** – kein Zustand zwischen Bildern, kein `Math.random()`.
     Nur so funktionieren Springen, Pause, Export und Prüfbilder. Zufall immer über `P.zufall(i, salz)`.
   - Übergänge entstehen von selbst, wenn Größen über `z.mix({...})` / `z.farbe({...})` je Phase angegeben werden.
   - Bewegung über `z.takt`, `z.schwingen`, `z.rauschen` statt über `z.t` – dann ist auch eine Endlosschleife nahtlos.
   - Der Quelltext ist **Teil des Bildes**: deutsche Kommentare, sprechende Funktionsnamen, kurze Zeilen (< 90 Zeichen),
     pro Phase ein Abschnitt mit `// @<phasen-id> – was hier passiert`. Das Code-Fenster springt in der Phase dorthin.
3. Bauen: `python "${CLAUDE_SKILL_DIR}/scripts/bauen.py" szene.js <name>.html`
   (steht der Platzhalter nicht aufgelöst da, liegt `scripts/` neben dieser SKILL.md).

### 4 · Selbst prüfen (Pflicht, bevor Stephan es sieht)
```bash
python "${CLAUDE_SKILL_DIR}/scripts/render.py" <name>.html --info            # rendert alle 0,5 s, meldet Fehler
python "${CLAUDE_SKILL_DIR}/scripts/render.py" <name>.html --bogen bogen.jpg # Mitte jeder Phase + jeder Übergang
```
Kontaktbogen **ansehen** (bei Schleifen zeigt er zusätzlich das letzte und erste Bild – sie müssen fast gleich aussehen)
und nach `references/fallstricke.md` korrigieren: Ist in jeder Phase auf einen Blick klar, was
passiert? Hauptobjekt groß genug (≥ 20 Punkte), Kontrast zum Hintergrund, nichts Wichtiges unter HUD (untere ~12 Zeilen,
Ecke oben rechts), Werte im HUD plausibel, Übergänge ohne Sprünge. Für Details einzelne Bilder in voller Größe
(`--snap 3,9.5 --out snaps`). Iterieren, bis es stimmt. Einmal live im Browser öffnen (Cloud: Playwright-Screenshot
mit `?t=<sek>`), Konsole fehlerfrei.

### 5 · Ausliefern
- HTML: im Projektordner; in der Cloud zusätzlich als privates Artifact veröffentlichen (Link nennen) und mit SendUserFile senden.
- MP4 (wenn gewünscht): `python "${CLAUDE_SKILL_DIR}/scripts/render.py" <name>.html --mp4 <name>.mp4 [--format quer] [--runden 2]`
  (~5 s Rechenzeit je Filmsekunde; in der Cloud mit `run_in_background` starten und in derselben Antwort abwarten).
- Kurz sagen: Bedienung (Leertaste, 1–9 Phasen, C Code an/aus, H HUD, F Vollbild, Tippen = Pause; URL-Parameter `?code=0`,
  `?t=12`, `?layout=quer`), was fachlich vereinfacht ist.

## Im Arbeitsblatt einbetten
Die HTML spricht im iframe dasselbe postMessage-Protokoll wie Papiertheater und Modellwelt (`{mw:'springe', t}`,
`{mw:'kapitel', n}` = Phase n, `spielen`, `anhalten`, `status`, `info`; Rückmeldung `art: 'punktraster'` mit `phase`).
Damit kann `ab-bauen` Aufgaben an eine Phase binden („Halte in Phase 2 an: Was zeigt das Thermometer?“). Für
iframe-Einbettung `?code=0` anhängen, wenn der Platz knapp ist.

## Vorlage pflegen
Gelungene Szenen als weiteres Beispiel nach `assets/beispiele/` legen und in `references/ideen.md` eintragen; neue
allgemeine Muster dort unter „Muster, die sich bewährt haben“ ergänzen. Änderungen an der Engine nur, wenn sie allen Szenen
nützen – dann alle Beispiele neu bauen und ihre Kontaktbögen prüfen.
