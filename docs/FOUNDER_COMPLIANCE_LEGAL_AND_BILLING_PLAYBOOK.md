# Founder Compliance, Legal, Billing & AI Safety Playbook (`doitwithai.tools`)

**Locked Date:** December 13, 2026  
**Operator / Sole Proprietor:** Sufian Mustafa (`support@doitwithai.tools`)  
**Status:** Active Founder Reference & Production Launch Baseline

---

## 1. Paddle Merchant of Record (MoR) Rules & Why Verification Exists

- **What Paddle is:** Paddle is a private **Merchant of Record (MoR)**—not a government authority. When a customer buys a plan on `doitwithai.tools`, Paddle legally acts as the reseller of record, appears on the buyer's statement, collects/remits VAT and sales tax in 200+ countries, handles PCI compliance, screens for stolen cards/card-testing attacks, and manages chargeback disputes.
- **Why Paddle asks for ID, address, and legal pages:** Banks, card networks (Visa/Mastercard), and financial regulators enforce strict AML/KYC and consumer-protection rules on Paddle.
- **Automated vs. human review:** Most domain submissions and Sumsub ID checks are approved automatically (often in ~10 minutes). Manual human review only happens if flagged (typically 5–7 business days for Domain Review, 1–3 business days for Identity). Individuals/sole traders **skip** corporate business-registration verification.
- **Chargeback threshold (Critical Founder Rule):** Keep monthly chargebacks **below 0.65%** of dollar volume. Easy 1-click cancellation (Paddle Customer Portal) + honoring the 14-day refund window prevents "friendly fraud" disputes.
- **If migrating to Stripe later:** Stripe requires the same KYC and legal pages, plus you take on global sales tax/VAT registration and filings yourself (unless using Stripe's MoR subsidiary). Writing clean legal pages now works for both Paddle and Stripe.

---

## 2. Billing UX & Email Rules

- **What Paddle handles automatically:** Checkout overlay, global tax/VAT, PDF tax invoices, payment receipts, renewal/cancellation emails, failed-payment recovery (dunning), and the hosted **Paddle Customer Portal**.
- **What we built in `doitwithai.tools`:**
  - `POST /api/billing/portal`: Generates an authenticated Paddle Customer Portal session link using `provider_customer_id` + `provider_subscription_id` + `PADDLE_API_KEY`.
  - **Manage Billing & Invoices** button on `/studio/usage`: Gives paid users 1-click access to past transactions, PDF invoices, card updates, and self-serve cancellation.
  - Footer links in `components/Footer/index.tsx`: `/privacy`, `/terms-and-conditions`, and `/refund-policy` are all clearly linked site-wide for Paddle Domain Review.
- **Email consent rule (GDPR / UK PECR):**
  - **Transactional emails (Allowed without marketing opt-in):** Login/account verification, payment receipts, invoices, security alerts, quota notifications—must contain **zero** promotional pitches.
  - **Marketing newsletters (Strict Opt-In Only):** Never auto-subscribe users on sign-up and never use pre-ticked checkboxes. Always use an unchecked opt-in checkbox + an unsubscribe link in every marketing email.

---

## 3. Solo Founder Identity & Legal-vs-Marketing Separation

- **Solo founder identity is encouraged:** Listing **Sufian Mustafa** (sole proprietor of `doitwithai.tools`) inside `/terms-and-conditions`, `/privacy`, and `/refund-policy` satisfies Paddle's sole-trader verification and strengthens Google/AI E-E-A-T trust signals.
- **Strict separation rule:** Never put product quality boasts, founder storytelling, or competitor pricing comparisons inside legal pages—marketing claims in Terms can accidentally become legally binding warranties. Keep positioning on `/about`, `/features`, and `/pricing`.

---

## 4. Privacy & Data Governance: Workspace Content vs. `ai_evals`

Under GDPR/CCPA (including EDPB Opinion 28/2024), user prompts, saved outputs, and logs are in scope as personal data. We separate them cleanly:

1. **User Workspace Content** (articles, briefs, social posts, keyword clusters, Brand DNA, SEO audits, Copilot history):
   - **Legal basis:** Contract performance (needed to run the workspace the user signed up for).
   - **Ownership & retention:** User owns their content; retained until the user deletes the project or deletes their account.
2. **Background AI Quality Logs (`ai_evals`):**
   - **Legal basis & framing:** Strictly **Quality Assurance & Error/Hallucination Debugging**—**never** foundational AI model training.
   - **Retention:** Rolling **30-day** auto-purge (`retentionDays: 30` in `/api/studio/privacy-settings`).
   - **User control:** 1-click **AI Quality Logging** opt-out toggle in Studio settings.
3. **Sub-processors disclosed in `/privacy`:** Paddle.com, Supabase, Cloudflare, Google (Gemini API & Google Sign-In), and Groq API.

---

## 5. 4-Layer Illegal Content & Liability Shield (US & International)

1. **Legal Shield (`/terms-and-conditions`):** Strict Acceptable Use Policy (banning CSAM, terrorism/weapons, self-harm instructions, malware/phishing, card fraud, non-consensual intimate imagery, hate/violence incitement, and copyright infringement), immediate suspension/termination without refund for violations, user responsibility for published outputs, and DMCA/abuse contact (`support@doitwithai.tools`).
2. **Upstream AI Provider Safety:** Keep Google Gemini and Groq/Llama core safety filters active (never disable safety thresholds for severe harm categories).
3. **Backend Pre-Flight Moderation (`lib/safety/content-moderation.server.ts`):** Zero-latency deterministic guard wired into `/api/studio/copilot`, `/api/studio/social-generate`, `/api/studio/discover-keywords`, and `/api/writer-workspace/jobs` **before** quota consumption—returns HTTP `422` without charging quota and logs only structured metadata (`route`, `category`, `userId`, `timestamp`).
4. **Sign-In Consent Notice (`features/studio/AuthPageClient.tsx`):** Clear inline notice linking to `/terms-and-conditions` and `/privacy` right under Google Sign-In.

---

## 6. Production Go-Live Checklist (Paddle)

- [ ] Set `NEXT_PUBLIC_PADDLE_ENV=sandbox` and test checkout + webhook + `/api/billing/portal` end-to-end in Paddle Sandbox.
- [ ] Confirm `/terms-and-conditions`, `/privacy`, `/refund-policy`, `/pricing`, and `/features` are live over HTTPS and linked in the footer.
- [ ] Submit `doitwithai.tools` for live Paddle Domain Review + Sumsub Identity Verification.
- [ ] Switch production Cloudflare Worker secrets to live Paddle values: `NEXT_PUBLIC_PADDLE_ENV=production`, `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN`, `PADDLE_API_KEY`, `PADDLE_WEBHOOK_SECRET`, and all 6 `PADDLE_PRICE_*` IDs.
