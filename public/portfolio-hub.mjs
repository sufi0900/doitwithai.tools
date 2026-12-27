// Portfolio Hub · Native Studio Admin View (sufianmustafa.com Living Archive)
// Strictly isolated from Founder Hub (doitwithai.tools). Reuses .fh-* styling for Dark/Light parity.

const SUBTABS = [
  { id: "overview", label: "Overview & Timeline" },
  { id: "discussions", label: "Founder Q&A & Decisions" },
  { id: "projects", label: "Projects & Architecture" },
  { id: "seo-backlog", label: "Blog & 2-Domain SEO Backlog" },
  { id: "playbook", label: "Editorial Playbook & AI Handoff" },
];

const state = {
  activeSubtab: "overview",
  data: null,
  loading: false,
  error: null,
  timelineQuery: "",
  timelineCategory: "All",
  qaQuery: "",
  qaCategory: "All",
  projectCategory: "All",
  backlogQuery: "",
  backlogDomain: "All",
  backlogPriority: "All",
  copiedHandoff: false,
};

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function pill(text, tone = "neutral") {
  const toneClass =
    tone === "brand" ? " fh-pill-brand" :
    tone === "emerald" ? " fh-pill-emerald" :
    tone === "amber" ? " fh-pill-amber" :
    tone === "violet" ? " fh-pill-violet" : "";
  return el("span", text, "fh-pill" + toneClass);
}

function extLink(label, href, className = "fh-code-chip") {
  const a = document.createElement("a");
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.textContent = label;
  a.className = className;
  return a;
}

function kpiGrid(items) {
  const grid = el("div", undefined, "fh-kpi-grid");
  for (const item of items) {
    const card = el("article", undefined, "fh-kpi-card");
    card.append(
      el("span", item.label, "fh-kpi-label"),
      el("strong", item.value, "fh-kpi-value"),
      el("span", item.note, "fh-kpi-note"),
    );
    grid.append(card);
  }
  return grid;
}

function filterPillRow(options, activeValue, onChange) {
  const row = el("div", undefined, "fh-filter-pills");
  for (const opt of options) {
    const btn = el("button", opt, "fh-filter-pill" + (opt === activeValue ? " active" : ""));
    btn.type = "button";
    btn.addEventListener("click", () => onChange(opt));
    row.append(btn);
  }
  return row;
}

function buildTable(headers, rows, emptyMessage) {
  if (!rows.length) return el("p", emptyMessage, "fh-muted");
  const wrap = el("div", undefined, "fh-table-wrap");
  const table = el("table", undefined, "fh-table");
  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  for (const h of headers) headRow.append(el("th", h));
  thead.append(headRow);

  const tbody = document.createElement("tbody");
  for (const row of rows) {
    const tr = document.createElement("tr");
    for (const cell of row) {
      const td = document.createElement("td");
      if (cell instanceof Node) td.append(cell);
      else td.textContent = String(cell ?? "");
      tr.append(td);
    }
    tbody.append(tr);
  }
  table.append(thead, tbody);
  wrap.append(table);
  return wrap;
}

