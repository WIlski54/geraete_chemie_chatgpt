// Geräusche per Web Audio, ohne Klangdateien
export class Sound {
  constructor() { this.on = true; }
  unlock() { if (this.ctx) { this.ctx.resume?.(); return; } try { const A = window.AudioContext || window.webkitAudioContext; this.init(new A()); } catch { this.ctx = null; } }
  init(ctx) {
    this.ctx = ctx; const c = ctx.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 6; this.out = ctx.createGain(); this.out.gain.value = this.on ? 0.5 : 0; this.out.connect(c).connect(ctx.destination);
    const n = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = n.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } this.noise = n;
  }
  toggle() { this.on = !this.on; this.unlock(); if (this.ctx) this.out.gain.setTargetAtTime(this.on ? 0.5 : 0, this.ctx.currentTime, 0.05); return this.on; }
  env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  hiss(t, f0, f1, dur, vol, q = 0.8) { const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); this.env(g, t, dur * 0.3, vol, dur * 0.7); s.connect(f).connect(g).connect(this.out); s.start(t, Math.random()); s.stop(t + dur + 0.1); }
  note(t, f, dur, vol, type = 'sine', f1) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8); this.env(g, t, 0.008, vol, dur); o.connect(g).connect(this.out); o.start(t); o.stop(t + dur + 0.1); }
  go(fn) { if (this.ctx && this.on) try { fn(this.ctx.currentTime + 0.01); } catch { /* Ton ist nur Beiwerk */ } }
  open() { this.go((t) => { this.hiss(t, 240, 900, 1.2, 0.22); for (let i = 0; i < 11; i++) this.hiss(t + 1.05 + i * 0.135, 1500 + i * 90, 3800, 0.2, 0.1, 1.1); this.note(t + 3.0, 92, 0.35, 0.4, 'sine', 48); [523, 659, 784, 1047, 1319].forEach((f, i) => this.note(t + 2.5 + i * 0.16, f, 1.5, 0.06, 'triangle')); }); }
  close() { this.go((t) => { this.hiss(t + 1.9, 2600, 500, 1.3, 0.16); this.note(t + 3.3, 85, 0.3, 0.45, 'sine', 42); }); }
  rise(k) { this.go((t) => { this.hiss(t, 500, 1700, 0.28, 0.24, 1.4); this.note(t + 0.02, 260 + ((k * 137) % 300), 0.2, 0.2, 'triangle', 520 + ((k * 137) % 300)); }); }
  bubble() { this.go((t) => { for (let i = 0; i < 34; i++) { const f = 260 + Math.random() * 520; this.note(t + Math.random() * 3.6, f, 0.09, 0.07, 'sine', f * 1.9); } }); }
  pop(i) { this.go((t) => { this.note(t, i ? 240 : 320, 0.16, 0.6, 'sine', i ? 720 : 960); this.hiss(t, 900, 3200, 0.5, 0.26); [0, 4, 7, 12, 16].forEach((s, k) => this.note(t + 0.08 + k * 0.07, (i ? 587 : 698) * 2 ** (s / 12), 1.1, 0.12, 'triangle')); }); }
  page() { this.go((t) => { this.hiss(t, 700, 2600, 0.9, 0.2, 0.7); this.hiss(t + 0.75, 2400, 600, 0.6, 0.16, 0.8); this.note(t + 1.25, 110, 0.2, 0.2, 'sine', 62); }); }
  sink(i) { this.go((t) => { this.note(t, i ? 300 : 360, 0.5, 0.4, 'sine', 90); for (let k = 0; k < 9; k++) { const f = 300 + Math.random() * 500; this.note(t + 0.2 + Math.random() * 0.8, f, 0.1, 0.09, 'sine', f * 1.8); } }); }
  fly() { this.go((t) => { this.hiss(t, 180, 620, 1.9, 0.2, 0.9); [392, 494, 587].forEach((f, i) => this.note(t + 1.5 + i * 0.13, f, 1.1, 0.07, 'triangle')); }); }
  dive(on) { // gedämpftes Rauschen, solange man in der Zelle ist
    const c = this.ctx; if (!c || !!this.amb === !!on) return; if (!on) { const a = this.amb; this.amb = null; a.g.gain.setTargetAtTime(0.0001, c.currentTime, 0.4); a.s.stop(c.currentTime + 2.5); return; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = 300; l.frequency.value = 0.13; lg.gain.value = 110; l.connect(lg).connect(f.frequency); g.gain.value = 0.0001; g.gain.setTargetAtTime(0.15, c.currentTime, 0.9); s.connect(f).connect(g).connect(this.out); s.start(); l.start(); this.amb = { s, g };
  }
  tick() { this.go((t) => this.note(t, 880, 0.12, 0.26, 'triangle', 1175)); }
}
