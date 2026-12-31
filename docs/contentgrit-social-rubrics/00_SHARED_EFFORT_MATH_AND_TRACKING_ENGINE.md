# ContentGrit V8.6 (Sprint 0) — Shared Grit Effort-to-Score Engine & Universal Tracking Architecture

> **Status:** Locked V8.6 Foundation Specification (Feeds Sprints 1–7 Platform Rubrics)
> **Last Updated:** December 31, 2026
> **Companion Specs:** Extends `docs/AI_AGENCY_V8_4_CONTENT_AUTHORITY_AND_STRATEGIC_ADDENDUM.md`, `docs/CONTENTGRIT_BRAND_LOCK_AND_GRIT_MINER_ADDENDUM.md`, and `docs/CONTENTGRIT_SINGLE_BRAND_CONSOLIDATION_ANNOUNCEMENT.md`
> **Scope:** Defines the shared, platform-agnostic mathematical engine, `$0`-first effort-tracking pipeline (Easy-Start V1 → Chrome Companion V2), anti-gaming defenses, cryptographic receipt contract (`ca_receipts`), and confidence-weighted `PCA (0–100)` formula used by every ContentGrit social media and blogging rubric.

---

## 1. 2026–2027 Evidence Base: Why Process + Evidence Provenance Beats AI Text Detectors

Legacy "AI detectors" attempt to guess whether text was written by an LLM using statistical perplexity and burstiness. By 2026, three verified industry realities make black-box AI detection indefensible as a trust standard:

