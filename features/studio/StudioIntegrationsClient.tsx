"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import {
  StudioPageCanvas,
  StudioPageHeader,
  StudioWebsiteRequiredGate,
} from "./ui";
import { StudioSiteIntegrationsPanel } from "./ui/StudioSiteIntegrationsPanel";
import { loadStudioState, subscribeStudioState } from "@/lib/studio/store";
import type { StudioWorkspaceState } from "@/lib/studio/types";

export default function StudioIntegrationsClient() {
  const searchParams = useSearchParams();
  const [studio, setStudio] = useState<StudioWorkspaceState>(loadStudioState);

  useEffect(() => {
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;

  const gscStatus = searchParams?.get("gsc") || "";
  const gscDetail = searchParams?.get("gsc_detail") || "";
  const socialStatus = searchParams?.get("social") || "";
  const socialProvider = searchParams?.get("social_provider") || "";
  const socialDetail = searchParams?.get("social_detail") || "";

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title="Website & Social Integrations"
        subtitle="Connect WordPress, Google Search Console, and your direct social publishing channels (Facebook, Instagram, Threads, YouTube Shorts, TikTok, LinkedIn, Pinterest & Bluesky)."
      />

      {socialStatus === "connected" && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 size={15} className="shrink-0" />
          <span>
            Connected{" "}
            <strong className="capitalize">{socialProvider || "social channel"}</strong>
            {socialDetail ? ` — ${socialDetail}` : ""}. You can now publish directly from Social Studio.
          </span>
        </div>
      )}

      {socialStatus === "error" && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>
            {socialDetail === "PLAN_UPGRADE_REQUIRED"
              ? "Direct video publishing (YouTube Shorts & TikTok) requires a Pro or Agency plan."
              : socialDetail === "CHANNEL_LIMIT_REACHED" || socialDetail === "plan_limit_reached"
                ? "You have reached your current plan's connected social channel limit. Disconnect an older channel or upgrade your plan."
                : (
                    <>
                      Could not complete{" "}
                      <strong className="capitalize">{socialProvider || "social"}</strong> connection
                      {socialDetail ? ` (${socialDetail.replace(/_/g, " ")})` : ""}. Please retry.
                    </>
                  )}
          </span>
        </div>
      )}

      {gscStatus === "connected" && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 size={15} className="shrink-0" />
          <span>
            Google Search Console connected and verified for this website.
          </span>
        </div>
      )}

      {gscStatus === "domain_mismatch" && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>
            No verified Google Search Console property matching{" "}
            <strong>{gscDetail || activeSite?.url || "this website"}</strong>{" "}
            was found in that Google account. Sign in with the Google account that owns this domain, or verify it in Search Console first.
          </span>
        </div>
      )}

      {gscStatus === "error" && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>
            Google Search Console connection could not be completed
            {gscDetail ? ` (${gscDetail})` : ""}. Please retry.
          </span>
        </div>
      )}

      <StudioWebsiteRequiredGate
        featureName="Website Integrations"
        description="WordPress 1-Click Publish and Google Search Console require a connected website domain."
        activeSite={activeSite}
        sites={studio.sites}
        currentSectionPath="/studio/integrations"
      >
        {activeSite && (
          <StudioSiteIntegrationsPanel
            siteId={activeSite.id}
            siteName={activeSite.name}
            siteUrl={activeSite.url}
            returnTo="/studio/integrations"
          />
        )}
      </StudioWebsiteRequiredGate>
    </StudioPageCanvas>
  );
}
