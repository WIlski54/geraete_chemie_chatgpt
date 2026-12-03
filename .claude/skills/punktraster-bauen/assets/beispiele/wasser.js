// wasser.js – Aggregatzustände: Eis im Becherglas wird erhitzt
// Raster 100 × 125 Punkte, alle Maße in Rasterpunkten

const SZENE = {
  titel: 'Vom Eis zum Dampf – Wasser im Becherglas',
  datei: 'wasser.js',
  signatur: '@chemie.gsm',
  raster: { spalten: 100, zeilen: 125 },
  schleife: false,
  uebergang: 1.6,
  phasen: [
    { id: 'fest', name: 'fest', dauer: 6,
      notiz: 'Eis: Die Teilchen sitzen fest auf ihren Plätzen.' },
    { id: 'schmelzen', name: 'schmelzen', dauer: 8,
      notiz: 'Beim Schmelzen bleibt die Temperatur bei 0 °C.' },
    { id: 'fluessig', name: 'flüssig', dauer: 7,
      notiz: 'Wasser: Die Teilchen gleiten aneinander vorbei.' },
    { id: 'sieden', name: 'sieden', dauer: 9,
      notiz: 'Beim Sieden bleibt es bei 100 °C – Dampf entweicht.' },
  ],

  zeichne(g, z, P) {
    const T = temperatur(z);
    const flamme = z.mix({ fest: 0, schmelzen: 1 });
    // das Eis schmilzt gleichmäßig über die ganze Schmelzphase
    const schmelz = z.mix({ fest: 0, schmelzen: p => p, fluessig: 1 });
    const kochen = z.mix({ fest: 0,
      fluessig: p => P.glatt((p - 0.55) / 0.45) * 0.35,
      sieden: p => 0.35 + 0.65 * P.glatt(p * 3) });
    const pegel = z.mix({ fest: 54, schmelzen: p => 54 - 20 * p,
      fluessig: 34, sieden: p => 34 + 4 * p });
    const gas = z.mix({ fest: 0, sieden: p => 0.7 * p });

    raum(g, z, P, flamme);
    brenner(g, z, P, flamme);
    wasser(g, z, P, pegel, kochen);
    const eis = eiswuerfel(g, z, P, schmelz, pegel);   // nach dem Wasser: Eis schwimmt
    const blasen = blasenAufsteigen(g, z, P, pegel, kochen, T);
    dampf(g, z, P, pegel, kochen);
    becherglas(g, P);
    thermometer(g, P, T);
    teilchenLupe(g, z, P, schmelz, gas, T);

    return { T, eis, blasen, flamme: Math.round(flamme * 100) };
  },

  hud(z, w) {
    const menge = w.eis > 0 ? `eis ${w.eis}%` : `blasen ${w.blasen}`;
    return [z.phase.name, `T ${w.T.toFixed(1)} °C`, menge, `flamme ${w.flamme}%`];
  },
};

// Temperaturkurve mit zwei Plateaus: 0 °C beim Schmelzen, 100 °C beim Sieden
function temperatur(z) {
  return z.mix({ fest: -12, schmelzen: p => -12 + 12 * Math.min(1, p / 0.18),
    fluessig: p => 100 * p, sieden: 100 });
}

