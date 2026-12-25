// Die Reise: Kamera fliegt von Station zu Station durch eine Zelle.
import { V, clamp, lerp, smooth } from './kit.js';
import { TOUR } from './info.de.js';

// look: Blickpunkt in Zellkoordinaten, az/el: Richtung zur Kamera, d: Abstand
const SHOTS = {
  tier: [
    { look: [0.98, 0.78, 4.7], az: 0.32, el: 0.4, d: 3.5 },
    { look: [2.05, 0.72, 1.7], az: -0.28, el: 0.92, d: 3.3 },
    { look: [0.8, 1.15, -1.6], az: 0.12, el: 0.34, d: 4.3 },
    { look: [-0.9, 1.0, 0.6], az: 0.1, el: 0.36, d: 2.7 },
    { look: [-1.95, 0.65, 1.7], az: 0.22, el: 0.72, d: 3.6 },
    { look: [-0.15, 1.05, 2.9], az: 1.22, el: 0.36, d: 3.3, follow: true },
  ],
  pflanze: [
    { look: [-0.4, 0.75, 4.85], az: -0.3, el: 0.38, d: 3.6 },
    { look: [1.3, 0.75, 3.38], az: 0.12, el: 0.86, d: 3.7 },
    { look: [-2.72, 0.6, 0.75], az: 0.75, el: 0.95, d: 2.6 },
    { look: [0.35, 1.0, -0.5], az: 0.05, el: 0.5, d: 6.0 },
    { look: [-2.0, 0.8, 3.0], az: 0.4, el: 0.56, d: 3.1 },
  ],
};
export class Tour {
  constructor(world) { this.w = world; this.on = false; this.cell = null; this.i = 0; this.k = 1; this.dur = 1; this.J = 0; this.fp = V(); this.fl = V(); this.tp = V(); this.tl = V(); this.fit = 1; this.off = { az: 0, el: 0, zo: 0, vaz: 0, vel: 0 }; }
  get stops() { return TOUR[this.cell]; }
  #from(pos, look) { this.fp.copy(pos); this.fl.copy(look); this.k = 0; Object.assign(this.off, { az: 0, el: 0, zo: 0, vaz: 0, vel: 0 }); }
  go(cell, i, pos, look) { const enter = !this.on || cell !== this.cell; this.#from(pos, look); this.cell = cell; this.i = i; this.on = true; this.#aim(0); const d = pos.distanceTo(this.tp); this.dur = enter ? 4.2 : clamp(1.5 + d * 0.28, 2, 3.8); this.lift = enter ? 1.5 : 0.7 + d * 0.16; }
  stop(pos, look) { if (!this.on) return; this.#from(pos, look); this.on = false; this.dur = 2.6; this.lift = 1; }
  #aim(t) { // Kamerapunkt der aktuellen Station in Weltkoordinaten
    const s = SHOTS[this.cell][this.i], o = this.w.cells[this.cell].position, q = this.off, az = s.az + q.az + Math.sin(t * 0.23) * 0.07, el = clamp(s.el + q.el + Math.sin(t * 0.31) * 0.025, 0.12, 1.35), d = s.d * this.fit * Math.exp(q.zo);
    this.tl.set(...s.look); if (s.follow) { this.tl.x = lerp(this.tl.x, this.w.kin.x, 0.75); this.tl.z = lerp(this.tl.z, this.w.kin.z, 0.75); } this.tl.add(o); this.tp.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(d).add(this.tl);
  }
  // pos und look kommen als Ansicht des ganzen Buchs herein und gehen als fertige Kameraeinstellung hinaus
  apply(t, dt, pos, look, calm) {
    this.k = clamp(this.k + dt / (this.dur * (calm ? 0.7 : 1))); const want = this.on ? (this.k > 0.38 || this.J > 0.5 ? 1 : 0) : (this.k > 0.12 ? 0 : 1); this.J = clamp(this.J + Math.sign(want - this.J) * dt / 1.25);
    if (!this.on && this.k >= 1) return; if (this.on) { const q = this.off, f = Math.exp(-dt * 5); q.az = clamp(q.az + q.vaz, -0.9, 0.9); q.el = clamp(q.el + q.vel, -0.3, 0.5); q.zo = clamp(q.zo, -0.45, 0.35); q.vaz *= f; q.vel *= f; this.#aim(t); } else { this.tp.copy(pos); this.tl.copy(look); }
    const k = smooth(this.k), kl = smooth(Math.min(1, this.k * 1.2)); pos.lerpVectors(this.fp, this.tp, k); pos.y += Math.sin(Math.PI * k) * this.lift; look.lerpVectors(this.fl, this.tl, kl);
  }
}
export { SHOTS };
