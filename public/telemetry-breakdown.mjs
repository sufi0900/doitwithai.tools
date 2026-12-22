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
  return el("span", text, `pill pill-${tone} ${tone}`);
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

function buildTable(headers, rows, emptyMessage, options = {}) {
  if (!rows.length) return el("p", emptyMessage, "empty");
  const rightAlignCols = new Set(options.rightAlignCols || []);
  const wrap = el("div", undefined, "table-wrap");
  const tbl = el("table", undefined, options.tableClass || "telemetry-table");
  const thead = el("thead");
  const hr = el("tr");
  headers.forEach((h, idx) => {
    hr.append(el("th", h, rightAlignCols.has(idx) ? "col-num" : undefined));
  });
  thead.append(hr);
  const tbody = el("tbody");
  for (const row of rows) {
    const tr = el("tr");
    row.forEach((cell, idx) => {
      const td = el("td", undefined, rightAlignCols.has(idx) ? "col-num" : undefined);
      if (cell instanceof Node) td.append(cell);
      else td.textContent = String(cell);
      tr.append(td);
    });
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
      const slugLink = document.createElement("a");
      const path = `/tools/${row.toolSlug}`;
      slugLink.href = `https://doitwithai.tools${path}`;
      slugLink.target = "_blank";
      slugLink.rel = "noopener noreferrer";
      slugLink.textContent = path;
      slugLink.className = "mono-id";
      cell.append(el("strong", formatSlugLabel(row.toolSlug)), slugLink);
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


const QUOTA_STORAGE_KEY = "doitwithai_admin_quota_limits_v1";
let quotaEditorOpen = false;

function loadCustomQuotaLimits() {
  try {
    const raw = window.localStorage.getItem(QUOTA_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveCustomQuotaLimits(overrides) {
  try {
    window.localStorage.setItem(QUOTA_STORAGE_KEY, JSON.stringify(overrides || {}));
  } catch {
    // Ignore storage quota errors
  }
}

function parseOptionalLimit(raw) {
  const s = String(raw ?? "").trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

function formatResetCountdown(iso) {
  if (!iso) return "Midnight PT";
  const target = new Date(iso).getTime();
  if (Number.isNaN(target)) return "Midnight PT";
  const diffMs = Math.max(0, target - Date.now());
  const totalMin = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  return `${hours}h ${mins}m`;
}

function getEffectiveLimits(modelRow, customMap) {
  const custom = customMap[modelRow.key] || {};
  const defaults = modelRow.defaultLimits || {};
  return {
    rpm: custom.rpm !== undefined ? custom.rpm : (defaults.rpm ?? null),
    tpm: custom.tpm !== undefined ? custom.tpm : (defaults.tpm ?? null),
    rpd: custom.rpd !== undefined ? custom.rpd : (defaults.rpd ?? null),
    tpd: custom.tpd !== undefined ? custom.tpd : (defaults.tpd ?? null),
  };
}

function normalizeProviderBucket(provider) {
  const p = String(provider || "").toLowerCase();
  if (p.includes("bedrock") || p.includes("amazon") || p.includes("aws")) return "bedrock";
  if (p.includes("gemini") || p.includes("google")) return "gemini";
  if (p.includes("groq")) return "groq";
  if (p.includes("openrouter")) return "openrouter";
  return "other";
}

function buildQuotaMeter(label, used, limit, unitSuffix = "") {
  const wrap = el("div", undefined, "quota-meter");
  const row = el("div", undefined, "quota-meter-row");
  row.append(el("span", label, "quota-meter-label"));

  const nums = el("span", undefined, "quota-meter-nums");
  let pct = 0;
  let tone = "green";

  if (limit != null && limit > 0) {
    const remaining = Math.max(0, limit - used);
    pct = Math.min(100, Math.round((used / limit) * 100));
    if (pct >= 95) tone = "red";
    else if (pct >= 70) tone = "amber";
    const strong = el("strong", `${integer.format(used)} / ${integer.format(limit)}${unitSuffix}`);
    nums.append(strong, document.createTextNode(` · ${integer.format(remaining)} left`));
  } else {
    tone = "neutral";
    pct = used > 0 ? 18 : 0;
    const strong = el("strong", `${integer.format(used)}${unitSuffix}`);
    nums.append(strong, document.createTextNode(" · No fixed cap"));
  }

  row.append(nums);
  const track = el("div", undefined, "quota-bar-track");
  const fill = el("div", undefined, `quota-bar-fill ${tone}`);
  fill.style.width = `${pct}%`;
  track.append(fill);
  wrap.append(row, track);
  return { node: wrap, pct, tone };
}

function renderQuotaEditor(models, customMap) {
  const host = $("api-quota-editor");
  if (!host) return;
  host.hidden = !quotaEditorOpen;
  if (!quotaEditorOpen) return;

  const container = el("div");
  const head = el("div", undefined, "quota-editor-head");
  head.append(el("h3", "Customize your project's RPM / TPM / Daily limits (saved in this browser)"));
  const actions = el("div", undefined, "quota-editor-actions");

  const resetBtn = el("button", "Reset Defaults", "top-btn");
  resetBtn.type = "button";
  resetBtn.addEventListener("click", () => {
    saveCustomQuotaLimits({});
    renderQuotaMonitor();
  });

  const saveBtn = el("button", "Save Limits", "top-btn");
  saveBtn.type = "button";
  saveBtn.addEventListener("click", () => {
    const next = { ...loadCustomQuotaLimits() };
    for (const tr of host.querySelectorAll("tr[data-model-key]")) {
      const key = tr.getAttribute("data-model-key");
      if (!key) continue;
      next[key] = {
        rpm: parseOptionalLimit(tr.querySelector('input[data-field="rpm"]')?.value),
        tpm: parseOptionalLimit(tr.querySelector('input[data-field="tpm"]')?.value),
        rpd: parseOptionalLimit(tr.querySelector('input[data-field="rpd"]')?.value),
        tpd: parseOptionalLimit(tr.querySelector('input[data-field="tpd"]')?.value),
      };
    }
    saveCustomQuotaLimits(next);
    quotaEditorOpen = false;
    renderQuotaMonitor();
  });

  actions.append(resetBtn, saveBtn);
  head.append(actions);
  container.append(head);

  const wrap = el("div", undefined, "table-wrap quota-editor-table");
  const tbl = el("table");
  const thead = el("thead");
  const hr = el("tr");
  for (const h of ["Model", "RPM (per min)", "TPM (tokens/min)", "RPD (per day)", "TPD (tokens/day)"]) {
    hr.append(el("th", h));
  }
  thead.append(hr);
  const tbody = el("tbody");
  for (const m of models) {
    const eff = getEffectiveLimits(m, customMap);
    const tr = el("tr");
    tr.setAttribute("data-model-key", m.key);
    const tdModel = el("td");
    tdModel.append(el("strong", m.label || m.model), el("small", ` ${m.model}`, "mono-id"));
    tr.append(tdModel);
    for (const field of ["rpm", "tpm", "rpd", "tpd"]) {
      const td = el("td");
      const input = document.createElement("input");
      input.type = "number";
      input.min = "0";
      input.placeholder = "Unlimited";
      input.setAttribute("data-field", field);
      if (eff[field] != null) input.value = String(eff[field]);
      td.append(input);
      tr.append(td);
    }
    tbody.append(tr);
  }
  tbl.append(thead, tbody);
  wrap.append(tbl);
  container.append(wrap);
  host.replaceChildren(container);
}

function renderQuotaMonitor() {
  const cardsHost = $("api-quota-cards");
  const summaryHost = $("api-quota-summary");
  if (!cardsHost || !summaryHost) return;
  if (!latestTelemetry || latestMode !== "live") return;

  const rl = latestTelemetry.rateLimits;
  const allModels = Array.isArray(rl?.models) ? rl.models : [];
  const customMap = loadCustomQuotaLimits();
  const providerFilter = $("api-quota-provider")?.value || "all";
  const sortMode = $("api-quota-sort")?.value || "default";

  const resetNote = $("api-quota-reset-note");
  if (resetNote && rl?.nextDailyResetUtc) {
    resetNote.textContent =
      `Tracks live 60-second (RPM/TPM) and daily (since midnight PT) requests & tokens · Daily reset in ${formatResetCountdown(rl.nextDailyResetUtc)}`;
  }

  const editToggle = $("api-quota-edit-toggle");
  if (editToggle) {
    editToggle.textContent = quotaEditorOpen ? "Close Limit Editor" : "Edit My Limits";
  }

  const filtered = allModels.filter((m) => {
    if (providerFilter === "all") return true;
    return normalizeProviderBucket(m.provider) === providerFilter;
  });

  if (sortMode === "latest_used") {
    filtered.sort(
      (a, b) =>
        String(b.lastSeen || "").localeCompare(String(a.lastSeen || "")) ||
        (b.rpdUsed || 0) - (a.rpdUsed || 0) ||
        (b.calls30d || 0) - (a.calls30d || 0),
    );
  } else if (sortMode === "most_today") {
    filtered.sort(
      (a, b) =>
        (b.tpdUsed || 0) - (a.tpdUsed || 0) ||
        (b.rpdUsed || 0) - (a.rpdUsed || 0) ||
        (b.calls30d || 0) - (a.calls30d || 0),
    );
  } else if (sortMode === "most_30d") {
    filtered.sort(
      (a, b) =>
        (b.tokens30d || 0) - (a.tokens30d || 0) ||
        (b.calls30d || 0) - (a.calls30d || 0),
    );
  }

  renderQuotaEditor(allModels, customMap);

  let totalRpm = 0;
  let totalTpm = 0;
  let totalRpd = 0;
  let totalTpd = 0;
  let hottestModel = "None";
  let hottestPct = 0;

  for (const m of filtered) {
    totalRpm += m.rpmUsed || 0;
    totalTpm += m.tpmUsed || 0;
    totalRpd += m.rpdUsed || 0;
    totalTpd += m.tpdUsed || 0;
    const eff = getEffectiveLimits(m, customMap);
    const ratios = [
      eff.rpm ? (m.rpmUsed || 0) / eff.rpm : 0,
      eff.tpm ? (m.tpmUsed || 0) / eff.tpm : 0,
      eff.rpd ? (m.rpdUsed || 0) / eff.rpd : 0,
      eff.tpd ? (m.tpdUsed || 0) / eff.tpd : 0,
    ];
    const peak = Math.min(100, Math.round(Math.max(...ratios) * 100));
    if (peak > hottestPct) {
      hottestPct = peak;
      hottestModel = m.label || m.model;
    }
  }

  const statCard = (label, value, sub) => {
    const box = el("div", undefined, "quota-stat");
    box.append(
      el("span", label, "quota-stat-label"),
      el("span", value, "quota-stat-value"),
      el("span", sub, "quota-stat-sub"),
    );
    return box;
  };

  summaryHost.replaceChildren(
    statCard("Last 60s Requests (RPM)", integer.format(totalRpm), `${integer.format(totalTpm)} tokens in last 60s`),
    statCard("Today's Requests (RPD)", integer.format(totalRpd), `Since midnight PT · resets in ${formatResetCountdown(rl?.nextDailyResetUtc)}`),
    statCard("Today's Tokens (TPD)", integer.format(totalTpd), `Across ${filtered.length} tracked model${filtered.length === 1 ? "" : "s"}`),
    statCard("Peak Utilization", `${hottestPct}%`, hottestPct > 0 ? hottestModel : "All gauges idle"),
  );

  if (!filtered.length) {
    cardsHost.replaceChildren(el("p", "No models match this provider filter.", "empty"));
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const m of filtered) {
    const eff = getEffectiveLimits(m, customMap);
    const mRpm = buildQuotaMeter("Per-Minute Requests (RPM · 60s)", m.rpmUsed || 0, eff.rpm);
    const mTpm = buildQuotaMeter("Per-Minute Tokens (TPM · 60s)", m.tpmUsed || 0, eff.tpm);
    const mRpd = buildQuotaMeter("Daily Requests (RPD · Today PT)", m.rpdUsed || 0, eff.rpd);
    const mTpd = buildQuotaMeter("Daily Tokens (TPD · Today PT)", m.tpdUsed || 0, eff.tpd);

    const maxPct = Math.max(mRpm.pct, mTpm.pct, mRpd.pct, mTpd.pct);
    const isDanger = Boolean(m.errors1m > 0 || maxPct >= 95);
    const isWarn = !isDanger && maxPct >= 70;

    const card = el("article", undefined, `quota-card${isDanger ? " quota-danger" : isWarn ? " quota-warn" : ""}`);
    const head = el("div", undefined, "quota-card-head");
    const titleWrap = el("div");
    titleWrap.append(
      el("h3", m.label || m.model, "quota-card-title"),
      el("p", `${m.provider} · ${m.model}`, "quota-card-sub"),
      el("p", m.tierNote || "", "quota-card-note"),
    );

    const statusBadge = isDanger
      ? pill(m.errors1m > 0 ? "Rate-Limited / 429" : "At Limit", "danger")
      : isWarn
        ? pill("Approaching Cap", "warning")
        : pill("Healthy", "written");
    head.append(titleWrap, statusBadge);

    const meters = el("div", undefined, "quota-meters");
    meters.append(mRpm.node, mTpm.node, mRpd.node, mTpd.node);

    const foot = el("div", undefined, "quota-card-foot");
    const errText = m.errorCalls30d > 0 ? ` · ${integer.format(m.errorCalls30d)} err` : "";
    foot.append(
      el("span", `30d: ${integer.format(m.calls30d || 0)} calls${errText} · ${integer.format(m.tokens30d || 0)} tok`),
      el("span", m.lastSeen ? `Last used: ${formatLastSeen(m.lastSeen)}` : "Idle today"),
    );

    card.append(head, meters, foot);
    fragment.append(card);
  }
  cardsHost.replaceChildren(fragment);
}

function formatProviderLabel(provider) {
  const b = normalizeProviderBucket(provider);
  if (b === "bedrock") return "AWS Bedrock";
  if (b === "gemini") return "Google Gemini";
  if (b === "groq") return "Groq";
  if (b === "openrouter") return "OpenRouter";
  return formatSlugLabel(provider || "other");
}

function renderLiveLlmFeed() {
  if (!latestTelemetry || latestMode !== "live") return;
  const configured = Boolean(latestTelemetry.configured);
  const events = Array.isArray(latestTelemetry.recentLlmEvents)
    ? latestTelemetry.recentLlmEvents
    : [];
  const provFilter = $("api-live-llm-provider")?.value || "all";
  const statusFilter = $("api-live-llm-status")?.value || "all";

  const filtered = events.filter((ev) => {
    if (provFilter !== "all" && normalizeProviderBucket(ev.provider) !== provFilter) {
      return false;
    }
    const isErr = ev.status && ev.status !== "ok";
    if (statusFilter === "ok" && isErr) return false;
    if (statusFilter === "error" && !isErr) return false;
    return true;
  });

  // Active models summary strip for the last 60m across all recent events
  const stripHost = $("api-live-llm-models-strip");
  const modelAgg = new Map();
  let totalOk = 0;
  let totalErr = 0;
  let totalTokens60m = 0;
  for (const ev of events) {
    const isErr = ev.status && ev.status !== "ok";
    if (isErr) totalErr++;
    else totalOk++;
    totalTokens60m += Number(ev.totalTokens) || 0;
    const key = `${ev.provider}::${ev.model}`;
    const rec = modelAgg.get(key) || {
      provider: ev.provider,
      model: ev.model,
      ok: 0,
      err: 0,
      tokens: 0,
    };
    if (isErr) rec.err++;
    else rec.ok++;
    rec.tokens += Number(ev.totalTokens) || 0;
    modelAgg.set(key, rec);
  }

  const summaryHost = $("api-live-llm-summary");
  if (summaryHost) {
    summaryHost.textContent = configured
      ? events.length
        ? `${events.length} recent call${events.length === 1 ? "" : "s"} in last 60m · ${totalOk} OK · ${totalErr} errors · ${integer.format(totalTokens60m)} tokens`
        : "No LLM or Image API calls recorded in the last 60 minutes. Run an article or tool and click Refresh live calls."
      : "Add read-only CF_ANALYTICS_API_TOKEN secret to enable live LLM event telemetry.";
  }

  if (stripHost) {
    if (!modelAgg.size) {
      stripHost.hidden = true;
      stripHost.replaceChildren();
    } else {
      stripHost.hidden = false;
      const chips = [...modelAgg.values()]
        .sort((a, b) => (b.ok + b.err) - (a.ok + a.err) || b.tokens - a.tokens)
        .map((m) => {
          const cls = m.ok === 0 && m.err > 0 ? "live-model-chip chip-error" : "live-model-chip chip-ok";
          const chip = el("div", undefined, cls);
          chip.append(
            el("strong", m.model),
            el("span", `${formatProviderLabel(m.provider)} · ${m.ok} OK${m.err ? ` / ${m.err} Err` : ""} · ${integer.format(m.tokens)} tok`),
          );
          return chip;
        });
      stripHost.replaceChildren(...chips);
    }
  }

  mount(
    "api-live-llm-events",
    buildTable(
      [
        "Time (PKT)",
        "Provider",
        "Model",
        "Status",
        "Feature",
        "Prompt",
        "Completion",
        "Total",
        "Latency",
        "Cost",
      ],
      filtered.map((ev) => {
        const isErr = Boolean(ev.status && ev.status !== "ok");
        const modelName = ev.model || "unknown";
        const modelEl = el("code", modelName, "model-cell");
        modelEl.title = modelName;
        const featWrap = el("div", undefined, "feature-stack");
        featWrap.append(
          el("strong", CATEGORY_LABELS[ev.category] ?? formatSlugLabel(ev.category || "other")),
          el("small", ev.action || "", "mono-id"),
        );
        return [
          el("span", formatLastSeen(ev.timestamp), "last-seen-cell"),
          pill(formatProviderLabel(ev.provider), "website"),
          modelEl,
          isErr ? pill("Error", "trashed") : pill("OK", "written"),
          featWrap,
          integer.format(ev.promptTokens ?? 0),
          integer.format(ev.completionTokens ?? 0),
          el("strong", integer.format(ev.totalTokens ?? 0)),
          ev.durationMs > 0 ? `${integer.format(ev.durationMs)} ms` : "—",
          formatUsdMicros(ev.usdMicros ?? 0),
        ];
      }),
      configured
        ? "No matching LLM/Image calls in the last 60 minutes."
        : "Add CF_ANALYTICS_API_TOKEN secret to load live LLM events.",
      { rightAlignCols: [5, 6, 7, 8, 9] },
    ),
  );
}

function renderModelsSection() {
  if (!latestTelemetry || latestMode !== "live") return;
  const configured = Boolean(latestTelemetry.configured);
  const provFilter = $("api-models-provider")?.value || "all";
  const statusFilter = $("api-models-status")?.value || "all";
  const sortMode = $("api-models-sort")?.value || "latest_used";

  const rows = (latestTelemetry.byProvider ?? []).filter((m) => {
    if (provFilter !== "all" && normalizeProviderBucket(m.provider) !== provFilter) {
      return false;
    }
    const okCalls = Number(m.okCalls ?? m.calls ?? 0);
    const errorCalls = Number(m.errorCalls ?? 0);
    if (statusFilter === "ok" && okCalls <= 0) return false;
    if (statusFilter === "error" && errorCalls <= 0) return false;
    return true;
  });

  rows.sort((a, b) => {
    const aTok = Number(a.totalTokens ?? (Number(a.promptTokens || 0) + Number(a.completionTokens || 0)));
    const bTok = Number(b.totalTokens ?? (Number(b.promptTokens || 0) + Number(b.completionTokens || 0)));
    switch (sortMode) {
      case "most_tokens":
        return bTok - aTok || (b.calls || 0) - (a.calls || 0);
      case "most_calls":
        return (b.calls || 0) - (a.calls || 0) || bTok - aTok;
      case "most_errors":
        return (b.errorCalls || 0) - (a.errorCalls || 0) || (b.calls || 0) - (a.calls || 0);
      case "highest_cost":
        return (b.usdMicros || 0) - (a.usdMicros || 0) || bTok - aTok;
      case "latest_used":
      default:
        return String(b.lastSeen || "").localeCompare(String(a.lastSeen || "")) || bTok - aTok || (b.calls || 0) - (a.calls || 0);
    }
  });

  mount(
    "api-llm-models",
    buildTable(
      [
        "Provider",
        "Model",
        "Status",
        "Calls",
        "Prompt",
        "Completion",
        "Total Tokens",
        "Est. Cost",
        "Last Used",
      ],
      rows.map((m) => {
        const okCalls = Number(m.okCalls ?? m.calls ?? 0);
        const errorCalls = Number(m.errorCalls ?? 0);
        const totalTok = Number(m.totalTokens ?? (Number(m.promptTokens || 0) + Number(m.completionTokens || 0)));
        const statusBadge =
          errorCalls > 0 && okCalls === 0
            ? pill("All Failed (0 tok)", "trashed")
            : errorCalls > 0
              ? pill("Partial Errors", "in-progress")
              : pill("Active", "written");
        const modelEl = el("code", m.model, "model-cell");
        modelEl.title = m.model;
        const callsStack = el("div", undefined, "calls-stack");
        callsStack.append(
          el("span", integer.format(m.calls || 0), "calls-total"),
          el(
            "span",
            `${integer.format(okCalls)} OK · ${integer.format(errorCalls)} Err`,
            errorCalls > 0 ? "calls-sub has-errors" : "calls-sub",
          ),
        );
        return [
          pill(formatProviderLabel(m.provider), "website"),
          modelEl,
          statusBadge,
          callsStack,
          integer.format(m.promptTokens ?? 0),
          integer.format(m.completionTokens ?? 0),
          el("strong", integer.format(totalTok)),
          formatUsdMicros(m.usdMicros ?? 0),
          el("span", formatLastSeen(m.lastSeen), "last-seen-cell"),
        ];
      }),
      configured
        ? "No matching provider or model activity in the last 30 days."
        : "Add CF_ANALYTICS_API_TOKEN secret to load model telemetry.",
      { rightAlignCols: [4, 5, 6, 7, 8] },
    ),
  );
}

function renderAllBreakdowns() {
  renderLiveLlmFeed();
  renderScopeSection();
  renderCategorySection();
  renderSocialSection();
  renderModelsSection();
  renderPublicToolSections();
  renderQuotaMonitor();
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
    } else if (target.id === "api-llm-models" && target.firstElementChild?.dataset?.tbNode !== "1") {
      renderModelsSection();
    }
  }
});

function wireControls() {
  for (const id of ["api-category-pool", "api-category-sort", "api-category-search"]) {
    const node = $(id);
    if (node) node.addEventListener(node.tagName === "INPUT" ? "input" : "change", renderCategorySection);
  }
  $("api-social-sort")?.addEventListener("change", renderSocialSection);
  $("api-quota-provider")?.addEventListener("change", renderQuotaMonitor);
  $("api-quota-sort")?.addEventListener("change", renderQuotaMonitor);
  for (const id of ["api-live-llm-provider", "api-live-llm-status"]) {
    $(id)?.addEventListener("change", renderLiveLlmFeed);
  }
  for (const id of ["api-models-provider", "api-models-status", "api-models-sort"]) {
    $(id)?.addEventListener("change", renderModelsSection);
  }
  $("api-quota-edit-toggle")?.addEventListener("click", () => {
    quotaEditorOpen = !quotaEditorOpen;
    renderQuotaMonitor();
  });
  const refreshOverviewFresh = async (btn, defaultText) => {
    if (btn) btn.textContent = "Refreshing…";
    try {
      const daysEl = document.getElementById("days");
      const days = daysEl && "value" in daysEl && daysEl.value ? daysEl.value : "7";
      const res = await nativeFetch(`/api/overview?days=${encodeURIComponent(days)}&fresh=1`, { credentials: "same-origin" });
      if (res.ok) {
        const data = await res.json();
        if (data && data.telemetry) {
          latestTelemetry = data.telemetry;
          latestMode = data.mode || "live";
          renderAllBreakdowns();
        }
      }
    } catch {
      // Ignore refresh errors
    } finally {
      if (btn) btn.textContent = defaultText;
    }
  };
  $("api-quota-refresh")?.addEventListener("click", () =>
    void refreshOverviewFresh($("api-quota-refresh"), "Refresh Quotas"),
  );
  $("refresh-live-llm")?.addEventListener("click", () =>
    void refreshOverviewFresh($("refresh-live-llm"), "Refresh live calls"),
  );
  for (const id of ["api-public-tool-group", "api-public-tool-sort", "api-public-tool-search", "live-public-tool-sort", "live-public-tool-search"]) {
    const node = $(id);
    if (node) node.addEventListener(node.tagName === "INPUT" ? "input" : "change", renderPublicToolSections);
  }
  for (const id of ["api-llm-category", "api-llm-scope", "api-llm-models"]) {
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
