"use client";

import { useMemo } from "react";
import { BufferAttribute, Color, Vector3 } from "three";
import { palette, SEED } from "../config";
import { createSeedGeometry, uniformSeeds } from "../lib/particles";
import { createRand, gaussian } from "../lib/random";
import { spaceDustVertex, starsVertex } from "../shaders/space";
import { GpuParticles } from "./GpuParticles";

/** Ciel lointain : peu d'étoiles, faibles. Le vide fait la sensation de froid. */
export function Starfield({ count }: { count: number }) {
  const geometry = useMemo(() => {
    const rand = createRand(SEED + 4);
    const g = createSeedGeometry(count, uniformSeeds(rand));
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const x = gaussian(rand);
      const y = gaussian(rand);
      const z = gaussian(rand);
      const len = Math.hypot(x, y, z) || 1;
      const radius = 120 + rand() * 80;
      positions[i * 3] = (x / len) * radius;
      positions[i * 3 + 1] = (y / len) * radius;
      positions[i * 3 + 2] = (z / len) * radius;
    }
    g.setAttribute("position", new BufferAttribute(positions, 3));
    return g;
  }, [count]);

  const uniforms = useMemo(
    () => ({ uCold: { value: new Color(palette.star) }, uWarm: { value: new Color(palette.starWarm) } }),
    [],
  );

  return <GpuParticles geometry={geometry} vertexShader={starsVertex} uniforms={uniforms} />;
}

export interface DriftDustProps {
  count: number;
  box: readonly [number, number, number];
  position?: readonly [number, number, number];
  speed: number;
  size: number;
  alpha: number;
  /** 0 = nuage uniforme, 1 = concentré autour de l'axe. */
  focus?: number;
  color?: string;
  seed: number;
}

/**
 * Poussière qui défile vers l'arrière (-X). Sert deux fois :
 * le fond (lent, diffus) et le nuage autour de la comète (rapide, concentré).
 */
export function DriftDust({ count, box, position, speed, size, alpha, focus = 0, color = palette.spaceDust, seed }: DriftDustProps) {
  const geometry = useMemo(() => createSeedGeometry(count, uniformSeeds(createRand(seed))), [count, seed]);

  const uniforms = useMemo(
    () => ({
      uSpeed: { value: speed },
      uSize: { value: size },
      uAlpha: { value: alpha },
      uFocus: { value: focus },
      uColor: { value: new Color(color) },
      uBox: { value: new Vector3(...box) },
    }),
    [speed, size, alpha, focus, color, box],
  );

  return (
    <GpuParticles
      geometry={geometry}
      vertexShader={spaceDustVertex}
      uniforms={uniforms}
      position={position ? [...position] : undefined}
    />
  );
}

const SPACE_BOX = [14, 6, 5] as const;
const SPACE_POSITION = [-2, 0, 1] as const;

/** Fond : poussière proche qui donne la vitesse de la comète vers le Soleil. */
export function SpaceDust({ count }: { count: number }) {
  return (
    <DriftDust count={count} box={SPACE_BOX} position={SPACE_POSITION} speed={0.5} size={1.6} alpha={0.22} seed={SEED + 5} />
  );
}
