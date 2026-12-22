/**
 * 1-Command "25-Tool Offline AI SEO Starter Pack" .ZIP Packager
 *
 * Usage:
 *   npm run build:starter-pack
 *   (or: node scripts/build-starter-pack-zip.mjs)
 *
 * Output:
 *   dist/<BRAND_CONFIG.packSlug>-v<BRAND_CONFIG.version>.zip
 *
 * Fidelity Guarantee:
 * - Bundles the REAL production interactive client component from app/tools/<slug>/page.tsx
 *   for every single one of the 25 tools (100% exact inputs, presets, calculators, outputs,
 *   and exports preserved).
 * - Strips ONLY outer website chrome (navbar, footer, auth banners, related tools, long SEO
 *   landing copy & FAQs).
 * - Routes all AI endpoints through local browser BYOK (Gemini, OpenAI, Groq, OpenRouter)
 *   saved in localStorage — zero broken relative /api/* calls on file://.
 */
import esbuild from "esbuild";
import JSZip from "jszip";
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

// ============================================================================
// 1-EDIT REBRAND CONFIG (Swap URLs/names here to rebrand e.g. for contentgrit.com)
// ============================================================================
const BRAND_CONFIG = {
  packName: "25 Offline AI SEO & GEO Tools Starter Pack",
  packSlug: "offline-ai-seo-starter-pack-25",
  version: "1.0",
  author: "Sufian Mustafa",
  toolsLibraryUrl: "https://doitwithai.tools/tools",
  studioUrl: "https://doitwithai.tools/studio",
};

