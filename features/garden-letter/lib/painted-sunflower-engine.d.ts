export function preloadPaintedSunflowerRegions(): Promise<unknown>;

export function mountPaintedSunflowerEngine(
  canvas: HTMLCanvasElement,
): Promise<{
  setPaused: (paused: boolean) => void;
  dispose: () => void;
} | null>;
