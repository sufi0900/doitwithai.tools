"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import type { StudioViewportDevice } from "./WebsiteStudioTopBar";

const viewportWidths: Record<StudioViewportDevice, string> = {
  desktop: "100%",
  tablet: "768px",
  mobile: "390px",
};

const previewDocument = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
  </head>
  <body style="margin:0;overflow:hidden;">
    <div id="studio-viewport-portal-root" style="height:100dvh;overflow:auto;"></div>
  </body>
</html>`;

function syncTheme(frame: Document, mode: "light" | "dark") {
  // Retain Next font classes while keeping the template theme independent of Studio chrome.
  frame.documentElement.className = document.documentElement.className;
  frame.documentElement.classList.toggle("dark", mode === "dark");
  frame.documentElement.dataset.theme = mode;
  frame.documentElement.style.colorScheme = mode;
}

interface StudioResponsiveViewportFrameProps {
  device: StudioViewportDevice;
  themeMode: "light" | "dark";
  children: ReactNode;
}

export function StudioResponsiveViewportFrame({
  device,
  themeMode,
  children,
}: StudioResponsiveViewportFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    let disconnect = () => {};

    const attach = () => {
      const frame = iframe.contentDocument;
      const root = frame?.getElementById("studio-viewport-portal-root");
      if (!frame || !root) return;
      disconnect();
      let active = true;
      const clones = new Map<Element, HTMLElement>();
      const syncStyles = () => {
        const sources = new Set(
          document.head.querySelectorAll("link[rel='stylesheet'], style"),
        );
        for (const [source, clone] of clones) {
          if (sources.has(source)) continue;
          clone.remove();
          clones.delete(source);
        }
        const loading: Promise<void>[] = [];
        for (const source of sources) {
          const existing = clones.get(source);
          if (existing) {
            if (
              source.tagName === "STYLE" &&
              existing.textContent !== source.textContent
            ) {
              existing.textContent = source.textContent;
            }
            continue;
          }
          const clone = source.cloneNode(true) as HTMLElement;
          if (clone.tagName === "LINK") {
            loading.push(
              new Promise((resolve) => {
                clone.addEventListener("load", () => resolve(), { once: true });
                clone.addEventListener("error", () => resolve(), {
                  once: true,
                });
              }),
            );
          }
          clones.set(source, clone);
          frame.head.appendChild(clone);
        }
        return Promise.all(loading);
      };

      const firstStyles = syncStyles();
      const headObserver = new MutationObserver(syncStyles);
      headObserver.observe(document.head, {
        childList: true,
        subtree: true,
        characterData: true,
      });
      firstStyles.then(() => {
        if (active) setPortalRoot(root);
      });
      disconnect = () => {
        active = false;
        headObserver.disconnect();
        for (const clone of clones.values()) clone.remove();
      };
    };

    iframe.addEventListener("load", attach);
    if (iframe.contentDocument?.readyState === "complete") attach();
    return () => {
      iframe.removeEventListener("load", attach);
      disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    const frame = portalRoot?.ownerDocument;
    if (!frame) return;
    const update = () => syncTheme(frame, themeMode);
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, [portalRoot, themeMode]);

  return (
    <div
      className="flex h-full min-h-0 w-full justify-center overflow-hidden"
      data-preview-device={device}
    >
      <iframe
        ref={iframeRef}
        title="Website preview canvas"
        srcDoc={previewDocument}
        className="h-full max-w-full border-0 bg-transparent"
        style={{ width: viewportWidths[device] }}
      />
      {portalRoot ? createPortal(children, portalRoot) : null}
    </div>
  );
}
