import { Button } from "@heroui/react";
import { ArrowUpRightIcon, RotateCcwIcon } from "lucide-react";
import { MotionContainer, useController } from "motion-provider";
import { lazy, Suspense, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { learnDemos } from "@/constants/learn-demos.data";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { getAnimation } from "@/lib/motion";
import { cn } from "@/lib/utils";
import IntersectionProvider from "@/providers/intersection.provider";
import type { LearnCardItem } from "../../../../docs/src/data/learnCards.data";
import { LearnPreview } from "./learn-preview";
import { LearnPreviewSkeleton } from "./learn-preview-skeleton";

const docsUrl = "https://docs.motionprovider.dev";
const examplesUrl =
  "https://github.com/Motion-Provider/motion-provider/blob/main/docs/examples";

const animation = getAnimation("learnCard");

export function LearnCard({ card }: { card: LearnCardItem }) {
  const { title, hint, columns, load } = learnDemos[card.slug];
  const loading = <LearnPreviewSkeleton slug={card.slug} />;

  const [Demo, setDemo] = useState(() => lazy(load));
  const controller = useController();
  const isMobile = useIsMobile();

  const featured = card.slug === "cas-4";
  const draft = "draft" in card && card.draft;

  const delay = isMobile
    ? 0
    : Object.keys(learnDemos).indexOf(card.slug) * 0.12;

  return (
    <MotionContainer
      elementType={animation.elementType}
      animation={{
        ...animation.animation,
        delay,
      }}
      className={cn("min-w-0", columns)}
    >
      <article
        className={cn(
          "flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border/80 bg-surface/65 backdrop-blur-xs",
          featured && "lg:grid lg:grid-cols-[minmax(14rem,1fr)_3fr]",
        )}
      >
        <header
          className={cn(
            "flex min-w-0 items-start justify-between gap-1 border-b border-border/80 px-4 py-3 sm:gap-2",
            featured &&
              "lg:flex-col lg:justify-center lg:gap-3 lg:border-r lg:border-b-0 lg:p-6",
          )}
        >
          <div className="min-w-0 self-center lg:self-auto">
            <h3 className="font-semibold tracking-tight text-foreground">
              {title}
            </h3>
            <p className="mt-1 text-xs leading-snug text-muted">{hint}</p>
          </div>
          <div className="flex shrink-0 items-center">
            {card.withButton && (
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label="Replay SVG path drawing"
                className="size-10 rounded-full text-muted hover:text-accent motion-reduce:transition-none"
                onPress={() => {
                  controller.reset();
                  controller.play();
                }}
              >
                <RotateCcwIcon aria-hidden="true" className="size-4" />
              </Button>
            )}
            <a
              href={
                draft
                  ? `${examplesUrl}/${card.slug}.tsx`
                  : `${docsUrl}/${card.docId}`
              }
              aria-label={`${draft ? "View source for" : "Read the guide for"} ${title}`}
              title={draft ? "View source" : "Read the guide"}
              className="grid size-10 place-items-center rounded-full text-muted transition-colors hover:bg-surface-secondary hover:text-accent focus-visible:outline-2 focus-visible:outline-focus motion-reduce:transition-none"
            >
              <ArrowUpRightIcon aria-hidden="true" className="size-4" />
            </a>
          </div>
        </header>
        <IntersectionProvider
          className={cn(
            "grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] place-items-center bg-radial-[ellipse_at_center] from-surface-secondary to-background/50",
            featured ? "min-h-64" : "min-h-80",
            card.slug === "learn/micro-animations/cta-button-micro" &&
              "max-md:min-h-48",
            card.slug === "learn/thumbnail-gallery/thumbnail-gallery" &&
              "max-md:min-h-56",
          )}
          fallback={loading}
          options={{ rootMargin: "240px 0px" }}
        >
          <ErrorBoundary
            onReset={() => setDemo(() => lazy(load))}
            fallbackRender={({ resetErrorBoundary }) => (
              <div
                role="alert"
                className="flex flex-col items-center gap-3 px-4 text-center text-sm text-muted"
              >
                <p>Example failed to load.</p>
                <Button
                  size="sm"
                  variant="secondary"
                  onPress={() => resetErrorBoundary()}
                >
                  Try again
                </Button>
              </div>
            )}
          >
            <Suspense fallback={loading}>
              <LearnPreview
                Demo={Demo}
                controller={controller}
                autoplay={card.withButton}
              />
            </Suspense>
          </ErrorBoundary>
        </IntersectionProvider>
      </article>
    </MotionContainer>
  );
}
