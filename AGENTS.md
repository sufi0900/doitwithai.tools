---
description: Canonical engineering, branching, 2027 Studio OS architecture, and Zero-AI-Fluff UI/UX rules for Do It With AI (doitwithai.tools).
---

# Do It With AI (`doitwithai.tools`) — Agent Workspace Rules

## 1. Repository, Branches & Deployment Topology
- **Main Repo (Local):** `C:\Users\sufia\.gemini\antigravity\scratch\doitwithai-preview`
- **GitHub Remote:** `https://github.com/sufi0900/doitwithai.tools.git`
- **Production Branch:** `production-cloudflare` → live on Cloudflare Workers at `https://doitwithai.tools`.
  - **SACRED RULE:** NEVER commit, merge, or push directly to `production-cloudflare` unless the founder explicitly approves the live `*.workers.dev` preview first.
- **Active Preview Branch (Jan 2027):** `codex/infographic-studio-redesign` (synced from `production-cloudflare` at `6a578813`; holds the redesigned `/` Homepage and `/ai-content-writer` pending sign-off, with `/features` next).
- **Separate Standalone Admin Dashboard Repo:** `C:\Users\sufia\.gemini\antigravity\scratch\studio-admin-standalone` (branch `codex/studio-admin-standalone`).
  - Admin Founder Hub docs live in `public/founder-hub/core.json`, `public/founder-hub/contentgrit.json`, and `public/founder-hub.mjs`. Keep Sprints/Blueprints synced there after major milestones.
- **Media CDN:** Cloudflare R2 (`https://assets.doitwithai.tools`). Always wrap `/images/...` paths with `resolveR2AssetUrl(...)` from `@/lib/asset-url` so assets load on localhost, preview workers, and production.

## 2. 2027 Product Architecture (Current Truth — Never Use Legacy Copy)
Never write outdated copy like `"1-click 10-channel social blast"` or `"auto-generated social posts with every article"`. Our real 2027 Authority Studio OS consists of:
1. **Authority-First AI Content Writer (`/ai-content-writer`, `/studio/writer`):**
   - Per-site **Brand Knowledge Vault** (PDF/DOCX/MD/TXT browser-parsed, URLs, YouTube transcripts, Always-On Brand Rules, Vision AI proof images) with **Selective Hybrid RAG (`pgvector` + Postgres FTS)**.
   - **60-Second Voice-to-Text Expert Interview** & per-article proof attachments.
   - **Deterministic Exact-Number Claim Verification Audit** & single-placement Vision AI proof image embedding.
   - **Dedicated 75KB `WriterJobsV2` Durable Object Worker** (`workers/writer-jobs-do/*` via Service Binding) — permanently eliminates 128MB Cloudflare Worker OOM resets and powers automatic section SVG infographics + auto-drafted **Email Newsletters** + **1-Click WordPress Gutenberg Publishing** (Media Library + Yoast/Rank Math/AIOSEO meta sync).
2. **Guided 14+ Social & Video Strategist Studio (`/studio/social`, `/studio/integrations`):**
   - 3-stage guided workflow: `01 Platform DNA & Audit` → `02 Grounded Post Idea Cards` → `03 Authority Composer` with media-gated visual/video blueprints and Grit Miner Neutral CA/PCA effort scoring.
   - **8 Direct OAuth channels** (LinkedIn, Instagram, Facebook, Threads, YouTube Shorts, TikTok, Bluesky, Pinterest) + **6 Copy-Native playbooks**. Strict multi-site isolation and official Buffer-style brand tiles (`features/studio/SocialBrandIcon.tsx`).
3. **Private Per-Website 22-Agent AI Marketing Team News Feed OS (`/studio/feed`):**
   - 22 specialists with illustrated `TeammateAvatar` personas, Concept B 3D visual-first vertical social cards, sensitivity gradients, peer synergy comments, staggered wake-ups, and unified Free (2) / Starter (3) / Pro & Agency (All) backend + frontend channel gating.
