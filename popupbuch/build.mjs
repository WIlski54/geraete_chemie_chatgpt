// Bündelt ein Buch zu EINER Datei ohne externe Anfragen.
// node build.mjs         -> ../static/popupbuch/index.html   (Das lebendige Labor)
// node build.mjs kiste   -> ../static/laborkiste/index.html  (Die Laborkiste, Klasse 7)
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)), dev = process.argv.includes('--dev'), kiste = process.argv.includes('kiste'), src = path.join(root, kiste ? 'src/kiste' : 'src');
const out = (process.argv.find((a) => a.startsWith('--out=')) || '').slice(6) || path.join(root, `../static/${kiste ? 'laborkiste' : 'popupbuch'}/index.html`);
const r = await build({ entryPoints: [path.join(src, 'main.js')], bundle: true, write: false, format: 'iife', target: ['es2022', 'safari16'], minify: !dev, legalComments: 'none', logLevel: 'warning' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const lic = fs.readFileSync(path.join(root, 'node_modules/three/LICENSE'), 'utf8').trim();
const html = fs.readFileSync(path.join(src, 'index.template.html'), 'utf8').replace('/*__CSS__*/', () => ['src/style.css', ...(kiste ? ['src/kiste/style.css'] : [])].map((f) => fs.readFileSync(path.join(root, f), 'utf8')).join('')).replace('/*__JS__*/', () => js).replace('</head>', () => `<!-- Enthält three.js:\n${lic}\n-->\n</head>`);
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, html); console.log(out, (html.length / 1024).toFixed(0) + ' KB');
