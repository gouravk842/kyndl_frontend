import { Plus } from "lucide-react";

import { FadeIn } from "@/components/animations/fade-in";
import { PageContainer } from "@/components/layout/page-container";

const FAQS = [
  {
    question: "What exactly is a Kyndl gift?",
    answer:
      "A small interactive page made for one person: a scrapbook of your photos, a jar of notes, a night sky, a little game. You fill it in, and they open it from a link on their phone.",
  },
  {
    question: "Is it free?",
    answer:
      "Making a gift is free; you only need a free account to save it. You pay once, for that gift, when you're ready to send it. There's no subscription.",
  },
  {
    question: "Do they need an app or an account to open it?",
    answer:
      "No. Your link opens in the browser on any phone or laptop. They just tap it.",
  },
  {
    question: "Who can see my gift?",
    answer:
      "Only people who have its link. Each gift gets its own private link, and you decide who to send it to.",
  },
  {
    question: "How long does it take to make one?",
    answer:
      "Most gifts take a few minutes. The design is already done, so you only add names, photos and what you want to say.",
  },
] as const;

const FAQ_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
});

/** Last doubts before the closing call to action. Native `<details>`, no JS. */
export function HomeFaq() {
  return (
    <section aria-labelledby="faq-title" className="py-16 md:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: FAQ_JSON_LD }}
      />
      <PageContainer size="md">
        <FadeIn className="text-center">
          <h2
            id="faq-title"
            className="font-display text-3xl tracking-tight text-[#3A2A25] md:text-4xl"
          >
            Good questions
          </h2>
        </FadeIn>

        <FadeIn delay={0.08} className="mt-9 space-y-3">
          {FAQS.map((faq, index) => (
            <details
              key={faq.question}
              open={index === 0}
              className="group rounded-2xl border border-[#F4DDD0] bg-white px-5 open:shadow-[0_18px_40px_-28px_rgba(58,42,37,0.5)] sm:px-6"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl py-4 font-medium text-[#3A2A25] focus-visible:ring-2 focus-visible:ring-[#F2596F]/50 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                {faq.question}
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#FCE3D6] text-[#C75B39] transition-transform duration-300 group-open:rotate-45">
                  <Plus className="size-4" aria-hidden />
                </span>
              </summary>
              <p className="pb-5 leading-relaxed text-[#7A6258]">
                {faq.answer}
              </p>
            </details>
          ))}
        </FadeIn>
      </PageContainer>
    </section>
  );
}
