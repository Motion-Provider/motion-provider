"use client";

import { createElement, useMemo } from "react";
import { splitText } from "../internal/text.js";
import type { MotionTextProps } from "../types.js";
import { MotionChain } from "./motion-chain.js";
/**
 * Stagger the words or graphemes of a string while retaining whitespace.
 * Assistive technology receives the complete string and the animated tokens are hidden from it.
 *
 * @see {@link MotionTextProps} for token and wrapper styling.
 * @example
 * ```tsx
 * <MotionText elementType="h2" animation={{ mode: "fadeUp" }} config={{ mode: "words" }}>
 *   Motion in practice
 * </MotionText>
 * ```
 */
export function MotionText({
  animation,
  children,
  config = {},
  controller,
  elementType = "span",
  wrapperClassName,
  className,
  reducedMotion,
  onMotionError,
  onMotionComplete,
  ...props
}: MotionTextProps) {
  const { mode, space } = config;
  const tokens = useMemo(() => splitText(children, mode), [children, mode]);
  return createElement(
    elementType,
    {
      ...props,
      className: wrapperClassName,
    },
    <span
      style={{
        position: "absolute",
        width: 1,
        height: 1,
        padding: 0,
        margin: -1,
        overflow: "hidden",
        clipPath: "inset(50%)",
        whiteSpace: "nowrap",
        border: 0,
      }}
    >
      {children}
    </span>,
    <span aria-hidden="true">
      <MotionChain
        animation={animation}
        reducedMotion={reducedMotion}
        onMotionError={onMotionError}
        onMotionComplete={onMotionComplete}
        config={config}
        controller={controller ?? {}}
        elementType="span"
        className={className}
        style={{
          display: "inline-block",
          whiteSpace: "pre",
          marginRight: space,
        }}
      >
        {tokens}
      </MotionChain>
    </span>,
  );
}
