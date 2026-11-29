"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, ShaderMaterial, type Mesh, type Vector3 } from "three";
import { geometry as shape, palette } from "../config";
import { createNucleusGeometry } from "../lib/nucleusGeometry";
import { nucleusFragment, nucleusVertex } from "../shaders/nucleus";
import { useMotion, useShaderTime } from "./motion";

/** Le noyau : CometStudio. Tourne très lentement sur lui-même. */
export function Nucleus({ sunDirection }: { sunDirection: Vector3 }) {
  const ref = useRef<Mesh>(null);
  const motion = useMotion();

  const geometry = useMemo(
    () => createNucleusGeometry(shape.nucleusRadius, shape.nucleusShape, shape.nucleusRelief),
    [],
  );
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: nucleusVertex,
        fragmentShader: nucleusFragment,
        uniforms: {
          uTime: { value: 0 },
          uSunDir: { value: sunDirection },
          uRock: { value: new Color(palette.rock) },
          uIce: { value: new Color(palette.ice) },
          uFrost: { value: new Color(palette.frost) },
          /* Ramène la petite taille du noyau à une échelle de bruit lisible. */
          uScale: { value: 1 / shape.nucleusRadius },
        },
      }),
    [sunDirection],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);
  useShaderTime(material);

  useFrame((_, delta) => {
    if (motion && ref.current) ref.current.rotation.y += delta * 0.06;
  });

  return <mesh ref={ref} geometry={geometry} material={material} rotation={[0.4, 0.9, 0.2]} />;
}
