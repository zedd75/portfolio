"use client";

import { useState, type FormEvent } from "react";
import { contactEndpoint } from "@/lib/contact";
import { ArrowIcon } from "@/components/ui/ArrowIcon";
import { site } from "@/lib/site";
import styles from "./Contact.module.css";

type Status = "idle" | "sending" | "sent" | "error";

/**
 * Formulaire court (nom, e-mail, message) : le plus simple possible pour un recruteur.
 * Envoi par FormSubmit (voir lib/contact.ts), testé et reçu complet le 01/12. En cas d'échec, l'adresse e-mail s'affiche pour
 * écrire directement ; sans service configuré, « Envoyer » ouvre la messagerie du visiteur.
 */
export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    /* Piège à robots : un champ caché que seuls les robots remplissent. */
    if (data.get("_honey")) return;
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (!contactEndpoint) {
      const subject = `Contact depuis le portfolio — ${name}`;
      const body = `${message}\n\n${name}\n${email}`;
      window.location.href = `mailto:${site.links.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch(contactEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, email, message, _subject: `Contact depuis le portfolio — ${name}`, _template: "table", _captcha: "false" }),
      });
      /* FormSubmit répond toujours 200 : le vrai verdict est dans « success ». */
      const result = (await response.json().catch(() => ({}))) as { success?: string | boolean };
      if (!response.ok || String(result.success) !== "true") throw new Error(String(response.status));
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className={`${styles.card} ${styles.sent}`} role="status">
        <p className={styles.sentTitle}>Message envoyé, merci.</p>
        <p className={styles.muted}>Je vous réponds à l&apos;adresse que vous avez indiquée.</p>
        <button type="button" className={styles.ghost} onClick={() => setStatus("idle")}>
          Écrire un autre message
        </button>
      </div>
    );
  }

  return (
    <form className={styles.card} onSubmit={onSubmit}>
      <div className={styles.field}>
        <label htmlFor="contact-name">Nom</label>
        <input id="contact-name" name="name" autoComplete="name" required placeholder="Votre nom" />
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-email">E-mail</label>
        <input id="contact-email" name="email" type="email" autoComplete="email" required placeholder="vous@entreprise.fr" />
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-message">Message</label>
        <textarea id="contact-message" name="message" rows={6} required placeholder="Le poste, la mission ou le projet en quelques lignes." />
      </div>
      <input type="text" name="_honey" className={styles.honey} tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className={styles.actions}>
        <button type="submit" className={styles.submit} disabled={status === "sending"}>
          {status === "sending" ? "Envoi…" : "Envoyer"}
          <span aria-hidden="true">
            <ArrowIcon direction="right" />
          </span>
        </button>
        {status === "error" && (
          <p className={styles.error} role="alert">
            L&apos;envoi n&apos;a pas marché. Écrivez-moi directement : {site.links.email}
          </p>
        )}
      </div>
    </form>
  );
}
