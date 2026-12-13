"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Cake,
  CalendarHeart,
  Heart,
  HeartHandshake,
  type LucideIcon,
  MoonStar,
  Smile,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { KyndlButton } from "@/components/landing/kyndl-button";
import { PageContainer } from "@/components/layout/page-container";
import { ExperienceCardMedia } from "@/components/shared/experience-card-media";
import { ExperiencePrice } from "@/components/shared/experience-price";
import {
  OCCASION_GIFT_LIMIT,
  type OccasionGift,
  type OccasionIcon,
  OCCASIONS,
} from "@/constants/occasions";
import { ROUTES } from "@/constants/routes";
import type { ExperiencePrice as Price } from "@/lib/experience-catalog";
import { experienceHref } from "@/lib/experiences";
import { cn } from "@/lib/utils";
import { track } from "@/services/analytics/analytics.service";

import { HomeDoodle } from "./home-doodle";
import { MOMENTS_SECTION_ID, useHomeOccasion } from "./home-occasion-context";

/** The slice of a catalog entry the homepage needs — keeps the RSC payload small. */
export type HomeGift = {
  slug: string;
  name: string;
  price: Price | null;
  /** Has cover art in the registry. Gifts without it are listed last. */
  hasCover: boolean;
};

const ICONS: Record<OccasionIcon, LucideIcon> = {
  cake: Cake,
  "calendar-heart": CalendarHeart,
  heart: Heart,
  moon: MoonStar,
  "make-up": HeartHandshake,
  smile: Smile,
  sparkles: Sparkles,
};

/**
 * "What's the moment?" — the visitor picks an occasion and sees the few gifts
 * that fit it. Only gifts the backend currently shows are listed; a moment with
 * none left is dropped.
 */
