"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { StudioViewportDevice } from "./WebsiteStudioTopBar";

const DEVICE_WIDTH_PX: Record<Exclude<StudioViewportDevice, "desktop">, number> =
  {
    tablet: 768,
    mobile: 390,
  };

const IFRAME_SRCDOC = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
  </head>
  <body style="margin:0;overflow-x:hidden;background:transparent;">
    <div id="studio-viewport-portal-root"></div>
  </body>
</html>`;

function syncHeadStyles(parentDoc: Document, iframeDoc: Document) {
  const existingNodes = iframeDoc.head.querySelectorAll(
    "[data-studio-synced-style='1']"
  );
  existingNodes.forEach((node) => node.remove());

  const styleSources = parentDoc.head.querySelectorAll(
    "link[rel='stylesheet'], style"
  );
  styleSources.forEach((source) => {
    const clone = source.cloneNode(true) as HTMLElement;
    clone.setAttribute("data-studio-synced-style", "1");
    iframeDoc.head.appendChild(clone);
  });
}

function syncDocumentAttributes(
  parentDoc: Document,
  iframeDoc: Document,
  themeMode?: "light" | "dark"
) {
  const parentHtml = parentDoc.documentElement;
  const iframeHtml = iframeDoc.documentElement;

  iframeHtml.className = parentHtml.className;
  if (themeMode === "dark") {
    iframeHtml.classList.add("dark");
  } else if (themeMode === "light") {
    iframeHtml.classList.remove("dark");
  }

  const dataTheme =
    themeMode ?? parentHtml.getAttribute("data-theme") ?? undefined;
  if (dataTheme) {
    iframeHtml.setAttribute("data-theme", dataTheme);
  }
  if (parentHtml.style.cssText) {
    iframeHtml.style.cssText = parentHtml.style.cssText;
  }

  iframeDoc.body.className = parentDoc.body.className;
  iframeDoc.body.style.margin = "0";
  iframeDoc.body.style.overflowX = "hidden";
}

export interface StudioResponsiveViewportFrameProps {
  device: StudioViewportDevice;
  themeMode?: "light" | "dark";
  className?: string;
  children: React.ReactNode;
}

/**
 * Phase M1 — True Responsive Viewport Isolator for Studio Preview.
 *
 * - `desktop`: renders children directly at 100% width with zero iframe overhead.
 * - `tablet` (768px) / `mobile` (390px): mounts children inside a same-origin
 *   React Portal `<iframe>` synced with parent Tailwind stylesheets and theme
 *   classes so CSS `@media` breakpoints fire natively across all 16 templates
 *   and all 126+ embedded tools.
 */
export function StudioResponsiveViewportFrame({
  device,
  themeMode,
  className = "",
  children,
}: StudioResponsiveViewportFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (device === "desktop") {
      setPortalRoot(null);
      return;
    }

    const iframe = iframeRef.current;
    if (!iframe) return;

    const attach = () => {
      const iframeDoc = iframe.contentDocument;
      if (!iframeDoc) return;

      syncHeadStyles(document, iframeDoc);
      syncDocumentAttributes(document, iframeDoc, themeMode);

      const root = iframeDoc.getElementById("studio-viewport-portal-root");
      if (root) {
        setPortalRoot(root);
      }
    };

    iframe.addEventListener("load", attach);
    if (iframe.contentDocument?.readyState === "complete") {
      attach();
    }

    const headObserver = new MutationObserver(() => {
      const iframeDoc = iframe.contentDocument;
      if (iframeDoc) {
        syncHeadStyles(document, iframeDoc);
      }
    });
    headObserver.observe(document.head, { childList: true, subtree: true });

    const htmlObserver = new MutationObserver(() => {
      const iframeDoc = iframe.contentDocument;
      if (iframeDoc) {
        syncDocumentAttributes(document, iframeDoc, themeMode);
      }
    });
    htmlObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "style"],
    });

    return () => {
      iframe.removeEventListener("load", attach);
      headObserver.disconnect();
      htmlObserver.disconnect();
    };
  }, [device, themeMode]);

  if (device === "desktop") {
    return <div className={`h-full w-full ${className}`}>{children}</div>;
  }

  const widthPx = DEVICE_WIDTH_PX[device];
  const label =
    device === "tablet" ? `Tablet · ${widthPx}px` : `Mobile · ${widthPx}px`;

  return (
    <div
      className={`flex h-full w-full flex-col items-center overflow-auto bg-slate-100/90 px-4 py-4 dark:bg-[#0B0D12] ${className}`}
    >
      <div className="mb-2 text-[11px] font-medium tabular-nums text-slate-500 dark:text-slate-400">
        {label}
      </div>

      <div
        style={{ width: `${widthPx}px`, maxWidth: "100%" }}
        className="flex min-h-[640px] flex-1 overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-lg dark:border-white/15 dark:bg-[#0F1116]"
      >
        <iframe
          ref={iframeRef}
          title={`Responsive preview (${label})`}
          srcDoc={IFRAME_SRCDOC}
          className="h-full min-h-[640px] w-full border-0 bg-transparent"
        />
        {portalRoot ? createPortal(children, portalRoot) : null}
      </div>
    </div>
  );
}
