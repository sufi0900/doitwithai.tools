"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bookmark, Clock, CreditCard, FilePenLine, LayoutDashboard, LayoutGrid, LogIn, LogOut, Moon, RefreshCw, Sun, UserRound } from "lucide-react";
import { useTheme } from "next-themes";
import { useWorkspace, type WorkspaceView } from "@/features/tools-workspace/WorkspaceProvider";
import { useStudioQuota } from "@/lib/billing/use-studio-quota";
import styles from "./studio-shell.module.css";

export default function StudioTopBar({
  pathname,
  returnPath = pathname,
  siteName,
  children,
  actions,
  center,
  directSignIn,
}: {
  pathname: string;
  returnPath?: string;
  siteName?: string;
  children: ReactNode;
  actions?: ReactNode;
  center?: ReactNode;
  directSignIn?: boolean;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const workspace = useWorkspace();
  const profile = useRef<HTMLDetailsElement>(null);
  const user = workspace?.user?.is_anonymous ? null : workspace?.user;
  const rawName = user?.user_metadata?.full_name || user?.user_metadata?.name;
  const name = typeof rawName === "string" ? rawName : "Your account";
  const photo = user?.user_metadata?.avatar_url;
  const liveQuota = useStudioQuota({ enabled: Boolean(user) });
  const planBadgeLabel = liveQuota.loading && !liveQuota.snapshot ? "…" : liveQuota.policy.label;

  const closeProfile = () => { if (profile.current) profile.current.open = false; };
  const openTools = (view: WorkspaceView) => {
    workspace?.setActiveTopic("");
    workspace?.selectView(view);
    closeProfile();
  };

  useEffect(closeProfile, [pathname]);

  useEffect(() => {
    function closeOnOutsideClick(event: PointerEvent) {
      if (profile.current?.open && !profile.current.contains(event.target as Node)) profile.current.open = false;
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  return (
    <header className={styles.topBar}>
      <div className={styles.topBarLeft}>
        <Link href="/" className={styles.homeLink} aria-label="Do It With AI Tools home">
          <Image src="/logoForHeader.png" width={22} height={22} alt="" />
          <span>Do It With AI Tools</span>
        </Link>
        {children}
      </div>
      {center}
      <div className={styles.topBarActions}>
        {actions}
        <button
          type="button"
          className={styles.topAction}
          aria-label="Toggle light and dark mode"
          title="Toggle light and dark mode"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <Moon size={16} className="dark:hidden" aria-hidden="true" />
          <Sun size={16} className="hidden dark:block" aria-hidden="true" />
        </button>
        {user ? (
          <details ref={profile} className={styles.profile} onKeyDown={(event) => {
            if (event.key !== "Escape" || !profile.current?.open) return;
            profile.current.open = false;
            profile.current.querySelector("summary")?.focus();
          }}>
            <summary className={styles.avatarButton} aria-label="Your profile" title={name}>
              {typeof photo === "string" && photo.startsWith("https://") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} alt="" referrerPolicy="no-referrer" className={styles.avatar} />
              ) : (
                <span className={styles.avatar} aria-hidden="true">
                  <UserRound size={15} />
                </span>
              )}
            </summary>
            <div className={styles.profileMenu}>
              <div className={styles.profileIdentity}>
                <div className="flex items-center justify-between gap-2">
                  <span title={name} className="truncate">{name}</span>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                      liveQuota.isUnlimited
                        ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                        : liveQuota.planTier === "agency" || liveQuota.planTier === "pro"
                          ? "border-amber-500/35 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                          : "border-[#5271FF]/30 bg-[#5271FF]/10 text-[#4A6CF7] dark:text-[#AEBBFF]"
                    }`}
                  >
                    {planBadgeLabel}
                  </span>
                </div>
                {user.email && <small title={user.email}>{user.email}</small>}
              </div>
              <div className={styles.profileGroup}>
                <Link href="/studio" prefetch={false} className={styles.profileItem} onClick={closeProfile}>
                  <LayoutDashboard size={14} /> My Dashboard
                </Link>
                {siteName && (
                  <Link href="/studio/writer" prefetch={false} className={styles.profileItem} onClick={closeProfile}>
                    <FilePenLine size={14} /> <span title={siteName}>Open {siteName} Studio</span>
                  </Link>
                )}
                <Link href="/studio/usage" prefetch={false} className={styles.profileItem} onClick={closeProfile}>
                  <CreditCard size={14} /> Plan, Usage &amp; Billing
                </Link>
              </div>
              <div className={styles.profileGroup}>
                <div className={styles.profileLabel}>Tool Workspace</div>
                <Link href="/tools#view=all" prefetch={false} className={styles.profileItem} onClick={() => openTools("all")}>
                  <LayoutGrid size={14} /> All tools directory
                </Link>
                <Link href="/tools#view=saved" prefetch={false} className={styles.profileItem} onClick={() => openTools("saved")}>
                  <Bookmark size={14} /> Your saved tools <small className={styles.profileCount}>{workspace.saved.length}</small>
                </Link>
                <Link href="/tools#view=recent" prefetch={false} className={styles.profileItem} onClick={() => openTools("recent")}>
                  <Clock size={14} /> Recently used <small className={styles.profileCount}>{workspace.recent.length}</small>
                </Link>
                {workspace.localCount > 0 && (
                  <button type="button" className={styles.profileItem} onClick={() => {
                    workspace.sync();
                    closeProfile();
                  }}>
                    <RefreshCw size={14} /> Sync {workspace.localCount} device {workspace.localCount === 1 ? "bookmark" : "bookmarks"}
                  </button>
                )}
              </div>
              <button type="button" className={styles.profileItem} onClick={() => {
                closeProfile();
                workspace.signOut();
              }}><LogOut size={14} /> Sign out</button>
            </div>
          </details>
        ) : !workspace?.authReady ? (
          <span className={styles.topAction} role="status" aria-label="Checking your account">
            <span className="h-5 w-5 animate-pulse rounded-full bg-slate-200 motion-reduce:animate-none dark:bg-slate-700" />
          </span>
        ) : directSignIn ? (
          <button type="button" title="Sign in" aria-label="Sign in" className={styles.topAction}
            disabled={!workspace?.ready || workspace.signingIn} onClick={() => workspace?.signIn(returnPath)}>
            <LogIn size={16} aria-hidden="true" />
          </button>
        ) : (
          <Link href={`/auth?next=${encodeURIComponent(returnPath)}`} aria-label="Sign in" title="Sign in" className={styles.topAction}>
            <LogIn size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
    </header>
  );
}
