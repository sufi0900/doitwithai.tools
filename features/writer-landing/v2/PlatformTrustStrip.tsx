import React from "react";

export interface PlatformBadgeItem {
  id: string;
  label: string;
  sublabel: string;
  accentRing: string;
  svg: React.ReactNode;
}

const SEARCH_AND_AI_PLATFORMS: PlatformBadgeItem[] = [
  {
    id: "google",
    label: "Google Search",
    sublabel: "Organic SERPs",
    accentRing: "group-hover:border-blue-400/35 group-hover:bg-blue-500/[0.08]",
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
    id: "ai-overviews",
    label: "AI Overviews",
    sublabel: "Zero-Click Citations",
    accentRing: "group-hover:border-indigo-400/40 group-hover:bg-indigo-500/[0.1]",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="aio-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
        </defs>
        <path
          fill="url(#aio-grad)"
          d="M12 2.5 14.3 8.7 20.5 11 14.3 13.3 12 19.5 9.7 13.3 3.5 11 9.7 8.7 12 2.5Zm6.5 13 1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1 1-2.5Z"
        />
      </svg>
    ),
  },
  {
    id: "chatgpt",
    label: "ChatGPT",
    sublabel: "Web Search",
    accentRing: "group-hover:border-emerald-400/35 group-hover:bg-emerald-500/[0.08]",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true">
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 3.2a3.8 3.8 0 0 1 3.5 2.3 3.8 3.8 0 0 1 4.2 3.7 3.8 3.8 0 0 1-1 2.7 3.8 3.8 0 0 1-.9 4.7 3.8 3.8 0 0 1-4 .4 3.8 3.8 0 0 1-1.8 3.8 3.8 3.8 0 0 1-3.5-2.3 3.8 3.8 0 0 1-4.2-3.7 3.8 3.8 0 0 1 1-2.7 3.8 3.8 0 0 1 .9-4.7 3.8 3.8 0 0 1 4-.4A3.8 3.8 0 0 1 12 3.2Z"
        />
        <circle cx="12" cy="12" r="2.2" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: "perplexity",
    label: "Perplexity",
    sublabel: "Answer Sources",
    accentRing: "group-hover:border-cyan-400/35 group-hover:bg-cyan-500/[0.08]",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path
          fill="none"
          stroke="#22D3EE"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 3v18M5.5 7.5 12 12l6.5-4.5M5.5 16.5 12 12l6.5 4.5M5.5 7.5v9M18.5 7.5v9"
        />
      </svg>
    ),
  },
  {
    id: "gemini",
    label: "Gemini",
    sublabel: "Entity Grounding",
    accentRing: "group-hover:border-violet-400/35 group-hover:bg-violet-500/[0.08]",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="gem-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#A78BFA" />
          </linearGradient>
        </defs>
        <path
          fill="url(#gem-grad)"
          d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10Z"
        />
      </svg>
    ),
  },
  {
    id: "claude",
    label: "Claude",
    sublabel: "Deep Synthesis",
    accentRing: "group-hover:border-amber-400/35 group-hover:bg-amber-500/[0.08]",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path
          fill="none"
          stroke="#F59E0B"
          strokeWidth="1.9"
          strokeLinecap="round"
          d="M12 3.5v17M4.6 7.8l14.8 8.4M19.4 7.8 4.6 16.2"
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
      aria-label="Engineered for Search and AI Citation Discovery"
      className={`flex flex-col items-center gap-3.5 ${className}`}
    >
      <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
        <span className="h-px w-6 bg-gradient-to-r from-transparent to-indigo-400/50" />
        <span>Engineered for Search &amp; AI Citation Discovery</span>
        <span className="h-px w-6 bg-gradient-to-l from-transparent to-indigo-400/50" />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {SEARCH_AND_AI_PLATFORMS.map((item) => (
          <div
            key={item.id}
            className={`group inline-flex items-center gap-2 rounded-full border border-white/[0.09] bg-white/[0.03] px-3.5 py-1.5 text-xs text-slate-200 transition-all duration-200 hover:-translate-y-0.5 ${item.accentRing}`}
          >
            {item.svg}
            <span className="font-semibold tracking-tight text-slate-100">
              {item.label}
            </span>
            <span className="hidden text-[11px] text-slate-400 md:inline">
              · {item.sublabel}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
