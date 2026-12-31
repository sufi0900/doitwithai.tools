# ContentGrit V8.6 — Dedicated Standalone Deep Dive: Substack Content Authority (`CA`) Rubric & Effort-Tracking Spec

**Status:** Locked V8.6 Standalone Platform Specification (Expands & Supersedes Substack Section of Sprint 3)  
**Parent Engine:** [`00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md`](./00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md)  
**Target Brand:** ContentGrit (`contentgrit.com` / `doitwithai.tools/studio`)  
**Platforms Covered:** Substack Full Ecosystem — `substack_note` (Text & Visual Notes), `substack_newsletter` (Free & Paid Issues), `substack_live_podcast` (Recording Studio Video/Audio Podcasts & Livestreams), and `substack_chat_thread` (Subscriber Chat AMAs / Touchpoints)  
**Last Researched & Verified:** December 31, 2026

---

## 1. Executive Summary & 2026–2027 Substack Ecosystem Reality

Substack in late 2026 is no longer "just an email newsletter tool" — it has evolved into a **full-stack creator media network** combining algorithmic social discovery (**Notes**), direct-to-inbox essays (**Newsletters**), native multimedia (**Recording Studio, Podcasts, Live Video + Auto-Clips**), and intimate community touchpoints (**Subscriber Chat**). Because Substack does not enforce a blanket AI ban, **reader authenticity and Restacks** act as the real filter: warm, specific, human-authored Notes drive 60%–70% of subscriber growth, while generic AI prose gets silently scrolled past.

This standalone deep-dive expands Sprint 3's combined Substack/Medium rubric into a **Substack-only master spec** covering all 4 native Substack surfaces, **Visual Note forensics**, **Newsletter-to-Notes effort inheritance**, and **`$0.000` Public + Podcast RSS verification**.

### Verified 2025–2026 Substack Research Baseline

