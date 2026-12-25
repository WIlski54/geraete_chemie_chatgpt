"""Baut aus src/ die eine fertige Datei dist/index.html.

Aufruf:  npm ci && python3 build.py
"""
import base64
import pathlib
import subprocess

ORDNER = pathlib.Path(__file__).resolve().parent
SRC = ORDNER / 'src'
MODULE = ['hilfen.js', 'drei.js', 'modelle.js', 'szenen.js', 'app.js', 'tafel.js']


def lies(pfad):
    return pathlib.Path(pfad).read_text(encoding='utf8')


logo = 'data:image/png;base64,' + base64.b64encode((ORDNER / 'logo-gsm.png').read_bytes()).decode()

app = '\n'.join(lies(SRC / name) for name in MODULE)
pruefdatei = ORDNER / 'app_check.js'
pruefdatei.write_text(app, encoding='utf8')
subprocess.run(['node', '--check', str(pruefdatei)], check=True)
assert '</script' not in app

# three.js r160 meldet beim Start, dass dieser Build veraltet ist. Der Hinweis stört hier nur.
three = lies(ORDNER / 'node_modules/three/build/three.min.js')
ende = "Installation')"
a = three.index('console.warn(')
b = three.index(ende, a) + len(ende)
three = three[:a] + 'void 0' + three[b:]

seite = lies(SRC / 'index.html')
for platzhalter, inhalt in {
    '%%CSS%%': lies(SRC / 'style.css'),
    '%%JSPDF%%': lies(ORDNER / 'node_modules/jspdf/dist/jspdf.umd.min.js'),
    '%%THREE%%': three,
    '%%APP%%': app,
    '%%LOGO%%': logo,
}.items():
    assert platzhalter in seite, platzhalter
    seite = seite.replace(platzhalter, inhalt)

(ORDNER / 'dist').mkdir(exist_ok=True)
(ORDNER / 'dist/index.html').write_text(seite, encoding='utf8')
print(len(seite) // 1024, 'KB -> dist/index.html')
