import {
  ArrowRight,
  Camera,
  Check,
  CheckCheck,
  Gift,
  ImagePlus,
} from "lucide-react";
import type { ReactNode } from "react";

import { FadeIn } from "@/components/animations/fade-in";
import { KyndlButton } from "@/components/landing/kyndl-button";
import { PageContainer } from "@/components/layout/page-container";
import { ExperienceCardMedia } from "@/components/shared/experience-card-media";
import { cn } from "@/lib/utils";

import { HomeDoodle } from "./home-doodle";

function CoverThumb({
  slug,
  picked = false,
  className,
}: {
  slug: string;
  picked?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "absolute rounded-xl bg-white p-1 shadow-[0_14px_28px_-14px_rgba(58,42,37,0.55)]",
        picked && "ring-2 ring-[#F2596F]",
        className,
      )}
    >
      <ExperienceCardMedia
        slug={slug}
        className="rounded-lg"
        imgClassName="object-cover"
      />
      {picked ? (
        <span className="absolute -top-2.5 -right-2.5 flex size-6 items-center justify-center rounded-full bg-gradient-to-br from-[#FF7A59] to-[#F2596F] text-white shadow-md">
          <Check className="size-3.5" strokeWidth={3} />
        </span>
      ) : null}
    </div>
  );
}

/** Covers used when the page has no visible catalog to draw from. */
const DEFAULT_COVERS = ["scrapbook", "memory-jar", "constellation"];

function ChooseVisual({ covers }: { covers: string[] }) {
  const [left, picked, right] = covers;
  return (
    <div className="relative h-28 w-60">
      {left ? (
        <CoverThumb slug={left} className="top-4 left-0 w-24 -rotate-[10deg]" />
      ) : null}
      {right ? (
        <CoverThumb
          slug={right}
          className="top-4 right-0 w-24 rotate-[10deg]"
        />
      ) : null}
      {picked ? (
        <CoverThumb
          slug={picked}
          picked
          className="top-0 left-1/2 z-10 w-28 -translate-x-1/2"
        />
      ) : null}
    </div>
  );
}

function EditVisual() {
  return (
    <div className="w-full max-w-[15rem] space-y-2.5 rounded-2xl bg-white p-3.5 shadow-[0_14px_28px_-16px_rgba(58,42,37,0.5)]">
      <div className="flex items-center gap-2 rounded-xl border border-[#F2DACE] px-3 py-2">
        <span className="text-xs text-[#92786C]">Their name</span>
        <span className="text-sm font-semibold text-[#3A2A25]">Aarav</span>
        <span className="h-4 w-0.5 rounded-full bg-[#F2596F] motion-safe:animate-pulse" />
      </div>
      <div className="flex gap-2">
        <span className="flex h-12 flex-1 items-center justify-center rounded-lg bg-gradient-to-br from-[#FFD9C2] to-[#F7A98F] text-white">
          <Camera className="size-4" />
        </span>
        <span className="flex h-12 flex-1 items-center justify-center rounded-lg bg-gradient-to-br from-[#F8E3B5] to-[#E9B96A] text-white">
          <Camera className="size-4" />
        </span>
        <span className="flex h-12 flex-1 items-center justify-center rounded-lg border border-dashed border-[#D9B9A6] text-[#C75B39]">
          <ImagePlus className="size-4" />
        </span>
      </div>
      <p className="font-hand text-xl leading-tight text-[#5B4138]">
        you make ordinary days feel big
      </p>
    </div>
  );
}

function SendVisual() {
  return (
    <div className="flex w-full max-w-[16rem] flex-col gap-2">
      <div className="ml-auto w-[13.5rem] rounded-2xl rounded-br-md bg-[#DCF7C5] p-2 shadow-sm">
        <div className="flex items-center gap-2.5 rounded-xl bg-white/85 p-2">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#FF7A59] to-[#F2596F] text-white">
            <Gift className="size-5" />
          </span>
          <div>
            <p className="text-[0.8rem] leading-tight font-semibold text-[#3A2A25]">
              Priya sent you a gift
            </p>
            <p className="text-[0.7rem] text-[#7A6258]">Tap to open</p>
          </div>
        </div>
        <p className="mt-1 flex items-center justify-end gap-1 text-[0.65rem] text-[#55704A]">
          9:41 pm
          <CheckCheck className="size-3.5 text-[#3B9EDB]" />
        </p>
      </div>
      <div className="mr-auto rounded-2xl rounded-bl-md bg-white px-3 py-2 text-sm text-[#3A2A25] shadow-sm">
        Wait. You made this?
      </div>
    </div>
  );
}

