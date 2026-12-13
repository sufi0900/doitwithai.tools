"use client";

import { browserAccounts } from "@/features/tools-workspace/supabase";
import { accountLocalStorage, accountStorageGeneration, currentAccountId } from "@/lib/auth/session-isolation";

const documentKeys = {
  builder_site: "doitwithai-local-websites-v1",
  builder_index: "doitwithai.website_projects.v6",
  composable_site: "doitwithai-composable-sites-v1",
} as const;
type DocumentListKind = keyof typeof documentKeys;
type DocumentKind = DocumentListKind | "social_draft";
type PendingDocument = { kind: DocumentKind; id: string; payload: object | null };
const pendingPrefix = "studio:cloud-pending:";
const writes = new Map<string, Promise<boolean>>();

function saveFailed() {
  window.dispatchEvent(new CustomEvent("studio:cloud-save-failed"));
}

export function savePrivateDocument(kind: DocumentKind, id: string, payload: object | null) {
  const userId = currentAccountId();
  const generation = accountStorageGeneration();
  if (!userId) return Promise.resolve(false);
  const current = () => accountStorageGeneration() === generation;
  const key = `${pendingPrefix}${kind}:${id}`;
  const queueKey = JSON.stringify([userId, kind, id]);
  const write = JSON.stringify({ kind, id, payload });
  try { accountLocalStorage.setItem(key, write); } catch {}
  const task = (writes.get(queueKey) ?? Promise.resolve()).then(async () => {
    const client = await browserAccounts();
    if (!client || !current()) return false;
    const table = client.from("studio_private_documents");
    const query = payload
      ? table.upsert({ user_id: userId, kind, document_id: id, payload, updated_at: new Date().toISOString() })
      : table.delete().eq("user_id", userId).eq("kind", kind).eq("document_id", id);
    const { error } = await query.abortSignal(AbortSignal.timeout(8_000));
    if (current() && error) saveFailed();
    else if (current() && accountLocalStorage.getItem(key) === write) accountLocalStorage.removeItem(key);
    return current() && !error;
  }).catch(() => { if (current()) saveFailed(); return false; });
  writes.set(queueKey, task);
  void task.finally(() => { if (writes.get(queueKey) === task) writes.delete(queueKey); });
  return task;
}

export function syncPrivateDocumentList<T extends object>(
  kind: DocumentListKind, previous: readonly T[], next: readonly T[], getId: (document: T) => string,
) {
  const existing = new Map(previous.map((document) => [getId(document), document]));
  for (const document of next) {
    const id = getId(document);
    if (JSON.stringify(existing.get(id)) !== JSON.stringify(document)) savePrivateDocument(kind, id, document);
    existing.delete(id);
  }
  for (const id of existing.keys()) savePrivateDocument(kind, id, null);
}

export async function hydratePrivateDocuments(userId: string): Promise<void> {
  const generation = accountStorageGeneration();
  const client = await browserAccounts();
  if (!client || generation !== accountStorageGeneration()) return;
  const documents = new Map<string, PendingDocument>();
  const timeout = AbortSignal.timeout(6_000);
  for (let offset = 0; ; offset += 75) {
    const { data, error } = await client.from("studio_private_documents")
      .select("kind,document_id,payload").eq("user_id", userId)
      .order("kind").order("document_id").range(offset, offset + 74).abortSignal(timeout);
    if (generation !== accountStorageGeneration()) return;
    if (error) throw new Error("Could not load account drafts.");
    for (const row of data) {
      documents.set(`${row.kind}:${row.document_id}`, { kind: row.kind, id: row.document_id, payload: row.payload });
    }
    if (data.length < 75) break;
  }

  const pending: PendingDocument[] = [];
  const socialKey = /^studio:[^:]+:social:structured$/;
  for (let index = accountLocalStorage.length - 1; index >= 0; index--) {
    const key = accountLocalStorage.key(index);
    if (key?.startsWith(pendingPrefix)) {
      try {
        const document = JSON.parse(accountLocalStorage.getItem(key) ?? "") as PendingDocument;
        pending.push(document);
        documents.set(`${document.kind}:${document.id}`, document);
      } catch {}
    }
  }

  const lists: Record<DocumentListKind, object[]> = { builder_site: [], builder_index: [], composable_site: [] };
  const social = new Map<string, Record<string, unknown>>();
  for (const { kind, payload } of documents.values()) {
    if (!payload) continue;
    if (kind === "social_draft") {
      const { key, id, record } = payload as Record<string, unknown>;
      if (typeof key === "string" && socialKey.test(key) && typeof id === "string") {
        const records = social.get(key) ?? Object.create(null);
        records[id] = record;
        social.set(key, records);
      }
    } else if (Object.hasOwn(lists, kind)) {
      lists[kind].push(payload);
    }
  }

  for (const kind of Object.keys(lists) as DocumentListKind[]) {
    accountLocalStorage.setItem(documentKeys[kind], JSON.stringify(lists[kind]));
  }
  for (let index = accountLocalStorage.length - 1; index >= 0; index--) {
    const key = accountLocalStorage.key(index);
    if (key && socialKey.test(key)) accountLocalStorage.removeItem(key);
  }
  for (const [key, records] of social) accountLocalStorage.setItem(key, JSON.stringify(records));
  for (const { kind, id, payload } of pending) savePrivateDocument(kind, id, payload);
}
