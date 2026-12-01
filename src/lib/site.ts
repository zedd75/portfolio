/**
 * Source unique des informations du site.
 * Tout ce qui apparaît dans les balises SEO, le JSON-LD et l'accroche vient d'ici :
 * on corrige une information à un seul endroit.
 * Règle d'honnêteté : uniquement des faits vérifiés (CV, dépôts).
 */

/** Domaine final pas encore choisi : surchargé par NEXT_PUBLIC_SITE_URL au déploiement. */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100";

export const site = {
  url: siteUrl,
  locale: "fr_FR",
  lang: "fr",
  name: "Omar Ben Achour",
  role: "Développeur web, applications et intégration IA",
  location: { city: "Saint-Denis", region: "Île-de-France", country: "FR" },
  title: "Omar Ben Achour — Développeur web et intégration IA",
  description:
    "Omar Ben Achour, développeur web à Saint-Denis. Fondateur de CometStudio, back-office React et Supabase pour les sites de restaurants. Disponible immédiatement.",
  links: {
    email: "omar.benpro@gmail.com",
    linkedin: "https://www.linkedin.com/in/omarbenachour/",
    github: "https://github.com/zedd75",
  },
  studio: "CometStudio",
} as const;

export type Site = typeof site;
