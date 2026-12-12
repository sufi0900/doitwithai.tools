# Public SaaS Copywriting Standards (Zero Internal Jargon)

**Status:** Permanent Platform Policy (Locked December 13, 2026)  
**Applies To:** All AI coding assistants, product copywriters, and contributors editing public marketing pages (`/`, `/features`, `/pricing`, `/ai-content-writer`, `/tools/*`) and customer-facing Studio UI strings.

---

## Core Rule

**Never copy internal founder discussions, architecture shorthand, UI layout descriptions, or internal version numbers verbatim into public-facing production copy.**

During product planning, founders and engineers naturally use shorthand like *"standalone tool"*, *"top-of-sidebar"*, *"Infographic Studio V5"*, *"V3 workbench"*, or *"zero-trust anti-abuse"*. Those phrases are helpful in specs, commits, and code comments—but they sound awkward, technical, or amateurish to end users on public SaaS pages.

Every customer-facing headline, button label, badge, tooltip, FAQ, and pricing bullet must be translated into **clear, benefit-driven, industry-standard SaaS product English** (comparable to Stripe, Linear, Notion, and Ahrefs).

---

## Required Translation Table

| Avoid in Public Copy (Internal Shorthand) | Use Instead (Production SaaS Copy) |
| --- | --- |
| `Standalone Keyword Tool` | `Try Free Keyword Tool` |
| `90+ Standalone Tools` | `90+ Free Browser Tools` |
| `Standalone App` / `Standalone Web Apps` | `Portable Web App` / `Offline-Ready Web Apps` |
| `Quick Standalone Mode` / `Try Standalone Mode` | `Quick Article Mode` / `Try Quick Article Mode` |
| `Standalone Keyword Mode` | `Direct Keyword Mode` |
| `Standalone SEO Scorers` | `Single-Purpose SEO Scorers` |
| `Standalone AI chats` | `Generic AI chats` or `Disconnected AI chats` |
| `Top-of-Sidebar Discovery Engine` | `AI Keyword Discovery Engine` |
| `Infographic Studio V5` / `Infographics V5` | `Infographic Studio` / `Infographics` |
| `Content sprint` (dev/agile jargon) | `Content campaign` or `Editorial workflow` |
| `Zero-Trust Anti-Abuse` / `Pooled Key Vault` | Omit from marketing copy unless writing technical security documentation |

---

## Implementation Guardrails

1. **Public Copy vs. Code Identifiers:** Translate only user-visible strings (JSX text, metadata descriptions, button labels, badges, FAQs, pricing rows). **Do not rename** internal TypeScript types, component names, route slugs, CSS classes, or object keys (e.g., `id: "standalone-tools"`, `standaloneWriterUrl`) unless explicitly refactoring code.
2. **Pre-Ship Copy Audit:** Before pushing any new public landing page, feature section, or pricing update, run a quick check for leaked terms:
   ```bash
   grep -rn -iE "standalone|top-of-sidebar|v2|v3|v4|v5|zero-trust|anti-abuse" app/features app/pricing features/studio-features features/pricing
   ```
3. **Benefit Over Mechanics:** Lead badges and buttons with what the user *gets* (`Try Free Keyword Tool`, `AI Keyword Discovery Engine`) rather than where a button sits in the layout or how it is wired in the codebase.
