"use client";

import { useLayoutEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { PerspectiveCamera, Vector2, Vector3 } from "three";
import { useFocus } from "@/components/system/focus";
import type { ProjectId } from "@/lib/projects";
import { bodies, camera as cam, viewMode } from "../config";
import { useMotion } from "./motion";

interface Pose {
  position: Vector3;
  look: Vector3;
}

/**
 * Point de vue rapproché d'un corps : on avance vers lui sur la ligne qui le
 * relie à la caméra de départ (donc sans tourner autour), à la distance choisie.
 */
function focusPose(id: ProjectId, base: Vector3): Pose {
  const body = bodies[id];
  const center = new Vector3(...body.position);
  const direction = base.clone().sub(center).normalize();
  return {
    position: center.clone().addScaledVector(direction, body.focus.distance),
    look: center.clone().add(new Vector3(...body.focus.look)),
  };
}

/**
 * Caméra : dérive très lente (on flotte dans le vide) et léger suivi de la souris.
 * Quand un projet est visé, elle glisse vers lui, puis revient à la fermeture.
 * Les mouvements sont lents exprès : la lenteur fait l'immensité.
 */
export function CameraRig() {
  const motion = useMotion();
  const { focus } = useFocus();
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  /* Téléphone debout ou couché : autre cadrage (voir camera.portrait et camera.short). */
  /* Largeur et hauteur seulement : l'objet « size » de la scène contient aussi la position de
     défilement ; s'en servir faisait revenir la caméra au repos à chaque défilement (bug vu par Omar). */
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const mode = viewMode(width, height);
  const portrait = mode === "portrait";
  const view = portrait ? cam.portrait : cam;
  const base = useMemo(() => new Vector3(...view.position), [view]);
  const target = useMemo(() => new Vector3(...view.target), [view]);
  /* Un point de vue rapproché par projet. En portrait, la fenêtre du projet monte
     du bas de l'écran : l'objet visé est placé dans la moitié haute. */
  const poses = useMemo(
    () =>
      Object.fromEntries(
        (Object.keys(bodies) as ProjectId[]).map((id) => {
          const pose = focusPose(id, base);
          if (portrait) {
            const center = new Vector3(...bodies[id].position);
            pose.look = center.add(new Vector3(0, -bodies[id].focus.distance * 0.3, 0));
          }
          return [id, pose];
        }),
      ) as Record<ProjectId, Pose>,
    [base, portrait],
  );
  const desired = useMemo(() => new Vector3(), []);
  const look = useMemo(() => new Vector3(), []);
  /* Décalage de l'image en cours (téléphone couché), en fraction de l'écran. */
  const shiftNow = useMemo(() => new Vector2(), []);
  const shiftGoal = useMemo(() => new Vector2(), []);

  useLayoutEffect(() => {
    if (camera instanceof PerspectiveCamera) {
      camera.fov = portrait ? cam.portrait.fov : mode === "short" ? cam.short.fov : cam.fov;
      /* Téléphone couché : l'image est décalée vers la droite et le bas, à côté du texte. */
      if (mode === "short") {
        shiftNow.set(...cam.short.shift);
        camera.setViewOffset(width, height, -shiftNow.x * width, -shiftNow.y * height, width, height);
      } else {
        camera.clearViewOffset();
      }
      camera.updateProjectionMatrix();
    }
    /* En portrait, la caméra penche (voir camera.portrait.up) ; sinon, haut normal. */
    const [ux, uy, uz] = portrait ? cam.portrait.up : [0, 1, 0];
    camera.up.set(ux, uy, uz).normalize();
    camera.position.copy(base);
    look.copy(target);
    camera.lookAt(target);
    /* Image fixe : on redessine une fois avec le nouveau cadrage (rotation de l'écran). */
    invalidate();
  }, [camera, base, target, look, shiftNow, portrait, mode, width, height, invalidate]);

  useFrame((state, delta) => {
    if (!motion) return;
    const t = state.clock.elapsedTime;
    const pose = focus ? poses[focus] : null;
    /* De près, la dérive et le suivi de la souris sont réduits : l'objet reste stable. */
    const sway = pose ? 0.15 : 1;
    const from = pose ? pose.position : base;
    desired.set(
      from.x + (Math.sin(t * 0.05) * cam.drift + state.pointer.x * cam.parallax) * sway,
      from.y + (Math.sin(t * 0.037) * cam.drift * 0.5 + state.pointer.y * cam.parallax * 0.6) * sway,
      from.z + Math.cos(t * 0.043) * cam.drift * 0.8 * sway,
    );
    camera.position.lerp(desired, 1 - Math.exp(-delta * (pose ? 1.5 : 1.2)));
    /* Téléphone couché : pendant le zoom sur un projet, l'image glisse à gauche, sinon
       l'objet visé passerait sous la fenêtre (à droite) ; elle repart à droite à la fermeture. */
    if (mode === "short" && camera instanceof PerspectiveCamera) {
      if (pose) shiftGoal.set(...cam.short.focusShift);
      else shiftGoal.set(...cam.short.shift);
      shiftNow.lerp(shiftGoal, 1 - Math.exp(-delta * 1.8));
      camera.setViewOffset(width, height, -shiftNow.x * width, -shiftNow.y * height, width, height);
    }
    look.lerp(pose ? pose.look : target, 1 - Math.exp(-delta * 1.8));
    camera.lookAt(look);
  });

  return null;
}