async function fetchData() {
  if (state.data || state.loading) return;
  state.loading = true;
  state.error = null;
  render();
  try {
    const res = await fetch("/portfolio-hub/data.json", {
      credentials: "same-origin",
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.data = await res.json();
  } catch (err) {
    state.error = err instanceof Error ? err.message : "Failed to load Portfolio Hub archive.";
  } finally {
    state.loading = false;
    render();
  }
}

function renderOverviewTab(data) {
  const wrap = el("div", undefined, "fh-shell");

  // Hero card
  const hero = el("section", undefined, "fh-hero");
  const top = el("div", undefined, "fh-hero-top");
  top.append(el("h2", data.meta.title));
  const badges = el("div", undefined, "fh-badges");
  badges.append(
    pill("Last Updated: " + data.meta.lastUpdated, "emerald"),
    pill("Isolated Portfolio Archive", "brand"),
    pill("Multi-AI Handoff Ready", "violet"),
  );
  top.append(badges);

  const linksRow = el("div", undefined, "fh-chip-row");
  linksRow.append(
    extLink("sufianmustafa.com", data.meta.portfolioDomain),
    extLink("GitHub: sufi0900/sufianmustafa.com", data.meta.portfolioRepo),
    extLink("Master Two-Domain SEO Doc", data.meta.masterSeoDoc),
  );

  hero.append(top, el("p", data.meta.subtitle), linksRow);
  wrap.append(hero, kpiGrid(data.kpis));

  // Brand Identity & Guardrails Panel
  const idPanel = el("section", undefined, "fh-panel");
  const idHead = el("div", undefined, "fh-panel-head");
  const idTitleBox = el("div");
  idTitleBox.append(
    el("h3", "Locked Brand Identity, 4-Pillar Positioning & Guardrails"),
    el("p", `Primary Title: ${data.identity.primaryTitle} · H1 Thesis: "${data.identity.h1Thesis}"`),
  );
  idHead.append(idTitleBox);
  idPanel.append(idHead);

  const pillarsGrid = el("div", undefined, "fh-credits-grid");
  for (const pillar of data.identity.fourPillars) {
    const card = el("article", undefined, "fh-card");
    card.append(el("h4", pillar.title, "fh-card-title"), el("p", pillar.detail, "fh-card-text"));
    pillarsGrid.append(card);
  }
  idPanel.append(pillarsGrid);

  const stackChips = el("div", undefined, "fh-chip-row");
  for (const tech of data.identity.stack) stackChips.append(el("span", tech, "fh-code-chip"));
  idPanel.append(stackChips);

  const guardCard = el("article", undefined, "fh-card");
  guardCard.append(el("h4", "Permanent Honesty, Privacy & Visual Guardrails", "fh-card-title"));
  const guardList = el("ul", undefined, "fh-list");
  for (const g of data.identity.guardrails) guardList.append(el("li", g));
  guardCard.append(guardList);
  idPanel.append(guardCard);
  wrap.append(idPanel);

  // Chronological Implementation Phases Timeline
  const tlPanel = el("section", undefined, "fh-panel");
  const tlHead = el("div", undefined, "fh-panel-head");
  const tlTitleBox = el("div");
  tlTitleBox.append(
    el("h3", "Chronological Implementation Phases Timeline"),
    el("p", "Complete scratch-to-production record of portfolio positioning, 28 architecture diagrams, software releases, and blog milestones."),
  );
  tlHead.append(tlTitleBox, pill(`${data.timeline.length} Phases Logged`, "brand"));
  tlPanel.append(tlHead);

  const categories = ["All", ...new Set(data.timeline.map((t) => t.category))];
  const toolbar = el("div", undefined, "fh-toolbar");
  const search = el("input", undefined, "fh-input");
  search.type = "search";
  search.dataset.phSearch = "timeline";
  search.placeholder = "Search phases, commits, deliverables...";
  search.value = state.timelineQuery;
  search.addEventListener("input", (e) => {
    state.timelineQuery = e.target.value;
    render();
  });
  toolbar.append(search);
  tlPanel.append(
    toolbar,
    filterPillRow(categories, state.timelineCategory, (cat) => {
      state.timelineCategory = cat;
      render();
    }),
  );

  const q = state.timelineQuery.trim().toLowerCase();
  const filtered = [...data.timeline].reverse().filter((item) => {
    if (state.timelineCategory !== "All" && item.category !== state.timelineCategory) return false;
    if (!q) return true;
    const hay = [item.phase, item.date, item.category, item.title, item.commit, item.summary, ...item.deliverables]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });

  const stack = el("div", undefined, "fh-cards-stack");
  if (!filtered.length) {
    stack.append(el("p", "No implementation phases match your current filter.", "fh-muted"));
  } else {
    for (const item of filtered) {
      const card = el("article", undefined, "fh-card");
      const head = el("div", undefined, "fh-card-head");
      const titleWrap = el("div");
      titleWrap.append(
        el("h4", `${item.phase} · ${item.title}`, "fh-card-title"),
        el("span", `${item.date} · Commit: ${item.commit}`, "fh-muted"),
      );
      const badgeWrap = el("div", undefined, "fh-badges");
      badgeWrap.append(pill(item.category, "brand"));
      head.append(titleWrap, badgeWrap);

      const list = el("ul", undefined, "fh-list");
      for (const d of item.deliverables) list.append(el("li", d));

      card.append(head, el("p", item.summary, "fh-card-text"), list);
      stack.append(card);
    }
  }
  tlPanel.append(stack);
  wrap.append(tlPanel);

  return wrap;
}

function renderDiscussionsTab(data) {
  const wrap = el("div", undefined, "fh-shell");

  const qaPanel = el("section", undefined, "fh-panel");
  const qaHead = el("div", undefined, "fh-panel-head");
  const qaTitle = el("div");
  qaTitle.append(
    el("h3", "Founder Discussions & Q&A Archive"),
    el("p", "Concise summary of Sufian's strategic questions, reasoning, and locked outcomes across positioning, architecture, releases, and editorial policy."),
  );
  qaHead.append(qaTitle, pill(`${data.discussions.length} Q&A Records`, "violet"));
  qaPanel.append(qaHead);

  const categories = ["All", ...new Set(data.discussions.map((d) => d.category))];
  const toolbar = el("div", undefined, "fh-toolbar");
  const search = el("input", undefined, "fh-input");
  search.type = "search";
  search.dataset.phSearch = "qa";
  search.placeholder = "Search founder questions, answers, or decisions...";
  search.value = state.qaQuery;
  search.addEventListener("input", (e) => {
    state.qaQuery = e.target.value;
    render();
  });
  toolbar.append(search);
  qaPanel.append(
    toolbar,
    filterPillRow(categories, state.qaCategory, (cat) => {
      state.qaCategory = cat;
      render();
    }),
  );

  const q = state.qaQuery.trim().toLowerCase();
  const filtered = data.discussions.filter((d) => {
    if (state.qaCategory !== "All" && d.category !== state.qaCategory) return false;
    if (!q) return true;
    return [d.category, d.question, d.answer, d.decision].join(" ").toLowerCase().includes(q);
  });

  const stack = el("div", undefined, "fh-cards-stack");
  if (!filtered.length) {
    stack.append(el("p", "No Q&A records match your search.", "fh-muted"));
  } else {
    for (const item of filtered) {
      const card = el("article", undefined, "fh-card");
      const head = el("div", undefined, "fh-card-head");
      head.append(el("h4", item.question, "fh-card-title"), pill(item.category, "brand"));
      const decRow = el("div", undefined, "fh-chip-row");
      decRow.append(pill("Locked Outcome: " + item.decision, "emerald"));
      card.append(head, el("p", item.answer, "fh-card-text"), decRow);
      stack.append(card);
    }
  }
  qaPanel.append(stack);
  wrap.append(qaPanel);

  // Decisions Register
  const regPanel = el("section", undefined, "fh-panel");
  const regHead = el("div", undefined, "fh-panel-head");
  const regTitle = el("div");
  regTitle.append(
    el("h3", "Permanent Architectural & Editorial Decisions Register"),
    el("p", "Binding rules enforced across every pull request, blog post, and AI-assisted session."),
  );
  regHead.append(regTitle);
  regPanel.append(
    regHead,
    buildTable(
      ["Area", "Locked Standard", "Status"],
      data.decisionsRegister.map((r) => [
        el("strong", r.area),
        r.rule,
        pill(r.status, r.status === "Completed" ? "emerald" : "brand"),
      ]),
      "No decisions logged.",
    ),
  );
  wrap.append(regPanel);

  return wrap;
}

function renderProjectsTab(data) {
  const wrap = el("div", undefined, "fh-shell");

  const archHero = el("section", undefined, "fh-hero");
  const top = el("div", undefined, "fh-hero-top");
  top.append(el("h2", "7 Flagship Projects · 28 Native SVG Architecture Blueprints"));
  const badges = el("div", undefined, "fh-badges");
  badges.append(
    pill("Shared ArchitectureSpecLayout", "brand"),
    pill("28/28 mermaidSource QA", "emerald"),
    pill("Zero rx='999'", "violet"),
  );
  top.append(badges);
  archHero.append(
    top,
    el(
      "p",
      "4-phase refactor commits on sufi0900/sufianmustafa.com (main): Phase 1 (837ffedf, 732b993c: -2,824 net lines), Phase 2 (3d86d177: unified hover/click/typography/flow engine), Phase 3 (2a4a4e6e: opt-in FileTreeExplorer), Phase 4 (de6e8799: 28/28 diagram parity QA).",
    ),
  );
  wrap.append(archHero);

  const panel = el("section", undefined, "fh-panel");
  const categories = ["All", ...new Set(data.projects.map((p) => p.category))];
  panel.append(
    filterPillRow(categories, state.projectCategory, (cat) => {
      state.projectCategory = cat;
      render();
    }),
  );

  const filtered = data.projects.filter(
    (p) => state.projectCategory === "All" || p.category === state.projectCategory,
  );

  const grid = el("div", undefined, "fh-blueprint-grid");
  for (const proj of filtered) {
    const card = el("article", undefined, "fh-card");
    const head = el("div", undefined, "fh-card-head");
    const titleBox = el("div");
    titleBox.append(
      el("h4", proj.name, "fh-card-title"),
      el("span", `/projects/${proj.slug} · ${proj.chapters} chapters · ${proj.diagrams} SVGs`, "fh-muted"),
    );
    const statusTone = proj.status.includes("Production") ? "emerald" : proj.status.includes("Anonymized") ? "amber" : "brand";
    head.append(titleBox, pill(proj.status, statusTone));

    const stackRow = el("div", undefined, "fh-chip-row");
    for (const s of proj.stack) stackRow.append(el("span", s, "fh-code-chip"));

    const linksRow = el("div", undefined, "fh-chip-row");
    linksRow.append(
      extLink("Project Page", proj.portfolioUrl),
      extLink("Architecture Spec", proj.archUrl),
    );
    if (proj.liveUrl) linksRow.append(extLink("Live Production Site", proj.liveUrl));
    for (const repo of proj.repos) {
      linksRow.append(extLink("GitHub: " + repo, "https://github.com/" + repo));
    }

    const details = document.createElement("details");
    details.className = "fh-details";
    const summary = el("summary", "Guardrails & Technical Notes");
    const body = el("div", undefined, "fh-details-body");
    body.append(
      el("p", proj.guardrail, "fh-card-text"),
      el("span", `Opt-in FileTreeExplorer: ${proj.fileTree ? "Enabled" : "Omitted (methodology/anonymized spec)"}`, "fh-muted"),
    );
    details.append(summary, body);

    card.append(head, el("p", proj.summary, "fh-card-text"), stackRow, linksRow, details);
    grid.append(card);
  }

  panel.append(grid);
  wrap.append(panel);
  return wrap;
}

function renderSeoBacklogTab(data) {
  const wrap = el("div", undefined, "fh-shell");

  // Anti-cannibalization overview
  const hero = el("section", undefined, "fh-hero");
  const top = el("div", undefined, "fh-hero-top");
  top.append(el("h2", "Two-Domain Zero-Cannibalization SEO Architecture"));
  const badges = el("div", undefined, "fh-badges");
  badges.append(
    pill("doitwithai.tools/blog: 14 Master Guides", "amber"),
    pill("sufianmustafa.com/blogs: 45 Engineering Topics", "emerald"),
  );
  top.append(badges);
  const linkRow = el("div", undefined, "fh-chip-row");
  linkRow.append(extLink("Open Master Two-Domain SEO Google Doc", data.meta.masterSeoDoc));
  hero.append(
    top,
    el(
      "p",
      "Practitioner SEO, AI writing, topical authority, GSC, and Pinterest/social marketing live exclusively on doitwithai.tools/blog (with Person schema pointing to sufianmustafa.com). Deep backend/frontend engineering logs, local 9B LLM agents, MCP, Cloudflare/Supabase, 226k-URL forensic audit math, and LIONXE™ live exclusively on sufianmustafa.com/blogs.",
    ),
    linkRow,
  );
  wrap.append(hero);

  // Published Blogs Panel
  const pubPanel = el("section", undefined, "fh-panel");
  const pubHead = el("div", undefined, "fh-panel-head");
  const pubTitle = el("div");
  pubTitle.append(
    el("h3", "Live Published Articles (sufianmustafa.com/blogs)"),
    el("p", "3-Part AI Hallucination Engineering Series live via Git-native SSR (app/blogs/postsData.js) with renderRichText() inline links."),
  );
  pubHead.append(pubTitle, pill(`${data.publishedBlogs.length} Live`, "emerald"));
  pubPanel.append(pubHead);

  const pubStack = el("div", undefined, "fh-cards-stack");
  for (const post of data.publishedBlogs) {
    const card = el("article", undefined, "fh-card");
    const head = el("div", undefined, "fh-card-head");
    const titleBox = el("div");
    titleBox.append(
      el("h4", `${post.part} · ${post.title}`, "fh-card-title"),
      el("span", `${post.date} · Commit ${post.commit} · Target Keyword: ${post.keyword}`, "fh-muted"),
    );
    head.append(titleBox, extLink("Open Live Article", `https://sufianmustafa.com/blogs/${post.slug}`, "fh-pill fh-pill-brand"));

    const linksRow = el("div", undefined, "fh-chip-row");
    for (const cl of post.crossLinks) linksRow.append(el("span", "Internal link -> " + cl, "fh-code-chip"));

    card.append(head, el("p", post.summary, "fh-card-text"), linksRow);
    pubStack.append(card);
  }
  pubPanel.append(pubStack);
  wrap.append(pubPanel);

  // Searchable Two-Domain Backlog Table
  const blPanel = el("section", undefined, "fh-panel");
  const blHead = el("div", undefined, "fh-panel-head");
  const blTitle = el("div");
  blTitle.append(
    el("h3", "Two-Domain Topic & Keyword Backlog"),
    el("p", "Filter by domain, priority, or keyword cluster across all 7 projects and master guides."),
  );
  blHead.append(blTitle);
  blPanel.append(blHead);

  const toolbar = el("div", undefined, "fh-toolbar");
  const search = el("input", undefined, "fh-input");
  search.type = "search";
  search.dataset.phSearch = "backlog";
  search.placeholder = "Search topics, keywords, or clusters...";
  search.value = state.backlogQuery;
  search.addEventListener("input", (e) => {
    state.backlogQuery = e.target.value;
    render();
  });
  toolbar.append(search);

  blPanel.append(
    toolbar,
    filterPillRow(["All", "sufianmustafa.com/blogs", "doitwithai.tools/blog"], state.backlogDomain, (val) => {
      state.backlogDomain = val;
      render();
    }),
    filterPillRow(["All", "Live", "P0", "P1", "P2"], state.backlogPriority, (val) => {
      state.backlogPriority = val;
      render();
    }),
  );

  const q = state.backlogQuery.trim().toLowerCase();
  const filtered = data.seoBacklog.filter((row) => {
    if (state.backlogDomain !== "All" && row.domain !== state.backlogDomain) return false;
    if (state.backlogPriority !== "All" && row.priority !== state.backlogPriority) return false;
    if (!q) return true;
    return [row.domain, row.cluster, row.priority, row.topic, row.targetKeyword, row.audience]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  blPanel.append(
    buildTable(
      ["Domain", "Priority", "Cluster", "Topic", "Target Keyword / Intent", "Audience"],
      filtered.map((row) => [
        pill(row.domain, row.domain.startsWith("sufian") ? "brand" : "amber"),
        pill(row.priority, row.priority === "Live" ? "emerald" : row.priority === "P0" ? "violet" : "neutral"),
        row.cluster,
        el("strong", row.topic),
        el("span", row.targetKeyword, "fh-code-chip"),
        row.audience,
      ]),
      "No backlog items match your current filter.",
    ),
  );
  wrap.append(blPanel);

  return wrap;
}

function renderPlaybookTab(data) {
  const wrap = el("div", undefined, "fh-shell");

  // Unified Blog Editorial Standard
  const edPanel = el("section", undefined, "fh-panel");
  const edHead = el("div", undefined, "fh-panel-head");
  const edTitle = el("div");
  edTitle.append(
    el("h3", "Unified Blog Editorial Standard (sufianmustafa.com/blogs)"),
    el("p", "Mandatory 4-stage pipeline applied to every raw blog idea Sufian shares—ensuring factual rigor, personal authority, and organic Google search demand."),
  );
  edHead.append(edTitle, pill("Permanent Workflow", "emerald"));
  edPanel.append(edHead);

  const stack = el("div", undefined, "fh-cards-stack");
  for (const stage of data.editorialPlaybook) {
    const card = el("article", undefined, "fh-card");
    card.append(el("h4", stage.step, "fh-card-title"));
    const ul = el("ul", undefined, "fh-list");
    for (const rule of stage.rules) ul.append(el("li", rule));
    card.append(ul);
    stack.append(card);
  }
  edPanel.append(stack);
  wrap.append(edPanel);

  // Copyable Multi-AI Handoff Prompt
  const handoffPanel = el("section", undefined, "fh-panel");
  const handoffHead = el("div", undefined, "fh-panel-head");
  const handoffTitle = el("div");
  handoffTitle.append(
    el("h3", "Multi-AI Handoff System Prompt (1-Click Copy)"),
    el("p", "Paste this into Claude, ChatGPT, Codex, Cursor, or Antigravity to onboard any AI instantly with full sufianmustafa.com history, guardrails, and editorial rules."),
  );

  const copyBtn = el(
    "button",
    state.copiedHandoff ? "Copied to Clipboard" : "Copy Handoff Prompt",
    "fh-btn fh-btn-primary",
  );
  copyBtn.type = "button";
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(data.handoffPrompt);
      state.copiedHandoff = true;
      render();
      setTimeout(() => {
        state.copiedHandoff = false;
        render();
      }, 2200);
    } catch {
      state.copiedHandoff = false;
    }
  });
  handoffHead.append(handoffTitle, copyBtn);
  handoffPanel.append(handoffHead, el("pre", data.handoffPrompt, "fh-pre"));
  wrap.append(handoffPanel);

  // Living Update Protocol
  const updPanel = el("section", undefined, "fh-panel");
  const updHead = el("div", undefined, "fh-panel-head");
  updHead.append(el("h3", "Living Documentation Update Protocol"));
  const ul = el("ul", undefined, "fh-list");
  for (const item of data.updateProtocol) ul.append(el("li", item));
  updPanel.append(updHead, ul);
  wrap.append(updPanel);

  return wrap;
}

function render() {
  const root = document.getElementById("portfolio-hub-root");
  if (!root) return;
  const activeInput = document.activeElement instanceof HTMLInputElement ? document.activeElement : null;
  const focusKey = activeInput?.dataset?.phSearch || null;
  const selectionPos = focusKey ? activeInput.selectionStart : null;

  const shell = el("div", undefined, "fh-shell");

  const tabs = el("div", undefined, "fh-subtabs");
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "Portfolio Hub sections");
  for (const tab of SUBTABS) {
    const btn = el("button", tab.label, "fh-subtab");
    btn.type = "button";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(state.activeSubtab === tab.id));
    btn.addEventListener("click", () => {
      state.activeSubtab = tab.id;
      render();
    });
    tabs.append(btn);
  }
  shell.append(tabs);

  if (state.loading && !state.data) {
    const panel = el("section", undefined, "fh-panel");
    panel.append(el("p", "Loading Portfolio Hub living archive...", "fh-muted"));
    shell.append(panel);
    root.replaceChildren(shell);
    return;
  }

  if (state.error) {
    const panel = el("section", undefined, "fh-panel");
    panel.append(el("p", `Could not load Portfolio Hub data (${state.error}).`, "fh-card-text"));
    const retry = el("button", "Retry", "fh-btn fh-btn-primary");
    retry.type = "button";
    retry.addEventListener("click", () => {
      state.error = null;
      void fetchData();
    });
    panel.append(retry);
    shell.append(panel);
    root.replaceChildren(shell);
    return;
  }

  if (!state.data) {
    root.replaceChildren(shell);
    return;
  }

  if (state.activeSubtab === "overview") shell.append(renderOverviewTab(state.data));
  else if (state.activeSubtab === "discussions") shell.append(renderDiscussionsTab(state.data));
  else if (state.activeSubtab === "projects") shell.append(renderProjectsTab(state.data));
  else if (state.activeSubtab === "seo-backlog") shell.append(renderSeoBacklogTab(state.data));
  else shell.append(renderPlaybookTab(state.data));

  root.replaceChildren(shell);
  if (focusKey) {
    const nextInput = root.querySelector(`input[data-ph-search="${focusKey}"]`);
    if (nextInput instanceof HTMLInputElement) {
      nextInput.focus();
      if (typeof selectionPos === "number") nextInput.setSelectionRange(selectionPos, selectionPos);
    }
  }
}

