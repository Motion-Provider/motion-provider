import { Button } from "@heroui/react";
import { ArrowUpRight } from "lucide-react";
import { MotionText } from "motion-provider";
import Link from "next/link";
import { ContainerWrapper } from "@/components/container";
import { LearnCard } from "@/components/learn/learn-card";
import learnCards from "../../../docs/src/data/learnCards.data";

export default function LearnSection() {
  return (
    <section
      id="learn"
      aria-labelledby="learn-title"
      className="relative isolate scroll-mt-24 px-3 py-16 sm:px-6"
    >
      <ContainerWrapper<"div">
        width="7xl"
        radius="3xl"
        surface="glass"
        grid={{
          axis: "diagonal",
          size: 8,
          opacity: 0.8,
          lineWidth: 1,
          className: "pointer-events-none",
        }}
        scales={{
          sides: ["top"],
          size: 12,
          thickness: 24,
          lineWidth: 1,
          opacity: 0.8,
          orientation: "vertical",
        }}
        innerClassName="bg-background/70 p-2 sm:p-4 lg:p-5"
      >
        <header className="relative flex flex-wrap items-end justify-between gap-5 px-3 pt-6 pb-7 sm:px-5 sm:pt-8 sm:pb-9">
          <div className="min-w-0">
            <MotionText
              animation={{
                mode: ["fadeUp", "filterBlurIn", "rotateFlipY"],
                duration: 1.12,
                transition: "gentle",
              }}
              config={{
                mode: "chars",
                delayLogic: "triangle",
                duration: 0.12,
              }}
              id="learn-title"
              elementType="h2"
              className="last:text-accent"
              wrapperClassName="text-4xl leading-tight tracking-tighter text-pretty sm:text-5xl lg:text-6xl -ml-1"
            >
              Motion in practice.
            </MotionText>
            <p className="mt-2 max-w-md text-sm leading-relaxed tracking-tight text-pretty text-muted sm:text-base">
              Try live examples, then follow the guides to build them yourself.
            </p>
          </div>
          <Link
            href="https://docs.motionprovider.dev/learn"
            target="_blank"
            className="relative"
          >
            <Button>
              Browse tutorials
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Button>
          </Link>
        </header>
        <ul className="relative grid grid-cols-1 gap-2 sm:gap-3 md:grid-cols-2 lg:grid-cols-12">
          {learnCards.map((card) => (
            <LearnCard key={card.slug} card={card} />
          ))}
        </ul>
      </ContainerWrapper>
    </section>
  );
}
