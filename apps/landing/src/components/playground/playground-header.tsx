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
    <header className={cn("flex flex-col gap-2 max-w-max", className)}>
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
        wrapperClassName="text-5xl font-extrabold tracking-tighter text-pretty"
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
        className="text-muted tracking-tight"
      >
        {description}
      </MotionContainer>
    </header>
  );
}
