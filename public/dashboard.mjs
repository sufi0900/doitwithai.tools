const $ = (id) => document.getElementById(id);
const integer = new Intl.NumberFormat("en");
const shortDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });
const longDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const formatDate = (value, formatter = shortDate) => formatter.format(new Date(value + "T00:00:00Z"));
const descriptions = {
  overview: ["Overview", "Executive summary of accounts, workspaces, content output, and global API & LLM activity."],
  "api-llm": ["API & LLM Telemetry", "Global HTTP, LLM, and AI image activity, minute-by-minute live history, models, and top routes."],
  "ai-agents": ["AI Agents Evaluation", "Privacy-safe AI chat logs (30-day retention), automatic Watchdog mistake flags, and owner triage across Public, Studio, and Article AI."],
  tools: ["Public Tools", "Public Pool free tools usage, recorded runs, and Public AI Agent activity."],
  accounts: ["Accounts", "Search users, compare workspace activity, and inspect websites, brand profiles, articles, and social posts."],
  inbox: ["Contact Inbox", "Self-hosted website inquiries, Studio support messages, automatic spam triage, and sender blocklist."],
  monetization: ["Monetization & AI Keys", "Free vs. Paid tiers, 1-click user plan overrides, quota adjustments, and encrypted AI key pools."],
  "founder-hub": ["Founder Hub", "Chronological sprint archive, flashbacks & memories, architectural decisions, blueprints, and SEO workbooks."],
};
const minuteTime = new Intl.DateTimeFormat("en", {
  hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Karachi",
});

let snapshot;
let pendingRequest;
let activeView = "overview";
let activeApiTab = "live";
let activeEvalAgent = "all";
let activeEvalFilter = "all";
let activeEvalPage = 1;
let evalRequest;
let accountRequest;
let searchDebounce;
const accountPageId = /^\/accounts\/([a-f0-9-]+)$/.exec(location.pathname)?.[1];
const accountDate = new Intl.DateTimeFormat("en", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi",
});
const dollars = new Intl.NumberFormat("en", {
  style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 6,
});

/* Theme Management (Dark Mode default + Light Mode toggle) */
const THEME_KEY = "studio_admin_theme";
function applyTheme(theme) {
  const resolved = theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = resolved;
  const label = $("theme-label");
  if (label) label.textContent = resolved === "dark" ? "Light mode" : "Dark mode";
  try {
    localStorage.setItem(THEME_KEY, resolved);
  } catch {
    /* ignore storage errors */
  }
}

function initTheme() {
  let saved = "dark";
  try {
    saved = localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
  } catch {
    saved = "dark";
  }
  applyTheme(saved);
  $("theme-toggle")?.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
  });
}

function element(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}

function set(id, ...children) {
  $(id).replaceChildren(...children);
}

function initialsOf(name, email) {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function pill(text, tone = "neutral") {
  return element("span", text, "pill pill-" + tone);
}

function planBadge(plan) {
  const cls = plan === "Pro Plus" ? "plan-pill pro-plus" : plan === "Pro Creator" ? "plan-pill pro-creator" : "plan-pill";
  return element("span", plan || "Free", cls);
}

function statusPill(status) {
  const map = {
    written: ["Written", "written"],
    published: ["Published", "published"],
    scheduled: ["Scheduled", "scheduled"],
    "in-progress": ["In Progress", "in-progress"],
    brief: ["Brief", "brief"],
    trashed: ["Trashed", "trashed"],
  };
  const [label, tone] = map[status] ?? [status || "Saved", "neutral"];
  return pill(label, tone);
}

function workspaceBadge(type) {
  return type === "brand_profile" ? pill("Brand Profile", "profile") : pill("Website", "website");
}

function table(columns, rows, empty, compact = false) {
  if (!rows.length) return element("p", empty, "empty");
  const wrap = element("div", undefined, compact ? "table-wrap compact" : "table-wrap");
  const data = element("table");
  const head = data.createTHead().insertRow();
  for (const column of columns) {
    const label = element("th", column);
    label.scope = "col";
    head.append(label);
  }
  const body = data.createTBody();
  for (const row of rows) {
    const tr = body.insertRow();
    row.forEach((content, index) => {
      const td = tr.insertCell();
      td.dataset.label = columns[index];
      td.append(content);
    });
  }
  wrap.append(data);
  return wrap;
}

function accountLink(account) {
  const button = element("button", account.name, "account-link");
  button.type = "button";
  button.addEventListener("click", () => showAccount(account));
  return button;
}

function showAccount(account) {
  $("detail-title").textContent = account.name;
  $("detail-subtitle").textContent = account.id + " · " + account.emailHost;
  const fields = [
    ["Plan", account.plan], ["Access", account.access],
    ["Joined", formatDate(account.joined, longDate)], ["Last sign-in", formatDate(account.lastSignIn, longDate)],
    ["Connected sites", integer.format(account.sites)], ["Primary domain", account.domain ?? "No connected domain"],
    ["Articles used", account.articlesUsed + " of " + account.articleLimit],
    ["Articles left", integer.format(account.articleLimit - account.articlesUsed)],
    ["Allowance window", account.plan === "Free" ? "Lifetime" : "Current plan period"],
    ["Signed-in tool runs", integer.format(account.toolRuns)],
  ];
  set("detail-fields", ...fields.map(([label, value]) => {
    const row = element("div");
    row.append(element("dt", label), element("dd", value));
    return row;
  }));
  $("account-detail").showModal();
}

function renderBarChart(series, chartId, dataId, summaryId, tzLabel) {
  if (!series.length) return;
  const high = Math.max(4, Math.ceil(Math.max(...series.flatMap(({ signIns, signups }) => [signIns, signups])) / 4) * 4);
  const axis = element("div", undefined, "axis");
  for (let line = 4; line >= 0; line--) axis.append(element("span", String(high * line / 4)));
  const plot = element("div", undefined, "plot");
  const days = series.length;
  const labelEvery = days <= 7 ? 1 : days <= 14 ? 2 : 5;
  series.forEach(({ date, signIns, signups }, index) => {
    const group = element("div", undefined, "chart-group");
    const pair = element("div", undefined, "bar-pair");
    for (const [value, type] of [[signIns, "signins"], [signups, "signups"]]) {
      const bar = element("span", undefined, "bar " + type);
      bar.style.height = (value / high * 100) + "%";
      pair.append(bar);
    }
    const label = (index % labelEvery === 0 && index < days - labelEvery) || index === days - 1;
    group.title = formatDate(date) + " · " + signIns + " sign-ins · " + signups + " new accounts";
    group.append(pair, element("span", label ? formatDate(date) : "", "axis-label"));
    plot.append(group);
  });
  $(summaryId).textContent = formatDate(series[0].date) + " – " + formatDate(series.at(-1).date) + " · " + tzLabel;
  set(chartId, axis, plot);
  set(dataId, table(["Date", "Sign-ins", "New accounts"], [...series].reverse().map((day) => [
    formatDate(day.date), integer.format(day.signIns), integer.format(day.signups),
  ]), "", true));
}

function buildMetricCard([label, value, note, icon, href]) {
  const card = href ? element("a", undefined, "metric metric-link") : element("article", undefined, "metric");
  if (href) card.href = href;
  const heading = element("div", undefined, "metric-label");
  const mark = element("span", undefined, "metric-mark " + icon);
  mark.setAttribute("aria-hidden", "true");
  heading.append(element("h2", label), mark);
  const display = typeof value === "string" ? value : integer.format(value);
  card.append(heading, element("strong", display), element("p", note));
  return card;
}

function renderMetrics() {
  const { totals, days, accountActivity, telemetry: t } = snapshot;
  const metrics = snapshot.mode === "live" ? [
    ["Registered accounts", totals.accounts, integer.format(totals.signupsToday) + " new today · " + integer.format(accountActivity.signedInEver) + " ever signed in", "activity-mark", "/#accounts"],
    ["Active over 7 days", accountActivity.signedInLastSevenDays, integer.format(accountActivity.signedInToday) + " signed in today (PKT)", "new-mark", "/#accounts"],
    ["LLM API calls (30d)", t?.llmCalls30d ?? 0, integer.format(t?.llmCalls24h ?? 0) + " in 24h · " + integer.format(t?.imageCalls30d ?? 0) + " AI images →", "paying-mark", "/#api-llm"],
    ["Tracked HTTP (30d)", t?.httpRequests30d ?? 0, integer.format(t?.httpRequests24h ?? 0) + " in 24h" + (t?.edgeRequests30d ? " · " + integer.format(t.edgeRequests30d) + " Edge" : "") + " →", "activity-mark", "/#api-llm"],
    ["LLM Tokens (30d)", t?.llmTokens30d ?? 0, formatUsdMicros(t?.llmUsdMicros30d ?? 0) + " est. · " + integer.format(t?.llmTokens24h ?? 0) + " in 24h →", "paying-mark", "/#api-llm"],
    [
      "AI Agent Queries (30d)",
      snapshot.aiEvalsSummary?.totalTurns ?? 0,
      snapshot.aiEvalsSummary
        ? `${integer.format(snapshot.aiEvalsSummary.totalTokens ?? 0)} tokens · ${dollars.format(Number(snapshot.aiEvalsSummary.estCostUsd) || 0)} · Inspect →`
        : "Public · Studio · Article AI →",
      "activity-mark",
      "/#ai-agents",
    ],
    ["Public tool runs", totals.toolRuns, "All-time completions · View Public Tools →", "runs-mark", "/#tools"],
  ] : [
    ["Sign-ins today", totals.signInsToday, integer.format(totals.signInsInRange) + " in the last " + days + " days", "activity-mark"],
    ["New accounts today", totals.signupsToday, integer.format(totals.signupsInRange) + " in the last " + days + " days", "new-mark"],
    ["Paying accounts", totals.paidAccounts, integer.format(snapshot.accounts.length) + " accounts total", "paying-mark"],
    ["Tool runs", totals.toolRuns, "Last " + days + " days · all visitors", "runs-mark"],
  ];
  set("metrics", ...metrics.map(buildMetricCard));
}

function renderLiveChartsAndAdoption() {
  const hasV5 = Array.isArray(snapshot.dailySeries) && snapshot.dailySeries.length > 0 && snapshot.studioTotals;
  $("live-charts").hidden = !hasV5;
  if (!hasV5) return;

  const days = Number($("days").value) || 14;
  const sliced = snapshot.dailySeries.slice(-days);
  renderBarChart(sliced, "live-chart", "live-chart-data", "live-range-summary", "PKT");

  const st = snapshot.studioTotals;
  const tiles = [
    ["Connected websites", st.websites],
    ["Custom brand profiles", st.brandProfiles],
    ["Active articles", st.articles],
    ["Synced social drafts", st.socialDrafts],
    ["Saved keywords", st.keywords],
    ["Builder projects", st.builderProjects],
  ];
  const grid = element("div", undefined, "adoption-grid");
  for (const [label, value] of tiles) {
    const tile = element("div", undefined, "adoption-tile");
    tile.append(element("span", label), element("strong", integer.format(value)));
    grid.append(tile);
  }
  set("live-studio-totals", grid);
}

function renderPlanMixBar(containerId, planEntries, footerEntry) {
  const mix = element("div", undefined, "plan-mix");
  const track = element("div", undefined, "plan-track");
  track.setAttribute("aria-hidden", "true");
  const legend = element("ul", undefined, "plan-legend");
  for (const [plan, count, className] of planEntries) {
    if (count > 0) {
      const segment = element("span", undefined, className);
      segment.style.flexGrow = String(count);
      track.append(segment);
    }
    const row = element("li");
    const name = element("span");
    name.append(element("span", undefined, "swatch " + className), document.createTextNode(plan));
    row.append(name, element("strong", integer.format(count)));
    legend.append(row);
  }
  mix.append(track, legend);
  if (footerEntry) {
    const total = element("div", undefined, "site-total");
    total.append(element("span", footerEntry[0]), element("strong", integer.format(footerEntry[1])));
    mix.append(total);
  }
  set(containerId, mix);
}

const TELEMETRY_SCOPE_LABELS = {
  public: "Public Pool (Public AI Agent & Free Tools)",
  studio: "Studio (Studio AI Agent & Workbenches)",
  system: "System / Auth / Platform",
};

const TELEMETRY_CATEGORY_LABELS = {
  articles: "Articles (Writer)",
  social: "Social Media",
  "studio-ai-chat": "Studio AI Agent Chat",
  "public-ai-agent": "Public AI Agent Chat",
  "public-tools": "Public Free Tools",
  keywords: "Keyword Research",
  "on-page": "On-Page SEO",
  technical: "Technical SEO",
  "off-page": "Off-Page & Backlinks",
  email: "Email Marketing",
  news: "News / Blog",
  "website-builder": "Website Builder",
  "image-gen": "AI Image Generation",
  other: "Other / General",
};

function formatUsdMicros(micros) {
  const n = Number(micros) || 0;
  return n > 0 ? dollars.format(n / 1000000) : "$0.00";
}

function formatScopeLabel(scope) {
  return TELEMETRY_SCOPE_LABELS[scope] ?? scope;
}

function formatCategoryLabel(category) {
  return TELEMETRY_CATEGORY_LABELS[category] ?? category;
}

function renderScopeTable(byScope, emptyMessage) {
  return table(
    ["Pool / Scope", "HTTP reqs", "LLM calls", "Image calls", "Tokens", "Est. cost"],
    (byScope ?? []).map((row) => [
      element("strong", formatScopeLabel(row.scope)),
      integer.format(row.httpRequests),
      integer.format(row.llmCalls),
      integer.format(row.imageCalls ?? 0),
      integer.format(row.tokens),
      formatUsdMicros(row.usdMicros),
    ]),
    emptyMessage,
  );
}

function renderCategoryTable(byCategory, emptyMessage) {
  return table(
    ["Category", "HTTP reqs", "LLM calls", "Image calls", "Tokens", "Est. cost"],
    (byCategory ?? []).map((row) => [
      element("strong", formatCategoryLabel(row.category)),
      integer.format(row.httpRequests),
      integer.format(row.llmCalls),
      integer.format(row.imageCalls ?? 0),
      integer.format(row.tokens),
      formatUsdMicros(row.usdMicros),
    ]),
    emptyMessage,
  );
}

function indexArticleTitles(articles) {
  const map = new Map();
  for (const item of articles ?? []) {
    const id = item.id ?? item.projectId ?? "";
    if (id && item.title) map.set(String(id), String(item.title));
  }
  return map;
}

function renderResourceUsageTable(byResource, emptyMessage, titleMap = null) {
  return table(
    ["Article / Resource", "Category", "HTTP reqs", "LLM calls", "Image calls", "Tokens", "Est. cost"],
    (byResource ?? []).map((row) => {
      const matchedTitle = titleMap?.get(String(row.resourceId));
      const labelCell = matchedTitle ? element("div", undefined, "title-cell") : element("strong", row.resourceId);
      if (matchedTitle) {
        labelCell.append(element("strong", matchedTitle), element("small", row.resourceId, "mono-id"));
      }
      return [
        labelCell,
        pill(formatCategoryLabel(row.category), "neutral"),
        integer.format(row.httpRequests ?? 0),
        integer.format(row.llmCalls ?? 0),
        integer.format(row.imageCalls ?? 0),
        integer.format(row.tokens ?? 0),
        formatUsdMicros(row.usdMicros ?? 0),
      ];
    }),
    emptyMessage,
  );
}

function indexBySite(bySite) {
  const map = new Map();
  for (const item of bySite ?? []) {
    map.set(String(item.siteId || "").toLowerCase(), item);
  }
  return map;
}

function indexByResource(byResource) {
  const map = new Map();
  for (const item of byResource ?? []) {
    const key = String(item.resourceId || "");
    if (!key) continue;
    const prev = map.get(key) || { httpRequests: 0, llmCalls: 0, imageCalls: 0, tokens: 0, usdMicros: 0 };
    prev.httpRequests += Number(item.httpRequests) || 0;
    prev.llmCalls += Number(item.llmCalls) || 0;
    prev.imageCalls += Number(item.imageCalls) || 0;
    prev.tokens += Number(item.tokens) || 0;
    prev.usdMicros += Number(item.usdMicros) || 0;
    map.set(key, prev);
  }
  return map;
}

function formatMinuteBucket(raw) {
  const iso = String(raw || "").includes("T") ? String(raw) : String(raw || "").replace(" ", "T") + "Z";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? String(raw || "") : minuteTime.format(date) + " PKT";
}

function selectApiSubtab(tab = activeApiTab) {
  activeApiTab = tab;
  document.querySelectorAll("[data-api-tab]").forEach((btn) => {
    if (btn.dataset.apiTab === activeApiTab) btn.setAttribute("aria-current", "location");
    else btn.removeAttribute("aria-current");
  });
  document.querySelectorAll("[data-api-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.apiPanel !== activeApiTab;
  });
}

