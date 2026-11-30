"use client";

import { useLayoutEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import { useFocus } from "@/components/system/focus";
import type { ProjectId } from "@/lib/projects";
import { bodies, camera as cam } from "../config";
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
  const base = useMemo(() => new Vector3(...cam.position), []);
  const target = useMemo(() => new Vector3(...cam.target), []);
  /* Un point de vue rapproché par projet, calculé une fois. */
  const poses = useMemo(
    () => Object.fromEntries((Object.keys(bodies) as ProjectId[]).map((id) => [id, focusPose(id, base)])) as Record<ProjectId, Pose>,
    [base],
  );
  const desired = useMemo(() => new Vector3(), []);
  const look = useMemo(() => new Vector3(...cam.target), []);

  useLayoutEffect(() => {
    camera.position.copy(base);
    camera.lookAt(target);
  }, [camera, base, target]);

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
    look.lerp(pose ? pose.look : target, 1 - Math.exp(-delta * 1.8));
    camera.lookAt(look);
  });

  return null;
}