const VIEW_TITLE = "Portfolio Hub";
const VIEW_DESCRIPTION =
  "Isolated sufianmustafa.com living archive: implementation phases, founder Q&A, 7-project architecture map, two-domain SEO backlog, and multi-AI editorial playbook.";

function ensureDomMounted() {
  const founderNav = document.querySelector('a[data-nav="founder-hub"]');
  if (founderNav && !document.querySelector('a[data-nav="portfolio-hub"]')) {
    const link = document.createElement("a");
    link.href = "/#portfolio-hub";
    link.dataset.nav = "portfolio-hub";
    const icon = document.createElement("span");
    icon.className = "nav-icon overview-icon";
    icon.setAttribute("aria-hidden", "true");
    link.append(icon, document.createTextNode("Portfolio Hub"));
    founderNav.insertAdjacentElement("afterend", link);
  }

  const founderSection = document.getElementById("founder-hub");
  if (founderSection && !document.getElementById("portfolio-hub")) {
    const section = document.createElement("section");
    section.id = "portfolio-hub";
    section.className = "view";
    section.setAttribute("aria-labelledby", "page-title");
    section.hidden = true;
    const root = document.createElement("div");
    root.id = "portfolio-hub-root";
    section.append(root);
    founderSection.insertAdjacentElement("afterend", section);
  }
}