function renderApiLlm() {
  selectApiSubtab(activeApiTab);
  const t = snapshot.telemetry;
  const { agency } = snapshot.usage;
  const configured = Boolean(t && t.configured);

  const cards = [
    ...(t?.edgeRequests30d > 0 ? [
      ["Total Edge HTTP (30d)", t.edgeRequests30d, integer.format(t.edgeRequests24h) + " in last 24h", "activity-mark"],
    ] : []),
    ["Tracked API HTTP (30d)", t?.httpRequests30d ?? 0, integer.format(t?.httpRequests24h ?? 0) + " in 24h · " + integer.format(t?.httpErrors30d ?? 0) + " errors", "activity-mark"],
    ["LLM API calls (30d)", t?.llmCalls30d ?? 0, integer.format(t?.llmCalls24h ?? 0) + " in last 24h", "paying-mark"],
    ["AI Image calls (30d)", t?.imageCalls30d ?? 0, integer.format(t?.imageCalls24h ?? 0) + " in last 24h", "new-mark"],
    ["LLM Tokens (30d)", t?.llmTokens30d ?? 0, integer.format(t?.llmTokens24h ?? 0) + " in last 24h", "runs-mark"],
    ["Est. AI cost (30d)", formatUsdMicros(t?.llmUsdMicros30d ?? 0), "Tracked AWS Bedrock, Gemini, Groq, OpenRouter & Image APIs", "paying-mark"],
  ];
  set("api-llm-metrics", ...cards.map(buildMetricCard));

  // Minute-by-minute live timeline (last 60 minutes, zero-cost on-demand)
  const minutes = Array.isArray(t?.recentMinutes) ? t.recentMinutes : [];
  const totalMinReqs = minutes.reduce((s, m) => s + m.httpRequests, 0);
  const totalMinAi = minutes.reduce((s, m) => s + m.llmCalls + m.imageCalls, 0);
  $("api-llm-timeline-summary").textContent = configured
    ? (minutes.length
      ? minutes.length + " active minute" + (minutes.length === 1 ? "" : "s") + " in the last hour · " + integer.format(totalMinReqs) + " HTTP reqs · " + integer.format(totalMinAi) + " LLM/Image calls (on-demand, zero polling)"
      : "No API or LLM events recorded in the last 60 minutes. Run a tool or generate an article, then click Refresh live timeline.")
    : "Add read-only CF_ANALYTICS_API_TOKEN secret to Studio Admin Worker to enable live telemetry.";

  const chartHost = $("api-llm-minute-chart");
  if (!minutes.length) {
    chartHost.hidden = true;
    chartHost.replaceChildren();
  } else {
    chartHost.hidden = false;
    const chronological = [...minutes].reverse();
    const maxTotal = Math.max(1, ...chronological.map((m) => m.httpRequests + m.llmCalls + m.imageCalls));
    chartHost.replaceChildren(...chronological.map((m) => {
      const col = element("div", undefined, "minute-bar-col");
      const stack = element("div", undefined, "minute-bar-stack");
      const aiCount = m.llmCalls + m.imageCalls;
      if (m.httpRequests > 0) {
        const bar = element("span", undefined, "minute-bar minute-bar-http");
        bar.style.height = Math.max(6, Math.round((m.httpRequests / maxTotal) * 100)) + "%";
        stack.append(bar);
      }
      if (aiCount > 0) {
        const bar = element("span", undefined, "minute-bar minute-bar-ai");
        bar.style.height = Math.max(8, Math.round((aiCount / maxTotal) * 100)) + "%";
        stack.append(bar);
      }
      col.title = formatMinuteBucket(m.minute) + " · " + integer.format(m.httpRequests) + " HTTP · " + integer.format(m.llmCalls) + " LLM · " + integer.format(m.imageCalls) + " Img · " + integer.format(m.tokens) + " tok";
      col.append(stack);
      return col;
    }));
  }

  set("api-llm-minute-table", table(
    ["Minute (PKT)", "HTTP reqs", "LLM calls", "Image calls", "Tokens", "Est. cost"],
    minutes.slice(0, 25).map((m) => [
      element("strong", formatMinuteBucket(m.minute)),
      integer.format(m.httpRequests),
      m.llmCalls > 0 ? pill(integer.format(m.llmCalls) + " LLM", "written") : "0",
      m.imageCalls > 0 ? pill(integer.format(m.imageCalls) + " Img", "profile") : "0",
      integer.format(m.tokens),
      formatUsdMicros(m.usdMicros),
    ]),
    configured ? "No activity recorded in the last 60 minutes." : "Cloudflare Analytics Engine token not configured.",
    true,
  ));

  set("api-llm-scope", renderScopeTable(
    t?.byScope,
    configured ? "No scope-attributed telemetry recorded in the last 30 days yet." : "Add CF_ANALYTICS_API_TOKEN secret to load scope telemetry.",
  ));

  set("api-llm-category", renderCategoryTable(
    t?.byCategory,
    configured ? "No category-attributed telemetry recorded in the last 30 days yet." : "Add CF_ANALYTICS_API_TOKEN secret to load category telemetry.",
  ));

  set("api-llm-models", table(
    ["Provider", "Model", "Calls (30d)", "Prompt tokens", "Completion tokens", "Est. cost"],
    (t?.byProvider ?? []).map((m) => [
      pill(m.provider, "website"),
      element("strong", m.model),
      integer.format(m.calls),
      integer.format(m.promptTokens),
      integer.format(m.completionTokens),
      formatUsdMicros(m.usdMicros),
    ]),
    configured ? "No LLM or Image AI calls recorded in the last 30 days yet." : "Add CF_ANALYTICS_API_TOKEN secret to load model telemetry.",
    true,
  ));

  set("api-llm-routes", table(
    ["Route", "Group", "Requests", "Errors", "Avg latency"],
    (t?.topRoutes ?? []).map((r) => [
      element("strong", r.route),
      pill(r.routeGroup, "neutral"),
      integer.format(r.requests),
      r.errors > 0 ? pill(integer.format(r.errors), "trashed") : "0",
      r.avgMs + " ms",
    ]),
    configured ? "No tracked /api/* or /studio/* HTTP routes recorded yet." : "Add CF_ANALYTICS_API_TOKEN secret to load route telemetry.",
    true,
  ));

  const agencyRows = [
    ["Token ledger entries", integer.format(agency.tokenEntries)],
    ["Recorded tokens", integer.format(agency.totalTokens)],
    ["Drafting", integer.format(agency.jobs.drafting)],
    ["Approved", integer.format(agency.jobs.approved)],
    ["Published", integer.format(agency.jobs.published)],
    ["Blocked", integer.format(agency.jobs.blocked)],
    ["Other job states", integer.format(agency.jobs.other)],
  ];
  const agencyList = element("ul", undefined, "summary-list");
  for (const [label, formatted] of agencyRows) {
    const row = element("li");
    row.append(element("span", label), element("strong", formatted, "summary-value"));
    agencyList.append(row);
  }
  set("api-llm-agency", agencyList);
}

