import { createMotionConfig, getAnimation, Motion } from "motion-provider";
import { fadeIn } from "motion-provider/presets";
import Animated from "../animated.jsx";

export const dynamic = "force-dynamic";

export default function Page() {
  const config = createMotionConfig({
    heading: {
      type: "MotionContainer",
      props: { animation: { mode: "fadeIn" } },
    },
  });
  const { animation } = getAnimation(config, "heading");

  return (
    <main>
      <p data-rsc-preset={animation.mode}>Server configuration</p>
      <Motion definition={fadeIn} id="rsc-boundary">
        Direct client boundary
      </Motion>
      <Animated id="next-app-animation" />
    </main>
  );
}
