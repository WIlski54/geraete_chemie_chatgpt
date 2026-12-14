// wasserkreislauf.js – Der Wasserkreislauf: Meer, Wolke, Berg, Fluss
// Raster 100 × 125 Punkte, alle Maße in Rasterpunkten, Seitenansicht

const SZENE = {
  titel: 'Der Wasserkreislauf',
  datei: 'wasserkreislauf.js',
  signatur: '@chemie.gsm',
  raster: { spalten: 100, zeilen: 125 },
  schleife: true,
  uebergang: 1.6,
  phasen: [
    { id: 'verdunsten',   name: 'verdunsten',   dauer: 8,
      notiz: 'Die Sonne erwärmt das Meer – Wasser verdunstet.' },
    { id: 'kondensieren', name: 'kondensieren', dauer: 7,
      notiz: 'Oben ist es kalt: Dampf kondensiert zu Wolken.' },
    { id: 'niederschlag', name: 'niederschlag', dauer: 8,
      notiz: 'Die Tröpfchen werden schwer und fallen als Regen.' },
    { id: 'abfliessen',   name: 'abfließen',    dauer: 8,
      notiz: 'Flüsse und Grundwasser bringen es zurück ins Meer.' },
  ],

  zeichne(g, z, P) {
    // erste und letzte Phase nur mit festen Werten – so schließt die Schleife sauber
    const sonne = z.mix({ verdunsten: 1, kondensieren: 0.85,
      niederschlag: 0.3, abfliessen: 0.9 });
    const dampf = z.mix({ verdunsten: 1, kondensieren: 0.75,
      niederschlag: 0.2, abfliessen: 0.55 });
    // die Wolke entsteht über dem Meer, der Wind treibt sie zum Berg
    const wolkeX = z.mix({ verdunsten: 80, kondensieren: p => 80 - 6 * p,
      niederschlag: p => P.lerp(74, 28, P.glatt(p / 0.4)), abfliessen: 28 });
    const wolkeGr = z.mix({ verdunsten: 0,
      kondensieren: p => 0.1 + 0.9 * P.glatt(p / 0.8),
      niederschlag: p => 1 - 0.75 * P.glatt((p - 0.5) / 0.5), abfliessen: 0 });
    const regenMenge = z.mix({ kondensieren: 0, abfliessen: 0,
      niederschlag: p => P.glatt((p - 0.3) / 0.15) * (1 - P.glatt((p - 0.85) / 0.15)) });
    const flussMenge = z.mix({ verdunsten: 0.3, abfliessen: 1,
      niederschlag: p => 0.3 + 0.7 * P.glatt((p - 0.45) / 0.55) });
    const sickern = z.mix({ verdunsten: 0, abfliessen: 1,
      niederschlag: p => P.glatt((p - 0.45) / 0.4) });

    himmel(g, z, P, sonne);
    meer(g, z, P, sonne);
    land(g, z, P);
    grundwasser(g, z, P, sickern);
    fluss(g, z, P, flussMenge);
    const dampfZahl = dampfSteigt(g, z, P, dampf, wolkeGr);
    wolke(g, z, P, wolkeX, wolkeGr);
    const regenZahl = regen(g, z, P, wolkeX, regenMenge);
    teilchenLupe(g, z, P, wolkeX);

    const luft = z.mix({ verdunsten: 24, kondensieren: 22,
      niederschlag: 16, abfliessen: 20 });
    const feuchte = z.mix({ verdunsten: 60, kondensieren: p => 60 + 30 * p,
      niederschlag: 97, abfliessen: 72 });
    return { luft, feuchte, dampfZahl, regenZahl };
  },

  hud(z, w) {
    const zahl = w.regenZahl > 0 ? `regen ${w.regenZahl}` : `dampf ${w.dampfZahl}`;
    return [z.phase.name, `luft ${Math.round(w.luft)}°C`,
      `feuchte ${Math.round(w.feuchte)}%`, zahl];
  },
};

const MEER = 76;   // Zeile der Meeresoberfläche
// Oberkante von Berg, Hang und Meeresgrund an Spalte x
function boden(x) {
  if (x <= 24) return 40 + (24 - x) * 0.92 + Math.sin(x * 0.8) * 0.6;
  if (x <= 54) return 40 + (x - 24) * 1.2 + Math.sin(x * 0.7) * 0.5;
  return 76 + (x - 54) * 0.55;   // unter Wasser fällt der Meeresgrund ab
}

