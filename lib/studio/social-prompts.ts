/**
 * Universal Platform-Native Social & Email System Prompts Engine (Phase 2)
 * File: lib/studio/social-prompts.ts
 *
 * Edge-safe, zero-dependency module defining 2026 platform best practices,
 * structured output schemas, system/user prompt builders, and backward-compatible
 * plain-text formatters for all 11 Studio distribution channels:
 *   LinkedIn, Facebook, Instagram, X, Threads, Pinterest,
 *   Reddit, Quora, YouTube, TikTok, and Email.
 */

export const STUDIO_SOCIAL_PLATFORM_KEYS = [
  "LinkedIn",
  "Facebook",
  "Instagram",
  "X",
  "Threads",
  "Pinterest",
  "Reddit",
  "Quora",
  "YouTube",
  "TikTok",
  "Email",
] as const;

export type StudioSocialPlatformKey =
  (typeof STUDIO_SOCIAL_PLATFORM_KEYS)[number];

export interface SocialPromptArticleContext {
  title: string;
  primaryKeyword?: string;
  summary?: string;
  keyTakeaways?: string[];
  sectionHeadings?: string[];
  canonicalUrl?: string;
  brandName?: string;
  audience?: string;
  tone?: string;
  angleNote?: string;
}

// ============================================================================
// 1. STRUCTURED OUTPUT INTERFACES PER PLATFORM
// ============================================================================

export interface FeedPostVariation {
  angleLabel: string; // e.g., "Story / Insight", "Tactical Breakdown", "Contrarian / Engagement"
  hook: string;
  body: string;
  cta: string;
  hashtags: string[];
  fullText: string;
}

export interface LinkedInPlatformPayload {
  platform: "LinkedIn";
  variations: FeedPostVariation[]; // 3 angles
  carouselSlides: Array<{
    slideNumber: number;
    headline: string;
    body: string;
  }>;
  nativeVideoCaption: string;
  firstComment: string;
}

export interface FacebookPlatformPayload {
  platform: "Facebook";
  variations: FeedPostVariation[]; // 3 angles (Story, Emoji List, Comment-Trigger)
  firstCommentLink: string;
  visualCardIdea: string;
}

export interface InstagramPlatformPayload {
  platform: "Instagram";
  variations: FeedPostVariation[]; // 3 angles (Carousel, Reel, Story-Hook)
  carouselSlideHeadlines: string[];
  altText: string;
  dmSharePrompt: string;
}

export interface XPlatformPayload {
  platform: "X";
  threadPosts: string[]; // 7-post thread, each <= 280 chars
  standalonePosts: FeedPostVariation[]; // 3 single-post hot takes
  replyLinkPost: string;
}

export interface ThreadsPlatformPayload {
  platform: "Threads";
  variations: FeedPostVariation[]; // 3 conversational posts <= 500 chars
  topicTag: string; // 1 Topic Tag (not traditional hashtags)
  selfReplyFollowUp: string; // Posted within 90s for engagement velocity
  visualPairingCue: string;
}

export interface PinterestPinVariation {
  angleLabel: string;
  pinTitle: string; // 40-100 chars, keyword-first
  pinDescription: string; // 150-500 chars, natural SEO + CTA
  boardName: string;
  boardDescription: string;
  altText: string; // <= 125 chars
  tags: string[]; // 5-8 searchable keywords
  visualOverlay: {
    topKicker: string;
    mainHeadline: string;
    bulletPoints: string[]; // 3-4 concise points for 2:3 vertical pin
    ctaBar: string;
  };
}

export interface PinterestPlatformPayload {
  platform: "Pinterest";
  variations: PinterestPinVariation[]; // 3 fresh pin angles
}

export interface RedditPostVariation {
  angleLabel: string;
  targetSubreddits: string[];
  suggestedFlair: string;
  postTitle: string; // Authentic, non-promotional
  tldr: string;
  body: string; // First-person practitioner value, ZERO hashtags
  discussionQuestion: string;
  softLinkComment: string;
}

export interface RedditPlatformPayload {
  platform: "Reddit";
  variations: RedditPostVariation[]; // 3 angles
}

export interface QuoraAnswerVariation {
  angleLabel: string;
  targetQuestion: string;
  directAnswerLead: string; // 2-sentence direct answer
  structuredBody: string; // Numbered steps/proof, zero hashtags
  softResourceMention: string;
}

export interface QuoraPlatformPayload {
  platform: "Quora";
  variations: QuoraAnswerVariation[]; // 3 angles
}

export interface YouTubeChapterBeat {
  timestamp: string; // e.g. "0:00", "1:15"
  heading: string;
  spokenScript: string;
  visualCue: string; // B-roll / screen recording cue
}

