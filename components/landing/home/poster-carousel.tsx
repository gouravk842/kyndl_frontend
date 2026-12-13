"use client";

import { useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { PageContainer } from "@/components/layout/page-container";
import { HOME_POSTERS, type HomePoster } from "@/constants/occasions";
import { cn } from "@/lib/utils";
import { track } from "@/services/analytics/analytics.service";

import { MOMENTS_SECTION_ID, useHomeOccasion } from "./home-occasion-context";

/** Time each poster stays up before the carousel moves on by itself. */
const AUTO_MS = 6000;

const BUTTON_TONE: Record<HomePoster["button"], string> = {
  brand:
    "bg-gradient-to-r from-[#FF7A59] to-[#F2596F] text-white kyndl-glow-warm focus-visible:ring-[#F2596F]/60",
  ink: "bg-[#3A2A25] text-white shadow-[0_18px_40px_-18px_rgba(58,42,37,0.75)] focus-visible:ring-[#3A2A25]/50",
  light:
    "bg-white text-[#2A2350] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.6)] focus-visible:ring-white/70",
};

/**
 * Hero poster carousel. Each poster is real text over text-free artwork, so
 * copy stays sharp, editable, and readable by search engines.
 *
 * Native scroll-snap does the sliding (free swipe on phones); the component
 * only adds auto-advance, arrows, and dots on top. It stops advancing on its
 * own the moment the visitor touches it.
 */
export function PosterCarousel({
  posters = HOME_POSTERS,
  browseHref,
}: {
  posters?: HomePoster[];
  /**
   * Where poster buttons go when the moment picker isn't on the page (the
   * experiences catalog is switched off). Omit to scroll to the picker.
   */
  browseHref?: string;
}) {
  const reduceMotion = useReducedMotion();
  const { jumpToMoments } = useHomeOccasion();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stopped, setStopped] = useState(false);

  const count = posters.length;
  const dark = posters[active]?.tone === "dark";

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (el.clientWidth === 0) return;
      setActive(
        Math.min(count - 1, Math.round(el.scrollLeft / el.clientWidth)),
      );
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [count]);

  const goTo = (index: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    const next = (index + count) % count;
    el.scrollTo({
      left: next * el.clientWidth,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  useEffect(() => {
    if (reduceMotion || stopped || paused || count < 2) return;
    const id = window.setInterval(() => {
      const el = scrollerRef.current;
      if (!el || document.hidden) return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      el.scrollTo({
        left: ((active + 1) % count) * el.clientWidth,
        behavior: "smooth",
      });
    }, AUTO_MS);
    return () => window.clearInterval(id);
  }, [active, count, paused, reduceMotion, stopped]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Gifts for every moment"
      className="pt-2 sm:pt-4"
    >
      <PageContainer size="xl">
        <div
          className="relative overflow-hidden rounded-[1.75rem] shadow-[0_40px_80px_-48px_rgba(58,42,37,0.6)] ring-1 ring-[#3A2A25]/5 sm:rounded-[2.25rem]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setPaused(false);
            }
          }}
          onPointerDown={() => setStopped(true)}
        >
          <div
            ref={scrollerRef}
            className="scrollbar-hide flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
          >
            {posters.map((poster, index) => (
              <PosterSlide
                key={poster.id}
                poster={poster}
                index={index}
                count={count}
                isActive={index === active}
                browseHref={browseHref}
                onBrowse={() => {
                  track({
                    name: "home.poster_clicked",
                    properties: { poster: poster.id },
                  });
                  if (!browseHref) jumpToMoments(poster.occasion);
                }}
              />
            ))}
          </div>

          {count > 1 ? (
            <>
              <div className="absolute inset-x-0 bottom-5 flex justify-center gap-1 md:inset-x-auto md:bottom-6 md:left-12 md:justify-start lg:left-16">
                {posters.map((poster, index) => (
                  <button
                    key={poster.id}
                    type="button"
                    aria-label={`Show poster ${index + 1}: ${poster.eyebrow}`}
                    aria-current={index === active ? "true" : undefined}
                    onClick={() => goTo(index)}
                    className="flex h-6 items-center px-0.5"
                  >
                    <span
                      className={cn(
                        "block h-1.5 rounded-full transition-all duration-300",
                        index === active ? "w-7" : "w-1.5",
                        dark
                          ? index === active
                            ? "bg-white"
                            : "bg-white/35"
                          : index === active
                            ? "bg-[#3A2A25]"
                            : "bg-[#3A2A25]/25",
                      )}
                    />
                  </button>
                ))}
              </div>

              <div className="absolute right-5 bottom-5 hidden gap-2 md:flex">
                <button
                  type="button"
                  aria-label="Previous poster"
                  onClick={() => goTo(active - 1)}
                  className="flex size-10 items-center justify-center rounded-full border border-white/60 bg-white/80 text-[#3A2A25] backdrop-blur-sm transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-[#F2596F]/50 focus-visible:outline-none"
                >
                  <ChevronLeft className="size-5" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="Next poster"
                  onClick={() => goTo(active + 1)}
                  className="flex size-10 items-center justify-center rounded-full border border-white/60 bg-white/80 text-[#3A2A25] backdrop-blur-sm transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-[#F2596F]/50 focus-visible:outline-none"
                >
                  <ChevronRight className="size-5" aria-hidden />
                </button>
              </div>
            </>
          ) : null}
        </div>
      </PageContainer>
    </section>
  );
}

