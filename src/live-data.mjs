const errorMessages = {
  not_configured: "Live metrics are not configured.",
  upstream_timeout: "Live metrics request timed out.",
  upstream_unavailable: "Live metrics request failed.",
  upstream_rejected: "Live metrics request failed.",
  invalid_snapshot: "Unexpected live metrics response.",
};

export class LiveMetricsError extends Error {
  constructor(code) {
    super(errorMessages[code]);
    this.code = Object.hasOwn(errorMessages, code) ? code : "internal_error";
  }
}

function isCount(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

function normalizeDailySeries(raw) {
  if (raw === undefined) return undefined;
  if (!Array.isArray(raw) || raw.length > 30) throw new LiveMetricsError("invalid_snapshot");
  return raw.map((entry) => {
    if (
      !entry ||
      typeof entry.date !== "string" || !isoDatePattern.test(entry.date) ||
      !isCount(entry.signups) || !isCount(entry.signIns)
    ) throw new LiveMetricsError("invalid_snapshot");
    return { date: entry.date, signups: entry.signups, signIns: entry.signIns };
  });
}

function normalizeStudioTotals(raw) {
  if (raw === undefined) return undefined;
  const keys = ["websites", "brandProfiles", "articles", "trashedArticles", "socialDrafts", "keywords", "builderProjects"];
  if (!raw || typeof raw !== "object") throw new LiveMetricsError("invalid_snapshot");
  const out = {};
  for (const key of keys) {
    if (!isCount(raw[key])) throw new LiveMetricsError("invalid_snapshot");
    out[key] = raw[key];
  }
  return out;
}

function normalizePublicToolDetails(raw) {
  if (raw === undefined || !Array.isArray(raw)) return undefined;
  const out = [];
  for (const row of raw.slice(0, 60)) {
    if (!row || typeof row.id !== "string" || !/^[a-z0-9][a-z0-9-]{0,99}$/.test(row.id) || !isCount(row.runs)) {
      continue;
    }
    const lastUsedAt =
      typeof row.lastUsedAt === "string" && Number.isFinite(Date.parse(row.lastUsedAt))
        ? row.lastUsedAt
        : null;
    out.push({ id: row.id, runs: row.runs, lastUsedAt });
  }
  return out;
}

function normalizeRecentToolRuns(raw) {
  if (raw === undefined || !Array.isArray(raw)) return undefined;
  const out = [];
  for (const row of raw.slice(0, 50)) {
    if (!row || typeof row.toolId !== "string" || typeof row.createdAt !== "string") continue;
    out.push({
      id: typeof row.id === "number" ? row.id : out.length + 1,
      toolId: row.toolId,
      toolPath: typeof row.toolPath === "string" && row.toolPath.startsWith("/") ? row.toolPath : `/tools/${row.toolId}`,
      userEmail: typeof row.userEmail === "string" && row.userEmail.trim() ? row.userEmail.trim() : null,
      referrerHost: typeof row.referrerHost === "string" && row.referrerHost.trim() ? row.referrerHost.trim() : "direct",
      country: typeof row.country === "string" && row.country.trim() ? row.country.trim().toUpperCase() : null,
      deviceType: typeof row.deviceType === "string" && row.deviceType.trim() ? row.deviceType.trim() : "desktop",
      trafficClass: row.trafficClass === "bot-suspect" ? "bot-suspect" : "human",
      createdAt: row.createdAt,
    });
  }
  return out;
}

async function callSnapshotRpc(env, rpcName, fetcher, signal) {
  return fetcher(env.ADMIN_SUPABASE_URL + "/rest/v1/rpc/" + rpcName, {
    method: "POST",
    headers: {
      apikey: env.ADMIN_SUPABASE_PUBLISHABLE_KEY,
      "Content-Type": "application/json",
      "X-Studio-Admin-Read-Key": env.ADMIN_METRICS_READ_KEY,
    },
    body: "{}",
    cache: "no-store",
    redirect: "manual",
    signal,
  });
}

export async function fetchLiveOverview(env, fetcher = globalThis.fetch) {
  const { ADMIN_SUPABASE_URL, ADMIN_SUPABASE_PUBLISHABLE_KEY, ADMIN_METRICS_READ_KEY } = env;
  if (
    !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(ADMIN_SUPABASE_URL ?? "") ||
    !/^sb_publishable_[A-Za-z0-9_-]+$/.test(ADMIN_SUPABASE_PUBLISHABLE_KEY ?? "") ||
    !/^[a-f0-9]{64}$/.test(ADMIN_METRICS_READ_KEY ?? "")
  ) throw new LiveMetricsError("not_configured");

  const signal = AbortSignal.timeout(5000);
  let response;
  try {
    response = await callSnapshotRpc(env, "studio_admin_live_snapshot_v5", fetcher, signal);
    if (response.status === 404) {
      response = await callSnapshotRpc(env, "studio_admin_live_snapshot_v4", fetcher, signal);
    }
  } catch {
    throw new LiveMetricsError(signal.aborted ? "upstream_timeout" : "upstream_unavailable");
  }
  if (!response.ok) {
    throw new LiveMetricsError(response.status >= 500 ? "upstream_unavailable" : "upstream_rejected");
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new LiveMetricsError(signal.aborted ? "upstream_timeout" : "invalid_snapshot");
  }
  const asOf = data?.asOf;
  const totals = {
    accounts: data?.accounts,
    signupsToday: data?.signupsToday,
    toolRuns: data?.toolRuns,
  };
  const accountActivity = {
    signedInEver: data?.accountActivity?.signedInEver,
    signedInToday: data?.accountActivity?.signedInToday,
    signedInLastSevenDays: data?.accountActivity?.signedInLastSevenDays,
  };
  const toolBreakdown = data?.usage?.toolBreakdown;
  const agency = data?.usage?.agency;
  const jobs = {
    drafting: agency?.jobs?.drafting,
    approved: agency?.jobs?.approved,
    published: agency?.jobs?.published,
    blocked: agency?.jobs?.blocked,
    other: agency?.jobs?.other,
  };
  const recordedEntitlements = data?.billing?.recordedEntitlements;
  const planCounts = {
    free: data?.billing?.planCounts?.free,
    proCreator: data?.billing?.planCounts?.proCreator,
    proPlus: data?.billing?.planCounts?.proPlus,
  };
  const ids = new Set();
  if (
    typeof asOf !== "string" || !Number.isFinite(Date.parse(asOf)) ||
    !Object.values(totals).every(isCount) || totals.signupsToday > totals.accounts ||
    !Object.values(accountActivity).every(isCount) ||
    accountActivity.signedInToday > accountActivity.signedInLastSevenDays ||
    accountActivity.signedInLastSevenDays > accountActivity.signedInEver ||
    accountActivity.signedInEver > totals.accounts ||
    !isCount(agency?.tokenEntries) || !isCount(agency?.totalTokens) ||
    !Object.values(jobs).every(isCount) ||
    !Object.values(planCounts).every(isCount) || !isCount(recordedEntitlements) ||
    planCounts.proCreator + planCounts.proPlus + planCounts.free !== totals.accounts ||
    recordedEntitlements < planCounts.proCreator + planCounts.proPlus || recordedEntitlements > totals.accounts ||
    !Array.isArray(toolBreakdown) || toolBreakdown.length > 10
  ) throw new LiveMetricsError("invalid_snapshot");
  const tools = toolBreakdown.map((row) => {
    if (
      typeof row?.id !== "string" || !/^[a-z0-9][a-z0-9-]{0,99}$/.test(row.id) ||
      !isCount(row.runs) || row.runs === 0 || ids.has(row.id)
    ) throw new LiveMetricsError("invalid_snapshot");
    ids.add(row.id);
    return { id: row.id, runs: row.runs };
  });
  if (tools.reduce((sum, tool) => sum + tool.runs, 0) > totals.toolRuns) {
    throw new LiveMetricsError("invalid_snapshot");
  }

  const dailySeries = normalizeDailySeries(data?.dailySeries);
  const studioTotals = normalizeStudioTotals(data?.studioTotals);
  const publicToolDetails = normalizePublicToolDetails(data?.publicToolDetails);
  const recentToolRuns = normalizeRecentToolRuns(data?.recentToolRuns);

  return {
    mode: "live",
    asOf,
    totals,
    accountActivity,
    billing: { recordedEntitlements, planCounts },
    usage: { toolBreakdown: tools, agency: { tokenEntries: agency.tokenEntries, totalTokens: agency.totalTokens, jobs } },
    ...(dailySeries ? { dailySeries } : {}),
    ...(studioTotals ? { studioTotals } : {}),
    ...(publicToolDetails ? { publicToolDetails } : {}),
    ...(recentToolRuns ? { recentToolRuns } : {}),
  };
}
