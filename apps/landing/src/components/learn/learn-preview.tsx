import type { AnimationController } from "motion-provider";
import { type ComponentType, useEffect } from "react";
import type { LearnDemoProps } from "@/constants/learn-demos.data";

export function LearnPreview({
  Demo,
  controller,
  autoplay,
}: {
  Demo: ComponentType<LearnDemoProps>;
  controller: AnimationController;
  autoplay: boolean;
}) {
  useEffect(() => {
    if (autoplay) controller.play();
  }, [autoplay, controller]);

  return <Demo controller={controller} />;
}
