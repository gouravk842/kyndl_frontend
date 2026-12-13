/**
 * Guest (signed-out) media staging.
 *
 * Builders upload through `fileService.upload`. When the visitor isn't signed
 * in, bytes stay in IndexedDB under a `local:<uuid>` id and the document
 * references that id the same way it would a real `fileId`. On sign-in we
 * flush those blobs to S3 and rewrite the document.
 *
 * IndexedDB is best-effort: private mode / quota failures fall through to
 * callers, which can show "sign in to add photos".
 */

const DB_NAME = "kyndl-guest-files";
const DB_VERSION = 1;
const STORE = "blobs";
const LOCAL_PREFIX = "local:";

export type GuestFileRecord = {
  id: string;
  blob: Blob;
  name: string;
  type: string;
  purpose: string;
  createdAt: number;
};

export function isLocalFileId(fileId: string | null | undefined): boolean {
  return typeof fileId === "string" && fileId.startsWith(LOCAL_PREFIX);
}

export function newLocalFileId(): string {
  return `${LOCAL_PREFIX}${crypto.randomUUID()}`;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available."));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () =>
      reject(request.error ?? new Error("Could not open guest file store."));
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
  });
}

function idbReq<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("IndexedDB request failed."));
  });
}

export async function putGuestFile(record: GuestFileRecord): Promise<void> {
  const db = await openDb();
  try {
    await idbReq(
      db.transaction(STORE, "readwrite").objectStore(STORE).put(record),
    );
  } finally {
    db.close();
  }
}

export async function getGuestFile(
  id: string,
): Promise<GuestFileRecord | undefined> {
  if (!isLocalFileId(id)) return undefined;
  const db = await openDb();
  try {
    return await idbReq(
      db.transaction(STORE, "readonly").objectStore(STORE).get(id),
    );
  } finally {
    db.close();
  }
}

export async function deleteGuestFile(id: string): Promise<void> {
  if (!isLocalFileId(id)) return;
  const db = await openDb();
  try {
    await idbReq(
      db.transaction(STORE, "readwrite").objectStore(STORE).delete(id),
    );
  } finally {
    db.close();
  }
}

/** Collect every `fileId` string nested under `{ fileId }` shapes in a doc. */
export function collectFileIds(
  value: unknown,
  out = new Set<string>(),
): Set<string> {
  if (Array.isArray(value)) {
    for (const item of value) collectFileIds(item, out);
    return out;
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record.fileId === "string") out.add(record.fileId);
    for (const child of Object.values(record)) collectFileIds(child, out);
  }
  return out;
}

/** Deep-clone `doc`, rewriting `{ fileId }` values through `map`. */
export function remapFileIds<T>(doc: T, map: Record<string, string>): T {
  const walk = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === "object") {
      const record = value as Record<string, unknown>;
      if (typeof record.fileId === "string" && map[record.fileId]) {
        return { ...record, fileId: map[record.fileId] };
      }
      const next: Record<string, unknown> = {};
      for (const [key, child] of Object.entries(record)) {
        next[key] = walk(child);
      }
      return next;
    }
    return value;
  };
  return walk(doc) as T;
}

/**
 * Restore object URLs for local file ids so a refreshed guest draft still
 * shows its photos. Missing IndexedDB rows are skipped.
 */
export async function hydrateGuestPreviewUrls(
  fileIds: Iterable<string>,
): Promise<Record<string, string>> {
  const urls: Record<string, string> = {};
  for (const id of fileIds) {
    if (!isLocalFileId(id)) continue;
    try {
      const record = await getGuestFile(id);
      if (!record) continue;
      urls[id] = URL.createObjectURL(record.blob);
    } catch {
      /* private mode / missing row — preview stays blank until re-upload */
    }
  }
  return urls;
}
