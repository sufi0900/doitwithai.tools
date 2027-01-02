const ROOT_ID = "founder-hub-root";

const state = {
  core: null,
  corePromise: null,
  wbCore: null,
  wbCorePromise: null,
  wbLarge: null,
  wbLargePromise: null,
  pinterest: null,
  pinterestPromise: null,
  pinterestError: null,
  pinterestSection: "all",
  contentgrit: null,
  contentgritPromise: null,
  contentgritError: null,
  contentgritDocsCache: {},
  contentgritDocsLoading: {},
  contentgritDocsError: {},
  contentgritDoc: "overview",
  contentgritQuery: "",
  contentgritExpandAll: false,
  wbCoreError: null,
  activeSubtab: "overview",
  sprintQuery: "",
  sprintCategory: "all",
  memoryQuery: "",
  memoryCategory: "all",
  blueprintTab: "studioOsAndAgentHandover",
  wbSheetKey: "",
  wbQuery: "",
  wbPage: 1,
};

const WORKBOOK_PAGE_SIZE = 50;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function pill(text, tone = "default") {
  const cls =
    tone === "brand"
      ? "fh-pill fh-pill-brand"
      : tone === "emerald"
        ? "fh-pill fh-pill-emerald"
        : tone === "amber"
          ? "fh-pill fh-pill-amber"
          : tone === "violet"
            ? "fh-pill fh-pill-violet"
            : "fh-pill";
  return el("span", cls, text);
}

function makeTable(headers, rows, emptyText = "No records match your filters.") {
  if (!rows || !rows.length) {
    return el("p", "fh-muted", emptyText);
  }
  const wrap = el("div", "fh-table-wrap");
  const table = el("table", "fh-table");
  const thead = table.createTHead();
  const hrow = thead.insertRow();
  for (const h of headers) {
    const th = el("th", undefined, h);
    th.scope = "col";
    hrow.append(th);
  }
  const tbody = table.createTBody();
  for (const row of rows) {
    const tr = tbody.insertRow();
    row.forEach((cell) => {
      const td = tr.insertCell();
      if (cell instanceof Node) td.append(cell);
      else td.textContent = cell === undefined || cell === null ? "" : String(cell);
    });
  }
  wrap.append(table);
  return wrap;
}

