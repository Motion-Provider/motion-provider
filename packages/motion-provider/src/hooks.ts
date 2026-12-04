"use client";

import { useMemo, useState } from "react";
import { createController } from "./engine/controller.js";
import { mixAnimations } from "./engine/keyframes.js";
import type { AnimationController, AnimationModule } from "./types.js";

/**
 * Create a stable controller to coordinate one or more motion components.
 *
 * @param initial - Commands applied when the controller is created. `stopAnimation` finishes
 * registered effects and takes precedence over `reverseAnimation` when both are set.
 * @returns The same controller on subsequent renders of the mounted component.
 * @see {@link AnimationController} for the available playback commands.
 */
export function useController(initial?: {
  stopAnimation?: boolean;
  reverseAnimation?: boolean;
}): AnimationController {
  const [controller] = useState(() => {
    const value = createController();
    if (initial?.stopAnimation) value.finish();
    else if (initial?.reverseAnimation) void value.reverse();
    return value;
  });
  return controller;
}

/**
 * Combine animation definitions for use in a custom React adapter.
 * Later definitions win for duplicate properties in each state.
 *
 * @param options - An animation definition or nonempty array and an optional flag to swap the two states.
 * @returns A memoized definition containing the merged states.
 */
export function useAnimationMixer({
  animations,
  reverse = false,
}: {
  animations: AnimationModule | readonly AnimationModule[];
  reverse?: boolean;
}): AnimationModule {
  return useMemo(() => {
    const result = mixAnimations(animations);
    return reverse
      ? {
          initial: result.animate,
          animate: result.initial,
        }
      : result;
  }, [animations, reverse]);
}
