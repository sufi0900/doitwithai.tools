# ContentGrit V8.6 — Sprint 6: Short-Form Video (TikTok, Instagram Reels & YouTube Shorts) Content Authority (`CA`) Rubric & Effort-Tracking Spec

**Status:** Locked V8.6 Platform Specification (Sprint 6 of 7)  
**Parent Engine:** [`00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md`](./00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md)  
**Target Brand:** ContentGrit (`contentgrit.com` / `doitwithai.tools/studio`)  
**Platforms Covered:** TikTok (`tiktok_video`), Instagram Reels / Facebook Reels (`instagram_reel`), and YouTube Shorts (`youtube_short`)  
**Last Researched & Verified:** December 31, 2026

---

## 1. Executive Summary & 2026–2027 Short-Form Video Platform Reality

Short-form vertical video (`9:16`, `15–90` seconds) is the #1 discovery surface on TikTok, Instagram, Facebook, and YouTube — and the epicenter of 2025–2026 **"AI slop" demonetization and suppression enforcement**. At the same time, short-form video poses a major engineering trap for SaaS verification platforms: running raw MP4 files through multimodal video LLMs costs `$0.05–$0.25+` per clip, blowing past Sprint 0's `$0.002–$0.008` unit-cost budget by 25x–50x.

Sprint 6 solves both problems simultaneously with a **Zero-Video-LLM Architecture**: pairing **`$0.000` deterministic MP4/C2PA container forensics** with **Script/Transcript + Mode B1 `Grit Miner` text evaluation** (`$0.002–$0.006`), plus a pre-publish **Tri-Platform AI Disclosure Guard** covering TikTok, Instagram Reels, and YouTube Shorts.

### Verified 2025–2026 Short-Form Video Research Baseline

