"use client";

import { Motion } from "motion-provider";
import { fadeIn } from "motion-provider/presets";
import * as React from "react";

export default function Animated({ id }) {
  const [playing, setPlaying] = React.useState(false);
  const markHydrated = React.useCallback((element) => {
    if (element) element.dataset.hydrated = "true";
  }, []);

  return (
    <section id={id} data-hydrated="false" ref={markHydrated}>
      <button type="button" onClick={() => setPlaying(true)}>
        Play animation
      </button>
      <Motion
        controller={{ trigger: playing }}
        data-motion
        definition={fadeIn}
        reducedMotion="never"
        timing={{ duration: 1, easing: "linear" }}
      >
        Animated content
      </Motion>
    </section>
  );
}
