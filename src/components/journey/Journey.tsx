import { chapters, journeyIntro } from "@/lib/journey";
import styles from "./Journey.module.css";

/**
 * Le parcours, sous la scène : la queue dorée devient une ligne de temps.
 * Tout est du HTML rendu côté serveur (lisible par Google et les lecteurs d'écran).
 * La ligne se trace et les chapitres apparaissent au défilement, en CSS pur
 * (aucun JavaScript) ; sans cette fonction ou avec les animations réduites,
 * tout est simplement affiché.
 */
export function Journey() {
  return (
    <section id="parcours" className={styles.journey} aria-labelledby="parcours-title">
      <header className={styles.intro}>
        <p className={styles.kicker}>{journeyIntro.kicker}</p>
        <h2 id="parcours-title" className={styles.title}>
          {journeyIntro.title}
        </h2>
        <p className={styles.lead}>{journeyIntro.text}</p>
      </header>

      <div className={styles.track}>
        <span className={styles.line} aria-hidden="true" />
        <ol className={styles.timeline}>
        {chapters.map((chapter) => (
          <li key={chapter.title} className={styles.chapter} data-current={chapter.current || undefined}>
            <span className={styles.dot} aria-hidden="true" />
            <p className={styles.when}>
              {chapter.datetime ? <time dateTime={chapter.datetime}>{chapter.when}</time> : chapter.when}
            </p>
            <h3 className={styles.chapterTitle}>{chapter.title}</h3>
            <p className={styles.text}>{chapter.text}</p>
            {chapter.links && (
              <p className={styles.links}>
                {chapter.links.map((link) => (
                  <a key={link.href} href={link.href} target="_blank" rel="noopener">
                    {link.label} <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </p>
            )}
          </li>
        ))}
        </ol>
      </div>
    </section>
  );
}
