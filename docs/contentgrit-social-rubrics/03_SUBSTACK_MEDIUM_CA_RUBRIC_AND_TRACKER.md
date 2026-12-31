# ContentGrit V8.6 — Sprint 3: Substack & Medium Content Authority (`CA`) Rubric & Effort-Tracking Spec

**Status:** Locked V8.6 Platform Specification (Sprint 3 of 7)  
**Parent Engine:** [`00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md`](./00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md)  
**Target Brand:** ContentGrit (`contentgrit.com` / `doitwithai.tools/studio`)  
**Platforms Covered:** Substack (`substack_note`, `substack_newsletter`) & Medium (`medium_story`)  
**Last Researched & Verified:** December 31, 2026

---

## 1. Executive Summary & 2026–2027 Substack & Medium Platform Reality

Substack and Medium are the two flagship long-form independent publishing networks — and they represent **opposite ends of AI governance**. Medium enforces a strict policy banning AI-generated writing from its Partner Program paywall (updated December 2, 2026), whereas Substack imposes no blanket AI ban and lets **Substack Notes Restacks and subscriber retention** ruthlessly filter out generic AI prose. For ContentGrit, both platforms share two decisive architectural traits: **neither offers an open public write API**, and **both expose free, `$0.000` public RSS feeds** for canonical ownership and publication verification.

### Verified 2025–2026 Substack & Medium Research Baseline

