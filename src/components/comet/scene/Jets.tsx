"use client";

import { useMemo } from "react";
import { Color, Vector3 } from "three";
import { geometry as shape, palette, SEED } from "../config";
import { createSeedGeometry, uniformSeeds } from "../lib/particles";
import { createRand, gaussian } from "../lib/random";
import { jetsVertex } from "../shaders/jets";
import { GpuParticles } from "./GpuParticles";

/** Deux jets principaux côté Soleil (+X), comme sur les noyaux photographiés. */
const JET_AXES = [new Vector3(1, 0.45, 0.25).normalize(), new Vector3(0.8, -0.3, -0.5).normalize()];

export function Jets({ count }: { count: number }) {
  const geometry = useMemo(() => {
    const rand = createRand(SEED + 3);
    const dir = new Vector3();
    return createSeedGeometry(count, uniformSeeds(rand), {
      name: "aDir",
      itemSize: 3,
      fill: (out, o) => {
        if (rand() < 0.7) {
          const axis = JET_AXES[rand() < 0.5 ? 0 : 1] ?? JET_AXES[0]!;
          dir.set(axis.x + gaussian(rand) * 0.15, axis.y + gaussian(rand) * 0.15, axis.z + gaussian(rand) * 0.15);
        } else {
          dir.set(Math.abs(gaussian(rand)), gaussian(rand), gaussian(rand));
        }
        dir.normalize();
        out[o] = dir.x;
        out[o + 1] = dir.y;
        out[o + 2] = dir.z;
      },
    });
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uSpeed: { value: shape.jets.speed },
      uSize: { value: shape.jets.size },
      uRadius: { value: shape.nucleusRadius },
      uReach: { value: shape.jets.reach },
      uPush: { value: shape.jets.push },
      uColor: { value: new Color(palette.jet) },
    }),
    [],
  );

  return <GpuParticles geometry={geometry} vertexShader={jetsVertex} uniforms={uniforms} />;
}
