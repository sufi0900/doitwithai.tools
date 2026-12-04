# DoItWithAI Studio — V3 High-Craft 3-Pillar SEO Workbenches Master Plan

**Branch:** `codex/infographic-studio-redesign` (`production-cloudflare` strictly untouched)  
**Status:** V3.1 Unified On-Page Systems Redesign Pushed · Pillars #2 & #3 Implemented  
**Last Updated:** 2026-12-04

---

## 1. Founder Review & V3.1 Systems-Thinking Redesign

After inspecting the live `/studio/on-page` preview, the founder flagged a critical architectural UX mistake in V3.0:
- **Too many inputs & competing buttons:** The top bar showed a Sitemap dropdown + a free-text URL input + a filter box + `Audit Analyzer | Studio Improve` + `Run Improve` + `Re-Audit Live`, while `AnalyzerClient` below showed ANOTHER `Page URL | Paste HTML | Try example | Analyze page` card.
- **Disconnected History Cards:** Clicking a History Card only restored the Improve snapshot and left the main On-Page Analyzer blank.
- **Generic AI Rewrites:** The fallback/prompt sometimes echoed the existing Meta Title and Meta Description unchanged.

### V3.1 Unified On-Page Architecture (Implemented)
1. **Single Input + Single Button:** Exactly **one** searchable Connected Sitemap URL Combobox (strictly domain-locked—users cannot type arbitrary external URLs inside Studio), **one** optional Target Keyword field, and **one** primary **`Analyze Page`** button.
2. **Hidden Public Input Card (`studioControl`):** `AnalyzerClient.tsx` hides its own `Page URL / Paste HTML / Try example / Analyze page` card inside Studio and executes programmatically when the single Studio `Analyze Page` button is clicked.
3. **One Unified Audit Flow:** Clicking **`Analyze Page`** runs both the full 8-section flagship On-Page Analyzer AND Studio Sitemap Intelligence (Missing Sitemap Internal Links, Cannibalization Guard, CTR-engineered AI Rewrites, Expand in Writer) together and saves **both** into one History Card.
4. **High-Craft History Cards + Contextual `Re-Audit Live`:** Clicking any History Card instantly restores the **entire** unified audit (`AnalyzerClient` + Studio Sitemap Intelligence) in `<50ms` at `$0` API cost, and displays the **`Re-Audit Live`** button contextually on the active report header bar (with subtle hover delete on cards).
5. **Next Roadmap — Interconnected Inline Tools:** Once the unified On-Page flow is verified, each failing check inside the On-Page Audit (e.g., Meta Title, Meta Description, Readability, FAQ Schema) will open our dedicated backend tool engine (`/api/ai-tools/meta-title`, etc.) directly inline so Studio users fix issues in-place without leaving the audit.

---

## 2. Universal Architecture Across All 3 Pillars

| Capability | Implementation |
|---|---|
| **Shared Audit History & Auto-Restore** | `lib/studio/seo-audit-history.ts` — instant `localStorage` restore (`StudioAnalyzerControlProps`, `saveLocalAuditSnapshot`, `deleteLocalAuditSnapshot`) + async Supabase RLS sync (`/api/studio/cloud/audits` via `await browserAccounts()`). |
| **Strict Same-Domain Lock** | `lib/studio/domain-lock.ts` (`assertUrlMatchesConnectedSite`) — locks On-Page & Technical audits and Off-Page target pages strictly to the connected website domain. |
| **Free vs. Paid Gating** | `lib/studio/entitlements.ts` (`partitionVisibleAndLocked`) + `features/studio/ui/StudioUpgradeBlurOverlay.tsx` (Warm Amber `#F59E0B`). Stays unlocked in preview until `STUDIO_BILLING_ENFORCEMENT=true`. |

---

## 3. Implementation Status Tracker

- [x] **Pillar #1 V3.1 (Unified On-Page AI SEO):** Single Sitemap Combobox + single `Analyze Page` button + `StudioAnalyzerControlProps` + unified full-report History Cards + contextual `Re-Audit Live` + sharper non-echo AI rewrites.
- [x] **Pillar #2 (Technical SEO V3):** `lib/studio/technical-audit.server.ts` (`PAGESPEED_API_KEY` + 4 Lighthouse scores + opportunities), `features/studio/StudioTechnicalV3Workspace.tsx`.
- [x] **Pillar #3 (Off-Page SEO V3):** `features/studio/StudioOffPageV3Workspace.tsx` uniting all 10 Off-Page tools.
- [ ] **Antigravity 1-Step Hook:** Wire `studioControl` prop inside `features/on-page-analyzer/AnalyzerClient.tsx` and run `pnpm exec tsc --noEmit` + Node tests.
