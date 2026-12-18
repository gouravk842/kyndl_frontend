/**
 * Homepage "moments": the occasions a visitor shops by, the gifts that fit each
 * one, and the posters in the hero carousel.
 *
 * This file only decides *which* gift shows under *which* moment and the line
 * that sells it there. Names, cover art, prices, and visibility still come from
 * the experience registry + backend feed — a gift the backend hides is dropped
 * from every moment automatically.
 */

export type OccasionId =
  | "birthday"
  | "anniversary"
  | "love"
  | "miss-you"
  | "sorry"
  | "cheer-up"
  | "just-because";

export type OccasionIcon =
  | "cake"
  | "calendar-heart"
  | "heart"
  | "moon"
  | "make-up"
  | "smile"
  | "sparkles";

export interface OccasionGift {
  /** Experience slug in `lib/experiences.ts`. */
  slug: string;
  /** Why this gift fits this moment — one short line. */
  line: string;
}

export interface Occasion {
  id: OccasionId;
  /** Tile label. */
  label: string;
  icon: OccasionIcon;
  /** Handwritten line shown above the gifts once the moment is picked. */
  prompt: string;
  /** Tile disc gradient. */
  tint: string;
  /** Icon colour on the disc. */
  ink: string;
  /** Best fit first. The picker shows the first few that are visible. */
  gifts: OccasionGift[];
}

