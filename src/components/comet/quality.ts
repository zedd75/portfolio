/**
 * Deux modes :
 * 1. animé, pour tout appareil qui le supporte (ordinateur ou téléphone) :
 *    qualité adaptée à l'appareil ;
 * 2. image fixe, seulement si l'appareil ne suit pas : pas de carte graphique
 *    (rendu logiciel), ou animation mesurée trop lente (garde-fou FrameGuard),
 *    ou animations réduites demandées par la personne.
 * Forçable pour les tests avec ?q=low|medium|high et ?still dans l'adresse.
 */
export type QualityName = "low" | "medium" | "high";

export interface Quality {
  name: QualityName;
  ion: number;
  dust: number;
  jets: number;
  stars: number;
  spaceDust: number;
  /** Grains en suspension autour de la coma. */
  cloud: number;
  /** Plafond de densité de pixels (les écrans 3x coûtent très cher). */
  dpr: number;
  post: boolean;
  /** Traînée au survol : inutile sur écran tactile (pas de survol). */
  trail: boolean;
}

/* Les voiles fibreux portent maintenant la matière des queues : les particules
   ne servent plus qu'à l'étincelle, d'où des nombres plus bas qu'au début. */
export const QUALITIES: Record<QualityName, Quality> = {
  high: { name: "high", ion: 10000, dust: 9000, jets: 1600, stars: 2600, spaceDust: 380, cloud: 1800, dpr: 1.75, post: true, trail: true },
  medium: { name: "medium", ion: 6000, dust: 6000, jets: 1000, stars: 1800, spaceDust: 260, cloud: 1200, dpr: 1.5, post: true, trail: true },
  low: { name: "low", ion: 3000, dust: 3500, jets: 600, stars: 1000, spaceDust: 140, cloud: 600, dpr: 1.25, post: false, trail: false },
};

/**
 * Image fixe : une seule image est calculée, on peut donc viser la haute qualité
 * avec le post-traitement, même si ce calcul unique prend une demi-seconde.
 */
export const STILL_QUALITY: Quality = { ...QUALITIES.high, dpr: 1.5, trail: false };

function isQualityName(value: string | null): value is QualityName {
  return value === "low" || value === "medium" || value === "high";
}

/** Image fixe demandée dans l'adresse (?still), pour les tests. */
export function stillRequested(): boolean {
  return new URLSearchParams(window.location.search).has("still");
}

/** Téléphone ou tablette : écran tactile ou petit écran. */
function isMobile(): boolean {
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const smallScreen = Math.min(window.screen.width, window.screen.height) < 768;
  return coarsePointer || smallScreen;
}

/**
 * Qualité de départ selon l'appareil. Un téléphone démarre plus léger (sa puce
 * graphique et sa batterie sont plus limitées) ; s'il n'arrive pas à suivre,
 * la résolution baisse d'elle-même, puis la scène passe en image fixe.
 */
export function detectQuality(): Quality {
  const forced = new URLSearchParams(window.location.search).get("q");
  if (isQualityName(forced)) return QUALITIES[forced];

  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  if (isMobile()) return cores >= 6 && memory >= 6 ? QUALITIES.medium : QUALITIES.low;
  if (cores <= 4 || memory <= 4) return QUALITIES.medium;
  return QUALITIES.high;
}

export type WebGLSupport = "none" | "software" | "hardware";

/** Pilotes qui dessinent avec le processeur au lieu de la carte graphique (très lents). */
const SOFTWARE_RENDERERS = /swiftshader|basic render driver|llvmpipe|softpipe|software/i;

/**
 * Teste WebGL et repère le rendu logiciel (accélération matérielle désactivée,
 * machine virtuelle…). Dans ce cas la scène s'affiche en image fixe.
 */
export function detectWebGL(): WebGLSupport {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return "none";
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return SOFTWARE_RENDERERS.test(renderer) ? "software" : "hardware";
  } catch {
    return "none";
  }
}
