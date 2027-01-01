"use client";

import { accountSessionStorage } from "@/lib/auth/session-isolation";
import React, { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Bot,
  CalendarCheck2,
  ChevronDown,
  Crown,
  FilePenLine,
  FileSearch,
  KeyRound,
  LayoutDashboard,
  Link2,
  Lock,
  type LucideIcon,
  Mail,
  Menu,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  PlugZap,
  Plus,
  Share2,
  ShieldCheck,
  TrendingUp,
  X,
} from "lucide-react";
import { hydrateOwnedStudioSites } from "@/lib/studio/cloud-hydration";
import { installStaleChunkAutoRecovery } from "@/lib/studio/chunk-recovery";
import { useWorkspace } from "@/features/tools-workspace/WorkspaceProvider";
import RecentUrlsProvider from "@/features/tool-ui/recent-urls/RecentUrlsProvider";
import {
  createDefaultStudioState,
  dispatchStudioDrawer,
  loadStudioState,
  rememberActiveStudioSite,
  saveStudioStateOptimistic,
  subscribeStudioDrawer,
  subscribeStudioState,
} from "@/lib/studio/store";
import {
  filterArticlesForSite,
  loadStudioArticleLibrary,
  STUDIO_ARTICLES_CHANGED_EVENT,
} from "@/lib/studio/article-library";
import type {
  StudioRuntimeStatus,
  StudioWorkspaceState,
} from "@/lib/studio/types";
import { hasConnectedWebsite, isBrandProfileSite, studioSwitchDestination } from "@/lib/studio/site-scope";
import { useStudioQuota } from "@/lib/billing/use-studio-quota";
import { inferStudioCategoryFromPath, inferStudioResourceIdFromPath, installStudioTelemetryFetch, setStudioTelemetryContext } from "@/lib/studio/telemetry-client";
import { StudioSiteNavigation } from "./site-navigation";
import StudioWebsiteSwitcher from "./StudioWebsiteSwitcher";
import StudioGlobalDrawer from "./StudioGlobalDrawer";
import StudioTopBar from "./StudioTopBar";
import StudioPlanNotificationBanner from "./StudioPlanNotificationBanner";
import styles from "./studio-shell.module.css";
import StudioInlineEmbedPanel, {
  resolveStudioToolPath,
  type StudioInlineItem,
} from "./StudioInlineEmbedPanel";
import { SocialBrandIcon } from "./SocialBrandIcon";

interface SidebarNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  group: "brand" | "primary" | "distribution" | "seo" | "resources";
  badge?: string;
  requiresWebsite?: boolean;
}

const SOCIAL_PLATFORM_SUBLINKS: Array<{ channel: string; label: string }> = [
  { channel: "LinkedIn", label: "LinkedIn (Personal + Co)" },
  { channel: "Pinterest", label: "Pinterest" },
  { channel: "Substack", label: "Substack" },
  { channel: "Medium", label: "Medium" },
  { channel: "YouTube", label: "YouTube & Shorts" },
  { channel: "TikTok", label: "TikTok" },
  { channel: "Instagram", label: "Instagram" },
  { channel: "X", label: "X (Twitter)" },
  { channel: "Threads", label: "Threads" },
  { channel: "Facebook", label: "Facebook" },
  { channel: "Reddit", label: "Reddit" },
  { channel: "Quora", label: "Quora" },
  { channel: "Bluesky", label: "Bluesky" },
];

const SIDEBAR_ITEMS: SidebarNavItem[] = [
  {
    href: "/studio/feed",
    label: "Team Feed",
    icon: Newspaper,
    group: "brand",
  },
  {
    href: "/studio/overview",
    label: "Overview & Brand DNA",
    icon: LayoutDashboard,
    group: "brand",
  },
  {
    href: "/studio/growth",
    label: "Growth Tracker",
    icon: TrendingUp,
    group: "brand",
  },
  {
    href: "/studio/keywords",
    label: "Keyword Research",
    icon: KeyRound,
    group: "brand",
  },
  {
    href: "/studio/writer",
    label: "Content Writer",
    icon: FilePenLine,
    group: "primary",
  },
  {
    href: "/studio/social",
    label: "Social & Video Studio",
    icon: Share2,
    group: "distribution",
  },
  {
    href: "/studio/email",
    label: "Email Newsletter",
    icon: Mail,
    group: "distribution",
  },
  {
    href: "/studio/on-page",
    label: "On-Page SEO",
    icon: FileSearch,
    group: "seo",
    requiresWebsite: true,
  },
  {
    href: "/studio/technical",
    label: "Technical SEO",
    icon: ShieldCheck,
    group: "seo",
    requiresWebsite: true,
  },
  {
    href: "/studio/off-page",
    label: "Off-Page SEO",
    icon: Link2,
    group: "seo",
    requiresWebsite: true,
  },
  {
    href: "/studio/planner",
    label: "Editorial Planner",
    icon: CalendarCheck2,
    group: "seo",
  },
  {
    href: "/studio/vault",
    label: "Prompts",
    icon: BookOpen,
    group: "resources",
  },
  {
    href: "/studio/integrations",
    label: "Integrations",
    icon: PlugZap,
    group: "resources",
    requiresWebsite: true,
  },
  {
    href: "/studio/do-it-ai",
    label: "DoIt AI",
    icon: Bot,
    group: "resources",
  },
];

const PLAN_LABELS: Record<StudioWorkspaceState["planTier"], string> = {
  free: "Free Plan",
  pro_creator: "Pro Creator",
  pro_plus: "Pro Plus",
};