// ============================================================================
// EXACT 25-TOOL ROSTER & 7-FOLDER STRUCTURE
// ============================================================================
const PACK_CATEGORIES = [
  {
    folder: "01-ai-search-geo-eeat",
    label: "AI Search, GEO & E-E-A-T",
    shortLabel: "GEO & E-E-A-T",
    tools: [
      {
        slug: "ai-citation-readiness-checker",
        name: "AI Citation Readiness Checker",
        mode: "byok",
        summary: "Audit draft text or HTML for AI Overviews, answer capsules, authorship & sourcing.",
        offlineNote: "Paste HTML / Article Review + BYOK AI review work 100% offline; live URL fetch requires Paste HTML due to browser CORS.",
      },
      {
        slug: "llms-txt-generator",
        name: "llms.txt Generator",
        mode: "instant",
        summary: "Build, validate & download a spec-compliant /llms.txt Markdown index.",
        offlineNote: "100% offline manual & Markdown builder; sitemap URL import uses Paste/Manual mode offline.",
      },
      {
        slug: "eeat-content-auditor",
        name: "E-E-A-T Content Auditor",
        mode: "byok",
        summary: "Audit 20 observable authorship, methodology, schema & trust policy signals.",
        offlineNote: "Pasted HTML audit runs 100% offline; live URL fetch falls back to Pasted HTML offline.",
      },
      {
        slug: "information-gain-auditor",
        name: "Information Gain Auditor",
        mode: "byok",
        summary: "Measure unique data, entities, exhibits & first-hand proof vs generic consensus.",
        offlineNote: "Pasted HTML / Draft audit runs 100% offline; live URL fetch falls back to Pasted HTML offline.",
      },
      {
        slug: "entity-sameas-finder",
        name: "Entity & sameAs Finder",
        mode: "byok",
        summary: "Build verified Person & Organization sameAs JSON-LD for Knowledge Graphs.",
        offlineNote: "100% client-side offline entity & JSON-LD builder.",
      },
    ],
  },
  {
    folder: "02-keyword-and-planning",
    label: "Keyword Research & Content Planning",
    shortLabel: "Keywords & Planning",
    tools: [
      {
        slug: "keyword-clustering-tool",
        name: "Keyword Clustering Tool",
        mode: "byok",
        summary: "Group 2–80 keywords into semantic topic clusters with intent & funnel stages.",
        offlineNote: "Local BYOK AI (Gemini / Groq / OpenAI / OpenRouter) with CSV export.",
      },
      {
        slug: "topical-map-generator",
        name: "Topical Map Generator",
        mode: "byok",
        summary: "Generate complete pillar-and-spoke topical authority maps with internal link notes.",
        offlineNote: "Local BYOK AI (Gemini / Groq / OpenAI / OpenRouter) with full export.",
      },
      {
        slug: "seo-content-brief-generator",
        name: "SEO Content Brief Generator",
        mode: "byok",
        summary: "Build comprehensive SEO & GEO content briefs with outlines, FAQs & E-E-A-T checklists.",
        offlineNote: "Works both with Instant no-API template AND local BYOK AI.",
      },
      {
        slug: "gsc-striking-distance-finder",
        name: "GSC Striking Distance Finder",
        mode: "instant",
        summary: "Drop in Search Console CSVs to surface high-ROI page-2 / low-CTR opportunities.",
        offlineNote: "100% offline deterministic CSV analyzer.",
      },
    ],
  },
  {
    folder: "03-on-page-seo",
    label: "On-Page SEO & Snippet Optimization",
    shortLabel: "On-Page SEO",
    tools: [
      {
        slug: "on-page-ai-seo-analyzer",
        name: "On-Page AI SEO Analyzer",
        mode: "byok",
        summary: "Run an 8-pillar HTML audit with side-by-side AI Improve suggestions & review.",
        offlineNote: "Paste HTML runs 100% locally in-browser; AI Improve & Review use local BYOK.",
      },
      {
        slug: "heading-structure-analyzer",
        name: "Heading Structure Analyzer",
        mode: "instant",
        summary: "Inspect H1–H6 outline hierarchy, skipped levels & semantic structure.",
        offlineNote: "Paste HTML / Markdown runs 100% offline.",
      },
      {
        slug: "internal-link-opportunity-finder",
        name: "Internal Link Opportunity Finder",
        mode: "byok",
        summary: "Discover contextual anchor-text internal link placements across your pages.",
        offlineNote: "Paste article text + destination URLs for offline matching + local BYOK AI review.",
      },
      {
        slug: "featured-snippet-optimizer",
        name: "Featured Snippet Optimizer",
        mode: "byok",
        summary: "Craft 45–58 word definitions, ordered steps & comparison tables for Position 0.",
        offlineNote: "Works offline with deterministic formatter AND local BYOK AI enhancement.",
      },
    ],
  },
  {
    folder: "04-technical-and-schema",
    label: "Technical SEO & Schema Markup",
    shortLabel: "Technical & Schema",
    tools: [
      {
        slug: "schema-markup-generator",
        name: "Schema Markup Generator",
        mode: "instant",
        summary: "Generate clean, valid JSON-LD for Article, FAQ, Product, HowTo, Organization & more.",
        offlineNote: "100% offline instant generator.",
      },
      {
        slug: "structured-data-validator",
        name: "Structured Data Validator",
        mode: "instant",
        summary: "Validate JSON-LD syntax, required properties & Schema.org compliance offline.",
        offlineNote: "Paste JSON-LD or HTML runs 100% locally in-browser.",
      },
      {
        slug: "robots-txt-generator",
        name: "Robots.txt Generator",
        mode: "instant",
        summary: "Configure Googlebot, GPTBot, OAI-SearchBot, ClaudeBot & PerplexityBot rules.",
        offlineNote: "100% offline rule builder & tester.",
      },
      {
        slug: "redirect-rule-generator",
        name: "Redirect Rule Generator",
        mode: "instant",
        summary: "Generate production-ready 301/302 rules for Apache, Nginx, Cloudflare & Vercel.",
        offlineNote: "100% offline instant generator.",
      },
    ],
  },
  {
    folder: "05-off-page-and-pr",
    label: "Off-Page SEO & Digital PR",
    shortLabel: "Off-Page & PR",
    tools: [
      {
        slug: "competitor-backlink-gap-analyzer",
        name: "Competitor Backlink Gap Analyzer",
        mode: "byok",
        summary: "Compare exported referring-domain CSVs to uncover high-authority link gaps.",
        offlineNote: "100% client-side offline CSV comparison & outreach prioritization.",
      },
      {
        slug: "broken-link-opportunity-finder",
        name: "Broken Link Opportunity Finder",
        mode: "byok",
        summary: "Organize broken-link prospects, replacement pitches & outreach templates.",
        offlineNote: "Paste/CSV workflow runs offline; live remote HTTP status checking requires Paste/CSV due to browser CORS.",
      },
      {
        slug: "journalist-pitch-builder",
        name: "Journalist Pitch Builder",
        mode: "byok",
        summary: "Craft 3 quotable HARO / Qwoted / Featured expert pitch angles in seconds.",
        offlineNote: "Works offline with deterministic builder AND local BYOK AI angles.",
      },
    ],
  },
  {
    folder: "06-local-seo",
    label: "Local SEO & Reviews",
    shortLabel: "Local SEO",
    tools: [
      {
        slug: "local-business-schema-generator",
        name: "Local Business Schema Generator",
        mode: "instant",
        summary: "Build rich LocalBusiness JSON-LD with hours, geo coordinates & service areas.",
        offlineNote: "100% offline instant generator.",
      },
      {
        slug: "google-review-link-generator",
        name: "Google Review Link Generator",
        mode: "instant",
        summary: "Create direct Google review shortlinks, QR codes & customer ask templates.",
        offlineNote: "100% offline instant generator.",
      },
    ],
  },
  {
    folder: "07-content-repurposing",
    label: "Content Repurposing & Markdown",
    shortLabel: "Repurposing",
    tools: [
      {
        slug: "article-to-markdown",
        name: "Article to Markdown (.MD)",
        mode: "instant",
        summary: "Convert pasted HTML/text into clean GFM Markdown with YAML frontmatter.",
        offlineNote: "Paste HTML / Paste Text runs 100% offline in-browser.",
      },
      {
        slug: "blog-to-linkedin-carousel",
        name: "Blog to LinkedIn Carousel",
        mode: "byok",
        summary: "Turn any article draft into a multi-slide LinkedIn carousel deck.",
        offlineNote: "Paste HTML/Text + local BYOK AI (with instant deterministic fallback).",
      },
      {
        slug: "blog-to-newsletter",
        name: "Blog to Newsletter",
        mode: "byok",
        summary: "Convert blog posts into scannable B2B email newsletters with subject lines.",
        offlineNote: "Paste HTML/Text + local BYOK AI (with instant deterministic fallback).",
      },
    ],
  },
];

