"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/components/comet/hooks";
import { projects, type ProjectId } from "@/lib/projects";
import { useFocus } from "./focus";

/**
 * Fenêtre d'un projet, ouverte quand on clique son corps céleste.
 * Toujours présente dans le HTML (lisible par Google), simplement masquée
 * et rendue inerte tant qu'elle est fermée. Échap ou « Fermer » la referme.
 * La vidéo (muette, en boucle) ne se télécharge et ne joue qu'à l'ouverture ;
 * un clic dessus la met en pause, un autre la relance. Avec les animations
 * réduites, elle attend qu'on clique pour démarrer.
 */
export function ProjectPanel({ id }: { id: ProjectId }) {
  const { focus, close } = useFocus();
  const reducedMotion = useReducedMotion();
  const project = projects[id];
  const isOpen = focus === id;
  const panel = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    /* Le focus va sur la fenêtre : un lecteur d'écran lit son titre, Tab mène à « Fermer ». */
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    panel.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus({ preventScroll: true });
    };
  }, [isOpen, close]);

  /* Ouverture : la vidéo repart du début et tourne en boucle. Fermeture : pause. */
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (isOpen && !reducedMotion) {
      element.currentTime = 0;
      element.play().catch(() => {});
    } else {
      element.pause();
    }
  }, [isOpen, reducedMotion]);

  const togglePlay = () => {
    const element = video.current;
    if (!element) return;
    if (element.paused) element.play().catch(() => {});
    else element.pause();
  };

  return (
    <aside
      ref={panel}
      tabIndex={-1}
      id={id}
      className="panel"
      data-open={isOpen}
      data-rich={Boolean(project.sections)}
      aria-labelledby={`${id}-title`}
      aria-hidden={!isOpen}
      inert={!isOpen}
    >
      <p className="panel__status">{project.status}</p>
      <h2 id={`${id}-title`} className="panel__title">
        {project.name}
      </h2>
      {project.summary.map((line) => (
        <p key={line} className="panel__text">
          {line}
        </p>
      ))}

      {project.sections && (
        <div className="panel__sections">
          {project.sections.map((section) => (
            <section key={section.title} className="panel__section">
              <h3>{section.title}</h3>
              <p>{section.text}</p>
            </section>
          ))}
        </div>
      )}

      {/* Vidéo et faits : empilés, ou côte à côte dans une fenêtre plus fournie. */}
      <div className="panel__media">
        {project.video ? (
          <button
            type="button"
            className="panel__player"
            data-paused={paused}
            aria-label={paused ? `Lire la démonstration de ${project.name}` : "Mettre la vidéo en pause"}
            onClick={togglePlay}
          >
            <video
              ref={video}
              className="panel__video"
              src={project.video.src}
              poster={project.video.poster}
              muted
              loop
              playsInline
              preload="none"
              onPlay={() => setPaused(false)}
              onPause={() => setPaused(true)}
            />
            <span className="panel__play" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M7 4.5v15l13-7.5z" />
              </svg>
            </span>
          </button>
        ) : (
          <div className="panel__video panel__video--empty">
            <span>Vidéo de démonstration à venir</span>
          </div>
        )}

        <ul className="panel__facts">
          {project.facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
      </div>

      <div className="panel__actions">
        {project.links?.map((link) => (
          <a key={link.href} className="panel__link" href={link.href} target="_blank" rel="noopener">
            {link.label} <span aria-hidden="true">↗</span>
          </a>
        ))}
        <button type="button" className="panel__close" onClick={close}>
          Fermer
        </button>
      </div>
    </aside>
  );
}
