"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";

import type {
  GardenLetterConfig,
  LetterPage,
  PaperLookStyle,
} from "@/features/garden-letter/config";
import { cn } from "@/lib/utils";

const FIBER =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";

/** Closed scroll that unrolls into the letter, rods staying on the page. */
export function LetterScroll({
  config,
  look,
  open,
  onOpen,
  page,
  pageKey,
  showSignoff,
  veil,
  className,
}: {
  config: GardenLetterConfig;
  look: PaperLookStyle;
  open: boolean;
  onOpen: () => void;
  page: LetterPage;
  pageKey: string;
  showSignoff: boolean;
  /** Let the night garden show through the parchment. */
  veil?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("relative w-full max-w-[34rem]", className)}>
      <div
        className="pointer-events-none absolute -bottom-7 left-1/2 h-5 w-[70%] -translate-x-1/2 rounded-full bg-black/30 blur-md"
        aria-hidden
      />

      <motion.div
        role={open ? undefined : "button"}
        tabIndex={open ? undefined : 0}
        aria-label={open ? undefined : config.sealCue.trim() || "come closer"}
        onClick={() => {
          if (!open) onOpen();
        }}
        onKeyDown={(event) => {
          if (open) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onOpen();
          }
        }}
        className={cn(
          "relative",
          !open &&
            "cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-white/80",
        )}
        animate={open ? { y: 0 } : { y: [0, -8, 0] }}
        transition={
          open
            ? { duration: 0.45 }
            : { duration: 5.5, repeat: Infinity, ease: "easeInOut" }
        }
        whileTap={open ? undefined : { scale: 0.985 }}
      >
        <Roller />
        <motion.div
          className="relative z-10 -my-2.5 mx-4 overflow-hidden sm:mx-6"
          initial={false}
          animate={{ height: open ? "auto" : 86 }}
          transition={
            open
              ? { type: "spring", stiffness: 48, damping: 16, mass: 0.9 }
              : { duration: 0.35 }
          }
          style={{
            backgroundColor: veil ? hexAlpha(look.paper, 0.72) : look.paper,
            backgroundImage: `
              radial-gradient(ellipse 90% 40% at 50% 0%, rgba(255,255,255,0.28), transparent 70%),
              radial-gradient(ellipse 80% 50% at 50% 100%, rgba(80,40,20,0.08), transparent 60%),
              ${FIBER}
            `,
            boxShadow: "inset 0 0 28px rgba(80, 48, 20, 0.06)",
            color: look.ink,
            backdropFilter: veil ? "blur(5px)" : undefined,
          }}
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-3"
            style={{
              background: `linear-gradient(180deg, rgba(60,30,10,0.16), transparent)`,
            }}
          />
          <div
            className={cn(
              open && "max-h-[min(36rem,calc(100dvh-8rem))] overflow-y-auto",
            )}
          >
            {open ? (
              <LetterSheet
                config={config}
                look={look}
                page={page}
                pageKey={pageKey}
                showSignoff={showSignoff}
              />
            ) : (
              <div
                className="h-[5.4rem]"
                style={{
                  background: `linear-gradient(180deg, rgba(70,40,16,0.16), rgba(255,255,255,0.28) 42%, rgba(255,252,246,0.05) 50%, rgba(70,40,16,0.2))`,
                }}
              />
            )}
          </div>
        </motion.div>
        <Roller />

        <AnimatePresence>
          {!open && (
            <motion.div
              key="seal"
              className="pointer-events-none absolute inset-0 z-30"
              exit={{ opacity: 0, scale: 1.06, filter: "blur(2px)" }}
              transition={{ duration: 0.25 }}
            >
              <div
                className="absolute top-1/2 left-1/2 h-8 w-[42%] -translate-x-1/2 -translate-y-1/2"
                style={{
                  background: `linear-gradient(180deg, rgba(255,255,255,0.42), transparent 42%, rgba(0,0,0,0.16)), ${look.accent}`,
                  boxShadow: "0 8px 14px rgba(60, 20, 16, 0.22)",
                }}
              />
              <span
                className="absolute top-[62%] left-[46%] h-11 w-3.5 origin-top -rotate-6"
                style={{
                  background: `linear-gradient(90deg, rgba(0,0,0,0.2), ${look.accent} 40%, ${look.accent})`,
                  clipPath: "polygon(0 0, 100% 0, 100% 72%, 50% 100%, 0 72%)",
                }}
              />
              <span
                className="absolute top-[60%] left-[52%] h-9 w-3.5 origin-top rotate-8"
                style={{
                  background: `linear-gradient(90deg, ${look.accent}, ${look.accent} 60%, rgba(0,0,0,0.22))`,
                  clipPath: "polygon(0 0, 100% 0, 100% 72%, 50% 100%, 0 72%)",
                }}
              />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <WaxSeal accent={look.accent} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function hexAlpha(hex: string, alpha: number) {
  const raw = hex.replace("#", "");
  const n = Number.parseInt(
    raw.length === 3 ? raw.replace(/./g, "$&$&") : raw,
    16,
  );
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function LetterSheet({
  config,
  look,
  page,
  pageKey,
  showSignoff,
}: {
  config: GardenLetterConfig;
  look: PaperLookStyle;
  page: LetterPage;
  pageKey: string;
  showSignoff: boolean;
}) {
  const recipient = config.recipientName.trim();
  const sender = config.senderName.trim();
  const title = page.title.trim() || "Come closer";
  const body = page.body.trim() || "…";
  const paragraphs = body.split(/\n+/).filter(Boolean);

  return (
    <article className="relative px-6 py-8 sm:px-10 sm:py-10">
      <PressedLily color={look.accent} />
      <Sprig className="top-3 left-3" color={look.accent} />
      <Sprig className="top-3 right-3 -scale-x-100" color={look.accent} />
      <Sprig className="bottom-3 left-3 -scale-y-100" color={look.mute} />
      <Sprig
        className="right-3 bottom-3 -scale-x-100 -scale-y-100"
        color={look.mute}
      />

      <div
        className="pointer-events-none absolute inset-3 border opacity-25 sm:inset-4"
        style={{ borderColor: look.accent }}
      />
      <div
        className="pointer-events-none absolute inset-5 border opacity-15 sm:inset-6"
        style={{ borderColor: look.accent }}
      />

      <div className="relative">
        <p
          className="text-center font-serif text-sm italic tracking-wide"
          style={{ color: look.mute }}
        >
          {recipient ? `For ${recipient}` : "A letter"}
        </p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={pageKey}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="min-h-[12rem]"
          >
            <h1 className="mx-auto mt-3 max-w-[16ch] text-center font-serif text-[1.85rem] leading-[1.15] italic sm:text-4xl">
              {title}
            </h1>
            <Flourish color={look.accent} />

            <div className="mt-6 space-y-4">
              {paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className="font-serif text-[1.125rem] leading-[1.75] sm:text-[1.25rem]"
                >
                  {index === 0 ? (
                    <DropCap paragraph={paragraph} accent={look.accent} />
                  ) : (
                    paragraph
                  )}
                </p>
              ))}
            </div>

            {showSignoff && config.signoff.trim() && (
              <p
                className="mt-8 text-right font-cursive text-3xl leading-none"
                style={{ color: look.accent }}
              >
                {config.signoff.trim()}
                {sender ? `, ${sender}` : ""}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </article>
  );
}

function DropCap({ paragraph, accent }: { paragraph: string; accent: string }) {
  const first = paragraph[0] ?? "";
  const rest = paragraph.slice(1);
  if (paragraph.length < 24) return paragraph;
  return (
    <>
      <span
        className="float-left mt-1 mr-2 font-serif text-[3.4rem] leading-[0.72]"
        style={{ color: accent }}
      >
        {first}
      </span>
      {rest}
    </>
  );
}

function Roller() {
  return (
    <div className="relative z-20 h-7 w-full" aria-hidden>
      <div
        className="absolute inset-x-6 top-1/2 h-3.5 -translate-y-1/2 rounded-full"
        style={{
          background:
            "linear-gradient(180deg, #f6e2bc 0%, #e4b86a 24%, #a56d2e 58%, #6b3f14 84%, #3c250d 100%)",
          boxShadow:
            "0 7px 12px rgba(40, 18, 6, 0.32), inset 0 1px 0 rgba(255,255,255,0.55)",
        }}
      />
      <span
        className="absolute top-1/2 left-0 size-7 -translate-y-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 35% 32%, #f3ddb0, #c48a3a 42%, #5c3510 78%)",
          boxShadow:
            "0 4px 8px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.45)",
        }}
      />
      <span
        className="absolute top-1/2 right-0 size-7 -translate-y-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 35% 32%, #f3ddb0, #c48a3a 42%, #5c3510 78%)",
          boxShadow:
            "0 4px 8px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.45)",
        }}
      />
    </div>
  );
}

