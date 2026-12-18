const TIERS = [
  { id: "free", label: "Free", fullLabel: "Free ($0)", cls: "" },
  { id: "starter", label: "Starter", fullLabel: "Starter ($9)", cls: "" },
  { id: "pro", label: "Pro", fullLabel: "Pro ($19)", cls: "tier-pro" },
  { id: "agency", label: "Agency", fullLabel: "Agency ($49)", cls: "" },
  { id: "unlimited", label: "Unlimited", fullLabel: "Unlimited (Admin)", cls: "tier-unlimited" },
];

const state = {
  bound: false,
  page: 1,
  search: "",
  planFilter: "all",
  accounts: [],
  hasMore: false,
  totalMatches: 0,
  selectedUser: null,
  planOverrides: new Map(),
  recentBillingEvents: [],
  eventsFilter: "all",
  dialogRevokeMode: false,
};

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizePlanTier(planLabel) {
  const raw = String(planLabel ?? "free").trim().toLowerCase();
  if (raw.includes("unlimited")) return "unlimited";
  if (raw.includes("agency")) return "agency";
  if (raw === "pro" || raw.includes("pro ")) return "pro";
  if (raw.includes("starter")) return "starter";
  return "free";
}

function planDisplayLabel(tierId) {
  switch (tierId) {
    case "starter": return "Starter";
    case "pro": return "Pro";
    case "agency": return "Agency";
    case "unlimited": return "Unlimited";
    default: return "Free";
  }
}

