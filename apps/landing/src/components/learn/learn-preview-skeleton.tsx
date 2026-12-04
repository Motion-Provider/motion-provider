import { Skeleton } from "@heroui/react";
import type { LearnCardItem } from "../../../../docs/src/data/learnCards.data";

export function LearnPreviewSkeleton({
  slug,
}: {
  slug: LearnCardItem["slug"];
}) {
  return (
    <div role="status" className="grid size-full place-items-center px-6 py-8">
      <span className="sr-only">Loading example</span>
      <div aria-hidden="true" className="w-full max-w-sm">
        {slug === "learn/micro-animations/cta-button-micro" ? (
          <Skeleton className="mx-auto h-11 w-36 rounded-full" />
        ) : slug === "learn/animating-lists/animated-search-filter" ||
          slug === "learn/designing-option-wheel/option-wheel" ? (
          <div className="mx-auto grid max-w-64 gap-2.5">
            <Skeleton className="h-8 w-full rounded-lg" />
            {["first", "second", "third"].map((row) => (
              <div key={row} className="flex items-center gap-2.5">
                <Skeleton className="size-8 shrink-0 rounded-full" />
                <Skeleton className="h-4 flex-1 rounded-md" />
              </div>
            ))}
          </div>
        ) : slug === "cas-4" ? (
          <div className="grid justify-items-center gap-4">
            <Skeleton className="h-6 w-44 rounded-md" />
            <Skeleton className="h-3 w-3/4 rounded-md" />
            <Skeleton className="h-9 w-40 rounded-full" />
          </div>
        ) : (
          <div className="grid gap-3">
            <Skeleton className="aspect-video w-full rounded-xl" />
            {slug === "learn/thumbnail-gallery/thumbnail-gallery" ? (
              <div className="grid grid-cols-5 gap-1.5">
                {["first", "second", "third", "fourth", "fifth"].map(
                  (cover) => (
                    <Skeleton
                      key={cover}
                      className="aspect-square rounded-md"
                    />
                  ),
                )}
              </div>
            ) : (
              <Skeleton className="mx-auto h-7 w-24 rounded-full" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
