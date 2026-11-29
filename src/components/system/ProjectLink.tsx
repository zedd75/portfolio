"use client";

import { projects, type ProjectId } from "@/lib/projects";
import { useFocus } from "./focus";

/** Équivalent clavier et lecteur d'écran du clic sur un corps de la scène 3D. */
export function ProjectLink({ id }: { id: ProjectId }) {
  const { focus, toggle } = useFocus();
  return (
    <button type="button" aria-controls={id} aria-expanded={focus === id} onClick={() => toggle(id)}>
      {projects[id].name}
    </button>
  );
}
