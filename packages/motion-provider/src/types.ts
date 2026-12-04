import type {
  AnchorHTMLAttributes,
  CSSProperties,
  HTMLAttributes,
  ImgHTMLAttributes,
  JSX,
  ReactNode,
  Ref,
  SVGAttributes,
} from "react";
import type animations from "./constants/animations.js";
import type delays from "./constants/delays.js";
import type transitions from "./constants/transitions.js";
import type {
  AnimateOptions,
  AnimationController,
  AnimationModule,
  AnimationResult,
  ScrollOptions,
  Timing,
  ViewOptions,
} from "./engine/types.js";

export type {
  AnimationController,
  AnimationModule,
  AnimationResult,
  ControlAction,
  MotionState,
} from "./engine/types.js";

/** Built-in animation names accepted by {@link MotionAnimationProps.mode}. */
export type AnimationKeys = keyof typeof animations;
/** Built-in timing names accepted by {@link MotionAnimationProps.transition}. */
export type TransitionKeys = keyof typeof transitions;
/** Stagger algorithms shared by chains, text tokens, and image tiles. */
export type DelayLogic = (typeof delays)[number];
/** Intrinsic HTML or SVG tag name for a motion wrapper. */
export type MotionElementType = keyof JSX.IntrinsicElements;
/** Split text into word and whitespace runs or individual graphemes. */
export type SplittedTextModes = "words" | "chars";
/** Image tile count. Use a positive perfect square up to 1600. */
export type ImageMotionPieces = number;
/** CSS properties and transform aliases used in an animation state. */
export type AnimationObjProps = AnimationModule["initial"];
/** Timing for one animation, with durations and delays in seconds. */
export type TransitionConfig = Timing;
/** Named animation definitions for a caller-owned collection. */
export type Animations = Record<string, AnimationModule>;
/** Named timing configurations for a caller-owned collection. */
export type Transitions = Record<string, Timing>;

/** Select how playback starts and optionally connect it to shared controls. */
export interface MotionControllerProps {
  /** Visibility settings used when no explicit trigger or scroll driver is supplied. */
  configView?: ViewOptions;
  /** Drive playback from a boolean state. `true` plays forward and `false` reverses active playback unless `reverse` is set. */
  trigger?: boolean;
  /** Immediately finish the animation when declarative playback takes control. */
  isAnimationStopped?: boolean;
  /** Invert playback direction for boolean and visibility triggers. */
  reverse?: boolean;
  /** Share commands with other motion elements. Once a command is issued, it takes precedence over the declarative driver. */
  controls?: AnimationController;
  /** Seek through the animation as its target moves through a scroll range. */
  scroll?: ScrollOptions;
}
/** A controller for imperative playback or an object that configures a declarative playback driver. */
export type ControllerInput = AnimationController | MotionControllerProps;
/** Select what animates and override the timing of the selected transition. */
export interface MotionAnimationProps extends Omit<Timing, "ease"> {
  /** Supply a preset name, a custom definition, or a nonempty mix. Later definitions win for duplicate properties in each state. */
  mode:
    | AnimationKeys
    | AnimationModule
    | readonly (AnimationKeys | AnimationModule)[];
  /** Named transition or a timing object. Defaults to the `default` transition. */
  transition?: TransitionKeys | Timing;
  /** Easing alias. If both spellings are present after merging, `easing` takes precedence. */
  ease?: Timing["ease"];
}
/** Configure the stagger offset added to each item's own animation delay. */
export interface MotionChainConfigProps {
  /** Delay algorithm. Defaults to `linear`. */
  delayLogic?: DelayLogic;
  /** Base delay in seconds. Linear staggering spaces each item by this amount. Defaults to `0.1` for chains and text or `0.08` for images. */
  duration?: number;
  /** Return an offset in seconds for a zero-based item index. Used by the `custom` delay algorithm. */
  customLogic?: (index: number) => number;
  /** Seed for reproducible `shuffle` and `jitter` offsets. Defaults to `12345`. */
  seed?: number;
  /** Maximum generated offset in seconds. Defaults to `60`. */
  maxDelay?: number;
}
/** Configure text segmentation and the stagger applied to the resulting tokens. */
export interface MotionTextConfigProps extends MotionChainConfigProps {
  /** Split into `chars` (the default) or `words`. Both modes retain whitespace. */
  mode?: SplittedTextModes;
  /** Extra right margin after each visual token. React treats numbers as pixels. */
  space?: number | string;
}
/** Set the image source, tile grid, and reveal behavior for MotionImage. */
export interface MotionImageConfigProps extends MotionChainConfigProps {
  /** Nonempty image URL used by the underlying image element. */
  img: string;
  /** Number of tiles in the square grid. Use a positive perfect square up to 1600. */
  pieces: ImageMotionPieces;
  /** Reveal nearby tiles on hover or click and all tiles on keyboard activation. Omit for automatic playback. */
  fn?: "hover" | "click";
}
type DomProps = Omit<
  HTMLAttributes<HTMLElement>,
  "onAnimationStart" | "onAnimationEnd"
