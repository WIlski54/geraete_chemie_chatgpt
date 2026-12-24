// Wo die Geräte über der Titelseite schweben (FLUG) und wo sie auf ihrer Seite stehen (PLAN). x nach rechts, z nach vorn, y nach oben.
import { SEITEN } from './texte.de.js';
export const S = 0.76; // Größe der Geräte auf der Buchseite
export const FLUG = { // Platz über der Titelseite [x, y, z] und Loch in der Kiste [x, z]; Reihenfolge wie beim Abflug
  reagenzglas: [[3.7, 7.4, -4.7], [0, -1.2]], becherglas: [[-5.0, 1.7, 0.7], [-1.5, 0.9]], messzylinder: [[-7.2, 5.7, -3.4], [-2, -1.2]], erlenmeyer: [[5.0, 1.7, 0.7], [1.5, 0.9]], gestell: [[-7.8, 1.8, 2.6], [-2.5, 0.9]], gasbrenner: [[7.5, 1.7, 1.8], [2.5, 0.9]], trichter: [[-2.3, 8.3, -4.8], [-1, -1.2]],
  spritzflasche: [[9.7, 3.0, -0.9], [2.9, -1.2]], dreifuss: [[-9.7, 4.0, -1.0], [-2.9, -1.2]], schutzbrille: [[0.8, 9.0, -4.6], [0.5, 0.9]], rundkolben: [[-4.8, 6.8, -4.4], [-0.5, 0.9]], reibschale: [[8.4, 6.5, -3.2], [2, -1.2]], thermometer: [[5.7, 6.2, -4.2], [1, -1.2]],
};
const X = [-7.1, -2.75, 2.75, 7.1], Z = [-4.3, 1.7]; // acht Plätze: hinten 0 bis 3, vorn 4 bis 7
// g: Größe, dz: weiter hinten, y: Höhe über der Seite, stand: Halter [Art, Maße …], feld: gedruckter Rahmen [halbe Breite, halbe Tiefe], r: Radius des gedruckten Kreises
const wo = (platz, o = {}) => ({ x: X[platz % 4], z: Z[platz >> 2], g: 1, dz: 0, y: 0, ...o });
export const PLAN = {
  reagenzglas: wo(0, { stand: ['klotz', 0.36], y: 0.06 }), standzylinder: wo(1), rundkolben: wo(2, { stand: ['kork'], y: 0.13 }), stehkolben: wo(3), gestell: wo(4, { feld: [2.22, 0.88] }), becherglas: wo(5), erlenmeyer: wo(6), spitzkolben: wo(7, { stand: ['korkhoch'], y: 0.12 }),
  messzylinder: wo(0), pipette: wo(1, { stand: ['klotz', 0.25], y: 0.06 }), buerette: wo(2, { stand: ['stativ', [[0.5, 3.4, 0.24]]], y: 0.3 }), kolbenprober: wo(3), thermometer: wo(5, { stand: ['stativ', [[0, 2.5, 0.42]]], y: 0.2, g: 0.9 }), spritzflasche: wo(4, { g: 0.92, r: 1.05 }), tropftrichter: wo(6, { x: 4.25, stand: ['stativ', [[0, 4.16, 0.5]]], y: 0.3, g: 0.94 }),
  gasbrenner: wo(0), dreifuss: wo(1), mineralfasernetz: wo(2, { stand: ['leiste', 1.6, 0.2] }), tondreieck: wo(3, { stand: ['leiste', 2.2, 0.44, 0.24], y: 0.12 }), porzellantiegel: wo(4, { g: 0.84, dz: -0.15 }), tiegelzange: wo(5, { stand: ['gabel', [[-1.25, 0.5]]] }), abdampfschale: wo(6, { g: 0.78, dz: -0.35 }), reagenzglasklammer: wo(7, { stand: ['leiste', 1.1, 0.54] }),
  stativplatte: wo(4, { feld: [2.15, 1.3], dz: -0.25 }), stativstange: wo(0, { stand: ['klotz', 0.15], y: 0.06 }), stativmuffe: wo(1, { stand: ['leiste', 1.5, 0.36] }), stativklammer: wo(5, { stand: ['gabel', [[1.7, 1.29]]] }), stativring: wo(6, { stand: ['gabel', [[-1.7, 1.19]]] }), gummistopfen: wo(7, { feld: [2.2, 1.0] }), urohr: wo(2, { x: 4.92, stand: ['stativ', [[-1.25, 3.0, 0.5], [1.25, 3.0, 0.5]]], y: 0.2 }),
  trichter: wo(0, { r: 1.1, stand: ['stativ', [[0, 3.95, 0.92]]], y: 0.25 }), filternutsche: wo(1, { stand: ['stativ', [[0, 1.88, 1.0]]], y: 0.6, g: 0.92 }), saugflasche: wo(4, { r: 1.6 }), wasserstrahlpumpe: wo(2, { r: 0.9, stand: ['stativ', [[0, 2.1, 0.24]]], y: 0.2 }), gaswaschflasche: wo(5, { g: 0.88 }), wanne: wo(6, { g: 0.76, dz: -0.55 }), liebigkuehler: wo(7, { stand: ['gabel', [[-0.7, 0.74], [0.3, 0.74]]], y: 0.12 }), schlangenkuehler: wo(3, { r: 0.9, stand: ['stativ', [[0, 2.6, 0.68]]], y: 0.25 }),
  schutzbrille: wo(4, { feld: [2.2, 1.35], dz: 0.2 }), spatel: wo(0, { stand: ['leiste', 2.4, 0.18] }), reibschale: wo(5, { g: 0.9, dz: -0.35, feld: [2.15, 1.35] }), uhrglas: wo(6, { g: 0.84, dz: -0.35 }), buerste: wo(1, { stand: ['stativ', [[0, 3.5, 0.12]]], y: 0.15 }), saeurekappenflasche: wo(2), verbrennungsloeffel: wo(3, { stand: ['stativ', [[0.62, 3.5, 0.14]]], y: 0.15 }), porzellanschiffchen: wo(7, { feld: [2.2, 0.78] }),
};
export const SEITE = Object.fromEntries(SEITEN.flatMap((s, i) => (s.ids || []).map((id) => [id, i])));
export const BLATT = { dx: 1.42, dz: 2.15, s: 0.26, w: 6, h: 8 }; // Zeichenblatt neben dem Gerät
export const SCHILD = { dx: -0.72, dz: 1.75, w: 2.45, h: 0.78 };
