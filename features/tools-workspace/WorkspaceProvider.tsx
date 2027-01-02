"use client";
import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Info, X } from "lucide-react";
import type { Session, SupabaseClient, User } from "@supabase/supabase-js";
import {
  browserAccounts,
  browserAuthStorageKey,
  accountsConfigured,
  safeReturnPath,
} from "./supabase";
import { accountLocalStorage, setAccountStorageIdentity } from "@/lib/auth/session-isolation";
import { migrateLegacyJwtChatMetadata } from "@/lib/auth/jwt-metadata-hygiene";
import { hydratePrivateDocuments } from "@/lib/studio/private-documents";
import { toolPath, tools } from "../tool-catalog/catalog";
import { measuredToolIds, TOOL_RUN_RECORDED } from "./tool-usage";

const valid = new Set(tools.map((t) => t.id));

function read(key: string): string[] {
  try {
    const data = JSON.parse(accountLocalStorage.getItem(key) || "[]");
    return Array.isArray(data)
      ? data.filter((x) => typeof x === "string" && valid.has(x)).slice(0, 100)
      : [];
  } catch {
    return [];
  }
}

export type WorkspaceView = "all" | "saved" | "recent";

function isPermanentAuthRejection(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const status = "status" in error ? Number((error as { status?: unknown }).status) : NaN;
  if (status === 401 || status === 403) return true;
  const message =
    "message" in error && typeof (error as { message?: unknown }).message === "string"
      ? (error as { message: string }).message
      : "";
  return /invalid|expired|revoked|not found|jwt|refresh.?token|session.?missing/i.test(message);
}

async function evictDeadBrowserSession(client: SupabaseClient) {
  try {
    await client.auth.signOut({ scope: "local" });
  } catch {
    // Ignore local sign-out errors while clearing dead storage.
  }
  try {
    const key = browserAuthStorageKey();
    if (key && typeof window !== "undefined") {
      window.localStorage.removeItem(key);
      window.localStorage.removeItem(`${key}-code-verifier`);
      window.localStorage.removeItem(`${key}-user`);
    }
  } catch {
    // Ignore restricted storage environments.
  }
}

async function verifyOrRecoverSession(
  client: SupabaseClient,
  session: Session,
  expectedUserId: string,
): Promise<{ status: "verified"; user: User } | { status: "evicted" } | { status: "transient" }> {
  try {
    const { data, error } = await client.auth.getUser(session.access_token);
    const verified = data.user;
    if (!error && verified?.id === expectedUserId && !verified.is_anonymous) {
      return { status: "verified", user: verified };
    }
    if (!error) {
      await evictDeadBrowserSession(client);
      return { status: "evicted" };
    }
    if (!isPermanentAuthRejection(error)) {
      return { status: "transient" };
    }
  } catch (err) {
    if (!isPermanentAuthRejection(err)) {
      return { status: "transient" };
    }
  }

  // Access token was stale/expired: attempt a single refresh before giving up.
  try {
    const refreshed = await client.auth.refreshSession();
    const nextSession = refreshed.data.session;
    const nextUser = refreshed.data.user ?? nextSession?.user ?? null;
    if (!refreshed.error && nextUser?.id === expectedUserId && !nextUser.is_anonymous) {
      return { status: "verified", user: nextUser };
    }
    if (!refreshed.error || isPermanentAuthRejection(refreshed.error)) {
      await evictDeadBrowserSession(client);
      return { status: "evicted" };
    }
    return { status: "transient" };
  } catch (err) {
    if (isPermanentAuthRejection(err)) {
      await evictDeadBrowserSession(client);
      return { status: "evicted" };
    }
    return { status: "transient" };
  }
}

