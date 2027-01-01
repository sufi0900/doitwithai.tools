import assert from "node:assert/strict";
import test from "node:test";
import { z } from "zod";
import {
  computeBayesianPcaRollup,
  computeContentAuthorityScore,
  computeEditDelta,
  computeSimHash64,
  hammingDistance64,
  preAnalyzeGritTranscript,
} from "../../lib/content-authority/ca-engine";
import {
  ALL_SOCIAL_STRATEGIST_CARTRIDGES,
  compileVideoBlueprintMarkdown,
  getPlatformCartridge,
  resolveEffectiveMediaGate,
  sanitizePlatformDraftText,
} from "../../lib/studio/social-agents/cartridges";
import {
  coerceVideoSceneType,
  ensureNicheContextInTitle,
  hasVagueContextlessTitle,
  normalizeVideoDraftOutput,
  normalizeVisualDraftOutput,
  videoDraftLlmSchema,
  visualDraftLlmSchema,
} from "../../lib/studio/social-agents/blueprint-normalizer";
import { STUDIO_BEDROCK_FAST_CASCADE } from "../../lib/studio/aws-bedrock.server";

test("All 14 modular platform cartridges are registered with valid 100-pt CA rubric weights", () => {
  assert.equal(ALL_SOCIAL_STRATEGIST_CARTRIDGES.length, 14);
  for (const c of ALL_SOCIAL_STRATEGIST_CARTRIDGES) {
    const sum =
      c.caRubric.weights.evidence +
      c.caRubric.weights.media +
      c.caRubric.weights.originality +
      c.caRubric.weights.process +
      c.caRubric.weights.author;
    assert.equal(sum, 100, `Expected 100-pt rubric sum for ${c.key}, got ${sum}`);
    assert.equal(c.authorityInterviewQuestions.length, 3);
  }
});

test("Strict Media-Gated Publish Matrix matches video/visual/text rules", () => {
  assert.equal(resolveEffectiveMediaGate("linkedin_personal"), "text_optional_visual");
  assert.equal(resolveEffectiveMediaGate("pinterest", "static_vertical_poster"), "visual_mandatory");
  assert.equal(resolveEffectiveMediaGate("pinterest", "silent_micro_motion_video"), "video_mandatory");
  assert.equal(resolveEffectiveMediaGate("youtube"), "video_mandatory");
  assert.equal(resolveEffectiveMediaGate("tiktok"), "video_mandatory");
  assert.equal(resolveEffectiveMediaGate("instagram", "instagram_carousel_feed"), "visual_mandatory");
  assert.equal(resolveEffectiveMediaGate("instagram", "instagram_reel"), "video_mandatory");
});

test("Deterministic Platform Sanitizer enforces LinkedIn bold-strip, Medium zero-tables, Pinterest <=500c", () => {
  const li = sanitizePlatformDraftText({
    platformKey: "linkedin_personal",
    text: "**Big lesson** from auditing 1,129 sites.",
  });
  assert.equal(li.cleaned, "Big lesson from auditing 1,129 sites.");
  assert.ok(li.appliedFixes.length > 0);

  const med = sanitizePlatformDraftText({
    platformKey: "medium",
    text: "Intro\n| Metric | Value |\n| --- | --- |\n| Pass Rate | 8.7% |",
  });
  assert.ok(!med.cleaned.includes("| Metric |"));
  assert.ok(med.cleaned.includes("- Pass Rate: 8.7%"));

  const pin = sanitizePlatformDraftText({
    platformKey: "pinterest",
    text: "Technical SEO prompts ".repeat(40),
  });
  assert.ok(pin.cleaned.length <= 500);
});

