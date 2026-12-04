"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useWorkspace } from "@/features/tools-workspace/WorkspaceProvider";
import { browserAccounts } from "@/features/tools-workspace/supabase";
import { standaloneTopic, standaloneTopicLimit, standaloneWriterUrl } from "@/features/writer-workspace/standalone";
import styles from "./writer-landing.module.css";

export default function WriterHeroActions() {
  const session = useWorkspace();
  const mode = session?.user && !session.user.is_anonymous ? "new" : "standalone";
  return (
    <div className={styles.heroActions}>
      <form action="/studio/writer" method="get" className={styles.intake} onSubmit={async (event) => {
        event.preventDefault();
        const topic = standaloneTopic(new FormData(event.currentTarget).get("topic"));
        if (topic.length < 3) return;
        let destination = mode;
        if (!session?.authReady) {
          const client = await browserAccounts().catch(() => null);
          const account = await client?.auth.getSession().catch(() => null);
          const user = account?.data.session?.user;
          if (user && !user.is_anonymous) destination = "new";
        }
        window.location.assign(`/studio/writer?${new URLSearchParams({ mode: destination, topic })}`);
      }}>
        <input type="hidden" name="mode" value={mode} />
        <label htmlFor="writer-topic">Target keyword or article topic</label>
        <div className={styles.formRow}>
          <input id="writer-topic" name="topic" type="text" minLength={3} maxLength={standaloneTopicLimit}
            placeholder="e.g. How to write an SEO content brief" required />
          <button type="submit" className={styles.primary}>Start Writing Free <ArrowRight size={17} /></button>
        </div>
      </form>
      <div className={styles.heroLinks}>
        <Link href={standaloneWriterUrl("How to write an SEO content brief")} prefetch={false}>Try sample brief</Link>
        <Link href="/studio/onboarding" prefetch={false}>Connect your website <ArrowRight size={14} aria-hidden="true" /></Link>
        {mode === "new" && <Link href="/studio/writer" prefetch={false}>Open Studio <ArrowRight size={14} aria-hidden="true" /></Link>}
      </div>
    </div>
  );
}
