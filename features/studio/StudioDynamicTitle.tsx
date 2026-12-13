"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  loadStudioArticleLibrary,
  subscribeStudioArticlesChanged,
} from "@/lib/studio/article-library";
import { loadStudioState, subscribeStudioState } from "@/lib/studio/store";

const BRAND_SUFFIX = "Do It With AI Studio";

const ROUTE_TITLES: Record<string, string> = {
  "/studio": "Workspace Hub",
  "/studio/overview": "Overview & Brand DNA",
  "/studio/keywords": "Keyword Research & Topic Clusters",
  "/studio/writer": "AI Content Writer",
  "/studio/social": "Social & Video Studio",
  "/studio/email": "Email Newsletter Studio",
  "/studio/on-page": "On-Page SEO Workbench",
  "/studio/technical": "Technical SEO & Core Web Vitals",
  "/studio/off-page": "Off-Page SEO & Backlinks",
  "/studio/planner": "Editorial Planner & Schedule",
  "/studio/vault": "Prompt Vault",
  "/studio/do-it-ai": "DoIt AI Strategist",
  "/studio/onboarding": "Connect Your Website",
  "/studio/usage": "Plan & Monthly Usage",
};

function cleanDomain(raw?: string | null): string {
  if (!raw) return "";
  try {
    const u = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    return u.hostname.replace(/^www\./i, "");
  } catch {
    return raw.replace(/^https?:\/\/(www\.)?/i, "").split("/")[0] || "";
  }
}

function cleanUrlLabel(raw?: string | null): string {
  if (!raw) return "";
  try {
    const u = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    const host = u.hostname.replace(/^www\./i, "");
    const path = u.pathname && u.pathname !== "/" ? u.pathname.replace(/\/$/, "") : "";
    const combined = `${host}${path}`;
    return combined.length > 48 ? `${combined.slice(0, 45)}...` : combined;
  } catch {
    return raw.slice(0, 48);
  }
}

function truncateLabel(text: string, max = 52): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return "";
  return cleaned.length > max ? `${cleaned.slice(0, max - 1)}…` : cleaned;
}

export default function StudioDynamicTitle() {
  const pathname = usePathname() || "/studio";
  const searchParams = useSearchParams();

  useEffect(() => {
    let cancelled = false;
    let runSeq = 0;

    const applyTitle = (
      normalizedPath: string,
      baseTitle: string,
      siteDomain: string,
      articleLabel: string,
      topic: string,
      keyword: string,
      channel: string,
      targetUrl: string,
    ) => {
      if (normalizedPath === "/studio/writer") {
        const subject = articleLabel || truncateLabel(topic || keyword);
        if (subject) {
          document.title = `${subject} — AI Content Writer | ${BRAND_SUFFIX}`;
          return;
        }
        document.title = siteDomain
          ? `AI Content Writer (${siteDomain}) | ${BRAND_SUFFIX}`
          : `AI Content Writer | ${BRAND_SUFFIX}`;
        return;
      }

      if (normalizedPath === "/studio/social") {
        const subject = articleLabel || truncateLabel(topic || keyword);
        if (subject && channel) {
          document.title = `${subject} (${channel}) — Social Studio | ${BRAND_SUFFIX}`;
          return;
        }
        if (subject) {
          document.title = `${subject} — Social & Video Studio | ${BRAND_SUFFIX}`;
          return;
        }
        if (channel) {
          document.title = `${channel} — Social & Video Studio | ${BRAND_SUFFIX}`;
          return;
        }
        document.title = siteDomain
          ? `Social & Video Studio (${siteDomain}) | ${BRAND_SUFFIX}`
          : `Social & Video Studio | ${BRAND_SUFFIX}`;
        return;
      }

      if (normalizedPath === "/studio/email") {
        const subject = articleLabel || truncateLabel(topic || keyword);
        if (subject) {
          document.title = `${subject} — Email Newsletter | ${BRAND_SUFFIX}`;
          return;
        }
        document.title = siteDomain
          ? `Email Newsletter Studio (${siteDomain}) | ${BRAND_SUFFIX}`
          : `Email Newsletter Studio | ${BRAND_SUFFIX}`;
        return;
      }

      if (
        normalizedPath === "/studio/on-page" ||
        normalizedPath === "/studio/technical" ||
        normalizedPath === "/studio/off-page"
      ) {
        const urlLabel = cleanUrlLabel(targetUrl);
        const kwLabel = truncateLabel(keyword, 40);
        const focus = urlLabel || kwLabel || siteDomain;
        document.title = focus
          ? `${focus} — ${baseTitle} | ${BRAND_SUFFIX}`
          : `${baseTitle} | ${BRAND_SUFFIX}`;
        return;
      }

      document.title =
        siteDomain &&
        normalizedPath !== "/studio" &&
        normalizedPath !== "/studio/onboarding" &&
        normalizedPath !== "/studio/usage"
          ? `${baseTitle} (${siteDomain}) | ${BRAND_SUFFIX}`
          : `${baseTitle} | ${BRAND_SUFFIX}`;
    };

    const updateTitle = () => {
      const currentRun = ++runSeq;
      const normalizedPath = pathname.replace(/\/$/, "") || "/studio";
      const baseTitle = ROUTE_TITLES[normalizedPath] || "Workspace";

      const articleId = (searchParams?.get("articleId") || "").trim();
      const topic = (searchParams?.get("topic") || "").trim();
      const keyword = (searchParams?.get("keyword") || "").trim();
      const channel = (searchParams?.get("channel") || "").trim();
      const targetUrl = (searchParams?.get("url") || "").trim();

      const studio = loadStudioState();
      const activeSite =
        studio.sites.find((s) => s.id === studio.activeSiteId) ||
        studio.sites[0] ||
        null;
      const siteDomain = cleanDomain(activeSite?.url || activeSite?.name);

      applyTitle(
        normalizedPath,
        baseTitle,
        siteDomain,
        "",
        topic,
        keyword,
        channel,
        targetUrl,
      );

      if (articleId) {
        void loadStudioArticleLibrary(activeSite, studio.sites, {
          includeTrashed: true,
        })
          .then((articles) => {
            if (cancelled || currentRun !== runSeq) return;
            const found = articles.find((a) => a.projectId === articleId);
            if (!found) return;
            const articleLabel = truncateLabel(
              found.primaryKeyword || found.title || "",
            );
            if (articleLabel) {
              applyTitle(
                normalizedPath,
                baseTitle,
                siteDomain,
                articleLabel,
                topic,
                keyword,
                channel,
                targetUrl,
              );
            }
          })
          .catch(() => {
            /* ignore IndexedDB lookup failures */
          });
      }
    };

    updateTitle();

    const unsubStore = subscribeStudioState(updateTitle);
    const unsubArticles = subscribeStudioArticlesChanged(updateTitle);
    return () => {
      cancelled = true;
      unsubStore();
      unsubArticles();
    };
  }, [pathname, searchParams]);

  return null;
}