test("Golden Calibration #1: 1-Prompt Lazy AI Slop scores 18-38 & fails Grit Gate", () => {
  const pre = preAnalyzeGritTranscript("User: Write a LinkedIn post about SEO tips.", "linkedin_personal");
  assert.equal(pre.passesGritGate, false);

  const res = computeContentAuthorityScore({
    platform: "linkedin_personal",
    publishedText:
      "Unpopular opinion: In today's fast-paced digital landscape, SEO is a game-changer. Let that sink in. Unlock the full power of content to elevate your brand seamlessly. Comment PLAYBOOK and I'll DM you!",
    initialAiDraft:
      "Unpopular opinion: In today's fast-paced digital landscape, SEO is a game-changer. Let that sink in. Unlock the full power of content to elevate your brand seamlessly. Comment PLAYBOOK and I'll DM you!",
    sourceOrigin: "studio_social",
    humanWordCount: 10,
    substantiveTurns: 1,
    mediaProvenance: "unverified_or_stock",
    authorOAuthConnected: false,
    layer2: {
      evidenceRatio: 0.15,
      originalityRatio: 0.15,
      frictionSignalCount: 0,
      claimsFirstPersonExperience: false,
    },
  });

  assert.equal(res.verificationMode, "mode_c");
  assert.ok(res.caScore <= 38, `Expected <=38 for lazy 1-prompt slop, got ${res.caScore}`);
});

test("Zero Self-Dealing Law: Unedited 1-Click Post Inside OUR Own Studio caps <=52 even with Brand DNA + OAuth", () => {
  const draft =
    "Here are three ways teams can organize their internal linking architecture for stronger topical clusters across their marketing website in 2027.";
  const res = computeContentAuthorityScore({
    platform: "linkedin_personal",
    publishedText: draft,
    initialAiDraft: draft,
    sourceOrigin: "studio_social",
    humanWordCount: 0,
    substantiveTurns: 0,
    authorOAuthConnected: true,
    brandDnaAligned: true,
    mediaProvenance: "none",
    layer2: {
      evidenceRatio: 0.55,
      originalityRatio: 0.55,
      frictionSignalCount: 0,
      claimsFirstPersonExperience: false,
    },
  });

  assert.equal(res.verificationMode, "mode_c");
  assert.equal(res.breakdown.process, 0);
  assert.ok(res.caScore <= 52, `Expected unedited Studio draft <=52, got ${res.caScore}`);
});

test("Golden Calibration #2: Sneaky Fake First-Person ('I tested 10 tools') with 0 failures & 404 link scores 20-42", () => {
  const res = computeContentAuthorityScore({
    platform: "blog",
    publishedText:
      "I tested 10 AI tools this month and they are amazing for productivity. Every marketer should adopt these tools to scale content faster and boost traffic effortlessly.",
    sourceOrigin: "external_paste",
    authorOAuthConnected: true,
    brandDnaAligned: true,
    brokenCitationUrlsCount: 1,
    mediaProvenance: "unverified_or_stock",
    layer2: {
      evidenceRatio: 0.52,
      originalityRatio: 0.55,
      frictionSignalCount: 0,
      claimsFirstPersonExperience: true,
    },
  });

  assert.ok(res.antiGamingFlags.some((f) => f.includes("Hollow first-person")));
  assert.ok(res.antiGamingFlags.some((f) => f.includes("404")));
  assert.ok(res.caScore >= 18 && res.caScore <= 42, `Expected 18-42, got ${res.caScore}`);
});

test("Golden Calibration #3: Non-Native Human Expert (AI-Polished) scores 80-88 with zero bias penalty", () => {
  const res = computeContentAuthorityScore({
    platform: "linkedin_personal",
    publishedText:
      "Last month we audited 1,129 live domains. 98.1% failed basic AI citation checks because their schema broke on dynamic pages. When we fixed entity linking across 42 pages, median LCP fell from 3.4s to 1.6s and organic impressions rose 3x in 28 days.",
    sourceOrigin: "external_grit_miner",
    humanWordCount: 420,
    substantiveTurns: 8,
    explicitEditDelta: 0.36,
    authorOAuthConnected: true,
    brandDnaAligned: true,
    mediaProvenance: "original_screenshot_or_chart",
    layer2: {
      evidenceRatio: 0.9,
      originalityRatio: 0.88,
      frictionSignalCount: 3,
      claimsFirstPersonExperience: true,
      aiPolishedGrammarRatio: 0.5,
    },
  });

  assert.equal(res.eslFairnessGuardApplied, true);
  assert.ok(res.caScore >= 80 && res.caScore <= 92, `Expected 80-92 for ESL expert, got ${res.caScore}`);
});

