// Rendert die Gerätebilder für das Arbeitsblatt: node tools/blatt-bilder.mjs  ->  src/blatt/bilder.json
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), pw = createRequire(import.meta.url)('playwright');
const r = await build({ entryPoints: [path.join(root, 'src/blatt/bilder.js')], bundle: true, write: false, format: 'iife', logLevel: 'warning' });
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); let fehler = 0;
p.on('pageerror', (e) => { fehler++; console.log('FEHLER', e.stack.slice(0, 600)); }); p.on('console', (m) => { if (m.type() === 'error') { fehler++; console.log(m.text().slice(0, 300)); } });
await p.setContent('<!DOCTYPE html><meta charset=utf-8>'); await p.addScriptTag({ content: r.outputFiles[0].text });
if (process.argv.includes('masse')) { console.log((await p.evaluate(() => masse())).join('\n')); await b.close(); process.exit(0); }
const out = { geraete: {}, extra: {} }, plan = await p.evaluate(() => PLAN);
for (const e of plan) { out.geraete[e.id] = await p.evaluate((x) => bild(x), e); if (e.dazu) out.geraete[e.id].dazu = await p.evaluate((x) => bild(x), e.dazu); }
for (const e of [{ id: 'abdeckscheibe', feld: [0, 0, 170, 170], sicht: [0, 0.1] }, { id: 'stativ', feld: [0, 0, 260, 380], sicht: [0.45, 0.2] }]) out.extra[e.id] = await p.evaluate((x) => bild(x), e);
const GRUPPE = [['gestell', -5.6, 0, -0.7, 0.9, 0.42], ['dreifuss', -0.4, 0, -0.4, 1, 0.2], ['gasbrenner', -0.4, 0, -0.4, 0.62, -0.5], ['schutzbrille', -3.2, 0, 2, 0.62, 0.35], ['messzylinder', 5, 0, -0.6, 1, 0], ['erlenmeyer', 2.7, 0, 0.6, 0.84, 0], ['reibschale', 7.5, 0, 0.9, 0.62, 0]];
out.extra.gruppe = { src: await p.evaluate((x) => gruppe(x, 1500, 600, 18.4, [0, 0.16], -0.85), GRUPPE), w: 1500, h: 600 };
out.extra.schatten = { src: await p.evaluate((b) => schattenbild(b, 760), out.geraete) };
fs.writeFileSync(path.join(root, 'src/blatt/bilder.json'), JSON.stringify(out)); await b.close();
console.log(Object.keys(out.geraete).length + ' Bilder', (fs.statSync(path.join(root, 'src/blatt/bilder.json')).size / 1024).toFixed(0) + ' KB', 'Fehler ' + fehler);
