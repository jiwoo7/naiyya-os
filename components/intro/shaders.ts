import * as THREE from 'three'

const NOISE = /* glsl */ `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}
`

const UV_VERTEX = /* glsl */ `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

export function createEyeMaterial(side: number) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpen: { value: 0 },
      uGaze: { value: new THREE.Vector2() },
      uDilate: { value: 1 },
      uIntensity: { value: 0 },
      uPulse: { value: 0 },
      uSide: { value: side },
    },
    vertexShader: UV_VERTEX,
    fragmentShader: /* glsl */ `
      uniform float uTime, uOpen, uDilate, uIntensity, uPulse, uSide;
      uniform vec2 uGaze;
      varying vec2 vUv;
      ${NOISE}
      void main(){
        vec2 p = (vUv - 0.5) * vec2(2.0, 1.0);
        float x = p.x * uSide;
        float y = p.y - x * 0.07;
        float shape = clamp(1.0 - (x * x) / 0.81, 0.0, 1.0);
        float upper = uOpen * 0.36 * pow(shape, 0.72);
        float lower = -uOpen * 0.26 * pow(shape, 0.95);
        float aa = 0.012;
        float inside = smoothstep(-aa, aa, upper - y) * smoothstep(-aa, aa, y - lower) * step(0.002, uOpen);

        vec2 ic = vec2(uGaze.x * 0.34, uGaze.y * 0.09);
        vec2 q = p - ic;
        float r = length(q);
        float ang = atan(q.y, q.x);
        float irisR = 0.255;
        float pupilR = 0.062 * uDilate;

        float fib = fbm(vec2(ang * 7.0, r * 9.0 - uTime * 0.15));
        float streak = 0.55 + 0.45 * sin(ang * 46.0 + fib * 9.0);
        float t = clamp((r - pupilR) / (irisR - pupilR), 0.0, 1.0);
        vec3 cInner = vec3(0.86, 0.97, 1.0);
        vec3 cMid = vec3(0.28, 0.70, 1.0);
        vec3 cOuter = vec3(0.04, 0.22, 0.70);
        vec3 iris = mix(cInner, cMid, smoothstep(0.0, 0.35, t));
        iris = mix(iris, cOuter, smoothstep(0.55, 1.0, t));
        iris *= 0.55 + 0.8 * streak * (0.6 + 0.4 * fib);
        iris += vec3(0.6, 0.9, 1.0) * exp(-pow((t - 0.32) * 14.0, 2.0)) * 0.6;

        float limbal = exp(-pow((r - irisR) * 45.0, 2.0));
        float irisMask = 1.0 - smoothstep(irisR - 0.006, irisR + 0.006, r);
        float pupilMask = smoothstep(pupilR - 0.006, pupilR + 0.006, r);
        float sparkle = pow(noise(vec2(ang * 30.0, uTime * 2.0 + r * 40.0)), 12.0) * 2.0 * irisMask;

        float lidShadow = smoothstep(0.0, 0.12, upper - y);
        vec3 sclera = vec3(0.10, 0.16, 0.27) * (1.0 - smoothstep(0.2, 0.95, abs(p.x)));
        vec3 col = sclera * mix(0.3, 1.0, lidShadow);
        col = mix(col, iris * pupilMask * mix(0.35, 1.0, lidShadow), irisMask);
        col += vec3(0.2, 0.55, 1.0) * limbal * 0.8;
        col += vec3(0.9, 1.0, 1.0) * exp(-pow((r - pupilR) * 90.0, 2.0)) * 0.8;
        col += sparkle * vec3(0.8, 0.95, 1.0);
        vec2 hl = p - vec2(-0.08 + ic.x * 0.2, 0.07);
        col += vec3(1.0) * smoothstep(0.035, 0.0, length(hl * vec2(1.0, 1.3))) * 1.2;
        col *= inside;

        float edgeFade = smoothstep(0.95, 0.5, abs(x));
        float lids = (exp(-abs(y - upper) * 90.0) + exp(-abs(y - lower) * 120.0) * 0.5) * edgeFade * smoothstep(0.0, 0.1, uOpen);
        col += vec3(0.55, 0.82, 1.0) * lids;

        float d = length(vec2(p.x * 0.55, p.y));
        col += vec3(0.10, 0.34, 0.9) * exp(-d * 4.5) * 0.35;
        col *= uIntensity * (1.0 + uPulse * 1.6);

        float border = smoothstep(1.0, 0.85, abs(p.x)) * smoothstep(0.5, 0.38, abs(p.y));
        gl_FragColor = vec4(col * border, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
}

export function createFloorMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uWave: { value: 0 },
      uWaveStrength: { value: 0 },
      uPulse: { value: 0 },
      uPulseStrength: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main(){
        vec4 w = modelMatrix * vec4(position, 1.0);
        vWorld = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime, uReveal, uWave, uWaveStrength, uPulse, uPulseStrength;
      varying vec3 vWorld;
      void main(){
        vec2 p = vWorld.xz;
        float d = length(p);
        vec2 g = p * 0.7;
        float l1 = abs(fract(g.x) - 0.5);
        float l2 = abs(fract(g.x * 0.5 + g.y * 0.866) - 0.5);
        float l3 = abs(fract(g.x * 0.5 - g.y * 0.866) - 0.5);
        float m = min(l1, min(l2, l3));
        float line = 1.0 - smoothstep(0.0, 0.025, m);
        float wave = exp(-pow((d - uWave) * 1.1, 2.0)) * uWaveStrength;
        float pulse = exp(-pow((d - uPulse) * 0.7, 2.0)) * uPulseStrength;
        float fade = exp(-d * 0.09);
        vec3 base = vec3(0.006, 0.014, 0.035);
        vec3 lineCol = vec3(0.35, 0.70, 1.0);
        float sheen = exp(-d * 0.25) * 0.05 * uReveal;
        vec3 col = base + lineCol * line * (0.05 * uReveal + wave * 1.4 + pulse * 1.2) * fade;
        col += lineCol * (wave * 0.12 + pulse * 0.08 + sheen) * fade;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
}

export function createShaftMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0 }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying float vFacing;
      void main(){
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        vFacing = abs(dot(n, normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity, uTime;
      varying vec2 vUv;
      varying float vFacing;
      void main(){
        float a = smoothstep(0.0, 0.55, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
        float flicker = 0.85 + 0.15 * sin(uTime * 1.3 + vUv.y * 6.0);
        vec3 col = vec3(0.42, 0.74, 1.0) * pow(vFacing, 2.0) * a * uOpacity * flicker * 0.35;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  })
}

export function createShellMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0 } },
    vertexShader: /* glsl */ `
      varying float vRim;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        vRim = 1.0 - abs(dot(n, normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying float vRim;
      void main(){
        vec3 col = vec3(0.5, 0.82, 1.0) * pow(vRim, 3.0) * uOpacity;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  })
}