4. **Unified Growth & Daily Effort Tracker (`/studio/growth`, `/social-media-marketing`, `/embed/*`):**
   - Google Search Console + 14 social platforms in one daily `+Gain / -Drop` ledger, 28-day consistency heatmap, Rank Tiers, daily Cron sync, and 4-channel SHA-256 verifiable public website embeds.
5. **Self-Hosted Anti-Spam Contact Inbox (`/contact`, `/api/contact`):**
   - Replaced EmailJS with Supabase-backed Inbox + 5-layer fair rate limits, signed-in isolation, progressive auto-blocks, and Admin triage.
6. **Core SEO Assets:** `/digital-marketing-ai-glossary` (+ 39-page PDF & site-wide links), `/case-studies/ai-search-readiness-benchmark`, unified JSON-LD `@graph`, dark-SaaS `/api/og`, and `/llms.txt`.

## 3. Zero-AI-Fluff UI/UX & Design Taste (Mandatory)
- **Architectural Authority Surfaces:** Use unified `rounded-[26px]` card shells (`border-slate-300/85 bg-white` in light mode; `dark:border-white/[0.09] dark:bg-[#0F172A]` in dark mode) with full Light + Dark mode parity.
- **No AI-Slop Pill Spam:** Use crisp uppercase mono eyebrows (`font-mono text-xs font-semibold uppercase tracking-[0.15em]`) and clean inline semantic status text (`✓ Included`, `✓ Match 0.94`, `✓ Verified`). Do NOT stamp `rounded-full` neon pills on every row, photo overlay, or hero eyebrow.
- **Semantic Color System:**
  - **Emerald Green (`#10B981`):** Growth charts, `+Gain` deltas, consistency heatmaps, passing scores (`>= 90`), and right-side savings.
  - **Brand Indigo (`#5271FF`):** Primary CTAs, active tabs, effort lines, and interactive focus rings.
  - **Refined Rose (`rose-500/600`):** Left-side wasted tool spend (`border-l-2 border-l-rose-500/75`) and negative `-Drop` alerts.
  - **Never use** 8-color rainbow icon palettes or ambient corner `blur-3xl` glow blobs.
- **Zero Robotic Gimmicks:** Never build fake floating `MousePointer2` cursors, flying cards across screens, sci-fi laser scanlines, chaotic auto-scrolling loops, or fake vanity likes on email previews. Benchmark realistic previews against `SerpAndAiOverviewShowcase.tsx`.
- **Zero Vendor Leaks in Public Copy:** Never mention internal plumbing (`Cloudflare Workers AI`, `Leonardo Lucid Origin`, `Bedrock Nova`) in public marketing headlines or UI labels.
- **Clean Layout Proportions:** Generous section spacing (`space-y-20 sm:space-y-24`), even-numbered 2-column FAQ grids (no orphan cards), compact calendar cells, zero empty vertical voids in side panels, and clean 2-part photo cards (never bury human faces under dark text overlays).

## 4. Critical Engineering & Shell Rules
- **Tailwind CSS v3 Spacing Trap:** Default Tailwind v3 does **NOT** have `18`, `22`, or `26` spacing utilities (`space-y-22`, `py-22`, `my-18` compile to `0px`!). Always use valid v3 scale steps (`16`, `20`, `24`, `28`, `32`).
- **Scroll-Stability Rule:** Never key root providers (`WorkspaceProvider.tsx`) by `user?.id ?? "guest"` (use `accountEpoch` so initial `null → user` auth hydration never unmounts the app and jumps to top). Never wrap interactive landing sections in `content-visibility: auto`.
- **Tailwind Purge Check:** Any dynamic color/gradient utility stored in `lib/` must be scanned in `tailwind.config.ts` or mapped statically so production builds never purge it.
- **Windows PowerShell 5.1:** Never use `&&` or `||` in shell commands; use `;` and check `$LASTEXITCODE`.
- **Pre-Commit Gate:** Always run `npx eslint <modified files>` and `npx tsc --noEmit` (`0` errors) before committing and pushing.
- **Language Rule:** Always respond to the founder in **English**, concisely, with clickable `file:///` links.
