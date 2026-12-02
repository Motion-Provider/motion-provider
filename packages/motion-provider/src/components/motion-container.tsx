"use client";

import { forwardRef, useMemo } from "react";
import { resolveAnimation } from "../internal/resolve.js";
import type { MotionContainerProps } from "../types.js";
import { Motion } from "./motion.js";
/**
 * Animate one HTML or SVG element with a preset, a custom definition, or a mix of both.
 * By default, playback starts when half the element is visible and runs once.
 *
 * Supply `controller.trigger` for state-driven playback or `controller.scroll` for progress tied to scrolling.
 *
 * @see {@link MotionContainerProps}
 * @example
 * ```tsx
 * <MotionContainer elementType="section" animation={{ mode: ["fadeUp", "filterBlurIn"] }}>
 *   <h2>Latest updates</h2>
 * </MotionContainer>
 * ```
 */
export const MotionContainer = forwardRef<
  HTMLElement | SVGElement,
  MotionContainerProps
>(function MotionContainer({ animation, ...props }, ref) {
  const { definition, timing } = useMemo(
    () => resolveAnimation(animation),
    [animation],
  );
  return (
    <Motion {...props} definition={definition} timing={timing} ref={ref} />
  );
});
