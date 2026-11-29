import type {
  AnimationModule,
  MotionAnimationProps,
  MotionChainConfigProps,
  MotionImageConfigProps,
  MotionProps,
  MotionTextConfigProps,
} from "motion-provider";
import { transitions } from "motion-provider/catalog";
import type { CSSProperties } from "react";
import { animationFor, staggerFor } from "@/lib/motion";
import type { IslandSettings } from "./island-config";

export const imageStyle = {
  aspectRatio: "16 / 10",
  width: "100%",
  borderRadius: 16,
  overflow: "hidden",
} satisfies CSSProperties;

export const chainStyle = {
  position: "relative",
  width: "min(100%, 420px)",
  aspectRatio: "1",
  marginInline: "auto",
} satisfies CSSProperties;

export const ringPosition = {
  position: "absolute",
  inset: 0,
} satisfies CSSProperties;

export const textStyle = {
  margin: 0,
  lineHeight: 1.12,
  letterSpacing: "-0.055em",
  fontSize: "clamp(1.45rem, 5vw, 4rem)",
  fontWeight: 650,
} satisfies CSSProperties;

export const linkStyle = {
  display: "inline-block",
  border: "1px solid currentColor",
  borderRadius: 999,
  padding: "8px 16px",
  color: "inherit",
  font: "inherit",
  textDecoration: "none",
} satisfies CSSProperties;

export function ringStyle(
  index: number,
  settings: IslandSettings,
): CSSProperties {
  return {
    position: "absolute",
    inset: `${(index * 40) / settings.count}%`,
    border: `1px solid ${settings.tint}`,
    borderRadius: "50%",
    opacity: 0.38 + (index * 0.62) / settings.count,
    filter: `blur(${settings.blur}px)`,
  };
}

export function objectStyle(settings: IslandSettings): CSSProperties {
  return {
    display: "grid",
    placeItems: "center",
    width: "min(100%, 210px)",
    aspectRatio: "1",
    marginInline: "auto",
    padding: 16,
    boxSizing: "border-box",
    borderRadius: settings.shape === "round" ? "50%" : 28,
    background: `radial-gradient(circle at 35% 20%, #ffffff60, transparent 60%), ${settings.tint}`,
    color: "#21130f",
    fontSize: "clamp(1.2rem, 4vw, 1.75rem)",
    fontWeight: 650,
    letterSpacing: "-0.05em",
    textAlign: "center",
    overflowWrap: "anywhere",
    overflow: "hidden",
  };
}

function imageUrl(value: string) {
  if (/^\/(?![/\\])/.test(value) && !value.includes("\\")) return value;
  if (!/^https?:\/\//i.test(value)) return "";

  try {
    return new URL(value).href;
  } catch {
    return "";
  }
}

type IslandExample = {
  animation: MotionAnimationProps;
  stagger: MotionChainConfigProps;
  textConfig: MotionTextConfigProps;
  bodyStyle: CSSProperties;
  image: MotionImageConfigProps;
  definition: AnimationModule;
  timing: NonNullable<MotionProps["timing"]>;
};

export function exampleFor(settings: IslandSettings): IslandExample {
  const { motion, textSize, textSpacing, axis, offset, scale, opacity } =
    settings;
  const animation = animationFor(motion);
  const stagger = staggerFor(motion);
  const { mode: _mode, transition: _transition, ...timing } = animation;

  return {
    animation,
    stagger,
    textConfig: { ...stagger, mode: motion.split, space: textSpacing },
    bodyStyle: {
      margin: "1rem 0 0",
      lineHeight: 1.6,
      fontSize: textSize,
      overflowWrap: "anywhere",
    } satisfies CSSProperties,
    image: {
      ...stagger,
      pieces: motion.pieces,
      img: imageUrl(settings.image.src.trim()),
      fn: motion.interaction === "auto" ? undefined : motion.interaction,
    },
    definition: {
      initial: {
        opacity: opacity / 100,
        transform: `translate${axis === "vertical" ? "Y" : "X"}(${offset}px) scale(${scale / 100})`,
      },
      animate: { opacity: 1, transform: "translate(0px) scale(1)" },
    } satisfies AnimationModule,
    timing: {
      ...transitions[motion.transition],
      ...timing,
    },
  };
}
