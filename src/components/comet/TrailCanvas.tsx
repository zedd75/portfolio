"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { trail } from "./config";
import { DustTrail } from "./scene/DustTrail";
import { MotionProvider } from "./scene/motion";

/**
 * Ne dessine que lorsqu'il y a quelque chose à montrer : à chaque mouvement de souris,
 * puis tant que les derniers grains vivent. Souris immobile = aucune image calculée.
 */
function WakeOnMove() {
  const invalidate = useThree((state) => state.invalidate);
  const clock = useThree((state) => state.clock);
  /** Instant (horloge de la scène) du dernier mouvement de souris. */
  const lastMove = useRef(-Infinity);

  useEffect(() => {
    const wake = () => {
      lastMove.current = clock.getElapsedTime();
      invalidate();
    };
    window.addEventListener("pointermove", wake, { passive: true });
    return () => window.removeEventListener("pointermove", wake);
  }, [clock, invalidate]);

  useFrame((state) => {
    if (state.clock.elapsedTime - lastMove.current < trail.life + 0.2) invalidate();
  });

  return null;
}

/**
 * Couche transparente, fixe sur toute la fenêtre, qui ne porte que la traînée du curseur :
 * elle reste active quand on descend dans la page (la scène de l'accueil, elle, se met en pause).
 * Chargée à part, uniquement avec une souris et une vraie carte graphique.
 */
export default function TrailCanvas() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop="demand"
      gl={{ antialias: false, alpha: true, stencil: false, depth: false, powerPreference: "high-performance" }}
      camera={{ fov: 30, near: 0.1, far: 50, position: [0, 0, 6] }}
      /* La souris est suivie sur toute la page ; la couche, elle, ne capte aucun clic. */
      eventSource={document.body}
      eventPrefix="client"
    >
      <MotionProvider value>
        <WakeOnMove />
        <DustTrail />
      </MotionProvider>
    </Canvas>
  );
}
