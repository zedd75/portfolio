"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

/**
 * Garde-fou de fluidité : si la scène tourne sous `minFps` pendant
 * `seconds` d'affilée, on prévient le parent, qui passe en image fixe.
 * Mieux vaut une belle image immobile qu'une animation saccadée.
 */
export function FrameGuard({ onSlow, minFps = 24, seconds = 4 }: { onSlow: () => void; minFps?: number; seconds?: number }) {
  const state = useRef({ slowFor: 0, warmup: 1.5, done: false });

  useFrame((_, delta) => {
    const s = state.current;
    if (s.done) return;
    /* Retour d'onglet ou pause : un énorme écart isolé n'est pas de la lenteur. */
    if (delta > 0.25) {
      s.slowFor = 0;
      return;
    }
    if (s.warmup > 0) {
      s.warmup -= delta;
      return;
    }
    s.slowFor = delta > 1 / minFps ? s.slowFor + delta : 0;
    if (s.slowFor >= seconds) {
      s.done = true;
      onSlow();
    }
  });

  return null;
}