async function fetchJson(url) {
  const res = await fetch(url, { credentials: "same-origin" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function ensureCoreLoaded() {
  if (state.core) return Promise.resolve(state.core);
  if (state.corePromise) return state.corePromise;
  state.corePromise = fetchJson("/founder-hub/core.json")
    .then((data) => {
      state.core = data;
      render();
      return data;
    })
    .catch((err) => {
      state.corePromise = null;
      const root = document.getElementById(ROOT_ID);
      if (root) {
        const panel = el("section", "fh-panel");
        panel.append(
          el("h3", undefined, "Unable to load Founder Hub archive"),
          el("p", "fh-muted", err?.message || "Fetch error"),
        );
        const retry = el("button", "fh-btn fh-btn-primary", "Retry");
        retry.type = "button";
        retry.addEventListener("click", () => {
          void ensureCoreLoaded();
        });
        panel.append(retry);
        root.replaceChildren(panel);
      }
      return null;
    });
  return state.corePromise;
}

function ensurePinterestLoaded() {
  if (state.pinterest) return Promise.resolve(state.pinterest);
  if (state.pinterestPromise) return state.pinterestPromise;
  state.pinterestError = null;
  state.pinterestPromise = fetchJson("/founder-hub/pinterest-growth.json")
    .then((data) => {
      state.pinterest = data;
      state.pinterestError = null;
      render();
      return data;
    })
    .catch((err) => {
      state.pinterestPromise = null;
      state.pinterestError = err instanceof Error ? err.message : "Could not load pinterest-growth.json.";
      render();
      return null;
    });
  return state.pinterestPromise;
}

async function fetchText(url) {
  const res = await fetch(url, { credentials: "same-origin" });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

function parseMarkdownSections(mdText) {
  const lines = String(mdText || "").replace(/\r\n/g, "\n").split("\n");
  const introLines = [];
  const sections = [];
  let curHeading = null;
  let curLines = [];

  for (const line of lines) {
    if (line.startsWith("# ") && !sections.length && curHeading === null && !introLines.length) {
      continue;
    }
    if (line.startsWith("## ")) {
      if (curHeading !== null) {
        const body = curLines.join("\n").trim();
        sections.push({
          heading: curHeading,
          raw: `## ${curHeading}\n\n${body}`,
          blocks: parseMarkdownBlocks(body),
        });
      }
      curHeading = line.slice(3).trim();
      curLines = [];
    } else if (curHeading === null) {
      introLines.push(line);
    } else {
      curLines.push(line);
    }
  }
  if (curHeading !== null) {
    const body = curLines.join("\n").trim();
    sections.push({
      heading: curHeading,
      raw: `## ${curHeading}\n\n${body}`,
      blocks: parseMarkdownBlocks(body),
    });
  }
  const introBody = introLines.join("\n").trim();
  return {
    introBlocks: introBody ? parseMarkdownBlocks(introBody) : [],
    sections,
  };
}

function parseMarkdownBlocks(md) {
  const lines = String(md || "").split("\n");
  const blocks = [];
  let i = 0;
  const n = lines.length;
  while (i < n) {
    const prev = i;
    const s = lines[i].trim();
    if (!s || s === "---" || s === "***" || s === "___") {
      i += 1;
      continue;
    }
    if (s.startsWith("```")) {
      const code = [];
      i += 1;
      while (i < n && !lines[i].trim().startsWith("```")) {
        code.push(lines[i]);
        i += 1;
      }
      if (i < n) i += 1;
      blocks.push({ type: "code", text: code.join("\n").trim() });
      continue;
    }
    const hm = /^#{1,6}\s+(.+)$/.exec(s);
    if (hm) {
      blocks.push({ type: "h3", text: hm[1].trim() });
      i += 1;
      continue;
    }
    if (s.includes("|") && i + 1 < n && /^\|?[\s:-]+\|[\s|:-]+$/.test(lines[i + 1].trim())) {
      const headers = s.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      i += 2;
      const rows = [];
      while (i < n && lines[i].trim() && lines[i].includes("|")) {
        const cells = lines[i].trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
        while (cells.length < headers.length) cells.push("");
        rows.push(cells.slice(0, headers.length));
        i += 1;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }
    if (s.startsWith(">")) {
      const q = [];
      while (i < n && lines[i].trim().startsWith(">")) {
        q.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push({ type: "quote", text: q.join(" ").trim() });
      continue;
    }
    if (/^([-*+]|\d+\.)\s+/.test(s)) {
      const items = [];
      while (i < n) {
        const cur = lines[i].trim();
        const lm = /^([-*+]|\d+\.)\s+(.+)$/.exec(cur);
        if (lm) {
          items.push(lm[2].trim());
          i += 1;
        } else if (cur && !cur.startsWith("#") && !cur.startsWith("|") && !cur.startsWith("```") && !cur.startsWith(">") && /^\s+/.test(lines[i])) {
          if (items.length) items[items.length - 1] += " " + cur;
          i += 1;
        } else {
          break;
        }
      }
      blocks.push({ type: "ul", items });
      continue;
    }
    const p = [];
    while (i < n) {
      const cur = lines[i].trim();
      if (!cur || cur === "---" || cur === "***" || cur.startsWith("#") || cur.startsWith("```") || cur.startsWith(">") || /^([-*+]|\d+\.)\s+/.test(cur)) {
        break;
      }
      if (cur.includes("|") && i + 1 < n && /^\|?[\s:-]+\|[\s|:-]+$/.test(lines[i + 1].trim())) {
        break;
      }
      p.push(cur);
      i += 1;
    }
    if (p.length) blocks.push({ type: "p", text: p.join(" ").trim() });
    if (i === prev) {
      blocks.push({ type: "p", text: s });
      i += 1;
    }
  }
  return blocks;
}

function ensureContentGritLoaded() {
  if (state.contentgrit) return Promise.resolve(state.contentgrit);
  if (state.contentgritPromise) return state.contentgritPromise;
  state.contentgritError = null;
  state.contentgritPromise = fetchJson("/founder-hub/contentgrit.json")
    .then((data) => {
      state.contentgrit = data;
      state.contentgritError = null;
      render();
      return data;
    })
    .catch((err) => {
      state.contentgritPromise = null;
      state.contentgritError = err instanceof Error ? err.message : "Could not load contentgrit.json.";
      render();
      return null;
    });
  return state.contentgritPromise;
}

function ensureContentGritDocLoaded(doc) {
  if (!doc || state.contentgritDocsCache[doc.id] || state.contentgritDocsLoading[doc.id]) return;
  state.contentgritDocsLoading[doc.id] = true;
  delete state.contentgritDocsError[doc.id];
  fetchText(doc.file)
    .then((md) => {
      state.contentgritDocsCache[doc.id] = parseMarkdownSections(md);
      state.contentgritDocsLoading[doc.id] = false;
      render();
    })
    .catch((err) => {
      state.contentgritDocsLoading[doc.id] = false;
      state.contentgritDocsError[doc.id] = err instanceof Error ? err.message : "Fetch error";
      render();
    });
}

function ensureWorkbookCoreLoaded() {
  if (state.wbCore) return Promise.resolve(state.wbCore);
  if (state.wbCorePromise) return state.wbCorePromise;
  state.wbCoreError = null;
  state.wbCorePromise = fetchJson("/founder-hub/workbook-core.json")
    .then((data) => {
      state.wbCore = data;
      state.wbCoreError = null;
      render();
      return data;
    })
    .catch((err) => {
      state.wbCorePromise = null;
      state.wbCoreError = err instanceof Error ? err.message : "Could not load workbook-core.json.";
      render();
      return null;
    });
  return state.wbCorePromise;
}

function ensureWorkbookLargeLoaded() {
  if (state.wbLarge) return Promise.resolve(state.wbLarge);
  if (state.wbLargePromise) return state.wbLargePromise;
  state.wbLargePromise = fetchJson("/founder-hub/workbook-large.json")
    .then((data) => {
      state.wbLarge = data;
      render();
      return data;
    })
    .catch(() => {
      state.wbLargePromise = null;
      render();
      return null;
    });
  render();
  return state.wbLargePromise;
}

function buildNormalizedWorkbookSheets() {
  const sheets = [];
  if (state.wbCore?.sheets) {
    for (const [name, value] of Object.entries(state.wbCore.sheets)) {
      if (Array.isArray(value?.headers) && Array.isArray(value?.rows)) {
        sheets.push({ key: `core:${name}`, label: `${name} (${value.rows.length})`, data: value });
      } else if (value && typeof value === "object") {
        for (const [subName, subVal] of Object.entries(value)) {
          if (Array.isArray(subVal?.headers) && Array.isArray(subVal?.rows)) {
            sheets.push({
              key: `core:${name}:${subName}`,
              label: `${name} · ${subName} (${subVal.rows.length})`,
              data: subVal,
            });
          }
        }
      }
    }
  }
  if (state.wbLarge) {
    const src = state.wbLarge.sheets && typeof state.wbLarge.sheets === "object" ? state.wbLarge.sheets : state.wbLarge;
    for (const [name, value] of Object.entries(src)) {
      if (Array.isArray(value?.headers) && Array.isArray(value?.rows)) {
        sheets.push({ key: `large:${name}`, label: `[SEMrush Large] ${name} (${value.rows.length})`, data: value });
      }
    }
  }
  return sheets;
}

function renderOverviewTab(core) {
  const frag = document.createDocumentFragment();
  const meta = core.meta || {};

  // Hero Summary
  const hero = el("section", "fh-hero");
  const top = el("div", "fh-hero-top");
  top.append(el("h2", undefined, meta.title || "Founder Hub · Chronological Archive"));
  const badges = el("div", "fh-badges");
  badges.append(
    pill(`Last Updated: ${meta.lastUpdated || core.exportedAt || "2026-12-14"}`, "emerald"),
    pill("Zero-Trust Admin Hosted", "brand"),
  );
  top.append(badges);
  hero.append(top, el("p", undefined, meta.subtitle || ""));
  frag.append(hero);

  // KPI Grid
  const kpiList = [...(meta.kpis || []), ...(core.kpis || [])];
  if (kpiList.length) {
    const kpiGrid = el("div", "fh-kpi-grid");
    for (const k of kpiList.slice(0, 8)) {
      const card = el("div", "fh-kpi-card");
      card.append(
        el("span", "fh-kpi-label", k.label || ""),
        el("span", "fh-kpi-value", k.value || ""),
        el("span", "fh-kpi-note", k.note || k.detail || ""),
      );
      kpiGrid.append(card);
    }
    frag.append(kpiGrid);
  }

  // Startup Credits Roadmap
  if (Array.isArray(core.startupCreditsRoadmap) && core.startupCreditsRoadmap.length) {
    const credPanel = el("section", "fh-panel");
    const head = el("div", "fh-panel-head");
    const hWrap = el("div");
    hWrap.append(
      el("h3", undefined, "Startup Credits Roadmap (Solo Pre-Revenue Founder)"),
      el("p", undefined, "Sequenced cloud/AI/analytics credits anchored on founder@doitwithai.tools."),
    );
    head.append(hWrap, pill("Target ~$68,200+ Credits", "amber"));
    credPanel.append(head);

    const grid = el("div", "fh-credits-grid");
    for (const item of core.startupCreditsRoadmap) {
      const card = el("div", "fh-card");
      const chead = el("div", "fh-card-head");
      chead.append(el("h4", "fh-card-title", item.program), pill(item.creditValue, "emerald"));
      const subBadges = el("div", "fh-badges");
      subBadges.append(pill(item.step, "brand"), pill(item.status));
      card.append(chead, subBadges, el("p", "fh-card-text", item.notes));
      grid.append(card);
    }
    credPanel.append(grid);
    frag.append(credPanel);
  }

  // Sprints 20–43 Timeline
  const sprintPanel = el("section", "fh-panel");
  const spHead = el("div", "fh-panel-head");
  const spTitleWrap = el("div");
  spTitleWrap.append(
    el("h3", undefined, "Chronological Dec 2026 Sprints (Sprints 20–43)"),
    el("p", undefined, "Newest first — audited directly against production-cloudflare & Admin Studio commits."),
  );
  spHead.append(spTitleWrap);
  sprintPanel.append(spHead);

  const allSprints = Array.isArray(core.dec2026Sprints) ? core.dec2026Sprints : [];
  const categories = ["all", ...new Set(allSprints.map((s) => s.category).filter(Boolean))];

  const toolbar = el("div", "fh-toolbar");
  const searchInput = el("input", "fh-input");
  searchInput.type = "search";
  searchInput.placeholder = "Filter sprints by keyword, commit, or file…";
  searchInput.value = state.sprintQuery;
  searchInput.addEventListener("input", () => {
    state.sprintQuery = searchInput.value;
    renderSprintList();
  });

  const catSelect = el("select", "fh-select");
  catSelect.setAttribute("aria-label", "Filter sprint category");
  for (const cat of categories) {
    const opt = el("option", undefined, cat === "all" ? "All categories" : cat);
    opt.value = cat;
    if (cat === state.sprintCategory) opt.selected = true;
    catSelect.append(opt);
  }
  catSelect.addEventListener("change", () => {
    state.sprintCategory = catSelect.value;
    renderSprintList();
  });

  const sprintCountPill = pill("", "brand");
  toolbar.append(searchInput, catSelect, sprintCountPill);
  sprintPanel.append(toolbar);

  const sprintListContainer = el("div", "fh-cards-stack");
  sprintPanel.append(sprintListContainer);

  function renderSprintList() {
    const q = state.sprintQuery.trim().toLowerCase();
    const filtered = allSprints.filter((sp) => {
      if (state.sprintCategory !== "all" && sp.category !== state.sprintCategory) return false;
      if (!q) return true;
      return JSON.stringify(sp).toLowerCase().includes(q);
    });
    sprintCountPill.textContent = `${filtered.length} / ${allSprints.length} sprints`;
    if (!filtered.length) {
      sprintListContainer.replaceChildren(el("p", "fh-muted", "No sprints match your search filter."));
      return;
    }
    const cards = filtered.map((sp) => {
      const card = el("article", "fh-card");
      const chead = el("div", "fh-card-head");
      const left = el("div");
      left.append(el("h4", "fh-card-title", `Sprint ${sp.sprintNumber} · ${sp.title}`));
      const right = el("div", "fh-badges");
      right.append(pill(sp.date), pill(sp.category, "brand"), pill(sp.status || "Completed & Live", "emerald"));
      chead.append(left, right);
      card.append(chead, el("p", "fh-card-text", sp.summary || ""));

      if (Array.isArray(sp.highlights) && sp.highlights.length) {
        const ul = el("ul", "fh-list");
        for (const h of sp.highlights) ul.append(el("li", undefined, h));
        card.append(ul);
      }

      if ((sp.commits && sp.commits.length) || (sp.filesTouched && sp.filesTouched.length)) {
        const det = el("details", "fh-details");
        det.append(el("summary", undefined, `Commits (${sp.commits?.length || 0}) & Files Touched (${sp.filesTouched?.length || 0})`));
        const body = el("div", "fh-details-body");
        if (sp.commits?.length) {
          const row = el("div", "fh-chip-row");
          for (const c of sp.commits) row.append(el("code", "fh-code-chip", c));
          body.append(row);
        }
        if (sp.filesTouched?.length) {
          const row = el("div", "fh-chip-row");
          for (const f of sp.filesTouched) row.append(el("code", "fh-code-chip", f));
          body.append(row);
        }
        det.append(body);
        card.append(det);
      }
      return card;
    });
    sprintListContainer.replaceChildren(...cards);
  }

  renderSprintList();
  frag.append(sprintPanel);

  // Key Architectural Decisions Table
  if (Array.isArray(core.dec2026Decisions) && core.dec2026Decisions.length) {
    const decPanel = el("section", "fh-panel");
    const dHead = el("div", "fh-panel-head");
    const dw = el("div");
    dw.append(
      el("h3", undefined, "Key Architectural & Product Decisions"),
      el("p", undefined, "Locked engineering standards and billing/publishing decisions."),
    );
    dHead.append(dw, pill(`${core.dec2026Decisions.length} Decisions`, "violet"));
    decPanel.append(
      dHead,
      makeTable(
        ["Date", "Area", "Decision", "Rationale"],
        core.dec2026Decisions.map((d) => [d.date, d.area, d.decision, d.rationale]),
      ),
    );
    frag.append(decPanel);
  }

  return frag;
}

function renderFlashbacksTab(core) {
  const frag = document.createDocumentFragment();
  const panel = el("section", "fh-panel");
  const head = el("div", "fh-panel-head");
  const hw = el("div");
  hw.append(
    el("h3", undefined, "Flashbacks & Engineering Memories (Sprints 1–43)"),
    el("p", undefined, "Complete chronological changelog preserving Founder requests, AI blueprints, and commits."),
  );
  const countPill = pill("", "brand");
  head.append(hw, countPill);
  panel.append(head);

  const items = Array.isArray(core.changelog) ? core.changelog : [];
  const cats = ["all", ...new Set(items.map((x) => x.category).filter(Boolean))];

  const toolbar = el("div", "fh-toolbar");
  const search = el("input", "fh-input");
  search.type = "search";
  search.placeholder = "Search flashbacks, files, prompts, or decisions…";
  search.value = state.memoryQuery;
  search.addEventListener("input", () => {
    state.memoryQuery = search.value;
    renderMemoryCards();
  });
  toolbar.append(search);
  panel.append(toolbar);

  const catRow = el("div", "fh-filter-pills");
  for (const cat of cats) {
    const btn = el("button", "fh-filter-pill" + (state.memoryCategory === cat ? " active" : ""), cat === "all" ? "All" : cat);
    btn.type = "button";
    btn.addEventListener("click", () => {
      state.memoryCategory = cat;
      catRow.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderMemoryCards();
    });
    catRow.append(btn);
  }
  panel.append(catRow);

  const stack = el("div", "fh-cards-stack");
  panel.append(stack);

  function renderMemoryCards() {
    const q = state.memoryQuery.trim().toLowerCase();
    const filtered = items.filter((entry) => {
      if (state.memoryCategory !== "all" && entry.category !== state.memoryCategory) return false;
      if (!q) return true;
      return JSON.stringify(entry).toLowerCase().includes(q);
    });
    countPill.textContent = `${filtered.length} / ${items.length} entries`;
    if (!filtered.length) {
      stack.replaceChildren(el("p", "fh-muted", "No flashback entries match your filter."));
      return;
    }
    const cards = filtered.map((entry) => {
      const card = el("article", "fh-card");
      const chead = el("div", "fh-card-head");
      const left = el("div");
      left.append(el("h4", "fh-card-title", `Sprint ${entry.sprintNumber} · ${entry.title}`));
      const right = el("div", "fh-badges");
      right.append(pill(entry.date), pill(entry.category, "brand"), pill(entry.status || "Completed & Live", "emerald"));
      chead.append(left, right);
      card.append(chead);

      const reqP = el("p", "fh-card-text");
      reqP.append(el("strong", undefined, "Founder Request: "), document.createTextNode(entry.founderRequestSummary || ""));
      const bpP = el("p", "fh-card-text");
      bpP.append(el("strong", undefined, "AI Blueprint: "), document.createTextNode(entry.aiStrategicBlueprint || ""));
      card.append(reqP, bpP);

      const det = el("details", "fh-details");
      det.append(el("summary", undefined, "Implementation Details, Commits & Files"));
      const dbody = el("div", "fh-details-body");
      if (entry.aiImplementationDetails?.length) {
        const ul = el("ul", "fh-list");
        for (const d of entry.aiImplementationDetails) ul.append(el("li", undefined, d));
        dbody.append(ul);
      }
      if (entry.commits?.length || entry.filesTouched?.length) {
        const row = el("div", "fh-chip-row");
        for (const c of entry.commits || []) row.append(el("code", "fh-code-chip", `commit: ${c}`));
        for (const f of entry.filesTouched || []) row.append(el("code", "fh-code-chip", f));
        dbody.append(row);
      }
      if (entry.blogPostDraftMarkdown) {
        const copyBtn = el("button", "fh-btn", "Copy Markdown Draft");
        copyBtn.type = "button";
        copyBtn.addEventListener("click", () => {
          void navigator.clipboard?.writeText(entry.blogPostDraftMarkdown);
          copyBtn.textContent = "Copied ✓";
          setTimeout(() => {
            copyBtn.textContent = "Copy Markdown Draft";
          }, 1600);
        });
        dbody.append(copyBtn);
      }
      det.append(dbody);
      card.append(det);
      return card;
    });
    stack.replaceChildren(...cards);
  }

  renderMemoryCards();
  frag.append(panel);
  return frag;
}

function renderBlueprintsTab(core) {
  const frag = document.createDocumentFragment();
  const bpPanel = el("section", "fh-panel");
  const bp = core.blueprints || {};

  const switcher = el("div", "fh-filter-pills");
  const bpTabs = [
    ["studioOsAndAgentHandover", "2027 Studio OS, UI Craft & AI Handover"],
    ["authorityKnowledgeVault", "Authority Vault, RAG & Security"],
    ["grandBlogWriter", "Grand Blog Writer Blueprint"],
    ["websiteBuilderV6", "Website Builder V6 Archive"],
    ["apexCwv", "Apex CWV & Autonomous Agents"],
    ["writerOptimizationSeries", "Writer Optimization Series"],
    ["ecosystemVision", "VoxFolio / ContentGrit Vision"],
  ];
  for (const [id, label] of bpTabs) {
    const btn = el("button", "fh-filter-pill" + (state.blueprintTab === id ? " active" : ""), label);
    btn.type = "button";
    btn.addEventListener("click", () => {
      state.blueprintTab = id;
      render();
    });
    switcher.append(btn);
  }
  bpPanel.append(switcher);

  if (state.blueprintTab === "studioOsAndAgentHandover" && bp.studioOsAndAgentHandover) {
    const ho = bp.studioOsAndAgentHandover;
    const head = el("div", "fh-panel-head");
    const hw = el("div");
    hw.append(
      el("h3", undefined, ho.meta?.title || "2027 Studio OS & AI Agent Handover"),
      el("p", "fh-card-text", ho.meta?.subtitle || ""),
    );
    const badges = el("div", "fh-badges");
    badges.append(
      pill(`Updated ${ho.meta?.updatedAt || "2027-01-02"}`, "brand"),
      pill(ho.meta?.verifiedStatus || "Synced", "emerald"),
    );
    head.append(hw, badges);
    bpPanel.append(head);

    if (ho.repoTopology?.length) {
      bpPanel.append(
        el("h4", "fh-card-title", "Repository, Local Paths & Branch Safety Topology"),
        makeTable(
          ["Workspace", "Local Path", "GitHub & Branch", "Deployment Policy"],
          ho.repoTopology.map((r) => [r.workspace, r.localPath, r.githubAndBranch, r.deployPolicy]),
        ),
      );
    }

    if (ho.studioModules?.length) {
      bpPanel.append(
        el("h4", "fh-card-title", "2027 Studio OS Modules Shipped (Sprints 57–66)"),
        makeTable(
          ["Module", "Primary Routes / Worker", "Core Architecture", "Critical Guardrail"],
          ho.studioModules.map((m) => [m.module, m.routes, m.architecture, m.keyGuardrail]),
        ),
      );
    }

    if (ho.designCraftRules?.length) {
      bpPanel.append(
        el("h4", "fh-card-title", "Zero-AI-Fluff Visual Taste & UI/UX Craft Standards"),
        makeTable(
          ["Standard", "Do This", "Never Do This"],
          ho.designCraftRules.map((r) => [r.rule, r.doThis, r.neverDoThis]),
        ),
      );
    }

    if (ho.engineeringGotchas?.length) {
      bpPanel.append(el("h4", "fh-card-title", "Critical Engineering Gotchas & Hard Lessons"));
      const ul = el("ul", "fh-list");
      for (const item of ho.engineeringGotchas) ul.append(el("li", undefined, item));
      bpPanel.append(ul);
    }

    if (ho.starterPrompt) {
      bpPanel.append(el("h4", "fh-card-title", "One-Click New Chat AI Handover Prompt"));
      const pre = el("pre", "fh-code-block", ho.starterPrompt);
      pre.style.whiteSpace = "pre-wrap";
      pre.style.padding = "14px";
      pre.style.borderRadius = "12px";
      pre.style.background = "rgba(15, 23, 42, 0.65)";
      pre.style.border = "1px solid rgba(148, 163, 184, 0.22)";
      pre.style.fontSize = "12px";
      pre.style.lineHeight = "1.55";
      bpPanel.append(pre);

      const copyPromptBtn = el("button", "fh-btn fh-btn-primary", "Copy New-Chat AI Handover Prompt");
      copyPromptBtn.type = "button";
      copyPromptBtn.addEventListener("click", () => {
        void navigator.clipboard?.writeText(ho.starterPrompt);
        copyPromptBtn.textContent = "Copied Handover Prompt ✓";
        setTimeout(() => {
          copyPromptBtn.textContent = "Copy New-Chat AI Handover Prompt";
        }, 1800);
      });
      bpPanel.append(copyPromptBtn);
    }
  } else if (state.blueprintTab === "authorityKnowledgeVault" && bp.authorityKnowledgeVault) {
    const av = bp.authorityKnowledgeVault;
    const head = el("div", "fh-panel-head");
    const hw = el("div");
    hw.append(
      el("h3", undefined, av.meta?.title || "Authority-First Brand Knowledge Vault & Security Blueprint"),
      el("p", "fh-card-text", av.meta?.subtitle || ""),
    );
    const badges = el("div", "fh-badges");
    badges.append(
      pill(`Updated ${av.meta?.updatedAt || "2026-12-28"}`, "brand"),
      pill(av.meta?.verifiedTests || "Verified", "emerald"),
    );
    head.append(hw, badges);
    bpPanel.append(head);

    if (av.architectureLayers?.length) {
      bpPanel.append(
        el("h4", "fh-card-title", "6-Layer Technical Architecture & Inventions"),
        makeTable(
          ["Layer", "Primary Module(s)", "How It Works", "Why We Invented It"],
          av.architectureLayers.map((l) => [l.layer, l.module, l.howItWorks, l.whyInvented]),
        ),
      );
    }

    if (av.planQuotaMatrix?.length) {
      bpPanel.append(
        el("h4", "fh-card-title", "Canonical Subscription Quota & Anti-Churn Matrix (Synced Across Code, /pricing & /llms.txt)"),
        makeTable(
          ["Capability / Guardrail", "Free ($0)", "Starter ($9)", "Pro ($19)", "Agency ($49)"],
          av.planQuotaMatrix.map((q) => [q.metric, q.free, q.starter, q.pro, q.agency]),
        ),
      );
    }

    if (av.storageLifecycle?.length) {
      bpPanel.append(
        el("h4", "fh-card-title", "Storage Placement, Deletion & Zero-Orphan Cleanup Lifecycle"),
        makeTable(
          ["Asset Type", "Raw Binary / Object Storage", "Supabase Postgres Data", "Deletion & Orphan Cleanup Rule"],
          av.storageLifecycle.map((s) => [s.assetType, s.rawStorage, s.postgresData, s.cleanupRule]),
        ),
      );
    }

    if (av.securityGuardrails?.length) {
      bpPanel.append(
        el("h4", "fh-card-title", "Security, Abuse Prevention, Prompt-Injection & Irrelevance Defense"),
        makeTable(
          ["Threat / Edge Case", "Implemented Mitigation", "Enforced In"],
          av.securityGuardrails.map((g) => [g.threat, g.mitigation, g.location]),
        ),
      );
    }

    if (av.aiHandoffRules?.length) {
      bpPanel.append(el("h4", "fh-card-title", "Mandatory Engineering Rules for All AI Agents"));
      const ul = el("ul", "fh-list");
      for (const rule of av.aiHandoffRules) ul.append(el("li", undefined, rule));
      bpPanel.append(ul);

      const copyBtn = el("button", "fh-btn fh-btn-primary", "Copy Full AI Handoff Brief");
      copyBtn.type = "button";
      copyBtn.addEventListener("click", () => {
        const md = [
          `# ${av.meta?.title || "Authority-First Brand Knowledge Vault Blueprint"}`,
          av.meta?.subtitle || "",
          "",
          "## 6-Layer Architecture",
          ...(av.architectureLayers || []).map((l) => `- **${l.layer}** (\`${l.module}\`): ${l.howItWorks}`),
          "",
          "## Plan Quota Matrix",
          ...(av.planQuotaMatrix || []).map((q) => `- **${q.metric}**: Free=${q.free} | Starter=${q.starter} | Pro=${q.pro} | Agency=${q.agency}`),
          "",
          "## Storage Lifecycle",
          ...(av.storageLifecycle || []).map((s) => `- **${s.assetType}**: Storage=${s.rawStorage} | Cleanup=${s.cleanupRule}`),
          "",
          "## Security Guardrails",
          ...(av.securityGuardrails || []).map((g) => `- **${g.threat}**: ${g.mitigation} (\`${g.location}\`)`),
          "",
          "## Mandatory AI Agent Rules",
          ...(av.aiHandoffRules || []).map((r) => `- ${r}`),
        ].join("\n");
        void navigator.clipboard?.writeText(md);
        copyBtn.textContent = "Copied AI Brief ✓";
        setTimeout(() => {
          copyBtn.textContent = "Copy Full AI Handoff Brief";
        }, 1800);
      });
      bpPanel.append(copyBtn);
    }
  } else if (state.blueprintTab === "grandBlogWriter" && bp.grandBlogWriter) {
    const g = bp.grandBlogWriter;
    bpPanel.append(
      el("h3", undefined, g.summary?.title || "Grand Blog Writer Blueprint"),
      el("p", "fh-card-text", g.summary?.mission || ""),
      makeTable(
        ["Phase", "Title", "Status", "Key Focus"],
        (g.phases || []).map((p) => [p.phaseNumber ?? p.phase ?? "-", p.title || p.name || "", p.status || "Done", p.goal || p.summary || ""]),
      ),
      makeTable(
        ["Template ID", "Name", "Category", "Use Case"],
        (g.templates25 || []).map((t) => [t.id || "", t.name || t.title || "", t.category || "", t.useCase || t.description || ""]),
      ),
    );
  } else if (state.blueprintTab === "websiteBuilderV6" && bp.websiteBuilderV6) {
    const w = bp.websiteBuilderV6;
    bpPanel.append(
      el("h3", undefined, w.meta?.title || "AI Website Builder V6 Blueprint (Archived in branch archive/website-builder-v1)"),
      el("p", "fh-card-text", w.meta?.subtitle || ""),
      makeTable(
        ["Phase", "Title", "Status", "Summary"],
        (w.phases || []).map((p) => [p.phaseNumber ?? p.id ?? "", p.title || "", p.status || "", p.summary || p.goal || ""]),
      ),
      makeTable(
        ["Decision Date", "Area", "Decision"],
        (w.decisions || []).map((d) => [d.date || "", d.area || d.topic || "", d.decision || ""]),
      ),
    );
  } else if (state.blueprintTab === "apexCwv" && bp.apexCwv) {
    const a = bp.apexCwv;
    bpPanel.append(
      el("h3", undefined, a.identity?.name || "Apex CWV & Autonomous Technical SEO Agent"),
      el("p", "fh-card-text", a.identity?.mission || a.identity?.role || ""),
      makeTable(
        ["Page / Route", "Mobile", "Desktop", "Issue / Action"],
        (a.auditTable || []).map((r) => [r.url || r.route || "", r.mobileScore ?? "", r.desktopScore ?? "", r.primaryBottleneck || r.action || ""]),
      ),
      makeTable(
        ["Phase", "Title", "Status", "Deliverable"],
        (a.phases || []).map((p) => [p.phase || p.id || "", p.title || "", p.status || "", p.summary || p.deliverable || ""]),
      ),
    );
  } else if (state.blueprintTab === "writerOptimizationSeries" && bp.writerOptimizationSeries) {
    const o = bp.writerOptimizationSeries;
    bpPanel.append(
      el("h3", undefined, o.meta?.title || "AI Content Writer Optimization Series"),
      el("p", "fh-card-text", o.meta?.subtitle || ""),
      makeTable(
        ["Module", "Title", "Status", "Summary"],
        (o.modules || []).map((m) => [m.id || m.code || "", m.title || m.name || "", m.status || "", m.summary || m.description || ""]),
      ),
    );
  } else {
    const phases = core.masterVision || [];
    const vox = core.voxfolioBlueprint || {};
    bpPanel.append(
      el("h3", undefined, vox.title || "VoxFolio / ContentGrit Ecosystem & Master Vision"),
      el("p", "fh-card-text", vox.subtitle || vox.thesis || ""),
      makeTable(
        ["Phase", "Title", "Window", "Target / Revenue Thesis"],
        phases.map((p) => [p.phase || p.id || "", p.title || p.name || "", p.timeline || p.window || "", p.goal || p.summary || ""]),
      ),
    );
  }

  frag.append(bpPanel);
  return frag;
}

function renderWorkbooksTab() {
  const frag = document.createDocumentFragment();
  const panel = el("section", "fh-panel");

  if (!state.wbCore) {
    panel.append(
      el("h3", undefined, "SEO & Keyword Workbooks"),
      el("p", "fh-muted", "Loading workbook-core.json…"),
    );
    frag.append(panel);
    void ensureWorkbookCoreLoaded();
    return frag;
  }

  const sheets = buildNormalizedWorkbookSheets();
  if (!state.wbSheetKey || !sheets.some((s) => s.key === state.wbSheetKey)) {
    state.wbSheetKey = sheets[0]?.key || "";
  }
  const activeSheet = sheets.find((s) => s.key === state.wbSheetKey) || sheets[0];

  const head = el("div", "fh-panel-head");
  const hw = el("div");
  hw.append(
    el("h3", undefined, state.wbCore.workbookTitle || "SEO & Keyword Workbooks"),
    el("p", undefined, `Updated ${state.wbCore.updatedAt || "2026-12"} · Lazy-loaded same-origin JSON`),
  );

  const largeBtn = el(
    "button",
    "fh-btn " + (state.wbLarge ? "" : "fh-btn-primary"),
    state.wbLarge
      ? "Large SEMrush Sheets Loaded ✓"
      : state.wbLargePromise
        ? "Loading Large SEMrush Sheets…"
        : "Load Large SEMrush Sheets (1.3 MB)",
  );
  largeBtn.type = "button";
  largeBtn.disabled = Boolean(state.wbLarge || state.wbLargePromise);
  largeBtn.addEventListener("click", () => {
    void ensureWorkbookLargeLoaded();
  });

  head.append(hw, largeBtn);
  panel.append(head);

  const toolbar = el("div", "fh-toolbar");
  const select = el("select", "fh-select");
  select.setAttribute("aria-label", "Select workbook sheet");
  for (const s of sheets) {
    const opt = el("option", undefined, s.label);
    opt.value = s.key;
    if (s.key === state.wbSheetKey) opt.selected = true;
    select.append(opt);
  }
  select.addEventListener("change", () => {
    state.wbSheetKey = select.value;
    state.wbPage = 1;
    render();
  });

  const search = el("input", "fh-input");
  search.type = "search";
  search.placeholder = "Search rows in active sheet…";
  search.value = state.wbQuery;

  toolbar.append(select, search);
  panel.append(toolbar);

  const tableHost = el("div");
  panel.append(tableHost);

  function renderWorkbookTable() {
    if (!activeSheet) {
      tableHost.replaceChildren(el("p", "fh-muted", "No sheet selected."));
      return;
    }
    const headers = activeSheet.data.headers || [];
    const allRows = activeSheet.data.rows || [];
    const q = state.wbQuery.trim().toLowerCase();
    const filtered = q
      ? allRows.filter((r) => r.some((cell) => String(cell ?? "").toLowerCase().includes(q)))
      : allRows;

    const totalPages = Math.max(1, Math.ceil(filtered.length / WORKBOOK_PAGE_SIZE));
    const page = Math.max(1, Math.min(state.wbPage, totalPages));
    state.wbPage = page;
    const start = (page - 1) * WORKBOOK_PAGE_SIZE;
    const pageRows = filtered.slice(start, start + WORKBOOK_PAGE_SIZE);

    const pager = el("div", "fh-pagination");
    pager.append(
      el("span", undefined, `Showing ${filtered.length ? start + 1 : 0}–${Math.min(start + WORKBOOK_PAGE_SIZE, filtered.length)} of ${filtered.length} rows`),
    );
    const navBtns = el("div", "fh-badges");
    const prevBtn = el("button", "fh-btn", "← Prev");
    prevBtn.type = "button";
    prevBtn.disabled = page <= 1;
    prevBtn.addEventListener("click", () => {
      state.wbPage = page - 1;
      renderWorkbookTable();
    });
    const nextBtn = el("button", "fh-btn", "Next →");
    nextBtn.type = "button";
    nextBtn.disabled = page >= totalPages;
    nextBtn.addEventListener("click", () => {
      state.wbPage = page + 1;
      renderWorkbookTable();
    });
    navBtns.append(pill(`Page ${page}/${totalPages}`), prevBtn, nextBtn);
    pager.append(navBtns);

    tableHost.replaceChildren(
      makeTable(headers, pageRows, "No rows match your filter."),
      pager,
    );
  }

  search.addEventListener("input", () => {
    state.wbQuery = search.value;
    state.wbPage = 1;
    renderWorkbookTable();
  });

  renderWorkbookTable();
  frag.append(panel);
  return frag;
}

function renderHandbookTab(core) {
  const frag = document.createDocumentFragment();

  // Architecture Dependency Map
  const archPanel = el("section", "fh-panel");
  archPanel.append(
    el("h3", undefined, "System Architecture Dependency Map"),
    makeTable(
      ["Node / System", "Layer / Path", "Role / Purpose", "Depends On"],
      (core.architectureMap || []).map((n) => [
        n.title || n.name || n.module || n.id || "",
        n.layer || n.category || (Array.isArray(n.filePaths) ? n.filePaths.slice(0, 2).join(", ") : ""),
        n.role || n.responsibility || n.description || n.summary || "",
        Array.isArray(n.dependencies)
          ? n.dependencies.join(", ")
          : Array.isArray(n.dependsOn)
            ? n.dependsOn.join(", ")
            : n.dependsOn || "",
      ]),
    ),
  );
  frag.append(archPanel);

  // Daily Engineering Velocity
  const velPanel = el("section", "fh-panel");
  const velRows = [...(core.dailyVelocity || [])].reverse();
  velPanel.append(
    el("h3", undefined, "Daily Engineering Velocity"),
    makeTable(
      ["Date", "Errors Fixed", "Improvements", "Routes/Tools", "Commits", "Highlight Note"],
      velRows.map((v) => [
        v.date,
        v.errorsFixed,
        v.improvementsShipped,
        v.routesAndToolsAdded,
        v.commitsPushed,
        v.highlightNote,
      ]),
    ),
  );
  frag.append(velPanel);

  // Multi-AI Collaboration Protocol
  const proto = core.protocol;
  if (proto) {
    const pPanel = el("section", "fh-panel");
    pPanel.append(
      el("h3", undefined, proto.title || "Multi-AI Collaboration Protocol"),
      el("p", "fh-muted", proto.subtitle || ""),
    );
    if (Array.isArray(proto.accessPolicy)) {
      const ul = el("ul", "fh-list");
      for (const line of proto.accessPolicy) ul.append(el("li", undefined, line));
      pPanel.append(ul);
    }
    if (Array.isArray(proto.agentDuties)) {
      pPanel.append(
        makeTable(
          ["Duty", "Rule"],
          proto.agentDuties.map((d) => [d.step, d.detail]),
        ),
      );
    }
    frag.append(pPanel);
  }

  return frag;
}

function renderPinterestTab() {
  const frag = document.createDocumentFragment();

  if (!state.pinterest) {
    const loading = el("section", "fh-panel");
    loading.append(
      el("h3", undefined, "Pinterest Growth & Funnel Master Plan"),
    );
    if (state.pinterestError) {
      loading.append(el("p", "fh-muted", `Failed to load Pinterest Growth plan (${state.pinterestError}).`));
      const retry = el("button", "fh-btn fh-btn-primary", "Retry");
      retry.type = "button";
      retry.addEventListener("click", () => {
        state.pinterestError = null;
        render();
        void ensurePinterestLoaded();
      });
      loading.append(retry);
    } else {
      loading.append(el("p", "fh-muted", "Loading pinterest-growth.json…"));
      void ensurePinterestLoaded();
    }
    frag.append(loading);
    return frag;
  }

  const p = state.pinterest;
  const activeSec = state.pinterestSection || "all";
  const show = (sec) => activeSec === "all" || activeSec === sec;

  // Header, Section Filter Pills & Golden Rule
  const hero = el("section", "fh-panel");
  const head = el("div", "fh-panel-head");
  const hw = el("div");
  hw.append(
    el("h3", undefined, p.meta?.title || "Pinterest Growth & Funnel Master Plan"),
    el("p", "fh-card-text", p.meta?.subtitle || ""),
  );
  const badges = el("div", "fh-badges");
  badges.append(
    pill(`Updated ${p.meta?.updatedAt || "2026-12-24"}`, "emerald"),
    pill(p.meta?.status || "Active Master Plan", "brand"),
  );
  head.append(hw, badges);
  hero.append(head);

  if (p.meta?.productScope) {
    const scopeP = el("p", "fh-card-text");
    scopeP.append(el("strong", undefined, "Locked Product Scope: "), document.createTextNode(p.meta.productScope));
    hero.append(scopeP);
  }

  // Inner section switcher matching Blueprints tab style
  const secTabs = el("div", "fh-filter-pills");
  secTabs.setAttribute("role", "tablist");
  secTabs.setAttribute("aria-label", "Pinterest Playbook sections");
  const secDefs = [
    ["all", "Full Playbook"],
    ["strategy", "Strategy & Algorithm"],
    ["visuals", "3D Visual & Silent Video"],
    ["workflow", "Daily Ops & Buffer"],
    ["log", "Execution Log"],
    ["prompts", "AI Handoff Prompts"],
  ];
  for (const [id, label] of secDefs) {
    const btn = el("button", "fh-filter-pill" + (activeSec === id ? " active" : ""), label);
    btn.type = "button";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(activeSec === id));
    btn.addEventListener("click", () => {
      state.pinterestSection = id;
      render();
    });
    secTabs.append(btn);
  }
  hero.append(secTabs);

  if (p.goldenRule) {
    const gr = el("article", "fh-card");
    const grHead = el("div", "fh-card-head");
    grHead.append(
      el("h4", "fh-card-title", p.goldenRule.label || "Golden Rule"),
      pill("Core Conversion Principle", "amber"),
    );
    gr.append(
      grHead,
      el("p", "fh-card-text", `"${p.goldenRule.quote || ""}"`),
      el("p", "fh-muted", p.goldenRule.whyItMatters || ""),
    );
    hero.append(gr);
  }

  if (p.nonNegotiableRules?.length) {
    hero.append(
      el("h4", "fh-card-title", "Non-Negotiable Hard Rules (Mandatory for All AI Agents & Designers)"),
      makeTable(
        ["Rule", "Category", "Mandatory Enforcement"],
        p.nonNegotiableRules.map((r) => [r.rule, r.category, r.detail]),
      ),
    );
  }
  frag.append(hero);

  // STRATEGY & ALGORITHM
  if (show("strategy")) {
    if (p.baselineAudit) {
      const auditPanel = el("section", "fh-panel");
      auditPanel.append(
        el("h3", undefined, `Baseline Pinterest Audit (${p.baselineAudit.window || "Last 30 Days"})`),
        el("p", "fh-muted", p.baselineAudit.profile || ""),
        makeTable(
          ["Metric", "Value", "Strategic Takeaway"],
          (p.baselineAudit.metrics || []).map((m) => [m.label, m.value, m.note]),
        ),
      );
      if (p.baselineAudit.rootCauses?.length) {
        auditPanel.append(el("h4", "fh-card-title", "Root-Cause Diagnosis (Why 41.15k Views -> 6 Clicks)"));
        const ul = el("ul", "fh-list");
        for (const c of p.baselineAudit.rootCauses) ul.append(el("li", undefined, c));
        auditPanel.append(ul);
      }
      frag.append(auditPanel);
    }

    if (p.algorithmResearch2026?.length) {
      const algoPanel = el("section", "fh-panel");
      algoPanel.append(
        el("h3", undefined, "2026–2027 Pinterest Algorithm & Platform Research"),
        makeTable(
          ["Algorithm Signal", "Verified Finding", "Execution Rule for doitwithai.tools"],
          p.algorithmResearch2026.map((r) => [r.signal, r.finding, r.action]),
        ),
      );
      if (p.feedAuditAndSaasGuardrail) {
        algoPanel.append(el("h4", "fh-card-title", "Home Feed Audit & SaaS Anti-Clickbait Guardrail"));
        const ul = el("ul", "fh-list");
        for (const f of p.feedAuditAndSaasGuardrail.winningFeedFormats || []) ul.append(el("li", undefined, f));
        algoPanel.append(ul);
        const ruleP = el("p", "fh-card-text");
        ruleP.append(
          el("strong", undefined, "SaaS Funnel Guardrail: "),
          document.createTextNode(p.feedAuditAndSaasGuardrail.saasAntiClickbaitRule || ""),
        );
        algoPanel.append(ruleP);
      }
      frag.append(algoPanel);
    }

    if (p.audienceFunnels?.length) {
      const funnelPanel = el("section", "fh-panel");
      funnelPanel.append(
        el("h3", undefined, "4-Audience Segmented Pinterest Funnel"),
        makeTable(
          ["Audience Segment", "Share", "Primary Goal", "Winning Pin Angles", "Target Landing Pages"],
          p.audienceFunnels.map((a) => [
            `${a.segment} (${a.persona})`,
            a.share,
            a.goal,
            a.angles,
            a.destinations,
          ]),
        ),
      );
      frag.append(funnelPanel);
    }
  }

  // 3D VISUAL & SILENT VIDEO SYSTEM
  if (show("visuals") && p.visualSystem) {
    const vs = p.visualSystem;
    const visPanel = el("section", "fh-panel");
    visPanel.append(
      el("h3", undefined, "3D Native Pinterest Hook & Strictly Silent Video System"),
      el("p", "fh-card-text", vs.pivotSummary || ""),
    );

    if (vs.retiredStyles?.length) {
      visPanel.append(el("h4", "fh-card-title", "Retired Visual Styles (Do Not Reuse)"));
      const ul = el("ul", "fh-list");
      for (const s of vs.retiredStyles) ul.append(el("li", undefined, s));
      visPanel.append(ul);
    }

    if (vs.locked3DStyle?.length) {
      visPanel.append(el("h4", "fh-card-title", "Locked Static Style: 3D Native Pinterest Scroll-Stopping Hooks"));
      const ul = el("ul", "fh-list");
      for (const s of vs.locked3DStyle) ul.append(el("li", undefined, s));
      visPanel.append(ul);
    }

    if (vs.silentMicroMotionSpec?.length) {
      visPanel.append(el("h4", "fh-card-title", "Strictly Silent Micro-Motion Video Pin Spec (5–10s MP4, Zero Music)"));
      const ul = el("ul", "fh-list");
      for (const s of vs.silentMicroMotionSpec) ul.append(el("li", undefined, s));
      visPanel.append(ul);
    }

    if (vs.carouselSliderWorkflow?.length) {
      visPanel.append(el("h4", "fh-card-title", "4-Slide Carousel-Slider MP4 Workflow (Buffer 1-Asset Solution)"));
      const ul = el("ul", "fh-list");
      for (const s of vs.carouselSliderWorkflow) ul.append(el("li", undefined, s));
      visPanel.append(ul);
    }

    frag.append(visPanel);
  }

  // DAILY OPS, BOARDS & BUFFER AUTOMATION
  if (show("workflow")) {
    if (p.dailyRotation?.length) {
      const rotPanel = el("section", "fh-panel");
      rotPanel.append(
        el("h3", undefined, "Daily 4-Slot Sitewide Multi-Angle Rotation (PKT / UTC+5)"),
        el("p", "fh-muted", "4 fresh pins/day spaced 3–5 hours apart across 4 distinct URLs and 4 distinct boards (2 Static 3D + 2 Silent Video). Wait 7–14 days before pinning a fresh angle to the same URL."),
        makeTable(
          ["PKT Slot", "Strategic Focus", "Format", "Target Landing Pages", "Primary Boards"],
          p.dailyRotation.map((r) => [r.slot, r.focus, r.format, r.targets, r.boards]),
        ),
      );
      frag.append(rotPanel);
    }

    const opsPanel = el("section", "fh-panel");
    opsPanel.append(
      el("h3", undefined, "5 Keyword-Focused Boards, Buffer Automation & Production Guardrails"),
      makeTable(
        ["Board Name", "Segments", "Primary Keywords", "SEO Board Description"],
        (p.boards || []).map((b) => [b.name, b.segments, b.keywords, b.description]),
      ),
    );
    if (p.bufferAutomationNotes?.length) {
      opsPanel.append(el("h4", "fh-card-title", "Buffer Automation & Verified Platform Constraints"));
      const ul = el("ul", "fh-list");
      for (const n of p.bufferAutomationNotes) ul.append(el("li", undefined, n));
      opsPanel.append(ul);
    }
    if (p.productionGuardrails?.length) {
      opsPanel.append(el("h4", "fh-card-title", "Mandatory Pin Design, Copy & Multi-AI Standards"));
      const ul = el("ul", "fh-list");
      for (const g of p.productionGuardrails) ul.append(el("li", undefined, g));
      opsPanel.append(ul);
    }
    frag.append(opsPanel);
  }

  // EXECUTION LOG & FIELD LEARNINGS
  if (show("log") && p.executionLog?.length) {
    const logPanel = el("section", "fh-panel");
    logPanel.append(
      el("h3", undefined, "Live Execution Log & Verified Field Learnings (Dec 2026)"),
      makeTable(
        ["Batch / Milestone", "Status", "Format", "Pins Shipped / Scheduled", "Key Field Learning"],
        p.executionLog.map((item) => [item.batch, item.status, item.format, item.pins, item.learning]),
      ),
    );
    frag.append(logPanel);
  }

  // AI HANDOFF & STUDIO PRO PROMPT BLUEPRINTS
  if (show("prompts") && p.studioProPromptBlueprints?.length) {
    const promptPanel = el("section", "fh-panel");
    promptPanel.append(
      el("h3", undefined, "Multi-AI Handoff & Studio Pro Prompt Blueprints"),
      el("p", "fh-muted", "Copy-paste blueprints so any AI agent, designer, or Studio Pro user can reproduce our exact 3D Native Hook pins, strictly silent micro-motion videos, and 4-slide carousel MP4s without losing a single rule."),
    );
    for (const bp of p.studioProPromptBlueprints) {
      const card = el("article", "fh-card");
      const chead = el("div", "fh-card-head");
      chead.append(el("h4", "fh-card-title", bp.title), pill(bp.id, "violet"));
      card.append(chead, el("p", "fh-muted", bp.targetUse || ""));
      const det = el("details", "fh-details");
      det.open = true;
      det.append(el("summary", undefined, "Prompt Blueprint"));
      const dbody = el("div", "fh-details-body");
      dbody.append(el("p", "fh-card-text", bp.promptText || ""));
      const copyBtn = el("button", "fh-btn", "Copy Prompt");
      copyBtn.type = "button";
      copyBtn.addEventListener("click", () => {
        void navigator.clipboard?.writeText(bp.promptText || "");
        copyBtn.textContent = "Copied ✓";
        setTimeout(() => {
          copyBtn.textContent = "Copy Prompt";
        }, 1600);
      });
      dbody.append(copyBtn);
      det.append(dbody);
      card.append(det);
      promptPanel.append(card);
    }
    frag.append(promptPanel);
  }

  return frag;
}

function renderMarkdownBlocks(container, blocks) {
  for (const b of blocks || []) {
    if (b.type === "h3") {
      container.append(el("h4", "fh-card-title", b.text));
    } else if (b.type === "p") {
      container.append(el("p", "fh-card-text", b.text));
    } else if (b.type === "quote") {
      const q = el("article", "fh-card");
      q.append(el("p", "fh-card-text", b.text));
      container.append(q);
    } else if (b.type === "code") {
      container.append(el("pre", "fh-pre", b.text));
    } else if (b.type === "ul") {
      const ul = el("ul", "fh-list");
      for (const item of b.items || []) ul.append(el("li", undefined, item));
      container.append(ul);
    } else if (b.type === "table") {
      container.append(makeTable(b.headers || [], b.rows || []));
    }
  }
}

function renderContentGritTab() {
  const frag = document.createDocumentFragment();

  if (!state.contentgrit) {
    const loading = el("section", "fh-panel");
    loading.append(el("h3", undefined, "ContentGrit & V8 AI Agency OS"));
    if (state.contentgritError) {
      loading.append(el("p", "fh-muted", `Failed to load ContentGrit archive (${state.contentgritError}).`));
      const retry = el("button", "fh-btn fh-btn-primary", "Retry");
      retry.type = "button";
      retry.addEventListener("click", () => {
        state.contentgritError = null;
        render();
        void ensureContentGritLoaded();
      });
      loading.append(retry);
    } else {
      loading.append(el("p", "fh-muted", "Loading contentgrit.json…"));
      void ensureContentGritLoaded();
    }
    frag.append(loading);
    return frag;
  }

  const cg = state.contentgrit;
  const docs = cg.documents || [];
  const activeDoc = state.contentgritDoc || "overview";
  const query = (state.contentgritQuery || "").trim().toLowerCase();

  const hero = el("section", "fh-panel");
  const head = el("div", "fh-panel-head");
  const hw = el("div");
  hw.append(
    el("h3", undefined, cg.meta?.title || "ContentGrit & V8 AI Agency OS"),
    el("p", "fh-card-text", cg.meta?.subtitle || ""),
  );
  const badges = el("div", "fh-badges");
  badges.append(
    pill(`Synced ${cg.meta?.updatedAt || "2026-12-24"}`, "emerald"),
    pill(`${cg.meta?.totalDocs || docs.length} Full Docs • ${cg.meta?.totalSections || 58} Sections`, "brand"),
  );
  head.append(hw, badges);
  hero.append(head);

  if (cg.executiveCards?.length) {
    const kpiGrid = el("div", "fh-kpi-grid");
    for (const c of cg.executiveCards) {
      const card = el("div", "fh-kpi-card");
      card.append(
        el("div", "fh-kpi-label", c.label),
        el("div", "fh-kpi-value", c.value),
        el("div", "fh-kpi-note", c.sub),
      );
      kpiGrid.append(card);
    }
    hero.append(kpiGrid);
  }

  const pills = el("div", "fh-filter-pills");
  pills.setAttribute("role", "tablist");
  pills.setAttribute("aria-label", "ContentGrit Archive Documents");
  const docDefs = [
    ["overview", "Executive Overview"],
    ["v8-6-suite", "V8.6 Social Effort Suite (10)"],
    ...docs.map((d) => [d.id, d.shortLabel]),
    ["all", `All ${docs.length} Docs`],
  ];
  for (const [id, label] of docDefs) {
    const btn = el("button", "fh-filter-pill" + (activeDoc === id ? " active" : ""), label);
    btn.type = "button";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(activeDoc === id));
    btn.addEventListener("click", () => {
      state.contentgritDoc = id;
      render();
    });
    pills.append(btn);
  }
  hero.append(pills);

  const toolbar = el("div", "fh-toolbar");
  const input = el("input", "fh-input");
  input.type = "search";
  input.placeholder = `Search across all ${cg.meta?.totalSections || 144} sections (e.g. Grit Miner, S_process, LinkedIn CA, Substack, WASM C2PA, PCA, 301)…`;
  input.value = state.contentgritQuery || "";
  input.addEventListener("input", (e) => {
    state.contentgritQuery = e.target.value;
    if (state.contentgritQuery.trim() && state.contentgritDoc === "overview") {
      state.contentgritDoc = "all";
    }
    render();
    const nextInput = document.querySelector("#founder-hub-root input[type='search']");
    if (nextInput) {
      nextInput.focus();
      const len = nextInput.value.length;
      nextInput.setSelectionRange(len, len);
    }
  });
  const toggleBtn = el(
    "button",
    "fh-btn",
    state.contentgritExpandAll ? "Collapse All Sections" : "Expand All Sections",
  );
  toggleBtn.type = "button";
  toggleBtn.addEventListener("click", () => {
    state.contentgritExpandAll = !state.contentgritExpandAll;
    render();
  });
  toolbar.append(input, toggleBtn);
  hero.append(toolbar);
  frag.append(hero);

  if (activeDoc === "overview" && !query && cg.quickSummary) {
    const qs = cg.quickSummary;
    const sumPanel = el("section", "fh-panel");
    sumPanel.append(
      el("h3", undefined, "Locked ContentGrit Strategy & Architecture Summary"),
      el("p", "fh-card-text", `Positioning: ${qs.positioning || ""}`),
      el("p", "fh-muted", `Acquisition Front Doors: ${qs.frontDoors || ""}`),
      el("h4", "fh-card-title", "Phased Launch Roadmap (V1 -> V3)"),
      makeTable(["Phase", "Locked Scope & Deliverables"], qs.phasedRoadmap || []),
      el("h4", "fh-card-title", "Working Natural-Cost 3-Tier Subscription Matrix"),
      makeTable(["Tier", "Target Price", "Included Capabilities & Cost Guardrails"], qs.pricingMatrix || []),
      el("h4", "fh-card-title", "Non-Negotiable 301 Domain Migration Guardrails"),
    );
    const ul = el("ul", "fh-list");
    for (const g of qs.migrationGuardrails || []) ul.append(el("li", undefined, g));
    sumPanel.append(ul);

    sumPanel.append(
      el("h4", "fh-card-title", `All ${docs.length} Source Specifications Included in This Archive (Select Any Tab Above to Read in Full)`),
      makeTable(
        ["Document", "Category", "Sections", "Size", "Source Path"],
        docs.map((d) => [d.title, d.category, String(d.sectionCount), `${d.sizeKb} KB`, d.sourcePath]),
      ),
    );
    frag.append(sumPanel);
    return frag;
  }

  const targetDocs =
    activeDoc === "all" || query
      ? docs
      : activeDoc === "v8-6-suite"
        ? docs.filter((d) => String(d.id || "").startsWith("v8-6-"))
        : docs.filter((d) => d.id === activeDoc);
  let matchedTotal = 0;
  let pendingCount = 0;

  for (const doc of targetDocs) {
    const parsed = state.contentgritDocsCache[doc.id];
    if (!parsed) {
      const panel = el("section", "fh-panel");
      panel.append(el("h3", undefined, doc.title));
      if (state.contentgritDocsError[doc.id]) {
        panel.append(el("p", "fh-muted", `Failed to load ${doc.file} (${state.contentgritDocsError[doc.id]}).`));
        const retry = el("button", "fh-btn fh-btn-primary", "Retry");
        retry.type = "button";
        retry.addEventListener("click", () => {
          delete state.contentgritDocsError[doc.id];
          ensureContentGritDocLoaded(doc);
          render();
        });
        panel.append(retry);
      } else {
        pendingCount += 1;
        panel.append(el("p", "fh-muted", `Loading ${doc.sourcePath} (${doc.sizeKb} KB)…`));
        ensureContentGritDocLoaded(doc);
      }
      frag.append(panel);
      continue;
    }

    const matchedSections = (parsed.sections || []).filter((sec) => {
      if (!query) return true;
      return `${doc.title} ${sec.raw}`.toLowerCase().includes(query);
    });
    if (query && matchedSections.length === 0) continue;
    matchedTotal += matchedSections.length;

    const panel = el("section", "fh-panel");
    const phead = el("div", "fh-panel-head");
    const pw = el("div");
    pw.append(
      el("h3", undefined, doc.title),
      el("p", "fh-muted", `${doc.sourcePath} • ${doc.sizeKb} KB • ${parsed.sections.length} sections`),
      el("p", "fh-card-text", doc.summary || ""),
    );
    const pbadges = el("div", "fh-badges");
    pbadges.append(pill(doc.category, "brand"), pill(`${matchedSections.length} shown`, "emerald"));
    phead.append(pw, pbadges);
    panel.append(phead);

    if (!query && parsed.introBlocks?.length) {
      const introCard = el("article", "fh-card");
      renderMarkdownBlocks(introCard, parsed.introBlocks);
      panel.append(introCard);
    }

    const stack = el("div", "fh-cards-stack");
    for (let idx = 0; idx < matchedSections.length; idx++) {
      const sec = matchedSections[idx];
      const det = el("details", "fh-details");
      det.open = Boolean(state.contentgritExpandAll || query || (activeDoc !== "all" && idx < 2));
      det.append(el("summary", undefined, sec.heading));
      const dbody = el("div", "fh-details-body");
      renderMarkdownBlocks(dbody, sec.blocks);

      const copyBtn = el("button", "fh-btn", "Copy Section");
      copyBtn.type = "button";
      copyBtn.addEventListener("click", () => {
        void navigator.clipboard?.writeText(sec.raw || "");
        copyBtn.textContent = "Copied ✓";
        setTimeout(() => {
          copyBtn.textContent = "Copy Section";
        }, 1600);
      });
      dbody.append(copyBtn);
      det.append(dbody);
      stack.append(det);
    }
    panel.append(stack);
    frag.append(panel);
  }

  if (query && matchedTotal === 0 && pendingCount === 0) {
    const empty = el("section", "fh-panel");
    empty.append(
      el("h3", undefined, "No matching sections"),
      el("p", "fh-muted", `No ContentGrit or V8 AI Agency OS sections matched "${state.contentgritQuery}".`),
    );
    frag.append(empty);
  }

  return frag;
}

function render() {
  const root = document.getElementById(ROOT_ID);
  if (!root) return;

  if (!state.core) {
    const loading = el("section", "fh-panel");
    loading.append(
      el("h3", undefined, "Founder Hub"),
      el("p", "fh-muted", "Loading Founder Hub archive (/founder-hub/core.json)…"),
    );
    root.replaceChildren(loading);
    return;
  }

  const shell = el("div", "fh-shell");
  const tabs = el("div", "fh-subtabs");
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "Founder Hub sections");

  const defs = [
    ["overview", "Overview & Dec 2026 Timeline"],
    ["flashbacks", "Flashbacks & Memories"],
    ["blueprints", "Blueprints & Ecosystem"],
    ["contentgrit", "ContentGrit & AI Agency OS"],
    ["pinterest", "Pinterest Growth & Funnel"],
    ["workbooks", "SEO & Keyword Workbooks"],
    ["handbook", "Architecture & Handbook"],
  ];

  for (const [id, label] of defs) {
    const btn = el("button", "fh-subtab", label);
    btn.type = "button";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(state.activeSubtab === id));
    btn.addEventListener("click", () => {
      state.activeSubtab = id;
      render();
    });
    tabs.append(btn);
  }
  shell.append(tabs);

  if (state.activeSubtab === "overview") shell.append(renderOverviewTab(state.core));
  else if (state.activeSubtab === "flashbacks") shell.append(renderFlashbacksTab(state.core));
  else if (state.activeSubtab === "blueprints") shell.append(renderBlueprintsTab(state.core));
  else if (state.activeSubtab === "contentgrit") shell.append(renderContentGritTab());
  else if (state.activeSubtab === "pinterest") shell.append(renderPinterestTab());
  else if (state.activeSubtab === "workbooks") shell.append(renderWorkbooksTab());
  else shell.append(renderHandbookTab(state.core));

  root.replaceChildren(shell);
}

window.addEventListener("studio-admin:view", (event) => {
  if (event?.detail?.view === "founder-hub") {
    render();
    void ensureCoreLoaded();
  }
});

if (location.hash === "#founder-hub") {
  render();
  void ensureCoreLoaded();
}
