"use client";

import { useMemo } from "react";
import { Color } from "three";
import { geometry as shape, palette, SEED } from "../config";
import { createSeedGeometry } from "../lib/particles";
import { createRand } from "../lib/random";
import { ionTailVertex } from "../shaders/ionTail";
import { GpuParticles } from "./GpuParticles";

const FILAMENTS = 9;

/** Queue ionique : la queue droite et bleue (dans le portfolio : la technique). */
export function IonTail({ count }: { count: number }) {
  const geometry = useMemo(() => {
    const rand = createRand(SEED + 1);
    return createSeedGeometry(count, (out, o) => {
      out[o] = rand();
      const angle = rand();
      /* 60 % des particules forment des filaments nets, le reste un voile diffus. */
      out[o + 1] = rand() < 0.6 ? (Math.floor(angle * FILAMENTS) + 0.5) / FILAMENTS + (rand() - 0.5) * 0.01 : angle;
      out[o + 2] = rand();
      out[o + 3] = rand();
    });
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uLength: { value: shape.ion.length },
      uSpeed: { value: shape.ion.speed },
      uSize: { value: shape.ion.size },
      uCore: { value: new Color(palette.ionCore) },
      uTip: { value: new Color(palette.ionTip) },
    }),
    [],
  );

  return <GpuParticles geometry={geometry} vertexShader={ionTailVertex} uniforms={uniforms} />;
}