function parseHashView(): WorkspaceView | null {
  if (typeof window === "undefined") return null;
  const raw = window.location.hash.replace(/^#/, "");
  if (!raw) return null;
  const params = new URLSearchParams(raw);
  const v = params.get("view");
  if (v === "saved" || v === "recent" || v === "all") return v;
  return null;
}

type Workspace = {
  user: User | null;
  saved: string[];
  recent: string[];
  likes: string[];
  counts: Record<string, number>;
  runCounts: Record<string, number>;
  authReady: boolean;
  privateDocumentsStatus: "loading" | "ready" | "unavailable";
  retryPrivateDocuments: () => void;
  ready: boolean;
  message: string;
  dismissMessage: () => void;
  pending: string[];
  toggle: (id: string, kind: "bookmark" | "like") => void;
  signIn: (returnPath?: string) => void;
  signOut: () => void;
  visit: (id: string) => void;
  sync: () => void;
  localCount: number;
  signingIn: boolean;
  view: WorkspaceView;
  setView: (view: WorkspaceView) => void;
  selectView: (view: WorkspaceView) => void;
  activeTopic: string;
  setActiveTopic: (topic: string) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (value: boolean | ((prev: boolean) => boolean)) => void;
};

const Context = createContext<Workspace | null>(null);
export const useWorkspace = () => useContext(Context);

export default function WorkspaceProvider({
  children,
}: {
  children: ReactNode;
}) {
  const existing = useContext(Context);
  if (existing) {
    return <>{children}</>;
  }
  return <WorkspaceStateRoot>{children}</WorkspaceStateRoot>;
}

function WorkspaceStateRoot({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null),
    [saved, setSaved] = useState<string[]>([]),
    [recent, setRecent] = useState<string[]>([]),
    [likes, setLikes] = useState<string[]>([]),
    [counts, setCounts] = useState<Record<string, number>>({}),
    [runCounts, setRunCounts] = useState<Record<string, number>>({}),
    [authReady, setAuthReady] = useState(false),
    [privateDocumentsStatus, setPrivateDocumentsStatus] = useState<Workspace["privateDocumentsStatus"]>("loading"),
    [documentRetry, setDocumentRetry] = useState(0),
    [ready, setReady] = useState(false),
    [message, setMessage] = useState(""),
    [pending, setPending] = useState<string[]>([]),
    [localCount, setLocalCount] = useState(0),
    [signingIn, setSigningIn] = useState(false),
    [view, setView] = useState<WorkspaceView>("all"),
    [activeTopic, setActiveTopic] = useState(""),
    [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const identity = useRef<string | null | undefined>(undefined),
    signingOut = useRef(false),
    busy = useRef(new Set<string>()),
    lastAuthedUserIdRef = useRef<string | null>(null);
  const [accountEpoch, setAccountEpoch] = useState(0);

  // Only remount children when switching between DIFFERENT authenticated accounts or signing out
  // — NEVER on initial hydration (null -> user) so scrolled pages never flash or snap back to top!
  useEffect(() => {
    const nextId = user?.id ?? null;
    const prevId = lastAuthedUserIdRef.current;
    if (prevId && nextId !== prevId) {
      setAccountEpoch((epoch) => epoch + 1);
    }
    if (nextId) {
      lastAuthedUserIdRef.current = nextId;
    } else if (prevId) {
      lastAuthedUserIdRef.current = null;
    }
  }, [user?.id]);

  // Sync view with URL hash on mount, hashchange, and popstate
  useEffect(() => {
    const syncFromLocation = () => {
      const parsed = parseHashView();
      setView(parsed || "all");
    };
    syncFromLocation();
    window.addEventListener("hashchange", syncFromLocation);
    window.addEventListener("popstate", syncFromLocation);
    return () => {
      window.removeEventListener("hashchange", syncFromLocation);
      window.removeEventListener("popstate", syncFromLocation);
    };
  }, []);

  // Auto-dismiss transient status messages so they never block the workspace
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => {
      setMessage("");
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [message]);

  const selectView = useCallback((nextView: WorkspaceView) => {
    setView(nextView);
    if (typeof window !== "undefined") {
      if (window.location.pathname === "/tools") {
        const nextHash = `#view=${nextView}`;
        if (window.location.hash !== nextHash) {
          window.history.replaceState(null, "", `/tools${nextHash}`);
        }
      }
      window.dispatchEvent(
        new CustomEvent("tools:viewchange", { detail: { view: nextView } }),
      );
    }
  }, []);

  useEffect(() => {
    let active = true;
    let verification = 0;
    let dispose = () => {};
    const finish = (verifiedUser: User | null) => {
      identity.current = verifiedUser?.id ?? null;
      setAccountStorageIdentity(identity.current);
      setUser(verifiedUser);
      const bookmarks = read("tools:saved");
      setSaved(bookmarks);
      setLocalCount(bookmarks.length);
      setRecent(read("tools:recent"));
      setLikes([]);
      setReady(!verifiedUser);
      setSigningIn(false);
      setAuthReady(true);
    };
    const fence = () => {
      ++verification;
      identity.current = undefined;
      setAccountStorageIdentity(undefined);
      setAuthReady(false);
      setPrivateDocumentsStatus("loading");
      setUser(null);
      setSaved([]);
      setRecent([]);
      setLikes([]);
      setPending([]);
    };
    const storageChanged = (event: StorageEvent) => {
      if (identity.current && event.key === browserAuthStorageKey() && event.newValue === null) {
        fence();
        finish(null);
      }
    };
    const cloudFailure = () => setMessage("Cloud sync failed. Your device copy is still available.");
    window.addEventListener("storage", storageChanged);
    window.addEventListener("studio:cloud-save-failed", cloudFailure);
    browserAccounts()
      .then((client) => {
        if (!active) return;
        if (!client) {
          finish(null);
          return;
        }
        const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
          if (!active || signingOut.current) return;
          const announcedId = session?.user.is_anonymous ? null : session?.user.id ?? null;

          // Silently keep same-user token refreshes and profile updates in place (zero reload/remount).
          if (identity.current === announcedId && event !== "INITIAL_SESSION") {
            if (announcedId && session?.user && (event === "TOKEN_REFRESHED" || event === "USER_UPDATED")) {
              setUser(session.user);
            }
            return;
          }

          // When switching between distinct authenticated accounts, fence old state in memory first.
          if (
            identity.current !== undefined &&
            identity.current !== null &&
            identity.current !== announcedId
          ) {
            fence();
          }

          const request = ++verification;
          if (!announcedId || !session) {
            finish(null);
            return;
          }

          // Supabase serializes its callback. Verify/recover outside the callback to avoid deadlocking it.
          window.setTimeout(() => {
            void verifyOrRecoverSession(client, session, announcedId)
              .then((outcome) => {
                if (!active || request !== verification || signingOut.current) return;
                if (outcome.status === "verified") {
                  finish(outcome.user);
                  return;
                }
                if (outcome.status === "evicted") {
                  finish(null);
                  return;
                }
                // Transient network/5xx error: keep current state if already verified, else finish gracefully.
                if (identity.current === undefined) {
                  finish(null);
                }
              })
              .catch(() => {
                if (active && request === verification && !signingOut.current && identity.current === undefined) {
                  finish(null);
                }
              });
          }, 0);
        });
        dispose = () => subscription.unsubscribe();
      })
      .catch(() => {
        if (active && !signingOut.current) finish(null);
      });
    return () => {
      active = false;
      dispose();
      window.removeEventListener("storage", storageChanged);
      window.removeEventListener("studio:cloud-save-failed", cloudFailure);
    };
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setPrivateDocumentsStatus("ready");
      return;
    }
    let active = true;
    const id = user.id;
    setPrivateDocumentsStatus("loading");
    void migrateLegacyJwtChatMetadata(user);
    void hydratePrivateDocuments(id).then(
      () => { if (active && identity.current === id) setPrivateDocumentsStatus("ready"); },
      () => { if (active && identity.current === id) setPrivateDocumentsStatus("unavailable"); },
    );
    return () => { active = false; };
  }, [authReady, user?.id, documentRetry]);

  useEffect(() => {
    let active = true;
    const id = user?.id;
    if (!id) return;
    setReady(false);
    browserAccounts()
      .then(async (client) => {
        if (!client) return;
        const [bookmarks, votes] = await Promise.all([
          client.from("tool_bookmarks").select("tool_id"),
          client.from("tool_likes").select("tool_id"),
        ]);
        if (!active || identity.current !== id) return;
        if (bookmarks.error || votes.error) {
          setSaved(read("tools:saved"));
          setReady(true);
          return;
        } else {
          setSaved((bookmarks.data || []).map((x) => x.tool_id));
          setLikes((votes.data || []).map((x) => x.tool_id));
        }
        setReady(true);
      })
      .catch(() => {
        if (active) {
          setSaved(read("tools:saved"));
          setReady(true);
        }
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    let active = true;
    let dispose = () => {};
    browserAccounts()
      .then(async (client) => {
        if (!client || !active) return;
        const refresh = async () => {
          const { data } = await client
            .from("tool_stats")
            .select("tool_id,like_count");
          if (active && data)
            setCounts(
              Object.fromEntries(
                tools.map((tool) => [
                  tool.id,
                  Number(
                    data.find((x) => x.tool_id === tool.id)?.like_count || 0,
                  ),
                ]),
              ),
            );
        };
        await refresh();
        if (!active) return;
        const channel = client
          .channel("public-tool-counts")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "tool_stats" },
            () => {
              void refresh();
            },
          )
          .subscribe();
        dispose = () => {
          void client.removeChannel(channel);
        };
      })
      .catch(() => {});
    return () => {
      active = false;
      dispose();
    };
  }, []);

  useEffect(() => {
    let active = true;
    const update = (event: Event) => {
      const { toolId, count } = (event as CustomEvent<{ toolId: string; count: number }>).detail;
      if (measuredToolIds.has(toolId)) {
        setRunCounts((previous) => ({ ...previous, [toolId]: Math.max(previous[toolId] ?? 0, count) }));
      }
    };
    window.addEventListener(TOOL_RUN_RECORDED, update);

    // Fetch auth-independent public global likes & runs so both signed-out and signed-in users see exact counts immediately
    void fetch("/api/tools/stats", { credentials: "omit" })
      .then(async (res) => {
        if (!active || !res.ok) return;
        const json = (await res.json()) as {
          likes?: Record<string, number>;
          runs?: Record<string, number>;
        };
        if (!active) return;
        if (json.likes && Object.keys(json.likes).length > 0) {
          setCounts((previous) => ({ ...previous, ...json.likes }));
        }
        if (json.runs && Object.keys(json.runs).length > 0) {
          setRunCounts((previous) =>
            Object.fromEntries(
              [...measuredToolIds].map((id) => [
                id,
                Math.max(previous[id] ?? 0, Number(json.runs?.[id] ?? 0)),
              ]),
            ),
          );
        }
      })
      .catch(() => {});

    void browserAccounts().then(async (client) => {
      if (!client) return;
      const { data, error } = await client.from("tool_usage_stats").select("tool_id,run_count");
      if (!active || error || !data) return;
      const countsMap = new Map<string, number>(data.map((row) => [row.tool_id, Number(row.run_count)]));
      setRunCounts((previous) => Object.fromEntries([...measuredToolIds].map((id) => [
        id, Math.max(previous[id] ?? 0, countsMap.get(id) ?? 0),
      ])));
    }).catch(() => {});
    return () => {
      active = false;
      window.removeEventListener(TOOL_RUN_RECORDED, update);
    };
  }, []);

  async function signIn(returnPath?: string) {
    if (signingIn) return;
    setMessage("");
    if (!accountsConfigured) {
      setMessage(
        "Sign-in is not available yet. You can still use every tool and save bookmarks on this device.",
      );
      return;
    }
    try {
      const client = await browserAccounts();
      const targetReturn = safeReturnPath(returnPath ?? null);
      try {
        sessionStorage.setItem("tools:return", targetReturn);
        localStorage.setItem(
          "tools:return:pending",
          JSON.stringify({ path: targetReturn, expiresAt: Date.now() + 10 * 60 * 1000 }),
        );
      } catch {
        // Ignore restricted storage environments.
      }
      setSigningIn(true);
      const result = await client!.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${location.origin}/auth/callback` },
      });
      if (result.error) throw result.error;
    } catch {
      setSigningIn(false);
      setMessage("Google sign-in could not start. Please try again.");
    }
  }

  async function action(
    id: string,
    kind: "bookmark" | "like",
    active: boolean,
  ) {
    const uid = identity.current;
    if (!uid) return false;
    const key = kind + id;
    if (busy.current.has(key)) return false;
    busy.current.add(key);
    setPending([...busy.current]);
    try {
      const client = await browserAccounts();
      const { data } = await client!.auth.getSession();
      const response = await fetch("/api/tools/community", {
        method: "POST",
        signal: AbortSignal.timeout(20000),
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session?.access_token || ""}`,
        },
        body: JSON.stringify({ toolId: id, kind, active }),
      });
      if (!response.ok)
        throw Error(
          (await response.json()).error || "Your change could not be saved.",
        );
      if (identity.current !== uid) return false;
      const setter = kind === "bookmark" ? setSaved : setLikes;
      setter((old) =>
        active
          ? Array.from(new Set([...old, id]))
          : old.filter((x) => x !== id),
      );
      if (kind === "like") {
        const { data: total } = await client!
          .from("tool_stats")
          .select("like_count")
          .eq("tool_id", id)
          .maybeSingle();
        if (total && identity.current === uid)
          setCounts((old) => ({ ...old, [id]: Number(total.like_count) }));
      }
      if (identity.current !== uid) return false;
      setMessage(
        active
          ? kind === "like"
            ? "Thanks for your vote."
            : "Tool saved to your workspace."
          : kind === "like"
            ? "Vote removed."
            : "Removed from saved tools.",
      );
      return true;
    } catch (error) {
      if (identity.current === uid) {
        if (kind === "bookmark") {
          setSaved((old) => {
            const next = active
              ? Array.from(new Set([...old, id]))
              : old.filter((x) => x !== id);
            try {
              accountLocalStorage.setItem("tools:saved", JSON.stringify(next));
              setLocalCount(next.length);
            } catch {
              /* ignore */
            }
            return next;
          });
        } else {
          setMessage(
            error instanceof Error
              ? error.message
              : "Your change could not be saved.",
          );
        }
      }
      return false;
    } finally {
      busy.current.delete(key);
      setPending([...busy.current]);
    }
  }

  function toggle(id: string, kind: "bookmark" | "like") {
    if (!valid.has(id)) return;
    if (!user) {
      if (kind === "like") {
        const tool = tools.find((candidate) => candidate.id === id);
        void signIn(tool ? toolPath(tool.slug) : "/tools");
        return;
      }
      setSaved((old) => {
        const isRemoving = old.includes(id);
        const next = isRemoving ? old.filter((x) => x !== id) : [...old, id];
        try {
          accountLocalStorage.setItem("tools:saved", JSON.stringify(next));
          setLocalCount(next.length);
          setMessage(
            isRemoving
              ? "Removed from saved tools."
              : "Tool saved on this device.",
          );
        } catch {
          setMessage("This browser could not save your bookmark.");
        }
        return next;
      });
      return;
    }
    if (!ready) return;
    void action(id, kind, !(kind === "bookmark" ? saved : likes).includes(id));
  }

  function visit(id: string) {
    if (!valid.has(id)) return;
    setRecent((old) => {
      const next = [id, ...old.filter((x) => x !== id)].slice(0, 12);
      try {
        accountLocalStorage.setItem("tools:recent", JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  async function sync() {
    const uid = identity.current;
    if (!uid || !ready) return;
    for (const id of read("tools:saved")) {
      if (identity.current !== uid) return;
      if (!saved.includes(id) && !(await action(id, "bookmark", true))) return;
    }
    try {
      accountLocalStorage.removeItem("tools:saved");
      setLocalCount(0);
    } catch {}
    setMessage("Your device bookmarks are now saved to your account.");
  }

  return (
    <Context.Provider
      value={{
        user,
        saved,
        recent,
        likes,
        counts,
        runCounts,
        authReady,
        privateDocumentsStatus,
        retryPrivateDocuments: () => {
          setPrivateDocumentsStatus("loading");
          setDocumentRetry((attempt) => attempt + 1);
        },
        ready,
        message,
        dismissMessage: () => setMessage(""),
        pending,
        toggle,
        signIn: (returnPath) => {
          void signIn(returnPath);
        },
        signOut: () => {
          if (signingOut.current) return;
          const previousUserId = identity.current;
          const currentPath =
            typeof window !== "undefined" ? window.location.pathname : "/";
          signingOut.current = true;
          identity.current = undefined;
          setAccountStorageIdentity(undefined);
          setAuthReady(false);
          setPrivateDocumentsStatus("loading");
          setUser(null);
          setSaved([]);
          setRecent([]);
          setLikes([]);
          setPending([]);
          void import("./sign-out")
            .then(({ signOutOfWorkspace }) =>
              signOutOfWorkspace({ accountId: previousUserId, pathname: currentPath }),
            )
            .then(({ redirected }) => {
              if (redirected) return;
              signingOut.current = false;
              identity.current = null;
              setAccountStorageIdentity(null);
              const bookmarks = read("tools:saved");
              setSaved(bookmarks);
              setLocalCount(bookmarks.length);
              setRecent(read("tools:recent"));
              setLikes([]);
              setReady(true);
              setSigningIn(false);
              setAuthReady(true);
              setPrivateDocumentsStatus("ready");
              setMessage("You've been signed out.");
            })
            .catch(() => {
              signingOut.current = false;
              window.location.replace("/auth?signedOut=1");
            });
        },
        visit,
        sync: () => {
          void sync();
        },
        localCount,
        signingIn,
        view,
        setView,
        selectView,
        activeTopic,
        setActiveTopic,
        sidebarCollapsed,
        setSidebarCollapsed,
      }}
    >
      <Fragment key={typeof window !== "undefined" && window.location.pathname === "/auth/callback"
        ? "oauth-callback"
        : `workspace-epoch-${accountEpoch}`}>
        {children}
      </Fragment>
      {message && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-3 z-[10040] flex max-w-[min(24rem,calc(100vw-1.5rem))] items-center gap-3 rounded-2xl border border-[#5271FF]/30 bg-white/95 px-4 py-3 text-xs font-semibold text-slate-900 shadow-2xl backdrop-blur-xl dark:border-[#5271FF]/40 dark:bg-[#161F30]/95 dark:text-white"
        >
          <Info
            size={17}
            className="shrink-0 text-[#5271FF] dark:text-[#93B4FF]"
          />
          <span className="flex-1 leading-relaxed">{message}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setMessage("")}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </Context.Provider>
  );
}
