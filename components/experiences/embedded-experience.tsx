"use client";

import dynamic from "next/dynamic";
import {
  type ComponentType,
  createContext,
  type ReactNode,
  useContext,
  useState,
} from "react";

import {
  FLOWERS,
  GARDEN_LETTER_CONFIG,
  type GardenFlower,
} from "@/features/garden-letter/config";
import {
  previewAlbum,
  previewAssets,
} from "@/features/memory-pages/data/marketing-preview";
import { SAMPLE_DATE_ASK, SAMPLE_PROPOSAL } from "@/features/moment/config";
import { getDemoContent } from "@/features/twenty-four-reasons/config";
import { cn } from "@/lib/utils";

/** Soft brand wash while a heavy experience chunk loads. */
function EmbedPlaceholder({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className={cn(
        "absolute inset-0 animate-pulse",
        dark ? "bg-[#1a0f14]" : "bg-[#FCEEE3]",
      )}
      aria-hidden
    />
  );
}

function lazyExperience(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- per-experience prop shapes differ
  loader: () => Promise<Record<string, ComponentType<any>>>,
  exportName: string,
  dark = false,
) {
  return dynamic(
    () =>
      loader().then((m) => {
        const Comp = m[exportName];
        if (!Comp) throw new Error(`Missing export: ${exportName}`);
        return Comp;
      }),
    {
      loading: () => <EmbedPlaceholder dark={dark} />,
      ssr: false,
    },
  );
}

const ScrapbookExperience = lazyExperience(
  () => import("@/features/scrapbook/components/scrapbook-experience"),
  "ScrapbookExperience",
);
const ConstellationExperience = lazyExperience(
  () => import("@/features/constellation/components/constellation-experience"),
  "ConstellationExperience",
);
const CountdownExperience = lazyExperience(
  () => import("@/features/countdown/components/countdown-experience"),
  "CountdownExperience",
);
const DeluluMeterExperience = lazyExperience(
  () => import("@/features/delulu-meter/components/delulu-meter-experience"),
  "DeluluMeterExperience",
);
const DesireDeckExperience = lazyExperience(
  () => import("@/features/desire-deck/components/desire-deck-experience"),
  "DesireDeckExperience",
  true,
);
const MatcherExperience = lazyExperience(
  () => import("@/features/desire-matcher/components/matcher-experience"),
  "MatcherExperience",
  true,
);
const DiceOfDesireExperience = lazyExperience(
  () =>
    import("@/features/dice-of-desire/components/dice-of-desire-experience"),
  "DiceOfDesireExperience",
  true,
);
const FlamesExperience = lazyExperience(
  () => import("@/features/flames/components/flames-experience"),
  "FlamesExperience",
);
const FoldedNoteExperience = lazyExperience(
  () => import("@/features/folded-note/components/folded-note-experience"),
  "FoldedNoteExperience",
);
const GardenLetterExperience = lazyExperience(
  () => import("@/features/garden-letter/components/garden-letter-experience"),
  "GardenLetterExperience",
);
const LoveCalculatorExperience = lazyExperience(
  () =>
    import("@/features/love-calculator/components/love-calculator-experience"),
  "LoveCalculatorExperience",
);
const CouponBookExperience = lazyExperience(
  () => import("@/features/love-coupons/components/coupon-book-experience"),
  "CouponBookExperience",
  true,
);
const LudoExperience = lazyExperience(
  () => import("@/features/ludo/components/ludo-experience"),
  "LudoExperience",
);
const MemoryJarExperience = lazyExperience(
  () => import("@/features/memory-jar/components/memory-jar-experience"),
  "MemoryJarExperience",
);
const MemoryLanternExperience = lazyExperience(
  () =>
    import("@/features/memory-lantern/components/memory-lantern-experience"),
  "MemoryLanternExperience",
);
const MemoryPagesExperience = lazyExperience(
  () => import("@/features/memory-pages/components/memory-pages-experience"),
  "MemoryPagesExperience",
);
const MirrorExperience = lazyExperience(
  () => import("@/features/mirror-match/components/mirror-experience"),
  "MirrorExperience",
);
const MomentPlayer = lazyExperience(
  () => import("@/features/moment/components/moment-player"),
  "MomentPlayer",
);
const NaughtySpinsExperience = lazyExperience(
  () => import("@/features/naughty-spins/components/naughty-spins-experience"),
  "NaughtySpinsExperience",
  true,
);
const OurPlacesExperience = lazyExperience(
  () => import("@/features/our-places/components/our-places-experience"),
  "OurPlacesExperience",
);
const RelationshipCalendarExperience = lazyExperience(
  () =>
    import("@/features/relationship-calendar/components/relationship-calendar-experience"),
  "RelationshipCalendarExperience",
);
const SnakesAndLoversExperience = lazyExperience(
  () =>
    import("@/features/snakes-and-lovers/components/snakes-and-lovers-experience"),
  "SnakesAndLoversExperience",
  true,
);
const SpotifyPlaqueExperience = lazyExperience(
  () =>
    import("@/features/spotify-plaque/components/spotify-plaque-experience"),
  "SpotifyPlaqueExperience",
);
const ThisOrThatExperience = lazyExperience(
  () => import("@/features/this-or-that/components/this-or-that-experience"),
  "ThisOrThatExperience",
);
const TimeCapsuleExperience = lazyExperience(
  () => import("@/features/time-capsule/components/time-capsule-experience"),
  "TimeCapsuleExperience",
);
const TimelessTreasureExperience = lazyExperience(
  () =>
    import("@/features/timeless-treasure/components/timeless-treasure-experience"),
  "TimelessTreasureExperience",
);
const ReasonsExperience = lazyExperience(
  () => import("@/features/twenty-four-reasons/components/reasons-experience"),
  "ReasonsExperience",
);
const WhackAMoleExperience = lazyExperience(
  () => import("@/features/whack-a-mole/components/whack-a-mole-experience"),
  "WhackAMoleExperience",
);

