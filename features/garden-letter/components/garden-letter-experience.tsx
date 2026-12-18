"use client";

import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

import {
  GARDEN_LETTER_CONFIG,
  gardenFlower,
  type GardenLetterConfig,
  letterPages,
  paperLook,
} from "@/features/garden-letter/config";
import { cn } from "@/lib/utils";

import { LilyCanvas } from "./lily-canvas";
import { MeadowForeground, MeadowScene } from "./meadow-scene";
import { LetterScroll } from "./scroll-parchment";

type ScrollState = "hidden" | "opening" | "open";

type Props = {
  config?: GardenLetterConfig;
  className?: string;
  /** Start with the scroll already open (builder and product-page preview). */
  previewOpen?: boolean;
};

export function GardenLetterExperience({
  config = GARDEN_LETTER_CONFIG,
  className,
  previewOpen = false,
}: Props) {
  const look = paperLook(config.paper);
  const pages = letterPages(config);
  const [scroll, setScroll] = useState<ScrollState>(() =>
    previewOpen ? "open" : "hidden",
  );
  const [index, setIndex] = useState(0);
  const pageIndex = Math.min(index, pages.length - 1);
  const page = pages[pageIndex] ?? pages[0]!;
  const recipient = config.recipientName.trim();
  const cue = config.sealCue.trim() || "come closer";

  const openLetter = () => {
    if (scroll !== "hidden") return;
    setScroll("opening");
    window.setTimeout(() => setScroll("open"), 48);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "relative h-full min-h-full w-full overflow-hidden bg-black",
          className,
        )}
      >
        <MeadowScene tone="night" />

        <div className="absolute inset-0 z-10">
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 62% 68% at 50% 46%, #05060a 0%, #05060a 42%, transparent 76%)",
            }}
          />
          <LilyCanvas
            active
            flower={gardenFlower(config.flower)}
            className="translate-y-[4%]"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-36"
            style={{
              background:
                "linear-gradient(180deg, transparent, rgba(5,6,10,0.2) 40%, #05060a 100%)",
            }}
          />
        </div>

        <MeadowForeground tone="night" className="z-20 h-[26%]" />

        <p className="pointer-events-none absolute inset-x-0 top-[8%] z-30 px-6 text-center font-serif text-sm italic text-white/70 drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
          {recipient ? `For ${recipient}` : "A letter, and a garden"}
        </p>

        <AnimatePresence>
          {scroll !== "hidden" && (
            <motion.div
              key="scroll"
              className="absolute inset-0 z-30 flex items-center justify-center overflow-y-auto px-4 py-16"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
            >
              <div className="flex w-full max-w-[34rem] flex-col items-center">
                <LetterScroll
                  config={config}
                  look={look}
                  open={scroll === "open"}
                  onOpen={openLetter}
                  page={page}
                  pageKey={`${pageIndex}-${page.title}`}
                  showSignoff={pageIndex === pages.length - 1}
                  veil
                  className="max-h-full"
                />
                {scroll === "open" && pages.length > 1 && (
                  <div className="mt-5 flex items-center gap-4 text-white/90">
                    <button
                      type="button"
                      aria-label="Previous note"
                      disabled={pageIndex === 0}
                      onClick={() => setIndex((n) => Math.max(0, n - 1))}
                      className="grid size-9 place-items-center rounded-full border border-white/25 bg-black/45 backdrop-blur-md disabled:opacity-30"
                    >
                      <ChevronLeft className="size-4" />
                    </button>
                    <span className="min-w-14 text-center font-serif text-sm italic">
                      {pageIndex + 1} of {pages.length}
                    </span>
                    <button
                      type="button"
                      aria-label="Next note"
                      disabled={pageIndex === pages.length - 1}
                      onClick={() =>
                        setIndex((n) => Math.min(pages.length - 1, n + 1))
                      }
                      className="grid size-9 place-items-center rounded-full border border-white/25 bg-black/45 backdrop-blur-md disabled:opacity-30"
                    >
                      <ChevronRight className="size-4" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {scroll === "hidden" && (
            <motion.button
              key="open"
              type="button"
              onClick={openLetter}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.35 }}
              className="absolute top-1/2 left-1/2 z-30 flex max-w-[16rem] -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border border-white/25 bg-black/55 px-4 py-2 text-center font-serif text-sm italic text-white/90 shadow-[0_8px_30px_rgba(0,0,0,0.45)] backdrop-blur-md"
            >
              <span
                className="size-2 rounded-full"
                style={{ background: look.accent }}
                aria-hidden
              />
              {cue}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