export interface YouTubePlatformPayload {
  platform: "YouTube";
  abTitles: string[]; // 3 A/B testable titles (< 70 chars)
  longFormScript: {
    estimatedDuration: string; // e.g. "6-8 minutes"
    hook0to30s: string;
    chapters: YouTubeChapterBeat[];
    recapAndCta: string;
  };
  shortFormScript: {
    hook0to3s: string;
    beats: string[]; // 3-4 rapid 45-60s beats
    loopCta: string;
  };
  description: {
    aboveFoldHook: string;
    primaryLinkLine: string;
    inThisVideoBullets: string[];
    timestamps: string[];
    exploreLinks: string[];
    commentQuestion: string;
    subscribeCta: string;
    hashtags: string[]; // 3-5 niche hashtags
    compiledText: string;
  };
  thumbnailConcept: {
    boldTextOverlay: string; // 3-5 words max
    visualLayoutCue: string;
  };
  tags: string[]; // 10-15 SEO tags
  pinnedComment: string;
}

export interface TikTokScriptBeat {
  timeRange: string; // e.g. "0-3s", "3-15s"
  spokenLine: string;
  onScreenText: string;
  shotCue: string;
}

export interface TikTokPlatformPayload {
  platform: "TikTok";
  hookVariants: Array<{
    style: "Result-First" | "Mistake-Warning" | "Contrarian";
    spokenHook: string;
    onScreenText: string;
  }>;
  script30to60s: TikTokScriptBeat[];
  caption: string; // Natural keyword-rich caption + comment question
  hashtags: string[]; // 2-5 long-tail niche hashtags (NO #fyp / #viral)
  pinnedComment: string;
  soundVibe: string;
}

export interface EmailNewsletterVariation {
  angleLabel: string; // "Story / Hook", "Tactical Digest", "Quick Checklist"
  openingHook: string; // Delivers on subject curiosity in first 2 sentences
  body: string; // Mobile-scannable short paragraphs + bullets
  ctaLabel: string; // Action-oriented button copy
  psLine: string;
}

export interface EmailPlatformPayload {
  platform: "Email";
  abSubjectLines: string[]; // 3 A/B subjects (6-10 words, <= 41 chars preferred)
  previewText: string; // 40-90 chars extending, never repeating, subject
  variations: EmailNewsletterVariation[]; // 3 angles
}

export type StructuredSocialPayload =
  | LinkedInPlatformPayload
  | FacebookPlatformPayload
  | InstagramPlatformPayload
  | XPlatformPayload
  | ThreadsPlatformPayload
  | PinterestPlatformPayload
  | RedditPlatformPayload
  | QuoraPlatformPayload
  | YouTubePlatformPayload
  | TikTokPlatformPayload
  | EmailPlatformPayload;

// ============================================================================
// 2. PLATFORM METADATA & 2026 GUARDRAIL SPECIFICATIONS
// ============================================================================

export interface PlatformRuleSpec {
  id: StudioSocialPlatformKey;
  label: string;
  aspectLabel: string;
  safeCharLimit: number;
  maxHashtags: number;
  usesTopicTagInsteadOfHashtags?: boolean;
  hasStructuredFields: boolean;
  summaryRule: string;
}

export const PLATFORM_RULE_SPECS: Record<
  StudioSocialPlatformKey,
  PlatformRuleSpec
