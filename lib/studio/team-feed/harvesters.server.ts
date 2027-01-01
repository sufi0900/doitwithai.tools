import "server-only";

import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { SiteBrainContext } from "@/lib/studio/site-brain.server";
import {
  ALL_FEED_TEAMMATES,
  channelSupportsDirectIntegration,
  FEED_TEAMMATE_MAP,
  SOCIAL_FEED_TEAMMATES,
} from "./registry";
import type {
  FeedAgentId,
  FeedSignalCandidate,
  SocialFeedAgentId,
  UserBehaviorState,
} from "./types";

export interface SiteHarvestContext {
  siteId: string;
  siteName: string;
  siteUrl: string;
  niche: string;
  audience: string;
  pillars: string[];
  sitemapUrlCount: number;
  topSitemapUrls: Array<{ url: string; title: string }>;
  articleCount: number;
  keywordCount: number;
  pageAuditCount: number;
  techAuditCount: number;
  gscConnected: boolean;
  connectedProviders: string[];
  connectedSocialCount: number;
  trackedSocialCount: number;
  activationMode: "scratch" | "mature";
  signalsByAgent: Record<
    FeedAgentId,
    Array<{ label: string; connected: boolean; detail?: string; actionHref?: string }>
  >;
  candidates: FeedSignalCandidate[];
}

function dedupHash(parts: Array<string | null | undefined>): string {
  return createHash("sha256")
    .update(parts.map((p) => (p || "").trim().toLowerCase()).join("|"))
    .digest("hex")
    .slice(0, 32);
}

function daysBetween(iso: string | null | undefined, nowMs: number): number {
  if (!iso) return 999;
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return 999;
  return Math.max(0, Math.floor((nowMs - ts) / 86_400_000));
}

function safeHost(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./i, "");
  } catch {
    return rawUrl.replace(/^https?:\/\//i, "").split("/")[0] || "your website";
  }
}

/**
 * STEP 1: Strict Zero-Waste `$0` Site-Scoped Signal Harvesters.
 * Only queries the tables required by `eligibleActiveAgentIds` — inactive/plan-locked
 * channels execute ZERO SQL statements and emit ZERO candidates!
 */
