import { pointSizeChunk } from "./common";

/**
 * Traînée au survol de la souris (style « tourbillons », choisi par Omar) : chaque grain naît
 * sous la souris, puis est porté par des remous lents (il tourne autour de son lieu de
 * naissance en s'en éloignant), scintille, et passe du laiton à la glace.
 * Quelques grands grains très pâles donnent de la profondeur (flou d'objectif).
 * Tout est calculé à partir de l'heure de naissance : aucun calcul image par image côté JS.
 */
export const trailVertex = /* glsl */ `
  uniform float uTime;
  uniform float uLife;
  uniform float uSize;
  uniform float uBrightness;
  uniform float uPixelRatio;
  uniform vec3 uGold;
  uniform vec3 uIce;

  attribute vec3 aOrigin;
  attribute vec3 aVelocity;
  attribute vec2 aBirth; /* x = heure de naissance, y = graine 0..1 */

  varying vec3 vColor;
  varying float vAlpha;

  ${pointSizeChunk}

  void main() {
    float s = aBirth.y;
    float age = uTime - aBirth.x;
    float t = clamp(age / uLife, 0.0, 1.0);
    float alive = step(0.0, age) * step(age, uLife);

    /* Remous : rotation dont le rayon grandit avec l'âge, sens selon la graine. */
    float turn = (s < 0.5 ? -1.0 : 1.0) * age * (1.1 + 1.6 * fract(s * 7.0));
    float radius = 0.09 * age * (0.6 + fract(s * 13.0));
    vec3 swirl = vec3(cos(turn + s * 40.0), sin(turn + s * 40.0), sin(turn * 0.7)) * radius;
    /* Courant d'ensemble très doux, qui ondule dans l'espace. */
    vec3 flow = vec3(
      sin(aOrigin.y * 2.1 + uTime * 0.35 + s * 6.0),
      cos(aOrigin.x * 1.7 - uTime * 0.3 + s * 4.0),
      0.0
    ) * 0.035 * age;
    vec3 p = aOrigin + aVelocity * age * (1.0 - 0.5 * t) + swirl + flow;
    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    /* Grands grains pâles : rares et teintés (laiton ou glace), jamais gris. */
    float bokeh = step(0.97, s);
    float twinkle = 0.55 + 0.45 * sin(uTime * (5.0 + 9.0 * fract(s * 3.0)) + s * 60.0);
    vAlpha = alive * smoothstep(0.0, 0.08, age) * pow(1.0 - t, 1.5) * mix(twinkle * 0.9, 0.12, bokeh) * uBrightness;
    vColor = bokeh > 0.5 ? (fract(s * 31.0) < 0.5 ? uGold : uIce)
                         : mix(uGold, uIce, smoothstep(0.15, 0.85, t + (s - 0.5) * 0.7));
    float size = uSize * (0.45 + fract(s * 5.0) * 0.8) * mix(1.0, 4.0, bokeh);
    gl_PointSize = alive * pointSize(size, uPixelRatio, mvPosition);
  }
`;
