"use client";

import { useMemo } from "react";
import { Color } from "three";
import { geometry as shape, palette, SEED } from "../config";
import { createSeedGeometry } from "../lib/particles";
import { createRand, gaussian } from "../lib/random";
import { dustTailVertex } from "../shaders/dustTail";
import { GpuParticles } from "./GpuParticles";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Queue de poussière : la queue courbe et dorée (dans le portfolio : l'humain et le parcours). */
export function DustTail({ count }: { count: number }) {
  const geometry = useMemo(() => {
    const rand = createRand(SEED + 2);
    return createSeedGeometry(count, (out, o) => {
      out[o] = rand();
      out[o + 1] = clamp01(0.5 + gaussian(rand) * 0.2);
      out[o + 2] = rand();
      out[o + 3] = clamp01(0.5 + gaussian(rand) * 0.2);
    });
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uLength: { value: shape.dust.length },
      uSpeed: { value: shape.dust.speed },
      uSize: { value: shape.dust.size },
      uCurve: { value: shape.dust.curve },
      uAlpha: { value: shape.dust.alpha },
      uStart: { value: shape.dust.start },
      uOpen: { value: shape.dust.open },
      uFlare: { value: shape.dust.flare },
      uNear: { value: new Color(palette.dustNear) },
      uMid: { value: new Color(palette.dustMid) },
      uFar: { value: new Color(palette.dustFar) },
    }),
    [],
  );

  return <GpuParticles geometry={geometry} vertexShader={dustTailVertex} uniforms={uniforms} />;
}
