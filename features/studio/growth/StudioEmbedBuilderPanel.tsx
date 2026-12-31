"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Layers,
  Loader2,
  Lock,
  Plus,
  ShieldCheck,
  Terminal,
  Trash2,
} from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { STUDIO_TOKENS } from "../ui/StudioPrimitives";
import { PLATFORM_RUBRIC_MAP } from "@/lib/social-tracker/platforms";
import type {
  EmbedLayout,
  EmbedTheme,
  GrowthTimeRange,
  SocialTrackerAccountRow,
  SocialTrackerEmbedRow,
  SocialTrackerProfileRow,
} from "@/lib/social-tracker/types";

type CodeTabId = "iframe" | "seo_script" | "svg_badge" | "headless_api";

export function StudioEmbedBuilderPanel({
  profile,
  accounts,
  embeds,
  embedWidgetsMax,
  publicGscOptInUnlocked,
  headlessApiUnlocked,
  onChanged,
}: {
  profile: SocialTrackerProfileRow;
  accounts: SocialTrackerAccountRow[];
  embeds: SocialTrackerEmbedRow[];
  embedWidgetsMax: number;
  publicGscOptInUnlocked: boolean;
  headlessApiUnlocked: boolean;
  onChanged: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(embeds[0]?.id || "new");
  const [name, setName] = useState("My Verified Growth Tracker");
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [includeCombined, setIncludeCombined] = useState(true);
  const [includeGsc, setIncludeGsc] = useState(false);
  const [includeDailyTable, setIncludeDailyTable] = useState(true);
  const [includeRubric, setIncludeRubric] = useState(true);
  const [showVerifyButton, setShowVerifyButton] = useState(true);
  const [defaultRange, setDefaultRange] = useState<GrowthTimeRange>("30d");
  const [defaultScale, setDefaultScale] = useState<"absolute" | "delta">("absolute");
  const [theme, setTheme] = useState<EmbedTheme>("auto");
  const [layout, setLayout] = useState<EmbedLayout>("full");
  const [domainsCsv, setDomainsCsv] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "ok" | "err"; text: string } | null>(
    null,
  );
  const [codeTab, setCodeTab] = useState<CodeTabId>("iframe");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [previewNonce, setPreviewNonce] = useState(0);

  const activeWidget = embeds.find((e) => e.id === selectedId) ?? null;

  useEffect(() => {
    if (activeWidget) {
      setName(activeWidget.name);
      setSelectedPlatforms(activeWidget.selected_platforms || []);
      setIncludeCombined(activeWidget.include_combined);
      setIncludeGsc(activeWidget.include_gsc);
      setIncludeDailyTable(activeWidget.include_daily_table);
      setIncludeRubric(activeWidget.include_rubric);
      setShowVerifyButton(activeWidget.show_verify_button);
      setDefaultRange(activeWidget.default_range);
      setDefaultScale(activeWidget.default_scale);
      setTheme(activeWidget.theme);
      setLayout(activeWidget.layout);
      setDomainsCsv((activeWidget.allowed_domains || []).join(", "));
    } else if (selectedId === "new") {
      setName(`${profile.display_name || "Growth"} Verified Widget`);
      setSelectedPlatforms([]);
      setIncludeCombined(true);
      setIncludeGsc(false);
      setIncludeDailyTable(true);
      setIncludeRubric(true);
      setShowVerifyButton(true);
      setDefaultRange("30d");
      setDefaultScale("absolute");
      setTheme("auto");
      setLayout("full");
      setDomainsCsv("");
    }
  }, [activeWidget, selectedId, profile.display_name]);

  const togglePlatform = (pid: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(pid) ? prev.filter((p) => p !== pid) : [...prev, pid],
    );
  };

  const handleSaveWidget = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const allowedDomains = domainsCsv
      .split(/[,\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const isEdit = Boolean(activeWidget);
      const res = await authorizedWebsiteFetch("/api/studio/growth/embeds", {
        method: isEdit ? "PATCH" : "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isEdit ? { widgetId: activeWidget!.id } : { profileId: profile.id }),
          name,
          selectedPlatforms,
          includeCombined,
          includeGsc,
          includeDailyTable,
          includeRubric,
          showVerifyButton,
          defaultRange,
          defaultScale,
          theme,
          layout,
          allowedDomains,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        embed?: SocialTrackerEmbedRow;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.embed) {
        setFeedback({ tone: "err", text: json.error || "Could not save embed widget." });
      } else {
        setSelectedId(json.embed.id);
        setPreviewNonce((n) => n + 1);
        setFeedback({
          tone: "ok",
          text: isEdit
            ? "Widget updated and edge cache refreshed."
            : "Verified embed widget created! Copy any transfer snippet below.",
        });
        onChanged();
      }
    } catch {
      setFeedback({ tone: "err", text: "Network error while saving embed widget." });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteWidget = async (widgetId: string) => {
    const res = await authorizedWebsiteFetch(
      `/api/studio/growth/embeds?widgetId=${encodeURIComponent(widgetId)}`,
      { method: "DELETE", credentials: "include" },
    );
    if (res.ok) {
      setSelectedId("new");
      setFeedback({ tone: "ok", text: "Embed widget removed." });
      onChanged();
    }
  };

  const siteOrigin = "https://doitwithai.tools";
  const widgetId = activeWidget?.id || "emb_yourwidgetid";
  const iframeUrl = `${siteOrigin}/embed/growth/${widgetId}`;
  const canonicalUrl = `${siteOrigin}/social-tracker/${profile.handle}`;
  const badgeUrl = `${siteOrigin}/api/social-tracker/badge/${profile.handle}?theme=${theme === "light" ? "light" : "dark"}`;
  const payloadUrl = `${siteOrigin}/api/social-tracker/embed/${widgetId}/payload`;

  const snippets: Record<CodeTabId, string> = {
    iframe: `<!-- Tamper-Proof Live Growth Tracker (DoItWithAI Studio) -->
<iframe
  src="${iframeUrl}"
  title="${profile.display_name} — Live Verified Growth Tracker"
  style="width:100%;min-height:620px;border:0;border-radius:16px;"
  loading="lazy"
  referrerpolicy="strict-origin-when-cross-origin"
></iframe>
<p style="font-size:12px;margin-top:6px;">
  <a href="${canonicalUrl}" target="_blank" rel="noopener">
    Verified live SHA-256 growth ledger powered by DoItWithAI.tools ↗
  </a>
</p>`,

    seo_script: `<!-- Google & AI-Crawler-Readable Verified Growth Embed (Shadow DOM + JSON-LD + noscript) -->
<div data-diwai-growth="${widgetId}" data-theme="${theme}" data-range="${defaultRange}"></div>
<script async src="${siteOrigin}/embed/growth.js"></script>
<noscript>
  <p>
    View <a href="${canonicalUrl}">${profile.display_name}&apos;s live SHA-256 verified ${profile.season_year} social &amp; SEO growth ledger</a>
    on DoItWithAI.tools (<a href="${siteOrigin}/api/social-tracker/${profile.handle}/ledger.json">Audit JSON</a>).
  </p>
</noscript>`,

    svg_badge: `<!-- Live Uneditable SVG Trust Card (Works in GitHub README, Substack, Blogs) -->
<a href="${canonicalUrl}" target="_blank" rel="noopener">
  <img
    src="${badgeUrl}"
    alt="${profile.display_name} Verified Growth Authority Card — DoItWithAI.tools"
    width="520"
    height="148"
  />
</a>

<!-- Markdown (GitHub README / Notion) -->
[![${profile.display_name} Verified Growth](${badgeUrl})](${canonicalUrl})`,

    headless_api: `// Server-Side Rendered (SSR) Fetch for Next.js / Astro / WordPress PHP (Zero Secrets Needed)
const res = await fetch("${payloadUrl}?range=${defaultRange}", {
  next: { revalidate: 300 }, // 5-minute edge cache
});
const ledger = await res.json();
// ledger.summary -> unifiedAuthorityScore, unifiedMomentumScore, totalAudience, totalAudienceDelta
// ledger.series  -> day-by-day [{ date, socialAudience, dailyDelta, socialAudienceDelta, gscClicks }]
// ledger.verification -> { ledgerIntegrityValid, ledgerHeadSha256, signatureHmacSha256 }`,
  };

  const copySnippet = (key: CodeTabId) => {
    void navigator.clipboard.writeText(snippets[key]);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <section className={`space-y-5 p-5 ${STUDIO_TOKENS.card}`}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-white/[0.08]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Globe size={15} className="text-[#3B5BDB] dark:text-[#4F6BFF]" />
              <span>Website Embed &amp; Transfer Pipeline</span>
            </h2>
            <span className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              Tamper-Proof · One-Way Studio Sync
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Transfer a live, customizable, read-only growth dashboard onto your own domain (WordPress, Next.js, Webflow, Substack, GitHub). Numbers sync strictly from your Studio backend—visitors, Google, and AI crawlers verify authenticity via SHA-256 receipts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
            {embedWidgetsMax < 0
              ? `${embeds.length} active widget(s)`
              : `${embeds.length}/${embedWidgetsMax} widget slot(s)`}
          </span>
          <button
            type="button"
            onClick={() => setSelectedId("new")}
            className={STUDIO_TOKENS.secondaryBtn}
          >
            <Plus size={12} />
            <span>New Widget</span>
          </button>
        </div>
      </div>

      {!profile.is_public && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300">
          Turn ON <strong>Make /social-tracker/{profile.handle} publicly verifiable</strong> above so external websites can load your embedded widget.
        </div>
      )}

      {/* Widget Selector Strip */}
      {embeds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {embeds.map((item) => (
            <div
              key={item.id}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                selectedId === item.id
                  ? "border-[#3B5BDB] bg-[#3B5BDB]/10 text-slate-900 dark:border-[#4F6BFF] dark:text-white"
                  : "border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-400"
              }`}
            >
              <button type="button" onClick={() => setSelectedId(item.id)}>
                {item.name}
              </button>
              <button
                type="button"
                onClick={() => void handleDeleteWidget(item.id)}
                title="Delete widget"
                className="opacity-60 hover:text-rose-500 hover:opacity-100"
              >
                <Trash2 size={11} />
              </button>
            </div>
          ))}
        </div>
      )}

      {feedback && (
        <div
          className={`rounded-xl border px-3.5 py-2 text-xs ${
            feedback.tone === "err"
              ? "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Widget Customization Controls */}
        <form onSubmit={(e) => void handleSaveWidget(e)} className="space-y-4 lg:col-span-5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Widget Label
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Portfolio 2027 Live Tracker"
              className={STUDIO_TOKENS.input}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Platforms to Transfer ({selectedPlatforms.length === 0 ? "All Public Channels" : `${selectedPlatforms.length} selected`})
            </label>
            {accounts.length === 0 ? (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Add social platforms in the Platforms tab first—empty selection automatically transfers all public channels.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {accounts.map((acct) => {
                  const active = selectedPlatforms.includes(acct.platform_id);
                  const spec = PLATFORM_RUBRIC_MAP[acct.platform_id];
                  return (
                    <button
                      key={acct.id}
                      type="button"
                      onClick={() => togglePlatform(acct.platform_id)}
                      className={`rounded-md border px-2 py-1 text-[11px] font-medium transition ${
                        active
                          ? "border-[#3B5BDB] bg-[#3B5BDB]/15 text-[#3B5BDB] dark:border-[#4F6BFF] dark:text-[#7E96FF]"
                          : "border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-400"
                      }`}
                    >
                      {spec.shortName}
                    </button>
                  );
                })}
                {selectedPlatforms.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedPlatforms([])}
                    className="px-2 py-1 text-[11px] text-slate-500 underline"
                  >
                    Reset to All
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-700 dark:text-slate-300">
                Layout
              </label>
              <select
                value={layout}
                onChange={(e) => setLayout(e.target.value as EmbedLayout)}
                className={`w-full ${STUDIO_TOKENS.select}`}
              >
                <option value="full">Full Dashboard + Table</option>
                <option value="compact">Compact Chart Widget</option>
                <option value="card">Mini Trust Card</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-700 dark:text-slate-300">
                Theme
              </label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as EmbedTheme)}
                className={`w-full ${STUDIO_TOKENS.select}`}
              >
                <option value="auto">Auto (System)</option>
                <option value="dark">Matte Dark</option>
                <option value="light">Crisp Light</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-700 dark:text-slate-300">
                Default Time Window
              </label>
              <select
                value={defaultRange}
                onChange={(e) => setDefaultRange(e.target.value as GrowthTimeRange)}
                className={`w-full ${STUDIO_TOKENS.select}`}
              >
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
                <option value="365d">Last 1 Year</option>
                <option value="all">Since Day 0 (All-Time)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-700 dark:text-slate-300">
                Default Graph Scale
              </label>
              <select
                value={defaultScale}
                onChange={(e) => setDefaultScale(e.target.value as "absolute" | "delta")}
                className={`w-full ${STUDIO_TOKENS.select}`}
              >
                <option value="absolute">Absolute Totals</option>
                <option value="delta">+Δ Since Day 0</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-xs dark:border-white/[0.06] dark:bg-white/[0.02]">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={includeCombined}
                onChange={(e) => setIncludeCombined(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#3B5BDB]"
              />
              <span>Include Combined Multi-Platform View</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={includeDailyTable}
                onChange={(e) => setIncludeDailyTable(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#3B5BDB]"
              />
              <span>Show GSC-Style Day-by-Day +Gain/-Drop Table</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={includeRubric}
                onChange={(e) => setIncludeRubric(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#3B5BDB]"
              />
              <span>Show Transparent 5-KPI Point Rubric</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={showVerifyButton}
                onChange={(e) => setShowVerifyButton(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#3B5BDB]"
              />
              <span>Enable &ldquo;Verify Live Now&rdquo; Button</span>
            </label>
            <label
              className={`flex items-center gap-2 ${
                publicGscOptInUnlocked ? "cursor-pointer" : "cursor-not-allowed text-slate-400"
              }`}
            >
              <input
                type="checkbox"
                disabled={!publicGscOptInUnlocked}
                checked={includeGsc}
                onChange={(e) => setIncludeGsc(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#3B5BDB]"
              />
              <span className="inline-flex items-center gap-1">
                {!publicGscOptInUnlocked && <Lock size={11} />}
                <span>Include Verified Google Search Console Summary (Pro+)</span>
              </span>
            </label>
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">
              {!headlessApiUnlocked && <Lock size={11} />}
              <span>Allowed Domains Lock (optional, Pro+ — blank = any site)</span>
            </label>
            <input
              disabled={!headlessApiUnlocked}
              value={domainsCsv}
              onChange={(e) => setDomainsCsv(e.target.value)}
              placeholder="sufianmustafa.com, youragency.com"
              className={STUDIO_TOKENS.input}
            />
          </div>

          <button type="submit" disabled={saving} className={STUDIO_TOKENS.primaryBtn}>
            {saving && <Loader2 size={13} className="animate-spin" />}
            <span>{activeWidget ? "Update Embed Widget" : "Create Verified Embed Widget"}</span>
          </button>
        </form>

        {/* Right: 4-Channel Copy Snippets + Live Preview */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-[11px] font-medium dark:border-white/[0.08] dark:bg-[#14171D]">
              {[
                { id: "iframe" as const, label: "1. Interactive Iframe", icon: Layers },
                { id: "seo_script" as const, label: "2. SEO Script + JSON-LD", icon: Code2 },
                { id: "svg_badge" as const, label: "3. Live SVG Card", icon: ImageIcon },
                { id: "headless_api" as const, label: "4. Headless JSON API", icon: Terminal },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCodeTab(tab.id)}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition ${
                    codeTab === tab.id
                      ? "bg-white text-slate-900 shadow-xs dark:bg-white/10 dark:text-white"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  <tab.icon size={11} />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => copySnippet(codeTab)}
              className={STUDIO_TOKENS.secondaryBtn}
            >
              {copiedKey === codeTab ? <Check size={12} /> : <Copy size={12} />}
              <span>{copiedKey === codeTab ? "Copied!" : "Copy Code"}</span>
            </button>
          </div>

          <pre className="max-h-56 overflow-auto rounded-xl border border-slate-200 bg-slate-950 p-3.5 font-mono text-[11px] leading-relaxed text-slate-100 dark:border-white/10">
            <code>{snippets[codeTab]}</code>
          </pre>

          {/* Live Widget Preview */}
          {activeWidget && profile.is_public ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                  <ShieldCheck size={13} className="text-emerald-500" />
                  <span>
                    {codeTab === "svg_badge"
                      ? "Live Uneditable SVG Card Preview"
                      : "Live Interactive Embed Preview"}
                  </span>
                </span>
                <a
                  href={`/embed/growth/${activeWidget.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
                >
                  <span>Open Standalone</span>
                  <ExternalLink size={10} />
                </a>
              </div>

              {codeTab === "svg_badge" ? (
                <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-[#14171D]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/api/social-tracker/badge/${profile.handle}?theme=${theme === "light" ? "light" : "dark"}&v=${previewNonce}`}
                    alt="Live verified SVG trust badge preview"
                    className="max-w-full rounded-xl"
                  />
                </div>
              ) : (
                <iframe
                  key={`${activeWidget.id}-${previewNonce}`}
                  src={`/embed/growth/${activeWidget.id}?v=${previewNonce}`}
                  title="Live embed widget preview"
                  className="h-[460px] w-full rounded-xl border border-slate-200 bg-transparent dark:border-white/10"
                />
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
              Click <strong>Create Verified Embed Widget</strong> to generate your live signed widget ID and preview it here.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
