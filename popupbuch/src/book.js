// Das Buch: zwei Buchblock-Hälften, Deckel, biegsamer Rücken, flatternde Blätter und der Fliesenteppich.
import * as THREE from 'three';
import { V, clamp, lerp, smooth, seg, rng, rod, spring } from './kit.js';
import { canvas, tex, SERIF } from './textures.js';
import { PLACE, animalLine, plantLine, inset } from './outline.js';

export const W = 10, H = 14, T = 1.05, C = 0.16, O = 0.3, S2 = 0.9; // Blattbreite, -höhe, halbe Dicke, Deckel, Überstand, halber Rücken
const PIV = C + T;
const top01 = (u) => 0.3 + 0.7 * (1 - Math.exp(-u * 16)) + 0.1 * Math.exp(-(((u - 0.22) / 0.16) ** 2)) - 0.07 * u;
export const surfaceY = (x) => C + T * top01(clamp(Math.abs(x) / W));
export const slope = (x) => (surfaceY(x + 0.05) - surfaceY(x - 0.05)) / 0.1;

const GOLD = '#d8a94a';

export function goldFrame(g, w, h) { // Rahmen und Ecken der goldenen Prägung, weiß auf schwarz
  g.strokeStyle = g.fillStyle = '#fff'; g.lineJoin = g.lineCap = 'round';
  const fr = (m, lw) => { g.lineWidth = lw; g.strokeRect(m, m, w - 2 * m, h - 2 * m); };
  fr(58, 7); fr(74, 2.5); fr(112, 2.5);
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { // Ecken: Wabengitter mit Ranke
    g.save(); g.translate(sx > 0 ? 112 : w - 112, sy > 0 ? 112 : h - 112); g.scale(sx, sy); g.lineWidth = 4;
    const hex = (x, y, r, fill) => { g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + r * Math.cos(i * Math.PI / 3 + Math.PI / 6), y + r * Math.sin(i * Math.PI / 3 + Math.PI / 6)); g.closePath(); fill ? g.fill() : g.stroke(); };
    const r = 22, dx = r * Math.sqrt(3), dy = r * 1.5;
    for (let q = 0; q < 5; q++) for (let k = 0; k < 5 - q; k++) { const x = 34 + k * dx + q * dx / 2, y = 34 + q * dy; hex(x, y, r - 3); if ((q + k) % 3 === 0) hex(x, y, r * 0.42, true); }
    g.beginPath(); g.moveTo(18, 214); g.bezierCurveTo(18, 264, 66, 264, 62, 226); g.bezierCurveTo(58, 206, 36, 214, 44, 230); g.stroke();
    g.restore();
  }
}
function ornament(g, w, h) {
  goldFrame(g, w, h); const cx = w / 2, cy = h * 0.535; // Mitte: Lorbeer, Atom, Erlenmeyerkolben mit Helix
  for (const s of [-1, 1]) for (let i = 0; i < 17; i++) {
    const a = Math.PI / 2 + s * (0.16 + i * 0.147), R = 282, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
    for (const o of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(a - s * Math.PI / 2 * 0.98 + Math.PI + o * 0.62 + (s > 0 ? Math.PI : 0) * 0); g.scale(1, 0.36); g.beginPath(); g.arc(-26, 0, 27, 0, 7); g.fill(); g.restore(); }
  }
  g.lineWidth = 5;
  for (let i = 0; i < 3; i++) { g.save(); g.translate(cx, cy); g.rotate(i * Math.PI / 3 + Math.PI / 2); g.beginPath(); g.ellipse(0, 0, 218, 78, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(218 * Math.cos(0.9 + i), 78 * Math.sin(0.9 + i), 12, 0, 7); g.fill(); g.restore(); }
  g.save(); g.translate(cx, cy + 10); g.fillStyle = '#000'; g.lineWidth = 9;
  g.beginPath(); g.moveTo(-24, -112); g.lineTo(-24, -40); g.lineTo(-92, 82); g.quadraticCurveTo(-100, 104, -76, 104); g.lineTo(76, 104); g.quadraticCurveTo(100, 104, 92, 82); g.lineTo(24, -40); g.lineTo(24, -112); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-36, -114); g.lineTo(36, -114); g.stroke();
  g.fillStyle = '#fff'; g.lineWidth = 6;
  for (const p of [0, Math.PI]) { g.beginPath(); for (let i = 0; i <= 40; i++) { const y = -28 + i * 3.05, x = Math.sin(i / 40 * Math.PI * 2.4 + p) * (12 + i * 0.7); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  g.lineWidth = 4; for (let i = 3; i < 40; i += 4) { const y = -28 + i * 3.05, x = Math.sin(i / 40 * Math.PI * 2.4) * (12 + i * 0.7); g.beginPath(); g.moveTo(-x, y); g.lineTo(x, y); g.stroke(); }
  g.restore();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `600 56px ${SERIF}`; g.fillText('Das lebendige', cx, h * 0.165 + 44); g.font = `700 104px ${SERIF}`; g.fillText('LABOR', cx, h * 0.165 + 132);
  g.font = `italic 36px ${SERIF}`; g.fillText('Ein Popup-Buch der', cx, h * 0.845 - 10); g.fillText('Naturwissenschaften', cx, h * 0.845 + 34);
}

function leather(T, w, h, base, drawGold) {
  const mask = canvas(w, h, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); drawGold(g, w, h); }), m = mask.getContext('2d').getImageData(0, 0, w, h).data;
  const c0 = new THREE.Color(base), c1 = new THREE.Color(GOLD); const N = 512;
  const b = [c0, c1].map((c) => { const k = c.clone().convertLinearToSRGB(); return [k.r * 255, k.g * 255, k.b * 255]; });
  const mk = (fn) => canvas(w, h, (g) => { const d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, k = m[i] / 255, q = (y % N) * N + (x % N), e = Math.min(x, y, w - x, h - y); fn(d.data, i, k, T.leatherH[q], T.leatherN[q], smooth(e / 40)); d.data[i + 3] = 255; } g.putImageData(d, 0, 0); });
  const col = mk((d, i, k, hh, n, e) => { const f = (0.62 + hh * 0.5) * lerp(0.72, 1, e) * (0.86 + n * 0.3); for (let j = 0; j < 3; j++) d[i + j] = lerp(b[0][j] * f, b[1][j] * (0.9 + n * 0.2), k); });
  const orm = mk((d, i, k, hh, n) => { d[i] = 255; d[i + 1] = lerp(0.62 - hh * 0.2, 0.3 + n * 0.14, k) * 255; d[i + 2] = k * 255; });
  const bump = mk((d, i, k, hh) => { d[i] = d[i + 1] = d[i + 2] = lerp(110 + hh * 110, 60, k); });
  return new THREE.MeshPhysicalMaterial({ map: tex(col, { srgb: true, aniso: 16 }), roughnessMap: tex(orm), metalnessMap: tex(orm), metalness: 1, roughness: 1, bumpMap: tex(bump), bumpScale: 2.4, side: THREE.DoubleSide, clearcoat: 0.15, clearcoatRoughness: 0.5 });
}

