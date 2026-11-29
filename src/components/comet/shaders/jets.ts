import { pointSizeChunk } from "./common";

/**
 * Jets de dégazage : la glace du noyau, chauffée côté Soleil, s'échappe en
 * jets fins qui sont ensuite rabattus vers l'arrière par le vent solaire.
 * aDir = direction de départ (précalculée, côté Soleil).
 */
export const jetsVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uRadius;
  uniform float uReach;
  uniform float uPush;
  uniform vec3 uColor;

  attribute vec4 aSeed;
  attribute vec3 aDir;

  varying vec3 vColor;
  varying float vAlpha;

  ${pointSizeChunk}

  void main() {
    float life = fract(aSeed.x + uTime * uSpeed * (0.6 + 0.8 * aSeed.z));
    vec3 p = aDir * (uRadius + life * uReach) + vec3(-1.0, 0.0, 0.0) * life * life * uPush;

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    vAlpha = smoothstep(0.0, 0.08, life) * pow(1.0 - life, 2.0) * (0.3 + 0.7 * aSeed.w) * 0.6;
    vColor = uColor;
    gl_PointSize = pointSize(uSize * (0.6 + life), uPixelRatio, mvPosition);
  }
`;
