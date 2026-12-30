export const contactUuidPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
export const allowedInboxStatusFilters = new Set(["inbox", "all", "new", "read", "replied", "archived", "spam"]);
export const allowedInboxStatuses = new Set(["new", "read", "replied", "archived", "spam"]);
export const allowedInboxCategories = new Set(["all", "support_billing", "partnership", "feedback", "tool_pitch", "general"]);
export const allowedInboxPriorities = new Set(["high", "normal", "low"]);
export const allowedBlockMatchTypes = new Set(["domain", "email", "ip_hash"]);
export const allowedBlockActions = new Set(["add", "remove"]);

async function callInboxRpc(env, rpc, parameters, fetcher = globalThis.fetch) {
  const { ADMIN_SUPABASE_URL, ADMIN_SUPABASE_PUBLISHABLE_KEY, ADMIN_DIRECTORY_READ_KEY } = env;
  if (
    !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(ADMIN_SUPABASE_URL ?? "") ||
    !/^sb_publishable_[A-Za-z0-9_-]+$/.test(ADMIN_SUPABASE_PUBLISHABLE_KEY ?? "") ||
    !/^[a-f0-9]{64}$/.test(ADMIN_DIRECTORY_READ_KEY ?? "")
  ) {
    throw new Error("Contact inbox configuration is incomplete.");
  }

  return fetcher(`${ADMIN_SUPABASE_URL}/rest/v1/rpc/${rpc}`, {
    method: "POST",
    headers: {
      apikey: ADMIN_SUPABASE_PUBLISHABLE_KEY,
      "Content-Type": "application/json",
      "X-Studio-Admin-Directory-Key": ADMIN_DIRECTORY_READ_KEY,
    },
    body: JSON.stringify(parameters ?? {}),
    redirect: "manual",
    cache: "no-store",
    signal: AbortSignal.timeout(7000),
  });
}

export async function fetchLiveContactInbox(
  env,
  { status = "inbox", category = "all", search = "", page = 1, pageSize = 25 } = {},
  fetcher = globalThis.fetch,
) {
  const safeStatus = allowedInboxStatusFilters.has(status) ? status : "inbox";
  const safeCategory = allowedInboxCategories.has(category) ? category : "all";
  const safeSearch = typeof search === "string" ? search.trim().slice(0, 120) : "";
  const safePage = Math.max(1, Math.min(1000, Number(page) || 1));
  const safePageSize = Math.max(5, Math.min(100, Number(pageSize) || 25));

  const res = await callInboxRpc(
    env,
    "studio_admin_contact_inbox_v1",
    {
      p_status: safeStatus,
      p_category: safeCategory,
      p_search: safeSearch,
      p_page: safePage,
      p_page_size: safePageSize,
    },
    fetcher,
  );

  if (res.status === 404) {
    return {
      configured: false,
      summary: {
        unreadCount: 0,
        needsReplyCount: 0,
        realTotal: 0,
        supportCount: 0,
        partnershipCount: 0,
        toolPitchCount: 0,
        repliedCount: 0,
        archivedCount: 0,
        spamCount: 0,
        totalCount: 0,
      },
      items: [],
      blocklist: [],
      pagination: { page: 1, pageSize: safePageSize, totalMatches: 0, hasMore: false },
    };
  }
  if (!res.ok) throw new Error("Contact inbox lookup failed.");
  const data = await res.json();
  return { configured: true, ...data };
}

export async function updateLiveContactSubmission(env, payload, fetcher = globalThis.fetch) {
  const id = typeof payload?.id === "string" ? payload.id.trim().toLowerCase() : "";
  if (!contactUuidPattern.test(id)) throw new Error("Invalid submission ID.");

  const status = typeof payload?.status === "string" && allowedInboxStatuses.has(payload.status)
    ? payload.status
    : null;
  const category = typeof payload?.category === "string" &&
    payload.category !== "all" &&
    allowedInboxCategories.has(payload.category)
    ? payload.category
    : null;
  const priority = typeof payload?.priority === "string" && allowedInboxPriorities.has(payload.priority)
    ? payload.priority
    : null;
  const adminNotes = typeof payload?.adminNotes === "string"
    ? payload.adminNotes.slice(0, 2000)
    : null;

  const res = await callInboxRpc(
    env,
    "studio_admin_contact_update_v1",
    {
      p_id: id,
      p_status: status,
      p_category: category,
      p_priority: priority,
      p_admin_notes: adminNotes,
    },
    fetcher,
  );
  if (!res.ok) throw new Error("Could not update submission.");
  return res.json();
}

export async function deleteLiveContactSubmission(env, payload, fetcher = globalThis.fetch) {
  const clearAllSpam = payload?.clearAllSpam === true;
  const id = typeof payload?.id === "string" ? payload.id.trim().toLowerCase() : null;
  if (!clearAllSpam && (!id || !contactUuidPattern.test(id))) {
    throw new Error("Invalid delete payload.");
  }

  const res = await callInboxRpc(
    env,
    "studio_admin_contact_delete_v1",
    {
      p_id: clearAllSpam ? null : id,
      p_clear_all_spam: clearAllSpam,
    },
    fetcher,
  );
  if (!res.ok) throw new Error("Could not delete submission.");
  return res.json();
}

export async function manageLiveContactBlocklist(env, payload, fetcher = globalThis.fetch) {
  const action = typeof payload?.action === "string" ? payload.action.trim().toLowerCase() : "add";
  const matchType = typeof payload?.matchType === "string" ? payload.matchType.trim().toLowerCase() : "";
  const matchValue = typeof payload?.matchValue === "string" ? payload.matchValue.trim().toLowerCase().slice(0, 254) : "";
  const reason = typeof payload?.reason === "string" ? payload.reason.trim().slice(0, 300) : "";
  const markExistingSpam = payload?.markExistingSpam !== false;

  if (!allowedBlockActions.has(action) || !allowedBlockMatchTypes.has(matchType) || matchValue.length < 2) {
    throw new Error("Invalid blocklist rule.");
  }

  const res = await callInboxRpc(
    env,
    "studio_admin_contact_block_v1",
    {
      p_action: action,
      p_match_type: matchType,
      p_match_value: matchValue,
      p_reason: reason,
      p_mark_existing_spam: markExistingSpam,
    },
    fetcher,
  );
  if (!res.ok) throw new Error("Could not update blocklist.");
  return res.json();
}
