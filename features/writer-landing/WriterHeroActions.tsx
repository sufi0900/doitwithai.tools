"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Globe, Plus, Sparkles } from "lucide-react";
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
          // Ignore storage restrictions
        }
        if (session?.signIn) {
          session.signIn(targetUrl);
          return;
        }
        window.location.assign(`/studio/onboarding?${new URLSearchParams({ topic: cleaned }).toString()}`);
        return;
      }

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
      <div className={styles.shineShell}>
        <form
          action="/studio/writer"
          method="get"
          className={styles.intakeCard}
          onSubmit={handleSubmit}
        >
          <div className={styles.intakeHeader}>
            <label htmlFor="writer-topic" className={styles.intakeLabel}>
              Enter your target keyword or article topic
            </label>

            {isSignedIn && sites.length > 0 && (
              <div ref={pickerRef} className="relative">
                <button
                  type="button"
                  onClick={() => setPickerOpen((open) => !open)}
                  aria-expanded={pickerOpen}
                  aria-haspopup="listbox"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11.5px] font-semibold text-slate-700 transition hover:border-[#5271FF]/50 hover:bg-[#5271FF]/10 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-[#5271FF]/50 dark:hover:text-[#93B4FF]"
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      activeSite ? "bg-emerald-500" : "bg-[#5271FF]"
                    }`}
                  />
                  <span className="max-w-[175px] truncate">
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
                    className="absolute right-0 z-30 mt-2 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xl shadow-slate-900/15 dark:border-slate-700 dark:bg-[#111827] dark:shadow-black/70"
                  >
                    <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                      Target website ({sites.length} connected)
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
                                ? "bg-[#5271FF]/12 text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-white"
                                : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <Globe className="h-3.5 w-3.5 shrink-0 text-[#5271FF] dark:text-[#93B4FF]" />
                              <span className="min-w-0">
                                <span className="block truncate font-semibold">{site.name}</span>
                                <span className="block truncate text-[10.5px] text-slate-500 dark:text-slate-400">
                                  {studioSiteDomain(site)}
                                </span>
                              </span>
                            </span>
                            {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />}
                          </button>
                        );
                      })}
                    </div>

                    <div className="my-1.5 border-t border-slate-200 dark:border-slate-800" />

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
                          ? "bg-[#5271FF]/12 text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-white"
                          : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" />
                        <span className="font-medium">Quick Article (No Website)</span>
                      </span>
                      {selectedSiteId === QUICK_ARTICLE_ID && (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      )}
                    </button>

                    <Link
                      href="/studio/onboarding"
                      prefetch={false}
                      className="mt-0.5 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#4A6CF7] transition hover:bg-[#5271FF]/10 dark:text-[#93B4FF]"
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
              placeholder="e.g. How to write meta descriptions that lift CTR in 2026"
              required
            />
            <button type="submit" disabled={submitting} className={styles.primary}>
              {submitting ? "Opening Studio..." : "Start Writing"}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>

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
            <button type="button" onClick={() => session?.signIn?.("/studio/writer")}>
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
