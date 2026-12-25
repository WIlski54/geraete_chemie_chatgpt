/* ===== 3D-Grundlage: ein gemeinsamer WebGL-Renderer, beliebig viele Bühnen ===== */
const Drei = (() => {
  const T = window.THREE;
  let R = null, tot = false, umgebung = null, gw = 2, gh = 2, raf = 0, alt = 0;
  const alle = new Set();
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAX_DPR = 2;

  function starten() {
    if (R) return true;
    if (tot || !T) return false;
    try { R = new T.WebGLRenderer({ antialias: true, alpha: false }); }
    catch (e) { tot = true; return false; }
    R.setPixelRatio(1);
    R.toneMapping = T.ACESFilmicToneMapping;
    R.toneMappingExposure = .86;
    R.shadowMap.enabled = true;
    R.shadowMap.type = T.PCFSoftShadowMap;
    R.localClippingEnabled = true;
    R.setScissorTest(true);
    R.domElement.addEventListener('webglcontextlost', e => e.preventDefault());
    R.domElement.addEventListener('webglcontextrestored', () => { umgebung = null; baueUmgebung(); alle.forEach(b => { b.szene.environment = umgebung; b.male(); }); });
    baueUmgebung();
    return true;
  }
  /* kleine Studio-Umgebung, damit Metall glänzt */
  function baueUmgebung() {
    const s = new T.Scene(), geo = new T.BoxGeometry(1, 1, 1);
    const raum = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0x8d99a6, side: T.BackSide }));
    raum.scale.set(22, 14, 22); s.add(raum);
    const platte = (x, y, z, a, b, c, i, f) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial()); m.material.color.set(f || 0xffffff).multiplyScalar(i); m.position.set(x, y, z); m.scale.set(a, b, c); s.add(m); };
    platte(0, 6.8, 0, 12, .2, 7, 7); platte(-10.8, 2, 3, .2, 7, 6, 5); platte(10.8, 1, -3, .2, 8, 3, 6);
    platte(0, 1, 10.8, 5, 6, .2, 3.4); platte(4, -1, -10.8, 8, 3, .2, 2.4, 0xbfe0ff); platte(0, -6.9, 0, 21, .2, 21, .25);
    const p = new T.PMREMGenerator(R);
    umgebung = p.fromScene(s, .03).texture; p.dispose();
  }
  const verlaufCache = {};
  function verlauf(oben, unten) {
    const k = oben + unten; if (verlaufCache[k]) return verlaufCache[k];
    const c = document.createElement('canvas'); c.width = 4; c.height = 256;
    const g = c.getContext('2d'), v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, oben); v.addColorStop(1, unten);
    g.fillStyle = v; g.fillRect(0, 0, 4, 256);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return verlaufCache[k] = t;
  }
  const GRUND = { hell: ['#f4f8fc', '#cddbe8'], dunkel: ['#0a1420', '#22384e'], labor: ['#16242f', '#2c4152'] };

  function licht(szene, grund) {
    const hell = grund === 'hell';
    szene.background = verlauf(...(GRUND[grund] || GRUND.hell));
    szene.environment = umgebung;
    const hemi = new T.HemisphereLight(0xffffff, hell ? 0xa9b6c4 : 0x24303c, hell ? .32 : .1); szene.add(hemi);
    const d = new T.DirectionalLight(0xfff4e2, hell ? 1.7 : .55); d.position.set(-14, 30, 20); d.castShadow = true;
    d.shadow.mapSize.set(1024, 1024); d.shadow.bias = -.0008; d.shadow.normalBias = .05; d.shadow.radius = 5;
    const c = d.shadow.camera; c.left = -26; c.right = 26; c.top = 26; c.bottom = -26; c.near = 1; c.far = 90;
    szene.add(d);
    return { hemi, d };
  }

  function rendern(szene, kamera, w, h, ctx) {
    if (w > gw || h > gh) { gw = Math.max(gw, w); gh = Math.max(gh, h); R.setSize(gw, gh, false); }
    R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h);
    R.render(szene, kamera);
    ctx.drawImage(R.domElement, 0, gh - h, w, h, 0, 0, w, h);
  }

  class Buehne {
    constructor(o) {
      this.o = o = Object.assign({ grund: 'hell', ziel: [0, 7, 0], sichtH: 20, sichtB: 14, theta: .35, phi: 1.28, phiMin: .3, phiMax: 1.52, fov: 28, verh: 1.35, titel: '3D-Modell', knoepfe: true }, o);
      this.ok = starten();
      this.leinwand = document.createElement('canvas');
      this.leinwand.setAttribute('role', 'img'); this.leinwand.setAttribute('aria-label', o.titel);
      this.ebene = h('div', { class: 'b3-ebene' });
      this.rahmen = h('div', { class: 'b3-rahmen ' + (o.grund === 'hell' ? 'hell' : 'dunkel'), style: `aspect-ratio:${o.verh}` }, this.leinwand, this.ebene);
      this.leiste = h('div', { class: 'b3-leiste' });
      this.el = h('div', { class: 'b3' }, this.rahmen, o.knoepfe ? this.leiste : null);
      this.lauf = []; this.tweens = []; this.punkte = []; this.klick = []; this.dauer = false; this.zeit = 0;
      this.schmutzig = true; this.sichtbar = false; this.war = false;
      this.start = { theta: o.theta, phi: o.phi, zoom: 1 };
      this.soll = { theta: o.theta, phi: o.phi, zoom: 1, z: o.ziel.slice() };
      this.szene = new T.Scene(); this.licht = licht(this.szene, o.grund);
      this.kamera = new T.PerspectiveCamera(o.fov, 1, .5, 400);
      this.ist = { theta: o.theta, phi: o.phi, zoom: 1, z: new T.Vector3(...o.ziel) };
      if (!this.ok) { this.ebene.hidden = true; this.rahmen.append(h('p', { class: 'b3-aus' }, 'Dieses Gerät kann das 3D-Modell nicht zeigen. Du kannst alle Aufgaben trotzdem mit den Knöpfen lösen.')); return; }
      this.ctx = this.leinwand.getContext('2d');
      if (!o.fest) this._zeiger(); else this.leinwand.style.cursor = 'default';
      if (o.knoepfe) this._knoepfe();
      this.ro = new ResizeObserver(() => this._groesse()); this.ro.observe(this.rahmen);
      this.io = new IntersectionObserver(e => { this.sichtbar = e[e.length - 1].isIntersecting; if (this.sichtbar) this.male(); }, { rootMargin: '80px' }); this.io.observe(this.rahmen);
      alle.add(this);
    }
    _groesse() {
      const r = this.rahmen.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const w = Math.max(2, Math.round(r.width * d)), hh = Math.max(2, Math.round(r.height * d));
      if (this.leinwand.width !== w || this.leinwand.height !== hh) { this.leinwand.width = w; this.leinwand.height = hh; }
      this.w = r.width; this.h = r.height; this.male(true);
    }
    _knopf(t, label, fn) { const b = h('button', { class: 'b3-k', 'aria-label': label, title: label, onclick: fn }, t); this.leiste.append(b); return b; }
    _knoepfe() {
      this._knopf('⟲', 'Nach links drehen', () => this.dreh(-.45, 0)); this._knopf('⟳', 'Nach rechts drehen', () => this.dreh(.45, 0));
      this._knopf('▲', 'Mehr von oben ansehen', () => this.dreh(0, -.22)); this._knopf('▼', 'Mehr von der Seite ansehen', () => this.dreh(0, .22));
      this._knopf('＋', 'Größer', () => this.zoom(.82)); this._knopf('－', 'Kleiner', () => this.zoom(1.22));
      this.grossK = this._knopf('⛶', 'Groß anzeigen', () => this.gross());
    }
    zusatz(text, fn, klasse) { const b = h('button', { class: 'b3-k breit ' + (klasse || ''), onclick: fn }, text); this.leiste.append(b); return b; }
    gross() {
      const an = this.el.classList.toggle('gross'); this.grossK.textContent = an ? '✕' : '⛶'; this.grossK.setAttribute('aria-label', an ? 'Verkleinern' : 'Groß anzeigen');
      document.body.classList.toggle('b3-sperre', an);
      if (an && !this._esc) { this._esc = e => { if (e.key === 'Escape' && this.el.classList.contains('gross')) this.gross(); }; document.addEventListener('keydown', this._esc); }
    }
    melde(text, art) { if (!this._m) { this._m = h('div', { class: 'b3-melde', role: 'status' }); this.rahmen.after(this._m); } this._m.hidden = !text; this._m.textContent = text || ''; this._m.className = 'b3-melde ' + (art || ''); }
    dreh(a, b) { this.soll.theta += a; this.soll.phi = Math.min(this.o.phiMax, Math.max(this.o.phiMin, this.soll.phi + b)); this.male(); }
    zoom(f) { this.soll.zoom = Math.min(1.7, Math.max(.35, this.soll.zoom * f)); this.male(); }
    blick(o) { if (!this.ok) return; Object.assign(this.soll, o); if (ruhig) this.ist = { theta: this.soll.theta, phi: this.soll.phi, zoom: this.soll.zoom, z: new T.Vector3(...this.soll.z) }; this.male(); }
    _zeiger() {
      const c = this.leinwand, p = new Map(); let weg = 0, abst = 0;
      c.addEventListener('pointerdown', e => { p.set(e.pointerId, [e.clientX, e.clientY]); if (p.size === 1) weg = 0; abst = 0; try { c.setPointerCapture(e.pointerId); } catch (x) {} });
      c.addEventListener('pointermove', e => {
        if (!p.has(e.pointerId)) return; const v = p.get(e.pointerId), dx = e.clientX - v[0], dy = e.clientY - v[1]; p.set(e.pointerId, [e.clientX, e.clientY]); weg += Math.abs(dx) + Math.abs(dy);
        if (p.size === 1) { if (weg > 6) this.dreh(-dx * .009, -dy * .006); }
        else { const [a, b] = [...p.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (abst) this.zoom(abst / d); abst = d; }
      });
      const ende = e => { if (!p.has(e.pointerId)) return; const einer = p.size === 1; p.delete(e.pointerId); abst = 0; if (einer && weg < 8 && e.type === 'pointerup') this._tipp(e); };
      c.addEventListener('pointerup', ende); c.addEventListener('pointercancel', ende);
      c.addEventListener('wheel', e => { if (e.ctrlKey || this.el.classList.contains('gross')) { e.preventDefault(); this.zoom(e.deltaY > 0 ? 1.08 : .92); } }, { passive: false });
    }
    _tipp(e) {
      if (!this.onTipp) return; const r = this.leinwand.getBoundingClientRect();
      const m = new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1)), s = new T.Raycaster(); s.setFromCamera(m, this.kamera);
      const t = s.intersectObjects(this.klick, true)[0]; let o = t && t.object; while (o && !o.userData.teil) o = o.parent;
      this.onTipp(o ? o.userData.teil : null, t && t.point);
    }
    /* Verbindungslinie, wenn der Knopf neben dem Bauteil steht */
    _linie(p, a, b, x, y) {
      const an = (p.dx || p.dy) && !p.el.hidden && !p.ohne; if (!an) { if (p.li) p.li.hidden = true; return; }
      if (!p.li) { p.li = h('i', { class: 'b3-linie' }); this.ebene.prepend(p.li); } p.li.hidden = false; const l = Math.hypot(a - x, b - y);
      p.li.style.width = l.toFixed(1) + 'px'; p.li.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${Math.atan2(b - y, a - x).toFixed(3)}rad)`;
    }
    /* Knopf, der an einem 3D-Punkt klebt */
    punkt(pos, inhalt, attrs) {
      const el = h(attrs && attrs.onclick ? 'button' : 'div', Object.assign({ class: 'b3-p' }, attrs), inhalt); this.ebene.append(el);
      const p = { el, pos: pos instanceof T.Vector3 ? pos : null, fn: typeof pos === 'function' ? pos : null, dx: 0, dy: 0 }; if (Array.isArray(pos)) p.pos = new T.Vector3(...pos);
      this.punkte.push(p); this.male(); p.weg = () => { el.remove(); if (p.li) p.li.remove(); this.punkte = this.punkte.filter(q => q !== p); }; return p;
    }
    tween(dauer, fn, fertig, kurve) { if (!this.ok || ruhig) { fn(1); if (fertig) fertig(); this.male(); return; } this.tweens.push({ t: 0, dauer, fn, fertig, kurve: kurve || (x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2) }); this.male(); }
    male() { if (!this.ok) return; this.schmutzig = true; wecken(); }
    _kamera() {
      const a = this.w / this.h || 1, tan = Math.tan(this.o.fov * Math.PI / 360), i = this.ist;
      const d = Math.max(this.o.sichtH / 2 / tan, this.o.sichtB / 2 / tan / a) * i.zoom, s = Math.sin(i.phi);
      this.kamera.aspect = a; this.kamera.position.set(i.z.x + d * s * Math.sin(i.theta), i.z.y + d * Math.cos(i.phi), i.z.z + d * s * Math.cos(i.theta));
      this.kamera.lookAt(i.z); this.kamera.updateProjectionMatrix(); this.kamera.updateMatrixWorld();
    }
    schritt(dt) {
      if (!this.w) return false;
      this.zeit += dt; const i = this.ist, s = this.soll, k = 1 - Math.exp(-dt * 9);
      let bew = false; for (const x of ['theta', 'phi', 'zoom']) { const d = s[x] - i[x]; if (Math.abs(d) > .0008) { i[x] += d * k; bew = true; } else i[x] = s[x]; }
      const zd = new T.Vector3(...s.z).sub(i.z); if (zd.length() > .01) { i.z.addScaledVector(zd, k); bew = true; }
      const tw = this.tweens; if (tw.length) { this.tweens = []; for (const t of tw) { t.t += dt; const x = Math.min(1, t.t / t.dauer); t.fn(t.kurve(x)); if (x < 1) this.tweens.push(t); else if (t.fertig) t.fertig(); } bew = true; }
      if (!(bew || this.schmutzig || this.dauer)) return false;
      this.schmutzig = false; this._kamera(); for (const f of this.lauf) f(dt, this.zeit, this.kamera);
      rendern(this.szene, this.kamera, this.leinwand.width, this.leinwand.height, this.ctx);
      const v = new T.Vector3();
      for (const p of this.punkte) { v.copy(p.fn ? p.fn() : p.pos).project(this.kamera); const x = Math.min(this.w - 24, Math.max(24, (v.x * .5 + .5) * this.w + p.dx)), y = Math.min(this.h - 24, Math.max(24, (-v.y * .5 + .5) * this.h + p.dy)); p.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; this._linie(p, (v.x * .5 + .5) * this.w, (-v.y * .5 + .5) * this.h, x, y); }
      return bew || this.dauer;
    }
    bild(w, hh, typ) { if (!this.ok) return ''; const c = document.createElement('canvas'); c.width = w; c.height = hh; const a = [this.w, this.h]; this.w = w; this.h = hh; this._kamera(); for (const f of this.lauf) f(0, this.zeit, this.kamera); rendern(this.szene, this.kamera, w, hh, c.getContext('2d')); [this.w, this.h] = a; this.male(); return c.toDataURL(typ || 'image/jpeg', .9); }
    weg() { alle.delete(this); if (!this.ok) return; this.ro.disconnect(); this.io.disconnect(); if (this._esc) document.removeEventListener('keydown', this._esc); if (this.el.classList.contains('gross')) document.body.classList.remove('b3-sperre'); if (this.beimEnde) this.beimEnde(); raeumen(this.szene); }
  }
  function raeumen(s) { s.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); }); }
  function wecken() { if (!raf) { alt = performance.now(); raf = requestAnimationFrame(schleife); } }
  function schleife(n) {
    raf = 0; const dt = Math.min(.05, (n - alt) / 1000 || .016); alt = n; let weiter = false;
    for (const b of [...alle]) {
      if (b.el.isConnected) b.war = true; else { if (b.war) b.weg(); continue; }
      if (b.sichtbar && b.schritt(dt)) weiter = true;
    }
    if (weiter && !raf) raf = requestAnimationFrame(schleife);
  }
  /* Einzelbild eines Modells, z. B. für die Teile-Knöpfe */
  const fotoCache = {};
  function foto(schluessel, bauen, o) {
    if (fotoCache[schluessel]) return fotoCache[schluessel]; if (!starten()) return '';
    o = Object.assign({ w: 260, h: 200, grund: 'hell', theta: .5, phi: 1.15, luft: 1.12 }, o);
    const s = new T.Scene(); licht(s, o.grund); const obj = bauen(s); s.add(obj); s.updateMatrixWorld(true);
    const k = new T.PerspectiveCamera(24, o.w / o.h, .1, 500); let mitte, d;
    if (o.ziel) { mitte = new T.Vector3(...o.ziel); d = o.sichtH / 2 / Math.tan(12 * Math.PI / 180); }
    else { const b = new T.Box3().setFromObject(obj), ku = b.getBoundingSphere(new T.Sphere()); mitte = ku.center; d = ku.radius * o.luft / Math.sin(12 * Math.PI / 180) / Math.min(1, o.w / o.h) * .84; }
    const q = Math.sin(o.phi); k.position.set(mitte.x + d * q * Math.sin(o.theta), mitte.y + d * Math.cos(o.phi), mitte.z + d * q * Math.cos(o.theta)); k.lookAt(mitte); k.updateMatrixWorld();
    if (o.vorher) o.vorher(k);
    const c = document.createElement('canvas'); c.width = o.w; c.height = o.h; rendern(s, k, o.w, o.h, c.getContext('2d')); raeumen(s);
    return fotoCache[schluessel] = c.toDataURL('image/jpeg', .88);
  }
  return { T, Buehne, foto, verfuegbar: starten, ruhig };
})();
