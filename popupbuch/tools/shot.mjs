// Standbilder: node tools/shot.mjs <ausgabeordner> <breite>x<höhe> <zeit[:az:el:zo[:tx:ty]]> …   (Sekunden nach dem Antippen; "zu12" = Buch vorher schließen)
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const [, , dir, size, ...times] = process.argv, [w, h] = size.split('x').map(Number), root = path.dirname(fileURLToPath(import.meta.url));
const file = process.env.SEITE || path.join(root, '../../static/popupbuch/index.html');
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 600)); }); p.on('pageerror', (e) => console.log('FEHLER', e.stack.slice(0, 900)));
p.setDefaultTimeout(240000); await p.goto(pathToFileURL(file).href); await p.waitForFunction(() => window.__labor, null, { timeout: 240000 }); await p.evaluate((k) => { __labor.stop(); window.__karte = k; }, process.env.KARTE || ''); let cur = 0;
for (const s of times) { const zu = s.startsWith('zu'), [t, az = 0, el = 0, zo = 0, tx = 0, ty = 0] = s.replace('zu', '').split(':').map(Number); const t0 = Date.now();
  await p.evaluate(([d, az, el, zo, tx, ty, first, zu]) => { if (zu && !window.__zu) { window.__zu = 1; __labor.closeBook(); } if (first) __labor.openBook(); document.querySelector('#hinweis').style.transition = 'none'; Object.assign(__labor.C, { az, el, zo, tx, ty, vaz: 0, vel: 0 }); if (d > 0) __labor.run(d); else __labor.run(1 / 30); if (window.__karte) { __labor.card(window.__karte); __labor.run(2); } __labor.draw(); }, [t - cur, az, el, zo, tx, ty, cur === 0 && t > 0, zu]); cur = t;
  const f = path.join(dir, `t${String(s).replace(/:/g, '_')}_${size}.png`); await p.screenshot({ path: f, timeout: 240000 }); console.log(f, Date.now() - t0 + ' ms'); }
console.log(JSON.stringify(await p.evaluate(() => { __labor.renderer.info.autoReset = false; __labor.renderer.info.reset(); __labor.draw(); const i = __labor.renderer.info; return { calls: i.render.calls, tris: i.render.triangles, geo: i.memory.geometries, tex: i.memory.textures }; })));
await b.close();
