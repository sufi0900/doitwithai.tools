import React, { Suspense } from "react";
import StudioFeedClient from "@/features/studio/StudioFeedClient";

export const metadata = {
  title: "AI Team Feed | Do It With AI Studio",
  description:
    "Private per-website AI specialist News Feed delivering grounded SEO, content, Search Console, and social growth briefings.",
};

export default function StudioFeedPage() {
  return (
    <Suspense fallback={null}>
      <StudioFeedClient />
    </Suspense>
  );
}
