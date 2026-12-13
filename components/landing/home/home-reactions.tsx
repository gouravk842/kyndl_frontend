import Link from "next/link";

import { FadeIn } from "@/components/animations/fade-in";
import { PageContainer } from "@/components/layout/page-container";
import { ROUTES } from "@/constants/routes";
import { StarRating } from "@/features/reviews/components/star-rating";
import { cn } from "@/lib/utils";
import type { Testimonial } from "@/types/testimonial";

const NOTE_LIMIT = 6;
const TILTS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"] as const;
const PAPERS = ["bg-[#FFFDF8]", "bg-[#FFF3E6]", "bg-[#FDEFF1]"] as const;

/**
 * Real, approved reviews shown as notes taped to a board. Renders nothing until
 * there is at least one — the homepage never shows made-up praise.
 */
export function HomeReactions({ items }: { items: Testimonial[] }) {
  const notes = items.slice(0, NOTE_LIMIT);
  if (notes.length === 0) return null;

  return (
    <section aria-labelledby="reactions-title" className="py-16 md:py-24">
      <PageContainer size="xl">
        <FadeIn className="text-center">
          <p className="font-hand text-2xl text-[#C75B39] md:text-3xl">
            In their words
          </p>
          <h2
            id="reactions-title"
            className="mt-1 font-display text-3xl tracking-tight text-[#3A2A25] md:text-5xl"
          >
            What happened when they opened it
          </h2>
        </FadeIn>

        <ul className="mt-12 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note, index) => (
            <li key={note.id}>
              <FadeIn delay={(index % 3) * 0.08} className="h-full">
                <figure
                  className={cn(
                    "relative flex h-full flex-col rounded-md px-6 pt-9 pb-6 shadow-[0_22px_44px_-26px_rgba(58,42,37,0.55)] transition-transform duration-500 hover:rotate-0",
                    TILTS[index % TILTS.length],
                    PAPERS[index % PAPERS.length],
                  )}
                >
                  <span
                    aria-hidden
                    className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 bg-[#F6C9B4]/75 shadow-sm"
                  />
                  <StarRating value={note.rating} size="sm" />
                  <blockquote className="mt-3 flex-1 font-hand text-2xl leading-snug text-[#3A2A25]">
                    {note.comment}
                  </blockquote>
                  <figcaption className="mt-5 text-sm text-[#7A6258]">
                    <span className="font-semibold text-[#3A2A25]">
                      {note.display_name}
                    </span>
                    {note.experience_name ? ` · ${note.experience_name}` : null}
                  </figcaption>
                </figure>
              </FadeIn>
            </li>
          ))}
        </ul>

        <p className="mt-12 text-center text-sm text-[#7A6258]">
          Sent one already?{" "}
          <Link
            href={ROUTES.feedback}
            className="font-medium text-[#C75B39] underline-offset-4 hover:underline"
          >
            Tell us how it went.
          </Link>
        </p>
      </PageContainer>
    </section>
  );
}