const ARTICLE_LIMITS: Record<StudioWorkspaceState["planTier"], number> = {
  free: 1,
  pro_creator: 20,
  pro_plus: 50,
};

export default function StudioShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/studio";
  useEffect(() => {
    const cleanupChunkRecovery = installStaleChunkAutoRecovery();
    const hideCachedStudio = (event: PageTransitionEvent) => {
      if (event.persisted) document.documentElement.dataset.studioSuspended = "true";
    };
    const reopenStudio = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pagehide", hideCachedStudio);
    window.addEventListener("pageshow", reopenStudio);
    return () => {
      cleanupChunkRecovery();
      window.removeEventListener("pagehide", hideCachedStudio);
      window.removeEventListener("pageshow", reopenStudio);
    };
  }, []);
  if (pathname !== "/studio/writer") return <PrivateStudio returnPath={pathname}>{children}</PrivateStudio>;
  return <Suspense fallback={<p className="p-4 text-sm" role="status">Opening Studio…</p>}>
    <WriterShell>{children}</WriterShell>
  </Suspense>;
}

function WriterShell({ children }: { children: ReactNode }) {
  const query = useSearchParams();
  const modes = query?.getAll("mode");
  if (modes?.length === 1 && modes[0] === "standalone") {
    return <PublicStudio returnPath="/studio/writer" directSignIn>{children}</PublicStudio>;
  }
  const search = query?.toString();
  return <PrivateStudio returnPath={search ? `/studio/writer?${search}` : "/studio/writer"}>{children}</PrivateStudio>;
}

function PublicStudio({ children, returnPath, directSignIn }: {
  children: ReactNode;
  returnPath: string;
  directSignIn?: boolean;
}) {
  const pathname = usePathname() || "/studio";
  return (
    <>
      <StudioTopBar pathname={pathname} returnPath={returnPath} directSignIn={directSignIn}
        actions={directSignIn && <div id="studio-writer-actions" className={styles.writerSlot} />}
        center={directSignIn && <div id="studio-writer-modes" className={styles.writerModes} />}>
        {directSignIn && <div id="studio-writer-document" className={styles.writerSlot} />}
        <div className={styles.breadcrumbs}>
          <span className={styles.moduleName}>{directSignIn ? "Content Writer" : "Studio"}</span>
        </div>
      </StudioTopBar>
      <div data-studio-scroll className={styles.scrollArea}>{children}</div>
    </>
  );
}

function OwnedStudioFrame({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    hydrateOwnedStudioSites()
      .then(() => { if (active) setStatus("ready"); })
      .catch(() => { if (active) setStatus("error"); });
    return () => { active = false; };
  }, [attempt]);
  if (status === "ready") return <StudioShellFrame>{children}</StudioShellFrame>;
  return (
    <main className="p-6 text-sm">
      {status === "loading" ? <p role="status">Loading your Studio workspace…</p> : (
        <div role="alert" className="mx-auto mt-10 max-w-md rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-white/10 dark:bg-[#181C24]">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Could not load your synced Studio workspace
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            This usually happens after a fresh deployment or a brief connection drop.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              className="rounded-lg bg-[#3B5BDB] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#364FC7] dark:bg-[#4F6BFF]"
              type="button"
              onClick={() => window.location.reload()}
            >
              Reload Studio
            </button>
            <button
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.06]"
              type="button"
              onClick={() => {
                setStatus("loading");
                setAttempt((value) => value + 1);
              }}
            >
              Try again
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

function PrivateStudio({ children, returnPath }: { children: ReactNode; returnPath: string }) {
  const account = useWorkspace();
  if (account?.authReady && account.user && !account.user.is_anonymous) {
    const loadsDrafts = /^\/studio\/social(?:[/?]|$)/.test(returnPath);
    if (loadsDrafts && account.privateDocumentsStatus === "loading") {
      return <PublicStudio returnPath={returnPath}>
        <p className="p-4 text-sm" role="status">Loading your saved drafts…</p>
      </PublicStudio>;
    }
    const content = loadsDrafts && account.privateDocumentsStatus === "unavailable" ? <>
      <div className="flex items-center gap-3 px-4 py-2 text-sm" role="alert">
        <span>Cloud drafts could not load. Drafts saved on this device are still available.</span>
        <button className="shrink-0 underline" type="button" onClick={account.retryPrivateDocuments}>Retry</button>
      </div>
      {children}
    </> : children;
    return <OwnedStudioFrame key={account.user.id}>{content}</OwnedStudioFrame>;
  }
  return (
    <PublicStudio returnPath={returnPath}>
      {!account?.authReady ? (
        <p className="p-4 text-sm" role="status">Opening Studio…</p>
      ) : (
        <div className="px-4 py-16">
          <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#0D1526]">
            <Lock size={20} className="text-[#5271FF] dark:text-[#9aabff]" aria-hidden="true" />
            <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Sign in to open your Studio</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Sign in to access your articles, connected websites, and SEO tools.
            </p>
            <Link
              href={`/auth?next=${encodeURIComponent(returnPath)}`}
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#4361EE] px-5 py-3 text-sm font-bold text-white hover:bg-[#3651D4]"
            >
              Sign in with Google
            </Link>
          </div>
        </div>
      )}
    </PublicStudio>
  );
}

function StudioLoading() {
  return <div role="status" aria-label="Loading website workspace" className="mx-auto max-w-[1360px] space-y-5 px-4 py-6">
    <div className="h-12 w-2/3 rounded-xl studio-shimmer" />
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-24 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-white/[0.08] dark:bg-[#181C26]">
          <div className="h-3 w-20 rounded studio-shimmer" />
          <div className="mt-4 h-6 w-16 rounded-md studio-shimmer" />
        </div>
      ))}
    </div>
    <div className="h-72 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-white/[0.08] dark:bg-[#181C26]">
      <div className="h-5 w-48 rounded studio-shimmer" />
      <div className="mt-4 h-48 w-full rounded-xl studio-shimmer" />
    </div>
  </div>;
}