export const OCCASIONS: Occasion[] = [
  {
    id: "birthday",
    label: "Birthday",
    icon: "cake",
    prompt: "For the day that's all about them.",
    tint: "linear-gradient(135deg, #FFEDB5 0%, #F9C766 100%)",
    ink: "#9A4A12",
    gifts: [
      {
        slug: "twenty-four-reasons",
        line: "A sealed note for every hour of their day.",
      },
      {
        slug: "timeless-treasure",
        line: "A keepsake box that opens to a film reel of their photos.",
      },
      {
        slug: "memory-lantern",
        line: "The curtains open and their photos take the stage, one by one.",
      },
      {
        slug: "time-capsule",
        line: "A message that stays locked until their birthday begins.",
      },
      {
        slug: "scrapbook",
        line: "A scrapbook of your favourite photos of them, turned page by page.",
      },
      {
        slug: "memory-jar",
        line: "A jar of notes: every reason you're glad they were born.",
      },
      {
        slug: "spotify-plaque",
        line: "Their song on a plaque, with a sealed birthday note beside it.",
      },
      {
        slug: "garden-letter",
        line: "A birthday letter that opens onto a living lily garden.",
      },
    ],
  },
  {
    id: "anniversary",
    label: "Anniversary",
    icon: "calendar-heart",
    prompt: "For another year of the two of you.",
    tint: "linear-gradient(135deg, #4A3F86 0%, #231C4D 100%)",
    ink: "#F9D98A",
    gifts: [
      {
        slug: "scrapbook",
        line: "A memory book of your year, turned page by page.",
      },
      {
        slug: "constellation",
        line: "A night sky where every star is a moment you shared.",
      },
      {
        slug: "our-places",
        line: "A map with a glowing pin for every place in your story.",
      },
      {
        slug: "relationship-calendar",
        line: "Your story month by month, pinned to the days that made you.",
      },
      {
        slug: "timeless-treasure",
        line: "A keepsake box that opens to a film reel of your photos.",
      },
      {
        slug: "garden-letter",
        line: "Your anniversary words, with a living garden on the reverse.",
      },
    ],
  },
  {
    id: "love",
    label: "I love you",
    icon: "heart",
    prompt: "For the thing you keep meaning to say.",
    tint: "linear-gradient(135deg, #FFD9D2 0%, #F58E8E 100%)",
    ink: "#A61E3C",
    gifts: [
      {
        slug: "date-ask",
        line: "Ask them out, and their yes comes straight back to you.",
      },
      {
        slug: "spotify-plaque",
        line: "Your song, with a sealed note beside it.",
      },
      {
        slug: "proposal",
        line: "A cinematic proposal they live one breath at a time.",
      },
      {
        slug: "twenty-four-reasons",
        line: "Twenty-four reasons you love them, one for every hour.",
      },
      {
        slug: "mirror-match",
        line: "You both answer in private. Only the matches open.",
      },
      {
        slug: "garden-letter",
        line: "Say it in a letter, then leave them a garden to walk into.",
      },
    ],
  },
  {
    id: "miss-you",
    label: "I miss you",
    icon: "moon",
    prompt: "For when they're far and you want to feel close.",
    tint: "linear-gradient(135deg, #E4DEFB 0%, #AC9DE6 100%)",
    ink: "#3F2F86",
    gifts: [
      {
        slug: "memory-jar",
        line: "A jar of folded notes. Open one when you miss me.",
      },
      {
        slug: "countdown",
        line: "A shared countdown to the day you meet again.",
      },
      {
        slug: "time-capsule",
        line: "Seal a message today. It opens on the date you choose.",
      },
      {
        slug: "our-places",
        line: "Every place you've been together, on one map.",
      },
      {
        slug: "spotify-plaque",
        line: "The song that sounds like the two of you.",
      },
      {
        slug: "garden-letter",
        line: "A letter for when they're far — garden waiting on the other side.",
      },
    ],
  },
  {
    id: "sorry",
    label: "I'm sorry",
    icon: "make-up",
    prompt: "For when a text won't fix it.",
    tint: "linear-gradient(135deg, #E3F1FC 0%, #A9CDEE 100%)",
    ink: "#27558A",
    gifts: [
      {
        slug: "whack-a-mole",
        line: "They whack your face in a tiny arcade, then unlock your apology.",
      },
      {
        slug: "folded-note",
        line: "A folded note, passed like in class: yes, no, or maybe.",
      },
      {
        slug: "memory-jar",
        line: "Fill a jar with every reason you're sorry.",
      },
      {
        slug: "date-ask",
        line: "Ask for a do-over date. Their yes comes straight back to you.",
      },
      {
        slug: "spotify-plaque",
        line: "Your song, with a sealed note that says it better than a text.",
      },
    ],
  },
  {
    id: "cheer-up",
    label: "Cheer up",
    icon: "smile",
    prompt: "For a rough day that needs a smile.",
    tint: "linear-gradient(135deg, #FFE3C4 0%, #FFA87A 100%)",
    ink: "#A33D12",
    gifts: [
      {
        slug: "memory-jar",
        line: "A jar of little notes for a rough day.",
      },
      {
        slug: "this-or-that",
        line: "Quick this-or-that taps that grade their vibe.",
      },
      {
        slug: "ludo",
        line: "Game night for two, from anywhere.",
      },
      {
        slug: "delulu-meter",
        line: "A comedy gauge for how far gone the crush brain is.",
      },
      {
        slug: "love-calculator",
        line: "Fake science, real butterflies.",
      },
    ],
  },
  {
    id: "just-because",
    label: "Just because",
    icon: "sparkles",
    prompt: "For an ordinary day that deserves one.",
    tint: "linear-gradient(135deg, #E6F2DF 0%, #A9CFA6 100%)",
    ink: "#2F6B3A",
    gifts: [
      {
        slug: "memory-pages",
        line: "A photo album they flip through like a real book.",
      },
      {
        slug: "memory-jar",
        line: "Little notes for an ordinary Tuesday.",
      },
      {
        slug: "timeless-treasure",
        line: "A little box of photos that develop frame by frame.",
      },
      {
        slug: "constellation",
        line: "A night sky where every star is a moment you shared.",
      },
      {
        slug: "flames",
        line: "The classic name game: friends, lovers, or chaos.",
      },
      {
        slug: "garden-letter",
        line: "An ordinary-day letter that opens onto a living garden.",
      },
    ],
  },
];