const root = process.cwd();
const toolsDir = path.join(root, "app", "tools");
const shimsDir = path.join(root, "scripts", "portable-shims");
const tmpDir = path.join(root, ".starter-pack-build");
const distDir = path.join(root, "dist");

const rel = (p) => p.replace(/\\/g, "/");
const escapeHtml = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function buildLauncherHubHtml() {
  const allTools = PACK_CATEGORIES.flatMap((c) =>
    c.tools.map((t) => ({ ...t, folder: c.folder, categoryLabel: c.label, shortLabel: c.shortLabel })),
  );
  const instantCount = allTools.filter((t) => t.mode === "instant").length;
  const byokCount = allTools.filter((t) => t.mode === "byok").length;

  const sectionsHtml = PACK_CATEGORIES.map(
    (cat, idx) => `
    <section class="cat-section" data-cat="${cat.folder}">
      <div class="cat-head">
        <div>
          <span class="cat-num">0${idx + 1}</span>
          <h2>${escapeHtml(cat.label)}</h2>
        </div>
        <span class="cat-count">${cat.tools.length} tools</span>
      </div>
      <div class="grid">
        ${cat.tools
          .map(
            (t) => `
          <a class="card" href="tools/${cat.folder}/${t.slug}.html" data-mode="${t.mode}" data-search="${escapeHtml(
            `${t.name} ${t.slug} ${t.summary} ${cat.label} ${t.mode}`.toLowerCase(),
          )}">
            <div class="card-top">
              <span class="badge ${t.mode === "instant" ? "badge-instant" : "badge-byok"}">${
                t.mode === "instant" ? "Instant · Zero-API" : "BYOK AI"
              }</span>
              <span class="open-arrow">Open →</span>
            </div>
            <h3>${escapeHtml(t.name)}</h3>
            <p>${escapeHtml(t.summary)}</p>
          </a>`,
          )
          .join("")}
      </div>
    </section>`,
  ).join("\n");

  return `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(BRAND_CONFIG.packName)} (v${escapeHtml(BRAND_CONFIG.version)})</title>
<style>
  :root { color-scheme: dark; --bg: #080d18; --panel: #0f172a; --card: #111b30; --border: rgba(148,163,184,.16); --text: #f1f5f9; --muted: #94a3b8; --accent: #6366f1; --emerald: #10b981; --sky: #38bdf8; }
  * { box-sizing: border-box; }
  body { margin: 0; background: radial-gradient(circle at top right, rgba(99,102,241,.16), transparent 42%), var(--bg); color: var(--text); font-family: Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif; line-height: 1.5; }
  .wrap { max-width: 1180px; margin: 0 auto; padding: 28px 20px 64px; }
  .hero { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 20px; padding: 28px; border-radius: 20px; border: 1px solid var(--border); background: linear-gradient(145deg, rgba(15,23,42,.95), rgba(17,27,48,.85)); }
  .eyebrow { display: inline-flex; align-items: center; gap: 8px; font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #a5b4fc; background: rgba(99,102,241,.14); border: 1px solid rgba(99,102,241,.3); padding: 4px 10px; border-radius: 999px; }
  h1 { margin: 12px 0 6px; font-size: clamp(22px, 3vw, 32px); letter-spacing: -0.02em; line-height: 1.15; }
  .sub { margin: 0; color: var(--muted); max-width: 660px; font-size: 14px; }
  .hero-actions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
  .btn { cursor: pointer; border-radius: 10px; padding: 10px 16px; font-size: 13px; font-weight: 600; border: 1px solid var(--border); background: rgba(255,255,255,.04); color: var(--text); text-decoration: none; display: inline-flex; align-items: center; gap: 8px; transition: .15s ease; }
  .btn:hover { background: rgba(255,255,255,.09); border-color: rgba(255,255,255,.25); }
  .btn-primary { background: var(--accent); border-color: transparent; color: #fff; }
  .btn-primary:hover { background: #4f46e5; }
  .btn-ok { background: rgba(16,185,129,.14); border-color: rgba(16,185,129,.35); color: #6ee7b7; }
  .toolbar { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; margin: 22px 0 26px; }
  .search { flex: 1 1 280px; max-width: 420px; background: var(--panel); border: 1px solid var(--border); color: var(--text); border-radius: 10px; padding: 10px 14px; font-size: 13px; outline: none; }
  .search:focus { border-color: var(--accent); }
  .pills { display: flex; flex-wrap: wrap; gap: 8px; }
  .pill { cursor: pointer; border-radius: 999px; border: 1px solid var(--border); background: var(--panel); color: var(--muted); padding: 7px 14px; font-size: 12px; font-weight: 600; transition: .15s; }
  .pill.active { background: rgba(99,102,241,.18); border-color: rgba(99,102,241,.5); color: #fff; }
  .cat-section { margin-top: 28px; }
  .cat-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; border-bottom: 1px solid var(--border); padding-bottom: 8px; }
  .cat-head > div { display: flex; align-items: center; gap: 10px; }
  .cat-num { font-family: ui-monospace, SFMono-Regular, monospace; font-size: 11px; font-weight: 700; color: #818cf8; background: rgba(99,102,241,.14); padding: 2px 7px; border-radius: 6px; }
  .cat-head h2 { margin: 0; font-size: 16px; font-weight: 700; }
  .cat-count { font-size: 12px; color: var(--muted); }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(265px, 1fr)); gap: 12px; }
  .card { display: flex; flex-direction: column; text-decoration: none; color: inherit; border-radius: 14px; border: 1px solid var(--border); background: var(--card); padding: 16px; transition: transform .15s ease, border-color .15s ease, background .15s ease; }
  .card:hover { transform: translateY(-2px); border-color: rgba(99,102,241,.55); background: #15213a; }
  .card-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
  .badge { font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 999px; border: 1px solid; }
  .badge-instant { color: #6ee7b7; background: rgba(16,185,129,.12); border-color: rgba(16,185,129,.28); }
  .badge-byok { color: #7dd3fc; background: rgba(56,189,248,.12); border-color: rgba(56,189,248,.28); }
  .open-arrow { font-size: 11px; color: var(--muted); font-weight: 600; }
  .card:hover .open-arrow { color: #a5b4fc; }
  .card h3 { margin: 0 0 6px; font-size: 14px; font-weight: 700; color: #fff; }
  .card p { margin: 0; font-size: 12.5px; color: var(--muted); }
  footer { margin-top: 48px; padding-top: 20px; border-top: 1px solid var(--border); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; font-size: 12px; color: var(--muted); }
  footer a { color: #a5b4fc; text-decoration: none; }
  footer a:hover { text-decoration: underline; }
  .modal-bg { position: fixed; inset: 0; background: rgba(2,6,23,.78); backdrop-filter: blur(4px); display: none; align-items: center; justify-content: center; padding: 16px; z-index: 90; }
  .modal-bg.open { display: flex; }
  .modal { width: 100%; max-width: 500px; border-radius: 18px; border: 1px solid var(--border); background: #0e1422; padding: 22px; box-shadow: 0 24px 60px rgba(0,0,0,.55); }
  .modal h3 { margin: 0 0 4px; font-size: 16px; }
  .modal p { margin: 0 0 14px; font-size: 12px; color: var(--muted); }
  .field { margin-bottom: 12px; }
  .field label { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: var(--muted); margin-bottom: 6px; }
  .field input, .field select { width: 100%; background: rgba(0,0,0,.35); border: 1px solid var(--border); border-radius: 9px; padding: 9px 11px; color: #fff; font-size: 13px; }
  .modal-foot { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
  .hidden { display: none !important; }
</style>
</head>
<body>
  <div class="wrap">
    <div class="hero">
      <div>
        <span class="eyebrow">Offline Desktop Suite · v${escapeHtml(BRAND_CONFIG.version)} · 25 Tools</span>
        <h1>${escapeHtml(BRAND_CONFIG.packName)}</h1>
        <p class="sub">Double-click any tool below to run it directly in your browser — zero subscriptions, zero logins, 100% local privacy. ${instantCount} tools run instantly with zero API keys, and ${byokCount} AI tools connect directly to your own Gemini, Groq, OpenAI, or OpenRouter key.</p>
      </div>
      <div class="hero-actions">
        <button id="byokBtn" class="btn btn-primary" type="button">🔑 Set API Key (BYOK)</button>
        <a class="btn" href="${escapeHtml(BRAND_CONFIG.studioUrl)}" target="_blank" rel="noreferrer">Open Full Cloud Studio ↗</a>
      </div>
    </div>

    <div class="toolbar">
      <input id="searchInput" class="search" type="search" placeholder="Search all 25 tools (e.g. schema, clustering, llms.txt, brief)…" />
      <div class="pills">
        <button class="pill active" data-filter="all" type="button">All 25</button>
        <button class="pill" data-filter="instant" type="button">Instant · Zero-API (${instantCount})</button>
        <button class="pill" data-filter="byok" type="button">BYOK AI (${byokCount})</button>
      </div>
    </div>

    ${sectionsHtml}

    <footer>
      <div>Created by <strong>${escapeHtml(BRAND_CONFIG.author)}</strong> · ${escapeHtml(BRAND_CONFIG.packName)} v${escapeHtml(BRAND_CONFIG.version)}</div>
      <div>
        <a href="${escapeHtml(BRAND_CONFIG.toolsLibraryUrl)}" target="_blank" rel="noreferrer">Full Online Tools Library</a>
        &nbsp;·&nbsp;
        <a href="${escapeHtml(BRAND_CONFIG.studioUrl)}" target="_blank" rel="noreferrer">AI SEO Studio</a>
      </div>
    </footer>
  </div>

  <div id="byokModal" class="modal-bg">
    <div class="modal">
      <h3>Local AI API Keys (BYOK)</h3>
      <p>Saved privately in your browser's localStorage. Every AI tool in this pack reads your active key automatically.</p>
      <div class="field">
        <label for="provSel">Provider</label>
        <select id="provSel">
          <option value="gemini">Google Gemini (Free tier · Recommended)</option>
          <option value="groq">Groq (Free tier · Ultra fast)</option>
          <option value="openai">OpenAI (gpt-4o-mini)</option>
          <option value="openrouter">OpenRouter (100+ models)</option>
        </select>
      </div>
      <div class="field">
        <label for="keyInp">API Key</label>
        <input id="keyInp" type="password" placeholder="Paste your API key..." autocomplete="off" />
      </div>
      <div class="field">
        <label for="modInp">Model ID</label>
        <input id="modInp" type="text" />
      </div>
      <div class="modal-foot">
        <button id="closeModal" class="btn" type="button">Close</button>
        <button id="saveKeyBtn" class="btn btn-primary" type="button">Save Key</button>
      </div>
    </div>
  </div>

<script>
(function(){
  const KEY = "doitwithai_starter_pack_byok_v1";
  const DEFAULTS = { gemini: "gemini-2.5-flash", groq: "llama-3.3-70b-versatile", openai: "gpt-4o-mini", openrouter: "google/gemini-2.5-flash" };
  function load(){
    try { const r = JSON.parse(localStorage.getItem(KEY) || "{}"); return { provider: r.provider || "gemini", apiKeys: Object.assign({gemini:"",groq:"",openai:"",openrouter:""}, r.apiKeys), models: Object.assign({}, DEFAULTS, r.models) }; }
    catch { return { provider: "gemini", apiKeys: {gemini:"",groq:"",openai:"",openrouter:""}, models: Object.assign({}, DEFAULTS) }; }
  }
  const byokBtn = document.getElementById("byokBtn");
  const modal = document.getElementById("byokModal");
  const provSel = document.getElementById("provSel");
  const keyInp = document.getElementById("keyInp");
  const modInp = document.getElementById("modInp");
  let state = load();

  function refreshBtn(){
    const k = (state.apiKeys[state.provider] || "").trim();
    if (k.length >= 10) { byokBtn.className = "btn btn-ok"; byokBtn.textContent = "✓ API Key Ready (" + state.provider.toUpperCase() + ")"; }
    else { byokBtn.className = "btn btn-primary"; byokBtn.textContent = "🔑 Set API Key (BYOK)"; }
  }
  function syncInputs(){
    provSel.value = state.provider;
    keyInp.value = state.apiKeys[state.provider] || "";
    modInp.value = state.models[state.provider] || DEFAULTS[state.provider];
  }
  refreshBtn();
  byokBtn.onclick = () => { state = load(); syncInputs(); modal.classList.add("open"); };
  document.getElementById("closeModal").onclick = () => modal.classList.remove("open");
  modal.onclick = (e) => { if (e.target === modal) modal.classList.remove("open"); };
  provSel.onchange = () => { state.provider = provSel.value; syncInputs(); };
  document.getElementById("saveKeyBtn").onclick = () => {
    state.apiKeys[state.provider] = keyInp.value.trim();
    state.models[state.provider] = modInp.value.trim() || DEFAULTS[state.provider];
    localStorage.setItem(KEY, JSON.stringify(state));
    refreshBtn();
    modal.classList.remove("open");
  };

  let activeFilter = "all";
  const searchInput = document.getElementById("searchInput");
  const cards = Array.from(document.querySelectorAll(".card"));
  const sections = Array.from(document.querySelectorAll(".cat-section"));
  function applyFilters(){
    const q = searchInput.value.trim().toLowerCase();
    cards.forEach((c) => {
      const mOk = activeFilter === "all" || c.dataset.mode === activeFilter;
      const qOk = !q || (c.dataset.search || "").includes(q);
      c.classList.toggle("hidden", !(mOk && qOk));
    });
    sections.forEach((s) => {
      const vis = s.querySelectorAll(".card:not(.hidden)").length;
      s.classList.toggle("hidden", vis === 0);
    });
  }
  searchInput.addEventListener("input", applyFilters);
  document.querySelectorAll(".pill").forEach((p) => {
    p.onclick = () => {
      document.querySelectorAll(".pill").forEach((x) => x.classList.remove("active"));
      p.classList.add("active");
      activeFilter = p.dataset.filter;
      applyFilters();
    };
  });
})();
</script>
</body>
</html>`;
}

