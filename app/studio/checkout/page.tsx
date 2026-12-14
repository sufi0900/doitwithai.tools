import type { Metadata } from "next";
import React, { Suspense } from "react";
import StudioCheckoutClient from "@/features/billing/StudioCheckoutClient";

export const metadata: Metadata = {
  title: "Secure Checkout",
  description: "Upgrade your Do It With AI Studio plan securely.",
};

export default function StudioCheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-slate-500" role="status">
          Loading secure checkout…
        </div>
      }
    >
      <StudioCheckoutClient />
    </Suspense>
  );
}
