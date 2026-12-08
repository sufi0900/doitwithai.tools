"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useWorkspace } from "@/features/tools-workspace/WorkspaceProvider";
import { browserAccounts } from "@/features/tools-workspace/supabase";
import { standaloneTopic, standaloneTopicLimit } from "@/features/writer-workspace/standalone";
import styles from "./writer-landing.module.css";

const PENDING_TOPIC_KEY = "doitwithai_pending_writer_topic";

export default function WriterHeroActions() {
  const session = useWorkspace();
  const isSignedIn = Boolean(session?.user && !session.user.is_anonymous);

  const [topic, setTopic] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = standaloneTopic(topic);
    if (cleaned.length < 3 || submitting) return;

    setSubmitting(true);
    try {
      let signedInNow = isSignedIn;
      if (!session?.authReady) {
        const client = await browserAccounts().catch(() => null);
        const account = await client?.auth.getSession().catch(() => null);
        const user = account?.data.session?.user;
        signedInNow = Boolean(user && !user.is_anonymous);
      }

      const targetParams = new URLSearchParams({ mode: "new", topic: cleaned });
      const targetUrl = `/studio/writer?${targetParams.toString()}`;

      if (!signedInNow) {
        try {
          window.sessionStorage.setItem(PENDING_TOPIC_KEY, cleaned);
        } catch {
          // Ignore storage restrictions
        }
        if (session?.signIn) {
          session.signIn(targetUrl);
          return;
        }
        window.location.assign(
          `/studio/onboarding?${new URLSearchParams({ topic: cleaned }).toString()}`,
        );
        return;
      }

      window.location.assign(targetUrl);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.heroActions}>
      <div className={styles.shineShell}>
        <form
          action="/studio/writer"
          method="get"
          className={styles.intakeCard}
          onSubmit={handleSubmit}
        >
          <div className={styles.intakeHeader}>
            <label htmlFor="writer-topic" className={styles.intakeLabel}>
              Enter your target keyword or article topic
            </label>
          </div>

          <div className={styles.formRow}>
            <input
              id="writer-topic"
              name="topic"
              type="text"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              minLength={3}
              maxLength={standaloneTopicLimit}
              placeholder="e.g. How to write meta descriptions that lift CTR in 2026"
              required
            />
            <button type="submit" disabled={submitting} className={styles.primary}>
              {submitting ? "Opening Studio..." : "Start Writing"}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>

      <div className={styles.heroLinks}>
        {isSignedIn ? (
          <>
            <Link href="/studio/writer" prefetch={false}>
              Open Content Writer Studio <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/studio/onboarding" prefetch={false}>
              Connect a website <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </>
        ) : (
          <>
            <button type="button" onClick={() => session?.signIn?.("/studio/writer")}>
              Sign in with Google <ArrowRight size={14} aria-hidden="true" />
            </button>
            <Link href="/studio/onboarding" prefetch={false}>
              Connect your website <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