function syncPortfolioView() {
  ensureDomMounted();
  const section = document.getElementById("portfolio-hub");
  const navLink = document.querySelector('a[data-nav="portfolio-hub"]');
  const isActive = location.hash === "#portfolio-hub";

  if (!isActive) {
    if (section) section.hidden = true;
    if (navLink) navLink.removeAttribute("aria-current");
    return;
  }

  document.querySelectorAll("main section.view").forEach((viewEl) => {
    viewEl.hidden = viewEl.id !== "portfolio-hub";
  });
  document.querySelectorAll("[data-nav]").forEach((link) => {
    if (link.dataset.nav === "portfolio-hub") link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  const titleEl = document.getElementById("page-title");
  const descEl = document.getElementById("page-description");
  const crumbEl = document.getElementById("breadcrumb");
  const rangeEl = document.getElementById("range-control");
  if (titleEl) titleEl.textContent = VIEW_TITLE;
  if (descEl) descEl.textContent = VIEW_DESCRIPTION;
  if (crumbEl) crumbEl.textContent = VIEW_TITLE;
  if (rangeEl) rangeEl.hidden = true;

  render();
  void fetchData();
}

window.addEventListener("studio-admin:view", () => {
  syncPortfolioView();
});

window.addEventListener("hashchange", () => {
  syncPortfolioView();
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", syncPortfolioView, { once: true });
} else {
  syncPortfolioView();
}
