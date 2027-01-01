/**
 * Tier-1 Deep Production Platform Cartridges (5 Full Extracted 2027 Specs)
 * File: lib/studio/social-agents/cartridges/tier1-deep.ts
 *
 * Encodes complete, battle-tested 2027 rules for:
 *  1. LinkedIn Personal Profile (360Brew Founder Mode)
 *  2. LinkedIn Company Page (Enterprise Brand & Deterministic Vector HTML/SVG -> PDF Carousels)
 *  3. Pinterest (Visual Search Engine, 4 Heavy Poster Archetypes, Silent 9:16 Video, 4-Way SEO, 7-14d Cooldown)
 *  4. Substack (Link-Free Notes Cadence + Native Newsletter with 3-Layer Utility Bridge)
 *  5. Medium (Publication-First Editorial Essays, 90/10 Soft-CTA, Zero Tables, Dec 2026 AI Disclosure Guard)
 */

import type { PlatformStrategyCartridge } from "./types";

export const TIER1_DEEP_CARTRIDGES: Record<
  "linkedin_personal" | "linkedin_company" | "pinterest" | "substack" | "medium",
  PlatformStrategyCartridge
> = {
  linkedin_personal: {
    key: "linkedin_personal",
    channelSlot: "LinkedIn",
    displayName: "LinkedIn Personal Profile",
    shortLabel: "LI Personal",
    brandIconKey: "LinkedIn",
    directPublishProvider: "linkedin",
    tier: "tier1_deep",
    defaultMediaGate: "text_optional_visual",
    subFormats: [
      {
        id: "founder_insight_post",
        label: "Founder Text / Visual Post",
        description: "First-person 360Brew authority post (1,300–2,000 chars) + 5–10m follow-up comment link.",
        mediaGate: "text_optional_visual",
        tokenTier: "short",
        aspectRatio: "4:5",
      },
      {
        id: "personal_data_card",
        label: "Personal Post + 4:5 Proof Visual",
        description: "First-person operational teardown paired with a 1080×1350 editorial photo or data card.",
        mediaGate: "text_optional_visual",
        tokenTier: "blueprint",
        aspectRatio: "4:5",
      },
    ],
    algorithm2027Summary:
      "LinkedIn's 360Brew semantic sequence model evaluates every post alongside your Headline, About, Experience, and past 1,000+ interactions to reward dwell time, saves (~4x likes), and threaded replies (~2.4x reach) while penalizing generic AI slop (-40% reach) and in-body external links.",
    algorithm2027Rules: [
      "Lock to 2–3 core topic lanes matching Headline, About, and Skills so 360Brew fingerprints your expertise accurately.",
      "Write strictly in first-person ('I') founder/operator voice — NEVER repost Company Page posts directly.",
      "Sweet spot: 1,300–2,000 characters with a sharp <140–210 character tension hook visible before '...see more'.",
      "Zero leading emojis on bullet hooks, zero raw **bold** markdown, and zero external links inside the post body.",
      "Place your resource or proof receipt link in a 5–10 minute follow-up comment (plus pin flagship links in Featured cards).",
      "Sustained cadence: 3–4 native posts/week paired with 5–10 daily 10+ word practitioner comments.",
    ],
    topicAltitudePrinciple:
      "Elevate narrow single-step tactics 1–2 levels into strategic stakes, decision trade-offs, and lived operational proof — keep granular steps inside the middle body as concrete evidence, never as a dry textbook Line 1 opener.",
    topicAltitudeExamples: [
      {
        microTopic: "<Specific niche checklist or routine maintenance/setup step>",
        elevatedAngle: "Why experienced <specific niche buyers/operators> still miss <specific hidden niche failure> — and the 3-step <niche-named> fix that prevents it.",
      },
      {
        microTopic: "<Specific industry rule change, material, or technical standard>",
        elevatedAngle: "Why the old <specific niche tactic> stopped working — what actually fails in <specific real-world niche scenario> and what replaces it.",
      },
    ],
    formattingGuards: {
      stripRawBoldMarkdown: true,
      maxBodyChars: 2950,
      idealBodyCharsRange: [1300, 2000],
      linksInBodyAllowed: false,
      linkPlacementRule: "Zero links in post body. Place destination URL + CA Receipt link inside the 5–10 minute first comment.",
      extraRules: [
        "No broetry clichés ('Unpopular opinion:', 'Let that sink in.', 'Read that again.').",
        "No engagement-bait CTAs ('Comment PLAYBOOK and I will DM you').",
        "No leading emoji bullet stacks; use clean crisp spacing and concrete numbers.",
      ],
    },
    visualAndVideoRules: {
      primaryAspectRatio: "4:5",
      dimensionsPx: { width: 1080, height: 1350 },
      safeZonesSummary: "4:5 portrait (1080×1350) with 80–88px outer safe margins; leave upper 45% or left 60% uncluttered for clean framing.",
      winningArchetypes: [
        "Authentic Product UI / Analytics Proof Screenshot (GSC, Stripe, Terminal, Benchmark)",
        "Editorial Human Workspace Portrait (Stripe/Linear/HBR magazine lighting, zero embedded text)",
        "High-Contrast 4:5 Single-Metric Data Card (exact Brand DNA hex + deep navy anchor)",
      ],
      hardAntiPatterns: [
        "Glossy 3D AI clipart (floating clocks, glowing brains, plastic icons)",
        "Generic stock handshakes or smiling corporate boardrooms",
        "Sterile all-white slides with tiny 12px unreadable text",
        "Borrowed competitor bright yellow accents",
        "16:9 horizontal screenshots that lose ~40% vertical mobile height",
      ],
      externalPromptFormula:
        "Create a high-craft, clean editorial photograph for a LinkedIn personal post about {{TOPIC}}. Aspect ratio: 4:5 portrait (1080x1350). Leave generous uncluttered negative space in the upper 45%. Harmonize ambient lighting with primary brand color {{BRAND_HEX}} and deep midnight navy (#0B1226) shadows. Crisp natural studio lighting, matte realistic textures (Stripe / Linear / Harvard Business Review art direction). Strictly ZERO text, letters, numbers, watermarks, or glossy 3D clipart.",
      negativeConstraints: [
        "DO NOT include ANY text, letters, numbers, logos, watermarks, or UI labels inside AI-generated photos.",
        "DO NOT include glossy 3D plastic clipart, glowing sci-fi HUDs, robots, or AI brains.",
        "DO NOT use off-brand neon or bright yellow competitor accents.",
        "Honor all user/brand visual constraints strictly.",
      ],
      qualityGateChecks: [
        "Exact Brand DNA primary hex and single secondary surface consistency.",
        "Zero raw Markdown (**) or links inside the main LinkedIn body.",
        "Opening hook <180 characters with genuine operational tension (no broetry clichés).",
        "Visual is 4:5 portrait (or authentic cropped proof screenshot) with zero glossy 3D AI slop.",
        "Follow-up first comment prepared with destination link + CA proof receipt.",
      ],
    },
    authorityInterviewQuestions: [
      {
        id: "lived_friction",
        label: "What actually broke, surprised you, or failed first on this topic?",
        placeholder: "e.g., Describe one real client setback, hidden delay, or mistake you caught firsthand...",
        whyItMatters: "LinkedIn's ranking model rewards lived operational friction and real insight over smooth platitudes.",
      },
      {
        id: "concrete_metric",
        label: "What exact number, timeframe, or real outcome backs your point?",
        placeholder: "e.g., Share a real timeline, cost saved, turnaround time, or verified client result from your own work...",
        whyItMatters: "Concrete, verifiable facts separate genuine practitioner authority from generic commentary.",
      },
      {
        id: "contrarian_rule",
        label: "What specific rule or contrarian decision do you now follow because of this?",
        placeholder: "e.g., State the exact rule or pre-check your team never skips anymore...",
        whyItMatters: "Drives saves (~4x like weight) and substantive threaded replies (~2.4x reach).",
      },
    ],
    profileOptimizationFields: [
      "Headline (Value + 2–3 360Brew Topic Lanes, <220 chars)",
      "About Section (First 3 lines above fold + proof bullets + locked topic entities)",
      "Banner Brief (1584×396 px, text inside center-right safe zone clear of avatar)",
      "Featured Section (3 pinned authority assets: Flagship Proof / Free Tool / PCA Profile)",
      "Top 3 Reach Killers Diagnosed",
    ],
    caRubric: {
      weights: { evidence: 26, media: 14, originality: 22, process: 24, author: 14 },
      pcaFormatWeight: 1.0,
      humanWordFloor: 35,
      humanWordSat: 250,
      humanWordHalf: 90,
      turnsSat: 5,
      activeMinFloor: 3,
      activeMinOpt: 15,
      activeMinScale: 4,
      minPublishedWords: 40,
      proofSharingMode: "first_comment",
      proofSnippetTemplate:
        "Research notes, original screenshots & verified effort receipt (CA {{CA_SCORE}}/100): {{RECEIPT_URL}}",
    },
  },

  linkedin_company: {
    key: "linkedin_company",
    channelSlot: "LinkedIn",
    displayName: "LinkedIn Company Page",
    shortLabel: "LI Company",
    brandIconKey: "LinkedIn",
    directPublishProvider: "linkedin",
    tier: "tier1_deep",
    defaultMediaGate: "text_optional_visual",
    subFormats: [
      {
        id: "vector_pdf_carousel",
        label: "6–7 Slide Vector PDF Carousel (4:5)",
        description: "Deterministic HTML/CSS+SVG 1080×1350 PDF deck rotating Templates A–D + plain-text caption + founder repost prompt.",
        mediaGate: "text_optional_visual",
        tokenTier: "blueprint",
        aspectRatio: "4:5",
      },
      {
        id: "enterprise_data_card",
        label: "Enterprise Single Data Card (4:5)",
        description: "Calm 'We' authority post with one oversized verified benchmark card and single-focus CTA.",
        mediaGate: "text_optional_visual",
        tokenTier: "blueprint",
        aspectRatio: "4:5",
      },
    ],
    algorithm2027Summary:
      "LinkedIn Company Pages earn ~1.39x–1.72x higher organic reach with native 4:5 PDF Document Carousels than plain links. Calm editorial 'We' positioning + exact Brand DNA lock + founder personal-repost commentary within 15–60 minutes multiplies distribution.",
    algorithm2027Rules: [
      "Write strictly in calm, authoritative brand ('We') voice — never hypey broetry.",
      "Primary workhorse: 6–7 slide 1080×1350 (4:5 portrait) Vector PDF Carousel rotating Templates A–D.",
      "Strict 1-Surface Brand Discipline: 70–80% exact sampled primary hex, 10–15% deep anchor backdrop (#0B1226), 10–15% ONE consistent translucent secondary surface (Deep Indigo Glass) across EVERY pill, badge, action bar, swipe arrow, and CTA.",
      "Zero mixed secondary highlight styles, zero glossy 3D AI clipart, zero multi-button fake-webpage closing slides.",
      "Slide 7 uses ONE unmistakable single-focus CTA pill + clean bottom-left brand lockup; put clean direct links in the plain-text caption (zero raw **bold**).",
      "Always pair with a Founder Personal Repost Commentary prompt to post 15–60 minutes after Company publish.",
    ],
    topicAltitudePrinciple:
      "Slide 1 MUST open on a Category Entry Point (CEP) business bottleneck or verified eye-opening stat — never narrow single-tag micro-jargon. Micro-tactics appear cleanly inside Slides 3–6 as numbered Shifts.",
    topicAltitudeExamples: [
      {
        microTopic: "<Specific narrow niche tactic or compliance requirement>",
        elevatedAngle: "Why most <target niche customers> overlook <named niche bottleneck> — and 4 practical <niche-named> shifts that protect results.",
      },
    ],
    formattingGuards: {
      stripRawBoldMarkdown: true,
      maxBodyChars: 2400,
      idealBodyCharsRange: [700, 1400],
      linksInBodyAllowed: true,
      linkPlacementRule: "Include clean direct destination URL in the Company Page plain-text caption (zero **bold**) + Slide 7 signpost pointing to caption.",
      extraRules: [
        "Slide 1: 12–22 words max. Slide 2: 18–30 words max. Slides 3–6: 25–45 words max. Slide 7: 20–35 words max.",
        "Minimum 80–88px outer safe padding on 1080×1350 canvas; identical circular → swipe button on Slides 1–6.",
        "Every stat must carry a concise single-line source citation.",
      ],
    },
    visualAndVideoRules: {
      primaryAspectRatio: "4:5",
      dimensionsPx: { width: 1080, height: 1350 },
      safeZonesSummary: "1080×1350 (4:5 portrait), minimum 80–88px safe padding on all 4 sides; inset slide counters cleanly inside solid brand panel.",
      winningArchetypes: [
        "Template A — Bold Stat & Shift Deck (Enterprise Vector Editorial)",
        "Template B — Data & Case-Study Split (Oversized Proof Metric + Source)",
        "Template C — Editorial Human Cover + Tactical Step 1–3 Vector Grid",
        "Template D — Executive Diagnostic / Do-vs-Avoid Checklist Sheet",
      ],
      hardAntiPatterns: [
        "Glossy 3D AI clipart or plastic floating icons",
        "All-white default slides or off-brand hex drift",
        "Mixed secondary highlight box styles inside one deck",
        "Multi-button 'fake webpage' closing slides (2+ stacked buttons)",
        "60+ word dense mobile-unreadable copy walls",
      ],
      externalPromptFormula:
        "Use deterministic Vector HTML/CSS + SVG -> PDF for all text slides. Use AI image generation ONLY for text-free Template C editorial cover photography: Create a clean 4:5 (1080x1350) editorial workspace photograph about {{TOPIC}} with uncluttered upper 45% negative space, harmonized with {{BRAND_HEX}} and #0B1226 midnight navy shadows. ZERO text, letters, numbers, watermarks, or glossy 3D clipart.",
      negativeConstraints: [
        "DO NOT ask AI image models to render full multi-paragraph carousel slides.",
        "DO NOT stack 2+ CTA buttons on Slide 7.",
        "DO NOT mix solid black, white, and translucent secondary cards in one deck.",
        "DO NOT include unverified/hallucinated percentages.",
      ],
      qualityGateChecks: [
        "Exact Brand DNA primary hex + 1-Surface consistency across every badge, pill, arrow, and CTA.",
        "Zero typography wrapping defects (single-line pills, single-line CTA, single-line source citations).",
        "Identical bottom-right circular → arrow on Slides 1–6 with 80–88px safe margins clear of LinkedIn chrome.",
        "100% free of glossy 3D AI clipart, unsourced stats, and raw ** markdown in caption.",
        "Single-focus CTA pill on Slide 7 with refined proportional brand lockup.",
      ],
      supportsVectorCarousel: true,
    },
    authorityInterviewQuestions: [
      {
        id: "verified_benchmark",
        label: "What verified benchmark, customer dataset, or internal insight anchors Slide 1?",
        placeholder: "e.g., Share one real client pattern, official policy rule, or verified stat from your industry...",
        whyItMatters: "Anchors Slide 1 with an unmistakable, credible Category Entry Point.",
      },
      {
        id: "operational_shifts",
        label: "What 3–4 concrete operational shifts or workflow steps belong on Slides 3–6?",
        placeholder: "e.g., Step 1: Audit eligibility · Step 2: Prepare proof · Step 3: Verify timeline",
        whyItMatters: "Gives Slides 3–6 non-overlapping, save-worthy tactical utility.",
      },
      {
        id: "destination_offer",
        label: "What single URL, service page, or guide should Slide 7 & the caption point readers to?",
        placeholder: "e.g., Paste the exact page URL on your website for this topic...",
        whyItMatters: "Enforces single-focus CTA discipline on Slide 7.",
      },
    ],
    profileOptimizationFields: [
      "Company Tagline (Clear positioning in <120 chars)",
      "Company About Overview (Problem, Proof, Differentiator, Core Keywords)",
      "Company Cover Banner Brief (1128×191 px safe zone)",
      "Pinned Lead Magnet / Case Study Post Plan",
      "Founder Amplification SOP (15–60 min personal repost loop)",
    ],
    caRubric: {
      weights: { evidence: 24, media: 24, originality: 18, process: 22, author: 12 },
      pcaFormatWeight: 1.1,
      humanWordFloor: 50,
      humanWordSat: 400,
      humanWordHalf: 130,
      turnsSat: 7,
      activeMinFloor: 5,
      activeMinOpt: 25,
      activeMinScale: 6,
      minPublishedWords: 80,
      proofSharingMode: "carousel_footer_qr",
      proofSnippetTemplate:
        "CA {{CA_SCORE}}/100 • Verified Brand Research • {{RECEIPT_URL}}",
    },
  },

  pinterest: {
    key: "pinterest",
    channelSlot: "Pinterest",
    displayName: "Pinterest",
    shortLabel: "Pinterest",
    brandIconKey: "Pinterest",
    directPublishProvider: "pinterest",
    tier: "tier1_deep",
    defaultMediaGate: "visual_mandatory",
    subFormats: [
      {
        id: "static_vertical_poster",
        label: "2:3 Heavy Vertical Poster Pin",
        description: "1000×1500 dark-mode high-CTR poster pin with 4-way keyword lock & 4 rotating archetypes.",
        mediaGate: "visual_mandatory",
        tokenTier: "blueprint",
        aspectRatio: "2:3",
      },
      {
        id: "silent_micro_motion_video",
        label: "9:16 Silent Micro-Motion Video Pin",
        description: "10–15s 1080×1920 sound-off vertical video blueprint with climax thumbnailOffset frame.",
        mediaGate: "video_mandatory",
        tokenTier: "blueprint",
        isVideo: true,
        defaultVideoStyle: "silent_pinterest_motion",
        aspectRatio: "9:16",
      },
    ],
    algorithm2027Summary:
      "Pinterest is a visual future-planning search engine, NOT a chronological feed. Ranking requires 4-way keyword alignment (OCR Headline <=8w, Pin Title <100c, Description 250–450c / hard cap 500c, and 5 keyword-named boards), 100% fresh pixels, high contrast off white feeds, and a strict 7–14 day cooldown per destination URL.",
    algorithm2027Rules: [
      "4-Way Keyword Alignment: exact primary search keyword must appear in (1) OCR Poster Headline (3–8w), (2) Pin Title (<100 chars), (3) Natural Pin Description (250–450 chars; hard API cap 500), and (4) Keyword-named Board.",
      "Rotate 4 Heavy Pinterest-Native Visual Archetypes — NEVER publish sterile pale white SaaS UI cards that disappear into Pinterest's white feed.",
      "Strict 7–14 day destination URL cooldown: never schedule multiple pins to the exact same URL within 7 days.",
      "Live Fact & Pricing Guard: every number, price, and feature badge MUST match the live HTTP 200 destination page verbatim — NEVER invent 'UNLIMITED' or 'White-label' claims.",
      "Micro-Motion Video Pins: 9:16 (1080×1920), 10–15s, 100% sound-off comprehensible, lock thumbnailOffset to the climax reveal frame (~8000–8500ms) never frame 0.",
    ],
    topicAltitudePrinciple:
      "Translate topics into save-worthy visual checklists, concrete prompt packs, original benchmark posters, and future-planning templates people want to pin to a board and revisit later.",
    topicAltitudeExamples: [
      {
        microTopic: "<Specific niche inspection, prep, or care checklist>",
        elevatedAngle: "<NAMED NICHE SUBJECT> 3-STEP CHECKLIST: Avoid <Specific Niche Damage/Delay> (High-Contrast Dark-Mode Reference Poster).",
      },
    ],
    formattingGuards: {
      stripRawBoldMarkdown: true,
      maxBodyChars: 500,
      idealBodyCharsRange: [250, 450],
      linksInBodyAllowed: true,
      linkPlacementRule: "Destination URL attaches natively as the Pin outbound link (respecting 7–14 day URL cooldown).",
      cooldownDaysPerUrl: 7,
      extraRules: [
        "Pin Title strictly <100 characters, primary keyword front-loaded.",
        "Pin Description strictly 250–450 characters (NEVER exceed 500 chars).",
        "Alt text <=125 characters describing the visual naturally.",
        "OCR Poster Headline strictly 3–8 words; total poster copy <=45 words.",
      ],
    },
    visualAndVideoRules: {
      primaryAspectRatio: "2:3",
      dimensionsPx: { width: 1000, height: 1500 },
      safeZonesSummary: "2:3 (1000×1500) or 9:16 (1080×1920); keep 8% outer margins and keep Bottom-Right 14%×20% completely clear of text/logos (Pinterest Visual Search Lens icon).",
      winningArchetypes: [
        "1. Creator Portrait + Giant Impact Typography & Floating 3D Niche Icons (honoring brand subject constraints)",
        "2. Dramatic Giant Sculptural 3D Metaphor Object on deep obsidian canvas",
        "3. Heavy Vibrant Dark-Mode Poster Cheat Sheet / Original Data Study (#070B14/#0B1226 + 01/02/03 stack)",
        "4. Rich High-Craft Dark Output Showcase + Bottom Action Pill",
      ],
      hardAntiPatterns: [
        "Sterile white-background SaaS UI cards",
        "Uncanny airbrushed CGI faces or 'robot touching glowing brain' clichés (triggers 'AI modified' suppression)",
        "150+ word wall-of-text micro-infographics unreadable at 180px mobile width",
        "Hallucinated pricing/feature badges ('UNLIMITED', fake discounts)",
        "Cloned template fatigue (10 identical borders in a row)",
      ],
      externalPromptFormula:
        "Create a high-CTR Heavy Pinterest-Native vertical poster (Aspect Ratio {{ASPECT_RATIO}}, 8% safe margins, clear bottom-right 15% corner). Archetype: {{ARCHETYPE}}. Background: deep matte dark navy/obsidian (#070B14 to #0B1226) with subtle volumetric glow behind focal visual so it pops off Pinterest's white feed. Primary Brand Color: {{BRAND_HEX}}; Accent: {{ACCENT_HEX}}. Render VERBATIM: Top Eyebrow Pill '{{EYEBROW_TEXT}}'; Giant Condensed White Headline '{{HOOK_TEXT}}' (key word in {{ACCENT_HEX}}); Bottom CTA Pill '{{CTA_TEXT}}' + domain watermark '{{DOMAIN_WATERMARK}}'. ZERO white backgrounds, ZERO invented claims/badges, ZERO tiny text.",
      negativeConstraints: [
        "DO NOT use a plain white, beige, or washed-out light background.",
        "DO NOT invent extra words, fake pricing tiers, or badges ('UNLIMITED', 'FREE TRIAL').",
        "DO NOT place any text or logos inside the bottom-right 15% corner.",
        "DO NOT use glowing sci-fi brains, plastic robots, or uncanny CGI faces.",
      ],
      qualityGateChecks: [
        "Mobile 180px Thumbnail Scroll-Stop Test: headline readable in <1.5s and dark palette pops off white feed.",
        "Verbatim Fact & Zero-Hallucination Audit: every number, feature, and URL matches the live destination page.",
        "Brand & Policy Compliance: honors all hard subject/brand rules and avoids AI-slop flags.",
        "Safe-Zone & Cover-Frame Integrity: 8% margins clear, bottom-right Lens zone empty, video thumbnailOffset on climax frame.",
        "Freshness & Cooldown Rotation: 100% fresh pixels, rotated archetype, destination URL clear of 7–14 day cooldown.",
      ],
      supportsVideoBlueprint: true,
    },
    authorityInterviewQuestions: [
      {
        id: "destination_url",
        label: "Which exact live URL on your site does this Pin drive clicks to (and exact verified facts on that page)?",
        placeholder: "e.g., Paste your exact live page URL + any verified numbers, eligibility details, or offers on that page...",
        whyItMatters: "Prevents fabricated claims or badges and enforces 7–14 day URL cooldown hygiene.",
      },
      {
        id: "save_hook",
        label: "What 3 concrete steps, metrics, or checklist items make this Pin worth saving to a board?",
        placeholder: "e.g., 01 First Requirement · 02 Key Milestone · 03 Final Pre-Check",
        whyItMatters: "Save Rate is Pinterest's strongest organic distribution signal.",
      },
      {
        id: "target_board",
        label: "Which keyword-named Pinterest board & search phrase should this Pin rank for?",
        placeholder: "e.g., Board name matching your niche + the exact phrase your audience searches on Pinterest...",
        whyItMatters: "Completes the 4-way OCR + Title + Description + Board SEO lock.",
      },
    ],
    profileOptimizationFields: [
      "Pinterest Profile Display Name (Brand + Core Search Keyword, <65 chars)",
      "Bio (Keyword-rich promise + owned domain, <160 chars)",
      "5 Keyword-Named Core Boards (Exact Names + SEO Board Descriptions)",
      "Visual Feed Contrast Audit (Dark-Mode Pop vs. White Feed)",
      "7–14 Day URL Rotation & Archetype Cadence Schedule",
    ],
    caRubric: {
      weights: { evidence: 22, media: 28, originality: 18, process: 20, author: 12 },
      pcaFormatWeight: 0.9,
      humanWordFloor: 35,
      humanWordSat: 240,
      humanWordHalf: 85,
      turnsSat: 5,
      activeMinFloor: 4,
      activeMinOpt: 18,
      activeMinScale: 5,
      minPublishedWords: 30,
      proofSharingMode: "bio_link_only",
      proofSnippetTemplate: "Verified visual workflow & source data (CA {{CA_SCORE}}/100): {{RECEIPT_URL}}",
    },
  },

  substack: {
    key: "substack",
    channelSlot: "Substack",
    displayName: "Substack",
    shortLabel: "Substack",
    brandIconKey: "Substack",
    directPublishProvider: null,
    tier: "tier1_deep",
    defaultMediaGate: "text_optional_visual",
    subFormats: [
      {
        id: "substack_note_single",
        label: "Substack Note (Link-Free Discovery)",
        description: "Plain-text link-free Note (Short 45–65w / Medium 110–145w / Long Playbook 180–210w), Buffer-safe (zero **bold**).",
        mediaGate: "text_optional_visual",
        tokenTier: "short",
        aspectRatio: "4:5",
      },
      {
        id: "substack_note_batch_10",
        label: "10-Note Weekly Discovery Batch",
        description: "Balanced cadence: 3 Short (45–65w) + 5 Medium (110–145w) + 2 Long Playbooks (180–210w), 100% link-free.",
        mediaGate: "text_optional_visual",
        tokenTier: "blueprint",
        aspectRatio: "4:5",
      },
      {
        id: "substack_newsletter_issue",
        label: "Substack Newsletter Issue (800–1,200w)",
        description: "Full owned email/web issue with the 3-Layer Utility Bridge (Mid-Issue Free Tool + End Resource Box + Calm P.S.).",
        mediaGate: "text_optional_visual",
        tokenTier: "long_editorial",
        aspectRatio: "16:9",
      },
    ],
    algorithm2027Summary:
      "Substack is a two-engine ecosystem: Notes acts as an interest-graph discovery feed (strictly link-free, conversational, zero follow-for-follow pods), while Newsletter Posts build deep owned subscriber trust and convert cleanly via the 3-Layer Utility Bridge.",
    algorithm2027Rules: [
      "STRICT SEPARATION: Notes are 100% link-free in the body (2–5/day spaced 2+ hours apart); Newsletter Posts carry the 3-Layer Utility Bridge.",
      "10-Note Batch Ratio: 3 Short (45–65 words), 5 Medium (110–145 words), 2 Long Playbooks (180–210 words).",
      "Zero raw **bold** Markdown inside Notes (breaks plain-text schedulers like Buffer).",
      "NEVER write 'under 1,000 subscribers, let's connect' follow-for-follow engagement pods.",
      "Newsletter Posts (800–1,200 words in native editor): include (1) Mid-Issue Free Tool/Resource Bridge, (2) End Resource Box, and (3) Calm P.S.",
    ],
    topicAltitudePrinciple:
      "Notes win on crisp contrarian observations, builder lessons, and quoteable mental models; Newsletters win on deep lived case studies that hand readers a practical utility they can run immediately.",
    topicAltitudeExamples: [
      {
        microTopic: "<Specific myth or shortcut inside the brand's niche>",
        elevatedAngle: "Note: Most <target niche audience> think <named niche goal> comes down to <common shortcut>. In real <niche service/work>, <concrete niche discipline> wins every time.",
      },
    ],
    formattingGuards: {
      stripRawBoldMarkdown: true,
      maxBodyChars: 12000,
      idealBodyCharsRange: [450, 7500],
      linksInBodyAllowed: false,
      linkPlacementRule: "Substack Notes: ZERO links in body. Newsletter Posts: 3-Layer Utility Bridge (Mid-Issue Free Tool, End Resource Box, Calm P.S.).",
      extraRules: [
        "Zero follow-for-follow or 'under 1,000 subscribers' pod language.",
        "Zero raw **bold** on Notes for clean Buffer / plain-text pasting.",
      ],
    },
    visualAndVideoRules: {
      primaryAspectRatio: "16:9",
      dimensionsPx: { width: 1456, height: 816 },
      safeZonesSummary: "16:9 (1456×816) editorial header for Newsletter issues; clean 4:5 (1080×1350) quote/chart proof screenshots for Notes.",
      winningArchetypes: [
        "Minimalist Editorial Essay Header (Substack/New Yorker ink & subtle brand accent)",
        "Authentic Builder Screenshot / Benchmark Table Crop",
        "Clean 1-Idea Diagram on Dark or Warm Cream Editorial Canvas",
      ],
      hardAntiPatterns: [
        "Clickbait YouTube thumbnail faces",
        "Loud neon SaaS ad banners inside newsletter headers",
        "Generic AI robot stock headers",
      ],
      externalPromptFormula:
        "Create a minimalist, high-taste editorial illustration for a Substack newsletter header about {{TOPIC}}. Aspect ratio: 16:9 (1456x816). Clean magazine art direction (warm paper or deep charcoal canvas with refined {{BRAND_HEX}} accent), conceptual visual metaphor, generous negative space, ZERO text, ZERO watermarks, ZERO glossy 3D clipart.",
      negativeConstraints: [
        "DO NOT embed text or headlines inside the editorial illustration.",
        "DO NOT create loud promotional ad banners or plastic 3D clipart.",
      ],
      qualityGateChecks: [
        "Notes are 100% link-free with zero raw **bold** markdown and zero pod language.",
        "Note word count hits exact Short (45–65w), Medium (110–145w), or Long (180–210w) bracket.",
        "Newsletter issues include all 3 Utility Bridge layers (Mid-Issue Tool, End Resource Box, Calm P.S.).",
        "Editorial header visual matches calm publication taste with zero garbled text.",
        "Voice reads like a real human founder writing to peers, not a corporate press release.",
      ],
    },
    authorityInterviewQuestions: [
      {
        id: "sharp_thesis",
        label: "What single sharp belief or observation from your real work anchors this Note or Issue?",
        placeholder: "e.g., Share one clear conviction or myth-busting insight from your direct experience...",
        whyItMatters: "Substack's Notes discovery graph rewards unmistakable personal voice and restackable convictions.",
      },
      {
        id: "worked_example",
        label: "What real case, experiment, or behind-the-scenes detail proves your point?",
        placeholder: "e.g., Describe a real situation, client case, or test outcome that backs up your thesis...",
        whyItMatters: "Grounds the essay in concrete evidence and keeps subscribers coming back for substance.",
      },
      {
        id: "utility_bridge",
        label: "For Newsletter issues: which free guide, checklist, or resource on your site belongs in the 3-Layer Utility Bridge?",
        placeholder: "e.g., Paste the exact resource title and URL from your own website...",
        whyItMatters: "Converts owned subscribers cleanly without sounding pushy or salesy.",
      },
    ],
    profileOptimizationFields: [
      "Publication Name & One-Line Value Promise",
      "About Page Manifesto (Who this is for + What subscribers get weekly)",
      "Welcome Email Script (Immediate utility + best 3 links)",
      "Daily Notes Cadence Blueprint (2–3 Notes/day, 2+h spacing)",
      "Cross-Recommendation & Partner Newsletter Targets",
    ],
    caRubric: {
      weights: { evidence: 28, media: 12, originality: 24, process: 24, author: 12 },
      pcaFormatWeight: 1.2,
      humanWordFloor: 60,
      humanWordSat: 650,
      humanWordHalf: 200,
      turnsSat: 8,
      activeMinFloor: 5,
      activeMinOpt: 30,
      activeMinScale: 8,
      minPublishedWords: 45,
      proofSharingMode: "colophon_footer",
      proofSnippetTemplate:
        "Colophon: Researched & verified via Content Authority (CA {{CA_SCORE}}/100) — Proof Receipt: {{RECEIPT_URL}}",
    },
  },

  medium: {
    key: "medium",
    channelSlot: "Medium",
    displayName: "Medium",
    shortLabel: "Medium",
    brandIconKey: "Medium",
    directPublishProvider: null,
    tier: "tier1_deep",
    defaultMediaGate: "text_optional_visual",
    subFormats: [
      {
        id: "publication_editorial_essay",
        label: "Publication-First Editorial Essay (1,500–2,500w)",
        description: "4–7 min narrative essay engineered for >50% Read Ratio, 90/10 Soft-CTA, Tier-1/2 Publication targets, & Medium SEO fields.",
        mediaGate: "text_optional_visual",
        tokenTier: "long_editorial",
        aspectRatio: "16:9",
      },
    ],
    algorithm2027Summary:
      "Medium rewards Read Ratio (>50% on 4–7 min essays), publication acceptance (Boost-nominated Tier-1/Tier-2 publications), and human storytelling — while strictly enforcing its Dec 2026 Partner Program AI-prose/image disclosure policy and rejecting promotional listicles.",
    algorithm2027Rules: [
      "Target 1,500–2,500 words (4–7 min read) structured as a narrative tension arc for >50% Read Ratio.",
      "Elevate micro-SEO topics 1–2 levels into human tension, builder journeys, and industry shifts.",
      "ZERO Markdown tables (Medium strips or breaks Markdown tables — use clean prose, short bullets, or pull quotes).",
      "90/10 Soft-CTA Rule: ZERO external links in the opening 25% of the essay; maximum 2 contextual links placed AFTER the 60% mark + 1 quiet 2-line footer.",
      "Always output: 3 Tier-1 & 3 Tier-2 Publication Targets, Custom Medium SEO Title (<60 chars), Custom Medium SEO Description (<155 chars), 5 Medium Topic Tags, and Paywalled vs. Unpaywalled toolkit guidance.",
      "Dec 2026 AI Disclosure Guard: Flag clearly if any AI-assisted prose/image requires explicit Medium disclosure and never misrepresent unedited AI prose as Partner Program original writing.",
    ],
    topicAltitudePrinciple:
      "Medium editors instantly reject keyword-stuffed 'How to Do X in 2027' SEO guides. Elevate the topic into a candid narrative essay: what broke, what you discovered, and the human/strategic implication for builders.",
    topicAltitudeExamples: [
      {
        microTopic: "<Standard how-to guide topic in the brand's niche>",
        elevatedAngle: "What Actually Goes Wrong During <Named Niche Job/Service> — And the Quiet <Niche-Specific> Change That Protects Results.",
      },
    ],
    formattingGuards: {
      stripRawBoldMarkdown: false,
      maxBodyChars: 18000,
      idealBodyCharsRange: [8500, 14500],
      linksInBodyAllowed: true,
      linkPlacementRule: "90/10 Soft-CTA: Zero links in opening 25%; max 2 contextual links after 60% mark + quiet 2-line footer.",
      banMarkdownTables: true,
      extraRules: [
        "Strictly ZERO Markdown pipe tables (| col | col |).",
        "Include a custom Medium SEO Title (<60 chars) and SEO Description (<155 chars).",
        "Include honest Dec 2026 Medium AI-assistance disclosure note if applicable.",
      ],
    },
    visualAndVideoRules: {
      primaryAspectRatio: "16:9",
      dimensionsPx: { width: 1400, height: 788 },
      safeZonesSummary: "16:9 (1400×788) clean editorial feature image with proper credit/disclosure caption beneath.",
      winningArchetypes: [
        "Documentary / Editorial Photography (calm lighting, story-driven focal subject)",
        "Original Data Chart / Screenshot Proof (high-resolution, annotated cleanly)",
        "Conceptual Magazine Illustration (editorial ink/minimalist metaphor, zero embedded text)",
      ],
      hardAntiPatterns: [
        "Unlabeled AI-generated glossy sci-fi hero images (violates Medium disclosure norms)",
        "Clickbait thumbnail arrows and giant red text overlays",
        "Markdown tables pasted as broken text",
      ],
      externalPromptFormula:
        "Create a refined, magazine-grade editorial feature illustration for a Medium essay titled '{{HOOK_TEXT}}' about {{TOPIC}}. Aspect ratio: 16:9 (1400x788). Calm narrative composition, subtle {{BRAND_HEX}} accent against moody editorial neutrals, zero embedded text, zero logos, zero plastic 3D clipart. (Remember to add a concise image caption & AI disclosure credit on Medium.)",
      negativeConstraints: [
        "DO NOT embed headlines, watermarks, or clickbait arrows in the image.",
        "DO NOT use cliché glowing brains, robots, or stock boardrooms.",
      ],
      qualityGateChecks: [
        "Zero Markdown tables anywhere in the essay body.",
        "90/10 Soft-CTA check: 0 links in first 25%, <=2 contextual links after 60%, quiet 2-line footer.",
        "Read time lands in 4–7 minute sweet spot (~1,500–2,500 words) with narrative opening tension.",
        "Custom Medium SEO Title (<60c), SEO Description (<155c), 5 Topics, and Tier-1/Tier-2 Publications included.",
        "Dec 2026 AI disclosure & paywall guidance verified honestly.",
      ],
    },
    authorityInterviewQuestions: [
      {
        id: "opening_story",
        label: "What specific moment, failure, or discovery opens this essay's first 2 paragraphs?",
        placeholder: "e.g., Describe a vivid turning point, unexpected client challenge, or real lesson that opens the story...",
        whyItMatters: "A lived narrative opening drives Medium's >50% Read Ratio and Boost eligibility.",
      },
      {
        id: "evidence_core",
        label: "What original numbers, observations, or real comparisons anchor the middle of the essay?",
        placeholder: "e.g., Share real before-and-after results, timelines, or side-by-side comparisons from your practice...",
        whyItMatters: "Separates Boost-worthy essays from generic summaries.",
      },
      {
        id: "soft_cta_bridge",
        label: "Which 1–2 genuinely helpful resources on your site should appear after the 60% mark (90/10 rule)?",
        placeholder: "e.g., Link to a practical guide, calculator, or free consultation checklist on your site...",
        whyItMatters: "Protects publication acceptance while still routing warm readers back to your site.",
      },
    ],
    profileOptimizationFields: [
      "Medium Bio (Credibility + 1 crisp niche link, <160 chars)",
      "About Page Narrative + Pinned Best Stories",
      "Tier-1 & Tier-2 Publication Submission Target List (6 Publications)",
      "Paywalled Essay vs. Unpaywalled Toolkit Strategy",
      "Canonical URL & Cross-Posting Hygiene Rules",
    ],
    caRubric: {
      weights: { evidence: 30, media: 14, originality: 22, process: 22, author: 12 },
      pcaFormatWeight: 1.2,
      humanWordFloor: 120,
      humanWordSat: 1200,
      humanWordHalf: 350,
      turnsSat: 10,
      activeMinFloor: 10,
      activeMinOpt: 45,
      activeMinScale: 12,
      minPublishedWords: 600,
      proofSharingMode: "colophon_footer",
      proofSnippetTemplate:
        "Verification note: Research trail & effort receipt (CA {{CA_SCORE}}/100) — {{RECEIPT_URL}}",
    },
  },
};
