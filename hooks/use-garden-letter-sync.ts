"use client";

import {
  type GardenLetterConfig,
  letterPages,
} from "@/features/garden-letter/config";
import { useBuilderStore } from "@/features/garden-letter/store/builder.store";
import {
  type CreationSync,
  type SyncStatus,
  useCreationSync,
} from "@/hooks/use-creation-sync";

export type { SyncStatus };
export type GardenLetterSync = CreationSync;

export function useGardenLetterSync(): GardenLetterSync {
  const doc = useBuilderStore((s) => s.doc);
  const load = useBuilderStore((s) => s.loadDoc);
  return useCreationSync<GardenLetterConfig>({
    type: "garden-letter",
    doc,
    load,
    makeTitle: (d) => letterPages(d)[0]?.title.trim() || "Garden Letter",
    resetDraft: () => useBuilderStore.getState().reset(),
    draftPersist: {
      hasHydrated: () => useBuilderStore.persist.hasHydrated(),
      onFinishHydration: (fn) => useBuilderStore.persist.onFinishHydration(fn),
    },
  });
}
