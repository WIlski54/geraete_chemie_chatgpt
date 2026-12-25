// Glas mit dunklem Rand: auf hellem Papier sonst kaum zu sehen. Vor dunklem Grund (dunkel = 0) leuchtet der Rand hell.
import * as THREE from 'three';
import { mats } from '../materials.js';
export const dunkel = { value: 1 };
export function glas() {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, color: '#eefaff', roughness: 0.04, transparent: true, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6, ior: 1.6 }); m.name = 'glass'; Object.assign(m.userData, mats.glass.userData); mats.glass = m;
  m.onBeforeCompile = (s) => { s.uniforms.dunkel = dunkel; s.fragmentShader = 'uniform float dunkel;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
    float fr = pow(1.0 - saturate(abs(dot(normalize(vViewPosition), normal))), 1.7), up = abs((vec4(normal, 0.0) * viewMatrix).y);
    float sp = dot(reflectedLight.directSpecular + reflectedLight.indirectSpecular, vec3(0.333)) * (1.0 - 0.86 * smoothstep(0.93, 1.0, up));
    outgoingLight = mix(outgoingLight, vec3(0.045, 0.12, 0.16) + reflectedLight.directSpecular * 0.6, dunkel * smoothstep(0.12, 0.75, fr));
    diffuseColor.a = clamp(mix(mix(0.05, 0.09, dunkel), mix(0.62, 0.86, dunkel), fr) + sp * 0.8, 0.0, 1.0) * opacity;
    #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'laborglas';
}
