// Standbilder der Laborkiste: node tools/kiste.mjs <ausgabeordner> <breite>x<höhe> <ansicht> …
// Ansichten: zu | t<sek> | titel | p<sek> | seite[:az:el:zo] | an:<id>[:yaw] | tipp:<id>:<n> | k:<id>:<sek> | fertig:<id,id> | kiste | versuch:<sek> | weiter:<id>
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const [, , dir, size, ...shots] = process.argv, [w, h] = size.split('x').map(Number), root = path.dirname(fileURLToPath(import.meta.url)), file = process.env.SEITE || path.join(root, '../../static/laborkiste/index.html');
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall/.test(m.text())) console.log(m.type(), m.text().slice(0, 900)); }); p.on('pageerror', (e) => console.log('FEHLER', e.stack.slice(0, 900)));
p.setDefaultTimeout(60000); const t0 = Date.now(); await p.goto(pathToFileURL(file).href); await p.waitForFunction(() => window.__kiste, null, { timeout: 45000 }); console.log('bereit nach', Date.now() - t0, 'ms'); await p.evaluate(() => { __kiste.stop(); });
for (const s of shots) {
  await p.evaluate((s) => {
    const K = __kiste, S = K.state, [a, x, y, z] = s.split(':'), T = (t, P = 0) => { K.buch(); K.oeffnen(true); S.jc = 0; for (const d of K.list) { d.j = 0; if (!K.merk.fertig.has(d.id)) d.bj = 0; } S.T = t; S.P = P; S.seite = P > 0 ? 1 : 0; K.run(0.05, 20); if (t < K.TE) { S.T = t; } }, seite = () => { if (S.P < K.PT || S.T < K.TE || S.modus !== 'buch') T(K.TE, K.PT); };
    if (a === 'zu') { S.T = 0; S.P = 0; K.run(0.05, 20); } else if (/^t[\d.]+$/.test(a)) { const t = +a.slice(1); T(Math.max(0, t - 1)); K.run(1, 20); } else if (a === 'titel') { T(K.TE); K.run(0.5, 20); } else if (/^p[\d.]+$/.test(a)) { T(K.TE, +a.slice(1)); } else if (a === 'seite') { seite(); Object.assign(K.C, { az: +x || 0, el: +y || 0, zo: +z || 0 }); K.run(0.1, 20); }
    else if (a === 'an') { seite(); K.ansehen(x); K.run(2.2, 20); if (y) { K.dev[x].yaw = +y; S.dreh = 1; K.run(0.05, 20); } } else if (a === 'tipp') { seite(); K.zeichnen(x); K.run(2.5, 20); for (let i = 0; i < +y; i++) document.querySelector('#t-tipp').click(); K.run(2.2, 20); } else if (a === 'k') { if (S.id !== x) { seite(); K.zeichnen(x); K.run(2.5, 20); } if (K.dev[x].K < 0 || K.dev[x].K > +y) K.los(x); K.run(Math.max(0, +y - K.dev[x].K), 20); }
    else if (a === 'fertig') { seite(); for (const id of x.split(',')) { K.merk.fertig.add(id); K.dev[id].schild.draw(true, true); } K.run(0.1, 20); } else if (a === 'weiter') { seite(); K.los(x); K.run(9, 20); document.querySelector('#t-fertig').click(); K.run(3, 20); } else if (a === 'kiste') { seite(); K.unsereKiste(); K.run(0.1, 20); } else if (a === 'versuch') { seite(); K.versuchen(); K.run(2.2, 20); if (+x > 0) { document.querySelector('#v-becherglas').click(); K.run(+x, 40); } }
    K.draw();
  }, s);
  const f = path.join(dir, `k_${s.replace(/[:@,]/g, '_')}_${size}.png`); await p.screenshot({ path: f }); console.log(f);
}
console.log(JSON.stringify(await p.evaluate(() => { const r = __kiste.renderer.info; r.autoReset = false; r.reset(); __kiste.draw(); return { calls: r.render.calls, tris: r.render.triangles, geo: r.memory.geometries, prog: r.programs.length }; }))); await b.close();