function buildSteps(covers: string[]): {
  title: string;
  description: string;
  wash: string;
  visual: ReactNode;
}[] {
  return [
    {
      title: "Choose",
      description:
        "Pick the gift that fits the moment: a scrapbook, a jar of notes, a night sky, a little game.",
      wash: "bg-[#FFF0E2]",
      visual: <ChooseVisual covers={covers} />,
    },
    {
      title: "Edit",
      description:
        "Add their name, your photos and your words. It's already designed, so you only fill it in.",
      wash: "bg-[#FDEAEE]",
      visual: <EditVisual />,
    },
    {
      title: "Send",
      description:
        "Share your private link on WhatsApp or anywhere. They tap it and it opens on their phone.",
      wash: "bg-[#EAF4E6]",
      visual: <SendVisual />,
    },
  ];
}

/** The three steps, each shown rather than described. */
export function HomeSteps({
  ctaHref,
  covers = DEFAULT_COVERS,
}: {
  ctaHref: string;
  /** Up to three gift slugs shown as cover thumbnails in step one. */
  covers?: string[];
}) {
  const steps = buildSteps(covers.length > 0 ? covers : DEFAULT_COVERS);
  return (
    <section
      id="how-it-works"
      aria-labelledby="steps-title"
      className="relative scroll-mt-20 py-16 md:py-24"
    >
      <HomeDoodle
        kind="spark"
        className="kyndl-drift absolute top-20 left-[8%] hidden w-7 text-[#F0A13D]/70 lg:block"
      />
      <HomeDoodle
        kind="heart"
        className="kyndl-drift absolute top-28 right-[9%] hidden w-7 rotate-12 text-[#F2596F]/55 lg:block"
      />

      <PageContainer size="xl" className="relative">
        <FadeIn className="text-center">
          <p className="font-hand text-2xl text-[#C75B39] md:text-3xl">
            Easier than picking a card
          </p>
          <h2
            id="steps-title"
            className="mt-1 font-display text-3xl tracking-tight text-[#3A2A25] md:text-5xl"
          >
            Choose. Edit. Send.
          </h2>
          <p className="mt-3 text-[#7A6258] md:text-lg">
            Three steps, a few minutes, no design skills.
          </p>
        </FadeIn>

        <ol className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-5 lg:gap-8">
          {steps.map((step, index) => (
            <li key={step.title} className="relative">
              <FadeIn delay={index * 0.1} className="h-full">
                <div className="kyndl-card-soft relative h-full rounded-[2rem] border border-[#F4DDD0] bg-white p-4 pb-7">
                  <span className="absolute -top-5 left-6 z-10 flex size-11 items-center justify-center rounded-full bg-gradient-to-br from-[#FF7A59] to-[#F2596F] font-display text-lg text-white shadow-[0_12px_24px_-10px_rgba(242,89,111,0.8)]">
                    {index + 1}
                  </span>
                  <div
                    aria-hidden
                    className={cn(
                      "flex h-48 items-center justify-center overflow-hidden rounded-3xl p-5",
                      step.wash,
                    )}
                  >
                    {step.visual}
                  </div>
                  <h3 className="mt-6 px-2 font-display text-2xl text-[#3A2A25]">
                    {step.title}
                  </h3>
                  <p className="mt-2 px-2 leading-relaxed text-[#7A6258]">
                    {step.description}
                  </p>
                </div>
              </FadeIn>
              {index < steps.length - 1 ? (
                <HomeDoodle
                  kind="loop"
                  className="absolute top-16 -right-7 z-20 hidden w-12 text-[#C75B39]/60 lg:block"
                />
              ) : null}
            </li>
          ))}
        </ol>

        <FadeIn className="mt-12 flex flex-col items-center gap-4 text-center">
          <KyndlButton size="lg" href={ctaHref} className="group">
            Choose a gift
            <ArrowRight
              className="ml-2 size-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden
            />
          </KyndlButton>
          <p className="max-w-md text-sm text-[#7A6258]">
            You&apos;ll need a free account to save what you make. You only pay
            when you&apos;re ready to send it.
          </p>
        </FadeIn>
      </PageContainer>
    </section>
  );
}
