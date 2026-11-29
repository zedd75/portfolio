"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { ProjectId } from "@/lib/projects";

/**
 * Le projet « visé » dans la scène : partagé entre la 3D (zoom de la caméra)
 * et le HTML (fenêtre de texte, lien d'accessibilité).
 * Le Canvas de react-three-fiber relaie ce contexte automatiquement.
 */
interface Focus {
  focus: ProjectId | null;
  open: (id: ProjectId) => void;
  close: () => void;
  toggle: (id: ProjectId) => void;
}

const FocusContext = createContext<Focus>({ focus: null, open: () => {}, close: () => {}, toggle: () => {} });

export function FocusProvider({ children }: { children: ReactNode }) {
  const [focus, setFocus] = useState<ProjectId | null>(null);
  const open = useCallback((id: ProjectId) => setFocus(id), []);
  const close = useCallback(() => setFocus(null), []);
  const toggle = useCallback((id: ProjectId) => setFocus((current) => (current === id ? null : id)), []);
  const value = useMemo(() => ({ focus, open, close, toggle }), [focus, open, close, toggle]);
  return <FocusContext.Provider value={value}>{children}</FocusContext.Provider>;
}

export const useFocus = () => useContext(FocusContext);