/** Product-page frame vs fullscreen public-style demo (`/preview/[slug]`). */
export type EmbedVariant = "embed" | "public-demo";

const EmbedVariantContext = createContext<EmbedVariant>("embed");

function useEmbedVariant() {
  return useContext(EmbedVariantContext);
}

/** Compact fill for scene experiences that accept `className`. */
const FIT = "h-full min-h-0 py-4 px-3";
const FIT_FULL = "h-full min-h-0";

/** Canvas / map experiences that should paint edge-to-edge in the frame. */
function Fill({ children }: { children: ReactNode }) {
  return <div className="absolute inset-0">{children}</div>;
}

/**
 * Shrink a full-size experience into the product-page frame without clipping.
 * In `public-demo` mode the experience fills the viewport at natural size.
 */
function Scaled({
  children,
  scale = 0.78,
}: {
  children: ReactNode;
  scale?: number;
}) {
  const variant = useEmbedVariant();
  if (variant === "public-demo") {
    return <div className="absolute inset-0 overflow-auto">{children}</div>;
  }
  const pct = `${(100 / scale).toFixed(2)}%`;
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        className="absolute top-1/2 left-1/2 origin-center"
        style={{
          width: pct,
          height: pct,
          transform: `translate(-50%, -50%) scale(${scale})`,
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** Scrollable / centered host for content taller than the frame. */
function Stage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center overflow-auto overscroll-contain p-3 sm:p-4",
        className,
      )}
    >
      {children}
    </div>
  );
}

function MemoryPagesEmbed() {
  const variant = useEmbedVariant();
  return (
    <MemoryPagesExperience
      doc={previewAlbum}
      assets={previewAssets}
      autoPlay
      fit={variant === "public-demo" ? "viewport" : "container"}
    />
  );
}

function CountdownEmbed() {
  const variant = useEmbedVariant();
  return (
    <Fill>
      <CountdownExperience
        className={variant === "public-demo" ? FIT_FULL : FIT}
        playMusic={variant === "public-demo"}
      />
    </Fill>
  );
}

function TimeCapsuleEmbed() {
  return (
    <Scaled scale={0.8}>
      <TimeCapsuleExperience className="h-full min-h-0" />
    </Scaled>
  );
}

function SpotifyPlaqueEmbed() {
  const variant = useEmbedVariant();
  return (
    <Scaled scale={0.72}>
      <SpotifyPlaqueExperience
        className={
          variant === "public-demo" ? "h-full min-h-0" : "h-full min-h-0 py-6"
        }
        playMusic={variant === "public-demo"}
      />
    </Scaled>
  );
}

function TimelessTreasureEmbed() {
  const variant = useEmbedVariant();
  return (
    <Scaled scale={0.75}>
      <TimelessTreasureExperience
        className="h-full min-h-0"
        playMusic={variant === "public-demo"}
      />
    </Scaled>
  );
}

function ReasonsEmbed() {
  return (
    <Stage>
      <ReasonsExperience content={getDemoContent()} seenScope="demo" bare />
    </Stage>
  );
}

function ProposalEmbed() {
  const variant = useEmbedVariant();
  return (
    <Fill>
      <MomentPlayer
        doc={SAMPLE_PROPOSAL}
        className={variant === "public-demo" ? FIT_FULL : FIT}
      />
    </Fill>
  );
}

