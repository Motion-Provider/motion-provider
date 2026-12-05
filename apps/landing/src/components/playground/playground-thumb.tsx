import IntersectionProvider from "@/providers/intersection.provider";
import { ContainerWrapper } from "../container";
import { PlaygroundCarousel } from "./playground-carousel";
import { PlaygroundVideoLoader } from "./playground-video-loader";

const previewIntersection = { rootMargin: "200px 0px" };

export function PlaygroundThumb() {
  return (
    <ContainerWrapper
      as="div"
      surface="glass"
      width="2xl"
      radius="3xl"
      scales={{
        sides: ["bottom", "top", "right", "left"],
        size: 12,
        thickness: 24,
        lineWidth: 1,
        offset: 0,
        opacity: 0.8,
        orientation: "diagonal",
      }}
      grid={{
        axis: "diagonal",
        size: 8,
        opacity: 0.4,
        lineWidth: 1,
        className: "pointer-events-none",
      }}
      className="aspect-video w-full rounded-3xl"
      innerClassName="relative rounded-3xl size-full"
    >
      <IntersectionProvider
        className="size-full"
        fallback={<PlaygroundVideoLoader />}
        options={previewIntersection}
      >
        <PlaygroundCarousel />
      </IntersectionProvider>
    </ContainerWrapper>
  );
}
