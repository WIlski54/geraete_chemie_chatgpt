// node tools/blatt-test/bilder.mjs <Breite> <Höhe> <id,id,…> <Zeiten, z. B. 0.05,0.8,1.4,2.7,z1.2,z0.05> [Ordner]
// Hält die Zeit an und nimmt den Übergang an einzelnen Stellen auf; z = beim Zurücklegen
import { auf, shots } from './hilfe.mjs';
const [, , W = '1180', H = '820', ids = 'erlenmeyer', zeiten = '0.05,0.7,1.2,1.7,2.7,z1.2,z0.05', dir = shots] = process.argv;
const { b, p, F } = await auf(+W, +H); await p.evaluate(() => { const Q = []; let n = 0; const echt = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => (window.__halt ? (Q.push(f), ++n) : echt(f)); window.__takt = (ms) => { window.__uhr = (window.__uhr || performance.now()) + ms; for (const f of Q.splice(0)) f(window.__uhr); }; });
for (const id of ids.split(',')) {
  await p.evaluate(() => { window.__halt = true; window.__uhr = 0; }); const g = p.locator(`.g[data-id="${id}"]`); await g.scrollIntoViewIfNeeded(); await p.screenshot({ path: `${dir}/${id}-vorher.png` }); await g.focus(); await p.keyboard.press('Enter'); await p.waitForSelector('.wachs', { timeout: 60000 }); await p.evaluate(() => window.__takt(1));
  for (const z of zeiten.split(',')) { await p.evaluate((z) => { const w = window.__blatt.erwachen.w; if (z[0] === 'z') { if (!w.zu) window.__blatt.erwachen.offen.zu(); w.T = +z.slice(1); } else w.T = +z; window.__takt(0.01); window.__takt(0.01); }, z); await p.waitForTimeout(700); await p.screenshot({ path: `${dir}/${id}-${z}.png` }); }
  await p.evaluate(() => { const w = window.__blatt.erwachen.w; window.__halt = false; if (!w.zu) window.__blatt.erwachen.offen.zu(); w.T = 0.02; window.__takt(16); }); await p.waitForFunction(() => !window.__blatt.erwachen.offen, null, { timeout: 40000, polling: 100 }); await p.waitForTimeout(150); await p.screenshot({ path: `${dir}/${id}-nachher.png` });
}
for (const f of F) console.log(f); console.log('fertig', ids); await b.close();
