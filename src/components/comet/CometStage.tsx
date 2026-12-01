"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Fps } from "./Fps";
import { StillScene } from "./StillScene";
import { useActive, useReducedMotion, whenIdle } from "./hooks";
import { detectQuality, detectWebGL, stillRequested, type Quality } from "./quality";

/* Three.js (~600 Ko) n'est jamais dans le bundle de la page : chargé à part, côté navigateur. */
const CometCanvas = dynamic(() => import("./CometCanvas"), { ssr: false });

/**
 * Décor de l'accueil. Ordre de chargement pensé pour Google et la vitesse :
 * 1. le HTML (texte) s'affiche tout de suite, avec un halo CSS en fond ;
 * 2. quand le navigateur est libre, on charge la 3D ;
 * 3. elle apparaît en fondu, sans décaler la mise en page.
 *
 * Deux modes : animé dès que l'appareil le supporte (ordinateur ou téléphone),
 * ou image fixe quand il ne suit pas (pas de 3D, rendu logiciel, animation mesurée
 * trop lente) ou quand la personne a demandé moins d'animations.
 * L'image fixe est l'illustration d'Omar (StillScene), logo et noms posés dessus :
 * aucune 3D n'est alors chargée.
 * Décoratif : caché aux lecteurs d'écran (aria-hidden).
 */
export function CometStage() {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const active = useActive(ref);
  const [quality, setQuality] = useState<Quality | null>(null);
  const [ready, setReady] = useState(false);
  const [debug, setDebug] = useState(false);
  /** Image fixe décidée au démarrage, ou après une lenteur mesurée. */
  const [still, setStill] = useState(false);

  useEffect(() => {
    setDebug(new URLSearchParams(window.location.search).has("debug"));
    const webgl = detectWebGL();
    return whenIdle(() => {
      if (webgl !== "hardware" || stillRequested()) setStill(true);
      else setQuality(detectQuality());
    });
  }, []);

  const fixed = still || reducedMotion;

  return (
    <div ref={ref} className="stage__layer" aria-hidden="true">
      <div className="stage__fallback" />
      {fixed ? (
        <div className="stage__canvas" data-ready={ready}>
          <StillScene onReady={() => setReady(true)} />
        </div>
      ) : quality && (
        <div className="stage__canvas" data-ready={ready}>
          <CometCanvas
            quality={quality}
            motion
            active={active}
            onReady={() => setReady(true)}
            onSlow={() => setStill(true)}
          />
        </div>
      )}
      {debug && <Fps quality={fixed ? "image fixe" : quality ? quality.name : null} />}
    </div>
  );
}
