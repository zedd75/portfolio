/**
 * Noyau rocheux : l'image du modèle porte déjà la roche et la glace (ombres comprises).
 * On y ajoute seulement un peu de lumière du Soleil et le liseré glacé de la silhouette,
 * pour qu'il appartienne à la même scène que la coma et les queues.
 */
export const rockVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vUv = uv;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const rockFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uSunDir;
  uniform vec3 uFrost;
  uniform float uExposure;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vec3 albedo = texture2D(uMap, vUv).rgb;
    vec3 n = normalize(vNormal);
    float ndl = dot(n, uSunDir);
    float rim = pow(1.0 - max(dot(n, normalize(vView)), 0.0), 2.6);

    /* Retenu : le bloom ajoute la lumière ensuite (voir le noyau dessiné). */
    vec3 color = albedo * uExposure * (0.8 + 0.4 * max(ndl, 0.0));
    color += uFrost * rim * (0.12 + 0.2 * (ndl * 0.5 + 0.5));

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
