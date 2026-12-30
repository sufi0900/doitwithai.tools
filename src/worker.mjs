import { createAccessVerifier, readAccessConfig } from "./access.mjs";
import {
  fetchAccountsTelemetryMap,
  fetchAccountTelemetry,
  fetchOverviewTelemetry,
} from "./analytics-telemetry.mjs";
import { json, serveDashboard } from "./dashboard-handler.mjs";
import { fetchLiveOverview, LiveMetricsError } from "./live-data.mjs";
import {
  accountIdPattern,
  allowedAccountSorts,
  fetchLiveAccountActivity,
  fetchLiveAccountPage,
  fetchLiveAccounts,
} from "./live-accounts.mjs";
import {
  allowedAgentTypes,
  allowedEvalFilters,
  allowedReviewStatuses,
  evalIdPattern,
  fetchLiveAiEvals,
  fetchLiveAiEvalsSummary,
  triageLiveAiEval,
} from "./live-ai-evals.mjs";
import {
  adjustLiveUserQuota,
  allowedAiKeyStatuses,
  allowedAiLanes,
  allowedAiProviders,
  allowedEntitlementStatuses,
  allowedPlanTiers,
  deleteLiveUser,
  fetchLiveMonetizationOverview,
  fetchLiveUserBilling,
  monetizationUuidPattern,
  saveLiveAiKey,
  setLiveUserPlan,
  toggleLiveAiKey,
} from "./live-monetization.mjs";
import {
  allowedBlockActions,
  allowedBlockMatchTypes,
  allowedInboxCategories,
  allowedInboxPriorities,
  allowedInboxStatuses,
  allowedInboxStatusFilters,
  contactUuidPattern,
  deleteLiveContactSubmission,
  fetchLiveContactInbox,
  manageLiveContactBlocklist,
  updateLiveContactSubmission,
} from "./live-inbox.mjs";

