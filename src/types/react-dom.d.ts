/**
 * Déclaration minimale de react-dom : seule createPortal est utilisée (lecteur vidéo agrandi).
 * Évite d'ajouter le paquet @types/react-dom pour une seule fonction.
 */
declare module "react-dom" {
  import type { ReactNode, ReactPortal } from "react";
  export function createPortal(children: ReactNode, container: Element | DocumentFragment, key?: string | null): ReactPortal;
}