> &
  Pick<
    SVGAttributes<SVGElement>,
    | "viewBox"
    | "d"
    | "fill"
    | "stroke"
    | "strokeWidth"
    | "cx"
    | "cy"
    | "r"
    | "x"
    | "y"
    | "width"
    | "height"
    | "textAnchor"
    | "dominantBaseline"
  >;

/** Common DOM and playback options for intrinsic motion elements. */
interface MotionBaseProps extends DomProps {
  /** Intrinsic tag to render. Defaults to `div` for Motion, MotionContainer, and MotionChain. */
  elementType?: MotionElementType;
  /** Supply a playback driver or let the element use its default behavior. */
  controller?: ControllerInput;
  /** Respect the OS reduced-motion preference (`user`, the default), always reduce motion, or always allow it. */
  reducedMotion?: AnimateOptions["reducedMotion"];
  /** Receives runtime playback or browser capability errors. */
  onMotionError?: (error: Error) => void;
  /** Receives a playback result for the element or for each animated child. */
  onMotionComplete?: (result: AnimationResult) => void;
  /** Base inline styles. The motion effect controls properties that it animates. */
  style?: CSSProperties;
}

/** Options for animating one element with a named preset or custom definition. */
export interface MotionContainerProps extends MotionBaseProps {
  /** Animation modes and timing for the rendered element. */
  animation: MotionAnimationProps;
}

/** Options for animating one element directly from an animation definition. */
export interface MotionProps extends MotionBaseProps {
  /** Initial and destination values. Pass a custom definition or a named import from `motion-provider/presets`. */
  definition: AnimationModule;
  /** Duration, delay, easing, and other timing overrides for the definition. */
  timing?: Timing;
}

/** Options for rendering a staggered sequence of animated child wrappers. */
export interface MotionChainProps extends MotionBaseProps {
  /** One animation per child in `React.Children.toArray` order. Supply exactly one of `animations` or `animation`. */
  animations?: readonly MotionAnimationProps[];
  /** A shared animation for every child. Supply exactly one of `animation` or `animations`. */
  animation?: MotionAnimationProps;
  /** Controls the additional delay applied to each child wrapper. */
  config?: MotionChainConfigProps;
  /** At least one renderable child. Each child gets its own animated wrapper. */
  children?: ReactNode;
}
/** Options for animating a string while exposing one accessible copy. The outer element defaults to `span`. */
export interface MotionTextProps
  extends Omit<MotionContainerProps, "children"> {
  /** Plain text to segment and animate. */
  children: string;
  /** Segmentation mode, spacing, and stagger settings. */
  config?: MotionTextConfigProps;
  /** Class name for the outer element. `className` applies to the visual tokens. */
  wrapperClassName?: string;
}

type ImageHTMLProps = Pick<
  ImgHTMLAttributes<HTMLImageElement>,
  | "alt"
  | "loading"
  | "decoding"
  | "fetchPriority"
  | "crossOrigin"
  | "referrerPolicy"
  | "sizes"
  | "srcSet"
  | "draggable"
  | "onLoad"
  | "onError"
>;

/** Options for rendering a semantic image with an animated overlay of tiles. */
export interface MotionImageProps
  extends Omit<
      HTMLAttributes<HTMLDivElement>,
      "onLoad" | "onError" | "children"
    >,
    ImageHTMLProps {
  /** Animation applied to each tile. */
  animation: MotionAnimationProps;
  /** Image URL, grid size, tile stagger, and optional interaction. */
  config: MotionImageConfigProps;
  /** Optional playback driver for the tiles. */
  controller?: ControllerInput;
  /** Reduced-motion policy for the tile reveal. Defaults to `user`. */
  reducedMotion?: AnimateOptions["reducedMotion"];
  /** Class name for the outer wrapper. `className` applies to the tiles. */
  wrapperClassName?: string;
  /** Content displayed while the image is not ready. */
  fallback?: ReactNode;
  /** Receives tile playback errors. Use the native `onError` prop for image load failures. */
  onMotionError?: (error: Error) => void;
  /** Called when all tiles have finished. */
  onMotionComplete?: (result: AnimationResult) => void;
  /** Ref to the outer `div` that contains the image and tile grid. */
  ref?: Ref<HTMLDivElement>;
}

/** Anchor props for waiting on an exit before same-origin navigation. */
export interface MotionLinkProps
  extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Anchor destination, including when native navigation is used. */
  href: string;
  /** Shared controller whose registered animations reverse before navigation. */
  controller?: AnimationController;
  /** Additional exit work. A returned promise is awaited alongside the controller. */
  onReverse?: () => void | Promise<unknown>;
  /** Minimum wait in milliseconds for an intercepted navigation. Defaults to `0`. */
  timer?: number;
  /** Maximum exit wait in milliseconds before navigation proceeds. Defaults to `10000`. */
  timeout?: number;
  /** Router callback invoked after the exit. Defaults to `window.location.assign`. */
  navigate?: (href: string) => void | Promise<void>;
  /** Receives exit and navigation errors, including a timeout before navigation proceeds. */
  onMotionError?: (error: Error) => void;
}