function formatToolNameFromSlug(id) {
  return String(id || "")
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function buildToolTitleAndUrlCell(id, pathOverride) {
  const wrap = element("div");
  const title = element("strong", formatToolNameFromSlug(id));
  const path = pathOverride && pathOverride.startsWith("/") ? pathOverride : `/tools/${id}`;
  const fullUrl = `https://doitwithai.tools${path}`;
  const link = document.createElement("a");
  link.href = fullUrl;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = path;
  link.style.display = "block";
  link.style.fontSize = "12px";
  link.style.opacity = "0.78";
  link.style.marginTop = "2px";
  link.style.fontFamily = "ui-monospace, SFMono-Regular, Menlo, monospace";
  wrap.append(title, link);
  return wrap;
}

function formatCompactDateTime(iso) {
  if (!iso) return "—";
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "—";
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(ms));
  } catch {
    return iso.slice(0, 16).replace("T", " ");
  }
}

function renderLiveTools() {
  const { toolBreakdown } = snapshot.usage;
  const detailedTools = Array.isArray(snapshot.publicToolDetails) && snapshot.publicToolDetails.length
    ? snapshot.publicToolDetails
    : toolBreakdown.map((t) => ({ id: t.id, runs: t.runs, lastUsedAt: null }));
  const recentRuns = Array.isArray(snapshot.recentToolRuns) ? snapshot.recentToolRuns : [];
  const t = snapshot.telemetry;
  const pubScope = (t?.byScope ?? []).find((s) => s.scope === "public");
  const pubCategories = (t?.byCategory ?? []).filter((c) => c.category === "public-tools" || c.category === "public-ai-agent");

  const cards = [
    ["Public tool runs", snapshot.totals.toolRuns, "All-time recorded completions", "runs-mark"],
    ["Public Pool HTTP (30d)", pubScope?.httpRequests ?? 0, "Free tools & Public AI Agent", "activity-mark"],
    ["Public Pool LLM (30d)", pubScope?.llmCalls ?? 0, "Public AI Agent & tool LLM calls", "paying-mark"],
    ["Public Pool Tokens (30d)", pubScope?.tokens ?? 0, formatUsdMicros(pubScope?.usdMicros ?? 0) + " est. cost", "new-mark"],
  ];
  set("live-tools-metrics", ...cards.map(buildMetricCard));

  const sortMode = $("live-recorded-tools-sort")?.value || "runs";
  const query = ($("live-recorded-tools-search")?.value || "").trim().toLowerCase();
  const filteredTools = detailedTools
    .filter((item) => !query || item.id.toLowerCase().includes(query) || formatToolNameFromSlug(item.id).toLowerCase().includes(query))
    .slice()
    .sort((a, b) => {
      if (sortMode === "latest") {
        const ta = a.lastUsedAt ? Date.parse(a.lastUsedAt) : 0;
        const tb = b.lastUsedAt ? Date.parse(b.lastUsedAt) : 0;
        return tb - ta || b.runs - a.runs;
      }
      if (sortMode === "name") return a.id.localeCompare(b.id);
      return b.runs - a.runs;
    });

  set("live-tools", table(["Tool & URL", "Recorded runs", "Last used"], filteredTools.map(({ id, runs, lastUsedAt }) => [
    buildToolTitleAndUrlCell(id),
    integer.format(runs),
    lastUsedAt ? formatCompactDateTime(lastUsedAt) : "Before live tracking",
  ]), "No public tool runs recorded.", true));

  if ($("live-recent-tool-runs")) {
    set(
      "live-recent-tool-runs",
      table(
        ["Time", "Tool & URL", "User", "Source", "Country / Device", "Traffic"],
        recentRuns.map((ev) => [
          formatCompactDateTime(ev.createdAt),
          buildToolTitleAndUrlCell(ev.toolId, ev.toolPath),
          ev.userEmail ? element("strong", ev.userEmail) : pill("Guest", "neutral"),
          ev.referrerHost === "direct" ? pill("Direct", "neutral") : element("span", ev.referrerHost),
          `${ev.country || "—"} · ${ev.deviceType || "desktop"}`,
          ev.trafficClass === "bot-suspect" ? pill("Suspected Bot", "warn") : pill("Human", "ok"),
        ]),
        "No live tool runs logged since telemetry upgrade yet. New runs will appear here in real time.",
        true,
      ),
    );
  }

  set("live-public-telemetry", renderCategoryTable(
    pubCategories,
    t?.configured ? "No Public Pool API or AI Agent calls recorded in the last 30 days yet." : "Add CF_ANALYTICS_API_TOKEN secret to load Public Pool telemetry.",
  ));
}

function renderLiveBilling() {
  const { recordedEntitlements, planCounts } = snapshot.billing;
  $("live-entitlements-note").textContent = integer.format(recordedEntitlements)
    + (recordedEntitlements === 1 ? " account has a saved plan record" : " accounts have saved plan records");
  renderPlanMixBar("live-plans", [
    ["Free", planCounts.free, "free"],
    ["Pro Creator", planCounts.proCreator, "creator"],
    ["Pro Plus", planCounts.proPlus, "plus"],
  ], ["Total permanent accounts", snapshot.totals.accounts]);

  const plans = [
    ["Free", 1, 5],
    ["Pro Creator", 20, 50],
    ["Pro Plus", 50, 200],
  ];
  set("live-quotas", table(["Plan", "Articles / month", "Snapshots / day"], plans.map(([plan, articles, snapshots]) => [
    planBadge(plan), integer.format(articles), integer.format(snapshots),
  ]), "", true));
}

function renderOverview() {
  renderMetrics();
  if (snapshot.mode === "live") {
    renderLiveChartsAndAdoption();
    renderLiveBilling();
    return;
  }
  renderBarChart(snapshot.activity, "chart", "chart-data", "range-summary", "UTC");
  renderPlanMixBar("plan-mix", [
    ["Free", snapshot.accounts.filter((a) => a.plan === "Free").length, "free"],
    ["Pro Creator", snapshot.accounts.filter((a) => a.plan === "Pro Creator").length, "creator"],
    ["Pro Plus", snapshot.accounts.filter((a) => a.plan === "Pro Plus").length, "plus"],
  ], ["Connected sites", snapshot.totals.connectedSites]);

  const list = element("ul", undefined, "summary-list");
  const sorted = [...snapshot.accounts].sort((a, b) => b.joined.localeCompare(a.joined));
  for (const account of sorted.slice(0, 4)) {
    const row = element("li");
    const identity = element("span", undefined, "summary-identity");
    identity.append(element("span", initialsOf(account.name), "avatar"), accountLink(account));
    row.append(identity, element("span", formatDate(account.joined), "summary-value"));
    list.append(row);
  }
  set("recent-accounts", list);

  const tools = element("ul", undefined, "summary-list");
  for (const tool of [...snapshot.tools].sort((a, b) => b.runs - a.runs).slice(0, 4)) {
    const row = element("li");
    row.append(element("span", tool.name), element("strong", integer.format(tool.runs) + " runs", "summary-value"));
    tools.append(row);
  }
  set("top-tools", tools);
}

function renderAccounts() {
  const term = $("account-search").value.trim().toLowerCase();
  const plan = $("plan-filter").value;
  const rows = snapshot.accounts.filter((item) =>
    (plan === "All plans" || plan === item.plan) &&
    [item.id, item.name, item.domain ?? "", item.emailHost].some((value) => value.toLowerCase().includes(term))
  ).sort((a, b) => b.joined.localeCompare(a.joined)).map((item) => [
    accountLink(item),
    planBadge(item.plan),
    item.access,
    item.domain ?? "—",
    formatDate(item.lastSignIn),
  ]);
  set("account-list", element("p", integer.format(rows.length) + " accounts", "result-count"),
    table(["Account", "Plan", "Access", "Primary domain", "Last sign-in"], rows, "No accounts match your filters."));
}

function renderTools() {
  const term = $("tool-search").value.trim().toLowerCase();
  const sort = $("tool-sort").value;
  const rows = snapshot.tools.filter((item) => [item.name, item.category].some((value) => value.toLowerCase().includes(term)))
    .sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : b[sort] - a[sort])
    .map((item) => [element("strong", item.name), item.category, integer.format(item.runs), integer.format(item.likes)]);
  set("tool-list", element("p", rows.length + " tools · Runs in last " + snapshot.days + " days · Current likes", "result-count"),
    table(["Tool", "Category", "Runs", "Likes"], rows, "No tools match your search."));
}

function link(label, href, className = "inline-link") {
  const anchor = element("a", label, className);
  anchor.href = href;
  return anchor;
}

function button(label, handler, disabled = false) {
  const item = element("button", label, "inline-link");
  item.type = "button";
  item.disabled = disabled;
  item.addEventListener("click", handler);
  return item;
}

function detailSection(id, title, content, subtitle) {
  const section = element("section", undefined, "panel account-section");
  section.id = id;
  const heading = element("div", undefined, "panel-heading");
  const left = element("div");
  left.append(element("h2", title));
  if (subtitle) left.append(element("p", subtitle));
  heading.append(left);
  section.append(heading, content);
  return section;
}

function detailPager(base, site, page, total, tab = "overview") {
  const pager = element("nav", undefined, "toolbar account-pager");
  pager.setAttribute("aria-label", "Account activity pages");
  const href = (number) => base + "?" + new URLSearchParams({ ...(site && { site }), page: number }) + "#" + tab;
  if (page > 1) pager.append(link("← Previous", href(page - 1)));
  pager.append(element("span", "Page " + integer.format(page)));
  if (page * 25 < total) pager.append(link("Next →", href(page + 1)));
  return pager;
}

const workspaceLabels = {
  overview: "Overview", writer: "Articles", social: "Social Posts", email: "Email", news: "News",
  keywords: "Keywords", "on-page": "On-Page", technical: "Technical", "off-page": "Off-Page",
  builder: "Website Builder", "ai-chats": "AI Chats", usage: "API & Credits",
};

function workspaces(content) {
  const nav = element("nav", undefined, "workspace-tabs");
  nav.setAttribute("aria-label", "Workspace sections");
  const panels = element("div", undefined, "workspace-panels");
  for (const [key, sections] of Object.entries(content)) {
    const item = link(workspaceLabels[key], "#" + key, "workspace-tab");
    item.dataset.workspaceTab = key;
    nav.append(item);
    const panel = element("div", undefined, "workspace-panel");
    panel.dataset.workspacePanel = key;
    panel.append(...sections);
    panels.append(panel);
  }
  return [nav, panels];
}


