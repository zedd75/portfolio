"use client";

import { useCallback, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Color } from "three";
import { camera, palette } from "./config";
import type { Quality } from "./quality";
import { AdaptiveResolution } from "./scene/AdaptiveResolution";
import { CameraRig } from "./scene/CameraRig";
import { Comet } from "./scene/Comet";
import { FluidityProbe } from "./scene/FluidityProbe";
import { FrameGuard } from "./scene/FrameGuard";
import { Luminaa } from "./scene/Luminaa";
import { ProjectStar } from "./scene/ProjectStar";
import { Effects } from "./scene/Effects";
import { MotionProvider } from "./scene/motion";
import { SpaceDust, Starfield } from "./scene/Starfield";

export interface CometCanvasProps {
  quality: Quality;
  /** false = prefers-reduced-motion : une seule image, figée. */
  motion: boolean;
  /** false = scène hors écran ou onglet caché : on arrête de dessiner. */
  active: boolean;
  onReady: () => void;
  /** Appelé si la machine n'arrive pas à tenir une animation fluide. */
  onSlow: () => void;
  /** Verdict du test de fluidité fait pendant l'écran de chargement. */
  onProbe: (fluid: boolean, fps: number) => void;
}

/** Chargé uniquement côté navigateur, après l'affichage du texte. */
export default function CometCanvas({ quality, motion, active, onReady, onSlow, onProbe }: CometCanvasProps) {
  const frameloop = !active ? "never" : motion ? "always" : "demand";
  /*
   * Densité de pixels gardée ici, en simple nombre. Avant, on passait [1, max] : à chaque
   * ouverture ou fermeture d'une fenêtre, la scène se remettait à la densité maximale, puis
   * AdaptiveResolution la rabaissait. Chaque changement reconstruit toute l'image : c'étaient
   * les saccades vues par Omar en cliquant « Fermer ». Maintenant, une baisse est définitive.
   */
  const startDpr = useCallback(() => Math.min(Math.max(window.devicePixelRatio || 1, 1), quality.dpr), [quality.dpr]);
  const [dpr, setDpr] = useState(startDpr);
  useEffect(() => setDpr(startDpr()), [startDpr]);

  return (
    <Canvas
      dpr={dpr}
      frameloop={frameloop}
      gl={{ antialias: false, alpha: false, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: camera.fov, near: 0.1, far: 500, position: [...camera.position] }}
      /* La souris est suivie sur toute la page, même au-dessus du texte. */
      eventSource={document.body}
      eventPrefix="client"
      onCreated={({ scene }) => {
        scene.background = new Color(palette.space);
        onReady();
      }}
    >
      <MotionProvider value={motion}>
        <Starfield count={quality.stars} />
        <SpaceDust count={quality.spaceDust} />
        <Luminaa />
        <Comet quality={quality} />
        <ProjectStar id="seogeo" />
        <ProjectStar id="immo" />
        {motion && <AdaptiveResolution dpr={dpr} onLower={setDpr} />}
        {motion && <FrameGuard onSlow={onSlow} />}
        {motion && <FluidityProbe onResult={onProbe} />}
        <CameraRig />
        {quality.post && <Effects />}
      </MotionProvider>
    </Canvas>
  );
}
