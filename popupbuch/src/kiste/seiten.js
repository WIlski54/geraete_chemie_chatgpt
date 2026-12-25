// Einband und gedruckte Seiten der Laborkiste. Maße in Hundertstel der Buchmaße, Ursprung in der Buchmitte.
import { rng } from '../kit.js';
import { canvas, SERIF } from '../textures.js';
import { goldFrame, W, H } from '../book.js';
import { PLAN, BLATT, S } from './plan.js';
import { SEITEN } from './texte.de.js';
import { engrave } from './geraete.js';

const INK = '#3d3129', BLAU = '#1d3f6b';
export const cover = (dev) => (g, w, h) => {
  goldFrame(g, w, h); const cx = w / 2; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `600 58px ${SERIF}`; g.fillText('Die', cx, h * 0.165 + 30); passt(g, 'Laborkiste', cx, h * 0.165 + 126, 600, 112, '700');
  // aufgeklappte Kiste, aus der Geräte steigen
  const y = h * 0.735, k = 1.75; g.lineWidth = 8; g.strokeRect(cx - 250, y - 120, 500, 150); g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 250, y - 120); g.lineTo(cx - 300, y - 215); g.lineTo(cx + 300, y - 215); g.lineTo(cx + 250, y - 120); g.stroke(); g.lineWidth = 8; g.strokeRect(cx - 34, y - 96, 68, 34);
  g.save(); g.lineWidth = 4; for (const [id, x, dy, s, a] of [['stehkolben', -215, -315, 46, -0.22], ['erlenmeyer', 0, -330, 62, 0], ['rundkolben', 215, -300, 46, 0.22], ['reagenzglas', -112, -430, 40, -0.12], ['standzylinder', 118, -440, 38, 0.1]]) { g.save(); g.translate(cx + x, y + dy + 60); g.rotate(a); engrave(g, dev[id], 0, 0, s, k * 1.5); g.restore(); } g.restore();
  passt(g, 'Geräte ansehen, zeichnen', cx, h * 0.85 - 14, 350, 38, 'italic'); passt(g, 'und benennen', cx, h * 0.85 + 28, 350, 32, 'italic');
};
const passt = (g, txt, x, y, max, size, stil) => { let s = size; do { g.font = `${stil} ${s}px ${SERIF}`; s -= 1; } while (g.measureText(txt).width > max); g.fillText(txt, x, y); };
function page(side, seed, draw) {
  const k = 1.4; return canvas(W * 100 * k, H * 100 * k, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, w, 0), a = side < 0 ? ['#f1e6cc', '#f9f1dc', '#dccba6'] : ['#dccba6', '#f9f1dc', '#f1e6cc']; bg.addColorStop(0, a[0]); bg.addColorStop(side < 0 ? 0.78 : 0.22, a[1]); bg.addColorStop(1, a[2]); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    const r = rng(side + seed); for (let i = 0; i < 1100; i++) { g.fillStyle = `rgba(120,84,40,${r() * 0.045})`; g.beginPath(); g.arc(r() * w, r() * h, r() * 6, 0, 7); g.fill(); }
    g.setTransform(k, 0, 0, k, side < 0 ? w : 0, h / 2); g.strokeStyle = g.fillStyle = INK; const x0 = side < 0 ? -966 : 34; g.lineWidth = 2; g.strokeRect(x0, -666, 932, 1332); g.lineWidth = 0.8; g.strokeRect(x0 + 9, -657, 914, 1314);
    g.lineJoin = g.lineCap = 'round'; g.textBaseline = 'alphabetic'; draw(g);
  });
}
export const titel = (side) => page(side, 9, (g) => {
  if (side < 0) {
    g.fillStyle = BLAU; g.textAlign = 'left'; passt(g, 'Die Laborkiste', -910, 470, 790, 122, '700');
    g.fillStyle = INK; passt(g, 'Was liegt in eurer Kiste?', -902, 560, 700, 50, 'italic');
  } else [['1', 'Ansehen', 'Tippe ein Gerät an und drehe es.'], ['2', 'Zeichnen', 'Mit Bleistift auf Papier.'], ['3', 'Vergleichen', 'Erst dann zeichnet das Buch.']].forEach(([n, t, s], i) => {
    const y = 330 + i * 112; g.fillStyle = BLAU; g.beginPath(); g.arc(150, y, 38, 0, 7); g.fill(); g.fillStyle = '#fbf4e2'; g.textAlign = 'center'; g.font = `700 50px ${SERIF}`; g.fillText(n, 150, y + 17);
    g.fillStyle = BLAU; g.textAlign = 'left'; g.font = `700 54px ${SERIF}`; g.fillText(t, 212, y + 4); g.fillStyle = INK; passt(g, s, 214, y + 48, 680, 40, 'italic');
  });
});
const feld = (g, x, y, w, h) => { for (const m of [0, 9]) { g.lineWidth = m ? 1.2 : 3; g.strokeRect(x - w + m, y - h + m, 2 * (w - m), 2 * (h - m)); } };
export const geraeteSeite = (dev, nr) => (side) => page(side, 14 + nr * 9, (g) => {
  for (const id of SEITEN[nr].ids) {
    const p = PLAN[id], d = dev[id]; if (Math.sign(p.x) !== side) continue; const x = p.x * 100, y = p.z * 100, yd = (p.z + p.dz) * 100, R = (p.r || d.R) * S * p.g * 100 + 26;
    if (p.feld) feld(g, x, yd, p.feld[0] * 100, p.feld[1] * 100); else if (R > 172 && !d.kipp && !d.rund) feld(g, x, y, Math.min(R - 10, 222), 82); else for (const m of [0, 9]) { g.lineWidth = m ? 1.2 : 3; g.beginPath(); g.arc(x, yd, Math.max(R, 58) - m, 0, 7); g.stroke(); }
    const w = BLATT.w * BLATT.s * 100, h = BLATT.h * BLATT.s * 100, bx = x + BLATT.dx * 100, by = y + BLATT.dz * 100; g.save(); g.lineWidth = 2.4; g.setLineDash([12, 10]); g.strokeStyle = 'rgba(61,49,41,.55)'; g.strokeRect(bx - w / 2, by - h / 2, w, h); g.restore();
    g.save(); g.fillStyle = 'rgba(61,49,41,.6)'; g.textAlign = 'center'; g.font = `italic 25px ${SERIF}`; g.fillText('Zeichnung', bx, by + 8); g.restore();
  }
  g.fillStyle = BLAU; if (side < 0) { g.textAlign = 'left'; passt(g, SEITEN[nr].titel, -915, 620, 850, 104, '700'); } else { g.fillStyle = INK; g.textAlign = 'right'; passt(g, SEITEN[nr].frage, 905, 612, 780, 46, 'italic'); }
});
