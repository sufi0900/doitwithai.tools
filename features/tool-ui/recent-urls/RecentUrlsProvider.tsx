"use client";
import { accountLocalStorage, accountSessionStorage } from "@/lib/auth/session-isolation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { studioSiteKey } from "@/lib/studio/site-scope";
import { addRecentUrl, DEVICE_KEY, recentUrls, SESSION_KEY } from "./storage";
const Context = createContext({
  urls: [] as string[],
  remember: (_url: string) => {},
  persistent: false,
  setPersistent: (_value: boolean) => {},
  clear: () => {},
});
export const useRecentUrls = () => useContext(Context);
export default function RecentUrlsProvider({
  children,
  studioSiteId,
}: {
  children: ReactNode;
  studioSiteId?: string | null;
}) {
  const deviceKey = studioSiteId === undefined ? DEVICE_KEY : studioSiteKey(studioSiteId, "recentUrls:device");
  const sessionKey = studioSiteId === undefined ? SESSION_KEY : studioSiteKey(studioSiteId, "recentUrls:tab");
  const [urls, setUrls] = useState<string[]>([]),
    [persistent, updatePersistent] = useState(false),
    [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const saved = accountLocalStorage.getItem(deviceKey);
      updatePersistent(saved !== null);
      setUrls(
        recentUrls(
          JSON.parse(saved ?? accountSessionStorage.getItem(sessionKey) ?? "[]"),
        ),
      );
    } catch {}
    setReady(true);
  }, [deviceKey, sessionKey]);
  useEffect(() => {
    if (!ready) return;
    try {
      accountSessionStorage.setItem(sessionKey, JSON.stringify(urls));
    } catch {}
    try {
      if (persistent) accountLocalStorage.setItem(deviceKey, JSON.stringify(urls));
      else accountLocalStorage.removeItem(deviceKey);
    } catch {}
  }, [urls, persistent, ready, deviceKey, sessionKey]);
  const remember = useCallback(
    (raw: string) => setUrls((old) => addRecentUrl(old, raw)),
    [],
  );
  const clear = useCallback(() => {
    setUrls([]);
    try {
      accountSessionStorage.removeItem(sessionKey);
      accountLocalStorage.removeItem(deviceKey);
    } catch {}
    updatePersistent(false);
  }, [deviceKey, sessionKey]);
  const value = useMemo(
    () => ({
      urls,
      remember,
      persistent,
      setPersistent: updatePersistent,
      clear,
    }),
    [urls, remember, persistent, clear],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function RecentUrlSettings() {
  const { urls, persistent, setPersistent, clear } = useRecentUrls();
  return (
    <details className="workspace-collections">
      <summary>Recent URL autofill ({urls.length})</summary>
      <div className="!block space-y-3 text-xs leading-6">
        <p>
          URL fields suggest your last ten public URLs. Nothing is submitted
          automatically.
        </p>
        <p>
          History stays in this tab by default. Query strings and fragments are
          excluded.
        </p>
        <label className="flex items-start gap-2">
          <input
            type="checkbox"
            className="mt-1"
            checked={persistent}
            onChange={(e) => setPersistent(e.target.checked)}
          />
          Remember URLs across visits on this device
        </label>
        <button
          type="button"
          className="min-h-11 rounded-lg border border-slate-300 px-3 py-2 font-semibold dark:border-slate-600"
          onClick={clear}
        >
          Clear URL history
        </button>
        <p>No account sync. Turn off device storage on shared computers.</p>
      </div>
    </details>
  );
}
