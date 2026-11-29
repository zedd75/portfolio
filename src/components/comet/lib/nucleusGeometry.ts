import { IcosahedronGeometry, type BufferGeometry } from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { fbm3 } from "./random";

/**
 * Noyau : une sphère légèrement aplatie (`shape`), cabossée par un bruit
 * fractal (`relief`). Calculé une seule fois au chargement.
 */
export function createNucleusGeometry(
  radius: number,
  shape: readonly [number, number, number],
  relief: number,
  detail = 28,
): BufferGeometry {
  const base = new IcosahedronGeometry(1, detail);
  base.deleteAttribute("normal");
  base.deleteAttribute("uv");
  const geometry = mergeVertices(base);
  base.dispose();

  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    const bumps =
      1 + relief * (fbm3(x * 1.3 + 11, y * 1.3, z * 1.3) - 0.5) + relief * 0.3 * (fbm3(x * 5, y * 5, z * 5 + 7) - 0.5);
    const r = radius * bumps;
    position.setXYZ(i, x * shape[0] * r, y * shape[1] * r, z * shape[2] * r);
  }
  geometry.computeVertexNormals();
  return geometry;
}
