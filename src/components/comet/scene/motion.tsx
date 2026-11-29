"use client";

import { createContext, useContext } from "react";
import { useFrame } from "@react-three/fiber";
import type { ShaderMaterial } from "three";

/**
 * Mouvement autorisé ou non (prefers-reduced-motion).
 * Sans mouvement, la scène est figée sur un instant choisi : la comète reste
 * entière et belle, elle ne bouge simplement pas.
 */
const MotionContext = createContext(true);
export const MotionProvider = MotionContext.Provider;
export const useMotion = () => useContext(MotionContext);

/** Instant figé : assez tard pour que les queues soient déjà pleines. */
export const FROZEN_TIME = 24;

export function setUniform(material: ShaderMaterial, name: string, value: unknown) {
  const uniform = material.uniforms[name];
  if (uniform) uniform.value = value;
}

/** Fait avancer uTime à chaque image (ou le fige si le mouvement est réduit). */
export function useShaderTime(material: ShaderMaterial) {
  const motion = useMotion();
  useFrame((state) => {
    setUniform(material, "uTime", motion ? state.clock.elapsedTime + FROZEN_TIME : FROZEN_TIME);
  });
}
