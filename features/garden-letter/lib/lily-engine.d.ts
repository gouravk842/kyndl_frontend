export type LilyEngineHandle = {
  setPaused: (paused: boolean) => void;
  dispose: () => void;
};

export function mountLilyEngine(
  canvas: HTMLCanvasElement,
  flower?: "lily" | "rose" | "tulip" | "sunflower" | "peony",
): LilyEngineHandle | null;

// Painted sunflower is mounted via painted-sunflower-engine.ts.
