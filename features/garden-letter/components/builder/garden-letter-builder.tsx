"use client";

import { useGardenLetterSync } from "@/hooks/use-garden-letter-sync";

import { useBuilderStore } from "../../store/builder.store";
import { GardenLetterExperience } from "../garden-letter-experience";
import { BuilderPanel } from "./builder-panel";

export function GardenLetterBuilder() {
  const sync = useGardenLetterSync();
  const doc = useBuilderStore((s) => s.doc);

  return (
    <div className="flex h-[calc(100dvh-4rem)] w-full flex-col-reverse sm:flex-row">
      <BuilderPanel
        sync={sync}
        className="h-1/2 w-full shrink-0 border-t sm:h-full sm:w-[380px] sm:border-t-0 sm:border-r"
      />
      <div className="h-1/2 flex-1 overflow-auto sm:h-full">
        <GardenLetterExperience
          config={doc}
          previewOpen
          className="min-h-full"
        />
      </div>
    </div>
  );
}
