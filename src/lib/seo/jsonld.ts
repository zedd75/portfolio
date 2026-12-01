import { site } from "@/lib/site";

/**
 * Données structurées schema.org (Person + WebSite).
 * Google et les moteurs d'IA les lisent pour comprendre qui est la personne,
 * sans dépendre du rendu visuel (la scène 3D est invisible pour eux).
 */
export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${site.url}/#person`,
        name: site.name,
        jobTitle: site.role,
        url: site.url,
        email: `mailto:${site.links.email}`,
        sameAs: [site.links.linkedin, site.links.github],
        address: {
          "@type": "PostalAddress",
          addressLocality: site.location.city,
          addressRegion: site.location.region,
          addressCountry: site.location.country,
        },
        worksFor: { "@type": "Organization", name: site.studio },
        knowsLanguage: ["fr", "en"],
      },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: site.url,
        name: site.name,
        inLanguage: site.lang,
        author: { "@id": `${site.url}/#person` },
      },
    ],
  };
}

/** Sérialisation sûre pour une balise <script> (empêche la fermeture prématurée). */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