// @verdunsten – die Sonne erwärmt das Meer, Wasser wird zu Dampf
function himmel(g, z, P, sonne) {
  const oben = z.farbe({ verdunsten: '#10243a', niederschlag: '#151b21',
    abfliessen: '#112539' });
  const unten = z.farbe({ verdunsten: '#2c5573', niederschlag: '#2c363e',
    abfliessen: '#2a516c' });
  g.fillStyle = P.verlauf(0, 0, 0, MEER, [[0, oben], [1, unten]]);
  g.fillRect(0, 0, 100, MEER + 1);
  // Sonne rechts oben, ihre Strahlen fallen aufs Meer
  P.leuchten(84, 20, 26, '#ffcf70', 0.55 * sonne);
  P.strahl(84, 20, 72, MEER, 6, 30, '#ffd98a', 0.12 * sonne);
  P.strahl(84, 20, 94, MEER, 4, 18, '#ffd98a', 0.08 * sonne);
  P.kreis(84, 20, 4.6, P.mischFarbe('#8a7a5a', '#fff1bf', sonne));
  P.kreis(83, 19, 2.4, P.mitAlpha('#ffffff', 0.8 * sonne));
}

function meer(g, z, P, sonne) {
  const tief = P.verlauf(0, MEER, 0, 105, [[0, '#1f6c9a'], [1, '#081a2c']]);
  for (let x = 50; x < 100; x++) {
    const welle = Math.round(MEER + 0.6 * z.schwingen(3.1, x * 0.11)
      + 0.4 * z.schwingen(2.1, x * 0.29));
    P.rechteck(x, welle, 1, Math.ceil(boden(x)) - welle + 1, tief);
    P.pixel(x, welle, 'rgba(170,225,250,0.75)');
    // die Sonne spiegelt sich: Glitzern unter der Sonne
    if (Math.abs(x - 84) < 9 && sonne > 0.4) {
      P.funkeln(x, welle + (x % 3), z.t, x, '#fff3c8');
    }
  }
}

// aus Wasser wird unsichtbarer Wasserdampf – hier als blasse Punkte gezeigt
function dampfSteigt(g, z, P, menge, wolkeGr) {
  return P.schwarm(50, (i, a, b, c) => {
    const da = P.glatt((menge - c) / 0.12);   // Menge folgt der Phase
    if (da <= 0) return false;
    const s = (z.takt(4 + b * 2.5) + a) % 1;   // 0 = Meer, 1 = oben
    const x = 57 + a * 40 - s * (6 + 6 * wolkeGr) + z.schwingen(3, i * 0.37) * 1.2;
    const y = MEER - 1 - s * 42;
    const alpha = 0.85 * Math.sin(Math.PI * s) * da;
    P.pixel(x, y, `rgba(175,225,255,${alpha.toFixed(3)})`);
    return alpha > 0.25;
  });
}

// @kondensieren – oben ist die Luft kalt: aus Dampf werden winzige Tröpfchen
function wolke(g, z, P, x, groesse) {
  if (groesse < 0.03) return;
  const farbe = z.farbe({ kondensieren: '#cfdbe3', niederschlag: '#7d8a94' });
  const licht = z.farbe({ kondensieren: '#f2f7fa', niederschlag: '#a9b4bc' });
  const teile = [[0, 0, 6], [-6, 1.5, 4.6], [6.5, 1, 5], [-11, 3, 3.2],
    [11.5, 3, 3.4], [-2.5, -3.5, 4.6], [3, -2.5, 4.2]];
  const breit = 0.6 + 0.4 * groesse, y = 33 + z.schwingen(7.75) * 0.5;
  teile.forEach(([dx, dy, r], k) => {
    // die Teile wachsen nacheinander – die Wolke quillt auf
    const wachs = P.klemme(groesse * 1.5 - P.zufall(k, 31) * 0.5);
    if (wachs <= 0) return;
    const rr = r * wachs * (1 + 0.05 * z.schwingen(5.2, k * 0.21));
    P.kreis(x + dx * breit, y + dy, rr, farbe);
    P.kreis(x + dx * breit - rr * 0.25, y + dy - rr * 0.3, rr * 0.7, licht);
  });
  const unten = P.mitAlpha('#4f5b64', groesse);
  P.rechteck(x - 14 * breit, y + 4, 28 * breit, 1, unten);   // flache Unterseite
  // viele kleine Wassertröpfchen glitzern in der Wolke
  for (let i = 0; i < 10 * groesse; i++) {
    const gx = x + (P.zufall(i, 33) - 0.5) * 22 * breit, gy = y - 3 + P.zufall(i, 34) * 6;
    P.funkeln(gx, gy, z.t, i + 60, '#e9fbff');
  }
}

