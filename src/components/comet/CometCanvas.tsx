"use client";

import { Canvas } from "@react-three/fiber";
import { Color } from "three";
import { camera, palette } from "./config";
import type { Quality } from "./quality";
import { AdaptiveResolution } from "./scene/AdaptiveResolution";
import { CameraRig } from "./scene/CameraRig";
import { Comet } from "./scene/Comet";
import { DustTrail } from "./scene/DustTrail";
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
}

/** Chargé uniquement côté navigateur, après l'affichage du texte. */
export default function CometCanvas({ quality, motion, active, onReady, onSlow }: CometCanvasProps) {
  const frameloop = !active ? "never" : motion ? "always" : "demand";

  return (
    <Canvas
      dpr={[1, quality.dpr]}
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
        {motion && quality.trail && <DustTrail />}
        {motion && <AdaptiveResolution />}
        {motion && <FrameGuard onSlow={onSlow} />}
        <CameraRig />
        {quality.post && <Effects />}
      </MotionProvider>
    </Canvas>
  );
}
