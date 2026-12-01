"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/components/comet/hooks";
import { projects, type ProjectId } from "@/lib/projects";
import { useFocus } from "./focus";
import { VideoPlayer } from "./VideoPlayer";
import { ArrowIcon } from "@/components/ui/ArrowIcon";

/**
 * Fenêtre d'un projet, ouverte quand on clique son corps céleste.
 * Toujours présente dans le HTML (lisible par Google), simplement masquée
 * et rendue inerte tant qu'elle est fermée. Échap ou « Fermer » la referme.
 * La vidéo (muette, en boucle) ne se télécharge et ne joue qu'à l'ouverture,
 * avec un vrai lecteur : pause, barre de progression, agrandissement (VideoPlayer).
 * Avec les animations réduites, elle attend qu'on clique pour démarrer.
 */
export function ProjectPanel({ id }: { id: ProjectId }) {
  const { focus, close } = useFocus();
  const reducedMotion = useReducedMotion();
  const project = projects[id];
  const isOpen = focus === id;
  const panel = useRef<HTMLElement>(null);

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

  return (
    <aside
      ref={panel}
      tabIndex={-1}
      id={id}
      className="panel"
      data-open={isOpen}
      data-rich={Boolean(project.sections)}
      data-media={Boolean(project.video)}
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
          <div className="panel__player">
            <VideoPlayer
              src={project.video.src}
              poster={project.video.poster}
              title={project.name}
              active={isOpen}
              autoPlay={!reducedMotion}
            />
          </div>
        ) : null}

        <ul className="panel__facts">
          {project.facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
      </div>

      <div className="panel__actions">
        {project.links?.map((link) => (
          <a key={link.href} className="panel__link" href={link.href} target="_blank" rel="noopener">
            {link.label}
            <span aria-hidden="true">
              <ArrowIcon />
            </span>
          </a>
        ))}
        <button type="button" className="panel__close" onClick={close}>
          Fermer
        </button>
      </div>
    </aside>
  );
}
