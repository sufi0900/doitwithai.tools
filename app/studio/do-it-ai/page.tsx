import { Suspense } from "react";
import { StudioDoItAiPageClient } from "@/features/studio/StudioGlobalDrawer";

export default function StudioDoItAiPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[60vh] items-center justify-center text-sm font-medium text-slate-400">
          Opening DoIt AI workspace…
        </div>
      }
    >
      <StudioDoItAiPageClient />
    </Suspense>
  );
}