function WaxSeal({ accent }: { accent: string }) {
  return (
    <div className="relative grid size-[4.6rem] place-items-center">
      <div
        className="absolute inset-0"
        style={{
          borderRadius: "58% 42% 55% 45% / 46% 56% 44% 54%",
          background: `radial-gradient(circle at 34% 30%, #ffb1a4, ${accent} 46%, #6e1520 100%)`,
          boxShadow:
            "0 10px 18px rgba(70, 12, 20, 0.38), inset 0 2px 3px rgba(255,255,255,0.4), inset 0 -8px 12px rgba(0,0,0,0.28)",
        }}
      />
      <div
        className="absolute inset-[7px]"
        style={{
          borderRadius: "58% 42% 55% 45% / 48% 54% 46% 52%",
          border: "1px dashed rgba(255,246,236,0.45)",
        }}
      />
      <LilyGlyph className="relative size-7" color="#fff6ee" />
    </div>
  );
}

function Flourish({ color }: { color: string }) {
  return (
    <div
      className="mx-auto mt-5 flex w-40 items-center gap-2"
      style={{ color }}
      aria-hidden
    >
      <span className="h-px flex-1 bg-current opacity-40" />
      <LilyGlyph className="size-3.5" color={color} />
      <span className="h-px flex-1 bg-current opacity-40" />
    </div>
  );
}