// ---------- gedruckte Seiten ----------
const INK = '#4a3421';
function pageArt(side) {
  return canvas(1024, 1434, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, w, 0); const a = side < 0 ? ['#efdfbd', '#f6ebcf', '#d9c49a'] : ['#d9c49a', '#f6ebcf', '#efdfbd'];
    bg.addColorStop(0, a[0]); bg.addColorStop(side < 0 ? 0.75 : 0.25, a[1]); bg.addColorStop(1, a[2]); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    const r = rng(side + 9); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(120,84,40,${r() * 0.05})`; g.beginPath(); g.arc(r() * w, r() * h, r() * 5, 0, 7); g.fill(); }
    g.strokeStyle = g.fillStyle = INK; g.lineWidth = 2; g.strokeRect(52, 52, w - 104, h - 104); g.lineWidth = 0.8; g.strokeRect(62, 62, w - 124, h - 124);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const wrap = (txt, x, y, mw, lh) => { let l = ''; for (const wd of txt.split(' ')) { if (g.measureText(l + wd).width > mw) { g.fillText(l.trim(), x, y); y += lh; l = ''; } l += wd + ' '; } g.fillText(l.trim(), x, y); return y + lh; };
    const T1 = side < 0 ? ['Vom Kolben', 'zur Zelle'] : ['Vom Atom', 'zum Leben'];
    g.font = `700 78px ${SERIF}`; g.fillText(T1[0], w / 2, 170); g.fillText(T1[1], w / 2, 250);
    g.font = `italic 30px ${SERIF}`; g.fillText(side < 0 ? 'Tafel I. Laboratorium' : 'Tafel II. Akademie', w / 2, 306);
    g.textAlign = 'left'; g.font = `27px ${SERIF}`;
    const p = side < 0
      ? 'Alle Lebewesen bestehen aus Zellen. In jeder Zelle laufen in jeder Sekunde unzählige chemische Reaktionen ab. Wer eine Zelle verstehen will, braucht deshalb beides: das Mikroskop der Biologie und die Glasgeräte der Chemie. In diesem Laboratorium stehen sie nebeneinander.'
      : 'Aus wenigen Elementen entsteht die ganze Vielfalt des Lebens. Kohlenstoff, Wasserstoff, Sauerstoff, Stickstoff, Phosphor und Schwefel bilden zusammen den größten Teil jeder Zelle. Vier Basen genügen, um den Bauplan eines Lebewesens aufzuschreiben: A, T, G und C.';
    let y = 366; for (let k = 0; k < 4; k++) y = wrap(p, 92, y, w - 190, 38) + 10;
    // Stich: Kolben bzw. Benzolring in der unteren Hälfte (wird vom Labor überdeckt)
    g.lineWidth = 3; g.save(); g.translate(w / 2, 1210);
    if (side < 0) { g.beginPath(); g.moveTo(-20, -130); g.lineTo(-20, -50); g.lineTo(-80, 80); g.lineTo(80, 80); g.lineTo(20, -50); g.lineTo(20, -130); g.stroke(); }
    else { for (const R of [100, 78]) { g.beginPath(); for (let i = 0; i < 7; i++) g.lineTo(R * Math.sin(i * Math.PI / 3), R * Math.cos(i * Math.PI / 3)); g.stroke(); } }
    g.restore(); g.textAlign = 'center'; g.font = `26px ${SERIF}`; g.fillText(side < 0 ? '118' : '119', w / 2, h - 80);
  });
}

// Zweite Doppelseite: Stich der Zelle, der beim Aufklappen vom 3D-Modell abgelöst wird
function cellArt(side) {
  return canvas(1024, 1434, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, w, 0), a = side < 0 ? ['#efdfbd', '#f6ebcf', '#d9c49a'] : ['#d9c49a', '#f6ebcf', '#efdfbd']; bg.addColorStop(0, a[0]); bg.addColorStop(side < 0 ? 0.75 : 0.25, a[1]); bg.addColorStop(1, a[2]); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    const r = rng(side + 23); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(120,84,40,${r() * 0.05})`; g.beginPath(); g.arc(r() * w, r() * h, r() * 5, 0, 7); g.fill(); }
    g.strokeStyle = g.fillStyle = INK; g.lineWidth = 2; g.strokeRect(34, 34, w - 68, h - 68); g.lineWidth = 0.8; g.strokeRect(43, 43, w - 86, h - 86);
    const u = w / W, [cx, cz] = PLACE[side < 0 ? 'tier' : 'pflanze'], X = (x) => (side < 0 ? w : 0) + (cx + x) * u, Y = (z) => h / 2 + (cz + z) * u, L = side < 0 ? animalLine(0.1) : plantLine(0.1);
    const loop = (P, lw) => { g.lineWidth = lw; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(X(p.x), Y(p.z)) : g.moveTo(X(p.x), Y(p.z)))); g.closePath(); g.stroke(); }, el = (x, z, rx, rz, rot, lw) => { g.lineWidth = lw; g.beginPath(); g.ellipse(X(x), Y(z), rx * u, rz * u, rot, 0, 7); g.stroke(); };
    loop(inset(L, 0.14), 3); loop(inset(L, 0.42), 1.6); loop(inset(L, 0.7), 1);
    if (side < 0) { for (const k of [1.75, 1.6]) el(0.75, -2, k, k, 0, 1.6); el(0.8, -2.3, 0.5, 0.5, 0, 1.4); el(2.1, 1.7, 1.6, 0.8, -0.5, 1.8); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(X(0.75), Y(-2), (2.05 + i * 0.28) * u, 1.95, 4.2); g.stroke(); g.beginPath(); g.arc(X(-1.4), Y(1.1), (0.9 + i * 0.2) * u, 1.5, 3.1); g.stroke(); } }
    else { el(0.35, -0.6, 2.3, 2.7, 0, 1.8); el(-2.05, 3.05, 1.15, 1.15, 0, 1.8); el(1.35, 3.5, 1.5, 0.8, 0.1, 1.8); for (const [x, z, q] of [[-3, -1.2, 1.5], [-2.7, -3.6, 1], [-0.4, -4.1, 0], [1.9, -4, 0.3], [3.2, -2, 1.6], [3.2, 0.8, 1.6]]) el(x, z, 0.75, 0.4, q, 1.4); }
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `700 66px ${SERIF}`; g.fillText(side < 0 ? 'Die tierische Zelle' : 'Die pflanzliche Zelle', w / 2, h / 2 + 5.78 * u);
    g.font = `italic 27px ${SERIF}`; g.fillText(side < 0 ? 'Tafel III. Modell, nicht maßstäblich' : 'Tafel IV. Modell, nicht maßstäblich', w / 2, h / 2 + 6.2 * u);
  });
}