export function createAdminWorker(
  verifyOwner = createAccessVerifier(),
  loadLive = fetchLiveOverview,
  log = (event) => console.info(event),
  loadAccounts = fetchLiveAccounts,
  loadActivity = fetchLiveAccountActivity,
  loadPage = fetchLiveAccountPage,
  loadOverviewTelemetry = fetchOverviewTelemetry,
  loadAccountsTelemetry = fetchAccountsTelemetryMap,
  loadAccountTelemetry = fetchAccountTelemetry,
  loadAiEvals = fetchLiveAiEvals,
  saveAiEvalTriage = triageLiveAiEval,
  loadAiEvalsSummary = fetchLiveAiEvalsSummary,
  monetizationHandlers = {
    loadOverview: fetchLiveMonetizationOverview,
    loadUserBilling: fetchLiveUserBilling,
    setPlan: setLiveUserPlan,
    adjustQuota: adjustLiveUserQuota,
    deleteUser: deleteLiveUser,
    saveAiKey: saveLiveAiKey,
    toggleAiKey: toggleLiveAiKey,
  },
  inboxHandlers = {
    loadInbox: fetchLiveContactInbox,
    updateSubmission: updateLiveContactSubmission,
    deleteSubmission: deleteLiveContactSubmission,
    manageBlocklist: manageLiveContactBlocklist,
  },
) {
  return {
    async fetch(request, env) {
      const config = readAccessConfig(env);
      if (!["demo", "live"].includes(env.ADMIN_DATA_MODE) || !config) {
        return json({ error: "Studio Admin is unavailable." }, 503);
      }
      if (new URL(request.url).origin !== config.origin || !await verifyOwner(request, config)) {
        return json({ error: "Owner access required." }, 403);
      }
      const url = new URL(request.url);
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/inbox") {
        if (request.method !== "GET") {
          return json({ error: "Method not allowed." }, 405, { Allow: "GET" });
        }
        const status = url.searchParams.get("status") ?? "inbox";
        const category = url.searchParams.get("category") ?? "all";
        const search = url.searchParams.get("search") ?? "";
        const page = url.searchParams.get("page") ?? "1";
        const pageSize = url.searchParams.get("pageSize") ?? "25";
        if (
          !allowedInboxStatusFilters.has(status) ||
          !allowedInboxCategories.has(category) ||
          search.length > 120 ||
          !/^[1-9][0-9]{0,3}$/.test(page) ||
          !/^[1-9][0-9]{0,2}$/.test(pageSize)
        ) {
          return json({ error: "Invalid inbox query." }, 400);
        }
        try {
          return json(await inboxHandlers.loadInbox(env, {
            status,
            category,
            search: search.trim(),
            page: Number(page),
            pageSize: Number(pageSize),
          }));
        } catch {
          return json({ error: "Contact inbox is temporarily unavailable." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/inbox/update") {
        if (request.method !== "POST") {
          return json({ error: "Method not allowed." }, 405, { Allow: "POST" });
        }
        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON payload." }, 400);
        }
        const id = typeof body?.id === "string" ? body.id.trim().toLowerCase() : "";
        if (
          !contactUuidPattern.test(id) ||
          (body?.status !== undefined && body?.status !== null && !allowedInboxStatuses.has(body.status)) ||
          (body?.category !== undefined && body?.category !== null && (body.category === "all" || !allowedInboxCategories.has(body.category))) ||
          (body?.priority !== undefined && body?.priority !== null && !allowedInboxPriorities.has(body.priority)) ||
          (body?.adminNotes !== undefined && body?.adminNotes !== null && (typeof body.adminNotes !== "string" || body.adminNotes.length > 2000))
        ) {
          return json({ error: "Invalid inbox update payload." }, 400);
        }
        try {
          const updated = await inboxHandlers.updateSubmission(env, body);
          return updated ? json(updated) : json({ error: "Submission not found." }, 404);
        } catch {
          return json({ error: "Could not update submission." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/inbox/delete") {
        if (request.method !== "POST") {
          return json({ error: "Method not allowed." }, 405, { Allow: "POST" });
        }
        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON payload." }, 400);
        }
        const clearAllSpam = body?.clearAllSpam === true;
        const id = typeof body?.id === "string" ? body.id.trim().toLowerCase() : "";
        if (!clearAllSpam && !contactUuidPattern.test(id)) {
          return json({ error: "Invalid delete payload." }, 400);
        }
        try {
          return json(await inboxHandlers.deleteSubmission(env, { id, clearAllSpam }));
        } catch {
          return json({ error: "Could not delete submission." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/inbox/block") {
        if (request.method !== "POST") {
          return json({ error: "Method not allowed." }, 405, { Allow: "POST" });
        }
        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON payload." }, 400);
        }
        const action = typeof body?.action === "string" ? body.action.trim().toLowerCase() : "add";
        const matchType = typeof body?.matchType === "string" ? body.matchType.trim().toLowerCase() : "";
        const matchValue = typeof body?.matchValue === "string" ? body.matchValue.trim().toLowerCase() : "";
        if (
          !allowedBlockActions.has(action) ||
          !allowedBlockMatchTypes.has(matchType) ||
          matchValue.length < 2 ||
          matchValue.length > 254
        ) {
          return json({ error: "Invalid blocklist payload." }, 400);
        }
        try {
          return json(await inboxHandlers.manageBlocklist(env, body));
        } catch {
          return json({ error: "Could not update blocklist." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/monetization/overview") {
        if (request.method !== "GET") {
          return json({ error: "Method not allowed." }, 405, { Allow: "GET" });
        }
        try {
          return json(await monetizationHandlers.loadOverview(env));
        } catch {
          return json({ error: "Monetization overview is temporarily unavailable." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/monetization/user") {
        if (request.method !== "GET") {
          return json({ error: "Method not allowed." }, 405, { Allow: "GET" });
        }
        const id = url.searchParams.get("id") ?? "";
        if (!monetizationUuidPattern.test(id)) {
          return json({ error: "Invalid user ID." }, 400);
        }
        try {
          const result = await monetizationHandlers.loadUserBilling(env, id);
          return result ? json(result) : json({ error: "User billing record unavailable." }, 404);
        } catch {
          return json({ error: "User billing lookup failed." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/monetization/set-plan") {
        if (request.method !== "POST") {
          return json({ error: "Method not allowed." }, 405, { Allow: "POST" });
        }
        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON payload." }, 400);
        }
        const userId = typeof body?.userId === "string" ? body.userId.trim().toLowerCase() : "";
        const planTier = typeof body?.planTier === "string" ? body.planTier.trim().toLowerCase() : "";
        const status = typeof body?.status === "string" ? body.status.trim().toLowerCase() : "active";
        if (!monetizationUuidPattern.test(userId) || !allowedPlanTiers.has(planTier) || !allowedEntitlementStatuses.has(status)) {
          return json({ error: "Invalid plan override payload." }, 400);
        }
        try {
          return json(await monetizationHandlers.setPlan(env, body));
        } catch {
          return json({ error: "Could not update user plan." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/monetization/adjust-quota") {
        if (request.method !== "POST") {
          return json({ error: "Method not allowed." }, 405, { Allow: "POST" });
        }
        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON payload." }, 400);
        }
        const userId = typeof body?.userId === "string" ? body.userId.trim().toLowerCase() : "";
        const bonusArticles = Number.isInteger(body?.bonusArticles) ? body.bonusArticles : 0;
        const bonusVisuals = Number.isInteger(body?.bonusVisuals) ? body.bonusVisuals : 0;
        if (!monetizationUuidPattern.test(userId) || bonusArticles < 0 || bonusArticles > 500 || bonusVisuals < 0 || bonusVisuals > 1500) {
          return json({ error: "Invalid quota adjustment payload." }, 400);
        }
        try {
          return json(await monetizationHandlers.adjustQuota(env, body));
        } catch {
          return json({ error: "Could not adjust user quota." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/monetization/delete-user") {
        if (request.method !== "POST") {
          return json({ error: "Method not allowed." }, 405, { Allow: "POST" });
        }
        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON payload." }, 400);
        }
        const userId = typeof body?.userId === "string" ? body.userId.trim().toLowerCase() : "";
        const confirmText = typeof body?.confirm === "string" ? body.confirm.trim().toUpperCase() : "";
        if (!monetizationUuidPattern.test(userId) || confirmText !== "DELETE") {
          return json({ error: "Type DELETE and provide a valid user ID to permanently delete an account." }, 400);
        }
        try {
          const deleted = await monetizationHandlers.deleteUser(env, body);
          return deleted ? json(deleted) : json({ error: "User not found." }, 404);
        } catch (err) {
          return json({ error: err?.message || "Could not delete user account." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/monetization/ai-keys") {
        if (request.method !== "POST") {
          return json({ error: "Method not allowed." }, 405, { Allow: "POST" });
        }
        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON payload." }, 400);
        }
        const provider = typeof body?.provider === "string" ? body.provider.trim().toLowerCase() : "";
        const lane = typeof body?.lane === "string" ? body.lane.trim().toLowerCase() : "";
        const label = typeof body?.label === "string" ? body.label.trim() : "";
        const apiKey = typeof body?.apiKey === "string" ? body.apiKey.trim() : "";
        if (!allowedAiProviders.has(provider) || !allowedAiLanes.has(lane) || label.length < 2 || apiKey.length < 8) {
          return json({ error: "Invalid AI key payload." }, 400);
        }
        try {
          return json(await monetizationHandlers.saveAiKey(env, body));
        } catch (err) {
          return json({ error: err?.message || "Could not save AI key." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/monetization/ai-keys/status") {
        if (request.method !== "POST") {
          return json({ error: "Method not allowed." }, 405, { Allow: "POST" });
        }
        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON payload." }, 400);
        }
        const keyId = typeof body?.keyId === "string" ? body.keyId.trim().toLowerCase() : "";
        const status = typeof body?.status === "string" ? body.status.trim().toLowerCase() : "";
        if (!monetizationUuidPattern.test(keyId) || !allowedAiKeyStatuses.has(status)) {
          return json({ error: "Invalid AI key status payload." }, 400);
        }
        try {
          const updated = await monetizationHandlers.toggleAiKey(env, body);
          return updated ? json(updated) : json({ error: "AI key not found." }, 404);
        } catch {
          return json({ error: "Could not update AI key status." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/ai-evals") {
        if (request.method !== "GET") {
          return json({ error: "Method not allowed." }, 405, { Allow: "GET" });
        }
        const agentType = url.searchParams.get("agent") ?? "all";
        const filter = url.searchParams.get("filter") ?? "all";
        const page = url.searchParams.get("page") ?? "1";
        const userId = url.searchParams.get("userId") ?? "";
        const siteId = url.searchParams.get("siteId") ?? "";
        const projectId = url.searchParams.get("projectId") ?? "";
        if (
          !allowedAgentTypes.has(agentType) ||
          !allowedEvalFilters.has(filter) ||
          !/^[1-9][0-9]{0,4}$/.test(page) ||
          Number(page) > 10000 ||
          (userId && !evalIdPattern.test(userId)) ||
          siteId.length > 64 ||
          projectId.length > 64
        ) {
          return json({ error: "Invalid AI evaluation query." }, 400);
        }
        try {
          const result = await loadAiEvals(env, {
            agentType,
            filter,
            page: Number(page),
            userId: userId || null,
            siteId: siteId || null,
            projectId: projectId || null,
          });
          return json(result);
        } catch {
          return json({ error: "AI evaluation logs are temporarily unavailable." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/ai-evals/triage") {
        if (request.method !== "POST") {
          return json({ error: "Method not allowed." }, 405, { Allow: "POST" });
        }
        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON payload." }, 400);
        }
        const id = typeof body?.id === "string" ? body.id.trim().toLowerCase() : "";
        const reviewStatus = typeof body?.reviewStatus === "string" ? body.reviewStatus.trim() : "";
        const reviewNote = typeof body?.reviewNote === "string" ? body.reviewNote.trim() : "";
        if (!evalIdPattern.test(id) || !allowedReviewStatuses.has(reviewStatus) || reviewNote.length > 1000) {
          return json({ error: "Invalid triage payload." }, 400);
        }
        try {
          const updated = await saveAiEvalTriage(env, { id, reviewStatus, reviewNote });
          if (!updated) return json({ error: "Evaluation log not found." }, 404);
          return json(updated);
        } catch {
          return json({ error: "Could not save triage update." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/account-page") {
        if (request.method !== "GET") return json({ error: "Method not allowed." }, 405, { Allow: "GET" });
        const id = url.searchParams.get("id") ?? "";
        const site = url.searchParams.get("site");
        const page = url.searchParams.get("page") ?? "1";
        if (!accountIdPattern.test(id) || (site !== null && !accountIdPattern.test(site)) ||
          !/^[1-9][0-9]{0,6}$/.test(page) || Number(page) > 1000000) {
          return json({ error: "Invalid account, site, or page." }, 400);
        }
        try {
          const fresh = url.searchParams.get("fresh") === "1";
          const [result, telemetry] = await Promise.all([
            loadPage(env, id, site, Number(page)),
            (fresh
              ? loadAccountTelemetry(env, id, site, fetch, { fresh: true })
              : loadAccountTelemetry(env, id, site)
            ).catch(() => null),
          ]);
          if (!result) return json({ error: "Account or site unavailable." }, 404);
          return json(telemetry?.configured ? { ...result, telemetry } : result);
        } catch {
          return json({ error: "Account details are temporarily unavailable." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/account-activity") {
        if (request.method !== "GET") return json({ error: "Method not allowed." }, 405, { Allow: "GET" });
        const id = url.searchParams.get("id") ?? "";
        if (!accountIdPattern.test(id)) return json({ error: "Invalid account ID." }, 400);
        try {
          const result = await loadActivity(env, id);
          return result ? json(result) : json({ error: "Account unavailable." }, 404);
        } catch {
          return json({ error: "Account activity is temporarily unavailable." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/accounts") {
        if (request.method !== "GET") {
          return json({ error: "Method not allowed." }, 405, { Allow: "GET" });
        }
        const page = url.searchParams.get("page") ?? "1";
        const search = url.searchParams.get("search") ?? "";
        const sort = url.searchParams.get("sort") ?? "last_signed_in";
        if (
          !/^[1-9][0-9]{0,6}$/.test(page) || Number(page) > 1000000 ||
          search.length > 120 ||
          !allowedAccountSorts.has(sort)
        ) {
          return json({ error: "Invalid account query." }, 400);
        }
        try {
          const hasFilter = search.trim().length > 0 || sort !== "last_signed_in";
          const [result, telemetryMap] = await Promise.all([
            hasFilter
              ? loadAccounts(env, Number(page), { search: search.trim(), sort })
              : loadAccounts(env, Number(page)),
            loadAccountsTelemetry(env).catch(() => new Map()),
          ]);
          if (result && Array.isArray(result.accounts) && telemetryMap && telemetryMap.size > 0) {
            result.accounts = result.accounts.map((acc) => {
              const t = telemetryMap.get(String(acc.id || "").toLowerCase());
              if (!t) return acc;
              return {
                ...acc,
                httpRequests30d: t.httpRequests30d,
                llmCalls: Math.max(Number(acc.llmCalls) || 0, t.llmCalls30d),
                llmTokens30d: t.llmTokens30d,
                llmUsdMicros30d: t.llmUsdMicros30d,
              };
            });
          }
          return json(result);
        } catch {
          return json({ error: "Account directory is temporarily unavailable." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/overview") {
        if (request.method !== "GET") {
          return json({ error: "Method not allowed." }, 405, { Allow: "GET" });
        }
        const fresh = url.searchParams.get("fresh") === "1";
        const reference = crypto.randomUUID();
        const started = performance.now();
        const report = (outcome) => log({
          event: "studio_admin_live_overview",
          reference,
          outcome,
          durationMs: Math.round(performance.now() - started),
        });
        let snapshot;
        let telemetry = null;
        let aiEvalsSummary = null;
        try {
          [snapshot, telemetry, aiEvalsSummary] = await Promise.all([
            loadLive(env),
            (fresh
              ? loadOverviewTelemetry(env, fetch, { fresh: true })
              : loadOverviewTelemetry(env)
            ).catch(() => null),
            loadAiEvalsSummary(env).catch(() => null),
          ]);
        } catch (error) {
          report(error instanceof LiveMetricsError ? error.code : "internal_error");
          return json({ error: "Live metrics are temporarily unavailable." }, 503, {
            "X-Studio-Admin-Reference": reference,
          });
        }
        report("ok");
        const payload = { ...snapshot };
        if (telemetry?.configured) payload.telemetry = telemetry;
        if (aiEvalsSummary) payload.aiEvalsSummary = aiEvalsSummary;
        return json(payload);
      }
      return serveDashboard(request, env);
    },
  };
}

export default createAdminWorker();
