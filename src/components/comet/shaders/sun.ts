import { noiseChunk } from "./noise";

/**
 * Luminaa vue de près : un petit soleil.
 * Surface : granulation qui bouillonne lentement, zones plus chaudes (facules),
 * bord assombri comme sur le vrai Soleil, liseré lumineux au limbe.
 */
export const sunSurfaceVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vObject;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = -mvPosition.xyz;
    vObject = position;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const sunSurfaceFragment = /* glsl */ `
  uniform float uTime;
  uniform float uScale;
  uniform float uIntensity;
  uniform vec3 uHot;
  uniform vec3 uWarm;
  uniform vec3 uDeep;

  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vObject;

  ${noiseChunk}

  void main() {
    vec3 p = vObject * uScale;
    float t = uTime * 0.07;

    /* Grandes cellules qui dérivent + fine granulation qui bouillonne. */
    float broad = fbm3(p * 2.4 + vec3(t, -t * 0.6, t * 0.4));
    float grain = fbm3(p * 7.5 + vec3(-t * 1.7, t * 1.2, broad * 1.5));
    float n = broad * 0.6 + grain * 0.4;

    float mu = clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0);
    float limb = pow(mu, 0.5);
    float facula = smoothstep(0.52, 0.72, n);

    /* Contraste marqué : la granulation doit rester lisible malgré le halo (bloom). */
    vec3 color = mix(uDeep, uWarm, smoothstep(0.32, 0.62, n));
    color = mix(color, uHot, facula * 0.7 + pow(mu, 6.0) * 0.2);
    color *= 0.35 + 0.75 * limb;
    color += uWarm * pow(1.0 - mu, 3.0) * 0.6;

    gl_FragColor = vec4(color * uIntensity * 0.95, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Couronne : un halo serré autour du disque, et des jets de lumière
 * irréguliers qui s'étirent lentement vers l'extérieur.
 * uDisc = rayon du disque, exprimé en fraction de la demi-largeur du plan.
 */
export const sunCoronaVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const sunCoronaFragment = /* glsl */ `
  uniform float uTime;
  uniform float uDisc;
  uniform float uIntensity;
  uniform vec3 uHot;
  uniform vec3 uWarm;
  uniform vec3 uDeep;

  varying vec2 vUv;

  ${noiseChunk}

  void main() {
    vec2 q = (vUv - 0.5) * 2.0;
    float r = length(q);
    vec2 dir = q / max(r, 1e-4);
    float d = max(r - uDisc, 0.0) / (1.0 - uDisc);

    /* Jets : bruit pris sur le cercle (sans couture), qui glisse vers l'extérieur. */
    float t = uTime * 0.05;
    float rays = fbm2Lite(dir * 3.2 + vec2(t, -t));
    float fine = noise2(dir * 14.0 + vec2(-t * 2.0, t));
    float streamers = pow(rays, 2.2) * 2.6 + fine * 0.25;

    float tight = exp(-d * 26.0) * 0.8;
    float wide = exp(-d * 5.0) * (0.18 + streamers * 0.7);
    float haze = exp(-d * 2.2) * 0.08;

    vec3 color = uHot * tight + mix(uWarm, uDeep, smoothstep(0.0, 0.6, d)) * (wide + haze);
    float mask = smoothstep(1.0, 0.75, r);
    gl_FragColor = vec4(color * mask * uIntensity, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
