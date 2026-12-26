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
      backLabel?: string;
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
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      {/* Minimal Linear/Vercel-style App Topbar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#09090b]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <a
              href="../../index.html"
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#111114] px-2.5 text-xs font-medium text-zinc-300 transition hover:border-white/[0.16] hover:bg-[#17171c] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              <span className="hidden sm:inline">{meta?.backLabel || "All 25 Tools"}</span>
              <span className="sm:hidden">Hub</span>
            </a>
            <span className="h-4 w-px shrink-0 bg-white/[0.08]" aria-hidden />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-sm font-semibold tracking-tight text-zinc-50">
                  {title || "Local SEO Tool"}
                </h1>
                {categoryLabel || meta?.categoryLabel ? (
                  <span className="hidden rounded border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 text-[10.5px] font-medium text-zinc-400 md:inline-block">
                    {meta?.categoryLabel || categoryLabel}
                  </span>
                ) : null}
                <span className="hidden items-center gap-1.5 rounded border border-white/[0.08] bg-white/[0.02] px-1.5 py-0.5 text-[10.5px] font-medium text-zinc-300 sm:inline-flex">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isInstant ? "bg-emerald-500" : "bg-sky-400"
                    }`}
                  />
                  {isInstant ? "Instant" : "BYOK AI"}
                </span>
              </div>
              {description ? (
                <p className="hidden max-w-2xl truncate text-[11px] text-zinc-500 lg:block">
                  {description}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex h-8 items-center gap-2 rounded-md border border-white/[0.08] bg-[#111114] px-3 text-xs font-medium text-zinc-200 transition hover:border-white/[0.16] hover:bg-[#17171c] hover:text-white"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  hasKey ? "bg-emerald-500" : "bg-amber-400"
                }`}
              />
              <KeyRound className="h-3.5 w-3.5 text-zinc-400" aria-hidden />
              <span>
                {hasKey
                  ? PROVIDER_META[settings.provider].label.replace("Google ", "")
                  : "API Keys"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* 100% Exact Production Tool Workspace */}
      <main className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-6">
        <div className="rounded-xl border border-white/[0.08] bg-[#0f0f12]">
          {children}
        </div>
      </main>

      {/* BYOK API Key Settings Modal */}
      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="BYOK API Key Settings"
            className="w-full max-w-lg overflow-hidden rounded-xl border border-white/[0.14] bg-[#111114] text-zinc-100 shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-white/[0.08] px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-zinc-50">
                  API Keys (BYOK)
                </h2>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Stored privately in browser localStorage and sent directly to your chosen provider.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                  Active Provider
                </label>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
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
                          className={`rounded-md border px-2.5 py-2 text-center text-xs font-medium transition ${
                            active
                              ? "border-white/[0.28] bg-[#1c1c22] text-white"
                              : "border-white/[0.08] bg-[#09090b] text-zinc-400 hover:border-white/[0.16] hover:text-zinc-200"
                          }`}
                        >
                          <div className="flex items-center justify-center gap-1.5">
                            {configured ? (
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                            ) : null}
                            <span className="truncate">{PROVIDER_META[prov].label.replace("Google ", "")}</span>
                          </div>
                        </button>
                      );
                    },
                  )}
                </div>
                <p className="mt-2 text-[11px] text-zinc-400">
                  {activeProviderMeta.note}{" "}
                  <a
                    href={activeProviderMeta.keyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-zinc-200 underline underline-offset-2 hover:text-white"
                  >
                    {activeProviderMeta.keyUrlLabel}
                  </a>
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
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
                  className="h-9 w-full rounded-md border border-white/[0.08] bg-[#09090b] px-3 text-xs text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-white/[0.28]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                  Model ID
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
                  className="h-9 w-full rounded-md border border-white/[0.08] bg-[#09090b] px-3 font-mono text-xs text-zinc-100 outline-none focus:border-white/[0.28]"
                />
              </div>

              <div className="flex items-center justify-between border-t border-white/[0.08] pt-4">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                  Client-side only · never sent to us
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="h-8 rounded-md border border-white/[0.08] bg-[#09090b] px-3 text-xs font-medium text-zinc-300 transition hover:border-white/[0.16] hover:text-white"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="inline-flex h-8 items-center gap-1.5 rounded-md bg-zinc-50 px-3.5 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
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
