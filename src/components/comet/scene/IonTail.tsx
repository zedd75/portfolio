"use client";

import { useMemo } from "react";
import { Color } from "three";
import { geometry as shape, palette, SEED } from "../config";
import { createSeedGeometry } from "../lib/particles";
import { createRand } from "../lib/random";
import { ionTailVertex } from "../shaders/ionTail";
import { GpuParticles } from "./GpuParticles";

const FILAMENTS = 9;
/** Place de chaque filament dans la largeur de la queue (0 = centre, 1 = bord), fixée à la main. */
const STRAND_PLACE = [0.95, 0.55, 0.8, 0.35, 1, 0.65, 0.45, 0.9, 0.7];

/** Queue ionique : la queue droite et bleue (dans le portfolio : la technique). */
export function IonTail({ count }: { count: number }) {
  const geometry = useMemo(() => {
    const rand = createRand(SEED + 1);
    return createSeedGeometry(count, (out, o) => {
      out[o] = rand();
      const angle = rand();
      /* 60 % des particules forment des filaments nets, le reste un voile diffus. */
      const filament = rand() < 0.6;
      const index = Math.floor(angle * FILAMENTS);
      out[o + 1] = filament ? (index + 0.5) / FILAMENTS + (rand() - 0.5) * 0.01 : angle;
      out[o + 2] = rand();
      /* Chaque filament garde sa place dans la largeur (filets nets, comme sur le croquis
         d'Omar) ; le voile diffus, lui, remplit tout. */
      out[o + 3] = filament ? (STRAND_PLACE[index] ?? 0.7) + (rand() - 0.5) * 0.06 : rand();
    });
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uLength: { value: shape.ion.length },
      uSpeed: { value: shape.ion.speed },
      uSize: { value: shape.ion.size },
      uStart: { value: shape.ion.start },
      uTaper: { value: shape.ion.taper },
      uCore: { value: new Color(palette.ionCore) },
      uTip: { value: new Color(palette.ionTip) },
    }),
    [],
  );

  return <GpuParticles geometry={geometry} vertexShader={ionTailVertex} uniforms={uniforms} />;
}
