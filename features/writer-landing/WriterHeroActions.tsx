"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Globe, Lock, Plus, Sparkles } from "lucide-react";
import { useWorkspace } from "@/features/tools-workspace/WorkspaceProvider";
import { browserAccounts } from "@/features/tools-workspace/supabase";
import {
  loadStudioState,
  rememberActiveStudioSite,
  saveStudioStateOptimistic,
  subscribeStudioState,
} from "@/lib/studio/store";
import { studioSiteDomain } from "@/lib/studio/site-scope";
import type { ConnectedStudioSite } from "@/lib/studio/types";
import { standaloneTopic, standaloneTopicLimit } from "@/features/writer-workspace/standalone";
import styles from "./writer-landing.module.css";

const QUICK_STARTER_TOPICS = [
  "How to write an SEO content brief",
  "B2B SaaS onboarding checklist",
  "Local SEO guide for service businesses",
];

const QUICK_ARTICLE_ID = "__quick_article__";
const PENDING_TOPIC_KEY = "doitwithai_pending_writer_topic";

export default function WriterHeroActions() {
  const session = useWorkspace();
  const isSignedIn = Boolean(session?.user && !session.user.is_anonymous);

  const [topic, setTopic] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sites, setSites] = useState<ConnectedStudioSite[]>([]);
  const [selectedSiteId, setSelectedSiteId] = useState<string>(QUICK_ARTICLE_ID);
  const [pickerOpen, setPickerOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  // Sync connected Studio sites for signed-in users
  useEffect(() => {
    if (!isSignedIn) {
      setSites([]);
      setSelectedSiteId(QUICK_ARTICLE_ID);
      return;
    }

    const syncSites = () => {
      const state = loadStudioState();
      const connected = state.sites ?? [];
      setSites(connected);
      setSelectedSiteId((prev) => {
        if (prev === QUICK_ARTICLE_ID && connected.length > 0) {
          const preferred =
            connected.find((site) => site.id === state.activeSiteId) ?? connected[0];
          return preferred?.id ?? QUICK_ARTICLE_ID;
        }
        if (prev !== QUICK_ARTICLE_ID && !connected.some((site) => site.id === prev)) {
          return connected[0]?.id ?? QUICK_ARTICLE_ID;
        }
        return prev;
      });
    };

    syncSites();
    return subscribeStudioState(syncSites);
  }, [isSignedIn]);

  // Close site picker on outside click or Escape
  useEffect(() => {
    if (!pickerOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!pickerRef.current?.contains(event.target as Node)) {
        setPickerOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPickerOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [pickerOpen]);

  const activeSite = sites.find((site) => site.id === selectedSiteId) ?? null;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = standaloneTopic(topic);
    if (cleaned.length < 3 || submitting) return;

    setSubmitting(true);
    try {
      let signedInNow = isSignedIn;
      if (!session?.authReady) {
        const client = await browserAccounts().catch(() => null);
        const account = await client?.auth.getSession().catch(() => null);
        const user = account?.data.session?.user;
        signedInNow = Boolean(user && !user.is_anonymous);
      }

      const targetParams = new URLSearchParams({ mode: "new", topic: cleaned });
      const targetUrl = `/studio/writer?${targetParams.toString()}`;

      if (!signedInNow) {
        try {
          window.sessionStorage.setItem(PENDING_TOPIC_KEY, cleaned);
        } catch {
          // Ignore storage quota / private-mode restrictions
        }
        if (session?.signIn) {
          session.signIn(targetUrl);
          return;
        }
        window.location.assign(`/studio/onboarding?${new URLSearchParams({ topic: cleaned }).toString()}`);
        return;
      }

      // Signed-in routing: lock selected connected website (or Quick Article) before launching Writer
      if (selectedSiteId === QUICK_ARTICLE_ID) {
        window.location.assign(`/studio/writer?${new URLSearchParams({ mode: "standalone", topic: cleaned }).toString()}`);
        return;
      }

      const currentState = loadStudioState();
      if (currentState.activeSiteId !== selectedSiteId) {
        rememberActiveStudioSite(selectedSiteId);
        saveStudioStateOptimistic({
          ...currentState,
          activeSiteId: selectedSiteId,
        });
      }
      window.location.assign(targetUrl);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.heroActions}>
      <form
        action="/studio/writer"
        method="get"
        className={styles.intakeCard}
        onSubmit={handleSubmit}
      >
        <div className={styles.intakeTopBar}>
          <label htmlFor="writer-topic" className={styles.intakeLabel}>
            Target keyword or article topic
          </label>

          {/* Smart Context Pill: Signed-out badge OR Signed-in Multi-Site Selector */}
          {!isSignedIn ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-200">
              <Lock className="h-3 w-3 text-indigo-300" aria-hidden="true" />
              Free Google sign-in saves your draft
            </span>
          ) : sites.length === 0 ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-200">
              <Sparkles className="h-3 w-3 text-emerald-300" aria-hidden="true" />
              Quick Article Mode · Ready
            </span>
          ) : (
            <div ref={pickerRef} className="relative">
              <button
                type="button"
                onClick={() => setPickerOpen((open) => !open)}
                aria-expanded={pickerOpen}
                aria-haspopup="listbox"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11.5px] font-semibold text-slate-100 transition hover:border-indigo-400/45 hover:bg-indigo-500/15"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    activeSite ? "bg-emerald-400" : "bg-indigo-400"
                  }`}
                />
                <span className="max-w-[180px] truncate">
                  {activeSite ? activeSite.name : "Quick Article (No Site)"}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                    pickerOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {pickerOpen && (
                <div
                  role="listbox"
                  aria-label="Choose target website for this article"
                  className="absolute right-0 z-30 mt-2 w-72 overflow-hidden rounded-xl border border-white/15 bg-[#0c1222] p-1.5 shadow-2xl shadow-black/70"
                >
                  <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                    Write for website ({sites.length} connected)
                  </p>
                  <div className="max-h-48 space-y-0.5 overflow-y-auto">
                    {sites.map((site) => {
                      const isSelected = site.id === selectedSiteId;
                      return (
                        <button
                          key={site.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setSelectedSiteId(site.id);
                            setPickerOpen(false);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                            isSelected
                              ? "bg-indigo-500/20 text-white"
                              : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <Globe className="h-3.5 w-3.5 shrink-0 text-indigo-300" />
                            <span className="min-w-0">
                              <span className="block truncate font-semibold">{site.name}</span>
                              <span className="block truncate text-[10.5px] text-slate-400">
                                {studioSiteDomain(site)}
                              </span>
                            </span>
                          </span>
                          {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="my-1.5 border-t border-white/10" />

                  <button
                    type="button"
                    role="option"
                    aria-selected={selectedSiteId === QUICK_ARTICLE_ID}
                    onClick={() => {
                      setSelectedSiteId(QUICK_ARTICLE_ID);
                      setPickerOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                      selectedSiteId === QUICK_ARTICLE_ID
                        ? "bg-indigo-500/20 text-white"
                        : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
                      <span className="font-medium">Quick Article (No Website)</span>
                    </span>
                    {selectedSiteId === QUICK_ARTICLE_ID && (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    )}
                  </button>

                  <Link
                    href="/studio/onboarding"
                    prefetch={false}
                    className="mt-0.5 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-indigo-300 transition hover:bg-indigo-500/15 hover:text-indigo-200"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Connect another website
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        <div className={styles.formRow}>
          <input
            id="writer-topic"
            name="topic"
            type="text"
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            minLength={3}
            maxLength={standaloneTopicLimit}
            placeholder="e.g. How to write an SEO content brief that ranks in 2026"
            required
          />
          <button type="submit" disabled={submitting} className={styles.primary}>
            {submitting
              ? "Launching Studio..."
              : isSignedIn
                ? "Start Writing"
                : "Sign In & Write Free"}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>

        <div className={styles.starterRow}>
          <span className={styles.starterLabel}>Try a topic:</span>
          {QUICK_STARTER_TOPICS.map((sample) => (
            <button
              key={sample}
              type="button"
              className={styles.starterChip}
              onClick={() => setTopic(sample)}
            >
              {sample}
            </button>
          ))}
        </div>
      </form>

      <div className={styles.heroLinks}>
        {isSignedIn ? (
          <>
            <Link href="/studio/writer" prefetch={false}>
              Open Content Writer Studio <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/studio/onboarding" prefetch={false}>
              Connect a website <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => session?.signIn?.("/studio/writer")}
            >
              Sign in with Google <ArrowRight size={14} aria-hidden="true" />
            </button>
            <Link href="/studio/onboarding" prefetch={false}>
              Connect your website <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