| Signal / Policy | Verified 2025–2026 Fact | Strategic Implication for ContentGrit `CA` |
| :--- | :--- | :--- |
| **Medium's Official AI Content Policy (Updated Dec 2, 2026)** | Medium explicitly prohibits **AI-generated writing** (disclosed or not) behind the **Partner Program paywall**; violations risk paywall removal or Partner Program revocation. Any AI-generated text must be disclosed **within the first two paragraphs**, and AI-generated images must be labeled **in the image caption** (even if every sentence is human-written). Undisclosed AI-generated/assisted writing is throttled to **Network Only** distribution. Outlining, grammar/spell-check, and fact-checking require **no disclosure**. Hallucinated stats/events are strictly banned ([Medium Help, Dec 2, 2026](https://help.medium.com/hc-en-us/articles/22576852947223-Artificial-Intelligence-AI-content-policy); [The Paper Alchemist, Dec 24, 2026](https://medium.com/@thepaperalchemist/what-mediums-ai-policy-means-for-independent-writers-17c352d333b8)). | ContentGrit becomes an **essential compliance shield for honest Medium writers**: `CA` receipts cryptographically prove human drafting & editing against unreliable AI detectors, while a `$0` pre-publish **Medium Policy Guard** checks paywall eligibility, 2-paragraph disclosure, and AI image captioning. |
| **Substack's AI Stance & Notes Discovery Engine** | Substack does **not** ban AI-generated content; instead, **Substack Notes** (its in-app social discovery feed, published under the writer's personal profile rather than publication) drives organic subscriber acquisition via **Restacks and meaningful comments**. Warm, specific human observations (*Principles, Process, Proof*) earn Restacks; generic AI prose gets scrolled past immediately. Native Notes scheduling launched in **March–April 2026** (up to 3 months ahead), followed by Typefully (Jul 2026) and Buffer (Sep 2026) integrations ([HumanLike, Mar 2026](https://humanlike.pro/blog/substack-ai-content-authenticity-policy); [WriteBuildScale, Feb 2026](https://writebuildscale.substack.com/p/substack-notes-explained-the-complete); [Buffer, Oct 2026](https://buffer.com/resources/substack-notes-scheduler/)). | `substack_note` must reward **authentic personal voice, process snapshots, and single-idea clarity** (zero corporate hype or engagement pods), while `substack_newsletter` rewards deep primary synthesis and original reporting. |
| **API Closures vs. Free Public RSS Feeds** | **Medium's official API is deprecated** (no new integration tokens issued; automating Medium's browser editor violates Medium ToS). **Substack has no documented public write API**. However, **both platforms maintain free public XML RSS feeds**: `medium.com/feed/@<handle>` (latest 10 stories), `medium.com/feed/<pub>`, and `https://<pub>.substack.com/feed` (or `<custom-domain>/feed`) ([ShortSync, 2026](https://www.shortsync.app/guides/medium-api-alternative); [PublishPort, Sep 2026](https://www.publishport.app/blog/auto-publish-to-substack)). | **Zero-Cost, Zero-Scraping Ingestion:** V1 verifies canonical publication URLs and public newsletter/essay bodies via **free public RSS polling (`$0.000`)**, falling back to user paste + **Mode B1 `Grit Miner`** for paywalled Medium stories and Substack Notes. Never automate Medium's editor. |
| **Canonical SEO Credit (`rel="canonical"`)** | Medium's *Import a story* tool automatically sets `rel="canonical"` back to the author's original blog/site, preserving search authority while unlocking Medium distribution ([ShortSync, 2026](https://www.shortsync.app/guides/medium-api-alternative)). | ContentGrit checks whether a syndicated Medium essay links back to an already-verified canonical `ca_receipt` so cross-posted work **inherits its original receipt** rather than double-counting `PCA` volume. |

---

## 2. Supported Sub-Formats & Shared Engine Overrides

Sprint 3 covers three distinct publishing formats under Sprint 0's master equation:

$$CA_{\text{raw}} = S_{\text{evidence}} + S_{\text{media}} + S_{\text{originality}} + S_{\text{process}} + S_{\text{author}} - P_{\text{polish}} - P_{\text{gaming}}$$

$$CA_{\text{final}} = \text{clamp}\big(\text{round}(CA_{\text{raw}}),\ 0,\ CA_{\text{cap}}(\text{mode})\big)$$

### Sub-Format Constants Table

| Parameter | `substack_note` (Short In-App Social Note) | `substack_newsletter` (Long-Form Newsletter Issue / Essay) | `medium_story` (Long-Form Medium Essay / Publication Post) |
| :--- | :---: | :---: | :---: |
| **Bayesian `PCA` Format Weight ($w_i$)** | `0.7` *(short note `<=120` words)* / `0.9` *(deep Note `>120` words)* | `1.2` *(newsletter tier)* | `1.2` *(long-form essay tier; `0.0` if duplicate canonical syndication of already-logged blog)* |
| **Mode A Cap (`Evidence-Verified`)** | `84` | `88` | `88` |
| **Mode B1 Cap (`Human-Directed & Edited`)** | `92` (`96` w/ original process photo/screenshot) | `94` (`100` w/ verified original data/media) | `94` (`100` w/ verified original data/media) |
| **Mode B2 Cap (`Process + Evidence Verified`)** | `96` | `100` | `100` |
| **Human Word Floor ($W_{\min}$ for `S_process`)** | `35` human prompt/draft words | `120` human prompt/draft words | `120` human prompt/draft words |
| **Target Word Saturation ($W_{\text{sat}}$)** | `180` human words | `1,000` human words | `1,000` human words |
| **Target Turn Saturation ($T_{\text{sat}}$)** | `4` substantive turns | `10` substantive turns | `10` substantive turns |
| **Target Active Time Saturation ($M_{\text{sat}}$, Mode B2)** | `8` active minutes | `45` active minutes | `45` active minutes |
| **Minimum Substantive Length (Pre-Analyzer)** | `25` words (below 25 words = `micro_note`, ineligible for full `CA` badge) | `500` words | `500` words |

---

## 3. 100-Point Substack & Medium `CA` Scoring Rubric

Long-form newsletters and essays (`substack_newsletter`, `medium_story`) demand heavy **primary-source evidence, structural synthesis, and verifiable human drafting**, whereas `substack_note` emphasizes **unfiltered voice, lived process snapshots, and single-idea clarity**.

### Pillar Weight Allocation by Sub-Format

| Pillar | `substack_note` | `substack_newsletter` | `medium_story` | Primary Verification Layer |
| :--- | :---: | :---: | :---: | :--- |
| **1. `S_evidence` (Primary Sources, Data & Citations)** | `20` | `30` | `30` | Layer 1 Link/RSS Check + Layer 2 LLM Judge |
| **2. `S_media` (Original Visuals, Screenshots & Charts)** | `14` | `14` | `14` | Layer 1 `$0` Forensics (C2PA / EXIF / Caption Check) |
| **3. `S_originality` (Voice Authenticity & Information Gain)** | `30` | `22` | `22` | Layer 2 LLM Judge + Voice/Perspective Delta |
| **4. `S_process` (Verified Human Drafting & Research Effort)** | `22` | `22` | `22` | Sprint 0 `S_process` Engine (Mode A/B1/B2) |
| **5. `S_author` (Publication Ownership & Domain Continuity)** | `14` | `12` | `12` | Free RSS Ownership Match + `PCA` History |
| **Total Positive Ceiling** | **`100`** | **`100`** | **`100`** | — |
| **`P_polish` (AI Essay Cliché & Policy-Gap Penalty)** | `0` to `-15` | `0` to `-15` | `0` to `-15` | Layer 1 Deterministic Regex + Medium Policy Guard |
| **`P_gaming` (Anti-Gaming, Undisclosed AI Paywall & Hallucination)** | `0` to `-35` | `0` to `-35` | `0` to `-35` | Sprint 0 Anti-Gaming Walls + Compliance Check |

---

### Detailed Criterion Breakdown

#### Pillar 1: `S_evidence` — Primary Sources, Data & Citations (`20` Notes / `30` Newsletters & Essays)
- **Inline Verifiable Citations & Primary Links (`0–12 pts` Long-Form; `0–6 pts` Notes):** Unlike LinkedIn and X, Substack newsletters and Medium essays allow rich inline hyperlinks without feed suppression. Full credit requires linking to primary sources (official docs, datasets, studies, code repos, or live product logs) rather than circular secondary blogs.
- **Concrete Operational Metrics, Quotes & Case Specifics (`0–10 pts` Long-Form; `0–8 pts` Notes):** Named tools, reproducible steps, real dates, or first-hand observations from actual work.
- **Counterarguments, Limitations & Methodology (`0–8 pts` Long-Form; `0–6 pts` Notes):** Explicitly states what broke, sample boundaries, or where the thesis does *not* hold — a core human editorial hallmark that raw 1-shot LLM essays skip.

#### Pillar 2: `S_media` — Original Visuals, Screenshots & Charts (`14 pts`)
- **Original Process / Data Visuals (`0–10 pts`):** Bespoke charts, real product/analytics screenshots, workspace/notebook photos (high-performing on Substack Notes), or annotated diagrams.
- **C2PA Hardware Bonus (`+3 pts` within cap):** Valid C2PA hardware capture or authenticated screen-capture manifest.
- **Medium AI-Image Caption Compliance (`+1 pt` or `-4 pt` `P_polish` if missing):** If a Medium story embeds an AI-generated cover/body image (detected via C2PA `trainedAlgorithmicMedia` or user declaration), ContentGrit checks for an explicit caption disclosure per Medium's Dec 2026 rules.

#### Pillar 3: `S_originality` — Voice Authenticity & Information Gain (`30` Notes / `22` Long-Form)
- **Unmistakable Human Perspective & Voice (`0–14 pts` Notes; `0–10 pts` Long-Form):** Clear point of view, natural rhythm, specific lived anecdote, or opinionated framing (no hedged "on the one hand / on the other hand" AI balance).
- **Information Gain Over Consensus Search Results (`0–10 pts` Notes; `0–8 pts` Long-Form):** Introduces a new framework, personal experiment, teardown, or synthesis not already regurgitated on page 1 of Google.
- **Restack / Highlight Worthiness (`0–6 pts` Notes; `0–4 pts` Long-Form):** Contains crisp, quotable takeaways (ideal for Substack Quote Cards and Medium Highlights).

#### Pillar 4: `S_process` — Verified Human Drafting & Research Effort (`22 pts`)
Computed by **Sprint 0's `S_process` Logarithmic Engine** (`P_max = 22`):
- **Mode A (RSS URL / Paste Only):** Capped at **`7 / 22`**, keeping total score `<= 84` (Notes) or `<= 88` (Newsletters/Stories).
- **Mode B1 (`Grit Miner` — Chat Share Link / Transcript Paste):** Redistributes weights to **`0.40 * f_words + 0.35 * f_turns + 0.25 * f_edit`**. Full `22/22` unlocked when the writer uses AI strictly as a research/interrogation partner and writes/rewrites the final prose in their own voice (`edit_delta >= 0.30` for long-form essays).
- **Mode B2 (`CA Proof Companion` Chrome MV3):** Tracks real drafting and research time across `docs.google.com`, `notion.so`, ContentGrit Studio, and AI research tabs — producing a cryptographically signed drafting timeline that directly defends Medium writers against false AI-detector accusations.

#### Pillar 5: `S_author` — Publication Ownership & Domain Continuity (`12–14 pts`)
- **Free RSS Ownership Binding (`0–5 pts`):** Confirmed by matching the creator's registered Substack/Medium RSS feed URL (`*.substack.com/feed` or `medium.com/feed/@<handle>`) and verifying a one-time profile link to `contentgrit.com/u/<handle>`.
- **Domain & Publication Continuity (`0–5 pts` Notes; `0–4 pts` Long-Form):** Semantic consistency (`cosine >= 0.45`) with the author's publication niche and prior verified `ca_receipts`.
- **Canonical Attribution Hygiene (`0–4 pts` Notes; `0–3 pts` Long-Form):** Clear author bio, external portfolio/domain link, and proper canonical attribution on cross-posted stories.

---

## 4. V1 Easy-Start vs. V2 Effort Tracking Architecture (`$0` RSS-First)

Because Medium's API is deprecated and Substack has no public write API, ContentGrit avoids fragile browser automation entirely and combines **Free Public RSS (`$0.000`)** with **Mode B1 `Grit Miner`**:

### V1 Easy-Start Flow (`$0.000` API Spend, Zero Extension Required)

1. **Path 1 — Mode A (Free Public RSS Auto-Ingest or Paste):**
   - **Substack Newsletters & Public Medium Stories:** Creator pastes their public story URL (or connects their free RSS feed `https://<pub>.substack.com/feed` / `https://medium.com/feed/@<handle>`). ContentGrit fetches the XML RSS entry at **`$0.000`** with zero scraping violation, extracts the canonical link, cover image, and full text, and runs the `CA` audit.
   - **Paywalled Medium Stories & Substack Notes:** Creator pastes the draft/text directly (since Medium paywalled stories truncate RSS bodies and Substack Notes aren't in publication RSS).
   - Output: `Evidence-Verified` receipt (max `84` Notes / `88` Newsletters & Essays).
2. **Path 2 — Mode B1 (`Grit Miner` Chat-to-Essay / Chat-to-Note Workflow):**
   - Creator pastes their AI research chat link/transcript alongside their final Substack/Medium draft.
   - `Grit Miner` verifies `human_words`, `turns`, and `edit_delta`, runs the **Medium Dec 2026 Compliance Pre-Check** (Section 5), and issues a tamper-proof `ca_receipt`.
   - Creator publishes natively via Substack's built-in scheduler (or Buffer/Typefully for Notes) or Medium's native editor — **zero ToS-violating browser automation**.

### V2 Scaling Flow (`CA Proof Companion` Chrome MV3 Extension)

- **Opt-In Writing Workspace Telemetry (`activeTab`):** Tracks active drafting/editing time inside `docs.google.com`, `notion.so`, ContentGrit Studio, and AI research tabs (`chatgpt.com`, `claude.ai`, `gemini.google.com`, `perplexity.ai`).
- **Safe Native Editor Boundaries:** Never automates clicks, publishing, or scraping inside `medium.com` or `substack.com`. Optional read-only drafting timer on `substack.com/publish` is strictly opt-in and local-only (records aggregate active minutes and revision count, never raw keystrokes).

---

## 5. Medium Dec 2026 Policy Guard & RSS Forensics (`$0` Deterministic Layer)

Before invoking Layer 2 (`$0.002–$0.004`), ContentGrit runs a **`$0.000` deterministic compliance & structural layer**:

1. **Medium Partner Program Eligibility Check (`medium_story` only):**
   - Inspects `edit_delta` (from Mode B1/B2) and AI-generation ratio:
     - **`ELIGIBLE_HUMAN_CRAFTED`:** Human-written or AI-outlined/grammar-checked only (`edit_delta >= 0.45` or Mode B2 human-drafted timeline) → safe for Medium Partner Program paywall; zero disclosure required per Medium's Dec 2, 2026 policy.
     - **`REQUIRES_DISCLOSURE_NO_PAYWALL`:** Contains AI-generated prose blocks (`edit_delta < 0.45` from an AI draft) → ContentGrit warns the writer **before publishing** to (a) disable Partner Program paywall and (b) add a 1-sentence disclosure within the **first 2 paragraphs**.
   - **AI Cover / Body Image Caption Check:** If C2PA forensics detects `trainedAlgorithmicMedia` on any attached image, flags a pre-publish checklist item: *"Add AI image disclosure in Medium image caption."*
2. **Canonical Syndication Deduplicator:**
   - Checks `rel="canonical"` (or user-provided original blog URL) against existing `ca_receipts` for the same author. If a Medium story is a syndicated copy of an already-verified blog post, it **links to the parent receipt** and sets `PCA` weight to `0.0` (preventing double-counting).
3. **Substack Notes Structure Check (`substack_note` only):**
   - Validates single-idea focus, flags promotional spam links or aggressive multi-CTA blocks that suppress Restacks.

---

## 6. Substack & Medium Anti-Slop & Anti-Gaming Detection Rules

### `P_polish` — Long-Form AI Essay & Notes Slop Penalty (`0` to `-15 pts`)
Strictly guarded by Stanford HAI non-native English fairness rules (never penalizes formal or concise ESL grammar):

| Slop Pattern | Deterministic Trigger | Penalty |
| :--- | :--- | :---: |
| **Classic AI Essay Framing Stack** | `>= 3` generic LLM essay clichés (*"In the ever-evolving landscape of..."*, *"Let's delve into..."*, *"In conclusion, it is clear that..."*, *"serves as a testament to"*, *"tapestry of"*, *"game-changer"*) | `-5` pts |
| **Zero-Stance "Both Sides" Hedging** | Long-form essay (`>= 500` words) with zero concrete thesis, zero named examples, and repetitive neutral hedging | `-4` pts |
| **Medium Missing AI Image Caption** | C2PA-flagged AI image uploaded for `medium_story` without caption disclosure (violates Dec 2026 Medium policy) | `-4` pts |
| **Substack Note Engagement-Pod / Hard-Sell Bait** | Aggressive *"Sub4Sub"*, *"Drop your Substack link below and I'll subscribe!"*, or cold sales pitch disguised as a Note | `-4` pts |

*(Cap: `P_polish` cannot exceed `-15` pts total.)*

### `P_gaming` — Anti-Gaming & Policy-Violation Walls (`0` to `-35 pts`)
Inherits Sprint 0's core walls (`1`-turn dump reject, `< 0.08` edit delta `-10` penalty, off-topic tab exclusion) plus:

1. **Undisclosed Paywalled AI Dump (`medium_story`, `-20 pts`):** User submits a `< 0.15` edit-delta AI essay marked as Medium Partner Program paywalled with no 2-paragraph disclosure → flagged `Medium Policy Risk — Paywall Ineligible`.
2. **Hallucinated Citation / Dead Source URL (`-15 pts`):** Essay cites fabricated studies, non-existent author names, or `404` invented URLs (directly violates Medium's Dec 2026 hallucination ban and destroys Substack subscriber trust).
3. **Duplicate Syndication Farming (`-10 pts`):** Attempting to mint separate `PCA`-boosting receipts for verbatim copies of the same article across Medium, Substack, and a personal blog without canonical linking.

---

## 7. Native Proof-Sharing Playbook (Substack & Medium)

Unlike LinkedIn and X, long-form Substack newsletters and Medium essays **welcome clean inline attribution links** with zero reach penalty:

1. **Substack Newsletter & Medium Essay Footer Badge (Default for Long-Form):**
   - Clean 1-line editorial colophon at the bottom of the piece (below sources):
     > *Research trail & verified human-directed effort receipt (CA 93/100): `contentgrit.com/r/<short_id>`*
   - For Medium writers falsely challenged by publications or readers over AI detectors, this link serves as an instant, verifiable **proof-of-work defense**.
2. **Substack Notes — Warm Process Mention or Profile Anchor (Default for `substack_note`):**
   - Keep the Note 100% warm, conversational, and link-free (maximizing Restacks); pin `contentgrit.com/u/<handle>` in the Substack profile bio/About page, or drop the receipt in a **Note reply** when sharing original research/data.
3. **Substack "About" & Publication Welcome Email (`PCA` Trust Anchor):**
   - Embed the live `PCA` portfolio link in the publication's About page so prospective paid subscribers see a transparent, Bayesian-verified track record of human research.

---

## 8. Database Payload Extensions & API Contract

Sprint 3 extends Sprint 0's `ca_receipts.platform_metadata` (`JSONB`) with **zero schema migrations**:

```typescript
export type SubstackMediumSubFormat =
  | 'substack_note'
  | 'substack_newsletter'
  | 'medium_story';

export interface SubstackMediumReceiptMetadata {
  platform: 'substack' | 'medium';
  sub_format: SubstackMediumSubFormat;
  canonical_url?: string;
  rss_feed_url?: string;                 // Free public RSS feed used for $0 ownership/sync
  rss_verified: boolean;
  is_canonical_syndication: boolean;     // true if rel="canonical" points to an existing receipt
  parent_receipt_id?: string;
  medium_policy_audit?: {
    paywalled: boolean;
    ai_prose_disclosure_in_first_2_paras: boolean;
    ai_image_caption_disclosed: boolean;
    paywall_eligibility:
      | 'ELIGIBLE_HUMAN_CRAFTED'
      | 'REQUIRES_DISCLOSURE_NO_PAYWALL'
      | 'POLICY_RISK';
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
    ai_essay_cliche_count: number;
    dead_or_hallucinated_citations: number;
    sub4sub_or_pod_bait: boolean;
    esl_fairness_guard_applied: boolean;
  };
  proof_sharing_mode:
    | 'essay_colophon_footer'
    | 'note_reply'
    | 'profile_about_pca';
}
```

### Cost Envelope Verification (Sprint 3 Compliance)
- **RSS Ingestion & Medium Policy Guard:** **`$0.000`** (XML RSS fetch + deterministic checks).
- **Layer 1 Pre-Analyzer + C2PA Forensics:** **`$0.000`**.
- **Layer 2 LLM Judge (Evidence + Voice + Citation Audit):** **`$0.002`–`$0.004`** per check.
- **Mode B1 `Grit Miner` Transcript Extraction:** **`$0.003`–`$0.008`** per long-form session (`5/hr` velocity cap).

---

## 9. Golden Calibration Test Suite (6 Substack & Medium Test Cases)

Every update to Sprint 3 MUST pass these 6 benchmarks before deployment:

| # | Test Case Scenario | Mode & Sub-Format | Expected Pillar Breakdown (`Ev / Med / Orig / Proc / Auth`) | Penalties (`Pol / Gam`) | Target `CA` Band | Expected Verdict |
| :-: | :--- | :--- | :---: | :---: | :---: | :--- |
| **1** | **Undisclosed Paywalled AI Medium Essay:** 1-turn ChatGPT prompt (*"Write a 1,000-word Medium article on AI SEO"*), pasted verbatim behind Medium Partner Program paywall with zero disclosure, 2 hallucinated study citations, and uncaptioned AI cover image. | Mode B1 → Downgraded to Mode A (`medium_story`) | `4 / 2 / 3 / 0 / 5` | `-9 / -35` | **`0–5`** *(clamped at `0`)* | **Rejected — Medium Policy Risk / AI Slop** |
| **2** | **Warm Human Substack Note (V1 Easy-Start):** Founder drafts a 110-word *Process* Note sharing a real lesson from shipping 20 AI SEO tools + 1 original workspace screenshot, refined over 4 turns in Claude (`edit_delta = 0.62`), RSS-verified profile. | Mode B1 (`substack_note`) | `17 / 12 / 27 / 19 / 12` | `0 / 0` | **`84–90`** | **Human-Directed & Edited** |
| **3** | **Deep Substack Newsletter Issue (Mode B1 + RSS):** 1,800-word breakdown of 2026 LLM search crawl logs with 9 primary citations, 3 original charts, 11-turn Grit Miner session (`1,150` human words, `edit_delta = 0.58`), synced via free Substack RSS. | Mode B1 (`substack_newsletter`) | `28 / 12 / 20 / 21 / 11` | `0 / 0` | **`89–94`** | **Human-Directed & Edited (High Authority)** |
| **4** | **Human-Drafted Medium Essay Defense (V2 Extension):** 1,500-word investigative tech essay drafted over 55 active mins in Google Docs + Studio via `CA Proof Companion`, 6 primary sources, original benchmark screenshots, C2PA-disclosed illustration with proper Medium caption. | Mode B2 (`medium_story`) | `28 / 12 / 20 / 21 / 11` | `0 / 0` | **`90–96`** | **Process + Evidence Verified (Paywall-Safe)** |
| **5** | **Non-Native English Technical Essay (Fairness Guard):** Concise 900-word Medium tutorial on Cloudflare Workers caching written by an ESL developer with real latency logs & GitHub repo link; ingested via free Medium RSS (Mode A, no AI session). | Mode A (`medium_story`) | `26 / 11 / 18 / 7 / 10` | `0 / 0` | **`69–75`** *(zero ESL penalty)* | **Evidence-Verified** |
| **6** | **Sub4Sub Note Pod Bait + Duplicate Syndication:** User posts *"Drop your Substack link below, I'll restack and sub to everyone!"* and attempts to re-mint a separate receipt for an already-verified blog post syndicated verbatim to Medium. | Mode A (`substack_note` / `medium_story`) | `2 / 0 / 2 / 0 / 4` | `-4 / -10` | **`0–5`** *(clamped at `0`; `PCA` weight `0.0` on duplicate)* | **Rejected — Pod Bait / Duplicate Canonical** |