// @fest – kalter Morgen im Labor: Fliesen, Fenster, Labortisch
function raum(g, z, P, flamme) {
  P.rechteck(0, 0, 100, 100, P.verlauf(0, 0, 0, 100, [[0, '#2b3d47'], [1, '#1b262c']]));
  for (let x = 4; x < 100; x += 9) P.rechteck(x, 0, 1, 100, 'rgba(0,0,0,0.28)');
  for (let y = 7; y < 100; y += 9) P.rechteck(0, y, 100, 1, 'rgba(0,0,0,0.28)');

  // Fenster oben rechts, der Himmel wird mit der Zeit wärmer
  const himmel = z.farbe({ fest: '#a9d4f2', schmelzen: '#bfe0f0',
    fluessig: '#f3dcb0', sieden: '#f6c48f' });
  P.rechteck(69, 5, 28, 34, '#0e151a');
  P.rechteck(70, 6, 26, 32, P.verlauf(0, 6, 0, 38, [[0, himmel], [1, '#eef6f8']]));
  P.rechteck(82, 6, 1, 32, '#0e151a');
  P.rechteck(70, 21, 26, 1, '#0e151a');

  // Lichtkegel vom Fenster, mit tanzendem Staub
  P.strahl(80, 20, 44, 100, 18, 40, himmel, 0.14);
  P.strahl(90, 26, 62, 100, 10, 26, himmel, 0.10);
  P.schwarm(26, (i, a, b, c) => {
    const s = (a + z.t * 0.03 * (0.5 + b)) % 1;
    const x = 80 - s * 34 + Math.sin(z.t * 0.7 + i) * 3 + (c - 0.5) * 14;
    return P.funkeln(x, 22 + s * 74, z.t, i + 40, '#fff6dc');
  });

  // Labortisch, die Flamme spiegelt sich darin
  P.rechteck(0, 100, 100, 25, '#15191c');
  P.rechteck(0, 100, 100, 1, '#6d7d85');
  P.rechteck(0, 101, 100, 1, '#3a454b');
  P.leuchten(50, 101, 22, '#ff9a4a', 0.35 * flamme);
}

// @schmelzen – der Brenner geht an, das Eis schmilzt bei 0 °C
function brenner(g, z, P, an) {
  // Schlauch, Fuß, Rohr
  g.strokeStyle = '#8a3c2c'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(42, 98); g.quadraticCurveTo(24, 99, 6, 114); g.stroke();
  P.rechteck(41, 96, 18, 4, '#56616a');
  P.rechteck(41, 96, 18, 1, '#8d989f');
  P.rechteck(47, 75, 6, 21, '#86919a');
  P.rechteck(47, 75, 1, 21, '#c9d1d6');
  P.rechteck(46, 88, 8, 3, '#6b767e');

  // Dreifuß mit Drahtnetz, das Netz glüht
  P.linie(36, 58, 31, 100, '#7e878d', 1.4);
  P.linie(64, 58, 69, 100, '#7e878d', 1.4);
  P.rechteck(32, 57, 36, 1, '#9aa3a8');
  for (let x = 32; x < 68; x++) P.pixel(x, 56, (x % 2) ? '#6a737b' : '#4e565d');
  P.leuchten(50, 56.5, 9, '#ff7a2a', 0.8 * an);

  // rauschende Brennerflamme: blauer Kegel, flackert
  if (an < 0.02) return;
  const h = 17 * an * (0.9 + 0.1 * P.rauschen(z.t * 6));
  const w = 3.2 * an, kipp = (P.rauschen(z.t * 3, 5) - 0.5) * 2;
  g.fillStyle = P.verlauf(0, 75, 0, 75 - h, [[0, 'rgba(90,120,255,0.95)'],
    [0.7, 'rgba(150,110,255,0.55)'], [1, 'rgba(150,110,255,0)']]);
  g.beginPath(); g.moveTo(50 - w, 75);
  g.quadraticCurveTo(50 - w * 1.2, 75 - h * 0.55, 50 + kipp, 75 - h);
  g.quadraticCurveTo(50 + w * 1.2, 75 - h * 0.55, 50 + w, 75); g.fill();
  const kern = [[48.5, 75], [50 + kipp * 0.3, 75 - h * 0.45], [51.5, 75]];
  P.form(kern, 'rgba(170,235,255,0.95)');
  P.leuchten(50, 70, 14, '#6c7dff', 0.45 * an);
}

