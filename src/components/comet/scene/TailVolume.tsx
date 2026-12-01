"use client";

import { useEffect, useMemo } from "react";
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, ShaderMaterial } from "three";
import { tailVolumeFragment, tailVolumeVertex } from "../shaders/tailVolume";
import { useShaderTime } from "./motion";

export interface TailVolumeSettings {
  length: number;
  /** Demi-largeur au départ, puis ouverture par unité de longueur. */
  width: number;
  growth: number;
  /** Ouverture exponentielle (0 = ouverture en ligne droite). */
  flare: number;
  /** Largeur ajoutée au départ, qui s'efface le long de la queue (neckTaper). */
  neck: number;
  neckTaper: number;
  curve: number;
  /** Finesse des fibres (plus grand = fibres plus fines). */
  fiber: number;
  /** Longueur des fibres (plus petit = fibres plus longues). */
  stretch: number;
  /** Vitesse d'écoulement des fibres. */
  flow: number;
  intensity: number;
  colors: { near: string; mid: string; far: string };
  /** Nombre de bandes croisées autour de l'axe (volume). */
  layers: number;
}

/** Bande subdivisée (segmentsAlong × segmentsAcross) avec coordonnées aUV. */
function createStrip(along: number, across: number): BufferGeometry {
  const geometry = new BufferGeometry();
  const uv = new Float32Array((along + 1) * (across + 1) * 2);
  const index: number[] = [];
  for (let i = 0; i <= along; i++) {
    for (let j = 0; j <= across; j++) {
      const k = i * (across + 1) + j;
      /* Plus de segments près du noyau, où la queue change vite. */
      uv[k * 2] = Math.pow(i / along, 1.6);
      uv[k * 2 + 1] = (j / across) * 2 - 1;
      if (i < along && j < across) {
        const a = k;
        const b = k + across + 1;
        index.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(uv.length * 1.5), 3));
  geometry.setAttribute("aUV", new BufferAttribute(uv, 2));
  geometry.setIndex(index);
  return geometry;
}

function TailLayer({ geometry, settings, angle, seed }: { geometry: BufferGeometry; settings: TailVolumeSettings; angle: number; seed: number }) {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: tailVolumeVertex,
        fragmentShader: tailVolumeFragment,
        uniforms: {
          uTime: { value: 0 },
          uLength: { value: settings.length },
          uWidth: { value: settings.width },
          uGrowth: { value: settings.growth },
          uFlare: { value: settings.flare },
          uNeck: { value: settings.neck },
          uNeckTaper: { value: settings.neckTaper },
          uCurve: { value: settings.curve },
          uAngle: { value: angle },
          uFlow: { value: settings.flow },
          uFiber: { value: settings.fiber },
          uStretch: { value: settings.stretch },
          uIntensity: { value: settings.intensity / settings.layers },
          uSeed: { value: seed },
          uNear: { value: new Color(settings.colors.near) },
          uMid: { value: new Color(settings.colors.mid) },
          uFar: { value: new Color(settings.colors.far) },
        },
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        blending: AdditiveBlending,
      }),
    [settings, angle, seed],
  );

  useEffect(() => () => material.dispose(), [material]);
  useShaderTime(material);

  return <mesh geometry={geometry} material={material} frustumCulled={false} />;
}

/**
 * Voile d'une queue : quelques bandes croisées qui partagent la même géométrie.
 * Les particules (IonTail, DustTail) ajoutent l'étincelle ; ce voile donne la matière.
 */
export function TailVolume({ settings, seed }: { settings: TailVolumeSettings; seed: number }) {
  const geometry = useMemo(() => createStrip(96, 12), []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <>
      {Array.from({ length: settings.layers }, (_, i) => (
        <TailLayer
          key={i}
          geometry={geometry}
          settings={settings}
          angle={(i / settings.layers) * Math.PI}
          seed={seed + i * 17.3}
        />
      ))}
    </>
  );
}
