"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { LoaderCircle, X } from "lucide-react";
import { cmsArticlePayload } from "./assets";
import { cmsWebhookUrl } from "./cms-webhook";
import type { Project } from "./types";
import { writerAuthorizedFetch } from "./writer-auth-client";
import styles from "./cms-webhook.module.css";

export function CmsWebhookDialog({ project, onClose, onAccepted }: {
  project: Project;
  onClose: () => void;
  onAccepted: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [destination, setDestination] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const url = cmsWebhookUrl(destination.trim());
    if (!url || url.href.length > 2048) {
      setError("Enter an HTTPS webhook URL from hosted Zapier, Make, or n8n Cloud.");
      return;
    }
    setSending(true);
    setError("");
    try {
      const result = await writerAuthorizedFetch("/api/writer-workspace/cms-webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.href, article: cmsArticlePayload(project) }),
      });
      const body = await result.json().catch(() => null);
      if (!result.ok || body?.accepted !== true)
        throw new Error(body?.error || "Studio couldn’t confirm delivery. Check the workflow before sending again.");
      onAccepted();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Studio couldn’t confirm delivery. Check the workflow.");
    } finally {
      setSending(false);
    }
  }

  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="cms-webhook-title" onCancel={(event) => {
      event.preventDefault();
      if (!sending) onClose();
    }}>
      <form onSubmit={(event) => void send(event)}>
        <header>
          <h2 id="cms-webhook-title">Send article to webhook</h2>
          <button type="button" className={styles.close} aria-label="Close webhook export" onClick={onClose} disabled={sending}><X size={18} /></button>
        </header>
        <p>Send the current article’s HTML, Markdown, and SEO metadata to a hosted Zapier, Make, or n8n Cloud workflow.</p>
        <label htmlFor="cms-webhook-url">Webhook URL</label>
        <input id="cms-webhook-url" type="url" inputMode="url" value={destination} onChange={(event) => setDestination(event.target.value)}
          autoComplete="off" spellCheck={false} placeholder="https://" maxLength={2048} required disabled={sending} />
        {error && <p className={styles.error} role="alert">{error}</p>}
        <footer>
          <button type="button" onClick={onClose} disabled={sending}>Cancel</button>
          <button type="submit" className={styles.send} disabled={sending}>
            {sending && <LoaderCircle size={16} aria-hidden="true" />}
            {sending ? "Sending…" : "Send article"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
