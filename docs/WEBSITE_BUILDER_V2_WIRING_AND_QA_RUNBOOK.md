# AI Website Builder V2 — Consolidated Local Wiring & 16-Template QA Runbook

**Target Branch:** `codex/infographic-studio-redesign` (`sufi0900/doitwithai.tools`) — *never touch `production-cloudflare`*

All **Phases V2-1 through V2-5** foundation modules are now committed and pushed on `codex/infographic-studio-redesign`:

| Phase | Pushed Commit | Foundation Modules Ready on Branch |
| :--- | :--- | :--- |
| **Phase V2-1** | `0fce4bb` | `features/website-builder/domain/template-studio-capabilities.ts`<br>`features/website-builder/start/TemplateDemoPreviewBar.tsx` |
| **Phase V2-2** | `2dc95ee` | `features/website-builder/tools/tool-api-key-resolver.ts`<br>`features/website-builder/tools/ToolApiKeyStatusBadge.tsx` |
| **Phase V2-3** | `6ac5862` | `features/website-builder/tools/authentic-tool-transfer-config.ts`<br>`features/website-builder/tools/AuthenticToolKpiStrip.tsx` |
| **Phase V2-4** | `f8e9bd9` | `features/website-builder/portfolio/FlagshipMultiToolHeroShowcase.tsx` |
| **Phase V2-5** | *(current commit)* | `features/website-builder/domain/template-route-guard.ts`<br>`docs/WEBSITE_BUILDER_V2_WIRING_AND_QA_RUNBOOK.md` |

---

## Single Self-Contained Wiring Prompt for ChatGPT or Antigravity

Copy and paste the block below into ChatGPT or Antigravity to wire all 5 V2 phases into the existing Studio files and run the full 16-template browser verification gate:

```text
Execute the complete **AI Website Builder V2 Wiring & 16-Template Verification** from `docs/WEBSITE_BUILDER_V2_ISOLATED_ARCHITECTURE_PLAN.md` and `docs/WEBSITE_BUILDER_V2_WIRING_AND_QA_RUNBOOK.md` on branch `codex/infographic-studio-redesign` (never touch `production-cloudflare`).

### Step 1 — Sync Git First
Run:
`git checkout codex/infographic-studio-redesign && git pull --rebase origin codex/infographic-studio-redesign`
Confirm all 8 new V2 foundation files exist locally:
1. `features/website-builder/domain/template-studio-capabilities.ts`
2. `features/website-builder/domain/template-route-guard.ts`
3. `features/website-builder/start/TemplateDemoPreviewBar.tsx`
4. `features/website-builder/tools/tool-api-key-resolver.ts`
5. `features/website-builder/tools/ToolApiKeyStatusBadge.tsx`
6. `features/website-builder/tools/authentic-tool-transfer-config.ts`
7. `features/website-builder/tools/AuthenticToolKpiStrip.tsx`
8. `features/website-builder/portfolio/FlagshipMultiToolHeroShowcase.tsx`

### Step 2 — Wire Phases V2-1 through V2-5 Into Existing Files
1. **V2-1 + V2-5: Separate Read-Only Demo Mode from Locked Single-Template Studio (`portfolio-studio.tsx`, `manual-controls.tsx`, `preview-navigation.ts`):**
   - In **Demo Mode** (`/ai-website-builder/studio/demo`), render `<TemplateDemoPreviewBar />` as the top bar with **no Left Inspector and no Right AI Director** (visitors explore all 16 templates as full-width live websites with Desktop / `768px` / `390px` responsive switching).
   - Whenever `onSelectTemplate(nextTemplateId)` fires in Demo Mode, call `buildCleanTemplateSwitchState(nextTemplateId)` from `template-route-guard.ts` so active page strictly resets to `"home"` and `selectedItemId` clears to `null` (eliminating `"Create an item to preview it here."` blank screens and preventing `Tools` from leaking into non-tool templates).
   - Clicking **`Use & Edit This Website →`** in `<TemplateDemoPreviewBar />` must create/open a real Studio project locked to that template (`/ai-website-builder/studio/[projectId]`).
   - In **Real Studio** (`/ai-website-builder/studio/[projectId]`), remove the `Templates` switcher tab from `Design & Theme` (keep `Palette` & `Typography` only), filter the top-bar Page Switcher dropdown and Left Inspector Rail strictly via `getTemplateStudioCapabilities(templateId)` and `sanitizePageForTemplate(...)`, and ensure 3D Orbital / editorial top-nav section links scroll or navigate cleanly.
2. **V2-2: Restore Default Platform API Key + Optional BYOK Override (`app/api/website-builder/run-tool/route.ts`, `TransferredToolRuntimeContext.tsx`):**
   - Wire `resolveWebsiteToolApiCredential` and `extractOptionalByokKey` from `tool-api-key-resolver.ts` so every AI tool inside Website Builder runs out-of-the-box using the platform's own default server-side API key (same key powering `/tools/*`), while honoring an optional user BYOK key when set via `<ToolApiKeyStatusBadge />`.
3. **V2-3: Authentic Full-Fidelity Tool Transfer (`InteractiveWebsiteToolRunner.tsx`, `V2SingleToolLandingHero.tsx`):**
   - Use `getAuthenticToolTransferProfile(slug)` and render `<AuthenticToolKpiStrip stats={profile.kpiStats} />` inside `<V2SingleToolLandingHero />`.
   - Preserve the full authentic `/tools/[slug]` workspace (1-click URL import, `Load sample workspace`, Live SERP Lab, full result cards, and review notes), suppressing **only** the duplicate outer `ToolLandingHero` H1/breadcrumb banner.
4. **V2-4: Multi-Tool Flagship Hero & Quick-Launch (`MultiWebsiteSignatureHero.tsx`, `public-projects-index.tsx`):**
   - Render `<FlagshipMultiToolHeroShowcase />` on the Multi-Tool Directory homepage and `/tools` sub-page, passing `isStudioEditMode={!isPreviewMode && !isDemoMode}` so `Customize` never appears in Demo or Preview mode.

### Step 3 — Mandatory Verification Gate, Commit & Push
- Run `pnpm exec tsc --noEmit` (must exit `0`).
- Verify in a real browser across Light & Dark modes at Desktop (`1440×900`), Tablet (`768px`), and Mobile (`390px`):
  1. **Demo Mode (`/ai-website-builder/studio/demo`):** Switch across all template families (`DoItWithAI Flagship`, `Single-Tool Launchpad`, `Olive Editorial Journal`, `Authority Niche Blog`, `Creator Newsletter`, `Executive Editorial 2D`, `Consultant & Agency`, `Cinematic Orbit 3D`)—confirm every switch resets to `Home`, zero `"Create an item to preview it here."` blanks, zero `Tools` leaks on non-tool templates, and `Use & Edit This Website →` opens a locked Studio project with no `Templates` tab in `Design & Theme`.
  2. **Default API Key & Full Tool Fidelity:** Open `AI Meta Title & Description Generator` inside Multi-Tool without entering a custom API key, confirm the 4-stat KPI strip + URL importer + full workspace render cleanly, click **Analyze and generate titles**, and confirm generation succeeds without `Generation paused`.
  3. Confirm `0` console errors and `0` horizontal overflow.
- Commit cleanly, run `git push origin codex/infographic-studio-redesign`, and report an exact diff summary (`X files changed +N -M` with per-file counts).
```