function eiswuerfel(g, z, P, schmelz, pegel) {
  const wuerfel = [[38, 47, 7], [46, 48, 7], [54, 47, 7], [41, 40, 6],
    [49, 41, 6], [45, 33, 6], [55, 39, 6]];   // x, y, Kantenlänge
  let rest = 0, gesamt = 0;
  wuerfel.forEach(([x, y, s], i) => {
    // jeder Würfel schmilzt etwas anders, der letzte hält bis zum Schluss
    const m = P.klemme(schmelz / (0.8 + 0.2 * P.zufall(i, 5)));
    const g2 = s * Math.sqrt(1 - m);
    gesamt += s * s; rest += g2 * g2;
    if (g2 < 0.6) return;
    // Eis hat eine kleinere Dichte als Wasser – es schwimmt oben
    const yy = Math.min(y, pegel - g2 * 0.6 + Math.sin(z.t * 1.3 + i) * 0.4);
    const xx = x + (s - g2) / 2;
    P.rechteck(xx, yy, g2, g2, 'rgba(178,222,242,0.92)');
    P.rechteck(xx, yy, g2, 1, '#f4fcff');                  // Lichtkante
    P.rechteck(xx, yy + 1, 1, g2 - 1, '#dff4fd');
    P.rechteck(xx + g2 - 1, yy + 1, 1, g2 - 1, '#5f97b3'); // Schattenkante
    P.rechteck(xx + 1, yy + g2 - 1, g2 - 1, 1, '#5f97b3');
    const gx = xx + 1 + P.zufall(i, 9) * (g2 - 2);
    const gy = yy + 1 + P.zufall(i, 8) * (g2 - 2);
    P.funkeln(gx, gy, z.t, i + 3);
  });
  return Math.round(100 * rest / gesamt);
}

// @fluessig – Wasser erwärmt sich, die Teilchen werden beweglich
function wasser(g, z, P, pegel, kochen) {
  const blau = P.verlauf(0, pegel, 0, 55,
    [[0, 'rgba(70,170,215,0.9)'], [1, 'rgba(20,80,135,0.95)']]);
  for (let x = 37; x < 63; x++) {
    const welle = kochen * (Math.sin(x * 0.9 + z.t * 11) * 0.7
      + (P.rauschen(x * 0.5, z.t * 4) - 0.5) * 2.2);
    const oben = Math.round(pegel + welle);
    if (oben >= 55) continue;
    P.rechteck(x, oben, 1, 55 - oben, blau);
    P.pixel(x, oben, 'rgba(215,248,255,0.9)');
  }
  // Schlieren durch Wärmeströmung
  for (let y = Math.ceil(pegel) + 2; y < 55; y++) for (let x = 37; x < 63; x++) {
    const n = P.rauschen(x * 0.35, y * 0.35 - z.t * 0.9, z.t * 0.3);
    if (n > 0.72) P.pixel(x, y, 'rgba(255,255,255,0.10)');
  }
  // Glitzern auf der Wasseroberfläche
  if (pegel < 54) {
    P.schwarm(8, i => P.funkeln(38 + P.zufall(i, 4) * 24, pegel, z.t, i + 90));
  }
}

function blasenAufsteigen(g, z, P, pegel, kochen, T) {
  // ab etwa 55 °C perlen kleine Luftblasen am Rand, beim Sieden große Dampfblasen
  const randblasen = P.klemme((T - 55) / 45) * (1 - kochen);
  return P.schwarm(40, (i, a, b, c) => {
    const tiefe = 55 - pegel;
    if (tiefe < 3) return false;
    const gross = c < kochen;
    if (!gross && !(c < randblasen * 0.3)) return false;
    const tempo = gross ? 9 + b * 9 : 3 + b * 3;
    const s = (z.t * tempo / tiefe + a * 7) % 1;
    const x = gross ? 38 + a * 24 + Math.sin(z.t * 5 + i) * 0.8 : (i % 2 ? 37.5 : 61.5);
    const y = 54 - s * tiefe;
    const r = gross ? 0.6 + s * 1.2 : 0.5;
    P.kreis(x, y, r, 'rgba(225,250,255,0.85)');
    P.pixel(x - r * 0.4, y - r * 0.4, '#ffffff');
    return true;
  });
}

// @sieden – Blasen steigen auf, Wasserdampf entweicht
function dampf(g, z, P, pegel, kochen) {
  // eigentlich ist Wasserdampf unsichtbar – sichtbar sind kondensierte Tröpfchen
  P.schwarm(60, (i, a, b, c) => {
    if (c > kochen) return false;
    const leben = 2.6 + b * 1.4, s = (z.t / leben + a) % 1;
    const x = 40 + a * 20 + (P.rauschen(i, z.t * 0.6) - 0.5) * 14 * s;
    const y = 20 - s * 26 + (pegel - 34) * (1 - s) * 0.3;
    const r = 1.2 + s * 4.2, alpha = 0.32 * Math.sin(Math.PI * s);
    P.kreis(x, y, r, `rgba(232,240,244,${alpha})`);
    if (b > 0.7) P.funkeln(x, y, z.t, i + 200, '#ffffff');
    return true;
  });
}

