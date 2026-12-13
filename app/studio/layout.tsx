import type { Metadata } from "next";
import type { ReactNode } from "react";
import StudioShell from "@/features/studio/StudioShell";
import styles from "@/features/studio/studio-shell.module.css";

export const metadata: Metadata = {
  title: {
    default: "Do It With AI Studio — AI Content & SEO Workspace",
    template: "%s | Do It With AI Studio",
  },
  description:
    "Unified AI Content & SEO Studio for Brand DNA sync, keyword clustering, E-E-A-T content writing, 10-channel social distribution, and live SEO workbenches.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function StudioLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.viewport}>
      <StudioShell>{children}</StudioShell>
    </div>
  );
}
