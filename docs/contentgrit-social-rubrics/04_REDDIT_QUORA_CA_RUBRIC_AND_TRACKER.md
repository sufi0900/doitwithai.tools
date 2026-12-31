# ContentGrit V8.6 — Sprint 4: Reddit & Quora Content Authority (`CA`) Rubric & Effort-Tracking Spec

**Status:** Locked V8.6 Platform Specification (Sprint 4 of 7)  
**Parent Engine:** [`00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md`](./00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md)  
**Target Brand:** ContentGrit (`contentgrit.com` / `doitwithai.tools/studio`)  
**Platforms Covered:** Reddit (`reddit_post`, `reddit_comment`) & Quora (`quora_answer`)  
**Last Researched & Verified:** December 31, 2026

---

## 1. Executive Summary & 2026–2027 Reddit & Quora Platform Reality

Reddit and Quora are the two highest-stakes **community Q&A and AI-search citation channels** on the open web — and the two platforms where naive "drop a verification link in every post" SaaS growth tactics will **immediately get creators banned and get `contentgrit.com` domain-blacklisted**. Sprint 4 is engineered around two hard 2026 realities: **Reddit's complete shutdown of free RSS and unauthenticated APIs**, and a **Zero-Spam / Zero-Ban Proof-Sharing Architecture** that protects both the creator's account and ContentGrit's domain reputation.

### Verified 2025–2026 Reddit & Quora Research Baseline

