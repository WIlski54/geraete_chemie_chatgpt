// Standbilder der zweiten Doppelseite: node tools/reise.mjs <ausgabeordner> <breite>x<höhe> <ansicht> …
// Ansichten: b[:az:el:zo] = Buchansicht, p<sek> = Zeitpunkt beim Umblättern, tier0…tier5 und pflanze0…pflanze4 = Stationen, tier1@<sek> = Zeitpunkt auf dem Weg dorthin
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const [, , dir, size, ...shots] = process.argv, [w, h] = size.split('x').map(Number), root = path.dirname(fileURLToPath(import.meta.url)), file = process.env.SEITE || path.join(root, '../../static/popupbuch/index.html');
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall/.test(m.text())) console.log(m.type(), m.text().slice(0, 900)); }); p.on('pageerror', (e) => console.log('FEHLER', e.stack.slice(0, 900)));
p.setDefaultTimeout(100000); const t0 = Date.now(); await p.goto(pathToFileURL(file).href); await p.waitForFunction(() => window.__labor); console.log('bereit nach', Date.now() - t0, 'ms');
await p.evaluate((turn) => { const L = __labor; L.stop(); L.openBook(); document.querySelector('#hinweis').style.display = 'none'; if (turn) L.run(16, 12); else { L.state.T = 8.2; L.state.P = L.PT; L.run(0.2); } }, shots.some((s) => s[0] === 'p' && s[1] !== 'f'));
let turned = false;
for (const s of shots) { const t1 = Date.now(); await p.evaluate(([s, turned]) => { const L = __labor, m = /^(tier|pflanze)(\d)(?:@([\d.]+))?$/.exec(s); if (m) { L.travel(m[1], +m[2]); L.run(m[3] ? +m[3] : 6, 20); } else if (s[0] === 'p') { if (!turned) L.turnPage(1); let n = 0; while (L.state.P < +s.slice(1) && n++ < 900) L.run(1 / 30); } else { if (L.tour.on) { L.leave(); L.run(5, 20); } const [, az = 0, el = 0, zo = 0] = s.split(':').map(Number); Object.assign(L.C, { az, el, zo, vaz: 0, vel: 0 }); L.run(1 / 20); } L.draw(); }, [s, turned]); if (s[0] === 'p' && s[1] !== 'f') turned = true;
  const f = path.join(dir, `r_${s.replace(/[:@]/g, '_')}_${size}.png`); await p.screenshot({ path: f }); console.log(f, Date.now() - t1, 'ms'); }
console.log(JSON.stringify(await p.evaluate(() => { const r = __labor.renderer.info; r.autoReset = false; r.reset(); __labor.draw(); return { calls: r.render.calls, tris: r.render.triangles, geo: r.memory.geometries }; }))); await b.close();
