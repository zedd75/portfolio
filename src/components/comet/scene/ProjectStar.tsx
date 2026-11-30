"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { AdditiveBlending, Color, ShaderMaterial, type Mesh } from "three";
import { useFocus } from "@/components/system/focus";
import { bodies } from "../config";
import { useSceneLabel } from "../lib/useSceneLabel";
import { starGlowFragment, starGlowVertex } from "../shaders/starGlow";
import { setUniform, useMotion, useShaderTime } from "./motion";

/** Les clics sur le texte ou sur une fenêtre ne doivent pas viser l'étoile cachée derrière. */
const IGNORED = ".hero, .panel";

/**
 * Petite étoile d'un projet secondaire (les MCP), prise dans la queue dorée.
 * Même comportement que Luminaa, en plus discret : un point vif, un halo,
 * des aigrettes fines ; survol = elle s'avive, clic = zoom et fenêtre.
 */
export function ProjectStar({ id }: { id: "seogeo" | "immo" }) {
  const settings = bodies[id];
  const motion = useMotion();
  const invalidate = useThree((state) => state.invalidate);
  const { focus, toggle } = useFocus();
  const glow = useRef<Mesh>(null);
  const hovered = useRef(false);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: starGlowVertex,
        fragmentShader: starGlowFragment,
        uniforms: {
          uTime: { value: 0 },
          uCore: { value: new Color(settings.core) },
          uGlow: { value: new Color(settings.glow) },
          uIntensity: { value: 1 },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    [settings],
  );

  useEffect(() => () => material.dispose(), [material]);
  useShaderTime(material);
  /* Sur téléphone, chaque nom a son côté (voir portraitLabel et shortLabel dans la config). */
  useSceneLabel(settings.position, settings.label, {
    onClick: () => toggle(id),
    portraitSide: settings.portraitLabel,
    shortSide: settings.shortLabel,
  });

  const target = () => (hovered.current || focus === id ? 1.7 : 1);

  /* Image fixe : pas d'animation, on applique directement. */
  useEffect(() => {
    if (motion) return;
    setUniform(material, "uIntensity", target());
    invalidate();
  });

  useFrame(({ camera }, delta) => {
    glow.current?.quaternion.copy(camera.quaternion);
    if (!motion) return;
    const uniform = material.uniforms.uIntensity;
    if (uniform) uniform.value += (target() - uniform.value) * (1 - Math.exp(-delta * 6));
  });

  const setHover = (value: boolean) => {
    hovered.current = value;
    document.body.style.cursor = value ? "pointer" : "";
    if (!motion) {
      setUniform(material, "uIntensity", target());
      invalidate();
    }
  };

  const onClick = (event: ThreeEvent<MouseEvent>) => {
    const node = event.nativeEvent.target;
    if (node instanceof Element && node.closest(IGNORED)) return;
    event.stopPropagation();
    toggle(id);
  };

  return (
    <group position={[...settings.position]}>
      <mesh>
        <sphereGeometry args={[settings.radius, 12, 12]} />
        <meshBasicMaterial color={settings.core} toneMapped={false} />
      </mesh>
      <mesh ref={glow} material={material} raycast={() => null}>
        <planeGeometry args={[settings.glowSize, settings.glowSize]} />
      </mesh>
      <mesh onClick={onClick} onPointerOver={() => setHover(true)} onPointerOut={() => setHover(false)}>
        <sphereGeometry args={[settings.hitRadius, 10, 10]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
    </group>
  );
}
