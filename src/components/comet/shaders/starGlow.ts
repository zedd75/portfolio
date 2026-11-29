/**
 * Éclat d'une étoile : un cœur net, un halo chaud, et deux aigrettes très
 * fines (horizontale et verticale) comme sur les photos au télescope.
 * L'éclat « respire » lentement.
 */
export const starGlowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const starGlowFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uCore;
  uniform vec3 uGlow;
  uniform float uIntensity;

  varying vec2 vUv;

  void main() {
    vec2 q = vUv - 0.5;
    float r = length(q) * 2.0;

    float core = exp(-r * r * 260.0) * 1.4;
    float halo = exp(-r * 7.0) * 0.45;
    float spikes = (exp(-abs(q.y) * 220.0) * exp(-abs(q.x) * 7.0)
                  + exp(-abs(q.x) * 220.0) * exp(-abs(q.y) * 7.0)) * 0.35;

    float breathe = 0.88 + 0.12 * sin(uTime * 0.6);
    float mask = smoothstep(0.5, 0.3, max(abs(q.x), abs(q.y)));
    vec3 color = (uCore * core + uGlow * (halo + spikes)) * breathe * mask * uIntensity;

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
