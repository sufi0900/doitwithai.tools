import type { Metadata } from "next";
import { Suspense } from "react";
import AuthPageClient from "@/features/studio/AuthPageClient";

export const metadata: Metadata = {
  title: "Sign In or Create Free Account | Do It With AI Studio",
  description:
    "Sign in or create your free Do It With AI Studio account for E-E-A-T content writing, keyword clustering, SEO audits, and 10-channel social distribution.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center text-sm font-semibold text-slate-500">
          Loading sign-in…
        </div>
      }
    >
      <AuthPageClient />
    </Suspense>
  );
}
