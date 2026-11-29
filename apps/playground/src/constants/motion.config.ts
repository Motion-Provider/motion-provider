import type { TransitionKeys } from "motion-provider";
import {
  animationModes,
  delayLogics,
  transitions,
} from "motion-provider/catalog";
import type { ComponentKind, MotionSettings } from "../types/playground";

function option<T extends string>(id: T) {
  const words = id.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  return { id, label: words.charAt(0).toUpperCase() + words.slice(1) };
}

export const MAX_MODES = 5;
export const PRESETS = animationModes
  .filter((id) => id !== "default")
  .map(option);

export const TRANSITIONS = (Object.keys(transitions) as TransitionKeys[])
  .filter((id) => id !== "default")
  .map(option);

export const TIMING_SLIDER_MAX = 10;

export const ORDERS = delayLogics.filter((id) => id !== "custom").map(option);

export const FILLS = (
  ["auto", "none", "forwards", "backwards", "both"] as const
).map(option);
export const MAX_BATCH_DELAY = 2;

export function settingsFor(kind: ComponentKind): MotionSettings {
  return {
    modes: [kind === "MotionImage" ? "filterBlurIn" : "fadeUp"],
    chainTarget: undefined,
    transition: "smooth",
    duration: transitions.smooth.duration,
    delay: 0,
    endDelay: 0,
    fill: "both",
    split: "words",
    stagger: 0.08,
    order: "linear",
    maxDelay: 3,
    seed: 42,
    pieces: 16,
    interaction: "auto",
  };
}