function formatShortDate(iso) {
  if (!iso) return "—";
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return "—";
  return new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function formatDateTime(iso) {
  if (!iso) return "—";
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return "—";
  return new Date(ts).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatAmountUsd(cents, currency = "USD") {
  if (typeof cents !== "number" || !Number.isFinite(cents)) return "—";
  return `${(cents / 100).toFixed(2)} ${String(currency || "USD").toUpperCase()}`;
}

function renderSourceBadge(planSource, planStatus, hasCreemSub, tier) {
  if (planSource === "creem") {
    const extra = planStatus === "scheduled_cancel" ? " · Cancels Soon" : "";
    return `<span class="source-badge source-badge-creem">Paid · Creem${extra}</span>`;
  }
  if (planSource === "admin_override") {
    if (hasCreemSub && tier !== "free") {
      return `<span class="source-badge source-badge-warn" title="User also has a linked Creem subscription">Admin + Creem Sub</span>`;
    }
    if (planStatus === "revoked") {
      return `<span class="source-badge source-badge-warn">Revoked (Admin)</span>`;
    }
    return `<span class="source-badge source-badge-admin">Admin Assigned</span>`;
  }
  return `<span class="source-badge source-badge-free">Free</span>`;
}

function renderBillingEventsTable() {
  const container = document.getElementById("monetization-billing-events");
  if (!container) return;
  const all = Array.isArray(state.recentBillingEvents) ? state.recentBillingEvents : [];
  const rows = state.eventsFilter === "all"
    ? all
    : all.filter((e) => e.eventSource === state.eventsFilter);

  if (rows.length === 0) {
    container.innerHTML = `<p class="muted">No payment or plan-change events recorded for this filter yet.</p>`;
    return;
  }

  container.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Date &amp; Time</th>
            <th>User</th>
            <th>Source</th>
            <th>Event</th>
            <th>Plan Transition</th>
            <th>Amount / Discount</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map((ev) => {
              const srcBadge = ev.eventSource === "creem"
                ? `<span class="source-badge source-badge-creem">Creem Payment</span>`
                : `<span class="source-badge source-badge-admin">Admin Studio</span>`;
              const fromLbl = ev.fromPlan ? planDisplayLabel(ev.fromPlan) : "—";
              const toLbl = ev.toPlan ? planDisplayLabel(ev.toPlan) : "—";
              const amt = typeof ev.amountCents === "number" ? formatAmountUsd(ev.amountCents, ev.currency) : "—";
              const disc = ev.discountCode ? ` · Code: ${escapeHtml(ev.discountCode)}` : "";
              return `
                <tr>
                  <td><span class="monetization-user-meta">${escapeHtml(formatDateTime(ev.createdAt))}</span></td>
                  <td>
                    <div class="monetization-user-cell">
                      <span class="monetization-user-name">${escapeHtml(ev.userName || ev.userEmail || ev.userId)}</span>
                      ${ev.userEmail ? `<span class="monetization-user-email">${escapeHtml(ev.userEmail)}</span>` : ""}
                    </div>
                  </td>
                  <td>${srcBadge}</td>
                  <td><code>${escapeHtml(ev.eventType)}</code></td>
                  <td>${escapeHtml(fromLbl)} → <strong>${escapeHtml(toLbl)}</strong></td>
                  <td>${escapeHtml(amt)}${disc}</td>
                  <td><span class="monetization-user-meta">${escapeHtml(ev.note || "—")}</span></td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function setStatus(el, message, isError = false) {
  if (!el) return;
  el.textContent = message;
  el.classList.toggle("is-error", Boolean(isError));
}

async function fetchJson(url, options = {}) {
  const res = await fetch(url, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(options.headers ?? {}) },
    ...options,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return body;
}

function renderKpiCards(container, data) {
  if (!container) return;
  const t = data.tiers ?? {};
  const u = data.monthlyUsage ?? {};
  const activeKeys = Array.isArray(data.aiKeys)
    ? data.aiKeys.filter((k) => k.status === "active").length
    : 0;

  const pa = data.paymentAnalytics ?? {};
  const grossUsd = typeof pa.grossRevenueCents === "number" ? `$${(pa.grossRevenueCents / 100).toFixed(2)}` : "$0.00";
  const cards = [
    { label: "Total Users", value: t.totalUsers ?? 0, sub: `${t.freeUsers ?? 0} Free · ${t.creemActive ?? 0} Paid (Creem) · ${t.adminCompPaid ?? 0} Admin Comp` },
    { label: "Paid Creem MRR", value: `$${t.paidCreemMrrUsd ?? t.estimatedMrrUsd ?? 0}`, sub: `Starter ${t.starter ?? 0} · Pro ${t.pro ?? 0} · Agency ${t.agency ?? 0}` },
    { label: "Payment Activity", value: `${pa.totalCreemCheckouts ?? 0} checkouts`, sub: `${pa.totalCreemUpgrades ?? 0} upgrades · ${pa.totalCreemCancels ?? 0} cancels · ${grossUsd} gross` },
    { label: "Admin Overrides", value: t.adminOverrides ?? 0, sub: `${t.unlimited ?? 0} Unlimited · ${pa.totalAdminChanges ?? 0} logged changes` },
    { label: "Active Cycle Output", value: `${u.articles ?? 0} art`, sub: `${u.visuals ?? 0} visuals · ${u.socialPosts ?? 0} social · ${activeKeys} AI keys` },
  ];

  container.innerHTML = cards
    .map(
      (c) => `
      <article class="metric">
        <span class="metric-label">${escapeHtml(c.label)}</span>
        <strong class="metric-value">${escapeHtml(c.value)}</strong>
        <span class="metric-note">${escapeHtml(c.sub)}</span>
      </article>`,
    )
    .join("");
}

function renderAiKeysTable(container, keys, onReload) {
  if (!container) return;
  if (!Array.isArray(keys) || keys.length === 0) {
    container.innerHTML = `<p class="muted">No pooled AI keys stored yet. Env fallback keys remain active until you add a pooled key below.</p>`;
    return;
  }

  container.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Label</th>
            <th>Provider</th>
            <th>Lane</th>
            <th>Status</th>
            <th>Priority</th>
            <th>429 / 1h</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${keys
            .map(
              (k) => `
            <tr>
              <td><strong>${escapeHtml(k.label)}</strong>${k.modelOverride ? `<br><small>${escapeHtml(k.modelOverride)}</small>` : ""}</td>
              <td>${escapeHtml(k.provider)}</td>
              <td><span class="lane-pill lane-${escapeHtml(k.lane)}">${escapeHtml(k.lane)}</span></td>
              <td>${escapeHtml(k.status)}</td>
              <td>${escapeHtml(k.priority)}</td>
              <td>${escapeHtml(k.errorCount1h ?? 0)}</td>
              <td>
                <button type="button" class="tier-btn" data-key-toggle="${escapeHtml(k.id)}" data-next-status="${k.status === "active" ? "paused" : "active"}">
                  ${k.status === "active" ? "Pause" : "Activate"}
                </button>
              </td>
            </tr>`,
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;

  container.querySelectorAll("[data-key-toggle]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const keyId = btn.getAttribute("data-key-toggle");
      const status = btn.getAttribute("data-next-status");
      btn.disabled = true;
      try {
        await fetchJson("/api/monetization/ai-keys/status", {
          method: "POST",
          body: JSON.stringify({ keyId, status }),
        });
        await onReload();
      } catch (err) {
        alert(err.message || "Could not update key status.");
        btn.disabled = false;
      }
    });
  });
}

function renderDomainWatchlist(container, rows) {
  if (!container) return;
  if (!Array.isArray(rows) || rows.length === 0) {
    container.innerHTML = `<p class="muted">No domains have consumed Free-tier quotas this month yet.</p>`;
    return;
  }
  container.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Root Domain</th>
            <th>Articles (Free)</th>
            <th>Visuals</th>
            <th>Distinct Accounts</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (r) => `
            <tr>
              <td><strong>${escapeHtml(r.rootDomain)}</strong></td>
              <td>${escapeHtml(r.articlesUsed)}</td>
              <td>${escapeHtml(r.visualsUsed)}</td>
              <td>${escapeHtml(r.distinctAccounts)}</td>
            </tr>`,
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function effectivePlanForAccount(acc) {
  if (state.planOverrides.has(acc.id)) {
    return state.planOverrides.get(acc.id);
  }
  return normalizePlanTier(acc.plan);
}

function updateSelectedUserBanner() {
  const bannerEl = document.getElementById("monetization-selected-user");
  const userInput = document.getElementById("monetization-user-id");
  if (!bannerEl) return;
  if (!state.selectedUser) {
    bannerEl.innerHTML = `<span class="muted">Click <strong>Quota / Bonus</strong> on any signed-in user above to inspect monthly usage or grant bonus credits.</span>`;
    return;
  }
  const u = state.selectedUser;
  const tier = effectivePlanForAccount(u);
  if (userInput) userInput.value = u.id;
  bannerEl.innerHTML = `
    <strong>${escapeHtml(u.name || u.email || "Signed-in User")}</strong>
    ${u.email && u.name ? `<span class="muted"> · ${escapeHtml(u.email)}</span>` : ""}
    <span class="plan-badge plan-badge-${escapeHtml(tier)}" style="margin-left:0.45rem;">${escapeHtml(planDisplayLabel(tier))}</span>
  `;
}

async function inspectUserById(userId) {
  const planStatusEl = document.getElementById("monetization-plan-status");
  const userSummaryEl = document.getElementById("monetization-user-summary");
  if (!userId) {
    setStatus(planStatusEl, "Select a user from the table above first.", true);
    return;
  }
  setStatus(planStatusEl, "Loading live user billing snapshot...");
  try {
    const data = await fetchJson(`/api/monetization/user?id=${encodeURIComponent(userId)}`);
    const ent = data.entitlement ?? {};
    const usage = data.snapshot?.usage ?? {};
    const liveTier = normalizePlanTier(ent.planTier ?? "free");
    state.planOverrides.set(userId, liveTier);
    if (userSummaryEl) {
      const snap = data.snapshot ?? {};
      const bonus = snap.bonus ?? {};
      const stats = data.billingStats ?? {};
      const history = Array.isArray(data.history) ? data.history : [];
      const historyHtml = history.length === 0
        ? `<p class="muted" style="margin-top:0.5rem;">No payment or admin plan-change history recorded for this user yet.</p>`
        : `<div class="billing-history-list">${history
            .map((h) => {
              const badge = h.eventSource === "creem"
                ? `<span class="source-badge source-badge-creem">Creem</span>`
                : `<span class="source-badge source-badge-admin">Admin</span>`;
              const amt = typeof h.amountCents === "number" ? ` · ${formatAmountUsd(h.amountCents, h.currency)}` : "";
              const disc = h.discountCode ? ` · Code ${escapeHtml(h.discountCode)}` : "";
              return `
                <div class="billing-history-item">
                  <div class="billing-history-head">
                    <span>${badge} ${escapeHtml(h.eventType)} (${escapeHtml(planDisplayLabel(h.fromPlan || "free"))} → ${escapeHtml(planDisplayLabel(h.toPlan || "free"))})</span>
                    <span>${escapeHtml(formatDateTime(h.createdAt))}</span>
                  </div>
                  <div class="billing-history-meta">${escapeHtml(h.note || "No note")}${amt}${disc}</div>
                </div>
              `;
            })
            .join("")}</div>`;

      userSummaryEl.innerHTML = `
        <p><strong>Plan:</strong> ${escapeHtml(planDisplayLabel(liveTier))} ${renderSourceBadge(ent.source, ent.status, Boolean(ent.providerSubscriptionId), liveTier)} · <strong>Status:</strong> ${escapeHtml(ent.status ?? "active")}</p>
        <p><strong>Purchases:</strong> ${escapeHtml(stats.purchaseCount ?? 0)} · <strong>Lifetime Spend:</strong> ${escapeHtml(formatAmountUsd(stats.lifetimeSpendCents ?? 0))} · <strong>Last Paid:</strong> ${escapeHtml(formatDateTime(stats.lastPaidAt))}</p>
        ${ent.providerSubscriptionId ? `<p><strong>Creem Sub:</strong> <code>${escapeHtml(ent.providerSubscriptionId)}</code> · <strong>Cycle Ends:</strong> ${escapeHtml(formatShortDate(ent.periodEnd))}</p>` : ""}
        <p class="muted">Cycle (${escapeHtml(snap.period_key ?? "—")}): ${escapeHtml(usage.articles ?? 0)} articles (+${escapeHtml(bonus.articles ?? 0)} bonus) · ${escapeHtml(usage.visuals ?? 0)} visuals (+${escapeHtml(bonus.visuals ?? 0)} bonus) · ${escapeHtml(usage.social_posts ?? 0)} social · ${escapeHtml(usage.copilot_msgs ?? 0)} copilot</p>
        ${historyHtml}
      `;
    }
    updateSelectedUserBanner();
    renderUsersTable();
    setStatus(planStatusEl, "Loaded live user snapshot.");
  } catch (err) {
    setStatus(planStatusEl, err.message || "Could not inspect user.", true);
  }
}

let activeModalAccount = null;

function openPlanChangeModal(acc, { revokeToFree = false } = {}) {
  const dialog = document.getElementById("plan-change-dialog");
  const userBox = document.getElementById("plan-dialog-user");
  const tierSelect = document.getElementById("plan-dialog-tier");
  const noteInput = document.getElementById("plan-dialog-note");
  const resetCheckbox = document.getElementById("plan-dialog-reset");
  const cancelCreemWrap = document.getElementById("plan-dialog-cancel-creem-wrap");
  const cancelCreemCheckbox = document.getElementById("plan-dialog-cancel-creem");
  const statusEl = document.getElementById("plan-dialog-status");
  if (!dialog || !userBox || !tierSelect) return;

  activeModalAccount = acc;
  state.dialogRevokeMode = Boolean(revokeToFree);
  const currentTier = effectivePlanForAccount(acc);
  userBox.innerHTML = `
    <div class="monetization-user-cell">
      <span class="monetization-user-name">${escapeHtml(acc.name || acc.email || "Signed-In User")}</span>
      ${acc.email ? `<span class="monetization-user-email">${escapeHtml(acc.email)}</span>` : ""}
    </div>
    <div>
      <span class="plan-badge plan-badge-${escapeHtml(currentTier)}">Current: ${escapeHtml(planDisplayLabel(currentTier))}</span>
      ${renderSourceBadge(acc.planSource, acc.planStatus, acc.hasCreemSub, currentTier)}
    </div>
  `;
  tierSelect.value = revokeToFree ? "free" : currentTier;
  if (noteInput) noteInput.value = revokeToFree ? "Admin emergency revoke to Free (abuse protection)" : "";
  if (resetCheckbox) resetCheckbox.checked = false;
  if (cancelCreemWrap) cancelCreemWrap.hidden = !acc.hasCreemSub;
  if (cancelCreemCheckbox) cancelCreemCheckbox.checked = Boolean(revokeToFree && acc.hasCreemSub);
  if (statusEl) {
    setStatus(statusEl, revokeToFree ? "Confirm emergency downgrade to Free. The user will receive a status notice." : "");
  }
  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.setAttribute("open", "open");
  }
}

function bindPlanChangeModal() {
  const dialog = document.getElementById("plan-change-dialog");
  const form = document.getElementById("plan-change-form");
  const cancelBtn = document.getElementById("plan-dialog-cancel");
  const confirmBtn = document.getElementById("plan-dialog-confirm");
  const tierSelect = document.getElementById("plan-dialog-tier");
  const noteInput = document.getElementById("plan-dialog-note");
  const resetCheckbox = document.getElementById("plan-dialog-reset");
  const statusEl = document.getElementById("plan-dialog-status");
  if (!dialog || !form || form.dataset.bound === "1") return;
  form.dataset.bound = "1";

  cancelBtn?.addEventListener("click", () => {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const acc = activeModalAccount;
    if (!acc || !tierSelect) return;
    const planTier = tierSelect.value;
    const note = noteInput?.value.trim() || `Admin Studio switch to ${planTier}`;
    const resetMonthly = Boolean(resetCheckbox?.checked);
    const cancelCreemCheckbox = document.getElementById("plan-dialog-cancel-creem");
    const cancelCreemSub = Boolean(cancelCreemCheckbox?.checked);
    const isRevoke = state.dialogRevokeMode && planTier === "free";
    const label = acc.email || acc.name || acc.id;

    if (confirmBtn) confirmBtn.disabled = true;
    setStatus(statusEl, `Updating ${label} to ${planDisplayLabel(planTier)}...`);
    try {
      await fetchJson("/api/monetization/set-plan", {
        method: "POST",
        body: JSON.stringify({
          userId: acc.id,
          planTier,
          status: isRevoke ? "revoked" : "active",
          note,
          cancelCreemSub,
        }),
      });
      if (resetMonthly) {
        await fetchJson("/api/monetization/adjust-quota", {
          method: "POST",
          body: JSON.stringify({
            userId: acc.id,
            resetMonthly: true,
            bonusArticles: 0,
            bonusVisuals: 0,
          }),
        });
      }
      state.planOverrides.set(acc.id, planTier);
      const usersStatusEl = document.getElementById("monetization-users-status");
      setStatus(
        usersStatusEl,
        `Updated ${label} to ${planDisplayLabel(planTier)}${resetMonthly ? " and reset monthly usage counters" : ""} (admin_override protected).`,
      );
      renderUsersTable();
      updateSelectedUserBanner();
      if (state.selectedUser?.id === acc.id) {
        void inspectUserById(acc.id);
      }
      void loadMonetizationOverview();
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    } catch (err) {
      setStatus(statusEl, err.message || `Failed to update ${label}.`, true);
    } finally {
      if (confirmBtn) confirmBtn.disabled = false;
    }
  });
}

async function switchUserPlan(acc, planTier) {
  const usersStatusEl = document.getElementById("monetization-users-status");
  const noteInput = document.getElementById("monetization-admin-note");
  const label = acc.email || acc.name || acc.id;
  setStatus(usersStatusEl, `Switching ${label} to ${planDisplayLabel(planTier)}...`);
  try {
    await fetchJson("/api/monetization/set-plan", {
      method: "POST",
      body: JSON.stringify({
        userId: acc.id,
        planTier,
        status: "active",
        note: noteInput?.value.trim() || `Admin Studio 1-click switch to ${planTier}`,
      }),
    });
    state.planOverrides.set(acc.id, planTier);
    setStatus(usersStatusEl, `Updated ${label} to ${planDisplayLabel(planTier)} (admin_override protected).`);
    renderUsersTable();
    updateSelectedUserBanner();
    if (state.selectedUser?.id === acc.id) {
      void inspectUserById(acc.id);
    }
    void loadMonetizationOverview();
  } catch (err) {
    setStatus(usersStatusEl, err.message || `Failed to update ${label}.`, true);
  }
}

async function resetUserMonthlyQuota(acc) {
  const usersStatusEl = document.getElementById("monetization-users-status");
  const label = acc.email || acc.name || acc.id;
  setStatus(usersStatusEl, `Resetting monthly counters for ${label}...`);
  try {
    await fetchJson("/api/monetization/adjust-quota", {
      method: "POST",
      body: JSON.stringify({ userId: acc.id, resetMonthly: true, bonusArticles: 0, bonusVisuals: 0 }),
    });
    setStatus(usersStatusEl, `Monthly usage counters reset to 0 for ${label}.`);
    if (state.selectedUser?.id === acc.id) {
      void inspectUserById(acc.id);
    }
    void loadMonetizationOverview();
  } catch (err) {
    setStatus(usersStatusEl, err.message || `Could not reset counters for ${label}.`, true);
  }
}

let activeDeleteAccount = null;

function openDeleteUserModal(acc) {
  const dialog = document.getElementById("delete-user-dialog");
  const userBox = document.getElementById("delete-user-summary");
  const confirmInput = document.getElementById("delete-user-confirm-input");
  const clearDomainCheckbox = document.getElementById("delete-user-clear-domain");
  const cancelCreemWrap = document.getElementById("delete-user-cancel-creem-wrap");
  const cancelCreemCheckbox = document.getElementById("delete-user-cancel-creem");
  const statusEl = document.getElementById("delete-user-status");
  if (!dialog || !userBox) return;

  activeDeleteAccount = acc;
  const currentTier = effectivePlanForAccount(acc);
  userBox.innerHTML = `
    <div class="monetization-user-cell">
      <span class="monetization-user-name">${escapeHtml(acc.name || acc.email || "Signed-In User")}</span>
      ${acc.email ? `<span class="monetization-user-email">${escapeHtml(acc.email)}</span>` : ""}
      <span class="monetization-user-meta">User ID: <code>${escapeHtml(acc.id)}</code></span>
    </div>
    <div>
      <span class="plan-badge plan-badge-${escapeHtml(currentTier)}">${escapeHtml(planDisplayLabel(currentTier))}</span>
      ${renderSourceBadge(acc.planSource, acc.planStatus, acc.hasCreemSub, currentTier)}
    </div>
  `;
  if (confirmInput) confirmInput.value = "";
  if (clearDomainCheckbox) clearDomainCheckbox.checked = true;
  if (cancelCreemWrap) cancelCreemWrap.hidden = !acc.hasCreemSub;
  if (cancelCreemCheckbox) cancelCreemCheckbox.checked = Boolean(acc.hasCreemSub);
  if (statusEl) setStatus(statusEl, "This action cannot be undone. All Supabase rows + Google Auth identity will be wiped.");
  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.setAttribute("open", "open");
  }
}

function bindDeleteUserModal() {
  const dialog = document.getElementById("delete-user-dialog");
  const form = document.getElementById("delete-user-form");
  const cancelBtn = document.getElementById("delete-user-cancel");
  const confirmBtn = document.getElementById("delete-user-confirm-btn");
  const confirmInput = document.getElementById("delete-user-confirm-input");
  const clearDomainCheckbox = document.getElementById("delete-user-clear-domain");
  const cancelCreemCheckbox = document.getElementById("delete-user-cancel-creem");
  const statusEl = document.getElementById("delete-user-status");
  if (!dialog || !form || form.dataset.bound === "1") return;
  form.dataset.bound = "1";

  cancelBtn?.addEventListener("click", () => {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const acc = activeDeleteAccount;
    if (!acc) return;
    const typed = (confirmInput?.value || "").trim().toUpperCase();
    if (typed !== "DELETE") {
      setStatus(statusEl, "Please type DELETE exactly to confirm.", true);
      return;
    }
    const label = acc.email || acc.name || acc.id;
    if (confirmBtn) confirmBtn.disabled = true;
    setStatus(statusEl, `Deleting ${label} and wiping all Supabase records...`);
    try {
      const result = await fetchJson("/api/monetization/delete-user", {
        method: "POST",
        body: JSON.stringify({
          userId: acc.id,
          confirm: "DELETE",
          clearDomainUsage: clearDomainCheckbox ? clearDomainCheckbox.checked : true,
          cancelCreemSub: Boolean(cancelCreemCheckbox?.checked),
        }),
      });
      state.accounts = state.accounts.filter((a) => a.id !== acc.id);
      state.planOverrides.delete(acc.id);
      if (state.selectedUser?.id === acc.id) {
        state.selectedUser = state.accounts[0] || null;
        updateSelectedUserBanner();
      }
      renderUsersTable();
      const usersStatusEl = document.getElementById("monetization-users-status");
      const domainsCleared = Array.isArray(result?.clearedDomains) && result.clearedDomains.length > 0
        ? ` · Reset domains: ${result.clearedDomains.join(", ")}`
        : "";
      setStatus(
        usersStatusEl,
        `Deleted ${label} (${result?.deletedRowsTotal ?? 0} data rows wiped${domainsCleared}). That Google account can now sign in as a brand-new Free user.`,
      );
      void loadMonetizationOverview();
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    } catch (err) {
      setStatus(statusEl, err.message || `Failed to delete ${label}.`, true);
    } finally {
      if (confirmBtn) confirmBtn.disabled = false;
    }
  });
}

function renderUsersTable() {
  const host = document.getElementById("monetization-users-list");
  const pagerEl = document.getElementById("monetization-users-pager");
  if (!host) return;

  const filtered = state.accounts.filter((acc) => {
    if (state.planFilter === "all") return true;
    return effectivePlanForAccount(acc) === state.planFilter;
  });

  if (filtered.length === 0) {
    host.innerHTML = `<p class="muted">No signed-in users match your current search or plan filter.</p>`;
  } else {
    host.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Signed-In Account</th>
              <th>Current Plan</th>
              <th>Activity</th>
              <th>Manage Plan</th>
              <th>Quota</th>
            </tr>
          </thead>
          <tbody>
            ${filtered
              .map((acc) => {
                const currentTier = effectivePlanForAccount(acc);
                const sites = (acc.websitesCount ?? 0) + (acc.brandProfilesCount ?? 0);
                return `
                  <tr data-user-row="${escapeHtml(acc.id)}">
                    <td>
                      <div class="monetization-user-cell">
                        <span class="monetization-user-name">${escapeHtml(acc.name || acc.email || "User")}</span>
                        ${acc.email ? `<span class="monetization-user-email">${escapeHtml(acc.email)}</span>` : ""}
                        <span class="monetization-user-meta">Last sign-in: ${escapeHtml(formatShortDate(acc.lastSignedInAt))}</span>
                      </div>
                    </td>
                    <td>
                      <div>
                        <span class="plan-badge plan-badge-${escapeHtml(currentTier)}">${escapeHtml(planDisplayLabel(currentTier))}</span>
                        ${renderSourceBadge(acc.planSource, acc.planStatus, acc.hasCreemSub, currentTier)}
                      </div>
                      ${(acc.purchaseCount ?? 0) > 0 ? `<span class="monetization-user-meta">${escapeHtml(acc.purchaseCount)} purchase${acc.purchaseCount === 1 ? "" : "s"} · Last: ${escapeHtml(formatShortDate(acc.lastPaidAt))}</span>` : ""}
                    </td>
                    <td>
                      <span class="monetization-user-meta">${escapeHtml(sites)} sites · ${escapeHtml(acc.articlesCount ?? 0)} art · ${escapeHtml(acc.socialPostsCount ?? 0)} social</span>
                    </td>
                    <td>
                      <div class="monetization-row-actions">
                        <button type="button" class="tier-btn change-plan-btn" data-open-plan-modal="${escapeHtml(acc.id)}">
                          Change Plan
                        </button>
                        ${currentTier !== "free" ? `<button type="button" class="tier-btn tier-btn-danger" data-revoke-free="${escapeHtml(acc.id)}" title="Emergency revoke back to Free plan">Revoke Free</button>` : ""}
                      </div>
                    </td>
                    <td>
                      <div class="monetization-row-actions">
                        <button type="button" class="tier-btn" data-row-reset="${escapeHtml(acc.id)}" title="Reset monthly usage counters to 0">Reset</button>
                        <button type="button" class="tier-btn" data-row-select="${escapeHtml(acc.id)}" title="Inspect live quota and grant bonus credits">Bonus</button>
                        <button type="button" class="tier-btn tier-btn-danger" data-row-delete="${escapeHtml(acc.id)}" title="Permanently delete user and all data to re-test as a brand-new account">Delete</button>
                      </div>
                    </td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    host.querySelectorAll("[data-open-plan-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.getAttribute("data-open-plan-modal");
        const acc = state.accounts.find((a) => a.id === uid);
        if (!acc) return;
        openPlanChangeModal(acc, { revokeToFree: false });
      });
    });

    host.querySelectorAll("[data-revoke-free]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.getAttribute("data-revoke-free");
        const acc = state.accounts.find((a) => a.id === uid);
        if (!acc) return;
        openPlanChangeModal(acc, { revokeToFree: true });
      });
    });

    host.querySelectorAll("[data-row-reset]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const uid = btn.getAttribute("data-row-reset");
        const acc = state.accounts.find((a) => a.id === uid);
        if (!acc) return;
        btn.disabled = true;
        await resetUserMonthlyQuota(acc);
        btn.disabled = false;
      });
    });

    host.querySelectorAll("[data-row-select]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.getAttribute("data-row-select");
        const acc = state.accounts.find((a) => a.id === uid);
        if (!acc) return;
        state.selectedUser = acc;
        updateSelectedUserBanner();
        void inspectUserById(acc.id);
        document.getElementById("monetization-quota-panel")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });

    host.querySelectorAll("[data-row-delete]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.getAttribute("data-row-delete");
        const acc = state.accounts.find((a) => a.id === uid);
        if (!acc) return;
        openDeleteUserModal(acc);
      });
    });
  }

  if (pagerEl) {
    const totalLabel = state.totalMatches
      ? `Showing ${filtered.length} on page ${state.page} (${state.totalMatches} total signed-in accounts)`
      : `Page ${state.page}`;
    pagerEl.innerHTML = `
      <span>${escapeHtml(totalLabel)}</span>
      <div class="monetization-row-actions">
        <button type="button" class="top-btn" id="monetization-users-prev" ${state.page <= 1 ? "disabled" : ""}>Previous</button>
        <button type="button" class="top-btn" id="monetization-users-next" ${!state.hasMore ? "disabled" : ""}>Next</button>
      </div>
    `;
    document.getElementById("monetization-users-prev")?.addEventListener("click", () => {
      if (state.page > 1) {
        state.page -= 1;
        void loadSignedInUsers();
      }
    });
    document.getElementById("monetization-users-next")?.addEventListener("click", () => {
      if (state.hasMore) {
        state.page += 1;
        void loadSignedInUsers();
      }
    });
  }
}

