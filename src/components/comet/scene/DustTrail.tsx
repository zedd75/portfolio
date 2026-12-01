"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Vector2, Vector3, type Camera } from "three";
import { palette, SEED, trail } from "../config";
import { createRand, gaussian } from "../lib/random";
import { trailVertex } from "../shaders/trail";
import { GpuParticles } from "./GpuParticles";
import { FROZEN_TIME } from "./motion";

/** Point de l'écran (coordonnées -1..1) projeté à `depth` unités devant la caméra. */
function screenToWorld(x: number, y: number, camera: Camera, depth: number, out: Vector3): Vector3 {
  return out.set(x, y, 0.5).unproject(camera).sub(camera.position).normalize().multiplyScalar(depth).add(camera.position);
}

function dynamicAttribute(array: Float32Array, itemSize: number): BufferAttribute {
  const attribute = new BufferAttribute(array, itemSize);
  attribute.setUsage(DynamicDrawUsage);
  return attribute;
}

/**
 * Poussière au survol : la souris laisse des grains laiton et glace (les deux couleurs
 * des queues) qui tourbillonnent lentement. Les grains sont recyclés dans un anneau fixe :
 * mémoire constante, aucune création d'objet pendant l'animation.
 */
export function DustTrail() {
  const camera = useThree((state) => state.camera);
  const rand = useMemo(() => createRand(SEED + 6), []);

  const geometry = useMemo(() => {
    const g = new BufferGeometry();
    const n = trail.pool;
    const births = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) births[i * 2] = -1e4;
    g.setAttribute("position", new BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("aOrigin", dynamicAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("aVelocity", dynamicAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("aBirth", dynamicAttribute(births, 2));
    return g;
  }, []);

  const uniforms = useMemo(
    () => ({
      uLife: { value: trail.life },
      uSize: { value: trail.size },
      uBrightness: { value: trail.brightness },
      uGold: { value: new Color(palette.trailGold) },
      uIce: { value: new Color(palette.trailIce) },
    }),
    [],
  );

  const tracker = useRef<{ last: Vector2 | null; cursor: number }>({ last: null, cursor: 0 });
  const work = useMemo(() => ({ a: new Vector3(), b: new Vector3(), dir: new Vector3() }), []);

  useFrame((state) => {
    const pointer = state.pointer;
    const track = tracker.current;

    if (!track.last) {
      if (pointer.x !== 0 || pointer.y !== 0) track.last = pointer.clone();
      return;
    }

    const distance = Math.hypot(pointer.x - track.last.x, pointer.y - track.last.y);
    if (distance < 0.0008) return;

    /* Trajet de la souris dans la scène, et son sens (les grains partent un peu en arrière). */
    screenToWorld(track.last.x, track.last.y, camera, trail.depth, work.a);
    screenToWorld(pointer.x, pointer.y, camera, trail.depth, work.b);
    work.dir.subVectors(work.b, work.a).normalize();

    const origin = geometry.getAttribute("aOrigin") as BufferAttribute;
    const velocity = geometry.getAttribute("aVelocity") as BufferAttribute;
    const birth = geometry.getAttribute("aBirth") as BufferAttribute;
    const now = state.clock.elapsedTime + FROZEN_TIME;
    const count = Math.min(trail.maxPerFrame, Math.ceil(distance * trail.density));

    for (let i = 0; i < count; i++) {
      const f = (i + 1) / count;
      const k = track.cursor;
      origin.setXYZ(
        k,
        work.a.x + (work.b.x - work.a.x) * f,
        work.a.y + (work.b.y - work.a.y) * f,
        work.a.z + (work.b.z - work.a.z) * f,
      );
      velocity.setXYZ(
        k,
        gaussian(rand) * 0.06 - work.dir.x * 0.08,
        gaussian(rand) * 0.06 - work.dir.y * 0.08,
        gaussian(rand) * 0.04 - work.dir.z * 0.08,
      );
      birth.setXY(k, now - rand() * 0.04, rand());
      track.cursor = (k + 1) % trail.pool;
    }

    origin.needsUpdate = true;
    velocity.needsUpdate = true;
    birth.needsUpdate = true;
    track.last.copy(pointer);
  });

  return <GpuParticles geometry={geometry} vertexShader={trailVertex} uniforms={uniforms} />;
}
