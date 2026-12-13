"use client";

import { ChevronDown } from "lucide-react";
import { type ReactNode, useState } from "react";

import { cn } from "@/lib/utils";

/**
 * Progressive-disclosure wrapper for builder extras. Keeps the main path short
 * while advanced look / media / puzzle controls stay one tap away.
 */
export function MoreOptions({
  label = "More options",
  hint,
  defaultOpen = false,
  tone = "warm",
  children,
}: {
  label?: string;
  hint?: string;
  defaultOpen?: boolean;
  /** `warm` for cream builders; `night` for dark sky / moment panels. */
  tone?: "warm" | "night";
  children: ReactNode;
}) {
  const warm = tone === "warm";
  const [open, setOpen] = useState(defaultOpen);
  return (
    <details
      className={cn(
        "group rounded-xl border",
        warm
          ? "border-[#f2dace] bg-[#fffdfb]"
          : "border-[#2a3458] bg-[#101a36]/80",
      )}
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary
        className={cn(
          "flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-2.5 text-sm font-medium outline-none marker:content-none [&::-webkit-details-marker]:hidden",
          warm ? "text-[#5a433a]" : "text-[#cdd6f4]",
        )}
      >
        <span className="min-w-0">
          <span className="block">{label}</span>
          {hint ? (
            <span
              className={cn(
                "mt-0.5 block text-xs font-normal",
                warm ? "text-[#92786c]" : "text-[#8b93b8]",
              )}
            >
              {hint}
            </span>
          ) : null}
        </span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 transition-transform group-open:rotate-180",
            warm ? "text-[#b08c7d]" : "text-[#8b93b8]",
          )}
        />
      </summary>
      <div className="space-y-3 border-t px-3.5 pt-3 pb-3.5 border-inherit">
        {children}
      </div>
    </details>
  );
}