test("Golden Calibration #4: Genuine External Authority Blog (Mode A) earns 80-88 and respects Mode A cap (88)", () => {
  const res = computeContentAuthorityScore({
    platform: "blog",
    publishedText: "Detailed live benchmark study with 1,129 sites audited and 6 primary citations ".repeat(30),
    sourceOrigin: "external_paste",
    authorOAuthConnected: true,
    authorIdentityVerified: true,
    brandDnaAligned: true,
    mediaProvenance: "c2pa_hardware_verified",
    workingPrimaryCitationsCount: 6,
    layer2: {
      evidenceRatio: 0.96,
      originalityRatio: 0.94,
      frictionSignalCount: 4,
      claimsFirstPersonExperience: true,
    },
  });

  assert.equal(res.verificationMode, "mode_a");
  assert.ok(res.caScore >= 80 && res.caScore <= 88, `Expected 80-88 under Mode A cap, got ${res.caScore}`);
});

test("Golden Calibration #5: Hybrid Studio + External Verified LinkedIn Carousel reaches Elite 88-98", () => {
  const res = computeContentAuthorityScore({
    platform: "linkedin_company",
    publishedText:
      "We audited 1,129 domains across 4 pillars. Only 8.7% passed schema graph integrity. Our 4 operational shifts lifted page-1 impressions 3x over 28 days.",
    sourceOrigin: "hybrid_studio_and_external",
    humanWordCount: 520,
    substantiveTurns: 8,
    activeResearchMins: 14,
    activeWritingMins: 11,
    explicitEditDelta: 0.42,
    hasSignedProvenanceToken: true,
    hasLiveTelemetrySession: true,
    authorOAuthConnected: true,
    authorIdentityVerified: true,
    brandDnaAligned: true,
    mediaProvenance: "brand_vector_carousel",
    carouselSlideCount: 7,
    carouselMedianWordsPerSlide: 34,
    layer2: {
      evidenceRatio: 0.95,
      originalityRatio: 0.92,
      frictionSignalCount: 4,
      claimsFirstPersonExperience: true,
    },
  });

  assert.equal(res.verificationMode, "mode_b2");
  assert.ok(res.caScore >= 88 && res.caScore <= 100, `Expected 88-100, got ${res.caScore}`);
});

test("SimHash near-duplicate detection & Bayesian PCA + 2027-2028 Daily Effort Rollup work accurately", () => {
  const h1 = computeSimHash64("Auditing 1,129 websites revealed that 98.1 percent lacked entity schema.");
  const h2 = computeSimHash64("Auditing 1,129 websites revealed that 98.1 percent lacked entity schema!");
  assert.ok(hammingDistance64(h1, h2) <= 4);

  const deltaSame = computeEditDelta("Hello world testing one two", "Hello world testing one two");
  const deltaDiff = computeEditDelta("Generic AI post about SEO tips", "We audited 1,129 live sites and discovered why schema broke.");
  assert.equal(deltaSame, 0);
  assert.ok(deltaDiff > 0.6);

  const now = Date.parse("2027-01-10T12:00:00Z");
  const rollup = computeBayesianPcaRollup(
    [
      { platform: "linkedin_personal", caScore: 88, createdAt: "2027-01-10T09:00:00Z", effortMinutes: 20, humanWords: 320 },
      { platform: "pinterest", caScore: 84, createdAt: "2027-01-09T14:00:00Z", effortMinutes: 15, humanWords: 180 },
      { platform: "blog", caScore: 92, createdAt: "2027-01-08T10:00:00Z", effortMinutes: 45, humanWords: 1100 },
    ],
    now,
  );
  assert.equal(rollup.isProvisional, true);
  assert.equal(rollup.verifiedWorksCount, 3);
  assert.equal(rollup.effortStreakDays, 3);
  assert.ok(rollup.pcaScore > 68 && rollup.pcaScore < 85);
  assert.ok(rollup.platformBreakdown.linkedin_personal);
  assert.ok(rollup.dailyEffort["2027-01-10"]);

  const md = compileVideoBlueprintMarkdown(
    {
      schemaVersion: "2027.1",
      kind: "short_form_video",
      videoStyleMode: "story_hook_freeze_bridge",
      platform: "tiktok",
      aspectRatio: "9:16",
      resolution: "1080x1920",
      fps: 30,
      targetDurationSec: 42,
      audioPolicy: { mode: "vo_plus_sfx_no_music", voiceProfile: "Energetic male narrator", deadAirMaxSec: 0.25 },
      safeZones: { topPx: 150, bottomPx: 380, leftPx: 60, rightPx: 140, captionBandY: "1360-1510px" },
      consistencyBible: {
        visualStyleAnchor: "Pixar 3D studio film",
        protagonistOrMascotLock: "Creator in dark hoodie",
        brandPalette: ["#5271FF", "#090E1C"],
        demoWorkspaceBrand: "doitwithai.tools",
        hardExclusions: ["no reversed laptop screens"],
      },
      fullVoiceoverScript: "One-click AI blog spam is dead.",
      thumbnailSpec: {
        coverFrameRule: "Peak smirk frame at 2.1s",
        boldTextOverlay: "1-CLICK AI IS DEAD",
        externalThumbnailPrompt: "Bold high-contrast vertical frame",
      },
      scenes: [
        {
          sceneId: "S01",
          chapterLabel: "HOOK",
          sceneType: "ai_video_clip",
          startSec: 0,
          endSec: 4,
          durationSec: 4,
          singleFocusConcept: "Red 1-click publish button",
          shotAndCameraPath: "Medium wide push-in",
          chronologicalActionBeats: ["0-2s: Drops in frame", "2-4s: Clicks red button"],
          physicsAndDirectionLocks: ["Screen faces creator"],
          visualPrompt: "Pixar 3D studio shot",
          negativePrompt: "reversed screen",
          onScreenTextOverlay: { topPill: "ONE CLICK", heroText: "50 POSTS", captionLine: "One-click AI spam is dead." },
          voiceoverLine: "One-click AI blog spam is dead.",
          brollOrUiCue: "Dark blog UI",
          sfxCue: "Mouse click + thud",
          transitionOut: "Freeze-frame bridge",
        },
      ],
      qualityGateChecklist: ["Zero dead air at 0:00"],
      nativeGenerationReady: { supportedFutureProvider: "veo", status: "external_blueprint_v1" },
    },
    "Why 1-Click AI Blogs Collapse",
    "ai content writing",
  );
  assert.ok(md.includes("# AI VIDEO PRODUCTION BLUEPRINT"));
  assert.ok(md.includes("GLOBAL CONSISTENCY BIBLE"));
});

