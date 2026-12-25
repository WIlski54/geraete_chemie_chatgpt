/* ===== Modelle – 1 Einheit = 1 cm. Schnittebene ist z = 0, die vordere Hälfte wird weggeschnitten. ===== */
const Mod = (() => {
  const T = Drei.T; if (!T) return {};
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const EBENE = new T.Plane(V(0, 0, -1), 0);
  const STOFF = {
    messing: { color: 0xcfa24a, metalness: .95, roughness: .3 }, stahl: { color: 0xcdd4db, metalness: 1, roughness: .27 },
    dunkel: { color: 0x3d434a, metalness: .85, roughness: .45 }, lack: { color: 0x4d6a78, metalness: .35, roughness: .42 },
    gummi: { color: 0xe0562a, metalness: 0, roughness: .55 }, rot: { color: 0xd22f2f, metalness: .1, roughness: .4 }, blau: { color: 0x1f7ad1, metalness: .15, roughness: .38 },
    gelb: { color: 0xf4c20d, metalness: .1, roughness: .4 }, grau: { color: 0x8b98a5, metalness: .2, roughness: .6 }, weiss: { color: 0xf5f7f9, metalness: 0, roughness: .7 }
  };
  const stoff = (n, mehr) => new T.MeshStandardMaterial(Object.assign({}, STOFF[n], mehr));
  const netz = (g, m) => { const k = new T.Mesh(g, m); k.castShadow = k.receiveShadow = true; return k; };

  /* Drehkörper aus geschlossenem Profil [r,y] mit scharfen Kanten */
  function drehGeo(p, seg) {
    seg = seg || 56; let a = 0; const n = p.length; for (let i = 0; i < n; i++) { const q = p[(i + 1) % n]; a += p[i][0] * q[1] - q[0] * p[i][1]; } if (a < 0) p = p.slice().reverse();
    const k = p.map((v, i) => { const q = p[(i + 1) % n], dr = q[0] - v[0], dy = q[1] - v[1], l = Math.hypot(dr, dy) || 1; return [dy / l, -dr / l]; });
    const mitt = (u, v) => { if (u[0] * v[0] + u[1] * v[1] < .82) return null; const x = u[0] + v[0], y = u[1] + v[1], l = Math.hypot(x, y); return [x / l, y / l]; };
    const pos = [], nor = [], idx = [];
    for (let i = 0; i < n; i++) {
      const s = p[i], e = p[(i + 1) % n]; if (s[0] < 1e-4 && e[0] < 1e-4) continue;
      const n0 = mitt(k[(i + n - 1) % n], k[i]) || k[i], n1 = mitt(k[i], k[(i + 1) % n]) || k[i], b = pos.length / 3;
      for (let j = 0; j <= seg; j++) { const w = j / seg * 2 * Math.PI, c = Math.cos(w), z = Math.sin(w); pos.push(s[0] * c, s[1], s[0] * z, e[0] * c, e[1], e[0] * z); nor.push(n0[0] * c, n0[1], n0[0] * z, n1[0] * c, n1[1], n1[0] * z); }
      for (let j = 0; j < seg; j++) { const A = b + j * 2, B = A + 1, D = A + 2, C = A + 3; idx.push(A, B, C, A, C, D); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
  }
  const flaeche = (punkte, farbe, z) => { const s = new T.Shape(punkte.map(p => new T.Vector2(p[0], p[1]))), m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshStandardMaterial({ color: farbe, roughness: .85, side: T.DoubleSide })); m.position.z = z || 0; m.userData.kappe = true; m.visible = false; return m; };
  /* Drehkörper + Schnittflächen in Gruppe g */
  function rund(g, profil, mat, farbe, achse) {
    const u = new T.Group(); u.add(netz(drehGeo(profil), mat));
    if (farbe !== undefined) { u.add(flaeche(profil, farbe)); u.add(flaeche(profil.map(p => [-p[0], p[1]]), farbe)); }
    if (achse === 'x') u.rotation.z = -Math.PI / 2; if (achse === '-x') u.rotation.z = Math.PI / 2; g.add(u); return u;
  }
  /* gerändeltes Rad (Achse y), optional mit Loch */
  function raendel(r, hoehe, zaehne, loch) {
    const s = new T.Shape(); for (let i = 0; i <= zaehne * 2; i++) { const w = i / zaehne * Math.PI, q = i % 2 ? r : r * .955; s[i ? 'lineTo' : 'moveTo'](q * Math.cos(w), q * Math.sin(w)); }
    if (loch) { const l = new T.Path(); l.absarc(0, 0, loch, 0, Math.PI * 2, true); s.holes.push(l); }
    const g = new T.ExtrudeGeometry(s, { depth: hoehe, bevelEnabled: false, curveSegments: 40 }); g.rotateX(-Math.PI / 2); return g;
  }
  const kiste = (a, b, c, mat, x, y, z) => { const m = netz(new T.BoxGeometry(a, b, c), mat); m.position.set(x || 0, y || 0, z || 0); return m; };
  const gruppe = id => { const g = new T.Group(); g.userData.teil = id; g.userData.basis = V(0, 0, 0); return g; };

  /* ---------- Flamme ---------- */
  const FLAMMENBILD = `
  precision highp float; uniform float uT,uLuft,uGas,uGr; varying vec2 vUv;
  float ha(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){return .55*no(p)+.3*no(p*2.1+3.)+.15*no(p*4.3+7.);}
  float br(float y,float a,float b,float e){return (a+b*sin(min(y*2.1,1.5708)))*pow(max(0.,1.-y),e);}
  void main(){
    vec2 p=vec2((vUv.x-.5)*8.,vUv.y*14./max(.25,uGas)); float t=uT; vec3 c=vec3(0.); float al=0.;
    float l=1.-smoothstep(.14,.34,uLuft), r=smoothstep(.72,.9,uLuft), m=max(0.,1.-l-r);
    if(l>.001){ float H=10.8*(.9+.12*no(vec2(t*2.2,3.))); float y=p.y/H;
      float x=p.x+(fb(vec2(p.y*.28-t*1.5,t*.3))-.5)*3.*y+(fb(vec2(p.y*.9-t*3.,p.x*.7))-.5)*.9*y;
      float d=1.-abs(x)/max(.001,br(y,.76,1.5,.72)); float a=smoothstep(0.,.42,d)*step(y,1.);
      vec3 k=mix(vec3(1.,.3,.02),vec3(1.,.72,.16),smoothstep(.08,.6,d)); k=mix(k,vec3(1.,.93,.62),smoothstep(.5,1.,d)*smoothstep(.12,.3,y)*(1.-smoothstep(.55,.9,y)));
      k=mix(vec3(.16,.3,.95),k,smoothstep(.03,.17,y)); a*=mix(.4,1.,smoothstep(0.,.16,y)); c+=l*k*a; al+=l*a*.9; }
    if(m>.001){ float y=p.y/9.; float x=p.x+(fb(vec2(p.y*.3-t*1.6,t*.4))-.5)*.9*y;
      float d=1.-abs(x)/max(.001,br(y,.76,.78,.62)); float a=smoothstep(0.,.5,d)*step(y,1.)*(1.-smoothstep(.45,1.,y))*.62;
      vec3 k=mix(vec3(.2,.26,.95),vec3(.16,.45,1.),smoothstep(0.,.8,d)); k+=vec3(.05,.2,.25)*(1.-smoothstep(0.,.45,y)); c+=m*k*a; al+=m*a*.55; }
    if(r>.001){ float y=p.y/8.4; float x=p.x+(no(vec2(p.y*2.6-t*22.,t*11.))-.5)*.22*(.3+y);
      float d=1.-abs(x)/max(.001,br(y,.8,.8,.55)); float a=smoothstep(0.,.35,d)*step(y,1.)*(1.-smoothstep(.5,1.,y))*.66;
      vec3 k=mix(vec3(.34,.24,1.),vec3(.18,.42,1.),smoothstep(0.,.6,d)); vec3 s=k*a; float sa=a*.55;
      float H=3.9+.12*no(vec2(t*25.,1.)); float q=p.y/H, e=1.-abs(x)/max(.001,.86*(1.-q)); float i=smoothstep(0.,.14,e)*step(q,1.);
      vec3 ik=mix(vec3(.62,.95,1.),vec3(.2,.72,.95),smoothstep(.02,.55,e)); s=mix(s,ik,i*.92); sa=max(sa,i*.8); c+=r*s; al+=r*sa; }
    float an=smoothstep(0.,.1,uGas); gl_FragColor=vec4(c*an,al*an);
  }`;
  const haloBild = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(.35, 'rgba(255,255,255,.35)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  function baueFlamme(gr) {
    gr = gr || 1; const g = new T.Group(), u = { uT: { value: 1.7 }, uLuft: { value: 0 }, uGas: { value: 0 }, uGr: { value: 1 } };
    const geo = new T.PlaneGeometry(8, 14); geo.translate(0, 7, 0);
    const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: FLAMMENBILD }));
    const halo = new T.Sprite(new T.SpriteMaterial({ map: haloBild, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, toneMapped: false })); halo.scale.set(20, 24, 1); halo.position.y = 5;
    const li = new T.PointLight(0xffa040, 0, 70, 1.5); li.position.y = 5; g.add(halo, m, li); g.scale.setScalar(gr); m.renderOrder = 5; halo.renderOrder = 4;
    const w = V(0, 0, 0);
    return { gruppe: g, u, setze(luft, gas) { u.uLuft.value = luft; u.uGas.value = gas; },
      lauf(dt, t, kam) {
        u.uT.value += Drei.ruhig ? 0 : dt; g.getWorldPosition(w); m.rotation.y = Math.atan2(kam.position.x - w.x, kam.position.z - w.z); g.visible = u.uGas.value > .01;
        const l = 1 - T.MathUtils.smoothstep(u.uLuft.value, .14, .34), f = u.uGas.value, z = .9 + .1 * Math.sin(u.uT.value * 9) * Math.sin(u.uT.value * 5.3);
        li.color.setHSL(l > .5 ? .085 : .6, .95, .6); li.intensity = f * gr * (l * 260 * z + (1 - l) * 70); halo.material.color.copy(li.color); halo.material.opacity = f * (l * .34 * z + (1 - l) * .13);
      } };
  }

  /* ---------- Schlauch entlang einer Kurve ---------- */
  function schlauchKurve(p) { return new T.CatmullRomCurve3(p.map(v => Array.isArray(v) ? V(...v) : v), false, 'centripetal'); }
  const schlauchGeo = (kurve, r, seg) => new T.TubeGeometry(kurve, seg || 90, r || .62, 18, false);
  function schlauchBand(kurve, ri, ra, farbe) { // Schnittflächen des Schlauchs (Kurve liegt in z = 0)
    const N = 80, pos = [], idx = []; for (let i = 0; i <= N; i++) { const p = kurve.getPointAt(i / N), t = kurve.getTangentAt(i / N), nx = -t.y, ny = t.x; for (const s of [ri, ra, -ri, -ra]) pos.push(p.x + nx * s, p.y + ny * s, 0); }
    for (let i = 0; i < N; i++) { const a = i * 4, b = a + 4; idx.push(a, a + 1, b + 1, a, b + 1, b, a + 2, a + 3, b + 3, a + 2, b + 3, b + 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: farbe, roughness: .8, side: T.DoubleSide })); m.userData.kappe = true; m.visible = false; return m;
  }

  /* ---------- Gashahn am Labortisch ---------- */
  function baueGashahn() {
    const g = new T.Group(); g.userData.teil = 'hahn'; const s = stoff('grau', { color: 0x7fa5a0 });
    g.add(kiste(3, 11, 3.4, s, 2.9, 5.5, 0), kiste(3.6, .5, 4, stoff('grau', { color: 0x5f827e }), 2.9, 11.2, 0));
    const gelb = stoff('gelb'), rohr = netz(new T.CylinderGeometry(.55, .55, 2.2, 24), gelb); rohr.rotation.z = Math.PI / 2; rohr.position.set(.6, 7.4, 0);
    const ku = netz(new T.SphereGeometry(.85, 24, 16), gelb); ku.position.y = 7.4;
    const ab = netz(new T.CylinderGeometry(.5, .5, 1.6, 24), gelb); ab.position.y = 6.3;
    const kup = new T.Group(); kup.add(netz(drehGeo([[0, 4.2], [.45, 4.2], [.45, 4.6], [.75, 4.7], [.75, 5.5], [.6, 5.6], [0, 5.6]]), stoff('messing')));
    const griff = new T.Group(); griff.add(kiste(.45, .5, 2.6, stoff('gelb'), 0, 0, .9), netz(new T.CylinderGeometry(.35, .35, .7, 16), stoff('stahl'))); griff.position.set(0, 8.4, 0);
    g.add(rohr, ku, ab, kup, griff); g.userData.griff = griff; return g;
  }

  /* ---------- Teclubrenner ---------- */
  const TEILE = ['fuss', 'gas', 'duese', 'luft', 'rohr', 'schlauch', 'schelle'];
  const NAMEN = { fuss: 'Brennerfuß', gas: 'Gasregulierung', duese: 'Gasdüse', luft: 'Einstellschraube zur Luftregulierung', rohr: 'Brennerrohr', schlauch: 'Gasschlauch', schelle: 'Schlauchschelle' };
  function baueTeclu(o) {
    o = Object.assign({ schlauch: true }, o); const G = new T.Group(), t = {};
    /* Fuß mit Gaskanal und Schlauchanschluss */
    const f = t.fuss = gruppe('fuss'), gew = []; for (let y = 3.35; y < 4.85; y += .1) gew.push([.76, y], [.69, y + .05]);
    rund(f, [[0, 0], [4, 0], [4.12, .22], [4, .5], [3.1, .8], [1.6, 1.0], [1.35, 1.2], [0, 1.2]], stoff('lack'), 0x86a3b1);
    rund(f, [[0, 1.2], [1.12, 1.2], [1.12, 3.2], [1.02, 3.3], [.69, 3.3], ...gew, [.69, 4.9], [0, 4.9]], stoff('messing'), 0xe6cd92);
    const ein = rund(f, [[.2, 1.0], [.56, 1.0], [.56, 1.7], [.4, 1.85], [.54, 2.05], [.4, 2.4], [.54, 2.6], [.4, 2.95], [.48, 3.1], [.36, 3.5], [.2, 3.5]], stoff('messing'), 0xe6cd92, 'x'); ein.position.y = 2.4;
    const stz = rund(f, [[.3, 1.0], [.66, 1.0], [.66, 1.55], [.3, 1.55]], stoff('messing'), 0xe6cd92, '-x'); stz.position.y = 2.4;
    f.add(flaeche([[-1.12, 2.2], [1.12, 2.2], [1.12, 2.6], [.2, 2.6], [.2, 4.9], [-.2, 4.9], [-.2, 2.6], [-1.12, 2.6]], 0x2a2320, .012));
    /* Gasregulierung */
    const g = t.gas = gruppe('gas'); g.userData.basis.set(0, 2.4, 0); const spin = new T.Group(); g.add(spin);
    const st = rund(spin, [[0, .22], [.05, .26], [.17, .75], [.17, 1.1], [.29, 1.15], [.29, 2.35], [0, 2.35]], stoff('stahl'), undefined, '-x'); st.traverse(m => m.userData.ganz = true);
    const kn = new T.Group(); kn.rotation.order = 'ZYX'; kn.rotation.z = Math.PI / 2; kn.add(netz(raendel(.95, .75, 26), stoff('messing'))); kn.children[0].position.y = 2.3; const deck = netz(new T.CylinderGeometry(.68, .74, .22, 32), stoff('rot')); deck.position.y = 3.14; kn.add(deck); kn.traverse(m => m.userData.ganz = true); spin.add(kn);
    /* Gasdüse */
    const d = t.duese = gruppe('duese'); rund(d, [[.17, 4.9], [.5, 4.9], [.5, 5.25], [.36, 5.4], [.18, 6.3], [.07, 6.3], [.07, 6.05], [.17, 5.7]], stoff('stahl'), 0xb9c6d2);
    /* Einstellschraube Luft */
    const l = t.luft = gruppe('luft'); l.userData.basis.set(0, 4.33, 0); l.add(netz(raendel(2.2, .36, 60, .8), stoff('messing')));
    rund(l, [[2.17, .09], [2.25, .09], [2.25, .27], [2.17, .27]], stoff('blau')); rund(l, [[.95, .36], [1.5, .36], [1.5, .4], [.95, .4]], stoff('blau'));
    l.add(flaeche([[.8, 0], [2.22, 0], [2.22, .36], [.8, .36]], 0x8fc1ee), flaeche([[-.8, 0], [-2.22, 0], [-2.22, .36], [-.8, .36]], 0x8fc1ee));
    /* Brennerrohr */
    const r = t.rohr = gruppe('rohr');
    rund(r, [[1.84, 4.7], [1.99, 4.7], [1.99, 5.0], [.84, 8.6], [.84, 13.4], [.7, 13.4], [.7, 8.55], [1.84, 4.98]], stoff('stahl'), 0xdfe6ec);
    rund(r, [[.7, 13.2], [1.0, 13.2], [1.0, 15.4], [.9, 15.6], [.74, 15.6], [.7, 15.5]], stoff('dunkel'), 0x79838d);
    rund(r, [[.52, 4.95], [.72, 4.95], [.72, 5.1], [.52, 5.1]], stoff('stahl'), 0xdfe6ec);
    for (const w of [Math.PI * .5, Math.PI * 1.17, Math.PI * 1.83]) { const s = kiste(1.05, .12, .16, stoff('stahl'), Math.cos(w) * 1.22, 5.02, Math.sin(w) * 1.22); s.rotation.y = -w; r.add(s); }
    /* Schlauch und Schelle */
    if (o.schlauch) {
      const s = t.schlauch = gruppe('schlauch'), k = schlauchKurve([[2.0, 2.4, 0], [3.7, 2.4, 0], [5.4, 1.65, 0], [7.2, .72, 0], [9.2, .85, 0], [10.7, 1.9, 0], [11.4, 3.3, 0], [11.5, 4.5, 0]]);
      const m = netz(schlauchGeo(k, .64, 110), stoff('gummi', { side: T.DoubleSide })); s.add(m, schlauchBand(k, .46, .64, 0xffa07d)); s.userData.kurve = k; s.userData.netz = m;
    }
    const c = t.schelle = gruppe('schelle'); c.userData.basis.set(2.55, 2.4, 0);
    rund(c, [[.65, -.24], [.77, -.24], [.77, .24], [.65, .24]], stoff('stahl'), 0xb9c6d2, 'x'); c.add(kiste(.44, .5, .62, stoff('stahl'), 0, .98, 0)); const sr = netz(new T.CylinderGeometry(.2, .2, 1.3, 16), stoff('dunkel')); sr.rotation.x = Math.PI / 2; sr.position.set(0, 1.02, .2); c.add(sr);
    for (const id in t) { t[id].position.copy(t[id].userData.basis); G.add(t[id]); }
    const B = { gruppe: G, teile: t, luft: 0, gas: 0, schnitt: false,
      setLuft(v) { B.luft = v; l.position.y = l.userData.basis.y - .93 * v + (l.userData.dy || 0); l.rotation.y = -v * Math.PI * (B.weg || 3); }, setGas(v) { B.gas = v; spin.position.x = -.45 * v; kn.rotation.y = v * Math.PI * 2; },
      setSchnitt(an) { B.schnitt = an; G.traverse(m => { if (!m.isMesh) return; if (m.userData.kappe) m.visible = an; else if (!m.userData.ganz) { m.material.clippingPlanes = an ? [EBENE] : []; m.material.needsUpdate = true; } }); },
      leuchte(id, farbe) { for (const i in t) t[i].traverse(m => { if (m.isMesh && m.material.emissive) { m.material.emissive.set(i === id ? (farbe || 0x0a6fc0) : 0); m.material.emissiveIntensity = i === id ? .55 : 0; } }); },
      marken() { const w = new T.MeshBasicMaterial({ color: 0xffffff }), a = new T.Mesh(new T.BoxGeometry(.16, .06, .62), w); a.position.set(0, 3.27, .34); kn.add(a); const r = new T.Mesh(new T.BoxGeometry(.16, .76, .1), w); r.position.set(0, 2.675, .97); kn.add(r); for (let i = 0; i < 3; i++) { const g = new T.Group(), m = new T.Mesh(new T.BoxGeometry(.2, .38, .1), w); m.position.set(0, .18, 2.24); g.rotation.y = i * Math.PI * 2 / 3; g.add(m); l.add(g); } },
      versatz(id, x, y, z) { t[id].position.copy(t[id].userData.basis).add(V(x, y, z)); if (id === 'luft') { l.userData.dy = y; B.setLuft(B.luft); l.position.x = x; l.position.z = z; } },
      explosion(e) { const w = { fuss: [0, 0, 0], gas: [-2.2, 0, 0], luft: [0, 1.5, 0], duese: [0, 2.9, 0], rohr: [0, 5.4, 0], schlauch: [2.2, 0, 0], schelle: [1.2, 2.6, 0] }; for (const i in t) B.versatz(i, ...w[i].map(q => q * e)); } };
    B.setLuft(0); B.setGas(0); return B;
  }
  const schlauchRolle = () => { const p = []; for (let i = 0; i <= 60; i++) { const w = i / 60 * Math.PI * 4.6; p.push(V(Math.cos(w) * (2.3 + i * .008), .62 + i * .02, Math.sin(w) * (2.3 + i * .008))); } const g = new T.Group(); g.add(netz(schlauchGeo(schlauchKurve(p), .55, 160), stoff('gummi'))); return g; };

  /* ---------- Bunsenbrenner (wie auf AB 2) ---------- */
  function lochBlech(r, y0, y1, loecher, rl, mat) { // Zylindermantel mit echten Löchern
    const N = 220, M = 44, pos = [], nor = [], idx = [], ym = (y0 + y1) / 2; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const w = i / N * 2 * Math.PI, y = y0 + (y1 - y0) * j / M; pos.push(r * Math.cos(w), y, r * Math.sin(w)); nor.push(Math.cos(w), 0, Math.sin(w)); }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const w = (i + .5) / N * 2 * Math.PI, y = y0 + (y1 - y0) * (j + .5) / M; if (loecher.some(l => { let d = Math.abs(w - l) % (2 * Math.PI); d = Math.min(d, 2 * Math.PI - d) * r; return Math.hypot(d, y - ym) < rl; })) continue; const a = j * (N + 1) + i, b = a + 1, c = a + N + 1; idx.push(a, c, b, b, c, c + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); mat.side = T.DoubleSide; return netz(g, mat);
  }
  function baueBunsen() {
    const G = new T.Group(), t = { fuss: gruppe('fuss'), rohr: gruppe('rohr'), huelse: gruppe('huelse'), gas: gruppe('gas'), einlass: gruppe('einlass') }, f = t.fuss;
    rund(f, [[0, 0], [4.2, 0], [4.2, .3], [3.8, 1.2], [3, 1.7], [1.2, 1.85], [0, 1.85]], stoff('lack', { color: 0x4b545d })); const ku = netz(new T.SphereGeometry(1.35, 32, 24), stoff('grau', { color: 0x6b747d, metalness: .6, roughness: .4 })); ku.position.y = 2.9; f.add(ku);
    t.rohr.add(lochBlech(.92, 3.9, 6.6, [0, Math.PI / 2, Math.PI], .42, stoff('stahl'))); rund(t.rohr, [[.78, 6.5], [.92, 6.5], [.92, 15.6], [.78, 15.6]], stoff('stahl')); const kern = netz(new T.CylinderGeometry(.3, .35, 3, 20), stoff('dunkel', { color: 0x14181c, roughness: 1, metalness: 0 })); kern.position.y = 5; t.rohr.add(kern);
    t.huelse.add(lochBlech(1.08, 4.3, 6.2, [0, Math.PI / 2, Math.PI], .5, stoff('messing'))); rund(t.huelse, [[.95, 6.2], [1.5, 6.2], [1.5, 6.42], [.95, 6.42]], stoff('blau'));
    const st = rund(t.gas, [[0, 1.2], [.28, 1.2], [.28, 2.9], [0, 2.9]], stoff('stahl'), undefined, '-x'); st.position.y = 2.9; const kn = new T.Group(); kn.rotation.z = Math.PI / 2; kn.position.y = 2.9; const r1 = netz(raendel(.95, .7, 24), stoff('rot')); r1.position.y = 2.7; kn.add(r1); t.gas.add(kn);
    const e = rund(t.einlass, [[.25, 1.2], [.5, 1.2], [.5, 3], [.38, 3.1], [.52, 3.4], [.38, 3.8], [.52, 4.1], [.36, 4.6], [.25, 4.6]], stoff('messing'), undefined, 'x'); e.position.y = 2.9;
    for (const i in t) G.add(t[i]); G.traverse(m => { if (m.userData.kappe) m.visible = false; });
    const B = { gruppe: G, teile: t, setLuft(v) { t.huelse.rotation.y = (1 - v) * Math.PI / 4; }, setGas() {} }; B.setLuft(1); return B;
  }
  /* ---------- Kartuschenbrenner ---------- */
  function baueKartusche() {
    const G = new T.Group(), t = { kart: gruppe('kart'), rohr: gruppe('rohr'), gas: gruppe('gas') };
    rund(t.kart, [[0, 0], [5.2, 0], [5.2, .5], [4.6, .6], [0, .6]], stoff('dunkel')); rund(t.kart, [[0, .6], [4.3, .6], [4.4, .9], [4.4, 5.4], [3.7, 6.2], [1.5, 6.6], [0, 6.6]], stoff('blau', { color: 0x2f6fa8, metalness: .5, roughness: .35 })); rund(t.kart, [[4.41, 2.4], [4.46, 2.4], [4.46, 4], [4.41, 4]], stoff('gelb')); rund(t.kart, [[0, 6.6], [1.2, 6.6], [1.2, 8.2], [0, 8.2]], stoff('messing'));
    t.rohr.add(lochBlech(.85, 8.2, 10.4, [0, Math.PI / 2, Math.PI, Math.PI * 1.5], .4, stoff('stahl'))); rund(t.rohr, [[.7, 10.3], [.85, 10.3], [.85, 15.6], [.7, 15.6]], stoff('stahl')); const kern = netz(new T.CylinderGeometry(.3, .3, 2.2, 16), stoff('dunkel', { color: 0x14181c })); kern.position.y = 9.2; t.rohr.add(kern);
    const kn = new T.Group(); kn.rotation.z = Math.PI / 2; kn.position.y = 7.4; const s = netz(new T.CylinderGeometry(.22, .22, 1.8, 14), stoff('stahl')); s.position.y = 1.8; const r1 = netz(raendel(.95, .7, 24), stoff('rot')); r1.position.y = 2.6; kn.add(s, r1); t.gas.add(kn);
    for (const i in t) G.add(t[i]); G.traverse(m => { if (m.userData.kappe) m.visible = false; }); return { gruppe: G, teile: t, setLuft() {}, setGas() {} };
  }

  /* ---------- Pfeile für Gas (rot) und Luft (blau) ---------- */
  function baueStroemung(luftAn) {
    const G = new T.Group(), geo = new T.ConeGeometry(.17, .5, 10), wege = [];
    const gasMat = new T.MeshBasicMaterial({ color: 0xe01818 }), luftMat = new T.MeshBasicMaterial({ color: 0x1668e0 });
    const weg = (p, n, mat, art, tempo) => { const k = schlauchKurve(p), m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; G.add(m); wege.push({ k, m, n, art, tempo: tempo / k.getLength(), ph: Math.random() }); };
    weg([[11.5, 4.4, .06], [11.4, 3.3, .06], [10.7, 1.9, .06], [9.2, .85, .06], [7.2, .72, .06], [5.4, 1.65, .06], [3.7, 2.4, .06], [2, 2.4, .06], [.5, 2.4, .1], [.05, 2.6, .1], [0, 3.4, .1], [0, 5, .1], [0, 6.4, .1]], 17, gasMat, 'gas', 3.4);
    for (const x of [0, .28, -.28]) weg([[0, 6.4, .05], [x * .5, 7.4, .05], [x, 9, .05], [x, 12, .05], [x, 15.4, .05]], 5, gasMat, 'gas', 3.4);
    for (const w of [0, Math.PI, -Math.PI * .25, -Math.PI * .75]) { const c = Math.cos(w), s = Math.sin(w), q = (r, y) => [r * c, y, r * s + .05]; weg([q(5.6, 3.7), q(3.6, 4.1), q(2.2, 4.42), q(1.7, 4.9), q(1.25, 6), q(.75, 7.6), q(.45, 9), q(.45, 12), q(.42, 15.4)], 12, luftMat, 'luft', 3.4); }
    const o = new T.Object3D(), y = V(0, 1, 0);
    return { gruppe: G, gas: 1, luft: luftAn ? 1 : 0, lauf(dt, t) {
      for (const w of wege) { const an = w.art === 'gas' ? this.gas : this.luft; w.m.visible = this.gas > .02 || w.art === 'luft'; if (Drei.ruhig === false) w.ph += dt * w.tempo;
        for (let i = 0; i < w.n; i++) { let u = (w.ph + i / w.n) % 1; if (w.art === 'luft' && an < .05) u *= .3; const p = w.k.getPointAt(u); o.position.copy(p); o.quaternion.setFromUnitVectors(y, w.k.getTangentAt(u)); const s = (w.art === 'gas' ? an : Math.max(.55, an)) * Math.min(1, u * 14, (1 - u) * 14 + .2); o.scale.setScalar(Math.max(.001, s)); o.updateMatrix(); w.m.setMatrixAt(i, o.matrix); } w.m.instanceMatrix.needsUpdate = true; } } };
  }
  /* ausströmendes, unverbranntes Gas */
  function baueGaswolke() {
    const n = 90, m = new T.InstancedMesh(new T.SphereGeometry(.32, 8, 6), new T.MeshBasicMaterial({ color: 0xff3b2f, transparent: true, opacity: .55 }), n), o = new T.Object3D(), z = [...Array(n)].map(() => [Math.random(), Math.random() * 6.28, .5 + Math.random()]); m.frustumCulled = false; m.visible = false;
    return { netz: m, an: 0, lauf(dt, t) { m.visible = this.an > .01; if (!m.visible) return; z.forEach((q, i) => { q[0] = (q[0] + dt * .35 * q[2]) % 1; const y = q[0] * 11, r = .5 + q[0] * 4.4; o.position.set(Math.cos(q[1] + t * .5) * r * .7, y, Math.sin(q[1] + t * .5) * r * .7); o.scale.setScalar(this.an * (1 - q[0]) * (1 + q[0] * 2) + .001); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; } };
  }
  /* Boden für Einzelmodelle */
  function boden(r, farbe) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), v = x.createRadialGradient(128, 128, 60, 128, 128, 128); v.addColorStop(0, '#fff'); v.addColorStop(1, '#000'); x.fillStyle = v; x.fillRect(0, 0, 256, 256);
    const m = new T.Mesh(new T.CircleGeometry(r || 16, 64), new T.MeshStandardMaterial({ color: farbe || 0xe9f0f6, roughness: .8, transparent: true, alphaMap: new T.CanvasTexture(c) })); m.rotation.x = -Math.PI / 2; m.position.y = -.01; m.receiveShadow = true; return m;
  }

  /* ---------- Chemieraum ---------- */
  const tafelBild = (w, hh, malen) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; malen(c.getContext('2d'), w, hh); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const HAHN = V(15, 0, -6);
  function baueLabor(dunkel) {
    const G = new T.Group(), platte = kiste(50, 1, 26, stoff('weiss', { color: dunkel ? 0x9fb0bd : 0xe6edf2, roughness: .45 }), 0, -.5, 0); G.add(platte, kiste(50.4, .5, .4, stoff('blau', { color: 0x006ab3 }), 0, -.5, 13.1));
    G.add(kiste(46, 18, 22, stoff('grau', { color: dunkel ? 0x44545f : 0xb9c7d2 }), 0, -10, -.5));
    for (let i = -1; i <= 1; i++) { G.add(kiste(14.4, 14, .4, stoff('grau', { color: dunkel ? 0x506370 : 0xcfdae3 }), i * 15.2, -10, 10.7), kiste(5, .4, .5, stoff('stahl'), i * 15.2, -5, 11.1)); }
    const wand = netz(new T.PlaneGeometry(120, 60), new T.MeshStandardMaterial({ color: dunkel ? 0x2a3f4e : 0xdce9f2, roughness: .95 })); wand.position.set(0, 12, -19); wand.castShadow = false; G.add(wand);
    const fl = kiste(120, .2, 60, stoff('grau', { color: dunkel ? 0x26343f : 0x9fb0bd, roughness: .9 }), 0, -19, 10); fl.castShadow = false; G.add(fl);
    /* Regal mit Glasgeräten */
    const holz = stoff('grau', { color: dunkel ? 0x5b6a75 : 0xb08a5e, roughness: .7, metalness: 0 }); G.add(kiste(34, .7, 4.6, holz, -4, 15, -16.6));
    const glas = f => new T.MeshPhysicalMaterial({ color: f || 0xe8f6ff, transparent: true, opacity: .42, roughness: .06, metalness: 0, side: T.DoubleSide, depthWrite: false });
    const fluess = f => new T.MeshStandardMaterial({ color: f, transparent: true, opacity: .8, roughness: .25 });
    const kolben = (x, f) => { const g = new T.Group(); g.add(netz(drehGeo([[0, 0], [2.2, 0], [2.25, .3], [.8, 4.2], [.8, 5.8], [.95, 5.9], [.7, 5.9], [.7, 4.2], [2.1, .35], [0, .2]], 36), glas()), netz(drehGeo([[0, .25], [2.0, .3], [1.45, 2], [0, 2]], 36), fluess(f))); g.position.set(x, 15.35, -16.4); g.traverse(m => m.castShadow = false); G.add(g); };
    const becher = (x, f) => { const g = new T.Group(); g.add(netz(drehGeo([[0, 0], [1.8, 0], [1.8, 4.4], [1.7, 4.4], [1.7, .15], [0, .15]], 36), glas()), netz(drehGeo([[0, .2], [1.65, .2], [1.65, 2.4], [0, 2.4]], 36), fluess(f))); g.position.set(x, 15.35, -16.4); g.traverse(m => m.castShadow = false); G.add(g); };
    kolben(-17, 0xf7b800); becher(-11, 0x1f7ad1); kolben(-5, 0xad007c); kolben(1.5, 0x2aa876); becher(7.5, 0xf08a24);
    const hahn = baueGashahn(); hahn.position.copy(HAHN); G.add(hahn);
    return { gruppe: G, hahn };
  }
  const matte = () => { const g = gruppe('matte'); g.add(kiste(13, .3, 13, stoff('grau', { color: 0x59626b, roughness: .95 }), 0, .15, 0), kiste(12, .02, 12, stoff('grau', { color: 0x6d7680, roughness: 1 }), 0, .31, 0)); return g; };
  /* Schlauchweg im Raum: vom Brenner (bx,by,bz) zum Gashahn; ab = 0 fest … 1 locker */
  function laborWeg(bx, by, bz, ab, druck) {
    const s = 2 + (ab || 0) * 1.15, kx = HAHN.x, kz = HAHN.z; return [[bx + s, by + 2.4, bz], [bx + s + 1.7, by + 2.35, bz], [bx + s + 3.4, by + 1.3, bz + .3], [bx + s + 5.4, .66, bz + .6 - (bz - kz) * .15], [(bx + kx) / 2 + 4.4, druck ? .3 : .66, (bz + kz) / 2 + 1.6], [kx - .4, .75, kz + 3.4], [kx, 1.9, kz + 1.3], [kx, 3.3, kz + .15], [kx, 4.5, kz]];
  }
  function baueBrille() {
    const g = gruppe('brille'), klar = new T.MeshPhysicalMaterial({ color: 0xbfe6ff, transparent: true, opacity: .45, roughness: .05, side: T.DoubleSide }), bl = stoff('blau');
    const a0 = Math.PI * .1, a1 = Math.PI * .9, sch = new T.CylinderGeometry(3.2, 3.1, 2.3, 40, 1, true, -a1 + Math.PI / 2 + Math.PI * .0, a1 - a0); const v = netz(sch, klar); v.rotation.y = -Math.PI / 2 + a0 + a1 * .0; g.add(v);
    const bogen = y => { const p = []; for (let i = 0; i <= 24; i++) { const w = a0 + (a1 - a0) * i / 24; p.push(V(3.2 * Math.cos(w), y, 3.2 * Math.sin(w))); } return netz(new T.TubeGeometry(new T.CatmullRomCurve3(p), 40, .16, 8), bl); }; g.add(bogen(1.15), bogen(-1.15));
    g.remove(v); const q = []; for (let i = 0; i <= 24; i++) { const w = a0 + (a1 - a0) * i / 24; q.push([3.18 * Math.cos(w), 3.18 * Math.sin(w)]); } const pos = [], idx = []; q.forEach(e => pos.push(e[0], -1.15, e[1], e[0], 1.15, e[1])); for (let i = 0; i < 24; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gg.setIndex(idx); gg.computeVertexNormals(); g.add(netz(gg, klar));
    for (const s of [-1, 1]) g.add(kiste(.22, .5, 5.2, bl, s * 3.05, .5, -1.7)); return g;
  }
  function baueHeft() {
    const g = gruppe('heft'); g.add(kiste(7.4, .35, 9.6, stoff('weiss', { color: 0xffffff }), 0, .18, 0)); const b = tafelBild(256, 330, (x, w, H) => { x.fillStyle = '#fffdf5'; x.fillRect(0, 0, w, H); x.strokeStyle = '#a9c8e6'; x.lineWidth = 2; for (let y = 50; y < H; y += 22) { x.beginPath(); x.moveTo(16, y); x.lineTo(w - 16, y); x.stroke(); } x.fillStyle = '#c2185b'; x.font = 'bold 26px Arial'; x.fillText('Protokoll', 20, 36); });
    const p = new T.Mesh(new T.PlaneGeometry(7.2, 9.4), new T.MeshStandardMaterial({ map: b, roughness: .9 })); p.rotation.x = -Math.PI / 2; p.position.y = .37; p.receiveShadow = true; g.add(p); const st = netz(new T.CylinderGeometry(.16, .16, 6, 8), stoff('gelb')); st.rotation.set(Math.PI / 2, 0, .7); st.position.set(1, .6, 1); g.add(st); return g;
  }
  function baueBuch() { const g = gruppe('buch'), c = stoff('rot', { color: 0xad007c, roughness: .55 }); g.add(kiste(7, .25, 9, c, 0, .12, 0), kiste(6.7, 1.6, 8.7, stoff('weiss', { color: 0xf3ead7 }), .1, 1.05, 0), kiste(7, .25, 9, c, 0, 1.98, 0), kiste(.25, 2.1, 9, c, -3.45, 1.05, 0)); return g; }
  function baueSpiritus() {
    const g = gruppe('spiritus'); g.add(netz(drehGeo([[0, 0], [2, 0], [2.1, .3], [2.1, 6], [1.6, 7], [.8, 7.6], [.8, 8.2], [0, 8.2]], 40), new T.MeshPhysicalMaterial({ color: 0xcfe3ff, transparent: true, opacity: .75, roughness: .15 })), netz(drehGeo([[0, 8.2], [.95, 8.2], [.95, 9.3], [0, 9.3]], 24), stoff('rot')));
    const b = tafelBild(512, 256, (x, w, H) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, H); for (const m of [128, 384]) { x.save(); x.translate(m, 96); x.rotate(Math.PI / 4); x.lineWidth = 12; x.strokeStyle = '#d5152b'; x.fillStyle = '#fff'; x.fillRect(-52, -52, 104, 104); x.strokeRect(-52, -52, 104, 104); x.restore(); x.fillStyle = '#111'; x.beginPath(); x.moveTo(m, 44); x.bezierCurveTo(m + 6, 76, m + 40, 84, m + 26, 122); x.quadraticCurveTo(m, 142, m - 26, 122); x.bezierCurveTo(m - 38, 92, m - 10, 92, m, 44); x.fill(); x.font = 'bold 34px Arial'; x.textAlign = 'center'; x.fillText('Spiritus', m, 226); } });
    const e = new T.Mesh(new T.CylinderGeometry(2.13, 2.13, 4, 40, 1, true), new T.MeshStandardMaterial({ map: b, roughness: .7 })); e.position.y = 3.3; g.add(e); return g;
  }
  function baueStreichholz() { const g = new T.Group(), st = kiste(.28, 6, .28, stoff('weiss', { color: 0xe3c28f }), 0, 3, 0), k = netz(new T.SphereGeometry(.34, 14, 10), stoff('dunkel', { color: 0x7a1d12, metalness: 0, roughness: .8 })); const fl = baueFlamme(.3); g.add(st, k, fl.gruppe); return { gruppe: g, flamme: fl }; }
  function treffer(g, a, b, c, y) { const m = new T.Mesh(new T.BoxGeometry(a, b, c), new T.MeshBasicMaterial()); m.position.y = y; m.visible = false; g.add(m); return g; }

  return { V, TEILE, NAMEN, baueTeclu, baueBunsen, baueKartusche, baueFlamme, baueStroemung, baueGaswolke, baueGashahn, schlauchRolle, schlauchKurve, schlauchGeo, boden, baueLabor, HAHN, matte, laborWeg, baueBrille, baueHeft, baueBuch, baueSpiritus, baueStreichholz, treffer, stoff, netz, kiste };
})();
