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
let activityRequest;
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
  $("detail-activity").hidden = true;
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

function activityButton(account) {
  const button = element("button", account.id, "account-link");
  button.type = "button";
  button.setAttribute("aria-label", "View activity for " + (account.name ?? account.email ?? account.id));
  button.addEventListener("click", () => showActivity(account));
  return button;
}

async function showActivity(account) {
  activityRequest?.abort();
  const controller = new AbortController();
  activityRequest = controller;
  const dialog = $("account-detail");
  $("detail-title").textContent = account.name ?? account.email ?? "Account activity";
  $("detail-subtitle").textContent = account.id;
  set("detail-fields");
  $("detail-activity").hidden = false;
  set("detail-activity", element("p", "Loading activity…"));
  if (!dialog.open) dialog.showModal();
  try {
    const response = await fetch("/api/account-activity?id=" + encodeURIComponent(account.id), { signal: controller.signal });
    if (!response.ok) throw new Error("Unavailable");
    const data = await response.json();
    if (controller.signal.aborted || !dialog.open) return;
    set("detail-activity",
      element("p", "Current access: " + data.plan + " · Updated " + accountDate.format(new Date(data.asOf)) + " PKT"),
      element("h3", "Recorded Studio activity"),
      table(["Activity", "Today (PKT)", "Total"], Object.entries(activityLabels).map(([key, label]) => [
        label, integer.format(data.activity[key].today), integer.format(data.activity[key].total),
      ]), ""),
      element("h3", "Recent Writer cloud copies"),
      table(["Title", "Last saved (PKT)"], data.titles.map((item) => [
        item.title, accountDate.format(new Date(item.savedAt)),
      ]), "No titled cloud copies. Local Writer drafts are outside this view."),
      element("h3", "Connected websites"),
      table(["Site", "Domain", "Sitemap URLs"], data.sites.map((site) => [
        site.name ?? "Unnamed site", site.domain ?? "Unavailable", integer.format(site.urlCount),
      ]), "No connected Studio sites."),
      element("h3", "Recorded LLM usage by model"),
      table(["Model", "Today", "Entries", "Tokens", "With cost estimate", "Without cost estimate", "Estimated cost"],
        data.models.map((usage) => [
          usage.model, integer.format(usage.today), integer.format(usage.calls), integer.format(usage.tokens),
          integer.format(usage.withCostEstimate), integer.format(usage.calls - usage.withCostEstimate),
          usage.withCostEstimate ? dollars.format(usage.costMicros / 1000000) : "—",
        ]), "No attributed LLM ledger entries. Usage outside this ledger is untracked here."),
      element("h3", "Builder credits by plan at the time of the debit"),
      table(["Plan", "Today (PKT)", "Total"], [["free", "Free"], ["pro", "Pro"]].map(([key, label]) => [
        label, integer.format(data.builderCredits[key].today), integer.format(data.builderCredits[key].total),
      ]), ""),
      element("p", "Plan access, Builder credits, and model cost estimates measure different things. Provider charges and individual public tool runs are unavailable."));
  } catch {
    if (controller.signal.aborted || !dialog.open) return;
    const retry = element("button", "Retry", "inline-link");
    retry.type = "button";
    retry.addEventListener("click", () => showActivity(account));
    set("detail-activity", element("p", "Account activity could not be loaded."), retry);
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
      activityButton(account),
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
  if ($("account-detail").open) $("account-detail").close();
  showView();
});
$("account-detail").addEventListener("close", () => {
  activityRequest?.abort();
  set("detail-activity");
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

showView();
void loadOverview();
