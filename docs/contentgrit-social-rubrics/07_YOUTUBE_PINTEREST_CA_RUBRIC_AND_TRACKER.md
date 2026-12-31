# ContentGrit V8.6 — Sprint 7: YouTube Long-Form & Pinterest Content Authority (`CA`) Rubric & Effort-Tracking Spec

**Status:** Locked V8.6 Platform Specification (Sprint 7 of 7 — Completes V8.6 Social Suite)  
**Parent Engine:** [`00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md`](./00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md)  
**Target Brand:** ContentGrit (`contentgrit.com` / `doitwithai.tools/studio`)  
**Platforms Covered:** YouTube Long-Form (`youtube_long_form` — `16:9` tutorials, breakdowns, podcasts, case studies) & Pinterest (`pinterest_pin` — Static Editorial Infographics, Original Photo Pins, and Multi-Page Idea/Carousel Pins)  
**Last Researched & Verified:** December 31, 2026

---

## 1. Executive Summary & 2026–2027 YouTube Long-Form & Pinterest Platform Reality

Sprint 7 closes the ContentGrit V8.6 social-rubric suite with the web's two highest-longevity **evergreen visual search engines**: **YouTube Long-Form** (where videos compound for years and rank #1/#2 in Google AI Overviews) and **Pinterest** (where Pins are explicitly built to drive outbound referral traffic). Unlike LinkedIn, X, or Facebook, **both platforms welcome clickable destination links with zero reach penalty** — and both rolled out strict 2025–2026 provenance and anti-AI-slop controls.

### Verified 2025–2026 YouTube Long-Form & Pinterest Research Baseline

