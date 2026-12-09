"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpen,
  Compass,
  Globe,
  Layers,
  Share2,
  Terminal,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export interface EcosystemMarqueeItem {
  value: string;
  label: string;
  href: string;
  icon: LucideIcon;
  accent: string;
}

export const ECOSYSTEM_MARQUEE_ITEMS: EcosystemMarqueeItem[] = [
  {
    value: "12+",
    label: "Unified Studio Workbenches",
    href: "/ai-content-writer",
    icon: Layers,
    accent: "from-[#5271FF] to-[#3B6EF5]",
  },
  {
    value: "90+",
    label: "Free Local .ZIP SEO Tools",
    href: "/tools",
    icon: Wrench,
    accent: "from-indigo-500 to-blue-600",
  },
  {
    value: "Prompts",
    label: "Tested AI & SEO Prompt Library",
    href: "/prompts",
    icon: Terminal,
    accent: "from-violet-500 to-indigo-600",
  },
  {
    value: "10+",
    label: "Social & Email Channels",
    href: "/studio/social",
    icon: Share2,
    accent: "from-sky-500 to-indigo-600",
  },
  {
    value: "Blogs",
    label: "In-Depth AI SEO Guides",
    href: "/blogs",
    icon: BookOpen,
    accent: "from-blue-600 to-cyan-500",
  },
  {
    value: "Playbooks",
    label: "Free Templates & Resources",
    href: "/free-ai-resources",
    icon: Compass,
    accent: "from-amber-500 to-orange-500",
  },
  {
    value: "3-in-1",
    label: "SEO, GEO & AEO Search Ready",
    href: "/studio/on-page",
    icon: Globe,
    accent: "from-emerald-500 to-teal-600",
  },
];

function EcosystemCard({ item }: { item: EcosystemMarqueeItem }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className="group relative flex w-[232px] shrink-0 flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 px-5 py-5 text-center shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#5271FF]/60 hover:shadow-lg dark:border-slate-800 dark:bg-[#0E1525]/95 dark:hover:border-[#5271FF]/60"
    >
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.accent} opacity-80 transition group-hover:opacity-100`}
      />
      <div
        className={`mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-white shadow-sm`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </div>
      <p className="whitespace-nowrap text-2xl font-black tracking-tight text-slate-900 dark:text-white">
        {item.value}
      </p>
      <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
        {item.label}
      </p>
    </Link>
  );
}

interface EcosystemMarqueeProps {
  heading?: string;
  className?: string;
}

export default function EcosystemMarquee({
  heading,
  className = "",
}: EcosystemMarqueeProps) {
  return (
    <div className={`w-full ${className}`.trim()}>
      <style>{`
        @keyframes ecosystemMarqueeScroll {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .ecosystem-marquee-track {
          display: flex;
          width: max-content;
          animation: ecosystemMarqueeScroll 34s linear infinite;
          will-change: transform;
        }
        .ecosystem-marquee-wrap:hover .ecosystem-marquee-track {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .ecosystem-marquee-track {
            animation: none !important;
          }
        }
      `}</style>

      {heading ? (
        <p className="mb-5 text-center text-xs font-bold tracking-[0.16em] text-slate-500 uppercase dark:text-slate-400">
          {heading}
        </p>
      ) : null}

      <div
        aria-label="Platform capabilities marquee"
        className="ecosystem-marquee-wrap relative w-full overflow-hidden py-2"
        style={{
          maskImage:
            "linear-gradient(to right, transparent, black 7%, black 93%, transparent)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent, black 7%, black 93%, transparent)",
        }}
      >
        <div className="ecosystem-marquee-track gap-4">
          <div className="flex shrink-0 gap-4 pr-4">
            {ECOSYSTEM_MARQUEE_ITEMS.map((item) => (
              <EcosystemCard key={`a-${item.label}`} item={item} />
            ))}
          </div>
          <div aria-hidden="true" className="flex shrink-0 gap-4 pr-4">
            {ECOSYSTEM_MARQUEE_ITEMS.map((item) => (
              <EcosystemCard key={`b-${item.label}`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