function WorkspaceRoute({ destination, onArrive, children }: {
  destination: string | null;
  onArrive: () => void;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const query = useSearchParams()?.toString();
  const arrived = !destination || destination === pathname + (query ? `?${query}` : "");
  useEffect(() => {
    if (destination && arrived) onArrive();
  }, [destination, arrived, onArrive]);
  return arrived ? children : <StudioLoading />;
}

function SocialChannelUrlSync({
  pathname,
  onChannelChange,
}: {
  pathname: string;
  onChannelChange: (channel: string) => void;
}) {
  const searchParams = useSearchParams();
  const urlSocialChannel = searchParams?.get("channel") || "";
  useEffect(() => {
    if (pathname === "/studio/social" && urlSocialChannel) {
      onChannelChange(urlSocialChannel);
    }
  }, [pathname, urlSocialChannel, onChannelChange]);
  return null;
}

function StudioShellFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/studio";
  const router = useRouter();

  const [hydrated, setHydrated] = useState(false);
  const [studio, setStudio] = useState<StudioWorkspaceState>(
    createDefaultStudioState,
  );
  const [runtime, setRuntime] = useState<StudioRuntimeStatus>({
    unlimitedTesting: false,
    studioAiConfigured: true,
    providerLabel: "Studio Gateway",
  });
  const liveQuota = useStudioQuota();
  const isWriter = pathname === "/studio/writer" || pathname.startsWith("/studio/writer/");
  const [navPreference, setNavPreference] = useState<{ writer: boolean; collapsed: boolean } | null>(null);
  const sidebarCollapsed = navPreference?.writer === isWriter ? navPreference.collapsed : isWriter;
  const workspaceScroll = useRef<HTMLDivElement>(null);
  const mobileNav = useRef<HTMLDialogElement>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [articleCount, setArticleCount] = useState<{ siteId: string | null; count: number } | null>(null);
  const [switchDestination, setSwitchDestination] = useState<string | null>(null);
  const [activeSocialChannel, setActiveSocialChannel] = useState(() => {
    if (typeof window !== "undefined") {
      return new URLSearchParams(window.location.search).get("channel") || "LinkedIn";
    }
    return "LinkedIn";
  });
  const [socialNavOpen, setSocialNavOpen] = useState<boolean>(
    () => pathname === "/studio/social" || pathname.startsWith("/studio/social/"),
  );
  const [inlineWorkspaceItem, setInlineWorkspaceItem] =
    useState<StudioInlineItem | null>(null);

  useEffect(() => {
    const initial = loadStudioState();
    const site = initial.sites.find((candidate) => candidate.id === initial.activeSiteId) || initial.sites[0];
    rememberActiveStudioSite(site?.id ?? null);
    setStudio(initial);
    try {
      if (accountSessionStorage.getItem("doitwithai_studio_unlimited") === "1") {
        setRuntime((prev) => ({ ...prev, unlimitedTesting: true }));
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);

    fetch("/api/studio/runtime")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.unlimitedTesting === "boolean") {
          const isUnlim = Boolean(data.unlimitedTesting);
          setRuntime({
            unlimitedTesting: isUnlim,
            studioAiConfigured: Boolean(data.studioAiConfigured),
            providerLabel: String(data.providerLabel || "Studio Gateway"),
          });
          try {
            accountSessionStorage.setItem(
              "doitwithai_studio_unlimited",
              isUnlim ? "1" : "0",
            );
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {});

    return subscribeStudioState(() => {
      setStudio(loadStudioState());
    });
  }, []);

  useEffect(() => {
    setMobileNavOpen(false);
    if (workspaceScroll.current) workspaceScroll.current.scrollTop = 0;
    setInlineWorkspaceItem(null);
    if (typeof window !== "undefined") {
      const ch = new URLSearchParams(window.location.search).get("channel");
      if (ch) setActiveSocialChannel(ch);
      else if (pathname === "/studio/social") setActiveSocialChannel("LinkedIn");
    }
    if (pathname === "/studio/social" || pathname.startsWith("/studio/social/")) {
      setSocialNavOpen(true);
    }
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncChannel = () => {
      const ch = new URLSearchParams(window.location.search).get("channel");
      setActiveSocialChannel(ch || "LinkedIn");
    };
    const onChannelEvent = (e: Event) => {
      const ch = (e as CustomEvent<string>).detail;
      if (ch) setActiveSocialChannel(ch);
    };
    window.addEventListener("popstate", syncChannel);
    window.addEventListener("doitwithai:studio-social-channel", onChannelEvent);
    return () => {
      window.removeEventListener("popstate", syncChannel);
      window.removeEventListener(
        "doitwithai:studio-social-channel",
        onChannelEvent,
      );
    };
  }, []);

  useEffect(() => {
    return subscribeStudioDrawer((action) => {
      // The vault owns its playbook panel and public tool links.
      if (pathname === "/studio/vault" || pathname.startsWith("/studio/vault/")) {
        return;
      }
      if (action.type === "open-tool") {
        router.push(resolveStudioToolPath(action.slug));
      } else if (action.type === "open-playbook") {
        setInlineWorkspaceItem({
          type: "playbook",
          slug: action.slug,
          title: action.title,
          url: action.url,
          relatedTools: action.relatedTools,
        });
      }
    });
  }, [pathname, router]);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;

  useEffect(() => {
    installStudioTelemetryFetch();
  }, []);

  useEffect(() => {
    const siteId = activeSite?.id || "";
    const search = typeof window !== "undefined" ? window.location.search : "";
    const resourceId = inferStudioResourceIdFromPath(pathname, search);
    setStudioTelemetryContext({
      siteId,
      resourceId,
      category: inferStudioCategoryFromPath(pathname),
    });
  }, [activeSite, pathname]);

  useEffect(() => {
    let cancelled = false;
    const refreshArticlesCount = () => {
      void loadStudioArticleLibrary(activeSite, studio.sites)
        .then((all) => {
          if (cancelled) return;
          setArticleCount({ siteId: activeSite?.id ?? null, count: filterArticlesForSite(all, activeSite, studio.sites).length });
        })
        .catch(() => {});
    };
    refreshArticlesCount();
    window.addEventListener(STUDIO_ARTICLES_CHANGED_EVENT, refreshArticlesCount);
    return () => {
      cancelled = true;
      window.removeEventListener(
        STUDIO_ARTICLES_CHANGED_EVENT,
        refreshArticlesCount,
      );
    };
  }, [activeSite, studio.sites]);
  const siteArticlesCount = articleCount?.siteId === (activeSite?.id ?? null) ? articleCount.count : 0;
  const [feedUnread, setFeedUnread] = useState<{ siteId: string | null; count: number }>({
    siteId: null,
    count: 0,
  });
  useEffect(() => {
    const onFeedUnread = (e: Event) => {
      const detail = (e as CustomEvent<{ siteId?: string; unreadCount?: number }>).detail;
      if (detail?.siteId) {
        setFeedUnread({ siteId: detail.siteId, count: Number(detail.unreadCount || 0) });
      }
    };
    window.addEventListener("doitwithai:studio-feed-unread", onFeedUnread);
    return () => window.removeEventListener("doitwithai:studio-feed-unread", onFeedUnread);
  }, []);
  const siteFeedUnreadCount =
    feedUnread.siteId === (activeSite?.id ?? null) ? feedUnread.count : 0;
  const liveArticleLimit = liveQuota.limitFor("article");
  const maxArticles = liveArticleLimit > 0 ? liveArticleLimit : ARTICLE_LIMITS[studio.planTier];
  const isHubOrOnboarding =
    pathname === "/studio" ||
    pathname.startsWith("/studio/usage") ||
    pathname.startsWith("/studio/onboarding") ||
    pathname.startsWith("/studio/checkout");

  const currentNavItem = SIDEBAR_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
  const showNavigation = hydrated && !isHubOrOnboarding;
  const moduleTitle = currentNavItem?.label || (showNavigation ? "Studio" : undefined);

  useEffect(() => {
    const drawer = mobileNav.current;
    if (!drawer) return;
    if (mobileNavOpen && showNavigation && !drawer.open) drawer.showModal();
    else if ((!mobileNavOpen || !showNavigation) && drawer.open) drawer.close();
  }, [mobileNavOpen, showNavigation]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => { if (media.matches) setMobileNavOpen(false); };
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);

  const renderTopBar = () => (
    <StudioTopBar pathname={pathname} siteName={activeSite?.name}
      center={isWriter && <div id="studio-writer-modes" className={styles.writerModes} />}
      actions={isWriter ? <div id="studio-writer-actions" className={styles.writerSlot} /> : showNavigation ? (
      <>
        <button
          type="button"
          className={styles.topAction}
          onClick={() => dispatchStudioDrawer({ type: "open-copilot" })}
          aria-label="DoIt AI"
          title="DoIt AI"
        >
          <Bot size={15} aria-hidden="true" />
          <span className={styles.actionLabel}>DoIt AI</span>
        </button>
          <Link href="/studio/writer" aria-label="Write article" title="Write article" className={styles.topAction}>
            <FilePenLine size={15} aria-hidden="true" />
            <span className={styles.actionLabel}>Write Article</span>
          </Link>
      </>
    ) : undefined}>
      {showNavigation && (
        <>
          <button
            type="button"
            className={`${styles.topAction} ${styles.desktopNavToggle}`}
            aria-controls="studio-navigation"
            aria-expanded={!sidebarCollapsed}
            aria-label={sidebarCollapsed ? "Expand Studio navigation" : "Collapse Studio navigation"}
            title={sidebarCollapsed ? "Expand Studio navigation" : "Collapse Studio navigation"}
            onClick={() => setNavPreference({ writer: isWriter, collapsed: !sidebarCollapsed })}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={17} aria-hidden="true" /> : <PanelLeftClose size={17} aria-hidden="true" />}
          </button>
          <button
            type="button"
            className={`${styles.topAction} ${styles.mobileNavToggle}`}
            aria-controls="studio-mobile-navigation"
            aria-expanded={mobileNavOpen}
            aria-label="Open Studio navigation"
            onClick={() => setMobileNavOpen(true)}
          >
            <Menu size={18} aria-hidden="true" />
          </button>
        </>
      )}
      {isWriter && <div id="studio-writer-document" className={styles.writerSlot} />}
      <div className={styles.breadcrumbs}>
        <Link href="/studio" className={`${styles.siteName} ${moduleTitle ? styles.siteWithModule : ""}`}
          title={showNavigation ? activeSite?.name || "Workspace" : "Studio"}>
          {showNavigation ? activeSite?.name || "Workspace" : "Studio"}
        </Link>
        {moduleTitle && <>
          <span className={styles.divider} aria-hidden="true">/</span>
          <span className={styles.moduleName} title={moduleTitle}>{moduleTitle}</span>
        </>}
        {showNavigation && activeSite && (
          isBrandProfileSite(activeSite) ? (
            <span className={styles.syncCount}>Custom Workspace</span>
          ) : activeSite.sitemapUrls.length > 0 ? (
            <span className={styles.syncCount}>{activeSite.sitemapUrls.length} URLs synced</span>
          ) : null
        )}
      </div>
    </StudioTopBar>
  );

  const renderStandalone = (content: ReactNode) => (
    <>
      {renderTopBar()}
      <div ref={workspaceScroll} data-studio-scroll className={styles.scrollArea}>{content}</div>
    </>
  );

  const handleSelectSite = (siteId: string, section = pathname, articleId?: string) => {
    if (!studio.sites.some((site) => site.id === siteId)) return;
    if (siteId === activeSite?.id && section === pathname && !articleId) {
      setMobileNavOpen(false);
      return;
    }
    const href = studioSwitchDestination(section, articleId);
    if (href !== window.location.pathname + window.location.search) {
      setSwitchDestination(href);
      if (href.split("?")[0] === pathname) window.history.replaceState(null, "", href);
      else router.push(href);
    }
    setMobileNavOpen(false);
    setInlineWorkspaceItem(null);
    setActiveSocialChannel("LinkedIn");
    if (workspaceScroll.current) workspaceScroll.current.scrollTop = 0;
    setStudio(saveStudioStateOptimistic((prev) => ({ ...prev, activeSiteId: siteId })));
  };

  const renderWorkspace = (content: ReactNode) => (
    <StudioSiteNavigation.Provider value={handleSelectSite}>
      <Suspense fallback={<StudioLoading />}>
        <WorkspaceRoute destination={switchDestination} onArrive={() => setSwitchDestination(null)}>
          <RecentUrlsProvider key={activeSite?.id ?? "unassigned"} studioSiteId={activeSite?.id ?? null}>
            {content}
            <StudioGlobalDrawer activeSite={activeSite} />
          </RecentUrlsProvider>
        </WorkspaceRoute>
      </Suspense>
    </StudioSiteNavigation.Provider>
  );

  if (!hydrated) return renderStandalone(<StudioLoading />);
  if (isHubOrOnboarding) return renderStandalone(renderWorkspace(children));

  // LEVEL 2: CONNECTED WEBSITE LEFT-SIDEBAR SAAS DASHBOARD
  const renderSidebarContent = (compact: boolean) => (
    <div className={`flex h-full flex-col justify-between ${styles.navContents}`} data-compact={compact}>
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {/* Top Hub Back-Link + Active Website Selector */}
        <div className="space-y-2.5">
          {!compact && (
            <Link href="/studio"
              onMouseEnter={() => router.prefetch("/studio")}
              className="inline-flex items-center gap-1.5 px-1 text-xs font-semibold text-slate-500 hover:text-[#3B5BDB] dark:text-slate-400 dark:hover:text-[#9CB0FF]"
            >
              <ArrowLeft size={13} aria-hidden="true" />
              Workspace Hub
            </Link>
          )}

          {activeSite ? (
            <StudioWebsiteSwitcher sites={studio.sites} activeSite={activeSite} compact={compact} onSelect={handleSelectSite} />
          ) : !compact && (
            <Link href="/studio/onboarding" className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#5271FF]/50 px-3 py-2.5 text-xs font-semibold text-[#5271FF] dark:text-[#9aabff]">
              <Plus size={14} /> Connect Your Website
            </Link>
          )}
        </div>

        {/* 1. Brand Foundation & Content Workspace (Top Priority) */}
        <div className="space-y-1.5">
          {SIDEBAR_ITEMS.filter((i) => i.group === "brand").map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onMouseEnter={() => router.prefetch(item.href)}
                onFocus={() => router.prefetch(item.href)}
                onClick={() => setInlineWorkspaceItem(null)}
                title={compact ? item.label : undefined}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition ${
                  compact ? "justify-center px-2" : ""
                } ${
                  active
                    ? "bg-slate-900 font-semibold text-white shadow-sm dark:bg-white/[0.1] dark:text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                }`}
              >
                <Icon
                  size={16}
                  className={`shrink-0 ${
                    active ? "text-[#9aabff]" : "text-slate-400"
                  }`}
                />
                {!compact && (
                  <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                    <span className="truncate">{item.label}</span>
                    {item.href === "/studio/feed" && siteFeedUnreadCount > 0 && (
                      <span className="rounded-full bg-[#3B5BDB] px-2 py-0.5 text-[11px] font-bold text-white dark:bg-[#4F6BFF]">
                        {siteFeedUnreadCount > 9 ? "9+" : siteFeedUnreadCount}
                      </span>
                    )}
                  </span>
                )}
              </Link>
            );
          })}

          {SIDEBAR_ITEMS.filter((i) => i.group === "primary").map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onMouseEnter={() => router.prefetch(item.href)}
                onFocus={() => router.prefetch(item.href)}
                onClick={() => {
                  setInlineWorkspaceItem(null);
                  window.dispatchEvent(
                    new CustomEvent("doitwithai:studio-distribution-reset", {
                      detail: "/studio/writer",
                    }),
                  );
                }}
                title={compact ? item.label : undefined}
                className={`flex items-center rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${
                  compact ? "justify-center px-2" : "justify-between"
                } ${
                  active
                    ? "bg-[#3B5BDB] text-white shadow-sm shadow-[#3B5BDB]/25 dark:bg-[#4F6BFF]"
                    : "border border-[#3B5BDB]/25 bg-[#3B5BDB]/[0.07] text-[#3B5BDB] hover:bg-[#3B5BDB]/[0.13] dark:border-[#4F6BFF]/30 dark:bg-[#4F6BFF]/10 dark:text-[#b4c2ff]"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon size={16} className="shrink-0" />
                  {!compact && <span className="truncate">{item.label}</span>}
                </span>
                {!compact && siteArticlesCount > 0 && (
                  <span
                    title={`${siteArticlesCount} saved article${siteArticlesCount === 1 ? "" : "s"}`}
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#3B5BDB]/15 text-[#3B5BDB] dark:bg-[#4F6BFF]/20 dark:text-[#b4c2ff]"
                    }`}
                  >
                    {siteArticlesCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* 2. Content & Social Distribution Studios (Directly Below Content Writer) */}
        <div>
          {!compact && (
            <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Social &amp; Distribution
            </p>
          )}
          <nav aria-label="Social and Email studios" className="space-y-1">
            {SIDEBAR_ITEMS.filter((i) => i.group === "distribution").map(
              (item) => {
                const Icon = item.icon;
                const isEmail = item.href === "/studio/email";
                const isSocialRoot = item.href === "/studio/social";
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <React.Fragment key={item.href}>
                    {isSocialRoot ? (
                      <button
                        type="button"
                        aria-expanded={socialNavOpen}
                        onMouseEnter={() => router.prefetch("/studio/social")}
                        onClick={() => setSocialNavOpen((prev) => !prev)}
                        title={
                          compact
                            ? `${item.label} (${socialNavOpen ? "Collapse" : "Expand"})`
                            : undefined
                        }
                        className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-[13px] font-medium transition ${
                          compact ? "justify-center px-2" : "justify-between"
                        } ${
                          active
                            ? "border-slate-200 bg-slate-100 font-semibold text-slate-900 dark:border-white/[0.08] dark:bg-white/[0.08] dark:text-white"
                            : "border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon
                            size={16}
                            className={`shrink-0 ${
                              active ? "text-[#3B5BDB] dark:text-[#9aabff]" : "text-slate-400"
                            }`}
                          />
                          {!compact && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </span>
                        {!compact && (
                          <ChevronDown
                            size={14}
                            aria-hidden="true"
                            className={`shrink-0 text-slate-400 transition-transform duration-300 ease-out ${
                              socialNavOpen ? "rotate-180 text-[#3B5BDB] dark:text-[#9aabff]" : ""
                            }`}
                          />
                        )}
                      </button>
                    ) : (
                      <Link
                        href={item.href}
                        onMouseEnter={() => router.prefetch(item.href)}
                        onFocus={() => router.prefetch(item.href)}
                        onClick={() => {
                          setInlineWorkspaceItem(null);
                          window.dispatchEvent(
                            new CustomEvent(
                              "doitwithai:studio-distribution-reset",
                              { detail: item.href },
                            ),
                          );
                        }}
                        title={compact ? item.label : undefined}
                        className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-[13px] font-medium transition ${
                          compact ? "justify-center px-2" : ""
                        } ${
                          active
                            ? "border-slate-200 bg-slate-100 font-semibold text-slate-900 dark:border-white/[0.08] dark:bg-white/[0.08] dark:text-white"
                            : "border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                        }`}
                      >
                        {isEmail ? (
                          <SocialBrandIcon channel="Email" size={22} />
                        ) : (
                          <Icon
                            size={16}
                            className={`shrink-0 ${
                              active ? "text-[#9aabff]" : "text-slate-400"
                            }`}
                          />
                        )}
                        {!compact && (
                          <span className="truncate">{item.label}</span>
                        )}
                        {!compact && isEmail && liveQuota.isModuleLocked("email_newsletter") && (
                          <Lock
                            size={12}
                            className="ml-auto shrink-0 text-amber-500/85 dark:text-amber-400/85"
                            aria-label="Pro feature"
                          />
                        )}
                      </Link>
                    )}

                    {isSocialRoot && (
                      <div
                        aria-hidden={!socialNavOpen}
                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                          socialNavOpen
                            ? "grid-rows-[1fr] opacity-100"
                            : "pointer-events-none grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div
                            className={
                              compact
                                ? "space-y-1.5 pt-1"
                                : "ml-3 space-y-0.5 border-l border-slate-200/80 pl-2 pt-1 pb-1 dark:border-white/[0.08]"
                            }
                          >
                            {SOCIAL_PLATFORM_SUBLINKS.map((sub) => {
                              const subActive =
                                pathname === "/studio/social" &&
                                activeSocialChannel.toLowerCase() ===
                                  sub.channel.toLowerCase();
                              const maxCh = liveQuota.policy.limits.socialChannelsMax;
                              const picked = liveQuota.selectedSocialChannels;
                              const subLocked =
                                !liveQuota.loading &&
                                liveQuota.enforcementEnabled &&
                                !liveQuota.isUnlimited &&
                                maxCh >= 0 &&
                                maxCh < 10 &&
                                picked.length >= maxCh &&
                                !picked.some(
                                  (c) => c.trim().toLowerCase() === sub.channel.toLowerCase(),
                                );
                              const subHref = `/studio/social?channel=${encodeURIComponent(sub.channel)}`;
                              return (
                                <Link
                                  key={sub.channel}
                                  href={subHref}
                                  prefetch={false}
                                  onMouseEnter={() => router.prefetch("/studio/social")}
                                  tabIndex={socialNavOpen ? 0 : -1}
                                  title={compact ? sub.label : undefined}
                                  onClick={() => {
                                    setInlineWorkspaceItem(null);
                                    setActiveSocialChannel(sub.channel);
                                    window.dispatchEvent(
                                      new CustomEvent(
                                        "doitwithai:studio-distribution-reset",
                                        { detail: `/studio/social?channel=${sub.channel}` },
                                      ),
                                    );
                                  }}
                                  className={`flex items-center rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                                    compact ? "justify-center px-1.5" : "justify-between"
                                  } ${
                                    subActive
                                      ? "border-slate-200 bg-white font-semibold text-slate-900 shadow-xs dark:border-white/[0.1] dark:bg-white/[0.09] dark:text-white"
                                      : subLocked
                                        ? "border-transparent text-slate-400 hover:bg-slate-100/70 hover:text-slate-600 dark:text-slate-500 dark:hover:bg-white/[0.04] dark:hover:text-slate-300"
                                        : "border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.05] dark:hover:text-white"
                                  }`}
                                >
                                  <span className="flex min-w-0 items-center gap-2.5">
                                    <SocialBrandIcon
                                      channel={sub.channel}
                                      size={24}
                                    />
                                    {!compact && (
                                      <span className="truncate text-[12.5px] font-medium">
                                        {sub.label}
                                      </span>
                                    )}
                                  </span>
                                  {!compact && subLocked ? (
                                    <Lock
                                      size={11}
                                      className="shrink-0 text-amber-500/85 dark:text-amber-400/85"
                                      aria-label="Upgrade to unlock channel"
                                    />
                                  ) : !compact && subActive ? (
                                    <span
                                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B5BDB] dark:bg-[#4F6BFF]"
                                    />
                                  ) : null}
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                );
              },
            )}
          </nav>
        </div>

        {/* 3. SEO & Website Growth Pillars */}
        <div>
          {!compact && (
            <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              SEO &amp; Growth
            </p>
          )}
          <nav aria-label="Website SEO modules" className="space-y-1">
            {SIDEBAR_ITEMS.filter((i) => i.group === "seo").map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const lockedByPlan = item.href === "/studio/planner" && liveQuota.isModuleLocked("editorial_planner");
              const lockedForProfile = Boolean(
                (item.requiresWebsite && activeSite && !hasConnectedWebsite(activeSite)) || lockedByPlan,
              );
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => router.prefetch(item.href)}
                  onFocus={() => router.prefetch(item.href)}
                  onClick={() => setInlineWorkspaceItem(null)}
                  title={
                    lockedForProfile
                      ? `${item.label} — Requires a connected website`
                      : compact
                        ? item.label
                        : undefined
                  }
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition ${
                    compact ? "justify-center px-2" : ""
                  } ${
                    active
                      ? "bg-slate-900 font-semibold text-white shadow-sm dark:bg-white/[0.1] dark:text-white"
                      : lockedForProfile
                        ? "text-slate-400 hover:bg-slate-100/80 hover:text-slate-600 dark:text-slate-500 dark:hover:bg-white/[0.04] dark:hover:text-slate-300"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                  }`}
                >
                  <Icon
                    size={16}
                    className={`shrink-0 ${
                      active ? "text-[#9aabff]" : "text-slate-400"
                    }`}
                  />
                  {!compact && <span className="truncate">{item.label}</span>}
                  {!compact && lockedForProfile && (
                    <Lock
                      size={12}
                      className="ml-auto shrink-0 text-amber-500/85 dark:text-amber-400/85"
                      aria-label="Requires a website"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Knowledge Vault & DoIt AI */}
        <div>
          {!compact && (
            <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Knowledge &amp; Copilot
            </p>
          )}
          <div className="space-y-1">
            {SIDEBAR_ITEMS.filter((i) => i.group === "resources").map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const lockedForProfile = Boolean(
                item.requiresWebsite && activeSite && !hasConnectedWebsite(activeSite),
              );
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => router.prefetch(item.href)}
                  onFocus={() => router.prefetch(item.href)}
                  onClick={() => setInlineWorkspaceItem(null)}
                  title={
                    lockedForProfile
                      ? `${item.label} — Requires a connected website`
                      : compact
                        ? item.label
                        : undefined
                  }
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition ${
                    compact ? "justify-center px-2" : ""
                  } ${
                    active
                      ? "bg-slate-900 font-semibold text-white shadow-sm dark:bg-white/[0.1] dark:text-white"
                      : lockedForProfile
                        ? "text-slate-400 hover:bg-slate-100/80 hover:text-slate-600 dark:text-slate-500 dark:hover:bg-white/[0.04] dark:hover:text-slate-300"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                  }`}
                >
                  <Icon
                    size={16}
                    className={`shrink-0 ${
                      item.href === "/studio/do-it-ai"
                        ? "text-[#3B5BDB] dark:text-[#6B8AFF]"
                        : active
                          ? "text-[#9aabff]"
                          : "text-slate-400"
                    }`}
                  />
                  {!compact && <span className="truncate">{item.label}</span>}
                  {!compact && lockedForProfile && (
                    <Lock
                      size={12}
                      className="ml-auto shrink-0 text-amber-500/85 dark:text-amber-400/85"
                      aria-label="Requires a website"
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Utility Footer: Live Plan & Monthly Quota Widget */}
      <div className="space-y-2 border-t border-slate-200/80 p-3 dark:border-white/[0.08]">
        {!compact && (() => {
          const snap = liveQuota.snapshot;
          const isUnlim = liveQuota.isUnlimited;
          const artUsed = snap?.usage.articles ?? 0;
          const artLimit = liveQuota.policy.limits.articles + (snap?.bonus.articles ?? 0);
          const visUsed = snap?.usage.visuals ?? 0;
          const visLimit = liveQuota.policy.limits.visuals + (snap?.bonus.visuals ?? 0);
          const artPct = isUnlim || artLimit <= 0 ? 0 : Math.min(100, Math.round((artUsed / artLimit) * 100));
          const visPct = isUnlim || visLimit <= 0 ? 0 : Math.min(100, Math.round((visUsed / visLimit) * 100));

          return (
            <Link
              href="/studio/usage"
              onMouseEnter={() => router.prefetch("/studio/usage")}
              className="block rounded-xl border border-slate-200/90 bg-slate-50/90 p-3 text-xs transition hover:border-[#3B5BDB]/45 hover:bg-white hover:shadow-xs dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-[#4F6BFF]/45 dark:hover:bg-white/[0.05]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
                  <Crown
                    size={13}
                    className={
                      isUnlim
                        ? "text-emerald-500"
                        : liveQuota.planTier === "pro" || liveQuota.planTier === "agency"
                          ? "text-amber-500"
                          : "text-[#3B5BDB]"
                    }
                  />
                  {liveQuota.policy.label}
                </span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {isUnlim
                    ? "Unrestricted"
                    : snap
                      ? `Resets in ${snap.daysUntilReset}d`
                      : "View usage"}
                </span>
              </div>
              {!isUnlim && (
                <div className="mt-2.5 space-y-2">
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-300">
                      <span>Articles</span>
                      <span className={`font-semibold tabular-nums ${artPct >= 100 ? "text-rose-500" : artPct >= 80 ? "text-amber-500" : ""}`}>{artUsed}/{artLimit}</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                      <div
                        className={`h-full rounded-full ${artPct >= 100 ? "bg-rose-500" : artPct >= 80 ? "bg-amber-500" : "bg-[#3B5BDB] dark:bg-[#4F6BFF]"}`}
                        style={{ width: `${artPct}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-300">
                      <span>Visuals</span>
                      <span className={`font-semibold tabular-nums ${visPct >= 100 ? "text-rose-500" : visPct >= 80 ? "text-amber-500" : ""}`}>{visUsed}/{visLimit}</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                      <div
                        className={`h-full rounded-full ${visPct >= 100 ? "bg-rose-500" : visPct >= 80 ? "bg-amber-500" : "bg-[#3B5BDB] dark:bg-[#4F6BFF]"}`}
                        style={{ width: `${visPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}
              <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/80 pt-2 text-[11px] font-semibold text-[#3B5BDB] dark:border-white/[0.08] dark:text-[#9CB0FF]">
                <span>Plan, Usage &amp; Billing</span>
                <span>→</span>
              </div>
            </Link>
          );
        })()}
      </div>
    </div>
  );

  return (
    <>
      <Suspense fallback={null}>
        <SocialChannelUrlSync
          pathname={pathname}
          onChannelChange={setActiveSocialChannel}
        />
      </Suspense>
      {renderTopBar()}
      <div className={styles.body}>
        <aside id="studio-navigation" aria-label="Studio navigation" className={styles.desktopNav} data-collapsed={sidebarCollapsed}>
          {renderSidebarContent(sidebarCollapsed)}
        </aside>

        <dialog
          id="studio-mobile-navigation"
          ref={mobileNav}
          className={styles.mobileNav}
          aria-labelledby="studio-mobile-navigation-title"
          onClose={() => setMobileNavOpen(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget ||
              (event.target instanceof Element && event.target.closest("a[href]"))) setMobileNavOpen(false);
          }}
        >
          <div className={styles.mobileNavHeader}>
            <span id="studio-mobile-navigation-title">Studio navigation</span>
            <button type="button" className={styles.topAction} aria-label="Close Studio navigation" onClick={() => setMobileNavOpen(false)}>
              <X size={17} aria-hidden="true" />
            </button>
          </div>
          <div className={styles.mobileNavBody}>{renderSidebarContent(false)}</div>
        </dialog>

        <div ref={workspaceScroll} data-studio-scroll className={styles.scrollArea}>
          <div className={`mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 ${isWriter ? styles.writerContainer : ""}`}>
              <StudioPlanNotificationBanner />
              {renderWorkspace(inlineWorkspaceItem ? (
                <StudioInlineEmbedPanel
                  item={inlineWorkspaceItem}
                  activeSite={activeSite}
                  backLabel={`Back to ${currentNavItem?.label || "Dashboard"}`}
                  completedPlaybookSlugs={studio.completedPlaybookSlugs}
                  onBack={() => setInlineWorkspaceItem(null)}
                />
              ) : (
                children
              ))}
          </div>
        </div>
      </div>
    </>
  );
}
