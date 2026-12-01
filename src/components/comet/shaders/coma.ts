/**
 * Coma : la lueur bleue qui enveloppe le noyau.
 * Elle épouse le bord du noyau (anneau lumineux) au lieu de le recouvrir :
 * la glace et ses fissures restent visibles au centre. Un voile plus large
 * et très faible s'étire côté queues.
 */
export const comaVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const comaFragment = /* glsl */ `
  uniform vec3 uInner;
  uniform vec3 uOuter;
  uniform float uIntensity;
  /** Rayon apparent du noyau, dans l'unité du plan (0 = centre, 1 = bord). */
  uniform float uNucleus;
  /** Raideur du fondu autour du noyau : forte = anneau serré, faible = halo diffus. */
  uniform float uFalloff;
  /** Début du creux central, en part du rayon (près de 1 = bord net, plus bas = fondu doux). */
  uniform float uHollow;
  uniform float uHug;

  varying vec2 vUv;

  void main() {
    vec2 q = vUv - 0.5;

    /* Lueur collée au noyau : parfaitement CENTRÉE (distance non déformée).
       Le liseré net est dessiné par le noyau lui-même (effet de Fresnel),
       qui suit sa vraie silhouette ; ici, seulement un fondu doux.
       Pour un noyau irrégulier (rocher), le fondu est plus large et plus doux :
       un anneau rond autour d'une forme qui ne l'est pas ferait une « bulle ». */
    float r = length(q) * 2.0;
    float outside = max(r - uNucleus, 0.0);
    float hollow = smoothstep(uNucleus * uHollow, uNucleus * 1.02, r);
    float hug = exp(-outside * uFalloff) * hollow * uHug;

    /* Voile large, lui étiré côté queues (à gauche) : la coma est poussée par le vent solaire. */
    vec2 p = q;
    p.x *= p.x > 0.0 ? 1.15 : 0.75;
    float wide = exp(-length(p) * 2.0 * 3.4) * 0.2;

    float mask = smoothstep(0.5, 0.28, max(abs(q.x), abs(q.y)));
    vec3 color = (mix(uInner, uOuter, smoothstep(0.0, 0.08, outside)) * hug * 0.5 + uOuter * wide) * mask * uIntensity;
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
