const integer = new Intl.NumberFormat("en-US");
const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 6,
});

const SCOPE_LABELS = {
  public: "Public Pool (Public AI Agent & Free Tools)",
  studio: "Studio (Studio AI Agent & Workbenches)",
  system: "System / Auth / Platform",
};

const CATEGORY_LABELS = {
  articles: "Articles (Writer)",
  social: "Social Media",
  "studio-ai-chat": "Studio AI Agent Chat",
  "public-ai-agent": "Public AI Agent Chat",
  "public-tools": "Public Free Tools",
  keywords: "Keyword Research",
  "on-page": "On-Page SEO",
  technical: "Technical SEO",
  "off-page": "Off-Page & Backlinks",
  email: "Email Newsletter",
  news: "News / Blog",
  onboarding: "Onboarding & Site Audit",
  planner: "Editorial Planner",
  vault: "Media & Asset Vault",
  "website-builder": "Website Builder",
  "image-gen": "AI Image Generation",
  other: "Other / General",
};

const CATEGORY_POOLS = {
  articles: "studio",
  social: "studio",
  "studio-ai-chat": "studio",
  keywords: "studio",
  "on-page": "studio",
  technical: "studio",
  "off-page": "studio",
  email: "studio",
  news: "studio",
  onboarding: "studio",
  planner: "studio",
  vault: "studio",
  "website-builder": "studio",
  "image-gen": "studio",
  "public-ai-agent": "public",
  "public-tools": "public",
  other: "system",
};

const SOCIAL_PLATFORM_LABELS = {
  linkedin: "LinkedIn",
  x: "X (Twitter)",
  instagram: "Instagram",
  youtube: "YouTube",
  tiktok: "TikTok",
  facebook: "Facebook",
  pinterest: "Pinterest",
  threads: "Threads",
  reddit: "Reddit",
  quora: "Quora",
  email: "Email Newsletter",
};

const PUBLIC_TOOL_GROUP_LABELS = {
  "ai-agent": "Public AI Agent",
  seo: "SEO & Technical",
  content: "Content & Writing",
  social: "Social & Video",
  visual: "Visual & Infographics",
  utility: "Calculators & Utilities",
};

const $ = (id) => document.getElementById(id);

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = String(text);
  if (className) node.className = className;
  return node;
}

function pill(text, tone = "neutral") {
  return el("span", text, "pill " + tone);
}

function formatUsdMicros(micros) {
  const n = Number(micros) || 0;
  return n > 0 ? dollars.format(n / 1000000) : "$0.00";
}

function formatLastSeen(raw) {
  const s = String(raw || "").trim();
  if (!s) return "—";
  const iso = s.includes("T") ? s : s.replace(" ", "T") + "Z";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return s;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Karachi",
  }).format(date) + " PKT";
}

