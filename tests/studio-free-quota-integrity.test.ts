import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  FREE_DOMAIN_MONTHLY_CAPS,
  STUDIO_PLAN_POLICIES,
  isStudioModuleUnlocked,
} from "../lib/billing/studio-plans";

const repoRoot = path.resolve(process.cwd());
const read = (rel: string) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Plan matrix enforces Free/Starter/Pro/Agency limits and module locks accurately", () => {
  assert.equal(STUDIO_PLAN_POLICIES.free.limits.keywordRuns, 2);
  assert.equal(FREE_DOMAIN_MONTHLY_CAPS.keyword_run, 4);
  assert.equal(FREE_DOMAIN_MONTHLY_CAPS.article, 2);
  assert.equal(FREE_DOMAIN_MONTHLY_CAPS.visual, 6);
  assert.equal(isStudioModuleUnlocked("free", "editorial_planner"), false);
  assert.equal(isStudioModuleUnlocked("starter", "editorial_planner"), false);
  assert.equal(isStudioModuleUnlocked("pro", "editorial_planner"), true);
  assert.equal(isStudioModuleUnlocked("free", "email_newsletter"), false);
  assert.equal(isStudioModuleUnlocked("starter", "email_newsletter"), false);
  assert.equal(isStudioModuleUnlocked("pro", "email_newsletter"), true);
  assert.equal(STUDIO_PLAN_POLICIES.free.features.promptOneClickRun, false);
  assert.equal(STUDIO_PLAN_POLICIES.starter.features.promptOneClickRun, false);
  assert.equal(STUDIO_PLAN_POLICIES.pro.features.promptOneClickRun, true);

  const pricing = read("features/pricing/PricingPageClient.tsx");
  assert.ok(pricing.includes('free: "2 runs (Top 5 keywords)"'));
});

test("Writer jobs route enforces pre-flight domain cap on start/resume and cycle-aware scheduling caps", () => {
  const jobsRoute = read("app/api/writer-workspace/jobs/route.ts");
  assert.ok(jobsRoute.includes("domain: project.brandSiteUrl || null"));
  assert.ok(jobsRoute.includes("domain: existing.project?.brandSiteUrl || null"));
  assert.ok(jobsRoute.includes("pendingUnchargedInCycle"));
  assert.ok(jobsRoute.includes("scheduledInFutureBucket"));
});

test("Background Writer DO enforces wake-up check, pre-step 50% gate, and non-advancing post-step rejection", () => {
  const doSrc = read("features/writer-workspace/background-writer-do.ts");
  assert.ok(doSrc.includes("checkArticleQuotaInDurableObject"));
  assert.ok(doSrc.includes('event: "scheduled_quota_exceeded_at_wakeup"'));
  assert.ok(doSrc.includes('event: "quota_exceeded_pre_step"'));
  assert.ok(
    doSrc.includes('!job.quotaCharged && (currentProgress >= 50 || activeSubStep === "editorial_review")'),
  );
  const postRejectIdx = doSrc.indexOf('event: "quota_exceeded_at_50pct"');
  assert.ok(postRejectIdx > -1);
  const postRejectSlice = doSrc.slice(postRejectIdx, postRejectIdx + 500);
  assert.ok(postRejectSlice.includes("step: job.step"));
  assert.ok(postRejectSlice.includes("subStep: activeSubStep"));
  assert.ok(postRejectSlice.includes("patchWorkspace(job.project"));
});

test("StudioModuleGate hard-locks Email & Planner without mounting children", () => {
  const gate = read("features/studio/ui/StudioUpgradeCard.tsx");
  assert.ok(gate.includes('variant="full-lock"'));
  assert.ok(!gate.includes("View-Only on Current Plan"));
});

test("Social & Email exclude unfinished articles and hard-lock unpicked/excess social channels", () => {
  const bridge = read("lib/studio/social-infographic-bridge.ts");
  assert.ok(bridge.includes('entry.status === "written" || entry.status === "published"'));

  const socialClient = read("features/studio/StudioSocialClient.tsx");
  assert.ok(socialClient.includes("isChannelNeedsPick"));
  assert.ok(socialClient.includes("if (isChannelLockedByPlan || isChannelNeedsPick)"));

  const shell = read("features/studio/StudioShell.tsx");
  assert.ok(shell.includes("const subLocked ="));
});

test("Prompts Vault computes unlocked IDs before filtering and gates 1-click Run in DoIt AI to Pro+", () => {
  const vaultApi = read("app/api/studio/vault/route.ts");
  const allowlistIdx = vaultApi.indexOf("const unlockedPromptIds =");
  const filterIdx = vaultApi.indexOf("const matchingPrompts =");
  assert.ok(allowlistIdx > -1 && filterIdx > allowlistIdx);
  assert.ok(vaultApi.includes("// Never search inside locked prompt bodies"));

  const vaultClient = read("features/studio/StudioVaultClient.tsx");
  assert.ok(vaultClient.includes("liveQuota.policy.features.promptOneClickRun"));
  assert.ok(vaultClient.includes("if (!canOneClickRun)"));
});

