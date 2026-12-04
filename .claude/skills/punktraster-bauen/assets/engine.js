// Punktraster-Engine – zeichnet eine Szene aus einem niedrig aufgelösten Bild als leuchtende Punktmatrix,
// mit Phasen-Zeitleiste, HUD-Statuszeile und mitlaufendem Code-Fenster. Nicht anfassen – Inhalte gehören in szene.js.
// Erwartet eine globale Konstante SZENE (siehe references/api.md).
'use strict';
(() => {
  const S = SZENE;
  const Q = new URLSearchParams(location.search);
  const EXPORT = Q.has('export');
  const cv = document.getElementById('c');
  const ctx = cv.getContext('2d');
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // ------------------------------------------------------------------ Stil (fest)
  const ST = Object.assign({
    hintergrund: '#050607',   // zwischen den Punkten
    punkt: 0.42,              // Punktradius in Rasterzellen (0.5 = Punkte berühren sich)
    glimmen: 0.30,            // farbiger Schein unter den Punkten
    bloom: 0.16,              // Überstrahlen heller Stellen
    vignette: 0.45,
    wand: 0.05,               // leere LED-Punkte rund um die Bühne (füllt den restlichen Bildschirm)
    umgebung: 0.32,           // Farbschein der Szene auf diesen Punkten
  }, S.stil || {});
  const MONO = 'ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace';
  const CODEFARBEN = { text: '#c9d1d9', kw: '#e3a15b', fn: '#f2f2f2', zahl: '#8fc1ff', str: '#a8d8a0',
    kom: '#6b7480', prop: '#b4bfcb', satz: '#8b949e', nr: '#4b5560' };

  // ------------------------------------------------------------------ Raster
  const COLS = (S.raster && S.raster.spalten) || 100, ROWS = (S.raster && S.raster.zeilen) || 125;
  const buf = mk(COLS, ROWS), g = buf.getContext('2d');
  const glowC = mk(Math.max(2, Math.ceil(COLS / 3)), Math.max(2, Math.ceil(ROWS / 3))), gg = glowC.getContext('2d');
  let stageC = mk(1, 1), sg = stageC.getContext('2d'), maske = mk(1, 1);
  let wandMaske = null, umgC = null, ug = null;   // LED-Wand außerhalb der Bühne

  // ------------------------------------------------------------------ Zeitleiste
  const PH = S.phasen.map(p => Object.assign({}, p));
  let acc = 0;
  for (const p of PH) { p.start = acc; acc += p.dauer; p.ende = acc; }
  const DAUER = acc, U = S.uebergang != null ? S.uebergang : 1.5, LOOP = S.schleife !== false;
  const FPS = S.fps || 30;
  const glatt = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const klemme = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const lerp = (a, b, f) => a + (b - a) * f;
  const idx = id => { const k = PH.findIndex(p => p.id === id); if (k < 0) throw new Error('Unbekannte Phase: ' + id); return k; };

  function gewichte(t) {
    const w = PH.map((p, k) => {
      const f = tt => {
        const ein = (k === 0 && !LOOP) ? 1 : glatt((tt - (p.start - U / 2)) / U);
        const aus = (k === PH.length - 1 && !LOOP) ? 1 : 1 - glatt((tt - (p.ende - U / 2)) / U);
        return Math.min(ein, aus);
      };
      return LOOP ? Math.max(f(t), f(t + DAUER), f(t - DAUER)) : f(t);
    });
    const s = w.reduce((a, b) => a + b, 0) || 1;
    return w.map(x => x / s);
  }

  // Farben
  const farbCache = new Map();
  function rgb(c) {
    if (Array.isArray(c)) return c;
    let r = farbCache.get(c);
    if (r) return r;
    if (c[0] === '#') {
      let h = c.slice(1);
      if (h.length === 3) h = h.split('').map(x => x + x).join('');
      r = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length >= 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1];
    } else {
      const m = c.match(/[\d.]+/g).map(Number);
      r = [m[0], m[1], m[2], m.length > 3 ? m[3] : 1];
    }
    farbCache.set(c, r);
    return r;
  }
  const css = a => `rgba(${Math.round(a[0])},${Math.round(a[1])},${Math.round(a[2])},${+(a[3] != null ? a[3] : 1).toFixed(3)})`;
  const mischFarbe = (a, b, f) => { const A = rgb(a), B = rgb(b); return css([0, 1, 2, 3].map(i => lerp(A[i] != null ? A[i] : 1, B[i] != null ? B[i] : 1, klemme(f)))); };
  const mitAlpha = (c, a) => { const A = rgb(c); return css([A[0], A[1], A[2], (A[3] != null ? A[3] : 1) * a]); };

  function zeit(t) {
    const w = gewichte(t);
    let i = PH.findIndex(p => t < p.ende);
    if (i < 0) i = PH.length - 1;
    // bei Schleife: die Lage von t (t, t ± DAUER), die der Phase am nächsten liegt – sonst springt es an der Naht
    const tFuer = k => {
      if (!LOOP) return t;
      const p = PH[k]; let best = t, bd = Infinity;
      for (const tt of [t, t + DAUER, t - DAUER]) {
        const d = tt < p.start ? p.start - tt : tt > p.ende ? tt - p.ende : 0;
        if (d < bd) { bd = d; best = tt; }
      }
      return best;
    };
    const prog = k => klemme((tFuer(k) - PH[k].start) / PH[k].dauer);
    const periode = per => LOOP ? DAUER / Math.max(1, Math.round(DAUER / per)) : per;   // passt in die Schleife
    const takt = (per, versatz = 0) => (((t / periode(per) + versatz) % 1) + 1) % 1;
    // Werte je Phase auflösen: fehlende Phasen übernehmen den Wert der vorigen (sonst der nächsten)
    const aufloesen = obj => PH.map((p, k) => {
      for (let j = k; j >= 0; j--) if (PH[j].id in obj) return { v: obj[PH[j].id], k: j };
      for (let j = k + 1; j < PH.length; j++) if (PH[j].id in obj) return { v: obj[PH[j].id], k: j };
      return { v: 0, k };
    });
    const wert = (e, k) => typeof e.v === 'function' ? e.v(e.k === k ? prog(k) : (e.k < k ? 1 : 0)) : e.v;
    return {
      t, dauer: DAUER, i, phase: PH[i], phasen: PH, gewichte: w,
      lokal: t - PH[i].start, fortschritt: prog(i),
      w: id => w[idx(id)],
      _prog: prog,
      takt,                                                          // 0…1 Sägezahn, schleifensicher
      schwingen: (per, versatz = 0) => Math.sin(takt(per, versatz) * Math.PI * 2),   // −1…1, schleifensicher
      rauschen(x, y = 0, tempo = 1) {                                // weiches Rauschen, das mit der Zeit wandert
        if (!LOOP) return rauschen(x, y, t * tempo);
        const r = tempo * DAUER / (2 * Math.PI), th = 2 * Math.PI * t / DAUER;
        return rauschen(x, y + Math.cos(th) * r, 13.7 + Math.sin(th) * r);
      },
      einblend: id => klemme(2 * w[idx(id)] - 1),   // für Texte: nacheinander statt übereinander überblenden
      p: id => prog(idx(id)),
      mix(obj) { const r = aufloesen(obj); let s = 0; for (let k = 0; k < PH.length; k++) if (w[k] > 0) s += w[k] * wert(r[k], k); return s; },
      farbe(obj) {
        const r = aufloesen(obj), a = [0, 0, 0, 0];
        for (let k = 0; k < PH.length; k++) if (w[k] > 0) { const c = rgb(wert(r[k], k)); for (let j = 0; j < 4; j++) a[j] += w[k] * (c[j] != null ? c[j] : 1); }
        return css(a);
      },
      spur(keys) {   // [[t, wert], …] in absoluten Sekunden, weich verbunden
        if (t <= keys[0][0]) return keys[0][1];
        for (let k = 1; k < keys.length; k++) if (t <= keys[k][0]) {
          const [t0, v0] = keys[k - 1], [t1, v1] = keys[k];
          return lerp(v0, v1, glatt((t - t0) / (t1 - t0)));
        }
        return keys[keys.length - 1][1];
      },
    };
  }

  // ------------------------------------------------------------------ Zeichenhelfer P (arbeiten im Raster, 1 Einheit = 1 Punkt)
  function hash(i, s) {
    let h = Math.imul((i | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(((s | 0) + 0x632be5ab) | 0, 0xc2b2ae35);
    h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  }
  function h3(x, y, z) {
    let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function rauschen(x, y = 0, z = 0) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = x - xi, yf = y - yi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
    const c = (a, b, d) => h3(xi + a, yi + b, zi + d);
    return lerp(lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v),
      lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v), w);
  }

  // 3×5-Pixelschrift für Beschriftungen im Raster
  const GLYPH = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
    F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
    K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
    P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
    U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
    Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
    4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111',
    9: '111101111001110', '.': '000000000000010', ',': '000000000010100', ':': '000010000010000', '-': '000000111000000',
    '+': '000010111010000', '=': '000111000111000', '/': '001001010100100', '°': '010101010000000', '%': '101001010100101',
    '(': '010100100100010', ')': '010001001001010', '!': '010010010000010', '?': '110001010000010', ' ': '000000000000000',
    '→': '000001111001000', '←': '000100111100000', '↑': '010111010010010', '↓': '010010010111010', '·': '000000010000000',
    "'": '010010000000000', '<': '001010100010001', '>': '100010001010100', '*': '000101010101000', '_': '000000000000111',
  };
  const UML = { 'Ä': 'A', 'Ö': 'O', 'Ü': 'U' };
  const TIEF = '₀₁₂₃₄₅₆₇₈₉', HOCH = '⁰¹²³⁴⁵⁶⁷⁸⁹';

  const P = {
    g, spalten: COLS, zeilen: ROWS,
    glatt, klemme, lerp,
    zufall: (i, s = 0) => hash(i, s),
    rauschen,
    fbm(x, y = 0, z = 0, okt = 3) { let s = 0, a = 0.5, f = 1, n = 0; for (let o = 0; o < okt; o++) { s += a * rauschen(x * f, y * f, z * f + o * 17); n += a; a *= 0.5; f *= 2; } return s / n; },
    welle: (t, periode = 1, phase = 0) => Math.sin((t / periode + phase) * Math.PI * 2),
    rgb, mischFarbe, mitAlpha,
    pixel(x, y, f) { g.fillStyle = f; g.fillRect(Math.floor(x), Math.floor(y), 1, 1); },
    rechteck(x, y, w, h, f) { g.fillStyle = f; g.fillRect(x, y, w, h); },
    kreis(x, y, r, f) { g.fillStyle = f; g.beginPath(); g.arc(x, y, Math.max(0.01, r), 0, Math.PI * 2); g.fill(); },
    ring(x, y, r, f, b = 1) { g.strokeStyle = f; g.lineWidth = b; g.beginPath(); g.arc(x, y, Math.max(0.01, r), 0, Math.PI * 2); g.stroke(); },
    linie(x0, y0, x1, y1, f, b = 1) { g.strokeStyle = f; g.lineWidth = b; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); },
    form(punkte, f) { g.fillStyle = f; g.beginPath(); punkte.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); },
    verlauf(x0, y0, x1, y1, stops) { const v = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => v.addColorStop(o, c)); return v; },
    radial(x, y, r, stops) { const v = g.createRadialGradient(x, y, 0, x, y, Math.max(0.01, r)); stops.forEach(([o, c]) => v.addColorStop(o, c)); return v; },
    leuchten(x, y, r, f, staerke = 1) {   // additiver Lichthof
      if (staerke <= 0) return;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = klemme(staerke);
      g.fillStyle = P.radial(x, y, r, [[0, f], [1, mitAlpha(f, 0)]]); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
    },
    strahl(x0, y0, x1, y1, b0, b1, f, staerke = 0.2) {   // Lichtkegel von (x0,y0) nach (x1,y1), Breite b0 → b1
      if (staerke <= 0) return;
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = klemme(staerke);
      g.fillStyle = P.verlauf(x0, y0, x1, y1, [[0, f], [1, mitAlpha(f, 0)]]);
      P.form([[x0 + nx * b0 / 2, y0 + ny * b0 / 2], [x1 + nx * b1 / 2, y1 + ny * b1 / 2], [x1 - nx * b1 / 2, y1 - ny * b1 / 2], [x0 - nx * b0 / 2, y0 - ny * b0 / 2]], g.fillStyle);
      g.restore();
    },
    funkeln(x, y, t, seed = 0, f = '#ffffff') {   // ein Glitzerpunkt; gibt 1 zurück, wenn er gerade sichtbar ist
      const a = hash(seed, 7), b = hash(seed, 11);
      let om = 2.5 + a * 5;
      if (LOOP) om = 2 * Math.PI * Math.max(1, Math.round(om * DAUER / (2 * Math.PI))) / DAUER;   // schleifensicher
      const v = Math.pow(Math.max(0, Math.sin(t * om + b * 6.283)), 8);
      if (v < 0.04) return 0;
      g.save(); g.globalAlpha = v; P.pixel(x, y, f); g.restore();
      return v > 0.3 ? 1 : 0;
    },
    schwarm(n, fn) { let z = 0; for (let i = 0; i < n; i++) if (fn(i, hash(i, 1), hash(i, 2), hash(i, 3))) z++; return z; },
    deckkraft(a, fn) { g.save(); g.globalAlpha *= klemme(a); fn(); g.restore(); },
    additiv(fn) { g.save(); g.globalCompositeOperation = 'lighter'; fn(); g.restore(); },
    ausschnitt(x, y, r, fn) { g.save(); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.clip(); fn(); g.restore(); },
    schrift(text, x, y, f, o = {}) {   // 3×5-Pixelschrift; o.mitte / o.rechts / o.skala / o.alpha
      const k = Math.max(1, (o.skala | 0) || 1), zeichen = [...String(text).toUpperCase().replace(/ß/g, 'SS')];
      const breite = zeichen.length * 4 * k - k;
      let x0 = Math.round(o.mitte ? x - breite / 2 : o.rechts ? x - breite : x), y0 = Math.round(y);
      g.save(); g.globalAlpha *= o.alpha != null ? klemme(o.alpha) : 1; g.fillStyle = f;
      for (const ch of zeichen) {
        let c = ch, dy = 0, uml = false;
        if (UML[c]) { uml = true; c = UML[c]; }
        let ti = TIEF.indexOf(c); if (ti >= 0) { c = String(ti); dy = 2 * k; }
        let hi = HOCH.indexOf(c); if (hi >= 0) { c = String(hi); dy = -2 * k; }
        const gl = GLYPH[c] || GLYPH['?'];
        for (let r = 0; r < 5; r++) for (let s = 0; s < 3; s++) if (gl[r * 3 + s] === '1') g.fillRect(x0 + s * k, y0 + r * k + dy, k, k);
        if (uml) { g.fillRect(x0, y0 - 2 * k, k, k); g.fillRect(x0 + 2 * k, y0 - 2 * k, k, k); }
        x0 += 4 * k;
      }
      g.restore();
      return breite;
    },
  };
  window.P = P;

  // ------------------------------------------------------------------ Code-Fenster: Quelltext der Szene
  const QUELLE = (() => {
    const el = document.getElementById('szene');
    let zeilen = (el ? el.textContent : '').replace(/\t/g, '  ').split('\n');
    while (zeilen.length && !zeilen[0].trim()) zeilen.shift();
    while (zeilen.length && !zeilen[zeilen.length - 1].trim()) zeilen.pop();
    const ein = Math.min(...zeilen.filter(z => z.trim()).map(z => z.match(/^ */)[0].length));
    return zeilen.map(z => z.slice(isFinite(ein) ? ein : 0));
  })();
  const KW = new Set('const let var function return if else for while do of in new true false null undefined this break continue switch case default typeof Math'.split(' '));
  const TOKEN = /(\/\/.*$)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$äöüÄÖÜß][\w$äöüÄÖÜß]*)|(\s+)|(.)/g;
  const TOKENS = QUELLE.map(z => {
    const out = []; let m, vorher = ''; TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(z))) {
      let art = 'satz';
      if (m[1]) art = 'kom'; else if (m[2]) art = 'str'; else if (m[3]) art = 'zahl';
      else if (m[4]) art = KW.has(m[4]) ? 'kw' : /^\s*\(/.test(z.slice(TOKEN.lastIndex)) ? 'fn' : vorher === '.' ? 'prop' : 'text';
      else if (m[5]) art = 'text';
      out.push([m[0], art]);
      if (!m[5]) vorher = m[0];
      if (m[0] === '') TOKEN.lastIndex++;
    }
    return out;
  });
  // Abschnitte: Kommentare der Form  // @phasenid  markieren, welcher Code-Teil zu welcher Phase gehört
  const ANKER = {};
  QUELLE.forEach((z, n) => { const m = z.match(/\/\/\s*@([\wäöüß-]+)/i); if (m && !(m[1] in ANKER)) ANKER[m[1]] = n; });
  const ankerListe = Object.values(ANKER).sort((a, b) => a - b);
  function abschnitt(id) {
    if (!(id in ANKER)) return [0, QUELLE.length];
    const a = ANKER[id], b = ankerListe.find(x => x > a);
    return [a, b != null ? b : QUELLE.length];
  }
  function codeZeile(z) {   // gleitende Zeilenposition (für Markierung und Scrollen)
    let s = 0;
    PH.forEach((p, k) => { if (z.gewichte[k] > 0) { const [a, b] = abschnitt(p.id); s += z.gewichte[k] * (a + z._prog(k) * (b - a - 0.5)); } });
    return s;
  }

  // ------------------------------------------------------------------ Zustand, Layout
  const Z = {
    // Code-Fenster nur auf Wunsch: SZENE.code = true oder ?code=1
    code: Q.get('code') === '1' || (S.code === true && Q.get('code') !== '0'),
    hud: Q.get('hud') !== '0',
    layout: Q.get('layout') || 'auto',
    t: Math.max(0, parseFloat(Q.get('t')) || 0),
    laeuft: !EXPORT && Q.get('pause') !== '1',
    fps: FPS,
  };
  let L = null, dpr = 1;

  function layout() {
    const W = cv.width, H = cv.height, ar = COLS / ROWS;
    let st, code = null;
    const hoch = Z.layout === 'hoch' || (Z.layout === 'auto' && H / W >= 1.15);
    if (!Z.code) {
      let h = H, w = h * ar; if (w > W) { w = W; h = w / ar; }
      st = { x: (W - w) / 2, y: (H - h) / 2, w, h };
    } else if (hoch) {
      let w = W, h = w / ar;
      if (h > H * 0.7) { h = H * 0.7; w = h * ar; }
      st = { x: (W - w) / 2, y: 0, w, h };
      code = { x: 0, y: h, w: W, h: H - h };
    } else {
      let h = H, w = h * ar;
      if (w > W * 0.6) { w = W * 0.6; h = w / ar; }
      st = { x: 0, y: (H - h) / 2, w, h };
      code = { x: w, y: 0, w: W - w, h: H };
    }
    st.w = Math.round(st.w); st.h = Math.round(st.h); st.x = Math.round(st.x); st.y = Math.round(st.y);
    L = { st, code, hoch };
    // Punktmaske einmal pro Größe
    stageC = mk(st.w, st.h); sg = stageC.getContext('2d');
    maske = mk(st.w, st.h);
    const m = maske.getContext('2d'), cs = st.w / COLS, csy = st.h / ROWS, r = Math.min(cs, csy) * ST.punkt;
    const stufen = [0.82, 0.91, 1];
    stufen.forEach((a, si) => {
      m.fillStyle = `rgba(255,255,255,${a})`; m.beginPath();
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        if (Math.floor(hash(x + y * 4096, 99) * 3) !== si) continue;
        const cx = (x + 0.5) * cs, cy = (y + 0.5) * csy;
        m.moveTo(cx + r, cy); m.arc(cx, cy, r, 0, Math.PI * 2);
      }
      m.fill();
    });
    // LED-Wand: dieselben Punkte im selben Raster über den ganzen Bildschirm, außerhalb der Bühne
    wandMaske = null;
    const frei = st.x > 1 || st.y > 1 || st.x + st.w < W - 1 || (!code && st.y + st.h < H - 1);
    if (frei) {
      wandMaske = mk(W, H); umgC = mk(W, H); ug = umgC.getContext('2d');
      const wm = wandMaske.getContext('2d');
      const x0 = st.x - Math.ceil(st.x / cs) * cs, y0 = st.y - Math.ceil(st.y / csy) * csy;
      wm.fillStyle = '#fff'; wm.beginPath();
      for (let y = y0 + csy / 2; y < H; y += csy) for (let x = x0 + cs / 2; x < W; x += cs) {
        if (x > st.x && x < st.x + st.w && y > st.y && y < st.y + st.h) continue;
        if (code && x > code.x && y > code.y) continue;
        wm.moveTo(x + r, y); wm.arc(x, y, r, 0, Math.PI * 2);
      }
      wm.fill();
    }
  }

  function groesse() {
    if (EXPORT) {
      cv.width = parseInt(Q.get('w')) || 1080; cv.height = parseInt(Q.get('h')) || 1920;
      cv.style.width = cv.width + 'px'; cv.style.height = cv.height + 'px';
    } else {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
    }
    layout();
  }

  // ------------------------------------------------------------------ Zeichnen
  let fehler = null;
  function render(tRoh) {
    const t = LOOP ? ((tRoh % DAUER) + DAUER) % DAUER : klemme(tRoh, 0, DAUER - 1e-4);
    const z = zeit(t);
    // 1) Szene ins Raster
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#000'; g.fillRect(0, 0, COLS, ROWS);
    let werte = {};
    try { werte = S.zeichne(g, z, P) || {}; fehler = null; window.__fehler = ''; }
    catch (e) { if (!fehler) console.error(e); fehler = e; window.__fehler = String(e && e.stack || e); }
    g.restore();
    if (!LOOP) {   // ohne Schleife: weich auf- und abblenden
      const a = Math.max(1 - glatt(t / 0.7), glatt((t - (DAUER - 1.0)) / 1.0));
      if (a > 0.001) { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, COLS, ROWS); }
    }
    // 2) Schein
    gg.clearRect(0, 0, glowC.width, glowC.height); gg.imageSmoothingEnabled = true; gg.drawImage(buf, 0, 0, glowC.width, glowC.height);
    // 3) Punktmatrix
    const { st } = L;
    sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, st.w, st.h);
    sg.imageSmoothingEnabled = false; sg.drawImage(buf, 0, 0, st.w, st.h);
    sg.globalCompositeOperation = 'destination-in'; sg.drawImage(maske, 0, 0);
    sg.globalCompositeOperation = 'source-over';

    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = ST.hintergrund; ctx.fillRect(0, 0, cv.width, cv.height);
    if (wandMaske) {   // leere Punkte rundum, schwach eingefärbt vom Licht der Szene
      ug.globalCompositeOperation = 'source-over'; ug.globalAlpha = 1; ug.clearRect(0, 0, cv.width, cv.height);
      ug.imageSmoothingEnabled = true; ug.drawImage(glowC, 0, 0, cv.width, cv.height);
      ug.globalCompositeOperation = 'destination-in'; ug.drawImage(wandMaske, 0, 0);
      ctx.globalAlpha = ST.wand; ctx.drawImage(wandMaske, 0, 0);
      ctx.globalAlpha = ST.umgebung; ctx.drawImage(umgC, 0, 0);
      ctx.globalAlpha = 1;
    }
    ctx.save();
    ctx.beginPath(); ctx.rect(st.x, st.y, st.w, st.h); ctx.clip();
    ctx.imageSmoothingEnabled = true;
    ctx.globalAlpha = ST.glimmen; ctx.drawImage(glowC, st.x, st.y, st.w, st.h);
    ctx.globalAlpha = 1; ctx.drawImage(stageC, st.x, st.y);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = ST.bloom; ctx.drawImage(glowC, st.x, st.y, st.w, st.h);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    if (ST.vignette > 0) {
      const v = ctx.createRadialGradient(st.x + st.w / 2, st.y + st.h / 2, Math.min(st.w, st.h) * 0.35, st.x + st.w / 2, st.y + st.h / 2, Math.hypot(st.w, st.h) * 0.62);
      v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${ST.vignette})`);
      ctx.fillStyle = v; ctx.fillRect(st.x, st.y, st.w, st.h);
    }
    if (Z.hud) hud(z, werte);
    ctx.restore();
    if (L.code) codeFenster(z);
  }

  function textSchatten(s, x, y, farbe) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillText(s, x + 1.5, y + 1.5);
    ctx.fillStyle = farbe; ctx.fillText(s, x, y);
  }

  function hud(z, werte) {
    const { st } = L, basis = Math.min(st.w, st.h), fs = Math.max(11, basis * 0.0195), m = basis * 0.022;
    ctx.font = `${fs}px ${MONO}`; ctx.textBaseline = 'top';
    // oben rechts: Zeit
    ctx.textAlign = 'right';
    textSchatten(`t ${z.t.toFixed(2).padStart(5, '0')}s`, st.x + st.w - m, st.y + m, 'rgba(235,240,242,0.92)');
    if (!Z.laeuft && !EXPORT) textSchatten('❚❚ pause', st.x + st.w - m, st.y + m + fs * 1.5, 'rgba(227,161,91,0.95)');
    // oben links: Titel (optional)
    ctx.textAlign = 'left';
    if (S.titelImBild) textSchatten(S.titel, st.x + m, st.y + m, 'rgba(235,240,242,0.8)');
    // unten links: Notiz der Phase, Signatur, Statuszeile
    ctx.textBaseline = 'alphabetic';
    let y = st.y + st.h - m;
    let status;
    try { status = S.hud ? S.hud(z, werte) : [z.phase.name]; } catch (e) { status = ['hud: ' + e.message]; }
    const zeile = (Array.isArray(status) ? status : [status]).map(x => Array.isArray(x) ? x.join(' ') : String(x)).join('    ');
    textSchatten(zeile, st.x + m, y, 'rgba(240,244,246,0.95)');
    y -= fs * 1.55;
    if (S.signatur) { textSchatten(S.signatur, st.x + m, y, 'rgba(240,244,246,0.95)'); y -= fs * 1.55; }
    const nfs = fs * 1.12;
    ctx.font = `600 ${nfs}px ${MONO}`;
    PH.forEach((p, k) => {
      const a = klemme(2 * z.gewichte[k] - 1);
      if (!p.notiz || a < 0.01) return;
      ctx.globalAlpha = a;
      zeilenUmbruch(p.notiz, st.w - 2 * m, nfs).reverse().forEach((s, n) => textSchatten(s, st.x + m, y - n * nfs * 1.35, 'rgba(255,214,150,0.98)'));
      ctx.globalAlpha = 1;
    });
    if (fehler) {
      ctx.font = `${fs}px ${MONO}`; ctx.textBaseline = 'top';
      zeilenUmbruch('Fehler in szene.js: ' + (fehler.message || fehler), st.w - 2 * m, fs).forEach((s, n) => textSchatten(s, st.x + m, st.y + m + fs * 1.5 * (n + 2), '#ff7b72'));
    }
  }
  function zeilenUmbruch(text, breite) {
    const woerter = String(text).split(' '), out = [];
    let z = '';
    for (const w of woerter) { const v = z ? z + ' ' + w : w; if (ctx.measureText(v).width > breite && z) { out.push(z); z = w; } else z = v; }
    if (z) out.push(z);
    return out;
  }

  function codeFenster(z) {
    const c = L.code, F = CODEFARBEN;
    const fs = klemme(Math.min(c.w / 52, (L.hoch ? c.h : c.h) / 22), 10 * dpr, 24 * dpr), lh = fs * 1.62, kopf = fs * 2.6;
    ctx.save();
    ctx.beginPath(); ctx.rect(c.x, c.y, c.w, c.h); ctx.clip();
    ctx.fillStyle = '#0b0e12'; ctx.fillRect(c.x, c.y, c.w, c.h);
    // Kopfzeile
    ctx.fillStyle = '#0f1318'; ctx.fillRect(c.x, c.y, c.w, kopf);
    ctx.fillStyle = '#1d242c'; ctx.fillRect(c.x, c.y + kopf - 1, c.w, 1);
    ctx.font = `${fs}px ${MONO}`; ctx.textBaseline = 'middle';
    const pad = fs * 1.3;
    ctx.textAlign = 'left'; ctx.fillStyle = '#d7dde3'; ctx.fillText(S.datei || 'szene.js', c.x + pad, c.y + kopf / 2);
    ctx.textAlign = 'right'; ctx.fillStyle = '#9aa4ae';
    ctx.fillText(Z.laeuft || EXPORT ? `running · ${Math.round(Z.fps)} fps` : 'paused', c.x + c.w - pad, c.y + kopf / 2);
    // Zeilen
    const sichtbar = (c.h - kopf) / lh, hl = codeZeile(z);
    const oben = klemme(hl - sichtbar * 0.35, 0, Math.max(0, QUELLE.length - sichtbar + 1));
    const y0 = c.y + kopf + fs * 0.6 - (oben % 1) * lh, n0 = Math.floor(oben);
    const nrBreite = ctx.measureText('0000').width, xCode = c.x + pad + nrBreite + fs * 1.6;
    ctx.textBaseline = 'top';
    const aktiv = Math.floor(hl);
    for (let k = 0; k <= sichtbar + 1; k++) {
      const n = n0 + k; if (n >= QUELLE.length) break;
      const y = y0 + k * lh;
      if (n === aktiv) { ctx.fillStyle = 'rgba(255,255,255,0.055)'; ctx.fillRect(c.x, y - lh * 0.2, c.w, lh); }
      ctx.textAlign = 'right'; ctx.fillStyle = n === aktiv ? '#8b949e' : F.nr; ctx.fillText(String(n + 1), c.x + pad + nrBreite, y);
      ctx.textAlign = 'left';
      let x = xCode;
      for (const [s, art] of TOKENS[n]) {
        ctx.fillStyle = F[art] || F.text;
        ctx.font = `${art === 'kom' ? 'italic ' : ''}${fs}px ${MONO}`;
        ctx.fillText(s, x, y);
        x += ctx.measureText(s).width;
        if (x > c.x + c.w) break;
      }
    }
    // weicher Rand oben/unten
    const v1 = ctx.createLinearGradient(0, c.y + c.h - lh * 2, 0, c.y + c.h);
    v1.addColorStop(0, 'rgba(11,14,18,0)'); v1.addColorStop(1, 'rgba(11,14,18,1)');
    ctx.fillStyle = v1; ctx.fillRect(c.x, c.y + c.h - lh * 2, c.w, lh * 2);
    if (!L.hoch) { ctx.fillStyle = '#1d242c'; ctx.fillRect(c.x, c.y, 1, c.h); }
    ctx.restore();
  }

  // ------------------------------------------------------------------ Export (Bild für Bild, für MP4 und Prüfbilder)
  window.PR = {
    dauer: DAUER, fps: FPS, schleife: LOOP, phasen: PH.map(p => ({ id: p.id, name: p.name, start: p.start, ende: p.ende })),
    bild(t, art = 'jpeg') { Z.fps = FPS; render(t); return cv.toDataURL('image/' + art, 0.93); },
    fehler: () => window.__fehler || '',
  };

  groesse();
  if (EXPORT) { document.body.classList.add('export'); render(Z.t); window.PR.bereit = true; return; }

  // ------------------------------------------------------------------ Abspielen
  let basisT = Z.t, basisNow = performance.now(), zuletzt = 0, fpsMittel = FPS;
  const jetztT = () => Z.laeuft ? basisT + (performance.now() - basisNow) / 1000 : basisT;
  function setzeZeit(t) { basisT = LOOP ? ((t % DAUER) + DAUER) % DAUER : klemme(t, 0, DAUER - 0.01); basisNow = performance.now(); zeichneJetzt(); }
  function spielen() { if (Z.laeuft) return; if (!LOOP && basisT >= DAUER - 0.05) basisT = 0; basisNow = performance.now(); Z.laeuft = true; ui(); }
  function anhalten() { if (!Z.laeuft) return; basisT = jetztT(); Z.laeuft = false; ui(); zeichneJetzt(); }
  const umschalten = () => Z.laeuft ? anhalten() : spielen();
  function zeichneJetzt() { render(jetztT()); }

  function schleife(now) {
    requestAnimationFrame(schleife);
    if (now - zuletzt < 1000 / FPS - 2) return;
    const dt = now - zuletzt; zuletzt = now;
    if (dt < 500) fpsMittel = fpsMittel * 0.92 + (1000 / dt) * 0.08;
    Z.fps = Math.min(FPS, fpsMittel);
    let t = jetztT();
    if (!LOOP && t >= DAUER) { basisT = DAUER - 0.001; Z.laeuft = false; ui(); t = basisT; }
    render(t);
    melde();
  }

  // Bedienleiste (DOM, erscheint bei Bewegung/Tippen und in der Pause)
  const leiste = document.getElementById('steuer');
  const bPlay = document.getElementById('bPlay'), bCode = document.getElementById('bCode'), bVoll = document.getElementById('bVoll');
  const phasenBox = document.getElementById('phasen');
  PH.forEach((p, k) => {
    const b = document.createElement('button'); b.textContent = `${k + 1} ${p.name}`; b.dataset.k = k;
    b.onclick = e => { e.stopPropagation(); setzeZeit(p.start + (k === 0 && !LOOP ? 0 : Math.min(U / 2, p.dauer / 2))); zeige(); };
    phasenBox.appendChild(b);
  });
  let versteckTimer = 0;
  function zeige() { leiste.classList.remove('weg'); clearTimeout(versteckTimer); versteckTimer = setTimeout(() => { if (Z.laeuft) leiste.classList.add('weg'); }, 2800); }
  function ui() {
    bPlay.textContent = Z.laeuft ? '❚❚' : '▶';
    bCode.classList.toggle('an', Z.code);
    if (!Z.laeuft) leiste.classList.remove('weg'); else zeige();
  }
  setInterval(() => {
    const i = zeit(LOOP ? ((jetztT() % DAUER) + DAUER) % DAUER : klemme(jetztT(), 0, DAUER - 1e-4)).i;
    [...phasenBox.children].forEach((b, k) => b.classList.toggle('an', k === i));
  }, 200);
  bPlay.onclick = e => { e.stopPropagation(); umschalten(); };
  const codeErlaubt = S.code === true || Q.get('code') === '1';
  if (!codeErlaubt) bCode.style.display = 'none';
  bCode.onclick = e => { e.stopPropagation(); Z.code = !Z.code; layout(); ui(); zeichneJetzt(); };
  bVoll.onclick = e => { e.stopPropagation(); vollbild(); };
  function vollbild() {   // in eingeschränkten Rahmen (Artifact, iframe) kann Vollbild verweigert werden – dann still ignorieren
    const d = document, e = d.documentElement;
    try {
      const r = !d.fullscreenElement ? (e.requestFullscreen || e.webkitRequestFullscreen || (() => {})).call(e)
        : (d.exitFullscreen || d.webkitExitFullscreen || (() => {})).call(d);
      if (r && r.catch) r.catch(() => {});
    } catch (_) { /* nicht erlaubt */ }
  }
  cv.addEventListener('pointerdown', () => { umschalten(); zeige(); });
  addEventListener('pointermove', zeige);
  addEventListener('keydown', e => {
    const k = e.key;
    if (k === ' ' || k === 'k') { umschalten(); e.preventDefault(); }
    else if (k === 'ArrowRight') setzeZeit(jetztT() + 2);
    else if (k === 'ArrowLeft') setzeZeit(jetztT() - 2);
    else if (k === 'Home' || k === 'r') setzeZeit(0);
    else if (/^[1-9]$/.test(k) && PH[+k - 1]) { const p = PH[+k - 1]; setzeZeit(p.start + (+k === 1 && !LOOP ? 0 : Math.min(U / 2, p.dauer / 2))); }
    else if (k === 'c' && codeErlaubt) { Z.code = !Z.code; layout(); }
    else if (k === 'h') Z.hud = !Z.hud;
    else if (k === 'f') vollbild();
    else return;
    ui(); zeichneJetzt();
  });
  addEventListener('resize', () => { groesse(); zeichneJetzt(); });

  // Schnittstelle für ein Arbeitsblatt (iframe), gleiches Protokoll wie Papiertheater/Modellwelt:
  // {mw:'springe', t} · {mw:'kapitel', n} (n ab 1 = Phase) · 'spielen' · 'anhalten' · 'status' · 'info'
  // Rückmeldung: {mw:'status', art:'punktraster', t, laeuft, kapitel, phase}
  let letzter = '';
  function melde(erzwingen) {
    if (window.parent === window) return;
    const t = jetztT(), z = zeit(LOOP ? ((t % DAUER) + DAUER) % DAUER : klemme(t, 0, DAUER - 1e-4));
    const st = { mw: 'status', art: 'punktraster', t: Math.round(z.t * 10) / 10, laeuft: Z.laeuft, kapitel: z.i + 1, phase: z.phase.id };
    const s = JSON.stringify(st);
    if (erzwingen || s !== letzter) { letzter = s; window.parent.postMessage(st, '*'); }
  }
  if (window.parent !== window) {
    document.body.classList.add('eingebettet');
    addEventListener('message', e => {
      const m = e.data; if (!m || typeof m.mw !== 'string') return;
      if (m.mw === 'springe') { anhalten(); setzeZeit(+m.t || 0); }
      else if (m.mw === 'kapitel') { anhalten(); const p = PH[klemme((+m.n || 1) - 1, 0, PH.length - 1)]; setzeZeit(p.start + Math.min(U / 2, p.dauer / 2)); }
      else if (m.mw === 'spielen') spielen();
      else if (m.mw === 'anhalten') anhalten();
      else if (m.mw === 'status') melde(true);
      else if (m.mw === 'info') window.parent.postMessage({ mw: 'info', art: 'punktraster', dauer: DAUER,
        kapitel: PH.map(p => ({ t: p.start, ende: p.ende, titel: p.name, id: p.id, notiz: p.notiz || '' })) }, '*');
    });
  }

  ui();
  if (Z.laeuft) zeige();
  requestAnimationFrame(schleife);
})();
