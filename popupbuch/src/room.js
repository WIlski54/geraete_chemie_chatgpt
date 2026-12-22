// Der Raum: Schreibtisch, Wand, Lampe und ein paar stille Requisiten.
import * as THREE from 'three';
import { Build, V, box, cyl, sph, lathe, spline, tube, rod, torus, rng } from './kit.js';

export function makeEnv(renderer) { // kleine Lichtszene nur für Spiegelungen
  const s = new THREE.Scene(), p = (col, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p; void main(){ float h=p.y*.5+.5; vec3 c=mix(vec3(.10,.065,.04), vec3(.62,.44,.29), smoothstep(.25,.75,h)); gl_FragColor=vec4(c,1.);}' })));
  p('#ffdca8', 14, 9, 7, 16, 18, 4); p('#fff1dc', 5, 5, 16, -22, 8, 14); p('#fff1dc', 5, 5, 16, -16, 8, 20); p('#bfe0ff', 2.2, 14, 8, -10, 14, -20); p('#ffcf9a', 3, 20, 3, 6, 3, 26);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, 0.015).texture; g.dispose(); return t;
}

export function makeRoom(TX) {
  const room = new THREE.Group();
  const wood = TX.plank.clone(); wood.repeat.set(0.05, 0.05); const woodB = TX.plankB.clone(); woodB.repeat.set(0.05, 0.05);
  const deskM = new THREE.MeshPhysicalMaterial({ color: '#cfa274', map: wood, bumpMap: woodB, bumpScale: 0.7, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.35 });
  const boards = new THREE.Group(); // einzelne Bretter mit schmalen Fugen
  for (let i = 0; i < 5; i++) {
    const g = new THREE.BoxGeometry(110, 1.4, 7.9), U = g.attributes.uv, P = g.attributes.position; g.translate(0, -0.7, 0);
    for (let k = 0; k < P.count; k++) U.setXY(k, P.getX(k) + i * 13.7, (P.getZ(k) + P.getY(k)) * 1.6 + i * 9.1);
    const m = new THREE.Mesh(g, deskM); m.position.z = -14 + i * 7.95; m.receiveShadow = true; boards.add(m);
  }
  room.add(boards);
  const front = new THREE.Mesh(new THREE.BoxGeometry(108, 30, 0.8), new THREE.MeshStandardMaterial({ color: '#39434a', roughness: 0.7 })); front.position.set(0, -16.5, 20.6); room.add(front);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(190, 110), new THREE.MeshStandardMaterial({ color: '#dbbd98', map: TX.plasterC, bumpMap: TX.plaster, bumpScale: 1.4, roughness: 0.95 })); wall.position.set(0, 30, -19); wall.receiveShadow = true; room.add(wall);
  const skirting = new THREE.Mesh(new THREE.BoxGeometry(190, 0.9, 0.6), new THREE.MeshStandardMaterial({ color: '#b98c5e', roughness: 0.6 })); skirting.position.set(0, 0.45, -18.6); skirting.receiveShadow = true; room.add(skirting);

  // Schreibtischlampe rechts hinten
  const L = new Build();
  L.add(lathe(spline([[0, 0], [2.6, 0], [2.7, 0.25], [2.2, 0.5], [0.6, 0.7], [0.35, 1.2], [0.3, 1.6]], 40), 48), 'brass', '#c9974a');
  L.add(cyl(0.22, 0.22, 11, 20), 'brass', '#c9974a', [0, 1, 0]);
  for (const y of [4.5, 9.5]) L.add(sph(0.42), 'brass', '#d8a758', [0, y, 0]);
  room.lamp = L.finish(); room.lamp.position.set(18.6, 0, -10.5); room.add(room.lamp);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 6.0, 6.4, 64, 1, true), new THREE.MeshStandardMaterial({ color: '#f0cf9c', emissive: '#ff9d45', emissiveIntensity: 0.62, roughness: 0.9, side: THREE.DoubleSide, bumpMap: TX.fibre, bumpScale: 1 }));
  shade.position.set(18.6, 14.6, -10.5); room.add(shade);
  const B = new Build(); B.add(torus(6.0, 0.12, 64, 8), 'brass', '#c9974a', [0, -3.2, 0], [Math.PI / 2, 0, 0]); B.add(torus(3.2, 0.1, 64, 8), 'brass', '#c9974a', [0, 3.2, 0], [Math.PI / 2, 0, 0]); B.add(sph(0.95), 'glow', '#ffe9c4', [0, -1, 0]);
  const rim = B.finish({ ao: 0 }); rim.position.copy(shade.position); room.add(rim);

  // Links: Bücherstapel mit Tintenfass, rechts vorn: Brille und Bleistift
  const D = new Build(), bk = (x, y, z, w, h, d, col, ry) => D.at([x, y, z], [0, ry, 0], 1, () => {
    D.add(box(w, 0.14, d, 0.05), 'paint', col); D.add(box(w, 0.14, d, 0.05), 'paint', col, [0, h - 0.14, 0]); D.add(box(0.2, h, d, 0.08), 'paint', col, [-w / 2 + 0.05, 0, 0]);
    D.add(box(w - 0.35, h - 0.28, d - 0.35), 'matte', '#ead9b4', [0.02, 0.14, 0]); for (const k of [-0.32, 0.32]) D.add(box(0.03, h * 0.9, 0.08), 'brass', '#d8a94a', [-w / 2 - 0.055, h * 0.05, d * k]);
    D.add(box(0.02, h * 0.6, d * 0.3), 'brass', '#d8a94a', [-w / 2 - 0.055, h * 0.2, 0]);
  });
  bk(-20, 0, -9.5, 9, 1.5, 6.6, '#7b2d2a', 0.12); bk(-19.6, 1.5, -9.3, 8.2, 1.2, 6, '#2f5a4a', -0.08); bk(-20.2, 2.7, -9.6, 7.6, 1.35, 5.6, '#c08a3e', 0.22);
  D.at([-19.6, 4.05, -9.3], [0, 0.4, 0], 1, () => { // Tintenfass mit Feder
    D.add(lathe(spline([[0, 0], [1, 0], [1.1, 0.3], [1.0, 1.0], [0.5, 1.35], [0.45, 1.7]], 30), 36), 'gloss', '#1d3557'); D.add(torus(0.46, 0.07, 30, 8), 'brass', '#d8a94a', [0, 1.7, 0], [Math.PI / 2, 0, 0]);
    D.add(tube([[0, 1.2, 0], [0.5, 3, 0], [1.4, 5, 0.1]], 0.05, 20, 6), 'paint', '#f5efe2');
    const N = 34; for (let i = 0; i < N; i++) { const t = i / N, x = 0.5 + 1.1 * t, y = 2.9 + 2.6 * t, l = Math.sin(Math.PI * (0.12 + t * 0.86)) * 0.75; for (const s of [-1, 1]) D.add(rod([x, y, 0.05], [x + s * l * 0.75 + 0.25, y + 0.45 - s * 0.22, 0.05 + s * 0.05], 0.035, 5, 0.008), 'paint', i % 2 ? '#f7f2e6' : '#e3d9c4'); }
  });
  D.at([-14.4, 0, 9.4], [0, 0.5, 0], 1, () => { D.add(rod([-3, 0.24, 0], [2.4, 0.24, 0], 0.24, 6), 'paint', '#d8a22e'); D.add(rod([2.4, 0.24, 0], [3.05, 0.24, 0], 0.24, 14, 0.05), 'paint', '#ecd2a2'); D.add(rod([2.92, 0.24, 0], [3.12, 0.24, 0], 0.07, 8, 0.01), 'paint', '#222'); D.add(rod([-3.5, 0.24, 0], [-3, 0.24, 0], 0.25, 14), 'brass', '#d8a94a'); D.add(rod([-3.95, 0.24, 0], [-3.5, 0.24, 0], 0.23, 14), 'paint', '#c0605a'); });
  D.at([15.6, 0, 8.4], [0, -0.5, 0], 1, () => { // Brille
    for (const s of [-1, 1]) { D.add(torus(1.05, 0.09, 48, 8), 'brass', '#caa04d', [s * 1.35, 1.08, 0]); D.add(new THREE.CircleGeometry(1.0, 40), 'glass', '#ffffff', [s * 1.35, 1.08, 0]); D.add(tube([[s * 2.4, 1.3, 0], [s * 2.5, 1.32, -1], [s * 2.4, 1.0, -3.6], [s * 2.25, 0.1, -4.4]], 0.07, 24, 6), 'brass', '#caa04d'); }
    D.add(tube([[-0.36, 1.25, 0], [0, 1.45, 0.08], [0.36, 1.25, 0]], 0.08, 12, 6), 'brass', '#caa04d');
  });
  room.add(D.finish({ ao: 0.5 }));
  // weiche Kontaktschatten
  const sh = (x, z, w, d, o = 0.6, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: TX.blob, transparent: true, opacity: o, depthWrite: false })); m.position.set(x, 0.012, z); m.rotation.y = ry; room.add(m); return m; };
  sh(-20, -9.4, 13, 10, 0.75); sh(18.6, -10.5, 8, 8, 0.7); sh(-14.4, 9.5, 8.5, 1.6, 0.5, 0.5);
  room.bookShadow = sh(0, 0, 28, 20, 0.85);

  // Licht
  const key = new THREE.SpotLight('#ffdcae', 1500, 90, 0.62, 0.75, 1.75); key.position.set(19, 31, 15); key.target.position.set(-1, 2, -1);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 12; key.shadow.camera.far = 70; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.radius = 5;
  const lampL = new THREE.PointLight('#ffb566', 420, 60, 1.75); lampL.position.set(18.6, 13.4, -9.4);
  const rimL = new THREE.DirectionalLight('#a9cfff', 1.1); rimL.position.set(-18, 16, -12);
  const hemi = new THREE.HemisphereLight('#ffe6c6', '#7a5537', 0.42);
  const fill = new THREE.DirectionalLight('#ffe9d2', 0.32); fill.position.set(-12, 12, 26);
  room.add(key, key.target, lampL, rimL, hemi, fill); room.key = key;
  return room;
}
