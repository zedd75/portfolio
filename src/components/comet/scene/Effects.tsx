"use client";

import { Bloom, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";

/**
 * Post-traitement sobre : un bloom retenu (pas de « néon »), un grain de film
 * très léger qui casse le côté numérique, et un vignettage qui creuse le noir.
 */
export function Effects() {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom mipmapBlur intensity={0.85} luminanceThreshold={0.12} luminanceSmoothing={0.35} radius={0.75} />
      <Noise premultiply opacity={0.35} />
      <Vignette offset={0.2} darkness={0.85} />
    </EffectComposer>
  );
}
