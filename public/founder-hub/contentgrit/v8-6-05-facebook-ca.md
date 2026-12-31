# ContentGrit V8.6 — Sprint 5: Facebook Content Authority (`CA`) Rubric & Effort-Tracking Spec

**Status:** Locked V8.6 Platform Specification (Sprint 5 of 7)  
**Parent Engine:** [`00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md`](./00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md)  
**Target Brand:** ContentGrit (`contentgrit.com` / `doitwithai.tools/studio`)  
**Platforms Covered:** Facebook (`facebook_post` — Personal/Professional Profile & Page Authority Posts, `facebook_group_post` — Niche Group Guides/Discussions, `facebook_photo_album` — Multi-Image Story/Teardown Albums)  
**Last Researched & Verified:** December 31, 2026

---

## 1. Executive Summary & 2026–2027 Facebook Platform Reality

Facebook in late 2026 remains a massive high-trust distribution engine for **founder stories, niche B2B/local communities (Facebook Groups), and WhatsApp-shareable authority breakdowns** — especially across South Asia, MENA, Europe, and North American local/SMB markets. At the same time, Meta's 2025–2026 crackdowns on unoriginal "AI slop," irrelevant keyword-stuffed captions, and external link posts mean generic AI content dies at ~2% Page reach. Sprint 5 locks a Facebook-native `CA` rubric built around **zero-link native reach**, **C2PA pre-upload transparency**, and **Graph API v26.0 compliance**.

### Verified 2025–2026 Facebook Research Baseline

