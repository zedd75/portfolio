"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

/**
 * Résolution adaptative : si la scène passe sous `target` images/seconde,
 * on baisse la densité de pixels par paliers (invisible à l'œil, ou presque)
 * plutôt que de laisser l'animation saccader. Jamais en dessous de `min`.
 * Le passage en image fixe (FrameGuard) reste le dernier recours.
 * La densité est tenue par le parent (CometCanvas) : une baisse n'est jamais annulée.
 */
export function AdaptiveResolution({
  dpr,
  onLower,
  target = 52,
  min = 0.75,
  window: windowSeconds = 1.5,
}: {
  dpr: number;
  onLower: (next: number) => void;
  target?: number;
  min?: number;
  window?: number;
}) {
  const sample = useRef({ frames: 0, elapsed: 0, warmup: 2 });

  useFrame((_, delta) => {
    const s = sample.current;
    /* Retour d'onglet ou pause : on ignore. */
    if (delta > 0.25) return;
    if (s.warmup > 0) {
      s.warmup -= delta;
      return;
    }
    s.frames++;
    s.elapsed += delta;
    if (s.elapsed < windowSeconds) return;

    const fps = s.frames / s.elapsed;
    s.frames = 0;
    s.elapsed = 0;
    if (fps < target && dpr > min) {
      onLower(Math.max(min, Math.round(dpr * 0.85 * 100) / 100));
      s.warmup = 0.5;
    }
  });

  return null;
}