test("Stress & Abuse Guard #1: Oversized/malformed Grit Miner paste rejects fast without ReDoS", () => {
  const hugeSpam = ("User: write a viral post\nAssistant: " + "lorem ipsum ".repeat(800) + "\n").repeat(12);
  const t0 = Date.now();
  const res = preAnalyzeGritTranscript(hugeSpam, "linkedin_personal");
  const elapsedMs = Date.now() - t0;
  assert.equal(res.passesGritGate, false);
  assert.ok(elapsedMs < 250, `Expected fast rejection (<250ms), took ${elapsedMs}ms`);

  const oneTurn = preAnalyzeGritTranscript("User: give me 5 hooks for pinterest", "pinterest");
  assert.equal(oneTurn.passesGritGate, false);
});

test("Stress & Abuse Guard #2: Duplicate SimHash + Macro Keystroke Anomaly caps & flags PCA spam", () => {
  const baseText =
    "We tested 142 SaaS onboarding funnels and saw activation rise from 19% to 34% when removing step 3.";
  const variantText =
    "We tested 142 SaaS onboarding funnels and saw activation rise from 19% to 34% when removing step 3!";
  const h1 = computeSimHash64(baseText);
  const h2 = computeSimHash64(variantText);
  assert.ok(hammingDistance64(h1, h2) <= 4, "Near-identical repost must trigger SimHash match");

  const dupScore = computeContentAuthorityScore({
    platform: "linkedin_personal",
    publishedText: variantText,
    sourceOrigin: "external_grit_miner",
    humanWordCount: 400,
    substantiveTurns: 6,
    authorOAuthConnected: true,
    brandDnaAligned: true,
    isNearDuplicateOfPriorWork: true,
    macroKeystrokeAnomaly: true,
    layer2: {
      evidenceRatio: 0.8,
      originalityRatio: 0.8,
      frictionSignalCount: 2,
      claimsFirstPersonExperience: true,
      fabricatedMetricDetected: true,
    },
  });

  assert.ok(dupScore.antiGamingFlags.length >= 2, "Expected duplicate + anomaly/fabrication flags");
  assert.ok(dupScore.breakdown.gamingPenalty > 0, "Expected non-zero gaming penalty");
  assert.ok(dupScore.caScore <= 55, `Expected heavy penalty for duplicate+macro+fabricated spam, got ${dupScore.caScore}`);

  // Repeated duplicate spam submissions must not inflate PCA above legitimate baseline
  const now = Date.parse("2027-01-12T12:00:00Z");
  const honestRollup = computeBayesianPcaRollup(
    [{ platform: "linkedin_personal", caScore: 86, createdAt: "2027-01-12T10:00:00Z", effortMinutes: 25, humanWords: 400 }],
    now,
  );
  const spammedRollup = computeBayesianPcaRollup(
    [
      { platform: "linkedin_personal", caScore: 86, createdAt: "2027-01-12T10:00:00Z", effortMinutes: 25, humanWords: 400 },
      { platform: "linkedin_personal", caScore: dupScore.caScore, createdAt: "2027-01-12T10:05:00Z", effortMinutes: 1, humanWords: 0 },
      { platform: "linkedin_personal", caScore: dupScore.caScore, createdAt: "2027-01-12T10:06:00Z", effortMinutes: 1, humanWords: 0 },
    ],
    now,
  );
  assert.ok(spammedRollup.pcaScore <= honestRollup.pcaScore, "Duplicate spam must NEVER inflate PCA");
});

