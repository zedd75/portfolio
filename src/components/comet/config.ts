/**
 * Réglages de la comète, en un seul endroit.
 * Couleurs inspirées de la réalité : la queue de gaz (ions) est bleue et droite,
 * la queue de poussière renvoie la lumière du Soleil et se courbe.
 * La poussière prend un or cuivré (proche du laiton de Luminaa, en plus chaud).
 */
export const palette = {
  space: "#03050a",
  rock: "#3a4452",
  ice: "#cfe0ef",
  frost: "#bfe4ff",
  comaInner: "#eaf6ff",
  comaOuter: "#4fa3ff",
  ionCore: "#a8dcff",
  ionTip: "#2f6fd1",
  dustNear: "#ffe6c4",
  dustMid: "#d4884a",
  dustFar: "#5c2c14",
  jet: "#d9efff",
  star: "#cfe2ff",
  starWarm: "#ffd2a8",
  spaceDust: "#7f93ad",
  trailGold: "#e3a462",
  trailIce: "#bfe4ff",
} as const;

/**
 * Traînée de poussière qui suit la souris : style « tourbillons » choisi par Omar (01/12),
 * grains qui tournoient, scintillent et passent du laiton à la glace.
 */
export const trail = {
  /** Nombre maximum de grains vivants en même temps (anneau recyclé). */
  pool: 4800,
  /** Durée de vie d'un grain, en secondes. */
  life: 3.2,
  /** Distance du plan de la traînée devant la caméra. */
  depth: 4.5,
  /** Grains émis par unité de déplacement de la souris (écran normalisé). */
  density: 320,
  maxPerFrame: 30,
  /* Un peu plus gros que dans la scène : sans le bloom, les grains paraissaient plus fins. */
  size: 3,
  /**
   * Éclat des grains. Omar a gardé la luminosité de l'essai (dessinée dans la scène, avec le
   * bloom). La traînée est maintenant sur sa propre couche, sans bloom : cette valeur compense
   * pour retrouver le même rendu à l'œil.
   */
  brightness: 1.8,
} as const;

/** Repère local de la comète : le Soleil est vers +X, les queues partent vers -X. */
export const geometry = {
  /** Noyau rond et massif, comme une boule de glace. */
  nucleusRadius: 0.27,
  nucleusShape: [1.03, 0.98, 1] as const,
  nucleusRelief: 0.16,
  /**
   * Noyau rocheux (modèle fourni par Omar, allégé par outils/modeles/allege-noyau.mjs).
   * Sculpté pour être vu de face : il fait toujours face à la caméra et oscille à peine (sway, en
   * radians), il ne tourne pas sur lui-même. size : demi-largeur dans la scène.
   * Tant qu'il charge (ou s'il ne charge pas), le noyau dessiné ci-dessus reste affiché.
   */
  rock: {
    url: "/models/noyau-comete.glb",
    size: 0.36,
    sway: 0.08,
    /** Luminosité de l'image du rocher (le bloom ajoute ensuite sa lumière). */
    exposure: 1,
    /**
     * Coma autour du rocher : lueur pleine dont le centre est caché par le rocher (plan reculé de
     * « behind » derrière lui), donc elle épouse sa silhouette. (Ancien noyau rond : anneau net,
     * rayon 0,28, falloff 11, hollow 0,8, strength 1.)
     */
    coma: { radius: 0.2, falloff: 7, hollow: 0, strength: 0.8, behind: 0.15 },
  },
  /** Orientation du système : queues légèrement vers le haut-gauche et vers le fond. */
  tilt: [0, -0.35, -0.12] as const,
  /**
   * start : demi-largeur de départ, sur toute la hauteur du rocher (croquis d'Omar) ;
   * taper : vitesse à laquelle ce départ large s'affine le long de la queue.
   */
  ion: { length: 14, speed: 0.05, size: 2.4, start: 0.27, taper: 0.5 },
  /** Les grains de poussière ne sont plus qu'une étincelle : le voile fait la matière. */
  /**
   * start : écart des grains au départ (plus large que le noyau, demande d'Omar) ;
   * open et flare : ouverture légèrement exponentielle le long de la queue.
   * Au bout, la largeur reste celle d'avant (environ 2,2) : les étoiles MCP restent dégagées.
   */
  dust: { length: 10, speed: 0.022, size: 3, curve: 0.015, alpha: 0.13, start: 0.11, open: 0.124, flare: 0.1 },
  jets: { reach: 0.9, push: 1.6, speed: 0.22, size: 2.2 },
} as const;

