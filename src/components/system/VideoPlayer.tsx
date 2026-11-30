"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { createPortal } from "react-dom";
import styles from "./VideoPlayer.module.css";

interface VideoPlayerProps {
  src: string;
  poster?: string;
  /** Nom du projet, pour les libellés d'accessibilité. */
  title: string;
  /** La fenêtre du projet est ouverte : lecture automatique (si permise), sinon pause. */
  active: boolean;
  /** false avec les animations réduites : on attend un clic pour lancer. */
  autoPlay: boolean;
}

const format = (s: number) => {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

/**
 * Lecteur vidéo complet : lecture/pause (clic sur l'image ou bouton), barre de progression
 * qu'on fait glisser pour avancer ou reculer, temps écoulé et durée, et « Agrandir » :
 * la vidéo s'ouvre en grand dans la page (pas le plein écran du navigateur).
 * En passant de petit à grand (ou l'inverse), la vidéo reprend au même instant, dans le même état.
 */
export function VideoPlayer({ src, poster, title, active, autoPlay }: VideoPlayerProps) {
  const video = useRef<HTMLVideoElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(true);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [large, setLarge] = useState(false);
  const [mounted, setMounted] = useState(false);
  const frame = useRef(0);
  /* Instant et état gardés au moment d'agrandir ou de réduire. */
  const handoff = useRef<{ time: number; paused: boolean } | null>(null);

  useEffect(() => setMounted(true), []);

  const switchSize = useCallback((next: boolean) => {
    const v = video.current;
    if (v) handoff.current = { time: v.currentTime, paused: v.paused };
    setLarge(next);
  }, []);

  /* Après le changement de taille, la nouvelle vidéo reprend là où en était l'ancienne. */
  useEffect(() => {
    const v = video.current;
    const h = handoff.current;
    if (!v || !h) return;
    handoff.current = null;
    const resume = () => {
      v.currentTime = h.time;
      setTime(h.time);
      if (!h.paused) v.play().catch(() => {});
    };
    if (v.readyState >= 1) resume();
    else {
      v.preload = "auto";
      v.addEventListener("loadedmetadata", resume, { once: true });
    }
  }, [large]);

  /* Ouverture de la fenêtre : la vidéo repart du début ; fermeture : pause et retour en petit. */
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (active && autoPlay) {
      v.currentTime = 0;
      v.play().catch(() => {});
    } else if (!active) {
      v.pause();
      setLarge(false);
    }
  }, [active, autoPlay]);

  /* Barre fluide pendant la lecture (l'événement timeupdate seul est trop saccadé). */
  useEffect(() => {
    if (paused) return;
    const tick = () => {
      if (video.current) setTime(video.current.currentTime);
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [paused]);

  const toggle = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }, []);

  const seek = (value: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = value;
    setTime(value);
  };

  /* Mode agrandi : Échap referme le grand format sans fermer la fenêtre du projet. */
  useEffect(() => {
    if (!large) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopImmediatePropagation();
        switchSize(false);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [large, switchSize]);

  const player = (
    <Player
      video={video}
      src={src}
      poster={poster}
      title={title}
      paused={paused}
      time={time}
      duration={duration}
      large={large}
      onToggle={toggle}
      onSeek={seek}
      onLarge={() => switchSize(!large)}
      onPlay={() => setPaused(false)}
      onPause={() => setPaused(true)}
      onTime={(t) => setTime(t)}
      onDuration={(d) => setDuration(d)}
    />
  );

  return (
    <div ref={slot} className={styles.slot}>
      {large && mounted
        ? createPortal(
            <div className={styles.overlay} role="dialog" aria-modal="true" aria-label={`Vidéo de ${title} en grand`} onClick={() => switchSize(false)}>
              <div className={styles.overlayInner} onClick={(e) => e.stopPropagation()}>
                {player}
              </div>
            </div>,
            document.body,
          )
        : player}
    </div>
  );
}

interface PlayerProps {
  video: RefObject<HTMLVideoElement | null>;
  src: string;
  poster?: string;
  title: string;
  paused: boolean;
  time: number;
  duration: number;
  large: boolean;
  onToggle: () => void;
  onSeek: (t: number) => void;
  onLarge: () => void;
  onPlay: () => void;
  onPause: () => void;
  onTime: (t: number) => void;
  onDuration: (d: number) => void;
}

function Player(p: PlayerProps) {
  const progress = p.duration ? (p.time / p.duration) * 100 : 0;
  return (
    <div className={`${styles.player} ${p.large ? styles.isLarge : ""}`} data-paused={p.paused}>
      <video
        ref={p.video}
        className={styles.video}
        src={p.src}
        poster={p.poster}
        muted
        loop
        playsInline
        preload="none"
        onClick={p.onToggle}
        onPlay={p.onPlay}
        onPause={p.onPause}
        onTimeUpdate={(e) => p.onTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => p.onDuration(e.currentTarget.duration)}
        onDurationChange={(e) => p.onDuration(e.currentTarget.duration)}
      />
      <button type="button" className={styles.bigPlay} onClick={p.onToggle} aria-label={`Lire la démonstration de ${p.title}`} tabIndex={p.paused ? 0 : -1}>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M7 4.5v15l13-7.5z" />
        </svg>
      </button>

      <div className={styles.controls}>
        <button type="button" className={styles.icon} onClick={p.onToggle} aria-label={p.paused ? "Lecture" : "Pause"}>
          {p.paused ? (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" /></svg>
          )}
        </button>
        <span className={styles.time}>{format(p.time)}</span>
        <input
          className={styles.seek}
          type="range"
          min={0}
          max={p.duration || 0}
          step={0.1}
          value={p.time}
          onChange={(e) => p.onSeek(Number(e.currentTarget.value))}
          aria-label="Position dans la vidéo"
          aria-valuetext={`${format(p.time)} sur ${format(p.duration)}`}
          style={{ "--progress": `${progress}%` } as CSSProperties}
        />
        <span className={styles.time}>{format(p.duration)}</span>
        <button type="button" className={styles.icon} onClick={p.onLarge} aria-label={p.large ? "Réduire la vidéo" : "Agrandir la vidéo"}>
          {p.large ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
          )}
        </button>
      </div>
    </div>
  );
}
