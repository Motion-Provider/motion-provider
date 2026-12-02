"use client";

import { Motion, useController } from "motion-provider";

const pulse = {
  initial: { scale: 1 },
  animate: { scale: [1, 1.35, 1] },
};

export default function ConnectionStatus() {
  const controls = useController();

  return (
    <section
      aria-label="Connection status"
      className="w-full max-w-sm rounded-2xl border border-border bg-surface p-4 text-sm text-foreground"
    >
      <p className="mb-3 flex items-center gap-2 font-medium">
        <Motion
          elementType="span"
          aria-hidden="true"
          className="inline-block text-success"
          definition={pulse}
          timing={{ duration: 0.4 }}
          controller={controls}
        >
          ●
        </Motion>
        Connected
      </p>
      <button
        type="button"
        className="rounded-lg bg-accent px-3 py-2 font-semibold text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        onClick={() => {
          controls.reset();
          void controls.play();
        }}
      >
        Highlight connection
      </button>
    </section>
  );
}
