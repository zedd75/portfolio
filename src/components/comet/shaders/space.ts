import { pointSizeChunk } from "./common";

/**
 * Étoiles lointaines : peu nombreuses, faibles, quelques-unes plus brillantes.
 * Scintillement très lent. Graines : x = éclat, y = vitesse, z = phase, w = température.
 */
export const starsVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec3 uCold;
  uniform vec3 uWarm;

  attribute vec4 aSeed;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float bright = pow(aSeed.x, 5.0);
    float twinkle = 0.8 + 0.2 * sin(uTime * (0.3 + aSeed.y * 1.2) + aSeed.z * 6.2831);
    vAlpha = mix(0.18, 1.0, bright) * twinkle;
    vColor = mix(uCold, uWarm, step(0.93, aSeed.w));
    gl_PointSize = mix(1.2, 3.6, bright) * uPixelRatio;
  }
`;

/**
 * Poussière proche qui défile lentement : c'est elle qui donne la sensation
 * que la comète file vers le Soleil (parallaxe de mouvement).
 */
export const spaceDustVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform float uAlpha;
  /** 0 = nuage uniforme ; 1 = plus dense près de l'axe de la comète. */
  uniform float uFocus;
  uniform vec3 uColor;
  uniform vec3 uBox;

  attribute vec4 aSeed;

  varying vec3 vColor;
  varying float vAlpha;

  ${pointSizeChunk}

  void main() {
    vec3 p = (aSeed.xyz - 0.5) * uBox * 2.0;
    p.x = mod(p.x - uTime * uSpeed * (0.6 + 0.8 * aSeed.w) + uBox.x, uBox.x * 2.0) - uBox.x;

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float edge = 1.0 - smoothstep(0.7, 1.0, abs(p.x) / uBox.x);
    vec2 yz = p.yz / uBox.yz;
    float focus = mix(1.0, exp(-dot(yz, yz) * 3.0), uFocus);
    vAlpha = edge * focus * uAlpha * (0.4 + 0.6 * aSeed.w);
    vColor = uColor;
    gl_PointSize = pointSize(uSize * (0.6 + 0.8 * aSeed.w), uPixelRatio, mvPosition);
  }
`;