const agentLabels = {
  public_ai: "Public AI",
  studio_ai: "Studio AI",
  article_ai: "Article AI",
};

const reviewTone = {
  unreviewed: "neutral",
  good: "published",
  mistake: "trashed",
  fixed: "written",
};

function renderWatchdogFlags(flags) {
  const list = Array.isArray(flags) ? flags : [];
  if (!list.length) return element("span", "Clean", "muted");
  const wrap = element("div", undefined, "eval-flags-cell");
  for (const flag of list) {
    wrap.append(pill(String(flag).replace(/_/g, " "), flag === "user_thumbs_down" || flag === "provider_error" ? "trashed" : "in-progress"));
  }
  return wrap;
}

function openEvalDetailModal(item, onUpdated) {
  const dialog = $("eval-detail");
  if (!dialog) return;
  $("eval-detail-title").textContent = (agentLabels[item.agentType] || item.agentType) + " · " + (item.routePath || "AI Turn");
  $("eval-detail-subtitle").textContent = [
    item.userEmail || (item.userId ? "User " + item.userId.slice(0, 8) : "Anonymous visitor"),
    item.createdAt ? accountDate.format(new Date(item.createdAt)) + " PKT" : "",
    item.latencyMs ? integer.format(item.latencyMs) + " ms" : "",
  ].filter(Boolean).join(" · ");

  const body = $("eval-detail-body");
  body.replaceChildren();

  const meta = element("div", undefined, "eval-meta-strip");
  meta.append(
    pill(item.status === "error" ? "Error" : "OK", item.status === "error" ? "trashed" : "published"),
    pill("Review: " + (item.reviewStatus || "unreviewed"), reviewTone[item.reviewStatus] || "neutral"),
  );
  if (item.model) meta.append(pill(item.model, "neutral"));
  if (item.siteName) meta.append(pill("Site: " + item.siteName, "website"));
  if (item.articleTitle) meta.append(pill("Article: " + item.articleTitle, "neutral"));
  const tokTotal = Number(item.totalTokens) || 0;
  const costVal = Number(item.estCostUsd) || 0;
  if (tokTotal > 0 || costVal > 0) {
    meta.append(pill(`${integer.format(tokTotal)} tok (${integer.format(Number(item.inputTokens) || 0)} in / ${integer.format(Number(item.outputTokens) || 0)} out) · ${dollars.format(costVal)}`, "published"));
  }
  if (item.userFeedback === 1) meta.append(pill("👍 Helpful", "published"));
  if (item.userFeedback === -1) meta.append(pill("👎 Thumbs Down", "trashed"));
  if (item.errorCode) meta.append(pill(item.errorCode, "trashed"));
  body.append(meta);

  if (Array.isArray(item.watchdogFlags) && item.watchdogFlags.length) {
    const flagBox = element("div", undefined, "eval-box");
    flagBox.append(element("div", "Watchdog Flags", "eval-box-label"), renderWatchdogFlags(item.watchdogFlags));
    body.append(flagBox);
  }

  const qBox = element("div", undefined, "eval-box");
  qBox.append(element("div", "User Query (PII-Scrubbed)", "eval-box-label"), element("pre", item.userQuery || "(empty)"));
  body.append(qBox);

  const rBox = element("div", undefined, "eval-box");
  rBox.append(element("div", "AI Reply (PII-Scrubbed Excerpt)", "eval-box-label"), element("pre", item.aiReply || "(empty)"));
  body.append(rBox);

  if (item.userFeedbackNote) {
    const fbBox = element("div", undefined, "eval-box");
    fbBox.append(element("div", "User Feedback Note", "eval-box-label"), element("pre", item.userFeedbackNote));
    body.append(fbBox);
  }

  if (item.contextMeta && Object.keys(item.contextMeta).length) {
    const ctxBox = element("div", undefined, "eval-box");
    ctxBox.append(element("div", "Context Metadata", "eval-box-label"), element("pre", JSON.stringify(item.contextMeta, null, 2)));
    body.append(ctxBox);
  }

  const form = element("form", undefined, "eval-triage-form");
  const statusSelect = document.createElement("select");
  for (const [val, label] of [
    ["unreviewed", "Unreviewed"],
    ["good", "Good Response"],
    ["mistake", "Confirmed Mistake"],
    ["fixed", "Fixed in Prompt / Code"],
  ]) {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = label;
    if ((item.reviewStatus || "unreviewed") === val) opt.selected = true;
    statusSelect.append(opt);
  }
  const noteInput = document.createElement("textarea");
  noteInput.rows = 3;
  noteInput.maxLength = 1000;
  noteInput.placeholder = "Owner note (e.g., prompt fix needed, missing grounding, hallucinated link)…";
  noteInput.value = item.reviewNote || "";

  const saveBtn = element("button", "Save Triage", "top-btn");
  saveBtn.type = "submit";
  const feedbackMsg = element("span", "", "muted");
  const row = element("div", undefined, "eval-triage-row");
  row.append(statusSelect, saveBtn, feedbackMsg);
  form.append(element("div", "Owner Triage", "eval-box-label"), noteInput, row);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    saveBtn.disabled = true;
    feedbackMsg.textContent = "Saving…";
    try {
      const res = await fetch("/api/ai-evals/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: item.id,
          reviewStatus: statusSelect.value,
          reviewNote: noteInput.value,
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      const updated = await res.json();
      item.reviewStatus = updated.reviewStatus;
      item.reviewNote = updated.reviewNote;
      feedbackMsg.textContent = "Saved!";
      if (typeof onUpdated === "function") onUpdated();
    } catch {
      feedbackMsg.textContent = "Could not save triage.";
    } finally {
      saveBtn.disabled = false;
    }
  });

  body.append(form);
  dialog.showModal();
}

function formatEvalTokensCell(item) {
  const tok = Number(item.totalTokens) || 0;
  const cost = Number(item.estCostUsd) || 0;
  const calls = Number(item.llmCalls) || 0;
  if (tok === 0 && cost === 0) {
    return item.model ? element("span", item.model, "muted") : element("span", "—", "muted");
  }
  const box = element("div", undefined, "title-cell");
  box.append(element("strong", integer.format(tok) + " tok"));
  const sub = [cost > 0 ? dollars.format(cost) : "$0.00", calls > 0 ? calls + " call" + (calls === 1 ? "" : "s") : ""].filter(Boolean).join(" · ");
  if (sub) box.append(element("small", sub));
  return box;
}

function renderAiEvalsTable(items, emptyMessage, onUpdated) {
  return table(
    ["Time (PKT)", "Agent & Context", "User", "Query (PII-scrubbed)", "API / Tokens", "Watchdog", "Feedback", "Review", "Action"],
    (items ?? []).map((item) => {
      const inspectBtn = button("Inspect", () => openEvalDetailModal(item, onUpdated));
      const queryEl = element("div", item.userQuery || "—", "eval-query-preview");
      queryEl.title = item.userQuery || "";
      const agentBox = element("div", undefined, "title-cell");
      agentBox.append(pill(agentLabels[item.agentType] || item.agentType, "neutral"));
      if (item.articleTitle) {
        agentBox.append(element("small", "Article: " + item.articleTitle));
      } else if (item.siteName) {
        agentBox.append(element("small", "Site: " + item.siteName));
      }
      const userCell = item.userId
        ? link(item.userName || item.userEmail || item.userId.slice(0, 8), "/accounts/" + encodeURIComponent(item.userId))
        : element("span", "Anonymous", "muted");
      const fbCell = item.userFeedback === 1
        ? pill("👍", "published")
        : item.userFeedback === -1
          ? pill("👎", "trashed")
          : element("span", "—", "muted");
      return [
        item.createdAt ? accountDate.format(new Date(item.createdAt)) : "—",
        agentBox,
        userCell,
        queryEl,
        formatEvalTokensCell(item),
        renderWatchdogFlags(item.watchdogFlags),
        fbCell,
        pill(item.reviewStatus || "unreviewed", reviewTone[item.reviewStatus] || "neutral"),
        inspectBtn,
      ];
    }),
    emptyMessage,
  );
}

async function loadAiEvals(page = 1) {
  activeEvalPage = page;
  evalRequest?.abort();
  const controller = new AbortController();
  evalRequest = controller;
  set("ai-agents-list", element("p", "Loading AI evaluation logs…", "empty"));
  set("ai-agents-pager");
  try {
    const params = new URLSearchParams({
      agent: activeEvalAgent,
      filter: activeEvalFilter,
      page: String(page),
    });
    const res = await fetch("/api/ai-evals?" + params, { signal: controller.signal });
    if (!res.ok) throw new Error("Unavailable");
    const data = await res.json();
    if (evalRequest !== controller) return;

    const s = data.summary || {};
    const byAgent = new Map((s.byAgent || []).map((a) => [a.agentType, a]));
    const pub = byAgent.get("public_ai") || {};
    const stu = byAgent.get("studio_ai") || {};
    const art = byAgent.get("article_ai") || {};

    const cards = [
      ["Total AI Turns (30d)", s.totalTurns ?? 0, `Public ${integer.format(pub.total ?? 0)} · Studio ${integer.format(stu.total ?? 0)} · Article ${integer.format(art.total ?? 0)}`, "activity-mark"],
      ["AI Agent LLM Tokens (30d)", s.totalTokens ?? 0, `${dollars.format(Number(s.estCostUsd) || 0)} est. · ${integer.format(s.llmCalls ?? 0)} LLM calls`, "paying-mark"],
      ["Watchdog Flagged", s.flaggedTurns ?? 0, `${integer.format(s.errorTurns ?? 0)} provider errors`, "paying-mark"],
      ["User Thumbs Down", s.thumbsDownTurns ?? 0, "Auto-escalated for review", "paying-mark"],
      ["Confirmed Mistakes", s.mistakeTurns ?? 0, `${integer.format(s.reviewedTurns ?? 0)} turns reviewed`, "accounts-mark"],
    ];
    set("ai-agents-metrics", ...cards.map(buildMetricCard));

    const emptyMsg = data.migrationRequired
      ? "Run Supabase migration 20261211020000_ai_agent_eval_logs.sql to activate privacy-safe AI evaluation logging."
      : "No AI chat turns match this agent and filter yet.";
    set("ai-agents-list", renderAiEvalsTable(data.items, emptyMsg, () => void loadAiEvals(activeEvalPage)));

    const pager = element("div", undefined, "pager");
    if (page > 1) pager.append(button("← Previous", () => void loadAiEvals(page - 1)));
    pager.append(element("span", "Page " + integer.format(page)));
    if (data.hasMore) pager.append(button("Next →", () => void loadAiEvals(page + 1)));
    set("ai-agents-pager", pager);
  } catch {
    if (evalRequest !== controller || controller.signal.aborted) return;
    set("ai-agents-list", element("p", "Could not load AI evaluation logs. ", "empty"), button("Retry", () => void loadAiEvals(page)));
  }
}

let activeScopedArticleFilter = null;

