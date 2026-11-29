"use client";

import { useEffect } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { useFocus } from "@/components/system/focus";
import { bodies } from "../config";
import { useSceneLabel } from "../lib/useSceneLabel";

/** Les clics sur le texte ou sur une fenêtre ne doivent pas viser la comète cachée derrière. */
const IGNORED = ".hero, .panel";
const settings = bodies.cometstudio;

/**
 * Zone cliquable invisible autour du noyau de la comète, et son étiquette.
 * Un clic : la caméra s'approche et la fenêtre CometStudio s'ouvre.
 */
export function CometHit() {
  const { toggle } = useFocus();
  useSceneLabel(settings.logoAnchor, settings.label, {
    className: "scene-logo",
    image: settings.logo,
    onClick: () => toggle("cometstudio"),
  });
  useEffect(() => () => void (document.body.style.cursor = ""), []);

  const onClick = (event: ThreeEvent<MouseEvent>) => {
    const target = event.nativeEvent.target;
    if (target instanceof Element && target.closest(IGNORED)) return;
    event.stopPropagation();
    toggle("cometstudio");
  };

  return (
    <mesh
      position={[...settings.position]}
      onClick={onClick}
      onPointerOver={() => void (document.body.style.cursor = "pointer")}
      onPointerOut={() => void (document.body.style.cursor = "")}
    >
      <sphereGeometry args={[settings.hitRadius, 16, 16]} />
      <meshBasicMaterial colorWrite={false} depthWrite={false} />
    </mesh>
  );
}
