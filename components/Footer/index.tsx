"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Search, Sparkles, Star } from "lucide-react";

interface FooterLinkItem {
  href: string;
  label: string;
  badge?: string;
}

const STUDIO_LINKS: FooterLinkItem[] = [
  { href: "/studio", label: "My DIY Studio", badge: "Core" },
  { href: "/features", label: "Studio Features", badge: "All" },
  { href: "/studio/do-it-ai", label: "Brand Strategist AI", badge: "Agent" },
  { href: "/ai-content-writer", label: "AI Content Writer" },
  { href: "/studio/on-page", label: "On-Page SEO Workbench" },
  { href: "/studio/technical", label: "Technical SEO Workbench" },
  { href: "/studio/off-page", label: "Off-Page & Backlink Radar" },
  { href: "/studio/social", label: "Guided 14+ Social Studio" },
  { href: "/studio/growth", label: "Growth & GSC Tracker", badge: "New" },
];

const TOOLS_LINKS: FooterLinkItem[] = [
  { href: "/tools", label: "All 100+ AI & SEO Tools" },
  {
    href: "/tools/downloadable-ai-tools",
    label: "Portable Offline Tools (.ZIP)",
    badge: "BYOK",
  },
  { href: "/do-it-ai", label: "Do It AI Workspace" },
  { href: "/prompts", label: "950+ Prompt Packs" },
  { href: "/free-ai-resources", label: "Free AI Resources" },
  { href: "/search", label: "Global Site Search" },
];

const LEARNING_LINKS: FooterLinkItem[] = [
  { href: "/case-studies", label: "Case Studies", badge: "Research" },
  {
    href: "/case-studies/ai-search-readiness-benchmark",
    label: "AI Search Readiness Benchmark",
  },
  {
    href: "/digital-marketing-ai-glossary",
    label: "2027 Marketing & AI Glossary",
    badge: "PDF",
  },
  {
    href: "/social-media-marketing",
    label: "Social Media Marketing 2027",
    badge: "Live",
  },
  { href: "/ai-seo", label: "AI SEO & GEO Hub" },
  { href: "/ai-tools", label: "AI Tools Reviews" },
  { href: "/ai-code", label: "Build with AI" },
  { href: "/ai-learn-earn", label: "AI Learn & Earn" },
  { href: "/blogs", label: "All Articles" },
  { href: "/categories", label: "Browse Categories" },
];

const COMPANY_LINKS: FooterLinkItem[] = [
  { href: "/pricing", label: "Plans & Pricing" },
  { href: "/faq", label: "FAQ" },
  { href: "/about", label: "About Us" },
  { href: "/author/sufian-mustafa", label: "Founder & Author" },
  { href: "/contact", label: "Contact & Support" },
  { href: "/brand-assets", label: "Brand Assets" },
];

const SOCIAL_LINKS = [
  {
    id: "x",
    label: "X (Twitter)",
    href: "https://x.com/doitwithaitools",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/do-it-with-ai-tools",
  },
  {
    id: "youtube",
    label: "YouTube",
    href: "https://www.youtube.com/@doitwithaitools",
  },
  {
    id: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/doitwithaitools/",
  },
  {
    id: "tiktok",
    label: "TikTok",
    href: "https://www.tiktok.com/@doitwithai.tools",
  },
  {
    id: "pinterest",
    label: "Pinterest",
    href: "https://www.pinterest.com/doitwithai/",
  },
  {
    id: "facebook",
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61579751720695",
  },
  {
    id: "linktree",
    label: "Linktree",
    href: "https://linktr.ee/doitwithaitools",
  },
] as const;

