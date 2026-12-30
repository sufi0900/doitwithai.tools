const CATEGORY_LABELS = {
  support_billing: "Support & Billing",
  partnership: "Partnership",
  feedback: "Feedback",
  tool_pitch: "Tool Pitch",
  general: "General",
};

const STATUS_LABELS = {
  new: "Unread",
  read: "Read",
  replied: "Replied",
  archived: "Archived",
  spam: "Spam",
};

const pktFormat = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Karachi",
});

const inboxState = {
  loadedOnce: false,
  loading: false,
  statusFilter: "inbox",
  categoryFilter: "all",
  search: "",
  page: 1,
  summary: null,
  items: [],
  blocklist: [],
  pagination: { page: 1, pageSize: 25, totalMatches: 0, hasMore: false },
  selectedId: null,
  statusMessage: "",
  confirmClearSpam: false,
  searchTimer: null,
};

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatPkt(iso) {
  if (!iso) return "—";
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return "—";
  return pktFormat.format(new Date(ts)) + " PKT";
}

function updateUnreadBadge(unreadCount) {
  const badge = document.getElementById("inbox-unread-badge");
  if (!badge) return;
  const count = Number(unreadCount || 0);
  if (count > 0) {
    badge.textContent = count > 99 ? "99+" : String(count);
    badge.hidden = false;
  } else {
    badge.hidden = true;
  }
}

