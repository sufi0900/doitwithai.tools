"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, Check, KeyRound, ShieldCheck, X } from "lucide-react";
import {
  getActiveByokCredentials,
  loadByokSettings,
  PROVIDER_META,
  saveByokSettings,
  type ByokProvider,
  type ByokSettings,
} from "./starter-pack-byok";

declare global {
  interface Window {
    __STARTER_PACK_META__?: {
      packName: string;
      version: string;
      author: string;
      toolsLibraryUrl: string;
      studioUrl: string;
      toolMode: "byok" | "instant";
      categoryLabel: string;
    };
  }
}

interface ToolLandingHeroProps {
  slug?: string;
  title?: string;
  description?: string;
  categoryLabel?: string;
  children?: React.ReactNode;
  [key: string]: unknown;
}

export default function StarterPackToolHero({
  title,
  description,
  categoryLabel,
  children,
}: ToolLandingHeroProps) {
  const meta =
    typeof window !== "undefined" ? window.__STARTER_PACK_META__ : undefined;
  const isInstant = meta?.toolMode === "instant";
  const [modalOpen, setModalOpen] = useState(false);
  const [settings, setSettings] = useState<ByokSettings>(() => loadByokSettings());
  const [hasKey, setHasKey] = useState<boolean>(() => Boolean(getActiveByokCredentials()));
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const sync = () => {
      setSettings(loadByokSettings());
      setHasKey(Boolean(getActiveByokCredentials()));
    };
    const onOpen = () => {
      sync();
      setModalOpen(true);
    };
    window.addEventListener("starter-pack-byok-changed", sync);
    window.addEventListener("starter-pack-open-byok", onOpen);
    return () => {
      window.removeEventListener("starter-pack-byok-changed", sync);
      window.removeEventListener("starter-pack-open-byok", onOpen);
    };
  }, []);

  const activeProviderMeta = PROVIDER_META[settings.provider];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveByokSettings(settings);
    setHasKey(Boolean(getActiveByokCredentials()));
    setSavedNotice(true);
    window.setTimeout(() => {
      setSavedNotice(false);
      setModalOpen(false);
    }, 650);
  };

  return (
    <div className="min-h-screen bg-[#0b1220] text-slate-100">
      {/* Compact Offline App Topbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b1220]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <a
              href="../../index.html"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-white/20 hover:bg-white/[0.08]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              <span>All 25 Tools</span>
            </a>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-sm font-bold tracking-tight text-white sm:text-base">
                  {title || "Offline SEO Tool"}
                </h1>
                {categoryLabel || meta?.categoryLabel ? (
                  <span className="hidden rounded-full border border-indigo-400/25 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-300 sm:inline-block">
                    {meta?.categoryLabel || categoryLabel}
                  </span>
                ) : null}
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                    isInstant
                      ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-300"
                      : "border-sky-400/25 bg-sky-500/10 text-sky-300"
                  }`}
                >
                  {isInstant ? "Instant · Zero-API" : "BYOK AI"}
                </span>
              </div>
              {description ? (
                <p className="mt-0.5 hidden max-w-2xl truncate text-[11px] text-slate-400 lg:block">
                  {description}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                hasKey
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                  : "border-indigo-400/40 bg-indigo-600 text-white hover:bg-indigo-500"
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden />
              <span>{hasKey ? `API Key: ${PROVIDER_META[settings.provider].label}` : "Set API Key (BYOK)"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* 100% Exact Production Tool Workspace */}
      <main className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-7">
        <div className="rounded-2xl border border-white/10 bg-[#0f172a]/70 shadow-xl">
          {children}
        </div>
      </main>

      {/* BYOK API Key Settings Modal */}
      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="BYOK API Key Settings"
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-[#0e1422] text-slate-100 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <h2 className="text-sm font-bold text-white">
                  Local AI API Keys (BYOK)
                </h2>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Stored privately in your browser&apos;s localStorage. Sent directly from your browser to your chosen provider.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Active AI Provider
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(["gemini", "groq", "openai", "openrouter"] as ByokProvider[]).map(
                    (prov) => {
                      const active = settings.provider === prov;
                      const configured = (settings.apiKeys[prov] || "").trim().length >= 10;
                      return (
                        <button
                          key={prov}
                          type="button"
                          onClick={() =>
                            setSettings((s) => ({ ...s, provider: prov }))
                          }
                          className={`rounded-lg border px-2.5 py-2 text-left text-xs font-semibold transition ${
                            active
                              ? "border-indigo-400 bg-indigo-500/15 text-white"
                              : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="truncate">{PROVIDER_META[prov].label.replace("Google ", "")}</span>
                            {configured ? (
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                            ) : null}
                          </div>
                        </button>
                      );
                    },
                  )}
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  {activeProviderMeta.note}{" "}
                  <a
                    href={activeProviderMeta.keyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-indigo-400 hover:underline"
                  >
                    {activeProviderMeta.keyUrlLabel}
                  </a>
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {activeProviderMeta.label} API Key
                </label>
                <input
                  type="password"
                  autoComplete="off"
                  value={settings.apiKeys[settings.provider] || ""}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      apiKeys: {
                        ...s.apiKeys,
                        [s.provider]: e.target.value,
                      },
                    }))
                  }
                  placeholder={activeProviderMeta.placeholder}
                  className="w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Model ID (Optional)
                </label>
                <input
                  type="text"
                  value={settings.models[settings.provider] || activeProviderMeta.defaultModel}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      models: {
                        ...s.models,
                        [s.provider]: e.target.value,
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2 font-mono text-xs text-white outline-none focus:border-indigo-400"
                />
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-4">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  100% client-side · never sent to us
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                  >
                    {savedNotice ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Saved
                      </>
                    ) : (
                      "Save Key"
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
