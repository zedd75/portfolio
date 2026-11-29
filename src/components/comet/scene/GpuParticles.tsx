"use client";

import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  ShaderMaterial,
  type BufferGeometry,
  type IUniform,
} from "three";
import { softPointFragment } from "../shaders/common";
import { setUniform, useShaderTime } from "./motion";

interface GpuParticlesProps {
  geometry: BufferGeometry;
  vertexShader: string;
  /** Uniformes propres à l'effet ; uTime et uPixelRatio sont ajoutés ici. */
  uniforms: Record<string, IUniform>;
  position?: [number, number, number];
}

/**
 * Brique commune à toutes les particules (queues, jets, étoiles, poussière) :
 * crée le matériau, fait avancer le temps, suit la densité de pixels
 * et libère la mémoire GPU au démontage.
 */
export function GpuParticles({ geometry, vertexShader, uniforms, position }: GpuParticlesProps) {
  const dpr = useThree((state) => state.viewport.dpr);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader: softPointFragment,
        uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 }, ...uniforms },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    [vertexShader, uniforms],
  );

  useEffect(() => setUniform(material, "uPixelRatio", dpr), [material, dpr]);
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useShaderTime(material);

  return <points geometry={geometry} material={material} position={position} frustumCulled={false} />;
}