function buildAccountAiChatsSection(userId, siteId = null) {
  const container = element("div");
  let scopedAgent = "all";
  let scopedFilter = "all";
  let scopedProjectId = activeScopedArticleFilter?.projectId || null;
  let scopedArticleTitle = activeScopedArticleFilter?.title || "";

  const metricsHost = element("div", undefined, "metrics metrics-live");
  const agentTabs = element("div", undefined, "eval-filter-bar");
  const statusBar = element("div", undefined, "eval-filter-bar");
  const articleBanner = element("div", undefined, "eval-filter-bar");
  const host = element("div");
  host.append(element("p", "Loading privacy-safe AI chat logs…", "empty"));
  container.append(metricsHost, agentTabs, statusBar, articleBanner, host);

  const agentOptions = [
    ["all", "All AI Agents"],
    ["public_ai", "Public AI"],
    ["studio_ai", "Studio AI"],
    ["article_ai", "Article AI"],
  ];
  const filterOptions = [
    ["all", "All"],
    ["flagged", "Watchdog Flagged"],
    ["thumbs_down", "Thumbs Down"],
    ["errors", "Errors"],
    ["mistakes", "Mistakes"],
  ];

  function renderControls() {
    agentTabs.replaceChildren();
    for (const [val, label] of agentOptions) {
      const btn = button(label, () => {
        scopedAgent = val;
        if (val !== "article_ai" && val !== "all") {
          scopedProjectId = null;
          scopedArticleTitle = "";
          activeScopedArticleFilter = null;
        }
        renderControls();
        void loadScoped();
      });
      if (scopedAgent === val) btn.setAttribute("aria-current", "location");
      agentTabs.append(btn);
    }
    agentTabs.append(button("Refresh", () => void loadScoped()));

    statusBar.replaceChildren();
    for (const [val, label] of filterOptions) {
      const btn = button(label, () => {
        scopedFilter = val;
        renderControls();
        void loadScoped();
      });
      if (scopedFilter === val) btn.setAttribute("aria-current", "location");
      statusBar.append(btn);
    }

    articleBanner.replaceChildren();
    if (scopedProjectId) {
      articleBanner.hidden = false;
      articleBanner.append(
        pill("Filtered by article: " + (scopedArticleTitle || scopedProjectId), "website"),
        button("Clear article filter", () => {
          scopedProjectId = null;
          scopedArticleTitle = "";
          activeScopedArticleFilter = null;
          renderControls();
          void loadScoped();
        }),
      );
    } else {
      articleBanner.hidden = true;
    }
  }

  async function loadScoped() {
    host.replaceChildren(element("p", "Loading privacy-safe AI chat logs…", "empty"));
    try {
      const q = new URLSearchParams({
        userId,
        agent: scopedAgent,
        filter: scopedFilter,
        page: "1",
      });
      if (siteId) q.set("siteId", siteId);
      if (scopedProjectId) q.set("projectId", scopedProjectId);
      const res = await fetch("/api/ai-evals?" + q);
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();

      const s = data.summary || {};
      const byAgent = new Map((s.byAgent || []).map((a) => [a.agentType, a]));
      const pub = byAgent.get("public_ai") || {};
      const stu = byAgent.get("studio_ai") || {};
      const art = byAgent.get("article_ai") || {};
      const cards = [
        ["AI Turns (30d)", s.totalTurns ?? 0, `Public ${integer.format(pub.total ?? 0)} · Studio ${integer.format(stu.total ?? 0)} · Article ${integer.format(art.total ?? 0)}`, "activity-mark"],
        ["AI Chat Tokens (30d)", s.totalTokens ?? 0, `${dollars.format(Number(s.estCostUsd) || 0)} est. · ${integer.format(s.llmCalls ?? 0)} LLM calls`, "paying-mark"],
        ["Watchdog Flagged", s.flaggedTurns ?? 0, `${integer.format(s.errorTurns ?? 0)} errors`, "paying-mark"],
        ["Thumbs Down", s.thumbsDownTurns ?? 0, `${integer.format(s.mistakeTurns ?? 0)} confirmed mistakes`, "accounts-mark"],
      ];
      metricsHost.replaceChildren(...cards.map(buildMetricCard));

      const emptyMsg = data.migrationRequired
        ? "Run Supabase AI eval migrations to view AI chats here."
        : scopedProjectId
          ? "No Article AI chat turns recorded for this specific article yet."
          : "No AI chat turns recorded for this " + (siteId ? "website" : "account") + " matching this filter in the last 30 days.";
      host.replaceChildren(renderAiEvalsTable(data.items, emptyMsg, () => void loadScoped()));
    } catch {
      host.replaceChildren(element("p", "Could not load AI chat logs.", "empty"));
    }
  }

  container.__applyArticleFilter = (projectId, title) => {
    scopedProjectId = projectId;
    scopedArticleTitle = title || projectId;
    scopedAgent = "article_ai";
    activeScopedArticleFilter = { projectId, title: scopedArticleTitle };
    renderControls();
    void loadScoped();
  };

  renderControls();
  void loadScoped();
  const sec = detailSection(
    siteId ? "site-ai-chats" : "account-ai-chats",
    siteId ? "Website AI Agent Chats (30 days)" : "User AI Agent Chats (30 days)",
    container,
    "Organized by Public AI, Studio AI, and Article AI · Shows per-turn tokens, est. cost, and article context",
  );
  sec.__applyArticleFilter = container.__applyArticleFilter;
  return sec;
}

function selectWorkspace() {
  const panels = [...document.querySelectorAll("[data-workspace-panel]")];
  const requested = location.hash.slice(1);
  const selected = panels.some((panel) => panel.dataset.workspacePanel === requested) ? requested : "overview";
  for (const panel of panels) panel.hidden = panel.dataset.workspacePanel !== selected;
  for (const tab of document.querySelectorAll("[data-workspace-tab]")) {
    if (tab.dataset.workspaceTab === selected) tab.setAttribute("aria-current", "location");
    else tab.removeAttribute("aria-current");
  }
}

function workspaceCards(entries) {
  const grid = element("div", undefined, "workspace-cards");
  for (const [label, value] of entries) {
    const card = element("div", undefined, "workspace-stat");
    card.append(element("span", label), element("strong", typeof value === "string" ? value : integer.format(value)));
    grid.append(card);
  }
  return grid;
}

function renderSocialPostsSection(data, emailOnly = false) {
  const allPosts = (data.socialPosts ?? []).filter((post) => (post.platform === "Email") === emailOnly);
  const channels = data.channels.filter((row) => (row.platform === "Email") === emailOnly);
  const sections = [];

  if (allPosts.length > 0) {
    const container = element("div");
    const platforms = ["All", ...new Set(allPosts.map((p) => p.platform))];
    let selectedPlatform = "All";
    const listWrap = element("div");

    const drawPosts = () => {
      const visible = selectedPlatform === "All"
        ? allPosts
        : allPosts.filter((p) => p.platform === selectedPlatform);
      listWrap.replaceChildren(
        table(
          ["Post title / hook", "Platform", "Workspace", "Origin", "Updated (PKT)"],
          visible.map((post) => {
            const titleBox = element("div", undefined, "title-cell");
            titleBox.append(element("strong", post.title));
            return [
              titleBox,
              pill(post.platform, post.platform === "Email" ? "scheduled" : "website"),
              post.workspaceName || "Account-wide",
              pill(post.origin === "studio_draft" ? "Studio Draft" : "Writer Pack", post.origin === "studio_draft" ? "profile" : "neutral"),
              accountDate.format(new Date(post.at)),
            ];
          }),
          "No generated posts for this filter.",
        ),
      );
    };

    if (!emailOnly && platforms.length > 2) {
      const bar = element("div", undefined, "filter-pills");
      for (const name of platforms) {
        const btn = element("button", name, "filter-pill");
        btn.type = "button";
        btn.setAttribute("aria-pressed", String(name === "All"));
        btn.addEventListener("click", () => {
          selectedPlatform = name;
          bar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
          drawPosts();
        });
        bar.append(btn);
      }
      container.append(bar);
    }

    drawPosts();
    container.append(listWrap);
    sections.push(detailSection(
      emailOnly ? "email-posts" : "social-posts-list",
      emailOnly ? "Generated email newsletters" : "Generated social media posts",
      container,
      integer.format(allPosts.length) + " recent cloud-synced posts & distribution copies",
    ));
  }

  const body = element("div");
  body.append(
    table(
      ["Channel", "Synced Studio drafts", "Writer copies with content", "Latest save (PKT)"],
      channels.map((row) => [
        element("strong", row.platform),
        integer.format(row.studioDrafts),
        integer.format(row.writerCopies),
        row.lastSavedAt ? accountDate.format(new Date(row.lastSavedAt)) : "—",
      ]),
      "No channel data.",
    ),
    element("p", "Counts include cloud-synced Studio drafts and Writer distribution packs. Browser-only unsynced drafts are excluded.", "account-note"),
  );
  sections.push(detailSection(
    emailOnly ? "email-workspace" : "social-workspace",
    emailOnly ? "Email channel totals" : "Channel breakdown",
    body,
  ));
  return sections;
}

function formatResourceBadge(usage) {
  if (!usage) return "—";
  const wrap = element("div", undefined, "count-chips");
  if (usage.llmCalls > 0) wrap.append(pill(integer.format(usage.llmCalls) + " LLM", "written"));
  if (usage.imageCalls > 0) wrap.append(pill(integer.format(usage.imageCalls) + " Img", "profile"));
  if (usage.tokens > 0) {
    const chip = element("span", undefined, "count-chip");
    chip.append(element("strong", integer.format(usage.tokens)), document.createTextNode(" tok"));
    wrap.append(chip);
  }
  if (!wrap.childNodes.length && usage.httpRequests > 0) {
    const chip = element("span", undefined, "count-chip");
    chip.append(element("strong", integer.format(usage.httpRequests)), document.createTextNode(" req"));
    wrap.append(chip);
  }
  return wrap.childNodes.length ? wrap : "—";
}

function renderArticlesTable(articles, emptyMessage, resourceMap = null) {
  const hasRich = articles.some((a) => a.status !== undefined || a.wordCount !== undefined || a.keyword !== undefined);
  const lookup = (item) => {
    if (!resourceMap) return null;
    const key = item.id ?? item.projectId ?? "";
    return key ? resourceMap.get(String(key)) ?? null : null;
  };
  if (!hasRich) {
    return table(
      resourceMap ? ["Article title", "API / LLM (30d)", "Last saved (PKT)"] : ["Article title", "Last saved (PKT)"],
      articles.map((item) => {
        const cols = [element("strong", item.title ?? "Untitled Writer project")];
        if (resourceMap) cols.push(formatResourceBadge(lookup(item)));
        cols.push(accountDate.format(new Date(item.at ?? item.savedAt)));
        return cols;
      }),
      emptyMessage,
    );
  }
  return table(
    resourceMap
      ? ["Article & keyword", "Status", "Words", "Workspace", "API / LLM (30d)", "Last saved (PKT)"]
      : ["Article & keyword", "Status", "Words", "Workspace", "Last saved (PKT)"],
    articles.map((item) => {
      const titleBox = element("div", undefined, "title-cell");
      titleBox.append(element("strong", item.title ?? "Untitled Writer project"));
      if (item.keyword) titleBox.append(element("small", "Keyword: " + item.keyword));
      const wsCell = element("div", undefined, "count-chips");
      wsCell.append(workspaceBadge(item.workspaceType));
      if (item.workspaceName) wsCell.append(element("span", item.workspaceName, "user-sub"));
      const cols = [
        titleBox,
        statusPill(item.status),
        item.wordCount ? integer.format(item.wordCount) : "—",
        wsCell,
      ];
      if (resourceMap) {
        const badgeWrap = element("div", undefined, "count-chips");
        badgeWrap.append(formatResourceBadge(lookup(item)));
        const projId = item.id ?? item.projectId ?? "";
        if (projId) {
          badgeWrap.append(button("AI Chats", () => {
            activeScopedArticleFilter = { projectId: String(projId), title: item.title || String(projId) };
            const aiSec = document.querySelector('[data-workspace-panel="ai-chats"] section');
            if (aiSec && typeof aiSec.__applyArticleFilter === "function") {
              aiSec.__applyArticleFilter(String(projId), item.title || String(projId));
            }
            location.hash = "#ai-chats";
            selectWorkspace();
          }));
        }
        cols.push(badgeWrap);
      }
      cols.push(accountDate.format(new Date(item.at)));
      return cols;
    }),
    emptyMessage,
  );
}

