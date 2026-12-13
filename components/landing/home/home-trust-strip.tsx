import { Gift, Lock, Smartphone, Wallet } from "lucide-react";

import { PageContainer } from "@/components/layout/page-container";

const PROMISES = [
  { icon: Gift, label: "Free to make" },
  { icon: Wallet, label: "Pay only when you send" },
  { icon: Smartphone, label: "Opens on any phone, no app" },
  { icon: Lock, label: "Private link" },
] as const;

/** The four objections a first-time visitor has, answered under the hero. */
export function HomeTrustStrip() {
  return (
    <PageContainer size="xl">
      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-6 lg:gap-x-9">
        {PROMISES.map((promise) => (
          <li
            key={promise.label}
            className="flex items-center gap-2 text-[0.8125rem] leading-snug text-[#5B4138] sm:text-sm"
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#FCE3D6] text-[#C75B39]">
              <promise.icon className="size-3.5" aria-hidden />
            </span>
            {promise.label}
          </li>
        ))}
      </ul>
    </PageContainer>
  );
}
