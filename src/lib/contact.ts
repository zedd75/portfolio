import { site } from "./site";

/**
 * Page « Me contacter » : source unique de ses textes.
 * Règle d'honnêteté : uniquement des faits déjà vérifiés ailleurs sur le site (lieu, disponibilité).
 */
export const contactIntro = {
  kicker: "Contact",
  title: "Parlons-en.",
  lead: "Un poste, une mission, un projet de site ou une optimisation pour une entreprise : laissez-moi un message ici, ou écrivez-moi directement.",
};

export const contactAvailability = {
  title: "Disponibilité",
  lines: ["Disponible immédiatement", "Saint-Denis, Île-de-France"],
};

/**
 * Envoi du formulaire : FormSubmit (choix d'Omar, 01/12) — gratuit, sans compte ni clé ;
 * les messages arrivent dans sa boîte e-mail (adresse déjà publique sur le site).
 * Activation unique : au tout premier message, FormSubmit envoie à Omar un e-mail « Activate ».
 * Remplaçable par un autre service via NEXT_PUBLIC_CONTACT_ENDPOINT.
 */
export const contactEndpoint = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT ?? `https://formsubmit.co/ajax/${site.links.email}`;
