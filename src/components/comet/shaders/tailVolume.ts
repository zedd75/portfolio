import { noiseChunk } from "./noise";

/**
 * Voile fibreux d'une queue : une bande subdivisée, déformée sur la carte
 * graphique (largeur qui s'ouvre, courbure), dessinée avec un bruit étiré
 * dans le sens de la queue. Le bruit défile : les fibres coulent vers l'arrière.
 * Plusieurs bandes croisées autour de l'axe donnent du volume sous tous les angles.
 * aUV : x = position le long de la queue (0 au noyau, 1 au bout), y = travers (-1..1).
 */
export const tailVolumeVertex = /* glsl */ `
  uniform float uLength;
  uniform float uWidth;
  uniform float uGrowth;
  uniform float uFlare;
  uniform float uNeck;
  uniform float uNeckTaper;
  uniform float uCurve;
  uniform float uAngle;

  attribute vec2 aUV;

  varying vec2 vUv;

  void main() {
    float d = aUV.x * uLength;
    /* Ouverture : droite si uFlare = 0, sinon de plus en plus rapide (exponentielle) :
       serrée près du noyau, puis l'éventail s'ouvre franchement vers le bout. */
    float spread = uFlare > 0.0 ? (exp(uFlare * d) - 1.0) / uFlare : d;
    /* Départ élargi (uNeck) qui s'affine en s'éloignant du noyau. */
    float halfWidth = uWidth + spread * uGrowth + uNeck * exp(-d * uNeckTaper);
    float bend = d * d * uCurve;
    vec2 across = vec2(cos(uAngle), sin(uAngle)) * aUV.y * halfWidth;

    vec3 p = vec3(-d, -bend + across.x, across.y + bend * 0.25);
    vUv = aUV;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const tailVolumeFragment = /* glsl */ `
  uniform float uTime;
  uniform float uFlow;
  uniform float uFiber;
  uniform float uStretch;
  uniform float uIntensity;
  uniform float uSeed;
  uniform vec3 uNear;
  uniform vec3 uMid;
  uniform vec3 uFar;

  varying vec2 vUv;

  ${noiseChunk}

  void main() {
    float u = vUv.x;
    float v = vUv.y;
    float t = uTime * uFlow;

    /* Fibres : bruit très étiré le long de la queue, qui défile vers l'arrière. */
    /* Deux octaves seulement : ces voiles couvrent une grande partie de l'écran,
       chaque calcul par pixel compte. */
    float f1 = noise2(vec2(u * uStretch - t, v * uFiber + uSeed)) * 0.65
             + noise2(vec2(u * uStretch * 2.1 - t * 1.3, v * uFiber * 2.2 + uSeed * 1.7)) * 0.35;
    float f2 = noise2(vec2(u * uStretch * 3.0 - t * 1.6, v * uFiber * 2.4 + uSeed * 3.1));
    float fibers = smoothstep(0.38, 0.85, f1) * (0.45 + 0.55 * f2);

    /* Bouffées lentes : la queue « respire ». */
    float puff = noise2(vec2(u * 2.2 - t * 0.45, v * 1.8 + uSeed * 0.7));

    float edge = pow(max(1.0 - abs(v), 0.0), 1.7);
    float along = smoothstep(0.0, 0.035, u) * pow(1.0 - u, 1.35);
    float alpha = edge * along * (0.08 + 0.92 * fibers) * (0.5 + 0.7 * puff);

    /* Racine plus dense et plus claire, au contact de la coma. */
    alpha += exp(-u * 22.0) * pow(edge, 3.0) * 0.35;

    vec3 color = mix(uNear, uMid, smoothstep(0.0, 0.3, u));
    color = mix(color, uFar, smoothstep(0.3, 1.0, u));

    gl_FragColor = vec4(color * alpha * uIntensity, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