export async function harvestSiteFeedSignals(params: {
  supabase: SupabaseClient;
  userId: string;
  siteId: string;
  siteRow: {
    id: string;
    name: string;
    url: string;
    niche: string;
    audience: string;
    content_pillars?: unknown;
    audit_snapshot?: Record<string, unknown> | null;
  };
  siteBrain: SiteBrainContext | null;
  eligibleActiveAgentIds: Set<FeedAgentId>;
  webBriefsUnlocked: boolean;
  nowMs?: number;
}): Promise<SiteHarvestContext> {
  const { supabase, userId, siteId, siteRow, siteBrain, eligibleActiveAgentIds } = params;
  const nowMs = params.nowMs ?? Date.now();

  const brandName = (siteBrain?.siteName || siteRow.name || "Your Website").trim();
  const siteUrl = (siteBrain?.siteUrl || siteRow.url || "").trim();
  const niche = (siteBrain?.niche || siteRow.niche || "").trim();
  const audience = (siteBrain?.audience || siteRow.audience || "your audience").trim();
  const pillars =
    siteBrain?.verifiedPillars && siteBrain.verifiedPillars.length > 0
      ? siteBrain.verifiedPillars.slice(0, 5)
      : Array.isArray(siteRow.content_pillars)
        ? (siteRow.content_pillars as unknown[])
            .map((p) => String(p || "").trim())
            .filter(Boolean)
            .slice(0, 5)
        : [];

  // Determine which tables are actually needed by active eligible teammates!
  const activeSocialSpecs = SOCIAL_FEED_TEAMMATES.filter((s) =>
    eligibleActiveAgentIds.has(s.agentId),
  );
  const needKeywords =
    eligibleActiveAgentIds.has("maya") ||
    eligibleActiveAgentIds.has("chief") ||
    eligibleActiveAgentIds.has("kai") ||
    eligibleActiveAgentIds.has("aria");
  const needDocs =
    eligibleActiveAgentIds.has("aria") ||
    eligibleActiveAgentIds.has("chief") ||
    eligibleActiveAgentIds.has("kai") ||
    eligibleActiveAgentIds.has("clara") ||
    eligibleActiveAgentIds.has("liam") ||
    eligibleActiveAgentIds.has("elena") ||
    activeSocialSpecs.length > 0;
  const needPageAudits =
    eligibleActiveAgentIds.has("liam") || eligibleActiveAgentIds.has("chief");
  const needTechAudits =
    eligibleActiveAgentIds.has("rex") || eligibleActiveAgentIds.has("chief");
  const needOffPage = eligibleActiveAgentIds.has("elena");
  const needGsc =
    eligibleActiveAgentIds.has("atlas") ||
    eligibleActiveAgentIds.has("maya") ||
    eligibleActiveAgentIds.has("liam") ||
    eligibleActiveAgentIds.has("chief");
  const needSocialData =
    activeSocialSpecs.length > 0 || eligibleActiveAgentIds.has("chief");
  const needCa =
    eligibleActiveAgentIds.has("aria") ||
    eligibleActiveAgentIds.has("chief") ||
    eligibleActiveAgentIds.has("kai") ||
    activeSocialSpecs.length > 0;

  const activeTipDisciplines: string[] = [];
  if (params.webBriefsUnlocked) {
    for (const id of eligibleActiveAgentIds) {
      const disc = FEED_TEAMMATE_MAP[id]?.tipDisciplineKey;
      if (disc) activeTipDisciplines.push(disc);
    }
  }

  // Run ONLY the needed site-scoped queries in parallel!
  const [
    sitemapRes,
    keywordsRes,
    docsRes,
    pageAuditsRes,
    techAuditsRes,
    backlinksRes,
    outreachRes,
    integRes,
    trackerProfRes,
    gscRes,
    socialProfilesRes,
    socialIdeasRes,
    caRes,
    vaultRes,
    tipsRes,
  ] = await Promise.all([
    supabase
      .from("studio_sitemap_urls")
      .select("url, title")
      .eq("user_id", userId)
      .eq("site_id", siteId)
      .limit(20),
    needKeywords
      ? supabase
          .from("studio_keywords")
          .select("id, keyword, cluster_name, intent, status, suggested_title, gsc_position, gsc_impressions, created_at")
          .eq("user_id", userId)
          .eq("site_id", siteId)
          .order("created_at", { ascending: false })
          .limit(30)
      : Promise.resolve({ data: [] as Array<Record<string, unknown>> }),
    needDocs
      ? supabase
          .from("studio_private_documents")
          .select("document_id, kind, payload, updated_at")
          .eq("user_id", userId)
          .eq("kind", "article")
          .order("updated_at", { ascending: false })
          .limit(40)
      : Promise.resolve({ data: [] as Array<Record<string, unknown>> }),
    needPageAudits
      ? supabase
          .from("studio_page_audits")
          .select("id, page_url, target_keyword, overall_score, deterministic_report, audited_at")
          .eq("user_id", userId)
          .eq("site_id", siteId)
          .order("audited_at", { ascending: false })
          .limit(15)
      : Promise.resolve({ data: [] as Array<Record<string, unknown>> }),
    needTechAudits
      ? supabase
          .from("studio_technical_audits")
          .select("id, inspected_url, overall_score, report, audited_at")
          .eq("user_id", userId)
          .eq("site_id", siteId)
          .order("audited_at", { ascending: false })
          .limit(5)
      : Promise.resolve({ data: [] as Array<Record<string, unknown>> }),
    needOffPage
      ? supabase
          .from("studio_backlinks")
          .select("id, referring_url, target_href, is_live, created_at")
          .eq("user_id", userId)
          .eq("site_id", siteId)
          .order("created_at", { ascending: false })
          .limit(10)
      : Promise.resolve({ data: [] as Array<Record<string, unknown>> }),
    needOffPage
      ? supabase
          .from("studio_outreach_campaigns")
          .select("id, prospect_domain, target_page_url, status, updated_at")
          .eq("user_id", userId)
          .eq("site_id", siteId)
          .order("updated_at", { ascending: false })
          .limit(10)
      : Promise.resolve({ data: [] as Array<Record<string, unknown>> }),
    supabase
      .from("studio_site_integrations")
      .select("id, provider, status, account_label, site_url, last_synced_at")
      .eq("user_id", userId)
      .eq("site_id", siteId)
      .eq("status", "connected"),
    needSocialData || needGsc
      ? supabase
          .from("social_tracker_profiles")
          .select("id, handle")
          .eq("user_id", userId)
          .eq("site_id", siteId)
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null as { id: string; handle: string } | null }),
    needGsc
      ? supabase
          .from("social_tracker_gsc_snapshots")
          .select("id, snapshot_date, clicks, impressions, ctr, avg_position, top_queries_json, top_pages_json")
          .eq("user_id", userId)
          .eq("site_id", siteId)
          .order("snapshot_date", { ascending: false })
          .limit(4)
      : Promise.resolve({ data: [] as Array<Record<string, unknown>> }),
    needSocialData
      ? supabase
          .from("studio_social_platform_profiles")
          .select("id, platform_key, handle_or_url, profile_audit_json, platform_dna_json, last_audited_at")
          .eq("user_id", userId)
          .eq("site_scope_id", siteId)
      : Promise.resolve({ data: [] as Array<Record<string, unknown>> }),
    needSocialData
      ? supabase
          .from("studio_social_post_ideas")
          .select("id, platform_key, elevated_title, hook_preview, pillar, status, funnel_url, created_at, updated_at")
          .eq("user_id", userId)
          .eq("site_id", siteId)
          .neq("status", "dismissed")
          .order("created_at", { ascending: false })
          .limit(60)
      : Promise.resolve({ data: [] as Array<Record<string, unknown>> }),
    needCa
      ? supabase
          .from("ca_receipts")
          .select("id, receipt_code, platform, title, ca_score, created_at")
          .eq("user_id", userId)
          .eq("site_id", siteId)
          .order("created_at", { ascending: false })
          .limit(30)
      : Promise.resolve({ data: [] as Array<Record<string, unknown>> }),
    supabase
      .from("studio_knowledge_assets")
      .select("id, title, enabled")
      .eq("user_id", userId)
      .eq("site_id", siteId)
      .eq("enabled", true)
      .limit(20),
    activeTipDisciplines.length > 0
      ? supabase
          .from("studio_global_tip_cache")
          .select("discipline_key, tip_slug, title, summary, action_steps_json, source_label")
          .in("discipline_key", activeTipDisciplines)
          .eq("is_active", true)
          .limit(40)
      : Promise.resolve({ data: [] as Array<Record<string, unknown>> }),
  ]);

  // Load site-scoped Growth Tracker social accounts ONLY if this site has a Growth Tracker profile
  const trackerProfileId = trackerProfRes.data?.id ?? null;
  const { data: trackerAccountsRaw } =
    needSocialData && trackerProfileId
      ? await supabase
          .from("social_tracker_accounts")
          .select(
            "id, platform_id, account_handle, profile_url, current_metrics_json, baseline_metrics_json, authority_score, momentum_score, last_synced_at",
          )
          .eq("user_id", userId)
          .eq("profile_id", trackerProfileId)
      : { data: [] as Array<Record<string, unknown>> };

  // Filter `studio_private_documents` strictly to THIS siteId!
  const siteArticles = ((docsRes.data || []) as Array<Record<string, unknown>>)
    .map((d) => {
      const p = (d.payload || {}) as Record<string, unknown>;
      return {
        id: String(d.document_id || ""),
        siteId: String(p.siteId || ""),
        title: String(p.title || p.seoTitle || "Untitled Article"),
        keyword: String(p.primaryKeyword || p.keyword || ""),
        status: String(p.status || "draft"),
        wordCount: Number(p.wordCount || 0),
        updatedAt: String(d.updated_at || p.updatedAtIso || ""),
      };
    })
    .filter((a) => a.siteId === siteId);

  const sitemapUrls = ((sitemapRes.data || []) as Array<{ url?: string; title?: string }>)
    .map((u) => ({ url: String(u.url || ""), title: String(u.title || "") }))
    .filter((u) => Boolean(u.url));
  const keywords = (keywordsRes.data || []) as Array<Record<string, unknown>>;
  const pageAudits = (pageAuditsRes.data || []) as Array<Record<string, unknown>>;
  const techAudits = (techAuditsRes.data || []) as Array<Record<string, unknown>>;
  const backlinks = (backlinksRes.data || []) as Array<Record<string, unknown>>;
  const outreach = (outreachRes.data || []) as Array<Record<string, unknown>>;
  const integrations = (integRes.data || []) as Array<Record<string, unknown>>;
  const gscSnapshots = (gscRes.data || []) as Array<Record<string, unknown>>;
  const socialProfiles = (socialProfilesRes.data || []) as Array<Record<string, unknown>>;
  const socialIdeas = (socialIdeasRes.data || []) as Array<Record<string, unknown>>;
  const caReceipts = (caRes.data || []) as Array<Record<string, unknown>>;
  const vaultAssets = (vaultRes.data || []) as Array<Record<string, unknown>>;
  const trackerAccounts = (trackerAccountsRaw || []) as Array<Record<string, unknown>>;
  const globalTips = (tipsRes.data || []) as Array<Record<string, unknown>>;

  const connectedProviders = new Set(
    integrations.map((i) => String(i.provider || "").toLowerCase()),
  );
  const gscConnected = connectedProviders.has("gsc") || gscSnapshots.length > 0;
  const connectedSocialCount = integrations.filter(
    (i) => !["gsc", "wordpress"].includes(String(i.provider || "").toLowerCase()),
  ).length;

  const isMature =
    siteArticles.length > 0 ||
    keywords.length >= 3 ||
    pageAudits.length > 0 ||
    gscSnapshots.length > 0 ||
    trackerAccounts.length > 0 ||
    socialIdeas.length > 0;

  const candidates: FeedSignalCandidate[] = [];
  const signalsByAgent = {} as SiteHarvestContext["signalsByAgent"];

  // Build transparent connected-signal checklists for all 22 teammates
  for (const spec of ALL_FEED_TEAMMATES) {
    if (spec.kind === "core") {
      switch (spec.agentId) {
        case "chief":
          signalsByAgent[spec.agentId] = [
            { label: "Website Brand DNA", connected: Boolean(niche || pillars.length), detail: niche || brandName, actionHref: "/studio/overview" },
            { label: "Knowledge Vault Proof", connected: vaultAssets.length > 0, detail: `${vaultAssets.length} active assets`, actionHref: "/studio/overview" },
            { label: "Synced Sitemap URLs", connected: sitemapUrls.length > 0, detail: `${sitemapUrls.length}+ indexed`, actionHref: "/studio/overview" },
          ];
          break;
        case "maya":
          signalsByAgent[spec.agentId] = [
            { label: "Saved Keywords", connected: keywords.length > 0, detail: `${keywords.length} tracked`, actionHref: "/studio/keywords" },
            { label: "GSC Query Signals", connected: gscConnected, detail: gscConnected ? "Live search data" : "Optional", actionHref: "/studio/integrations" },
          ];
          break;
        case "aria":
          signalsByAgent[spec.agentId] = [
            { label: "Studio Articles", connected: siteArticles.length > 0, detail: `${siteArticles.length} saved`, actionHref: "/studio/writer" },
            { label: "Knowledge Vault", connected: vaultAssets.length > 0, detail: `${vaultAssets.length} proof files`, actionHref: "/studio/overview" },
          ];
          break;
        case "liam":
          signalsByAgent[spec.agentId] = [
            { label: "On-Page Audits", connected: pageAudits.length > 0, detail: `${pageAudits.length} pages audited`, actionHref: "/studio/on-page" },
            { label: "Sitemap Inventory", connected: sitemapUrls.length > 0, detail: `${sitemapUrls.length}+ pages`, actionHref: "/studio/on-page" },
          ];
          break;
        case "rex":
          signalsByAgent[spec.agentId] = [
            { label: "Technical Audits", connected: techAudits.length > 0, detail: `${techAudits.length} scans`, actionHref: "/studio/technical" },
          ];
          break;
        case "elena":
          signalsByAgent[spec.agentId] = [
            { label: "Outreach Campaigns", connected: outreach.length > 0, detail: `${outreach.length} prospects`, actionHref: "/studio/off-page" },
            { label: "Tracked Backlinks", connected: backlinks.length > 0, detail: `${backlinks.length} links`, actionHref: "/studio/off-page" },
          ];
          break;
        case "atlas":
          signalsByAgent[spec.agentId] = [
            { label: "Google Search Console", connected: gscConnected, detail: gscSnapshots.length > 0 ? `${gscSnapshots.length} snapshots` : "Not connected", actionHref: "/studio/integrations" },
            { label: "Growth Tracker Profile", connected: Boolean(trackerProfileId), detail: trackerProfileId ? "Active" : "Not started", actionHref: "/studio/growth" },
          ];
          break;
        case "kai":
          signalsByAgent[spec.agentId] = [
            { label: "Published Articles", connected: siteArticles.length > 0, detail: `${siteArticles.length} articles`, actionHref: "/studio/planner" },
            { label: "CA Effort Receipts", connected: caReceipts.length > 0, detail: `${caReceipts.length} verified`, actionHref: "/studio/growth?tab=authority" },
          ];
          break;
        case "clara":
          signalsByAgent[spec.agentId] = [
            { label: "Recent Articles Ready for Email", connected: siteArticles.length > 0, detail: `${siteArticles.length} source blogs`, actionHref: "/studio/email" },
          ];
          break;
      }
    } else {
      const slotLower = (spec.channelSlot || "").toLowerCase();
      const hasOAuth = connectedProviders.has(slotLower);
      const hasTracker = trackerAccounts.some(
        (a) => String(a.platform_id || "").toLowerCase() === slotLower,
      );
      const hasDna = socialProfiles.some(
        (p) => String(p.platform_key || "").toLowerCase().startsWith(slotLower),
      );
      const channelIdeas = socialIdeas.filter((i) =>
        String(i.platform_key || "").toLowerCase().startsWith(slotLower),
      );
      signalsByAgent[spec.agentId] = [
        { label: `${spec.channelSlot} Brand DNA`, connected: hasDna, detail: hasDna ? "Saved" : "Not configured", actionHref: spec.workbenchHref },
        { label: "Saved Post Ideas", connected: channelIdeas.length > 0, detail: `${channelIdeas.length} ideas`, actionHref: spec.workbenchHref },
        { label: "Growth Tracker Metrics", connected: hasTracker, detail: hasTracker ? "Tracking live" : "Optional", actionHref: "/studio/growth" },
        { label: "Direct OAuth Publishing", connected: hasOAuth, detail: hasOAuth ? "Connected" : "Manual copy mode", actionHref: "/studio/integrations" },
      ];
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // CORE TEAMMATE HARVESTERS (Strictly gated by `eligibleActiveAgentIds`)
  // ═══════════════════════════════════════════════════════════════════════════

  // 1. DOIT CHIEF (Weekly Pulse / Vault Readiness)
  if (eligibleActiveAgentIds.has("chief")) {
    const weekKey = new Date(nowMs).toISOString().slice(0, 10);
    candidates.push({
      agentId: "chief",
      category: "COMPLETION_DIGEST",
      behaviorState: isMature ? "active" : "silent_inactive",
      basePriority: isMature ? 66 : 58,
      title: `${brandName} Workspace Pulse`,
      caption: isMature
        ? `Here is where ${brandName} stands right now: ${siteArticles.length} saved article${siteArticles.length === 1 ? "" : "s"}, ${keywords.length} tracked keyword${keywords.length === 1 ? "" : "s"}, and ${pageAudits.length} audited page${pageAudits.length === 1 ? "" : "s"}. Focus on one high-impact action below to keep compounding.`
        : `${brandName} is connected with ${sitemapUrls.length} synced page${sitemapUrls.length === 1 ? "" : "s"} and ${vaultAssets.length} Brand Knowledge Vault file${vaultAssets.length === 1 ? "" : "s"}. Adding 1–2 real proof docs to your Brand Vault will elevate every article and social post.`,
      cardPayload: {
        subtitle: safeHost(siteUrl),
        metrics: [
          { label: "Articles", value: String(siteArticles.length) },
          { label: "Keywords", value: String(keywords.length) },
          { label: "Audited Pages", value: String(pageAudits.length) },
        ],
        tags: pillars.slice(0, 3),
      },
      ctaPrimary: { label: "Open Overview & Brand DNA", href: "/studio/overview", variant: "primary" },
      ctaSecondary: { label: "Open Growth Tracker", href: "/studio/growth", variant: "secondary" },
      targetEntityId: `site_pulse:${siteId}`,
      dedupKey: dedupHash(["chief", "pulse", siteId, weekKey.slice(0, 7)]),
      cooldownDays: 7,
      allowLlmPolish: false,
    });
  }

  // 2. MAYA (Keyword Research Strategist)
  if (eligibleActiveAgentIds.has("maya")) {
    const staleKw = keywords.find(
      (k) =>
        String(k.status || "saved") === "saved" &&
        daysBetween(String(k.created_at || ""), nowMs) >= 5,
    );
    const freshKw = keywords.find((k) => String(k.status || "saved") === "saved");

    if (staleKw) {
      const kwText = String(staleKw.keyword || "");
      const idleDays = daysBetween(String(staleKw.created_at || ""), nowMs);
      candidates.push({
        agentId: "maya",
        category: "EXISTING_QUEUE_NUDGE",
        behaviorState: "idea_hoarder",
        basePriority: 74,
        title: `Untouched keyword ready to draft: "${kwText}"`,
        caption: `This saved keyword for ${brandName} has been sitting in your backlog for ${idleDays} days with zero overlap against your existing drafts. Ready to turn it into an authority article?`,
        cardPayload: {
          subtitle: String(staleKw.suggested_title || kwText),
          idleDays,
          tags: [String(staleKw.intent || "informational"), String(staleKw.cluster_name || niche || "Core Pillar")].filter(Boolean),
        },
        ctaPrimary: {
          label: "Write Article for Keyword",
          href: `/studio/writer?keyword=${encodeURIComponent(kwText)}`,
          variant: "primary",
        },
        ctaSecondary: { label: "Open Keyword Table", href: "/studio/keywords", variant: "secondary" },
        targetEntityId: `kw:${kwText.toLowerCase()}`,
        dedupKey: dedupHash(["maya", "backlog", siteId, kwText]),
        cooldownDays: 14,
        allowLlmPolish: true,
        groundedNumbers: [String(idleDays)],
      });
    } else if (freshKw) {
      const kwText = String(freshKw.keyword || "");
      candidates.push({
        agentId: "maya",
        category: "OPPORTUNITY_DISCOVERY",
        behaviorState: "active",
        basePriority: 78,
        title: `High-fit keyword ready: "${kwText}"`,
        caption: `I pulled "${kwText}" from ${brandName}'s active keyword library — it maps directly to ${audience} and is queued for Content Writer whenever you want to start.`,
        cardPayload: {
          subtitle: String(freshKw.suggested_title || kwText),
          tags: [String(freshKw.intent || "informational"), String(freshKw.cluster_name || pillars[0] || "Core Topic")].filter(Boolean),
        },
        ctaPrimary: {
          label: "Start Article Draft",
          href: `/studio/writer?keyword=${encodeURIComponent(kwText)}`,
          variant: "primary",
        },
        ctaSecondary: { label: "Explore More Keywords", href: "/studio/keywords", variant: "secondary" },
        targetEntityId: `kw:${kwText.toLowerCase()}`,
        dedupKey: dedupHash(["maya", "opp", siteId, kwText]),
        cooldownDays: 14,
        allowLlmPolish: true,
      });
    } else {
      const starterTopic = pillars[0] || niche || `${brandName} guide`;
      candidates.push({
        agentId: "maya",
        category: "OPPORTUNITY_DISCOVERY",
        behaviorState: "silent_inactive",
        basePriority: 76,
        title: `Starter topic cluster ready for ${brandName}`,
        caption: `You haven't saved any keywords for ${brandName} yet. Based on your Brand DNA (${niche || brandName}), start by mapping real buyer questions around "${starterTopic}".`,
        cardPayload: {
          subtitle: `Recommended seed cluster: ${starterTopic}`,
          tags: pillars.slice(0, 3),
        },
        ctaPrimary: {
          label: "Discover Keywords Now",
          href: "/studio/keywords",
          variant: "primary",
        },
        ctaSecondary: null,
        targetEntityId: `maya_kickstart:${siteId}`,
        dedupKey: dedupHash(["maya", "kickstart", siteId]),
        cooldownDays: 7,
        allowLlmPolish: true,
      });
    }
  }

  // 3. ARIA (Authority Content Writer)
  if (eligibleActiveAgentIds.has("aria")) {
    const staleDraft = siteArticles.find(
      (a) => a.status !== "published" && daysBetween(a.updatedAt, nowMs) >= 3,
    );
    const lowCaBlog = caReceipts.find(
      (r) => String(r.platform || "") === "blog" && Number(r.ca_score || 0) < 68,
    );

    if (lowCaBlog) {
      const score = Number(lowCaBlog.ca_score || 0);
      const title = String(lowCaBlog.title || "Recent Article");
      candidates.push({
        agentId: "aria",
        category: "ALERT_DECAY_HEALTH",
        behaviorState: "craft_gap",
        basePriority: 77,
        title: `Authority proof gap on "${title.slice(0, 72)}"`,
        caption: `Your verified Content Authority score on this article landed at ${score}/100. Adding 1 concrete client example, verified dataset, or original screenshot in Writer can lift it past 80+.`,
        cardPayload: {
          score,
          bullets: [
            "Answer the 60-Second Authority Proof questions before finalizing",
            "Attach 1 real document or visual from Brand Knowledge Vault",
          ],
        },
        ctaPrimary: { label: "Open Content Writer", href: "/studio/writer", variant: "primary" },
        ctaSecondary: { label: "View CA Ledger", href: "/studio/growth?tab=authority", variant: "secondary" },
        targetEntityId: `ca_blog:${String(lowCaBlog.id || title)}`,
        dedupKey: dedupHash(["aria", "craft_gap", siteId, String(lowCaBlog.id || title)]),
        cooldownDays: 10,
        allowLlmPolish: true,
        groundedNumbers: [String(score)],
      });
    } else if (staleDraft) {
      const idleDays = daysBetween(staleDraft.updatedAt, nowMs);
      candidates.push({
        agentId: "aria",
        category: "EXISTING_QUEUE_NUDGE",
        behaviorState: "idea_hoarder",
        basePriority: 72,
        title: `Unfinished draft waiting: "${staleDraft.title.slice(0, 72)}"`,
        caption: `This draft for ${brandName} has been paused for ${idleDays} days. Pick up where you left off, run the Authority Proof check, and ship it live.`,
        cardPayload: {
          subtitle: staleDraft.keyword ? `Target keyword: ${staleDraft.keyword}` : undefined,
          idleDays,
          metrics: staleDraft.wordCount > 0 ? [{ label: "Current Words", value: staleDraft.wordCount.toLocaleString() }] : undefined,
        },
        ctaPrimary: { label: "Resume Draft in Writer", href: "/studio/writer", variant: "primary" },
        ctaSecondary: null,
        targetEntityId: `article:${staleDraft.id}`,
        dedupKey: dedupHash(["aria", "stale_draft", siteId, staleDraft.id]),
        cooldownDays: 7,
        allowLlmPolish: false,
      });
    } else if (siteArticles.length === 0) {
      candidates.push({
        agentId: "aria",
        category: "ONBOARDING_KICKSTART",
        behaviorState: "silent_inactive",
        basePriority: 54,
        title: `Ready to draft ${brandName}'s first authority article`,
        caption: `No articles have been written for ${brandName} in Studio yet. Bring your Brand DNA and 1 real firsthand insight, and we can assemble a publish-ready guide in minutes.`,
        cardPayload: {
          subtitle: niche ? `Niche locked: ${niche}` : undefined,
          tags: pillars.slice(0, 3),
        },
        ctaPrimary: { label: "Write First Article", href: "/studio/writer", variant: "primary" },
        ctaSecondary: null,
        targetEntityId: `aria_kickstart:${siteId}`,
        dedupKey: dedupHash(["aria", "kickstart", siteId]),
        cooldownDays: 8,
        allowLlmPolish: false,
      });
    }
  }

  // 4. LIAM (On-Page SEO Specialist)
  if (eligibleActiveAgentIds.has("liam")) {
    const lowAudit = pageAudits.find((a) => Number(a.overall_score || 0) < 76);
    const highAudit = pageAudits.find((a) => Number(a.overall_score || 0) >= 88);

    if (lowAudit) {
      const score = Number(lowAudit.overall_score || 0);
      const pageUrl = String(lowAudit.page_url || siteUrl);
      candidates.push({
        agentId: "liam",
        category: "ALERT_DECAY_HEALTH",
        behaviorState: "underperforming",
        basePriority: 84,
        title: `On-Page quick wins found (${score}/100)`,
        caption: `I reviewed your latest On-Page audit on ${pageUrl.replace(/^https?:\/\//i, "")}. Fixing its heading hierarchy, title intent match, and direct-answer opening can push it past 85+.`,
        cardPayload: {
          url: pageUrl,
          score,
          subtitle: lowAudit.target_keyword ? `Target: ${String(lowAudit.target_keyword)}` : undefined,
          bullets: [
            "Tighten Title & H1 alignment for higher search CTR",
            "Strengthen opening answer capsule & internal link anchors",
          ],
        },
        ctaPrimary: {
          label: "Fix Page in On-Page SEO",
          href: `/studio/on-page?url=${encodeURIComponent(pageUrl)}`,
          variant: "primary",
        },
        ctaSecondary: null,
        targetEntityId: `url:${pageUrl.toLowerCase()}`,
        dedupKey: dedupHash(["liam", "low_audit", siteId, pageUrl, String(score)]),
        cooldownDays: 7,
        allowLlmPolish: true,
        groundedNumbers: [String(score)],
      });
    } else if (highAudit && daysBetween(String(highAudit.audited_at || ""), nowMs) <= 7) {
      const score = Number(highAudit.overall_score || 0);
      const pageUrl = String(highAudit.page_url || siteUrl);
      candidates.push({
        agentId: "liam",
        category: "WIN_PERFORMANCE",
        behaviorState: "winning_momentum",
        basePriority: 73,
        title: `Strong On-Page execution (${score}/100)`,
        caption: `${pageUrl.replace(/^https?:\/\//i, "")} passed On-Page inspection at ${score}/100. That clean structure is a great template to replicate on your remaining core pages.`,
        cardPayload: {
          url: pageUrl,
          score,
          metrics: [{ label: "On-Page Score", value: `${score}/100`, tone: "positive" }],
        },
        ctaPrimary: { label: "View Audit Scorecard", href: "/studio/on-page", variant: "primary" },
        ctaSecondary: null,
        targetEntityId: `url:${pageUrl.toLowerCase()}`,
        dedupKey: dedupHash(["liam", "win_audit", siteId, pageUrl]),
        cooldownDays: 14,
        allowLlmPolish: false,
      });
    } else if (pageAudits.length === 0) {
      const firstUrl = sitemapUrls[0]?.url || siteUrl;
      candidates.push({
        agentId: "liam",
        category: "ONBOARDING_KICKSTART",
        behaviorState: "silent_inactive",
        basePriority: 64,
        title: `No On-Page audits run for ${brandName} yet`,
        caption: `You have ${sitemapUrls.length > 0 ? `${sitemapUrls.length}+ synced pages` : "your website connected"}, but zero On-Page audits logged so far. Run a 20-second audit on your top landing page so I can flag immediate CTR and heading wins.`,
        cardPayload: {
          url: firstUrl,
          subtitle: firstUrl ? `Suggested first check: ${firstUrl.replace(/^https?:\/\//i, "")}` : undefined,
        },
        ctaPrimary: {
          label: "Audit First Page Now",
          href: firstUrl ? `/studio/on-page?url=${encodeURIComponent(firstUrl)}` : "/studio/on-page",
          variant: "primary",
        },
        ctaSecondary: null,
        targetEntityId: `liam_kickstart:${siteId}`,
        dedupKey: dedupHash(["liam", "kickstart", siteId]),
        cooldownDays: 7,
        allowLlmPolish: false,
      });
    }
  }

  // 5. REX (Technical SEO Engineer)
  if (eligibleActiveAgentIds.has("rex")) {
    const latestTech = techAudits[0];
    if (latestTech) {
      const score = Number(latestTech.overall_score || 0);
      const url = String(latestTech.inspected_url || siteUrl);
      if (score < 80) {
        candidates.push({
          agentId: "rex",
          category: "ALERT_DECAY_HEALTH",
          behaviorState: "underperforming",
          basePriority: 82,
          title: `Technical SEO health needs attention (${score}/100)`,
          caption: `The latest technical scan for ${safeHost(url)} scored ${score}/100. Resolving canonical, structured data, or speed blockers will protect crawlability across every page.`,
          cardPayload: {
            url,
            score,
            metrics: [{ label: "Tech Health", value: `${score}/100`, tone: "negative" }],
          },
          ctaPrimary: { label: "Inspect Technical Report", href: "/studio/technical", variant: "primary" },
          ctaSecondary: null,
          targetEntityId: `tech:${String(latestTech.id || url)}`,
          dedupKey: dedupHash(["rex", "tech_alert", siteId, String(latestTech.id || score)]),
          cooldownDays: 10,
          allowLlmPolish: false,
        });
      }
    } else {
      candidates.push({
        agentId: "rex",
        category: "ONBOARDING_KICKSTART",
        behaviorState: "silent_inactive",
        basePriority: 52,
        title: `Run a baseline Technical SEO check for ${safeHost(siteUrl)}`,
        caption: `I haven't logged a Technical SEO scan for ${brandName} yet. Run a quick check on robots.txt, canonicals, schema, and page speed to establish a clean baseline.`,
        cardPayload: { url: siteUrl },
        ctaPrimary: { label: "Open Technical SEO", href: "/studio/technical", variant: "primary" },
        ctaSecondary: null,
        targetEntityId: `rex_kickstart:${siteId}`,
        dedupKey: dedupHash(["rex", "kickstart", siteId]),
        cooldownDays: 10,
        allowLlmPolish: false,
      });
    }
  }

  // 6. ELENA (Off-Page SEO & Digital PR)
  if (eligibleActiveAgentIds.has("elena")) {
    const waitingOutreach = outreach.find(
      (o) =>
        String(o.status || "") === "sent" &&
        daysBetween(String(o.updated_at || ""), nowMs) >= 5,
    );
    const offPageTip = globalTips.find((t) => String(t.discipline_key) === "off_page");

    if (waitingOutreach) {
      const domain = String(waitingOutreach.prospect_domain || "a prospect");
      const idleDays = daysBetween(String(waitingOutreach.updated_at || ""), nowMs);
      candidates.push({
        agentId: "elena",
        category: "EXISTING_QUEUE_NUDGE",
        behaviorState: "active",
        basePriority: 71,
        title: `Follow-up window open: ${domain}`,
        caption: `Your outreach pitch to ${domain} has been waiting ${idleDays} days without a logged reply. A polite 2-line follow-up often doubles response rates.`,
        cardPayload: { subtitle: `Prospect: ${domain}`, idleDays },
        ctaPrimary: { label: "Open Off-Page Outreach", href: "/studio/off-page", variant: "primary" },
        ctaSecondary: null,
        targetEntityId: `outreach:${String(waitingOutreach.id || domain)}`,
        dedupKey: dedupHash(["elena", "followup", siteId, String(waitingOutreach.id || domain)]),
        cooldownDays: 10,
        allowLlmPolish: false,
      });
    } else if (offPageTip && params.webBriefsUnlocked) {
      const slug = String(offPageTip.tip_slug || "offpage-tip");
      candidates.push({
        agentId: "elena",
        category: "PLAYBOOK_WEB_BRIEF",
        behaviorState: backlinks.length === 0 ? "silent_inactive" : "active",
        basePriority: 56,
        title: String(offPageTip.title || "Off-Page Authority Strategy"),
        caption: `${String(offPageTip.summary || "")} Adapt this directly to ${brandName}'s ${niche || "core"} audience to earn relevant editorial mentions.`,
        cardPayload: {
          bullets: Array.isArray(offPageTip.action_steps_json)
            ? (offPageTip.action_steps_json as unknown[]).map(String).slice(0, 3)
            : [],
          sourceLabel: String(offPageTip.source_label || "2027 Off-Page Playbook"),
        },
        ctaPrimary: { label: "Open Off-Page SEO", href: "/studio/off-page", variant: "primary" },
        ctaSecondary: null,
        targetEntityId: `tip:${slug}`,
        dedupKey: dedupHash(["elena", "tip", siteId, slug]),
        cooldownDays: 30,
        allowLlmPolish: true,
      });
    } else if (outreach.length === 0 && backlinks.length === 0) {
      candidates.push({
        agentId: "elena",
        category: "ONBOARDING_KICKSTART",
        behaviorState: "silent_inactive",
        basePriority: 48,
        title: `Map ${brandName}'s first authority backlink targets`,
        caption: `No backlinks or outreach prospects are tracked for ${brandName} yet. Start by identifying 3 linkable guides or partner directories in ${niche || "your industry"}.`,
        cardPayload: { subtitle: `Domain: ${safeHost(siteUrl)}` },
        ctaPrimary: { label: "Open Off-Page SEO", href: "/studio/off-page", variant: "primary" },
        ctaSecondary: null,
        targetEntityId: `elena_kickstart:${siteId}`,
        dedupKey: dedupHash(["elena", "kickstart", siteId]),
        cooldownDays: 10,
        allowLlmPolish: false,
      });
    }
  }

  // 7. ATLAS (Google Search Console & Organic Growth Analyst)
  if (eligibleActiveAgentIds.has("atlas")) {
    const latestGsc = gscSnapshots[0];
    const priorGsc = gscSnapshots[1];

    if (latestGsc) {
      const clicks = Number(latestGsc.clicks || 0);
      const impressions = Number(latestGsc.impressions || 0);
      const avgPos = Number(latestGsc.avg_position || 0);
      const prevImpressions = priorGsc ? Number(priorGsc.impressions || 0) : 0;
      const impDelta = priorGsc ? impressions - prevImpressions : 0;
      const topPages = Array.isArray(latestGsc.top_pages_json)
        ? (latestGsc.top_pages_json as Array<Record<string, unknown>>)
        : [];
      const topPage = topPages[0];
      const topPageUrl = topPage ? String(topPage.page || topPage.url || "") : "";

      if (priorGsc && prevImpressions >= 50 && impDelta <= -Math.round(prevImpressions * 0.25)) {
        candidates.push({
          agentId: "atlas",
          category: "ALERT_DECAY_HEALTH",
          behaviorState: "underperforming",
          basePriority: 88,
          title: `Search Console impressions dipped on ${safeHost(siteUrl)}`,
          caption: `Impressions moved from ${prevImpressions.toLocaleString()} to ${impressions.toLocaleString()} across your latest GSC snapshot (${clicks.toLocaleString()} clicks, avg pos ${avgPos.toFixed(1)}). Check your top pages for CTR or freshness shifts.`,
          cardPayload: {
            metrics: [
              { label: "Impressions", value: impressions.toLocaleString(), delta: String(impDelta), tone: "negative" },
              { label: "Clicks", value: clicks.toLocaleString() },
              { label: "Avg Position", value: avgPos > 0 ? `#${avgPos.toFixed(1)}` : "—" },
            ],
            url: topPageUrl || siteUrl,
          },
          ctaPrimary: { label: "Inspect in Search Console", href: "/studio/growth?tab=gsc", variant: "primary" },
          ctaSecondary: { label: "Check On-Page SEO", href: "/studio/on-page", variant: "secondary" },
          targetEntityId: `gsc_dip:${String(latestGsc.snapshot_date || siteId)}`,
          dedupKey: dedupHash(["atlas", "gsc_dip", siteId, String(latestGsc.snapshot_date || "")]),
          cooldownDays: 7,
          allowLlmPolish: true,
          groundedNumbers: [impressions.toLocaleString(), prevImpressions.toLocaleString(), clicks.toLocaleString()],
        });
      } else {
        candidates.push({
          agentId: "atlas",
          category: "WIN_PERFORMANCE",
          behaviorState: impDelta >= 0 ? "winning_momentum" : "active",
          basePriority: 85,
          title: `Latest Search Console pulse for ${brandName}`,
          caption: `${brandName} logged ${impressions.toLocaleString()} Google impressions and ${clicks.toLocaleString()} clicks in your latest Search Console snapshot${topPageUrl ? `, led by ${topPageUrl.replace(/^https?:\/\//i, "")}` : ""}.`,
          cardPayload: {
            metrics: [
              {
                label: "Impressions",
                value: impressions.toLocaleString(),
                delta: priorGsc && impDelta !== 0 ? `${impDelta > 0 ? "+" : ""}${impDelta.toLocaleString()}` : undefined,
                tone: impDelta > 0 ? "positive" : "neutral",
              },
              { label: "Clicks", value: clicks.toLocaleString(), tone: clicks > 0 ? "positive" : "neutral" },
              { label: "Avg Position", value: avgPos > 0 ? `#${avgPos.toFixed(1)}` : "—" },
            ],
            url: topPageUrl || siteUrl,
          },
          ctaPrimary: { label: "Open Search Console Tab", href: "/studio/growth?tab=gsc", variant: "primary" },
          ctaSecondary: topPageUrl
            ? { label: "Optimize Top Page", href: `/studio/on-page?url=${encodeURIComponent(topPageUrl)}`, variant: "secondary" }
            : null,
          targetEntityId: `gsc_snap:${String(latestGsc.snapshot_date || siteId)}`,
          dedupKey: dedupHash(["atlas", "gsc_pulse", siteId, String(latestGsc.snapshot_date || "")]),
          cooldownDays: 7,
          allowLlmPolish: true,
          groundedNumbers: [impressions.toLocaleString(), clicks.toLocaleString()],
        });
      }
    } else {
      candidates.push({
        agentId: "atlas",
        category: "ONBOARDING_KICKSTART",
        behaviorState: "silent_inactive",
        basePriority: 60,
        title: `Connect Google Search Console for live ranking alerts`,
        caption: `Connect Search Console for ${brandName} so I can alert you automatically whenever a newly published blog gains clicks, hits Page 1, or needs a CTR rescue.`,
        cardPayload: { subtitle: `Domain: ${safeHost(siteUrl)}` },
        ctaPrimary: { label: "Connect Search Console", href: "/studio/integrations", variant: "primary" },
        ctaSecondary: null,
        targetEntityId: `atlas_gsc_kickstart:${siteId}`,
        dedupKey: dedupHash(["atlas", "gsc_kickstart", siteId]),
        cooldownDays: 10,
        allowLlmPolish: false,
      });
    }
  }

  // 8. KAI (Editorial Calendar Manager — Pro/Agency)
  if (eligibleActiveAgentIds.has("kai")) {
    const recent30dArticles = siteArticles.filter((a) => daysBetween(a.updatedAt, nowMs) <= 30);
    if (siteArticles.length >= 2) {
      const newest = siteArticles[0]!;
      const older = siteArticles[Math.min(siteArticles.length - 1, 3)]!;
      candidates.push({
        agentId: "kai",
        category: "COMPLETION_DIGEST",
        behaviorState: recent30dArticles.length >= 2 ? "winning_momentum" : "archive_goldmine",
        basePriority: 65,
        title: `${brandName} Publishing Cadence: ${siteArticles.length} articles tracked`,
        caption: `You have ${siteArticles.length} total articles for ${brandName} (${recent30dArticles.length} updated in the last 30 days). Compare "${newest.title.slice(0, 48)}" alongside "${older.title.slice(0, 48)}" to see which angles deserve follow-ups.`,
        cardPayload: {
          metrics: [
            { label: "Total Articles", value: String(siteArticles.length) },
            { label: "Last 30 Days", value: String(recent30dArticles.length), tone: recent30dArticles.length > 0 ? "positive" : "neutral" },
            { label: "Verified Receipts", value: String(caReceipts.length) },
          ],
        },
        ctaPrimary: { label: "Open Editorial Planner", href: "/studio/planner", variant: "primary" },
        ctaSecondary: { label: "Open Content Writer", href: "/studio/writer", variant: "secondary" },
        targetEntityId: `kai_cadence:${siteId}:${siteArticles.length}`,
        dedupKey: dedupHash(["kai", "cadence", siteId, String(siteArticles.length)]),
        cooldownDays: 7,
        allowLlmPolish: false,
      });
    } else {
      candidates.push({
        agentId: "kai",
        category: "ONBOARDING_KICKSTART",
        behaviorState: "silent_inactive",
        basePriority: 50,
        title: `Set a calm publishing rhythm for ${brandName}`,
        caption: `Locking just 1–2 focused articles per week inside Editorial Planner keeps ${brandName}'s topical authority growing without burnout.`,
        cardPayload: { subtitle: "Recommended starter pace: 1–2 authority posts / week" },
        ctaPrimary: { label: "Open Editorial Planner", href: "/studio/planner", variant: "primary" },
        ctaSecondary: null,
        targetEntityId: `kai_kickstart:${siteId}`,
        dedupKey: dedupHash(["kai", "kickstart", siteId]),
        cooldownDays: 10,
        allowLlmPolish: false,
      });
    }
  }

  // 9. CLARA (Email Newsletter Strategist — Pro/Agency)
  if (eligibleActiveAgentIds.has("clara")) {
    const latestArt = siteArticles[0];
    if (latestArt) {
      candidates.push({
        agentId: "clara",
        category: "OPPORTUNITY_DISCOVERY",
        behaviorState: "active",
        basePriority: 62,
        title: `Turn "${latestArt.title.slice(0, 64)}" into a newsletter issue`,
        caption: `Your article "${latestArt.title}" is ready to repurpose into a concise subscriber email for ${brandName} with a clean CTA back to the full guide.`,
        cardPayload: {
          subtitle: latestArt.keyword ? `Core topic: ${latestArt.keyword}` : undefined,
        },
        ctaPrimary: { label: "Draft in Email Studio", href: "/studio/email", variant: "primary" },
        ctaSecondary: null,
        targetEntityId: `email_art:${latestArt.id}`,
        dedupKey: dedupHash(["clara", "blog_to_email", siteId, latestArt.id]),
        cooldownDays: 14,
        allowLlmPolish: true,
      });
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ACTIVE SOCIAL PLATFORM TEAMMATES (Strictly ONLY `activeSocialSpecs`!)
  // Full 6-State User Behavior Adaptation per (site_id, channel)
  // ═══════════════════════════════════════════════════════════════════════════
  for (const spec of activeSocialSpecs) {
    const agentId = spec.agentId as SocialFeedAgentId;
    const channelSlot = spec.channelSlot || "Social";
    const slotLower = channelSlot.toLowerCase();

    const channelProfile = socialProfiles.find((p) =>
      String(p.platform_key || "").toLowerCase().startsWith(slotLower),
    );
    const channelIdeas = socialIdeas.filter((i) =>
      String(i.platform_key || "").toLowerCase().startsWith(slotLower),
    );
    const channelTracker = trackerAccounts.find(
      (a) => String(a.platform_id || "").toLowerCase() === slotLower,
    );
    const channelCa = caReceipts.filter((r) =>
      String(r.platform || "").toLowerCase().startsWith(slotLower),
    );
    const channelTip = globalTips.find(
      (t) => String(t.discipline_key || "").toLowerCase() === spec.tipDisciplineKey,
    );

    const publishedIdeas = channelIdeas.filter((i) => String(i.status) === "published");
    const untouchedIdeas = channelIdeas.filter((i) => String(i.status) === "idea");
    const lowCaSocial = channelCa.find((r) => Number(r.ca_score || 0) < 66);
    const highCaSocial = channelCa.find((r) => Number(r.ca_score || 0) >= 80);

    const supportsOAuth = channelSupportsDirectIntegration(channelSlot);
    const isChannelConnected = connectedProviders.has(slotLower);
    const integrationNote =
      supportsOAuth && !isChannelConnected
        ? `${channelSlot} isn't connected in Integrations yet — you can still draft & copy posts, or connect it for 1-click publishing.`
        : undefined;
    const connectCta =
      supportsOAuth && !isChannelConnected
        ? { label: `Connect ${channelSlot}`, href: "/studio/integrations", variant: "secondary" as const }
        : null;

    // Detect Behavioral State (1..6) for THIS channel on THIS site
    let behaviorState: UserBehaviorState = "silent_inactive";
    if (channelTracker && Number(channelTracker.momentum_score || 0) >= 15) {
      behaviorState = "winning_momentum";
    } else if (lowCaSocial) {
      behaviorState = "craft_gap";
    } else if (publishedIdeas.length > 0 || highCaSocial) {
      behaviorState = "winning_momentum";
    } else if (untouchedIdeas.length > 0) {
      behaviorState = "idea_hoarder";
    } else if (siteArticles.length > 0) {
      behaviorState = "archive_goldmine";
    }

    // SCENARIO 1: Live Tracked Performance & Engagement (ONLY when real Growth Tracker data exists!)
    if (channelTracker) {
      const metricsMap = (channelTracker.current_metrics_json || {}) as Record<string, unknown>;
      const metricItems = Object.entries(metricsMap)
        .filter(([, v]) => Number(v || 0) > 0)
        .slice(0, 3)
        .map(([k, v]) => ({
          label: k.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
          value: Number(v).toLocaleString(),
          tone: "positive" as const,
        }));
      const handle = String(channelTracker.account_handle || channelSlot);
      const profileUrl = String(channelTracker.profile_url || "");
      const authScore = Math.round(Number(channelTracker.authority_score || 0));

      if (metricItems.length > 0) {
        candidates.push({
          agentId,
          category: "WIN_PERFORMANCE",
          behaviorState: "winning_momentum",
          basePriority: 83,
          title: `${channelSlot} performance check-in (@${handle.replace(/^@/, "")})`,
          caption: `Your tracked ${channelSlot} channel for ${brandName} is holding an authority score of ${authScore}/100. Review your latest engagement signals and double down on the formats earning saves and clicks.`,
          cardPayload: {
            subtitle: `@${handle.replace(/^@/, "")}`,
            score: authScore,
            metrics: metricItems,
          },
          ctaPrimary: {
            label: `Open ${channelSlot} Studio`,
            href: spec.workbenchHref,
            variant: "primary",
          },
          ctaSecondary: profileUrl
            ? { label: `View Live ${channelSlot}`, href: profileUrl, external: true, variant: "secondary" }
            : { label: "View Growth Tracker", href: `/studio/growth?tab=platforms&channel=${encodeURIComponent(slotLower)}`, variant: "secondary" },
          targetEntityId: `social_perf:${slotLower}:${siteId}`,
          dedupKey: dedupHash([agentId, "perf", siteId, new Date(nowMs).toISOString().slice(0, 10)]),
          cooldownDays: 4,
          allowLlmPolish: true,
          groundedNumbers: [String(authScore), ...metricItems.map((m) => m.value)],
        });
      }
    }

    // SCENARIO 2: Craft Coach — Skipped Authority Proof (CA < 66)
    if (lowCaSocial) {
      const caScore = Number(lowCaSocial.ca_score || 0);
      const postTitle = String(lowCaSocial.title || `${channelSlot} post`);
      candidates.push({
        agentId,
        category: "ALERT_DECAY_HEALTH",
        behaviorState: "craft_gap",
        basePriority: 79,
        title: `Boost your next ${channelSlot} post past CA 80+`,
        caption: `Your recent ${channelSlot} piece ("${postTitle.slice(0, 56)}") scored CA ${caScore}/100 because firsthand proof points were light. Filling in just 2 of the 60-Second Authority Proof prompts next time will sharpen credibility immediately.`,
        cardPayload: {
          score: caScore,
          bullets: [
            "Include 1 real mistake, client scenario, or concrete timeline",
            "Pair with a fresh original visual or native platform format",
          ],
        },
        ctaPrimary: { label: `Draft Proof-Backed ${channelSlot} Post`, href: spec.workbenchHref, variant: "primary" },
        ctaSecondary: null,
        targetEntityId: `social_ca:${String(lowCaSocial.id || postTitle)}`,
        dedupKey: dedupHash([agentId, "craft_gap", siteId, String(lowCaSocial.id || postTitle)]),
        cooldownDays: 10,
        allowLlmPolish: true,
        groundedNumbers: [String(caScore)],
      });
    }

    // SCENARIO 3: Untouched Saved Idea Card Resurface (Idea Hoarder)
    const staleIdea = untouchedIdeas.find(
      (i) => daysBetween(String(i.created_at || ""), nowMs) >= 3,
    ) || untouchedIdeas[0];
    if (staleIdea) {
      const ideaTitle = String(staleIdea.elevated_title || `${channelSlot} idea`);
      const idleDays = daysBetween(String(staleIdea.created_at || ""), nowMs);
      candidates.push({
        agentId,
        category: "EXISTING_QUEUE_NUDGE",
        behaviorState: "idea_hoarder",
        basePriority: 74,
        title: `Saved ${channelSlot} idea ready to draft`,
        caption: `You already have a strong saved ${channelSlot} angle for ${brandName}: "${ideaTitle.slice(0, 88)}". Turn it into a finished post + visual blueprint in one click.`,
        cardPayload: {
          subtitle: String(staleIdea.hook_preview || "").slice(0, 140),
          idleDays: idleDays > 0 ? idleDays : undefined,
          tags: [String(staleIdea.pillar || channelSlot)],
          integrationNote,
        },
        ctaPrimary: { label: `Create ${channelSlot} Post`, href: spec.workbenchHref, variant: "primary" },
        ctaSecondary: connectCta,
        targetEntityId: `idea:${String(staleIdea.id)}`,
        dedupKey: dedupHash([agentId, "backlog_idea", siteId, String(staleIdea.id)]),
        cooldownDays: 14,
        allowLlmPolish: false,
      });
    }

    // SCENARIO 4: Done-For-You Fresh Angle / Blog-to-Social Bridge (Works EVEN when 0 posts/0 ideas exist!)
    const latestArticle = siteArticles[0];
    if (latestArticle) {
      candidates.push({
        agentId,
        category: "OPPORTUNITY_DISCOVERY",
        behaviorState: "archive_goldmine",
        basePriority: 75,
        title: `Repurpose "${latestArticle.title.slice(0, 62)}" for ${channelSlot}`,
        caption: `Your article "${latestArticle.title}" hasn't been turned into a native ${channelSlot} post yet. Elevate its core takeaway into a save-worthy ${channelSlot} format for ${brandName}.`,
        cardPayload: {
          subtitle: latestArticle.keyword ? `Source topic: ${latestArticle.keyword}` : undefined,
          tags: [channelSlot, "Blog-to-Social"],
          integrationNote,
        },
        ctaPrimary: { label: `Build ${channelSlot} Angle`, href: spec.workbenchHref, variant: "primary" },
        ctaSecondary: connectCta,
        targetEntityId: `art_social:${latestArticle.id}:${slotLower}`,
        dedupKey: dedupHash([agentId, "blog_bridge", siteId, latestArticle.id]),
        cooldownDays: 14,
        allowLlmPolish: true,
      });
    } else if (untouchedIdeas.length === 0) {
      const seedTopic = pillars[0] || niche || brandName;
      candidates.push({
        agentId,
        category: "OPPORTUNITY_DISCOVERY",
        behaviorState: "silent_inactive",
        basePriority: 72,
        title: `Fresh ${channelSlot} starter angle for ${brandName}`,
        caption: `You haven't posted on ${channelSlot} for ${brandName} yet — don't start from a blank page. Open ${channelSlot} Studio to generate a tailored angle around "${seedTopic}" for ${audience}.`,
        cardPayload: {
          subtitle: `Recommended opening angle: Common mistakes ${audience} make with ${seedTopic}`,
          tags: [channelSlot, ...pillars.slice(0, 2)],
          integrationNote,
        },
        ctaPrimary: { label: `Start First ${channelSlot} Post`, href: spec.workbenchHref, variant: "primary" },
        ctaSecondary: connectCta
          ? connectCta
          : !channelProfile
            ? { label: `Set Up ${channelSlot} DNA`, href: spec.workbenchHref, variant: "secondary" }
            : null,
        targetEntityId: `social_starter:${slotLower}:${siteId}`,
        dedupKey: dedupHash([agentId, "starter_idea", siteId]),
        cooldownDays: 7,
        allowLlmPolish: true,
      });
    }

    // SCENARIO 5: Curated 2027 Platform Strategy Brief (Pro/Agency — Global Tip Cache adapted to THIS brand!)
    if (channelTip && params.webBriefsUnlocked) {
      const slug = String(channelTip.tip_slug || `${slotLower}-tip`);
      candidates.push({
        agentId,
        category: "PLAYBOOK_WEB_BRIEF",
        behaviorState,
        basePriority: 57,
        title: String(channelTip.title || `${channelSlot} 2027 Best Practice`),
        caption: `${String(channelTip.summary || "")} Applying this consistently on ${brandName}'s ${channelSlot} posts helps build stronger organic reach in ${niche || "your niche"}.`,
        cardPayload: {
          bullets: Array.isArray(channelTip.action_steps_json)
            ? (channelTip.action_steps_json as unknown[]).map(String).slice(0, 3)
            : [],
          sourceLabel: String(channelTip.source_label || `2027 ${channelSlot} Guide`),
          integrationNote,
        },
        ctaPrimary: { label: `Apply in ${channelSlot} Studio`, href: spec.workbenchHref, variant: "primary" },
        ctaSecondary: connectCta,
        targetEntityId: `tip:${slug}`,
        dedupKey: dedupHash([agentId, "tip", siteId, slug]),
        cooldownDays: 30,
        allowLlmPolish: true,
      });
    }
  }

  return {
    siteId,
    siteName: brandName,
    siteUrl,
    niche,
    audience,
    pillars,
    sitemapUrlCount: sitemapUrls.length,
    topSitemapUrls: sitemapUrls.slice(0, 5),
    articleCount: siteArticles.length,
    keywordCount: keywords.length,
    pageAuditCount: pageAudits.length,
    techAuditCount: techAudits.length,
    gscConnected,
    connectedProviders: Array.from(connectedProviders),
    connectedSocialCount,
    trackedSocialCount: trackerAccounts.length,
    activationMode: isMature ? "mature" : "scratch",
    signalsByAgent,
    candidates,
  };
}
