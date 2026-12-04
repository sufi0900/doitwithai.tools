# DoItWithAI — AI Website Builder & Multi-Tool Modular Engine Master Plan

**Repository:** `sufi0900/doitwithai.tools`  
**Active Preview Branch:** `codex/infographic-studio-redesign` (`production-cloudflare` strictly untouched)  
**Document Purpose:** Stakeholder, engineering, and product record capturing founder design decisions, zero-bloat Cloudflare Workers scaling architecture, Multi-Tool user-intent coverage, Content Writer ⇄ Builder Blog publishing pipeline, and phased implementation status.

## 1. Founder Diagnosis & Core Product Decisions

1. **Eliminate Portfolio Schema Leakage:** The initial `doitwithai-flagship` prototype inherited portfolio labels (*"Profile portrait"*, *"Save this portfolio"*, *"Primary CTA: Get in Touch"*), exhibited a native horizontal scrollbar on category pills, had overlapping floating `Customize` buttons, and had a broken image upload flow. Every template now uses a clean, domain-accurate modular inspector (`ModularSiteInspector.tsx`) with live media upload wired to `/api/studio/media/upload`.
2. **Unify Flexibility Without Breaking Responsiveness:** Instead of maintaining rigid forms that conflict with drag-and-drop editing, every template is composed of **reorderable, toggleable, variant-selectable sections** driven by one canonical JSON blueprint (`SiteBlueprintV2`).
3. **Cover All 4 Multi-Tool Website User Intents:**
   - **Intent A — Built-In Interactive Browser Tools:** Embed DoItWithAI's built-in calculators, SEO tools, and utilities with custom categories and descriptions.
   - **Intent B — Custom Tool Submission Pipeline (Bring Your Own Tool):** Users upload custom tool code (HTML/JS, React, or Next.js) via `CustomToolSubmissionModal.tsx` into `builder_custom_tool_submissions` (`/api/website-builder/custom-tools`) for admin security review and safe Next.js conversion before unlocking in their catalog (zero arbitrary XSS/code execution on Cloudflare Workers).
   - **Intent C — External Tool Directory (Futurepedia / TAAFT Model):** Curate external AI/SaaS tools with outbound/affiliate links, logos, pricing badges (`Free`, `Freemium`, `Paid`, `Open Source`), tags, and SEO detail pages.
   - **Intent D — Tool & Digital Product Storefront (Local & Global Sellers):** Sell tools, scripts, or access tiers with **Pricing Cards** and **Zero-PCI Checkout Links** (Stripe Payment Links, Paddle, LemonSqueezy, PayPal, plus Local Seller checkout instructions via WhatsApp, Bank Transfer, JazzCash, or Easypaisa).
4. **Closed-Loop Content Writer ⇄ Website Builder Blog Pipeline:** Websites built in AI Website Builder auto-connect into `/studio`. Clicking **"Publish to My Website"** in `/studio/writer` posts directly to `/api/website-builder/posts` (`public.builder_site_posts`), invalidates `STUDIO_CACHE_KV`, and instantly renders both the `/blog` listing card and the dedicated `/blog/[slug]` page via `BlogPostArticleRenderer.tsx`.
5. **Section-Aware AI Director with 1-Click Undo:** `AiDirectorPanel.tsx` + `/api/website-builder/ai-director` emit validated non-destructive JSON section patches (`heroPatch`, `addTools`, `aboutPatch`, `addFaqs`) backed by an in-session Undo stack.

## 2. Zero-Bloat Scaling Architecture (Cloudflare Workers 64 MiB Protection)

To support hundreds of concurrent users, dozens of templates, and thousands of reusable presets without approaching Cloudflare Workers' bundle cap:

- **Thin Universal Renderer (~15 Primitive Blocks in Code, `< 150 KB` Fixed):** `MultiToolSiteRenderer.tsx` + `BlogPostArticleRenderer.tsx` render every section and blog article from pure JSON.
- **Data-Driven Templates & Presets (`0 bytes` Worker Bundle Growth):** All template blueprints, block presets, tool items, pricing cards, and blog posts live as pure JSON rows in **Supabase Postgres (with RLS)** and are cached at the edge in **`STUDIO_CACHE_KV`** (`< 50ms` reads).
- **Strict Client-Only Editor Isolation:** Visual editors, Puck, and form inspectors load strictly as browser-only chunks (`"use client"` + `next/dynamic({ ssr: false })`) from Cloudflare `ASSETS` CDN (`0 bytes` in Worker SSR bundle).
- **Stage 2 Hyper-Scale Option:** Once published user sites cross 1,000+ active domains, published `*.doitwithai.site` & CNAME traffic can be routed to a dedicated `< 1 MB` edge Worker reading purely from KV/R2/Supabase.

## 3. Phased Implementation Tracker (Phases W1–W6)

| Phase | Scope | Status |
| :--- | :--- | :--- |
| **Phase W1** | Universal Modular Site Schema (`section-schema.ts`), JSON Preset Registry, Supabase RLS Migration (`20261206_website_builder_modular_engine.sql`), Stakeholder Master Doc & Tests | **Completed** (`1e4ba7e`) |
| **Phase W2** | Multi-Tool Flagship Modular Renderer (`MultiToolSiteRenderer.tsx`) & Clean Left Inspector (`ModularSiteInspector.tsx`) with Working Image Upload, Nested Dropdown Navbar, 3 Hero Variants, 4 Tool Modes, Projects & Global/Local Pricing | **Completed** (`e3eacef`) |
| **Phase W3** | Custom Tool Submission & Admin Review Queue (`/api/website-builder/custom-tools` + `CustomToolSubmissionModal.tsx`) | **Completed** (`1c2012e`) |
| **Phase W4** | Direct Content Writer ⇄ Builder Blog Publishing Pipeline (`/api/website-builder/posts` + `BlogPostArticleRenderer.tsx` + KV invalidation) | **Completed** (`1c2012e`) |
| **Phase W5** | Section-Aware AI Director (`/api/website-builder/ai-director` + `AiDirectorPanel.tsx` with 1-Click Undo) | **Completed** |
| **Phase W6** | Antigravity Supabase Migration Apply, Template Route Wiring, `tsc --noEmit` & Full Node Test Verification | **Ready for Antigravity** |
