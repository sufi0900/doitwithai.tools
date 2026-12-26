"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { tryAcquireStudioActionLock } from "@/lib/studio/action-lock";
import {
  ArrowRight,
  Award,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  LockKeyhole,
  PenLine,
  SlidersHorizontal,
  Sparkles,
  Wand2,
} from "lucide-react";
import {
  buildHumanEdgeBriefAddendum,
  estimatePreFlightAuthorityScore,
  extractCompetitorDomainsFromPrompt,
} from "./authority-signals";
import { patchWorkspace, resolveCompetitorDomains, workspace } from "./model";
import type { Project } from "./types";
import type { ConnectedStudioSite } from "@/lib/studio/types";
import { loadStudioState, subscribeStudioState } from "@/lib/studio/store";
import { subscribeStudioArticlesChanged } from "@/lib/studio/article-library";
import { listWriterJobs } from "./background-writer-client";
import { useStudioQuota } from "@/lib/billing/use-studio-quota";
import QuotaUpgradeModal from "@/features/studio/QuotaUpgradeModal";
import { WriterLanguagePicker, WriterRefreshField } from "./WriterBriefFields";
import { AuthorityInterviewPanel } from "./AuthorityInterviewPanel";
import {
  getEarliestValidSlot,
  getTimeZoneDisplayLabel,
  getValidQuarterHourOptionsForDate,
  useAuthoritativeClock,
  zonedLocalDateTimeToUtcIso,
} from "@/lib/studio/local-datetime";
import s from "./workspace.module.css";
import f1 from "./writer-brief.module.css";

const SAMPLE_BRIEF = `Topic: AI SEO vs Traditional SEO: Which Strategy Wins in 2026?
Keyword: AI SEO vs Traditional SEO

Write a detailed, practical comparison guide for marketing founders and content leads.
H2: What Actually Separates AI SEO From Traditional SEO
H3: Research Speed and Intent Clustering
H3: Editorial Quality, E-E-A-T, and Brand Voice
H2: Side-by-Side Comparison: Cost, Speed, and Durability
Include a comparison table and a section infographic here.
H2: How to Build a Hybrid AI + Human SEO Workflow
Include step-by-step workflow instructions and an FAQ section at the end.
Finish with an actionable 30-day conclusion checklist.`;

