import type { Metadata } from "next";
import Link from "next/link";
import { colophonFigures, colophonIntro, colophonSections } from "@/lib/colophon";
import styles from "./colophon.module.css";

const path = "/comment-ce-site-est-construit";

export const metadata: Metadata = {
  title: "Comment ce site est construit — Omar Ben Achour",
  description:
    "Les coulisses du portfolio d'Omar Ben Achour : l'idée, les outils (Next.js, three.js, Claude Code), les choix techniques et les difficultés rencontrées.",
  alternates: { canonical: path },
  /* Les réglages d'aperçu de la page remplacent ceux du site : on y remet l'image d'aperçu. */
  openGraph: {
    url: path,
    title: "Comment ce site est construit",
    type: "article",
    images: [{ url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "Omar Ben Achour, développeur web, applications et intégration IA" }],
  },
};

/** Page rendue côté serveur : tout le texte est dans le HTML (aucune 3D ici). */
export default function ColophonPage() {
  return (
    <main className={styles.page}>
      <p className={styles.back}>
        <Link href="/">← Retour à l&apos;accueil</Link>
      </p>

      <header className={styles.intro}>
        <p className={styles.kicker}>{colophonIntro.kicker}</p>
        <h1 className={styles.title}>{colophonIntro.title}</h1>
        <p className={styles.lead}>{colophonIntro.lead}</p>
      </header>

      {colophonSections.map((section) => (
        <section key={section.title} className={styles.section}>
          <h2 className={styles.sectionTitle}>{section.title}</h2>
          {section.paragraphs?.map((text) => (
            <p key={text} className={styles.text}>
              {text}
            </p>
          ))}
          {section.items && (
            <dl className={styles.items}>
              {section.items.map((item) => (
                <div key={item.label} className={styles.item}>
                  <dt>{item.label}</dt>
                  <dd>{item.text}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      ))}

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Les chiffres</h2>
        <ul className={styles.figures}>
          {colophonFigures.items.map((figure) => (
            <li key={figure.label}>
              <strong>{figure.value}</strong>
              <span>{figure.label}</span>
            </li>
          ))}
        </ul>
        <p className={styles.note}>Mesuré sur le site en ligne le {colophonFigures.measuredOn}.</p>
      </section>

      <p className={styles.back}>
        <Link href="/">← Retour à l&apos;accueil</Link>
      </p>
    </main>
  );
}
