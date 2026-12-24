"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Eye,
  FileText,
  Globe,
  Layers,
  Loader2,
  Palette,
  PenTool,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { BlogInfographicConfig } from "@/lib/blog-writer/canonical-state";
import { saveBlogProject } from "@/lib/blog-writer/project-storage-db";
import { buildInfographicScene } from "@/lib/blog-infographic-studio/canvas-renderer";
import { BLOG_INFOGRAPHIC_PALETTES } from "@/lib/blog-infographic-studio/palettes";
import { BLOG_INFOGRAPHIC_25_TEMPLATES } from "@/lib/blog-infographic-studio/templates";
import {
  newsletter,
  saveBlob,
  svgRaster,
} from "@/features/writer-workspace/assets";
import {
  articleRevision,
  escapeHtml,
  patchWorkspace,
  workspace,
} from "@/features/writer-workspace/model";
import {
  ARTICLE_STATUS_LABELS,
  notifyStudioArticlesChanged,
  STUDIO_ARTICLES_CHANGED_EVENT,
} from "@/lib/studio/article-library";
import {
  buildSocialInfographicConfigFromProject,
  channelStatusKey,
  deleteStandaloneCampaign,
  getChannelStatusMap,
  loadStudioCampaignSources,
  saveStandaloneCampaign,
  setChannelAssetStatus,
  STUDIO_CAMPAIGNS_CHANGED_EVENT,
  type ChannelAssetStatus,
  type StudioSocialCampaignSource,
} from "@/lib/studio/social-infographic-bridge";
import {
  loadStudioState,
  subscribeStudioState,
} from "@/lib/studio/store";
import type { StudioWorkspaceState } from "@/lib/studio/types";
import { SocialBrandIcon } from "./SocialBrandIcon";
import { useNormalizedBrandLogo } from "@/lib/studio/logo-normalizer";
import { useStudioQuota } from "@/lib/billing/use-studio-quota";
import StudioEmailStructuredPanel from "./StudioEmailStructuredPanel";
import {
  STUDIO_TOKENS,
  StudioExportMenu,
  StudioFilterBar,
  StudioPageCanvas,
  StudioPageHeader,
  StudioStatusBadge,
  StudioTableShell,
  type StudioStatusTone,
} from "./ui";

const EMAIL_CHANNEL_KEY = "email";

const EMAIL_STATUS_LABELS: Record<ChannelAssetStatus, string> = {
  ready: "Ready",
  customized: "Customized",
  posted: "Sent",
};

function emailStatusTone(status: ChannelAssetStatus): StudioStatusTone {
  if (status === "posted") return "success";
  if (status === "customized") return "info";
  return "neutral";
}

const FEATURED_HEADER_STYLES: Array<{
  label: string;
  templateId: number;
  paletteId: BlogInfographicConfig["paletteId"];
}> = [
  { label: "Executive Brief", templateId: 25, paletteId: "indigo-cyber" },
  { label: "Process Flow", templateId: 1, paletteId: "blue-trust" },
  { label: "Key Metrics", templateId: 6, paletteId: "emerald-growth" },
];

