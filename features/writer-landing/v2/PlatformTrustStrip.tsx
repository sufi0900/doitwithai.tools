import React from "react";

export interface PlatformBadgeItem {
  id: string;
  label: string;
  sublabel: string;
  svg: React.ReactNode;
}

const SEARCH_AND_AI_PLATFORMS: PlatformBadgeItem[] = [
  {
    id: "google",
    label: "Google",
    sublabel: "SERP & AI Overviews",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M21.8 12.23c0-.72-.06-1.41-.18-2.08H12v3.94h5.5a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.5Z"
        />
        <path
          fill="#34A853"
          d="M12 22c2.76 0 5.08-.91 6.77-2.47l-3.3-2.56c-.91.61-2.08.98-3.47.98-2.67 0-4.93-1.8-5.74-4.22H2.85v2.64A10.22 10.22 0 0 0 12 22Z"
        />
        <path
          fill="#FBBC05"
          d="M6.26 13.73A6.14 6.14 0 0 1 5.94 12c0-.6.11-1.18.32-1.73V7.63H2.85A10.22 10.22 0 0 0 1.78 12c0 1.65.4 3.21 1.07 4.37l3.41-2.64Z"
        />
        <path
          fill="#EA4335"
          d="M12 6.05c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.07 3 14.76 2 12 2 8 2 4.54 4.29 2.85 7.63l3.41 2.64C7.07 7.85 9.33 6.05 12 6.05Z"
        />
      </svg>
    ),
  },
  {
    id: "chatgpt",
    label: "ChatGPT",
    sublabel: "Search Citations",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path
          fill="currentColor"
          className="text-emerald-400"
          d="M12 2.5a4.6 4.6 0 0 1 4.1 2.52 4.6 4.6 0 0 1 5.18 4.46 4.6 4.6 0 0 1-1.26 3.24 4.6 4.6 0 0 1-1.15 5.66 4.6 4.6 0 0 1-4.88.5A4.6 4.6 0 0 1 12 21.5a4.6 4.6 0 0 1-4.1-2.52 4.6 4.6 0 0 1-5.18-4.46 4.6 4.6 0 0 1 1.26-3.24 4.6 4.6 0 0 1 1.15-5.66 4.6 4.6 0 0 1 4.88-.5A4.6 4.6 0 0 1 12 2.5Zm0 2.4a2.2 2.2 0 0 0-2.15 1.72l-.18.78-.77.18a2.2 2.2 0 0 0-1.35 3.33l.44.66-.44.66a2.2 2.2 0 0 0 1.35 3.33l.77.18.18.78a2.2 2.2 0 0 0 4.3 0l.18-.78.77-.18a2.2 2.2 0 0 0 1.35-3.33l-.44-.66.44-.66a2.2 2.2 0 0 0-1.35-3.33l-.77-.18-.18-.78A2.2 2.2 0 0 0 12 4.9Z"
        />
      </svg>
    ),
  },
  {
    id: "gemini",
    label: "Gemini",
    sublabel: "Entity Grounding",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path
          fill="#60A5FA"
          d="M12 2c.6 5.1 4.9 9.4 10 10-5.1.6-9.4 4.9-10 10-.6-5.1-4.9-9.4-10-10 5.1-.6 9.4-4.9 10-10Z"
        />
      </svg>
    ),
  },
  {
    id: "perplexity",
    label: "Perplexity",
    sublabel: "Answer Sources",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path
          fill="none"
          stroke="#22D3EE"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 3v18M5 7l7 5 7-5M5 17l7-5 7 5M5 7v10M19 7v10"
        />
      </svg>
    ),
  },
];

export function PlatformTrustStrip({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-label="Optimized for search and AI discovery platforms"
      className={`flex flex-col items-center gap-3 ${className}`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
        Engineered for Search &amp; AI Citation Discovery
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {SEARCH_AND_AI_PLATFORMS.map((item) => (
          <div
            key={item.id}
            className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2 text-xs text-slate-200 backdrop-blur-xs transition hover:border-white/20 hover:bg-white/[0.07]"
          >
            {item.svg}
            <span className="font-semibold text-white">{item.label}</span>
            <span className="hidden text-[11px] text-slate-400 sm:inline">
              · {item.sublabel}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