function newsSection(data) {
  return detailSection("news-workspace", "Website Builder posts in News",
    table(["Title", "Status", "Last updated (PKT)"], data.news.map((item) => [
      element("strong", item.title ?? "Untitled post"),
      pill(item.status ?? "Draft", item.status === "published" ? "published" : "neutral"),
      accountDate.format(new Date(item.at)),
    ]), "No linked Builder posts with the News category."));
}

function seoSection(data, kinds, title, totals) {
  const labels = { "on-page": "On-page audit", technical: "Technical audit", "off-page": "Backlink record", outreach: "Outreach update" };
  const body = element("div");
  body.append(workspaceCards(totals), table(["Record", "Latest activity (PKT)", "Score"],
    data.seo.filter((row) => kinds.includes(row.kind)).map((row) => [
      labels[row.kind], accountDate.format(new Date(row.at)), row.score === null ? "—" : String(row.score),
    ]), "No saved records for this workspace."));
  return detailSection("seo-" + kinds[0], title, body);
}

function renderAccountHero(data, isSite = false) {
  const hero = element("div", undefined, "account-hero");
  const left = element("div", undefined, "account-hero-id");
  const displayName = isSite
    ? (data.website?.name ?? data.website?.domain ?? "Workspace")
    : (data.profile.name ?? data.profile.email ?? "Studio Account");
  left.append(element("div", initialsOf(displayName, data.profile.email), "account-hero-avatar"));

  const meta = element("div", undefined, "account-hero-meta");
  const titleRow = element("div", undefined, "account-hero-title");
  titleRow.append(element("strong", displayName));
  if (data.plan) titleRow.append(planBadge(data.plan));
  if (isSite && data.website) titleRow.append(workspaceBadge(data.website.workspaceType));
  meta.append(titleRow);

  const subParts = isSite
    ? [
        data.website?.workspaceType === "brand_profile"
          ? (data.website?.niche ? "Niche: " + data.website.niche : "Custom Brand Profile")
          : data.website?.domain,
        data.profile.name || data.profile.email,
        "Updated " + accountDate.format(new Date(data.asOf)) + " PKT",
      ]
    : [
        data.profile.email,
        "Updated " + accountDate.format(new Date(data.asOf)) + " PKT",
      ];
  meta.append(element("div", subParts.filter(Boolean).join(" · "), "account-hero-sub"));
  left.append(meta);

  const badges = element("div", undefined, "account-hero-badges");
  if (isSite && data.website?.socialProfiles?.length) {
    for (const sp of data.website.socialProfiles) {
      badges.append(pill(sp.platform + (sp.handle ? ": " + sp.handle : ""), "profile"));
    }
  } else if (!isSite && data.workspaceSummary) {
    badges.append(
      pill(integer.format(data.workspaceSummary.websites) + " Websites", "website"),
      pill(integer.format(data.workspaceSummary.brandProfiles) + " Brand Profiles", "profile"),
      pill(integer.format(data.workspaceSummary.articles) + " Articles", "written"),
      pill(integer.format(data.workspaceSummary.socialPosts) + " Social Drafts", "scheduled"),
    );
  }
  hero.append(left, badges);
  return hero;
}

function renderSitePage(data, base, page) {
  const { website, siteActivity, articles, keywords } = data;
  const isProfile = website.workspaceType === "brand_profile";
  const scope = (tab) => base + "?" + new URLSearchParams({ site: website.id, page }) + "#" + tab;
  const pager = (tab, total) => detailPager(base, website.id, page, total, tab);
  const socialCount = (data.socialPosts?.length ?? 0) || data.channels.reduce((s, c) => s + c.studioDrafts + c.writerCopies, 0);
  const siteTel = data.telemetry?.siteTelemetry ?? null;
  const siteResources = siteTel?.byResource ?? [];
  const siteArticleResources = siteResources.filter((r) => r.category === "articles");
  const siteArticleCat = (siteTel?.byCategory ?? []).find((c) => c.category === "articles");
  const resourceMap = indexByResource(siteResources);
  const articleTitleMap = indexArticleTitles(articles);

  return workspaces({
    overview: [
      workspaceCards(isProfile
        ? [
            ["Workspace type", "Brand Profile"],
            ["Articles", website.articles],
            ["Social posts", socialCount],
            ["Site LLM calls (30d)", siteTel?.llmCalls30d ?? 0],
            ["Site HTTP reqs (30d)", siteTel?.httpRequests30d ?? 0],
            ["Site Tokens (30d)", siteTel?.llmTokens30d ?? 0],
          ]
        : [
            ["Sitemap URLs", website.urls],
            ["Articles", website.articles],
            ["Social posts", socialCount],
            ["Site LLM calls (30d)", siteTel?.llmCalls30d ?? 0],
            ["Site HTTP reqs (30d)", siteTel?.httpRequests30d ?? 0],
            ["Site Tokens (30d)", siteTel?.llmTokens30d ?? 0],
          ]),
      detailSection("site-overview", "Workspace breakdown", table(["Workspace area", "Saved records"], [
        [link("Articles (Writer)", scope("writer")), integer.format(website.articles)],
        [link("Social Posts", scope("social")), integer.format(socialCount)],
        [link("Keywords", scope("keywords")), integer.format(website.keywords)],
        ...(!isProfile ? [
          [link("On-Page SEO", scope("on-page")), integer.format(siteActivity.onPageAudits)],
          [link("Technical SEO", scope("technical")), integer.format(siteActivity.technicalAudits)],
          [link("Off-Page & Outreach", scope("off-page")), integer.format(siteActivity.backlinks + siteActivity.outreach)],
        ] : []),
      ], "")),
      detailSection(
        "site-telemetry-categories",
        "Website API, LLM & Image usage by category (30 days)",
        renderCategoryTable(
          siteTel?.byCategory,
          !data.telemetry?.configured
            ? "Add read-only CF_ANALYTICS_API_TOKEN secret to Studio Admin Worker to load per-website telemetry."
            : "No category-level API or LLM calls recorded for this website in the last 30 days yet.",
        ),
        "Breaks down Articles, Social, Studio AI Chat, SEO, Email, News, Website Builder, and Image Gen for this workspace",
      ),
    ],
    writer: [
      workspaceCards([
        ["Saved articles", website.articles],
        ["Articles LLM calls (30d)", siteArticleCat?.llmCalls ?? 0],
        ["Articles Image calls (30d)", siteArticleCat?.imageCalls ?? 0],
        ["Articles Tokens (30d)", siteArticleCat?.tokens ?? 0],
        ["Articles Est. cost (30d)", formatUsdMicros(siteArticleCat?.usdMicros ?? 0)],
      ]),
      detailSection(
        "site-articles",
        "Articles for this workspace",
        renderArticlesTable(articles, "No linked articles on this page.", resourceMap),
      ),
      detailSection(
        "site-article-telemetry",
        "Per-article API & LLM usage (30 days)",
        renderResourceUsageTable(
          siteArticleResources,
          "No per-article LLM or image calls recorded for this website in the last 30 days yet.",
          articleTitleMap,
        ),
        "Individual article-level LLM calls, image calls, tokens, and estimated cost",
      ),
      pager("writer", website.articles),
    ],
    social: renderSocialPostsSection(data, false),
    email: renderSocialPostsSection(data, true),
    news: [newsSection(data)],
    keywords: [detailSection("site-keywords", "Saved keywords", table(["Keyword", "Saved (PKT)"], keywords.map((item) => [
      element("strong", item.keyword ?? "Unnamed keyword"), accountDate.format(new Date(item.at)),
    ]), "No saved keywords on this page.")), pager("keywords", website.keywords)],
    "on-page": [seoSection(data, ["on-page"], "On-page activity", [["Saved audits", siteActivity.onPageAudits]])],
    technical: [seoSection(data, ["technical"], "Technical activity", [["Saved audits", siteActivity.technicalAudits]])],
    "off-page": [seoSection(data, ["off-page", "outreach"], "Off-page activity", [["Backlink records", siteActivity.backlinks], ["Outreach records", siteActivity.outreach]])],
    "ai-chats": [buildAccountAiChatsSection(accountPageId, website.id)],
    usage: [
      workspaceCards([
        ["Site HTTP reqs (30d)", siteTel?.httpRequests30d ?? 0],
        ["Site HTTP reqs (24h)", siteTel?.httpRequests24h ?? 0],
        ["Site LLM calls (30d)", siteTel?.llmCalls30d ?? 0],
        ["Site Image calls (30d)", siteTel?.imageCalls30d ?? 0],
        ["Site Tokens (30d)", siteTel?.llmTokens30d ?? 0],
        ["Site Est. cost (30d)", formatUsdMicros(siteTel?.llmUsdMicros30d ?? 0)],
        ["Supabase ledger entries", siteActivity.modelEntries],
      ]),
      detailSection(
        "site-usage-categories",
        "Website usage by category (30 days)",
        renderCategoryTable(siteTel?.byCategory, "No category-level telemetry recorded for this website yet."),
      ),
      detailSection(
        "site-usage-resources",
        "Per-article & resource usage (30 days)",
        renderResourceUsageTable(siteResources, "No resource-level telemetry recorded for this website yet.", articleTitleMap),
      ),
    ],
  });
}

