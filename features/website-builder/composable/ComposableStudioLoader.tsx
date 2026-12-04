"use client";

import dynamic from "next/dynamic";

export const ComposableStudioLoader = dynamic(
  () =>
    import("./ComposableStudioClient").then(
      (mod) => mod.ComposableStudioClient,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen items-center justify-center bg-[#0F1116] text-xs font-medium text-slate-300">
        Loading Composable Website Studio…
      </div>
    ),
  },
);
