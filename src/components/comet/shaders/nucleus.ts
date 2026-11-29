import { noiseChunk } from "./noise";

/**
 * Noyau : bloc de glace sale, éclairé dur par le Soleil.
 * Surface procédurale : taches de roche, glace claire, et un réseau de
 * fissures givrées qui s'illuminent (le côté « vivant » de la référence),
 * plus un liseré glacé sur le contour (effet de Fresnel).
 */
export const nucleusVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying vec3 vObject;

  void main() {
    vObject = position;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorldPosition = world.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const nucleusFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDir;
  uniform vec3 uRock;
  uniform vec3 uIce;
  uniform vec3 uFrost;
  uniform float uScale;

  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying vec3 vObject;

  ${noiseChunk}

  void main() {
    vec3 q = vObject * uScale;
    vec3 n = normalize(vNormal);
    vec3 v = normalize(cameraPosition - vWorldPosition);

    /* Matière : roche sombre et plaques de glace. */
    float patches = fbm3(q * 2.2);
    vec3 albedo = mix(uRock, uIce, smoothstep(0.4, 0.7, patches));

    /* Fissures : crêtes du bruit, fines et lumineuses, qui pulsent lentement. */
    float ridge = 1.0 - abs(fbm3(q * 3.2 + 3.1) * 2.0 - 1.0);
    float cracks = pow(ridge, 14.0);
    float pulse = 0.75 + 0.25 * sin(uTime * 0.8 + patches * 9.0);

    float ndl = dot(n, uSunDir);
    float light = max(ndl, 0.0) * (0.7 + 0.6 * fbm3(q * 5.0));
    float wrap = ndl * 0.5 + 0.5;
    /* Liseré glacé : suit exactement la silhouette, même quand le noyau tourne. */
    float rim = pow(1.0 - max(dot(n, v), 0.0), 2.6);

    /* Valeurs volontairement retenues : le bloom ajoute la lumière ensuite,
       et un noyau trop clair devient une « pilule » blanche sans relief. */
    /* Glace en partie translucide : elle garde une lueur propre même à l'ombre. */
    vec3 color = albedo * (0.14 + light * 1.05);
    color += uFrost * cracks * pulse * (0.35 + 0.65 * wrap) * 1.25;
    color += uFrost * rim * (0.65 + 0.35 * wrap) * 1.3;
    color += uFrost * pow(max(ndl, 0.0), 18.0) * 0.25;

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
