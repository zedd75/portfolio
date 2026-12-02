import type { CSSProperties } from "react";

/**
 * Étoile du mode fixe dessinée par le site (croix dorée : cœur, halo, rayons fins), pour un astre
 * retiré de l'illustration afin de le placer ailleurs. Sa taille suit l'agrandissement de l'image
 * (scale), comme si elle y était peinte. Cliquable comme son nom (le vrai bouton est dans l'accroche).
 */
export function StillStar({ transform, scale, onClick }: { transform: string; scale: number; onClick: () => void }) {
  return (
    <span className="still-star" style={{ transform, "--k": scale } as CSSProperties} onClick={onClick}>
      <span className="still-star__glints" />
      <span className="still-star__core" />
    </span>
  );
}