export const DEFAULT_OCCASION: OccasionId = "birthday";

/** How many gift cards a moment shows on the homepage. */
export const OCCASION_GIFT_LIMIT = 4;

export function getOccasion(id: OccasionId): Occasion | undefined {
  return OCCASIONS.find((occasion) => occasion.id === id);
}

export interface HomePoster {
  id: string;
  /** Moment this poster opens in the picker. `null` = the brand poster. */
  occasion: OccasionId | null;
  /** 16:9 artwork with the subject on the right and a calm left half. */
  image: string;
  /** Backdrop colour of the artwork — fills the text panel on phones. */
  bg: string;
  tone: "light" | "dark";
  /** Colour of the handwritten half of the headline. */
  accent: string;
  eyebrow: string;
  title: string;
  /** Handwritten second half of the headline. */
  titleAccent: string;
  body: string;
  cta: string;
  button: "brand" | "ink" | "light";
}

/**
 * Hero carousel, in display order. The first poster must explain the product on
 * its own — most visitors never see the second one. A season (Christmas,
 * Valentine's week) is one more entry at the front of this list.
 */
export const HOME_POSTERS: HomePoster[] = [
  {
    id: "main",
    occasion: null,
    image: "/images/home/poster-main.webp",
    bg: "#FEE9CF",
    tone: "light",
    accent: "#D9482F",
    eyebrow: "Digital gifts for the people you love",
    title: "Turn what you feel into a gift",
    titleAccent: "they can open.",
    body: "Choose a gift, add your photos and words, and send it as a private link. They open it on their phone.",
    cta: "Choose a gift",
    button: "brand",
  },
  {
    id: "birthday",
    occasion: "birthday",
    image: "/images/home/poster-birthday.webp",
    bg: "#FDE092",
    tone: "light",
    accent: "#B8401F",
    eyebrow: "Birthday",
    title: "Make their birthday",
    titleAccent: "impossible to forget.",
    body: "A note for every hour of their day, their photos under a spotlight, a scrapbook of your favourites.",
    cta: "See birthday gifts",
    button: "ink",
  },
  {
    id: "anniversary",
    occasion: "anniversary",
    image: "/images/home/poster-anniversary.webp",
    bg: "#3A335F",
    tone: "dark",
    accent: "#F9D98A",
    eyebrow: "Anniversary",
    title: "Every moment of you two,",
    titleAccent: "kept in the stars.",
    body: "A scrapbook they turn, a night sky they trace, a map of your places.",
    cta: "See anniversary gifts",
    button: "light",
  },
  {
    id: "love",
    occasion: "love",
    image: "/images/home/poster-love.webp",
    bg: "#FDC4BF",
    tone: "light",
    accent: "#A61E3C",
    eyebrow: "I love you",
    title: "Say it like you've",
    titleAccent: "never said it before.",
    body: "Ask them out, send your song, or tell them twenty-four reasons why.",
    cta: "See love gifts",
    button: "ink",
  },
  {
    id: "sorry",
    occasion: "sorry",
    image: "/images/home/poster-sorry.webp",
    bg: "#D7EEFC",
    tone: "light",
    accent: "#C2364F",
    eyebrow: "I'm sorry",
    title: "Say sorry in a way",
    titleAccent: "they can't ignore.",
    body: "A folded note, a jar of reasons, or a game where they whack your face first.",
    cta: "See sorry gifts",
    button: "brand",
  },
  {
    id: "everyday",
    occasion: "just-because",
    image: "/images/home/poster-everyday.webp",
    bg: "#DFEBD7",
    tone: "light",
    accent: "#B8401F",
    eyebrow: "Just because",
    title: "No occasion?",
    titleAccent: "That's the best one.",
    body: "A jar of little notes for an ordinary Tuesday. Open one when you miss me.",
    cta: "See everyday gifts",
    button: "ink",
  },
];
