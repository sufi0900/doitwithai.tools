# ContentGrit V8.6 — Social Media Effort-Tracking & Content Authority (`CA`) Master Index

**Status:** Complete Locked V8.6 Architecture Suite (9 Specifications)  
**Target Brand:** ContentGrit (`contentgrit.com` / `doitwithai.tools/studio`)  
**Scope:** End-to-end human effort tracking, `CA` (0–100) scoring rubrics, Bayesian `PCA` aggregation, C2PA/IPTC forensics, and zero-penalty proof sharing across **11 major social & publishing platforms**  
**Last Verified:** December 31, 2026

---

## 1. Specification Index

| # | Specification File | Scope & Primary Role |
| :-: | :--- | :--- |
| **00** | [`00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md`](./00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md) | **Core Engine:** Master `CA` equation, 3 verification modes (Mode A / B1 / B2), logarithmic `S_process` math, anti-gaming walls, Bayesian `PCA` (`C_0=62, m=5`), unified Supabase DDL (`grit_sessions`, `ca_receipts`, `pca_profiles`), and `$0`-first cost envelope. |
| **01** | [`01_LINKEDIN_CA_RUBRIC_AND_TRACKER.md`](./01_LINKEDIN_CA_RUBRIC_AND_TRACKER.md) | **LinkedIn:** Text/Image Posts, PDF Document Carousels, LinkedIn Articles/Newsletters; strict Section 8.2 zero-scraping / zero-DOM-injection firewall; C2PA `CR` pin pre-check. |
| **02** | [`02_X_TWITTER_CA_RUBRIC_AND_TRACKER.md`](./02_X_TWITTER_CA_RUBRIC_AND_TRACKER.md) | **X (Twitter):** Short/Long-Form Posts, Threads, X Articles; `$0.000` X-API-free architecture (bypassing X's `$0.20` URL surcharge); pre-upload C2PA hashing before X strips `caBX`. |
| **03** | [`03_SUBSTACK_MEDIUM_CA_RUBRIC_AND_TRACKER.md`](./03_SUBSTACK_MEDIUM_CA_RUBRIC_AND_TRACKER.md) | **Medium (& Combined Long-Form Baseline):** Medium Stories & Dec 2, 2026 Partner Program AI Policy Guard, `$0` public RSS sync, canonical syndication deduplication. *(Substack expanded in Doc `08`.)* |
| **04** | [`04_REDDIT_QUORA_CA_RUBRIC_AND_TRACKER.md`](./04_REDDIT_QUORA_CA_RUBRIC_AND_TRACKER.md) | **Reddit & Quora:** Reddit Posts/Comments & Quora Answers; immune to Reddit's Nov 2026 RSS / Mar 2027 API shutdown; Zero-Spam / Zero-Ban proof sharing & Quora Burden-of-Proof filter. |
| **05** | [`05_FACEBOOK_CA_RUBRIC_AND_TRACKER.md`](./05_FACEBOOK_CA_RUBRIC_AND_TRACKER.md) | **Facebook:** Profile/Page Authority Posts, Niche Group Guides, Multi-Image Photo Albums; Graph API v26.0 Page-only boundaries (Groups API retired); `97.3%` link-free native playbook. |
| **06** | [`06_SHORT_FORM_VIDEO_CA_RUBRIC_AND_TRACKER.md`](./06_SHORT_FORM_VIDEO_CA_RUBRIC_AND_TRACKER.md) | **Short-Form Video (TikTok, IG/FB Reels, YouTube Shorts):** Zero-Video-LLM architecture via `$0` client-side WASM MP4/C2PA forensics + `.srt` text judge; Tri-Platform AI Disclosure Guard; cross-post deduplication. |
| **07** | [`07_YOUTUBE_PINTEREST_CA_RUBRIC_AND_TRACKER.md`](./07_YOUTUBE_PINTEREST_CA_RUBRIC_AND_TRACKER.md) | **YouTube Long-Form & Pinterest:** Free YouTube Data API v3 `videos.list` (`1` unit of `10k`/day), YouTube C2PA *"Captured with a camera"*, Pinterest IPTC/C2PA *"AI modified"* guard & Parent-Receipt effort inheritance. |
| **08** | [`08_SUBSTACK_DEEP_DIVE_CA_RUBRIC.md`](./08_SUBSTACK_DEEP_DIVE_CA_RUBRIC.md) | **Substack Standalone Deep Dive (Supersedes Doc `03` Substack Section):** Notes (Text & Visual), Free/Paid Newsletters, Recording Studio Live/Podcasts (`$0` WebVTT + Podcast RSS), Subscriber Chat, and Newsletter-to-Notes effort inheritance. |

---

## 2. Shared Engine Constants (Inherited by All Platforms)

$$CA_{\text{raw}} = S_{\text{evidence}} + S_{\text{media}} + S_{\text{originality}} + S_{\text{process}} + S_{\text{author}} - P_{\text{polish}} - P_{\text{gaming}}$$

- **3 Progressive Modes:**
  - **Mode A (`Evidence-Verified`, cap `82–88/100`):** Paste/upload/RSS only — zero friction, no AI chat or extension required.
  - **Mode B1 (`Human-Directed & Edited`, cap `90–95/100`, up to `100` with verified original media/outcome):** `Grit Miner` ChatGPT/Claude/Gemini/Perplexity share-link or transcript paste (`S_process` weights `0.40*f_words + 0.35*f_turns + 0.25*f_edit`).
  - **Mode B2 (`Process + Evidence Verified`, cap `94–100/100`):** `CA Proof Companion` Chrome MV3 extension (`0.30*f_words + 0.25*f_turns + 0.25*f_time + 0.20*f_edit`) strictly scoped to AI chat and drafting tabs.
- **Universal Anti-Gaming & Fairness Walls:** 1-turn raw dump hard reject; `< 0.08` edit delta `-10` penalty; `> 30s` idle pause; `cosine < 0.28` off-topic tab exclusion; **Stanford HAI non-native English fairness safeguard** (zero penalties for simple/formal ESL grammar).
- **Bayesian Profile Content Authority (`PCA`):** Prior `C_0 = 62`, smoothing `m = 5` (Provisional badge until 5 verified works). Duplicate cross-posts/syndications link to one parent receipt so `PCA` is never artificially inflated.

---

## 3. Unified Cross-Platform Comparison Matrix

| Platform | Sub-Formats | `PCA` Weight ($w_i$) | Human Word Floor ($W_{\min}$) | Pillar Caps (`Ev / Med / Orig / Proc / Auth`) | V1 `$0` Ingestion Path | Hard API / ToS Red Lines (2026) | Zero-Penalty Proof Sharing |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- | :--- |
| **LinkedIn** | Post / Carousel / Article | `1.0` / `1.1` / `1.2` | `35` / `50` / `120` | Post: `26/14/22/24/14`<br>Carousel: `24/24/18/22/12`<br>Article: `30/14/22/22/12` | Paste + PDF/Image Upload + Mode B1 *(opt. OIDC + `w_member_social`)* | **Never** scrape `linkedin.com` (Sec. 8.2; `r_member_social` closed; Apr 2026 extension scanning). | First Comment (Posts); Final-Slide QR (Carousels); Profile Featured `PCA`; Article Footer. |
| **X (Twitter)** | Short / Long Post / Thread / Article | `0.7`–`1.0` / `1.0` / `1.2` | `35` / `60` / `120` | Post: `24/18/24/22/12`<br>Thread: `26/18/22/22/12`<br>Article: `30/14/22/22/12` | Paste + Pre-Upload Image + Mode B1 + Free `x.com/intent/post` | **Never** call paid X API for reads (`$0.005`) or URL posts (`$0.200`). Hash C2PA *before* X strips `caBX`. | First Self-Reply (`$0` Web Intent); Thread Finale; Article Footer; Bio/Pinned `PCA`. |
| **Substack** | Note / Newsletter / Live-Podcast / Chat | `0.4`–`0.9` / `1.2` / `1.2` / `0.6` | `35` / `120` / `100` / `35` | Note: `18/18/30/20/14`<br>Issue: `30/14/22/22/12`<br>Pod: `26/22/18/22/12` | Free Public & Podcast XML RSS + WebVTT + Paste + Mode B1 | No public write API; **never** store Substack login cookies or run DOM posting bots. | Newsletter Colophon Footer; Link-Free Notes + Profile/Reply; Podcast Show-Notes; Welcome Email `PCA`. |
| **Medium** | Story / Essay | `1.2` *(0.0 if canonical duplicate)* | `120` | `30 / 14 / 22 / 22 / 12` | Free Public RSS (`medium.com/feed/@handle`) + Paste + Mode B1 | Official API deprecated; **never** automate Medium editor; AI prose banned from Partner Program paywall (Dec 2026). | Inline Editorial Colophon Footer (doubles as AI-detector defense proof). |
| **Reddit** | Comment / Post | `0.7`–`1.0` / `1.0` | `35` / `80` | Comment: `26/10/30/22/12`<br>Post: `28/16/22/22/12` | Paste + OP Question Context + Mode B1 | RSS dead (Nov 2026), `.json` `403` (May 2026), public API ending Mar 2027. **Never** spam links in threads (domain blacklist risk). | **100% Link-Free Body** + Reddit Profile Social Link `PCA` *(in-thread link only in mod-approved threads or if asked)*. |
| **Quora** | Answer | `1.0` | `60` | `28 / 14 / 24 / 22 / 12` | Paste + Question Context + Mode B1 | `<40`w auto-collapsed; link in `<75`w or `>2` links = Link Spam deletion; zero affiliate URLs. | Profile Credential `PCA` + max `1` clean supporting receipt URL on `>=250`w research answers. |
| **Facebook** | Post / Group Post / Photo Album | `0.8`–`1.0` / `1.0` / `1.1` | `35` / `50` / `50` | Post: `24/16/24/22/14`<br>Group: `28/14/24/22/12`<br>Album: `22/26/18/22/12` | Paste + Upload + Mode B1 *(opt. Graph API v26.0 for Business Pages only)* | Groups API retired Apr 2024; Personal Profiles closed; `97.3%` top US posts are link-free; zero `facebook.com` DOM bots. | First Comment (auto on Pages); Album Final-Slide QR; Link-Free Group Posts + Profile Intro Bio. |
| **TikTok / IG Reels / YT Shorts** | Short-Form Vertical Video (`9:16`) | `1.0` *(1 unified receipt across cross-posts)* | `35` | `24 / 24 / 18 / 22 / 12` | Client-Side WASM MP4/C2PA Header Inspection + `.srt`/Script + Mode B1 | Zero raw MP4 upload/video-LLM; enforce Tri-Platform AI Disclosure Guard (IG Dec 2, 2026 rule; YPP Inauthentic filter). | `0.8s` End-Card Proof Stamp; Pinned Comment + Bio `PCA` Hub; YT Shorts Related Video link. |
| **YouTube Long-Form** | `16:9` Video (`>= 3` min) | `1.2` | `120` | `28 / 20 / 18 / 22 / 12` | Free YouTube Data API v3 `videos.list` (`1` unit) + `.srt` + WASM C2PA + Mode B1 | Keep within `10,000` free daily read units; Feb 2027 YPP bar = `8,000` hrs; verify C2PA v2.1+ *"Captured with a camera"*. | Clickable Top-Fold Description Receipt + Pinned Top Comment. |
| **Pinterest** | Static / Infographic / Multi-Slide Pin | `0.7`–`0.9` | `35` *(or inherits parent blog)* | `20 / 30 / 18 / 20 / 12` | Client-Side WASM IPTC/C2PA Check + Destination HTTP Check + Parent Receipt Link | Pinterest reads IPTC + pixel classifiers (`AI modified` badge + user GenAI tuner); verify `200 OK` truthful destination. | Outbound URL to Canonical Blog/Tool displaying ContentGrit `CA` Badge. |

---

## 4. Unified Unit-Economics & Cost Table (Sprint 0–8 Compliance)

ContentGrit is architected so **external platform API fees and video GPU costs remain `$0.000`** across all 11 platforms:

| Pipeline Stage | Technology / Mechanism | Cost per Verification | Velocity / Abuse Guardrail |
| :--- | :--- | :---: | :--- |
| **External Platform APIs** | Free XML RSS (Substack/Medium), Free YouTube `videos.list` (`1`/`10k` units), Free Web Intents (X), Free OIDC/Pages/Pinterest v5, User Paste (LinkedIn/Reddit/Quora/FB) | **`$0.000`** | Zero paid X API (`$0.20`), zero paid scrapers, zero Proxycurl-style vendors. |
| **Layer 1: Deterministic Pre-Analyzer & Policy Guards** | Regex anti-slop, WPM plausibility, thread/carousel parser, Medium Dec 2026 guard, Reddit/Quora ban guard, Tri-Platform AI disclosure matrix | **`$0.000`** | Runs synchronously on Cloudflare Workers / Edge before any LLM call. |
| **Layer 1: Media, PDF, C2PA & IPTC Forensics** | Client-side WASM (`mp4box.js`, `c2pa-wasm`, EXIF/IPTC parser, PDF slide extractor, SHA-256 hashing) | **`$0.000`** | Zero raw MP4 server upload; zero multimodal video-LLM inference (`$0.05–$0.25` avoided). |
| **Layer 2: Text LLM Judge** | Evidence, originality, question-fit, anti-fabrication, and ESL-fairness scoring on text / `.srt` / WebVTT transcripts | **`$0.002` – `$0.004`** | Triggered only after passing Layer 1 minimum length & anti-spam gates. |
| **Mode B1: `Grit Miner` Chat Extraction** | Turn parsing, human-word counting, topic coherence, and `edit_delta` diffing on ChatGPT/Claude/Gemini/Perplexity sessions | **`$0.003` – `$0.008`** | **`5/hr` velocity cap** per user + SHA-256 session deduplication. |
| **Total All-In Cost (Mode A Check)** | Layer 1 + Layer 2 | **`$0.002` – `$0.004`** | Sustainable for Free-tier lead magnet (`/content-authority`). |
| **Total All-In Cost (Mode B1 Verified Receipt)** | Layer 1 + Layer 2 + `Grit Miner` | **`$0.005` – `$0.012`** | High-margin on Starter/Pro/Agency Creem tiers. |

---

## 5. Phased V1 → V2 Rollout Checklist

### Phase 1A — Core Engine & Database Foundation (Week 1)
- [ ] Run Supabase auto-migration creating `grit_sessions`, `ca_receipts`, and `pca_profiles` from [`00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md`](./00_SHARED_EFFORT_MATH_AND_TRACKING_ENGINE.md) with RLS policies and `platform_metadata` JSONB indexing.
- [ ] Implement the shared TypeScript scoring module (`lib/contentgrit/ca-engine.ts`): master equation, logarithmic `S_process` curve, Mode A/B1/B2 caps, Bayesian `PCA` (`C_0=62, m=5`), and Stanford HAI ESL fairness guard.
- [ ] Wire the **54 Golden Calibration Test Cases** (6 per spec across Docs `00`–`08`) into CI so no rubric tweak can regress scores.

### Phase 1B — Easy-Start V1 Web Launch (`$0` Friction, No Extension Required) (Weeks 2–3)
- [ ] Ship `/content-authority` (Mode A) and `/grit-miner` (Mode B1) supporting Wave 1 B2B & Creator platforms first: **LinkedIn (`01`)**, **X (`02`)**, **Substack (`08`)**, and **Medium (`03`)**.
- [ ] Ship Wave 2 Community & Visual platforms: **Reddit & Quora (`04`)**, **Facebook (`05`)**, **Short-Form Video (`06`)**, and **YouTube Long-Form & Pinterest (`07`)**.
- [ ] Ship public verifiable receipt pages (`contentgrit.com/r/<short_id>`) and creator `PCA` portfolios (`contentgrit.com/u/<handle>`) with auto-copied **Platform-Safe Proof Snippets** (First Comment, Final-Slide QR, Colophon Footer, Link-Free Profile Bio).

### Phase 1C — `$0` Client-Side Forensics & Free Connectors (Week 4)
- [ ] Bundle client-side WASM inspector (`c2pa-wasm` + `mp4box.js` + IPTC/EXIF + PDF slide parser) for `$0.000` pre-upload forensics across LinkedIn Carousels, X images, Reels/TikTok/Shorts MP4s, and Pinterest Pins.
- [ ] Enable free XML RSS auto-sync (Substack + Medium) and free YouTube Data API v3 `videos.list` (`1` unit/read) metadata verification.
- [ ] Enable **Parent-Receipt Effort Inheritance** for Substack Newsletter-to-Notes (`0.4` `PCA` weight) and Blog-to-Pinterest Pins (`0.7–0.9` `PCA` weight).

### Phase 2 — `CA Proof Companion` Chrome MV3 Extension (Mode B2, `100/100` Cap) (Weeks 5–8)
- [ ] Build Manifest V3 extension using strict `activeTab` + opt-in allowlist (`chatgpt.com`, `claude.ai`, `gemini.google.com`, `grok.com`, `perplexity.ai`, `docs.google.com`, `notion.so`, `github.com`, `doitwithai.tools`, `contentgrit.com`).
- [ ] **Enforce Hard Zero-Injection Blocklist:** Explicitly exclude `linkedin.com`, `facebook.com`, `reddit.com`, `quora.com`, `x.com`, `tiktok.com`, and `instagram.com` from `host_permissions` and automated DOM scripts.
- [ ] Emit HMAC-SHA256 signed aggregate telemetry summaries (active minutes, idle pause `>30s`, off-topic tab cosine `<0.28`, revision count — **never** raw keystrokes or private chat text).

### Phase 3 — Optional Sanctioned Publish Rails & Founder Hub Sync (Weeks 9+)
- [ ] Add optional sanctioned OAuth publish rails where APIs are free and open: **LinkedIn (`OpenID Connect` + `w_member_social`)**, **Facebook Business Pages (`Graph API v26.0` + auto first-comment)**, and **Pinterest API v5**.
- [ ] Sync all 9 V8.6 docs (`docs/contentgrit-social-rubrics/`) into `admin.doitwithai.tools/#founder-hub` alongside the 6 V8.3–V8.4 master specs.
