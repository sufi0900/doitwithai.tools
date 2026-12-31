"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRightLeft,
  Bookmark,
  ChevronDown,
  Clock,
  Compass,
  FileCode2,
  KeyRound,
  LayoutGrid,
  Link2,
  MapPin,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PenTool,
  Search,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { categories, tools, toolPath } from "../tool-catalog/catalog";
import { topics, getTopicMeta, topicStyle } from "../tool-catalog/discovery";
import { ToolActions } from "./ToolActions";
import { useWorkspace, type WorkspaceView } from "./WorkspaceProvider";
import "./workspace.css";
import { RecentUrlSettings } from "../tool-ui/recent-urls/RecentUrlsProvider";
import { detectPlatformBrandBySlug, PlatformBrandIcon } from "../tool-ui/PlatformBrandIcon";

const TOPIC_ICONS: Record<string, typeof Search> = {
  conversion: ArrowRightLeft,
  "off-page": Link2,
  "on-page": Search,
  technical: FileCode2,
  writing: PenTool,
  keywords: KeyRound,
  "ai-search": Sparkles,
  social: Share2,
  "local-seo": MapPin,
};
const VIEWS = [
  { id: "all", label: "All", icon: LayoutGrid },
  { id: "saved", label: "Saved", icon: Bookmark },
  { id: "recent", label: "Recent", icon: Clock },
] as const;