async function loadSignedInUsers() {
  const host = document.getElementById("monetization-users-list");
  const usersStatusEl = document.getElementById("monetization-users-status");
  if (!host) return;
  if (state.accounts.length === 0) {
    host.innerHTML = `<p class="muted">Loading signed-in users...</p>`;
  }
  try {
    const params = new URLSearchParams({
      page: String(state.page),
      sort: "last_signed_in",
    });
    if (state.search.trim()) {
      params.set("search", state.search.trim());
    }
    const data = await fetchJson(`/api/accounts?${params.toString()}`);
    state.accounts = Array.isArray(data.accounts) ? data.accounts : [];
    state.hasMore = Boolean(data.hasMore);
    state.totalMatches = Number.isFinite(data.totalMatches) ? data.totalMatches : state.accounts.length;
    renderUsersTable();
    if (!state.selectedUser && state.accounts.length > 0) {
      state.selectedUser = state.accounts[0];
      updateSelectedUserBanner();
    }
  } catch (err) {
    host.innerHTML = `<p class="notice">${escapeHtml(err.message || "Could not load signed-in users.")}</p>`;
    setStatus(usersStatusEl, err.message || "Could not load signed-in users.", true);
  }
}

async function loadMonetizationOverview() {
  const kpisEl = document.getElementById("monetization-kpis");
  const keysEl = document.getElementById("monetization-ai-keys");
  const watchEl = document.getElementById("monetization-domain-watch");
  const noticeEl = document.getElementById("monetization-migration-notice");
  if (!kpisEl) return;

  try {
    const data = await fetchJson("/api/monetization/overview");
    if (noticeEl) {
      noticeEl.hidden = !data.migrationRequired;
    }
    state.recentBillingEvents = Array.isArray(data.recentBillingEvents) ? data.recentBillingEvents : [];
    renderKpiCards(kpisEl, data);
    renderBillingEventsTable();
    renderAiKeysTable(keysEl, data.aiKeys, loadMonetizationPanel);
    renderDomainWatchlist(watchEl, data.domainWatchlist);
  } catch (err) {
    kpisEl.innerHTML = `<p class="notice">${escapeHtml(err.message || "Could not load monetization overview.")}</p>`;
  }
}

