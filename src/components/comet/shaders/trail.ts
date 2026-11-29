import { pointSizeChunk } from "./common";

/**
 * Traînée au survol : chaque grain naît sous la souris, dérive doucement
 * puis est rabattu vers la gauche, comme la poussière des queues.
 * Tout est calculé à partir de l'heure de naissance : aucun calcul côté JS.
 */
export const trailVertex = /* glsl */ `
  uniform float uTime;
  uniform float uLife;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec3 uGold;
  uniform vec3 uIce;

  attribute vec3 aOrigin;
  attribute vec3 aVelocity;
  attribute vec2 aBirth; /* x = heure de naissance, y = graine (couleur, taille) */

  varying vec3 vColor;
  varying float vAlpha;

  ${pointSizeChunk}

  void main() {
    float age = uTime - aBirth.x;
    float t = clamp(age / uLife, 0.0, 1.0);
    float alive = step(0.0, age) * step(age, uLife);

    vec3 p = aOrigin + aVelocity * age + vec3(-0.45, -0.05, 0.0) * age * age;
    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    vAlpha = alive * smoothstep(0.0, 0.04, age) * pow(1.0 - t, 2.2) * 0.75;
    vColor = mix(uGold, uIce, step(0.55, aBirth.y));
    gl_PointSize = alive * pointSize(uSize * (0.5 + aBirth.y) * (1.0 - 0.4 * t), uPixelRatio, mvPosition);
  }
`;
