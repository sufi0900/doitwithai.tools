/** Undefined fences browser data while the account is being verified or signed out. */
let identity: string | null | undefined;
let generation = 0;
const resetListeners = new Set<() => void>();
const prefix = "studio:u:";

export const currentAccountId = () => identity;
export const accountStorageGeneration = () => generation;

export function accountStorageScope(): string | undefined {
  if (identity === undefined) return undefined;
  return identity === null ? "guest" : `id:${encodeURIComponent(identity)}`;
}

export function onAccountStorageReset(listener: () => void) {
  resetListeners.add(listener);
  return () => resetListeners.delete(listener);
}

export function setAccountStorageIdentity(next: string | null | undefined) {
  if (identity === next) return;
  const oldScope = accountStorageScope();
  identity = next;
  generation++;
  for (const reset of resetListeners) reset();

  if (!oldScope || typeof window === "undefined") return;
  try {
    const storage = window.sessionStorage;
    const oldPrefix = `${prefix}${oldScope}:`;
    for (let index = storage.length - 1; index >= 0; index--) {
      const key = storage.key(index);
      if (key?.startsWith(oldPrefix)) storage.removeItem(key);
    }
  } catch {
    // A blocked storage provider cannot make the previous namespace readable.
  }
}

export function scopedBrowserKey(key: string): string | undefined {
  const scope = accountStorageScope();
  return scope === undefined ? undefined : `${prefix}${scope}:${key}`;
}

function makeStorage(kind: "localStorage" | "sessionStorage") {
  function keys() {
    const scopedPrefix = scopedBrowserKey("");
    if (!scopedPrefix || typeof window === "undefined") return [];
    const storage = window[kind];
    return Array.from({ length: storage.length }, (_, index) => storage.key(index))
      .filter((key): key is string => Boolean(key?.startsWith(scopedPrefix)))
      .map((key) => key.slice(scopedPrefix.length));
  }
  return {
    getItem(key: string): string | null {
      const scoped = scopedBrowserKey(key);
      return scoped === undefined || typeof window === "undefined" ? null : window[kind].getItem(scoped);
    },
    setItem(key: string, value: string): void {
      const scoped = scopedBrowserKey(key);
      if (scoped !== undefined && typeof window !== "undefined") window[kind].setItem(scoped, value);
    },
    removeItem(key: string): void {
      const scoped = scopedBrowserKey(key);
      if (scoped !== undefined && typeof window !== "undefined") window[kind].removeItem(scoped);
    },
    get length(): number { return keys().length; },
    key(index: number): string | null { return keys()[index] ?? null; },
  };
}

export const accountLocalStorage = makeStorage("localStorage");
export const accountSessionStorage = makeStorage("sessionStorage");

export function purgeAccountBrowserStorage(accountId?: string | null) {
  if (!accountId || typeof window === "undefined") return;
  const targetPrefix = `${prefix}id:${encodeURIComponent(accountId)}:`;
  for (const kind of ["sessionStorage", "localStorage"] as const) {
    try {
      const storage = window[kind];
      for (let index = storage.length - 1; index >= 0; index--) {
        const key = storage.key(index);
        if (key?.startsWith(targetPrefix)) storage.removeItem(key);
      }
    } catch {
      // Ignore restricted storage environments.
    }
  }
}