/** Voiles fibreux des queues (la « matière » ; les particules sont l'étincelle). */
export const volumes = {
  ion: {
    length: 14,
    width: 0.05,
    growth: 0.04,
    flare: 0,
    /* Départ large qui s'affine, comme les grains bleus (geometry.ion). */
    neck: 0.27,
    neckTaper: 0.5,
    curve: 0,
    fiber: 26,
    stretch: 2.6,
    flow: 0.22,
    intensity: 0.6,
    layers: 2,
    colors: { near: "#e6f4ff", mid: "#6fb6f2", far: "#1d3f86" },
  },
  /**
   * Panache cuivré : large dès le noyau, qui s'ouvre en éventail de fibres longues.
   * Départ élargi (0,32 au lieu de 0,24) et ouverture exponentielle (flare) : plus serré
   * au milieu qu'avant, puis l'éventail s'ouvre vers le bout (environ 2,6 au lieu de 2,4).
   */
  dust: {
    length: 11,
    width: 0.32,
    growth: 0.115,
    flare: 0.1,
    neck: 0,
    neckTaper: 0,
    curve: 0.015,
    fiber: 16,
    stretch: 1.3,
    flow: 0.08,
    intensity: 1.2,
    layers: 2,
    colors: { near: "#ffe9cc", mid: "#d08446", far: "#4a2311" },
  },
} as const;

/** Grains en suspension autour de la coma, qui défilent doucement vers l'arrière. */
export const cloud = {
  box: [5.5, 1.6, 1.4] as const,
  offset: [-1.6, 0, 0] as const,
  speed: 0.6,
  size: 1.9,
  alpha: 0.35,
} as const;

/**
 * Les autres corps du système (projets). Position en coordonnées du monde.
 * Luminaa : une étoile laiton, au-dessus des queues, plus loin dans la profondeur.
 */
export const bodies = {
  /** La comète elle-même : son noyau est l'origine du repère. */
  cometstudio: {
    label: "CometStudio",
    position: [0, 0, 0] as const,
    /** Le logo d'Omar flotte juste au-dessus du halo du noyau. */
    logo: "/brand/cometstudio-logo.svg",
    logoAnchor: [0, 0.5, 0] as const,
    hitRadius: 0.45,
    /** De près, le noyau à gauche et ses queues qui filent derrière, la fenêtre à droite. */
    focus: { distance: 3.8, look: [1.05, 0.12, -0.2] as const },
  },
  /*
   * Les deux MCP : de petites étoiles prises dans la queue dorée, tout près de la comète.
   * La queue part du noyau vers (-0,93 ; 0,12 ; -0,34) dans le monde : on se place le long.
   */
  seogeo: {
    label: "Skill-MCP SEO/GEO",
    /* Sous la ligne bleue, dans les fibres dorées (zone choisie par Omar). */
    position: [-1.99, -0.11, -0.66] as const,
    /** Téléphone : nom à gauche de l'étoile, pour ne pas mordre sur le noyau. */
    portraitLabel: "left",
    /** Téléphone couché : nom sous l'étoile, à gauche du noyau. */
    shortLabel: "below",
    radius: 0.016,
    glowSize: 0.42,
    core: "#fff6e6",
    glow: "#f0b866",
    hitRadius: 0.16,
    focus: { distance: 1.5, look: [0.42, 0, -0.08] as const },
  },
  immo: {
    label: "MCP Immo",
    /* Plus loin dans la traînée, côté haut (zone choisie par Omar). */
    position: [-5.88, 0.25, -2.04] as const,
    /** Téléphone : nom au-dessus de l'étoile, hors de la ligne bleue. */
    portraitLabel: "above",
    shortLabel: "above",
    radius: 0.016,
    glowSize: 0.42,
    core: "#fff6e6",
    glow: "#f0b866",
    hitRadius: 0.16,
    focus: { distance: 1.5, look: [0.42, 0, -0.08] as const },
  },
  luminaa: {
    label: "Luminaa",
    position: [-3.35, 1.0, -2.5] as const,
    /** Téléphone (debout ou couché) : nom au-dessus du soleil, loin du logo CometStudio. */
    portraitLabel: "above",
    shortLabel: "above",
    /** Un petit soleil : disque visible de près, simple point brillant de loin. */
    radius: 0.075,
    glowSize: 1.5,
    coronaSize: 0.95,
    core: "#fff4e2",
    glow: "#d9a65a",
    sun: { hot: "#fff3d6", warm: "#ffb347", deep: "#c2410c" },
    /** Zone cliquable, plus large que l'étoile pour viser facilement. */
    hitRadius: 0.3,
    /** Zoom au clic : distance de la caméra, et décalage du regard pour laisser l'étoile à gauche de la fenêtre. */
    focus: { distance: 2.6, look: [0.55, -0.22, 0] as const },
  },
} as const;