function DateAskEmbed() {
  const variant = useEmbedVariant();
  return (
    <Fill>
      <MomentPlayer
        doc={SAMPLE_DATE_ASK}
        className={variant === "public-demo" ? FIT_FULL : FIT}
      />
    </Fill>
  );
}

function ConstellationEmbed() {
  return (
    <Fill>
      <ConstellationExperience preview />
    </Fill>
  );
}

function MemoryLanternEmbed() {
  return (
    <Fill>
      <MemoryLanternExperience />
    </Fill>
  );
}

function OurPlacesEmbed() {
  return (
    <Fill>
      <OurPlacesExperience />
    </Fill>
  );
}

function RelationshipCalendarEmbed() {
  return (
    <Fill>
      <div className="h-full w-full overflow-auto bg-[#ead9c4]">
        <RelationshipCalendarExperience fit />
      </div>
    </Fill>
  );
}

function MemoryJarEmbed() {
  const variant = useEmbedVariant();
  return (
    <Scaled scale={0.82}>
      <div
        className={cn(
          "flex h-full w-full items-center justify-center bg-[#fdf3e7]",
          variant === "public-demo" ? "p-8" : "p-6",
        )}
      >
        <MemoryJarExperience playMusic={variant === "public-demo"} />
      </div>
    </Scaled>
  );
}

function LudoEmbed() {
  return (
    <Scaled scale={0.78}>
      <div className="h-full w-full overflow-auto bg-[#fffaf4] p-4">
        <LudoExperience />
      </div>
    </Scaled>
  );
}

function WhackAMoleEmbed() {
  return (
    <Scaled scale={0.72}>
      <div className="h-full w-full overflow-hidden bg-[#fdf3ec]">
        <WhackAMoleExperience className="h-full min-h-0" />
      </div>
    </Scaled>
  );
}

function FlamesEmbed() {
  return (
    <Scaled scale={0.72}>
      <div className="h-full w-full overflow-auto bg-[#fdf3ec]">
        <FlamesExperience className="min-h-full" />
      </div>
    </Scaled>
  );
}

function LoveCalculatorEmbed() {
  return (
    <Scaled scale={0.72}>
      <div className="h-full w-full overflow-auto bg-[#fff6f0]">
        <LoveCalculatorExperience className="min-h-full" />
      </div>
    </Scaled>
  );
}

function FoldedNoteEmbed() {
  return (
    <Scaled scale={0.72}>
      <div className="h-full w-full overflow-auto bg-[#f7efe4]">
        <FoldedNoteExperience className="min-h-full" />
      </div>
    </Scaled>
  );
}

