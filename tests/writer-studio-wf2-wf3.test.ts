import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import ReactDOMServer from "react-dom/server";
import { analyzeBrandVoiceSample } from "../features/writer-workspace/competitor-tools/brand-voice-dna";
import { BrandVoiceDnaCard } from "../features/writer-workspace/competitor-tools/BrandVoiceDnaCard";
import {
  BatchTopicQueuePanel,
  MAX_BATCH_TOPICS,
  parseBatchTopicInput,
} from "../features/writer-workspace/competitor-tools/BatchTopicQueuePanel";
import {
  AiCitationSnippetPreview,
  extractDirectAnswerCandidate,
} from "../features/writer-workspace/competitor-tools/AiCitationSnippetPreview";

test("analyzeBrandVoiceSample extracts POV, sentence rhythm, contractions, and prompt directive", () => {
  const sample =
    "You don't need bloated dashboards to rank. Keep your headings sharp. Back every claim with real numbers like 92% coverage. Your readers will notice immediately.";
  const profile = analyzeBrandVoiceSample(sample, "Founder Direct");
  assert.equal(profile.name, "Founder Direct");
  assert.equal(profile.pov, "second-person");
  assert.equal(profile.sentenceRhythm, "crisp-short");
  assert.equal(profile.usesContractions, true);
  assert.ok(profile.toneDescriptors.includes("Evidence-Driven"));
  assert.ok(profile.promptDirective.includes("Founder Direct"));
});

test("parseBatchTopicInput deduplicates keywords, parses CSV fields, and enforces 20-topic cap", () => {
  const lines = [
    "what is ai seo, English, Guide",
    "What Is AI SEO, French, Duplicate",
    "json-ld schema checklist, Spanish, Technical",
    ...Array.from({ length: 25 }, (_, i) => `topic keyword number ${i + 1}`),
  ].join("\n");

  const items = parseBatchTopicInput(lines, "English");
  assert.equal(items.length, MAX_BATCH_TOPICS);
  assert.equal(items[0]?.keyword, "what is ai seo");
  assert.equal(items[0]?.intent, "Guide");
  assert.equal(items[1]?.language, "Spanish");
});

test("extractDirectAnswerCandidate scores optimal 35-65 word lead blocks accurately", () => {
  const optimalText =
    "# What Is AI SEO?\n\nAI SEO aligns technical crawlability, structured entity markup, and verifiable first-party evidence so both traditional search engines and generative AI assistants such as Google AI Overviews, ChatGPT, and Perplexity can accurately extract, trust, and cite your page for high-intent reader queries without relying on outdated keyword stuffing tactics.";
  const res = extractDirectAnswerCandidate(optimalText);
  assert.equal(res.status, "optimal");
  assert.ok(res.wordCount >= 35 && res.wordCount <= 65);
});

test("WF2 and WF3 UI components render cleanly via SSR", () => {
  const voiceHtml = ReactDOMServer.renderToStaticMarkup(
    React.createElement(BrandVoiceDnaCard),
  );
  assert.ok(voiceHtml.includes("brand-voice-dna-card"));
  assert.ok(voiceHtml.includes("Brand Voice DNA Extractor"));

  const batchHtml = ReactDOMServer.renderToStaticMarkup(
    React.createElement(BatchTopicQueuePanel),
  );
  assert.ok(batchHtml.includes("batch-topic-queue-panel"));
  assert.ok(batchHtml.includes("Batch Keyword-to-Article Queue"));

  const citationHtml = ReactDOMServer.renderToStaticMarkup(
    React.createElement(AiCitationSnippetPreview, {
      articleTitle: "What Is AI SEO?",
      articleText: "AI SEO integrates semantic search structure and verifiable citations for modern search.",
    }),
  );
  assert.ok(citationHtml.includes("ai-citation-snippet-preview"));
  assert.ok(citationHtml.includes("Google AI Overview"));
  assert.ok(citationHtml.includes("Perplexity"));
});
