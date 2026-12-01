"use client";

import { useMemo } from "react";
import { Euler, Vector3 } from "three";
import { cloud, geometry as shape, palette, SEED, volumes } from "../config";
import type { Quality } from "../quality";
import { Coma } from "./Coma";
import { CometHit } from "./CometHit";
import { DustTail } from "./DustTail";
import { IonTail } from "./IonTail";
import { Jets } from "./Jets";
import { RockNucleus } from "./RockNucleus";
import { DriftDust } from "./Starfield";
import { TailVolume } from "./TailVolume";

/**
 * Assemble la comète, en couches :
 * voiles fibreux (matière) → particules (étincelle) → nuage de grains (vitesse) → noyau.
 * Le halo reste hors du groupe incliné, car il doit toujours faire face à la caméra.
 */
export function Comet({ quality }: { quality: Quality }) {
  const sunDirection = useMemo(() => new Vector3(1, 0, 0).applyEuler(new Euler(...shape.tilt)).normalize(), []);

  return (
    <group>
      <CometHit />
      <Coma intensity={1.1} />
      <group rotation={shape.tilt}>
        <TailVolume settings={volumes.dust} seed={3.7} />
        <TailVolume settings={volumes.ion} seed={11.2} />
        <DustTail count={quality.dust} />
        <IonTail count={quality.ion} />
        <DriftDust
          count={quality.cloud}
          box={cloud.box}
          position={cloud.offset}
          speed={cloud.speed}
          size={cloud.size}
          alpha={cloud.alpha}
          focus={1}
          color={palette.frost}
          seed={SEED + 8}
        />
        <Jets count={quality.jets} />
        <RockNucleus sunDirection={sunDirection} />
      </group>
    </group>
  );
}
