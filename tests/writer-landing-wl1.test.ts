import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import ReactDOMServer from "react-dom/server";
import { PlatformTrustStrip } from "../features/writer-landing/v2/PlatformTrustStrip";
import {
  FlagshipStudioSimulatorV2,
  type SimulatorTabId,
} from "../features/writer-landing/v2/FlagshipStudioSimulatorV2";

test("PlatformTrustStrip renders crisp SVG badges for Google, ChatGPT, Gemini, and Perplexity", () => {
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(PlatformTrustStrip),
  );
  for (const name of ["Google", "ChatGPT", "Gemini", "Perplexity"]) {
    assert.ok(html.includes(name), `Missing platform badge: ${name}`);
  }
  assert.ok(html.includes("<svg"), "Expected inline SVG icons");
});

test("FlagshipStudioSimulatorV2 renders cleanly across all 4 interactive tabs", () => {
  const tabs: SimulatorTabId[] = ["score", "brief", "visuals", "calendar"];
  for (const initialTab of tabs) {
    const html = ReactDOMServer.renderToStaticMarkup(
      React.createElement(FlagshipStudioSimulatorV2, { initialTab }),
    );
    assert.ok(html.includes("Content Writer Studio"));
    assert.ok(html.includes("flagship-studio-simulator-v2"));
  }

  const scoreHtml = ReactDOMServer.renderToStaticMarkup(
    React.createElement(FlagshipStudioSimulatorV2, { initialTab: "score" }),
  );
  assert.ok(scoreHtml.includes("Live Content &amp; AEO Score"));
  assert.ok(scoreHtml.includes("Auto-Optimize All"));
  assert.ok(scoreHtml.includes("Google AI Overviews"));

  const calendarHtml = ReactDOMServer.renderToStaticMarkup(
    React.createElement(FlagshipStudioSimulatorV2, { initialTab: "calendar" }),
  );
  assert.ok(calendarHtml.includes("Publishing Velocity"));
  assert.ok(calendarHtml.includes("<polyline"));
});
