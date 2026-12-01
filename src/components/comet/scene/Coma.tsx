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
    /* Autour du rocher : halo réglé dans config (geometry.rock.coma), plus doux qu'autour d'une sphère. */
    const halo = shape.rock.coma;
    return new ShaderMaterial({
      vertexShader: comaVertex,
      fragmentShader: comaFragment,
      uniforms: {
        uInner: { value: new Color(palette.comaInner) },
        uOuter: { value: new Color(palette.comaOuter) },
        uIntensity: { value: intensity },
        /* Rayon apparent du noyau, ramené à l'unité du plan. */
        uNucleus: { value: (2 * halo.radius) / size },
        uFalloff: { value: halo.falloff },
        uHollow: { value: halo.hollow },
        uHug: { value: halo.strength },
      },
      transparent: true,
      depthWrite: false,
      /* Le rocher cache la lueur qui passe derrière lui : le halo suit alors sa vraie
         silhouette, au lieu de dessiner un cercle par-dessus. */
      depthTest: true,
      blending: AdditiveBlending,
    });
  }, [intensity, size]);

  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ camera }) => {
    const mesh = ref.current;
    if (!mesh) return;
    mesh.quaternion.copy(camera.quaternion);
    /* Plan reculé juste derrière le rocher (le noyau est à l'origine), pour ne jamais le couper. */
    mesh.position.copy(camera.position).normalize().multiplyScalar(-shape.rock.coma.behind);
  });

  return (
    <mesh ref={ref} material={material} renderOrder={2}>
      <planeGeometry args={[size, size]} />
    </mesh>
  );
}