function renderAccountPage(data, base, page) {
  const websitesOnly = data.websites.filter((s) => s.workspaceType !== "brand_profile");
  const brandProfilesOnly = data.websites.filter((s) => s.workspaceType === "brand_profile");
  const wsSummary = data.workspaceSummary;
  const totalWebsites = wsSummary ? wsSummary.websites : websitesOnly.length;
  const totalProfiles = wsSummary ? wsSummary.brandProfiles : brandProfilesOnly.length;
  const totalArticles = wsSummary ? wsSummary.articles : data.activity.writerCloudCopies.total;
  const totalSocial = wsSummary ? wsSummary.socialPosts : data.channels.reduce((sum, c) => sum + c.studioDrafts + c.writerCopies, 0);
  const accountArticles = data.articles ?? data.titles;

  const acctTel = data.telemetry;
  const siteTelMap = indexBySite(acctTel?.bySite);
  const allResources = acctTel?.byResource ?? [];
  const articleResources = allResources.filter((r) => r.category === "articles");
  const articleCat = (acctTel?.byCategory ?? []).find((c) => c.category === "articles");
  const resourceMap = indexByResource(allResources);
  const articleTitleMap = indexArticleTitles(accountArticles);
  const effectiveLlmCalls = Math.max(Number(data.modelEntries) || 0, Number(acctTel?.llmCalls30d) || 0);

  const overviewSections = [
    workspaceCards([
      ["Connected websites", totalWebsites],
      ["Custom brand profiles", totalProfiles],
      ["Active articles", totalArticles],
      ["Social drafts", totalSocial],
      ["LLM API calls (30d)", effectiveLlmCalls],
      ["AI Image calls (30d)", acctTel?.imageCalls30d ?? 0],
      ["HTTP requests (30d)", acctTel?.httpRequests30d ?? 0],
      ["LLM tokens (30d)", acctTel?.llmTokens30d ?? 0],
    ]),
    detailSection(
      "websites",
      "Connected websites",
      table(
        ["Website", "Domain", "Sitemap URLs", "Articles", "Keywords", "HTTP (30d)", "LLM / Img (30d)", "Tokens (30d)"],
        websitesOnly.map((site) => {
          const st = siteTelMap.get(String(site.id || "").toLowerCase());
          const aiCalls = (st?.llmCalls ?? 0) + (st?.imageCalls ?? 0);
          return [
            link(site.name ?? site.domain ?? "Unnamed site", base + "?" + new URLSearchParams({ site: site.id })),
            site.domain ?? "—",
            integer.format(site.urls),
            integer.format(site.articles),
            integer.format(site.keywords),
            st ? integer.format(st.httpRequests) : "0",
            st ? integer.format(aiCalls) : "0",
            st ? integer.format(st.tokens) : "0",
          ];
        }),
        "No connected websites on this page.",
      ),
      integer.format(totalWebsites) + " website workspace" + (totalWebsites === 1 ? "" : "s") + " · Click a website for per-category & per-article API analytics",
    ),
    detailSection(
      "brand-profiles",
      "Custom brand profiles (Website-free)",
      table(
        ["Brand profile", "Niche", "Linked social accounts", "Articles", "HTTP (30d)", "LLM / Img (30d)", "Tokens (30d)"],
        brandProfilesOnly.map((profile) => {
          const st = siteTelMap.get(String(profile.id || "").toLowerCase());
          const aiCalls = (st?.llmCalls ?? 0) + (st?.imageCalls ?? 0);
          const handles = profile.socialProfiles?.length
            ? profile.socialProfiles.map((sp) => sp.platform).join(", ")
            : "None added";
          return [
            link(profile.name ?? "Custom Brand Profile", base + "?" + new URLSearchParams({ site: profile.id })),
            profile.niche ?? "General",
            handles,
            integer.format(profile.articles),
            st ? integer.format(st.httpRequests) : "0",
            st ? integer.format(aiCalls) : "0",
            st ? integer.format(st.tokens) : "0",
          ];
        }),
        "No website-free custom brand profiles created yet.",
      ),
      integer.format(totalProfiles) + " custom profile" + (totalProfiles === 1 ? "" : "s"),
    ),
    detailPager(base, null, page, data.activity.connectedSites.total, "overview"),
    detailSection("recent", "Recent recorded activity",
      table(["Activity", "Time (PKT)"], data.recent.map((item) => [item.category, accountDate.format(new Date(item.at))]),
        "No recent activity in the connected sources.")),
  ];

  const usageCards = [
    ...(data.plan ? [["Effective plan", data.plan]] : []),
    ["LLM API calls (30d)", effectiveLlmCalls],
    ["AI Image calls (30d)", acctTel?.imageCalls30d ?? 0],
    ["HTTP requests (30d)", acctTel?.httpRequests30d ?? 0],
    ["HTTP requests (24h)", acctTel?.httpRequests24h ?? 0],
    ["LLM tokens (30d)", acctTel?.llmTokens30d ?? 0],
    ["Est. AI cost (30d)", formatUsdMicros(acctTel?.llmUsdMicros30d ?? 0)],
    ["Avg HTTP latency", acctTel?.avgHttpMs ? acctTel.avgHttpMs + " ms" : "—"],
  ];
  if (data.builderCredits) {
    usageCards.push(["Free Builder credits spent", data.builderCredits.free?.total ?? 0]);
    usageCards.push(["Pro Builder credits spent", data.builderCredits.pro?.total ?? 0]);
  }

  return workspaces({
    overview: overviewSections,
    writer: [
      workspaceCards([
        ["Active articles", totalArticles],
        ["Saved today", data.activity.writerCloudCopies.today],
        ...(wsSummary ? [["In Trash (7-day)", wsSummary.trashedArticles]] : []),
        ["Articles LLM calls (30d)", articleCat?.llmCalls ?? 0],
        ["Articles Image calls (30d)", articleCat?.imageCalls ?? 0],
        ["Articles Tokens (30d)", articleCat?.tokens ?? 0],
        ["Articles Est. cost (30d)", formatUsdMicros(articleCat?.usdMicros ?? 0)],
      ]),
      detailSection(
        "articles",
        "Writer articles",
        renderArticlesTable(accountArticles, "No articles saved yet.", resourceMap),
      ),
      detailSection(
        "account-article-telemetry",
        "Per-article API & LLM usage (30 days)",
        renderResourceUsageTable(
          articleResources,
          "No per-article LLM or image calls recorded in the last 30 days yet.",
          articleTitleMap,
        ),
        "Individual article-level LLM calls, image calls, tokens, and estimated cost across all workspaces",
      ),
      detailPager(base, null, page, data.activity.writerCloudCopies.total, "writer"),
    ],
    social: renderSocialPostsSection(data, false),
    email: renderSocialPostsSection(data, true),
    news: [newsSection(data)],
    keywords: [
      workspaceCards([["Saved keywords", data.activity.keywords.total], ["Saved today", data.activity.keywords.today]]),
      detailSection("keyword-sites", "Keyword research by workspace",
        table(["Workspace", "Type", "Saved keywords"], data.websites.map((site) => [
          link(site.name ?? site.domain ?? "View workspace", base + "?" + new URLSearchParams({ site: site.id }) + "#keywords"),
          workspaceBadge(site.workspaceType),
          integer.format(site.keywords),
        ]), "No workspaces on this page.")),
      detailPager(base, null, page, data.activity.connectedSites.total, "keywords"),
    ],
    "on-page": [seoSection(data, ["on-page"], "On-page activity", [["Saved audits", data.activity.onPageAudits.total], ["Today", data.activity.onPageAudits.today]])],
    technical: [seoSection(data, ["technical"], "Technical activity", [["Saved audits", data.activity.technicalAudits.total], ["Today", data.activity.technicalAudits.today]])],
    "off-page": [seoSection(data, ["off-page", "outreach"], "Off-page activity", [["Backlink records", data.activity.backlinks.total], ["Outreach records", data.activity.outreach.total]])],
    builder: [
      workspaceCards([["Website Builder projects", data.builderTotal]]),
      detailSection("builder", "Website Builder projects", table(["Website", "Status", "Last updated (PKT)"], data.builderSites.map((site) => [
        element("strong", site.name ?? "Unnamed project"),
        pill(site.published ? "Published" : "Draft", site.published ? "published" : "neutral"),
        accountDate.format(new Date(site.updatedAt)),
      ]), "No Builder projects on this page.")),
      detailPager(base, null, page, data.builderTotal, "builder"),
    ],
    "ai-chats": [buildAccountAiChatsSection(accountPageId, null)],
    usage: [
      workspaceCards(usageCards),
      detailSection(
        "telemetry-scope",
        "Public Pool vs. Studio usage (30 days)",
        renderScopeTable(
          acctTel?.byScope,
          !acctTel || !acctTel.configured
            ? "Add read-only CF_ANALYTICS_API_TOKEN secret to Studio Admin Worker to load scope telemetry."
            : "No scope-attributed usage recorded in the last 30 days yet.",
        ),
        "Separates this user's Public AI Agent & Free Tools usage from Studio AI Agent & Workbenches",
      ),
      detailSection(
        "telemetry-category",
        "Usage by category across all workspaces (30 days)",
        renderCategoryTable(
          acctTel?.byCategory,
          !acctTel || !acctTel.configured
            ? "Add read-only CF_ANALYTICS_API_TOKEN secret to Studio Admin Worker to load category telemetry."
            : "No category-attributed usage recorded in the last 30 days yet.",
        ),
        "Articles, Social Media, Studio AI Agent Chat, Public AI Agent Chat, SEO, Email, Website Builder, and AI Images",
      ),
      detailSection(
        "telemetry-models",
        "Live LLM & Image AI usage by provider & model (30 days)",
        table(
          ["Provider", "Model", "Calls (30d)", "Prompt tokens", "Completion tokens", "Est. cost"],
          (acctTel?.models ?? []).map((m) => [
            pill(m.provider, "website"),
            element("strong", m.model),
            integer.format(m.calls),
            integer.format(m.promptTokens),
            integer.format(m.completionTokens),
            formatUsdMicros(m.usdMicros),
          ]),
          !acctTel || !acctTel.configured
            ? "Add read-only CF_ANALYTICS_API_TOKEN secret to Studio Admin Worker to load Cloudflare Analytics Engine telemetry."
            : "No live LLM or Image AI calls recorded in the last 30 days yet.",
        ),
        "Streamed from Cloudflare Workers Analytics Engine (zero Supabase write overhead)",
      ),
      detailSection(
        "telemetry-routes",
        "Cloudflare HTTP & API route activity (30 days)",
        table(
          ["Route", "Group", "Requests", "Errors", "Avg latency"],
          (acctTel?.routes ?? []).map((r) => [
            element("strong", r.route),
            pill(r.routeGroup, "neutral"),
            integer.format(r.requests),
            r.errors > 0 ? pill(integer.format(r.errors), "trashed") : "0",
            r.avgMs + " ms",
          ]),
          !acctTel || !acctTel.configured
            ? "Add read-only CF_ANALYTICS_API_TOKEN secret to Studio Admin Worker to load HTTP route telemetry."
            : "No API or Studio HTTP requests recorded in the last 30 days yet.",
        ),
        "Tracks /api/* and /studio/* routes only (static assets and bots excluded)",
      ),
      detailSection("models", "Recorded Supabase ledger",
        table(["Model", "Today", "Entries", "Tokens", "Estimated cost"], data.models.map((usage) => [
          element("strong", usage.model),
          integer.format(usage.today),
          integer.format(usage.calls),
          integer.format(usage.tokens),
          usage.withCostEstimate ? dollars.format(usage.costMicros / 1000000) : "—",
        ]), "No Supabase ledger rows recorded for this account.")),
    ],
  });
}

async function loadAccountPage(fresh = false) {
  const params = new URLSearchParams(location.search);
  const site = params.get("site");
  const page = Number(params.get("page") ?? "1");
  const root = $("account-page");
  root.hidden = false;
  $("page-title").textContent = site ? "Workspace details" : "Account details";
  $("page-description").textContent = "";
  $("breadcrumb").textContent = "Accounts";
  $("range-control").hidden = true;
  $("refresh-metrics").hidden = false;
  $("dataset-label").textContent = "Live data";
  $("dataset-label").parentElement.classList.add("live-label");
  document.querySelector('[data-nav="tools"]').hidden = false;
  document.querySelector('[data-nav="accounts"]').setAttribute("aria-current", "true");
  const base = "/accounts/" + encodeURIComponent(accountPageId);
  const trail = element("div", undefined, "workspace-trail");
  trail.append(link("← " + (site ? "Back to account" : "Back to accounts"), site ? base : "/#accounts"));
  if (site) trail.append(link("All accounts", "/#accounts"));
  const status = $("status");
  status.hidden = false;
  status.textContent = "Loading account activity…";
  const search = new URLSearchParams({ id: accountPageId, page: params.get("page") ?? "1" });
  if (site !== null) search.set("site", site);
  if (fresh === true) search.set("fresh", "1");
  try {
    const response = await fetch("/api/account-page?" + search);
    if (!response.ok) throw new Error("Unavailable");
    const data = await response.json();
    $("page-title").textContent = data.website?.name ?? data.website?.domain ?? data.profile.name ?? data.profile.email ?? "Account activity";
    $("page-description").textContent = [
      data.website?.workspaceType === "brand_profile" ? "Custom Brand Profile" : data.website?.domain,
      data.website ? (data.profile.name || data.profile.email) : data.profile.email,
      "Updated " + accountDate.format(new Date(data.asOf)) + " PKT",
    ].filter(Boolean).join(" · ");
    status.hidden = true;
    const hero = renderAccountHero(data, Boolean(site));
    set("account-page", trail, hero, ...(site ? renderSitePage(data, base, page) : renderAccountPage(data, base, page)));
    selectWorkspace();
  } catch {
    status.textContent = "Account or website activity could not be loaded.";
    const retry = element("button", "Retry", "inline-link");
    retry.type = "button";
    retry.addEventListener("click", loadAccountPage);
    set("account-page", trail, retry);
  }
}