function GardenLetterEmbed() {
  const variant = useEmbedVariant();
  const [flower, setFlower] = useState<GardenFlower>("lily");
  const showPicker = variant === "embed";

  return (
    <Fill>
      <div className="relative h-full w-full overflow-hidden">
        <GardenLetterExperience
          config={{ ...GARDEN_LETTER_CONFIG, flower }}
          previewOpen={false}
          className="h-full"
        />
        {showPicker ? (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-40 bg-gradient-to-b from-black/65 via-black/30 to-transparent px-3 pb-10 pt-3">
            <p className="pointer-events-none mb-2 text-center text-[11px] tracking-[0.18em] text-white/55 uppercase">
              Try a bloom
            </p>
            <div
              className="pointer-events-auto flex flex-wrap items-center justify-center gap-2"
              role="group"
              aria-label="Choose a flower"
            >
              {FLOWERS.map((item) => {
                const selected = flower === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setFlower(item.key)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-md transition-colors",
                      selected
                        ? "border-white/70 bg-white/20 text-white"
                        : "border-white/20 bg-black/35 text-white/75 hover:border-white/45 hover:bg-black/50 hover:text-white",
                    )}
                  >
                    <span
                      className="size-2 rounded-full"
                      style={{ background: item.swatch }}
                      aria-hidden
                    />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </Fill>
  );
}

function ThisOrThatEmbed() {
  return (
    <Scaled scale={0.72}>
      <div className="h-full w-full overflow-auto bg-[#fdf3ec]">
        <ThisOrThatExperience className="min-h-full" />
      </div>
    </Scaled>
  );
}

function DeluluMeterEmbed() {
  return (
    <Scaled scale={0.72}>
      <div className="h-full w-full overflow-auto bg-[#1a0f14]">
        <DeluluMeterExperience className="min-h-full" />
      </div>
    </Scaled>
  );
}

function MirrorEmbed() {
  return (
    <Scaled scale={0.85}>
      <div className="h-full w-full">
        <MirrorExperience bare />
      </div>
    </Scaled>
  );
}

/**
 * Red Zone demos: product-page embeds skip the age gate (shelf already
 * consented). Public-demo mode keeps the gate so it matches a published `/v/`.
 */
function DesireDeckEmbed() {
  const skipGate = useEmbedVariant() === "embed";
  return (
    <Scaled scale={0.82}>
      <div className="h-full w-full overflow-y-auto bg-[#0d040a]">
        <div className="flex min-h-full w-full items-center justify-center p-4">
          <DesireDeckExperience skipGate={skipGate} />
        </div>
      </div>
    </Scaled>
  );
}

function DesireMatcherEmbed() {
  const skipGate = useEmbedVariant() === "embed";
  return (
    <Scaled scale={0.85}>
      <div className="flex h-full w-full items-center justify-center bg-[#0d040a] p-4">
        <MatcherExperience skipGate={skipGate} />
      </div>
    </Scaled>
  );
}

function DiceOfDesireEmbed() {
  const skipGate = useEmbedVariant() === "embed";
  return (
    <Scaled scale={0.8}>
      <div className="flex h-full w-full items-center justify-center bg-[#0d040a] p-4">
        <DiceOfDesireExperience skipGate={skipGate} />
      </div>
    </Scaled>
  );
}

function SnakesAndLoversEmbed() {
  const skipGate = useEmbedVariant() === "embed";
  return (
    <Scaled scale={0.65}>
      <div className="h-full w-full overflow-auto bg-[#0d040a] p-4">
        <SnakesAndLoversExperience skipGate={skipGate} />
      </div>
    </Scaled>
  );
}

function LoveCouponsEmbed() {
  const skipGate = useEmbedVariant() === "embed";
  return (
    <Scaled scale={0.82}>
      <div className="flex h-full w-full items-center justify-center bg-[#0d040a] p-4">
        <CouponBookExperience skipGate={skipGate} />
      </div>
    </Scaled>
  );
}

function NaughtySpinsEmbed() {
  const skipGate = useEmbedVariant() === "embed";
  return (
    <Scaled scale={0.72}>
      <div className="flex h-full w-full items-start justify-center overflow-auto bg-[#0d040a] p-4">
        <NaughtySpinsExperience skipGate={skipGate} />
      </div>
    </Scaled>
  );
}

/**
 * Live experiences that render inline on their product page.
 *
 * - `embedded` types (scrapbook) replace the hero with the full experience.
 * - `inlineEmbed` types play inside the right-hand hero card.
 * - `public-demo` variant fills `/preview/[slug]` at natural size (publish look).
 *
 * Each experience is `next/dynamic` so only the active slug's chunk loads.
 */
const embeds: Record<string, ComponentType> = {
  scrapbook: ScrapbookExperience,
  "memory-pages": MemoryPagesEmbed,
  "our-places": OurPlacesEmbed,
  "relationship-calendar": RelationshipCalendarEmbed,
  "memory-jar": MemoryJarEmbed,
  constellation: ConstellationEmbed,
  "memory-lantern": MemoryLanternEmbed,
  "garden-letter": GardenLetterEmbed,
  countdown: CountdownEmbed,
  "time-capsule": TimeCapsuleEmbed,
  "twenty-four-reasons": ReasonsEmbed,
  "spotify-plaque": SpotifyPlaqueEmbed,
  "timeless-treasure": TimelessTreasureEmbed,
  ludo: LudoEmbed,
  "whack-a-mole": WhackAMoleEmbed,
  flames: FlamesEmbed,
  "love-calculator": LoveCalculatorEmbed,
  "folded-note": FoldedNoteEmbed,
  "this-or-that": ThisOrThatEmbed,
  "delulu-meter": DeluluMeterEmbed,
  proposal: ProposalEmbed,
  "date-ask": DateAskEmbed,
  "mirror-match": MirrorEmbed,
  "desire-deck": DesireDeckEmbed,
  "desire-matcher": DesireMatcherEmbed,
  "dice-of-desire": DiceOfDesireEmbed,
  "snakes-and-lovers": SnakesAndLoversEmbed,
  "love-coupons": LoveCouponsEmbed,
  "naughty-spins": NaughtySpinsEmbed,
};

export function EmbeddedExperience({
  slug,
  variant = "embed",
}: {
  slug: string;
  variant?: EmbedVariant;
}) {
  const Embed = embeds[slug];
  if (!Embed) return null;
  return (
    <EmbedVariantContext.Provider value={variant}>
      <div
        className={cn(
          "relative overflow-hidden",
          variant === "public-demo" ? "absolute inset-0" : "h-full w-full",
        )}
      >
        <Embed />
      </div>
    </EmbedVariantContext.Provider>
  );
}
