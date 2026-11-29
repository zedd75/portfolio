"use client";

import { useEffect, useState } from "react";

/**
 * Compteur visible seulement avec ?debug dans l'adresse :
 * images par seconde, niveau de qualité, et résolution réelle du rendu
 * (elle baisse si la résolution adaptative a dû intervenir).
 */
export function Fps({ quality }: { quality: string | null }) {
  const [fps, setFps] = useState(0);
  const [dpr, setDpr] = useState<number | null>(null);

  useEffect(() => {
    let frames = 0;
    let last = performance.now();
    let id = 0;
    const loop = (now: number) => {
      frames++;
      if (now - last >= 1000) {
        setFps(Math.round((frames * 1000) / (now - last)));
        const canvas = document.querySelector<HTMLCanvasElement>(".stage__canvas canvas");
        if (canvas?.clientWidth) setDpr(Math.round((canvas.width / canvas.clientWidth) * 100) / 100);
        frames = 0;
        last = now;
      }
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <output className="fps" aria-live="off">
      {fps} ips · {quality ?? "…"}
      {dpr !== null && ` · rés. ${dpr}`}
    </output>
  );
}