| Signal / Policy | Verified 2025–2026 Fact | Strategic Implication for ContentGrit `CA` |
| :--- | :--- | :--- |
| **Meta's 2025–2026 AI Slop & Spam Crackdown** | In **April & July 2025**, Meta launched its crackdown on spammy and unoriginal "AI slop" — removing monetization and recommendation eligibility for accounts posting recycled content, irrelevant captions/hashtag stuffing, or operating coordinated spam networks — followed by *"Rewarding Original Creators on Facebook"* (**March 13, 2026**) ([About Meta, Apr 2025](https://about.fb.com/news/2025/04/cracking-down-spammy-content-facebook/); [Forbes, Jul 2025](https://www.forbes.com/sites/johanmoreno/2025/07/15/meta-cracks-down-on-ai-generated-facebook-spam/); [Birdeye, Aug 2026](https://birdeye.com/blog/meta-update-on-facebook-spam-content/)). | `CA` rewards **first-hand founder narratives, original photos/screenshots, and topically coherent captions**, while penalizing caption-image mismatch, hashtag overload, and recycled viral quotes. |
| **97.3% Link-Free Dominance & Feed Signals** | In **Meta's Widely Viewed Content Report (Q3 2025)**, **`97.3%`** of the most-viewed Facebook posts in the US contained **no external links**. Average organic Page reach sits at 2%–5%, making **full-sentence comments, DM/WhatsApp shares, saves, and multi-image Photo Albums** the highest-leverage organic signals ([Attention Experts, 2026](https://attentionexperts.com/3-best-practices-for-adding-links-on-facebook/); [Arjan KC, Mar 2026](https://arjankc.com.np/blog/facebook-organic-reach-decay-2026-analysis/); [ClueLabs, 2026](https://cluelabs.co.uk/learn/why-your-facebook-reach-dropped-in-2026-and-what-actually-fixes-it/)). | ContentGrit defaults to **100% Link-Free Main Post + First-Comment Receipt** (or Photo Album Final-Slide Proof Stamp) so Facebook classifies the post as native content. |
| **Meta "AI Info" Label & C2PA/IPTC Detection** | Meta's automatic "AI Info" / "Made with AI" detection reads **C2PA Content Credentials and IPTC metadata** at upload time (rather than pixels), flagging files touched by Photoshop Generative Fill, DALL-E, Firefly, or Canva AI. Mandatory self-disclosure applies to photorealistic AI video/audio; stylized graphics and AI-assisted text captions are exempt on Facebook, though C2PA auto-labeling can still tag lightly AI-edited real photos. Meta also enforces **AI-generated Page labels** for AI-persona Pages ([Kompozy, Dec 2026](https://kompozy.io/guides/instagram-facebook-ai-content-labeling-requirements); [Facebook for Creators](https://creators.facebook.com/blog/evolving-our-approach-to-labeling-ai-generated-content/); [Coinis, Jul 2026](https://coinis.com/blog/meta-ai-content-labeling-facebook-instagram-ads-2026)). | ContentGrit's `$0` pre-upload C2PA scanner warns creators before posting if a real photo accidentally carries an AI edit manifest that will trigger Meta's "AI Info" tag, while properly classifying hardware-captured vs. AI-generated visuals. |
| **Facebook Graph API v26.0 Boundaries (Critical Lock)** | **Facebook Groups API was permanently retired on April 22, 2024** (`publish_to_groups` and `groups_access_member_info` removed across all versions). **Personal Profiles cannot be posted to or read via API.** Only **Facebook Pages** support official publishing (`pages_manage_posts`, `pages_read_engagement`, `pages_show_list`, plus `pages_manage_engagement` for first-comment links; Standard Access works for own Pages without review, while third-party Pages require Meta Business Verification + App Review) ([Meta Changelog v19.0](https://developers.facebook.com/documentation/development/graph-api/changelog/version19.0); [PostZen, Sep 2026](https://www.postzen.dev/blog/facebook-graph-api-post-to-page); [GroupPosting, Aug 2026](https://groupposting.com/group-posting/facebook-groups-api/)). | **Hard Architecture Lock:** V1 runs at **`$0.000`** via **user paste/upload + Mode B1 `Grit Miner`** across Profiles, Groups, and Pages — with optional official **Graph API v26.0 Page + First-Comment Publishing** for Business Pages and **zero browser-session automation or scraping on `facebook.com`**. |

*(Note: Facebook Reels / short-form vertical video are covered in Sprint 6 alongside TikTok, Instagram Reels, and YouTube Shorts.)*

---

## 2. Supported Facebook Sub-Formats & Shared Engine Overrides

Sprint 5 covers three non-Reel Facebook authority formats under Sprint 0's master equation:

$$CA_{\text{raw}} = S_{\text{evidence}} + S_{\text{media}} + S_{\text{originality}} + S_{\text{process}} + S_{\text{author}} - P_{\text{polish}} - P_{\text{gaming}}$$

$$CA_{\text{final}} = \text{clamp}\big(\text{round}(CA_{\text{raw}}),\ 0,\ CA_{\text{cap}}(\text{mode})\big)$$

### Sub-Format Constants Table

| Parameter | `facebook_post` (Profile / Pro Mode / Page Authority or Founder Story) | `facebook_group_post` (Niche Community Guide / Case Study / Discussion) | `facebook_photo_album` (Multi-Image Visual Breakdown / Story Album, `3–10` images) |
| :--- | :---: | :---: | :---: |
| **Bayesian `PCA` Format Weight ($w_i$)** | `0.8` *(short `<120` words)* / `1.0` *(deep story/guide `>=120` words)* | `1.0` | `1.1` *(multi-asset synthesis; top organic share format)* |
| **Mode A Cap (`Evidence-Verified`)** | `86` | `88` | `88` |
| **Mode B1 Cap (`Human-Directed & Edited`)** | `94` (`100` w/ verified original photos/screenshots) | `94` (`100` w/ verified original proof) | `95` (`100` w/ verified original album assets) |
| **Mode B2 Cap (`Process + Evidence Verified`)** | `100` | `100` | `100` |
| **Human Word Floor ($W_{\min}$ for `S_process`)** | `35` human prompt/draft words | `50` human prompt/draft words | `50` human prompt/draft words |
| **Target Word Saturation ($W_{\text{sat}}$)** | `250` human words | `350` human words | `300` human words |
| **Target Turn Saturation ($T_{\text{sat}}$)** | `5` substantive turns | `6` substantive turns | `6` substantive turns |
| **Target Active Time Saturation ($M_{\text{sat}}$, Mode B2)** | `12` active minutes | `18` active minutes | `20` active minutes |
| **Minimum Substantive Length (Pre-Analyzer)** | `40` words | `80` words | `3` images & `60` combined caption words |

---

## 3. 100-Point Facebook `CA` Scoring Rubric

Facebook authority posts succeed when they feel **genuinely human, story-grounded, and visually real** — earning full-sentence comments and private WhatsApp/Messenger shares rather than passive likes.

### Pillar Weight Allocation by Sub-Format

| Pillar | `facebook_post` | `facebook_group_post` | `facebook_photo_album` | Primary Verification Layer |
| :--- | :---: | :---: | :---: | :--- |
| **1. `S_evidence` (Concrete Details, Outcomes & Proof)** | `24` | `28` | `22` | Layer 1 Deterministic + Layer 2 LLM Judge |
| **2. `S_media` (Original Photos, Screenshots & Album Coherence)** | `16` | `14` | `26` | Layer 1 `$0` Forensics (C2PA / EXIF / Caption-Match) |
| **3. `S_originality` (Founder Voice, Utility & Shareability)** | `24` | `24` | `18` | Layer 2 LLM Judge + Information-Gain Delta |
| **4. `S_process` (Verified Human Effort & Research Telemetry)** | `22` | `22` | `22` | Sprint 0 `S_process` Engine (Mode A/B1/B2) |
| **5. `S_author` (Verified Profile/Page Ownership & Continuity)** | `14` | `12` | `12` | Page Graph OAuth / Profile Bio Token / `PCA` |
| **Total Positive Ceiling** | **`100`** | **`100`** | **`100`** | — |
| **`P_polish` (FB Spam-Caption, Hashtag & Bait Penalty)** | `0` to `-15` | `0` to `-15` | `0` to `-15` | Layer 1 Deterministic Spam Guard |
| **`P_gaming` (Unoriginal Slop, Group Shilling & Fake Proof)** | `0` to `-35` | `0` to `-35` | `0` to `-35` | Sprint 0 Anti-Gaming Walls |

---

### Detailed Criterion Breakdown

#### Pillar 1: `S_evidence` — Concrete Details, Outcomes & Proof (`22–28 pts`)
- **Specific Dates, Context & Real Numbers (`0–10 pts`):** Verifiable project outcomes, client results with concrete baselines, local/business metrics, or step-by-step SOPs rather than vague motivational quotes.
- **Honest Constraints & Lessons Learned (`0–8 pts` Posts/Albums; `0–10 pts` Group Posts):** Explains what failed, exact costs, or practical trade-offs (critical for Facebook Groups where admins immediately remove thinly veiled sales pitches).
- **Supporting Trail (`0–6 pts` Posts/Albums; `0–8 pts` Group Posts):** Primary references stored in the companion `Grit Miner` session or first comment so the main post stays 100% link-free.

#### Pillar 2: `S_media` — Original Photos, Screenshots & Album Coherence (`14–26 pts`)
- **Original Visual Proof (`0–13 pts` Posts/Groups; `0–18 pts` Albums):** Real camera photos (workspace, team, product, local event), real analytics/UI screenshots, or custom annotated graphics.
  - **C2PA Hardware Capture Bonus (`+3 pts` within cap):** Verified smartphone/camera C2PA manifest.
  - **Caption-to-Image Coherence Check (`$0` Guard):** Directly mirrors Meta's April 2025 spam crackdown — verifies the image/album actually relates to the caption (catches irrelevant clickbait photos paired with unrelated text).
- **Album Narrative Flow (`0–8 pts`, `facebook_photo_album` only):** `3–10` coherent images with per-image captions that build a step-by-step breakdown or case study.

#### Pillar 3: `S_originality` — Founder Voice, Utility & Shareability (`18–24 pts`)
- **Authentic Human Storytelling (`0–10 pts`):** Specific personal/business perspective written in natural conversational rhythm (the exact voice that drives WhatsApp/DM shares and multi-sentence Facebook comments).
- **Actionable Standalone Value (`0–8 pts` Posts/Albums; `0–10 pts` Group Posts):** Delivers the full lesson, checklist, or teardown directly in the post without gating the answer behind *"Comment 'YES' for the link!"*.
- **Discussion Catalyst (`0–4 pts`–`0–6 pts`):** Invites genuine peer experience rather than binary engagement bait.

#### Pillar 4: `S_process` — Verified Human Effort & Research Telemetry (`22 pts`)
Computed by **Sprint 0's `S_process` Logarithmic Engine** (`P_max = 22`):
- **Mode A (Paste / Upload Only):** Capped at **`7 / 22`** (`<= 86` posts / `<= 88` groups & albums).
- **Mode B1 (`Grit Miner` — Chat Share Link / Transcript):** Redistributes weights to **`0.40 * f_words + 0.35 * f_turns + 0.25 * f_edit`**. Full `22/22` unlocked when the creator uses AI to organize rough ideas/data and rewrites the story in their own warm human voice (`edit_delta >= 0.30`).
- **Mode B2 (`CA Proof Companion` Chrome MV3):** Full 4-factor telemetry across AI chat tabs, Docs/Notion, and ContentGrit Studio.

#### Pillar 5: `S_author` — Verified Profile/Page Ownership & Continuity (`12–14 pts`)
- **Ownership Verification (`0–5 pts`):** Verified via official **Facebook Page Graph OAuth (`pages_show_list`)** for Business Pages, or a one-time `contentgrit.com/u/<handle>` link in the **Personal/Pro-Mode Profile Intro / Featured** section.
- **Niche & Topic Continuity (`0–5 pts` Posts; `0–4 pts` Groups/Albums):** Consistent topical alignment (`cosine >= 0.45`) with prior verified `ca_receipts` (matching Meta's 2026 niche-consistency discovery boost).
- **Real Identity / Non-AI-Persona Hygiene (`0–4 pts` Posts; `0–3 pts` Groups/Albums):** Linked real founder/business website; excludes anonymous AI-generated spam Pages.

---

## 4. V1 Easy-Start vs. V2 Effort Tracking Architecture (100% Meta Policy-Safe)

### V1 Easy-Start Flow (`$0.000`, Zero Extension Required)

1. **Path 1 — Mode A (Paste / Upload + Pre-Publish Spam & C2PA Check, <15 seconds):**
   - Creator pastes their Facebook post / Group guide text and uploads pre-upload photos/album images.
   - ContentGrit runs the **`$0.000` Meta Spam & C2PA Pre-Check** (catching accidental Photoshop AI-edit manifests, link-in-body reach killers, and Group self-promo risks).
   - Optionally saves the published `facebook.com/...` permalink as an unfetched reference link.
2. **Path 2 — Mode B1 (`Grit Miner` Chat-to-Facebook Workflow, <30 seconds):**
   - Creator pastes their AI research/brainstorming chat link or transcript alongside their final rewritten Facebook post/album.
   - `Grit Miner` seals the `ca_receipt` and outputs both the **100% link-free post body** and the ready-to-paste **First-Comment Proof Snippet**.
3. **Optional Official Facebook Page Publish Rail (`Graph API v26.0`, Business Pages Only):**
   - For creator-owned **Facebook Pages** (never Personal Profiles or Groups), ContentGrit Studio can publish directly via `/{page-id}/feed` or `/{page-id}/photos` (`pages_manage_posts`) and automatically post the `CA` Receipt as the **first comment** via `/{post-id}/comments` (`pages_manage_engagement`) — 100% sanctioned and zero scraping.

### V2 Scaling Flow (`CA Proof Companion` Chrome MV3 Extension)

- **Strict Domain Isolation:** Tracks active research and drafting **only** on AI chat tabs, Docs/Notion, and ContentGrit Studio.
- **Zero `facebook.com` Automation:** Explicitly excludes `facebook.com` from automated group posting, DOM scraping, or session hijacking — avoiding Meta's spam-network bans and retired Groups API workarounds.

---

## 5. `$0` Meta Spam & C2PA Pre-Publish Guard (Deterministic Layer)

Before invoking Layer 2 (`$0.002–$0.004`), ContentGrit runs three **`$0.000`** deterministic checks:

1. **Link-in-Body Reach Warning:** Flags any external URL inside the main post caption (`97.3%` of top-viewed US posts are link-free) and offers a 1-click move to the **First-Comment Proof Card**.
2. **Pre-Upload C2PA / IPTC "AI Info" Preview:** Reads C2PA/IPTC tags on every uploaded photo/album image and alerts the creator if a real camera photo will trigger Meta's automatic *"AI Info"* badge due to minor Photoshop Generative Fill / Canva AI cleanup.
3. **Facebook Group Admin-Safety Guard (`facebook_group_post`):** Warns if the draft contains external links, direct sales CTAs, or undisclosed product pitches that commonly trigger Group Admin rejections or bans.

---

## 6. Facebook Anti-Slop & Anti-Gaming Detection Rules

### `P_polish` — Meta Spam-Caption & Engagement-Bait Penalty (`0` to `-15 pts`)
Strictly guarded by Stanford HAI non-native English fairness rules:

| Slop Pattern | Deterministic Trigger | Penalty |
| :--- | :--- | :---: |
| **Engagement-Bait Comment Trap** | Explicit Meta-penalized bait (*"Comment 'INFO' below and I'll send it"*, *"Type YES if you agree!"*, *"Share this with 5 friends for good luck"*) | `-5` pts |
| **Hashtag / Keyword Stuffing** | `>= 6` hashtags or unrelated keyword blocks appended to the caption (directly targeted by Meta's Apr 2025 spam crackdown) | `-4` pts |
| **Generic AI Motivational / Corporate Filler** | Hollow LLM platitudes (*"In today's digital era..."*, *"Success isn't about..."*) with zero personal/operational specifics | `-4` pts |
| **Caption-Image Mismatch** | Uploaded image topic diverges sharply from caption text (clickbait mismatch flagged by Meta's spam classifier) | `-2` pts |

*(Cap: `P_polish` cannot exceed `-15` pts total.)*

### `P_gaming` — Unoriginal Slop & Group Shill Walls (`0` to `-35 pts`)
Inherits Sprint 0's core walls (`1`-turn dump reject, `< 0.08` edit delta `-10` penalty) plus:

1. **Recycled Viral Copy-Paste (`-15 pts`):** Shingle/embedding similarity `>= 0.85` against known viral Facebook copy-paste stories/memes.
2. **Undisclosed Group Shilling (`-20 pts`):** Third-person fake recommendation of the user's own registered business/domain inside a `facebook_group_post`.
3. **Fabricated Before/After or Revenue Claim (`-15 pts`):** Post cites concrete earnings/results that contradict or never existed in the linked `Grit Miner` session.

---

## 7. Zero-Reach-Penalty Proof-Sharing Playbook (Facebook)

1. **First-Comment Proof Card (Default for `facebook_post` on Profiles & Pages):**
   - Keep the main post **100% link-free** so Meta classifies it as native content.
   - Immediately drop the 1-line receipt in the **first comment** (automated for Pages via `pages_manage_engagement`; 1-click copy for Personal/Pro Profiles):
     > *Full research notes, original screenshots & verified effort receipt (CA 90/100): `contentgrit.com/r/<short_id>`*
2. **Photo Album Final-Image Proof Stamp (Default for `facebook_photo_album`):**
   - Place a clean QR + `contentgrit.com/r/<short_id>` badge in the corner of the final album slide — zero external link in the post body, maximum organic shares.
3. **Facebook Groups — Link-Free Body + Profile Bio Anchor (Default for `facebook_group_post`):**
   - Keep Group posts **100% link-free** (zero admin removal risk) and pin `contentgrit.com/u/<handle>` in the creator's **Facebook Profile Intro / Bio**; share a direct receipt link in a reply **only** if a member or admin asks for sources.

---

## 8. Database Payload Extensions & API Contract

Sprint 5 extends Sprint 0's `ca_receipts.platform_metadata` (`JSONB`) with **zero schema migrations**:

```typescript
export type FacebookSubFormat =
  | 'facebook_post'
  | 'facebook_group_post'
  | 'facebook_photo_album';

export interface FacebookReceiptMetadata {
  platform: 'facebook';
  sub_format: FacebookSubFormat;
  surface_type: 'personal_or_pro_profile' | 'business_page' | 'facebook_group';
  canonical_post_url?: string;           // User-supplied reference only; NEVER scraped
  graph_api_post_id?: string;            // Populated only if published via official Pages Graph API v26.0
  author_verification: {
    page_oauth_verified: boolean;
    profile_bio_link_verified: boolean;
    domain_continuity_cosine: number;
  };
  album_forensics?: {
    image_count: number;
    caption_image_coherence_passed: boolean;
    has_final_slide_proof_stamp: boolean;
  };
  media_provenance: Array<{
    asset_hash: string;
    classification:
      | 'C2PA_HARDWARE_VERIFIED'
      | 'C2PA_AI_DISCLOSED'
      | 'ORIGINAL_SCREENSHOT_OR_CHART'
      | 'UNVERIFIED_OR_STOCK';
    will_trigger_meta_ai_info_label: boolean;
    c2pa_signer?: string;
  }>;
  anti_slop_flags: {
    engagement_bait_detected: boolean;
    hashtag_count: number;
    external_link_in_body: boolean;
    undisclosed_group_shill_risk: boolean;
    esl_fairness_guard_applied: boolean;
  };
  proof_sharing_mode:
    | 'first_comment'
    | 'album_final_slide_stamp'
    | 'profile_intro_bio'
    | 'group_opt_in_reply';
}
```

### Cost Envelope Verification (Sprint 5 Compliance)
- **Facebook API Spend:** **`$0.000`** (paste/upload + Mode B1 `Grit Miner`, plus free official Graph API v26.0 for own Business Pages).
- **Layer 1 Meta Spam Guard + C2PA/IPTC Forensics:** **`$0.000`**.
- **Layer 2 LLM Judge:** **`$0.002`–`$0.004`** per check.
- **Mode B1 `Grit Miner` Extraction:** **`$0.003`–`$0.006`** per session (`5/hr` velocity cap).

---

## 9. Golden Calibration Test Suite (6 Facebook Test Cases)

Every update to Sprint 5 MUST pass these 6 benchmarks before deployment:

| # | Test Case Scenario | Mode & Sub-Format | Expected Pillar Breakdown (`Ev / Med / Orig / Proc / Auth`) | Penalties (`Pol / Gam`) | Target `CA` Band | Expected Verdict |
| :-: | :--- | :--- | :---: | :---: | :---: | :--- |
| **1** | **Engagement-Bait AI Slop Post:** 1-turn ChatGPT motivational post + unrelated stock dog photo + *"Comment 'YES' if you agree!"* + 12 hashtags + external link in body. | Mode B1 → Downgraded to Mode A (`facebook_post`) | `2 / 0 / 2 / 0 / 4` | `-15 / -10` | **`0–5`** *(clamped at `0`)* | **Rejected — Meta Spam / AI Slop** |
| **2** | **Founder Story Post (V1 Easy-Start):** Local agency founder shares a real 220-word Q4 client turnaround story with 1 camera-captured office whiteboard photo (C2PA hardware), refined over 5 turns in ChatGPT (`edit_delta = 0.58`), link-free body, receipt in first comment. | Mode B1 (`facebook_post`) | `21 / 14 / 21 / 19 / 12` | `0 / 0` | **`84–90`** | **Human-Directed & Edited** |
| **3** | **6-Image Teardown Photo Album (Page Graph API):** 6-image visual walkthrough of a local SEO GBP audit (4 real screenshots + 2 bespoke charts + final-slide QR stamp), 6-turn Grit session, published via official Page Graph API + auto first-comment receipt. | Mode B1 (`facebook_photo_album`) | `20 / 24 / 16 / 20 / 11` | `0 / 0` | **`88–94`** | **Human-Directed & Edited (High Authority)** |
| **4** | **High-Value Facebook Group Guide (V2 Extension):** 380-word zero-link SOP posted in a niche SaaS/SEO Facebook Group, drafted over 20 active mins via `CA Proof Companion`, includes 2 real screenshots and honest tool trade-offs, profile bio verified. | Mode B2 (`facebook_group_post`) | `26 / 12 / 22 / 20 / 11` | `0 / 0` | **`88–94`** | **Process + Evidence Verified (Zero-Ban Safe)** |
| **5** | **Non-Native English Local Business Post (Fairness Guard):** Direct 110-word post by a Pakistani/South Asian founder explaining a real e-commerce checkout fix with 1 real Stripe/analytics screenshot; Mode A paste, no AI session, zero links in body. | Mode A (`facebook_post`) | `20 / 13 / 19 / 7 / 10` | `0 / 0` | **`66–72`** *(zero ESL penalty)* | **Evidence-Verified** |
| **6** | **Undisclosed Group Shill + Hallucinated Metric:** User drops a third-person fake pitch (*"Found this amazing tool that made me $50k last week!"*) in a Facebook Group using zero-edit AI copy (`edit_delta = 0.04`). | Mode B1 (`facebook_group_post`) | `3 / 0 / 3 / 3 / 2` | `-5 / -35` | **`0–5`** *(clamped at `0`)* | **Rejected — Undisclosed Shill / Gaming Flag** |