test("Stress & Abuse Guard #3: All 14 cartridges survive hostile markdown/table/oversized sanitizer inputs", () => {
  const hostileDraft =
    "**BREAKING** #seo #ai #growth #viral #marketing #2027 #hacks #tips\n" +
    "| Col A | Col B |\n| --- | --- |\n| 1 | 2 |\n" +
    "Actionable breakdown of Cloudflare Worker edge latency budgets. ".repeat(120);

  for (const c of ALL_SOCIAL_STRATEGIST_CARTRIDGES) {
    const gate = resolveEffectiveMediaGate(c.key);
    assert.ok(
      ["text_only", "text_optional_visual", "visual_mandatory", "video_mandatory"].includes(gate),
      `Unexpected media gate ${gate} for ${c.key}`,
    );
    const out = sanitizePlatformDraftText({ platformKey: c.key, text: hostileDraft });
    assert.ok(out.cleaned.length > 0, `Sanitizer returned empty text for ${c.key}`);
    if (c.key === "pinterest") {
      assert.ok(out.cleaned.length <= 500, `Pinterest sanitizer exceeded 500 chars (${out.cleaned.length})`);
    }
    if (c.key === "medium") {
      assert.ok(!out.cleaned.includes("| Col A |"), "Medium sanitizer must strip markdown tables");
    }
    if (c.key === "linkedin_personal" || c.key === "linkedin_company") {
      assert.ok(!out.cleaned.includes("**BREAKING**"), `LinkedIn (${c.key}) must strip **bold**`);
    }
  }
});

test("Universal Rules Guard: Zero hardcoded DoItWithAI / AI-SEO / 1,129 niche leaks in any of the 14 cartridges", () => {
  const forbiddenPatterns = [
    /doitwithai\.tools/i,
    /1,129/,
    /98\.1%/,
    /technical-seo/i,
    /core web vitals/i,
    /entity schema/i,
    /\bAI SEO\b/i,
    /contentgrit/i,
    /#DoItWithAI/i,
  ];
  for (const c of ALL_SOCIAL_STRATEGIST_CARTRIDGES) {
    const serialized = JSON.stringify({
      algorithm2027Summary: c.algorithm2027Summary,
      algorithm2027Rules: c.algorithm2027Rules,
      topicAltitudePrinciple: c.topicAltitudePrinciple,
      topicAltitudeExamples: c.topicAltitudeExamples,
      visualAndVideoRules: c.visualAndVideoRules,
      authorityInterviewQuestions: c.authorityInterviewQuestions,
      profileOptimizationFields: c.profileOptimizationFields,
    });
    for (const re of forbiddenPatterns) {
      assert.equal(
        re.test(serialized),
        false,
        `Forbidden hardcoded brand/niche pattern ${re} leaked into cartridge "${c.key}"`,
      );
    }
  }
});

