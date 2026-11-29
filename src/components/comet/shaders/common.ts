/**
 * Fragment partagé par toutes les particules : un point doux (profil gaussien)
 * plutôt qu'un carré ou un disque net, pour un rendu gazeux et non « pixel ».
 */
export const softPointFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r2 = dot(c, c);
    if (r2 > 0.25) discard;
    float a = exp(-r2 * 18.0);
    gl_FragColor = vec4(vColor, vAlpha * a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Taille apparente d'un point selon sa distance à la caméra. */
export const pointSizeChunk = /* glsl */ `
  float pointSize(float base, float pixelRatio, vec4 mvPosition) {
    return base * pixelRatio * (10.0 / max(-mvPosition.z, 0.1));
  }
`;
