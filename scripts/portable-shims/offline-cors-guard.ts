/**
 * Offline-Only CORS Info Notice & Tab Switch Helper.
 * Strictly bundled into the portable Starter Pack .ZIP via starter-pack-runtime.ts.
 * Zero effect on the live doitwithai.tools website.
 *
 * Whenever a user manually selects a "Public URL" / "Page URL" / "Live URL" tab
 * offline (or triggers a CORS-blocked live URL fetch), renders a clean, neutral
 * info banner with:
 *   1. "Switch to Paste HTML / Text" (1-click tab switch)
 *   2. "Open Free Online Version" -> `${BRAND_CONFIG.toolsLibraryUrl}/${toolSlug}`
 */

interface StarterPackMeta {
  toolsLibraryUrl?: string;
  toolSlug?: string;
  toolMode?: "byok" | "instant";
}

const OFFLINE_URL_TAB_TOOLS = new Set([
  "ai-citation-readiness-checker",
  "on-page-ai-seo-analyzer",
  "eeat-content-auditor",
  "information-gain-auditor",
  "heading-structure-analyzer",
  "article-to-markdown",
  "llms-txt-generator",
  "broken-link-opportunity-finder",
]);

const NOTICE_ID = "starter-pack-offline-cors-notice";

function getMeta(): StarterPackMeta {
  return (
    (window as unknown as { __STARTER_PACK_META__?: StarterPackMeta })
      .__STARTER_PACK_META__ || {}
  );
}

