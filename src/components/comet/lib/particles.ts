import { BufferAttribute, BufferGeometry } from "three";
import type { Rand } from "./random";

/**
 * Fabrique une géométrie de particules animées entièrement par le GPU.
 * Chaque particule ne porte que des graines (aSeed) : le shader calcule
 * sa position à chaque image. Aucun calcul par particule côté JavaScript,
 * d'où la fluidité même avec des dizaines de milliers de points.
 */
export function createSeedGeometry(
  count: number,
  fillSeed: (out: Float32Array, offset: number) => void,
  extra?: { name: string; itemSize: number; fill: (out: Float32Array, offset: number) => void },
): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));

  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) fillSeed(seeds, i * 4);
  geometry.setAttribute("aSeed", new BufferAttribute(seeds, 4));

  if (extra) {
    const data = new Float32Array(count * extra.itemSize);
    for (let i = 0; i < count; i++) extra.fill(data, i * extra.itemSize);
    geometry.setAttribute(extra.name, new BufferAttribute(data, extra.itemSize));
  }
  return geometry;
}

/** Remplit 4 graines uniformes entre 0 et 1. */
export function uniformSeeds(rand: Rand) {
  return (out: Float32Array, o: number) => {
    out[o] = rand();
    out[o + 1] = rand();
    out[o + 2] = rand();
    out[o + 3] = rand();
  };
}