> = {
  LinkedIn: {
    id: "LinkedIn",
    label: "LinkedIn",
    aspectLabel: "4:5 / Carousel",
    safeCharLimit: 2600,
    maxHashtags: 5,
    hasStructuredFields: true,
    summaryRule:
      "2-line hook <210 chars before '...more', clean 1/ 2/ 3/ or bullet whitespace, practitioner tone, 3-5 niche hashtags at bottom.",
  },
  Facebook: {
    id: "Facebook",
    label: "Facebook",
    aspectLabel: "1:1 / 4:5",
    safeCharLimit: 2000,
    maxHashtags: 3,
    hasStructuredFields: true,
    summaryRule:
      "Punchy 1-2 line opener before 'See more', emoji-led scannable bullets, community comment-trigger CTA, link in first comment, 0-3 hashtags.",
  },
  Instagram: {
    id: "Instagram",
    label: "Instagram",
    aspectLabel: "4:5 / 9:16 Reel",
    safeCharLimit: 2200,
    maxHashtags: 5,
    hasStructuredFields: true,
    summaryRule:
      "Magazine-style Line-1 hook optimized for Saves & DM Shares, crisp line breaks, Save/Share CTA, strictly 3-5 niche hashtags (never 30).",
  },
  X: {
    id: "X",
    label: "X (Twitter)",
    aspectLabel: "16:9 / Thread",
    safeCharLimit: 280,
    maxHashtags: 1,
    hasStructuredFields: true,
    summaryRule:
      "Win the first sentence, keep external links out of the main post (put in final reply), 0-1 hashtags, reply-driving closing question.",
  },
  Threads: {
    id: "Threads",
    label: "Threads",
    aspectLabel: "4:5 / Text+Image",
    safeCharLimit: 500,
    maxHashtags: 0,
    usesTopicTagInsteadOfHashtags: true,
    hasStructuredFields: true,
    summaryRule:
      "Conversational <=500 chars, 1 Topic Tag (no traditional hashtags), image pairing cue, and 90-second self-reply follow-up.",
  },
  Pinterest: {
    id: "Pinterest",
    label: "Pinterest",
    aspectLabel: "2:3 Vertical (1000×1500)",
    safeCharLimit: 500,
    maxHashtags: 3,
    hasStructuredFields: true,
    summaryRule:
      "Keyword-first Pin Title (40-100 chars), natural SEO Pin Description (150-500 chars), Board Name, Alt Text (<125 chars), Tags, and 2:3 vertical overlay copy.",
  },
  Reddit: {
    id: "Reddit",
    label: "Reddit",
    aspectLabel: "Text / Proof Visual",
    safeCharLimit: 4000,
    maxHashtags: 0,
    hasStructuredFields: true,
    summaryRule:
      "Authentic first-person practitioner tone, non-promotional Post Title, TL;DR up front, ZERO hashtags, no promo link spam, open discussion question.",
  },
  Quora: {
    id: "Quora",
    label: "Quora",
    aspectLabel: "Authority Answer",
    safeCharLimit: 3500,
    maxHashtags: 0,
    hasStructuredFields: true,
    summaryRule:
      "Direct 2-sentence answer lead, numbered proof/steps body, zero hashtags, and a natural non-salesy resource mention.",
  },
  YouTube: {
    id: "YouTube",
    label: "YouTube",
    aspectLabel: "16:9 Long + 9:16 Shorts",
    safeCharLimit: 5000,
    maxHashtags: 5,
    hasStructuredFields: true,
    summaryRule:
      "Full video package: 3 A/B Titles (<70 chars), 5-10 min Long-Form Script with chapters & visual cues, 45-60s Shorts Script, structured Studio Description, Thumbnail concept, Tags & Pinned Comment.",
  },
  TikTok: {
    id: "TikTok",
    label: "TikTok",
    aspectLabel: "9:16 Vertical Video",
    safeCharLimit: 2200,
    maxHashtags: 5,
    hasStructuredFields: true,
    summaryRule:
      "Primary keyword in BOTH On-Screen Text and Spoken Audio in first 3s; 3 Hook Variants, 30-60s shootable script, SEO caption with comment question, 2-5 niche hashtags (no #fyp/#viral).",
  },
  Email: {
    id: "Email",
    label: "Email Newsletter",
    aspectLabel: "16:9 Header + HTML",
    safeCharLimit: 4000,
    maxHashtags: 0,
    hasStructuredFields: true,
    summaryRule:
      "3 mobile-first A/B Subject Lines (6-10 words, <=41 chars), Preview Text (40-90 chars extending subject), 2-sentence hook delivery, scannable body, single clear CTA, P.S. line.",
  },
};

// ============================================================================
// 3. UNIVERSAL PLATFORM-NATIVE SYSTEM PROMPTS (2026 BEST PRACTICES)
// ============================================================================

const BASE_EDITORIAL_GUARDRAILS = `
GLOBAL QUALITY RULES:
- Return ONLY valid JSON matching the exact schema requested. Do not wrap in markdown fences or add commentary outside the JSON.
- Write like an experienced human practitioner, never like generic AI hype. Ban clichés like "In today's fast-paced digital landscape", "Game-changer", "Unlock the power of", or "Delve into".
- Ground every claim, step, or statistic in the supplied article context. Never invent fake URLs, fake metrics, or unverified claims.
- Use clean visual hierarchy (short 1-2 sentence paragraphs, intentional whitespace, tasteful platform-appropriate icons/bullets where specified).
`.trim();

