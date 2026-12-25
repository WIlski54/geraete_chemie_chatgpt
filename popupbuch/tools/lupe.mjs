// Nahaufnahme einer Zelle bzw. Fehlersuche: node tools/lupe.mjs <ausgabe.png> <zeit> <tier|pflanze|js-ausdruck>
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const [, , out, t, what] = process.argv, root = path.dirname(fileURLToPath(import.meta.url)), file = process.env.SEITE || path.join(root, '../../static/popupbuch/index.html');
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1000, height: 800 } }); p.on('pageerror', (e) => console.log('FEHLER', e.stack.slice(0, 600))); p.setDefaultTimeout(90000);
await p.goto(pathToFileURL(file).href); await p.waitForFunction(() => window.__labor); await p.evaluate(() => __labor.stop());
const r = await p.evaluate(([t, what]) => { const L = __labor; L.openBook(); L.run(+t, 20); document.querySelector('#hinweis').style.display = 'none'; const c = L.flight.cells.find((q) => q.id === what); let res = null; if (c) { const d = L.camera.position.clone().sub(c.pos).normalize(); L.camera.position.copy(c.pos).addScaledVector(d, 8.2); L.camera.lookAt(c.pos); } else res = eval(what); L.draw(); return JSON.stringify(res); }, [t, what]);
await p.screenshot({ path: out }); if (r !== 'null') console.log(r); await b.close();
