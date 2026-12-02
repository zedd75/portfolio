"use client";

import { useEffect, useRef, useState } from "react";
import { useFocus } from "@/components/system/focus";
import type { ProjectId } from "@/lib/projects";
import { bodies, stills, viewMode } from "./config";
import { StillStar } from "./StillStar";

type Point = readonly [number, number];

/**
 * Mode fixe : l'image d'Omar à la place de la scène 3D, avec le même logo et les mêmes noms
 * posés sur les astres (même direction artistique que la version animée). L'image couvre la
 * fenêtre en gardant la comète (coin haut droit) ; logo et noms suivent le recadrage.
 * Ils restent cliquables comme dans la 3D (les vrais boutons sont dans l'accroche).
 */
export function StillScene({ onReady }: { onReady: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { toggle } = useFocus();
  const [box, setBox] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setBox({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  /* Même découpage que la 3D : ordinateur, téléphone debout, téléphone couché. */
  const mode = box ? viewMode(box.width, box.height) : "wide";
  const still = stills[mode];
  /* Recadrage « couvrir » : l'image remplit la fenêtre, le surplus est coupé côté anchor opposé. */
  const scale = box ? Math.max(box.width / still.width, box.height / still.height) * still.zoom : 0;
  const offsetX = box ? (box.width - still.width * scale) * still.anchor[0] : 0;
  const offsetY = box ? (box.height - still.height * scale) * still.anchor[1] : 0;
  const place = ([x, y]: Point) => `translate3d(${offsetX + x * scale}px, ${offsetY + y * scale}px, 0)`;
  const projectIds = Object.keys(still.labels) as Exclude<ProjectId, "cometstudio">[];

  return (
    <div ref={ref} className="still-scene" data-mode={mode}>
      {box && (
        <>
          <img
            className="still-scene__image"
            src={still.src}
            alt=""
            width={still.width}
            height={still.height}
            style={{ width: still.width * scale, height: still.height * scale, transform: `translate3d(${offsetX}px, ${offsetY}px, 0)` }}
            onLoad={onReady}
            draggable={false}
          />
          <div className="scene-logo scene-logo--action" style={{ transform: place(still.logo) }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={bodies.cometstudio.logo} alt="CometStudio" draggable={false} onClick={() => toggle("cometstudio")} />
          </div>
          {/* Étoiles dessinées par le site, avant les noms : le nom passe par-dessus les rayons. */}
          {projectIds.map((id) => {
            const label = still.labels[id];
            if (!("star" in label && label.star)) return null;
            return <StillStar key={`star-${id}`} transform={place(label.at)} scale={scale} onClick={() => toggle(id)} />;
          })}
          {projectIds.map((id) => {
            const label = still.labels[id];
            /* Astre caché sous le texte de l'accroche : pas de nom flottant. */
            if (box && offsetX + label.at[0] * scale < box.width * still.hideBefore) return null;
            return (
              <span
                key={id}
                className={["scene-label", "scene-label--action", label.side && `scene-label--${label.side}`].filter(Boolean).join(" ")}
                style={{ transform: place(label.at) }}
                onClick={() => toggle(id)}
              >
                {bodies[id].label}
              </span>
            );
          })}
        </>
      )}
    </div>
  );
}
