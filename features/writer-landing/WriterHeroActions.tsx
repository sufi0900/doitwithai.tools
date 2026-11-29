"use client";

import Link from "next/link";
import { ArrowRight, Globe2 } from "lucide-react";
import { useWorkspace } from "@/features/tools-workspace/WorkspaceProvider";
import { standaloneTopicLimit, standaloneWriterUrl } from "@/features/writer-workspace/standalone";
import styles from "./writer-landing.module.css";

const sample = "How to write an SEO content brief";

export default function WriterHeroActions() {
  const session = useWorkspace();
  return (
    <div className={styles.heroActions}>
      <form action="/studio/writer" method="get" className={styles.intake}>
        <input type="hidden" name="mode" value="standalone" />
        <label htmlFor="writer-topic">Target keyword or article topic</label>
        <div className={styles.formRow}>
          <input id="writer-topic" name="topic" type="text" minLength={3} maxLength={standaloneTopicLimit}
            placeholder="e.g. How to write an SEO content brief" required />
          <button type="submit" className={styles.primary}>Start Writing Free <ArrowRight size={17} /></button>
        </div>
      </form>
      <div className={styles.heroLinks}>
        <Link href={standaloneWriterUrl(sample)} prefetch={false}>Try sample brief</Link>
        <Link href="/studio/onboarding" prefetch={false}><Globe2 size={15} /> Connect your website <ArrowRight size={14} /></Link>
        <span className={styles.accountAction}>
          {session?.user && !session.user.is_anonymous &&
            <Link href="/studio/writer" prefetch={false}>Open Studio <ArrowRight size={15} /></Link>}
        </span>
      </div>
    </div>
  );
}