export function OnboardingGate({
  project,
  studioWorkspaceSite,
  busy,
  errorMessage,
  onPatchProject,
  onPatchWorkspace,
  onGenerateAll,
  onPlanFirst,
  onSchedule,
  onOpenStudioManually,
}: {
  project: Project;
  studioWorkspaceSite?: ConnectedStudioSite | null;
  busy: boolean;
  errorMessage?: string;
  onPatchProject: (patch: Partial<Project>) => void;
  onPatchWorkspace: (patch: Partial<ReturnType<typeof workspace>>) => void;
  onGenerateAll: () => void;
  onPlanFirst: () => void;
  onSchedule?: (scheduledForIso: string, dateKey: string, timeZone?: string) => boolean | void | Promise<boolean | void>;
  onOpenStudioManually: () => void;
}) {
  const w = workspace(project);
  const managedStudioWriter = studioWorkspaceSite !== undefined;
  const isCustomWorkspace = Boolean(
    studioWorkspaceSite &&
      (studioWorkspaceSite.sourceType === "brand-profile" ||
        !studioWorkspaceSite.url?.trim()),
  );
  let activeDomain = studioWorkspaceSite?.url || "";
  try { activeDomain = new URL(activeDomain).hostname.replace(/^www\./, ""); } catch {}
  const savedCompetitorDomains = resolveCompetitorDomains(
    w,
    studioWorkspaceSite?.declaredCompetitorDomains,
  );
  const [competitorText, setCompetitorText] = useState(() =>
    savedCompetitorDomains.join(", "),
  );
  useEffect(() => {
    setCompetitorText(savedCompetitorDomains.join(", "));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.projectId, studioWorkspaceSite?.id]);
  const refresh = w.briefMode === "refresh";
  const [importing, setImporting] = useState(false);
  const clock = useAuthoritativeClock();
  const clientTimeZone = clock.timeZone;
  const earliestSlot = useMemo(
    () => getEarliestValidSlot(clock.nowMs, clientTimeZone, 5),
    [clock.nowMs, clientTimeZone],
  );
  const [scheduleOpen, setScheduleOpen] = useState(false);
  // Expanded by default so users arriving from Keyword Research immediately see tailored 60-Second Authority prompts
  const [authorityPanelOpen, setAuthorityPanelOpen] = useState(true);
  const humanEdgeRef = useRef(w.humanEdge || {});
  humanEdgeRef.current = w.humanEdge || {};
  const updateHumanEdge = React.useCallback(
    (updater: (prev: NonNullable<typeof w.humanEdge>) => NonNullable<typeof w.humanEdge>) => {
      const next = updater(humanEdgeRef.current);
      if (next === humanEdgeRef.current) return;
      humanEdgeRef.current = next;
      onPatchWorkspace({ humanEdge: next });
    },
    [onPatchWorkspace],
  );
  const actionInFlightRef = useRef(false);
  const liveQuota = useStudioQuota();
  const maxPlanWords = liveQuota.policy.limits.articleWordsMax;
  const maxPlanSections = liveQuota.policy.limits.maxArticleSections;
  const [quotaUpgradeReason, setQuotaUpgradeReason] = useState<string | null>(null);
  const checkArticleQuotaUpfront = (): boolean => {
    if (!liveQuota.isExhausted("article")) return true;
    const used = liveQuota.usedFor("article");
    const limit = liveQuota.limitFor("article");
    setQuotaUpgradeReason(
      `You have used ${used}/${limit} monthly articles on your ${liveQuota.policy.label} plan. Upgrade to generate more articles.`,
    );
    return false;
  };
  const [scheduleDate, setScheduleDate] = useState(() => earliestSlot.dateKey);
  const [scheduleTime, setScheduleTime] = useState(() => earliestSlot.timeStr);
  const [scheduling, setScheduling] = useState(false);

  const [bookedScheduledIsos, setBookedScheduledIsos] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    let cloudJobsCache: Array<{ projectId: string; status: string; scheduledFor?: string }> = [];

    const recompute = () => {
      if (!active) return;
      const nowMs = Date.now();
      const nonScheduledJobIds = new Set(
        cloudJobsCache
          .filter((j) => j.status !== "scheduled")
          .map((j) => j.projectId),
      );
      const isos: string[] = [];
      for (const job of cloudJobsCache) {
        if (
          job.status === "scheduled" &&
          job.scheduledFor &&
          job.projectId !== project.projectId &&
          Date.parse(job.scheduledFor) > nowMs
        ) {
          isos.push(job.scheduledFor);
        }
      }
      const state = loadStudioState();
      for (const item of state.plannerItems) {
        if (
          item.status === "scheduled" &&
          item.scheduledRunAtIso &&
          item.articleProjectId !== project.projectId &&
          !(item.articleProjectId && nonScheduledJobIds.has(item.articleProjectId)) &&
          Date.parse(item.scheduledRunAtIso) > nowMs
        ) {
          isos.push(item.scheduledRunAtIso);
        }
      }
      setBookedScheduledIsos(isos);
    };

    const refreshCloud = async () => {
      try {
        const jobs = await listWriterJobs();
        if (!active) return;
        cloudJobsCache = jobs;
        recompute();
      } catch {
        recompute();
      }
    };

    recompute();
    void refreshCloud();
    const unsubStore = subscribeStudioState(recompute);
    const unsubArticles = subscribeStudioArticlesChanged(() => {
      recompute();
      void refreshCloud();
    });
    return () => {
      active = false;
      unsubStore();
      unsubArticles();
    };
  }, [project.projectId]);

  const validTimeOptions = useMemo(
    () =>
      getValidQuarterHourOptionsForDate(
        scheduleDate,
        clock.nowMs,
        clientTimeZone,
        5,
        bookedScheduledIsos,
      ),
    [scheduleDate, clock.nowMs, clientTimeZone, bookedScheduledIsos],
  );
  const availableTimeOptions = useMemo(
    () => validTimeOptions.filter((opt) => !opt.booked),
    [validTimeOptions],
  );

  useEffect(() => {
    if (!scheduleDate || scheduleDate < earliestSlot.dateKey) {
      setScheduleDate(earliestSlot.dateKey);
      setScheduleTime(earliestSlot.timeStr);
      return;
    }
    if (
      availableTimeOptions.length > 0 &&
      !availableTimeOptions.some((opt) => opt.value === scheduleTime)
    ) {
      setScheduleTime(availableTimeOptions[0].value);
    }
  }, [earliestSlot.dateKey, earliestSlot.timeStr, scheduleDate, scheduleTime, availableTimeOptions]);
  const canLaunch =
    !busy && !importing && (!refresh || Boolean(w.refreshSource)) &&
    (project.keywordCluster.primaryKeyword.trim().length >= 2 ||
      project.rawUserBriefOrSourceText.trim().length >= 3 ||
      (w.humanEdge?.personalTake || "").trim().length >= 6);

  const activeAuthorProfile =
    studioWorkspaceSite?.authorAuthorityProfile ?? w.studioWebsite?.authorAuthorityProfile;
  const preFlight = estimatePreFlightAuthorityScore({
    authorProfile: activeAuthorProfile,
    authorName: project.authorName,
    humanEdge: w.humanEdge,
  });

  const ensureBriefBeforeLaunch = (thenRun: () => void) => {
    const kw = project.keywordCluster.primaryKeyword.trim();
    let nextBrief = project.rawUserBriefOrSourceText.trim();
    if (!nextBrief && kw) {
      nextBrief = `Topic: ${kw}\nKeyword: ${kw}`;
    }
    const addendum = buildHumanEdgeBriefAddendum({
      authorProfile: activeAuthorProfile,
      humanEdge: w.humanEdge,
    });
    if (addendum) {
      const missingLines = addendum
        .split("\n")
        .filter((line) => line && !nextBrief.includes(line));
      if (missingLines.length > 0) {
        // Place USER PRIORITY DIRECTIVES at the very top so every AI stage obeys them first.
        // Keep combined brief comfortably inside the 32,000-char pipeline ceiling.
        nextBrief = [missingLines.join("\n"), nextBrief]
          .filter(Boolean)
          .join("\n\n")
          .slice(0, 30_500);
      }
    }

    // Auto-detect any competitor domains mentioned inside the Author Prompt
    const promptDomains = extractCompetitorDomainsFromPrompt(
      w.humanEdge?.personalTake || "",
    );
    if (promptDomains.length > 0) {
      const merged = Array.from(
        new Set([...savedCompetitorDomains, ...promptDomains]),
      ).slice(0, 15);
      if (merged.length > savedCompetitorDomains.length) {
        onPatchWorkspace({ competitorDomains: merged });
      }
    }

    const authorNamePatch =
      !project.authorName?.trim() && activeAuthorProfile?.authorName?.trim()
        ? { authorName: activeAuthorProfile.authorName.trim() }
        : {};
    if (
      nextBrief !== project.rawUserBriefOrSourceText.trim() ||
      Object.keys(authorNamePatch).length > 0
    ) {
      onPatchProject({
        rawUserBriefOrSourceText: nextBrief,
        ...authorNamePatch,
      });
    }
    thenRun();
  };

  return (
    <section
      className={s.onboardingCard}
      aria-label="Article creation onboarding wizard"
    >
      <div className={s.onboardingHero}>
        <h2>New article</h2>
        <p>Start with a topic or import an existing article. Add any instructions and choose a writing language.</p>
      </div>

      {errorMessage ? (
        <div className={s.onboardingAlert} role="alert">
          {errorMessage}
        </div>
      ) : null}

      <div className={s.formStack}>
        <div role="group" aria-label="Article starting point" className={f1.modes}>
          <button className={s.btn} type="button" aria-pressed={!refresh} onClick={() => {
            setImporting(false);
            onPatchWorkspace({ briefMode: "topic" });
          }}>Start from topic</button>
          <button className={s.btn} type="button" aria-pressed={refresh} onClick={() =>
            onPatchWorkspace({ briefMode: "refresh" })
          }>Refresh from URL</button>
        </div>

        {refresh && <WriterRefreshField source={w.refreshSource}
          onImport={(source) => {
            onPatchWorkspace({ refreshSource: source, research: undefined });
            if (!project.keywordCluster.primaryKeyword.trim()) {
              onPatchProject({ keywordCluster: { ...project.keywordCluster, primaryKeyword: source.title.slice(0, 120) } });
            }
          }}
          onRemove={() => onPatchWorkspace({ refreshSource: undefined, research: undefined })}
          onBusy={setImporting}
        />}
        <div>
          <label className={s.label} htmlFor="onboarding-keyword">
            Primary SEO Keyword or Core Topic
          </label>
          <input
            id="onboarding-keyword"
            className={s.input}
            value={project.keywordCluster.primaryKeyword}
            onChange={(e) =>
              onPatchProject({
                keywordCluster: {
                  ...project.keywordCluster,
                  primaryKeyword: e.target.value,
                },
              })
            }
            placeholder="e.g. indoor herb gardening for beginners, or AI workflow automation"
          />
        </div>

        <div>
          <div className={s.briefLabelRow}>
            <label className={s.label} htmlFor="onboarding-brief">
              Article Brief &amp; Editorial Angle
            </label>
            <button
              type="button"
              className={s.samplePromptBtn}
              onClick={() => {
                onPatchProject({
                  rawUserBriefOrSourceText: SAMPLE_BRIEF,
                  keywordCluster: {
                    ...project.keywordCluster,
                    primaryKeyword:
                      project.keywordCluster.primaryKeyword ||
                      "AI SEO vs Traditional SEO",
                    targetAudience:
                      project.keywordCluster.targetAudience ||
                      "Marketing leads and SaaS founders",
                  },
                });
              }}
            >
              <Wand2 className="w-3.5 h-3.5" aria-hidden /> Load sample brief
            </button>
          </div>
          <textarea
            id="onboarding-brief"
            className={`${s.area} ${s.onboardingBriefArea}`}
            value={project.rawUserBriefOrSourceText}
            onChange={(e) =>
              onPatchProject({ rawUserBriefOrSourceText: e.target.value })
            }
            placeholder="Describe who this is for, specific angles or custom H2 headings to cover, comparison tables to include, and any real-world context you want grounded."
          />
        </div>

        {/* Clean primary configuration strip (Length & Tone default to Auto) */}
        <div className={s.onboardingCompactRow}>
          {studioWorkspaceSite ? (
            <div className="min-w-0">
              <span className={s.label}>
                {isCustomWorkspace ? "Active Workspace" : "Active Website"}
              </span>
              <div
                className={`${s.input} ${s.activeWebsitePill} h-11`}
                title={`${studioWorkspaceSite.name} · ${isCustomWorkspace ? "Custom Workspace" : activeDomain}`}
              >
                <LockKeyhole size={14} aria-hidden="true" />
                <span className={s.activeWebsiteDetails}>
                  <span>
                    {studioWorkspaceSite.name} · {isCustomWorkspace ? "Custom Workspace" : activeDomain}
                  </span>
                  <small data-connected={isCustomWorkspace || Boolean(studioWorkspaceSite.sitemapUrls?.length)}>
                    {isCustomWorkspace
                      ? "Brand DNA connected · Custom niche mode"
                      : studioWorkspaceSite.sitemapUrls?.length
                        ? "Brand DNA & Sitemap Connected"
                        : "Brand DNA connected · Sitemap not synced"}
                  </small>
                </span>
              </div>
            </div>
          ) : <div>
            <label className={s.label} htmlFor="onboarding-target-site">
              Target Website URL (optional)
            </label>
            <input
              id="onboarding-target-site"
              className={`${s.input} h-11`}
              value={project.brandSiteUrl}
              onChange={(e) => onPatchProject({ brandSiteUrl: e.target.value })}
              placeholder="https://yourdomain.com (leave blank for neutral)"
            />
          </div>}

          <WriterLanguagePicker language={w.language} onChange={(language) => onPatchWorkspace({ language })} />

          <div>
            <span className={s.label}>Length &amp; Editorial Tone</span>
            <div className={`${s.autoModeReadout} h-11`}>
              <Sparkles className="w-3.5 h-3.5" aria-hidden />
              <span>
                {w.lengthMode === "custom" ? `~${w.targetWords.toLocaleString()}w` : "Auto length"} ·{" "}
                {w.toneMode === "custom" ? project.keywordCluster.toneOfVoice : "Auto tone"}
              </span>
            </div>
          </div>
        </div>

        <div className={s.onboardingAdvanced}>
          <button
            type="button"
            aria-expanded={authorityPanelOpen}
            onClick={() => setAuthorityPanelOpen((prev) => !prev)}
            className="flex w-full flex-wrap items-center justify-between gap-2 text-left text-xs font-semibold text-slate-800 dark:text-slate-100"
          >
            <span className="inline-flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 shrink-0 text-[#3B5BDB] dark:text-[#7E96FF]" aria-hidden />
              <span>Authority Interview, Brand Vault &amp; Human Edge (+E-E-A-T Boost)</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                className={
                  preFlight.humanBacked
                    ? "rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300"
                    : "rounded-full border border-slate-300/80 bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
                }
              >
                {preFlight.humanBacked
                  ? `Human-Backed Draft · Est. Authority ${preFlight.score}/100`
                  : `Standard AI Draft · Est. Authority ~${preFlight.score}/100`}
              </span>
              {authorityPanelOpen ? (
                <ChevronUp className="w-4 h-4 shrink-0 text-slate-400" aria-hidden />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0 text-slate-400" aria-hidden />
              )}
            </span>
          </button>

          {authorityPanelOpen && (
          <div className="mt-3 grid gap-3">
            {activeAuthorProfile?.authorName || activeAuthorProfile?.experienceAngle ? (
              <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/5 px-3 py-2 text-xs text-slate-700 dark:text-slate-200">
                <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                  Author Profile Active:
                </span>{" "}
                {[activeAuthorProfile.authorName, activeAuthorProfile.authorRole]
                  .filter(Boolean)
                  .join(" — ")}
                {activeAuthorProfile.experienceAngle
                  ? ` · ${activeAuthorProfile.experienceAngle}`
                  : ""}
              </div>
            ) : null}

            <AuthorityInterviewPanel
              keyword={project.keywordCluster.primaryKeyword}
              topic={project.rawUserBriefOrSourceText}
              language={w.language}
              studioWorkspaceSite={studioWorkspaceSite}
              humanEdge={w.humanEdge}
              maxAttachments={liveQuota.policy.limits.articleContextAttachmentsMax || 5}
              onUpdateHumanEdge={updateHumanEdge}
            />

            <div>
              <label className={s.label} htmlFor="onboarding-human-take">
                Your Instructions, First-Hand Insights, or Custom Directives (optional · any language)
              </label>
              <textarea
                id="onboarding-human-take"
                rows={3}
                className={s.area}
                value={w.humanEdge?.personalTake || ""}
                onChange={(e) =>
                  updateHumanEdge((prev) => ({
                    ...prev,
                    personalTake: e.target.value,
                  }))
                }
                placeholder="Write naturally in English, Hindi, Urdu, or any language — e.g., 'Make 4 sections with a contrarian hook, analyze ahrefs.com as a competitor, and include my lesson from testing 12 client sites.'"
              />
            </div>
            <div>
              <label className={s.label} htmlFor="onboarding-human-proof">
                Original Proof, Metric, or Real Example (optional)
              </label>
              <input
                id="onboarding-human-proof"
                type="text"
                className={s.input}
                value={w.humanEdge?.realProofNote || ""}
                onChange={(e) =>
                  updateHumanEdge((prev) => ({
                    ...prev,
                    realProofNote: e.target.value,
                  }))
                }
                placeholder="e.g. Cut bounce rate 28% across 12 client pages, or quote from our Q3 test"
              />
            </div>
          </div>
          )}
        </div>

        <details className={s.onboardingAdvanced}>
          <summary>
            <SlidersHorizontal
              className="w-3.5 h-3.5 inline mr-1.5"
              aria-hidden
            />
            Advanced Overrides: Target Length, Editorial Tone{studioWorkspaceSite ? "" : ", Website URL"}, Audience &amp; Competitors
          </summary>
          <div className={s.onboardingAdvancedGrid}>
            <div>
              <label className={s.label} htmlFor="onboarding-words">
                Target Length (default: Auto)
              </label>
              <select
                id="onboarding-words"
                className={s.input}
                value={
                  w.lengthMode === "custom"
                    ? String(Math.min(w.targetWords, maxPlanWords))
                    : "auto"
                }
                onChange={(e) => {
                  if (e.target.value === "auto") {
                    onPatchWorkspace({ lengthMode: "auto" });
                  } else {
                    const nextWords = Math.min(
                      Number(e.target.value) || 1200,
                      maxPlanWords,
                    );
                    onPatchWorkspace({
                      lengthMode: "custom",
                      targetWords: nextWords,
                    });
                  }
                }}
              >
                <option value="auto">
                  Auto ({liveQuota.policy.label}: up to {maxPlanWords.toLocaleString()} words · {maxPlanSections} sections)
                </option>
                <option value="1000">Compact (~1,000 words)</option>
                <option value="1200">Focused (~1,200 words)</option>
                <option value="1800" disabled={maxPlanWords < 1800}>
                  Standard (~1,800 words){maxPlanWords < 1800 ? " · Starter+" : ""}
                </option>
                <option value="2600" disabled={maxPlanWords < 2600}>
                  Deep guide (~2,600 words){maxPlanWords < 2600 ? " · Pro+" : ""}
                </option>
                <option value="3500" disabled={maxPlanWords < 3500}>
                  Pillar guide (~3,500 words){maxPlanWords < 3500 ? " · Pro+" : ""}
                </option>
                <option value="4500" disabled={maxPlanWords < 4500}>
                  Comprehensive pillar (~4,500 words){maxPlanWords < 4500 ? " · Agency" : ""}
                </option>
              </select>
            </div>

            <div>
              <label className={s.label} htmlFor="onboarding-tone">
                Editorial Tone (default: Auto)
              </label>
              <select
                id="onboarding-tone"
                className={s.input}
                value={
                  w.toneMode === "custom"
                    ? project.keywordCluster.toneOfVoice
                    : "auto"
                }
                onChange={(e) => {
                  if (e.target.value === "auto") {
                    onPatchWorkspace({ toneMode: "auto" });
                  } else {
                    onPatchWorkspace({ toneMode: "custom" });
                    onPatchProject({
                      keywordCluster: {
                        ...project.keywordCluster,
                        toneOfVoice: e.target
                          .value as Project["keywordCluster"]["toneOfVoice"],
                      },
                    });
                  }
                }}
              >
                <option value="auto">
                  Auto (Matched to niche, intent &amp; brand voice)
                </option>
                <option value="Authoritative & Human">Authoritative &amp; Human</option>
                <option value="Conversational First-Person">
                  Conversational First-Person
                </option>
                <option value="Technical & Data-Driven">
                  Technical &amp; Data-Driven
                </option>
                <option value="Executive B2B">Executive B2B</option>
              </select>
            </div>

            {!studioWorkspaceSite && <div>
              <label className={s.label} htmlFor="onboarding-website">
                External Website URL (optional — samples voice &amp; links)
              </label>
              <input
                id="onboarding-website"
                type="text"
                className={s.input}
                value={project.brandSiteUrl}
                onChange={(e) => onPatchProject({ brandSiteUrl: e.target.value })}
                placeholder="https://yoursite.com"
              />
            </div>}

            <div>
              <label className={s.label} htmlFor="onboarding-audience">
                Target Audience
              </label>
              <input
                id="onboarding-audience"
                className={s.input}
                value={project.keywordCluster.targetAudience}
                onChange={(e) =>
                  onPatchProject({
                    keywordCluster: {
                      ...project.keywordCluster,
                      targetAudience: e.target.value,
                    },
                  })
                }
                placeholder="Founders, practitioners, beginners..."
              />
            </div>

            <div>
              <label className={s.label} htmlFor="onboarding-must-terms">
                Must-Include Terms (comma separated)
              </label>
              <input
                id="onboarding-must-terms"
                className={s.input}
                value={(project.keywordCluster.mustIncludeTerms ?? []).join(", ")}
                onChange={(e) =>
                  onPatchProject({
                    keywordCluster: {
                      ...project.keywordCluster,
                      mustIncludeTerms: e.target.value
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean),
                    },
                  })
                }
                placeholder="term one, term two, term three"
              />
            </div>

            <div>
              <label className={s.label} htmlFor="onboarding-competitors">
                Competitor Websites (comma separated)
              </label>
              <input
                id="onboarding-competitors"
                className={s.input}
                value={competitorText}
                onChange={(e) => {
                  const nextText = e.target.value;
                  setCompetitorText(nextText);
                  const parsed = nextText
                    .split(/[,;\n]+/)
                    .map((item) => item.trim())
                    .filter(Boolean)
                    .slice(0, 15);
                  onPatchWorkspace({ competitorDomains: parsed });
                }}
                placeholder="e.g. ahrefs.com, semrush.com"
              />
            </div>

            {!studioWorkspaceSite && <div>
              <label className={s.label} htmlFor="onboarding-brand">
                Brand Name (optional)
              </label>
              <input
                id="onboarding-brand"
                className={s.input}
                value={w.brand.name}
                onChange={(e) =>
                  onPatchWorkspace({ brand: { ...w.brand, name: e.target.value } })
                }
                placeholder="Neutral editorial author if blank"
              />
            </div>}

            <div>
              <label className={s.label} htmlFor="onboarding-voice-notes">
                Custom Brand Voice Notes (optional)
              </label>
              <input
                id="onboarding-voice-notes"
                className={s.input}
                value={w.brandVoiceOverride?.voiceSummary || ""}
                onChange={(e) => {
                  const nextVal = e.target.value;
                  onPatchWorkspace({
                    brandVoiceOverride: {
                      ...(w.brandVoiceOverride || {}),
                      voiceSummary: nextVal,
                    },
                  });
                }}
                placeholder="e.g. Concise, practitioner-first, zero buzzwords"
              />
            </div>

            <div>
              <label className={s.label} htmlFor="onboarding-color">
                Visual Accent Palette
              </label>
              <select
                id="onboarding-color"
                className={s.input}
                value={w.brand.color}
                onChange={(e) =>
                  onPatchWorkspace({ brand: { ...w.brand, color: e.target.value } })
                }
              >
                <option value="#5271FF">Royal Indigo</option>
                <option value="#10B981">Emerald Data</option>
                <option value="#F59E0B">Warm Editorial Amber</option>
                <option value="#F43F5E">Vibrant Rose</option>
                <option value="#475569">Executive Slate</option>
              </select>
            </div>
          </div>
        </details>

        <div className={s.onboardingActions}>
          <button
            type="button"
            className={`${s.btn} ${s.primary}`}
            disabled={!canLaunch || scheduling}
            onClick={() => {
              if (!checkArticleQuotaUpfront()) return;
              if (actionInFlightRef.current) return;
              const release = tryAcquireStudioActionLock(`writer-launch:${project.projectId}`, 10_000);
              if (!release) return;
              actionInFlightRef.current = true;
              try {
                ensureBriefBeforeLaunch(onGenerateAll);
              } finally {
                window.setTimeout(() => {
                  actionInFlightRef.current = false;
                  release();
                }, 1200);
              }
            }}
          >
            <Sparkles className="w-4 h-4" aria-hidden />
            Generate Full Article
            <ArrowRight className="w-4 h-4" aria-hidden />
          </button>

          <button
            type="button"
            className={s.btn}
            disabled={!canLaunch || scheduling}
            onClick={() => {
              if (!checkArticleQuotaUpfront()) return;
              if (actionInFlightRef.current) return;
              const release = tryAcquireStudioActionLock(`writer-outline:${project.projectId}`, 10_000);
              if (!release) return;
              actionInFlightRef.current = true;
              try {
                ensureBriefBeforeLaunch(onPlanFirst);
              } finally {
                window.setTimeout(() => {
                  actionInFlightRef.current = false;
                  release();
                }, 1200);
              }
            }}
          >
            Build Outline First
          </button>

          {onSchedule && (
            <button
              type="button"
              className={s.btn}
              disabled={!canLaunch || scheduling}
              aria-expanded={scheduleOpen}
              onClick={() => setScheduleOpen((open) => !open)}
            >
              <CalendarClock className="w-3.5 h-3.5" aria-hidden />
              Schedule
            </button>
          )}

          <button
            type="button"
            className={s.onboardingSkipBtn}
            disabled={busy}
            onClick={() => {
              if (!w.brand.name && !project.brandSiteUrl) {
                patchWorkspace(project, {});
              }
              onOpenStudioManually();
            }}
          >
            <PenLine className="w-3.5 h-3.5" aria-hidden /> Open Blank Editor
          </button>
        </div>

        {onSchedule && scheduleOpen && (
          <div className="mt-3 rounded-xl border border-slate-200/90 bg-slate-50/80 p-3.5 text-xs dark:border-white/10 dark:bg-white/[0.03]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-slate-900 dark:text-white">
                Schedule Background Generation ({getTimeZoneDisplayLabel(clientTimeZone)})
              </p>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Lands in Pre-Publish QA for review
              </span>
            </div>
            {clock.clockDriftDetected && (
              <p className="mt-1.5 text-[11px] text-amber-700 dark:text-amber-300">
                Your device clock differs from network time — slots are anchored to your live location clock.
              </p>
            )}
            <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
              <input
                type="date"
                aria-label="Scheduled date"
                min={earliestSlot.dateKey}
                className={s.input}
                value={scheduleDate}
                onChange={(e) => {
                  const next = e.target.value;
                  setScheduleDate(!next || next < earliestSlot.dateKey ? earliestSlot.dateKey : next);
                }}
              />
              <select
                aria-label="Scheduled time"
                className={s.input}
                value={scheduleTime}
                onChange={(e) => setScheduleTime(e.target.value)}
              >
                {validTimeOptions.length === 0 ? (
                  <option value="" disabled>
                    No available slots on this date
                  </option>
                ) : (
                  validTimeOptions.map((opt) => (
                    <option key={opt.value} value={opt.value} disabled={Boolean(opt.booked)}>
                      {opt.label}
                    </option>
                  ))
                )}
              </select>
              <button
                type="button"
                className={`${s.btn} ${s.primary}`}
                disabled={!canLaunch || scheduling || !scheduleDate || availableTimeOptions.length === 0}
                onClick={() => {
                  if (actionInFlightRef.current || scheduling) return;
                  const release = tryAcquireStudioActionLock(`writer-schedule:${project.projectId}`, 20_000);
                  if (!release) return;
                  actionInFlightRef.current = true;
                  setScheduling(true);
                  ensureBriefBeforeLaunch(async () => {
                    try {
                      const effectiveDate =
                        scheduleDate < earliestSlot.dateKey ? earliestSlot.dateKey : scheduleDate;
                      const effectiveTime = availableTimeOptions.some((o) => o.value === scheduleTime)
                        ? scheduleTime
                        : availableTimeOptions[0]?.value || earliestSlot.timeStr;
                      const iso = zonedLocalDateTimeToUtcIso(
                        effectiveDate,
                        effectiveTime,
                        clientTimeZone,
                      );
                      const result = await onSchedule(iso, effectiveDate, clientTimeZone);
                      if (result !== false) {
                        setScheduleOpen(false);
                      }
                    } finally {
                      actionInFlightRef.current = false;
                      setScheduling(false);
                      release();
                    }
                  });
                }}
              >
                <CalendarClock className="w-3.5 h-3.5" aria-hidden />
                {scheduling ? "Scheduling..." : "Confirm Schedule"}
              </button>
            </div>
            {availableTimeOptions.length === 0 && (
              <p className="mt-2 text-[11px] text-amber-700 dark:text-amber-300">
                All remaining 15-minute slots on this date are booked. Choose another date.
              </p>
            )}
          </div>
        )}
      </div>
      <QuotaUpgradeModal
        open={Boolean(quotaUpgradeReason)}
        reason={quotaUpgradeReason || ""}
        onClose={() => setQuotaUpgradeReason(null)}
      />
    </section>
  );
}
