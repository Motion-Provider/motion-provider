import {
  type AnimationController,
  type AnimationModule,
  Motion,
  type MotionAnimationProps,
  MotionContainer,
  MotionLink,
  type MotionLinkProps,
  useAnimationMixer,
  useController,
  useReducedMotion,
} from "motion-provider";
import { fadeIn, fadeUp } from "motion-provider/presets";
import { renderToString } from "react-dom/server";

function Example() {
  const controller: AnimationController = useController({
    reverseAnimation: true,
  });
  const definition: AnimationModule = useAnimationMixer({
    animations: [fadeIn, fadeUp],
  });
  const reduced: boolean = useReducedMotion();
  const animation: MotionAnimationProps = {
    mode: ["fadeIn", fadeUp],
    transition: { duration: 0.25 },
  };
  const link: MotionLinkProps = { href: "/next", controller };
  return (
    <>
      <Motion
        definition={definition}
        reducedMotion={reduced ? "always" : "user"}
      />
      <MotionContainer
        animation={animation}
        controller={{ controls: controller }}
      />
      <MotionLink {...link}>Next</MotionLink>
    </>
  );
}

export const html = renderToString(<Example />);

// @ts-expect-error The package only exposes the root and presets entry points.
void import("motion-provider/catalog");
