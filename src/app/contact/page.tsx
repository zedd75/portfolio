import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact/ContactForm";
import { CopyEmail } from "@/components/contact/CopyEmail";
import { ArrowIcon } from "@/components/ui/ArrowIcon";
import styles from "@/components/contact/Contact.module.css";
import { contactAvailability, contactIntro } from "@/lib/contact";
import { site } from "@/lib/site";

const path = "/contact";

export const metadata: Metadata = {
  title: "Me contacter — Omar Ben Achour",
  description: "Contacter Omar Ben Achour, développeur web à Saint-Denis : un message en trente secondes, ou directement par e-mail et LinkedIn.",
  alternates: { canonical: path },
  openGraph: {
    url: path,
    title: "Me contacter — Omar Ben Achour",
    images: [{ url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "Omar Ben Achour, développeur web, applications et intégration IA" }],
  },
};

/**
 * Page de contact : le plus court chemin pour un recruteur. Un formulaire de trois champs, et
 * à côté les contacts directs (adresse copiable en un clic, LinkedIn, GitHub). Texte en HTML.
 */
export default function ContactPage() {
  return (
    <main className={styles.page}>
      <p className={styles.back}>
        <Link href="/">← Retour à l&apos;accueil</Link>
      </p>

      <header>
        <p className={styles.kicker}>{contactIntro.kicker}</p>
        <h1 className={styles.title}>{contactIntro.title}</h1>
        <p className={styles.lead}>{contactIntro.lead}</p>
      </header>

      <div className={styles.grid}>
        <ContactForm />

        <aside className={styles.side} aria-label="Contacts directs">
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>{contactAvailability.title}</h2>
            <ul className={styles.lines}>
              {contactAvailability.lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>

          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Directement</h2>
            <CopyEmail />
            <div className={styles.links}>
              <a href={site.links.linkedin} target="_blank" rel="me noopener">
                LinkedIn <span aria-hidden="true">
                  <ArrowIcon />
                </span>
              </a>
              <a href={site.links.github} target="_blank" rel="me noopener">
                GitHub <span aria-hidden="true">
                  <ArrowIcon />
                </span>
              </a>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
