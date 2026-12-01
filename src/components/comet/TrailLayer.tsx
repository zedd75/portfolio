"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useReducedMotion, whenIdle } from "./hooks";
import { detectQuality, detectWebGL } from "./quality";

const TrailCanvas = dynamic(() => import("./TrailCanvas"), { ssr: false });

/**
 * Traînée du curseur sur toute la page. Affichée seulement si elle a un sens et ne coûte rien
 * de visible : souris (pas d'écran tactile), carte graphique réelle, qualité qui la prévoit,
 * et pas de demande d'animations réduites. Décorative : cachée aux lecteurs d'écran.
 */
export function TrailLayer() {
  const reducedMotion = useReducedMotion();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const mouse = window.matchMedia("(pointer: fine)").matches;
    if (!mouse || detectWebGL() !== "hardware") return;
    return whenIdle(() => setAllowed(detectQuality().trail));
  }, []);

  if (!allowed || reducedMotion) return null;
  return (
    <div className="trail-layer" aria-hidden="true">
      <TrailCanvas />
    </div>
  );
}
