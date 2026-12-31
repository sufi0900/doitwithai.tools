# ContentGrit V8.6 — Sprint 1: LinkedIn Content Authority (`CA`) Rubric & Effort-Tracking Spec

**Status:** Locked V8.6 Platform Specification (Sprint 1 of 7)  
**Parent Engine:** [`00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md`](./00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md)  
**Target Brand:** ContentGrit (`contentgrit.com` / `doitwithai.tools/studio`)  
**Platforms Covered:** LinkedIn Personal Profiles & Company Pages — Text/Image Posts, PDF Document Carousels, and LinkedIn Articles/Newsletters  
**Last Researched & Verified:** December 31, 2026

---

## 1. Executive Summary & 2026–2027 LinkedIn Platform Reality

LinkedIn in late 2026 is the single highest-intent B2B distribution channel for ContentGrit's core ICP (founders, SEO operators, agencies, consultants, and SaaS teams) — and the platform where the "AI slop vs. verified human expertise" divide has become an explicit ranking and user-feedback factor.

### Verified 2025–2026 LinkedIn Research Baseline

| Signal / Policy | Verified 2025–2026 Fact | Strategic Implication for ContentGrit `CA` |
| :--- | :--- | :--- |
| **March 2026 Feed Ranking Overhaul** | LinkedIn replaced its legacy multi-model chain with a two-stage **LLM-based retrieval + Generative Recommender** sequence model that reads each post alongside the author's profile (Headline, About, Experience) and 1,000+ past reader interactions to predict **long dwell vs. skip**, **saves (~4x like weight)**, and **substantive comments (~2x like weight; threaded replies up to 2.4x reach)** ([ZoomSphere, Nov 2026](https://www.zoomsphere.com/blog/linkedin-algorithm-2026-why-generic-ai-content-kills-your-organic-reach); [Okara, Oct 2026](https://okara.ai/blog/linkedin-algorithm); [Meet-Lea, May 2026](https://meet-lea.com/en/blog/linkedin-algorithm-explained)). | `CA` must score **profile-topic alignment**, **save-worthy frameworks/artifacts**, and **specific lived proof** — not raw word counts or engagement bait. |
| **AI Slop Crackdown (May–Sep 2026)** | In May–June 2026, LinkedIn deployed a generic-AI classifier (94% test accuracy) restricting perspective-free AI posts from spreading beyond immediate networks. In Aug–Sep 2026, LinkedIn launched the **"Seems like AI slop" feedback button** (1M+ users in 2 weeks; **−40% views** on flagged slop). Independent AuthoredUp data (2025–2026) shows AI-generated posts average **−30% reach** and **−55% engagement** vs. human-written posts ([Okara, Oct 2026](https://okara.ai/blog/linkedin-algorithm); [AuthoredUp, Sep 2026](https://authoredup.com/blog/linkedin-trends)). | LinkedIn does **not** ban AI assistance — it punishes generic, unedited, perspective-free output. ContentGrit's `Grit Miner` (Mode B1) directly proves the opposite: human-directed research, real editing, and original evidence. |
| **Format Performance Hierarchy** | **PDF Document Carousels** are the #1 organic format (**1.39x reach multiplier**, **1.72x** for top 5% profiles, **1.30x engagement**, ~6.6% engagement rate), while video fell to **0.86x reach (−36% YoY)**. Personal profiles earn ~5x the engagement of Company Pages (~2% of feed). Collaborative Posts (July 2026) allow co-publishing with up to 5 members/Pages ([AuthoredUp, Sep 2026](https://authoredup.com/blog/linkedin-trends); [ZoomSphere, Nov 2026](https://www.zoomsphere.com/blog/linkedin-algorithm-2026-why-generic-ai-content-kills-your-organic-reach)). | PDF Carousels require dedicated slide-level forensic checks (slide count, text density, original charts/screenshots, final-slide proof QR) rather than flat text scoring. |
| **External Link Reach Suppression** | AuthoredUp's 2025–2026 datasets confirm single external links in the post body yield the **lowest median reach** on LinkedIn; placing the link in the **first comment** preserves normal feed distribution ([AuthoredUp, Sep 2026](https://authoredup.com/blog/linkedin-trends); [Okara, Oct 2026](https://okara.ai/blog/linkedin-algorithm)). | ContentGrit must **never** tell creators to paste `contentgrit.com/receipt/...` inside the main LinkedIn post body. Use the **Zero-Reach-Penalty Proof Playbook** (Section 7). |
| **C2PA Content Credentials (`CR` Pin)** | LinkedIn reads embedded C2PA manifests on uploaded images/videos and displays the clickable **`CR` pin** ("Content credentials label added"). In Indicator's March 2026 audit (200+ AI assets), LinkedIn labeled **67%** (joint best among platforms). The same `CR` pin appears for **both** AI-generated tools and camera-captured hardware (Pixel 10, Galaxy S25, Nikon Z6 III) or minor Photoshop Generative Fill edits; clicking it reveals the underlying assertion ([InstantStudio, Dec 2026](https://www.instantstudio.ai/blog/linkedin-content-credentials-label/); [PrivyClean, 2026](https://www.privyclean.app/linkedin-content-credentials-badge)). | ContentGrit inspects C2PA manifests at `$0` **before** upload so authentic camera/screenshot assets earn full `S_media` credit while AI-generated visuals are transparently classified without false-positive penalties. |
| **Free Identity & Workplace Verification** | LinkedIn offers free identity verification via **Persona** (NFC e-passport outside North America), **CLEAR** (US/CA/MX), and **Work Email** (365-day renewal). Verified members average **+60% profile views**, **+50% comments/reactions**, and **+30% messages**. Verification cannot be bought ([CLEAR](https://www.clearme.com/partner-detail-pages/linkedin); [Exeedin, Dec 2026](https://www.exeedin.com/post/how-to-get-verified-on-linkedin)). | Verified identity / workplace status and `OpenID Connect` account binding feed directly into `S_author` (Section 3). |
| **Strict Anti-Scraping & Extension Enforcement** | LinkedIn User Agreement **Section 8.2** bans automated scraping/copying regardless of public visibility. Enforcement escalated sharply in 2025–2026: **Proxycurl shut down (July 4, 2025)** under permanent injunction, **Apollo.io & Seamless.AI removed (Mar 6, 2025)**, **LinkedIn v. ProAPIs filed (Oct 3, 2025)**, **HeyReach page removed (Mar 25, 2026)**, and **LinkedIn client-side browser extension scanning reported (April 2026)**. Official API `r_member_social` is **closed**; open self-serve scopes are strictly `Sign In with LinkedIn (OpenID Connect)` and `w_member_social` (posting to own profile). Member social data cannot be cached >48 hours ([Unipile, 2026](https://www.unipile.com/is-linkedin-scraping-legal/); [Bundle.social, Dec 2026](https://bundle.social/blog/linkedin-api-pricing)). | **Hard Architecture Lock:** ContentGrit will **NEVER** scrape `linkedin.com`, never touch Voyager private endpoints, and **never inject content scripts into `linkedin.com`** in V2 Chrome MV3. All LinkedIn ingestion is 100% user-submitted (paste/upload/Grit Miner) or sanctioned `OpenID Connect` + `w_member_social` API. |

---

## 2. Supported LinkedIn Sub-Formats & Shared Engine Overrides

LinkedIn hosts three structurally different content formats. All three inherit Sprint 0's master equation:

$$CA_{\text{raw}} = S_{\text{evidence}} + S_{\text{media}} + S_{\text{originality}} + S_{\text{process}} + S_{\text{author}} - P_{\text{polish}} - P_{\text{gaming}}$$

$$CA_{\text{final}} = \text{clamp}\big(\text{round}(CA_{\text{raw}}),\ 0,\ CA_{\text{cap}}(\text{mode})\big)$$

### Sub-Format Constants Table

| Parameter | `linkedin_post` (Text / Single Image / Multi-Image) | `linkedin_carousel` (PDF / PPTX / DOCX Document Post) | `linkedin_article` (LinkedIn Article / Newsletter Edition) |
| :--- | :---: | :---: | :---: |
| **Bayesian `PCA` Format Weight ($w_i$)** | `1.0` | `1.1` *(elevated due to multi-slide synthesis)* | `1.2` *(matches long-form newsletter tier)* |
| **Mode A Cap (`Evidence-Verified`)** | `88` | `88` | `88` |
| **Mode B1 Cap (`Human-Directed & Edited`)** | `94` (`100` w/ verified original media/outcome) | `95` (`100` w/ verified original charts/screenshots) | `94` (`100` w/ verified original data/media) |
| **Mode B2 Cap (`Process + Evidence Verified`)** | `100` | `100` | `100` |
| **Human Word Floor ($W_{\min}$ for `S_process`)** | `35` human prompt/draft words | `50` human prompt/draft words | `120` human prompt/draft words |
| **Target Word Saturation ($W_{\text{sat}}$ in $\log$ curve)** | `250` human words | `400` human words | `900` human words |
| **Target Turn Saturation ($T_{\text{sat}}$)** | `5` substantive turns | `7` substantive turns | `10` substantive turns |
| **Target Active Time Saturation ($M_{\text{sat}}$, Mode B2)** | `12` active minutes | `25` active minutes | `45` active minutes |
| **Minimum Substantive Length (Pre-Analyzer)** | `40` words (below 40 words = `micro_note`, ineligible for full `CA` badge) | `4` slides & `80` extracted words (max `300` pages / `100 MB` LinkedIn limit) | `400` words |
| **Engagement Pod / Recycled Template Penalty Cap** | Up to `-20` pts | Up to `-20` pts | Up to `-20` pts |

---

## 3. 100-Point LinkedIn `CA` Scoring Rubric

Every LinkedIn asset is scored across Sprint 0's **5 positive pillars (100 points total)** minus **2 penalty pools**. Notice how pillar caps shift slightly for `linkedin_carousel` (where visual artifacts carry more weight) vs. `linkedin_post` and `linkedin_article`.

### Pillar Weight Allocation by LinkedIn Sub-Format

| Pillar | `linkedin_post` | `linkedin_carousel` | `linkedin_article` | Primary Verification Layer |
| :--- | :---: | :---: | :---: | :--- |
| **1. `S_evidence` (Verifiable Proof & Concrete Specifics)** | `26` | `24` | `30` | Layer 1 Deterministic + Layer 2 LLM Judge |
| **2. `S_media` (Original Visuals, Screenshots & Document Craft)** | `14` | `24` | `14` | Layer 1 `$0` Forensics (C2PA / EXIF / PDF) |
| **3. `S_originality` (First-Hand Perspective & Information Gain)** | `22` | `18` | `22` | Layer 2 LLM Judge + Semantic Delta |
| **4. `S_process` (Verified Human Effort & Research Telemetry)** | `24` | `22` | `22` | Sprint 0 `S_process` Engine (Mode A/B1/B2) |
| **5. `S_author` (Verified Identity & Domain-Profile Fit)** | `14` | `12` | `12` | LinkedIn OAuth / Profile Verification |
| **Total Positive Ceiling** | **`100`** | **`100`** | **`100`** | — |
| **`P_polish` (LinkedIn Broetry & AI-Slop Cliché Penalty)** | `0` to `-15` | `0` to `-15` | `0` to `-15` | Layer 1 Deterministic Regex + Burstiness |
| **`P_gaming` (Anti-Gaming, Copy-Paste & Fabrication Penalty)** | `0` to `-35` | `0` to `-35` | `0` to `-35` | Sprint 0 Anti-Gaming Walls |

---

### Detailed Criterion Breakdown

#### Pillar 1: `S_evidence` — Verifiable Proof & Concrete Specifics (`24–30 pts`)
Measures whether the post is anchored in falsifiable reality rather than platitudes.
- **Concrete Operational Metrics & Timeframes (`0–10 pts`):** Specific numbers tied to real units, cohorts, and dates (e.g., *"Migrated 42 client pages in Q3 2026; median LCP dropped from 3.4s to 1.6s"*). Unanchored hype numbers (*"10x your revenue fast!"*) score `0`.
- **Named Tools, Constraints, Failures & Trade-Offs (`0–8 pts`):** Names actual systems, budgets, edge cases, or what broke before the solution worked. LinkedIn's March 2026 LLM ranker heavily rewards practitioner trade-offs over generic "5 tips" lists.
- **Verifiable Citations / Source Trail (`0–6 pts` on Posts/Carousels; `0–12 pts` on Articles):** External studies, primary documentation, or verifiable artifacts referenced either inline (Articles), via slide footnotes (Carousels), or inside the companion Grit Session / first-comment proof card (Posts — so creators are **never** penalized for avoiding in-body external links!).

#### Pillar 2: `S_media` — Original Visuals, Screenshots & Document Craft (`14 pts` Posts/Articles; `24 pts` Carousels)
Evaluates visual proof at `$0` using Sprint 0's deterministic media forensics pipeline:
- **Original Proof Artifacts (`0–10 pts` Posts/Articles; `0–14 pts` Carousels):** Real product screenshots, analytics dashboards (GSC, GA4, Stripe, GitHub diffs, terminal outputs), whiteboard/camera photos, or bespoke data charts with real axis values.
  - **C2PA Hardware / Camera Capture Bonus (`+3 pts` within pillar cap):** Valid C2PA signature from hardware capture (e.g., Pixel 10, Galaxy S25, Nikon/Leica/Sony) or authenticated screen-capture workflow.
  - **C2PA AI-Generated Disclosure Handling (`0` penalty, transparent tag):** If an image carries a C2PA `c2pa.actions` assertion for `trainedAlgorithmicMedia`, ContentGrit **does not penalize** honest disclosure when used as an editorial illustration alongside human text, but caps `S_media` for that asset at `4/14` (cannot claim "original photographic/data proof" points).
  - **Unverified Stock / Generic AI Graphic (`0–2 pts`):** Decorative stock photos or ungrounded AI art add minimal authority proof.
- **Carousel Structural Craft (`0–10 pts`, `linkedin_carousel` only):**
  - Optimal scannable slide count (`6–15` slides = full credit; `<4` slides = capped at `3`; `>25` bloated slides = `-2`).
  - Readable word density per slide (`15–65` words/slide median — avoids unreadable dense PDF walls and empty 3-word filler slides).
  - Progressive narrative arc (Hook Slide → Problem/Evidence Slides → Framework/Takeaway → Clean Attribution/Proof Slide).

#### Pillar 3: `S_originality` — First-Hand Perspective & Information Gain (`18–22 pts`)
Directly mirrors LinkedIn's 2026 anti-slop classifier by scoring what only *this* author could credibly write:
- **Clear Stance / Non-Obvious Thesis (`0–8 pts`):** Takes a defensible, specific point of view rather than hedged "it depends / both sides are important" LLM mush.
- **Lived First-Person Mechanism (`0–8 pts` Posts/Articles; `0–6 pts` Carousels):** Demonstrates *how* the author ran an experiment, solved a client bottleneck, or discovered a counterintuitive pattern.
- **Save-Worthiness / Reusable Utility (`0–6 pts` Posts/Articles; `0–4 pts` Carousels):** Contains a concrete checklist, decision matrix, formula, code/prompt snippet, or teardown worth bookmarking (aligning with LinkedIn's ~4x save weight).

#### Pillar 4: `S_process` — Verified Human Effort & Research Telemetry (`22–24 pts`)
Computed directly by **Sprint 0's `S_process` Logarithmic Engine**, scaled to the sub-format's pillar cap ($P_{\max} \in \{22, 24\}$):

$$S_{\text{process}} = P_{\max} \cdot \Big(w_w f_{\text{words}} + w_t f_{\text{turns}} + w_m f_{\text{time}} + w_e f_{\text{edit}}\Big)$$

- **Mode A (External Paste / No Session Attached):** `S_process` is capped at **`8 / 24`** (`33%` of pillar), inferred conservatively from structural specificity and non-templated drafting evidence — keeping total Mode A score strictly `<= 88/100` (`Evidence-Verified`).
- **Mode B1 (`Grit Miner` — ChatGPT / Claude / Gemini Share Link or Transcript Paste):** Active dwell time is not observed, so Sprint 0 automatically redistributes weights to **`0.40 * f_words + 0.35 * f_turns + 0.25 * f_edit`**. Full `24/24` pillar credit is unlocked when the creator demonstrates iterative multi-turn interrogation (meeting $W_{\min}$, pushing back on AI drafts, injecting real client/project facts, and materially editing the final LinkedIn post with edit delta $\ge 0.25$).
- **Mode B2 (`CA Proof Companion` Chrome MV3):** Full 4-factor telemetry (`0.30 / 0.25 / 0.25 / 0.20`) tracking active research/drafting time across AI chat tabs and drafting tools (Google Docs, Notion, ContentGrit Studio) — **never** scraping `linkedin.com`.

#### Pillar 5: `S_author` — Verified Identity & Domain-Profile Fit (`12–14 pts`)
Reflects LinkedIn's 2025–2026 shift where **author profile relevance directly impacts post ranking**:
- **Authenticated Ownership (`0–5 pts`):** Verified via `Sign In with LinkedIn (OpenID Connect)` (`sub` + profile name match) or signed `contentgrit.com` author profile link (`+5`). Unauthenticated anonymous paste scores `0`.
- **LinkedIn Verification Status (`0–4 pts`):** Verified Identity (Persona/CLEAR) or Verified Workplace badge confirmed via official `Verified on LinkedIn` API (once approved) or user-verified profile attestation (`+4`).
- **Topic-to-Profile Domain Alignment (`0–5 pts` Posts; `0–3 pts` Carousels/Articles):** Semantic cosine alignment between the post's core topic and the author's stated role, headline, and past verified `ca_receipts` (`>= 0.45` = full credit). Prevents ghostwritten off-domain spam from masquerading as practitioner authority.

---

## 4. V1 Easy-Start vs. V2 Effort Tracking Architecture (100% LinkedIn ToS-Safe)

Because LinkedIn actively enforces **Section 8.2** of its User Agreement (including the July 2025 Proxycurl injunction and April 2026 client-side extension scanning), ContentGrit enforces a **Zero-LinkedIn-Scraping / Zero-LinkedIn-DOM-Injection Firewall** across all versions.

### V1 Easy-Start Flow (`$0` Friction, Zero Extension Required — Ships First)

1. **Path 1 — Mode A (Quick Audit, <15 seconds):**
   - Creator pastes their LinkedIn post text (or LinkedIn Article text) and/or uploads their PDF carousel + images into `contentgrit.com/content-authority` (or `/studio`).
   - Optionally pastes the public LinkedIn post URL (`https://www.linkedin.com/posts/...` or `.../feed/update/urn:li:activity:...`) **purely as a clickable canonical reference link** on the receipt — ContentGrit's server **never scrapes or fetches** the LinkedIn URL.
   - Output: `Evidence-Verified` badge (max `88/100`).
2. **Path 2 — Mode B1 (`Grit Miner` Chat-to-LinkedIn Workflow, <30 seconds):**
   - Creator researches and drafts their LinkedIn post or carousel in **ChatGPT, Claude, Gemini, or Perplexity** as they already do.
   - Creator pastes their **public AI chat share link** (or copies the raw conversation transcript) alongside their final LinkedIn post/PDF into `/grit-miner`.
   - `Grit Miner` parses only the user's own turns (`human_words`, `turns`, topic-coherence, pushback/refinement signals), diffs the AI's last draft against the final published LinkedIn text (`edit_delta`), and generates a tamper-proof `ca_receipt`.
   - Output: `Human-Directed & Edited` badge (max `94/100`; up to `100/100` when paired with verified original screenshots/data/C2PA hardware media).
3. **Optional Official LinkedIn Publish Rail (`w_member_social`, 100% Sanctioned):**
   - Inside ContentGrit Studio, creators can authenticate via LinkedIn's free, self-serve **OpenID Connect + `Share on LinkedIn` (`w_member_social`)** API to publish their verified post directly to their own personal profile — automatically binding the returned LinkedIn Post URN (`urn:li:share:...` / `urn:li:ugcPost:...`) to their `ca_receipt` with cryptographic certainty and **zero scraping**.
   - *Compliance guardrails:* Access tokens expire every 60 days (clean re-auth prompt); ContentGrit stores **only** the creator's own submitted text and returned post URN (never caches other members' profiles or feeds beyond LinkedIn's 24h/48h rules); never charges an incremental fee specifically for LinkedIn API access (API Terms Section 8.2).

### V2 Scaling Flow (`CA Proof Companion` Chrome MV3 Extension)

- **Strict Domain Allowlist (`activeTab` + Opt-In Research/Drafting Domains Only):**
  - Tracks active research and drafting telemetry on: `chatgpt.com`, `claude.ai`, `gemini.google.com`, `perplexity.ai`, `docs.google.com`, `notion.so`, and `doitwithai.tools` / `contentgrit.com`.
  - **Hard Blocklist:** `linkedin.com` and `*.linkedin.com` are **explicitly excluded** from `host_permissions` and `content_scripts` in `manifest.json`. Zero DOM reads, zero keystroke hooks, zero network interception on LinkedIn — making ContentGrit immune to LinkedIn's client-side extension scanners and 100% compliant with Section 8.2.
- **One-Click Handoff:** When the creator finishes drafting in Studio/Docs/ChatGPT, the extension seals the `grit_session` (HMAC-SHA256 signed telemetry summary — never raw keystrokes) and copies both the final LinkedIn post and the **First-Comment Proof Snippet** to the clipboard.

---

## 5. PDF Carousel & Visual Asset Forensics (`$0` Deterministic Layer)

Because PDF Document Carousels generate **1.39x–1.72x reach** on LinkedIn and are publicly downloadable, ContentGrit runs a zero-LLM deterministic pipeline (`$0.000/check`) on every uploaded PDF/image before invoking Layer 2:

1. **PDF Structure & Slide Parser (`pdfplumber` / `pypdf` / Cloudflare Worker PDF parser):**
   - Validates LinkedIn native specs (`<= 100 MB`, `<= 300 pages`, recommended 1:1 `1080×1080` or 4:5 `1080×1350` portrait aspect ratio).
   - Extracts per-slide text, computes `median_words_per_slide`, `slide_count`, and checks for duplicate/template-boilerplate slides.
   - Detects embedded vector charts/tables vs. rasterized screenshots vs. text-only minimalist slides.
2. **Embedded Image & C2PA Manifest Inspector (`c2pa-rs` / `c2pa-node`):**
   - Scans every uploaded image and every image embedded inside a PDF carousel for `c2pa.claim` / `c2pa.signature` boxes.
   - Classifies each visual into one of 4 deterministic provenance states:
     - `C2PA_HARDWARE_VERIFIED` (Camera/phone hardware signer — full `S_media` bonus).
     - `C2PA_AI_DISCLOSED` (`trainedAlgorithmicMedia` assertion present — honest disclosure badge, no penalty, capped at editorial illustration points).
     - `ORIGINAL_SCREENSHOT_OR_CHART` (UI/dashboard/chart structure detected via aspect ratio + text/grid OCR + perceptual hash uniqueness against stock templates).
     - `UNVERIFIED_OR_STOCK` (No provenance, generic stock/AI visual — minimal `S_media` credit).
3. **Pre-Publish `CR` Badge Preview (Value-Add UX):**
   - Warns creators *before* uploading to LinkedIn if a real photo accidentally carries a Photoshop Generative Fill C2PA manifest that will trigger LinkedIn's `CR` pin unexpectedly.

---

## 6. LinkedIn Anti-Slop & Anti-Gaming Detection Rules

### `P_polish` — LinkedIn Broetry & AI-Slop Penalty (`0` to `-15 pts`)
Applied deterministically in Layer 1 (`$0.000`), calibrated **strictly with Stanford HAI non-native English fairness guardrails** (never penalizes simple grammar, formal transitions, or low-perplexity ESL phrasing — penalizes *performative LinkedIn slop patterns*):

| Slop Pattern | Deterministic Trigger | Penalty |
| :--- | :--- | :---: |
| **Broetry Hook Cliché Stack** | Matches `>= 2` banned LinkedIn opener templates (*"Unpopular opinion:"*, *"Let that sink in."*, *"Read that again."*, *"I used to think X. Then Y happened. Here's what it taught me about B2B SaaS:"*, *"Here's the brutal truth:"*) | `-4` pts |
| **Hollow AI Corporate Filler Density** | `>= 4` empty buzzword phrases per 200 words (*"in today's fast-paced digital landscape"*, *"game-changer"*, *"delve into"*, *"unlock the power of"*, *"it's not just X, it's Y"*) with zero concrete metrics | `-5` pts |
| **Engagement-Bait CTA** | Explicit comment-farming triggers (*"Comment 'PLAYBOOK' and I'll DM you"*, *"Agree? Repost to help your network!"*, *"Tag 3 founders who need this"*) | `-4` pts |
| **One-Sentence-Per-Line Fatigue** | `> 80%` single-line paragraphs with `< 8` words/line across `> 12` lines and zero data/examples (pure artificial "see more" padding) | `-2` pts |

*(Cap: `P_polish` cannot exceed `-15` pts total.)*

### `P_gaming` — LinkedIn Anti-Gaming Walls (`0` to `-35 pts`)
Inherits all Sprint 0 anti-gaming rules plus three LinkedIn-specific checks:

1. **1-Turn Raw Prompt Dump (`Hard Reject` for Mode B1/B2):** Session with `1` user turn or `< 35` human words (`< 50` for carousels, `< 120` for articles) cannot claim Mode B1/B2; downgraded to Mode A (`-10` penalty if submitted as "human-crafted").
2. **Zero-Edit AI Paste (`edit_delta < 0.08`):** Final LinkedIn post is `> 92%` identical to the AI's last message → **`-10` pts** + `S_process` capped at `25%`.
3. **Recycled Viral Template Clone:** Shingle/embedding similarity `>= 0.85` against known viral LinkedIn hook-and-body swipe-file templates with only noun-swaps → **`-15` pts**.
4. **Fabricated Metric Contradiction:** Final post claims specific metrics (e.g., *"$480k ARR in 30 days"*) that directly contradict or never existed in the linked `Grit Miner` research session (AI hallucinated a fake case study and user kept it verbatim) → **`-15` pts** + `Unverified Claim` warning flag on receipt.

---

## 7. Zero-Reach-Penalty Proof Sharing Playbook

Because AuthoredUp's 2025–2026 benchmarks show in-body external links suppress median LinkedIn reach, ContentGrit ships **four native proof-sharing patterns** generated automatically alongside every `ca_receipt`:

1. **First-Comment Proof Card (Recommended for Text/Image Posts):**
   - Keep the LinkedIn post body **100% link-free**.
   - Creator posts a clean 1-line first comment (auto-copied by ContentGrit):
     > *Research trail, original screenshots & verified effort receipt (CA 91/100): `contentgrit.com/r/<short_id>`*
   - Zero feed-reach penalty; high-intent prospects and B2B buyers click straight to the interactive receipt.
2. **PDF Carousel Final-Slide QR + Short-URL (Recommended for Carousels):**
   - ContentGrit auto-generates a crisp vector **Proof Stamp** (QR code + `CA 93/100 • Mode B1 Verified` + `contentgrit.com/r/<short_id>`) sized for the bottom-right corner of the carousel's final slide.
   - Zero external link in post body; boosts saves and downloads while turning every shared PDF into a permanent trust badge.
3. **LinkedIn Profile "Featured" Portfolio Slot (`PCA` Card):**
   - Creators pin their live `contentgrit.com/u/<handle>` **Profile Content Authority (`PCA`)** card in their LinkedIn **Featured** section so every profile visitor (including recruiters, enterprise buyers, and podcast hosts) sees their Bayesian `PCA` score and verified work history.
4. **LinkedIn Articles & Newsletters (Inline Proof Footer):**
   - Long-form LinkedIn Articles do not suffer the same short-feed link penalty; creators embed a 1-line **"Verified Human-Directed Research Receipt"** link at the bottom of the article next to sources.

---

## 8. Database Payload Extensions & API Contract

Sprint 1 requires **zero new database tables**. All LinkedIn-specific signals live inside Sprint 0's `ca_receipts.platform_metadata` (`JSONB`) and `grit_sessions.telemetry_summary` (`JSONB`).

```typescript
export type LinkedInSubFormat =
  | 'linkedin_post'
  | 'linkedin_carousel'
  | 'linkedin_article';

export interface LinkedInReceiptMetadata {
  platform: 'linkedin';
  sub_format: LinkedInSubFormat;
  canonical_post_url?: string;          // User-supplied reference only; NEVER scraped
  linkedin_urn?: string;                // Populated only if published via official w_member_social API
  author_verification: {
    oidc_bound: boolean;                // Authenticated via Sign In with LinkedIn (OpenID Connect)
    linkedin_identity_verified: boolean;// Persona / CLEAR / Workplace verified status
    profile_topic_cosine: number;       // 0.00 - 1.00 alignment with author headline/domain
  };
  carousel_forensics?: {
    slide_count: number;
    file_size_mb: number;
    median_words_per_slide: number;
    original_chart_or_screenshot_slides: number;
    has_proof_qr_slide: boolean;
  };
  media_provenance: Array<{
    asset_hash: string;
    classification:
      | 'C2PA_HARDWARE_VERIFIED'
      | 'C2PA_AI_DISCLOSED'
      | 'ORIGINAL_SCREENSHOT_OR_CHART'
      | 'UNVERIFIED_OR_STOCK';
    c2pa_signer?: string;
  }>;
  anti_slop_flags: {
    broetry_cliche_count: number;
    corporate_filler_density: number;
    engagement_bait_detected: boolean;
    one_line_padding_ratio: number;
    esl_fairness_guard_applied: boolean;
  };
  proof_sharing_mode:
    | 'first_comment'
    | 'carousel_final_slide_qr'
    | 'article_footer'
    | 'profile_featured';
}
```

### Cost Envelope Verification (Sprint 1 Compliance)
- **Layer 1 Deterministic Pre-Analyzer + PDF/C2PA Forensics:** **`$0.000`** (runs in Worker / local WASM).
- **Layer 2 LLM Judge (Evidence + Originality + Anti-Fabrication Check):** **`$0.002`–`$0.004`** per LinkedIn check.
- **Mode B1 `Grit Miner` Transcript Extraction:** **`$0.003`–`$0.006`** per session (short-form transcripts are compact; subject to Sprint 0's `5/hr` velocity cap).

---

## 9. Golden Calibration Test Suite (6 LinkedIn Test Cases)

Every scoring change to the LinkedIn rubric MUST pass these 6 deterministic + judge calibration benchmarks before deployment:

| # | Test Case Scenario | Mode & Sub-Format | Expected Pillar Breakdown (`Ev / Med / Orig / Proc / Auth`) | Penalties (`Pol / Gam`) | Target `CA` Band | Expected Verdict |
| :-: | :--- | :--- | :---: | :---: | :---: | :--- |
| **1** | **1-Prompt AI Broetry Slop:** User prompts ChatGPT *"Write a viral LinkedIn post about AI SEO"* (1 turn, 9 words), pastes raw output with *"Unpopular opinion:"* + *"Comment 'SEO' below!"*, no visuals. | Mode B1 → Downgraded to Mode A (`linkedin_post`) | `3 / 0 / 2 / 0 / 5` | `-11 / -10` | **`0–10`** *(clamped at `0`)* | **Rejected / AI Slop** |
| **2** | **High-Effort Founder Post (V1 Easy-Start):** Founder runs 6-turn Claude session (280 human words, pushes back twice), rewrites 45% in own voice, shares Q3 client migration metrics + 1 original GSC screenshot, OIDC-verified, link in first comment. | Mode B1 (`linkedin_post`) | `23 / 11 / 19 / 21 / 12` | `0 / 0` | **`84–90`** | **Human-Directed & Edited** |
| **3** | **Original Data PDF Carousel:** 11-slide PDF breakdown of 1,000-URL crawl study (median 38 words/slide, 4 original charts + 2 real screenshots, C2PA hardware headshot on cover, Mode B1 8-turn Grit session, final-slide QR stamp). | Mode B1 (`linkedin_carousel`) | `22 / 22 / 16 / 20 / 12` | `0 / 0` | **`90–95`** | **Human-Directed & Edited (High Authority)** |
| **4** | **LinkedIn Newsletter Deep Dive (V2 Extension):** 1,400-word technical teardown drafted over 42 active mins across Studio + Gemini + primary docs via `CA Proof Companion`, 3 original benchmarks, Persona-verified author. | Mode B2 (`linkedin_article`) | `28 / 12 / 20 / 21 / 12` | `0 / 0` | **`91–96`** | **Process + Evidence Verified** |
| **5** | **Non-Native English Engineer Post (Fairness Guard):** Pakistani/Indian SEO engineer writes concise, slightly formal English post detailing a real Cloudflare Worker caching fix with exact latency logs & terminal screenshot; pasted without AI chat (Mode A). | Mode A (`linkedin_post`) | `22 / 11 / 17 / 7 / 11` | `0 / 0` | **`66–74`** *(zero ESL false-positive penalty)* | **Evidence-Verified** |
| **6** | **Hallucinated Case Study / Zero-Edit Gaming:** User runs 4-turn ChatGPT session, accepts AI-invented *"$320K pipeline in 14 days"* case study verbatim (`edit_delta = 0.03`), attaches generic AI stock graphic. | Mode B1 (`linkedin_post`) | `6 / 2 / 5 / 4 / 5` | `-4 / -25` | **`0–12`** *(clamped at `0`)* | **Gaming / Unverified Claim Flag** |
