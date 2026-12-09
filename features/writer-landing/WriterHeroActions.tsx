"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useWorkspace } from "@/features/tools-workspace/WorkspaceProvider";
import { browserAccounts } from "@/features/tools-workspace/supabase";
import { standaloneTopic, standaloneTopicLimit } from "@/features/writer-workspace/standalone";
import styles from "./writer-landing.module.css";

const PENDING_TOPIC_KEY = "doitwithai_pending_writer_topic";

const ROTATING_PLACEHOLDERS = [
  "How to write meta descriptions that lift CTR in 2026",
  "Complete topical map strategy for B2B SaaS SEO",
  "How to get your brand cited in Google AI Overviews",
  "On-page SEO audit checklist for faster organic growth",
  "Best internal linking framework for pillar & cluster pages",
];

export default function WriterHeroActions() {
  const session = useWorkspace();
  const isSignedIn = Boolean(session?.user && !session.user.is_anonymous);

  const [topic, setTopic] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [focused, setFocused] = useState(false);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);

  useEffect(() => {
    if (topic.length > 0 || focused) return;
    const timer = window.setInterval(() => {
      setPlaceholderIdx((prev) => (prev + 1) % ROTATING_PLACEHOLDERS.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [topic.length, focused]);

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
      <style>{`
        @keyframes diwaPlaceholderIn {
          0% { opacity: 0; transform: translateY(10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      <div className={styles.shineShell}>
        <form
          action="/studio/writer"
          method="get"
          className={styles.intakeCard}
          onSubmit={handleSubmit}
        >
          <label htmlFor="writer-topic" className="sr-only">
            Enter your target keyword or article topic
          </label>

          <div className={styles.formRow}>
            <div className="relative flex-1">
              <input
                id="writer-topic"
                name="topic"
                type="text"
                value={topic}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onChange={(event) => setTopic(event.target.value)}
                minLength={3}
                maxLength={standaloneTopicLimit}
                aria-label="Target keyword or article topic"
                className="w-full"
                required
              />
              {topic.length === 0 && !focused && (
                <span
                  key={placeholderIdx}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-4 right-3 flex items-center truncate text-sm text-slate-400 dark:text-slate-500"
                  style={{ animation: "diwaPlaceholderIn 0.45s cubic-bezier(0.22, 1, 0.36, 1)" }}
                >
                  {ROTATING_PLACEHOLDERS[placeholderIdx]}
                </span>
              )}
            </div>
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