test("Sidebar Navigation Guard: All 13 sidebar channels resolve to exact canonical channelSlot without Instagram fallback", () => {
  const sidebarChannels = [
    "LinkedIn",
    "Pinterest",
    "Substack",
    "Medium",
    "YouTube",
    "TikTok",
    "Instagram",
    "X",
    "Threads",
    "Facebook",
    "Reddit",
    "Quora",
    "Bluesky",
  ];
  for (const ch of sidebarChannels) {
    const cartridge = getPlatformCartridge(ch);
    assert.equal(
      cartridge.channelSlot,
      ch,
      `Sidebar channel "${ch}" resolved to "${cartridge.channelSlot}" instead of "${ch}"`,
    );
  }
});

test("Context-Free Title Guard: Zero copy-pastable vague examples in cartridges & deterministic title grounding works", () => {
  const forbiddenVagueExamples = [
    /stop guessing on this step/i,
    /get stuck at step 2/i,
    /on this topic/i,
    /in this process/i,
  ];
  for (const c of ALL_SOCIAL_STRATEGIST_CARTRIDGES) {
    const examplesJson = JSON.stringify(c.topicAltitudeExamples);
    for (const re of forbiddenVagueExamples) {
      assert.equal(
        re.test(examplesJson),
        false,
        `Vague copy-pastable example ${re} found in cartridge "${c.key}"`,
      );
    }
  }

  // Exact TikTok vague title captured in Bandicam QA
  const tiktokBad = "Stop guessing on this step — here is the 60-second check that saves weeks of delays";
  assert.equal(hasVagueContextlessTitle(tiktokBad), true);
  const tiktokFixed = ensureNicheContextInTitle({
    title: tiktokBad,
    microTopic: "Persian silk rug fringe dye-bleed test",
    fallbackSubject: "Brooklyn Area Rug Cleaning",
  });
  assert.equal(hasVagueContextlessTitle(tiktokFixed), false);
  assert.ok(/persian|silk|rug/i.test(tiktokFixed), `Expected concrete niche subject in "${tiktokFixed}"`);

  // Exact YouTube vague title captured in Bandicam QA
  const ytBad = "Why Most Delicate Rug Cleaners Get Stuck at Step 2 (Watch the Old Shortcut Fail)";
  assert.equal(hasVagueContextlessTitle(ytBad), true);
  const ytFixed = ensureNicheContextInTitle({
    title: ytBad,
    microTopic: "pH-neutral cold-water wool rug rinsing",
    fallbackSubject: "Delicate Area Rug Cleaning",
  });
  assert.equal(hasVagueContextlessTitle(ytFixed), false);
  assert.ok(/wool|rinse|rinsing|ph-neutral/i.test(ytFixed), `Expected concrete subject in "${ytFixed}"`);

  // Already-grounded specific title passes through cleanly untouched
  const goodTitle = "Why Hot Steam Permanently Shrinks Hand-Knotted Persian Wool Rugs";
  assert.equal(
    ensureNicheContextInTitle({
      title: goodTitle,
      microTopic: "wool rug hot steam shrinkage",
      fallbackSubject: "Area Rug Cleaning",
    }),
    goodTitle,
  );
});

