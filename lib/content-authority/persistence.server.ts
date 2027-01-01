import "server-only";

import { createHash, createHmac, randomBytes } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getStudioServiceRoleClient } from "@/lib/billing/studio-entitlements.server";
import {
  computeBayesianPcaRollup,
  normalizeTextForHash,
  type BayesianPcaRollup,
  type CaEvaluationResult,
} from "./ca-engine";

export interface GritProvenancePayload {
  sid: string;
  uid: string;
  platform: string;
  intakeSource: string;
  humanWordCount: number;
  substantiveTurns: number;
  activeResearchMins: number;
  verifiedOrigin: true;
  iat: number;
  exp: number;
}

function getSigningSecret(): string {
  const secret =
    process.env.STUDIO_PROVENANCE_SECRET ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "doitwithai-content-authority-v1-fallback-secret";
  return secret;
}

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

export function generateReceiptCode(): string {
  return `ca_${randomBytes(5).toString("hex")}`;
}

export function signGritProvenanceToken(payload: GritProvenancePayload): string {
  const bodyB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", getSigningSecret())
    .update(bodyB64)
    .digest("base64url");
  return `${bodyB64}.${sig}`;
}

export function verifyGritProvenanceToken(
  token: string | null | undefined,
  expectedUserId: string,
): GritProvenancePayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.trim().split(".");
  if (parts.length !== 2) return null;
  const [bodyB64, sig] = parts;
  if (!bodyB64 || !sig) return null;
  const expectedSig = createHmac("sha256", getSigningSecret())
    .update(bodyB64)
    .digest("base64url");
  if (sig !== expectedSig) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(bodyB64, "base64url").toString("utf8"),
    ) as GritProvenancePayload;
    if (!parsed || parsed.uid !== expectedUserId || !parsed.verifiedOrigin) return null;
    if (Date.now() / 1000 > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * $0 Live HEAD Citation Check (Cloudflare Worker safe, SSRF guarded):
 * Inspects up to 5 outbound URLs in a post/article to catch hallucinated 404 citations!
 */
export async function checkOutboundCitationsHead(text: string): Promise<{
  checkedCount: number;
  workingCount: number;
  brokenUrls: string[];
}> {
  const matches = Array.from(
    new Set((text || "").match(/https?:\/\/[^\s)>"'`\]]+/gi) || []),
  ).slice(0, 5);

  const brokenUrls: string[] = [];
  let workingCount = 0;
  let checkedCount = 0;

  await Promise.all(
    matches.map(async (rawUrl) => {
      const cleanUrl = rawUrl.replace(/[.,;:!?]+$/, "");
      try {
        const parsed = new URL(cleanUrl);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return;
        const host = parsed.hostname.toLowerCase();
        // SSRF guard
        if (
          host === "localhost" ||
          host === "127.0.0.1" ||
          host === "::1" ||
          host.startsWith("10.") ||
          host.startsWith("192.168.") ||
          host.startsWith("169.254.") ||
          /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
        ) {
          return;
        }
        // LinkedIn Section 8.2 Firewall: NEVER fetch linkedin.com URLs
        if (host === "linkedin.com" || host.endsWith(".linkedin.com")) {
          return;
        }
        checkedCount += 1;
        const res = await fetch(cleanUrl, {
          method: "HEAD",
          redirect: "follow",
          signal: AbortSignal.timeout(3_500),
          headers: { "User-Agent": "DoItWithAI-CA-CitationChecker/1.0" },
        });
        if (res.status === 404 || res.status === 410) {
          brokenUrls.push(cleanUrl);
        } else if (res.status < 500) {
          workingCount += 1;
        }
      } catch {
        // Network timeout on slow external host is NOT automatically flagged as hallucinated 404
      }
    }),
  );

  return { checkedCount, workingCount, brokenUrls };
}

/**
 * Recomputes and upserts `public.pca_profiles` (overall Bayesian PCA + per-platform PCA
 * + 2027-2028 daily effort rollup + effort streak days) for a user.
 */
export async function recomputeAndSavePcaProfile(params: {
  supabase: SupabaseClient;
  userId: string;
}): Promise<BayesianPcaRollup> {
  const admin = getStudioServiceRoleClient() || params.supabase;

  const [{ data: receipts }, { data: trackerProfile }] = await Promise.all([
    admin
      .from("ca_receipts")
      .select("platform, ca_score, created_at, effort_summary, score_breakdown")
      .eq("user_id", params.userId)
      .order("created_at", { ascending: false })
      .limit(500),
    admin
      .from("social_tracker_profiles")
      .select("id, handle, is_public")
      .eq("user_id", params.userId)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle(),
  ]);

  const items = (receipts || []).map((row) => {
    const effort = (row.effort_summary || {}) as Record<string, unknown>;
    const breakdown = (row.score_breakdown || {}) as Record<string, unknown>;
    const mins =
      Number(effort.activeResearchMins || 0) + Number(effort.activeWritingMins || 0);
    return {
      platform: String(row.platform || "blog"),
      caScore: Number(row.ca_score || 0),
      createdAt: String(row.created_at || new Date().toISOString()),
      effortMinutes: mins > 0 ? mins : 10,
      humanWords: Number(effort.humanWords || 0),
      isDuplicate: Boolean(breakdown.isDuplicate),
    };
  });

  const rollup = computeBayesianPcaRollup(items);

  await admin.from("pca_profiles").upsert(
    {
      user_id: params.userId,
      profile_id: trackerProfile?.id ?? null,
      handle: trackerProfile?.handle ?? null,
      pca_score: rollup.pcaScore,
      is_provisional: rollup.isProvisional,
      verified_works_count: rollup.verifiedWorksCount,
      verified_hours_total: rollup.verifiedHoursTotal,
      verified_human_words_total: rollup.verifiedHumanWordsTotal,
      effort_streak_days: rollup.effortStreakDays,
      platform_breakdown: rollup.platformBreakdown,
      daily_effort_json: rollup.dailyEffort,
      is_public: trackerProfile?.is_public ?? true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );

  return rollup;
}

export async function persistVerifiedCaReceipt(params: {
  supabase: SupabaseClient;
  userId: string;
  siteId?: string | null;
  platform: string;
  contentFormat: string;
  title: string;
  publishedText: string;
  sourceUrl?: string | null;
  intakeSource: string;
  humanWordCount: number;
  substantiveTurns: number;
  activeResearchMins: number;
  activeWritingMins: number;
  provenanceToken?: string | null;
  screenshotAudit?: Record<string, unknown>;
  platformMetadata?: Record<string, unknown>;
  evaluation: CaEvaluationResult;
  isPublic?: boolean;
}): Promise<{
  receiptId: string;
  receiptCode: string;
  receiptUrl: string;
  pcaRollup: BayesianPcaRollup;
}> {
  const admin = getStudioServiceRoleClient() || params.supabase;

  const { data: trackerProfile } = params.siteId
    ? await admin
        .from("social_tracker_profiles")
        .select("id")
        .eq("user_id", params.userId)
        .eq("site_id", params.siteId)
        .limit(1)
        .maybeSingle()
    : await admin
        .from("social_tracker_profiles")
        .select("id")
        .eq("user_id", params.userId)
        .is("site_id", null)
        .limit(1)
        .maybeSingle();

  // 1. Save private grit_session
  const { data: sessionRow } = await admin
    .from("grit_sessions")
    .insert({
      user_id: params.userId,
      site_id: params.siteId || null,
      platform: params.platform,
      mode: params.evaluation.verificationMode,
      intake_source: params.intakeSource,
      seed_topic: params.title.slice(0, 240),
      human_word_count: Math.max(0, Math.floor(params.humanWordCount)),
      substantive_turns: Math.max(0, Math.floor(params.substantiveTurns)),
      active_research_mins: Number(params.activeResearchMins.toFixed(2)),
      active_writing_mins: Number(params.activeWritingMins.toFixed(2)),
      edit_delta: params.evaluation.editDelta,
      screenshot_audit_json: params.screenshotAudit || {},
      provenance_token_hash: params.provenanceToken
        ? sha256Hex(params.provenanceToken)
        : null,
      telemetry_meta: {
        publishedWordCount: params.evaluation.publishedWordCount,
        eslFairnessGuardApplied: params.evaluation.eslFairnessGuardApplied,
      },
    })
    .select("id")
    .single();

  // 2. Save immutable ca_receipt
  const receiptCode = generateReceiptCode();
  const contentHash = sha256Hex(normalizeTextForHash(params.publishedText));

  const { data: receiptRow, error: receiptErr } = await admin
    .from("ca_receipts")
    .insert({
      receipt_code: receiptCode,
      user_id: params.userId,
      site_id: params.siteId || null,
      profile_id: trackerProfile?.id ?? null,
      session_id: sessionRow?.id ?? null,
      platform: params.platform,
      content_format: params.contentFormat,
      title: params.title.slice(0, 260),
      source_url: params.sourceUrl || null,
      content_hash: contentHash,
      simhash_64: params.evaluation.simhash64,
      verification_mode: params.evaluation.verificationMode,
      verification_tier: params.evaluation.verificationTier,
      ca_score: params.evaluation.caScore,
      score_breakdown: params.evaluation.breakdown,
      effort_summary: {
        humanWords: Math.max(0, Math.floor(params.humanWordCount)),
        substantiveTurns: Math.max(0, Math.floor(params.substantiveTurns)),
        activeResearchMins: Number(params.activeResearchMins.toFixed(1)),
        activeWritingMins: Number(params.activeWritingMins.toFixed(1)),
        editDeltaPct: Math.round(params.evaluation.editDelta * 100),
        publishedWords: params.evaluation.publishedWordCount,
        proofBullets: params.evaluation.proofBullets,
        antiSlopFlags: params.evaluation.antiSlopFlags,
        antiGamingFlags: params.evaluation.antiGamingFlags,
        eslFairnessGuardApplied: params.evaluation.eslFairnessGuardApplied,
      },
      platform_metadata: params.platformMetadata || {},
      tamper_status: "verified",
      is_public: params.isPublic !== false,
    })
    .select("id, receipt_code")
    .single();

  if (receiptErr || !receiptRow) {
    throw new Error(receiptErr?.message || "Failed to save CA receipt.");
  }

  // 3. Recompute Bayesian PCA + Per-Platform PCA + 2027-2028 Daily Effort Rollup
  const pcaRollup = await recomputeAndSavePcaProfile({
    supabase: admin,
    userId: params.userId,
  });

  return {
    receiptId: receiptRow.id,
    receiptCode: receiptRow.receipt_code,
    receiptUrl: `https://doitwithai.tools/ca/r/${receiptRow.receipt_code}`,
    pcaRollup,
  };
}
