"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { AdditiveBlending, Color, ShaderMaterial, type Mesh } from "three";
import { useFocus } from "@/components/system/focus";
import { bodies } from "../config";
import { useSceneLabel } from "../lib/useSceneLabel";
import { starGlowFragment, starGlowVertex } from "../shaders/starGlow";
import { sunCoronaFragment, sunCoronaVertex, sunSurfaceFragment, sunSurfaceVertex } from "../shaders/sun";
import { setUniform, useMotion, useShaderTime } from "./motion";

/** Les clics sur le texte ou sur une fenêtre ne doivent pas viser l'étoile cachée derrière. */
const IGNORED = ".hero, .panel";

const settings = bodies.luminaa;

function sunColors() {
  return {
    uHot: { value: new Color(settings.sun.hot) },
    uWarm: { value: new Color(settings.sun.warm) },
    uDeep: { value: new Color(settings.sun.deep) },
  };
}

/**
 * Luminaa : une étoile laiton, plus loin dans la profondeur que la comète.
 * De loin, un point brillant avec ses aigrettes ; de près, un petit soleil
 * (surface qui bouillonne, couronne et jets de lumière).
 * Cliquable : la caméra s'approche et la fenêtre du projet s'ouvre.
 * Au survol, l'étoile s'avive et le curseur devient une main.
 */
export function Luminaa() {
  const motion = useMotion();
  const invalidate = useThree((state) => state.invalidate);
  const { focus, toggle } = useFocus();
  const glow = useRef<Mesh>(null);
  const corona = useRef<Mesh>(null);
  const hovered = useRef(false);

  const materials = useMemo(() => {
    const additive = { transparent: true, depthWrite: false, blending: AdditiveBlending } as const;
    return {
      glow: new ShaderMaterial({
        vertexShader: starGlowVertex,
        fragmentShader: starGlowFragment,
        uniforms: {
          uTime: { value: 0 },
          uCore: { value: new Color(settings.core) },
          uGlow: { value: new Color(settings.glow) },
          uIntensity: { value: 1 },
        },
        ...additive,
      }),
      surface: new ShaderMaterial({
        vertexShader: sunSurfaceVertex,
        fragmentShader: sunSurfaceFragment,
        uniforms: { uTime: { value: 0 }, uScale: { value: 1 / settings.radius }, uIntensity: { value: 1 }, ...sunColors() },
      }),
      corona: new ShaderMaterial({
        vertexShader: sunCoronaVertex,
        fragmentShader: sunCoronaFragment,
        uniforms: {
          uTime: { value: 0 },
          uDisc: { value: (settings.radius * 0.97) / (settings.coronaSize / 2) },
          uIntensity: { value: 1 },
          ...sunColors(),
        },
        ...additive,
      }),
    };
  }, []);
  const all = useMemo(() => Object.values(materials), [materials]);

  useEffect(() => () => all.forEach((material) => material.dispose()), [all]);
  useEffect(() => () => void (document.body.style.cursor = ""), []);
  useShaderTime(materials.glow);
  useShaderTime(materials.surface);
  useShaderTime(materials.corona);
  useSceneLabel(settings.position, settings.label, {
    onClick: () => toggle("luminaa"),
    portraitSide: settings.portraitLabel,
    shortSide: settings.shortLabel,
  });

  const targetIntensity = () => (hovered.current || focus === "luminaa" ? 1.4 : 1);
  const applyIntensity = (value: number) => all.forEach((material) => setUniform(material, "uIntensity", value));

  /* Image fixe : pas d'animation, on applique directement la nouvelle intensité. */
  useEffect(() => {
    if (motion) return;
    applyIntensity(targetIntensity());
    invalidate();
  });

  useFrame(({ camera }, delta) => {
    glow.current?.quaternion.copy(camera.quaternion);
    corona.current?.quaternion.copy(camera.quaternion);
    if (!motion) return;
    const current = materials.glow.uniforms.uIntensity?.value as number;
    applyIntensity(current + (targetIntensity() - current) * (1 - Math.exp(-delta * 6)));
  });

  const setHover = (value: boolean) => {
    hovered.current = value;
    document.body.style.cursor = value ? "pointer" : "";
    if (!motion) {
      applyIntensity(targetIntensity());
      invalidate();
    }
  };

  const onClick = (event: ThreeEvent<MouseEvent>) => {
    const target = event.nativeEvent.target;
    if (target instanceof Element && target.closest(IGNORED)) return;
    event.stopPropagation();
    toggle("luminaa");
  };

  return (
    <group position={[...settings.position]}>
      <mesh material={materials.surface}>
        <sphereGeometry args={[settings.radius, 48, 48]} />
      </mesh>
      <mesh ref={corona} material={materials.corona} raycast={() => null}>
        <planeGeometry args={[settings.coronaSize, settings.coronaSize]} />
      </mesh>
      <mesh ref={glow} material={materials.glow} raycast={() => null}>
        <planeGeometry args={[settings.glowSize, settings.glowSize]} />
      </mesh>
      {/* Zone cliquable invisible, plus large que l'étoile. */}
      <mesh onClick={onClick} onPointerOver={() => setHover(true)} onPointerOut={() => setHover(false)}>
        <sphereGeometry args={[settings.hitRadius, 12, 12]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
    </group>
  );
}
