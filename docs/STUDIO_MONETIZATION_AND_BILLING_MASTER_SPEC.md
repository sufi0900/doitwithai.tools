# Do It With AI Studio — Master Monetization, Security & Billing Spec

**Status:** Locked (December 12, 2026)  
**Billing Rail:** Paddle (Merchant of Record — Pakistan Sole Trader → Payoneer / Bank Alfalah IBAN/SWIFT; 5% + $0.50 all-in, $0/mo)  
**Scope:** `doitwithai.tools` (`repo`) + Admin Studio (`admin-repo`) + Supabase (`xsxrriejjnxjkbffwdxh`) + Cloudflare Workers

---

## 1. Locked 4+1 Tier Matrix (Account-Level Shared Quota Pool, Monthly Renewal)

| Module / Capability | `free` ($0/mo) | `starter` ($9/mo · $7/mo yr) | `pro` ($19/mo · $15/mo yr) ★ | `agency` ($49/mo · $39/mo yr) | `unlimited` (Admin Only) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Websites & Profiles** | 1 site (200 URLs) | 1 site (1,000 URLs) | 3 sites/profiles (2,500 URLs) | 15 sites/profiles (Unlimited) | Unlimited |
| **Content Writer** | 2 articles / mo | 10 articles / mo | 25 articles / mo | 75 articles / mo | Unlimited |
| **Article AI Inline Edits** | 10 / mo | 50 / mo | 125 / mo | 375 / mo | Unlimited |
| **AI Images & Infographic V5** | 6 visuals / mo | 30 visuals / mo | 75 visuals / mo | 225 visuals / mo | Unlimited |
| **Keyword Research Runs** | 1/mo (Top 5 visible, 6+ redacted) | 15/mo (Full table + CSV) | 35/mo (Full + Writer Queue) | 125/mo (+ Bulk Queue) | Unlimited |
| **Social & Video Studio** | Pick 2 channels (4 posts/mo) | Pick 3 channels (30 posts/mo) | All 10 channels (300 posts/mo) | All 10 channels (900 posts/mo) | Unlimited |
| **Email Newsletter** | Locked (Pro+) | Locked (Pro+) | Unlocked (25 / mo) | Unlocked (75 / mo) | Unlimited |
| **Editorial Planner** | Locked (Pro+) | Locked (Pro+) | Unlocked (3 sites) | Unlocked (15 sites) | Unlimited |
| **SEO Audits (3 Workbenches)** | 1/bench (Top 3 issues; AI Fixes locked) | 5/bench (Full issues; AI Fixes locked) | 15/bench + AI 1-Click Fixes | 50/bench + AI 1-Click Fixes | Unlimited |
| **650+ Prompt Vault** | 10 prompts visible (rest redacted) | 50 prompts visible (rest redacted) | All 650+ unlocked + 1-Click Run | All 650+ + Custom Prompts | Unlimited |
| **DoIt AI Copilot** | 15 msgs / mo | 125 msgs / mo | 300 msgs / mo | 1,000 msgs / mo | Unlimited |
| **90+ Standalone `/tools/*`** | Free (rate-limited) | Higher speed | Priority + Send to Studio | Priority + Send to Studio | Unlimited |

---

## 2. Zero-Trust Anti-Abuse & Security Architecture

1. **Zero Client Trust:** Never trust `body.planTier` or `body.userId` in API routes. Resolve `user_id` strictly from verified Supabase JWT (`auth.uid()`) and resolve `plan_tier` strictly from `public.studio_user_entitlements`.
2. **Atomic Concurrency Lock:** All quota consumption runs through `public.consume_studio_action_quota` (`SELECT ... FOR UPDATE`, `service_role` only) paired with Durable Object `WRITER_JOBS` single-flight locks (max 1 active article generation per user).
3. **Append-Only Quotas:** Deleting drafts, articles, or connected sites never decrements `studio_monthly_quotas`.
4. **Anti-Domain-Recycling:** `public.studio_domain_free_usage` tracks normalized root domains (`example.com`) across all Free accounts so the same domain cannot farm infinite free articles across multiple Google accounts.
5. **Server-Side Redaction (`partitionVisibleAndLocked()`):** Locked Keyword rows (`6+` on Free), locked Prompt Vault cards (`11+` on Free, `51+` on Starter), and locked SEO issues/AI fix patches are stripped server-side before JSON leaves the API.
6. **Pooled Encrypted AI Key Vault (`studio_ai_provider_keys`):** Central AES-256-GCM encrypted provider keys managed in Admin Studio, separating `free_lane`, `paid_lane`, and `fallback` keys with per-action token ceilings.
7. **Admin 1-Click Override Protection:** Switching any user's plan in Admin Studio (`free | starter | pro | agency | unlimited`) sets `source = 'admin_override'`, purges `STUDIO_CACHE_KV`, and prevents Paddle webhooks from overwriting manual overrides.
8. **Production Flags:** `AGENCY_UNLIMITED_TESTING=false` and `STUDIO_BILLING_ENFORCEMENT=true` in production.

---

## 3. Six-Phase Rollout Tracker

- [x] **Phase 1:** Supabase Schema, RLS, Atomic Quota RPCs (`20261212_studio_monetization_v2.sql`) & Master Spec.
- [x] **Phase 2:** Central `lib/billing/studio-plans.ts`, Zero-Trust API Enforcement, Server Redaction (`partitionVisibleAndLocked()`), and Pooled AI Key Router.
- [x] **Phase 3:** Studio Sidebar Live Quota Widget, `/studio/usage` Dashboard, and Amber `#F59E0B` Locked/Blurred/Exhausted States.
- [x] **Phase 4:** Public `/pricing` Page, `/features` Tier Badges, Paddle Overlay Checkout & Signature-Verified `/api/billing/paddle-webhook`.
- [x] **Phase 5:** Admin Studio (`admin-repo`) Free vs. Paid Views, 1-Click Plan Override (`free/starter/pro/agency/unlimited`), AI Key Pool Manager & Abuse Queue.
- [x] **Phase 6:** End-to-End 8-Point Security, Bypass, TypeScript & Build Verification Audit.