| Platform / Policy | Verified 2025–2026 Fact | Strategic Implication for ContentGrit `CA` |
| :--- | :--- | :--- |
| **TikTok C2PA Steering Committee & AI Rules (2026)** | TikTok integrated C2PA Content Credentials in Jan 2025, upgraded to the **C2PA Steering Committee on July 27, 2026**, and has automatically labeled **1.3B+ AI-generated videos**. Any realistic AI-generated person, scene, or mimicked voice requires a visible AI label (unlabeled realistic AI faces suppression/removal; AI likenesses of private individuals/minors are banned even with a label). **Crucial Exemption:** AI-assisted script writing, captions, stylized animation/motion graphics, and generic non-person TTS remain **exempt** from labeling and fully eligible for Creator Rewards ([C2PA News, Jul 2026](https://c2pa.org/news/); [Storrito, 2026](https://storrito.com/resources/tiktoks-2026-ai-labeling-rules-and-what-they-signal-for-platform-governance/); [Relay Studio, Oct 2026](https://relaystudio.ai/blog/tiktok-ai-generated-content-rules)). | ContentGrit separates **workflow AI** (human-directed scripting + motion graphics/code-rendered Reels) from **deceptive realistic synthetic video**, protecting creators from false-positive disclosure fear while catching undisclosed deepfakes. |
| **Instagram Reels Dec 2, 2026 AI Labeling Rule** | On **December 2, 2026**, Instagram closed its still-image exemption and ruled that **unlabeled realistic AI content is ineligible for Explore, Reels, and suggested posts** (repeat skips can delist an entire profile). Meta reads **C2PA and IPTC metadata** at upload rather than analyzing pixels; clearly stylized graphics/motion-design and AI-assisted scripts remain exempt ([Kompozy, Dec 2026](https://kompozy.io/guides/instagram-facebook-ai-content-labeling-requirements)). | ContentGrit's `$0` pre-upload C2PA scanner alerts Reels creators *before* posting whether their MP4 carries a `trainedAlgorithmicMedia` manifest that requires toggling Meta's "AI Info" disclosure to preserve Reels reach. |
| **YouTube Shorts "Inauthentic Content" & Feb 2027 YPP Overhaul** | On **July 15, 2025**, YouTube renamed "repetitious content" to **"inauthentic content"** — demonetizing mass-produced templates, identical-narration slideshows, and zero-creative-input AI farms — while clarifying in mid-2026 that **AI-assisted videos remain fully monetizable** when they carry real voice, creative variation, and *"How this content was made"* disclosure for realistic synthetic scenes. On **February 1, 2027**, YouTube's YPP entry bar doubles to **20M Shorts views in 90 days** (with a 10M qualified-views floor for monthly Shorts Creator Pool payouts) ([YouTube Help](https://support.google.com/youtube/answer/1311392?hl=en); [Kompozy, Jul 2026](https://kompozy.io/guides/youtube-ai-content-policy); [AIR Media-Tech, Dec 2026](https://air.io/en/monetization/youtube-monetization-policy-changes-2026-a-complete-dated-timeline)). | `CA` directly proves **creative variation, original script effort, and NLE/production craft** — the exact evidence YouTube Shorts creators need to stay safely clear of "inauthentic content" demonetization. |

---

## 2. Supported Short-Form Video Sub-Formats & Shared Engine Overrides

Sprint 6 covers all major `9:16` vertical video channels under Sprint 0's master equation:

$$CA_{\text{raw}} = S_{\text{evidence}} + S_{\text{media}} + S_{\text{originality}} + S_{\text{process}} + S_{\text{author}} - P_{\text{polish}} - P_{\text{gaming}}$$

$$CA_{\text{final}} = \text{clamp}\big(\text{round}(CA_{\text{raw}}),\ 0,\ CA_{\text{cap}}(\text{mode})\big)$$

### Sub-Format Constants Table

| Parameter | `tiktok_video` (`9:16`, `15s–180s`) | `instagram_reel` (IG & FB Reels, `9:16`, `15s–90s`) | `youtube_short` (`9:16`, `15s–180s`) |
| :--- | :---: | :---: | :---: |
| **Bayesian `PCA` Format Weight ($w_i$)** | `1.0` *(matches Sprint 0 short-video tier)* | `1.0` | `1.0` *(note: cross-posting the exact same MP4 to all 3 platforms links to 1 parent receipt so `PCA` counts it once, not 3x)* |
| **Mode A Cap (`Evidence-Verified`)** | `86` | `86` | `86` |
| **Mode B1 Cap (`Human-Directed & Edited`)** | `94` (`100` w/ camera/NLE/screen-capture proof) | `94` (`100` w/ camera/NLE/screen-capture proof) | `94` (`100` w/ camera/NLE/screen-capture proof) |
| **Mode B2 Cap (`Process + Evidence Verified`)** | `100` | `100` | `100` |
| **Human Word Floor ($W_{\min}$ for `S_process`)** | `35` human script/prompt words | `35` human script/prompt words | `35` human script/prompt words |
| **Target Word Saturation ($W_{\text{sat}}$)** | `220` human words | `220` human words | `220` human words |
| **Target Turn Saturation ($T_{\text{sat}}$)** | `5` substantive turns | `5` substantive turns | `5` substantive turns |
| **Target Active Time Saturation ($M_{\text{sat}}$, Mode B2)** | `20` active mins *(scripting + editing)* | `20` active mins | `20` active mins |
| **Minimum Substantive Length (Pre-Analyzer)** | `12` seconds & `30` spoken/caption words | `12` seconds & `30` spoken/caption words | `12` seconds & `30` spoken/caption words |

---

## 3. 100-Point Short-Form Video `CA` Scoring Rubric

Vertical video authority depends on **two halves**: the **intellectual substance of the script/claims** (scored via transcript + `Grit Miner` at text-LLM cost) and **verifiable visual/production craft** (scored at `$0.000` via MP4/C2PA/NLE forensics).

### Pillar Weight Allocation (Unified Across TikTok, Reels & Shorts)

| Pillar | Weight (`pts`) | Primary Verification Layer |
| :--- | :---: | :--- |
| **1. `S_evidence` (Spoken Claims, Worked Examples & Verifiable Proof)** | `24` | Layer 2 Text LLM Judge on Script / `.srt` Transcript |
| **2. `S_media` (Production Craft, NLE/Camera Provenance & Visual Originality)** | `24` | Layer 1 `$0` MP4 Container + C2PA + Audio/Frame Forensics |
| **3. `S_originality` (Hook Substance, Perspective & Anti-Template Variation)** | `18` | Layer 2 LLM Judge + Cross-Receipt Variation Check |
| **4. `S_process` (Verified Human Research, Scripting & Editing Effort)** | `22` | Sprint 0 `S_process` Engine (Mode A/B1/B2) |
| **5. `S_author` (Channel Ownership, Persona Consistency & Continuity)** | `12` | Bio Link Verification / OAuth + `PCA` History |
| **Total Positive Ceiling** | **`100`** | — |
| **`P_polish` (AI-Slop Video Tells, Watermarks & Missing Disclosure)** | `0` to `-15` | Layer 1 Deterministic MP4 + Transcript Guard |
| **`P_gaming` (Mass-Produced Slideshow Farm, Recycled Clips & Deepfake Risk)** | `0` to `-35` | Sprint 0 Anti-Gaming Walls + YPP Inauthentic Filter |

---

### Detailed Criterion Breakdown

#### Pillar 1: `S_evidence` — Spoken Claims, Worked Examples & Verifiable Proof (`24 pts`)
Evaluated on the spoken transcript / `.srt` subtitle track + companion research session:
- **Concrete Worked Example or Live Demo (`0–10 pts`):** Walks through an actual test, real tool UI, real metrics, or named failure case rather than abstract *"3 AI hacks to get rich"* fluff.
- **Falsifiable Numbers & Named Entities (`0–8 pts`):** Specific percentages, latencies, dates, tools, or official documentation cited in the narration or on-screen text.
- **Source Trail Attached in Receipt (`0–6 pts`):** Primary URLs, screenshots, or data sources logged inside the `ca_receipt` so viewers checking the bio/receipt link can verify every claim made in the 45-second clip.

#### Pillar 2: `S_media` — Production Craft, NLE/Camera Provenance & Visual Originality (`24 pts`)
Evaluated at **`$0.000`** using client-side WASM / Worker MP4 inspection (`ffprobe` + `c2pa-rs`):
- **Origin & Production Tier (`0–14 pts`):**
  - **Tier 1 (`12–14 pts`):** Hardware camera/phone capture (`C2PA_HARDWARE_VERIFIED` or authentic iPhone/Android/mirrorless EXIF/QuickTime atoms), authentic screen-recording walkthrough, OR custom NLE/code-rendered motion graphics (`Premiere Pro`, `DaVinci Resolve`, `After Effects`, `Final Cut`, `CapCut`, `Remotion`, `FFmpeg` multi-track composition with real UI/data assets).
  - **Tier 2 (`6–10 pts`):** Hybrid edit combining human commentary/screen-capture with clearly disclosed AI B-roll (`C2PA_AI_DISCLOSED`).
  - **Tier 3 (`0–4 pts`):** Pure prompt-to-video synthetic clip (`Sora`, `Veo`, `Runway`, `Kling`) or static stock-photo slideshow with zero original visual proof.
- **Audio & Pacing Craft (`0–6 pts`):** Verifies active human/custom narration track (`> -24 LUFS`, dynamic speech cadence, zero dead-air padding) and authentic scene-cut / motion variance (distinguishes dynamic edits from static 1-image slideshow farms).
- **Native Technical Spec (`0–4 pts`):** Clean `9:16` vertical framing (`1080×1920`), `>= 24 fps`, crisp audio sync, and zero rival-platform watermarks (no TikTok watermark on Reels/Shorts).

#### Pillar 3: `S_originality` — Hook Substance, Perspective & Anti-Template Variation (`18 pts`)
- **Non-Clickbait Curated Hook (`0–6 pts`):** Opening 3–5 seconds deliver a specific tension or concrete observation that the rest of the clip actually pays off.
- **Distinct Creator POV (`0–6 pts`):** Clear stance or lived takeaway rather than generic Reddit/Wikipedia summary narration.
- **Cross-Video Variation Score (`0–6 pts`):** Cosine similarity `< 0.72` against the creator's own last 10 `ca_receipts` (directly protects against YouTube's *"inauthentic / mass-produced template"* demonetization).

#### Pillar 4: `S_process` — Verified Human Research, Scripting & Editing Effort (`22 pts`)
Computed by **Sprint 0's `S_process` Logarithmic Engine** (`P_max = 22`):
- **Mode A (Script/Transcript + MP4 Header Only):** Capped at **`7 / 22`** (`<= 86/100`).
- **Mode B1 (`Grit Miner` — Chat-to-Script + MP4 Verification):** Redistributes weights to **`0.40 * f_words + 0.35 * f_turns + 0.25 * f_edit`** (comparing AI script drafts against the final spoken `.srt` transcript!). Full `22/22` unlocked when the creator iterates on hooks/facts and rewrites the spoken delivery (`edit_delta >= 0.30`).
- **Mode B2 (`CA Proof Companion` Chrome MV3):** Tracks research & script-drafting telemetry across AI chat tabs, Docs/Notion, and ContentGrit Studio.

#### Pillar 5: `S_author` — Channel Ownership & Continuity (`12 pts`)
- **Zero-Cost Channel Ownership (`0–5 pts`):** Verified via `contentgrit.com/u/<handle>` in the TikTok / Instagram / YouTube channel bio (or optional free YouTube Data API OAuth channel read for YouTube Shorts).
- **Topic & Brand Continuity (`0–4 pts`):** Cosine alignment (`>= 0.45`) with prior verified receipts.
- **Cross-Platform Canonical Deduplication (`0–3 pts`):** When the same video is cross-posted to TikTok, Reels, and Shorts, the creator attaches all 3 published URLs to **one shared `ca_receipt`** (prevents triple-counting `PCA` volume).

---

## 4. V1 Easy-Start vs. V2 Effort Tracking Architecture (`$0.000` Video Processing)

### V1 Easy-Start Flow (`$0.000` Video LLM Spend, Zero Extension Required)

1. **Client-Side `$0.000` MP4 Header Inspection (Browser WASM):**
   - Creator drops their finished `.mp4`/`.mov` (or drags it into ContentGrit Studio) alongside their script or `.srt`/`.vtt` subtitle file.
   - **Zero heavy video upload required for V1:** Browser-side WASM (`mp4box.js` + `c2pa-wasm`) reads **only the file headers, C2PA boxes, encoder atoms, duration, resolution, and SHA-256 hash locally in <1 second** — uploading only a `<5 KB` JSON forensic summary to ContentGrit's server (`$0.000` bandwidth & `$0.000` GPU cost!).
2. **Mode B1 `Grit Miner` Script Verification (<30 seconds):**
   - Creator pastes their ChatGPT/Claude/Gemini script-research link or transcript alongside the final spoken transcript.
   - `Grit Miner` diffs the AI draft vs. the final spoken script, runs the **Tri-Platform AI Disclosure Guard** (Section 5), and seals the `ca_receipt`.
3. **Optional Native Cross-Post Deduplication:**
   - Creator links up to 3 published permalinks (TikTok + Instagram Reel + YouTube Short) onto the **single** receipt.

### V2 Scaling Flow (`CA Proof Companion` Chrome MV3 Extension)

- Tracks active research and scriptwriting time across AI chat tabs, Docs/Notion, and Studio.
- **Zero Platform Scraping / Automation:** Never scrapes TikTok, Instagram, or YouTube pages or automates comments/likes.

---

## 5. `$0` Tri-Platform AI Disclosure & YPP Safety Guard (Deterministic Layer)

Before the creator hits Publish, ContentGrit outputs a **3-column compliance checklist** derived deterministically from the MP4's C2PA/encoder metadata and transcript:

| Detected Asset Profile | TikTok (2026 Rule) | Instagram Reels (Dec 2, 2026 Rule) | YouTube Shorts (YPP 2026–2027 Rule) |
| :--- | :--- | :--- | :--- |
| **Human Camera / Screen Recording + AI-Assisted Script** | **No label required** (workflow AI exempt) | **No label required** | **No label required** (YPP Monetizable) |
| **Stylized Motion Graphics / Code-Rendered Reel (`Remotion` / `After Effects`) + Generic TTS** | **No label required** (artistic/non-person TTS exempt) | **No label required** (clearly stylized) | **No label required** (ensure unique script/visual variation per clip) |
| **Photorealistic AI Video / Cloned Real Voice (`C2PA` `trainedAlgorithmicMedia`)** | **MUST toggle AI-Generated Label** (auto-labeled via C2PA; private-person likeness banned) | **MUST toggle "AI Info" Label** (unlabeled = ineligible for Reels/Explore) | **MUST toggle "Altered or Synthetic Content"** (*"How this content was made"* label) |

---

## 6. Short-Form Video Anti-Slop & Anti-Gaming Detection Rules

### `P_polish` — Vertical Video Slop & Watermark Penalty (`0` to `-15 pts`)

| Slop Pattern | Deterministic Trigger | Penalty |
| :--- | :--- | :---: |
| **Cross-Platform Watermark / Re-Encode Tell** | TikTok watermark/outro signature detected on an upload targeted for `instagram_reel` or `youtube_short` | `-5` pts |
| **Generic "Faceless AI Hack" Script Clichés** | `>= 2` recycled vertical-slop openers (*"Stop scrolling! This secret AI tool is illegal to know"*, *"You're using ChatGPT wrong — here's why"*) with zero worked demo | `-5` pts |
| **Missing Required Platform AI Disclosure** | MP4 carries realistic `trainedAlgorithmicMedia` C2PA manifest and creator marks `platform_disclosure_enabled: false` | `-5` pts |

*(Cap: `P_polish` cannot exceed `-15` pts total.)*

### `P_gaming` — Mass-Produced Slop Farm & Deepfake Walls (`0` to `-35 pts`)
Inherits Sprint 0's core walls (`1`-turn dump reject, `< 0.08` edit delta `-10` penalty) plus:

1. **Mass-Produced Template Farm (`-20 pts`):** Cosine similarity `>= 0.85` across `>= 3` consecutive short-form video transcripts from the same creator (directly mirrors YouTube's *"inauthentic content"* enforcement).
2. **Static Slideshow / Zero-Motion Padding (`-15 pts`):** Video container shows static single-frame slideshow with generic robotic narration and zero original screenshots/demos.
3. **Script-to-Video Mismatch (`-15 pts`):** Submitted script word count diverges by `> 60%` from video duration's plausible speaking rate (`100–210 WPM`) — catches users pasting a fake long essay to pad a 15-second low-effort clip.

---

## 7. Clickable-Link-Free Proof-Sharing Playbook (Vertical Video)

Because TikTok, Instagram Reels, and YouTube Shorts do **not** make URLs clickable in video captions, ContentGrit ships three vertical-native proof patterns:

1. **0.8-Second End-Card Visual Proof Stamp (All 3 Platforms):**
   - Clean, subtle bottom-third badge on the closing beat: `Verified Human-Directed • CA 92/100 • contentgrit.com/r/<short_id>`. Zero retention drop, permanent brand trust across reposts.
2. **Pinned Comment + Bio `PCA` Hub (TikTok & Instagram Reels):**
   - Pin a concise comment: *"Full research sources & verified effort receipt in bio → `contentgrit.com/u/<handle>`."*
3. **YouTube Shorts "Related Video" Native Link (`youtube_short`):**
   - Attach the Short via YouTube's native **Related Video** picker to a full-length YouTube breakdown (Sprint 7) whose description carries the clickable `contentgrit.com/r/<short_id>` receipt.

---

## 8. Database Payload Extensions & API Contract

Sprint 6 extends Sprint 0's `ca_receipts.platform_metadata` (`JSONB`) with **zero schema migrations**:

```typescript
export type ShortVideoSubFormat =
  | 'tiktok_video'
  | 'instagram_reel'
  | 'youtube_short';

export interface ShortVideoReceiptMetadata {
  platform: 'tiktok' | 'instagram' | 'youtube_shorts';
  sub_format: ShortVideoSubFormat;
  cross_posted_urls?: {
    tiktok?: string;
    instagram_reel?: string;
    youtube_short?: string;
  };
  video_container_forensics: {
    file_sha256: string;                 // Computed client-side via WASM ($0 upload cost)
    duration_sec: number;
    width: number;
    height: number;
    fps: number;
    encoder_or_nle_tag?: string;         // e.g., "Lavf60/Remotion", "Adobe Premiere", "Apple QuickTime"
    transcript_word_count: number;
    implied_wpm: number;                 // Checked against 100-210 WPM plausibility band
    cross_platform_watermark_risk: boolean;
  };
  c2pa_and_disclosure: {
    classification:
      | 'C2PA_HARDWARE_VERIFIED'
      | 'NLE_OR_CODE_RENDERED_VERIFIED'
      | 'C2PA_AI_DISCLOSED'
      | 'UNVERIFIED_MEDIA';
    c2pa_signer?: string;
    requires_tiktok_ai_label: boolean;
    requires_instagram_ai_label: boolean;
    requires_youtube_altered_label: boolean;
    creator_confirmed_disclosure: boolean;
  };
  cross_video_max_cosine: number;        // Max similarity vs creator's last 10 short-video receipts
  proof_sharing_mode:
    | 'end_card_proof_stamp'
    | 'pinned_comment_bio_hub'
    | 'youtube_related_video';
}
```

### Cost Envelope Verification (Sprint 6 Compliance)
- **Video Processing / Multimodal LLM Spend:** **`$0.000`** (client-side WASM `mp4box.js` + `c2pa-wasm` header inspection; zero raw MP4 upload or GPU decoding).
- **Layer 1 Tri-Platform Disclosure Guard + WPM/Variation Check:** **`$0.000`**.
- **Layer 2 Text LLM Judge (on Script / `.srt` Transcript):** **`$0.002`–`$0.004`** per check.
- **Mode B1 `Grit Miner` Script Session Extraction:** **`$0.003`–`$0.006`** per session (`5/hr` velocity cap).

---

## 9. Golden Calibration Test Suite (6 Short-Form Video Test Cases)

Every update to Sprint 6 MUST pass these 6 benchmarks before deployment:

| # | Test Case Scenario | Mode & Sub-Format | Expected Pillar Breakdown (`Ev / Med / Orig / Proc / Auth`) | Penalties (`Pol / Gam`) | Target `CA` Band | Expected Verdict |
| :-: | :--- | :--- | :---: | :---: | :---: | :--- |
| **1** | **Faceless AI Slop Slideshow Farm:** 1-turn ChatGPT prompt (*"Write a viral 30s AI money hack TikTok"*), static stock slideshow, generic hook (*"This AI tool is illegal to know"*), `0.91` cosine match with creator's last 4 uploads, TikTok watermark left on Reels upload. | Mode B1 → Downgraded to Mode A (`instagram_reel`) | `2 / 2 / 1 / 0 / 4` | `-10 / -35` | **`0–5`** *(clamped at `0`)* | **Rejected — Inauthentic Slop Farm** |
| **2** | **Motion-Graphic Studio Reel (V1 Easy-Start):** 48-second `1080×1920` Remotion/NLE vertical breakdown of a real technical SEO bug with real UI screens, 130-word spoken `.srt` (`162 WPM`), 6-turn Claude scripting session (`edit_delta = 0.55`), bio-verified, 0.8s end-card proof stamp. | Mode B1 (`tiktok_video` + cross-posted to Reels/Shorts) | `21 / 21 / 16 / 20 / 11` | `0 / 0` | **`86–92`** *(1 unified receipt)* | **Human-Directed & Edited (No AI Label Required)** |
| **3** | **Camera-Captured Founder Demo (C2PA Hardware):** 60-second phone-filmed (`C2PA_HARDWARE_VERIFIED`) live product/analytics walkthrough with real numbers, 5-turn Grit session, YouTube Related Video linked. | Mode B1 (`youtube_short`) | `22 / 23 / 16 / 19 / 11` | `0 / 0` | **`88–94`** | **Human-Directed & Edited (High Authority)** |
| **4** | **Deep Tutorial Short (V2 Extension):** 75-second code-walkthrough Short researched & scripted over 24 active mins via `CA Proof Companion`, screen-recorded in OBS/DaVinci Resolve, original GitHub commit cited in receipt. | Mode B2 (`youtube_short`) | `22 / 22 / 16 / 21 / 11` | `0 / 0` | **`89–95`** | **Process + Evidence Verified** |
| **5** | **Non-Native English Creator Demo (Fairness Guard):** 45-second screen-recorded tutorial by an ESL developer explaining a real Cloudflare DNS fix in clear, simple English; Mode A `.srt` + MP4 header check, zero AI session. | Mode A (`tiktok_video`) | `20 / 20 / 14 / 7 / 10` | `0 / 0` | **`68–74`** *(zero ESL penalty)* | **Evidence-Verified** |
| **6** | **Undisclosed Photorealistic AI Spokesperson + WPM Mismatch:** 18-second synthetic AI spokesperson clip (`C2PA` `trainedAlgorithmicMedia`) with disclosure disabled, paired with a pasted 350-word fake essay (`1,166` implied WPM). | Mode A (`instagram_reel`) | `4 / 3 / 3 / 0 / 4` | `-5 / -15` | **`0–5`** *(clamped at `0`)* | **Rejected — Undisclosed Synthetic Media / Script Mismatch** |