function buildMailtoHref(item) {
  const subject = item.subject
    ? `Re: ${item.subject}`
    : `Re: Your message to Do It With AI Tools`;
  const excerpt = String(item.message || "").slice(0, 600);
  const body = `Hi ${item.name},\n\nThanks for reaching out to Do It With AI Tools.\n\n\n---\nOn ${formatPkt(item.createdAt)}, ${item.name} wrote:\n${excerpt}`;
  return `mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

async function fetchInboxData(page = inboxState.page) {
  inboxState.loading = true;
  inboxState.page = page;
  renderInbox();

  try {
    const params = new URLSearchParams({
      status: inboxState.statusFilter,
      category: inboxState.categoryFilter,
      page: String(page),
      pageSize: "25",
    });
    if (inboxState.search.trim()) params.set("search", inboxState.search.trim());

    const res = await fetch("/api/inbox?" + params.toString(), { cache: "no-store" });
    if (!res.ok) throw new Error("Inbox load failed");
    const data = await res.json();
    inboxState.loadedOnce = true;
    inboxState.summary = data.summary || null;
    inboxState.items = Array.isArray(data.items) ? data.items : [];
    inboxState.blocklist = Array.isArray(data.blocklist) ? data.blocklist : [];
    inboxState.pagination = data.pagination || { page: 1, pageSize: 25, totalMatches: 0, hasMore: false };
    updateUnreadBadge(inboxState.summary?.unreadCount);

    if (inboxState.selectedId && !inboxState.items.some((x) => x.id === inboxState.selectedId)) {
      inboxState.selectedId = inboxState.items[0]?.id ?? null;
    } else if (!inboxState.selectedId && inboxState.items.length > 0) {
      inboxState.selectedId = inboxState.items[0].id;
    }
    inboxState.statusMessage = "";
  } catch {
    inboxState.statusMessage = "Could not load contact inbox. Check live mode & database connection.";
  } finally {
    inboxState.loading = false;
    renderInbox();
  }
}

async function preloadUnreadBadge() {
  try {
    const res = await fetch("/api/inbox?status=new&pageSize=5", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    updateUnreadBadge(data?.summary?.unreadCount);
  } catch {
    /* ignore */
  }
}

async function updateSubmission(id, patch, silentRefresh = false) {
  inboxState.statusMessage = "Saving changes…";
  if (!silentRefresh) renderInbox();
  try {
    const res = await fetch("/api/inbox/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (!res.ok) throw new Error("Update failed");
    inboxState.statusMessage = "Saved.";
    await fetchInboxData(inboxState.page);
  } catch {
    inboxState.statusMessage = "Could not save update.";
    renderInbox();
  }
}

async function deleteSubmission(payload) {
  inboxState.statusMessage = payload.clearAllSpam ? "Clearing spam…" : "Deleting message…";
  renderInbox();
  try {
    const res = await fetch("/api/inbox/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Delete failed");
    const data = await res.json();
    inboxState.confirmClearSpam = false;
    inboxState.statusMessage = payload.clearAllSpam
      ? `Cleared ${data.deleted || 0} spam message(s).`
      : "Message deleted.";
    if (!payload.clearAllSpam && inboxState.selectedId === payload.id) {
      inboxState.selectedId = null;
    }
    await fetchInboxData(1);
  } catch {
    inboxState.statusMessage = "Could not delete submission.";
    renderInbox();
  }
}

async function manageBlocklist(payload) {
  inboxState.statusMessage = payload.action === "remove" ? "Removing block rule…" : "Blocking sender…";
  renderInbox();
  try {
    const res = await fetch("/api/inbox/block", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Block update failed");
    inboxState.statusMessage = payload.action === "remove"
      ? `Unblocked ${payload.matchValue}.`
      : `Blocked ${payload.matchValue} (${payload.matchType}). Future submissions will be dropped automatically.`;
    await fetchInboxData(1);
  } catch {
    inboxState.statusMessage = "Could not update blocklist.";
    renderInbox();
  }
}

function selectMessage(id) {
  inboxState.selectedId = id;
  const item = inboxState.items.find((x) => x.id === id);
  renderInbox();
  if (item && item.status === "new") {
    void updateSubmission(item.id, { status: "read" }, true);
  }
}

function renderInbox() {
  const root = document.getElementById("contact-inbox-root");
  if (!root) return;

  const s = inboxState.summary || {
    unreadCount: 0,
    needsReplyCount: 0,
    supportCount: 0,
    partnershipCount: 0,
    toolPitchCount: 0,
    repliedCount: 0,
    archivedCount: 0,
    spamCount: 0,
    realTotal: 0,
  };

  const selected = inboxState.items.find((x) => x.id === inboxState.selectedId) || null;

  const tabs = [
    { id: "inbox", label: `Inbox (${s.realTotal - s.archivedCount})` },
    { id: "new", label: `Unread (${s.unreadCount})` },
    { id: "replied", label: `Replied (${s.repliedCount})` },
    { id: "archived", label: `Archived (${s.archivedCount})` },
    { id: "spam", label: `Spam (${s.spamCount})` },
  ];

  root.innerHTML = `
    <div class="inbox-shell">
      <div class="inbox-kpis">
        <div class="inbox-kpi">
          <div class="inbox-kpi-label">Unread Real Messages</div>
          <div class="inbox-kpi-value">${esc(s.unreadCount)}</div>
          <div class="inbox-kpi-sub">Excludes auto-filtered spam</div>
        </div>
        <div class="inbox-kpi">
          <div class="inbox-kpi-label">Awaiting Reply</div>
          <div class="inbox-kpi-value">${esc(s.needsReplyCount)}</div>
          <div class="inbox-kpi-sub">${esc(s.repliedCount)} already replied</div>
        </div>
        <div class="inbox-kpi">
          <div class="inbox-kpi-label">Support &amp; Partnerships</div>
          <div class="inbox-kpi-value">${esc((s.supportCount || 0) + (s.partnershipCount || 0))}</div>
          <div class="inbox-kpi-sub">${esc(s.supportCount)} support · ${esc(s.partnershipCount)} partnerships</div>
        </div>
        <div class="inbox-kpi">
          <div class="inbox-kpi-label">Auto-Filtered Spam</div>
          <div class="inbox-kpi-value">${esc(s.spamCount)}</div>
          <div class="inbox-kpi-sub">${esc(s.toolPitchCount)} tool pitches · ${esc(inboxState.blocklist.length)} blocked rules</div>
        </div>
      </div>

      <div class="inbox-toolbar">
        <div class="inbox-status-tabs">
          ${tabs.map((t) => `
            <button type="button" class="inbox-tab ${inboxState.statusFilter === t.id ? "active" : ""}" data-inbox-status="${t.id}">
              ${esc(t.label)}
            </button>
          `).join("")}
        </div>
        <div class="inbox-controls">
          <select id="inbox-category-select" class="inbox-select" aria-label="Filter by topic">
            <option value="all" ${inboxState.categoryFilter === "all" ? "selected" : ""}>All Topics</option>
            <option value="support_billing" ${inboxState.categoryFilter === "support_billing" ? "selected" : ""}>Support &amp; Billing</option>
            <option value="partnership" ${inboxState.categoryFilter === "partnership" ? "selected" : ""}>Partnership</option>
            <option value="feedback" ${inboxState.categoryFilter === "feedback" ? "selected" : ""}>Feedback</option>
            <option value="tool_pitch" ${inboxState.categoryFilter === "tool_pitch" ? "selected" : ""}>Tool Pitch</option>
            <option value="general" ${inboxState.categoryFilter === "general" ? "selected" : ""}>General</option>
          </select>
          <input id="inbox-search-input" class="inbox-input" type="search" placeholder="Search name, email, domain…" value="${esc(inboxState.search)}" />
          <button type="button" id="inbox-refresh-btn" class="inbox-btn">Refresh</button>
          ${s.spamCount > 0 ? (
            inboxState.confirmClearSpam
              ? `<button type="button" id="inbox-clear-spam-confirm" class="inbox-btn inbox-btn-danger">Confirm Clear ${esc(s.spamCount)} Spam</button>
                 <button type="button" id="inbox-clear-spam-cancel" class="inbox-btn">Cancel</button>`
              : `<button type="button" id="inbox-clear-spam-btn" class="inbox-btn inbox-btn-danger">Clear Spam (${esc(s.spamCount)})</button>`
          ) : ""}
        </div>
      </div>

      ${inboxState.statusMessage ? `<div class="inbox-status-bar">${esc(inboxState.statusMessage)}</div>` : ""}

      <div class="inbox-grid">
        <div class="inbox-list-panel">
          <div class="inbox-list">
            ${inboxState.loading && !inboxState.loadedOnce
              ? `<div class="inbox-empty">Loading contact inbox…</div>`
              : inboxState.items.length === 0
                ? `<div class="inbox-empty">No messages in this view yet. All new contact form submissions from doitwithai.tools will land right here.</div>`
                : inboxState.items.map((item) => `
                    <button type="button" class="inbox-row ${item.id === inboxState.selectedId ? "selected" : ""} ${item.status === "new" ? "unread" : ""}" data-inbox-select="${esc(item.id)}">
                      <div class="inbox-row-top">
                        <span class="inbox-row-sender">${esc(item.name)} &lt;${esc(item.email)}&gt;</span>
                        <span class="inbox-row-time">${esc(formatPkt(item.createdAt))}</span>
                      </div>
                      <div class="inbox-row-subject">${esc(item.subject || CATEGORY_LABELS[item.category] || "Contact Inquiry")}</div>
                      <div class="inbox-row-preview">${esc(item.message)}</div>
                      <div class="inbox-tags">
                        <span class="inbox-tag ${item.status === "new" ? "inbox-tag-new" : item.status === "replied" ? "inbox-tag-replied" : item.status === "spam" ? "inbox-tag-spam" : ""}">
                          ${esc(STATUS_LABELS[item.status] || item.status)}
                        </span>
                        <span class="inbox-tag">${esc(CATEGORY_LABELS[item.category] || item.category)}</span>
                        ${item.isSignedIn ? `<span class="inbox-tag inbox-tag-replied">Signed-In</span>` : ""}
                        ${item.priority === "high" ? `<span class="inbox-tag inbox-tag-high">High Priority</span>` : ""}
                        ${item.spamScore > 0 ? `<span class="inbox-tag inbox-tag-spam">Spam ${esc(item.spamScore)}%</span>` : ""}
                      </div>
                    </button>
                  `).join("")}
          </div>
          <div class="inbox-pager">
            <span>${esc(inboxState.pagination.totalMatches)} message${inboxState.pagination.totalMatches === 1 ? "" : "s"} · Page ${esc(inboxState.pagination.page)}</span>
            <div class="inbox-controls">
              <button type="button" id="inbox-prev-page" class="inbox-btn" ${inboxState.pagination.page <= 1 ? "disabled" : ""}>← Prev</button>
              <button type="button" id="inbox-next-page" class="inbox-btn" ${!inboxState.pagination.hasMore ? "disabled" : ""}>Next →</button>
            </div>
          </div>
        </div>

        <div class="inbox-detail-panel">
          ${selected ? `
            <div class="inbox-detail-head">
              <div>
                <h3 class="inbox-detail-title">${esc(selected.subject || CATEGORY_LABELS[selected.category] || "Contact Message")}</h3>
                <div class="inbox-detail-meta">
                  <span><strong>From:</strong> ${esc(selected.name)} (${esc(selected.email)})</span>
                  <span><strong>Domain:</strong> ${esc(selected.senderDomain || "—")}</span>
                  <span><strong>Received:</strong> ${esc(formatPkt(selected.createdAt))}</span>
                  <span><strong>Page:</strong> ${esc(selected.sourcePage || "/contact")}</span>
                  ${selected.isSignedIn && selected.userId
                    ? `<span><strong>Account:</strong> <a class="inline-link" href="/accounts/${esc(selected.userId)}">Signed-In Studio User ↗</a></span>`
                    : `<span><strong>Account:</strong> Anonymous Visitor</span>`}
                </div>
              </div>
              <div class="inbox-tags">
                <span class="inbox-tag ${selected.status === "new" ? "inbox-tag-new" : selected.status === "replied" ? "inbox-tag-replied" : selected.status === "spam" ? "inbox-tag-spam" : ""}">
                  ${esc(STATUS_LABELS[selected.status] || selected.status)}
                </span>
                <span class="inbox-tag">${esc(CATEGORY_LABELS[selected.category] || selected.category)}</span>
              </div>
            </div>

            <div class="inbox-detail-actions">
              <a class="inbox-btn inbox-btn-primary" href="${esc(buildMailtoHref(selected))}">Reply via Email ↗</a>
              ${selected.status !== "replied"
                ? `<button type="button" class="inbox-btn" data-inbox-set-status="replied">Mark Replied</button>`
                : ""}
              ${selected.status !== "new"
                ? `<button type="button" class="inbox-btn" data-inbox-set-status="new">Mark Unread</button>`
                : ""}
              ${selected.status !== "archived"
                ? `<button type="button" class="inbox-btn" data-inbox-set-status="archived">Archive</button>`
                : `<button type="button" class="inbox-btn" data-inbox-set-status="read">Restore to Inbox</button>`}
              ${selected.status !== "spam"
                ? `<button type="button" class="inbox-btn inbox-btn-danger" data-inbox-set-status="spam">Mark Spam</button>`
                : `<button type="button" class="inbox-btn" data-inbox-set-status="read">Not Spam</button>`}
              ${selected.senderDomain
                ? `<button type="button" class="inbox-btn inbox-btn-danger" id="inbox-block-domain-btn">Block @${esc(selected.senderDomain)}</button>`
                : ""}
              <button type="button" class="inbox-btn inbox-btn-danger" id="inbox-delete-btn">Delete</button>
            </div>

            <div class="inbox-message-body">${esc(selected.message)}</div>

            ${selected.spamScore > 0 ? `
              <div class="inbox-spam-box">
                <strong>Auto-Triage Spam Score: ${esc(selected.spamScore)}/100</strong>
                ${Array.isArray(selected.spamReasons) && selected.spamReasons.length > 0
                  ? ` — ${esc(selected.spamReasons.join(" · "))}`
                  : ""}
              </div>
            ` : ""}

            <div class="inbox-notes-section">
              <label for="inbox-admin-notes" class="inbox-kpi-label">Private Admin Notes</label>
              <textarea id="inbox-admin-notes" class="inbox-notes-area" placeholder="Add follow-up context, resolution notes, or internal tags…">${esc(selected.adminNotes || "")}</textarea>
              <div class="inbox-detail-actions">
                <button type="button" id="inbox-save-notes-btn" class="inbox-btn">Save Note</button>
              </div>
            </div>
          ` : `
            <div class="inbox-empty">Select a message from the left to read it, reply, or block spam domains.</div>
          `}
        </div>
      </div>

      <div class="inbox-blocklist-panel">
        <div class="inbox-row-top">
          <strong class="inbox-kpi-label">Active Anti-Spam Blocklist (${esc(inboxState.blocklist.length)})</strong>
          <div class="inbox-controls">
            <select id="inbox-block-type" class="inbox-select" aria-label="Block type">
              <option value="domain">Domain (e.g. spamdomain.com)</option>
              <option value="email">Exact Email</option>
            </select>
            <input id="inbox-block-value" class="inbox-input" type="text" placeholder="domain.com or spammer@..." />
            <button type="button" id="inbox-add-block-btn" class="inbox-btn inbox-btn-danger">Add Block Rule</button>
          </div>
        </div>
        <div class="inbox-blocklist-list">
          ${inboxState.blocklist.length === 0
            ? `<span class="inbox-kpi-sub">No blocked senders or domains yet. Clicking "Block @domain" on any spam pitch drops all future submissions from that domain silently.</span>`
            : inboxState.blocklist.map((b) => `
                <span class="inbox-block-chip" title="${esc(b.reason || "")}">
                  <span><strong>${esc(b.matchType)}:</strong> ${esc(b.matchValue)}${b.autoBlocked ? " · auto-24h" : ""}</span>
                  <button type="button" class="inbox-block-remove" data-unblock-type="${esc(b.matchType)}" data-unblock-value="${esc(b.matchValue)}" aria-label="Remove block rule">×</button>
                </span>
              `).join("")}
        </div>
      </div>
    </div>
  `;

  root.querySelectorAll("[data-inbox-status]").forEach((btn) => {
    btn.addEventListener("click", () => {
      inboxState.statusFilter = btn.dataset.inboxStatus || "inbox";
      inboxState.confirmClearSpam = false;
      void fetchInboxData(1);
    });
  });

  document.getElementById("inbox-category-select")?.addEventListener("change", (e) => {
    inboxState.categoryFilter = e.target.value || "all";
    void fetchInboxData(1);
  });

  const searchInput = document.getElementById("inbox-search-input");
  searchInput?.addEventListener("input", (e) => {
    inboxState.search = e.target.value || "";
    clearTimeout(inboxState.searchTimer);
    inboxState.searchTimer = setTimeout(() => void fetchInboxData(1), 260);
  });

  document.getElementById("inbox-refresh-btn")?.addEventListener("click", () => void fetchInboxData(inboxState.page));
  document.getElementById("inbox-prev-page")?.addEventListener("click", () => {
    if (inboxState.pagination.page > 1) void fetchInboxData(inboxState.pagination.page - 1);
  });
  document.getElementById("inbox-next-page")?.addEventListener("click", () => {
    if (inboxState.pagination.hasMore) void fetchInboxData(inboxState.pagination.page + 1);
  });

  document.getElementById("inbox-clear-spam-btn")?.addEventListener("click", () => {
    inboxState.confirmClearSpam = true;
    renderInbox();
  });
  document.getElementById("inbox-clear-spam-cancel")?.addEventListener("click", () => {
    inboxState.confirmClearSpam = false;
    renderInbox();
  });
  document.getElementById("inbox-clear-spam-confirm")?.addEventListener("click", () => {
    void deleteSubmission({ clearAllSpam: true });
  });

  root.querySelectorAll("[data-inbox-select]").forEach((btn) => {
    btn.addEventListener("click", () => selectMessage(btn.dataset.inboxSelect));
  });

  if (selected) {
    root.querySelectorAll("[data-inbox-set-status]").forEach((btn) => {
      btn.addEventListener("click", () => {
        void updateSubmission(selected.id, { status: btn.dataset.inboxSetStatus });
      });
    });

    document.getElementById("inbox-save-notes-btn")?.addEventListener("click", () => {
      const notes = document.getElementById("inbox-admin-notes")?.value ?? "";
      void updateSubmission(selected.id, { adminNotes: notes });
    });

    document.getElementById("inbox-delete-btn")?.addEventListener("click", () => {
      void deleteSubmission({ id: selected.id });
    });

    document.getElementById("inbox-block-domain-btn")?.addEventListener("click", () => {
      void manageBlocklist({
        action: "add",
        matchType: "domain",
        matchValue: selected.senderDomain,
        reason: `Blocked from Inbox (${selected.email})`,
        markExistingSpam: true,
      });
    });
  }

  document.getElementById("inbox-add-block-btn")?.addEventListener("click", () => {
    const matchType = document.getElementById("inbox-block-type")?.value || "domain";
    const matchValue = (document.getElementById("inbox-block-value")?.value || "").trim().toLowerCase();
    if (matchValue.length < 2) return;
    void manageBlocklist({
      action: "add",
      matchType,
      matchValue,
      reason: "Manual owner blocklist rule",
      markExistingSpam: true,
    });
  });

  root.querySelectorAll("[data-unblock-value]").forEach((btn) => {
    btn.addEventListener("click", () => {
      void manageBlocklist({
        action: "remove",
        matchType: btn.dataset.unblockType,
        matchValue: btn.dataset.unblockValue,
      });
    });
  });
}

window.addEventListener("studio-admin:inbox-open", () => {
  void fetchInboxData(inboxState.page);
});

window.addEventListener("studio-admin:view", (event) => {
  if (event?.detail?.view === "inbox") {
    void fetchInboxData(inboxState.page);
  } else if (!inboxState.loadedOnce) {
    void preloadUnreadBadge();
  }
});
