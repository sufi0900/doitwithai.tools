"use client";

import { useEffect, useRef } from "react";
import { useWorkspace } from "@/features/tools-workspace/WorkspaceProvider";
import styles from "./standalone.module.css";

export default function WriterSignInDialog({ action, close }: { action: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const account = useWorkspace();
  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  }, []);
  return (
    <dialog ref={dialog} className={styles.signIn} aria-labelledby="writer-sign-in-title"
      onCancel={(event) => { event.preventDefault(); close(); }}>
      <h2 id="writer-sign-in-title">Sign in to {action}</h2>
      <p>Continue with Google to return to this article. You can keep reviewing your preview without signing in.</p>
      <div className={styles.actions}>
        <button type="button" className={styles.primary} disabled={!account?.ready || account.signingIn} onClick={() => account?.signIn(window.location.pathname + window.location.search)}>
          {account?.signingIn ? "Opening Google…" : "Continue with Google"}
        </button>
        <button type="button" className={styles.secondary} onClick={close}>Back to writing</button>
      </div>
      {account?.message && <p role="alert">{account.message}</p>}
    </dialog>
  );
}