async function loadAccounts(page) {
  accountRequest?.abort();
  const controller = new AbortController();
  accountRequest = controller;
  set("account-list", element("p", "Loading accounts…", "empty"));
  const button = (label, handler, disabled = false) => {
    const item = element("button", label, "inline-link");
    item.type = "button";
    item.disabled = disabled;
    item.addEventListener("click", handler);
    return item;
  };
  const searchVal = ($("live-account-search")?.value ?? "").trim();
  const sortVal = $("live-account-sort")?.value ?? "last_signed_in";
  const query = new URLSearchParams({ page: String(page) });
  if (searchVal) query.set("search", searchVal);
  if (sortVal !== "last_signed_in") query.set("sort", sortVal);

  try {
    const response = await fetch("/api/accounts?" + query, { signal: controller.signal });
    if (!response.ok) throw new Error("Unavailable");
    const { accounts, hasMore, totalMatches } = await response.json();
    if (accountRequest !== controller || controller.signal.aborted) return;

    const hasRich = accounts.some((a) => a.plan !== undefined);
    const rows = accounts.map((account) => {
      const href = "/accounts/" + encodeURIComponent(account.id);
      const userCell = element("div", undefined, "user-cell");
      userCell.append(element("span", initialsOf(account.name, account.email), "avatar"));
      const meta = element("div", undefined, "user-meta");
      meta.append(link(account.name ?? account.email ?? "Unnamed account", href, "account-link"));
      const sub = element("div", undefined, "user-sub");
      if (account.email) sub.append(element("span", account.email));
      if (account.email && account.emailVerified) sub.append(pill("Verified", "verified"));
      meta.append(sub);
      userCell.append(meta);

      const providers = account.providers.map((name) => name === "google" ? "Google" : name).join(", ") || "—";

      if (!hasRich) {
        return [
          userCell,
          providers,
          accountDate.format(new Date(account.createdAt)),
          accountDate.format(new Date(account.lastSignedInAt)),
          link("Inspect →", href, "inline-link"),
        ];
      }

      const chips = element("div", undefined, "count-chips");
      const addChip = (label, val) => {
        const chip = element("span", undefined, "count-chip");
        chip.append(element("strong", integer.format(val)), document.createTextNode(" " + label));
        chips.append(chip);
      };
      addChip("Sites", account.websitesCount);
      addChip("Profiles", account.brandProfilesCount);
      addChip("Articles", account.articlesCount);
      addChip("Social", account.socialPostsCount);
      addChip("LLM", account.llmCalls);
      if (typeof account.httpRequests30d === "number") addChip("HTTP", account.httpRequests30d);

      return [
        userCell,
        planBadge(account.plan),
        chips,
        providers,
        accountDate.format(new Date(account.lastSignedInAt)),
        link("Inspect →", href, "inline-link"),
      ];
    });

    const columns = hasRich
      ? ["Account", "Plan", "Workspaces & Output", "Providers", "Last sign-in (PKT)", ""]
      : ["Account", "Providers", "Registered (PKT)", "Last sign-in (PKT)", ""];

    const summary = totalMatches !== undefined
      ? element("p", integer.format(totalMatches) + " matching account" + (totalMatches === 1 ? "" : "s"), "result-count")
      : element("p", "Showing " + integer.format(accounts.length) + " accounts on page " + integer.format(page), "result-count");

    const toolbar = element("div", undefined, "toolbar account-pager");
    toolbar.append(
      button("← Previous", () => loadAccounts(page - 1), page === 1),
      element("span", "Page " + integer.format(page)),
      button("Next →", () => loadAccounts(page + 1), !hasMore),
    );
    set("account-list", summary, table(columns, rows, "No signed-in accounts match your search."), toolbar);
  } catch {
    if (controller.signal.aborted || accountRequest !== controller) return;
    set("account-list", element("p", "Accounts could not be loaded.", "empty"),
      button("Retry", () => loadAccounts(page)));
  }
}

function showView() {
  const hash = location.hash.slice(1);
  const live = snapshot?.mode === "live";
  activeView = Object.hasOwn(descriptions, hash) && (live || (hash !== "api-llm" && hash !== "ai-agents" && hash !== "monetization" && hash !== "inbox")) ? hash : "overview";
  if (live && activeView !== "accounts") {
    accountRequest?.abort();
    set("account-list");
  }
  for (const panel of document.querySelectorAll("[data-demo-only]")) panel.hidden = live;
  $("refresh-metrics").hidden = !live;
  $("live-billing").hidden = !live;
  $("live-accounts-toolbar").hidden = !live;
  if ($("live-tools-view")) $("live-tools-view").hidden = !live;
  $("metrics").classList.toggle("metrics-live", live);
  const [title, description] = descriptions[activeView];
  $("page-title").textContent = title;
  $("page-description").textContent = description;
  $("breadcrumb").textContent = title;
  const showRange = Boolean(snapshot) && activeView === "overview" && (!live || Boolean(snapshot.dailySeries?.length));
  $("range-control").hidden = !showRange;
  document.querySelectorAll("[data-nav]").forEach((navLink) => {
    navLink.hidden = !live && (navLink.dataset.nav === "api-llm" || navLink.dataset.nav === "ai-agents" || navLink.dataset.nav === "monetization" || navLink.dataset.nav === "inbox");
    if (navLink.dataset.nav === activeView) navLink.setAttribute("aria-current", "page");
    else navLink.removeAttribute("aria-current");
  });
  for (const view of Object.keys(descriptions)) $(view).hidden = !snapshot || view !== activeView;
  if (snapshot) {
    if (activeView === "overview") renderOverview();
    if (activeView === "api-llm" && live) renderApiLlm();
    if (activeView === "ai-agents" && live) void loadAiEvals(1);
    if (activeView === "inbox" && live) window.dispatchEvent(new CustomEvent("studio-admin:inbox-open"));
    if (activeView === "monetization" && live) window.dispatchEvent(new CustomEvent("studio-admin:monetization-open"));
    if (activeView === "accounts") {
      if (live) void loadAccounts(1);
      else renderAccounts();
    }
    if (activeView === "tools") {
      if (live) renderLiveTools();
      else renderTools();
    }
    window.dispatchEvent(new CustomEvent("studio-admin:view", { detail: { view: activeView } }));
  }
}

async function loadOverview(fresh = false) {
  pendingRequest?.abort();
  const controller = new AbortController();
  pendingRequest = controller;
  const status = $("status");
  status.hidden = false;
  status.textContent = snapshot ? "Refreshing dashboard…" : "Loading dashboard…";
  let supportReference;
  try {
    const query = new URLSearchParams({ days: $("days").value });
    if (fresh === true) query.set("fresh", "1");
    const response = await fetch("/api/overview?" + query, { signal: controller.signal });
    if (!response.ok) {
      const reference = response.headers.get("X-Studio-Admin-Reference");
      if (response.status === 503 && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(reference ?? "")) supportReference = reference;
      throw new Error("Unavailable");
    }
    const next = await response.json();
    if (pendingRequest !== controller) return;
    snapshot = next;
    status.hidden = true;
    const live = snapshot.mode === "live";
    $("dataset-label").textContent = live ? "Live data" : "Demo data";
    $("dataset-label").parentElement.classList.toggle("live-label", live);
    $("dataset-footer").textContent = live
      ? "Last refreshed " + accountDate.format(new Date(snapshot.asOf)) + " PKT"
      : "Fictional dataset · Snapshot as of " + formatDate(snapshot.datasetDate, longDate) + " UTC";
    showView();
  } catch {
    if (pendingRequest !== controller || controller.signal.aborted) return;
    const retry = element("button", "Retry", "inline-link");
    retry.type = "button";
    retry.addEventListener("click", loadOverview);
    status.replaceChildren(document.createTextNode("Dashboard data could not be loaded. "), retry);
    if (supportReference) status.append(document.createTextNode(" Support reference: " + supportReference));
  }
}

initTheme();

window.addEventListener("hashchange", () => {
  if (accountPageId) {
    selectWorkspace();
    return;
  }
  if ($("account-detail").open) $("account-detail").close();
  showView();
});
document.querySelector(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  $("main").focus();
});
$("days").addEventListener("change", () => {
  if (snapshot?.mode === "live" && snapshot.dailySeries?.length) {
    renderLiveChartsAndAdoption();
  } else {
    void loadOverview();
  }
});
$("refresh-metrics").addEventListener("click", () => {
  if (accountPageId) void loadAccountPage(true);
  else void loadOverview(true);
});
$("refresh-live-timeline")?.addEventListener("click", () => void loadOverview(true));
document.querySelectorAll("[data-api-tab]").forEach((btn) => {
  btn.addEventListener("click", () => selectApiSubtab(btn.dataset.apiTab));
});
$("refresh-ai-evals")?.addEventListener("click", () => void loadAiEvals(activeEvalPage));
document.querySelectorAll("[data-eval-agent]").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeEvalAgent = btn.dataset.evalAgent || "all";
    document.querySelectorAll("[data-eval-agent]").forEach((b) => {
      if (b.dataset.evalAgent === activeEvalAgent) b.setAttribute("aria-current", "location");
      else b.removeAttribute("aria-current");
    });
    void loadAiEvals(1);
  });
});
document.querySelectorAll("[data-eval-filter]").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeEvalFilter = btn.dataset.evalFilter || "all";
    document.querySelectorAll("[data-eval-filter]").forEach((b) => {
      b.classList.toggle("active", b.dataset.evalFilter === activeEvalFilter);
    });
    void loadAiEvals(1);
  });
});

$("live-account-search")?.addEventListener("input", () => {
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(() => {
    if (snapshot?.mode === "live" && activeView === "accounts") void loadAccounts(1);
  }, 240);
});
$("live-account-sort")?.addEventListener("change", () => {
  if (snapshot?.mode === "live" && activeView === "accounts") void loadAccounts(1);
});

for (const id of ["account-search", "plan-filter"]) {
  $(id).addEventListener(id === "account-search" ? "input" : "change", () => { if (snapshot?.mode === "demo") renderAccounts(); });
}
for (const id of ["tool-search", "tool-sort"]) {
  $(id).addEventListener(id === "tool-search" ? "input" : "change", () => { if (snapshot?.mode === "demo") renderTools(); });
}
for (const id of ["live-recorded-tools-search", "live-recorded-tools-sort"]) {
  $(id)?.addEventListener(id === "live-recorded-tools-search" ? "input" : "change", () => {
    if (snapshot?.mode === "live") renderLiveTools();
  });
}

if (accountPageId) {
  void loadAccountPage();
} else {
  showView();
  void loadOverview();
}