// ---------- Geometrie einer Hälfte ----------
const NU = 56, NV = 5;
function halfGeos() {
  const topG = new THREE.PlaneGeometry(1, 1, NU, 8); // u, z
  const mk = (a, b) => new THREE.PlaneGeometry(1, 1, a, b);
  return { top: topG, front: mk(NU, NV), back: mk(NU, NV), side: mk(4, NV) };
}
function layoutHalf(G, sgn, s) { // s: 0 geschlossen (flach), 1 offen (gewölbt)
  const at = (u, v, z, P, i) => {
    const x0 = (1 - v) * S2 * s, x1 = W + (1 - v) * S2 * 0.75 * s, yt = lerp(1, top01(u), s);
    P.setXYZ(i, sgn * lerp(x0, x1, u), C + v * T * yt, z);
  };
  const each = (g, fn) => { const P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) fn(P, U, i); P.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); };
  if (!G.uv0) { G.uv0 = {}; for (const k of ['top', 'front', 'back', 'side']) G.uv0[k] = G[k].attributes.uv.clone(); 
    const flip = (g) => { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } };
    if (sgn < 0) { flip(G.top); flip(G.front); } else flip(G.back); if (sgn < 0) flip(G.side); }
  const q = G.uv0;
  each(G.top, (P, U, i) => { const u = q.top.getX(i), z = (0.5 - q.top.getY(i)) * H; at(u, 1, z, P, i); U.setXY(i, sgn > 0 ? u : 1 - u, q.top.getY(i)); });
  each(G.front, (P, U, i) => { const u = q.front.getX(i), v = q.front.getY(i); at(u, v, H / 2, P, i); U.setXY(i, u * 2.5, v * 0.42); });
  each(G.back, (P, U, i) => { const u = q.back.getX(i), v = q.back.getY(i); at(u, v, -H / 2, P, i); U.setXY(i, u * 2.5, v * 0.42); });
  each(G.side, (P, U, i) => { const a = q.side.getX(i), v = q.side.getY(i); at(1, v, (0.5 - a) * H, P, i); U.setXY(i, a * 3.5, v * 0.42); });
}
const hexShape = (r) => { const s = new THREE.Shape(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; i ? s.lineTo(r * Math.cos(a), r * Math.sin(a)) : s.moveTo(r * Math.cos(a), r * Math.sin(a)); } return s; };

