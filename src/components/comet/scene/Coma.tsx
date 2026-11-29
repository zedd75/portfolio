"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Color, ShaderMaterial, type Mesh } from "three";
import { geometry as shape, palette } from "../config";
import { comaFragment, comaVertex } from "../shaders/coma";

/** La lueur bleue autour du noyau (dans le portfolio : la stack principale). Toujours face à la caméra. */
export function Coma({ size = 3.2, intensity = 1 }: { size?: number; intensity?: number }) {
  const ref = useRef<Mesh>(null);

  const material = useMemo(() => {
    /* Rayon apparent du noyau (forme comprise), ramené à l'unité du plan. */
    const apparent = shape.nucleusRadius * Math.max(...shape.nucleusShape) * 1.02;
    return new ShaderMaterial({
      vertexShader: comaVertex,
      fragmentShader: comaFragment,
      uniforms: {
        uInner: { value: new Color(palette.comaInner) },
        uOuter: { value: new Color(palette.comaOuter) },
        uIntensity: { value: intensity },
        uNucleus: { value: (2 * apparent) / size },
      },
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: AdditiveBlending,
    });
  }, [intensity, size]);

  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ camera }) => {
    ref.current?.quaternion.copy(camera.quaternion);
  });

  return (
    <mesh ref={ref} material={material} renderOrder={2}>
      <planeGeometry args={[size, size]} />
    </mesh>
  );
}
