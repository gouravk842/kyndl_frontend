import {
  deleteGuestFile,
  getGuestFile,
  isLocalFileId,
  newLocalFileId,
  putGuestFile,
} from "@/lib/guest-files";
import { apiRequest } from "@/services/api/client";
import { compressImage } from "@/services/files/compress";
import { useAuthStore } from "@/store/auth.store";

/**
 * Direct-to-S3 upload, three hops when signed in:
 *   1. ask our BFF for a presigned POST (`/files/upload-url`),
 *   2. POST the bytes straight to the bucket (cross-origin, not via the BFF),
 *   3. confirm with the BFF (`/files/{id}/confirm`) so the file becomes
 *      referenceable.
 * Returns the `fileId` to drop into a creation document as `{ fileId }`.
 *
 * When signed out, the same call stages the bytes in IndexedDB under a
 * `local:<uuid>` id. Call :meth:`flushLocal` after sign-in to push them up
 * and rewrite the document.
 *
 * Confirmed uploads are staged server-side until a creation/memory/product save
 * attaches them. Clearing a photo before save should call :meth:`release` so
 * bytes don't wait for the staged TTL sweep (or the guest IndexedDB entry).
 */

interface PresignedUpload {
  file_id: string;
  upload_url: string;
  fields: Record<string, string>;
  key: string;
  expires_in: number;
}

async function requestUpload(
  file: File,
  purpose: string,
): Promise<PresignedUpload> {
  return apiRequest<PresignedUpload>({
    method: "POST",
    url: "/files/upload-url",
    data: {
      filename: file.name,
      content_type: file.type || "application/octet-stream",
      size: file.size,
      purpose,
    },
  });
}

async function postToStorage(
  presigned: PresignedUpload,
  file: File,
): Promise<void> {
  const form = new FormData();
  // S3 requires the policy fields *before* the file part.
  for (const [key, value] of Object.entries(presigned.fields)) {
    form.append(key, value);
  }
  form.append("file", file);

  // Goes directly to the bucket (MinIO/S3), so it must not carry our cookies or
  // JSON content-type — the browser sets the multipart boundary itself.
  const res = await fetch(presigned.upload_url, { method: "POST", body: form });
  if (!res.ok) {
    throw new Error(`Upload to storage failed (${res.status}).`);
  }
}

async function confirmUpload(fileId: string): Promise<void> {
  await apiRequest({ method: "POST", url: `/files/${fileId}/confirm` });
}

async function uploadToServer(file: File, purpose: string): Promise<string> {
  const toUpload = await compressImage(file);
  const presigned = await requestUpload(toUpload, purpose);
  await postToStorage(presigned, toUpload);
  await confirmUpload(presigned.file_id);
  return presigned.file_id;
}

async function stageLocally(file: File, purpose: string): Promise<string> {
  const toUpload = await compressImage(file);
  const id = newLocalFileId();
  await putGuestFile({
    id,
    blob: toUpload,
    name: toUpload.name || file.name || "upload",
    type: toUpload.type || file.type || "application/octet-stream",
    purpose,
    createdAt: Date.now(),
  });
  return id;
}

export const fileService = {
  /**
   * Upload one file and return its `fileId`, ready to reference in a document.
   *
   * Images are downscaled/re-encoded in the browser first (see `compressImage`)
   * so the presigned request declares the *compressed* size and type — the two
   * must match the bytes we actually POST, since the S3 policy enforces both.
   *
   * Signed out: stages in IndexedDB and returns a `local:` id.
   */
  async upload(file: File, purpose = "our-places"): Promise<string> {
    const signedIn = useAuthStore.getState().isAuthenticated;
    if (!signedIn) return stageLocally(file, purpose);
    return uploadToServer(file, purpose);
  },

  /**
   * Push every `local:` id in `fileIds` up to S3. Returns a map of
   * localId → real fileId. Already-real ids are omitted. Retry-safe: a second
   * call with the same locals re-uploads (callers should rewrite the doc and
   * drop the locals after a successful flush).
   */
  async flushLocal(fileIds: Iterable<string>): Promise<Record<string, string>> {
    const map: Record<string, string> = {};
    for (const id of fileIds) {
      if (!isLocalFileId(id) || map[id]) continue;
      const record = await getGuestFile(id);
      if (!record) {
        throw new Error(
          "A photo from this draft is missing. Re-add it and try again.",
        );
      }
      const file = new File([record.blob], record.name, {
        type: record.type || "application/octet-stream",
      });
      const realId = await uploadToServer(file, record.purpose);
      map[id] = realId;
      await deleteGuestFile(id);
    }
    return map;
  },

  /** Soft-delete an owned file (S3 reaped asynchronously), or a guest local. */
  async delete(fileId: string): Promise<void> {
    if (isLocalFileId(fileId)) {
      await deleteGuestFile(fileId);
      return;
    }
    await apiRequest({ method: "DELETE", url: `/files/${fileId}` });
  },

  /**
   * Best-effort delete when the user clears media before/without a save.
   * Swallows errors (404, network) — the staged TTL sweep is the backstop.
   */
  release(fileId: string | null | undefined): void {
    if (!fileId) return;
    void fileService.delete(fileId).catch(() => {
      /* staged sweep / IDB miss will reclaim */
    });
  },
};
