export const evalIdPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
export const allowedAgentTypes = new Set(["all", "public_ai", "studio_ai", "article_ai"]);
export const allowedEvalFilters = new Set([
  "all",
  "flagged",
  "thumbs_down",
  "errors",
  "mistakes",
  "unreviewed",
  "fixed",
]);
export const allowedReviewStatuses = new Set(["unreviewed", "good", "mistake", "fixed"]);

async function callEvalRpc(env, rpc, parameters, fetcher = globalThis.fetch) {
  const { ADMIN_SUPABASE_URL, ADMIN_SUPABASE_PUBLISHABLE_KEY, ADMIN_DIRECTORY_READ_KEY } = env;
  if (
    !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(ADMIN_SUPABASE_URL ?? "") ||
    !/^sb_publishable_[A-Za-z0-9_-]+$/.test(ADMIN_SUPABASE_PUBLISHABLE_KEY ?? "") ||
    !/^[a-f0-9]{64}$/.test(ADMIN_DIRECTORY_READ_KEY ?? "")
  ) {
    throw new Error("AI eval configuration is incomplete.");
  }

  return fetcher(`${ADMIN_SUPABASE_URL}/rest/v1/rpc/${rpc}`, {
    method: "POST",
    headers: {
      apikey: ADMIN_SUPABASE_PUBLISHABLE_KEY,
      "Content-Type": "application/json",
      "X-Studio-Admin-Directory-Key": ADMIN_DIRECTORY_READ_KEY,
    },
    body: JSON.stringify(parameters),
    redirect: "manual",
    cache: "no-store",
    signal: AbortSignal.timeout(7000),
  });
}

export async function fetchLiveAiEvalsSummary(env, options = {}, fetcher = globalThis.fetch) {
  const userId =
    typeof options.userId === "string" && evalIdPattern.test(options.userId)
      ? options.userId.toLowerCase()
      : null;
  const siteId =
    typeof options.siteId === "string" && options.siteId.trim().length > 0 && options.siteId.length <= 64
      ? options.siteId.trim()
      : null;
  const projectId =
    typeof options.projectId === "string" && options.projectId.trim().length > 0 && options.projectId.length <= 64
      ? options.projectId.trim()
      : null;

  const res = await callEvalRpc(
    env,
    "studio_admin_ai_eval_summary_v1",
    {
      p_days: 30,
      p_user_id: userId,
      p_site_id: siteId,
      p_project_id: projectId,
    },
    fetcher,
  );
  if (!res.ok) return null;
  return res.json();
}

export async function fetchLiveAiEvals(env, options = {}, fetcher = globalThis.fetch) {
  const agentType = allowedAgentTypes.has(options.agentType) ? options.agentType : "all";
  const filter = allowedEvalFilters.has(options.filter) ? options.filter : "all";
  const page = Number.isInteger(options.page) && options.page >= 1 ? options.page : 1;
  const userId =
    typeof options.userId === "string" && evalIdPattern.test(options.userId)
      ? options.userId.toLowerCase()
      : null;
  const siteId =
    typeof options.siteId === "string" && options.siteId.trim().length > 0 && options.siteId.length <= 64
      ? options.siteId.trim()
      : null;
  const projectId =
    typeof options.projectId === "string" && options.projectId.trim().length > 0 && options.projectId.length <= 64
      ? options.projectId.trim()
      : null;

  const [summaryRes, listRes] = await Promise.all([
    callEvalRpc(
      env,
      "studio_admin_ai_eval_summary_v1",
      {
        p_days: 30,
        p_user_id: userId,
        p_site_id: siteId,
        p_project_id: projectId,
      },
      fetcher,
    ),
    callEvalRpc(
      env,
      "studio_admin_ai_eval_list_v1",
      {
        p_agent_type: agentType === "all" ? null : agentType,
        p_filter: filter,
        p_user_id: userId,
        p_site_id: siteId,
        p_page: page,
        p_project_id: projectId,
      },
      fetcher,
    ),
  ]);

  if (summaryRes.status === 404 || listRes.status === 404) {
    return {
      configured: false,
      migrationRequired: true,
      summary: {
        days: 30,
        totalTurns: 0,
        flaggedTurns: 0,
        thumbsDownTurns: 0,
        errorTurns: 0,
        mistakeTurns: 0,
        reviewedTurns: 0,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        estCostUsd: 0,
        llmCalls: 0,
        byAgent: [
          { agentType: "public_ai", total: 0, flagged: 0, thumbsDown: 0, errors: 0, mistakes: 0, avgLatencyMs: 0, totalTokens: 0, estCostUsd: 0, llmCalls: 0 },
          { agentType: "studio_ai", total: 0, flagged: 0, thumbsDown: 0, errors: 0, mistakes: 0, avgLatencyMs: 0, totalTokens: 0, estCostUsd: 0, llmCalls: 0 },
          { agentType: "article_ai", total: 0, flagged: 0, thumbsDown: 0, errors: 0, mistakes: 0, avgLatencyMs: 0, totalTokens: 0, estCostUsd: 0, llmCalls: 0 },
        ],
      },
      page,
      hasMore: false,
      items: [],
    };
  }

  if (!summaryRes.ok || !listRes.ok) {
    throw new Error("AI evaluation query failed.");
  }

  const [summary, list] = await Promise.all([summaryRes.json(), listRes.json()]);
  return {
    configured: true,
    migrationRequired: false,
    summary,
    page: list?.page ?? page,
    hasMore: Boolean(list?.hasMore),
    items: Array.isArray(list?.items) ? list.items : [],
  };
}

export async function triageLiveAiEval(env, payload, fetcher = globalThis.fetch) {
  const id = typeof payload?.id === "string" ? payload.id.trim().toLowerCase() : "";
  const reviewStatus = typeof payload?.reviewStatus === "string" ? payload.reviewStatus.trim() : "";
  const reviewNote = typeof payload?.reviewNote === "string" ? payload.reviewNote.trim().slice(0, 1000) : "";

  if (!evalIdPattern.test(id) || !allowedReviewStatuses.has(reviewStatus)) {
    throw new Error("Invalid triage payload.");
  }

  const response = await callEvalRpc(
    env,
    "studio_admin_ai_eval_triage_v1",
    {
      p_id: id,
      p_review_status: reviewStatus,
      p_review_note: reviewNote || null,
    },
    fetcher,
  );

  if (!response.ok) {
    throw new Error("Could not update triage status.");
  }

  const data = await response.json();
  if (!data || data.ok !== true) {
    return null;
  }
  return data;
}
