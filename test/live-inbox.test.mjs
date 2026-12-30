import test from "node:test";
import assert from "node:assert/strict";
import {
  deleteLiveContactSubmission,
  fetchLiveContactInbox,
  manageLiveContactBlocklist,
  updateLiveContactSubmission,
} from "../src/live-inbox.mjs";

const env = {
  ADMIN_SUPABASE_URL: "https://xsxrriejjnxjkbffwdxh.supabase.co",
  ADMIN_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_testkey_1234567890",
  ADMIN_DIRECTORY_READ_KEY: "a".repeat(64),
};

test("fetchLiveContactInbox passes sanitized filters and returns summary + items", async () => {
  let capturedUrl = "";
  let capturedBody = null;
  const fetcher = async (url, init) => {
    capturedUrl = url;
    capturedBody = JSON.parse(init.body);
    return Response.json({
      summary: { unreadCount: 2, spamCount: 5 },
      items: [{ id: "11111111-1111-4111-8111-111111111111", name: "Sarah" }],
      blocklist: [],
      pagination: { page: 1, pageSize: 25, totalMatches: 1, hasMore: false },
    });
  };

  const result = await fetchLiveContactInbox(
    env,
    { status: "inbox", category: "support_billing", search: "invoice", page: 1 },
    fetcher,
  );

  assert.match(capturedUrl, /\/rest\/v1\/rpc\/studio_admin_contact_inbox_v1$/);
  assert.equal(capturedBody.p_status, "inbox");
  assert.equal(capturedBody.p_category, "support_billing");
  assert.equal(capturedBody.p_search, "invoice");
  assert.equal(result.configured, true);
  assert.equal(result.summary.unreadCount, 2);
});

test("updateLiveContactSubmission validates UUID and sends update RPC", async () => {
  await assert.rejects(
    () => updateLiveContactSubmission(env, { id: "not-a-uuid", status: "replied" }),
    /Invalid submission ID/,
  );

  let capturedBody = null;
  const res = await updateLiveContactSubmission(
    env,
    { id: "11111111-1111-4111-8111-111111111111", status: "replied", adminNotes: "Sent invoice." },
    async (_url, init) => {
      capturedBody = JSON.parse(init.body);
      return Response.json({ id: capturedBody.p_id, status: "replied" });
    },
  );
  assert.equal(res.status, "replied");
  assert.equal(capturedBody.p_admin_notes, "Sent invoice.");
});

test("deleteLiveContactSubmission supports clearAllSpam and manageLiveContactBlocklist validates rule", async () => {
  let deleteBody = null;
  const del = await deleteLiveContactSubmission(
    env,
    { clearAllSpam: true },
    async (_url, init) => {
      deleteBody = JSON.parse(init.body);
      return Response.json({ deleted: 12, mode: "clear_spam" });
    },
  );
  assert.equal(deleteBody.p_clear_all_spam, true);
  assert.equal(del.deleted, 12);

  let blockBody = null;
  const blk = await manageLiveContactBlocklist(
    env,
    { action: "add", matchType: "domain", matchValue: "OxAiForge.com", reason: "Bot pitch" },
    async (_url, init) => {
      blockBody = JSON.parse(init.body);
      return Response.json({ action: "added", matchValue: "oxaiforge.com" });
    },
  );
  assert.equal(blockBody.p_match_value, "oxaiforge.com");
  assert.equal(blk.action, "added");
});
