"use client";

import { MotionContainer, MotionLink, useController } from "motion-provider";
import { useState } from "react";

const linkStyle =
  "inline-flex cursor-pointer rounded-lg bg-accent px-3 py-2 font-semibold text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default function ExitNavigation() {
  const controls = useController();
  const [arrived, setArrived] = useState(false);

  return (
    <section
      aria-label="Checkout preview"
      className="w-full max-w-sm rounded-2xl border border-border bg-surface p-4 text-sm text-foreground"
    >
      <div role="status" className="mb-3 min-h-12">
        {arrived ? (
          <p>Checkout opened.</p>
        ) : (
          <MotionContainer
            animation={{ mode: "fadeUp", duration: 0.4 }}
            controller={{ controls, trigger: true }}
          >
            Your order is ready for review.
          </MotionContainer>
        )}
      </div>
      {arrived ? (
        <button
          type="button"
          className={linkStyle}
          onClick={() => {
            void controls.play();
            setArrived(false);
          }}
        >
          Back to summary
        </button>
      ) : (
        <MotionLink
          href="/components/motion-link#use-a-router"
          controller={controls}
          navigate={() => setArrived(true)}
          className={linkStyle}
        >
          Review order
        </MotionLink>
      )}
    </section>
  );
}
