import { create } from "zustand";
import { persist } from "zustand/middleware";

import {
  type GardenLetterConfig,
  type LetterPage,
  type MediaRef,
  starterDoc,
  withMessages,
} from "../config";

type Meta = Omit<GardenLetterConfig, "music" | "messages" | "title" | "body">;

interface BuilderState {
  doc: GardenLetterConfig;
  loadDoc: (doc: GardenLetterConfig) => void;
  setMeta: (patch: Partial<Meta>) => void;
  setMessages: (messages: LetterPage[]) => void;
  setMusic: (music: MediaRef | undefined) => void;
  reset: () => void;
}

export const useBuilderStore = create<BuilderState>()(
  persist(
    (set) => ({
      doc: starterDoc(),
      loadDoc: (doc) => set({ doc }),
      setMeta: (patch) => set((s) => ({ doc: { ...s.doc, ...patch } })),
      setMessages: (messages) =>
        set((s) => ({ doc: withMessages(s.doc, messages) })),
      setMusic: (music) =>
        set((s) => {
          const next = { ...s.doc };
          if (music) next.music = music;
          else delete next.music;
          return { doc: next };
        }),
      reset: () => set({ doc: starterDoc() }),
    }),
    {
      name: "kyndl:garden-letter-builder",
      partialize: (s) => ({ doc: s.doc }),
    },
  ),
);
