import { pointSizeChunk } from "./common";

/**
 * Queue ionique (gaz) : droite, fine, bleue, poussée par le vent solaire.
 * Les particules sont regroupées en filaments qui ondulent légèrement,
 * comme le plasma des vraies queues ioniques.
 * Graines : x = phase de vie, y = angle du filament, z = vitesse, w = rayon/éclat.
 */
export const ionTailVertex = /* glsl */ `
  uniform float uTime;
  uniform float uLength;
  uniform float uSpeed;
  uniform float uSize;
  uniform float uStart;
  uniform float uTaper;
  uniform float uPixelRatio;
  uniform vec3 uCore;
  uniform vec3 uTip;

  attribute vec4 aSeed;

  varying vec3 vColor;
  varying float vAlpha;

  ${pointSizeChunk}

  void main() {
    float life = fract(aSeed.x + uTime * uSpeed * (0.75 + 0.5 * aSeed.z));
    float d = life * uLength;

    float angle = aSeed.y * 6.28318530718;
    /* Départ large (toute la hauteur du rocher) qui s'affine vite (uTaper), puis la queue
       s'élargit à peine en s'éloignant. aSeed.w : place du filament dans la largeur. */
    float radius = (uStart * exp(-d * uTaper) + 0.015 + d * 0.028) * (0.35 + 0.65 * aSeed.w);
    float kink = sin(d * 0.55 - uTime * 0.9 + aSeed.y * 40.0) * 0.012 * d;

    vec3 p = vec3(-d, cos(angle) * radius + kink, sin(angle) * radius);
    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float fadeIn = smoothstep(0.0, 0.03, life);
    float fadeOut = pow(1.0 - life, 1.6);
    vAlpha = fadeIn * fadeOut * (0.35 + 0.65 * aSeed.w) * 0.55;
    vColor = mix(uCore, uTip, smoothstep(0.0, 0.7, life));
    gl_PointSize = pointSize(uSize * (1.0 + d * 0.04), uPixelRatio, mvPosition);
  }
`;