function renderInfographicDataUri(config: BlogInfographicConfig): {
  svg: string;
  dataUri: string;
} {
  try {
    const scene = buildInfographicScene(config);
    return {
      svg: scene.svg,
      dataUri: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(scene.svg)}`,
    };
  } catch {
    return { svg: "", dataUri: "" };
  }
}

function safeNewsletter(project: StudioSocialCampaignSource["project"], fallbackTitle: string) {
  try {
    return newsletter(project);
  } catch {
    return {
      draft: {
        style: "executive" as const,
        subjectOptions: [
          fallbackTitle || "Weekly Newsletter Briefing",
          `Key Takeaways: ${fallbackTitle || "SEO & AI Playbook"}`,
          `Practical Guide: ${fallbackTitle || "Weekly Dispatch"}`,
        ],
        selectedSubject: fallbackTitle || "Weekly Newsletter Briefing",
        preheader: fallbackTitle || "Practical takeaways inside.",
        greeting: "Hello,",
        intro: fallbackTitle || "Here is your latest briefing.",
        whyItMatters: "",
        takeaways: [],
        sections: [],
        checklist: [],
        ctaLabel: "Read more",
        ctaUrl: "",
      },
      text: `Subject: ${fallbackTitle || "Weekly Newsletter Briefing"}\n\nHello,\n\n`,
      html: `<!doctype html><html><body><h1>${escapeHtml(fallbackTitle || "Newsletter Briefing")}</h1></body></html>`,
    };
  }
}

function getSourceStatusLabel(source: StudioSocialCampaignSource): string {
  if (source.kind === "standalone") return "Custom Newsletter";
  return (
    ARTICLE_STATUS_LABELS[
      source.articleStatus as Exclude<
        StudioSocialCampaignSource["articleStatus"],
        "standalone"
      >
    ] || "Draft"
  );
}

export default function StudioEmailClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const articleIdParam = searchParams.get("articleId");
  const modeParam = searchParams.get("mode");
  const [copiedCardId, setCopiedCardId] = useState<string | null>(null);

  const [studio, setStudio] = useState<StudioWorkspaceState>(loadStudioState);
  const [sources, setSources] = useState<StudioSocialCampaignSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"listing" | "workbench">(() =>
    modeParam === "workbench" ? "workbench" : "listing",
  );
  const [selectedSourceId, setSelectedSourceId] = useState<string>("");
  const [statusMap, setStatusMap] = useState<Record<string, ChannelAssetStatus>>(
    {},
  );
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);

  // Listing filter state
  const [listingSearch, setListingSearch] = useState("");
  const [listingStatusFilter, setListingStatusFilter] = useState<
    "all" | ChannelAssetStatus
  >("all");

  // Standalone Creator
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [newKeyword, setNewKeyword] = useState("");
  const [newHeadline, setNewHeadline] = useState("");
  const [newAngle, setNewAngle] = useState("");

  // Workbench fields
  const [subjectText, setSubjectText] = useState("");
  const [bodyText, setBodyText] = useState("");
  const [previewMode, setPreviewMode] = useState<"edit" | "preview">("edit");
  const [headerTemplateId, setHeaderTemplateId] = useState<number>(25);
  const [headerPaletteId, setHeaderPaletteId] =
    useState<BlogInfographicConfig["paletteId"]>("indigo-cyber");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exportBusy, setExportBusy] = useState("");
  const [notice, setNotice] = useState("");
  const liveQuota = useStudioQuota();
  const [upgradePrompt, setUpgradePrompt] = useState("");
  const emailGenerationBlocked =
    !liveQuota.loading &&
    (liveQuota.isModuleLocked("email_newsletter") ||
      liveQuota.isExhausted("newsletter"));

  const openCreatorOrPromptUpgrade = (nextOpen?: boolean) => {
    if (emailGenerationBlocked) {
      setUpgradePrompt(
        liveQuota.isModuleLocked("email_newsletter")
          ? "Generating new email newsletters requires Pro or Agency. All previously created newsletters remain 100% readable, copyable, and exportable."
          : `Monthly newsletter limit reached (${liveQuota.usedFor("newsletter")}/${liveQuota.limitFor("newsletter")}). All existing editions remain readable, copyable, and exportable.`,
      );
      return;
    }
    setUpgradePrompt("");
    setCreatorOpen((prev) => (typeof nextOpen === "boolean" ? nextOpen : !prev));
  };

  useEffect(() => {
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  useEffect(() => {
    if (modeParam === "workbench") {
      setViewMode("workbench");
    } else {
      setViewMode("listing");
    }
  }, [modeParam]);

  useEffect(() => {
    const onReset = (e: Event) => {
      const target = (e as CustomEvent<string>).detail || "";
      if (target === "/studio/email") {
        setViewMode("listing");
        setSwitcherOpen(false);
      }
    };
    window.addEventListener("doitwithai:studio-distribution-reset", onReset);
    return () =>
      window.removeEventListener(
        "doitwithai:studio-distribution-reset",
        onReset,
      );
  }, []);

  useEffect(() => {
    if (!switcherOpen) return;
    const onMouseDown = (e: MouseEvent) => {
      if (
        switcherRef.current &&
        !switcherRef.current.contains(e.target as Node)
      ) {
        setSwitcherOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSwitcherOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [switcherOpen]);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;

  useEffect(() => {
    let cancelled = false;
    const refreshSources = () => {
      void loadStudioCampaignSources(activeSite, loadStudioState().sites)
        .then((loaded) => {
          if (cancelled) return;
          setSources(loaded);
          setStatusMap(getChannelStatusMap(activeSite?.id));
          setLoading(false);
          setSelectedSourceId((prev) => {
            if (articleIdParam) return loaded.some((s) => s.id === articleIdParam) ? articleIdParam : "";
            if (prev && loaded.some((s) => s.id === prev)) return prev;
            return loaded[0]?.id || "";
          });
        })
        .catch(() => {
          if (!cancelled) setLoading(false);
        });
    };

    refreshSources();
    window.addEventListener(STUDIO_ARTICLES_CHANGED_EVENT, refreshSources);
    window.addEventListener(STUDIO_CAMPAIGNS_CHANGED_EVENT, refreshSources);
    return () => {
      cancelled = true;
      window.removeEventListener(STUDIO_ARTICLES_CHANGED_EVENT, refreshSources);
      window.removeEventListener(STUDIO_CAMPAIGNS_CHANGED_EVENT, refreshSources);
    };
  }, [activeSite?.id, activeSite, articleIdParam]);

  const selectedSource = useMemo(
    () =>
      sources.find((s) => s.id === selectedSourceId) || null,
    [sources, selectedSourceId],
  );

  const selectedNewsletter = useMemo(() => {
    if (!selectedSource) return null;
    return safeNewsletter(selectedSource.project, selectedSource.title);
  }, [selectedSource]);

  const subjectOptions = useMemo(() => {
    if (!selectedSource || !selectedNewsletter) return [];
    const opts = [...selectedNewsletter.draft.subjectOptions];
    const kw = selectedSource.primaryKeyword?.trim();
    if (kw && opts.length < 4) {
      opts.push(`Practical playbook: ${kw}`);
    } else if (opts.length < 4) {
      opts.push(`Key checklist: ${selectedSource.title}`);
    }
    return opts.slice(0, 4);
  }, [selectedSource, selectedNewsletter]);

  useEffect(() => {
    if (!selectedSource || !selectedNewsletter) return;
    const savedEmail = workspace(selectedSource.project).email;
    setSubjectText(
      savedEmail?.subject ?? selectedNewsletter.draft.selectedSubject,
    );
    setBodyText(
      savedEmail?.body ??
        selectedNewsletter.text.replace(/^Subject:[^\n]*\n*/i, ""),
    );
  }, [selectedSource?.id, selectedSource, selectedNewsletter]);

  const siteKeywords = useMemo(() => {
    if (!activeSite) return studio.keywords.filter((k) => k.siteId === "general").slice(0, 8);
    return studio.keywords
      .filter((k) => k.siteId === activeSite.id)
      .slice(0, 8);
  }, [studio.keywords, activeSite]);

  const normalizedEmailSiteLogo = useNormalizedBrandLogo(
    activeSite?.logoDataUrl || activeSite?.logoUrl,
  );
  const cleanedEmailBrandLogo =
    normalizedEmailSiteLogo?.dataUrl || activeSite?.logoDataUrl || activeSite?.logoUrl;

  const headerConfig = useMemo(() => {
    if (!selectedSource) return null;
    const subFallback =
      selectedSource.primaryKeyword?.trim() ||
      bodyText.replace(/\s+/g, " ").trim().slice(0, 88) ||
      "Practical insights & action steps for subscribers.";
    return buildSocialInfographicConfigFromProject(selectedSource.project, {
      channel: "Facebook", // 16:9 widescreen newsletter header dimensions
      templateId: headerTemplateId,
      paletteId: headerPaletteId,
      customHeadline: subjectText || selectedSource.title,
      customSubheadline: subFallback,
      brandName: activeSite?.name,
      brandColor: activeSite?.brandColorHex,
      logoDataUrl: cleanedEmailBrandLogo,
    });
  }, [
    selectedSource,
    headerTemplateId,
    headerPaletteId,
    subjectText,
    bodyText,
    activeSite,
    cleanedEmailBrandLogo,
  ]);

  const headerPreview = useMemo(
    () =>
      headerConfig
        ? renderInfographicDataUri(headerConfig)
        : { svg: "", dataUri: "" },
    [headerConfig],
  );

  const featuredEditions = useMemo(() => {
    return sources.slice(0, 3).map((src, idx) => {
      const edition = safeNewsletter(src.project, src.title);
      const savedEmail = workspace(src.project).email;
      const subject = savedEmail?.subject ?? edition.draft.selectedSubject;
      const body =
        savedEmail?.body ?? edition.text.replace(/^Subject:[^\n]*\n*/i, "");
      const styleMeta =
        FEATURED_HEADER_STYLES[idx % FEATURED_HEADER_STYLES.length]!;
      const cfg = buildSocialInfographicConfigFromProject(src.project, {
        channel: "Facebook",
        templateId: styleMeta.templateId,
        paletteId: styleMeta.paletteId,
        customHeadline: subject,
        customSubheadline:
          src.primaryKeyword?.trim() ||
          body.replace(/\s+/g, " ").trim().slice(0, 88) ||
          "Practical insights & action steps for subscribers.",
        brandName: activeSite?.name,
        brandColor: activeSite?.brandColorHex,
        logoDataUrl: cleanedEmailBrandLogo,
      });
      return {
        source: src,
        styleLabel: styleMeta.label,
        subject,
        body,
        words: body.split(/\s+/).filter(Boolean).length,
        config: cfg,
        preview: renderInfographicDataUri(cfg),
        emailStatus:
          statusMap[channelStatusKey(src.id, EMAIL_CHANNEL_KEY)] ||
          ("ready" as const),
      };
    });
  }, [sources, activeSite, statusMap]);

  const listingStatusCounts = useMemo(() => {
    const counts = { all: sources.length, ready: 0, customized: 0, posted: 0 };
    for (const src of sources) {
      const st =
        statusMap[channelStatusKey(src.id, EMAIL_CHANNEL_KEY)] || "ready";
      counts[st] += 1;
    }
    return counts;
  }, [sources, statusMap]);

  const filteredListingSources = useMemo(() => {
    const q = listingSearch.trim().toLowerCase();
    return sources.filter((src) => {
      const st =
        statusMap[channelStatusKey(src.id, EMAIL_CHANNEL_KEY)] || "ready";
      if (listingStatusFilter !== "all" && st !== listingStatusFilter) {
        return false;
      }
      if (!q) return true;
      const ed = safeNewsletter(src.project, src.title);
      const subj =
        workspace(src.project).email?.subject ?? ed.draft.selectedSubject;
      return (
        src.title.toLowerCase().includes(q) ||
        subj.toLowerCase().includes(q) ||
        src.primaryKeyword.toLowerCase().includes(q)
      );
    });
  }, [sources, statusMap, listingStatusFilter, listingSearch]);

  const handleOpenEditionInWorkbench = (sourceId: string) => {
    setSelectedSourceId(sourceId);
    setSwitcherOpen(false);
    setViewMode("workbench");
    router.replace(
      `/studio/email?articleId=${encodeURIComponent(sourceId)}&mode=workbench`,
    );
  };

  const handleBackToListing = () => {
    setViewMode("listing");
    setSwitcherOpen(false);
    router.replace("/studio/email");
  };

  const handleCreateStandalone = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailGenerationBlocked) {
      openCreatorOrPromptUpgrade();
      return;
    }
    const kw = newKeyword.trim();
    if (!kw) return;
    const titleCased = kw.replace(/\b\w/g, (c) => c.toUpperCase());
    const id = `standalone-${Date.now()}`;
    const nowIso = new Date().toISOString();
    const headline = newHeadline.trim() || `${titleCased} — Weekly Briefing`;
    const angle =
      newAngle.trim() ||
      `Actionable takeaways and step-by-step playbook on ${kw} for subscribers.`;

    saveStandaloneCampaign({
      id,
      siteId: activeSite?.id || "general",
      keyword: kw,
      title: headline,
      angle,
      points: [
        {
          title: `Why ${titleCased} Matters Now`,
          detail: `Cut through outdated advice on ${kw} with practical clarity.`,
          metricValue: "1",
        },
        {
          title: "Step-by-Step Workflow",
          detail:
            "Run a quick baseline review and prioritize high-ROI wins first.",
          metricValue: "2",
        },
        {
          title: "Checklist Before Shipping",
          detail: `Verify examples, internal references, and scannable headings for ${kw}.`,
          metricValue: "3",
        },
        {
          title: "Next Action for Readers",
          detail:
            "Pick one bottleneck today and track the improvement over 14 days.",
          metricValue: "4",
        },
      ],
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
    });

    setCreatorOpen(false);
    setNewKeyword("");
    setNewHeadline("");
    setNewAngle("");
    handleOpenEditionInWorkbench(id);
    setNotice(
      `Generated custom newsletter edition & 16:9 header banner for "${kw}".`,
    );
  };

  const handleSaveEdition = async () => {
    if (!selectedSource) return;
    setSaving(true);
    try {
      if (selectedSource.kind === "article") {
        const updated = patchWorkspace(selectedSource.project, {
          email: {
            subject: subjectText,
            body: bodyText,
            sourceRevision: articleRevision(selectedSource.project),
          },
        });
        await saveBlogProject(updated);
        notifyStudioArticlesChanged();
      } else {
        saveStandaloneCampaign({
          id: selectedSource.id,
          siteId: activeSite?.id || "general",
          keyword: selectedSource.primaryKeyword,
          title: subjectText || selectedSource.title,
          angle: bodyText.slice(0, 220),
          points: selectedSource.project.sections.map((s, idx) => ({
            title: s.h2Text,
            detail: s.bodyMarkdown,
            metricValue: String(idx + 1),
          })),
          createdAtIso: selectedSource.updatedAtIso,
          updatedAtIso: new Date().toISOString(),
        });
      }
      setStatusMap(
        setChannelAssetStatus(
          selectedSource.id,
          EMAIL_CHANNEL_KEY,
          "customized",
          activeSite?.id,
        ),
      );
      setNotice("Saved newsletter edition changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleSetEmailStatus = (
    sourceId: string,
    nextStatus: ChannelAssetStatus,
  ) => {
    setStatusMap(setChannelAssetStatus(sourceId, EMAIL_CHANNEL_KEY, nextStatus, activeSite?.id));
  };

  const handleDownloadHeaderPng = async (
    cfg: BlogInfographicConfig,
    filePrefix: string,
  ) => {
    setExportBusy("Rendering PNG...");
    try {
      const { svg } = renderInfographicDataUri(cfg);
      if (!svg) return;
      const pngUri = await svgRaster(svg, "png");
      const blob = await (await fetch(pngUri)).blob();
      saveBlob(blob, `${filePrefix}-newsletter-header.png`, "image/png");
    } finally {
      setExportBusy("");
    }
  };

  const buildNewsletterHtml = (subject: string, body: string) =>
    `<!doctype html><html><body style="font-family:system-ui,-apple-system,sans-serif;max-width:640px;margin:0 auto;padding:24px;color:#0f172a;line-height:1.6"><h1>${escapeHtml(
      subject,
    )}</h1>${body
      .split(/\n\s*\n/)
      .map((t) => `<p>${escapeHtml(t).replace(/\n/g, "<br>")}</p>`)
      .join("")}</body></html>`;

  const handleDownloadHtml = (subject: string, body: string, id: string) => {
    saveBlob(
      buildNewsletterHtml(subject, body),
      `${id}-newsletter.html`,
      "text/html;charset=utf-8",
    );
  };

  const handleCopyHtml = (subject: string, body: string, id?: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(buildNewsletterHtml(subject, body));
      if (id) {
        setCopiedCardId(id);
        setTimeout(() => setCopiedCardId((prev) => (prev === id ? null : prev)), 1800);
      } else {
        setCopiedEmail(true);
        setTimeout(() => setCopiedEmail(false), 1800);
      }
    }
  };

  const handleCopyNewsletter = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(`Subject: ${subjectText}\n\n${bodyText}`);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    }
  };

  const renderStandaloneCreator = () => {
    if (!creatorOpen) return null;
    return (
      <form
        onSubmit={handleCreateStandalone}
        className={`p-4 ${STUDIO_TOKENS.card}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-slate-900 dark:text-white">
            Generate Email Newsletter + 16:9 Header Graphic
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {siteKeywords.length > 0 && (
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Quick keywords:
                </span>
                {siteKeywords.slice(0, 4).map((kw) => (
                  <button
                    key={kw.id}
                    type="button"
                    onClick={() => {
                      setNewKeyword(kw.keyword);
                      setNewHeadline(kw.suggestedTitle);
                    }}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300 dark:hover:border-[#4F6BFF] dark:hover:text-white"
                  >
                    {kw.keyword}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => setCreatorOpen(false)}
              className={STUDIO_TOKENS.ghostBtn}
            >
              Close
            </button>
          </div>
        </div>

        <div className="mt-3 grid gap-2.5 sm:grid-cols-12">
          <input
            type="text"
            required
            value={newKeyword}
            onChange={(e) => setNewKeyword(e.target.value)}
            placeholder="Topic or keyword (e.g. google core update checklist)..."
            className={`${STUDIO_TOKENS.input} sm:col-span-4`}
          />
          <input
            type="text"
            value={newHeadline}
            onChange={(e) => setNewHeadline(e.target.value)}
            placeholder="Optional newsletter subject line..."
            className={`${STUDIO_TOKENS.input} sm:col-span-4`}
          />
          <input
            type="text"
            value={newAngle}
            onChange={(e) => setNewAngle(e.target.value)}
            placeholder="Optional key takeaway..."
            className={`${STUDIO_TOKENS.input} sm:col-span-2`}
          />
          <button
            type="submit"
            disabled={emailGenerationBlocked}
            className={`${STUDIO_TOKENS.primaryBtn} disabled:opacity-50 sm:col-span-2`}
          >
            <Sparkles size={13} />
            <span>Generate Edition</span>
          </button>
        </div>
      </form>
    );
  };

  if (loading) {
    return (
      <StudioPageCanvas>
        <div className={`h-24 animate-pulse ${STUDIO_TOKENS.card}`} />
        <div className="grid gap-4 md:grid-cols-3">
          <div className={`h-44 animate-pulse ${STUDIO_TOKENS.card}`} />
          <div className={`h-44 animate-pulse ${STUDIO_TOKENS.card}`} />
          <div className={`h-44 animate-pulse ${STUDIO_TOKENS.card}`} />
        </div>
      </StudioPageCanvas>
    );
  }

  return (
    <StudioPageCanvas>
      {viewMode === "listing" ? (
        /* =====================================================================
           MODE 1: EMAIL-FIRST NEWSLETTER OVERVIEW
           ===================================================================== */
        <>
          <StudioPageHeader
            title="Email Newsletter Studio"
            subtitle="Every article generates subject line angles, scannable newsletter copy, and export-ready HTML. Click any edition to open its studio."
            icon={<SocialBrandIcon channel="Email" size={18} />}
            meta={
              <>
                <span>HTML &amp; Plain Text Dispatch</span>
                {activeSite && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Globe size={12} />
                      <span>{activeSite.name}</span>
                    </span>
                  </>
                )}
              </>
            }
            actions={
              <button
                type="button"
                onClick={() => openCreatorOrPromptUpgrade()}
                className={STUDIO_TOKENS.primaryBtn}
              >
                <Plus size={14} />
                <span>Create New Newsletter</span>
              </button>
            }
          />

          {upgradePrompt && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
              <span>{upgradePrompt}</span>
              <Link
                href="/pricing"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-400 px-3 py-1.5 font-bold text-slate-950 transition hover:bg-amber-300"
              >
                Upgrade Plan
              </Link>
            </div>
          )}

          {renderStandaloneCreator()}

          {notice && (
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {notice}
            </p>
          )}

          {sources.length === 0 ? (
            <div className={`p-10 text-center ${STUDIO_TOKENS.card}`}>
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-white/[0.04]">
                <SocialBrandIcon channel="Email" size={20} />
              </div>
              <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
                No email newsletter editions yet
              </h2>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                Write an article in Content Writer or click{" "}
                <strong>Create New Newsletter</strong> above to build a
                newsletter edition from any topic.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => openCreatorOrPromptUpgrade(true)}
                  className={STUDIO_TOKENS.primaryBtn}
                >
                  <Plus size={14} />
                  <span>Create New Newsletter</span>
                </button>
                <Link
                  href="/studio/writer"
                  className={STUDIO_TOKENS.secondaryBtn}
                >
                  <span>Open Content Writer</span>
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* TOP 3 EMAIL-FIRST PREVIEW CARDS (Zero 16:9 Banner Images) */}
              <section aria-labelledby="recent-editions-heading">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <SocialBrandIcon channel="Email" size={15} />
                    <h2
                      id="recent-editions-heading"
                      className="text-sm font-semibold text-slate-900 dark:text-white"
                    >
                      Recent Newsletter Editions
                    </h2>
                  </div>
                  <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                    Top {featuredEditions.length} of {sources.length} editions
                  </span>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  {featuredEditions.map((ed) => {
                    const readMins = Math.max(1, Math.round(ed.words / 200));
                    const isCopied = copiedCardId === ed.source.id;
                    return (
                      <div
                        key={ed.source.id}
                        role="button"
                        tabIndex={0}
                        onClick={() =>
                          handleOpenEditionInWorkbench(ed.source.id)
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleOpenEditionInWorkbench(ed.source.id);
                          }
                        }}
                        className={`group flex cursor-pointer flex-col justify-between p-4 transition hover:border-[#3B5BDB]/50 dark:hover:border-[#4F6BFF]/50 ${STUDIO_TOKENS.card}`}
                      >
                        <div>
                          {/* Top Meta Row: Status Badge + Word Count / Read Time */}
                          <div className="flex items-center justify-between gap-2">
                            <StudioStatusBadge
                              label={EMAIL_STATUS_LABELS[ed.emailStatus]}
                              tone={emailStatusTone(ed.emailStatus)}
                            />
                            <span className="tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                              {ed.words} words · {readMins} min read
                            </span>
                          </div>

                          {/* Subject Line (bold 14px, line-clamp-2) */}
                          <h3 className="mt-3 line-clamp-2 text-[14px] font-semibold leading-snug text-slate-900 transition group-hover:text-[#3B5BDB] dark:text-white dark:group-hover:text-[#4F6BFF]">
                            {ed.subject}
                          </h3>

                          {/* Preview Text / Opening Snippet (12.5px muted, line-clamp-2) */}
                          <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                            {ed.body.replace(/\s+/g, " ").trim().slice(0, 180)}
                          </p>
                        </div>

                        {/* Quiet Footer: Open Studio -> + Copy HTML */}
                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs dark:border-white/[0.06]">
                          <span className="inline-flex items-center gap-1 font-medium text-slate-600 transition group-hover:text-[#3B5BDB] dark:text-slate-300 dark:group-hover:text-[#4F6BFF]">
                            <span>Open Studio</span>
                            <ArrowRight size={12} />
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyHtml(ed.subject, ed.body, ed.source.id);
                            }}
                            className={STUDIO_TOKENS.secondaryBtn}
                          >
                            {isCopied ? (
                              <>
                                <Check size={11} />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy size={11} />
                                <span>Copy HTML</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* ALL NEWSLETTER EDITIONS LISTING */}
              <section aria-labelledby="all-editions-heading" className="space-y-3">
                <h3
                  id="all-editions-heading"
                  className="text-sm font-semibold text-slate-900 dark:text-white"
                >
                  All Newsletter Editions{" "}
                  <span className="tabular-nums text-slate-500 dark:text-slate-400">
                    ({sources.length})
                  </span>
                </h3>

                <StudioFilterBar
                  tabs={[
                    { id: "all", label: "All", count: listingStatusCounts.all },
                    {
                      id: "ready",
                      label: "Ready",
                      count: listingStatusCounts.ready,
                    },
                    {
                      id: "customized",
                      label: "Customized",
                      count: listingStatusCounts.customized,
                    },
                    {
                      id: "posted",
                      label: "Sent",
                      count: listingStatusCounts.posted,
                    },
                  ]}
                  activeTabId={listingStatusFilter}
                  onTabChange={(id) =>
                    setListingStatusFilter(
                      id as "all" | "ready" | "customized" | "posted",
                    )
                  }
                  rightControls={
                    <div className="relative w-full sm:w-72">
                      <Search
                        size={13}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="search"
                        value={listingSearch}
                        onChange={(e) => setListingSearch(e.target.value)}
                        placeholder="Filter editions by subject or keyword..."
                        className={`${STUDIO_TOKENS.input} pl-8`}
                      />
                    </div>
                  }
                />

                <StudioTableShell>
                  <table className="w-full min-w-[700px] lg:min-w-0 divide-y divide-slate-200 text-left text-xs dark:divide-white/[0.08]">
                    <thead className="bg-slate-50/80 text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:bg-white/[0.02] dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-3">Subject &amp; Source</th>
                        <th className="px-3 py-3">Target Keyword</th>
                        <th className="px-3 py-3">Origin</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                      {filteredListingSources.map((src) => {
                        const emailStatus =
                          statusMap[
                            channelStatusKey(src.id, EMAIL_CHANNEL_KEY)
                          ] || "ready";
                        const ed = safeNewsletter(src.project, src.title);
                        const subj =
                          workspace(src.project).email?.subject ??
                          ed.draft.selectedSubject;
                        const body =
                          workspace(src.project).email?.body ??
                          ed.text.replace(/^Subject:[^\n]*\n*/i, "");

                        return (
                          <tr
                            key={src.id}
                            onClick={() => handleOpenEditionInWorkbench(src.id)}
                            className="group cursor-pointer transition hover:bg-slate-50/90 dark:hover:bg-white/[0.03]"
                          >
                            <td className="max-w-md px-4 py-3.5">
                              <div className="font-semibold text-slate-900 transition group-hover:text-[#3B5BDB] dark:text-white dark:group-hover:text-[#4F6BFF]">
                                {subj}
                              </div>
                              <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                                {src.title}
                              </p>
                            </td>
                            <td className="px-3 py-3.5 text-slate-600 dark:text-slate-300">
                              {src.primaryKeyword || "—"}
                            </td>
                            <td className="px-3 py-3.5">
                              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300">
                                {getSourceStatusLabel(src)}
                              </span>
                            </td>
                            <td
                              className="px-3 py-3.5"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <select
                                aria-label={`Newsletter status for ${subj}`}
                                value={emailStatus}
                                onChange={(e) =>
                                  handleSetEmailStatus(
                                    src.id,
                                    e.target.value as ChannelAssetStatus,
                                  )
                                }
                                className={`${STUDIO_TOKENS.select} h-7 cursor-pointer px-2 text-[11px]`}
                              >
                                <option value="ready">Ready</option>
                                <option value="customized">Customized</option>
                                <option value="posted">Sent</option>
                              </select>
                            </td>
                            <td
                              className="whitespace-nowrap px-4 py-3.5 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleOpenEditionInWorkbench(src.id)
                                  }
                                  className={STUDIO_TOKENS.secondaryBtn}
                                >
                                  <span>Open Studio</span>
                                  <ArrowRight size={12} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDownloadHtml(subj, body, src.id)
                                  }
                                  className={STUDIO_TOKENS.secondaryBtn}
                                >
                                  .HTML
                                </button>
                                {src.kind === "standalone" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      deleteStandaloneCampaign(src.id, activeSite?.id)
                                    }
                                    title="Delete custom newsletter"
                                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </StudioTableShell>
              </section>
            </>
          )}
        </>
      ) : (
        /* =====================================================================
           MODE 2: FOCUSED NEWSLETTER WORKBENCH (Compact Bar + Export Menu)
           ===================================================================== */
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-white/[0.08]">
            <div className="flex min-w-0 flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleBackToListing}
                className={STUDIO_TOKENS.secondaryBtn}
              >
                <ArrowLeft size={13} />
                <span>All Newsletter Editions ({sources.length})</span>
              </button>

              {sources.length > 0 && (
                <div ref={switcherRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setSwitcherOpen((prev) => !prev)}
                    aria-expanded={switcherOpen}
                    aria-haspopup="listbox"
                    className={`${STUDIO_TOKENS.secondaryBtn} max-w-[260px]`}
                  >
                    <FileText size={13} className="shrink-0 text-slate-400" />
                    <span className="truncate">
                      {selectedSource?.title || "Select Edition"}
                    </span>
                    <ChevronDown
                      size={13}
                      className="shrink-0 text-slate-400"
                    />
                  </button>

                  {switcherOpen && (
                    <div
                      role="listbox"
                      aria-label="Select newsletter edition"
                      className="absolute left-0 top-full z-50 mt-1.5 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-white/10 dark:bg-[#1B1F27]"
                    >
                      <div className="max-h-72 space-y-0.5 overflow-y-auto">
                        {sources.map((src) => {
                          const isCurrent = src.id === selectedSource?.id;
                          const st =
                            statusMap[
                              channelStatusKey(src.id, EMAIL_CHANNEL_KEY)
                            ] || "ready";
                          return (
                            <button
                              key={src.id}
                              type="button"
                              role="option"
                              aria-selected={isCurrent}
                              onClick={() =>
                                handleOpenEditionInWorkbench(src.id)
                              }
                              className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                                isCurrent
                                  ? "bg-[#3B5BDB]/10 font-semibold text-[#3B5BDB] dark:bg-[#4F6BFF]/15 dark:text-white"
                                  : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06]"
                              }`}
                            >
                              <span className="min-w-0 flex-1 truncate">
                                {src.title}
                              </span>
                              <StudioStatusBadge
                                label={EMAIL_STATUS_LABELS[st]}
                                tone={emailStatusTone(st)}
                              />
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-1 border-t border-slate-100 pt-1 dark:border-white/[0.08]">
                        <button
                          type="button"
                          onClick={() => {
                            setSwitcherOpen(false);
                            openCreatorOrPromptUpgrade(true);
                          }}
                          className="flex w-full items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#3B5BDB] hover:bg-slate-100 dark:text-[#4F6BFF] dark:hover:bg-white/[0.06]"
                        >
                          <Plus size={13} />
                          <span>Create New Newsletter</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {selectedSource && (
                <StudioStatusBadge
                  label={
                    EMAIL_STATUS_LABELS[
                      statusMap[
                        channelStatusKey(selectedSource.id, EMAIL_CHANNEL_KEY)
                      ] || "ready"
                    ]
                  }
                  tone={emailStatusTone(
                    statusMap[
                      channelStatusKey(selectedSource.id, EMAIL_CHANNEL_KEY)
                    ] || "ready",
                  )}
                />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedSource && (
                <select
                  aria-label="Current newsletter status"
                  value={
                    statusMap[
                      channelStatusKey(selectedSource.id, EMAIL_CHANNEL_KEY)
                    ] || "ready"
                  }
                  onChange={(e) =>
                    handleSetEmailStatus(
                      selectedSource.id,
                      e.target.value as ChannelAssetStatus,
                    )
                  }
                  className={STUDIO_TOKENS.select}
                >
                  <option value="ready">Status: Ready</option>
                  <option value="customized">Status: Customized</option>
                  <option value="posted">Status: Sent</option>
                </select>
              )}

              {selectedSource && (
                <StudioExportMenu
                  label={exportBusy || "Export"}
                  options={[
                    {
                      id: "copy-html",
                      label: "Copy HTML",
                      hint: "HTML",
                      onSelect: () => handleCopyHtml(subjectText, bodyText),
                    },
                    {
                      id: "copy-text",
                      label: "Copy Plain Text",
                      hint: "TXT",
                      onSelect: handleCopyNewsletter,
                    },
                    {
                      id: "download-html",
                      label: "Download .HTML",
                      hint: "HTML",
                      onSelect: () =>
                        handleDownloadHtml(
                          subjectText,
                          bodyText,
                          selectedSource.id,
                        ),
                    },
                    {
                      id: "download-txt",
                      label: "Download Plain Text",
                      hint: "TXT",
                      onSelect: () =>
                        saveBlob(
                          `Subject: ${subjectText}\n\n${bodyText}`,
                          `${selectedSource.id}-newsletter.txt`,
                        ),
                    },
                    ...(headerConfig
                      ? [
                          {
                            id: "download-header-png",
                            label: "Download Header PNG",
                            hint: "PNG",
                            disabled: Boolean(exportBusy),
                            onSelect: () =>
                              void handleDownloadHeaderPng(
                                headerConfig,
                                selectedSource.id,
                              ),
                          },
                        ]
                      : []),
                  ]}
                />
              )}

              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveEdition()}
                className={`${STUDIO_TOKENS.primaryBtn} disabled:opacity-60`}
              >
                {saving ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Check size={13} />
                )}
                <span>Save Changes</span>
              </button>
            </div>
          </div>

          {renderStandaloneCreator()}

          {notice && (
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {notice}
            </p>
          )}

          {selectedSource && headerConfig && (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left Column: Header Infographic + Subject Options */}
              <div className="space-y-4 lg:col-span-5">
                <div className={`space-y-3 p-4 ${STUDIO_TOKENS.card}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <SocialBrandIcon channel="Email" size={16} />
                      <h2 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {selectedSource.title}
                      </h2>
                    </div>
                    <span className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
                      16:9 Header
                    </span>
                  </div>

                  <div className="rounded-lg border border-slate-200/80 bg-slate-100/80 p-2.5 dark:border-white/[0.06] dark:bg-[#11141A]">
                    {headerPreview.dataUri && (
                      <img
                        src={headerPreview.dataUri}
                        alt={`${subjectText || selectedSource.title} — 16:9 email newsletter header infographic`}
                        className="w-full rounded object-contain"
                      />
                    )}
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      <span className="mb-1 inline-flex items-center gap-1">
                        <Layers size={12} /> Header Style
                      </span>
                      <select
                        value={headerTemplateId}
                        onChange={(e) =>
                          setHeaderTemplateId(Number(e.target.value))
                        }
                        className={`${STUDIO_TOKENS.select} mt-1 w-full`}
                      >
                        {BLOG_INFOGRAPHIC_25_TEMPLATES.map((tpl) => (
                          <option key={tpl.id} value={tpl.id}>
                            #{tpl.id} {tpl.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      <span className="mb-1 inline-flex items-center gap-1">
                        <Palette size={12} /> Header Palette
                      </span>
                      <select
                        value={headerPaletteId}
                        onChange={(e) =>
                          setHeaderPaletteId(
                            e.target.value as BlogInfographicConfig["paletteId"],
                          )
                        }
                        className={`${STUDIO_TOKENS.select} mt-1 w-full`}
                      >
                        {Object.values(BLOG_INFOGRAPHIC_PALETTES).map((pal) => (
                          <option key={pal.id} value={pal.id}>
                            {pal.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>

                <div className={`p-4 ${STUDIO_TOKENS.card}`}>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Subject Line Angles (4 Options)
                  </span>
                  <div className="mt-2 space-y-1.5">
                    {subjectOptions.map((subj, idx) => {
                      const active = subjectText === subj;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSubjectText(subj)}
                          className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition ${
                            active
                              ? "border-[#3B5BDB] bg-[#3B5BDB]/10 font-semibold text-[#3B5BDB] dark:border-[#4F6BFF] dark:bg-[#4F6BFF]/15 dark:text-white"
                              : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-300 dark:hover:border-white/20"
                          }`}
                        >
                          {active ? (
                            <Check size={12} className="shrink-0" />
                          ) : (
                            <span className="tabular-nums text-[10px] font-semibold text-slate-400">
                              #{idx + 1}
                            </span>
                          )}
                          <span className="truncate">{subj}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: Subject + Body Editor / HTML Preview */}
              <div className="space-y-4 lg:col-span-7">
                <StudioEmailStructuredPanel
                  source={selectedSource}
                  brandName={activeSite?.name}
                  onApplyToEditor={({ subject, previewText, body }) => {
                    setSubjectText(subject);
                    setBodyText(
                      previewText ? `Preview: ${previewText}\n\n${body}` : body,
                    );
                  }}
                />

                <div className={`space-y-4 p-4 ${STUDIO_TOKENS.card}`}>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Subject Line
                    <input
                      type="text"
                      maxLength={180}
                      value={subjectText}
                      onChange={(e) => setSubjectText(e.target.value)}
                      className={`${STUDIO_TOKENS.input} mt-1 font-semibold`}
                    />
                  </label>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Newsletter Body
                      </span>
                      <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-white/[0.08] dark:bg-[#14171D]">
                        <button
                          type="button"
                          onClick={() => setPreviewMode("edit")}
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium ${
                            previewMode === "edit"
                              ? "bg-white text-slate-900 shadow-xs dark:bg-white/10 dark:text-white"
                              : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          <PenTool size={11} /> Edit Text
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewMode("preview")}
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium ${
                            previewMode === "preview"
                              ? "bg-white text-slate-900 shadow-xs dark:bg-white/10 dark:text-white"
                              : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          <Eye size={11} /> HTML Preview
                        </button>
                      </div>
                    </div>

                    {previewMode === "edit" ? (
                      <textarea
                        rows={16}
                        value={bodyText}
                        onChange={(e) => setBodyText(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-slate-100 dark:focus:border-[#4F6BFF]"
                      />
                    ) : (
                      <div className="max-h-[380px] overflow-y-auto rounded-lg border border-slate-200 bg-white p-5 text-slate-900 dark:border-white/10">
                        <h3 className="text-base font-bold">{subjectText}</h3>
                        <div className="mt-3 space-y-3 text-xs leading-relaxed text-slate-700">
                          {bodyText.split(/\n\s*\n/).map((para, idx) => (
                            <p key={idx} className="whitespace-pre-line">
                              {para}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handleCopyNewsletter}
                      className={STUDIO_TOKENS.secondaryBtn}
                    >
                      {copiedEmail ? (
                        <>
                          <Check size={13} /> Copied
                        </>
                      ) : (
                        <>
                          <Copy size={13} /> Copy Text
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => openCreatorOrPromptUpgrade()}
                      className={STUDIO_TOKENS.ghostBtn}
                    >
                      <Plus size={13} />
                      <span>New Newsletter</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </StudioPageCanvas>
  );
}
