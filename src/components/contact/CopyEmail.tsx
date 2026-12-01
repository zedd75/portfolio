"use client";

import { useState } from "react";
import { site } from "@/lib/site";
import styles from "./Contact.module.css";

/** L'adresse e-mail en un clic : copiée dans le presse-papiers, ou ouverte dans la messagerie. */
export function CopyEmail() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(site.links.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${site.links.email}`;
    }
  }

  return (
    <div className={styles.emailRow}>
      <a href={`mailto:${site.links.email}`} className={styles.direct}>
        {site.links.email}
      </a>
      <button type="button" className={styles.copy} onClick={copy} aria-live="polite">
        {copied ? "Copiée ✓" : "Copier"}
      </button>
    </div>
  );
}
