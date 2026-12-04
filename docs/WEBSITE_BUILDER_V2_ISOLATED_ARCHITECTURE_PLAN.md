# AI Website Builder V2 — Isolated Template Studio, Full Tool Fidelity & Default API Key Plan

**Target Branch:** `codex/infographic-studio-redesign` (`sufi0900/doitwithai.tools`) — *never touch `production-cloudflare`*  
**Source of Audit:** 150-second live walkthrough (`bandicam 2026-12-01 01-56-21-890.mp4`)  

---

## 1. Root-Cause Audit (5 Structural Defects Confirmed in Video)

| # | Defect Observed in Video | Root Cause | Permanent Architectural Fix |
| :--- | :--- | :--- | :--- |
| **1** | **Switching templates inside Studio causes page collisions, broken nav links, and blank `"Create an item to preview it here."` screens** (`00:01–00:03`, `00:14`, `00:38–00:46`, `00:59`, `02:25`) | Allowing live switching across 16 structurally different websites inside one active Studio editor leaves stale `activePage` / `selectedItemId` state behind (e.g., `Tools` leaking into `Olive Editorial Journal`, `Authority Niche Blog`, and `Creator Newsletter`). | **Separate Read-Only Live Template Demo from Locked Single-Template Studio:**<br>• **Demo Mode (`/ai-website-builder/studio/demo` or `/preview`):** Read-only interactive preview of all 16 templates with a clean top `<TemplateDemoPreviewBar />` (always resets active page to `Home` on template switch) and a single **`Use & Edit This Website →`** CTA.<br>• **Real Studio (`/ai-website-builder/studio/[projectId]`):** Locked permanently to the chosen template—remove the `Templates` switcher tab from `Design & Theme` inside real projects (keep `Palette` & `Typography` only). |
| **2** | **Top-bar Page Dropdown & Left Inspector show irrelevant sections across templates** (`00:19`, `00:48`, `00:53`, `02:10`) | Every template shares one hardcoded page list (`Home`, `Tools`, `Blog`, `About`), so Portfolio and Blog templates display a `Tools` page and tool controls they don't own. | **Template-Specific Capability Registry (`template-studio-capabilities.ts`):** Every template family declares its exact allowed `pages` and `inspectorSections`. Portfolios see `Projects / Case Studies` (zero `Tools`); Blogs see `Articles / Issues` (zero `Tools`); Tool Websites see `Tools` + V2 tool customizer. |
| **3** | **Transferred tools inside Multi-Tool & Single-Tool websites look stripped down compared to `/tools/*` on `doitwithai.tools`** (`01:13–01:16` vs. `01:22–01:31`) | `workspace-only` mode stripped too much of the real tool workspace (e.g., `AI Meta Title Generator` lost its 4-stat KPI strip, `Load sample workspace`, 1-click `Import from URL` bar, and rich output sections). | **Full Authentic Tool Transfer:** Render the **exact real `/tools/[slug]` interactive workspace** (including KPI strip, URL importer, live SERP lab, and full outputs) inside `<V2SingleToolLandingHero />`, suppressing **only** the duplicate outer `ToolLandingHero` H1/breadcrumb so there is no double H1. |
| **4** | **Default Platform API Key fails (`Generation paused — We could not complete this request`)** (`01:40–01:46`) | Tool execution inside Website Builder (`app/api/website-builder/run-tool` / `TransferredToolRuntimeContext.tsx`) fails when no user BYOK key is supplied instead of falling back to the platform's own configured API key. | **Platform Default Key + Optional BYOK Override:** Route all AI tool requests through the platform's default server-side API key (same key powering `/tools/*`) by default; use the user's optional BYOK key only when explicitly saved in the `API Key` drawer. |
| **5** | **Multi-Tool Website Homepage Hero feels bare compared to a flagship directory** (`01:09–01:12`, `01:48–01:50`) | Current hero is minimal text + search without visual depth, quick-launch highlights, or polished editorial hierarchy. | Upgrade `MultiWebsiteSignatureHero.tsx` / `V2MultiToolDirectoryHub.tsx` with a flagship Ahrefs/Raycast hero: crisp brand nav, high-contrast H1 + value prop, `/` search with instant tool quick-jump, single-row category filters, trust stats strip, and clean 4-element cards. |

---

## 2. Clean 5-Phase Execution Plan (V2-1 → V2-5)

1. **Phase V2-1 — Separate Read-Only Demo Mode from Locked Single-Template Studio + Template-Specific Pages & Inspector:**
   - Wire `template-studio-capabilities.ts` and `TemplateDemoPreviewBar.tsx`.
   - In Demo Mode (`/ai-website-builder/studio/demo`), show the clean read-only `<TemplateDemoPreviewBar />` (no left editor panels, always resets route to `Home` on template switch, working internal links, and **`Use & Edit This Website →`** button to clone/open in locked Studio).
   - In Real Studio (`/ai-website-builder/studio/[projectId]`), lock the project to its chosen template (remove `Templates` tab from `Design & Theme`), filter the top-bar Page Dropdown and Left Inspector Rail strictly via `getTemplateStudioCapabilities(templateId)`, and fix 3D Orbital nav anchor clicks.
2. **Phase V2-2 — Default Platform API Key Restoration + Optional BYOK Override:**
   - Audit `app/api/website-builder/run-tool` and `TransferredToolRuntimeContext.tsx` so all AI tools run out-of-the-box using the platform's default server-side API key (matching `/tools/*`) while honoring an optional user-supplied BYOK key when set.
   - Verify live generation succeeds end-to-end on `AI Meta Title & Description Generator`, `On-Page AI SEO Analyzer`, and `AI FAQ Generator` without entering a custom API key.
3. **Phase V2-3 — Authentic Full-Fidelity Tool Transfer Inside Multi-Tool & Single-Tool Websites:**
   - Update `InteractiveWebsiteToolRunner.tsx` so transferred tools preserve their full authentic UI (KPI strip, `Load sample workspace`, 1-click URL import, Live SERP Lab, full result cards, and review notes) while hiding only the duplicate outer H1/breadcrumb.
4. **Phase V2-4 — Multi-Tool Website Flagship Hero & Navigation Polish:**
   - Elevate `V2MultiToolDirectoryHub.tsx` / `MultiWebsiteSignatureHero.tsx` to a high-craft flagship hero with instant search, quick-try shortcut, category counts, and spotless desktop/tablet/mobile pacing.
5. **Phase V2-5 — Template-by-Template Studio Verification Across All 16 Templates:**
   - Verify every single template opens cleanly in Demo Mode (`Home` reset, working nav links, zero `"Create an item to preview it here."` blanks), transitions cleanly via **`Use & Edit This Website →`** into its own tailored Studio inspector, and passes `tsc --noEmit` + Light/Dark Desktop/Tablet/Mobile QA.
