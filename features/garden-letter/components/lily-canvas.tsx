"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

import type { GardenFlower } from "@/features/garden-letter/config";
import { mountLilyEngine } from "@/features/garden-letter/lib/lily-engine";
import {
  mountPaintedSunflowerEngine,
  preloadPaintedSunflowerRegions,
} from "@/features/garden-letter/lib/painted-sunflower-engine";
import { cn } from "@/lib/utils";

type EngineHandle = {
  setPaused: (paused: boolean) => void;
  dispose: () => void;
};

/** Full-bleed garden bloom. Rebuilds when `flower` changes; pauses when `active` is false. */
export function LilyCanvas({
  active = true,
  flower = "lily",
  className,
}: {
  active?: boolean;
  flower?: GardenFlower;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<EngineHandle | null>(null);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    void preloadPaintedSunflowerRegions();
  }, []);

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    // Always a fresh canvas — WebGL and 2D cannot share a context.
    const canvas = document.createElement("canvas");
    canvas.className = cn(
      "absolute inset-0 h-full w-full touch-none",
      className,
    );
    canvas.setAttribute("aria-hidden", "true");
    host.replaceChildren(canvas);

    let cancelled = false;
    let localEngine: EngineHandle | null = null;

    const attach = (engine: EngineHandle | null) => {
      if (cancelled || canvas.parentElement !== host) {
        engine?.dispose();
        return;
      }
      localEngine = engine;
      engineRef.current = engine;
      engine?.setPaused(!activeRef.current);
    };

    if (flower === "painted") {
      void mountPaintedSunflowerEngine(canvas)
        .then(attach)
        .catch((err) => {
          if (!cancelled) {
            console.error("[LilyCanvas] bloom mount failed", flower, err);
            engineRef.current = null;
          }
        });
    } else {
      try {
        attach(mountLilyEngine(canvas, flower));
      } catch (err) {
        console.error("[LilyCanvas] bloom mount failed", flower, err);
        engineRef.current = null;
      }
    }

    return () => {
      cancelled = true;
      localEngine?.dispose();
      if (engineRef.current === localEngine) engineRef.current = null;
      if (canvas.parentElement === host) host.removeChild(canvas);
    };
  }, [flower, className]);

  useEffect(() => {
    engineRef.current?.setPaused(!active);
  }, [active]);

  return <div ref={hostRef} className="absolute inset-0" />;
}
