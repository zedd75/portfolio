/**
 * Les projets montrés dans la scène, en un seul endroit.
 * Règle d'honnêteté : uniquement des faits vérifiés dans les dépôts.
 * Règle business : on montre que le projet existe, sans dévoiler à quoi il sert en détail.
 */
export type ProjectId = "luminaa";

export interface Project {
  id: ProjectId;
  name: string;
  /** Petite ligne au-dessus du titre. */
  status: string;
  /** Deux ou trois phrases, volontairement sobres. */
  summary: string[];
  /** Faits courts et vérifiables. */
  facts: string[];
  /** Vidéo de démonstration (fichier dans /public/videos). null = pas encore tournée. */
  video: { src: string; poster?: string } | null;
}

export const projects: Record<ProjectId, Project> = {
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
