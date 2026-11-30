/**
 * Le parcours d'Omar, raconté comme une histoire (pas un CV), à la première personne.
 * Règle d'honnêteté : chaque date est vérifiée (sessions Claude Code, dépôts Git, npm).
 * Règle business : on raconte la méthode, jamais les prix ni la prospection.
 */
export interface Chapter {
  /** Affiché tel quel. */
  when: string;
  /** Date machine (attribut datetime), quand elle est connue. */
  datetime?: string;
  title: string;
  text: string;
  links?: { label: string; href: string }[];
  /** Le chapitre en cours : marqué différemment sur la ligne. */
  current?: boolean;
}

export const journeyIntro = {
  kicker: "L'histoire, pas le CV",
  title: "Parcours",
  text: "Quelques mois dans la tech, et une façon d'apprendre : construire de vrais produits, pour de vrais besoins.",
};

export const chapters: Chapter[] = [
  {
    /* Rôles repris du profil Indeed d'Omar (chef de rang 2022, responsable de salle 2023, business developer 2024). */
    when: "Avant la tech",
    title: "La vente d'abord",
    text: "J'ai commencé en salle, comme chef de rang, puis responsable de salle, avant de devenir business developer. C'est là que j'ai appris à vendre et à écouter un client. Le web, j'y voyais surtout un potentiel à exploiter. J'ai essayé le code : ça ne me stimulait pas, j'ai lâché. J'ai exploré d'autres milieux, sans rien trouver de concret qui me plaise vraiment.",
  },
  {
    when: "Juillet 2026",
    datetime: "2026-07-10",
    title: "Une semaine qui change tout",
    text: "Un ami m'offre une semaine de Claude Code. Je teste, je bidouille, je construis, et je comprends enfin ce que le code peut faire pour moi. Mais une idée ne me suffit pas : je cherche celle qui répond à un besoin aujourd'hui, et qui en aura encore un demain. Je raisonne en offre et en demande, et j'aime optimiser. Depuis, chaque projet part d'un besoin réel.",
  },
  {
    when: "Juillet 2026",
    datetime: "2026-07-14",
    title: "La stratégie avant le code",
    text: "Avant d'écrire la première ligne d'un produit, je pose le business : à qui je m'adresse, ce que je propose, comment on me trouve. Le code vient ensuite, au service de ce plan.",
  },
  {
    when: "Juillet 2026",
    datetime: "2026-07-16",
    title: "Construire pour de vrais besoins",
    text: "Un serveur MCP pour l'immobilier français, publié en open source : il donne à un assistant IA les vrais prix de vente, une estimation vérifiable et le rendement locatif, à partir des données publiques. Puis Luminaa, une application de paiement au restaurant, que je garde pour la suite.",
    links: [
      { label: "Le code sur GitHub", href: "https://github.com/zedd75/mcp-imo" },
      { label: "Le paquet npm", href: "https://www.npmjs.com/package/mcp-immo-france" },
    ],
  },
  {
    when: "Depuis juillet 2026",
    datetime: "2026-07-21",
    title: "CometStudio, le vrai chantier",
    text: "Des sites pour restaurants, et le logiciel pour les modifier soi-même. Pour le faire exister, j'apprends le design, les logos en SVG, React, Supabase, le SQL, les tests et la sécurité. Il est en production.",
    links: [{ label: "Voir CometStudio", href: "https://comet-studio.vercel.app" }],
  },
  {
    when: "Novembre 2026",
    datetime: "2026-11-28",
    title: "Être trouvé, par Google et par les IA",
    text: "Un outil de référencement en 23 commandes : il audite un site, suit sa visibilité sur Google et vérifie si les assistants IA le citent. Je l'ai construit pour CometStudio.",
  },
  {
    when: "Aujourd'hui",
    title: "Un profil qui vend et qui construit",
    text: "Hier, il me manquait une chose : la technique. Aujourd'hui, je l'ai, et je me sers pleinement des deux. Je sais comprendre un client et penser une offre, puis construire moi-même l'outil qui y répond. Pencher davantage vers la vente ou vers le développement ne me dérange pas : j'ai encore beaucoup à apprendre, et c'est précisément ce qui me motive. L'IA avance vite, alors je reste à l'affût des nouvelles méthodes et je ne me repose jamais sur mes acquis. Ça me passionne.",
    current: true,
  },
];
