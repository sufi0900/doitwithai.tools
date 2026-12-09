import { setAccountStorageIdentity } from "../lib/auth/session-isolation";
import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  STUDIO_SOCIAL_PLATFORM_KEYS,
  PLATFORM_RULE_SPECS,
  buildPlatformSystemPrompt,
  buildPlatformUserPrompt,
  formatStructuredPayloadToText,
  type LinkedInPlatformPayload,
} from "../lib/studio/social-prompts";
import {
  loadStructuredSocialRecord,
  saveStructuredSocialRecord,
  deleteStructuredSocialRecordsForSource,
} from "../lib/studio/structured-social-store";
import {
  SocialBrandIcon,
  getSocialBrandMeta,
} from "../features/studio/SocialBrandIcon";
import StudioSocialStructuredEditor from "../features/studio/StudioSocialStructuredEditor";
import StudioEmailStructuredPanel from "../features/studio/StudioEmailStructuredPanel";
import { DEFAULT_FLAGSHIP_BLOG_PROJECT } from "../lib/blog-writer/canonical-state";
import type { StudioSocialCampaignSource } from "../lib/studio/social-infographic-bridge";

const SAMPLE_SOURCE: StudioSocialCampaignSource = {
  id: DEFAULT_FLAGSHIP_BLOG_PROJECT.projectId,
  kind: "article",
  title: DEFAULT_FLAGSHIP_BLOG_PROJECT.projectTitle,
  primaryKeyword: DEFAULT_FLAGSHIP_BLOG_PROJECT.keywordCluster.primaryKeyword,
  siteUrl: DEFAULT_FLAGSHIP_BLOG_PROJECT.brandSiteUrl,
  articleStatus: "draft",
  updatedAtIso: DEFAULT_FLAGSHIP_BLOG_PROJECT.updatedAtIso,
  wordCount: 1600,
  project: DEFAULT_FLAGSHIP_BLOG_PROJECT,
};

test("Studio Social engine defines all 11 platform specs and prompt builders cleanly", () => {
  assert.equal(STUDIO_SOCIAL_PLATFORM_KEYS.length, 11);
  for (const key of STUDIO_SOCIAL_PLATFORM_KEYS) {
    assert.ok(PLATFORM_RULE_SPECS[key], `Missing rule spec for ${key}`);
    const sys = buildPlatformSystemPrompt(key);
    assert.ok(sys.length > 40, `System prompt missing for ${key}`);
    const usr = buildPlatformUserPrompt(key, {
      title: "AI Search Workflows in 2026",
      primaryKeyword: "ai seo workflow",
      brandName: "DoItWithAI",
      audience: "SaaS founders",
      tone: "practical",
    });
    assert.ok(usr.includes(key) && usr.includes("AI Search Workflows in 2026"));
  }
});

test("formatStructuredPayloadToText formats structured LinkedIn payload cleanly", () => {
  const payload: LinkedInPlatformPayload = {
    platform: "LinkedIn",
    variations: [
      {
        angleLabel: "Contrarian",
        hook: "Most content teams optimize for clicks instead of citations.",
        body: "Structure every H2 around verifiable benchmarks and clear direct answers.",
        cta: "Save this framework for your next editorial sprint.",
        hashtags: ["#AISEO", "#ContentStrategy"],
        firstComment: "Full checklist linked in our guide.",
      },
    ],
    carouselSlides: [
      {
        slideNumber: 1,
        headline: "Citation-First Writing",
        bullets: ["Lead with facts", "Add comparison tables"],
        speakerNote: "Opening slide",
      },
    ],
  };

  const formatted = formatStructuredPayloadToText(payload);
  assert.ok(formatted.includes("Most content teams optimize for clicks"));
  assert.ok(formatted.includes("#AISEO"));
});

test("structured-social-store handles SSR safely and round-trips localStorage save/load/delete", () => {
  assert.equal(loadStructuredSocialRecord("src-1", "LinkedIn"), null);

  const backing = new Map<string, string>();
  const globalObj = globalThis as unknown as {
    window?: { localStorage: Storage };
  };
  const prevWindow = globalObj.window;

  globalObj.window = {
    localStorage: {
      getItem: (k: string) => backing.get(k) ?? null,
      setItem: (k: string, v: string) => {
        backing.set(k, v);
      },
      removeItem: (k: string) => {
        backing.delete(k);
      },
      clear: () => backing.clear(),
      key: (i: number) => Array.from(backing.keys())[i] ?? null,
      get length() {
        return backing.size;
      },
    },
  };

  setAccountStorageIdentity(null);
  try {
    const samplePayload: LinkedInPlatformPayload = {
      platform: "LinkedIn",
      variations: [
        {
          angleLabel: "Playbook",
          hook: "3 steps to higher AI search visibility",
          body: "Audit structure, citations, and internal links together.",
          cta: "Try the checklist today.",
        },
      ],
    };

    const saved = saveStructuredSocialRecord(
      "proj-store-test",
      "LinkedIn",
      samplePayload,
      "manual",
    );
    assert.equal(saved.platform, "LinkedIn");
    const loaded = loadStructuredSocialRecord("proj-store-test", "LinkedIn");
    assert.ok(loaded);
    assert.equal(loaded.payload.platform, "LinkedIn");

    deleteStructuredSocialRecordsForSource("proj-store-test");
    assert.equal(loadStructuredSocialRecord("proj-store-test", "LinkedIn"), null);
  } finally {
    if (prevWindow === undefined) delete globalObj.window;
    else globalObj.window = prevWindow;
  }
});

test("SocialBrandIcon, StudioSocialStructuredEditor, and StudioEmailStructuredPanel render cleanly via SSR", () => {
  for (const ch of ["Instagram", "LinkedIn", "TikTok", "Quora", "YouTube"]) {
    const meta = getSocialBrandMeta(ch);
    assert.ok(meta.color.startsWith("#"));
    const iconHtml = renderToStaticMarkup(
      React.createElement(SocialBrandIcon, { channel: ch, withBadge: true }),
    );
    assert.ok(iconHtml.includes("<svg"));
  }

  const socialHtml = renderToStaticMarkup(
    React.createElement(StudioSocialStructuredEditor, {
      channel: "TikTok",
      source: SAMPLE_SOURCE,
      brandName: "DoItWithAI",
      onSyncCaptionText: () => {},
    }),
  );
  assert.ok(socialHtml.length > 80);

  const emailHtml = renderToStaticMarkup(
    React.createElement(StudioEmailStructuredPanel, {
      source: SAMPLE_SOURCE,
      brandName: "DoItWithAI",
      onApplyToEditor: () => {},
    }),
  );
  assert.ok(emailHtml.length > 80);
});
