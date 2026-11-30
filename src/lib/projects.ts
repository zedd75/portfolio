/**
 * Les projets montrés dans la scène, en un seul endroit.
 * Règle d'honnêteté : uniquement des faits vérifiés dans les dépôts.
 * Règle business : on montre ce que fait le produit, jamais la stratégie (prix, prospection).
 */
export type ProjectId = "cometstudio" | "luminaa";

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
      "Des sites pour restaurants, et le logiciel qui permet au restaurateur de les modifier lui-même, depuis son téléphone, entre deux services.",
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
    ],
    video: { src: "/videos/cometstudio-demo.mp4", poster: "/videos/cometstudio-poster.jpg" },
    links: [
      { label: "Voir CometStudio", href: "https://comet-studio.vercel.app" },
      /* Le Doric : la gamme Prestige, le modèle le plus abouti. */
      { label: "Site de démonstration : Le Doric", href: "https://bisbis-templates.vercel.app/?client=doric" },
    ],
  },
  luminaa: {
    id: "luminaa",
    name: "Luminaa",
    status: "Projet en cours · bêta privée",
    summary: [
      "Payer au restaurant, sans attendre l'addition. Plus rapide pour le client, plus simple pour le serveur : tout le monde gagne du temps.",
      "Un projet que je mène en parallèle de CometStudio.",
    ],
    facts: ["JavaScript natif, aucune dépendance", "Graphiques SVG faits main"],
    video: { src: "/videos/luminaa-demo.mp4", poster: "/videos/luminaa-poster.jpg" },
  },
};
