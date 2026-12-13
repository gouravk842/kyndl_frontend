import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { FadeIn } from "@/components/animations/fade-in";
import { PageContainer } from "@/components/layout/page-container";

import { HomeDoodle } from "./home-doodle";

/** The closing poster: one more nudge, same single action. */
export function HomeClosing({ ctaHref }: { ctaHref: string }) {
  return (
    <section aria-labelledby="closing-title" className="pb-16 md:pb-24">
      <PageContainer size="xl">
        <FadeIn>
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#FF7A59] via-[#F7676A] to-[#E84A70] px-6 py-16 text-center text-white shadow-[0_40px_80px_-40px_rgba(242,89,111,0.8)] md:rounded-[2.5rem] md:py-24">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-24 -left-20 size-72 rounded-full bg-white/15 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -bottom-28 size-80 rounded-full bg-[#FFD27A]/25 blur-3xl"
            />
            <HomeDoodle
              kind="heart"
              className="kyndl-drift absolute top-8 left-[8%] w-9 -rotate-12 text-white/45 md:top-12 md:w-12"
            />
            <HomeDoodle
              kind="star"
              className="kyndl-drift absolute top-10 right-[9%] w-8 rotate-12 text-white/45 md:w-11"
            />
            <HomeDoodle
              kind="spark"
              className="absolute bottom-10 left-[14%] hidden w-9 text-white/35 md:block"
            />
            <HomeDoodle
              kind="squiggle"
              className="absolute right-[10%] bottom-12 hidden w-20 text-white/35 md:block"
            />

            <div className="relative">
              <h2
                id="closing-title"
                className="font-display text-3xl leading-[1.1] tracking-tight md:text-5xl"
              >
                Someone just crossed your mind.
                <span className="mt-1 block font-hand text-[1.45em] leading-none font-normal text-[#FFF1C9]">
                  Send them something.
                </span>
              </h2>
              <Link
                href={ctaHref}
                className="group mt-9 inline-flex h-14 items-center justify-center rounded-full bg-white px-9 text-base font-medium text-[#C2412D] shadow-[0_18px_40px_-16px_rgba(58,42,37,0.6)] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-white/50 focus-visible:outline-none"
              >
                Choose a gift
                <ArrowRight
                  className="ml-2 size-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden
                />
              </Link>
              <p className="mt-5 text-sm text-white/85">
                Free to make. Pay only when you send.
              </p>
            </div>
          </div>
        </FadeIn>
      </PageContainer>
    </section>
  );
}