function SocialIcon({ id }: { id: (typeof SOCIAL_LINKS)[number]["id"] }) {
  switch (id) {
    case "facebook":
      return (
        <svg width="16" height="16" viewBox="0 0 9 18" className="fill-current" aria-hidden="true">
          <path d="M8.10043 7H6.78036H6.29605V6.43548V4.68548V4.12097H6.78036H7.79741C8.06378 4.12097 8.28172 3.89516 8.28172 3.55645V0.564516C8.28172 0.254032 8.088 0 7.79741 0H6.02968C4.10065 0 2.78479 1.58064 2.78479 3.92339V6.37903V6.94355H2.30048H0.65382C0.314802 6.94355 0 7.25403 0 7.70564V9.7379C0 10.1331 0.266371 10.5 0.65382 10.5H2.25205H2.73636V11.0645V16.7379C2.73636 17.1331 3.00273 17.5 3.39018 17.5H5.66644C5.81174 17.5 5.93281 17.4153 6.02968 17.3024C6.12654 17.1895 6.19919 16.9919 6.19919 16.8226V11.0927V10.5282H6.70771H7.79741C8.11222 10.5282 8.35437 10.3024 8.4028 9.96371V9.93548V9.90726L8.74182 7.95968C8.76604 7.7621 8.74182 7.53629 8.59653 7.31048C8.54809 7.16935 8.33016 7.02823 8.10043 7Z" />
        </svg>
      );
    case "instagram":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" className="fill-current" aria-hidden="true">
          <path d="M12 0C8.74 0 8.332.01 7.02 0.07C5.706.131 4.792.368 3.846.738C2.887 1.114 2.051 1.764 1.34 2.479C.632 3.189.006 4.024.006 5.011C.006 5.07 0 5.132 0 5.197V18.804C0 18.868.006 18.93.006 18.989C.006 19.976.632 20.811 1.34 21.521C2.051 22.236 2.887 22.886 3.846 23.262C4.792 23.632 5.706 23.869 7.02 23.93C8.332 23.99 8.74 24 12 24C15.26 24 15.668 23.99 16.98 23.93C18.294 23.869 19.208 23.632 20.154 23.262C21.113 22.886 21.949 22.236 22.66 21.521C23.368 20.811 24 19.976 24 18.989C24 18.93 23.994 18.868 23.994 18.804V5.197C23.994 5.132 24 5.07 24 5.011C24 4.024 23.368 3.189 22.66 2.479C21.949 1.764 21.113 1.114 20.154.738C19.208.368 18.294.131 16.98.07C15.668.01 15.26 0 12 0ZM12 4.381C15.19 4.381 18 7.191 18 10.5C18 13.809 15.19 16.619 12 16.619C8.81 16.619 6 13.809 6 10.5C6 7.191 8.81 4.381 12 4.381ZM12 14.743C14.072 14.743 15.743 13.072 15.743 11C15.743 8.928 14.072 7.257 12 7.257C9.928 7.257 8.257 8.928 8.257 11C8.257 13.072 9.928 14.743 12 14.743ZM19.943 7.828C20.528 7.828 21 7.356 21 6.772C21 6.188 20.528 5.716 19.943 5.716C19.359 5.716 18.887 6.188 18.887 6.772C18.887 7.356 19.359 7.828 19.943 7.828Z" />
        </svg>
      );
    case "x":
      return (
        <svg width="15" height="15" viewBox="0 0 1200 1227" className="fill-current" aria-hidden="true">
          <path d="M714.163 519.284L1160.89 0H1050.25L668.898 441.35L356.51 0H0L468.906 681.821L0 1226.55H110.636L512.154 762.19L843.49 1226.55H1200L714.163 519.284ZM562.82 699.363L518.069 636.986L150.797 79.4655H304.046L600.102 504.272L644.853 566.649L1026.71 1147.98H873.459L562.82 699.363Z" />
        </svg>
      );
    case "youtube":
      return (
        <svg width="17" height="13" viewBox="0 0 18 14" className="fill-current" aria-hidden="true">
          <path d="M17.5058 2.07119C17.3068 1.2488 16.7099 0.609173 15.9423 0.395963C14.5778 7.26191e-08 9.0627 0 9.0627 0C9.0627 0 3.54766 7.26191e-08 2.18311 0.395963C1.41555 0.609173 0.818561 1.2488 0.619565 2.07119C0.25 3.56366 0.25 6.60953 0.25 6.60953C0.25 6.60953 0.25 9.68585 0.619565 11.1479C0.818561 11.9703 1.41555 12.6099 2.18311 12.8231C3.54766 13.2191 9.0627 13.2191 9.0627 13.2191C9.0627 13.2191 14.5778 13.2191 15.9423 12.8231C16.7099 12.6099 17.3068 11.9703 17.5058 11.1479C17.8754 9.68585 17.8754 6.60953 17.8754 6.60953C17.8754 6.60953 17.8754 3.56366 17.5058 2.07119ZM7.30016 9.44218V3.77687L11.8771 6.60953L7.30016 9.44218Z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg width="15" height="15" viewBox="0 0 17 16" className="fill-current" aria-hidden="true">
          <path d="M15.2196 0H1.99991C1.37516 0 0.875366 0.497491 0.875366 1.11936V14.3029C0.875366 14.8999 1.37516 15.4222 1.99991 15.4222H15.1696C15.7943 15.4222 16.2941 14.9247 16.2941 14.3029V1.09448C16.3441 0.497491 15.8443 0 15.2196 0ZM5.44852 13.1089H3.17444V5.7709H5.44852V13.1089ZM4.29899 4.75104C3.54929 4.75104 2.97452 4.15405 2.97452 3.43269C2.97452 2.71133 3.57428 2.11434 4.29899 2.11434C5.02369 2.11434 5.62345 2.71133 5.62345 3.43269C5.62345 4.15405 5.07367 4.75104 4.29899 4.75104ZM14.07 13.1089H11.796V9.55183C11.796 8.7061 11.771 7.58674 10.5964 7.58674C9.39693 7.58674 9.222 8.53198 9.222 9.47721V13.1089H6.94792V5.7709H9.17202V6.79076H9.19701C9.52188 6.19377 10.2466 5.59678 11.3711 5.59678C13.6952 5.59678 14.12 7.08925 14.12 9.12897V13.1089H14.07Z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" className="fill-current" aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-.88-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z" />
        </svg>
      );
    case "pinterest":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" className="fill-current" aria-hidden="true">
          <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.749.097.118.112.219.083.402-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24.009 12.017 24.009c6.624 0 11.99-5.367 11.99-11.988C24.007 5.367 18.641.001.012.001z" />
        </svg>
      );
    case "linktree":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" className="fill-current" aria-hidden="true">
          <path d="M12 0L14.8235 4.89474H19.7647L15.8824 9.47368L18.7059 14.3684H13.7647L12 19.2632L10.2353 14.3684H5.29412L8.11765 9.47368L4.23529 4.89474H9.17647L12 0Z" />
        </svg>
      );
  }
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: FooterLinkItem[];
}) {
  return (
    <div>
      <p className="mb-4 text-xs font-extrabold tracking-wider text-slate-900 uppercase dark:text-white">
        {title}
      </p>
      <ul className="space-y-2.5">
        {links.map((item) => (
          <li key={item.href}>
            <Link
              prefetch={false}
              href={item.href}
              className="group inline-flex items-center gap-2 text-sm text-slate-600 transition-colors hover:text-[#4361EE] dark:text-slate-400 dark:hover:text-[#9aabff]"
            >
              <span>{item.label}</span>
              {item.badge && (
                <span className="rounded-md bg-[#5271FF]/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
                  {item.badge}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TrustpilotInvite() {
  return (
    <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200/85 bg-gradient-to-r from-[#5271FF]/[0.06] via-white to-[#00b67a]/[0.07] px-5 py-4 shadow-2xs sm:flex-row sm:px-6 dark:border-slate-800 dark:from-[#5271FF]/15 dark:via-[#0B1222] dark:to-[#00b67a]/10">
      <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
        <a
          href="https://www.trustpilot.com/review/doitwithai.tools"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2"
        >
          <span className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
            Trustpilot
          </span>
          <span className="inline-flex items-center gap-0.5 rounded-md bg-[#00b67a] px-2 py-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className="h-3.5 w-3.5 fill-white text-white"
                aria-hidden="true"
              />
            ))}
          </span>
        </a>
        <span
          className="hidden h-5 w-px bg-slate-200 sm:block dark:bg-slate-700"
          aria-hidden="true"
        />
        <p className="text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
          Using our Studio or free SEO tools? Your honest review helps our AI
          community grow.
        </p>
      </div>

      <a
        href="https://www.trustpilot.com/review/doitwithai.tools"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#00b67a]/35 bg-[#00b67a]/10 px-4 py-2 text-xs font-bold text-[#008f5d] transition hover:bg-[#00b67a] hover:text-white dark:border-[#00b67a]/40 dark:bg-[#00b67a]/15 dark:text-[#34d399] dark:hover:bg-[#00b67a] dark:hover:text-white"
      >
        Write a Review
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </div>
  );
}

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-slate-200/80 bg-gradient-to-b from-slate-50 via-white to-white pt-14 pb-10 dark:border-slate-800/90 dark:from-[#070D1C] dark:via-[#060B18] dark:to-[#050914]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top 5-Column Grid: Brand + 4 Intent-Grouped Navigation Columns */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link
              prefetch={false}
              href="/"
              className="group inline-flex items-center gap-3"
            >
              <Image
                src="/logoForHeader.png"
                alt="Do It With AI Tools Logo"
                width={48}
                height={48}
                className="h-12 w-12 rounded-xl transition-transform duration-300 group-hover:scale-105"
              />
              <div>
                <span className="block text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Do It With AI Tools
                </span>
                <span className="block text-xs font-semibold text-[#4361EE] dark:text-[#9aabff]">
                  AI Content, SEO &amp; AEO Studio
                </span>
              </div>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Connect your website once to research keywords, write Brand
              DNA-grounded articles, audit On-Page/Technical/Off-Page SEO, and
              grow across 14+ social platforms with your 22-agent AI team —
              backed by 100+ free tools.
            </p>

            {/* Quick Action Pills */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Link
                prefetch={false}
                href="/studio"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#4361EE]"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Launch Studio
              </Link>
              <Link
                prefetch={false}
                href="/search"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#5271FF]/60 dark:hover:text-[#9aabff]"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                Search Site
              </Link>
            </div>

            {/* Social Icons */}
            <div className="mt-6">
              <p className="mb-2.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                Follow Us
              </p>
              <div className="flex flex-wrap gap-2">
                {SOCIAL_LINKS.map((social) => (
                  <a
                    key={social.id}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-2xs transition hover:border-[#5271FF] hover:bg-[#5271FF] hover:text-white dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300 dark:hover:border-[#5271FF] dark:hover:bg-[#5271FF] dark:hover:text-white"
                  >
                    <SocialIcon id={social.id} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* 4 Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            <FooterColumn title="AI Studio" links={STUDIO_LINKS} />
            <FooterColumn title="Tools & Prompts" links={TOOLS_LINKS} />
            <FooterColumn title="Learning & Hubs" links={LEARNING_LINKS} />
            <FooterColumn title="Company & Support" links={COMPANY_LINKS} />
          </div>
        </div>

        {/* Trustpilot Review Bar */}
        <div className="mt-10">
          <TrustpilotInvite />
        </div>

        {/* Bottom Legal & Credibility Bar */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800/80 dark:text-slate-400">
          <p className="text-center sm:text-left">
            © {year} Do It With AI Tools. Engineered by{" "}
            <Link
              prefetch={false}
              href="/author/sufian-mustafa"
              className="font-semibold text-slate-700 transition hover:text-[#4361EE] dark:text-slate-200 dark:hover:text-[#9aabff]"
            >
              Sufian Mustafa
            </Link>
            .
          </p>

          <nav
            aria-label="Legal and crawler links"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
          >
            <Link
              prefetch={false}
              href="/privacy"
              className="transition hover:text-[#4361EE] dark:hover:text-[#9aabff]"
            >
              Privacy Policy
            </Link>
            <Link
              prefetch={false}
              href="/terms-and-conditions"
              className="transition hover:text-[#4361EE] dark:hover:text-[#9aabff]"
            >
              Terms of Service
            </Link>
            <Link
              prefetch={false}
              href="/refund-policy"
              className="transition hover:text-[#4361EE] dark:hover:text-[#9aabff]"
            >
              Refund Policy
            </Link>
            <a
              href="/sitemap.xml"
              className="transition hover:text-[#4361EE] dark:hover:text-[#9aabff]"
            >
              Sitemap
            </a>
            <a
              href="/llms.txt"
              className="font-mono text-[11px] transition hover:text-[#4361EE] dark:hover:text-[#9aabff]"
            >
              llms.txt
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