test("All metered APIs pre-check before execution and consume quota strictly after success", () => {
  const routes = [
    ["app/api/studio/discover-keywords/route.ts", "checkStudioQuotaAvailable({", "synthesizeAiSiteKeywordsAndIdeas(", "consumeStudioQuotaOrReject({"],
    ["app/api/studio/copilot/route.ts", "checkStudioQuotaAvailable({", "generateStudioStructured({", "consumeStudioQuotaOrReject({"],
    ["app/api/studio/social-generate/route.ts", "checkStudioQuotaAvailable({", "generateStudioStructured({", "consumeStudioQuotaOrReject({"],
    ["app/api/studio/on-page-v2/route.ts", "checkStudioQuotaAvailable({", "safePublicFetch(", "consumeStudioQuotaOrReject({"],
    ["app/api/studio/technical-v2/route.ts", "checkStudioQuotaAvailable({", "runDeepTechnicalAudit({", "consumeStudioQuotaOrReject({"],
    ["app/api/studio/off-page-v2/route.ts", "checkStudioQuotaAvailable({", "fetchOpenPageRankScores({", "consumeStudioQuotaOrReject({"],
    ["app/api/writer-workspace/assistant/route.ts", "checkStudioQuotaAvailable({", "await answer(", "consumeStudioQuotaOrReject({"],
    ["app/api/writer-workspace/fix-missing-terms/route.ts", "checkStudioQuotaAvailable({", "await generateNaturalTermBlockWithGemini(", "consumeStudioQuotaOrReject({"],
    ["app/api/writer-workspace/generate-image/route.ts", "checkStudioQuotaAvailable({", "directWriterVisualPrompt(", "consumeStudioQuotaOrReject({"],
  ] as const;

  for (const [rel, preCheck, work, consume] of routes) {
    const src = read(rel);
    const iPre = src.indexOf(preCheck);
    const iWork = src.indexOf(work);
    const iConsume = src.lastIndexOf(consume);
    assert.ok(iPre > -1, `${rel} missing ${preCheck}`);
    assert.ok(iWork > iPre, `${rel} runs work before preCheck`);
    assert.ok(iConsume > iWork, `${rel} consumes quota before work finishes`);
  }
});

test("SEO audit endpoints redact top-3 issues server-side and never leak aiPatch on KV cache hits", () => {
  const onPage = read("app/api/studio/on-page-v2/route.ts");
  assert.ok(onPage.includes("function redactOnPageReportForPlan"));
  assert.ok(onPage.includes("if (!aiFixCheck.allowed)"));
  assert.ok(onPage.includes("aiPatchLocked: true"));

  const technical = read("app/api/studio/technical-v2/route.ts");
  assert.ok(technical.includes("function redactTechnicalReportForPlan"));

  const offPage = read("app/api/studio/off-page-v2/route.ts");
  assert.ok(offPage.includes("function redactOffPagePayloadForPlan"));
});

test("Editorial Planner entry points and live Frontend quota cache invalidation are wired across Studio", () => {
  const kwClient = read("features/studio/StudioKeywordsClient.tsx");
  assert.ok(kwClient.includes('liveQuota.isModuleLocked("editorial_planner")'));

  const writerClient = read("features/studio/StudioWriterClient.tsx");
  assert.ok(writerClient.includes('if (liveQuota.isModuleLocked("editorial_planner"))'));
  assert.ok(writerClient.includes('liveQuota.isModuleLocked("email_newsletter")'));

  for (const rel of [
    "features/studio/StudioOnPageV3Workspace.tsx",
    "features/studio/StudioTechnicalV3Workspace.tsx",
    "features/studio/StudioOffPageV3Workspace.tsx",
    "features/studio/StudioEmailStructuredPanel.tsx",
    "features/studio/StudioSocialStructuredEditor.tsx",
    "features/writer-workspace/ArticleAssistant.tsx",
    "features/writer-workspace/competitor-tools/CompetitorBenchmarkBar.tsx",
  ]) {
    assert.ok(read(rel).includes("invalidateStudioQuotaCache()"), `${rel} missing live quota sync`);
  }
});

test("Rolling 30-day Free anchor SQL migration uses unified UTC YYYY-MM domain anti-abuse key", () => {
  const sql = read("supabase/migrations/20261218_studio_rolling_free_anchor_and_quota_integrity.sql");
  assert.ok(sql.includes("free_cycle_anchor_at"));
  assert.ok(sql.includes("p_free_anchor timestamptz default null"));
  assert.ok(sql.includes("v_domain_period_key text := to_char(now() at time zone 'UTC', 'YYYY-MM')"));
  assert.ok(sql.includes("revoke all on function public.consume_studio_action_quota"));
});