function buildReadmeTxt() {
  const allTools = PACK_CATEGORIES.flatMap((c) => c.tools);
  const instantCount = allTools.filter((t) => t.mode === "instant").length;
  const byokCount = allTools.filter((t) => t.mode === "byok").length;
  return `${BRAND_CONFIG.packName} (v${BRAND_CONFIG.version})
Created by ${BRAND_CONFIG.author}
================================================================================

HOW TO START IN 10 SECONDS
--------------------------
1. Unzip this folder anywhere on your computer (Desktop, Documents, etc.).
2. Double-click "index.html" to open the 25-Tool Offline Launcher Hub in Chrome,
   Edge, Brave, Firefox, or Safari.
3. Click any tool card — or open any individual .html file directly inside the
   "tools/" folder.

INSTANT (ZERO-API) VS. BYOK AI TOOLS
------------------------------------
- ${instantCount} Instant / Zero-API Tools: Work 100% offline with zero API keys and zero
  internet connection (Schema, Robots.txt, Redirect Rules, GSC Striking Distance,
  llms.txt, Heading Analyzer, Structured Data Validator, Local Schema, Google
  Review Link, Article to Markdown).
- ${byokCount} BYOK AI Tools: Click "Set API Key (BYOK)" in the top-right corner of the
  Hub or any tool and paste your own API key from:
    * Google Gemini (Free Tier): https://aistudio.google.com/app/apikey
    * Groq (Free Tier):          https://console.groq.com/keys
    * OpenAI:                    https://platform.openai.com/api-keys
    * OpenRouter:                https://openrouter.ai/keys
  Your API key is stored ONLY in your browser's localStorage and sent directly
  from your browser to your chosen AI provider.

NOTE ON LIVE URL FETCHING OFFLINE (BROWSER CORS)
------------------------------------------------
Modern browsers block local file:// pages from fetching external websites due to
CORS security rules. For audit/conversion tools (On-Page Analyzer, E-E-A-T,
Information Gain, Citation Readiness, Heading Analyzer, Article to Markdown,
Broken Link Opportunity Finder), every tool opens directly on its offline
"Paste HTML" or "Paste Text" tab so you can run full audits 100% offline.

EXPLORE MORE
------------
- Full Online Tools Library: ${BRAND_CONFIG.toolsLibraryUrl}
- Full Cloud AI SEO Studio:  ${BRAND_CONFIG.studioUrl}
`;
}

