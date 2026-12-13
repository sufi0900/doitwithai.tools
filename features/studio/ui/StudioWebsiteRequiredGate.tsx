"use client";

import React, { type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Globe, Lock, Sparkles } from "lucide-react";
import { STUDIO_TOKENS } from "./StudioPrimitives";
import { hasConnectedWebsite } from "@/lib/studio/site-scope";
import { useStudioSiteNavigation } from "../site-navigation";
import type { ConnectedStudioSite } from "@/lib/studio/types";

export interface StudioWebsiteRequiredGateProps {
  featureName: string;
  description: string;
  activeSite: ConnectedStudioSite | null;
  sites: readonly ConnectedStudioSite[];
  currentSectionPath: string;
  children: ReactNode;
}

/**
 * Visible-but-locked gate for website-only Studio workbenches (On-Page, Technical, Off-Page SEO).
 * Keeps the full Studio layout visible so Brand Profile users can see what unlocks once they
 * attach a website domain, while disabling all interactive audit actions.
 */
export function StudioWebsiteRequiredGate({
  featureName,
  description,
  activeSite,
  sites,
  currentSectionPath,
  children,
}: StudioWebsiteRequiredGateProps) {
  const switchWebsite = useStudioSiteNavigation();
  const firstWebsite = sites.find((s) => hasConnectedWebsite(s)) || null;

  if (activeSite && hasConnectedWebsite(activeSite)) {
    return <>{children}</>;
  }

  return (
    <div className="space-y-4">
      <div
        role="status"
        className="flex flex-col gap-4 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-5 dark:border-amber-400/25 dark:bg-amber-950/25 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300">
            <Lock size={18} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {featureName} requires a connected website
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-200">
                <Sparkles size={10} aria-hidden="true" />
                Custom Workspace Mode
              </span>
            </div>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {description}{" "}
              {activeSite ? (
                <>
                  Your current workspace <strong>{activeSite.name}</strong> has no website URL attached yet, so audit actions below are preview-only and disabled.
                </>
              ) : (
                <>Connect a website domain to run live crawls and audits.</>
              )}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {firstWebsite && (
            <button
              type="button"
              onClick={() => switchWebsite(firstWebsite.id, currentSectionPath)}
              className={STUDIO_TOKENS.secondaryBtn}
            >
              <Globe size={13} />
              <span>Switch to {firstWebsite.name}</span>
            </button>
          )}
          <Link
            href={activeSite ? "/studio/overview?attachWebsite=1" : "/studio/onboarding"}
            className={STUDIO_TOKENS.primaryBtn}
          >
            <span>{activeSite ? "Connect Website to Unlock" : "Connect a Website"}</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl">
        <div
          aria-disabled="true"
          className="pointer-events-none select-none opacity-45 grayscale-[25%]"
          // Prevent keyboard focus on disabled preview controls
          {...({ inert: "" } as Record<string, string>)}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
