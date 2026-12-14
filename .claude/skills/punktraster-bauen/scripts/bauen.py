"""Baut aus einer Szenen-Datei (szene.js) eine einzige, offline lauffähige HTML-Datei im Punktraster-Stil.

Aufruf:
  python bauen.py <szene.js> [<ziel.html>] [--titel "…"]

Ohne Ziel landet die HTML neben der Szene (gleicher Name, Endung .html). Der Titel kommt aus SZENE.titel,
sofern --titel fehlt. Engine und Hülle stammen aus ../assets/ – nie in die fertige HTML hineinbearbeiten,
sondern szene.js ändern und neu bauen.
"""
import argparse
import html
import re
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("szene")
    ap.add_argument("ziel", nargs="?")
    ap.add_argument("--titel")
    a = ap.parse_args()

    szene_pfad = Path(a.szene)
    szene = szene_pfad.read_text(encoding="utf8").strip("\n")
    if "</script" in szene.lower():
        sys.exit("szene.js darf kein '</script' enthalten.")
    if not re.search(r"\bconst\s+SZENE\s*=", szene):
        sys.exit("szene.js muss 'const SZENE = { … }' definieren.")
    lang = [n + 1 for n, z in enumerate(szene.splitlines()) if len(z) > 90]
    if lang and re.search(r"\bcode\s*:\s*true", szene):
        print(f"Hinweis: {len(lang)} Zeile(n) über 90 Zeichen (im Code-Fenster abgeschnitten): {lang[:8]}")
    titel = a.titel
    if not titel:
        m = re.search(r"titel\s*:\s*(['\"`])(.*?)\1", szene)
        titel = m.group(2) if m else szene_pfad.stem
    huelle = (SKILL / "assets" / "huelle.html").read_text(encoding="utf8")
    engine = (SKILL / "assets" / "engine.js").read_text(encoding="utf8")
    out = (huelle.replace("{{TITEL}}", html.escape(titel))
                 .replace("{{SZENE}}", szene)
                 .replace("{{ENGINE}}", engine))
    ziel = Path(a.ziel) if a.ziel else szene_pfad.with_suffix(".html")
    ziel.write_text(out, encoding="utf8")
    print(f"Gebaut: {ziel}  ({len(out) // 1024} KB, Titel: {titel})")


if __name__ == "__main__":
    main()
