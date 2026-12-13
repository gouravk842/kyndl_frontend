import { Heart } from "lucide-react";

const WORDS = [
  "Birthdays",
  "Anniversaries",
  "I love you",
  "I miss you",
  "I'm sorry",
  "Cheer up",
  "Just because",
] as const;

/** Copies of the word list in the track. `.kyndl-marquee` slides by one copy. */
const COPIES = [0, 1, 2, 3] as const;

/** Decorative moving ribbon of occasions between sections. */
export function HomeRibbon() {
  return (
    <div aria-hidden className="overflow-hidden py-5">
      <div className="-mx-6 -rotate-1 bg-gradient-to-r from-[#FF7A59] to-[#F2596F] py-3.5 text-white shadow-[0_18px_40px_-22px_rgba(242,89,111,0.7)]">
        <div className="kyndl-marquee flex w-max">
          {COPIES.map((copy) => (
            <ul key={copy} className="flex shrink-0 items-center">
              {WORDS.map((word) => (
                <li
                  key={word}
                  className="flex items-center gap-7 pr-7 font-display text-lg whitespace-nowrap md:text-xl"
                >
                  {word}
                  <Heart className="size-3.5 fill-white/85 text-white/85" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