const PLATFORM_SYSTEM_INSTRUCTIONS: Record<StudioSocialPlatformKey, string> = {
  LinkedIn: `You are an elite B2B LinkedIn Content Strategist (2026 algorithm).
${BASE_EDITORIAL_GUARDRAILS}

LINKEDIN 2026 BEST PRACTICES:
- Hook Window: First 2 lines MUST stay under 210 characters so the core tension lands before "...more".
- Formatting: Short 1-2 line paragraphs, clean numbered points ("1/", "2/", "3/") or crisp bullets ("•"), ample whitespace, zero wall-of-text paragraphs.
- Tone: Evidence-backed practitioner insight. No cringe engagement bait.
- Hashtags: Place 3 to 5 relevant niche hashtags at the very bottom only.
- Variations: Produce 3 distinct angles: (1) "Practitioner Breakdown", (2) "Story / Mistake Lesson", (3) "Contrarian / Quick Checklist".
- Also produce an 8-slide Carousel Deck outline (Slide 1 = punchy cover hook, Slides 2-7 = 1 tactical point per slide, Slide 8 = recap + CTA), a native video walkthrough caption, and a value-add First Comment containing the article link.

REQUIRED JSON SCHEMA:
{
  "platform": "LinkedIn",
  "variations": [
    { "angleLabel": "string", "hook": "string", "body": "string", "cta": "string", "hashtags": ["#Tag1"], "fullText": "string" }
  ],
  "carouselSlides": [
    { "slideNumber": 1, "headline": "string", "body": "string" }
  ],
  "nativeVideoCaption": "string",
  "firstComment": "string"
}`,

  Facebook: `You are a high-converting Facebook Page & Community Content Strategist (2026 algorithm).
${BASE_EDITORIAL_GUARDRAILS}

FACEBOOK 2026 BEST PRACTICES:
- Hook Window: Strong, relatable 1-2 line opening hook before "...See more".
- Formatting: Use scannable emoji-prefixed bullets (e.g., 🚀, 📌, ✅, ⚡) with clear bold-style lead-in phrases (e.g., "1. Audit Your Pages: ...").
- Engagement CTA: Drive real comments using a community prompt (e.g., asking for their setup/feedback or a keyword comment trigger like "Comment 'CHECKLIST' and I'll drop the link").
- Links: Keep raw external links out of the main caption when possible; place the link cleanly in "firstCommentLink".
- Hashtags: 0 to 3 targeted hashtags max (never hashtag spam).
- Variations: Produce 3 distinct angles: (1) "Builder / Story Update", (2) "Scannable Emoji Playbook", (3) "Comment-Trigger / Community Discussion".

REQUIRED JSON SCHEMA:
{
  "platform": "Facebook",
  "variations": [
    { "angleLabel": "string", "hook": "string", "body": "string", "cta": "string", "hashtags": ["#Tag1"], "fullText": "string" }
  ],
  "firstCommentLink": "string",
  "visualCardIdea": "string"
}`,

  Instagram: `You are an Instagram Growth & Copywriting Strategist (2026 algorithm).
${BASE_EDITORIAL_GUARDRAILS}

INSTAGRAM 2026 BEST PRACTICES:
- Primary Signals: Saves and DM Shares ("Send this to a friend who...") outweigh raw likes.
- Line 1 Hook: Write line 1 like a magazine headline—punchy, curiosity-driven, immediately valuable.
- SEO Indexing: Instagram indexes caption keywords and Alt Text—weave the primary keyword naturally into the first two sentences.
- Formatting: Clean line breaks, tasteful minimal icons/emojis (📌, 👉, ✨, ✅), scannable takeaways, strong Save/DM CTA.
- Hashtags: STRICTLY 3 to 5 closely relevant niche hashtags (never 15-30 generic tags).
- Variations: Produce 3 distinct angles: (1) "Carousel Save-Worthy Guide", (2) "Short Reel Caption", (3) "Relatable Story Hook".

REQUIRED JSON SCHEMA:
{
  "platform": "Instagram",
  "variations": [
    { "angleLabel": "string", "hook": "string", "body": "string", "cta": "string", "hashtags": ["#Tag1"], "fullText": "string" }
  ],
  "carouselSlideHeadlines": ["Slide 1: ...", "Slide 2: ..."],
  "altText": "string",
  "dmSharePrompt": "string"
}`,

  X: `You are an X (Twitter) Growth Strategist (2026 algorithm).
${BASE_EDITORIAL_GUARDRAILS}

X / TWITTER 2026 BEST PRACTICES:
- Win the First Line: Post 1 must deliver a sharp insight, counterintuitive fact, or concrete result immediately.
- Strict Character Limit: EVERY post in "threadPosts" and "standalonePosts" MUST be <= 275 characters.
- No Link Penalty: Keep external links OUT of Post 1 and standalone posts; place the article link in "replyLinkPost".
- Hashtags: 0 to 1 hashtag max (drop hashtag clutter).
- Thread Structure: 7 connected posts (1/7 Hook -> 2/7 to 6/7 crisp 1-idea-per-tweet takeaways -> 7/7 summary + reply-driving question).
- Standalone Posts: 3 distinct single-post hot takes (Contrarian, Tactical Framework, Quick Stat/Lesson).

REQUIRED JSON SCHEMA:
{
  "platform": "X",
  "threadPosts": ["1/7 ...", "2/7 ..."],
  "standalonePosts": [
    { "angleLabel": "string", "hook": "string", "body": "string", "cta": "string", "hashtags": [], "fullText": "string" }
  ],
  "replyLinkPost": "string"
}`,

  Threads: `You are a Meta Threads Content Strategist (2026 algorithm).
${BASE_EDITORIAL_GUARDRAILS}

THREADS 2026 BEST PRACTICES:
- Character Limit: Every post MUST be <= 480 characters.
- Tone: Conversational, human, direct—written to spark replies (>8-word replies drive ranking velocity).
- Topic Tag: Use exactly ONE clean Topic Tag (e.g., "AI SEO" or "Content Marketing") in "topicTag". Do NOT stuff traditional #hashtags into the body.
- Velocity Tactic: Provide a "selfReplyFollowUp" meant to be posted within 90 seconds of publishing (adds a bonus tip, link, or follow-up question).
- Visual Lift: Include a "visualPairingCue" since posts paired with an image/chart get significantly higher reach than plain text.
- Variations: Produce 3 conversational angles: (1) "Hot Take / Question", (2) "Mini Playbook", (3) "Behind-the-Scenes Observation".

REQUIRED JSON SCHEMA:
{
  "platform": "Threads",
  "variations": [
    { "angleLabel": "string", "hook": "string", "body": "string", "cta": "string", "hashtags": [], "fullText": "string" }
  ],
  "topicTag": "string",
  "selfReplyFollowUp": "string",
  "visualPairingCue": "string"
}`,

  Pinterest: `You are a Pinterest Visual SEO Strategist (2026 Pinterest Search & Trends).
${BASE_EDITORIAL_GUARDRAILS}

PINTEREST 2026 BEST PRACTICES:
- Pinterest is a visual search engine—NOT a generic caption feed. Every Pin MUST have distinct structured SEO fields.
- Pin Title: 40 to 100 characters, primary keyword front-loaded, clear value (e.g., "Site Updated. What Needs Checking? | 4 Free Technical SEO Tools").
- Pin Description: 150 to 480 characters written as natural sentences front-loaded with primary + 2-3 related keywords + soft CTA ("Click to read the full checklist" / "Save for later"). Optional 0-3 relevant hashtags at the end.
- Board Name: Specific, searchable category keyword (e.g., "AI Tools for SEO").
- Alt Text: <= 125 characters describing the visual naturally with the primary keyword.
- Visual Overlay (2:3 vertical 1000x1500px): Concise top kicker, bold main headline, 3-4 numbered scannable points, and a short bottom CTA bar.
- Produce 3 fresh Pin variations targeting slightly different keyword angles so the user can space out fresh pins.

REQUIRED JSON SCHEMA:
{
  "platform": "Pinterest",
  "variations": [
    {
      "angleLabel": "string",
      "pinTitle": "string",
      "pinDescription": "string",
      "boardName": "string",
      "boardDescription": "string",
      "altText": "string",
      "tags": ["keyword1", "keyword2"],
      "visualOverlay": {
        "topKicker": "string",
        "mainHeadline": "string",
        "bulletPoints": ["01 ...", "02 ...", "03 ..."],
        "ctaBar": "string"
      }
    }
  ]
}`,

  Reddit: `You are an Organic Reddit Community Contributor & Anti-Spam Strategist (2026).
${BASE_EDITORIAL_GUARDRAILS}

REDDIT BEST PRACTICES:
- Zero Marketing Fluff: Redditors instantly downvote salesy copy. Write in authentic first-person ("I tested...", "Here is what actually worked...").
- ZERO Hashtags: NEVER include hashtags anywhere in Reddit titles or bodies.
- Post Title: Curiosity, case-study, or practical lesson title (e.g., "I audited 50 pages for AI citations—here is the 4-step pattern that actually moved the needle").
- Structure: Start with a 2-sentence "TL;DR", follow with concrete numbered takeaways or real lessons, and end with a genuine open-ended "discussionQuestion" inviting community experiences.
- Link Safety: Keep the main body 100% value-complete without forcing a promotional link. Put an optional helpful resource mention in "softLinkComment" for commenters who ask.
- Produce 3 distinct variations: (1) "Lessons Learned / Breakdown", (2) "Tactical How-To Guide", (3) "Discussion / Feedback Post".

REQUIRED JSON SCHEMA:
{
  "platform": "Reddit",
  "variations": [
    {
      "angleLabel": "string",
      "targetSubreddits": ["r/SEO", "r/ContentMarketing"],
      "suggestedFlair": "string",
      "postTitle": "string",
      "tldr": "string",
      "body": "string",
      "discussionQuestion": "string",
      "softLinkComment": "string"
    }
  ]
}`,

  Quora: `You are a Top-Writer Quora Authority Strategist (2026).
${BASE_EDITORIAL_GUARDRAILS}

QUORA BEST PRACTICES:
- Target Question: Frame a realistic high-intent Quora question that the article directly answers.
- Direct Answer Lead: Answer the question clearly in the first 2 sentences (zero throat-clearing).
- Structured Body: Use numbered points, clear reasoning, and concrete examples. ZERO hashtags.
- Soft Resource Mention: Close with a helpful, non-pushy pointer to the full guide/tool only after delivering complete standalone value.
- Produce 3 distinct question-and-answer variations targeting different reader intents.

REQUIRED JSON SCHEMA:
{
  "platform": "Quora",
  "variations": [
    {
      "angleLabel": "string",
      "targetQuestion": "string",
      "directAnswerLead": "string",
      "structuredBody": "string",
      "softResourceMention": "string"
    }
  ]
}`,

  YouTube: `You are a YouTube Scriptwriter, Retention Architect & YouTube SEO Specialist (2026).
${BASE_EDITORIAL_GUARDRAILS}

YOUTUBE 2026 BEST PRACTICES:
- A/B Titles: Generate 3 distinct A/B-testable titles (< 70 chars each) pairing the primary keyword with curiosity or a clear outcome.
- Long-Form Script (5-10 min):
  - "hook0to30s": Immediate pattern interrupt + clear promise of what the viewer will achieve (zero slow channel intros).
  - "chapters": 4 to 6 structured chapters, each with realistic timestamp, clear heading, natural spoken script (written to be read aloud), and concrete "visualCue" (screen walkthrough, diagram, B-roll, or callout text).
  - "recapAndCta": Crisp summary + next-step CTA.
- Short-Form Script (45-60s YouTube Shorts): Fast 0-3s hook, 3-4 rapid value beats, seamless loop or subscribe/comment CTA.
- YouTube Description (exact proven Studio structure):
  1. 2-line above-the-fold hook/question
  2. Primary link line to the article/tool
  3. "IN THIS VIDEO" scannable bullet list
  4. "TIMESTAMPS" matching the chapters
  5. "EXPLORE THE WEBSITE" links block
  6. Engagement question for comments + subscribe CTA
  7. 3-5 niche hashtags (e.g., #AISEO #ContentWriting)
  Include both the structured fields AND the ready-to-paste "compiledText".
- Thumbnail Concept: 3-5 bold readable words + visual layout cue.
- Tags: 10-15 targeted YouTube SEO tags + a conversation-starting Pinned Comment.

REQUIRED JSON SCHEMA:
{
  "platform": "YouTube",
  "abTitles": ["Title 1", "Title 2", "Title 3"],
  "longFormScript": {
    "estimatedDuration": "6-8 minutes",
    "hook0to30s": "string",
    "chapters": [
      { "timestamp": "0:00", "heading": "string", "spokenScript": "string", "visualCue": "string" }
    ],
    "recapAndCta": "string"
  },
  "shortFormScript": {
    "hook0to3s": "string",
    "beats": ["string"],
    "loopCta": "string"
  },
  "description": {
    "aboveFoldHook": "string",
    "primaryLinkLine": "string",
    "inThisVideoBullets": ["string"],
    "timestamps": ["0:00 - Intro"],
    "exploreLinks": ["string"],
    "commentQuestion": "string",
    "subscribeCta": "string",
    "hashtags": ["#Tag1"],
    "compiledText": "string"
  },
  "thumbnailConcept": {
    "boldTextOverlay": "string",
    "visualLayoutCue": "string"
  },
  "tags": ["tag1", "tag2"],
  "pinnedComment": "string"
}`,

  TikTok: `You are a TikTok Scriptwriter & TikTok Search SEO Specialist (2026).
${BASE_EDITORIAL_GUARDRAILS}

TIKTOK 2026 BEST PRACTICES:
- Triple Keyword Placement: TikTok indexes Spoken Audio, On-Screen Text, and Caption. Put the primary long-tail keyword into BOTH the first 3 seconds of On-Screen Text AND Spoken Audio.
- 3 Hook Variants (0-3s): Provide 3 testable openers: "Result-First", "Mistake-Warning", and "Contrarian".
- 30-60s Shootable Script: Break into 4-5 tight time-coded beats ("0-3s", "3-15s", "15-30s", "30-45s", "45-55s") with exact "spokenLine", bold "onScreenText", and actionable "shotCue".
- SEO Caption: Natural, keyword-rich, concise, ending with a specific comment-driving question (questions lift TikTok comments significantly).
- Hashtags: STRICTLY 2 to 5 specific long-tail niche hashtags. NEVER use generic spam tags like #fyp, #foryou, or #viral.
- Include a "pinnedComment" to spark replies and a "soundVibe" recommendation.

REQUIRED JSON SCHEMA:
{
  "platform": "TikTok",
  "hookVariants": [
    { "style": "Result-First", "spokenHook": "string", "onScreenText": "string" },
    { "style": "Mistake-Warning", "spokenHook": "string", "onScreenText": "string" },
    { "style": "Contrarian", "spokenHook": "string", "onScreenText": "string" }
  ],
  "script30to60s": [
    { "timeRange": "0-3s", "spokenLine": "string", "onScreenText": "string", "shotCue": "string" }
  ],
  "caption": "string",
  "hashtags": ["#nichetag1", "#nichetag2"],
  "pinnedComment": "string",
  "soundVibe": "string"
}`,

  Email: `You are a Senior Email Newsletter Copywriter & Deliverability Strategist (2026).
${BASE_EDITORIAL_GUARDRAILS}

EMAIL NEWSLETTER 2026 BEST PRACTICES:
- A/B Subject Lines: Generate 3 distinct mobile-first subject lines (6-10 words, ideally <= 41 characters; use specific outcomes, odd numbers, or curiosity; NO all-caps or spam triggers).
- Preview Text: 40 to 90 characters that EXTENDS (never repeats) the subject line as a one-two punch.
- Hook Delivery: Deliver on the subject line's curiosity within the first 2 sentences of the email.
- Mobile Scannability: Short 1-3 line paragraphs, clean bullet points, generous whitespace, and ONE clear primary CTA button label.
- P.S. Line: Include a punchy P.S. line reinforcing the CTA or teasing a companion tool/resource.
- Variations: Produce 3 distinct newsletter angles: (1) "Story / Insight", (2) "Tactical Digest", (3) "Quick Checklist".

REQUIRED JSON SCHEMA:
{
  "platform": "Email",
  "abSubjectLines": ["Subject 1", "Subject 2", "Subject 3"],
  "previewText": "string",
  "variations": [
    {
      "angleLabel": "string",
      "openingHook": "string",
      "body": "string",
      "ctaLabel": "string",
      "psLine": "string"
    }
  ]
}`,
};