function PosterSlide({
  poster,
  index,
  count,
  isActive,
  browseHref,
  onBrowse,
}: {
  poster: HomePoster;
  index: number;
  count: number;
  isActive: boolean;
  browseHref?: string;
  onBrowse: () => void;
}) {
  const dark = poster.tone === "dark";
  // Only the first poster owns the page's <h1>.
  const Heading = index === 0 ? "h1" : "h2";

  const buttonClass = cn(
    "group inline-flex h-12 items-center justify-center rounded-full px-7 text-base font-medium transition-transform duration-300 hover:-translate-y-0.5",
    "focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent focus-visible:outline-none",
    BUTTON_TONE[poster.button],
  );
  const buttonBody = (
    <>
      {poster.cta}
      <ArrowRight
        className="ml-2 size-4 transition-transform duration-300 group-hover:translate-x-1"
        aria-hidden
      />
    </>
  );

  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${count}: ${poster.eyebrow}`}
      inert={!isActive}
      className="relative w-full shrink-0 snap-center"
      style={{ backgroundColor: poster.bg }}
    >
      <div className="relative flex flex-col md:block md:aspect-[8/5] lg:aspect-[2.1/1]">
        {/* Artwork: top block on phones, full-bleed backdrop from md up. */}
        <div className="relative aspect-[6/5] w-full md:absolute md:inset-0 md:aspect-auto">
          <Image
            src={poster.image}
            alt=""
            fill
            priority={index === 0}
            sizes="(max-width: 767px) 150vw, (max-width: 1279px) 100vw, 1216px"
            className="object-cover object-[94%_50%] md:object-center"
            draggable={false}
          />
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-20 md:hidden"
            style={{
              background: `linear-gradient(to top, ${poster.bg}, transparent)`,
            }}
          />
        </div>

        <div className="relative px-6 pt-2 pb-16 sm:px-8 md:flex md:h-full md:w-[56%] md:flex-col md:justify-center md:px-0 md:pt-0 md:pb-10 md:pl-12 lg:w-[52%] lg:pl-16">
          <p
            className={cn(
              "inline-flex w-fit items-center rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide backdrop-blur-sm",
              dark ? "bg-white/15 text-white" : "bg-white/75 text-[#3A2A25]",
            )}
          >
            {poster.eyebrow}
          </p>

          <Heading
            className={cn(
              "mt-4 font-display text-[2.1rem] leading-[1.05] tracking-tight sm:text-5xl md:text-[2.25rem] lg:text-[2.75rem] xl:text-[3.5rem]",
              dark ? "text-white" : "text-[#3A2A25]",
            )}
          >
            <span className="block text-balance">{poster.title}</span>{" "}
            <span
              className="block font-hand text-[1.3em] leading-[0.95] tracking-normal"
              style={{ color: poster.accent }}
            >
              {poster.titleAccent}
            </span>
          </Heading>

          <p
            className={cn(
              "mt-4 max-w-md text-base leading-relaxed md:max-w-[17.5rem] md:text-[0.95rem] lg:max-w-md lg:text-base",
              dark ? "text-[#DAD4F5]" : "text-[#5B4138]",
            )}
          >
            {poster.body}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            {browseHref ? (
              <Link
                href={browseHref}
                className={buttonClass}
                onClick={onBrowse}
              >
                {buttonBody}
              </Link>
            ) : (
              <a
                href={`#${MOMENTS_SECTION_ID}`}
                className={buttonClass}
                onClick={(event) => {
                  event.preventDefault();
                  onBrowse();
                }}
              >
                {buttonBody}
              </a>
            )}
            {index === 0 ? (
              <a
                href="#how-it-works"
                className="text-sm font-medium text-[#5B4138] underline decoration-[#C75B39]/50 underline-offset-4 transition-colors hover:text-[#3A2A25]"
              >
                See how it works
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