export async function loadMonetizationPanel() {
  await Promise.all([loadMonetizationOverview(), loadSignedInUsers()]);
}

function bindMonetizationControls() {
  if (state.bound) return;
  const section = document.getElementById("monetization");
  if (!section) return;
  state.bound = true;
  bindPlanChangeModal();
  bindDeleteUserModal();

  const searchInput = document.getElementById("monetization-user-search");
  const filterSelect = document.getElementById("monetization-plan-filter");
  const userInput = document.getElementById("monetization-user-id");
  const noteInput = document.getElementById("monetization-admin-note");
  const planStatusEl = document.getElementById("monetization-plan-status");
  const inspectBtn = document.getElementById("monetization-inspect-user");
  const resetQuotaBtn = document.getElementById("monetization-reset-quota");
  const bonusArticlesInput = document.getElementById("monetization-bonus-articles");
  const bonusVisualsInput = document.getElementById("monetization-bonus-visuals");
  const grantBonusBtn = document.getElementById("monetization-grant-bonus");
  const tierButtonsHost = document.getElementById("monetization-tier-buttons");
  const keyForm = document.getElementById("monetization-add-key-form");
  const keyStatusEl = document.getElementById("monetization-key-status");
  const refreshBtn = document.getElementById("refresh-monetization");

  let searchTimer = null;
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      state.search = searchInput.value;
      state.page = 1;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        void loadSignedInUsers();
      }, 260);
    });
  }

  if (filterSelect) {
    filterSelect.addEventListener("change", () => {
      state.planFilter = filterSelect.value || "all";
      renderUsersTable();
    });
  }

  const eventsFilterSelect = document.getElementById("monetization-events-filter");
  if (eventsFilterSelect) {
    eventsFilterSelect.addEventListener("change", () => {
      state.eventsFilter = eventsFilterSelect.value || "all";
      renderBillingEventsTable();
    });
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      state.planOverrides.clear();
      void loadMonetizationPanel();
    });
  }

  function resolveActiveUserId() {
    return (userInput?.value.trim() || state.selectedUser?.id || "").trim();
  }

  if (inspectBtn) {
    inspectBtn.addEventListener("click", () => {
      void inspectUserById(resolveActiveUserId());
    });
  }

  if (tierButtonsHost) {
    tierButtonsHost.innerHTML = TIERS.map(
      (t) => `<button type="button" class="tier-btn ${t.cls}" data-set-tier="${t.id}">${escapeHtml(t.fullLabel)}</button>`,
    ).join("");

    tierButtonsHost.querySelectorAll("[data-set-tier]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const userId = resolveActiveUserId();
        const planTier = btn.getAttribute("data-set-tier");
        if (!userId) {
          setStatus(planStatusEl, "Select a user from the table above first.", true);
          return;
        }
        setStatus(planStatusEl, `Switching user to ${planDisplayLabel(planTier)}...`);
        try {
          await fetchJson("/api/monetization/set-plan", {
            method: "POST",
            body: JSON.stringify({
              userId,
              planTier,
              status: "active",
              note: noteInput?.value.trim() || `Admin override to ${planTier}`,
            }),
          });
          state.planOverrides.set(userId, planTier);
          setStatus(planStatusEl, `Updated user plan to ${planDisplayLabel(planTier).toUpperCase()} (admin_override protected).`);
          renderUsersTable();
          updateSelectedUserBanner();
          await Promise.all([inspectUserById(userId), loadMonetizationOverview()]);
        } catch (err) {
          setStatus(planStatusEl, err.message || "Failed to update user plan.", true);
        }
      });
    });
  }

  if (resetQuotaBtn) {
    resetQuotaBtn.addEventListener("click", async () => {
      const userId = resolveActiveUserId();
      if (!userId) return setStatus(planStatusEl, "Select a user from the table above first.", true);
      setStatus(planStatusEl, "Resetting monthly counters...");
      try {
        await fetchJson("/api/monetization/adjust-quota", {
          method: "POST",
          body: JSON.stringify({ userId, resetMonthly: true, bonusArticles: 0, bonusVisuals: 0 }),
        });
        setStatus(planStatusEl, "Monthly usage counters reset to 0.");
        await Promise.all([inspectUserById(userId), loadMonetizationOverview()]);
      } catch (err) {
        setStatus(planStatusEl, err.message || "Could not reset quota.", true);
      }
    });
  }

  if (grantBonusBtn) {
    grantBonusBtn.addEventListener("click", async () => {
      const userId = resolveActiveUserId();
      const bonusArticles = Number(bonusArticlesInput?.value || 0);
      const bonusVisuals = Number(bonusVisualsInput?.value || 0);
      if (!userId) return setStatus(planStatusEl, "Select a user from the table above first.", true);
      setStatus(planStatusEl, "Applying bonus quota credits...");
      try {
        await fetchJson("/api/monetization/adjust-quota", {
          method: "POST",
          body: JSON.stringify({
            userId,
            resetMonthly: false,
            bonusArticles: Number.isFinite(bonusArticles) ? Math.trunc(bonusArticles) : 0,
            bonusVisuals: Number.isFinite(bonusVisuals) ? Math.trunc(bonusVisuals) : 0,
          }),
        });
        setStatus(planStatusEl, `Granted +${bonusArticles} articles and +${bonusVisuals} visuals.`);
        await inspectUserById(userId);
      } catch (err) {
        setStatus(planStatusEl, err.message || "Could not grant bonus credits.", true);
      }
    });
  }

  if (keyForm) {
    keyForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const fd = new FormData(keyForm);
      setStatus(keyStatusEl, "Encrypting key with AES-256-GCM and saving to pool...");
      try {
        await fetchJson("/api/monetization/ai-keys", {
          method: "POST",
          body: JSON.stringify({
            provider: String(fd.get("provider") || "gemini"),
            lane: String(fd.get("lane") || "paid_lane"),
            label: String(fd.get("label") || ""),
            apiKey: String(fd.get("apiKey") || ""),
            modelOverride: String(fd.get("modelOverride") || ""),
            priority: Number(fd.get("priority") || 10),
          }),
        });
        keyForm.reset();
        setStatus(keyStatusEl, "Encrypted provider key saved to pool.");
        await loadMonetizationOverview();
      } catch (err) {
        setStatus(keyStatusEl, err.message || "Failed to save encrypted AI key.", true);
      }
    });
  }
}

function handleHashChange() {
  const section = document.getElementById("monetization");
  if (!section) return;
  const active = window.location.hash === "#monetization";
  section.hidden = !active;
  if (active) {
    document.querySelectorAll("main > section.view").forEach((el) => {
      if (el.id !== "monetization") el.hidden = true;
    });
    const title = document.getElementById("page-title");
    const desc = document.getElementById("page-description");
    const crumb = document.getElementById("breadcrumb");
    if (title) title.textContent = "Monetization & AI Keys";
    if (desc) desc.textContent = "Free vs. Paid tiers, confirmation-gated user plan overrides, quota adjustments, and encrypted AI key pools.";
    if (crumb) crumb.textContent = "Monetization & Keys";
    bindMonetizationControls();
    void loadMonetizationPanel();
  }
}

window.addEventListener("DOMContentLoaded", () => {
  bindMonetizationControls();
  handleHashChange();
});
window.addEventListener("hashchange", handleHashChange);

window.addEventListener("studio-admin:monetization-open", () => {
  bindMonetizationControls();
  void loadMonetizationPanel();
});
