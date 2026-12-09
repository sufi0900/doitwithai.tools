/* eslint-disable react/no-unescaped-entities */
"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  ChevronRight,
  ChevronDown,
  Code2,
  Compass,
  FileSearch,
  Globe,
  Handshake,
  Layers,
  Lightbulb,
  PenTool,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Terminal,
  User,
  Wrench,
} from "lucide-react";

const MARQUEE_METRICS = [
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

const ECOSYSTEM_PILLARS = [
  {
    step: "01 · PRIMARY PILLAR",
    title: "High-Authority AI Content Studio",
    description:
      "Replace generic AI filler with E-E-A-T articles grounded in your Brand DNA, verified proof points, live SERP pixel checks, and AI Overview answer blocks.",
    href: "/ai-content-writer",
    cta: "Explore Content Studio",
    icon: PenTool,
    accent: "from-[#5271FF] to-[#3B6EF5]",
  },
  {
    step: "02 · CONNECTED SITE SEO",
    title: "On-Page, Technical & Off-Page SEO",
    description:
      "Connect your website once to run 36-factor On-Page audits, Core Web Vitals, JSON-LD @graph & llms.txt technical checks, backlink gap discovery, and keyword clustering.",
    href: "/studio/on-page",
    cta: "Open SEO Workbenches",
    icon: FileSearch,
    accent: "from-indigo-600 to-blue-600",
  },
  {
    step: "03 · DISTRIBUTION ENGINE",
    title: "10+ Channel Social & Email Distribution",
    description:
      "Publish once and repurpose natively across LinkedIn, X, YouTube, TikTok, Instagram, Pinterest, Reddit, Quora, and newsletter digests without losing your brand voice.",
    href: "/studio/social",
    cta: "Open Social Studio",
    icon: Share2,
    accent: "from-sky-500 to-indigo-600",
  },
  {
    step: "04 · OPEN ECOSYSTEM",
    title: "Do It AI Agent & 90+ Local .ZIP Tools",
    description:
      "Chat with our brand-aware SEO strategist in Do It AI or download 90+ portable HTML/JS SEO tools to run privately and offline directly inside your browser.",
    href: "/do-it-ai",
    cta: "Try Do It AI & Tools",
    icon: Bot,
    accent: "from-emerald-500 to-teal-600",
  },
];

const EVOLUTION_STEPS = [
  {
    step: "01",
    era: "Phase 01 · Foundation",
    title: "Battle-Tested Guides & Free AI Resources",
    detail:
      "Started by publishing practical, real-world AI and SEO playbooks, prompts, templates, and free resources without paywalls or fluff.",
    active: false,
  },
  {
    step: "02",
    era: "Phase 02 · Utilities",
    title: "90+ Portable, Local-First SEO Tools",
    detail:
      "Built deterministic browser utilities and downloadable .ZIP toolkits so creators could audit SERP pixels, schema, and SEO locally with zero lock-in.",
    active: false,
  },
  {
    step: "03",
    era: "Phase 03 · Today",
    title: "All-in-One Authority Content & SEO Studio",
    detail:
      "Unified Brand DNA authoring, On-Page, Technical, Off-Page, and Keyword SEO workbenches, 10-channel social distribution, and the Do It AI agent under one roof.",
    active: true,
  },
];

const WHY_CHOOSE_FEATURES = [
  {
    icon: ShieldCheck,
    title: "Authority Over Generic AI Slop",
    description:
      "Generic prompts flood the web with forgettable drafts. Our Studio pairs your synced Brand DNA with real E-E-A-T structure so every piece earns human trust and search authority.",
  },
  {
    icon: Layers,
    title: "All-in-One Connected Site SEO",
    description:
      "Connect your domain and move seamlessly from writing to 36-factor On-Page audits, Technical Core Web Vitals & @graph schema, Off-Page authority, and Keyword Intelligence.",
  },
  {
    icon: Handshake,
    title: "Local-First Freedom & Free Hub",
    description:
      "Alongside the cloud Studio, we give creators 90+ downloadable .ZIP tools, prompt libraries, and free resources you can run locally with full privacy and zero barriers.",
  },
  {
    icon: Sparkles,
    title: "Built for Google & AI Search (2027)",
    description:
      "Search is no longer just ten blue links. Every workflow is engineered for traditional Google rankings (SEO), AI Overviews & Perplexity (GEO), and direct answer engines (AEO).",
  },
];

const SOCIAL_PLATFORMS = [
  {
    name: "YouTube",
    url: "https://www.youtube.com/@doitwithaitools",
    external: true,
    icon: (
      <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
    color: "from-red-500 to-red-600",
    bgColor: "bg-red-50/70 dark:bg-red-950/20",
    borderColor: "border-red-200/80 dark:border-red-900/40",
    description:
      "Watch Studio walkthroughs, AI SEO tutorials, and live workflow demos.",
  },
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/company/do-it-with-ai-tools",
    external: true,
    icon: (
      <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
    color: "from-blue-600 to-blue-700",
    bgColor: "bg-blue-50/70 dark:bg-blue-950/20",
    borderColor: "border-blue-200/80 dark:border-blue-900/40",
    description:
      "Follow authority content frameworks, product updates, and SEO research.",
  },
  {
    name: "X (Twitter)",
    url: "https://x.com/doitwithaitools",
    external: true,
    icon: (
      <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
      </svg>
    ),
    color: "from-slate-800 to-black",
    bgColor: "bg-slate-100/80 dark:bg-slate-900/50",
    borderColor: "border-slate-300/80 dark:border-slate-800",
    description:
      "Daily AI search updates, quick SEO teardowns, and shipping notes.",
  },
  {
    name: "Pinterest",
    url: "https://www.pinterest.com/doitwithai/",
    external: true,
    icon: (
      <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24.009 12.017 24c6.624 0 11.99-5.367 11.99-11.987C24.007 5.367 18.641.001 12.017.001z" />
      </svg>
    ),
    color: "from-red-600 to-rose-700",
    bgColor: "bg-rose-50/70 dark:bg-rose-950/20",
    borderColor: "border-rose-200/80 dark:border-rose-900/40",
    description:
      "Visual SEO checklists, workflow diagrams, and authority infographics.",
  },
  {
    name: "Instagram",
    url: "https://www.instagram.com/doitwithaitools/",
    external: true,
    icon: (
      <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.772 1.691 4.974 4.974.058 1.265.069 1.645.069 4.849 0 3.204-.012 3.584-.069 4.849-.202 3.283-1.722 4.834-4.974 4.974-1.265.058-1.645.069-4.849.069s-3.585-.012-4.849-.069c-3.252-.148-4.773-1.691-4.974-4.974-.058-1.265-.069-1.645-.069-4.849s.012-3.584.069-4.849c.202-3.283 1.722-4.834 4.974-4.974 1.265-.057 1.645-.069 4.849-.069zm0 2.115c-3.262 0-3.64.012-4.908.07-.361.016-.68.083-.984.202-.303.12-.569.294-.821.546-.252.252-.427.518-.546.821-.12.304-.187.623-.202.984-.058 1.268-.07 1.645-.07 4.908s.012 3.64.07 4.908c.016.361.083.68.202.984.12.303.294.569.546.821.252.252.518.427.821.546.304.12.623.187.984.202 1.268.058 1.645.07 4.908.07s3.64-.012 4.908-.07c.361-.016.68-.083.984-.202.303-.12.569-.294.821-.546.252-.252.427-.518.546-.821.12-.304.187-.623.202-.984.058-1.268.07-1.645.07-4.908s-.012-3.64-.07-4.908c-.016-.361-.083-.68-.202-.984-.12-.303-.294-.569-.546-.821-.252-.252-.518-.427-.821-.546-.304-.12-.623-.187-.984-.202-1.268-.058-1.645-.07-4.908-.07zm0 1.666c2.585 0 4.686 2.101 4.686 4.686s-2.101 4.686-4.686 4.686-4.686-2.101-4.686-4.686 2.101-4.686 4.686-4.686zm0 1.996c-1.488 0-2.69 1.202-2.69 2.69s1.202 2.69 2.69 2.69 2.69-1.202 2.69-2.69-1.202-2.69-2.69-2.69zm5.353-2.674c0 .641-.523 1.164-1.164 1.164s-1.164-.523-1.164-1.164.523-1.164 1.164-1.164 1.164.523 1.164 1.164z" />
      </svg>
    ),
    color: "from-fuchsia-500 via-pink-500 to-orange-400",
    bgColor: "bg-fuchsia-50/70 dark:bg-fuchsia-950/20",
    borderColor: "border-fuchsia-200/80 dark:border-fuchsia-900/40",
    description:
      "Short-form reels, visual carousels, and practical AI content tips.",
  },
  {
    name: "Facebook",
    url: "https://www.facebook.com/profile.php?id=61579751720695&mibextid=ZbWKwL",
    external: true,
    icon: (
      <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
    color: "from-blue-500 to-blue-600",
    bgColor: "bg-blue-50/70 dark:bg-blue-950/20",
    borderColor: "border-blue-200/80 dark:border-blue-900/40",
    description: "Join community discussions, tool launches, and SEO Q&As.",
  },
  {
    name: "TikTok",
    url: "https://www.tiktok.com/@doitwithai.tools",
    external: true,
    icon: (
      <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
      </svg>
    ),
    color: "from-pink-500 to-red-500",
    bgColor: "bg-pink-50/70 dark:bg-pink-950/20",
    borderColor: "border-pink-200/80 dark:border-pink-900/40",
    description: "60-second AI SEO hacks and behind-the-scenes product builds.",
  },
  {
    name: "Free AI Resources",
    url: "/free-ai-resources",
    external: false,
    icon: <Lightbulb className="h-6 w-6" />,
    color: "from-emerald-500 to-teal-500",
    bgColor: "bg-emerald-50/70 dark:bg-emerald-950/20",
    borderColor: "border-emerald-200/80 dark:border-emerald-900/40",
    description:
      "Download free templates, prompt packs, checklists, and assets.",
  },
  {
    name: "Linktree",
    url: "https://linktr.ee/doitwithaitools",
    external: true,
    icon: <Globe className="h-6 w-6" />,
    color: "from-lime-500 to-cyan-500",
    bgColor: "bg-lime-50/70 dark:bg-lime-950/20",
    borderColor: "border-lime-200/80 dark:border-lime-900/40",
    description:
      "Access every official link, tool release, and social channel in one hub.",
  },
];

function MetricCard({ item }) {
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

function SignalConnector({ delayClass }) {
  return (
    <>
      {/* Desktop Horizontal Pulsing Bridge directly between cards */}
      <div
        aria-hidden="true"
        className="relative hidden w-12 shrink-0 items-center justify-center lg:flex xl:w-16"
      >
        {/* Socket on Left Card Edge */}
        <span className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-[#5271FF] bg-white shadow-xs dark:bg-[#0E1525]" />
        {/* Glowing Connecting Track + Traveling Signal Pulse */}
        <div className="relative h-[2px] flex-1 overflow-hidden bg-slate-200 dark:bg-slate-800">
          <div className="h-full w-full bg-gradient-to-r from-[#4361EE]/40 via-[#5271FF] to-emerald-400/70" />
          <span
            className={`about-signal-dot-h absolute top-1/2 left-0 h-2 w-6 -translate-y-1/2 rounded-full bg-gradient-to-r from-transparent via-[#5271FF] to-sky-300 shadow-[0_0_10px_#5271FF] ${delayClass}`}
          />
        </div>
        {/* Directional Node Arrow into Next Card */}
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#5271FF]/50 bg-[#5271FF]/15 text-[#4361EE] dark:text-[#9aabff]">
          <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </div>

      {/* Mobile Vertical Pulsing Bridge directly between cards */}
      <div
        aria-hidden="true"
        className="relative flex h-10 w-full flex-col items-center justify-center lg:hidden"
      >
        <span className="h-2 w-2 shrink-0 rounded-full border-2 border-[#5271FF] bg-white dark:bg-[#0E1525]" />
        <div className="relative w-[2px] flex-1 overflow-hidden bg-slate-200 dark:bg-slate-800">
          <div className="h-full w-full bg-gradient-to-b from-[#4361EE]/50 via-[#5271FF] to-emerald-400/70" />
          <span
            className={`about-signal-dot-v absolute left-1/2 top-0 h-5 w-2 -translate-x-1/2 rounded-full bg-gradient-to-b from-transparent via-[#5271FF] to-sky-300 ${delayClass}`}
          />
        </div>
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#5271FF]/50 bg-[#5271FF]/15 text-[#4361EE] dark:text-[#9aabff]">
          <ChevronDown className="h-3.5 w-3.5" />
        </span>
      </div>
    </>
  );
}

export default function AboutPageContent() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-[#eef3fc]/70 to-indigo-50/30 dark:from-[#070B16] dark:via-[#0B1221] dark:to-[#0E172C]">
      <style>{`
        @keyframes aboutHeroUnderline {
          0%, 100% { width: 58%; opacity: 0.85; }
          50% { width: 88%; opacity: 1; }
        }
        @keyframes aboutMarqueeScroll {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes aboutSignalFlowH {
          0% { transform: translate(-100%, -50%); opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translate(260%, -50%); opacity: 0; }
        }
        @keyframes aboutSignalFlowV {
          0% { transform: translate(-50%, -100%); opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translate(-50%, 240%); opacity: 0; }
        }
        .about-hero-underline {
          width: 72%;
          animation: aboutHeroUnderline 3.6s ease-in-out infinite;
        }
        .about-marquee-track {
          display: flex;
          width: max-content;
          animation: aboutMarqueeScroll 34s linear infinite;
          will-change: transform;
        }
        .about-marquee-wrap:hover .about-marquee-track {
          animation-play-state: paused;
        }
        .about-signal-dot-h {
          animation: aboutSignalFlowH 2.4s ease-in-out infinite;
        }
        .about-signal-dot-v {
          animation: aboutSignalFlowV 2.4s ease-in-out infinite;
        }
        .about-signal-delay {
          animation-delay: 1.1s;
        }
        @media (prefers-reduced-motion: reduce) {
          .about-hero-underline,
          .about-marquee-track,
          .about-signal-dot-h,
          .about-signal-dot-v {
            animation: none !important;
          }
        }
      `}</style>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* 1. HERO + INFINITE ECOSYSTEM METRICS MARQUEE */}
        <section className="mb-24 flex flex-col items-center text-center">
          {/* Eyebrow Pill — strictly stacked above H1 */}
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-4 py-1.5 text-xs font-bold tracking-wider text-[#4361EE] uppercase dark:border-[#5271FF]/40 dark:bg-[#5271FF]/15 dark:text-[#9aabff]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Authority-First AI Content &amp; SEO Studio</span>
          </div>

          {/* Centered H1 + Animated Gradient Underline */}
          <div className="relative mb-7 flex flex-col items-center">
            <h1 className="bg-gradient-to-r from-[#3B6EF5] via-[#5271FF] to-indigo-600 bg-clip-text text-4xl leading-tight font-extrabold tracking-tight text-transparent sm:text-5xl lg:text-6xl dark:from-[#7d98ff] dark:via-[#5271FF] dark:to-sky-400">
              About Do It With AI
            </h1>
            <div
              aria-hidden="true"
              className="about-hero-underline mt-3 h-1.5 rounded-full bg-gradient-to-r from-[#5271FF] via-indigo-500 to-sky-400"
            />
          </div>

          <p className="mx-auto mb-9 max-w-3xl text-lg leading-relaxed text-slate-700 sm:text-xl dark:text-slate-300">
            We built{" "}
            <span className="font-bold text-[#4361EE] dark:text-[#9aabff]">
              Do It With AI
            </span>{" "}
            to end the era of generic, low-quality AI content. Our mission is to
            give creators, marketers, and founders one unified Studio to write{" "}
            <strong className="font-semibold text-slate-900 dark:text-white">
              high-authority E-E-A-T content
            </strong>
            , connect their website for full{" "}
            <strong className="font-semibold text-slate-900 dark:text-white">
              On-Page, Technical &amp; Off-Page SEO
            </strong>
            , and distribute natively across 10+ social and email channels.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/ai-content-writer"
              className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#5271FF] to-[#3B6EF5] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-[#5271FF]/25 transition hover:-translate-y-0.5 hover:opacity-95 sm:text-base"
            >
              <span>Launch AI Studio Free</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/tools"
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#5271FF]/30 bg-white px-8 py-4 text-sm font-bold text-[#4361EE] shadow-md transition hover:-translate-y-0.5 hover:border-[#5271FF] sm:text-base dark:border-slate-700 dark:bg-[#0E1525] dark:text-[#9aabff] dark:hover:border-[#5271FF]"
            >
              <Wrench className="h-4 w-4" aria-hidden="true" />
              <span>Explore 90+ Free Tools</span>
            </Link>
          </div>

          {/* Infinite Horizontal Marquee — Tools, Prompts, Studio, Blogs, Playbooks & Search */}
          <div
            aria-label="Platform capabilities marquee"
            className="about-marquee-wrap relative mt-14 w-full overflow-hidden py-2"
            style={{
              maskImage:
                "linear-gradient(to right, transparent, black 7%, black 93%, transparent)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent, black 7%, black 93%, transparent)",
            }}
          >
            <div className="about-marquee-track gap-4">
              <div className="flex shrink-0 gap-4 pr-4">
                {MARQUEE_METRICS.map((item) => (
                  <MetricCard key={`a-${item.label}`} item={item} />
                ))}
              </div>
              <div aria-hidden="true" className="flex shrink-0 gap-4 pr-4">
                {MARQUEE_METRICS.map((item) => (
                  <MetricCard key={`b-${item.label}`} item={item} />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 2. MEET THE CREATOR & STRATEGIC MISSION (SIGNATURE SPLIT CARD) */}
        <section className="mb-24">
          <div className="overflow-hidden rounded-3xl border border-blue-200/80 bg-white shadow-xl dark:border-slate-800 dark:bg-[#0E1525]">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Signature Portrait Column */}
              <div className="relative flex flex-col items-center justify-center bg-gradient-to-br from-[#4361EE] via-[#5271FF] to-indigo-700 p-10 text-center lg:col-span-5">
                <div className="relative mb-7 h-56 w-56 overflow-hidden rounded-full border-4 border-white/30 bg-white/10 shadow-2xl sm:h-64 sm:w-64">
                  <Image
                    src="/sufian-mustafa-founder-doitwithaitools.png"
                    alt="Sufian Mustafa - Founder of Do It With AI"
                    fill
                    priority
                    className="object-cover"
                  />
                </div>

                <div className="flex flex-wrap justify-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/15 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-xs">
                    <Award className="h-4 w-4" />
                    AI SEO Strategist
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/15 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-xs">
                    <Code2 className="h-4 w-4" />
                    Full-Stack Builder
                  </span>
                </div>

                <div className="mt-6 w-full max-w-xs rounded-2xl border border-white/25 bg-white/15 px-5 py-4 text-sm font-semibold text-white backdrop-blur-xs">
                  Founder of{" "}
                  <Link
                    href="/"
                    className="underline decoration-white/50 underline-offset-4 hover:text-blue-100"
                  >
                    Do It With AI
                  </Link>
                </div>
              </div>

              {/* Right Narrative + Mission Column */}
              <div className="p-8 sm:p-10 lg:col-span-7 lg:p-12">
                <div className="mb-6">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3.5 py-1.5 text-xs font-bold text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
                    <User className="h-3.5 w-3.5" />
                    Founder Story &amp; Vision
                  </span>
                  <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                    Meet the Creator
                  </h2>
                </div>

                <div className="space-y-4 text-base leading-relaxed text-slate-700 dark:text-slate-300">
                  <p>
                    <Link
                      href="/author/sufian-mustafa"
                      className="font-bold text-[#4361EE] underline decoration-[#4361EE]/40 underline-offset-4 hover:decoration-[#4361EE] dark:text-[#9aabff]"
                    >
                      Sufian Mustafa
                    </Link>{" "}
                    is the founder and developer behind Do It With AI. Working at
                    the intersection of web engineering, technical SEO, and
                    generative AI, he saw a growing problem: most AI writing tools
                    made it effortless to publish thin, generic articles—yet left
                    teams scrambling across five separate subscriptions to fix
                    technical SEO, build authority, and distribute content.
                  </p>
                  <p>
                    That frustration sparked a single, unified product vision:
                    build one authority-first workspace where high-trust content
                    creation comes first, connected websites get complete On-Page,
                    Technical, and Off-Page SEO intelligence automatically, and
                    every published piece turns into native social and email
                    distribution in one click.
                  </p>
                </div>

                {/* Highlighted Mission Box */}
                <div className="mt-7 rounded-2xl border border-[#5271FF]/25 bg-gradient-to-r from-[#5271FF]/[0.08] to-indigo-500/[0.06] p-6 dark:border-[#5271FF]/35 dark:from-[#5271FF]/15 dark:to-indigo-500/10">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5271FF] to-[#3B6EF5] text-white shadow-md shadow-[#5271FF]/25">
                      <Target className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold text-[#4361EE] dark:text-[#9aabff]">
                        Our Mission
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-200">
                        To replace low-quality AI content with an all-in-one
                        Authority Content &amp; SEO Studio—giving every creator
                        and business Brand-DNA-grounded writing, connected-site
                        Technical &amp; Off-Page SEO, and multi-channel social
                        distribution without enterprise bloat.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. WHAT WE BUILD — 4-PILLAR ALL-IN-ONE ECOSYSTEM */}
        <section className="mb-24">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <p className="text-xs font-bold tracking-[0.12em] text-[#4361EE] uppercase dark:text-[#8fa3ff]">
              The Complete Platform Architecture
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              One connected ecosystem for content, SEO &amp; distribution
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
              Every pillar inside Do It With AI feeds the next—so your Brand DNA,
              live site audits, and publishing workflows stay completely in sync.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {ECOSYSTEM_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Link
                  key={pillar.title}
                  href={pillar.href}
                  className="group flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-7 shadow-md transition duration-200 hover:-translate-y-1 hover:border-[#5271FF]/60 hover:shadow-xl dark:border-slate-800 dark:bg-[#0E1525] dark:hover:border-[#5271FF]/60"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${pillar.accent} text-white shadow-md`}
                      >
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <span className="font-mono text-[11px] font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                        {pillar.step}
                      </span>
                    </div>
                    <h3 className="mt-5 text-xl font-extrabold text-slate-900 group-hover:text-[#4361EE] dark:text-white dark:group-hover:text-[#9aabff]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-slate-300">
                      {pillar.description}
                    </p>
                  </div>
                  <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#4361EE] dark:text-[#9aabff]">
                    <span>{pillar.cta}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 4. HUMAN-AI COLLABORATION — CLEAN EDITORIAL MANIFESTO */}
        <section className="mb-24">
          <div className="relative overflow-hidden rounded-3xl border border-blue-200/80 bg-gradient-to-br from-slate-50 via-white to-blue-50/50 p-10 shadow-xl sm:p-14 lg:p-16 dark:border-slate-800 dark:from-[#0E1525] dark:via-[#111A30] dark:to-[#0C1324]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[#5271FF]/10 blur-3xl dark:bg-[#5271FF]/15"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/15"
            />

            <div className="relative z-10 mx-auto max-w-4xl text-center">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full bg-indigo-100 px-5 py-2.5 text-sm font-semibold text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Human-AI Collaboration</span>
              </div>

              <h2 className="mb-7 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
                Built with AI, Powered by Human Expertise
              </h2>

              <div className="space-y-6 text-lg leading-relaxed text-slate-600 sm:text-xl dark:text-slate-300">
                <p>
                  This platform itself is proof of what disciplined human-AI
                  collaboration looks like. From product architecture and
                  engineering to technical SEO and content workflows, we build
                  alongside leading AI models while keeping real human judgment
                  in the driver&apos;s seat.{" "}
                  <span className="font-semibold text-[#4361EE] dark:text-[#9aabff]">
                    When AI is treated as a precision instrument instead of a
                    shortcut, quality goes up instead of down.
                  </span>
                </p>

                <p>
                  We apply that exact same standard inside our Studio. AI
                  accelerates research, Brand DNA structuring, and multi-channel
                  formatting, while real site data, verified sources, and human
                  editorial standards ensure every article you publish is
                  authentic, trustworthy, and built to earn lasting authority.
                </p>
              </div>

              <div className="mt-11 rounded-2xl bg-gradient-to-r from-[#4361EE] via-[#5271FF] to-indigo-600 px-8 py-7 text-white shadow-lg shadow-[#5271FF]/20">
                <p className="text-xl font-bold leading-snug sm:text-2xl">
                  The future isn&apos;t publishing more AI content — it&apos;s
                  humans and AI working together to build unmistakable authority.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. HOW WE EVOLVED — INLINE CONNECTED CARDS WITH PULSING SIGNAL BRIDGES */}
        <section className="mb-24">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <p className="text-xs font-bold tracking-[0.12em] text-[#4361EE] uppercase dark:text-[#8fa3ff]">
              How We Evolved
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              From practical AI guides to a full Content &amp; SEO Studio
            </h2>
          </div>

          <div className="flex flex-col items-stretch lg:flex-row">
            {EVOLUTION_STEPS.map((item, idx) => (
              <React.Fragment key={item.step}>
                {/* Connected Phase Card (Node integrated directly inside the card) */}
                <div
                  className={`relative flex flex-1 flex-col justify-between overflow-hidden rounded-2xl border p-6 transition duration-200 hover:-translate-y-1 ${
                    item.active
                      ? "border-[#5271FF]/60 bg-gradient-to-b from-white to-blue-50/50 shadow-lg shadow-[#5271FF]/15 dark:border-[#5271FF]/60 dark:from-[#111B33] dark:to-[#0E1525]"
                      : "border-slate-200/90 bg-white shadow-sm hover:border-[#5271FF]/40 hover:shadow-md dark:border-slate-800 dark:bg-[#0E1525]"
                  }`}
                >
                  <div>
                    {/* Integrated Phase Node Header */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-extrabold ${
                            item.active
                              ? "bg-gradient-to-br from-[#4361EE] to-[#5271FF] text-white shadow-sm shadow-[#5271FF]/40"
                              : "border border-[#5271FF]/40 bg-[#5271FF]/10 text-[#4361EE] dark:text-[#9aabff]"
                          }`}
                        >
                          {item.active && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 rounded-full bg-[#5271FF]/40 animate-ping"
                            />
                          )}
                          <span className="relative z-10">{item.step}</span>
                        </span>
                        <span
                          className={`font-mono text-[11px] font-bold tracking-wider uppercase ${
                            item.active
                              ? "text-[#4361EE] dark:text-[#9aabff]"
                              : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {item.era}
                        </span>
                      </div>

                      {item.active && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Live
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 text-lg font-extrabold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.detail}
                    </p>
                  </div>
                </div>

                {/* Pulsing Signal Bridge directly connecting Card 1 -> Card 2 -> Card 3 */}
                {idx < EVOLUTION_STEPS.length - 1 && (
                  <SignalConnector
                    delayClass={idx === 1 ? "about-signal-delay" : ""}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </section>

        {/* 6. WHY CHOOSE US — 2x2 ELEVATED GRID */}
        <section className="mb-24">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              Why Creators &amp; SEO Teams Choose Us
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
              Built for real search performance, complete site ownership, and
              modern multi-channel growth.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {WHY_CHOOSE_FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group rounded-3xl border border-slate-200/90 bg-white p-7 shadow-md transition duration-200 hover:-translate-y-1 hover:border-[#5271FF]/50 hover:shadow-xl dark:border-slate-800 dark:bg-[#0E1525]"
                >
                  <div className="flex items-start gap-5">
                    <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#5271FF]/12 text-[#4361EE] transition group-hover:scale-105 dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                        {feature.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-slate-300">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 7. COMBINED CTA (TRUSTPILOT + LAUNCH STUDIO) */}
        <section className="mb-24">
          <div className="rounded-3xl border border-blue-200/80 bg-gradient-to-r from-blue-50/80 to-indigo-50/80 p-8 shadow-lg sm:p-12 dark:border-slate-800 dark:from-[#0E1525] dark:to-[#111B33]">
            <div className="mx-auto mb-10 max-w-3xl text-center">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                Ready to Build Higher-Authority Content?
              </h2>
              <p className="mt-3 text-base text-slate-600 sm:text-lg dark:text-slate-300">
                Try the Studio free on your own domain, or leave a quick review
                to help other creators discover our tools.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Left: Trustpilot */}
              <div className="flex flex-col justify-between rounded-2xl border border-white/70 bg-white/90 p-7 text-center shadow-sm dark:border-slate-800 dark:bg-[#0B1221]/90">
                <div>
                  <div className="mb-5 flex items-center justify-center gap-2">
                    <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                      Trustpilot
                    </span>
                    <div className="flex items-center gap-1 rounded-lg bg-[#00b67a] px-2.5 py-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className="h-3.5 w-3.5 fill-white text-white"
                        />
                      ))}
                    </div>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    Share Your Experience
                  </h3>
                  <p className="mt-2.5 mb-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Your honest feedback shapes what we build next and helps
                    fellow creators and SEOs find battle-tested tools.
                  </p>
                </div>

                <a
                  href="https://www.trustpilot.com/review/doitwithai.tools"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#00b67a] px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#009b69]"
                >
                  <span>Write a Review</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>
              </div>

              {/* Right: Start in Studio */}
              <div className="flex flex-col justify-between rounded-2xl border border-white/70 bg-white/90 p-7 text-center shadow-sm dark:border-slate-800 dark:bg-[#0B1221]/90">
                <div>
                  <div className="mb-5 flex justify-center">
                    <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5271FF] to-[#3B6EF5] text-white shadow-md shadow-[#5271FF]/30">
                      <PenTool className="h-6 w-6" />
                    </div>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    Start Building in the Studio
                  </h3>
                  <p className="mt-2.5 mb-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Sync your Brand DNA, audit your site&apos;s SEO, and create
                    E-E-A-T content built to rank on Google and AI Overviews.
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <Link
                    href="/ai-content-writer"
                    className="group inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5271FF] to-[#3B6EF5] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:opacity-95"
                  >
                    <span>Open AI Studio</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href="/blogs"
                    className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-slate-50 px-5 py-3.5 text-sm font-bold text-slate-800 transition hover:border-[#5271FF] hover:text-[#4361EE] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#5271FF] dark:hover:text-[#9aabff]"
                  >
                    Read Blog
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. CONNECT ACROSS PLATFORMS */}
        <section>
          <div className="rounded-3xl border border-blue-200/80 bg-gradient-to-r from-blue-50/70 to-indigo-50/70 p-8 shadow-lg sm:p-12 dark:border-slate-800 dark:from-[#0E1525] dark:to-[#111B33]">
            <div className="mx-auto mb-10 max-w-3xl text-center">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                Connect With Us Across Platforms
              </h2>
              <p className="mt-3 text-base text-slate-600 sm:text-lg dark:text-slate-300">
                Follow our latest Studio releases, live SEO breakdowns, and free
                AI workflows wherever you spend time.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {SOCIAL_PLATFORMS.map((platform) => {
                const cardClasses = `group flex flex-col justify-between rounded-2xl border ${platform.borderColor} ${platform.bgColor} p-6 transition duration-200 hover:-translate-y-0.5 hover:shadow-md`;
                const inner = (
                  <>
                    <div>
                      <div className="mb-4 flex items-center gap-3.5">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r ${platform.color} text-white shadow-md`}
                        >
                          {platform.icon}
                        </div>
                        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                          {platform.name}
                        </h3>
                      </div>
                      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {platform.description}
                      </p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#4361EE] dark:text-[#9aabff]">
                      <span>
                        {platform.external ? "Follow us" : "Explore hub"}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </>
                );

                return platform.external ? (
                  <a
                    key={platform.name}
                    href={platform.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cardClasses}
                  >
                    {inner}
                  </a>
                ) : (
                  <Link
                    key={platform.name}
                    href={platform.url}
                    className={cardClasses}
                  >
                    {inner}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