export function OccasionPicker({
  gifts,
  showGiftFinder,
}: {
  /** Visible, live, non-adult catalog entries. */
  gifts: HomeGift[];
  /** Link to the 3-question gift finder under the cards. */
  showGiftFinder: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const { occasion, select } = useHomeOccasion();

  const bySlug = useMemo(
    () => new Map(gifts.map((gift) => [gift.slug, gift])),
    [gifts],
  );
  const occasions = useMemo(
    () =>
      OCCASIONS.map((item) => ({
        ...item,
        gifts: item.gifts
          .filter((gift) => bySlug.has(gift.slug))
          .sort(
            (a, b) =>
              Number(bySlug.get(b.slug)?.hasCover) -
              Number(bySlug.get(a.slug)?.hasCover),
          )
          .slice(0, OCCASION_GIFT_LIMIT),
      })).filter((item) => item.gifts.length > 0),
    [bySlug],
  );

  const current =
    occasions.find((item) => item.id === occasion) ?? occasions[0];
  if (!current) return null;

  return (
    <section
      id={MOMENTS_SECTION_ID}
      aria-labelledby="moments-title"
      className="relative scroll-mt-16 overflow-hidden pt-12 pb-16 md:pt-16 md:pb-24"
    >
      <HomeDoodle
        kind="heart"
        className="kyndl-drift absolute top-16 left-[6%] hidden w-8 -rotate-12 text-[#F2596F]/60 lg:block"
      />
      <HomeDoodle
        kind="star"
        className="kyndl-drift absolute top-24 right-[7%] hidden w-7 rotate-12 text-[#F0A13D]/70 lg:block"
      />
      <HomeDoodle
        kind="squiggle"
        className="absolute top-44 right-[4%] hidden w-16 text-[#C75B39]/35 xl:block"
      />

      <PageContainer size="xl" className="relative">
        <div className="text-center">
          <h2
            id="moments-title"
            className="font-display text-3xl tracking-tight text-[#3A2A25] md:text-5xl"
          >
            What&apos;s the moment?
          </h2>
          <p className="mt-3 text-[#7A6258] md:text-lg">
            Pick one. We&apos;ll show you the gifts that fit.
          </p>
        </div>

        <div
          role="group"
          aria-label="Moments"
          className="scrollbar-hide -mx-4 mt-8 flex snap-x gap-3 overflow-x-auto px-4 py-3 sm:-mx-6 sm:px-6 md:mx-0 md:flex-wrap md:justify-center md:overflow-visible md:px-0 lg:gap-5"
        >
          {occasions.map((item) => {
            const Icon = ICONS[item.icon];
            const selected = item.id === current.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => select(item.id, "tile")}
                className="group flex w-[4.75rem] shrink-0 snap-start flex-col items-center gap-2.5 focus-visible:outline-none md:w-[5.5rem] lg:w-24"
              >
                <span
                  className={cn(
                    "flex size-16 items-center justify-center rounded-full ring-offset-[#FFF7F1] transition-all duration-300 group-focus-visible:ring-[3px] group-focus-visible:ring-[#F2596F] group-focus-visible:ring-offset-4 md:size-20",
                    selected
                      ? "scale-105 shadow-[0_16px_30px_-16px_rgba(58,42,37,0.6)] ring-[3px] ring-[#F2596F] ring-offset-4"
                      : "ring-1 ring-[#3A2A25]/10 group-hover:-translate-y-1",
                  )}
                  style={{ background: item.tint }}
                >
                  <Icon
                    className="size-7 md:size-8"
                    style={{ color: item.ink }}
                    aria-hidden
                  />
                </span>
                <span
                  className={cn(
                    "text-center text-xs leading-tight md:text-sm",
                    selected
                      ? "font-semibold text-[#3A2A25]"
                      : "text-[#7A6258] group-hover:text-[#3A2A25]",
                  )}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 md:mt-9" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="text-center font-hand text-[1.7rem] leading-tight text-balance text-[#C75B39] md:text-4xl">
                {current.prompt}
              </p>
              <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                {current.gifts.map((gift) => {
                  const entry = bySlug.get(gift.slug);
                  if (!entry) return null;
                  return (
                    <GiftCard
                      key={gift.slug}
                      gift={gift}
                      entry={entry}
                      occasion={current.id}
                    />
                  );
                })}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-10 flex flex-col items-center gap-4">
          <KyndlButton
            variant="secondary"
            size="lg"
            href={ROUTES.experiences}
            className="group"
          >
            See all gifts
            <ArrowRight
              className="ml-2 size-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden
            />
          </KyndlButton>
          {showGiftFinder ? (
            <p className="text-sm text-[#7A6258]">
              Not sure what fits?{" "}
              <Link
                href={ROUTES.recommend}
                className="font-medium text-[#C75B39] underline-offset-4 hover:underline"
              >
                Answer three quick questions.
              </Link>
            </p>
          ) : null}
        </div>
      </PageContainer>
    </section>
  );
}

function GiftCard({
  gift,
  entry,
  occasion,
}: {
  gift: OccasionGift;
  entry: HomeGift;
  occasion: string;
}) {
  return (
    <li>
      <Link
        href={experienceHref(gift.slug)}
        prefetch={false}
        onClick={() =>
          track({
            name: "home.gift_clicked",
            properties: { slug: gift.slug, occasion },
          })
        }
        className="kyndl-card-soft group flex h-full flex-col overflow-hidden rounded-3xl border border-[#F4DDD0] bg-white p-2.5 transition-all duration-500 hover:-translate-y-1 hover:border-[#FF7A59]/45 hover:shadow-[0_28px_64px_-26px_rgba(242,89,111,0.45)] focus-visible:ring-2 focus-visible:ring-[#F2596F]/50 focus-visible:outline-none sm:p-3"
      >
        <ExperienceCardMedia
          slug={gift.slug}
          className="rounded-2xl"
          imgClassName="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="flex flex-1 flex-col px-1.5 pt-3 pb-1.5 sm:px-2">
          <h3 className="font-display text-base leading-snug text-[#3A2A25] sm:text-lg">
            {entry.name}
          </h3>
          <p className="mt-1.5 text-[0.8rem] leading-relaxed text-[#7A6258] sm:text-sm">
            {gift.line}
          </p>
          <div className="mt-auto flex flex-col items-start gap-1.5 pt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
            <span className="inline-flex items-center gap-1 text-sm font-medium text-[#C75B39]">
              See it live
              <ArrowUpRight
                className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden
              />
            </span>
            <ExperiencePrice price={entry.price} variant="tag" />
          </div>
        </div>
      </Link>
    </li>
  );
}
