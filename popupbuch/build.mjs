// Bündelt alles zu EINER Datei: ../static/popupbuch/index.html (ohne externe Anfragen)
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)), dev = process.argv.includes('--dev');
const out = (process.argv.find((a) => a.startsWith('--out=')) || '').slice(6) || path.join(root, '../static/popupbuch/index.html');
const r = await build({ entryPoints: [path.join(root, 'src/main.js')], bundle: true, write: false, format: 'iife', target: ['es2022', 'safari16'], minify: !dev, legalComments: 'none', logLevel: 'warning' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const lic = fs.readFileSync(path.join(root, 'node_modules/three/LICENSE'), 'utf8').trim();
const html = fs.readFileSync(path.join(root, 'src/index.template.html'), 'utf8').replace('/*__CSS__*/', () => fs.readFileSync(path.join(root, 'src/style.css'), 'utf8')).replace('/*__JS__*/', () => js).replace('</head>', () => `<!-- Enthält three.js:\n${lic}\n-->\n</head>`);
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, html); console.log(out, (html.length / 1024).toFixed(0) + ' KB');
