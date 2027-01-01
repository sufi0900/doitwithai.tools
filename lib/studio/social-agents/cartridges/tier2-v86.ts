/**
 * Tier-2 Video-First & V8.6-Grounded Platform Cartridges (9 Modular Drop-In Specs)
 * File: lib/studio/social-agents/cartridges/tier2-v86.ts
 *
 * Encodes complete 2027 Dual-Mode AI Video Production Blueprints (Mode 1: Story Hook +
 * Documentary Freeze-Frame Bridge; Mode 2: Apple/Linear Dark-Glass 3D UI Walkthrough)
 * + V8.6 CA Rubric calibrations for:
 *  6. YouTube (Shorts 9:16 + Long-Form 16:9)
 *  7. TikTok (9:16 Vertical Video)
 *  8. Instagram (Reels 9:16 + Feed Carousel 4:5)
 *  9. X (Twitter)
 * 10. Threads
 * 11. Facebook Page
 * 12. Reddit
 * 13. Quora
 * 14. Bluesky
 */

import type { PlatformStrategyCartridge } from "./types";

export const VIDEO_BLUEPRINT_SHARED_ANTI_PATTERNS = [
  "Reversed or impossible laptop/monitor screen geometry (screen facing camera while character sits behind it).",
  "Inverted physics (pages flying OUT of screen when publishing IN; moving empty chairs; eyes closed while walking).",
  "Generic abstract 3D filler (floating crystals, glowing orbs, neon sci-fi brains disconnected from spoken workflow).",
  "Long static holds (>5s AI clip or frozen screenshots) and jerky <0.8s snap-zooms.",
  "Dead-air openings (>0.25s silence at 0:00), mid-video logo splashes, or premature thumbs-up conclusion gestures during hooks.",
];

export const VIDEO_BLUEPRINT_SHARED_QUALITY_GATES = [
  "0.00–0.20s starts with immediate visual motion + audio (zero dead air, zero empty dark voids).",
  "Every AI-generated clip is capped at 3–5s (3D UI walkthroughs use continuous C2 quintic camera paths, never frozen screenshots).",
  "Every laptop/monitor faces the subject naturally and all motion direction matches physical logic.",
  "Zero embedded/garbled AI text in raw video clips; captions & badges sit cleanly inside platform safe zones.",
  "Cover thumbnail / 0–3s hook / Title / Pinned Comment form one coherent promise-to-payoff contract.",
];

export const TIER2_V86_CARTRIDGES: Record<
  "youtube" | "tiktok" | "instagram" | "x" | "threads" | "facebook" | "reddit" | "quora" | "bluesky",
  PlatformStrategyCartridge
