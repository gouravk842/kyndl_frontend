"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

import { DEFAULT_OCCASION, type OccasionId } from "@/constants/occasions";
import { track } from "@/services/analytics/analytics.service";

/** DOM id of the "What's the moment?" section — poster buttons scroll here. */
export const MOMENTS_SECTION_ID = "moments";

type OccasionSource = "poster" | "tile";

interface HomeOccasionValue {
  occasion: OccasionId;
  /** Pick a moment. `source` says where the tap came from, for analytics. */
  select: (occasion: OccasionId, source: OccasionSource) => void;
  /** Scroll to the picker, optionally switching to a moment first. */
  jumpToMoments: (occasion: OccasionId | null) => void;
}

const HomeOccasionContext = createContext<HomeOccasionValue | null>(null);

/**
 * Shares the picked moment between the hero posters and the picker below, so
 * "See birthday gifts" on a poster lands on the birthday gifts.
 */
export function HomeOccasionProvider({ children }: { children: ReactNode }) {
  const [occasion, setOccasion] = useState<OccasionId>(DEFAULT_OCCASION);

  const select = useCallback((next: OccasionId, source: OccasionSource) => {
    setOccasion(next);
    track({
      name: "home.occasion_selected",
      properties: { occasion: next, source },
    });
  }, []);

  const jumpToMoments = useCallback(
    (next: OccasionId | null) => {
      if (next) select(next, "poster");
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      document.getElementById(MOMENTS_SECTION_ID)?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    },
    [select],
  );

  const value = useMemo(
    () => ({ occasion, select, jumpToMoments }),
    [occasion, select, jumpToMoments],
  );

  return (
    <HomeOccasionContext.Provider value={value}>
      {children}
    </HomeOccasionContext.Provider>
  );
}

export function useHomeOccasion(): HomeOccasionValue {
  const value = useContext(HomeOccasionContext);
  if (!value) {
    throw new Error("useHomeOccasion must be used inside HomeOccasionProvider");
  }
  return value;
}
