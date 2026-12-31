# ContentGrit V8.6 — Sprint 2: X (Twitter) Content Authority (`CA`) Rubric & Effort-Tracking Spec

**Status:** Locked V8.6 Platform Specification (Sprint 2 of 7)  
**Parent Engine:** [`00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md`](./00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md)  
**Target Brand:** ContentGrit (`contentgrit.com` / `doitwithai.tools/studio`)  
**Platforms Covered:** X (`x.com`) — Single / Long-Form Posts, Multi-Post Threads, and X Articles  
**Last Researched & Verified:** December 31, 2026

---

## 1. Executive Summary & 2026–2027 X Platform Reality

X in late 2026 is the fastest real-time idea distribution network for builders, AI researchers, indie founders, and SEO practitioners — and also the platform with the sharpest **unit-economics trap** for third-party SaaS tools due to X's 2026 pay-per-use API overhaul. ContentGrit's X rubric is engineered to reward high-signal, bookmark-worthy practitioner insight while keeping ContentGrit's ingestion and proof-sharing cost at **`$0.000` in X API fees**.

### Verified 2025–2026 X Research Baseline

| Signal / Policy | Verified 2025–2026 Fact | Strategic Implication for ContentGrit `CA` |
| :--- | :--- | :--- |
| **Grok-Powered Feed Ranking (`xai-org/x-algorithm`)** | In January 2026, X replaced its hand-built heuristics with a **Grok-powered transformer** that reads every post and video (including the default Following tab). Analysts reviewing X's **August 2026 open-source weight release** found high positive weights for **shares / copy-links (~20)**, **replies / quotes / DM shares (~5)**, **bookmarks (10x–15x likes)**, and **profile clicks (+12)**, vs. devastating negative penalties for **reports (-234)**, **mutes (-59)**, **not interested (-43)**, and **blocks (-31)**. Posts lose ~50% visibility every **6 hours**, making the first 30–60 minutes and author back-and-forth replies decisive ([Wiro, Sep 2026](https://wiro.ae/articles/x-algorithm-2026); [OpenTweet, Apr 2026](https://opentweet.io/blog/x-algorithm-secrets-2026); [Unfollr, Dec 2026](https://www.unfollr.com/blog/how-twitter-algorithm-works)). | `CA` rewards **bookmarkable utility**, **original data/screenshots**, and **substantive nuance** — while penalizing mute/report magnets like thread-boi hype, rage-bait, and hashtag stuffing (Grok reads semantics directly; 5+ hashtags trigger spam signals). |
| **External Links & X Articles Behavior** | While X's Head of Product (Nikita Bier, July 2026) stated the August 2026 open-source code has no explicit hardcoded link penalty, in-app browser friction causes link-only posts to suffer sharply lower engagement (and near-zero median engagement for non-Premium accounts). **X Articles** (up to 25,000 chars) render as preview link cards in the feed and have lower average read-completion rates than inline multi-post threads unless the preview card sparks rapid early engagement ([Wiro, Sep 2026](https://wiro.ae/articles/x-algorithm-2026); [MomentumHive, Jun 2026](https://momentumhive.app/blog/x-articles-vs-threads-engagement-2026)). | ContentGrit defaults to **Link-Free Main Post + First-Reply Receipt** (or Thread Finale / Bio `PCA` Card) so creators never sacrifice feed distribution or trigger X's `$0.20` API URL surcharge. |
| **2026 X API Pay-Per-Use Overhaul (Critical Cost Trap)** | X **discontinued Free, Basic ($200), and Pro ($5,000) tiers** across Feb–Sep 2026. All new API usage is strictly **pay-per-use credits**: `Post: Create` = **`$0.015`**, **`Post: Create (with URL)` = `$0.200`** (a 13.3x URL surcharge!), `Posts: Read` = **`$0.005`** (3M/mo cap), `Owned Reads` = **`$0.001`**, `User: Read` = **`$0.010`** ([Postproxy, Mar 2026](https://postproxy.dev/blog/x-api-pricing-2026/); [Outstand, Sep 2026](https://www.outstand.so/blog/x-api-pricing); [Socialync, Nov 2026](https://www.socialync.io/blog/x-api-pricing-and-posting-2026)). | **Hard Cost Lock:** Calling X API to fetch posts or auto-publish URL receipts would cost `$0.205+` per post — **50x–100x over** Sprint 0's `$0.002–$0.008` unit-cost ceiling. V1 MUST use **`$0.000` paste/upload + Mode B1 `Grit Miner` + free `x.com/intent/post` web intents**. |
| **C2PA Manifest Read-and-Strip Behavior** | Forensic testing (June 2026) confirmed X's "Made with AI" label reads the PNG `caBX` **C2PA manifest at upload time** (`digitalSourceType = trainedAlgorithmicMedia`), and **then destroys the `caBX` chunk completely during JPEG re-encoding/resizing**. Images downloaded back from X have zero C2PA metadata ([Bakshi / AgileInsider, Jun 2026](https://medium.com/agileinsider/i-investigated-how-x-detects-ai-generated-images-its-not-synthid-acb2a4bfab44)). | Creators must upload their **original pre-upload image file** into ContentGrit (not a re-downloaded X image) to earn `C2PA_HARDWARE_VERIFIED` credit. |
| **Community Notes & AI Contributors** | Since July 2025, X allowed automated AI contributors to write Community Notes; by May 2026, just 8 AI bots authored **50.3%** of visible Community Notes, while older audits (CCDH) showed 74% of misinformation never receives a note ([Indicator Media, May 2026](https://indicator.media/p/8-ai-bots-now-write-50-of-x-s-community-notes); [Wikipedia](https://en.wikipedia.org/wiki/Community_Notes)). | Absence of a Community Note is **never** treated as proof of truth; however, a user-reported or verified Community Note refuting a core factual claim triggers a `-20` factual-integrity audit flag. |

---

## 2. Supported X Sub-Formats & Shared Engine Overrides

X hosts three structurally distinct publishing formats that plug into Sprint 0's master equation:

$$CA_{\text{raw}} = S_{\text{evidence}} + S_{\text{media}} + S_{\text{originality}} + S_{\text{process}} + S_{\text{author}} - P_{\text{polish}} - P_{\text{gaming}}$$

$$CA_{\text{final}} = \text{clamp}\big(\text{round}(CA_{\text{raw}}),\ 0,\ CA_{\text{cap}}(\text{mode})\big)$$

### Sub-Format Constants Table

| Parameter | `x_post` (Short Note `<=280` chars or Premium Long-Form Post) | `x_thread` (Connected Multi-Post Thread, `3–25` tweets) | `x_article` (Native X Article, up to `25,000` chars) |
| :--- | :---: | :---: | :---: |
| **Bayesian `PCA` Format Weight ($w_i$)** | `0.7` *(short note `<=120` words)* / `1.0` *(Premium long-form `>120` words)* | `1.0` | `1.2` *(matches newsletter / long-form tier)* |
| **Mode A Cap (`Evidence-Verified`)** | `84` *(short)* / `88` *(Premium long-form)* | `88` | `88` |
| **Mode B1 Cap (`Human-Directed & Edited`)** | `92` *(short)* / `94` *(long-form; up to `100` w/ original media)* | `94` (`100` w/ verified original media/data) | `94` (`100` w/ verified original media/data) |
| **Mode B2 Cap (`Process + Evidence Verified`)** | `96` *(short)* / `100` *(long-form)* | `100` | `100` |
| **Human Word Floor ($W_{\min}$ for `S_process`)** | `35` human prompt/draft words | `60` human prompt/draft words | `120` human prompt/draft words |
| **Target Word Saturation ($W_{\text{sat}}$)** | `180` *(short)* / `300` *(long-form)* | `400` human words | `900` human words |
| **Target Turn Saturation ($T_{\text{sat}}$)** | `4` substantive turns | `6` substantive turns | `10` substantive turns |
| **Target Active Time Saturation ($M_{\text{sat}}$, Mode B2)** | `8` active mins *(short)* / `15` mins *(long-form)* | `22` active minutes | `45` active minutes |
| **Minimum Substantive Length (Pre-Analyzer)** | `25` words (`<25` words = `micro_quip`, ineligible for full `CA` badge unless paired with original chart/code screenshot) | `3` tweets & `100` combined words | `400` words |

---

## 3. 100-Point X `CA` Scoring Rubric

X rewards **density per word**, **original artifacts** (code diffs, terminal screenshots, benchmark charts, live demos), and **verifiable claims** over padded prose.

### Pillar Weight Allocation by X Sub-Format

| Pillar | `x_post` (Single / Long-Form) | `x_thread` (Multi-Post Thread) | `x_article` (Long-Form Article) | Primary Verification Layer |
| :--- | :---: | :---: | :---: | :--- |
| **1. `S_evidence` (Verifiable Claims, Data & Sources)** | `24` | `26` | `30` | Layer 1 Deterministic + Layer 2 LLM Judge |
| **2. `S_media` (Original Screenshots, Charts, Code & C2PA)** | `18` | `18` | `14` | Layer 1 `$0` Forensics (Pre-Upload C2PA / OCR) |
| **3. `S_originality` (Signal Density & Bookmarkable Insight)** | `24` | `22` | `22` | Layer 2 LLM Judge + Information-Gain Delta |
| **4. `S_process` (Verified Human Effort & Research Telemetry)** | `22` | `22` | `22` | Sprint 0 `S_process` Engine (Mode A/B1/B2) |
| **5. `S_author` (Account Ownership & Domain Track Record)** | `12` | `12` | `12` | X OAuth / Bio Proof Token / `PCA` Continuity |
| **Total Positive Ceiling** | **`100`** | **`100`** | **`100`** | — |
| **`P_polish` (Thread-Boi Slop, Engagement Bait & Spam)** | `0` to `-15` | `0` to `-15` | `0` to `-15` | Layer 1 Deterministic Regex + Structure |
| **`P_gaming` (Anti-Gaming, Fabricated Stats & Bot Clones)** | `0` to `-35` | `0` to `-35` | `0` to `-35` | Sprint 0 Anti-Gaming Walls + Community Note Check |

---

### Detailed Criterion Breakdown

#### Pillar 1: `S_evidence` — Verifiable Claims, Data & Sources (`24–30 pts`)
- **Falsifiable Metrics & Concrete Artifacts (`0–10 pts`):** Specific benchmark results, latency numbers, pricing tables, commit hashes, repo links, or reproducible commands. Vague claims (*"This AI tool will replace your whole agency"*) score `0`.
- **Source & Citation Trail (`0–8 pts` Posts/Threads; `0–12 pts` Articles):** Links to primary papers, GitHub repos, official docs, or logs — either inline (X Articles), in the thread's final reply, or attached inside the `Grit Miner` session (preserving link-free main-post reach).
- **Explicit Scope, Failure Modes & Trade-Offs (`0–6 pts` Posts; `0–8 pts` Threads/Articles):** States sample size, what failed, cost/latency trade-offs, or boundary conditions.

#### Pillar 2: `S_media` — Original Screenshots, Charts, Code & C2PA (`14–18 pts`)
- **Pre-Upload C2PA & Original Proof Inspection (`$0.000`):**
  - **Important X-Specific Rule:** Because X strips C2PA `caBX` chunks upon JPEG re-encoding, ContentGrit explicitly prompts creators to attach their **original pre-upload image/PNG** during receipt creation.
  - **`C2PA_HARDWARE_VERIFIED` (`+3 pts` bonus within cap):** Hardware-signed photo or authenticated screen-capture proof.
  - **`ORIGINAL_SCREENSHOT_OR_CHART` (`0–12 pts`):** Real terminal output, IDE diff, dashboard chart, benchmark plot, or annotated product UI verified via layout/OCR structure + perceptual uniqueness.
  - **`C2PA_AI_DISCLOSED` (`0` penalty, capped at `4/18`):** Transparent AI illustration is never penalized, but cannot claim original data/screenshot points.
- **Thread Visual Pacing (`0–4 pts`, `x_thread` only):** At least `1` original proof visual in the hook tweet or within the first `3` tweets to earn early dwell time and bookmarks.

#### Pillar 3: `S_originality` — Signal Density & Bookmarkable Insight (`22–24 pts`)
- **Information-Gain per Word (`0–10 pts`):** High ratio of concrete takeaways to total words (eliminates padded throat-clearing — critical on X where Grok ranks dwell and bookmark intent).
- **First-Hand Experience / Non-Consensus Stance (`0–8 pts`):** Original teardown, lived build-in-public log, or counterintuitive finding backed by direct testing.
- **Bookmarkable Utility (`0–6 pts` Posts; `0–4 pts` Threads/Articles):** Contains a reusable checklist, exact prompt/command, architecture diagram, or decision framework worth saving.

#### Pillar 4: `S_process` — Verified Human Effort & Research Telemetry (`22 pts`)
Computed directly by **Sprint 0's `S_process` Logarithmic Engine**, scaled to `P_max = 22`:
- **Mode A (External Paste / No Session):** Capped at **`7 / 22`**, keeping total score `<= 84` (short) or `<= 88` (long-form/thread/article).
- **Mode B1 (`Grit Miner` — ChatGPT / Claude / Gemini Share Link or Transcript):** Redistributes weights to **`0.40 * f_words + 0.35 * f_turns + 0.25 * f_edit`**. Full `22/22` unlocked when the creator genuinely interrogates the model across `>= 4–10` turns and rewrites/tightens the X copy (`edit_delta >= 0.25`).
- **Mode B2 (`CA Proof Companion` Chrome MV3):** Full 4-factor telemetry (`0.30 / 0.25 / 0.25 / 0.20`) across AI chat tabs, GitHub, docs, and Studio.

#### Pillar 5: `S_author` — Account Ownership & Domain Track Record (`12 pts`)
- **Zero-Cost Ownership Verification (`0–5 pts`):** Verified via **one-time signed bio/pinned verification token** (`contentgrit.com/u/<handle>` in X bio or one-time free OAuth identity check) — **zero recurring `$0.010` X API user-lookup charges**.
- **Domain Continuity (`0–4 pts`):** Cosine alignment (`>= 0.45`) with the author's prior verified `ca_receipts` and stated niche (mirrors X's SimClusters topic consistency).
- **Account Credibility Signals (`0–3 pts`):** Linked real builder portfolio/GitHub/website + non-anonymous track record. *(Note: Paid X Premium Blue checkmark alone grants **`0` points** because it can be purchased for `$8/mo` and does not prove domain authority.)*

---

## 4. V1 Easy-Start vs. V2 Effort Tracking Architecture (`$0` X API Cost)

Because X's 2026 pay-per-use API charges **`$0.005` per read**, **`$0.015` per plain post**, and **`$0.200` per post with a URL**, ContentGrit's X architecture is designed to run at **`$0.000` X API spend** across V1 and V2:

### V1 Easy-Start Flow (`$0.000` X API Spend, Zero Extension Required)

1. **Path 1 — Mode A (Quick Audit, <15 seconds):**
   - Creator pastes their X post, numbered thread (`1/`, `2/`, ...), or X Article text into ContentGrit and uploads any pre-upload images/charts.
   - Optionally pastes the published `https://x.com/<handle>/status/<id>` URL as a **stored canonical reference link** (never fetched via paid X API).
   - Output: `Evidence-Verified` receipt (max `84` short / `88` long-form, thread, article).
2. **Path 2 — Mode B1 (`Grit Miner` Chat-to-X Workflow, <30 seconds):**
   - Creator researches and drafts in ChatGPT, Claude, Gemini, or Grok, then pastes the share link or transcript alongside their final X post/thread/article.
   - `Grit Miner` computes `human_words`, `turns`, and `edit_delta` against the final X text, seals the `ca_receipt`, and generates a **1-Click Free Web Intent Publish Link**:
     - `https://x.com/intent/post?text=<url_encoded_link_free_post>` (**`$0.000`**, opens X's native composer pre-filled with zero API fees!).
     - After posting, a second **`$0.000` Web Intent** opens the pre-filled **First-Reply Proof Snippet** containing `contentgrit.com/r/<short_id>`.
3. **Optional Paid Workspace Auto-Publish (V2+ Pro/Agency Only):**
   - Only if a paid workspace explicitly enables automated scheduling via X API:
     - Link-free posts pass through X's `$0.015` unit cost cleanly.
     - Posts containing a URL (`$0.200`) are **blocked by default** with a UI warning recommending the **`$0.000` first-reply web intent**, unless the user opts into explicit credit pass-through.

### V2 Scaling Flow (`CA Proof Companion` Chrome MV3 Extension)

- **Opt-In Research Tab Tracking (`activeTab`):** Captures active research/drafting time on `chatgpt.com`, `claude.ai`, `gemini.google.com`, `grok.com`, `perplexity.ai`, `github.com`, `docs.google.com`, `notion.so`, and ContentGrit Studio.
- **No Automated X Bot Actions:** Extension **never** automates replies, likes, follows, or scraping on `x.com` (preventing account suspension under X's Automation Rules). It only offers a clean local **"Copy Link-Free Post + First-Reply Receipt"** handoff.

---

## 5. Thread & X Article Structural Forensics (`$0` Deterministic Layer)

Before invoking Layer 2 (`$0.002–$0.004`), ContentGrit runs a `$0.000` deterministic analyzer tailored to X:

1. **X Character & NFC Weight Counter:** Applies X's exact 2026 counting rules (Latin/ASCII = `1`, Emoji = `2`, CJK/Unicode = `2`, every URL = `23`, NFC-normalized) to validate whether a thread splits cleanly without awkward mid-sentence truncation.
2. **Thread Structural Coherence Check (`x_thread`):**
   - Detects tweet boundaries (`1/`, `2/`, `---`, or newline-delimited blocks).
   - Flags **Padding Tweets** (tweets containing only *"Here's why 👇"*, *"Follow me for more"*, or restating tweet 1 with zero new nouns/metrics).
   - Measures **Hook-to-Payoff Fidelity**: verifies that specific promises in Tweet 1 (e.g., *"7 benchmarks from our 500-site crawl"*) actually appear in Tweets 2–N (prevents clickbait thread-boi hooks).
3. **Pre-Upload C2PA & Image Compression Check:**
   - Reads `caBX` / `c2pa.claim` before X strips it, locking the asset's SHA-256 hash and C2PA assertion permanently inside `ca_receipts` so readers clicking the receipt can verify provenance even after X destroys the image metadata.

---

## 6. X Anti-Slop & Anti-Gaming Detection Rules

### `P_polish` — X Thread-Boi & AI-Slop Penalty (`0` to `-15 pts`)
Calibrated strictly with Stanford HAI non-native English fairness guardrails (never penalizes concise or slightly formal ESL phrasing):

| Slop Pattern | Deterministic Trigger | Penalty |
| :--- | :--- | :---: |
| **Thread-Boi Hook Cliché Stack** | Matches `>= 2` recycled X thread templates (*"I spent 100+ hours studying X so you don't have to"*, *"99% of people get this wrong. A thread 🧵👇"*, *"Bookmark this before it gets deleted"*, *"STOP using ChatGPT like this"*) | `-5` pts |
| **Giveaway / Reply-Farming Bait** | Explicit engagement-farming CTA (*"Like + RT + Reply 'GUIDE' and I'll DM it to you"*, *"Must be following so I can DM"*) | `-5` pts |
| **Hashtag Stuffing / SEO Spam** | `>= 4` hashtags in a single X post or thread hook (Grok reads semantics directly; hashtag walls correlate with bot spam) | `-3` pts |
| **Hollow AI Reply-Guy / Generic Summary** | Pure platitude wrapper (*"This is huge. The future of AI is changing faster than ever."*) with zero concrete entities or mechanisms | `-2` pts |

*(Cap: `P_polish` cannot exceed `-15` pts total.)*

### `P_gaming` — X Anti-Gaming Walls (`0` to `-35 pts`)
Inherits Sprint 0's core walls (`1`-turn dump reject, `< 0.08` edit delta `-10` penalty, off-topic tab exclusion) plus X-specific integrity guards:

1. **Hook-to-Payoff Lie (`-10 pts`):** Tweet 1 promises specific data/case studies/tools that are completely absent from the rest of the thread or gated behind a DM funnel.
2. **Viral Swipe-File Clone (`-15 pts`):** Shingle/embedding similarity `>= 0.85` against known viral X thread templates with only surface noun swaps.
3. **Fabricated Metric / Hallucinated Case Study (`-15 pts`):** Post claims specific revenue/growth figures that contradict or never existed in the linked `Grit Miner` session.
4. **Verified Community Note Refutation (`-20 pts`):** If a published X post carries a verified Community Note refuting a core factual claim (flagged during post-publish receipt audit), the receipt status downgrades to **`Disputed — Community Note Flag`** and deducts `-20` pts until corrected.

---

## 7. Zero-Reach-Penalty & `$0`-API Proof Sharing Playbook

ContentGrit generates four X-native proof formats that protect both **Grok feed reach** and **`$0.000` API unit economics**:

1. **First Self-Reply Proof Card (Default for `x_post`):**
   - Main post stays **100% link-free** (maximizing Grok dwell/bookmark reach and avoiding `$0.20` API URL fees).
   - Creator posts a 1-line first self-reply (via 1-click free `x.com/intent/post`):
     > *Research trail, pre-upload media provenance & verified effort receipt (CA 90/100): `contentgrit.com/r/<short_id>`*
2. **Thread Finale Receipt Tweet (Default for `x_thread`):**
   - Tweets `1` through `N-1` stay link-free and artifact-rich; Tweet `N` carries the summary takeaway + `contentgrit.com/r/<short_id>` receipt link.
3. **X Article Proof Callout (Default for `x_article`):**
   - Embedded cleanly in the Sources/Methodology footer at the bottom of the X Article.
4. **Profile Bio / Pinned Proof Thread (`PCA` Anchor):**
   - Creator links `contentgrit.com/u/<handle>` in their X bio or pinned build-in-public thread to convert profile clicks (`+12` algorithmic signal) into verified authority trust.

---

## 8. Database Payload Extensions & API Contract

Sprint 2 extends Sprint 0's `ca_receipts.platform_metadata` (`JSONB`) with **zero schema migrations**:

```typescript
export type XSubFormat = 'x_post' | 'x_thread' | 'x_article';

export interface XReceiptMetadata {
  platform: 'x';
  sub_format: XSubFormat;
  is_premium_long_form: boolean;         // true if x_post > 280 weighted chars
  canonical_status_url?: string;         // User-supplied https://x.com/<handle>/status/<id>; NEVER scraped
  x_handle?: string;
  author_verification: {
    ownership_verified_via: 'bio_token' | 'oauth' | 'unverified';
    domain_continuity_cosine: number;    // 0.00 - 1.00 vs prior receipts
  };
  thread_forensics?: {
    tweet_count: number;
    max_tweet_weighted_chars: number;
    padding_tweet_count: number;
    hook_to_payoff_match: boolean;
    has_early_proof_visual: boolean;     // Proof image/chart within tweets 1-3
  };
  media_provenance: Array<{
    asset_hash: string;                  // Pre-upload SHA-256 (preserved before X strips C2PA)
    classification:
      | 'C2PA_HARDWARE_VERIFIED'
      | 'C2PA_AI_DISCLOSED'
      | 'ORIGINAL_SCREENSHOT_OR_CHART'
      | 'UNVERIFIED_OR_STOCK';
    c2pa_signer?: string;
  }>;
  anti_slop_flags: {
    thread_boi_cliche_count: number;
    giveaway_dm_bait_detected: boolean;
    hashtag_count: number;
    esl_fairness_guard_applied: boolean;
    community_note_disputed: boolean;
  };
  proof_sharing_mode:
    | 'first_self_reply'
    | 'thread_finale'
    | 'article_footer'
    | 'bio_or_pinned';
}
```

### Cost Envelope Verification (Sprint 2 Compliance)
- **X API Spend:** **`$0.000`** (V1 paste/upload + Mode B1 `Grit Miner` + free `x.com/intent/post` web intents).
- **Layer 1 Deterministic Pre-Analyzer + Thread/C2PA Forensics:** **`$0.000`**.
- **Layer 2 LLM Judge:** **`$0.002`–`$0.004`** per check.
- **Mode B1 `Grit Miner` Transcript Extraction:** **`$0.003`–`$0.006`** per session (`5/hr` velocity cap).

---

## 9. Golden Calibration Test Suite (6 X Test Cases)

Every update to the X rubric MUST pass these 6 benchmarks before shipping:

| # | Test Case Scenario | Mode & Sub-Format | Expected Pillar Breakdown (`Ev / Med / Orig / Proc / Auth`) | Penalties (`Pol / Gam`) | Target `CA` Band | Expected Verdict |
| :-: | :--- | :--- | :---: | :---: | :---: | :--- |
| **1** | **Thread-Boi DM-Farming AI Slop:** 1-turn ChatGPT prompt (11 words) → 7-tweet thread opening with *"99% of people use AI wrong. Bookmark this before it's deleted 🧵👇"* and ending with *"Like + RT + Reply 'AI' for my Notion doc"*, `#AI #SEO #SaaS #Growth #Marketing`, zero screenshots. | Mode B1 → Downgraded to Mode A (`x_thread`) | `3 / 0 / 2 / 0 / 4` | `-13 / -20` | **`0–5`** *(clamped at `0`)* | **Rejected / AI Slop** |
| **2** | **High-Signal Builder Post (V1 Easy-Start):** Indie founder runs 5-turn Claude session (210 human words), rewrites 55%, shares exact Cloudflare Worker cold-start benchmark (`48ms → 9ms`) + 1 original pre-upload terminal screenshot, bio-verified, receipt in first self-reply. | Mode B1 (`x_post`, long-form) | `21 / 14 / 21 / 19 / 10` | `0 / 0` | **`82–88`** | **Human-Directed & Edited** |
| **3** | **Original Research Thread (Mode B1 + C2PA/Charts):** 9-tweet teardown of X's 2026 API pricing impact on 12 SaaS tools (7-turn Grit session, 430 human words, 3 original cost-comparison charts + 1 pre-upload screenshot in Tweet 2, link-free body, receipt in Tweet 9). | Mode B1 (`x_thread`) | `24 / 16 / 20 / 20 / 11` | `0 / 0` | **`88–94`** | **Human-Directed & Edited (High Authority)** |
| **4** | **X Article Deep Dive (V2 Extension):** 1,600-word technical architecture article drafted over 48 active mins across GitHub + Gemini + Studio via `CA Proof Companion`, 4 code/benchmark visuals, verified builder handle. | Mode B2 (`x_article`) | `28 / 12 / 20 / 21 / 11` | `0 / 0` | **`89–95`** | **Process + Evidence Verified** |
| **5** | **Non-Native English Dev Post (Fairness Guard):** Direct, concise 95-word post by a non-native English developer explaining a Next.js SSR JSON-LD fix with a real Diff screenshot; Mode A paste with zero AI session. | Mode A (`x_post`, short) | `20 / 13 / 19 / 6 / 9` | `0 / 0` | **`64–70`** *(zero ESL penalty)* | **Evidence-Verified** |
| **6** | **Hallucinated Viral Claim + Community Note Flag:** User copies an AI-invented *"Google just confirmed 70% traffic drop"* claim verbatim (`edit_delta = 0.04`) with a generic AI graphic; later flagged with a verified Community Note. | Mode B1 (`x_post`) | `4 / 2 / 4 / 3 / 4` | `-2 / -35` | **`0–5`** *(clamped at `0`)* | **Disputed — Community Note / Gaming Flag** |
