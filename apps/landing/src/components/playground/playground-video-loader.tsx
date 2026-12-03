import { Skeleton } from "@heroui/react";

export function PlaygroundVideoLoader() {
  return (
    <div role="status" className="pointer-events-none absolute inset-0">
      <span className="sr-only">Loading playground preview</span>
      <Skeleton
        aria-hidden="true"
        className="size-full rounded-3xl motion-reduce:after:animate-none"
      />
    </div>
  );
}
