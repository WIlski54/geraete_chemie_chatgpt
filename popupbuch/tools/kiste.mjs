// Standbilder der Laborkiste: node tools/kiste.mjs <ausgabeordner> <breite>x<höhe> <ansicht> …
// Ansichten: zu | t<sek> | titel | s<seite>[:az:el:zo] | w<a>-<b>:<sek im Umblättern> | an:<id>[:yaw[:pitch]] | tipp:<id>:<n> | k:<id>:<sek> | fertig:<id,id> | kiste[:<id,id>] | inhalt | versuch:<sek> | weiter:<id>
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
    const K = __kiste, S = K.state, [a, x, y, z] = s.split(':'), W = (a, b, P) => { K.buch(); K.oeffnen(true); S.jc = 0; for (const d of K.list) { d.j = 0; if (!K.merk.fertig.has(d.id)) d.bj = 0; } S.T = K.TE; K.paar(a, b, P); S.seite = P > 0 ? b : a; K.run(0.4, 20); S.P = P; K.run(0.001, 1000); }, seite = (n) => { if (K.hier() !== n || S.T < K.TE || S.modus !== 'buch') n ? W(0, n, K.PT) : W(0, 1, 0); }, zu = (id) => seite(K.SEITEN.findIndex((q) => q.ids?.includes(id)));
    if (a === 'zu') { K.paar(0, 1, 0); S.T = 0; S.seite = 0; K.run(0.05, 20); } else if (/^t[\d.]+$/.test(a)) { const t = +a.slice(1); W(0, 1, 0); S.T = Math.max(0, t - 1); K.run(1, 20); } else if (a === 'titel') seite(0); else if (/^w\d-\d$/.test(a)) W(+a[1], +a[3], +x); else if (/^s\d$/.test(a)) { seite(+a[1]); Object.assign(K.C, { az: +x || 0, el: +y || 0, zo: +z || 0 }); K.run(0.1, 20); }
    else if (a === 'an') { zu(x); K.ansehen(x); K.run(2.2, 20); if (y) { K.dev[x].yaw = +y; if (z) K.dev[x].pitch = +z; S.dreh = 1; K.run(z ? 1.2 : 0.05, 20); } } else if (a === 'tipp') { zu(x); K.zeichnen(x); K.run(2.5, 20); for (let i = 0; i < +y; i++) document.querySelector('#t-tipp').click(); K.run(2.2, 20); } else if (a === 'k') { if (S.id !== x) { zu(x); K.zeichnen(x); K.run(2.5, 20); } if (K.dev[x].K < 0 || K.dev[x].K > +y) K.los(x); K.run(Math.max(0, +y - K.dev[x].K), 20); }
    else if (a === 'fertig') { for (const id of x.split(',')) { K.merk.fertig.add(id); K.dev[id].schild?.draw(true, true); } zu(x.split(',')[0]); K.run(0.1, 20); } else if (a === 'weiter') { zu(x); K.los(x); K.run(9, 20); document.querySelector('#t-fertig').click(); K.run(3, 20); } else if (a === 'kiste') { for (const id of (x || '').split(',').filter(Boolean)) K.merk.kiste.add(id); if (S.modus !== 'buch') K.buch(); K.unsereKiste(); K.run(0.1, 20); } else if (a === 'inhalt') { K.inhalt(); K.run(0.1, 20); } else if (a === 'versuch') { seite(1); K.versuchen(); K.run(2.2, 20); if (+x > 0) { document.querySelector('#v-becherglas').click(); K.run(+x, 40); } }
    K.draw();
  }, s);
  const f = path.join(dir, `k_${s.replace(/[:@,]/g, '_')}_${size}.png`); await p.screenshot({ path: f }); console.log(f);
}
console.log(JSON.stringify(await p.evaluate(() => { const r = __kiste.renderer.info; r.autoReset = false; r.reset(); __kiste.draw(); return { calls: r.render.calls, tris: r.render.triangles, geo: r.memory.geometries, prog: r.programs.length }; }))); await b.close();