function becherglas(g, P) {
  const glas = 'rgba(205,235,245,0.6)';
  P.rechteck(37, 20, 26, 35, 'rgba(190,225,240,0.06)');
  P.rechteck(36, 19, 1, 37, glas);
  P.rechteck(63, 19, 1, 37, glas);
  P.rechteck(36, 55, 28, 1, glas);
  P.rechteck(35, 18, 2, 1, glas);     // Ausguss
  P.rechteck(63, 18, 2, 1, glas);
  for (let y = 26; y <= 50; y += 6) P.rechteck(60, y, 2, 1, 'rgba(225,245,250,0.5)');
  P.rechteck(38, 23, 1, 26, 'rgba(255,255,255,0.22)');   // Glanz
}

function thermometer(g, P, T) {
  const oben = 6, unten = 50, h = P.klemme((T + 20) / 130) * (unten - oben);
  P.rechteck(56, oben, 3, unten - oben, 'rgba(220,235,240,0.35)');
  P.rechteck(57, unten - h, 1, h, '#ff4d3d');
  P.kreis(57.5, 51.5, 1.8, '#ff4d3d');
  P.schrift(`${Math.round(T)}°C`, 67, 44, '#ff8a70');
}

// Lupe: so sehen die Wasserteilchen im Becherglas aus
function teilchenLupe(g, z, P, schmelz, gas, T) {
  const mx = 18, my = 24, r = 14;
  P.linie(27, 34, 40, 44, 'rgba(200,230,240,0.35)');
  P.kreis(mx, my, r + 1, '#0a1216');
  P.ausschnitt(mx, my, r, () => {
    for (let i = 0; i < 16; i++) {
      const sx = mx - 7.5 + (i % 4) * 5, sy = my - 7.5 + Math.floor(i / 4) * 5;
      // fest: Gitterplätze, je wärmer, desto stärker schwingen die Teilchen
      const zittern = 0.3 + 0.5 * P.klemme((T + 12) / 112);
      const fest = [sx + Math.sin(z.t * 19 + i * 1.7) * zittern,
        sy + Math.cos(z.t * 23 + i * 2.3) * zittern];
      // flüssig: dicht gepackt, aber gegeneinander verschiebbar
      const flu = [sx + (P.zufall(i, 21) - 0.5) * 3 + Math.sin(z.t * 0.9 + i) * 2.2,
        sy + 2 + (P.zufall(i, 22) - 0.5) * 3 + Math.cos(z.t * 1.1 + i * 2) * 1.6];
      // gasförmig: frei und schnell im ganzen Raum
      const wx = 1.6 + P.zufall(i, 23) * 1.4, wy = 1.3 + P.zufall(i, 25) * 1.5;
      const frei = [mx + 9 * Math.sin(z.t * wx + P.zufall(i, 24) * 6),
        my + 9 * Math.sin(z.t * wy + P.zufall(i, 26) * 6)];
      // die Teilchen lösen sich nacheinander, nicht alle gleichzeitig
      const m = P.glatt((schmelz - P.zufall(i, 27) * 0.7) / 0.3);
      const d = P.glatt((gas - P.zufall(i, 28) * 0.7) / 0.3);
      const x = P.lerp(P.lerp(fest[0], flu[0], m), frei[0], d);
      const y = P.lerp(P.lerp(fest[1], flu[1], m), frei[1], d);
      P.rechteck(Math.round(x), Math.round(y), 2, 2, '#3fa9ff');
      P.pixel(Math.round(x), Math.round(y), '#c6e9ff');
    }
  });
  P.ring(mx, my, r + 0.5, 'rgba(210,225,232,0.85)');
  for (const p of z.phasen) {
    P.schrift(p.name, mx, 41, '#d8eef7', { mitte: true, alpha: z.einblend(p.id) });
  }
}
