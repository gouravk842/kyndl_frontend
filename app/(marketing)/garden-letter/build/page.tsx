import { Suspense } from "react";

import { GardenLetterBuilder } from "@/features/garden-letter/components/builder/garden-letter-builder";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Make Garden Letter",
  description:
    "Write a letter in a night garden. Choose lily, rose, tulip, sunflower, painted, or peony.",
  path: "/garden-letter/build",
});

export default function GardenLetterBuildPage() {
  return (
    <Suspense fallback={null}>
      <GardenLetterBuilder />
    </Suspense>
  );
}
