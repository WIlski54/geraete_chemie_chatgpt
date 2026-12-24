// Zieht Texte und Fragen wortgleich aus der Lernapp: node tools/blatt-aufgaben.mjs  ->  src/blatt/aufgaben.json
// Quellen: ../templates/index.html (Lesepfad) und ../static/js/app.js (Fragen, Geräte-Quiz, Zeichenaufträge)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { G, IDS } from '../src/kiste/texte.de.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), app = fs.readFileSync(path.join(root, '../static/js/app.js'), 'utf8'), html = fs.readFileSync(path.join(root, '../templates/index.html'), 'utf8');
const hol = (name) => { const a = app.indexOf(`const ${name} = `); if (a < 0) throw new Error(name + ' fehlt'); const ende = app.slice(a).match(/^const \w+ = ([\s\S]*?[\]}]);\n/); return vm.runInNewContext('(' + ende[1] + ')'); };
// Gerätename -> Modell
const ID = Object.fromEntries(IDS.flatMap((i) => [G[i].name, (G[i].kurz || '').replace(/\u00AD/g, '')].filter(Boolean).map((n) => [n, i])));
Object.assign(ID, { Mörser: 'reibschale', Reibschale: 'reibschale', 'Durchbohrter Gummistopfen': 'gummistopfen', Abdeckscheibe: 'abdeckscheibe', Tiegel: 'porzellantiegel', Dreifuss: 'dreifuss', Stativ: 'stativ', Tigelzange: 'tiegelzange', Stopfen: 'gummistopfen', Reagenzgläser: 'reagenzglas', Urglas: 'uhrglas' });
const id = (n) => { if (!ID[n]) throw new Error('kein Modell für ' + n); return ID[n]; };
const sauber = (t) => t.replace(/\s+/g, ' ').trim(), bild = (src) => src.match(/Geräte\/([^.]+)\./)[1];
const lesepfad = [...html.matchAll(/<article class="material-intro-slide"[\s\S]*?<\/article>/g)].map(([a], i) => ({
  kapitel: sauber(a.match(/intro-chapter">([\s\S]*?)<\/span>/)[1]), titel: sauber(a.match(/<h3>([\s\S]*?)<\/h3>/)[1]), text: [...a.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => sauber(m[1])),
  bilder: [...a.matchAll(/<img src="([^"]+)" alt="([^"]*)"><figcaption>([^<]*)</g)].map(([, src, alt, unter]) => (bild(src) === 'Kiste' ? { id: 'gruppe', alt, unter } : { id: id(bild(src)), alt, unter })), ...hol('MATERIAL_INTRO_QUESTIONS')[i] }));
const fragen = hol('RANDOM_DEVICE_QUESTIONS'); for (const k in fragen) fragen[k] = fragen[k].map((f) => ({ ...f, options: f.options.map((o) => [o, id(o)]) }));
const quiz = hol('DEVICES').map((d) => ({ id: id(d.name), name: d.name, auch: d.aliases })), zeichnen = hol('DRAWING_DEVICES').map((n) => [n, id(n)]);
if (lesepfad.length !== 6 || lesepfad.some((s) => !s.text.length || !s.question)) throw new Error('Lesepfad unvollständig');
fs.writeFileSync(path.join(root, 'src/blatt/aufgaben.json'), JSON.stringify({ lesepfad, fragen, quiz, zeichnen }, null, 1));
console.log(`Lesepfad ${lesepfad.length} Abschnitte, Fragen ${fragen[1].length} + ${fragen[3].length}, Quiz ${quiz.length}, Zeichnen ${zeichnen.length}`);
