"""Rendert eine Punktraster-HTML Bild für Bild in einem Chromium-Browser (Edge, Chrome, Chromium – headless).

Aufrufe:
  python render.py <datei.html> --info                         Dauer und Phasen ausgeben, Fehler der Szene melden
  python render.py <datei.html> --snap 3,9.5,17 --out <ordner>  Einzelbilder (JPG) zum Prüfen
  python render.py <datei.html> --bogen <bild.jpg>             Kontaktbogen: Mitte jeder Phase + jeder Übergang
  python render.py <datei.html> --mp4 <film.mp4>               Video (H.264, 30 fps)

Optionen: --format auto|hoch|quer (auto = passend zum Raster der Szene, lange Seite 1920; hoch = 1080×1920,
          quer = 1920×1080 – der Rest wird mit LED-Wand gefüllt), --breite/--hoehe (eigene Größe),
          --mit-code (Code-Fenster einblenden), --fps 30, --runden 1 (Szene so oft wiederholen), --start/--ende
Braucht: ffmpeg (nur für --mp4), Python-Pakete websocket-client und Pillow.
"""
import argparse
import base64
import io
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

try:
    import websocket
except ImportError:
    sys.exit("Bitte zuerst: pip install websocket-client pillow")

FEST = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/opt/pw-browsers/chromium/chrome-linux64/chrome",
]