export const camera = {
  fov: 30,
  /** Caméra rapprochée : la comète occupe le premier plan. */
  position: [1.3, 0.3, 6.6] as const,
  target: [-2.3, -0.85, 0] as const,
  /** Amplitude de la dérive lente et du léger suivi de la souris. */
  drift: 0.3,
  parallax: 0.25,
  /**
   * Écran en hauteur (téléphone) : on recule et on regarde le long de la queue,
   * qui fuit dans la profondeur. Noyau à droite en haut, les quatre projets à l'écran.
   * Cadrage calculé pour un écran 390×844, appliqué quand largeur / hauteur < 0,8.
   */
  portrait: {
    fov: 50,
    position: [4, 1.5, 7] as const,
    target: [-1, -1.6, 0] as const,
    /**
     * Haut de la caméra légèrement penché : l'image tourne et la queue monte en
     * diagonale. Les projets s'étalent alors sur la hauteur de l'écran au lieu
     * de s'entasser sur une bande étroite.
     */
    up: [-0.35, 1, 0] as const,
  },
  /**
   * Écran bas et large (téléphone tenu couché) : l'accroche occupe toute la hauteur
   * à gauche. On garde le cadrage ordinateur, un peu plus large (fov), et on décale
   * l'image vers la droite et vers le bas (fractions de l'écran) : la comète tient
   * dans la moitié droite, logo compris, sans passer derrière le texte.
   */
  short: {
    fov: 42,
    shift: [0.2, 0.08] as const,
    /** Pendant le zoom sur un projet : l'image glisse un peu à gauche, la fenêtre étant à droite. */
    focusShift: [-0.12, 0] as const,
  },
} as const;

/**
 * Image fixe (mode sans animation) : deux images faites par Omar avec Astra, une en largeur
 * (ordinateur, téléphone couché) et une en hauteur (téléphone debout). Le logo et les noms
 * sont posés par-dessus en HTML, aux emplacements des astres de l'image (coordonnées en pixels
 * de l'image d'origine). anchor : point de l'image gardé quand l'écran la recadre
 * (1, 0 = coin haut droit, où est la comète). zoom : agrandissement au-delà du recadrage.
 * star : étoile dessinée par le site (StillStar) au lieu d'être peinte dans l'image ; elle a été
 * effacée de l'illustration (outils/images/image-fixe.mjs), on peut donc la placer où l'on veut.
 * hideBefore : les noms dont l'astre tombe à gauche de cette part de l'écran sont cachés
 * (ils passeraient sous le texte de l'accroche).
 */
export const stills = {
  wide: {
    src: "/stills/comete-paysage.webp",
    width: 2000,
    height: 1000,
    anchor: [1, 0] as const,
    zoom: 1,
    hideBefore: 0,
    /** Bas-centre du logo, juste au-dessus du rocher. */
    logo: [1600, 255] as const,
    labels: {
      luminaa: { at: [1007, 100] as const, side: undefined },
      immo: { at: [635, 198] as const, side: undefined },
      /* Étoile retirée de la queue dorée (elle et son nom s'y perdaient), dessinée par le site sous
         la comète, juste au-dessus du fondu noir du bas de l'écran (choix d'Omar, 02/12). */
      seogeo: { at: [1480, 640] as const, side: undefined, star: true },
    },
  },
  /**
   * Téléphone couché : l'accroche occupe la moitié gauche. Comme la 3D (camera.short), on
   * agrandit l'image vers la droite pour que la comète et son logo tiennent à côté du texte.
   */
  short: {
    src: "/stills/comete-paysage.webp",
    width: 2000,
    height: 1000,
    anchor: [1, 0.2] as const,
    zoom: 1.2,
    /* Le soleil (vers 40 % de la largeur, en haut) et l'étoile SEO/GEO (en bas à droite) restent
       nommés ; MCP Immo, sous le texte, non. */
    hideBefore: 0.38,
    logo: [1600, 255] as const,
    labels: {
      luminaa: { at: [1007, 100] as const, side: undefined },
      immo: { at: [635, 198] as const, side: undefined },
      seogeo: { at: [1480, 640] as const, side: undefined, star: true },
    },
  },
  portrait: {
    src: "/stills/comete-portrait.webp",
    width: 1000,
    height: 2000,
    anchor: [1, 0] as const,
    zoom: 1,
    hideBefore: 0,
    logo: [800, 470] as const,
    labels: {
      luminaa: { at: [275, 238] as const, side: undefined },
      immo: { at: [242, 442] as const, side: "above" },
      seogeo: { at: [312, 632] as const, side: "below" },
    },
  },
} as const;

/** En dessous de ce rapport largeur / hauteur, on prend le cadrage portrait. */
export const PORTRAIT_RATIO = 0.8;

/** En dessous de cette hauteur d'écran (en pixels CSS), un écran large est un téléphone couché. */
export const SHORT_HEIGHT = 520;

/** Les trois mises en page de la scène : ordinateur, téléphone debout, téléphone couché. */
export type ViewMode = "wide" | "portrait" | "short";

export function viewMode(width: number, height: number): ViewMode {
  if (width / height < PORTRAIT_RATIO) return "portrait";
  return height < SHORT_HEIGHT ? "short" : "wide";
}

/** Graine fixe : la comète a toujours la même forme (rendu déterministe). */
export const SEED = 1729;
