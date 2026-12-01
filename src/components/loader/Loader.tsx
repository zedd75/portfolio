"use client";

import { useEffect, useRef, useState } from "react";
import { loading } from "./progress";

/** Temps minimum à l'écran : sans lui, l'écran clignoterait sur un ordinateur rapide. */
const MIN_MS = 1300;
/** Temps maximum : quoi qu'il arrive, le site apparaît. */
const MAX_MS = 7000;

/**
 * Écran de chargement (inspiré de Ciao Kombucha) : le logo CometStudio se remplit de lumière
 * de bas en haut, au rythme du vrai chargement, puis le site apparaît en fondu vers le haut.
 * Il masque le test de fluidité de la 3D : le visiteur ne voit jamais l'animation ramer.
 * Une fois par visite (onglet) : la classe « sans-chargement » posée avant l'affichage
 * (script dans le layout) le cache aux pages suivantes. Sans JavaScript, il est masqué.
 */
export function Loader() {
  const [shown, setShown] = useState(0);
  const [phase, setPhase] = useState<"loading" | "leaving" | "gone">("loading");
  const value = useRef(0);

  useEffect(() => {
    if (document.documentElement.classList.contains("sans-chargement")) {
      setPhase("gone");
      loading.finish();
      return;
    }
    const start = performance.now();
    let frame = 0;
    let leaving = false;

    /* Pages sans scène 3D (contact, coulisses) : seules les polices comptent. */
    document.fonts.ready.then(() => {
      loading.report(loading.sceneExpected ? 12 : 90);
      if (!loading.sceneExpected) loading.finish();
    });
    const timeout = window.setTimeout(() => loading.finish(), MAX_MS);

    const tick = (now: number) => {
      /* L'affichage rattrape l'avancement réel en douceur, sans jamais le dépasser. */
      const gap = loading.target - value.current;
      if (gap > 0) value.current = Math.min(loading.target, value.current + Math.max(gap * 0.08, 0.35));
      setShown(value.current);
      if (!leaving && loading.done && value.current >= 99.5 && now - start >= MIN_MS) {
        leaving = true;
        setPhase("leaving");
        try {
          sessionStorage.setItem("chargement-vu", "1");
        } catch {
          /* Stockage refusé : l'écran reviendra simplement à la prochaine page. */
        }
        window.setTimeout(() => setPhase("gone"), 900);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
    };
  }, []);

  if (phase === "gone") return null;
  const percent = Math.round(shown);

  return (
    <div className="loader" data-phase={phase} role="status" aria-live="polite" aria-label="Chargement du site">
      <div className="loader__mark" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="loader__logo loader__logo--dim" src="/brand/cometstudio-logo.svg" alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="loader__logo loader__logo--lit"
          src="/brand/cometstudio-logo.svg"
          alt=""
          style={{ clipPath: `inset(${100 - shown}% 0 0 0)` }}
        />
      </div>
      <p className="loader__name" aria-hidden="true">
        Omar Ben Achour
      </p>
      <p className="loader__percent" aria-hidden="true">
        {percent} %
      </p>
    </div>
  );
}
