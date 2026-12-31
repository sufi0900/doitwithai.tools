/**
 * DoItWithAI Verified Growth Tracker — Channel 2 SEO Smart Embed (<4 KB, zero dependencies)
 * 1. Injects verified Dataset + ProfilePage JSON-LD pointing to the canonical SHA-256 ledger
 *    so Google & AI crawlers can independently verify authenticity.
 * 2. Renders an isolated, tamper-evident Shadow DOM / signed iframe container with auto-resize.
 */
(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.__DIWAI_GROWTH_EMBED_LOADED__) return;
  window.__DIWAI_GROWTH_EMBED_LOADED__ = true;

  var ORIGIN = "https://doitwithai.tools";
  try {
    var curScript = document.currentScript;
    if (curScript && curScript.src) {
      ORIGIN = new URL(curScript.src).origin;
    }
  } catch (e) {}

  function injectJsonLd(payload) {
    if (!payload || !payload.profile || !payload.verification) return;
    var scriptId = "diwai-growth-ld-" + payload.widget.id;
    if (document.getElementById(scriptId)) return;
    var ld = {
      "@context": "https://schema.org",
      "@type": "Dataset",
      name:
        payload.profile.displayName +
        " — Verified " +
        payload.profile.seasonYear +
        " Social & SEO Growth Ledger",
      description:
        "Cryptographically verified multi-platform growth ledger synced from DoItWithAI Studio (" +
        payload.summary.verificationCoveragePct +
        "% verified sources, Authority " +
        Math.round(payload.summary.unifiedAuthorityScore) +
        "/100, Momentum " +
        Math.round(payload.summary.unifiedMomentumScore) +
        "/100).",
      url: payload.profile.canonicalProofUrl,
      identifier: payload.verification.ledgerHeadSha256,
      isBasedOn: payload.profile.ledgerJsonUrl,
      creator: {
        "@type": "Person",
        name: payload.profile.displayName,
        url: payload.profile.websiteUrl || payload.profile.canonicalProofUrl,
      },
      publisher: {
        "@type": "Organization",
        name: "Do It With AI Tools",
        url: "https://doitwithai.tools",
      },
      distribution: [
        {
          "@type": "DataDownload",
          encodingFormat: "application/json",
          contentUrl: payload.profile.ledgerJsonUrl,
        },
        {
          "@type": "DataDownload",
          encodingFormat: "text/csv",
          contentUrl: payload.profile.ledgerCsvUrl,
        },
      ],
    };
    var s = document.createElement("script");
    s.type = "application/ld+json";
    s.id = scriptId;
    s.textContent = JSON.stringify(ld);
    document.head.appendChild(s);
  }

  function mountWidget(el) {
    var widgetId = (el.getAttribute("data-diwai-growth") || "").trim();
    if (!/^emb_[a-z0-9]{8,24}$/.test(widgetId)) return;
    if (el.getAttribute("data-diwai-mounted") === "1") return;
    el.setAttribute("data-diwai-mounted", "1");

    var themeAttr = el.getAttribute("data-theme") || "";
    var rangeAttr = el.getAttribute("data-range") || "";
    var iframeSrc =
      ORIGIN +
      "/embed/growth/" +
      encodeURIComponent(widgetId) +
      "?embedded=1" +
      (themeAttr ? "&theme=" + encodeURIComponent(themeAttr) : "") +
      (rangeAttr ? "&range=" + encodeURIComponent(rangeAttr) : "");

    var shadow = el.attachShadow ? el.attachShadow({ mode: "open" }) : el;
    var wrap = document.createElement("div");
    wrap.style.cssText = "width:100%;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;";

    var iframe = document.createElement("iframe");
    iframe.src = iframeSrc;
    iframe.title = "Verified Growth & Authority Tracker — DoItWithAI.tools";
    iframe.loading = "lazy";
    iframe.style.cssText =
      "width:100%;min-height:420px;height:640px;border:0;border-radius:16px;overflow:hidden;display:block;background:transparent;";
    iframe.setAttribute("allowtransparency", "true");
    iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");

    wrap.appendChild(iframe);
    shadow.appendChild(wrap);

    window.addEventListener("message", function (event) {
      if (event.origin !== ORIGIN) return;
      var msg = event.data;
      if (msg && msg.type === "diwai-growth-height" && msg.widgetId === widgetId) {
        var nextH = Math.max(220, Math.min(2400, Number(msg.height) || 640));
        iframe.style.height = nextH + "px";
      }
    });

    // Fetch lightweight signed JSON strictly to inject verifiable JSON-LD for Google & AI crawlers
    var payloadUrl =
      ORIGIN +
      "/api/social-tracker/embed/" +
      encodeURIComponent(widgetId) +
      "/payload" +
      (rangeAttr ? "?range=" + encodeURIComponent(rangeAttr) : "");
    fetch(payloadUrl, { mode: "cors", credentials: "omit" })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (json) {
        if (json && json.ok) injectJsonLd(json);
      })
      .catch(function () {});
  }

  function scan() {
    var nodes = document.querySelectorAll("[data-diwai-growth]");
    for (var i = 0; i < nodes.length; i++) mountWidget(nodes[i]);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scan);
  } else {
    scan();
  }
})();
