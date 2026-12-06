export const accountIdPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;

async function fetchAccountData(env, rpc, parameters, fetcher) {
  const { ADMIN_SUPABASE_URL, ADMIN_SUPABASE_PUBLISHABLE_KEY, ADMIN_DIRECTORY_READ_KEY } = env;
  if (
    !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(ADMIN_SUPABASE_URL ?? "") ||
    !/^sb_publishable_[A-Za-z0-9_-]+$/.test(ADMIN_SUPABASE_PUBLISHABLE_KEY ?? "") ||
    !/^[a-f0-9]{64}$/.test(ADMIN_DIRECTORY_READ_KEY ?? "")
  ) throw new Error("Account directory configuration is incomplete.");

  const response = await fetcher(ADMIN_SUPABASE_URL + "/rest/v1/rpc/" + rpc, {
    method: "POST",
    headers: {
      apikey: ADMIN_SUPABASE_PUBLISHABLE_KEY,
      "Content-Type": "application/json",
      "X-Studio-Admin-Directory-Key": ADMIN_DIRECTORY_READ_KEY,
    },
    body: JSON.stringify(parameters),
    redirect: "manual",
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Account directory request failed.");
  return response.json();
}

export async function fetchLiveAccounts(env, page, fetcher = globalThis.fetch) {
  const data = await fetchAccountData(env, "studio_admin_account_directory_v1", { p_page: page }, fetcher);
  if (typeof data?.hasMore !== "boolean" || !Array.isArray(data.accounts) || data.accounts.length > 25) {
    throw new Error("Unexpected account directory response.");
  }
  const accounts = data.accounts.map((row) => {
    if (
      !row || typeof row.id !== "string" || !accountIdPattern.test(row.id) ||
      !(row.name === null || typeof row.name === "string" && row.name.length <= 320) ||
      !(row.email === null || typeof row.email === "string") ||
      typeof row.emailVerified !== "boolean" ||
      !Array.isArray(row.providers) || !row.providers.every((provider) => typeof provider === "string") ||
      ![row.createdAt, row.lastSignedInAt].every((date) => typeof date === "string" && Number.isFinite(Date.parse(date)))
    ) throw new Error("Unexpected account directory response.");
    const { id, name, email, emailVerified, providers, createdAt, lastSignedInAt } = row;
    return { id, name, email, emailVerified, providers, createdAt, lastSignedInAt };
  });
  return { accounts, hasMore: data.hasMore };
}

const activityKeys = ["writerCloudCopies", "keywords", "connectedSites", "sitemapUrls", "onPageAudits",
  "technicalAudits", "backlinks", "outreach", "websiteAgentEvents"];
const count = (value) => Number.isSafeInteger(value) && value >= 0;
const date = (value) => typeof value === "string" && Number.isFinite(Date.parse(value));
const text = (value, max) => typeof value === "string" && value.length <= max;
const invalid = () => new Error("Unexpected account activity response.");

function readCounts(data, keys) {
  return Object.fromEntries(keys.map((key) => {
    const row = data?.[key] ?? { total: 0, today: 0 };
    if (!count(row.total) || !count(row.today) || row.today > row.total) throw invalid();
    return [key, { total: row.total, today: row.today }];
  }));
}

export async function fetchLiveAccountActivity(env, userId, fetcher = globalThis.fetch) {
  const data = await fetchAccountData(env, "studio_admin_account_activity_details_v1", { p_user_id: userId }, fetcher);
  if (data === null) return null;
  if (!date(data?.asOf) || !["Free", "Pro Creator", "Pro Plus"].includes(data.plan) ||
      !Array.isArray(data.titles) || data.titles.length > 10 ||
      !Array.isArray(data.sites) || data.sites.length > 10 ||
      !Array.isArray(data.models) || data.models.length > 15) throw invalid();
  const titles = data.titles.map((row) => {
    if (!text(row?.title, 320) || !date(row.savedAt)) throw invalid();
    return { title: row.title, savedAt: row.savedAt };
  });
  const sites = data.sites.map((row) => {
    if (!row || !(text(row.name, 240) || row.name === null) ||
      !(row.domain === null || /^[a-zA-Z0-9.-]{1,253}$/.test(row.domain)) || !count(row.urlCount)) throw invalid();
    return { name: row.name, domain: row.domain, urlCount: row.urlCount };
  });
  const models = data.models.map((row) => {
    if (!text(row?.model, 128) || ![row.calls, row.today, row.withCostEstimate, row.costMicros, row.tokens].every(count) ||
      row.today > row.calls || row.withCostEstimate > row.calls) throw invalid();
    const { model, calls, today, withCostEstimate, costMicros, tokens } = row;
    return { model, calls, today, withCostEstimate, costMicros, tokens };
  });
  return { asOf: data.asOf, plan: data.plan, titles, sites, models,
    activity: readCounts(data.activity, activityKeys), builderCredits: readCounts(data.builderCredits, ["free", "pro"]) };
}
