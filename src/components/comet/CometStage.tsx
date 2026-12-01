"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { loading } from "@/components/loader/progress";
import { Fps } from "./Fps";
import { StillScene } from "./StillScene";
import { useActive, useReducedMotion, whenIdle } from "./hooks";
import { detectQuality, detectWebGL, stillRequested, type Quality } from "./quality";

/* Three.js (~600 Ko) n'est jamais dans le bundle de la page : chargé à part, côté navigateur. */
const CometCanvas = dynamic(() => import("./CometCanvas"), { ssr: false });

/** Mémoire du verdict « image fixe » (cet appareil ne suivait pas), valable quatorze jours. */
const MEMORY_KEY = "rendu-comete";
const MEMORY_DAYS = 14;

function rememberedStill(): boolean {
  try {
    const saved = JSON.parse(localStorage.getItem(MEMORY_KEY) ?? "null") as { mode: string; at: number } | null;
    return saved?.mode === "fixe" && Date.now() - saved.at < MEMORY_DAYS * 86_400_000;
  } catch {
    return false;
  }
}

function rememberStill() {
  try {
    localStorage.setItem(MEMORY_KEY, JSON.stringify({ mode: "fixe", at: Date.now() }));
  } catch {
    /* Stockage refusé : le test sera refait à la prochaine visite. */
  }
}

/**
 * Décor de l'accueil. Le texte (HTML) est là dès le premier octet ; l'écran de chargement le
 * recouvre le temps de décider comment présenter la scène :
 * 1. pas de vraie carte graphique, animations réduites, ou appareil déjà jugé trop lent
 *    (mémorisé) : l'illustration fixe d'Omar, directement ;
 * 2. sinon la 3D se charge et un test de fluidité tourne, caché par l'écran de chargement :
 *    si l'appareil suit, la 3D est montrée ; sinon, l'illustration fixe (et c'est mémorisé).
 * Si l'animation faiblit plus tard (FrameGuard), l'illustration arrive en fondu par-dessus.
 * Décoratif : caché aux lecteurs d'écran (aria-hidden).
 */
export function CometStage() {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const active = useActive(ref);
  const [quality, setQuality] = useState<Quality | null>(null);
  const [ready, setReady] = useState(false);
  const [debug, setDebug] = useState(false);
  /** Image fixe décidée au démarrage, par le test de fluidité, ou après une lenteur mesurée. */
  const [still, setStill] = useState(false);
  /** La 3D a laissé sa place à l'image fixe : on la retire après le fondu. */
  const [retired, setRetired] = useState(false);

  useEffect(() => {
    loading.expectScene();
    setDebug(new URLSearchParams(window.location.search).has("debug"));
    const webgl = detectWebGL();
    return whenIdle(() => {
      loading.report(30);
      if (webgl !== "hardware" || stillRequested() || rememberedStill()) setStill(true);
      else setQuality(detectQuality());
    });
  }, []);

  const fixed = still || reducedMotion;

  /* Animations réduites : pas de test, l'image fixe est le bon choix d'emblée. */
  useEffect(() => {
    if (reducedMotion) loading.report(40);
  }, [reducedMotion]);

  /* Quand l'image fixe remplace une 3D déjà affichée, la 3D reste figée dessous le temps du fondu. */
  useEffect(() => {
    if (!still || !quality) return;
    const timer = window.setTimeout(() => setRetired(true), 1200);
    return () => window.clearTimeout(timer);
  }, [still, quality]);

  const toStill = () => {
    rememberStill();
    setStill(true);
  };

  return (
    <div ref={ref} className="stage__layer" aria-hidden="true">
      <div className="stage__fallback" />
      {quality && !retired && (
        <div className="stage__canvas" data-ready={ready}>
          <CometCanvas
            quality={quality}
            motion
            active={active && !fixed}
            onReady={() => {
              loading.report(70);
              setReady(true);
            }}
            onSlow={toStill}
            onProbe={(fluid) => {
              if (fluid) loading.finish();
              else toStill();
            }}
          />
        </div>
      )}
      {fixed && (
        <div className="stage__canvas" data-ready="true">
          <StillScene
            onReady={() => {
              setReady(true);
              loading.finish();
            }}
          />
        </div>
      )}
      {debug && <Fps quality={fixed ? "image fixe" : quality ? quality.name : null} />}
    </div>
  );
}
