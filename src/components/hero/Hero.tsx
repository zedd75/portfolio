import { ProjectLink } from "@/components/system/ProjectLink";
import { site } from "@/lib/site";

/** Accroche : du vrai texte HTML, lisible par Google, les IA et les lecteurs d'écran. */
export function Hero() {
  return (
    <div className="hero">
      <p className="hero__kicker">
        {site.studio} · {site.location.city}
      </p>
      <h1 id="hero-title" className="hero__title">
        {site.name}
      </h1>
      <p className="hero__role">{site.role}. Disponible immédiatement.</p>
      <nav className="hero__links" aria-label="Contact">
        <a href={`mailto:${site.links.email}`}>E-mail</a>
        <a href={site.links.linkedin} rel="me noopener" target="_blank">
          LinkedIn
        </a>
        <a href={site.links.github} rel="me noopener" target="_blank">
          GitHub
        </a>
      </nav>
      <nav className="hero__links hero__links--projects" aria-label="Projets">
        <span className="hero__label">Projets</span>
        <ProjectLink id="cometstudio" />
        <ProjectLink id="seogeo" />
        <ProjectLink id="immo" />
        <ProjectLink id="luminaa" />
      </nav>
    </div>
  );
}
