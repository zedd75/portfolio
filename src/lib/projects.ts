/**
 * Les projets montrés dans la scène, en un seul endroit.
 * Règle d'honnêteté : uniquement des faits vérifiés dans les dépôts.
 * Règle business : on montre ce que fait le produit, jamais la stratégie (prix, prospection).
 */
export type ProjectId = "cometstudio" | "seogeo" | "immo" | "luminaa";

export interface Project {
  id: ProjectId;
  name: string;
  /** Petite ligne au-dessus du titre. */
  status: string;
  /** Deux ou trois phrases, volontairement sobres. */
  summary: string[];
  /** Explication en trois temps (facultatif) : problème, solution, technique. */
  sections?: { title: string; text: string }[];
  /** Faits courts et vérifiables. */
  facts: string[];
  /** Vidéo de démonstration (fichier dans /public/videos). null = pas encore tournée. */
  video: { src: string; poster?: string } | null;
  /** Liens vers le vrai produit, en dernière ligne. */
  links?: { label: string; href: string }[];
}

export const projects: Record<ProjectId, Project> = {
  cometstudio: {
    id: "cometstudio",
    name: "CometStudio",
    status: "Projet principal · en production",
    summary: [
      "Des sites pour restaurants, et le logiciel qui permet au restaurateur de les modifier lui-même, depuis son téléphone, entre deux services ou à chaque changement de saison.",
    ],
    sections: [
      {
        title: "Le problème",
        text: "Changer un prix, une photo ou un horaire oblige souvent à rappeler celui qui a fait le site. Alors le site n'est plus à jour.",
      },
      {
        title: "La solution",
        text: "Un espace simple : le restaurateur modifie sa carte, voit le résultat sur son site, puis publie. Sans jargon.",
      },
      {
        title: "Sous le capot",
        text: "Une seule base de code pour tous les clients : un client, c'est une configuration, une ligne en base et un compte. Une correction profite à tous le jour même.",
      },
    ],
    facts: [
      "React 19, Vite, Supabase",
      "Plus de 500 tests automatisés",
      "Droits d'accès vérifiés dans la base de données",
      /* Vérifiés dans le code de comet-studio le 02/12 (champs « en anglais », HistoriqueEditor, mfa). */
      "Carte en français et en anglais",
      "Historique : les 30 dernières versions gardées",
      "Double authentification pour les administrateurs",
    ],
    video: { src: "/videos/cometstudio-demo.mp4", poster: "/videos/cometstudio-poster.jpg" },
    links: [
      { label: "Voir CometStudio", href: "https://comet-studio.vercel.app" },
      /* Raat Rani : nouveau modèle de démonstration choisi par Omar (06/12), à la place du Doric.
         La vidéo, elle, a été tournée sur le Doric. */
      { label: "Site de démonstration : Raat Rani", href: "https://bisbis-templates.vercel.app/?client=raat-rani" },
    ],
  },
  seogeo: {
    id: "seogeo",
    name: "Skill-MCP SEO/GEO",
    status: "Outil interne · skill et MCP",
    summary: [
      "Un expert en référencement pour Claude, en deux pièces : un skill (la méthode) et un MCP (les instruments). Il audite les pages d'un site, suit sa visibilité sur Google et vérifie si ChatGPT, Gemini ou Claude le citent.",
      "Chaque réponse dit ce qui est mesuré, ce qui est estimé, et quoi faire ensuite. Je l'utilise pour CometStudio.",
    ],
    facts: ["TypeScript, tests Vitest", "23 outils", "Relié à Google Search Console"],
    video: null,
  },
  immo: {
    id: "immo",
    name: "MCP Immo",
    status: "Open source · publié sur npm",
    summary: [
      "Donnez une adresse française à un assistant IA : il retrouve les vraies ventes notariées autour, estime le bien en montrant ses comparables, calcule le rendement locatif et signale le DPE et les risques.",
      "Tout vient des données publiques de l'État, sans clé d'API.",
    ],
    facts: ["TypeScript, tests Vitest", "Licence MIT", "Données DVF, ADEME, Géorisques"],
    video: null,
    links: [
      { label: "Le code sur GitHub", href: "https://github.com/zedd75/mcp-imo" },
      { label: "Le paquet npm", href: "https://www.npmjs.com/package/mcp-immo-france" },
    ],
  },
  luminaa: {
    id: "luminaa",
    name: "Luminaa",
    status: "Projet en cours · bêta privée",
    summary: [
      "Payer au restaurant, sans attendre l'addition. Plus rapide pour le client, plus simple pour le serveur : tout le monde gagne du temps.",
      /* IA : fonction prévue de l'application, présentée ainsi à la demande d'Omar (02/12). */
      "Une IA intégrée accompagne la direction du restaurant : statistiques, conseils, points à améliorer.",
      "Un projet que je mène en parallèle de CometStudio.",
    ],
    facts: ["JavaScript natif, aucune dépendance", "Graphiques SVG faits main", "Assistant IA intégré : conseils et statistiques"],
    video: { src: "/videos/luminaa-demo.mp4", poster: "/videos/luminaa-poster.jpg" },
  },
};
