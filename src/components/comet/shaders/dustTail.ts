import { pointSizeChunk } from "./common";

/**
 * Queue de poussière : large, courbe, blanc doré puis laiton.
 * Chaque grain se courbe selon sa taille (les petits grains sont plus
 * repoussés par la lumière) : c'est ce qui donne l'éventail courbé réel.
 * Graines : x = phase de vie, y = écart vertical (gaussien), z = taille de grain, w = écart en profondeur.
 */
export const dustTailVertex = /* glsl */ `
  uniform float uTime;
  uniform float uLength;
  uniform float uSpeed;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uCurve;
  uniform float uAlpha;
  uniform vec3 uNear;
  uniform vec3 uMid;
  uniform vec3 uFar;

  attribute vec4 aSeed;

  varying vec3 vColor;
  varying float vAlpha;

  ${pointSizeChunk}

  void main() {
    float life = fract(aSeed.x + uTime * uSpeed * (0.6 + 0.8 * aSeed.z));
    float d = life * uLength;

    float grain = mix(0.55, 1.45, aSeed.z);
    float bend = d * d * uCurve * grain;
    float spreadY = (aSeed.y - 0.5) * (0.04 + d * 0.22);
    float spreadZ = (aSeed.w - 0.5) * (0.03 + d * 0.12);

    vec3 p = vec3(-d, -bend + spreadY, spreadZ + bend * 0.25);
    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float fadeIn = smoothstep(0.0, 0.05, life);
    float fadeOut = pow(1.0 - life, 1.2);
    float core = 1.0 - clamp(abs(aSeed.y - 0.5) * 1.6, 0.0, 1.0);
    vAlpha = fadeIn * fadeOut * (0.25 + 0.75 * core) * uAlpha;

    vec3 col = mix(uNear, uMid, smoothstep(0.0, 0.35, life));
    vColor = mix(col, uFar, smoothstep(0.35, 1.0, life));
    gl_PointSize = pointSize(uSize * (1.0 + d * 0.09), uPixelRatio, mvPosition);
  }
`;