// @niederschlag – die Tröpfchen fließen zusammen, werden schwer und fallen
function regen(g, z, P, x, menge) {
  return P.schwarm(70, (i, a, b, c) => {
    if (c > menge) return false;
    const rx = Math.round(x - 13 + a * 26);
    const oben = 38, unten = Math.min(boden(rx), MEER);
    const s = (z.takt(0.9 + b * 0.5) + a * 13.7) % 1;
    const y = oben + s * (unten - oben);
    const schnee = unten < 47;   // am kalten Gipfel fällt Schnee statt Regen
    if (schnee) P.pixel(rx + z.schwingen(1.5, i * 0.3), y, '#f5faff');
    else P.rechteck(rx, Math.round(y), 1, 2, 'rgba(150,205,255,0.9)');
    if (s > 0.9 && !schnee) P.pixel(rx + (i % 2 ? 1 : -1), unten - 1, '#c8ebff');
    return true;
  });
}

function land(g, z, P) {
  for (let x = 0; x < 100; x++) {
    const oben = Math.round(boden(x));
    const erde = P.verlauf(0, 40, 0, 125, [[0, '#5a4630'], [1, '#17120d']]);
    P.rechteck(x, oben, 1, 125 - oben, erde);
    if (x > 56) { P.pixel(x, oben, '#8a7a52'); continue; }   // Sand am Meeresgrund
    // oben am Berg: Fels und Schnee, weiter unten Wiese
    for (let y = oben; y < 52; y++) {
      const fleck = P.rauschen(x * 0.4, y * 0.4) * 4;
      P.pixel(x, y, y < 44 + fleck ? '#dfe8ee' : '#6d706b');
    }
    if (oben >= 52) P.pixel(x, oben, '#4f8a3c');
    if (oben >= 52) P.pixel(x, oben + 1, '#355f2a');
  }
  P.rechteck(54, MEER, 3, 1, '#c8b27a');   // Strand
  // Steinchen im Boden
  for (let i = 0; i < 70; i++) {
    const x = P.zufall(i, 41) * 60, y = boden(x) + 3 + P.zufall(i, 42) * 40;
    P.pixel(x, y, 'rgba(120,100,80,0.5)');
  }
  [[6, 2.6], [38, 2.4], [45, 2.8]].forEach(([x, r], k) => baum(P, z, x, boden(x), r, k));
}

function baum(P, z, x, y, r, k) {
  const wind = z.schwingen(3.9, k * 0.3) * 0.4;
  P.rechteck(x, y - r - 1, 1, r + 1, '#5a3d24');
  P.kreis(x + 0.5 + wind, y - r - 2, r, '#2f6b33');
  P.kreis(x + wind, y - r - 2.6, r * 0.55, '#4f9a45');
}

// @abfliessen – Bäche und Flüsse sammeln das Wasser, ein Teil versickert
function fluss(g, z, P, menge) {
  const breite = 1.2 + menge * 1.2;
  for (let x = 31; x < 55; x++)
    P.linie(x, boden(x) - 0.5, x + 1, boden(x + 1) - 0.5, '#3a9be0', breite);
  P.schwarm(18, (i, a, b, c) => {   // helle Wellen fließen den Hang hinab
    if (c > 0.25 + menge * 0.75) return false;
    const s = (z.takt(2.6 + b) + a) % 1, x = 31 + s * 24;
    P.pixel(x, boden(x) - 1, 'rgba(210,245,255,0.95)');
    return true;
  });
  P.kreis(31, boden(31) - 0.5, 1 + menge * 0.6, '#5fb0e6');   // Quelle
}