export default function ToolsShell({ children }: { children: ReactNode }) {
  const pathname = usePathname(),
    router = useRouter(),
    workspace = useWorkspace()!;
  const [query, setQuery] = useState(""),
    [drawerOpen, setDrawerOpen] = useState(false),
    [openSections, setOpenSections] = useState<Record<string, boolean>>({}),
    [embedConfig, setEmbedConfig] = useState<{
      active: boolean;
      isStudioEmbed: boolean;
      accent: string;
      bg: string;
      brand: string;
      title: string;
      subtitle: string;
    }>({
      active: false,
      isStudioEmbed: false,
      accent: "",
      bg: "",
      brand: "",
      title: "",
      subtitle: "",
    });
  const triggerRef = useRef<HTMLButtonElement>(null),
    drawerRef = useRef<HTMLDivElement>(null),
    restoreRef = useRef<HTMLButtonElement>(null),
    collapseRef = useRef<HTMLButtonElement>(null),
    embedRootRef = useRef<HTMLDivElement>(null);
  const current = tools.find((tool) => toolPath(tool.slug) === pathname),
    isCatalog = !current;
  const collapsed = workspace.sidebarCollapsed;
  const trimmedQuery = query.toLowerCase().trim();
  useEffect(() => {
    setDrawerOpen(false);
    if (current) workspace.visit(current.id);
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const isEmbed =
        params.get("embed") === "1" || params.get("app") === "1";
      const isStudioEmbed = params.get("studio") === "1";
      const rawAccent = (params.get("accent") || "").trim();
      const rawBg = (params.get("bg") || "").trim();
      const brand = params.get("brand") || "";
      const title = params.get("title") || "";
      const subtitle = params.get("subtitle") || "";
      setEmbedConfig({
        active: isEmbed,
        isStudioEmbed,
        accent: rawAccent
          ? rawAccent.startsWith("#")
            ? rawAccent
            : `#${rawAccent}`
          : "",
        bg: rawBg ? (rawBg.startsWith("#") ? rawBg : `#${rawBg}`) : "",
        brand,
        title,
        subtitle,
      });

      if (isEmbed && (title || subtitle)) {
        const timer = window.setTimeout(() => {
          const h1 = document.querySelector(".diwai-embedded-tool-root h1");
          if (h1 && title) h1.textContent = title;
          const desc = h1?.parentElement?.querySelector("p.mt-5");
          if (desc && subtitle) desc.textContent = subtitle;
        }, 120);
        return () => window.clearTimeout(timer);
      }
    }
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!embedConfig.active) return;
    const root = embedRootRef.current;
    if (!root) return;
    const contentWrapper = root.lastElementChild as HTMLElement | null;
    if (!contentWrapper) return;

    const getBlocks = (): HTMLElement[] => {
      const nonMeta = (el: Element): el is HTMLElement =>
        el instanceof HTMLElement &&
        !["SCRIPT", "STYLE", "LINK", "TEMPLATE"].includes(el.tagName);

      let container: HTMLElement = contentWrapper;
      const topChildren = Array.from(container.children).filter(nonMeta);
      if (
        topChildren.length === 1 &&
        (topChildren[0]!.tagName === "MAIN" || topChildren[0]!.tagName === "DIV")
      ) {
        const innerChildren = Array.from(topChildren[0]!.children).filter(nonMeta);
        if (innerChildren.length > 1) {
          container = topChildren[0]!;
        }
      }
      return Array.from(container.children).filter(nonMeta);
    };

    const isInteractiveBlock = (block: HTMLElement): boolean => {
      if (
        block.querySelector(
          'input, textarea, select, form, canvas, [contenteditable="true"], [role="tablist"]',
        )
      ) {
        return true;
      }
      if (block.tagName === "HEADER" || block.querySelector("h1")) {
        return false;
      }
      const buttons = Array.from(block.querySelectorAll("button"));
      return buttons.some(
        (btn) =>
          !btn.closest("nav") && !btn.closest('[data-portable-hero-bar="true"]'),
      );
    };

    const pruneStaticChrome = () => {
      const blocks = getBlocks();
      if (blocks.length === 0) return;

      const interactiveIndices: number[] = [];
      blocks.forEach((block, idx) => {
        if (isInteractiveBlock(block)) interactiveIndices.push(idx);
      });

      // Safety invariant: never hide anything if no interactive block was detected
      if (interactiveIndices.length === 0) {
        blocks.forEach((b) => b.removeAttribute("data-studio-embed-hidden"));
        return;
      }

      const firstInteractive = interactiveIndices[0]!;
      const lastInteractive = interactiveIndices[interactiveIndices.length - 1]!;

      blocks.forEach((block, idx) => {
        if (isInteractiveBlock(block)) {
          block.removeAttribute("data-studio-embed-hidden");
        } else if (idx < firstInteractive) {
          if (
            block.querySelector("h1") &&
            !block.querySelector("input, textarea, select, form")
          ) {
            block.setAttribute("data-studio-embed-hidden", "true");
          } else {
            block.removeAttribute("data-studio-embed-hidden");
          }
        } else if (idx > lastInteractive) {
          if (!block.querySelector("input, textarea, select, form, canvas")) {
            block.setAttribute("data-studio-embed-hidden", "true");
          } else {
            block.removeAttribute("data-studio-embed-hidden");
          }
        } else {
          block.removeAttribute("data-studio-embed-hidden");
        }
      });
    };

    pruneStaticChrome();
    const timer = window.setTimeout(pruneStaticChrome, 150);
    const observer = new MutationObserver(() => pruneStaticChrome());
    observer.observe(contentWrapper, { childList: true, subtree: true });
    const stopObserverTimer = window.setTimeout(
      () => observer.disconnect(),
      3000,
    );

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(stopObserverTimer);
      observer.disconnect();
    };
  }, [embedConfig.active, pathname]);
  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    function key(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        triggerRef.current?.focus();
      }
      if (event.key === "Tab") {
        const elements = Array.from(
          drawerRef.current?.querySelectorAll<HTMLElement>(
            "a[href],button:not([disabled]),input:not([disabled]),summary",
          ) || [],
        );
        const first = elements[0],
          last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    }
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", key);
    };
  }, [drawerOpen]);
  function selectView(view: WorkspaceView) {
    workspace.setActiveTopic("");
    workspace.selectView(view);
    setDrawerOpen(false);
    if (pathname !== "/tools") router.push(`/tools#view=${view}`);
    else
      document
        .getElementById("tool-finder-section")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function selectTopic(id: string) {
    workspace.setActiveTopic(workspace.activeTopic === id ? "" : id);
    workspace.selectView("all");
    setDrawerOpen(false);
    if (pathname !== "/tools") router.push("/tools");
    else
      document
        .getElementById("tool-finder-section")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function collapse() {
    workspace.setSidebarCollapsed(true);
    requestAnimationFrame(() => restoreRef.current?.focus());
  }
  function restore() {
    workspace.setSidebarCollapsed(false);
    requestAnimationFrame(() => collapseRef.current?.focus());
  }
  const countFor = (view: WorkspaceView) =>
    view === "saved"
      ? workspace.saved.length
      : view === "recent"
        ? workspace.recent.length
        : tools.length;
  const renderNavigation = (mobile = false) => (
    <div className="workspace-navigation">
      <div className="workspace-nav-controls">
        <div className="workspace-nav-title">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <Compass size={17} className="text-primary" />
            Tools{" "}
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {tools.length}
            </span>
          </span>
          <button
            type="button"
            ref={mobile ? undefined : collapseRef}
            className="workspace-nav-control"
            aria-label={
              mobile ? "Close navigation" : "Collapse tool navigation sidebar"
            }
            onClick={() => {
              if (mobile) {
                setDrawerOpen(false);
                triggerRef.current?.focus();
              } else collapse();
            }}
          >
            {mobile ? <X size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>
        <div className="workspace-nav-tabs" aria-label="Tool views">
          {VIEWS.map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              aria-label={`${label} tools`}
              aria-pressed={
                workspace.view === id && !workspace.activeTopic && isCatalog
              }
              onClick={() => selectView(id)}
            >
              <Icon size={13} />
              <span>{label}</span>
              <span className="workspace-tab-count">{countFor(id)}</span>
            </button>
          ))}
        </div>
        <div className="workspace-nav-search">
          <Search size={14} aria-hidden="true" />
          <input
            type="search"
            aria-label="Find a tool in navigation"
            placeholder="Find a tool…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button
              type="button"
              aria-label="Clear sidebar search"
              onClick={() => setQuery("")}
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>
      <nav
        className="workspace-tool-list"
        aria-label={mobile ? "Browse tools" : "Browse tool categories"}
      >
        {topics.map((topic) => {
          const meta = getTopicMeta(topic.id, topic.name),
            Icon = TOPIC_ICONS[topic.id] || Sparkles;
          const items = tools.filter(
            (tool) =>
              tool.topics[0] === topic.id &&
              (!trimmedQuery ||
                [tool.name, ...tool.tags].some((text) =>
                  text.toLowerCase().includes(trimmedQuery),
                )),
          );
          if (!items.length) return null;
          const open = trimmedQuery ? true : openSections[topic.id] !== false;
          return (
            <section
              key={topic.id}
              className="workspace-topic-group"
              data-topic={topic.id}
              style={topicStyle(meta)}
            >
              <div className="workspace-topic-heading">
                <button
                  type="button"
                  className="workspace-topic-filter"
                  aria-pressed={workspace.activeTopic === topic.id}
                  title={`Show ${meta.shortName} tools`}
                  onClick={() => selectTopic(topic.id)}
                >
                  <Icon size={15} />
                  <span>{meta.shortName}</span>
                  <span className="workspace-topic-count">{items.length}</span>
                </button>
                <button
                  type="button"
                  className="workspace-topic-toggle"
                  aria-label={`${open ? "Collapse" : "Expand"} ${meta.shortName} tools`}
                  aria-expanded={open}
                  onClick={() =>
                    setOpenSections((old) => ({ ...old, [topic.id]: !open }))
                  }
                >
                  <ChevronDown size={15} className={open ? "" : "-rotate-90"} />
                </button>
              </div>
              {open && (
                <div className="workspace-topic-links">
                  {items.map((tool) => (
                    <Link
                      key={tool.id}
                      prefetch={false}
                      href={toolPath(tool.slug)}
                      aria-current={
                        current?.id === tool.id ? "page" : undefined
                      }
                      onClick={() => setDrawerOpen(false)}
                      className={`workspace-nav-link ${tool.id === "on-page-ai-seo-analyzer" ? "workspace-flagship-link" : ""}`}
                    >
                      {detectPlatformBrandBySlug(tool.slug) ? (
                        <span className="shrink-0 inline-flex items-center"><PlatformBrandIcon slug={tool.slug} size={15} /></span>
                      ) : (
                        <span className="workspace-tool-dot" aria-hidden="true" />
                      )}
                      <span className="min-w-0 flex-1">{tool.name}</span>
                      {workspace.saved.includes(tool.id) && (
                        <Bookmark
                          size={12}
                          className="shrink-0"
                          aria-label="Saved"
                        />
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </section>
          );
        })}
        {trimmedQuery &&
          !tools.some((tool) =>
            [tool.name, ...tool.tags].some((text) =>
              text.toLowerCase().includes(trimmedQuery),
            ),
          ) && (
            <p
              role="status"
              className="p-4 text-sm text-slate-500 dark:text-slate-400"
            >
              No matching tools. Try another name or tag.
            </p>
          )}
        <RecentUrlSettings />
        <details className="workspace-collections">
          <summary>Browse collections</summary>
          <div>
            {categories
              .filter(
                (category) =>
                  category.slug === "content-conversion" ||
                  tools.some((tool) => tool.categories.includes(category.slug)),
              )
              .map((category) => (
                <Link
                  key={category.slug}
                  href={`/tools/categories/${category.slug}`}
                  onClick={() => setDrawerOpen(false)}
                >
                  {category.name}
                </Link>
              ))}
            <Link href="/tools/categories" onClick={() => setDrawerOpen(false)}>
              All categories
            </Link>
            <Link
              href="/digital-marketing-ai-glossary"
              prefetch={false}
              onClick={() => setDrawerOpen(false)}
            >
              2027 SEO &amp; AI Glossary
            </Link>
          </div>
        </details>
      </nav>
      {current && (
        <div className="workspace-nav-actions">
          <span className="workspace-current-name" title={current.name}>
            {current.name}
          </span>
        </div>
      )}
    </div>
  );
  if (embedConfig.active) {
    const embedStyle: React.CSSProperties = {};
    if (embedConfig.accent) {
      (embedStyle as Record<string, string>)["--brand-accent"] =
        embedConfig.accent;
    }
    if (embedConfig.bg) {
      embedStyle.backgroundColor = embedConfig.bg;
    }

    return (
      <div
        ref={embedRootRef}
        className="diwai-embedded-tool-root min-h-screen w-full"
        data-studio-embed={embedConfig.isStudioEmbed ? "true" : undefined}
        style={embedStyle}
      >
        <style>{`
          .diwai-embedded-tool-root nav[aria-label="Breadcrumb"],
          .diwai-embedded-tool-root [data-portable-hero-bar="true"],
          .diwai-embedded-tool-root aside[aria-label="Supporting guides and related tools"],
          .diwai-embedded-tool-root [data-studio-embed-hidden="true"] {
            display: none !important;
          }
          ${
            embedConfig.accent
              ? `
          .diwai-embedded-tool-root button[type="submit"],
          .diwai-embedded-tool-root .bg-\\[\\#3452d1\\],
          .diwai-embedded-tool-root .bg-blue-600 {
            background-color: ${embedConfig.accent} !important;
          }
          .diwai-embedded-tool-root .text-\\[\\#5271ff\\],
          .diwai-embedded-tool-root .text-\\[\\#b4c3ff\\] {
            color: ${embedConfig.accent} !important;
          }`
              : ""
          }
        `}</style>
        <div>{children}</div>
      </div>
    );
  }

  return (
    <div
      className={`tools-shell ${isCatalog ? "is-catalog" : "is-tool"} ${collapsed ? "is-expanded" : ""}`}
    >
      <aside className="workspace-sidebar" aria-label="Tool navigation">
        {renderNavigation()}
      </aside>
      <aside className="workspace-rail" aria-label="Collapsed tool navigation">
        <button
          ref={restoreRef}
          type="button"
          className="workspace-icon"
          aria-label="Restore tool navigation sidebar"
          title="Show tools"
          onClick={restore}
        >
          <PanelLeftOpen size={19} />
        </button>
        {VIEWS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className="workspace-icon"
            aria-label={`${label} tools`}
            title={`${label} tools`}
            onClick={() => selectView(id)}
          >
            <Icon size={18} />
          </button>
        ))}
      </aside>
      <div className="workspace-body">
        {current && (
          <div className="flex justify-end border-b border-slate-200/80 bg-white px-4 py-2 dark:border-slate-800 dark:bg-[#14171D] sm:px-6" aria-label="Tool actions" role="group">
            <ToolActions id={current.id} />
          </div>
        )}
        {children}
      </div>
      <button
        ref={triggerRef}
        type="button"
        className="workspace-drawer-trigger"
        aria-label="Open tool navigation"
        aria-expanded={drawerOpen}
        onClick={() => setDrawerOpen(true)}
      >
        <Menu size={19} />
        <span>Tools</span>
      </button>
      {drawerOpen && (
        <div
          className="workspace-drawer-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setDrawerOpen(false);
              triggerRef.current?.focus();
            }
          }}
        >
          <div
            ref={drawerRef}
            className="workspace-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Tool navigation"
          >
            {renderNavigation(true)}
          </div>
        </div>
      )}
    </div>
  );
}
