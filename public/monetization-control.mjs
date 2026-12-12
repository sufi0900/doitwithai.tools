const TIERS = [
  { id: "free", label: "Free ($0)", cls: "" },
  { id: "starter", label: "Starter ($9)", cls: "" },
  { id: "pro", label: "Pro ($19)", cls: "tier-pro" },
  { id: "agency", label: "Agency ($49)", cls: "" },
  { id: "unlimited", label: "Unlimited (Admin)", cls: "tier-unlimited" },
];

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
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

  const cards = [
    { label: "Total Users", value: t.totalUsers ?? 0, sub: `${t.freeUsers ?? 0} Free · ${t.paidActive ?? 0} Paid` },
    { label: "Est. Active MRR", value: `$${t.estimatedMrrUsd ?? 0}`, sub: `Starter ${t.starter ?? 0} · Pro ${t.pro ?? 0} · Agency ${t.agency ?? 0}` },
    { label: "Admin Overrides", value: t.adminOverrides ?? 0, sub: `${t.unlimited ?? 0} Unlimited · ${t.paddleActive ?? 0} Paddle` },
    { label: "Monthly Output", value: `${u.articles ?? 0} art`, sub: `${u.visuals ?? 0} visuals · ${u.socialPosts ?? 0} social` },
    { label: "Active AI Keys", value: activeKeys, sub: `${(data.aiKeys ?? []).length} total pooled keys` },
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

export async function loadMonetizationPanel() {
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
    renderKpiCards(kpisEl, data);
    renderAiKeysTable(keysEl, data.aiKeys, loadMonetizationPanel);
    renderDomainWatchlist(watchEl, data.domainWatchlist);
  } catch (err) {
    kpisEl.innerHTML = `<p class="notice">${escapeHtml(err.message || "Could not load monetization overview.")}</p>`;
  }
}

let monetizationControlsBound = false;
function bindMonetizationControls() {
  if (monetizationControlsBound) return;
  monetizationControlsBound = true;
  const userInput = document.getElementById("monetization-user-id");
  const noteInput = document.getElementById("monetization-admin-note");
  const planStatusEl = document.getElementById("monetization-plan-status");
  const userSummaryEl = document.getElementById("monetization-user-summary");
  const inspectBtn = document.getElementById("monetization-inspect-user");
  const resetQuotaBtn = document.getElementById("monetization-reset-quota");
  const bonusArticlesInput = document.getElementById("monetization-bonus-articles");
  const bonusVisualsInput = document.getElementById("monetization-bonus-visuals");
  const grantBonusBtn = document.getElementById("monetization-grant-bonus");
  const tierButtonsHost = document.getElementById("monetization-tier-buttons");
  const keyForm = document.getElementById("monetization-add-key-form");
  const keyStatusEl = document.getElementById("monetization-key-status");
  const refreshBtn = document.getElementById("refresh-monetization");

  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      loadMonetizationPanel();
    });
  }

  async function inspectCurrentUser() {
    const userId = userInput?.value.trim() ?? "";
    if (!userId) {
      setStatus(planStatusEl, "Enter a user UUID first.", true);
      return;
    }
    setStatus(planStatusEl, "Loading live user billing snapshot...");
    try {
      const data = await fetchJson(`/api/monetization/user?id=${encodeURIComponent(userId)}`);
      const ent = data.entitlement ?? {};
      const usage = data.snapshot?.usage ?? {};
      if (userSummaryEl) {
        userSummaryEl.innerHTML = `
          <p><strong>Plan:</strong> ${escapeHtml(ent.planTier ?? "free")} · <strong>Source:</strong> ${escapeHtml(ent.source ?? "system_default")} · <strong>Status:</strong> ${escapeHtml(ent.status ?? "active")}</p>
          <p class="muted">Usage this month: ${escapeHtml(usage.articles ?? 0)} articles · ${escapeHtml(usage.visuals ?? 0)} visuals · ${escapeHtml(usage.social_posts ?? 0)} social · ${escapeHtml(usage.copilot_msgs ?? 0)} copilot</p>
        `;
      }
      setStatus(planStatusEl, "Loaded live user snapshot.");
    } catch (err) {
      setStatus(planStatusEl, err.message || "Could not inspect user.", true);
    }
  }

  if (inspectBtn) inspectBtn.addEventListener("click", inspectCurrentUser);

  if (tierButtonsHost) {
    tierButtonsHost.innerHTML = TIERS.map(
      (t) => `<button type="button" class="tier-btn ${t.cls}" data-set-tier="${t.id}">${escapeHtml(t.label)}</button>`,
    ).join("");

    tierButtonsHost.querySelectorAll("[data-set-tier]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const userId = userInput?.value.trim() ?? "";
        const planTier = btn.getAttribute("data-set-tier");
        if (!userId) {
          setStatus(planStatusEl, "Enter a user UUID first.", true);
          return;
        }
        setStatus(planStatusEl, `Switching user to ${planTier}...`);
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
          setStatus(planStatusEl, `Updated user plan to ${planTier.toUpperCase()} (admin_override protected).`);
          await Promise.all([inspectCurrentUser(), loadMonetizationPanel()]);
        } catch (err) {
          setStatus(planStatusEl, err.message || "Failed to update user plan.", true);
        }
      });
    });
  }

  if (resetQuotaBtn) {
    resetQuotaBtn.addEventListener("click", async () => {
      const userId = userInput?.value.trim() ?? "";
      if (!userId) return setStatus(planStatusEl, "Enter a user UUID first.", true);
      setStatus(planStatusEl, "Resetting monthly counters...");
      try {
        await fetchJson("/api/monetization/adjust-quota", {
          method: "POST",
          body: JSON.stringify({ userId, resetMonthly: true, bonusArticles: 0, bonusVisuals: 0 }),
        });
        setStatus(planStatusEl, "Monthly usage counters reset to 0.");
        await Promise.all([inspectCurrentUser(), loadMonetizationPanel()]);
      } catch (err) {
        setStatus(planStatusEl, err.message || "Could not reset quota.", true);
      }
    });
  }

  if (grantBonusBtn) {
    grantBonusBtn.addEventListener("click", async () => {
      const userId = userInput?.value.trim() ?? "";
      const bonusArticles = Number(bonusArticlesInput?.value || 0);
      const bonusVisuals = Number(bonusVisualsInput?.value || 0);
      if (!userId) return setStatus(planStatusEl, "Enter a user UUID first.", true);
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
        await inspectCurrentUser();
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
        await loadMonetizationPanel();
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
    if (desc) desc.textContent = "Free vs. Paid tiers, 1-click user plan overrides, quota adjustments, and encrypted AI key pools.";
    if (crumb) crumb.textContent = "Monetization & Keys";
    loadMonetizationPanel();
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