function PressedLily({ color }: { color: string }) {
  return (
    <LilyGlyph
      color={color}
      className="pointer-events-none absolute top-[44%] left-1/2 w-40 -translate-x-1/2 -translate-y-1/2 opacity-[0.09]"
    />
  );
}

function Sprig({ className, color }: { className?: string; color: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn(
        "pointer-events-none absolute size-12 opacity-50",
        className,
      )}
      aria-hidden
    >
      <path
        d="M10 56 C22 40, 24 28, 36 14"
        fill="none"
        stroke={color}
        strokeWidth="1.2"
      />
      <ellipse
        cx="38"
        cy="16"
        rx="8"
        ry="3.4"
        fill={color}
        transform="rotate(-28 38 16)"
        opacity="0.85"
      />
      <ellipse
        cx="24"
        cy="36"
        rx="8"
        ry="3.2"
        fill={color}
        transform="rotate(-55 24 36)"
        opacity="0.7"
      />
      <ellipse
        cx="18"
        cy="48"
        rx="6"
        ry="2.6"
        fill={color}
        transform="rotate(30 18 48)"
        opacity="0.55"
      />
    </svg>
  );
}

export function LilyGlyph({
  className,
  color,
}: {
  className?: string;
  color: string;
}) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path
        fill={color}
        d="M16 28c0-3.4.1-6.2.1-8.6 0 0-5.8 1.1-8.2-1.6 2.6.6 5.6 2.6 8.1 5.4 2.5-2.8 5.5-4.8 8.1-5.4-2.4 2.7-8.2 1.6-8.2 1.6.1 2.4.1 5.2.1 8.6Z"
      />
      <path
        fill={color}
        d="M16.1 18.2c-.2-4.6-2.6-8.2-4.2-9.6 1.8 2.4 2.8 5.6 3.2 8.2.6-3.2 2.6-6.4 4.8-8.4-1.2 3.2-2.8 6.4-3.8 9.8Z"
      />
      <circle cx="16" cy="17.4" r="1.15" fill={color} />
    </svg>
  );
}

export function SkyCaption({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("pointer-events-none text-center", className)}>
      {children}
    </div>
  );
}
