import { createClient } from "next-sanity";

import { apiVersion, dataset, projectId, useCdn } from "../env";

const baseClient = createClient({
  apiVersion,
  dataset,
  projectId,
  useCdn,
});

async function browserProxyFetch<T = unknown>(
  query: string,
  params: Record<string, unknown> = {},
  options?: { signal?: AbortSignal }
): Promise<T> {
  const response = await fetch("/api/sanity-query", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, params }),
    signal: options?.signal,
  });

  if (!response.ok) {
    const errPayload = await response.json().catch(() => ({}));
    throw new Error(
      errPayload?.error || `Sanity proxy request failed (${response.status})`
    );
  }

  const payload = await response.json();
  return payload.data as T;
}

function wrapBrowserClient<T extends typeof baseClient>(target: T): T {
  return new Proxy(target, {
    get(obj, prop, receiver) {
      if (prop === "fetch") {
        return browserProxyFetch;
      }
      if (prop === "withConfig") {
        return (...args: Parameters<typeof baseClient.withConfig>) =>
          wrapBrowserClient(obj.withConfig(...args));
      }
      const value = Reflect.get(obj, prop, receiver);
      return typeof value === "function" ? value.bind(obj) : value;
    },
  });
}

export const client =
  typeof window === "undefined" ? baseClient : wrapBrowserClient(baseClient);
