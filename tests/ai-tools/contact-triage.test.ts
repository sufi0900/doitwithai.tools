import test from "node:test";
import assert from "node:assert/strict";
import {
  classifyContactSubmission,
  computeContactMessageHash,
  formatContactRateLimitMessage,
} from "../../lib/contact/contact-triage";

test("classifyContactSubmission silently drops honeypot hits but never drops genuine fast Chrome Autofill humans", () => {
  const hp = classifyContactSubmission({
    name: "Bot",
    email: "bot@spam.example",
    message: "Please review our tool right now.",
    honeypot: "https://spam.example",
    elapsedMs: 5000,
  });
  assert.equal(hp.valid, true);
  assert.equal(hp.silentDrop, true);
  assert.equal(hp.spamScore, 100);

  const fastHuman = classifyContactSubmission({
    name: "Sufian Mustafa",
    email: "contact@sufianmustafa.com",
    message: "Quick autofill test message to verify contact delivery.",
    elapsedMs: 600,
  });
  assert.equal(fastHuman.valid, true);
  assert.equal(fastHuman.silentDrop, undefined);
  assert.equal(fastHuman.status, "new");
  assert.equal(fastHuman.spamScore, 15);
});

test("classifyContactSubmission routes automated AI tool directory pitches straight to Spam", () => {
  const res = classifyContactSubmission({
    name: "OxAI Forge",
    email: "support@oxaiforge.com",
    category: "general",
    message:
      "Tool URL: https://oxaiforge.com/\n\nHi DoItWithAI.tools team, please consider featuring and reviewing OxAI Forge, a free AI tool.",
    elapsedMs: 4500,
  });
  assert.equal(res.valid, true);
  assert.equal(res.silentDrop, undefined);
  assert.equal(res.normalized.category, "tool_pitch");
  assert.equal(res.status, "spam");
  assert.equal(res.priority, "low");
  assert.ok(res.spamScore >= 55, `Expected spamScore >= 55, got ${res.spamScore}`);
  assert.ok(res.spamReasons.length >= 2);
});

test("classifyContactSubmission marks genuine Studio support & billing queries as High Priority Unread", () => {
  const res = classifyContactSubmission({
    name: "Sarah Chen",
    email: "sarah@northstarops.io",
    category: "general",
    subject: "Question about Pro plan invoice",
    message:
      "Hi Sufian, I upgraded to the Pro plan yesterday via Creem and need a PDF invoice with our VAT number for accounting.",
    elapsedMs: 18500,
  });
  assert.equal(res.valid, true);
  assert.equal(res.normalized.category, "support_billing");
  assert.equal(res.status, "new");
  assert.equal(res.priority, "high");
  assert.equal(res.spamScore, 0);
});

test("classifyContactSubmission validates missing name, invalid email, and short message", () => {
  const badEmail = classifyContactSubmission({
    name: "Alex",
    email: "not-an-email",
    message: "This is a valid length message.",
    elapsedMs: 8000,
  });
  assert.equal(badEmail.valid, false);
  assert.match(badEmail.error || "", /valid email/i);

  const shortMsg = classifyContactSubmission({
    name: "Alex",
    email: "alex@example.com",
    message: "Hi",
    elapsedMs: 8000,
  });
  assert.equal(shortMsg.valid, false);
  assert.match(shortMsg.error || "", /10 characters/i);
});

test("computeContactMessageHash normalizes punctuation/case/URL query strings to stop copy-paste spam", () => {
  const h1 = computeContactMessageHash(
    "Hi DoItWithAI team! Please review our tool: https://spamtool.io/?ref=123",
  );
  const h2 = computeContactMessageHash(
    "  hi doitwithai team,   please review our tool https://spamtool.io/?ref=999  ",
  );
  const h3 = computeContactMessageHash("Completely different genuine billing question.");
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
});

test("formatContactRateLimitMessage produces clear retry guidance for every checkpoint", () => {
  assert.match(formatContactRateLimitMessage("duplicate_message", 3600), /already received/i);
  assert.match(formatContactRateLimitMessage("email_burst", 45), /45 seconds/i);
  assert.match(formatContactRateLimitMessage("ip_burst", 120), /2 minutes/i);
  assert.match(formatContactRateLimitMessage("email_daily", 3600), /tomorrow/i);
  assert.match(formatContactRateLimitMessage("edge_cooldown", 1800), /30 minutes/i);
});
