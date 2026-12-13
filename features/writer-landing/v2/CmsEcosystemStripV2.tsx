import React from "react";
import { Code2, FileCode2, FileText, Globe, Webhook } from "lucide-react";

interface EcosystemItem {
  id: string;
  name: string;
  category: string;
  accentClass: string;
  icon: React.ReactNode;
}

const ECOSYSTEM_ITEMS: EcosystemItem[] = [
  {
    id: "wordpress",
    name: "WordPress",
    category: "Clean HTML / Webhook",
    accentClass: "text-sky-500",
    icon: <Globe className="h-4 w-4" aria-hidden />,
  },
  {
    id: "webflow",
    name: "Webflow",
    category: "Rich HTML / CMS Sync",
    accentClass: "text-blue-500",
    icon: <Code2 className="h-4 w-4" aria-hidden />,
  },
  {
    id: "shopify",
    name: "Shopify Blog",
    category: "Clean HTML Export",
    accentClass: "text-emerald-500",
    icon: <Globe className="h-4 w-4" aria-hidden />,
  },
  {
    id: "sanity",
    name: "Sanity CMS",
    category: "Markdown / Webhook",
    accentClass: "text-rose-500",
    icon: <FileCode2 className="h-4 w-4" aria-hidden />,
  },
  {
    id: "zapier-make-n8n",
    name: "Zapier · Make · n8n",
    category: "Signed JSON Webhook",
    accentClass: "text-amber-500",
    icon: <Webhook className="h-4 w-4" aria-hidden />,
  },
  {
    id: "markdown",
    name: "Markdown + Frontmatter",
    category: "MDX / Static Sites",
    accentClass: "text-indigo-500",
    icon: <FileCode2 className="h-4 w-4" aria-hidden />,
  },
  {
    id: "docx-pdf",
    name: "DOCX & Print PDF",
    category: "Client & Team Review",
    accentClass: "text-blue-400",
    icon: <FileText className="h-4 w-4" aria-hidden />,
  },
  {
    id: "json-ld",
    name: "Article + FAQ JSON-LD",
    category: "Structured Data",
    accentClass: "text-emerald-400",
    icon: <Code2 className="h-4 w-4" aria-hidden />,
  },
];

export function CmsEcosystemStripV2({
  className = "",
}: {
  className?: string;
}) {
  return (
    <section
      data-testid="cms-ecosystem-strip-v2"
      className={`rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xs dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-100 sm:p-8 ${className}`}
    >
      <div className="max-w-2xl">
        <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3B5BDB] dark:text-[#7892FF]">
          PUBLISH EVERYWHERE
        </span>
        <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
          Take your finished article straight into your stack
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Export clean semantic HTML, frontmatter Markdown, formatted DOCX/PDF, validated JSON-LD, or trigger automated CMS webhooks.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ECOSYSTEM_ITEMS.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 transition hover:border-[#3B5BDB]/50 dark:border-white/[0.08] dark:bg-[#181C24] dark:hover:border-[#7892FF]/50"
          >
            <div
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white dark:border-white/10 dark:bg-[#11141B] ${item.accentClass}`}
            >
              {item.icon}
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
                {item.name}
              </div>
              <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {item.category}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
