export const accountIdPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
export const allowedAccountSorts = new Set(["last_signed_in", "newest", "most_active"]);

async function callAccountRpc(env, rpc, parameters, fetcher) {
  const { ADMIN_SUPABASE_URL, ADMIN_SUPABASE_PUBLISHABLE_KEY, ADMIN_DIRECTORY_READ_KEY } = env;
  if (
    !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(ADMIN_SUPABASE_URL ?? "") ||
    !/^sb_publishable_[A-Za-z0-9_-]+$/.test(ADMIN_SUPABASE_PUBLISHABLE_KEY ?? "") ||
    !/^[a-f0-9]{64}$/.test(ADMIN_DIRECTORY_READ_KEY ?? "")
  ) throw new Error("Account directory configuration is incomplete.");

  return fetcher(ADMIN_SUPABASE_URL + "/rest/v1/rpc/" + rpc, {
    method: "POST",
    headers: {
      apikey: ADMIN_SUPABASE_PUBLISHABLE_KEY,
      "Content-Type": "application/json",
      "X-Studio-Admin-Directory-Key": ADMIN_DIRECTORY_READ_KEY,
    },
    body: JSON.stringify(parameters),
    redirect: "manual",
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
  });
}

async function fetchAccountData(env, rpc, parameters, fetcher, fallback) {
  let response = await callAccountRpc(env, rpc, parameters, fetcher);
  if (response.status === 404 && fallback) {
    response = await callAccountRpc(env, fallback.rpc, fallback.parameters, fetcher);
  }
  if (!response.ok) throw new Error("Account directory request failed.");
  return response.json();
}

const activityKeys = ["writerCloudCopies", "keywords", "connectedSites", "sitemapUrls", "onPageAudits",
  "technicalAudits", "backlinks", "outreach", "websiteAgentEvents"];
const count = (value) => Number.isSafeInteger(value) && value >= 0;
const date = (value) => typeof value === "string" && Number.isFinite(Date.parse(value));
const text = (value, max) => typeof value === "string" && value.length <= max;
const invalid = () => new Error("Unexpected account activity response.");
const allowedPlans = new Set(["Free", "Starter", "Pro", "Agency", "Unlimited", "Pro Creator", "Pro Plus"]);
const allowedWorkspaceTypes = new Set(["website", "brand_profile"]);
const allowedArticleStatuses = new Set(["written", "scheduled", "in-progress", "brief", "published", "trashed"]);
const allowedSocialOrigins = new Set(["studio_draft", "writer_pack"]);

export async function fetchLiveAccounts(env, page, optionsOrFetcher = {}, maybeFetcher) {
  const isLegacyFetcher = typeof optionsOrFetcher === "function";
  const options = isLegacyFetcher ? {} : (optionsOrFetcher ?? {});
  const fetcher = isLegacyFetcher ? optionsOrFetcher : (maybeFetcher ?? globalThis.fetch);
  const search = typeof options.search === "string" ? options.search.trim().slice(0, 120) : "";
  const sort = allowedAccountSorts.has(options.sort) ? options.sort : "last_signed_in";

  const data = await fetchAccountData(
    env,
    "studio_admin_account_directory_v2",
    { p_page: page, p_search: search || null, p_sort: sort },
    fetcher,
    { rpc: "studio_admin_account_directory_v1", parameters: { p_page: page } },
  );

  if (typeof data?.hasMore !== "boolean" || !Array.isArray(data.accounts) || data.accounts.length > 25) {
    throw new Error("Unexpected account directory response.");
  }
  if (data.totalMatches !== undefined && !count(data.totalMatches)) {
    throw new Error("Unexpected account directory response.");
  }

  const accounts = data.accounts.map((row) => {
    if (
      !row || typeof row.id !== "string" || !accountIdPattern.test(row.id) ||
      !(row.name === null || typeof row.name === "string" && row.name.length <= 320) ||
      !(row.email === null || typeof row.email === "string") ||
      typeof row.emailVerified !== "boolean" ||
      !Array.isArray(row.providers) || !row.providers.every((provider) => typeof provider === "string") ||
      ![row.createdAt, row.lastSignedInAt].every((d) => typeof d === "string" && Number.isFinite(Date.parse(d)))
    ) throw new Error("Unexpected account directory response.");

    const base = {
      id: row.id,
      name: row.name,
      email: row.email,
      emailVerified: row.emailVerified,
      providers: row.providers,
      createdAt: row.createdAt,
      lastSignedInAt: row.lastSignedInAt,
    };

    if (row.plan !== undefined) {
      if (
        !allowedPlans.has(row.plan) ||
        ![row.websitesCount, row.brandProfilesCount, row.articlesCount, row.socialPostsCount, row.llmCalls].every(count)
      ) throw new Error("Unexpected account directory response.");
      return {
        ...base,
        plan: row.plan,
        websitesCount: row.websitesCount,
        brandProfilesCount: row.brandProfilesCount,
        articlesCount: row.articlesCount,
        socialPostsCount: row.socialPostsCount,
        llmCalls: row.llmCalls,
      };
    }

    return base;
  });

  return {
    accounts,
    hasMore: data.hasMore,
    ...(data.totalMatches !== undefined ? { totalMatches: data.totalMatches } : {}),
  };
}