| Platform / Policy | Verified 2025–2026 Fact | Strategic Implication for ContentGrit `CA` |
| :--- | :--- | :--- |
| **YouTube Data API v3 Free Quota Overhaul (June 1, 2026)** | YouTube Data API v3 remains **`$0.000`** with **10,000 free quota units/day** per project for read/metadata endpoints (`videos.list` = **`1` unit**, enabling up to 10,000 free video verifications/day!). Since **June 1, 2026**, `videos.insert` and `search.list` moved to separate `100 calls/day` buckets; `thumbnails.set` accepts up to 50 MB (Sep 14, 2026) ([Social-API, Nov 2026](https://social-api.ai/blog/youtube-api-quota-2026-upload-limit); [Outstand, Sep 2026](https://www.outstand.so/blog/youtube-api-pricing-quota)). | Unlike X (`$0.005/read`) or Reddit (API closed), ContentGrit can verify YouTube video titles, descriptions, chapter timestamps, duration, and channel ownership via **free `videos.list` (`1` unit = `$0.000`)**. |
| **YouTube C2PA *"Captured with a camera"* & Feb 2027 YPP Overhaul** | YouTube displays a **"Captured with a camera"** disclosure when a video carries an unbroken **C2PA v2.1+** hardware provenance chain with unaltered audio/visuals (separate from *"How this content was made"* AI disclosure). On **July 15, 2025**, YouTube renamed "repetitious content" to **"inauthentic content"** (demonetizing mass-produced AI slop), and on **February 1, 2027**, the YPP entry bar for new long-form channels doubles from 4,000 to **8,000 watch hours in 365 days** ([YouTube Help — C2PA](https://support.google.com/youtube/answer/15446725?hl=en); [YouTube Help — YPP](https://support.google.com/youtube/answer/1311392?hl=en); [AIR Media-Tech, Dec 2026](https://air.io/en/monetization/youtube-monetization-policy-changes-2026-a-complete-dated-timeline)). | `CA` rewards deep chaptered demonstrations, authentic NLE/camera provenance, and original research scripts — protecting long-form creators from "inauthentic content" flags and proving real human depth for sponsors and B2B buyers. |
| **Pinterest *"AI Modified"* Label & User GenAI Tuner (2025–2026)** | Rolled out globally on **April 30, 2025** and expanded through 2026, Pinterest applies an **`AI modified`** badge (bottom-left of close-up view) via **three independent layers**: (1) **IPTC `Digital Source Type`** (`trainedAlgorithmicMedia`) and partial C2PA inspection, (2) **Pinterest's own pixel visual classifiers** (which fire even if metadata is stripped), and (3) **creator disclosure**. Users can explicitly toggle ***"Refine your recommendations → Gen AI interests"*** to see fewer AI-labeled Pins, tilting feeds toward human-made Pins ([PrivyClean, Dec 2026](https://www.privyclean.app/pinterest-ai-detection); [BlankAI, Sep 2026](https://blankai.app/pinterest-ai-modified-label); [AIInfoRemover, Dec 2026](https://aiinforemover.com/blog/pinterest-ai-label); [MetaShredder](https://metashredder.com/pinterest-ai-modified-label/)). | ContentGrit's `$0` pre-upload **IPTC + C2PA Inspector** catches accidental AI-edit metadata tags (e.g., Canva AI / Photoshop Generative Fill) before pinning so authentic human infographics & photos avoid false-positive `AI modified` suppression. |
| **Pinterest Destination-Link Synergy** | Pinterest operates as a visual search engine where outbound destination URLs are core to every Pin's utility (no external-link penalty). | A `pinterest_pin` receipt verifies **both** the Pin's visual craft/clarity **and** links to the destination blog/tool's canonical `ca_receipt` — eliminating clickbait Pin-to-AI-slop funnels. |

---

## 2. Supported Sub-Formats & Shared Engine Overrides

Sprint 7 covers two evergreen search-discovery formats under Sprint 0's master equation:

$$CA_{\text{raw}} = S_{\text{evidence}} + S_{\text{media}} + S_{\text{originality}} + S_{\text{process}} + S_{\text{author}} - P_{\text{polish}} - P_{\text{gaming}}$$

$$CA_{\text{final}} = \text{clamp}\big(\text{round}(CA_{\text{raw}}),\ 0,\ CA_{\text{cap}}(\text{mode})\big)$$

### Sub-Format Constants Table

| Parameter | `youtube_long_form` (`16:9`, `>= 3` minutes) | `pinterest_pin` (`2:3` `1000×1500` Static Infographic / Photo Pin / Multi-Page Pin) |
| :--- | :---: | :---: |
| **Bayesian `PCA` Format Weight ($w_i$)** | `1.2` *(matches Sprint 0 long-form YouTube / newsletter tier)* | `0.7` *(standalone Pin)* / `0.9` *(multi-slide infographic or paired with verified canonical destination receipt)* |
| **Mode A Cap (`Evidence-Verified`)** | `88` | `86` |
| **Mode B1 Cap (`Human-Directed & Edited`)** | `94` (`100` w/ camera/NLE/demo proof) | `93` (`98` w/ original camera/chart + verified canonical destination) |
| **Mode B2 Cap (`Process + Evidence Verified`)** | `100` | `98` |
| **Human Word Floor ($W_{\min}$ for `S_process`)** | `120` human script/outline words | `35` human research/copy words *(or inherits parent blog's `grit_session`)* |
| **Target Word Saturation ($W_{\text{sat}}$)** | `900` human words | `180` human words |
| **Target Turn Saturation ($T_{\text{sat}}$)** | `10` substantive turns | `4` substantive turns |
| **Target Active Time Saturation ($M_{\text{sat}}$, Mode B2)** | `45` active minutes | `12` active minutes |
| **Minimum Substantive Length (Pre-Analyzer)** | `180` seconds (`3` mins) & `300` spoken transcript words | `2:3` vertical (`>= 600×900` px) + non-empty title, alt-text & destination URL |

---

## 3. 100-Point YouTube Long-Form & Pinterest `CA` Scoring Rubric

Because `youtube_long_form` is a deep spoken/visual demonstration medium and `pinterest_pin` is a high-craft visual-search entry point, their pillar allocations are tailored accordingly:

### Pillar Weight Allocation by Sub-Format

| Pillar | `youtube_long_form` | `pinterest_pin` | Primary Verification Layer |
| :--- | :---: | :---: | :--- |
| **1. `S_evidence` (Demonstrated Proof, Chapters & Destination Integrity)** | `28` | `20` | Layer 1 API/URL Check + Layer 2 Text LLM Judge |
| **2. `S_media` (Camera/NLE Provenance, Visual Craft & IPTC/C2PA)** | `20` | `30` | Layer 1 `$0` WASM Container / IPTC / C2PA Forensics |
| **3. `S_originality` (First-Hand Depth, Unique Visual Design & Utility)** | `18` | `18` | Layer 2 LLM Judge + Perceptual Uniqueness Check |
| **4. `S_process` (Verified Human Research, Scripting & Design Effort)** | `22` | `20` | Sprint 0 `S_process` Engine (Mode A/B1/B2 or Parent Link) |
| **5. `S_author` (Verified Channel / Domain Claim & Continuity)** | `12` | `12` | Free YouTube `videos.list` / Claimed Domain Match |
| **Total Positive Ceiling** | **`100`** | **`100`** | — |
| **`P_polish` (Clickbait, AI-Slop Tells & Missing Disclosure)** | `0` to `-15` | `0` to `-15` | Layer 1 Deterministic Guard |
| **`P_gaming` (Inauthentic Faceless Farm, Bait-and-Switch Pin & Clones)** | `0` to `-35` | `0` to `-35` | Sprint 0 Anti-Gaming Walls |

---

### Detailed Criterion Breakdown

#### Pillar 1: `S_evidence` — Demonstrated Proof & Destination Integrity (`28` YouTube / `20` Pinterest)
- **YouTube Long-Form (`28 pts`):**
  - **Live Walkthrough / Reproducible Evidence (`0–12 pts`):** Screen-recorded tests, real code/tools, hardware demos, or primary-data walkthroughs documented in the transcript.
  - **Structured Chapter Timestamps & Source Links (`0–8 pts`):** Clean `00:00` chapters in the YouTube description + primary documentation/dataset URLs verified via free `videos.list`.
  - **Honest Failure Modes & Trade-Offs (`0–8 pts`):** Covers edge cases, pricing/performance limits, or what broke during testing.
- **Pinterest Pin (`20 pts`):**
  - **Destination-to-Pin Truthfulness (`0–12 pts`):** Destination URL loads cleanly (`200 OK`), directly delivers the exact guide/checklist/recipe/data promised on the Pin image, and earns an instant **`+6` bonus** (within cap) if the destination page already holds a verified ContentGrit `ca_receipt` (`CA >= 75`).
  - **Concrete On-Pin Data / Actionable Steps (`0–8 pts`):** Pin graphic conveys real structured value (comparison matrix, step-by-step framework, exact metrics) rather than vague clickbait text.

#### Pillar 2: `S_media` — Provenance, Visual Craft & IPTC/C2PA (`20` YouTube / `30` Pinterest)
Evaluated at **`$0.000`** via client-side WASM header/metadata inspection:
- **YouTube Long-Form (`20 pts`):**
  - **Tier 1 (`16–20 pts`):** Unbroken C2PA v2.1+ **"Captured with a camera"** hardware provenance, authentic studio/webcam + screen-recording walkthrough, or verified multi-track NLE export (`DaVinci Resolve`, `Premiere Pro`, `Final Cut`, `OBS`, `Remotion`).
  - **Tier 2 (`8–14 pts`):** Hybrid documentary/explainer combining original human voiceover & charts with disclosed AI B-roll.
  - **Tier 3 (`0–4 pts`):** Faceless static-image slideshow with generic unedited TTS.
- **Pinterest Pin (`30 pts`):**
  - **Original Visual Craft (`0–18 pts`):** Custom vector/HTML/Figma/Canva-crafted editorial infographic, real photography (`C2PA_HARDWARE_VERIFIED` or clean camera EXIF), or real product/UI screenshot with crisp visual hierarchy.
  - **Pinterest Native Spec & Legibility (`0–6 pts`):** Clean `2:3` vertical aspect ratio (`1000×1500` px recommended), readable mobile typography, zero blurry upscales or rival watermarks.
  - **IPTC / C2PA Cleanliness & Honest Disclosure (`0–6 pts`):** Full credit for genuinely human-made graphics/photos free of accidental AI-edit metadata tags (`IPTC Digital Source Type` clean); honest AI artwork retains transparent disclosure (capped at `10/30` in `S_media` so synthetic Pins cannot claim original-photography points).

#### Pillar 3: `S_originality` — First-Hand Depth & Unique Design (`18 pts`)
- **YouTube Long-Form:** Non-obvious thesis, lived testing takeaways, and cross-video transcript variation (`cosine < 0.72` vs. creator's last 10 videos to stay clear of YouTube's "inauthentic content" demonetization).
- **Pinterest Pin:** Perceptual hash uniqueness against stock/re-pinned templates + fresh visual framing (matches Pinterest's "Fresh Pin" distribution model).

#### Pillar 4: `S_process` — Verified Human Effort (`22` YouTube / `20` Pinterest)
Computed by **Sprint 0's `S_process` Logarithmic Engine**:
- **YouTube Long-Form (`P_max = 22`):** Mode A capped at `7/22`; Mode B1 `Grit Miner` compares AI research/script chat against the final spoken `.srt` transcript (`0.40 / 0.35 / 0.25`); Mode B2 `CA Proof Companion` tracks full research + scripting time across AI tabs, docs, and Studio.
- **Pinterest Pin (`P_max = 20`):** Supports **Parent-Receipt Effort Inheritance**! If a creator designs a Pin to promote an article/tool they already researched and verified via Mode B1/B2 on ContentGrit, the Pin can inherit up to `75%` of its `S_process` credit from the linked parent `grit_session` (plus `25%` for Pin copy/visual iteration) — making Pinterest workflows effortless in V1!

#### Pillar 5: `S_author` — Verified Channel / Domain Claim (`12 pts`)
- **YouTube Long-Form:** Verified via free YouTube Data API v3 `videos.list` (`1` unit) + channel description/About link to `contentgrit.com/u/<handle>` (or free OAuth channel check).
- **Pinterest Pin:** Verified via **Pinterest Claimed Website Domain** matching the creator's verified `contentgrit.com` domain/author profile.

---

## 4. V1 Easy-Start vs. V2 Effort Tracking Architecture (`$0.000` API Spend)

### V1 Easy-Start Flow (`$0.000` API & Video LLM Spend)

1. **YouTube Long-Form (Zero-Video-LLM Pipeline):**
   - Creator pastes their **YouTube Video URL** (`youtube.com/watch?v=...`) + their **script or `.srt`/`.vtt` transcript** + optional **Mode B1 `Grit Miner`** research/script chat link + client-side WASM MP4 header hash (for C2PA/NLE verification).
   - ContentGrit calls free YouTube Data API v3 **`videos.list` (`1` unit = `$0.000`)** to verify live title, description, chapter timestamps, duration, and channel ID — never paying for heavy video decoding.
2. **Pinterest Pin (`$0.000` Pre-Upload IPTC/C2PA Inspector + Parent-Receipt Link):**
   - Creator drops their `1000×1500` Pin PNG/JPG (inspected locally via WASM for IPTC `Digital Source Type`, C2PA, resolution, and aspect ratio), pastes the Pin title/description/destination URL, and optionally links their **parent blog `ca_receipt`** (or a Mode B1 `Grit Miner` session).
   - Optional free **Pinterest API v5** integration (`pins:read` / `pins:write`) allows direct publishing from ContentGrit Studio with zero API fees.

### V2 Scaling Flow (`CA Proof Companion` Chrome MV3 Extension)

- Tracks active research, outline, and scripting time across AI chat tabs, Docs, GitHub, and ContentGrit Studio — **zero scraping** on `youtube.com` or `pinterest.com`.

---

## 5. `$0` Pre-Publish Compliance Guards (Deterministic Layer)

1. **YouTube Long-Form Guard (`$0.000`):**
   - Checks `videos.list` description for chapter timestamps (`00:00`) and primary source links.
   - Verifies WPM plausibility (`100–200 WPM` against video duration) and cross-video transcript uniqueness (`cosine < 0.72`).
   - Alerts creator if C2PA/encoder metadata indicates realistic synthetic scenes requiring YouTube's *"Altered or synthetic content"* toggle.
2. **Pinterest `AI Modified` Prevention & Destination Guard (`$0.000`):**
   - Scans PNG/JPG/WebP locally for **IPTC `Digital Source Type`** and **C2PA `trainedAlgorithmicMedia`** tags, warning creators *before* pinning if a minor Canva/Photoshop edit will trigger a false-positive `AI modified` badge.
   - Verifies destination URL returns `200 OK` (no broken links, no redirect chains to unrelated affiliate landing pages).

---

## 6. Anti-Slop & Anti-Gaming Detection Rules

### `P_polish` — Clickbait & Slop Penalty (`0` to `-15 pts`)

| Slop Pattern | Deterministic Trigger | Penalty |
| :--- | :--- | :---: |
| **Extreme Clickbait Title / Thumbnail Divergence** | YouTube title/Pin headline promises sensational claims (*"Google DEAD tomorrow!"*) unsupported by the transcript or destination page | `-5` pts |
| **Missing Required AI / Altered Disclosure** | Realistic synthetic video/Pin flagged by C2PA/IPTC with `creator_confirmed_disclosure: false` | `-5` pts |
| **Pinterest Keyword-Stuffed Description** | Pin description consists of raw comma-separated keyword spam (`> 10` hashtags or ungrammatical keyword lists) | `-5` pts |

*(Cap: `P_polish` cannot exceed `-15` pts total.)*

### `P_gaming` — Faceless Farm & Bait-and-Switch Walls (`0` to `-35 pts`)
Inherits Sprint 0's core walls (`1`-turn dump reject, `< 0.08` edit delta `-10` penalty) plus:

1. **YouTube Inauthentic / Mass-Produced Farm (`-20 pts`):** Cosine similarity `>= 0.85` across `>= 3` recent long-form transcripts or static-slideshow faceless template with zero original visual demonstrations.
2. **Pinterest Bait-and-Switch / Broken Destination (`-20 pts`):** Pin links to a `404` page, unrelated affiliate redirect, or thin `<200`-word AI-slop doorway page that does not deliver what the Pin image promised.
3. **YouTube Transcript-Duration Mismatch (`-15 pts`):** Pasted transcript word count diverges by `> 60%` from `videos.list` duration's plausible speaking rate.

---

## 7. Evergreen Proof-Sharing Playbook (YouTube & Pinterest)

Unlike short-form feeds, both platforms reward **direct, clickable proof links**:

1. **YouTube Description Top-Fold + Pinned Comment (Default for `youtube_long_form`):**
   - Place a clean 1-line link right below the summary and chapters in the YouTube description (clickable, zero reach penalty):
     > *Research trail, primary sources & verified human effort receipt (CA 94/100): `contentgrit.com/r/<short_id>`*
   - Mirror in the pinned top comment for high-intent viewers and sponsors.
2. **Pinterest Destination Page Proof Colophon + Pin Description Mention (Default for `pinterest_pin`):**
   - Keep the Pin's outbound URL pointing directly to the creator's canonical blog/tool page (which displays the full ContentGrit `CA` badge and receipt link cleanly above/below the article), preserving 100% of Pinterest referral traffic to the creator's own domain.

---

## 8. Database Payload Extensions & API Contract

Sprint 7 extends Sprint 0's `ca_receipts.platform_metadata` (`JSONB`) with **zero schema migrations**:

```typescript
export type EvergreenVisualSubFormat =
  | 'youtube_long_form'
  | 'pinterest_pin';

export interface YouTubePinterestReceiptMetadata {
  platform: 'youtube' | 'pinterest';
  sub_format: EvergreenVisualSubFormat;
  canonical_url?: string;
  youtube_metadata?: {
    video_id: string;
    verified_via_videos_list_api: boolean; // 1 free quota unit ($0.000)
    duration_sec: number;
    has_chapter_timestamps: boolean;
    has_c2pa_captured_with_camera: boolean;
    transcript_word_count: number;
    implied_wpm: number;
    cross_video_max_cosine: number;
  };
  pinterest_metadata?: {
    destination_url: string;
    destination_http_status: number;
    linked_parent_receipt_id?: string;     // Inherits verified blog/tool receipt
    inherited_process_credit: boolean;
    pin_width: number;
    pin_height: number;
    iptc_ai_source_tag_present: boolean;
    c2pa_ai_manifest_present: boolean;
    will_trigger_pinterest_ai_modified_label: boolean;
  };
  anti_slop_flags: {
    clickbait_divergence_detected: boolean;
    missing_required_ai_disclosure: boolean;
    keyword_stuffed_description: boolean;
    bait_and_switch_destination: boolean;
    esl_fairness_guard_applied: boolean;
  };
  proof_sharing_mode:
    | 'youtube_description_and_pinned_comment'
    | 'pinterest_canonical_destination_badge';
}
```

### Cost Envelope Verification (Sprint 7 Compliance)
- **YouTube Data API v3 (`videos.list`) & Pinterest API v5:** **`$0.000`** (10,000 free YouTube read units/day; free Pinterest v5).
- **Layer 1 Client-Side WASM MP4 / IPTC / C2PA + Destination HTTP Check:** **`$0.000`**.
- **Layer 2 Text LLM Judge (on Script/Transcript or Pin-to-Destination Audit):** **`$0.002`–`$0.004`** per check.
- **Mode B1 `Grit Miner` Extraction:** **`$0.003`–`$0.008`** per session (`5/hr` velocity cap).

---

## 9. Golden Calibration Test Suite (6 YouTube Long-Form & Pinterest Test Cases)

Every update to Sprint 7 MUST pass these 6 benchmarks before deployment:

| # | Test Case Scenario | Mode & Sub-Format | Expected Pillar Breakdown (`Ev / Med / Orig / Proc / Auth`) | Penalties (`Pol / Gam`) | Target `CA` Band | Expected Verdict |
| :-: | :--- | :--- | :---: | :---: | :---: | :--- |
| **1** | **Faceless YouTube AI Slop Channel:** 1-turn ChatGPT script (*"10 AI tools that will make you rich"*), 8-min static slideshow with generic TTS, `0.89` transcript cosine vs. last 3 videos, zero chapters/sources. | Mode B1 → Downgraded to Mode A (`youtube_long_form`) | `3 / 2 / 2 / 0 / 4` | `-5 / -30` | **`0–5`** *(clamped at `0`)* | **Rejected — YPP Inauthentic Slop Risk** |
| **2** | **Technical YouTube Walkthrough (V1 Easy-Start):** 14-min screen-recorded + camera-pip tutorial fixing Next.js SSR JSON-LD schema with live GSC verification, 10-turn Claude research session (`edit_delta = 0.60`), chapters + GitHub repo verified via free `videos.list`. | Mode B1 (`youtube_long_form`) | `26 / 18 / 16 / 20 / 11` | `0 / 0` | **`88–94`** | **Human-Directed & Edited (High Authority)** |
| **3** | **C2PA Hardware Documentary / Review (V2 Extension):** 22-min field-tested camera review carrying YouTube's **"Captured with a camera"** C2PA v2.1+ badge, drafted over 50 active mins via `CA Proof Companion`, full primary benchmark links in description. | Mode B2 (`youtube_long_form`) | `27 / 20 / 17 / 21 / 12` | `0 / 0` | **`93–98`** | **Process + Evidence Verified** |
| **4** | **Editorial Infographic Pin Linked to Verified Blog:** Crisp `1000×1500` custom vector infographic summarizing an already-verified `CA 92` blog post (clean IPTC/C2PA metadata, `200 OK` destination, inherits parent `grit_session` effort, claimed domain). | Mode B1 (`pinterest_pin`) | `19 / 27 / 16 / 18 / 11` | `0 / 0` | **`88–93`** | **Human-Directed & Edited (Clean Human Pin)** |
| **5** | **Non-Native English Engineering Tutorial (Fairness Guard):** 11-min screen-recorded Cloudflare Workers debugging video by an ESL developer with real terminal logs and chapters; Mode A (`videos.list` + `.srt`, no AI session). | Mode A (`youtube_long_form`) | `24 / 17 / 15 / 7 / 10` | `0 / 0` | **`70–76`** *(zero ESL penalty)* | **Evidence-Verified** |
| **6** | **Bait-and-Switch AI-Slop Pinterest Pin:** Undisclosed synthetic AI image (`IPTC trainedAlgorithmicMedia`) with keyword-stuffed description linking to a thin 150-word affiliate doorway page that fails to deliver the Pin's promised checklist. | Mode A (`pinterest_pin`) | `2 / 6 / 2 / 0 / 3` | `-10 / -20` | **`0–5`** *(clamped at `0`)* | **Rejected — Bait-and-Switch / AI-Modified Spam** |
