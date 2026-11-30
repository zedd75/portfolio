"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import { viewMode } from "../config";

export type PortraitSide = "below" | "above" | "left";

interface SceneLabelOptions {
  className?: string;
  /** Rend l'étiquette cliquable (même action que le clic sur le corps 3D). */
  onClick?: () => void;
  /** Une image (logo) à la place du texte ; le texte reste en texte alternatif. */
  image?: string;
  /**
   * Écran en hauteur (téléphone) : côté où placer le nom, choisi corps par corps
   * pour qu'il tombe dans une zone libre (ni sur le noyau, ni sur un autre nom).
   * Sans valeur : à droite du point, comme sur ordinateur.
   */
  portraitSide?: PortraitSide;
  /** Écran bas et large (téléphone couché) : même principe, côté choisi corps par corps. */
  shortSide?: PortraitSide;
}

/**
 * Étiquette HTML accrochée à un point 3D : un vrai texte net (pas une texture),
 * repositionné à chaque image. Placé dans le calque décoratif de la scène,
 * donc caché aux lecteurs d'écran comme le reste du décor : l'équivalent
 * accessible est un vrai bouton dans l'accroche.
 */
export function useSceneLabel(
  position: readonly [number, number, number],
  text: string,
  { className = "scene-label", onClick, image, portraitSide, shortSide }: SceneLabelOptions = {},
) {
  const gl = useThree((state) => state.gl);
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const element = useRef<HTMLSpanElement | null>(null);
  const world = useMemo(() => new Vector3(...position), [position]);
  const projected = useMemo(() => new Vector3(), []);
  const handler = useRef(onClick);
  handler.current = onClick;
  const clickable = Boolean(onClick);
  const mode = viewMode(size.width, size.height);
  const side = mode === "portrait" ? portraitSide : mode === "short" ? shortSide : undefined;

  useEffect(() => {
    const host = gl.domElement.parentElement;
    if (!host) return;
    const label = document.createElement("span");
    label.className = [className, clickable && `${className}--action`, side && `${className}--${side}`].filter(Boolean).join(" ");
    if (image) {
      const img = document.createElement("img");
      img.src = image;
      img.alt = text;
      img.draggable = false;
      label.appendChild(img);
    } else {
      label.textContent = text;
    }
    /* Le clic ne doit pas remonter jusqu'à la scène, sinon il compterait deux fois. */
    const onLabelClick = (event: MouseEvent) => {
      event.stopPropagation();
      handler.current?.();
    };
    if (clickable) label.addEventListener("click", onLabelClick);
    host.appendChild(label);
    element.current = label;
    return () => {
      label.removeEventListener("click", onLabelClick);
      label.remove();
      element.current = null;
    };
  }, [gl, text, className, clickable, image, side]);

  useFrame(() => {
    const label = element.current;
    if (!label) return;
    /* La caméra peut avoir bougé depuis le dernier rendu (ou n'avoir jamais été
       rendue, en image fixe) : on met ses matrices à jour avant de projeter. */
    camera.updateMatrixWorld();
    projected.copy(world).project(camera);
    const x = (projected.x * 0.5 + 0.5) * size.width;
    const y = (-projected.y * 0.5 + 0.5) * size.height;
    label.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    label.style.opacity = projected.z < 1 ? "" : "0";
  });
}
