import { AsyncLocalStorage } from "node:async_hooks";
import { extractOptionalByokKey } from "@/features/website-builder/tools/tool-api-key-resolver";

interface RequestByokContext {
  apiKey?: string;
}

const requestByokStorage = new AsyncLocalStorage<RequestByokContext>();

function extractRequestByokKey(request: Request): string | undefined {
  const fromResolver = extractOptionalByokKey(request.headers);
  if (fromResolver) return fromResolver;
  const googKey = request.headers.get("x-goog-api-key")?.trim();
  return googKey && googKey.length >= 10 ? googKey : undefined;
}

/**
 * Runs an AI tool route handler with optional request-scoped BYOK credentials
 * stored in AsyncLocalStorage so downstream AI clients use the request key when
 * provided, falling back to platform default env keys automatically.
 */
export function runWithRequestByok<T>(request: Request, fn: () => Promise<T>): Promise<T> {
  const apiKey = extractRequestByokKey(request);
  return requestByokStorage.run({ apiKey }, fn);
}

/** Returns the active request's optional BYOK key, if any. */
export function getActiveRequestByokKey(): string | undefined {
  return requestByokStorage.getStore()?.apiKey;
}