1. **Systemic Bias Against Non-Native English Writers:** In Stanford HAI / *Patterns* research (Liang et al.), seven leading GPT detectors produced an average **61.22% false-positive rate** on 91 human-written TOEFL essays, with **97.8% (89/91)** falsely flagged by at least one detector and **19.78% (18/91)** unanimously flagged by all seven—while native English essays showed near-0% false positives. Meanwhile, a single self-edit prompt dropped detection rates to 28%.
2. **C2PA Content Credentials Momentum & Its Social Media "Strip Attack" Gap:** C2PA v2.2 (May 2025) and v2.3–v2.5 (2026) established cryptographically signed Content Credentials across images, video, audio, and text—endorsed by CISA (Jan 2025), aligned with the **EU AI Act (effective August 2026)** transparency mandate, and shipped natively in Google Pixel 10 (Sep 2025), Samsung Galaxy S25 (Jan 2025), Nikon Z6 III, Adobe Firefly, OpenAI DALL-E 3/Sora, and Google Imagen (`IPTC DigitalSourceType: TrainedAlgorithmicMedia`, required by Google Search's generative AI guidance). However, social platforms and non-C2PA editors routinely strip embedded metadata on upload ("strip attacks"). Absence of a C2PA manifest therefore cannot prove fabrication.
3. **Google Search Policy Alignment:** Google evaluates **effort, originality, first-hand experience, and accuracy**—not whether AI assisted research or grammar—while penalizing unreviewed **Scaled Content Abuse**.

**ContentGrit Architectural Law:** Never output a black-box `"78% AI"` accusation. Always verify **observable evidence** (primary sources, original media, concrete friction signals) plus **verifiable human process** (research trail, multi-turn AI collaboration depth, active drafting/editing effort), stored off-platform in immutable, tamper-checked **`ca_receipts`** that survive social media metadata stripping.

---

## 2. Three Verification Modes (Easy-Start V1 → Full V2 Progression)

To keep V1 fast, low-friction, and `$0`-heavy—while scaling cleanly into full browser telemetry in V2—every platform rubric plugs into three standardized verification modes:

| Verification Mode | Release Phase | How the User Captures Effort | Signals Collected | Public Verification Tier Label | Max `CA` Ceiling |
| :--- | :---: | :--- | :--- | :--- | :---: |
| **Mode A: External URL / Text Audit** | **V1 (Easy Start)** | Paste any published URL or draft text into `/content-authority` or Studio. Zero setup. | Layer 1 (`$0` forensic code) + Layer 2 (LLM evidence & friction judge). | `Evidence-Verified` | **`88 / 100`** *(cannot reach 89–100 without process proof, but genuine external experts still earn elite 80–88 scores)* |
| **Mode B1: `Grit Miner` Verified AI Session** | **V1 (Easy Start)** | Attach official read-only share link (`chatgpt.com/share`, `gemini.google.com/share`, `claude.ai/share`), paste raw transcript/MD/JSON, or work in native ContentGrit Studio chat. | Layer 1 + Layer 2 + **`$0` Grit Pre-Analyzer** (human words, substantive turns, code-dump strip, signed `grit_provenance_token`, Studio edit delta). | `Human-Directed & Edited (Verified Session)` | **`94 / 100`** *(up to `100` when paired with live original media & outcome proof)* |
| **Mode B2: Live `CA Proof Companion`** | **V2 (Chrome MV3)** | Click **Start CA Research Session** in Chrome extension (`chrome.tabGroups` + `activeTab` + `scripting`). Write natively on LinkedIn, X, Substack, Reddit, Quora, or Studio. | Layer 1 + Layer 2 + **Layer 3 Live Telemetry** (idle-filtered active research/writing mins, Topic Relevance Gate, `Link This AI Tab`, native typing vs. paste DNA). | `Process + Evidence Verified` | **`100 / 100`** |

### Easy-Start V1 Principle (Zero Friction on Day 1)
- Users do **not** need a Chrome extension in V1 to prove real human effort.
- A creator researching a LinkedIn post, X thread, or blog inside ChatGPT/Claude/Gemini simply drops their read-only share link (or raw transcript paste) into `Grit Miner`, edits the draft in Studio in their own voice, attaches real screenshots/data, and publishes with a verified `ca_receipt`.

---

## 3. Universal Mathematical Engine: Effort-to-Score (`CA 0–100`)

Every platform doc (Sprints 1–7) supplies a **Platform Calibration Profile** (`W_platform`, `L_target`, `T_min`, `T_opt`, `turns_target`) that plugs directly into this single deterministic + hybrid equation.

### 3.1 Master `CA` Equation

$$\text{CA}_{\text{raw}} = S_{\text{evidence}} + S_{\text{media}} + S_{\text{originality}} + S_{\text{process}} + S_{\text{author}} - P_{\text{polish}} - P_{\text{gaming}}$$

$$\text{CA}_{\text{final}} = \text{clamp}\!\left(\text{round}\!\left(\text{CA}_{\text{raw}}\right),\; 0,\; \text{ModeCap}\right)$$

Where the five base pillars always sum to **100 maximum raw points**, dynamically weighted per platform:
- **Mode A Re-Normalization:** When no process telemetry exists (Mode A), the `S_process` weight is redistributed proportionally across `S_evidence`, `S_media`, and `S_originality`, and the final score is capped at `ModeCap = 88` so external audits remain fair while process-verified work retains its distinct trust tier (`89–100`).

### 3.2 Exact `S_process` Formula (How Tracked Effort Converts to Points)

Suppose a platform allocates $W_{\text{proc}}$ maximum points to verified human process (e.g., `25 pts` for LinkedIn/X bursts, `20 pts` for Blogs, `25 pts` for Reddit/Quora research trails). $S_{\text{process}}$ is computed strictly at **`$0` LLM cost** from four normalized sub-scores (`0.0` to `1.0`):

$$S_{\text{process}} = W_{\text{proc}} \cdot \left(0.30 \cdot f_{\text{words}} + 0.25 \cdot f_{\text{turns}} + 0.25 \cdot f_{\text{time}} + 0.20 \cdot f_{\text{edit}}\right)$$

*(In Mode B1 without Chrome timer telemetry, $f_{\text{time}}$ weight shifts cleanly to $f_{\text{words}}$ (`0.40`), $f_{\text{turns}}$ (`0.35`), and $f_{\text{edit}}$ (`0.25`).)*

#### Sub-Score 1 — Substantive Human Input Depth ($f_{\text{words}}$)
Measures real human words typed (in AI prompts + native editor) **after** stripping pasted code blocks `>150` lines, raw URLs, and repeated boilerplate:

$$f_{\text{words}} = \begin{cases} 0 & \text{if } w_h < W_{\text{floor}} \\ \min\!\left(1.0,\; \dfrac{\ln\!\left(1 + w_h / W_{\text{half}}\right)}{\ln\!\left(1 + W_{\text{sat}} / W_{\text{half}}\right)}\right) & \text{if } w_h \ge W_{\text{floor}} \end{cases}$$

- **Anti-Gaming Floor ($W_{\text{floor}}$):** `35` human words for short-form social (LinkedIn/X/FB); `120` human words for long-form (Blogs/Substack). Below floor → **`0` process points** + Grit Miner rejection.
- **Logarithmic Saturation ($W_{\text{sat}}$):** `400` human words saturates short-form social (`W_half = 120`); `2,500` human words saturates long-form blogs (`W_half = 600`). Rewards deep thinking without rewarding padded rambling.

#### Sub-Score 2 — Iterative Reasoning Turns ($f_{\text{turns}}$)
Counts only **substantive human turns** (`>= 15` non-code words per turn, excluding `"continue"`, `"make it better"`, `"rewrite"`):

$$f_{\text{turns}} = \begin{cases} 0 & \text{if } t_s \le 1 \quad \text{(Hard 1-Turn Gate)} \\ \min\!\left(1.0,\; \dfrac{\ln(t_s)}{\ln(T_{\text{sat}})}\right) & \text{if } t_s \ge 2 \end{cases}$$

- $T_{\text{sat}} = 8$ substantive turns for short-form social; $T_{\text{sat}} = 16$ substantive turns for long-form guides/case studies.
- Example (Short-Form): `1 turn = 0.00` (rejected), `2 turns = 0.33`, `4 turns = 0.67`, `6 turns = 0.86`, `8+ turns = 1.00`.

#### Sub-Score 3 — Active On-Topic Effort Time ($f_{\text{time}}$, Mode B2 / Studio Timer)
Measures idle-filtered (`>30s` inactivity auto-pauses clock) **Verified Research Minutes** (on-topic tabs passing the Topic Relevance Gate) + **Active Writing/Editing Minutes**:

$$f_{\text{time}} = \begin{cases} 0 & \text{if } m_{\text{active}} < T_{\text{min}} \\ \min\!\left(1.0,\; \dfrac{\ln\!\left(1 + (m_{\text{active}} - T_{\text{min}}) / T_{\text{scale}}\right)}{\ln\!\left(1 + (T_{\text{opt}} - T_{\text{min}}) / T_{\text{scale}}\right)}\right) & \text{if } m_{\text{active}} \ge T_{\text{min}} \end{cases}$$

- **Short-Form Social Calibration:** $T_{\text{min}} = 3\text{ min}$, $T_{\text{opt}} = 18\text{ min}$, $T_{\text{scale}} = 5$.
- **Long-Form Blog / Essay Calibration:** $T_{\text{min}} = 12\text{ min}$, $T_{\text{opt}} = 60\text{ min}$, $T_{\text{scale}} = 15$.
- **Idle & Off-Topic Guard:** Tabs failing semantic similarity (`cosine < 0.28` against session seed anchor) log `0` counted minutes (`Off-Topic — Excluded`).

#### Sub-Score 4 — Human Voice & Edit Delta ($f_{\text{edit}}$)
Measures how much the human actually shaped, edited, or natively composed the final published text:
- **Native Composition Path (no AI draft paste):** $f_{\text{edit}} = \min(1.0,\; \text{typed\_chars} / \max(1, \text{final\_chars}))$.
- **Grit Miner / AI-Assisted Path:** Computes normalized token edit distance ($\Delta_{\text{edit}} \in [0,1]$) between the initial AI starter draft and the final published version:
  - $\Delta_{\text{edit}} < 0.08$ (blind copy-paste): **`0.00`** + triggers `-10` Unedited AI Paste penalty.
  - $0.08 \le \Delta_{\text{edit}} < 0.20$: linear ramp `0.25 → 0.60`.
  - $0.20 \le \Delta_{\text{edit}} < 0.45$: linear ramp `0.60 → 0.95`.
  - $\Delta_{\text{edit}} \ge 0.45$: **`1.00`**.

### 3.3 Fair AI-Polish Rule & Non-Native English Protection ($P_{\text{polish}}$)
- **Zero Perplexity Punishment:** Clear, simple English from non-native writers never receives an AI-slop penalty when backed by real evidence or verified session effort.
- **Honest AI Grammar/Clarity Polish:** When verified human research/prompting (`w_h >= W_floor`, `t_s >= 2`) is polished for flow/grammar by an LLM, apply only a transparent minor deduction (`P_polish = 3 to 8 pts` depending on polish ratio), allowing honest experts to reliably score **`80–88 / 100`**.

### 3.4 Deterministic + Semantic Anti-Gaming Penalty Matrix ($P_{\text{gaming}}$, Up to `-30 pts`)

| Gaming / Fraud Vector | Detection Method (`$0` vs. LLM) | Penalty / Gate Action |
| :--- | :--- | :--- |
| **1-Turn Lazy Prompt ("Write a post about X")** | `$0` Grit Pre-Analyzer (`t_s <= 1` or `w_h < W_floor`) | **Hard Reject** in Grit Miner; Mode A caps `<45/100`. |
| **Hollow First-Person Spam ("I tested this...")** | Layer 2 LLM Judge (`<2` of 4 friction signals: failure, exact metric, UI path, visual artifact) | **`-10 pts`** + flagged in Evidence Receipt. |
| **Hallucinated / Dead 404 Citations** | `$0` Cloudflare Worker `HEAD` check on outbound URLs | **`-10 pts`** (scales `-3` per broken primary source). |
| **Unlinked Bulk Copy-Paste (>70% pasted in <5s)** | `$0` Editor / Extension paste event without signed `grit_provenance_token` | **`-10 pts`** + strips `Process Verified` tier. |
| **Synthetic / Macro Keystroke Farming** | `$0` Inter-keystroke interval (IKI) variance check (`std_dev < 12ms` or robotic metronome cadence) | **Invalidates `S_process` (`0 pts`)** + flags session anomaly. |
| **Duplicate / Repost Farming** | `$0` SimHash / SHA-256 `content_hash` collision against user's prior receipts | **Blocks new `PCA` credit** (`Duplicate Work — 0 PCA Weight`). |
| **Post-Publish Bait-and-Switch Tampering** | `$0` Re-hash check comparing live URL text against signed `content_hash` | Flips receipt badge to **`⚠ Text Modified After Verification`**. |

### 3.5 DR-Style Logarithmic `CA` Score Bands
- **`0–49`:** Thin / Commodity AI Slop
- **`50–69`:** Partial Craft — Needs Concrete Proof
- **`70–84`:** Strong Human Authority
- **`85–92`:** Elite Expert Craft
- **`93–100`:** Benchmark Masterpiece *(requires Mode B1/B2 process + undeniable original proof)*

---

## 4. `Personal CA (PCA 0–100)` Bayesian Confidence-Weighted Formula

Simple point addition breaks creator reputation (100 spam posts at `35` would beat 10 expert posts at `90`). `PCA` uses **Bayesian shrinkage with recency and depth weighting**:

$$\text{PCA} = \text{round}\!\left(\dfrac{m \cdot C_0 + \sum_{i=1}^{n} w_i \cdot \text{CA}_i}{m + \sum_{i=1}^{n} w_i}\right)$$

- **Prior Baseline ($C_0 = 62$)** and **Smoothing Constant ($m = 5$):** Prevents a single lucky `95/100` post from instantly giving a brand-new account a `95` `PCA`.
- **Provisional Guardrail:** While $n < 5$ verified works, display **`PCA XX · Provisional (n/5 Works)`** publicly.
- **Per-Piece Weight ($w_i = w_{\text{format}} \cdot w_{\text{recency}}$):**
  - Format weight: Long-Form Blog / Deep Case Study = `1.5`, Substack / Medium / LinkedIn Article / YouTube Script = `1.2`, LinkedIn / X Thread / Quora / Reddit / Short-Form Video = `1.0`, Single Short Note/Post = `0.7`.
  - Recency decay: Full weight (`1.0`) for last 180 days; gentle floor (`0.6`) beyond 12 months so evergreen classics still count without letting inactive accounts coast forever.
- **Public Display Format:** Always show quality, volume, and verified hours side-by-side:
  `PCA 87/100 · 34 Verified Works · 68 Verified Hours`

---

## 5. Cryptographic Provenance & Unified Supabase Schema

### 5.1 Signed `grit_provenance_token` (Internal Handoff)
When `Grit Miner` (Mode B1) or `CA Proof Companion` (Mode B2) hands a researched draft into ContentGrit Studio, the backend issues an **HMAC-SHA256 signed JWT/token** containing:
```json
{
  "sid": "grit_01J9X...",
  "uid": "user_uuid",
  "platform": "linkedin",
  "intake_source": "chatgpt_share_link",
  "human_word_count": 1420,
  "substantive_turns": 9,
  "active_research_mins": 14,
  "verified_origin": true,
  "iat": 1798736400,
  "exp": 1798822800
}
```
Raw private chat transcripts are **never exposed publicly** and can be auto-purged or encrypted at rest; only hashed provenance + aggregate effort metrics persist on the public receipt.

### 5.2 Unified Supabase Tables (`grit_sessions`, `ca_receipts`, `pca_profiles`)

```sql
-- 1. Private verified effort & AI chat sessions (RLS: owner-only)
CREATE TABLE grit_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  platform TEXT NOT NULL, -- 'blog' | 'linkedin' | 'x' | 'substack' | 'medium' | 'reddit' | 'quora' | 'facebook' | 'short_video' | 'youtube' | 'pinterest'
  mode TEXT NOT NULL CHECK (mode IN ('mode_b1_grit_miner', 'mode_b2_chrome_companion', 'mode_b2_studio')),
  intake_source TEXT NOT NULL, -- 'chatgpt_share' | 'gemini_share' | 'claude_share' | 'transcript_paste' | 'chrome_tab_group' | 'studio_native'
  seed_topic TEXT NOT NULL,
  human_word_count INTEGER NOT NULL DEFAULT 0,
  substantive_turns INTEGER NOT NULL DEFAULT 0,
  active_research_mins NUMERIC(6,2) NOT NULL DEFAULT 0,
  active_writing_mins NUMERIC(6,2) NOT NULL DEFAULT 0,
  off_topic_tabs_excluded INTEGER NOT NULL DEFAULT 0,
  provenance_token_hash TEXT NOT NULL,
  telemetry_meta JSONB NOT NULL DEFAULT '{}'::jsonb, -- ultra-lightweight ~2KB summary, never raw keystrokes
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Immutable public proof receipts (public read by short receipt_code)
CREATE TABLE ca_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_code TEXT UNIQUE NOT NULL, -- e.g. '8x92k' -> contentgrit.com/ca/r/8x92k
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id UUID REFERENCES grit_sessions(id) ON DELETE SET NULL,
  platform TEXT NOT NULL,
  content_format TEXT NOT NULL, -- e.g. 'linkedin_carousel', 'x_thread', 'blog_guide'
  source_url TEXT,
  content_hash TEXT NOT NULL, -- SHA-256 of normalized published text
  simhash_64 BIGINT, -- near-duplicate spam detection
  verification_mode TEXT NOT NULL CHECK (verification_mode IN ('mode_a', 'mode_b1', 'mode_b2')),
  verification_tier TEXT NOT NULL, -- 'Evidence-Verified' | 'Human-Directed & Edited' | 'Process + Evidence Verified'
  ca_score SMALLINT NOT NULL CHECK (ca_score BETWEEN 0 AND 100),
  score_breakdown JSONB NOT NULL, -- { evidence, media, originality, process, author, polish_deduction, gaming_penalty }
  effort_summary JSONB NOT NULL, -- { active_research_mins, active_writing_mins, human_words, turns, human_composed_pct, proof_bullets[] }
  tamper_status TEXT NOT NULL DEFAULT 'verified' CHECK (tamper_status IN ('verified', 'modified_after_verification', 'unchecked')),
  is_public BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_hash_checked_at TIMESTAMPTZ
);

CREATE INDEX idx_ca_receipts_user_platform ON ca_receipts(user_id, platform, created_at DESC);
CREATE INDEX idx_ca_receipts_hash ON ca_receipts(content_hash);

-- 3. Materialized creator PCA profile summary
CREATE TABLE pca_profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  handle TEXT UNIQUE NOT NULL, -- contentgrit.com/@handle
  pca_score SMALLINT NOT NULL DEFAULT 62,
  is_provisional BOOLEAN NOT NULL DEFAULT true,
  verified_works_count INTEGER NOT NULL DEFAULT 0,
  verified_hours_total NUMERIC(8,2) NOT NULL DEFAULT 0,
  platform_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb, -- per-platform avg CA & count
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

## 6. Chrome MV3 Privacy Architecture (V2 `CA Proof Companion`)

- **Least-Privilege Permissions:** Declare only `["activeTab", "scripting", "tabGroups", "storage"]` (zero `<all_urls>` install-time warning).
- **Hard Privacy Isolation (`tab.groupId === activeSessionGroupId`):** Clicking **Start CA Research Session** creates a color-coded native Chrome tab group (`CA Research Session`). The service worker drops every event whose `tab.groupId !== activeSessionGroupId`, making personal tabs (Gmail, WhatsApp, banking) structurally invisible.
- **5-Second Pre-Publish Redaction Gate:** Before generating a `ca_receipt`, the user sees the clean checklist of on-topic research URLs and can uncheck any confidential client link in one click.
- **Storage Footprint:** ~2 KB JSON summary per session (`$0` video/screenshot bloat).

---

## 7. `$0`-First Compute Budget & Margin Guardrails

| Pipeline Stage | Execution Layer | Unit Cost | Rate / Abuse Guardrail |
| :--- | :--- | :---: | :--- |
| Grit Pre-Analyzer (`w_h`, `t_s`, code strip, 1-turn gate) | Cloudflare Worker (deterministic) | **`$0.000`** | Unlimited Free |
| Layer 1 Forensic Audit (HTML/media/C2PA/HEAD 404/cliché/hash) | Cloudflare Worker (deterministic) | **`$0.000`** | 30 req/min IP limit |
| Chrome `CA Research Session` telemetry & receipt hashing | Client + Supabase insert | **`$0.000`** | Unlimited Free |
| Layer 2 Friction & Info-Gain LLM Judge | Fast-Smart LLM w/ Prompt Caching | **`$0.002–$0.004`** | Free: 1 anon / 3 login per day; Paid: tiered |
| `Grit Miner` Story Angle Extraction | Fast-Smart LLM w/ Prompt Caching | **`$0.003–$0.008`** | Free: 2/mo; Paid: 30–250/mo + **5/hr velocity cap** |

---

## 8. Golden Calibration Test Matrix (Validation Gate Before Shipping)

Every platform rubric (Sprints 1–7) must pass these 6 baseline calibration scenarios against the shared engine:

| Test Case | Input Profile | Expected Mode | Expected `CA` Band | Expected Verdict |
| :--- | :--- | :---: | :---: | :--- |
| **1. 1-Prompt AI Slop** | 1 turn, 12 human words, generic tips, stock image, 0 metrics | Mode B1 / A | **`18–38`** | Rejected by Grit Miner / Thin AI Slop |
| **2. Sneaky Fake First-Person** | *"I tested 10 tools..."* with 0 failures, 0 metrics, 1 hallucinated 404 link | Mode A | **`25–42`** | `-10` Hollow I + `-10` Broken URL penalty |
| **3. Non-Native Human Expert (AI-Polished)** | 2,400 human words in 11 ChatGPT turns, real screenshots, grammar polished | Mode B1 | **`80–88`** | `Human-Directed & Edited` (zero bias penalty) |
| **4. Genuine External Authority Blog** | No extension/chat attached, 4 real UI screenshots, 6 live primary citations, exact metrics | Mode A | **`80–88`** | `Evidence-Verified` (respects Mode A cap) |
| **5. Authentic 14-Min LinkedIn Burst** | 14m Chrome research + native typing, 1 original chart, concrete case metric | Mode B2 | **`86–95`** | `Process + Evidence Verified` |
| **6. Post-Publish Bait-and-Switch** | Verified `CA 91` post edited later to inject affiliate AI spam | Any | **`Tamper Flag`** | Badge flips to `⚠ Text Modified After Verification` |

---

## 9. Verified External References
1. C2PA Content Credentials Specification (v2.2–v2.5): https://spec.c2pa.org/specifications/specifications/2.5/specs/ContentCredentials.html
2. C2PA Official Overview & Content Credentials: https://c2pa.org/
3. C2PA 2026 Implementation & EU AI Act Overview: https://c2paviewer.com/articles/what-is-c2pa
4. Stanford HAI — *AI-Detectors Biased Against Non-Native English Writers*: https://hai.stanford.edu/news/ai-detectors-biased-against-non-native-english-writers
5. Liang et al. — *GPT detectors are biased against non-native English writers* (arXiv / *Patterns*): https://arxiv.org/pdf/2304.02819
6. Chrome Extensions — The `activeTab` Permission (Manifest V3): https://developer.chrome.com/docs/extensions/develop/concepts/activeTab
7. Google Search's Guidance on Generative AI Content (`TrainedAlgorithmicMedia`): https://developers.google.com/search/docs/fundamentals/using-gen-ai-content
