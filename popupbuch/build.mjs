// Bündelt ein Buch zu EINER Datei ohne externe Anfragen.
// node build.mjs         -> ../static/popupbuch/index.html   (Das lebendige Labor)
// node build.mjs kiste   -> ../static/laborkiste/index.html  (Die Laborkiste, Klasse 7)
// node build.mjs blatt   -> ../static/arbeitsblatt/index.html (Arbeitsblatt „Laborgeräte entdecken“)
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)), dev = process.argv.includes('--dev'), art = ['kiste', 'blatt'].find((a) => process.argv.includes(a)) || '', src = path.join(root, 'src', art);
const out = (process.argv.find((a) => a.startsWith('--out=')) || '').slice(6) || path.join(root, `../static/${{ kiste: 'laborkiste', blatt: 'arbeitsblatt' }[art] || 'popupbuch'}/index.html`);
const r = await build({ entryPoints: [path.join(src, 'main.js')], bundle: true, write: false, format: 'iife', target: ['es2022', 'safari16'], minify: !dev, legalComments: 'none', loader: { '.webp': 'dataurl', '.png': 'dataurl' }, logLevel: 'warning' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const lic = fs.readFileSync(path.join(root, 'node_modules/three/LICENSE'), 'utf8').trim();
const lies = (f) => fs.readFileSync(path.join(root, f)), daten = (f, art) => `data:${art};base64,${lies(f).toString('base64')}`, css = { '': ['src/style.css'], kiste: ['src/style.css', 'src/kiste/style.css'], blatt: ['src/blatt/style.css'] }[art].map((f) => lies(f).toString()).join('');
let html = fs.readFileSync(path.join(src, 'index.template.html'), 'utf8').replace('/*__CSS__*/', () => css).replace('/*__JS__*/', () => js).replace('</head>', () => `<!-- Enthält three.js:\n${lic}\n-->\n</head>`);
if (art === 'blatt') { // Schrift, Logos und PDF-Bibliothek liegen mit in der Datei
  const schrift = [400, 700, 900].map((g) => `@font-face{font-family:Lato;font-weight:${g};font-display:swap;src:url(${daten(`src/blatt/lato-latin-${g}-normal.woff2`, 'font/woff2')}) format('woff2')}`).join('');
  html = html.replace('<style>', () => '<style>' + schrift).replace('/*__LOGO__*/', () => JSON.stringify({ gsm: daten('src/blatt/logo-gsm.webp', 'image/webp'), wk: daten('src/blatt/logo-wk.webp', 'image/webp'), png: daten('src/blatt/logo-gsm.png', 'image/png') })).replace('/*__JSPDF__*/', () => lies('vendor/jspdf-2.5.1.umd.min.js').toString());
}
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, html); console.log(out, (Buffer.byteLength(html) / 1024).toFixed(0) + ' KB');
