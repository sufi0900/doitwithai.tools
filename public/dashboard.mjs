const $ = (id) => document.getElementById(id);
const integer = new Intl.NumberFormat("en");
const shortDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });
const longDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const formatDate = (value, formatter = shortDate) => formatter.format(new Date(value + "T00:00:00Z"));
const descriptions = {
  overview: ["Overview", "Account activity, connected sites, and tool usage."],
  accounts: ["Accounts", "Find an account and review its plan, sites, and usage."],
  tools: ["Tools", "Compare completed runs and likes across the demo catalog."],
};

let snapshot;
let pendingRequest;
let activeView = "overview";
let accountRequest;
const accountPageId = /^\/accounts\/([a-f0-9-]+)$/.exec(location.pathname)?.[1];
const accountDate = new Intl.DateTimeFormat("en", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi",
});

function element(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}

function set(id, ...children) {
  $(id).replaceChildren(...children);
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

function renderMetrics() {
  const { totals, days, accountActivity } = snapshot;
  const metrics = snapshot.mode === "live" ? [
    ["Registered accounts", totals.accounts, "Total signups", "activity-mark"],
    ["New accounts today", totals.signupsToday, "Since midnight in Pakistan", "new-mark"],
    ["Accounts signed in today", accountActivity.signedInToday, "Unique accounts since midnight in Pakistan", "activity-mark"],
    ["Accounts signed in over 7 days", accountActivity.signedInLastSevenDays, "Today and the preceding 6 days in Pakistan", "activity-mark"],
    ["Accounts ever signed in", accountActivity.signedInEver, "Unique accounts with a recorded sign-in", "activity-mark"],
    ["Public tool runs", totals.toolRuns, "All-time recorded completions", "runs-mark"],
  ] : [
    ["Sign-ins today", totals.signInsToday, integer.format(totals.signInsInRange) + " in the last " + days + " days", "activity-mark"],
    ["New accounts today", totals.signupsToday, integer.format(totals.signupsInRange) + " in the last " + days + " days", "new-mark"],
    ["Paying accounts", totals.paidAccounts, integer.format(snapshot.accounts.length) + " accounts total", "paying-mark"],
    ["Tool runs", totals.toolRuns, "Last " + days + " days · all visitors", "runs-mark"],
  ];
  set("metrics", ...metrics.map(([label, value, note, icon]) => {
    const card = element("article", undefined, "metric");
    const heading = element("div", undefined, "metric-label");
    const mark = element("span", undefined, "metric-mark " + icon);
    mark.setAttribute("aria-hidden", "true");
    heading.append(element("h2", label), mark);
    card.append(heading, element("strong", integer.format(value)), element("p", note));
    return card;
  }));
}

function renderChart() {
  const { activity, days } = snapshot;
  const high = Math.max(4, Math.ceil(Math.max(...activity.flatMap(({ signIns, signups }) => [signIns, signups])) / 4) * 4);
  const axis = element("div", undefined, "axis");
  for (let line = 4; line >= 0; line--) axis.append(element("span", String(high * line / 4)));
  const plot = element("div", undefined, "plot");
  const labelEvery = days === 7 ? 1 : days === 14 ? 3 : 7;
  activity.forEach(({ date, signIns, signups }, index) => {
    const group = element("div", undefined, "chart-group");
    const pair = element("div", undefined, "bar-pair");
    for (const [value, type] of [[signIns, "signins"], [signups, "signups"]]) {
      const bar = element("span", undefined, "bar " + type);
      bar.style.height = (value / high * 100) + "%";
      pair.append(bar);
    }
    const label = index % labelEvery === 0 && index < days - labelEvery || index === days - 1;
    group.title = formatDate(date) + " · " + signIns + " sign-ins · " + signups + " new accounts";
    group.append(pair, element("span", label ? formatDate(date) : "", "axis-label"));
    plot.append(group);
  });
  $("range-summary").textContent = formatDate(activity[0].date) + " – " + formatDate(activity.at(-1).date) + " · UTC";
  set("chart", axis, plot);
  set("chart-data", table(["Date", "Sign-ins", "New accounts"], [...activity].reverse().map((day) => [
    formatDate(day.date), integer.format(day.signIns), integer.format(day.signups),
  ]), "", true));
}

function renderPlans() {
  const plans = [["Free", "free"], ["Pro Creator", "creator"], ["Pro Plus", "plus"]];
  const mix = element("div", undefined, "plan-mix");
  const track = element("div", undefined, "plan-track");
  track.setAttribute("aria-hidden", "true");
  const legend = element("ul", undefined, "plan-legend");
  for (const [plan, className] of plans) {
    const count = snapshot.accounts.filter((account) => account.plan === plan).length;
    const segment = element("span", undefined, className);
    segment.style.flexGrow = String(count);
    track.append(segment);
    const row = element("li");
    const name = element("span");
    name.append(element("span", undefined, "swatch " + className), document.createTextNode(plan));
    row.append(name, element("strong", integer.format(count)));
    legend.append(row);
  }
  const sites = element("div", undefined, "site-total");
  sites.append(element("span", "Connected sites"), element("strong", integer.format(snapshot.totals.connectedSites)));
  mix.append(track, legend, sites);
  set("plan-mix", mix);
}

function renderLiveUsage() {
  const { toolBreakdown, agency } = snapshot.usage;
  set("live-tools", table(["Tool", "Runs"], toolBreakdown.map(({ id, runs }) => [
    id.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" "),
    integer.format(runs),
  ]), "No public tool runs recorded.", true));

  const rows = [
    ["Token ledger entries", agency.tokenEntries],
    ["Recorded tokens", agency.totalTokens],
    ["Drafting", agency.jobs.drafting],
    ["Approved", agency.jobs.approved],
    ["Published", agency.jobs.published],
    ["Blocked", agency.jobs.blocked],
    ["Other job states", agency.jobs.other],
  ];
  const list = element("ul", undefined, "summary-list");
  for (const [label, count] of rows) {
    const row = element("li");
    row.append(element("span", label), element("strong", integer.format(count), "summary-value"));
    list.append(row);
  }
  set("live-agency", list);
}