| Signal / Policy | Verified 2025–2026 Fact | Strategic Implication for ContentGrit `CA` |
| :--- | :--- | :--- |
| **Reddit's 2026 RSS & Public API Shutdown** | Reddit returned `403 Forbidden` on unauthenticated `.json` endpoints on **May 30, 2026**, permanently terminated **RSS feeds on November 13, 2026**, and scheduled full **unauthenticated public API shutdown for March 2027** under its *Responsible Builder Policy* ([Metir AI, Oct 2026](https://www.metirai.com/blog/reddit-ends-rss-public-api-ai-scraping-2026); [Medium / Alex, Jun 2026](https://medium.com/@alex_79882/reddits-api-is-officially-dead-in-2026-here-s-what-i-use-instead-f88ee5b809c8)). | **Hard Ingestion Lock:** Zero `.json` scraping, zero Reddit RSS polling, and zero unauthenticated API calls. V1 runs 100% on **user-submitted paste + Mode B1 `Grit Miner`** (`$0.000` API cost). |
| **Reddit Automated Moderation & Domain Blacklisting** | AutoModerator handles **68.6%** of mod removals; Reddit's H2 2025 Transparency Report logged **3.18M account bans** (+21%), blocking ~23M spam views/day and catching ~25,000 spam posts/day via LLM detection (often in <5 seconds), plus ~100,000 undisclosed bot accounts removed/day (`u/spez`). Repeatedly posting a domain triggers **subreddit or sitewide URL blacklisting**. Many subreddits enforce the **90/10 rule**, strict affiliation disclosure (*"Full disclosure: I built this"*), or outright **AI-content bans** ([Diggit, Jul 2026](https://getdiggit.com/blog/reddit-self-promotion-rules); [RedShip, Jul 2026](https://redship.io/blog/reddit-self-promotion-rules)). | **Domain Safety Lock:** ContentGrit must **NEVER** instruct creators to drop `contentgrit.com/r/...` links inside regular subreddit posts or comments. Proof lives strictly on the **Reddit Profile Social Link / Bio** (or inside mod-approved threads / explicit *"source?"* replies). |
| **Reddit AI Search Visibility (2026)** | Despite volatility across engines in 2026, Reddit remains a top-2 cited domain in **Google AI Overviews** and **Perplexity** — and Semrush's analysis found **80% of cited Reddit posts had fewer than 20 upvotes** ([Semrush, Nov 2026](https://www.semrush.com/blog/reddit-strategy-for-ai-visibility/); [QuickSEO, Jun 2026](https://quickseo.ai/blog/how-reddit-affects-ai-visibility-2026)). | Karma-chasing and viral clickbait are unnecessary; **concise, first-hand, experience-driven answers** earn both human trust and AI search citations. |
| **Quora's "Burden of Proof" & Short-Answer Rules** | Quora auto-collapses answers under **~40 words** (*"Answers that need improvement"*). Under Quora's **Burden of Proof** spam policy, answers must resolve 100% of the question on-platform; dropping an external link in a **<75-word answer** or including **>2 external links** triggers automated Link Spam deletion and account warnings. Direct affiliate links (`amzn.to`, `?tag=`, `?ref=`) trigger immediate deletion and account ban ([Reeling, Oct 2026](https://reeling.app/blog/quora-medium-distribution-rules-self-promotion-2026)). | ContentGrit's `$0` pre-publish **Quora Spam Guard** enforces `>= 100` words, `100%` in-place resolution, `0` affiliate parameters, and `<= 1` clean supporting URL (only on `>= 250`-word research answers). |

---

## 2. Supported Sub-Formats & Shared Engine Overrides

Sprint 4 covers three community Q&A formats under Sprint 0's master equation:

$$CA_{\text{raw}} = S_{\text{evidence}} + S_{\text{media}} + S_{\text{originality}} + S_{\text{process}} + S_{\text{author}} - P_{\text{polish}} - P_{\text{gaming}}$$

$$CA_{\text{final}} = \text{clamp}\big(\text{round}(CA_{\text{raw}}),\ 0,\ CA_{\text{cap}}(\text{mode})\big)$$

### Sub-Format Constants Table

| Parameter | `reddit_comment` (Substantive Thread Reply) | `reddit_post` (Original Subreddit Guide / Case Study / Teardown) | `quora_answer` (Comprehensive Q&A Answer) |
| :--- | :---: | :---: | :---: |
| **Bayesian `PCA` Format Weight ($w_i$)** | `0.7` *(short `<120` words)* / `1.0` *(deep breakdown `>=120` words)* | `1.0` | `1.0` |
| **Mode A Cap (`Evidence-Verified`)** | `84` | `88` | `88` |
| **Mode B1 Cap (`Human-Directed & Edited`)** | `92` | `94` (`100` w/ verified original data/screenshots) | `94` (`100` w/ verified original data/screenshots) |
| **Mode B2 Cap (`Process + Evidence Verified`)** | `96` | `100` | `100` |
| **Human Word Floor ($W_{\min}$ for `S_process`)** | `35` human prompt/draft words | `80` human prompt/draft words | `60` human prompt/draft words |
| **Target Word Saturation ($W_{\text{sat}}$)** | `180` human words | `450` human words | `350` human words |
| **Target Turn Saturation ($T_{\text{sat}}$)** | `4` substantive turns | `7` substantive turns | `6` substantive turns |
| **Target Active Time Saturation ($M_{\text{sat}}$, Mode B2)** | `8` active minutes | `25` active minutes | `20` active minutes |
| **Minimum Substantive Length (Pre-Analyzer)** | `45` words | `150` words | `100` words *(well above Quora's ~40-word collapse floor)* |

---

## 3. 100-Point Reddit & Quora `CA` Scoring Rubric

Community Q&A rewards **direct question resolution**, **blunt lived experience (including failures and trade-offs)**, and **zero-pitch neutrality** — the exact opposite of corporate marketing copy.

### Pillar Weight Allocation by Sub-Format

| Pillar | `reddit_comment` | `reddit_post` | `quora_answer` | Primary Verification Layer |
| :--- | :---: | :---: | :---: | :--- |
| **1. `S_evidence` (Direct Proof, Specifics & Reproducibility)** | `26` | `28` | `28` | Layer 1 Deterministic + Layer 2 LLM Judge |
| **2. `S_media` (Original Screenshots, Logs & Data Charts)** | `10` *(optional on comments)* | `16` | `14` | Layer 1 `$0` Forensics (C2PA / Screenshot OCR) |
| **3. `S_originality` (Question-Fit, Lived Experience & Nuance)** | `30` | `22` | `24` | Layer 2 LLM Judge (Question-to-Answer Alignment) |
| **4. `S_process` (Verified Human Effort & Research Telemetry)** | `22` | `22` | `22` | Sprint 0 `S_process` Engine (Mode A/B1/B2) |
| **5. `S_author` (Profile Proof, Disclosure & Community Fit)** | `12` | `12` | `12` | Profile Bio Verification + Affiliation Check |
| **Total Positive Ceiling** | **`100`** | **`100`** | **`100`** | — |
| **`P_polish` (Shill Tone, AI-Q&A Slop & Spam-Risk Penalty)** | `0` to `-15` | `0` to `-15` | `0` to `-15` | Layer 1 Community Spam Guard + Regex |
| **`P_gaming` (Undisclosed Shilling, Link Spam & Ban Risk)** | `0` to `-35` | `0` to `-35` | `0` to `-35` | Sprint 0 Anti-Gaming Walls + Subreddit Safety Guard |

---

### Detailed Criterion Breakdown

#### Pillar 1: `S_evidence` — Direct Proof, Specifics & Reproducibility (`26–28 pts`)
- **Actionable Mechanisms, Commands & Numbers (`0–12 pts`):** Exact steps, config snippets, cost figures, timelines, or debugging fixes that solve the OP's problem immediately without forcing them to click away.
- **Balanced Comparisons & Competitor Honesty (`0–8 pts`):** When recommending tools or methods, names `>= 2` legitimate alternatives and states where each one fails — the #1 signal Redditors and Quorans use to separate practitioners from astroturfers.
- **Verifiable References (`0–6 pts` Comments; `0–8 pts` Posts/Answers):** Primary docs, RFCs, benchmarks, or test data cited cleanly inside the text (or stored in the companion `Grit Miner` session when subreddit rules prohibit links).

#### Pillar 2: `S_media` — Original Screenshots, Logs & Data Charts (`10–16 pts`)
- **Original Artifacts (`0–10 pts` Comments/Answers; `0–13 pts` Posts):** Real screenshots (terminal, spreadsheet, analytics graph, hardware/product photo) uploaded directly to Reddit/Quora or verified pre-upload in ContentGrit.
- **C2PA Hardware Bonus (`+3 pts` within cap on Posts/Answers):** Valid hardware/camera C2PA manifest.
- *(Note: On `reddit_comment`, where many subreddits disable inline images, a text-only comment with pasted code/config/log blocks can earn up to `6/10` in `S_media` via structured technical artifact credit so commenters aren't unfairly capped.)*

#### Pillar 3: `S_originality` — Question-Fit, Lived Experience & Nuance (`22–30 pts`)
- **100% On-Platform Resolution (`0–12 pts` Comments; `0–10 pts` Posts/Answers):** Directly answers the exact constraints of the user's question (budget, OS, industry, edge case) rather than pasting a generic textbook overview.
- **First-Hand Practitioner Voice (`0–10 pts` Comments; `0–8 pts` Posts/Answers):** Candid tone, admits what didn't work, avoids corporate PR speak.
- **Edge-Case Warnings (`0–8 pts` Comments; `0–6 pts` Posts/Answers):** Calls out gotchas, hidden fees, or common mistakes that generic ChatGPT answers routinely gloss over.

#### Pillar 4: `S_process` — Verified Human Effort & Research Telemetry (`22 pts`)
Computed by **Sprint 0's `S_process` Logarithmic Engine** (`P_max = 22`):
- **Mode A (Paste Only):** Capped at **`7 / 22`** (`<= 84` comments / `<= 88` posts & answers).
- **Mode B1 (`Grit Miner` — Chat Share Link / Transcript):** Redistributes weights to **`0.40 * f_words + 0.35 * f_turns + 0.25 * f_edit`**. Full `22/22` unlocked when the contributor uses AI strictly to verify facts or structure notes and writes the final community response in a natural, non-corporate human voice (`edit_delta >= 0.35`).
- **Mode B2 (`CA Proof Companion` Chrome MV3):** Tracks active research/drafting time on AI chat tabs, official docs, GitHub, and Studio — **never** automating Reddit/Quora posting, voting, or scraping.

#### Pillar 5: `S_author` — Profile Proof, Disclosure & Community Fit (`12 pts`)
- **Profile-Level Identity Binding (`0–5 pts`):** Verified via linking `contentgrit.com/u/<handle>` inside the **Reddit Profile Social Links / Bio** or **Quora Profile Credential** (zero API calls, zero in-thread spam).
- **Transparent Affiliation Hygiene (`0–4 pts`):** Automatic full credit when either (a) no self-owned product is mentioned, or (b) any founder/affiliate connection is explicitly disclosed inline (*"Full disclosure: I built X..."*).
- **Niche Continuity (`0–3 pts`):** Consistent topic history across verified `ca_receipts`.

---

## 4. V1 Easy-Start vs. V2 Effort Tracking Architecture (`$0` API & Zero-Ban Safe)

Because Reddit killed RSS (Nov 13, 2026) and unauthenticated `.json` endpoints (May 30, 2026), and Quora has no open public write/read API, Sprint 4 runs at **`$0.000` external API cost**:

### V1 Easy-Start Flow (`$0.000` API Spend, Zero Extension Required)

1. **Path 1 — Mode A (Paste + Pre-Publish Ban-Safety Audit, <15 seconds):**
   - Creator pastes the **Question / Thread Context** (optional, boosts Question-Fit scoring) + their **Draft Reddit Post/Comment or Quora Answer** + target subreddit name (e.g., `r/SEO`, `r/SideProject`) or Quora topic.
   - ContentGrit runs the **`$0.000` Zero-Ban Safety Pre-Check** (Section 5) *before* the user posts, flagging undisclosed self-promo, banned affiliate URLs, or Quora `<75`-word link-spam traps.
   - Optionally stores the published `reddit.com/r/...` or `quora.com/...` URL as an **unfetched canonical reference**.
2. **Path 2 — Mode B1 (`Grit Miner` Chat-to-Community Workflow, <30 seconds):**
   - Creator pastes their AI research session + final human-rewritten community response.
   - `Grit Miner` seals the `ca_receipt` and logs it directly to the creator's public **`contentgrit.com/u/<handle>`** profile portfolio (no in-thread link required!).

### V2 Scaling Flow (`CA Proof Companion` Chrome MV3 Extension)

- **Strict Read/Draft Isolation:** Tracks research across AI chat tabs, documentation, and ContentGrit Studio.
- **Hard Blocklist on Community Automation:** Extension **never** auto-posts, auto-upvotes, auto-comments, or scrapes `reddit.com` or `quora.com` — protecting users from Reddit's 100k/day bot-ban sweeps and Quora spam suspensions.

---

## 5. `$0` Zero-Ban Pre-Publish Safety Guard (Deterministic Layer)

Before invoking Layer 2 (`$0.002–$0.004`), ContentGrit runs a **`$0.000` Community Survival Filter**:

1. **Reddit Subreddit Risk Classifier (`reddit_post` / `reddit_comment`):**
   - **Self-Promo Link Detector:** Flags any external URL pointing to the user's own domain or `contentgrit.com/r/...` inside a Reddit draft, warning: *"Drop links ONLY in mod-approved threads (e.g., r/SideProject) or if OP asks. Keep main comments link-free to avoid AutoModerator removal & domain blacklisting."*
   - **Subreddit AI-Ban Reminder:** Prompts the creator to check `r/<subreddit>/about/rules` for explicit **No AI-Assisted Content** rules before posting (if a subreddit bans AI outright, ContentGrit advises writing 100% manually in Mode A/B2 without AI prose).
   - **Affiliation Disclosure Check:** If the draft mentions a domain/product registered to the creator's ContentGrit profile without a disclosure phrase (*"I built"*, *"full disclosure"*, *"founder of"*), flags a **Mandatory Disclosure Warning**.
2. **Quora Burden-of-Proof & Affiliate Filter (`quora_answer`):**
   - Rejects/warns on `< 100` words (collapse risk `< 40` words).
   - Hard-blocks any URL containing affiliate query patterns (`amzn.to`, `?tag=`, `?ref=`, `aff_id=`) or `> 1` external URL in `< 250`-word answers.
   - Verifies that the answer does not end with a cliffhanger (*"Read the rest on my blog..."*) that violates Quora's on-platform resolution rule.

---

## 6. Community Anti-Slop & Anti-Gaming Detection Rules

### `P_polish` — Shill Tone & AI-Q&A Slop Penalty (`0` to `-15 pts`)
Guarded by Stanford HAI non-native English fairness rules (never penalizes ESL phrasing):

| Slop Pattern | Deterministic Trigger | Penalty |
| :--- | :--- | :---: |
| **ChatGPT Q&A Formatting Tell** | Robotic *"Great question! Here are 5 key factors to consider:"* opener + generic bolded bullet list + *"In conclusion, by following these steps..."* with zero lived specifics | `-6` pts |
| **Salesy / PR Brochure Tone** | Promotional hype adjectives (*"revolutionary"*, *"all-in-one solution"*, *"skyrocket your ROI"*) inside a community thread | `-5` pts |
| **Quora Teaser / Cliffhanger Stub** | Incomplete answer attempting to force click-through (*"Check out my full guide here for the actual steps"*) | `-4` pts |

*(Cap: `P_polish` cannot exceed `-15` pts total.)*

### `P_gaming` — Anti-Shilling & Ban-Risk Walls (`0` to `-35 pts`)
Inherits Sprint 0's core walls (`1`-turn dump reject, `< 0.08` edit delta `-10` penalty) plus:

1. **Undisclosed Founder / Affiliate Shilling (`-20 pts`):** Draft pitches the user's own registered domain/tool in third-person (*"I randomly stumbled across this amazing tool called X!"*) — instant `-20` integrity penalty + `Astroturfing Risk` block.
2. **Quora Link-Spam / Affiliate Violation (`-15 pts`):** `> 2` external links, link in `< 75`-word answer, or affiliate tracking parameters.
3. **Question-Mismatch Copy-Paste (`-15 pts`):** Semantic cosine `< 0.30` between the provided OP question and the drafted answer (classic spam-bot template blasting).

---

## 7. Zero-Spam / Zero-Ban Proof-Sharing Playbook

**Golden Rule for Sprint 4:** Never sacrifice a creator's Reddit/Quora account — or `contentgrit.com`'s domain standing — for an aggressive inline badge link.

1. **Reddit — Profile-Only `PCA` Anchor (Default for `reddit_post` & `reddit_comment`):**
   - Post/comment body stays **100% link-free and value-first**.
   - Creator adds `contentgrit.com/u/<handle>` once under **Reddit Profile → Social Links** (and mentions it in their Reddit bio). Whenever a skeptic or potential buyer inspects the user's profile, every verified Reddit teardown and `PCA` score is right there with **zero AutoModerator risk**.
   - *Exception:* Only include a direct `contentgrit.com/r/<short_id>` link inside explicitly permissive threads (e.g., `r/SideProject`, weekly self-promo megathreads) or when a commenter directly asks *"Can you share your data/methodology?"*.
2. **Quora — Profile Credential Anchor + Selective Deep-Answer Citation:**
   - Creator lists `Verified Practitioner • contentgrit.com/u/<handle>` in their **Quora Profile Bio**.
   - Direct `contentgrit.com/r/<short_id>` citation is offered **only** on comprehensive `>= 250`-word original research/teardown answers (strictly `1` clean non-affiliate supporting URL, after 100% of the question is answered on Quora).

---

## 8. Database Payload Extensions & API Contract

Sprint 4 extends Sprint 0's `ca_receipts.platform_metadata` (`JSONB`) with **zero schema migrations**:

```typescript
export type CommunitySubFormat =
  | 'reddit_post'
  | 'reddit_comment'
  | 'quora_answer';

export interface CommunityReceiptMetadata {
  platform: 'reddit' | 'quora';
  sub_format: CommunitySubFormat;
  target_community?: string;             // e.g., "r/SEO" or Quora Topic name
  canonical_url?: string;                // User-supplied reference only; NEVER scraped
  question_context_hash?: string;        // Hash of OP question used for question-fit scoring
  question_fit_cosine?: number;          // 0.00 - 1.00 alignment with OP question
  ban_safety_audit: {
    self_promo_link_detected: boolean;
    affiliation_disclosure_present: boolean;
    undisclosed_shill_risk: boolean;
    quora_burden_of_proof_passed?: boolean;
    affiliate_params_detected: boolean;
    external_link_count: number;
  };
  author_verification: {
    profile_bio_link_verified: boolean;  // Verified via Reddit Social Link / Quora Bio
    domain_continuity_cosine: number;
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
    chatgpt_qa_template_detected: boolean;
    pr_brochure_tone_detected: boolean;
    teaser_cliffhanger_detected: boolean;
    esl_fairness_guard_applied: boolean;
  };
  proof_sharing_mode:
    | 'reddit_profile_social_link'
    | 'reddit_opt_in_source_reply'
    | 'quora_profile_credential'
    | 'quora_deep_research_citation';
}
```

### Cost Envelope Verification (Sprint 4 Compliance)
- **Reddit / Quora API Spend:** **`$0.000`** (100% paste + Mode B1 `Grit Miner`, immune to Reddit's Nov 2026 RSS / Mar 2027 API shutdown).
- **Layer 1 Zero-Ban Safety Guard + Pre-Analyzer:** **`$0.000`**.
- **Layer 2 LLM Judge (Evidence + Question-Fit + Shill Check):** **`$0.002`–`$0.004`** per check.
- **Mode B1 `Grit Miner` Extraction:** **`$0.003`–`$0.006`** per session (`5/hr` velocity cap).

---

## 9. Golden Calibration Test Suite (6 Reddit & Quora Test Cases)

Every update to Sprint 4 MUST pass these 6 benchmarks before shipping:

| # | Test Case Scenario | Mode & Sub-Format | Expected Pillar Breakdown (`Ev / Med / Orig / Proc / Auth`) | Penalties (`Pol / Gam`) | Target `CA` Band | Expected Verdict |
| :-: | :--- | :--- | :---: | :---: | :---: | :--- |
| **1** | **Undisclosed Reddit Astroturf Shill:** 1-turn ChatGPT reply (*"Great question! I randomly found this revolutionary tool called MyApp.com..."*) pretending to be a neutral user while linking to their own domain in `r/SEO`. | Mode B1 → Downgraded to Mode A (`reddit_comment`) | `2 / 0 / 2 / 0 / 0` | `-11 / -30` | **`0–5`** *(clamped at `0`)* | **Rejected — Undisclosed Shill / Ban Risk** |
| **2** | **High-Signal Link-Free Reddit Comment (V1 Easy-Start):** Practitioner answers a technical Cloudflare Workers question on `r/nextjs` with exact config diff, mentions 2 competing approaches + trade-offs, zero links, refined in 4-turn Claude check (`edit_delta = 0.65`), profile bio verified. | Mode B1 (`reddit_comment`) | `24 / 6 / 27 / 19 / 11` | `0 / 0` | **`84–90`** | **Human-Directed & Edited (Zero-Ban Safe)** |
| **3** | **Original Subreddit Case Study (`r/SideProject`):** 600-word transparent post-mortem of launching a free tool (exact traffic, server costs, 3 mistakes made, *"Full disclosure: I built this"*), 2 original analytics screenshots, 7-turn Grit session, link-free body + receipt in profile. | Mode B1 (`reddit_post`) | `26 / 14 / 20 / 20 / 12` | `0 / 0` | **`89–94`** | **Human-Directed & Edited (High Authority)** |
| **4** | **Comprehensive Quora Research Answer (V2 Extension):** 420-word self-contained answer comparing 3 indexing methods with real crawl-log numbers, drafted over 22 active mins via `CA Proof Companion`, 1 original chart + 1 clean supporting citation link. | Mode B2 (`quora_answer`) | `26 / 12 / 22 / 20 / 11` | `0 / 0` | **`88–94`** | **Process + Evidence Verified** |
| **5** | **Non-Native English Dev Answer (Fairness Guard):** Direct 130-word Quora answer by an ESL engineer solving a Next.js hydration error with a working code block; pasted directly (Mode A, no AI session, no external links). | Mode A (`quora_answer`) | `23 / 8 / 21 / 7 / 9` | `0 / 0` | **`65–71`** *(zero ESL penalty)* | **Evidence-Verified** |
| **6** | **Quora Link-Spam / Affiliate Stub:** 55-word generic AI answer with an `amzn.to` affiliate link and *"Read the full guide on my blog!"* cliffhanger. | Mode A (`quora_answer`) | `2 / 0 / 2 / 0 / 3` | `-10 / -15` | **`0–5`** *(clamped at `0`)* | **Rejected — Quora Link Spam / Affiliate Ban Risk** |
