"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Color, Mesh, MeshStandardMaterial, ShaderMaterial, type BufferGeometry, type Texture, type Vector3 } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { geometry as shape, palette } from "../config";
import { rockFragment, rockVertex } from "../shaders/rock";
import { useMotion } from "./motion";
import { Nucleus } from "./Nucleus";

interface Rock {
  geometry: BufferGeometry;
  map: Texture;
}

/**
 * Le noyau : CometStudio, en rocher de glace (modèle 3D chargé à part, ~190 Ko).
 * Le modèle n'est sculpté que de face : il regarde toujours la caméra et oscille à peine.
 * Pendant le chargement, ou si le fichier manque, le noyau dessiné par le code reste affiché.
 */
export function RockNucleus({ sunDirection }: { sunDirection: Vector3 }) {
  const ref = useRef<Mesh>(null);
  const motion = useMotion();
  const invalidate = useThree((state) => state.invalidate);
  const [rock, setRock] = useState<Rock | null>(null);

  useEffect(() => {
    let alive = true;
    new GLTFLoader().load(
      shape.rock.url,
      (gltf) => {
        let found: Rock | null = null;
        gltf.scene.traverse((child) => {
          if (!found && child instanceof Mesh && child.material instanceof MeshStandardMaterial && child.material.map) {
            found = { geometry: child.geometry, map: child.material.map };
          }
        });
        if (!alive || !found) return;
        setRock(found);
        /* Image fixe : on redessine une fois, le rocher remplace le noyau dessiné. */
        invalidate();
      },
      undefined,
      () => {
        /* Fichier introuvable : on garde le noyau dessiné, sans erreur visible. */
      },
    );
    return () => {
      alive = false;
    };
  }, [invalidate]);

  const material = useMemo(
    () =>
      rock &&
      new ShaderMaterial({
        vertexShader: rockVertex,
        fragmentShader: rockFragment,
        uniforms: {
          uMap: { value: rock.map },
          uSunDir: { value: sunDirection },
          uFrost: { value: new Color(palette.frost) },
          uExposure: { value: shape.rock.exposure },
        },
      }),
    [rock, sunDirection],
  );

  useEffect(() => () => material?.dispose(), [material]);
  useEffect(
    () => () => {
      rock?.geometry.dispose();
      rock?.map.dispose();
    },
    [rock],
  );

  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    /* Face à la caméra (en tenant compte de l'inclinaison du groupe de la comète). */
    mesh.lookAt(state.camera.position);
    if (motion) {
      const t = state.clock.elapsedTime;
      mesh.rotateY(Math.sin(t * 0.31) * shape.rock.sway);
      mesh.rotateX(Math.sin(t * 0.23 + 1.3) * shape.rock.sway * 0.6);
    }
  });

  if (!rock || !material) return <Nucleus sunDirection={sunDirection} />;
  return <mesh ref={ref} geometry={rock.geometry} material={material} scale={shape.rock.size} />;
}
