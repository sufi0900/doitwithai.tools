"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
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
}

export const ECOSYSTEM_MARQUEE_ITEMS: EcosystemMarqueeItem[] = [
  {
    value: "12+",
    label: "Unified Studio Workbenches",
    href: "/ai-content-writer",
    icon: Layers,
  },
  {
    value: "100+",
    label: "Free Browser SEO & AI Tools",
    href: "/tools",
    icon: Wrench,
  },
  {
    value: "Prompts",
    label: "Customizable AI & SEO Vault",
    href: "/prompts",
    icon: Terminal,
  },
  {
    value: "10+",
    label: "Social & Email Channels",
    href: "/studio/social",
    icon: Share2,
  },
  {
    value: "Blogs",
    label: "In-Depth AI SEO Guides",
    href: "/blogs",
    icon: BookOpen,
  },
  {
    value: "Playbooks",
    label: "Free Templates & Resources",
    href: "/free-ai-resources",
    icon: Compass,
  },
  {
    value: "3-in-1",
    label: "SEO, GEO & AEO Search Ready",
    href: "/studio/on-page",
    icon: Globe,
  },
];

function EcosystemCard({ item }: { item: EcosystemMarqueeItem }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className="group relative flex w-[262px] shrink-0 items-center gap-3.5 rounded-2xl border border-slate-200/90 bg-white px-4 py-3.5 text-left shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] transition duration-200 hover:-translate-y-0.5 hover:border-[#5271FF]/55 hover:shadow-[0_12px_28px_-12px_rgba(82,113,255,0.28)] dark:border-slate-800/90 dark:bg-[#0F172A]/90 dark:shadow-none dark:hover:border-[#5271FF]/60 dark:hover:bg-[#131D35]"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 text-[#5271FF] transition duration-200 group-hover:border-[#5271FF]/35 group-hover:bg-[#5271FF] group-hover:text-white dark:border-slate-700/80 dark:bg-slate-900 dark:text-[#8CA3FF] dark:group-hover:border-[#5271FF] dark:group-hover:bg-[#5271FF] dark:group-hover:text-white">
        <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
            {item.value}
          </p>
          <ArrowUpRight
            className="h-3.5 w-3.5 shrink-0 text-slate-400 transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#5271FF] dark:text-slate-500 dark:group-hover:text-[#8CA3FF]"
            aria-hidden="true"
          />
        </div>
        <p className="mt-0.5 truncate text-xs font-medium text-slate-600 dark:text-slate-400">
          {item.label}
        </p>
      </div>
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
          animation: ecosystemMarqueeScroll 36s linear infinite;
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
        <p className="mb-4 text-center text-[11px] font-bold tracking-[0.16em] text-slate-500 uppercase dark:text-slate-400">
          {heading}
        </p>
      ) : null}

      <div
        aria-label="Platform capabilities marquee"
        className="ecosystem-marquee-wrap relative w-full overflow-hidden py-1.5"
        style={{
          maskImage:
            "linear-gradient(to right, transparent, black 7%, black 93%, transparent)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent, black 7%, black 93%, transparent)",
        }}
      >
        <div className="ecosystem-marquee-track gap-3.5">
          <div className="flex shrink-0 gap-3.5 pr-3.5">
            {ECOSYSTEM_MARQUEE_ITEMS.map((item) => (
              <EcosystemCard key={`a-${item.label}`} item={item} />
            ))}
          </div>
          <div aria-hidden="true" className="flex shrink-0 gap-3.5 pr-3.5">
            {ECOSYSTEM_MARQUEE_ITEMS.map((item) => (
              <EcosystemCard key={`b-${item.label}`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
