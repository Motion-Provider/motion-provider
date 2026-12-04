import type { AnimationKeys } from "motion-provider";
import animations from "../../../../packages/motion-provider/dist/constants/animations.js";
import delayLogics from "../../../../packages/motion-provider/dist/constants/delays.js";
import transitions from "../../../../packages/motion-provider/dist/constants/transitions.js";
import { calculateDelays } from "../../../../packages/motion-provider/dist/utils.js";

const animationModes = Object.keys(animations) as AnimationKeys[];

export { animationModes, calculateDelays, delayLogics, transitions };
