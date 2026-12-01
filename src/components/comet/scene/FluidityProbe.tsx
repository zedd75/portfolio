"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

/**
 * Test de fluidité, pendant l'écran de chargement : après une courte mise en route (compilation
 * des effets), on compte les images pendant `seconds`. Verdict unique : l'appareil suit-il ?
 * Le visiteur ne voit pas ce test (l'écran de chargement le cache).
 */
export function FluidityProbe({
  onResult,
  minFps = 30,
  warmup = 0.5,
  seconds = 1,
}: {
  onResult: (fluid: boolean, fps: number) => void;
  minFps?: number;
  warmup?: number;
  seconds?: number;
}) {
  const state = useRef({ warm: warmup, frames: 0, elapsed: 0, done: false });

  useFrame((_, delta) => {
    const s = state.current;
    if (s.done) return;
    if (s.warm > 0) {
      s.warm -= delta;
      return;
    }
    s.frames++;
    s.elapsed += delta;
    if (s.elapsed >= seconds) {
      s.done = true;
      const fps = s.frames / s.elapsed;
      onResult(fps >= minFps, fps);
    }
  });

  return null;
}
