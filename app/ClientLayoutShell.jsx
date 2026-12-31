/* eslint-disable @next/next/no-img-element */
/* eslint-disable react/no-unescaped-entities */
"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Providers } from "./providers";
import Header from "@/components/Header";
import GlobalNetworkMonitor from "@/components/GlobalNetworkMonitor";
import WorkspaceProvider from "@/features/tools-workspace/WorkspaceProvider";
import { CacheProvider } from "@/React_Query_Caching/CacheProvider";
import {
  installStaleChunkAutoRecovery,
  stripReloadParamFromUrl,
} from "@/lib/studio/chunk-recovery";

const ConditionalGlobalHeader = dynamic(
  () => import("@/components/Header/ConditionalGlobalHeader"),
  { ssr: false },
);
const Footer = dynamic(() => import("@/components/Footer"), { ssr: true });
const ScrollToTop = dynamic(() => import("@/components/ScrollToTop"), {
  ssr: false,
});
const Toaster = dynamic(
  () => import("react-hot-toast").then((m) => m.Toaster),
  {
    ssr: false,
  },
);
const SiteAssistant = dynamic(
  () => import("@/features/site-assistant/components/SiteAssistant"),
  { ssr: false },
);

export default function ClientLayoutShell({ children }) {
  const pathname = usePathname() || "/";

  useEffect(() => {
    stripReloadParamFromUrl();
    return installStaleChunkAutoRecovery();
  }, []);

  useEffect(() => {
    const cleanupKey = "legacy-pwa-cleanup-v1";

    const cleanupLegacyPwa = async () => {
      if (localStorage.getItem(cleanupKey) === "done") return;

      const hadActiveController =
        "serviceWorker" in navigator &&
        Boolean(navigator.serviceWorker.controller);

      if ("serviceWorker" in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(
          registrations.map((registration) => registration.unregister()),
        );
      }

      if ("caches" in window) {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames.map((cacheName) => caches.delete(cacheName)),
        );
      }

      localStorage.setItem(cleanupKey, "done");

      if (hadActiveController) {
        window.location.reload();
      }
    };

    cleanupLegacyPwa().catch((error) => {
      console.error("Legacy service-worker cleanup failed:", error);
    });
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const isHomePage = pathname === "/";
  const isStandaloneWebsiteRoute = false;
  const isDoItAiPage = pathname === "/do-it-ai" || pathname.startsWith("/do-it-ai/");
  const isStudioPage =
    pathname === "/studio" || pathname.startsWith("/studio/");
  const isEmbedRoute =
    pathname === "/embed" || pathname.startsWith("/embed/");
  const isLockedAppShell = isDoItAiPage;
  const [isEmbeddedView, setIsEmbeddedView] = useState(isEmbedRoute);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isEmbedRoute) {
      setIsEmbeddedView(true);
      return;
    }
    const params = new URLSearchParams(window.location.search);
    const embedMode =
      params.get("embed") === "1" || params.get("app") === "1";
    setIsEmbeddedView(embedMode);
  }, [pathname, isEmbedRoute]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (isLockedAppShell || isStudioPage) {
      const prevBodyOverflow = document.body.style.overflow;
      const prevHtmlOverflow = document.documentElement.style.overflow;
      // Use CSS `clip` instead of `hidden` so browser focus/file-picker events
      // can NEVER programmatically scroll the locked app viewport off-screen into a blank void.
      document.body.style.overflow = "clip";
      document.documentElement.style.overflow = "clip";
      window.scrollTo(0, 0);
      return () => {
        document.body.style.overflow = prevBodyOverflow;
        document.documentElement.style.overflow = prevHtmlOverflow;
      };
    }
  }, [isLockedAppShell, isStudioPage]);

  const isSlugPage =
    pathname.startsWith("/ai-tools/") ||
    pathname.startsWith("/ai-seo/") ||
    pathname.startsWith("/ai-code/") ||
    pathname.startsWith("/ai-learn-earn/") ||
    pathname.startsWith("/free-ai-resources/") ||
    (pathname.startsWith("/ai-news/") && pathname.split("/").length === 3);

  return (
    <>
      <GlobalNetworkMonitor />

      <Providers>
        <WorkspaceProvider>
          {!isStudioPage &&
            !isEmbeddedView &&
            !isEmbedRoute &&
            !isStandaloneWebsiteRoute &&
            (isSlugPage ? <ConditionalGlobalHeader /> : <Header />)}

          <CacheProvider>
            <main
              className={
                isStudioPage
                  ? "h-dvh overflow-clip"
                  : isEmbedRoute
                  ? "min-h-0 bg-transparent"
                  : isEmbeddedView || isStandaloneWebsiteRoute
                  ? "min-h-screen"
                  : isLockedAppShell
                    ? "h-dvh pt-[80px] overflow-clip"
                    : isHomePage
                      ? ""
                      : "pt-[80px]"
              }
            >
              {children}
            </main>

            {!isLockedAppShell && !isEmbeddedView && !isEmbedRoute && !isStandaloneWebsiteRoute && !isStudioPage && <Footer />}
            {!isLockedAppShell && !isEmbeddedView && !isEmbedRoute && !isStandaloneWebsiteRoute && !isStudioPage && <ScrollToTop />}
            {!isLockedAppShell && !isEmbeddedView && !isEmbedRoute && !isStandaloneWebsiteRoute && !isStudioPage && pathname !== "/ai-content-writer" && <SiteAssistant />}
          </CacheProvider>

          <Toaster position="bottom-center" />
        </WorkspaceProvider>
      </Providers>
    </>
  );
}
