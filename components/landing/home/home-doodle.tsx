import { cn } from "@/lib/utils";

type DoodleKind = "heart" | "star" | "spark" | "squiggle" | "loop";

/**
 * Small hand-drawn marks scattered in section margins. Purely decorative —
 * position and colour with `className` (`absolute … text-[…]`).
 */
export function HomeDoodle({
  kind,
  className,
}: {
  kind: DoodleKind;
  className?: string;
}) {
  const common = {
    "aria-hidden": true,
    className: cn("pointer-events-none select-none", className),
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.4,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;

  switch (kind) {
    case "heart":
      return (
        <svg viewBox="0 0 32 30" {...common}>
          <path d="M16 27C9 21.5 3 16.5 3 10.2 3 6.2 6 3.2 9.8 3.2c2.6 0 4.9 1.5 6.2 3.8 1.3-2.3 3.6-3.8 6.2-3.8C26 3.2 29 6.2 29 10.2c0 6.3-6 11.3-13 16.8Z" />
        </svg>
      );
    case "star":
      return (
        <svg viewBox="0 0 32 32" {...common}>
          <path d="M16 3.5l3.6 8 8.7.9-6.5 5.9 1.9 8.6L16 22.4l-7.7 4.5 1.9-8.6-6.5-5.9 8.7-.9 3.6-8Z" />
        </svg>
      );
    case "spark":
      return (
        <svg viewBox="0 0 32 32" {...common}>
          <path d="M16 3v8M16 21v8M3 16h8M21 16h8M7 7l4.5 4.5M20.5 20.5 25 25M25 7l-4.5 4.5M11.5 20.5 7 25" />
        </svg>
      );
    case "squiggle":
      return (
        <svg viewBox="0 0 72 20" {...common}>
          <path d="M3 12c6-9 11-9 16 0s10 9 16 0 11-9 16 0 10 9 18 0" />
        </svg>
      );
    case "loop":
      return (
        <svg viewBox="0 0 64 40" {...common}>
          <path d="M3 30c10 4 22-2 26-10s-2-16-8-12-3 16 8 20 24-3 32-14" />
          <path d="M53 12l8 2-3 8" />
        </svg>
      );
  }
}
