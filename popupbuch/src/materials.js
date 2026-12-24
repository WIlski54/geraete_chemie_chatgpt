import * as THREE from 'three';
// Glanzlichter begrenzen: sonst bläst der Leuchteffekt einzelne Pixel zu weißem Nebel auf
THREE.ShaderChunk.opaque_fragment = 'outgoingLight = min(vec3(4.5), outgoingLight);\n' + THREE.ShaderChunk.opaque_fragment;
export const mats = {};
export const uni = { time: { value: 0 }, lit: { value: 0 }, flame: { value: 0 } };

export function glassPatch(m, base, edge, power = 2.2) {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
      float fr = pow(1.0 - saturate(abs(dot(normalize(vViewPosition), normal))), ${power.toFixed(2)});
      float sp = dot(reflectedLight.directSpecular + reflectedLight.indirectSpecular, vec3(0.333));
      diffuseColor.a = clamp(mix(${base.toFixed(3)}, ${edge.toFixed(3)}, fr) + sp * 0.9, 0.0, 1.0) * opacity;
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'g' + base + edge + power;
}

export function makeMaterials(T) {
  const S = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  const P = (o) => new THREE.MeshPhysicalMaterial({ vertexColors: true, ...o });
  const reg = (name, m, ud = {}) => { mats[name] = m; Object.assign(m.userData, ud); m.name = name; return m; };

  reg('paint', S({ roughness: 0.55 }));
  reg('matte', S({ roughness: 0.9 }));
  reg('gloss', P({ roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15 }));
  reg('enamel', P({ roughness: 0.32, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.12 }));
  reg('brass', S({ roughness: 0.26, metalness: 1 }));
  reg('steel', S({ roughness: 0.24, metalness: 1 }));
  reg('wood', S({ roughness: 0.55, map: T.wood, bumpMap: T.woodB, bumpScale: 0.6 }), { tri: 0.32 });
  reg('stone', S({ roughness: 0.86, map: T.stone, bumpMap: T.stoneB, bumpScale: 2.2 }), { tri: 0.42 });
  reg('smoothstone', S({ roughness: 0.75, map: T.speck, bumpMap: T.plaster, bumpScale: 0.5 }), { tri: 0.7 });
  reg('slate', S({ roughness: 0.6, metalness: 0.15, map: T.speck, bumpMap: T.stoneB, bumpScale: 1.6 }), { tri: 1.1 });

  // Glas: billig und schön – durchsichtig in der Mitte, dichte Kante, Spiegelungen bleiben deckend
  const glass = P({ color: '#eefaff', roughness: 0.04, metalness: 0, transparent: true, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.7, ior: 1.7 });
  glassPatch(glass, 0.05, 0.62);
  reg('glass', glass, { cast: false, receive: false, order: 5, noAO: true });
  const bottle = P({ roughness: 0.08, transparent: true, side: THREE.FrontSide, envMapIntensity: 1.4 });
  glassPatch(bottle, 0.72, 0.95);
  reg('bottle', bottle, { order: 3, noAO: true });

  const liquid = P({ roughness: 0.12, transparent: true, opacity: 0.88, envMapIntensity: 0.8, side: THREE.FrontSide });
  liquid.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `
      float lf = 1.0 - saturate(dot(normalize(vViewPosition), normal));
      totalEmissiveRadiance += vColor.rgb * (0.22 + 0.5 * lf * lf);`);
  };
  reg('liquid', liquid, { cast: false, order: 1, noAO: true });

  const cry = P({ roughness: 0.06, transparent: true, envMapIntensity: 1.8, clearcoat: 1, flatShading: true });
  cry.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb * (0.18 + 0.8 * pow(1.0 - saturate(dot(normalize(vViewPosition), normal)), 2.0));'); };
  cry.opacity = 0.9; reg('crystal', cry, { order: 2, noAO: true });

  // weiches, leicht durchleuchtetes Material für Zellen
  const soft = P({ roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.3 });
  soft.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `
      float sf = 1.0 - saturate(dot(normalize(vViewPosition), normal));
      totalEmissiveRadiance += vColor.rgb * (0.10 + 0.55 * sf * sf * sf);`);
  };
  reg('soft', soft, { noAO: true });
  const peb = P({ roughness: 0.38, clearcoat: 0.4, clearcoatRoughness: 0.3, map: T.pebble, bumpMap: T.pebble, bumpScale: 3 }); peb.onBeforeCompile = soft.onBeforeCompile; reg('pebble', peb, { noAO: true }); // Membranfläche aus dicht gepackten Köpfen
  const mem = P({ roughness: 0.1, transparent: true, depthWrite: false, side: THREE.FrontSide, envMapIntensity: 1.3, iridescence: 0.7, iridescenceIOR: 1.4 });
  glassPatch(mem, 0.02, 0.5, 2.6);
  reg('membrane', mem, { cast: false, receive: false, order: 6, noAO: true });
  const vac = P({ roughness: 0.08, transparent: true, opacity: 1, side: THREE.FrontSide, envMapIntensity: 1.2 });
  glassPatch(vac, 0.5, 0.95, 1.6);
  reg('vacuole', vac, { cast: false, order: 2, noAO: true });

  // leuchtend (Fenster, Glühfäden)
  reg('glow', new THREE.MeshBasicMaterial({ vertexColors: true }), { cast: false, receive: false, noAO: true });
  reg('window', new THREE.MeshBasicMaterial({ vertexColors: true }), { cast: false, receive: false, noAO: true });

  const flame = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { time: uni.time, k: uni.flame },
    vertexShader: `uniform float time, k; attribute vec3 color; varying vec3 c; varying float h; varying vec3 n, v;
      void main(){ c = color; h = uv.y; vec3 p = position;
        float w = h*h*0.10; p.x += sin(time*17.0 + p.y*5.0)*w*0.35 + sin(time*9.1)*w*0.3; p.z += cos(time*14.0 + p.y*6.0)*w*0.35;
        vec4 mv = modelViewMatrix*vec4(p,1.0); n = normalize(normalMatrix*normal); v = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform float k; varying vec3 c; varying float h; varying vec3 n, v;
      void main(){ float e = pow(1.0-abs(dot(normalize(n),normalize(v))), 1.3); gl_FragColor = vec4(c*(0.35+1.5*e)*(1.0-h*h*0.92)*1.5*k, 1.0); }`,
  });
  reg('flame', flame, { cast: false, receive: false, order: 4, noAO: true });
  return mats;
}
