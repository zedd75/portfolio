import { Hero } from "@/components/hero/Hero";
import { CometStage } from "@/components/comet/CometStage";
import { Journey } from "@/components/journey/Journey";
import { FocusProvider } from "@/components/system/focus";
import Link from "next/link";
import { ProjectPanel } from "@/components/system/ProjectPanel";
import { personJsonLd, serializeJsonLd } from "@/lib/seo/jsonld";

/**
 * Page rendue côté serveur (HTML statique) : tout le texte est présent
 * dans le HTML dès le premier octet, fenêtres de projets comprises.
 * La scène 3D se charge ensuite ; cliquer un corps ouvre la fenêtre du projet.
 */
export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(personJsonLd()) }}
      />
      <main>
        <FocusProvider>
          <section className="stage" aria-labelledby="hero-title">
            <CometStage />
            <Hero />
            <ProjectPanel id="cometstudio" />
            <ProjectPanel id="seogeo" />
            <ProjectPanel id="immo" />
            <ProjectPanel id="luminaa" />
          </section>
        </FocusProvider>
        <Journey />
      </main>
      <footer className="site-footer">
        <Link href="/comment-ce-site-est-construit">Comment ce site est construit</Link>
      </footer>
    </>
  );
}