| Signal / Feature | Verified 2025–2026 Fact | Strategic Implication for ContentGrit `CA` |
| :--- | :--- | :--- |
| **Late-2025 / 2026 Notes Algorithm Shift ("Favors the Unknown")** | Substack rebuilt the Notes feed so it **no longer prioritizes creators you already follow** — the majority of the feed now comes from non-followed writers. **Restacks are Signal #1** (a Restack exposes your Note directly to the restacker's subscriber graph). Case studies show **60%–70% of new subscriber growth** comes directly from consistent Notes (2–5/day) ([Niusleters, 2026](https://niusleters.com/en/blog/substack-2026-whats-changed-whats-working-and-whats-not); [Write A Catalyst, Aug 2026](https://medium.com/write-a-catalyst/the-substack-rules-changed-heres-your-2026-playbook-9d15e1f0849f); [ThriveWithCarrie, May 2026](https://thrivewithcarrie.substack.com/p/substack-notes-strategy-2026); [WanderWealth, Feb 2026](https://wanderwealth.substack.com/p/whats-the-1-way-to-grow-on-substack)). | `substack_note` must optimize for **Restack-worthiness**: crisp single-idea clarity, warm first-person process/vulnerability, and genuine generosity — penalizing robotic AI threads or Sub4Sub pods. |
| **Visual Notes Surge (1-in-3 Media Ratio)** | Roughly **1 in 3 high-performing Notes** now attaches a photo, workspace snapshot, quote screenshot, or short video clip, backed by Substack's redesigned scrollable Media tab ([Niusleters, 2026](https://niusleters.com/en/blog/substack-2026-whats-changed-whats-working-and-whats-not); [Write A Catalyst, Aug 2026](https://medium.com/write-a-catalyst/the-substack-rules-changed-heres-your-2026-playbook-9d15e1f0849f)). | `substack_note` elevates original screenshots, real desk/workspace photos, and Quote Cards in `S_media` (`18` pts) while keeping text-only Notes fair via voice-strength scoring. |
| **Recording Studio, Live Video & Podcasts (2026)** | Substack launched its built-in **Recording Studio** (solo or up to 2 guests), **RTMP Live Video** (which emails 100% of subscribers bypassing algorithms and auto-saves as a draft post), **automatic WebVTT word-level transcripts**, **AI-assisted highlight clips** (~500,000 free subs driven; optional auto-upload of top 2 clips to YouTube Shorts), and **IAB Tech Lab–certified podcast hosting** with free public & private subscriber RSS feeds ([Substack Features](https://substack.com/features); [Substack Podcast Guide, Oct 2026](https://substack.com/how-to-start-a-podcast)). | Adding `substack_live_podcast` lets creators verify live shows and video/audio podcasts at **`$0.000` video-LLM cost** using Substack's own auto-generated **WebVTT transcript + Podcast RSS feed**. |
| **Native Notes Scheduling & No Public Write API** | Substack shipped **native Notes scheduling** in March–April 2026 (up to 3 months ahead), followed by Typefully (Jul 2026) and Buffer (Sep 2026). Substack still has **no documented public write API**, but exposes **free public XML RSS feeds** (`https://<pub>.substack.com/feed` or `<custom-domain>/feed`) and built-in **Version History with Restore** + **Block AI Crawlers** settings ([Buffer, Oct 2026](https://buffer.com/resources/substack-notes-scheduler/); [PublishPort, Sep 2026](https://www.publishport.app/blog/auto-publish-to-substack); [Substack Features](https://substack.com/features)). | V1 uses **`$0.000` Public Publication & Podcast RSS polling** for newsletters/podcasts + **zero-friction paste / Mode B1 `Grit Miner`** for Notes, paid paywalled issues, and Subscriber Chat — with **zero stored Substack session cookies or ToS-risky browser bots**. |

---

## 2. Supported Substack Sub-Formats & Shared Engine Overrides

All four Substack formats plug cleanly into Sprint 0's master equation:

$$CA_{\text{raw}} = S_{\text{evidence}} + S_{\text{media}} + S_{\text{originality}} + S_{\text{process}} + S_{\text{author}} - P_{\text{polish}} - P_{\text{gaming}}$$

$$CA_{\text{final}} = \text{clamp}\big(\text{round}(CA_{\text{raw}}),\ 0,\ CA_{\text{cap}}(\text{mode})\big)$$

### Sub-Format Constants Table

| Parameter | `substack_note` (Standalone or Visual Note) | `substack_newsletter` (Free or Paid Newsletter Issue) | `substack_live_podcast` (Live Video / Audio or Video Podcast Episode) | `substack_chat_thread` (Subscriber Chat AMA / Breakdown) |
| :--- | :---: | :---: | :---: | :---: |
| **Bayesian `PCA` Format Weight ($w_i$)** | `0.7` *(standalone)* / `0.9` *(deep `>120`w)* / **`0.4`** *(repurposed derivative of a verified Newsletter)* | `1.2` *(newsletter tier)* | `1.2` *(long-form multimedia tier)* | `0.6` *(community touchpoint)* |
| **Mode A Cap (`Evidence-Verified`)** | `84` | `88` | `88` | `82` |
| **Mode B1 Cap (`Human-Directed & Edited`)** | `92` (`96` w/ original photo/screenshot) | `94` (`100` w/ original data/media) | `94` (`100` w/ live recording/transcript) | `90` |
| **Mode B2 Cap (`Process + Evidence Verified`)** | `96` | `100` | `100` | `94` |
| **Human Word Floor ($W_{\min}$ for `S_process`)** | `35` human words *(or inherited from parent newsletter)* | `120` human words | `100` human outline/prep words | `35` human words |
| **Target Word Saturation ($W_{\text{sat}}$)** | `180` human words | `1,000` human words | `600` human prep/notes words | `180` human words |
| **Target Turn Saturation ($T_{\text{sat}}$)** | `4` substantive turns | `10` substantive turns | `7` substantive turns | `4` substantive turns |
| **Target Active Time Saturation ($M_{\text{sat}}$, Mode B2)** | `8` active mins | `45` active mins | `35` active mins | `10` active mins |
| **Minimum Substantive Length (Pre-Analyzer)** | `25` words (`<25` words = `micro_note`, ineligible for full `CA` badge unless paired with original chart/photo) | `500` words | `5` minutes & `400` WebVTT transcript words | `60` words across thread replies |

---

## 3. 100-Point Substack `CA` Scoring Rubric

### Pillar Weight Allocation Across All 4 Substack Surfaces

| Pillar | `substack_note` | `substack_newsletter` | `substack_live_podcast` | `substack_chat_thread` | Primary Verification Layer |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **1. `S_evidence` (Primary Sources, Metrics & Concrete Proof)** | `18` | `30` | `26` | `22` | Layer 1 RSS/Link Check + Layer 2 LLM Judge |
| **2. `S_media` (Original Photos, Screenshots, Audio/Video & Charts)** | `18` | `14` | `22` | `10` | Layer 1 `$0` Forensics (C2PA / EXIF / WebVTT) |
| **3. `S_originality` (Warm Human Voice, Restack Value & POV)** | `30` | `22` | `18` | `32` | Layer 2 LLM Judge + Voice/Perspective Delta |
| **4. `S_process` (Verified Human Research, Drafting & Prep)** | `20` | `22` | `22` | `22` | Sprint 0 `S_process` Engine (or Parent Inheritance) |
| **5. `S_author` (RSS Ownership, Custom Domain & Continuity)** | `14` | `12` | `12` | `14` | Free Publication/Podcast RSS + `PCA` History |
| **Total Positive Ceiling** | **`100`** | **`100`** | **`100`** | **`100`** | — |
| **`P_polish` (AI Voice Tells, Sub4Sub Pods & Hype Clichés)** | `0` to `-15` | `0` to `-15` | `0` to `-15` | `0` to `-15` | Layer 1 Deterministic Regex + Voice Check |
| **`P_gaming` (Zero-Edit AI Paste, Hallucinated Citations & Spam)** | `0` to `-35` | `0` to `-35` | `0` to `-35` | `0` to `-35` | Sprint 0 Anti-Gaming Walls |

---

### Detailed Criterion Breakdown

#### Pillar 1: `S_evidence` — Primary Sources, Metrics & Concrete Proof (`18–30 pts`)
- **Primary Inline Citations (`0–12 pts` Newsletters; `0–10 pts` Podcasts; `0–6 pts` Notes/Chat):** Direct links to primary datasets, official docs, studies, repos, or live product logs (zero link penalty on Substack newsletters and show-notes!).
- **Real Operational Numbers & Lived Cases (`0–10 pts`):** Specific subscriber/revenue/traffic/engineering baselines, real conversations, or verifiable personal experiments.
- **Explicit Trade-Offs & Limitations (`0–8 pts` Newsletters/Podcasts; `0–4 pts` Notes):** States what failed, edge cases, or dissenting perspectives.

#### Pillar 2: `S_media` — Original Visuals, Screenshots & Multimedia (`10–22 pts`)
- **Visual Notes (`18 pts` on `substack_note`):** Directly reflects Substack's 2026 1-in-3 visual Note surge:
  - Real workspace/process photo (`C2PA_HARDWARE_VERIFIED` or authentic camera EXIF), real product/analytics screenshot, or bespoke chart/diagram = **`14–18 pts`**.
  - Native Substack Quote Card pulled from a verified parent newsletter = **`8–10 pts`**.
  - Generic Unsplash stock photo or ungrounded AI art = **`0–3 pts`**.
- **Live Video & Podcasts (`22 pts` on `substack_live_podcast`):** Verified via **Substack Podcast RSS enclosure + WebVTT transcript** (`$0.000` video-LLM cost!), rewarding live guest interviews, screen-shared walkthroughs, and multi-speaker real-time dialogue.

#### Pillar 3: `S_originality` — Warm Human Voice, Restack Value & POV (`18–32 pts`)
- **Unmistakable Human Voice (`0–14 pts` Notes/Chat; `0–10 pts` Newsletters):** Natural cadence, personal warmth, concrete opinion, and zero robotic LLM transition glue.
- **Restack & Highlight Worthiness (`0–10 pts` Notes; `0–8 pts` Newsletters):** Single clear idea per Note (Tactical / Process / Proof / Vulnerability / Generosity) that another writer would proudly Restack to their own subscribers.
- **Information Gain (`0–6 pts`–`0–8 pts`):** Original synthesis, personal experiment, or counterintuitive observation not already commoditized across generic SEO blogs.

#### Pillar 4: `S_process` — Verified Human Effort & Newsletter-to-Notes Inheritance (`20–22 pts`)
Computed by **Sprint 0's `S_process` Logarithmic Engine**:
- **Mode A (RSS / Paste Only):** Capped at `7/22` (`6/20` on Notes).
- **Mode B1 (`Grit Miner` — Chat Share Link / Transcript):** Redistributes weights to **`0.40 * f_words + 0.35 * f_turns + 0.25 * f_edit`**.
- **Newsletter-to-Notes Effort Inheritance (Substack-Specific V1 Accelerator):**
  - Because top Substack writers routinely distill `3–5` Notes from one 2,000-word newsletter issue, a `substack_note` can link to a verified parent `substack_newsletter` receipt to **inherit up to `75%` of `S_process`** (while setting the derivative Note's Bayesian `PCA` weight to `0.4` so one essay never inflates `PCA` 6x!).
- **Mode B2 (`CA Proof Companion` Chrome MV3):** Tracks active research and drafting across AI chat tabs, Docs/Notion, Studio, and opt-in local-only session timing on `substack.com/publish` (aggregate minutes + revision delta only; never raw keystrokes, never automated posting).

#### Pillar 5: `S_author` — RSS Ownership, Custom Domain & Continuity (`12–14 pts`)
- **Free Public RSS & Custom Domain Ownership (`0–6 pts`):** Verified automatically at `$0.000` by polling `https://<pub>.substack.com/feed` (or `<custom-domain>/feed`) and matching the publication's About page / author link to `contentgrit.com/u/<handle>`.
- **Publication & Niche Continuity (`0–4 pts`–`0–5 pts`):** Semantic alignment (`cosine >= 0.45`) with prior verified receipts.
- **Human Touchpoint Signals (`0–3 pts`):** Active creator replies, Subscriber Chat presence, or Live/Podcast host continuity.

---

## 4. V1 Easy-Start vs. V2 Effort Tracking Architecture (`$0.000` RSS-First)

### V1 Easy-Start Flow (`$0.000` API Spend, Zero Extension, Zero Cookie Sharing)

1. **Public Newsletters & Podcasts — Free XML RSS Auto-Sync (`$0.000`):**
   - Creator registers their public Substack RSS URL (`https://<pub>.substack.com/feed` or podcast feed) once in ContentGrit.
   - Each new free issue or podcast episode is pulled automatically via XML RSS (`$0.000`, zero scraping ToS risk). For paid paywalled issues (where RSS exposes only the free preview), the creator pastes the full draft from Substack's editor.
2. **Substack Notes — Mode B1 `Grit Miner` or Parent-Newsletter Link (<20 seconds):**
   - Creator pastes their Note text (+ optional pre-upload screenshot/photo) and either links their **ChatGPT/Claude/Gemini research session** OR links the **parent `substack_newsletter` receipt** it was distilled from.
   - Creator schedules natively via **Substack's built-in 3-month Notes scheduler** (or Buffer/Typefully) — ContentGrit **never** asks for Substack login cookies or drives Substack's DOM.
3. **Substack Live & Podcasts — `$0.000` WebVTT Transcript Ingestion:**
   - Creator exports/pastes Substack's auto-generated **WebVTT transcript** alongside their show-notes/prep chat session — evaluated at `$0.002–$0.004` text-LLM cost instead of expensive audio/video GPU inference.

### V2 Scaling Flow (`CA Proof Companion` Chrome MV3 Extension)

- Tracks active research and drafting time across AI chat tabs, Docs/Notion, and Studio, plus strictly **opt-in, read-only local drafting timer** on `substack.com/publish` (zero DOM clicks, zero automated Notes/comment bots).

---

## 5. `$0` Substack Voice & RSS Forensics (Deterministic Layer)

Before invoking Layer 2 (`$0.002–$0.004`), ContentGrit runs three **`$0.000`** deterministic checks:

1. **Newsletter-to-Notes Deduplicator:** Links derivative Notes to their parent `substack_newsletter` receipt, caps derivative `PCA` weight at `0.4`, and blocks verbatim duplicate Notes posted within 14 days.
2. **Notes Link-Hygiene & Visual Readiness Check:** Flags promotional hard-sell links inside Notes (which depress Restacks) and checks whether attached images carry authentic EXIF/C2PA or are generic stock.
3. **Paid-Preview Truncation Guard:** Detects when a user accidentally pastes only a Substack paywall teaser (*"Keep reading with a 7-day free trial..."*) instead of the full essay, prompting them to paste the complete draft before scoring.

---

## 6. Substack Anti-Slop & Anti-Gaming Detection Rules

### `P_polish` — Substack Anti-Slop & Pod Penalty (`0` to `-15 pts`)
Strictly guarded by Stanford HAI non-native English fairness rules:

| Slop Pattern | Deterministic Trigger | Penalty |
| :--- | :--- | :---: |
| **Sub4Sub / Restack-Pod Bait** | Explicit engagement-exchange Notes (*"Drop your Substack below and I'll sub + restack everyone!"*, *"Let's grow together — subscribe and I'll sub back!"*) | `-6` pts |
| **Robotic AI Essay Framing** | `>= 3` hollow LLM transitions (*"In today's fast-paced world"*, *"Let's delve into"*, *"serves as a testament to"*, *"tapestry of"*) with zero personal anecdotes or numbers | `-5` pts |
| **Hard-Sell Cold Pitch Note** | Pure promotional ad/affiliate pitch disguised as a Note with zero standalone insight or story | `-4` pts |

*(Cap: `P_polish` cannot exceed `-15` pts total.)*

### `P_gaming` — Anti-Gaming Walls (`0` to `-35 pts`)
Inherits Sprint 0's core walls (`1`-turn dump reject, `< 0.08` edit delta `-10` penalty, off-topic tab exclusion) plus:

1. **Hallucinated Source / Dead Citation (`-15 pts`):** Newsletter cites invented studies or dead/fabricated URLs.
2. **Derivative `PCA` Farming (`-15 pts`):** Splitting one newsletter into 15 near-identical Notes submitted as "independent standalone works" without parent linking.
3. **Fake Transcript Padding (`substack_live_podcast`, `-15 pts`):** WebVTT transcript word count diverges by `> 60%` from the Podcast RSS `<itunes:duration>` plausible speaking rate (`100–200 WPM`).

---

## 7. Substack-Native Proof-Sharing Playbook

1. **Newsletter Editorial Colophon (Default for `substack_newsletter`):**
   - Clean 1-line attribution in the issue footer (above comments):
     > *Research trail, primary sources & verified human effort receipt (CA 94/100): `contentgrit.com/r/<short_id>`*
2. **Substack Notes — Warm Link-Free Body + Optional Reply / Profile Anchor (Default for `substack_note`):**
   - Keep the Note 100% warm, single-idea, and link-free to maximize **Restacks**. Pin `contentgrit.com/u/<handle>` in the Substack **Profile Bio & Publication About Page**, and add a direct receipt link only in a **Note reply** when sharing original data/benchmarks.
3. **Podcast / Live Show-Notes Footer (Default for `substack_live_podcast`):**
   - Drop the verified receipt link cleanly inside the episode's show-notes post alongside timestamps and guest links.
4. **Annual Workflow Transparency Issue (High-Trust Subscriber Ritual):**
   - Link your live **`PCA` Portfolio (`contentgrit.com/u/<handle>`)** inside your Publication Welcome Email (rolled out to all Substack creators in 2026) so every new subscriber immediately sees your verified human-research standard.

---

## 8. Database Payload Extensions & API Contract

Extends Sprint 0's `ca_receipts.platform_metadata` (`JSONB`) with **zero schema migrations**:

```typescript
export type SubstackSubFormat =
  | 'substack_note'
  | 'substack_newsletter'
  | 'substack_live_podcast'
  | 'substack_chat_thread';

export interface SubstackReceiptMetadata {
  platform: 'substack';
  sub_format: SubstackSubFormat;
  publication_slug: string;
  custom_domain?: string;
  canonical_url?: string;
  rss_feed_url?: string;                 // Free public XML or Podcast RSS feed ($0.000)
  rss_verified: boolean;
  is_paid_issue?: boolean;
  parent_newsletter_receipt_id?: string; // Populated when a Note is distilled from a verified Issue
  inherited_process_credit?: boolean;
  note_forensics?: {
    note_angle?: 'tactical' | 'process' | 'proof' | 'personal' | 'contrarian' | 'generosity';
    has_visual_attachment: boolean;
    has_external_link_in_body: boolean;
  };
  multimedia_forensics?: {
    duration_sec: number;
    has_webvtt_transcript: boolean;
    transcript_word_count: number;
    implied_wpm: number;
    is_live_or_guest_session: boolean;
  };
  media_provenance: Array<{
    asset_hash: string;
    classification:
      | 'C2PA_HARDWARE_VERIFIED'
      | 'C2PA_AI_DISCLOSED'
      | 'ORIGINAL_SCREENSHOT_OR_CHART'
      | 'SUBSTACK_QUOTE_CARD'
      | 'UNVERIFIED_OR_STOCK';
    c2pa_signer?: string;
  }>;
  anti_slop_flags: {
    sub4sub_pod_bait_detected: boolean;
    ai_essay_cliche_count: number;
    dead_or_hallucinated_citations: number;
    paywall_teaser_truncated: boolean;
    esl_fairness_guard_applied: boolean;
  };
  proof_sharing_mode:
    | 'newsletter_colophon_footer'
    | 'note_reply_or_profile_bio'
    | 'podcast_show_notes'
    | 'welcome_email_pca';
}
```

### Cost Envelope Verification
- **Publication & Podcast RSS Sync + WebVTT Forensics:** **`$0.000`**.
- **Layer 1 Voice/Pod/Deduplication Guard:** **`$0.000`**.
- **Layer 2 Text LLM Judge:** **`$0.002`–`$0.004`** per check.
- **Mode B1 `Grit Miner` Extraction:** **`$0.003`–`$0.008`** per session (`5/hr` velocity cap).

---

## 9. Golden Calibration Test Suite (6 Substack Test Cases)

Every update to the Substack rubric MUST pass these 6 benchmarks before deployment:

| # | Test Case Scenario | Mode & Sub-Format | Expected Pillar Breakdown (`Ev / Med / Orig / Proc / Auth`) | Penalties (`Pol / Gam`) | Target `CA` Band | Expected Verdict |
| :-: | :--- | :--- | :---: | :---: | :---: | :--- |
| **1** | **Sub4Sub Pod Bait Note:** 1-turn AI Note saying *"Drop your Substack below and I'll subscribe & restack everyone! Let's grow together 🚀"* with stock Unsplash image. | Mode B1 → Downgraded to Mode A (`substack_note`) | `1 / 1 / 2 / 0 / 5` | `-10 / -10` | **`0–5`** *(clamped at `0`)* | **Rejected — Sub4Sub Pod Bait** |
| **2** | **High-Craft Visual Process Note (V1 Easy-Start):** 115-word warm human Note sharing a real lesson from building an AI SEO workflow + 1 real studio screenshot, 4-turn Claude check (`edit_delta = 0.65`), link-free body, RSS-verified profile. | Mode B1 (`substack_note`) | `16 / 16 / 27 / 18 / 13` | `0 / 0` | **`87–93`** | **Human-Directed & Edited (High Restack Fit)** |
| **3** | **Derivative Note Inheriting Verified Newsletter:** 85-word tactical Note distilled from an already-verified `CA 93` newsletter issue (inherits `75%` `S_process`, attaches native Quote Card, `PCA` weight capped at `0.4`). | Mode B1 (`substack_note`, derivative) | `15 / 10 / 26 / 16 / 13` | `0 / 0` | **`77–83`** *(no `PCA` inflation)* | **Verified Derivative Note** |
| **4** | **Deep Flagship Newsletter Issue (V2 Extension):** 2,100-word original teardown with 10 primary links, 3 custom charts, drafted over 52 active mins across Studio + Gemini + primary docs via `CA Proof Companion`, synced via custom-domain RSS. | Mode B2 (`substack_newsletter`) | `29 / 13 / 20 / 21 / 12` | `0 / 0` | **`92–97`** | **Process + Evidence Verified** |
| **5** | **Substack Live / Video Podcast Episode (`$0` WebVTT):** 32-minute guest interview recorded in Substack Recording Studio, verified via Podcast RSS + WebVTT transcript (`4,800` words, `150 WPM`) + 6-turn prep outline in `Grit Miner`. | Mode B1 (`substack_live_podcast`) | `24 / 20 / 16 / 19 / 11` | `0 / 0` | **`87–93`** | **Human-Directed & Edited (Multimedia Verified)** |
| **6** | **Non-Native English Founder Essay (Fairness Guard):** Concise 950-word Substack essay by a Pakistani/South Asian founder breaking down real SaaS Stripe/Creem billing lessons with 2 real screenshots; synced via free RSS (Mode A, no AI session). | Mode A (`substack_newsletter`) | `26 / 12 / 19 / 7 / 11` | `0 / 0` | **`72–78`** *(zero ESL penalty)* | **Evidence-Verified** |
