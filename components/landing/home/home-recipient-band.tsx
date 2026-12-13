import {
  Heart,
  Lock,
  type LucideIcon,
  MessageCircleHeart,
  PenLine,
  Star,
  Zap,
} from "lucide-react";
import Image from "next/image";

import { FadeIn } from "@/components/animations/fade-in";
import { PageContainer } from "@/components/layout/page-container";

const REASONS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: PenLine,
    title: "Made by you",
    body: "Your photos, your words and their name on it. Nobody else gets this one.",
  },
  {
    icon: Zap,
    title: "There in seconds",
    body: "Across the city or across the world. No courier, no waiting.",
  },
  {
    icon: Lock,
    title: "Just between you",
    body: "Every gift has its own private link. Only people who have it can open it.",
  },
  {
    icon: MessageCircleHeart,
    title: "They can answer back",
    body: "Some gifts send their yes, their reply or their reaction straight to you.",
  },
];

/** Deterministic star field — no randomness, so server and client match. */
const STARS = Array.from({ length: 18 }, (_, index) => ({
  id: index,
  left: `${(index * 53 + 7) % 97}%`,
  top: `${(index * 37 + 11) % 91}%`,
  size: 2 + (index % 3),
}));

/** The recipient's phone: a message arrives, the gift opens, they reply. */
function RecipientPhone() {
  return (
    <div className="relative mx-auto w-[17.5rem]" aria-hidden>
      <div
        className="absolute -inset-10 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(255,122,89,0.45) 0%, rgba(242,89,111,0.22) 45%, transparent 70%)",
        }}
      />
      <div className="relative rounded-[2.75rem] border-[7px] border-[#3A2A25] bg-[#FFF7F1] p-3 pb-5 shadow-[0_50px_100px_-40px_rgba(0,0,0,0.9)] ring-1 ring-white/15">
        <div className="mx-auto h-5 w-24 rounded-full bg-[#3A2A25]" />

        <div className="mt-3 flex items-center gap-2.5 border-b border-[#F2DACE] pb-3">
          <span className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-[#FF7A59] to-[#F2596F] text-sm font-semibold text-white">
            P
          </span>
          <div>
            <p className="text-sm leading-tight font-semibold text-[#3A2A25]">
              Priya
            </p>
            <p className="text-[0.7rem] text-[#2FB672]">online</p>
          </div>
        </div>

        <div className="mt-3 w-fit rounded-2xl rounded-bl-md bg-white px-3 py-2 text-[0.8rem] text-[#3A2A25] shadow-sm">
          I made you something. Open it.
        </div>

        <div className="mt-2.5 overflow-hidden rounded-2xl bg-white shadow-[0_16px_30px_-18px_rgba(58,42,37,0.55)]">
          <div className="relative aspect-[4/3]">
            <Image
              src="/images/home/poster-main.webp"
              alt=""
              fill
              sizes="400px"
              className="object-cover object-[92%_50%]"
            />
          </div>
          <div className="p-3">
            <p className="text-[0.7rem] text-[#92786C]">A gift from Priya</p>
            <p className="font-hand text-2xl leading-tight text-[#3A2A25]">
              Happy birthday, Maa
            </p>
            <span className="relative mt-2.5 flex h-9 items-center justify-center rounded-full bg-gradient-to-r from-[#FF7A59] to-[#F2596F] text-[0.8rem] font-medium text-white">
              <span className="absolute inset-0 rounded-full bg-[#F2596F]/50 motion-safe:animate-ping" />
              <span className="relative">Tap to open</span>
            </span>
          </div>
        </div>

        <div className="mt-2.5 ml-auto w-fit rounded-2xl rounded-br-md bg-[#DCF7C5] px-3 py-2 text-[0.8rem] text-[#3A2A25] shadow-sm">
          I&apos;m not crying, you are.
        </div>
      </div>

      <span className="kyndl-drift absolute -top-5 -right-5 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF7A59] to-[#F2596F] shadow-[0_18px_36px_-14px_rgba(242,89,111,0.9)] [--r:10deg]">
        <Heart className="size-6 fill-white text-white" />
      </span>
      <span className="kyndl-drift absolute bottom-16 -left-7 flex size-12 items-center justify-center rounded-2xl bg-[#F9D98A] shadow-[0_18px_36px_-14px_rgba(249,217,138,0.7)] [--r:-10deg]">
        <Star className="size-5 fill-[#9A4A12] text-[#9A4A12]" />
      </span>
    </div>
  );
}

/** The one dark band on the page: what the other person actually receives. */
export function HomeRecipientBand() {
  return (
    <section
      aria-labelledby="recipient-title"
      className="relative overflow-hidden bg-[#1F1210] py-20 text-[#FFF7F1] md:py-28"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 50% 60% at 12% 20%, rgba(177,18,38,0.35) 0%, transparent 70%), radial-gradient(ellipse 45% 55% at 92% 85%, rgba(255,122,89,0.2) 0%, transparent 70%)",
        }}
      />
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {STARS.map((star) => (
          <span
            key={star.id}
            className="absolute rounded-full bg-[#F9D98A]/50"
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
            }}
          />
        ))}
      </div>

      <PageContainer
        size="xl"
        className="relative grid items-center gap-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20"
      >
        <FadeIn>
          <RecipientPhone />
        </FadeIn>

        <FadeIn delay={0.1}>
          <p className="font-hand text-2xl text-[#FFB59A] md:text-3xl">
            What they get
          </p>
          <h2
            id="recipient-title"
            className="mt-2 max-w-xl font-display text-3xl leading-[1.1] tracking-tight md:text-5xl"
          >
            It arrives like a message.{" "}
            <span className="block text-[#FFB59A]">
              It opens like a present.
            </span>
          </h2>
          <p className="mt-5 max-w-xl leading-relaxed text-[#D9C4BA] md:text-lg">
            No box to wrap and no address to ask for. They tap your link and a
            little world made just for them opens on their screen.
          </p>

          <ul className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {REASONS.map((reason) => (
              <li key={reason.title} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#FFB59A] ring-1 ring-white/10">
                  <reason.icon className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-display text-lg">{reason.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#D9C4BA]">
                    {reason.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </FadeIn>
      </PageContainer>
    </section>
  );
}