export class Book {
  // cover: Prägung, spine: Rückentitel, art: je Doppelseite eine Funktion (Seite -1/1) -> Canvas
  constructor(TX, { base = '#0f4a50', cover = ornament, spine = 'LABOR', art = [pageArt, cellArt], tiles = true } = {}) {
    this.group = new THREE.Group(); this.TX = TX;
    const front = leather(TX, 1024, 1428, base, cover);
    const back = leather(TX, 512, 714, base, (g, w, h) => { g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(28, 28, w - 56, h - 56); });
    const spineM = leather(TX, 1024, 200, base, (g, w, h) => { // u läuft am Rücken entlang
      g.fillStyle = g.strokeStyle = '#fff';
      for (let i = 0; i <= 5; i++) { const x = 60 + i * (w - 120) / 5; g.fillRect(x - 13, 0, 4, h); g.fillRect(x + 9, 0, 4, h); }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 58px ${SERIF}`; g.fillText(spine, w / 2, h / 2 + 4);
      for (const i of spine.length > 6 ? [0.5, 4.5] : [0.5, 1.5, 3.5, 4.5]) { const x = 60 + i * (w - 120) / 5; g.save(); g.translate(x, h / 2); g.lineWidth = 4; for (let k = 0; k < 3; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.ellipse(0, 0, 40, 14, 0, 0, 7); g.stroke(); } g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill(); g.restore(); }
    });
    const paper = (side) => new THREE.MeshStandardMaterial({ map: tex(art[0](side), { srgb: true, aniso: 16 }), roughness: 0.92, bumpMap: TX.fibre, bumpScale: 0.35 });
    const edge = new THREE.MeshStandardMaterial({ map: TX.edge, bumpMap: TX.edgeB, bumpScale: 1.4, roughness: 0.9, color: '#f3dfb6', side: THREE.DoubleSide });
    this.halves = [1, -1].map((sgn) => {
      const g = new THREE.Group(), G = halfGeos(); g.position.y = PIV; const inner = new THREE.Group(); inner.position.y = -PIV; g.add(inner);
      const pg = new THREE.Mesh(G.top, paper(sgn)); inner.add(pg);
      for (const k of ['front', 'back', 'side']) inner.add(new THREE.Mesh(G[k], edge));
      // Deckel mit ebener Projektion, damit die Prägung passt
      const cw = W + O, ch = H + 2 * O, cg = new THREE.BoxGeometry(cw, C, ch, 1, 1, 1), P = cg.attributes.position, U = cg.attributes.uv;
      cg.translate(sgn * cw / 2, C / 2, 0);
      for (let i = 0; i < P.count; i++) U.setXY(i, Math.abs(P.getX(i)) / cw, 0.5 - P.getZ(i) / ch);
      const cover = new THREE.Mesh(cg, sgn > 0 ? back : front); inner.add(cover);
      const ep = new THREE.Mesh(new THREE.PlaneGeometry(cw - 0.3, ch - 0.34).rotateX(-Math.PI / 2).translate(sgn * cw / 2, C + 0.006, 0), new THREE.MeshStandardMaterial({ color: '#c79a4a', roughness: 0.8, map: TX.speck })); inner.add(ep);
      g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
      this.group.add(g); return { g, G, cover, ep, sgn, pg };
    });
    // Rücken
    this.sq = 18; this.sz = 90; this.spineG = new THREE.PlaneGeometry(1, 1, this.sz, this.sq);
    { const U = this.spineG.attributes.uv; this.suv = U.clone(); }
    this.spine = new THREE.Mesh(this.spineG, spineM); this.spine.castShadow = true; this.group.add(this.spine);
    // lose Blätter
    this.sheets = []; const sm = new THREE.MeshStandardMaterial({ map: tex(canvas(256, 360, (g, w, h) => { g.fillStyle = '#f1e3c2'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(74,52,33,.5)'; for (let y = 40; y < h - 30; y += 11) g.fillRect(26, y, w - 52 - (y % 7 === 0 ? 70 : 0), 2.4); }), { srgb: true }), roughness: 0.9, side: THREE.DoubleSide });
    for (let i = 0; i < 11; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 22, 4), sm); m.castShadow = m.receiveShadow = true; this.group.add(m); this.sheets.push(m); }
    if (tiles) this.#tiles(TX); this.#leaf(TX, art[1]);
    this.glow = new THREE.PointLight('#ffd9a0', 0, 22, 1.6); this.glow.position.set(0, 2.4, 0); this.group.add(this.glow);
    this.last = -1; this.set(0);
  }

  #tiles(TX) {
    const r = 0.44, pitch = r + 0.022, g = new THREE.ExtrudeGeometry(hexShape(r - 0.035), { depth: 0.05, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }).rotateX(-Math.PI / 2);
    const list = [], R = rng(4), dx = Math.sqrt(3) * pitch, dz = 1.5 * pitch;
    for (let j = -11; j <= 11; j++) for (let i = -15; i <= 15; i++) {
      const x = i * dx + (j & 1 ? dx / 2 : 0), z = j * dz, ax = Math.abs(x);
      if (ax < 0.62 || ax > W - 0.75 || Math.abs(z) > H / 2 - 0.75) continue;
      const e = Math.min((W - 0.75 - ax) / 1.5, (H / 2 - 0.75 - Math.abs(z)) / 1.3); // ausgefranster Rand
      if (R() > 0.32 + e * 1.4) continue;
      const q = (i - ((j - (j & 1)) >> 1) % 3 + 300 + j * 2) % 3;
      list.push({ x, z, d: Math.hypot(ax * 0.95, z * 0.6) / 10.5 + R() * 0.14, tone: q === 0 ? 0 : 1, r: R(), flip: R() < 0.5 ? 1 : -1 });
    }
    const m = new THREE.InstancedMesh(g, new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.25, map: null, bumpMap: TX.plaster, bumpScale: 0.2 }), list.length);
    const c = new THREE.Color(); list.forEach((t, i) => { c.set(t.tone ? '#cdbb94' : t.r > 0.8 ? '#1d4f5c' : '#2f7a78').offsetHSL((t.r - 0.5) * 0.02, 0, (t.r - 0.5) * 0.07); m.setColorAt(i, c); });
    m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; this.group.add(m); this.tiles = m; this.tileList = list; this.tileK = -1;
    // messingfarbener Fugengrund erscheint mit den Fliesen
  }
  #leaf(TX, art) { // das Blatt, das beim Umblättern wandert: vorn die alte rechte, hinten die neue linke Seite
    const mk = (side) => new THREE.MeshStandardMaterial({ map: tex(art(side), { srgb: true, aniso: 16 }), roughness: 0.92, bumpMap: TX.fibre, bumpScale: 0.35 });
    const R = this.halves[0].pg, L = this.halves[1].pg; this.art = [[R.material, L.material], [mk(1), mk(-1)]];
    const nx = this.lx = 40, nz = this.lz = 6, f = new THREE.PlaneGeometry(1, 1, nx, nz), b = new THREE.BufferGeometry(), U = f.attributes.uv, V2 = new Float32Array(U.count * 2); for (let i = 0; i < U.count; i++) { V2[i * 2] = 1 - U.getX(i); V2[i * 2 + 1] = U.getY(i); }
    b.setAttribute('position', f.attributes.position); b.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(U.count * 3), 3)); b.setAttribute('uv', new THREE.BufferAttribute(V2, 2)); const ix = Array.from(f.index.array); for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } b.setIndex(ix);
    this.leaf = [new THREE.Mesh(f, this.art[0][0]), new THREE.Mesh(b, this.art[1][1])]; for (const m of this.leaf) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.visible = false; this.group.add(m); } this.turnK = -1; this.turn(0);
  }
  // Bücher mit mehr als zwei Doppelseiten: zwei Papierpaare [rechts, links] genügen, sie werden vor dem Umblättern neu bedruckt
  druck(m, c) { m.map.dispose(); if (m.map.image?.width) m.map.image.width = 0; m.map = tex(c, { srgb: true, aniso: 16 }); return m.map; }
  paar(a, b) { this.art = [a, b]; this.leaf[0].material = a[0]; this.leaf[1].material = b[1]; const k = this.turnK; this.turnK = -1; this.turn(k); }
  turn(k) { // 0: erste Doppelseite, 1: zweite Doppelseite
    if (k === this.turnK) return; this.turnK = k; const [R, L] = this.halves; R.pg.material = this.art[k > 0 ? 1 : 0][0]; L.pg.material = this.art[k >= 1 ? 1 : 0][1];
    const on = k > 0 && k < 1; for (const m of this.leaf) m.visible = on; if (!on) return;
    const [f, b] = this.leaf.map((m) => m.geometry), Q = f.attributes.position, N = this.lx, e = smooth(k), w = smooth(Math.min(k, 1 - k) / 0.2), bend = Math.sin(Math.PI * k), y0 = C + T * 0.3 + 0.02, dl = W / N; let x = 0, y = 0;
    for (let c = 0; c <= N; c++) {
      const u = c / N, sgn = e < 0.5 ? 1 : -1, fx = sgn * u * W, fy = surfaceY(u * W) + 0.03;
      for (let r = 0; r <= this.lz; r++) { const v = r / this.lz, flut = Math.sin(k * 22 + v * 2.4) * 0.16 * u * u * w * bend, lag = (v - 0.5) * 0.5 * bend * u; Q.setXYZ(r * (N + 1) + c, lerp(fx, x, w) + lag, Math.max(lerp(fy, y0 + y, w) + flut, fy * (1 - w * 0.6)), (v - 0.5) * H); }
      const psi = Math.PI * e - bend * (1.25 * u * u + 0.12) + bend * 0.4 * (1 - u); x += Math.cos(psi) * dl; y += Math.sin(psi) * dl;
    }
    Q.needsUpdate = true; f.computeVertexNormals(); const A = f.attributes.normal.array, B = b.attributes.normal; for (let i = 0; i < A.length; i++) B.array[i] = -A[i]; B.needsUpdate = true;
  }
  setTiles(k) { // 0..1 Welle vom Falz nach außen
    if (k === this.tileK) return; this.tileK = k; this.tiles.visible = k > 0;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = V(), s = V();
    this.tileList.forEach((t, i) => {
      const a = seg(k * 1.45, t.d, 0.3), f = 1 - (1 - a) ** 3, rot = (1 - f) * Math.PI * 1.1 * t.flip;
      p.set(t.x, surfaceY(t.x) + 0.0 + Math.sin(a * Math.PI) * 0.85, t.z); s.setScalar(Math.max(0.0001, Math.min(1, a * 1.6)));
      q.setFromEuler(e.set(rot * 0.4, 0, Math.atan(slope(t.x)) + rot)); m.compose(p, q, s); this.tiles.setMatrixAt(i, m);
    });
    this.tiles.instanceMatrix.needsUpdate = true;
  }

  // a: Öffnung 0..1 (linear in der Zeit)
  set(a) {
    if (a === this.last) return; this.last = a;
    const th = smooth(seg(a, 0.06, 0.6)), s = smooth(seg(a, 0.3, 0.5));
    for (const h of this.halves) { layoutHalf(h.G, h.sgn, s); h.cover.position.x = h.ep.position.x = h.sgn * S2 * s; h.ep.visible = a > 0.02; }
    const L = this.halves[1]; L.g.rotation.z = -Math.PI * (1 - th);
    // Rücken als Bogen zwischen den beiden Deckelkanten
    const hr = V(S2 * s, 0), ang = L.g.rotation.z, lx = -S2 * s, ly = -PIV;
    const hl = V(lx * Math.cos(ang) - ly * Math.sin(ang), PIV + lx * Math.sin(ang) + ly * Math.cos(ang));
    const ch = hl.clone().sub(hr), len = Math.max(ch.length(), 0.01), n = V(-ch.y / len, ch.x / len), B = 0.62 * (1 - s) + 0.02;
    const P = this.spineG.attributes.position, U = this.spineG.attributes.uv, L2 = H + 2 * O;
    for (let j = 0; j <= this.sq; j++) for (let i = 0; i <= this.sz; i++) {
      const q = j / this.sq, w = i / this.sz, k = j * (this.sz + 1) + i, sn = Math.sin(Math.PI * q), z = (0.5 - w) * L2 * -1;
      let band = 0; for (let b = 0; b <= 5; b++) { const bz = (60 + b * 904 / 5) / 1024; band = Math.max(band, Math.exp(-(((w - bz) / 0.0085) ** 2))); }
      const bul = B * Math.pow(sn, 0.7) + band * 0.1 * Math.min(1, sn * 3) * (1 - s);
      P.setXYZ(k, hr.x + ch.x * q + n.x * bul, hr.y + ch.y * q + n.y * bul, z); U.setXY(k, w, q);
    }
    P.needsUpdate = true; this.spineG.computeVertexNormals(); this.spineG.computeBoundingSphere();
    // Blätter
    const y0 = C + T * lerp(1, 0.3, s) + 0.02;
    this.sheets.forEach((m, i) => {
      const k = seg(a, 0.3 + i * 0.038, 0.32), e = smooth(k); m.visible = a > 0.12 && k < 1 && a < 1; if (!m.visible) return;
      const Q = m.geometry.attributes.position, nx = 23, w = smooth(Math.min(k, 1 - k) / 0.22), th0 = Math.PI * e;
      let x = 0, y = 0; const dl = (W - 0.12) / 22;
      for (let c = 0; c < nx; c++) {
        const u = c / 22, sgn = e < 0.5 ? 1 : -1;
        const fx = sgn * u * W, fy = C + T * lerp(1, top01(u), s) + 0.02 + 0.012 * (e < 0.5 ? 11 - i : i);
        for (let r = 0; r < 5; r++) {
          const flut = Math.sin(a * 40 + i * 1.7 + r * 0.5) * 0.12 * u * u * w;
          Q.setXYZ(r * nx + c, lerp(fx, x, w), Math.max(lerp(fy, y0 + y, w) + flut, w > 0.5 ? 0 : fy * (1 - w)), (r / 4 - 0.5) * (H - 0.1));
        }
        const psi = th0 - Math.sin(Math.PI * k) * (1.15 * u * u + 0.1) + Math.sin(Math.PI * k) * 0.35 * (1 - u);
        x += Math.cos(psi) * dl; y += Math.sin(psi) * dl;
      }
      Q.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere();
    });
    // Das Buch hebt beim Aufschlagen ab, kippt und landet
    const lift = Math.sin(Math.PI * smooth(seg(a, 0, 0.92)));
    this.group.position.set(lerp(-W / 2, 0, smooth(seg(a, 0.05, 0.75))), lift * 2.6, lift * 0.8);
    this.group.rotation.set(lift * 0.16, lift * 0.2 + (1 - smooth(seg(a, 0, 0.8))) * 0.16, -lift * 0.2);
    this.glow.intensity = 62 * Math.sin(Math.PI * seg(a, 0.1, 0.9));
  }
}