def finde_browser():
    env = os.environ.get("PT_BROWSER")
    if env and os.path.exists(env):
        return env
    for p in FEST:
        if os.path.exists(p):
            return p
    for n in ("msedge", "microsoft-edge", "google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "chrome"):
        p = shutil.which(n)
        if p:
            return p
    for p in sorted(Path("/opt/pw-browsers").glob("chromium-*/chrome-linux*/chrome")) if Path("/opt/pw-browsers").exists() else []:
        return str(p)
    return None


def freier_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class Seite:
    def __init__(self, html, w, h, code):
        exe = finde_browser()
        if not exe:
            sys.exit("Kein Browser gefunden (Edge/Chrome/Chromium). Pfad notfalls in PT_BROWSER setzen.")
        self.port = freier_port()
        self.tmp = tempfile.mkdtemp(prefix="punktraster_")
        url = Path(html).resolve().as_uri() + f"?export&w={w}&h={h}" + ("&code=1" if code else "&code=0")
        flags = ["--no-sandbox", "--disable-dev-shm-usage"] if os.name != "nt" else []
        self.proc = subprocess.Popen([
            exe, "--headless=new", f"--remote-debugging-port={self.port}", "--remote-allow-origins=*",
            f"--user-data-dir={self.tmp}", f"--window-size={w},{h}", "--hide-scrollbars", "--mute-audio",
            "--force-device-scale-factor=1", "--disable-background-timer-throttling", *flags, url,
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        ziel = None
        for _ in range(150):
            try:
                lst = json.loads(urllib.request.urlopen(f"http://127.0.0.1:{self.port}/json/list", timeout=2).read())
                ziel = next((x for x in lst if x.get("type") == "page" and x.get("url", "").startswith("file:")), None)
                if ziel:
                    break
            except Exception:
                pass
            time.sleep(0.2)
        if not ziel:
            self.zu()
            sys.exit("Browserseite nicht erreichbar.")
        self.ws = websocket.create_connection(ziel["webSocketDebuggerUrl"], max_size=None, timeout=120)
        self.mid = 0
        for _ in range(100):
            if self.js("!!(window.PR && window.PR.bereit)"):
                break
            time.sleep(0.2)
        else:
            fehler = self.js("String(window.__fehler || '')")
            self.zu()
            sys.exit("Seite nicht bereit. " + (fehler or "Engine nicht gestartet – Syntaxfehler in szene.js? HTML im Browser öffnen und Konsole ansehen."))

    def js(self, ausdruck):
        self.mid += 1
        self.ws.send(json.dumps({"id": self.mid, "method": "Runtime.evaluate",
                                 "params": {"expression": ausdruck, "returnByValue": True, "awaitPromise": True}}))
        while True:
            m = json.loads(self.ws.recv())
            if m.get("id") == self.mid:
                r = m.get("result", {})
                if "exceptionDetails" in r:
                    raise RuntimeError(json.dumps(r["exceptionDetails"])[:800])
                return r.get("result", {}).get("value")

    def bild(self, t):
        return base64.b64decode(self.js(f"PR.bild({t:.5f})").split(",", 1)[1])

    def zu(self):
        try:
            self.ws.close()
        except Exception:
            pass
        self.proc.terminate()
        try:
            self.proc.wait(5)
        except Exception:
            self.proc.kill()
        shutil.rmtree(self.tmp, ignore_errors=True)


def _gibt(ImageFont, f):
    try:
        ImageFont.truetype(f, 14)
        return True
    except OSError:
        return False


def raster_format(html):
    """Videogröße passend zum Raster der Szene: lange Seite 1920, gerade Zahlen (für H.264)."""
    import re
    m = re.search(r"raster\s*:\s*\{\s*spalten\s*:\s*(\d+)\s*,\s*zeilen\s*:\s*(\d+)", Path(html).read_text(encoding="utf8"))
    sp, ze = (int(m.group(1)), int(m.group(2))) if m else (100, 125)
    if ze >= sp:
        h = 1920; w = round(1920 * sp / ze / 2) * 2
    else:
        w = 1920; h = round(1920 * ze / sp / 2) * 2
    return w, h


def bogen_zeiten(info):
    zeiten, namen = [], []
    for k, p in enumerate(info["phasen"]):
        if k > 0:
            zeiten.append(p["start"]); namen.append(f"Übergang -> {p['name']}")
        zeiten.append((p["start"] + p["ende"]) / 2); namen.append(p["name"])
    if info.get("schleife"):   # Naht prüfen: das letzte Bild muss nahtlos ins erste übergehen
        zeiten += [info["dauer"] - 0.04, 0.0]; namen += ["Naht: letztes Bild", "Naht: erstes Bild"]
    else:
        zeiten.append(info["dauer"] - 1.2); namen.append("Ende")
    return zeiten, namen


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("html")
    ap.add_argument("--info", action="store_true")
    ap.add_argument("--snap", default="")
    ap.add_argument("--out", default="")
    ap.add_argument("--bogen", default="")
    ap.add_argument("--mp4", default="")
    ap.add_argument("--format", choices=["auto", "hoch", "quer"], default="auto")
    ap.add_argument("--breite", type=int)
    ap.add_argument("--hoehe", type=int)
    ap.add_argument("--mit-code", action="store_true")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--runden", type=int, default=1)
    ap.add_argument("--start", type=float, default=0.0)
    ap.add_argument("--ende", type=float, default=0.0)
    a = ap.parse_args()

    if a.format == "auto":
        w, h = raster_format(a.html)
    else:
        w, h = (1080, 1920) if a.format == "hoch" else (1920, 1080)
    w, h = a.breite or w, a.hoehe or h
    s = Seite(a.html, w, h, a.mit_code)
    try:
        info = s.js("({dauer: PR.dauer, schleife: PR.schleife, phasen: PR.phasen, fehler: PR.fehler()})")
        if info.get("fehler"):
            print("FEHLER in der Szene:\n" + info["fehler"])
        if a.info:
            print(f"Dauer {info['dauer']:.2f} s")
            for p in info["phasen"]:
                print(f"  {p['start']:6.2f}–{p['ende']:6.2f}  {p['id']}  ({p['name']})")
            # alle 0,5 s einmal rendern, um Laufzeitfehler zu finden
            t = 0.0
            while t < info["dauer"]:
                s.bild(t)
                f = s.js("PR.fehler()")
                if f:
                    print(f"Fehler bei t={t:.1f}: {f.splitlines()[0]}")
                    break
                t += 0.5
            else:
                print("Alle Zeitpunkte fehlerfrei gerendert.")
            return

        if a.snap:
            od = Path(a.out or "snaps")
            od.mkdir(parents=True, exist_ok=True)
            for x in a.snap.split(","):
                t = float(x)
                (od / f"t{t:06.2f}.jpg").write_bytes(s.bild(t))
                print("Bild", od / f"t{t:06.2f}.jpg")
            return

        if a.bogen:
            from PIL import Image, ImageDraw
            zeiten, namen = bogen_zeiten(info)
            bilder = [Image.open(io.BytesIO(s.bild(t))).convert("RGB") for t in zeiten]
            tw = 360
            th = round(tw * h / w)
            spalten = min(4, len(bilder))
            zeilen = (len(bilder) + spalten - 1) // spalten
            bog = Image.new("RGB", (spalten * tw, zeilen * (th + 22)), "#111")
            d = ImageDraw.Draw(bog)
            try:
                from PIL import ImageFont
                schrift = next(ImageFont.truetype(f, 14) for f in ("DejaVuSans.ttf", "arial.ttf", "Arial.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf") if _gibt(ImageFont, f))
            except StopIteration:
                schrift = None
            for k, (b, t, n) in enumerate(zip(bilder, zeiten, namen)):
                x, y = (k % spalten) * tw, (k // spalten) * (th + 22)
                bog.paste(b.resize((tw, th), Image.LANCZOS), (x, y + 22))
                d.text((x + 6, y + 4), f"t={t:.1f}s  {n}", fill="#e3a15b", font=schrift)
            bog.save(a.bogen, quality=88)
            print("Kontaktbogen:", a.bogen)
            return

        if a.mp4:
            if not shutil.which("ffmpeg"):
                sys.exit("ffmpeg fehlt (Windows: winget install ffmpeg).")
            dauer = info["dauer"] * a.runden
            ende = a.ende or dauer
            n = int(round((ende - a.start) * a.fps))
            ff = subprocess.Popen([
                "ffmpeg", "-y", "-v", "error", "-f", "image2pipe", "-framerate", str(a.fps), "-c:v", "mjpeg", "-i", "-",
                "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", a.mp4,
            ], stdin=subprocess.PIPE)
            t0 = time.time()
            for i in range(n):
                t = a.start + i / a.fps
                ff.stdin.write(s.bild(t % info["dauer"] if a.runden > 1 else t))
                if i % 90 == 0:
                    el = time.time() - t0
                    print(f"{i}/{n} Bilder ({el:.0f}s, noch ca. {el / max(1, i) * (n - i):.0f}s)", flush=True)
            ff.stdin.close()
            ff.wait()
            print("Fertig:", a.mp4)
            return
        print("Nichts zu tun – --info, --snap, --bogen oder --mp4 angeben.")
    finally:
        s.zu()


if __name__ == "__main__":
    main()