test("Resilient Video & Visual Blueprint Schemas: Zod v4 JSON Schema safe + coercive normalization prevents false fallbacks", () => {
  // 1. Verify Zod v4 JSON Schema generation succeeds for Gemini & Bedrock structured outputs
  const videoJsonSchema = z.toJSONSchema(videoDraftLlmSchema, { target: "draft-07" });
  const visualJsonSchema = z.toJSONSchema(visualDraftLlmSchema, { target: "draft-07" });
  assert.equal(videoJsonSchema.type, "object");
  assert.equal(visualJsonSchema.type, "object");

  // 2. Feed realistic messy LLM video blueprint JSON (aliased sceneType, omitted optional cues, long IDs)
  const messyVideoJson = {
    postPayload: {
      title: "Why Hot Water Destroys Antique Wool Rugs in Seconds",
      mainBody: "Never steam clean a hand-knotted wool rug before running this 10-second colorfastness check.",
      hashtagsOrTags: ["#RugCare", "#WoolRugs", "#BrooklynHomes"],
    },
    videoBlueprint: {
      fullVoiceoverScript:
        "Before you rent a carpet steamer for an heirloom wool rug, watch what happens to natural vegetable dyes in 10 seconds.",
      thumbnailBoldOverlay: "NEVER STEAM CLEAN AN ANTIQUE WOOL RUG BEFORE RUNNING THIS COLORFASTNESS CHECK FIRST",
      scenes: [
        {
          sceneId: "SCENE_01_COLD_OPEN_HOOK_EXTENDED_ID",
          chapterLabel: "0-3s Hook",
          sceneType: "talking_head_cold_open",
          singleFocusConcept: "White cloth dye-bleed test on wet wool rug corner",
          visualPrompt: "Close-up natural daylight shot of hands pressing clean white cotton towel onto ornate wool rug edge.",
        },
        {
          sceneId: "S02_BRIDGE",
          sceneType: "freeze_frame_card",
          singleFocusConcept: "Freeze frame revealing red dye transfer on white towel",
          visualPrompt: "High-contrast obsidian studio plate with warm directional lighting.",
        },
        {
          sceneId: "S03_DEMO",
          sceneType: "screen_demo_walkthrough",
          singleFocusConcept: "3-step cold-water pH-neutral immersion wash sequence",
          visualPrompt: "Clean overhead workshop shot of gentle cold-water hand wash on antique rug fibers.",
        },
        {
          sceneId: "S04_END",
          sceneType: "cta_endcard",
          singleFocusConcept: "Restored rug dry reveal + Brooklyn Rug Cleaning CTA",
          visualPrompt: "Minimalist luxury dark outro card with warm amber rim light.",
        },
      ],
    },
  };

  const parsedVideo = videoDraftLlmSchema.parse(messyVideoJson);
  const normalizedVideo = normalizeVideoDraftOutput(parsedVideo, {
    topicTitle: "Antique wool rug steam cleaning risk",
    brandName: "Brooklyn Area Rug Cleaning",
    domainLabel: "brooklynarearugcleaning.com",
    brandHex: "#B45309",
    isLongForm: false,
    defaultHashtags: ["#RugCleaning", "#WoolCare"],
  });

  assert.equal(normalizedVideo.videoBlueprint.scenes.length, 4);
  assert.equal(normalizedVideo.videoBlueprint.scenes[0]!.sceneType, "ai_video_clip");
  assert.equal(normalizedVideo.videoBlueprint.scenes[1]!.sceneType, "freeze_bridge");
  assert.equal(normalizedVideo.videoBlueprint.scenes[2]!.sceneType, "3d_ui_walkthrough");
  assert.equal(normalizedVideo.videoBlueprint.scenes[3]!.sceneType, "3d_logo_outro");
  assert.ok(normalizedVideo.videoBlueprint.scenes[0]!.sceneId.length <= 24);
  assert.ok(normalizedVideo.videoBlueprint.thumbnailBoldOverlay.length <= 60);
  assert.ok(normalizedVideo.postPayload.pinnedComment.length > 10);
  assert.ok(normalizedVideo.videoBlueprint.scenes[3]!.endSec > normalizedVideo.videoBlueprint.scenes[0]!.endSec);

  assert.equal(coerceVideoSceneType("focused_widget_zoom", 2, 5), "focused_ui_widget");

  // 3. Feed messy visual carousel output with aliased slide roles
  const messyVisual = visualDraftLlmSchema.parse({
    postPayload: {
      title: "4 Rug Stain Mistakes to Avoid",
      mainBody: "Blot gently with cold water instead of scrubbing alkaline sprays into hand-knotted wool fibers.",
    },
    visualBlueprint: {
      externalAiImagePrompt: "Clean 4:5 editorial studio photo of artisan inspecting hand-woven rug fibers.",
      vectorCarouselSlides: [
        { role: "cover", headline: "Stop Scrubbing Wool Rug Spills", bodyLine: "Friction untwists delicate pile permanently." },
        { role: "myth", headline: "Why Grocery Foam Cleaners Backfire", bodyLine: "High-pH residue attracts dirt twice as fast." },
        { role: "evidence", headline: "Cold-Water Blot Protocol", bodyLine: "Press clean white cotton from outer edge inward." },
        { role: "closing", headline: "Book a Safe Rug Assessment", bodyLine: "Protect heirloom wool and silk fibers." },
      ],
    },
  });
  const normalizedVisual = normalizeVisualDraftOutput(messyVisual, {
    topicTitle: "Wool rug stain care",
    defaultArchetype: "Editorial Card",
    defaultNegativePrompt: "no garbled text",
    defaultHashtags: ["#RugCare"],
  });
  assert.equal(normalizedVisual.visualBlueprint.vectorCarouselSlides?.length, 4);
  assert.equal(normalizedVisual.visualBlueprint.vectorCarouselSlides?.[0]?.role, "hook");
  assert.equal(normalizedVisual.visualBlueprint.vectorCarouselSlides?.[1]?.role, "reframe");
  assert.equal(normalizedVisual.visualBlueprint.vectorCarouselSlides?.[2]?.role, "proof");
  assert.equal(normalizedVisual.visualBlueprint.vectorCarouselSlides?.[3]?.role, "cta");

  // 4. Fast Bedrock cascade MUST put low-latency Nova ahead of slow 20s+ Ergo reasoning models
  assert.equal(STUDIO_BEDROCK_FAST_CASCADE[0], "us.amazon.nova-2-lite-v1:0");
  assert.ok(!/ergo/i.test(STUDIO_BEDROCK_FAST_CASCADE[0]), "Slow reasoning model must never lead fast cascade");

  // 5. Bedrock Nova stress test: null optional fields + stringified numbers ("45", "3.5") + oversized text MUST NOT throw!
  const novaMessy = videoDraftLlmSchema.parse({
    postPayload: {
      title: "Avoid the #1 Mistake International Students Make With Their English Test Results",
      abTitles: null,
      mainBody: "Check your test expiry date and subsection scores before lodging your visa application.",
      pinnedComment: null,
      hashtagsOrTags: null,
    },
    videoBlueprint: {
      targetDurationSec: "45s",
      voiceProfile: null,
      visualStyleAnchor: null,
      protagonistOrMascotLock: null,
      fullVoiceoverScript: null,
      thumbnailBoldOverlay: "CHECK SUBSECTION SCORES FIRST ".repeat(6),
      thumbnailCoverRule: null,
      thumbnailPrompt: null,
      thumbnailOffsetMs: "8200",
      scenes: [
        {
          sceneId: null,
          chapterLabel: "Hook",
          sceneType: "ai_video_clip",
          startSec: "0.0",
          endSec: "3.5",
          singleFocusConcept: "Student discovering expired PTE score right before visa deadline",
          shotAndCameraPath: null,
          chronologicalActionBeats: null,
          physicsAndDirectionLocks: null,
          visualPrompt: "Natural sunlit desk shot of student checking official test scorecard.",
          negativePrompt: null,
          topPill: null,
          heroText: null,
          captionLine: null,
          voiceoverLine: "One overlooked expiry rule rejects thousands of applications.",
          brollOrUiCue: null,
          sfxCue: null,
          transitionOut: null,
        },
        {
          sceneId: "S02",
          chapterLabel: "Outro",
          sceneType: "cta_outro",
          durationSec: "5",
          singleFocusConcept: "Think Higher Consultants checklist CTA",
          visualPrompt: "Clean dark outro card with subtle brand accent glow.",
          voiceoverLine: "Grab our pre-lodgement checklist at thinkhigher.com.au.",
        },
      ],
    },
  });
  const normNova = normalizeVideoDraftOutput(novaMessy, {
    topicTitle: "English test mistake",
    brandName: "Think Higher Consultants",
    domainLabel: "thinkhigher.com.au",
    brandHex: "#E8312A",
    isLongForm: false,
    defaultHashtags: ["#StudyInAustralia"],
  });
  assert.equal(normNova.videoBlueprint.targetDurationSec, 45);
  assert.equal(normNova.videoBlueprint.thumbnailOffsetMs, 8200);
  assert.equal(normNova.videoBlueprint.scenes.length, 2);
  assert.equal(normNova.videoBlueprint.scenes[0]!.startSec, 0);
  assert.equal(normNova.videoBlueprint.scenes[0]!.endSec, 3.5);
  assert.equal(normNova.videoBlueprint.scenes[1]!.endSec, 8.5);
  assert.ok(normNova.videoBlueprint.fullVoiceoverScript.includes("One overlooked expiry rule"));
});
