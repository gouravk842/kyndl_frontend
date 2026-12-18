/**
 * Garden Letter — a scroll that opens onto a living lily garden.
 *
 * Letter face is DOM parchment; garden face is the WebGL lily engine.
 * Shape mirrors `experiences/types/garden_letter.py`.
 */

export type MediaRef = { fileId: string };

export type PaperLook = "cream" | "night";

export type GardenMood = "bloom";

export type GardenFlower =
  | "lily"
  | "rose"
  | "tulip"
  | "sunflower"
  | "painted"
  | "peony";

export type LetterPage = {
  title: string;
  body: string;
};

export type GardenLetterConfig = {
  recipientName: string;
  senderName: string;
  /** Romantic word on the garden, the one press that opens the scroll. */
  sealCue: string;
  /**
   * Notes inside the scroll, turned with the buttons underneath.
   * `title` and `body` mirror the first note so older saves still read.
   */
  messages: LetterPage[];
  title: string;
  body: string;
  signoff: string;
  paper: PaperLook;
  mood: GardenMood;
  /** Point-line bloom in the night garden. Older letters without this stay lilies. */
  flower: GardenFlower;
  music?: MediaRef;
};

const STARTER_MESSAGES: LetterPage[] = [
  {
    title: "Come closer",
    body: "I kept meaning to say this out loud. The garden said it first.",
  },
  {
    title: "Stay a little",
    body: "If the day was heavy, rest here. I left the warmer side for you.",
  },
  {
    title: "Still yours",
    body: "Whenever you need me close, the garden is awake.",
  },
];

export const GARDEN_LETTER_CONFIG: GardenLetterConfig = {
  recipientName: "you",
  senderName: "me",
  sealCue: "come closer",
  messages: STARTER_MESSAGES,
  title: STARTER_MESSAGES[0]!.title,
  body: STARTER_MESSAGES[0]!.body,
  signoff: "always",
  paper: "cream",
  mood: "bloom",
  flower: "lily",
};

/** Notes to show, including letters saved before `messages` existed. */
export function letterPages(config: {
  messages?: LetterPage[] | null;
  title?: string;
  body?: string;
}): LetterPage[] {
  const written = (config.messages ?? []).filter(
    (page) => page.title.trim() || page.body.trim(),
  );
  if (written.length) return written;
  const title = config.title?.trim() ?? "";
  const body = config.body?.trim() ?? "";
  if (title || body) return [{ title, body }];
  return [{ title: "Come closer", body: "" }];
}

export function withMessages(
  doc: GardenLetterConfig,
  messages: LetterPage[],
): GardenLetterConfig {
  const pages = messages.length ? messages : [{ title: "", body: "" }];
  return {
    ...doc,
    messages: pages,
    title: pages[0]?.title ?? "",
    body: pages[0]?.body ?? "",
  };
}

export function starterDoc(): GardenLetterConfig {
  return {
    ...GARDEN_LETTER_CONFIG,
    messages: GARDEN_LETTER_CONFIG.messages.map((page) => ({ ...page })),
  };
}

export const FLOWERS: {
  key: GardenFlower;
  label: string;
  swatch: string;
}[] = [
  { key: "lily", label: "Lily", swatch: "#c4315a" },
  { key: "rose", label: "Rose", swatch: "#9b1d3a" },
  { key: "tulip", label: "Tulip", swatch: "#e25b4a" },
  { key: "sunflower", label: "Sunflower", swatch: "#e2b123" },
  { key: "painted", label: "Painted", swatch: "#f0c45a" },
  { key: "peony", label: "Peony", swatch: "#e7a0b8" },
];

export function gardenFlower(value: string | undefined | null): GardenFlower {
  return FLOWERS.some((flower) => flower.key === value)
    ? (value as GardenFlower)
    : "lily";
}

export const PAPER_LOOKS: {
  key: PaperLook;
  label: string;
  pageBg: string;
  paper: string;
  ink: string;
  mute: string;
  accent: string;
  seal: string;
}[] = [
  {
    key: "cream",
    label: "Cream parchment",
    pageBg:
      "radial-gradient(ellipse 80% 70% at 50% 20%, #2a1810 0%, #120c0a 55%, #070504 100%)",
    paper: "#f7efe4",
    ink: "#3a2a25",
    mute: "#92786c",
    accent: "#c75b39",
    seal: "#fffaf4",
  },
  {
    key: "night",
    label: "Night ink",
    pageBg:
      "radial-gradient(ellipse 80% 70% at 50% 15%, #1a2438 0%, #0a101c 55%, #05070e 100%)",
    paper: "#12182a",
    ink: "#e8dfd4",
    mute: "#8b93b8",
    accent: "#d4a373",
    seal: "#182033",
  },
];

export type PaperLookStyle = (typeof PAPER_LOOKS)[number];

export function paperLook(key: PaperLook): PaperLookStyle {
  return PAPER_LOOKS.find((p) => p.key === key) ?? PAPER_LOOKS[0]!;
}