// Grundwasser: eine nasse Schicht im Boden, sie fließt langsam ins Meer
function grundwasserOben(x) { return 90 - x * 0.16; }
function grundwasser(g, z, P, sickern) {
  const nass = `rgba(40,110,170,${(0.45 + 0.25 * sickern).toFixed(3)})`;
  for (let x = 0; x < 62; x++) {
    const o = grundwasserOben(x);
    for (let y = Math.ceil(o); y < o + 4; y++) if (y > boden(x) + 1) P.pixel(x, y, nass);
  }
  P.schwarm(24, (i, a, b) => {   // das Grundwasser fließt Richtung Meer
    const s = (z.takt(7.75) + a) % 1, x = s * 62, y = grundwasserOben(x) + 0.5 + b * 3;
    if (y <= boden(x) + 1) return false;
    P.pixel(x, y, 'rgba(140,210,255,0.8)');
    return true;
  });
  P.schrift('GRUNDWASSER', 3, 97, 'rgba(120,180,225,0.55)');
  P.schwarm(30, (i, a, b, c) => {   // Regenwasser versickert nach unten
    if (c > sickern) return false;
    const x = 6 + a * 44, s = (z.takt(2.2 + b) + a * 5.1) % 1;
    const y = P.lerp(boden(x) + 2, grundwasserOben(x), s);
    P.pixel(x, y, `rgba(120,190,240,${(0.8 * Math.sin(Math.PI * s)).toFixed(3)})`);
    return true;
  });
}

// Lupe: so sehen die Wasserteilchen dort aus, wo die Linie hinzeigt
function teilchenLupe(g, z, P, wolkeX) {
  const mx = 13, my = 13, r = 10;
  const gas = z.mix({ verdunsten: 0.45, niederschlag: 0, abfliessen: 0,
    kondensieren: p => 1 - P.glatt((p - 0.15) / 0.55) });
  const tropf = z.mix({ verdunsten: 0, niederschlag: 1, abfliessen: 0,
    kondensieren: p => P.glatt((p - 0.15) / 0.55) });
  const fallen = z.mix({ verdunsten: 0, niederschlag: 1, abfliessen: 0 });
  const zx = z.mix({ verdunsten: 72, kondensieren: wolkeX,
    niederschlag: 30, abfliessen: 44 });
  const zy = z.mix({ verdunsten: 74, kondensieren: 34,
    niederschlag: 52, abfliessen: 66 });
  const d = Math.hypot(zx - mx, zy - my) || 1;
  const rand = [mx + (zx - mx) / d * (r + 1), my + (zy - my) / d * (r + 1)];
  P.linie(rand[0], rand[1], zx, zy, 'rgba(200,230,240,0.3)');
  P.kreis(zx, zy, 1.2, 'rgba(230,245,250,0.6)');
  P.kreis(mx, my, r + 1, '#0a1216');
  // Form eines Tröpfchens aus fünf Teilchen
  const tropfen = [[-1, -1], [1, -1], [-2, 1], [0, 1], [2, 1]];
  P.ausschnitt(mx, my, r, () => {
    for (let i = 0; i < 15; i++) {
      // flüssig: dicht beieinander, sie gleiten aneinander vorbei
      const flu = [mx - 8 + (i % 5) * 4 + z.schwingen(2.6, i * 0.31) * 1.2,
        my + 1 + Math.floor(i / 5) * 3.2 + z.schwingen(3.1, i * 0.17) * 0.8];
      // gasförmig: einzeln, weit auseinander, schnell
      const frei = [mx + 8 * z.schwingen(1.8 + P.zufall(i, 23), P.zufall(i, 24)),
        my - 2 + 7 * z.schwingen(1.4 + P.zufall(i, 25), P.zufall(i, 26))];
      // Tröpfchen: kleine Grüppchen, beim Regen fallen sie nach unten
      const gruppe = i % 3, [ox, oy] = tropfen[Math.floor(i / 3)];
      const fall = fallen * (((z.takt(1.6) + gruppe / 3) % 1) * 24 - 12);
      const tro = [mx - 6 + gruppe * 6 + ox, my - 3 + (gruppe % 2) * 5 + oy + fall];
      const mg = P.glatt((gas - P.zufall(i, 27) * 0.7) / 0.3), mt = P.glatt(tropf);
      const x = P.lerp(P.lerp(flu[0], frei[0], mg), tro[0], mt);
      const y = P.lerp(P.lerp(flu[1], frei[1], mg), tro[1], mt);
      P.rechteck(Math.round(x), Math.round(y), 2, 2, '#3fa9ff');
      P.pixel(Math.round(x), Math.round(y), '#c6e9ff');
    }
  });
  P.ring(mx, my, r + 0.5, 'rgba(210,225,232,0.85)');
  const schild = { verdunsten: 'WASSER→DAMPF', kondensieren: 'TRÖPFCHEN',
    niederschlag: 'TROPFEN', abfliessen: 'FLÜSSIG' };
  z.phasen.forEach(p => P.schrift(schild[p.id], mx + r + 3, my - 2, '#d8eef7',
    { alpha: z.einblend(p.id) }));
}