function readCounts(data, keys) {
  return Object.fromEntries(keys.map((key) => {
    const row = data?.[key] ?? { total: 0, today: 0 };
    if (!count(row.total) || !count(row.today) || row.today > row.total) throw invalid();
    return [key, { total: row.total, today: row.today }];
  }));
}

export async function fetchLiveAccountActivity(env, userId, fetcher = globalThis.fetch) {
  const data = await fetchAccountData(env, "studio_admin_account_activity_details_v1", { p_user_id: userId }, fetcher);
  return normalizeActivity(data);
}

function normalizeActivity(data) {
  if (data === null) return null;
  if (!date(data?.asOf) || !Array.isArray(data.titles) || data.titles.length > 10 ||
      (data.sites !== undefined && (!Array.isArray(data.sites) || data.sites.length > 10)) ||
      !Array.isArray(data.models) || data.models.length > 15) throw invalid();
  const titles = data.titles.map((row) => {
    if (!text(row?.title, 320) || !date(row.savedAt)) throw invalid();
    return { title: row.title, savedAt: row.savedAt };
  });
  const sites = (data.sites ?? []).map((row) => {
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
  return {
    asOf: data.asOf,
    plan: data.plan,
    titles,
    sites,
    models,
    activity: readCounts(data.activity, activityKeys),
    builderCredits: readCounts(data.builderCredits, ["free", "pro"]),
  };
}

function rowsOf(value, max, map) {
  if (!Array.isArray(value) || value.length > max) throw invalid();
  return value.map(map);
}

function normalizeSocialProfiles(raw) {
  if (raw === undefined) return undefined;
  return rowsOf(raw, 6, (item) => {
    if (!item || !text(item.platform, 60) || !text(item.handle, 200)) throw invalid();
    return { platform: item.platform, handle: item.handle };
  });
}

function siteInfo(row) {
  if (!accountIdPattern.test(row?.id ?? "") || !(row.name === null || text(row.name, 240)) ||
    !(row.domain === null || /^[a-zA-Z0-9.-]{1,253}$/.test(row.domain)) ||
    ![row.urls, row.articles, row.keywords].every(count)) throw invalid();
  const base = {
    id: row.id,
    name: row.name,
    domain: row.domain,
    urls: row.urls,
    articles: row.articles,
    keywords: row.keywords,
  };
  if (row.workspaceType !== undefined) {
    if (!allowedWorkspaceTypes.has(row.workspaceType)) throw invalid();
    base.workspaceType = row.workspaceType;
  }
  if (row.niche !== undefined) {
    if (!(row.niche === null || text(row.niche, 200))) throw invalid();
    base.niche = row.niche;
  }
  if (row.socialProfiles !== undefined) {
    base.socialProfiles = normalizeSocialProfiles(row.socialProfiles);
  }
  return base;
}

function itemAt(row, key, max) {
  if (!row || !(row[key] === null || text(row[key], max)) || !date(row.at)) throw invalid();
  return { [key]: row[key], at: row.at };
}

function normalizeArticleRow(row) {
  const base = itemAt(row, "title", 320);
  if (typeof row.id === "string" && row.id.trim().length > 0 && row.id.length <= 80) {
    base.id = row.id.trim();
  }
  if (typeof row.projectId === "string" && row.projectId.trim().length > 0 && row.projectId.length <= 80) {
    base.projectId = row.projectId.trim();
  }
  if (row.status !== undefined) {
    if (!allowedArticleStatuses.has(row.status)) throw invalid();
    base.status = row.status;
  }
  if (row.wordCount !== undefined) {
    if (!count(row.wordCount)) throw invalid();
    base.wordCount = row.wordCount;
  }
  if (row.keyword !== undefined) {
    if (!(row.keyword === null || text(row.keyword, 240))) throw invalid();
    base.keyword = row.keyword;
  }
  if (row.workspaceName !== undefined) {
    if (!(row.workspaceName === null || text(row.workspaceName, 200))) throw invalid();
    base.workspaceName = row.workspaceName;
  }
  if (row.workspaceType !== undefined) {
    if (!allowedWorkspaceTypes.has(row.workspaceType)) throw invalid();
    base.workspaceType = row.workspaceType;
  }
  return base;
}

const channelNames = new Set(["LinkedIn", "Facebook", "Instagram", "X", "Threads", "Pinterest",
  "Reddit", "Quora", "YouTube", "TikTok", "Email"]);
const seoKinds = new Set(["on-page", "technical", "off-page", "outreach"]);

function normalizeSocialPosts(raw) {
  if (raw === undefined) return undefined;
  return rowsOf(raw, 50, (row) => {
    if (
      !row ||
      !(channelNames.has(row.platform) || row.platform === "Social") ||
      !text(row.title, 320) ||
      !allowedSocialOrigins.has(row.origin) ||
      !text(row.source, 60) ||
      !(row.workspaceName === null || text(row.workspaceName, 200)) ||
      !date(row.at)
    ) throw invalid();
    return {
      platform: row.platform,
      title: row.title,
      origin: row.origin,
      source: row.source,
      workspaceName: row.workspaceName,
      at: row.at,
    };
  });
}

function normalizeWorkspaceSummary(raw) {
  if (raw === undefined) return undefined;
  const keys = ["websites", "brandProfiles", "articles", "trashedArticles", "socialPosts"];
  if (!raw || typeof raw !== "object") throw invalid();
  const out = {};
  for (const key of keys) {
    if (!count(raw[key])) throw invalid();
    out[key] = raw[key];
  }
  return out;
}

function normalizeWorkspaces(data) {
  const socialPosts = normalizeSocialPosts(data.socialPosts);
  const workspaceSummary = normalizeWorkspaceSummary(data.workspaceSummary);
  return {
    channels: rowsOf(data.channels, 11, (row) => {
      if (!channelNames.has(row?.platform) || !count(row.studioDrafts) || !count(row.writerCopies) ||
        !(row.lastSavedAt === null || date(row.lastSavedAt))) throw invalid();
      const { platform, studioDrafts, writerCopies, lastSavedAt } = row;
      return { platform, studioDrafts, writerCopies, lastSavedAt };
    }),
    news: rowsOf(data.news, 20, (row) => {
      if (!row || !(row.status === null || text(row.status, 80))) throw invalid();
      return { ...itemAt(row, "title", 320), status: row.status };
    }),
    seo: rowsOf(data.seo, 80, (row) => {
      if (!seoKinds.has(row?.kind) || !date(row.at) ||
        !(row.score === null || typeof row.score === "number" && Number.isFinite(row.score))) throw invalid();
      return { kind: row.kind, at: row.at, score: row.score };
    }),
    ...(socialPosts ? { socialPosts } : {}),
    ...(workspaceSummary ? { workspaceSummary } : {}),
  };
}

export async function fetchLiveAccountPage(env, userId, siteId, page, fetcher = globalThis.fetch) {
  const params = { p_user_id: userId, p_site_id: siteId, p_page: page };
  const data = await fetchAccountData(
    env,
    "studio_admin_account_workspaces_v2",
    params,
    fetcher,
    { rpc: "studio_admin_account_workspaces_v1", parameters: params },
  );
  if (data === null) return null;
  const { profile, asOf } = data;
  if (!profile || !(profile.name === null || text(profile.name, 320)) ||
    !(profile.email === null || text(profile.email, 320)) || !date(asOf)) throw invalid();
  const identity = { name: profile.name, email: profile.email };
  const workspaces = normalizeWorkspaces(data);
  const plan = data.plan !== undefined ? (allowedPlans.has(data.plan) ? data.plan : (() => { throw invalid(); })()) : undefined;

  if (siteId) {
    const website = siteInfo(data.website);
    const fields = ["onPageAudits", "technicalAudits", "backlinks", "outreach", "modelEntries"];
    if (website.id !== siteId || !fields.every((key) => count(data.website[key]))) throw invalid();
    const siteActivity = Object.fromEntries(fields.map((key) => [key, data.website[key]]));
    return {
      profile: identity,
      asOf,
      ...(plan ? { plan } : {}),
      website,
      siteActivity,
      ...workspaces,
      articles: rowsOf(data.articles, 25, normalizeArticleRow),
      keywords: rowsOf(data.keywords, 25, (row) => itemAt(row, "keyword", 320)),
    };
  }

  if (!count(data.builderTotal) || !count(data.modelEntries)) throw invalid();
  const { activity, titles, models, builderCredits } = normalizeActivity(data);
  const articles = data.articles !== undefined ? rowsOf(data.articles, 25, normalizeArticleRow) : undefined;

  return {
    profile: identity,
    asOf,
    ...(plan ? { plan } : {}),
    ...(data.builderCredits !== undefined ? { builderCredits } : {}),
    activity,
    titles,
    ...(articles ? { articles } : {}),
    models,
    ...workspaces,
    builderTotal: data.builderTotal,
    modelEntries: data.modelEntries,
    websites: rowsOf(data.websites, 25, siteInfo),
    builderSites: rowsOf(data.builderSites, 25, (row) => {
      if (!row || !(row.name === null || text(row.name, 240)) ||
        typeof row.published !== "boolean" || !date(row.updatedAt)) throw invalid();
      return { name: row.name, published: row.published, updatedAt: row.updatedAt };
    }),
    recent: rowsOf(data.recent, 20, (row) => itemAt(row, "category", 80)),
  };
}