function isUrlTabButton(el: HTMLElement): boolean {
  const txt = (el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
  if (!txt || txt.length > 64) return false;
  if (el.tagName === "BUTTON") {
    const isPressedOrTab =
      el.hasAttribute("aria-pressed") ||
      el.hasAttribute("aria-selected") ||
      el.getAttribute("role") === "tab";
    if (!isPressedOrTab) return false;
    return (
      /\b(public url|page url|live url|fetch live|url import|from url|live check)\b/.test(
        txt,
      ) && !/\b(paste|html|text|manual)\b/.test(txt)
    );
  }
  if (el.tagName === "INPUT" && (el as HTMLInputElement).type === "radio") {
    const labelText = (
      el.closest("label")?.textContent ||
      el.parentElement?.textContent ||
      ""
    )
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
    return /\b(live|public url|fetch live|check live)\b/.test(labelText);
  }
  return false;
}

function isActiveUrlControl(el: HTMLElement): boolean {
  if (el.tagName === "BUTTON") {
    return (
      el.getAttribute("aria-pressed") === "true" ||
      el.getAttribute("aria-selected") === "true"
    );
  }
  if (el.tagName === "INPUT" && (el as HTMLInputElement).type === "radio") {
    return (el as HTMLInputElement).checked;
  }
  return false;
}

function findOfflinePasteTab(): HTMLElement | null {
  const candidates = Array.from(
    document.querySelectorAll<HTMLElement>(
      'button[aria-pressed], button[aria-selected], button[role="tab"], input[type="radio"]',
    ),
  );
  // Prefer Paste HTML / Paste new article / Paste Text / Paste / HTML
  const ranked = candidates
    .map((el) => {
      const raw =
        el.tagName === "INPUT"
          ? el.closest("label")?.textContent || el.parentElement?.textContent || ""
          : el.textContent || "";
      const t = raw.replace(/\s+/g, " ").trim().toLowerCase();
      let score = 0;
      if (/paste html/.test(t)) score = 100;
      else if (/paste new article/.test(t)) score = 95;
      else if (/paste article/.test(t)) score = 90;
      else if (/paste text/.test(t)) score = 85;
      else if (/paste/.test(t)) score = 80;
      else if (/\bpage html\b/.test(t)) score = 75;
      else if (/\bhtml\b/.test(t) && !/embed/.test(t)) score = 60;
      return { el, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return ranked[0]?.el || null;
}

function buildOnlineUrl(): string {
  const meta = getMeta();
  const base = (meta.toolsLibraryUrl || "https://doitwithai.tools/tools").replace(
    /\/+$/,
    "",
  );
  return meta.toolSlug ? `${base}/${meta.toolSlug}` : base;
}

function hideRedCorsAlerts(): void {
  const alerts = Array.from(
    document.querySelectorAll<HTMLElement>('[role="alert"]'),
  );
  for (const node of alerts) {
    if (node.id === NOTICE_ID) continue;
    const text = (node.textContent || "").toLowerCase();
    if (
      text.includes("cors") ||
      text.includes("local file") ||
      text.includes("could not fetch") ||
      text.includes("import failed") ||
      text.includes("could not be imported")
    ) {
      node.style.display = "none";
    }
  }
}

export function showOfflineCorsNotice(forceShow = false): void {
  const meta = getMeta();
  if (!meta.toolSlug || !OFFLINE_URL_TAB_TOOLS.has(meta.toolSlug)) return;

  const hasPasteTab = Boolean(findOfflinePasteTab());
  const existing = document.getElementById(NOTICE_ID);

  if (!forceShow) {
    const controls = Array.from(
      document.querySelectorAll<HTMLElement>(
        'button[aria-pressed], button[aria-selected], button[role="tab"], input[type="radio"]',
      ),
    );
    const activeUrlTab = controls.some(
      (el) => isUrlTabButton(el) && isActiveUrlControl(el),
    );
    if (!activeUrlTab) {
      existing?.remove();
      return;
    }
  }

  hideRedCorsAlerts();
  if (existing) return;

  const notice = document.createElement("div");
  notice.id = NOTICE_ID;
  notice.setAttribute("role", "status");
  notice.style.cssText =
    "margin:14px 0;padding:14px 16px;border-radius:12px;border:1px solid rgba(129,140,248,0.35);background:rgba(99,102,241,0.10);color:#e2e8f0;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;font-size:13px;line-height:1.45;";

  const msg = document.createElement("p");
  msg.style.cssText = "margin:0;flex:1 1 280px;color:#e2e8f0;";
  msg.textContent =
    "Live URL fetching requires a server due to browser security (CORS). Paste your page HTML/text in the next tab to run 100% offline, or use the free live URL version online.";

  const actions = document.createElement("div");
  actions.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;gap:8px;";

  if (hasPasteTab) {
    const switchBtn = document.createElement("button");
    switchBtn.type = "button";
    switchBtn.textContent = "Switch to Paste HTML / Text";
    switchBtn.style.cssText =
      "cursor:pointer;border:0;border-radius:8px;background:#4f46e5;color:#ffffff;font-size:12px;font-weight:700;padding:8px 12px;transition:background .15s;";
    switchBtn.onmouseenter = () => {
      switchBtn.style.background = "#4338ca";
    };
    switchBtn.onmouseleave = () => {
      switchBtn.style.background = "#4f46e5";
    };
    switchBtn.onclick = () => {
      const pasteBtn = findOfflinePasteTab();
      if (pasteBtn) {
        pasteBtn.click();
        notice.remove();
      }
    };
    actions.appendChild(switchBtn);
  }

  const onlineLink = document.createElement("a");
  onlineLink.href = buildOnlineUrl();
  onlineLink.target = "_blank";
  onlineLink.rel = "noreferrer";
  onlineLink.textContent = "Open Free Online Version";
  onlineLink.style.cssText =
    "text-decoration:none;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:rgba(255,255,255,0.06);color:#f8fafc;font-size:12px;font-weight:600;padding:7px 12px;";
  actions.appendChild(onlineLink);

  notice.append(msg, actions);

  // Place cleanly inside the tool's main form or workspace container
  const targetForm =
    document.querySelector("main form") ||
    document.querySelector("#tool-studio-workspace") ||
    document.querySelector("main");
  if (targetForm) {
    if (targetForm.tagName === "FORM") {
      targetForm.insertBefore(notice, targetForm.firstChild);
    } else {
      targetForm.insertBefore(notice, targetForm.firstChild);
    }
  }
}

export function installOfflineCorsGuard(): void {
  const meta = getMeta();
  if (!meta.toolSlug || !OFFLINE_URL_TAB_TOOLS.has(meta.toolSlug)) return;

  let scheduled = false;
  const syncSoon = () => {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(() => {
      scheduled = false;
      showOfflineCorsNotice(false);
    });
  };

  window.addEventListener("DOMContentLoaded", () => {
    syncSoon();
    const observer = new MutationObserver(syncSoon);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-pressed", "aria-selected"],
    });
  });

  document.addEventListener("click", () => {
    window.setTimeout(syncSoon, 30);
  });
}
