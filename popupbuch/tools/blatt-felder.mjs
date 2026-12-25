// node tools/blatt-felder.mjs [schau.png]  -> src/blatt/felder.png
// Ordnet jeden Strich des alten Blatts einem Gerät zu (halbe Auflösung, Rotwert): 1–46 Zeichnung, 101–146 Beschriftung, 200 Abdeckscheiben (antippbar, bleiben gedruckt), 0 übriges Blatt.
import path from 'node:path'; import fs from 'node:fs'; import { createRequire } from 'node:module';
import { PLAN, SICHT, ZEILE, SCHRIFT } from '../src/blatt/plan.js';
const root = path.resolve(import.meta.dirname, '..'), { chromium } = createRequire(import.meta.url)('playwright'), scan = 'data:image/webp;base64,' + fs.readFileSync(path.join(root, 'src/blatt/scan.webp')).toString('base64');
// Namen, die auf dem alten Blatt anders stehen als auf der Druckfassung mit 3D-Bildern
const ALT = { stativplatte: [275, 756], filternutsche: [772, 745], standzylinder: [1083, 859], liebigkuehler: [436, 1329], stativklammer: [417, 666], wasserstrahlpumpe: [862, 1221], tiegelzange: [469, 1437] };
const b = await chromium.launch(), p = await b.newPage();
const aus = await p.evaluate(async ({ scan, PLAN, ALT, SICHT, ZEILE, SCHRIFT }) => {
  const i = new Image(); i.src = scan; await i.decode(); const [X0, Y0, W, H] = SICHT, c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'); q.drawImage(i, 0, 0, W, H); const d = q.getImageData(0, 0, W, H).data, N = W * H, dunkel = new Uint8Array(N); for (let k = 0; k < N; k++) dunkel[k] = d[k * 4] < 190 ? 1 : 0;
  q.font = `${SCHRIFT}px Verdana, 'DejaVu Sans', sans-serif`; const namen = [], felder = [];
  PLAN.forEach((e, n) => { e.name.forEach((t, z) => { const w = q.measureText(t).width / 2 + 5, [bx, by] = ALT[e.id] || e.bei, x = z && e.zwei ? e.zwei : bx, y = by + z * ZEILE; namen.push([101 + n, x - w, y - 12, x + w, y + 13]); }); felder.push([n + 1, ...(e.tinte || e.druck)]); if (e.dazu) felder.push([200, 1014, 752, 1130, 845]); });
  const drin = (f, x, y, r = 0) => x >= f[1] - r && x <= f[3] + r && y >= f[2] - r && y <= f[4] + r, flaeche = (f) => (f[3] - f[1]) * (f[4] - f[2]); felder.sort((a, b) => flaeche(a) - flaeche(b));
  const wert = new Uint8Array(N), gesehen = new Uint8Array(N), offen = [];
  for (let s = 0; s < N; s++) {
    if (!dunkel[s] || gesehen[s]) continue; const L = [s]; gesehen[s] = 1; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let a = 0; a < L.length; a++) { const k = L[a], x = k % W, y = (k / W) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const u = x + dx, v = y + dy, m = v * W + u; if (u >= 0 && v >= 0 && u < W && v < H && dunkel[m] && !gesehen[m]) { gesehen[m] = 1; L.push(m); } } }
    x0 += X0; x1 += X0; y0 += Y0; y1 += Y0; const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, name = y1 - y0 < 27 && namen.find((f) => mx >= f[1] && mx <= f[3] && my >= f[2] && my <= f[4]), zahl = new Map(); for (const k of L) for (const f of felder) if (drin(f, k % W + X0, ((k / W) | 0) + Y0, 3)) zahl.set(f, (zahl.get(f) || 0) + 1);
    const [best, treffer] = [...zahl].sort((a, b) => b[1] - a[1] || flaeche(a[0]) - flaeche(b[0]))[0] || [null, 0];
    if (name) { for (const k of L) wert[k] = name[0]; continue; } if (best && treffer > L.length * 0.93) { for (const k of L) wert[k] = best[0]; continue; }
    if (!best) continue; if (L.length > 400) offen.push([best[0], L.length, x0, y0, x1, y1]); // hängt an mehreren Geräten: Bildpunkt für Bildpunkt
    for (const k of L) { const x = k % W + X0, y = ((k / W) | 0) + Y0, f = felder.find((f) => drin(f, x, y)) || felder.find((f) => drin(f, x, y, 5)); if (f) wert[k] = f[0]; }
  }
  // Rand um die Striche, damit auch das Grau der Kanten mitverschwindet
  let rand = []; for (let k = 0; k < N; k++) if (wert[k] || dunkel[k]) rand.push(k); const zu = Uint8Array.from(dunkel); for (let r = 0; r < 9; r++) { const neu = []; for (const k of rand) { const x = k % W; for (const [m, ok] of [[k - 1, x > 0], [k + 1, x < W - 1], [k - W, k >= W], [k + W, k < N - W]]) if (ok && !zu[m]) { zu[m] = 1; wert[m] = wert[k]; neu.push(m); } } rand = neu; }
  const w = Math.ceil(W / 2), h = Math.ceil(H / 2), k2 = document.createElement('canvas'); k2.width = w; k2.height = h; const q2 = k2.getContext('2d'), o = q2.createImageData(w, h), an = {}; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (const [a, z] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const m = Math.min(H - 1, y * 2 + z) * W + Math.min(W - 1, x * 2 + a); if (wert[m] && (!v || dunkel[m])) v = wert[m]; } const m = (y * w + x) * 4; o.data[m] = o.data[m + 1] = o.data[m + 2] = v; o.data[m + 3] = 255; an[v] = (an[v] || 0) + 1; }
  q2.putImageData(o, 0, 0); const F = q.getImageData(0, 0, W, H); for (let k = 0; k < N; k++) { const v = wert[k]; if (!v) continue; const f = v > 100 && v < 200 ? 0.35 : 1, t = v * 2.399; F.data[k * 4] = dunkel[k] ? 20 : 255 - 120 * f * (0.5 + 0.5 * Math.cos(t)); F.data[k * 4 + 1] = dunkel[k] ? 20 : 255 - 120 * f * (0.5 + 0.5 * Math.cos(t + 2)); F.data[k * 4 + 2] = dunkel[k] ? 20 : 255 - 120 * f * (0.5 + 0.5 * Math.cos(t + 4)); } q.putImageData(F, 0, 0);
  return { png: k2.toDataURL('image/png'), schau: c.toDataURL('image/png'), offen, fehlt: PLAN.map((e, n) => [e.id, an[n + 1] || 0, an[101 + n] || 0]).filter((x) => !x[1] || !x[2]) };
}, { scan, PLAN, ALT, SICHT, ZEILE, SCHRIFT }); await b.close();
const ziel = path.join(root, 'src/blatt/felder.png'); fs.writeFileSync(ziel, Buffer.from(aus.png.split(',')[1], 'base64')); if (process.argv[2]) fs.writeFileSync(process.argv[2], Buffer.from(aus.schau.split(',')[1], 'base64'));
console.log('felder.png', (fs.statSync(ziel).size / 1024).toFixed(0), 'KB; ohne Zeichnung oder Namen:', JSON.stringify(aus.fehlt), '; geteilt:', JSON.stringify(aus.offen));
