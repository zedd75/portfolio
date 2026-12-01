/**
 * Flèche fine dessinée (plus nette que le caractère « ↗ », identique sur tous les appareils).
 * « diag » : lien qui ouvre un autre site ; « right » : action (envoyer).
 * Décorative : le texte du bouton dit déjà ce qu'il fait.
 */
export function ArrowIcon({ direction = "diag" }: { direction?: "diag" | "right" }) {
  return (
    <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {direction === "diag" ? <path d="M3 9 9 3M4 3h5v5" /> : <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" />}
    </svg>
  );
}
