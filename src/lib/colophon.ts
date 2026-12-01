/**
 * Page « Comment ce site est construit » : source unique de son texte.
 * Règle d'honnêteté : chaque fait vient du code, de l'historique Git ou d'une mesure datée.
 * Pas de prix ni de méthode commerciale : on raconte la méthode de travail, pas la vente.
 */

export const colophonIntro = {
  kicker: "Coulisses",
  title: "Comment ce site est construit",
  lead:
    "Un portfolio doit prouver, pas affirmer. Voici l'idée, les outils, les choix, et surtout les problèmes rencontrés en chemin, avec la façon dont je les ai réglés.",
};

export interface ColophonSection {
  title: string;
  paragraphs?: string[];
  items?: { label: string; text: string }[];
}

export const colophonSections: ColophonSection[] = [
  {
    title: "L'idée",
    paragraphs: [
      "Un petit système solaire. CometStudio, mon projet principal, est la comète au centre. Les autres projets sont des astres autour d'elle : un soleil pour Luminaa, deux petites étoiles prises dans la queue dorée pour les outils MCP. Un clic sur un astre approche la caméra et ouvre la fenêtre du projet, avec une vidéo tournée sur le vrai logiciel.",
    ],
  },
  {
    title: "Les outils",
    items: [
      { label: "Site", text: "Next.js 16 et React 19, en TypeScript. Hébergé sur Vercel." },
      { label: "3D", text: "three.js avec React Three Fiber. Les effets de lumière (bloom, grain, vignettage) passent par postprocessing." },
      { label: "Polices", text: "Instrument Serif pour les titres, Instrument Sans pour le texte : deux polices de la même famille." },
      {
        label: "Intelligence artificielle",
        text: "Construit avec Claude Code, que j'utilise depuis juillet 2026. C'est moi qui dirige : je propose les idées, je décide de ce qu'on construit et de ce qu'on corrige, je donne les retours précis jusqu'au rendu voulu. Claude Code écrit le code que je lui demande, et des scripts de contrôle vérifient le résultat. J'ai modélisé le rocher de la comète avec Astra, après plusieurs essais en 3D (comète, soleil de Luminaa, logo).",
      },
      { label: "Vidéos", text: "Filmées dans un navigateur piloté par script, curseur visible, puis montées avec ffmpeg." },
    ],
  },
  {
    title: "Les choix",
    items: [
      { label: "Lisible par Google d'abord", text: "Tout le texte, fenêtres de projets comprises, est du HTML envoyé dès le premier octet. La 3D est un décor, chargée ensuite, quand le navigateur est libre." },
      { label: "L'animation sur la carte graphique", text: "Les mouvements des queues, des grains et de la lumière sont calculés dans des shaders, pas en JavaScript image par image." },
      { label: "Des garde-fous", text: "Si un appareil peine, la finesse de l'image baisse d'elle-même. S'il ne suit toujours pas, ou s'il n'a pas de vraie carte graphique, la scène passe en image fixe." },
      { label: "Accessible", text: "Chaque astre cliquable a son vrai bouton dans le texte. Le réglage « réduire les animations » est respecté, Échap ferme les fenêtres, le focus reste visible." },
    ],
  },
  {
    title: "Les difficultés, et ce que j'en ai fait",
    items: [
      {
        label: "Mon propre navigateur ne voyait pas l'animation",
        text: "Mon Chrome dessinait sans carte graphique : chez moi, le site s'affichait toujours en image fixe. J'ai monté des contrôles dans un Chrome séparé qui utilise la vraie carte graphique, à plusieurs tailles d'écran, avec captures et vidéos à l'appui.",
      },
      {
        label: "Sur iPhone, les noms des projets se chevauchaient",
        text: "En hauteur, la scène se tassait sur une bande étroite. La caméra penche maintenant légèrement en portrait, et chaque nom se place du côté libre de son astre. Un script vérifie l'absence de chevauchement sur huit tailles de téléphone.",
      },
      {
        label: "Téléphone couché : une vidéo de 70 pixels de large",
        text: "La fenêtre de projet n'était pas pensée pour les écrans bas. Une mise en page dédiée fait passer la vidéo à près de 400 pixels, et la comète se range à droite du texte.",
      },
      {
        label: "Une belle animation, mais une simple photo",
        text: "Une version proposée par Astra était superbe, mais c'était une photo animée : illisible sur téléphone et sans astres cliquables. J'ai gardé la vraie 3D et repris sa meilleure idée, le rocher de glace.",
      },
      {
        label: "Des modèles 3D trop lourds pour ce qu'ils montrent",
        text: "Le soleil de Luminaa et le logo en 3D pesaient 330 et 700 Ko pour quelques pixels à l'écran. Je les ai écartés : le soleil reste dessiné par le code, le logo reste une image vectorielle, nette et cliquable.",
      },
      {
        label: "Une traînée de curseur trop discrète",
        text: "J'ai fait filmer quatre styles côte à côte avant d'en choisir un, les tourbillons. Elle vit sur sa propre couche, pour rester active sur toute la page, et ne calcule rien quand la souris est immobile.",
      },
    ],
  },
];

/** Mesures datées (site en ligne). À refaire si le site change beaucoup. */
export const colophonFigures = {
  measuredOn: "1er décembre 2026",
  items: [
    { value: "798 Ko", label: "téléchargés à la première visite, 3D, polices et images comprises" },
    { value: "8 Ko", label: "pour la page elle-même : le texte arrive avant tout le reste" },
    { value: "147 Ko", label: "pour le rocher de la comète, une fois compressé" },
    { value: "8", label: "tailles de téléphone contrôlées automatiquement à chaque changement" },
  ],
};
