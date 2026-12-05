import { MotionContainer, MotionText } from "motion-provider";
import playgroundData from "@/constants/playground.data";
import { cn } from "@/lib/utils";
import { usePlayground } from "@/providers/playground.provider";

export function PlaygroundHeader({ className }: { className?: string }) {
  const { activeItemId } = usePlayground();
  const { title, description } =
    playgroundData.find((item) => item.id === activeItemId) ??
    playgroundData[0];

  return (
    <header className={cn("flex w-full min-w-0 flex-col gap-2", className)}>
      <MotionText
        elementType="h1"
        animation={{
          mode: ["fadeUp", "filterBlurIn"],
          duration: 0.72,
          transition: "gentle",
        }}
        config={{
          mode: "words",
          delayLogic: "sinusoidal",
          duration: 0.24,
        }}
        key={`title-${activeItemId}`}
        wrapperClassName="text-pretty text-3xl leading-tight font-extrabold tracking-tighter sm:text-4xl xl:text-5xl"
      >
        {title}
      </MotionText>
      <MotionContainer
        elementType="p"
        animation={{
          mode: ["fadeUp", "filterBlurIn"],
          duration: 0.72,
          transition: "gentle",
          delay: 0.5,
        }}
        key={activeItemId}
        className="max-w-prose text-sm leading-relaxed tracking-tight text-muted sm:text-base"
      >
        {description}
      </MotionContainer>
    </header>
  );
}