function renderLiveBilling() {
  const { recordedEntitlements, planCounts } = snapshot.billing;
  $("live-entitlements-note").textContent = integer.format(recordedEntitlements)
    + (recordedEntitlements === 1 ? " account has a saved plan record" : " accounts have saved plan records");
  // Standard quotas from PLAN_ENTITLEMENTS in lib/studio/quotas.server.ts.
  const plans = [
    ["Free", planCounts.free, 1, 5],
    ["Pro Creator", planCounts.proCreator, 20, 50],
    ["Pro Plus", planCounts.proPlus, 50, 200],
  ];
  set("live-plans", table(["Effective plan", "Accounts"], plans.map(([plan, accounts]) => [
    plan, integer.format(accounts),
  ]), "", true));
  set("live-quotas", table(["Plan", "Articles / month", "Snapshots / day"], plans.map(([plan, , articles, snapshots]) => [
    plan, integer.format(articles), integer.format(snapshots),
  ]), "", true));
}

function renderOverview() {
  renderMetrics();
  if (snapshot.mode === "live") {
    renderLiveUsage();
    renderLiveBilling();
    return;
  }
  renderChart();
  renderPlans();
  const list = element("ul", undefined, "summary-list");
  const sorted = [...snapshot.accounts].sort((a, b) => b.joined.localeCompare(a.joined));
  for (const account of sorted.slice(0, 4)) {
    const row = element("li");
    const initials = account.name.split(" ").map((part) => part[0]).join("");
    const identity = element("span", undefined, "summary-identity");
    identity.append(element("span", initials, "avatar"), accountLink(account));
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
    element("span", item.plan, "plan-pill"),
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

const activityLabels = {
  writerCloudCopies: "Writer cloud copies (last saved)", keywords: "Saved keyword records",
  connectedSites: "Connected Studio sites", sitemapUrls: "Known sitemap URLs",
  onPageAudits: "On-page audits", technicalAudits: "Technical audits", backlinks: "Saved backlinks",
  outreach: "Off-page outreach records", websiteAgentEvents: "Website agent events",
};
const dollars = new Intl.NumberFormat("en", {
  style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 6,
});

function link(label, href, className = "inline-link") {
  const anchor = element("a", label, className);
  anchor.href = href;
  return anchor;
}

function accountLinkToPage(account) {
  const item = link(account.id, "/accounts/" + encodeURIComponent(account.id), "account-link");
  item.setAttribute("aria-label", "View account for " + (account.name ?? account.email ?? account.id));
  return item;
}

function detailSection(id, title, content) {
  const section = element("section", undefined, "panel account-section");
  section.id = id;
  const heading = element("div", undefined, "panel-heading");
  heading.append(element("h2", title));
  section.append(heading, content);
  return section;
}

function detailPager(base, site, page, total, tab = "overview") {
  const pager = element("nav", undefined, "toolbar account-pager");
  pager.setAttribute("aria-label", "Account activity pages");
  const href = (number) => base + "?" + new URLSearchParams({ ...(site && { site }), page: number }) + "#" + tab;
  if (page > 1) pager.append(link("Previous", href(page - 1)));
  pager.append(element("span", "Page " + integer.format(page)));
  if (page * 25 < total) pager.append(link("Next", href(page + 1)));
  return pager;
}

const workspaceLabels = {
  overview: "Overview", writer: "Writer", social: "Social", email: "Email", news: "News",
  keywords: "Keywords", "on-page": "On-Page", technical: "Technical", "off-page": "Off-Page",
  builder: "Website Builder", usage: "API usage",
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
    card.append(element("span", label), element("strong", integer.format(value)));
    grid.append(card);
  }
  return grid;
}

function channelsSection(data, email = false) {
  const rows = data.channels.filter((row) => (row.platform === "Email") === email);
  const body = element("div");
  body.append(table(["Channel", "Synced Studio drafts", "Writer copies with content", "Latest save (PKT)"],
    rows.map((row) => [row.platform, integer.format(row.studioDrafts), integer.format(row.writerCopies),
      row.lastSavedAt ? accountDate.format(new Date(row.lastSavedAt)) : "—"]), "No channel data."),
    element("p", "Counts cover saved cloud records. Browser-only drafts and publishing activity are outside this report.", "account-note"));
  return detailSection(email ? "email-workspace" : "social-workspace", email ? "Email and newsletter" : "Social channels", body);
}

function newsSection(data) {
  return detailSection("news-workspace", "Website Builder posts in News",
    table(["Title", "Status", "Last updated (PKT)"], data.news.map((item) => [
      item.title ?? "Untitled post", item.status ?? "—", accountDate.format(new Date(item.at)),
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

function renderSitePage(data, base, page) {
  const { website, siteActivity, articles, keywords } = data;
  const scope = (tab) => base + "?" + new URLSearchParams({ site: website.id, page }) + "#" + tab;
  const pager = (tab, total) => detailPager(base, website.id, page, total, tab);
  return workspaces({
    overview: [
      workspaceCards([["Sitemap URLs", website.urls], ["Writer cloud copies", website.articles], ["Saved keywords", website.keywords]]),
      detailSection("site-overview", "Website activity", table(["Workspace", "Saved records"], [
        [link("Writer", scope("writer")), integer.format(website.articles)],
        [link("Keywords", scope("keywords")), integer.format(website.keywords)],
        [link("On-Page", scope("on-page")), integer.format(siteActivity.onPageAudits)],
        [link("Technical", scope("technical")), integer.format(siteActivity.technicalAudits)],
        [link("Off-Page", scope("off-page")), integer.format(siteActivity.backlinks + siteActivity.outreach)],
      ], "")),
    ],
    writer: [detailSection("site-articles", "Writer cloud copies", table(["Article title", "Last saved (PKT)"], articles.map((item) => [
      item.title ?? "Untitled Writer project", accountDate.format(new Date(item.at)),
    ]), "No linked Writer cloud copies on this page.")), pager("writer", website.articles)],
    social: [channelsSection(data)],
    email: [channelsSection(data, true)],
    news: [newsSection(data)],
    keywords: [detailSection("site-keywords", "Saved keywords", table(["Keyword", "Saved (PKT)"], keywords.map((item) => [
      item.keyword ?? "Unnamed keyword", accountDate.format(new Date(item.at)),
    ]), "No saved keywords on this page.")), pager("keywords", website.keywords)],
    "on-page": [seoSection(data, ["on-page"], "On-page activity", [["Saved audits", siteActivity.onPageAudits]])],
    technical: [seoSection(data, ["technical"], "Technical activity", [["Saved audits", siteActivity.technicalAudits]])],
    "off-page": [seoSection(data, ["off-page", "outreach"], "Off-page activity", [["Backlink records", siteActivity.backlinks], ["Outreach records", siteActivity.outreach]])],
    usage: [workspaceCards([["Recorded LLM entries for this site", siteActivity.modelEntries]])],
  });
}

function renderAccountPage(data, base, page) {
  return workspaces({
    overview: [
      workspaceCards([["Connected websites", data.activity.connectedSites.total], ["Writer cloud copies", data.activity.writerCloudCopies.total],
        ["Website Builder projects", data.builderTotal], ["Saved keywords", data.activity.keywords.total]]),
      detailSection("websites", "Connected websites",
        table(["Website", "Domain", "Sitemap URLs", "Writer copies", "Keywords"], data.websites.map((site) => [
          link(site.name ?? site.domain ?? "Unnamed site", base + "?" + new URLSearchParams({ site: site.id })),
          site.domain ?? "Unavailable", integer.format(site.urls), integer.format(site.articles), integer.format(site.keywords),
        ]), "No connected Studio sites on this page.")),
      detailPager(base, null, page, data.activity.connectedSites.total, "overview"),
      detailSection("recent", "Recent recorded activity",
        table(["Activity", "Time (PKT)"], data.recent.map((item) => [item.category, accountDate.format(new Date(item.at))]),
          "No recent activity in the connected sources.")),
    ],
    writer: [workspaceCards([["Cloud copies", data.activity.writerCloudCopies.total], ["Last saved today", data.activity.writerCloudCopies.today]]),
      detailSection("articles", "Recent Writer cloud copies",
        table(["Title", "Last saved (PKT)"], data.titles.map((item) => [item.title, accountDate.format(new Date(item.savedAt))]),
          "No titled cloud copies."))],
    social: [channelsSection(data)],
    email: [channelsSection(data, true)],
    news: [newsSection(data)],
    keywords: [workspaceCards([["Saved keywords", data.activity.keywords.total], ["Saved today", data.activity.keywords.today]]),
      detailSection("keyword-sites", "Keyword research by website",
        table(["Website", "Saved keywords"], data.websites.map((site) => [
          link(site.name ?? site.domain ?? "View website", base + "?" + new URLSearchParams({ site: site.id }) + "#keywords"),
          integer.format(site.keywords),
        ]), "No connected websites on this page.")),
      detailPager(base, null, page, data.activity.connectedSites.total, "keywords")],
    "on-page": [seoSection(data, ["on-page"], "On-page activity", [["Saved audits", data.activity.onPageAudits.total], ["Today", data.activity.onPageAudits.today]])],
    technical: [seoSection(data, ["technical"], "Technical activity", [["Saved audits", data.activity.technicalAudits.total], ["Today", data.activity.technicalAudits.today]])],
    "off-page": [seoSection(data, ["off-page", "outreach"], "Off-page activity", [["Backlink records", data.activity.backlinks.total], ["Outreach records", data.activity.outreach.total]])],
    builder: [workspaceCards([["Website Builder projects", data.builderTotal]]),
      detailSection("builder", "Website Builder projects", table(["Website", "Status", "Last updated (PKT)"], data.builderSites.map((site) => [
        site.name ?? "Unnamed project", site.published ? "Published" : "Draft", accountDate.format(new Date(site.updatedAt)),
      ]), "No Builder projects on this page.")), detailPager(base, null, page, data.builderTotal, "builder")],
    usage: [workspaceCards([["Recorded LLM entries", data.modelEntries]]),
      detailSection("models", "Recorded model usage",
        table(["Model", "Today", "Entries", "Tokens", "Estimated cost"], data.models.map((usage) => [
          usage.model, integer.format(usage.today), integer.format(usage.calls), integer.format(usage.tokens),
          usage.withCostEstimate ? dollars.format(usage.costMicros / 1000000) : "—",
        ]), "No LLM ledger entries. Untracked calls are outside this view."))],
  });
}

async function loadAccountPage() {
  const params = new URLSearchParams(location.search);
  const site = params.get("site");
  const page = Number(params.get("page") ?? "1");
  const root = $("account-page");
  root.hidden = false;
  $("page-title").textContent = site ? "Connected website" : "Account activity";
  $("page-description").textContent = "";
  $("breadcrumb").textContent = "Accounts";
  $("range-control").hidden = true;
  $("dataset-label").textContent = "Live data";
  $("dataset-label").parentElement.classList.add("live-label");
  document.querySelector('[data-nav="tools"]').hidden = true;
  document.querySelector('[data-nav="accounts"]').setAttribute("aria-current", "true");
  const base = "/accounts/" + encodeURIComponent(accountPageId);
  const trail = element("div", undefined, "workspace-trail");
  trail.append(link("← " + (site ? "Back to account" : "Back to accounts"), site ? base : "/#accounts"));
  if (site) trail.append(link("All accounts", "/#accounts"));
  const status = $("status");
  status.textContent = "Loading account activity…";
  const search = new URLSearchParams({ id: accountPageId, page: params.get("page") ?? "1" });
  if (site !== null) search.set("site", site);
  try {
    const response = await fetch("/api/account-page?" + search);
    if (!response.ok) throw new Error("Unavailable");
    const data = await response.json();
    $("page-title").textContent = data.website?.name ?? data.website?.domain ?? data.profile.name ?? data.profile.email ?? "Account activity";
    $("page-description").textContent = [
      data.website?.domain, data.website ? data.profile.name : data.profile.email,
      "Updated " + accountDate.format(new Date(data.asOf)) + " PKT",
    ].filter(Boolean).join(" · ");
    status.hidden = true;
    set("account-page", trail, ...(site ? renderSitePage(data, base, page) : renderAccountPage(data, base, page)));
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
  try {
    const response = await fetch("/api/accounts?page=" + page, { signal: controller.signal });
    if (!response.ok) throw new Error("Unavailable");
    const { accounts, hasMore } = await response.json();
    if (accountRequest !== controller || controller.signal.aborted) return;
    const rows = accounts.map((account) => [
      element("strong", account.name ?? "Name unavailable"),
      account.email ?? "No email",
      account.email ? (account.emailVerified ? "Verified" : "Unverified") : "—",
      account.providers.map((name) => name === "google" ? "Google" : name).join(", ") || "Unavailable",
      accountDate.format(new Date(account.createdAt)),
      accountDate.format(new Date(account.lastSignedInAt)),
      accountLinkToPage(account),
    ]);
    const toolbar = element("div", undefined, "toolbar");
    toolbar.append(
      button("Previous", () => loadAccounts(page - 1), page === 1),
      element("span", "Page " + integer.format(page)),
      button("Next", () => loadAccounts(page + 1), !hasMore),
    );
    set("account-list",
      table(["Name", "Email", "Email status", "Linked sign-in providers", "Registered (PKT)", "Last sign-in (PKT)", "User ID"],
        rows, "No signed-in accounts on this page."),
      toolbar);
  } catch {
    if (controller.signal.aborted || accountRequest !== controller) return;
    set("account-list", element("p", "Accounts could not be loaded.", "empty"),
      button("Retry", () => loadAccounts(page)));
  }
}

function showView() {
  const hash = location.hash.slice(1);
  const live = snapshot?.mode === "live";
  activeView = Object.hasOwn(descriptions, hash) && (!live || hash !== "tools") ? hash : "overview";
  if (live && activeView !== "accounts") {
    accountRequest?.abort();
    set("account-list");
  }
  for (const panel of document.querySelectorAll("[data-demo-only]")) panel.hidden = live;
  $("live-actions").hidden = !live;
  $("live-usage").hidden = !live;
  $("live-billing").hidden = !live;
  $("metrics").classList.toggle("metrics-live", live);
  const [title, description] = descriptions[activeView];
  $("page-title").textContent = title;
  $("page-description").textContent = live && activeView === "accounts" ? "Signed-in accounts, linked providers, and sign-in times." : live ? "Account totals, public tool usage, and recorded Agency activity." : description;
  $("breadcrumb").textContent = title;
  $("range-control").hidden = !snapshot || live || activeView === "accounts";
  document.querySelectorAll("[data-nav]").forEach((link) => {
    link.hidden = live && link.dataset.nav === "tools";
    if (link.dataset.nav === activeView) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  for (const view of Object.keys(descriptions)) $(view).hidden = !snapshot || view !== activeView;
  if (snapshot) {
    if (activeView === "overview") renderOverview();
    if (activeView === "accounts") {
      if (live) void loadAccounts(1);
      else renderAccounts();
    }
    if (activeView === "tools") renderTools();
  }
}

async function loadOverview() {
  pendingRequest?.abort();
  const controller = new AbortController();
  pendingRequest = controller;
  const status = $("status");
  status.hidden = false;
  status.textContent = snapshot ? "Refreshing dashboard…" : "Loading dashboard…";
  let supportReference;
  try {
    const response = await fetch("/api/overview?days=" + encodeURIComponent($("days").value), { signal: controller.signal });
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
      ? "Last refreshed " + new Intl.DateTimeFormat("en", {
          dateStyle: "medium",
          timeStyle: "short",
          timeZone: "Asia/Karachi",
        }).format(new Date(snapshot.asOf)) + " PKT"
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
$("days").addEventListener("change", loadOverview);
$("refresh-metrics").addEventListener("click", loadOverview);
for (const id of ["account-search", "plan-filter"]) {
  $(id).addEventListener(id === "account-search" ? "input" : "change", () => { if (snapshot?.mode === "demo") renderAccounts(); });
}
for (const id of ["tool-search", "tool-sort"]) {
  $(id).addEventListener(id === "tool-search" ? "input" : "change", () => { if (snapshot?.mode === "demo") renderTools(); });
}

if (accountPageId) {
  void loadAccountPage();
} else {
  showView();
  void loadOverview();
}