function formatSlugLabel(slug) {
  const s = String(slug || "").trim();
  if (s === "do-it-ai") return "DoIt AI (Public Chat)";
  if (s === "site-assistant") return "Site Assistant (Public Chat)";
  if (s === "public-blog-writer") return "Public Blog Writer";
  return s
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => {
      const upper = part.toUpperCase();
      if (["AI", "SEO", "GEO", "ROI", "PDF", "HTML", "LLM", "LLMS", "OG", "FAQ", "UGC", "CTA", "SERP", "EEAT", "H1"].includes(upper)) {
        return upper;
      }
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join(" ");
}

function classifyPublicToolGroup(slug, category) {
  const s = String(slug || "").toLowerCase();
  if (category === "public-ai-agent" || s === "do-it-ai" || s === "site-assistant" || s.includes("-agent")) {
    return "ai-agent";
  }
  if (
    s.includes("infographic") || s.includes("visual") || s.includes("chart") || s.includes("card") ||
    s.includes("diagram") || s.includes("image") || s.includes("pin") || s.includes("og-preview") ||
    s.includes("thumbnail") || s.includes("alt-text") || s.includes("art-")
  ) {
    return "visual";
  }
  if (
    s.includes("linkedin") || s.includes("instagram") || s.includes("facebook") || s.includes("tiktok") ||
    s.includes("youtube") || s.includes("social") || s.includes("video") || s.includes("ugc") ||
    s.includes("whatsapp") || s.includes("thread") || s.includes("pitch")
  ) {
    return "social";
  }
  if (
    s.includes("seo") || s.includes("keyword") || s.includes("schema") || s.includes("hreflang") ||
    s.includes("robots") || s.includes("serp") || s.includes("backlink") || s.includes("link") ||
    s.includes("anchor") || s.includes("on-page") || s.includes("eeat") || s.includes("citation") ||
    s.includes("llms-txt") || s.includes("core-web-vitals") || s.includes("heading") || s.includes("meta-") ||
    s.includes("slug") || s.includes("topical") || s.includes("search-intent") || s.includes("snippet") ||
    s.includes("local-") || s.includes("business-profile") || s.includes("brand-mention") || s.includes("entity-gap")
  ) {
    return "seo";
  }
  if (
    s.includes("article") || s.includes("blog") || s.includes("writer") || s.includes("brief") ||
    s.includes("faq") || s.includes("readability") || s.includes("review-response") || s.includes("comparison") ||
    s.includes("summarizer") || s.includes("repurpose") || s.includes("transcript") || s.includes("outline") ||
    s.includes("quiz") || s.includes("cheatsheet") || s.includes("pdf") || s.includes("prompt")
  ) {
    return "content";
  }
  return "utility";
}

function sortTelemetryRows(rows, mode = "most_tokens") {
  const list = [...(rows ?? [])];
  const score = (r) =>
    (Number(r.tokens) || 0) +
    ((Number(r.llmCalls) || 0) + (Number(r.imageCalls) || 0)) * 500 +
    (Number(r.httpRequests) || 0);
  list.sort((a, b) => {
    switch (mode) {
      case "most_ai":
        return ((b.llmCalls || 0) + (b.imageCalls || 0)) - ((a.llmCalls || 0) + (a.imageCalls || 0))
          || (b.tokens || 0) - (a.tokens || 0)
          || (b.httpRequests || 0) - (a.httpRequests || 0);
      case "most_http":
        return (b.httpRequests || 0) - (a.httpRequests || 0)
          || (b.tokens || 0) - (a.tokens || 0);
      case "highest_cost":
        return (b.usdMicros || 0) - (a.usdMicros || 0)
          || (b.tokens || 0) - (a.tokens || 0);
      case "least_used":
        return score(a) - score(b) || (a.httpRequests || 0) - (b.httpRequests || 0);
      case "latest_used":
        return String(b.lastSeen || "").localeCompare(String(a.lastSeen || ""))
          || (b.tokens || 0) - (a.tokens || 0);
      case "most_tokens":
      default:
        return (b.tokens || 0) - (a.tokens || 0)
          || ((b.llmCalls || 0) + (b.imageCalls || 0)) - ((a.llmCalls || 0) + (a.imageCalls || 0))
          || (b.httpRequests || 0) - (a.httpRequests || 0);
    }
  });
  return list;
}

function buildTable(headers, rows, emptyMessage) {
  if (!rows.length) return el("p", emptyMessage, "empty");
  const wrap = el("div", undefined, "table-wrap");
  const tbl = el("table");
  const thead = el("thead");
  const hr = el("tr");
  for (const h of headers) hr.append(el("th", h));
  thead.append(hr);
  const tbody = el("tbody");
  for (const row of rows) {
    const tr = el("tr");
    for (const cell of row) {
      const td = el("td");
      if (cell instanceof Node) td.append(cell);
      else td.textContent = String(cell);
      tr.append(td);
    }
    tbody.append(tr);
  }
  tbl.append(thead, tbody);
  wrap.append(tbl);
  return wrap;
}

function mount(id, node) {
  const host = $(id);
  if (!host) return;
  if (node instanceof HTMLElement) node.dataset.tbNode = "1";
  host.replaceChildren(node);
}

let latestTelemetry = null;
let latestMode = "demo";

function renderScopeSection() {
  if (!latestTelemetry || latestMode !== "live") return;
  const configured = Boolean(latestTelemetry.configured);
  mount("api-llm-scope", buildTable(
    ["Pool / Scope", "HTTP reqs", "LLM calls", "Image calls", "Tokens", "Est. cost", "Last used"],
    (latestTelemetry.byScope ?? []).map((row) => [
      el("strong", SCOPE_LABELS[row.scope] ?? row.scope),
      integer.format(row.httpRequests ?? 0),
      integer.format(row.llmCalls ?? 0),
      integer.format(row.imageCalls ?? 0),
      integer.format(row.tokens ?? 0),
      formatUsdMicros(row.usdMicros ?? 0),
      el("span", formatLastSeen(row.lastSeen), "last-seen-cell"),
    ]),
    configured ? "No scope-attributed telemetry recorded in the last 30 days yet." : "Add CF_ANALYTICS_API_TOKEN secret to load scope telemetry.",
  ));
}

function renderCategorySection() {
  if (!latestTelemetry || latestMode !== "live") return;
  const configured = Boolean(latestTelemetry.configured);
  const poolFilter = $("api-category-pool")?.value || "all";
  const sortMode = $("api-category-sort")?.value || "most_tokens";
  const query = ($("api-category-search")?.value || "").trim().toLowerCase();

  const filtered = sortTelemetryRows(
    (latestTelemetry.byCategory ?? []).filter((row) => {
      const pool = CATEGORY_POOLS[row.category] ?? "studio";
      if (poolFilter !== "all" && pool !== poolFilter) return false;
      if (query) {
        const label = (CATEGORY_LABELS[row.category] ?? row.category).toLowerCase();
        if (!label.includes(query) && !String(row.category).toLowerCase().includes(query)) return false;
      }
      return true;
    }),
    sortMode,
  );

  mount("api-llm-category", buildTable(
    ["Feature / Category", "Pool", "HTTP reqs", "LLM calls", "Image calls", "Tokens", "Est. cost", "Last used"],
    filtered.map((row) => {
      const pool = CATEGORY_POOLS[row.category] ?? "studio";
      const poolLabel = pool === "public" ? "Public" : pool === "system" ? "System" : "Studio";
      const poolTone = pool === "public" ? "profile" : pool === "system" ? "neutral" : "website";
      return [
        el("strong", CATEGORY_LABELS[row.category] ?? formatSlugLabel(row.category)),
        pill(poolLabel, poolTone),
        integer.format(row.httpRequests ?? 0),
        row.llmCalls > 0 ? pill(integer.format(row.llmCalls) + " LLM", "written") : "0",
        integer.format(row.imageCalls ?? 0),
        integer.format(row.tokens ?? 0),
        formatUsdMicros(row.usdMicros ?? 0),
        el("span", formatLastSeen(row.lastSeen), "last-seen-cell"),
      ];
    }),
    configured ? "No matching category telemetry in the last 30 days." : "Add CF_ANALYTICS_API_TOKEN secret to load category telemetry.",
  ));

  const otherRows = Array.isArray(latestTelemetry.otherBreakdown) ? latestTelemetry.otherBreakdown : [];
  const otherDetails = $("api-llm-other-details");
  if (otherDetails) otherDetails.hidden = !configured || otherRows.length === 0;
  mount("api-llm-other-breakdown", buildTable(
    ["Route / Action", "Event", "Scope", "Events (30d)", "Tokens", "Est. cost", "Last used"],
    otherRows.map((r) => [
      el("strong", r.route),
      pill(String(r.eventType || "http").toUpperCase(), r.eventType === "llm" ? "written" : "neutral"),
      pill(r.scope || "system", "neutral"),
      integer.format(r.events ?? 0),
      integer.format(r.tokens ?? 0),
      formatUsdMicros(r.usdMicros ?? 0),
      el("span", formatLastSeen(r.lastSeen), "last-seen-cell"),
    ]),
    "No uncategorized routes or events in Other / General.",
  ));
}

function renderSocialSection() {
  if (!latestTelemetry || latestMode !== "live") return;
  const configured = Boolean(latestTelemetry.configured);
  const sortMode = $("api-social-sort")?.value || "most_tokens";
  const sorted = sortTelemetryRows(latestTelemetry.bySocialPlatform ?? [], sortMode);
  mount("api-llm-social-platforms", buildTable(
    ["Platform", "HTTP reqs", "LLM calls", "Tokens", "Est. cost", "Last used"],
    sorted.map((row) => [
      el("strong", SOCIAL_PLATFORM_LABELS[row.platform] ?? formatSlugLabel(row.platform)),
      integer.format(row.httpRequests ?? 0),
      row.llmCalls > 0 ? pill(integer.format(row.llmCalls) + " LLM", "written") : "0",
      integer.format(row.tokens ?? 0),
      formatUsdMicros(row.usdMicros ?? 0),
      el("span", formatLastSeen(row.lastSeen), "last-seen-cell"),
    ]),
    configured
      ? "No per-platform social generations recorded yet. Generate a LinkedIn, X, Instagram, YouTube, TikTok, or Email draft in Studio to see live platform attribution."
      : "Add CF_ANALYTICS_API_TOKEN secret to load social platform telemetry.",
  ));
}

function buildPublicToolTable(group, sort, query, configured) {
  const needle = String(query || "").trim().toLowerCase();
  const filtered = (latestTelemetry?.byPublicTool ?? []).filter((row) => {
    const toolGroup = classifyPublicToolGroup(row.toolSlug, row.category);
    if (group && group !== "all" && toolGroup !== group) return false;
    if (needle) {
      const label = formatSlugLabel(row.toolSlug).toLowerCase();
      if (!label.includes(needle) && !String(row.toolSlug).toLowerCase().includes(needle)) return false;
    }
    return true;
  });
  const sorted = sortTelemetryRows(filtered, sort);
  return buildTable(
    ["Public Tool", "Group", "HTTP reqs", "LLM calls", "Image calls", "Tokens", "Est. cost", "Last used"],
    sorted.map((row) => {
      const toolGroup = classifyPublicToolGroup(row.toolSlug, row.category);
      const cell = el("div", undefined, "title-cell");
      cell.append(el("strong", formatSlugLabel(row.toolSlug)), el("small", row.toolSlug, "mono-id"));
      return [
        cell,
        pill(PUBLIC_TOOL_GROUP_LABELS[toolGroup] ?? toolGroup, toolGroup === "ai-agent" ? "profile" : "neutral"),
        integer.format(row.httpRequests ?? 0),
        row.llmCalls > 0 ? pill(integer.format(row.llmCalls) + " LLM", "written") : "0",
        integer.format(row.imageCalls ?? 0),
        integer.format(row.tokens ?? 0),
        formatUsdMicros(row.usdMicros ?? 0),
        el("span", formatLastSeen(row.lastSeen), "last-seen-cell"),
      ];
    }),
    configured
      ? "No matching Public Pool tool or Public AI Agent calls recorded in the last 30 days."
      : "Add CF_ANALYTICS_API_TOKEN secret to load Public Tool telemetry.",
  );
}

function renderPublicToolSections() {
  if (!latestTelemetry || latestMode !== "live") return;
  const configured = Boolean(latestTelemetry.configured);
  mount(
    "api-llm-public-tools",
    buildPublicToolTable(
      $("api-public-tool-group")?.value || "all",
      $("api-public-tool-sort")?.value || "most_tokens",
      $("api-public-tool-search")?.value || "",
      configured,
    ),
  );
  mount(
    "live-public-tools-telemetry",
    buildPublicToolTable(
      "all",
      $("live-public-tool-sort")?.value || "most_tokens",
      $("live-public-tool-search")?.value || "",
      configured,
    ),
  );
}

function renderAllBreakdowns() {
  renderScopeSection();
  renderCategorySection();
  renderSocialSection();
  renderPublicToolSections();
}

// Intercept /api/overview responses so our enhanced tables stay 100% synced on initial load & refresh
const nativeFetch = window.fetch.bind(window);
window.fetch = async (...args) => {
  const res = await nativeFetch(...args);
  try {
    const reqUrl = typeof args[0] === "string" ? args[0] : args[0]?.url || "";
    if (res.ok && reqUrl.includes("/api/overview")) {
      const cloned = await res.clone().json();
      if (cloned && cloned.telemetry) {
        latestTelemetry = cloned.telemetry;
        latestMode = cloned.mode || "live";
        setTimeout(renderAllBreakdowns, 0);
      }
    }
  } catch {
    // Never disrupt primary dashboard fetch
  }
  return res;
};

// Re-apply enhanced scope & category tables if dashboard.mjs re-renders on hashchange or tab click
const observer = new MutationObserver((mutations) => {
  if (!latestTelemetry || latestMode !== "live") return;
  for (const m of mutations) {
    const target = m.target;
    if (!(target instanceof HTMLElement)) continue;
    if (target.id === "api-llm-category" && target.firstElementChild?.dataset?.tbNode !== "1") {
      renderCategorySection();
    } else if (target.id === "api-llm-scope" && target.firstElementChild?.dataset?.tbNode !== "1") {
      renderScopeSection();
    }
  }
});

function wireControls() {
  for (const id of ["api-category-pool", "api-category-sort", "api-category-search"]) {
    const node = $(id);
    if (node) node.addEventListener(node.tagName === "INPUT" ? "input" : "change", renderCategorySection);
  }
  $("api-social-sort")?.addEventListener("change", renderSocialSection);
  for (const id of ["api-public-tool-group", "api-public-tool-sort", "api-public-tool-search", "live-public-tool-sort", "live-public-tool-search"]) {
    const node = $(id);
    if (node) node.addEventListener(node.tagName === "INPUT" ? "input" : "change", renderPublicToolSections);
  }
  for (const id of ["api-llm-category", "api-llm-scope"]) {
    const host = $(id);
    if (host) observer.observe(host, { childList: true });
  }
  for (const tabBtn of document.querySelectorAll("[data-api-tab]")) {
    tabBtn.addEventListener("click", () => {
      if (latestTelemetry) setTimeout(renderAllBreakdowns, 0);
    });
  }
  window.addEventListener("hashchange", () => {
    if (latestTelemetry) setTimeout(renderAllBreakdowns, 0);
  });
  // Fallback if dashboard.mjs completed its initial fetch before this module attached
  setTimeout(async () => {
    if (latestTelemetry) return;
    try {
      const daysEl = document.getElementById("days");
      const days = daysEl && "value" in daysEl && daysEl.value ? daysEl.value : "7";
      const res = await nativeFetch(`/api/overview?days=${encodeURIComponent(days)}`, { credentials: "same-origin" });
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.telemetry) {
        latestTelemetry = data.telemetry;
        latestMode = data.mode || "live";
        renderAllBreakdowns();
      }
    } catch {
      // Ignore fallback fetch errors
    }
  }, 900);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", wireControls, { once: true });
} else {
  wireControls();
}
