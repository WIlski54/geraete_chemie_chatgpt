// Zusätzliche Geräusche der Laborkiste, wie alle Klänge live im Browser erzeugt
import { Sound } from '../sound.js';
export class Klang extends Sound {
  kling(i = 0) { this.go((t) => { const f = [1568, 1760, 1976, 2093, 1319, 1397, 1661, 1865][i % 8]; if (i === 1) { this.note(t, 320, 0.09, 0.3, 'triangle', 210); this.hiss(t, 900, 500, 0.06, 0.18); return; } this.note(t, f, 0.9, 0.13); this.note(t, f * 2.76, 0.45, 0.05); this.note(t, f * 5.4, 0.16, 0.025); }); }
  deckel() { this.go((t) => { this.note(t, 190, 0.08, 0.4, 'triangle', 120); this.hiss(t, 2600, 900, 0.09, 0.3); this.hiss(t + 0.1, 500, 1500, 0.4, 0.16); }); }
  start(i) { this.go((t) => { this.hiss(t, 380, 1900, 0.5, 0.17, 1.1); this.note(t + 0.05, 330 * 2 ** (i / 12 * 2), 0.35, 0.1, 'triangle', 495 * 2 ** (i / 12 * 2)); }); }
  schnitt() { this.go((t) => { this.hiss(t, 700, 5200, 1.5, 0.14, 2.2); [659, 988, 1319].forEach((f, i) => this.note(t + i * 0.42, f, 1.3, 0.07, 'triangle')); }); }
  stift(d = 1) { this.go((t) => { for (let x = 0; x < d; x += 0.13) this.hiss(t + x, 2900 + Math.random() * 900, 4200, 0.12, 0.11, 1.6); }); }
  wasser() { this.go((t) => { for (let i = 0; i < 13; i++) this.hiss(t + 0.5 + i * 0.42, 320, 1100, 0.44, 0.16, 0.9); for (let i = 0; i < 42; i++) { const f = 500 + Math.random() * 900; this.note(t + 1.4 + Math.random() * 4.4, f, 0.07, 0.05, 'sine', f * 1.7); } }); }
  erfolg() { this.go((t) => [523, 659, 784, 1047].forEach((f, i) => this.note(t + i * 0.1, f, 0.9, 0.12, 'triangle'))); }
}