> = {
  youtube: {
    key: "youtube",
    channelSlot: "YouTube",
    displayName: "YouTube & Shorts",
    shortLabel: "YouTube",
    brandIconKey: "YouTube",
    directPublishProvider: "youtube",
    tier: "tier2_v86",
    defaultMediaGate: "video_mandatory",
    subFormats: [
      {
        id: "youtube_short_story",
        label: "YouTube Short — Story Hook + Freeze Bridge (9:16)",
        description: "35–58s vertical video blueprint: aggressive 0–3s motion hook, 1.3s freeze-frame curiosity bridge, 2–4s scenes.",
        mediaGate: "video_mandatory",
        tokenTier: "blueprint",
        isVideo: true,
        defaultVideoStyle: "story_hook_freeze_bridge",
        aspectRatio: "9:16",
      },
      {
        id: "youtube_short_3d_ui",
        label: "YouTube Short — Dark-Glass 3D UI Walkthrough (9:16)",
        description: "35–58s SaaS/product film: obsidian dark-glass C2 quintic camera paths, 1 idea/scene, logo strictly on final CTA.",
        mediaGate: "video_mandatory",
        tokenTier: "blueprint",
        isVideo: true,
        defaultVideoStyle: "dark_glass_3d_ui_walkthrough",
        aspectRatio: "9:16",
      },
      {
        id: "youtube_longform",
        label: "YouTube Long-Form Tutorial / Case Study (16:9)",
        description: "6–14 min horizontal chaptered blueprint with 60–90s chapter resets, 3 A/B titles, thumbnail prompt & timestamps.",
        mediaGate: "video_mandatory",
        tokenTier: "long_editorial",
        isVideo: true,
        defaultVideoStyle: "dark_glass_3d_ui_walkthrough",
        aspectRatio: "16:9",
      },
    ],
    algorithm2027Summary:
      "YouTube optimizes for CTR × Average Percentage Viewed (APV). Shorts demand zero dead air at 0.0s, visual pattern interrupts every 2.0–4.0s, and seamless payoff loops; Long-Form demands chapter shifts every 60–90s and 0–3s thumbnail-to-hook alignment.",
    algorithm2027Rules: [
      "Shorts: 9:16 (1080×1920), 35–58s (<60s hard cap for Shorts feed), visual beat every 2.0–4.0s, dead air <=0.25s.",
      "Long-Form: 16:9 (1920×1080 / 4K), 6–14 min, macro chapter shift every 60–90s, micro visual change every 5–8s.",
      "Lock every generative AI clip to 3–5 seconds with explicit 1-2-3 chronological beats and 3-Anchor Consistency Bible.",
      "Front-load primary search keyword in first 45 chars of Title and first 120 chars of Description; include exact spoken entities.",
      "Never put a standalone brand logo splash mid-video — reserve logo reveal strictly for the final CTA.",
    ],
    topicAltitudePrinciple:
      "Frame every video around a high-stakes curiosity gap or live visual proof demonstration (e.g., watching a real workflow succeed or collapse) rather than a dry lecture.",
    topicAltitudeExamples: [
      {
        microTopic: "<Specific recurring mistake, material hazard, or process failure in the brand's niche>",
        elevatedAngle: "Why <Specific Niche Problem/Failure> Happens During <Named Niche Task> (Watching <Risky DIY/Shortcut Method> Fail vs. <Proven Specialist Method>).",
      },
    ],
    formattingGuards: {
      stripRawBoldMarkdown: true,
      maxBodyChars: 4800,
      idealBodyCharsRange: [450, 1800],
      linksInBodyAllowed: true,
      linkPlacementRule: "Primary destination URL in top 2 lines of YouTube Description + matching Pinned Comment with binary engagement question.",
      extraRules: [
        "Title <65 chars (primary keyword in first 45 chars); provide 3 A/B testable titles.",
        "Shorts tags: 3–5 precision hashtags (zero #fyp/#viral). Long-form: 8–12 semantic keyword tags.",
      ],
    },
    visualAndVideoRules: {
      primaryAspectRatio: "9:16",
      dimensionsPx: { width: 1080, height: 1920 },
      safeZonesSummary: "Shorts 9:16: Top 140px, Bottom 360px, Right 140px, Left 60px (captions y:1360–1510px). Long-Form 16:9: Bottom 15% (y>920px) & bottom-right watermark clear.",
      winningArchetypes: [
        "Mode 1 — Stylized 3D / Character Cold-Open Hook + 1.3s Documentary Freeze-Frame Bridge + Rapid Breakdown",
        "Mode 2 — Apple/Linear-Grade Dark-Glass 3D UI Walkthrough (C2 quintic dolly-in from 100% uncropped frame 1)",
        "Mode 3 — High-Contrast Thumbnail Pair (max 3 elements + 2–4 power words echoing 0–3s visual)",
      ],
      hardAntiPatterns: VIDEO_BLUEPRINT_SHARED_ANTI_PATTERNS,
      externalPromptFormula:
        "Compile Scene-by-Scene JSON Storyboard + Master 'Send to AI Video Generator' Markdown Brief for Veo, Sora, Kling, Runway, HeyGen, InVideo AI, or CapCut. Prepend verbatim Global Consistency Bible to every 3–5s scene prompt; generate AI clips text-free and overlay crisp vector captions in safe zone.",
      negativeConstraints: [
        "NO embedded/garbled text inside AI video frames.",
        "NO reversed laptop screens, extra fingers, or floating abstract crystals.",
        "NO static frozen screenshots or mid-video logo splashes.",
      ],
      qualityGateChecks: VIDEO_BLUEPRINT_SHARED_QUALITY_GATES,
      supportsVideoBlueprint: true,
    },
    authorityInterviewQuestions: [
      {
        id: "hook_visual",
        label: "What unmistakable visual moment happens in seconds 0–3 to stop the scroll?",
        placeholder: "e.g., Show the exact mistake, rejection letter, or before/after contrast in the first 3 seconds...",
        whyItMatters: "Hooks viewers visually by 0.1s and directly anchors the Thumbnail + Title promise.",
      },
      {
        id: "real_demo",
        label: "Which exact real screen, walkthrough, metric, or step will viewers see proven on screen?",
        placeholder: "e.g., Walk through the exact checklist, portal screen, or real comparison viewers need to see...",
        whyItMatters: "Eliminates generic filler and grounds every scene in concrete proof.",
      },
      {
        id: "pinned_debate",
        label: "What binary question + website link should we pin in the comments within 60 seconds?",
        placeholder: "e.g., Ask a clear either/or question for your audience + add your website guide URL...",
        whyItMatters: "Drives comment velocity while the video plays or loops.",
      },
    ],
    profileOptimizationFields: [
      "Channel Handle, Banner & Value Proposition",
      "Trailer / Featured Video Script (45s Proof-First)",
      "3 Core Content Pillars & Playlist Architecture",
      "Consistent Visual Thumbnail System & Color Lock",
      "Pinned Comment & Description Conversion Template",
    ],
    caRubric: {
      weights: { evidence: 24, media: 28, originality: 18, process: 18, author: 12 },
      pcaFormatWeight: 1.2,
      humanWordFloor: 50,
      humanWordSat: 450,
      humanWordHalf: 140,
      turnsSat: 6,
      activeMinFloor: 8,
      activeMinOpt: 40,
      activeMinScale: 10,
      minPublishedWords: 60,
      proofSharingMode: "description_link",
      proofSnippetTemplate: "Verified research & production receipt (CA {{CA_SCORE}}/100): {{RECEIPT_URL}}",
    },
  },

  tiktok: {
    key: "tiktok",
    channelSlot: "TikTok",
    displayName: "TikTok",
    shortLabel: "TikTok",
    brandIconKey: "TikTok",
    directPublishProvider: "tiktok",
    tier: "tier2_v86",
    defaultMediaGate: "video_mandatory",
    subFormats: [
      {
        id: "tiktok_story_hook",
        label: "TikTok Story + Freeze-Frame Bridge (9:16)",
        description: "35–55s fast-paced story reel with 0–3s physical/visual hook, Foley SFX, kinetic captions & freeze bridge.",
        mediaGate: "video_mandatory",
        tokenTier: "blueprint",
        isVideo: true,
        defaultVideoStyle: "story_hook_freeze_bridge",
        aspectRatio: "9:16",
      },
      {
        id: "tiktok_3d_ui_demo",
        label: "TikTok 3D UI Product Film (9:16)",
        description: "30–48s dark-glass UI walkthrough with continuous quintic camera motion and zero static holds.",
        mediaGate: "video_mandatory",
        tokenTier: "blueprint",
        isVideo: true,
        defaultVideoStyle: "dark_glass_3d_ui_walkthrough",
        aspectRatio: "9:16",
      },
    ],
    algorithm2027Summary:
      "TikTok ranks on 3-second hold rate, completion rate, rewatches, and shares. Visual beats must shift every 2.0–4.5s (never >5s static), audio must start at 0.0–0.15s with zero dead air, and captions must sit strictly clear of right-side icons and bottom drawer chrome.",
    algorithm2027Rules: [
      "9:16 (1080×1920, 30fps), ideal 30–55s (sweet spot 38–48s; deep storytelling up to 80s).",
      "Visual pattern interrupt every 2.0–4.5s — keep the final 15 seconds just as fast-paced as the opening!",
      "Safe zones: Top 150px, Bottom 380px, Right 140px, Left 60px; center kinetic captions at y:1360–1510px.",
      "Precision hashtags only: 3–5 niche/intent tags (NEVER #fyp / #viral spam).",
      "Lead caption with 1 curiosity hook sentence above '...more' + binary debate question in Pinned Comment.",
    ],
    topicAltitudePrinciple:
      "Turn abstract industry lessons into visceral, punchy 3-second conflict scenes viewers recognize immediately before seeing the solution.",
    topicAltitudeExamples: [
      {
        microTopic: "<Specific costly beginner/DIY mistake in the brand's exact niche>",
        elevatedAngle: "Before You Try <Specific Niche DIY/Action>, Run This 60-Second <Named Niche Check> to Prevent <Concrete Niche Damage/Loss>.",
      },
    ],
    formattingGuards: {
      stripRawBoldMarkdown: true,
      maxBodyChars: 2100,
      idealBodyCharsRange: [150, 480],
      linksInBodyAllowed: false,
      linkPlacementRule: "Plain domain callout in final caption line & bio link (TikTok captions are non-clickable).",
      extraRules: [
        "3–5 scoped hashtags max; zero #fyp/#viral/#trending filler.",
        "Zero dead-air pauses >0.25s in voiceover script.",
      ],
    },
    visualAndVideoRules: {
      primaryAspectRatio: "9:16",
      dimensionsPx: { width: 1080, height: 1920 },
      safeZonesSummary: "9:16 (1080×1920): Top 150px, Bottom 380px, Right 140px, Left 60px; keep profile grid cover centered inside 1:1 (y:420–1500px).",
      winningArchetypes: [
        "Mode 1 — Cold-Open Visual Comedy/Conflict Hook + Documentary Freeze-Frame Bridge",
        "Mode 2 — Dark-Glass 3D UI Walkthrough with Tactile Foley SFX (No Muddy Music)",
      ],
      hardAntiPatterns: VIDEO_BLUEPRINT_SHARED_ANTI_PATTERNS,
      externalPromptFormula:
        "Compile 3–5s Scene-by-Scene Storyboard & Master Markdown AI Video Brief ready for Sora, Veo, Kling, Runway, or CapCut with Global Consistency Bible locked across every shot.",
      negativeConstraints: [
        "NO embedded garbled AI text.",
        "NO reversed laptop screens or thumbs-up mid-hook.",
        "NO static holds >4.5s, especially in the final 15 seconds.",
      ],
      qualityGateChecks: VIDEO_BLUEPRINT_SHARED_QUALITY_GATES,
      supportsVideoBlueprint: true,
    },
    authorityInterviewQuestions: [
      {
        id: "conflict_hook",
        label: "What common mistake or visual shock kicks off seconds 0–3?",
        placeholder: "e.g., Name the #1 costly mistake your audience makes before they realize it...",
        whyItMatters: "3-second hold rate determines whether TikTok pushes beyond the initial test pool.",
      },
      {
        id: "proof_beat",
        label: "What concrete proof or quick demo happens between seconds 10–35?",
        placeholder: "e.g., Show the exact 3-step checklist, real example, or side-by-side comparison...",
        whyItMatters: "Earns saves, shares, and stronger visual credibility.",
      },
      {
        id: "loop_payoff",
        label: "What crisp final takeaway or binary comment question closes the loop?",
        placeholder: "e.g., Ask which option or challenge your viewers are facing right now...",
        whyItMatters: "Sustains watch time past 100% via rewatches and comment replies.",
      },
    ],
    profileOptimizationFields: [
      "TikTok Bio (3 crisp lines: Who / Proof / Single Bio Link)",
      "3 Pinned Flagship Videos (Problem / Proof / Product Tour)",
      "Consistent Character or Dark-Glass Visual Identity Bible",
      "TikTok Search SEO Keyword Matrix (Caption + On-Screen Text)",
    ],
    caRubric: {
      weights: { evidence: 22, media: 30, originality: 20, process: 18, author: 10 },
      pcaFormatWeight: 1.0,
      humanWordFloor: 35,
      humanWordSat: 300,
      humanWordHalf: 100,
      turnsSat: 5,
      activeMinFloor: 5,
      activeMinOpt: 25,
      activeMinScale: 6,
      minPublishedWords: 40,
      proofSharingMode: "pinned_comment",
      proofSnippetTemplate: "Verified proof & effort receipt (CA {{CA_SCORE}}/100): {{RECEIPT_URL}}",
    },
  },

  instagram: {
    key: "instagram",
    channelSlot: "Instagram",
    displayName: "Instagram",
    shortLabel: "Instagram",
    brandIconKey: "Instagram",
    directPublishProvider: "instagram",
    tier: "tier2_v86",
    defaultMediaGate: "visual_mandatory",
    subFormats: [
      {
        id: "instagram_carousel_feed",
        label: "4:5 Visual Carousel / Feed Post",
        description: "1080×1350 visual/carousel blueprint + DM-share caption & alt-text (requires uploaded visual to publish).",
        mediaGate: "visual_mandatory",
        tokenTier: "blueprint",
        aspectRatio: "4:5",
      },
      {
        id: "instagram_reel",
        label: "Instagram Reel (9:16 Video Blueprint)",
        description: "25–55s vertical video blueprint with center 4:5 grid-safe framing (requires uploaded MP4 to publish).",
        mediaGate: "video_mandatory",
        tokenTier: "blueprint",
        isVideo: true,
        defaultVideoStyle: "dark_glass_3d_ui_walkthrough",
        aspectRatio: "9:16",
      },
    ],
    algorithm2027Summary:
      "Instagram ranks heavily on DM Sends per Reach, Saves, and Watch Time. 4:5 Portrait Carousels dominate saves; Reels demand 0.0s motion hooks and center 4:5 feed-grid crop alignment.",
    algorithm2027Rules: [
      "Every post requires a visual (Feed/Carousel) or video (Reel) — never publish caption-only.",
      "Feed/Carousel: 4:5 portrait (1080×1350) maximizes mobile screen height; end with a DM-shareable summary slide.",
      "Reels: 9:16 (1080×1920), 25–55s, keep focal text & subject inside center 4:5 (1080×1350) for profile grid.",
      "Safe zones (Reels): Top 160px, Bottom 400px, Right 130px, Left 60px.",
      "3–5 hyper-relevant hashtags + descriptive SEO alt-text.",
    ],
    topicAltitudePrinciple:
      "Design every Instagram asset so someone immediately taps Send to a teammate or hits Save as a pocket visual reference.",
    topicAltitudeExamples: [
      {
        microTopic: "<Specific audience checklist or care routine from the brand's niche>",
        elevatedAngle: "Save This 5-Slide <Named Niche Subject> Cheat Sheet Before You <Concrete Niche Decision/Action>.",
      },
    ],
    formattingGuards: {
      stripRawBoldMarkdown: true,
      maxBodyChars: 2150,
      idealBodyCharsRange: [250, 900],
      linksInBodyAllowed: false,
      linkPlacementRule: "Instagram captions do not hyperlink — direct readers to Bio Link or clean domain text.",
      extraRules: ["3–5 scoped hashtags; include alt-text <=150 chars and DM-share prompt."],
    },
    visualAndVideoRules: {
      primaryAspectRatio: "4:5",
      dimensionsPx: { width: 1080, height: 1350 },
      safeZonesSummary: "Feed: 4:5 (1080×1350) with 80px safe margins. Reels: 9:16 (1080×1920), Top 160px / Bottom 400px / Right 130px clear, grid preview center 4:5.",
      winningArchetypes: [
        "High-Contrast 4:5 Dark-Glass Swipeable Carousel (5–8 slides)",
        "Reels Mode 1 Story Hook or Mode 2 3D UI Walkthrough",
        "Single Visual Benchmark Card Worth Sending in DMs",
      ],
      hardAntiPatterns: [
        "Low-contrast pale UI screenshots",
        "Text clipped by bottom caption drawer or profile grid crop",
        "Generic 30-hashtag spam blocks",
      ],
      externalPromptFormula:
        "Create a crisp, save-worthy 4:5 (1080x1350) Instagram editorial visual about {{TOPIC}} using Brand DNA {{BRAND_HEX}} on deep dark slate (#0B1226), generous 80px safe margins, clean bold focal hierarchy, ZERO tiny text walls and ZERO plastic 3D clipart.",
      negativeConstraints: [
        "NO text clipped outside center 4:5 crop.",
        "NO garbled AI typography or cluttered multi-paragraph slides.",
      ],
      qualityGateChecks: [
        "Visual/Reel fits exact 4:5 or 9:16 safe zones with center grid alignment.",
        "First slide or 0–3s hook earns a stop-scroll without clickbait.",
        "Caption leads with a crisp 1-line hook above '...more' + DM-share CTA.",
        "Alt-text & 3–5 precision hashtags present (zero spam tags).",
        "Brand DNA hex & typography consistency locked.",
      ],
      supportsVideoBlueprint: true,
    },
    authorityInterviewQuestions: [
      {
        id: "dm_share_trigger",
        label: "Why would someone in your audience DM this post to a friend or colleague right now?",
        placeholder: "e.g., It summarizes the exact 4 checks they need to avoid a common setback in 10 seconds...",
        whyItMatters: "DM Sends per Reach is Instagram's #1 non-follower distribution signal.",
      },
      {
        id: "visual_proof",
        label: "What real visual, chart, or demo moment anchors Slide 1 / Frame 1?",
        placeholder: "e.g., Before/after comparison, official checklist breakdown, or real client visual...",
        whyItMatters: "Stops the thumb-scroll and proves real-world expertise.",
      },
      {
        id: "bio_bridge",
        label: "What clean callout points readers to your bio link or free resource?",
        placeholder: "e.g., Mention the free guide, checklist, or booking link in your bio...",
        whyItMatters: "Converts saves into warm website traffic cleanly.",
      },
    ],
    profileOptimizationFields: [
      "Instagram Name Field (Keyword-searchable, <30 chars)",
      "Bio (3 crisp lines: Authority Proof / Value / Link CTA)",
      "3 Pinned Grid Posts + Story Highlight Covers",
      "Consistent 4:5 Grid Aesthetic & Dark-Glass Palette Lock",
    ],
    caRubric: {
      weights: { evidence: 22, media: 28, originality: 20, process: 18, author: 12 },
      pcaFormatWeight: 1.0,
      humanWordFloor: 35,
      humanWordSat: 260,
      humanWordHalf: 90,
      turnsSat: 5,
      activeMinFloor: 4,
      activeMinOpt: 20,
      activeMinScale: 5,
      minPublishedWords: 30,
      proofSharingMode: "bio_link_only",
      proofSnippetTemplate: "Verified work receipt (CA {{CA_SCORE}}/100): {{RECEIPT_URL}}",
    },
  },

  x: {
    key: "x",
    channelSlot: "X",
    displayName: "X (Twitter)",
    shortLabel: "X",
    brandIconKey: "X",
    directPublishProvider: null,
    tier: "tier2_v86",
    defaultMediaGate: "text_optional_visual",
    subFormats: [
      {
        id: "x_thread",
        label: "5–8 Post Authority Thread",
        description: "Punchy <=280c posts, zero external links in Tweet 1, link + CA receipt in final self-reply.",
        mediaGate: "text_optional_visual",
        tokenTier: "short",
        aspectRatio: "16:9",
      },
      {
        id: "x_single_hot_take",
        label: "Single Post + Proof Visual",
        description: "Sharp contrarian observation + 16:9 data screenshot or visual prompt.",
        mediaGate: "text_optional_visual",
        tokenTier: "short",
        aspectRatio: "16:9",
      },
    ],
    algorithm2027Summary:
      "X heavily weights Replies, Bookmarks, and Dwell Time while throttling external links in Tweet 1. High-signal builder teardowns with concrete metrics and 1 clean proof screenshot outperform generic thread templates.",
    algorithm2027Rules: [
      "Every post in a standard thread must stay strictly <=280 characters.",
      "ZERO external links in Tweet 1 — place your destination URL and CA Receipt inside the final self-reply.",
      "Zero hashtag stuffing (0–1 organic tags max); zero '🧵 A thread 👇' cliché filler.",
      "Lead with concrete stakes, numbers, or a candid build-in-public discovery.",
    ],
    topicAltitudePrinciple:
      "Compress lessons into sharp, bookmarkable insights with zero throat-clearing — every sentence should earn the next line.",
    topicAltitudeExamples: [
      {
        microTopic: "<Comparing two real methods, materials, or options in the brand's niche>",
        elevatedAngle: "<Named Niche Option A> vs. <Named Niche Option B> in real <niche> scenarios — why most people pick the wrong one first:",
      },
    ],
    formattingGuards: {
      stripRawBoldMarkdown: true,
      maxBodyChars: 280,
      idealBodyCharsRange: [140, 275],
      linksInBodyAllowed: false,
      linkPlacementRule: "Zero links in Tweet 1. Put destination link + CA Receipt in final self-reply.",
      extraRules: ["Zero raw **bold**, zero hashtag clutter, <=280 chars per tweet."],
    },
    visualAndVideoRules: {
      primaryAspectRatio: "16:9",
      dimensionsPx: { width: 1600, height: 900 },
      safeZonesSummary: "16:9 (1600×900) clean dark-mode screenshot, chart, or architecture diagram.",
      winningArchetypes: [
        "Annotated Product / Terminal / Analytics Screenshot",
        "16:9 High-Contrast Benchmark Chart",
        "Minimalist 1-Framework Visual Card",
      ],
      hardAntiPatterns: ["Thread cliché covers", "Stock photography", "Tiny unreadable desktop full-screen captures"],
      externalPromptFormula:
        "Create a sharp 16:9 (1600x900) dark-mode minimalist editorial data/concept visual for X about {{TOPIC}} using {{BRAND_HEX}} on #090E1C obsidian canvas, crisp clean composition, ZERO garbled text, ZERO glossy 3D clipart.",
      negativeConstraints: ["NO watermarks, NO stock clichés, NO garbled embedded text."],
      qualityGateChecks: [
        "Every tweet <=280 characters with zero raw **bold**.",
        "Tweet 1 contains zero external links and zero cliché thread emojis.",
        "Final self-reply carries destination link + CA receipt cleanly.",
        "At least 1 concrete metric, failure, or mechanism included.",
        "Visual is 16:9 high-contrast and readable on mobile.",
      ],
    },
    authorityInterviewQuestions: [
      {
        id: "sharp_claim",
        label: "What single sharp claim or real observation starts Tweet 1?",
        placeholder: "e.g., State one concrete, counter-intuitive insight or verified fact from your work...",
        whyItMatters: "Hooks readers in <1 second and triggers bookmarks.",
      },
      {
        id: "real_mechanism",
        label: "What exact workflow, mistake, or trade-off proves it in Tweets 2–5?",
        placeholder: "e.g., List the 2–3 exact causes or steps most people overlook...",
        whyItMatters: "Delivers genuine information gain instead of recycled thread filler.",
      },
      {
        id: "reply_link",
        label: "What link or resource on your site goes into the final self-reply?",
        placeholder: "e.g., Paste the exact guide, service, or resource URL on your website...",
        whyItMatters: "Captures clicks without throttling Tweet 1 reach.",
      },
    ],
    profileOptimizationFields: [
      "X Bio (Proof + What you build + 1 clean link, <160 chars)",
      "Pinned Flagship Thread / Benchmark Post",
      "Header Banner Brief (1500×500 px)",
      "Daily Reply-Guy Authority Strategy (10 thoughtful peer replies)",
    ],
    caRubric: {
      weights: { evidence: 26, media: 14, originality: 24, process: 24, author: 12 },
      pcaFormatWeight: 1.0,
      humanWordFloor: 35,
      humanWordSat: 240,
      humanWordHalf: 85,
      turnsSat: 5,
      activeMinFloor: 3,
      activeMinOpt: 15,
      activeMinScale: 4,
      minPublishedWords: 35,
      proofSharingMode: "first_comment",
      proofSnippetTemplate: "Full proof trail & verified effort receipt (CA {{CA_SCORE}}/100): {{RECEIPT_URL}}",
    },
  },

  threads: {
    key: "threads",
    channelSlot: "Threads",
    displayName: "Threads",
    shortLabel: "Threads",
    brandIconKey: "Threads",
    directPublishProvider: "threads",
    tier: "tier2_v86",
    defaultMediaGate: "text_optional_visual",
    subFormats: [
      {
        id: "threads_conversation",
        label: "Conversational Thread + 90s Self-Reply",
        description: "<=500c peer opener with 1 native Topic Tag + follow-up reply.",
        mediaGate: "text_optional_visual",
        tokenTier: "short",
        aspectRatio: "4:5",
      },
    ],
    algorithm2027Summary:
      "Threads rewards authentic peer-to-peer conversation, fast early reply velocity (90-second self-reply continuation), and single native Topic Tags over corporate polish or hashtag walls.",
    algorithm2027Rules: [
      "Strict 500-character limit per post.",
      "Use ONE native Topic Tag (no traditional #hashtag stacks).",
      "Pair with a 90-second self-reply continuation carrying deeper detail or a soft link.",
      "Write like a real person talking to peers — zero stiff press-release copy.",
    ],
    topicAltitudePrinciple:
      "Lead with an honest, relatable builder question or crisp contrarian take that invites immediate replies.",
    topicAltitudeExamples: [
      {
        microTopic: "<Specific real debate or trade-off in the brand's niche>",
        elevatedAngle: "Honest question for anyone dealing with <specific niche challenge> right now: what is one <niche-named> myth you wish someone warned you about earlier?",
      },
    ],
    formattingGuards: {
      stripRawBoldMarkdown: true,
      maxBodyChars: 500,
      idealBodyCharsRange: [180, 460],
      linksInBodyAllowed: false,
      linkPlacementRule: "Keep opener link-free; place optional destination link in 90s self-reply.",
      extraRules: ["1 Topic Tag only, zero #hashtag spam, <=500 chars."],
    },
    visualAndVideoRules: {
      primaryAspectRatio: "4:5",
      dimensionsPx: { width: 1080, height: 1350 },
      safeZonesSummary: "4:5 (1080×1350) clean casual proof screenshot or minimalist visual card.",
      winningArchetypes: ["Raw Authentic Product/Metric Screenshot", "Minimalist 1-Line Quote / Chart Visual"],
      hardAntiPatterns: ["Over-designed corporate ad banners", "Stock photography"],
      externalPromptFormula:
        "Create a clean, authentic 4:5 (1080x1350) editorial visual for Threads about {{TOPIC}} with {{BRAND_HEX}} subtle accents, natural candid framing, ZERO embedded text and ZERO corporate stock look.",
      negativeConstraints: ["NO corporate ad banners, NO garbled text."],
      qualityGateChecks: [
        "Main post <=500 characters with zero raw **bold**.",
        "Single Topic Tag chosen cleanly (no hashtag stack).",
        "90s self-reply continuation adds real nuance or link.",
        "Conversational peer tone (not stiff ad copy).",
        "Optional 4:5 proof visual ready if attached.",
      ],
    },
    authorityInterviewQuestions: [
      {
        id: "conversation_spark",
        label: "What candid lesson or peer question kicks off the conversation?",
        placeholder: "e.g., Share one honest lesson or question that invites real replies from your audience...",
        whyItMatters: "Threads prioritizes authentic reply chains.",
      },
      {
        id: "proof_detail",
        label: "What concrete detail goes into your 90-second self-reply?",
        placeholder: "e.g., Add the exact step, tip, or real detail that deepens the first post...",
        whyItMatters: "Triggers immediate reply velocity and depth.",
      },
      {
        id: "topic_tag",
        label: "Which single Topic Tag fits your niche audience best?",
        placeholder: "e.g., Enter one concise topic tag matching your industry...",
        whyItMatters: "Routes the post into the right Threads interest graph.",
      },
    ],
    profileOptimizationFields: [
      "Threads Bio (Human voice + 1 domain link)",
      "Core Conversational Pillars (3 repeatable angles)",
      "Daily Reply & 90s Self-Reply Cadence",
    ],
    caRubric: {
      weights: { evidence: 22, media: 14, originality: 26, process: 24, author: 14 },
      pcaFormatWeight: 0.7,
      humanWordFloor: 35,
      humanWordSat: 200,
      humanWordHalf: 75,
      turnsSat: 4,
      activeMinFloor: 3,
      activeMinOpt: 12,
      activeMinScale: 4,
      minPublishedWords: 30,
      proofSharingMode: "first_comment",
      proofSnippetTemplate: "Verified effort receipt (CA {{CA_SCORE}}/100): {{RECEIPT_URL}}",
    },
  },

  facebook: {
    key: "facebook",
    channelSlot: "Facebook",
    displayName: "Facebook Page",
    shortLabel: "Facebook",
    brandIconKey: "Facebook",
    directPublishProvider: "facebook",
    tier: "tier2_v86",
    defaultMediaGate: "text_optional_visual",
    subFormats: [
      {
        id: "facebook_story_post",
        label: "Community Insight Post + First-Comment Link",
        description: "Readable story/lesson post + 4:5/1:1 visual prompt + first-comment link.",
        mediaGate: "text_optional_visual",
        tokenTier: "short",
        aspectRatio: "4:5",
      },
    ],
    algorithm2027Summary:
      "Facebook Pages rely on meaningful comments, shares, and native visual dwell time; putting external links in the first comment avoids heavy outbound-link reach dampening.",
    algorithm2027Rules: [
      "Lead with a relatable story, client win, or practical checklist — avoid link-preview drops in the body.",
      "Place the destination link & CA proof receipt cleanly in the First Comment.",
      "Pair with a bold 4:5 or 1:1 visual card or authentic screenshot for feed dwell time.",
      "End with an open, natural discussion question (never 'Tag 3 friends!').",
    ],
    topicAltitudePrinciple:
      "Frame topics around practical, everyday business outcomes and community-friendly lessons.",
    topicAltitudeExamples: [
      {
        microTopic: "<Practical client checklist or maintenance fix in the brand's niche>",
        elevatedAngle: "How fixing one overlooked <specific niche detail> prevents <concrete client headache> (3 <niche-named> checks you can run today).",
      },
    ],
    formattingGuards: {
      stripRawBoldMarkdown: true,
      maxBodyChars: 4500,
      idealBodyCharsRange: [450, 1400],
      linksInBodyAllowed: false,
      linkPlacementRule: "Keep body link-free; place destination link inside First Comment.",
      extraRules: ["Zero raw **bold**, max 2–3 subtle hashtags."],
    },
    visualAndVideoRules: {
      primaryAspectRatio: "4:5",
      dimensionsPx: { width: 1080, height: 1350 },
      safeZonesSummary: "4:5 (1080×1350) or 1:1 (1080×1080) with 72px safe margins.",
      winningArchetypes: ["High-Contrast Checklist Card", "Authentic Proof Screenshot", "Clean Brand Story Visual"],
      hardAntiPatterns: ["Link-preview cards with tiny cropped thumbnails", "Cluttered flyer graphics"],
      externalPromptFormula:
        "Create a crisp, high-contrast 4:5 (1080x1350) social editorial graphic for Facebook about {{TOPIC}} with {{BRAND_HEX}} accents on dark navy (#0B1226), generous safe margins, ZERO tiny paragraphs and ZERO plastic 3D clipart.",
      negativeConstraints: ["NO cluttered flyer layouts, NO engagement-bait banners."],
      qualityGateChecks: [
        "Body is link-free with First-Comment Link prepared.",
        "Zero raw **bold** and zero spammy 'Tag 3 friends' CTAs.",
        "Opens with clear human context or concrete takeaway.",
        "4:5 / 1:1 visual is bold and readable on mobile.",
        "Discussion question invites genuine peer replies.",
      ],
    },
    authorityInterviewQuestions: [
      {
        id: "real_story",
        label: "What real customer lesson, outcome, or workflow moment anchors this post?",
        placeholder: "e.g., Share a real client question, before/after result, or helpful behind-the-scenes lesson...",
        whyItMatters: "Real stories trigger shares and authentic comments on Facebook.",
      },
      {
        id: "practical_steps",
        label: "What 2–3 simple takeaways can readers apply today?",
        placeholder: "e.g., 1. First practical check · 2. Second key step · 3. Final action item",
        whyItMatters: "Earns saves and shares.",
      },
      {
        id: "first_comment_url",
        label: "Which URL on your website belongs in the First Comment?",
        placeholder: "e.g., Paste the exact page or guide URL on your website...",
        whyItMatters: "Preserves organic feed reach while driving clicks.",
      },
    ],
    profileOptimizationFields: [
      "Facebook Page Intro & Category Optimization",
      "Cover Visual Brief (820×312 px mobile-safe center)",
      "Pinned Welcome / Lead Resource Post",
      "Weekly Community Post & First-Comment Routine",
    ],
    caRubric: {
      weights: { evidence: 24, media: 18, originality: 22, process: 22, author: 14 },
      pcaFormatWeight: 0.85,
      humanWordFloor: 35,
      humanWordSat: 250,
      humanWordHalf: 90,
      turnsSat: 5,
      activeMinFloor: 3,
      activeMinOpt: 15,
      activeMinScale: 4,
      minPublishedWords: 40,
      proofSharingMode: "first_comment",
      proofSnippetTemplate: "Full walkthrough & verified effort receipt (CA {{CA_SCORE}}/100): {{RECEIPT_URL}}",
    },
  },

  reddit: {
    key: "reddit",
    channelSlot: "Reddit",
    displayName: "Reddit",
    shortLabel: "Reddit",
    brandIconKey: "Reddit",
    directPublishProvider: null,
    tier: "tier2_v86",
    defaultMediaGate: "text_optional_visual",
    subFormats: [
      {
        id: "reddit_practitioner_teardown",
        label: "Practitioner Teardown / Case Study",
        description: "Zero-promo Reddit post (TL;DR + real data/failure + discussion question + zero hashtags + zero spam signature).",
        mediaGate: "text_optional_visual",
        tokenTier: "short",
        aspectRatio: "16:9",
      },
    ],
    algorithm2027Summary:
      "Reddit communities ruthlessly downvote self-promotion and AI-sounding posts. Winning posts lead with a candid TL;DR, raw numbers, real mistakes, and full value inside Reddit — with ZERO hashtags and ZERO promotional signature footers.",
    algorithm2027Rules: [
      "ZERO promotional tone, ZERO hashtags, ZERO bottom signature badges (strict Dec 8 anti-spam rule).",
      "Lead with a crisp TL;DR and give 100% of the actionable data/steps natively inside the Reddit post.",
      "Include what failed or didn't work — Redditors trust candid trade-offs immediately.",
      "Suggest 3–5 relevant subreddits + appropriate Flair; only share a link in comments if asked or transparently disclosed.",
    ],
    topicAltitudePrinciple:
      "Strip away all marketing polish; write like an engineer or operator sharing raw field notes with peers in a workshop.",
    topicAltitudeExamples: [
      {
        microTopic: "<Candid practitioner notes on a specific job or problem in the brand's niche>",
        elevatedAngle: "Honest field breakdown of what actually works for <specific niche task> (and 3 popular <niche> tips that cause real damage).",
      },
    ],
    formattingGuards: {
      stripRawBoldMarkdown: false,
      maxBodyChars: 10000,
      idealBodyCharsRange: [800, 3200],
      linksInBodyAllowed: false,
      linkPlacementRule: "Keep main post self-contained & link-free unless sharing open data; ZERO promotional footer badges on Reddit.",
      extraRules: ["ZERO hashtags; ZERO 'Check out my tool!' spam; include transparent TL;DR."],
    },
    visualAndVideoRules: {
      primaryAspectRatio: "16:9",
      dimensionsPx: { width: 1600, height: 900 },
      safeZonesSummary: "Authentic unpolished 16:9 chart, spreadsheet, GSC graph, or architecture screenshot (no marketing logos!).",
      winningArchetypes: ["Raw Data Chart / Scatter Plot", "Authentic Search Console / Terminal Screenshot"],
      hardAntiPatterns: ["Branded promotional ad graphics", "AI-generated illustrations", "Clickbait thumbnails"],
      externalPromptFormula:
        "For Reddit, prefer an authentic real screenshot, spreadsheet chart, or terminal output over AI art. If creating a clean technical diagram, render a plain dark-mode architecture diagram about {{TOPIC}} with ZERO marketing slogans or logos.",
      negativeConstraints: ["NO ad copy, NO promotional badges, NO glossy AI art."],
      qualityGateChecks: [
        "100% free of hashtags, marketing hype, and promotional signature footers.",
        "Includes candid TL;DR + real trade-offs or failures.",
        "Delivers full standalone value without forcing a click off Reddit.",
        "Targets specific, rule-appropriate subreddits and flairs.",
        "Any attached visual is raw authentic proof (zero ad banners).",
      ],
    },
    authorityInterviewQuestions: [
      {
        id: "raw_data",
        label: "What raw observations, timelines, or exact steps are you sharing openly?",
        placeholder: "e.g., Share concrete real-world results, edge cases, or exact steps you observed...",
        whyItMatters: "Raw empirical evidence earns upvotes and avoids moderator removal.",
      },
      {
        id: "candid_flaw",
        label: "What failed, broke, or surprised you negatively?",
        placeholder: "e.g., Mention one limitation, snag, or mistake you ran into honestly...",
        whyItMatters: "Authenticity signal #1 on Reddit.",
      },
      {
        id: "peer_question",
        label: "What genuine question do you want other practitioners in the subreddit to weigh in on?",
        placeholder: "e.g., Ask an open, specific question to compare notes with peers in your field...",
        whyItMatters: "Drives authentic comment depth.",
      },
    ],
    profileOptimizationFields: [
      "Target Subreddit Map (5 communities + posting rules)",
      "Value-First Comment Cadence (90% helpful answers / 10% original teardowns)",
      "Disclosure & Anti-Ban Hygiene Checklist",
    ],
    caRubric: {
      weights: { evidence: 30, media: 14, originality: 24, process: 24, author: 8 },
      pcaFormatWeight: 1.0,
      humanWordFloor: 45,
      humanWordSat: 350,
      humanWordHalf: 110,
      turnsSat: 6,
      activeMinFloor: 5,
      activeMinOpt: 20,
      activeMinScale: 5,
      minPublishedWords: 80,
      proofSharingMode: "no_inline_badge",
      proofSnippetTemplate: "Share CA receipt only via your owned portfolio or if explicitly requested — never paste promotional footers on Reddit.",
    },
  },

  quora: {
    key: "quora",
    channelSlot: "Quora",
    displayName: "Quora",
    shortLabel: "Quora",
    brandIconKey: "Quora",
    directPublishProvider: null,
    tier: "tier2_v86",
    defaultMediaGate: "text_optional_visual",
    subFormats: [
      {
        id: "quora_expert_answer",
        label: "Direct Expert Answer (Google-Indexed)",
        description: "2-sentence direct answer lead + numbered proof + zero hashtags + zero spam signature.",
        mediaGate: "text_optional_visual",
        tokenTier: "short",
        aspectRatio: "16:9",
      },
    ],
    algorithm2027Summary:
      "Quora answers frequently rank directly in Google Search & AI Overviews. Lead with a crystal-clear 2-sentence direct answer, back it with numbered lived steps and proof, and avoid spammy footers or hashtags.",
    algorithm2027Rules: [
      "Open with a direct, quotable 2-sentence answer to the exact user question.",
      "Follow with a structured numbered breakdown grounded in real experience and metrics.",
      "ZERO hashtags and ZERO automated promotional signature badges (strict Dec 8 policy).",
      "Optional soft resource mention only when directly answering the question.",
    ],
    topicAltitudePrinciple:
      "Answer the exact underlying intent of the question better than anyone else on Page 1 of Google.",
    topicAltitudeExamples: [
      {
        microTopic: "<Exact high-intent client question in the brand's niche>",
        elevatedAngle: "Direct 2-sentence answer to <specific niche question> clarifying the exact rule, exception, and 4 <niche-named> steps.",
      },
    ],
    formattingGuards: {
      stripRawBoldMarkdown: false,
      maxBodyChars: 6000,
      idealBodyCharsRange: [650, 2200],
      linksInBodyAllowed: true,
      linkPlacementRule: "Max 1 genuinely helpful contextual citation if directly relevant; ZERO automated signature spam.",
      extraRules: ["ZERO hashtags; crisp 2-sentence direct answer lead."],
    },
    visualAndVideoRules: {
      primaryAspectRatio: "16:9",
      dimensionsPx: { width: 1200, height: 675 },
      safeZonesSummary: "16:9 (1200×675) clean step diagram or real annotated screenshot.",
      winningArchetypes: ["Annotated How-To Screenshot", "Clean 3-Step Comparison Visual"],
      hardAntiPatterns: ["Promotional banners", "Stock photos"],
      externalPromptFormula:
        "Create a clean, instructional 16:9 (1200x675) visual diagram explaining {{TOPIC}} with high readability, {{BRAND_HEX}} accents, ZERO marketing slogans, and ZERO cluttered tiny text.",
      negativeConstraints: ["NO promotional banners, NO watermarks."],
      qualityGateChecks: [
        "Opens with a direct, standalone 2-sentence answer.",
        "Zero hashtags and zero promotional footer spam.",
        "Includes numbered practical proof or lived example.",
        "Clean formatting easy to skim in 30 seconds.",
        "Optional visual clarifies the answer directly.",
      ],
    },
    authorityInterviewQuestions: [
      {
        id: "exact_question",
        label: "What exact Quora question are you answering?",
        placeholder: "e.g., Paste the exact real question people in your niche are searching...",
        whyItMatters: "Locks direct-answer alignment for both Quora and search snippets.",
      },
      {
        id: "lived_proof",
        label: "What concrete first-hand result or case supports your answer?",
        placeholder: "e.g., Share a real client outcome, official rule, or practical observation...",
        whyItMatters: "Builds immediate expert credibility.",
      },
      {
        id: "step_summary",
        label: "What 3 numbered steps should the reader take next?",
        placeholder: "e.g., 1. Verify eligibility · 2. Prepare proof · 3. Follow up on milestones",
        whyItMatters: "Improves scannability and upvotes.",
      },
    ],
    profileOptimizationFields: [
      "Quora Profile Credential (Specific role + domain authority)",
      "Topic-Specific Credentials (3 niche credentials)",
      "High-Impression Google-Indexed Question Selection Workflow",
    ],
    caRubric: {
      weights: { evidence: 28, media: 14, originality: 22, process: 24, author: 12 },
      pcaFormatWeight: 1.0,
      humanWordFloor: 40,
      humanWordSat: 320,
      humanWordHalf: 100,
      turnsSat: 5,
      activeMinFloor: 4,
      activeMinOpt: 18,
      activeMinScale: 5,
      minPublishedWords: 80,
      proofSharingMode: "no_inline_badge",
      proofSnippetTemplate: "Link your owned PCA portfolio in your Quora profile credential rather than pasting footer badges on answers.",
    },
  },

  bluesky: {
    key: "bluesky",
    channelSlot: "Bluesky",
    displayName: "Bluesky",
    shortLabel: "Bluesky",
    brandIconKey: "Bluesky",
    directPublishProvider: "bluesky",
    tier: "tier2_v86",
    defaultMediaGate: "text_optional_visual",
    subFormats: [
      {
        id: "bluesky_builder_note",
        label: "Builder Note / Micro-Thread (<=300c)",
        description: "Crisp <=300c AT-Protocol native post + alt-text-first visual prompt (zero link suppression!).",
        mediaGate: "text_optional_visual",
        tokenTier: "short",
        aspectRatio: "16:9",
      },
    ],
    algorithm2027Summary:
      "Bluesky does NOT throttle outbound links and strongly values human indie-web builder transparency, chronological/custom-feed relevance, and high-quality image alt-text.",
    algorithm2027Rules: [
      "Strict 300-grapheme limit per post (split cleanly into a 2–4 post micro-thread if needed).",
      "Outbound links are welcome — no link-suppression games needed!",
      "Always pair uploaded images with rich, helpful alt-text (strongly valued by Bluesky community).",
      "Write like an independent builder sharing honest work; avoid LinkedIn corporate jargon.",
    ],
    topicAltitudePrinciple:
      "Share crisp, transparent build notes, open benchmarks, and genuinely useful tools directly.",
    topicAltitudeExamples: [
      {
        microTopic: "<Specific practical guide or update from the brand's niche>",
        elevatedAngle: "Put together a plain-English breakdown answering the #1 <specific niche subject> question clients keep asking us:",
      },
    ],
    formattingGuards: {
      stripRawBoldMarkdown: true,
      maxBodyChars: 300,
      idealBodyCharsRange: [120, 290],
      linksInBodyAllowed: true,
      linkPlacementRule: "Direct links in post body work cleanly on Bluesky (no reach penalty).",
      extraRules: ["<=300 chars; always provide alt-text for visuals; max 1–2 tags."],
    },
    visualAndVideoRules: {
      primaryAspectRatio: "16:9",
      dimensionsPx: { width: 1600, height: 900 },
      safeZonesSummary: "16:9 (1600×900) clean build screenshot or chart + descriptive alt-text.",
      winningArchetypes: ["Clean Open-Web Screenshot / Benchmark Visual", "Minimalist Dark-Mode Builder Card"],
      hardAntiPatterns: ["Corporate ad graphics", "Missing alt-text"],
      externalPromptFormula:
        "Create a crisp 16:9 (1600x900) indie-builder editorial visual about {{TOPIC}} with {{BRAND_HEX}} subtle accents on #090E1C dark canvas, clean composition, ZERO marketing fluff and ZERO garbled text.",
      negativeConstraints: ["NO corporate stock clichés, NO garbled embedded text."],
      qualityGateChecks: [
        "Strictly <=300 characters per post with zero raw **bold**.",
        "Honest indie-builder tone (zero LinkedIn broetry).",
        "Descriptive alt-text written for any visual.",
        "Clean direct link (when relevant) works cleanly.",
        "Concrete artifact or observation shared.",
      ],
    },
    authorityInterviewQuestions: [
      {
        id: "build_note",
        label: "What did you publish, verify, or notice firsthand today?",
        placeholder: "e.g., Share one concise observation, update, or lesson from your work today...",
        whyItMatters: "Bluesky rewards genuine craft, honesty, and transparency.",
      },
      {
        id: "concrete_artifact",
        label: "What link, screenshot, or fact can readers inspect right away?",
        placeholder: "e.g., Paste your guide URL, official source, or visual proof description...",
        whyItMatters: "Direct links perform great on Bluesky.",
      },
      {
        id: "alt_text_focus",
        label: "If attaching an image, what exact detail should the alt-text describe?",
        placeholder: "e.g., Concisely describe the chart, checklist, or photo shown in the visual...",
        whyItMatters: "Community trust & accessibility standard on Bluesky.",
      },
    ],
    profileOptimizationFields: [
      "Custom Domain Handle (@yourdomain.com verification)",
      "Concise Builder Bio (<256 chars)",
      "Pinned Flagship Resource + Custom Feed Discovery Plan",
    ],
    caRubric: {
      weights: { evidence: 24, media: 16, originality: 24, process: 22, author: 14 },
      pcaFormatWeight: 0.75,
      humanWordFloor: 35,
      humanWordSat: 200,
      humanWordHalf: 75,
      turnsSat: 4,
      activeMinFloor: 3,
      activeMinOpt: 12,
      activeMinScale: 4,
      minPublishedWords: 25,
      proofSharingMode: "first_comment",
      proofSnippetTemplate: "Proof receipt (CA {{CA_SCORE}}/100): {{RECEIPT_URL}}",
    },
  },
};