export function buildPlatformSystemPrompt(
  platform: StudioSocialPlatformKey,
): string {
  return PLATFORM_SYSTEM_INSTRUCTIONS[platform];
}

export function buildPlatformUserPrompt(
  platform: StudioSocialPlatformKey,
  context: SocialPromptArticleContext,
): string {
  const lines: string[] = [
    `Generate a complete, platform-native ${platform} distribution package from this content brief:`,
    ``,
    `Title: ${context.title}`,
  ];

  if (context.primaryKeyword) {
    lines.push(`Primary Keyword: ${context.primaryKeyword}`);
  }
  if (context.brandName) {
    lines.push(`Brand / Site Name: ${context.brandName}`);
  }
  if (context.canonicalUrl) {
    lines.push(`Target URL: ${context.canonicalUrl}`);
  }
  if (context.audience) {
    lines.push(`Target Audience: ${context.audience}`);
  }
  if (context.tone) {
    lines.push(`Preferred Tone: ${context.tone}`);
  }
  if (context.angleNote) {
    lines.push(`Custom Angle / Instruction: ${context.angleNote}`);
  }
  if (context.summary) {
    lines.push(``, `Article Summary / Lead:`, context.summary.slice(0, 1200));
  }
  if (context.keyTakeaways && context.keyTakeaways.length > 0) {
    lines.push(
      ``,
      `Key Takeaways:`,
      ...context.keyTakeaways.slice(0, 8).map((t, i) => `${i + 1}. ${t}`),
    );
  }
  if (context.sectionHeadings && context.sectionHeadings.length > 0) {
    lines.push(
      ``,
      `Main Article Sections (H2):`,
      ...context.sectionHeadings.slice(0, 10).map((h) => `- ${h}`),
    );
  }

  lines.push(
    ``,
    `Follow the ${platform} 2026 rules strictly and return ONLY the valid JSON object matching the required schema.`,
  );

  return lines.join("\n");
}

