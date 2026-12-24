// Wo die Geräte schweben (Titelseite) und wo sie stehen (Seite „Gefäße“). x nach rechts, z nach vorn, y nach oben.
export const S = 0.76; // Größe der Geräte auf der Buchseite
export const PLAN = {
  reagenzglas: { x: -7.1, z: -4.3, stand: 'klotz', schwebt: [-8.6, 4.6, -3.2], kiste: [-2.4, -0.7] },
  standzylinder: { x: -2.75, z: -4.3, schwebt: [-5.6, 5.4, -4.6], kiste: [-0.8, -0.9] },
  rundkolben: { x: 2.75, z: -4.3, stand: 'kork', schwebt: [5.4, 5.7, -4.4], kiste: [0.9, -0.9] },
  stehkolben: { x: 7.1, z: -4.3, schwebt: [8.8, 4.3, -3.0], kiste: [2.4, -0.7] },
  gestell: { x: -7.1, z: 1.7, schwebt: [-7.6, 2.3, 2.6], kiste: [-1.7, 1.0] },
  becherglas: { x: -2.75, z: 1.7, schwebt: [-5.2, 2.0, 0.2], kiste: [0.1, 0.9] },
  erlenmeyer: { x: 2.75, z: 1.7, schwebt: [5.0, 2.0, 0.4], kiste: [1.5, 1.0] },
  spitzkolben: { x: 7.1, z: 1.7, stand: 'korkhoch', schwebt: [8.0, 2.4, 2.6], kiste: [2.6, 0.9] },
};
export const BLATT = { dx: 1.42, dz: 2.15, s: 0.26, w: 6, h: 8 }; // Zeichenblatt neben dem Gerät
export const SCHILD = { dx: -0.72, dz: 1.75, w: 2.45, h: 0.78 };