function buildLicenseTxt() {
  return `SINGLE-USER COMMERCIAL LICENSE
==============================
Product: ${BRAND_CONFIG.packName} (v${BRAND_CONFIG.version})
Author:  ${BRAND_CONFIG.author}

YOU MAY:
- Use all 25 offline HTML tools for unlimited personal and client SEO projects.
- Keep backup copies on your own personal devices.

YOU MAY NOT:
- Resell, redistribute, sublicense, or publish the bundled HTML files or ZIP
  archive as your own digital product, freebie, or public mirror.

For team licenses or the full cloud workspace, visit:
${BRAND_CONFIG.studioUrl}
`;
}

async function main() {
  const startedAt = Date.now();
  fs.mkdirSync(distDir, { recursive: true });
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.mkdirSync(tmpDir, { recursive: true });

  console.log(`\n[starter-pack] Building ${BRAND_CONFIG.packName} v${BRAND_CONFIG.version}...`);
  console.log("[starter-pack] Step 1/3: Compiling Tailwind CSS once...");
  const twOut = path.join(tmpDir, "tailwind.css");
  execSync(`npx tailwindcss -i ./styles/index.css -o "${twOut}" --minify`, {
    cwd: root,
    stdio: "ignore",
  });
  const tailwindCss = fs.readFileSync(twOut, "utf8");

  const emptyStub = path.join(shimsDir, "empty.ts");
  const alias = {
    "next/link": path.join(shimsDir, "link.tsx"),
    "next/navigation": path.join(shimsDir, "navigation.ts"),
    "next/image": path.join(shimsDir, "image.tsx"),
    "next/dynamic": path.join(shimsDir, "dynamic.tsx"),
    "next/script": emptyStub,
    "server-only": emptyStub,
    "next-sanity": path.join(shimsDir, "sanity.ts"),
    "@/features/tool-catalog/ToolResources": emptyStub,
    "@/features/portable-tool-kit/PortableToolHeroBar": emptyStub,
    // Strip outer SEO marketing copy, FAQs, related tools & site promos while keeping
    // 100% of each tool's exact production interactive client component!
    "@/features/tool-ui/ToolSupportSections": emptyStub,
    "@/features/tool-ui/ToolLandingHero": path.join(shimsDir, "starter-pack-hero.tsx"),
  };

  const allTools = PACK_CATEGORIES.flatMap((cat) =>
    cat.tools.map((t) => ({
      ...t,
      folder: cat.folder,
      categoryLabel: cat.shortLabel,
    })),
  );

  const built = [];
  const failed = [];
  const zip = new JSZip();
  const rootPrefix = `${BRAND_CONFIG.packSlug}-v${BRAND_CONFIG.version}`;

  console.log(`[starter-pack] Step 2/3: Bundling all ${allTools.length} exact production tools...`);

  const CONCURRENCY = 5;
  let idx = 0;

  async function buildOne(tool) {
    const pagePath = rel(path.join(toolsDir, tool.slug, "page.tsx"));
    if (!fs.existsSync(path.join(toolsDir, tool.slug, "page.tsx"))) {
      failed.push({ slug: tool.slug, reason: "Missing app/tools/<slug>/page.tsx" });
      return;
    }

    const entryPath = path.join(tmpDir, `${tool.slug}.entry.tsx`);
    const outJs = path.join(tmpDir, `${tool.slug}.js`);

    fs.writeFileSync(
      entryPath,
      `import "${rel(path.join(shimsDir, "starter-pack-runtime.ts"))}";
import React from "react";
import { createRoot } from "react-dom/client";
import Page from "${pagePath}";
import RecentUrlsProvider from "@/features/tool-ui/recent-urls/RecentUrlsProvider";
import WorkspaceProvider from "@/features/tools-workspace/WorkspaceProvider";

async function boot() {
  let el: React.ReactNode;
  try {
    el = (await (Page as unknown as (p: unknown) => unknown)({ params: {}, searchParams: {} })) as React.ReactNode;
  } catch {
    el = React.createElement(Page as unknown as React.ComponentType);
  }
  createRoot(document.getElementById("root")!).render(
    <RecentUrlsProvider><WorkspaceProvider>{el}</WorkspaceProvider></RecentUrlsProvider>
  );
}
boot();
`,
    );

    try {
      await esbuild.build({
        entryPoints: [entryPath],
        outfile: outJs,
        bundle: true,
        format: "iife",
        minify: true,
        jsx: "automatic",
        target: "es2020",
        platform: "browser",
        logLevel: "silent",
        alias,
        plugins: [
          {
            name: "public-assets",
            setup(build) {
              build.onResolve(
                { filter: /^\/(fonts|images|img|icons|brand-assets)\// },
                (args) => ({
                  path: path.join(root, "public", args.path),
                }),
              );
            },
          },
          {
            // Strictly offline-build-only: switch URL-audit tools to open on their
            // offline-working Paste tab by default WITHOUT touching live website files.
            name: "offline-first-default-tabs",
            setup(build) {
              const tabRewrites = [
                {
                  suffix: "features/citation-readiness/CitationReadinessClient.tsx",
                  from: 'useState<Mode>("url")',
                  to: 'useState<Mode>("text")',
                },
                {
                  suffix: "features/on-page-analyzer/AnalyzerClient.tsx",
                  from: 'useState<"url" | "paste">("url")',
                  to: 'useState<"url" | "paste">("paste")',
                },
                {
                  suffix: "features/eeat-content-auditor/EeatContentAuditorClient.tsx",
                  from: 'useState<"live" | "html">("live")',
                  to: 'useState<"live" | "html">("html")',
                },
                {
                  suffix: "features/information-gain-auditor/InformationGainAuditorClient.tsx",
                  from: 'useState<"url" | "text">("url")',
                  to: 'useState<"url" | "text">("text")',
                },
                {
                  suffix: "features/heading-analyzer/HeadingAnalyzerClient.tsx",
                  from: 'useState<"url" | "paste">("url")',
                  to: 'useState<"url" | "paste">("paste")',
                },
                {
                  suffix: "features/article-conversion/ArticlePdfClient.tsx",
                  from: 'useState<"url" | "text" | "html">("url")',
                  to: 'useState<"url" | "text" | "html">("html")',
                },
                {
                  suffix: "features/broken-links/BrokenLinksClient.tsx",
                  from: 'useState<"live" | "pasted">("live")',
                  to: 'useState<"live" | "pasted">("pasted")',
                },
              ];

              build.onLoad({ filter: /\.tsx$/ }, (args) => {
                const norm = args.path.replace(/\\/g, "/");
                const match = tabRewrites.find((r) => norm.endsWith(r.suffix));
                if (!match) return null;
                let contents = fs.readFileSync(args.path, "utf8");
                if (contents.includes(match.from)) {
                  contents = contents.replace(match.from, match.to);
                }
                return { contents, loader: "tsx" };
              });
            },
          },
        ],
        tsconfig: path.join(root, "tsconfig.json"),
        loader: {
          ".module.css": "local-css",
          ".css": "css",
          ".svg": "dataurl",
          ".png": "dataurl",
          ".jpg": "dataurl",
          ".webp": "dataurl",
          ".ttf": "dataurl",
          ".woff": "dataurl",
          ".woff2": "dataurl",
        },
        define: {
          "process.env.NODE_ENV": '"production"',
          "process.env.NEXT_PUBLIC_SANITY_DATASET": '"production"',
          "process.env.NEXT_PUBLIC_SANITY_PROJECT_ID": '"standalone"',
          "process.env.NEXT_PUBLIC_SITE_URL": JSON.stringify(
            new URL(BRAND_CONFIG.toolsLibraryUrl).origin,
          ),
        },
      });

      const js = fs.readFileSync(outJs, "utf8").replace(/<\/script/gi, "<\\/script");
      const cssFile = outJs.replace(/\.js$/, ".css");
      const bundleCss = fs.existsSync(cssFile) ? fs.readFileSync(cssFile, "utf8") : "";

      const metaJson = JSON.stringify({
        packName: BRAND_CONFIG.packName,
        version: BRAND_CONFIG.version,
        author: BRAND_CONFIG.author,
        toolsLibraryUrl: BRAND_CONFIG.toolsLibraryUrl,
        studioUrl: BRAND_CONFIG.studioUrl,
        toolSlug: tool.slug,
        toolMode: tool.mode,
        categoryLabel: tool.categoryLabel,
      }).replace(/</g, "\\u003c");

      const html = `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(tool.name)} · ${escapeHtml(BRAND_CONFIG.packName)}</title>
<style>${tailwindCss}</style>
<style>html,body{margin:0;background:#0b1220;color:#e5e7eb;font-family:Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif}</style>
<style>${bundleCss}</style>
<script>window.__STARTER_PACK_META__=${metaJson};</script>
</head>
<body>
<div id="root"></div>
<script>${js}</script>
</body>
</html>`;

      const zipEntryPath = `${rootPrefix}/tools/${tool.folder}/${tool.slug}.html`;
      zip.file(zipEntryPath, html);
      const sizeKb = Math.round(Buffer.byteLength(html, "utf8") / 1024);
      built.push({ ...tool, zipEntryPath, sizeKb });
      console.log(`  ✓ [${tool.mode.toUpperCase().padEnd(7)}] tools/${tool.folder}/${tool.slug}.html (${sizeKb} KB)`);
    } catch (err) {
      const msg = String(err && err.errors ? err.errors[0]?.text : err).split("\n")[0];
      failed.push({ slug: tool.slug, reason: msg });
      console.error(`  ✗ FAILED ${tool.slug}: ${msg}`);
    }
  }

  async function worker() {
    while (idx < allTools.length) {
      const t = allTools[idx++];
      await buildOne(t);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, allTools.length) }, () => worker()),
  );

  // Add Hub + Docs + Build Audit
  zip.file(`${rootPrefix}/index.html`, buildLauncherHubHtml());
  zip.file(`${rootPrefix}/README-START-HERE.txt`, buildReadmeTxt());
  zip.file(`${rootPrefix}/LICENSE.txt`, buildLicenseTxt());

  const auditLines = [
    `${BRAND_CONFIG.packName} v${BRAND_CONFIG.version} — Build Audit`,
    `Built at: ${new Date().toISOString()}`,
    `Status: ${built.length}/${allTools.length} tools compiled cleanly`,
    "",
    ...built.map(
      (b) =>
        `[OK] ${b.folder}/${b.slug}.html (${b.sizeKb} KB, ${b.mode.toUpperCase()}) — ${b.offlineNote}`,
    ),
    ...(failed.length
      ? ["", "FAILED:", ...failed.map((f) => `[FAIL] ${f.slug}: ${f.reason}`)]
      : []),
  ].join("\n");
  // Save BUILD-AUDIT.txt OUTSIDE the buyer .ZIP archive
  const auditOutPath = path.join(distDir, "BUILD-AUDIT.txt");
  fs.writeFileSync(auditOutPath, auditLines, "utf8");
  console.log(`\n[starter-pack] Audit saved outside ZIP: ${auditOutPath}`);

  console.log("[starter-pack] Step 3/3: Compressing .ZIP archive...");
  const zipBuf = await zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });

  const zipName = `${BRAND_CONFIG.packSlug}-v${BRAND_CONFIG.version}.zip`;
  const zipPath = path.join(distDir, zipName);
  fs.writeFileSync(zipPath, zipBuf);
  fs.rmSync(tmpDir, { recursive: true, force: true });

  const totalMb = (zipBuf.length / (1024 * 1024)).toFixed(2);
  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(`\n[starter-pack] DONE in ${elapsedSec}s: ${built.length}/${allTools.length} tools packaged.`);
  console.log(`[starter-pack] Output ZIP: ${zipPath} (${totalMb} MB)\n`);

  if (failed.length > 0) {
    console.error(`[starter-pack] ERROR: ${failed.length} tool(s) failed to compile.`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("[starter-pack] Fatal error:", err);
  process.exit(1);
});