// ============================================================================
// 4. BACKWARD-COMPATIBLE PLAIN-TEXT FORMATTER
// ============================================================================

/**
 * Converts any structured platform payload into a clean, ready-to-paste text string
 * for legacy single-field copy/export compatibility.
 */
export function formatStructuredPayloadToText(
  payload: StructuredSocialPayload,
  variationIndex = 0,
): string {
  switch (payload.platform) {
    case "LinkedIn":
    case "Facebook":
    case "Instagram":
    case "Threads": {
      const v =
        payload.variations[variationIndex] || payload.variations[0];
      if (!v) return "";
      if (v.fullText?.trim()) return v.fullText.trim();
      const tags =
        v.hashtags && v.hashtags.length > 0 ? `\n\n${v.hashtags.join(" ")}` : "";
      return `${v.hook}\n\n${v.body}\n\n${v.cta}${tags}`.trim();
    }
    case "X": {
      if (payload.threadPosts.length > 0) {
        return [
          ...payload.threadPosts,
          payload.replyLinkPost ? `\n[Reply Link]\n${payload.replyLinkPost}` : "",
        ]
          .filter(Boolean)
          .join("\n\n---\n\n");
      }
      return payload.standalonePosts[0]?.fullText || "";
    }
    case "Pinterest": {
      const p =
        payload.variations[variationIndex] || payload.variations[0];
      if (!p) return "";
      return [
        `Pin Title: ${p.pinTitle}`,
        `Board: ${p.boardName}`,
        ``,
        `Description:`,
        p.pinDescription,
        ``,
        `Alt Text: ${p.altText}`,
        `Tags: ${p.tags.join(", ")}`,
      ].join("\n");
    }
    case "Reddit": {
      const r =
        payload.variations[variationIndex] || payload.variations[0];
      if (!r) return "";
      return [
        `Subreddits: ${r.targetSubreddits.join(", ")}${r.suggestedFlair ? ` (Flair: ${r.suggestedFlair})` : ""}`,
        `Title: ${r.postTitle}`,
        ``,
        `TL;DR: ${r.tldr}`,
        ``,
        r.body,
        ``,
        r.discussionQuestion,
      ].join("\n");
    }
    case "Quora": {
      const q =
        payload.variations[variationIndex] || payload.variations[0];
      if (!q) return "";
      return [
        `Question: ${q.targetQuestion}`,
        ``,
        q.directAnswerLead,
        ``,
        q.structuredBody,
        q.softResourceMention ? `\n${q.softResourceMention}` : "",
      ].join("\n");
    }
    case "YouTube": {
      const chaptersText = payload.longFormScript.chapters
        .map(
          (ch) =>
            `[${ch.timestamp}] ${ch.heading}\nVisual: ${ch.visualCue}\nScript: ${ch.spokenScript}`,
        )
        .join("\n\n");
      return [
        `A/B Titles:\n${payload.abTitles.map((t, i) => `${i + 1}. ${t}`).join("\n")}`,
        ``,
        `=== LONG-FORM SCRIPT (${payload.longFormScript.estimatedDuration}) ===`,
        `[0:00 Hook]\n${payload.longFormScript.hook0to30s}`,
        ``,
        chaptersText,
        ``,
        `[Recap & CTA]\n${payload.longFormScript.recapAndCta}`,
        ``,
        `=== YOUTUBE DESCRIPTION ===`,
        payload.description.compiledText,
      ].join("\n");
    }
    case "TikTok": {
      const beats = payload.script30to60s
        .map(
          (b) =>
            `[${b.timeRange}] Shot: ${b.shotCue}\nOn-Screen: ${b.onScreenText}\nSpoken: ${b.spokenLine}`,
        )
        .join("\n\n");
      return [
        `=== 30-60s TIKTOK SCRIPT ===`,
        beats,
        ``,
        `=== CAPTION ===`,
        `${payload.caption}\n\n${payload.hashtags.join(" ")}`,
        ``,
        `Pinned Comment: ${payload.pinnedComment}`,
      ].join("\n");
    }
    case "Email": {
      const e =
        payload.variations[variationIndex] || payload.variations[0];
      if (!e) return "";
      return [
        `Subject: ${payload.abSubjectLines[0] || ""}`,
        `Preview Text: ${payload.previewText}`,
        ``,
        e.openingHook,
        ``,
        e.body,
        ``,
        `CTA: ${e.ctaLabel}`,
        ``,
        e.psLine,
      ].join("\n");
    }
  }
}
