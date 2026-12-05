"use client";

import { accountStorageGeneration, currentAccountId } from "@/lib/auth/session-isolation";
import { savePrivateDocument } from "@/lib/studio/private-documents";
import { requestJson } from "@/features/website-builder/studio/use-draft-save";
import type { LocalWebsiteRecord } from "./local-websites-store";
import type { WebsiteProjectRecordV6 } from "../dashboard/website-projects-store-v6";

const endpoint = "/api/website-builder/publication";

export async function publishSavedWebsite(
  kind: "builder_site" | "builder_index",
  draft: LocalWebsiteRecord | WebsiteProjectRecordV6,
  slug: string,
  options?: { selection: string[]; itemAction?: { kind: "page" | "post"; id: string; status: "draft" | "published" } },
) {
  const generation = accountStorageGeneration();
  if (!currentAccountId()) throw new Error("Sign in to publish this website.");
  if (!await savePrivateDocument(kind, draft.id, draft)) {
    throw new Error("Your draft is saved on this device. Cloud sync must finish before you can publish.");
  }
  if (generation !== accountStorageGeneration()) throw new Error("Your Studio session changed.");
  const result = await requestJson(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: draft.id, kind, slug, ...options }),
  });
  if (generation !== accountStorageGeneration()) throw new Error("Your Studio session changed.");
  return result;
}

export async function unpublishSavedWebsite(kind: "builder_site" | "builder_index", id: string) {
  return requestJson(`${endpoint}?${new URLSearchParams({ kind, id })}`, { method: "DELETE" });
}
